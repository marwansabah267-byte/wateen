// منطق التسعير على الخادم — مطابق لـ utils/pricing.ts في التطبيق (يتحقق اختبار tests/pricing-parity من التطابق).
import { CATALOG, PRICING, WORKING_HOURS } from './catalog';

export type CouponCode = 'WATEEN15' | 'FIRST50';

type Hours = Record<string, { open: string; close: string; closed: boolean }>;
const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/** ساعات بداية النوافذ ليوم (0 = الأحد) — مطابقة لـ slotHoursForDay في التطبيق */
export function slotHoursForDay(day: number, wh: Hours = WORKING_HOURS): number[] {
  const d = wh[DAY_KEYS[day]];
  if (!d || d.closed) return [];
  const hour = (t: string, dflt: number) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(t?.trim() ?? '');
    return m ? Number(m[1]) + (Number(m[2]) > 0 ? 1 : 0) : dflt;
  };
  const first = Math.max(0, hour(d.open, 6));
  const closeH = hour(d.close, 23);
  const last = Math.min(23, (closeH === 0 ? 24 : closeH) - 1);
  return Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i);
}
const round2 = (n: number) => Math.round(n * 100) / 100;

export function couponDiscount(code: CouponCode | null, subtotal: number): number {
  if (code === 'WATEEN15') return Math.min(PRICING.COUPON_PCT_CAP, Math.round(subtotal * PRICING.COUPON_PCT));
  if (code === 'FIRST50') return subtotal >= PRICING.COUPON_FLAT_MIN ? PRICING.COUPON_FLAT : 0;
  return 0;
}

export function parseCoupon(raw: unknown, subtotal: number): { ok: true; code: CouponCode | null } | { ok: false; error: string } {
  if (raw === null || raw === undefined || raw === '') return { ok: true, code: null };
  const code = String(raw).trim().toUpperCase();
  if (code === 'WATEEN15') return { ok: true, code };
  if (code === 'FIRST50') return subtotal >= PRICING.COUPON_FLAT_MIN ? { ok: true, code } : { ok: false, error: `كود FIRST50 يتطلب طلباً بقيمة ${PRICING.COUPON_FLAT_MIN.toLocaleString('en-US')} د.ع على الأقل` };
  return { ok: false, error: 'كود الخصم غير صالح أو منتهي الصلاحية' };
}

export interface ServerTotals {
  names: string[];
  subtotal: number;
  collectionFee: number;
  expressFee: number;
  discount: number;
  vat: number;
  total: number;
  fastingHours: number;
}

export function computeTotals(ids: string[], express: boolean, coupon: CouponCode | null): ServerTotals {
  const list = ids.map((id) => CATALOG[id]);
  const subtotal = list.reduce((s, i) => s + i.price, 0);
  const labOnly = list.length > 0 && list.every((i) => i.kind === 'lab');
  const collectionFee = labOnly && subtotal < PRICING.LAB_FREE_THRESHOLD ? PRICING.LAB_COLLECTION_FEE : 0;
  const expressFee = express ? PRICING.EXPRESS_FEE : 0;
  const discount = couponDiscount(coupon, subtotal);
  const taxable = Math.max(0, subtotal + collectionFee + expressFee - discount);
  const vat = round2(taxable * PRICING.VAT_RATE);
  return {
    names: list.map((i) => i.name),
    subtotal,
    collectionFee,
    expressFee,
    discount,
    vat,
    total: round2(taxable + vat),
    fastingHours: Math.max(0, ...list.map((i) => i.fasting)),
  };
}
