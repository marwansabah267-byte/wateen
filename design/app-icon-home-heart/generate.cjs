// بيت + قلب + نبض بألوان أيقونة وتين (أزرق متدرّج وأبيض) — رسم متجهي أصلي. التشغيل: node generate.cjs
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const BODY = 'M 316 462 L 512 308 L 708 462 L 708 728 Q 708 772 664 772 L 360 772 Q 316 772 316 728 Z';
const ROOF = 'M 244 490 L 512 280 L 780 490';
const HEART = 'M 512 596 C 450 556 420 526 420 490 C 420 462 442 442 466 442 C 488 442 503 455 512 472 C 521 455 536 442 558 442 C 582 442 604 462 604 490 C 604 526 574 556 512 596 Z';
const BEAT = 'M 190 664 L 420 664 L 458 712 L 512 596 L 566 712 L 604 664 L 834 664';
const defs = `<defs>
 <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A9BD8"/><stop offset=".55" stop-color="#1167A8"/><stop offset="1" stop-color="#0A3F73"/></linearGradient>
 <radialGradient id="glow" cx="30%" cy="22%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E3EEF7"/></linearGradient>
 <linearGradient id="ink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1E8BD0"/><stop offset="1" stop-color="#0B4F8A"/></linearGradient>
 <filter id="lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#06284A" flood-opacity=".45"/></filter>
 <filter id="roofsh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#0A3F73" flood-opacity=".35"/></filter>
 <clipPath id="inside"><path d="${BODY}"/></clipPath>
 <mask id="outside"><rect width="1024" height="1024" fill="#fff"/><path d="${BODY}" fill="#000" stroke="#000" stroke-width="20"/></mask>
</defs>`;
const line = (c) => `fill="none" stroke="${c}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"`;
const glyph = (s) => `<g transform="translate(512 512) scale(${s}) translate(-512 -526)">
  <g filter="url(#lift)"><path d="${BODY}" fill="url(#wall)"/></g>
  <path d="${ROOF}" fill="none" stroke="url(#wall)" stroke-width="72" stroke-linecap="round" stroke-linejoin="round" filter="url(#roofsh)"/>
  <g clip-path="url(#inside)"><path d="${HEART}" ${line('url(#ink)')}/><path d="${BEAT}" ${line('url(#ink)')}/></g>
  <path mask="url(#outside)" d="${BEAT}" ${line('#FFFFFF')}/></g>`;
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${defs}<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#glow)"/>${glyph(0.92)}</svg>`;
(async () => {
  fs.writeFileSync(path.join(__dirname, 'icon.svg'), icon);
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setViewportSize({ width: 1024, height: 1024 }); await p.setContent(`<body style="margin:0">${icon}</body>`);
  await p.screenshot({ path: path.join(__dirname, 'ايقونة-التطبيق-بيت.png') });
  await p.screenshot({ path: path.join(__dirname, 'ايقونة-التطبيق-بيت.jpg'), type: 'jpeg', quality: 95 });
  const u = 'data:image/svg+xml;base64,' + Buffer.from(icon).toString('base64');
  await p.setViewportSize({ width: 900, height: 330 });
  await p.setContent(`<body style="margin:0;padding:28px;background:#F4F4F5"><div style="display:flex;gap:26px;align-items:end">
   <img src="${u}" style="width:260px;border-radius:58px;box-shadow:0 14px 34px rgba(0,0,0,.25)">
   ${[120, 80, 58, 40, 29].map((s) => `<img src="${u}" style="width:${s}px;border-radius:${s * .225}px">`).join('')}
   <img src="${u}" style="width:120px;border-radius:50%"></div></body>`);
  await p.waitForTimeout(200); await p.screenshot({ path: path.join(__dirname, 'preview.png') }); await b.close();
})();
