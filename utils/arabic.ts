/** أدوات معالجة النص العربي للبحث والإدخال. */

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN_INDIC = '۰۱۲۳۴۵۶۷۸۹';

/**
 * تطبيع النص العربي للبحث: توحيد الألف (أ/إ/آ ← ا)، التاء المربوطة (ة ← ه)،
 * الألف المقصورة (ى ← ي)، وحذف التشكيل والتطويل، مع تحويل الإنجليزية لأحرف صغيرة.
 */
export function normalizeArabic(input: string): string {
  return String(input ?? '')
    .toLowerCase()
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[ً-ْٰ]/g, '') // التشكيل
    .replace(/ـ/g, '') // التطويل
    .replace(/[\u200E\u200F\u2066-\u2069]/g, '') // محارف الاتجاه
    .replace(/\s+/g, ' ')
    .trim();
}

/** تحويل الأرقام العربية/الفارسية إلى أرقام إنجليزية. */
export function toEnglishDigits(input: string): string {
  return String(input ?? '').replace(/[٠-٩۰-۹]/g, (d) => {
    const i = ARABIC_INDIC.indexOf(d);
    return String(i >= 0 ? i : PERSIAN_INDIC.indexOf(d));
  });
}

/** يبقي الأرقام الإنجليزية فقط بعد التحويل، بحد أقصى `max` خانة. */
export function digitsOnly(input: string, max = 10): string {
  return toEnglishDigits(input).replace(/\D/g, '').slice(0, max);
}

/** أول حرف من كل كلمة (للأفاتار). */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0))
    .join('.');
}
