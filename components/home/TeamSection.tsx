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
  // تظهر الحقول المعبّأة فقط (لا «0 زيارة» ولا ترخيص فارغ)
  const stats = [
    p.exp ? { value: p.exp, label: 'خبرة' } : null,
    p.rating > 0 ? { value: p.rating.toFixed(1), label: 'تقييم', star: true } : null,
    p.visits > 0 ? { value: fmt(p.visits), label: 'زيارة' } : null,
  ].filter((x): x is { value: string; label: string; star?: boolean } => x !== null);
  return (
    <View className="overflow-hidden rounded-3xl border border-slate-200 bg-white" style={{ width }}>
      <View style={{ height: 190 }}>
        {p.image ? (
          <RemoteImage uri={p.image} className="absolute inset-0" label={p.name} />
        ) : (
          <View className="absolute inset-0 items-center justify-center bg-brand-50" accessibilityLabel={p.name}>
            <Icon name="stethoscope" size={48} color={colors.brand[600]} />
          </View>
        )}
        {!!p.license && (
          <View className="absolute right-3 top-3 flex-row items-center gap-1 rounded-full bg-white/95 px-2.5 py-1">
            <Icon name="badge-check" size={13} color={colors.mint[700]} />
            <Text weight="semibold" className="text-[11px] text-mint-700">
              مرخّص مهنياً
            </Text>
          </View>
        )}
      </View>
      <View className="p-4">
        <Text weight="bold" className="text-base">
          {p.name}
        </Text>
        {!!p.role && <Text className="text-[13px] text-slate-500">{p.role}</Text>}
        {!!p.license && (
          <Text className="mt-1 text-[11px] text-slate-400">
            رقم الترخيص <Ltr className="text-[11px] text-slate-500">{p.license}</Ltr>
          </Text>
        )}
        {stats.length > 0 && (
          <View className="mt-3 flex-row gap-1.5">
            {stats.map((x) => (
              <MiniStat key={x.label} value={x.value} label={x.label} star={x.star} />
            ))}
          </View>
        )}
        {!!p.langs && (
          <View className="mt-3 flex-row items-center gap-1.5">
            <Icon name="languages" size={13} color={colors.slate[400]} />
            <Text className="text-[11px] text-slate-500">{p.langs}</Text>
          </View>
        )}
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
