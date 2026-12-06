import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, IconButton } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { toast } from '@/components/ui/Toast';
import { colors } from '@/constants/theme';
import { ITEMS_BY_ID } from '@/data/wateenData';
import { useLabCart } from '@/hooks/useLabCart';
import { useCartStore } from '@/store/cartStore';
import { sar } from '@/utils/format';
import { openBooking } from '@/utils/navigation';
import { FastingAlert } from './FastingAlert';
import { FreeCollectionProgress } from './FreeCollectionProgress';

function Row({ label, value, strong, accent }: { label: string; value: string; strong?: boolean; accent?: boolean }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text weight={strong ? 'bold' : 'regular'} className={strong ? 'text-base' : 'text-sm text-slate-500'}>
        {label}
      </Text>
      <Text weight={strong ? 'bold' : accent ? 'semibold' : 'medium'} className={strong ? 'text-lg' : accent ? 'text-sm text-mint-600' : 'text-sm'}>
        {value}
      </Text>
    </View>
  );
}

/** حاسبة الطلب الكاملة (ورقة سفلية) */
export function CartSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { ids, totals } = useLabCart();
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);

  const book = () => {
    onClose();
    openBooking({ itemIds: [...ids] });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1 justify-end">
        <Pressable className="absolute inset-0 bg-navy-900/50" onPress={onClose} accessibilityLabel="إغلاق الحاسبة" />
        <View className="max-h-[88%] rounded-t-3xl bg-white" style={{ paddingBottom: insets.bottom + 12 }}>
          <View className="items-center pt-2.5">
            <View className="h-1.5 w-10 rounded-full bg-slate-200" />
          </View>
          <View className="flex-row items-center justify-between px-5 pb-3 pt-3">
            <View className="flex-row items-center gap-2">
              <Icon name="calculator" size={20} color={colors.mint[600]} />
              <Text weight="bold" className="text-lg">
                حاسبة الطلب
              </Text>
              <View className="rounded-full bg-navy-900 px-2.5 py-0.5">
                <Text weight="semibold" className="text-xs text-white">
                  {totals.count}
                </Text>
              </View>
            </View>
            <IconButton icon="x" label="إغلاق" onPress={onClose} />
          </View>

          <ScrollView contentContainerClassName="gap-3 px-5 pb-2">
            {ids.length ? (
              ids.map((id) => {
                const it = ITEMS_BY_ID[id];
                return (
                  <View key={id} className="flex-row items-center gap-2 rounded-2xl bg-snow px-3.5 py-3">
                    <Text className="flex-1 text-sm" numberOfLines={2}>
                      {it.name}
                    </Text>
                    <Text weight="bold" className="text-sm">
                      {sar(it.price)}
                    </Text>
                    <Pressable
                      onPress={() => {
                        remove(id);
                        toast(`تمت إزالة «${it.name}»`, 'info');
                      }}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`إزالة ${it.name}`}
                      className="h-8 w-8 items-center justify-center rounded-lg"
                    >
                      <Icon name="x" size={16} color={colors.slate[400]} />
                    </Pressable>
                  </View>
                );
              })
            ) : (
              <View className="items-center rounded-2xl border border-dashed border-slate-200 p-6">
                <Icon name="flask-conical" size={26} color={colors.slate[300]} />
                <Text className="mt-2 text-sm text-slate-500">لم تُضف أي تحاليل بعد</Text>
              </View>
            )}

            <FastingAlert hours={totals.fastingHours} />
            <FreeCollectionProgress totals={totals} />

            <View className="gap-2.5 border-t border-dashed border-slate-200 pt-4">
              <Row label="المجموع الفرعي" value={sar(totals.subtotal)} />
              <Row
                label="رسوم السحب المنزلي"
                value={!totals.count ? '—' : totals.collectionFee ? sar(totals.collectionFee) : 'مجاناً'}
                accent={totals.count > 0 && !totals.collectionFee}
              />
              {totals.vat > 0 && <Row label="الضريبة" value={sar(totals.vat)} />}
              <View className="border-t border-slate-100 pt-3">
                <Row label="الإجمالي" value={sar(totals.total)} strong />
              </View>
            </View>
          </ScrollView>

          <View className="gap-2 px-5 pt-3">
            <Button label="احجز سحب العينة" variant="mint" icon="calendar-check" size="lg" block disabled={!ids.length} onPress={book} />
            {ids.length > 0 && (
              <Button
                label="إفراغ الحاسبة"
                variant="ghost"
                size="sm"
                onPress={() => {
                  clear();
                  toast('تم إفراغ الحاسبة', 'info');
                }}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
