import * as Location from 'expo-location';

export interface GpsResult {
  coords: { lat: number; lng: number };
  /** وصف تقريبي من عكس الترميز (المدينة/الحي) إن توفّر */
  area?: string;
}

export type GpsError = 'denied' | 'unavailable';

/** يحدد موقع المستخدم الحالي، ويحاول استنتاج المنطقة لملء الحقل تلقائياً */
export async function locateUser(): Promise<GpsResult | GpsError> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') return 'denied';
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    const result: GpsResult = { coords };
    try {
      const [addr] = await Location.reverseGeocodeAsync({ latitude: coords.lat, longitude: coords.lng });
      if (addr) {
        const parts = [addr.city ?? addr.subregion ?? addr.region, addr.district ?? addr.street].filter(Boolean);
        if (parts.length) result.area = [...new Set(parts)].join('، ');
      }
    } catch {
      // عكس الترميز غير متاح (مثل الويب) — نكتفي بالإحداثيات
    }
    return result;
  } catch {
    return 'unavailable';
  }
}

export const mapsLink = (lat: number, lng: number) => `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
