import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { apiBase } from '@/lib/backend';
import type { OrderStatus, ServiceId } from '@/data/nabd';

/** خطأ من الخادم برسالة عربية جاهزة للعرض، ومعه الحقل المسؤول إن وُجد */
export class ApiError extends Error {
  constructor(message: string, public field?: string, public code?: string) {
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

/** الرمز يحمي طلبات الجهاز، فيُحفظ في Keychain/Keystore. على الويب نستخدم التخزين المحلي. */
const secure = Platform.OS !== 'web';
const SECURE_OPTS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY };

async function readToken(): Promise<string | null> {
  if (!secure) return AsyncStorage.getItem(TOKEN_KEY);
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY, SECURE_OPTS);
  } catch {
    return null;
  }
}

async function writeToken(value: string | null) {
  token = value;
  if (!secure) return value ? AsyncStorage.setItem(TOKEN_KEY, value) : AsyncStorage.removeItem(TOKEN_KEY);
  try {
    if (value) await SecureStore.setItemAsync(TOKEN_KEY, value, SECURE_OPTS);
    else await SecureStore.deleteItemAsync(TOKEN_KEY, SECURE_OPTS);
  } catch {
    // يبقى الرمز في الذاكرة لهذه الجلسة فقط
  }
}

/** هوية مجهولة لكل جهاز يصدرها الخادم (v1)، وتصبح مرتبطة بالهاتف (p1) بعد تأكيد رمز واتساب */
export async function ensureSession(force = false): Promise<string> {
  if (!force) {
    token ??= await readToken();
    if (token) return token;
  }
  const res = await raw('/api/session', 'POST');
  if (!res.ok) throw new ApiError(OFFLINE);
  const fresh = ((await res.json()) as { token: string }).token;
  await writeToken(fresh);
  return fresh;
}

async function call<T>(path: string, method: 'GET' | 'POST', body?: object): Promise<T> {
  let res = await raw(path, method, body, await ensureSession());
  // رمز منتهي أو قديم: نطلب هوية جديدة مرة واحدة
  if (res.status === 401) res = await raw(path, method, body, await ensureSession(true));
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(payload.message ?? 'حدث خطأ غير متوقع', payload.field, payload.error);
  return payload as T;
}

/** رقم الهاتف المؤكَّد في الرمز الحالي (إن وُجد) — يُقرأ من الرمز نفسه دون طلب للخادم */
export async function verifiedPhone(): Promise<string | null> {
  token ??= await readToken();
  if (!token?.startsWith('p1.')) return null;
  const [, , phone, exp] = token.split('.');
  return Number(exp) * 1000 > Date.now() ? phone : null;
}

/** تسجيل الخروج: نعود لهوية جهاز مجهولة */
export async function signOut() {
  await writeToken(null);
}

export const getConfig = () => call<{ otp: boolean }>('/api/config', 'GET');

export const sendOtp = (phone: string) =>
  call<{ required: boolean; channel?: 'whatsapp'; devCode?: string }>('/api/otp/send', 'POST', { phone });

export async function verifyOtp(phone: string, code: string) {
  const r = await call<{ token: string; phone: string }>('/api/otp/verify', 'POST', { phone, code });
  await writeToken(r.token);
  return r.phone;
}

export interface Order {
  id: string;
  service: ServiceId;
  serviceTitle: string;
  items: string[];
  patientName: string;
  area: string;
  addressDesc: string;
  notes: string | null;
  status: OrderStatus;
  createdAt: string;
}

export interface NewOrder {
  service: ServiceId;
  items: string[];
  phone: string;
  patientName: string;
  lat?: number | null;
  lng?: number | null;
  area: string;
  addressDesc: string;
  notes?: string;
  preferredGender: 'any' | 'm' | 'f';
}

export const createOrder = (o: NewOrder) => call<{ order: Order }>('/api/orders', 'POST', o);

export const listOrders = () => call<{ orders: Order[]; phone: string | null }>('/api/orders', 'GET');

export const createApplication = (a: Record<string, unknown>) => call<{ id: string }>('/api/applications', 'POST', a);

export const sendMessage = (m: { name: string; phone: string; message: string }) => call<{ ok: true }>('/api/messages', 'POST', m);
