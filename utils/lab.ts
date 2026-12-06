import { LAB_TESTS, type LabSort } from '@/data/wateenData';
import type { LabGroupId, LabTest } from '@/data/types';
import { useCatalog } from '@/data/remote';
import { normalizeArabic } from './arabic';

/** فهرس البحث يُعاد بناؤه عند وصول بيانات جديدة من لوحة الإدارة */
let hayVersion = -1;
let HAY = new Map<string, string>();
function hay() {
  const v = useCatalog.getState().version;
  if (v !== hayVersion) {
    HAY = new Map(LAB_TESTS.map((t) => [t.id, normalizeArabic([t.name, t.en, ...t.tests].join(' '))]));
    hayVersion = v;
  }
  return HAY;
}

const SORTERS: Record<LabSort, (a: LabTest, b: LabTest) => number> = {
  popular: (a, b) => b.pop - a.pop,
  asc: (a, b) => a.price - b.price,
  desc: (a, b) => b.price - a.price,
  fast: (a, b) => a.tatH - b.tatH || a.price - b.price,
};

/** فلترة كتالوج المختبر حسب الفئة والبحث (عربي/إنجليزي) ثم ترتيبه */
export function filterLabTests(group: LabGroupId, query: string, sort: LabSort): LabTest[] {
  const q = normalizeArabic(query);
  return LAB_TESTS.filter((t) => group === 'all' || t.group === group)
    .filter((t) => !q || (hay().get(t.id) ?? '').includes(q))
    .sort(SORTERS[sort]);
}

export const labGroupCount = (group: LabGroupId) => (group === 'all' ? LAB_TESTS.length : LAB_TESTS.filter((t) => t.group === group).length);

export const resultsLabel = (n: number) => (n === 0 ? 'لا توجد نتائج' : n === 1 ? 'نتيجة واحدة' : n === 2 ? 'نتيجتان' : n <= 10 ? `${n} نتائج` : `${n} نتيجة`);
