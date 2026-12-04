import { ScrollView, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Ltr, Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { TEAM } from '@/data/wateenData';
import type { Practitioner } from '@/data/types';
import { fmt } from '@/utils/format';

function MiniStat({ value, label, star }: { value: string; label: string; star?: boolean }) {
  return (
    <View className="flex-1 items-center rounded-xl bg-snow py-2">
      <View className="flex-row items-center gap-0.5">
        <Text weight="bold" className="text-[13px]">
          {value}
        </Text>
        {star && <Icon name="star" size={11} color={colors.amber[400]} fill={colors.amber[400]} />}
      </View>
      <Text className="text-[10px] text-slate-500">{label}</Text>
    </View>
  );
}

export function PractitionerCard({ p, width = 232 }: { p: Practitioner; width?: number }) {
  return (
    <View className="overflow-hidden rounded-3xl border border-slate-200 bg-white" style={{ width }}>
      <View style={{ height: 190 }}>
        <RemoteImage uri={p.image} className="absolute inset-0" label={p.name} />
        <View className="absolute right-3 top-3 flex-row items-center gap-1 rounded-full bg-white/95 px-2.5 py-1">
          <Icon name="badge-check" size={13} color={colors.mint[700]} />
          <Text weight="semibold" className="text-[11px] text-mint-700">
            مصنّف مهنياً
          </Text>
        </View>
      </View>
      <View className="p-4">
        <Text weight="bold" className="text-base">
          {p.name}
        </Text>
        <Text className="text-[13px] text-slate-500">{p.role}</Text>
        <Text className="mt-1 text-[11px] text-slate-400">
          رقم التصنيف المهني <Ltr className="text-[11px] text-slate-500">{p.license}</Ltr>
        </Text>
        <View className="mt-3 flex-row gap-1.5">
          <MiniStat value={p.exp} label="خبرة" />
          <MiniStat value={p.rating.toFixed(2)} label="تقييم" star />
          <MiniStat value={fmt(p.visits)} label="زيارة" />
        </View>
        <View className="mt-3 flex-row items-center gap-1.5">
          <Icon name="languages" size={13} color={colors.slate[400]} />
          <Text className="text-[11px] text-slate-500">{p.langs}</Text>
        </View>
      </View>
    </View>
  );
}

/** الفريق الطبي (تمرير أفقي) */
export function TeamSection() {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3 px-5">
      {TEAM.map((p) => (
        <PractitionerCard key={p.id} p={p} />
      ))}
    </ScrollView>
  );
}
