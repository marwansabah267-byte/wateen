import { View } from 'react-native';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/theme';
import { PRICING } from '@/data/wateenData';
import { sar } from '@/utils/format';
import type { LabTotals } from '@/utils/pricing';

/** شريط التقدّم نحو السحب المنزلي المجاني (199 ر.س) */
export function FreeCollectionProgress({ totals, compact }: { totals: LabTotals; compact?: boolean }) {
  const done = totals.count > 0 && totals.remainingForFree === 0;
  const msg = !totals.count
    ? `السحب المنزلي مجاني للطلبات من ${sar(PRICING.LAB_FREE_THRESHOLD)}`
    : done
      ? 'تهانينا! السحب المنزلي مجاني لطلبك'
      : `أضف تحاليل بقيمة ${sar(totals.remainingForFree)} للحصول على سحب منزلي مجاني`;
  return (
    <View className={compact ? '' : 'rounded-2xl bg-mint-50 p-3'} accessible accessibilityLabel={msg}>
      <View className="flex-row items-center gap-1.5">
        <Icon name={done ? 'party-popper' : 'badge-percent'} size={14} color={colors.mint[700]} />
        <Text weight="medium" className="flex-1 text-xs text-mint-700">
          {msg}
        </Text>
      </View>
      <View className="mt-2 h-1.5 overflow-hidden rounded-full bg-mint-100">
        <View className="h-full rounded-full bg-mint-500" style={{ width: `${Math.round(totals.freeProgress * 100)}%` }} />
      </View>
    </View>
  );
}
