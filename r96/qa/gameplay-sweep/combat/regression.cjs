// Gameplay sweep / combat — regression fixture (diagnosis stage, host runs it on untouched code).
// Defect under test: r96/client-source/dys-ranged-r1210.js roleTick() "hold" (R1214b distance keeping).
//  A ranged-role mob 3.2~6.5 cells from the hero has every step that brings it closer reverted. The revert does not
//  look at line of sight, and windup admission requires sees(e). With a wall between mob and hero the mob can neither
//  shoot nor walk to a spot with a clear line, and the ranged lean phase only ends after 3 shots -> frozen for good.
// Engine rules the expectation comes from (r96/runtime-text/index.html tickEnemies, lines 1131-1133): a ranged attack
//  needs clearLine(e,player); otherwise the engine walks the enemy toward its goal with moveAI3. R390: a spotted enemy
//  keeps chasing/attacking until it dies. R1231 comment in the overlay: a blocked cycle must not last forever.
// The overlay is loaded unmodified in a Node vm. The only stand-in is the engine tick (clock + "walk toward goal").
// No browser, network, subprocess, worker, or filesystem write. Exit 0 pass / 1 genuine failure / 2 harness error.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ID='r1210-ranged-los-blocked-freeze';
const SRC=path.join(__dirname,'..','..','..','client-source','dys-ranged-r1210.js');
const DT=1/30,WALL_X=5,WALL_TOP=7,WAYPOINT={x:4.5,y:7.6};
function harness(msg){console.log('HARNESS ERROR: '+msg);process.exit(2);}
function stubAny(){const f=function(){return p;};const p=new Proxy(f,{get(_,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;return p;},set(){return true;},apply(){return p;},construct(){return p;}});return p;}
// scenario.blockedLos: wall on x=WALL_X for y<WALL_TOP (open above). Otherwise the line is always clear.
function build(blockedLos){
 const store={};
 const sandbox={console,Math,JSON,Object,Array,Number,String,Boolean,Date,Symbol,Set,Map,WeakMap,WeakSet,Promise,Proxy,Reflect,Error,TypeError,
  setTimeout(){return 0;},setInterval(){return 0;},clearTimeout(){},clearInterval(){},requestAnimationFrame(){return 0;},cancelAnimationFrame(){},
  performance:{now:()=>0},navigator:{userAgent:'node-fixture'},location:{search:'',hash:'',href:''},
  localStorage:{getItem:k=>(k in store?store[k]:null),setItem(k,v){store[k]=String(v);},removeItem(k){delete store[k];}},
  document:stubAny(),Image:function(){return stubAny();},addEventListener(){},removeEventListener(){},
  __fx:{blockedLos,WALL_X,WALL_TOP,WAYPOINT,hurts:0}};
 sandbox.window=sandbox;sandbox.globalThis=sandbox;sandbox.self=sandbox;
 const ctx=vm.createContext(sandbox);
 // Engine stand-in: game clock, hero, one room, clearLine (wall geometry) and the "walk toward goal" step of tickEnemies.
 vm.runInContext(`
  var time=0,started=true,loading=false,modal=null,storyScene=null,uid=0;
  var player={x:7,y:5,hp:100,maxHp:100};
  var room={id:'fixture-room',engaged:true,enemies:[]};
  function clearLine(a,b){if(!__fx.blockedLos)return true;if((a.x-__fx.WALL_X)*(b.x-__fx.WALL_X)>=0)return true;
   var t=(__fx.WALL_X-a.x)/(b.x-a.x),y=a.y+t*(b.y-a.y);return y>=__fx.WALL_TOP;}
  function blocked(){return false;}
  function facing(dx,dy){return Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'back':'front');}
  function hurt(d,src){__fx.hurts++;}
  function readyImage(){return true;}
  function tick(dt){time+=dt;for(var i=0;i<room.enemies.length;i++){var e=room.enemies[i];if(!(e.hp>0))continue;e.cd-=dt;e.moving=false;
    if(e.attack||e.rangedWindup>0)continue;
    var goal=clearLine(e,player)?player:__fx.WAYPOINT,gx=goal.x-e.x,gy=goal.y-e.y,gd=Math.hypot(gx,gy),pd=Math.hypot(player.x-e.x,player.y-e.y);
    if(pd>e.combatProfile.attackShape.range*.7&&gd>1e-6){var s=Math.min(gd,e.speed*dt);e.x+=gx/gd*s;e.y+=gy/gd*s;e.moving=true;}}}
 `,ctx,{filename:'fixture-engine.js'});
 const engineTick=vm.runInContext('tick',ctx);
 vm.runInContext(fs.readFileSync(SRC,'utf8'),ctx,{filename:'dys-ranged-r1210.js'});
 const api=sandbox.__STORYWORLD_DYS_RANGED_R1210__;
 if(!api||typeof api.eligible!=='function'||!api.names)harness('overlay API missing');
 if(vm.runInContext('tick',ctx)===engineTick)harness('overlay did not wrap tick');
 // A ranged-role ordinary mob name, asked from the overlay itself (eligible() is true only for the ranged role).
 const name=Object.keys(api.names).find(n=>api.eligible({name:n,hp:1,spawnState:'active'}));
 if(!name)harness('no ranged-role mob name in overlay table');
 const mob={id:'fx-mob-1',name,hp:50,maxHp:50,x:2,y:5,homeX:2,homeY:5,radius:.3,speed:1.8,damage:10,cd:0,ai:'ranged',spawnState:'active',
  direction:'right',state:'idle',combatProfile:{aggro:12,attackShape:{range:1.35,windup:.4,active:.1,recovery:.3}}};
 vm.runInContext('room',ctx).enemies.push(mob);
 const run=(seconds,each)=>{const n=Math.round(seconds/DT);for(let i=0;i<n;i++){vm.runInContext('tick('+DT+')',ctx);if(each)each(vm.runInContext('time',ctx));}};
 const player=vm.runInContext('player',ctx),sees=()=>vm.runInContext('clearLine',ctx)(mob,player);
 const dist=()=>Math.hypot(player.x-mob.x,player.y-mob.y),shots=()=>Number(mob.r1210&&mob.r1210.count)||0;
 return{api,mob,run,sees,dist,shots,name,errors:()=>{try{return api.inspect().stats.errors;}catch(_){return null;}}};
}
let failed=0;
try{
 // ---- positive controls (must pass on untouched code): clear line -> the mob keeps its distance and shoots ----
 // Harness recovery (first host run: exit 2, "min distance 4.940 from 5.000"). The old baseline was the spawn distance,
 //  taken before the overlay had ticked once. The overlay runs AFTER the engine tick (line 343: base.apply, then step) and
 //  the hold on line 229 needs e.r1214P, which is first written at the end of the first roleTick (line 230). So the very
 //  first engine step (speed*dt = 1.8/30 = 0.06) has no anchor to go back to; every later step is reverted to the anchor.
 //  Baseline is therefore the anchor the overlay itself recorded after tick 1, and the check is exact (1e-6, the overlay's
 //  own epsilon) instead of the old 0.05 slack. Samples count only in the ranged lean phase: line 219 returns before the
 //  hold in the melee phase (after 3 shots the mob is meant to close in).
 const c=build(false);const spawnD=c.dist();
 c.run(DT);
 const anchor=c.mob.r1214P;
 if(!anchor||Math.hypot(anchor.x-c.mob.x,anchor.y-c.mob.y)>1e-9)harness('overlay did not record a hold anchor (r1214P) on its first tick');
 const d0=c.dist(),keep=c.api.keep,firstStep=c.mob.speed*DT;
 if(!keep||!(d0>keep.min&&d0<=keep.max))harness('control distance '+d0.toFixed(3)+' is outside the overlay hold band');
 if(Math.abs(spawnD-d0-firstStep)>1e-6)harness('first tick moved the mob by '+(spawnD-d0).toFixed(4)+', expected exactly one engine step '+firstStep.toFixed(4));
 let minD=d0,samples=0;
 c.run(3-DT,()=>{const L=c.mob.r1231;if(L&&L.phase==='ranged'){samples++;minD=Math.min(minD,c.dist());}});
 const holds=Number(c.api.inspect().roleStats.holds)||0;
 c.run(5);
 const e1=c.errors();if(e1)harness('overlay reported '+e1+' internal error(s) in control run');
 if(!(c.shots()>=1))harness('positive control failed: ranged mob "'+c.name+'" with a clear line never fired in 8s (shots='+c.shots()+')');
 if(samples<20)harness('positive control failed: only '+samples+' ranged-phase samples in the first 3s');
 if(!(holds>=1))harness('positive control failed: the hold (line 229) never ran although the engine stepped the mob toward the hero');
 if(!(minD>=d0-1e-6))harness('positive control failed: ranged mob with a clear line approached the hero past its hold anchor (min distance '+minD.toFixed(4)+' from anchor '+d0.toFixed(4)+')');
 console.log('CONTROL OK: clear-line ranged mob fired '+c.shots()+' time(s) and held its anchor distance '+minD.toFixed(3)+' over '+samples+' ticks, '+holds+' reverted steps ("'+c.name+'")');
 // ---- defect: wall between mob and hero; the engine walks the mob toward the opening ----
 const b=build(true);
 if(b.sees())harness('fixture geometry wrong: line should start blocked');
 const start={x:b.mob.x,y:b.mob.y};
 b.run(20);
 const e2=b.errors();if(e2)harness('overlay reported '+e2+' internal error(s) in blocked run');
 const moved=Math.hypot(b.mob.x-start.x,b.mob.y-start.y),ok=b.shots()>=1||b.sees();
 console.log('blocked-line run: 20s, moved '+moved.toFixed(3)+' cells, line clear now='+b.sees()+', shots='+b.shots()+', distance='+b.dist().toFixed(2));
 if(ok)console.log('VERIFIED: '+ID);else{failed++;console.log('REPRODUCED: '+ID);}
}catch(err){harness(String(err&&err.stack||err).slice(0,600));}
process.exit(failed?1:0);
