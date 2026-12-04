import { useMemo } from 'react';
import { useCartStore } from '@/store/cartStore';
import { labTotals } from '@/utils/pricing';

/** سلة المختبر مع إجمالياتها المحسوبة (مستقرة بين التصييرات) */
export function useLabCart() {
  const ids = useCartStore((s) => s.ids);
  const totals = useMemo(() => labTotals(ids), [ids]);
  return { ids, totals };
}
