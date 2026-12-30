// R3740 앞뒤 재기(검사 아님): 분대 곁에 가만히 선 영웅이 25초 동안 받는 피해(영웅은 치지 않는다). node taken.cjs <on|off> <씨앗>
'use strict';const {openGame,hyp}=require('../r1672/real-engine.cjs'),{tame}=require('../r2680/census.cjs');const [,,ON='on',SEED='11']=process.argv,D='__STORYWORLD_MOB_DENSITY_R3740__';
(async()=>{const G=await openGame({seed:+SEED}),{run,step,warp,free,hero}=G;await G.settle();await tame(G);G.h.context.__hk=0;run(`${D}.set({on:${ON==='on'}})`);run('room.engaged=false');await G.go('dist04');await step(2);
 run('window.__d=0;window.__n=0;{const u=hurt;hurt=function(...a){const p=player.hp,r=u.apply(this,a);if(player.hp<p){__d+=(p-player.hp)/maxHP();__n++;}return r;};}');
 const ids=run("[...new Set(room.enemies.filter(e=>e.squadR373&&e.hp>0).map(e=>e.squadR373))].sort()"),pick=[ids[+SEED%ids.length],ids[(+SEED+3)%ids.length]];
 for(const id of pick){const L=run('room.enemies').filter(e=>e.squadR373===id),c={x:L.reduce((s,e)=>s+e.x,0)/L.length,y:L.reduce((s,e)=>s+e.y,0)/L.length};let p=null;for(let k=0;k<32&&!p;k++){const a=(k+(+SEED)*5)*Math.PI/16,q={x:c.x+Math.cos(a)*4.5,y:c.y+Math.sin(a)*4.5};if(free(q.x,q.y,.35)&&run(`clearLine({x:${q.x},y:${q.y}},{x:${c.x},y:${c.y}},room)`))p=q;}if(!p)continue;
  await warp(p.x,p.y);run('__d=0;__n=0');const at={...hero()};await step(25,()=>run(`player.x=${at.x};player.y=${at.y};player.nav=[];player.hp=Math.max(player.hp,maxHP()*.6)`));
  console.log(JSON.stringify({on:ON,seed:+SEED,squad:id,dmg:+run('__d').toFixed(3),hits:run('__n')}));}
 process.exit(0);})().catch(e=>{console.error(e);process.exit(1);});
