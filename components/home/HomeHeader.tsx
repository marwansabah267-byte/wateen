import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/components/ui/Icon';
import { Ltr, Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { CONTACT } from '@/data/wateenData';
import { callNumber } from '@/utils/navigation';

/** شعار وتين + زر الاتصال السريع */
export function HomeHeader() {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-row items-center gap-2.5">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-navy-900">
          <Icon name="heart-pulse" color={colors.white} size={22} />
        </View>
        <View>
          <Text weight="bold" className="text-xl leading-7">
            وتين
          </Text>
          <Text className="text-[11px] text-slate-500">رعاية صحية منزلية</Text>
        </View>
      </View>
      <Pressable
        onPress={() => callNumber(CONTACT.phone)}
        accessibilityRole="button"
        accessibilityLabel={`اتصل بنا على ${CONTACT.phoneDisplay}`}
        className="h-11 flex-row items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5"
      >
        <Icon name="phone" size={18} color={colors.navy[900]} />
        <Ltr weight="semibold" className="text-sm">
          {CONTACT.phoneDisplay}
        </Ltr>
      </Pressable>
    </View>
  );
}

/** شارة الترخيص الصحي */
export function LicenseBadge() {
  return (
    <Pressable
      onPress={() => router.navigate('/more')}
      accessibilityRole="button"
      accessibilityLabel="منشأة صحية مرخّصة من وزارة الصحة، عرض الاعتمادات"
      className="flex-row items-center gap-2 self-start rounded-full border border-mint-200 bg-white px-3 py-1.5"
    >
      <View className="h-2 w-2 rounded-full bg-mint-500" />
      <Text weight="semibold" className="text-[11px] text-mint-700">
        منشأة صحية مرخّصة من وزارة الصحة · كوادر مصنّفة مهنياً
      </Text>
    </Pressable>
  );
}
