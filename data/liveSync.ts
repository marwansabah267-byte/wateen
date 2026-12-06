/**
 * مزامنة التطبيق: تحميل آخر نسخة محفوظة على الجهاز ثم الاستماع اللحظي لـ Firestore.
 * (منفصلة عن data/remote.ts حتى يستخدم الخادم منطق الدمج دون مكتبات الجوال)
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { applySnapshot, currentSnapshot, type RemoteSnapshot } from './remote';

const isDev = typeof __DEV__ !== 'undefined' && __DEV__;
type Rec = Record<string, unknown>;

/* ============================ التخزين المحلي ============================ */

const CACHE_KEY = 'wateen.catalog.v1';

export async function loadCached(): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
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
    AsyncStorage.setItem(CACHE_KEY, JSON.stringify(currentSnapshot())).catch(() => undefined);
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

  const parts: RemoteSnapshot = { ...currentSnapshot() };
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
