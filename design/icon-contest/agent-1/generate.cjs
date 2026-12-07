// «النبض المنحوت» — بيت فضي صلب يُنحت فيه خط النبض فراغاً أسود (مساحة سالبة).
// التشغيل: node generate.cjs  (يتطلب playwright)
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = __dirname;

// ---- الهندسة (مربع 1024، المركز 512,512) ----
// البيت: مخمّس بزوايا مستديرة (حدّ مستدير بنصف قطر R)
const R = 32;
const HOUSE = 'M 326 512 L 512 336 L 698 512 L 698 698 L 326 698 Z';
// النبض: خط أفقي يدخل من خارج البيت، قمة صاعدة، هبوط عميق، عودة — ثم يغادر
const GAP = 54; // عرض الفراغ المنحوت
const PULSE = 'M 100 590 L 412 590 L 468 412 L 550 658 L 598 590 L 924 590';
const SCALE = 1.05; // أبعد نقطة عن المركز ≈ 308px < 312 (دائرة أندرويد الآمنة 61%)
const T = `translate(512 512) scale(${SCALE}) translate(-512 -517)`;

const defs = `<defs>
  <radialGradient id="bg" cx="50%" cy="30%" r="80%">
    <stop offset="0" stop-color="#26262A"/><stop offset="0.6" stop-color="#0E0E10"/><stop offset="1" stop-color="#040404"/>
  </radialGradient>
  <linearGradient id="silver" x1="0" y1="0" x2="0.35" y2="1">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.55" stop-color="#E9E9EE"/><stop offset="1" stop-color="#B9BAC2"/>
  </linearGradient>
  <mask id="carve" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
    <g transform="${T}"><path d="${HOUSE}" fill="#fff" stroke="#fff" stroke-width="${R * 2}" stroke-linejoin="round"/>
    <path d="${PULSE}" fill="none" stroke="#000" stroke-width="${GAP}" stroke-linecap="butt" stroke-linejoin="round"/></g>
  </mask>
  <filter id="lift" x="-30%" y="-30%" width="160%" height="170%">
    <feDropShadow dx="0" dy="16" stdDeviation="18" flood-color="#000" flood-opacity="0.6"/>
  </filter>
</defs>`;

// عمق خفيف: نسخة داكنة مزاحة للأسفل تحت السطح الفضي = سماكة لوح منحوت
const symbol = (fill, withFx = true) => withFx ? `<g filter="url(#lift)">
  <rect width="1024" height="1024" fill="#5E5F66" mask="url(#carve)" transform="translate(0 7)"/>
  <rect width="1024" height="1024" fill="${fill}" mask="url(#carve)"/></g>`
  : `<rect width="1024" height="1024" fill="${fill}" mask="url(#carve)"/>`;
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${inner}</svg>`;
const full = svg(`${defs}<rect width="1024" height="1024" fill="url(#bg)"/>${symbol('url(#silver)')}`);

(async () => {
  fs.writeFileSync(path.join(OUT, 'icon.svg'), full);
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setViewportSize({ width: 1024, height: 1024 });
  await p.setContent(`<body style="margin:0">${full}</body>`);
  await p.screenshot({ path: path.join(OUT, 'icon-1024.png') });

  const I = 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, 'icon-1024.png')).toString('base64');
  const cell = (s, r, cap) => `<div class="c"><img src="${I}" style="width:${s}px;height:${s}px;border-radius:${r}"><span>${cap}</span></div>`;
  const strip = `<html><head><style>
    body{margin:0;padding:28px 32px;background:#F2F2F4;font-family:system-ui,sans-serif}
    .row{display:flex;gap:34px;align-items:flex-end}
    .c{display:flex;flex-direction:column;align-items:center;gap:8px} span{font-size:12px;color:#666}
    img{display:block;image-rendering:auto}
  </style></head><body><div class="row">
    ${cell(180, '22.5%', '180px')}${cell(58, '22.5%', '58px')}${cell(40, '22.5%', '40px')}${cell(29, '22.5%', '29px')}
    ${cell(120, '50%', 'Android 120px')}
    <div class="c"><div style="position:relative;width:120px;height:120px"><img src="${I}" style="width:120px;height:120px">
      <div style="position:absolute;left:${60-60*0.61}px;top:${60-60*0.61}px;width:${120*0.61}px;height:${120*0.61}px;border:1.5px dashed #22d3ee;border-radius:50%;box-sizing:border-box"></div></div><span>safe zone 61%</span></div>
  </div></body></html>`;
  await p.setViewportSize({ width: 760, height: 260 });
  await p.setContent(strip); await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, 'sizes.png'), fullPage: true });
  await b.close();
})();
