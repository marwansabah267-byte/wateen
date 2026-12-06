/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { refreshCatalog } from '../server/liveCatalog';
import { CATALOG, CITIES, PRICING } from '../server/catalog';
import { computeTotals } from '../server/pricing';
import { applySnapshot } from '../data/remote';

const s = (v: string) => ({ stringValue: v });
const n = (v: number) => ({ integerValue: String(v) });
const doc = (id: string, f: Record<string, unknown>) => ({ name: `x/${id}`, fields: f });

function fakeFetch(fail = false): typeof fetch {
  return (async (url: string) => {
    if (fail) return new Response('no', { status: 500 });
    const u = String(url);
    const body = u.includes('/services?')
      ? { documents: [doc('doc-gp', { price: n(150000), order: n(0) }), doc('doc-x', { cat: s('nursing'), name: s('خدمة جديدة'), price: n(99000) })] }
      : u.includes('/cities?')
        ? { documents: [doc('c1', { name: s('بغداد'), districts: { arrayValue: { values: [s('المنصور')] } } })] }
        : u.includes('/settings/app')
          ? { fields: { pricing: { mapValue: { fields: { EXPRESS_FEE: n(40000) } } } } }
          : {};
    return new Response(JSON.stringify(body), { status: 200 });
  }) as typeof fetch;
}

test('الخادم يقرأ أسعار Firestore ويعود للكتالوج عند الفشل', async () => {
  assert.equal(await refreshCatalog('p', fakeFetch(true), 1e12), false);
  assert.equal(CATALOG['doc-gp'].price, 140000, 'الفشل يبقي الكتالوج المولَّد');

  assert.equal(await refreshCatalog('p', fakeFetch(), 2e12), true);
  assert.equal(CATALOG['doc-gp'].price, 150000);
  assert.equal(CATALOG['doc-x'].price, 99000);
  assert.ok(!CATALOG['doc-peds'], 'الخدمة غير الموجودة في Firestore لم تعد قابلة للحجز');
  assert.ok(CATALOG['lab-cbc'], 'مجموعة فارغة = التحاليل الافتراضية');
  assert.deepEqual(CITIES['بغداد'], ['المنصور']);
  assert.ok(!CITIES['البصرة']);
  assert.equal(PRICING.EXPRESS_FEE, 40000);
  assert.equal(computeTotals(['doc-gp'], true, null).total, 190000);
  applySnapshot({}, 'bundled');
});
