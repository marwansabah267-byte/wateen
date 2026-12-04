// إنشاء حجز: تحقق كامل + تسعير من الخادم + فحص السعة + فاتورة Moyasar للدفع الإلكتروني.
import { admin, corsHeaders, json, requireUser, toRecord } from '../_shared/http.ts';
import { createInvoice } from '../_shared/moyasar.ts';
import { ValidationError, newReference, planBooking, safeReturnUrl } from '../_shared/validate.ts';

const SLOT_CAPACITY = Number(Deno.env.get('SLOT_CAPACITY') ?? '3');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const userId = await requireUser(req);
  if (!userId) return json({ error: 'unauthorized', message: 'انتهت الجلسة، أعد فتح التطبيق' }, 401);

  let plan;
  try {
    plan = planBooking(await req.json());
  } catch (e) {
    if (e instanceof ValidationError) return json({ error: 'validation', field: e.field, message: e.message }, 422);
    return json({ error: 'bad_request', message: 'طلب غير صالح' }, 400);
  }
  const { input, totals } = plan;
  const db = admin();

  // فحص السعة للمواعيد المجدولة
  if (!input.express) {
    const { count, error } = await db
      .from('bookings')
      .select('id', { count: 'exact', head: true })
      .eq('city', input.city)
      .eq('visit_date', plan.visitDate)
      .eq('visit_hour', input.hour)
      .neq('status', 'cancelled');
    if (error) return json({ error: 'db', message: 'تعذّر التحقق من الموعد' }, 500);
    if ((count ?? 0) >= SLOT_CAPACITY) return json({ error: 'validation', field: 'time', message: 'هذا الموعد اكتمل للتو، اختر موعداً آخر' }, 409);
  }

  const cash = input.payment === 'cash';
  const row = {
    user_id: userId,
    item_ids: input.itemIds,
    item_names: totals.names,
    visit_date: plan.visitDate,
    visit_hour: input.hour,
    express: input.express,
    time_label: plan.timeLabel,
    city: input.city,
    district: input.district,
    street: input.street + (input.building ? `، ${input.building}` : ''),
    address_type: input.addressType,
    access_note: input.accessNote ?? null,
    lat: input.gps?.lat ?? null,
    lng: input.gps?.lng ?? null,
    patient_name: input.name,
    patient_phone: input.phone,
    patient_age: input.age,
    patient_gender: input.gender,
    national_id: input.nationalId ?? null,
    medical_notes: input.medicalNotes ?? null,
    same_gender: input.sameGender,
    payment_method: input.payment,
    coupon: input.coupon,
    subtotal: totals.subtotal,
    collection_fee: totals.collectionFee,
    express_fee: totals.expressFee,
    discount: totals.discount,
    vat: totals.vat,
    total: totals.total,
    fasting_hours: totals.fastingHours,
    status: cash ? 'confirmed' : 'pending_payment',
    payment_status: cash ? 'pay_on_visit' : 'unpaid',
  };

  // إدراج مع إعادة المحاولة عند تصادم الرقم المرجعي
  let inserted = null;
  for (let attempt = 0; attempt < 4 && !inserted; attempt++) {
    const { data, error } = await db.from('bookings').insert({ ...row, id: newReference() }).select().single();
    if (!error) inserted = data;
    else if (error.code !== '23505') return json({ error: 'db', message: 'تعذّر حفظ الحجز' }, 500);
  }
  if (!inserted) return json({ error: 'db', message: 'تعذّر حفظ الحجز' }, 500);

  if (cash) return json({ booking: toRecord(inserted), paymentUrl: null });

  // الدفع الإلكتروني: فاتورة مستضافة لدى Moyasar
  const prefixes = (Deno.env.get('ALLOWED_RETURN_PREFIXES') ?? 'wateen://').split(',').map((s) => s.trim());
  const successUrl =
    safeReturnUrl(input.returnUrl, prefixes) ?? `${prefixes[0]}payment-result`;
  try {
    const invoice = await createInvoice({
      amountSar: totals.total,
      description: `حجز وتين ${inserted.id}`,
      bookingId: inserted.id,
      successUrl: `${successUrl}${successUrl.includes('?') ? '&' : '?'}booking=${inserted.id}`,
      callbackUrl: `${Deno.env.get('SUPABASE_URL')}/functions/v1/moyasar-webhook`,
    });
    const { data } = await db
      .from('bookings')
      .update({ provider_invoice_id: invoice.id, payment_url: invoice.url })
      .eq('id', inserted.id)
      .select()
      .single();
    return json({ booking: toRecord(data ?? inserted), paymentUrl: invoice.url });
  } catch (e) {
    console.error(e);
    await db.from('bookings').update({ status: 'cancelled', payment_status: 'failed' }).eq('id', inserted.id);
    return json({ error: 'payment', message: 'تعذّر الاتصال ببوابة الدفع، جرّب لاحقاً أو اختر الدفع عند الزيارة' }, 502);
  }
});
