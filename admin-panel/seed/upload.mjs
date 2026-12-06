// يضيف مديراً للوحة: node seed/upload.mjs --admin-uid=UID   (رفع البيانات: node seed/upload-app.mjs)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PROJECT = 'wateen-app-iq';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const here = path.dirname(new URL(import.meta.url).pathname);
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config/configstore/firebase-tools.json'), 'utf8'));
const token = cfg.tokens?.access_token;
if (!token || (cfg.tokens.expires_at && cfg.tokens.expires_at < Date.now())) {
  console.error('رمز الدخول منتهي؛ شغّل أي أمر Firebase لتحديثه ثم أعد المحاولة.');
  process.exit(1);
}

const toValue = (v) => {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toValue) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toValue(x)])) } };
};

async function put(docPath, obj) {
  const res = await fetch(`${BASE}/${docPath}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json',
               'x-goog-user-project': PROJECT },
    body: JSON.stringify({ fields: toValue(obj).mapValue.fields }),
  });
  if (!res.ok) throw new Error(`${docPath}: ${res.status} ${await res.text()}`);
}

const adminUid = process.argv.find((a) => a.startsWith('--admin-uid='))?.split('=')[1];
if (adminUid) {
  await put(`admins/${adminUid}`, { role: 'admin', addedAt: new Date().toISOString() });
  console.log('أُضيف المدير:', adminUid);
} else {
  console.error('حدّد --admin-uid=UID. لرفع بيانات التطبيق استخدم: node seed/upload-app.mjs');
  process.exit(1);
}
