import { useEffect, useState } from 'react';

/** عدّاد متحرك من 0 حتى القيمة الهدف (ease-out cubic). */
export function useCountUp(target: number, decimals = 0, duration = 1400): string {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = Date.now();
    const step = () => {
      const p = Math.min(1, (Date.now() - start) / duration);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v.toFixed(decimals);
}
