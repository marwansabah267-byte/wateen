// طلب اتصال من فريق الرعاية
import { defaultDeps, guard, preflight, requestCallback } from '@/server/handlers';

export const OPTIONS = preflight;
export const POST = (req: Request) => guard(() => requestCallback(req, defaultDeps()));
