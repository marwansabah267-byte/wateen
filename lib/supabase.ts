import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

if (Platform.OS !== 'web') {
  // تعريف URL كامل لمحرّك Hermes (يستخدمه عميل Supabase لبناء الروابط)
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('react-native-url-polyfill/auto');
}

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** يعمل التطبيق بالخادم عند ضبط متغيرات البيئة، وإلا يبقى في الوضع المحلي التجريبي */
export const backendEnabled = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = backendEnabled
  ? createClient(url as string, anonKey as string, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// تحديث الجلسة فقط والتطبيق في المقدّمة
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
