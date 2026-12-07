/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { issueSession } from '../server/auth';
import { resetAdminCaches, verifyFirebaseToken } from '../server/adminAuth';
import {
  adminOverview,
  adminUpdateOrder,
  adminUserAction,
  createApplication,
  createMessage,
  createOrder,
  getConfig,
  listOrders,
  sendOtp,
  verifyOtp,
  type Deps,
} from '../server/handlers';
import { MemoryStore } from '../server/store';
import { normalizeIraqiPhone, SERVICES } from '../data/nabd';

const NOW = new Date('2026-12-07T10:00:00Z');

function deps(env: Record<string, string> = {}, extra: Partial<Deps> = {}) {
  const store = new MemoryStore();
  const sent: { phone: string; code: string }[] = [];
  const d: Deps = {
    store,
    now: () => NOW,
    env: (n) => env[n],
    sendCode: async (_cfg, phone, code) => {
      sent.push({ phone, code });
    },
    admin: { projectId: 'proj', fetch: async () => new Response('', { status: 404 }), now: () => NOW.getTime() },
    ...extra,
  };
  return { d, store, sent };
}

const req = (method: string, body?: unknown, token?: string) =>
  new Request('https://x.test/api', {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

const ORDER = {
  service: 'nursing',
  items: [SERVICES.nursing.items[0], 'خدمة غير موجودة'],
  phone: '0770 123 4567',
  patientName: 'أم علي',
  lat: 33.31,
  lng: 44.36,
  area: 'بغداد - المنصور',
  addressDesc: 'قرب جامع الرحمن، دار 12',
  notes: 'المريضة كبيرة في السن',
};

const WA = { WHATSAPP_TOKEN: 't', WHATSAPP_PHONE_NUMBER_ID: '1', WHATSAPP_OTP_TEMPLATE: 'otp' };

test('الهاتف العراقي: تطبيع الصيغ المختلفة', () => {
  assert.equal(normalizeIraqiPhone('07701234567'), '9647701234567');
  assert.equal(normalizeIraqiPhone('+964 770 123 4567'), '9647701234567');
  assert.equal(normalizeIraqiPhone('٠٧٧٠١٢٣٤٥٦٧'), '9647701234567');
  assert.equal(normalizeIraqiPhone('0770123456'), null);
  assert.equal(normalizeIraqiPhone('06701234567'), null);
});

test('بدون واتساب: الطلب يُقبل والرقم غير موثّق، والسجل حسب الجهاز', async () => {
  const { d, store } = deps();
  const { token } = await issueSession();
  assert.deepEqual(await (await getConfig(d)).json(), { otp: false });
  assert.deepEqual(await (await sendOtp(req('POST', { phone: '07701234567' }, token), d)).json(), { required: false });

  const res = await createOrder(req('POST', ORDER, token), d);
  assert.equal(res.status, 201);
  const { order } = await res.json();
  assert.match(order.id, /^NB-[2-9A-Z]{6}$/);
  assert.deepEqual(order.items, [SERVICES.nursing.items[0]]); // عنصر غير معروف يُحذف
  assert.equal('deviceId' in order, false);
  assert.equal('adminNote' in order, false);
  const saved = await store.getOrder(order.id);
  assert.equal(saved?.phone, '9647701234567');
  assert.equal(saved?.phoneVerified, false);

  const mine = await (await listOrders(req('GET', undefined, token), d)).json();
  assert.equal(mine.orders.length, 1);
  const other = await issueSession();
  assert.equal((await (await listOrders(req('GET', undefined, other.token), d)).json()).orders.length, 0);
});

test('مع واتساب: يجب التحقق قبل الطلب، والرمز لمرة واحدة', async () => {
  const { d, store, sent } = deps(WA);
  const { token } = await issueSession();
  assert.equal((await createOrder(req('POST', ORDER, token), d)).status, 403);

  const s = await (await sendOtp(req('POST', { phone: '07701234567' }, token), d)).json();
  assert.deepEqual(s, { required: true, channel: 'whatsapp' }); // الرمز لا يعود للعميل
  assert.equal(sent.length, 1);
  assert.equal(sent[0].phone, '9647701234567');
  const stored = await store.getOtp('9647701234567');
  assert.ok(stored && !stored.codeHash.includes(sent[0].code)); // الرمز مخزّن مجزّأً

  assert.equal((await verifyOtp(req('POST', { phone: '07701234567', code: '000000' === sent[0].code ? '111111' : '000000' }, token), d)).status, 422);
  const v = await verifyOtp(req('POST', { phone: '07701234567', code: sent[0].code }, token), d);
  assert.equal(v.status, 200);
  const { token: phoneToken } = await v.json();
  // إعادة استخدام الرمز مرفوضة
  assert.equal((await verifyOtp(req('POST', { phone: '07701234567', code: sent[0].code }, token), d)).status, 422);

  const res = await createOrder(req('POST', ORDER, phoneToken), d);
  assert.equal(res.status, 201);
  const { order } = await res.json();
  assert.equal((await store.getOrder(order.id))?.phoneVerified, true);
  // رقم موثّق آخر غير الرقم في الطلب مرفوض
  assert.equal((await createOrder(req('POST', { ...ORDER, phone: '07801234567' }, phoneToken), d)).status, 403);

  // السجل حسب الهاتف الموثّق، حتى من جهاز آخر بعد التحقق
  const list = await (await listOrders(req('GET', undefined, phoneToken), d)).json();
  assert.equal(list.phone, '9647701234567');
  assert.equal(list.orders.length, 1);
  const users = await store.listUsers(10);
  assert.equal(users[0].verified, true);
  assert.equal(users[0].ordersCount, 1);
});

test('حدود الإرسال والمحاولات', async () => {
  const { d, sent } = deps(WA);
  const { token } = await issueSession();
  for (let i = 0; i < 3; i++) assert.equal((await sendOtp(req('POST', { phone: '07701234567' }, token), d)).status, 200);
  assert.equal((await sendOtp(req('POST', { phone: '07701234567' }, token), d)).status, 429);
  assert.equal(sent.length, 3);
  const bad = sent[2].code === '123456' ? '654321' : '123456';
  for (let i = 0; i < 5; i++) assert.equal((await verifyOtp(req('POST', { phone: '07701234567', code: bad }, token), d)).status, 422);
  assert.equal((await verifyOtp(req('POST', { phone: '07701234567', code: sent[2].code }, token), d)).status, 429);
});

test('الطلب: التحقق من المدخلات وحد يومي', async () => {
  const { d } = deps();
  const { token } = await issueSession();
  const bad = async (patch: object, field: string) => {
    const r = await createOrder(req('POST', { ...ORDER, ...patch }, token), d);
    assert.equal(r.status, 422);
    assert.equal((await r.json()).field, field);
  };
  await bad({ service: 'doctor' }, 'service');
  await bad({ phone: '123' }, 'phone');
  await bad({ patientName: 'a' }, 'patientName');
  await bad({ lat: 10, lng: 10 }, 'location');
  await bad({ addressDesc: 'x' }, 'addressDesc');
  assert.equal((await createOrder(req('POST', ORDER, 'v1.bad.sig'), d)).status, 401);
  for (let i = 0; i < 5; i++) assert.equal((await createOrder(req('POST', ORDER, token), d)).status, 201);
  assert.equal((await createOrder(req('POST', ORDER, token), d)).status, 429);
});

test('طلب الانضمام والرسائل', async () => {
  const { d, store } = deps();
  const { token } = await issueSession();
  const app = {
    fullName: 'زينب علي حسين',
    gender: 'f',
    birthYear: 1995,
    phone: '07501234567',
    email: 'z@example.com',
    governorate: 'بغداد',
    area: 'الكرادة',
    specialty: 'ممرض / ممرضة',
    degree: 'بكالوريوس',
    institution: 'كلية التمريض - جامعة بغداد',
    graduationYear: 2017,
    licenseNo: 'N-12345',
    experienceYears: 6,
    availability: ['صباحاً', 'غير موجود'],
    hasTransport: true,
    consent: true,
  };
  const r = await createApplication(req('POST', app, token), d);
  assert.equal(r.status, 201);
  const saved = (await store.listApplications(5))[0];
  assert.deepEqual(saved.availability, ['صباحاً']);
  assert.equal(saved.status, 'new');
  const noConsent = await createApplication(req('POST', { ...app, consent: false }, token), d);
  assert.equal((await noConsent.json()).field, 'consent');
  const young = await createApplication(req('POST', { ...app, birthYear: 2015 }, token), d);
  assert.equal((await young.json()).field, 'birthYear');

  assert.equal((await createMessage(req('POST', { name: 'محمد', phone: '07701234567', message: 'استفسار عن الأسعار' }, token), d)).status, 201);
  assert.equal((await createMessage(req('POST', { name: 'محمد', phone: '07701234567', message: '' }, token), d)).status, 422);
});

/* ============================ المدير ============================ */

const b64url = (b: ArrayBuffer | Uint8Array) =>
  Buffer.from(b instanceof Uint8Array ? b : new Uint8Array(b)).toString('base64url');

async function firebaseFixture() {
  const kp = (await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  )) as CryptoKeyPair;
  const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
  const sign = async (claims: object, kid = 'k1') => {
    const h = b64url(new TextEncoder().encode(JSON.stringify({ alg: 'RS256', kid, typ: 'JWT' })));
    const p = b64url(new TextEncoder().encode(JSON.stringify(claims)));
    const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', kp.privateKey, new TextEncoder().encode(`${h}.${p}`));
    return `${h}.${p}.${b64url(sig)}`;
  };
  const nowS = Math.floor(NOW.getTime() / 1000);
  const claims = (o: object = {}) => ({ aud: 'proj', iss: 'https://securetoken.google.com/proj', sub: 'admin-uid', iat: nowS - 10, exp: nowS + 3600, ...o });
  const fetchMock: typeof fetch = async (input, init) => {
    const url = String(input);
    if (url.includes('jwk')) return new Response(JSON.stringify({ keys: [jwk] }));
    if (url.includes('/admins/admin-uid')) {
      const auth = new Headers(init?.headers).get('Authorization');
      return new Response('{}', { status: auth?.startsWith('Bearer ') ? 200 : 403 });
    }
    return new Response('{}', { status: 404 });
  };
  return { sign, claims, fetchMock };
}

test('رمز Firebase: التوقيع والجمهور والانتهاء', async () => {
  resetAdminCaches();
  const { sign, claims, fetchMock } = await firebaseFixture();
  const ad = { projectId: 'proj', fetch: fetchMock, now: () => NOW.getTime() };
  assert.equal(await verifyFirebaseToken(await sign(claims()), ad), 'admin-uid');
  assert.equal(await verifyFirebaseToken(await sign(claims({ aud: 'other' })), ad), null);
  assert.equal(await verifyFirebaseToken(await sign(claims({ exp: 1 })), ad), null);
  assert.equal(await verifyFirebaseToken(await sign(claims({ iss: 'https://evil' })), ad), null);
  const t = await sign(claims());
  const tampered = t.split('.');
  tampered[1] = b64url(new TextEncoder().encode(JSON.stringify(claims({ sub: 'someone-else' }))));
  assert.equal(await verifyFirebaseToken(tampered.join('.'), ad), null);
  assert.equal(await verifyFirebaseToken('garbage', ad), null);
});

test('لوحة الإدارة: مدير فقط، وتحديث حالة الطلب', async () => {
  resetAdminCaches();
  const { sign, claims, fetchMock } = await firebaseFixture();
  const { d } = deps({}, { admin: { projectId: 'proj', fetch: fetchMock, now: () => NOW.getTime() } });
  const { token } = await issueSession();
  const { order } = await (await createOrder(req('POST', ORDER, token), d)).json();

  assert.equal((await adminOverview(req('GET'), d)).status, 403);
  assert.equal((await adminOverview(req('GET', undefined, token), d)).status, 403); // رمز جهاز ليس رمز مدير
  const notAdmin = await sign(claims({ sub: 'random-user' }));
  assert.equal((await adminOverview(req('GET', undefined, notAdmin), d)).status, 403);

  const admin = await sign(claims());
  const ov = await (await adminOverview(req('GET', undefined, admin), d)).json();
  assert.equal(ov.orders.length, 1);
  assert.equal(ov.orders[0].phone, '9647701234567');
  assert.equal(ov.users.length, 1);

  const up = await adminUpdateOrder(req('POST', { id: order.id, status: 'confirmed', adminNote: 'الموعد الساعة 5 عصراً' }, admin), d);
  assert.equal(up.status, 200);
  assert.equal((await adminUpdateOrder(req('POST', { id: order.id, status: 'weird' }, admin), d)).status, 400);
  const mine = await (await listOrders(req('GET', undefined, token), d)).json();
  assert.equal(mine.orders[0].status, 'confirmed');
  assert.equal('adminNote' in mine.orders[0], false);
});

test('لوحة الإدارة: حذف بيانات مستخدم بطلبه', async () => {
  resetAdminCaches();
  const { sign, claims, fetchMock } = await firebaseFixture();
  const { d } = deps({}, { admin: { projectId: 'proj', fetch: fetchMock, now: () => NOW.getTime() } });
  const { token } = await issueSession();
  await createOrder(req('POST', ORDER, token), d);
  const admin = await sign(claims());

  assert.equal((await adminUserAction(req('POST', { phone: '07701234567', action: 'delete' }, token), d)).status, 403);
  assert.equal((await adminUserAction(req('POST', { phone: 'x', action: 'delete' }, admin), d)).status, 400);
  const r = await (await adminUserAction(req('POST', { phone: '0770 123 4567', action: 'delete' }, admin), d)).json();
  assert.equal(r.deleted.orders, 1);
  const ov = await (await adminOverview(req('GET', undefined, admin), d)).json();
  assert.equal(ov.orders.length, 0);
  assert.equal(ov.users.length, 0);
});
