// «نور الدار» — بيت مضاء من الداخل، والنبض يسكن قلب الضوء. التشغيل: node generate.cjs
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = __dirname;
const VARIANT = process.env.V || 'A';

// هندسة البيت (مضلع خماسي بزوايا مدوّرة عبر حدّ دائري بنفس اللون)
const R = 34;                       // نصف قطر تدوير الزوايا (حدّ عرضه 2R)
const L = 302, RT = 722, BASE = 706, EAVE = 478, APEX = 300;
const HOUSE = `M ${L} ${BASE} L ${L} ${EAVE} L 512 ${APEX} L ${RT} ${EAVE} L ${RT} ${BASE} Z`;
// خط النبض: خط أفقي يعبر البيت كاملاً، قفزة قلبية واحدة واضحة في المنتصف
const PY = 612, PW = 58;
// الطرفان مدوّران ويبعدان عن الجدار بمقدار سماكة الخط نفسها — توازن الفراغ
const PULSE = `M 350 ${PY} L 414 ${PY} L 470 482 L 552 ${PY + 66} L 598 ${PY} L 674 ${PY}`;

const defs = `<defs>
  <radialGradient id="bg" cx="50%" cy="46%" r="75%">
    <stop offset="0" stop-color="#1E1C1A"/><stop offset="0.6" stop-color="#0D0C0C"/><stop offset="1" stop-color="#050505"/>
  </radialGradient>
  <radialGradient id="light" cx="50%" cy="62%" r="70%">
    <stop offset="0" stop-color="#FFFDF8"/><stop offset="0.55" stop-color="#FBEFD9"/><stop offset="1" stop-color="#E8CFA2"/>
  </radialGradient>
  <radialGradient id="halo" cx="50%" cy="54%" r="50%">
    <stop offset="0" stop-color="#F6D9A4" stop-opacity="0.30"/><stop offset="0.45" stop-color="#E9B970" stop-opacity="0.10"/><stop offset="1" stop-color="#E9B970" stop-opacity="0"/>
  </radialGradient>
  <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="26"/>
  </filter>
  <clipPath id="houseClip"><path d="${HOUSE}" stroke="#000" stroke-width="${2 * R}" stroke-linejoin="round"/></clipPath>
</defs>`;

const houseShape = (fill) => `<path d="${HOUSE}" fill="${fill}" stroke="${fill}" stroke-width="${2 * R}" stroke-linejoin="round"/>`;

function symbolA(bgFill) {
  // بيت مضيء بالكامل، النبض محفور فيه بلون الليل
  return `
  <rect width="1024" height="1024" fill="url(#halo)"/>
  <g filter="url(#glow)" opacity="0.55">${houseShape('#F0C98A')}</g>
  ${houseShape('url(#light)')}
  <path d="${PULSE}" fill="none" stroke="${bgFill}" stroke-width="${PW}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function symbolB(bgFill) {
  // إطار فضي للبيت، وداخله نافذة ضوء دافئ يجري فيها النبض
  const inset = 60;
  return `
  <rect width="1024" height="1024" fill="url(#halo)"/>
  ${houseShape('#E9E9EC')}
  <path d="M ${L + inset} ${BASE - inset + 10} L ${L + inset} ${EAVE + 18} L 512 ${APEX + 74} L ${RT - inset} ${EAVE + 18} L ${RT - inset} ${BASE - inset + 10} Z"
        fill="#161514" stroke="#161514" stroke-width="16" stroke-linejoin="round"/>
  <path d="${PULSE}" fill="none" stroke="url(#light)" stroke-width="${PW}" stroke-linecap="round" stroke-linejoin="round" clip-path="url(#houseClip)"/>`;
}

const BGF = '#0B0A0A';
const symbol = VARIANT === 'B' ? symbolB : symbolA;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${defs}
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <g transform="translate(512 512) scale(0.94) translate(-512 -504)">${symbol(BGF)}</g></svg>`;

(async () => {
  fs.writeFileSync(path.join(OUT, 'icon.svg'), svg);
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setViewportSize({ width: 1024, height: 1024 });
  await p.setContent(`<body style="margin:0">${svg}</body>`);
  await p.screenshot({ path: path.join(OUT, 'icon-1024.png') });

  const uri = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
  const sizes = [180, 58, 40, 29];
  const safe = 1024 * 0.61;
  const sheet = `<html><body style="margin:0;padding:28px;background:#F2F2F4;font-family:system-ui,sans-serif;display:flex;gap:30px;align-items:flex-end">
    ${sizes.map((s) => `<div style="text-align:center"><img src="${uri}" style="width:${s}px;height:${s}px;border-radius:${s * 0.225}px;display:block"><div style="font-size:12px;color:#71717A;margin-top:6px">${s}px</div></div>`).join('')}
    <div style="text-align:center"><img src="${uri}" style="width:120px;height:120px;border-radius:50%;display:block"><div style="font-size:12px;color:#71717A;margin-top:6px">Android 120 (circle)</div></div>
    <div style="text-align:center;position:relative;width:180px;height:180px"><img src="${uri}" style="width:180px;height:180px;display:block">
      <div style="position:absolute;left:${(180 - 180 * 0.61) / 2}px;top:${(180 - 180 * 0.61) / 2}px;width:${180 * 0.61}px;height:${180 * 0.61}px;border:1.5px dashed #22d3ee;border-radius:50%;box-sizing:border-box"></div>
      <div style="font-size:12px;color:#71717A;margin-top:6px">safe zone 61%</div></div>
  </body></html>`;
  await p.setViewportSize({ width: 860, height: 270 }); await p.setContent(sheet); await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, 'sizes.png') });
  await b.close();
})();
