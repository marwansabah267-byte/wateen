// محوّل بوابة الدفع Moyasar (فواتير مستضافة: مدى، Apple Pay، البطاقات).
// ⚠️ كُتب دون الاطلاع على توثيق Moyasar الحالي (الموقع كان محجوباً عن بيئة التطوير):
//    راجع أسماء الحقول ومسارات API مقابل https://docs.moyasar.com قبل التشغيل الفعلي.
const API = 'https://api.moyasar.com/v1';

export interface MoyasarInvoice {
  id: string;
  status: string; // مثل: initiated | paid | failed | expired
  amount: number; // بالهللة
  currency: string;
  url: string;
  metadata?: Record<string, string> | null;
}

function authHeader(): string {
  const key = Deno.env.get('MOYASAR_SECRET_KEY');
  if (!key) throw new Error('MOYASAR_SECRET_KEY is not set');
  // Basic auth: المفتاح السري اسماً للمستخدم وكلمة مرور فارغة
  return `Basic ${btoa(`${key}:`)}`;
}

/** يحوّل الريال إلى هللة دون أخطاء الفاصلة العائمة */
export const toHalalas = (sar: number) => Math.round(sar * 100);

export async function createInvoice(opts: {
  amountSar: number;
  description: string;
  bookingId: string;
  successUrl: string;
  callbackUrl: string;
}): Promise<MoyasarInvoice> {
  const res = await fetch(`${API}/invoices`, {
    method: 'POST',
    headers: { Authorization: authHeader(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: toHalalas(opts.amountSar),
      currency: 'SAR',
      description: opts.description,
      success_url: opts.successUrl,
      back_url: opts.successUrl,
      callback_url: opts.callbackUrl,
      metadata: { booking_id: opts.bookingId },
    }),
  });
  if (!res.ok) throw new Error(`moyasar create invoice failed: ${res.status} ${await res.text()}`);
  return (await res.json()) as MoyasarInvoice;
}

export async function fetchInvoice(id: string): Promise<MoyasarInvoice> {
  const res = await fetch(`${API}/invoices/${encodeURIComponent(id)}`, { headers: { Authorization: authHeader() } });
  if (!res.ok) throw new Error(`moyasar fetch invoice failed: ${res.status}`);
  return (await res.json()) as MoyasarInvoice;
}

/** مقارنة بزمن ثابت للرمز السري في Webhook */
export function safeEqual(a: string, b: string): boolean {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}
