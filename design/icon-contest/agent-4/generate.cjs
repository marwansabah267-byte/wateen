// «عتبة النبض» — رمز هندسي سميك على شبكة 32px. التشغيل: node generate.cjs
// بيت مصمت واحد، يشقّه خط نبض محفور من الجدار إلى الجدار: السقف فوق النبض، والأساس تحته
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = __dirname;
const G = 32;              // وحدة الشبكة: 1024 = 32 × 32
const R = 32;              // تدوير زوايا البيت (حدّ round بعرض وحدة واحدة)
const T = 72;              // سماكة النبض = 2.25 وحدة: تبقى ≥2px حتى عند 29px
// البيت (المحور قبل التدوير؛ الحدّ R/2 يضيف 16px من كل جهة): عرض 14 وحدة، الطرف الخارجي 288→736
const L = 9.5 * G, Rr = 22.5 * G, EAVE = 15 * G, APEX = 9 * G, BASE = 22 * G;
const HOUSE = `M ${L} ${BASE} L ${L} ${EAVE} L ${16 * G} ${APEX} L ${Rr} ${EAVE} L ${Rr} ${BASE} Z`;
// النبض: يمتد خارج الجدارين ويُقصّ بهما → نهايات مستقيمة نظيفة على حافة البيت
const Y = 18 * G;          // 576
const PULSE = `M ${6 * G} ${Y} H ${12 * G} L ${14.25 * G} ${12.75 * G} L ${17.75 * G} ${20.5 * G} L ${19.75 * G} ${Y} H ${26 * G}`;

const defs = `<defs>
  <radialGradient id="bg" cx="50%" cy="20%" r="95%">
    <stop offset="0" stop-color="#2B2B30"/><stop offset="0.6" stop-color="#111113"/><stop offset="1" stop-color="#040405"/>
  </radialGradient>
  <linearGradient id="ink" x1="0" y1="${APEX}" x2="0" y2="${BASE}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9CAD2"/>
  </linearGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.06"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <filter id="lift" x="-30%" y="-30%" width="160%" height="170%">
    <feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#000" flood-opacity="0.65"/>
  </filter>
  <mask id="carve" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
    <rect width="1024" height="1024" fill="#fff"/>
    <path d="${PULSE}" fill="none" stroke="#000" stroke-width="${T}" stroke-linejoin="round" stroke-linecap="butt"/>
  </mask>
</defs>`;
const glyph = (fill) => `<g filter="url(#lift)"><g mask="url(#carve)">
  <path d="${HOUSE}" fill="${fill}" stroke="${fill}" stroke-width="${R}" stroke-linejoin="round"/></g></g>`;
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${defs}${inner}</svg>`;
const full = svg(`<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="512" fill="url(#sheen)"/>${glyph('url(#ink)')}`);

(async () => {
  fs.writeFileSync(path.join(OUT, 'icon.svg'), full);
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setViewportSize({ width: 1024, height: 1024 });
  await p.setContent(`<body style="margin:0">${full}</body>`);
  await p.screenshot({ path: path.join(OUT, 'icon-1024.png') });
  const I = 'data:image/svg+xml;base64,' + Buffer.from(full).toString('base64');
  const cap = (t) => `<div style="font-size:12px;color:#666;margin-top:6px">${t}</div>`;
  const sheet = `<html><body style="margin:0;padding:28px;background:#EEF0F3;font-family:system-ui,sans-serif">
    <div style="display:flex;gap:30px;align-items:flex-end">
      ${[180, 58, 40, 29].map((s) => `<div style="text-align:center"><img src="${I}" style="width:${s}px;height:${s}px;border-radius:${s * 0.225}px;display:block">${cap(s + 'px')}</div>`).join('')}
      <div style="text-align:center"><img src="${I}" style="width:120px;height:120px;border-radius:50%;display:block">${cap('Android ⌀120px')}</div>
      <div style="text-align:center;position:relative"><img src="${I}" style="width:180px;height:180px;display:block">
        <div style="position:absolute;left:${90 - 90 * 0.61}px;top:${90 - 90 * 0.61}px;width:${180 * 0.61 - 3}px;height:${180 * 0.61 - 3}px;border:1.5px dashed #22d3ee;border-radius:50%"></div>${cap('safe zone 61%')}</div>
    </div></body></html>`;
  await p.setViewportSize({ width: 870, height: 270 }); await p.setContent(sheet); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, 'sizes.png') });
  await b.close();
})();
