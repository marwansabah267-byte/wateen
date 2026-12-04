// GET: حجوزات المستخدم — POST: إنشاء حجز (تحقق + تسعير من الخادم + فاتورة Moyasar)
import { createBooking, defaultDeps, guard, listBookings, preflight } from '@/server/handlers';

export const OPTIONS = preflight;
export const GET = (req: Request) => guard(() => listBookings(req, defaultDeps()));
export const POST = (req: Request) => guard(() => createBooking(req, defaultDeps()));
