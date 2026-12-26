// R2654 뿌리의 문지기: 허우적거리지 않는 때리기와 맞을 때의 밀림(Node, GPU 없음). 사용자 2026-12-26 "타격감과 모션정밀도 허우적거리는느낌".
//  게임이 부르는 그대로(e.attack 의 준비 시간)로 공격을 틀어, 화면에 서는 손·골반·발의 자리를 잰다. 길이는 모델 자(m).
//  ① 당긴 자세에서 멈춘다 ② 당긴 자리와 닿는 자리가 한눈에 다르다 ③ .10초 안에 친다 ④ 닿은 자세를 붙잡는다 ⑤ 당길 때도 칠 때도 되돌아가지 않는다 ⑥ 앞발을 내디디며 골반이 함께 나간다 ⑦ 치는 동안 그림을 바꾸지 않는다
'use strict';
const {stage}=require('../r1590/stage.cjs');
let n=0,fail=0;const ok=(c,m,x)=>{n++;if(!c)fail++;console.log((c?'ok  ':'FAIL')+' '+m+(x===undefined?'':' '+JSON.stringify(x)));};
const ON={'storyworld.r1396.mob3d':'on'},dt=1/60,r2=v=>+v.toFixed(3),K='rootkeeper',NAME='뿌리의 문지기',ZONE='dist00';
const start=async(o={})=>{const S=await stage({kid:K,room:{id:ZONE,layer:'STORY',enemies:[]},storage:ON,...o}),e=S.boss({name:NAME});S.W.player.x=e.x+2;S.W.player.y=e.y;await S.ready(e);S.run=(m,f)=>{for(let i=0;i<m;i++){S.draw(dt,e);if(f&&f(i)===false)return i;}return m;};S.W.settings={...(S.W.settings||{}),reducedMotion:true};/* 치기 직전의 떨림(.01 m)은 세계 시각에 따라 위상이 달라 잰 값이 실행마다 흔들린다: 떨림만 끄고 몸의 자리를 잰다 */S.run(40);return [S,e,S.live()];};
/** 화면 평면(카드)에서 본 뼈의 자리: 앞(영웅 쪽) +x, 위 +y */
const at=(S,L,b)=>{const p=S.bone(b),h=S.bone('hips');return [p.x,p.y,p.z,h.x,h.y,h.z];};
const spot=(S,L,b)=>{const B=L.A.bones[b];L.scene.updateMatrixWorld(true);const v=new S.T.Vector3().setFromMatrixPosition(B.matrixWorld);return L.scene.worldToLocal?v:v;};
const len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
/** 공격 한 번: 매 장면 [초(닿는 때 0), 손, 골반, 앞발, 그림] */
function strike(S,e,L,clip,W,dir,num){const P=S.W.player;P.x=e.x+1.4*Math.cos(dir);P.y=e.y+1.4*Math.sin(dir);S.run(120);L.alt=num;e.attack={angle:dir,elapsed:0,windup:W,duration:W+1.1,castWindup150:W};const o=[];let cls=null;
 S.run(Math.round((W+.6)/dt),()=>{if(L.act)o.push({t:e.attack.elapsed-W,hand:spot(S,L,L.A.cur.name.endsWith('B')?'handL':'handR'),hips:spot(S,L,'hips'),fL:spot(S,L,'ftL'),fR:spot(S,L,'ftR'),vis:L.A.set9||L.A.view,at:L.A.t,clip:L.A.cur.name});e.attack.elapsed+=dt;});
 e.attack=null;S.run(120);return o;}
const near=(o,t)=>o.reduce((a,b)=>Math.abs(b.t-t)<Math.abs(a.t-t)?b:a);
const path=(o,a,b)=>{let s=0,p=null;for(const q of o)if(q.t>=a&&q.t<=b){if(p)s+=len(p.hand,q.hand);p=q;}return s;};
(async()=>{const [S,e,L]=await start(),C=L.A.clips,T=S.T;
 const KIND=S.api.kinds;ok(!!KIND[K],'표에 있음');
 const D={옆:[-Math.PI/4,'S'],'옆(거울)':[Math.PI*3/4,'S'],앞:[Math.PI/4,'F'],뒤:[-Math.PI*3/4,'B']};
 for(const [side,[dir,cls]] of Object.entries(D))for(const [num,clip] of [[0,'atk1'],[1,'atk2']])for(const W of side==='옆'?[.55,.8,1.6]:[.8]){const o=strike(S,e,L,clip,W,dir,num),tag=`${side} ${clip} 준비 ${W}초`;if(!ok.call||!o.length){ok(false,tag+': 공격이 나옴');continue;}
  const nm=o[Math.floor(o.length/2)].clip;ok(nm===clip+cls,tag+': 제 동작',nm);
  const up=near(o,-.11),hit=near(o,0),still=path(o,-.24,-.105),hold=path(o,.02,.20),gapv=len(up.hand,hit.hand);
  ok(still<.16,tag+': 치기 직전 .13초 동안 당긴 자세에서 멈춤(m)',r2(still));
  ok(gapv>(cls==='F'?.55:1.05),tag+': 당긴 자리와 닿는 자리가 한눈에 다름(m)',r2(gapv));
  {/* 10%~90% 를 지나는 데 걸린 시간 */const tot=path(o,-.13,.01);let s=0,a=null,b=null,p=null;for(const q of o)if(q.t>=-.13&&q.t<=.012){if(p){s+=len(p.hand,q.hand);if(a===null&&s>tot*.1)a=p.t;if(b===null&&s>=tot*.9)b=q.t;}p=q;}ok(b-a<=.101,tag+': .10초 안에 침',r2(b-a));ok(tot>gapv*.98&&tot<gapv*2.4,tag+': 한 줄기로 침(지나간 길/곧은 거리)',r2(tot/gapv));}
  ok(hold<.42,tag+': 닿은 자세를 붙잡음(.18초 동안 손이 움직인 길, m)',r2(hold));
  {/* 당기는 동안 당긴 자리에서 다시 멀어진 몫: 앞으로 나갔다 돌아오는 헛손질 */let back=0,p=null;for(const q of o)if(q.t>-W*.62&&q.t<-.1){const d=len(q.hand,up.hand);if(p!==null&&d>p)back+=d-p;p=d;}ok(back<.12,tag+': 당기다가 풀리지 않음(m)',r2(back));}
  if(cls!=='F'){const go=Math.hypot(hit.hips.x-up.hips.x,hit.hips.z-up.hips.z);ok(go>.2,tag+': 골반이 함께 나감(m)',r2(go));}
  {const w=o.filter(q=>q.t>-.12&&q.t<.02),lift=Math.max(...['fL','fR'].map(f=>Math.max(...w.map(q=>q[f].y))-Math.min(...w.map(q=>q[f].y))));ok(lift>.03,tag+': 발을 들어 내디딤(m)',r2(lift));}
  if(cls==='S'){const c=C[nm];ok(!c.m.vis.some(([t])=>t>c.m.snap-.2&&t<c.m.hit+.2),tag+': 치는 동안 그림을 바꾸지 않음',c.m.vis.map(v=>v[0]));}}
 // ⑧ 큰 동작: 훑기도 같은 잣대(당겨 멈춤, .12초 안에 후려침, 붙잡음)
 {const c=C.sweep||C.sweepS;ok(!!c,'훑기 동작이 있음');const o=[];const P=S.W.player;P.x=e.x+1.4*Math.cos(-Math.PI/4);P.y=e.y+1.4*Math.sin(-Math.PI/4);S.run(100);S.api.act(e,'sweep');S.run(110,()=>{if(L.big)o.push({t:L.A.t-c.m.hit,hand:spot(S,L,'handR')});});const a=path(o,-.36,-.13),b=len(near(o,-.12).hand,near(o,0).hand),h=path(o,.03,.25);ok(a<.25&&b>1.05&&h<.3,'훑기: 당겨 멈추고, 후려치고, 붙잡음(m)',[r2(a),r2(b),r2(h)]);S.run(160);}
 // ⑨ 맞을 때 밀림: shove(적, dx, dz, 세기, 굳는 초)
 {const B=S.api;ok(typeof B.shove==='function','shove 가 있음');if(typeof B.shove==='function'){
  const P=S.W.player;P.x=e.x-1.4;P.y=e.y;S.run(120);const chest=()=>L.A.bones.chest.quaternion.toArray(),ang=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.reduce((s,v,i)=>s+v*b[i],0))))*180/Math.PI,xs=()=>{const q=L.g.position;return [q.x,q.z];};
  /** 밀고 나서 .5초: [굳은 동안 가장 크게 움직인 각도, 그 뒤 가장 크게 젖혀진 각도, 그림이 밀린 거리(칸)·방향] */
  const push=(dx,dz,p,h,m=30)=>{S.run(90);const x0=[L.x,L.y],b=ref();const r=B.shove(e,dx,dz,p,h);let hold=0,lean=0,off=[0,0],p0=null;const H=Math.round(Math.min(.15,h||0)/dt);S.run(m,i=>{const q=chest();if(i<H&&p0)hold=Math.max(hold,ang(p0,q));p0=q;lean=Math.max(lean,ang(b,q));const d=[L.x-e.x,L.y-e.y];if(Math.hypot(...d)>Math.hypot(...off))off=d;});return {r,hold,lean,off};};const ref=()=>chest();
  const a=push(1,0,2,.10);ok(a.r===true,'3D 로 보이는 보스면 true');ok(a.hold<.01,'굳는 동안 자세가 그대로(도)',r2(a.hold));ok(a.lean>4,'그 뒤 몸이 젖혀짐(도)',r2(a.lean));ok(a.off[0]>.02&&Math.abs(a.off[1])<Math.abs(a.off[0])*.3,'미는 쪽으로 밀림(칸)',a.off.map(r2));
  const b=push(-1,0,2,.10);ok(b.off[0]<-.02,'반대로 밀면 반대로',b.off.map(r2));const w=push(1,0,.8,.05);ok(w.lean<a.lean&&Math.hypot(...w.off)<Math.hypot(...a.off)&&w.off[0]>.005,'약하면 덜 밀림',[r2(w.lean),r2(w.off[0])]);S.run(120);ok(Math.hypot(L.x-e.x,L.y-e.y)<.004,'제자리로 돌아옴',r2(Math.hypot(L.x-e.x,L.y-e.y)));
  for(const q of [[NaN,0,1,.05],[0,0,1,.05],[1,0,NaN,.05],[1,0,-3,.05],[1,0,99,9],[1e9,1e9,1,NaN]]){let bad=null;try{const z=push(...q,12);bad=!Number.isFinite(L.x+L.y)||Math.hypot(...z.off)>.4;}catch(x){bad=String(x);}ok(!bad&&S.finite(),'이상한 값에도 몸이 성함 '+JSON.stringify(q),bad||undefined);}
  // 연달아 맞아도 쌓이지 않는다
  S.run(120);let far=0;for(let i=0;i<12;i++){B.shove(e,1,0,2,.05);S.run(5,()=>{far=Math.max(far,Math.hypot(L.x-e.x,L.y-e.y));});}ok(far<.35,'연달아 밀어도 넘치지 않음(칸)',r2(far));S.run(150);
  // 자동 밀림과 겹치지 않는다: 같은 한 대에 한 번만
  {S.run(60);L.cool=9;const c0=ref();e.flash=.2;let lone=0;S.run(24,()=>{lone=Math.max(lone,ang(c0,chest()));});e.flash=0;S.run(150);L.cool=9;const c1=ref();B.shove(e,1,0,.75,0);e.flash=.2;let both=0;S.run(24,()=>{both=Math.max(both,ang(c1,chest()));});e.flash=0;S.run(150);ok(both<lone*1.9+1.5,'자동 밀림을 대신함(도)',[r2(lone),r2(both)]);ok(lone>.5,'부르지 않으면 예전처럼 저절로 밀림',r2(lone));}
  // 보스가 치는 박자는 그대로
  {const run=f=>{P.x=e.x+1;P.y=e.y-1;S.run(120);L.alt=0;e.attack={angle:-Math.PI/4,elapsed:0,windup:.8,duration:1.9,castWindup150:.8};const o=[];S.run(70,i=>{if(f&&(i===20||i===40||i===46))B.shove(e,-1,1,2,.1);o.push(L.A.t);e.attack.elapsed+=dt;});e.attack=null;S.run(120);return o;},p=run(false),q=run(true),d=Math.max(...p.map((v,i)=>Math.abs(v-q[i])));ok(d<1e-6,'치는 중에 맞아도 닿는 때가 밀리지 않음(초)',d);}
  ok(B.shove(null,1,0,1,.05)===false&&B.shove({id:'x',name:'없는 몹',x:0,y:0,hp:1,maxHp:1},1,0,1,.05)===false,'모르는 적은 false');
  {const [S2,e2]=await start({storage:{'storyworld.r1396.mob3d':'off'}});ok(S2.api.shove(e2,1,0,1,.05)===false,'2D 로 보이면 false');}
  e.hp=0;S.run(20);const t0=L.A.t;ok(B.shove(e,1,0,2,.1)===false,'쓰러지는 중이면 false');S.run(6);ok(L.A.t>t0,'쓰러짐은 굳지 않음');}}
 ok(S.finite()&&!S.api.inspect().lastError,'오류 없음',S.api.inspect().lastError);
 console.log(`\nR2654 문지기 정밀도: ${n-fail}/${n}${fail?' 실패 '+fail:' 모두 통과'}`);process.exit(fail?1:0);
})().catch(e=>{console.log(String(e?.stack||e));process.exit(1);});
