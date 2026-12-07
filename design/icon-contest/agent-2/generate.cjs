// «خطّ واحد» — أيقونة بيت ونبض مرسومة بخطّ متّصل واحد لا ينقطع. التشغيل: node generate.cjs
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = __dirname;
const VARIANT = process.argv[2] || 'final';

// ---- الهندسة (إحداثيات داخل مربع 1024، المركز 512,512) ----
const SW = 60;               // سماكة خطّ موحّدة
const L = 306, R = 718;      // الجداران
const EAVE = 492, APEX = 296, FLOOR = 708;
// مسار واحد: يبدأ من أسفل الجدار الأيسر، يصعد، يرسم السقف، ينزل الجدار الأيمن،
// ثم يعود على الأرضية إلى الداخل فينبض نبضةً واحدة ويتوقف قبل الزاوية (فتحة = باب مفتوح/رفعة القلم)
const D = [
  `M ${L} ${FLOOR - 74}`,
  `L ${L} ${EAVE}`,
  `L 512 ${APEX}`,
  `L ${R} ${EAVE}`,
  `L ${R} ${FLOOR}`,
  `L 632 ${FLOOR}`,
  `L 540 ${FLOOR - 210}`,   // قمّة النبض (R) ترتفع داخل البيت تحت قمّة السقف تقريباً
  `L 452 ${FLOOR + 46}`,    // هبوط خفيف تحت الأرضية
  `L 418 ${FLOOR}`,
  `L ${L + 74} ${FLOOR}`,
].join(' ');
const PTS = [[L, FLOOR - 74], [L, EAVE], [512, APEX], [R, EAVE], [R, FLOOR], [632, FLOOR], [540, FLOOR - 210], [452, FLOOR + 46], [418, FLOOR], [L + 74, FLOOR]];

// توسيط بصري دقيق حسب صندوق الإحاطة
const xs = PTS.map(p => p[0]), ys = PTS.map(p => p[1]);
const bx0 = Math.min(...xs) - SW / 2, bx1 = Math.max(...xs) + SW / 2, by0 = Math.min(...ys) - SW / 2, by1 = Math.max(...ys) + SW / 2;
const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2 + 6; // +6: تعويض بصري لثقل السقف
const tf = (s) => `translate(512 512) scale(${s}) translate(${-cx} ${-cy})`;

// تحقق المنطقة الآمنة: أبعد نقطة + نصف السماكة ≤ 0.305×1024
function maxR(s) { return Math.max(...PTS.map(([x, y]) => Math.hypot(x - cx, y - cy) * s + SW / 2 * s)); }
const SCALE = 1.034;
console.log('bbox', Math.round(bx1 - bx0), 'x', Math.round(by1 - by0), ' maxRadius@', SCALE, '=', maxR(SCALE).toFixed(1), ' limit=', (0.305 * 1024).toFixed(1));

const defs = `<defs>
  <radialGradient id="bg" cx="50%" cy="30%" r="80%">
    <stop offset="0" stop-color="#26262A"/><stop offset="0.6" stop-color="#0E0E10"/><stop offset="1" stop-color="#040404"/>
  </radialGradient>
  <linearGradient id="ink" x1="0" y1="0" x2="0.35" y2="1">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="0.65" stop-color="#ECECF0"/><stop offset="1" stop-color="#BDBDC4"/>
  </linearGradient>
  <filter id="lift" x="-25%" y="-25%" width="150%" height="160%">
    <feDropShadow dx="0" dy="16" stdDeviation="18" flood-color="#000" flood-opacity="0.65"/>
  </filter>
</defs>`;
const glyph = (stroke, s, extra = '') =>
  `<g transform="${tf(s)}" ${extra}><path d="${D}" fill="none" stroke="${stroke}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${inner}</svg>`;
const full = svg(`${defs}<rect width="1024" height="1024" fill="url(#bg)"/>
  <rect x="0" y="0" width="1024" height="1024" fill="none" stroke="#fff" stroke-opacity="0.05" stroke-width="4"/>
  ${glyph('url(#ink)', SCALE, 'filter="url(#lift)"')}`);

(async () => {
  fs.writeFileSync(path.join(OUT, 'icon.svg'), full);
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setViewportSize({ width: 1024, height: 1024 });
  await p.setContent(`<body style="margin:0">${full}</body>`);
  await p.screenshot({ path: path.join(OUT, 'icon-1024.png') });
  const uri = 'data:image/png;base64,' + fs.readFileSync(path.join(OUT, 'icon-1024.png')).toString('base64');
  const sizes = [180, 58, 40, 29];
  const strip = `<html><body style="margin:0;background:#F2F2F4;font-family:system-ui,sans-serif">
   <div style="display:flex;gap:36px;align-items:flex-end;padding:32px 36px;width:max-content">
    ${sizes.map(s => `<div style="text-align:center;flex-shrink:0"><img src="${uri}" style="width:${s}px;height:${s}px;border-radius:${s * 0.225}px;display:block;margin:auto"><div style="font-size:12px;color:#666;margin-top:8px">${s}px</div></div>`).join('')}
    <div style="text-align:center;flex-shrink:0"><div style="position:relative;width:120px;height:120px;border-radius:50%;overflow:hidden"><img src="${uri}" style="position:absolute;left:0;top:0;width:120px;height:120px"></div><div style="font-size:12px;color:#666;margin-top:8px">Android ◯ 120px</div></div>
    <div style="text-align:center;flex-shrink:0"><div style="position:relative;width:120px;height:120px;border-radius:26px;overflow:hidden"><img src="${uri}" style="position:absolute;left:0;top:0;width:120px;height:120px"><div style="position:absolute;left:${60 - 36.6}px;top:${60 - 36.6}px;width:73.2px;height:73.2px;border:1.5px dashed #22d3ee;border-radius:50%;box-sizing:border-box"></div></div><div style="font-size:12px;color:#666;margin-top:8px">safe zone 61%</div></div>
   </div></body></html>`;
  await p.setViewportSize({ width: 900, height: 280 });
  await p.setContent(strip); await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(OUT, 'sizes.png'), fullPage: true });
  await b.close();
})();
