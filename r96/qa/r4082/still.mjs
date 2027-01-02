// R4082 나눠 그리기를 켠 채 가만히 서서 잇단 장면을 찍는다: 벽 윗선이 장면마다 깜박이나, 옛 판과 새 판의 화면이 같은가. SW_URL= OUT=폴더 TAG= 
import fs from 'node:fs';const E=process.env,OUT=E.OUT||'/tmp/r4082-still';fs.mkdirSync(OUT,{recursive:true});const {open}=await import('../r1700/lib.mjs?still');
const S=await open({HERO:'hwando',LS:JSON.stringify({'storyworld.r1043.perf7':JSON.stringify({step:7,held:null}),'storyworld.r2091.split':'on'}),MOB3D:'on'}),{A}=S,p=S.p||S.page;
try{await S.boot();for(const scn of process.argv.slice(2)){await S.go(scn);await A(async()=>{clearInterval(window.__hold);guide=false;auto=false;settings.reducedMotion=true;const V=__vt;const hold=()=>{player.hp=maxHP();player.invincible=1e9;room.enemies.length=0;};
  // 벽 띠가 화면에 들도록 맵 가장자리 쪽 바닥 칸으로
  const B=room.exploration.bounds,c=(room.exploration.floorCells||[]).map(q=>typeof q==='string'?q.split(/[:,]/).map(Number):Array.isArray(q)?q:[q.x,q.y]).sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]))[3];if(c){player.x=c[0]+.5;player.y=c[1]+.5;cam.x=player.x;cam.y=player.y;}
  for(let i=0;i<24;i++){hold();await V.step(1000/30);await V.settle(8000,1);}});
 const b0=await A(()=>__STORYWORLD_SPATIAL_R90__.inspect().stats.wallBuilds);
 for(let i=0;i<4;i++){await A(async()=>{const V=__vt;player.hp=maxHP();room.enemies.length=0;await V.step(.001);await V.settle(8000,1);});await S.shot(`${OUT}/${E.TAG}-${scn.replace(/\W+/g,'-')}-${i}.png`);}
 console.log(E.TAG,scn,'네 장면 동안 다시 만듦',await A(b=>__STORYWORLD_SPATIAL_R90__.inspect().stats.wallBuilds-b,b0),JSON.stringify(await A(()=>__STORYWORLD_SPLIT_DRAW_R2091__.inspect().mode)));}
}finally{await S.b.close();}
