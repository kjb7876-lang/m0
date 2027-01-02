// R4082 모든 이야기 지역: 가만히 선 14장면 동안 벽 윗테두리를 몇 번 다시 만드나(0~2가 정상). PART=0/3 처럼 나눠 돌린다. 인자 = 지역 이름(없으면 전부)
import fs from 'node:fs';
const E=process.env,[part,of]=(E.PART||'0/1').split('/').map(Number);const {open}=await import('../r1700/lib.mjs?rims');
const S=await open({HERO:'hwando',LS:JSON.stringify({'storyworld.r1043.perf7':JSON.stringify({step:7,held:null}),'storyworld.r2091.split':'on'}),MOB3D:'on'}),{A}=S;
try{await S.boot();let zs=process.argv.slice(2);if(!zs.length)zs=(await A(()=>Object.keys(regionById))).filter((_,i)=>i%of===part);
 for(const z of zs){try{await S.go('story:'+z);const r=await A(async()=>{clearInterval(window.__hold);const V=__vt,T=__STORYWORLD_PHASE1__.controller.state.three,R=__STORYWORLD_SPATIAL_R90__;guide=false;auto=false;const hold=()=>{player.hp=maxHP();player.invincible=1e9;room.enemies.length=0;};
   for(let i=0;i<12;i++){hold();await V.step(1000/30);await V.settle(8000,1);}
   const b0=R.inspect().stats.wallBuilds;let last=(T.r90WallList||[]).slice();const names={};
   for(let i=0;i<14;i++){hold();await V.step(1000/30);await V.settle(8000,1);const now=T.r90WallList||[];for(const m of [...now.filter(m=>!last.includes(m)),...last.filter(m=>!now.includes(m))])names[m.name]=(names[m.name]||0)+1;last=now.slice();}
   return{zone:room.id,builds:R.inspect().stats.wallBuilds-b0,walls:last.length,mode:room.exploration?.r98Scene?.mode||'',roof:!!__STORYWORLD_STORY_SET_R1740__.roofs[room.id],names:Object.entries(names).filter(q=>q[1]>1)};});
  console.log(JSON.stringify(r));}catch(e){console.log(JSON.stringify({zone:z,fail:String(e).slice(0,160)}));}}
}finally{await S.b.close();}
