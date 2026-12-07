import type { ImageSource } from 'expo-image';

/** صور الموقع المحلية (Pexels — ترخيص مجاني للاستخدام التجاري) */
export const SITE_IMAGES: Record<string, ImageSource> = {
  hero: require('@/assets/site/hero.jpg'),
  nursing: require('@/assets/site/nursing.jpg'),
  physio: require('@/assets/site/physio.jpg'),
  lab: require('@/assets/site/lab.jpg'),
  family: require('@/assets/site/family.jpg'),
  join: require('@/assets/site/join.jpg'),
  elderly: require('@/assets/site/elderly.jpg'),
  care: require('@/assets/site/care.jpg'),
};

export const LOGO: ImageSource = require('@/assets/icon.png');

/** مفتاح صورة محلية أو رابط https (من لوحة الإدارة) */
export const imageSource = (key: string): ImageSource => (/^https:\/\//i.test(key) ? { uri: key } : SITE_IMAGES[key] ?? SITE_IMAGES.care);
