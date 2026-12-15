// R763 body selection followed by the R974 final directional replacement.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const src='r96/client-source/',before=process.argv[2],timers=[];
let settled=false,missing='';
const w={time:1,room:{id:'last302',enemies:[]},player:{x:8,y:3},ctx:{commands:[]},
 localStorage:{getItem:()=>null},setTimeout:f=>timers.push(f),setInterval:()=>0,
 project:(x,y)=>({x:x*30,y:y*30}),readyImage:p=>missing&&p.includes(missing)?null:{image:{naturalWidth:2048,naturalHeight:256}},
 ensureImages:()=>Promise.resolve(),__STORYWORLD_STORY_COMBAT_R54__:{frameFor:()=>({path:'old',assetFrame:{sourceRect:[0,0,256,256]}})},
 __STORYWORLD_ENEMY_FACE_R444__:{left:()=>false,settled:()=>settled},
 drawEnemy(e){
  const f=w.__STORYWORLD_STORY_COMBAT_R54__.frameFor(e,null);
  w.ctx.commands.push({kind:'image',owner:{kind:'enemy'},sourcePath:f.path,sourceRect:f.assetFrame.sourceRect,
    points:[[0,0],[100,0],[100,100],[0,100]],image:w.readyImage(f.path)?.image});
 }};
w.window=w;vm.createContext(w);
for(const f of ['move-dir-r974-data','move-dir-r1125-data','bulmyeongwi-r760','move-dir-r974']){
 vm.runInContext(fs.readFileSync((before&&!f.endsWith('data')?before+'/':src)+f+'.js','utf8'),w);
}
for(let i=0;i<60&&timers.length;i++)timers.shift()();
const e={id:'last302:l302-e3:3',nativeId:'l302-e3',name:'귀비탕 공명 안개핵 3',x:3,y:3,hp:30};
function draw(dx,dy){
 w.time+=1/60;e.x+=dx;e.y+=dy;w.ctx.commands.length=0;w.drawEnemy(e);return w.ctx.commands[0].sourcePath;
}
if(!before){
 const copy=Object.freeze({...e});
 const V=w.__STORYWORLD_VILLAGERS_R763__;
 assert.equal(V.kindFor(copy),'fisher');
 assert.equal(w.__STORYWORLD_STORY_COMBAT_R54__.frameFor(copy).r763,'fisher');
 assert.equal(V.kindFor(Object.freeze({id:'prop',name:'other'})),null);
 assert.equal(V.inspect().stats.errors,0);
}
assert.match(draw(0,0),/fisher-idle/);
e.moving=true;missing='fisher-walk';
const cold=draw(.03,0);
missing='';
const rows=Array.from({length:60},(_,j)=>{e.moving=j%2;return draw(.03,0)});
const changes=rows.slice(1).filter((v,i)=>v!==rows[i]).length;
e.moving=true;
let down;
for(let j=0;j<80;j++)down=draw(0,.03);
assert.match(down,/down.webp/);
const fake=Array.from({length:40},(_,i)=>{
 e.attack=i%2?null:{storyWorldPose5:true,elapsed:0};return draw(0,.03);
}).filter(path=>!path.endsWith('down.webp')).length;
settled=true;
const blocked=Array.from({length:30},(_,i)=>draw(0,i%2?.042:-.042));
console.log({cold,changes,fake,blockedWalk:blocked.filter(path=>!path.includes('idle')).length});
if(!before){
 assert.match(cold,/fisher-idle/);assert.equal(changes,0);assert.equal(fake,0);
 assert.ok(blocked.every(path=>path.includes('idle')));
 e.attack={angle:1,elapsed:.2};assert.match(draw(0,0),/fisher-atk/);
 e.attack=null;e.hitTimer=.15;assert.match(draw(0,0),/fisher-hit/);
 e.hitTimer=0;settled=false;assert.match(draw(0,.03),/fisher-walk/);
 assert.equal(w.__STORYWORLD_VILLAGERS_R763__.inspect().stats.errors,0);
}
// An unobstructed vertical approach previously triggered two independent relocations.
Object.assign(w,{started:true,modal:false,loading:false,blocked:()=>false,clearLine:()=>true,
 __STORYWORLD_HOSPITAL_MOTION_R53__:{canPrepare:()=>true},requestAnimationFrame:()=>1});
for(const f of ['mob-flank-r230','mob-gaze-r268','mob-motion-r286']){
 vm.runInContext(fs.readFileSync((before?before+'/':src)+f+'.js','utf8'),w);
}
for(const k of ['fisher','herbwife','sobok',null]){
 const mob=()=>({r763:k,x:9,y:4,hp:100,spawnState:'active',combatProfile:{attackShape:{range:1.45}}});
 const a=mob(),b=mob();
 w.__STORYWORLD_HOSPITAL_MOTION_R53__.canPrepare(a,'melee');
 w.__STORYWORLD_MOB_GAZE_R268__.relocate(b);
 const distance=q=>+Math.hypot(q.x-9,q.y-4).toFixed(3);
 console.log(k,distance(a),distance(b));
 if(!before){
  if(k){
   assert.equal(distance(a)+distance(b),0);
   assert.equal(w.__STORYWORLD_MOB_MOTION_R286__.kindOf(a),'full');
  }else assert.ok(distance(a)>0&&distance(b)>0);
 }
}
