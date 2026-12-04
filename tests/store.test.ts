/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createClient } from '@libsql/client';
import { LibsqlStore, MemoryStore, type BookingRow, type Store } from '../server/store';

const row = (id: string, over: Partial<BookingRow> = {}): BookingRow => ({
  id, userId: 'u1', itemIds: ['lab-cbc'], itemNames: ['CBC'], visitDate: '2026-12-05', visitHour: 9, express: false,
  timeLabel: '9 ص', city: 'الرياض', district: 'النرجس', street: 'ش', addressType: 'home', accessNote: null, lat: null, lng: null,
  patientName: 'علي الشهري', patientPhone: '0551234567', patientAge: 30, patientGender: 'm', nationalId: null, medicalNotes: null,
  sameGender: false, paymentMethod: 'cash', coupon: null, subtotal: 10, collectionFee: 0, expressFee: 0, discount: 0, vat: 1.5,
  total: 11.5, fastingHours: 0, status: 'confirmed', paymentStatus: 'pay_on_visit', providerInvoiceId: null, paymentUrl: null,
  paidAt: null, createdAt: '2026-12-04T05:00:00.000Z', ...over,
});

// المخزنان يجب أن يتصرفا بالطريقة نفسها
for (const [name, make] of [
  ['memory', () => new MemoryStore()],
  ['libsql', () => new LibsqlStore(createClient({ url: ':memory:' }))],
] as [string, () => Store][]) {
  test(`store: ${name}`, async () => {
    const s = make();
    assert.equal(await s.insertBooking(row('WT-000001-00001')), true);
    assert.equal(await s.insertBooking(row('WT-000001-00001')), false);
    await s.insertBooking(row('WT-000001-00002', { userId: 'u2', createdAt: '2026-12-04T06:00:00.000Z' }));
    await s.insertBooking(row('WT-000001-00003', { status: 'cancelled' }));
    assert.equal(await s.countSlot('الرياض', '2026-12-05', 9), 2);
    assert.deepEqual((await s.listByUser('u1', 10)).map((b) => b.id).sort(), ['WT-000001-00001', 'WT-000001-00003']);
    const up = await s.updateBooking('WT-000001-00001', { providerInvoiceId: 'inv_9', paymentStatus: 'paid' });
    assert.equal(up?.paymentStatus, 'paid');
    assert.equal((await s.findByInvoice('inv_9'))?.id, 'WT-000001-00001');
    assert.equal((await s.getBooking('WT-000001-00001'))?.patientName, 'علي الشهري');
    assert.equal(await s.updateBooking('nope', { status: 'cancelled' }), null);
    await s.insertCallback({ userId: 'u1', name: 'سارة', phone: '0551234567', preferred: 'now', topic: null });
  });
}
