// R1490 시작화면 모드 단추 조사(헤드리스 — 그래픽/실기기 검증 아님).
//  사용자 2026-12-17 "스토리월드 시작화면에 왜 스토리모드만 있어 다른 모드는 어디 갔어"(아이폰).
//  여러 브라우저·기기 흉내(크로미움 PC, 크로미움 아이폰, 웹킷 아이폰)로 시작화면을 열어 #panel 안 단추 id·글, 페이지 오류, 모드 스크립트 상태를 적는다.
import {createRequire} from 'node:module';import fs from 'node:fs';const req=createRequire(import.meta.url);const pw=req('playwright');const {devices}=pw;
const TARGETS=(process.env.SW_URLS||'http://127.0.0.1:4396/m0/').split(',').filter(Boolean);const OUT=process.env.OUT||'r1490-out';fs.mkdirSync(OUT,{recursive:true});
const PROFILES=[['chromium-pc','chromium',{viewport:{width:1280,height:720}}],['chromium-iphone','chromium',{...devices['iPhone 13']}],['webkit-iphone','webkit',{...devices['iPhone 13']}],['webkit-iphone-land','webkit',{...devices['iPhone 13 landscape']}]];
const result=[];
for(const [name,engine,opts] of PROFILES){let b;try{b=await pw[engine].launch();}catch(e){console.log('LAUNCH-FAIL',name,String(e).slice(0,200));continue;}
 for(const url of TARGETS){const tag=name+'@'+(url.includes('127.0.0.1')?'local':'live');const ctx=await b.newContext(opts);const p=await ctx.newPage();const errs=[],cons=[];
  p.on('pageerror',e=>errs.push(String(e&&e.stack||e).slice(0,400)));p.on('console',m=>{if(m.type()==='error')cons.push(m.text().slice(0,300));});
  const row={tag,url};try{await p.goto(url,{timeout:120000});
   await p.waitForFunction(()=>!!(document.getElementById('campaignNew54')||document.getElementById('newBtn')),null,{timeout:180000}).catch(e=>{row.waitErr=String(e).slice(0,120);});
   await p.waitForTimeout(6000);
   Object.assign(row,await p.evaluate(()=>{const panel=document.getElementById('panel');const btns=panel?[...panel.querySelectorAll('button')].map(b=>({id:b.id,text:(b.textContent||'').trim().slice(0,40),hidden:!(b.offsetParent),disabled:b.disabled})):[];
    const W=k=>{try{return window[k]?.inspect?.()||null;}catch(e){return 'ERR '+e.message;}};
    return {btns,h2:panel?.querySelector('h2')?.textContent?.slice(0,60)||null,survival:W('__STORYWORLD_SURVIVAL_R600__'),cinema:(()=>{try{return window.__STORYWORLD_CINEMA_RUN_R461__?.inspect?.()||Object.keys(window).filter(k=>/CINEMA/.test(k));}catch(e){return 'ERR';}})(),uiClean:W('__STORYWORLD_UI_CLEAN_R1015__'),mobile:(()=>{try{return window.__STORYWORLD_MOBILE_R63__?.isMobile?.();}catch(_){return null;}})(),ua:navigator.userAgent.slice(0,80)};}));
   await p.screenshot({path:OUT+'/'+tag+'.png'}).catch(()=>{});}catch(e){row.err=String(e).slice(0,300);}
  row.pageErrors=errs.slice(0,15);row.consoleErrors=cons.slice(0,15);result.push(row);
  console.log('=== '+tag);console.log(JSON.stringify(row,null,1).slice(0,6000));await ctx.close();}
 await b.close();}
fs.writeFileSync(OUT+'/result.json',JSON.stringify(result,null,1));
