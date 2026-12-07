// لوحة الإدارة: حذف بيانات مستخدم بطلبه
import { adminUserAction, defaultDeps, guard, preflight } from '@/server/handlers';

export const OPTIONS = preflight;
export const POST = (req: Request) => guard(() => adminUserAction(req, defaultDeps()));
