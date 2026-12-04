import { View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import type { Service } from '@/data/types';
import { sar } from '@/utils/format';

/** بطاقة خدمة: الوصف، المشمولات، المدة، السعر، والشروط */
export function ServiceCard({ s, onBook }: { s: Service; onBook: () => void }) {
  const notes: string[] = [];
  if (s.requiresPrescription) notes.push('تتطلب وصفة طبية سارية');
  if (s.maxAge !== undefined) notes.push(`مخصصة للأطفال حتى ${s.maxAge} سنة`);
  if (s.minAgeMonths) notes.push(`تُعطى من عمر ${s.minAgeMonths} أشهر فما فوق`);

  return (
    <View className="rounded-3xl border border-slate-200 bg-white p-5">
      <View className="flex-row items-start justify-between gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-brand-50">
          <Icon name={s.icon} size={20} color={colors.brand[700]} />
        </View>
        {s.badge && <Badge label={s.badge} />}
      </View>
      <Text weight="bold" className="mt-3.5 text-base">
        {s.name}
      </Text>
      <Text className="mt-1.5 text-[13px] leading-6 text-slate-600">{s.desc}</Text>

      <View className="mt-3.5 gap-2">
        {s.includes.map((x) => (
          <View key={x} className="flex-row items-start gap-2">
            <Icon name="check" size={15} color={colors.mint[600]} style={{ marginTop: 3 }} />
            <Text className="flex-1 text-[13px] leading-6 text-slate-700">{x}</Text>
          </View>
        ))}
      </View>

      {notes.length > 0 && (
        <View className="mt-3 flex-row items-start gap-2 rounded-xl bg-amber-50 p-3">
          <Icon name="info" size={15} color={colors.amber[700]} style={{ marginTop: 2 }} />
          <Text className="flex-1 text-xs leading-5 text-amber-800">{notes.join(' · ')}</Text>
        </View>
      )}

      <View className="mt-4 flex-row items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <View>
          <View className="flex-row items-center gap-1">
            <Icon name="clock" size={13} color={colors.slate[500]} />
            <Text className="text-xs text-slate-500">{s.duration}</Text>
          </View>
          <View className="mt-1 flex-row items-baseline gap-2">
            <Text weight="bold" className="text-lg">
              {sar(s.price)}
            </Text>
            {s.oldPrice && <Text className="text-xs text-slate-400 line-through">{sar(s.oldPrice)}</Text>}
          </View>
        </View>
        <Button label="احجز" variant="mint" size="sm" trailingIcon="arrow-left" onPress={onBook} accessibilityLabel={`احجز ${s.name}`} />
      </View>
    </View>
  );
}
