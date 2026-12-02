// Gameplay sweep / lifecycle — regression fixture (diagnosis stage, host runs it on untouched code).
// Defect under test: r96/client-source/play-r113.js watchShots() + lastShot (R113 item 4, enemy-thrown objects).
//  lastShot remembers the last position of every thrown object in flight. When an object is no longer in `projectiles`,
//  watchShots pops it at that remembered position (particles, prop wobble/debris, and the R114 hook b.r114OnPop, which
//  in combat-r114.js boom() adds more pops, an fx sigil and shakeCamera). The map is never tied to the room.
//  Engine enterRegion (r96/runtime-text/index.html line 270) replaces room, moves the hero and sets projectiles=[] in
//  one synchronous block. On the next frame every thrown object that was in flight in the OLD region therefore pops in
//  the NEW region, at old-region coordinates. Reached through travel() (line 271; allowed whenever the room is not an
//  engaged boss fight), i.e. walking out of a room while a field mob's thrown object is still in the air.
// Intended behaviour that must stay (controls): an object removed in the SAME room (landed: line 324 filter, or its
//  thrower died: line 283 filter) pops exactly once at its last position.
// The overlay is loaded unmodified in a Node vm. Stand-in for the engine: tick early-return rule (line 327), projectile
//  flight + dead filter (line 324), and the enterRegion order (line 270). The thrown-object shape follows the overlay's
//  own objectShot() predicate (b.r61Shot, not friendly); the R61 producer itself is not loaded.
// No browser, network, subprocess, worker, or filesystem write. Exit 0 pass / 1 genuine failure / 2 harness error.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const ID='r113-thrown-pop-after-region-change';
const SRC=path.join(__dirname,'..','..','..','client-source','play-r113.js');
const DT=1/60;
function harness(msg){console.log('HARNESS ERROR: '+msg);process.exit(2);}
function build(){
 const store={};
 const sandbox={console,Math,JSON,Object,Array,Number,String,Boolean,Date,Symbol,Set,Map,WeakMap,WeakSet,Promise,Proxy,Reflect,Error,TypeError,
  setTimeout(){return 0;},clearTimeout(){},setInterval(){return 0;},clearInterval(){},
  localStorage:{getItem:k=>(k in store?store[k]:null),setItem(k,v){store[k]=String(v);},removeItem(k){delete store[k];}},
  document:{hidden:false},__fx:{pops:[]}};
 sandbox.window=sandbox;sandbox.globalThis=sandbox;sandbox.self=sandbox;
 const ctx=vm.createContext(sandbox);
 vm.runInContext(`
  var time=0,started=true,loading=false,modal=null,uid=0;
  var world={A:{id:'region-A',enemies:[],props:[]},B:{id:'region-B',enemies:[],props:[{id:'b-prop-1',x:10.2,y:10}]}};
  var room=world.A,player={x:15,y:19,hp:100,hero:'fixture'},cam={x:15,y:19};
  var projectiles=[],effects=[],hazards=[],delayed=[];
  function blocked(){return false;}
  function draw(){}
  // index.html line 327 (early return) + projectile flight + line 324 (dead filter)
  function tick(dt){if(!started||modal||loading||document.hidden||player.hp<=0)return;time+=dt;
   for(var i=0;i<projectiles.length;i++){var b=projectiles[i];b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.age>=b.flight)b.dead=true;}
   projectiles=projectiles.filter(function(b){return !b.dead;});}
  // An enemy-thrown prop as R61 makes it and R114 adopts it (r61Shot.kind 'prop', r114OnPop hook).
  function throwProp(x,y,flight){var b={id:++uid,owner:'fx-thrower',friendly:false,r61Shot:{kind:'prop',token:'fx-'+uid,owner:null},x:x,y:y,vx:2,vy:0,age:0,flight:flight,dead:false};
   b.r114OnPop=function(px,py){__fx.pops.push({x:px,y:py,room:room.id,shot:b.id});};projectiles.push(b);return b;}
  // index.html line 283: killEnemy drops the dead thrower's projectiles
  function killThrower(){projectiles=projectiles.filter(function(b){return b.owner!=='fx-thrower';});}
  // index.html line 270, first half: loading starts, pictures are awaited (frames keep running)
  function regionLoadBegin(){loading=true;}
  // index.html line 270, second half: one synchronous block after the await
  function regionLoadCommit(id){room=world[id];player.x=15;player.y=19;cam={x:player.x,y:player.y};projectiles=[];hazards=[];delayed=[];effects=[];loading=false;}
 `,ctx,{filename:'fixture-engine.js'});
 const engineTick=vm.runInContext('tick',ctx);
 vm.runInContext(fs.readFileSync(SRC,'utf8'),ctx,{filename:'play-r113.js'});
 const api=sandbox.__STORYWORLD_PLAY_R113__;
 if(!api||typeof api.stats!=='function'||typeof api.prefs!=='function')harness('overlay API missing');
 if(vm.runInContext('tick',ctx)===engineTick)harness('overlay did not wrap tick');
 if(api.prefs().thrown!==true)harness('overlay pref "thrown" is not on by default');
 const call=src=>vm.runInContext(src,ctx);
 return{api,call,pops:sandbox.__fx.pops,frames:n=>{for(let i=0;i<n;i++)call('tick('+DT+')');},
  stat:k=>Number(api.stats()[k])||0,inFlight:()=>call('projectiles.length'),roomId:()=>call('room.id')};
}
function noErrors(f,where){const s=f.api.stats();if(s.failures)harness('overlay reported '+s.failures+' internal error(s) in '+where+': '+s.lastError);}
try{
 // ---- control A (must pass on untouched code): a thrown prop lands in the same room -> exactly one pop, at its last place ----
 const a=build();a.call('throwProp(10,10,0.5)');a.frames(6);
 if(a.inFlight()!==1||a.stat('thrownPops')!==0)harness('control A: prop should still be in flight after 6 frames (inFlight='+a.inFlight()+', pops='+a.stat('thrownPops')+')');
 a.frames(40);noErrors(a,'control A');
 if(a.inFlight()!==0)harness('control A: engine stand-in did not land the prop');
 if(a.stat('thrownPops')!==1||a.pops.length!==1)harness('control A failed: landed prop popped '+a.stat('thrownPops')+' time(s), hook called '+a.pops.length+' time(s); expected exactly 1');
 if(a.pops[0].room!=='region-A'||!(a.pops[0].x>10.9&&a.pops[0].x<11.1)||Math.abs(a.pops[0].y-10)>1e-9)harness('control A failed: pop at ('+a.pops[0].x.toFixed(3)+','+a.pops[0].y.toFixed(3)+') in '+a.pops[0].room+', expected about (11,10) in region-A');
 if(!(a.api.particles()>0))harness('control A failed: pop made no particles');
 // ---- control B (must pass on untouched code): thrower dies, engine drops its prop in the same room -> one pop ----
 const b=build();b.call('throwProp(10,10,5)');b.frames(6);b.call('killThrower()');b.frames(2);noErrors(b,'control B');
 if(b.stat('thrownPops')!==1||b.pops.length!==1||b.pops[0].room!=='region-A')harness('control B failed: prop dropped in the same room popped '+b.stat('thrownPops')+' time(s), hook '+b.pops.length+'; expected exactly 1 in region-A');
 console.log('CONTROL OK: same-room removal pops once (landed at x='+a.pops[0].x.toFixed(2)+'; thrower killed at x='+b.pops[0].x.toFixed(2)+')');
 // ---- defect: region change while an enemy-thrown prop is in flight ----
 const d=build();d.call('throwProp(10,10,5)');d.frames(6);
 if(d.inFlight()!==1||d.stat('thrownPops')!==0||d.pops.length)harness('scenario: prop should be in flight with no pop before the region change');
 d.call('regionLoadBegin()');d.frames(3);
 if(d.inFlight()!==1||d.stat('thrownPops')!==0||d.pops.length)harness('scenario: nothing may pop while the old region is still shown during loading');
 if(d.api.particles()!==0)harness('scenario: unexpected particles before the region change ('+d.api.particles()+')');
 d.call('regionLoadCommit("B")');
 if(d.roomId()!=='region-B'||d.inFlight()!==0)harness('scenario: region change stand-in did not switch room / clear projectiles');
 d.frames(3);noErrors(d,'region change run');
 const stalePops=d.stat('thrownPops'),staleHooks=d.pops.filter(p=>p.room==='region-B').length,staleParts=d.api.particles(),wob=d.stat('wobbles');
 // ---- after the change the new region must still pop its own thrown objects (guards a fix that switches popping off) ----
 const hooks0=d.pops.length;d.call('throwProp(20,12,0.3)');d.frames(30);noErrors(d,'post-change run');
 const freshPops=d.stat('thrownPops')-stalePops,fresh=d.pops.slice(hooks0);
 if(freshPops!==1||fresh.length!==1||fresh[0].room!=='region-B'||!(fresh[0].x>20.5&&fresh[0].x<20.7)){
  console.log('FAILED: a prop thrown and landed inside the new region popped '+freshPops+' time(s) (hook '+fresh.length+'); expected exactly 1 near x=20.6');process.exit(1);}
 if(stalePops!==0||staleHooks!==0||staleParts!==0){
  const p=d.pops.find(q=>q.room==='region-B'&&q.shot===1);
  console.log('old-region prop popped in the new region: thrownPops='+stalePops+', r114OnPop calls='+staleHooks+(p?' at old coordinates ('+p.x.toFixed(2)+','+p.y.toFixed(2)+')':'')+', particles='+staleParts+', new-room prop wobbles='+wob);
  console.log('REPRODUCED: '+ID);process.exit(1);}
 console.log('VERIFIED: '+ID);process.exit(0);
}catch(e){harness('fixture threw: '+String(e&&e.stack||e).slice(0,400));}
