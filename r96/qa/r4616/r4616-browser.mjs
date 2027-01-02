// R4616 무한의 탑 완전 3D: 앞에 선 영웅을 보스가 덮지 않는지 실제 화면으로 본다(헤드리스 소프트웨어 그리기, 실제 GPU·자연 플레이 아님).
//  SW_URL=http://127.0.0.1:4481/m0/ FLOORS=1,16 DS=1.1,2.4,-2 SX=0,1 OUT=<그림 폴더> node r4616-browser.mjs
//  DS = 영웅이 보스 앞으로 떨어진 거리(음수 = 뒤), SX = 옆으로 비킨 거리. 깊이 값 넷이 모두 수인지 재고 장면마다 그림을 남긴다
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const HERE=path.dirname(fileURLToPath(import.meta.url)),URL0=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'',FB=!!process.env.FALLBACK,LIST=JSON.parse(fs.readFileSync(HERE+'/../r2490/floors.json','utf8'));
const want=process.env.FLOORS||'1',floors=LIST.filter(x=>want==='all'||want.split(',').includes(String(x.f)));
let fail=0,n=0;const ok=(m,c,x)=>{n++;if(!c)fail++;if(!c||process.env.VERBOSE)console.log(c?'PASS':'FAIL',m,x===undefined?'':JSON.stringify(x).slice(0,500));};
const b=await chromium.launch({args:['--disable-dev-shm-usage']}),p=await(await b.newContext({viewport:{width:1120,height:630}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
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

/* 사람처럼 진짜 키로 싸우는 짧은 장면. MODE=on|off SEC=초 OUT=폴더 */
const V=process.env.MODE||'on',SEC=+process.env.SEC||12,K=p.keyboard,x=floors[0];fs.mkdirSync(OUT,{recursive:true});
await p.evaluate(v=>window.__STORYWORLD_TOWER_DUEL_R4607__.set(v==='on'),V);
await p.evaluate(f=>window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),x.f);await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:200000});
await hold(true);await paint(false);await run(45);await qa('heroAt',0,6);await qa('bossAt',0,1.5);await qa('look',0,-.2);await qa('bossHp',+(process.env.HP||.56));await qa('heroHp',1);
await K.press('5');await run(6);if(!(await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().lockOn)))throw Error('보스 고정이 안 켜짐');

const D=(process.env.DS||'2.4,1.6,1.1,.7').split(',').map(Number),yaw=+(process.env.YAW||0);
for(const d of D)for(const sx of (process.env.SX||'0').split(',').map(Number)){await p.evaluate(([d,sx])=>{const q=window.__STORYWORLD_TOWER_FULL3D_R1487__.qa;q.bossAt(0,0);q.heroAt(sx,d);},[d,sx]);await run(3);await qa('bossAt',0,0);await qa('heroAt',sx,d);await run(1,{ms:5});const r=await p.evaluate(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return [s.hero.x,s.hero.z,s.boss.x,s.boss.z,s.boss.st];});const seat=await p.evaluate(()=>window.__STORYWORLD_TOWER_BOSS3D_R2490__.inspect().boss?.seat);ok('깊이 값 넷이 모두 수 '+[x.f,d,sx],seat&&seat.length===4&&seat.every(v=>typeof v==='number'&&isFinite(v)),seat);ok('판이 늘 맨 앞은 아님 '+[x.f,d,sx],seat&&seat[0]>.5,seat);console.log(d,sx,JSON.stringify(r));await shot(x.f,(process.env.TAG||'t')+'-'+d+'_'+sx);}
{const e=await errNow();ok('오류 없음',!e.tower&&!e.boss&&!errs.length,{e,errs});}await b.close();console.log('R4616 browser: '+(n-fail)+'/'+n);process.exit(fail?1:0);
