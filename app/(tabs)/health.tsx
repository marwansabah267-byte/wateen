import { ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReportCard } from '@/components/health/ReportCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text, ltr } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { DEMO_DISCLAIMER, PATIENT_PROFILE, REPORTS } from '@/data/wateenData';
import { useHistoryStore } from '@/store/historyStore';
import { isoDate, prettyDate } from '@/utils/format';
import { openBooking } from '@/utils/navigation';
import { useCatalogVersion } from '@/data/remote';

export default function HealthScreen() {
  useCatalogVersion(); // يعيد الرسم عند تعديل البيانات من لوحة الإدارة
  const p = PATIENT_PROFILE;
  const bookings = useHistoryStore((s) => s.bookings);
  const today = isoDate(new Date());
  const upcoming = bookings.filter((b) => b.date >= today).slice(0, 2);

  return (
    <SafeAreaView className="flex-1 bg-snow" edges={['top']}>
      <ScrollView contentContainerClassName="gap-5 px-4 pb-10 pt-3">
        <View className="flex-row items-center justify-between">
          <Text weight="bold" className="text-2xl" accessibilityRole="header">
            ملفي الصحي
          </Text>
          <Badge label="مشفّر AES-256" tone="mint" icon="lock" />
        </View>

        {/* بطاقة المريض */}
        <LinearGradient colors={[colors.navy[900], colors.brand[700]]} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={{ borderRadius: 24, padding: 20 }}>
          <View className="flex-row items-center gap-3">
            <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
              <Text weight="bold" className="text-lg text-white">
                {p.initials}
              </Text>
            </View>
            <View className="flex-1">
              <Text weight="bold" className="text-lg text-white">
                {p.name}
              </Text>
              <Text className="text-xs text-white/70">
                {p.gender === 'm' ? 'ذكر' : 'أنثى'} · {p.age} سنة
              </Text>
            </View>
            <View className="items-center rounded-2xl bg-white/10 px-3 py-2">
              <Text className="text-[10px] text-white/70">فصيلة الدم</Text>
              <Text weight="bold" className="text-lg text-white">
                {ltr(p.bloodType)}
              </Text>
            </View>
          </View>
          <View className="mt-4 flex-row flex-wrap gap-2">
            {p.vitals.map((v) => (
              <View key={v.label} className="flex-row items-center gap-2 rounded-2xl bg-white/10 px-3 py-2.5" style={{ width: '48.5%' }}>
                <Icon name={v.icon} size={16} color={colors.mint[200]} />
                <View className="flex-1">
                  <Text className="text-[10px] text-white/70">{v.label}</Text>
                  <Text weight="semibold" className="text-sm text-white">
                    {ltr(v.value)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
          <Text className="mt-3 text-[10px] text-white/60">آخر قياس: {prettyDate('2026-11-28')} · زيارة استشاري باطنية</Text>
        </LinearGradient>

        {/* الحساسية */}
        <View className="flex-row items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4" accessibilityRole="alert">
          <View className="h-9 w-9 items-center justify-center rounded-xl bg-red-500">
            <Icon name="triangle-alert" size={18} color={colors.white} />
          </View>
          <View className="flex-1">
            <Text weight="bold" className="text-sm text-red-600">
              تنبيه حساسية: {p.allergies.join('، ')}
            </Text>
            <Text className="mt-0.5 text-xs leading-5 text-red-600">
              يظهر هذا التنبيه لكل ممارس قبل الزيارة، ويُراجَع أي دواء موصوف مقابل الحساسية المسجّلة.
            </Text>
          </View>
        </View>

        {/* الزيارات القادمة */}
        {upcoming.length > 0 && (
          <View className="gap-2">
            <Text weight="bold" className="text-base">
              زياراتك القادمة
            </Text>
            {upcoming.map((b) => (
              <View key={b.id} className="flex-row items-center gap-3 rounded-2xl bg-white p-3.5">
                <Icon name="calendar-check" size={20} color={colors.mint[600]} />
                <View className="flex-1">
                  <Text weight="semibold" className="text-[13px]" numberOfLines={1}>
                    {b.itemNames.join('، ')}
                  </Text>
                  <Text className="text-[11px] text-slate-500">{b.express ? `اليوم · ${b.timeLabel}` : `${prettyDate(b.date)} · ${b.timeLabel}`}</Text>
                </View>
                <Button label="تتبّع" size="sm" variant="soft" onPress={() => router.navigate({ pathname: '/tracking', params: { ref: b.id } })} />
              </View>
            ))}
          </View>
        )}

        {/* التقارير */}
        <View className="gap-2.5">
          <View className="flex-row items-center justify-between">
            <Text weight="bold" className="text-base">
              التقارير والنتائج
            </Text>
            <Text className="text-xs text-slate-500">{REPORTS.length} تقارير</Text>
          </View>
          {REPORTS.map((r) => (
            <ReportCard key={r.id} r={r} />
          ))}
        </View>

        <View className="items-center gap-3 rounded-3xl border border-dashed border-slate-300 p-5">
          <Icon name="test-tubes" size={26} color={colors.brand[600]} />
          <Text weight="semibold" className="text-center text-sm">
            حان وقت إعادة فحص فيتامين د؟
          </Text>
          <Text className="text-center text-xs leading-5 text-slate-500">أوصى الطبيب بإعادة التحليل بعد 8–12 أسبوعاً من بدء العلاج.</Text>
          <Button label="احجز إعادة الفحص" icon="calendar-plus" size="sm" onPress={() => openBooking({ itemIds: ['lab-vitd'] })} />
        </View>

        <Text className="text-center text-[11px] leading-5 text-slate-400">{DEMO_DISCLAIMER}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
