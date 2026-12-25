// R2490 무한의 탑 완전 3D 의 새 3D 보스 — 층마다 등장·이동·공격 닿는 순간·피격·쓰러짐·다음 층·프레임 시간·오류를 본다(헤드리스 소프트웨어 그리기, 실제 GPU·자연 플레이 아님).
//  SW_URL=http://127.0.0.1:4410/m0/ FLOORS=1,5,7 OUT=<그림 폴더> node r2490-browser.mjs   (FLOORS=all 이면 50층, 한 층 약 30초)
//  시계를 1/30초씩 직접 넘겨 느린 기계에서도 게임 시간대로 본다. FALLBACK=1 이면 새 모델을 막아 옛 모델로 이어지는지 본다.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
let chromium;try{({chromium}=createRequire(import.meta.url)('playwright'));}catch(_){({chromium}=createRequire('/opt/node-tools/node_modules/')('playwright'));}
const HERE=path.dirname(fileURLToPath(import.meta.url)),URL0=process.env.SW_URL||'http://127.0.0.1:4410/m0/',OUT=process.env.OUT||'',FB=!!process.env.FALLBACK,LIST=JSON.parse(fs.readFileSync(HERE+'/floors.json','utf8'));
const want=process.env.FLOORS||'1',floors=LIST.filter(x=>want==='all'||want.split(',').includes(String(x.f)));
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
const table=[];
for(const x of floors){const T0=Date.now(),tag=x.f+'층 '+x.name;try{
 await p.evaluate(f=>window.__STORYWORLD_TOWER_R1431__.enter({floor:f}),x.f);await p.waitForFunction(()=>{const s=window.__STORYWORLD_TOWER_FULL3D_R1487__.state();return s.active&&s.phase==='fight';},null,{timeout:150000});
 await hold(true);await paint(false);await qa('heroInvuln',true);await qa('freezeBoss',false);/* 앞 층에서 멈춰 둔 채로 들어오지 않게 */const ins=await p.evaluate(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.inspect().bossModel);
 if(FB){ok(tag+': 새 모델을 못 받으면 옛 모델로 싸움이 이어짐',ins&&!ins.r1590,ins);const L=await run(30);ok(tag+': 싸움이 돌아감',L.every(s=>s.active),L.at(-1));}
 else{
  ok(tag+': 새 모델',ins&&ins.r1590,ins);
  let L=await run(45);const a=L.at(-1).q;ok(tag+': 등장해 서 있음',a&&a.visible&&a.scale>0,a);
  // 이동: 멀리 세우면 영웅에게 걸어온다. 걷는 동작이 흐르고(멈춘 채 미끄러지지 않음) 거리가 줄어든다
  await qa('freezeBoss',false);await qa('heroAt',0,6);await qa('bossAt',0,-6);await qa('look',0,-.2);L=await run(40);
  const mv=L.filter(s=>s.st==='chase'&&s.q&&s.q.pose==='walk'),gone=Math.hypot(L.at(-1).x-L[0].x,L.at(-1).z-L[0].z),still=mv.filter((s,i)=>i&&s.q.t===mv[i-1].q.t).length;// 이어진 두 장면의 동작 시각이 같으면 굳은 것(걸음이 딱 20장면마다 되풀이되는 보스가 있어 '서로 다른 값의 수'로 재면 안 된다)
  const ranged=L.some(s=>s.st==='wind');
  ok(tag+': 걸어서 다가옴',gone>.5&&mv.length>=5&&still<=1,{t:mv.map(s=>s.q.t).slice(0,24),gone:+gone.toFixed(2),walk:mv.length,still,ranged,poses:[...new Set(L.map(s=>s.q&&s.q.pose))]});await shot(x.f,'walk');
  // 공격 셋: 예고가 끝나는 장면에 동작도 닿는 순간이어야 한다(한 장면 = 1/30초, 두 장면까지)
  for(const act of ['swing','slam','volley']){await qa('freezeBoss',true);await run(24);await qa('heroAt',.4,2.4);await qa('bossAt',0,-.4);await qa('look',.32,-.14);await run(4);await qa('freezeBoss',false);await qa('heroHp',1);await p.evaluate(a=>window.__STORYWORLD_TOWER_FULL3D_R1487__.qa.bossAct(a),act);
   const W=await run(80,{until:"s.st!=='wind'"}),q=W.at(-1).q,d=q&&q.hit!=null&&q.t!=null?q.t-q.hit:null;ok(tag+': '+act+' 동작이 피해 순간에 닿음',W.length>4&&q&&/^(atk|cast)/.test(q.pose||'')&&d!=null&&Math.abs(d)<=.12,{len:W.length,d,q});await run(1);await shot(x.f,act);}
  // 피격
  await qa('freezeBoss',true);await run(30);const h0=(await st()).boss.hp;await qa('hurtBoss',.03);L=await run(6);ok(tag+': 맞으면 체력이 줄고 번쩍임',L.at(-1).hp<h0&&L.some(s=>s.q.flash>0),{h0,h1:L.at(-1).hp,fl:L.map(s=>s.q.flash)});
  // 프레임 시간(자바스크립트 몫)
  L=await run(24);const ms=L.map(s=>s.ms).sort((a,b)=>a-b),mid=ms[12],top=ms[23];ok(tag+': 한 장면 계산 가운데값 ≤16ms',mid<=16,{mid,top});
  // 쓰러짐 → 층 클리어
  await qa('bossHp',.004);await run(36);await qa('hurtBoss',.05);L=await run(20);const dq=L.at(-1);ok(tag+': 쓰러지는 동작',dq.phase==='won'&&dq.q&&dq.q.pose==='death',{ph:dq.phase,pose:dq.q&&dq.q.pose});await shot(x.f,'death');
  L=await run(200,{until:'!s.active'});ok(tag+': 쓰러짐이 끝나면 완전 3D 가 닫힘',!L.at(-1).active,{frames:L.length});
  await hold(false);await paint(true);await p.waitForFunction(()=>window.__STORYWORLD_TOWER_R1431__.state().phase==='cleared',null,{timeout:30000}).catch(()=>{});
  const c=await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.state());ok(tag+': 층 클리어(다음 층 문 열림)',c.phase==='cleared',{ph:c.phase,f:c.floor});
  table.push({f:x.f,name:x.name,ms:+mid.toFixed(1),top:+top.toFixed(1)});
 }
 const e=await errNow();ok(tag+': 오류 0',!e.tower&&!e.boss&&!errs.length||FB&&!errs.length,{...e,errs:errs.slice(0,2)});
 }catch(e){ok(tag+': 끝까지 돎',false,String(e).slice(0,300));}
 try{await hold(false);await paint(true);await p.evaluate(()=>window.__STORYWORLD_TOWER_R1431__.exit());await p.waitForFunction(()=>!window.__STORYWORLD_TOWER_R1431__.state().active&&!loading,null,{timeout:90000});await skip();}catch(e){ok(tag+': 탑에서 나옴',false,String(e).slice(0,200));}
 console.log('·',tag,((Date.now()-T0)/1000).toFixed(0)+'초',JSON.stringify(table.at(-1)||{}));}
if(!FB){const f=await p.evaluate(()=>window.__STORYWORLD_TOWER_BOSS3D_R2490__.inspect().stats);ok('다 쓴 보스는 메모리에서 치움',f.built-f.freed<=1,f);}
await b.close();console.log(fail?`R2490 브라우저 검사 실패 ${fail}/${n}`:`R2490 브라우저 검사 통과 ${n}/${n}`);process.exit(fail?1:0);
