import { ScrollView, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { TESTIMONIALS } from '@/data/wateenData';

export function Testimonials() {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3 px-5" decelerationRate="fast" snapToInterval={292}>
      {TESTIMONIALS.map((t) => (
        <View key={t.name} className="w-[280px] rounded-3xl border border-slate-200 bg-white p-5">
          <View className="flex-row gap-0.5">
            {Array.from({ length: 5 }, (_, i) => (
              <Icon key={i} name="star" size={14} color={colors.amber[400]} fill={colors.amber[400]} />
            ))}
          </View>
          <Text className="mt-3 text-sm leading-7 text-navy-900">«{t.quote}»</Text>
          <View className="mt-4 flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-50">
              <Text weight="bold" className="text-brand-700">
                {t.name.charAt(0)}
              </Text>
            </View>
            <View className="flex-1">
              <Text weight="semibold" className="text-sm">
                {t.name}
              </Text>
              <Text className="text-[11px] text-slate-500" numberOfLines={1}>
                {t.place} · {t.service}
              </Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
