// R1733 병원 미로(ep1a08)의 추가 순찰 적 12마리 — 난이도 배수와 저장·불러오기 — 진짜 엔진(Node VM) 검사, 화면 검증 아님
//  미로가 나중에 세우는 순찰 적은 제 체력(R61)을 받기 전에 난이도 배수가 먼저 걸려서, 처음엔 같은 종류보다 2.4배(노말) 많고 저장을 불러오면 0.35~0.58배로 줄었다.
//  777 로 들어가면 배수를 한 번 더 걸어 드러나지 않는다 → 보통 캠페인처럼 저장에서 이어 들어간다.
'use strict';const fs=require('fs'),path=require('path'),crypto=require('crypto'),{createHarness}=require('../harness.cjs');
const R=path.join(__dirname,'..','..'),F='hospital-maze-progression.js',Z='ep1a08',checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d});
{const src=fs.readFileSync(path.join(R,'client-source',F)),run=fs.readFileSync(path.join(R,'runtime-text',F)),man=new Map(JSON.parse(fs.readFileSync(path.join(R,'runtime-manifest.json'),'utf8')).files.map(f=>[f.path,f.sha256]));
 ok('배포 사본·목록 해시가 원본과 같다',src.equals(run)&&man.get(F)===crypto.createHash('sha256').update(run).digest('hex'));
 ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1733/r1733-cpu-check.cjs'));}
const near=(a,b)=>Math.abs(a-b)<=Math.max(.02,Math.abs(b)*1e-6),SKIP='for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);auto=false;settings.autoSkill=false;player.invincible=999;';
const ROWS="JSON.stringify(room.enemies.filter(e=>!e.boss&&!e.midboss&&!e.mazeEliteR2).map(e=>({id:e.id,add:!!e.mazeAddedR1,kind:e.nativeId,hp:e.hp,max:e.maxHp,melee:e.meleeHpSW35||1,base:e.difficultyBaseHpR63,f:e.difficultyFactorR63,dmg:e.damage})))";
const rows=h=>JSON.parse(h.run(ROWS)),save=h=>JSON.parse(JSON.stringify(h.run('serializeSave()')));
// 추가 순찰 적의 (근접 배수를 뺀) 체력·피해가 같은 종류의 원래 적과 같은가
function odd(list){const own=new Map(list.filter(e=>!e.add).map(e=>[e.kind,e]));return list.filter(e=>e.add).filter(e=>{const o=own.get(e.kind);return !o||!near(e.max/e.melee,o.max/o.melee)||!near(e.max,e.base*e.f)||!near(e.dmg,o.dmg);}).map(e=>[e.id,e.kind,Math.round(e.max),Math.round(own.get(e.kind)?.max)]);}
(async()=>{
 const B=createHarness({timeoutMs:60000});await B.boot();await B.run("newGame('hwando')");B.run(SKIP);const base=JSON.stringify(save(B)),ids=JSON.parse(B.run('JSON.stringify(regions.map(r=>r.id))')),at=ids.indexOf(Z);
 async function load(h,raw){h.context.saveIn=JSON.parse(JSON.stringify(raw));await h.run('restoreSave(saveIn)');h.run(SKIP);}
 const HP={};
 for(const tier of ['easy','normal','hard']){
  const h=createHarness({timeoutMs:60000});await h.boot();const raw=JSON.parse(base);Object.assign(raw,{zone:'hub',rooms:{},progress:{STORY:Object.fromEntries(ids.slice(0,at).map(k=>[k,true])),DREAM:{}},visited:ids.slice(0,at+1)});delete raw.worldMazeR81;delete raw.worldR74;raw.player.x=raw.player.y=undefined;raw.player.level=at;await load(h,raw);
  await h.run(`enterRegion('${Z}')`);if(h.run('__STORYWORLD_PROGRESSION_R71__.difficultyState().open')){h.run(`__STORYWORLD_PROGRESSION_R71__.selectDifficulty('${tier}')`);await h.run('__STORYWORLD_PROGRESSION_R71__.confirmDifficulty()');}h.run(SKIP);
  const A=rows(h);HP[tier]=A.find(e=>e.add)?.max;ok(`${tier}: 들어선 순간 — 추가 순찰 적 12마리가 같은 종류와 같다`,h.run('zone')===Z&&A.filter(e=>e.add).length===12&&!odd(A).length,odd(A).slice(0,3));
  h.run('tick(1/30);tick(1/30)');save(h);ok(`${tier}: 몇 틱·저장 뒤에도 같다`,!odd(rows(h)).length,odd(rows(h)).slice(0,3));
  // 싸우던 중(한 마리는 쓰러지고 한 마리는 절반) 저장 → 같은 창·새 창에서 불러오기
  h.run("{const a=room.enemies.filter(e=>e.mazeAddedR1);a[0].hp=0;killEnemy(a[0]);a[1].hp=a[1].maxHp*.5;}");const S=save(h),L=rows(h).filter(e=>e.hp>0);
  const same=list=>{const m=new Map(list.map(e=>[e.id,e]));return L.filter(e=>!m.has(e.id)||!near(m.get(e.id).max,e.max)||!near(m.get(e.id).hp,e.hp)||!near(m.get(e.id).dmg,e.dmg)).map(e=>[e.id,Math.round(e.hp),Math.round(e.max),Math.round(m.get(e.id)?.hp),Math.round(m.get(e.id)?.max)]);};
  await load(h,S);ok(`${tier}: 같은 창에서 불러와도 체력·피해가 그대로`,!same(rows(h)).length&&!odd(rows(h)).length,same(rows(h)).slice(0,3));
  if(tier==='normal'){const c=createHarness({timeoutMs:60000});await c.boot();await load(c,S);ok('normal: 새로 연 창에서 불러와도 그대로',!same(rows(c)).length&&!odd(rows(c)).length,same(rows(c)).slice(0,3));
   // 고치기 전에 저장된 기록: 옛 기준값(501.6, 근접 1382.2)으로 남아 있다 → 남은 비율을 지키며 제 체력으로
   const old=JSON.parse(JSON.stringify(S)),key=Object.keys(old.campaignHpR63.rooms).find(k=>k.endsWith(':'+Z)),room=old.campaignHpR63.rooms[key];let n=0;for(const [id,m] of Object.entries(room))if(id.includes('maze-patrol-r1')){m.base=m.meleeHpSW35?1382.20896:501.6;n++;}
   await load(c,old);save(c);ok('normal: 고치기 전 저장도 제 체력으로 돌아온다(남은 비율 그대로)',n>5&&!same(rows(c)).length&&!odd(rows(c)).length,{n,d:same(rows(c)).slice(0,3)});}
  const errs=h.run('errors');ok(`${tier}: 엔진 오류 0`,!errs.length,errs);
 }
 ok('난이도가 높을수록 체력이 많다',HP.easy<HP.normal&&HP.normal<HP.hard,HP);
 let f=0;for(const c of checks){console.log((c.p?'PASS ':'FAIL ')+c.n+(c.p?'':' '+JSON.stringify(c.d)?.slice(0,500)));if(!c.p)f++;}console.log(`R1733 ${checks.length-f}/${checks.length}`);process.exit(f?1:0);
})().catch(e=>{console.error(e.stack);process.exit(1);});
