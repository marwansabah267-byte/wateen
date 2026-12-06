import * as Location from 'expo-location';
import { CITIES } from '@/data/wateenData';
import { normalizeArabic } from './arabic';

/** أسماء إنجليزية شائعة يعيدها عكس الترميز الجغرافي */
const CITY_ALIASES: Record<string, string[]> = {
  'بغداد': ['baghdad'],
  'البصرة': ['basra', 'basrah', 'البصره'],
  'أربيل': ['erbil', 'arbil', 'hawler', 'اربيل', 'هەولێر'],
  'النجف': ['najaf', 'an najaf'],
  'كربلاء': ['karbala', 'kerbala', 'كربلا'],
  'الموصل': ['mosul', 'al mawsil'],
};

export interface GpsResult {
  coords: { lat: number; lng: number };
  city?: string;
  district?: string;
}

export type GpsError = 'denied' | 'unavailable';

const matches = (text: string, needle: string) => normalizeArabic(text.toLowerCase()).includes(normalizeArabic(needle.toLowerCase()));

/** يحدد موقع المستخدم ويحاول مطابقته مع المدن والأحياء المغطّاة */
export async function locateUser(): Promise<GpsResult | GpsError> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') return 'denied';
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    const result: GpsResult = { coords };
    try {
      const [addr] = await Location.reverseGeocodeAsync({ latitude: coords.lat, longitude: coords.lng });
      if (addr) {
        const hay = [addr.city, addr.subregion, addr.region].filter(Boolean).join(' ');
        const city = CITIES.find((c) => matches(hay, c.name) || CITY_ALIASES[c.name]?.some((a) => matches(hay, a)));
        if (city) {
          result.city = city.name;
          const dHay = [addr.district, addr.street, addr.name].filter(Boolean).join(' ');
          result.district = city.districts.find((d) => matches(dHay, d));
        }
      }
    } catch {
      // عكس الترميز غير متاح (مثل الويب) — نكتفي بالإحداثيات
    }
    return result;
  } catch {
    return 'unavailable';
  }
}
