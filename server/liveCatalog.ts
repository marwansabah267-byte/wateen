/**
 * الخادم يقرأ الأسعار والمدن وأوقات العمل الحالية من Firestore (قراءة عامة عبر REST) مع ذاكرة 60 ثانية،
 * ويطبّق منطق الدمج نفسه الذي يستخدمه التطبيق (data/remote.ts) لضمان تطابق الحساب.
 * عند أي خطأ يبقى آخر كتالوج سليم (أو الكتالوج المولَّد في server/catalog.ts).
 */
import * as D from '../data/wateenData';
import { applySnapshot, type RemoteSnapshot } from '../data/remote';
import { CATALOG, CITIES, PRICING, WORKING_HOURS } from './catalog';

const TTL_MS = 60_000;
let fetchedAt = 0;
let inflight: Promise<boolean> | null = null;

type FsValue = Record<string, unknown>;
function fromValue(v: FsValue): unknown {
  if ('mapValue' in v) return fromFields(((v.mapValue as FsValue)?.fields ?? {}) as Record<string, FsValue>);
  if ('arrayValue' in v) return (((v.arrayValue as FsValue)?.values ?? []) as FsValue[]).map(fromValue);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('nullValue' in v) return null;
  return Object.values(v)[0];
}
const fromFields = (f: Record<string, FsValue>) => Object.fromEntries(Object.entries(f).map(([k, x]) => [k, fromValue(x)]));

async function getJson(url: string, fetcher: typeof fetch) {
  const res = await fetcher(url, { headers: { Accept: 'application/json' } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`firestore ${res.status}`);
  return res.json() as Promise<Record<string, unknown>>;
}

export async function fetchSnapshot(project: string, fetcher: typeof fetch = fetch): Promise<RemoteSnapshot> {
  const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
  const list = async (c: string) => {
    const r = await getJson(`${base}/${c}?pageSize=500`, fetcher);
    return ((r?.documents ?? []) as { name: string; fields?: Record<string, FsValue> }[]).map((d) => ({
      ...fromFields(d.fields ?? {}),
      id: d.name.split('/').pop(),
    }));
  };
  const [services, labTests, cities, app] = await Promise.all([
    list('services'),
    list('labTests'),
    list('cities'),
    getJson(`${base}/settings/app`, fetcher),
  ]);
  return { services, labTests, cities, app: app ? fromFields((app.fields ?? {}) as Record<string, FsValue>) : undefined };
}

/** ينقل البيانات المدموجة إلى هياكل الخادم في مكانها */
export function syncServerCatalog() {
  for (const k of Object.keys(CATALOG)) delete CATALOG[k];
  for (const i of D.ALL_ITEMS) {
    CATALOG[i.id] = {
      name: i.name.replace(/[⁦-⁩]/g, ''),
      price: i.price,
      kind: i.kind,
      fasting: i.kind === 'lab' ? i.fasting : 0,
      ...(i.kind === 'service' && i.maxAge !== undefined ? { maxAge: i.maxAge } : {}),
    };
  }
  for (const k of Object.keys(CITIES)) delete CITIES[k];
  for (const c of D.CITIES) CITIES[c.name] = c.districts;
  Object.assign(PRICING as Record<string, number>, D.PRICING);
  Object.assign(WORKING_HOURS as Record<string, unknown>, JSON.parse(JSON.stringify(D.WORKING_HOURS)));
}

/** يحدّث الكتالوج إن مضى أكثر من دقيقة. يعيد true إن كانت البيانات حية. */
export function refreshCatalog(project: string, fetcher: typeof fetch = fetch, now = Date.now()): Promise<boolean> {
  if (now - fetchedAt < TTL_MS) return Promise.resolve(true);
  inflight ??= fetchSnapshot(project, fetcher)
    .then((snap) => {
      applySnapshot(snap, 'live');
      syncServerCatalog();
      fetchedAt = now;
      return true;
    })
    .catch(() => false)
    .finally(() => {
      inflight = null;
    });
  return inflight;
}
