/**
 * طبقة البيانات الحية: تقرأ الخدمات والأسعار والمدن والإعدادات من Firestore لحظياً،
 * وتحفظ آخر نسخة على الجهاز، وتعود للبيانات المضمّنة في wateenData.ts عند غياب الإنترنت أو أي خلل.
 *
 * الطريقة: تُحدَّث كائنات wateenData نفسها في مكانها (المصفوفات والكائنات)، فتبقى كل الاستيرادات
 * الحالية صالحة؛ ثم يرتفع رقم الإصدار في useCatalog فتعيد الشاشات المشتركة رسم نفسها.
 */
import { create } from 'zustand';
import * as D from './wateenData';
import type { Category, CategoryId, City, FaqItem, LabTest, Service } from './types';
import { setCurrencySymbol } from '@/utils/format';

const isDev = typeof __DEV__ !== 'undefined' && __DEV__;
/** تحميل متأخر حتى تعمل الوحدة في اختبارات Node أيضاً */
const storage = async () => (await import('@react-native-async-storage/async-storage')).default;

/* ============================ أنواع اللقطة ============================ */

export interface SiteSettings {
  theme?: Record<string, string>;
  media?: Record<string, string>;
  homeSections?: { key: string; label?: string; visible?: boolean }[];
}

export interface RemoteSnapshot {
  services?: Record<string, unknown>[];
  labTests?: Record<string, unknown>[];
  categories?: Record<string, unknown>[];
  cities?: Record<string, unknown>[];
  faq?: Record<string, unknown>[];
  app?: Record<string, unknown>;
  texts?: Record<string, unknown>;
  site?: Record<string, unknown>;
  content?: Record<string, unknown>;
}

/* ============================ المخزن ============================ */

interface CatalogState {
  version: number;
  source: 'bundled' | 'cache' | 'live';
  texts: Record<string, string>;
  site: SiteSettings;
  appName: string;
}

export const useCatalog = create<CatalogState>(() => ({ version: 0, source: 'bundled', texts: {}, site: {}, appName: 'وتين' }));

/** اشترك في رقم الإصدار حتى يعاد رسم المكوّن عند وصول بيانات جديدة */
export const useCatalogVersion = () => useCatalog((s) => s.version);

/** نص قابل للتعديل من لوحة الإدارة مع نص افتراضي */
export function useText(key: string, fallback: string): string {
  const v = useCatalog((s) => s.texts[key]);
  return typeof v === 'string' && v.trim() ? v : fallback;
}

/* ============================ النسخة الافتراضية ============================ */

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

const DEFAULTS = {
  PRICING: clone(D.PRICING),
  CURRENCY: clone(D.CURRENCY),
  CONTACT: clone(D.CONTACT),
  LICENSE: clone(D.LICENSE),
  SERVICES: clone(D.SERVICES),
  LAB_TESTS: clone(D.LAB_TESTS),
  CATEGORIES: clone(D.CATEGORIES),
  CITIES: clone(D.CITIES),
  FAQ: clone(D.FAQ),
};

/** مصفوفات المحتوى التي يمكن استبدالها كاملة من content/{الاسم}.value */
const CONTENT_ARRAYS = {
  TESTIMONIALS: D.TESTIMONIALS,
  TEAM: D.TEAM,
  HOW_IT_WORKS: D.HOW_IT_WORKS,
  TRUST_CARDS: D.TRUST_CARDS,
  TRUST_STRIP: D.TRUST_STRIP,
  PRIVACY_POLICY: D.PRIVACY_POLICY,
  TERMS: D.TERMS,
  STATS: D.STATS,
  QUICK_SEARCH_TAGS: D.QUICK_SEARCH_TAGS,
  LAB_HIGHLIGHTS: D.LAB_HIGHLIGHTS,
  FEATURED_LAB_IDS: D.FEATURED_LAB_IDS,
  COUPONS: D.COUPONS,
  TRACK_STAGES: D.TRACK_STAGES,
} as Record<string, unknown[]>;
const CONTENT_DEFAULTS = clone(CONTENT_ARRAYS);
export const CONTENT_KEYS = Object.keys(CONTENT_ARRAYS);

/* ============================ أدوات التنقية ============================ */

type Rec = Record<string, unknown>;
const str = (v: unknown, d = '') => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : d);
const num = (v: unknown, d = 0) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(/,/g, '')) : NaN;
  return Number.isFinite(n) ? n : d;
};
const optNum = (v: unknown) => (v === undefined || v === null || v === '' ? undefined : Number.isFinite(num(v, NaN)) ? num(v) : undefined);
const strArr = (v: unknown, d: string[] = []) =>
  Array.isArray(v) ? v.map((x) => str(x)).filter(Boolean) : typeof v === 'string' ? v.split('\n').map((x) => x.trim()).filter(Boolean) : d;
const visible = (r: Rec) => r.hidden !== true && r.active !== false;
const ordered = (rows: Rec[]) =>
  rows
    .map((r, i) => ({ r, i }))
    .sort((a, b) => num(a.r.order, a.i) - num(b.r.order, b.i) || a.i - b.i)
    .map(({ r }) => r);

const SERVICE_CATS = ['doctor', 'nursing', 'physio', 'radiology'] as const;
const LAB_GROUPS = ['packages', 'vitamins', 'organs', 'premarital', 'hormones', 'diabetes', 'routine'] as const;

function toService(r: Rec): Service | null {
  const id = str(r.id);
  const base = DEFAULTS.SERVICES.find((s) => s.id === id);
  const cat = (SERVICE_CATS as readonly string[]).includes(str(r.cat)) ? (str(r.cat) as Service['cat']) : base?.cat;
  const name = str(r.name, base?.name ?? '').trim();
  const price = num(r.price, base?.price ?? NaN);
  if (!id || !cat || !name || !Number.isFinite(price) || price < 0) return null;
  return {
    id,
    cat,
    icon: (str(r.icon) || base?.icon || D.CATEGORIES[cat].icon) as Service['icon'],
    name,
    price,
    oldPrice: r.oldPrice !== undefined ? optNum(r.oldPrice) : base?.oldPrice,
    duration: str(r.duration, base?.duration ?? ''),
    badge: r.badge !== undefined ? str(r.badge) || undefined : base?.badge,
    desc: str(r.desc, base?.desc ?? ''),
    includes: strArr(r.includes, base?.includes ?? []),
    maxAge: r.maxAge !== undefined ? optNum(r.maxAge) : base?.maxAge,
    minAgeMonths: r.minAgeMonths !== undefined ? optNum(r.minAgeMonths) : base?.minAgeMonths,
    requiresPrescription: r.requiresPrescription !== undefined ? r.requiresPrescription === true : base?.requiresPrescription,
  };
}

function toLab(r: Rec): LabTest | null {
  const id = str(r.id);
  const base = DEFAULTS.LAB_TESTS.find((t) => t.id === id);
  const group = (LAB_GROUPS as readonly string[]).includes(str(r.group)) ? (str(r.group) as LabTest['group']) : base?.group;
  const name = str(r.name, base?.name ?? '').trim();
  const price = num(r.price, base?.price ?? NaN);
  const tests = strArr(r.tests, base?.tests ?? []);
  if (!id || !group || !name || !Number.isFinite(price) || price < 0 || !tests.length) return null;
  return {
    id,
    group,
    name,
    en: str(r.en, base?.en ?? ''),
    price,
    oldPrice: r.oldPrice !== undefined ? optNum(r.oldPrice) : base?.oldPrice,
    fasting: num(r.fasting, base?.fasting ?? 0),
    fastingNote: r.fastingNote !== undefined ? str(r.fastingNote) || undefined : base?.fastingNote,
    tat: str(r.tat, base?.tat ?? ''),
    tatH: num(r.tatH, base?.tatH ?? 24),
    pop: num(r.pop, base?.pop ?? 0),
    badge: r.badge !== undefined ? str(r.badge) || undefined : base?.badge,
    tests,
  };
}

function toCity(r: Rec): City | null {
  const name = str(r.name).trim();
  const districts = strArr(r.districts);
  if (!name || !districts.length) return null;
  return { name, eta: str(r.eta, '30–60 دقيقة'), districts };
}

function toFaq(r: Rec): FaqItem | null {
  const q = str(r.q).trim();
  const a = str(r.a).trim();
  return q && a ? { q, a } : null;
}

/** يطبّق قائمة على مصفوفة موجودة في مكانها؛ قائمة فارغة أو غير صالحة = البيانات الافتراضية */
function fillList<T>(target: T[], rows: Rec[] | undefined, map: (r: Rec) => T | null, fallback: T[]) {
  const list = rows?.length ? ordered(rows.filter(visible)).map(map).filter((x): x is T => x !== null) : [];
  // إن وُجدت مستندات لكن لم يصلح أي منها نعود للافتراضي حتى لا تفرغ الشاشة
  const next = list.length || (rows?.length && rows.every((r) => !visible(r))) ? list : clone(fallback);
  target.splice(0, target.length, ...next);
}

function assignObject(target: object, defaults: object, patch: unknown, pick?: (k: string, v: unknown, d: unknown) => unknown) {
  const t = target as Rec;
  const p = (patch && typeof patch === 'object' ? patch : {}) as Rec;
  for (const [k, d] of Object.entries(defaults)) {
    const v = p[k];
    t[k] = v === undefined || v === null ? d : pick ? pick(k, v, d) : v;
  }
}

/* ============================ التطبيق ============================ */

let current: RemoteSnapshot = {};

export function applySnapshot(snap: RemoteSnapshot, source: CatalogState['source']) {
  current = snap;
  try {
    const app = (snap.app ?? {}) as Rec;

    assignObject(D.PRICING, DEFAULTS.PRICING, app.pricing, (_k, v, d) => num(v, d as number));
    assignObject(D.CURRENCY, DEFAULTS.CURRENCY, app.currency, (_k, v, d) => str(v, d as string) || d);
    assignObject(D.CONTACT, DEFAULTS.CONTACT, app.contact, (_k, v, d) => str(v, d as string));
    assignObject(D.LICENSE, DEFAULTS.LICENSE, app.license, (_k, v, d) => str(v, d as string));
    setCurrencySymbol(D.CURRENCY.symbol);

    fillList(D.SERVICES, snap.services, toService, DEFAULTS.SERVICES);
    fillList(D.LAB_TESTS, snap.labTests, toLab, DEFAULTS.LAB_TESTS);
    fillList(D.CITIES, snap.cities, toCity, DEFAULTS.CITIES);
    fillList(D.FAQ, snap.faq, toFaq, DEFAULTS.FAQ);

    // التخصصات: معرّفات ثابتة، تُدمج الحقول القابلة للتعديل
    const cats = new Map((snap.categories ?? []).map((r) => [str(r.id), r]));
    for (const id of Object.keys(DEFAULTS.CATEGORIES) as CategoryId[]) {
      const r = cats.get(id) ?? {};
      const d = DEFAULTS.CATEGORIES[id];
      const c: Category = {
        ...d,
        label: str(r.label) || d.label,
        icon: (str(r.icon) || d.icon) as Category['icon'],
        image: str(r.image) || d.image,
        title: str(r.title) || d.title,
        summary: str(r.summary) || d.summary,
        teaser: str(r.teaser) || d.teaser,
        meta: Array.isArray(r.meta) ? (r.meta as Category['meta']) : d.meta,
      };
      Object.assign(D.CATEGORIES[id], c);
    }
    const allCats = Object.keys(DEFAULTS.CATEGORIES) as CategoryId[];
    const catDocs = ordered((snap.categories ?? []).filter((r) => allCats.includes(str(r.id) as CategoryId)));
    const visibleCats = [
      ...catDocs.filter(visible).map((r) => str(r.id) as CategoryId),
      ...allCats.filter((id) => !cats.has(id)),
    ];
    D.CATEGORY_ORDER.splice(0, D.CATEGORY_ORDER.length, ...visibleCats);

    // محتوى عام: content/{الاسم}.value
    const content = (snap.content ?? {}) as Rec;
    for (const key of CONTENT_KEYS) {
      const v = content[key];
      const next = Array.isArray(v) && v.length ? v : CONTENT_DEFAULTS[key];
      CONTENT_ARRAYS[key].splice(0, CONTENT_ARRAYS[key].length, ...clone(next));
    }

    // الفهارس المشتقة
    D.ALL_ITEMS.splice(0, D.ALL_ITEMS.length, ...D.buildItems(D.SERVICES, D.LAB_TESTS));
    for (const k of Object.keys(D.ITEMS_BY_ID)) delete D.ITEMS_BY_ID[k];
    for (const i of D.ALL_ITEMS) D.ITEMS_BY_ID[i.id] = i;
    for (const k of Object.keys(D.CITIES_BY_NAME)) delete D.CITIES_BY_NAME[k];
    for (const c of D.CITIES) D.CITIES_BY_NAME[c.name] = c;

    const texts = Object.fromEntries(Object.entries((snap.texts ?? {}) as Rec).filter(([, v]) => typeof v === 'string')) as Record<string, string>;
    const site = (snap.site ?? {}) as SiteSettings;
    useCatalog.setState((s) => ({
      version: s.version + 1,
      source,
      texts,
      site,
      appName: texts.appName || str(app.appName) || 'وتين',
    }));
  } catch (e) {
    if (isDev) console.warn('[catalog] تعذّر تطبيق البيانات البعيدة', e);
  }
}

/* ============================ التخزين المحلي ============================ */

const CACHE_KEY = 'wateen.catalog.v1';

export async function loadCached(): Promise<boolean> {
  try {
    const raw = await (await storage()).getItem(CACHE_KEY);
    if (!raw) return false;
    applySnapshot(JSON.parse(raw) as RemoteSnapshot, 'cache');
    return true;
  } catch {
    return false;
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function saveSoon() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    storage()
      .then((s) => s.setItem(CACHE_KEY, JSON.stringify(current)))
      .catch(() => undefined);
  }, 800);
}

/* ============================ الاستماع اللحظي ============================ */

let started = false;

/** يبدأ الاستماع لـ Firestore (مرة واحدة). يعيد دالة الإيقاف. */
export async function startLiveCatalog(): Promise<() => void> {
  if (started) return () => undefined;
  started = true;
  const { collection, doc, onSnapshot } = await import('firebase/firestore');
  const { getDb } = await import('@/lib/firebase');
  const db = getDb();

  const parts: RemoteSnapshot = { ...current };
  let timer: ReturnType<typeof setTimeout> | null = null;
  const flush = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      applySnapshot({ ...parts }, 'live');
      saveSoon();
    }, 150);
  };

  const unsubs: (() => void)[] = [];
  const onErr = (e: unknown) => {
    if (isDev) console.warn('[catalog] Firestore', e);
  };

  for (const name of ['services', 'labTests', 'categories', 'cities', 'faq'] as const) {
    unsubs.push(
      onSnapshot(
        collection(db, name),
        (qs) => {
          parts[name] = qs.docs.map((d) => ({ ...d.data(), id: d.id }));
          flush();
        },
        onErr,
      ),
    );
  }
  for (const [key, path] of [
    ['app', 'app'],
    ['texts', 'texts'],
    ['site', 'site'],
  ] as const) {
    unsubs.push(
      onSnapshot(
        doc(db, 'settings', path),
        (ds) => {
          parts[key] = ds.exists() ? (ds.data() as Rec) : undefined;
          flush();
        },
        onErr,
      ),
    );
  }
  unsubs.push(
    onSnapshot(
      collection(db, 'content'),
      (qs) => {
        parts.content = Object.fromEntries(qs.docs.map((d) => [d.id, (d.data() as Rec).value]));
        flush();
      },
      onErr,
    ),
  );

  return () => {
    unsubs.forEach((u) => u());
    started = false;
  };
}
