// منطق مسارات API. كل معالج يأخذ الطلب والاعتماديات (المخزن، بوابة الدفع) حتى يمكن اختباره دون شبكة.
import { issueSession, userFromRequest } from './auth';
import { createInvoice, fetchInvoice, safeEqual, toHalalas, type MoyasarInvoice } from './moyasar';
import { getStore, type BookingRow, type Store } from './store';
import { ValidationError, newReference, planBooking, safeReturnUrl } from './validate';
import { refreshCatalog } from './liveCatalog';

export interface Deps {
  store: Store;
  createInvoice: typeof createInvoice;
  fetchInvoice: (id: string) => Promise<MoyasarInvoice>;
  now: () => Date;
  env: (name: string) => string | undefined;
}

export const defaultDeps = (): Deps => ({
  store: getStore(),
  createInvoice,
  fetchInvoice,
  now: () => new Date(),
  env: (n) => process.env[n],
});

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

export const preflight = () => new Response(null, { status: 204, headers: corsHeaders });

const DAY_MS = 24 * 60 * 60_000;
const TOO_MANY = (message: string) => json({ error: 'rate_limited', message }, 429);
/** حدود يومية لكل جهاز (قابلة للضبط بمتغيرات البيئة) */
const limit = (d: Deps, name: string, fallback: number) => {
  const n = Number(d.env(name));
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const UNAUTHORIZED = () => json({ error: 'unauthorized', message: 'انتهت الجلسة، أعد المحاولة' }, 401);

const METHOD_LABEL: Record<string, string> = { mada: 'مدى', apple: 'Apple Pay', card: 'بطاقة ائتمانية', cash: 'الدفع عند الزيارة' };

/** صف الحجز ← شكل BookingRecord في التطبيق (بدون بيانات حساسة مثل الهوية والملاحظات) */
export function toRecord(r: BookingRow) {
  const paid = r.paymentStatus === 'paid';
  return {
    id: r.id,
    itemIds: r.itemIds,
    itemNames: r.itemNames,
    date: r.visitDate,
    hour: r.visitHour,
    timeLabel: r.timeLabel,
    express: r.express,
    city: r.city,
    district: r.district,
    street: r.street,
    patientName: r.patientName,
    phone: r.patientPhone,
    payment: r.paymentMethod,
    paymentLabel:
      r.paymentMethod === 'cash' ? METHOD_LABEL.cash : `${METHOD_LABEL[r.paymentMethod]} — ${paid ? 'تم الدفع' : 'بانتظار الدفع'}`,
    coupon: r.coupon,
    subtotal: r.subtotal,
    collectionFee: r.collectionFee,
    expressFee: r.expressFee,
    discount: r.discount,
    vat: r.vat,
    total: r.total,
    fastingHours: r.fastingHours,
    createdAt: r.createdAt,
    paymentStatus: r.paymentStatus,
    status: r.status,
    synced: true,
  };
}

// ───────── POST /api/session ─────────
export async function postSession() {
  const { token } = await issueSession();
  return json({ token });
}

// ───────── GET /api/bookings ─────────
export async function listBookings(req: Request, d: Deps) {
  const userId = await userFromRequest(req);
  if (!userId) return UNAUTHORIZED();
  const rows = await d.store.listByUser(userId, 30);
  return json({ bookings: rows.filter((r) => r.status !== 'cancelled').slice(0, 20).map(toRecord) });
}

// ───────── POST /api/bookings ─────────
export async function createBooking(req: Request, d: Deps) {
  const userId = await userFromRequest(req);
  if (!userId) return UNAUTHORIZED();

  // الأسعار والمدن وأوقات العمل الحالية من لوحة الإدارة (LIVE_CATALOG=0 لتعطيلها)
  if (d.env('LIVE_CATALOG') !== '0') await refreshCatalog(d.env('FIREBASE_PROJECT_ID') ?? 'wateen-app-iq');

  let plan;
  try {
    plan = planBooking(await req.json(), d.now(), { allowOnline: d.env('ONLINE_PAYMENTS') === '1' });
  } catch (e) {
    if (e instanceof ValidationError) return json({ error: 'validation', field: e.field, message: e.message }, 422);
    return json({ error: 'bad_request', message: 'طلب غير صالح' }, 400);
  }
  const { input, totals } = plan;

  // حد يومي للحجوزات من نفس الجهاز يمنع إغراق الجدول بحجوزات وهمية
  const since = new Date(d.now().getTime() - DAY_MS).toISOString();
  const recent = (await d.store.listByUser(userId, 50)).filter((r) => r.createdAt >= since && r.status !== 'cancelled');
  if (recent.length >= limit(d, 'MAX_BOOKINGS_PER_DAY', 5)) {
    return TOO_MANY('وصلت للحد اليومي للحجوزات من هذا الجهاز. تواصل معنا إن كنت بحاجة لحجز إضافي');
  }

  if (!input.express && input.hour !== null) {
    const capacity = Number(d.env('SLOT_CAPACITY') ?? '3');
    if ((await d.store.countSlot(input.city, plan.visitDate, input.hour)) >= capacity) {
      return json({ error: 'validation', field: 'time', message: 'هذا الموعد اكتمل للتو، اختر موعداً آخر' }, 409);
    }
  }

  const cash = input.payment === 'cash';
  const base: Omit<BookingRow, 'id'> = {
    userId,
    itemIds: input.itemIds,
    itemNames: totals.names,
    visitDate: plan.visitDate,
    visitHour: input.hour,
    express: input.express,
    timeLabel: plan.timeLabel,
    city: input.city,
    district: input.district,
    street: input.street + (input.building ? `، ${input.building}` : ''),
    addressType: input.addressType,
    accessNote: input.accessNote ?? null,
    lat: input.gps?.lat ?? null,
    lng: input.gps?.lng ?? null,
    patientName: input.name,
    patientPhone: input.phone,
    patientAge: input.age,
    patientGender: input.gender,
    nationalId: input.nationalId ?? null,
    medicalNotes: input.medicalNotes ?? null,
    sameGender: input.sameGender,
    paymentMethod: input.payment,
    coupon: input.coupon,
    subtotal: totals.subtotal,
    collectionFee: totals.collectionFee,
    expressFee: totals.expressFee,
    discount: totals.discount,
    vat: totals.vat,
    total: totals.total,
    fastingHours: totals.fastingHours,
    status: cash ? 'confirmed' : 'pending_payment',
    paymentStatus: cash ? 'pay_on_visit' : 'unpaid',
    providerInvoiceId: null,
    paymentUrl: null,
    paidAt: null,
    createdAt: d.now().toISOString(),
  };

  // إدراج مع إعادة المحاولة عند تصادم الرقم المرجعي
  let row: BookingRow | null = null;
  for (let attempt = 0; attempt < 4 && !row; attempt++) {
    const candidate = { ...base, id: newReference(d.now()) };
    if (await d.store.insertBooking(candidate)) row = candidate;
  }
  if (!row) return json({ error: 'db', message: 'تعذّر حفظ الحجز' }, 500);

  if (cash) return json({ booking: toRecord(row), paymentUrl: null }, 201);

  // الدفع الإلكتروني: فاتورة مستضافة لدى Moyasar
  const origin = d.env('PUBLIC_API_URL') ?? new URL(req.url).origin;
  const prefixes = (d.env('ALLOWED_RETURN_PREFIXES') ?? 'wateen://').split(',').map((s) => s.trim()).filter(Boolean);
  const success = safeReturnUrl(input.returnUrl, prefixes) ?? `${prefixes[0]}payment-result`;
  try {
    const invoice = await d.createInvoice({
      amountSar: totals.total,
      description: `حجز وتين ${row.id}`,
      bookingId: row.id,
      successUrl: `${success}${success.includes('?') ? '&' : '?'}booking=${row.id}`,
      callbackUrl: `${origin}/api/moyasar-webhook`,
    });
    const updated = await d.store.updateBooking(row.id, { providerInvoiceId: invoice.id, paymentUrl: invoice.url });
    return json({ booking: toRecord(updated ?? row), paymentUrl: invoice.url }, 201);
  } catch (e) {
    console.error(e);
    await d.store.updateBooking(row.id, { status: 'cancelled', paymentStatus: 'failed' });
    return json({ error: 'payment', message: 'تعذّر الاتصال ببوابة الدفع، جرّب لاحقاً أو اختر الدفع عند الزيارة' }, 502);
  }
}

/** يعيد جلب الفاتورة من Moyasar (لا نثق بمحتوى الطلب الوارد) ويحدّث الحجز */
export async function settleBooking(d: Deps, bookingId: string): Promise<BookingRow | null> {
  const b = await d.store.getBooking(bookingId);
  if (!b) return null;
  if (b.paymentStatus === 'paid' || !b.providerInvoiceId) return b;

  const inv = await d.fetchInvoice(b.providerInvoiceId);
  const amountOk = inv.amount === toHalalas(b.total) && inv.currency === 'SAR';
  if (inv.status === 'paid' && amountOk) {
    return d.store.updateBooking(bookingId, { paymentStatus: 'paid', status: 'confirmed', paidAt: d.now().toISOString() });
  }
  if (inv.status === 'failed' || inv.status === 'expired') {
    return d.store.updateBooking(bookingId, { paymentStatus: 'failed', status: 'cancelled' });
  }
  return b;
}

// ───────── POST /api/bookings/:id/verify ─────────
export async function verifyPayment(req: Request, d: Deps, bookingId: string) {
  const userId = await userFromRequest(req);
  if (!userId) return UNAUTHORIZED();
  if (!/^WT-\d{6}-\d{5}$/.test(bookingId)) return json({ error: 'bad_request' }, 400);
  const owned = await d.store.getBooking(bookingId);
  if (!owned || owned.userId !== userId) return json({ error: 'not_found' }, 404);
  try {
    const row = await settleBooking(d, bookingId);
    return row ? json({ booking: toRecord(row) }) : json({ error: 'not_found' }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: 'payment', message: 'تعذّر التحقق من الدفع الآن' }, 502);
  }
}

// ───────── POST /api/moyasar-webhook ─────────
// التحقق مرحلتان: الرمز السري المشترك، ثم إعادة جلب الفاتورة من Moyasar قبل أي تحديث.
export async function moyasarWebhook(req: Request, d: Deps) {
  const secret = d.env('MOYASAR_WEBHOOK_SECRET');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const body = (await req.json().catch(() => null)) as any;
  if (!secret || !body || typeof body.secret_token !== 'string' || !safeEqual(body.secret_token, secret)) {
    return json({ error: 'unauthorized' }, 401);
  }
  const meta = body.data?.metadata ?? {};
  let bookingId: string | null = typeof meta.booking_id === 'string' ? meta.booking_id : null;
  const invoiceId = body.data?.invoice_id ?? (String(body.type ?? '').startsWith('invoice') ? body.data?.id : null);
  if (!bookingId && typeof invoiceId === 'string') bookingId = (await d.store.findByInvoice(invoiceId))?.id ?? null;
  if (!bookingId) return json({ ok: true, ignored: true }); // حدث لا يخص حجزاً معروفاً

  try {
    await settleBooking(d, bookingId);
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: 'retry' }, 500); // Moyasar يعيد المحاولة
  }
}

// ───────── POST /api/callback ─────────
export async function requestCallback(req: Request, d: Deps) {
  const userId = await userFromRequest(req);
  if (!userId) return UNAUTHORIZED();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const b = (await req.json().catch(() => null)) as any;
  const name = typeof b?.name === 'string' ? b.name.trim() : '';
  const phone = typeof b?.phone === 'string' ? b.phone : '';
  const topic = typeof b?.topic === 'string' ? b.topic.trim().slice(0, 300) : '';
  if (name.length < 2 || name.length > 80) return json({ error: 'validation', field: 'name', message: 'أدخل اسمك' }, 422);
  if (!/^07\d{9}$/.test(phone)) return json({ error: 'validation', field: 'phone', message: 'رقم الجوال غير صحيح' }, 422);
  if (!['now', 'morning', 'evening'].includes(b?.preferred)) return json({ error: 'bad_request', message: 'طلب غير صالح' }, 400);
  const since = new Date(d.now().getTime() - DAY_MS).toISOString();
  if ((await d.store.countCallbacksSince(userId, since)) >= limit(d, 'MAX_CALLBACKS_PER_DAY', 3)) {
    return TOO_MANY('استلمنا طلبك سابقاً، وسيتواصل معك الفريق قريباً');
  }
  await d.store.insertCallback({ userId, name, phone, preferred: b.preferred, topic: topic || null });
  return json({ ok: true }, 201);
}

/** يلف المعالج بمعالجة الأخطاء غير المتوقعة */
export async function guard(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    console.error(e);
    return json({ error: 'server', message: 'حدث خطأ في الخادم، حاول مجدداً' }, 500);
  }
}
