// أيقونة وتين المعتمدة: قلب ونبض على أزرق متدرّج — رسم أصلي من الصفر. التشغيل: node generate.cjs
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = __dirname, ASSETS = path.join(__dirname, '..', '..', 'assets');
const HEART = 'M 512 742 C 404 664 262 566 262 428 C 262 344 326 286 402 286 C 452 286 490 312 512 350 C 534 312 572 286 622 286 C 698 286 762 344 762 428 C 762 566 620 664 512 742 Z';
const BEAT = 'M 196 506 L 396 506 L 444 418 L 512 614 L 568 456 L 604 506 L 828 506';
const C = { x: 512, y: 514 };
const glyph = (stroke, s, extra = '') => `<g transform="translate(512 512) scale(${s}) translate(${-C.x} ${-C.y})" fill="none" stroke="${stroke}" stroke-width="54" stroke-linecap="round" stroke-linejoin="round" ${extra}><path d="${HEART}"/><path d="${BEAT}"/></g>`;
const defs = `<defs>
 <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A9BD8"/><stop offset=".55" stop-color="#1167A8"/><stop offset="1" stop-color="#0A3F73"/></linearGradient>
 <radialGradient id="glow" cx="30%" cy="22%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <filter id="lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#06284A" flood-opacity=".45"/></filter></defs>`;
const svg = (i) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${i}</svg>`;
const full = svg(`${defs}<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#glow)"/>${glyph('#fff', 0.92, 'filter="url(#lift)"')}`);
const fg = svg(`${defs}${glyph('#fff', 0.68, 'filter="url(#lift)"')}`);
const bgOnly = svg(`${defs}<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#glow)"/>`);
const mono = svg(glyph('#000', 0.68));
const splash = svg(glyph('#fff', 1));
(async () => {
  const files = { 'icon.svg': full, 'android-foreground.svg': fg, 'android-background.svg': bgOnly, 'android-monochrome.svg': mono, 'splash-icon.svg': splash };
  for (const [n, s] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), s);
  const b = await chromium.launch(); const p = await b.newPage();
  const png = async (s, file, size, transparent) => {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<body style="margin:0">${s.replace('width="1024" height="1024"', `width="${size}" height="${size}"`)}</body>`);
    await p.screenshot({ path: file, omitBackground: !!transparent });
  };
  await png(full, path.join(OUT, 'icon-1024.png'), 1024);
  await png(full, path.join(OUT, 'play-store-512.png'), 512);
  // تطبيق على أصول التطبيق
  await png(full, path.join(ASSETS, 'icon.png'), 1024);
  await png(fg, path.join(ASSETS, 'android-icon-foreground.png'), 1024, true);
  await png(bgOnly, path.join(ASSETS, 'android-icon-background.png'), 1024);
  await png(mono, path.join(ASSETS, 'android-icon-monochrome.png'), 1024, true);
  await png(splash, path.join(ASSETS, 'splash-icon.png'), 1024, true);
  await png(full, path.join(ASSETS, 'favicon.png'), 48);
  const u = (s) => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
  const I = u(full), F = u(fg), B = u(bgOnly), M = u(mono);
  await p.setViewportSize({ width: 900, height: 600 });
  await p.setContent(`<body style="margin:0;padding:28px;background:#F4F4F5;font-family:system-ui"><div style="display:flex;gap:26px;align-items:end;flex-wrap:wrap">
   <img src="${I}" style="width:240px;border-radius:54px;box-shadow:0 14px 34px rgba(0,0,0,.25)">
   ${[120, 80, 58, 40, 29].map((s) => `<img src="${I}" style="width:${s}px;border-radius:${s * .225}px">`).join('')}</div>
   <div style="display:flex;gap:26px;margin-top:26px">
   ${['50%', '34px'].map((r) => `<div style="position:relative;width:150px;height:150px;border-radius:${r};overflow:hidden"><img src="${B}" style="position:absolute;width:150px"><img src="${F}" style="position:absolute;width:150px"></div>`).join('')}
   <div style="position:relative;width:150px;height:150px;border-radius:50%;overflow:hidden;background:#d9e3f0"><img src="${M}" style="width:150px;opacity:.75"></div>
   <div style="position:relative;width:150px;height:150px;overflow:hidden"><img src="${B}" style="position:absolute;width:150px"><img src="${F}" style="position:absolute;width:150px"><div style="position:absolute;left:29px;top:29px;width:92px;height:92px;border:2px dashed #fde047;border-radius:50%"></div></div>
   <div style="width:150px;height:150px;background:#0F172A;border-radius:20px;display:flex;align-items:center;justify-content:center"><img src="${u(splash)}" style="width:80px"></div></div></body>`);
  await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, 'preview.png'), fullPage: true }); await b.close();
})();
