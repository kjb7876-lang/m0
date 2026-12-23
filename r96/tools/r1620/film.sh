#!/bin/bash
# film.sh NAME 구역:camX,camY,zoom,heroX,heroY:이름:초:fps[:시작위상]  — 게임 시간을 한 걸음씩 밀며 JPEG 로 찍고 mp4 로 묶는다
N=$1;shift;IFS=: read id c out sec fps ph <<< "$1";F=/tmp/w/cmd/_film_$RANDOM.mjs;D=/tmp/w/film/$out;rm -rf $D;mkdir -p $D
cat > $F <<J
const {p,go,waitGame}=api,[x,y,z,hx,hy]=[$c];if(await p.evaluate(()=>typeof room==='undefined'||room.id)!=='$id'){await p.evaluate(()=>{window.__cam=null;});await go('$id');}
await p.evaluate(([x,y,z,hx,hy,ph,fps])=>{
 if(!document.getElementById('shot-hide')){const s=document.createElement('style');s.id='shot-hide';s.textContent='body.shot>*:not(#stage):not(script):not(style){visibility:hidden!important}body.shot #stage>*:not(canvas){visibility:hidden!important}';document.head.appendChild(s);}
 if(!window.__shotHook){window.__shotHook=1;const ct=cameraTick;cameraTick=(...a)=>{if(window.__cam){zoom=window.__cam[2];cam.x=window.__cam[0];cam.y=window.__cam[1];}else return ct(...a);};const t0=tick;tick=function(...a){const o=t0.apply(this,a);if(window.__cam&&room){room.enemies.forEach((e,i)=>{e.x=-80-i;e.y=-80;e.speed=0;});if(room.hostileShots)room.hostileShots.length=0;player.hp=player.maxHp||player.hp;}return o;};}
 if(!window.__filmHook){window.__filmHook=1;const t1=tick;tick=function(dt,...a){const m=window.__film;if(!m)return t1.call(this,dt,...a);if(m.n>0){m.n--;return t1.call(this,m.dt,...a);}return t1.call(this,0,...a);};}
 window.__cam=[x,y,z];player.x=hx;player.y=hy;player.invincible=1e9;document.body.classList.add('shot');},[x,y,z,hx,hy,${ph:-14.2},$fps]);
await waitGame(1.2);
await p.evaluate(([ph,fps])=>{time=Math.ceil(time/19)*19+ph;window.__film={n:0,dt:1/(2*fps)};},[${ph:-14.2},$fps]);
const n=Math.round($sec*$fps);for(let i=0;i<n;i++){await p.evaluate(()=>new Promise(r=>{window.__film.n=2;const f=()=>window.__film.n?requestAnimationFrame(f):requestAnimationFrame(()=>r());f();}));await p.screenshot({path:'$D/'+String(i).padStart(3,'0')+'.jpg',type:'jpeg',quality:88});}
await p.evaluate(()=>{window.__film=null;document.body.classList.remove('shot');});return JSON.stringify({n,errs:api.errs.slice(-2)});
J
/tmp/w/run.sh $N $F ${WAIT:-280}; rm -f $F
ffmpeg -v error -y -framerate $fps -i $D/%03d.jpg -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart /tmp/w/film/$out.mp4 && ls -la /tmp/w/film/$out.mp4
