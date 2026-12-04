import { useState } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { CITIES } from '@/data/wateenData';
import { openBooking } from '@/utils/navigation';

/** التغطية الجغرافية: 6 مدن مع الأحياء المغطاة وزمن الوصول */
export function CoverageSection() {
  const [active, setActive] = useState(CITIES[0].name);
  const city = CITIES.find((c) => c.name === active) ?? CITIES[0];
  return (
    <LinearGradient
      colors={[colors.brand[700], colors.navy[900]]}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={{ borderRadius: 28, paddingVertical: 22, overflow: 'hidden' }}
    >
      <View className="px-5">
        <Text weight="semibold" className="text-xs text-mint-200">
          التغطية الجغرافية
        </Text>
        <Text weight="bold" className="mt-1 text-xl text-white">
          نخدمك في 6 مدن رئيسية
        </Text>
        <Text className="mt-1.5 text-[13px] leading-6 text-slate-300">اختر مدينتك لعرض الأحياء المغطاة حالياً وأوقات الوصول المتوقعة.</Text>
      </View>
      <View className="mt-4 flex-row flex-wrap gap-2 px-5" accessibilityRole="tablist">
        {CITIES.map((c) => (
          <Chip key={c.name} label={c.name} tone="dark" active={c.name === active} onPress={() => setActive(c.name)} />
        ))}
      </View>
      <View className="mx-5 mt-4 rounded-2xl border border-white/15 bg-white/10 p-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <View className="h-2 w-2 rounded-full bg-mint-500" />
            <Text weight="semibold" className="text-sm text-white">
              متاح الآن في {city.name}
            </Text>
          </View>
          <Text className="text-xs text-slate-300">الوصول {city.eta}</Text>
        </View>
        <View className="mt-3 flex-row flex-wrap gap-1.5">
          {city.districts.map((d) => (
            <View key={d} className="rounded-full bg-white/10 px-2.5 py-1">
              <Text className="text-[11px] text-slate-200">{d}</Text>
            </View>
          ))}
        </View>
        <Text className="mt-2 text-[11px] text-slate-400">وغيرها من الأحياء.</Text>
        <Button label={`احجز في ${city.name}`} variant="mint" icon="calendar-plus" size="sm" className="mt-4 self-start" onPress={() => openBooking({ city: city.name })} />
      </View>
    </LinearGradient>
  );
}
