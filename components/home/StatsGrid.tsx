import { View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { STATS } from '@/data/wateenData';
import { useCountUp } from '@/hooks/useCountUp';

function Stat({ s }: { s: (typeof STATS)[number] }) {
  const v = useCountUp(s.value, s.decimals ?? 0);
  return (
    <View className="flex-1 basis-[46%] rounded-2xl border border-slate-200 bg-white p-4" accessible accessibilityLabel={`${s.label}: ${s.prefix ?? ''}${s.value}${s.suffix ?? ''}`}>
      <View className="flex-row items-center justify-between">
        <Text className="text-xs text-slate-500">{s.label}</Text>
        <Icon
          name={s.icon}
          size={16}
          color={s.icon === 'star' ? colors.amber[400] : colors.mint[600]}
          fill={s.icon === 'star' ? colors.amber[400] : 'none'}
        />
      </View>
      <Text weight="bold" className="mt-1.5 text-2xl">
        {s.prefix}
        {v}
        {s.suffix}
      </Text>
    </View>
  );
}

/** بطاقات الإحصائيات السريعة بعدّاد متحرك */
export function StatsGrid() {
  return (
    <View className="flex-row flex-wrap gap-3">
      {STATS.map((s) => (
        <Stat key={s.label} s={s} />
      ))}
    </View>
  );
}
