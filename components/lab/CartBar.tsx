import { Pressable, View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors, shadows } from '@/constants/theme';
import { useLabCart } from '@/hooks/useLabCart';
import { itemsCount, sar } from '@/utils/format';
import { FreeCollectionProgress } from './FreeCollectionProgress';

/** شريط الحاسبة العائم أسفل الكتالوج — يفتح الورقة الكاملة */
export function CartBar({ onOpen }: { onOpen: () => void }) {
  const { totals } = useLabCart();
  const empty = totals.count === 0;
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={empty ? 'حاسبة الطلب فارغة' : `حاسبة الطلب: ${itemsCount(totals.count)}، الإجمالي ${sar(totals.total)}، اضغط للتفاصيل`}
      className="rounded-3xl bg-navy-900 p-3.5"
      style={shadows.lift}
    >
      <View className="flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
          <Icon name="calculator" size={20} color={colors.white} />
          {!empty && (
            <View className="absolute -right-1 -top-1 h-5 min-w-5 items-center justify-center rounded-full bg-mint-500 px-1">
              <Text weight="bold" className="text-[11px] text-white">
                {totals.count}
              </Text>
            </View>
          )}
        </View>
        <View className="flex-1">
          <Text className="text-[11px] text-slate-300">{empty ? 'حاسبة الطلب' : 'الإجمالي شامل الضريبة والسحب'}</Text>
          <Text weight="bold" className="text-lg leading-7 text-white">
            {empty ? 'أضف تحاليل لحساب التكلفة' : sar(totals.total)}
          </Text>
        </View>
        {!empty && (
          <View className="flex-row items-center gap-1 rounded-xl bg-mint-500 px-3 py-2">
            <Text weight="semibold" className="text-[13px] text-white">
              التفاصيل
            </Text>
            <Icon name="chevron-up" size={16} color={colors.white} />
          </View>
        )}
      </View>
      {!empty && (
        <View className="mt-3 rounded-2xl bg-white p-2.5">
          <FreeCollectionProgress totals={totals} compact />
        </View>
      )}
    </Pressable>
  );
}
