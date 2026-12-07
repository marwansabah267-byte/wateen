// إرسال رمز التحقق عبر واتساب
import { defaultDeps, guard, preflight, sendOtp } from '@/server/handlers';

export const OPTIONS = preflight;
export const POST = (req: Request) => guard(() => sendOtp(req, defaultDeps()));
