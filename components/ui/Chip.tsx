import { Pressable, View } from 'react-native';
import { colors } from '@/constants/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export interface ChipProps {
  label: string;
  active?: boolean;
  icon?: IconName;
  count?: number;
  onPress?: () => void;
  tone?: 'light' | 'dark';
}

/** شريحة فلترة/تبويب قابلة للضغط */
export function Chip({ label, active, icon, count, onPress, tone = 'light' }: ChipProps) {
  const dark = tone === 'dark';
  const box = active
    ? dark
      ? 'bg-white border-white'
      : 'bg-navy-900 border-navy-900'
    : dark
      ? 'bg-white/10 border-white/10'
      : 'bg-white border-slate-200';
  const fg = active ? (dark ? colors.navy[900] : colors.white) : dark ? colors.white : colors.slate[600];
  const textCls = active ? (dark ? 'text-navy-900' : 'text-white') : dark ? 'text-white' : 'text-slate-600';
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      className={`h-10 flex-row items-center gap-1.5 rounded-full border px-4 ${box}`}
    >
      {icon && <Icon name={icon} size={16} color={fg} />}
      <Text weight="medium" className={`text-[13px] ${textCls}`}>
        {label}
      </Text>
      {count !== undefined && (
        <View className={`rounded-full px-1.5 ${active ? 'bg-white/20' : 'bg-slate-100'}`}>
          <Text className={`text-[11px] ${textCls}`}>{count}</Text>
        </View>
      )}
    </Pressable>
  );
}
