import { ITEMS_BY_ID, PRICING } from '@/data/wateenData';
import type { BookableItem } from '@/data/types';
import { round2 } from './format';

const items = (ids: string[]): BookableItem[] => ids.map((id) => ITEMS_BY_ID[id]).filter(Boolean);

/* ============================ الصيام ============================ */

/** أقصى ساعات صيام تتطلبها العناصر المختارة */
export function maxFastingHours(ids: string[]): number {
  return Math.max(0, ...items(ids).map((i) => (i.kind === 'lab' ? i.fasting : 0)));
}

/** نص مدة الصيام كما في الموقع: 12 ← "9–12"، 10 ← "10–12" */
export function fastingRange(hours: number): string {
  if (hours === 12) return '9–12';
  if (hours === 10) return '10–12';
  return String(hours);
}

export const fastingLabel = (hours: number) => (hours ? `صيام ${fastingRange(hours)} ساعات` : 'بدون صيام');

/* ============================ حاسبة المختبر ============================ */

export interface LabTotals {
  count: number;
  subtotal: number;
  collectionFee: number;
  vat: number;
  total: number;
  /** المبلغ المتبقي للحصول على السحب المجاني (0 إذا تحقق) */
  remainingForFree: number;
  /** نسبة التقدّم نحو السحب المجاني 0–1 */
  freeProgress: number;
  fastingHours: number;
}

export function labTotals(ids: string[]): LabTotals {
  const list = items(ids);
  const subtotal = list.reduce((s, i) => s + i.price, 0);
  const collectionFee = list.length && subtotal < PRICING.LAB_FREE_THRESHOLD ? PRICING.LAB_COLLECTION_FEE : 0;
  const vat = round2((subtotal + collectionFee) * PRICING.VAT_RATE);
  return {
    count: list.length,
    subtotal,
    collectionFee,
    vat,
    total: round2(subtotal + collectionFee + vat),
    remainingForFree: Math.max(0, PRICING.LAB_FREE_THRESHOLD - subtotal),
    freeProgress: Math.min(1, subtotal / PRICING.LAB_FREE_THRESHOLD),
    fastingHours: maxFastingHours(ids),
  };
}

/* ============================ أكواد الخصم ============================ */

export type CouponCode = 'WATEEN15' | 'FIRST50';

export function couponDiscount(code: CouponCode | null, subtotal: number): number {
  if (code === 'WATEEN15') return Math.min(150, round2(subtotal * 0.15));
  if (code === 'FIRST50') return subtotal >= 200 ? 50 : 0;
  return 0;
}

/** يتحقق من الكود ويعيد إما الكود المعتمد أو رسالة خطأ بالعربية */
export function validateCoupon(raw: string, subtotal: number): { ok: true; code: CouponCode } | { ok: false; error: string } {
  const code = raw.trim().toUpperCase();
  if (!code) return { ok: false, error: 'أدخل كود الخصم' };
  if (code === 'WATEEN15') return { ok: true, code };
  if (code === 'FIRST50') {
    return subtotal >= 200
      ? { ok: true, code }
      : { ok: false, error: 'كود FIRST50 يتطلب طلباً بقيمة 200 ر.س على الأقل' };
  }
  return { ok: false, error: 'كود الخصم غير صالح أو منتهي الصلاحية' };
}

/* ============================ إجمالي الحجز ============================ */

export interface BookingTotals {
  items: BookableItem[];
  subtotal: number;
  collectionFee: number;
  expressFee: number;
  discount: number;
  taxable: number;
  vat: number;
  total: number;
}

/**
 * رسوم السحب المنزلي تُطبّق فقط إذا كان الطلب تحاليل مختبر بالكامل وأقل من 199 ر.س
 * (عند وجود زيارة طبيب/تمريض مع التحاليل يُسحب خلال الزيارة نفسها دون رسوم).
 */
export function bookingTotals(ids: string[], opts: { express: boolean; coupon: CouponCode | null }): BookingTotals {
  const list = items(ids);
  const subtotal = list.reduce((s, i) => s + i.price, 0);
  const labOnly = list.length > 0 && list.every((i) => i.kind === 'lab');
  const collectionFee = labOnly && subtotal < PRICING.LAB_FREE_THRESHOLD ? PRICING.LAB_COLLECTION_FEE : 0;
  const expressFee = opts.express ? PRICING.EXPRESS_FEE : 0;
  const discount = couponDiscount(opts.coupon, subtotal);
  const taxable = Math.max(0, subtotal + collectionFee + expressFee - discount);
  const vat = round2(taxable * PRICING.VAT_RATE);
  return { items: list, subtotal, collectionFee, expressFee, discount, taxable, vat, total: round2(taxable + vat) };
}
