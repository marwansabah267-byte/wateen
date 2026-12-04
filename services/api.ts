import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { BookingRecord } from '@/store/historyStore';

/** خطأ من الخادم برسالة عربية جاهزة للعرض، ومعه الحقل المسؤول إن وُجد */
export class ApiError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
  }
}

function client() {
  if (!supabase) throw new ApiError('الخادم غير مُعدّ');
  return supabase;
}

/** يضمن وجود جلسة (دخول مجهول للجهاز) قبل أي طلب */
export async function ensureSession(): Promise<void> {
  const sb = client();
  const { data } = await sb.auth.getSession();
  if (data.session) return;
  const { error } = await sb.auth.signInAnonymously();
  if (error) throw new ApiError('تعذّر الاتصال بالخادم، تحقق من الإنترنت وحاول مجدداً');
}

async function call<T>(name: string, body: object): Promise<T> {
  await ensureSession();
  const { data, error } = await client().functions.invoke<T>(name, { body });
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const payload = await (error.context as Response).json().catch(() => ({}));
      throw new ApiError(payload.message ?? 'حدث خطأ غير متوقع', payload.field);
    }
    throw new ApiError('تعذّر الاتصال بالخادم، تحقق من الإنترنت وحاول مجدداً');
  }
  return data as T;
}

export type RemoteBooking = BookingRecord & { paymentStatus: 'unpaid' | 'paid' | 'failed' | 'pay_on_visit'; status: string };

export const paymentReturnUrl = () => Linking.createURL('payment-result');

export function createBooking(payload: object) {
  return call<{ booking: RemoteBooking; paymentUrl: string | null }>('create-booking', { ...payload, returnUrl: paymentReturnUrl() });
}

export function verifyPayment(bookingId: string) {
  return call<{ booking: RemoteBooking }>('verify-payment', { bookingId });
}

/**
 * يفتح صفحة الدفع المستضافة ثم يتحقق من الحالة على الخادم.
 * لا نعتمد على رابط العودة وحده: الخادم يعيد جلب الفاتورة من Moyasar.
 */
export async function payAndVerify(bookingId: string, paymentUrl: string): Promise<RemoteBooking> {
  await WebBrowser.openAuthSessionAsync(paymentUrl, paymentReturnUrl());
  return (await verifyPayment(bookingId)).booking;
}

export async function requestCallback(v: { name: string; phone: string; preferred: string; topic?: string }) {
  await ensureSession();
  const { error } = await client().from('callback_requests').insert({ name: v.name, phone: v.phone, preferred: v.preferred, topic: v.topic || null });
  if (error) throw new ApiError('تعذّر إرسال الطلب، حاول مجدداً');
}

const METHOD_LABEL: Record<string, string> = { mada: 'مدى', apple: 'Apple Pay', card: 'بطاقة ائتمانية', cash: 'الدفع عند الزيارة' };

// صف جدول bookings ← BookingRecord (نفس تحويل الخادم في _shared/http.ts)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToRecord(r: any): BookingRecord {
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
    paymentLabel: r.payment_method === 'cash' ? METHOD_LABEL.cash : `${METHOD_LABEL[r.payment_method]} — ${paid ? 'تم الدفع' : 'بانتظار الدفع'}`,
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
    synced: true,
  };
}

/** حجوزات المستخدم من الخادم (RLS يقصرها على حجوزاته). المُلغاة لا تُعرض. */
export async function fetchMyBookings(): Promise<BookingRecord[]> {
  await ensureSession();
  const { data, error } = await client().from('bookings').select('*').neq('status', 'cancelled').order('created_at', { ascending: false }).limit(20);
  if (error) throw new ApiError('تعذّر تحميل الحجوزات');
  return (data ?? []).map(rowToRecord);
}
