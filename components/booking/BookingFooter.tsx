import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, IconButton } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { useBookingStore, useBookingTotals } from '@/store/bookingStore';
import { itemsCount, sar } from '@/utils/format';

/** الشريط السفلي: الإجمالي الحي (يفتح الملخص) + أزرار الرجوع والمتابعة */
export function BookingFooter({ onNext, onOpenSummary }: { onNext: () => void; onOpenSummary: () => void }) {
  const insets = useSafeAreaInsets();
  const step = useBookingStore((s) => s.step);
  const submitting = useBookingStore((s) => s.submitting);
  const back = useBookingStore((s) => s.back);
  const t = useBookingTotals();
  const count = t.items.length;

  return (
    <View className="border-t border-slate-100 bg-white px-4 pt-3" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
      <Pressable
        onPress={onOpenSummary}
        disabled={!count}
        accessibilityRole="button"
        accessibilityLabel={count ? `عرض ملخص الطلب، ${itemsCount(count)}، الإجمالي ${sar(t.total)}` : 'لم تختر خدمات بعد'}
        className="mb-3 flex-row items-center gap-2"
      >
        <Icon name="receipt-text" size={18} color={count ? colors.mint[600] : colors.slate[400]} />
        <Text className="flex-1 text-[13px] text-slate-500">
          {count ? `${itemsCount(count)} · الإجمالي النهائي` : 'لم تختر أي خدمة بعد'}
        </Text>
        <Text weight="bold" className="text-base">
          {sar(t.total)}
        </Text>
        {count > 0 && <Icon name="chevron-up" size={16} color={colors.slate[500]} />}
      </Pressable>
      <View className="flex-row items-center gap-2">
        {step > 1 && <IconButton icon="arrow-right" label="الخطوة السابقة" onPress={back} size={48} />}
        <Button
          className="flex-1"
          size="md"
          variant={step === 5 ? 'mint' : 'primary'}
          label={step === 5 ? `تأكيد الحجز · ${sar(t.total)}` : 'متابعة'}
          icon={step === 5 ? 'lock' : undefined}
          trailingIcon={step === 5 ? undefined : 'arrow-left'}
          loading={submitting}
          onPress={onNext}
        />
      </View>
    </View>
  );
}
