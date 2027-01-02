// R2490 무한의 탑 완전 3D 의 새 3D 보스 — 층마다 등장·이동·공격 닿는 순간·피격·쓰러짐·다음 층·프레임 시간·오류를 본다(헤드리스 소프트웨어 그리기, 실제 GPU·자연 플레이 아님).
//  SW_URL=http://127.0.0.1:4410/m0/ FLOORS=1,5,7 OUT=<그림 폴더> node r2490-browser.mjs   (FLOORS=all 이면 50층, 한 층 약 30초)
//  시계를 1/30초씩 직접 넘겨 느린 기계에서도 게임 시간대로 본다. FALLBACK=1 이면 새 모델을 막아 옛 모델로 이어지는지 본다.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const HERE=path.dirname(fileURLToPath(import.meta.url)),URL0=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'',FB=!!process.env.FALLBACK,LIST=JSON.parse(fs.readFileSync(HERE+'/floors.json','utf8'));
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
let n2=0,up=false,cool=0,gap=0,side='ArrowLeft';const look=()=>p.evaluate(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state(),q=window.__STORYWORLD_TOWER_DUEL_R4607__.inspect().now,S=[];if(q&&q.T!==undefined){if(q.move)S.push(q.strike-q.T);for(const r of q.ropes)if(r.st==='wind')S.push(r.left);}else if(s.boss&&s.boss.st==='wind')S.push(s.boss.t);return {s,q,near:Math.min(9,...S.filter(v=>v>=0))};});
for(let i=0;i<SEC*30;i++){const L=await look(),h=L.s.hero,b=L.s.boss,d=Math.hypot(h.x-b.x,h.z-b.z);cool-=1/30;gap-=1/30;
 if(cool<=0&&L.near<.17){side=side==='ArrowLeft'?'ArrowRight':'ArrowLeft';await K.down(side);await run(1);await K.press('s');cool=1.15;await shotf();await run(1);await shotf();await K.up(side);i+=2;continue;}
 if(d>2.7&&!up){await K.down('ArrowUp');up=true;}else if(d<=2.4&&up){await K.up('ArrowUp');up=false;}
 if(d<4&&gap<=0&&L.near>.35){await K.press('a');gap=.42;}
 await run(1);await shotf();}
async function shotf(){await paint(true);await run(1,{ms:.01});await p.screenshot({path:`${OUT}/${String(n2++).padStart(4,'0')}.jpg`,type:'jpeg',quality:88});await paint(false);}
const e=await look();console.log(V,x.f,x.name,n2,'hp',e.s.boss.hp,e.s.hero.hp,JSON.stringify(await errNow()),errs.slice(0,3));await b.close();
