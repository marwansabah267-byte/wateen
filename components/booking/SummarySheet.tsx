import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { IconButton } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text, ltr } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { describeSchedule, useBookingStore, useBookingTotals } from '@/store/bookingStore';
import { formatPhone, sar } from '@/utils/format';
import { PriceLines } from './PriceLines';

function Info({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  if (!value) return null;
  return (
    <View className="flex-row items-start gap-2.5">
      <Icon name={icon} size={16} color={colors.slate[500]} style={{ marginTop: 2 }} />
      <Text className="w-20 text-xs text-slate-500">{label}</Text>
      <Text weight="medium" className="flex-1 text-[13px]">
        {value}
      </Text>
    </View>
  );
}

/** ملخص الطلب الحي (ورقة سفلية) */
export function SummarySheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const t = useBookingTotals();
  const s = useBookingStore(
    useShallow((x) => ({
      express: x.express,
      date: x.date,
      hour: x.hour,
      city: x.city,
      district: x.district,
      street: x.street,
      name: x.name,
      phone: x.phone,
      coupon: x.coupon,
      removeItem: x.removeItem,
    })),
  );
  const labOnly = t.items.length > 0 && t.items.every((i) => i.kind === 'lab');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 justify-end">
        <Pressable className="absolute inset-0 bg-navy-900/50" onPress={onClose} accessibilityLabel="إغلاق الملخص" />
        <View className="max-h-[85%] rounded-t-3xl bg-white" style={{ paddingBottom: insets.bottom + 12 }}>
          <View className="items-center pt-2.5">
            <View className="h-1.5 w-10 rounded-full bg-slate-200" />
          </View>
          <View className="flex-row items-center justify-between px-5 py-3">
            <Text weight="bold" className="text-lg">
              ملخص الطلب
            </Text>
            <IconButton icon="x" label="إغلاق" onPress={onClose} size={36} />
          </View>
          <ScrollView contentContainerClassName="gap-4 px-5 pb-4">
            <View className="gap-2">
              {t.items.map((i) => (
                <View key={i.id} className="flex-row items-center gap-3 rounded-2xl bg-snow p-3">
                  <Icon name={i.icon} size={18} color={colors.brand[600]} />
                  <Text weight="medium" className="flex-1 text-[13px]" numberOfLines={2}>
                    {i.name}
                  </Text>
                  <Text weight="semibold" className="text-[13px]">
                    {sar(i.price)}
                  </Text>
                  <Pressable hitSlop={8} onPress={() => s.removeItem(i.id)} accessibilityRole="button" accessibilityLabel={`إزالة ${i.name}`}>
                    <Icon name="trash-2" size={16} color={colors.red[500]} />
                  </Pressable>
                </View>
              ))}
            </View>
            <View className="gap-2.5 rounded-2xl border border-slate-100 p-3.5">
              <Info icon="calendar-clock" label="الموعد" value={describeSchedule(s)} />
              <Info icon="map-pin" label="العنوان" value={[s.city, s.district, s.street].filter(Boolean).join('، ')} />
              <Info icon="user" label="المريض" value={s.name.trim()} />
              <Info icon="phone" label="الجوال" value={s.phone ? ltr(formatPhone(s.phone)) : ''} />
            </View>
            <PriceLines t={t} coupon={s.coupon} labOnly={labOnly} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
