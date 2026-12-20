// R1430 본진 방어전·동 포탈 일기토 — 헤드리스 브라우저 검사(소프트웨어 렌더링. 그래픽·GPU·실기기 손맛은 미검증).
//  SW_URL(기본 http://127.0.0.1:4410/m0/) · SHOT(스크린샷 폴더) · ONLY=A,B,…(갈래 고르기)
import {createRequire} from 'node:module';import fs from 'node:fs';const req=createRequire(import.meta.url);const {chromium}=req('playwright');
const E=process.env,URL=E.SW_URL||'http://127.0.0.1:4410/m0/',SHOT=E.SHOT||'',ONLY=(E.ONLY||'A,B,C,D,E,F,G').split(',');
let fails=0,n=0;const check=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const b=await chromium.launch();
async function open(on,vw=640,vh=360){const ctx=await b.newContext({viewport:{width:vw,height:vh}});
 await ctx.addInitScript(on=>{localStorage.setItem('storyworld.r183.scene3d',JSON.stringify({on:false}));if(!on)localStorage.setItem('storyworld.r1430.wings',JSON.stringify({on:false}));/* 사용자 12-07 07:57Z: 본진 방어전이 기본 → 켠 쪽은 아무 값도 넣지 않고(기본), 끈 쪽만 끄기 스위치를 넣는다 */},on);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,300)));
 await p.goto(URL,{timeout:180000});await p.locator('#campaignNew54').waitFor({timeout:180000});return {ctx,p,errs,A:(f,a)=>p.evaluate(f,a)};}
const ready=p=>p.waitForFunction(()=>{const Z=window.__STORYWORLD_SURVIVAL_R600__,W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;return Z.here()&&!loading&&Z.state().ready&&!(W.state().busy);},null,{timeout:240000,polling:200});
// 페이지 안 도우미: 게임 시간을 secs 만큼 직접 돌린다(강화 창은 첫 카드로 넘김, 영웅 체력 유지).
const HELP=()=>{window.__q1430={run:async(secs,each)=>{const t0=time,T0=performance.now();let k=0;while(time-t0<secs&&performance.now()-T0<90000){if(modal){const bt=document.getElementById('r600Pick0');if(bt){bt.click();continue;}}
   if(!window.__q1430.keepNarr&&window.__STORYWORLD_SURVIVAL_R600__.narr().playing)window.__STORYWORLD_SURVIVAL_R600__.skipNarration();if(each)each();player.hp=maxHP();tick(1/30);if(++k%8===0)await new Promise(r=>setTimeout(r,0));}return time-t0;},
  live:e=>e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead',stand:async()=>{const q=window.__q1430,W=q.W(),s=W.state(),t0=time;while(time-t0<3&&!W.state().busy&&room.survivalR600.duelR1430!==true)await q.run(.1,()=>{player.x=s.portal.x;player.y=s.portal.y;});},W:()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__,Z:()=>window.__STORYWORLD_SURVIVAL_R600__};};
async function start(o,diff='easy'){await o.p.locator('#survivalStartR600').click();return o;}

// ── A. 기본(끔): 예전 방식 그대로(회귀) ──
if(ONLY.includes('A')){const o=await open(false);await start(o);
 const box=await o.p.locator('#r1430Wings').count();check(box===0,'A 난이도 창에 따로 켜는 칸 없음(사용자 12-07: 본진 방어전은 기본 방식)');check(await o.A(()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__.enabled()===false),'A 끄기 스위치 {"on":false} 를 넣으면 꺼짐');
 await o.p.locator('[data-r600diff="easy"]').click();await o.p.locator('[data-r600hero="hwando"]').click();await o.p.locator('#r600Go').click();await ready(o.p);await o.A(HELP);
 const r=await o.A(async()=>{const q=window.__q1430;q.keepNarr=true;/* 예전 방식은 서사가 흐르는 동안 몹이 나온다 — 건너뛰지 않고 본다 */const ms=[];await q.run(6,()=>{});for(let i=0;i<200;i++){const t=performance.now();player.hp=maxHP();tick(1/30);ms.push(performance.now()-t);if(i%8===0)await new Promise(r=>setTimeout(r,0));}
  ms.sort((a,b)=>a-b);return {run:q.W().state().run,mobs:room.enemies.filter(q.live).length,wave:room.enemies.filter(e=>e.r1430Wave||e.r1430Nest||e.r1430Hunt).length,props:room.props.filter(p=>p.r1430).length,phase:q.Z().state().phase,hud:document.querySelector('#r600Hud .s')?.textContent||'',avg:ms.reduce((a,b)=>a+b,0)/ms.length,p95:ms[Math.floor(ms.length*.95)],errs:q.Z().inspect().stats.errors+q.W().inspect().stats.errors};});
 check(r.run===false&&r.wave===0&&r.props===0,'A 꺼져 있으면 둥지·사냥터·포탈 없음 '+JSON.stringify([r.run,r.wave,r.props]));check(r.mobs>0&&r.phase==='pre','A 예전 고리 출현 그대로 (몹 '+r.mobs+')');check(/무한 생존 · 1\/\d+ /.test(r.hud),'A 안내 줄 예전 그대로: '+r.hud);
 check(r.errs===0&&o.errs.length===0,'A 오류 0 '+o.errs.join('|'));console.log('PERF A(끔) tick 평균 '+r.avg.toFixed(2)+'ms p95 '+r.p95.toFixed(2)+'ms 몹 '+r.mobs);await o.ctx.close();}

// ── B. 본진: 둥지·행진·사냥터·물결 ──
if(ONLY.includes('B')){const o=await open(true);await start(o);check(await o.A(()=>localStorage.getItem('storyworld.r1430.wings')===null&&window.__STORYWORLD_SURVIVAL_WINGS_R1430__.enabled()===true)&&(await o.p.locator('#r1430Wings').count())===0,'B 아무 설정 없이 기본으로 본진 방어전(켜는 칸 없음)');
 await o.p.locator('[data-r600diff="easy"]').click();await o.p.locator('[data-r600hero="hwando"]').click();await o.p.locator('#r600Go').click();await ready(o.p);await o.A(HELP);
 let r=await o.A(async()=>{const q=window.__q1430,W=q.W(),c=room.survivalR600.centre,seen=new Map();let far=0;
  await q.run(5,()=>{for(const e of room.enemies)if(e.r1430Wave&&!seen.has(e.id)){const s=W.state();let d=1e9;for(const n of s.nests)d=Math.min(d,Math.hypot(e.x-n.x,e.y-n.y));seen.set(e.id,{d,e,d0:Math.hypot(e.x-c.x,e.y-c.y),t0:time});if(d>3.2)far++;}});
  const s=W.state();let closer=0,tot=0;for(const v of seen.values())if(q.live(v.e)&&time-v.t0>1.5){tot++;if(Math.hypot(v.e.x-c.x,v.e.y-c.y)<v.d0-.8)closer++;}
  return {s,born:seen.size,far,closer,tot,core:[...seen.values()].every(v=>v.e.r600Core===true),other:room.enemies.filter(e=>(e.r1430Nest||e.r1430Hunt)&&e.r600Core).length,props:room.props.filter(p=>p.r1430).map(p=>p.r1430),coreProp:room.props.some(p=>p.r600CoreProp),hud:document.querySelector('#r600Hud .s')?.textContent||'',boss:room.enemies.filter(e=>e.boss&&q.live(e)).length};});
 check(r.s.run&&r.s.nests.length===4&&r.s.nests.every(k=>k.up&&k.alive),'B 출현 둥지 4곳과 지키는 형상 '+JSON.stringify(r.s.nests.map(k=>[k.side,k.up,k.alive])));
 check(r.s.hunts.length===4&&r.s.hunts.every(h=>h.alive>=2),'B 사냥터 4곳 무리 '+JSON.stringify(r.s.hunts.map(h=>h.alive)));
 check(r.props.filter(k=>k==='nest').length===4&&r.props.filter(k=>k==='portal').length===1&&r.coreProp,'B 둥지 소품 4·포탈 1·정화 코어');
 check(r.born>=6&&r.far===0,'B 물결 몹은 둥지 옆(3.2칸 안)에서 나옴: '+r.born+'마리 중 벗어남 '+r.far);check(r.core&&r.other===0,'B 물결 몹은 모두 코어 행진, 둥지지기·사냥터 무리는 아님');
 check(r.tot>=3&&r.closer>=r.tot*.8,'B 코어 쪽으로 행진(가까워진 몹 '+r.closer+'/'+r.tot+')');check(r.boss===0,'B 본진에 큰 보스 없음');check(/본진 방어 · .+ · 물결 1 · /.test(r.hud)&&/둥지 4\/4/.test(r.hud),'B 안내 줄: '+r.hud);
 if(SHOT){await o.A(()=>{const s=window.__q1430.W().state();player.x=s.nests[0].x-2.5;player.y=s.nests[0].y+1;});await o.A(async()=>{await window.__q1430.run(.4);});await o.p.waitForTimeout(600);await o.p.screenshot({path:SHOT+'/b-nest.png'});}
 // 물결 끝 → 숨 고르기 → 다음 물결, 둥지 부수기, 사냥터
 r=await o.A(async()=>{const q=window.__q1430,W=q.W(),HD=window.__STORYWORLD_HERO_DEFENSE_R720__,c=room.survivalR600.centre;player.x=c.x;player.y=c.y+1.8;
  const killWave=()=>{for(const e of room.enemies)if(e.r1430Wave&&q.live(e)){try{killEnemy(e);}catch(_){}}};
  const T0=performance.now();while(W.state().w.done<1&&performance.now()-T0<60000)await q.run(.5,killWave);const s1=W.state();
  const cr0=HD.state().crystals,g=room.enemies.find(e=>e.r1430Nest==='E'&&q.live(e)),gx=g.x,gy=g.y,tk=time;while(q.live(g)&&time-tk<40)await q.run(.25,()=>{killWave();try{if(q.live(g))hitEnemy(g,g.maxHp,{kind:'qa'});}catch(_){}});const nestSecs=time-tk,moved=Math.hypot(g.x-gx,g.y-gy);await q.run(1,killWave);const s2=W.state(),cr1=HD.state().crystals;
  W.qa.rest(.1);let eastBorn=0,born=0;const seen=new Set();await q.run(4,()=>{for(const e of room.enemies)if(e.r1430Wave&&!seen.has(e.id)){seen.add(e.id);born++;if(Math.hypot(e.x-s2.nests[0].x,e.y-s2.nests[0].y)<3.2)eastBorn++;}});const s3=W.state();
  // 사냥터
  const h0=s3.hunts[0],camp=room.enemies.filter(e=>e.r1430Hunt&&q.live(e)&&Math.hypot(e.x-h0.x,e.y-h0.y)<6);const cr2=HD.state().crystals;for(const e of camp)hitEnemy(e,1e9,{kind:'qa'});await q.run(1,killWave);const s4=W.state(),cr3=HD.state().crystals;
  W.qa.huntRespawn();await q.run(1,killWave);const s5=W.state();
  return {nestSecs,moved,s1:s1.w,e2:s2.nests[0],done2:s2.w.done,dcr:cr1-cr0,eastBorn,born,w3:s3.w,camp:camp.length,h4:s4.hunts[0],dcr2:cr3-cr2,h5:s5.hunts[0],guardNames:room.enemies.filter(e=>e.r1430Nest).map(e=>e.name)};});
 check(r.s1.done>=1&&!(r.s1.phase==='rest'&&r.s1.rest>1),'B 물결 1이 다 나오면 쉬지 않고 다음 물결(R1507 사용자 12-20 "뱀서류마냥" — 예전 기대값 숨 고르기 20초를 바꿈) '+JSON.stringify(r.s1));
 check(r.e2.up===false&&r.e2.downUntil===r.done2+3&&r.e2.alive===false,'B 동쪽 둥지 부수면 3물결 멈춤 '+JSON.stringify(r.e2));check(r.nestSecs>=6&&r.nestSecs<40&&r.moved<=4.1,'B 둥지지기는 둥지 3.5칸 안에서만 배회하고(R1507 사용자 12-20 "주변을 배회" — 예전 기대값 제자리를 바꿈), 최대 체력만큼 계속 때려도 초당 12% 잠금으로 '+r.nestSecs.toFixed(1)+'초(≥6초)');check(r.dcr>=12,'B 둥지 보상 정화 결정 +12 이상(실제 +'+r.dcr+')');
 check(r.w3.n===2&&r.born>=4&&r.eastBorn===0,'B 물결 2는 부서진 동쪽에서 안 나옴(나온 '+r.born+', 동쪽 '+r.eastBorn+')');
 check(r.camp>=2&&r.h4.alive===0&&r.h4.cleared&&r.h4.respawnIn>80&&r.h4.respawnIn<=90,'B 사냥터 정리 → 90초 뒤 다시 '+JSON.stringify(r.h4));check(r.dcr2>=8,'B 사냥터 보상(실제 +'+r.dcr2+')');check(r.h5.alive>=2&&!r.h5.cleared,'B 사냥터 다시 생김');
 check(r.guardNames.every(s=>/^출현 둥지 · /.test(s)),'B 둥지지기 이름 '+r.guardNames.join(','));
 // 7물결 정예 물결·지역 넘김
 r=await o.A(async()=>{const q=window.__q1430,W=q.W(),Z=q.Z();const killWave=()=>{for(const e of room.enemies)if(e.r1430Wave&&q.live(e)&&!e.r600Boss){try{killEnemy(e);}catch(_){}}};
  const id0=Z.state().id;W.qa.done(6);W.qa.rest(.1);let mid=null;const T0=performance.now();while(!mid&&performance.now()-T0<40000){await q.run(.5,killWave);mid=room.enemies.find(e=>e.r1430Wave&&e.r600Boss&&q.live(e));}
  const m=mid?{name:mid.name,boss:!!mid.boss,hp:mid.hp}:null;if(mid)killEnemy(mid);const T1=performance.now();while(Z.state().id===id0&&performance.now()-T1<60000){await q.run(.5,killWave);await new Promise(r=>setTimeout(r,50));}
  return {m,id0,id1:Z.state().id,i:Z.state().i};});
 check(r.m&&r.m.boss===false,'B 7물결째 정예 물결에 중간보스(큰 보스 아님): '+JSON.stringify(r.m));check(r.id1!==r.id0&&r.i===1,'B 7물결 뒤 바탕 지역이 다음 장으로 '+r.id0+' → '+r.id1);
 await ready(o.p);r=await o.A(async()=>{const q=window.__q1430,W=q.W();await q.run(1.5);const s=W.state(),ms=[];
  // 렉: 물결 몹을 상한까지 채운 채 tick 시간
  W.qa.rest(.1);await q.run(14);const mobs=room.enemies.filter(q.live).length;for(let i=0;i<200;i++){const t=performance.now();player.hp=maxHP();tick(1/30);ms.push(performance.now()-t);if(i%8===0)await new Promise(r=>setTimeout(r,0));}ms.sort((a,b)=>a-b);
  return {s,mobs,avg:ms.reduce((a,b)=>a+b,0)/ms.length,p95:ms[Math.floor(ms.length*.95)],draws:W.inspect().stats.draws,errs:q.Z().inspect().stats.errors+W.inspect().stats.errors,last:W.inspect().lastError||q.Z().inspect().lastError};});
 check(r.s.w.done===7&&r.s.portal.open&&r.s.portal.id==='dist00','B 새 지역에서도 물결 번호 이어짐·동 포탈 열림 '+JSON.stringify([r.s.w.done,r.s.portal.open,r.s.portal.name]));check(r.s.nests.filter(k=>k.alive).length>=3&&r.s.hunts.every(h=>h.alive>=2),'B 새 지역에 둥지·사냥터 다시 섬');
 check(r.errs===0&&o.errs.length===0,'B 오류 0 '+(r.last||'')+o.errs.join('|'));console.log('PERF B(켬) tick 평균 '+r.avg.toFixed(2)+'ms p95 '+r.p95.toFixed(2)+'ms 살아 있는 몹 '+r.mobs+' 소품 그리기 '+r.draws);
 if(SHOT){await o.A(()=>{const s=window.__q1430.W().state();player.x=s.portal.x-3;player.y=s.portal.y+1.5;});await o.A(async()=>{await window.__q1430.run(.4);});await o.p.waitForTimeout(600);await o.p.screenshot({path:SHOT+'/b-portal.png'});}
 await o.ctx.close();}

// ── C. 동 포탈 일기토·간이 계산·돌아가기·패배·승리 ──
if(ONLY.includes('C')){const o=await open(true);await start(o);await o.p.locator('[data-r600diff="easy"]').click();await o.p.locator('[data-r600hero="hwando"]').click();await o.p.locator('#r600Go').click();await ready(o.p);await o.A(HELP);
 const enter=async()=>{await o.A(async()=>{await window.__q1430.stand();});await o.p.waitForFunction(()=>room?.survivalR600?.duelR1430===true||false,null,{timeout:120000,polling:200}).catch(()=>{});await ready(o.p);};
 let r=await o.A(async()=>{const q=window.__q1430,W=q.W();await q.run(1);const s0=W.state();player.x=s0.portal.x;player.y=s0.portal.y;await q.run(.5);const inDuel=room.survivalR600.duelR1430===true;W.qa.done(7);await q.run(.3);return {closed:s0.portal.open,inDuel,s:W.state(),dir:document.getElementById('r1430Dir')?.classList.contains('on')||false};});
 check(r.closed===false&&r.inDuel===false,'C 7물결 전에는 포탈이 닫혀 있고 밟아도 안 들어감');check(r.s.portal.open&&r.s.portal.name==='뿌리의 문지기','C 7물결 뒤 열림 · 첫 보스 '+r.s.portal.name);
 await enter();r=await o.A(async()=>{const q=window.__q1430,W=q.W(),Z=q.Z(),HD=window.__STORYWORLD_HERO_DEFENSE_R720__;const core0=Z.state().core.hp;await q.run(4);const s=W.state(),B=room.enemies.filter(e=>e.r600Boss&&q.live(e));
  return {duel:room.survivalR600.duelR1430===true,id:room.id,bosses:B.length,major:B[0]?.boss===true,name:B[0]?.name,coreProp:room.props.some(p=>p.r600CoreProp),allies:room.props.filter(p=>p.r720Ally||p.r720Slot!==undefined).length,others:room.enemies.filter(e=>q.live(e)&&!e.r600Boss).length,
   A:room.survivalR600.arena,s,core0,core:Z.state().core.hp,sim:W.inspect().stats.simSteps,bar:document.getElementById('r1430Base')?.classList.contains('on')||false,barText:document.querySelector('#r1430Base .t')?.textContent||'',hud:document.querySelector('#r600Hud .s')?.textContent||'',guard:Object.getOwnPropertyDescriptor(B[0]||{},'hp')?.set?true:false};});
 check(r.duel&&r.id==='dist00'&&r.bosses===1&&r.major&&r.name==='뿌리의 문지기','C 일기토 방: 보스 한 명 '+JSON.stringify([r.id,r.bosses,r.name]));check(!r.coreProp&&r.allies===0&&r.others===0,'C 일기토 방에 코어·배치 영웅·다른 몹 없음');
 check(r.A.w<=28&&r.A.h<=22,'C 작은 방 '+r.A.w+'×'+r.A.h);check(r.sim>=3&&Number.isFinite(r.s.sim.core)&&r.core===r.s.sim.core,'C 본진 간이 계산이 1초마다 돎(걸음 '+r.sim+', 코어 '+Math.round(r.core0)+' → '+Math.round(r.core)+')');
 check(r.bar&&/본진 · 코어 \d+% · 남은 적 \d+ · 물결 \d+/.test(r.barText),'C 본진 상태 막대: '+r.barText);check(/일기토 · 뿌리의 문지기/.test(r.hud),'C 안내 줄: '+r.hud);check(r.guard,'C 보스 초당 6% 잠금');
 if(SHOT){await o.p.waitForTimeout(600);await o.p.screenshot({path:SHOT+'/c-duel.png'});}
 // 깎고 돌아가기 → 체력 유지
 r=await o.A(async()=>{const q=window.__q1430,W=q.W();const e=room.enemies.find(e=>e.r600Boss&&q.live(e));await q.run(5,()=>{try{hitEnemy(e,e.maxHp*.05,{kind:'qa'});}catch(_){}});const f=e.hp/e.maxHp;document.getElementById('r1430Return').click();await q.run(.3);return {f,mobs:W.state().sim?Math.round(W.state().sim.mobs):-1};});
 await o.p.waitForFunction(()=>room?.survivalR600&&room.survivalR600.duelR1430!==true,null,{timeout:120000,polling:200});await ready(o.p);
 const f1=r.f,simMobs=r.mobs;r=await o.A(async()=>{const q=window.__q1430,W=q.W();const wave=room.enemies.filter(e=>e.r1430Wave&&q.live(e)).length;await q.run(1);const s=W.state();return {s,wave,coreProp:room.props.some(p=>p.r600CoreProp),bar:document.getElementById('r1430Base')?.classList.contains('on')||false,over:q.Z().state().over};});
 check(f1<.95&&f1>.3,'C 보스를 깎음(남은 '+(f1*100).toFixed(0)+'%, 6% 잠금 안)');check(!r.s.duel&&r.coreProp&&!r.over&&!r.bar,'C 돌아가기 → 본진');check(Math.abs((r.s.keep[0]||0)-f1)<.02,'C 보스 체력 기억 '+r.s.keep[0]);check(r.wave===simMobs,'C 간이 계산의 남은 적이 본진에 그대로 '+r.wave+' = '+simMobs);
 check(r.s.nests.filter(k=>k.alive).length===4&&r.s.portal.open,'C 돌아온 본진에 둥지·열린 포탈');
 await enter();r=await o.A(async()=>{const q=window.__q1430;const e=room.enemies.find(e=>e.r600Boss&&q.live(e));const f=e?e.hp/e.maxHp:-1;
  // 쓰러짐: 판이 끝나지 않고 본진으로
  player.hp=0;showDeath();const hp=player.hp,over=q.Z().state().over;tick(1/30);return {f,hp,over,max:maxHP()};});
 check(Math.abs(r.f-f1)<.03,'C 다시 들어가면 보스 체력 그대로 '+(r.f*100).toFixed(0)+'%');check(r.hp>0&&!r.over,'C 일기토에서 쓰러져도 판이 끝나지 않음(체력 '+Math.round(r.hp)+'/'+Math.round(r.max)+')');
 await o.p.waitForFunction(()=>room?.survivalR600&&room.survivalR600.duelR1430!==true,null,{timeout:120000,polling:200});await ready(o.p);
 r=await o.A(async()=>{const q=window.__q1430;await q.run(.5);const s=q.W().state();return {s,panel:!!modal,over:q.Z().state().over};});check(!r.over&&!r.panel&&!r.s.duel&&r.s.keep[0]===undefined&&r.s.idx===0&&r.s.portal.open,'C 패배 뒤 본진, 보스는 체력을 되찾고 문은 열려 있음');
 // 승리 — R1508e: 돌아올 때 남은 적이 R1507 상한만큼 제대로 돌아오면(예전엔 옛 상한으로 잘려 23→13) 여러 번 오가는 사이 본진 간이 계산에서 코어가 부서질 수 있다(그 경우는 D 가 검사). 여기서는 승리 흐름만 보려고 들어가기 전 코어를 가득 채운다
 await o.A(()=>{const Z=window.__q1430.Z();Z.qaCoreHp(Z.state().core.stats.max);});
 await enter();r=await o.A(async()=>{const q=window.__q1430,W=q.W();const e=room.enemies.find(e=>e.r600Boss&&q.live(e));const full=e.hp/e.maxHp;const t0=time;let dead=false;const T0=performance.now();
  while(!dead&&performance.now()-T0<80000){await q.run(1,()=>{try{if(q.live(e))hitEnemy(e,e.maxHp,{kind:'qa'});}catch(_){}});dead=!q.live(e);}const secs=time-t0;await q.run(.5);return {full,dead,secs,st:W.state().duel?.state};});
 check(r.full>.99,'C 패배 뒤 다시 들어가면 보스 체력 가득');check(r.dead&&r.secs>=15,'C 보스 처치(초당 6% 잠금이라 '+r.secs.toFixed(1)+'초 ≥ 15초)');check(r.st==='won','C 승리 상태');
 await o.p.waitForFunction(()=>room?.survivalR600&&room.survivalR600.duelR1430!==true,null,{timeout:120000,polling:200});await ready(o.p);
 r=await o.A(async()=>{const q=window.__q1430,W=q.W(),HD=window.__STORYWORLD_HERO_DEFENSE_R720__;await q.run(.5);const s=W.state();const px=player.x,py=player.y;player.x=s.portal.x;player.y=s.portal.y;await q.run(.5);const stay=room.survivalR600.duelR1430!==true;player.x=px;player.y=py;
  return {s,stay,cr:HD.state().crystals,errs:q.Z().inspect().stats.errors+W.inspect().stats.errors,last:W.inspect().lastError||q.Z().inspect().lastError,st:W.inspect().stats};});
 check(r.s.idx===1&&!r.s.portal.open&&r.stay,'C 승리 뒤 동 구역 1/29, 이 창의 문은 닫힘(밟아도 안 들어감)');check(r.cr>=40,'C 승리 보상 정화 결정 +40 (지금 '+r.cr+')');check(r.s.portal.name==='발록 · 지옥의 문지기','C 다음 보스 '+r.s.portal.name);
 check(r.st.duels===3&&r.st.wins===1&&r.st.leaves===1&&r.st.losses===1&&r.st.backFail===0,'C 집계 '+JSON.stringify(r.st));check(r.errs===0&&o.errs.length===0,'C 오류 0 '+(r.last||'')+o.errs.join('|'));await o.ctx.close();}

// ── D. 맘몬(지도 파일 없이 보스만)·코어 파괴·명단 전수 ──
if(ONLY.includes('D')){const o=await open(true);await start(o);await o.p.locator('[data-r600diff="easy"]').click();await o.p.locator('[data-r600hero="hwando"]').click();await o.p.locator('#r600Go').click();await ready(o.p);await o.A(HELP);
 // 명단 전수: 이름이 실행 중 지역 명단의 보스와 같다
 let r=await o.A(()=>{const E=window.__STORYWORLD_SURVIVAL_WINGS_R1430__.pure.EAST,bad=[];for(const x of E){const t=makeRoom(x.id,'STORY'),bz=(t.enemies||[]).find(e=>e.boss);if(!bz||bz.name!==x.name)bad.push(x.id+':'+(bz&&bz.name));}
  const all=window.__STORYWORLD_SURVIVAL_R600__.pure.stageIds(regions).filter(id=>(makeRoom(id,'STORY').enemies||[]).some(e=>e.boss));return {bad,n:E.length,all:all.length,same:JSON.stringify(all)===JSON.stringify(E.map(x=>x.id))};});
 check(r.bad.length===0&&r.same,'D 동 구역 명단 '+r.n+'명 = 실행 중 스토리 보스 '+r.all+'명(순서·이름) '+r.bad.join(','));
 for(const [idx,id,nm] of [[8,'ep1b06','회장에게 고용된 총지배인 · 맘몬'],[9,'ep1b06b','소년이 된 총지배인 · 맘몬']]){
  await o.A(async({idx,k})=>{const q=window.__q1430,W=q.W();W.qa.idx(idx);W.qa.done(7*k);await q.run(.3);await q.stand();},{idx,k:idx-6});
  await o.p.waitForFunction(()=>room?.survivalR600?.duelR1430===true,null,{timeout:120000,polling:200});await ready(o.p);
  r=await o.A(async()=>{const q=window.__q1430;await q.run(3);const B=room.enemies.filter(e=>e.r600Boss&&q.live(e));return {id:room.id,n:B.length,name:B[0]?.name,errs:q.Z().inspect().stats.errors+q.W().inspect().stats.errors,last:q.W().inspect().lastError||q.Z().inspect().lastError};});
  check(r.id===id&&r.n===1&&r.name===nm,'D 맘몬 일기토 '+id+' · '+r.name);check(r.errs===0,'D '+id+' 오류 0 '+(r.last||''));if(SHOT){await o.p.waitForTimeout(500);await o.p.screenshot({path:SHOT+'/d-'+id+'.png'});}
  if(idx===8){await o.A(()=>window.__q1430.W().qa.leave());await o.A(async()=>{await window.__q1430.run(.3);});await o.p.waitForFunction(()=>room?.survivalR600&&room.survivalR600.duelR1430!==true,null,{timeout:120000,polling:200});await ready(o.p);}}
 // 일기토 중 본진 코어가 간이 계산으로 부서지면 판이 끝난다
 r=await o.A(async()=>{const q=window.__q1430,W=q.W(),Z=q.Z();W.qa.simCore(0);const T0=performance.now();while(!Z.state().over&&performance.now()-T0<20000){player.hp=maxHP();tick(1/30);await new Promise(r=>setTimeout(r,0));}return {over:Z.state().over};});
 check(r.over,'D 일기토 중 본진 코어가 부서지면 판이 끝남');await o.p.waitForFunction(()=>!!document.getElementById('r600Again'),null,{timeout:30000}).catch(()=>{});
 const txt=await o.p.locator('#panel').innerText().catch(()=>'');check(/정화 코어가 부서졌습니다/.test(txt)&&/본진 방어전 · 물결 \d+까지 · 동 구역 보스 \d+ \/ 29 처치/.test(txt),'D 결과 창: '+txt.replace(/\s+/g,' ').slice(0,120));
 check(!(await o.p.locator('#r1430Base.on').count()),'D 판이 끝나면 본진 막대 숨김');check(o.errs.length===0,'D 페이지 오류 0 '+o.errs.join('|'));await o.ctx.close();}
// ── E. 손대지 않고 흘려보내기: 영웅은 코어 옆에 서서 반자동으로만 싸운다(둥지·사냥터를 건드리지 않음) — 물결이 멈추지 않고 이어지는가 ──
if(ONLY.includes('E')){const o=await open(true,844,390);await start(o);await o.p.locator('[data-r600diff="normal"]').click();await o.p.locator('[data-r600hero="hwando"]').click();await o.p.locator('#r600Go').click();await ready(o.p);await o.A(HELP);
 const r=await o.A(async()=>{const q=window.__q1430,W=q.W(),Z=q.Z(),c=room.survivalR600.centre;let maxMobs=0,maxWave=0,minCore=1e9,stuckFar=0;const ms=[];const t0=time,T0=performance.now();
  while(time-t0<170&&performance.now()-T0<400000){if(modal){const bt=document.getElementById('r600Pick0');if(bt){bt.click();continue;}}if(Z.state().over)break;player.hp=Math.max(player.hp,maxHP()*.6);const a=performance.now();tick(1/30);ms.push(performance.now()-a);
   if(ms.length%30===0){const L=room.enemies.filter(q.live);maxMobs=Math.max(maxMobs,L.length);maxWave=Math.max(maxWave,L.filter(e=>e.r1430Wave).length);minCore=Math.min(minCore,Z.state().core.hp);}if(ms.length%6===0)await new Promise(r=>setTimeout(r,0));}
  ms.sort((a,b)=>a-b);const s=W.state();for(const e of room.enemies)if(e.r1430Wave&&q.live(e)&&Math.hypot(e.x-c.x,e.y-c.y)>30)stuckFar++;
  const low=!!(G=>{try{return G();}catch(_){return false;}})(()=>settings.lowFx||matchMedia('(pointer:coarse)').matches),waveTop=W.pure.waveCap(1e9,low);return {secs:time-t0,w:s.w,over:Z.state().over,maxMobs,maxWave,low,waveTop,minCore,stuckFar,kills:Z.state().kills,lv:Z.state().lv,nests:s.nests.filter(n=>n.alive).length,hunts:s.hunts.map(h=>h.alive),st:W.inspect().stats,avg:ms.reduce((a,b)=>a+b,0)/ms.length,p95:ms[Math.floor(ms.length*.95)],p99:ms[Math.floor(ms.length*.99)],max:ms[ms.length-1],errs:Z.inspect().stats.errors+W.inspect().stats.errors,last:W.inspect().lastError||Z.inspect().lastError,dom:document.querySelectorAll('canvas').length};});
 check(!r.over&&r.secs>=165,'E 170초 동안 판이 이어짐(코어 최저 '+Math.round(r.minCore)+')');check(r.w.done>=3,'E 손대지 않아도 물결이 이어짐: '+r.w.done+'물결 막음, 지금 '+JSON.stringify(r.w));check(r.st.forced===0,'E 남은 적이 안 죽어 억지로 넘긴 물결 0 ('+r.st.forced+')');check(r.stuckFar===0,'E 멀리 갇힌 물결 몹 0');
 check(r.nests===4&&r.hunts.every(h=>h>=2),'E 건드리지 않은 둥지·사냥터는 그대로 '+r.nests+' '+JSON.stringify(r.hunts));check(r.kills>=30,'E 처치 '+r.kills+' · 생존 레벨 '+r.lv);
 check(r.maxWave<=r.waveTop&&r.maxMobs<=r.waveTop+16,'E 물결 몹 동시 수가 R1507 상한('+(r.low?'저사양':'PC')+' '+r.waveTop+') 이하: 물결 '+r.maxWave+' · 전체 '+r.maxMobs+'(둥지·사냥터 포함, +16 이하) — R1507 사용자 12-20 "666마리 뱀서류마냥"으로 상한이 바뀌어 예전 기대값 46(쉬는 물결 시절)을 바꿈. 이 헤드리스 844×390 은 저사양 판정이 아님');check(r.errs===0&&o.errs.length===0,'E 오류 0 '+(r.last||'')+o.errs.join('|'));
 console.log('PERF E(켬, 844×390, 보통, '+r.secs.toFixed(0)+'초) tick 평균 '+r.avg.toFixed(2)+'ms p95 '+r.p95.toFixed(2)+'ms p99 '+r.p99.toFixed(2)+'ms 최대 '+r.max.toFixed(1)+'ms · 몹 최대 '+r.maxMobs+' · 캔버스 '+r.dom);await o.ctx.close();}
// ── F. 안내 자리(7분야 심사 1차 지적): 화면 가운데를 가리지 않는다 · 큰 화면 사진 ──
//  가운데 = 가로 30~70% · 세로 25~75%. 본진 상태 막대는 보스 체력 띠 아래 왼쪽, 방향 안내는 문 쪽 화면 가장자리.
const GEO=()=>{const vw=innerWidth,vh=innerHeight,R=id=>{const el=document.getElementById(id);if(!el)return null;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return null;const r=el.getBoundingClientRect();return r.width>0&&r.height>0?{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}:null;};
 const mid=r=>!!r&&r.l<vw*.7&&r.r>vw*.3&&r.t<vh*.75&&r.b>vh*.25,hit=(a,b)=>!!a&&!!b&&a.l<b.r-1&&a.r>b.l+1&&a.t<b.b-1&&a.b>b.t+1;
 const base=R('r1430Base'),dir=R('r1430Dir'),hud=R('r600Hud'),boss=R('bossbar'),btn=R('r1430Return'),head=document.querySelector('header')?.getBoundingClientRect();
 return {vw,vh,base,dir,hud,boss,btn,headB:head?head.bottom:0,baseMid:mid(base),dirMid:mid(dir),dirHud:hit(dir,hud),baseBoss:hit(base,boss),inView:!!base&&base.l>=0&&base.r<=vw&&base.t>=0&&base.b<=vh,dirIn:!!dir&&dir.l>=0&&dir.r<=vw&&dir.t>=0&&dir.b<=vh,dirText:document.getElementById('r1430Dir')?.textContent||''};};
if(ONLY.includes('F'))for(const [vw,vh] of [[1280,720],[640,360],[844,390]]){const o=await open(true,vw,vh),T='F '+vw+'×'+vh+' ',big=vw===1280;await start(o);await o.p.locator('[data-r600diff="easy"]').click();await o.p.locator('[data-r600hero="hwando"]').click();await o.p.locator('#r600Go').click();await ready(o.p);await o.A(HELP);
 const near=async(dx,dy)=>{await o.A(async([dx,dy])=>{const q=window.__q1430,s=q.W().state();await q.run(.6,()=>{player.x=s.portal.x+dx;player.y=s.portal.y+dy;});},[dx,dy]);};
 const home=async()=>{await o.A(async()=>{const q=window.__q1430,c=room.survivalR600.centre;await q.run(.6,()=>{player.x=c.x;player.y=c.y+2;});});};
 await o.A(async()=>{await window.__q1430.run(1);});let g=await o.A(GEO);check(!g.dir,T+'문이 닫혀 있으면 방향 안내 없음');
 if(big&&SHOT){await near(-3,1.5);await o.p.waitForTimeout(600);await o.p.screenshot({path:SHOT+'/f-door-closed.png'});}
 await o.A(async()=>{window.__q1430.W().qa.done(7);});await home();g=await o.A(GEO);
 check(!!g.dir&&g.dirIn,T+'문이 열리고 화면 밖이면 방향 안내가 뜸 '+JSON.stringify(g.dir&&[Math.round(g.dir.l),Math.round(g.dir.t),Math.round(g.dir.w),Math.round(g.dir.h)]));
 check(!!g.dir&&!g.dirMid,T+'방향 안내가 화면 가운데를 가리지 않음');check(!!g.dir&&!g.dirHud,T+'방향 안내가 생존 안내 줄과 안 겹침');
 check(!!g.dir&&g.vw-g.dir.r<=28,T+'방향 안내가 문 쪽(동) 화면 가장자리에 붙음: 오른쪽 틈 '+(g.dir?Math.round(g.vw-g.dir.r):'-'));check(!!g.dir&&g.dir.w<=Math.max(150,g.vw*.2),T+'방향 안내는 작게: 너비 '+(g.dir?Math.round(g.dir.w):'-'));
 check(/이야기의 문/.test(g.dirText)&&/\d+칸/.test(g.dirText),T+'방향 안내 글: '+g.dirText);
 await near(-3,1.5);g=await o.A(GEO);check(!g.dir,T+'문이 화면에 보이면 방향 안내를 감춤(문 이름표가 대신함)');
 {const d=await o.A(async()=>{const W=window.__q1430.W(),raf=()=>new Promise(r=>requestAnimationFrame(r));await raf();const d0=W.inspect().stats.draws,pr=room.props.filter(q=>q.r1430).length;let fr=0;const T0=performance.now();while(fr<6&&performance.now()-T0<20000){await raf();fr++;}return {per:(W.inspect().stats.draws-d0)/Math.max(1,fr),pr,fr};});
  check(d.fr>=6&&d.per>=1&&d.per<=d.pr,T+'문·둥지 그림이 실제 화면 그리기에서 매 프레임 그려짐(한 프레임에 한 번씩): 프레임당 '+d.per.toFixed(2)+'번 / 소품 '+d.pr);}
 if(big&&SHOT){await o.p.waitForTimeout(600);await o.p.screenshot({path:SHOT+'/f-door-open.png'});}
 if(big&&SHOT){await o.A(async()=>{const q=window.__q1430,s=q.W().state();await q.run(.6,()=>{player.x=s.nests[0].x-2.5;player.y=s.nests[0].y+1.2;});});await o.p.waitForTimeout(600);await o.p.screenshot({path:SHOT+'/f-nest.png'});}
 await o.A(async()=>{await window.__q1430.stand();});await o.p.waitForFunction(()=>room?.survivalR600?.duelR1430===true||false,null,{timeout:120000,polling:200}).catch(()=>{});await ready(o.p);await o.A(async()=>{await window.__q1430.run(2);});g=await o.A(GEO);
 const duel=await o.A(()=>room.survivalR600.duelR1430===true);check(duel&&!!g.base&&g.inView,T+'일기토에서 본진 상태 막대가 보임 '+JSON.stringify(g.base&&[Math.round(g.base.l),Math.round(g.base.t),Math.round(g.base.w),Math.round(g.base.h)]));
 check(!!g.base&&!g.baseMid,T+'상태 막대가 화면 가운데를 가리지 않음');check(!!g.base&&g.base.l<=16,T+'상태 막대 왼쪽 정렬: '+(g.base?Math.round(g.base.l):'-'));
 check(!!g.base&&g.base.w<=(g.boss&&g.boss.w>g.vw*.6?g.boss.w*.4:Math.min(300,g.vw*.4)),T+'상태 막대 너비가 보스 체력 띠의 40% 이하: '+(g.base?Math.round(g.base.w):'-')+' / 보스 띠 '+(g.boss?Math.round(g.boss.w):'-'));
 check(!!g.base&&!g.baseBoss&&g.base.t>=g.headB-1&&(!g.boss||g.boss.t<g.headB-1||g.base.t>=g.boss.b-1),T+'상태 막대가 맨 위 줄·보스 체력 띠 아래에 붙고 안 겹침');check(!!g.base&&g.base.b<=g.vh*.42,T+'상태 막대가 위쪽에 머묾: 아래 끝 '+(g.base?Math.round(g.base.b):'-'));
 check(!g.hud,T+'일기토 중에는 가운데 생존 안내 줄을 숨김');check(!g.dir,T+'일기토 중에는 방향 안내 없음');check(!!g.btn&&g.btn.h>=26&&g.btn.w>=44,T+'돌아가기 단추 크기 '+(g.btn?Math.round(g.btn.w)+'×'+Math.round(g.btn.h):'-'));
 if(big&&SHOT){await o.p.waitForTimeout(600);await o.p.screenshot({path:SHOT+'/f-duel.png'});}
 await o.p.locator('#r1430Return').click({timeout:5000}).catch(()=>{});await o.A(async()=>{await window.__q1430.run(.5);});await o.p.waitForFunction(()=>room?.survivalR600?.duelR1430!==true,null,{timeout:120000,polling:200}).catch(()=>{});await ready(o.p);await o.A(async()=>{await window.__q1430.run(1);});g=await o.A(GEO);
 const back=await o.A(()=>room.survivalR600.duelR1430!==true);check(back,T+'돌아가기 단추를 실제로 눌러 본진으로 돌아옴');check(!g.base&&!!g.hud,T+'돌아오면 상태 막대는 사라지고 생존 안내 줄이 다시 보임');
 const er=await o.A(()=>{const q=window.__q1430;return {e:q.Z().inspect().stats.errors+q.W().inspect().stats.errors,last:q.W().inspect().lastError||q.Z().inspect().lastError};});check(er.e===0&&o.errs.length===0,T+'오류 0 '+(er.last||'')+o.errs.join('|'));await o.ctx.close();}
// ── G. 기본 방식이 된 뒤에도 사몽 장 보스·미카엘라 결전이 이어지는지(사용자 12-07 07:57Z 기본 켜짐 → R1006·R1010 내용 보존) ──
if(ONLY.includes('G')){const o=await open(true);await start(o);await o.p.locator('[data-r600diff="easy"]').click();await o.p.locator('[data-r600hero="hwando"]').click();await o.p.locator('#r600Go').click();await ready(o.p);await o.A(HELP);
 const info=await o.A(()=>{const Z=window.__q1430.Z(),SM=window.__STORYWORLD_SURVIVAL_SAMONG_R1006__,ids=SM.ids(),n=Z.state().ids;const rows=ids.map((id,k)=>{const st=SM.stage(id);return {id,i:n-ids.length+k,finale:!!st.finale,title:st.title};});return {n,rows};});
 const first=info.rows.find(r=>!r.finale),last=info.rows.find(r=>r.finale);check(info.n===72&&!!first&&!!last,'G 생존 단계 72개(스토리 56 + 사몽 16), 사몽 첫 장 '+(first&&first.title)+' · 결전 장 '+(last&&last.title));
 // 사몽 장: 7번째 물결에 그 장의 보스가 본진으로 온다
 await o.A(i=>{window.__q1430.Z().qaGo(i);},first.i);await ready(o.p);
 let r=await o.A(async()=>{const q=window.__q1430,W=q.W(),Z=q.Z();await q.run(1);const R=room.survivalR600.roster;W.qa.done(6);W.qa.rest(0);const t0=time;while(time-t0<12&&!room.enemies.some(e=>e.boss&&q.live(e)))await q.run(.25);const B=room.enemies.filter(e=>e.boss&&q.live(e));
  return {run:W.state().run,w:W.state().w,want:R.boss?R.boss.name:null,n:B.length,name:B[0]?.name,core:B[0]?.r600Core===true,wave:B[0]?.r1430Wave===true,nests:room.props.filter(p=>p.r1430==='nest').length,hud:document.querySelector('#r600Hud .s')?.textContent||'',errs:Z.inspect().stats.errors+W.inspect().stats.errors,last:W.inspect().lastError||Z.inspect().lastError};});
 check(r.run&&r.nests===4&&/본진 방어/.test(r.hud),'G 사몽 장에서도 본진 방어전: '+r.hud);check(!!r.want&&r.n===1&&r.name===r.want&&r.core&&r.wave,'G 사몽 장 7번째 물결에 그 장의 보스 한 명이 본진으로 옴: '+r.name+' (명부 '+r.want+')');check(r.errs===0,'G 사몽 장 오류 0 '+(r.last||''));
 // 미카엘라 장: 7물결 뒤 R1010 결전·엔딩이 이어 간다(본진 물결은 멈춤)
 await o.A(i=>{window.__q1430.Z().qaGo(i);},last.i);await ready(o.p);
 r=await o.A(async()=>{const q=window.__q1430,W=q.W(),Z=q.Z(),F=window.__STORYWORLD_SURVIVAL_FINALE_R1010__;await q.run(1);W.qa.done(6);W.qa.rest(0);const t0=time;let big=0;
  while(time-t0<60&&Z.state().phase!=='handoff'&&!Z.state().over){await q.run(.25,()=>{for(const e of room.enemies)if(e.r1430Wave&&q.live(e))hitEnemy(e,1e9,{kind:'qa'});});big=Math.max(big,room.enemies.filter(e=>e.boss&&q.live(e)&&e.r1430Wave).length);}
  const w1=W.state().w,steps0=W.inspect().stats.waves;await q.run(1.5);
  return {phase:Z.state().phase,over:Z.state().over,finale:!!F&&F.active()===true,big,secs:time-t0,w1,frozen:JSON.stringify(W.state().w)===JSON.stringify(w1)&&W.inspect().stats.waves===steps0,hud:document.querySelector('#r600Hud .s')?.textContent||'',i:Z.state().i,errs:Z.inspect().stats.errors+W.inspect().stats.errors,last:W.inspect().lastError||Z.inspect().lastError};});
 check(r.phase==='handoff'&&r.finale&&!r.over,'G 미카엘라 장: 7물결 뒤 R1010 결전으로 넘어감('+r.secs.toFixed(1)+'초, 단계 '+r.phase+')');check(r.big===0,'G 미카엘라는 본진 물결 보스로 나오지 않음');check(r.frozen,'G 결전 동안 본진 물결은 멈춤 '+JSON.stringify(r.w1));check(/마지막 대면/.test(r.hud)&&!/본진 방어/.test(r.hud),'G 결전 안내 줄: '+r.hud);check(r.i===last.i&&r.errs===0&&o.errs.length===0,'G 결전 넘김 오류 0 '+(r.last||'')+o.errs.join('|'));await o.ctx.close();}
await b.close();console.log(fails?('R1430 browser: '+fails+' FAILED of '+n):('R1430 browser: all '+n+' passed'));process.exit(fails?1:0);
