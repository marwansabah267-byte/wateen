import { View } from 'react-native';
import { PhasePlaceholder } from '@/components/PhasePlaceholder';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Ltr, Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { CITIES, FAQ, LAB_GROUPS, LAB_TESTS, REPORTS, SERVICES, TEAM } from '@/data/wateenData';
import { labTotals } from '@/utils/pricing';
import { generateReference } from '@/utils/reference';
import { normalizeArabic, toEnglishDigits } from '@/utils/arabic';
import { sar } from '@/utils/format';

/** فحص سريع لطبقة البيانات والأدوات (للمراجعة في المرحلة 1). */
const CHECKS: { icon: IconName; label: string; value: string }[] = [
  { icon: 'stethoscope', label: 'الخدمات', value: String(SERVICES.length) },
  { icon: 'test-tube', label: 'التحاليل والباقات', value: String(LAB_TESTS.length) },
  { icon: 'filter', label: 'فئات المختبر', value: String(LAB_GROUPS.length) },
  { icon: 'map-pin', label: 'المدن', value: String(CITIES.length) },
  { icon: 'users', label: 'الفريق الطبي', value: String(TEAM.length) },
  { icon: 'file-text', label: 'التقارير', value: String(REPORTS.length) },
  { icon: 'circle-help', label: 'الأسئلة الشائعة', value: String(FAQ.length) },
];

export default function HomeScreen() {
  const demo = labTotals(['lab-vitd', 'lab-cbc']);
  return (
    <PhasePlaceholder
      icon="heart-pulse"
      title="وتين"
      phase={2}
      bullets={['رأس الصفحة والاتصال السريع وشارة الترخيص', 'البحث الذكي والوسوم السريعة', 'بطاقات الإحصائيات وشبكة الخدمات', 'الفريق الطبي والتغطية الجغرافية']}
    >
      <View className="rounded-3xl bg-navy-900 p-5">
        <Text weight="bold" className="text-base text-white">فحص المرحلة 1 — البيانات والأدوات</Text>
        <View className="mt-4 flex-row flex-wrap gap-2">
          {CHECKS.map((c) => (
            <View key={c.label} className="flex-row items-center gap-2 rounded-xl bg-white/10 px-3 py-2">
              <Icon name={c.icon} size={16} color={colors.mint[200]} />
              <Text className="text-xs text-slate-300">{c.label}</Text>
              <Text weight="bold" className="text-sm text-white">{c.value}</Text>
            </View>
          ))}
        </View>
        <View className="mt-4 gap-1.5 rounded-2xl bg-white/5 p-3">
          <Text className="text-xs text-slate-300">
            حاسبة: فيتامين د + CBC = {sar(demo.subtotal)} + سحب {sar(demo.collectionFee)} + ضريبة {sar(demo.vat)} = <Text weight="bold" className="text-xs text-white">{sar(demo.total)}</Text>
          </Text>
          <Text className="text-xs text-slate-300">تطبيع: «إبرة مُعقّمة» ← «{normalizeArabic('إبرة مُعقّمة')}»</Text>
          <Text className="text-xs text-slate-300">أرقام: «٠٥٥١٢٣٤٥٦٧» ← <Ltr className="text-xs text-white">{toEnglishDigits('٠٥٥١٢٣٤٥٦٧')}</Ltr></Text>
          <Text className="text-xs text-slate-300">رقم مرجعي: <Ltr weight="semibold" className="text-xs text-mint-200">{generateReference()}</Ltr></Text>
        </View>
      </View>
    </PhasePlaceholder>
  );
}
