// رسالة من صفحة تواصل معنا
import { createMessage, defaultDeps, guard, preflight } from '@/server/handlers';

export const OPTIONS = preflight;
export const POST = (req: Request) => guard(() => createMessage(req, defaultDeps()));
