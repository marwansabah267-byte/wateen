// «نبض الذهب» — agent-3. التشغيل: node generate.cjs (يتطلب playwright)
// بيت فضي من خط واحد، أرضيته خط نبض ذهبي: الذهب هو «الحياة» داخل البيت.
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = __dirname;

const W = 60; // سماكة موحّدة للخطين
// البيت: جدار أيسر ← سقف ← جدار أيمن (بلا أرضية؛ النبض هو الأرضية)
const P = { L: 300, R: 724, F: 716, E: 488, A: 292 };
const HOUSE = `M ${P.L} ${P.F} L ${P.L} ${P.E} L 512 ${P.A} L ${P.R} ${P.E} L ${P.R} ${P.F}`;
// النبض: من زاوية لزاوية، قفزة إلى داخل البيت وهبوط تحت الأرضية
const BEAT = `M ${P.L} ${P.F} L 436 ${P.F} L 500 486 L 574 800 L 620 ${P.F} L ${P.R} ${P.F}`;
const PTS = [[P.L, P.F], [P.L, P.E], [512, P.A], [P.R, P.E], [P.R, P.F], [500, 486], [574, 800]];

// توسيط تلقائي: مركز الإطار المحيط، ثم تحجيم ليقع الرمز كله داخل الدائرة الآمنة (61%)
const xs = PTS.map((p) => p[0]), ys = PTS.map((p) => p[1]);
const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
const reach = Math.max(...PTS.map(([x, y]) => Math.hypot(x - cx, y - cy))) + W / 2;
const SAFE_R = 1024 * 0.61 / 2;           // 312px
const SCALE = (SAFE_R * 0.97) / reach;    // هامش 3% إضافي
const T = `translate(512 512) scale(${SCALE.toFixed(4)}) translate(${-cx} ${-cy})`;

const defs = `<defs>
  <radialGradient id="bg" cx="50%" cy="30%" r="80%">
    <stop offset="0" stop-color="#26231F"/><stop offset="0.5" stop-color="#121110"/><stop offset="1" stop-color="#040404"/>
  </radialGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.06"/><stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="silver" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.5" stop-color="#E9E9ED"/><stop offset="0.78" stop-color="#C4C5CC"/><stop offset="1" stop-color="#9FA0A8"/>
  </linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#F7E2A0"/><stop offset="0.45" stop-color="#D9B25A"/><stop offset="1" stop-color="#A8792C"/>
  </linearGradient>
  <filter id="lift" x="-25%" y="-25%" width="150%" height="160%">
    <feDropShadow dx="0" dy="12" stdDeviation="14" flood-color="#000" flood-opacity="0.6"/>
  </filter>
</defs>`;
const glyph = (house, beat, extra = '') =>
  `<g transform="${T}" fill="none" stroke-width="${W}" stroke-linecap="round" stroke-linejoin="round" ${extra}>
     <path d="${HOUSE}" stroke="${house}"/><path d="${BEAT}" stroke="${beat}"/></g>`;
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${inner}</svg>`;
const full = svg(`${defs}<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="512" fill="url(#sheen)"/>
  ${glyph('url(#silver)', 'url(#gold)', 'filter="url(#lift)"')}`);
const guide = svg(`${defs}<rect width="1024" height="1024" fill="url(#bg)"/>${glyph('url(#silver)', 'url(#gold)')}
  <circle cx="512" cy="512" r="${SAFE_R}" fill="none" stroke="#22d3ee" stroke-width="3" stroke-dasharray="12 10"/>
  <line x1="512" y1="0" x2="512" y2="1024" stroke="#22d3ee" stroke-opacity=".4"/><line y1="512" x1="0" y2="512" x2="1024" stroke="#22d3ee" stroke-opacity=".4"/>`);

(async () => {
  fs.writeFileSync(path.join(OUT, 'icon.svg'), full);
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setViewportSize({ width: 1024, height: 1024 });
  await p.setContent(`<body style="margin:0">${full}</body>`);
  await p.screenshot({ path: path.join(OUT, 'icon-1024.png') });
  if (process.env.GUIDE) { await p.setContent(`<body style="margin:0">${guide}</body>`); await p.screenshot({ path: process.env.GUIDE }); }
  const I = 'data:image/svg+xml;base64,' + Buffer.from(full).toString('base64');
  const sizes = [180, 58, 40, 29];
  const sheet = `<html><body style="margin:0;padding:32px;background:#F2F2F4;display:flex;gap:36px;align-items:flex-end;font-family:system-ui,sans-serif">
    ${sizes.map((s) => `<div style="text-align:center"><img src="${I}" style="width:${s}px;height:${s}px;border-radius:${s * 0.225}px;display:block;margin:auto"><div style="font-size:12px;color:#666;margin-top:8px">${s}px</div></div>`).join('')}
    <div style="text-align:center"><img src="${I}" style="width:120px;height:120px;border-radius:50%;display:block;margin:auto"><div style="font-size:12px;color:#666;margin-top:8px">Android 120px ●</div></div>
  </body></html>`;
  await p.setViewportSize({ width: 640, height: 260 }); await p.setContent(sheet); await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, 'sizes.png') });
  await b.close();
  console.log('scale', SCALE.toFixed(3), 'reach', reach.toFixed(1));
})();
