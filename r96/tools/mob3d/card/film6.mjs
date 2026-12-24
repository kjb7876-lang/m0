// 한 화면에 여러 몹: node film6.mjs <new|2d> <지역> <이름1|out1,이름2|out2,…>  → film/<out>-<mode>/ (cmp.py 가 그대로 읽음)
//  서기 네 방향과 공격은 몹마다 영웅을 옆에 두고 차례로, 숨·걷기·피격·쓰러짐은 여섯을 한꺼번에 찍어 나중에 잘라 낸다(crop6.py).
import {chromium,boot,go,skip} from '/home/user/m0/r96/qa/r444/lib.mjs';import fs from 'fs';
const [,,mode,zone,list]=process.argv,L6=list.split(',').map(s=>s.split('|')),tag0=L6[0][1]+'-'+mode,VW=1280,VH=720,t0=Date.now(),L=(...a)=>console.log(((Date.now()-t0)/1000|0)+'s',...a);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),nc=b.newContext.bind(b);b.newContext=async o=>{const c=await nc(o);c.setDefaultNavigationTimeout(240000);return c;};
const {p}=await boot(b,{init:{'storyworld.r1396.mob3d':mode==='2d'?'off':'on','storyworld.r790.npc':'{"on":false}'},vp:{width:VW,height:VH}});await go(p,zone);L('zone');for(let i=0;i<3;i++){await p.waitForTimeout(700);await skip(p);}
const info=await p.evaluate(names=>{window.__Q=1e9;const tb=tick;tick=function(dt,...a){const d=Math.max(1e-7,Math.min(dt,window.__Q));window.__Q-=d;const r=tb.call(this,d,...a);try{window.__ctl?.(d);}catch(e){window.__err=String(e);}return r;};
 const E=names.map(n=>room.enemies.find(e=>e.hp>0&&new RegExp(n).test(e.name)&&!e.r75Tower&&!e.persona));if(E.some(e=>!e))return {miss:names.filter((n,i)=>!E[i]),names:[...new Set(room.enemies.map(e=>e.name))].slice(0,60)};window.__E=E;
 for(const o of room.enemies)if(!E.includes(o))o.spawnState='hidden';
 // 화면에서 가로 세 칸, 세로 두 칸이 되는 바닥 자리(가로 1칸 = (d,-d), 세로 1칸 = (d,d))
 const A=4.6,B=5.4,off=[[-1,-.5],[0,-.5],[1,-.5],[-1,.5],[0,.5],[1,.5]].slice(0,Math.max(E.length,1)).map(([u,v])=>[u*A+v*B,-u*A+v*B]),ok=(x,y)=>{let n=0;for(let a=0;a<8;a++)for(const r of [.7,1.5])if(!blocked(x+Math.cos(a*Math.PI/4)*r,y+Math.sin(a*Math.PI/4)*r,.3))n++;return blocked(x,y,.3)?0:n;};
 let best=null;const px=Math.round(player.x)+.5,py=Math.round(player.y)+.5;for(let dx=-60;dx<=60;dx+=1)for(let dy=-60;dy<=60;dy+=1){const c=[px+dx,py+dy];let s=0;for(const [u,v] of off)s+=ok(c[0]+u,c[1]+v);s-=Math.hypot(dx,dy)*.02;if(!best||s>best.s)best={s,c};}
 window.__C=best.c;window.__P=off.map(([u,v])=>[best.c[0]+u,best.c[1]+v]);E.forEach((e,i)=>{e.spawnState='active';e.hp=e.maxHp=1e8;e.x=e.homeX=window.__P[i][0];e.y=e.homeY=window.__P[i][1];window.__sp=(window.__sp||[]);window.__sp[i]=e.speed;});player.hp=9e8;window.__mode='idle';window.__who=0;window.__hx=1.7;window.__hy=-1.7;
 window.__ctl=d=>{const m=window.__mode,w=window.__who;player.invincible=1e9;cam={x:window.__C[0],y:window.__C[1]};if(m==='walk')window.__k=(window.__k||0)+d*1.2;for(const o of room.enemies)if(!E.includes(o))o.spawnState='hidden';
  E.forEach((e,i)=>{const q=window.__P[i];if(m==='fight'&&i===w){e.speed=window.__sp[i];return;}if(m==='dead')return;e.speed=0;e.cd=9;e.attack=null;e.rangedWindup=0;if(m==='walk'){e.moving=true;e.state='chase';e.r1439Moving=true;e.moveDX=.01;e.moveDY=-.01;e.x=q[0]-.9+window.__k*.707;e.y=q[1]+.9-window.__k*.707;}else{if(e.r1439Moving){e.r1439Moving=false;e.moving=false;e.moveDX=e.moveDY=0;e.state='idle';}e.x=q[0];e.y=q[1];}});
  const q=window.__P[w],c=window.__C,F=m==='fight'?.55:1;if(m==='all'||m==='walk'||m==='dead'){player.x=c[0]+.05;player.y=c[1]+.05;}else{player.x=q[0]+window.__hx*F;player.y=q[1]+window.__hy*F;}};
 return {at:best,n:E.map(e=>e.name+':'+e.ai)};},L6.map(x=>x[0]));
L(JSON.stringify(info));if(!info.n){await b.close();process.exit(2);}
setInterval(()=>p.evaluate(()=>{if(storyScene){for(let i=0;i<160&&storyScene;i++)advanceScene();}if(modal)closePanel(true);}).catch(()=>{}),2500).unref();
const DIR='/tmp/w/film/raw-'+(process.env.QUICK||'')+tag0;fs.rmSync(DIR,{recursive:true,force:true});fs.mkdirSync(DIR,{recursive:true});const meta=[];
const step=async s=>{await p.evaluate(s=>{window.__Q=s;},s);await p.waitForFunction(()=>window.__Q<=1e-5,null,{timeout:240000,polling:15});};
let n=0;const snap=async(tag,who)=>{await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const f=String(n++).padStart(3,'0')+'.jpg';await p.screenshot({path:DIR+'/'+f,type:'jpeg',quality:96});
 meta.push([f,tag,who,...await p.evaluate(()=>{const cv=document.querySelector('canvas'),r=cv.getBoundingClientRect(),at=window.__P.map(q=>{const s=project(q[0],q[1]);return [Math.round(r.left+s.x*r.width/cv.width),Math.round(r.top+s.y*r.height/cv.height)];});return [at,+time.toFixed(3),window.__E.map(e=>{const a=e.attack,g=window.__rg;if(g&&!(a&&!a.storyWorldPose5))return [+(time-g[0]).toFixed(3),g[1]];return [a&&!a.storyWorldPose5?+a.elapsed.toFixed(3):null,a?(a.castWindup150??a.shape154?.windup):null];})];})]);fs.writeFileSync(DIR+'/meta.json',JSON.stringify({out:L6.map(x=>x[1]),mode,meta}));};
const D=1/12,set=o=>p.evaluate(o=>{for(const k in o)window['__'+k]=o[k];},o);
await set({mode:'all'});for(let i=0;i<30;i++){await step(.2);if(mode==='2d'||await p.evaluate(()=>window.__E.every(e=>window.__STORYWORLD_MOB3D_R1410__.inspect().instances.some(q=>q.id===String(e.id)&&q.visible))))if(i>4)break;}
L('kinds',JSON.stringify(await p.evaluate(()=>[window.__E.map(e=>window.__STORYWORLD_MOB3D_R1410__?.kindOf?.(e.id)),window.__err,window.__STORYWORLD_MOB3D_R1410__.inspect().lastError])));
if(process.env.QUICK){await snap('idle',-1);L('quick',await p.evaluate(()=>window.__STORYWORLD_MOB3D_R1410__.inspect().lastError));await b.close();process.exit(0);}
for(let i=0;i<7;i++){await step(D);await snap('idle',-1);}
await set({k:0,mode:'walk'});await step(.3);for(let i=0;i<14;i++){await step(D);await snap('walk',-1);}
for(let w=0;w<L6.length;w++){await set({who:w,mode:'idle',rg:null});
 for(const [t,a,c] of [['idleL',-1.7,1.7],['idleF',1.7,1.7],['idleB',-1.7,-1.7],['idleR',1.7,-1.7]]){await set({hx:a,hy:c});await step(.7);await snap(t,w);}
 await set({hx:1.5,hy:-1.5,mode:'fight'});await p.evaluate(()=>{window.__E[window.__who].cd=0;window.__Q=9;});
 await p.waitForFunction(()=>{const e=window.__E[window.__who],m=!!e.attack&&!e.attack.storyWorldPose5,q=!m&&e.r1210?.mode==='windup',g=!m&&(e.rangedWindup>0||q);if(!m&&!g)return false;if(g)window.__rg=[q?e.r1210.t0:time,q?e.r1210.windup:e.rangedWindup];window.__Q=0;return true;},null,{timeout:120000,polling:10}).catch(()=>L('no attack',w));
 const W0=await p.evaluate(()=>{const e=window.__E[window.__who],a=e.attack,g=window.__rg;return (a&&!a.storyWorldPose5?(a.castWindup150??a.shape154?.windup):g?.[1])||.7;}),N0=Math.min(26,Math.ceil(W0*1.62/.05));for(let i=0;i<N0;i++){await snap('attack',w);await step(D);}L('attack',L6[w][1]);}
await set({mode:'all',rg:null});await step(.7);await p.evaluate(()=>{for(const e of window.__E){hitEnemy(e,5);e.flash=Math.max(e.flash||0,.2);}});for(let i=0;i<6;i++){await step(D*.8);await snap('hit',-1);}
await step(.5);await p.evaluate(()=>{window.__mode='dead';for(const e of window.__E)hitEnemy(e,1e12);});for(let i=0;i<24;i++){await step(D);await snap('death',-1);}
L('done',n,await p.evaluate(()=>[window.__err,window.__STORYWORLD_MOB3D_R1410__.inspect().lastError]));await b.close();
