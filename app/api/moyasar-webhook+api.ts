// إشعارات Moyasar (بدون جلسة مستخدم؛ تُصادق بالرمز السري ثم بإعادة جلب الفاتورة)
import { defaultDeps, guard, moyasarWebhook } from '@/server/handlers';

export const POST = (req: Request) => guard(() => moyasarWebhook(req, defaultDeps()));
