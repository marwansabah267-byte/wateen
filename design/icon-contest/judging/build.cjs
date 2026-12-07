// Blind judging sheet: entries relabelled A–G in a shuffled order
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const map={A:5,B:2,C:7,D:1,E:4,F:6,G:3};
(async()=>{const b=await chromium.launch(),p=await b.newPage();
 const img=l=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'..',`agent-${map[l]}`,'icon-1024.png')).toString('base64');
 for(const l of Object.keys(map)) fs.copyFileSync(path.join(__dirname,'..',`agent-${map[l]}`,'icon-1024.png'),path.join(__dirname,`${l}.png`));
 const row=l=>`<div class="c"><div class="h">${l}</div><img src="${img(l)}" style="width:200px;border-radius:45px">
  <img src="${img(l)}" style="width:58px;border-radius:13px"><img src="${img(l)}" style="width:40px;border-radius:9px"><img src="${img(l)}" style="width:29px;border-radius:6.5px">
  <img src="${img(l)}" style="width:96px;border-radius:50%"></div>`;
 const html=`<body style="margin:0;padding:24px;background:#F4F4F5;font-family:system-ui"><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
 ${Object.keys(map).map(row).join('')}</div><style>.c{background:#fff;border-radius:18px;padding:14px;display:flex;align-items:center;gap:18px}.h{font:700 26px system-ui;width:30px}</style></body>`;
 await p.setViewportSize({width:1100,height:800});await p.setContent(html);await p.waitForTimeout(300);
 await p.screenshot({path:path.join(__dirname,'sheet.png'),fullPage:true});
 // homescreen mock among other apps on light & dark wallpapers
 const home=(bg,fg)=>`<div style="background:${bg};padding:22px;border-radius:24px;display:grid;grid-template-columns:repeat(7,64px);gap:20px 22px">${Object.keys(map).map(l=>`<div style="text-align:center;color:${fg};font:600 13px system-ui"><img src="${img(l)}" style="width:64px;border-radius:14px;display:block;margin-bottom:5px">${l}</div>`).join('')}</div>`;
 await p.setContent(`<body style="margin:0;padding:20px;background:#fff;display:flex;flex-direction:column;gap:16px">${home('linear-gradient(160deg,#dbeafe,#fde68a)','#111')}${home('linear-gradient(160deg,#0f172a,#3b0764)','#fff')}</body>`);
 await p.setViewportSize({width:700,height:400});await p.waitForTimeout(200);
 await p.screenshot({path:path.join(__dirname,'homescreen.png'),fullPage:true});await b.close();})();
