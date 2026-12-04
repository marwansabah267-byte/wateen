import { ALL_ITEMS, CATEGORIES } from '@/data/wateenData';
import type { BookableItem } from '@/data/types';
import { normalizeArabic } from './arabic';

function haystack(i: BookableItem): string {
  const extra = i.kind === 'lab' ? [i.en, ...i.tests] : i.includes;
  return normalizeArabic([i.name, i.desc, CATEGORIES[i.cat].label, ...extra].join(' '));
}

const INDEX = ALL_ITEMS.map((i) => ({ item: i, hay: haystack(i), name: normalizeArabic(i.name), en: i.kind === 'lab' ? normalizeArabic(i.en) : '' }));

/** بحث فوري مرتّب بالصلة ثم بالطلب، يدعم تطبيع الحروف العربية. */
export function searchItems(query: string, limit = 20): BookableItem[] {
  const q = normalizeArabic(query);
  if (!q) return [];
  const words = q.split(' ').filter((w) => w.length > 1);
  return INDEX.map(({ item, hay, name, en }) => {
    let score = 0;
    if (name.includes(q)) score += 10;
    if (en && en.includes(q)) score += 8;
    if (hay.includes(q)) score += 3;
    for (const w of words) if (hay.includes(w)) score += 1;
    return { item, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || popularity(b.item) - popularity(a.item))
    .slice(0, limit)
    .map((x) => x.item);
}

const popularity = (i: BookableItem) => (i.kind === 'lab' ? i.pop : 0);

/** مطابقة بسيطة لعنصر مع نص البحث (للفلترة داخل القوائم). */
export function matchesQuery(i: BookableItem, query: string): boolean {
  const q = normalizeArabic(query);
  return !q || haystack(i).includes(q);
}
