// R1463 헤드리스: 감정의 탑 악성 사념체 TS-01 류찬(S04-2)·TS-02 지연(S04-3)이 실제 사몽 구역에서
//  ① 처음엔 없고 ② 처치 목표 절반에 깨어 있는 중간보스로 나와 문을 막고 ③ 자기 시트(대기·시전)로 그려지고 고유 스킬 이펙트를 그리며
//  ④ 쓰러뜨리면 문 잠금이 풀리고 기억된다. 소프트웨어 렌더링 — 그래픽·실기기·자연 플레이 검증이 아니다. node r1463-tower-browser.mjs <outDir>
import {chromium,boot,skip} from '../r444/lib.mjs';import fs from 'node:fs';
const out=process.argv[2]||'.';fs.mkdirSync(out,{recursive:true});
let pass=0,fail=0;const ok=(c,m)=>{if(c){pass++;console.log('ok  ',m);}else{fail++;console.log('FAIL',m);}};
const b=await chromium.launch();const {p}=await boot(b,{vp:{width:960,height:540}});
const waitGame=s=>p.evaluate(()=>time).then(t0=>p.waitForFunction(([t0,s])=>{for(let i=0;i<40&&storyScene;i++)advanceScene();if(modal)closePanel(true);return time>=t0+s;},[t0,s],{timeout:240000,polling:150}));
const ticks=n=>p.evaluate(n=>{for(let i=0;i<n;i++){tick(.05);for(let j=0;j<40&&storyScene;j++)advanceScene();if(modal)closePanel(true);}},n);
const kill=f=>p.evaluate(src=>{const pick=new Function('e','return ('+src+')(e)');for(let k=0;k<20;k++){const rows=room.enemies.filter(e=>e.hp>0&&!e.deadRecorded&&pick(e));if(!rows.length)break;for(const e of rows){e.hp=0;e.spawnState='active';killEnemy(e);}for(let i=0;i<30;i++)tick(.05);}},String(f));
const goZ=async id=>{await p.evaluate(async id=>{await window.__STORYWORLD_SAMONG_R103__.goZone(id);},id);await p.waitForFunction(id=>!loading&&room.samongR103?.zone===id,id,{timeout:150000});await skip(p);await p.evaluate(()=>{guide=false;player.hp=player.maxHp=1e9;player.invincible=99999;});};
const TS=[['TS-01','r1463-ts01','류찬 악성 사념체','sz115-S04-2','ts01'],['TS-02','r1463-ts02','지연 악성 사념체','sz115-S04-3','ts02'],['TS-03','r1463-ts03','경비원 악성 사념체','sz115-S04-4','ts03'],['TS-04','r1463-ts04','수아 악성 사념체','sz115-S04-5','ts04','exit'],['TS-05','r1463-ts05','아린 악성 사념체','sz115-S04-6','ts05'],['TS-06','r1463-ts06','성호 악성 사념체','sz115-S04-7','ts06'],['TS-07','r1463-ts07','지수 악성 사념체','sz115-S04-8','ts07','exit'],
 ['TS-08','r1463-ts08','지수의 어머니 악성 사념체','sz115-S04-8','ts08','exit',1],['TS-09','r1463-ts09','태경 악성 사념체','sz115-S04-9','ts09'],['TS-10','r1463-ts10','민재 악성 사념체','sz115-S04-9','ts10',undefined,1],
 ['TS-11','r1463-ts11','세라 악성 사념체','sz115-S04-10','ts11'],['TS-12','r1463-ts12','은서 악성 사념체','sz115-S04-10','ts12',undefined,1],['TS-13','r1463-ts13','도윤 악성 사념체','sz115-S04-10','ts13',undefined,1],['TS-14','r1463-ts14','하늘 악성 사념체','sz115-S04-13','ts14']];
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean);const TSN=TS.length,ALL=TS.slice();if(ONLY.length)TS.splice(0,TS.length,...TS.filter(t=>ONLY.includes(t[0])));/* 부분 실행: ONLY=TS-04,TS-07 */
try{
 await p.evaluate(()=>{guide=false;});
 await p.evaluate(()=>window.__STORYWORLD_CHEAT777__.goSamong(4,'survival',{force:true}));await p.waitForFunction(()=>!loading&&layer==='DREAM',null,{timeout:150000});await skip(p);
 const T=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_TOWER_R1463__&&{ready:window.__STORYWORLD_THOUGHTFORM_TOWER_R1463__.ready,added:window.__STORYWORLD_THOUGHTFORM_TOWER_R1463__.added});
 ok(T&&T.ready&&T.added.length===TSN,'① 오버레이 준비 '+JSON.stringify(T));
 for(const [sn,nid,name,Z,dir,sm,ch] of TS){
  /* R1463f 한 구역 차례: 같은 구역 다음 차례(chain) — 이 사념체를 쓰러뜨리면 곧바로 나와야 함. 다시 들어오면 앞 차례 기억 때문에 이 차례부터 */const NX=ALL[ALL.findIndex(t=>t[0]===sn)+1],nextNid=NX&&NX[3]===Z&&NX[6]?NX[1]:null,dkey='SAMONG:'+Z+(ch?':'+sn:'');
  /* 같은 구역에 다시 들어올 때 cheat goZone 은 처치 수를 그대로 둔다(이어하기와 같음) — 다음 차례의 '처치 절반' 조건을 보려고 처치 0 에서 들어간다(검사 도구 상태) */if(ch)await p.evaluate(()=>window.__STORYWORLD_SAMONG_R103__.test.setKills(0));
  await goZ(Z);await ticks(20);
  const a=await p.evaluate(([nid,Z])=>({zone:room.samongR103?.zone,kind:window.__STORYWORLD_SAMONG_ZONES_R115__.zone(Z)?.kind,goal:window.__STORYWORLD_SAMONG_ZONES_R115__.zone(Z)?.goal,sn:room.enemies.some(e=>e.nativeId===nid)}),[nid,Z]);
  ok(a.zone===Z&&(a.kind==='combat'||sm==='exit'&&a.kind==='maze')&&!a.sn,'① '+sn+' 처음엔 없음 '+JSON.stringify(a));
  if(sm==='exit'){
   const L=await p.evaluate(()=>{const X=room.exploration.samongR103.exit;return {kind:window.__STORYWORLD_SAMONG_ZONES_R115__.zone(room.samongR103.zone)?.kind,d:Math.hypot(player.x-X.x,player.y-X.y),walk:(()=>{const P=findPath({x:player.x,y:player.y},{x:X.x,y:X.y},room)||[];let w=0,q={x:player.x,y:player.y};for(const c of P){w+=Math.hypot(c.x-q.x,c.y-q.y);q=c;}return Math.round(w*10)/10;})()};});
   /* 미로는 직선 거리가 짧아도(S04-8 입구 직선 9칸) 벽 때문에 걸어 갈 길이 길다 — 입구에서 바로 나오지 않는지는 '처음엔 없음'이 보고, 여기선 걷는 길 길이를 본다 */
   ok(L.kind==='maze'&&L.walk>20,'② '+sn+' 미로 입구는 끝의 문까지 걷는 길이 멂 '+JSON.stringify(L));
   // 실제 길(findPath 를 반 칸씩)로 끝의 문까지 걸어가며 등장 — 미로 벽 때문에 순간이동한 칸에서는 자리 찾기가 실패할 수 있음(R1462 exit 자리 찾기는 문→영웅 직선 위)
   const w=await p.evaluate(nid=>{const X=room.exploration.samongR103.exit;const P=findPath({x:player.x,y:player.y},{x:X.x,y:X.y},room)||[];const Q=[];let a={x:player.x,y:player.y};
    for(const b of P){const L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(L/.5));for(let k=1;k<=n;k++)Q.push({x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n});a=b;}
    for(const q of Q){player.x=q.x;player.y=q.y;for(let k=0;k<3;k++)tick(.05);if(room.enemies.some(e=>e.nativeId===nid))return {steps:Q.length,d:Math.hypot(q.x-X.x,q.y-X.y)};}return {steps:Q.length,d:null};},nid);
   ok(w.steps>0&&w.d!=null&&w.d>2&&w.d<=10,'② '+sn+' 끝의 문으로 걸어가는 길에 문 앞 10칸 안에서 등장(문에 닿기 전) '+JSON.stringify(w));await ticks(4);
  }else{
  await p.evaluate(Z=>{const g=window.__STORYWORLD_SAMONG_ZONES_R115__.zone(Z).goal.kills||66;window.__STORYWORLD_SAMONG_R103__.test.setKills(Math.ceil(g/2)-1);},Z);await ticks(20);
   ok(!(await p.evaluate(nid=>room.enemies.some(e=>e.nativeId===nid),nid)),'② '+sn+' 절반-1 에는 아직 없음');
   await p.evaluate(Z=>{const g=window.__STORYWORLD_SAMONG_ZONES_R115__.zone(Z).goal.kills||66;window.__STORYWORLD_SAMONG_R103__.test.setKills(Math.ceil(g/2));},Z);await ticks(20);
  }
  const g=await p.evaluate(nid=>{const e=room.enemies.find(e=>e.nativeId===nid);return e?{name:e.name,st:e.spawnState,gate:!!e.samongBossR170,hp:e.maxHp,onFloor:!blocked(e.x,e.y,.45,room)}:null;},nid);
  ok(g&&g.name===name&&g.st==='active'&&(g.gate||sm==='exit')&&g.hp>0&&g.onFloor,'② '+sn+' 처치 절반에 깨어 등장 '+JSON.stringify(g));
  {await ticks(4);const h=await p.evaluate(()=>{updateHUD();return (document.getElementById('questUnlock')?.textContent||'')+'|'+(document.getElementById('questText')?.textContent||'');});ok(h.includes(name),'② '+sn+' HUD 에 쓰러뜨려야 문 '+JSON.stringify(h));}
  await p.evaluate(([nid,sm])=>{const e=room.enemies.find(e=>e.nativeId===nid);e.hp=e.maxHp=1e9;/* 앞 구역에서 쌓인 EGO·소환이 그리기 검사 중 사념체를 먼저 쓰러뜨리지 않게(검사 도구 상태만) */if(sm!=='exit'){player.x=e.x+3.5;player.y=e.y+.2;}},[nid,sm]);await waitGame(.4);
  const idle=await p.evaluate(nid=>{const e=room.enemies.find(e=>e.nativeId===nid);return JSON.stringify(window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.(e.id)||null);},nid);
  ok(new RegExp('r1463/'+dir+'/').test(idle),'③ '+sn+' 자기 시트로 그림 '+idle.slice(0,110));
  await p.screenshot({path:out+'/r1463-'+dir+'-body.png'});
  const f0=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect().fxDrawn);
  await p.evaluate(([nid,sm])=>{const e=room.enemies.find(e=>e.nativeId===nid);if(sm!=='exit'){player.x=e.x+2.5;player.y=e.y+.3;}window.__STORYWORLD_THOUGHTFORM_R1462__.cast(e);},[nid,sm]);/* 미로: 영웅을 옮기면 끝의 문 칸에 닿아 다음 구역으로 넘어감 → 걸어온 자리(사념체 3.6~4.5칸 앞) 그대로 */
  await waitGame(.35);const look=await p.evaluate(nid=>{const e=room.enemies.find(e=>e.nativeId===nid);return JSON.stringify(window.__STORYWORLD_MOB_DIR_ART_R1377__.lookOf?.(e.id)||null);},nid);
  await waitGame(.25);await p.screenshot({path:out+'/r1463-'+dir+'-skill.png'});await waitGame(1.0);
  const I=await p.evaluate(()=>window.__STORYWORLD_THOUGHTFORM_R1462__.inspect());
  ok(new RegExp('r1463/'+dir+'/skill_cast_side8').test(look)&&I.fxDrawn>f0&&I.errors===0,'③ '+sn+' 시전 시트·이펙트 '+JSON.stringify({look:look.slice(0,90),fx:I.fxDrawn-f0,last:I.lastDraw&&I.lastDraw.src,err:I.lastError}));
  /* 다음 차례가 있으면 쓰러뜨린 뒤 한 tick 씩 보며 나오는 순간을 잡는다 — 앞 구역에서 쌓인 EGO·소환이 막 나온 다음 차례를 곧바로 쓰러뜨리거나 밀쳐 벽에 붙이지 않게 그 순간 체력 고정·자리 기록(검사 도구 상태만) */
  let born=null;if(nextNid)born=await p.evaluate(([nid,nx])=>{for(const e of room.enemies)if(e.nativeId===nid&&e.hp>0){e.hp=0;e.spawnState='active';killEnemy(e);}
    for(let i=0;i<120;i++){tick(.05);const q=room.enemies.find(e=>e.nativeId===nx&&e.hp>0);if(q){q.hp=q.maxHp=1e9;return {i,onFloor:!blocked(q.x,q.y,.45,room),d:Math.hypot(q.x-player.x,q.y-player.y)};}}return null;},[nid,nextNid]);
  else await kill(new Function('return e=>e.nativeId==='+JSON.stringify(nid))());
  await ticks(nextNid?20:120);
  const d=await p.evaluate(([dk,nx])=>({gate:room.enemies.some(e=>e.samongBossR170&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead'),unlock:document.getElementById('questUnlock')?.textContent||'',def:window.__STORYWORLD_THOUGHTFORM_R1462__.defeated()[dk],next:nx?room.enemies.filter(e=>e.nativeId===nx&&e.hp>0).map(e=>({n:e.name,st:e.spawnState,onFloor:!blocked(e.x,e.y,.45,room)})):null}),[dkey,nextNid]);
  if(nextNid){ok(d.def===1&&d.gate&&d.next.length===1&&d.next[0].st==='active'&&born&&born.i<=3&&born.onFloor&&born.d>=4&&born.d<=9,'④ '+sn+' 쓰러뜨리자 같은 구역 다음 차례가 곧바로(빈 바닥, 영웅 4~9칸) 나옴·기억 '+JSON.stringify({...d,born}));
   /* 다음 차례는 살려 둔 채 다음 바퀴에서 구역에 다시 들어와 제 조건(처치 절반·끝의 문)으로 나오는지 본다 */}
  else ok(!d.gate&&!/악성 사념체/.test(d.unlock)&&d.def===1,'④ '+sn+' 쓰러진 뒤 잠금 풀림·기억 '+JSON.stringify(d));
 }
}catch(e){fail++;console.log('FAIL error',String(e).slice(0,300));try{await p.screenshot({path:out+'/r1463-tower-error.png'});}catch(_){}}
console.log(`R1463 tower browser ${pass}/${pass+fail}`);await b.close();process.exit(fail?1:0);
