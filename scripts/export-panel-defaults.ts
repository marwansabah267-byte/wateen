// يولّد القيم الافتراضية للوحة الإدارة من محتوى التطبيق (مصدر واحد للحقيقة):
// npx tsx scripts/export-panel-defaults.ts
import fs from 'node:fs';
import { ARTICLES, CONTACT_DEFAULTS, FAQ, ORDER_STATUS, APPLICATION_STATUS, SERVICES, BRAND } from '../data/nabd';

const out = {
  brand: BRAND.name,
  contact: CONTACT_DEFAULTS,
  faq: FAQ,
  articles: ARTICLES,
  orderStatus: ORDER_STATUS,
  applicationStatus: APPLICATION_STATUS,
  services: Object.fromEntries(Object.values(SERVICES).map((s) => [s.id, s.short])),
  imageKeys: ['elderly', 'care', 'family', 'nursing', 'physio', 'lab', 'hero', 'join'],
};
fs.writeFileSync('admin-panel/public/nabd-defaults.json', JSON.stringify(out, null, 1) + '\n');
console.log('✓ admin-panel/public/nabd-defaults.json');
