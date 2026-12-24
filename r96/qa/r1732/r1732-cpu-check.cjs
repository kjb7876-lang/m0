// R1732 바위가 생긴 뒤에도 같은 지역을 다시 만들 수 있다(저장 불러오기·다시 입장) — 진짜 엔진(Node VM) 검사, 화면 검증 아님
//  R204 바위 언덕의 막힘은 첫 장면을 그린 뒤에야 생긴다. 그 뒤 같은 창에서 저장을 불러오면 방을 새로 만드는데, 순찰 무리 자리 후보 7곳이 바위와 먼저 선 동료로 다 막혀
//  'No collision-safe patrol placement' 로 불러오기가 실패했다(dist03, 브라우저에서 확인). 여기서는 바위를 원으로 흉내 낸다.
'use strict';const fs=require('fs'),path=require('path'),{createHarness}=require('../harness.cjs');
const R=path.join(__dirname,'..','..'),checks=[],ok=(n,p,d)=>checks.push({n,p:!!p,d});
ok('pages.yml 이 이 검사를 돌린다',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1732/r1732-cpu-check.cjs'));
const SKIP='for(let i=0;i<80&&storyScene;i++)advanceScene();if(modal&&!storyScene)closePanel(true);auto=false;settings.autoSkill=false;player.invincible=999;';
const MOBS="r.enemies.filter(e=>/:patrol:[0-9]+$/.test(e.explorationGroup||'')&&r.explorationGroups.some(g=>g.id===e.explorationGroup))";/* 뒤 물결에 나올 순찰 무리(길목 무리는 R81 이 따로 세운다) */
(async()=>{
 const h=createHarness({timeoutMs:60000});await h.boot();await h.run("newGame('hwando')");h.run(SKIP);await h.run("__STORYWORLD_CHEAT777__.activate('777')");
 h.run(`globalThis.ROCKS=[];{const base=blocked;blocked=function(x,y,r=.27,where=room){return base.call(this,x,y,r,where)||(r>.2&&ROCKS.some(c=>Math.hypot(c[0]-x,c[1]-y)<c[2]+r));};}
  globalThis.placeAt=z=>{const r=makeRoom(z,'STORY');return{r,rows:${MOBS}.map(e=>[e.id,+e.x.toFixed(3),+e.y.toFixed(3),e.explorationGroup]),groups:r.explorationGroups.map(g=>[g.id,g.x,g.y,g.enemyIds.length])};};
  globalThis.faults=(r)=>{const out=[],m=${MOBS};for(const e of m){const rad=e.combatProfile?.bodyBlock?.r||.3,g=r.explorationGroups.find(g=>g.id===e.explorationGroup);
   if(blocked(e.x,e.y,rad,r))out.push('막힌 자리 '+e.id);if(e.homeX!==e.x||e.homeY!==e.y)out.push('집 자리 다름 '+e.id);if(Math.hypot(e.x-g.x,e.y-g.y)>e.explorationLeash)out.push('무리에서 멂 '+e.id);
   if(![...(r.exploration.starts||[r.exploration.entry]),r.objective].some(s=>{const l=findPath(s,{x:e.x,y:e.y},r).at(-1);return l&&Math.hypot(l.x-e.x,l.y-e.y)<=1;}))out.push('걸어서 못 감 '+e.id);
   for(const a of m)if(a!==e&&Math.hypot(a.x-e.x,a.y-e.y)<rad+(a.combatProfile?.bodyBlock?.r||.3))out.push('겹침 '+e.id+' '+a.id);}return out;};`);
 for(const z of ['dist03','dist04','u203']){
  const [A,G]=JSON.parse(h.run(`(()=>{ROCKS=[];const p=placeAt('${z}');return JSON.stringify([p.rows,p.groups]);})()`));
  // 회귀: 바위가 없으면 예전 후보 7곳을 그대로 쓴다
  const OFF=[[-.85,-.55],[.85,-.55],[0,.9],[-1.4,0],[1.4,0],[0,-1.5],[0,1.5]],site=new Map(G.map(g=>[g[0],g]));
  ok(`${z}: 바위가 없으면 예전 후보 자리에 선다`,A.length>4&&A.every(([,x,y,g])=>OFF.some(o=>Math.hypot(site.get(g)[1]+o[0]-x,site.get(g)[2]+o[1]-y)<.3)),A.find(([,x,y,g])=>!OFF.some(o=>Math.hypot(site.get(g)[1]+o[0]-x,site.get(g)[2]+o[1]-y)<.3)));
  // 무리마다 옆 자리를 막는 바위(후보 하나만 남는 꼴) → 다시 만들기가 실패하지 않는다
  for(const [name,rocks] of [['오른쪽 바위','[g[1]+1.9,g[2]-.9,.95],[g[1]-1.9,g[2]-.9,.95]'],['자리 한가운데 바위(후보 7곳 모두 막힘)','[g[1],g[2],1.75]']]){
   const out=JSON.parse(h.run(`(()=>{const G=${JSON.stringify(G)};const res=[];for(const g of G){ROCKS=[${rocks}];try{const p=placeAt('${z}');res.push([g[0],p.rows.length,faults(p.r).slice(0,3)]);}catch(e){res.push([g[0],0,[String(e.message)]]);}}ROCKS=[];return JSON.stringify(res);})()`));
   ok(`${z}: ${name} — 무리 ${out.length}곳 모두 안전한 자리`,out.length>2&&out.every(r=>r[1]===A.length&&!r[2].length),out.filter(r=>r[2].length||r[1]!==A.length).slice(0,3));}
 }
 // 실제로 겪은 길: 지역에 들어간 뒤 바위가 생기고, 저장을 같은 창에서 불러온다
 await h.run("__STORYWORLD_CHEAT777__.go('dist03','STORY')");if(h.run('__STORYWORLD_PROGRESSION_R71__.difficultyState().open')){h.run("__STORYWORLD_PROGRESSION_R71__.selectDifficulty('normal')");await h.run('__STORYWORLD_PROGRESSION_R71__.confirmDifficulty()');}h.run(SKIP);
 ok('dist03 에 들어감',h.run('zone')==='dist03');const S=JSON.parse(h.run(`{const e=room.enemies.find(e=>e.hp>0&&!e.wardChampionR81);e.hp=0;killEnemy(e);}JSON.stringify(serializeSave())`)),live=h.run('room.enemies.filter(e=>e.hp>0).length');h.context.saveNow=S;
 h.run("{const g=room.explorationGroups[2];ROCKS=[[g.x+1.9,g.y-.9,.95],[g.x-1.9,g.y-.9,.95]];}");let err=null;try{await h.run('restoreSave(saveNow)');}catch(e){err=String(e.message);}h.run(SKIP);
 ok('바위가 생긴 뒤 저장 불러오기 성공, 남은 적 수 같음',!err&&h.run('zone')==='dist03'&&h.run('room.enemies.filter(e=>e.hp>0).length')===live,{err,live,now:h.run('room.enemies.filter(e=>e.hp>0).length')});
 // 정말로 설 곳이 없으면 조용히 벽 안에 세우지 않고 지금처럼 알린다
 {let e=null;try{h.run("ROCKS=[[60,60,200]];makeRoom('dist03','STORY')");}catch(x){e=String(x.message);}h.run('ROCKS=[]');ok('설 곳이 없으면 오류로 알린다',/No collision-safe|Not enough collision-free|No safe/.test(e||''),e);}
 let f=0;for(const c of checks){console.log((c.p?'PASS ':'FAIL ')+c.n+(c.p?'':' '+JSON.stringify(c.d)?.slice(0,500)));if(!c.p)f++;}console.log(`R1732 ${checks.length-f}/${checks.length}`);process.exit(f?1:0);
})().catch(e=>{console.error(e.stack);process.exit(1);});
