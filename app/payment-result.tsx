import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { useCatalogVersion } from '@/data/remote';

// يُغلق نافذة الدفع على الويب ويعيد الجلسة لصاحبها
WebBrowser.maybeCompleteAuthSession();

/**
 * وجهة رابط العودة من صفحة الدفع (wateen://payment-result).
 * التحقق الفعلي من الدفع يتم في مسار الحجز عبر الخادم؛ هذه الشاشة تعيد المستخدم فقط.
 */
export default function PaymentResult() {
  useCatalogVersion(); // يعيد الرسم عند تعديل البيانات من لوحة الإدارة
  useEffect(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, []);
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-white">
      <ActivityIndicator color={colors.mint[500]} />
      <Text className="text-sm text-slate-500">جارٍ التحقق من الدفع…</Text>
    </View>
  );
}
