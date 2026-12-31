// R4355 맵 난이도 표시·헬 고정 풀기 — 진짜 게임(빌드된 site)을 Node 안에서 켜서 확인한다. 그림·손맛 검증은 아니다.
//  사용자 2026-12-31: "맵정보 옆에 작게 현재 맵 난이도 표시 / 헬로 하다가 어려워서 이전 맵으로 간 다음 이전 맵을 깨고 다시 그 맵으로 갔는데 헬로 고정되어 진행이 어려운 버그".
//  node r4355-play-check.cjs [stuck|leave|save|label]  (없으면 모두)
const {openGame}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,600)));};
const A='dist02',B='dist03',C='dist04',P='__STORYWORLD_PROGRESSION_R71__',M='__STORYWORLD_CAMPAIGN_R63R1__',R='__STORYWORLD_MEMORY_REPLAY_R3355__';
async function game(){const g=await openGame({cheat:false});for(const [id,t] of [...g.h.timerTasks])if(t.f?.name==='gate')g.h.timerTasks.delete(id);/* R221: Node 에 WebGL 이 없어 이어하기를 막는 예약 */
 const {run,step,warp}=g,J=s=>JSON.parse(run('JSON.stringify('+s+')')),order=J("__STORYWORLD_STORY_PROFILE_R54__.campaignOrder.map(x=>x.id||x)");run("__STORYWORLD_PASSAGE_R2954__.set(false)");
 const wait=async()=>{for(let i=0;i<300&&run('loading');i++)await new Promise(r=>setImmediate(r));};
 const settle=async()=>{await wait();for(let i=0;i<40&&run('loading');i++)await step(.1);g.skip();await step(1);};
 const pick=()=>J(P+'.difficultyState()'),at=()=>run('zone'),tier=()=>run('room.difficultyR63'),mode=z=>run(`${M}.mode('${z}','STORY')`);
 const stand=async(z,t)=>{const n=order.indexOf(z);run(`(()=>{world={};const o=${JSON.stringify(order)};o.forEach((id,i)=>{visited.delete('STORY:'+id);if(i<=${n})visited.add('STORY:'+id);if(i<${n}){progress.STORY[id]=true;player.progressionR62.clears['STORY:'+id]=true;for(const p of ['pre','post','body','firstPost','awakenPre'])for(let k=0;k<6;k++)readScenes.add('STORY:'+id+':'+p+':'+k);}else delete progress.STORY[id];});serializeSave();room=null;})()`);
  await run(`enterRegion('${z}',null,{fastTravelR63:true,layer:'STORY',difficultyR63:'${t}'})`);await settle();if(at()!==z||tier()!==t)throw Error('준비 실패 '+[at(),tier()]);};
 const door=async role=>{const p=J(`(()=>{const p=__STORYWORLD_ROUTES_R72__.points()['${role}'];return p&&{x:p.x,y:p.y};})()`);await warp(p.x,p.y);run('transitionCD=0;player.nav=[]');};
 const next=async()=>{for(let q=0;q<3&&at()===A&&!pick().open;q++){await door('next');run('interact()');await wait();if(run('!!storyScene')){run('for(let i=0;i<200&&storyScene;i++)advanceScene()');await wait();}}};
 const confirm=async t=>{if(!pick().open)return false;run(`${P}.selectDifficulty('${t}')`);run(P+'.confirmDifficulty()');await settle();return true;};
 const replay=async t=>{const r=await run(`${R}.begin('${A}','${t}')`);await settle();if(r!==true||at()!==A)throw Error('이전 맵으로 못 감');};
 const clear=async()=>{const kill=w=>run(`room.enemies.forEach(e=>{if(e.hp>0&&!e.deadRecorded&&(${w})){e.hp=0;killEnemy(e);}})`);for(let i=0;i<60&&run(`progress.STORY['${A}']!==true`);i++){run('window.__STORYWORLD_BOSS_CINEMATIC_R568__?.skip?.();transitionCD=0');const p=run('__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase||null');
   if(p==='route'||p==='rally')kill("!e.boss&&!e.midboss||e.wardChampionR81||e.mazeEliteR2");else if(p==='boss'){await warp(16.5,14.5);await step(.6);kill("e.spawnState==='active'");}
   else{const d=J(`(()=>{const L=room.exploration.worldR74.doors,d=L.find(d=>d.id===('${p}'.startsWith('exit')?'door-2':room.exploration.bossDoorId||'door-0'));return{x:d.x,y:d.y};})()`);await warp(d.x,d.y+2.2);run('interact()');g.skip();}await step(.3);}await step(.4);if(run(`progress.STORY['${A}']!==true`))throw Error('이전 맵을 못 깸');};
 const load=async(G2,s)=>{G2.h.context.__sv=JSON.stringify(s);const r=await G2.run('restoreSave(JSON.parse(__sv))');G2.skip();await G2.step(1);return r!==false;};
 /* 적의 체력(원래 값에 대한 배수)과 받는 피해 */
 const foes=()=>J("room.enemies.map(e=>[e.id,Math.round(e.maxHp),e.difficultyFactorR63])");
 return {...g,J,order,wait,settle,pick,at,tier,mode,stand,door,next,confirm,replay,clear,load,foes};}
const parts={
async stuck(){const g=await game(),{run,pick,at,tier}=g;
 await g.stand(B,'easy');const easy=g.foes();await g.stand(B,'normal');const normal=g.foes();
 for(const [bad,want,fresh] of [['hell','easy',easy],['hard','normal',normal]]){
  await g.stand(B,bad);await g.replay('normal');await g.clear();await g.next();
  ok(`${bad}: 이전 맵을 깨고 돌아가면 난이도를 다시 고른다`,pick().open&&pick().mapId===B&&at()===A,[pick(),at(),tier()]);
  ok(`${bad}: 고르기 전에는 하던 난이도가 골라져 있다`,pick().selected===bad,pick());
  run(P+'.cancelDifficulty()');await g.settle();ok(`${bad}: 취소하면 제자리이고 난이도도 그대로`,at()===A&&g.mode(B)===bad&&run(`progress.STORY['${A}']`)===true,[at(),g.mode(B)]);
  await g.next();await g.confirm(want);
  ok(`${bad} → ${want}: 고른 난이도로 들어간다`,at()===B&&tier()===want&&g.mode(B)===want,[at(),tier(),g.mode(B)]);
  const now=new Map(g.foes().map(([i,h,f])=>[i,[h,f]])),off=fresh.filter(([i,h,f])=>now.has(i)&&(Math.abs(now.get(i)[0]-h)>1||now.get(i)[1]!==f));
  ok(`${bad} → ${want}: 적 ${now.size} 모두 처음부터 ${want} 인 것과 체력이 같다`,now.size>5&&!off.length,off.slice(0,4).map(v=>[v,now.get(v[0])]));}
 /* 그대로 두고 싶은 사람 */
 await g.stand(B,'hell');await g.replay('normal');await g.clear();await g.next();await g.confirm('hell');ok('헬을 다시 고르면 헬 그대로',at()===B&&tier()==='hell',[at(),tier()]);
 /* 이미 깬 맵으로 걸어 나갈 때는 묻지 않는다 */
 await g.stand(C,'hard');{const r=await run(`${R}.begin('${B}','normal')`);await g.settle();const r2=await run(`${R}.begin('${A}','normal')`);await g.settle();ok('두 맵 앞까지 돌아간다',r===true&&r2===true&&at()===A,[r,r2,at()]);await g.clear();await g.next();await g.settle();ok('이미 깬 맵으로 나갈 때는 묻지 않는다',at()===B&&!pick().open&&run(`progress.STORY['${B}']`)===true,[at(),pick()]);}
 /* 길잡이로 갈 때는 창 없이 '길잡이 다음 지역 난이도'(R189)를 따른다 */
 for(const [set,want] of [['follow','normal'],['easy','easy']]){await g.stand(B,'hell');await g.replay('normal');await g.clear();run(`__STORYWORLD_GUIDE_TIER_R189__.set('${set}')||0`);for(const [id,t] of [...g.h.timerTasks])if(/wrap\(\)/.test(String(t.f)))t.f();await g.door('next');
  run(`guide=true;(()=>{const d=__STORYWORLD_ROUTES_R72__.visibleDirections().find(d=>__STORYWORLD_ROUTES_R72__.status(d).role==='next');__STORYWORLD_GUIDE_R77__.armNextNormal({kind:'portal',direction:d,source:'qa'},zone,'STORY');window.__o=travel(d);})()`);await g.settle();run('guide=false');ok(`길잡이(${set}): 묻지 않고 ${want} 로 들어간다`,at()===B&&!pick().open&&tier()===want,[at(),pick().open,tier()]);}
 const e=g.J(R+'.inspect()');ok('다시 하기 안쪽 오류 없음',e.stats.errors===0,e);},
async leave(){const g=await game(),{run,pick,at,tier}=g,press=async()=>{run('showMenu()');await g.h.elements.get('memoryLeaveR3355').onclick();await g.wait();};
 for(const bad of ['hell','hard']){await g.stand(B,bad);await g.replay('easy');await press();
  ok(`${bad}: 도중에 그만두고 돌아갈 때도 난이도를 고른다`,pick().open&&pick().mapId===B&&pick().selected===bad,[pick(),at(),tier()]);
  run(P+'.cancelDifficulty()');await g.settle();ok(`${bad}: 취소하면 하던 다시 하기가 이어진다`,at()===A&&g.J(R+'.inspect()').live===A,[at(),g.J(R+'.inspect()')]);
  if(!pick().open)await press();await g.confirm('normal');ok(`${bad}: 고른 난이도로 돌아온다`,at()===B&&tier()==='normal'&&run(`progress.STORY['${A}']`)===true&&!g.J(R+'.inspect()').live,[at(),tier()]);
  const s=g.J('serializeSave()');ok(`${bad}: 저장에 다시 하기 흔적이 없다`,!s.memoryReplayR3355&&s.progress.STORY[A]===true);}},
async save(){const g=await game();await g.stand(B,'normal');const base=new Map(g.foes().map(([i,h,f])=>[i,[h,f]])),same=l=>l.length>0&&l.every(([i,h,f])=>!base.has(i)||Math.abs(base.get(i)[0]-h)<=1&&base.get(i)[1]===f);/* 처음부터 노말인 방 */
 for(const bad of ['hell','hard']){
  /* 이전 맵을 깬 자리에서 저장하고 게임을 새로 켠다 */await g.stand(B,bad);await g.replay('normal');await g.clear();const s=g.J('serializeSave()'),n=await game();ok(`${bad}: 새로 켜도 이어진다`,await n.load(n,s)&&n.at()===A,n.at());n.run(`${M}.choose('${B}','STORY','${bad}')`);await n.next();
  ok(`${bad}: 껐다 켜도 돌아갈 때 난이도를 고른다`,n.pick().open&&n.pick().mapId===B&&n.pick().selected===bad,[n.pick(),n.at(),n.tier()]);await n.confirm('easy');ok(`${bad}: 껐다 켠 뒤 고른 난이도로 들어간다`,n.at()===B&&n.tier()==='easy',[n.at(),n.tier()]);
  /* 바꾼 난이도도 저장된다 */const s2=n.J('serializeSave()');ok(`${bad}: 바꾼 난이도로 저장된다`,await g.load(g,s2)&&g.at()===B&&g.tier()==='easy',[g.at(),g.tier()]);
  /* 그 맵 안에서 껐다 켜면 하던 난이도, 거기서 바로 바꿀 수 있다 */await g.stand(B,bad);const s3=g.J('serializeSave()');await n.load(n,s3);ok(`${bad}: 맵 안에서 껐다 켜면 하던 난이도`,n.at()===B&&n.tier()===bad,[n.at(),n.tier()]);n.run(`${P}.openDifficulty('${B}','',{layer:'STORY',reselectR71:true})`);await n.confirm('normal');ok(`${bad}: 맵 안에서 바꾸면 적도 함께 바뀐다`,n.tier()==='normal'&&same(n.foes()),[n.tier(),n.foes().filter(([i,h,f])=>!same([[i,h,f]])).slice(0,3)]);}},
async label(){const g=await game(),{run}=g,T='window.__STORYWORLD_MAP_TIER_R4355__',see=()=>{run('updateHUD()');return run(T+'?.inspect().text??null');};
 for(const [t,n] of [['easy','이지'],['normal','노말'],['hard','하드'],['hell','헬']]){await g.stand(B,t);ok(`${t}: '${n}' 이라고 적는다`,see()===n,see());}
 run(`${P}.openDifficulty('${B}',null,{layer:'STORY',reselectR71:true})`);await g.confirm('easy');ok('바꾸면 표시도 바로 바뀐다',see()==='이지',see());
 run(T+'?.open()');ok('표시를 누르면 이 맵의 난이도를 고른다',g.pick().open&&g.pick().mapId===B,g.pick());run('closePanel(true)');
 run('room.difficultyR63=undefined');ok('방에 적힌 값이 비면 저장된 선택을 읽는다',see()==='이지',see());
 await run("enterRegion('hub',null,{fastTravelR63:true,layer:'STORY'})");await g.settle();ok('쉼터에서는 숨는다',g.at()==='hub'&&see()==='',[g.at(),see()]);
 await g.stand(B,'hard');run('room.survivalR600={}');ok('무한생존 방에는 적지 않는다(따로 보여 준다)',see()==='',see());run('delete room.survivalR600');ok('다시 이야기면 적는다',see()==='하드',see());
 const e=g.J(T+'?.inspect()||{}');ok('안쪽 오류 없음',e.stats?.errors===0,e);}
};
(async()=>{const only=process.argv[2];for(const [k,f] of Object.entries(parts))if(!only||only===k)await f();const bad=checks.filter(x=>!x).length;console.log(`R4355 play ${only||'all'} ${checks.length-bad}/${checks.length} 통과`);process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
