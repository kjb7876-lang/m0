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
  s.run(1.5);assert.equal(s.api.inspect().impacts,1);assert.equal(s.damage[0].e,target);
  if(id==='michaela')assert(s.p.hp>60 && s.p.hp<=100);
  if(id==='seoha')assert(target.r75ArveliaSlowUntil>10);
  s.p.y=.5;s.run(5.45);
  const spec=s.api.catalog[id], total=10*spec.power*spec.core;
  assert.equal(s.api.inspect().launches,3);assert.equal(s.api.inspect().impacts,3);
  assert.equal(s.damage.length,3);assert.equal(new Set(s.damage.map(r=>r.src.attackId)).size,3);
  for(const row of s.damage)assert(Math.abs(row.applied-total/3)<1e-8);
  const guide=s.api.visuals().find(v=>v.phase==='companion');
  assert(guide&&Math.hypot(guide.x-s.p.x,guide.y-s.p.y)<1.1);
  s.tick();assert.equal(s.api.visuals().length,0);assert.equal(s.api.inspect().rolls,1);
}
{
  const s=fixture('hwando'),target=s.foe(5,0),front=s.foe(2,0,{hp:1}),near=s.foe(2,.6),far=s.foe(0,5);
  const guard=s.foe(2,.1,{guarded:true}),ally=s.foe(2,.1,{friendly:true});
  s.tick();s.hit(target);s.tick(.1);
  assert.equal(s.api.inspect().impacts,0);assert.equal(near.hp,100);
  s.tick(.1);s.tick(.1);s.tick(.1);
  const cast=s.api.visuals()[0];assert.equal(cast.phase,'impact');assert.equal(cast.target,front);
  assert(Math.abs(Math.hypot(cast.x-front.x,cast.y-front.y)-.2-.22)<1e-6,'swept first contact must be on the near body edge');
  assert(near.hp<100);assert.equal(far.hp,100);assert.equal(guard.hp,100);assert.equal(ally.hp,100);
  assert.equal(s.g.room.kills,1);assert.equal(front.deadRecorded,true);assert.equal(s.api.inspect().rolls,1);
  assert(s.damage.every(row=>row.src.spiritBeast&&row.src.r118Splash));
  s.hit(target,'k2');s.run(.65);assert.deepEqual([...s.api.visuals()].map(v=>v.phase),['companion']);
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
  s.g.room.exploration.walls=[{x:1,y:0,width:.05,depth:3}];
  s.hit(e);s.run(1);assert.equal(s.api.inspect().misses,1);assert.equal(s.damage.length,0,'thin wall intercepts the dash');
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
 const s=fixture('gunner'),a=s.foe(2,0,{hp:1});s.hit(a);s.run(1);
 const b=s.foe(2,2);s.run(3);assert.equal(s.damage[1].e,b);
 b.hp=0;s.run(4);assert.equal(s.api.inspect().launches,3);
 assert.equal(s.api.inspect().misses,1);assert.equal(s.damage.length,2);
}
{
 const s=fixture(),a=s.foe(2,0);s.hit(a);s.run(1);
 s.g.room={enemies:[a]};s.run(7);assert.equal(s.api.inspect().launches,1);
}
{
 const s=fixture('michaela'),foe=s.foe(3,0);
 s.g.attackPower=()=>100;foe.hp=1e4;s.hit(foe);
 s.g.attackPower=()=>500;
 s.run(2.2);assert.equal(s.api.inspect().launches,1);
 s.tick();assert.equal(s.api.inspect().launches,2);
 s.run(2.2);assert.equal(s.api.inspect().launches,2);
 s.tick();assert.equal(s.api.inspect().launches,3);
 s.run(3);assert(Math.abs(s.p.hp-62.5)<1e-8);
 assert(Math.abs(s.damage.reduce((a,r)=>a+r.applied,0)-121)<1e-8);
}
console.log('PASS 10 canonical heroes/forms, 40 unlock boundaries, contact, area, native kill path, deduplication, cooldown, recursion and cleanup');
