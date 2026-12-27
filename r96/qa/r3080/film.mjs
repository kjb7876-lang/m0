// R3080 촬영·확인(헤드리스 소프트웨어 렌더링 — 실제 GPU·자연 플레이 아님): 이야기의 문·탑 쿼터뷰의 보스전을 시계를 손에 쥐고 찍는다.
//  KIND=door|tower ZONES=dist01,dist06 OUT=폴더 [OFF=1 이면 예전 모습] [FPS=15 | SHOTS=1(고른 장면만)] SW_URL=http://127.0.0.1:4480/m0/ node film.mjs
import {createRequire} from 'node:module';import fs from 'node:fs';const {chromium}=createRequire(import.meta.url)('playwright');const E=process.env;
const URL=E.SW_URL||'http://127.0.0.1:4480/m0/',KIND=E.KIND||'door',ZONES=(E.ZONES||'dist01').split(','),OUT=E.OUT||'/tmp/film',FPS=+(E.FPS||15),HERO=E.HERO||'hwando',[W,H]=(E.SIZE||'960,540').split(',').map(Number);
const t0=Date.now(),lg=(...m)=>console.log(((Date.now()-t0)/1000).toFixed(0)+'s',KIND,...m);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
const cx=await b.newContext({viewport:{width:W,height:H}});
await cx.addInitScript(off=>{const o={'storyworld.r183.scene3d':'{"on":false}','storyworld.r1275.unlock':'0','storyworld.r790.npc':'{"on":false}','storyworld.r2951.scenes':'on','storyworld.r2950.impact':'on','storyworld.r2460.firstboss':'on','storyworld.r1396.mob3d':'on','storyworld.r3080.rooms':off?'off':'on'};for(const k in o)localStorage.setItem(k,o[k]);},!!E.OFF);
const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e?.stack||e).slice(0,300)));
await p.goto(URL,{timeout:240000});await p.locator('#campaignNew54').waitFor({timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal)closePanel(true);});
if(KIND==='door'){await p.evaluate(async h=>{await window.__STORYWORLD_SURVIVAL_R600__.start(h,'normal');},HERO);await p.waitForFunction(()=>!loading&&room?.survivalR600,null,{timeout:150000});}
else{await p.locator('#campaignNew54').click({force:true});await p.locator('#slotConfirmR73').click({timeout:30000,force:true});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});await skip();await p.evaluate(h=>{player.hero=h;},HERO);}
lg('booted');fs.mkdirSync(OUT,{recursive:true});
// 시계: hold 이면 게임 시간은 step 이 준 만큼만 흐른다
await p.evaluate(()=>{const raf=window.requestAnimationFrame.bind(window),now=performance.now.bind(performance);let clk=0,hold=false,q=[],id=1;window.requestAnimationFrame=f=>{if(!hold)return raf(s=>hold?q.push([id++,f]):f(performance.now()));q.push([id,f]);return id++;};performance.now=()=>hold?clk:now()+(window.__off||0);
 const g=window.__STORYWORLD_PHASE1__.controller.state.three.renderer,rr=g.render;let mute=false;g.render=function(...a){if(mute)return;return rr.apply(this,a);};
 window.__TF={hold(){clk=performance.now();hold=true;},free(){window.__off=(window.__off||0)+clk-performance.now.call(performance);hold=false;const w=q;q=[];for(const v of w)requestAnimationFrame(v[1]);},step(dt,n,show){for(let i=0;i<n;i++){clk+=dt*1000;mute=!(show&&i===n-1);const w=q;q=[];for(const v of w)v[1](clk);}mute=false;}};});
const wait=(f,a,t=120000)=>p.waitForFunction(f,a,{timeout:t,polling:200});
for(const Z of ZONES){try{
 if(KIND==='door'){await p.evaluate(z=>{const W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__,Z=window.__STORYWORLD_SURVIVAL_R600__;try{Z.skipNarration();}catch(_){}W.qa.idx(W.pure.EAST.findIndex(v=>(v.id||v[0])===z));W.qa.done(7+8*(window.__nz=(window.__nz||0)+1));W.qa.chain(W.pure.EAST.findIndex(v=>(v.id||v[0])===z),0,0);},Z);await p.waitForTimeout(600);
  await p.evaluate(async()=>{const S=()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__.state(),w0=Date.now();while(Date.now()-w0<40000&&!S().busy&&room.survivalR600.duelR1430!==true){const s=S();player.invincible=1e9;player.x=s.portal.x;player.y=s.portal.y;await new Promise(r=>setTimeout(r,60));}});await wait(()=>room?.survivalR600?.duelR1430===true&&!loading);}
 else{const f=await p.evaluate(z=>window.__STORYWORLD_TOWER_R1431__.qaRoster().findIndex(r=>r.zone===z&&r.nativeId===(window.__STORYWORLD_BOSS_SCENES_R2951__.pure.SCENES[z]?.id||r.nativeId))+1,Z);const go=await p.evaluate(n=>window.__STORYWORLD_TOWER_R1431__.enter({floor:n,view:'quarter'}),f);lg(Z,'floor',f,go);await wait(()=>window.__STORYWORLD_TOWER_R1431__.here()&&!loading);}
 await p.evaluate(()=>__TF.hold());await skip();
 const boss='(KB())';await p.evaluate(()=>{window.__kb=null;window.KB=()=>room.enemies.find(e=>e.boss&&(e.hp>0||e===window.__kb))||window.__kb||room.enemies[0];window.__kb=KB();});
 let n=0,t=0;const log=[],dt=1/30,sub=Math.max(1,Math.round(30/FPS));
 const at=async(sec,ev,shots,tag)=>{if(ev)await p.evaluate(ev);const N=Math.round(sec*30/sub);for(let i=1;i<=N;i++){t+=sub*dt;const take=!E.SHOTS||shots.some(s=>Math.round(s*30/sub)===i);
   const s=await p.evaluate(([dt,n,take])=>{player.hp=maxHP();player.invincible=9;__TF.step(dt,n,take);const e=KB(),R=window.__STORYWORLD_BOSS_ROOMS_R3080__,S=window.__STORYWORLD_BOSS_SCENES_R2951__.inspect(),F=window.__STORYWORLD_FIRST_BOSS_R2460__.inspect(),A=window.__STORYWORLD_SCENE_ATTACKS_R3050__.inspect();return {t:+time.toFixed(2),k:R.kind(),m:S.mode||F.mode||null,act:(A.active||A.now||A.move||{}).name||null,hp:e?Math.round(e.hp/e.maxHp*100):null,rm:room.id+(room.towerR1431?'·탑'+window.__STORYWORLD_TOWER_R1431__.state().phase+(window.__STORYWORLD_TOWER_R1431__.state().doorOpen?'·문':''):room.survivalR600?.duelR1430?'·일기토':'·본진'),err:S.stats?.errors};},[dt,sub,take]);
   if(take){const f=`${OUT}/${Z}-${String(n++).padStart(4,'0')}${E.SHOTS?'-'+tag+s.t:''}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:88});}
   const L=log[log.length-1],k=JSON.stringify([s.k,s.m,s.act,s.rm,s.err]);if(!L||L[1]!==k)log.push([s.t,k,s.hp]);}};
 const near=`(()=>{const e=KB();const d=2.2;player.x=e.x;player.y=e.y+d;})()`;
 await p.evaluate(`(()=>{const e=KB();player.y=Math.min(player.y,e.y+5.5);player.x=e.x;})()`);
 await at(5,null,[.6,1.6,2.8,4.4],'intro');
 await at(1,near,[.6],'near');
 await at(5.5,`(()=>{const e=KB();e.r1346CastT=e.r1346CastT||0;for(const k of ['skillAt','r1346Next','r1346At'])if(k in e)e[k]=0;})()`,[1,2,3,4,5],'fight');
 await at(3,`(()=>{const e=KB();const d=Object.getOwnPropertyDescriptor(e,'hp');Object.defineProperty(e,'hp',{configurable:true,enumerable:true,writable:true,value:e.maxHp*.63});})()`,[.8,1.8,2.7],'turn');
 await at(7.5,`(()=>{const e=KB();e.hp=1;player.invincible=9;window.__STORYWORLD_TOWER_R1431__.here()?window.__STORYWORLD_TOWER_R1431__.qaClear():(()=>{Object.defineProperty(e,'hp',{configurable:true,enumerable:true,writable:true,value:0});killEnemy(e);})();})()`,[.5,1.5,2.6,4,5.4,7],'dead');
 lg(Z,'장면',n,'기록',log.map(l=>l[0]+':'+l[1]+l[2]).join(' | '));
 lg(Z,'rooms',await p.evaluate(()=>JSON.stringify([window.__STORYWORLD_BOSS_ROOMS_R3080__.inspect(),window.__STORYWORLD_BOSS_SCENES_R2951__.inspect().lastError,window.__STORYWORLD_SCENE_ATTACKS_R3050__.inspect()]).slice(0,900)),'page errors',JSON.stringify(errs.splice(0,3)));
 await p.evaluate(()=>__TF.free());
 if(KIND==='door')await wait(()=>room?.survivalR600&&room.survivalR600.duelR1430!==true&&!loading,null,60000);
}catch(e){lg(Z,'FAIL',String(e).slice(0,400),JSON.stringify(errs.slice(0,2)));await p.screenshot({path:`${OUT}/${Z}-fail.jpg`,type:'jpeg'}).catch(()=>{});break;}}
await b.close();
