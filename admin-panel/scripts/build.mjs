// npm run build: يزامن القيم الافتراضية ويتحقق من سلامة لوحة الإدارة قبل النشر.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const fail = (m) => { console.error('✗ ' + m); process.exit(1); };
const ok = (m) => console.log('✓ ' + m);

// 1) القيم الافتراضية (تُولَّد من التطبيق: npm run export:seed في مستودع wateen)
const defaults = JSON.parse(fs.readFileSync('defaults/site-defaults.json', 'utf8'));
for (const k of ['theme', 'themeLabels', 'media', 'mediaLabels', 'homeSections', 'textGroups'])
  if (!defaults[k]) fail(`site-defaults.json ينقصه ${k}`);
for (const [k, v] of Object.entries(defaults.theme)) if (!/^#[0-9A-Fa-f]{6}$/.test(v)) fail(`لون غير صالح: ${k}=${v}`);
const keys = defaults.textGroups.flatMap((g) => g.fields.map((f) => f[0]));
if (new Set(keys).size !== keys.length) fail('مفتاح نص مكرر في textGroups');
fs.copyFileSync('defaults/site-defaults.json', 'public/site-defaults.json');
ok(`القيم الافتراضية: ${keys.length} نص، ${defaults.homeSections.length} أقسام، ${Object.keys(defaults.theme).length} ألوان`);

// 2) سكربت لوحة الإدارة
const html = fs.readFileSync('public/index.html', 'utf8');
const m = html.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!m) fail('لم يُعثر على سكربت اللوحة');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wateen-')), 'panel.mjs');
fs.writeFileSync(tmp, m[1]);
try { execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); }
catch (e) { fail('خطأ في سكربت اللوحة:\n' + e.stderr); }
const ver = [...html.matchAll(/firebasejs\/([\d.]+)\//g)].map((x) => x[1]);
if (new Set(ver).size !== 1) fail('نسخ Firebase مختلفة في اللوحة: ' + ver.join(', '));
ok(`لوحة الإدارة سليمة (Firebase ${ver[0]})`);

// 3) ملفات JSON
for (const f of ['firebase.json', 'seed/app-seed.json']) JSON.parse(fs.readFileSync(f, 'utf8'));
ok('ملفات الإعداد سليمة');
console.log('\nجاهز للنشر: npx firebase-tools deploy --only hosting,firestore');
