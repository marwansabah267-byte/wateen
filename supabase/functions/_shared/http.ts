import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

/** عميل بصلاحيات الخدمة (يتجاوز RLS) — يُستخدم داخل الدوال فقط */
export const admin = (): SupabaseClient =>
  createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

/** يتحقق من JWT المستخدم ويعيد معرّفه */
export async function requireUser(req: Request): Promise<string | null> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await admin().auth.getUser(token);
  return error || !data.user ? null : data.user.id;
}

/** صف قاعدة البيانات ← شكل BookingRecord في التطبيق */
// deno-lint-ignore no-explicit-any
export function toRecord(r: any) {
  const labels: Record<string, string> = { mada: 'مدى', apple: 'Apple Pay', card: 'بطاقة ائتمانية', cash: 'الدفع عند الزيارة' };
  const paid = r.payment_status === 'paid';
  return {
    id: r.id,
    itemIds: r.item_ids,
    itemNames: r.item_names,
    date: r.visit_date,
    hour: r.visit_hour,
    timeLabel: r.time_label,
    express: r.express,
    city: r.city,
    district: r.district,
    street: r.street,
    patientName: r.patient_name,
    phone: r.patient_phone,
    payment: r.payment_method,
    paymentLabel: r.payment_method === 'cash' ? labels.cash : `${labels[r.payment_method]} — ${paid ? 'تم الدفع' : 'بانتظار الدفع'}`,
    coupon: r.coupon,
    subtotal: Number(r.subtotal),
    collectionFee: Number(r.collection_fee),
    expressFee: Number(r.express_fee),
    discount: Number(r.discount),
    vat: Number(r.vat),
    total: Number(r.total),
    fastingHours: r.fasting_hours,
    createdAt: r.created_at,
    paymentStatus: r.payment_status,
    status: r.status,
    synced: true,
  };
}
