'use strict';
// R2510 막힘 점검(재는 도구, CI 에서 돌리지 않는다): 지역마다 보스를 65%·30% 에 두고 물건이 나오는지, 걸어서 닿는지, 길잡이가 푸는 데 몇 초 걸리는지 본다. 실제 빌드의 엔진을 그대로 돌린다.
// node census.cjs [나눈 수 K] [몇 번째 I]   ZONES=ep1b06,… 로 지역을 고를 수 있다. 체력은 채워 준다. 못 푼 지역만 '막힘' 으로 적는다.
const [,,K='1',I='0']=process.argv;const {openGame}=require('../r1672/real-engine.cjs');
(async()=>{const G=await openGame({seed:1,journey:false,cheat:false}),{run,pump,rest,skip}=G;
 await run("newGame('hwando')");skip();await run("__STORYWORLD_CHEAT777__.activate('777')");skip();await G.settle();
 const zones=run("JSON.stringify(Object.keys(window.__STORYWORLD_GIMMICK_MUST_R2510__.KIND).filter(z=>!z.startsWith('sz')))"),all=JSON.parse(zones).filter((z,i)=>process.env.ZONES?process.env.ZONES.split(',').includes(z):i%+K===+I);
 for(const Z of all){const w0=Date.now();try{
 run(`if(room){room.enemies=[];room.engaged=false;room.finalizing=false;room.encounterStage='fieldReady';room.activeEncounter='';}projectiles=[];hazards=[];delayed=[];player.hp=maxHP();delete world['STORY:${Z}'];0`);
 await run(`enterRegion('${Z}',null,{layer:'STORY',travel777R72:true,noStory:true,difficultyR63:'hard'})`);await rest();skip();
 run(`(()=>{const D=window.__STORYWORLD_BOSS_GIMMICK_DATA_R1640__,row=D.rowOf(room),rows=room.enemies.filter(e=>(e.boss||e.midboss)&&e.hp>0),want=rows.find(e=>row?.ids?.includes(e.nativeId))||rows.find(e=>e.boss)||rows[0];room.enemies=[want];room.engaged=false;room.encounterStage='bossReady';room.activeEncounter='finalBoss';
  /* 보스는 제자리(싸움이 벌어지는 곳)에 두고 영웅을 그 곁으로 */let at=null;for(let k=0;k<24&&!at;k++){const a=k*Math.PI/6,d=2.6+(k/12|0);const x=want.x+Math.cos(a)*d,y=want.y+Math.sin(a)*d;if(!blocked(x,y,.4,room))at={x,y};}if(at){player.x=at.x;player.y=at.y;}summon3([want],'boss');guide=true;auto=true;globalThis.CC={room,e:want,on:null,got:[],cur:null,st:0};})()`);
 const each=`(()=>{window.__STORYWORLD_BOSS_CINEMATIC_R568__?.skip?.();/* 등장 영상이 시간을 멈춘다 */const e=CC.e,g=window.__STORYWORLD_BOSS_GIMMICK_R1640__;player.hp=maxHP();CC.t0??=time;/* 임무로 여는 보스는 바로 불러낸다 */if(time-CC.t0>3&&e.spawnState!=='active'){e.spawnState='active';e.hidden=false;}if(Math.hypot(e.x-player.x,e.y-player.y)>9){player.x=e.x-2.2;player.y=e.y+1.2;player.path=null;}const a=g.active();if(!a&&e.spawnState==='active')e.hp=Math.min(e.maxHp,Math.max(e.maxHp*.2,e.maxHp*(CC.got.length?.29:.64)));else if(a)e.hp=Math.max(e.hp,e.maxHp*.2);
  if(a&&!CC.cur){const far=a.spots.map(s=>{let p=null;try{p=findPath(player,s,room);}catch(_){}return [+Math.hypot(s.x-player.x,s.y-player.y).toFixed(1),p?p.length??1:0,blocked(s.x,s.y,.29,room)?1:0];});CC.cur={t:time,stage:a.stage,verb:a.row?.verb,spots:far,n:0};}
  if(a&&CC.cur)CC.cur.n=a.n||0;tick(1/30);if(!g.active()&&CC.cur){CC.cur.t=+(time-CC.cur.t).toFixed(1);CC.got.push(CC.cur);CC.cur=null;}})()`;
 for(let i=0;i<70*30;i++){run(each);pump(1/30);skip();if(i%5===4)await rest();if(run('CC.got.length>=2||room!==CC.room'))break;}
 const r=run(`(()=>{const s=window.__STORYWORLD_BOSS_GIMMICK_R1640__.inspect();return JSON.parse(JSON.stringify({boss:CC.e.name,got:CC.got,cur:CC.cur,gone:room!==CC.room,solved:s.stats.solved,err:s.lastError||window.__STORYWORLD_GIMMICK_MUST_R2510__.inspect().lastError}));})()`);
 console.log(JSON.stringify({z:Z,ok:r.got.length>=2&&!r.err,...r,wall:Math.round((Date.now()-w0)/1000)}));}catch(e){console.log(JSON.stringify({z:Z,ok:false,crash:String(e?.stack||e).slice(0,200)}));}}
 process.exit(0);})().catch(e=>{console.error(e.stack.slice(0,900));process.exit(1);});
