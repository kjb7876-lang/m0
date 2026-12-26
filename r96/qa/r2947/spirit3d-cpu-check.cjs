// R2947 제미나이 원화로 지은 악성 사념체 일곱의 새 3D(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  사용자 2026-12-26 "추천한 열셋만"(제미나이 원화로 바꿀 이들) → 사념체 일곱: 한시우, 백태강, 백재인, 도겸, 의목사, 아린, 태경.
//  사념체의 고유 기술(R1462)은 엔진의 공격 기록 없이 e.r1462Cast 만 남긴다. 새 3D 몸도 그때 시전 동작을 하고, 기술이 터지는 순간과 동작의 터지는 순간이 맞아야 한다.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{stage,ROOT,RT}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},OFF={'storyworld.r1396.mob3d':'off'},dt=1/60,tick=()=>new Promise(r=>setImmediate(r));
const WHO={spiritHanSiwoo:['한시우','dist04','sz115-S03-6','sz115-S03-2'],spiritBaekTaegang:['백태강','dist04','sz115-S03-2','sz115-S03-6'],spiritBaekJaein:['백재인','dist04','sz115-S03-3','sz115-S03-6'],spiritDogyeom:['도겸','ep1a10','sz115-RA-3','sz115-RA-1'],spiritArin:['아린','ep1b08','sz115-S04-6','sz115-S04-9'],spiritTaegyeong:['태경','ep1b08','sz115-S04-9','sz115-S04-6'],spiritDoctorPastor:['의목사 A','ep1b01',null,null]};
const SRC=f=>fs.readFileSync(path.join(ROOT,'r96/client-source',f),'utf8');
const open=async(kid,o={})=>{const [nm,zone,sm]=WHO[kid],S=await stage({kid,room:o.room||{id:zone,layer:'STORY',enemies:[],...(sm?{samongR103:{zone:sm}}:{})},storage:o.storage||ON}),e=S.boss({name:nm+' 악성 사념체',boss:false,midboss:true,r1462:'SN',floatR1462:true,r1462Cast:null,...o.e});return [S,e,await S.ready(e,o.max||80)];};
const run=async(S,e,k,f)=>{for(let i=0;i<k;i++){S.draw(dt,e);f?.(i);await tick();}};
(async()=>{
 for(const [kid,[nm,zone,sm,other]] of Object.entries(WHO)){
  const [S,e,up]=await open(kid),L=S.live();ok(up,nm+': 제 방에서 새 3D 로 나옴');if(!up)continue;
  const glb=Object.keys(S.log.got).find(u=>/spirit/.test(u)),size=fs.statSync(path.join(RT,glb.replace(/\?.*/,''))).size;ok(size<8e5,nm+': 모델 0.8 MB 아래',size);
  const names=Object.keys(L.A.clips);ok(['idle','walk','atk1','atk2','cast','hit','death'].every(q=>names.includes(q)),nm+': 동작 일곱 갈래',names.length);
  await run(S,e,30);ok(S.finite(),nm+': 뼈 값이 온전함');
  // 고유 기술: 두 장면 안에 시전 동작, 터지는 순간(.5초)이 동작의 터지는 순간과 .07초 안
  const t0=S.W.time;e.r1462Cast={t0,t1:t0+1,rel:.5,sheet:'skill_cast_side',skill:'시험'};await run(S,e,3);ok(S.live().pose==='cast',nm+': 고유 기술에 시전 동작',S.live().pose);
  let at=NaN;await run(S,e,70,()=>{if(!Number.isFinite(at)&&S.W.time>=t0+.5-1e-6)at=S.live().A.t;if(S.W.time>=t0+1)e.r1462Cast=null;});const m=L.A.clips.cast.m;ok(Number.isFinite(at)&&at>0,nm+': 터지는 순간의 동작 시각',+(at||0).toFixed(3));
  ok(Math.abs(at-m.hit)<.07,nm+': 터지는 순간이 맞음',[+at.toFixed(3),m.hit]);
  await run(S,e,120);ok(S.live().pose!=='cast',nm+': 끝나면 제자리로',S.live().pose);ok(S.finite()&&!S.api.inspect().lastError,nm+': 오류 없음',S.api.inspect().lastError);
  // 다시 쓰면 다시 움직인다
  const t2=S.W.time;e.r1462Cast={t0:t2,t1:t2+1,rel:.5};await run(S,e,3);ok(S.live().pose==='cast',nm+': 다시 쓰면 다시 시전');e.r1462Cast=null;
  // 다른 구역과 2D 를 고른 사람
  if(other){const [,,b]=await open(kid,{room:{id:zone,layer:'STORY',enemies:[],samongR103:{zone:other}},max:25});ok(!b,nm+': 다른 구역에서는 2D');const [,,c]=await open(kid,{room:{id:zone,layer:'STORY',enemies:[]},max:25});ok(!c,nm+': 같은 지역의 이야기 방에서는 2D');}
  const [,,d]=await open(kid,{storage:OFF,max:25});ok(!d,nm+': 2D 를 고르면 2D');
 }
 // 경계: 터지기 전에 끊긴 기술, 깨진 값, 이미 지난 기술, 보통 공격
 {const [S,e,up]=await open('spiritHanSiwoo');if(up){const p=()=>S.live().pose;await run(S,e,20);const t0=S.W.time;e.r1462Cast={t0,t1:t0+1,rel:.5};await run(S,e,8);e.r1462Cast=null;await run(S,e,25);ok(p()!=='cast','터지기 전에 끊기면 그만둠',p());
  for(const v of [{},{t0:NaN,t1:1},{t0:S.W.time-9,t1:S.W.time-8,rel:.5},{t0:S.W.time,t1:undefined},0,'x']){e.r1462Cast=v;await run(S,e,6);ok(p()!=='cast'&&S.finite()&&!S.api.inspect().lastError,'깨졌거나 지난 값은 무시 '+JSON.stringify(v),p());}
  e.r1462Cast=null;await run(S,e,10);const a=e.attack={elapsed:0,angle:0,storyWorldPose5:null};let seen='';await run(S,e,50,()=>{a.elapsed+=dt;if(/^atk/.test(p()))seen=p();});e.attack=null;ok(/^atk[12]$/.test(seen),'보통 공격은 공격 동작',seen);
  // rel 이 없는 옛 기록은 .5초로 본다
  await run(S,e,120);const t3=S.W.time;e.r1462Cast={t0:t3,t1:t3+1};await run(S,e,3);ok(p()==='cast','터지는 때가 안 적힌 기록도 시전',p());}else ok(false,'한시우 무대');}
 // 영웅 쪽을 본다
 {const [S,e,up]=await open('spiritHanSiwoo');if(up){for(const [x,y] of [[6,0],[0,6],[-6,0]]){S.W.player.x=x;S.W.player.y=y;await run(S,e,30);const t=S.W.time;e.r1462Cast={t0:t,t1:t+1,rel:.5,angle:Math.atan2(y,x)};await run(S,e,28);const w=Math.atan2(x,y),d=Math.abs(Math.atan2(Math.sin(S.live().yaw-w),Math.cos(S.live().yaw-w)));ok(d<.35,'기술을 쓸 때 영웅 쪽을 봄 '+[x,y],+d.toFixed(2));e.r1462Cast=null;await run(S,e,100);}}}
 // 사몽 방에서는 몸을 꼭두각시 길(R161)로 그리는 사념체가 있다(백태강·백재인·도겸·아린·태경). 이름표가 달라도 새 3D 로 나오고 2D 몸은 남지 않는다
 for(const [kid,[nm]] of Object.entries(WHO))for(const own of ['r161:puppet:','r248:mob:']){const [S,e]=await open(kid,{max:0});let up=false;for(let i=0;i<80&&!up;i++){S.draw(dt,e,{own});await tick();up=S.live()?.quad?.visible===true;}
  const left=S.draw(dt,e,{own});ok(up&&!left.includes('body:'+e.id)&&!left.includes('r448:over:body:'+e.id)&&left.includes('body:other'),nm+': '+own+' 길로 그려도 새 3D',left.length);}
 {const [S,e]=await open('spiritArin',{max:0});for(let i=0;i<30;i++){S.draw(dt,e,{own:'모르는길:'});await tick();}const left=S.draw(dt,e,{own:'모르는길:'});ok(left.includes('body:'+e.id)&&!S.api.inspect().lastError,'모르는 이름표의 그림은 건드리지 않음',left.length);}
 // 엔진 쪽: 기록에 터지는 때를 함께 적는다
 ok(/r1462Cast=\{t0:now,t1:now\+k\.cast,rel:k\.release/.test(SRC('thoughtform-r1462.js')),'기술 기록에 터지는 때가 적힘');
 console.log(fail?`FAIL ${fail}/${n}`:`ALL PASS ${n}`);process.exit(fail?1:0);})().catch(e=>{console.error(e);process.exit(1);});
