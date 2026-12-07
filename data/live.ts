import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { ARTICLES, CONTACT_DEFAULTS, FAQ, type Article, type ContactSettings, type FaqItem } from './nabd';
import { sanitizeLive, type LiveContent } from './liveSanitize';

/**
 * المحتوى القابل للتعديل من لوحة الإدارة: بيانات التواصل والأسئلة الشائعة (settings/app) والمقالات (articles).
 * يظهر المحتوى المضمَّن فوراً، ثم آخر نسخة محفوظة على الجهاز، ثم نسخة Firestore عند وصولها.
 */
const CACHE_KEY = 'nabd.live.v1';

interface LiveState extends LiveContent {
  set: (c: Partial<LiveContent>) => void;
}

export const useLive = create<LiveState>((set) => ({
  contact: CONTACT_DEFAULTS,
  faq: FAQ,
  articles: ARTICLES,
  set: (c) => set(c),
}));

export const useContact = (): ContactSettings => useLive((s) => s.contact);
export const useFaq = (): FaqItem[] => useLive((s) => s.faq);
export const useArticles = (): Article[] => useLive((s) => s.articles);

let started = false;

export async function startLive(): Promise<void> {
  if (started) return;
  started = true;
  try {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (cached) useLive.getState().set(sanitizeLive(JSON.parse(cached)));
  } catch {
    // نسخة محفوظة تالفة: نتجاهلها
  }
  try {
    const { getDb } = await import('@/lib/firebase');
    const { collection, doc, getDoc, getDocs } = await import('firebase/firestore');
    const db = getDb();
    const [settings, articles] = await Promise.all([getDoc(doc(db, 'settings', 'app')), getDocs(collection(db, 'articles'))]);
    const raw = {
      ...(settings.exists() ? settings.data() : {}),
      articles: articles.empty ? undefined : articles.docs.map((d) => ({ slug: d.id, ...d.data() })),
    };
    const fresh = sanitizeLive(raw);
    useLive.getState().set(fresh);
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
  } catch {
    // دون اتصال أو قبل إعداد Firestore: يبقى المحتوى المضمَّن
  }
}
