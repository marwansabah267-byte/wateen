import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, IconButton } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text, ltr } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { colors } from '@/constants/theme';
import { ITEMS_BY_ID, LICENSE } from '@/data/wateenData';
import type { BookingRecord } from '@/store/historyStore';
import { addBookingToCalendar } from '@/utils/calendar';
import { formatPhone, longDate, prettyDate } from '@/utils/format';
import { fastingRange } from '@/utils/pricing';
import { PriceLines } from './PriceLines';

function Detail({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View className="flex-row items-start gap-3">
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-mint-50">
        <Icon name={icon} size={17} color={colors.mint[600]} />
      </View>
      <View className="flex-1">
        <Text className="text-[11px] text-slate-500">{label}</Text>
        <Text weight="medium" className="text-[13px] leading-5">
          {value}
        </Text>
      </View>
    </View>
  );
}

/** شاشة تأكيد الحجز: الرقم المرجعي، النسخ، التقويم، الفاتورة المبسطة، والتتبّع */
export function Confirmation({ b }: { b: BookingRecord }) {
  const insets = useSafeAreaInsets();
  const when = b.express ? `اليوم · ${b.timeLabel}` : `${prettyDate(b.date)} · ${b.timeLabel}`;
  const labOnly = b.itemIds.every((id) => ITEMS_BY_ID[id]?.kind === 'lab');

  const copy = async () => {
    await Clipboard.setStringAsync(b.id);
    toast('تم نسخ رقم الحجز', 'success');
  };

  const addToCalendar = async () => {
    try {
      const r = await addBookingToCalendar(b);
      if (r === 'saved') toast('تمت إضافة الموعد إلى التقويم', 'success');
      if (r === 'downloaded') toast('تم تنزيل ملف الموعد — افتحه لإضافته إلى تقويمك', 'success');
    } catch {
      toast('تعذّر فتح التقويم على هذا الجهاز', 'info');
    }
  };

  return (
    <ScrollView className="flex-1 bg-snow" contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }}>
      <View className="flex-row justify-end px-4">
        <IconButton icon="x" label="إغلاق" onPress={() => router.dismissTo('/')} />
      </View>

      <View className="items-center px-6 pb-6">
        <Animated.View entering={ZoomIn.springify().damping(12)}>
          <View className="h-20 w-20 items-center justify-center rounded-full bg-mint-500" style={{ boxShadow: '0 0 0 10px #D1FAE5' }}>
            <Icon name="check" size={40} color={colors.white} strokeWidth={3} />
          </View>
        </Animated.View>
        <Text weight="bold" className="mt-6 text-center text-2xl" accessibilityRole="header">
          تم تأكيد حجزك
        </Text>
        <Text className="mt-2 text-center text-sm leading-6 text-slate-500">
          أرسلنا التفاصيل برسالة إلى {ltr(formatPhone(b.phone))}، وسنُبلغك فور تعيين الممارس.
        </Text>

        <View className="mt-5 w-full flex-row items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white p-4">
          <View className="flex-1">
            <Text className="text-[11px] text-slate-500">رقم الحجز</Text>
            <Text weight="bold" className="text-lg tracking-wider" selectable accessibilityLabel={`رقم الحجز ${b.id.split('').join(' ')}`}>
              {ltr(b.id)}
            </Text>
          </View>
          <Button label="نسخ" icon="copy" variant="outline" size="sm" onPress={copy} />
        </View>
      </View>

      <View className="gap-4 px-4">
        <View className="gap-4 rounded-3xl bg-white p-4">
          <Detail icon="calendar-clock" label="الموعد" value={when} />
          <Detail icon="map-pin" label="العنوان" value={`${b.city}، ${b.district}، ${b.street}`} />
          <Detail icon="user" label="المريض" value={b.patientName} />
          <Detail icon="credit-card" label="الدفع" value={b.paymentLabel} />
          {b.fastingHours > 0 && (
            <View className="flex-row items-start gap-2 rounded-2xl bg-amber-50 p-3">
              <Icon name="utensils-crossed" size={15} color={colors.amber[700]} style={{ marginTop: 2 }} />
              <Text className="flex-1 text-xs leading-5 text-amber-800">
                تذكير: صُم {fastingRange(b.fastingHours)} ساعات قبل الموعد، ويُسمح بشرب الماء.
              </Text>
            </View>
          )}
        </View>

        <View className="flex-row gap-2">
          <Button className="flex-1" label="أضف للتقويم" icon="calendar-plus" variant="outline" onPress={addToCalendar} />
          <Button
            className="flex-1"
            label="تتبّع الزيارة"
            icon="navigation"
            variant="mint"
            onPress={() => router.dismissTo({ pathname: '/tracking', params: { ref: b.id } })}
          />
        </View>

        <View className="rounded-3xl bg-white p-4">
          <View className="mb-3 flex-row items-center gap-2">
            <Icon name="receipt-text" size={18} color={colors.navy[800]} />
            <Text weight="bold" className="flex-1 text-[15px]">
              فاتورة ضريبية مبسطة
            </Text>
            <Text className="text-[11px] text-slate-500">{longDate(new Date(b.createdAt))}</Text>
          </View>
          <View className="mb-3 gap-1.5 border-b border-dashed border-slate-200 pb-3">
            {b.itemNames.map((n, i) => (
              <View key={`${n}-${i}`} className="flex-row items-center gap-2">
                <View className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <Text className="flex-1 text-[13px] text-slate-600">{n}</Text>
              </View>
            ))}
          </View>
          <PriceLines t={b} coupon={b.coupon} labOnly={labOnly} />
          <Text className="mt-3 text-center text-[10px] leading-4 text-slate-400">
            وتين للرعاية الصحية المنزلية{LICENSE.vat ? ` · الرقم الضريبي ${ltr(LICENSE.vat)}` : ''}
          </Text>
        </View>

        <Button label="العودة إلى الرئيسية" variant="ghost" icon="house" onPress={() => router.dismissTo('/')} />
      </View>
    </ScrollView>
  );
}
