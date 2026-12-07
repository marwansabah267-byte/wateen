/// <reference types="node" />
/** يصدّر بيانات التطبيق المضمّنة بصيغة Firestore (لوحة الإدارة) — npm run export:seed -- <ملف الإخراج> */
import { readFileSync, writeFileSync } from 'node:fs';
import * as D from '../data/wateenData';
import { CONTENT_KEYS } from '../data/remote';
import { THEME_DEFAULTS } from '../constants/palette';
import { HOME_SECTIONS, TEXT_GROUPS } from '../constants/texts';

function iconNames(): string[] {
  const src = readFileSync('components/ui/Icon.tsx', 'utf8');
  const body = src.slice(src.indexOf('const ICONS = {'), src.indexOf('};', src.indexOf('const ICONS = {')));
  return [...body.matchAll(/^\s+'?([a-z0-9-]+)'?:/gm)].map((m) => m[1]);
}

const out = process.argv[2] ?? 'seed.json';
const siteOut = process.argv[3];
const content = Object.fromEntries(CONTENT_KEYS.map((k) => [k, (D as unknown as Record<string, unknown>)[k]]));
const data = {
  services: D.SERVICES.map((s, i) => ({ ...s, order: i, active: true })),
  labTests: D.LAB_TESTS.map((t, i) => ({ ...t, order: i, active: true })),
  categories: D.CATEGORY_ORDER.map((id, i) => ({ ...D.CATEGORIES[id], order: i, active: true })),
  cities: D.CITIES.map((c, i) => ({ ...c, order: i, active: true })),
  faq: D.FAQ.map((f, i) => ({ id: `faq-${i + 1}`, ...f, order: i, active: true })),
  app: { pricing: D.PRICING, contact: D.CONTACT, license: D.LICENSE, workingHours: D.WORKING_HOURS },
  content,
};
writeFileSync(out, JSON.stringify(data, null, 1));
console.log(out, Object.fromEntries(Object.entries(data).map(([k, v]) => [k, Array.isArray(v) ? v.length : Object.keys(v).length])));

// القيم الافتراضية للوحة الإدارة (المظهر، الوسائط، الأقسام، النصوص) — مطابقة لما يستخدمه التطبيق
if (siteOut) {
  const site = {
    theme: THEME_DEFAULTS,
    themeLabels: {
      primary: 'اللون الأساسي (الأزرار والروابط)',
      secondary: 'اللون الثانوي (التأكيد والنجاح)',
      dark: 'اللون الداكن (العناوين والخلفيات الداكنة)',
      background: 'لون الخلفية الفاتحة',
    },
    media: { logo: '', cover: '' },
    mediaLabels: { logo: 'الشعار (يظهر أعلى الرئيسية)', cover: 'صورة البانر الرئيسي' },
    // أسماء الأيقونات المتاحة في التطبيق: اللوحة تعرضها كقائمة اختيار حتى لا يُدخل اسم غير موجود
    icons: iconNames(),
    homeSections: HOME_SECTIONS.map((s) => ({ key: s.key, label: s.label, visible: true })),
    textGroups: TEXT_GROUPS.map((g) => ({
      title: g.title,
      fields: g.fields.map((f) => (f.multiline ? [f.key, f.label, f.value, true] : [f.key, f.label, f.value])),
    })),
  };
  writeFileSync(siteOut, JSON.stringify(site, null, 2) + '\n');
  console.log(siteOut, `${site.textGroups.flatMap((g) => g.fields).length} texts, ${site.homeSections.length} sections`);
}
