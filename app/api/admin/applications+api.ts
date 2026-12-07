// لوحة الإدارة: تحديث حالة طلب انضمام
import { adminUpdateApplication, defaultDeps, guard, preflight } from '@/server/handlers';

export const OPTIONS = preflight;
export const POST = (req: Request) => guard(() => adminUpdateApplication(req, defaultDeps()));
