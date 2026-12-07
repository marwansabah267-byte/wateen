import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadows } from '@/constants/theme';
import { useOtaUpdates } from '@/hooks/useOtaUpdates';
import { shouldPromptRestart } from '@/utils/updatePolicy';
import { Icon } from './Icon';
import { Text } from './Text';

/**
 * شريط غير مزعج يظهر عندما يكون تحديث جديد قد نُزّل.
 * لا يظهر أثناء الحجز أو الدفع، ويمكن تأجيله فيُطبَّق التحديث عند فتح التطبيق التالي.
 */
export function UpdateBanner() {
  const { pending, restart, restarting } = useOtaUpdates();
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);
  const insets = useSafeAreaInsets();
  if (!shouldPromptRestart({ pending, dismissed, pathname })) return null;

  return (
    <View pointerEvents="box-none" className="absolute inset-x-4 items-center" style={{ bottom: insets.bottom + 84 }}>
      <View
        accessibilityLiveRegion="polite"
        className="w-full max-w-[420px] flex-row items-center gap-3 rounded-2xl px-4 py-3"
        style={[{ backgroundColor: colors.navy[900] }, shadows.lift]}
      >
        <Icon name="sparkles" size={18} color={colors.white} />
        <Text weight="medium" className="flex-1 text-sm text-white">
          نسخة أحدث من التطبيق جاهزة
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="إعادة التشغيل لتطبيق التحديث"
          disabled={restarting}
          onPress={restart}
          className="flex-row items-center gap-1 rounded-xl bg-white px-3 py-2"
        >
          <Icon name="rotate-ccw" size={14} color={colors.navy[900]} />
          <Text weight="bold" className="text-xs text-navy-900">
            {restarting ? 'جارٍ…' : 'تحديث الآن'}
          </Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="لاحقاً" hitSlop={10} onPress={() => setDismissed(true)}>
          <Icon name="x" size={16} color={colors.white} />
        </Pressable>
      </View>
    </View>
  );
}
