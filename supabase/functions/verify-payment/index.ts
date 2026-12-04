// يتحقق التطبيق من حالة الدفع بعد العودة من صفحة Moyasar.
import { admin, corsHeaders, json, requireUser, toRecord } from '../_shared/http.ts';
import { settleBooking } from '../_shared/settle.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const userId = await requireUser(req);
  if (!userId) return json({ error: 'unauthorized' }, 401);

  const { bookingId } = (await req.json().catch(() => ({}))) as { bookingId?: string };
  if (typeof bookingId !== 'string' || !/^WT-\d{6}-\d{5}$/.test(bookingId)) return json({ error: 'bad_request' }, 400);

  const db = admin();
  const { data: owner } = await db.from('bookings').select('user_id').eq('id', bookingId).single();
  if (!owner || owner.user_id !== userId) return json({ error: 'not_found' }, 404);

  try {
    const row = await settleBooking(db, bookingId);
    return row ? json({ booking: toRecord(row) }) : json({ error: 'not_found' }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: 'payment', message: 'تعذّر التحقق من الدفع الآن' }, 502);
  }
});
