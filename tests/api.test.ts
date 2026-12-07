/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { issueSession } from '../server/auth';
import * as H from '../server/handlers';
import { MemoryStore } from '../server/store';

const NOW = new Date('2026-12-04T05:00:00Z'); // 08:00 بتوقيت بغداد
const ENV: Record<string, string> = { SLOT_CAPACITY: '1', MOYASAR_WEBHOOK_SECRET: 'whsec', ALLOWED_RETURN_PREFIXES: 'wateen://', ONLINE_PAYMENTS: '1', LIVE_CATALOG: '0' };

function deps(invoice: { status: string; amount?: number } = { status: 'initiated' }) {
  const store = new MemoryStore();
  let amount = 0;
  const d: H.Deps = {
    store,
    now: () => NOW,
    env: (n) => ENV[n],
    createInvoice: async (o) => {
      amount = Math.round(o.amountSar * 100);
      return { id: 'inv_1', status: 'initiated', amount, currency: 'SAR', url: 'https://pay.example/inv_1' };
    },
    fetchInvoice: async (id) => ({ id, status: invoice.status, amount: invoice.amount ?? amount, currency: 'SAR', url: '' }),
  };
  return { d, store };
}

const body = (payment: string, hour = 9) => ({
  itemIds: ['lab-vitd', 'lab-cbc'],
  express: false,
  date: '2026-12-05',
  hour,
  city: 'بغداد',
  district: 'المنصور',
  street: 'شارع 14 رمضان',
  addressType: 'home',
  name: 'علي الشهري',
  phone: '07701234567',
  age: 35,
  gender: 'm',
  sameGender: false,
  payment,
  coupon: 'WATEEN15',
  total: 1, // يجب أن يتجاهله الخادم
});

const req = (token: string | null, b?: object, url = 'http://localhost/api/bookings') =>
  new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: b ? JSON.stringify(b) : undefined,
  });

test('الجلسة: رمز مزوّر أو غائب يُرفض', async () => {
  const { d } = deps();
  const { token } = await issueSession();
  assert.equal((await H.createBooking(req(null, body('cash')), d)).status, 401);
  assert.equal((await H.createBooking(req(token.slice(0, -2) + 'xx', body('cash')), d)).status, 401);
});

test('حجز نقدي: تسعير من الخادم، مؤكد، والسعة تُحترم', async () => {
  const { d } = deps();
  const { token } = await issueSession();
  const res = await H.createBooking(req(token, body('cash')), d);
  assert.equal(res.status, 201);
  const { booking, paymentUrl } = await res.json();
  assert.equal(paymentUrl, null);
  assert.equal(booking.status, 'confirmed');
  assert.notEqual(booking.total, 1);
  // الموعد نفسه ممتلئ (SLOT_CAPACITY=1)
  const full = await H.createBooking(req(token, body('cash')), d);
  assert.equal(full.status, 409);
  assert.equal((await full.json()).field, 'time');
  // القائمة تخص صاحب الجلسة فقط
  const other = await issueSession();
  const mine = await (await H.listBookings(req(token), d)).json();
  const theirs = await (await H.listBookings(req(other.token), d)).json();
  assert.equal(mine.bookings.length, 1);
  assert.equal(theirs.bookings.length, 0);
});

test('الدفع الإلكتروني: فاتورة ثم تحقق، ولا يتحقق غير المالك', async () => {
  const { d, store } = deps({ status: 'paid' });
  const { token } = await issueSession();
  const created = await (await H.createBooking(req(token, body('mada')), d)).json();
  assert.equal(created.paymentUrl, 'https://pay.example/inv_1');
  assert.equal(created.booking.paymentStatus, 'unpaid');
  const id = created.booking.id;
  const stranger = await issueSession();
  assert.equal((await H.verifyPayment(req(stranger.token), d, id)).status, 404);
  const v = await (await H.verifyPayment(req(token), d, id)).json();
  assert.equal(v.booking.paymentStatus, 'paid');
  assert.equal((await store.getBooking(id))?.status, 'confirmed');
});

test('الدفع: مبلغ لا يطابق لا يؤكد الحجز', async () => {
  const { d } = deps({ status: 'paid', amount: 100 });
  const { token } = await issueSession();
  const created = await (await H.createBooking(req(token, body('card')), d)).json();
  const v = await (await H.verifyPayment(req(token), d, created.booking.id)).json();
  assert.equal(v.booking.paymentStatus, 'unpaid');
});

test('Webhook: الرمز السري مطلوب، والفاتورة تُعاد جلبها', async () => {
  const { d, store } = deps({ status: 'paid' });
  const { token } = await issueSession();
  const created = await (await H.createBooking(req(token, body('apple')), d)).json();
  const hook = (secret: string) =>
    H.moyasarWebhook(req(null, { secret_token: secret, type: 'invoice_paid', data: { id: 'inv_1' } }, 'http://localhost/api/moyasar-webhook'), d);
  assert.equal((await hook('wrong')).status, 401);
  assert.equal((await store.getBooking(created.booking.id))?.paymentStatus, 'unpaid');
  assert.equal((await hook('whsec')).status, 200);
  assert.equal((await store.getBooking(created.booking.id))?.paymentStatus, 'paid');
});

test('طلب اتصال: تحقق من الحقول', async () => {
  const { d, store } = deps();
  const { token } = await issueSession();
  const url = 'http://localhost/api/callback';
  assert.equal((await H.requestCallback(req(token, { name: 'س', phone: '07701234567', preferred: 'now' }, url), d)).status, 422);
  assert.equal((await H.requestCallback(req(token, { name: 'سارة', phone: '07701234567', preferred: 'now' }, url), d)).status, 201);
  assert.equal(store.callbacks.length, 1);
});

test('حد يومي: الحجوزات وطلبات الاتصال من نفس الجهاز', async () => {
  const { d } = deps();
  ENV.SLOT_CAPACITY = '99';
  ENV.MAX_BOOKINGS_PER_DAY = '2';
  try {
    const { token } = await issueSession();
    assert.equal((await H.createBooking(req(token, body('cash', 9)), d)).status, 201);
    assert.equal((await H.createBooking(req(token, body('cash', 10)), d)).status, 201);
    const third = await H.createBooking(req(token, body('cash', 11)), d);
    assert.equal(third.status, 429);
    // جهاز آخر غير متأثر
    const other = await issueSession();
    assert.equal((await H.createBooking(req(other.token, body('cash', 12)), d)).status, 201);

    const cb = { name: 'علي', phone: '07701234567', preferred: 'now' };
    const url = 'http://localhost/api/callback';
    for (let i = 0; i < 3; i++) assert.equal((await H.requestCallback(req(token, cb, url), d)).status, 201);
    assert.equal((await H.requestCallback(req(token, cb, url), d)).status, 429);
  } finally {
    ENV.SLOT_CAPACITY = '1';
    delete ENV.MAX_BOOKINGS_PER_DAY;
  }
});
