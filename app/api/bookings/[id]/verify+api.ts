// يتحقق التطبيق من حالة الدفع بعد العودة من صفحة Moyasar
import { defaultDeps, guard, preflight, verifyPayment } from '@/server/handlers';

export const OPTIONS = preflight;
export const POST = (req: Request, { id }: { id: string }) => guard(() => verifyPayment(req, defaultDeps(), id));
