// منطق خالص لاختيار عنوان الخادم (بلا react-native حتى يُختبر في Node)
/** عنوان خادم الحجز المنشور (EAS Hosting) */
export const PRODUCTION_API_URL = 'https://nabd-plus.expo.app';

/**
 * عنوان الخادم (مسارات API في EAS Hosting). على الويب يكفي "same-origin" لأن الموقع والـ API في نفس النشر.
 * في نسخ الإصدار على الجوال نستخدم خادم الإنتاج إن لم يُضبط المتغير، حتى لا يُنشر تحديث هوائي
 * يحوّل التطبيق بالخطأ إلى الوضع المحلي التجريبي (حجوزات لا تصل للخادم).
 * الوضع المحلي متاح فقط أثناء التطوير.
 */
export function resolveApiBase(value: string | undefined, platform: string, dev: boolean): string | null {
  if (value === 'same-origin') return platform === 'web' ? '' : dev ? null : PRODUCTION_API_URL;
  // نسخ الإصدار لا تتصل إلا عبر HTTPS
  if (value) return dev || value.startsWith('https://') ? value : PRODUCTION_API_URL;
  return dev || platform === 'web' ? null : PRODUCTION_API_URL;
}
