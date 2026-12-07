// طلب الانضمام إلى فريق نبض+ الطبي
import { createApplication, defaultDeps, guard, preflight } from '@/server/handlers';

export const OPTIONS = preflight;
export const POST = (req: Request) => guard(() => createApplication(req, defaultDeps()));
