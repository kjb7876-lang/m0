// Controlled combat with the production role rotation, attack clocks and hurt calls.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../../client-source/dys-ranged-r1210.js'),'utf8');
const wife='잠식된 약방 아낙',ghost='잠식된 소복 처녀';
const actor=(name,opt={})=>({name,id:name,x:0,y:0,spawnState:'active',ai:'melee',damage:40,maxHp:100,hp:63,...opt});
function game(enemies,mode='off'){
 const hits=[],sb={window:{__STORYWORLD_COOP_SIM_R62__:{mode:()=>mode}},room:{id:'last302',enemies},time:0,started:true,
  player:{x:4,y:0,hp:100},effects:[],tick(){},clearLine:()=>true,ranged3(){throw Error('unexpected default shot');},
  hurt:(damage,source)=>hits.push([damage,source.r1210]),localStorage:{getItem(){},setItem(){}}};
 vm.runInNewContext(src,sb);
 const D=sb.window.__STORYWORLD_DYS_RANGED_R1210__;
 const at=t=>{sb.time=t;sb.tick(.02);assert.equal(D.inspect().lastError,null);};
 return {sb,D,hits,at};
}
for(const [name,kind] of [[wife,'herb'],[ghost,'echo']]){
 const e=actor(name+' 우두머리 3'),{sb,D,hits,at}=game([e]);
 for(let i=0;i<130&&!e.r1210?.mode;i++)at(.02*(i+1));
 assert.equal(e.r1210?.mode,'windup');
 sb.player.y=3;
 const fire=sb.time+e.r1210.windup+.01;at(fire);
 assert.equal(D.inspect().liveDetail[0].kind,kind);
 for(let i=1;i<70;i++)at(fire+i*.05);
 assert.deepEqual(hits,[]);
 assert.equal(D.inspect().live,0);
 for(const cancel of ['wall','death','room']){
  const e=actor(name),{sb,D,hits,at}=game([e]);
  sb.ranged3(e);
  if(cancel==='wall')sb.clearLine=()=>false;
  if(cancel==='death')e.hp=0;
  if(cancel==='room')sb.room={id:'last303',enemies:[actor(name)]};
  at(.1);at(.6);at(.8);
  assert.deepEqual(hits,[]);
  if(cancel!=='wall')assert.equal(D.inspect().live,0);
 }
}
{
 const e=actor(wife),{sb,hits,at}=game([e]);sb.ranged3(e);
 at(.64);assert.deepEqual(hits,[]);
 at(.65);at(1.1);assert.equal(hits.length,1);
 sb.player.y=1.36;at(1.5);assert.equal(hits.length,1);
 sb.player.y=1.34;at(1.6);at(2.41);at(3.22);
 assert.deepEqual(hits,[[10,'herb'],[10,'herb'],[10,'herb']]);
}
for(const side of [1,-1]){
 const e=actor(ghost),{sb,hits,at}=game([e]);sb.player.x=side*4;sb.ranged3(e);
 sb.player.x=side*2;at(.05);assert.equal(hits.length,0);at(.49);at(.58);at(.64);
 assert.deepEqual(hits,[[30,'echo']]);
}
{
 const plus=[actor('잠식된 어부'),actor('근접',{difficultyBaseHpR63:50}),actor('정예',{squadLeaderR373:true}),
  actor('무한생존',{samongSurvival:true,r600Elite:true,r1149BaseHp:50}),actor('방벽 돌진체',{ai:'hybrid'})];
 const keep=[actor(wife),actor(ghost),actor('궁수',{ai:'ranged'}),actor('혼합',{ai:'hybrid'}),actor('boss',{boss:true}),
  actor('mid',{midboss:true}),actor('ward',{wardChampionR81:true}),actor('maze',{mazeEliteR2:true}),actor('중간보스 · 잠식된 어부'),actor('ally',{friendly:true}),actor('tower',{r170Tower:true}),actor('dead',{hp:0})];
 const {D,at}=game(plus.concat(keep));at(.01);D.set(false);
 for(let i=1;i<=150;i++)at(i*.02);
 for(const e of plus){assert.equal(e.maxHp,166);assert.ok(Math.abs(e.hp-104.58)<1e-6);}
 for(const e of keep)assert.equal(e.maxHp,100);
 assert.equal(plus[1].difficultyBaseHpR63,83);assert.equal(plus[3].r1149BaseHp,83);
 for(const mode of ['host','guest']){
  const e=actor('근접');game([e],mode).at(.1);
  assert.equal(e.maxHp,mode==='host'?166:100);
 }
}
console.log('SW35 combat OK');
