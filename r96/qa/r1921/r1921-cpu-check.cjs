// R1921 6~8부 새 3D 보스: 이름이 같은 일반 몹과 섞여도 보스만 새 3D 로 나오는지(Node, GPU 없음). 무대는 r1590 것을 그대로 쓴다.
//  실제 게임에서 뽑은 적 목록(2026-12-24): hando01 의 중간보스 mb-hando01 과 일반 몹 h101-s2 다섯 마리가 모두 「의존 신호 포식자」다. hando02(h102-s2)·hando03(h103-s1)도 같다.
//  이름만 보면 일반 몹이 먼저 보일 때 그 몹이 보스 모델을 차지하고 중간보스는 2D 로 남는다 → 표의 who 가 가른다.
'use strict';
const {stage}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,room=z=>({id:z,layer:'STORY',enemies:[]});
/** kid 표 이름, mob 이름이 같은 일반 몹의 nativeId, boss 중간보스의 nativeId, art 2D 그림 */
const TWIN=[{kid:'signaldevourer',zone:'hando01',name:'의존 신호 포식자',mob:'h101-s2',boss:'mb-hando01',art:'assets/r1395/109-hando01-dependence-signal-devourer/walk_side6.webp'},
 {kid:'corecarrier',zone:'hando02',name:'코어 운반 집행자',mob:'h102-s2',boss:'mb-hando02',art:'assets/r1390/01-core-carrier-executor/walk_side6.webp'},
 {kid:'phantomreplica',zone:'hando03',name:'환수검 모조체',mob:'h103-s1',boss:'mb-hando03',art:'assets/r1395/463-phantom-blade-replica/walk_side6.webp'}];
(async()=>{
 for(const q of TWIN){const t=m=>q.zone+' '+q.name+': '+m,ex={path:q.art};
  const open=async()=>{const S=await stage({kid:q.kid,room:room(q.zone),storage:ON}),mob=S.boss({id:q.zone+':'+q.mob,nativeId:q.mob,name:q.name,boss:false,x:2,y:2});return {S,mob};};
  const spin=async(S,list,k=80)=>{let l=[];for(let i=0;i<k;i++){S.W.time+=dt;S.pump();const c=list.flatMap((e,j)=>S.cmds(e,ex).filter(o=>j===0||String(o.owner?.id)==='enemy:'+e.id||String(o.key).endsWith('body:'+e.id)));S.r.render({time:S.W.time,commands:c});l=S.r.commands.drawn.map(o=>o.key);await new Promise(r=>setImmediate(r));}return l;};
  // ① 일반 몹 혼자: 2D 그대로, 보스 자리도 비어 있음
  {const {S,mob}=await open(),l=await spin(S,[mob]);ok(l.includes('body:'+mob.id)&&!S.card()?.visible&&S.api.takes(mob)===false,t('이름이 같은 일반 몹은 2D 그대로'),{takes:S.api.takes(mob),card:!!S.card()?.visible});}
  // ② 함께 있을 때: 어느 쪽이 먼저 그려져도 보스만 새 3D
  for(const first of ['일반 몹','보스']){const {S,mob}=await open(),e=S.boss({id:q.zone+':'+q.boss,nativeId:q.boss,name:q.name,midboss:true}),l=await spin(S,first==='보스'?[e,mob]:[mob,e]);
   ok(!l.includes('body:'+e.id)&&l.includes('body:'+mob.id)&&!!S.card()?.visible&&S.live()?.eid===e.id,t((first==='보스'?'보스가':'일반 몹이')+' 먼저 그려져도 중간보스만 새 3D'),{보스2D:l.includes('body:'+e.id),일반몹2D:l.includes('body:'+mob.id),누구:S.live()?.eid});}
  // ③ 일반 몹과 먼저 싸우다가 중간보스를 만나도 바로 새 3D
  {const {S,mob}=await open();await spin(S,[mob],40);const e=S.boss({id:q.zone+':'+q.boss,nativeId:q.boss,name:'중간보스 · '+q.name,midboss:true}),l=await spin(S,[mob,e],40);ok(!l.includes('body:'+e.id)&&l.includes('body:'+mob.id),t('일반 몹과 싸운 뒤 만나도 중간보스는 새 3D'),S.live()?.eid);}
  // ④ 경계: nativeId 가 없거나 깨진 값이면 지금처럼 이름으로 본다(오류 없이)
  for(const v of [undefined,null,'',NaN,7]){const S=await stage({kid:q.kid,room:room(q.zone),storage:ON}),e=S.boss({id:'b1',nativeId:v,name:q.name}),l=await spin(S,[e]);ok(!l.includes('body:b1')&&S.api.inspect().stats.errors===0,t('nativeId '+String(v)+' 이면 이름으로'),S.api.inspect().lastError||undefined);}}
 // 앞으로 내지른 집게는 화면에서 발밑보다 아래로 내려온다. 동작에 sink 를 적으면 그동안만 바닥을 낮춰, 집게 끝이 바닥에 눕혀져 일자로 눌리지 않게 한다.
 for(const [kid,zone,mid,보스,이름,angle,want] of [
  ['signaldevourer','hando01','mb-hando01','의존 신호 포식자','앞을 보고 칠 때',Math.PI/4,.5],['signaldevourer','hando01','mb-hando01','의존 신호 포식자','옆을 보고 칠 때',-Math.PI/4,.2],
  ['chipfirewall','cult01','c101-mid','칩 제단 방화벽','앞을 보고 칠 때',Math.PI/4,.6],
  // 경계: sink 를 적지 않은 동작(코어 운반 집행자의 옆 공격)은 바닥이 그대로
  ['corecarrier','hando02','mb-hando02','코어 운반 집행자','옆을 보고 칠 때',-Math.PI/4,0]]){const S=await stage({kid,room:room(zone),storage:ON}),e=S.boss({id:zone+':'+mid,nativeId:mid,name:보스});await S.ready(e);const L=S.live(),fl=()=>-L.mat.userData.u9.uFloor9.value/L.scale;for(let i=0;i<30;i++)S.draw(dt,e);const before=fl();
  const a=e.attack={elapsed:0,angle,shape154:{windup:.7}};let top=-9,clip='';for(let i=0;i<54;i++){a.elapsed+=dt;S.draw(dt,e);if(fl()>top){top=fl();clip=L.A.cur.name;}}e.attack=null;for(let i=0;i<200;i++)S.draw(dt,e);
  ok(Math.abs(top-want)<.02&&Math.abs(before)<.02&&Math.abs(fl())<.02,보스+': '+이름+' 바닥 '+want+' m 낮추고 끝나면 제자리',{전:+before.toFixed(3),치는동안:+top.toFixed(3),뒤:+fl().toFixed(3),clip});}
 // 회귀: who 를 적지 않은 보스는 nativeId 가 무엇이든 이름만 본다
 {const S=await stage({storage:ON}),e=S.boss({nativeId:'l301-any'});ok(await S.ready(e)&&S.api.takes(e)===true,'who 가 없는 보스(타락천사 기사)는 예전 그대로');}
 console.log(JSON.stringify({n,fail}));process.exitCode=fail?1:0;})().catch(e=>{console.log('FAIL',e);process.exitCode=1;});
