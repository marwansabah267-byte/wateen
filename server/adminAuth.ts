// التحقق من مدير لوحة الإدارة: رمز Firebase ID (RS256) + وجود مستند admins/{uid} في Firestore.
// يعمل بـ Web Crypto وحده (Cloudflare Workers وNode) دون حساب خدمة.

const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

export interface AdminDeps {
  projectId: string;
  fetch: typeof fetch;
  now: () => number;
}

interface Jwk extends JsonWebKey {
  kid: string;
}

let keyCache: { at: number; keys: Map<string, Promise<CryptoKey>> } | null = null;
const adminCache = new Map<string, number>();
const KEYS_TTL = 60 * 60_000;
const ADMIN_TTL = 5 * 60_000;

/** لاختبارات الوحدة فقط */
export function resetAdminCaches() {
  keyCache = null;
  adminCache.clear();
}

const b64urlToBytes = (s: string) => {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const decodeJson = (s: string) => JSON.parse(new TextDecoder().decode(b64urlToBytes(s))) as Record<string, unknown>;

async function publicKey(kid: string, d: AdminDeps): Promise<CryptoKey | null> {
  if (!keyCache || d.now() - keyCache.at > KEYS_TTL || !keyCache.keys.has(kid)) {
    const res = await d.fetch(JWKS_URL);
    if (!res.ok) throw new Error(`jwks ${res.status}`);
    const { keys } = (await res.json()) as { keys: Jwk[] };
    keyCache = {
      at: d.now(),
      keys: new Map(
        keys.map((k) => [k.kid, crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])]),
      ),
    };
  }
  return (await keyCache.keys.get(kid)) ?? null;
}

/** يعيد uid إن كان الرمز صالحاً وموقّعاً من Firebase لهذا المشروع */
export async function verifyFirebaseToken(token: string, d: AdminDeps): Promise<string | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  let header: Record<string, unknown>;
  let claims: Record<string, unknown>;
  try {
    header = decodeJson(parts[0]);
    claims = decodeJson(parts[1]);
  } catch {
    return null;
  }
  if (header.alg !== 'RS256' || typeof header.kid !== 'string') return null;
  const key = await publicKey(header.kid, d);
  if (!key) return null;
  const ok = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    b64urlToBytes(parts[2]),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
  );
  if (!ok) return null;
  const nowS = Math.floor(d.now() / 1000);
  if (claims.aud !== d.projectId || claims.iss !== `https://securetoken.google.com/${d.projectId}`) return null;
  if (typeof claims.exp !== 'number' || claims.exp < nowS) return null;
  if (typeof claims.iat !== 'number' || claims.iat > nowS + 300) return null;
  if (typeof claims.sub !== 'string' || !claims.sub) return null;
  return claims.sub;
}

/** يتحقق أن صاحب الرمز مدير: قواعد Firestore تسمح للمستخدم بقراءة admins/{uid} الخاص به فقط */
export async function isAdmin(uid: string, token: string, d: AdminDeps): Promise<boolean> {
  const cached = adminCache.get(uid);
  if (cached && d.now() - cached < ADMIN_TTL) return true;
  const url = `https://firestore.googleapis.com/v1/projects/${d.projectId}/databases/(default)/documents/admins/${encodeURIComponent(uid)}`;
  const res = await d.fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (res.ok) {
    adminCache.set(uid, d.now());
    return true;
  }
  return false;
}

/** uid المدير من ترويسة Authorization، أو null */
export async function adminFromRequest(req: Request, d: AdminDeps): Promise<string | null> {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!token) return null;
  const uid = await verifyFirebaseToken(token, d);
  if (!uid) return null;
  return (await isAdmin(uid, token, d)) ? uid : null;
}
