/* R1676 싸움 읽힘 — 겹겹이 쌓인 이펙트가 적 몸을 덮어 누가 치려는지 안 보이던 것을 막는다.
 * 사용자 2026-12-23 "타격감·잔상·파편·스플래시가 캐릭터와 적의 동작을 가리지 않고(과도한 화이트아웃·겹침 방지) 전투 읽힘을 높이도록 조율하라".
 *  · 실제 전투를 재 보니(환도 자동 전투, 중앙 코어 이주실·교주가 기다리는 전쟁·금이 간 안경, 곁의 적 1,300여 번) 적의 6%가 이펙트에 40% 넘게 덮였다.
 *    R1369·R1475 는 이펙트 한 장마다, R1556 은 더해지는 흰빛만 본다. 연타로 튐 그림이 네댓 장 쌓이는 합은 아무도 보지 않았다.
 *  · 그 둘이 다듬은 뒤, 살아 있는 몸마다 위에 그려지는 이펙트가 실제로 가리는 비율(그림 알파 × 투명도)의 합을 재고 상한을 넘으면 옅게 한다.
 *      적: 맞은 첫 .1초 .6 → 평소 1/3, 공격을 준비하는 동안 1/4(맞는 순간도 .45) · 영웅: 1/2. 이펙트 불투명도 설정(R1271, 기본 .666)을 따라 함께 움직인다.
 *      연타가 번쩍임을 계속 열어 두지 않게, 한 번 번쩍인 뒤 .35초 안의 다음 타격은 평소 상한을 쓴다.
 *  · 고르게 옅게 하면 뿌연 안개가 되므로, 가장 새 이펙트부터 상한까지 살리고 먼저 나온 것을 크게 낮춘다(타격 한 방은 또렷하다).
 *  · 보스·중간보스의 위험 예고, 바닥에 붙은 그림, 몸 뒤 그림, 영웅 비침(R350), 글자, 몸은 손대지 않는다(R1695: 환도 먹 획처럼 r350 표시만 빌린 이펙트는 센다). 알파를 낮추기만 하고 자리·크기·칸·판정·피해는 그대로.
 *  · 종이·흰옷처럼 옅은 몸 14종은 엔진의 번쩍임(밝기 1.8배)에 새하얗게 타 버린다 → 그 번쩍임만 뺀다(밀림·멈칫·떨림은 그대로).
 *  R1369 가 그리기 직전에 부른다. 끄기: localStorage['storyworld.r1676.bodyRead']='off'. 점검: window.__STORYWORLD_BODY_READ_R1676__.inspect() */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BODY_READ_R1676__)return;
const REV='R1676-body-read-1',KEY='storyworld.r1676.bodyRead',NX=6,NY=8,M=16,BUDGET=8,GUESS=.35,PEAK=.1,FADE=.16,REARM=.35,TRIM=.2,TOUCH=.1,fin=Number.isFinite;
let on=true;try{on=localStorage.getItem(KEY)!=='off';}catch(_){}
const stats={frames:0,bodies:0,limited:0,softened:0,maps:0,errors:0};let veiled=0;let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,240);};
const level=()=>{try{const v=+window.__STORYWORLD_HIT_TRANSLUCENT_R1271__?.level?.();return fin(v)&&v>0?Math.min(1,v):.666;}catch(_){return .666;}};

// 그림 칸이 실제로 불투명한 곳(16×16). 한 장면에 새로 재는 것은 BUDGET 개까지, 아직 못 잰 칸은 GUESS
const maps=new WeakMap();let cv=null,budget=0;
const AHEAD=()=>window.__STORYWORLD_DECODE_AHEAD_R1714__,canRead=im=>{const A=AHEAD();return !A?.ready||A.ready(im);},readTo=(g,...a)=>{const A=AHEAD();if(A?.read)A.read(g,...a);else g.drawImage(...a);};/* R1718: 아직 안 풀린 그림은 뒤에서 풀릴 때까지 '아직 모름'으로 지나간다 */
/* 칸의 열쇠: 자리가 모두 0~8191 사이 정수면 네 수를 13자리씩 이어 붙인 수 하나, 아니면 글자 */
const slot=v=>v>=0&&v<8192&&Number.isInteger(v),cellKey=r=>r.length===4&&slot(r[0])&&slot(r[1])&&slot(r[2])&&slot(r[3])?((r[3]*8192+r[2])*8192+r[1])*8192+r[0]:r.join(',');
function alphaMap(c){const im=c.image,r=c.sourceRect;if(!im||typeof im!=='object'||!Array.isArray(r)||c.mutable)return null;let m=maps.get(im);if(!m)maps.set(im,m=new Map());const k=cellKey(r),had=m.get(k);if(had!==undefined)return had;if(budget<=0||!canRead(im))return null;budget--;let out=null;
 try{if(!cv){cv=document.createElement('canvas');cv.width=cv.height=M;}const g=cv.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,M,M);readTo(g,im,r[0],r[1],r[2],r[3],0,0,M,M);const d=g.getImageData(0,0,M,M).data;out=new Float32Array(M*M);for(let i=0;i<M*M;i++)out[i]=d[i*4+3]/255;stats.maps++;}catch(e){out=null;fail(e);}
 if(m.size>400)m.clear();m.set(k,out);return out;}
/* 화면 점 → 그림 칸. 기울거나 뒤집힌 네모도 네 귀퉁이로 푼다. 겹침을 셀 때 쓰는 자리(a: 투명도, k: 남길 몫, map: 그림 칸, age: 나이)도 함께 둔다 */
const corner=q=>Array.isArray(q)&&fin(q[0])&&fin(q[1]);
function frame(c,a=1,i=0){const P=c?.points;if(c?.kind!=='image'||!Array.isArray(P)||P.length!==4)return null;const p0=P[0],p1=P[1],p2=P[2],p3=P[3];if(!corner(p0)||!corner(p1)||!corner(p2)||!corner(p3))return null;
 const x=p0[0],y=p0[1],ux=p1[0]-x,uy=p1[1]-y,vx=p3[0]-x,vy=p3[1]-y,D=ux*vy-uy*vx;if(!(Math.abs(D)>1e-6))return null;
 return{c,x,y,ux,uy,vx,vy,D,x0:Math.min(x,p1[0],p2[0],p3[0]),x1:Math.max(x,p1[0],p2[0],p3[0]),y0:Math.min(y,p1[1],p2[1],p3[1]),y1:Math.max(y,p1[1],p2[1],p3[1]),a,k:1,i,order:fin(c.order)?c.order:i,map:undefined,age:NaN};}
function sample(f,map,x,y){if(x<f.x0||x>f.x1||y<f.y0||y>f.y1)return 0;const dx=x-f.x,dy=y-f.y,u=(dx*f.vy-dy*f.vx)/f.D,v=(f.ux*dy-f.uy*dx)/f.D;if(u<0||v<0||u>=1||v>=1)return 0;return map?map[(v*M|0)*M+(u*M|0)]:GUESS;}

// 몸마다: 지금 허락되는 가림
const seen=new WeakMap();
const winding=e=>!!(e.attack&&!e.attack.storyWorldPose5&&!e.attack.committed)||e.rangedWindup>0||e.r1210?.mode==='windup';
function capOf(e,hero,t,X){if(hero)return X*.75;let s=seen.get(e);if(!s||t<s.t){s={hp:e.hp,at:-9,t};seen.set(e,s);}if(e.hp<s.hp-1e-6&&t-s.at>REARM)s.at=t;s.hp=e.hp;s.t=t;
 const w=winding(e),rest=X*(w?.375:.5),top=X*(w?.675:.9),age=t-s.at;return age<=PEAK?top:age>=FADE?rest:top+(rest-top)*(age-PEAK)/(FADE-PEAK);}
function owners(cmds,classify){const E=[],R=(()=>{try{return typeof room==='object'&&room&&Array.isArray(room.enemies)?room.enemies:[];}catch(_){return[];}})(),P=(()=>{try{return typeof player==='object'?player:null;}catch(_){return null;}})(),best=new Map();
 for(let i=0;i<cmds.length;i++){const c=cmds[i],o=c?.owner,k=o?.kind;if(k!=='enemy'&&k!=='hero'||o.groundAligned===true||c.kind!=='image'||!(( c.style?.globalAlpha??1)>.5))continue;if(classify(c)!==null)continue;const f=frame(c,1,i);if(!f||f.x1-f.x0<14||f.y1-f.y0<18)continue;
  let who=null;if(k==='hero')who=P;else{let d=.3;for(let n=0;n<R.length;n++){const e=R[n];if(!(e.hp>0))continue;const q=Math.abs(e.x-o.x)+Math.abs(e.y-o.y);if(q<d){d=q;who=e;}}}if(!who)continue;
  const area=(f.x1-f.x0)*(f.y1-f.y0),b=best.get(who);if(!b||area>b.area)best.set(who,{e:who,f,area,hero:k==='hero'});}
 for(const b of best.values())E.push(b);return E;}

/* 다시 쓰는 자리: 몸 위의 점(x·y), 점마다 남은 틈(Q), 이펙트마다 점을 가리는 양(A, 한 장에 POINTS 칸) */
const POINTS=NX*NY,PX=new Float64Array(POINTS),PY=new Float64Array(POINTS),Q=new Float64Array(POINTS);let A=new Float32Array(POINTS*64);
const covered=N=>{let s=0;for(let n=0;n<N;n++)s+=1-Q[n];return s/N;};
function limit(cmds,o={}){if(!on||!Array.isArray(cmds)||!cmds.length)return 0;const classify=typeof o.classify==='function'?o.classify:()=>null,ageOf=typeof o.ageOf==='function'?o.ageOf:()=>NaN,t=fin(o.t)?o.t:0;budget=BUDGET;
 try{const F=[];for(let i=0;i<cmds.length;i++){const c=cmds[i],w=c?.owner;if(!w||c.kind!=='image'||w.groundAligned===true||w.r350&&!(w.r1034Ink||w.r945Sweep||w.r945Orchid)||typeof w.id==='string'&&w.id.startsWith('r350'))continue;const a=fin(c.style?.globalAlpha)?c.style.globalAlpha:1;if(!c.style||a<=.02)continue;const cat=classify(c);if(cat===null||cat===undefined||cat==='danger')continue;const f=frame(c,a,i);if(f)F.push(f);}
  if(F.length<2)return 0;stats.frames++;const X=level(),B=owners(cmds,classify);if(!B.length)return 0;
  const L=[],rows=[];
  for(let m=0;m<B.length;m++){const b=B[m],bf=b.f,{x0,x1,y0,y1}=bf,w=x1-x0,h=y1-y0;L.length=rows.length=0;for(let j=0;j<F.length;j++){const f=F[j];if((f.order>bf.order||f.order===bf.order&&f.i>bf.i)&&f.x0<x1&&f.x1>x0&&f.y0<y1&&f.y1>y0)L.push(f);}
   const cap=capOf(b.e,b.hero,t,X);if(L.length<2&&!(L[0]?.a>cap))continue;stats.bodies++;
   /* 몸 가운데의 점들에서 이펙트마다 가리는 양 */
   const bm=alphaMap(bf.c);let N=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=x0+w*(.2+.6*(i+.5)/NX),y=y0+h*(.08+.88*(j+.5)/NY);if(!bm||sample(bf,bm,x,y)>.4){PX[N]=x;PY[N++]=y;}}
   if(N<4)continue;if(A.length<L.length*POINTS)A=new Float32Array(L.length*POINTS*2);
   for(let j=0;j<L.length;j++){const f=L[j],at=rows.length*POINTS;if(f.map===undefined)f.map=alphaMap(f.c);let s=0,touch=0;for(let n=0;n<N;n++){const v=sample(f,f.map,PX[n],PY[n]);A[at+n]=v*f.a;s+=v;if(v>.05)touch++;}if(touch/N>TOUCH&&s>0){if(!(f.age>=0)){const g=+ageOf(f.c);f.age=fin(g)&&g>=0?g:1e6-f.order;}rows.push({f,at,k:1});}}
   if(!rows.length)continue;for(let n=0;n<N;n++)Q[n]=1;for(const {at} of rows)for(let n=0;n<N;n++)Q[n]*=1-A[at+n];
   if(covered(N)<=cap+.005)continue;stats.limited++;rows.sort((p,q)=>p.f.age-q.f.age);
   /* 모두 옅은 밑그림(합쳐서 상한의 15% 안)으로 두고, 새것부터 상한이 찰 때까지 되살린다. 한 장의 세기에 대해 가림은 일차식이라 한 번에 푼다 */
   let all=0;for(const {at} of rows)for(let n=0;n<N;n++)all+=A[at+n]/N;const low=Math.min(TRIM,.15*cap/all);for(let n=0;n<N;n++)Q[n]=1;for(const r of rows){r.k=low;for(let n=0;n<N;n++)Q[n]*=1-A[r.at+n]*low;}
   for(const r of rows){const at=r.at;let q0=0,q1=0;for(let n=0;n<N;n++){const q=Q[n]/(1-A[at+n]*low);q0+=q;q1+=q*A[at+n];}const k=q1>0?(cap-1+q0/N)/(q1/N):1;r.k=Math.max(low,Math.min(1,k));if(k<1)break;for(let n=0;n<N;n++)Q[n]*=(1-A[at+n])/(1-A[at+n]*low);}
   for(const r of rows)r.f.k=Math.min(r.f.k,r.k);}
  let n=0;for(const f of F)if(f.k<.995){f.c.style={...f.c.style,globalAlpha:f.a*f.k};n++;}stats.softened+=n;return n;}catch(e){fail(e);return 0;}}
/* R1695 영웅의 분신이 보스를 통째로 덮던 것: 환도 분신 여섯(한 명이 두 겹, 합쳐 .95)이 보스를 둘러싸면 보스 몸의 60% 넘게 가려 무엇을 하는지 안 보였다.
 *  보스·중간보스 앞에 그려진 분신(owner.r945Clone)만, 합쳐서 가리는 몫이 ECHO(공격 준비 중 ECHO_WIND)를 넘지 않게 같은 비율로 옅게 한다. 보통 몹·배치 영웅(r720Ally)·진짜 영웅은 그대로. */
const ECHO=.45,ECHO_WIND=.3,ECHO_LOW=.2,ECHO_LOW_WIND=.13,ECHO_RATE=6,ECHO_GAP=.3,veil=new WeakMap();
const isEcho=c=>c?.kind==='image'&&c.owner?.r945Clone===true&&!c.owner.r720Ally&&c.owner.groundAligned!==true&&!!c.style;
function echoes(cmds,classify,t){let any=false;for(let i=0;i<cmds.length&&!any;i++)any=isEcho(cmds[i]);if(!any)return 0;
 const B=owners(cmds,classify).filter(b=>!b.hero&&(b.e.boss||b.e.midboss));if(!B.length)return 0;const F=[];for(let i=0;i<cmds.length;i++){const c=cmds[i];if(!isEcho(c))continue;const a=fin(c.style.globalAlpha)?c.style.globalAlpha:1,f=a>.02?frame(c,a,i):null;if(f)F.push(f);}
 for(const b of B){const bf=b.f,w=bf.x1-bf.x0,h=bf.y1-bf.y0,x0=bf.x0+w*.2,x1=bf.x1-w*.2,y0=bf.y0+h*.08,y1=bf.y1-h*.04,L=[];
  /* 얼마나 걸쳤나(0~1): 걸어 들어오고 나가는 동안 이어지게 넓이로 잰다 */
  for(const f of F){if(!(f.order>bf.order||f.order===bf.order&&f.i>bf.i))continue;const ow=Math.min(x1,f.x1)-Math.max(x0,f.x0),oh=Math.min(y1,f.y1)-Math.max(y0,f.y0);if(ow>0&&oh>0)L.push({f,part:Math.min(1,ow*oh/Math.min((x1-x0)*(y1-y0),(f.x1-f.x0)*(f.y1-f.y0))/.25)});}
  if(!L.length)continue;const bm=alphaMap(bf.c);let N=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=bf.x0+w*(.2+.6*(i+.5)/NX),y=bf.y0+h*(.08+.88*(j+.5)/NY);if(!bm||sample(bf,bm,x,y)>.4){PX[N]=x;PY[N++]=y;}}if(N<4)continue;
  if(A.length<L.length*POINTS)A=new Float32Array(L.length*POINTS*2);for(let j=0;j<L.length;j++){const f=L[j].f;if(f.map===undefined)f.map=alphaMap(f.c);for(let n=0;n<N;n++)A[j*POINTS+n]=sample(f,f.map,PX[n],PY[n])*f.a;}
  const at=k=>{for(let n=0;n<N;n++)Q[n]=1;for(let j=0;j<L.length;j++){const m=1-(1-k)*L[j].part;for(let n=0;n<N;n++)Q[n]*=1-A[j*POINTS+n]*m;}return covered(N);},w8=winding(b.e),cap=w8?ECHO_WIND:ECHO,low=w8?ECHO_LOW_WIND:ECHO_LOW;
  let k=1;if(at(1)>cap+.005){let lo=low,hi=1;if(at(lo)>=cap)k=lo;else{for(let i=0;i<9;i++){const m=(lo+hi)/2;if(at(m)>cap)hi=m;else lo=m;}k=lo;}}
  /* 분신이 막 나타난 장면은 바로, 그 뒤로는 툭 바뀌지 않게 따라간다 */
  const s=veil.get(b.e);if(s&&t>=s.t&&t-s.t<ECHO_GAP){const d=ECHO_RATE*(t-s.t);k=Math.max(s.k-d,Math.min(s.k+d,k));}veil.set(b.e,{k,t});if(k>.995)continue;veiled++;for(const {f,part} of L)f.k=Math.min(f.k,1-(1-k)*part);}
 let n=0;for(const f of F)if(f.k<.995){f.c.style={...f.c.style,globalAlpha:f.a*f.k};n++;}return n;}
/* R1614(환도 묵월 심사 권고) 날아가는 그림이 몸을 벗어나는 순간 한 장면에 툭 진해지던 것: owner.r1614rise 를 단 그림만, 위 규칙들이 남긴 몫 k 가 초당 RISE 씩 되살아난다(절반에서 끝까지 .1초).
 *  옅어지는 것은 바로, 규칙이 정한 값은 넘지 않는다. r1614rise 는 그림마다 하나씩 두는 기억: want = 그린 쪽이 바란 불투명도, k·t = 지난 장면의 몫과 시각. 이 표시가 없는 그림은 손대지 않는다. */
const RISE=5,RISE_GAP=.3;
function rise(cmds,t){let n=0,X=0;for(let i=0;i<cmds.length;i++){const c=cmds[i],s=c?.owner?.r1614rise;if(!s||!c.style)continue;const want=Math.min(X||(X=level()),fin(s.want)?s.want:1),a=fin(c.style.globalAlpha)?c.style.globalAlpha:1;if(!(want>.02))continue;
  let k=Math.min(1,a/want);if(t>=s.t&&t-s.t<RISE_GAP)k=Math.min(k,s.k+RISE*(t-s.t));s.k=k;s.t=t;if(a>want*k+1e-9){c.style={...c.style,globalAlpha:want*k};n++;}}return n;}
function limitAll(cmds,o={}){const n=limit(cmds,o);if(!on||!Array.isArray(cmds))return n;const t=fin(o.t)?o.t:0;try{return n+echoes(cmds,typeof o.classify==='function'?o.classify:()=>null,t)+rise(cmds,t);}catch(e){fail(e);return n;}}
// 옅은 몸: 몸 그림의 평균 밝기가 .5 를 넘는 몹(옆걸음 시트 355장을 재어 고름, 보통은 .29). 엔진의 1.8배 번쩍임이 걸리면 새하얗게 타서 글씨·먹선이 사라지므로 hit-impact-r1553 이 그리는 동안만 그 번쩍임을 뺀다
const PALE=['백의 구속자','제출되지 못한 문장','아르벨리아를 묶은 변조 명령','중립초원 슬라임','칠판을 벗어난 글씨','종이 형상','격리실 감염 의료인','장미이슬 슬라임','백색 정장의 호텔 그룹 회장','종이 왕','병원 심부의 집도의','SUPER EGO 절개결정','눈보라 속 여우 악마','보라검천사'],known=new Map();
function pale(e){const n=e?.name;if(!on||typeof n!=='string'||!n)return false;let v=known.get(n);if(v===undefined){if(known.size>500)known.clear();known.set(n,v=PALE.some(p=>n===p||n.startsWith(p+' ')));}return v;}/* 우두머리·증원은 이름 뒤에 붙는다 */
window.__STORYWORLD_BODY_READ_R1676__=Object.freeze({revision:REV,veiled:()=>veiled,limit:limitAll,pale,paleNames:Object.freeze([...PALE]),set:v=>{on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}return on;},inspect:()=>({on,stats:{...stats},lastError})});
})();
