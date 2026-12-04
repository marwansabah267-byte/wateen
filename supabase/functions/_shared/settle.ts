import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { fetchInvoice, toHalalas } from './moyasar.ts';

/**
 * يعيد جلب الفاتورة من Moyasar مباشرة (لا نثق بمحتوى الطلب الوارد) ويحدّث الحجز.
 * يُستدعى من verify-payment ومن moyasar-webhook.
 */
export async function settleBooking(db: SupabaseClient, bookingId: string) {
  const { data: b, error } = await db.from('bookings').select('*').eq('id', bookingId).single();
  if (error || !b) return null;
  if (b.payment_status === 'paid' || !b.provider_invoice_id) return b;

  const inv = await fetchInvoice(b.provider_invoice_id);
  const amountOk = inv.amount === toHalalas(Number(b.total)) && inv.currency === 'SAR';
  if (inv.status === 'paid' && amountOk) {
    const { data } = await db
      .from('bookings')
      .update({ payment_status: 'paid', status: 'confirmed', paid_at: new Date().toISOString() })
      .eq('id', bookingId)
      .select()
      .single();
    return data;
  }
  if (inv.status === 'failed' || inv.status === 'expired') {
    const { data } = await db.from('bookings').update({ payment_status: 'failed', status: 'cancelled' }).eq('id', bookingId).select().single();
    return data;
  }
  return b;
}
