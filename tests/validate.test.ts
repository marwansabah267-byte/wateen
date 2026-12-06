/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ValidationError, newReference, planBooking, riyadhNow, safeReturnUrl } from '../server/validate';

// 2026-12-04 05:00 UTC = 08:00 بتوقيت بغداد
const NOW = new Date('2026-12-04T05:00:00Z');
const base = {
  itemIds: ['lab-vitd', 'lab-cbc'],
  express: false,
  date: '2026-12-05',
  hour: 7,
  city: 'بغداد',
  district: 'المنصور',
  street: 'شارع 14 رمضان',
  addressType: 'home',
  name: 'علي الشهري',
  phone: '07701234567',
  age: 35,
  gender: 'm',
  sameGender: false,
  payment: 'cash',
  coupon: null,
};
const fieldOf = (patch: object, now = NOW) => {
  try {
    planBooking({ ...base, ...patch }, now);
    return null;
  } catch (e) {
    assert.ok(e instanceof ValidationError);
    return (e as ValidationError).field;
  }
};

test('طلب سليم يُقبل ويُسعَّر من الخادم', () => {
  const p = planBooking({ ...base, itemIds: ['lab-vitd', 'lab-vitd', 'lab-cbc'], total: 1 }, NOW);
  assert.deepEqual(p.input.itemIds, ['lab-vitd', 'lab-cbc']); // إزالة التكرار
  assert.equal(p.timeLabel, '07:00 ص – 08:00 ص');
  assert.equal(p.totals.total, 94000); // 45,000 + 21,000 + رسوم سحب 28,000 // يتجاهل أي "total" من العميل
});

test('توقيت بغداد', () => {
  assert.deepEqual({ date: riyadhNow(NOW).date, hour: riyadhNow(NOW).hour }, { date: '2026-12-04', hour: 8 });
  assert.deepEqual(riyadhNow(new Date('2026-12-04T22:30:00Z')).date, '2026-12-05');
});

test('رفض المدخلات غير الصالحة برسائل حسب الحقل', () => {
  assert.equal(fieldOf({ itemIds: [] }), 'items');
  assert.equal(fieldOf({ itemIds: ['nope'] }), 'items');
  assert.equal(fieldOf({ city: 'الرياض' }), 'city');
  assert.equal(fieldOf({ district: 'حي غير موجود' }), 'district');
  assert.equal(fieldOf({ street: 'ش' }), 'street');
  assert.equal(fieldOf({ date: '2026-12-03' }), 'date'); // أمس
  assert.equal(fieldOf({ date: '2026-12-18' }), 'date'); // بعد 14 يوماً
  assert.equal(fieldOf({ date: '2026-12-04', hour: 9 }), 'time'); // الساعة الحالية + 1
  assert.equal(fieldOf({ date: '2026-12-04', hour: 10 }), null);
  assert.equal(fieldOf({ hour: 23 }), 'time');
  assert.equal(fieldOf({ name: 'علي' }), 'name');
  assert.equal(fieldOf({ phone: '0551234567' }), 'phone');
  assert.equal(fieldOf({ age: 130 }), 'age');
  assert.equal(fieldOf({ itemIds: ['doc-peds'], age: 20 }), 'age');
  assert.equal(fieldOf({ gender: 'x' }), 'gender');
  assert.equal(fieldOf({ nationalId: '12ab' }), 'nationalId');
  assert.equal(fieldOf({ payment: 'bitcoin' }), 'payment');
  assert.equal(fieldOf({ payment: 'card' }), 'payment'); // الدفع الإلكتروني معطّل افتراضياً
  assert.equal(fieldOf({ coupon: 'BAD' }), 'coupon');
  assert.equal(fieldOf({ itemIds: ['lab-vitd'], coupon: 'FIRST50' }), 'coupon'); // 45,000 < 70,000
});

test('الزيارة العاجلة بحسب ساعات العمل في بغداد', () => {
  assert.equal(fieldOf({ express: true }), null);
  assert.equal(fieldOf({ express: true }, new Date('2026-12-04T19:30:00Z')), 'time'); // 22:30 بغداد
  assert.equal(planBooking({ ...base, express: true, date: 'x', hour: null }, NOW).visitDate, '2026-12-04');
});

test('الرقم المرجعي ورابط العودة الآمن', () => {
  assert.match(newReference(NOW), /^WT-261204-\d{5}$/);
  assert.equal(safeReturnUrl('wateen://payment-result', ['wateen://']), 'wateen://payment-result');
  assert.equal(safeReturnUrl('https://evil.example/x', ['wateen://']), null);
});

test('أوقات العمل: يوم مغلق ونافذة خارج الدوام', async () => {
  const { slotHoursForDay } = await import('../server/pricing');
  const wh = { sun: { open: '09:00', close: '21:00', closed: false }, fri: { open: '', close: '', closed: true } };
  assert.deepEqual(slotHoursForDay(0, wh as never), [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
  assert.deepEqual(slotHoursForDay(5, wh as never), []);
  assert.deepEqual(slotHoursForDay(0, { sun: { open: '08:30', close: '00:00', closed: false } } as never).slice(0, 1), [9]);
  const { slotHoursForDay: client } = await import('../data/wateenData');
  for (let d = 0; d < 7; d++) assert.deepEqual(client(d, wh as never), slotHoursForDay(d, wh as never));
});
