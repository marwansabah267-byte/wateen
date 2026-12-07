const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const R=[['G',3,'نبض الذهب',55.5],['E',4,'عتبة النبض',55],['D',1,'النبض المنحوت',54.5],['A',5,'نور الدار',51.5],['F',6,'طبقات النبض',48.5],['B',2,'خطّ واحد',44],['C',7,'سَكَن',39.5]];
const img=l=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,`${l}.png`)).toString('base64');
const medal=['🥇','🥈','🥉'];
(async()=>{const b=await chromium.launch(),p=await b.newPage();
const card=([l,a,n,s],i)=>`<div class="c ${i<3?'top':''}"><div class="rk">${medal[i]||i+1}</div><img src="${img(l)}" style="width:${i<3?170:110}px;border-radius:${i<3?38:25}px">
<div class="sm"><img src="${img(l)}" style="width:40px;border-radius:9px"><img src="${img(l)}" style="width:29px;border-radius:6.5px"></div>
<div><div class="n">${n}</div><div class="m">الوكيل ${a} · ${s} / 70</div></div></div>`;
await p.setContent(`<html dir="rtl"><body style="margin:0;padding:28px;background:#F4F4F5;font-family:system-ui,'Noto Sans Arabic'"><h1 style="margin:0 0 18px">نتيجة مسابقة الأيقونة — تحكيم أعمى</h1>
<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-bottom:14px">${R.slice(0,3).map(card).join('')}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${R.slice(3).map((r,i)=>card(r,i+3)).join('')}</div>
<style>.c{background:#fff;border-radius:20px;padding:16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}.top{flex-direction:column;text-align:center}
.rk{font:700 28px system-ui}.n{font:700 20px system-ui}.m{color:#52525B;margin-top:4px}.sm{display:flex;gap:10px;align-items:end}</style></body></html>`);
await p.setViewportSize({width:1000,height:700});await p.waitForTimeout(300);
await p.screenshot({path:path.join(__dirname,'results.png'),fullPage:true});await b.close();})();
