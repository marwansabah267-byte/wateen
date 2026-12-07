// npm run build: يتحقق من سلامة لوحة الإدارة وقيمها الافتراضية قبل النشر.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const fail = (m) => { console.error('✗ ' + m); process.exit(1); };
const ok = (m) => console.log('✓ ' + m);

// 1) القيم الافتراضية (تُولَّد من التطبيق: npm run panel:defaults في المستودع الرئيسي)
const d = JSON.parse(fs.readFileSync('public/nabd-defaults.json', 'utf8'));
for (const k of ['contact', 'faq', 'articles', 'orderStatus', 'applicationStatus', 'services', 'imageKeys'])
  if (!d[k]) fail(`nabd-defaults.json ينقصه ${k}`);
if (!d.articles.every((a) => /^[a-z0-9-]+$/.test(a.slug) && a.title && a.body.length)) fail('مقال افتراضي غير صالح');
ok(`القيم الافتراضية: ${d.faq.length} سؤال، ${d.articles.length} مقالات`);

// 2) سكربت لوحة الإدارة
const html = fs.readFileSync('public/index.html', 'utf8');
const m = html.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!m) fail('لم يُعثر على سكربت اللوحة');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nabd-')), 'panel.mjs');
fs.writeFileSync(tmp, m[1]);
try { execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); }
catch (e) { fail('خطأ في سكربت اللوحة:\n' + e.stderr); }
const ver = [...html.matchAll(/firebasejs\/([\d.]+)\//g)].map((x) => x[1]);
if (new Set(ver).size !== 1) fail('نسخ Firebase مختلفة في اللوحة: ' + ver.join(', '));
ok(`لوحة الإدارة سليمة (Firebase ${ver[0]})`);

// 3) ملفات JSON
JSON.parse(fs.readFileSync('firebase.json', 'utf8'));
ok('ملفات الإعداد سليمة');
console.log('\nجاهز للنشر: npx firebase-tools deploy --only hosting,firestore');
