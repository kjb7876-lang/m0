// R1730 싸우는 도중 중간보스(R81 구역 수호자)의 최대 체력이 바뀌지 않는다 — 진짜 엔진(Node VM) 검사, 화면 검증 아님
//  수호자 체력 = 같은 종류 일반 몹 가운데 '첫 몹'의 체력 × 6. 첫 몹이 쓰러지면 다음 몹이 기준이 되는데, 그 몹이 분대 우두머리(R373, 체력 1.6배)면 자동 저장 순간 수호자 체력이 1.6배로 뛰었다가 우두머리가 쓰러지면 돌아왔다.
'use strict';const fs=require('fs'),path=require('path'),crypto=require('crypto'),{createHarness}=require('../harness.cjs');
const R=path.join(__dirname,'..','..'),F='world-combat-r78.js',checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d});
{const src=fs.readFileSync(path.join(R,'client-source',F)),run=fs.readFileSync(path.join(R,'runtime-text',F)),man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
 ok('배포 사본·목록 해시가 원본과 같다',src.equals(run)&&man.get(F)===crypto.createHash('sha256').update(run).digest('hex'));
 ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1730/r1730-cpu-check.cjs'));}
const near=(a,b)=>Math.abs(a-b)<=Math.max(.02,Math.abs(b)*1e-6),same=(a,b)=>a.length===b.length&&a.every((v,i)=>near(v,b[i]));
const SKIP='for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);auto=false;settings.autoSkill=false;player.invincible=999;';
const ROW="room.enemies.filter(e=>e.wardChampionR81).sort((a,b)=>a.id<b.id?-1:1)",MAX=`${ROW}.map(e=>e.maxHp)`,HP=`${ROW}.map(e=>e.hp)`;
const PLAIN="room.enemies.filter(e=>e.hp>0&&!e.wardChampionR81&&!e.boss&&!e.midboss)";
async function enter(h,zone,tier){await h.run(`__STORYWORLD_CHEAT777__.go('${zone}','STORY')`);if(h.run('__STORYWORLD_PROGRESSION_R71__.difficultyState().open')){h.run(`__STORYWORLD_PROGRESSION_R71__.selectDifficulty('${tier}')`);await h.run('__STORYWORLD_PROGRESSION_R71__.confirmDifficulty()');}h.run(SKIP);return h.run('zone');}
(async()=>{
 const h=createHarness({timeoutMs:60000});await h.boot();await h.run("newGame('hwando')");h.run(SKIP);await h.run("__STORYWORLD_CHEAT777__.activate('777')");
 for(const zone of ['dist02','u203']){
  await enter(h,zone,'normal');const M0=h.run(MAX);h.run('serializeSave()');
  ok(`${zone}: 정상 경로 — 들어선 뒤 저장해도 그대로`,M0.length>1&&same(h.run(MAX),M0),{M0,now:h.run(MAX)});
  const lead=h.run(`${PLAIN}.filter(e=>e.squadLeaderR373).length`);ok(`${zone}: 이 지역에 우두머리가 있다(재현 조건)`,lead>0,lead);
  // 첫 수호자는 절반 체력으로 두고, 일반 몹을 앞에서부터 하나씩 쓰러뜨리며 저장한다
  h.run(`{const c=${ROW}[0];c.hp=c.maxHp*.5;}`);const H0=h.run(HP),bad=[];let n=0,mid=null;
  while(h.run(`${PLAIN}.length`)&&n<80){n++;h.run(`{const e=${PLAIN}[0];e.hp=0;killEnemy(e);serializeSave();}`);const m=h.run(MAX),v=h.run(HP);if(!same(m,M0)||!same(v,H0))bad.push([n,m.map(Math.round),v.map(Math.round)]);if(n===16)mid=JSON.stringify(h.run('serializeSave()'));}
  ok(`${zone}: 일반 몹 ${n}마리를 하나씩 쓰러뜨리며 저장해도 수호자 최대·남은 체력이 그대로`,n>16&&!bad.length,bad.slice(0,4));
  // 싸우던 중의 저장을 다시 불러온다(같은 창, 새로 연 창)
  h.context.midSave=JSON.parse(mid);await h.run('restoreSave(midSave)');h.run(SKIP);h.run('serializeSave()');ok(`${zone}: 싸우던 중 저장을 불러와도 그대로`,same(h.run(MAX),M0)&&same(h.run(HP),H0),{M0,max:h.run(MAX),hp:h.run(HP)});
  if(zone==='u203'){const c=createHarness({timeoutMs:60000});await c.boot();c.context.midSave=JSON.parse(mid);await c.run('restoreSave(midSave)');c.run(SKIP);c.run('serializeSave()');ok(`${zone}: 새로 연 창에서 불러와도 그대로`,same(c.run(MAX),M0)&&same(c.run(HP),H0),{M0,max:c.run(MAX),hp:c.run(HP)});
   // 고치기 전에 1.6배로 부푼 채 저장된 기록: 남은 비율을 지키며 제 체력으로 돌아온다
   const old=JSON.parse(mid),key=Object.keys(old.worldMazeR81.rooms).find(k=>k.endsWith(':'+zone));for(const r of old.worldMazeR81.rooms[key].champions){r.maxHp*=1.6;r.hp*=1.6;}
   c.context.midSave=old;await c.run('restoreSave(midSave)');c.run(SKIP);c.run('serializeSave()');ok(`${zone}: 부푼 채 저장된 옛 기록은 비율대로 돌아온다`,same(c.run(MAX),M0)&&same(c.run(HP),H0),{max:c.run(MAX),hp:c.run(HP)});}
  // 난이도 단계는 예전처럼 따라간다(우두머리만 남은 뒤에도)
  const tier=h.run(`(()=>{const f=e=>e.difficultyFactorR63,c=${ROW}[0],d=${PLAIN}[0];return d?[f(c),f(d)]:null;})()`);ok(`${zone}: 수호자와 일반 몹의 난이도 배수가 같다`,tier&&near(tier[0],tier[1]),tier);
 }
 // 어려움으로 새로 들어가면 배수만큼 커진다: 같은 지역 보통 → 어려움
 {const a=createHarness({timeoutMs:60000});await a.boot();await a.run("newGame('hwando')");a.run(SKIP);await a.run("__STORYWORLD_CHEAT777__.activate('777')");await enter(a,'dist02','hard');const M=a.run(MAX),d=a.run(`${PLAIN}.find(e=>!e.squadLeaderR373)`);const want=d.maxHp/(d.meleeHpSW35||1)*6;
  ok('어려움: 수호자 = 첫 몹(기본) × 6',M.every(v=>near(v,want)),{M,want});a.run(`{for(let i=0;i<12;i++){const e=${PLAIN}[0];e.hp=0;killEnemy(e);serializeSave();}}`);ok('어려움: 쓰러뜨리며 저장해도 그대로',same(a.run(MAX),M),a.run(MAX));}
 const errs=h.run('errors');ok('엔진 오류 0',!errs.length,errs);
 let f=0;for(const c of checks){console.log((c.p?'PASS ':'FAIL ')+c.n+(c.p?'':' '+JSON.stringify(c.d)?.slice(0,500)));if(!c.p)f++;}console.log(`R1730 ${checks.length-f}/${checks.length}`);process.exit(f?1:0);
})().catch(e=>{console.error(e.stack);process.exit(1);});
