// نسخة احتياطية لكل مجموعات Firestore إلى backups/firestore-<التاريخ>.json (صلاحية المالك عبر رمز Firebase CLI)
import fs from 'node:fs';
import os from 'node:os';
const PROJECT = 'wateen-app-iq';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const token = JSON.parse(fs.readFileSync(`${os.homedir()}/.config/configstore/firebase-tools.json`, 'utf8')).tokens.access_token;
const H = { Authorization: `Bearer ${token}`, 'x-goog-user-project': PROJECT, 'Content-Type': 'application/json' };
const cols = await (await fetch(`${BASE}:listCollectionIds`, { method: 'POST', headers: H, body: '{}' })).json();
const out = {};
for (const c of cols.collectionIds ?? []) {
  out[c] = [];
  let page = '';
  do {
    const r = await (await fetch(`${BASE}/${c}?pageSize=300${page ? `&pageToken=${page}` : ''}`, { headers: H })).json();
    out[c].push(...(r.documents ?? []));
    page = r.nextPageToken ?? '';
  } while (page);
}
const file = `backups/firestore-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log(file, Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])));
