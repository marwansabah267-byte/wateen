// هل التحقق برمز واتساب مفعّل
import { defaultDeps, getConfig, guard, preflight } from '@/server/handlers';

export const OPTIONS = preflight;
export const GET = () => guard(() => getConfig(defaultDeps()));
