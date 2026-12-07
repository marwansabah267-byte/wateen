const fs = require('fs'); const { chromium } = require('playwright');
const OUT = __dirname;
const heart = (cx, cy, s) => { // قلب مركزه cx,cy وعرضه s
  const k = s / 624; const X = (x) => (cx + (x - 512) * k).toFixed(1), Y = (y) => (cy + (y - 525) * k).toFixed(1);
  return `M ${X(512)} ${Y(800)} C ${X(300)} ${Y(660)} ${X(200)} ${Y(540)} ${X(200)} ${Y(420)} C ${X(200)} ${Y(320)} ${X(280)} ${Y(250)} ${X(370)} ${Y(250)} C ${X(430)} ${Y(250)} ${X(480)} ${Y(285)} ${X(512)} ${Y(330)} C ${X(544)} ${Y(285)} ${X(594)} ${Y(250)} ${X(654)} ${Y(250)} C ${X(744)} ${Y(250)} ${X(824)} ${Y(320)} ${X(824)} ${Y(420)} C ${X(824)} ${Y(540)} ${X(724)} ${Y(660)} ${X(512)} ${Y(800)} Z`;
};
const bg = (a, b) => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>`;
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${inner}</svg>`;
const st = (w) => `fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
// الرموز وحدها (للأيقونة التكيفية وأحادية اللون) — بلا خلفية
const glyph = {
  // 1) نبضة تصعد فتصنع سقف بيت، وتحته قلب: رعاية صحية في البيت
  house: (c = '#fff') => `<path d="M 130 660 L 215 660 L 250 590 L 292 730 L 325 660 L 512 320 L 699 660 L 894 660" fill="none" stroke="${c}" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/><path d="${heart(512, 548, 150)}" fill="${c}"/>`,
  // 2) حرف «ن» عربي ونقطته قلب
  noon: (c = '#fff') => `<path d="M 270 470 C 270 680 380 770 512 770 C 644 770 754 680 754 470" fill="none" stroke="${c}" stroke-width="84" stroke-linecap="round"/><path d="${heart(512, 320, 220)}" fill="${c}"/>`,
  // 3) قلب يعبره خط تخطيط القلب
  heart: (c = '#fff') => `<path d="${heart(512, 525, 640)}" fill="none" stroke="${c}" stroke-width="54" stroke-linejoin="round"/><path d="M 150 540 L 360 540 L 410 440 L 470 660 L 540 330 L 600 600 L 640 540 L 874 540" fill="none" stroke="${c}" stroke-width="54" stroke-linecap="round" stroke-linejoin="round"/>`,
};
const concepts = [
  ['1-house', 'نبضة البيت', bg('#38BDF8', '#0369A1'), glyph.house],
  ['2-noon', 'نون القلب', bg('#0EA5E9', '#0C4A6E'), glyph.noon],
  ['3-heart', 'قلب ونبضة', bg('#0C4A6E', '#0284C7'), glyph.heart],
];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const shot = async (html, file, w, h) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(html); await p.screenshot({ path: file, omitBackground: true }); };
  const cards = [];
  for (const [id, label, back, g] of concepts) {
    const full = svg(back + g());
    fs.writeFileSync(`${OUT}/${id}.svg`, full);
    await shot(`<body style="margin:0">${full}</body>`, `${OUT}/${id}-icon-1024.png`, 1024, 1024); // iOS / المتجر
    // أندرويد التكيفية: الرمز داخل المنطقة الآمنة (66%) على خلفية شفافة، والخلفية لون واحد
    const fg = svg(`<g transform="translate(512 512) scale(0.62) translate(-512 -512)">${g()}</g>`);
    await shot(`<body style="margin:0">${fg}</body>`, `${OUT}/${id}-android-foreground.png`, 1024, 1024);
    const mono = svg(`<g transform="translate(512 512) scale(0.62) translate(-512 -512)">${g('#000')}</g>`);
    await shot(`<body style="margin:0">${mono}</body>`, `${OUT}/${id}-android-monochrome.png`, 1024, 1024);
    const uri = 'data:image/svg+xml;base64,' + Buffer.from(full).toString('base64');
    cards.push(`<div class="c"><h2>${label}</h2><div class="row">
      <img src="${uri}" style="width:200px;border-radius:44px;box-shadow:0 10px 30px rgba(12,74,110,.25)">
      <div class="phone light"><img src="${uri}" class="sm"><span>نبض</span></div>
      <div class="phone dark"><img src="${uri}" class="sm"><span>نبض</span></div>
      <div class="tiny"><img src="${uri}" style="width:48px;border-radius:11px"><img src="${uri}" style="width:29px;border-radius:7px"></div></div></div>`);
  }
  const sheet = `<html dir="rtl"><head><style>body{margin:0;padding:36px;font-family:system-ui,'Noto Sans Arabic',sans-serif;background:#F0F9FF;color:#0C4A6E}
  h1{margin:0 0 6px;font-size:30px}p{margin:0 0 26px;color:#475569}.c{background:#fff;border-radius:24px;padding:22px 26px;margin-bottom:20px}
  h2{margin:0 0 14px;font-size:21px}.row{display:flex;gap:28px;align-items:center}.phone{width:130px;height:150px;border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-size:15px}
  .light{background:linear-gradient(#e0f2fe,#bae6fd);color:#0C4A6E}.dark{background:linear-gradient(#0f172a,#1e293b);color:#fff}.sm{width:76px;border-radius:18px}.tiny{display:flex;gap:14px;align-items:end}</style></head>
  <body><h1>أيقونة تطبيق «نبض» — 3 مقترحات</h1><p>بالحجم الكبير، وعلى خلفية فاتحة وداكنة، وبأحجام صغيرة (الإشعارات والإعدادات)</p>${cards.join('')}</body></html>`;
  fs.writeFileSync(`${OUT}/preview.html`, sheet);
  await p.setViewportSize({ width: 900, height: 900 }); await p.setContent(sheet); await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/preview.png`, fullPage: true });
  await b.close();
})();
