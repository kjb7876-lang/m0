// Exact simulation clock. No enemy contacts while checking companion position.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('r96/client-source/spirit-beast-passive.js','utf8');
for(const fps of [30,60,120])for(const hero of ['hwando','gunner','neon']){
 const player={x:0,y:0,hp:100,hero,level:77},e={hp:3,x:7,y:0};
 const w={time:0,player,room:{enemies:[e]},Math:Object.assign(Object.create(Math),{random:()=>0}),
  attackPower:()=>10,clearLine:()=>true,terrainContact153:()=>null,segmentContact152:()=>null};
 w.window=w;vm.runInNewContext(src,w);
 const p=w.SpiritBeastPassive,tick=()=>{w.time+=1/fps;p.tick(1/fps)};
 p.onHit(e,1,{attackId9:'s',attackKind9:'basic',friendly:true,owner:'hero',sourceHero:hero});
 const c=p.visuals().find(v=>v.phase==='companion');
 assert.ok(c);const x=c.x;
 e.hp=0; // R1811: with nobody to hunt the beast keeps the hero company.
 for(let i=0;i<fps;i++){
  player.x+=6/fps;tick();
  const lag=player.x+x-c.x;
  assert.ok(lag>0&&lag<.311);
 }
 player.x+=20;tick();assert.ok(Math.abs(player.x+x-c.x)<1e-8);
 w.terrainContact153=()=>.5;tick();
 // R3900: it guards the way ahead of the hero instead of trailing behind.
 assert.ok(c.x-player.x<.5&&player.x<c.x);
 w.terrainContact153=()=>null;
 for(let j=0;j<fps*6-2;j++)tick();
 assert.equal(p.inspect().launches,0);assert.equal(p.inspect().blinks,0);
 assert.equal(p.visuals().length,0);
}
console.log('PASS 9 chase, warp, wall and lifetime checks');
