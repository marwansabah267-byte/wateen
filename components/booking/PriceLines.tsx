import { View } from 'react-native';
import { Text, ltr } from '@/components/ui/Text';
import { PRICING } from '@/data/wateenData';
import { sar } from '@/utils/format';

export interface PriceBreakdown {
  subtotal: number;
  collectionFee: number;
  expressFee: number;
  discount: number;
  vat: number;
  total: number;
}

function Row({ label, value, tone = 'default', strong }: { label: string; value: string; tone?: 'default' | 'mint' | 'muted'; strong?: boolean }) {
  const color = tone === 'mint' ? 'text-mint-600' : tone === 'muted' ? 'text-slate-500' : 'text-navy-800';
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text weight={strong ? 'bold' : 'regular'} className={`text-[13px] ${strong ? 'text-navy-900' : 'text-slate-600'}`}>
        {label}
      </Text>
      <Text weight={strong ? 'bold' : 'semibold'} className={`${strong ? 'text-lg text-navy-900' : `text-[13px] ${color}`}`}>
        {value}
      </Text>
    </View>
  );
}

/** تفصيل المبالغ: المجموع، السحب، العاجل، الخصم، الضريبة، الإجمالي */
export function PriceLines({ t, coupon, labOnly }: { t: PriceBreakdown; coupon?: string | null; labOnly?: boolean }) {
  return (
    <View className="gap-2.5">
      <Row label="المجموع الفرعي" value={sar(t.subtotal)} />
      {labOnly && <Row label="رسوم السحب المنزلي" value={t.collectionFee ? sar(t.collectionFee) : 'مجاناً'} tone={t.collectionFee ? 'default' : 'mint'} />}
      {t.expressFee > 0 && <Row label="رسوم الزيارة العاجلة" value={sar(t.expressFee)} />}
      {t.discount > 0 && <Row label={coupon ? `خصم الكوبون ${ltr(coupon)}` : 'الخصم'} value={`− ${sar(t.discount)}`} tone="mint" />}
      {PRICING.VAT_RATE > 0 && (
        <Row label={`ضريبة القيمة المضافة (${ltr(`${PRICING.VAT_RATE * 100}%`)})`} value={sar(t.vat)} tone="muted" />
      )}
      <View className="my-1 h-px bg-slate-200" />
      <Row label="الإجمالي" value={sar(t.total)} strong />
    </View>
  );
}
