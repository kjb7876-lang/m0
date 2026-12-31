// R3355 이전 맵의 기억 — 진짜 게임(빌드된 site)을 Node 안에서 켜고 다음 맵에서 바로 전 맵으로 돌아가 처음부터 다시 깨 보는 검사. 그림·손맛 검증은 아니다.
//  사용자 2026-12-28: 맵을 깨고 다음 맵으로 넘어간 뒤 전 맵으로 → "이전 맵의 기억으로 돌아가시겠습니까?" → 확인하면 그 맵을 처음부터 반복(레벨·스킬포인트).
//  node r3355-play-check.cjs          핵심(묻기·취소·확인·다시 깨기·반복·중간에 떠나기·저장·옛 길)
//  node r3355-play-check.cjs odd          진행 방식이 다른 맵(병원 미로·져야 끝나는 결투·두 주인의 성)을 두 번씩
//  node r3355-play-check.cjs tier         난이도 고르기와 보상(R3356)
//  node r3355-play-check.cjs save         다시 하다가 저장·껐다 켜기·세이브 파일(R3357)
//  node r3355-play-check.cjs hell [n/m] 이야기의 모든 맵을 헬로 두 번씩 다시 깨기(R3400). 진행이 막히는 곳이 없는지, 깬 순간을 한 번씩만 알리는지
//  node r3355-play-check.cjs all [n/m] 이야기의 모든 맵에서 되돌아가 다시 깨기(n/m = 나눠 돌리기)
const {openGame}=require('../r1672/real-engine.cjs');
const checks=[],ok=(n,p,d)=>{checks.push(!!p);console.log((p?'PASS ':'FAIL ')+n+(p||d===undefined?'':' '+JSON.stringify(d).slice(0,700)));};
const NPC_FLAGS=['askedHelp','gwibitang','heardWorlds','permission','roseSeal','toldTruth'];
const ASK='이전 맵의 기억으로 돌아가시겠습니까?',YES='memoryYesR3355',NO='memoryNoR3355';
(async()=>{
 /* Node 에는 WebGL 이 없어 R1118 이 이어하기·새 여정을 막는다(늘 false) → 그 막음 예약 하나만 걷어 진짜 이어하기를 돌린다 */
 const open=async()=>{const g=await openGame({cheat:false});for(const [id,t] of [...g.h.timerTasks])if(t.f?.name==='gate')g.h.timerTasks.delete(id);return g;};
 const G=await open(),{run,step,warp}=G,J=s=>JSON.parse(run('JSON.stringify('+s+')'));
 run("__STORYWORLD_PASSAGE_R2954__.set(false);window.__html='';window.__pick=0;(()=>{const b=openPanel;openPanel=function(h,...a){window.__html=String(h);if(/campaign-difficulty-r63/.test(window.__html))__pick++;return b.call(this,h,...a);};})()");
 const order=J("__STORYWORLD_STORY_PROFILE_R54__.campaignOrder.map(x=>x.id||x)"),safe=z=>run(`!!regionById['${z}'].safe||!regionById['${z}'].records.length`);
 const phase=()=>run('__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase||null'),at=()=>run('zone'),api=()=>J('window.__STORYWORLD_MEMORY_REPLAY_R3355__?.inspect?.()||{}');
 const settle=async()=>{for(let i=0;i<40&&run('loading');i++)await step(.1);run('for(const k of ["BOSS_CINEMATIC_R568","BETRAYAL_VIDEO_R368","MAPS_PALACE_SLUM_R317"])window["__STORYWORLD_"+k+"__"]?.skip?.()');G.skip();await step(1.4);};
 // z 앞까지 모두 깬 사람을 z 에 세운다. 앞 맵(prev)은 실제로 깨진 방처럼 비어 있다
 const stand=async z=>{const n=order.indexOf(z);run(`(()=>{world={};const o=${JSON.stringify(order)};o.forEach((id,i)=>{progress.STORY[id]=i<${n};if(i<=${n}){visited.add('STORY:'+id);if(i<${n}){player.progressionR62.clears['STORY:'+id]=true;for(const p of ['pre','post','body','firstPost','awakenPre'])for(let k=0;k<6;k++)readScenes.add('STORY:'+id+':'+p+':'+k);}}else delete progress.STORY[id];});serializeSave();room=null;})()`);
  await run(`enterRegion('${z}',null,{fastTravelR63:true,layer:'STORY',difficultyR63:'normal'})`);await settle();return at()===z;};
 const portal=async role=>{const p=J(`(()=>{const p=__STORYWORLD_ROUTES_R72__.points()['${role}'];return p&&{x:p.x,y:p.y};})()`);if(!p)return false;await warp(p.x,p.y);run('transitionCD=0;player.nav=[];window.__html=""');return true;};
 const back=async()=>{if(!await portal('previous'))return false;run('interact()');for(let i=0;i<20&&run('loading');i++)await new Promise(r=>setImmediate(r));return run('__html').includes(ASK);};
 const press=async id=>{const b=G.h.elements.get(id);if(!b?.onclick)return false;await b.onclick();/* 단추 도우미는 약속을 돌려주지 않는다 → 이동이 끝날 때까지 기다린다 */for(let i=0;i<200&&run('loading');i++)await new Promise(r=>setImmediate(r));await settle();return true;};
 /* R3356(사용자 12-28 "난이도도 다시 고를 수 있게 난이도에 맞게 보상도 비례하고"): 돌아간다 → 난이도 창 → 확인 */
 const D='__STORYWORLD_PROGRESSION_R71__',REWARD={easy:[1,1],normal:[2,3],hard:[3,7],hell:[9,21]/* R3400 */},picking=()=>run(D+'.difficultyState().open');
 /* press 는 끝에 열린 창을 닫으므로 창을 여는 누르기는 따로 */const yes=()=>{const b=G.h.elements.get(YES);b?.onclick?.();};
 const go=async(tier='normal')=>{yes();if(!picking())return false;run(`${D}.selectDifficulty('${tier}')`);run(`${D}.confirmDifficulty()`);for(let i=0;i<200&&run('loading');i++)await new Promise(r=>setImmediate(r));await settle();return true;};
 /* R4355(사용자 2026-12-31): 아직 못 깬 하던 맵으로 돌아갈 때는 난이도를 다시 고른다. 골라져 있는 것(하던 난이도) 그대로 확인 */
 const again=async()=>{for(let k=0;k<200&&run('loading');k++)await new Promise(r=>setImmediate(r));if(!picking())return false;run(`${D}.confirmDifficulty()`);for(let k=0;k<200&&run('loading');k++)await new Promise(r=>setImmediate(r));return true;};
 const leaveNow=async()=>{const b=G.h.elements.get('memoryLeaveR3355');if(!b?.onclick)return false;b.onclick();await again();await settle();return true;};
 const foes=()=>run('room.enemies.filter(e=>e.hp>0&&!e.deadRecorded).length'),me=()=>J('({lv:player.level,pt:player.points,xp:player.xp,up:player.progressionR62.ranks,clears:Object.keys(player.progressionR62.clears).length})');
 const kill=how=>run(`room.enemies.forEach(e=>{if(e.hp>0&&!e.deadRecorded&&(${how})){e.hp=0;killEnemy(e);}})`);
 // 사람 순서대로: 일반 적 → 보스 문 → 보스 → 나가는 문
 const clear=async()=>{const z=at();for(let i=0;i<90&&run(`progress.STORY['${z}']!==true`);i++){run('for(const k of ["BOSS_CINEMATIC_R568","BETRAYAL_VIDEO_R368","MAPS_PALACE_SLUM_R317"])window["__STORYWORLD_"+k+"__"]?.skip?.();transitionCD=0');const ph=phase(),hs=run("room.id==='ep1a08'?__STORYWORLD_HOSPITAL_MAZE_PROGRESSION__.inspect().state?.phase||null:null"),p=ph||hs;
   /* 두 주인의 성(R75): 표식에서 시작 → 주인에게 권한 → 예고 → 성문 공세 두 번 */
   const cs=J('(()=>{const i=__STORYWORLD_DEFENSE_R75__.inspect();return i.controlled?i.state||{phase:"idle",round:0}:null;})()');
   if(cs){if(cs.phase==='idle'){await warp(run('room.objective.x'),run('room.objective.y')+1);run('interact()');G.skip();}
    else if(cs.phase==='authority'){const n=J(`__STORYWORLD_OBJECTIVES_R75__.actors().map(p=>({x:p.x,y:p.y,g:p.r75Gate})).find(p=>p.g===${cs.round%2})`);await warp(n.x,n.y+.6);run('interact()');G.skip();}
    else if(cs.phase==='assault')kill("e.spawnState==='active'");else await step(2);G.skip();await step(.3);continue;}
   if(hs==='route'){const m=J('__STORYWORLD_HOSPITAL_MAZE_LAYOUT__.merge');await warp(m.x,m.y);await step(.4);continue;}
   if(p==='route'||p==='rally')kill("!e.boss&&!e.midboss||e.wardChampionR81||e.mazeEliteR2");
   else if(p==='boss'){await warp(16.5,14.5);await step(.6);kill("e.spawnState==='active'");}
   else if(p){const d=J(`(()=>{const L=room.exploration.hospitalDoorsB3||room.exploration.worldR74.doors,d=L.find(d=>d.id===('${p}'.startsWith('exit')?'door-2':room.exploration.bossDoorId||'door-0'));return{x:d.x,y:d.y};})()`);await warp(d.x,d.y+2.2);run('interact()');G.skip();}
   else{kill("e.spawnState!=='hidden'");await warp(run('room.objective.x'),run('room.objective.y')+1);run('interact()');G.skip();}
   await step(.3);}
  await step(.5);return run(`progress.STORY['${z}']===true`);};
 // a 를 깬 사람이 z 에서 a 로 두 번 되돌아가 끝까지 깬다. 두 번째는 '진짜로 깬 뒤'라 방 밖에 남는 기록(문·성문 수비 따위)까지 처음으로 돌아왔는지 드러난다
 const LOST=['last301','hando01'],look=()=>J("({n:room.enemies.filter(e=>e.hp>0&&!e.deadRecorded).length,open:__STORYWORLD_WORLD_R74__.inspect().doors.filter(d=>d.open).map(d=>d.id),gate:__STORYWORLD_OBJECTIVES_R75__.gateMask(),castle:__STORYWORLD_DEFENSE_R75__.inspect().state?.phase||'idle',eng:!!room.engaged,hosp:room.id==='ep1a08'?__STORYWORLD_HOSPITAL_MAZE_PROGRESSION__.inspect().state?.phase:0,ph:__STORYWORLD_WORLD_COMBAT_R78__.state(room)?.phase||0})");
 /* 마지막 맵은 엔딩 뒤 마을 문으로 걸어 들어가던 길을 남겨 두고 메뉴에서만 다시 한다 */
 const byMenu=async()=>{run('window.__html="";showMenu()');await press('memoryBackR3355');return run('__html').includes(ASK);};
 const pair=async(a,z,tiers=['normal','hard'])=>{await stand(z);let first=null;for(let t=1;t<=2;t++){const tier=tiers[t-1],[up,pts]=LOST.includes(a)?[0,0]:REWARD[tier];if(!await(a==='cult04'?byMenu():back())){ok(`${z} → ${a} ${t}번째: 돌아갈지 묻는다`,false,[at(),run('__html').slice(0,80)]);return;}
   ok(`${a} ${t}번째: 보상 안내가 맞다`,run("__html.includes('꼭 지는 싸움')")===!up);await go(tier);const here=at(),v=look(),b=me();ok(`${a} ${t}번째: 고른 난이도다(${tier})`,run('room.difficultyR63')===tier,run('room.difficultyR63'));first??=v;ok(`${z} → ${a} ${t}번째: 처음 모습으로 열린다(적 ${v.n})`,here===a&&v.n>0&&JSON.stringify(v)===JSON.stringify(first),[here,v,first]);
   const done=await clear(),c=me();ok(`${a} ${t}번째: 끝까지 깬다(레벨 +${up}, 포인트 +${pts})`,done&&c.lv===b.lv+up&&c.pt>=b.pt+pts,[done,look(),b,c,api()]);if(!done)return;
   run('__pick=0');/* 뒤 이야기가 남은 맵은 다 듣고 다시 누른다 */for(let q=0;q<3&&at()===a;q++){await portal('next');run('interact()');await again();await settle();}
   ok(`${a} → ${z} ${t}번째: 하던 맵으로 이어진다`,at()===z&&run('__pick')===0&&(safe(z)||run(`progress.STORY['${z}']!==true`)),[at(),run('__pick'),run(`progress.STORY['${z}']`),run('__html').slice(0,120)]);}};
 // 그 맵을 진짜로 깬 사람은 곁일·인물 이야기도 이미 마쳤다 → 저장의 두 기록을 채워 이어 한다
 const veteran=async()=>{const sv=J('serializeSave()'),flags=Object.fromEntries(NPC_FLAGS.map(f=>[f,true])),L=order.filter(z=>!safe(z));sv.questR840={version:1,rooms:Object.fromEntries(L.map(z=>['STORY:'+z,{s:'done',k:0}]))};sv.npcR790={version:1,rooms:Object.fromEntries(L.map(z=>['STORY:'+z,flags]))};G.h.context.__sv=JSON.stringify(sv);ok('곁일을 마친 사람으로 시작한다',await run('restoreSave(JSON.parse(__sv))')!==false);await settle();};
 const mode=process.argv[2]||'core';
 if(mode==='hell')run("window.__hell=[];window.__STORYWORLD_STORY_HELL_R3400__.onClear(d=>__hell.push(d))");
 if(mode==='all'||mode==='hell'){
  await veteran();
  const [n,m]=(process.argv[3]||'1/1').split('/').map(Number),ONLY=(process.argv[4]||'').split(',').filter(Boolean),pairs=order.map((z,i)=>[order[i-1],z]).filter(([a,z])=>a&&!safe(a)&&regionOk(z));function regionOk(z){return run(`!!regionById['${z}']`);}
  for(const [i,[a,z]] of pairs.entries())if(ONLY.length?ONLY.includes(a):i%m===n-1){await pair(a,z,mode==='hell'?['hell','hell']:undefined);if(mode==='hell'){const h=J('__hell.splice(0)');ok(a+' 헬로 깬 알림이 깰 때마다 한 번',LOST.includes(a)?!h.length:h.length===2&&h.every(d=>d.id===a&&d.replay===true),h);}}
 }else if(mode==='odd'){/* 진행 방식이 저마다 다른 곳: 병원 미로, 져야 끝나는 결투와 그 앞, 두 주인의 성 */await veteran();for(const a of (process.argv[3]||'ep1a08,last305,last301,hando01,hando02').split(','))await pair(a,order[order.indexOf(a)+1]);
 }else if(mode==='tier'){/* 난이도 고르기와 보상 */
  const A='dist02',B='dist03',mode0=()=>run(`__STORYWORLD_CAMPAIGN_R63R1__.mode('${A}','STORY')`),hp=()=>run("room.enemies.filter(e=>!e.boss&&!e.midboss).reduce((n,e)=>n+e.maxHp,0)"),html=()=>run('__html'),next=async()=>{for(let q=0;q<3&&at()===A;q++){await portal('next');run('interact()');await again();await settle();}};
  await veteran();await stand(B);run("player.level=5;player.points=0");ok('먼저 묻는다',await back());yes();ok('돌아간다를 누르면 난이도를 고른다',picking()&&at()===B&&J(D+'.difficultyState()').mapId===A,J(D+'.difficultyState()'));
  ok('난이도마다 다시 깼을 때의 보상을 보여 준다',['레벨 +1 · 포인트 +1','레벨 +2 · 포인트 +3','레벨 +3 · 포인트 +7','레벨 +9 · 포인트 +21'].every(t=>html().includes(t))&&!html().includes('첫 클리어'),html().replace(/<[^>]+>/g,' ').slice(0,400));
  run(D+".selectDifficulty('hard')");run(D+'.cancelDifficulty()');await step(.2);ok('취소하면 아무것도 바뀌지 않는다',at()===B&&mode0()==='normal'&&!api().live&&run(`progress.STORY['${A}']`)===true,[at(),mode0(),api()]);
  const H={};for(const t of ['easy','normal','hard','hell']){await back();await go(t);H[t]=hp();ok(t+': 고른 난이도로 열린다',at()===A&&run('room.difficultyR63')===t&&api().live===A,[at(),run('room.difficultyR63')]);const b=me();run('room.passivePointDropsR64=[]');const drop=()=>run('(room.passivePointClaimsR64||[]).length');const d0=drop(),done=await clear(),c=me(),[l,p]=REWARD[t];ok(`${t}: 레벨 +${l}, 포인트 +${p}`,done&&c.lv===b.lv+l&&c.pt>=b.pt+p&&(drop()>d0||c.pt===b.pt+p),[done,b,c,drop()-d0]);await next();}
  ok('적 체력이 난이도를 따른다',H.easy<H.normal&&H.normal<H.hard&&Math.abs(H.hell/H.hard-3)<.01,H);
  // 도중에 난이도를 바꿔 보상만 키우지 못한다
  await back();await go('easy');run(`${D}.openDifficulty('${A}',null,{layer:'STORY'});${D}.selectDifficulty('hard');${D}.confirmDifficulty()`);await step(.2);{const b=me();await clear();ok('쉽게 시작해 어렵게 바꿔도 쉬운 보상',me().lv===b.lv+1,[b,me()]);}await next();
  await back();await go('hard');run(`${D}.openDifficulty('${A}',null,{layer:'STORY'});${D}.selectDifficulty('easy');${D}.confirmDifficulty()`);await step(.2);run(`${D}.openDifficulty('${A}',null,{layer:'STORY'});${D}.selectDifficulty('hard');${D}.confirmDifficulty()`);{const b=me();await clear();ok('도중에 낮췄다 올려도 낮은 보상',me().lv===b.lv+1,[b,me()]);}await next();
  // 저장·이어하기, 그만두기
  run(`__STORYWORLD_CAMPAIGN_R63R1__.choose('${A}','STORY','normal')`);await back();await go('hard');{const sv=J('serializeSave()');G.h.context.__sv=JSON.stringify(sv);ok('이어 해도 난이도가 이어진다',await run('restoreSave(JSON.parse(__sv))')!==false&&(await settle(),run('room.difficultyR63'))==='hard'&&api().live===A,[run('room.difficultyR63'),api()]);const b=me();run('showMenu()');await leaveNow();ok('그만두면 그 맵의 난이도도 예전대로',at()===B&&mode0()==='normal'&&me().lv===b.lv,[at(),mode0()]);}
  await back();await go('hard');{const sv=J('serializeSave()');G.h.context.__sv=JSON.stringify(sv);await run('restoreSave(JSON.parse(__sv))');await settle();const b=me();await clear();ok('이어 해서 깨도 하드 보상',me().lv===b.lv+3,[b,me()]);}await next();
  await back();run('window.__t=ensureImages;ensureImages=async()=>{throw Error("시험");}');const m0=mode0();await go('easy');run('ensureImages=window.__t');ok('이동에 실패하면 난이도도 그대로',at()===B&&mode0()===m0&&!api().live,[at(),m0,mode0()]);run('closePanel(true)');
  run("player.level=HERO_LEVEL_CAP-1");await back();await go('hard');await clear();ok('레벨은 상한을 넘지 않는다',run('player.level===HERO_LEVEL_CAP'),run('player.level'));
 }else if(mode==='save'){/* R3357: 다시 하다가 저장하고 껐다 켜도 지나온 기록이 그대로인가(사용자 12-28 제보: 마지막 맵을 다시 하다가 껐다 켜고 그만두면 엔딩 기록이 지워져 사몽이 잠긴다) */
  await veteran();const F=await open(),fr=F.run,fj=x=>JSON.parse(fr('JSON.stringify('+x+')')),R='__STORYWORLD_MEMORY_REPLAY_R3355__',PROFILE='__STORYWORLD_STORY_PROFILE_R54__';fr('__STORYWORLD_PASSAGE_R2954__.set(false)');
  const calm=async()=>{for(let i=0;i<40&&fr('loading');i++)await F.step(.1);F.skip();await F.step(1.4);};
  /* 불러오는 동안 저장소에 적히는 것도 모두 본다 */fr("window.__puts=[];(()=>{const s=window.localStorage,b=s.setItem;s.setItem=function(k,v){__puts.push([String(k),String(v)]);return b.call(this,k,v);};})()");
  const put=x=>{F.h.context.__sv=JSON.stringify(x);},load=async x=>{put(x);const r=await fr('restoreSave(JSON.parse(__sv))');await calm();return r!==false;};
  const loadFile=async x=>{put(x);const r=await fr('window.__STORYWORLD_SAVE_FILE_R2660__.resume(__STORYWORLD_SAVE_FILE_R2660__.read(__sv),2)');await calm();return r===true;};
  const open사몽=()=>fr(PROFILE+'.dreamUnlocked()')===true&&fr("chapterOpen(regionById.village,'STORY')")===true,keep=x=>({progress:Object.keys(x.progress.STORY).filter(k=>x.progress.STORY[k]===true).sort(),ending:x.ending.STORY,visited:[...x.visited].sort(),clears:Object.keys(x.progressionR62.progression?.clears||x.progressionR62.clears||{}).filter(k=>regionHas(k)).sort(),npc:x.npcR790,quest:x.questR840,level:x.player.level,dream:x.storyCampaignR54.dreamUnlocked}),regionHas=k=>run(`regionById['${k.split(':')[1]}']?.records.length>0&&!regionById['${k.split(':')[1]}'].safe`);
  const same=(x,y)=>Object.keys(x).filter(k=>JSON.stringify(x[k])!==JSON.stringify(y[k]));
  const END='cult04',HOME=order[order.indexOf(END)+1];
  const start=async(a,z,tier='normal')=>{await stand(z);if(progressDone())run('ending.STORY=true');const S0=J('serializeSave()');await run(`${R}.begin('${a}','${tier}')`);await settle();return [S0,J('serializeSave()')];},progressDone=()=>run("progress.STORY.cult04===true");
  const [E0,E1]=await start(END,HOME);ok('마지막 맵을 다시 하는 저장이다',E0.ending.STORY===true&&E1.zone===END&&E1.memoryReplayR3355?.zone===END&&E1.ending.STORY===true&&E1.progress.STORY[END]===true,[E1.zone,E1.ending]);
  for(const [how,fn] of [['껐다 켜기',load],['세이브 파일',loadFile]]){
   fr('__puts.length=0');ok(how+': 하던 다시 하기로 이어진다',await fn(E1)&&fr('zone')===END&&fj(R+'.inspect()').live===END,[fr('zone'),fj(R+'.inspect()')]);
   const rows=fj('__puts').map(([k,v])=>{try{return JSON.parse(v);}catch(_){return null;}}).filter(v=>v?.progress?.STORY&&v.zone===END);ok(how+`: 불러오는 동안 적힌 저장 ${rows.length}개도 온전하다`,rows.length>0&&rows.every(v=>v.progress.STORY[END]===true&&v.ending.STORY===true&&v.memoryReplayR3355?.zone===END),rows.map(v=>[v.progress.STORY[END],v.ending.STORY,!!v.memoryReplayR3355]));
   const M=fj('serializeSave()');ok(how+': 다시 하는 동안의 저장에도 엔딩이 남는다',M.ending.STORY===true&&M.memoryReplayR3355?.zone===END,M.ending);
   ok(how+': 한 번 더 껐다 켜도 남는다',await fn(M)&&fj('serializeSave()').ending.STORY===true);
   ok(how+': 그만두면 사몽이 열려 있다',await fr(R+'.leave()')===true&&(await calm(),open사몽()),[fr('zone'),fj('ending')]);const Z=fj('serializeSave()');ok(how+': 그만둔 저장이 하기 전과 같다',!Z.memoryReplayR3355&&!same(keep(E0),keep(Z)).length,same(keep(E0),keep(Z)));
   ok(how+': 그 저장으로 다시 켜도 사몽이 열려 있다',await fn(Z)&&open사몽());}
  /* 다른 길로 떠나도 */await load(E1);await fr("enterRegion('hub',null,{layer:'STORY',fastTravelR63:true})");await calm();ok('이어 한 뒤 쉼터로 떠나도 사몽이 열려 있다',fr('zone')==='hub'&&open사몽(),[fr('zone'),fj('ending')]);
  /* 이미 지워진 저장 */
  const cut=(x,f)=>{x=JSON.parse(JSON.stringify(x));f(x);return x;};
  for(const [n,x,replay] of [['그만둔 뒤 저장',cut(E0,x=>{x.ending.STORY=false;x.storyCampaignR54.dreamUnlocked=false;}),false],['다시 하는 중 저장',cut(E1,x=>{x.ending.STORY=false;x.storyCampaignR54.dreamUnlocked=false;}),true],['불러오다 꺼진 저장',cut(E1,x=>{x.ending.STORY=false;delete x.progress.STORY[END];delete x.memoryReplayR3355;}),false]]){
   const r=await load(x);if(replay){await fr(R+'.leave()');await calm();}ok('엔딩 기록이 지워진 저장을 되살린다: '+n,r&&open사몽()&&fj('serializeSave()').ending.STORY===true&&fj('serializeSave()').progress.STORY[END]===true,[fj('ending'),fr('progress.STORY.cult04')]);}
  /* 아직 못 깬 사람에게 엔딩을 주지 않는다 */
  await run(R+'.leave()');await settle();/* 앞에서 열어 둔 다시 하기를 접는다 */await stand(END);run("ending.STORY=false;delete player.progressionR62.clears['STORY:cult04']");{const x=J('serializeSave()'),r=await load(x);ok('마지막 맵을 못 깬 사람은 그대로 잠겨 있다',r&&fr('ending.STORY')===false&&fr('progress.STORY.cult04')!==true&&!open사몽(),[r,at(),fj('ending'),fr('progress.STORY.cult04'),x.progress.STORY.cult04,x.progressionR62.progression?.clears?.['STORY:cult04']]);}
  {const [P0,P1]=await start('dist02','dist03');ok('다른 맵: 하던 다시 하기로 이어진다',await load(P1)&&fj(R+'.inspect()').live==='dist02');await fr(R+'.leave()');await calm();const Z=fj('serializeSave()');ok('다른 맵: 그만둔 저장이 하기 전과 같고 엔딩은 없다',!same(keep(P0),keep(Z)).length&&Z.ending.STORY===false,same(keep(P0),keep(Z)));
   ok('다른 맵: 불러오다 꺼진 저장도 되살린다',await load(cut(P1,x=>{delete x.progress.STORY.dist02;delete x.memoryReplayR3355;}))&&fr('progress.STORY.dist02')===true&&fr('progress.STORY.dist03')!==true,fj('progress.STORY.dist02||null'));}
  const fe=fj(R+'.inspect()');ok('새로 켠 게임에도 안쪽 오류가 없다',fe.stats.errors===0,fe);
 }else{
  const A='dist02',B='dist03';ok('다음 맵(dist03)에 선다',await stand(B));
  run("room.enemies.filter(e=>!e.boss&&!e.midboss).slice(0,3).forEach(e=>{e.hp=0;killEnemy(e);});player.level=9;player.points=5;player.progressionR62.ranks.endlessPower=3");const left=foes(),m0=me();
  ok('이전 문에서 C 를 누르면 돌아갈지 묻는다',await back(),run('__html').slice(0,200));ok('묻는 동안에는 아직 옮겨 가지 않는다',at()===B);ok('어느 맵인지 알려 준다',run(`__html.includes(regionById['${A}'].title)`));
  await press(NO);ok('머무르면 그대로다',at()===B&&!run('modal')&&foes()===left&&run(`progress.STORY['${A}']`)===true,[at(),run('modal'),foes(),left]);
  await back();await go();ok('확인하면 바로 전 맵이다',at()===A,at());const n0=foes();ok('적과 보스가 처음 상태로 있다',n0>5&&run('room.enemies.some(e=>(e.boss||e.midboss)&&e.hp>0)')&&phase()==='route',[n0,phase()]);
  ok('고른 난이도로 열린다',run('room.difficultyR63')==='normal'&&run('room.enemies.every(e=>e.difficultyFactorR63>0)'),[run('__pick'),run('room.difficultyR63')]);
  const ent=J("(()=>{const e=__STORYWORLD_ROUTES_R72__.points().previous;return Math.hypot(e.x-player.x,e.y-player.y);})()");ok('맵의 시작점에서 출발한다',ent<6,ent);
  ok('레벨·포인트·강화는 그대로다',JSON.stringify(me())===JSON.stringify(m0),[m0,me()]);
  // 저장: 다시 하는 도중에도 이야기 진행은 깬 그대로 적힌다
  kill("!e.boss&&!e.midboss&&room.enemies.indexOf(e)%2===0");await step(.2);const mid=foes(),sv=J('serializeSave()');ok('도중에 저장해도 깬 기록은 남는다',sv.progress.STORY[A]===true&&sv.zone===A&&sv.unlockedRegions.STORY.includes(B),[sv.progress.STORY[A],sv.zone]);
  G.h.context.__sv=JSON.stringify(sv);run('window.__room=room');const done0=await run('restoreSave(JSON.parse(__sv))');await settle();ok('이어하기가 진짜로 돈다',done0!==false&&run('room!==__room'),done0);ok('이어 하면 하던 다시 하기가 이어진다',at()===A&&phase()==='route'&&Math.abs(foes()-mid)<=1&&foes()>0,[at(),phase(),foes(),mid,api()]);
  {const s2=J('serializeSave()');ok('이어 한 뒤의 저장도 온전하다',s2.progress.STORY[A]===true&&!!s2.memoryReplayR3355,[s2.progress.STORY[A],s2.memoryReplayR3355]);}
 {/* 게임을 새로 켜서 같은 저장으로 이어 하기 */const N=await open();N.h.context.__sv=JSON.stringify(sv);const r=await N.run('restoreSave(JSON.parse(__sv))');N.skip();await N.step(1);const q=x=>JSON.parse(N.run('JSON.stringify('+x+')'));const st=q('__STORYWORLD_MEMORY_REPLAY_R3355__.inspect()');
   ok('새로 켠 게임에서도 하던 다시 하기가 이어진다',r!==false&&N.run('zone')===A&&st.live===A&&st.from===B&&N.run('__STORYWORLD_WORLD_COMBAT_R78__.state(room).phase')==='route'&&Math.abs(N.run('room.enemies.filter(e=>e.hp>0&&!e.deadRecorded).length')-mid)<=1&&q('serializeSave()').progress.STORY[A]===true,[r,N.run('zone'),st]);}
  ok('이어 해도 레벨·포인트는 그대로다',me().lv===m0.lv&&me().pt>=m0.pt,[m0,me()]);
  const b1=me();ok('보스까지 다시 깬다',await clear(),[phase(),foes(),api()]);const c1=me();ok('노말로 다시 깨면 레벨 +2, 스킬포인트 +3(떨어진 포인트는 따로)',c1.lv===b1.lv+2&&c1.pt>=b1.pt+3&&c1.pt<=b1.pt+3+7*12&&c1.xp>b1.xp,[b1,c1]);
  ok('첫 클리어 기록이 늘지 않는다',c1.clears===b1.clears,[b1.clears,c1.clears]);
  await portal('next');run('__pick=0;interact()');const re=await again();await settle();ok('다음 문으로 하던 맵에 돌아온다(난이도를 다시 고른다)',at()===B&&re,[at(),run('__pick'),run('__html').slice(0,100)]);ok('하던 맵은 두고 온 그대로다',foes()===left,[foes(),left]);
  // 반복
  ok('몇 번이고 다시 묻는다',await back());await go();ok('두 번째에도 처음 상태다',at()===A&&foes()===n0&&phase()==='route',[at(),foes(),n0,phase()]);const b2=me();await clear();const c2=me();ok('두 번째에도 레벨 +2',c2.lv===b2.lv+2,[b2,c2]);
  // 도중에 그만두기
  await portal('next');run('interact()');await again();await settle();await back();await go();kill("!e.boss&&!e.midboss&&room.enemies.indexOf(e)%3===0");const b3=me();run('showMenu()');ok('메뉴에 하던 이야기로 돌아가는 단추가 있다',!!G.h.elements.get('memoryLeaveR3355')?.onclick);await leaveNow();
  ok('도중에 나가면 하던 맵으로 온다',at()===B&&run(`progress.STORY['${A}']`)===true&&foes()===left,[at(),foes(),left]);ok('도중에 나가면 클리어 보상이 없다',me().lv===b3.lv,[b3,me()]);{const s=J('serializeSave()');ok('나간 뒤 저장에 다시 하기 흔적이 없다',!s.memoryReplayR3355&&s.progress.STORY[A]===true);G.h.context.__sv=JSON.stringify(s);run('window.__room=room');const r4=await run('restoreSave(JSON.parse(__sv))');await settle();ok('나간 뒤 이어하기도 진짜로 돈다',r4!==false&&run('room!==__room'),r4);ok('그 저장으로 이어 하면 하던 맵이다',at()===B&&foes()===left&&run(`progress.STORY['${A}']`)===true,[at(),foes(),left]);}
  // 메뉴로도 갈 수 있다
  run('showMenu()');ok('맵 깊은 곳에서도 메뉴로 돌아갈 수 있다',!!G.h.elements.get('memoryBackR3355')?.onclick);await press('memoryBackR3355');ok('메뉴에서도 먼저 묻는다',run('__html').includes(ASK)&&at()===B,run('__html').slice(0,100));await go();ok('메뉴에서 확인해도 처음부터다',at()===A&&phase()==='route'&&foes()===n0,[at(),phase(),foes()]);
  // 거점 귀환·전전 맵
  await run('returnHome()');await settle();ok('다시 하다가 쉼터로 가도 기록이 온전하다',at()!==A&&run(`progress.STORY['${A}']`)===true&&!api().live,[at(),api()]);
  await stand('dist04');await back();await go();ok('전 맵(dist03)에서',at()==='dist03');ok('한 맵 더 앞도 묻는다',await back());await go();ok('한 맵 더 앞(dist02)으로 간다',at()==='dist02'&&phase()==='route'&&run("progress.STORY.dist03")===true,[at(),phase(),run('progress.STORY.dist03')]);
  await clear();await portal('next');run('interact()');await again();await settle();ok('이미 깬 맵으로도 앞으로 걸어 나간다',at()==='dist03',[at(),run('__html').slice(0,100)]);
  // 이동 실패
  await stand(B);await back();run('window.__t=ensureImages;ensureImages=async()=>{throw Error("시험");}');const k0=run("Object.keys(world).length");await go();run('ensureImages=window.__t');ok('이동에 실패해도 기록과 자리가 그대로다',at()===B&&run(`progress.STORY['${A}']`)===true&&!api().live&&J('serializeSave()').progress.STORY[A]===true,[at(),api(),k0]);run('closePanel(true)');
  // 묻지 않는 때
  await stand('ep1a08');{const prev=order[order.indexOf('ep1a08')-1];ok('병원에서도 묻는다',await back(),prev);await press(NO);}
  const rest=order.find((z,i)=>i>2&&safe(order[i-1])&&!safe(z));if(rest){await stand(rest);const asked=await back();await settle();ok('바로 전이 쉼터면 묻지 않고 걸어간다',!asked&&at()===order[order.indexOf(rest)-1],[rest,asked,at()]);}
  await stand(B);run(`progress.STORY['${A}']=false`);const a0=await back();await settle();ok('아직 못 깬 맵이면 묻지 않는다',!a0,[a0,at()]);run(`progress.STORY['${A}']=true`);
  await stand(B);{const d=run("__STORYWORLD_ROUTES_R72__.visibleDirections().find(d=>__STORYWORLD_ROUTES_R72__.status(d).role==='previous')");await portal('previous');G.h.context.__d=d;await run('travel(__d)');await settle();ok('코드가 부르는 이동은 묻지 않고 깬 맵으로 걸어간다',at()===A&&!run('modal')&&run(`progress.STORY['${A}']`)===true&&phase()==='done'&&!api().live,[at(),phase(),api()]);}
  // 새 여정에 옛 기록이 새지 않는다
  await stand(B);await back();await go();run("__STORYWORLD_SAVE_SLOTS_R73__.confirm('new',1)");await G.h.elements.get('slotConfirmR73').onclick();for(let i=0;i<200&&run('loading');i++)await new Promise(r=>setImmediate(r));let ng=true;if(at()!=='hub')ng=await run("newGame('hwando')");G.skip();ok('새 여정이 진짜로 열린다',ng!==false&&at()==='hub',[ng,at()]);ok('다시 하는 중 새 여정을 열면 깨끗하다',Object.keys(J('serializeSave()').progress.STORY).filter(k=>J('progress.STORY')[k]).length===0&&!J('serializeSave()').memoryReplayR3355&&!api().live,[J('progress.STORY'),api()]);
 }
 const e=api();ok('안쪽 오류가 없다',e.stats?.errors===0,e);const bad=checks.filter(c=>!c).length;console.log(`\nR3355 play ${checks.length-bad}/${checks.length} 통과`);process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
