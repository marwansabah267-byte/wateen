// GET: طلبات المستخدم — POST: طلب خدمة جديد
import { createOrder, defaultDeps, guard, listOrders, preflight } from '@/server/handlers';

export const OPTIONS = preflight;
export const GET = (req: Request) => guard(() => listOrders(req, defaultDeps()));
export const POST = (req: Request) => guard(() => createOrder(req, defaultDeps()));
