// R1491 시작화면 모드 단추 자기복구 검사 — 단추를 지워도 처음 화면에서만 다시 붙고, 다른 창·게임 중엔 붙지 않는지 본다(헤드리스).
import {createRequire} from 'node:module';import fs from 'node:fs';const req=createRequire(import.meta.url);const pw=req('playwright');const {devices}=pw;
const URL=process.env.SW_URL||'http://127.0.0.1:4396/m0/';const OUT=process.env.OUT||'r1491-out';fs.mkdirSync(OUT,{recursive:true});
const PROFILES=[['chromium-pc','chromium',{viewport:{width:1280,height:720}}],['webkit-iphone','webkit',{...devices['iPhone 13']}]];
const st=p=>p.evaluate(()=>{const panel=document.getElementById('panel'),modal=document.getElementById('modal');const all=panel?[...panel.querySelectorAll('button')]:[];const ids=all.map(b=>b.id).filter(Boolean);
 const cnt=id=>document.querySelectorAll('#'+id).length;const s=document.getElementById('survivalStartR600'),c=document.getElementById('cinemaStartR461');
 const S=window.__STORYWORLD_SURVIVAL_R600__?.inspect?.(),C=window.__STORYWORLD_CINEMA_RUN_R461__?.inspect?.();
 return {open:!!modal&&!modal.classList.contains('hidden'),title:ids.includes('campaignNew54'),nS:cnt('survivalStartR600'),nC:cnt('cinemaStartR461'),
  order:(s&&c)?!!(s.compareDocumentPosition(c)&Node.DOCUMENT_POSITION_FOLLOWING):null,sCls:s?.className||'',cCls:c?.className||'',sVis:s?s.getBoundingClientRect().height>0:null,cVis:c?c.getBoundingClientRect().height>0:null,
  heals:[S?.stats?.titleHeals||0,C?.stats?.titleHeals||0],sErr:S?.lastError||null,cErr:C?.lastError||null,started:typeof started!=='undefined'?started:null,head:ids.slice(0,6)};});
const click=(p,id)=>p.evaluate(i=>{const b=document.getElementById(i);if(!b)return false;b.click();return true;},id);
const back=p=>p.evaluate(()=>{for(const id of ['r600Back','settingsClose','slotsBackR73','slotCancelR73','heroBack','helpClose']){const b=document.getElementById(id);if(b){b.click();return id;}}const c=[...document.querySelectorAll('#panel button')].find(b=>/닫기|돌아가기|뒤로|취소/.test(b.textContent||'')&&!/처음부터/.test(b.textContent||''));if(c){c.click();return c.id||c.textContent.trim();}return false;});
let fails=0;
for(const [name,engine,opts] of PROFILES){const b=await pw[engine].launch();const ctx=await b.newContext(opts);
 await ctx.addInitScript(()=>{try{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));}catch(_){}});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e&&e.stack||e).slice(0,400)));
 const check=async(label,fn,expect,wait=2500)=>{let r=null;try{r=fn?await fn():null;}catch(e){r='EX '+String(e).slice(0,200);}await p.waitForTimeout(wait);const s=await st(p).catch(e=>({err:String(e)}));
  const ok=expect(s)&&errs.length===0;if(!ok)fails++;console.log((ok?'ok   ':'FAIL ')+name+' | '+label+' | '+JSON.stringify({r,...s,errs:errs.splice(0)}).slice(0,900));};
 await p.goto(URL,{timeout:120000});await p.waitForFunction(()=>!!document.getElementById('campaignNew54'),null,{timeout:180000});
 const full=s=>s.title&&s.nS===1&&s.nC===1&&s.order===true&&s.sVis&&s.cVis;
 await check('첫 화면',null,full);
 await check('두 단추 지움 → 다시 붙음',()=>p.evaluate(()=>{document.getElementById('survivalStartR600')?.remove();document.getElementById('cinemaStartR461')?.remove();return true;}),s=>full(s)&&s.heals[0]>=1&&s.heals[1]>=1);
 await check('영화 단추만 지움 → 다시 붙음',()=>p.evaluate(()=>{document.getElementById('cinemaStartR461')?.remove();return true;}),s=>full(s));
 await check('무한 생존만 지움 → 다시 붙음',()=>p.evaluate(()=>{document.getElementById('survivalStartR600')?.remove();return true;}),s=>full(s));
 await check('다시 붙은 무한 생존 누름 → 난이도 창(모드 단추 없어야)',()=>click(p,'survivalStartR600'),s=>!s.title&&s.nS===0&&s.nC===0);
 await check('난이도 창 뒤로 → 처음 화면',()=>back(p),full);
 await check('설정 창에선 안 붙음',()=>click(p,'titleSettingsR84'),s=>!s.title&&s.nS===0&&s.nC===0);
 await check('설정 닫기 → 처음 화면',()=>back(p),full);
 await check('저장 슬롯 창에선 안 붙음',()=>click(p,'slotsOpenTitleR73'),s=>!s.title&&s.nS===0&&s.nC===0);
 await check('슬롯 닫기 → 처음 화면',()=>back(p),full);
 await check('showTitle() 여러 번 → 중복 없음',()=>p.evaluate(()=>{showTitle();showTitle();showTitle();return true;}),full);
 await check('다시 붙은 영화 모드 누름 → 다음 창(모드 단추 없어야)',()=>p.evaluate(()=>{document.getElementById('cinemaStartR461')?.remove();return true;}).then(()=>p.waitForTimeout(1600)).then(()=>click(p,'cinemaStartR461')),s=>!s.title&&s.nS===0&&s.nC===0);
 await check('뒤로 → 처음 화면',async()=>{const r=[];for(let i=0;i<3;i++){const t=await p.evaluate(()=>!!document.getElementById('campaignNew54'));if(t)break;r.push(await back(p));await p.waitForTimeout(700);}return r;},full);
 if(engine==='chromium'){
 await check('처음부터 시작 → 게임 진입 → 게임 중엔 안 붙음',async()=>{const path=[];await click(p,'campaignNew54');await p.waitForTimeout(1500);
   for(let i=0;i<4;i++){const id=await p.evaluate(()=>{for(const k of ['slotConfirmR73','heroStart']){const b=document.getElementById(k);if(b&&!b.disabled){b.click();return k;}}const c=[...document.querySelectorAll('#panel button')].find(b=>/시작|선택/.test(b.textContent||'')&&!/처음부터|무한|영화/.test(b.textContent||''));if(c){c.click();return c.id||c.textContent.trim();}return null;});path.push(id);if(!id)break;await p.waitForTimeout(1500);if(await p.evaluate(()=>typeof started!=='undefined'&&started))break;}
   await p.waitForFunction(()=>typeof started!=='undefined'&&started&&!loading,null,{timeout:240000}).catch(()=>{});
   for(let i=0;i<20;i++){const x=await p.evaluate(()=>{try{window.__STORYWORLD_INTRO_VIDEO_R309__?.skip?.();if(typeof storyScene!=='undefined'&&storyScene){storyQueue=[];storyScene=null;storyDone=null;}if(typeof modal!=='undefined'&&modal)closePanel(true);}catch(_){}return {started,loading};});if(x.started&&!x.loading)break;await p.waitForTimeout(1000);}
   return path;},s=>s.started===true&&s.nS===0&&s.nC===0,4000);
 await check('게임 중 메뉴 열어도 안 붙음',()=>p.evaluate(()=>{if(typeof showMenu==='function'){showMenu();return true;}return 'no showMenu';}),s=>s.started===true&&s.nS===0&&s.nC===0);
 await check('메뉴 → 처음 화면(showTitle)',()=>p.evaluate(()=>{showTitle();return true;}),full);
 } else console.log('skip  '+name+' | 게임 진입은 크로뮴에서만(헤드리스 웹킷은 게임 로딩 중 메모리로 죽음)');
 await p.screenshot({path:`${OUT}/${name}-end.png`}).catch(()=>{});
 await ctx.close();await b.close();}
console.log('FAILS '+fails);process.exit(fails?1:0);
