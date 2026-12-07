// «سَكَن» — قلبٌ تتحوّل غمّازته إلى قمّة سقف، وأرضية البيت خطّ نبض.
// التشغيل: node generate.cjs  (يتطلب playwright)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = __dirname;

// ---------- الهندسة (إحداثيات محلية، مركزها 0,0) ----------
// قلب متناظر: الغمّازة عند (0,-170) والرأس السفلي عند (0,290)
const HEART =
  'M 0 290 C -110 200 -300 90 -300 -80 C -300 -185 -222 -255 -135 -255 ' +
  'C -72 -255 -22 -215 0 -170 C 22 -215 72 -255 135 -255 ' +
  'C 222 -255 300 -185 300 -80 C 300 90 110 200 0 290 Z';
const SW = 52; // سماكة الحفر الموحّدة (السقف والجدران والنبض)
const APEX = -172; // قمّة السقف = غمّازة القلب بالضبط
const EAVE = -28; // ارتفاع الطُنف
const WALL = 192; // نصف عرض البيت
const FLOOR = 100; // الأرضية = خطّ النبض
// البيت: جداران وسقف يلتقي رأسه بغمّازة القلب
const HOUSE = `M ${-WALL} ${FLOOR} L ${-WALL} ${EAVE} L 0 ${APEX} L ${WALL} ${EAVE} L ${WALL} ${FLOOR}`;
// النبض: يعبر القلب كلّه، ونبضته داخل البيت
const PULSE = `M -420 ${FLOOR} L -84 ${FLOOR} L -40 ${FLOOR - 78} L 24 ${FLOOR + 100} L 66 ${FLOOR} L 420 ${FLOOR}`;

// التحجيم والتوسيط: حدود القلب y ∈ [-255, 290] ، x ∈ [-300, 300]
const SCALE = 0.91; // أبعد نقطة ≈ 306px من المركز < 312px (دائرة 61%) — مُتحقَّق منها برمجياً
const CY = 512 - ((-255 + 290) / 2) * SCALE; // توسيط بصري عمودي دقيق

const defs = `<defs>
  <radialGradient id="bg" cx="50%" cy="30%" r="80%">
    <stop offset="0" stop-color="#2A2A2E"/><stop offset="0.55" stop-color="#111113"/><stop offset="1" stop-color="#040405"/>
  </radialGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.06"/><stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="silver" x1="0" y1="-255" x2="0" y2="290" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.6" stop-color="#EDEDF0"/><stop offset="1" stop-color="#C9CAD0"/>
  </linearGradient>
  <filter id="lift" x="-30%" y="-30%" width="160%" height="170%">
    <feDropShadow dx="0" dy="16" stdDeviation="18" flood-color="#000" flood-opacity="0.6"/>
  </filter>
  <mask id="carve" maskUnits="userSpaceOnUse" x="-512" y="-600" width="1024" height="1200">
    <rect x="-512" y="-600" width="1024" height="1200" fill="#fff"/>
    <g fill="none" stroke="#000" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round">
      <path d="${HOUSE}"/><path d="${PULSE}"/>
    </g>
  </mask>
</defs>`;

const emblem = (fill, scale = SCALE, cy = CY, filter = true) =>
  `<g transform="translate(512 ${cy}) scale(${scale})">
     <g ${filter ? 'filter="url(#lift)"' : ''}><path d="${HEART}" fill="${fill}" mask="url(#carve)"/></g>
   </g>`;

const svg = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${inner}</svg>`;

// أيقونة كاملة مربعة ممتلئة بلا شفافية — المتجر يقصّ الزوايا بنفسه
const ICON = svg(
  `${defs}<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="560" fill="url(#sheen)"/>${emblem('url(#silver)')}`
);

(async () => {
  fs.writeFileSync(path.join(OUT, 'icon.svg'), ICON);
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.setViewportSize({ width: 1024, height: 1024 });
  await page.setContent(`<body style="margin:0">${ICON}</body>`);
  await page.screenshot({ path: path.join(OUT, 'icon-1024.png') });

  // شريط الأحجام: 180 / 58 / 40 / 29 بزوايا ≈22.5% + قناع دائري لأندرويد 120
  const uri = 'data:image/svg+xml;base64,' + Buffer.from(ICON).toString('base64');
  const item = (s, r, label) =>
    `<div class="it"><img src="${uri}" style="width:${s}px;height:${s}px;border-radius:${r}"><span>${label}</span></div>`;
  const strip = `<html><head><style>
    body{margin:0;background:#F2F2F4;font:13px system-ui,sans-serif;color:#52525B}
    .row{display:flex;align-items:flex-end;gap:34px;padding:28px 34px}
    .it{display:flex;flex-direction:column;align-items:center;gap:8px}
    img{display:block;box-shadow:0 4px 14px rgba(0,0,0,.18)}
  </style></head><body><div class="row">
    ${item(180, '40.5px', '180')}${item(58, '13px', '58')}${item(40, '9px', '40')}${item(29, '6.5px', '29')}
    ${item(120, '50%', 'Android 120 ●')}
  </div></body></html>`;
  await page.setViewportSize({ width: 640, height: 250 });
  await page.setContent(strip);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, 'sizes.png') });
  await browser.close();
})();
