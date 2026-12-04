import { useCallback, useEffect, useRef, useState } from 'react';
import { TRACKING } from '@/data/wateenData';

/** مراحل التتبع: 0 تأكيد، 1 تعيين، 2 في الطريق، 3 وصل، 4 تقديم الخدمة، 5 التقرير جاهز */
const TICK_MS = 100;
const STAGE_HOLD_MS = 3500;

/**
 * محاكاة رحلة الممارس: يبدأ "في الطريق"، يتحرك على المسار خلال DRIVE_MS،
 * ثم ينتقل تلقائياً إلى "وصل" ← "جارٍ تقديم الخدمة" ← "التقرير جاهز".
 */
export function useTrackingSim() {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(2);
  const [running, setRunning] = useState(true);
  const holdRef = useRef(0);

  useEffect(() => {
    if (!running || stage >= 5) return;
    const id = setInterval(() => {
      if (stage === 2) {
        setProgress((p) => {
          const next = Math.min(1, p + TICK_MS / TRACKING.DRIVE_MS);
          if (next >= 1) {
            holdRef.current = 0;
            setStage(3);
          }
          return next;
        });
      } else {
        holdRef.current += TICK_MS;
        if (holdRef.current >= STAGE_HOLD_MS) {
          holdRef.current = 0;
          setStage((s) => Math.min(5, s + 1));
        }
      }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [running, stage]);

  const restart = useCallback(() => {
    holdRef.current = 0;
    setProgress(0);
    setStage(2);
    setRunning(true);
  }, []);

  const remainingSec = Math.round(TRACKING.TOTAL_MIN * 60 * (1 - progress));
  const remainingKm = Math.max(0, TRACKING.TOTAL_KM * (1 - progress));

  return { progress, stage, running, setRunning, restart, remainingSec, remainingKm };
}
