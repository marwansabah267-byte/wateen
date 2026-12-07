// سبعة اقتراحات لأيقونة «بيت + نبض» بالأسود الأنيق. التشغيل: node generate.cjs
const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const OUT = __dirname;
const defs = `<defs>
 <radialGradient id="bg" cx="50%" cy="28%" r="85%"><stop offset="0" stop-color="#2C2C30"/><stop offset=".55" stop-color="#121214"/><stop offset="1" stop-color="#050505"/></radialGradient>
 <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <linearGradient id="ink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#D6D6DC"/></linearGradient>
 <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3D58A"/><stop offset="1" stop-color="#C9A24A"/></linearGradient>
 <filter id="lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity=".55"/></filter>
</defs>`;
const S = (w, c = 'url(#ink)') => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const P = [
  { name: 'سقف النبضة', note: 'قمة النبضة هي سقف البيت، وتحتها باب صغير: أبسط الاقتراحات وأوضحها صغيراً',
    g: `<g transform="translate(0 20)"><path ${S(62)} d="M 190 620 L 340 620 L 384 690 L 512 330 L 640 690 L 684 620 L 834 620"/><rect x="484" y="566" width="56" height="84" rx="12" fill="url(#ink)"/></g>` },
  { name: 'بيت مصمت بنبضة محفورة', note: 'بيت أبيض ممتلئ تشقّه نبضة سوداء: حضور قوي جداً على الشاشة',
    g: `<mask id="m2"><rect width="1024" height="1024" fill="#fff"/><path ${S(46, '#000')} d="M 150 580 L 392 580 L 436 500 L 494 676 L 552 452 L 600 580 L 874 580"/></mask>
        <path mask="url(#m2)" fill="url(#ink)" stroke="url(#ink)" stroke-width="40" stroke-linejoin="round" d="M 290 470 L 512 290 L 734 470 L 734 752 L 290 752 Z"/>` },
  { name: 'نبضة في إطار البيت', note: 'إطار بيت مغلق وفي قلبه نبضة صغيرة: يقرأ كـ«صحتك داخل بيتك»',
    g: `<path ${S(56)} d="M 282 480 L 512 296 L 742 480 L 742 750 L 282 750 Z"/>
        <path ${S(48)} d="M 360 600 L 440 600 L 476 530 L 530 676 L 570 600 L 664 600"/>` },
  { name: 'السقف والنبض', note: 'سقف معلّق فوق خطّ نبض مستقل: خفيف ومتوازن بطابع فاخر',
    g: `<path ${S(64)} d="M 300 470 L 512 300 L 724 470"/>
        <path ${S(56)} d="M 210 640 L 400 640 L 440 570 L 496 720 L 548 540 L 592 640 L 814 640"/>` },
  { name: 'نبض يعبر البيت', note: 'خطّ تخطيط القلب يعبر الأيقونة كلها ويمرّ داخل البيت',
    g: `<path ${S(50)} opacity=".95" d="M 300 480 L 512 306 L 724 480 L 724 750 L 300 750 Z"/>
        <path ${S(50)} d="M 150 610 L 400 610 L 444 520 L 500 700 L 552 470 L 596 610 L 874 610"/>` },
  { name: 'أسود وذهبي', note: 'البيت أبيض والنبضة ذهبية: أفخم الاقتراحات ويميّز التطبيق بين المنافسين',
    g: `<path ${S(56)} d="M 282 480 L 512 296 L 742 480 L 742 750 L 282 750 Z"/>
        <path ${S(50, 'url(#gold)')} d="M 360 600 L 440 600 L 476 526 L 530 680 L 570 600 L 664 600"/>` },
  { name: 'خطّ واحد متّصل', note: 'خطّ واحد يبدأ نبضةً ثم يرسم البيت دون انقطاع: حديث وسلس وغير متماثل',
    g: `<g transform="translate(-3 -18)"><path ${S(56)} d="M 190 660 L 270 660 L 310 572 L 362 742 L 404 660 L 440 660 L 440 470 L 600 340 L 760 470 L 760 660 L 840 660"/></g>` },
];
const icon = (p) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${defs}
 <rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="512" fill="url(#sheen)"/><g filter="url(#lift)">${p.g}</g></svg>`;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  const uris = [];
  for (const [i, p] of P.entries()) {
    const s = icon(p), n = `${i + 1}`;
    fs.writeFileSync(path.join(OUT, `${n}.svg`), s);
    await pg.setViewportSize({ width: 1024, height: 1024 }); await pg.setContent(`<body style="margin:0">${s}</body>`);
    await pg.screenshot({ path: path.join(OUT, `${n}-1024.png`) });
    uris.push('data:image/svg+xml;base64,' + Buffer.from(s).toString('base64'));
  }
  const card = (p, i) => `<div class="c"><div class="h"><b>${i + 1}</b> ${p.name}</div>
   <div class="r"><img src="${uris[i]}" style="width:190px;border-radius:43px;box-shadow:0 10px 26px rgba(0,0,0,.25)">
    <div class="sm"><img src="${uris[i]}" style="width:58px;border-radius:13px"><img src="${uris[i]}" style="width:40px;border-radius:9px"><img src="${uris[i]}" style="width:29px;border-radius:6.5px"></div>
    <img src="${uris[i]}" style="width:84px;border-radius:50%"></div><p>${p.note}</p></div>`;
  const sheet = `<html dir="rtl"><head><style>body{margin:0;padding:30px;font-family:system-ui,'Noto Sans Arabic',sans-serif;background:#F4F4F5;color:#18181B}
   h1{margin:0 0 20px;font-size:28px}.g{display:grid;grid-template-columns:1fr 1fr;gap:16px}.c{background:#fff;border-radius:22px;padding:18px 20px}
   .h{font-size:18px;margin-bottom:12px}.h b{display:inline-block;width:28px;height:28px;border-radius:50%;background:#18181B;color:#fff;text-align:center;line-height:28px;margin-left:6px}
   .r{display:flex;align-items:center;gap:22px}.sm{display:flex;flex-direction:column;align-items:center;gap:10px}p{margin:12px 0 0;color:#52525B;font-size:14px}</style></head>
   <body><h1>سبعة اقتراحات — بيت ونبض بالأسود الأنيق</h1><div class="g">${P.map(card).join('')}</div></body></html>`;
  fs.writeFileSync(path.join(OUT, 'preview.html'), sheet);
  await pg.setViewportSize({ width: 1000, height: 900 }); await pg.setContent(sheet); await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(OUT, 'preview.png'), fullPage: true }); await b.close();
})();
