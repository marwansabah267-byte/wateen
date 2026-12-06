// يحدّث settings/site إلى مفاتيح التطبيق (المظهر والأقسام) إن كانت بالصيغة القديمة، دون لمس الوسائط.
import fs from 'node:fs';
import os from 'node:os';
const PROJECT = 'wateen-app-iq';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const def = JSON.parse(fs.readFileSync(new URL('../defaults/site-defaults.json', import.meta.url), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(`${os.homedir()}/.config/configstore/firebase-tools.json`, 'utf8'));
const H = { Authorization: `Bearer ${cfg.tokens.access_token}`, 'Content-Type': 'application/json', 'x-goog-user-project': PROJECT };
const toValue = (v) =>
  typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { integerValue: String(v) } : typeof v === 'string' ? { stringValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(toValue) } } : { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toValue(x)])) } };

const cur = await (await fetch(`${BASE}/settings/site`, { headers: H })).json();
const theme = cur.fields?.theme?.mapValue?.fields ?? {};
const sections = (cur.fields?.homeSections?.arrayValue?.values ?? []).map((v) => v.mapValue.fields.key.stringValue);
const known = new Set(def.homeSections.map((s) => s.key));
const upd = {};
if (!('dark' in theme)) upd.theme = def.theme;
if (process.argv.includes('--sections') || !sections.every((k) => known.has(k))) upd.homeSections = def.homeSections.map((s, i) => ({ ...s, order: i + 1 }));
upd.media = Object.fromEntries(Object.keys(def.media).map((k) => [k, cur.fields?.media?.mapValue?.fields?.[k]?.stringValue ?? '']));
const mask = Object.keys(upd).map((k) => `updateMask.fieldPaths=${k}`).join('&');
const res = await fetch(`${BASE}/settings/site?${mask}`, { method: 'PATCH', headers: H, body: JSON.stringify({ fields: toValue(upd).mapValue.fields }) });
console.log(res.status, Object.keys(upd));
