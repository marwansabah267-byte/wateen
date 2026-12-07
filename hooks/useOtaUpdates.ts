import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import * as Updates from 'expo-updates';
import { shouldCheck } from '@/utils/updatePolicy';

/** التحديثات الهوائية تعمل فقط في نسخ الإصدار (ليست Expo Go ولا وضع التطوير ولا الويب) */
export const otaEnabled = Platform.OS !== 'web' && !__DEV__ && Updates.isEnabled;

/**
 * استقبال التحديثات الهوائية (EAS Update) بأمان:
 * - expo-updates يفحص تلقائياً عند كل تشغيل (checkAutomatically: ON_LOAD) ويطبّق المنزَّل في التشغيل التالي.
 * - هنا نضيف فحصاً عند عودة التطبيق للواجهة (بحد أدنى 30 دقيقة) وننزّل التحديث في الخلفية.
 * - لا نعيد التشغيل تلقائياً أبداً: المستخدم يختار «إعادة التشغيل» أو يُطبَّق عند الفتح التالي.
 * - أي فشل (انقطاع إنترنت، خادم، تنزيل ناقص) يُتجاهل ويبقى التطبيق على النسخة الحالية.
 * - إن تعطّل تحديث عند الإقلاع يعود expo-updates تلقائياً للنسخة السابقة أو المضمّنة (isEmergencyLaunch).
 */
export function useOtaUpdates() {
  const { isUpdatePending, isChecking, isDownloading, isStartupProcedureRunning } = Updates.useUpdates();
  const lastCheck = useRef<number | null>(null);
  const running = useRef(false);
  const [restarting, setRestarting] = useState(false);

  const check = useCallback(async () => {
    if (!otaEnabled || running.current) return;
    const busy = isChecking || isDownloading || isStartupProcedureRunning;
    if (!shouldCheck({ lastCheck: lastCheck.current, now: Date.now(), busy, pending: isUpdatePending })) return;
    running.current = true;
    lastCheck.current = Date.now();
    try {
      const res = await Updates.checkForUpdateAsync();
      if (res.isAvailable) await Updates.fetchUpdateAsync();
    } catch {
      // بلا إنترنت أو خطأ خادم: نكمل على النسخة الحالية ونعيد المحاولة لاحقاً
    } finally {
      running.current = false;
    }
  }, [isChecking, isDownloading, isStartupProcedureRunning, isUpdatePending]);

  useEffect(() => {
    if (!otaEnabled) return;
    // الفحص الأول عند الإقلاع يقوم به expo-updates نفسه؛ نبدأ العدّ من الآن
    lastCheck.current ??= Date.now();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void check();
    });
    return () => sub.remove();
  }, [check]);

  const restart = useCallback(async () => {
    if (!otaEnabled || restarting) return;
    setRestarting(true);
    try {
      await Updates.reloadAsync();
    } catch {
      // إن تعذّرت إعادة التحميل يُطبَّق التحديث عند الفتح التالي
      setRestarting(false);
    }
  }, [restarting]);

  return { pending: otaEnabled && isUpdatePending, restart, restarting };
}
