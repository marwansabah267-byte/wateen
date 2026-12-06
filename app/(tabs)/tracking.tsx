import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatSheet } from '@/components/tracking/ChatSheet';
import { RouteMap } from '@/components/tracking/RouteMap';
import { StageTimeline } from '@/components/tracking/StageTimeline';
import { Badge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Text, ltr } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { CONTACT, TRACKING_PRACTITIONER, TRACK_STAGES } from '@/data/wateenData';
import { useTrackingSim } from '@/hooks/useTrackingSim';
import { useHistoryStore } from '@/store/historyStore';
import { fmt, pad, prettyDate } from '@/utils/format';
import { callNumber, openBooking } from '@/utils/navigation';
import { useCatalogVersion } from '@/data/remote';

/** رمز تحقق من 4 أرقام يُشتق من رقم الحجز ويُطلب من الممارس عند الوصول */
const visitCode = (ref: string) => {
  let x = 17;
  for (const ch of ref) x = (x * 31 + ch.charCodeAt(0)) % 9000;
  return String(1000 + x);
};

function maskedCall() {
  const msg = `سيتم توصيلك بالممارس عبر رقم وسيط (${ltr(CONTACT.phoneDisplay)}) دون مشاركة رقمك الشخصي.`;
  if (Platform.OS === 'web') {
    if (window.confirm(msg)) callNumber();
    return;
  }
  Alert.alert('اتصال مُقنّع', msg, [
    { text: 'إلغاء', style: 'cancel' },
    { text: 'اتصال', onPress: () => callNumber() },
  ]);
}

export default function TrackingScreen() {
  useCatalogVersion(); // يعيد الرسم عند تعديل البيانات من لوحة الإدارة
  const { ref } = useLocalSearchParams<{ ref?: string }>();
  const bookings = useHistoryStore((s) => s.bookings);
  const booking = (ref && bookings.find((b) => b.id === ref)) || bookings[0];
  const sim = useTrackingSim();
  const [chatOpen, setChatOpen] = useState(false);
  const p = TRACKING_PRACTITIONER;
  const arrived = sim.stage >= 3;
  const ref_ = booking?.id ?? 'WT-DEMO-00000';

  return (
    <SafeAreaView className="flex-1 bg-snow" edges={['top']}>
      <ScrollView contentContainerClassName="gap-4 px-4 pb-10 pt-3">
        <View className="flex-row items-center gap-3">
          <View className="flex-1">
            <Text weight="bold" className="text-2xl" accessibilityRole="header">
              تتبّع الزيارة
            </Text>
            <Text className="mt-0.5 text-xs text-slate-500">
              {booking ? `حجز ${ltr(booking.id)}` : 'عرض تجريبي — احجز زيارة لتتبّعها هنا'}
            </Text>
          </View>
          <IconButton
            icon={sim.stage >= 5 ? 'rotate-ccw' : sim.running ? 'pause' : 'play'}
            label={sim.stage >= 5 ? 'إعادة المحاكاة' : sim.running ? 'إيقاف المحاكاة مؤقتاً' : 'استئناف المحاكاة'}
            onPress={() => (sim.stage >= 5 ? sim.restart() : sim.setRunning(!sim.running))}
          />
        </View>

        {/* بطاقة الحالة + الخريطة */}
        <View className="overflow-hidden rounded-3xl bg-white p-3">
          <RouteMap progress={sim.progress} arrived={arrived} />
          <View className="flex-row items-center gap-3 px-1 pt-3">
            <View className={`h-11 w-11 items-center justify-center rounded-2xl ${arrived ? 'bg-mint-500' : 'bg-brand-600'}`}>
              <Icon name={TRACK_STAGES[sim.stage].icon} size={20} color={colors.white} />
            </View>
            <View className="flex-1">
              <Text weight="bold" className="text-[15px]" accessibilityLiveRegion="polite">
                {TRACK_STAGES[sim.stage].title}
              </Text>
              <Text className="text-xs text-slate-500">{TRACK_STAGES[sim.stage].desc}</Text>
            </View>
            {!arrived && (
              <View className="items-end">
                <Text weight="bold" className="text-xl text-brand-700" accessibilityLabel={`الوقت المتبقي ${Math.ceil(sim.remainingSec / 60)} دقيقة`}>
                  {ltr(`${pad(Math.floor(sim.remainingSec / 60))}:${pad(sim.remainingSec % 60)}`)}
                </Text>
                <Text className="text-[11px] text-slate-500">{fmt(Math.round(sim.remainingKm * 10) / 10)} كم متبقية</Text>
              </View>
            )}
          </View>
          {!arrived && (
            <View className="mx-1 mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <View className="h-full rounded-full bg-mint-500" style={{ width: `${sim.progress * 100}%` }} />
            </View>
          )}
        </View>

        {/* رمز التحقق عند الوصول */}
        <View className="flex-row items-center gap-3 rounded-2xl bg-navy-900 p-4">
          <Icon name="shield-check" size={22} color={colors.mint[200]} />
          <View className="flex-1">
            <Text weight="semibold" className="text-[13px] text-white">
              رمز التحقق عند الوصول
            </Text>
            <Text className="text-[11px] text-white/70">اطلب من الممارس ذكر الرمز قبل فتح الباب</Text>
          </View>
          <Text weight="bold" className="text-2xl tracking-[6px] text-white" selectable>
            {ltr(visitCode(ref_))}
          </Text>
        </View>

        {/* بطاقة الممارس */}
        <View className="rounded-3xl bg-white p-4">
          <View className="flex-row items-center gap-3">
            <RemoteImage uri={p.image} label={p.name} className="h-14 w-14 rounded-2xl" />
            <View className="flex-1">
              <Text weight="bold" className="text-base">
                {p.name}
              </Text>
              <Text className="text-xs text-slate-500">
                {p.role} · {p.exp} خبرة
              </Text>
              <View className="mt-1 flex-row items-center gap-3">
                <View className="flex-row items-center gap-1">
                  <Icon name="star" size={12} color={colors.amber[400]} />
                  <Text weight="semibold" className="text-xs">
                    {p.rating}
                  </Text>
                </View>
                <Text className="text-xs text-slate-500">{fmt(p.visits)} زيارة</Text>
              </View>
            </View>
          </View>
          <View className="mt-3 flex-row items-center gap-2 rounded-xl bg-mint-50 px-3 py-2">
            <Icon name="badge-check" size={14} color={colors.mint[700]} />
            <Text className="flex-1 text-[11px] text-mint-700">مرخّصة لدى وزارة الصحة العراقية</Text>
            <Text weight="semibold" className="text-[11px] text-mint-700" accessibilityLabel={`رقم التصنيف ${p.license}`}>
              {ltr(p.license)}
            </Text>
          </View>
          <View className="mt-3 flex-row gap-2">
            <Button className="flex-1" label="اتصال مُقنّع" icon="phone" variant="outline" onPress={maskedCall} />
            <Button className="flex-1" label="محادثة" icon="message-circle" onPress={() => setChatOpen(true)} />
          </View>
        </View>

        {/* المراحل */}
        <View className="rounded-3xl bg-white p-4">
          <Text weight="bold" className="mb-4 text-[15px]">
            مراحل الزيارة
          </Text>
          <StageTimeline stage={sim.stage} />
          {sim.stage >= 5 && (
            <Button className="mt-4" label="عرض النتائج في ملفي الصحي" icon="folder-heart" variant="mint" onPress={() => router.navigate('/health')} />
          )}
        </View>

        {/* تفاصيل الحجز */}
        {booking ? (
          <View className="gap-2 rounded-3xl bg-white p-4">
            <Text weight="bold" className="text-[15px]">
              تفاصيل الحجز
            </Text>
            <Text className="text-[13px] leading-6 text-slate-600">{booking.itemNames.join('، ')}</Text>
            <View className="flex-row items-center gap-2">
              <Icon name="calendar-clock" size={14} color={colors.slate[500]} />
              <Text className="text-xs text-slate-600">{booking.express ? `اليوم · ${booking.timeLabel}` : `${prettyDate(booking.date)} · ${booking.timeLabel}`}</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Icon name="map-pin" size={14} color={colors.slate[500]} />
              <Text className="flex-1 text-xs text-slate-600">{`${booking.city}، ${booking.district}، ${booking.street}`}</Text>
            </View>
          </View>
        ) : (
          <Pressable onPress={() => openBooking()} className="flex-row items-center gap-3 rounded-3xl border border-dashed border-brand-200 bg-brand-50 p-4" accessibilityRole="button">
            <Icon name="calendar-plus" size={22} color={colors.brand[600]} />
            <View className="flex-1">
              <Text weight="semibold" className="text-sm text-brand-700">
                لا توجد زيارة نشطة
              </Text>
              <Text className="text-xs text-brand-700">احجز زيارتك الأولى وتابع وصول الممارس لحظة بلحظة</Text>
            </View>
            <Badge label="احجز" tone="brand" />
          </Pressable>
        )}

        <Text className="text-center text-[11px] leading-5 text-slate-400">
          الخريطة ومسار الممارس محاكاة توضيحية في هذا الإصدار.
        </Text>
      </ScrollView>
      <ChatSheet visible={chatOpen} onClose={() => setChatOpen(false)} />
    </SafeAreaView>
  );
}
