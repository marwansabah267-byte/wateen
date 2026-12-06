import { PRICING, slotHoursForDay } from '@/data/wateenData';
import { isoDate, parseIsoDate } from './format';

export type SlotState = 'open' | 'full' | 'past';

/** ساعات بداية النوافذ: 6 صباحاً ← 10 مساءً */
export const SLOT_HOURS: number[] = Array.from(
  { length: PRICING.SLOT_LAST_HOUR - PRICING.SLOT_FIRST_HOUR + 1 },
  (_, i) => PRICING.SLOT_FIRST_HOUR + i,
);

/** نوافذ يوم معيّن حسب أوقات العمل (يوم مغلق = لا نوافذ) */
export const slotHoursFor = (dateStr: string): number[] => slotHoursForDay(parseIsoDate(dateStr).getDay());

/** الأيام القادمة بدءاً من اليوم */
export function nextDays(n: number = PRICING.BOOKING_DAYS_AHEAD, from = new Date()): Date[] {
  return Array.from({ length: n }, (_, i) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + i));
}

/** محاكاة حتمية لتوفّر النوافذ (نفس المدخلات ← نفس النتيجة). */
function pseudoAvailable(dateStr: string, h: number): boolean {
  let x = 7;
  for (const ch of `${dateStr}:${h}`) x = (x * 31 + ch.charCodeAt(0)) % 1009;
  return x % 4 !== 0;
}

export function slotState(dateStr: string, h: number, now = new Date()): SlotState {
  if (!slotHoursFor(dateStr).includes(h)) return 'past';
  if (dateStr === isoDate(now) && h <= now.getHours() + 1) return 'past';
  return pseudoAvailable(dateStr, h) ? 'open' : 'full';
}

export function openSlotsCount(dateStr: string, now = new Date()): number {
  return slotHoursFor(dateStr).filter((h) => slotState(dateStr, h, now) === 'open').length;
}

/** الزيارة العاجلة متاحة بين 6 ص و 10 م */
export function expressAvailable(now = new Date()): boolean {
  const h = now.getHours();
  return h >= PRICING.EXPRESS_FROM_HOUR && h < PRICING.EXPRESS_TO_HOUR;
}

/** نافذة صباحية مناسبة للصيام (6–10 ص) */
export const isFastingFriendlyHour = (h: number) => h >= 6 && h <= 10;
