/// <reference types="node" />
/**
 * يولّد كتالوج الأسعار للخادم من بيانات التطبيق، حتى يحسب الخادم المبالغ بنفسه ولا يثق بما يرسله التطبيق.
 * التشغيل: npm run gen:catalog
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_ITEMS, CITIES, PRICING, WORKING_HOURS } from '../data/wateenData';

const strip = (s: string) => s.replace(/[⁦-⁩]/g, '');

const items = Object.fromEntries(
  ALL_ITEMS.map((i) => [
    i.id,
    {
      name: strip(i.name),
      price: i.price,
      kind: i.kind,
      fasting: i.kind === 'lab' ? i.fasting : 0,
      ...(i.kind === 'service' && i.maxAge !== undefined ? { maxAge: i.maxAge } : {}),
    },
  ]),
);
const cities = Object.fromEntries(CITIES.map((c) => [c.name, c.districts]));

const out = `// ملف مولَّد تلقائياً بواسطة scripts/gen-catalog.ts — لا تعدّله يدوياً.
export const PRICING = ${JSON.stringify(PRICING, null, 2)} as const;

export interface CatalogItem { name: string; price: number; kind: 'service' | 'lab'; fasting: number; maxAge?: number }

export const CATALOG: Record<string, CatalogItem> = ${JSON.stringify(items, null, 2)};

export const CITIES: Record<string, string[]> = ${JSON.stringify(cities, null, 2)};

export const WORKING_HOURS = ${JSON.stringify(WORKING_HOURS, null, 2)};
`;
writeFileSync(join(process.cwd(), 'server', 'catalog.ts'), out);
console.log(`catalog: ${Object.keys(items).length} items, ${Object.keys(cities).length} cities`);
