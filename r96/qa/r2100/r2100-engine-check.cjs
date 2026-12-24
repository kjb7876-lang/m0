'use strict';
// R2100 자아 회복도 — 실제 빌드(site)를 Node VM 에서 통째로 돌려 피해·드롭·저장이 게임 안에서 맞는지 본다(그림·실제 플레이는 아님).
//  node r2100-engine-check.cjs
const {createHarness}=require('../harness.cjs');const flush=()=>new Promise(r=>setImmediate(r));
let failed=0,passed=0;const check=(name,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':' '+JSON.stringify(d)));ok?passed++:failed++;};const settle=async run=>{for(let i=0;i<8;i++){await flush();run(skip);}};const near=(a,b,t=.005)=>Math.abs(a-b)<=t*Math.max(1,Math.abs(b));
const skip='for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';
const HELP=`globalThis.SR=()=>window.__STORYWORLD_SELF_RECOVERY_R2100__;globalThis.BIG=e=>(e.boss||e.midboss)&&e.hp>0;
 globalThis.CALL=()=>{const rows=room.enemies.filter(e=>BIG(e)&&e.spawnState==='hidden');room.engaged=false;room.encounterStage='bossReady';const keep=room.activeEncounter;room.activeEncounter='finalBoss';if(!summon3(rows,'boss'))room.activeEncounter=keep;return rows.length;};
 /* 같은 적·같은 값으로 켬/끔을 견준다: 다른 배율(광폭화·곡선·절반)은 양쪽에 똑같이 걸린다 */
 globalThis.RATIO=(e,v,p,src)=>{const one=on=>{SR().set({on});if(p!=null)SR().setTest(p);e.spawnState='active';time+=2;/* 무한생존 보스는 1초에 6% 까지만 깎인다(R600) */e.hp=e.maxHp;e.deadRecorded=false;for(const k of ['invulnerable','invincible'])if(e[k])e[k]=0;const b=e.hp;hitEnemy(e,v,src);const d=b-e.hp;e.hp=e.maxHp;return d;};const a=one(false),b=one(true);return a>0?b/a:0;};0`;
async function fresh(cheat){const h=createHarness({timeoutMs:120000}),run=c=>h.run(c);await h.boot();await run("newGame('hwando')");run(skip);if(cheat){await run("window.__STORYWORLD_CHEAT777__.activate('777')");run(skip);}run(HELP);return {h,run};}
(async()=>{
 const [A,B]=[await fresh(true),await fresh(false)];
 check('오버레이가 실림',A.run('!!SR()'),0);if(!A.run('!!SR()')){console.log(JSON.stringify({passed,failed}));process.exitCode=1;return;}
 {const {run}=A;const enter=async(z,d,l='STORY')=>{run(`if(room){room.enemies=[];room.engaged=false;room.finalizing=false;room.encounterStage='fieldReady';room.activeEncounter='';}projectiles=[];hazards=[];delayed=[];delete world['${l}:${z}'];0`);const ok=await run(`enterRegion('${z}',null,{layer:'${l}',travel777R72:true,noStory:true,difficultyR63:'${d}'})`);await flush();run(skip);if(!ok||run('zone')!==z)throw Error('지역에 못 들어감 '+z);};
  const P=run('SR().pure');const step=z=>run(`SR().stepOf('${z}')`);
  for(const [z,l] of [['dist00','STORY'],['ep1b09','STORY'],['last305','STORY'],['cult04','STORY'],['u203','DREAM']])for(const d of ['easy','normal','hard']){
   await enter(z,d,l);run('CALL()');const r=run(`(()=>{const b=room.enemies.find(e=>e.boss&&e.hp>0),m=room.enemies.find(e=>!e.boss&&!e.midboss&&!e.persona&&e.hp>0);return {sp:SR().kindOf(b),b0:RATIO(b,b.maxHp*.01,0),b50:RATIO(b,b.maxHp*.01,50),m0:m?RATIO(m,m.maxHp*.1,0):null,m100:m?RATIO(m,m.maxHp*.1,100):null};})()`);
   const c={mode:'story',tier:d,step:step(z)};
   check(`${l} ${z} ${d} 보스·일반 몹 피해 배율`,near(r.b0,1/P.resist(c,r.sp))&&near(r.b50,1.5/P.resist(c,r.sp))&&(r.m0===null||near(r.m0,1/P.resist(c,'mob'))&&near(r.m100,2/P.resist(c,'mob'))),r);
   if(d==='easy')check(`${l} ${z} 이지는 0% 에서 지금 그대로`,near(r.b0,1)&&(r.m0===null||near(r.m0,1)),r);
   if(d==='hard')check(`${l} ${z} 하드 보스는 0% 에서 더 단단함`,r.b0<=.87,r);}
  // 노멀: 이야기를 차례로 깨면(보스를 처음 이긴 몫만) 어느 지역에 들어갈 때도 권장보다 0.5% 넘게 모자라지 않음 = 반복 사냥이 필요 없음
  {const rows=run("regions.filter(r=>r.id!=='hub').map(r=>[r.id,SR().bossesOf(r.id)])");let v=0,worst=9,at='';for(const [id,k] of rows){if(!k)continue;const need=P.rec({mode:'story',tier:'normal',step:step(id)});if(v-need<worst){worst=v-need;at=id;}for(const c of k)v=Math.min(100,v+P.gain(v,P.GAIN.story[c]));}
   check('노멀은 첫 처치만으로 권장을 따라감(반복 사냥 없음)',worst>=-.5,[at,worst]);check('이야기를 한 번 다 깨면 45~60%',v>=45&&v<=60,v);console.log('  이야기 한 바퀴 뒤 회복도',v.toFixed(1));}
  // 777 칸
  check('777 값은 별도',run("SR().setTest(66).ok&&SR().value()===66"),0);
  // 무한생존
  //  777 이 켜진 채로는 새 판이 막힌다(엔진 규칙) → 보통 상태로 무한생존을 연 다음 777 을 켜서 회복도 값을 바꿔 본다.
  for(const d of ['easy','normal','hard','nightmare']){if(run('window.__STORYWORLD_CHEAT777__.active()')){await run('window.__STORYWORLD_CHEAT777__.leave()');await settle(run);}
   await run(`window.__STORYWORLD_SURVIVAL_R600__.start('hwando','${d}')`);await settle(run);await run("window.__STORYWORLD_CHEAT777__.activate('777')");await settle(run);
   const r=run(`(()=>{const S=window.__STORYWORLD_SURVIVAL_R600__;if(!S.active()||!room.survivalR600)return {no:1};S.qaBossIn();const b=room.enemies.find(e=>e.r600Boss);S.finaleWave();for(let i=0;i<20;i++)tick(.05);/* 나타나는 동안은 맞지 않는다 */const m=room.enemies.find(e=>!e.r600Boss&&e.hp>0);return {n:room.enemies.length,b0:b?RATIO(b,b.maxHp*.002,0):null,m0:m?RATIO(m,m.maxHp*.1,0):null,m70:m?RATIO(m,m.maxHp*.1,70):null};})()`);
   const c={mode:'survival',tier:d,step:0};check(`무한생존 ${d} 배율`,!r.no&&(r.b0===null||near(r.b0,1/P.resist(c,'boss')))&&r.m0!==null&&near(r.m0,1/P.resist(c,'mob'))&&near(r.m70,1.7/P.resist(c,'mob')),r);
   // 무한생존 보스는 1초에 6% 까지만 깎이고 보통 이 상한에 닿는다 → 상한도 회복도를 따라가지 않으면 회복도가 아무 일도 하지 않는다(실측: 어려움·악몽 0% 가 보통과 같은 30초).
   const cap=run(`(()=>{const b=room.enemies.find(e=>e.r600Boss&&e.hp>0),one=v=>{SR().setTest(v);time+=2;b.hp=b.maxHp;hitEnemy(b,1e9);const d=(b.maxHp-b.hp)/b.maxHp;b.hp=b.maxHp;return d;};return {c0:one(0),c40:one(40),c70:one(70),c100:one(100)};})()`),e0=1/P.resist(c,'boss');
   check(`무한생존 ${d} 보스 초당 상한도 회복도를 따라감`,(d==='easy'||d==='normal'?near(cap.c0,.06):cap.c0<=.06*e0*e0*1.02&&cap.c0>=.006)&&cap.c100>cap.c70&&cap.c70>cap.c40&&cap.c40>cap.c0&&cap.c100<=.121,cap);}
 }
 {const {h,run}=B;check('일반 저장에서 시작은 0%',run('SR().value()')===0,run('SR().value()'));
  //  777 이 아닐 때는 난이도 고르는 창이 먼저 뜬다 → 노말을 고르고 확인한다.
  await run("enterRegion('dist00',null,{layer:'STORY',noStory:true,difficultyR63:'normal'})");await flush();run("(()=>{const P=window.__STORYWORLD_PROGRESSION_R71__;P.selectDifficulty('normal');P.confirmDifficulty();})()");await settle(run);check('지역에 들어감',run('zone')==='dist00',run('zone'));
  const k=run("(()=>{CALL();const b=room.enemies.find(e=>e.boss);b.spawnState='active';/* 다 나타난 뒤 */const v0=SR().value();hitEnemy(b,b.maxHp*.0001);b.hp=1;hitEnemy(b,1e6);return {dead:b.deadRecorded===true,v0,v:SR().value()};})()");await flush();run(skip);
  check('첫 보스를 이기면 회복도가 오름',k.dead&&k.v0===0&&k.v===run('SR().pure.GAIN.story.B'),k);
  h.context.saved=JSON.parse(JSON.stringify(run('serializeSave()')));check('저장에 담김',h.context.saved.selfRecoveryR2100&&h.context.saved.selfRecoveryR2100.story===k.v,h.context.saved.selfRecoveryR2100);
  await run('restoreSave(saved)');await flush();run(skip);check('불러와도 그대로',run('SR().value()')===k.v,run('SR().value()'));
  h.context.old=JSON.parse(JSON.stringify(h.context.saved));delete h.context.old.selfRecoveryR2100;h.context.old.progress={STORY:{dist00:true,dist01:true,dist02:true},DREAM:{}};
  const C=await fresh(false);C.h.context.old=h.context.old;const okOld=await C.run('restoreSave(old)');await flush();C.run(skip);check('회복도 이전 저장도 열리고 이긴 보스를 쳐 줌',okOld!==false&&near(C.run('SR().value()'),1+.5+.5,.001),[okOld,C.run('SR().value()')]);
  // 진짜 회복도는 777 에 섞이지 않는다
  await run("window.__STORYWORLD_CHEAT777__.activate('777')");run(skip);run('SR().setTest(80);0');const in777=run('SR().value()');await run('window.__STORYWORLD_CHEAT777__.leave()');await flush();run(skip);check('777 을 나오면 진짜 값',in777===80&&run('SR().value()')===k.v,[in777,run('SR().value()')]);
  const x=run('SR().inspect()');check('오류 없음',x.stats.errors===0,x);}
 // 완전 3D 탑: 보스 초당 상한이 회복도를 따라간다(50층에 있는 것처럼 두고 실제 빌드의 dpsTake 를 부른다)
 {const f=A.run("(()=>{const T=window.__STORYWORLD_TOWER_R1431__,P=window.__STORYWORLD_TOWER_FULL3D_R1487__.pure,o={};window.__STORYWORLD_TOWER_R1431__={state:()=>({floor:50})};try{for(const v of [0,90]){SR().setTest(v);o['p'+v]=P.dpsTake([],0,1);o['k'+v]=SR().cap3d(50);}}finally{window.__STORYWORLD_TOWER_R1431__=T;SR().setTest(null);}o.cap=P.BOSS_DPS.cap;return o;})()");
  check('완전 3D 탑 50층 상한이 회복도를 따라감',near(f.p0,f.cap*f.k0)&&near(f.p90,f.cap*f.k90)&&f.p0<f.p90*.6&&f.p90<=f.cap,f);}
 // 슬레이어 R(R1813)은 한 방을 셋으로 나눈다: 줄어든 상한에 맞춰 나누지 않으면 셋째 파동이 0 이 된다(CI R1813 에서 드러남)
 {const f=A.run("(()=>{const T=window.__STORYWORLD_TOWER_R1431__,P=window.__STORYWORLD_TOWER_FULL3D_R1487__.pure,o={};try{for(const fl of [9,15,30,50])for(const v of [0,40,100]){window.__STORYWORLD_TOWER_R1431__={state:()=>({floor:fl})};SR().setTest(v);const hits=[],scale=P.bossTake(1,{hero:SR().tower3d(fl)}),share=window.__STORYWORLD_TOWER_SLAYER_R1813__.pure.share,one=share(.05,scale,P.BOSS_DPS.now?P.BOSS_DPS.now():P.BOSS_DPS.cap);o[fl+'/'+v]=[0,.4,.8].map(t=>P.dpsTake(hits,t,scale*one));o['c'+fl+'/'+v]=P.BOSS_DPS.cap*SR().cap3d(fl);}}finally{window.__STORYWORLD_TOWER_R1431__=T;SR().setTest(null);}return o;})()");
  const keys=Object.keys(f).filter(k=>k[0]!=='c');check('슬레이어 R 세 파동이 어느 층·회복도에서도 고르게 들어감',keys.length===12&&keys.every(k=>f[k][0]>0&&f[k].every(x=>near(x,f[k][0],1e-6))),f);
  check('슬레이어 R 세 파동의 합은 그 층 상한을 넘지 않음',keys.every(k=>f[k].reduce((a,b)=>a+b,0)<=f['c'+k]+1e-6));check('9층 0% 는 파동마다 약 2%(R1813 과 같음)',near(f['9/0'][2],.02,.0021),f['9/0']);}
 {const x=A.run('SR().inspect()');check('오류 없음(777 판)',x.stats.errors===0,x);}
 console.log(JSON.stringify({passed,failed}));process.exitCode=failed?1:0;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
