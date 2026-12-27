'use strict';
// R1646: 난이도를 바꿔도 보스 체력이 똑같던 버그. 사용자 2026-12-24 결정 "이지만 낮추기"
//  = 이지 보스 체력은 지금의 80%, 노말·하드는 지금 숫자 그대로.
// R2683·R2684: 사용자 2026-12-27 카드 "노말의 1.3배로"·"끝 보스도 1.3배로" = 하드의 중간보스·악성 사념체·이야기 끝 보스는 노말의 1.3배.
//  원인: 숨어 있는 보스에는 난이도 배율(이지 .2·노말 .25·하드 .4)이 걸려 있지만, 나타나는 순간(summon3) R61 이 체력을 원래 값으로 되돌리고 배율을 다시 안 곱했다.
//  실제 빌드(site)를 Node VM 에서 돌린다. 문까지 걸어가는 길은 건너뛰고 보스를 바로 부른다. 브라우저 실제 흐름은 qa/r1646/tier-browser.mjs.
//  node r1646-cpu-check.cjs            대표 지역 13곳
//  node r1646-cpu-check.cjs --all      보스·중간보스가 있는 53곳 모두
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../..');
const {createHarness}=require('../harness.cjs');const flush=()=>new Promise(r=>setImmediate(r));
let failed=0,passed=0;const check=(name,ok,d)=>{console.log((ok?'PASS ':'FAIL ')+name+(ok?'':' '+JSON.stringify(d)));ok?passed++:failed++;};
const near=(a,b,t=.02)=>Math.abs(a-b)<=t;
// 보스 체력은 끝자리가 666 이 되게 천 단위로 맞춘 뒤 1.66 을 곱한다(R71). 80% 도 같은 규칙으로 정확히 맞아야 한다.
const eased=n=>(Math.max(0,Math.round((n.canon*.8-666)/1000))*1000+666)*1.66*(n.special?2:1);
// 끝자리 맞춤(천 단위 반올림 ±500, 666)이 노말과 하드에 따로 들어가 실제 비율은 1.27~1.33 이 된다.
const hard=n=>(Math.max(0,Math.round((n.canon*1.3-666)/1000))*1000+666)*1.66*(n.special?2:1);
// 고치기 전 main(185be8773)에서 잰, 나타난 뒤의 최대 체력. 노말은 이 숫자 그대로여야 한다.
const NOW={dist00:{'dist00-boss':42606},dist06:{'mb-dist06':54226,'dist06-boss':54226},ep1a08:{'mb-ep1a08':55886},ep1b09:{'mb-ep1b09':84106,'b09-boss':168211},u203:{'u203-mid':97386,'u203-boss':194771},
 last305:{'l305-boss':104026},last301:{'l301-boss':105686},last303:{'l303-boss':218011},kair05:{'kair-great-01':117306},kair03:{'k103-boss':261171},hando03:{'mb-hando03':138886,'h103-boss':277771},murder03:{'mb-murder03':null,'blue-executor':null},cult04:{'c104-mid':160466,'c104-boss':320931}};
(async()=>{
 const f='combat-r170.js',src=fs.readFileSync(path.join(root,'client-source',f),'utf8');
 check('원본·실행본·빌드가 같음',['runtime-text','hospital-three-pc/site'].every(d=>src===fs.readFileSync(path.join(root,d,f),'utf8')));
 check('pages.yml 이 이 검사를 돌림',/r96\/qa\/r1646\/r1646-cpu-check\.cjs/.test(fs.readFileSync(path.join(root,'../.github/workflows/pages.yml'),'utf8')));
 const h=createHarness({timeoutMs:120000}),run=c=>h.run(c);await h.boot();await run("newGame('hwando')");
 const skip='for(let i=0;i<200&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);';run(skip);
 await run("window.__STORYWORLD_CHEAT777__.activate('777')");run(skip);
 run(`globalThis.BIG=e=>(e.boss||e.midboss)&&e.hp>0;globalThis.ROW=e=>({id:e.nativeId,hp:e.hp,max:e.maxHp,factor:e.difficultyFactorR63,base:e.difficultyBaseHpR63,canon:e.healthR71CanonicalMaxHp,special:!!e.specialBossSW20,mid:!!e.midboss&&!e.boss});
  /* R78 은 문을 열기 전 보스 소환을 막는다 → 문이 열린 뒤와 같게 그 막음만 비킨다 */
  globalThis.CALL=rows=>{room.engaged=false;room.encounterStage='bossReady';const keep=room.activeEncounter;room.activeEncounter='finalBoss';const ok=summon3(rows,'boss');if(!ok)room.activeEncounter=keep;return ok;};0`);
 async function enter(z,d,l='STORY'){run(`if(room){room.enemies=[];room.engaged=false;room.finalizing=false;room.encounterStage='fieldReady';room.activeEncounter='';}projectiles=[];hazards=[];delayed=[];delete world['${l}:${z}'];0`);const ok=await run(`enterRegion('${z}',null,{layer:'${l}',travel777R72:true,noStory:true,difficultyR63:'${d}'})`);await flush();run(skip);if(!ok||run('zone')!==z||run('room.difficultyR63')!==d)throw Error('지역에 못 들어감 '+z+' '+d);}
 const spawn=()=>run("(()=>{const rows=room.enemies.filter(BIG),mob=room.enemies.find(e=>!BIG(e)&&e.hp>0),before=mob&&mob.maxHp,hidden=rows.map(ROW),ok=CALL(rows);return {ok,hidden,rows:rows.map(ROW),mobKept:!mob||mob.maxHp===before,mob:mob?mob.maxHp:0};})()");
 const all=process.argv.includes('--all'),zones=all?run("regions.filter(r=>r.bosses&&r.bosses.length||r.midboss).map(r=>r.id)"):Object.keys(NOW);
 const seen={};
 for(const z of zones){const got={};for(const d of ['easy','normal','hard']){await enter(z,d);got[d]=spawn();}seen[z]=got;
  const E=got.easy.rows,N=got.normal.rows,H=got.hard.rows,brief=()=>E.map((e,i)=>[e.id,Math.round(e.max),Math.round(N[i]?.max),Math.round(H[i]?.max)]);
  check(z+' 보스가 세 난이도에서 모두 나타남',[got.easy,got.normal,got.hard].every(g=>g.ok===true&&g.rows.length>0&&g.rows.length===E.length),[got.easy.ok,got.normal.ok,got.hard.ok]);
  check(z+' 이지 보스 체력은 노말의 80%(끝자리 666 규칙)',E.every((e,i)=>near(e.max,eased(N[i]),.5)&&e.max<N[i].max),brief());
  check(z+' 하드는 중간보스·끝 보스 모두 노말의 1.3배(끝자리 666 규칙)',H.every((e,i)=>near(e.max,hard(N[i]),.5)&&Math.abs(e.max-N[i].max*1.3)<=(830*2.3+332)*(N[i].special?2:1)),brief());
  check(z+' 가득 찬 체력으로 나타나고 저장용 값(기준×배율)도 맞음',['easy','normal','hard'].every(d=>got[d].rows.every(e=>near(e.hp,e.max,.5)&&near(e.base*e.factor,e.canon,.5))),E);
  check(z+' 일반 몹 체력은 안 바뀜',['easy','normal','hard'].every(d=>got[d].mobKept),0);
  if(NOW[z]){const want=NOW[z];check(z+' 노말 숫자가 고치기 전과 같음',N.every(e=>want[e.id]==null||near(e.max,want[e.id],1)),N.map(e=>[e.id,e.max]));}
 }
 // 특수 보스 2배는 이지에서도 그대로
 {const r=seen.last303.easy.rows.find(e=>e.id==='l303-boss');check('특수 보스(불면귀)는 이지에서도 2배가 살아 있음',r.special&&near(r.max/(r.canon*1.66),2,.05),r);}
 // 다친 채 다시 부르기·같은 난이도 다시 적용·저장 불러오기
 for(const z of ['last305','last303']){await enter(z,'easy');const a=spawn().rows[0];
  const b=run("(()=>{const e=room.enemies.find(BIG);__STORYWORLD_CAMPAIGN_R63R1__.reapplyRoom();tick(1/60);/* 특수 보스 2배는 다음 틱에 다시 붙는다 */const r=ROW(e);e.hp=e.maxHp*.5;e.spawnState='hidden';const ok=CALL([e]);return {ok,r,again:ROW(e)};})()");
  check(z+' 같은 난이도를 다시 적용해도 두 번 안 줄어듦',near(b.r.max,a.max,.5),[a.max,b.r.max]);
  check(z+' 다친 보스를 다시 불러도 두 번 안 줄고 남은 비율도 그대로',b.ok&&near(b.again.max,a.max,.5)&&near(b.again.hp/b.again.max,.5,.001),[a.max,b.again]);
  h.context.saved1646=JSON.parse(JSON.stringify(run('serializeSave()')));await run('restoreSave(saved1646)');await flush();run(skip);
  const c=run("(()=>{const e=room.enemies.find(BIG);return e?ROW(e):null;})()");
  check(z+' 저장했다 불러와도 이지 체력과 남은 비율이 그대로',c&&near(c.max,a.max,1)&&near(c.hp/c.max,.5,.005),[a.max,c]);}
 // R2683·R2684 하드 중간보스·사념체·끝 보스(불면귀 = 특수 보스 2배): 다시 적용·다시 부르기·두 번 이어하기에도 1.3배가 한 번만
 for(const [z,who] of [['dist06','mid'],['kair02','spirit'],['dist06','end'],['last303','end']]){const pick=who==='end'?"(room.enemies.find(e=>e.boss&&!e.midboss&&e.hp>0))":who==='spirit'?"(room.enemies.find(e=>e.nativeId==='r1462-sn16'))":"(room.enemies.find(e=>e.midboss&&e.hp>0))",ready=async d=>{await enter(z,d);run('for(let i=0;i<5;i++)tick(1/30)');return run(`(()=>{const e=${pick};if(!e)return null;const ok=CALL([e]);return {ok,...ROW(e)};})()`);};
  const n=await ready('normal'),a=await ready('hard');check(z+` 준비: 하드 ${who} 가 노말의 1.3배로 나타남`,n&&a&&n.mid===(who!=='end')&&near(a.max,hard(n),.5)&&near(a.hp,a.max,.5),[n,a]);if(!a)continue;
  const b=run(`(()=>{const e=${pick};__STORYWORLD_CAMPAIGN_R63R1__.reapplyRoom();tick(1/60);const r=ROW(e);e.hp=e.maxHp*.5;e.spawnState='hidden';const ok=CALL([e]);return {ok,r,again:ROW(e)};})()`);
  check(z+' '+who+' 하드를 다시 적용하거나 다시 불러도 1.3배가 한 번만',b.ok&&near(b.r.max,a.max,.5)&&near(b.again.max,a.max,.5)&&near(b.again.hp/b.again.max,.5,.001),[a.max,b]);
  for(const k of [1,2]){h.context.saved1646=JSON.parse(JSON.stringify(run('serializeSave()')));await run('restoreSave(saved1646)');await flush();run(skip);const c=run(`(()=>{const e=${pick};return e?ROW(e):null;})()`);check(z+` ${who} 하드 ${k}번 이어해도 체력과 남은 비율이 그대로`,c&&near(c.max,a.max,1)&&near(c.hp/c.max,.5,.02),[a.max,c]);}}
 // 경계: 최대 체력이 아주 작거나 이미 쓰러진 보스
 await enter('last305','easy');{const r=run("(()=>{const e=room.enemies.find(BIG);e.hp=1;const ok=CALL([e]);return {ok,...ROW(e)};})()");check('체력 1 로 나타나도 0 이하·최대 초과가 안 됨',r.hp>0&&r.hp<=r.max,r);}
 // 쓰러진 중간보스가 남아 있는 방에서 남은 보스만 부르는 실제 순서(R78 beginBoss 는 살아 있는 보스만 넘긴다)
 await enter('dist06','easy');{const r=run("(()=>{const [m,b]=['mb-dist06','dist06-boss'].map(id=>room.enemies.find(e=>e.nativeId===id));m.hp=0;m.deadRecorded=true;m.spawnState='dead';const before=m.difficultyBaseHpR63,ok=CALL([b]);return {ok,boss:ROW(b),dead:m.hp,base:[before,m.difficultyBaseHpR63]};})()");check('쓰러진 중간보스는 건드리지 않고 나온 보스만 80%',r.ok&&r.dead<=0&&r.base[0]===r.base[1]&&near(r.boss.max/54226,.8),r);}
 // 이미 난이도가 먹던 마무리 결전(한 명씩 나오는 시련·수문장·최종 보스)은 이지에서 두 번 줄지 않는다. 값은 고치기 전 main 에서 잰 것.
 const last=(n,c)=>run(`(()=>{room.enemies=room.enemies.filter(e=>!e.boss&&!e.midboss);room.engaged=false;room.encounterStage='bossReady';${c};return room.enemies.filter(e=>BIG(e)&&e.spawnState!=='hidden').map(e=>[e.id,Math.round(e.maxHp)]);})()`);
 for(const [d,l,t,c] of [['easy','STORY',32646,32646],['normal','STORY',40946,40946],['hard','STORY',64186,64186],['easy','DREAM',null,39286],['normal','DREAM',null,49246],['hard','DREAM',null,79126]]){await enter('cult04',d,l);
  if(t){const r=last('trial','room.trialIndex=0;spawnTrial3()');check(`${l} ${d} 시련 보스 체력 그대로`,r.length===1&&near(r[0][1],t,1),r);}
  const s=last('cosmic','room.cosmicIndex=0;spawnCosmic3()');check(`${l} ${d} 수문장 체력 그대로`,s.length===1&&near(s[0][1],c,1),s);
  const g=last('final','room.cosmicIndex=6;spawnCosmic3()');check(`${l} ${d} 최종 보스 체력 그대로`,g.length===1&&near(g[0][1],c,1),g);}
 // 여섯이 한꺼번에 나오는 사몽 시련은 난이도가 풀리던 곳 → 이지만 80%
 {const six={};for(const d of ['easy','normal','hard']){await enter('cult04',d,'DREAM');six[d]=last('six','room.trialIndex=0;spawnTrial3()');}
  check('사몽 시련 여섯: 이지 80%, 노말·하드 그대로',six.easy.length===6&&six.easy.every(e=>near(e[1]/195326,.8))&&['normal','hard'].every(d=>six[d].length===6&&six[d].every(e=>near(e[1],195326,1))),six);}
 // 무한생존은 제 난이도 표를 따로 쓴다 → 손대지 않는다
 await enter('last305','easy');{const r=run("(()=>{const S=window.__STORYWORLD_SURVIVAL_R600__;window.__STORYWORLD_SURVIVAL_R600__={...S,active:()=>true};try{const e=room.enemies.find(BIG);const ok=CALL([e]);return {ok,...ROW(e)};}finally{window.__STORYWORLD_SURVIVAL_R600__=S;}})()");check('무한생존 중에는 바꾸지 않음',r.ok&&near(r.max,104026,1),r);}
 // 같은 보스를 쓰는 무한생존(이야기의 문 포함)·무한의 탑은 하드에서도 그대로다
 for(const mode of ['survival','tower']){await enter('last305','hard');const r=run(`(()=>{const S=window.__STORYWORLD_SURVIVAL_R600__;if('${mode}'==='tower')room.towerR1431=true;else window.__STORYWORLD_SURVIVAL_R600__={...S,active:()=>true};try{const e=room.enemies.find(BIG);const ok=CALL([e]);return {ok,...ROW(e)};}finally{window.__STORYWORLD_SURVIVAL_R600__=S;delete room.towerR1431;}})()`);check(mode+' 하드 보스 체력은 그대로',r.ok&&near(r.max,104026,1),r);}
 // R2684 광폭화 재생: 실제 엔진에서 하드 끝 보스만 초당 0.3%. 무한생존·탑은 하드도 0.6%. 이어한 뒤에도 같다.
 {const regen=mode=>run(`(()=>{const S=window.__STORYWORLD_SURVIVAL_R600__,e=room.enemies.find(e=>e.boss&&!e.midboss&&e.hp>0);if(e.spawnState!=='active')CALL([e]);if('${mode}'==='tower')room.towerR1431=true;if('${mode}'==='survival')window.__STORYWORLD_SURVIVAL_R600__={...S,active:()=>true};
   const hit=hitEnemy;try{hitEnemy=()=>false;player.hp=maxHP();e.hp=e.maxHp*.2;tick(1/60);let up=0,t=0;for(let i=0;i<60;i++){player.hp=maxHP();const b=e.hp;tick(1/60);up+=e.hp-b;t+=1/60;}return up/e.maxHp/t;}finally{hitEnemy=hit;window.__STORYWORLD_SURVIVAL_R600__=S;delete room.towerR1431;}})()`);
  for(const [z,d,mode,want] of [['last305','easy','',.006],['last305','normal','',.006],['last305','hard','',.003],['dist06','hard','',.003],['last305','hard','tower',.006]]){await enter(z,d);const r=regen(mode);check(`${z} ${d} ${mode||'이야기'} 광폭화 재생 초당 ${want*100}%`,near(r,want,.0002),r);}
  await enter('last305','hard');regen('');h.context.saved1646=JSON.parse(JSON.stringify(run('serializeSave()')));await run('restoreSave(saved1646)');await flush();run(skip);const r=regen('');check('하드 끝 보스 이어한 뒤에도 재생 초당 0.3%',near(r,.003,.0002),r);}
 const x=run("({e:window.__STORYWORLD_COMBAT_R170__.inspect().stats.errors,l:window.__STORYWORLD_COMBAT_R170__.inspect().lastError})");check('오류 없음',x.e===0,x);
 console.log(JSON.stringify({passed,failed}));process.exitCode=failed?1:0;
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
