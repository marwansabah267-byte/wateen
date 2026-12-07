// لوحة الإدارة: تحديث حالة طلب وملاحظاته
import { adminUpdateOrder, defaultDeps, guard, preflight } from '@/server/handlers';

export const OPTIONS = preflight;
export const POST = (req: Request) => guard(() => adminUpdateOrder(req, defaultDeps()));
