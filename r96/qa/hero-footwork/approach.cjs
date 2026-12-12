// SW-0031. Exercise the outer tick hook with controlled approach, retreat and collision.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/../../client-source/combat-flow-r425.js','utf8');
for(const type of ['boss','midboss']){
 const e={id:'guard',hp:10,x:0,y:0,cd:.9,ai:'hybrid',[type]:true,combatProfile:{attackShape:{range:1.5}}};
 const w={time:1,player:{x:1,y:0},room:{id:'hall',enemies:[e]},localStorage:{getItem:()=>null},
  tickEnemies(){e.x+=thisStep;e.moving=true},moveActor(a,x,y){a.x+=x;a.y+=y},tick(dt){w.tickEnemies(dt);e.x+=push},
  clearLine:()=>visible,requestAnimationFrame:()=>0,drawEnemy(){},drawHero(){},drawEffect(){},hitEnemy(){},
  fetch:async()=>({ok:true,json:async()=>({classes:{}})})};
 let thisStep=0,push=0,visible=true;
 w.window=w;vm.runInNewContext(code,w);
 const step=(d,dx=.03)=>{const x=e.x;thisStep=dx;w.player.x=x+d;w.time+=1/60;w.tick(1/60);return +(e.x-x).toFixed(6)};
 step(2,0);
 assert.equal(step(1),0);
 for(let i=0;i<60;i++)assert.equal(step(i%2?1.32:1.1),0);
 assert.equal(step(1.44),.03);
 assert.equal(step(1.32),.03);
 assert.equal(step(1,-.03),-.03);
 assert.equal(step(1,.5),.5);
 push=.012;assert.equal(step(1),.012);push=0;
 visible=false;assert.equal(step(1),.03);visible=true;
 for(const k of ['attack','rangedWindup','rest','hitTimer','r61Action','r1462Cast']){
  e[k]=1;assert.equal(step(1),.03,k);delete e[k];
 }
 e.cd=0;assert.equal(step(1),.03);
 assert.equal(w.__STORYWORLD_COMBAT_FLOW_R425__.inspect().stats.errors,0);
 console.log(type,'OK');
}
