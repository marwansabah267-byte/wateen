import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { apiBase } from '@/lib/backend';
import type { BookingRecord } from '@/store/historyStore';

/** خطأ من الخادم برسالة عربية جاهزة للعرض، ومعه الحقل المسؤول إن وُجد */
export class ApiError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
  }
}

const OFFLINE = 'تعذّر الاتصال بالخادم، تحقق من الإنترنت وحاول مجدداً';
const TOKEN_KEY = 'wateen.session.v1';
let token: string | null = null;

async function raw(path: string, method: 'GET' | 'POST', body?: object, auth?: string) {
  if (apiBase === null) throw new ApiError('الخادم غير مُعدّ');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (auth) headers.Authorization = `Bearer ${auth}`;
  try {
    return await fetch(`${apiBase}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError(OFFLINE);
  }
}

/** هوية مجهولة لكل جهاز يصدرها الخادم وتُحفظ محلياً */
export async function ensureSession(force = false): Promise<string> {
  if (!force) {
    token ??= await AsyncStorage.getItem(TOKEN_KEY);
    if (token) return token;
  }
  const res = await raw('/api/session', 'POST');
  if (!res.ok) throw new ApiError(OFFLINE);
  const fresh = ((await res.json()) as { token: string }).token;
  token = fresh;
  await AsyncStorage.setItem(TOKEN_KEY, fresh);
  return fresh;
}

async function call<T>(path: string, method: 'GET' | 'POST', body?: object): Promise<T> {
  let res = await raw(path, method, body, await ensureSession());
  // رمز قديم (مثلاً بعد تغيير SESSION_SECRET): نطلب هوية جديدة مرة واحدة
  if (res.status === 401) res = await raw(path, method, body, await ensureSession(true));
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(payload.message ?? 'حدث خطأ غير متوقع', payload.field);
  return payload as T;
}

export type RemoteBooking = BookingRecord & { paymentStatus: 'unpaid' | 'paid' | 'failed' | 'pay_on_visit'; status: string };

export const paymentReturnUrl = () => Linking.createURL('payment-result');

export function createBooking(payload: object) {
  return call<{ booking: RemoteBooking; paymentUrl: string | null }>('/api/bookings', 'POST', {
    ...payload,
    returnUrl: paymentReturnUrl(),
  });
}

export function verifyPayment(bookingId: string) {
  return call<{ booking: RemoteBooking }>(`/api/bookings/${encodeURIComponent(bookingId)}/verify`, 'POST');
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
  await call('/api/callback', 'POST', v);
}

/** حجوزات هذا الجهاز من الخادم (دون المُلغاة) */
export async function fetchMyBookings(): Promise<BookingRecord[]> {
  return (await call<{ bookings: BookingRecord[] }>('/api/bookings', 'GET')).bookings;
}
