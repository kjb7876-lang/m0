// R1841 모든 보스의 공통 몸짓(Node, GPU 없음): 기믹을 풀면 무릎 꿇기, 체력 65%·30% 의 포효, 등장, 때리는 순간의 무게. 새 모델 파일 없이 이미 있는 동작을 이어 붙여 짓는다.
//  사용자 2026-12-25 "특히 모션들 영웅 보스 몹들 최대한 aaa급에 가깝게 … 렉이랑 버그만 없게".
//  약속: 판정·피해·재사용 시간은 그대로. 포효하는 동안만 엔진의 쉼(e.rest)으로 서 있고, 하던 공격은 끊지 않는다.
'use strict';
const {stage}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,near=(a,b,e=.03)=>Math.abs(a-b)<=e;
/* 루시퍼·타락천사 기사는 R1847·R1848, 웃는 가면은 R2597 에서 제 큰 동작을 받았다(qa/r1843) → 네트워크 합창체(카드)와 순찰자(온몸 뼈대)로 잰다. R3120~R3157 로 합창체까지 제 큰 동작을 받아 카드 보스에는 공통 몸짓만 쓰는 이가 없다 → 합창체는 제 큰 동작(solo)을 뺀 모습으로 재어, 새 모델이 제 동작 없이 들어와도 공통 몸짓이 그대로 받쳐 주는지 지킨다(제 동작은 qa/r1843). R3221 로 순찰자도 제 큰 동작을 받아 같은 까닭으로 제 동작을 뺀 모습으로 잰다 */
const SET={lucifer:{name:'루시퍼 · 가면 벗은 초천사',zone:'ep1a11'},netchoir:{name:'네트워크 합창체',zone:'cult02'},patroller:{name:'순찰자',zone:'ep1a09',room:{samongR103:{zone:'sz115-S02-8'}}},rootkeeper:{name:'뿌리의 문지기',zone:'dist00'},gateframe:{name:'기억의 문 수호 프레임',zone:'u203'},memcensor:{name:'기계화 제12단계 기억 검열기',zone:'u204'}};
const start=async (kid,q=SET[kid])=>{const S=await stage({kid,room:{id:q.zone,layer:'STORY',enemies:[],...q.room},storage:ON}),e=S.boss({name:q.name});S.W.player.x=3;S.W.player.y=1;await S.ready(e);if(kid==='netchoir'||kid==='patroller'){const C=S.live().A.clips;for(const k in C)if(C[k].m.solo)delete C[k];}S.run=(m,f)=>{for(let i=0;i<m;i++){S.draw(dt,e);if(f&&f(i)===false)return i;}return m;};S.run(40);return [S,e,S.live()];};
const swing=(S,e,W=.8)=>{e.attack={angle:Math.atan2(S.W.player.y-e.y,S.W.player.x-e.x),elapsed:0,windup:W,duration:W+.9,castWindup150:W};};
(async()=>{
 for(const kid of ['netchoir','patroller']){const [S,e,L]=await start(kid),B=S.api,A=L.A,C=A.clips;
  if(typeof B.rage!=='function'||!B.act(e,'kneel',{hold:1})){ok(false,kid+': 공통 몸짓이 있음');continue;}S.run(260);
  // ① 무릎 꿇기: 쓰러짐의 앞부분만 쓰고, 버틴 만큼 머물고, 다시 선다
  {const r=B.act(e,'kneel',{hold:2}),t0=S.W.time;ok(r&&r.marks.down>.4&&r.marks.up>r.marks.down&&near(r.marks.up-r.marks.down,2),kid+': 무릎 꿇기의 때',r);
   let top=0,bad=0,held=0,jump=0,p=null;S.run(500,()=>{if(!L.big)return false;const el=S.W.time-t0;if(A.cur.base!=='death')bad++;top=Math.max(top,A.t);if(el>r.marks.down+.05&&el<r.marks.up-.05)held++;if(p!=null&&Math.abs(A.t-p)>.09)jump++;p=A.t;});
   ok(!bad&&top<C.death.dur*.75,kid+': 쓰러지기 전까지만',[bad,+top.toFixed(2),C.death.dur]);ok(held>100&&!jump,kid+': 버티는 동안 머물고 건너뛰지 않음',[held,jump]);ok(near(S.W.time-t0,r.dur,.08),kid+': 정한 길이에 끝남',[S.W.time-t0,r.dur]);S.run(4);ok(L.pose==='idle'||L.pose==='turn',kid+': 다시 섬',L.pose);ok(L.deadAt==null&&L.mat.userData.u9.uDis9.value===0,kid+': 재가 되지 않음');}
  // ② 포효: 모았다가 터지고 몸이 한 번 부풀었다가 제 크기로
  {const s0=L.g.scale.x,r=B.act(e,'roar'),t0=S.W.time;ok(r&&r.marks.roar>.3&&r.marks.roar<.8&&r.dur>1.2&&r.dur<2.4,kid+': 포효의 때',r);let lo=9,hi=0,at=0;S.run(300,()=>{if(!L.big)return false;const k=L.g.scale.x/s0;if(k<lo)lo=k;if(k>hi){hi=k;at=S.W.time-t0;}});ok(lo<.99&&hi>1.04&&hi<1.14&&at>r.marks.roar-.05&&at<r.marks.roar+.3,kid+': 움츠렸다가 터짐',[lo,hi,at]);S.run(40);ok(near(L.g.scale.x/s0,1,.01),kid+': 제 크기로 돌아옴',L.g.scale.x/s0);}
  // ③ 등장: 무릎 꿇은 채로 시작해 일어나 포효한다
  {const r=B.act(e,'intro'),t0=S.W.time;ok(r&&r.marks.rise>0&&r.marks.roar>r.marks.rise&&r.dur<4.5,kid+': 등장의 때',r);S.run(6);const a=A.t;ok(A.cur.base==='death'&&a>.3,kid+': 꿇은 자세로 시작',[A.cur.name,a]);S.run(400,()=>!!L.big);ok(near(S.W.time-t0,r.dur,.08),kid+': 끝까지',S.W.time-t0);}
  // ④ 기믹의 빈틈: 길면 무릎, 짧으면 예전처럼 비틀거린다
  {const t=S.W.time;e.r1640Open=t+3;S.run(30);ok(L.big?.clip==='kneel',kid+': 3초 빈틈은 무릎',L.pose);S.run(30);const h=A.cur.base;S.run(190);ok(h==='death'&&!L.big||L.big?.clip==='kneel',kid+': 빈틈이 끝나면 일어남',L.pose);S.run(120);ok(!L.big,kid+': 끝남');
   e.r1640Open=S.W.time+.9;S.run(10);ok(!L.big&&L.pose==='hit',kid+': 짧은 빈틈은 비틀거림',L.pose);S.run(200);ok(L.pose!=='hit',kid+': 비틀거림이 끝남',L.pose);}
  // ⑤ 화남(체력 65%·30%): 하던 공격을 끊지 않고 끝난 뒤에, 그동안 엔진이 쉰다
  {e.rest=0;swing(S,e);S.run(20,()=>{e.attack.elapsed+=dt;});ok(B.rage(e,1,{rest:true})===true&&!L.big&&!!L.act,kid+': 공격 중에는 기다림',L.pose);S.run(90,()=>{e.attack.elapsed+=dt;if(e.attack.elapsed>1.7){e.attack=null;return false;}});ok(!(e.rest>0),kid+': 기다리는 동안 쉼을 걸지 않음',e.rest);e.attack=null;S.run(60,()=>!L.big);ok(L.big?.clip==='roar'&&e.rest>.8&&e.rest<2,kid+': 공격이 끝나면 포효',[L.big?.clip,e.rest]);S.run(200);ok(!L.big,kid+': 포효가 끝남');
   e.rest=0;ok(B.rage(e,2,{rest:false})===true,kid+': 함께하기');S.run(20);ok(L.big?.clip==='roar'&&!(e.rest>0),kid+': 쉼 없이 몸짓만',e.rest);swing(S,e);S.run(4,()=>{e.attack.elapsed+=dt;});ok(!L.big&&!!L.act,kid+': 새 공격이 오면 포효를 접고 공격 동작',L.pose);e.attack=null;S.run(160);
   B.rage(e,1,{rest:true});e.rangedWindup=5;S.run(270);ok(!L.big,kid+': 4초 안에 틈이 없으면 그만둠');e.rangedWindup=0;S.run(200);ok(!L.big&&L.pose!=='roar',kid+': 뒤늦게 나오지 않음',L.pose);
   B.act(e,'intro');ok(B.rage(e,1)===false,kid+': 다른 큰 동작 중이면 하지 않음');S.run(400);}
  // ⑥ 때리는 순간의 무게: 닿는 때는 그대로, 닿은 자세로 잠깐 멈추고, 몸이 앞으로 쏠렸다가 제자리로
  {swing(S,e,.8);const m=()=>A.cur.m;let hitT=null,stay=0,far=0,t9=null;const x0=e.x,y0=e.y;S.run(140,()=>{e.attack.elapsed+=dt;const el=e.attack.elapsed;if(L.act&&m().hit){if(near(el,.8,.009))hitT=A.t-m().hit;if(el>.8&&A.t-m().hit<.012)stay++;far=Math.max(far,Math.hypot(L.x-x0,L.y-y0));}if(el>1.7){e.attack=null;return false;}});
   ok(hitT!=null&&Math.abs(hitT)<.02,kid+': 닿는 때가 판정과 같음',hitT);ok(stay>=2&&stay<=8,kid+': 닿은 자세로 잠깐 멈춤(장면 수)',stay);ok(far>.05&&far<.4,kid+': 앞으로 쏠림',far);S.run(80);ok(Math.hypot(L.x-x0,L.y-y0)<.004,kid+': 제자리로',Math.hypot(L.x-x0,L.y-y0));}
  // ⑦ 처치: 큰 동작 사이에 죽어도 곧바로 쓰러지고, 자리가 밀리지 않는다
  {B.act(e,'roar');S.run(32);const x=e.x,y=e.y;e.hp=0;S.run(5);ok(L.pose==='death'&&!L.big,kid+': 포효 중 처치',L.pose);S.run(60);ok(Math.hypot(L.x-x,L.y-y)<1e-6&&near(L.g.scale.x,L.scale,1e-6),kid+': 쓰러진 자리·크기 그대로',[L.x-x,L.y-y]);}
  ok(S.finite()&&!B.inspect().lastError,kid+': 오류 없음',B.inspect().lastError);}
 // ⑧ 제 동작이 있는 보스(뿌리의 문지기)는 제 것을 쓴다. 싸움 쪽이 막 부른 뒤의 화남은 겹치지 않는다
 {const [S,e,L]=await start('rootkeeper'),B=S.api;const r=B.act(e,'kneel',{hold:1});S.run(2);ok(r&&L.A.cur.name==='kneelS','문지기: 제 무릎 꿇기',L.A.cur.name);S.run(300);B.act(e,'form1');S.run(2);ok(typeof B.rage!=='function'||B.rage(e,1)===false,'문지기: 이미 변신 중이면 화남은 겹치지 않음');S.run(300);if(typeof B.rage==='function'){ok(B.rage(e,2)===true,'문지기: 아무도 부르지 않은 전환');S.run(4);ok(L.big?.clip==='form2'&&L.A.form===2,'문지기: 화나면 제 변신',[L.big?.clip,L.A.form]);S.run(300);}ok(!B.inspect().lastError,'문지기: 오류 없음',B.inspect().lastError);}
 // ⑨ 못 부르는 때: 2D 이거나 죽었거나 모르는 이름
 {const [S,e]=await start('lucifer'),B=S.api;ok(B.act(e,'춤')===null&&B.act({},'roar')===null&&(!B.rage||B.rage({},1)===false),'모르는 이름·모르는 적');e.hp=0;S.run(3);ok(B.act(e,'roar')===null&&(!B.rage||B.rage(e,1)===false),'죽은 보스');}
 // ⑩ 내리치는 시전을 가진 보스는 치켜든 자세에서 포효한다(내리친 뒤의 웅크린 자세가 아니라)
 for(const [kid,up] of [['gateframe',true],['memcensor',true],['lucifer',false]]){const [S,e,L]=await start(kid),A=L.A,m=A.clips.cast.m,r=S.api.act(e,'roar'),t0=S.W.time;let top=0,mid=null,p=null,jump=0;S.run(300,()=>{if(!L.big)return false;const el=S.W.time-t0;top=Math.max(top,A.t);if(mid===null&&el>r.marks.roar+.3)mid=A.t;if(p!=null&&Math.abs(A.t-p)>.2)jump++;p=A.t;});
  ok(up?top<=m.snap+.001&&near(mid,m.snap,.08):top>m.hit&&near(mid,m.hit,.12),kid+(up?': 치켜든 자세로 포효':': 터진 자세로 포효'),[top,mid,m.snap,m.hit]);ok(!jump,kid+': 포효가 건너뛰지 않음',jump);S.run(30);ok(!L.big&&S.finite(),kid+': 포효가 끝남');}
 /* ⑬ 심사 지적(R2598): 순찰자는 한 발로 매달린 듯 치켜들지 않고 선 채로 고개만 천천히 들고, 역전 관리자는 가슴을 덜 젖혀 머리가 어깨판에 숨지 않고, 장부감시자는 뒤로 눕기 전에 멈춘다. 다른 보스는 그대로 */
 {const Q={patroller:SET.patroller,reversal:{name:'제14단계 역전 관리자',zone:'u205'},ledgerWatcher:{name:'금고 장부감시자',zone:'ep1b06'},netchoir:SET.netchoir,gateframe:SET.gateframe},R={};for(const kid in Q){const [S,,L]=await start(kid,Q[kid]);R[kid]=[S.W.BOSS_SYN_R1841.make,L.A.clips];}
  const scan=(kid,name)=>{const [make,C]=R[kid],q=make(kid,C,name,name==='kneel'?1.4:undefined),o={clips:new Set,chest:0,head:0,lean:0,top:0,dur:q.dur,hit:q.hit,marks:q.marks};let p=null,j=0;for(let el=0;el<=q.dur;el+=dt){const a=q.at(el);o.clips.add(a.c);for(const k of ['chest','head','lean'])o[k]=Math.min(o[k],a[k]);if(name==='kneel')o.top=Math.max(o.top,a.t);if(p)j=Math.max(j,Math.abs(a.head-p.head),Math.abs(a.chest-p.chest));p=a;}o.jump=j;o.clips=[...o.clips];return o;};
  for(const nm of ['roar','form2']){const a=scan('patroller',nm),b=scan('reversal',nm),c=scan('gateframe',nm),d=scan('netchoir',nm);ok(a.clips.join()==='idle'&&a.head<-6&&a.head>-15&&a.lean>-4&&a.jump<4,'순찰자 '+nm+': 선 채로 고개를 든다',a);ok(b.chest>-8.5&&b.chest<-3&&b.head<-10,'역전 관리자 '+nm+': 가슴을 절반만 젖힘',b);ok(c.chest<-11&&c.clips.join()==='cast'&&d.chest<-11&&d.clips.join()==='cast','다른 보스 '+nm+': 그대로',[c.chest,d.chest]);ok(near(a.hit,d.hit+.04,1e-6)||near(a.hit,d.hit,1e-6),'순찰자 '+nm+': 터지는 때는 그대로',[a.hit,d.hit]);}
  const k=scan('ledgerWatcher','kneel'),g=scan('gateframe','kneel');ok(k.top>.25&&k.top<.5,'장부감시자: 눕기 전에 멈춤',k.top);ok(near(k.marks.down,g.marks.down,1e-9)&&near(k.dur,g.dur,1e-9),'장부감시자: 무릎의 때는 그대로',[k.marks,g.marks]);}
 // ⑪ 처음 마주친 인사(0): 모습도 화남도 그대로 두고 포효만. 싸움 쪽이 등장을 부르면 기다리던 인사는 버린다
 {const [S,e,L]=await start('rootkeeper'),B=S.api;ok(B.rage(e,0)===true,'인사: 받아 줌');S.run(4);ok(L.big&&!/^form/.test(L.big.clip)&&!B.form(e)&&!L.rg,'인사: 변신하지 않음',[L.big?.clip,B.form(e),L.rg]);S.run(300);e.attack={elapsed:0};B.rage(e,0);e.attack=null;const r=B.act(e,'intro');ok(r&&!L.rage,'인사: 등장이 대신함',L.rage);}
 // ⑫ 싸움의 전환(boss-stage-r1641)이 화남을 부른다: 보스마다 전환마다 한 번, 혼자일 때만 쉼, 3D 가 없거나 고장 나도 싸움은 그대로
 {const {world}=require('../r1640/world.cjs'),F={files:['boss-gimmick-data-r1640.js','boss-stage-r1641.js'],canon:true};
  const go=(o={},api)=>{const log=[],x=world({...F,zone:'dist00',...o,win:{__STORYWORLD_BOSS3D_R1590__:api===undefined?{rage:(e,n,q)=>{log.push([e.nativeId,n,q?.rest===true]);return true;}}:api}}),e=x.E.mk('dist00-boss',18,15,{cd:99});x.E.hit(e,1);x.run(3);const hello=log.length;e.hp=640;x.run(1);const one=log.length;e.hp=500;x.run(1);e.hp=290;x.run(1);e.hp=200;x.run(1);return {log,hello,one,ph:x.st.inspect().stats.phases,err:x.st.inspect().lastError||x.st.inspect().stats.errors||0};};
  const a=go();ok(a.hello===1&&a.log[0]?.[1]===0,'전투: 처음 마주치면 인사 한 번',a.log);ok(a.one===2&&a.log[1]?.[1]===1,'전투: 65% 에서 화남 1',a.log);ok(a.log.length===3&&a.log[2]?.[1]===2,'전투: 30% 에서 화남 2, 더는 없음',a.log);ok(a.log.length&&a.log.every(l=>l[0]==='dist00-boss'&&l[2]),'전투: 혼자일 때는 쉼과 함께',a.log);
  const c=go({coop:'host'});ok(c.log.length===3&&c.log.every(l=>!l[2]),'전투: 함께할 때는 쉼 없이',c.log);
  const off=go({store:{'storyworld.r1641.stage':'{"on":false}'}});ok(!off.log.length,'전투: 연출을 끄면 부르지 않음',off.log);
  {const log=[],x=world({...F,zone:'ep1b02',win:{__STORYWORLD_BOSS3D_R1590__:{rage:(e,n,q)=>{log.push([e.nativeId,n,q?.rest===true]);return true;}}}}),q=x.E.mk('mb-ep1b02',18,15,{boss:false,midboss:true,cd:99});x.E.mk('b02-boss',28,28,{cd:99});x.E.hit(q,1);x.run(3);q.hp=520;x.run(1);const early=log.length;q.hp=490;x.run(1);q.hp=200;x.run(2);ok(log.length===2&&early===1&&log[0][1]===0&&log[1][1]===1,'전투: 중간보스는 인사 한 번과 체력 절반에서 한 번',log);}
  const no=go({},null),bad=go({},{rage(){throw Error('고장');}}),old=go({},{});ok(no.ph===2&&bad.ph===2&&old.ph===2&&!bad.err&&!no.err&&!old.err,'전투: 3D 가 없거나 고장 나도 전환은 그대로',[no,bad,old].map(q=>[q.ph,q.err]));}
 console.log(`\nR1841 공통 몸짓: ${n-fail}/${n}${fail?' 실패 '+fail:' 모두 통과'}`);process.exit(fail?1:0);
})().catch(e=>{console.log(String(e?.stack||e));process.exit(1);});
