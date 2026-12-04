// يصدر هوية مجهولة موقّعة للجهاز
import { guard, postSession, preflight } from '@/server/handlers';

export const OPTIONS = preflight;
export const POST = () => guard(postSession);
