/** تنسيق الأرقام والعملات والتواريخ بأرقام إنجليزية وتسميات عربية. */

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function fmt(n: number): string {
  const v = round2(n);
  const isInt = Number.isInteger(v);
  const [intPart, dec] = v.toFixed(isInt ? 0 : 2).split('.');
  const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return dec ? `${withCommas}.${dec}` : withCommas;
}

/** رمز العملة الحالي (يُحدَّث من لوحة الإدارة عبر data/catalog) */
let currencySymbol = 'د.ع';
export const setCurrencySymbol = (s: string) => {
  if (s) currencySymbol = s;
};

/** مبلغ بالعملة: "140,000 د.ع" */
export const money = (n: number) => `${fmt(n)} ${currencySymbol}`;
/** @deprecated اسم قديم — استخدم money */
export const sar = money;

export const pad = (n: number) => String(n).padStart(2, '0');

/** YYYY-MM-DD بالتوقيت المحلي */
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const WEEKDAYS_SHORT = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export const weekdayName = (d: Date) => WEEKDAYS[d.getDay()];
export const weekdayShort = (d: Date) => WEEKDAYS_SHORT[d.getDay()];
export const monthName = (d: Date) => MONTHS[d.getMonth()];

/** "الخميس 4 ديسمبر" */
export function prettyDate(iso: string): string {
  if (!iso) return '';
  const d = parseIsoDate(iso);
  return `${weekdayName(d)} ${d.getDate()} ${monthName(d)}`;
}

/** "4 ديسمبر 2026" */
export function longDate(d: Date): string {
  return `${d.getDate()} ${monthName(d)} ${d.getFullYear()}`;
}

/** 6 → "06:00 ص"، 14 → "02:00 م" */
export function hour12(h: number): string {
  return `${pad(((h + 11) % 12) + 1)}:00 ${h < 12 ? 'ص' : 'م'}`;
}

/** نافذة الساعة: "07:00 ص – 08:00 ص" */
export const slotLabel = (h: number) => `${hour12(h)} – ${hour12(h + 1)}`;

/** صيغة عرض رقم الجوال العراقي: 07XX XXX XXXX */
export function formatPhone(p: string): string {
  const d = p.replace(/\D/g, '');
  if (d.length !== 11) return d;
  return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
}

/** عدّ عربي سليم: 1 ← «عنصر واحد»، 2 ← «عنصران»، 3–10 ← «3 عناصر»، 11+ ← «11 عنصراً» */
export function countLabel(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
}

export const itemsCount = (n: number) => countLabel(n, 'عنصر واحد', 'عنصران', 'عناصر', 'عنصراً');
