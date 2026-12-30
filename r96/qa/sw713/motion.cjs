// Run from r96/qa/sw713. Match the release order used by the existing R1559 CPU world.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {world}=require('../r1559/world.cjs');
const source=name=>fs.readFileSync(path.join(__dirname,'../../client-source',name),'utf8');
const read=(g,name)=>vm.runInNewContext(source(name),g,{filename:name});
function env(){
 const g={time:1,room:{},player:{x:3,y:4,hp:100,hero:'slayer'},settings:{},localStorage:{getItem:()=>null},
  performance:{now:()=>g.time*1000},Math:Object.assign(Object.create(Math),{random:()=>.2})};
 g.window=g;
 return g;
}
// Expose the private adapter inside a temporary VM only, without a new public API or a 3D renderer.
function hero(){
 const g=env(),entry='window.__STORYWORLD_HERO_R1600__=Object.freeze';
 const js=source('hero-motion-r1600.js');
 assert(js.includes(entry));
 vm.runInNewContext(js.replace(entry,'window.advance=advance;'+entry),g);
 let resets=0,steps=0;
 const rig={state:{},reset(){resets++;}};
 const a={id:'slayer',M:{n:0},I:{},g:{scale:{y:1},rotation:{y:0},position:{x:0,y:0,z:0}},
  look:{cfg:{},rig,update(){steps++;},trail:{clear(){}}},t:100,first:false,room:g.room};
 const advance=t=>{g.time=t;g.advance(a,g.player,null);};
 for(let i=0;i<5;i++)advance(2+i/60);
 assert.equal(resets,1,'a clock rewind should reset only once');
 assert.equal(steps,5);
 advance(a.t);
 assert.equal(steps,5,'no second update at the same time');
 g.room={};a.I.hurt={id:42};advance(a.t);
 assert.equal(resets,2);assert.equal(steps,6);
 assert.equal(a.I.hurt,null,'no hurt from prior room');
 const {turnTo,TURN}=g.__STORYWORLD_HERO_R1600__.pure;
 for(const fps of [30,60,120]){
  const state={body:0,yv:0};
  for(let i=0;i<fps*.4;i++){
   const goal=i%2?-Math.PI+.01:Math.PI-.01;
   const next=turnTo(state,goal,TURN.walk,1/fps);
   assert(Math.abs(next-state.body)<Math.PI/2,'bounded turn through ±π');
   state.body=next;
  }
  assert(Math.abs(Math.PI-state.body)<.02);
 }
 const state={body:0,yv:1};
 assert(turnTo(state,-Math.PI+.01,TURN.walk,1/60)>0,'nearly reversed while already turning right');
 return {rewindResets:resets-1,turnFps:[30,60,120]};
}
function boss(){
 const g=env(),foe={x:0,y:0,boss:true,hp:10};g.ctx={commands:[]};
 let pose=4;
 g.drawEnemy=()=>g.ctx.commands.push({kind:'image',owner:{kind:'enemy'},sourcePath:'b-p'+pose+'.webp',points:[[0,0],[100,0],[100,100],[0,100]]});
 read(g,'boss-motion-r620.js');
 function draw(t){
  g.time=t;g.ctx.commands.length=0;g.drawEnemy(foe);
  const [cmd,ghost]=g.ctx.commands;
  return {points:cmd.points,alpha:ghost?.style?.globalAlpha||0};
 }
 draw(1);foe.attack={elapsed:.4,castWindup150:.4,angle:0};pose=2;
 const a=draw(1.016),b=draw(1.016);
 assert.deepEqual(a,b,'redrawing a frame must not advance the pose');
 const fade=[a.alpha,draw(1.071).alpha,draw(1.118).alpha,draw(1.13).alpha];
 assert(fade[0]>fade[1]&&fade[1]>fade[2]&&fade[2]>0&&fade[3]===0);
 pose=4;assert.equal(draw(.5).alpha,0,'no previous ghost on rewind');
 assert.equal(foe.x,0);assert.equal(foe.y,0);
 assert.equal(g.__STORYWORLD_BOSS_MOTION_R620__.inspect().lastError,null);
 return {redrawDelta:0,ghostAt102ms:+fade[2].toFixed(3)};
}
function hits(){
 const results=[];
 for(const miss of [false,true]){
  const x=world({hero:'slayer'}),a=x.E.mk('a',1.5,0),g=env();
  read(g,'hero-motion-r1600.js');
  const api=g.__STORYWORLD_HERO_R1600__.pure,M=api.memory();
  const readSwing=()=>{
   const swing=x.sync.swing();
   return api.sense(M,{...x.E.player,now:x.E.time,ready:{},swing,contact:x.imp.landed(swing)}).attack;
  };
  readSwing();x.E.attack();readSwing();x.run(.1);
  if(miss)a.x=20;
  x.run(.25);
  const w=x.sync.swing();
  assert(w.target&&Number.isFinite(w.hitAt),'R1552 release timestamp even on miss');
  assert.equal(x.imp.landed(w),!miss);
  const hold=readSwing().hold||0;
  assert.equal(hold,miss?0:.05);
  assert.equal(a.hp,miss?10000:9990);
  x.E.room={id:'other',enemies:[]};assert.equal(x.imp.landed(w),false);
  results.push(hold*1000);
 }
 const g=env();
 g.hitEnemy=(e,damage)=>{e.hp-=damage;return true;};
 g.shake=0;g.tick=damage=>{g.shake++;g.player.hp-=damage;};
 let tone=.85;
 g.__STORYWORLD_STORY_TONE_R1671__={hit:()=>({stop:tone})};
 read(g,'hit-impact-r1553.js');
 const impact=g.__STORYWORLD_HIT_IMPACT_R1553__;impact.install();
 g.tick(0);assert.equal(impact.inspect().stats.cams,0);
 g.tick(2);assert.equal(impact.inspect().stats.cams,1);
 const f={x:5,y:4,hp:100};
 g.hitEnemy(f,0);assert.equal(impact.state(f),null,'no impact on immunity');
 g.hitEnemy(f,1);assert.equal(impact.state(f).stop,.04);
 tone=1.15;g.time+=1;g.hitEnemy(f,15);assert.equal(impact.state(f).stop,.08);
 assert.equal(impact.inspect().lastError,null);
 return {contactMs:results[0],missMs:results[1],minMs:40,maxMs:80};
}
console.log('SW713 motion PASS',JSON.stringify({hero:hero(),boss:boss(),hits:hits()}));
