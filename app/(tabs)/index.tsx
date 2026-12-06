import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { CoverageSection } from '@/components/home/CoverageSection';
import { HomeHeader, LicenseBadge } from '@/components/home/HomeHeader';
import { ServicesBento } from '@/components/home/ServicesBento';
import { SmartSearch } from '@/components/home/SmartSearch';
import { StatsGrid } from '@/components/home/StatsGrid';
import { TeamSection } from '@/components/home/TeamSection';
import { Testimonials } from '@/components/home/Testimonials';
import { TrustStrip } from '@/components/home/TrustStrip';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { CONTACT, HOW_IT_WORKS } from '@/data/wateenData';
import { callNumber, openBooking } from '@/utils/navigation';
import { useCatalogVersion } from '@/data/remote';

export default function HomeScreen() {
  useCatalogVersion(); // يعيد الرسم عند تعديل البيانات من لوحة الإدارة
  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="pb-10">
        {/* الرأس والبحث */}
        <LinearGradient colors={[colors.snow, colors.white]} style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 }}>
          <HomeHeader />
          <View className="mt-6">
            <LicenseBadge />
          </View>
          <Text weight="bold" className="mt-4 text-[28px] leading-[44px]">
            رعاية طبية متكاملة،{'\n'}
            <Text weight="bold" className="text-[28px] leading-[44px] text-brand-700">
              تصلك إلى بيتك
            </Text>
          </Text>
          <Text className="mt-2 text-sm leading-7 text-slate-600">
            أطباء، ممرضون، أخصائيو مختبر وعلاج طبيعي مرخّصون يصلونك خلال ساعات. احجز في أقل من دقيقتين وتتبّع وصول الممارس لحظياً.
          </Text>
          <View className="mt-5">
            <SmartSearch />
          </View>
        </LinearGradient>

        <View className="px-5">
          <StatsGrid />
        </View>

        <View className="mt-5">
          <TrustStrip />
        </View>

        {/* الخدمات */}
        <View className="mt-9 gap-4 px-5">
          <SectionHeader eyebrow="الخدمات الطبية" title="عيادة متكاملة.. في غرفة معيشتك" actionLabel="كل الخدمات" onAction={() => router.navigate('/services')} />
          <ServicesBento />
        </View>

        {/* كيف نعمل */}
        <View className="mt-9 gap-3 px-5">
          <SectionHeader eyebrow="كيف نعمل" title="أربع خطوات من الحجز حتى التقرير" />
          {HOW_IT_WORKS.map((s, i) => (
            <View key={s.title} className="flex-row items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
              <View className={`h-11 w-11 items-center justify-center rounded-2xl ${i < 2 ? 'bg-brand-50' : 'bg-mint-50'}`}>
                <Icon name={s.icon} size={20} color={i < 2 ? colors.brand[700] : colors.mint[600]} />
              </View>
              <View className="flex-1">
                <Text weight="bold" className="text-[15px]">
                  {i + 1}. {s.title}
                </Text>
                <Text className="mt-1 text-[13px] leading-6 text-slate-600">{s.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* الفريق */}
        <View className="mt-9 gap-4">
          <View className="px-5">
            <SectionHeader eyebrow="فريقنا الطبي" title="نخبة من الممارسين بخبرة لا تقل عن 5 سنوات" subtitle="يمكنك طلب ممارس من نفس الجنس، أو اختيار من سبق أن زارك لاستمرارية الرعاية." />
          </View>
          <TeamSection />
        </View>

        {/* التغطية */}
        <View className="mt-9 px-5">
          <CoverageSection />
        </View>

        {/* الآراء */}
        <View className="mt-9 gap-4">
          <View className="px-5">
            <SectionHeader eyebrow="تجارب المرضى" title="ماذا يقول عملاؤنا" />
          </View>
          <Testimonials />
        </View>

        {/* دعوة للحجز */}
        <View className="mx-5 mt-9 rounded-3xl bg-navy-900 p-6">
          <Text weight="bold" className="text-xl leading-8 text-white">
            صحة أسرتك تستحق رعاية تأتي إليها
          </Text>
          <Text className="mt-2 text-[13px] leading-6 text-slate-300">احجز زيارتك الآن، أو تحدّث مع منسق الرعاية لمساعدتك في اختيار الخدمة المناسبة.</Text>
          <View className="mt-5 gap-2.5">
            <Button label="احجز زيارة منزلية" variant="mint" icon="calendar-plus" size="lg" block onPress={() => openBooking()} />
            <Button label={`اتصل بنا ${CONTACT.phoneDisplay}`} variant="outline" icon="phone" block onPress={() => callNumber()} />
          </View>
        </View>

        <View className="mx-5 mt-6 flex-row items-start gap-2 rounded-2xl bg-red-50 p-3.5">
          <Icon name="triangle-alert" size={16} color={colors.red[600]} style={{ marginTop: 2 }} />
          <Text className="flex-1 text-xs leading-5 text-red-600">
            في الحالات الطارئة المهددة للحياة اتصل فوراً بالإسعاف على 122. بيانات الترخيص والأسعار والممارسين في هذا النموذج توضيحية.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
