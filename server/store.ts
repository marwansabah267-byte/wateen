// تخزين الحجوزات وطلبات الاتصال.
// الإنتاج: Turso/libSQL عبر HTTP (يعمل داخل Cloudflare Workers في EAS Hosting).
// التطوير والاختبارات: ذاكرة مؤقتة تُمسح عند إعادة التشغيل.
import { createClient, type Client } from '@libsql/client/web';

export type BookingStatus = 'pending_payment' | 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'unpaid' | 'paid' | 'failed' | 'pay_on_visit';

export interface BookingRow {
  id: string;
  userId: string;
  itemIds: string[];
  itemNames: string[];
  visitDate: string;
  visitHour: number | null;
  express: boolean;
  timeLabel: string;
  city: string;
  district: string;
  street: string;
  addressType: string;
  accessNote: string | null;
  lat: number | null;
  lng: number | null;
  patientName: string;
  patientPhone: string;
  patientAge: number;
  patientGender: 'm' | 'f';
  nationalId: string | null;
  medicalNotes: string | null;
  sameGender: boolean;
  paymentMethod: 'mada' | 'apple' | 'card' | 'cash';
  coupon: string | null;
  subtotal: number;
  collectionFee: number;
  expressFee: number;
  discount: number;
  vat: number;
  total: number;
  fastingHours: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  providerInvoiceId: string | null;
  paymentUrl: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface CallbackRow {
  userId: string;
  name: string;
  phone: string;
  preferred: 'now' | 'morning' | 'evening';
  topic: string | null;
}

export type BookingPatch = Partial<Pick<BookingRow, 'status' | 'paymentStatus' | 'providerInvoiceId' | 'paymentUrl' | 'paidAt'>>;

export interface Store {
  /** يعيد false إذا كان الرقم المرجعي مستخدماً */
  insertBooking(row: BookingRow): Promise<boolean>;
  getBooking(id: string): Promise<BookingRow | null>;
  updateBooking(id: string, patch: BookingPatch): Promise<BookingRow | null>;
  findByInvoice(invoiceId: string): Promise<BookingRow | null>;
  listByUser(userId: string, limit: number): Promise<BookingRow[]>;
  /** عدد الحجوزات غير الملغاة في نافذة مدينة/يوم/ساعة */
  countSlot(city: string, date: string, hour: number): Promise<number>;
  insertCallback(row: CallbackRow): Promise<void>;
  /** عدد طلبات الاتصال من المستخدم منذ وقت معيّن (للحد من الإساءة) */
  countCallbacksSince(userId: string, sinceIso: string): Promise<number>;
}

export class MemoryStore implements Store {
  bookings = new Map<string, BookingRow>();
  callbacks: (CallbackRow & { createdAt: string })[] = [];

  async insertBooking(row: BookingRow) {
    if (this.bookings.has(row.id)) return false;
    if (row.providerInvoiceId && (await this.findByInvoice(row.providerInvoiceId))) return false;
    this.bookings.set(row.id, structuredClone(row));
    return true;
  }
  async getBooking(id: string) {
    const b = this.bookings.get(id);
    return b ? structuredClone(b) : null;
  }
  async updateBooking(id: string, patch: BookingPatch) {
    const b = this.bookings.get(id);
    if (!b) return null;
    Object.assign(b, patch);
    return structuredClone(b);
  }
  async findByInvoice(invoiceId: string) {
    for (const b of this.bookings.values()) if (b.providerInvoiceId === invoiceId) return structuredClone(b);
    return null;
  }
  async listByUser(userId: string, limit: number) {
    return [...this.bookings.values()]
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit)
      .map((b) => structuredClone(b));
  }
  async countSlot(city: string, date: string, hour: number) {
    let n = 0;
    for (const b of this.bookings.values()) if (b.city === city && b.visitDate === date && b.visitHour === hour && b.status !== 'cancelled') n++;
    return n;
  }
  async countCallbacksSince(userId: string, sinceIso: string) {
    return this.callbacks.filter((c) => c.userId === userId && c.createdAt >= sinceIso).length;
  }
  async insertCallback(row: CallbackRow) {
    this.callbacks.push({ ...row, createdAt: new Date().toISOString() });
  }
}

// الأعمدة المفهرسة منفصلة، وبقية الحجز JSON في عمود data
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    city TEXT NOT NULL,
    visit_date TEXT NOT NULL,
    visit_hour INTEGER,
    status TEXT NOT NULL,
    provider_invoice_id TEXT UNIQUE,
    created_at TEXT NOT NULL,
    data TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS bookings_slot_idx ON bookings (city, visit_date, visit_hour, status)`,
  `CREATE INDEX IF NOT EXISTS bookings_user_idx ON bookings (user_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS callback_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    preferred TEXT NOT NULL,
    topic TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS callback_user_idx ON callback_requests (user_id, created_at)`,
];

export class LibsqlStore implements Store {
  private ready: Promise<unknown> | null = null;
  constructor(private db: Client) {}

  private init() {
    this.ready ??= this.db.batch(SCHEMA, 'write');
    return this.ready;
  }

  private parse(r: Record<string, unknown> | undefined): BookingRow | null {
    return r ? (JSON.parse(String(r.data)) as BookingRow) : null;
  }

  private write(row: BookingRow, verb: 'INSERT' | 'REPLACE') {
    return this.db.execute({
      sql: `${verb === 'INSERT' ? 'INSERT' : 'INSERT OR REPLACE'} INTO bookings (id, user_id, city, visit_date, visit_hour, status, provider_invoice_id, created_at, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [row.id, row.userId, row.city, row.visitDate, row.visitHour, row.status, row.providerInvoiceId, row.createdAt, JSON.stringify(row)],
    });
  }

  async insertBooking(row: BookingRow) {
    await this.init();
    try {
      await this.write(row, 'INSERT');
      return true;
    } catch (e) {
      if (/UNIQUE|constraint/i.test(String(e))) return false;
      throw e;
    }
  }
  async getBooking(id: string) {
    await this.init();
    const rs = await this.db.execute({ sql: 'SELECT data FROM bookings WHERE id = ?', args: [id] });
    return this.parse(rs.rows[0]);
  }
  async updateBooking(id: string, patch: BookingPatch) {
    const b = await this.getBooking(id);
    if (!b) return null;
    const next = { ...b, ...patch };
    await this.write(next, 'REPLACE');
    return next;
  }
  async findByInvoice(invoiceId: string) {
    await this.init();
    const rs = await this.db.execute({ sql: 'SELECT data FROM bookings WHERE provider_invoice_id = ?', args: [invoiceId] });
    return this.parse(rs.rows[0]);
  }
  async listByUser(userId: string, limit: number) {
    await this.init();
    const rs = await this.db.execute({
      sql: 'SELECT data FROM bookings WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
      args: [userId, limit],
    });
    return rs.rows.map((r) => this.parse(r)!);
  }
  async countSlot(city: string, date: string, hour: number) {
    await this.init();
    const rs = await this.db.execute({
      sql: "SELECT COUNT(*) AS n FROM bookings WHERE city = ? AND visit_date = ? AND visit_hour = ? AND status <> 'cancelled'",
      args: [city, date, hour],
    });
    return Number(rs.rows[0]?.n ?? 0);
  }
  async countCallbacksSince(userId: string, sinceIso: string) {
    await this.init();
    const rs = await this.db.execute({
      sql: 'SELECT COUNT(*) AS n FROM callback_requests WHERE user_id = ? AND created_at >= ?',
      args: [userId, sinceIso],
    });
    return Number(rs.rows[0]?.n ?? 0);
  }
  async insertCallback(row: CallbackRow) {
    await this.init();
    await this.db.execute({
      sql: 'INSERT INTO callback_requests (user_id, name, phone, preferred, topic, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      args: [row.userId, row.name, row.phone, row.preferred, row.topic, new Date().toISOString()],
    });
  }
}

let shared: Store | null = null;

/** المخزن المستخدم في مسارات API حسب متغيرات البيئة */
export function getStore(): Store {
  if (shared) return shared;
  const url = process.env.TURSO_DATABASE_URL;
  if (url) {
    shared = new LibsqlStore(createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN }));
  } else {
    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_MEMORY_STORE !== '1') {
      throw new Error('TURSO_DATABASE_URL is not set');
    }
    console.warn('[wateen] TURSO_DATABASE_URL غير مضبوط: الحجوزات في الذاكرة فقط (للتطوير)');
    shared = new MemoryStore();
  }
  return shared;
}
