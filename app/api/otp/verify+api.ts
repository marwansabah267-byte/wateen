// التحقق من الرمز وإصدار جلسة مرتبطة بالهاتف
import { defaultDeps, guard, preflight, verifyOtp } from '@/server/handlers';

export const OPTIONS = preflight;
export const POST = (req: Request) => guard(() => verifyOtp(req, defaultDeps()));
