// R2380 CPU 검사 — 몹·보스가 움직일 때 이동 모션이 끊기지 않는가
//  사용자 2026-12-25 "맨처음 뿌리보스등 모든몹과 보스들이 이동시에 이동모션이 제대로 나가지 않는문제 꼭 개선디버깅해줘".
//  ① 그리는 자리(pos-steady-r1234): 여러 겹으로 감싸여도 걷는 몸이 화면에서 제자리에 묶였다가 건너뛰지 않는다. 막혀서 떠는 몹은 예전처럼 다듬는다.
//  ② 걸음 재기(walk-pace-r2380): 스스로 걸은 빠르기만 본다. 밀림·순간 이동·멈춘 시간·깨진 값은 걸음이 아니다.
//  ③ 일반 몹 3D 열두 덧씌우기: 걷는 중에 맞아도 걷기를 잇고, 서서 맞으면 피격, 공격·죽음은 그대로. 다리 박자는 실제 빠르기.
//  ④ 보스 새 3D(boss3d-atelier-r1590, 진짜 모델): 걷는 중 피격에 굳지 않고, 서서 맞으면 휘청이며, 빈틈 자세가 걷기보다 먼저다.
//  ⑤ 2D 시트(R1377·R974 거미): 느리게 걸어도 한 칸에 오래 멈추지 않고, 빠르면 거리에 맞고, 서면 칸이 넘어가지 않는다.
//  ⑥ 연결.
//  실행: node r96/qa/r2380/r2380-cpu-check.cjs (④ 는 빌드된 site 필요). 화면·실기기 검증이 아니다.
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.resolve(__dirname,'../..'),CS=path.join(R,'client-source');
const read=f=>{try{return fs.readFileSync(path.join(CS,f),'utf8');}catch(_){return '';}};
let pass=0,bad=0;const ok=(c,m,v)=>{if(c===true)pass++;else{bad++;console.log('FAIL '+m+(v===undefined?'':'  → '+JSON.stringify(v)));}};
const part=async(name,f)=>{const b=bad,p=pass;try{await f();}catch(e){bad++;console.log('FAIL '+name+': '+String(e&&e.message||e).slice(0,240));}console.log(`${name}: ${pass-p} 통과, ${bad-b} 실패`);};
const box=(x={})=>{const w={Math,Number,JSON,WeakMap,WeakSet,Map,Set,Object,String,Array,Infinity,NaN,isFinite,console,time:0,...x};w.window=w;w.localStorage=w.localStorage||{getItem:()=>null,setItem(){}};vm.createContext(w);return w;};
const PACE='walk-pace-r2380.js',dt=1/60;
const pace=(x={})=>{const w=box(x);const s=read(PACE);if(s)vm.runInContext(s,w,{filename:PACE});return w;};

(async()=>{
await part('① 그리는 자리',()=>{
 // 게임과 같은 순서: 다듬기를 단 뒤 다른 덧씌우기가 감싸면 pump 가 다시 단다 → 세 겹
 const make=(layers)=>{const raf=[],w=box({requestAnimationFrame:f=>raf.push(f),drawn:null});vm.runInContext('var drawEnemy=function(e){drawn=[e.x,e.y];};',w);vm.runInContext(read('pos-steady-r1234.js'),w);
  for(let i=1;i<layers;i++){vm.runInContext('{const b=drawEnemy;drawEnemy=function(e,...a){return b.call(this,e,...a);};}',w);raf.splice(0).forEach(f=>f());}w.n=w.__STORYWORLD_POS_STEADY_R1234__.inspect().stats.wraps;return w;};
 const walk=(w,e,steps)=>{let lag=0,jump=0,froze=0,p=null,x0=0,y0=0;for(const [vx,vy,sec,hit] of steps)for(let i=0;i<Math.round(sec/dt);i++){w.time+=dt;e.x+=vx*dt;e.y+=vy*dt;e.hitTimer=hit?.1:0;x0=e.x;y0=e.y;w.drawEnemy(e);if(e.x!==x0||e.y!==y0)throw Error('그린 뒤 자리가 돌아오지 않음');
   const d=w.drawn,v=Math.hypot(vx,vy)*dt;lag=Math.max(lag,Math.hypot(d[0]-e.x,d[1]-e.y));if(p){const s=Math.hypot(d[0]-p[0],d[1]-p[1]);if(s>v+.1)jump++;if(v>.005&&s<v*.25)froze++;}p=d.slice();}return {lag,jump,froze};};
 const E=()=>({id:'a',x:5,y:5,hp:9,hitTimer:0});
 ok(make(3).n>=3,'검사 준비: 실제로 세 겹');
 for(const layers of [1,3]){const t=m=>`${layers}겹: ${m}`;let r;
  r=walk(make(layers),E(),[[0,0,1.5],[2.39,0,1.5]]);ok(r.jump===0&&r.froze<=1&&r.lag<.12,t('서 있다 똑바로 걷기 시작(뿌리의 문지기 쫓기 2.39칸)'),r);
  r=walk(make(layers),E(),[[0,0,1],[.48,0,3]]);ok(r.jump===0&&r.froze<=1&&r.lag<.12,t('느린 첫 지역 몹(0.48칸)'),r);
  r=walk(make(layers),E(),[[2.1,0,1.2],[-2.1,0,1.2],[0,2.1,1.2]]);ok(r.jump===0&&r.froze<=6&&r.lag<=.31,t('한 번 되돌아 걷기'),r);
  r=walk(make(layers),E(),[[0,0,.5],[3.2,0,.1,true],[-3.2,0,.1],[2.1,0,1.2]]);ok(r.jump===0&&r.lag<=.31,t('맞아 밀린 뒤 다시 걷기'),r);
  r=walk(make(layers),E(),[[1.5,1.5,2]]);ok(r.jump===0&&r.froze===0&&r.lag<.03,t('내내 똑바로 걷기'),r);
  // 서서 기술을 쓰는 동안 맞아 0.01~0.03칸씩 앞뒤로 밀린 뒤 걷기 시작(숨이 끊긴 전령의 그림자 실측): 자잘한 밀림은 떨림이 아니다
  r=walk(make(layers),E(),[[0,0,.4],[.3,0,.1,true],[-.3,0,.1],[.3,0,.1,true],[-.3,0,.1],[-1.77,0,1.2]]);ok(r.jump===0&&r.froze<=1&&r.lag<.12,t('자잘하게 밀린 뒤 걷기 시작(1.77칸)'),r);
  // 걷는 중 0.7초마다 맞아 0.13초 동안 그림이 뒤로 0.15칸 밀리는 몸(핏빛 수호로 추격자·적 지휘 기체 실측): 맞지 않는 동안에는 제자리를 그대로 그린다
  for(const push of [.15,.3]){const w=make(layers),e=E();let lag=0,froze=0,p=null;for(let i=0;i<240;i++){w.time+=dt;e.x+=1.77*dt;const h=i%42<8,x=e.x;e.hitTimer=h?.1:0;if(h)e.x-=push*(1-(i%42)/8);w.drawEnemy(e);e.x=x;if(!h){lag=Math.max(lag,Math.abs(w.drawn[0]-x));if(p!==null&&w.drawn[0]-p<1.77*dt*.25)froze++;p=w.drawn[0];}else p=null;}ok(lag<.05&&froze===0,t('걷는 중 맞아 '+push+'칸 밀려 그려진 뒤에도 묶이지 않는다'),{lag,froze});}
  // 회귀: 막혀서 0.15초마다 앞뒤로 0.3칸씩 떠는 몹은 화면에서 덜 흔들린다
  const w=make(layers),e=E();let lo=9,hi=-9,x=0;for(let i=0;i<240;i++){w.time+=dt;x=Math.floor(i/9)%2?.3:0;e.x=5+x;w.drawEnemy(e);if(i>90){lo=Math.min(lo,w.drawn[0]);hi=Math.max(hi,w.drawn[0]);}}ok(hi-lo<.2,t('제자리 떨림은 계속 줄인다(0.3칸 → 0.2칸 아래)'),hi-lo);
  const q=make(layers),f=E();q.drawEnemy(f);q.time+=dt;f.x+=5;q.drawEnemy(f);ok(q.drawn[0]===f.x,t('순간 이동은 바로 따라간다'));}});

await part('② 걸음 재기',()=>{
 const W=pace();ok(!!W.__STORYWORLD_WALK_PACE_R2380__,'모듈이 있다');if(!W.__STORYWORLD_WALK_PACE_R2380__)return;
 const go=(w,e,vx,sec,hz=60,own)=>{for(let i=0;i<Math.round(sec*hz);i++){w.time+=1/hz;e.x+=vx/hz;if(own)w.own={t:w.time,sp:own[0],dx:own[0]/hz,dy:0};w.__STORYWORLD_WALK_PACE_R2380__.walking(e);}return w.__STORYWORLD_WALK_PACE_R2380__;};
 const E=(o={})=>({id:'a',x:0,y:0,hp:9,...o}),near=(a,b,q)=>Math.abs(a-b)<=q;
 {const w=pace(),e=E(),P=go(w,e,.42,1);ok(near(P.speed(e),.42,.02)&&P.walking(e)===true,'천천히 걷기 0.42칸',P.speed(e));ok(P.rate(e)<.6,'배속도 느려진다(0.6 아래)',P.rate(e));}
 {const w=pace(),e=E(),P=go(w,e,2.4,1);ok(near(P.speed(e),2.4,.05)&&P.rate(e)>2&&P.rate(e)<=2.4,'빨리 걷기',[P.speed(e),P.rate(e)]);}
 {const a=E(),b=E(),A=go(pace(),a,1.3,1,30),B=go(pace(),b,1.3,1,144);ok(near(A.speed(a),B.speed(b),.05),'30장과 144장이 같다',[A.speed(a),B.speed(b)]);}
 {const w=pace(),e=E(),P=go(w,e,0,1);ok(P.walking(e)===false&&P.speed(e)<.01,'서 있기');ok(P.rate(e)>=.5,'배속 아래 끝');}
 {const w=pace(),e=E(),P=go(w,e,1,1);go(w,e,0,.3);ok(P.walking(e)===false,'멈추면 0.3초 안에 걷기가 아니다');}
 {const w=pace(),e=E(),P=go(w,e,0,.5);w.time+=dt;e.x+=4;P.walking(e);w.time+=dt;ok(P.walking(e)===false&&P.speed(e)<.3,'순간 이동은 걸음이 아니다',P.speed(e));}
 {const w=pace(),e=E({hitTimer:.1}),P=go(w,e,1.8,.12);ok(P.walking(e)===false,'엔진 걸음 기록이 없을 때 맞아서 밀리는 동안은 걷기가 아니다');}
 {const w=pace(),e=E();w.__STORYWORLD_COMBAT_FLOW_R425__={ownOn:()=>true,ownStep:()=>w.own};let P=go(w,e,1.8,.5,60,[0]);ok(P.walking(e)===false,'엔진 걸음 기록이 0 이면 밀린 것');P=go(w,e,1.1,.5,60,[.9]);ok(P.walking(e)===true&&near(P.speed(e),.9,.05),'기록이 있으면 그 빠르기를 쓴다(밀린 만큼은 뺌)',P.speed(e));}
 {const w=pace(),e=E(),P=go(w,e,1,1),v=P.speed(e);for(let i=0;i<5;i++)P.walking(e);ok(P.speed(e)===v&&P.walking(e)===true,'같은 순간에 여러 번 물어도 같다');w.time+=30;ok(Number.isFinite(P.speed(e)),'오래 화면 밖에 있다 와도 숫자');w.time-=50;ok(Number.isFinite(P.speed(e))&&Number.isFinite(P.rate(e)),'시간이 되감겨도 숫자');}
 for(const e of [null,undefined,{},E({x:NaN}),E({x:Infinity,y:-Infinity})]){const w=pace(),P=w.__STORYWORLD_WALK_PACE_R2380__;let r;for(let i=0;i<4;i++){w.time+=dt;r=[P.speed(e),P.rate(e),P.walking(e)];}ok(Number.isFinite(r[0])&&Number.isFinite(r[1])&&r[2]===false,'깨진 값에도 숫자와 걷지 않음',r);}});

const OVER=['mob-3d-r1312.js','mob-3d-r1315.js','mob-3d-r1316.js','mob-3d-r1317.js','mob-3d-r1322.js','mob-3d-r1322c.js','mob-3d-r1329.js','mob-3d-r1330.js','mob-3d-r1338.js','mob-3d-r1343.js','mob-3d-r1382.js','mob-3d-hf-r1410.js'];
await part('③ 일반 몹 3D',()=>{for(const f of OVER){const s=read(f),a=s.indexOf('function choosePose('),src=s.slice(a,s.indexOf('\n}',a)+2),sp=(s.match(/const speed=e\?[^;]*;/)||[])[0];ok(a>0&&!!sp,f+' 자세·배속 줄을 찾음');
  for(const withPace of [true,false]){const w=(withPace?pace:box)({NEW3D:{},LOOP:new Set(['idle','walk'])});vm.runInContext(read('boss-life-r1484.js'),w);
   vm.runInContext('function teleR1403(e){return e.tele===true;}function shotR1210(){return null;}\n'+src+'\nfunction specialStart(){}function rateOf(e){'+(sp||'const speed=1;')+'return speed;}',w);
   const t=m=>`${f}${withPace?'':' (걸음 재기 없음)'}: ${m}`,I=()=>({kind:'x',flash:0,hitAt:NaN,specialAt:NaN,shotUntil:0,pose:null,w:{},actions:{hit:{clip:{duration:.34}},special:{clip:{duration:.3}},attack:{clip:{duration:1}}}}),E=o=>({id:'m',x:0,y:0,hp:9,speed:1.04,state:'move',moving:true,flash:0,...o});
   // plan: [빠르기, 초, 이 구간 첫 장면에 맞음, 덧붙일 값]
   const play=(e,i,plan)=>{const out=[];for(const [v,sec,hit,x] of plan){Object.assign(e,{moving:v>0,state:v>0?'move':'idle',moveDX:v*dt,moveDY:0},x||{});const n=Math.round(sec/dt);for(let k=0;k<n;k++){w.time+=dt;e.x+=v*dt;e.flash=hit&&k<8?.14-k*dt:0;out.push(i.pose=w.choosePose(i,e,false,w.time));}}return out;};
   const count=(a,p)=>a.filter(q=>q===p).length;
   {const e=E(),i=I();play(e,i,[[0,.6]]);const r=play(e,i,[[0,.5,true]]);ok(count(r,'hit')>=18,t('서서 맞으면 피격 동작'),count(r,'hit'));}
   {const e=E(),i=I();play(e,i,[[1,.6]]);const r=play(e,i,[[1,.5,true,{state:'attack',tele:true}]]);ok(count(r,'attack')===r.length,t('공격 중에 맞아도 공격'));}
   {const e=E(),i=I();ok(w.choosePose(i,e,true,w.time)==='death',t('죽음이 먼저'));}
   // 걷다가 공격을 시작한 순간 맞고 공격이 끝나 서면, 남은 피격 동작이 예전처럼 나온다(공격 준비 중에 물은 '걷기 잇기'가 그 피격을 지우지 않는다)
   for(const sec of [.1,.2,.25]){const e=E(),i=I();play(e,i,[[1.2,.6]]);const a=play(e,i,[[0,sec,true,{state:'attack',tele:true}]]);e.tele=false;const r=play(e,i,[[0,.3]]);ok(count(a,'attack')===a.length&&count(r,'hit')>=3,t('공격 중 맞고 '+sec+'초 뒤 공격이 끝나 서면 남은 피격 동작'),[count(a,'attack'),count(r,'hit')]);}
   if(!withPace){const q=w.rateOf(E({speed:1.04}));ok(Math.abs(q-1)<1e-9,t('배속은 예전 값'),q);continue;}
   {const e=E(),i=I();play(e,i,[[1.2,.6]]);const r=play(e,i,[[1.2,.5,true],[1.2,.5,true],[1.2,.5,true]]);ok(count(r,'walk')===r.length,t('걷는 중에 맞아도 걷기를 잇는다'),[count(r,'hit'),r.length]);}
   {const e=E(),i=I();play(e,i,[[0,.6]]);const r=play(e,i,[[0,.1,true],[1.2,.6]]);ok(r[2]==='hit'&&count(r.slice(6+8),'walk')===r.length-14,t('서서 맞고 곧 걸으면 0.13초 안에 걷기로 바뀐다'),r.slice(0,30).join(' '));}
   {const e=E(),i=I();play(e,i,[[1.2,.6]]);const r=play(e,i,[[1.2,.1,true],[0,1]]);ok(count(r,'hit')===0,t('걷다 맞고 멈춘 뒤에 늦은 피격 동작이 나오지 않는다'),count(r,'hit'));}
   {const e=E({speed:1.04}),i=I();play(e,i,[[.42,1]]);const slow=w.rateOf(e);const g=E({speed:1.04}),j=I();play(g,j,[[2.2,1]]);const fast=w.rateOf(g);ok(slow<.6&&fast>1.9,t('다리 박자가 실제 빠르기를 따른다'),[slow,fast]);}}}});

await part('④ 보스 새 3D',async()=>{const {stage}=require('../r1590/stage.cjs');const ART='assets/r1395/455-root-gatekeeper/walk_down4.webp';
 const open=async(kid='rootkeeper',name='뿌리의 문지기',zone='dist00')=>{const S=await stage({kid,room:{id:zone,layer:'STORY',enemies:[]},storage:{'storyworld.r1396.mob3d':'on'}}),e=S.boss({name}),d=S.draw;S.draw=(q,x,y={})=>d(q,x,{...(kid==='rootkeeper'?{path:ART}:{}),...y});if(!await S.ready(e))throw Error('모델을 읽지 못함');return {S,e};};
 const move=(S,e,v,sec,o={})=>{const n=Math.round(sec/dt),out=[],A=S.live().A;let p=null;for(let i=0;i<n;i++){e.moving=v>0;e.state=v>0?'move':'idle';e.x+=v*dt;e.moveDX=v*dt;e.moveDY=0;S.W.player.x=e.x+3;S.W.player.y=e.y;e.flash=o.hit&&i%Math.round(o.hit/dt)<8?.14-(i%Math.round(o.hit/dt))*dt:0;if(o.each)o.each(i);S.draw(dt,e);const L=S.live();out.push({pose:L.pose,speed:A.speed});}return out;};
 const c=(a,p)=>a.filter(q=>q.pose===p).length;
 {const {S,e}=await open();move(S,e,0,.5);move(S,e,2.39,.6);const r=move(S,e,2.39,3,{hit:.5});ok(c(r,'walk')===r.length,'쫓는 중에 0.5초마다 맞아도 걷기',[c(r,'hit'),r.length]);
  const L=S.live(),w=L.A.clips.walk||L.A.clips.walkS,need=2.39/(L.scale*w.m.speed);ok(r.at(-1).speed>=Math.min(2.6,need)-.05,'다리가 쫓는 빠르기를 따라간다',[r.at(-1).speed,need]);
  const f=move(S,e,3.96,1.5);ok(f.at(-1).speed<=2.61&&f.at(-1).speed>1.9,'광폭화 빠르기에서도 상한 2.6',f.at(-1).speed);
  const z=move(S,e,0,1);ok(c(z,'hit')===0,'걷다 멈춘 뒤 늦은 휘청 없음',c(z,'hit'));}
 {const {S,e}=await open();move(S,e,0,1);const r=move(S,e,0,.9,{hit:2});ok(c(r,'hit')>=20,'서서 맞으면 예전처럼 휘청',c(r,'hit'));}
 {const {S,e}=await open();move(S,e,0,1);const h=move(S,e,0,.1,{hit:2}),r=move(S,e,1.8,.8);ok(h.at(-1).pose==='hit'&&c(r.slice(12),'walk')===r.length-12,'휘청이다 걸으면 0.2초 안에 걷기',r.map(q=>q.pose[0]).join(''));}
 // 빈틈 자세: 빈틈 내내 걷기가 끼어들지 않고 한 자세로 버틴다. 긴 빈틈은 제 무릎 꿇기가 있는 모델이면 꿇기, 없으면 젖혀진 자세.
 // 짧은 빈틈에서 꿇을지 비틀거릴지는 보스 쪽 규칙(R1840·R1841 검사가 봄)이라 여기서는 둘 다 빈틈 자세로 본다
 for(const [kid,name,zone,sec] of [['rootkeeper','뿌리의 문지기','dist00',2.4],['rootkeeper','뿌리의 문지기','dist00',.8],['lucifer','루시퍼 · 가면 벗은 초천사','ep1a11',.8]]){const {S,e}=await open(kid,name,zone);move(S,e,1.8,.6);const L=S.live(),want=sec<2?['hit','kneel']:[L.A.clips.kneel?'kneel':'hit'];e.r1640Open=S.W.time+sec;const r=move(S,e,1.8,sec-.1),g=r.slice(2);ok(want.includes(g[0].pose)&&g.every(q=>q.pose===g[0].pose),name+': '+sec+'초 빈틈 자세('+want.join('·')+')가 걷기보다 먼저',r.map(q=>q.pose[0]).join(''));
  const z=move(S,e,1.8,2);ok(z.at(-1).pose==='walk',name+': '+sec+'초 빈틈이 끝나면 다시 걷기',z.map(q=>q.pose[0]).join(''));}
 {const {S,e}=await open();const r=move(S,e,.4,1.5);ok(r.at(-1).pose==='walk'&&r.at(-1).speed>=.35&&r.at(-1).speed<=.6,'느린 걸음은 느리게',r.at(-1));}});

await part('⑤ 2D 시트',()=>{
 const src=read('mob-dir-art-r1377.js');
 const I={path:'assets/test/tmob-idle.webp',rect:[0,0,200,400],body:300,bbox:[50,40,150,380]},D={enemies:{tmob:{idle:[I],cell:512,foot:488,cx:256,vis:340,sheets:{walk_side:{path:'assets/r1377/tmob/walk_side6.webp',n:6},walk_down:{path:'assets/r1377/tmob/walk_down4.webp',n:4},idle_side:{path:'assets/r1377/tmob/idle_side4.webp',n:4},hit_side:{path:'assets/r1377/tmob/hit_side3.webp',n:3}}}}};
 const make=(late=[])=>{const timers=[],w=box({RegExp,late,performance:{now:()=>0},setTimeout:f=>{timers.push(f);return 1;}});vm.runInContext(`var room={id:'dist01',layer:'STORY',enemies:[]},player={x:30,y:3},ctx={commands:[]};function addImage(){}
  function readyImage(p){if(late.some(q=>p.includes(q)))return {ready:false,image:null};const n=+(/(\\d+)\\.webp$/.exec(p)||[0,1])[1];return {ready:true,image:{src:p,naturalWidth:512*n,naturalHeight:512}};}function project(x,y){return {x:100+(x-y)*40,y:200+(x+y)*20};}
  function drawEnemy(e){const P=project(e.x,e.y);ctx.commands.push({kind:'image',key:'enemy:'+e.id,owner:{kind:'enemy'},image:{src:'x'},imageSize:[200,400],sourcePath:'assets/test/tmob-idle.webp',sourceRect:[0,0,200,400],style:{globalAlpha:1},points:[[P.x-25,P.y-95],[P.x+25,P.y-95],[P.x+25,P.y+5],[P.x-25,P.y+5]]});}`,w);
  vm.runInContext(read('move-dir-r974-data.js'),w);vm.runInContext(read('move-dir-r974.js'),w);w.__STORYWORLD_MOB_DIR_ART_R1377_DATA__=D;vm.runInContext(src,w);while(timers.length)timers.shift()();return w;};
 const E=()=>({id:'t1',nativeId:'tmob',name:'tmob',x:3,y:3,hp:9,maxHp:9,hitTimer:0,state:'chase',moving:true});
 const go=(w,e,v,sec,hit=0)=>{const out=[];for(let i=0;i<Math.round(sec/dt);i++){w.time+=dt;e.x+=v*dt*.7071;e.y-=v*dt*.7071;e.moving=v>0;e.hitTimer=hit&&i%30<8?.13:0;w.ctx.commands.length=0;w.drawEnemy(e);const k=w.ctx.commands.find(q=>q.key==='enemy:t1');out.push(k.sourcePath.split('/').pop()+'#'+Math.round(k.sourceRect[0]/512));}return out;};
 const holds=a=>{const h=[];let n=1;for(let i=1;i<a.length;i++)if(a[i]===a[i-1])n++;else{h.push(n*dt);n=1;}h.push(n*dt);return h.slice(1);};
 {const w=make(),e=E();go(w,e,0,.5);go(w,e,.48,.5);const r=go(w,e,.48,4),h=holds(r);ok(r.every(q=>/^walk_side6/.test(q)),'느리게 걸어도 걷는 시트',[...new Set(r)]);ok(Math.max(...h)<=.22,'0.48칸: 한 칸에 0.22초 넘게 멈추지 않는다',Math.max(...h));
  const c=r.map(q=>+q.split('#')[1]).filter((q,i,a)=>i===0||q!==a[i-1]);ok(c.every((q,i)=>i===0||q===(c[i-1]+1)%6),'칸이 차례로 넘어간다',c);}
 {const w=make(),e=E();go(w,e,0,.5);go(w,e,2.4,.5);const r=go(w,e,2.4,3),n=holds(r).length,want=2.4*3/.18;ok(Math.abs(n/want-1)<.1,'빠르면 걸은 거리에 맞춘 그대로(미끄럼 없음)',[n,want]);}
 {const w=make(),e=E();go(w,e,1.2,1);const r=go(w,e,0,1).slice(20);ok(r.every(q=>/^idle_side4/.test(q)),'서면 대기 시트',[...new Set(r)]);}
 // 맞은 순간(엔진 피격 0.14초)의 피격 시트는 R1439 가 정한 대로 두고, 그 뒤에는 곧바로 걷기로 돌아온다
 {const w=make(),e=E();go(w,e,0,.5);go(w,e,1.2,.5);const r=go(w,e,1.2,3,1);ok(r.every((q,i)=>i%30<8?/^hit_side3/.test(q):/^walk_side6/.test(q)),'걷는 중에 맞으면 피격은 맞은 0.13초뿐, 그 밖에는 내내 걷는 시트');}
 {const w=make(),e=E();go(w,e,0,.8);const r=go(w,e,0,.5,1);ok(r.filter(q=>/^hit_side3/.test(q)).length>=6,'서서 맞으면 피격 시트');}
 // 걷는 시트가 아직 안 읽혔을 때: 옛 엔진 그림(tmob-idle)으로 바뀌지 않고 이미 읽힌 새 그림을 붙든다(뿌리의 문지기가 걷기 시작할 때 두 장면 옛 그림)
 {const late=['walk_'],w=make(late),e=E();go(w,e,0,2);const r=go(w,e,1.2,.5);ok(r.every(q=>/^idle_side4/.test(q)),'걷는 시트를 기다리는 동안 서 있던 새 그림을 붙든다',[...new Set(r)]);
  late.length=0;const q=go(w,e,1.2,.5);ok(q.every(v=>/^walk_side6/.test(v)),'읽히면 바로 걷는 시트',[...new Set(q)]);}
 {const late=['walk_','hit_'],w=make(late),e=E();go(w,e,0,2);const r=go(w,e,0,.5,1);ok(r.every(q=>/^idle_side4/.test(q)),'피격 시트를 기다릴 때도 새 그림',[...new Set(r)]);}
 {const late=['idle_','hit_'],w=make(late),e=E(),r=go(w,e,0,2);ok(r.every(q=>/^walk_(side6|down4)/.test(q)),'서 있는 시트를 기다릴 때는 읽힌 다른 새 그림',[...new Set(r)]);}
 {const w=make(['idle_','walk_','hit_']),e=E(),r=go(w,e,0,2);ok(r.slice(-10).every(q=>/^tmob-idle/.test(q)),'아무것도 안 읽히면 예전처럼 엔진 그림으로 돌아온다(사라지지 않음)',[...new Set(r)]);}
 // 문턱의 거미(R974): 네 발 그림이 걸은 거리로만 넘어가 0.4칸이면 한 칸에 1초였다
 {const s=read('move-dir-r974.js'),a=s.indexOf('function track('),b=s.indexOf('\nconst busy',a),w=box({project:(x,y)=>({x:(x-y)*40,y:(x+y)*20})});vm.runInContext('const T=()=>time;function villagerDirection(){}\n'+s.slice(a,b),w);
  const run=(v,sec)=>{const e={x:0,y:0},q={wx:NaN,wy:NaN,move:0,lastT:-1,hx:0,hy:0,dir:'side',sideSg:1,seed:0,stride:0};let turn=0,p=0;for(let i=0;i<Math.round(sec/dt);i++){w.time+=dt;e.x+=v*dt;w.track(e,q);turn+=(q.stride-p+1)%1;p=q.stride;}return turn/sec;};
  ok(run(.4,4)>=.8,'거미 0.4칸: 초당 0.8바퀴 이상',run(.4,4));ok(Math.abs(run(3.2,4)-2)<.1,'거미 3.2칸: 걸은 거리 그대로',run(3.2,4));ok(run(0,2)===0,'거미가 서면 발도 선다');}});

await part('⑥ 연결',()=>{const top=path.resolve(R,'..'),T=f=>{try{return fs.readFileSync(path.join(top,f),'utf8');}catch(_){return '';}},html=T('r96/runtime-text/index.html'),at=f=>html.indexOf('<script src="./'+f+'"></script>');
 ok(at(PACE)>0,'게임 페이지가 불러온다');ok(at(PACE)>0&&['mob-3d-r1312.js','mob-3d-hf-r1410.js','boss3d-atelier-r1590.js'].every(f=>at(PACE)<at(f)),'3D 덧씌우기보다 먼저');
 ok(T('scripts/verify-r96-public.py').includes(PACE),'공개판 검증 목록');ok(T('.github/workflows/pages.yml').includes('r96/qa/r2380/r2380-cpu-check.cjs'),'CI 줄');ok(T('r96/runtime-text/'+PACE)===read(PACE)&&read(PACE).length>0,'배포본과 같은 내용');});
console.log(`R2380 CPU ${pass}/${pass+bad}`);process.exit(bad?1:0);})();
