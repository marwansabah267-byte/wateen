// قواعد التحديث الهوائي (منطق خالص قابل للاختبار دون جهاز).

/** أقل فاصل بين فحصين للتحديث عند عودة التطبيق للواجهة */
export const UPDATE_CHECK_INTERVAL_MS = 30 * 60_000;

/** مسارات لا نقترح فيها إعادة التشغيل: الحجز والدفع (عملية جارية قد تضيع) */
const BUSY_ROUTES = [/^\/booking(\/|$)/, /^\/payment-result(\/|$)/];

export function isBusyRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return BUSY_ROUTES.some((re) => re.test(pathname));
}

/** هل حان وقت فحص جديد؟ (لا فحص أثناء فحص أو تنزيل جارٍ) */
export function shouldCheck(opts: { lastCheck: number | null; now: number; busy: boolean; pending: boolean }): boolean {
  if (opts.busy || opts.pending) return false;
  return opts.lastCheck === null || opts.now - opts.lastCheck >= UPDATE_CHECK_INTERVAL_MS;
}

/** هل نعرض شريط «تحديث جاهز»؟ */
export function shouldPromptRestart(opts: { pending: boolean; dismissed: boolean; pathname: string | null | undefined }): boolean {
  return opts.pending && !opts.dismissed && !isBusyRoute(opts.pathname);
}
