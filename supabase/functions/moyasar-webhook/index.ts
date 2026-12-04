// إشعارات Moyasar. التحقق مرحلتان: الرمز السري المشترك، ثم إعادة جلب الفاتورة من Moyasar قبل أي تحديث.
import { admin, json } from '../_shared/http.ts';
import { safeEqual } from '../_shared/moyasar.ts';
import { settleBooking } from '../_shared/settle.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
  const secret = Deno.env.get('MOYASAR_WEBHOOK_SECRET');
  // deno-lint-ignore no-explicit-any
  const body = (await req.json().catch(() => null)) as any;
  if (!secret || !body || typeof body.secret_token !== 'string' || !safeEqual(body.secret_token, secret)) {
    return json({ error: 'unauthorized' }, 401);
  }

  const db = admin();
  const meta = body.data?.metadata ?? {};
  let bookingId: string | null = typeof meta.booking_id === 'string' ? meta.booking_id : null;
  const invoiceId = body.data?.invoice_id ?? (body.type?.startsWith('invoice') ? body.data?.id : null);
  if (!bookingId && typeof invoiceId === 'string') {
    const { data } = await db.from('bookings').select('id').eq('provider_invoice_id', invoiceId).maybeSingle();
    bookingId = data?.id ?? null;
  }
  if (!bookingId) return json({ ok: true, ignored: true }); // حدث لا يخص حجزاً معروفاً

  try {
    await settleBooking(db, bookingId);
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: 'retry' }, 500); // Moyasar يعيد المحاولة
  }
});
