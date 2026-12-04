import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { RESULT_FLAGS } from '@/data/wateenData';
import type { MedicalReport, ResultFlag } from '@/data/types';
import { countLabel, prettyDate } from '@/utils/format';

export function FlagBadge({ flag }: { flag: ResultFlag }) {
  const f = RESULT_FLAGS[flag];
  return (
    <View className="flex-row items-center gap-1 self-start rounded-full px-2.5 py-1" style={{ backgroundColor: f.bg }}>
      <Icon name={f.icon} size={12} color={f.fg} strokeWidth={2.4} />
      <Text weight="semibold" className="text-[11px]" style={{ color: f.fg }}>
        {f.label}
      </Text>
    </View>
  );
}

/** بطاقة تقرير في قائمة الملف الصحي */
export function ReportCard({ r }: { r: MedicalReport }) {
  const abnormal = r.rows.filter((x) => x.flag !== 'normal').length;
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/report/[id]', params: { id: r.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${r.title}، ${RESULT_FLAGS[r.status].label}، ${prettyDate(r.date)}`}
      className="flex-row items-center gap-3 rounded-3xl border border-slate-100 bg-white p-4"
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
    >
      <View className={`h-12 w-12 items-center justify-center rounded-2xl ${r.type === 'lab' ? 'bg-brand-50' : 'bg-mint-50'}`}>
        <Icon name={r.type === 'lab' ? 'flask-conical' : 'stethoscope'} size={22} color={r.type === 'lab' ? colors.brand[600] : colors.mint[600]} />
      </View>
      <View className="flex-1 gap-1">
        <Text weight="semibold" className="text-sm" numberOfLines={1}>
          {r.title}
        </Text>
        <Text className="text-[11px] text-slate-500" numberOfLines={1}>
          {prettyDate(r.date)} · {r.type === 'lab' ? countLabel(r.rows.length, 'مؤشر واحد', 'مؤشران', 'مؤشرات', 'مؤشراً') : 'زيارة منزلية'}
          {abnormal ? ` · ${abnormal === 1 ? 'واحد' : abnormal} خارج المعدل` : ''}
        </Text>
        <FlagBadge flag={r.status} />
      </View>
      <Icon name="chevron-left" size={18} color={colors.slate[400]} />
    </Pressable>
  );
}
