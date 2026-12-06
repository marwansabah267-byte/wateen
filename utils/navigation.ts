import { Linking } from 'react-native';
import { router } from 'expo-router';
import { CONTACT } from '@/data/wateenData';
import type { CategoryId } from '@/data/types';
import { useBookingStore } from '@/store/bookingStore';
import { toast } from '@/components/ui/Toast';

/** يبدأ مسار الحجز بعناصر أو تخصص أو مدينة مختارة مسبقاً */
export function openBooking(opts: { itemIds?: string[]; category?: CategoryId; city?: string } = {}) {
  useBookingStore.getState().start(opts);
  router.push('/booking');
}

/** ينتقل إلى تبويب الخدمات على تخصص محدد */
export function openServices(cat: CategoryId) {
  router.navigate({ pathname: '/services', params: { cat } });
}

export async function callNumber(phone: string = CONTACT.phone) {
  if (!phone) {
    toast('لم يُضف رقم التواصل بعد', 'info');
    return;
  }
  const url = `tel:${phone}`;
  try {
    await Linking.openURL(url);
  } catch {
    toast(`تعذّر فتح الاتصال، الرقم: ${phone}`, 'info');
  }
}
