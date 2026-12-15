// Replay post-separation jitter with a moving camera through the game's final draw pass.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function replay(boss,fps,kind){
 class Rec{finish(){return this.rows}}
 const rec=new Rec(),e={hp:10,id:'crowd',boss,x:0,y:0,speed:2},list=[];
 const w={time:0,player:{x:12,y:3,hp:10},room:{id:'hall',enemies:[e]},
  StoryPhase1:{DrawCommands:Rec},localStorage:{getItem:()=>null},clearInterval(){},
  setInterval:f=>list.push(f),setTimeout:()=>0,project:(x,y)=>({x:w.time*42+40*(x-y),y:20*(x+y)}),
  __STORYWORLD_COMBAT_FLOW_R425__:{ownStep:()=>({t:w.time,dx:2/fps,dy:0,sp:kind==='push'?0:2})}};
 w.window=w;vm.createContext(w);
 for(const file of ['enemy-face-r444','enemy-face-final-r1371'])vm.runInContext(fs.readFileSync((process.argv[2]||'r96/client-source')+'/'+file+'.js','utf8'),w);
 list.forEach(f=>f());
 const F=w.__STORYWORLD_ENEMY_FACE_R444__,samples=[];
 function draw(x){
  w.time+=1/fps;e.x=x;F.left(e);
  const p=w.project(x,0),pts=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>[p.x+20*a,p.y+40*b,3]);
  rec.rows=[{kind:'image',sourcePath:'assets/test.webp',owner:{kind:'enemy',id:'enemy:crowd'},points:pts}];
  const o=rec.finish()[0].points[0];assert.equal(o[2],3);assert.equal(e.x,x);
  return o[0]-42*w.time;
 }
 for(let i=0;i<fps*2;i++){
  const v=draw(kind==='wall'?0:(i%2?.021:-.021));if(i>fps/2)samples.push(v);
 }
 const spread=Math.max(...samples)-Math.min(...samples);
 if(!process.argv[2]){
  assert.ok(spread<.001,kind+' '+spread);
  assert.ok(F.settled(e));
  const facing=F.left(e);
  for(let j=0;j<fps;j++){
   draw(kind==='wall'?0:j%2?.02:-.02);
   assert.equal(F.left(e),facing);
  }
  for(let j=1;j<=fps;j++){
   const value=draw(2*j/fps);
   if(j>=Math.ceil(fps*.06))assert.ok(Math.abs(value-80*j/fps)<.001);
  }
  draw(0);
  for(let j=0;j<fps;j++)draw(j%2?.021:-.021);
  assert.ok(F.settled(e));
  e.attack={angle:Math.PI};assert.ok(Math.abs(draw(-.03)+1.2)<.001);assert.equal(F.left(e),true);
  delete e.attack;
  for(let j=0;j<fps;j++)assert.ok(Math.abs(draw(j*2/fps)-80*j/fps)<.001);
  assert.ok(Math.abs(draw(50)-2000)<.001);
  assert.equal(w.__STORYWORLD_ENEMY_FACE_FINAL_R1371__.stats().errors,0);
 }
 return +spread.toFixed(3);
}
for(const boss of [false,true])for(const fps of [30,60,120])console.log({boss,fps,drift:['push','wall','overlap'].map(k=>replay(boss,fps,k))});
