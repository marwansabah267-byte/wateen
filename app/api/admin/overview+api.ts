// لوحة الإدارة: كل البيانات (للمدير فقط)
import { adminOverview, defaultDeps, guard, preflight } from '@/server/handlers';

export const OPTIONS = preflight;
export const GET = (req: Request) => guard(() => adminOverview(req, defaultDeps()));
