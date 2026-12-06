// يرفع بيانات التطبيق الفعلية (seed/app-seed.json) إلى Firestore بنموذج التطبيق.
// يحافظ على ما أدخله المدير: أوقات العمل وبيانات التواصل غير الفارغة والنصوص والمظهر.
// الاستخدام: node seed/upload-app.mjs   (خذ نسخة احتياطية أولاً: node scripts/backup.mjs)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PROJECT = 'wateen-app-iq';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const here = path.dirname(new URL(import.meta.url).pathname);
const data = JSON.parse(fs.readFileSync(path.join(here, 'app-seed.json'), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config/configstore/firebase-tools.json'), 'utf8'));
const H = { Authorization: `Bearer ${cfg.tokens.access_token}`, 'Content-Type': 'application/json', 'x-goog-user-project': PROJECT };

const toValue = (v) => {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toValue) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, toValue(x)])) } };
};
const fromValue = (v) => {
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, fromValue(x)]));
  if ('arrayValue' in v) return (v.arrayValue.values ?? []).map(fromValue);
  if ('integerValue' in v) return Number(v.integerValue);
  return Object.values(v)[0];
};
const fields = (o) => toValue(o).mapValue.fields;

async function call(method, url, body) {
  const res = await fetch(url, { method, headers: H, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok && res.status !== 404) throw new Error(`${method} ${url}: ${res.status} ${await res.text()}`);
  return res.status === 404 ? null : res.json();
}
const put = (p, obj) => call('PATCH', `${BASE}/${p}`, { fields: fields(obj) });
const patch = (p, obj) =>
  call('PATCH', `${BASE}/${p}?${Object.keys(obj).map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&')}`, { fields: fields(obj) });
const list = async (c) => ((await call('GET', `${BASE}/${c}?pageSize=300`))?.documents ?? []).map((d) => ({ id: d.name.split('/').pop(), ...fromValue({ mapValue: d }) }));

const now = new Date().toISOString();

// الخدمات والتحاليل والتخصصات والأسئلة: المعرّف = معرّف التطبيق
for (const [col, rows] of [['services', data.services], ['labTests', data.labTests], ['categories', data.categories], ['faq', data.faq]]) {
  const keep = new Set(rows.map((r) => r.id));
  for (const { id, ...r } of rows) await put(`${col}/${id}`, { ...r, updatedAt: now });
  // مستندات تجريبية بصيغة قديمة (لها نسخة احتياطية) تُحذف حتى لا تربك اللوحة
  for (const old of await list(col)) if (!keep.has(old.id)) await call('DELETE', `${BASE}/${col}/${old.id}`);
  console.log(col, rows.length);
}

// المدن: نحدّث المحافظات الموجودة بالاسم، والبقية تبقى معطّلة حتى تُضاف أحياؤها من اللوحة
const norm = (s) => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
const existing = await list('cities');
const used = new Set();
for (const c of data.cities) {
  const hit = existing.find((e) => !used.has(e.id) && (norm(e.name) === norm(c.name) || norm(e.name).includes(`(${norm(c.name)})`)));
  const id = hit?.id ?? `city-${c.name}`;
  used.add(id);
  await put(`cities/${id}`, { ...c, updatedAt: now });
}
let n = data.cities.length;
for (const e of existing) {
  if (used.has(e.id)) continue;
  await put(`cities/${e.id}`, { name: e.name, eta: e.eta ?? '30–60 دقيقة', districts: Array.isArray(e.districts) ? e.districts : [], order: n++, active: false, updatedAt: now });
}
console.log('cities', data.cities.length, 'active,', existing.length - used.size, 'inactive (add districts to enable)');

// المحتوى العام
for (const [k, value] of Object.entries(data.content)) await put(`content/${k}`, { value, updatedAt: now });
console.log('content', Object.keys(data.content).length);

// الإعدادات: دمج دون مسح ما أدخله المدير
const cur = await call('GET', `${BASE}/settings/app`);
const app = cur ? fromValue({ mapValue: cur }) : {};
const contact = { ...data.app.contact };
for (const [k, v] of Object.entries(app.contact ?? {})) if (typeof v === 'string' && v.trim()) contact[k] = v;
await patch('settings/app', {
  pricing: { ...data.app.pricing, ...(app.pricing ?? {}) },
  license: { ...data.app.license, ...Object.fromEntries(Object.entries(app.license ?? {}).filter(([, v]) => v)) },
  contact,
  ...(app.workingHours ? {} : { workingHours: data.app.workingHours }),
  updatedAt: now,
});
console.log('settings/app merged');
