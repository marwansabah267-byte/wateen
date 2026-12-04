import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { Platform, Alert, Pressable, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text, ltr } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { colors } from '@/constants/theme';
import { useHistoryStore, type BookingRecord } from '@/store/historyStore';
import { isoDate, prettyDate, sar } from '@/utils/format';
import { openBooking } from '@/utils/navigation';

function HistoryItem({ b }: { b: BookingRecord }) {
  const upcoming = b.date >= isoDate(new Date());
  const copy = async () => {
    await Clipboard.setStringAsync(b.id);
    toast('تم نسخ رقم الحجز', 'success');
  };
  return (
    <View className="gap-3 rounded-2xl border border-slate-100 bg-white p-4">
      <View className="flex-row items-center gap-2">
        <Pressable onPress={copy} className="flex-row items-center gap-1.5" accessibilityRole="button" accessibilityLabel={`نسخ رقم الحجز ${b.id}`}>
          <Text weight="bold" className="text-[13px]">
            {ltr(b.id)}
          </Text>
          <Icon name="copy" size={13} color={colors.slate[400]} />
        </Pressable>
        <View className="flex-1" />
        <View className={`rounded-full px-2.5 py-1 ${upcoming ? 'bg-mint-50' : 'bg-slate-100'}`}>
          <Text weight="semibold" className={`text-[11px] ${upcoming ? 'text-mint-700' : 'text-slate-500'}`}>
            {upcoming ? 'قادمة' : 'مكتملة'}
          </Text>
        </View>
      </View>
      <Text className="text-[13px] leading-6 text-navy-800" numberOfLines={2}>
        {b.itemNames.join('، ')}
      </Text>
      <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
        <View className="flex-row items-center gap-1.5">
          <Icon name="calendar-clock" size={13} color={colors.slate[500]} />
          <Text className="text-xs text-slate-500">{b.express ? `${prettyDate(b.date)} · عاجلة` : `${prettyDate(b.date)} · ${b.timeLabel}`}</Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Icon name="map-pin" size={13} color={colors.slate[500]} />
          <Text className="text-xs text-slate-500">
            {b.city}، {b.district}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center gap-2 border-t border-slate-100 pt-3">
        <View className="flex-1">
          <Text className="text-[11px] text-slate-500">{b.paymentLabel}</Text>
          <Text weight="bold" className="text-sm">
            {sar(b.total)}
          </Text>
        </View>
        <Button label="إعادة الحجز" size="sm" variant="outline" icon="repeat" onPress={() => openBooking({ itemIds: b.itemIds })} />
        {upcoming && <Button label="تتبّع" size="sm" variant="soft" icon="navigation" onPress={() => router.navigate({ pathname: '/tracking', params: { ref: b.id } })} />}
      </View>
    </View>
  );
}

/** سجل الحجوزات المحفوظ محلياً */
export function BookingHistory() {
  const bookings = useHistoryStore((s) => s.bookings);
  const clearAll = useHistoryStore((s) => s.clearAll);

  const clear = () => {
    const msg = 'سيتم حذف سجل الحجوزات وبيانات المريض المحفوظة من هذا الجهاز.';
    if (Platform.OS === 'web') {
      if (window.confirm(msg)) clearAll();
      return;
    }
    Alert.alert('مسح السجل؟', msg, [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'مسح', style: 'destructive', onPress: clearAll },
    ]);
  };

  if (!bookings.length) {
    return (
      <View className="items-center gap-3 rounded-3xl border border-dashed border-slate-300 bg-white p-6">
        <Icon name="history" size={28} color={colors.slate[400]} />
        <Text weight="semibold" className="text-sm">
          لا توجد حجوزات بعد
        </Text>
        <Text className="text-center text-xs text-slate-500">ستظهر هنا حجوزاتك مع الفواتير وإمكانية إعادة الحجز بضغطة.</Text>
        <Button label="احجز زيارتك الأولى" size="sm" icon="calendar-plus" onPress={() => openBooking()} />
      </View>
    );
  }

  return (
    <View className="gap-2.5">
      {bookings.map((b) => (
        <HistoryItem key={b.id} b={b} />
      ))}
      <Pressable onPress={clear} className="flex-row items-center justify-center gap-1.5 py-2" accessibilityRole="button">
        <Icon name="trash-2" size={14} color={colors.red[500]} />
        <Text weight="medium" className="text-xs text-red-500">
          مسح السجل من هذا الجهاز
        </Text>
      </Pressable>
    </View>
  );
}
