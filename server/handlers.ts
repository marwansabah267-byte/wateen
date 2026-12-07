// منطق مسارات API. كل معالج يأخذ الطلب والاعتماديات حتى يمكن اختباره دون شبكة.
import { identify, issuePhoneSession, issueSession, keyedHash, type Identity } from './auth';
import { adminFromRequest, type AdminDeps } from './adminAuth';
import { OTP_MAX_ATTEMPTS, OTP_MAX_SENDS, OTP_TTL_MS, OTP_WINDOW_MS, newCode, sendWhatsAppCode, whatsappConfig, type Sender } from './otp';
import { getStore, type OrderRow, type Store } from './store';
import { ValidationError, newReference, parseApplication, parseMessage, parseOrder, requirePhone } from './validate';
import { SERVICES, isApplicationStatus, isOrderStatus, normalizeIraqiPhone } from '../data/nabd';

export interface Deps {
  store: Store;
  now: () => Date;
  env: (name: string) => string | undefined;
  sendCode: Sender;
  admin: AdminDeps;
}

export const defaultDeps = (): Deps => ({
  store: getStore(),
  now: () => new Date(),
  env: (n) => process.env[n],
  sendCode: sendWhatsAppCode,
  admin: { projectId: process.env.FIREBASE_PROJECT_ID ?? 'wateen-app-iq', fetch: (...a) => fetch(...a), now: () => Date.now() },
});

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export const preflight = () => new Response(null, { status: 204, headers: corsHeaders });

const DAY_MS = 24 * 60 * 60_000;
const TOO_MANY = (message: string) => json({ error: 'rate_limited', message }, 429);
const UNAUTHORIZED = () => json({ error: 'unauthorized', message: 'انتهت الجلسة، أعد المحاولة' }, 401);
const FORBIDDEN = () => json({ error: 'forbidden', message: 'غير مصرّح' }, 403);
const invalid = (e: ValidationError) => json({ error: 'validation', field: e.field, message: e.message }, 422);
const BAD = () => json({ error: 'bad_request', message: 'طلب غير صالح' }, 400);

/** حدود قابلة للضبط بمتغيرات البيئة */
const limit = (d: Deps, name: string, fallback: number) => {
  const n = Number(d.env(name));
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
const since = (d: Deps, ms = DAY_MS) => new Date(d.now().getTime() - ms).toISOString();
const body = (req: Request) => req.json().catch(() => null);
const isProd = (d: Deps) => d.env('NODE_ENV') === 'production';

/** الحقول التي يراها المستخدم من طلبه (بدون ملاحظات الإدارة ومعرّف الجهاز) */
export function publicOrder(o: OrderRow) {
  return {
    id: o.id,
    service: o.service,
    serviceTitle: SERVICES[o.service]?.short ?? o.service,
    items: o.items,
    patientName: o.patientName,
    area: o.area,
    addressDesc: o.addressDesc,
    notes: o.notes,
    status: o.status,
    createdAt: o.createdAt,
  };
}

// ───────── POST /api/session ─────────
export async function postSession() {
  const { token } = await issueSession();
  return json({ token });
}

// ───────── GET /api/config ─────────
/** هل التحقق برمز واتساب مفعّل؟ */
export function getConfig(d: Deps) {
  return json({ otp: whatsappConfig(d.env) !== null || (!isProd(d) && d.env('OTP_DEV_ECHO') === '1') });
}

// ───────── POST /api/otp/send ─────────
export async function sendOtp(req: Request, d: Deps) {
  const who = await identify(req, d.now());
  if (!who) return UNAUTHORIZED();
  let phone: string;
  try {
    phone = requirePhone((await body(req))?.phone);
  } catch (e) {
    if (e instanceof ValidationError) return invalid(e);
    throw e;
  }
  const cfg = whatsappConfig(d.env);
  const devEcho = !isProd(d) && d.env('OTP_DEV_ECHO') === '1';
  if (!cfg && !devEcho) return json({ required: false });

  const now = d.now();
  const prev = await d.store.getOtp(phone);
  const fresh = !prev || now.getTime() - Date.parse(prev.windowStart) > OTP_WINDOW_MS;
  const sends = fresh ? 0 : prev.sends;
  if (sends >= OTP_MAX_SENDS) return TOO_MANY('أرسلنا عدة رموز لهذا الرقم، انتظر 15 دقيقة ثم حاول مجدداً');

  const code = newCode();
  await d.store.putOtp({
    phone,
    codeHash: await keyedHash(`${phone}.${code}`),
    expiresAt: new Date(now.getTime() + OTP_TTL_MS).toISOString(),
    attempts: 0,
    sends: sends + 1,
    windowStart: fresh ? now.toISOString() : prev.windowStart,
  });
  if (cfg) {
    try {
      await d.sendCode(cfg, phone, code);
    } catch (e) {
      console.error(e);
      return json({ error: 'otp_send_failed', message: 'تعذّر إرسال الرمز عبر واتساب. تأكد أن الرقم مسجّل في واتساب وحاول مجدداً' }, 502);
    }
  }
  return json({ required: true, channel: 'whatsapp', ...(devEcho && !cfg ? { devCode: code } : {}) });
}

// ───────── POST /api/otp/verify ─────────
export async function verifyOtp(req: Request, d: Deps) {
  const who = await identify(req, d.now());
  if (!who) return UNAUTHORIZED();
  const b = await body(req);
  let phone: string;
  try {
    phone = requirePhone(b?.phone);
  } catch (e) {
    if (e instanceof ValidationError) return invalid(e);
    throw e;
  }
  const code = typeof b?.code === 'string' ? b.code.replace(/\D/g, '') : '';
  const row = await d.store.getOtp(phone);
  const expired = !row || Date.parse(row.expiresAt) < d.now().getTime() || !row.codeHash;
  if (expired) return json({ error: 'validation', field: 'code', message: 'انتهت صلاحية الرمز، اطلب رمزاً جديداً' }, 422);
  if (row.attempts >= OTP_MAX_ATTEMPTS) return TOO_MANY('محاولات كثيرة، اطلب رمزاً جديداً');
  if (code.length !== 6 || (await keyedHash(`${phone}.${code}`)) !== row.codeHash) {
    await d.store.putOtp({ ...row, attempts: row.attempts + 1 });
    return json({ error: 'validation', field: 'code', message: 'الرمز غير صحيح' }, 422);
  }
  // الرمز يُستخدم مرة واحدة؛ نُبقي نافذة الإرسال لحساب الحد
  await d.store.putOtp({ ...row, codeHash: '', attempts: 0 });
  await d.store.upsertUser({ phone, verified: true }, d.now().toISOString());
  return json({ token: await issuePhoneSession(who.deviceId, phone, d.now()), phone });
}

// ───────── GET /api/orders ─────────
export async function listOrders(req: Request, d: Deps) {
  const who = await identify(req, d.now());
  if (!who) return UNAUTHORIZED();
  const rows = who.phone ? await d.store.listOrdersByPhone(who.phone, 50) : await d.store.listOrdersByDevice(who.deviceId, 50);
  return json({ orders: rows.map(publicOrder), phone: who.phone });
}

// ───────── POST /api/orders ─────────
export async function createOrder(req: Request, d: Deps) {
  const who = await identify(req, d.now());
  if (!who) return UNAUTHORIZED();
  let input;
  try {
    input = parseOrder(await body(req));
  } catch (e) {
    if (e instanceof ValidationError) return invalid(e);
    return BAD();
  }
  const otpOn = whatsappConfig(d.env) !== null || (!isProd(d) && d.env('OTP_DEV_ECHO') === '1');
  const verified = who.phone === input.phone;
  if (otpOn && !verified) {
    return json({ error: 'phone_unverified', field: 'phone', message: 'أكّد رقم هاتفك برمز واتساب أولاً' }, 403);
  }
  const max = limit(d, 'MAX_ORDERS_PER_DAY', 5);
  if ((await d.store.countOrdersSince({ deviceId: who.deviceId, phone: input.phone }, since(d))) >= max) {
    return TOO_MANY('وصلت للحد اليومي للطلبات. تواصل معنا على واتساب إن كنت بحاجة لطلب إضافي');
  }
  const now = d.now().toISOString();
  let row: OrderRow | null = null;
  for (let i = 0; i < 3 && !row; i++) {
    const candidate: OrderRow = {
      id: newReference('NB'),
      deviceId: who.deviceId,
      phone: input.phone,
      phoneVerified: verified,
      service: input.service,
      items: input.items,
      patientName: input.patientName,
      lat: input.lat,
      lng: input.lng,
      area: input.area,
      addressDesc: input.addressDesc,
      notes: input.notes,
      preferredGender: input.preferredGender,
      status: 'new',
      adminNote: null,
      createdAt: now,
      updatedAt: now,
    };
    if (await d.store.insertOrder(candidate)) row = candidate;
  }
  if (!row) return json({ error: 'server', message: 'تعذّر إنشاء الطلب، حاول مجدداً' }, 500);
  await d.store.upsertUser({ phone: input.phone, name: input.patientName, verified, addOrder: true }, now);
  return json({ order: publicOrder(row) }, 201);
}

// ───────── POST /api/applications ─────────
export async function createApplication(req: Request, d: Deps) {
  const who = await identify(req, d.now());
  if (!who) return UNAUTHORIZED();
  let input;
  try {
    input = parseApplication(await body(req), d.now());
  } catch (e) {
    if (e instanceof ValidationError) return invalid(e);
    return BAD();
  }
  if ((await d.store.countApplicationsSince(who.deviceId, since(d))) >= limit(d, 'MAX_APPLICATIONS_PER_DAY', 3)) {
    return TOO_MANY('استلمنا طلبك سابقاً، وسيتواصل معك فريق التوظيف بعد مراجعته');
  }
  const id = newReference('JN');
  await d.store.insertApplication({ ...input, id, deviceId: who.deviceId, status: 'new', adminNote: null, createdAt: d.now().toISOString() });
  return json({ id }, 201);
}

// ───────── POST /api/messages ─────────
export async function createMessage(req: Request, d: Deps) {
  const who = await identify(req, d.now());
  if (!who) return UNAUTHORIZED();
  let input;
  try {
    input = parseMessage(await body(req));
  } catch (e) {
    if (e instanceof ValidationError) return invalid(e);
    return BAD();
  }
  if ((await d.store.countMessagesSince(who.deviceId, since(d))) >= limit(d, 'MAX_MESSAGES_PER_DAY', 3)) {
    return TOO_MANY('استلمنا رسالتك سابقاً، وسنرد عليك قريباً');
  }
  await d.store.insertMessage({ ...input, id: newReference('MS'), deviceId: who.deviceId, createdAt: d.now().toISOString() });
  return json({ ok: true }, 201);
}

/* ============================ لوحة الإدارة ============================ */

async function asAdmin(req: Request, d: Deps, fn: () => Promise<Response>) {
  const uid = await adminFromRequest(req, d.admin).catch(() => null);
  if (!uid) return FORBIDDEN();
  return fn();
}

// GET /api/admin/overview — الطلبات والمستخدمون وطلبات الانضمام والرسائل في استدعاء واحد
export function adminOverview(req: Request, d: Deps) {
  return asAdmin(req, d, async () => {
    const [orders, users, applications, messages] = await Promise.all([
      d.store.listOrders(1000),
      d.store.listUsers(2000),
      d.store.listApplications(500),
      d.store.listMessages(500),
    ]);
    return json({ orders, users, applications, messages, otp: whatsappConfig(d.env) !== null });
  });
}

// POST /api/admin/orders {id, status?, adminNote?}
export function adminUpdateOrder(req: Request, d: Deps) {
  return asAdmin(req, d, async () => {
    const b = await body(req);
    if (typeof b?.id !== 'string') return BAD();
    const patch: { status?: OrderRow['status']; adminNote?: string | null } = {};
    if (b.status !== undefined) {
      if (!isOrderStatus(b.status)) return BAD();
      patch.status = b.status;
    }
    if (b.adminNote !== undefined) patch.adminNote = typeof b.adminNote === 'string' ? b.adminNote.trim().slice(0, 1000) || null : null;
    const row = await d.store.updateOrder(b.id, patch, d.now().toISOString());
    return row ? json({ order: row }) : json({ error: 'not_found', message: 'الطلب غير موجود' }, 404);
  });
}

// POST /api/admin/applications {id, status?, adminNote?}
export function adminUpdateApplication(req: Request, d: Deps) {
  return asAdmin(req, d, async () => {
    const b = await body(req);
    if (typeof b?.id !== 'string') return BAD();
    const patch: { status?: 'new' | 'reviewing' | 'accepted' | 'rejected'; adminNote?: string | null } = {};
    if (b.status !== undefined) {
      if (!isApplicationStatus(b.status)) return BAD();
      patch.status = b.status;
    }
    if (b.adminNote !== undefined) patch.adminNote = typeof b.adminNote === 'string' ? b.adminNote.trim().slice(0, 1000) || null : null;
    const row = await d.store.updateApplication(b.id, patch);
    return row ? json({ application: row }) : json({ error: 'not_found', message: 'الطلب غير موجود' }, 404);
  });
}

// POST /api/admin/users {phone, action: 'delete'} — حذف كل بيانات المستخدم بطلبه
export function adminUserAction(req: Request, d: Deps) {
  return asAdmin(req, d, async () => {
    const b = await body(req);
    const phone = typeof b?.phone === 'string' ? normalizeIraqiPhone(b.phone) : null;
    if (!phone || b.action !== 'delete') return BAD();
    const deleted = await d.store.deleteUserData(phone);
    return json({ ok: true, phone, deleted });
  });
}

/** يلف المعالج بمعالجة الأخطاء غير المتوقعة */
export async function guard(fn: () => Promise<Response> | Response): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    console.error(e);
    return json({ error: 'server', message: 'حدث خطأ في الخادم، حاول مجدداً' }, 500);
  }
}

export type { Identity };
