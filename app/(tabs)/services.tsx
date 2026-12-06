import { useEffect, useRef, useState } from 'react';
import { ScrollView, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { CategoryHero } from '@/components/services/CategoryHero';
import { CategoryTabs } from '@/components/services/CategoryTabs';
import { CartBar } from '@/components/lab/CartBar';
import { CartSheet } from '@/components/lab/CartSheet';
import { LabCatalog } from '@/components/lab/LabCatalog';
import { ServiceCard } from '@/components/services/ServiceCard';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { CATEGORY_ORDER, SERVICES } from '@/data/wateenData';
import type { CategoryId } from '@/data/types';
import { openBooking } from '@/utils/navigation';
import { useCatalogVersion } from '@/data/remote';

const isCategory = (c: unknown): c is CategoryId => typeof c === 'string' && (CATEGORY_ORDER as string[]).includes(c);

export default function ServicesScreen() {
  useCatalogVersion(); // يعيد الرسم عند تعديل البيانات من لوحة الإدارة
  const params = useLocalSearchParams<{ cat?: string }>();
  // معامل الرابط هو مصدر الحقيقة للتخصص النشط (يدعم الانتقال من الرئيسية)
  const cat: CategoryId = isCategory(params.cat) ? params.cat : 'doctor';
  const setCat = (c: CategoryId) => router.setParams({ cat: c });
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [cat]);

  const services = SERVICES.filter((s) => s.cat === cat);
  const [sheetOpen, setSheetOpen] = useState(false);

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

      <ScrollView ref={scroll} contentContainerClassName={`gap-4 p-5 ${cat === 'lab' ? 'pb-48' : 'pb-10'}`}
        keyboardShouldPersistTaps="handled">
        {cat !== 'lab' && <CategoryHero cat={cat} onBook={() => openBooking({ category: cat })} />}

        {cat === 'lab' ? (
          <LabCatalog />
        ) : (
          services.map((s) => <ServiceCard key={s.id} s={s} onBook={() => openBooking({ itemIds: [s.id] })} />)
        )}

        {cat !== 'lab' && <Button label="ابدأ الحجز" variant="outline" trailingIcon="arrow-left" block onPress={() => openBooking({ category: cat })} />}
      </ScrollView>

      {/* حاسبة الطلب العائمة */}
      {cat === 'lab' && (
        <>
          <View className="absolute inset-x-4 bottom-3">
            <CartBar onOpen={() => setSheetOpen(true)} />
          </View>
          <CartSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} />
        </>
      )}
    </SafeAreaView>
  );
}
