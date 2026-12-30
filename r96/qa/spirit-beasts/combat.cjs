// Run with node r96/qa/spirit-beasts/combat.cjs. The real module uses a controlled game
// clock and an instrumented native damage function; browser.cjs covers the full hit chain.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname,'../../client-source/spirit-beast-passive.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'../../runtime-text/index.html'),'utf8');
const geometry=html.slice(html.indexOf('function segmentContact152('),html.indexOf('tickShots=function(dt)',html.indexOf('function segmentContact152(')));
assert(geometry.includes('function terrainContact153('));
const names = {hunter:'phoenix',hwando:'goshawk',gunner:'drone',neon:'dart-frog',michaela:'lamb',
  lauren:'mammoth',seoha:'clock-rabbit',slayer:'tiger',persona:'chameleon',ego:'thunderbird'};

function fixture(hero='hunter') {
  let form=null, mode='story', survivalLv=1, roll=.01;
  const hooks=new Map(), damage=[], math=Object.create(Math);
  const p={hero,level:77,hp:60,x:0,y:0};
  const g={player:p,room:{enemies:[],kills:0,exploration:{expanded:true,bounds:[-50,-50,50,50]}},started:true,time:10,modal:false,loading:false,zone:'field',layer:'STORY',
    Math:math,console,attackPower:()=>10,maxHP:()=>100,clearLine:()=>true,blocked:()=>false,
    damageable3:e=>e.hp>0&&!e.guarded,
    __STORYWORLD_POST_HOOKS__:{register(id,fn){hooks.set(id,fn);}},
    __STORYWORLD_SKILL_UNLOCK_R1275__:{mode:()=>mode,at:(_,m)=>m==='survival'?30:77},
    __STORYWORLD_SURVIVAL_R600__:{state:()=>({lv:survivalLv})},
    __STORYWORLD_PERSONA_HERO_R1113__:{formActive:()=>form==='persona'},
    __STORYWORLD_EGO_SOVEREIGN_R1046__:{active:()=>form==='ego'}};
  g.window=g;math.random=()=>roll;
  let api;
  g.hitEnemy=(e,amount,src)=>{
    if(!g.damageable3(e))return false;
    const applied=Math.min(amount,e.hp); e.hp-=applied;damage.push({e,applied,src});
    api.onHit(e,applied,src); // Real hit path notifies the passive again even for its own splash.
    if(e.hp===0&&!e.deadRecorded){e.deadRecorded=true; g.room.kills++;}
    return true;
  };
  vm.runInNewContext(geometry+'\n'+source,g);api=g.SpiritBeastPassive;
  function foe(x,y,props={}){const e={x,y,hp:100,radius:.20,...props};g.room.enemies.push(e);return e;}
  function tick(dt=.05){g.time+=dt;hooks.get('spiritBeast').tick(dt);}
  function run(seconds){for(let i=0;i<Math.ceil(seconds/.05);i++)tick();}
  function hit(e,key='h1',over={}){api.onHit(e,1,{attackId9:key,attackKind9:'basic',friendly:true,owner:'hero',sourceHero:g.player.hero,...over});}
  return {g,api,p,hooks,damage,foe,hit,run,tick,form(v){form=v;},mode(m,l){mode=m;survivalLv=l;},roll(v){roll=v;}};
}
for(const [id,asset] of Object.entries(names)){
  const s=fixture(id==='ego'?'hwando':id==='persona'?'lauren':id);
  if(id==='ego'||id==='persona')s.form(id);
  assert.equal(s.api.heroId(),id);
  s.p.level=76;assert.equal(s.api.eligibleId(),null);s.p.level=77;assert.equal(s.api.eligibleId(),asset);
  const min=id==='gunner'?77:30;s.mode('survival',min-1);assert.equal(s.api.eligibleId(),null);
  s.mode('survival',min);assert.equal(s.api.eligibleId(),asset);
  const target=s.foe(5,0);s.hit(target);assert.equal(s.api.visuals()[0].id,asset);
  // R1811: it appears beside the hero, blinks to the enemy, sends echoes there, ends with its own move and is gone.
  const body=()=>s.api.visuals().find(v=>v.phase==='companion'||v.phase==='finish');
  const away=o=>Math.hypot(body().x-o.x,body().y-o.y);
  s.run(.5);assert(away(s.p)<1.1&&!body().field,'it arrives beside the hero');assert.equal(s.api.inspect().launches,0);
  s.run(.2);assert(body().field&&away(target)<2,'then it blinks to the enemy');assert(body().blink.x<2&&s.api.inspect().blinks===1);
  assert.equal(s.damage.length,0,'the blink itself does no damage');
  s.run(.8);assert.equal(s.api.inspect().impacts,1);assert.equal(s.damage[0].e,target);
  if(id==='michaela')assert(s.p.hp>60 && s.p.hp<=100);
  if(id==='seoha')assert(target.r75ArveliaSlowUntil>10);
  const first=body().x-body().y;s.p.y=.5;s.run(1);
  assert(Math.sign(first-5)!==Math.sign(body().x-body().y-5),'the next echo comes from the other flank');
  s.run(2.5);assert.equal(s.api.inspect().launches,3);assert(away(target)<2&&s.damage.length===3);
  s.run(.7);assert.equal(body().phase,'finish');assert.equal(s.damage.length,3,'the finisher winds up first');
  s.run(1.4);
  const spec=s.api.catalog[id], total=10*spec.power*spec.core;
  const pulses=s.api.finishers[asset].pulses;
  assert.equal(s.api.inspect().launches,3);assert.equal(s.api.inspect().impacts,3+pulses);assert.equal(s.api.inspect().finishers,1);
  assert.equal(s.damage.length,3+pulses);assert.equal(new Set(s.damage.map(r=>r.src.attackId)).size,3+pulses);
  s.damage.forEach((row,i)=>assert(Math.abs(row.applied-total*(i<3?.2:.4/pulses))<1e-8));
  assert(Math.abs(s.damage.reduce((a,r)=>a+r.applied,0)-total)<1e-8,'one visit still deals the same total');
  assert.equal(body(),undefined,'it is gone after its own move');
  s.run(.3);assert.equal(s.api.visuals().length,0);assert.equal(s.api.inspect().rolls,1);
}
{
  // R3900: the beast lands at the target's flank (never beyond it from the hero), so a body between that flank and the target is met first.
  const s=fixture('hwando'),target=s.foe(5,0),front=s.foe(5,-.7,{hp:1}),near=s.foe(5.6,-.7),far=s.foe(0,5);
  const guard=s.foe(5,-.6,{guarded:true}),ally=s.foe(5,-.6,{friendly:true});
  s.tick();s.hit(target);s.run(.95);
  assert.equal(s.api.inspect().impacts,0);assert.equal(near.hp,100);
  while(s.api.visuals()[0].phase!=='impact'){s.tick();assert(s.g.time<12);}
  const cast=s.api.visuals()[0];assert.equal(cast.phase,'impact');assert.equal(cast.target,front);
  assert(Math.abs(Math.hypot(cast.x-front.x,cast.y-front.y)-.2-.22)<1e-6,'swept first contact must be on the near body edge');
  assert(near.hp<100);assert.equal(far.hp,100);assert.equal(guard.hp,100);assert.equal(ally.hp,100);
  assert.equal(s.g.room.kills,1);assert.equal(front.deadRecorded,true);assert.equal(s.api.inspect().rolls,1);
  assert(s.damage.every(row=>row.src.spiritBeast&&row.src.r118Splash));
  s.hit(target,'k2');s.run(.5);assert.deepEqual([...s.api.visuals()].map(v=>v.phase),['companion']);
  s.hit(target,'k3');assert.equal(s.api.inspect().spawns,1,'cooldown');s.run(7);s.hit(target,'k4');
  assert.equal(s.api.inspect().spawns,2);s.g.room={enemies:[target]};s.tick();assert.equal(s.api.visuals().length,0);
}
{
  const s=fixture(),e=s.foe(3,0);s.roll(.078);s.hit(e);s.hit(e);assert.equal(s.api.inspect().rolls,1);
  for(const bad of [{owner:'ally'},{friendly:false},{spiritBeast:true},{kind:'narrative-companion-r75'},{sourceHero:'neon'},{r118Splash:true}])
    s.hit(e,'bad',bad);
  assert.equal(s.api.inspect().rolls,1);s.roll(.077);s.hit(e,'good');s.run(.15);
  s.g.modal=true;const old=s.api.visuals()[0].age;s.run(2);assert.equal(s.api.visuals()[0].age,old);
  s.g.modal=false;s.g.player.hero='neon';s.tick();assert.equal(s.api.visuals().length,0);
  s.hit(e,'after');s.hooks.get('spiritBeast').restoreSave(null,true);assert.equal(s.api.visuals().length,0);
}
{
  const s=fixture('hwando'),e=s.foe(4,0);
  // A thin wall right behind the enemy: the beast must land on the open side and never fight through the wall.
  s.g.room.exploration.walls=[{x:4.6,y:0,width:.05,depth:9}];
  s.hit(e);s.run(.75);const c=s.api.visuals().find(v=>v.phase==='companion');
  assert(c.field&&c.x<4.6,'the landing spot is on the enemy\'s side of the wall');
  while(s.api.visuals().length){for(const v of s.api.visuals())assert(v.x<4.6,'nothing crosses the wall');s.tick();}
  assert.equal(s.damage.length,4);assert.equal(s.api.inspect().misses,0);
}
{
  // Walled in on every side: no landing spot, so it stays with the hero and its echo dies on the wall.
  const s=fixture('hwando'),e=s.foe(4,0);
  s.g.room.exploration.walls=[[3.5,0,.05,1],[4.5,0,.05,1],[4,.5,1,.05],[4,-.5,1,.05]].map(([x,y,width,depth])=>({x,y,width,depth}));
  s.hit(e);s.run(1.6);const c=s.api.visuals().find(v=>v.phase==='companion');
  assert(!c.field&&Math.hypot(c.x,c.y)<1.1);assert.equal(s.api.inspect().blinks,0);
  assert.equal(s.api.inspect().misses,1);assert.equal(s.damage.length,0);
}
{
  // Nobody left: it guards the hero, wastes nothing, and leaves when its seven seconds are over.
  const s=fixture('hunter'),e=s.foe(4,0);s.hit(e);e.hp=0;
  s.p.x=3;s.run(5);let c=s.api.visuals()[0];
  assert(!c.field&&Math.hypot(c.x-3,c.y)<1.1);assert.equal(s.api.inspect().launches,0);
  s.run(2);assert.equal(s.api.visuals().length,0);assert.equal(s.damage.length,0);assert.equal(s.api.inspect().finishers,0);
}
{
  // An enemy that shows up late is still hunted. When the field empties, the beast blinks home.
  const s=fixture('hunter'),e=s.foe(4,0);s.hit(e);e.hp=0;s.run(2);
  const late=s.foe(6,1,{hp:3});s.run(.3);let c=s.api.visuals().find(v=>v.phase==='companion');
  assert(c.field&&Math.hypot(c.x-6,c.y-1)<2);s.run(1.8);assert.equal(late.hp,0);
  s.run(.7);c=s.api.visuals().find(v=>v.phase==='companion');assert(!c.field&&Math.hypot(c.x,c.y)<1.1,'back beside the hero');
}
{
  // A guarded boss is waited for, not abandoned at once; a hero who walks off takes the beast along.
  const s=fixture('slayer'),boss=s.foe(4,0,{radius:.9});s.hit(boss);s.run(.7);boss.guarded=true;s.run(.8);
  let c=s.api.visuals()[0];assert(c.field);assert.equal(s.api.inspect().launches,0);
  boss.guarded=false;s.run(.4);assert.equal(s.api.inspect().launches,1);
  s.p.x=-30;s.run(.9);c=s.api.visuals().find(v=>v.phase==='companion');assert(!c.field&&Math.hypot(c.x+30,c.y)<1.1);
}
{
  // It keeps beside an enemy that walks, and blinks after one that is thrown across the room.
  const s=fixture('lauren'),e=s.foe(4,0);s.hit(e);s.run(.7);
  for(let i=0;i<24;i++){e.x+=.1;s.tick();const c=s.api.visuals().find(v=>v.phase==='companion');assert(Math.hypot(c.x-e.x,c.y-e.y)<2.3);}
  e.y+=6;s.run(.4);const c=s.api.visuals().find(v=>v.phase==='companion');assert(Math.hypot(c.x-e.x,c.y-e.y)<2.3);
}
{
  // The two charging finishers strike each body behind the target once, for the same share.
  for(const hero of ['hwando','lauren']){
    const s=fixture(hero),e=s.foe(5,0,{hp:1e4});s.hit(e);s.run(5.2);const c=s.api.visuals().find(v=>v.phase==='companion');
    // Put a bystander well behind the target, seen from the beast.
    const a=Math.atan2(-c.y,5-c.x),b=s.foe(5+Math.cos(a)*(hero==='hwando'?2.2:3.9),Math.sin(a)*(hero==='hwando'?2.2:3.9),{hp:1e4});
    s.run(1.8);const rows=s.damage.filter(r=>r.e===b);
    if(hero==='hwando'){assert.equal(rows.length,1);assert(Math.abs(rows[0].applied-10*s.api.catalog.hwando.power*.4)<1e-8);}
    else assert(rows.length<=1);
  }
}
{
  const s=fixture(),e=s.foe(4,0);
  let ready=false,warm=0;
  s.g.SpiritBeastRender={ready:()=>ready,preload:()=>{warm++;}};
  s.g.__STORYWORLD_COOP_SIM_R62__={mode:()=>'off',isPaused:()=>true};
  s.hit(e,'loading');assert.equal(s.api.inspect().rolls,0);assert(warm>0);
  ready=true;s.hit(e,'visible');assert.equal(s.api.inspect().spawns,1,'solo combat still runs with inactive co-op pause flag');
}
{
  const s=fixture(),e=s.foe(4,0);s.g.__STORYWORLD_COOP_SIM_R62__={mode:()=>'client',isPaused:()=>false};
  s.hit(e);assert.equal(s.api.inspect().rolls,0);s.g.__STORYWORLD_COOP_SIM_R62__=undefined;
  s.p.r1157Summon=true;s.hit(e,'body');assert.equal(s.api.inspect().rolls,0);
}
{
  const s=fixture('gunner'),e=s.foe(3,0);s.roll(.99);
  for(const [slot,at] of [['Q',12],['Q',12],['E',12],['W',14]]){
    const src={kind:'hero-skill-r561',sourceHero:'gunner',attackId9:'gunner:'+slot+':'+at,owner:'hero',friendly:true};
    s.api.onHit(e,3,src);
  }
  assert.equal(s.api.inspect().rolls,3,'one roll per cast; simultaneous slots remain independent');
  s.api.onHit(e,4,{kind:'hero-skill-r561',sourceHero:'gunner',attackId9:'gunner:Q:13',owner:'hero',friendly:true,r962Ally:true});
  assert.equal(s.api.inspect().rolls,3,'a summoned gunner cannot use the hero proc');
}
{
  const s=fixture('hwando'),e=s.foe(3,0);s.form('ego');s.roll(.99);
  const action='ego-basic:27:194';
  for(const suffix of ['',':purify',':field',':memory',':chain',':heavy',':burst'])s.hit(e,action+suffix);
  assert.equal(s.api.inspect().rolls,1,'EGO basic and its per-cast continuations roll once on failure');
  s.hit(e,'ego-basic:27:195');assert.equal(s.api.inspect().rolls,2);
  s.hit(e,'ego-skill:209');s.hit(e,'ego-skill:209:seal');assert.equal(s.api.inspect().rolls,3);
}
{
  const s=fixture('hwando'),e=s.foe(3,0);s.roll(.99);
  for(const marker of [
    {kind:'r972-dot',attackKind9:'dot',r972:'poison'},
    {kind:'r972-multi',attackKind9:'skill',r972:'extra'},
    {kind:'story-wer',r590:'late-strike'},
    {kind:'story-wer',r975Multi:true}
  ]) s.hit(e,'wer5:r972',{storyWER:true,sourceSlot:'e',...marker});
  assert.equal(s.api.inspect().rolls,0,'status damage and supplemental hits do not roll');
  const dance={kind:'hero-thread-dance-r63',ability:'threadDanceR63',hero:'hwando',castIdR63:301};
  for(let hit=0;hit<3;hit++)s.api.onHit(e,7,{...dance,eventId:'thread-301-'+hit});
  assert.equal(s.api.inspect().rolls,1);
  for(const change of [{motif:'fractal'},{hero:'gunner'},{playerId:'remote'},{castIdR63:undefined}]) {
    s.api.onHit(e,7,{...dance,castIdR63:302,...change});
  }
  assert.equal(s.api.inspect().rolls,1,'thread echoes, remote actors and unattributed hits do not roll');
}
{
  const s=fixture('slayer'),e=s.foe(3,0);s.roll(.99);
  const src={kind:'r425',r118Splash:true,sourceHero:'slayer',owner:'hero',friendly:true,r425CastId:42};
  for(const kind of ['q-tornado','q-tornado','r-burst','r-burst','q-bleed','r-chain'])
    s.api.onHit(e,6,{...src,r425:kind});
  s.api.onHit(e,6,{...src,r425:'q-tornado',r425CastId:43,r564Clone:true});
  s.api.onHit(e,6,{...src,r425:'q-tornado',r425CastId:undefined});
  assert.equal(s.api.inspect().rolls,2,'slayer Q and R originals roll once each');
}
{
  const s=fixture('hunter'),e=s.foe(3,0);s.roll(.99);
  const src={sourceHero:'hunter',owner:'hero',friendly:true,r535G:'wer42'};
  for(const kind of ['lance','lance','shard','petal','burn','blast'])
    s.api.onHit(e,6,{...src,r535:kind,attackId9:'child:'+kind});
  assert.equal(s.api.inspect().rolls,1,'hunter lance uses the cast key; secondary effects are excluded');
  s.hit(e,'hunter:q:43',{r535:'storm'});assert.equal(s.api.inspect().rolls,2);
}


{
 const s=fixture('gunner'),a=s.foe(2,0,{hp:1});s.hit(a);s.run(1.4);assert.equal(a.hp,0);
 const b=s.foe(2,2);s.run(1.6);assert.equal(s.damage[1].e,b);
 b.hp=0;s.run(5);assert.equal(s.api.inspect().launches,2,'no echo is spent on an empty field');
 assert.equal(s.api.inspect().misses,0);assert.equal(s.damage.length,2);
}
{
 const s=fixture(),a=s.foe(2,0);s.hit(a);s.run(1);
 s.g.room={enemies:[a]};s.run(7);assert.equal(s.api.inspect().launches,1);assert.equal(s.api.visuals().length,0);
}
{
 const s=fixture('michaela'),foe=s.foe(3,0);
 s.g.attackPower=()=>100;foe.hp=1e4;s.hit(foe);
 s.g.attackPower=()=>500;
 s.run(.8);assert.equal(s.api.inspect().launches,0);
 for(const [at,n] of [[.85,1],[2.4,2],[3.95,3]]){while(s.api.inspect().launches<n)s.tick();assert(Math.abs(s.g.time-10-at)<.051);}
 s.run(3.2);assert(Math.abs(s.p.hp-62.5)<1e-8);
 assert(Math.abs(s.damage.reduce((a,r)=>a+r.applied,0)-121)<1e-8);
}
{
 // R1811b: the slow and the heal are shown with the game's own status icon, number and sigil, only when they happen.
 const s=fixture('seoha'),e=s.foe(3,0,{hp:1e4}),marks=[];
 s.g.__STORYWORLD_DOTS_STATUS_R1153__={mark:(...row)=>{marks.push(row);return true;}};
 s.hit(e);s.run(7);assert.equal(marks.length,4);assert(marks.every(([who,key])=>who===e&&key==='warp'));
 assert.deepEqual(marks.map(row=>row[2]),[.85,.85,.85,2]);
}
{
 const s=fixture('michaela'),e=s.foe(3,0,{hp:1e5}),texts=[],art=[];
 Object.assign(s.g,{attackPower:()=>1000,maxHP:()=>1000,VFX:{heal:'heal.webp'},floatText:(...row)=>texts.push(row),fx:(...row)=>art.push(row)});
 s.p.hp=600;s.hit(e);s.run(7);
 assert.deepEqual(texts.map(row=>row[0]),['+5','+5','+5','+10']);assert.equal(s.p.hp,625);
 assert.equal(art.length,1);assert.equal(art[0][3].asset,'heal.webp');
 const full=fixture('michaela'),foe=full.foe(3,0,{hp:1e5}),none=[];
 Object.assign(full.g,{VFX:{heal:'heal.webp'},floatText:()=>none.push(1),fx:()=>none.push(1)});
 full.p.hp=100;full.hit(foe);full.run(7);assert.equal(none.length,0,'no healing mark at full health');
}
console.log('PASS 10 canonical heroes/forms, 40 unlock boundaries, arrival, blink, flanks, finisher, contact, area, native kill path, deduplication, cooldown, recursion and cleanup');
