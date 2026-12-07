// «طبقات النبض» — أيقونة بيت ونبض بأسلوب الورق المقصوص. التشغيل: node generate.cjs
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = __dirname;

// ── الهندسة (إحداثيات محلية، تُوسَّط وتُحجَّم لاحقاً) ─────────────────────────────
const R = 30;                       // نصف قطر تدوير الزوايا (عبر stroke-linejoin)
const HOUSE = [[512, 250], [760, 476], [760, 774], [264, 774], [264, 476]];
const G = 58;                       // عرض القَطع (شقّ النبض)
const Y0 = 610;                     // خط الأساس للنبض
const PULSE = [[150, Y0], [372, Y0], [432, 420], [508, 742], [566, Y0], [874, Y0]];
const housePath = 'M ' + HOUSE.map((p) => p.join(' ')).join(' L ') + ' Z';
const pulsePath = 'M ' + PULSE.map((p) => p.join(' ')).join(' L ');
// منطقة "أعلى النبض" لتلوين الطبقة العلوية
const upper = 'M 100 100 L 100 ' + Y0 + ' L ' + PULSE.map((p) => p.join(' ')).join(' L ') + ' L 924 ' + Y0 + ' L 924 100 Z';

// الصندوق المحيط للبيت مع التدوير
const xs = HOUSE.map((p) => p[0]), ys = HOUSE.map((p) => p[1]);
const bb = { x0: Math.min(...xs) - R, x1: Math.max(...xs) + R, y0: Math.min(...ys) - R, y1: Math.max(...ys) + R };
const cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2 + 6; // إزاحة بصرية طفيفة: السقف المدبب يبدو أخف
const tf = (s) => `translate(512 512) scale(${s}) translate(${-cx} ${-cy})`;
const maxR = (s) => Math.max(...HOUSE.map(([x, y]) => Math.hypot((x - cx) * s, (y - cy) * s) + R * s));

const defs = (id) => `
  <radialGradient id="bg${id}" cx="50%" cy="30%" r="80%">
    <stop offset="0" stop-color="#2A2A2E"/><stop offset="0.6" stop-color="#111113"/><stop offset="1" stop-color="#050506"/>
  </radialGradient>
  <linearGradient id="top${id}" x1="0" y1="0" x2="0.35" y2="1">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E4E4E9"/>
  </linearGradient>
  <linearGradient id="bot${id}" x1="0" y1="0" x2="0.3" y2="1">
    <stop offset="0" stop-color="#B3B3BB"/><stop offset="1" stop-color="#90909A"/>
  </linearGradient>
  <mask id="cut${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
    <path d="${housePath}" fill="#fff" stroke="#fff" stroke-width="${2 * R}" stroke-linejoin="round"/>
    <path d="${pulsePath}" fill="none" stroke="#000" stroke-width="${G}" stroke-linejoin="round" stroke-linecap="butt"/>
  </mask>
  <mask id="inside${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
    <path d="${housePath}" fill="#fff" stroke="#fff" stroke-width="${2 * R - 8}" stroke-linejoin="round"/>
  </mask>
  <clipPath id="up${id}"><path d="${upper}"/></clipPath>
  <filter id="lift${id}" x="-30%" y="-30%" width="160%" height="170%">
    <feDropShadow dx="0" dy="22" stdDeviation="22" flood-color="#000" flood-opacity="0.6"/>
  </filter>
  <filter id="cast${id}" x="-30%" y="-30%" width="160%" height="170%">
    <feDropShadow dx="0" dy="16" stdDeviation="12" flood-color="#000" flood-opacity="0.55"/>
  </filter>`;

// الرمز: طبقتان من الورق — الجسم (فضي) تحته، والسقف (أبيض) فوقه يلقي ظلاً عبر شق النبض
const glyph = (s, id) => `
  <g transform="${tf(s)}" filter="url(#lift${id})">
    ${ACCENT ? `<path d="${pulsePath}" fill="none" stroke="${ACCENT}" stroke-width="${G - 4}" stroke-linejoin="round" mask="url(#inside${id})"/>` : ''}
    <g mask="url(#cut${id})">
      <path d="${housePath}" fill="url(#bot${id})" stroke="url(#bot${id})" stroke-width="${2 * R}" stroke-linejoin="round"/>
      <g filter="url(#cast${id})"><g clip-path="url(#up${id})">
        <path d="${housePath}" fill="url(#top${id})" stroke="url(#top${id})" stroke-width="${2 * R}" stroke-linejoin="round"/>
      </g></g>
    </g>
  </g>`;

const SCALE = 0.77;
const ACCENT = process.env.ACCENT || '';
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${inner}</svg>`;
const full = svg(`<defs>${defs('')}</defs><rect width="1024" height="1024" fill="url(#bg)"/>${glyph(SCALE, '')}`);

console.log('max radius from centre:', maxR(SCALE).toFixed(1), ' safe-zone radius (61%/2):', (1024 * 0.305).toFixed(1));

(async () => {
  fs.writeFileSync(path.join(OUT, 'icon.svg'), full);
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setViewportSize({ width: 1024, height: 1024 });
  await p.setContent(`<body style="margin:0">${full}</body>`);
  await p.screenshot({ path: path.join(OUT, 'icon-1024.png') });

  const png = 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, 'icon-1024.png')).toString('base64');
  const im = (s, r) => `<div class="c"><img src="${png}" style="width:${s}px;height:${s}px;border-radius:${r}"><span>${s}px</span></div>`;
  const strip = `<html><head><style>
    body{margin:0;background:#EEEEF1;font:13px system-ui,sans-serif;color:#555}
    .row{display:flex;align-items:flex-end;gap:34px;padding:30px 36px}
    .c{display:flex;flex-direction:column;align-items:center;gap:8px}
    img{display:block;image-rendering:auto}
    .ring{position:relative}
  </style></head><body><div class="row">
    ${[180, 58, 40, 29].map((s) => im(s, s * 0.225 + 'px')).join('')}
    ${im(120, '50%').replace('120px</span>', '120px · Android</span>')}
  </div></body></html>`;
  await p.setViewportSize({ width: 620, height: 260 });
  await p.setContent(strip); await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, 'sizes.png'), fullPage: true });
  await b.close();
})();
