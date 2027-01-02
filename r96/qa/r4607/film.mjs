// R2490 무한의 탑 완전 3D 의 새 3D 보스 — 층마다 등장·이동·공격 닿는 순간·피격·쓰러짐·다음 층·프레임 시간·오류를 본다(헤드리스 소프트웨어 그리기, 실제 GPU·자연 플레이 아님).
//  SW_URL=http://127.0.0.1:4410/m0/ FLOORS=1,5,7 OUT=<그림 폴더> node r2490-browser.mjs   (FLOORS=all 이면 50층, 한 층 약 30초)
//  시계를 1/30초씩 직접 넘겨 느린 기계에서도 게임 시간대로 본다. FALLBACK=1 이면 새 모델을 막아 옛 모델로 이어지는지 본다.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const HERE=path.dirname(fileURLToPath(import.meta.url)),URL0=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'',FB=!!process.env.FALLBACK,want=process.env.FLOORS||'1';
let fail=0,n=0;const ok=(m,c,x)=>{n++;if(!c)fail++;if(!c||process.env.VERBOSE)console.log(c?'PASS':'FAIL',m,x===undefined?'':JSON.stringify(x).slice(0,500));};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),p=await(await b.newContext({viewport:{width:800,height:450}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
if(FB)await p.route('**/assets/r1590/*boss*',r=>r.abort());
// 사진을 찍지 않는 장면은 화소 칠하기만 건너뛴다(게임·three 의 계산과 셰이더 만들기는 그대로 돈다). 소프트웨어 그리기에서 한 장면 .3초 → .02초
await p.addInitScript(()=>{window.__paint=true;for(const f of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const P=WebGL2RenderingContext.prototype,w=P[f];P[f]=function(){if(window.__paint)return w.apply(this,arguments);};}
 localStorage.setItem('storyworld.r1396.mob3d','on');localStorage.setItem('storyworld.r1487.towerView','full3d');});
await p.goto(URL0,{waitUntil:'domcontentloaded',timeout:120000});await p.locator('#campaignNew54').click({timeout:240000});await p.locator('#slotConfirmR73').click({timeout:60000});await p.waitForFunction(()=>started&&!loading,null,{timeout:240000});
const skip=()=>p.evaluate(()=>{for(let i=0;i<160&&storyScene;i++)advanceScene();if(modal&&!window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active&&!document.getElementById('r1487Card'))closePanel(true);});
await skip();await p.evaluate(async()=>{await window.__STORYWORLD_CHEAT777__.activate('777');});await p.waitForFunction(()=>!loading,null,{timeout:120000});await skip();
await p.evaluate(()=>{const T=window.__STORYWORLD_TOWER_FULL3D_R1487__,N=window.__STORYWORLD_TOWER_BOSS3D_R2490__,real=performance.now.bind(performance),raf=window.requestAnimationFrame.bind(window),Q=[],V={ms:real(),off:0,on:false};
 performance.now=()=>V.on?V.ms:real()+V.off;window.requestAnimationFrame=cb=>{if(V.on){Q.push(cb);return Q.length;}return raf(()=>cb(performance.now()));};/* 장면 시각도 넘긴 시계와 이어지게(브라우저 시각을 그대로 주면 게임 시간이 거꾸로 간다) */
 window.__clk={hold(v){if(v===V.on)return;if(v){V.ms=real()+V.off;V.on=true;}else{V.off=V.ms-real();V.on=false;for(const cb of Q.splice(0))raf(()=>cb(performance.now()));}},
  /* n 장면을 넘기며 장면마다 보스 상태를 적는다 */
  run(n,o={}){const L=[];for(let i=0;i<n;i++){V.ms+=o.ms||1000/30;const t=real();for(const cb of Q.splice(0))cb(V.ms);const dt=real()-t,s=T.state(),q=N.inspect().boss,k=T.inspect();L.push({ms:dt,active:s.active,phase:s.phase,st:s.boss&&s.boss.st,pat:s.boss&&s.boss.pat,x:s.boss&&s.boss.x,z:s.boss&&s.boss.z,hp:s.boss&&s.boss.hp,hero:s.hero&&s.hero.hp,q});if(o.until&&new Function('s','return '+o.until)(L[L.length-1]))break;}return L;}};});
const run=(n,o)=>p.evaluate(([n,o])=>window.__clk.run(n,o),[n,o||{}]),qa=(f,...a)=>p.evaluate(([f,a])=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa[f](...a),[f,a]),st=()=>p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state()),hold=v=>p.evaluate(v=>window.__clk.hold(v),v);
const paint=v=>p.evaluate(v=>{window.__paint=v;},v);
const shot=async(f,k)=>{if(!OUT)return;await paint(true);await run(1,{ms:.01});fs.mkdirSync(OUT,{recursive:true});await p.screenshot({path:`${OUT}/${String(f).padStart(2,'0')}-${k}.jpg`,type:'jpeg',quality:86});await paint(false);};
const errNow=()=>p.evaluate(()=>{const a=window.__STORYWORLD_TOWER_FULL3D_R1487__.inspect(),b=window.__STORYWORLD_TOWER_BOSS3D_R2490__.inspect();return {tower:a.stats.errors,boss:b.stats.errors,last:a.lastError||b.lastError};});

const LIST=await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.roster().map((x,i)=>({f:i+1,key:x.key,name:x.name}))),floors=LIST.filter(x=>want==='all'||want.split(',').includes(String(x.f)));
for(const x of floors){try{
 await p.evaluate(f=>window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),x.f);await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:200000});
 await hold(true);await paint(false);await qa('heroInvuln',false);await p.evaluate(()=>{window.__T=window.__STORYWORLD_TOWER_DUEL_R4607__;});
 const look=()=>p.evaluate(()=>{const q=window.__T.inspect();return {now:q.now,err:q.lastError,stats:q.stats,fury:window.__STORYWORLD_BOSS_FURY_R4480__.inspect?.().lastError};});
 await run(40);await qa('heroAt',0,6);await qa('bossAt',0,2.6);await qa('look',0,-.2);
 const seen={};let k=0;
 const go=async(name,cond,max=400)=>{for(let i=0;i<max;i+=2){await qa('heroHp',1);await run(2);const q=await look();if(new Function('n','return '+cond)(q.now||{})){await shot(x.f,(k++)+'-'+name);return q;}}console.log(x.f,'못 봄',name);return look();};
 await go('wind',"n.move&&n.left<.3&&n.left>.05");await go('hit',"n.move&&n.left<=0.02");
 await go('lash',"n.ropes&&n.ropes.some(r=>r.st==='wind'&&r.left<.45&&r.left>.2)");await go('lashhit',"n.ropes&&n.ropes.some(r=>r.st==='wind'&&r.left<.09)");
 await go('open',"n.open");await qa('bossHp',.45);await go('turn',"n.turn");await run(12);await shot(x.f,(k++)+'-turn2');
 await go('two',"n.ropes&&n.ropes.filter(r=>r.st==='wind').length>=2&&n.ropes.some(r=>r.left<.4&&r.left>0)");const q=await go('p2',"n.move&&n.left<.2&&!n.turn");console.log(x.f,x.name,JSON.stringify(q.stats),q.err,q.fury,JSON.stringify(await errNow()));
 await hold(false);await p.evaluate(()=>{window.__STORYWORLD_TOWER_FULL3D_R1487__.leave3d('quarter');return window.__STORYWORLD_TOWER_R1431__.exit?.();});await p.waitForTimeout(800);
}catch(e){console.log(x.f,'ERR',String(e).slice(0,300));await hold(false);}}
console.log('pageerr',errs.slice(0,5));await b.close();
