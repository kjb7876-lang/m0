// R2680 난이도 앞뒤: 같은 빌드에서 규칙을 끄고 켜서, 무리 곁에 가만히 선 영웅이 25초 동안 받는 피해와 맞은 횟수를 잰다(영웅은 치지 않고 막지 않는다). 검사가 아니라 재는 도구다.
//  쓰기: node difficulty.cjs [지역,지역]   SEED 환경값. 한 줄에 {zone,on,dmg,hits,near}. 난수가 있어 씨앗 넷 이상으로 평균을 볼 것.
'use strict';
const {openGame,hyp}=require('../r1672/real-engine.cjs'),{ordinary,tame}=require('./census.cjs');
(async()=>{const seed=+process.env.SEED||11,zones=(process.argv[2]||'dist00,dist03,dist06,ep1b03,ep1b09,u201,u203,kair07').split(',');
 for(const on of [false,true]){const G=await openGame({seed}),{run,step,warp,free,hero}=G;await G.settle();await tame(G);G.h.context.__hk=0;run(`__STORYWORLD_MOB_RULES_R2680__.set({on:${on}})`);
  run('window.__d=0;window.__n=0;{const u=hurt;hurt=function(...a){const p=player.hp,r=u.apply(this,a);if(player.hp<p){window.__d+=(p-player.hp)/maxHP();window.__n++;}return r;};}');
  for(const z of zones){run('room.engaged=false');await G.go(z);await step(2);const L=run('room.enemies').filter(e=>ordinary(e)&&e.spawnState==='active'),n=e=>L.filter(o=>hyp(o,e)<5).length,c=L.slice().sort((a,b)=>n(b)-n(a)||(a.id<b.id?-1:1))[0];if(!c)continue;
   let p=null;for(let k=0;k<32&&!p;k++){const a=k*Math.PI/16,q={x:c.x+Math.cos(a)*4.5,y:c.y+Math.sin(a)*4.5};if(free(q.x,q.y,.35)&&run(`clearLine({x:${q.x},y:${q.y}},{x:${c.x},y:${c.y}},room)`))p=q;}await warp((p||c).x,(p||c).y);run('window.__d=0;window.__n=0');const at={...hero()};
   await step(25,()=>run(`player.x=${at.x};player.y=${at.y};player.nav=[];player.hp=Math.max(player.hp,maxHP()*.6)`));
   console.log(JSON.stringify({seed,zone:z,on,dmg:+run('window.__d').toFixed(4),hits:run('window.__n'),near:L.filter(e=>e.hp>0&&hyp(e,at)<8).length}));}}
 process.exit(0);})().catch(e=>{console.error(e);process.exit(1);});
