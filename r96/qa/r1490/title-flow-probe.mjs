// R1490 시작화면 모드 단추 — 시작화면을 다시 부르는 길마다 무한 생존·영화 모드 단추가 남는지 본다(헤드리스, 그래픽/실기기 검증 아님).
import {createRequire} from 'node:module';import fs from 'node:fs';const req=createRequire(import.meta.url);const pw=req('playwright');const {devices}=pw;
const URL=process.env.SW_URL||'http://127.0.0.1:4396/m0/';const OUT=process.env.OUT||'r1490-out';fs.mkdirSync(OUT,{recursive:true});
const PROFILES=[['chromium-pc','chromium',{viewport:{width:1280,height:720}}],['webkit-iphone','webkit',{...devices['iPhone 13']}]];
const ids=p=>p.evaluate(()=>{const panel=document.getElementById('panel');const modal=document.getElementById('modal');return {open:!!modal&&!modal.classList.contains('hidden'),ids:panel?[...panel.querySelectorAll('button')].map(b=>b.id).filter(Boolean):[],started:typeof started!=='undefined'?started:null,
 sErr:window.__STORYWORLD_SURVIVAL_R600__?.inspect?.().lastError||null,cErr:window.__STORYWORLD_CINEMA_RUN_R461__?.inspect?.().lastError||null,sBtn:window.__STORYWORLD_SURVIVAL_R600__?.inspect?.().stats?.titleButtons,cBtn:window.__STORYWORLD_CINEMA_RUN_R461__?.inspect?.().stats?.titleButtons};});
const click=(p,id)=>p.evaluate(i=>{const b=document.getElementById(i);if(!b)return false;b.click();return true;},id);
const log=[];
for(const [name,engine,opts] of PROFILES){const b=await pw[engine].launch();const ctx=await b.newContext(opts);
 await ctx.addInitScript(()=>{try{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));}catch(_){}});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e&&e.stack||e).slice(0,500)));
 const step=async(label,fn)=>{let r=null;try{r=fn?await fn():null;}catch(e){r='EX '+String(e).slice(0,200);}await p.waitForTimeout(1500);const s=await ids(p).catch(e=>({err:String(e).slice(0,100)}));
  const hasS=s.ids?.includes('survivalStartR600'),hasC=s.ids?.includes('cinemaStartR461'),title=s.ids?.includes('campaignNew54')||s.ids?.includes('campaignResume54');
  const row={profile:name,label,fn:r,title,hasS,hasC,...s,errs:errs.splice(0)};log.push(row);console.log((title&&!(hasS&&hasC)?'MISSING ':'ok      ')+name+' | '+label+' | '+JSON.stringify({title,hasS,hasC,open:s.open,started:s.started,ids:s.ids,sErr:s.sErr,cErr:s.cErr,errs:row.errs}).slice(0,900));
  await p.screenshot({path:`${OUT}/${name}-${log.length}.png`}).catch(()=>{});};
 await p.goto(URL,{timeout:120000});await p.waitForFunction(()=>!!document.getElementById('campaignNew54'),null,{timeout:180000});
 await step('첫 화면');
 await step('showTitle() 다시',()=>p.evaluate(()=>{showTitle();return true;}));
 await step('설정 열고 닫기',async()=>{await click(p,'titleSettingsR84');await p.waitForTimeout(800);return p.evaluate(()=>{const c=[...document.querySelectorAll('#panel button')].find(b=>/닫기|돌아가기|처음/.test(b.textContent||''));if(c){c.click();return c.id||c.textContent;}return false;});});
 await step('조작 안내 열고 닫기',async()=>{await click(p,'campaignHelp54');await p.waitForTimeout(800);return click(p,'helpClose');});
 await step('저장 슬롯 열고 닫기',async()=>{await click(p,'slotsOpenTitleR73');await p.waitForTimeout(800);return p.evaluate(()=>{const c=[...document.querySelectorAll('#panel button')].find(b=>/닫기|돌아가기|처음/.test(b.textContent||''));if(c){c.click();return c.id||c.textContent;}return false;});});
 await step('무한 생존 → 난이도 창 → 뒤로',async()=>{await click(p,'survivalStartR600');await p.waitForTimeout(800);return p.evaluate(()=>{const c=[...document.querySelectorAll('#panel button')].find(b=>/뒤로|돌아가기|처음|취소/.test(b.textContent||''));if(c){c.click();return c.id||c.textContent;}return [...document.querySelectorAll('#panel button')].map(b=>b.id+':'+b.textContent.trim().slice(0,12));});});
 await step('처음부터 시작 → 영웅 창 → 뒤로',async()=>{await click(p,'campaignNew54');await p.waitForTimeout(1500);const r=await p.evaluate(()=>[...document.querySelectorAll('#panel button')].map(b=>b.id+':'+b.textContent.trim().slice(0,12)).slice(0,30));const ok=await click(p,'heroBack');return {r,ok};});
 await step('처음부터 시작 → 게임 시작',async()=>{await click(p,'campaignNew54');await p.waitForTimeout(1500);const r1=await p.evaluate(()=>[...document.querySelectorAll('#panel button')].map(b=>b.id).filter(Boolean).slice(0,30));
   const go=await p.evaluate(()=>{const c=document.getElementById('heroStart')||[...document.querySelectorAll('#panel button')].find(b=>/시작|선택/.test(b.textContent||'')&&!/처음부터/.test(b.textContent||''));if(c){c.click();return c.id||c.textContent;}return false;});
   await p.waitForFunction(()=>typeof started!=='undefined'&&started&&!loading,null,{timeout:240000}).catch(()=>{});
   for(let i=0;i<20;i++){const st=await p.evaluate(()=>{try{if(typeof storyScene!=='undefined'&&storyScene){storyQueue=[];storyScene=null;storyDone=null;}if(typeof modal!=='undefined'&&modal)closePanel(true);}catch(_){}return {started,loading};});if(st.started&&!st.loading)break;await p.waitForTimeout(1000);}
   return {r1,go};});
 await step('게임 중 메뉴 → 처음 화면(showTitle)',()=>p.evaluate(()=>{window.__STORYWORLD_INTRO_VIDEO_R309__?.skip?.();showTitle();return true;}));
 await step('다시 showTitle()',()=>p.evaluate(()=>{showTitle();return true;}));
 await step('새로고침(저장 있음)',async()=>{await p.reload({timeout:120000});await p.waitForFunction(()=>!!document.getElementById('campaignNew54'),null,{timeout:180000});return true;});
 await ctx.close();await b.close();}
fs.writeFileSync(OUT+'/flow.json',JSON.stringify(log,null,1));
