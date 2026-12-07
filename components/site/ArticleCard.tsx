import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import type { Article } from '@/data/nabd';
import { colors, shadows } from '@/constants/theme';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { imageSource } from './images';
import { go } from './layout';

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
export function articleDate(iso: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : '';
}

export function ArticleCard({ a }: { a: Article }) {
  return (
    <Pressable onPress={() => go(`/blog/${a.slug}`)} accessibilityRole="link" accessibilityLabel={a.title} className="h-full overflow-hidden rounded-3xl border border-slate-100 bg-white" style={shadows.soft}>
      <Image source={imageSource(a.image)} style={{ width: '100%', aspectRatio: 16 / 9 }} contentFit="cover" transition={200} />
      <View className="flex-1 gap-2 p-5">
        <View className="flex-row items-center gap-3">
          {a.date ? <Text className="text-[12px] text-slate-400">{articleDate(a.date)}</Text> : null}
          <View className="flex-row items-center gap-1">
            <Icon name="clock" size={12} color={colors.slate[400]} />
            <Text className="text-[12px] text-slate-400">{a.readMinutes} دقائق قراءة</Text>
          </View>
        </View>
        <Text weight="bold" className="text-[17px] leading-7">
          {a.title}
        </Text>
        <Text numberOfLines={3} className="text-[14px] leading-7 text-slate-500">
          {a.excerpt}
        </Text>
        <View className="mt-1 flex-row items-center gap-1">
          <Text weight="semibold" className="text-[14px] text-brand-600">
            اقرأ المقال
          </Text>
          <Icon name="arrow-left" size={16} color={colors.brand[600]} />
        </View>
      </View>
    </Pressable>
  );
}
