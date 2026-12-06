// تحقق الخادم من طلب الحجز. لا يثق بأي قيمة من العميل: الأسعار تُحسب من الكتالوج والمواعيد بتوقيت بغداد (UTC+3).
import { CATALOG, CITIES, PRICING } from './catalog';
import { computeTotals, parseCoupon, slotHoursForDay, type CouponCode, type ServerTotals } from './pricing';

export interface BookingInput {
  itemIds: string[];
  express: boolean;
  date: string; // YYYY-MM-DD
  hour: number | null;
  city: string;
  district: string;
  street: string;
  building?: string;
  addressType: 'home' | 'work' | 'other';
  accessNote?: string;
  gps?: { lat: number; lng: number } | null;
  name: string;
  phone: string;
  age: number;
  gender: 'm' | 'f';
  nationalId?: string;
  medicalNotes?: string;
  sameGender: boolean;
  payment: 'mada' | 'apple' | 'card' | 'cash';
  coupon: CouponCode | null;
  returnUrl?: string;
}

export interface Planned {
  input: BookingInput;
  totals: ServerTotals;
  visitDate: string;
  timeLabel: string;
}

const RIYADH_OFFSET_MS = 3 * 3600_000; // العراق بلا توقيت صيفي (UTC+3)
const pad = (n: number) => String(n).padStart(2, '0');

/** التاريخ والساعة الحاليان بتوقيت بغداد (UTC+3) */
export function riyadhNow(now = new Date()) {
  const r = new Date(now.getTime() + RIYADH_OFFSET_MS);
  return { date: `${r.getUTCFullYear()}-${pad(r.getUTCMonth() + 1)}-${pad(r.getUTCDate())}`, hour: r.getUTCHours(), ms: r.getTime() };
}

const hour12 = (h: number) => `${pad(((h + 11) % 12) + 1)}:00 ${h < 12 ? 'ص' : 'م'}`;
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export class ValidationError extends Error {
  constructor(public field: string, message: string) {
    super(message);
  }
}

/** يحوّل الجسم الخام إلى طلب سليم أو يرمي ValidationError برسالة عربية */
export function planBooking(raw: unknown, now = new Date(), opts: { allowOnline?: boolean } = {}): Planned {
  const b = (raw ?? {}) as Record<string, unknown>;
  const fail = (field: string, msg: string): never => {
    throw new ValidationError(field, msg);
  };

  // الخدمات
  const itemIds = Array.isArray(b.itemIds) ? [...new Set(b.itemIds.filter((x): x is string => typeof x === 'string'))] : [];
  if (!itemIds.length) fail('items', 'اختر خدمة واحدة على الأقل');
  if (itemIds.length > 20) fail('items', 'عدد الخدمات كبير جداً');
  for (const id of itemIds) if (!CATALOG[id]) fail('items', 'إحدى الخدمات المختارة لم تعد متاحة');

  // الموقع
  const city = str(b.city, 40);
  const district = str(b.district, 40);
  if (!CITIES[city]) fail('city', 'المدينة خارج نطاق التغطية');
  if (!CITIES[city].includes(district)) fail('district', 'الحي خارج نطاق التغطية');
  const street = str(b.street, 120);
  if (street.length < 3) fail('street', 'أدخل اسم الشارع (3 أحرف على الأقل)');
  const addressType = (['home', 'work', 'other'] as const).find((t) => t === b.addressType) ?? 'home';
  let gps: BookingInput['gps'] = null;
  const g = b.gps as { lat?: unknown; lng?: unknown } | null | undefined;
  if (g && typeof g.lat === 'number' && typeof g.lng === 'number' && Math.abs(g.lat) <= 90 && Math.abs(g.lng) <= 180) gps = { lat: g.lat, lng: g.lng };

  // الموعد
  const express = b.express === true;
  const rn = riyadhNow(now);
  let visitDate: string;
  let hour: number | null = null;
  if (express) {
    if (rn.hour < PRICING.EXPRESS_FROM_HOUR || rn.hour >= PRICING.EXPRESS_TO_HOUR) fail('time', 'الزيارة العاجلة متاحة من 6 صباحاً حتى 10 مساءً');
    visitDate = rn.date;
  } else {
    visitDate = str(b.date, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) fail('date', 'اختر يوم الزيارة');
    const days = Math.round((Date.parse(`${visitDate}T00:00:00Z`) - Date.parse(`${rn.date}T00:00:00Z`)) / 86400_000);
    if (!(days >= 0 && days < PRICING.BOOKING_DAYS_AHEAD)) fail('date', 'اختر يوماً خلال الأسبوعين القادمين');
    hour = typeof b.hour === 'number' && Number.isInteger(b.hour) ? b.hour : -1;
    const dayIdx = new Date(`${visitDate}T00:00:00Z`).getUTCDay();
    const open = slotHoursForDay(dayIdx);
    if (!open.length) fail('date', 'لا نستقبل الحجوزات في هذا اليوم');
    if (!open.includes(hour)) fail('time', 'اختر النافذة الزمنية المناسبة');
    if (days === 0 && hour <= rn.hour + 1) fail('time', 'هذا الموعد لم يعد متاحاً، اختر موعداً آخر');
  }

  // المريض
  const name = str(b.name, 80);
  if (name.split(/\s+/).filter(Boolean).length < 2 || name.length < 5) fail('name', 'أدخل الاسم الثنائي على الأقل');
  const phone = str(b.phone, 11);
  if (!/^07\d{9}$/.test(phone)) fail('phone', 'رقم الجوال يجب أن يبدأ بـ 07 ويتكوّن من 11 رقماً');
  const age = typeof b.age === 'number' ? b.age : Number(b.age);
  if (!Number.isInteger(age) || age < 0 || age > 120) fail('age', 'أدخل عمراً صحيحاً بين 0 و120');
  const maxAge = Math.min(...itemIds.map((id) => CATALOG[id].maxAge ?? Infinity));
  if (age > maxAge) fail('age', `زيارة طبيب الأطفال مخصصة لعمر ${maxAge} سنة فأقل`);
  const gender = b.gender === 'm' || b.gender === 'f' ? b.gender : fail('gender', 'حدّد الجنس');
  const nationalId = str(b.nationalId, 14);
  if (nationalId && !/^\d{8,14}$/.test(nationalId)) fail('nationalId', 'رقم البطاقة الوطنية يتكوّن من 8 إلى 14 رقماً');

  // الدفع والخصم
  // الدفع عند الزيارة افتراضياً؛ الدفع الإلكتروني يُفعَّل فقط بالمتغير ONLINE_PAYMENTS=1 (بوابة تدعم الدينار)
  const methods = opts.allowOnline ? (['mada', 'apple', 'card', 'cash'] as const) : (['cash'] as const);
  const payment = methods.find((p) => p === b.payment) ?? fail('payment', opts.allowOnline ? 'اختر طريقة الدفع' : 'الدفع متاح نقداً عند الزيارة فقط');
  const subtotal = itemIds.reduce((s, id) => s + CATALOG[id].price, 0);
  const coupon = parseCoupon(b.coupon, subtotal);
  if (!coupon.ok) fail('coupon', coupon.error);
  const couponCode = coupon.ok ? coupon.code : null;

  const input: BookingInput = {
    itemIds,
    express,
    date: visitDate,
    hour,
    city,
    district,
    street,
    building: str(b.building, 80) || undefined,
    addressType,
    accessNote: str(b.accessNote, 200) || undefined,
    gps,
    name,
    phone,
    age,
    gender,
    nationalId: nationalId || undefined,
    medicalNotes: str(b.medicalNotes, 400) || undefined,
    sameGender: b.sameGender === true,
    payment,
    coupon: couponCode,
    returnUrl: str(b.returnUrl, 300) || undefined,
  };
  return {
    input,
    totals: computeTotals(itemIds, express, couponCode),
    visitDate,
    timeLabel: express ? 'زيارة عاجلة — خلال 90 دقيقة' : `${hour12(hour as number)} – ${hour12((hour as number) + 1)}`,
  };
}

/** رقم مرجعي بتاريخ الرياض */
export function newReference(now = new Date()): string {
  const d = riyadhNow(now).date.replace(/-/g, '').slice(2);
  return `WT-${d}-${Math.floor(10000 + Math.random() * 90000)}`;
}

/** يمنع إعادة التوجيه المفتوحة: رابط العودة بعد الدفع يجب أن يبدأ بأحد البادئات المسموحة */
export function safeReturnUrl(url: string | undefined, allowedPrefixes: string[]): string | null {
  if (!url) return null;
  return allowedPrefixes.some((p) => p && url.startsWith(p)) ? url : null;
}
