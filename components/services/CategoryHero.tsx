import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { CATEGORIES } from '@/data/wateenData';
import type { CategoryId } from '@/data/types';

export function CategoryHero({ cat, onBook, actionLabel }: { cat: CategoryId; onBook: () => void; actionLabel?: string }) {
  const c = CATEGORIES[cat];
  return (
    <View className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
      <RemoteImage uri={c.image} className="h-44" label={c.label} />
      <View className="p-5">
        <Text weight="bold" className="text-xl">
          {c.title}
        </Text>
        <Text className="mt-2 text-[13px] leading-6 text-slate-600">{c.summary}</Text>
        <View className="mt-4 gap-2.5">
          {c.meta.map((m) => (
            <View key={m.text} className="flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-lg bg-mint-50">
                <Icon name={m.icon} size={16} color={colors.mint[600]} />
              </View>
              <Text className="flex-1 text-[13px]">{m.text}</Text>
            </View>
          ))}
        </View>
        <Button label={actionLabel ?? `احجز ${c.label}`} icon="calendar-plus" className="mt-5" block onPress={onBook} />
      </View>
    </View>
  );
}
