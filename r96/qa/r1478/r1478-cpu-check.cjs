// R1478 CPU 검사: 몹·보스 갈팡질팡 없애기(combat-flow-r425.js 걷기 규칙) + 보스 몸짓 다듬기(boss-motion-r620.js).
//  가짜 전역으로 실제 스크립트를 돌린다 — 브라우저·GPU·실기기·자연 플레이 아님(실제 엔진 측정은 docs/enemy-steady-walk-r1478.md).
'use strict';const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..','..'),C=f=>fs.readFileSync(path.join(R,'client-source',f),'utf8'),RT=path.join(R,'runtime-text');
const checks=[];const ok=(n,p,d)=>checks.push({name:n,pass:!!p,detail:d});
const FILES=['combat-flow-r425.js','boss-motion-r620.js','bulmyeongwi-r760.js'];
ok('runtime copies match client-source',FILES.every(f=>fs.readFileSync(path.join(RT,f),'utf8')===C(f)));
ok('pages.yml runs this check',fs.readFileSync(path.join(R,'..','.github','workflows','pages.yml'),'utf8').includes('r96/qa/r1478/r1478-cpu-check.cjs'));
ok('doc exists and names the off switches',(()=>{try{const d=fs.readFileSync(path.join(R,'..','docs','enemy-steady-walk-r1478.md'),'utf8');return d.includes('twoLeg')&&d.includes('"nat":false')&&d.includes('"queue":false')&&d.includes('"calm":false')&&d.includes('"anchor":false')&&d.includes('"steady":false')&&!d.includes('(측정 중)');}catch(_){return false;}})());
const flow=C('combat-flow-r425.js'),bm=C('boss-motion-r620.js');
{const pl=C('play-r115.js');ok('R115 spacing leaves anchored (waiting) mobs in place: play-r115 R115-play-3 asks combat-flow anchored() and moves only the other mob',/const REV='R115-play-3'/.test(pl)&&/F\.anchored\(e\)/.test(pl)&&/if\(fa&&fb\)continue/.test(pl)&&/if\(!fa&&!blockedAt\(a\.x/.test(pl)&&/if\(!fb&&!blockedAt\(b\.x/.test(pl));
 ok('play-r115 runtime copy matches client-source',fs.readFileSync(path.join(RT,'play-r115.js'),'utf8')===pl);}
ok('no gameplay writes added: combat-flow has no damage/cooldown/save writes, boss-motion writes no enemy state',!/attackCD\s*=|\.damage\s*=|saveGame|localStorage\.setItem\((?!KEY)/.test(flow)&&!/\be\.(x|y|hp|cd|attack|rangedWindup|hitTimer|direction|rest)\s*[-+*]?=(?!=)/.test(bm));

// ───────── A. 걷기 규칙(combat-flow-r425) ─────────
class Rec{constructor(){this.commands=[];this.m=[1,0,0,1,0,0];this.st=[];this.owner={id:'scene',kind:'scene'};}
 save(){this.st.push(this.m.slice());}restore(){this.m=this.st.pop();}
 translate(x,y){const m=this.m;m[4]+=m[0]*x+m[2]*y;m[5]+=m[1]*x+m[3]*y;}scale(x,y){const m=this.m;m[0]*=x;m[1]*=x;m[2]*=y;m[3]*=y;}
 pt(x,y){const m=this.m;return [m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];}scope(o,fn){const p=this.owner;this.owner=o;try{return fn();}finally{this.owner=p;}}}
const IMG={naturalWidth:200,naturalHeight:300};
const fakeCanvas=()=>({width:48,height:48,getContext:()=>({clearRect(){},drawImage(){},getImageData(){const d=new Uint8ClampedArray(48*48*4);for(let y=10;y<=40;y++)for(let x=0;x<48;x++)d[(y*48+x)*4+3]=255;return{data:d};}})});
const TABLE={'mobs/x-mob.webp':'x','mobs/p-mob.webp':'plus'};
// 가짜 엔진: tick = tickEnemies(적 AI 걸음: moveAI3 로 목표를 향해 곧게) → 그 뒤 밀어내기(separate3 흉내). 엔진처럼 스크립트보다 먼저 있다.
function flowEnv(store={}){const env={fetch:()=>Promise.resolve({ok:true,json:()=>({classes:TABLE})}),console,Math,JSON,Number,String,Array,Object,Set,Map,WeakMap,WeakSet,Promise,Error,Uint8ClampedArray,isFinite,
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;}},document:{createElement:()=>fakeCanvas(),getElementById:()=>null},requestAnimationFrame:()=>0,
 time:1,ctx:new Rec(),room:{id:'test-room',enemies:[]},player:{x:99,y:99,hero:'lauren',hp:10,attackAnim:0},VFX:{},settings:{}};
 env.window=env;env.actorHeight=()=>54;env.project=(x,y)=>({x:640+x*32,y:360+y*16});env.moveActor=(a,dx,dy)=>{a.x+=dx;a.y+=dy;};
 env.facing=(x,y)=>{const sx=x-y,sy=(x+y)*.5;return Math.abs(sx)>Math.abs(sy)*1.35?(sx>0?'right':'left'):sy>0?'front':'back';};
 env.drawEnemy=function(e){const Rr=env.ctx,q=env.project(e.x,e.y),bh=54*1.4/(31/48),bw=bh*2/3;Rr.scope({id:'enemy:'+e.id,kind:'enemy'},()=>{Rr.commands.push({kind:'image',owner:{...Rr.owner},image:IMG,sourceRect:[0,0,200,300],sourcePath:e.art,points:[Rr.pt(q.x-bw/2,q.y-bh*.95),Rr.pt(q.x+bw/2,q.y-bh*.95),Rr.pt(q.x+bw/2,q.y+bh*.05),Rr.pt(q.x-bw/2,q.y+bh*.05)]});});};
 env.moveAI3=(e,goal,dt)=>{const dx=goal.x-e.x,dy=goal.y-e.y,d=Math.hypot(dx,dy);if(d<.1){e.moving=false;return;}const st=Math.min(d,(e.speed||2)*dt);env.moveActor(e,dx/d*st,dy/d*st);e.moving=true;};
 env.tickEnemies=dt=>{for(const e of env.room.enemies){if(e.goal)env.moveAI3(e,e.goal,dt);else if(e.drift){e.x+=e.drift[0]*dt;e.y+=e.drift[1]*dt;}}};/* drift = 목적지를 모르는 걸음(맴돌기 흉내) */
 env.tick=dt=>{env.tickEnemies(dt);for(const e of env.room.enemies)if(e.push){e.x+=e.push[0];e.y+=e.push[1];}};
 env.hitEnemy=()=>{};env.drawHero=()=>{};env.drawEffect=()=>{};
 vm.createContext(env);vm.runInContext(flow,env);return env;}
const mk=(id,art,o={})=>({id,name:'시험 몹',art,x:0,y:0,hp:10,maxHp:10,k:1.4,speed:2,spawnState:'active',combatProfile:{attackShape:{range:1.45}},...o});
const wAng=(dx,dy)=>((Math.atan2(dy,dx)*180/Math.PI)%360+360)%360;
const dA=(a,b)=>{const d=Math.abs(((a-b)%360+360)%360);return d>180?360-d:d;};
async function prime(env,list){env.room.enemies=list;for(const e of list){env.ctx.commands.length=0;env.drawEnemy(e);}env.tick(1/60);for(let i=0;i<4;i++)await new Promise(r=>setImmediate(r));for(const e of list){env.ctx.commands.length=0;env.drawEnemy(e);}}
// 걸음을 따라가며 방향(칸 각도, 5° 반올림)·꺾은 횟수·걸린 시간을 잰다
function follow(env,e,secs,stop){const dirs=[];let turns=0,last=null,frames=0,len=0;for(let i=0;i<secs*60;i++){const px=e.x,py=e.y;env.time+=1/60;env.tick(1/60);const sx=e.x-px-(e.push?e.push[0]:0),sy=e.y-py-(e.push?e.push[1]:0),st=Math.hypot(sx,sy);frames++;
  if(st>1e-5){len+=st;const a=Math.round(wAng(sx,sy)/5)*5%360;if(last!==null&&dA(a,last)>20)turns++;if(a!==last){dirs.push(a);last=a;}}if(stop&&stop())break;}return {dirs,turns,secs:+(frames/60).toFixed(3),len:+len.toFixed(3)};}

(async()=>{
 {// A1 목적지를 아는 걸음: 허용 방향 둘 사이로 갈 때 한 번만 꺾는다(예전: 0.35~0.7초마다 번갈아). 도착 시간은 곧게 갈 때와 같게 맞춘다.
  const env=flowEnv(),F=env.__STORYWORLD_COMBAT_FLOW_R425__,e=mk('a1','assets/mobs/x-mob.webp');await prime(env,[e]);e.x=0;e.y=0;e.goal={x:6,y:2.5};
  ok('revision R425-flow-12, twoLeg on by default, ownStep API',F.revision==='R425-flow-12'&&F.inspect().prefs.twoLeg===true&&typeof F.ownStep==='function',F.inspect().prefs);
  ok('art class read (x)',F.gazeOf(e)==='x',F.gazeOf(e));
  const w=follow(env,e,8,()=>Math.hypot(e.goal.x-e.x,e.goal.y-e.y)<.1),straight=6.5/2;
  ok('two-leg route (x class): walks tile-edge direction 0° then 90°, exactly one turn, arrives (last ≤0.12-cell step is the engine\'s own)',w.dirs.slice(0,2).join()==='0,90'&&w.dirs.length<=3&&w.turns===1&&Math.hypot(e.goal.x-e.x,e.goal.y-e.y)<.12,w);
  ok('two-leg route: arrival time within 6% of the straight walk (leg length compensation)',w.secs<=straight*1.06&&w.secs>=straight*.94,{secs:w.secs,straight});
  // 같은 길을 예전 방식(끄기)으로: 여러 번 꺾는다
  const env0=flowEnv({'storyworld.r425.flow':'{"twoLeg":false}'}),F0=env0.__STORYWORLD_COMBAT_FLOW_R425__,e0=mk('a1o','assets/mobs/x-mob.webp');await prime(env0,[e0]);e0.x=0;e0.y=0;e0.goal={x:6,y:2.5};
  const w0=follow(env0,e0,8,()=>Math.hypot(e0.goal.x-e0.x,e0.goal.y-e0.y)<.1);
  ok('off switch {"twoLeg":false}: old zig-zag is back (≥3 turns on the same route), ownStep null',w0.turns>=3&&F0.ownStep(e0)===null&&F0.inspect().prefs.twoLeg===false,w0);}
 {// A2 plus 부류(화면 가로·세로)·both(8방향)도 한 번만 꺾는다
  const env=flowEnv(),F=env.__STORYWORLD_COMBAT_FLOW_R425__,p=mk('a2p','assets/mobs/p-mob.webp'),b=mk('a2b','assets/mobs/unknown.webp');await prime(env,[p,b]);
  p.x=0;p.y=0;p.goal={x:5,y:1};b.x=20;b.y=0;b.goal={x:25,y:1};
  env.room.enemies=[p];const wp=follow(env,p,8,()=>Math.hypot(p.goal.x-p.x,p.goal.y-p.y)<.1);
  env.room.enemies=[b];const wb=follow(env,b,8,()=>Math.hypot(b.goal.x-b.x,b.goal.y-b.y)<.1);
  ok('plus class: legs on 45°/315° (screen horizontal/vertical), one turn',F.gazeOf(p)==='plus'&&wp.turns===1&&wp.dirs.every(a=>a===45||a===315)&&Math.hypot(p.goal.x-p.x,p.goal.y-p.y)<.12,wp);
  ok('unknown art (both, 8 directions): legs on 0°/45°, one turn',F.gazeOf(b)==='both'&&wb.turns===1&&wb.dirs.every(a=>a===0||a===45)&&Math.hypot(b.goal.x-b.x,b.goal.y-b.y)<.12,wb);}
 {// A3 밀어내기는 걸음이 아니다: 서 있는 몹이 밀리면 그대로 밀리고(예전: 허용 방향 걸음으로 바뀜), 걷는 몹은 제 걸음만 맞춰지고 밀림은 그대로 더해진다
  const env=flowEnv(),F=env.__STORYWORLD_COMBAT_FLOW_R425__,s=mk('a3s','assets/mobs/x-mob.webp'),w=mk('a3w','assets/mobs/x-mob.webp');await prime(env,[s,w]);
  s.x=0;s.y=0;s.push=[.03,.012];env.room.enemies=[s];env.time+=1/60;env.tick(1/60);
  ok('pushed while standing: displacement is exactly the push (not re-aimed)',Math.abs(s.x-.03)<1e-9&&Math.abs(s.y-.012)<1e-9,[s.x,s.y]);
  ok('ownStep: a push is not an own step (speed 0)',F.ownStep(s)&&F.ownStep(s).sp===0,F.ownStep(s));
  w.x=0;w.y=0;w.goal={x:6,y:2.5};w.push=[0,.02];env.room.enemies=[w];const px=w.x,py=w.y;env.time+=1/60;env.tick(1/60);const ox=w.x-px,oy=w.y-py-.02;
  ok('pushed while walking: own step steered to an allowed direction, push added untouched',Math.abs(oy)<1e-6&&ox>0&&Math.abs(w.y-py-.02)<1e-6,[ox,oy]);
  ok('ownStep: walking speed reported (≈2 칸/초)',Math.abs(F.ownStep(w).sp-2)<.05,F.ownStep(w));
  const env0=flowEnv({'storyworld.r425.flow':'{"twoLeg":false}'}),s0=mk('a3o','assets/mobs/x-mob.webp');await prime(env0,[s0]);s0.x=0;s0.y=0;s0.push=[.03,.012];env0.room.enemies=[s0];env0.time+=1/60;env0.tick(1/60);
  ok('off switch: old behaviour re-aims a push into an allowed direction (the measured cause of in-place shaking)',Math.abs(s0.y)<1e-6&&s0.x>.03,[s0.x,s0.y]);}
 {// A4 영웅에게 다가올 때: 3.2칸 안이고 옆 다리가 공격 거리 이하면 먼저 옆으로 서서 줄에 올라선 뒤 줄 따라 온다 — 한 번 꺾음
  const env=flowEnv(),e=mk('a4','assets/mobs/x-mob.webp');await prime(env,[e]);e.x=0;e.y=0;env.player.x=2.4;env.player.y=1.2;e.goal=env.player;
  const w=follow(env,e,6,()=>Math.hypot(env.player.x-e.x,env.player.y-e.y)<.1);
  ok('approach inside 3.2 cells: side leg first (90°), then along the hero line (0°), one turn',w.dirs.join()==='90,0'&&w.turns===1,w);
  // 멀리서 올 때는 긴 다리부터
  const e2=mk('a4b','assets/mobs/x-mob.webp');await prime(env,[e2]);e2.x=-6;e2.y=-1;e2.goal=env.player;env.room.enemies=[e2];const w2=follow(env,e2,3);
  ok('approach from afar: long leg first (0°)',w2.dirs[0]===0,w2);}
 {// A5 목적지를 모르는 걸음(맴돌기 등): 길에서 0.45칸 벗어나야 꺾는다 → 같은 걸음에서 꺾는 횟수가 예전의 절반 이하
  const run=async store=>{const env=flowEnv(store),e=mk('a5','assets/mobs/x-mob.webp');await prime(env,[e]);e.x=0;e.y=0;const a=22.5*Math.PI/180;e.drift=[Math.cos(a)*.65,Math.sin(a)*.65];/* 맴돌기 빠르기(1.04칸/초 몹의 0.62배) */return {w:follow(env,e,12),e};};
  const n=await run({}),o=await run({'storyworld.r425.flow':'{"twoLeg":false}'});
  ok('unknown-destination walk: far fewer turns than before, still on allowed directions, same heading',n.w.turns>=1&&n.w.turns*2<=o.w.turns&&n.w.dirs.every(a=>a===0||a===90)&&dA(wAng(n.e.x,n.e.y),22.5)<8,{now:n.w.turns,old:o.w.turns,dirs:n.w.dirs,net:wAng(n.e.x,n.e.y)});}
 {// A6 움직이는 목표(달아나는 영웅): 한 방향을 길게 유지 — 6초 동안 꺾는 횟수가 예전보다 적다
  const run=async store=>{const env=flowEnv(store),e=mk('a6','assets/mobs/x-mob.webp',{speed:1.04});await prime(env,[e]);e.x=0;e.y=0;env.player.x=5;env.player.y=2;e.goal=env.player;let t=0;
   const w=follow(env,e,6,()=>{t+=1/60;env.player.x=5+Math.cos(t*.9)*1.5;env.player.y=2+Math.sin(t*.9)*1.5;return false;});return w;};
  const n=await run({}),o=await run({'storyworld.r425.flow':'{"twoLeg":false}'});
  ok('circling hero: fewer turns than before',n.turns<o.turns,{now:n.turns,old:o.turns});}
 {// A7 제외·안전: 죽은 적·숨은 적은 건드리지 않고, 순간 이동(한 틱 0.25칸 초과)은 걸음으로 보지 않는다. 오류 0.
  const env=flowEnv(),F=env.__STORYWORLD_COMBAT_FLOW_R425__,e=mk('a7','assets/mobs/x-mob.webp');await prime(env,[e]);e.x=0;e.y=0;e.goal=null;e.drift=[40,17];/* 한 틱 0.72칸 */
  env.room.enemies=[e];env.time+=1/60;env.tick(1/60);ok('warp-sized step left alone',Math.abs(e.x-40/60)<1e-9&&Math.abs(e.y-17/60)<1e-9&&F.ownStep(e).sp===0,[e.x,e.y]);
  const h=mk('a7h','assets/mobs/x-mob.webp',{spawnState:'hidden'});h.drift=[1.2,.5];env.room.enemies=[h];env.time+=1/60;env.tick(1/60);ok('hidden enemy untouched',Math.abs(h.x-1.2/60)<1e-9&&Math.abs(h.y-.5/60)<1e-9);
  ok('no script errors in the walking checks',F.inspect().stats.errors===0,F.inspect().lastError);}

 {// A8 줄 서기: 영웅 곁에 선 앞 몹과의 간격(몸 반지름 합 + 0.42칸) 안으로 걸어 들어가지 않고 서서 기다린다. 앞이 비면 다시 걷는다.
  const setup=async store=>{const env=flowEnv(store),F=env.__STORYWORLD_COMBAT_FLOW_R425__,front=mk('q-front','assets/mobs/x-mob.webp'),back=mk('q-back','assets/mobs/x-mob.webp');await prime(env,[front,back]);
   env.player.x=5;env.player.y=0;front.x=4;front.y=0;front.goal=null;back.x=0;back.y=0;back.goal=env.player;env.room.enemies=[front,back];return {env,F,front,back};};
  const step=(env,n)=>{for(let i=0;i<n;i++){env.time+=1/60;env.tick(1/60);}};
  const {env,F,front,back}=await setup({});let minGap=9;for(let i=0;i<240;i++){step(env,1);minGap=Math.min(minGap,Math.hypot(front.x-back.x,front.y-back.y));}
  ok('queue on by default (prefs.queue, prefs.calm)',F.inspect().prefs.queue===true&&F.inspect().prefs.calm===true,F.inspect().prefs);
  ok('queue: stops short of the front mob (gap never under 1.0 cell = radii .32+.32 + spacing .42 − .06)',minGap>=1.0&&minGap<=1.1&&back.moving===false&&back.state!=='move',{minGap,x:back.x,moving:back.moving,state:back.state});
  const hx=back.x,hy=back.y;let drift=0;for(let i=0;i<120;i++){step(env,1);drift=Math.max(drift,Math.hypot(back.x-hx,back.y-hy));}
  ok('queue: while waiting it stands exactly still (no creeping, no shaking) and faces the hero',drift<1e-9&&back.direction==='right'&&F.ownStep(back).sp===0&&(F.inspect().stats.queueHolds||0)>=1,{drift,dir:back.direction,stats:F.inspect().stats.queueHolds});
  ok('anchored API: the waiting mob is anchored (R115 spacing will not slide it back), the standing front mob is not',F.anchored(back)===true&&F.anchored(front)===false,{back:F.anchored(back),front:F.anchored(front)});
  {front.cd=9;/* 앞 몹이 싸우는 중 → 6초 밀고 들어가기 없이 계속 기다리는 줄 */const sx=back.x,sy=back.y;back.push=[-.012,.004];let pd=0;for(let i=0;i<60;i++){step(env,1);pd=Math.max(pd,Math.hypot(back.x-sx,back.y-sy));}back.push=null;
   ok('anchor: a waiting mob nudged backwards by another push every tick stays where it stood (no slide back, no walk back in)',pd<1e-9&&(F.inspect().stats.anchorHolds||0)>=60&&F.inspect().prefs.anchor===true,{pd,holds:F.inspect().stats.anchorHolds});
   back.hitTimer=.14;back.push=[-.04,0];let hd=0;for(let i=0;i<12;i++){step(env,1);hd=Math.max(hd,Math.hypot(back.x-sx,back.y-sy));if(i===8)back.hitTimer=0;}back.push=null;
   const kx=back.x,ky=back.y;let kd=0;for(let i=0;i<90;i++){step(env,1);kd=Math.max(kd,Math.hypot(back.x-kx,back.y-ky));}
   ok('anchor: a hit mob still recoils (knock-back shows) but at most 0.18 cell from where it stood, then stands there (no walking back in)',hd>=.15&&hd<=.181&&kd<1e-9&&(F.inspect().stats.anchorKnock||0)>=1,{hd,kd,knock:F.inspect().stats.anchorKnock});front.cd=0;step(env,40);}
  {const a0=await setup({'storyworld.r425.flow':'{"anchor":false}'});step(a0.env,240);const sx=a0.back.x;a0.back.push=[-.012,0];let pd=0;for(let i=0;i<30;i++){step(a0.env,1);pd=Math.max(pd,Math.abs(a0.back.x-sx));}
   ok('off switch {"anchor":false}: the waiting mob is pushed back as before and nothing is anchored',pd>.05&&a0.F.anchored(a0.back)===false&&!(a0.F.inspect().stats.anchorHolds>0),pd);}
  front.hp=0;step(env,150);
  ok('queue: walks on once the way is clear and reaches the hero',Math.hypot(env.player.x-back.x,env.player.y-back.y)<.12,[back.x,back.y]);
  ok('anchored API: a mob that walks on is no longer anchored',F.anchored(back)===false);
  // 끄기: 예전처럼 그대로 걸어 들어간다
  const o=await setup({'storyworld.r425.flow':'{"queue":false}'});let oGap=9;for(let i=0;i<240;i++){step(o.env,1);oGap=Math.min(oGap,Math.hypot(o.front.x-o.back.x,o.front.y-o.back.y));}
  ok('off switch {"queue":false}: walks into the front mob as before',oGap<.5&&o.F.inspect().prefs.queue===false,oGap);
  ok('off switch {"queue":false}: nothing is anchored (R115 spacing as before)',o.F.anchored(o.back)===false&&o.F.anchored(o.front)===false);
  // 오래 막히면(6초) 잠깐 예전처럼 밀고 들어간다 → 쫓다가 굳지 않는다
  const l=await setup({});step(l.env,60*11);
  ok('queue: after 6 s blocked it pushes in the old way (never stuck for good)',Math.hypot(l.env.player.x-l.back.x,l.env.player.y-l.back.y)<.12&&(l.F.inspect().stats.queuePush||0)>=1,{x:l.back.x,push:l.F.inspect().stats.queuePush});
  // R425-flow-10: 앞 몹이 싸우는 중(쿨다운)이면 6초가 지나도 밀고 들어가지 않는다 → 밀고 들어갔다 되밀려 나오며 그리던 작은 고리가 없다
  const lv=await setup({'storyworld.r425.flow':'{"fan":false}'});lv.front.cd=9;step(lv.env,60*5);const lhx=lv.back.x,lhy=lv.back.y;let lvGap=9,lvMove=0;for(let i=0;i<60*8;i++){step(lv.env,1);lvGap=Math.min(lvGap,Math.hypot(lv.front.x-lv.back.x,lv.front.y-lv.back.y));lvMove=Math.max(lvMove,Math.hypot(lv.back.x-lhx,lv.back.y-lhy));}
  ok('queue: behind a mob that is fighting (cooldown) it keeps waiting past 6 s — no push-in, no drift',lvGap>=1.0&&lvMove<1e-9&&!(lv.F.inspect().stats.queuePush>0)&&(lv.F.inspect().stats.queueWait||0)>=1,{lvGap,lvMove,push:lv.F.inspect().stats.queuePush,wait:lv.F.inspect().stats.queueWait});
  lv.front.cd=0;step(lv.env,60*4);
  ok('queue: once the front mob stops fighting the 6 s push applies again (never stuck for good)',Math.hypot(lv.env.player.x-lv.back.x,lv.env.player.y-lv.back.y)<.12&&(lv.F.inspect().stats.queuePush||0)>=1,{x:lv.back.x,push:lv.F.inspect().stats.queuePush});
  {const env3=flowEnv(),F3=env3.__STORYWORLD_COMBAT_FLOW_R425__,a=mk('q3-a','assets/mobs/x-mob.webp'),b3=mk('q3-b','assets/mobs/x-mob.webp'),c3=mk('q3-c','assets/mobs/x-mob.webp');await prime(env3,[a,b3,c3]);
   env3.player.x=5;env3.player.y=0;a.x=4;a.y=0;a.goal=null;a.cd=9;b3.x=1;b3.y=0;b3.goal=env3.player;c3.x=-2;c3.y=0;c3.goal=env3.player;env3.room.enemies=[a,b3,c3];let g1=9,g2=9;for(let i=0;i<60*13;i++){step(env3,1);g1=Math.min(g1,Math.hypot(a.x-b3.x,a.y-b3.y));g2=Math.min(g2,Math.hypot(b3.x-c3.x,b3.y-c3.y));}
   ok('queue: the third mob in a fighting line waits too (13 s, no push from the back)',g1>=1.0&&g2>=1.0&&!(F3.inspect().stats.queuePush>0)&&b3.moving===false&&c3.moving===false,{g1,g2,push:F3.inspect().stats.queuePush});}
  // R425-flow-12: 싸우는 앞 몹 바로 뒤에 0.45초 넘게 막히면 영웅 둘레 빈 자리로 반 빠르기 옆걸음해 서서 기다린다(한 줄 서기 대신). 끄기 {"fan":false}
  {const fa=await setup({});fa.front.cd=9;const P=fa.env.player;step(fa.env,60*2);const d0=Math.hypot(fa.back.x-P.x,fa.back.y-P.y);let maxSp=0,minG=9,px=fa.back.x,py=fa.back.y,walked=0;
   for(let i=0;i<60*6;i++){step(fa.env,1);const sp=Math.hypot(fa.back.x-px,fa.back.y-py)*60;px=fa.back.x;py=fa.back.y;if(sp>.01)walked++;maxSp=Math.max(maxSp,sp);minG=Math.min(minG,Math.hypot(fa.front.x-fa.back.x,fa.front.y-fa.back.y));}
   const ang=q=>Math.atan2(q.y-P.y,q.x-P.x),da=Math.abs(ang(fa.back)-ang(fa.front))*180/Math.PI,d1=Math.hypot(fa.back.x-P.x,fa.back.y-P.y),S=fa.F.inspect().stats;
   const hx=fa.back.x,hy=fa.back.y;let still=0;for(let i=0;i<60*2;i++){step(fa.env,1);still=Math.max(still,Math.hypot(fa.back.x-hx,fa.back.y-hy));}
   ok('fan: a mob stuck behind a fighting front mob steps aside to a free spot off the line (about 20° apart seen from the hero, ≥18°) and stands there',da>=18&&still<1e-9&&fa.back.moving===false&&(S.fanPick||0)>=1&&(S.fanStands||0)>=1,{da,still,S:{pick:S.fanPick,stands:S.fanStands,none:S.fanNone}});
   ok('fan: the side step never moves it away from the hero by more than .35 cell, keeps the spacing, and is at most half pace',d1<=d0+.35+1e-6&&minG>=1.0&&maxSp<=fa.back.speed*.55+1e-6&&walked>0,{d0,d1,minG,maxSp,speed:fa.back.speed});
   fa.front.cd=0;fa.front.hp=0;step(fa.env,60*3);
   ok('fan: once the way to the hero is clear it walks in from its spot',Math.hypot(P.x-fa.back.x,P.y-fa.back.y)<.12,[fa.back.x,fa.back.y]);
   const nf=await setup({'storyworld.r425.flow':'{"fan":false}'});nf.front.cd=9;step(nf.env,60*4);
   ok('off switch {"fan":false}: waits straight behind as before',Math.abs(nf.back.y-nf.front.y)<1e-6&&nf.F.inspect().prefs.fan===false,[nf.back.x,nf.back.y]);}
  // 앞 몹이 걸으면 서지 않고 그 빠르기로 따라간다
  const f=await setup({});f.front.speed=1;f.front.x=2.2;f.env.player.x=5;f.front.goal={x:4.6,y:0};f.back.x=0;let fGap=9,stood=0;for(let i=0;i<110;i++){step(f.env,1);const g=Math.hypot(f.front.x-f.back.x,f.front.y-f.back.y);if(i>50){fGap=Math.min(fGap,g);if(f.back.moving===false)stood++;}}
  ok('queue: follows a walking front mob at its pace without closing in or stopping',fGap>=.99&&fGap<=1.12&&stood<=2,{fGap,stood});
  // 보스·중간보스는 서지 않는다 / 멀리(영웅에서 2.6칸 밖) 서 있는 몹은 줄로 치지 않는다 / 마주 오는 몹도 아니다
  const b=await setup({});b.back.midboss=true;let bGap=9;for(let i=0;i<200;i++){step(b.env,1);bGap=Math.min(bGap,Math.hypot(b.front.x-b.back.x,b.front.y-b.back.y));}
  ok('queue: a midboss never waits in line',bGap<.5,bGap);
  const far=await setup({});far.env.player.x=9;far.front.x=4;let farGap=9;for(let i=0;i<150;i++){step(far.env,1);farGap=Math.min(farGap,Math.hypot(far.front.x-far.back.x,far.front.y-far.back.y));}
  ok('queue: a mob standing far from the hero (over 2.6 cells) does not block',farGap<.5,farGap);
  // 영웅에서 2.6칸 밖이어도 방금까지 영웅 쪽으로 걷던 몹(지금은 쿨다운)은 앞 몹이다 — 한 줄로 늘어섰을 때 뒤에서 밀지 않는다(한도 지역 자동 전투에서 둘 다 떨던 것)
  const ch=await setup({'storyworld.r425.flow':'{"fan":false}'});ch.env.player.x=6;ch.front.x=2.6;ch.front.goal=ch.env.player;ch.back.x=-2;step(ch.env,6);ch.front.goal=null;ch.front.cd=9;let chGap=9;for(let i=0;i<200;i++){step(ch.env,1);chGap=Math.min(chGap,Math.hypot(ch.front.x-ch.back.x,ch.front.y-ch.back.y));}
  ok('queue: a chaser that stopped outside 2.6 cells (cooldown) still blocks: no pushing from behind in single file',chGap>=1.0&&chGap<=1.1&&ch.env.player.x-ch.front.x>2.6&&ch.back.moving===false,{chGap,front:ch.front.x,back:ch.back.x});
  const lost=await setup({});lost.env.player.x=6;lost.front.x=2.6;lost.front.goal=lost.env.player;lost.back.x=-4;step(lost.env,6);lost.front.goal=null;let lostGap=9;for(let i=0;i<260;i++){step(lost.env,1);lostGap=Math.min(lostGap,Math.hypot(lost.front.x-lost.back.x,lost.front.y-lost.back.y));}
  ok('queue: a mob that gave up the chase over 1.5 s ago (no attack, no cooldown) does not block',lostGap<.5,lostGap);
  const on=await setup({});on.front.goal={x:-6,y:0};on.front.x=3.6;on.back.x=1.6;let held=0;for(let i=0;i<40;i++){step(on.env,1);if(on.back.moving===false)held++;}
  ok('queue: an oncoming mob does not block',held===0&&on.back.x>2.6,{held,x:on.back.x});}
 {// A9 공격 사이 대기: 쿨다운이 0.9초 이하로 남은 근접 몹은 맴돌기 걸음(목적지 모르는 걸음)을 거두고 제자리에 선다
  const run=async(store,cd)=>{const env=flowEnv(store),F=env.__STORYWORLD_COMBAT_FLOW_R425__,e=mk('calm','assets/mobs/x-mob.webp',{ai:'melee',cd});await prime(env,[e]);env.player.x=1.3;env.player.y=0;e.x=0;e.y=0;e.drift=[.2,.6];env.room.enemies=[e];
   for(let i=0;i<20;i++){env.time+=1/60;env.tick(1/60);}return {e,F,d:Math.hypot(e.x,e.y)};};
  const c=await run({},.5),lng=await run({},2),off=await run({'storyworld.r425.flow':'{"calm":false}'},.5);
  ok('calm: short cooldown (0.5 s) → the circling step is withdrawn, mob stands',c.d<1e-9&&c.e.moving===false&&(c.F.inspect().stats.calmHolds||0)>=1,{d:c.d,holds:c.F.inspect().stats.calmHolds});
  ok('calm: long cooldown (2 s) keeps the old circling walk',lng.d>.1,lng.d);
  ok('off switch {"calm":false}: circling during the short cooldown is back',off.d>.1,off.d);
  ok('queued spiders skip the X-slot crawl; no errors in any walk check',/spider&&prefs\.spiderX&&!queued\(e,t\)/.test(flow)&&c.F.inspect().stats.errors===0&&lng.F.inspect().stats.errors===0,c.F.inspect().lastError);}
 // ───────── B. 보스 몸짓(boss-motion-r620) ─────────
 const BIMG=k=>({src:'http://x/m0/assets/r104/bosses/mb-dist01-p'+k+'.webp',k});
 // 스크립트가 적마다 뽑는 무작위 위상(숨쉬기·발걸음)을 고정 씨앗으로 → 검사 결과가 매번 같다(무작위 위상에 따라 여유가 0.02px 까지 줄어 드물게 떨어졌음)
 const seeded=seed=>{let a=seed>>>0;const M=Object.create(Math);M.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};return M;};
 function world({store={},pre='',seed=1478}={}){const ctx={Math:seeded(seed),String,Number,Array,Object,JSON,Map,WeakMap,Set,Symbol,isFinite,performance:{now:()=>0},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);}}};ctx.window=ctx;vm.createContext(ctx);ctx.__IMG=BIMG;
  vm.runInContext(`var time=0,room={id:'dist01',enemies:[]},player={x:6,y:3},ctx={commands:[]};
   function readyImage(p){const m=/-p([1-4])\\./.exec(p);return m?{ready:true,image:__IMG(+m[1])}:null;}
   function drawEnemy(e){const k=e.__pose?e.__pose(time):4;ctx.commands.push({kind:'image',owner:{kind:'enemy'},image:__IMG(k),sourcePath:'assets/r104/bosses/mb-dist01-p'+k+'.webp',sourceRect:[0,0,477,447],style:{globalAlpha:1},points:[[50,100],[150,100],[150,200],[50,200]]});}`,ctx);
  if(pre)vm.runInContext(pre,ctx);vm.runInContext(bm,ctx);return ctx;}
 const run=(c,s)=>vm.runInContext(s,c),API=c=>c.__STORYWORLD_BOSS_MOTION_R620__;
 function frames(c,e,secs,step){const out=[];const dt=1/60;for(let t=0;t<secs-1e-9;t+=dt){run(c,`time+=${dt}`);if(step)step(e,t);run(c,'ctx.commands.length=0');c.drawEnemy(e);const cm=run(c,'ctx.commands');const body=cm.find(k=>k.kind==='image'&&!k.r620Ghost);out.push({body:JSON.parse(JSON.stringify(body.points)),src:body.sourcePath});}return out;}
 const H=f=>f.body[3][1]-f.body[0][1],FOOTX=f=>(f.body[2][0]+f.body[3][0])/2,FOOTY=f=>(f.body[2][1]+f.body[3][1])/2,TOPX=f=>(f.body[0][0]+f.body[1][0])/2,pose=f=>+/-p([1-4])\./.exec(f.src)[1];
 const boss=o=>({id:'b',nativeId:'mb-dist01',name:'보라검천사',midboss:true,x:3,y:3,hp:100,hitTimer:0,rangedWindup:0,...o});
 const flips=L=>{let n=0;for(let i=1;i<L.length;i++)if(pose(L[i])!==pose(L[i-1]))n++;return n;};
 // 원거리 준비 0.55초 동안 영웅에게 맞아 밀리는 보스: 엔진은 준비 자세(p1)를 그린다
 const pushedCast=(e,t)=>{e.rangedWindup=Math.max(0,.55-t);e.rangedAim=0;e.x+=(Math.floor(t*12)%2?.03:-.03);};
 {const c=world(),e=boss({__pose:()=>1});frames(c,e,.3);const L=frames(c,e,.5,pushedCast);
  ok('ranged windup while pushed around: prepare pose (p1) is kept every frame — no p1↔p4 flicker',L.every(f=>pose(f)===1)&&API(c).inspect().stats.walkHeld===0,{flips:flips(L),held:API(c).inspect().stats.walkHeld});
  const c0=world({store:{'storyworld.r620.bossmotion':'{"nat":false}'}}),e0=boss({__pose:()=>1});frames(c0,e0,.3);const L0=frames(c0,e0,.5,pushedCast);
  ok('off switch {"nat":false}: the old flicker is reproduced (prepare pose swapped to p4 while pushed)',L0.some(f=>pose(f)===4)&&API(c0).inspect().prefs.nat===false,{flips:flips(L0)});}
 {// R61 동작 중에도 같은 규칙
  const c=world(),e=boss({__pose:()=>1});frames(c,e,.3);const t0=run(c,'time');e.r61Action={start:t0,releaseAt:t0+.4,endAt:t0+.8,angle:0};
  const L=frames(c,e,.7,(e,t)=>{e.x+=(Math.floor(t*12)%2?.03:-.03);});ok('R61 action while pushed: pose kept, no walk hold',L.every(f=>pose(f)===1)&&API(c).inspect().stats.walkHeld===0);
  e.r61Action.cancelled=true;const L2=frames(c,e,.5,(e)=>{e.x+=.03;});ok('cancelled R61 action no longer counts as casting (walk hold works again)',L2.slice(15).every(f=>pose(f)===4));}
 {// 원거리 준비: 몸을 모은다(키 조금 커지고 영웅 반대쪽으로 젖힘) → 쏘는 순간 영웅 쪽으로 내민다 → 0.5초 안에 가라앉는다. 발은 준비 동안 거의 제자리.
  const c=world(),e=boss({__pose:()=>1});frames(c,e,.5);const h0=Math.max(...frames(c,e,4).map(H));/* 쉬는 동안 숨쉬기까지 친 가장 큰 키(한 프레임만 재면 숨쉬기 위상에 따라 여유가 사라진다) */
  const W=frames(c,e,.55,(e,t)=>{e.rangedWindup=Math.max(.001,.55-t);e.rangedAim=0;});const late=W.slice(-8);
  ok('ranged windup: gathers — taller than the tallest resting (breathing) frame and leaning away from the hero (hero on +x)',late.every(f=>H(f)>h0+.5)&&late.every(f=>TOPX(f)-FOOTX(f)<-.8),{h0,h:H(late[0]),lean:TOPX(late[0])-FOOTX(late[0])});
  ok('ranged windup: feet stay within 1.5 px',W.every(f=>Math.abs(FOOTX(f)-100)<1.5&&Math.abs(FOOTY(f)-200)<.6));
  let jump=0;for(let i=1;i<W.length;i++)jump=Math.max(jump,Math.abs(H(W[i])-H(W[i-1])));ok('ranged windup: eases in, no frame-to-frame pop',jump<.8,jump);
  e.rangedWindup=0;const Rl=frames(c,e,.7,null);const peak=Math.max(...Rl.slice(0,12).map(f=>FOOTX(f)));
  ok('release: thrusts toward the hero (+x) within 0.2 s, then settles back',peak>100+1.5&&Math.abs(FOOTX(Rl[Rl.length-1])-100)<.8&&API(c).inspect().stats.releases===1,{peak,end:FOOTX(Rl[Rl.length-1])});
  // R620-boss-motion-3: 화면에서 읽히는 크기 — 준비 끝에 키가 쉬는 키보다 3.5% 넘게 크고 머리가 키의 4% 넘게 젖혀진다. 쏜 뒤에는 한 번 되돌아(제자리보다 뒤로) 가라앉는다.
  {const hb=H(late[late.length-1]),ln=TOPX(late[late.length-1])-FOOTX(late[late.length-1]);ok('ranged windup: readable size (over 3.5% taller, head back over 4% of height)',hb>h0*1.035&&ln<-.04*h0,{h0,hb,ln});
   const back=Math.min(...Rl.slice(8,30).map(f=>FOOTX(f))),pk=Math.max(...Rl.slice(0,12).map(f=>FOOTX(f)))-100;ok('release: thrust over 3% of height, one rebound behind the rest spot, then still',pk>.03*h0&&back<100-.1*pk&&back>100-.5*pk,{pk,back,h0});}
  // 왼쪽 영웅이면 반대
  const c2=world(),e2=boss({__pose:()=>1});run(c2,'player.x=0;player.y=3');frames(c2,e2,.5);frames(c2,e2,.55,(e,t)=>{e.rangedWindup=Math.max(.001,.55-t);e.rangedAim=Math.PI;});e2.rangedWindup=0;const R2=frames(c2,e2,.3,null);
  ok('release toward a hero on the left: thrusts -x',Math.min(...R2.slice(0,12).map(f=>FOOTX(f)))<100-1.5);
  // 준비가 끊기면(큰 값에서 0) 쏜 것이 아니다
  const c3=world(),e3=boss({__pose:()=>1});frames(c3,e3,.3);frames(c3,e3,.2,(e,t)=>{e.rangedWindup=.55-t;e.rangedAim=0;});e3.rangedWindup=0;frames(c3,e3,.3,null);
  ok('interrupted windup: no release thrust counted',API(c3).inspect().stats.releases===0,API(c3).inspect().stats);
  // R620-boss-motion-4: 초당 5번만 그려도(마지막으로 본 준비가 0.15초 남음) 쏜 것을 놓치지 않는다 — 예전 규칙(0.08초 이하)은 내밀기를 건너뛰었다
  const lowFps=store=>{const c=world({store}),e=boss({__pose:()=>1});frames(c,e,.3);let rw=.55;const F=[];for(let i=0;i<8;i++){run(c,'time+=0.2');rw=Math.max(0,rw-.2);e.rangedWindup=rw;e.rangedAim=0;run(c,'ctx.commands.length=0');c.drawEnemy(e);F.push(FOOTX({body:run(c,'ctx.commands').find(k=>k.kind==='image'&&!k.r620Ghost).points}));}return {rel:API(c).inspect().stats.releases,F};};
  const lf=lowFps({});ok('release at 5 draws a second (last seen windup 0.15 s): still counted once and the release gesture plays (body moves off the rest spot)',lf.rel===1&&Math.max(...lf.F.slice(2,6).map(x=>Math.abs(x-100)))>.4,lf);/* 초당 5번이면 0.05초의 내밀기 꼭짓점은 그려지지 않을 수 있다 — 되돌아 가라앉는 몸짓만 보인다 */
  // 끝나기 0.25초 전에 끊기면(초당 5번 그림) 쏜 것이 아니다
  {const c=world(),e=boss({__pose:()=>1});frames(c,e,.3);e.rangedWindup=.55;e.rangedAim=0;run(c,'ctx.commands.length=0');c.drawEnemy(e);run(c,'time+=0.2');e.rangedWindup=.35;run(c,'ctx.commands.length=0');c.drawEnemy(e);run(c,'time+=0.1');e.rangedWindup=0;run(c,'ctx.commands.length=0');c.drawEnemy(e);
   ok('windup cancelled 0.25 s before its end at a low draw rate: no release',API(c).inspect().stats.releases===0,API(c).inspect().stats);}}
 {// 쏜 뒤 타격 자세(p2): 엔진은 5프레임만 그리고 걷기(p4)로 넘어간다 → 0.2초까지 잡아 준다. 그 뒤에는 엔진 그림 그대로.
  const mkRun=store=>{const c=world({store}),e=boss();let rel=-1;e.__pose=()=>e.rangedWindup>0?1:(rel>=0&&run(c,'time')-rel<5/60+1e-6?2:4);frames(c,e,.3);frames(c,e,.3,(e,t)=>{e.rangedWindup=Math.max(.001,.3-t);e.rangedAim=0;});e.rangedWindup=0;rel=run(c,'time');return {c,L:frames(c,e,.5,null)};};
  const n=mkRun({}),o=mkRun({'storyworld.r620.bossmotion':'{"nat":false}'});const held=n.L.filter(f=>pose(f)===2).length,old=o.L.filter(f=>pose(f)===2).length;
  ok('strike pose after a ranged release held ≈0.2 s (11–13 frames at 60 fps) instead of 5, then the engine pose returns',held>=11&&held<=13&&old<=6&&pose(n.L[n.L.length-1])===4&&API(n.c).inspect().stats.strikeHeld>0,{held,old});}
 {// 걷기: 스스로 걸은 걸음이 있을 때만(R425 ownStep). 밀려난 것은 걷기가 아님 → 출렁임 없음. 걷는 빠르기에 맞춘 출렁임.
  const pre=`window.__STORYWORLD_COMBAT_FLOW_R425__={ownStep:e=>e.__own==null?null:{t:time,sp:e.__own}};`;
  const bob=L=>{const ys=L.slice(20).map(FOOTY);return Math.max(...ys)-Math.min(...ys);};
  const cyc=L=>{let n=0;const ys=L.slice(20).map(FOOTY);for(let i=2;i<ys.length;i++)if(ys[i-1]<ys[i-2]&&ys[i-1]<=ys[i])n++;return n;};/* 위로 솟은 꼭짓점 수 */
  const cP=world({pre}),eP=boss({__own:0});const LP=frames(cP,eP,2,(e)=>{e.x+=.02;});
  ok('pushed (displaced with no own step): no walk bob, counted as pushed',bob(LP)<1.2&&API(cP).inspect().stats.pushed>0,{bob:bob(LP)});
  const cS=world({pre}),eS=boss({__own:.5});const LS=frames(cS,eS,3,(e)=>{e.x+=.5/60;});
  const cF=world({pre}),eF=boss({__own:1.6});const LF=frames(cF,eF,3,(e)=>{e.x+=1.6/60;});
  ok('own walking: bobs; a slow boss steps slower and lower than a fast one',bob(LS)>=1&&bob(LF)>bob(LS)&&cyc(LF)>cyc(LS),{slow:[bob(LS),cyc(LS)],fast:[bob(LF),cyc(LF)]});
  const cN=world(),eN=boss();const LN=frames(cN,eN,2,(e)=>{e.x+=1.5/60;});ok('no ownStep record (co-op, excluded enemies): falls back to displacement and still bobs',bob(LN)>=1,bob(LN));}
 {// 경계: 같은 시간 두 번·큰 dt 에서도 값이 유한, 오류 0. 일반 몹은 건드리지 않음.
  const c=world(),e=boss({__pose:()=>1});frames(c,e,.2,(e,t)=>{e.rangedWindup=.5-t;});run(c,'ctx.commands.length=0');c.drawEnemy(e);c.drawEnemy(e);run(c,'time+=5');run(c,'ctx.commands.length=0');e.rangedWindup=0;c.drawEnemy(e);
  const b=run(c,'ctx.commands').find(k=>k.kind==='image'&&!k.r620Ghost);ok('finite points after dt=0 and dt=5; no errors',b.points.flat().every(Number.isFinite)&&b.points[3][1]-b.points[0][1]>80&&API(c).inspect().stats.errors===0,API(c).inspect().lastError);
  const m=boss({midboss:false,__pose:()=>1});const Lm=frames(world(),m,.5,pushedCast);ok('normal mob untouched by boss motion',Lm.every(f=>H(f)===100&&pose(f)===1));
  ok('revision R620-boss-motion-4',API(c).rev==='R620-boss-motion-4');}


 /* 불면귀(R760): 걷는 그림↔서 있는 그림 0.12초 버팀 — 원본에서 walking() 만 떼어 가짜 시계로 돌린다 */
 {const src=C('bulmyeongwi-r760.js'),m=src.match(/const WALK_HOLD=[\s\S]*?else stats\.walkHeld\+\+;return s\.wk;\}/);ok('R760 walking() present, used by both sheet pickers, rev bumped',!!m&&src.includes("if(!prefs.dirMove||!walking(s))return null;")&&src.includes(" if(walking(s)){const dk=dirKey(s,SHEET,SPATH);")&&!/s\.move>\.5\)\{const dk/.test(src)&&src.includes("R760-R973-R1036-R1478-bulmyeongwi-7")&&src.includes("steady:true")&&src.includes("s.lastT=t;s.dn=(s.dn||0)+1;"));
  if(m){const mk=steady=>{const g={prefs:{steady},stats:{walkFlips:0,walkHeld:0,walkGaps:0},now:0,T(){return g.now;}};vm.createContext(g);vm.runInContext(m[0]+';this.walking=walking;',g);return g;};
   const play=(g,seq,hz=60)=>{const s={move:0,dn:0},out=[];for(const [dur,mv,other] of seq){for(let i=0;i<Math.round(dur*hz);i++){s.move=mv;s.dn++;out.push(other?null:g.walking(s));g.now+=1/hz;}}return out;};
   const after=(a,n)=>a.slice(n).filter(v=>v!==null);
   const flips=a0=>{const a=a0.filter(v=>v!==null);return a.reduce((n,v,i)=>n+(i&&v!==a[i-1]?1:0),0);};
   const g=mk(true),blip=play(g,[[.5,0],[.10,1],[.5,0],[.02,1],[.5,0]]);ok('R760 idle→move blips of 0.10s and 0.02s never show',blip.every(v=>v===false)&&g.stats.walkFlips===0&&g.stats.walkHeld>0,{flips:flips(blip)});
   const g2=mk(true),dip=play(g2,[[.02,1],[.5,1],[.07,0],[.5,1]]);ok('R760 move→idle dip of 0.07s never shows',dip.every(v=>v===true),{flips:flips(dip)});
   const g3=mk(true),real=play(g3,[[.3,0],[1,1],[1,0]]);const on=real.indexOf(true),off=real.lastIndexOf(true);ok('R760 real walk still shows: starts within 0.14s, ends within 0.14s, exactly two flips',flips(real)===2&&on>=18&&on<=18+9&&off>=78&&off<=78+9,{on,off,flips:flips(real)});
   const g4=mk(true),gap=(()=>{const s={move:0},o=[];o.push(g4.walking(s));g4.now+=2;s.move=1;o.push(g4.walking(s));g4.now-=5;s.move=0;o.push(g4.walking(s));return o;})();ok('R760 after a long gap the picture follows at once; clock going back resets',gap[0]===false&&gap[1]===true&&gap[2]===false);
   const g6=mk(true),atkBlip=play(g6,[[.5,1],[.7,1,true],[.03,1],[.5,0]]);ok('R760 walk → attack picture 0.7s → pushed 0.03s: no walk picture after the attack',after(atkBlip,72).every(v=>v===false)&&g6.stats.walkGaps===1,{tail:after(atkBlip,72).filter(Boolean).length});
   const g7=mk(true),hitGo=play(g7,[[.5,1],[.25,1,true],[.3,1]]);ok('R760 walk → hit picture 0.25s → still moving: walking resumes at once',after(hitGo,45).every(v=>v===true));
   const g8=mk(true),hitStop=play(g8,[[.5,1],[.25,0,true],[.3,0]]),atkStop=play(mk(true),[[.5,1],[.7,0,true],[.3,0]]);ok('R760 other picture → standing: standing picture at once (no walking in place)',after(hitStop,45).every(v=>v===false)&&after(atkStop,72).every(v=>v===false));
   const g9=mk(true),atkWalk=play(g9,[[.5,0],[.7,0,true],[1,1]]),w9=after(atkWalk,72).indexOf(true);ok('R760 attack picture → real walk: walk picture within 0.14s and stays',w9>=6&&w9<=9&&after(atkWalk,72).slice(w9).every(v=>v===true),{w9});
   const g10=mk(true),slow=play(g10,[[2,0],[2,1],[2,0]],5),on5=slow.indexOf(true),off5=slow.lastIndexOf(true);ok('R760 at 5 draws a second a real walk still shows and ends (one draw late at most)',flips(slow)===2&&on5>=10&&on5<=11&&off5>=19&&off5<=20,{on5,off5,flips:flips(slow)});
   const g5=mk(false),raw=play(g5,[[.2,0],[.05,1],[.2,0]]);ok('R760 {"steady":false} restores the old instant switch',flips(raw)===2&&g5.stats.walkHeld===0);}}
 const pass=checks.filter(c=>c.pass).length;for(const c of checks)console.log((c.pass?'PASS ':'FAIL ')+c.name+(c.pass?'':' '+JSON.stringify(c.detail)));
 console.log(JSON.stringify({ok:pass===checks.length,checks:checks.length,pass,method:'CPU fake globals; real-engine census and browser screenshots are separate; no GPU or device'}));
 if(pass!==checks.length)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1);});
