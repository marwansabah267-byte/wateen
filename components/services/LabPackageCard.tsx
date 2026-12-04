import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/ui/Icon';
import { Ltr, Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import type { LabTest } from '@/data/types';
import { sar } from '@/utils/format';
import { fastingLabel } from '@/utils/pricing';

const countLabel = (n: number) => (n > 2 ? `${n} تحاليل` : n === 2 ? 'تحليلان' : 'تحليل');

/** بطاقة تحليل/باقة مختبر: الصيام، زمن النتيجة، التحاليل المشمولة */
export function LabPackageCard({ t, action }: { t: LabTest; action: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const shown = open ? t.tests : t.tests.slice(0, 4);
  return (
    <View className="rounded-3xl border border-slate-200 bg-white p-5">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text weight="bold" className="text-base">
            {t.name}
          </Text>
          <Ltr className="mt-0.5 text-xs text-slate-400">{t.en}</Ltr>
        </View>
        {t.badge && <Badge label={t.badge} tone="brand" />}
      </View>

      <View className="mt-3 flex-row flex-wrap gap-1.5">
        <Badge label={fastingLabel(t.fasting)} tone={t.fasting ? 'amber' : 'mint'} icon={t.fasting ? 'utensils-crossed' : 'utensils'} />
        <Badge label={`النتيجة خلال ${t.tat}`} tone="slate" icon="timer" />
        <Badge label={countLabel(t.tests.length)} tone="slate" icon="list-checks" />
      </View>

      {t.fastingNote && (
        <View className="mt-3 flex-row items-start gap-1.5">
          <Icon name="info" size={14} color={colors.brand[500]} style={{ marginTop: 3 }} />
          <Text className="flex-1 text-xs leading-5 text-slate-500">{t.fastingNote}</Text>
        </View>
      )}

      <View className="mt-3 gap-1.5 rounded-2xl bg-snow p-3">
        {shown.map((x) => (
          <View key={x} className="flex-row items-start gap-2">
            <Icon name="check" size={14} color={colors.mint[600]} style={{ marginTop: 3 }} />
            <Text className="flex-1 text-[13px] leading-6 text-slate-700">{x}</Text>
          </View>
        ))}
        {t.tests.length > 4 && (
          <Pressable onPress={() => setOpen(!open)} hitSlop={6} className="mt-1 flex-row items-center gap-1" accessibilityRole="button">
            <Text weight="semibold" className="text-xs text-brand-700">
              {open ? 'عرض أقل' : `+ ${t.tests.length - 4} تحاليل أخرى`}
            </Text>
            <Icon name={open ? 'chevron-up' : 'chevron-down'} size={14} color={colors.brand[700]} />
          </Pressable>
        )}
      </View>

      <View className="mt-4 flex-row items-end justify-between gap-3">
        <View className="flex-row items-baseline gap-2">
          <Text weight="bold" className="text-xl">
            {sar(t.price)}
          </Text>
          {t.oldPrice && <Text className="text-xs text-slate-400 line-through">{sar(t.oldPrice)}</Text>}
        </View>
        {action}
      </View>
    </View>
  );
}
