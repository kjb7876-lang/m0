// R1490 시작화면 배치 — 아이폰 세로·가로(웹킷)에서 모드 단추가 화면 안에 실제로 보이는지(자리·잘림·스크롤) 재고, 화면 사진을 로그에 싣는다.
import {createRequire} from 'node:module';const req=createRequire(import.meta.url);const pw=req('playwright');const {devices}=pw;
const URL=process.env.SW_URL||'http://127.0.0.1:4396/m0/';
const PROFILES=[['webkit-iphone','webkit',{...devices['iPhone 13']}],['webkit-iphone-land','webkit',{...devices['iPhone 13 landscape']}],['webkit-iphone-save','webkit',{...devices['iPhone 13']},true]];
for(const [name,engine,opts,withSave] of PROFILES){const b=await pw[engine].launch();const ctx=await b.newContext(opts);const p=await ctx.newPage();
 await p.goto(URL,{timeout:120000});await p.waitForFunction(()=>!!document.getElementById('campaignNew54'),null,{timeout:180000});await p.waitForTimeout(5000);
 const m=await p.evaluate(()=>{const vw=innerWidth,vh=innerHeight;const panel=document.getElementById('panel');const pr=panel.getBoundingClientRect();const cs=getComputedStyle(panel);
  const rows=[...panel.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect();const s=getComputedStyle(b);return {id:b.id,t:(b.textContent||'').trim().slice(0,16),x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),inView:r.bottom>0&&r.top<vh&&r.right>0&&r.left<vw&&r.bottom<=pr.bottom+1&&r.top>=pr.top-1,disp:s.display,vis:s.visibility,op:s.opacity,parent:b.parentElement?.className||b.parentElement?.tagName};});
  return {vw,vh,panel:{y:Math.round(pr.y),h:Math.round(pr.height),sh:panel.scrollHeight,ch:panel.clientHeight,ov:cs.overflowY},bodyCls:document.body.className.slice(0,200),rows};});
 console.log('=== '+name+' '+JSON.stringify(m));
 const jpg=await p.screenshot({type:'jpeg',quality:45});console.log('SHOT '+name+' '+jpg.toString('base64'));
 await ctx.close();await b.close();}
