// تخزين طلبات الخدمة والمستخدمين وطلبات الانضمام ورموز التحقق ورسائل التواصل.
// الإنتاج: Turso/libSQL عبر HTTP (يعمل داخل Cloudflare Workers في EAS Hosting).
// التطوير والاختبارات: ذاكرة مؤقتة تُمسح عند إعادة التشغيل.
import { createClient, type Client } from '@libsql/client/web';
import type { ApplicationStatus, OrderStatus, ServiceId } from '../data/nabd';

export interface OrderRow {
  id: string;
  /** معرّف الجهاز المجهول الذي أنشأ الطلب */
  deviceId: string;
  /** 9647XXXXXXXXX */
  phone: string;
  phoneVerified: boolean;
  service: ServiceId;
  items: string[];
  patientName: string;
  lat: number | null;
  lng: number | null;
  area: string;
  addressDesc: string;
  notes: string | null;
  preferredGender: 'any' | 'm' | 'f';
  status: OrderStatus;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserRow {
  phone: string;
  name: string | null;
  verified: boolean;
  ordersCount: number;
  firstSeen: string;
  lastSeen: string;
}

export interface ApplicationRow {
  id: string;
  deviceId: string;
  fullName: string;
  gender: 'm' | 'f';
  birthYear: number;
  phone: string;
  email: string | null;
  governorate: string;
  area: string;
  specialty: string;
  degree: string;
  institution: string;
  graduationYear: number;
  licenseNo: string;
  experienceYears: number;
  workplace: string | null;
  availability: string[];
  hasTransport: boolean;
  cvUrl: string | null;
  about: string | null;
  status: ApplicationStatus;
  adminNote: string | null;
  createdAt: string;
}

export interface MessageRow {
  id: string;
  deviceId: string;
  name: string;
  phone: string;
  message: string;
  createdAt: string;
}

export interface OtpRow {
  phone: string;
  codeHash: string;
  expiresAt: string;
  attempts: number;
  /** عدد مرات الإرسال في النافذة الحالية وبدايتها */
  sends: number;
  windowStart: string;
}

export type OrderPatch = Partial<Pick<OrderRow, 'status' | 'adminNote'>>;
export type ApplicationPatch = Partial<Pick<ApplicationRow, 'status' | 'adminNote'>>;

export interface Store {
  insertOrder(row: OrderRow): Promise<boolean>;
  getOrder(id: string): Promise<OrderRow | null>;
  updateOrder(id: string, patch: OrderPatch, now: string): Promise<OrderRow | null>;
  listOrdersByDevice(deviceId: string, limit: number): Promise<OrderRow[]>;
  listOrdersByPhone(phone: string, limit: number): Promise<OrderRow[]>;
  listOrders(limit: number): Promise<OrderRow[]>;
  countOrdersSince(key: { deviceId?: string; phone?: string }, sinceIso: string): Promise<number>;

  upsertUser(u: { phone: string; name?: string | null; verified?: boolean; addOrder?: boolean }, now: string): Promise<void>;
  listUsers(limit: number): Promise<UserRow[]>;

  getOtp(phone: string): Promise<OtpRow | null>;
  putOtp(row: OtpRow): Promise<void>;
  deleteOtp(phone: string): Promise<void>;

  insertApplication(row: ApplicationRow): Promise<void>;
  updateApplication(id: string, patch: ApplicationPatch): Promise<ApplicationRow | null>;
  listApplications(limit: number): Promise<ApplicationRow[]>;
  countApplicationsSince(deviceId: string, sinceIso: string): Promise<number>;

  insertMessage(row: MessageRow): Promise<void>;
  listMessages(limit: number): Promise<MessageRow[]>;
  countMessagesSince(deviceId: string, sinceIso: string): Promise<number>;

  /** حذف كل بيانات صاحب رقم (حق الحذف في سياسة الخصوصية): الطلبات والملف وطلبات الانضمام والرسائل والرموز */
  deleteUserData(phone: string): Promise<{ orders: number; applications: number; messages: number }>;
}

const byNewest = <T extends { createdAt: string }>(a: T, b: T) => (a.createdAt < b.createdAt ? 1 : -1);

export class MemoryStore implements Store {
  orders = new Map<string, OrderRow>();
  users = new Map<string, UserRow>();
  otps = new Map<string, OtpRow>();
  applications = new Map<string, ApplicationRow>();
  messages: MessageRow[] = [];

  async insertOrder(row: OrderRow) {
    if (this.orders.has(row.id)) return false;
    this.orders.set(row.id, structuredClone(row));
    return true;
  }
  async getOrder(id: string) {
    const o = this.orders.get(id);
    return o ? structuredClone(o) : null;
  }
  async updateOrder(id: string, patch: OrderPatch, now: string) {
    const o = this.orders.get(id);
    if (!o) return null;
    const next = { ...o, ...patch, updatedAt: now };
    this.orders.set(id, next);
    return structuredClone(next);
  }
  async listOrdersByDevice(deviceId: string, limit: number) {
    return [...this.orders.values()].filter((o) => o.deviceId === deviceId).sort(byNewest).slice(0, limit).map((o) => structuredClone(o));
  }
  async listOrdersByPhone(phone: string, limit: number) {
    return [...this.orders.values()].filter((o) => o.phone === phone).sort(byNewest).slice(0, limit).map((o) => structuredClone(o));
  }
  async listOrders(limit: number) {
    return [...this.orders.values()].sort(byNewest).slice(0, limit).map((o) => structuredClone(o));
  }
  async countOrdersSince(key: { deviceId?: string; phone?: string }, sinceIso: string) {
    return [...this.orders.values()].filter(
      (o) => o.createdAt >= sinceIso && ((key.deviceId && o.deviceId === key.deviceId) || (key.phone && o.phone === key.phone)),
    ).length;
  }

  async upsertUser(u: { phone: string; name?: string | null; verified?: boolean; addOrder?: boolean }, now: string) {
    const cur = this.users.get(u.phone);
    this.users.set(u.phone, {
      phone: u.phone,
      name: u.name ?? cur?.name ?? null,
      verified: Boolean(cur?.verified || u.verified),
      ordersCount: (cur?.ordersCount ?? 0) + (u.addOrder ? 1 : 0),
      firstSeen: cur?.firstSeen ?? now,
      lastSeen: now,
    });
  }
  async listUsers(limit: number) {
    return [...this.users.values()].sort((a, b) => (a.lastSeen < b.lastSeen ? 1 : -1)).slice(0, limit);
  }

  async getOtp(phone: string) {
    const o = this.otps.get(phone);
    return o ? { ...o } : null;
  }
  async putOtp(row: OtpRow) {
    this.otps.set(row.phone, { ...row });
  }
  async deleteOtp(phone: string) {
    this.otps.delete(phone);
  }

  async insertApplication(row: ApplicationRow) {
    this.applications.set(row.id, structuredClone(row));
  }
  async updateApplication(id: string, patch: ApplicationPatch) {
    const a = this.applications.get(id);
    if (!a) return null;
    const next = { ...a, ...patch };
    this.applications.set(id, next);
    return structuredClone(next);
  }
  async listApplications(limit: number) {
    return [...this.applications.values()].sort(byNewest).slice(0, limit);
  }
  async countApplicationsSince(deviceId: string, sinceIso: string) {
    return [...this.applications.values()].filter((a) => a.deviceId === deviceId && a.createdAt >= sinceIso).length;
  }

  async insertMessage(row: MessageRow) {
    this.messages.push({ ...row });
  }
  async listMessages(limit: number) {
    return [...this.messages].sort(byNewest).slice(0, limit);
  }
  async countMessagesSince(deviceId: string, sinceIso: string) {
    return this.messages.filter((m) => m.deviceId === deviceId && m.createdAt >= sinceIso).length;
  }

  async deleteUserData(phone: string) {
    let orders = 0;
    let applications = 0;
    for (const [id, o] of this.orders) if (o.phone === phone) (this.orders.delete(id), orders++);
    for (const [id, a] of this.applications) if (a.phone === phone) (this.applications.delete(id), applications++);
    const before = this.messages.length;
    this.messages = this.messages.filter((m) => m.phone !== phone);
    this.users.delete(phone);
    this.otps.delete(phone);
    return { orders, applications, messages: before - this.messages.length };
  }
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    device_id TEXT NOT NULL,
    phone TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    data TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS orders_device_idx ON orders (device_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS orders_phone_idx ON orders (phone, created_at)`,
  `CREATE INDEX IF NOT EXISTS orders_created_idx ON orders (created_at)`,
  `CREATE TABLE IF NOT EXISTS users (
    phone TEXT PRIMARY KEY,
    last_seen TEXT NOT NULL,
    data TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS otp_codes (
    phone TEXT PRIMARY KEY,
    data TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    device_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    data TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS applications_device_idx ON applications (device_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    device_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    data TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS messages_device_idx ON messages (device_id, created_at)`,
];

type Row = Record<string, unknown>;
const parse = <T>(r: Row | undefined): T | null => (r ? (JSON.parse(String(r.data)) as T) : null);

export class LibsqlStore implements Store {
  private ready: Promise<unknown> | null = null;
  constructor(private db: Client) {}

  private init() {
    this.ready ??= this.db.batch(SCHEMA, 'write');
    return this.ready;
  }
  private async all<T>(sql: string, args: (string | number | null)[]) {
    await this.init();
    const rs = await this.db.execute({ sql, args });
    return rs.rows.map((r) => parse<T>(r as Row)!);
  }
  private async count(sql: string, args: (string | number)[]) {
    await this.init();
    const rs = await this.db.execute({ sql, args });
    return Number(rs.rows[0]?.n ?? 0);
  }

  async insertOrder(row: OrderRow) {
    await this.init();
    try {
      await this.db.execute({
        sql: 'INSERT INTO orders (id, device_id, phone, status, created_at, data) VALUES (?, ?, ?, ?, ?, ?)',
        args: [row.id, row.deviceId, row.phone, row.status, row.createdAt, JSON.stringify(row)],
      });
      return true;
    } catch (e) {
      if (/UNIQUE|constraint/i.test(String(e))) return false;
      throw e;
    }
  }
  async getOrder(id: string) {
    return (await this.all<OrderRow>('SELECT data FROM orders WHERE id = ?', [id]))[0] ?? null;
  }
  async updateOrder(id: string, patch: OrderPatch, now: string) {
    const o = await this.getOrder(id);
    if (!o) return null;
    const next = { ...o, ...patch, updatedAt: now };
    await this.db.execute({ sql: 'UPDATE orders SET status = ?, data = ? WHERE id = ?', args: [next.status, JSON.stringify(next), id] });
    return next;
  }
  listOrdersByDevice(deviceId: string, limit: number) {
    return this.all<OrderRow>('SELECT data FROM orders WHERE device_id = ? ORDER BY created_at DESC LIMIT ?', [deviceId, limit]);
  }
  listOrdersByPhone(phone: string, limit: number) {
    return this.all<OrderRow>('SELECT data FROM orders WHERE phone = ? ORDER BY created_at DESC LIMIT ?', [phone, limit]);
  }
  listOrders(limit: number) {
    return this.all<OrderRow>('SELECT data FROM orders ORDER BY created_at DESC LIMIT ?', [limit]);
  }
  countOrdersSince(key: { deviceId?: string; phone?: string }, sinceIso: string) {
    return this.count('SELECT COUNT(*) AS n FROM orders WHERE created_at >= ? AND (device_id = ? OR phone = ?)', [
      sinceIso,
      key.deviceId ?? '-',
      key.phone ?? '-',
    ]);
  }

  async upsertUser(u: { phone: string; name?: string | null; verified?: boolean; addOrder?: boolean }, now: string) {
    const cur = (await this.all<UserRow>('SELECT data FROM users WHERE phone = ?', [u.phone]))[0];
    const next: UserRow = {
      phone: u.phone,
      name: u.name ?? cur?.name ?? null,
      verified: Boolean(cur?.verified || u.verified),
      ordersCount: (cur?.ordersCount ?? 0) + (u.addOrder ? 1 : 0),
      firstSeen: cur?.firstSeen ?? now,
      lastSeen: now,
    };
    await this.db.execute({
      sql: 'INSERT OR REPLACE INTO users (phone, last_seen, data) VALUES (?, ?, ?)',
      args: [u.phone, now, JSON.stringify(next)],
    });
  }
  listUsers(limit: number) {
    return this.all<UserRow>('SELECT data FROM users ORDER BY last_seen DESC LIMIT ?', [limit]);
  }

  async getOtp(phone: string) {
    return (await this.all<OtpRow>('SELECT data FROM otp_codes WHERE phone = ?', [phone]))[0] ?? null;
  }
  async putOtp(row: OtpRow) {
    await this.init();
    await this.db.execute({ sql: 'INSERT OR REPLACE INTO otp_codes (phone, data) VALUES (?, ?)', args: [row.phone, JSON.stringify(row)] });
  }
  async deleteOtp(phone: string) {
    await this.init();
    await this.db.execute({ sql: 'DELETE FROM otp_codes WHERE phone = ?', args: [phone] });
  }

  async insertApplication(row: ApplicationRow) {
    await this.init();
    await this.db.execute({
      sql: 'INSERT INTO applications (id, device_id, created_at, data) VALUES (?, ?, ?, ?)',
      args: [row.id, row.deviceId, row.createdAt, JSON.stringify(row)],
    });
  }
  async updateApplication(id: string, patch: ApplicationPatch) {
    const a = (await this.all<ApplicationRow>('SELECT data FROM applications WHERE id = ?', [id]))[0];
    if (!a) return null;
    const next = { ...a, ...patch };
    await this.db.execute({ sql: 'UPDATE applications SET data = ? WHERE id = ?', args: [JSON.stringify(next), id] });
    return next;
  }
  listApplications(limit: number) {
    return this.all<ApplicationRow>('SELECT data FROM applications ORDER BY created_at DESC LIMIT ?', [limit]);
  }
  countApplicationsSince(deviceId: string, sinceIso: string) {
    return this.count('SELECT COUNT(*) AS n FROM applications WHERE device_id = ? AND created_at >= ?', [deviceId, sinceIso]);
  }

  async insertMessage(row: MessageRow) {
    await this.init();
    await this.db.execute({
      sql: 'INSERT INTO messages (id, device_id, created_at, data) VALUES (?, ?, ?, ?)',
      args: [row.id, row.deviceId, row.createdAt, JSON.stringify(row)],
    });
  }
  listMessages(limit: number) {
    return this.all<MessageRow>('SELECT data FROM messages ORDER BY created_at DESC LIMIT ?', [limit]);
  }
  countMessagesSince(deviceId: string, sinceIso: string) {
    return this.count('SELECT COUNT(*) AS n FROM messages WHERE device_id = ? AND created_at >= ?', [deviceId, sinceIso]);
  }

  async deleteUserData(phone: string) {
    await this.init();
    const rs = await this.db.batch(
      [
        { sql: 'DELETE FROM orders WHERE phone = ?', args: [phone] },
        { sql: "DELETE FROM applications WHERE json_extract(data, '$.phone') = ?", args: [phone] },
        { sql: "DELETE FROM messages WHERE json_extract(data, '$.phone') = ?", args: [phone] },
        { sql: 'DELETE FROM users WHERE phone = ?', args: [phone] },
        { sql: 'DELETE FROM otp_codes WHERE phone = ?', args: [phone] },
      ],
      'write',
    );
    return { orders: rs[0].rowsAffected, applications: rs[1].rowsAffected, messages: rs[2].rowsAffected };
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
    console.warn('[nabd] TURSO_DATABASE_URL غير مضبوط: البيانات في الذاكرة فقط (للتطوير)');
    shared = new MemoryStore();
  }
  return shared;
}
