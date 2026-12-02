// R1422 W 선입력 실제 엔진 추적(헤드리스): 대기 .1초 남기고 W → 게임 시간마다 ready·기억·통계.
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);let chromium;for(const p of ['playwright','/opt/node22/lib/node_modules/playwright','/opt/node-tools/node_modules/playwright']){try{({chromium}=req(p));break;}catch(_){}}
const URL=process.env.SW_URL||'http://127.0.0.1:4397/m0/';
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:640,height:360}});await ctx.addInitScript(()=>{localStorage.setItem('storyworld.r1275.unlock','0');localStorage.setItem('storyworld.r663.skillgrowth','{"on":false}');});// 레벨·점수 잠금 끄기(W·E·R 을 쓸 수 있게) — 선입력만 보려는 시험
const p=await ctx.newPage();
const skip=()=>p.evaluate(()=>{for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
await p.goto(URL);await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click();
await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();
await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:90000});await skip();
const o=await p.evaluate(async()=>{const F=window.__STORYWORLD_FEEL_R1421__,G=window.__STORYWORLD_SKILL_GROWTH_R663__,open={};for(const sl of ['w','e','r'])open[sl]=!G?.locked?.(sl,player);const slot=['w','e','r'].find(sl=>open[sl]);if(!slot)return {open,none:true};const KC={w:'KeyW',e:'KeyE',r:'KeyR'}[slot],k=player.hero+':'+slot,log=[];const c0=window.__STORYWORLD_WER__.inspect().casts.length;const waitG=s=>new Promise(r=>{const t0=time;const f=()=>(time>t0+s)?r():setTimeout(f,20);f();});
 const W=window.__STORYWORLD_WER__,cnt=()=>W.inspect().casts.length;const base={};
 await waitG(.2);player.storyWER.ready[k]=0;{const a=cnt();document.body.dispatchEvent(new KeyboardEvent('keydown',{key:slot,code:KC,bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keyup',{key:slot,code:KC,bubbles:true}));base.keyReady={casts:cnt()-a,readyAfter:+(player.storyWER.ready[k]-time).toFixed(2)};}
 await waitG(.2);player.storyWER.ready[k]=0;{const a=cnt();let r;try{r=W.cast(slot);}catch(e){r='err '+e;}base.apiReady={ret:r,casts:cnt()-a,readyAfter:+(player.storyWER.ready[k]-time).toFixed(2)};}
 base.path=W.defs?.[player.hero]?.[slot]?true:false;
 await waitG(1.2);window.__evlog=[];window.addEventListener('keydown',ev=>{window.__evlog.push({b:true,key:ev.key,code:ev.code,dp:ev.defaultPrevented,t:+time.toFixed(3),ready:+(player.storyWER.ready[k]).toFixed(3),anim:player.skillAnim,modal:!!modal});});document.addEventListener('keydown',ev=>{window.__evlog.push({doc:true,key:ev.key,r:!!ev.__r1422});},true);player.storyWER.ready[k]=time+.1;const t0=time;
 document.body.dispatchEvent(new KeyboardEvent('keydown',{key:slot,code:KC,bubbles:true}));document.body.dispatchEvent(new KeyboardEvent('keyup',{key:slot,code:KC,bubbles:true}));
 const seen=[];const orig=window.dispatchEvent;
 for(let i=0;i<40;i++){log.push({dt:+(time-t0).toFixed(3),ready:+(player.storyWER.ready[k]-t0).toFixed(3),pend:F.inspect().pending&&F.inspect().pending.kind,stats:JSON.stringify(F.inspect().stats),err:F.inspect().lastError});await new Promise(r=>setTimeout(r,30));if(time-t0>.6)break;}
const casts=window.__STORYWORLD_WER__.inspect().casts.length-c0;
 return {ev:window.__evlog,t0,hero:player.hero,base,open,slot,casts,log:log.filter((x,i)=>i<12),modal:!!modal,act:document.activeElement?.tagName};});
console.log(JSON.stringify(o));await b.close();
