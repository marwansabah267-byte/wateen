import { View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { fastingRange } from '@/utils/pricing';

/** تنبيه الصيام بناءً على أطول مدة صيام بين التحاليل المختارة */
export function FastingAlert({ hours }: { hours: number }) {
  if (!hours) return null;
  return (
    <View className="flex-row items-start gap-2 rounded-2xl bg-amber-50 p-3" accessibilityRole="alert">
      <Icon name="utensils-crossed" size={16} color={colors.amber[700]} style={{ marginTop: 2 }} />
      <Text className="flex-1 text-xs leading-5 text-amber-800">
        <Text weight="bold" className="text-xs text-amber-800">
          تنبيه الصيام:{' '}
        </Text>
        طلبك يتطلب صياماً لمدة {fastingRange(hours)} ساعات قبل السحب. يُسمح بشرب الماء، ونوصي بموعد بين 6 و10 صباحاً.
      </Text>
    </View>
  );
}
