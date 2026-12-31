// R4250 무한생존 한 지역(일곱 물결)을 게임 시계로 끝까지 돌리며 싸움의 값을 잰다(그리기는 하지 않음, 자동 전투. 손맛 확인이 아니다, CI 밖).
//  SW_URL FEW=0|1 HERO=hwando DIFF=normal REGION=0 WAVES=7 SEED=1 LV=0(미리 줄 경험치) MAX=400(게임 초)
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',few=E.FEW==='1',HERO=E.HERO||'hwando',DIFF=E.DIFF||'normal';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),ctx=await b.newContext({viewport:{width:960,height:540}});
await ctx.addInitScript(([few,seed])=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));localStorage.setItem('storyworld.r1396.mob3d','off');localStorage.setItem('storyworld.r4250.few',JSON.stringify({on:few}));let s=seed*7919;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};},[few,+(E.SEED||1)]);
const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});
await p.evaluate(([h,d])=>{window.__STORYWORLD_SURVIVAL_R600__.start(h,d);},[HERO,DIFF]);
const inn=()=>p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__;return Z.here()&&!loading&&Z.state().ready;},null,{timeout:240000,polling:200});await inn();
if(+E.REGION>0){await p.evaluate(i=>{window.__STORYWORLD_SURVIVAL_R600__.qaGo(i);},+E.REGION);await p.waitForTimeout(500);await inn();}
await p.evaluate(([lv,reg])=>{window.requestAnimationFrame=()=>0;let clk=performance.now();const c0=clk,d0=Date.now();performance.now=()=>clk;Date.now=()=>d0+clk-c0;const Z=window.__STORYWORLD_SURVIVAL_R600__,W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__,HD=window.__STORYWORLD_HERO_DEFENSE_R720__;
 const M=window.__m={t0:time,hurt:0,hits:0,core:0,xp:0,alive:[],near:[],atk:[],cast:0,waves:[],kills0:Z.state().kills,idle:0,n:0,left0:HD?.state?.()?.crystals??0};if(lv>0)Z.qaCredit(lv);
 {const q=W.qa;if(reg>0){q.done?.(reg*7);q.rest?.(0);}}
 const c1=Z.wings.creditGems;let last=player.hp,wn=W.state().w.n,wt=time;const seen=new WeakSet();
 const g0=gainXP;gainXP=function(v,...a){if(Number.isFinite(+v))M.raw=(M.raw||0)+ +v;return g0.call(this,v,...a);};
 const h0=hurt;hurt=function(d,src,...a){const was=player.hp,r=h0.call(this,d,src,...a);if(player.hp<was){M.hurt+=(was-player.hp)/maxHP();M.hits++;}player.hp=maxHP();return r;};
 window.__step=n=>{for(let i=0;i<n;i++){clk+=1000/60;if(modal){const c=document.getElementById('r600Pick0');if(c)c.click();else closePanel(true);}if(Z.narr().playing)Z.skipNarration();if(player.hp<maxHP())player.hp=maxHP();const s=Z.state(),co=s.core.hp;keys.add('attack');auto=true;tick(1/60);const s2=Z.state();if(s2.core.hp<co)M.core+=co-s2.core.hp;if(s2.core.hp<s2.core.stats.max*.6)Z.qaCoreHp(s2.core.stats.max);
   M.n++;let al=0,nr=0,at=0;for(const e of room.enemies)if(e.hp>0&&!e.deadRecorded&&e.survivalR600&&!e.r1430Nest&&!e.r1430Hunt){al++;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d<7)nr++;if(d<7&&(e.attack&&!e.attack.committed||e.r1210?.mode==='windup'||e.r4250Skill?.mode==='windup'))at++;const c=e.r1210?.mode||e.r4250Skill?.mode;if(c==='windup'&&!seen.has(e.r1210?.aim||e.r4250Skill)){seen.add(e.r1210?.aim||e.r4250Skill);M.cast++;}}
   M.alive.push(al);M.near.push(nr);M.atk.push(at);if(!nr)M.idle++;
   const w=W.state().w;if(w.n!==wn){M.waves.push([wn,+(time-wt).toFixed(1)]);wn=w.n;wt=time;}}
  return {n:W.state().w.n,t:time-M.t0,ph:W.state().w.phase,reg:Z.state().i};};},[+(E.LV||0),+(E.REGION||0)]);
const reg0=+(E.REGION||0),max=+(E.MAX||400),n0=await p.evaluate(()=>__STORYWORLD_SURVIVAL_WINGS_R1430__.state().w.n);let s;
do{s=await p.evaluate(()=>__step(120));await p.waitForTimeout(2);}while(s.t<max&&s.n<n0+ +(E.WAVES||7)&&s.reg===reg0);
console.log(JSON.stringify(await p.evaluate(([few,s])=>{const M=__m,Z=window.__STORYWORLD_SURVIVAL_R600__,avg=a=>+(a.reduce((x,y)=>x+y,0)/Math.max(1,a.length)).toFixed(2),q=(a,k)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*k)];const S=Z.wings.S(),F=window.__STORYWORLD_SURVIVAL_FEW_R4250__;
 return {few,zone:room.id,sec:+s.t.toFixed(0),end:s,kills:Z.state().kills-M.kills0,lv:S.lv,xpRaw:Math.round(M.raw||0),crystals:Math.round((window.__STORYWORLD_HERO_DEFENSE_R720__?.state?.()?.crystals??0)-M.left0),heroLossPerMin:+(M.hurt*100/s.t*60).toFixed(0),hits:M.hits,corePerMin:Math.round(M.core/s.t*60),alive:[avg(M.alive),Math.max(...M.alive)],near:[avg(M.near),q(M.near,.95)],windups:[avg(M.atk),Math.max(...M.atk)],casts:M.cast,idle:+(M.idle/M.n*100).toFixed(0),waves:M.waves,sur:window.__STORYWORLD_SURVIVAL_SURGE_R2990__.inspect().stats,insp:F?.inspect?.()};},[few,s])));
if(errs.length)console.log('오류',errs.slice(0,3));await b.close();
