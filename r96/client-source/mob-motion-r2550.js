// R2550 일반 몹 3D 동작에 무게 싣기
//  (사용자 2026-12-25 "특히 모션들 영웅 보스 몹들 최대한 aaa급에 가깝게 … 렉이랑 버그만 없게 … 타격감이랑조작감 전투연출등!")
//  몹마다 동작을 새로 만들지 않고, 3D 몹 덧씌우기 열둘(R1312~R1410)이 이미 부르는 두 자리에 얹어 모든 몹에 함께 통한다.
//   · flinch(동작 시각을 다 정한 뒤, 뼈에 넣기 전)와 apply(자리까지 정한 뒤)를 감싼다. 몹 파일에서 고친 것은 R1410 의 공격 시각 한 줄뿐이다.
//  ① 공격 박자(strike): 준비의 앞 40% 에 겨눔 자세를 다 보이고 버티다가, 닿기 직전 .1초에 휘두르고, 닿은 자세를 .06초 버틴 뒤 예전 시각을 따라잡는다.
//     그 전에는 준비 시간에 고르게 늘여서 준비가 1.5초인 공격은 휘두르는 데만 .33초가 걸렸다. 닿는 순간(게임 판정)과 겨눔 시간은 그대로다.
//  ② 휨(bend): 윗몸에 용수철 하나를 달아 맞으면 때린 반대쪽으로 휘었다 돌아온다. 발은 붙어 있다. 피격 동작이 안 나오는 때(걷는 중·공격 중·연타 .9초)에도 반응이 보인다.
//     걷기 시작·멈춤·방향 바꿈에도 윗몸이 늦게 따라오고, 걷는 동안 가는 쪽으로 조금 숙인다. 늘이거나 찌그러뜨리지 않는다(R109 "꿀렁임으로 대체하지 말고").
//  ③ 멈칫: 맞은 순간 자세를 .045초 붙든다. 부조 인형은 피격 동작의 가장 센 자세에서 붙든다. 공격 중에는 하지 않는다(닿는 순간이 밀리면 안 됨).
//  ④ 쓰러짐(fall): 무너지는 앞부분을 1.55배 빨리 떨어뜨리고 바닥에서 천천히 멎는다. 쓰러뜨린 한 방은 더 크게 휜다.
//     동작이 거의 서 있던 알집지기는 뒤집혀 다리를 오므린다(ROLL 표).
//  ⑤ 엇박: 같은 몹이 함께 나와도 숨쉬기·걷기 박자가 몹마다 다르다.
//  ⑥ 물림(R2551): 겨누는 동안 몸을 영웅 반대쪽으로 물려, 닿는 순간 몸통 앞이 영웅 앞에서 멈춘다(염소머리 악마의 뿔이 영웅을 덮고, 침식 근위의 몸이 영웅과 겹쳤다). 그리는 자리만 바꾸고 판정·몹 자리는 그대로다.
//     R1410 의 뼈대 몹만. 부조 인형은 지을 때 닿는 거리를 맞췄다. 뒤가 벽이면 물리지 않는다.
//  하지 않는 것: 보스(보스 3D 는 R1590 이 맡음)·탑·2D 몹. 중간보스는 무거우므로 절반만 휜다. 판정·피해·AI·이동·밀림은 읽기만 한다.
//  끄기: localStorage storyworld.r2550.motion = 'off'. 검사 qa/r2550.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB_MOTION_R2550__)return;
const PACE='__STORYWORLD_WALK_PACE_R2380__',LIFE='__STORYWORLD_BOSS_LIFE_R1484__',STYLE='__STORYWORLD_MOB3D_STYLE_R1325__',KEY='storyworld.r2550.motion';
const C=Object.freeze({AIM:.56,CREEP:.74,AIM_BY:.4,SNAP:.1,SNAP_MAX:.4,REST:.06,CATCH:.3, // 공격: 동작의 닿는 순간을 1 로 본 겨눔·버팀 자리, 겨눔까지(준비의 비율), 휘두름(초), 닿은 뒤 버팀·따라잡기(초)
 HZ:3.1,DAMP:.52,HIT:.18,HIT_TOP:1.35,JUMP:.4,KICK:1.45,DEAD:1.5,IN_ATTACK:.5,HEAVY:.5,MAX:.23,MAX_SKILL:.36, // 휨: 용수철 빠르기·감쇠, 맞을 때 크기(키의 비율)와 한계
 LEAN:.034,LEAN_MAX:.055,LAG:1.3,VEL_TAU:.05,LEAN_TAU:.16, // 걷기: 빠르기 1칸/초마다 숙임, 출발·멈춤에 처지는 정도
 HOLD:.045,HOLD_GAP:.25,PEAK:.07, // 멈칫(초), 다시 멈추기까지, 부조 인형 피격 동작의 가장 센 순간
 FALL:.62,FAST:1.55, // 쓰러짐: 동작의 이 비율까지 이 배로 빨리(나머지는 그만큼 천천히, 전체 길이는 넘지 않음)
 ROLL:.1,ROLL_BY:.55, // 뒤집혀 죽는 몹(ROLL 표): 뒤집히기 시작하고 등이 닿는 때(초)
 HALF:.35,BACK:.34,BACK_TAU:.09,BACK_END:.35, // 물림: 영웅 몸 반너비, 가장 많이 물러나는 거리(칸), 물러나는 빠르기, 닿고 이만큼 뒤에 돌아감(초)
 TILT:.6,CHAIN:1.8}); // 사람 뼈대: 온몸 기울기와 등뼈 굽힘의 몫
const ROLL=Object.freeze({eggKeeper:Object.freeze({deg:126,top:1.06,half:1.05,back:.62})}); // 쓰러짐 동작이 거의 서 있는 몹: 이만큼(도) 카메라 쪽으로 굴러 등을 보이고 눕는다(더 돌리면 검은 배만 보인다). top·half·back 은 쓰러짐 동작의 등 높이, 다리까지 반너비, 둥근 등의 반너비(모델 단위)
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>v<a?a:v>b?b:v,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const calm=()=>typeof settings!=='undefined'&&!!settings?.reducedMotion;// 설정 '동작 줄이기'
const stats={hits:0,deaths:0,holds:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};

/** 공격 동작 시각 고쳐 쓰기. t 예전 시각, d 동작 길이, s 닿는 순간(비율), left 닿기까지 남은 초(지난 뒤에는 음수), wind 준비 시간. 모르면 t 그대로 */
function strike(t,d,s,left,wind){if(!on||!fin(t)||!fin(left)||!fin(wind)||!(wind>0)||!(d>0)||!(s>0))return t;const hit=d*s;
 if(left>0){const snap=Math.min(C.SNAP,wind*C.SNAP_MAX);if(left<=snap)return hit*(C.CREEP+(1-C.CREEP)*Math.pow(1-left/snap,1.7));
  const el=Math.max(0,wind-left),a=(wind-snap)*C.AIM_BY/(1-C.SNAP_MAX*.5),p=Math.min(1,el/a);if(p<1)return hit*C.AIM*(1-(1-p)*(1-p));return hit*(C.AIM+(C.CREEP-C.AIM)*(el-a)/Math.max(1e-6,wind-snap-a));}
 const q=-left,raw=t-hit;if(q>=C.REST+C.CATCH||!(raw>0))return Math.max(t,hit);const slow=.05*hit*Math.min(1,q/C.REST);if(q<=C.REST)return hit+Math.min(raw,slow);const u=(q-C.REST)/C.CATCH;return hit+slow+(raw-slow)*u*u*(3-2*u);}

/** 쓰러짐 시각 고쳐 쓰기: 무너지는 앞부분은 빨리 떨어지고 바닥에 닿은 뒤 남은 동작은 천천히 멎는다 */
function fall(t,d){if(!fin(t)||!(d>0)||t<=0)return t;const a=C.FALL*d,b=a/C.FAST;return t<=b?t*C.FAST:Math.min(d*.999,a+(t-b)*(d-a)/(d*.96-b));}

const S=new WeakMap();
function hash(id){let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;return ((Math.imul(h,1540483477)>>>0)%9973)/9973;}
/** 몸통 크기: 납작하고 넓은 몸(거미)은 기울이면 먼 발이 바닥을 뚫으므로 덜 기울인다 */
function shape(i){const a=[1/0,1/0,1/0],b=[-1/0,-1/0,-1/0];i.model?.traverse?.(o=>{if(!o.isBone)return;const M=o.matrixWorld.elements;for(let k=0;k<3;k++){a[k]=Math.min(a[k],M[12+k]);b[k]=Math.max(b[k],M[12+k]);}});const h=b[1]-a[1],w=Math.max(b[0]-a[0],b[2]-a[2]);return h>1e-6&&w>1e-6&&Number.isFinite(w)?clamp(1.15*h/w,.3,1):1;}
/** 휘어질 뼈 찾기: 부조 인형의 격자(g00~)는 높이만큼 밀고, 등뼈·목·머리가 있으면 굽히고, 둘 다 없으면 온몸을 기울인다 */
function rig(i){const grid=[],chain=[];i.model?.traverse?.(o=>{if(!o.isBone&&!/^g\d\d$/.test(o.name))return;if(/^g\d\d$/.test(o.name))grid.push(o);else if(/spine|chest|torso|neck|head/i.test(o.name)&&!/_(l|r)$|end$/i.test(o.name))chain.push(o);});
 if(grid.length>=20){const y=grid.map(b=>b.position.y),lo=Math.min(...y),h=Math.max(...y)-lo;if(h>1e-3)return {grid:grid.map((b,k)=>({b,f:Math.pow((y[k]-lo)/h,1.5)*h,x:0,y:0,z:0})),up:grid[0].parent};}
 const line=chain.filter(b=>{for(let p=b.parent;p;p=p.parent)if(chain.includes(p))return true;return chain.some(c=>{for(let p=c.parent;p;p=p.parent)if(p===b)return true;return false;});});
 return {chain:line.slice(0,4).map(b=>({b,x:0,y:0,z:0,w:1}))};}
function state(i,t){let s=S.get(i);if(!s){s={t,x:0,z:0,vx:0,vz:0,ux:0,uz:0,mx:0,mz:0,kick:i.r1484?.kick,hp:NaN,hold:-1,held:-9,dead:false,died:-1,slim:0,e:null,add:false,rig:rig(i),ox:0,oz:0,far:null,near:null,ex:NaN,ey:NaN};S.set(i,s);}return s;}
/** 엇박: 처음 볼 때 한 번만 숨쉬기·걷기 시각을 몹마다 다르게 민다(걷는 중인 부조 인형은 그림이 시각을 따라가므로 두고 본다) */
function mix(i,s){s.mixed=true;const h=hash(i.id);for(const k of ['idle','walk']){const A=i.actions?.[k];if(A?.a&&A.clip?.duration>0&&!(k==='walk'&&i.card&&i.pose==='walk'))A.a.time=(A.a.time+h*A.clip.duration)%A.clip.duration;}}
/** 닿는 순간 몸통 앞(꼭짓점 90%)이 몹 자리에서 얼마나 나가나(모델 단위). 몹 종류마다 한 번만 공격 자세로 바꿔 재고 되돌린다 */
const FRONT=new Map();
function front(i,hit){const c=FRONT.get(i.kind);if(c!==undefined)return c;FRONT.set(i.kind,0);const v=i.g.position.clone(),inv=i.g.matrixWorld.clone(),zs=[],L=Object.values(i.actions).filter(A=>A?.a).map(A=>[A.a,A.a.enabled,A.a.weight,A.a.time]);
 try{for(const [a] of L){a.enabled=a===i.actions.attack.a;a.setEffectiveWeight(a.enabled?1:0);}i.actions.attack.a.time=hit;i.mixer.update(0);i.g.updateMatrixWorld(true);inv.copy(i.g.matrixWorld).invert();
  i.model.traverse(o=>{const n=o.isSkinnedMesh?o.geometry.attributes.position.count:0,k=Math.max(1,Math.floor(n/1500));for(let q=0;q<n;q+=k){o.getVertexPosition(q,v);zs.push(v.applyMatrix4(o.matrixWorld).applyMatrix4(inv).z);}});
 }finally{for(const [a,en,w,t] of L){a.enabled=en;a.setEffectiveWeight(w);a.enabled=en;a.time=t;}i.mixer.update(0);}
 zs.sort((a,b)=>a-b);const z=zs[Math.floor(zs.length*.9)];if(fin(z))FRONT.set(i.kind,z);return FRONT.get(i.kind);}
/** 그 자리가 벽인가. 물은 자리에서 .02칸 넘게 옮겨 갔을 때만 다시 묻는다(k = 답을 적어 두는 칸). 물을 수 없으면 비었다고 본다 */
function solid(s,k,x,y,r){const c=s[k];if(c&&Math.hypot(c.x-x,c.y-y)<=.02)return c.v;const v=G(()=>typeof blocked==='function'&&!!blocked(x,y,r),false);s[k]={x,y,v};return v;}
/** 물림: 겨누는 동안 물러났다가, 닿은 자세를 보인 뒤 돌아온다. 영웅이 돌아가면 물러나는 쪽도 바뀌므로 뒤가 비었는지 그때마다 본다(R2553) */
function retreat(i,s,e,pose,t,dt){let x=0,z=0;const L=i.strikeLeft;if(pose==='attack'&&!i.card&&i.actions.attack?.clip&&fin(L)&&fin(i.strikeHit)&&L>-C.BACK_END){const d=away(e);if(d){const p=player,D=Math.hypot(e.x-p.x,e.y-p.y);
   if(D<2.5&&!solid(s,'far',e.x+d[0]*C.BACK,e.y+d[1]*C.BACK,.2)){const b=clamp(front(i,i.strikeHit)*i.g.scale.z-(D-C.HALF),0,C.BACK);x=d[0]*b;z=d[1]*b;}}}else s.far=s.near=null;
 const f=1-Math.exp(-dt/C.BACK_TAU);let nx=s.ox+(x-s.ox)*f,nz=s.oz+(z-s.oz)*f;
 // 방향이 바뀌는 중이거나 몹이 밀렸으면 지나가는 자리도 본다: 막혔으면 오던 길로 줄이고, 그래도 막혔으면 제자리
 if(Math.hypot(s.ox,s.oz)>1e-3&&(Math.abs(s.ox*z-s.oz*x)>1e-6||e.x!==s.ex||e.y!==s.ey)&&solid(s,'near',e.x+nx,e.y+nz,.12)){nx=s.ox*(1-f);nz=s.oz*(1-f);if(G(()=>!!blocked(e.x+nx,e.y+nz,.12),false))nx=nz=0;}
 s.ex=e.x;s.ey=e.y;s.ox=nx;s.oz=nz;if(!(Math.hypot(nx,nz)>1e-3))s.ox=s.oz=0;}
const skip=e=>!e||e.boss===true||!!e.persona||G(()=>room.towerR1431===true,false);
/** 때린 쪽의 반대(땅 위 단위 벡터) */
function away(e){const p=typeof player==='object'&&player?player:null,x=e.x-Number(p?.x),y=e.y-Number(p?.y),d=Math.hypot(x,y);return d>1e-4&&Number.isFinite(d)?[x/d,y/d]:null;}
function knock(s,e,size){const d=away(e);if(!d)return false;const P=size*(e.midboss||e.miniBoss?C.HEAVY:1)*(calm()?.4:1),w=C.HZ*2*Math.PI,at=s.x*d[0]+s.z*d[1],v=s.vx*d[0]+s.vz*d[1],dx=Math.max(0,P*C.JUMP-at),dv=Math.max(0,P*w*C.KICK*Math.max(0,1-Math.max(0,at)/C.MAX)-v);s.x+=d[0]*dx;s.z+=d[1]*dx;s.vx+=d[0]*dv;s.vz+=d[1]*dv;return true;}
function restore(i,s){if(!s.add)return;s.add=false;for(const q of s.rig.grid||[])q.b.position.set(q.x,q.y,q.z);for(const q of s.rig.chain||[])q.b.quaternion.set(q.x,q.y,q.z,q.w);if(s.tilt){s.tilt=false;i.g.rotation.set(0,i.g.rotation.y,0);}}
/** 뼈에 넣기 전: 지난 장면에 더한 값을 걷어 내고 용수철을 한 걸음 보낸다 */
function before(i,pose,t){const s=state(i,t);restore(i,s);const e=s.e,dt=clamp(t-s.t,0,.1);if(t<s.t||t-s.t>1){s.x=s.z=s.vx=s.vz=s.ux=s.uz=s.mx=s.mz=s.ox=s.oz=0;s.hold=-1;}s.t=t;
 if(!on||skip(e)){s.ox=s.oz=s.x=s.z=s.vx=s.vz=0;s.kick=i.r1484?.kick;s.hp=NaN;return;}
 if(!s.mixed)mix(i,s);const hp=Number(e.hp),mx=Number(e.maxHp),k=i.r1484?.kick,dead=pose==='death';
 if(!dead)s.died=-1;else if(s.died<0)s.died=t;
 if(dead&&!s.dead){if(knock(s,e,C.HIT*C.DEAD))stats.deaths++;}
 else if(!dead&&fin(k)&&k!==s.kick&&t-k<.12){const r=(s.hp-hp)/mx,z=clamp(fin(r)&&r>=0?.75+1.1*Math.sqrt(r):.9,.75,C.HIT_TOP);if(knock(s,e,C.HIT*z*(pose==='attack'?C.IN_ATTACK:1)))stats.hits++;if(pose!=='attack'&&t-s.held>=C.HOLD_GAP){s.held=t;s.hold=t+C.HOLD;stats.holds++;}}
 s.kick=k;s.hp=hp;s.dead=dead;retreat(i,s,e,pose,t,dt);
 if(dead){const A=i.actions.death;if(A?.a&&A.clip)A.a.time=Math.max(A.a.time,fall(A.a.time,A.clip.duration));}
 // 부조 인형의 피격 동작: 가장 센 자세를 바로 보이고 붙들었다가 남은 동작을 이어 간다
 if(i.card&&pose==='hit'){const A=i.actions.hit,d=A.clip.duration,p=i.poseT;if(d>C.PEAK*2&&fin(p))A.a.time=p<C.HOLD?C.PEAK:Math.min(d*.999,C.PEAK+(p-C.HOLD)*(d-C.PEAK)/(d-C.HOLD));}
 // 걷기: 스스로 걸은 빠르기(R2380)로 숙이고, 빠르기가 바뀐 만큼 윗몸이 처진다
 let gx=0,gz=0;if(pose==='walk'){const v=clamp(window[PACE]?.speed?.(e)||0,0,3),mx2=Number(e.moveDX)||0,my=Number(e.moveDY)||0,m=Math.hypot(mx2,my);if(m>1e-6&&fin(m)){gx=mx2/m*v;gz=my/m*v;}}
 const f=1-Math.exp(-dt/C.VEL_TAU),ax=(gx-s.ux)*f,az=(gz-s.uz)*f;s.ux+=ax;s.uz+=az;const f2=1-Math.exp(-dt/C.LEAN_TAU);s.mx+=(s.ux-s.mx)*f2;s.mz+=(s.uz-s.mz)*f2;
 if(t<s.hold)return;const heavy=(e.midboss||e.miniBoss?C.HEAVY:1)*(calm()?.4:1),L=e.r4250&&!dead?G(()=>window.__STORYWORLD_SURVIVAL_FEW_R4250__.leanOf(e),null):null/* 무한생존 돌진 베기의 젖힘·쏠림·휘청(R4250) */,lx=clamp(s.mx*C.LEAN,-C.LEAN_MAX,C.LEAN_MAX)*heavy+(L?L.x*heavy:0),lz=clamp(s.mz*C.LEAN,-C.LEAN_MAX,C.LEAN_MAX)*heavy+(L?L.y*heavy:0),top=L?C.MAX_SKILL:C.MAX;
 s.vx-=ax*C.LAG*heavy;s.vz-=az*C.LAG*heavy;const w=C.HZ*2*Math.PI,n=Math.max(1,Math.ceil(dt*240)),h=dt/n;for(let q=0;q<n;q++){s.vx+=(-w*w*(s.x-lx)-2*C.DAMP*w*s.vx)*h;s.vz+=(-w*w*(s.z-lz)-2*C.DAMP*w*s.vz)*h;s.x+=s.vx*h;s.z+=s.vz*h;}
 const m=Math.hypot(s.x,s.z);if(!Number.isFinite(m)||!Number.isFinite(s.vx+s.vz)){s.x=s.z=s.vx=s.vz=s.ux=s.uz=s.mx=s.mz=0;}else if(m>top){s.x*=top/m;s.z*=top/m;}}
/** 뒤집혀 죽기: 몸 가운데를 축으로 보는 방향 둘레를 굴러 등이 바닥에 닿는다. 자리(place)는 장면마다 새로 정해지고 기울기는 restore 가 되돌린다 */
function roll(i,s,t){const R=Object.hasOwn(ROLL,i.kind)?ROLL[i.kind]:null;if(!R||s.died<0||!i.g?.position)return;const u=clamp((t-s.died-C.ROLL)/C.ROLL_BY,0,1);if(!(u>0))return;
 const p=u<.8?Math.pow(u/.8,1.6):1+.06*Math.sin((u-.8)/.2*Math.PI),a=R.deg*Math.PI/180*p,y=i.g.rotation.y,n=Math.sin(y)>=Math.cos(y)?1:-1,ax=n*Math.sin(y),az=n*Math.cos(y),k=i.g.scale.y,c=R.top/2*k,q=i.g.quaternion.clone().setFromAxisAngle({x:ax,y:0,z:az},a);
 // 축은 땅 위(보는 방향). 도는 동안 가장 낮은 점이 바닥에 닿게 가운데를 올린다: 반 바퀴 전에는 발끝(네모), 그 뒤에는 둥근 등(타원)이 가장 낮다
 const y0=c*Math.abs(Math.cos(a)),x0=R.half*k*Math.abs(Math.sin(a)),b=clamp((a-1.5)/.6,0,1);i.g.position.y+=(y0+x0)*(1-b)+Math.hypot(y0,x0*R.back/R.half)*b-c*Math.cos(a);i.g.quaternion.premultiply(q);s.add=s.tilt=true;}
/** 자리까지 정한 뒤: 휨을 뼈에 더한다(뼈의 원래 값은 적어 두었다가 다음 장면에 되돌린다) */
function after(i,e,t){const s=S.get(i);if(!s)return;s.e=e||null;if(!on||skip(e))return;i.g.position.x+=s.ox;i.g.position.z+=s.oz;roll(i,s,t);const m=Math.hypot(s.x,s.z);if(!(m>4e-4))return;s.slim||=shape(i);const wx=s.x/m,wz=s.z/m,r=s.rig;s.add=true;
 if(r.grid){r.up.updateWorldMatrix(true,false);const M=r.up.matrixWorld.elements,c=k=>{const L=Math.hypot(M[k],M[k+1],M[k+2]);return L>1e-9?(M[k]*wx+M[k+2]*wz)/L*m:0;},x=c(0),z=c(8);for(const q of r.grid){const p=q.b.position;q.x=p.x;q.y=p.y;q.z=p.z;p.x+=x*q.f;p.z+=z*q.f;p.y-=.5*m*m*q.f;}return;}
 const q0=i.g.quaternion.clone(),n=r.chain.length;for(const q of r.chain){const b=q.b,o=b.quaternion,M=b.parent.matrixWorld.elements;q.x=o.x;q.y=o.y;q.z=o.z;q.w=o.w;
  // 세계의 굽힘 축(위×방향)을 부모 뼈의 축으로 옮긴다. 거울로 뒤집힌 몸은 도는 쪽이 반대
  let ax=M[0]*wz-M[2]*wx,ay=M[4]*wz-M[6]*wx,az=M[8]*wz-M[10]*wx;const l=Math.hypot(ax,ay,az),det=M[0]*(M[5]*M[10]-M[6]*M[9])-M[4]*(M[1]*M[10]-M[2]*M[9])+M[8]*(M[1]*M[6]-M[2]*M[5]);if(!(l>1e-9))continue;const g=(det<0?-1:1)/l;o.premultiply(q0.setFromAxisAngle({x:ax*g,y:ay*g,z:az*g},m*C.CHAIN/n));}
 s.tilt=true;i.g.quaternion.premultiply(q0.setFromAxisAngle({x:wz,y:0,z:-wx},m*(n?C.TILT:1)*s.slim));}
const held=(i,t)=>{const s=S.get(i);return !!s&&on&&!i.card&&t<s.hold&&i.pose!=='attack'&&!skip(s.e);};

function wrapStyle(){const X=window[STYLE];if(!X||X.r2550||typeof X.hold!=='function')return;window[STYLE]=Object.freeze({...X,r2550:true,hold:(i,t)=>{const r=X.hold(i,t);return held(i,t)||r;}});}
const P=window[PACE],B=window[LIFE];
if(P&&B&&typeof P.flinch==='function'&&typeof B.apply==='function'){
 window[PACE]=Object.freeze({...P,flinch(i,pose,t){const r=P.flinch(i,pose,t);if(i&&fin(t))try{wrapStyle();before(i,pose,t);}catch(e){fail(e);}return r;}});
 window[LIFE]=Object.freeze({...B,apply(i,e,dead,t){const r=B.apply(i,e,dead,t);if(i&&fin(t))try{after(i,e,t);}catch(q){fail(q);}return r;}});}
window.__STORYWORLD_MOB_MOTION_R2550__=Object.freeze({revision:'R2550-mob-motion-1',C,strike,bend:i=>{const s=S.get(i);return s?[s.x,s.z]:null;},shift:i=>{const s=on&&i?S.get(i):null;return s&&(s.ox||s.oz)&&!skip(s.e)?{x:s.ox,y:s.oz}:null;},on:()=>on,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;},inspect:()=>({on,calm:calm(),stats:{...stats},lastError})});
})();
