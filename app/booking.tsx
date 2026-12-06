import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BookingFooter } from '@/components/booking/BookingFooter';
import { BookingHeader } from '@/components/booking/BookingHeader';
import { Confirmation } from '@/components/booking/Confirmation';
import { StepLocation } from '@/components/booking/StepLocation';
import { StepPatient } from '@/components/booking/StepPatient';
import { StepPayment } from '@/components/booking/StepPayment';
import { StepSchedule } from '@/components/booking/StepSchedule';
import { StepServices } from '@/components/booking/StepServices';
import { SummarySheet } from '@/components/booking/SummarySheet';
import { toast } from '@/components/ui/Toast';
import { useBookingStore } from '@/store/bookingStore';
import { useCatalogVersion } from '@/data/remote';

const STEPS = { 1: StepServices, 2: StepLocation, 3: StepSchedule, 4: StepPatient, 5: StepPayment } as const;

function confirmLeave(onLeave: () => void) {
  const title = 'إلغاء الحجز؟';
  const msg = 'ستفقد البيانات التي أدخلتها في هذا الحجز.';
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${msg}`)) onLeave();
    return;
  }
  Alert.alert(title, msg, [
    { text: 'متابعة الحجز', style: 'cancel' },
    { text: 'إلغاء الحجز', style: 'destructive', onPress: onLeave },
  ]);
}

/** مسار الحجز بخمس خطوات + شاشة التأكيد */
export default function BookingScreen() {
  useCatalogVersion(); // يعيد الرسم عند تعديل البيانات من لوحة الإدارة
  const step = useBookingStore((s) => s.step);
  const confirmed = useBookingStore((s) => s.confirmed);
  const dirty = useBookingStore((s) => s.itemIds.length > 0 || s.step > 1);
  const next = useBookingStore((s) => s.next);
  const submit = useBookingStore((s) => s.submit);
  const goTo = useBookingStore((s) => s.goTo);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);

  // العودة لأعلى الصفحة عند تغيّر الخطوة
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  if (confirmed) {
    return (
      <>
        <StatusBar style="dark" />
        <Confirmation b={confirmed} />
      </>
    );
  }

  const close = () => {
    const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
    if (dirty) confirmLeave(leave);
    else leave();
  };

  const onNext = async () => {
    if (step < 5) {
      if (!next()) toast('يرجى استكمال الحقول المطلوبة', 'info');
      return;
    }
    const rec = await submit();
    if (!rec) toast(useBookingStore.getState().submitError ?? 'يرجى مراجعة البيانات المطلوبة', 'info');
  };

  const Step = STEPS[step];

  return (
    <View className="flex-1 bg-snow">
      <StatusBar style="dark" />
      <BookingHeader step={step} onClose={close} onStepPress={goTo} />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerClassName="px-4 pb-10 pt-5"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Step />
        </ScrollView>
        <BookingFooter onNext={onNext} onOpenSummary={() => setSummaryOpen(true)} />
      </KeyboardAvoidingView>
      <SummarySheet visible={summaryOpen} onClose={() => setSummaryOpen(false)} />
    </View>
  );
}
