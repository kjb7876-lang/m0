'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const R=path.resolve(process.env.SW_R96||path.join(__dirname,'../..'));
const read=f=>fs.readFileSync(path.join(R,'runtime-text',f),'utf8');
const r1430=read('survival-wings-r1430.js'),r1431=read('tower-3d-r1431.js'),core=read('survival-tower-progression-r1477.js'),hd=read('hero-defense-r720.js'),sv=read('survival-r600.js');
const seg=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j);};
function variant(v){return [seg(r1430,'const wings={};','// ── 멀티: 방장'),seg(r1430,'function enterWing(k,h)','// ── 멀티 ──'),
 seg(v,'function unlocked(){','// ───────── 검사용'),seg(v,'async function go(floor)','function openDoor()'),
 seg(v,'function step()','function install()')].join('\n');}
const pad=seg(hd,'function fresh(main)','function doMove(');
const asc=seg(hd,'const ascCount=','function slotStats(');
const cost=seg(hd,'function cost(kind,','const ascCount=');
const random=seg(hd,'function stageRandom1477','function moveHere(');
const legacyTower=process.env.SW_1396_TOWER?fs.readFileSync(process.env.SW_1396_TOWER,'utf8'):null;
const boot=`
 const G=(f,d)=>{try{return f()??d;}catch(_){return d;}};
 let S=null,stage=null,entering=0,busy=false,force2d=false,serial=0;
 let r600Entry=0;let cam={x:12,y:13};
 const WING_KEY='storyworld.r1431.tower.unlock',FINALE_REC='storyworld.r950.finale.rec',BIG={},stats={clears:0,floors:0,enters:0,exits:0};
 function fail(e){errors.push(String(e));}function toast(x){messages.push(x);}
 function host(){return null;}function install(){return true;}function roster(){return rosterItems;}
 function roomOf(f){return {id:f===1?'24m-floor-a':'24m-floor-b'};}function probeAssets(x){assetChecks.push(x);return Promise.resolve(true);}
 function assetsOf(x){return x.id;}const R={group:null};const assetState={};
 function bossIndexOf(f,n){return (f-1)%n;}function cycleOf(f,n){return Math.floor((f-1)/n);}
 function buildStage(e,f){return {id:e.zone,layer:'STORY',towerR1431:true,towerInfoR1431:{floor:f,entry:e,src:e},exploration:{entry:{x:2,y:3}},enemies:[]};}
 function srcPaths(){return [];}function here(){return room===stage&&S?.active;}
 function spawnBoss(){if(noBoss)return null;const b={hp:100,towerR1431:true};S.boss=b;stage.enemies.push(b);return b;}
 function openDoor(){S.doorOpen=true;stage.door=true;}function cleanupVisual(){}function queueRelease(){}function pumpRelease(){}function unzoom(){}
 function evalMode(){}function stripProps(){}function bigTick(){}function lowTier(){return false;}function transition(){}
 function doorTrigger(){return false;}function layerKey(id,l){return l+':'+id;}function now(){return time;}
 function getRoom(id,l){return baseRoom;}
 async function enterRegion(id,from,o){
  entries.push([id,o.layer,o.restore,o.noStory]);if(failFloor)return false;
  zone=id;room=getRoom(id,o.layer);if(r600Entry&&partialResume){player.x=77;player.y=70;player.hp=1;cam={x:77,y:70};return false;}return true;
 }
 let X={get S(){return activeRun;},suspended:false,busy:false};
 const realSave=structuredClone(protectedSave);
 const B=()=>({go:async()=>{resumeAttempts++;if(throwResume)throw Error('temporary return failure');
   if(failResume)return false;
   r600Entry++;try{return await enterRegion(baseRoom.id,null,{layer:'STORY',restore:true,noStory:true});}finally{r600Entry--;}}});
`;
function make({level=1,difficulty='normal',coop='off',oldUnlock=false,sameId=false,legacy=false}={}){
 const baseRoom={id:sameId?'old3D-1':'base',layer:'STORY',survivalR600:{},props:[]};
 const subs={structuredClone,baseRoom,entries:[],rosterItems:[{zone:'old3D-1'},{zone:'old3D-2'},{zone:'old3D-3'}],room:baseRoom,layer:'STORY',zone:baseRoom.id,
  time:0,started:true,loading:false,guide:false,player:{hp:50,x:0,y:0},noBoss:false,failFloor:false,failResume:false,throwResume:false,partialResume:false,titleEvents:0,resumeAttempts:0,messages:[],errors:[],assetChecks:[],
  activeRun:{active:true,over:false,ready:true,lv:level,diff:difficulty},loc:{}, protectedSave:{slot:'regular',value:'keep'},puts:[],sceneFlags:{},
  regionById:{base:{paths:[]},'old3D-1':{paths:[]},'old3D-2':{paths:[]},'old3D-3':{paths:[]}},
  localStorage:{getItem:k=>oldUnlock&&k==='storyworld.r1431.tower.unlock'?'1':null,setItem(){throw Error('unexpected save');}},location:{search:''},
  document:{getElementById(){return null},createElement(){return {style:{},remove(){}}},body:{appendChild(){}}},
  __STORYWORLD_COOP_SIM_R62__:{mode:()=>coop},
  __STORYWORLD_HERO_DEFENSE_R720__:{give:n=>{subs.puts.push(n);return true;}},
  setInterval(){return 0;},clearInterval(){},setTimeout(f){f();},maxHP:()=>100};
 subs.window=subs;
 subs.__STORYWORLD_SURVIVAL_R600__={here:()=>subs.room===baseRoom,wings:{S:()=>subs.activeRun,busy:()=>false,on:()=>true},coop:{multi:()=>!!subs.activeRun.multi}};
 vm.createContext(subs);
 const src=legacy?legacyTower:r1431;assert(src);
 const run=s=>vm.runInContext(s,subs);run(core);
 subs.legacy=legacy;
 run(boot+';'+variant(src)+`
 (()=>{function deactivate(){activeRun.active=false;}function showTitle(){titleEvents++;}
 `+seg(sv,' const enterBase=enterRegion;enterRegion=async function(...a){',' const tickBase=tick;').replaceAll('!entering','!r600Entry').replaceAll('S?.active','activeRun?.active')+`
 })();
 `+seg(src,' const EX=window.__STORYWORLD_EXPLORATION__;',' if(typeof cameraTick===')+`;tryWing();function showDeath(){throw Error('leaked to native death');}`+seg(r1431," if(typeof showDeath==='function')", " if(typeof showTitle==='function')")+`;
  window.__STORYWORLD_SURVIVAL_WINGS_R1430__={registerWing,pure:{eastAt:i=>i<8?{}:null}};tryWing();
  window.__STORYWORLD_TOWER_R1431__={ownsWingTransition};
  window.qa={view:()=>({...cam}),request:()=>enterWing('N',wings.N),raw:enter,goFloor:advance,exit,step,death:showDeath,getS:()=>S,getWing:()=>wings.N,suspended:()=>X.suspended,
   east:(i)=>{const bk={won:true},x={idx:i+1},S=activeRun;const give=()=>{},say=()=>{},C={BOSS_REWARD:0},EAST=[];`+seg(r1430,'if(bk.won){give(C.BOSS_REWARD);','  else if(bk.lost)')+`}};
 `);
 return {c:subs,api:subs.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__,e:subs.qa};
}
const tick=()=>new Promise(setImmediate);
function down(m){const s=m.e.getS();assert(s&&s.boss,'real R1431 staged boss');s.boss.hp=0;s.boss.deadRecorded=true;m.e.step();m.e.step();}
function actual(m){assert.equal(m.e.getWing().ready(),true);m.e.request();return tick();}
(async()=>{
 let checks=0;
 const ok=(name)=>{checks++;console.log('PASS',name);};
 const first=make();
 assert.equal(first.e.getWing().title,'무한의 탑');assert.equal(first.api.northReady(),true);
 await actual(first);if(!first.e.getS())console.log(first.c.errors,first.c.messages);assert.equal(first.e.getS().floor,1);assert.equal(first.c.room.enemies.length,1);
 assert.deepEqual(Array.from(first.c.entries[0]),['old3D-1','STORY',true,true]);assert.equal(first.c.assetChecks[0],'24m-floor-a');ok('actual R1430 north callback and R1431 wing: level 1, old 24m/boss and scoped original transition');
 assert.equal(await first.e.raw({floor:99}),false);
 assert.equal(await first.e.goFloor(),false);assert.equal(first.e.getS().floor,1);ok('diagnostic/public floor number and uncleared next route cannot bypass owned Survival scope');
 down(first);assert.equal(first.e.getS().doorOpen,false);assert.equal(await first.e.goFloor(),false);
 assert.deepEqual(first.c.puts,[]);ok('normal Lv1 unable to access floor 2; reward stays staged');
 first.c.failResume=true;assert.equal(await first.e.exit(),false);assert.equal(first.c.room.id,'old3D-1');assert.deepEqual(first.c.puts,[]);
 first.c.failResume=false;first.c.throwResume=true;assert.equal(await first.e.exit(),false);assert.deepEqual(first.c.puts,[]);
 first.c.throwResume=false;assert.equal(await first.e.exit(),true);assert.deepEqual(first.c.puts,[35]);assert.equal(first.api.summary().kills,1);
 assert.equal(await first.e.exit(),false);assert.deepEqual(first.c.puts,[35]);ok('failed and thrown return both retry; first boss and 35 credit only once on actual base');
 const same=make({sameId:true});await actual(same);assert.equal(same.c.room.id,same.c.baseRoom.id);assert.notEqual(same.c.room,same.c.baseRoom);down(same);assert.equal(await same.e.exit(),true);assert.equal(same.c.room,same.c.baseRoom);assert.deepEqual(same.c.puts,[35]);ok('actual getRoom / enterRegion wrappers preserve exact same-ID Survival origin on return');
 const partial=make({sameId:true});await actual(partial);down(partial);
 const oldStage=partial.c.room,actor=partial.c.player,oldPose={...actor},oldCam=JSON.stringify(partial.e.view());partial.c.partialResume=true;
 assert.equal(await partial.e.exit(),false);assert.equal(partial.c.room,oldStage);assert.equal(partial.c.player,actor);assert.deepEqual(partial.c.player,oldPose);
 assert.equal(JSON.stringify(partial.e.view()),oldCam);assert.deepEqual(partial.c.puts,[]);
 partial.c.partialResume=false;assert.equal(await partial.e.exit(),true);assert.equal(partial.c.room,partial.c.baseRoom);assert.deepEqual(partial.c.puts,[35]);
 ok('partial native return rollback preserves same-ID tower room, camera and hero; retry keeps one reward');
 if(legacyTower){
  const l1=make({sameId:true,oldUnlock:true,legacy:true});await actual(l1);assert.equal(await l1.e.exit(),true);assert.equal(l1.c.room,l1.c.baseRoom);
  const l2=make({sameId:true,oldUnlock:true,legacy:true});await actual(l2);l2.c.failResume=true;
  assert.equal(await l2.e.exit(),false);assert.equal(l2.e.getS(),null);assert.equal(l2.c.activeRun.active,false);assert(l2.c.titleEvents>0);
  ok('exact #1396 baseline: successful same-ID return works; failed return abandons attempt and hits existing native title guard');
 }
 const old=first.c.activeRun;first.c.activeRun={...old};assert.equal(first.api.summary().kills,0);ok('new Survival run does not inherit progression');
 const east=make();east.e.east(0);east.e.east(0);assert.equal(east.api.summary().east,1);assert.deepEqual(east.c.puts,[]);ok('actual East successful return hook counts first boss once without new currency pay');
 for(const mode of ['host','guest']){const x=make({coop:mode});assert.equal(x.e.getWing().ready(),false);assert.equal(x.api.begin(),null);assert.equal(x.api.summary(),null);}
 const offline=make();offline.c.activeRun.multi=true;assert.equal(offline.api.northReady(),false);ok('both coop roles and multiplayer Survival never acquire new gates or state');
 const x=make();x.c.room={id:'story'};assert.equal(x.e.getWing().ready(),false);assert.equal(x.api.begin(),null);
 assert.equal(await x.e.raw({floor:3}),true);down(x);assert.equal(x.e.getS().doorOpen,true);assert.equal(x.api.active({}),false);
 assert.equal(x.api.summary(),null);assert.deepEqual(x.c.puts,[]);ok('unowned standalone R1431 keeps old behavior, with no added story unlock/reward');
 for(const [difficulty,level] of [['easy',4],['normal',3],['hard',2],['nightmare',1]]){
  const q=make({difficulty,level});await actual(q);down(q);assert.equal(q.e.getS().doorOpen,true,difficulty);
  q.c.failFloor=true;assert.equal(await q.e.goFloor(),false);assert.equal(q.e.getS().floor,1);assert.equal(q.e.getS().phase,'cleared');assert.equal(q.e.getS().doorOpen,true);
  q.c.failFloor=false;assert.equal(await q.e.goFloor(),true);assert.equal(q.e.getS().floor,2);assert.equal(q.c.room.enemies.length,1);
  down(q);assert.equal(await q.e.exit(),true);assert.equal(q.api.summary().tower,2);
  assert.equal(q.c.puts[0],q.api.pure.reward(1,difficulty,true)+q.api.pure.reward(2,difficulty,true));
 }ok('all four difficulty gates; failed 3D floor load stays cleared and is retryable; exact one existing boss per floor');
 const retry=make();retry.c.failFloor=true;await actual(retry);assert.equal(retry.e.getS(),null);assert.equal(retry.c.room.id,'base');assert.deepEqual(retry.c.puts,[]);
 retry.c.failFloor=false;await actual(retry);assert.equal(retry.e.getS().floor,1);
 retry.e.death();await tick();assert.equal(retry.c.room.id,'base');assert.deepEqual(retry.c.puts,[]);assert.equal(retry.api.summary().kills,0);
 ok('failed first entry and tower death: native exit returns without unlock/credits');
 const changed=make({level:4});await actual(changed);down(changed);changed.c.activeRun={...changed.c.activeRun};
 assert.equal(await changed.e.exit(),false);assert.equal(changed.c.resumeAttempts,0);assert.deepEqual(changed.c.puts,[]);ok('stale attempt cannot change another Survival run or pay');
 const r=make(),cards=[{id:'power'},{id:'coreMax'},{key:'hwando:blink'},{key:'special'}];
 assert.deepEqual(Array.from(r.api.filterOffers(cards),a=>a.key||a.id),['power','coreMax']);
 assert.equal(r.api.heroLock('hwando','hwando'),null);
 assert.equal(r.api.heroLock('hunter','hwando'),null);assert.equal(r.api.heroLock('slayer','hwando'),null);assert.equal(r.api.heroLock('gunner','hwando').need,2);
 assert.deepEqual(Array.from(r.api.randomPool(['hwando','hunter','slayer','ego','persona'],'hwando')),['hunter','slayer']);
 ok('zero-kill starter/controlled hero, no hidden forms in RNG and no fallback through locked cards');
 // The random transaction uses the actual R720 validators and wallet operation.
 const walletBase=`
  const MAX={slots:4,level:10,range:5,radius:5},CORE_GAP=1.2,SLOT_GAP=.9,fin=Number.isFinite;
  let st=fresh('hwando'),mine=true,allies=[],lastRoom=null;
  const G=(f,d)=>{try{return f()??d}catch(_){return d}};
  function towerLock(){}function T1477(){return policy;}function multi(){return false;}
  function canOpen(){return true;}function ensure(){}function order(){return ['hwando','hunter','slayer','ego','persona'];}
  function P(){return {hero:'hwando'}}function idOf(p){return p.hero;}
  function placementPoint(){return currentPoint;}function env(){return {centre:{x:0,y:0},range:10,blocked:()=>false};}
  function fail(e){errs.push(String(e));}function now(){return 0;}function syncProps(){if(badProps)throw Error('sync failure');}
  const stats={places:0};
  const Math=Object.assign(Object.create(globalThis.Math),{random:()=>0});
 `;
 const y={policy:r.api,room:{props:[]},currentPoint:{x:4,y:2},errs:[],modal:true,badProps:false,assetReject:false,assetPending:null};
 y.ensureImages=()=>y.assetPending|| (y.assetReject?Promise.reject(Error('missing image')):Promise.resolve());
 y.heroPaths=id=>[id];y.baseOf=id=>id;vm.createContext(y);
 const run=c=>vm.runInContext(c,y);
 run(pad+walletBase+cost+asc+random+';window=globalThis;');
 run('st.crystals=100');
 y.assetReject=true;assert.equal((await run('towerRandomSummon()')).ok,false);assert.equal(run('st.crystals'),100);assert.equal(run('st.slots.length'),0);
 y.assetReject=false;y.badProps=true;assert.equal((await run('towerRandomSummon()')).ok,false);assert.equal(run('st.crystals'),100);assert.equal(run('st.owned.hunter'),undefined);y.badProps=false;
 let release;y.assetPending=new Promise(res=>release=res);const inFlight=run('towerRandomSummon()');
 assert.equal((await run('towerRandomSummon()')).ok,false);run('st.crystals+=3');release();
 assert.equal((await inFlight).ok,false);assert.equal(run('st.crystals'),103);y.assetPending=null;
 y.currentPoint={x:100,y:100};assert.equal((await run('towerRandomSummon()')).ok,false);assert.equal(run('st.crystals'),103);
 y.currentPoint={x:4,y:2};const create=await run('towerRandomSummon()');
 assert.equal(create.kind,'place');assert.equal(create.id,'hunter');assert.equal(run('st.crystals'),58);
 assert.equal(run('st.slots[0].lv'),1);
 const dupe=await run('towerRandomSummon()');assert.equal(dupe.kind,'upgrade');assert.equal(dupe.level,2);assert.equal(run('st.crystals'),13);
 run('st.slots[0].lv=10; st.crystals=100;');
 y.currentPoint={x:100,y:100};const ascended=await run('towerRandomSummon()');
 assert.equal(ascended.kind,'upgrade');assert.equal(ascended.asc,1);assert.equal(run('st.crystals'),55);assert.equal(run('st.slots[0].lv'),10);
 assert.equal(run('st.slots.length'),1);assert.equal(run('st.slots[0].ox'),4);
 run('st.slots[0].asc=100;st.crystals=100');const continued=await run('towerRandomSummon()');
 assert.equal(continued.asc,101);assert.equal(run('st.crystals'),55);
 run('st.crystals=39');assert.equal((await run('towerRandomSummon()')).why,'poor');assert.equal(run('st.crystals'),39);
 ok('real R720 placement success debits 45; duplicate +1; Lv10+ duplicates ascend without new slots or refund; asset/sync/stale/bad site/poor all retain wallet');
 assert.equal(fs.readFileSync(path.join(R,'client-source','tower-3d-r1431.js'),'utf8'),r1431);
 assert.equal(fs.readFileSync(path.join(R,'client-source','survival-tower-progression-r1477.js'),'utf8'),core);
 assert.match(sv,/const towerEntry=G\(\(\)=>window\.__STORYWORLD_TOWER_R1431__\?\.ownsWingTransition/);
 assert.match(sv,/if\(S\?\.active\)\{stats\.saveBlocked\+\+;return true/);
 assert.equal(JSON.stringify(first.c.protectedSave),JSON.stringify({slot:'regular',value:'keep'}));
 ok('existing scoped entry and no-save guard, exact runtime mirrors');
 console.log('R1477 integrated route & wallet:',checks,'checks passed');
})().catch(e=>{console.error(e);process.exitCode=1;});
