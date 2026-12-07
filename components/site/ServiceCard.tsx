import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import type { ServiceInfo } from '@/data/nabd';
import { colors, shadows } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { SITE_IMAGES } from './images';
import { go } from './layout';

export function ServiceCard({ s }: { s: ServiceInfo }) {
  return (
    <View className="flex-1 overflow-hidden rounded-3xl border border-slate-100 bg-white" style={shadows.soft}>
      <Pressable onPress={() => go(`/services/${s.id}`)} accessibilityRole="link" accessibilityLabel={s.title}>
        <Image source={SITE_IMAGES[s.image]} style={{ width: '100%', aspectRatio: 16 / 10 }} contentFit="cover" transition={200} accessibilityLabel={s.title} />
        <View className="absolute right-4 top-4 h-11 w-11 items-center justify-center rounded-2xl bg-white" style={shadows.soft}>
          <Icon name={s.icon as IconName} size={22} color={colors.brand[600]} />
        </View>
      </Pressable>
      <View className="flex-1 gap-2 p-5">
        <Text weight="bold" className="text-xl leading-8">
          {s.title}
        </Text>
        <Text className="flex-1 text-[14px] leading-7 text-slate-500">{s.summary}</Text>
        <View className="mt-3 flex-row gap-2">
          <Button label="احجز" icon="calendar-plus" onPress={() => go(`/book?service=${s.id}`)} variant="brand" className="flex-1" />
          <Button label="اعرف المزيد" variant="outline" trailingIcon="arrow-left" onPress={() => go(`/services/${s.id}`)} className="flex-1" />
        </View>
      </View>
    </View>
  );
}
