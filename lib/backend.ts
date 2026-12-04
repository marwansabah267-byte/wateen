import { Platform } from 'react-native';

const configured = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');

/**
 * عنوان الخادم (مسارات API في EAS Hosting). على الويب يكفي "same-origin" لأن الموقع والـ API في نفس النشر.
 * بدون ضبطه يعمل التطبيق في الوضع المحلي التجريبي.
 */
export const apiBase: string | null =
  configured === 'same-origin' ? (Platform.OS === 'web' ? '' : null) : configured || null;

export const backendEnabled = apiBase !== null;
