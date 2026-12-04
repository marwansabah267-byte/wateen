// هوية مجهولة لكل جهاز: الخادم يصدر رمزاً موقّعاً (HMAC-SHA256) يحمل معرّف المستخدم.
// لا قاعدة بيانات للجلسات: التحقق بالتوقيع وحده. Web Crypto يعمل في Node وفي Cloudflare Workers.

const enc = new TextEncoder();
const keys = new Map<string, Promise<CryptoKey>>();

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === 'production') throw new Error('SESSION_SECRET must be set (32+ chars)');
  return 'dev-only-session-secret-change-me-0000';
}

function key(s: string) {
  let k = keys.get(s);
  if (!k) {
    k = crypto.subtle.importKey('raw', enc.encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    keys.set(s, k);
  }
  return k;
}

const b64url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

async function sign(payload: string) {
  return b64url(await crypto.subtle.sign('HMAC', await key(secret()), enc.encode(payload)));
}

function constantTimeEqual(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

const USER_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export async function issueSession(): Promise<{ userId: string; token: string }> {
  const userId = crypto.randomUUID();
  const payload = `v1.${userId}`;
  return { userId, token: `${payload}.${await sign(payload)}` };
}

/** يعيد معرّف المستخدم من ترويسة Authorization، أو null إن كان الرمز غائباً أو مزوّراً */
export async function userFromRequest(req: Request): Promise<string | null> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1' || !USER_RE.test(parts[1])) return null;
  const expected = await sign(`v1.${parts[1]}`);
  return constantTimeEqual(parts[2], expected) ? parts[1] : null;
}
