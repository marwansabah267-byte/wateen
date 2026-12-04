/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALL_ITEMS } from '../data/wateenData';
import { bookingTotals } from '../utils/pricing';
import { CATALOG } from '../supabase/functions/_shared/catalog.ts';
import { computeTotals, type CouponCode } from '../supabase/functions/_shared/pricing.ts';
import { safeEqual, toHalalas } from '../supabase/functions/_shared/moyasar.ts';

test('الكتالوج المولَّد مطابق لبيانات التطبيق (أعد npm run gen:catalog عند الاختلاف)', () => {
  assert.equal(Object.keys(CATALOG).length, ALL_ITEMS.length);
  for (const i of ALL_ITEMS) assert.equal(CATALOG[i.id]?.price, i.price, i.id);
});

test('حساب الخادم = حساب التطبيق لـ 3000 طلب عشوائي', () => {
  let seed = 42;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const ids = ALL_ITEMS.map((i) => i.id);
  const coupons: (CouponCode | null)[] = [null, 'WATEEN15', 'FIRST50'];
  for (let n = 0; n < 3000; n++) {
    const pick = [...new Set(Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => ids[Math.floor(rnd() * ids.length)]))];
    const express = rnd() < 0.3;
    const coupon = coupons[Math.floor(rnd() * 3)];
    const c = bookingTotals(pick, { express, coupon });
    const s = computeTotals(pick, express, coupon);
    for (const k of ['subtotal', 'collectionFee', 'expressFee', 'discount', 'vat', 'total'] as const) assert.equal(s[k], c[k], `${k} ${pick} ${coupon}`);
  }
});

test('حالات معروفة من الاختبار اليدوي', () => {
  assert.equal(computeTotals(['lab-vitd', 'lab-cbc', 'lab-lipid'], false, 'WATEEN15').total, 300.09);
  assert.equal(computeTotals(['doc-peds'], false, 'FIRST50').total, 458.85);
  assert.equal(computeTotals(['lab-vitd'], false, null).collectionFee, 79);
});

test('التحويل إلى هللة دون أخطاء الفاصلة العائمة', () => {
  assert.equal(toHalalas(300.09), 30009);
  assert.equal(toHalalas(0.1 + 0.2), 30);
  assert.equal(toHalalas(458.85), 45885);
});

test('مقارنة الرمز السري', () => {
  assert.ok(safeEqual('abc', 'abc'));
  assert.ok(!safeEqual('abc', 'abd'));
  assert.ok(!safeEqual('abc', 'abcd'));
});
