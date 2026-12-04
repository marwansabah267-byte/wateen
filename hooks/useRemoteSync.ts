import { useEffect } from 'react';
import { backendEnabled } from '@/lib/supabase';
import { fetchMyBookings } from '@/services/api';
import { useHistoryStore } from '@/store/historyStore';

/** يزامن سجل الحجوزات من الخادم مرة عند فتح التطبيق (بصمت عند انقطاع الشبكة) */
export function useRemoteSync() {
  useEffect(() => {
    if (!backendEnabled) return;
    fetchMyBookings()
      .then((list) => useHistoryStore.getState().mergeRemote(list))
      .catch(() => undefined);
  }, []);
}
