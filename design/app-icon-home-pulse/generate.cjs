// أيقونة «بيت + نبض» — سوداء أنيقة. التشغيل: node generate.cjs (يتطلب playwright)
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = __dirname;

// الرمز في مربع 1024 قبل التحجيم: خط النبض هو أرضية البيت ويمتد خارجه، والجدران والسقف تنبثق منه
const W = 62; // سماكة الخط
const HOUSE = 'M 150 620 L 330 620 L 330 470 L 512 310 L 694 470 L 694 620 L 874 620';
const BEAT = 'M 330 620 L 418 620 L 474 452 L 548 724 L 604 620 L 694 620';
const BBOX = { x: 150 - W / 2, y: 310 - W, w: 724 + W, h: 724 - 310 + W * 1.5 }; // تقريبي للتوسيط
const center = (scale) => {
  const cx = BBOX.x + BBOX.w / 2, cy = BBOX.y + BBOX.h / 2;
  return `translate(512 512) scale(${scale}) translate(${-cx} ${-cy})`;
};
const glyph = (stroke, scale, extra = '') =>
  `<g transform="${center(scale)}" fill="none" stroke="${stroke}" stroke-width="${W}" stroke-linecap="round" stroke-linejoin="round" ${extra}>
     <path d="${HOUSE}"/><path d="${BEAT}"/></g>`;

const defs = `<defs>
  <radialGradient id="bg" cx="50%" cy="28%" r="85%">
    <stop offset="0" stop-color="#2C2C30"/><stop offset="0.55" stop-color="#121214"/><stop offset="1" stop-color="#050505"/>
  </radialGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity="0.07"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="ink" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D6D6DC"/>
  </linearGradient>
  <filter id="lift" x="-20%" y="-20%" width="140%" height="150%">
    <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity="0.55"/>
  </filter>
</defs>`;
const SCALE = 0.80; // الرمز ≈ 63% من عرض الأيقونة: هامش آمن لقناع iOS والمتاجر
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${inner}</svg>`;

// 1) أيقونة كاملة (iOS + المتجرين): مربعة ممتلئة بلا شفافية — المتجر يقص الزوايا بنفسه
const full = svg(`${defs}<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="512" fill="url(#sheen)"/>
  ${glyph('url(#ink)', SCALE, 'filter="url(#lift)"')}`);
// 2) أندرويد التكيفية: خلفية سوداء منفصلة + رمز داخل الدائرة الآمنة (66/108 من العرض)
const FG_SCALE = 0.56;
const fg = svg(`${defs}${glyph('url(#ink)', FG_SCALE, 'filter="url(#lift)"')}`);
const bgOnly = svg(`${defs}<rect width="1024" height="1024" fill="url(#bg)"/>`);
// 3) أحادية اللون (ثيمات أندرويد 13+) و4) نسخة شاشة البداية
const mono = svg(glyph('#000', FG_SCALE));
const splash = svg(`${defs}${glyph('#FFFFFF', 0.9)}`);
// 5) رمز المتجر المميز لـ Google Play (512) يُستخرج من الكاملة

(async () => {
  const files = { 'icon.svg': full, 'android-foreground.svg': fg, 'android-background.svg': bgOnly, 'android-monochrome.svg': mono, 'splash-icon.svg': splash };
  for (const [n, s] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), s);
  const b = await chromium.launch(); const p = await b.newPage();
  const png = async (s, file, size, transparent) => {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<body style="margin:0">${s.replace('width="1024" height="1024"', `width="${size}" height="${size}"`)}</body>`);
    await p.screenshot({ path: path.join(OUT, file), omitBackground: !!transparent });
  };
  await png(full, 'icon-1024.png', 1024);
  await png(full, 'play-store-512.png', 512);
  await png(fg, 'android-foreground-1024.png', 1024, true);
  await png(bgOnly, 'android-background-1024.png', 1024);
  await png(mono, 'android-monochrome-1024.png', 1024, true);
  await png(splash, 'splash-icon-1024.png', 1024, true);

  const uri = (s) => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
  const I = uri(full), F = uri(fg), B = uri(bgOnly), M = uri(mono);
  const sheet = `<html dir="rtl"><head><style>
    body{margin:0;padding:34px;font-family:system-ui,'Noto Sans Arabic',sans-serif;background:#F4F4F5;color:#18181B}
    h1{margin:0 0 4px;font-size:28px} .sub{margin:0 0 24px;color:#52525B}
    .card{background:#fff;border-radius:22px;padding:22px 24px;margin-bottom:18px} h2{margin:0 0 14px;font-size:18px}
    .row{display:flex;gap:26px;align-items:center;flex-wrap:wrap}
    .scr{width:170px;height:190px;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-size:14px}
    .l{background:linear-gradient(160deg,#dbeafe,#fde68a)} .d{background:linear-gradient(160deg,#0f172a,#3b0764);color:#fff}
    .cap{font-size:12px;color:#71717A;text-align:center;margin-top:6px}
    .lay{position:relative;width:150px;height:150px} .lay img{position:absolute;inset:0;width:150px}
  </style></head><body>
    <h1>أيقونة التطبيق — بيت ونبض</h1><p class="sub">أسود أنيق · مسطّحة بعمق خفيف · بلا نصوص · متوافقة مع قناعي iOS وأندرويد</p>
    <div class="card"><h2>الأيقونة</h2><div class="row">
      <img src="${I}" style="width:260px;border-radius:58px;box-shadow:0 16px 40px rgba(0,0,0,.28)">
      <div class="scr l"><img src="${I}" style="width:92px;border-radius:21px"><span>تطبيقك</span></div>
      <div class="scr d"><img src="${I}" style="width:92px;border-radius:21px"><span>تطبيقك</span></div>
    </div></div>
    <div class="card"><h2>الوضوح في الأحجام الصغيرة (المتجر، الإعدادات، الإشعارات)</h2><div class="row" style="align-items:end">
      ${[120, 80, 58, 40, 29].map((s) => `<div><img src="${I}" style="width:${s}px;border-radius:${s * 0.225}px;display:block"><div class="cap">${s}px</div></div>`).join('')}
    </div></div>
    <div class="card"><h2>أندرويد: قناع دائري ومربع، والنسخة أحادية اللون</h2><div class="row">
      <div><div class="lay" style="border-radius:50%;overflow:hidden"><img src="${B}"><img src="${F}"></div><div class="cap">دائرة</div></div>
      <div><div class="lay" style="border-radius:34px;overflow:hidden"><img src="${B}"><img src="${F}"></div><div class="cap">مربع منحني</div></div>
      <div><div class="lay" style="border-radius:50%;overflow:hidden;background:#d9e3f0"><img src="${M}" style="opacity:.75"></div><div class="cap">ثيم أحادي</div></div>
      <div><div class="lay" style="overflow:hidden;outline:1px dashed #a1a1aa"><img src="${B}"><img src="${F}">
        <div style="position:absolute;left:${150 * (21 / 108)}px;top:${150 * (21 / 108)}px;width:${150 * (66 / 108)}px;height:${150 * (66 / 108)}px;border:2px dashed #22d3ee;border-radius:50%"></div></div><div class="cap">المنطقة الآمنة (66dp)</div></div>
    </div></div>
  </body></html>`;
  fs.writeFileSync(path.join(OUT, 'preview.html'), sheet);
  await p.setViewportSize({ width: 920, height: 900 }); await p.setContent(sheet); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, 'preview.png'), fullPage: true });
  await b.close();
})();
