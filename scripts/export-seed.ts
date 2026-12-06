/// <reference types="node" />
/** يصدّر بيانات التطبيق المضمّنة بصيغة Firestore (لوحة الإدارة) — npm run export:seed -- <ملف الإخراج> */
import { writeFileSync } from 'node:fs';
import * as D from '../data/wateenData';
import { CONTENT_KEYS } from '../data/remote';

const out = process.argv[2] ?? 'seed.json';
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
