import { useEffect, useRef } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { CategoryHero } from '@/components/services/CategoryHero';
import { CategoryTabs } from '@/components/services/CategoryTabs';
import { LabPackageCard } from '@/components/services/LabPackageCard';
import { ServiceCard } from '@/components/services/ServiceCard';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { CATEGORY_ORDER, FEATURED_LAB_IDS, LAB_TESTS, SERVICES } from '@/data/wateenData';
import type { CategoryId } from '@/data/types';
import { openBooking } from '@/utils/navigation';

const isCategory = (c: unknown): c is CategoryId => typeof c === 'string' && (CATEGORY_ORDER as string[]).includes(c);

export default function ServicesScreen() {
  const params = useLocalSearchParams<{ cat?: string }>();
  // معامل الرابط هو مصدر الحقيقة للتخصص النشط (يدعم الانتقال من الرئيسية)
  const cat: CategoryId = isCategory(params.cat) ? params.cat : 'doctor';
  const setCat = (c: CategoryId) => router.setParams({ cat: c });
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [cat]);

  const services = SERVICES.filter((s) => s.cat === cat);
  const featuredLab = FEATURED_LAB_IDS.map((id) => LAB_TESTS.find((t) => t.id === id)!).filter(Boolean);

  return (
    <SafeAreaView className="flex-1 bg-snow" edges={['top']}>
      <View className="border-b border-slate-100 bg-white pb-3">
        <View className="px-5 pb-3 pt-2">
          <Text weight="bold" className="text-2xl">
            الخدمات والمختبر
          </Text>
          <Text className="mt-0.5 text-[13px] text-slate-500">خمسة تخصصات يقدّمها ممارسون مرخّصون في منزلك</Text>
        </View>
        <CategoryTabs active={cat} onChange={setCat} />
      </View>

      <ScrollView ref={scroll} contentContainerClassName="gap-4 p-5 pb-10">
        <CategoryHero
          cat={cat}
          onBook={() => openBooking({ category: cat })}
          actionLabel={cat === 'lab' ? 'احجز سحب عينة منزلي' : undefined}
        />

        {cat === 'lab' ? (
          <>
            <View className="flex-row items-center justify-between">
              <Text weight="bold" className="text-base">
                الباقات الأكثر طلباً
              </Text>
              <Text className="text-xs text-slate-500">{LAB_TESTS.length} تحليلاً وباقة</Text>
            </View>
            {featuredLab.map((t) => (
              <LabPackageCard
                key={t.id}
                t={t}
                action={<Button label="احجز" variant="mint" size="sm" trailingIcon="arrow-left" onPress={() => openBooking({ itemIds: [t.id] })} />}
              />
            ))}
            {/* كتالوج المختبر الكامل وحاسبة الطلب — المرحلة 3 */}
            <View className="items-center rounded-3xl border border-dashed border-slate-300 bg-white p-6">
              <Icon name="calculator" size={26} color={colors.mint[600]} />
              <Text weight="semibold" className="mt-2 text-center text-sm">
                كتالوج المختبر الكامل وحاسبة الطلب
              </Text>
              <Text className="mt-1 text-center text-xs text-slate-500">يُضاف في المرحلة 3: الفلترة والترتيب والحاسبة العائمة</Text>
            </View>
          </>
        ) : (
          services.map((s) => <ServiceCard key={s.id} s={s} onBook={() => openBooking({ itemIds: [s.id] })} />)
        )}

        <Button label="ابدأ الحجز" variant="outline" trailingIcon="arrow-left" block onPress={() => openBooking({ category: cat })} />
      </ScrollView>
    </SafeAreaView>
  );
}
