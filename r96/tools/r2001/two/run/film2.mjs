// 한 지역의 여러 몹을 한 번에 찍는다: node film2.mjs <2d|new> <zone> "<정규식>=<앞말>;<정규식>=<앞말>" [접미어]
import {chromium,boot,go} from '/home/user/m0/r96/qa/r444/lib.mjs';import fs from 'fs';
const [,,mode,zone,list,suf=mode]=process.argv;const VW=1280,K=VW/960;const QUICK=process.env.QUICK==='1';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const t0=Date.now(),L=(...a)=>console.log(((Date.now()-t0)/1000|0)+'s',...a);
const {p}=await boot(b,{init:{'storyworld.r1396.mob3d':mode==='2d'?'off':'on','storyworld.r790.npc':'{"on":false}'},vp:{width:VW,height:VW*9/16}});await go(p,zone);L('zone');await p.waitForTimeout(1500);
await p.evaluate(v=>{window.__OX=v;window.__S=1;window.__Q=1e9;const tb=tick;tick=function(dt,...a){const d=Math.max(1e-7,Math.min(dt,window.__Q));window.__Q-=d;const r=tb.call(this,d,...a);try{window.__ctl?.(d);}catch(e){window.__err=String(e);}return r;};},[+(process.env.OX||0),+(process.env.OY||0)]);
for(const it of list.split(';')){const [nameRe,out0]=it.split('='),out=out0+'-'+suf;
const info=await p.evaluate(src=>{const re=new RegExp(src);window.__err='';window.__Q=1e9;window.__F=undefined;window.__rg=null;window.__k=0;window.__sp=undefined;
 const e=room.enemies.find(e=>e.hp>0&&re.test(e.name)&&!e.r75Tower&&!e.persona&&!/우두머리|중간보스/.test(e.name))||room.enemies.find(e=>e.hp>0&&re.test(e.name)&&!e.r75Tower);if(!e)return {names:[...new Set(room.enemies.map(e=>e.name))]};window.__E=e;for(const o of room.enemies)if(o!==e)o.spawnState='hidden';e.spawnState='active';
 if(!window.__P){const free=(x,y)=>{for(let a=0;a<16;a++)for(const r of [.8,1.6,2.4,3.2])if(blocked(x+Math.cos(a*Math.PI/8)*r,y+Math.sin(a*Math.PI/8)*r,.3))return false;return !blocked(x,y,.3);};const sx=Math.round(player.x)+.5+window.__OX[0],sy=Math.round(player.y)+.5+window.__OX[1];let at=null;
 for(let R=0;R<=16&&!at;R++)for(let dx=-R;dx<=R&&!at;dx++)for(let dy=-R;dy<=R&&!at;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))===R&&free(sx+dx,sy+dy))at=[sx+dx,sy+dy];}window.__P=at||[e.x,e.y];}
 const at=window.__P;e.x=e.homeX=at[0];e.y=e.homeY=at[1];player.hp=9e8;player.invincible=1e9;window.__mode='idle';e.hp=e.maxHp=1e8;
 window.__ctl=d=>{const e=window.__E,q=window.__P,m=window.__mode;for(const o of room.enemies)if(o!==e)o.spawnState='hidden';player.invincible=1e9;cam={x:q[0],y:q[1]};window.__sp??=e.speed;e.speed=m==='fight'?window.__sp:0;if(m==='idle'){e.x=q[0];e.y=q[1];e.cd=9;e.attack=null;player.x=q[0]+window.__hx;player.y=q[1]+window.__hy;}else if(m==='fight'){const F=window.__F||.55;player.x=q[0]+window.__hx*F;player.y=q[1]+window.__hy*F;}else if(m==='walk'){window.__k=(window.__k||0)+d*1.2;e.moving=true;e.cd=9;e.attack=null;e.x=q[0]-1.2+window.__k*.707;e.y=q[1]+1.2-window.__k*.707;player.x=q[0]+7;player.y=q[1]-7;}};window.__hx=1.7;window.__hy=-1.7;
 return {name:e.name,id:e.id,ai:e.ai,src:e.profile?.frames?.idle?.path,at,W:e.combatProfile?.attackShape?.windup};},nameRe);
L(JSON.stringify(info));if(!info.id)continue;
const step=async s=>{await p.evaluate(s=>{window.__Q=s;},s);await p.waitForFunction(()=>window.__Q<=1e-5,null,{timeout:180000,polling:20});};
const wait=async s=>{await p.evaluate(()=>{window.__Q=1e9;});const a=await p.evaluate(()=>time);await p.waitForFunction(([a,s])=>time-a>=s,[a,s],{timeout:180000});};
await wait(2.2);L('kinds',JSON.stringify(await p.evaluate(()=>{const e=window.__E,o={};for(const k of Object.keys(window))if(/^__STORYWORLD_MOB3D_/.test(k)){const v=window[k]?.kindOf?.(e.id);if(v)o[k.slice(19)]=v;}return [o,window.__err];})));
const clip=async()=>{const c=await p.evaluate(()=>{const q=project(window.__P[0],window.__P[1]),cv=document.querySelector('canvas'),r=cv.getBoundingClientRect();return [r.left+q.x*r.width/cv.width,r.top+q.y*r.height/cv.height];});return {x:Math.round(Math.max(0,Math.min(VW-400*K,c[0]-200*K))),y:Math.round(Math.max(0,Math.min(VW*9/16-320*K,c[1]-215*K))),width:Math.round(400*K),height:Math.round(320*K)};};
const DIR='/tmp/w/film/'+out;fs.mkdirSync(DIR,{recursive:true});for(const f of fs.readdirSync(DIR))fs.unlinkSync(DIR+'/'+f);const meta=[];
const paint=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
let n=0;const snap=async tag=>{await paint();const f=String(n++).padStart(3,'0')+'.png';await p.screenshot({path:DIR+'/'+f,clip:await clip()});meta.push([f,tag,await p.evaluate(()=>{const e=window.__E,a=e.attack;const g=window.__rg;if(g&&!(a&&!a.storyWorldPose5))return [+time.toFixed(3),+(time-g[0]).toFixed(3),g[1]];return [+time.toFixed(3),a&&!a.storyWorldPose5?+a.elapsed.toFixed(3):null,a?(a.castWindup150??a.shape154?.windup):null];})]);fs.writeFileSync(DIR+'/meta.json',JSON.stringify(meta));};
const D=1/12,look=(a,b)=>p.evaluate(([a,b])=>{window.__hx=a;window.__hy=b;},[a,b]);
for(const [t,a,b] of [['idleL',-1.7,1.7],['idleF',1.7,1.7],['idleB',-1.7,-1.7],['idleR',1.7,-1.7]]){await look(a,b);await step(.8);await snap(t);}
if(!QUICK)for(let i=0;i<7;i++){await step(D);await snap('idle');}
await p.evaluate(()=>{window.__k=0;window.__mode='walk';});await step(.3);for(let i=0;i<(QUICK?4:14);i++){await step(D);await snap('walk');}
const RG=info.ai==='ranged'||/rang|shoot/.test(String(info.ai));await p.evaluate(F=>{window.__hx=1.5;window.__hy=-1.5;window.__mode='idle';window.__F=F;},+(process.env.F||(RG?1.4:.55)));await step(.5);
await p.evaluate(()=>{window.__mode='fight';window.__E.cd=0;window.__Q=9;});await p.waitForFunction(()=>{const e=window.__E,m=!!e.attack&&!e.attack.storyWorldPose5,q=!m&&e.r1210?.mode==='windup',g=!m&&(e.rangedWindup>0||q);if(!m&&!g)return false;if(g)window.__rg=[q?e.r1210.t0:time,q?e.r1210.windup:e.rangedWindup];window.__Q=0;return true;},null,{timeout:120000,polling:10}).catch(()=>L('no attack'));
for(let i=0;i<17;i++){await snap('attack');await step(D);}
await p.evaluate(()=>{window.__mode='idle';});await step(.7);await p.evaluate(()=>{const e=window.__E;window.__rg=null;hitEnemy(e,5);e.flash=Math.max(e.flash||0,.2);});for(let i=0;i<(QUICK?2:6);i++){await step(D*.8);await snap('hit');}
await step(.5);await p.evaluate(()=>{window.__mode='';hitEnemy(window.__E,1e12);});for(let i=0;i<26;i++){await step(D);await snap('death');}
L('done',out,n,await p.evaluate(()=>window.__err||''));}
await b.close();
