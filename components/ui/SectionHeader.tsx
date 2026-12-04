import { Pressable, View } from 'react-native';
import { colors } from '@/constants/theme';
import { Icon } from './Icon';
import { Text } from './Text';

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  onAction,
  dark,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  dark?: boolean;
}) {
  return (
    <View className="flex-row items-end justify-between gap-3">
      <View className="flex-1">
        {eyebrow && (
          <Text weight="semibold" className={`text-xs ${dark ? 'text-mint-200' : 'text-mint-600'}`}>
            {eyebrow}
          </Text>
        )}
        <Text weight="bold" className={`mt-1 text-xl leading-8 ${dark ? 'text-white' : 'text-navy-900'}`}>
          {title}
        </Text>
        {subtitle && <Text className={`mt-1 text-[13px] leading-6 ${dark ? 'text-slate-300' : 'text-slate-500'}`}>{subtitle}</Text>}
      </View>
      {actionLabel && (
        <Pressable onPress={onAction} hitSlop={8} className="flex-row items-center gap-1 pb-1" accessibilityRole="button">
          <Text weight="semibold" className="text-[13px] text-brand-700">
            {actionLabel}
          </Text>
          <Icon name="chevron-left" size={16} color={colors.brand[700]} />
        </Pressable>
      )}
    </View>
  );
}
