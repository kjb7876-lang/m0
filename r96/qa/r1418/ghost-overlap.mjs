// R1418: 새 2D 보스가 살아 있는 동안 옛 그림(새 자산 경로가 아닌 몸·잔상)이 새 그림과 같은 프레임에 겹치는지. SW_URL ZONE NAME SECS.
import {open} from './common.mjs';const {b,p,A,skip,waitGame,ok}=await open(process.env.SW_URL,process.env.ZONE,process.env.NAME);if(!ok){console.log('no target');process.exit(1);}
await A(()=>{window.__S={frames:0,both:0,ghostOld:0,ex:[]};const PEND={c:null};const NEW=/assets\/r(1377|1390|1391|1392|1394|1395)\//;
 const bd=drawEnemy;drawEnemy=function(e,...a){const C=ctx.commands,n0=C.length;const r=bd.call(this,e,...a);if(e===__T){const prev=PEND.c;PEND.c=C.slice(n0);if(prev){__S.frames++;let nw=0,old=0;
   for(const q of prev){if(!q||q.kind!=='image'||!q.points)continue;const s=String(q.sourcePath||q.image?.src||'');if(/r106fx|vfx|r411|r1359|r108|r976|r190/.test(s))continue;if(NEW.test(s))nw++;else{old++;if(q.r620Ghost)__S.ghostOld++;if(__S.ex.length<4)__S.ex.push(s.slice(-60));}}
   if(nw&&old)__S.both++;}}return r;};});
for(let i=0;i<(+process.env.SECS||10);i++){await waitGame(1);await skip();await A(()=>{player.invincible=1e9;player.hp=maxHP();if(Math.hypot(__T.x-player.x,__T.y-player.y)>4){__T.x=player.x+2;__T.y=player.y+.3;}});}
console.log(JSON.stringify({name:process.env.NAME,...await A(()=>__S)}));await b.close();
