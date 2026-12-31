// R1600 3D 영웅 몸놀림 계산기 — 그래픽·게임 상태를 모르는 순수 계산(노드에서 그대로 검사한다).
//  사용자 2026-12-23 "영웅들도 맥스로 개선" · "얼굴보다는 주로 몸동작과 모션 퀄이 높아야 함".
//  · 구운 동작(assets/r1600/<영웅>-motion.bin: 뼈 23개 + 무기 + 왼손 자리, 60fps)을 읽어 한 장면의 뼈 회전을 만든다.
//  · 동작이 바뀌면 지금 자세와 속도를 그대로 이어받아(관성 이어 붙이기) 새 동작에 스며든다 → 어느 순간에 눌러도 튀지 않는다.
//  · 디딘 발은 땅에 고정한다. 몸을 돌리거나 자리가 바뀌어 어긋나면 발을 들어 고쳐 딛는다.
//  · 왼손은 이어 붙이는 동안에도 손잡이를 놓지 않는다(두 뼈 IK).
//  · 코트 자락 8줄·머리카락·두건은 세계 좌표 입자로 흔들린다(다리 캡슐에 부딪힘, 1/120초 고정 걸음).
//  · 뒤로 묶은 긴 머리(마디 10개)는 쉬는 모양을 기억하는 사슬이다: 몸이 돌면 늦게 따라오고, 고개를 숙이면 아래로 늘어지고, 몸통·팔·코트 자락·후광을 뚫지 않는다.
//  · 등 뒤 후광은 몸에 붙박이지 않고 떠서 따라오며, 시전할 때마다 시계 한 눈금씩 돈다.
//  · 맞으면 그 방향으로 상체가 움찔한다(진행 중인 동작은 끊지 않는다).
//  · 한 손에만 무기를 든 협주자(EGO)는 오른손이 베는 동안 왼손이 따로 탄을 쏜다(I.cast, 동작 파일의 casts). 다리·몸통·오른팔은 하던 동작 그대로다.
//  · 칼이 실제로 닿은 순간엔 잠깐 멈칫했다가 다음 획 전에 박자를 따라잡는다. 달리는 중의 공격은 다리는 달리고 상체만 벤다.
(()=>{'use strict';
const host=typeof window==='undefined'?globalThis:window;
if(host.__STORYWORLD_HERO_RIG_R1600__)return;
const DEG=Math.PI/180,{abs,min,max,sin,cos,exp,sqrt,hypot,PI}=Math;
/* 거듭제곱은 로그와 지수로 셈한다: Math.pow 와 ** 는 브라우저 판마다 맨 끝자리가 달라서, 천이 그 차이를 반 초 만에 몇 cm 로 키워 같은 장면에서도 자락이 다르게 접혔다 */const pow=(x,a)=>x>0?exp(a*Math.log(x)):0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=x=>{x=clamp(x,0,1);return x*x*x*(x*(6*x-15)+10);};
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const wrap=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI;};
// ── 사원수·벡터: 모두 (배열, 시작 자리) 로 읽고 쓴다 ──
const qmul=(o,k,a,i,b,j)=>{const x=a[i],y=a[i+1],z=a[i+2],w=a[i+3],X=b[j],Y=b[j+1],Z=b[j+2],W=b[j+3];o[k]=w*X+x*W+y*Z-z*Y;o[k+1]=w*Y-x*Z+y*W+z*X;o[k+2]=w*Z+x*Y-y*X+z*W;o[k+3]=w*W-x*X-y*Y-z*Z;};
const qcmul=(o,k,a,i,b,j)=>{const x=-a[i],y=-a[i+1],z=-a[i+2],w=a[i+3],X=b[j],Y=b[j+1],Z=b[j+2],W=b[j+3];o[k]=w*X+x*W+y*Z-z*Y;o[k+1]=w*Y-x*Z+y*W+z*X;o[k+2]=w*Z+x*Y-y*X+z*W;o[k+3]=w*W-x*X-y*Y-z*Z;};
const qnorm=(q,i)=>{const n=1/(hypot(q[i],q[i+1],q[i+2],q[i+3])||1);q[i]*=n;q[i+1]*=n;q[i+2]*=n;q[i+3]*=n;};
const rot=(o,k,q,i,v,j)=>{const x=q[i],y=q[i+1],z=q[i+2],w=q[i+3],a=v[j],b=v[j+1],c=v[j+2],tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);o[k]=a+w*tx+y*tz-z*ty;o[k+1]=b+w*ty+z*tx-x*tz;o[k+2]=c+w*tz+x*ty-y*tx;};
const rotc=(o,k,q,i,v,j)=>{const x=-q[i],y=-q[i+1],z=-q[i+2],w=q[i+3],a=v[j],b=v[j+1],c=v[j+2],tx=2*(y*c-z*b),ty=2*(z*a-x*c),tz=2*(x*b-y*a);o[k]=a+w*tx+y*tz-z*ty;o[k+1]=b+w*ty+z*tx-x*tz;o[k+2]=c+w*tz+x*ty-y*tx;};
const axq=(o,k,x,y,z,a)=>{const s=sin(a/2);o[k]=x*s;o[k+1]=y*s;o[k+2]=z*s;o[k+3]=cos(a/2);};
// 회전 → 회전 벡터(짧은 쪽), 그 반대
const qlog=(o,k,q,i)=>{let x=q[i],y=q[i+1],z=q[i+2],w=q[i+3];if(w<0){x=-x;y=-y;z=-z;w=-w;}const s=hypot(x,y,z),f=s<1e-7?2:2*Math.atan2(s,w)/s;o[k]=x*f;o[k+1]=y*f;o[k+2]=z*f;};
const qexp=(o,k,v,i)=>{const x=v[i],y=v[i+1],z=v[i+2],a=hypot(x,y,z),f=a<1e-7?.5:sin(a/2)/a;o[k]=x*f;o[k+1]=y*f;o[k+2]=z*f;o[k+3]=cos(a/2);};
// a 에서 b 로 w 만큼(짧은 쪽으로)
const sq=new Float64Array(16),slerp=(o,k,a,i,b,j,w)=>{qcmul(sq,0,a,i,b,j);qlog(sq,4,sq,0);sq[4]*=w;sq[5]*=w;sq[6]*=w;qexp(sq,8,sq,4);qmul(sq,12,a,i,sq,8);for(let e=0;e<4;e++)o[k+e]=sq[12+e];qnorm(o,k);};
// 단위벡터 a 를 b 로 돌리는 가장 짧은 회전
const swing=(o,k,ax,ay,az,bx,by,bz)=>{const d=ax*bx+ay*by+az*bz;if(d<-.99999){o[k]=abs(ax)<.9?0:-az;o[k+1]=abs(ax)<.9?-az:0;o[k+2]=abs(ax)<.9?ay:ax;o[k+3]=0;qnorm(o,k);return;}o[k]=ay*bz-az*by;o[k+1]=az*bx-ax*bz;o[k+2]=ax*by-ay*bx;o[k+3]=1+d;qnorm(o,k);};
// 열벡터 (x, y, x×y) 를 축으로 갖는 회전
const frameq=(o,k,x0,x1,x2,y0,y1,y2)=>{const z0=x1*y2-x2*y1,z1=x2*y0-x0*y2,z2=x0*y1-x1*y0,t=x0+y1+z2;let s;
 if(t>0){s=.5/sqrt(t+1);o[k+3]=.25/s;o[k]=(y2-z1)*s;o[k+1]=(z0-x2)*s;o[k+2]=(x1-y0)*s;}
 else if(x0>y1&&x0>z2){s=2*sqrt(1+x0-y1-z2);o[k+3]=(y2-z1)/s;o[k]=.25*s;o[k+1]=(y0+x1)/s;o[k+2]=(z0+x2)/s;}
 else if(y1>z2){s=2*sqrt(1+y1-x0-z2);o[k+3]=(z0-x2)/s;o[k]=(y0+x1)/s;o[k+1]=.25*s;o[k+2]=(z1+y2)/s;}
 else{s=2*sqrt(1+z2-x0-y1);o[k+3]=(x1-y0)/s;o[k]=(z0+x2)/s;o[k+1]=(z1+y2)/s;o[k+2]=.25*s;}qnorm(o,k);};
const halfq=(o,k,q,i)=>{const s=q[i+3]<0?-1:1;o[k]=q[i]*s;o[k+1]=q[i+1]*s;o[k+2]=q[i+2]*s;o[k+3]=q[i+3]*s+1;qnorm(o,k);};

function readMotion(buf){const v=new DataView(buf);if(v.getUint32(0,true)!==0x4f4d5753)throw Error('R1600 motion header');const n=v.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n)));
 if(h.def&&!h.def.q)h.def.q=h.def.names.map(()=>[0,0,0,1]);
 h.data=new Int16Array(buf.slice(8+n));if(h.data.length%h.stride)throw Error('R1600 motion size');return h;}

const NB=18,NV=26;/* 이어 붙이는 값 18: 골반 자리 3 · 무기 자리 3 · 왼손 자리 3 · 왼주먹 4 · 오른주먹 4 · 두 손 쥠 1, 그대로 읽는 값 8: 왼발·오른발 앞꿈치 자리 3 + 방향 1 */
const LOWER=['Pelvis','Thigh_L','Shin_L','Foot_L','Toe_L','Thigh_R','Shin_R','Foot_R','Toe_R'];
const FINGERS=['Index','Middle','Ring','Pinky'];
// 몸놀림 한 벌. def={names,parents,t:[[x,y,z]…],q:[[x,y,z,w]…]}(쉬는 자세의 부모 기준 값), m=readMotion 결과, opt=영웅별 표
function create(def,m,opt={}){const LIFTS=!!m.lift;
 const N=def.names.length,ix=Object.fromEntries(def.names.map((n,i)=>[n,i])),par=def.parents,need=n=>{const i=ix[n];if(i===undefined)throw Error('R1600 bone '+n);return i;};
 const RT=Float64Array.from(def.t.flat()),RQ=Float64Array.from(def.q.flat()),LQ=RQ.slice(),LT=RT.slice(),GQ=new Float64Array(N*4),GP=new Float64Array(N*3),G0Q=new Float64Array(N*4),G0P=new Float64Array(N*3);
 for(let i=0;i<N;i++)if(par[i]>=i)throw Error('R1600 bone order');
 const fk=(Q,P)=>{for(let i=0;i<N;i++){const p=par[i],a=i*4,b=i*3;if(p<0){for(let k=0;k<4;k++)Q[a+k]=LQ[a+k];for(let k=0;k<3;k++)P[b+k]=LT[b+k];continue;}qmul(Q,a,Q,p*4,LQ,a);rot(P,b,Q,p*4,LT,b);P[b]+=P[p*3];P[b+1]+=P[p*3+1];P[b+2]+=P[p*3+2];}};
 const fkFrom=list=>{for(const i of list){const p=par[i],a=i*4,b=i*3;qmul(GQ,a,GQ,p*4,LQ,a);rot(GP,b,GQ,p*4,LT,b);GP[b]+=GP[p*3];GP[b+1]+=GP[p*3+1];GP[b+2]+=GP[p*3+2];}};
 fk(G0Q,G0P);
 const below=r=>{const s=new Set([r]),o=[];for(let i=0;i<N;i++)if(s.has(par[i])){s.add(i);o.push(i);}return [r,...o];};
 const MB=m.bones.map(need),NM=MB.length,NQ=NM+2,QW=NM*4,QL=QW+4,pelvis=need('Pelvis'),weapon=ix.Weapon,lowerSet=new Set(LOWER.map(n=>m.bones.indexOf(n)));
 const mPel=m.bones.indexOf('Pelvis'),mLow=m.bones.indexOf('Spine_Low'),mChest=m.bones.indexOf('Spine_Chest'),mNeck=m.bones.indexOf('Neck'),mHead=m.bones.indexOf('Head');
 const newPose=()=>({q:new Float64Array(NQ*4),v:new Float64Array(NV),c:[0,0]});
 // ── 구운 동작 읽기 ──
 const K1=1/32767,KP=1/m.posScale;
 function sample(name,t,o){const c=m.clips[name];if(!c)throw Error('R1600 clip '+name);let f=t/c.T;f=(c.cyc?f-Math.floor(f):clamp(f,0,1))*c.n;const i=min(Math.floor(f),c.n-1),u=f-i,A=(c.at+i)*m.stride,B=A+m.stride,d=m.data,q=o.q;
  for(let k=0;k<NQ*4;k+=4){const a0=d[A+k],a1=d[A+k+1],a2=d[A+k+2],a3=d[A+k+3],b0=d[B+k],b1=d[B+k+1],b2=d[B+k+2],b3=d[B+k+3],s=(a0*b0+a1*b1+a2*b2+a3*b3<0?-u:u)*K1,r=(1-u)*K1;q[k]=a0*r+b0*s;q[k+1]=a1*r+b1*s;q[k+2]=a2*r+b2*s;q[k+3]=a3*r+b3*s;qnorm(q,k);}
  const e=NQ*4;for(let k=0;k<NV;k++){const s=k<9?KP:k<17?.01*DEG:k===17||k===21||k===25?.001:KP;o.v[k]=(d[A+e+k]*(1-u)+d[B+e+k]*u)*s;}
  const j=u<.5?A:B;o.c[0]=d[j+e+NV]?1:0;o.c[1]=d[j+e+NV+1]?1:0;return o;}
 // ── 상태 ──
 const S={clip:'idle',t:0,kind:'idle',stroke:-1,strokeAt:-9,since:0,now:0,lead:m.hit,cd:m.stroke,attackId:null,rush:false,skillId:null,hurtId:null,runT:.2*(m.clips.run?.T||1),layered:false,over:0,dead:false,hold:0,heldId:null,lag:0,waitId:null,waitAt:0,cast:null,castId:null,castT:0,turn:null/* 걸으며 몸째 도는 중인 획(TURN) */,from:null/* 획의 남은 부분을 {s 에 u 부터 k 배로} 읽는다 */,act:0/* 공격·기술·막기가 끝난 지 얼마 안 됐으면 남은 시간. 평소의 달리기와 멈추기는 아래 보정을 하지 않는다 */,legs:0/* 그 가운데 걷는 중이거나 멈춘 지 얼마 안 됐으면 남은 시간 */};
 const RISE={from:1.05,to:.42,rate:1.6};/* 되살아나면 쓰러진 길을 거꾸로 밟아 일어선다(누운 몸을 선 자세와 바로 섞으면 접힌 다리가 엉덩이 옆을 지나며 무릎이 뒤집힌다): 누운 때에서 무릎 꿇은 때까지, 빠르기 */
 const D=newPose(),D1=newPose(),P=newPose(),P0=newPose(),P1=newPose(),U=newPose(),off={x:new Float64Array(NQ*3),w:new Float64Array(NQ*3),p:new Float64Array(NB),u:new Float64Array(NB)};
 let hl=.07,cut=true,fresh=true,rebase=false,grip=1,lastDt=1/60;const tq=new Float64Array(16),tv=new Float64Array(12);
 // 기본 공격 한 획의 시간: 누른 순간~닿는 순간(lead)은 구운 0~hit 를, 나머지는 hit~끝을 게임 간격에 맞춰 읽는다
 // (바로 닿아야 하는 달리며 베기는 들어 올리는 동작을 빨리 감지 않고 건너뛴다)
 /* 메아리(동작 파일의 echo): 게임은 공격이 빨라져도 늘 누르고 e초 뒤에 한 발 더 낸다 → 그 획만 e초째 자세가 그때 오게 맞추고 나머지 시간을 남은 동작에 쓴다. .008 은 그 탄이 e초를 막 넘긴 장면에 나기 때문 */
 const strokeTime=u=>{const s=max(0,u-S.lag),q=S.rush/* 대기 시간이 빨리 줄 때(몰아치기)는 더 빨리 돌려 획을 끝까지 긋는다 */,r=max(q?.08:.12,S.cd-S.lead),k=min((m.stroke-m.hit)/r,q?2.6:1.5),e=S.from?0:m.echo?.[S.stroke];if(e&&s>S.lead){const E=max(e+.008,S.lead+.02);return s<=E?m.hit+(s-S.lead)*e/(E-S.lead):min(m.stroke,m.hit+e+(s-E)*min((m.stroke-m.hit-e)/max(.08,S.cd-E),q?2.6:1.5));}return s<=S.lead?m.hit-(S.lead-s)*min(m.hit/S.lead,q?2.6:1.35):min(m.stroke,S.from&&s>=S.from.s?S.from.u+(s-S.from.s)*S.from.k:m.hit+(s-S.lead)*k);};
 // ── 양날(R2589) ── 앞뒤가 같은 대검(opt.twin)은 손 안에서 반 바퀴 돌려 쥐어도 같은 칼이다. 구운 동작마다 어느 날이 앞인지가 달라, 그대로 이으면 베고 난 칼이 손 안에서 반 바퀴 헛돈다
 //  → 동작이 바뀌는 순간 보이던 칼에 더 가까운 쪽으로 쥔다. 칼의 자리와 두 손의 자리는 그대로다(칼에서 본 왼손도 함께 반 바퀴)
 const TWIN=!!opt.twin&&weapon!==undefined,twinTurn=o=>{const q=o.q,v=o.v,a=q[QW],b=q[QW+1],c=q[QL],d=q[QL+1];q[QW]=-q[QW+2];q[QW+1]=q[QW+3];q[QW+2]=a;q[QW+3]=-b;q[QL]=q[QL+2];q[QL+1]=q[QL+3];q[QL+2]=-c;q[QL+3]=-d;v[6]=-v[6];v[8]=-v[8];return o;};
 const nearFace=()=>{S.twin=false;const q=poseAt(P0,0).q,d=D.q,w=QW,same=d[w]*q[w]+d[w+1]*q[w+1]+d[w+2]*q[w+2]+d[w+3]*q[w+3],other=-d[w]*q[w+2]+d[w+1]*q[w+3]+d[w+2]*q[w]-d[w+3]*q[w+1];S.twin=abs(other)>abs(same);};
 const poseAt=(o,ahead)=>{posed(o,ahead);return S.twin?twinTurn(o):o;};
 function posed(o,ahead){const t=S.t+ahead;
  if(S.kind==='run')return sample('run',S.runT+ahead*S.runRate,o);
  if(S.kind==='rise')return sample('Death',max(0,S.t-ahead*RISE.rate),o);
  if(S.kind==='attack')sample('chain',S.stroke*m.stroke+min(strokeTime(t),m.stroke-1e-4),o);
  else sample(S.clip,S.kind==='idle'||S.kind==='guard'?t:min(t,m.clips[S.clip].T),o);
  if(S.layered){ // 달리는 다리 + 베거나 기술을 쓰는 상체
   sample('run',S.runT+ahead*S.runRate,U);const A=o.q,B=U.q;qcmul(tq,0,B,mPel*4,A,mPel*4);qlog(tv,0,tq,0);const a=hypot(tv[0],tv[1],tv[2]),k=a>1e-6?min(WAIST,.95/a,(PI-a)*.8/a):WAIST;/* 몸이 도는 획은 허리를 다 비틀지 못한다. 반 바퀴를 넘는 순간 비틀림이 반대쪽으로 넘어가므로 그 앞에서 풀어 둔다(아니면 상체가 한 장면에 뒤집힌다) */tv[0]*=k;tv[1]*=k;tv[2]*=k;qexp(tq,0,tv,0);qmul(tq,4,tq,0,A,mLow*4);
   for(const j of lowerSet)for(let c=0;c<4;c++)A[j*4+c]=B[j*4+c];for(let c=0;c<4;c++)A[mLow*4+c]=tq[4+c];o.v[0]=U.v[0];o.v[1]=clamp(o.v[1]+.03,U.v[1]-.05,U.v[1]);o.v[2]=U.v[2];for(let k=NB;k<NV;k++)o.v[k]=U.v[k];o.c[0]=U.c[0];o.c[1]=U.c[1];}
  return o;}
 function go(kind,clip,blend){S.kind=kind;S.clip=clip;S.t=0;S.since=0;S.layered=false;S.turn=S.from=null;S.hold=S.lag=0;hl=blend;cut=true;}
 // 이어 붙이기: 지금 보이는 자세·속도와 새 동작의 차이를 재 두고, 그 차이만 임계 감쇠로 지운다
 function takeOffset(dt){if(TWIN&&!fresh)nearFace();poseAt(P0,0);poseAt(P1,1/120);const f=fresh?0:/* 길게 끊긴 두 장면의 차이는 빠르기가 아니다: .035초부터 덜 믿고 .08초면 버린다. 그대로 밀면 창이 손에서 빠져 혼자 날아간다 */clamp((.08-lastDt)/.045,0,1)/max(lastDt,1/240),adv=min(min(dt,.025)*f,2);/* 이번 장면에 보였어야 할 옛 자세 = 지난 자세 + 그 빠르기 × 한 장면. 이것과 새 동작의 차이를 재야 바뀌는 순간 멈칫하거나 뒤로 튀지 않는다 */
  for(let j=0;j<NQ;j++){const a=j*4,b=j*3;if(fresh){for(let k=0;k<3;k++)off.x[b+k]=off.w[b+k]=0;continue;}
   
   tq[0]=-D1.q[a];tq[1]=-D1.q[a+1];tq[2]=-D1.q[a+2];tq[3]=D1.q[a+3];qmul(tq,4,D.q,a,tq,0);qlog(tv,0,tq,4);for(let k=0;k<3;k++)tv[6+k]=tv[k]*adv;qexp(tq,8,tv,6);qmul(tq,12,tq,8,D.q,a);
    tq[0]=-P0.q[a];tq[1]=-P0.q[a+1];tq[2]=-P0.q[a+2];tq[3]=P0.q[a+3];qmul(tq,4,tq,12,tq,0);qlog(off.x,b,tq,4);
   tq[0]=-P0.q[a];tq[1]=-P0.q[a+1];tq[2]=-P0.q[a+2];tq[3]=P0.q[a+3];qmul(tq,4,P1.q,a,tq,0);qlog(tv,3,tq,4);
   let n=0;for(let k=0;k<3;k++){off.w[b+k]=tv[k]*f-tv[3+k]*120;n+=off.w[b+k]**2;}n=sqrt(n);if(n>14)for(let k=0;k<3;k++)off.w[b+k]*=14/n;}
  for(let k=0;k<NB;k++){if(fresh){off.p[k]=off.u[k]=0;continue;}off.p[k]=D.v[k]+(D.v[k]-D1.v[k])*adv-P0.v[k];const lim=k<9?2.5:30;off.u[k]=clamp((D.v[k]-D1.v[k])*f-(P1.v[k]-P0.v[k])*120,-lim,lim);}
  off.p[17]=off.u[17]=0;/* 쥠 여부는 새 동작을 바로 따른다 */
  /* 손잡이를 놓고 있던 왼손은 도는 칼에 매달리지 않고 팔을 뻗어 다시 잡는다 */if(fresh)grip=1;else if(grip<1){grip=0;for(let k=0;k<3;k++)off.x[(NM+1)*3+k]=off.w[(NM+1)*3+k]=off.p[6+k]=off.u[6+k]=0;}
  rebase=!fresh;cut=fresh=false;}
 function decay(dt,o=off){const y=2*Math.LN2/hl,e=exp(-y*dt);const f=(x,w,k)=>{const j=w[k]+x[k]*y;x[k]=e*(x[k]+j*dt);w[k]=e*(w[k]-j*y*dt);};for(let k=0;k<NQ*3;k++)f(o.x,o.w,k);for(let k=0;k<NB;k++)f(o.p,o.u,k);}
 // 새 동작의 자세에 남은 차이를 얹는다
 const blendIn=(P,o)=>{for(let j=0;j<NQ;j++){qexp(tq,0,o.x,j*3);qmul(tq,4,tq,0,P.q,j*4);for(let k=0;k<4;k++)P.q[j*4+k]=tq[4+k];qnorm(P.q,j*4);}for(let k=0;k<NB;k++)P.v[k]+=o.p[k];P.v[17]=clamp(P.v[17],0,1);return P;};
 // ── 땅과 몸의 자리 ──
 const R={x:0,y:0,z:0,yaw:0,vx:0,vz:0,sx:0,sz:0,ix:0,iz:0,inst:0,first:true,speed:0,pace:0,jump:false,air:0/* 두 발이 다 뜬 채 몸이 간 지(초) */};
 const toWorld=(o,k,v,j)=>{const c=cos(R.yaw),s=sin(R.yaw);o[k]=R.x+c*v[j]+s*v[j+2];o[k+1]=R.y+v[j+1];o[k+2]=R.z-s*v[j]+c*v[j+2];};
 const toModel=(o,k,v,j)=>{const c=cos(R.yaw),s=sin(R.yaw),x=v[j]-R.x,z=v[j+2]-R.z;o[k]=c*x-s*z;o[k+1]=v[j+1]-R.y;o[k+2]=s*x+c*z;};
 // ── 발 ── 목표는 구운 앞꿈치 자리·방향(모델 기준)이고, 보이는 발은 딛기(세계에 고정)·고쳐 딛기·들고 가기 가운데 하나다
 const feet=['L','R'].map((k,n)=>({k,n,i:need('Foot_'+k),thigh:need('Thigh_'+k),shin:need('Shin_'+k),list:below(need('Thigh_'+k)),ball:new Float64Array(3),ank:new Float64Array(3)/* 지난 장면의 발목(세계) */,side:new Float64Array(3),l1:0,l2:0,mode:'new',clr:0/* 땅에서 띄운 높이 */,tw:new Float64Array(3)/* 디딜 자리(세계) */,brace:0,hold:0,b:new Float64Array(2),near:0/* 엉덩이와 발목 사이: 이보다 접히지 않는다 */,W:new Float64Array(3),yaw:0,o:new Float64Array(3),ov:new Float64Array(3),W0:new Float64Array(3),wv:new Float64Array(3),Tp:new Float64Array(3),Tv:new Float64Array(3),oy:0,u:0,dur:.17,h:0,want:true,T:new Float64Array(3),Ty:0,out:new Float64Array(3),oyaw:0,G:new Float64Array(4),miss:0,err:0,skip:false,held:0,kd:new Float64Array(3),kp:new Float64Array(3),kn:false,gap:-1/* 달리기에서 발목이 엉덩이 밑으로 가장 가까이 접히는 높이 차 */}));
 {const d=(a,b)=>hypot(G0P[a*3]-G0P[b*3],G0P[a*3+1]-G0P[b*3+1],G0P[a*3+2]-G0P[b*3+2]);for(const f of feet){f.l1=d(f.thigh,f.shin);f.l2=d(f.shin,f.i);const w=m.rig.ball[f.k];rotc(f.ball,0,G0Q,f.i*4,[w[0]-G0P[f.i*3],w[1]-G0P[f.i*3+1],w[2]-G0P[f.i*3+2]],0);rotc(f.side,0,G0Q,f.i*4,[1,0,0],0);}}
 const yawOf=(f,q,i)=>{rot(tv,9,q,i,f.side,0);return Math.atan2(-tv[11],tv[9]);};
 const REACH=.978,TAUT=.985,PULL=.05,SET=.03/* 딛는 순간, 날던 길에서 이만큼 넘게 옮겨 놓지 않는다 */,far=(f,x,z,y)=>{/* 이 자리에 y 쪽을 보고 선 발까지 다리가 닿는 정도(1 = 다 폄) */footRot(f,y);const h=f.thigh*3;return hypot(x-tv[0]-GP[h],f.T[1]-tv[1]-GP[h+1],z-tv[2]-GP[h+2])/(f.l1+f.l2);};
 const beyond=f=>{/* 디디려는 자리가 다리보다 먼가. 가는 쪽 앞이고 .05m 안으로 모자라면 엉덩이 쪽으로 그만큼 당겨 딛는다: 머리카락 하나 차이로 한 걸음을 통째로 놓치지 않는다 */const o=f.o,h=f.thigh*3;if(far(f,f.T[0]+o[0],f.T[2]+o[2],f.Ty+f.oy)<=REACH)return false;
  const x=f.T[0]+o[0]-tv[0]-GP[h],y=f.T[1]-tv[1]-GP[h+1],z=f.T[2]+o[2]-tv[2]-GP[h+2],r=hypot(x,z),L=(f.l1+f.l2)*REACH,c=cos(R.yaw),s=sin(R.yaw),d=r-sqrt(max(0,L*L-y*y));if(!(d<PULL)||x*(c*R.ix-s*R.iz)+z*(s*R.ix+c*R.iz)<=0)return true;o[0]-=x/r*d;o[2]-=z/r*d;return false;};
 const footRot=(f,y=f.oyaw)=>{/* 보이는 발 회전: 섞인 자세의 발에서 좌우 돌림만 맞춘다 */axq(tq,0,0,1,0,wrap(y-yawOf(f,f.G,0)));qmul(tq,4,tq,0,f.G,0);rot(tv,0,tq,4,f.ball,0);};
 // 다 뻗기 직전부터 부드럽게 늦춘다: 팔다리가 한순간에 탁 펴지지 않는다
 const reach=(d,L,soft=.042)=>{const s=soft*L,a=L*.999-s;return d<=a?d:a+s*(1-exp(-(d-a)/s));};
 const KNEE=1500*DEG,THIGH=1850*DEG,FLOOR=.05,/* 무릎 관절이 땅에서 떨어져 있어야 하는 높이(무릎 두께) m */thq=new Float64Array(4);for(const f of feet){f.hq=new Float64Array(4);f.hn=false;}/* 걷는 동안 무릎이 보는 쪽이 도는 빠르기(초당) */
 function legIK(f,dt){footRot(f);const i=f.i*4,ax=f.out[0]-tv[0],ay=f.out[1]-tv[1],az=f.out[2]-tv[2],h=f.thigh*3,hx=GP[h],hy=GP[h+1],hz=GP[h+2];let dx=ax-hx,dy=ay-hy,dz=az-hz;const d0=hypot(dx,dy,dz)||1e-6;dx/=d0;dy/=d0;dz/=d0;const l1=f.l1,l2=f.l2,d=max(reach(d0,l1+l2),abs(l1-l2)+.02);
  /* 무릎은 구운 자세의 무릎 축(경첩)을 지킨다: 발이 엉덩이 밑까지 접혀도 무릎이 뒤집히지 않는다 */
  rot(tv,3,GQ,f.thigh*4,[1,0,0],0);if(TW.w>0){/* 돌며 딛는 다리는 구운 다리와 놓인 자리가 다르다: 무릎은 골반에서 바깥으로 조금 벌린 앞을 본다 */const w=ease(TW.w);rot(tv,6,GQ,pelvis*4,f.knee,0);for(let k=3;k<6;k++)tv[k]+=(tv[k+3]-tv[k])*w;}let px=tv[4]*dz-tv[5]*dy,py=tv[5]*dx-tv[3]*dz,pz=tv[3]*dy-tv[4]*dx,k=hypot(px,py,pz)||1;px/=k;py/=k;pz/=k;
  {/* 도는 동작에서 달리기로 넘어가며 발이 엉덩이 옆을 스치면 무릎 축이 한 장면에 뒤집힌다: 앞 장면의 다리를 가장 짧게 돌려 옮기고, 거기서부터 정한 빠르기로만 돌린다 */const g=pelvis*4,l=KNEE*dt;if(S.legs>0&&f.kn){rot(tv,3,GQ,g,f.kd,0);rot(tv,6,GQ,g,f.kp,0);swing(tq,8,tv[3],tv[4],tv[5],dx,dy,dz);rot(tv,3,tq,8,tv,6);const x=tv[3],y=tv[4],z=tv[5],a=Math.atan2((y*pz-z*py)*dx+(z*px-x*pz)*dy+(x*py-y*px)*dz,x*px+y*py+z*pz);if(abs(a)>l){const c=cos(l),s=a<0?-sin(l):sin(l);px=x*c+(dy*z-dz*y)*s;py=y*c+(dz*x-dx*z)*s;pz=z*c+(dx*y-dy*x)*s;}}
   tv[3]=dx;tv[4]=dy;tv[5]=dz;rotc(f.kd,0,GQ,g,tv,3);tv[3]=px;tv[4]=py;tv[5]=pz;rotc(f.kp,0,GQ,g,tv,3);f.kn=true;}
  const c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),s=sqrt(1-c*c);
  {/* 무릎은 땅속으로 들어가지 않는다(쓰러지고 일어날 때): 닿을 만큼만 엉덩이~발목 축으로 돌린다 */const need=(FLOOR-hy-dy*l1*c)/(l1*s||1e-6);if(py<need){const qx=dy*pz-dz*py,qy=dz*px-dx*pz,qz=dx*py-dy*px,m=hypot(py,qy)||1e-6,a0=Math.atan2(qy,py),b=Math.acos(clamp(need/m,-1,1)),t1=wrap(a0+b),t2=wrap(a0-b),t=abs(t1)<abs(t2)?t1:t2,C=cos(t),D=sin(t);px=px*C+qx*D;py=py*C+qy*D;pz=pz*C+qz*D;}}
  const kx=dx*l1*c+px*l1*s,ky=dy*l1*c+py*l1*s,kz=dz*l1*c+pz*l1*s,x0=dy*pz-dz*py,x1=dz*px-dx*pz,x2=dx*py-dy*px;
  frameq(tq,8,x0,x1,x2,kx/l1,ky/l1,kz/l1);const fx=dx*d-kx,fy=dy*d-ky,fz=dz*d-kz,fl=hypot(fx,fy,fz)||1;frameq(tq,12,x0,x1,x2,fx/fl,fy/fl,fz/fl);
  {/* 달리다가 가는 쪽을 확 꺾을 때: 뜬 다리의 허벅지가 한 장면에 휙 돌지 않는다. 못 따라간 만큼 발이 한두 장면 늦게 온다 */const p=par[f.thigh]*4,q=f.hq;qcmul(thq,0,GQ,p,tq,8);if(f.hn&&dt>0&&f.mode==='air'&&(S.kind==='run'||S.layered)&&!TW.on&&!(TW.w>0)&&!R.jump){const e=q[0]*thq[0]+q[1]*thq[1]+q[2]*thq[2]+q[3]*thq[3],a=Math.acos(min(1,abs(e))),l=THIGH*dt/2;if(a>l){const n=sin(a),u=sin(a-l)/n,v=(e<0?-1:1)*sin(l)/n;for(let k=0;k<4;k++)thq[k]=q[k]*u+thq[k]*v;tv[6]=kx;tv[7]=ky;tv[8]=kz;rotc(tv,9,tq,8,tv,6);qmul(tq,0,GQ,p,thq,0);rot(tv,6,tq,0,tv,9);const X=dx*d-tv[6],Y=dy*d-tv[7],Z=dz*d-tv[8],g=hypot(X,Y,Z)||1,y=tv[7]+Y/g*l2-dy*d;/* 발이 뜻한 데보다 내려온 만큼 */
   if(f.out[1]+y>min(f.out[1],.03)){for(let k=0;k<4;k++)tq[8+k]=tq[k];rot(tv,9,tq,8,[1,0,0],0);const c=(tv[9]*X+tv[10]*Y+tv[11]*Z)/g,i0=tv[9]-X/g*c,i1=tv[10]-Y/g*c,i2=tv[11]-Z/g*c,m=hypot(i0,i1,i2)||1;frameq(tq,12,i0/m,i1/m,i2/m,X/g,Y/g,Z/g);}else qcmul(thq,0,GQ,p,tq,8);}}q.set(thq);f.hn=true;}
  qcmul(LQ,f.thigh*4,GQ,par[f.thigh]*4,tq,8);qcmul(LQ,f.shin*4,tq,8,tq,12);qcmul(LQ,i,tq,12,tq,4);fkFrom(f.list);f.miss=max(0,d0-d);}
 const herm=u=>u*(1+u*u*(-6+u*(8-3*u)));/* 값 0→0, 처음 기울기 1, 끝 기울기 0 */
 const STEP={near:.06,turn:14*DEG,dur:.17,lift:.06},SWING={cap:14,y:14},BRACE={sink:.055,carry:.10,far:.50,near:.22,hold:.12},UNFOLD={d:.56,v:3.6},LATE={u:.55,v:1.5,dur:.12},CLEAR={h:.045,from:1.2,to:4},LOW={h:.034,from:.12,to:.42},FELL={h:.034,from:.35,to:1.6},SIDE={y:.08,t:.06,from:.2,to:.45,k:14};/* 땅 위를 이보다 빨리 지나가는 발은 끌리지 않게 이만큼 뜬다. 제자리 획에서 발을 옮길 때는 느려도 뜬다 */
 // 몸째 도는 동작(TURN)을 하며 걸을 때: 도는 골반에 매달린 두 발이 차례로 땅을 딛는다. 발이 도는 쪽 옆을 지나는 동안은 원을 도는 빠르기가 몸이 가는 빠르기와 거의 같아, 땅에 붙인 채로 몸이 지나가면 된다
 const TW={on:false,w:0,y:0,d:0,r:.30,lift:.13,arc:72*DEG,out:35*DEG,sec:.10};for(const f of feet){f.knee=new Float64Array(3);rot(tv,0,G0Q,f.thigh*4,[1,0,0],0);axq(tq,0,0,1,0,(f.n?-1:1)*TW.out);rot(tv,3,tq,0,tv,0);rotc(f.knee,0,G0Q,pelvis*4,tv,3);}
 function twirl(dir,dt){const go=Math.atan2(R.ix,R.iz)-R.yaw,px=GP[pelvis*3],pz=GP[pelvis*3+2],y=TW.y;
  for(const f of feet){const a=y+(f.n?-PI/2:PI/2),e=wrap(a-go-dir*PI/2),u=clamp((abs(e)-TW.arc)/(PI-TW.arc),0,1);f.want=abs(e)<TW.arc;if(f.skip&&dir*e<TW.arc-40*DEG&&hypot(f.o[0],f.o[2])<max(.12,R.inst*dt))f.skip=false;/* 너무 일찍 뗀 발도 아직 디딜 때가 남았으면 다시 딛는다 */f.T[0]=px+sin(a)*TW.r;f.T[2]=pz+cos(a)*TW.r;f.T[1]=TW.lift*sin(PI*pow(min(1,u*1.15),.8));f.Ty=y;}}
 // 이 발이 다시 땅에 닿을 때까지(초, 길어야 .06): 닿기 직전에는 띄우지 않는다
 const U2=newPose(),lands=(f,dt)=>{if(S.kind==='run'||S.layered){const L=strides(),w=L[Math.floor(S.runT/m.clips.run.T*L.length)%L.length].wait[f.n];return w>0||f.want?w:.06;/* 막 떼는 발 */}for(let t=.012;t<.06;t+=.012)if(poseAt(U2,t).c[f.n]===1)return t;return .06;};
 const GAIT={side:0,run:false/* 앞 장면에 달리던 다리였나 */,pick:false/* 이번 장면에 걸음을 새로 골랐나 */};
 /* 벽을 스치며 미끄러지면 몸은 옆으로 가는데 발은 앞뒤로만 젓는다: 내려앉는 발은 세계에서 본 빠르기를 줄이며 멈춰서 디딘다(12cm 쓸림 → 5cm). 곧게 달릴 때는 0 */
 const side=(f,a)=>{if(!(a>0))return;const q=a*sstep(SIDE.from,SIDE.to,GAIT.side);if(q>0){toModel(tv,6,f.W0,0);f.o[0]-=(f.T[0]+f.o[0]-tv[6])*q;f.o[2]-=(f.T[2]+f.o[2]-tv[8])*q;}};
 function footwork(dt,scale){const fell=S.kind==='dead'||S.kind==='rise'/* 쓰러지고 일어나는 몸: 접힌 다리를 펴 내리는 규칙을 쓰지 않는다(누우면 엉덩이가 발만큼 낮다) */,tn=S.kind==='attack'?S.turn:S.kind==='skill'&&!S.layered?TURN[S.clip]:null,spin=!!tn&&!R.jump&&R.inst>1.6,run=S.kind==='run'||S.layered||spin,glide=R.jump||(R.inst>(S.clip==='Dash'?2.6:1.6)&&!run),swap=spin!==TW.on,still=spin?swap||rebase:swap&&!rebase;/* 딛는 방식만 바뀌었다: 새 목표의 빠르기는 아직 모른다 */if(swap)rebase=true;else if(run&&!spin&&GAIT.run&&!GAIT.pick)rebase=false;/* 다리는 달리던 그대로이고 윗몸만 바뀌었다: 디디려던 발을 새로 시작하면 그 자리에 뚝 떨어져 걸음이 짧아진다 */GAIT.run=run&&!spin;GAIT.pick=false;
  {const c=cos(R.yaw),s=sin(R.yaw),q=GAIT.run&&R.inst>.5&&abs(R.yv)<3/* 도는 중이면 벽이 아니라 방향을 꺾는 것 */?abs(c*R.ix-s*R.iz)/R.inst:0;GAIT.side+=(q-GAIT.side)*(q>0?1-exp(-SIDE.k*dt):1);}
  for(const f of feet){if(f.mode==='moved')f.mode='down';const c=18+f.n*4;f.want=P.c[f.n]===1;let x=P.v[c],y=P.v[c+1],z=P.v[c+2];if(run&&scale<.999){z=.03+(z-.03)*scale;y*=.45+.55*scale;}f.T[0]=x;f.T[1]=y;f.T[2]=z;f.Ty=P.v[c+3];for(let k=0;k<4;k++)f.G[k]=GQ[f.i*4+k];}
  {rot(tv,0,GQ,pelvis*4,[0,0,1],0);const y=Math.atan2(tv[0],tv[2]);TW.d=wrap(y-TW.y);TW.y=y;}if(spin)twirl(tn.dir,dt);TW.on=spin;TW.w=clamp(TW.w+(spin?dt:-dt)/TW.sec,0,1);
  /* 멈춤: 몸이 한 장면에 서면 앞쪽 발이 가던 쪽 앞에 바로 디뎌 버티고(brace), 무릎을 굽혀 힘을 받은 뒤에 제자리로 거둔다. 두 발이 다 뜬 채 뒤로 헤엄치지 않는다 */
  const stand=!run&&!R.jump&&(S.kind==='idle'||S.kind==='guard');if(!stand)for(const f of feet)f.brace=0;
  if(S.halt&&stand){const k=hypot(R.kx,R.kz)||1,c=cos(R.yaw),s=sin(R.yaw),dx=(c*R.kx-s*R.kz)/k,dz=(s*R.kx+c*R.kz)/k,px=GP[pelvis*3],pz=GP[pelvis*3+2],go=f=>(f.out[0]-px)*dx+(f.out[2]-pz)*dz,set=feet.find(f=>f.mode==='down'&&go(f)>.05),f=set||(go(feet[0])>go(feet[1])?feet[0]:feet[1]);
   if(set){f.brace=2;f.hold=BRACE.hold;}else if(f.mode!=='down'&&go(f)>-.30){footRot(f);const L=(f.l1+f.l2)*.985,y=GP[f.thigh*3+1]-BRACE.sink+tv[1],r=min(BRACE.far,sqrt(max(.01,L*L-y*y))+BRACE.carry),u=clamp(go(f)+clamp((f.wv[0]*R.kx+f.wv[2]*R.kz)/k*.022,.02,.16),min(BRACE.near,r),r),w=(f.out[0]-px)*dz-(f.out[2]-pz)*dx;f.b[0]=px+dx*u+dz*w;f.b[1]=pz+dz*u-dx*w;f.brace=1;}}
  S.halt=false;
  for(const f of feet){const c=18+f.n*4;if(f.brace===1){f.want=true;f.T[0]=f.b[0];f.T[1]=0;f.T[2]=f.b[1];}
   /* 목표 발의 빠르기(모델 기준) */for(let k=0;k<3;k++)f.Tv[k]=still||f.brace===1?0:rebase?(P1.v[c+k]-P0.v[c+k])*120:dt>0?(f.T[k]-f.Tp[k])/dt:0;f.Tp.set(f.T);}
  if(push.k>0){/* 맞고 물러서는 발: 디딜 자리만 옮기면 내딛는 법이 알아서 한 발 옮기고, 다시 돌려놓으면 제자리로 거둔다 */const f=feet[push.n];f.T[0]+=push.x*push.k;f.T[2]+=push.z*push.k;}
  for(const f of feet){const T=f.T,o=f.o,v=f.ov;let now=false;if(run&&S.act>0&&!rebase&&f.mode==='air'){/* 뻗고 있던 다리는 도는 골반에 매달려 함께 돌며 접힌다 */const c=cos(TW.d),s=sin(TW.d);for(const q of [o,v]){const x=q[0],z=q[2];q[0]=c*x+s*z;q[2]=c*z-s*x;}}
   const start=(mode,dur)=>{/* 앞 장면의 자리와 빠르기에서 이어 간다 */if(f.brace===1){/* 버티는 발은 제가 날던 힘으로 내려선다. 디딜 자리를 벌써 지나쳤으면 더 나가지 않는다 */const a=f.b[0]-f.out[0],b=f.b[1]-f.out[2],c=cos(R.yaw),s=sin(R.yaw),x=c*f.wv[0]-s*f.wv[2],z=s*f.wv[0]+c*f.wv[2];if(a*x+b*z<0){f.wv[0]*=.2;f.wv[2]*=.2;}}else if(f.wv[0]||f.wv[2]){f.wv[0]-=R.kx;f.wv[2]-=R.kz;const x=f.wv[0]-R.ix,z=f.wv[2]-R.iz,q=14/max(14,hypot(x,f.wv[1],z));/* 도는 발이 달리기로 넘어갈 때 몸보다 너무 빨리 뒤로 날아가지 않게 */f.wv[0]=R.ix+x*q;f.wv[1]*=q;f.wv[2]=R.iz+z*q;}{const q=mode==='step'?0:dt;/* 내딛는 발은 f.u 가 이번 장면을 센다 */for(let k=0;k<3;k++)tv[k]=f.W[k]+f.wv[k]*q;}toModel(tv,6,tv,0);o[0]=tv[6]-T[0];o[1]=tv[7]-T[1];o[2]=tv[8]-T[2];f.oy=wrap(f.yaw-R.yaw-f.Ty);const c=cos(R.yaw),s=sin(R.yaw),x=f.wv[0]-R.ix,z=f.wv[2]-R.iz;v[0]=c*x-s*z-f.Tv[0];v[1]=f.wv[1]-f.Tv[1];v[2]=s*x+c*z-f.Tv[2];if(run&&S.act>0&&dt>0){/* 도는 골반에서 본 빠르기 */const w=TW.d/dt;v[0]-=w*(spin?tv[8]-GP[pelvis*3+2]:o[2]);v[2]+=w*(spin?tv[6]-GP[pelvis*3]:o[0]);}const n=hypot(v[0],v[1],v[2]),m=mode==='step'?(f.brace===1?.80:.42)/max(dur,.05):run&&!spin&&!(TW.w>0)?SWING.cap:4;if(n>m)for(let k=0;k<3;k++)v[k]*=m/n;f.y=run?clamp(26-(min(n,m)-4)*1.3,SWING.y,26):clamp(23-(hypot(o[0],o[2])-.2)*20,SWING.y,23);/* 멈춰 있던 발은 한 장면에 튀어 나가지 않고, 땅에 남았다가 몸을 따라잡는다 */f.mode=mode;f.u=0;if(dur)f.dur=dur;now=run&&!spin;/* 자리는 벌써 이번 장면 끝의 것이다: 이 장면에는 더 밀지 않는다 */};
   if(f.mode==='new'){f.mode='air';o.fill(0);v.fill(0);f.oy=0;}
   else if(R.jump&&!run&&f.want&&(f.mode==='down'||f.out[1]<.03)){/* 서 있다가 점멸: 딛고 있던 발은 옮겨진 그 자리를 그대로 디딘다. 뜬 발로 두면 다음 장면에 도는 몸에 7~12cm 끌려가 닿는다 */f.mode='down';toWorld(f.W,0,f.out,0);f.W[1]=R.y;f.yaw=R.yaw+f.oyaw;}
   else if(R.jump){/* 순간 이동: 몸에서 본 발 자리에서 이어 간다 */for(let k=0;k<3;k++)o[k]=f.out[k]-T[k];v.fill(0);f.oy=wrap(f.oyaw-f.Ty);f.mode='air';}
   else if(glide){if(rebase||f.mode!=='air')start('air');}
   else if(f.mode==='down'){toModel(tv,6,f.W,0);const ex=tv[6]-T[0],ez=tv[8]-T[2],ey=abs(wrap(f.yaw-R.yaw-f.Ty)),e=f.err=hypot(ex,ez),other=feet[1-f.n];
    if(!f.want&&!(spin&&(f.held+=dt)<max(.02,dt*1.1)&&e<.45)){start('air');if(LIFTS&&!run&&S.act>0&&!rebase&&dt>0&&f.Tv[1]>1.2/* 살짝 뒤척이는 발 말고 정말 드는 발만 */&&e<.07+hypot(f.Tv[0],f.Tv[2])*dt){for(let k=0;k<3;k++)o[k]+=f.Tv[k]*dt;v.fill(0);}/* 발을 높이 들어 내딛도록 짠 동작(머리에 lift)은 디딘 자리에 있던 그대로 따라간다. 멈춰 있던 발의 빠르기에서 이으면 들어 올린 높이가 거의 다 깎여 발을 끌며 내딛는 것처럼 보인다 */}else if(run){if(e>.45||far(f,tv[6],tv[8],f.yaw-R.yaw)>REACH){/* 몸이 벌써 떠났다: 다리가 다 펴지기 전에 살짝 들어 다음 디딤까지 가져간다 */start('air');v[1]+=2.2;f.skip=true;}}
    else if(f.brace===2&&(f.hold-=dt)>0);/* 버티는 중 */else if((f.brace=0,e>STEP.near||ey>STEP.turn)&&((other.mode==='down'&&other.want)||(e>.30||ey>50*DEG)&&!(HIPS&&hips.on&&other.mode==='step'&&other.u<HIPS.wait/* 뒤따라 도는 허리: 첫 발이 반쯤 간 다음에 둘째 발이 간다 */))||e>.03&&!fell&&far(f,tv[6],tv[8],f.yaw-R.yaw)>(HIPS&&hips.on&&other.mode==='step'&&other.u<HIPS.wait?1.05/* 반동(R4140)이 골반을 밀어도 둘째 발은 첫 발이 반쯤 간 다음에 */:1.004)/* 엉덩이가 떠나 다리가 다 펴지고도 모자란다: 다른 발을 기다리지 않고 옮겨 딛는다 */){start('step',STEP.dur*clamp(.70+e*1.2+ey*.2,.75,1.2)*(S.clip==='calm'&&S.kind==='idle'?1.6:1));f.h=STEP.lift*clamp(.45+e*2.6+ey*.4,.5,1.5);stats.steps++;}}
   else if(f.brace===1&&rebase){start('step',clamp(.06+f.out[1]*.14,.06,.11));f.h=.012;}
   else if(rebase){if(run&&!spin&&f.want&&f.mode==='air'&&f.out[1]<.12)f.wv.fill(0);/* 딛는 방식이 바뀌며 바로 딛을 발은 지나가던 빠르기를 버리고 보이던 그 자리에 내려선다 */if(run&&!spin)start('air');/* 자세를 고치던 발은 그대로 달리기의 뒷발이 된다 */else start(f.mode,f.mode==='step'?max(.12,f.dur*(1-f.u),fell?.12+min(.18,hypot(f.out[0]-T[0],f.out[2]-T[2])*.26):0):0);}
   if(!f.want||!run)f.skip=false;
   if(f.mode==='air'){if(run&&!spin&&f.want&&!f.skip&&!now&&T[1]+o[1]<=.05&&dt>0){for(let k=0;k<3;k++)tv[k]=f.W0[k]+f.wv[k]*dt;toModel(tv,6,tv,0);const x=tv[6]-T[0]-o[0],z=tv[8]-T[2]-o[2],d=hypot(x,z);if(d>SET){o[0]+=x*(1-SET/d);o[2]+=z*(1-SET/d);}}
    f.no=false;if(f.want&&!glide&&!f.skip&&!(run&&T[1]+o[1]>.05)/* 들려 있던 발은 내려온 다음 딛는다 */&&!(spin&&hypot(o[0],o[2])>max(.15,R.inst*dt))&&!(run&&!spin&&beyond(f))/* 다리가 닿지 않는 자리에는 내려놓지 않는다 */){const e=hypot(o[0],o[2]);if(!run&&(e>.03||T[1]+o[1]>.03||abs(f.oy)>8*DEG)){start('step',fell?.12+min(.18,e*.26)/* 쓰러지는 몸의 발은 제자리로 급히 돌아오지 않고 무릎 꿇을 자리로 바로 간다 */:clamp(.10+e*.20,.10,.22));f.h=fell?min(.05,e*.12):clamp(.012+e*.25,.024,.05);}else{if(run&&!spin&&!now&&dt>0)side(f,1);f.mode='plant';}}
    else{f.no=f.want;/* 디딜 때인데 아직 닿지 않는 자리에 있다 */ /* 임계 감쇠: 이어받은 빠르기까지 부드럽게 지운다 */const y=f.y||(run?26:23),e=exp(-y*dt);for(let k=0;k<3;k++){const j=v[k]+o[k]*y;o[k]=e*(o[k]+(now?o[k]*y:j)*dt);v[k]=e*(v[k]-j*y*dt);}f.oy*=exp(-dt*18);
     if(run&&!spin&&!now&&dt>0&&T[1]+o[1]<SIDE.y)side(f,clamp(1-lands(f,dt)/SIDE.t,0,1));}}
   toWorld(tv,9,T,0);{const w=dt>0?hypot(tv[9]-f.tw[0],tv[11]-f.tw[2])/dt:0;f.tw[0]=tv[9];f.tw[2]=tv[11];/* 다 디뎌 갈 때 몸이 확 돌면, 발이 달아나는 자리를 따라 땅에 붙은 채 쓸려 간다 → 아직 내려놓지 않는다 */if(f.mode==='step'&&!rebase&&!R.jump&&f.want&&f.u>LATE.u&&w>LATE.v)start('step',LATE.dur);}
   if(f.mode==='step'){f.u+=dt/f.dur;if(!f.want){const u=clamp(f.u-dt/f.dur,0,1),k=1-ease(u),h=herm(u)*f.dur;for(let j=0;j<3;j++){o[j]=o[j]*k+v[j]*h;v[j]=0;}if(!fell)o[1]+=f.h*sin(PI*u);/* 내딛다 만 발이 들려 있던 높이를 잃고 뚝 떨어지지 않게 */f.oy*=k;f.mode='air';}else if(f.u>=1){o.fill(0);v.fill(0);f.oy=0;f.mode='plant';}}
   if(f.mode==='down'){toModel(tv,6,f.W,0);f.out[0]=tv[6];f.out[1]=spin&&!f.want?0:T[1];f.out[2]=tv[8];f.oyaw=f.yaw-R.yaw;f.wv.fill(0);f.W0.set(f.W);if(R.jump)f.mode='moved';/* 옮겨진 장면은 디딘 장면이 아니다 */continue;}
   const st=f.mode==='step',k=st?1-ease(f.u):1,h=st?herm(clamp(f.u,0,1))*f.dur:0;f.out[0]=T[0]+o[0]*k+v[0]*h;f.out[1]=max(T[1]+o[1]*k+v[1]*h+(st?f.h*sin(PI*clamp(f.u,0,1)):0),min(T[1],0));f.out[2]=T[2]+o[2]*k+v[2]*h;f.oyaw=f.Ty+f.oy*k;
   if(!spin&&!fell&&!(TW.w>0)&&f.mode!=='plant'&&(S.act>0||!run)){footRot(f);f.out[1]=max(min(f.out[1],GP[f.thigh*3+1]+tv[1]-f.gap),min(T[1],0));}/* 공격 자세로 골반이 낮아진 채 달릴 때 접어 올린 발이 엉덩이까지 올라와 허벅지가 한 장면에 휙 돌지 않게 */
   /* 달리다 멈추거나 자세로 넘어갈 때, 엉덩이까지 접어 올렸던 발이 낮아지는 골반 바로 밑을 스치면 허벅지가 한 장면에 휙 돈다 → 접힌 다리를 내리면서 지나가게 한다 */
   {footRot(f);const h=f.thigh*3,x=f.out[0]-tv[0]-GP[h],z=f.out[2]-tv[2]-GP[h+2],r=x*x+z*z,y=GP[h+1]+tv[1],d=sqrt(r+(y-f.out[1])**2),L=UNFOLD.d*(f.l1+f.l2);
    /* 몸이 떠난 자리에 남은 발은 다리가 다 펴지면 끌려간다. 뜻한 자리도 보이는 자리를 따라오게 해야 그 빠르기를 알고 들어 올린다 */if(run&&!spin&&f.mode==='air'){const l=f.l1+f.l2,m=max(TAUT*l,min(.998*l,hypot(T[0]-tv[0]-GP[h],T[1]-y,T[2]-tv[2]-GP[h+2])));if(d>m){const q=1-m/d;f.out[0]-=x*q;f.out[2]-=z*q;f.out[1]+=(y-f.out[1])*q;}}
    if(run||R.jump||fell)f.near=min(d,L);else{f.near=min(L,f.near+UNFOLD.v*dt);if(f.mode!=='plant'&&!glide&&r<f.near*f.near)f.out[1]=max(min(f.out[1],y-sqrt(f.near*f.near-r)),min(T[1],0));}}
   toWorld(f.W,0,f.out,0);if(dt>0&&!R.jump){const C=run||spin?CLEAR:fell?FELL:LOW,sp=hypot(f.W[0]-f.W0[0],f.W[2]-f.W0[2])/dt,g=clamp((sp-C.from)/(C.to-C.from),0,1);f.clr=max(0,f.clr+clamp(C.h*ease(g)*(st?min(1,4*(1-f.u)):spin||glide?1/* 디딜 때면 곧 plant 가 된다 */:g>0&&!f.skip&&!f.no/* 몸이 떠나 일찍 든 발은 이번 디딤을 건너뛴다. 아직 못 딛는 발도 스치지 않게 든 채로 간다 */?clamp(lands(f,dt)/((.05-.032*clamp((sp-1)/2.5,0,1))*(run||fell?1:.3/* 서 있는 몸이 돌거나 자세를 바꿀 때는 발이 멈춘 다음에 내려놓는다 */)*clamp(.0167/dt,.4,1)/* 장면이 성기면 그 한 장면이 뜬 모습의 전부다 */)/* 빨리 지나가는 발은 닿기 바로 앞에서야 내린다 */,0,1):1)-f.clr,-1.8*dt,max(f.skip?2.6:1.2,min(4,(C===LOW||C===FELL?1.1:.3)*sp))/* 빨리 끌려갈 발일수록 얼른 뜬다 */*dt));if(f.mode!=='plant'&&f.out[1]<f.clr){f.out[1]=f.clr;f.W[1]=R.y+f.clr;}}else if(R.jump)f.clr=0;f.yaw=R.yaw+f.oyaw;if(f.mode==='plant'){f.mode='down';f.W[1]=R.y;f.held=0;if(f.brace===1){f.brace=2;f.hold=BRACE.hold;}}
   if(dt>0){for(let j=0;j<3;j++)f.wv[j]=R.jump?0:(f.W[j]-f.W0[j])/dt;f.W0.set(f.W);}}
  R.air=feet.some(f=>f.mode==='down')||!(R.inst>1.6)?0:R.air+dt;
 }
 // ── 무기를 놓았다 쥐는 손 ── 보통은 왼손(무기는 오른손). 활은 왼손에 있고 오른손이 시위를 쥔다(동작 파일의 hand)
 const MAINH=m.hand==='L'?'L':'R',OFFH=MAINH==='L'?'R':'L',arm=[OFFH,MAINH].map(k=>({a:need('Arm_'+k),f:need('Forearm_'+k),h:need('Weapon_Socket_'+k),list:below(need('Arm_'+k))})),len=(a,b)=>hypot(G0P[a*3]-G0P[b*3],G0P[a*3+1]-G0P[b*3+1],G0P[a*3+2]-G0P[b*3+2]);for(const a of arm){a.l1=len(a.a,a.f);a.l2=len(a.f,a.h);}
 const aq=new Float64Array(28);
 function handIK(w){const A=arm[0],M=arm[1],h=A.h*3,W=weapon*4;let x=0,y=0,z=0;const aim=()=>{qmul(aq,0,GQ,W,P.q,QL);rot(tv,0,GQ,W,P.v,6);x=GP[weapon*3]+tv[0];y=GP[weapon*3+1]+tv[1];z=GP[weapon*3+2]+tv[2];if(w<1){x=GP[h]+(x-GP[h])*w;y=GP[h+1]+(y-GP[h+1])*w;z=GP[h+2]+(z-GP[h+2])*w;qcmul(aq,4,GQ,A.h*4,aq,0);qlog(tv,0,aq,4);tv[0]*=w;tv[1]*=w;tv[2]*=w;qexp(aq,4,tv,0);qmul(aq,0,GQ,A.h*4,aq,4);}};aim();
  /* 두 손으로 쥔 채 자세가 섞이는 동안 자루가 왼팔이 닿는 데보다 멀리 지나가면, 놓치지 않고 두 손이 닿는 데까지 자루를 당겨 온다 */
  if(m.pull&&w>=1&&par[weapon]===M.h){const s=A.a*3,m=M.h*3,L=A.l1+A.l2;for(let n=0;n<2;n++){const dx=x-GP[s],dy=y-GP[s+1],dz=z-GP[s+2],d=hypot(dx,dy,dz),e=d-L*.990;if(e<1e-5)break;for(let k=0;k<4;k++)aq[k]=GQ[M.h*4+k];limb(M,GP[m]-dx/d*e,GP[m+1]-dy/d*e,GP[m+2]-dz/d*e,1);aim();}}
  limb(A,x,y,z,w);}
 // 두 마디 팔을 (x,y,z) 에, 손을 aq[0..3] 방향으로
 function limb(A,x,y,z,w){const s=A.a*3,sx=GP[s],sy=GP[s+1],sz=GP[s+2];let dx=x-sx,dy=y-sy,dz=z-sz;const d0=hypot(dx,dy,dz)||1e-6;dx/=d0;dy/=d0;dz/=d0;const {l1,l2}=A,L=l1+l2,d=max(reach(d0,L,.014+.034*(1-w)),abs(l1-l2)+.02);A.far=max(0,d0-L*.997);A.miss=w<1?0:A.far;/* 아직 다가가는 손은 놓친 손이 아니다 */
  // 예전 팔꿈치 축: 위팔·아래팔이 이루는 면
  rot(tv,3,GQ,A.a*4,[0,1,0],0);rot(tv,6,GQ,A.f*4,[0,1,0],0);let nx=tv[4]*tv[8]-tv[5]*tv[7],ny=tv[5]*tv[6]-tv[3]*tv[8],nz=tv[3]*tv[7]-tv[4]*tv[6],n=hypot(nx,ny,nz);if(n<.02){rot(tv,0,GQ,A.a*4,[1,0,0],0);nx=tv[0];ny=tv[1];nz=tv[2];n=hypot(nx,ny,nz);}nx/=n;ny/=n;nz/=n;
  frameq(aq,8,nx,ny,nz,tv[3],tv[4],tv[5]);frameq(aq,12,nx,ny,nz,tv[6],tv[7],tv[8]);
  let px=dy*nz-dz*ny,py=dz*nx-dx*nz,pz=dx*ny-dy*nx;n=hypot(px,py,pz)||1;px/=n;py/=n;pz/=n;if(A.pull>0){/* 손목이 곧게 이어지는 팔꿈치 자리 쪽으로 */rot(tv,0,aq,0,A.back,0);tv[0]+=x-sx;tv[1]+=y-sy;tv[2]+=z-sz;const g=tv[0]*dx+tv[1]*dy+tv[2]*dz;tv[0]-=g*dx;tv[1]-=g*dy;tv[2]-=g*dz;const l=hypot(tv[0],tv[1],tv[2])||1,u=A.pull*sstep(.1,.5,1-(tv[0]*px+tv[1]*py+tv[2]*pz)/l)/* 벌써 뒤에 있는 팔꿈치는 그대로 */;px+=(tv[0]/l-px)*u;py+=(tv[1]/l-py)*u;pz+=(tv[2]/l-pz)*u;n=hypot(px,py,pz)||1;px/=n;py/=n;pz/=n;}const c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),q=sqrt(1-c*c),ex=dx*l1*c+px*l1*q,ey=dy*l1*c+py*l1*q,ez=dz*l1*c+pz*l1*q,X0=py*dz-pz*dy,X1=pz*dx-px*dz,X2=px*dy-py*dx,fx=dx*d-ex,fy=dy*d-ey,fz=dz*d-ez,fl=hypot(fx,fy,fz)||1;
  frameq(aq,16,X0,X1,X2,ex/l1,ey/l1,ez/l1);qcmul(aq,20,aq,8,GQ,A.a*4);qmul(aq,24,aq,16,aq,20);const na=[aq[24],aq[25],aq[26],aq[27]];
  frameq(aq,16,X0,X1,X2,fx/fl,fy/fl,fz/fl);qcmul(aq,20,aq,12,GQ,A.f*4);qmul(aq,24,aq,16,aq,20);
  qcmul(LQ,A.a*4,GQ,par[A.a]*4,na,0);qcmul(LQ,A.f*4,na,0,aq,24);qcmul(LQ,A.h*4,aq,24,aq,0);fkFrom(A.list);}
 /* 동작이 막 바뀌어 자세가 섞이는 동안 자루나 시위가 어깨 코앞을 스치면, 거기 붙들린 팔꿈치가 한 장면에 뒤집힌다 → 가슴에서 본 위팔·아래팔·손을 정한 빠르기로만 돌려 따라가게 한다. 손은 두세 장면 늦게 제자리에 닿는다 */
 const CHEST=need('Spine_Chest'),ARMS=Object.freeze({cut:(opt.armRate??1900)*DEG,most:(opt.armMost??2700)*DEG,k:[1,1.15,1.5],t:.24}),OA=arm[0],armq=new Float64Array(12),BONE=[0,1,0];OA.on=OA.late=false;
 function armEase(dt){const c=CHEST*4,b=[OA.a,OA.f,OA.h],go=OA.on,w=(S.arms>0&&!NOCK.on/* 첫 화살을 당기는 손은 늦으면 화살이 옆을 본다 */?ARMS.cut:ARMS.most)*dt;let late=false;for(let n=0;n<3;n++){const i=b[n]*4,l=w*ARMS.k[n];qcmul(aq,0,GQ,c,GQ,i);if(go){let d=0;for(let k=0;k<4;k++)d+=aq[k]*armq[n*4+k];const a=2*Math.acos(clamp(abs(d),0,1));if(a>l){/* 뼈가 가리키는 쪽은 동작 그대로 두고 제 축으로 도는 것부터 나눠 돌린다(손이 덜 늦는다) */rot(tv,0,armq,n*4,BONE,0);rot(tv,3,aq,0,BONE,0);const s=Math.acos(clamp(tv[0]*tv[3]+tv[1]*tv[4]+tv[2]*tv[5],-1,1));if(n<2&&s<l){swing(aq,4,tv[0],tv[1],tv[2],tv[3],tv[4],tv[5]);qmul(aq,8,aq,4,armq,n*4);let e=0;for(let k=0;k<4;k++)e+=aq[k]*aq[8+k];slerp(aq,0,aq,8,aq,0,min(1,sqrt(l*l-s*s)/max(2*Math.acos(clamp(abs(e),0,1)),1e-6)));}else slerp(aq,0,armq,n*4,aq,0,l/a);qmul(GQ,i,GQ,c,aq,0);late=true;}}for(let k=0;k<4;k++)armq[n*4+k]=aq[k];}
  OA.on=true;OA.late=late;S.arms=max(0,S.arms-dt);if(late){qcmul(LQ,OA.a*4,GQ,par[OA.a]*4,GQ,OA.a*4);qcmul(LQ,OA.f*4,GQ,OA.a*4,GQ,OA.f*4);qcmul(LQ,OA.h*4,GQ,OA.f*4,GQ,OA.h*4);fkFrom(OA.list);}}
 // 실제로 보인 왼팔(IK 뒤)과 무기에서 본 왼손 자리를 남긴다 → 다음에 동작이 바뀔 때 여기서 이어 간다(놓을 때도 다시 쥘 때도 손이 돌아가지 않는다)
 const mArmL=['Arm_'+OFFH,'Forearm_'+OFFH,'Weapon_Socket_'+OFFH].map(n=>[m.bones.indexOf(n),need(n)]);
 function shown(missed){for(const [j,b] of mArmL){for(let k=0;k<4;k++)D.q[j*4+k]=LQ[b*4+k];if(flung&&b===arm[0].a)qmul(D.q,j*4,armWas,4,LQ,b*4);/* 맞아 휘둘린 몫은 용수철이 따로 얹는다: 여기 적어 두면 동작이 바뀌는 순간 두 번 얹혀 손이 14cm 튄다 */}if(weapon===undefined)return;const h=arm[0].h,W=weapon*4;qcmul(D.q,QL,GQ,W,GQ,h*4);if(missed)return;/* 팔이 짧아 자루에 못 닿은 손은 노리던 자리를 기억한다: 벌어진 틈을 제자리로 여기면 다음 동작이 그 틈을 더 벌린다 */tv[0]=GP[h*3]-GP[weapon*3];tv[1]=GP[h*3+1]-GP[weapon*3+1];tv[2]=GP[h*3+2]-GP[weapon*3+2];rotc(D.v,6,GQ,W,tv,0);}
 // ── 왼손 협주 ── I.cast={id,name} 이 새로 오면 그 이름의 구운 동작에서 노는 팔만 읽어 지금 자세 위에 얹는다. 손은 가슴이 어디로 돌아 있든 몸 앞(+z)을 가리킨다.
 // 이어 붙이기가 기억하는 자세(D)에는 넣지 않는다 → 손짓이 끝나면 하던 동작의 팔로 그대로 돌아가고, 도중에 동작이 바뀌어도 튀지 않는다
 const SING=Object.freeze({in:.085,out:.16,up:.75/* 몸을 낮춘 획에서는 내려간 어깨만큼 팔을 더 들어 손이 적의 가슴 높이를 가리킨다 */,most:.44,cross:64/* 가슴이 노는 팔 쪽으로 이보다 더 돌면 팔이 몸을 가로질러야 한다 */,open:95,fade:40}),sing=m.casts?.length&&weapon!==undefined?makeSing():null;
 function makeSing(){const b=n=>need(n+'_'+OFFH),[c,a,f,h]=['Clavicle','Arm','Forearm','Weapon_Socket'].map(b);if(par[a]!==c||par[f]!==a||par[h]!==f)throw Error('R1600 cast arm');
  return{c,j:MB.indexOf(c),pa:ix['Pauldron_'+OFFH],arm:[a,f,h].map(i=>{const up=[];for(let p=i;p>=0;p=par[p])up.unshift([p,MB.indexOf(p)]);return{i,up,t:new Float64Array([0,0,0,1]),f:new Float64Array([0,0,0,1]),g:new Float64Array(4)};}),d:[0,1,2].map(k=>G0P[f*3+k]-G0P[a*3+k]),o:newPose(),q:new Float64Array(20),chest:need('Spine_Chest'),w:0,w0:0,cut:0};}
 function singPose(dt,I){const C=sing,K=I.cast;if(K&&K.id!==S.castId){S.castId=K.id;/* 기술·막기는 두 손의 할 일이 이미 정해져 있다 */if(m.casts.includes(K.name)&&S.kind!=='skill'&&S.kind!=='guard'&&!S.dead){C.w0=C.w;for(const a of C.arm)a.f.set(a.t);S.cast=K.name;S.castT=0;C.cut=0;}}else if(S.cast)S.castT+=dt;
  if(!S.cast)return;const T=m.clips[S.cast].T,u=clamp(S.castT/SING.in,0,1),k=.5*u+.5*u*u*(3-2*u),q=C.q;/* 팔이 등 뒤에서 앞까지 한 바퀴 반을 도는 때도 있다: 고르게 돌려 한 장면에 너무 많이 넘기지 않는다 */
  /* 가슴이 도는 획에서 등을 보이면 손짓을 거둔다(한 번 거두면 되살리지 않는다) */qcmul(q,0,G0Q,C.chest*4,[0,0,0,1],0);qmul(q,4,GQ,C.chest*4,q,0);rot(tv,0,q,4,[0,0,1],0);const y=Math.atan2(tv[0],tv[2])/DEG*(OFFH==='L'?1:-1);C.cut=max(C.cut,sstep(0,SING.fade,y>0?y-SING.cross:-y-SING.open),S.kind==='skill'||S.kind==='guard'||S.dead?sstep(0,.07,S.t):0);
  const w=C.w=(C.w0+(1-C.w0)*k)*(1-ease((S.castT-T+SING.out)/SING.out))*(1-C.cut);if(S.castT>=T||C.cut>=1){S.cast=null;C.w=0;return;}
  const o=sample(S.cast,S.castT,C.o),raise=clamp((G0P[C.arm[0].i*3+1]-.06-GP[C.arm[0].i*3+1])*SING.up,0,SING.most),lift=[-Math.sin(raise/2),0,0,Math.cos(raise/2)];for(const a of C.arm){a.t[0]=a.t[1]=a.t[2]=0;a.t[3]=1;for(const [p,j] of a.up){if(j>=0)qmul(q,0,a.t,0,o.q,j*4);else qmul(q,0,a.t,0,RQ,p*4);for(let e=0;e<4;e++)a.t[e]=q[e];}if(raise>0)qmul(a.t,0,lift,0,[...a.t],0);if(C.w0>0&&k<1)slerp(a.t,0,a.f,0,a.t,0,k);slerp(a.g,0,GQ,a.i*4,a.t,0,w);}
  slerp(LQ,C.c*4,LQ,C.c*4,o.q,C.j*4,w);qmul(GQ,C.c*4,GQ,par[C.c]*4,LQ,C.c*4);let p=C.c;for(const a of C.arm){for(let e=0;e<4;e++)GQ[a.i*4+e]=a.g[e];qcmul(LQ,a.i*4,GQ,p*4,GQ,a.i*4);p=a.i;}
  /* 어깨 갑옷은 위팔이 든 각도의 일부만 따라간다(구울 때와 같은 규칙) */if(C.pa!==undefined){rot(tv,0,q,4,C.d,0);let l=hypot(tv[0],tv[1],tv[2]);qcmul(q,0,G0Q,C.arm[0].i*4,[0,0,0,1],0);qmul(q,8,GQ,C.arm[0].i*4,q,0);rot(tv,3,q,8,C.d,0);swing(q,12,tv[0]/l,tv[1]/l,tv[2]/l,tv[3]/l,tv[4]/l,tv[5]/l);const n=2*Math.acos(clamp(abs(q[15]),0,1))/DEG,z=min(.46,42/max(n,1e-3));qlog(tv,6,q,12);for(let e=6;e<9;e++)tv[e]*=z;qexp(q,12,tv,6);qcmul(q,0,G0Q,C.c*4,[0,0,0,1],0);qmul(q,8,GQ,C.c*4,q,0);qmul(q,16,q,12,q,8);qmul(q,0,q,16,G0Q,C.pa*4);qcmul(q,8,GQ,par[C.pa]*4,q,0);slerp(LQ,C.pa*4,LQ,C.pa*4,q,8,w);}
  for(let e=9;e<13;e++){const v=e+(OFFH==='L'?0:4);P.v[v]+=(o.v[v]-P.v[v])*w;}}
 // ── 맞은 반응·기울기: 감쇠 용수철 ──
 const spr=(w,z)=>({x:0,v:0,w,z,step(dt,t=0){let n=Math.ceil(dt*240)||1;const h=dt/n;while(n--){this.v+=((t-this.x)*this.w*this.w-2*this.z*this.w*this.v)*h;this.x+=this.v*h;}return this.x;}});
 const hit={p:spr(12,.5),r:spr(12,.5),y:spr(12,.5),hp:spr(9.5,.42),hr:spr(9.5,.42),bz:spr(10,.6),bx:spr(10,.6),ax:spr(10,.42),az:spr(10,.42)},lean={p:spr(9,.75),r:spr(9,.75)};
 // ── 출발·멈춤·뒤돌기의 무게(R2575) ── 게임 속 영웅은 한 장면 만에 서고 떠난다. 자리와 빠르기는 그대로 두고 몸만 그 힘을 받는다: 멈추면 무릎을 굽혀 버티며 뒤로 젖혀지고, 떠날 때는 앞으로 쏟아지고, 뒤돌 때는 낮게 눌러앉아 새 쪽으로 눕는다.
 // lean = 제 달리기 빠르기만큼 바뀔 때 가슴이 눕는 정도(라디안), sink = 그때 골반이 내려가는 길이(m). 치거나 기술을 쓰기 시작하면 바로 거둔다(때리는 자리는 달라지지 않는다)
 const HEFT={sway:[8.2,.55],dip:[14,.7]/* 젖힘과 낮아짐이 흔들리는 빠르기와 잦아드는 정도 */,stop:[.33,.10],start:[.26,.045],turn:[.13,.05],most:1.15,hip:.45/* 골반이 함께 눕는 몫. 나머지는 허리가 굽는다 */,soak:.022/* 힘이 몸에 전해지는 시간: 바뀌는 첫 장면에 몸이 툭 튀지 않는다 */,fade:opt.snap?75:34/* 총은 누른 장면부터 겨누므로 더 빨리 거둔다 */,back:18},HF=Object.assign({},HEFT,opt.heft||{}),heft={x:spr(...HF.sway),z:spr(...HF.sway),y:spr(...HF.dip),q:[0,0,0]/* 아직 몸에 다 전해지지 않은 힘 */,w:1,wait:0,on:false};
 const PEAK=(w,z)=>w*exp(z/sqrt(1-z*z)*Math.atan2(sqrt(1-z*z),z));/* 용수철이 1 만큼 나가게 하는 첫 빠르기 */
 function shove(x,z,[l,k]){const v=m.speed,q=hypot(x,z)/v;if(!(q>.4))return;const e=min(1,2/q)*l*PEAK(...HF.sway)/v;const Q=heft.q;Q[0]+=x*e;Q[1]-=min(2,q)*k*PEAK(...HF.dip);Q[2]+=z*e;heft.on=true;
  const a=HF.most*HF.stop[0]*PEAK(...HF.sway),b=HF.most*HF.stop[1]*PEAK(...HF.dip),n=hypot(heft.x.v+Q[0],heft.z.v+Q[2]);if(n>a){Q[0]=(heft.x.v+Q[0])*a/n-heft.x.v;Q[2]=(heft.z.v+Q[2])*a/n-heft.z.v;}Q[1]=max(Q[1],-b-heft.y.v);}
 function heftGo(H,dt,legs){H.w+=((legs?1:0)-H.w)*(1-exp(-dt*(legs?HF.back:HF.fade)));const n=Math.ceil(dt*240)||1,h=dt/n,k=1-exp(-h/HF.soak),Q=H.q;for(let i=0;i<n;i++){H.x.v+=Q[0]*k;H.y.v+=Q[1]*k;H.z.v+=Q[2]*k;for(let j=0;j<3;j++)Q[j]*=1-k;H.x.step(h);H.y.step(h);H.z.step(h);}}
 function heftStep(dt,ran,vx,vz){const legs=(S.kind==='run'||S.kind==='idle'||S.kind==='guard')&&!S.layered&&!S.dead;if(R.jump||S.dead){heft.wait=0;}
  else if(legs){if(ran&&S.kind!=='run'){heft.wait=0;shove(-vx,-vz,HF.stop);}else if(S.kind==='run'){if(!ran)heft.wait=.12;else if(R.veer)shove(R.ix-vx,R.iz-vz,HF.turn);if(heft.wait>0){if(R.inst>.5*m.speed){heft.wait=0;shove(R.ix-vx,R.iz-vz,HF.start);/* 기술이나 공격을 하며 벌써 달리던 몸은 그것이 끝났다고 또 떠나는 것이 아니다 */}else heft.wait-=dt;}}}else heft.wait=0;
  if(!heft.on)return;heftGo(heft,dt,legs);heft.legs=legs;if(abs(heft.x.x)+abs(heft.z.x)+abs(heft.y.x)<1e-5&&abs(heft.x.v)+abs(heft.z.v)+abs(heft.y.v)+abs(heft.q[0])+abs(heft.q[1])+abs(heft.q[2])<1e-4){for(const k of [heft.x,heft.z,heft.y])k.x=k.v=0;heft.q.fill(0);heft.w=1;heft.on=false;}}
 // ── 무거운 칼(opt.heavy) ── 꺾거나 떠나거나 서면 칼끝이 가던 쪽으로 밀렸다가 한 번 지나쳐 돌아온다. 밀리는 쪽은 세계 방향으로 기억한다(몸이 휙 돌아도 칼은 가던 쪽에 남는다). 무기를 쥔 손목만 돌리고, 받친 손은 handIK 가 자루를 따라간다
 const heavy=opt.heavy||null,drag=heavy&&{x:spr(heavy.w,heavy.z),z:spr(heavy.w,heavy.z),k:0};
 // ── 얼굴 비키기(opt.heavy.face = [칼날 가운데와 얼굴 사이(화면, m), 편을 바꾸는 여유, 가장 많이 비키는 각]) ── 세워 든 칼이 보는 쪽과 얼굴 사이에 오면, 칼이 이미 나가 있는 편으로 손목에서 더 눕힌다
 const veer=heavy&&heavy.face&&{x:[spr(18,1),spr(18,1),spr(18,1)],c:[0,0,0],k:0,e:0,lever:1,front:0,side:0,top:0,loop:null,home:0,ran:0,head:need('Head')},YUP=[0,1,0],FACE=[0,.09,.06];
 /* R2571 맞으면 온몸으로 맞는다: 골반이 밀리며 무릎이 꺾이고, 가슴이 젖혀지고, 팔은 제자리에 남으려다 늦게 끌려오고, 밀린 쪽 발이 한 발 물러서 버틴다. 조작은 막지 않는다 — 공격·기술·달리기에 들어가면 절반으로 줄고, 그 전에 맞은 몫은 빠르게 지운다(HURT.cut) */
 const HURT=Object.freeze({act:.5,guard:.75,dead:.3,cut:27,dip:.5,free:.95,held:.62,step:.17,hold:.27,far:.7}),push={n:0,x:0,z:0,k:0,t:9,on:false};let hw=1,hitT=9,flung=false;const armWas=new Float64Array(8);
 function flinch(dx,dz,k=1){const n=hypot(dx,dz)||1;dx/=n;dz/=n;hit.p.v+=dz*16.4*k;hit.r.v+=dx*15*k;hit.y.v+=(dx||.4)*7*k;hit.hp.v+=dz*8.4*k;hit.hr.v+=dx*7.4*k;const far=1+HURT.far*clamp((k-1.1)/.25,0,1)/* R4142 크게 맞으면(k 1.1 넘게) 온몸이 한 발 크게 밀려난다. 그 아래는 예전 그대로 */;hit.bz.v+=dz*2.9*k*far;hit.bx.v+=dx*2.9*k*far;hit.ax.v+=dz*9.4*k;hit.az.v+=dx*8*k;hitT=0;stats.flinches++;
  if(k>=.75&&!push.on&&(S.kind==='idle'||S.kind==='guard')&&R.inst<.5){const f=feet[0].T[0]*dx+feet[0].T[2]*dz>feet[1].T[0]*dx+feet[1].T[2]*dz?feet[0]:feet[1];if(f.mode==='down'){push.on=true;push.n=f.n;push.x=dx*HURT.step*min(k,1.15)*far;push.z=dz*HURT.step*min(k,1.15)*far;push.k=1;push.t=0;}}}
 // 한 장면만큼 가라앉히고, 지금 몸에 얹을 몫(hw)을 정한다
 /* R4156 막기·받아치기에 온몸으로 답한다. 보이는 몸만 움직인다: 판정·피해·자리는 그대로이고, 공격·기술에 들어가면 .06초 안에 비켜 준다
  받아치기(parry): 때린 쪽으로 한 발 디디며 무기를 몸 앞으로 가로질러 쳐내고 잠깐 버틴 뒤 거둔다. 막기(block): 두 발째 뒤로 끌려가되 가슴은 때린 쪽으로 숙여 버티고, 한 발씩 들어 돌아온다
  V 칸: 골반 x y z, 골반 돌기, 허리·가슴 돌기, 숙임, 옆 기울기, 고개 끄덕임, 고개 돌기, 무기 팔 들기·벌리기·돌기, 빈 팔 들기, 왼발 x y z, 오른발 x y z */
 const FN=19,FD=Object.freeze({parry:Object.freeze({up:.085,hold:.23,back:.60,go:.17,sink:.065,step:.21,lift:.05,pel:15,low:15,chest:20,pitch:9,head:34,arm:0,out:30,yaw:32,off:-16,quit:.11}),block:Object.freeze({up:.10,hold:.17,back:.66,go:[.10,.17],skid:[.07,.15],sink:[.035,.075],pitch:[12,13],nod:9,arm:-15,off:-15,lift:.045,quit:.09,ret:[[.24,.44],[.42,.64]]}),carry:26}),fe={on:false,t:0,kind:'',x:0,z:0,k:0,n:0,up:0,lo:0,V:new Float64Array(FN),C:new Float64Array(FN),O:new Float64Array(6)},FP=Object.freeze({...FD.parry,...opt.parry}),FB=Object.freeze({...FD.block,...opt.block}),FSIDE=arm[1].a===need('Arm_L')?1:-1,ramp=(t,a,b)=>ease(clamp((t-a)/(b-a),0,1));
 function fendOn(f){const d=hypot(f.dx||0,f.dz??-1)||1;for(let i=0;i<FN;i++)fe.C[i]=fe.on?fe.V[i]:0;fe.x=-(f.dx||0)/d;fe.z=-(f.dz??-1)/d;fe.kind=f.kind==='parry'?'parry':'block';fe.k=clamp(f.k??1,0,1);fe.t=0;/* 때린 쪽에 가까운 발(받아칠 때 내딛고, 막고 돌아올 때는 나중에 온다) */fe.n=feet[0].out[0]*fe.x+feet[0].out[2]*fe.z>feet[1].out[0]*fe.x+feet[1].out[2]*fe.z?0:1;if(!fe.on){const g=S.kind==='attack'||S.kind==='skill'?0:1;fe.up=S.kind==='run'||S.layered?.6:g;fe.lo=S.kind==='run'||S.layered||R.inst>.5?0:g;}fe.on=true;stats.fends=(stats.fends||0)+1;}
 function fendStep(dt){if(!fe.on)return;fe.t+=dt;const t=fe.t,V=fe.V,{x,z,k}=fe,act=S.kind==='attack'||S.kind==='skill'||S.dead,run=S.kind==='run'||S.layered||R.inst>.5||R.jump,to=(v,g)=>v<g?min(g,v+dt*6):max(g,v-dt/(fe.kind==='parry'?FP:FB).quit);fe.up=to(fe.up,act?0:run?.6:1);fe.lo=to(fe.lo,act||run?0:1);V.fill(0);
  if(fe.kind==='parry'){const f=FP,e=ramp(t,0,f.up)*(1-ramp(t,f.hold,f.back)),r=ramp(t,f.hold+.03,f.back-.04),q=13+fe.n*3,s=ramp(t,0,f.up+.02)*(1-r);V[0]=x*f.go*e;V[1]=-f.sink*e;V[2]=z*f.go*e;const o=-FSIDE*e;V[3]=f.pel*o;V[4]=f.low*o;V[5]=f.chest*o;V[6]=z*f.pitch*e;V[7]=x*f.pitch*e;V[9]=-f.head*o;V[10]=f.arm*e;V[11]=f.out*o;V[12]=f.yaw*o;V[8]=f.off*e;V[q]=x*f.step*s;V[q+1]=f.lift*(sin(PI*clamp(t/(f.up+.02),0,1))+sin(PI*clamp((t-f.hold-.03)/(f.back-f.hold-.07),0,1)));V[q+2]=z*f.step*s;}
  else{const f=FB,L=a=>a[0]+a[1]*k,u=1-pow(1-clamp(t/f.up,0,1),1.6)/* 부딪친 순간에 가장 빠르다 */,e=u*(1-ramp(t,f.hold,f.back)),j=u*(1-ramp(t,f.up,f.up+.16)),a=1-.45*(1-k);V[0]=-x*L(f.go)*e;V[1]=-L(f.sink)*e;V[2]=-z*L(f.go)*e;V[6]=z*L(f.pitch)*e;V[7]=x*L(f.pitch)*e;V[10]=f.arm*a*e;V[8]=f.off*a*e;V[9]=0;for(const n of [0,1]){const w=f.ret[n===fe.n?1:0],r=ramp(t,w[0],w[1]),q=13+n*3,s=L(f.skid)*u*(1-r);V[q]=-x*s;V[q+1]=f.lift*(.6+.4*k)*sin(PI*clamp((t-w[0])/(w[1]-w[0]),0,1));V[q+2]=-z*s;}V[6]-=z*f.nod*j*k;}
  const c=exp(-t*FD.carry);if(c>.002)for(let i=0;i<FN;i++)V[i]+=fe.C[i]*c*(i<13||t<.2?1:0);if(t>.75||max(fe.up,fe.lo)<=0&&(act||run)){fe.on=false;V.fill(0);}}
 function hurtStep(dt){const act=S.kind==='attack'||S.kind==='skill'||S.kind==='run'||S.layered,goal=S.dead?HURT.dead:act?HURT.act:S.kind==='guard'?HURT.guard:1;hw+=(goal-hw)*(1-exp(-dt*(goal<hw?S.dead?10:26:9)));hitT+=dt;const q=act&&hitT>S.since?exp(-dt*HURT.cut):1;for(const k in hit){hit[k].step(dt);if(q<1){hit[k].x*=q;hit[k].v*=q;}}
  if(push.on){const f=feet[push.n],stay=(S.kind==='idle'||S.kind==='guard')&&R.inst<.5&&!R.jump;push.t+=dt;if(!stay||push.t>.6)push.k=max(0,push.k-dt/.09);else if(push.t>HURT.hold&&f.mode==='down')push.k=0;if(push.k<=0||R.jump){push.k=0;push.on=false;}}}
 const addRot=(i,x,y,z)=>{const a=hypot(x,y,z);if(a<1e-5)return;axq(tq,0,x/a,y/a,z/a,a);/* 모델 축 기준으로 더한다 */const p=par[i]*4;qcmul(tq,4,GQ,p,tq,0);qmul(tq,8,tq,4,GQ,p);qmul(tq,12,tq,8,LQ,i*4);for(let k=0;k<4;k++)LQ[i*4+k]=tq[12+k];};
 // ── 천·머리카락 ──
 const cloth=opt.cloth===false?null:makeCloth();
 function makeCloth(){/* F0 = 앞치마 한 자락: 옆 치마와 묶지 않는다 */const ring=(opt.skirt||['L0','L1','L2','L3','R3','R2','R1','R0','F0']).filter(n=>ix['Skirt_'+n+'_0']!==undefined),st=[],hang=ring.length?par[ix['Skirt_'+ring[0]+'_0']]:pelvis;/* 자락이 매달린 뼈: 치마·외투는 골반, 어깨 망토는 가슴 */
  for(const id of ring){const b=[];for(let i=0;ix['Skirt_'+id+'_'+i]!==undefined;i++)b.push(ix['Skirt_'+id+'_'+i]);const r=[],len=[];for(let i=0;i<b.length;i++){const e=i+1<b.length?[0,1,2].map(k=>G0P[b[i+1]*3+k]-G0P[b[i]*3+k]):m.rig.tails?.[id]||[0,1,2].map(k=>r[(i-1)*3+k]*.95);r.push(...e);len.push(hypot(...e));}
   st.push({id,b,r:Float64Array.from(r),len,p:new Float64Array((b.length+1)*3),v:new Float64Array((b.length+1)*3),y:new Float64Array((b.length+1)*3),g:new Float64Array((b.length+1)*3),n:(()=>{const x=G0P[b[0]*3]-G0P[hang*3],z=G0P[b[0]*3+2]-G0P[hang*3+2],q=hypot(x,z)||1;return[x/q,0,z/q];})()});}
  for(const t of st){t.tw=new Float64Array(t.b.length);t.q=new Float64Array(t.b.length+1);t.f=new Float64Array(t.p.length);t.e=new Float64Array(t.p.length);t.m0=new Float64Array(t.p.length);t.up=new Float64Array(t.b.length+1);t.beat=1+.26*Math.sin(st.indexOf(t)*2.4+.6);for(let j=0;j<3;j++)t.m0[j]=G0P[t.b[0]*3+j];for(let i=3;i<t.m0.length;i++)t.m0[i]=t.m0[i-3]+t.r[i-3];}/* 쉬는 자세의 마디 자리 */
  const wire=[];/* 한 토막짜리: 머리카락·두건·허리 등불·약병 */for(const [n,w,z,g,f=0/* 몸이 가는 빠르기를 얼마나 따라가나: 0 이면 바람을 다 맞는다 */] of [['Hair_F',34,.3,.5],['Hair_L',30,.28,.6],['Hair_R',30,.28,.6],['Hair_B',28,.28,.6],['Hood',22,.4,.35],['Lamp',9,.22,1],['Vial_L',10,.16,1,.92],['Vial_R',9.4,.16,1,.92]])if(ix[n]!==undefined){const t=m.rig.tips?.[n]||[0,-.12,0],l=hypot(...t);wire.push({i:ix[n],d:t.map(v=>v/l),l:max(l,.1),w,z,g,f,p:new Float64Array(3),v:new Float64Array(3)});}
  return{st,wire,hang,list:[...st.flatMap(t=>t.b),...wire.map(w=>w.i)],slit:(opt.coat||{}).slit??99/* 뒤트임: 등 뒤 두 자락(L3·R3)은 이 마디 앞까지만 한 천이다(적은 영웅만) */,back:st.findIndex((s,a)=>s.id==='L3'&&st[(a+1)%st.length].id==='R3'),acc:0,first:true,A:null,B:null,tw:[],lat:st.map((s,a)=>{const b=st[(a+1)%st.length];return st.length>2&&s.id!=='R0'/* 앞자락은 열려 있다(반쪽 치마는 앞과 뒤가 이어지지 않는다) */&&s.id[0]!=='F'&&b.id[0]!=='F'?s.b.map((_,i)=>{const e=(q,j)=>[0,1,2].map(k=>G0P[q.b[0]*3+k]+(()=>{let v=0;for(let t=0;t<=j;t++)v+=q.r[t*3+k];return v;})());const x=e(s,i),y=e(b,i);return hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]);}):null;})};}
 // ── 긴 머리(마디 사슬) ── 쉬는 자세의 방향을 머리(위쪽)→가슴(아래쪽) 기준으로 기억한다. 부딪히는 두께는 쉬는 자세에서 이미 떨어져 있던 거리보다 크게 잡지 않는다
 const mane=opt.cloth===false||ix.Tail_0===undefined?null:makeMane();
 function makeMane(){const b=[];for(let i=0;ix['Tail_'+i]!==undefined;i++)b.push(ix['Tail_'+i]);const n=b.length,r=new Float64Array(n*3),len=[];for(let i=0;i<n;i++){const e=i+1<n?[0,1,2].map(k=>G0P[b[i+1]*3+k]-G0P[b[i]*3+k]):m.rig.tail||[0,-.1,0];r.set(e,i*3);len.push(hypot(...e));}
  const at=i=>[0,1,2].map(k=>i<n?G0P[b[i]*3+k]:G0P[b[n-1]*3+k]+r[(n-1)*3+k]),far=(p,a,c)=>{const d=[0,1,2].map(k=>c[k]-a[k]),w=clamp(((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/(d[0]**2+d[1]**2+d[2]**2||1),0,1);return hypot(...[0,1,2].map(k=>p[k]-a[k]-d[k]*w));},g=n=>[0,1,2].map(k=>G0P[need(n)*3+k]);
  const caps=[['Pelvis','Spine_Chest',.18],['Spine_Chest','Neck',.140],['Neck','Head',.090],['Arm_L','Forearm_L',.065],['Arm_R','Forearm_R',.065]].map(([a,c,r0])=>({a:need(a),b:need(c),r:Array.from({length:n+1},(_,i)=>i<2?0:min(r0,far(at(i),g(a),g(c))-.004))}));
  const drape=[];cloth?.st.forEach((s,k)=>{if(!/^[LR][23]$/.test(s.id))return;for(let j=0;j<s.b.length;j++){const a=[0,1,2].map(q=>s.m0[j*3+q]),c=[0,1,2].map(q=>s.m0[j*3+3+q]);drape.push({k,j,r:Array.from({length:n+1},(_,i)=>i<5?0:min(.085,far(at(i),a,c)-.004))});}});
  const H=ix.Halo===undefined?null:[0,1,2].map(k=>G0P[ix.Halo*3+k]);const u=[0,1,2].map(k=>{let x=0;for(let i=1;i<n;i++)x+=r[i*3+k];return x;}),ul=hypot(...u);return{b,n,r,len,caps,drape,m:u.map(x=>x/ul),s:0,fold:len.map((l,i)=>i?Math.acos(clamp((r[i*3]*r[i*3-3]+r[i*3+1]*r[i*3-2]+r[i*3+2]*r[i*3-1])/l/len[i-1],-1,1)):0),d:new Float64Array(n*3),ring:Array.from({length:n+1},(_,i)=>H?min(.045,at(i)[2]-H[2]-.005):0),p:new Float64Array(n*3+3),v:new Float64Array(n*3+3),y:new Float64Array(n*3+3),g:new Float64Array(n*3+3),e:new Float64Array(n*3+3),head:need('Head'),chest:need('Spine_Chest'),back:Array.from({length:n+1},(_,i)=>{const p=at(i),a=g('Pelvis'),c=g('Spine_Chest'),w=clamp((p[1]-a[1])/(c[1]-a[1]),0,1);return min(.07,a[2]+(c[2]-a[2])*w-p[2]-.03);})};}
 // ── 등 뒤 후광 ── 자리와 기울기는 가슴을 조금 늦게 따라가고(용수철), 제 축으로는 시계 톱니처럼 한 눈금씩 돈다
 const TICKS=Object.assign({attack:30,Q:[[.11,30],[.215,30],[.345,30]],W:[[.20,-90]],E:[[.06,30]],R:[[.10,390]],Dash:[[.05,30]]},opt.ticks||{});
 const halo=ix.Halo===undefined?null:{i:ix.Halo,first:true,p:new Float64Array(3),v:new Float64Array(3),q:new Float64Array([0,0,0,1]),t:new Float64Array(3),n:new Float64Array(3),roll:0,w:0,goal:0,beat:0,done:-1,key:''},hq=new Float64Array(12);if(halo)S.halo=halo;
 // 후광이 비켜 줄 자리: 뒤통수·목·머리채 윗부분(사슬이 가려는 자리). 후광 면이 이들보다 앞에 오면 뒤로 물린다
 const hs=new Float64Array(3*8),hm=new Float64Array(8);let hn=0;
 function haloSpots(){const e=need('Head'),b=need('Spine_Chest'),put=(x,y,z,m)=>{tv[3]=x;tv[4]=y;tv[5]=z;toWorld(hs,hn*3,tv,3);hm[hn++]=m;};hn=0;for(const [y,m] of [[.08,.175],[-.02,.15]]){rot(tv,0,GQ,e*4,[0,y,0],0);put(tv[0]+GP[e*3],tv[1]+GP[e*3+1],tv[2]+GP[e*3+2],m);}
  if(!mane)return;let x=GP[mane.b[0]*3],y=GP[mane.b[0]*3+1],z=GP[mane.b[0]*3+2],s=0;for(let k=0;k<4;k++)s+=GQ[e*4+k]*GQ[b*4+k];for(let i=1;i<=5;i++){const w=min(1,i*.25);for(let k=0;k<4;k++)hq[8+k]=GQ[e*4+k]*(1-w)+(s<0?-1:1)*GQ[b*4+k]*w;qnorm(hq,8);rot(tv,0,hq,8,mane.r,i*3-3);x+=tv[0];y+=tv[1];z+=tv[2];put(x,y,z,mane.ring[i]+.012);}}
 const haloClear=(h,p)=>{let w=0;for(let i=0;i<hn;i++){const x=hs[i*3]-p[0],y=hs[i*3+1]-p[1],z=hs[i*3+2]-p[2],f=x*h.n[0]+y*h.n[1]+z*h.n[2],g=hm[i]-f;if(g>w)w=max(w,(i<2?g:.045*(1-exp(-g/.045)))*(1-sstep(.36,.44,Math.sqrt(max(0,x*x+y*y+z*z-f*f)))));/* 머리통에는 다 비켜 주고, 머리채에는 4.5cm 까지만(나머지는 머리채가 고리에 밀린다). 고리 바깥쪽 아래로 늘어진 머리는 비켜 줄 까닭이 없다 */}for(let k=0;k<3;k++)p[k]-=h.n[k]*w;};
 // 고리는 몸이 옆을 보면 카메라에 날로 서서 막대기로 보인다(R1614) → 보는 쪽을 알 때만(I.view), 고리의 면이 보는 쪽과 이루는 각을 HALO_MOST(50도) 안으로 부드럽게 줄인다. 앞면이 카메라를 보게 돌리므로 먼 쪽 테가 머리 뒤로 간다.
 //  등을 118도 넘게 돌리면 뒷면을 보이고, 104도 안으로 돌아오면 다시 앞면(그 사이에서는 그대로 두어 파닥이지 않는다). 누우면 쓰지 않는다
 const HALO_MOST=.88,HALO_FREE=.52,haloFlat=a=>a<=HALO_FREE?a:HALO_FREE+(HALO_MOST-HALO_FREE)*(1-exp((HALO_FREE-a)/(HALO_MOST-HALO_FREE)));
 function haloFace(h,lay,dt){if(!eye||lay>=1||!(eye[0]*eye[0]+eye[2]*eye[2]>1e-4))return;rot(tv,3,hq,4,[0,0,1],0);const a=wrap(Math.atan2(tv[3],tv[5])-Math.atan2(eye[0],eye[2])),m=abs(a);h.back=m>(h.back?1.82:2.06);const to=h.back?1:0;h.flip=h.first||R.jump||h.flip===undefined?to:h.flip+clamp(to-h.flip,-dt/.28,dt/.28);const w=h.flip*h.flip*(3-2*h.flip),turn=(haloFlat(m)*(1-w)+(PI-haloFlat(PI-m))*w-m)*(a<0?-1:1)*(1-lay);axq(hq,8,0,1,0,turn);qmul(hq,0,hq,8,hq,4);hq.copyWithin(4,0,4);}
 function haloStep(dt){const h=halo,c=need('Spine_Chest'),o=h.i*3;axq(hq,0,0,1,0,R.yaw);qmul(hq,4,hq,0,GQ,c*4);/* 가슴이 숙여도 후광은 그 4분의 1만 눕는다 */let d=0;for(let k=0;k<4;k++)d+=hq[k]*hq[4+k];/* 쓰러져 누우면 다 눕는다: 등에 박혀 서 있지 않고 뒤통수 위에 나란히 뜬다 */rot(tv,0,GQ,c*4,[0,1,0],0);const lay=down()?sstep(.80,.25,tv[1]):0,tip=.25+.75*lay;for(let k=0;k<4;k++)hq[4+k]=hq[4+k]*tip+(d<0?-hq[k]:hq[k])*(1-tip);qnorm(hq,4);if(S.dead){axq(hq,8,1,0,0,.22*(1-lay));qmul(hq,0,hq,4,hq,8);hq.copyWithin(4,0,4);}
  toWorld(h.t,0,GP,c*3);rot(tv,0,hq,4,RT,o);{/* 숙이거나 앉으면 머리를 따라간다: 9할은 머리, 1할은 가슴에서 잰 자리 */const e=need('Head');axq(hq,0,0,1,0,R.yaw);if(lay>0){let q=0;for(let k=0;k<4;k++)q+=hq[k]*hq[4+k];for(let k=0;k<4;k++)hq[k]=hq[k]*(1-lay)+(q<0?-hq[4+k]:hq[4+k])*lay;qnorm(hq,0);}for(let k=0;k<3;k++)hq[8+k]=G0P[o+k]-G0P[e*3+k];rot(hq,8,hq,0,hq,8);toWorld(hq,0,GP,e*3);for(let k=0;k<3;k++)tv[k]+=(hq[k]+hq[8+k]-h.t[k]-tv[k])*.9;}const sink=S.dead?.09*sstep(.3,1.2,S.t):0;for(let k=0;k<3;k++)h.t[k]+=tv[k];h.t[1]+=.007*sin(S.now*1.9)-sink;haloFace(h,lay,dt);rot(h.n,0,h.first||R.jump?hq:h.q,h.first||R.jump?4:0,[0,0,1],0);haloSpots();haloClear(h,h.t);
  if(h.first||R.jump){for(let k=0;k<3;k++){h.p[k]=h.t[k];h.v[k]=k===1?0:k?R.iz:R.ix;}for(let k=0;k<4;k++)h.q[k]=hq[4+k];h.first=false;}
  else if(dt>0){const n=Math.ceil(dt*240),e=dt/n,vb=[R.ix*.9,0,R.iz*.9];for(let s=0;s<n;s++)for(let k=0;k<3;k++){h.v[k]+=((h.t[k]-h.p[k])*210-2*.62*14.5*(h.v[k]-vb[k]))*e;h.p[k]+=h.v[k]*e;}
   for(let k=0;k<3;k++)tv[k]=h.p[k]-h.t[k];const l=hypot(tv[0],tv[1],tv[2]);if(l>.045)for(let k=0;k<3;k++)h.p[k]=h.t[k]+tv[k]/l*(.045+.015*(1-exp(-(l-.045)/.015)));haloClear(h,h.p);let s=0;const a=1-exp(-dt*13);for(let k=0;k<4;k++)s+=h.q[k]*hq[4+k];for(let k=0;k<4;k++)h.q[k]+=((s<0?-1:1)*hq[4+k]-h.q[k])*a;qnorm(h.q,0);}
  // 눈금
  if(!S.dead){const key=S.kind==='attack'?'a'+S.attackId:S.kind==='skill'?'s'+S.skillId:'';if(key!==h.key){h.key=key;h.done=-1;}if(key){const L=S.kind==='attack'?null:TICKS[S.clip];if(!L){if(S.kind==='attack'&&h.done<0&&S.t>=S.lead-.02){h.done=0;h.goal+=TICKS.attack*DEG;}}else while(h.done+1<L.length&&S.t>=L[h.done+1][0])h.goal+=L[++h.done][1]*DEG;h.beat=0;}else if((h.beat+=dt)>=1){h.beat-=1;h.goal+=6*DEG;}}else h.goal=h.roll+h.w*.02;
  if(dt>0){const n=Math.ceil(dt*240),e=dt/n;for(let s=0;s<n;s++){h.w+=clamp((h.goal-h.roll)*620-2*.46*25*h.w,-600,600)*e;if(S.dead)h.w*=1-min(1,9*e);h.w=clamp(h.w,-16,16);h.roll+=h.w*e;}if(S.dead&&abs(h.w)<.05)h.w=0;}
  rot(h.n,0,h.q,0,[0,0,1],0);}
 function haloPose(){const h=halo,c=par[h.i],a=h.i*4,o=h.i*3;axq(hq,0,0,1,0,-R.yaw);axq(hq,4,0,0,1,h.roll);qmul(hq,8,h.q,0,hq,4);qmul(GQ,a,hq,0,hq,8);qcmul(LQ,a,GQ,c*4,GQ,a);toModel(GP,o,h.p,0);tv[0]=GP[o]-GP[c*3];tv[1]=GP[o+1]-GP[c*3+1];tv[2]=GP[o+2]-GP[c*3+2];rotc(LT,o,GQ,c*4,tv,0);}
 const LEG=[['Thigh_','Shin_',.092,.078],['Shin_','Foot_',.074,.066]],caps=[];for(const k of ['L','R'])for(const [a,b,r0,r1] of LEG)caps.push({a:need(a+k),b:need(b+k),r0,r1,p:new Float64Array(6),q:new Float64Array(6)});if(cloth&&cloth.hang!==pelvis)caps.push({a:pelvis,b:need('Spine_Chest'),r0:.125,r1:.135,p:new Float64Array(6),q:new Float64Array(6)});/* 어깨 망토는 등판에도 얹힌다 */
 // 팔: 등 뒤로 당긴 팔꿈치가 망토를 뚫고 나오지 않게 자락을 밖으로 민다(coat.arms = [어깨 쪽, 팔꿈치, 손목 굵기]를 적은 영웅만)
 if(cloth&&(opt.coat||{}).arms){const [a0,a1,a2]=opt.coat.arms;for(const k of ['L','R']){const s=ix['Arm_'+k],e=ix['Forearm_'+k],w=ix['Weapon_Socket_'+k];if(s!==undefined&&e!==undefined)caps.push({a:s,b:e,r0:a0,r1:a1,p:new Float64Array(6),q:new Float64Array(6)});if(e!==undefined&&w!==undefined)caps.push({a:e,b:w,r0:a1,r1:a2,p:new Float64Array(6),q:new Float64Array(6)});}}
 // 발: 무릎을 꿇으면 세운 장화가 바닥에 끌린 밑단을 뚫는다(coat.foot = [발목, 발끝 굵기]를 적은 영웅만)
 if(cloth&&(opt.coat||{}).foot)for(const k of ['L','R'])if(ix['Toe_'+k]!==undefined)caps.push({a:need('Foot_'+k),b:ix['Toe_'+k],r0:opt.coat.foot[0],r1:opt.coat.foot[1],p:new Float64Array(6),q:new Float64Array(6)});
 const cg=new Float64Array(8);
 const BORN=240;/* 1초치 */
 function clothStep(dt){const C=cloth;if(!C||!C.st.length&&!C.wire.length&&!mane)return;
  // 이번 장면의 붙박이: 허리 회전(세계)·뿌리 자리·다리 캡슐·머리 회전
  axq(cg,0,0,1,0,R.yaw);const cur={q:new Float64Array(4),roots:new Float64Array(C.st.length*3),caps:caps.map(c=>{const o=new Float64Array(6);toWorld(o,0,GP,c.a*3);toWorld(o,3,GP,c.b*3);return o;}),wire:C.wire.map(w=>{const o=new Float64Array(7);toWorld(o,0,GP,w.i*3);qmul(o,3,cg,0,GQ,par[w.i]*4);return o;})};
  qmul(cur.q,0,cg,0,GQ,C.hang*4);if(C.hang!==pelvis){/* 어깨 망토: 가슴이 숙이거나 젖힌 만큼 판자처럼 따라 눕지 않는다. 기울기는 조금만 받고 나머지는 무게로 늘어진다 */const k=(opt.coat||{}).tilt??.30;rot(tv,0,cur.q,0,[0,1,0],0);const ux=tv[0]*k,uy=tv[1]*k+1-k,uz=tv[2]*k,l=hypot(ux,uy,uz)||1;swing(cg,4,tv[0],tv[1],tv[2],ux/l,uy/l,uz/l);qmul(tq,0,cg,4,cur.q,0);for(let i=0;i<4;i++)cur.q[i]=tq[i];}C.st.forEach((s,k)=>toWorld(cur.roots,k*3,GP,s.b[0]*3));
  if(mane){const M=mane,q=cur.mane={root:new Float64Array(3),q:new Float64Array(8),caps:new Float64Array(M.caps.length*6),ring:new Float64Array(6)};toWorld(q.root,0,GP,M.b[0]*3);qmul(q.q,0,cg,0,GQ,M.head*4);qmul(q.q,4,cg,0,GQ,M.chest*4);M.caps.forEach((c,k)=>{toWorld(q.caps,k*6,GP,c.a*3);toWorld(q.caps,k*6+3,GP,c.b*3);});if(halo){q.ring.set(halo.p,0);q.ring.set(halo.n,3);}}
  if(C.first||R.jump){const dx=C.A&&!C.first?R.x-R.px:0,dy=C.A&&!C.first?R.y-R.py:0,dz=C.A&&!C.first?R.z-R.pz:0,n=hypot(dx,dz)||1;
   for(const [k,s] of C.st.entries()){if(C.first){for(let j=0;j<3;j++)s.p[j]=cur.roots[k*3+j];for(let i=0;i<s.b.length;i++){rot(tv,0,cur.q,0,s.r,i*3);for(let j=0;j<3;j++)s.p[i*3+3+j]=s.p[i*3+j]+tv[j];}s.v.fill(0);s.smooth=false;}
    else for(let i=0;i<=s.b.length;i++){s.p[i*3]+=dx;s.p[i*3+1]+=dy;s.p[i*3+2]+=dz;const f=5*i/s.b.length;/* 순간 이동 뒤에는 자락이 뒤로 끌린 모양에서 시작한다 */s.v[i*3]=-dx/n*f;s.v[i*3+1]=0;s.v[i*3+2]=-dz/n*f;}}
   for(const [k,w] of C.wire.entries()){const o=cur.wire[k];rot(tv,0,o,3,w.d,0);for(let j=0;j<3;j++){if(C.first||R.jump){w.p[j]=o[j]+tv[j]*w.l;w.v[j]=C.first?0:-(j===1?0:(j?dz:dx)/n)*2.5;}}}
   if(mane){const M=mane,q=cur.mane;if(C.first){for(let j=0;j<3;j++)M.p[j]=q.root[j];for(let i=0;i<M.n;i++){rot(tv,0,q.q,0,M.r,i*3);for(let j=0;j<3;j++)M.p[i*3+3+j]=M.p[i*3+j]+tv[j];}M.v.fill(0);}
    else for(let i=0;i<=M.n;i++){M.p[i*3]+=dx;M.p[i*3+1]+=dy;M.p[i*3+2]+=dz;const f=3.5*i/M.n;M.v[i*3]=-dx/n*f;M.v[i*3+1]=0;M.v[i*3+2]=-dz/n*f;}}
   if(C.first)C.born=(opt.coat||{}).born??BORN;C.first=false;C.cold=true;C.snap=true;C.A=cur;}
  if(dt>0&&!R.jump){/* 갑자기 방향을 바꿀 때 자락이 느끼는 관성은 일부만 */const k=1-((opt.coat||{}).inertia??.5),dx=(R.ix-(C.rx??R.ix))*k,dz=(R.iz-(C.rz??R.iz))*k;if(dx||dz){for(const s of C.st)for(let i=1;i<=s.b.length;i++){s.v[i*3]+=dx;s.v[i*3+2]+=dz;}for(const w of C.wire){w.v[0]+=dx;w.v[2]+=dz;}if(mane)for(let i=1;i<=mane.n;i++){mane.v[i*3]+=dx;mane.v[i*3+2]+=dz;}}}C.rx=R.ix;C.rz=R.iz;
  const cast=S.kind==='attack'||S.kind==='skill'&&S.clip!=='Dash';C.tame=(C.tame||0)+((cast?1:0)-(C.tame||0))*(1-exp(-dt*(cast?30:6)));if((opt.coat||{}).settle){/* 서 있는 동안의 앞자락(settle 을 적은 영웅만): 달리면 바로 풀고, 멈추거나 휙 돈 뒤 처음 얼마 동안은 더 세게 */const still=S.kind==='run'||S.layered||R.speed>1?0:1,spin=abs(Math.sin((R.yaw-(C.ry??R.yaw))/2));C.ry=R.yaw;if(spin>2.5*dt)C.halt=max(C.halt||0,.62);C.stay=(C.stay||0)+(still-(C.stay||0))*(1-exp(-dt*(still?40:14)));C.halt=still?max(0,(C.halt??0)-dt/opt.coat.settle[1]):1;}const prev=C.A;C.acc+=dt;const H=1/240,n=min(24,Math.floor(C.acc/H+1e-6));if(C.acc>24*H)C.acc=0;else C.acc-=n*H;
  /* 누운 뒤에는 땅에 닿은 천과 머리가 차츰 잠든다: 바닥과 몸 사이에 끼인 마디가 끝없이 떨지 않는다. 일어나면 그 자리에서 다시 움직인다 */const rest=S.kind==='dead'?sstep(1.05,1.75,S.t):0;if(rest>=1){C.A=cur;C.acc=0;return;}const bed=rest>0?[...C.st,...C.wire,...(mane?[mane]:[])]:[];for(const o of bed)(o.o??=Float64Array.from(o.p)).set(o.p);
  /* 엎드린 몸: 앞치마는 배와 땅 사이에 깔린다. 다리와 바닥이 서로 밀어 떨지 않게, 깔린 동안은 바닥만 본다 */C.prone=down()&&(rot(tv,0,GQ,pelvis*4,[0,1,0],0),tv[1]<.5);
  if(C.born>0){const wind=C.clock;for(;C.born>0;C.born--){const cold=C.cold;clothSub(C,cur,cur,1,H,H);if(mane)maneSub(C,mane,cur.mane,cur.mane,1,H,cold);}C.clock=wind;}/* 처음 나타나거나 방을 옮긴 때는 이미 늘어져 있는 옷과 머리로 시작한다: 만든 모양에서 풀려나며 한 번 푸드덕거리지 않게(coat.born = 미리 늘어뜨릴 걸음 수) */
  for(let s=1;s<=n;s++){const cold=C.cold;clothSub(C,prev,cur,s/n,H,n*H);if(mane)maneSub(C,mane,prev.mane,cur.mane,s/n,H,cold);}
  for(const o of bed)for(let i=0;i<o.p.length;i++){o.p[i]=o.o[i]+(o.p[i]-o.o[i])*(1-rest);o.v[i]*=1-rest;}
  if(n>0)C.A=cur;
  if(!n)return;}
 // 자락 한 걸음. 위에서 아래로 한 마디씩 자리를 정한다(길이 → 꺾임 원뿔 → 다리 → 바닥 → 길이). 그래서 서로 밀고 당기며 떨지 않는다.
 const lq=new Float64Array(16),qa=new Float64Array(8),cq=new Float64Array(12),cp=new Float64Array(caps.length*6),cv=new Float64Array(caps.length*6),hitV=new Float64Array(3);
 function touch(x,y,z,nx,ny,nz,vr,h){/* 다리 속에 든 만큼 밀어낸다. 닿은 자리의 다리 빠르기는 hitV 에 */let n=0;for(let c=0;c<caps.length;c++){const e=c*6,ux=cp[e+3]-cp[e],uy=cp[e+4]-cp[e+1],uz=cp[e+5]-cp[e+2],w=clamp(((x-cp[e])*ux+(y-cp[e+1])*uy+(z-cp[e+2])*uz)/(ux*ux+uy*uy+uz*uz),0,1),px=cp[e]+ux*w,py=cp[e+1]+uy*w,pz=cp[e+2]+uz*w,dx=x-px,dy=y-py,dz=z-pz,d=hypot(dx,dy,dz)||1e-6,r=caps[c].r0+(caps[c].r1-caps[c].r0)*w+.010;if(d<r){let ex=dx,ey=dy,ez=dz;const s=ex*nx+ey*ny+ez*nz;/* 자락은 제 쪽 다리 바깥으로만 밀린다 */if(s<0){ex-=2*s*nx;ey-=2*s*ny;ez-=2*s*nz;}for(let k=0;k<3;k++)hitV[k]=cv[e+k]*(1-w)+cv[e+3+k]*w;const f=r/d,X=px+ex*f-x,Y=py+ey*f-y,Z=pz+ez*f-z,D=hypot(X,Y,Z)||1e-6,g=min(1,(.012+hypot(hitV[0]-vr[0],hitV[1]-vr[1],hitV[2]-vr[2])*h)/D);/* 한 걸음에 다리가 움직인 만큼과 1.2cm 까지만: 한꺼번에 밀면 자락이 튄다 */x+=X*g;y+=Y*g;z+=Z*g;n++;}}tv[9]=x;tv[10]=y;tv[11]=z;return n;}
 const WEB=[[.5,0],[.25,0],[.75,0],[.5,.5]],torn=(C,k,i)=>k===C.back&&i>=C.slit;/* 뒤트임 아래: k 자락과 다음 자락은 서로 당기지 않는다 */
 /* 땅으로 드리운 선에서 deg 도 넘게 들린 방향을 넘은 만큼의 .3 씩 눕힌다(한 번에 꺾으면 끝이 튄다) → tv[6..8] */
 function droop(x,y,z,deg){const q=hypot(x,z);if(-y>=cos(deg*DEG)||q<1e-6)return false;const e=deg*DEG+(Math.acos(clamp(-y,-1,1))-deg*DEG)*.7,f=sin(e)/q;tv[6]=x*f;tv[7]=-cos(e);tv[8]=z*f;return true;}
 const across=new Float64Array(3);
 function clothSub(C,A,B,u,h,span){const mix=(a,b)=>a+(b-a)*u;let s=0;for(let k=0;k<4;k++)s+=A.q[k]*B.q[k];for(let k=0;k<4;k++)qa[k]=A.q[k]*(1-u)+(s<0?-B.q[k]:B.q[k])*u;qnorm(qa,0);
  for(let c=0;c<caps.length;c++)for(let j=0;j<6;j++){cp[c*6+j]=mix(A.caps[c][j],B.caps[c][j]);cv[c*6+j]=(B.caps[c][j]-A.caps[c][j])/span;}
  const T=opt.coat||{},ST=T.stride,go=ST?clamp(R.speed/m.speed,0,1)*(1-(C.tame||0)):0/* 달리는 동안의 긴 외투(stride 를 적은 영웅만): 카메라는 30도 위에서 내려다본다. 45도 넘게 뒤로 날린 자락은 앞에서 거의 안 보이고 가장자리만 조각으로 남으므로, 더 무겁게 드리우고 좌우로 벌린다. 멈추거나 쏘면 예전 그대로 */,cd=(T.drag??1.55)*(1-go)+go*(ST?ST.drag:0),g=(T.g??9.4)*(1-go)+go*(ST?ST.g:0),K=T.stiff||[70,22,10,7],cr0=T.rel??4.5,vm=T.vmax??5.5,cone=T.cone||[80,44,40,40],calm=T.calm||[0,0],still=T.calm?C.tame:0;/* 겨누고 쏘는 동안의 천(calm 을 적은 영웅만): 반동에 종처럼 부풀지 않게 더 뻣뻣하고(calm[0]) 더 무겁게(calm[1]) 몸을 따른다. 달릴 때의 천은 그대로다 */C.clock=(C.clock||0)+h;
  const wind=clamp(R.speed/m.speed,0,1.4),fl=(T.flutter??9)*wind,cold0=C.cold,loin=T.loin||null;/* 앞치마 한 자락(loin 을 적은 영웅만): 제 무게로 드리운다. 골반이 기울거나 돌아도 땅에서 본 기울기가 tilt 를 넘지 않고, 허벅지가 들어 올린 때만 그 위에 걸쳐 끝이 다시 떨어진다 */
  /* 앞자락 고삐(fore 를 적은 영웅만): 도는 박자에 맨 앞 갈래(0, 옆 갈래 1 은 반)가 몸 앞으로 휙 넘어와 손과 얼굴을 가르지 않게, 시전하는 동안 가슴을 바싹 따라 돌고, 걸린 자리에서 fore 넘게 나오면 뒤로 당긴다. 자리를 밀지 않고 힘으로만 하므로 천이 꺾이지 않는다 */if(T.hem){/* 달리는 동안의 밑단(hem 을 적은 영웅만): 휙 돌거나 막 뛰쳐나갈 때 자락이 칼날이나 판자처럼 옆으로 뻗지 않게, 땅으로 드리운 선에서 마디마다 hem 도 안에 둔다. 서서 치고 기술을 쓸 때는 예전 그대로 */const want=clamp(max(R.speed/m.speed*2.5,abs(R.yv)/6),0,1)*(1-(C.tame||0)),s=C.hem||0;C.hem=want<.02&&s<.02?0:s+(want-s)*(1-exp(-h*(want>s?60:5)));}
  if(ST){C.fan=(C.fan||0)+(go-(C.fan||0))*(1-exp(-h*ST.ease[go>(C.fan||0)?0:1]));/* 벌어지는 것은 한 걸음 두 걸음 뛰는 사이에 천천히 */if(C.born>0)C.fan=0;tv[6]=1;tv[7]=tv[8]=0;rot(across,0,qa,0,tv,6);}const rein=T.fore;if(rein){tv[6]=tv[7]=0;tv[8]=1;rot(tv,9,qa,0,tv,6);}
  /* 앞자락은 허벅지를 따라 들린다(lap 을 적은 영웅만, 겨누고 쏘는 동안): 앞으로 디딘 다리 옆으로 흘러내리지 않고 허벅지 위에 얹혀, 앞에서도 외투로 읽힌다 */const lap=T.lap;if(lap)for(let e=0;e<2;e++){const c=caps[e*2],o=e*8;for(let j=0;j<3;j++)tv[j]=G0P[c.b*3+j]-G0P[c.a*3+j];rot(tv,3,qa,0,tv,0);const l0=hypot(tv[3],tv[4],tv[5]),x=cp[e*12+3]-cp[e*12],y=cp[e*12+4]-cp[e*12+1],z=cp[e*12+5]-cp[e*12+2],l1=hypot(x,y,z)||1;swing(lq,o,tv[3]/l0,tv[4]/l0,tv[5]/l0,x/l1,y/l1,z/l1);}
  for(let k=0;k<C.st.length;k++){const t=C.st[k],p=t.p,v=t.v,y=t.y,g0=t.g,lead=t.id[1]==='0'?1:t.id[1]==='1'?.5:0/* 맨 앞 갈래, 그 옆은 반 */,near=rein?lead:0,front=T.settle?lead:0,ro=t.id[0]==='L'?0:8,ride=lap?min((lap[t.id[1]]||0),lap[2]*DEG/max(2*Math.acos(clamp(lq[ro+3],-1,1)),.01))*C.tame:0;for(let j=0;j<3;j++){const n=mix(A.roots[k*3+j],B.roots[k*3+j]);v[j]=C.cold?0:(n-p[j])/h;p[j]=y[j]=n;}
   let gx=p[0],gy=p[1],gz=p[2];for(let i=1;i<=t.b.length;i++){const a=i*3;rot(tv,0,qa,0,t.r,a-3);if(ride){for(let j=0;j<4;j++)lq[ro+4+j]=lq[ro+j]*ride+(j===3?1-ride:0);qnorm(lq,ro+4);rot(tv,0,lq,ro+4,tv,0);}gx+=tv[0];gy+=tv[1];gz+=tv[2];const bx=C.cold?0:(gx-g0[a])/h,by=C.cold?0:(gy-g0[a+1])/h,bz=C.cold?0:(gz-g0[a+2])/h;g0[a]=gx;g0[a+1]=gy;g0[a+2]=gz;t.q[i]=C.cold?9:h*hypot(bx-v[0],by-v[1],bz-v[2]);
    const q0=K[min(i-1,K.length-1)],q=q0+(calm[0]-q0)*still+(front?front*T.settle[0]*C.halt*C.stay:0),cr=cr0+(calm[1]-cr0)*still+16*near*C.tame+(front?front*max(0,T.settle[2]*C.halt*C.stay-(rein?16*C.tame:0)):0),w=fl*i*.5,ph=C.clock*10.5-i*1.15+k*1.7;
    v[a]+=h*(q*(y[a-3]+tv[0]-p[a])-cd*v[a]+cr*(bx-v[a])+w*sin(ph)*.7);v[a+1]+=h*(q*(y[a-2]+tv[1]-p[a+1])-cd*v[a+1]+cr*(by-v[a+1])-g*(loin&&t.id[0]==='F'?loin.g:1)+w*sin(ph*1.31+1.2)*.6);v[a+2]+=h*(q*(y[a-1]+tv[2]-p[a+2])-cd*v[a+2]+cr*(bz-v[a+2])+w*sin(ph*.83+2.1)*.7);
    if(ST){const f=ST.fan[min(i-1,ST.fan.length-1)]*(ST.span[t.id[1]]||0)*C.fan*(t.id[0]==='L'?h:t.id[0]==='R'?-h:0);v[a]+=across[0]*f;v[a+1]+=across[1]*f;v[a+2]+=across[2]*f;}
    if(near){const X=tv[9],Y=tv[10],Z=tv[11],f=(p[a]-p[0])*X+(p[a+1]-p[1])*Y+(p[a+2]-p[2])*Z-(t.m0[a+2]-t.m0[2])-rein[min(i-1,rein.length-1)]/near;if(f>0&&!cold0){const q=(700*f+16*max(0,(v[a]-v[0])*X+(v[a+1]-v[1])*Y+(v[a+2]-v[2])*Z))*near*h;v[a]-=X*q;v[a+1]-=Y*q;v[a+2]-=Z*q;}}
    if(T.heavy){/* 깃털을 겹겹이 얹은 망토: 어깨보다 높이 들리려 하면 제 무게로 눌린다(달리기 시작할 때 머리 위로 뒤집히지 않게) */const X=p[a]-p[0],Q=p[a+1]-p[1],Z=p[a+2]-p[2],e=clamp((Q/(hypot(X,Q,Z)||1e-6)+.80)/.30,0,1);v[a+1]-=h*g*T.heavy*e*e*(3-2*e);}
    y[a]=p[a]+v[a]*h;y[a+1]=p[a+1]+v[a+1]*h;y[a+2]=p[a+2]+v[a+2]*h;}}
  C.cold=false;
  for(let k=0;k<C.st.length;k++){const L=C.lat[k];if(!L)continue;const a=C.st[k].y,b=C.st[(k+1)%C.st.length].y;for(let i=0;i<L.length;i++){const e=i*3+3,dx=b[e]-a[e],dy=b[e+1]-a[e+1],dz=b[e+2]-a[e+2],d=hypot(dx,dy,dz)||1e-6,lo=L[i]*.6,hi=L[i]*(torn(C,k,i)?2.4:1.12+.10*i),w=d<lo?lo:d>hi?hi:d;if(w!==d){const f=(d-w)/d*.22;a[e]+=dx*f;a[e+1]+=dy*f;a[e+2]+=dz*f;b[e]-=dx*f;b[e+1]-=dy*f;b[e+2]-=dz*f;}
   /* 옆 자락을 넘어가지 않는다: 넘어가면 천이 뒤집혀 안감이 겉으로 나온다 */const M=C.st[k].m0,N=C.st[(k+1)%C.st.length].m0;tv[6]=N[e]-M[e];tv[7]=N[e+1]-M[e+1];tv[8]=N[e+2]-M[e+2];rot(tv,0,qa,0,tv,6);const s=(b[e]-a[e])*tv[0]+(b[e+1]-a[e+1])*tv[1]+(b[e+2]-a[e+2])*tv[2],l=L[i]*L[i],q=.30*l-s;if(q>0){const f=q/l*.18;a[e]-=tv[0]*f;a[e+1]-=tv[1]*f;a[e+2]-=tv[2]*f;b[e]+=tv[0]*f;b[e+1]+=tv[1]*f;b[e+2]+=tv[2]*f;}}}
  /* 이웃 자락 사이의 천: 자락(줄) 둘 사이로 정강이가 빠져나오지 않게, 사이 천의 몇 자리도 다리에 밀리고 그만큼 두 줄이 함께 밀린다 */
  if(T.web!==false)for(let k=0;k<C.st.length;k++){const L=C.lat[k];if(!L)continue;const A1=C.st[k],B1=C.st[(k+1)%C.st.length],a=A1.y,b=B1.y;tv[6]=A1.n[0]+B1.n[0];tv[7]=A1.n[1]+B1.n[1];tv[8]=A1.n[2]+B1.n[2];rot(tv,0,qa,0,tv,6);const nl=hypot(tv[0],tv[1],tv[2])||1,nx=tv[0]/nl,ny=tv[1]/nl,nz=tv[2]/nl;
   for(let i=1;i<=(k===C.back?min(C.slit,L.length):L.length);i++)for(let j=0;j<WEB.length;j++){const u=WEB[j][0],w=WEB[j][1],e=i*3,f=e-3,x=(a[e]*(1-u)+b[e]*u)*(1-w)+(a[f]*(1-u)+b[f]*u)*w,Y=(a[e+1]*(1-u)+b[e+1]*u)*(1-w)+(a[f+1]*(1-u)+b[f+1]*u)*w,z=(a[e+2]*(1-u)+b[e+2]*u)*(1-w)+(a[f+2]*(1-u)+b[f+2]*u)*w;if(!touch(x,Y,z,nx,ny,nz,A1.v,h))continue;
    const q=(1-w*.5)/((1-u)*(1-u)+u*u),X=(tv[9]-x)*q,Q=(tv[10]-Y)*q,Z=(tv[11]-z)*q;a[e]+=X*(1-u);a[e+1]+=Q*(1-u);a[e+2]+=Z*(1-u);b[e]+=X*u;b[e+1]+=Q*u;b[e+2]+=Z*u;}}
  /* 열린 앞자락의 가장자리는 맨 앞 줄(L0·R0)보다 더 앞까지 나와 있다(brim 을 적은 영웅만: 줄 사이 폭의 몇 배): 그 끝도 다리에 밀려야 무릎이 앞자락을 뚫지 않는다 */
  if(T.brim)for(const o of ['L','R']){const A1=C.st.find(t=>t.id===o+'0'),B1=C.st.find(t=>t.id===o+'1');if(!A1||!B1)continue;const a=A1.y,b=B1.y,f=T.brim,g=1+f,q=1/(g*g+f*f);for(let j=0;j<3;j++)tv[6+j]=A1.n[j]*g-B1.n[j]*f;rot(tv,0,qa,0,tv,6);const nl=hypot(tv[0],tv[1],tv[2])||1,nx=tv[0]/nl,ny=tv[1]/nl,nz=tv[2]/nl;
   for(let i=1;i<=A1.b.length;i++)for(let w=0;w<1;w+=.5){const e=i*3,d=e-3,p=j=>(a[e+j]*g-b[e+j]*f)*(1-w)+(a[d+j]*g-b[d+j]*f)*w,x=p(0),Y=p(1),z=p(2);if(!touch(x,Y,z,nx,ny,nz,A1.v,h))continue;const k=q*(1-w*.5),X=(tv[9]-x)*k,Q=(tv[10]-Y)*k,Z=(tv[11]-z)*k;a[e]+=X*g;a[e+1]+=Q*g;a[e+2]+=Z*g;b[e]-=X*f;b[e+1]-=Q*f;b[e+2]-=Z*f;}}
  const floor=R.y+.028;
  for(const t of C.st){const p=t.p,v=t.v,y=t.y;for(let k=0;k<4;k++)cq[k]=qa[k];rot(tv,0,qa,0,t.n,0);const nx=tv[0],ny=tv[1],nz=tv[2],mid=t.id[0]==='F';/* 바깥쪽: 자락이 몸을 뚫고 반대편으로 넘어가지 않는다 */const under=mid&&C.prone;let sx=0,sy=0,sz=0;if(mid){tv[6]=1;tv[7]=tv[8]=0;rot(tv,0,qa,0,tv,6);sx=tv[0];sy=tv[1];sz=tv[2];}
   for(let i=1;i<=t.b.length;i++){const a=i*3,b=a-3,l=t.len[i-1],ox=y[a],oy=y[a+1],oz=y[a+2];rot(tv,0,cq,0,t.r,b);const rx=tv[0]/l,ry=tv[1]/l,rz=tv[2]/l;
    let dx=ox-y[b],dy=oy-y[b+1],dz=oz-y[b+2],n=hypot(dx,dy,dz)||1e-6;dx/=n;dy/=n;dz/=n;const c=dx*rx+dy*ry+dz*rz,lim=(mid?(T.apron||[32,18,16,14])[min(i-1,3)]:cone[min(i-1,cone.length-1)])*DEG,cl=cos(lim);/* 앞치마는 혀처럼 눕지 않게 덜 들린다 */
    if(c<cl){const ax=dx-rx*c,ay=dy-ry*c,az=dz-rz*c,q=hypot(ax,ay,az)||1,sl=sin(lim)/q;dx=rx*cl+ax*sl;dy=ry*cl+ay*sl;dz=rz*cl+az*sl;}
    if(mid&&loin&&!under){const w=loin.tilt[min(i-1,3)]*DEG,q=hypot(dx,dz);if(-dy<cos(w)&&q>1e-6){const f=sin(w)/q;dx*=f;dz*=f;dy=-cos(w);}}
    const tip=T.hem&&C.hem>0&&!mid?90-(90-T.hem[min(i-1,T.hem.length-1)])*C.hem:0;let lay=tip;if(T.lag&&i>1){/* 밑단은 한 박자 늦게(lag 를 적은 영웅만): 아래 마디는 바로 위 마디가 조금 전에 섰던 각보다 lag[1] 도 아래까지만 들린다. 자락이 판자처럼 한꺼번에 서지 않고 위에서부터 차례로 들리며 휜다. 자락마다 늦는 만큼이 조금씩 달라(beat) 나란히 서지도 않는다 */const e=t.up,G=T.lag[1]/t.beat;if(!tip)e[i]=0;else{const q=y[b]-y[b-3],r=y[b+1]-y[b-2],w=y[b+2]-y[b-1];if(!e[i])e[i]=Math.acos(clamp(-dy,-1,1))/DEG+G;else e[i]+=(Math.acos(clamp(-r/(hypot(q,r,w)||1e-6),-1,1))/DEG-e[i])*(1-exp(-h*T.lag[0]*t.beat));lay=min(tip,90-(90-max(T.lag[2],e[i]-G))*C.hem*C.hem*C.hem);/* 멈추면 바로 풀려 예전처럼 드리운다 */}}if(lay&&droop(dx,dy,dz,lay)){dx=tv[6];dy=tv[7];dz=tv[8];}
    let x=y[b]+dx*l,Y=y[b+1]+dy*l,z=y[b+2]+dz*l,on=0,gr=0;const lx=x,ly=Y,lz=z,inner=(T.inner||[.02,.045,.07,.09])[min(i-1,3)];
    for(let r=0;r<2;r++){let any=0;const s0=(x-y[0])*nx+(Y-y[1])*ny+(z-y[2])*nz+inner;if(s0<0){const s1=max(s0,-.008-t.q[i]);x-=nx*s1;Y-=ny*s1;z-=nz*s1;any=1;}if(!under&&touch(x,Y,z,nx,ny,nz,v,h)){x=tv[9];Y=tv[10];z=tv[11];any=on=1;}const mx=(x+y[b])*.5,my=(Y+y[b+1])*.5,mz=(z+y[b+2])*.5;if(!under&&touch(mx,my,mz,nx,ny,nz,v,h)){x+=(tv[9]-mx)*1.6;Y+=(tv[10]-my)*1.6;z+=(tv[11]-mz)*1.6;any=on=1;}
     if(mid){/* 앞치마는 다리에 채여도 옆구리로 돌아 나가지 않고 두 다리 앞에 걸린다 */const o=(x-y[0])*sx+(Y-y[1])*sy+(z-y[2])*sz,e=.03+.026*i,f=o>e?o-e:o<-e?o+e:0;if(f){x-=sx*f;Y-=sy*f;z-=sz*f;any=1;}}
     if(Y<floor){Y=floor;gr=1;any=1;}
     if(!any)break;let ex=x-y[b],ey=Y-y[b+1],ez=z-y[b+2];
     if(gr&&abs(ey)<l){/* 바닥에 누운 마디: 높이는 두고 옆으로 펴서 길이를 맞춘다 */let q=hypot(ex,ez);if(q<1e-4){ex=rx;ez=rz;q=hypot(ex,ez)||1;}const f=sqrt(l*l-ey*ey)/q;ex*=f;ez*=f;}else{const f=l/(hypot(ex,ey,ez)||1e-6);ex*=f;ey*=f;ez*=f;}x=y[b]+ex;Y=y[b+1]+ey;z=y[b+2]+ez;}
    if(tip&&!gr&&droop((x-y[b])/l,(Y-y[b+1])/l,(z-y[b+2])/l,tip+9)){/* 다리에 채여도 거기서 9도까지만 */x=y[b]+tv[6]*l;Y=y[b+1]+tv[7]*l;z=y[b+2]+tv[8]*l;}
    if(T.whip&&!cold0){/* 팔에 채인 앞자락이 한 장면에 휙 뒤집히지 않게, 어깨에 견준 마디 빠르기에 천장을 둔다: m/초 = whip[0] + whip[1] × 마디 번호, 아무리 빨라도 whip[2]. 다만 팔이 밀고 있는 동안은 그 팔만큼(whip[3] 까지) 빨리 비켜야 팔이 자락 밖으로 나오지 않는다 */const X=x-p[a]-v[0]*h,Q=Y-p[a+1]-v[1]*h,Z=z-p[a+2]-v[2]*h,D=hypot(X,Q,Z),L=max(min(T.whip[0]+T.whip[1]*i,T.whip[2]??99),on?min(T.whip[3]??0,hypot(hitV[0]-v[0],hitV[1]-v[1],hitV[2]-v[2])):0)*h;if(D>L){const f=L/D,ex=p[a]+v[0]*h+X*f-y[b],ey=p[a+1]+v[1]*h+Q*f-y[b+1],ez=p[a+2]+v[2]*h+Z*f-y[b+2],q=l/(hypot(ex,ey,ez)||1e-6);x=y[b]+ex*q;Y=y[b+1]+ey*q;z=y[b+2]+ez*q;}}
    y[a]=x;y[a+1]=Y;y[a+2]=z;let vx=(x-p[a])/h,vy=(Y-p[a+1])/h,vz=(z-p[a+2])/h;
    if(on){vx=hitV[0]+(vx-hitV[0])*.90;vy=hitV[1]+(vy-hitV[1])*.90;vz=hitV[2]+(vz-hitV[2])*.90;}if(gr){vx*=.86;vz*=.86;vy*=.5;}
    const ex=vx-v[0],ey=vy-v[1],ez=vz-v[2],e=hypot(ex,ey,ez);if(e>vm){const f=vm/e;vx=v[0]+ex*f;vy=v[1]+ey*f;vz=v[2]+ez*f;}
    v[a]=vx;v[a+1]=vy;v[a+2]=vz;
    if(i>1){/* 아래 마디를 당긴 만큼 위 마디가 끌려온다 */const s=.55/h,X=(lx-ox),Q=(ly-oy),Z=(lz-oz),n=hypot(X,Q,Z),k=n>.01?.01/n:1;v[b]-=X*s*k;v[b+1]-=Q*s*k;v[b+2]-=Z*s*k;}
    n=l;dx=(x-y[b])/n;dy=(Y-y[b+1])/n;dz=(z-y[b+2])/n;swing(cq,4,rx,ry,rz,dx,dy,dz);qmul(cq,8,cq,4,cq,0);for(let k=0;k<4;k++)cq[k]=cq[8+k];}
   p.set(y);}
  for(let k=0;k<C.wire.length;k++){const w=C.wire[k],I=A.wire[k],J=B.wire[k];let s2=0;for(let j=3;j<7;j++)s2+=I[j]*J[j];for(let j=0;j<4;j++)qa[4+j]=I[3+j]*(1-u)+(s2<0?-J[3+j]:J[3+j])*u;qnorm(qa,4);rot(tv,0,qa,4,w.d,0);for(let j=0;j<3;j++){const root=mix(I[j],J[j]),goal=root+tv[j]*w.l;w.v[j]+=((goal-w.p[j])*w.w*w.w-2*w.z*w.w*(w.v[j]-(J[j]-I[j])/span*w.f)-(j===1?9.8*w.g:0))*h;w.p[j]+=w.v[j]*h;w.root=w.root||[0,0,0];w.root[j]=root;}
   const dx=w.p[0]-w.root[0],dy=w.p[1]-w.root[1],dz=w.p[2]-w.root[2],d=hypot(dx,dy,dz)||1e-6;let c=(dx*tv[0]+dy*tv[1]+dz*tv[2])/d;const lim=cos(26*DEG);if(c<lim){ // 너무 꺾이면 원뿔 안으로
    const ax=dx/d-tv[0]*c,ay=dy/d-tv[1]*c,az=dz/d-tv[2]*c,a=hypot(ax,ay,az)||1,sn=sin(26*DEG);w.p[0]=w.root[0]+(tv[0]*lim+ax/a*sn)*w.l;w.p[1]=w.root[1]+(tv[1]*lim+ay/a*sn)*w.l;w.p[2]=w.root[2]+(tv[2]*lim+az/a*sn)*w.l;for(let j=0;j<3;j++){const rv=(J[j]-I[j])/span*w.f;w.v[j]=rv+(w.v[j]-rv)*.8;}}
   else{w.p[0]=w.root[0]+dx/d*w.l;w.p[1]=w.root[1]+dy/d*w.l;w.p[2]=w.root[2]+dz/d*w.l;}}}
 // 긴 머리 한 걸음: 용수철(쉬는 모양) + 기울어진 만큼의 무게 + 공기 → 위에서 아래로 길이·꺾임·부딪힘
 const mq=new Float64Array(20);
 function maneSub(C,M,A,B,u,h,cold){const T=opt.mane||{},K=T.stiff||[300,200,150,120,100,86,76,68,62,58],cd0=T.drag??1.8,cr=T.rel??1.6,cj=T.joint??1.35,g=T.g??4.5,cone=T.cone||[20,28,36,44,51,58,64,70,75,80],vm=T.vmax??6,N=M.n,p=M.p,v=M.v,y=M.y,G0=M.g;
  for(let o=0;o<8;o+=4){let s=0;for(let k=0;k<4;k++)s+=A.q[o+k]*B.q[o+k];for(let k=0;k<4;k++)mq[o+k]=A.q[o+k]*(1-u)+(s<0?-B.q[o+k]:B.q[o+k])*u;qnorm(mq,o);}
  /* 빠르게 휘날릴수록 S자가 펴진다 */rot(tv,9,mq,4,[0,0,-1],0);const limp=M.limp=max(down()?sstep(.35,.90,tv[10]):0,cold?0:(M.limp||0)-h*2)/* 누운 몸의 머리채는 힘이 빠져 등에 얹힌다(서 있을 때의 S자를 지키려 끝이 들리지 않는다). 일어설 때는 반 초에 걸쳐 힘이 돌아온다 */,cd=cd0+5*limp,e0=N*3,go=hypot(v[e0]-v[0],v[e0+1]-v[1],v[e0+2]-v[2]);M.s+=(clamp(max((go-1)/5,R.speed/m.speed*.62),0,.75)-M.s)*(1-exp(-h*9));const wind=clamp(R.speed/m.speed,0,1.4),fl=(T.flutter??7)*wind,lift=(T.lift??3.2)*wind;let s=0;for(let k=0;k<4;k++)s+=mq[k]*mq[4+k];
  for(let j=0;j<3;j++){const q=A.root[j]+(B.root[j]-A.root[j])*u;v[j]=cold?0:(q-p[j])/h;p[j]=y[j]=q;}let gx=p[0],gy=p[1],gz=p[2];
  for(let i=1;i<=N;i++){const a=i*3,w=min(1,i*.25);for(let k=0;k<4;k++)mq[8+k]=mq[k]*(1-w)+(s<0?-mq[4+k]:mq[4+k])*w;qnorm(mq,8);{const z=i<2?0:M.s*min(1,i/4),l=M.len[i-1];let q=0;for(let k=0;k<3;k++){tv[6+k]=M.r[a-3+k]*(1-z)+M.m[k]*l*z;q+=tv[6+k]**2;}q=l/sqrt(q);for(let k=0;k<3;k++)tv[6+k]*=q;}rot(tv,0,mq,8,tv,6);M.d[a-3]=tv[0];M.d[a-2]=tv[1];M.d[a-1]=tv[2];rot(tv,3,mq,8,[0,1,0],0);gx+=tv[0];gy+=tv[1];gz+=tv[2];const bx=cold?0:(gx-G0[a])/h,by=cold?0:(gy-G0[a+1])/h,bz=cold?0:(gz-G0[a+2])/h;G0[a]=gx;G0[a+1]=gy;G0[a+2]=gz;
   /* 마디 감쇠: 바로 윗마디에 견준 빠르기를 죽인다(없으면 마디마다 흔들림이 커져 채찍처럼 날뛴다) */const k0=K[min(i-1,K.length-1)],k=k0*(1-.8*limp*min(1,i/3)),c=cj*sqrt(k0)*(1+limp),f=fl*(.25+i*.12),ph=C.clock*8.5-i*.75,e=i/N;v[a]+=h*(k*(y[a-3]+tv[0]-p[a])-cd*v[a]+cr*(bx-v[a])+c*(v[a-3]-v[a])+g*tv[3]+f*sin(ph)*.8);v[a+1]+=h*(k*(y[a-2]+tv[1]-p[a+1])-cd*v[a+1]+cr*(by-v[a+1])+c*(v[a-2]-v[a+1])+g*(tv[4]-1)*(1+limp)+lift*e+f*sin(ph*1.27+1.1)*.45);v[a+2]+=h*(k*(y[a-1]+tv[2]-p[a+2])-cd*v[a+2]+cr*(bz-v[a+2])+c*(v[a-1]-v[a+2])+g*tv[5]+f*sin(ph*.8+2.3)*.6);
   y[a]=p[a]+v[a]*h;y[a+1]=p[a+1]+v[a+1]*h;y[a+2]=p[a+2]+v[a+2]*h;}
  rot(tv,6,mq,4,[0,0,-1],0);rot(tv,9,mq,4,[1,0,0],0);const bx=tv[6],by=tv[7],bz=tv[8],sx=tv[9],sy=tv[10],sz=tv[11],cap=t=>A.caps[t]+(B.caps[t]-A.caps[t])*u;
  const bed=by>.6&&down(),floor=R.y+.045,ring=halo?[0,1,2,3,4,5].map(k=>A.ring[k]+(B.ring[k]-A.ring[k])*u):null;
  for(let i=1;i<=N;i++){const a=i*3,b=a-3,l=M.len[i-1],ox=y[a],oy=y[a+1],oz=y[a+2];/* 꺾임 한계는 '몸이 가리키는 방향'에서 잰다: 몸 앞이나 반대쪽으로 넘어가 걸리는 일이 없다 */const rx=M.d[b]/l,ry=M.d[b+1]/l,rz=M.d[b+2]/l;let dx=ox-y[b],dy=oy-y[b+1],dz=oz-y[b+2],q=hypot(dx,dy,dz)||1e-6;dx/=q;dy/=q;dz/=q;const c=dx*rx+dy*ry+dz*rz,lim=cone[min(i-1,cone.length-1)]*DEG,cl=cos(lim);if(c<cl){const ax=dx-rx*c,ay=dy-ry*c,az=dz-rz*c,t=sin(lim)/(hypot(ax,ay,az)||1);dx=rx*cl+ax*t;dy=ry*cl+ay*t;dz=rz*cl+az*t;}
   if(i>1){/* 이웃 마디끼리는 원화의 굽음보다 fold 도 넘게 더 접히지 않는다: 머리채가 꺾인 막대처럼 보이지 않는다 */const lp=M.len[i-2],ax=(y[b]-y[b-3])/lp,ay=(y[b+1]-y[b-2])/lp,az=(y[b+2]-y[b-1])/lp,c2=dx*ax+dy*ay+dz*az,k2=M.fold[i-1]+(T.fold??26)*DEG*(i<4?.7:1);if(c2<cos(k2)){const vx=dx-ax*c2,vy=dy-ay*c2,vz=dz-az*c2,t=sin(k2)/(hypot(vx,vy,vz)||1),c0=cos(k2);dx=ax*c0+vx*t;dy=ay*c0+vy*t;dz=az*c0+vz*t;}}
   const top=T.rise&&C.hem>0?180-(180-T.rise[min(i-1,T.rise.length-1)])*C.hem:0;/* 달리는 동안의 꽁지머리(rise 를 적은 영웅만): 뒤로 수평하게 날린 머리는 35도 위에서 내려다보면 정수리 위로 토끼 귀처럼 솟는다. 드리운 선에서 마디마다 rise 도 안에 두어, 뒤로 날리되 활처럼 휘어 떨어지게 한다. 서서 치고 기술을 쓸 때는 예전 그대로 */if(top&&droop(dx,dy,dz,top)){dx=tv[6];dy=tv[7];dz=tv[8];}
   let X=y[b]+dx*l,Y=y[b+1]+dy*l,Z=y[b+2]+dz*l,on=0;const lx=X,ly=Y,lz=Z;
   const push=(ax,ay,az,bx,by,bz,r,most=.02,bed=false/* 땅에 누운 몸통: 아래로는 길이 없다. 옆으로 밀려나 몸 곁의 땅에 눕는다 */)=>{const ux=bx-ax,uy=by-ay,uz=bz-az,w=clamp(((X-ax)*ux+(Y-ay)*uy+(Z-az)*uz)/(ux*ux+uy*uy+uz*uz||1e-9),0,1),px=ax+ux*w,py=ay+uy*w,pz=az+uz*w,ex=X-px,ey=bed?max(0,Y-py):Y-py,ez=Z-pz,d=hypot(ex,ey,ez)||1e-6;if(d>=r)return 0;const f=min(r-d,most)/d;X+=ex*f;Y+=ey*f;Z+=ez*f;return 1;};
   if(i>1)for(let r=0;r<3;r++){let any=0;
    /* 자락·후광에 먼저 밀리고, 몸통이 마지막에 이긴다 */
    if(i>4)for(const t of M.drape){const R1=t.r[i];if(R1<=0)continue;const P=C.st[t.k].p,e=t.j*3;any|=push(P[e],P[e+1],P[e+2],P[e+3],P[e+4],P[e+5],R1);}
    if(ring){const ex=X-ring[0],ey=Y-ring[1],ez=Z-ring[2],n=ex*ring[3]+ey*ring[4]+ez*ring[5],rr=sqrt(max(0,ex*ex+ey*ey+ez*ez-n*n)),lo=M.ring[i]-max(0,rr-.46)*3;if(n<lo){const f=min(lo-n,.03);X+=ring[3]*f;Y+=ring[4]*f;Z+=ring[5]*f;any=1;}}
    for(let k=0;k<M.caps.length;k++){const R1=M.caps[k].r[i];if(R1<=0)continue;const e=k*6,z=t=>A.caps[e+t]+(B.caps[e+t]-A.caps[e+t])*u;any|=push(z(0),z(1),z(2),z(3),z(4),z(5),R1,.02,bed&&k<2);}
    {/* 등판: 몸통 앞으로 뚫고 넘어가지 않는다. 옆으로 돌아 나가는 것은 된다 */const e=Y<cap(1)&&by<.6?0:Y<cap(4)?0:6,ax=cap(e),ay=cap(e+1),az=cap(e+2),ux=cap(e+3)-ax,uy=cap(e+4)-ay,uz=cap(e+5)-az,wr=((X-ax)*ux+(Y-ay)*uy+(Z-az)*uz)/(ux*ux+uy*uy+uz*uz||1e-9);if(wr<1&&(wr>0||by<.5)){const w=max(0,wr),px=X-ax-ux*w,py=wr<0?0:Y-ay-uy*w,pz=Z-az-uz*w,h=px*bx+py*by+pz*bz,o=abs(px*sx+py*sy+pz*sz),lo=M.back[i]-max(0,o-.16)*2.5;if(h<lo){const f=min(lo-h,.03);X+=bx*f;Y+=by*f;Z+=bz*f;any=1;}}}
    if(Y<floor){Y=floor;any=1;}if(!any)break;on=1;const ex=X-y[b],ey=Y-y[b+1],ez=Z-y[b+2],f=l/(hypot(ex,ey,ez)||1e-6);X=y[b]+ex*f;Y=y[b+1]+ey*f;Z=y[b+2]+ez*f;}
   /* 팔에 채여 옆구리를 빠르게 돌아 나갈 때: 팔이나 자락에 도로 밀려 들어간 만큼은 몸통이 끝까지 밀어낸다 */if(on)for(let r=0;r<2;r++){let any=0;for(let k=0;k<2;k++){const R1=M.caps[k].r[i]-.012;if(R1>0)any|=push(cap(k*6),cap(k*6+1),cap(k*6+2),cap(k*6+3),cap(k*6+4),cap(k*6+5),R1,.06,bed);}if(!any)break;const ex=X-y[b],ey=Y-y[b+1],ez=Z-y[b+2],f=l/(hypot(ex,ey,ez)||1e-6);X=y[b]+ex*f;Y=y[b+1]+ey*f;Z=y[b+2]+ez*f;}
   /* 바닥이 맨 끝에 이긴다: 누운 몸통에 밀려도 땅속으로 들어가지 않고, 길이를 지키며 땅 위에 눕는다 */if(Y<floor-1e-6){const H=clamp(y[b+1]-floor,-l,l),r=sqrt(l*l-H*H),ex=X-y[b],ez=Z-y[b+2],f=r/(hypot(ex,ez)||1e-6);X=y[b]+ex*f;Y=y[b+1]-H;Z=y[b+2]+ez*f;on=1;}
   y[a]=X;y[a+1]=Y;y[a+2]=Z;let vx=(X-p[a])/h,vy=(Y-p[a+1])/h,vz=(Z-p[a+2])/h;if(on){vx=v[0]+(vx-v[0])*.96;vy=v[1]+(vy-v[1])*.96;vz=v[2]+(vz-v[2])*.96;}const ex=vx-v[0],ey=vy-v[1],ez=vz-v[2],e=hypot(ex,ey,ez);if(e>vm){const f=vm/e;vx=v[0]+ex*f;vy=v[1]+ey*f;vz=v[2]+ez*f;}v[a]=vx;v[a+1]=vy;v[a+2]=vz;
   if(i>1){const k=.5/h,U=lx-ox,Q=ly-oy,W=lz-oz,n=hypot(U,Q,W),z=n>.01?.01/n:1;v[b]-=U*k*z;v[b+1]-=Q*k*z;v[b+2]-=W*k*z;}}
  p.set(y);}
 const me=new Float64Array(6);
 function manePose(k2,inv,dt){const M=mane,p=M.p,e=M.e,far=k2<1?1150*DEG*max(dt,1e-4):9,H=cloth.A&&cloth.A.mane;for(let j=0;j<3;j++)me[j]=p[j];let pq=M.head*4;for(let i=0;i<M.n;i++){const a=i*3+3,l0=M.len[i];let n=0;
  /* 마디 하나가 1초에 1150도보다 빨리 꺾여 보이지 않게: 부딪혀 방향이 튀어도 몇 장면에 나눠 돈다 */
  const e0=e[a],e1=e[a+1],e2=e[a+2];for(let pass=0;pass<2;pass++){if(pass){e[a]=e0;e[a+1]=e1;e[a+2]=e2;}n=0;let c=0,ee=0;for(let j=0;j<3;j++){tq[j]=(p[a+j]-p[a+j-3])/l0;c+=tq[j]*e[a+j];ee+=e[a+j]**2;}ee=sqrt(ee)||1e-6;const w=Math.acos(clamp(c/ee,-1,1)),g=ee<1e-5?1:w>1e-4?min(1,min(w*(pass?1:k2),pass?far*1.28:far)/w):1,q=sin(w);if(g>=1||w<1e-3)for(let j=0;j<3;j++)e[a+j]=tq[j];else if(q<1e-3)for(let j=0;j<3;j++)e[a+j]=e[a+j]/ee+tq[(j+1)%3]*.05;else{const x=sin((1-g)*w)/q/ee,y=sin(g*w)/q;for(let j=0;j<3;j++)e[a+j]=e[a+j]*x+tq[j]*y;}for(let j=0;j<3;j++)n+=e[a+j]**2;n=sqrt(n)||1e-6;for(let j=0;j<3;j++)me[3+j]=me[j]+e[a+j]/n*l0;
   /* 천천히 따라가는 동안 허리가 먼저 와서 머리채를 뚫을 자리면, 이 마디는 늦추지 않고 조금 더 빨리 돌린다 */if(pass||!H||i<4)break;let hit=0;for(let k=0;k<2;k++){const r=M.caps[k].r[i+1]-.012,o=k*6;if(r<=0)continue;const ux=H.caps[o+3]-H.caps[o],uy=H.caps[o+4]-H.caps[o+1],uz=H.caps[o+5]-H.caps[o+2],w=clamp(((me[3]-H.caps[o])*ux+(me[4]-H.caps[o+1])*uy+(me[5]-H.caps[o+2])*uz)/(ux*ux+uy*uy+uz*uz||1e-9),0,1);if(hypot(me[3]-H.caps[o]-ux*w,me[4]-H.caps[o+1]-uy*w,me[5]-H.caps[o+2]-uz*w)<r)hit=1;}if(!hit)break;}
  const hy=me[1]-R.y;for(let j=0;j<3;j++)me[j]=me[3+j];n=n*n;n=sqrt(n)||1e-6;inv(e[a]/n,e[a+1]/n,e[a+2]/n);const dx=tv[0],dy=tv[1],dz=tv[2],l=M.len[i],b=M.b[i];rot(tv,3,GQ,pq,M.r,i*3);swing(tq,0,tv[3]/l,tv[4]/l,tv[5]/l,dx,dy,dz);qmul(tq,4,tq,0,GQ,pq);for(let k=0;k<4;k++)GQ[b*4+k]=tq[4+k];if(i>M.n-3&&down())layFlat(b,hy,dt);qcmul(LQ,b*4,GQ,pq,GQ,b*4);pq=b*4;}}
 // 옆 자락과 이은 방향(천의 결). 쉬는 자세의 결을 지금 자리의 결에 맞춰 뼈를 제 축으로 비튼다. 비틀지 않으면 자락이 뒤집혀 안감이 겉으로 뚫고 나온다.
 function weave(C,k,i,o,rest){const n=C.st.length,z=(k+n-1)%n,L=C.lat[k]&&!torn(C,k,i)?C.st[(k+1)%n]:null,E=C.lat[z]&&!torn(C,z,i)?C.st[z]:null,A=L||C.st[k],B=E||C.st[k],f=rest?'m0':'f',a=i*3;for(let j=0;j<3;j++)o[j]=(A[f][a+j]+A[f][a+3+j]-B[f][a+j]-B[f][a+3+j])*.5;}
 const wv=new Float64Array(9);
 function twistTo(C,k,i,b,dx,dy,dz,inv,dt){weave(C,k,i,wv,false);inv(wv[0],wv[1],wv[2]);const ux=tv[0],uy=tv[1],uz=tv[2],un=hypot(ux,uy,uz)||1e-6;weave(C,k,i,wv,true);const rn=hypot(wv[0],wv[1],wv[2])||1e-6;if(un<1e-4||rn<1e-4)return;/* 이웃이 없는 자락(앞치마)은 결이 없다: 셈의 나머지만 남아 제멋대로 비틀린다 */rot(tv,3,GQ,b*4,wv,0);
  const p=tv[3]*dx+tv[4]*dy+tv[5]*dz,q=ux*dx+uy*dy+uz*dz,ax=tv[3]-dx*p,ay=tv[4]-dy*p,az=tv[5]-dz*p,bx=ux-dx*q,by=uy-dy*q,bz=uz-dz*q,g=Math.atan2((ay*bz-az*by)*dx+(az*bx-ax*bz)*dy+(ax*by-ay*bx)*dz,ax*bx+ay*by+az*bz),
   w=sstep(.10,.40,hypot(ax,ay,az)/rn)*sstep(.10,.40,hypot(bx,by,bz)/un)*(1-sstep(140,178,abs(g)/DEG)),T=C.st[k].tw,k1=dt>0?1-exp(-dt/.045):0,t=T[i]=C.snap?g*w:T[i]+clamp((g*w-T[i])*k1,-14*dt,14*dt);if(abs(t)<1e-5)return;axq(tq,8,dx,dy,dz,t);qmul(tq,12,tq,8,GQ,b*4);for(let j=0;j<4;j++)GQ[b*4+j]=tq[12+j];}
 // 맨 앞 두 갈래가 보는 쪽에 날로 서면 천이 아니라 칼집처럼 보인다(show 를 적은 영웅만): 서 있는 동안 제 길이를 축으로 돌아 적어도 그 각만큼 면을 보인다. 이미 면이 보이거나 등 뒤에서 보면 0. 달리거나 쓰러지면 쓰지 않고, 보는 쪽을 모르면(I.view 없음) 돌리지 않는다
 const SHOW=((opt.coat||{}).show||0)*DEG,OPEN=5*DEG;let eye=null;
 function makeShow(t){const q=cloth.st[t===cloth.st[0]?1:cloth.st.length-2],e=t.m0.length-3,x=t.m0[e]-q.m0[e],z=t.m0[e+2]-q.m0[e+2],w=EDGE[t.b[t.b.length-1]]?.w,n=t.b.length;return t.show={w/* 모델에서 잰 자락의 넓은 쪽 */,out:x*t.n[2]-z*t.n[0]<0?-1:1/* 이 부호로 돌면 앞 모서리가 몸 바깥으로 열린다 */,side:0,met:false,a:new Float64Array(n),r:new Float64Array(n),h:new Float64Array(n)/* 가라앉았을 때 자락의 넓은 쪽(몸에서 본 방위각) */,g:new Float64Array(n),d:new Float64Array(n*3)};}
 function showFace(t,inv,dt){const F=t.show||makeShow(t),n=t.b.length,p=t.f;if(!F.w)return;inv(eye?eye[0]:0,eye?eye[1]:0,eye?eye[2]:0);const ex=tv[0],ey=tv[1],ez=tv[2],g=eye&&!down()?sstep(-.45,-.20,ez/(hypot(ex,ez)||1))*(1-sstep(.8,3,R.speed)):0;const learn=eye&&!down()&&R.speed<.8;let on=g>0;for(let i=1;i<n;i++)on||=F.a[i]!==0;if(!on&&!learn)return;
  for(let i=1;i<n;i++){const a=i*3,b=t.b[i]*4,d=F.d;inv(p[a+3]-p[a],p[a+4]-p[a+1],p[a+5]-p[a+2]);const l=hypot(tv[0],tv[1],tv[2])||1,dx=d[a]=tv[0]/l,dy=d[a+1]=tv[1]/l,dz=d[a+2]=tv[2]/l;rot(tv,3,GQ,b,F.w,0);const nx=dy*tv[5]-dz*tv[4],ny=dz*tv[3]-dx*tv[5],nz=dx*tv[4]-dy*tv[3],q=ex*dx+ey*dy+ez*dz,x=ex-dx*q,y=ey-dy*q,z=ez-dz*q;
   /* r = 날로 선 자리에서 면이 돈 각(-90~90도) */let r=Math.atan2(nx*x+ny*y+nz*z,(dy*nz-dz*ny)*x+(dz*nx-dx*nz)*y+(dx*ny-dy*nx)*z);if(abs(r)>PI/2)r-=Math.sign(r)*PI;F.r[i]=r;if(learn){let q=Math.atan2(tv[3],tv[5])-F.h[i];q-=PI*Math.round(q/PI);F.h[i]+=F.met&&!cloth.snap?clamp(q,-.3*dt,.3*dt):q;}F.g[i]=g*(i===1?.6:1)*sstep(.75,.95,-dy)*sstep(.25,.5,hypot(x,y,z));}
  F.met||=learn;if(!on)return;
  /* 어느 쪽으로 열까: 안쪽(다리 쪽)으로는 5도까지만, 바깥으로는 넉넉히 돌린다고 치고 두 결과의 보이는 폭을 견준다. 손대지 않아도 거의 넉넉하면 그대로 두고, 바깥이 뚜렷이 나을 때만 넘긴다(절반쯤 보이던 자락을 넘기면 날이 선 채로 멈춘다).
     지금 흔들리는 각이 아니라 가라앉았을 때의 각으로 정한다: 몸이 돌면 어느 쪽이 될지 그 순간에 알 수 있어, 천이 흔들리다 날을 세우고 지나가는 일이 돈 뒤 한 번으로 끝난다 */
  let In=0,Out=0,G=0;const full=Math.sin(SHOW),az=Math.atan2(ex,ez);for(let i=1;i<n;i++){let x=az-F.h[i];x=-F.out*(x-PI*Math.round(x/PI));const w=F.g[i],see=v=>w*min(1,Math.sin(v)/full);G+=w;In+=see(max(x,min(SHOW,x+OPEN)));Out+=see(max(-x,min(SHOW,.95-x)));}
  if(In>.95*G)F.side=-F.out;else if(!F.side||Out>In+.12*G)F.side=F.out;
  for(let i=1;i<n;i++){const want=F.g[i]*F.side*clamp(SHOW-F.side*F.r[i],0,F.side===F.out?.95:OPEN);F.a[i]=cloth.snap?want:F.a[i]+clamp((want-F.a[i])*(dt>0?1-exp(-dt/.09):0),-7*dt,7*dt);if(abs(F.a[i])<1e-5)F.a[i]=0;}
  for(let i=1;i<n;i++){const a=i*3,b=t.b[i]*4;axq(tq,8,F.d[a],F.d[a+1],F.d[a+2],F.a[i]);qmul(tq,12,tq,8,GQ,b);for(let j=0;j<4;j++)GQ[b+j]=tq[12+j];qcmul(LQ,b,GQ,t.b[i-1]*4,GQ,b);}}
 // 누운 몸: 자락과 사슬의 맨 끝 마디에 매인 천은 뼈에서 옆으로도 한 뼘 나와 있다(모델에서 잰 모서리 = 동작 파일의 rig.edge, mm). 모서리가 땅에 잠기면 마디를 머리에서 들어 땅에 눕힌다
 const down=()=>S.kind==='dead'||S.kind==='rise';
 const EDGE=[];for(const n in m.rig.edge||{})if(ix[n]!==undefined){/* e 모서리들, d 뻗은 쪽, w 넓은 쪽(천 조각만: 등불·약병·머리채처럼 둥근 것은 없음) */const e=Float64Array.from(m.rig.edge[n],v=>v/1000),d=[0,0,0],k=e.length/3;for(let i=0;i<e.length;i++)d[i%3]+=e[i]/k;const l=hypot(...d)||1,D=d.map(v=>v/l),a=abs(D[0])<.7?[1,0,0]:[0,0,1],c=a[0]*D[0]+a[2]*D[2],U=a.map((v,j)=>v-D[j]*c),ul=hypot(...U),u=U.map(v=>v/ul),v=[D[1]*u[2]-D[2]*u[1],D[2]*u[0]-D[0]*u[2],D[0]*u[1]-D[1]*u[0]];let xx=0,xy=0,yy=0;for(let i=0;i<e.length;i+=3){let x=0,y=0;for(let j=0;j<3;j++){x+=(e[i+j]-d[j])*u[j];y+=(e[i+j]-d[j])*v[j];}xx+=x*x;xy+=x*y;yy+=y*y;}
  const t=.5*Math.atan2(2*xy,xx-yy),r=hypot((xx-yy)/2,xy),o=(xx+yy)/2;EDGE[ix[n]]={e,d:Float64Array.from(D),w:/^Skirt_/.test(n)&&o+r>2.2*(o-r)?Float64Array.from(u,(x,j)=>x*cos(t)+v[j]*sin(t)):null};}
 const spin=(b,x,y,z,a)=>{axq(tq,8,x,y,z,a);qmul(tq,12,tq,8,GQ,b);for(let j=0;j<4;j++)GQ[b+j]=tq[12+j];};
 function layFlat(b,y,dt=0/* 머리채: 든 각을 몇 장면에 나눠 놓는다. 일어서며 땅에서 떨어지는 순간 끝이 툭 떨어지지 않는다 */){const E=EDGE[b],lo=.004-y;if(!E)return;b*=4;const e=E.e;let dip=0;for(let i=0;i<e.length;i+=3){rot(tv,9,GQ,b,e,i);dip=max(dip,lo-tv[10]);}if(dip<=0&&!(dt&&E.a>1e-3))return;rot(tv,0,GQ,b,E.d,0);
  /* 천 조각은 제 축으로 돌려 넓은 쪽을 눕히고, 그래도 잠기는 만큼만 끝을 든다. 둘 다 이어지는 값이라 모서리를 번갈아 고르며 떨지 않는다 */
  if(E.w){rot(tv,3,GQ,b,E.w,0);const c=tv[2]*tv[3]-tv[0]*tv[5],k=min(1,dip/.02)*sstep(.3,.7,hypot(tv[0],tv[2]));if(k>0&&abs(tv[4])>1e-4)spin(b,tv[0],tv[1],tv[2],-Math.atan(tv[4]/(abs(c)>1e-4?c:c<0?-1e-4:1e-4))*k);rot(tv,0,GQ,b,E.d,0);}
  const h=hypot(tv[0],tv[2]);if(h<1e-3)return;const x=tv[0]/h,z=tv[2]/h;let a=0;for(let i=0;i<e.length;i+=3){rot(tv,9,GQ,b,e,i);const f=tv[9]*x+tv[11]*z,l=hypot(f,tv[10]);if(f>.015)a=max(a,Math.asin(clamp(lo/l,-1,1))-Math.asin(clamp(tv[10]/l,-1,1)));}if(dt)a=E.a=(E.a||0)+clamp(a-(E.a||0),-8*dt,25*dt);if(a>0)spin(b,-z,0,x,a);}
 function clothPose(dt){const C=cloth;if(!C||C.first)return;const lie=down();const c=cos(R.yaw),s=sin(R.yaw),inv=(x,y,z)=>{tv[0]=c*x-s*z;tv[1]=y;tv[2]=s*x+c*z;};
  // 보이는 자락은 계산한 자락을 0.02초 늦게 따라간다: 다리에 채인 끝이 한 장면 만에 튀지 않는다
  const k2=C.snap?1:dt>0?1-exp(-dt/((opt.coat||{}).ease??.02)):0;for(const t of C.st){const p=t.p,f=t.f,e=t.e;for(let j=0;j<3;j++)f[j]=p[j];for(let i=3;i<p.length;i+=3){let n=0;for(let j=0;j<3;j++){const g=p[i+j]-p[i+j-3];e[i+j]+=(g-e[i+j])*k2;n+=e[i+j]*e[i+j];}n=t.len[i/3-1]/(sqrt(n)||1e-6);for(let j=0;j<3;j++)f[i+j]=f[i+j-3]+e[i+j]*n;if(C.hang!==pelvis&&f[i+1]<R.y+.02){/* 늦게 따라가는 동안 긴 망토 끝이 바닥에 잠기지 않게 */const l=t.len[i/3-1],h=clamp(R.y+.02-f[i-2],-l,l),q=hypot(f[i]-f[i-3],f[i+2]-f[i-1])||1e-6,w=sqrt(l*l-h*h)/q;f[i]=f[i-3]+(f[i]-f[i-3])*w;f[i+2]=f[i-1]+(f[i+2]-f[i-1])*w;f[i+1]=f[i-2]+h;}}}
  for(let ti=0;ti<C.st.length;ti++){const t=C.st[ti];let pq=C.hang*4,src=GQ;for(let i=0;i<t.b.length;i++){const a=i*3,p=t.f;inv(p[a+3]-p[a],p[a+4]-p[a+1],p[a+5]-p[a+2]);const n=hypot(tv[0],tv[1],tv[2])||1,dx=tv[0]/n,dy=tv[1]/n,dz=tv[2]/n;rot(tv,3,src,pq,t.r,a);const l=t.len[i];swing(tq,0,tv[3]/l,tv[4]/l,tv[5]/l,dx,dy,dz);const b=t.b[i];qmul(tq,4,tq,0,src,pq);for(let k=0;k<4;k++)GQ[b*4+k]=tq[4+k];if(C.st.length>2)twistTo(C,ti,i,b,dx,dy,dz,inv,dt);if(lie&&i>t.b.length-3)layFlat(b,p[a+1]-R.y);qcmul(LQ,b*4,src,pq,GQ,b*4);src=GQ;pq=b*4;}if(SHOW&&(ti===0||ti===C.st.length-1))showFace(t,inv,dt);}
  if(mane)manePose(k2,inv,dt);C.snap=false;
  for(const w of C.wire){if(!w.root)continue;inv(w.p[0]-w.root[0],w.p[1]-w.root[1],w.p[2]-w.root[2]);const n=hypot(tv[0],tv[1],tv[2])||1,dx=tv[0]/n,dy=tv[1]/n,dz=tv[2]/n,p=par[w.i]*4;rot(tv,3,GQ,p,w.d,0);swing(tq,0,tv[3],tv[4],tv[5],dx,dy,dz);qmul(tq,4,tq,0,GQ,p);if(lie&&EDGE[w.i]){const b=w.i*4;for(let j=0;j<4;j++)GQ[b+j]=tq[4+j];layFlat(w.i,w.root[1]-R.y);for(let j=0;j<4;j++)tq[4+j]=GQ[b+j];}qcmul(LQ,w.i*4,GQ,p,tq,4);}}
 // ── 마무리 뼈: 팔꿈치·무릎 반각, 손가락 ──
 const HALF=[];for(const k of ['L','R'])for(const [h,c] of [['Elbow_','Forearm_'],['Knee_','Shin_']])if(ix[h+k]!==undefined)HALF.push([ix[h+k],need(c+k)]);
 if(ix.Quiver!==undefined)HALF.push([ix.Quiver,need('Thigh_L')]);/* 허벅지에 찬 화살통: 다리가 들리면 반만 따라간다 */
 const FING=[];['L','R'].forEach((k,s)=>{FINGERS.forEach((f,j)=>{if(ix[f+'1_'+k]!==undefined)FING.push([ix[f+'1_'+k],9+s*4,(j-1.5)*3*DEG],[ix[f+'2_'+k],10+s*4,0]);});if(ix['Thumb1_'+k]!==undefined)FING.push([ix['Thumb1_'+k],11+s*4,0],[ix['Thumb2_'+k],12+s*4,0]);});
 function derived(){for(const [h,c] of HALF){qcmul(tq,0,RQ,c*4,LQ,c*4);halfq(tq,4,tq,0);qmul(LQ,h*4,RQ,h*4,tq,4);}for(const [b,v,e] of FING){axq(tq,0,1,0,0,P.v[v]+e);qmul(LQ,b*4,RQ,b*4,tq,0);}}
 // ── 활 ── 시위 가운데(Nock)가 당기는 손을 따라가고, 시위 길이가 그대로이도록 활대 두 마디가 안으로 휜다. 놓으면 한 장면에 튕겨 돌아와 앞으로 조금 넘쳤다 멎는다
 const bow=m.bow&&weapon!==undefined&&ix.Nock!==undefined?makeBow(m.bow):null;
 function makeBow(b){const i=n=>need(n),L=s=>hypot(b.tip[0]-b.nock[0],s*b.tip[1]-b.nock[1],b.tip[2]-b.nock[2]),dir=b.rest.map((v,k)=>v-b.nock[k]),l=hypot(...dir);return{b,up:[i('Limb_U1'),i('Limb_U2'),1,L(1)],dn:[i('Limb_D1'),i('Limb_D2'),-1,L(-1)],nk:i('Nock'),ar:i('Arrow'),dir:dir.map(v=>v/l),held:false,reach:false,nock:b.nock.slice(),draw:0,arrow:0,limb:[0,0],blend:1,t:9,from:[0,0,0],shake:0,first:true};}
 // 활대 하나가 th 만큼 안으로 휘었을 때 끝에서 시위 가운데까지의 거리
 function limbGap(b,s,th,n){const a=s*th*b.split,c1=cos(a),s1=sin(a),c2=cos(s*th),s2=sin(s*th),ex=b.h2[0]-b.h1[0],ey=s*(b.h2[1]-b.h1[1]),fx=b.tip[0]-b.h2[0],fy=s*(b.tip[1]-b.h2[1]);return hypot(b.h1[0]+c1*ex-s1*ey+c2*fx-s2*fy-n[0],s*b.h1[1]+s1*ex+c1*ey+s2*fx+c2*fy-n[1],b.tip[2]-n[2]);}
 const RING=Object.freeze({snap:.014,hz:17,tau:.045,k:.085,max:.045});
 function bowPose(dt){const w=bow,b=w.b,W=weapon*4,h=arm[0].h,grab=weapon!==undefined&&!S.dead&&min(P.v[17],ease(grip))>=.5,n=w.nock;
  /* 손 안의 시위 자리(활 기준) */rot(tv,0,GQ,h*4,b.pinch,0);for(let k=0;k<3;k++)tv[k]+=GP[h*3+k]-GP[weapon*3+k];rotc(tv,3,GQ,W,tv,0);
  if(grab&&!w.reach&&(!NOCK.on||(b.nock[0]-tv[3])*w.dir[0]+(b.nock[1]-tv[4])*w.dir[1]+(b.nock[2]-tv[5])*w.dir[2]>=0/* 첫 화살: 손이 아직 시위 앞에 있으면 쥐지 않는다(앞으로 밀린 시위는 헐거워진다) */)){w.reach=true;w.blend=dt>0&&!w.first?0:1;w.from=n.slice();}else if(!grab&&w.reach){w.reach=w.held=false;w.t=0;w.from=n.slice();w.shake=min(RING.max,RING.k*hypot(n[0]-b.nock[0],n[1]-b.nock[1],n[2]-b.nock[2]));}else if(!w.reach)w.t+=dt;w.first=false;
  /* reach: 손이 와서 시위가 손가락으로 딸려 온다(.04초), held: 손 안에 걸렸다 */
  if(w.reach){w.blend=min(1,w.blend+dt/.04);w.held=w.blend>=1;const e=ease(w.blend);for(let k=0;k<3;k++)n[k]=w.from[k]+(tv[3+k]-w.from[k])*e;}
  else{const u=clamp(w.t/RING.snap,0,1),d=w.t>RING.snap?w.shake*exp(-(w.t-RING.snap)/RING.tau)*cos(2*PI*RING.hz*(w.t-RING.snap)):0;for(let k=0;k<3;k++)n[k]=b.nock[k]+(w.from[k]-b.nock[k])*(1-u*u)+w.dir[k]*d;}
  // 첫 화살을 쥐러 가는 동안 시위가 활 끝 한쪽으로 쏠려 헐거워지면, 팽팽해질 만큼만 뒤로 물린다
  if(NOCK.on&&!w.held){const slack=()=>limbGap(b,1,-.30,n)<w.up[3]||limbGap(b,-1,-.30,n)<w.dn[3];if(slack()){const x=n.slice();let lo=0,hi=.12;for(let i=0;i<12;i++){const q=(lo+hi)/2;for(let k=0;k<3;k++)n[k]=x[k]-w.dir[k]*q;if(slack())lo=q;else hi=q;}for(let k=0;k<3;k++)n[k]=x[k]-w.dir[k]*hi;}}
  // 시위는 늘어나지 않는다: 활대가 다 휘어도 못 닿을 만큼은 당겨지지 않는다
  for(const L of [w.up,w.dn]){let lo=-.30,hi=1.15;for(let i=0;i<22;i++){const q=(lo+hi)/2;if(limbGap(b,L[2],q,n)>L[3])lo=q;else hi=q;}const th=(lo+hi)/2;w.limb[L===w.up?0:1]=th;axq(LQ,L[0]*4,0,0,1,L[2]*th*b.split);axq(LQ,L[1]*4,0,0,1,L[2]*th*(1-b.split));}
  w.draw=(b.nock[0]-n[0])*w.dir[0]+(b.nock[1]-n[1])*w.dir[1]+(b.nock[2]-n[2])*w.dir[2];w.arrow=w.reach&&(S.kind==='attack'||S.kind==='skill'&&S.clip!=='Dash')?1:0;/* 쏠 때만 메긴다: 쉬는 자세의 화살은 아래로 뻗은 칼처럼 읽힌다 */
  for(let k=0;k<3;k++)LT[w.nk*3+k]=LT[w.ar*3+k]=n[k];const ax=b.rest[0]-n[0],ay=b.rest[1]-n[1],az=b.rest[2]-n[2],l=hypot(ax,ay,az)||1;swing(LQ,w.ar*4,w.dir[0],w.dir[1],w.dir[2],ax/l,ay/l,az/l);}
 // ── 첫 화살 ── 쉬거나 달리다가 쏘면 당기는 손이 시위에 없다. 예전에는 손이 곧장 '다 당긴 자리'로 가서, 시위는 가만히 있는데 화살만 나갔다(놓는 순간 손과 시위 사이 58cm).
 // 놓을 때까지 남은 시간을 둘로 나눠, 먼저 가만히 있는 시위로 손을 가져가 쥐고(take) 거기서부터 당긴다. 돌려주는 값 = 손을 그 자리로 데려가는 몫(0 이면 예전 길)
 const NOCK={on:false,t0:0,to:0,take:.22/* 남은 시간의 이만큼에 시위를 쥐고 */,full:.80/* 이때 다 당긴다 */,v:new Float64Array(3),q:new Float64Array(4)};
 function nocking(dt){const n=NOCK,b=bow.b,shot=S.dead?null:S.kind==='attack'?plans.chain[max(0,S.stroke)]:S.kind==='skill'?plans[S.clip]?.[0]:null,to=shot?S.kind==='attack'?S.lead:shot.t:0,held=P.v[17]>=.5;
  if(!held||!(S.t<to)||n.on&&S.t<n.t0){if(n.on&&held&&to)grip=1;n.on=false;return 0;}if(!n.on){if(bow.reach)return 0;/* 이어 쏘기: 손이 벌써 시위에 와 있다 */n.on=true;n.t0=max(0,S.t-dt);}
  const u=clamp((S.t-n.t0)/max(.02,to-n.t0),0,1),a=ease(clamp(u/n.take,0,1)),d=ease(clamp((u-n.take)/(n.full-n.take),0,1));grip=u>=n.take?1:0;
  /* 손이 향하는 쪽도 시위를 쥔 손의 것으로: 달리던 주먹의 방향이 남으면 당기는 손목이 136도 접힌다 */for(let k=0;k<4;k++){n.q[k]=P.q[QL+k];P.q[QL+k]=shot.g[k];}
  /* 팔꿈치는 시위를 쥔 손의 뒤로: 달리던 팔에서 곧장 풀면 팔꿈치가 얼굴 앞을 건너온다 */OA.back=shot.e;OA.pull=ease(clamp(u/.12,0,1));
 
  rot(tv,0,P.q,QL,b.pinch,0);for(let k=0;k<3;k++){n.v[k]=P.v[6+k];const at=b.nock[k]-tv[k];P.v[6+k]=at+(shot.v[k]-at)*d;}return max(a,1e-3);}
 // ── 활 면을 보는 쪽으로 ── 활은 납작해서 옆날로 서면 막대로 보인다. 화살 줄을 축으로 활과 두 손을 함께 기울여(실제로도 활은 눕혀 쏜다) 활 면이 충분히 보일 만큼만 돌린다.
 // 얼마나 돌릴지는 곧 놓을 순간의 자세를 미리 보고 정한다: 당기는 내내 한쪽으로만 기울고, 도중에 반대로 뒤집히지 않는다. I.view = 보는 쪽(세계 기준 단위벡터), 모르면 기울이지 않는다
 const TILT=Object.freeze({aim:76*DEG,rest:60*DEG,twist:48*DEG/* 쏘지 않을 때 손안에서 줌통을 돌리는 한도 */,see:.95,top:.84,shot:.72/* 쏠 때는 이만큼 보이면 더 눕히지 않는다: 활이 서 있어야 몸과 떨어져 활로 읽힌다 */,w:31,rate:16,keep:.12}),rv=new Float64Array(24),rq=new Float64Array(24),plans=bow?planShots():null;
 // 활이 놓인 자세 하나: 화살 줄 D, 활 면의 수직 N(D 에 맞춰 세움), D×N, 두 활 끝이 기울 때의 높이 셋씩
 function lay(o,y,q,W,at){const b=bow.b,x=b.rest[0]-at[0],z=b.rest[2]-at[2],yy=b.rest[1]-at[1],l=hypot(x,yy,z)||1;rot(o,0,q,W,[x/l,yy/l,z/l],0);rot(o,3,q,W,[0,0,1],0);const d=o[0]*o[3]+o[1]*o[4]+o[2]*o[5];for(let i=0;i<3;i++)o[3+i]-=d*o[i];const n=hypot(o[3],o[4],o[5])||1;for(let i=0;i<3;i++)o[3+i]/=n;
  o[6]=o[1]*o[5]-o[2]*o[4];o[7]=o[2]*o[3]-o[0]*o[5];o[8]=o[0]*o[4]-o[1]*o[3];for(const [k,e] of [[9,1],[12,-1]]){rot(rv,12,q,W,[b.tip[0]-b.rest[0],e*b.tip[1]-b.rest[1],b.tip[2]-b.rest[2]],0);const g=o[0]*rv[12]+o[1]*rv[13]+o[2]*rv[14];o[k]=rv[13]-g*o[1];o[k+1]=o[2]*rv[12]-o[0]*rv[14];o[k+2]=y+g*o[1];}return o;}
 function planShots(){const tail=new Float64Array(3),o={q:new Float64Array(NQ*4),v:new Float64Array(NV),c:[0,0]},Q=new Float64Array(N*4),X=new Float64Array(N*3),L0=LQ.slice(),T0=LT.slice(),out={},pose=(n,t)=>{sample(n,t,o);for(let j=0;j<NM;j++)for(let k=0;k<4;k++)LQ[MB[j]*4+k]=o.q[j*4+k];for(let k=0;k<3;k++){LT[pelvis*3+k]=o.v[k];LT[weapon*3+k]=o.v[3+k];}for(let k=0;k<4;k++)LQ[weapon*4+k]=o.q[QW+k];fk(Q,X);for(let k=0;k<3;k++)tv[k]=X[OA.f*3+k]-X[OA.h*3+k];rotc(tail,0,Q,OA.h*4,tv,0);rot(rv,9,Q,weapon*4,bow.b.rest,0);return lay(new Float64Array(15),X[weapon*3+1]+rv[10],Q,weapon*4,bow.b.nock);};
  out.chain=[...Array(m.strokes).keys()].map(k=>({t:m.hit,p:pose('chain',k*m.stroke+m.hit-.01),v:o.v.slice(6,9)/* 다 당긴 손 자리(활 기준) */,g:o.q.slice(QL,QL+4),e:tail.slice()/* 그 손의 방향, 손에서 본 팔꿈치 자리 */}));
  for(const n of ['Q','W','E','R']){const c=m.clips[n];if(!c)continue;const L=[];let was=false;for(let t=0;t<c.T;t+=1/60){sample(n,t,o);const g=o.v[17]>.5;if(was&&!g)L.push(t);was=g;}out[n]=L.map(t=>({t,p:pose(n,t-.02),v:o.v.slice(6,9),g:o.q.slice(QL,QL+4),e:tail.slice()}));}
  LQ.set(L0);LT.set(T0);return out;}
 function bowRoll(dt,V){const w=bow,b=w.b,A=arm[1],W=weapon*4,h=A.h*3;w.roll??=0;w.rv??=0;
  const k=V?hypot(V[0],V[1],V[2]):0,act=S.kind==='attack'||S.kind==='rec'||S.kind==='skill'&&S.clip!=='Dash',lim=S.dead||!(k>.5&&k<2)?0:act?TILT.aim:TILT.rest;let goal=0;
  /* 축 = 지금 화살이 놓인 줄(시위를 당길수록 손 쪽으로 곧아진다). 놓는 순간 축이 튀지 않게 조금 늦게 따라간다 */if(w.first||!w.at)w.at=w.nock.slice();else for(let i=0;i<3;i++)w.at[i]+=(w.nock[i]-w.at[i])*(1-exp(-dt*22));
  rot(rv,9,GQ,W,b.rest,0);for(let i=0;i<3;i++)rv[9+i]+=GP[weapon*3+i];/* 축이 지나는 점: 화살 받침 */const now=lay(w.now||=new Float64Array(15),rv[10],GQ,W,w.at);rot(rv,9,GQ,W,b.rest,0);for(let i=0;i<3;i++){rv[9+i]+=GP[weapon*3+i];rv[i]=now[i];}
  if(lim>0){const c=cos(R.yaw),s=sin(R.yaw),x=(c*V[0]-s*V[2])/k,y=V[1]/k,z=(s*V[0]+c*V[2])/k,next=S.kind==='attack'?(S.t<S.lead+TILT.keep?plans.chain[max(0,S.stroke)]:S.t>S.cd-.07?plans.chain[(max(0,S.stroke)+1)%m.strokes]/* 다음 화살을 미리 본다 */:null):S.kind==='skill'?(plans[S.clip]||[]).find(q=>S.t<q.t+TILT.keep):null,o=next?next.p:now,n=o[3]*x+o[4]*y+o[5]*z,q=o[6]*x+o[7]*y+o[8]*z,T=max(.05,min(TILT.see*hypot(n,q),act&&hypot(n,q)>.9?TILT.shot:TILT.top));
   let best=1e9;for(let i=-17;i<=17;i++){const a=i/17*lim,ca=cos(a),sa=sin(a),miss=max(0,T-abs(n*ca+q*sa))/T;let e=5*miss*miss+.14*(a/TILT.aim)*(a/TILT.aim)+.08*(a-w.roll)*(a-w.roll);/* 기울여도 활 끝이 바닥에 닿지 않게 */for(const f of [9,12]){const low=max(0,.05-(o[f]*ca+o[f+1]*sa+o[f+2]));e+=60*low*low;}if(e<best){best=e;goal=a;}}}
  if(w.first){w.roll=goal;w.rv=0;}
  if(dt>0){const m=Math.ceil(dt*240),e=dt/m;for(let i=0;i<m;i++){w.rv=clamp(w.rv+((goal-w.roll)*TILT.w*TILT.w-2*TILT.w*w.rv)*e,-TILT.rate,TILT.rate);w.roll+=w.rv*e;}}
  if(goal===0&&abs(w.roll)<1e-4){w.roll=w.rv=0;}
  /* 화살을 메기지 않았을 때는 화살 줄이 카메라를 보고 있으면 아무리 기울여도 활이 막대로 보인다 → 줌통을 손안에서 조금 돌려 활 면을 보여 준다. 쏘기 시작하면 바로 되돌린다 */
  w.tw??=0;w.tv??=0;let turn=0;if(lim>0&&!act&&!w.arrow){const c=cos(R.yaw),s=sin(R.yaw),x=c*V[0]-s*V[2],y=V[1],z=s*V[0]+c*V[2];axq(rq,0,rv[0],rv[1],rv[2],w.roll);qmul(rq,4,rq,0,GQ,W);rot(rv,12,rq,4,[0,0,1],0);rot(rv,15,rq,4,[1,0,0],0);const n=(rv[12]*x+rv[13]*y+rv[14]*z)/k,q=(rv[15]*x+rv[16]*y+rv[17]*z)/k,T=max(.05,min(.95*hypot(n,q),TILT.top));let best=1e9;for(let i=-12;i<=12;i++){const a=i/12*TILT.twist,miss=max(0,T-abs(n*cos(a)+q*sin(a)))/T,e=5*miss*miss+.25*(a/TILT.twist)*(a/TILT.twist)+.08*(a-w.tw)*(a-w.tw);if(e<best){best=e;turn=a;}}}
  if(w.first){w.tw=turn;w.tv=0;}else if(dt>0){const m=Math.ceil(dt*240),e=dt/m,W0=act?64:14;for(let i=0;i<m;i++){w.tv=clamp(w.tv+((turn-w.tw)*W0*W0-2*W0*w.tv)*e,-TILT.rate,TILT.rate);w.tw+=w.tv*e;}}
  if(turn===0&&abs(w.tw)<1e-4)w.tw=w.tv=0;if(w.tw!==0){axq(rq,0,0,1,0,w.tw);qmul(rq,4,LQ,W,rq,0);for(let i=0;i<4;i++)LQ[W+i]=rq[4+i];if(w.roll===0){fkFrom(A.list);return;}}
  if(w.roll===0)return;
  // 화살 줄을 축으로 손목 자리를 돌리고, 어깨에서 팔을 그만큼 옮기고, 비틀림은 아래팔과 손목이 반씩 나눈다
  axq(rq,0,rv[0],rv[1],rv[2],w.roll);for(let i=0;i<3;i++)rv[15+i]=GP[h+i]-rv[9+i];rot(rv,18,rq,0,rv,15);const s=A.a*3,f=A.f*3;let ax=GP[h]-GP[s],ay=GP[h+1]-GP[s+1],az=GP[h+2]-GP[s+2],bx=rv[18]+rv[9]-GP[s],by=rv[19]+rv[10]-GP[s+1],bz=rv[20]+rv[11]-GP[s+2];const la=hypot(ax,ay,az)||1,lb=hypot(bx,by,bz)||1;
  swing(rq,4,ax/la,ay/la,az/la,bx/lb,by/lb,bz/lb);for(let i=0;i<3;i++)rv[15+i]=(GP[h+i]-GP[f+i])/A.l2;rot(rv,21,rq,4,rv,15);
  qmul(rq,8,rq,4,GQ,A.a*4);qmul(rq,12,rq,4,GQ,A.f*4);axq(rq,16,rv[21],rv[22],rv[23],w.roll*.5*(rv[21]*rv[0]+rv[22]*rv[1]+rv[23]*rv[2]));qmul(rq,20,rq,16,rq,12);qmul(rq,16,rq,0,GQ,A.h*4);
  qcmul(LQ,A.a*4,GQ,par[A.a]*4,rq,8);qcmul(LQ,A.f*4,rq,8,rq,20);qcmul(LQ,A.h*4,rq,20,rq,16);fkFrom(A.list);}
 // ── 다음 동작 고르기 ──
 // ── 몸째 도는 동작 ── 골반이 한쪽으로 쉬지 않고 크게 도는 구간을 구운 동작에서 찾는다(기술은 통째로, 연속 베기는 획마다). 허리는 그만큼 비틀리지 않으므로 하체를 달리기로 갈아 끼우면 상체가 돌다 말고 되돌아온다.
 //  dir = 도는 쪽, sum = 돈 각, a~b = 앞을 30도 지나서(때린 바로 뒤) 240도까지 가는 동안(되돌아가는 길이 부자연스러운 때), strike = 때리는 순간이 도는 도중에 있다
 const SPIN=1050*DEG;/* 도는 획을 걸으며 그을 때 도는 빠르기(초당). 더 느리면 한 발이 땅을 딛고 버틸 수 있는 것보다 몸이 멀리 가고, 더 빠르면 다리가 한 장면에 너무 많이 돈다 */function turnIn(n,from,to){const o=newPose(),Y=[],H=1/120;let p=0;for(let t=from;t<to;t+=H){sample(n,min(t,m.clips[n].T-1e-6),o);rot(tv,0,o.q,mPel*4,[0,0,1],0);const y=Math.atan2(tv[0],tv[2]);p=Y.length?p+wrap(y-p):y;Y.push(p);}
  let best=null;for(const dir of [1,-1])for(let i=0,k=1;k<=Y.length;k++)if(k===Y.length||dir*(Y[k]-Y[k-1])<4*H){const sum=dir*(Y[k-1]-Y[i]);if(!best||sum>best.sum)best={dir,sum,i,k};i=k;}
  if(!best||best.sum<240*DEG)return null;const {dir,sum,i,k}=best,y0=dir*wrap(Y[i]),at=g=>{for(let j=i;j<k;j++)if(y0+dir*(Y[j]-Y[i])>=g)return(j-i)*H+i*H;return k*H;};const a=at(30*DEG),b=at(240*DEG),strike=n==='chain'&&a<m.hit+.03,pre=strike?dir*(Y[min(Y.length-1,Math.round(m.hit/H))]-Y[0]):0;return{dir,sum,a,b:strike?max(b,m.hit):b/* 돌아 나오며 때리는 획(EGO 3번째)은 240도를 지난 다음 닿는다: 닿을 때까지 몸째 돈다 */,strike,lead:max(.10,pre/(SPIN*1.2))/* 걸으며 시작하면 이만큼 뒤에 닿는다: 닿기 전에 많이 도는 획은 다리가 따라올 만큼 늦춘다 */,wound:strike&&abs(y0)>60*DEG/* 앞 획이 몸을 감아 둔 데서 시작한다: 앞을 보고 달리던 몸은 거기로 가려고 한 바퀴를 더 돌아야 하므로, 달리는 중에는 상체만 벤다 */,rate:clamp(SPIN/(210*DEG/(b-a)),.5,1.4)};}
 const TURN={chain:[...Array(m.strokes||0).keys()].map(k=>turnIn('chain',k*m.stroke,(k+1)*m.stroke))};for(const n of ['Q','W','E','R'])TURN[n]=m.clips[n]?turnIn(n,0,m.clips[n].T):null;
 // full = 온몸으로 하는 동안(초). R1818: 걸으면 그 안이라도 다리는 바로 달리고 상체만 기술을 잇는다. 몸째 날아가는 회피(Dash)와 몸째 도는 기술(슬레이어 Q·R)만 그동안 온몸이다
 const SNAP=opt.snap||null,WAIST=SNAP?.92:.72/* 달리는 다리 위에서 상체가 제 방향을 지키는 몫. 총은 골반이 도는 만큼 총구가 따라 돌면 안 된다 */;let snap=false;
 /* 총은 누른 장면에 벌써 쏠 자세여야 한다 → 멀리 있는 자세로 한 장면에 뛰지 않게, 게임이 센 발(k)에서는 '한 발'인지 '두 발(메아리)'인지만 따르고
    그 가운데 지금 골반 자리에서 가장 가까운 자세로 시작하는 획을 고른다. 이어 쏘면 늘 다음 획이다. 되풀이 밖의 획(strokes 뒤)은 쉬다가 첫 발이 두 발째일 때 쓴다 */
 const EVERY=SNAP?Math.round(m.clips.chain.T/m.stroke):m.strokes,opens=SNAP?[...Array(EVERY)].map((_,s)=>{const o=sample('chain',s*m.stroke+m.hit,newPose());return[o.v[0],o.v[1],o.v[2]];}):null,after=()=>S.stroke<0?-1:S.stroke>=m.strokes?0:(S.stroke+1)%m.strokes;
 function pick(k){const e=!!m.echo?.[k%m.strokes],nx=S.kind==='attack'?after():-1;if(nx>=0&&!!m.echo?.[nx]===e)return nx;let b=0,d=1e9;for(let s=0;s<EVERY;s++){if(!!m.echo?.[s]!==e)continue;const q=hypot(GP[pelvis*3]-opens[s][0],GP[pelvis*3+1]-opens[s][1],GP[pelvis*3+2]-opens[s][2]);if(q<d-1e-4){d=q;b=s;}}return b;}
 const SK=Object.assign({Q:{full:.335,until:.46},W:{full:0,until:.44},E:{full:.30,until:.34},R:{full:0,until:.80},Dash:{full:.17,until:.20,body:true}},m.skills||{}/* 동작 파일이 스스로 정한 때 */,opt.skills||{}),whole=n=>SK[n]?.body||m.skills?.[n]||TURN[n]?SK[n].full:0;
 // 공격·기술·돌기에서 달리기로 넘어갈 때 달리기의 어느 걸음부터 이을지 고른다. 늘 첫걸음부터 시작하면 딛고 있던 발까지 들어 두 발이 다 뜬 채 미끄러지는 틈이 생긴다.
 // 걸음마다 그 걸음부터 이으면 두 발이 실제로 언제 딛고 떼는지 footwork 의 딛기 규칙대로 짧게 미리 걸어 보고(rehearse), 두 발이 함께 미끄러지는 시간이 보통 달리기의 뜬 시간을 넘지 않으면서 지금 두 발 자리와 가장 비슷한 걸음을 쓴다
 const FLY=.165,AIR=8,SKIM=2,HIP=2*Math.LN2/.08;let step0=null;function strides(){const T=m.clips.run.T;if(!step0){const n=48,L=[],q=LQ.slice(),t=LT.slice(),Q=new Float64Array(N*4),X=new Float64Array(N*3);for(let i=0;i<n;i++){const o=newPose();sample('run',i/n*T,o);for(let j=0;j<NM;j++)for(let k=0;k<4;k++)LQ[MB[j]*4+k]=o.q[j*4+k];for(let k=0;k<3;k++)LT[pelvis*3+k]=o.v[k];fk(Q,X);o.toe=feet.map(f=>{rot(tv,0,Q,f.i*4,f.ball,0);const y=o.v[21+f.n*4],c=cos(y),s=sin(y);return[c*tv[0]-s*tv[2],tv[1],s*tv[0]+c*tv[2]];});/* 발목 → 앞꿈치(발끝이 앞을 볼 때) */o.hip=feet.map(f=>Array.from(X.subarray(f.thigh*3,f.thigh*3+3)));o.wait=[0,0];rot(tv,0,Q,pelvis*4,[0,0,1],0);o.py=Math.atan2(tv[0],tv[2]);/* 골반이 보는 쪽 */L.push(o);}LQ.set(q);LT.set(t);
   for(const k of [0,1])for(let i=0;i<n;i++){let j=0;while(j<n&&L[(i+j)%n].c[k]!==1)j++;L[i].wait[k]=j/n*T;/* 그 발이 다시 닿을 때까지(초) */}for(const f of feet)f.gap=min(...L.map(o=>o.hip[f.n][1]+o.toe[f.n][1]-o.v[19+f.n*4]));step0=L;}return step0;}
 const re=feet.map(()=>({w:new Float64Array(3),u:new Float64Array(3)/* 앞꿈치의 자리·빠르기(세계) */,o:new Float64Array(3),v:new Float64Array(3)/* 디딜 자리와의 차이(모델) */,q:new Float64Array(3)/* 발목 → 앞꿈치 */,d:new Float64Array(3)/* 지금 발 모양과 달리는 발 모양의 차이 */,h:new Float64Array(3),dh:new Float64Array(3)/* 엉덩이와 그 차이 */,x:0,z:0/* 발목 */,y:0,oy:0/* 발끝이 보는 쪽 */,on:false,skip:false,k:26,e:0})),du=[0,0,0],out={worst:0,sum:0,skim:0};
 /* 달리며 베거나 막는 동안에는 윗몸 동작이 골반을 5cm 까지 낮춘다(poseAt). 그만큼 다리가 더 닿는다 → 앞으로 낮아질 높이를 미리 읽어 둔다 */
 const U3=newPose(),sink=[],sunk=(j,P)=>j<sink.length?clamp(sink[j][0]-P.v[1],-.05,0)*sink[j][1]:0;
 function readSink(dt){sink.length=0;if(!S.layered)return;const end=S.kind==='attack'?S.lead+.24-S.t:S.kind==='skill'?(SK[S.clip]?.until??m.clips[S.clip].T)-S.t:1;S.layered=false;for(let t=0;t<.42;t+=dt){const u=max(0,t-end);if(!u)poseAt(U3,t);sink.push([U3.v[1]+.03,exp(-HIP*u)*(1+HIP*u)]);}S.layered=true;}
 function rehearse(i,dt){dt=max(dt,1/240);/* 처음 나타난 장면은 흐른 시간이 0 이다. 그대로 두면 아래 걸음이 나아가지 않아 끝나지 않는다 */const L=strides(),n=L.length,rate=S.runRate/m.clips.run.T*n,fast=R.inst*dt,turn=wrap(Math.atan2(R.ix,R.iz)-R.yaw),eo=exp(-18*dt),w=R.turn,ew=exp(-w*dt),sz=min(1,S.stride),sy=.45+.55*sz;let bx=R.x,bz=R.z,left=turn,lv=-R.yv,air=R.air,py=TW.y;out.worst=out.sum=out.skim=0;
  /* 골반과 발 모양은 지금 보이는 데서 달리는 자세로 천천히 넘어간다(takeOffset·decay 와 같은 셈). 다리가 닿는 거리는 그 엉덩이에서 잰다 */
  const A=L[i],A1=L[(i+1)%n],f0=clamp((.08-lastDt)/.045,0,1)/max(lastDt,1/240),adv=min(min(dt,.025)*f0,2),dy=wrap(TW.y+TW.d*adv-A.py),dyv=clamp(TW.d*f0-wrap(A1.py-A.py)*rate,-14,14);
  {const c=cos(R.yaw),s=sin(R.yaw),k=hypot(R.kx,R.kz)>.78?(opt.carry??.55)/.65:0;for(let q=0;q<3;q++)du[q]=clamp((D.v[q]-D1.v[q])*f0-(A1.v[q]-A.v[q])*rate,-2.5,2.5);du[0]+=(c*R.kx-s*R.kz)*k;du[2]+=(s*R.kx+c*R.kz)*k;}
  for(const f of feet){const a=re[f.n],c=cos(f.oyaw),s=sin(f.oyaw),A0=A.toe[f.n];a.w.set(f.W);a.u.set(f.wv);a.on=f.mode==='down';a.skip=false;a.x=f.ank[0];a.z=f.ank[2];a.y=f.yaw;a.oy=f.oy;footRot(f);a.d[0]=c*tv[0]-s*tv[2]-A0[0];a.d[1]=tv[1]-A0[1];a.d[2]=s*tv[0]+c*tv[2]-A0[2];for(let q=0;q<3;q++)a.dh[q]=GP[f.thigh*3+q]+(D.v[q]-D1.v[q])*adv-A.hip[f.n][q];a.dh[1]-=sunk(0,A);}
  for(let j=0,t=0;t<.42;j++,t+=dt){const g=Math.round(i+t*rate)%n,P=L[g],B=L[(g+n-1)%n],F=L[(g+1)%n],yaw=R.yaw+turn-left,c=cos(yaw),s=sin(yaw),e1=exp(-HIP*t),e0=e1*(1+HIP*t);let slide=1,wd=0;
   if(S.act>t){/* 베고 난 골반이 돌아오면 뜬 발도 거기 매달려 돈다 */const y=P.py+e0*dy+e1*dyv*t;wd=wrap(y-py);py=y;}
   for(const f of feet){const a=re[f.n],k=18+f.n*4,want=P.c[f.n]===1,x=P.v[k],h=P.v[k+1]*sy,z=.03+(P.v[k+2]-.03)*sz,ty=P.v[k+3],o=a.o,v=a.v,u=a.u,w=a.w,len=f.l1+f.l2;let now=false;
    const px=w[0],py=w[1],pz=w[2],to=(X,Z)=>{tv[0]=c*(X-bx)-s*(Z-bz);tv[2]=s*(X-bx)+c*(Z-bz);},toe=y=>{const c=cos(y),s=sin(y),b=P.toe[f.n],X=b[0]+e0*a.d[0],Z=b[2]+e0*a.d[2];a.q[0]=c*X+s*Z;a.q[1]=b[1]+e0*a.d[1];a.q[2]=c*Z-s*X;},reach=(X,Y,Z)=>hypot(X-a.q[0]-a.h[0],Y-a.q[1]-a.h[1],Z-a.q[2]-a.h[2]);
    const lift=up=>{/* start('air') */if(u[0]||u[2]){if(!j){u[0]-=R.kx;u[2]-=R.kz;}const p=u[0]-R.ix,r=u[2]-R.iz,q=14/max(14,hypot(p,u[1],r));u[0]=R.ix+p*q;u[1]*=q;u[2]=R.iz+r*q;}to(w[0]+u[0]*dt,w[2]+u[2]*dt);o[0]=tv[0]-x;o[1]=w[1]+u[1]*dt-R.y-h;o[2]=tv[2]-z;{const p=u[0]-R.ix,r=u[2]-R.iz;v[0]=c*p-s*r-(F.v[k]-B.v[k])*rate/2;v[1]=u[1]-(F.v[k+1]-B.v[k+1])*sy*rate/2;v[2]=s*p+c*r-(F.v[k+2]-B.v[k+2])*sz*rate/2;}if(wd){v[0]-=wd/dt*o[2];v[2]+=wd/dt*o[0];}
     const q=hypot(v[0],v[1],v[2]),m=TW.w>(t+dt)/TW.sec+1e-6?4:SWING.cap;if(q>m)for(let k=0;k<3;k++)v[k]*=m/q;a.k=clamp(26-(min(q,m)-4)*1.3,SWING.y,26);a.e=exp(-a.k*dt);a.oy=wrap(a.y-yaw-ty);a.on=false;now=true;if(up){v[1]+=2.2;a.skip=true;}};
    for(let k=0;k<3;k++)a.h[k]=P.hip[f.n][k]+e0*a.dh[k]+e1*du[k]*t;a.h[1]+=sunk(j,P);toe(a.on?a.y-yaw:ty+a.oy);
    if(!a.on&&j&&wd){const c=cos(wd),s=sin(wd);for(const q of [o,v]){const x=q[0],z=q[2];q[0]=c*x+s*z;q[2]=c*z-s*x;}}
    if(a.on){to(w[0],w[2]);if(!want)lift();else if(hypot(tv[0]-x,tv[2]-z)>.45||reach(tv[0],h,tv[2])>len*REACH)lift(true);}else if(!j){if(want&&f.mode==='air'&&f.out[1]<.12)u.fill(0);lift();}
    if(!want)a.skip=false;
    if(!a.on){const low=want&&!a.skip&&h+o[1]<=.05;if(low&&!now){/* 날던 길에서 SET 넘게 옮겨 딛지 않는다 */to(w[0]+u[0]*dt,w[2]+u[2]*dt);const p=tv[0]-x-o[0],r=tv[2]-z-o[2],d=hypot(p,r);if(d>SET){o[0]+=p*(1-SET/d);o[2]+=r*(1-SET/d);}}
     if(low&&reach(x+o[0],h,z+o[2])<=len*REACH)a.on=true;else{for(let k=0;k<3;k++){const q=v[k]+o[k]*a.k;o[k]=a.e*(o[k]+(now?o[k]*a.k:q)*dt);v[k]=a.e*(v[k]-q*a.k*dt);}a.oy*=eo;}
     let X=x+o[0],Y=h+o[1],Z=z+o[2];if(!a.on){toe(ty+a.oy);const m=max(TAUT*len,min(.998*len,reach(x,h,z))),d=reach(X,Y,Z);if(d>m){const q=1-m/d;X-=(X-a.q[0]-a.h[0])*q;Y-=(Y-a.q[1]-a.h[1])*q;Z-=(Z-a.q[2]-a.h[2])*q;}Y=max(Y,min(h,0));a.y=yaw+ty+a.oy;}else Y=0;w[0]=bx+c*X+s*Z;w[1]=R.y+Y;w[2]=bz-s*X+c*Z;}
    u[0]=(w[0]-px)/dt;u[1]=(w[1]-py)/dt;u[2]=(w[2]-pz)/dt;if(a.on)toe(a.y-yaw);if(max(py,w[1])-R.y<.03)out.skim+=max(0,hypot(w[0]-px,w[2]-pz)-1.2*dt);/* 땅에 붙은 채 끌리는 길이 */
    {const X=w[0]-c*a.q[0]-s*a.q[2],Z=w[2]+s*a.q[0]-c*a.q[2];slide=min(slide,clamp(((j||!R.jump?hypot(X-a.x,Z-a.z):hypot(u[0],u[2])*dt)/fast-.45)/.1,0,1));a.x=X;a.z=Z;}}
   if(slide){air+=dt*slide;out.sum+=dt*slide;out.worst=max(out.worst,air);}else air=0;bx+=R.ix*dt;bz+=R.iz*dt;if(w>0){/* 몸이 도는 길도 부르는 쪽과 같게 */const q=(lv+w*left)*dt;lv=(lv-w*q)*ew;left=(left+q)*ew;}else left*=1-min(1,9*dt);}
  return out;}
 function land(dt){GAIT.pick=true;readSink(max(dt,1/240));const T=m.clips.run.T,L=strides(),at=feet.map(f=>{const p=new Float64Array(3);for(let k=0;k<3;k++)tv[k]=f.W[k]+f.wv[k]*dt;toModel(p,0,tv,0);toModel(tv,6,f.W,0);/* p = 날던 대로 갔을 자리, stay = 그 자리에 섰을 때 */return{p,stay:f.mode==='down'||f.out[1]<.12?[tv[6],tv[7],tv[8]]:null};});
  const far=L.map((o,i)=>{let e=0;for(const f of feet){const c=18+f.n*4,a=at[f.n],set=o.c[f.n]===1,near=set&&a.stay&&hypot(o.v[c]-a.stay[0],o.v[c+2]-a.stay[2])<.42/* 이보다 멀면 디딘 발도 곧 들린다 */,p=near?a.stay:a.p;e+=((o.v[c]-p[0])**2*.3+(o.v[c+1]-p[1])**2+(o.v[c+2]-p[2])**2)*(near?1:.25);if(set&&!near)e+=.15;}return[e,i];}).sort((a,b)=>a[0]-b[0]);
  let best=1e9;for(const [e,i] of far){if(e>=best)break;/* 비슷한 걸음부터 걸어 본다: 남은 걸음은 더 나을 수 없다 */const r=rehearse(i,dt),q=e+(AIR*max(0,r.worst-FLY+max(0,dt-.0167)/* 장면이 성기면 한 장면 어긋남이 크다: 그만큼 넉넉히 잡는다 */)+r.sum)/T+SKIM*r.skim;if(q<best){best=q;S.runT=((i/L.length*T-dt*S.runRate)%T+T)%T;}}}
 /* 달리다가 가는 쪽을 크게 꺾으면, 디딘 발은 몸이 가 버린 자리에 남아 끌린다 → 지금 두 발 자리에서 새 방향으로 가장 자연스러운 걸음을 골라 이어 간다 */
 const VEER=cos(40*DEG);
 const soon=(t,dt)=>{const L=strides(),T=m.clips.run.T,o=L[Math.floor((S.runT+dt*S.runRate)%T/T*L.length)%L.length];return min(...feet.map(f=>o.c[f.n]===1?0:o.wait[f.n]))<=t;};
 function graph(dt,I){const legs=!!(I.moving||I.stride);/* stride = 군무처럼 달리기 자세로 넘어가지는 않지만 몸은 걷는 중 */const ran=S.kind==='run'||S.layered,first=()=>{if(fresh||!(R.inst>1))S.runT=(opt.runStart??.2)*m.clips.run.T;else land(dt);},lay=()=>{S.layered=true;if(!ran)first();/* 서 있다가 걷기 시작했으면 첫걸음부터 */},pace=k=>{const s=max(0,S.t-S.lag);S.from=s>S.lead?{s,u:strokeTime(S.t),k}:{s:S.lead,u:m.hit,k};},turn=q=>{S.turn=q;pace(q.rate);};S.t+=dt;S.since+=dt;S.now+=dt;if(R.veer&&ran&&legs&&!S.turn&&!fresh&&!I.dead){land(dt);hl=.07;cut=true;}
  if(I.dead){if(!S.dead){S.dead=true;S.legs=.25;/* 달리다 쓰러져도 무릎 방향이 한 장면에 뒤집히지 않는다 */go('dead','Death',.09);}return;}
  // 서 있는 자세는 둘: 싸울 자세(idle)와 아무도 없을 때 칼을 늘어뜨리고 쉬는 자세(calm). 칼을 내릴 땐 천천히, 들 땐 빠르게
  const rest=I.calm&&m.clips.calm?'calm':'idle',stand=b=>go('idle',rest,rest==='calm'?max(b,.17):b),run=()=>S.clip==='calm'?.12:.075;
  if(S.dead){S.dead=false;const at=min(S.t,RISE.from);if(!R.jump&&S.clip==='Death'&&at>RISE.to+.12){go('rise','Death',.08);S.t=at;}else stand(.12);}
  if(S.kind==='rise'){S.t-=dt*(1+RISE.rate);if(S.t<=RISE.to)stand(.12);}
  if(I.skill&&I.skill.id!==S.skillId){S.skillId=I.skill.id;const n=I.skill.name;if(m.clips[n]){go('skill',n,I.skill.blend||SK[n]?.blend||.05);if(I.skill.from)S.t=I.skill.from;/* 탑: 탄이 누른 장면에 나가므로 쏘는 대목부터 */if(SK[n]?.blend)snap=true;S.stroke=-1;if(legs&&!whole(n))lay();return;}}
  if(I.attack&&I.attack.id!==S.attackId){let late=0,start=true;
   if(S.kind==='skill'&&S.t<(SK[S.clip]?.until||0)){/* 기술이 한창일 때 들어온 공격은 기술을 끊지 않는다. 끝날 무렵이면 이어서 벤다 */if(S.waitId!==I.attack.id){S.waitId=I.attack.id;S.waitAt=S.now;}start=false;if(S.now-S.waitAt>.22)S.attackId=I.attack.id;}
   else if(S.waitId===I.attack.id)late=S.now-S.waitAt;
   if(start){S.attackId=I.attack.id;S.waitId=null;const nx=S.stroke>=0&&S.now-S.strokeAt<(opt.comboGap||1.5)?after():0,k=SNAP?I.attack.stroke>=0?I.attack.stroke%m.strokes/* 어느 획인지 정해서 부른다(탑의 연타 1·2·3) */:pick(I.attack.k>=0?I.attack.k:nx):nx,flow=S.kind==='attack'&&S.t>=S.cd-.05,/* 앞 획이 제 끝까지 돌았으면 다음 획은 같은 동작의 이어짐이다: 섞지 않고 그대로 잇는다(도는 획에서 빠르기를 잘못 재 겨눔이 밀리지 않는다) */join=!!opt.flow&&flow&&!S.layered&&!legs&&k===after()&&strokeTime(S.t)>=m.stroke-.012,had=cut;S.stroke=k;S.strokeAt=S.now;S.lead=clamp((I.attack.lead||m.hit)-late,SNAP?SNAP.lead:.05,.6);S.rush=!!I.attack.rush;S.cd=max(I.attack.cd||m.stroke,S.lead+(S.rush?.08:.12));go('attack','chain',SNAP?SNAP.hl:flow?.045:.055);if(I.attack.age>0)S.t=min(I.attack.age,S.lead*.6);if(join)cut=had;else if(SNAP)snap=true;const q=legs&&!I.stride?TURN.chain[k]:null;if(q?.strike)S.lead=min(S.lead,q.lead);if(q?.strike&&!(ran&&(q.wound||R.air>0&&soon(.09,dt))))turn(q);/* 걸으며 긋는 도는 획은 처음부터 몸째 */else if(legs)lay();return;}}
  if(S.kind==='attack'&&I.attack&&I.attack.id===S.attackId){if(I.attack.cd){S.rush=!!I.attack.rush;S.cd=max(I.attack.cd,S.lead+(S.rush?.08:.12));}/* 실제 공격 간격은 맞는 순간에 정해진다 */
   if(I.attack.hold>0&&S.heldId!==S.attackId){S.heldId=S.attackId;S.hold=min(.12,I.attack.hold*(S.stroke===m.strokes-1?1.5:1));}
   if(S.hold>0){/* 멈칫은 닿은 '뒤'의 시간만 먹는다: 드는 중에 멈추면 느린 화면에서 무기가 과녁 앞에 서 버린다(R2578) */const h=min(dt,S.hold,max(0,S.t-S.lag-S.lead));S.hold-=h;S.lag+=h*.94;}else if(S.lag>0)S.lag=max(0,S.lag-dt*.30);}
  if(S.kind==='skill'){const c=m.clips[S.clip],k=SK[S.clip]||{full:0,until:c.T};
   if(legs){if(S.t>k.until){if(!ran)first();go('run','run',.085);return;}if(S.t>=whole(S.clip)&&!S.layered){lay();hl=.07;cut=true;}}
   else if(S.layered){S.layered=false;hl=.08;cut=true;}
   if(S.t>=c.T)stand(.09);return;}
  if(I.guard){if(S.kind!=='guard'){go('guard','Guard',.055);if(legs)lay();}else if(legs&&!S.layered){lay();hl=.07;cut=true;}else if(!legs&&S.layered){S.layered=false;hl=.08;cut=true;}return;}/* 막은 채 걸을 수 있다: 상체는 막고 다리는 달린다 */
  if(S.kind==='guard'){if(legs){if(!ran)first();go('run','run',.085);}else stand(.085);return;}
  // 도는 획을 긋다가 걸을 때. 돌며 때리는 획(슬레이어 3·네온 4번째)은 몸째 돌아 베고 나서 달린다. 때린 다음에 도는 획은 그 돌기가 뒷동작이다: 시작하기 전이면 끊고 달리고, 벌써 돌고 있으면 되돌리지 않고 마저 돈다
  {const q=S.kind==='attack'&&legs&&!I.stride?TURN.chain[S.stroke]:null,u=q?strokeTime(S.t):0;
   if(q&&S.turn!==q&&u<q.b&&!(q.wound&&S.layered)){if(u>q.a&&!S.layered)turn(q);else if(q.strike){const ran=S.layered;if(ran&&R.air>0&&u<q.a&&soon(.09,dt))return;/* 곧 닿을 발이 있으면 그 발로 딛고 나서 돈다 */S.layered=false;S.lead=min(S.lead,S.t+.10);turn(q);if(ran||abs(strokeTime(S.t)-u)>.012){hl=.075;cut=true;}/* 서서 긋던 획을 그대로 잇는 것이면 섞지 않는다 */}else if(u>q.a){go('run','run',.09);return;}}
   if(q&&S.turn===q){if(u<q.b)return;first();go('run','run',.09);return;}
   if(S.turn){/* 돌다가 섰다: 남은 획은 제 간격에 맞춰 마저 긋는다 */S.turn=null;pace(1);S.from.k=clamp((m.stroke-S.from.u)/max(.05,S.cd-S.from.s),.5,1);}}
  // 달리며 베기. 서서 베다가 걷기 시작해도 같다: 다리는 그 장면부터 달리고 상체는 베던 획을 마저 긋는다(때리는 값은 게임이 걷는 순간 이미 넣었으므로 칼도 .1초 안에 닿게 당긴다). 뒷동작은 달리기로 끊는다
  if(S.kind==='attack'&&!S.layered&&legs&&S.t<S.lead+.24){S.lead=min(S.lead,S.t+.10);lay();hl=.075;cut=true;return;}
  if(S.kind==='attack'&&S.layered){if(!legs){S.layered=false;hl=.08;cut=true;}else if(S.t<S.lead+(I.stride?.44:.24))return;else{go('run','run',.09);return;}}
  if(legs){if(S.kind!=='run'){first();go('run','run',run());S.runFrom=S.now;}return;}
  if(S.kind==='run'){stand(.10);return;}
  if(S.kind==='attack'&&S.t>=S.cd+(S.rush?.05:opt.linger||0)/* 다음 누름이 한두 장면 늦게 와도 칼을 거두기 시작하지 않고 끝 자세로 기다린다 */){if((SNAP||S.stroke<m.strokes-1)&&m.clips['Rec'+(S.stroke+1)])go('rec','Rec'+(S.stroke+1),.06);else stand(.10);return;}
  if(S.kind==='rec'){if(S.t>=m.clips[S.clip].T)stand(.12);return;}
  if(S.kind==='idle'&&S.clip!==rest)go('idle',rest,rest==='calm'?.24:.10);}
 // ── 총 ── 총알은 누른 장면에 벌써 나가 있다. 그래서 총을 든 영웅(opt.snap)은 섞는 시간을 확 줄이고, 끊긴 그 장면부터 바로 겨눈 자세로 다가간다(다른 영웅은 끊긴 장면에 앞 자세를 그대로 한 장면 더 보인다)
 const stats={steps:0,flinches:0,cuts:0};
 // ── 뒤따르는 허리(R2580) ── 총은 누른 장면에 벌써 표적을 봐야 해서 가슴·팔·총구는 한 장면에 돈다. 허리 아래까지 함께 돌면 두 다리가 땅에 붙은 채 휙 도는 장난감 병정이 된다
 //  → 골반은 보이던 쪽에서 이어서 돌고(cap 까지만 남는다), 그 비틀림은 허리 두 마디가 나눠 받는다. 가슴의 자리와 방향은 그대로다. 디딜 자리도 골반을 따라 돌아 발이 하나씩 옮겨 딛는다
 const HIPS=opt.hips?Object.assign({cap:92,run:45/* 달리는 다리 위에서 */,hl:.045,free:9/* 이 빠르기(초당 라디안)까지는 본디 도는 대로 */,wait:.5},opt.hips):null,hips={y:0,v:0,at:null,root:0,cut:false,on:false/* 발이 뒤따라 도는 중 */,t:9},hp0=new Float64Array(3);
 function hipStep(dt){rot(tv,0,GQ,pelvis*4,[0,0,1],0);const at=R.yaw+Math.atan2(tv[0],tv[2]),act=S.kind==='attack'||S.kind==='skill'&&S.clip!=='Dash',run=S.kind==='run'||S.layered;
  if(hips.at===null||R.jump||S.dead||S.kind==='rise')hips.y=hips.v=0;else if(dt>0){if(act){const d=wrap(hips.cut?at-hips.at:R.yaw-hips.root)/* 겨눈 자세로 뛰는 장면은 그 차이까지, 그 뒤로는 몸이 도는 몫만: 동작이 스스로 돌리는 골반은 그대로 둔다 */,q=HIPS.free*dt;hips.y-=d-clamp(d,-q,q);}const m=(run?HIPS.run:HIPS.cap)*DEG;if(abs(hips.y)>m){hips.y=clamp(hips.y,-m,m);hips.v=0;}
   const y=2*Math.LN2/HIPS.hl,e=exp(-y*dt),j=hips.v+hips.y*y;hips.y=e*(hips.y+j*dt);hips.v=e*(hips.v-j*y*dt);}
  hips.at=at;hips.root=R.yaw;S.twist=hips.y;hips.t=abs(hips.y)>.12?0:hips.t+dt;hips.on=hips.t<.12&&!run;if(abs(hips.y)<1e-4)return;const L=need('Spine_Low'),C=need('Spine_Chest')*3,y=hips.y;for(let k=0;k<3;k++)hp0[k]=GP[C+k];
  if(!run)for(let n=0;n<2;n++){const i=18+n*4,c=cos(y),s=sin(y),x=P.v[i]-P.v[0],z=P.v[i+2]-P.v[2];P.v[i]=P.v[0]+c*x+s*z;P.v[i+2]=P.v[2]-s*x+c*z;P.v[i+3]+=y;}
  addRot(pelvis,0,y,0);fk(GQ,GP);addRot(L,0,-y/2,0);fkFrom(LOWCHAIN);addRot(C/3,0,-y/2,0);fk(GQ,GP);for(let k=0;k<3;k++)LT[pelvis*3+k]+=hp0[k]-GP[C+k];fk(GQ,GP);}
 // 한 장면. I={x,y,z(모델 크기 1 기준 세계 자리),yaw,moving,attack:{id,lead,cd},skill:{id,name},guard,dead,hurt:{id,dx,dz,k}}
 function step(dt,I){dt=clamp(+dt||0,0,.1);eye=I.view||null;
  if(R.first){R.x=I.x;R.y=I.y||0;R.z=I.z;R.yaw=I.yaw;R.first=false;}
  R.kx=R.kz=0;R.px=R.x;R.py=R.y;R.pz=R.z;const mx=I.x-R.x,mz=I.z-R.z,dist=hypot(mx,mz);R.jump=dist>.55&&(dt<=0||dist/max(dt,1/240)>22);R.x=I.x;R.y=I.y||0;R.z=I.z;R.yv=dt>0&&!R.jump?wrap(I.yaw-R.yaw)/dt:0;R.yaw=I.yaw;R.turn=I.turn||0;/* 몸이 도는 빠르기(임계 감쇠 용수철). 없으면 초당 9배로 다가간다 */
  let kx=0,kz=0;const vx0=R.vx,vz0=R.vz;if(dt>0){const vx=R.jump?R.ix:mx/dt,vz=R.jump?R.iz:mz/dt,a=1-exp(-dt/.045),b=1-exp(-dt/.20);kx=R.ix-vx;kz=R.iz-vz;R.kx=kx*.65;R.kz=kz*.65;{const n=hypot(vx,vz);R.veer=!R.jump&&n>1.6&&R.inst>1.6&&R.ix*vx+R.iz*vz<VEER*n*R.inst;}R.ix=vx;R.iz=vz;R.inst=hypot(vx,vz);R.vx+=(vx-R.vx)*a;R.vz+=(vz-R.vz)*a;R.pace+=(R.inst-R.pace)*a;/* 빠르기만 따로 고른다: 방향을 꺾는 동안 속도(vx,vz)는 0 을 지나지만 몸은 느려지지 않는다 */R.sx+=(vx-R.sx)*b;R.sz+=(vz-R.sz)*b;}
  R.speed=hypot(R.vx,R.vz);const c=cos(R.yaw),s=sin(R.yaw),ax=R.vx-R.sx,az=R.vz-R.sz,fw=s*ax+c*az,sd=c*ax-s*az;
  S.legT=I.moving||I.stride?(S.legT??0)+dt:0;const v0=max(R.speed,.76*R.pace),v=clamp((v0+(S.legT>0?max(0,R.inst-v0)*clamp((.24-S.legT)/.12,0,1):0)/* 떠나는 처음에는 몸이 벌써 제 빠르기다. 그 뒤로는 고른 빠르기로 천천히 넘긴다(한 장면에 바꾸면 보폭이 뛰어 두 발이 튄다) */)/m.speed,.25,1.6);S.runRate=S.kind==='run'&&S.since<.1?1:clamp(v>=1?v:pow(v,.55),.62,1.35);S.stride=clamp(v/S.runRate,.35,1.05);
  const was=S.kind==='run';if(dt>0||cut){const ran=S.kind==='run'||S.layered;graph(dt,I);if(dt>0)S.runT=(S.runT+dt*S.runRate)%m.clips.run.T;if(cut){takeOffset(dt);stats.cuts++;S.legs=max(S.legs,.25);S.arms=ARMS.t;if(snap)decay(dt);}else decay(dt);hips.cut=snap;snap=false;
   if(hypot(kx,kz)>1.2){/* 몸에는 관성이 있다: 갑자기 서거나 떠나면 골반이 조금 늦게 따라온다 */const q=opt.carry??.55;off.u[0]+=(c*kx-s*kz)*q;off.u[2]+=(s*kx+c*kz)*q;if(ran&&hypot(kx,kz)>2.5&&!R.jump&&(S.kind==='idle'||S.kind==='guard')){S.halt=true;off.u[1]-=BRACE.sink*Math.E*2*Math.LN2/hl;/* 무릎을 굽혀 버틴다 */}}}
  if(dt>0)heftStep(dt,was,vx0,vz0);
  blendIn(poseAt(P,0),off);
  if(dt>0){D1.q.set(D.q);D1.v.set(D.v);D.q.set(P.q);D.v.set(P.v);lastDt=dt;}
  if(I.hurt&&I.hurt.id!==S.hurtId){S.hurtId=I.hurt.id;flinch(I.hurt.dx||0,I.hurt.dz??-1,I.hurt.k??1);}
  if(I.fend&&I.fend.id!==S.fendId){S.fendId=I.fend.id;if(!S.dead)fendOn(I.fend);}
  for(let j=0;j<NM;j++)for(let k=0;k<4;k++)LQ[MB[j]*4+k]=P.q[j*4+k];LT[pelvis*3]=RT[pelvis*3];LT[pelvis*3+1]=RT[pelvis*3+1];LT[pelvis*3+2]=RT[pelvis*3+2];
  // 구운 골반 자리는 모델 기준이다(골반의 부모는 뿌리)
  LT[pelvis*3]=P.v[0];LT[pelvis*3+1]=P.v[1];LT[pelvis*3+2]=P.v[2];if(weapon!==undefined){for(let k=0;k<4;k++)LQ[weapon*4+k]=P.q[QW+k];for(let k=0;k<3;k++)LT[weapon*3+k]=P.v[3+k];}
  S.act=S.kind==='attack'||S.kind==='skill'||S.kind==='guard'||S.kind==='rec'?.5:max(0,S.act-dt);fk(GQ,GP);if(HIPS)hipStep(dt);footwork(dt,S.stride);rebase=false;
  // 몸에 얹는 것: 가속 기울기, 맞은 반응
  const grounded=!S.dead;let lp=lean.p.step(dt,grounded?clamp(fw*.030,-.20,.20):0),lr=lean.r.step(dt,grounded?clamp(sd*.026,-.16,.16):0);hurtStep(dt);let bend=0;if(heft.on){const w=heft.w,h=(s*heft.x.x+c*heft.z.x)*w;lp+=h;bend=h*(.45-HF.hip);lr+=(c*heft.x.x-s*heft.z.x)*w;LT[pelvis*3+1]+=heft.y.x*w;}
  const hp=hit.p.x*hw,hr=hit.r.x*hw,hy=hit.y.x*hw;LT[pelvis*3]+=hit.bx.x*hw;LT[pelvis*3+2]+=hit.bz.x*hw;LT[pelvis*3+1]-=HURT.dip*hypot(hit.bx.x,hit.bz.x)*hw;
  if(fe.on)fendStep(dt);const fv=fe.V,fu=fe.on?fe.up:0,fl=fe.on?fe.lo:0,fr=fu*DEG;if(fe.on){LT[pelvis*3]+=fv[0]*fl;LT[pelvis*3+1]+=fv[1]*fl;LT[pelvis*3+2]+=fv[2]*fl;addRot(pelvis,0,fv[3]*DEG*fl,0);}
  addRot(pelvis,lp*.45-bend,0,-lr*.5);fk(GQ,GP);/* 총: 허리 아래가 기울어도 가슴은 그만큼 되돌려 총구가 표적을 떠나지 않는다 */if(SNAP)S.level=(S.level||0)+((S.kind==='attack'||S.kind==='skill'&&S.clip!=='Dash'?1:0)-(S.level||0))*(1-exp(-dt*60));const lv=S.level||0;addRot(need('Spine_Low'),lp*.4+hp*.5+bend,hy*.4,-lr*.3-hr*.5);fkFrom(LOWCHAIN);addRot(need('Spine_Chest'),lp*(.25-1.10*lv)+hp*.4,hy*.5,lr*.8*lv-hr*.4);fkFrom(CHCHAIN);addRot(need('Head'),-lp*.5-hp*.35+hit.hp.x*.8*hw,0,-hit.hr.x*.7*hw+hr*.3);
  if(fe.on){fkFrom(CHCHAIN);addRot(need('Spine_Low'),fv[6]*.5*fr,fv[4]*fr,-fv[7]*.5*fr);fkFrom(LOWCHAIN);addRot(need('Spine_Chest'),fv[6]*.5*fr,fv[5]*fr,-fv[7]*.5*fr);fkFrom(CHCHAIN);addRot(need('Head'),-fv[6]*.5*fr,fv[9]*fr,fv[7]*.4*fr);if(fe.kind==='parry'||fv[10]){addRot(arm[1].a,fv[10]*fr,fv[12]*fr,fv[11]*fr);fkFrom(arm[1].list);addRot(arm[0].a,fv[8]*fr,0,0);fkFrom(arm[0].list);}}
  flung=false;if(hw*(abs(hit.ax.x)+abs(hit.az.x))>.004)for(let n=0;n<2;n++){if(!n){const i=arm[0].a*4;for(let k=0;k<4;k++)armWas[k]=LQ[i+k];}const w=hw*(n||weapon===undefined?(weapon===undefined?HURT.free*.85:HURT.held):HURT.free)*(S.kind==='attack'||S.kind==='skill'?.4:1);addRot(arm[n].a,hit.ax.x*w,-hit.az.x*1.15*w/* 앞에 내민 손은 옆으로 남는다 */,-hit.az.x*w);if(!n){const i=arm[0].a*4;tq[0]=-LQ[i];tq[1]=-LQ[i+1];tq[2]=-LQ[i+2];tq[3]=LQ[i+3];qmul(armWas,4,armWas,0,tq,0);flung=true;}fkFrom(arm[n].list);}
  if(alive.on||Number.isFinite(I.look)||I.wound>0)aliveStep(dt,I);if(I.face>0||gaze.x>1e-4)faceStep(dt,(I.face||0)*DEG);fk(GQ,GP);if(drag)dragStep(dt,vx0-R.vx,vz0-R.vz,s,c);if(veer)veerStep(dt,!!eye&&!S.dead&&S.kind==='run'&&!S.layered,!!eye&&!S.dead&&S.kind==='idle'&&S.since<.5);
  if(fl>0)for(const f of feet){const q=13+f.n*3;for(let k=0;k<3;k++){fe.O[f.n*3+k]=f.out[k];f.out[k]+=fv[q+k]*fl;}}
  // 다리가 닿지 않으면 골반을 낮춘다
  let drop=0;for(const f of feet){footRot(f);const h=f.thigh*3,dx=f.out[0]-tv[0]-GP[h],dy=f.out[1]-tv[1]-GP[h+1],dz=f.out[2]-tv[2]-GP[h+2],L=(f.l1+f.l2)*.985,d=hypot(dx,dy,dz);if(d>L&&f.mode!=='air'&&S.kind!=='run'&&!S.layered&&!TW.on){const r=L*L-dx*dx-dz*dz;drop=max(drop,r>0?-dy-sqrt(r):.12);}}
  S.drop=(S.drop||0)+(clamp(drop,0,.14-(hips.on?.095*sstep(.35,.9,abs(hips.y)):0)/* 크게 뒤따라 도는 다리는 곧 옮겨 딛는다: 그 한두 장면 때문에 온몸이 꺼지지 않게 */)-(S.drop||0))*(1-exp(-dt*40));if(S.drop>1e-4){LT[pelvis*3+1]-=S.drop;fk(GQ,GP);}
  // 덧얹은 기울기는 발 회전을 건드리지 않는다: 구운 발 회전(P)을 되살려 IK
  S.legs=S.kind==='run'||S.layered||TW.on?.25:max(0,S.legs-dt);for(const f of feet)legIK(f,dt);if(fl>0)for(const f of feet)for(let k=0;k<3;k++)f.out[k]=fe.O[f.n*3+k];/* 걸음을 고르는 쪽은 얹은 몫을 모른다 */
  const nk=bow?nocking(dt):0;/* 놓았던 왼손은 제 길로 오다가 손잡이가 가까워지면 그때 감아쥔다(멀리 있는 칼에 팔이 딸려 가 한순간에 펴지지 않는다) */if(P.v[17]<.01)grip=0;else if(!nk&&grip<1&&weapon!==undefined){rot(tv,0,GQ,weapon*4,P.v,6);const h=arm[0].h*3,w=weapon*3,d=hypot(GP[w]+tv[0]-GP[h],GP[w+1]+tv[1]-GP[h+1],GP[w+2]+tv[2]-GP[h+2]);grip=min(arm[0].far>.004?.9:1,grip+dt/(opt.regrip||.13)*(S.since>.32?1:clamp(1.3-d/(opt.near||.16),0,1)));}if(bow)bowRoll(dt,I.view);const gw=nk||min(P.v[17],ease(grip));if(weapon!==undefined&&gw>.004)handIK(gw);if(nk){OA.pull=0;for(let k=0;k<3;k++)P.v[6+k]=NOCK.v[k];for(let k=0;k<4;k++)P.q[QL+k]=NOCK.q[k];}
  if(dt>0){armEase(dt);shown(gw>.004&&(arm[0].miss>.004||OA.late));}if(sing)singPose(dt,I);
  derived();if(bow)bowPose(dt);fk(GQ,GP);if(halo){if(dt>0||halo.first)haloStep(dt);haloPose();}if(dt>0||cloth?.first)clothStep(dt);clothPose(dt);if(cloth)fkFrom(cloth.list);/* 자락의 자리도 이번 장면 것으로(안 하면 at() 이 한 장면 전 자락을 돌려준다) */if(mane)fkFrom(mane.b);
  for(const f of feet)toWorld(f.ank,0,GP,f.i*3);return self;}
 // ── 살아 있는 서 있기(R2582) ── I.look = 바라볼 쪽(세계 각, 없으면 NaN), I.soft = 급하지 않은 눈길(천천히), I.wound = 다친 정도(0~1). 셋 다 안 주면 뼈는 그대로다
 //  머리가 먼저 돌고 가슴이 조금 뒤따른다. 때리고 기술 쓰는 동안은 만든 동작 그대로 두고, 목이 가슴에서 꺾이는 한도를 지킨다. 다치면 허리를 숙이고 어깨로 숨 쉬되 두 팔은 제 무게로 늘어진 채라 무기 끝이 땅을 찍지 않는다
 function crit(o,goal,w,dt){const e=exp(-w*dt),x=o.x-goal,q=(o.v+w*x)*dt;o.v=(o.v-w*q)*e;o.x=goal+(x+q)*e;}
 const facing=i=>Math.atan2(2*(GQ[i]*GQ[i+2]+GQ[i+3]*GQ[i+1]),1-2*(GQ[i]*GQ[i]+GQ[i+1]*GQ[i+1]));
 // 늘어뜨린 긴 칼: 몸이 내려앉은 만큼 손목을 들어, 땅 가까이 있던 칼끝이 땅속으로 들어가지 않게 한다
 const tipLow=l=>{rot(tv,0,GQ,weapon*4,[0,l,0],0);return GP[weapon*3+1]+tv[1];};
 function lift(l,was){const d=min(was,.05)-tipLow(l),h=hypot(tv[0],tv[2]);if(d>0&&h>.2){const a=min(.4,d/h)/h;addRot(arm[1].h,-tv[2]*a,0,tv[0]*a);fkFrom(arm[1].list);}}
 function aliveStep(dt,I){const A=alive,z=ALIVE,act=S.kind==='attack'||S.kind==='skill'||S.layered||S.dead,go=(a,b,t)=>a+(b-a)*(1-exp(-dt/t)),wide=act?0:S.kind==='run'?z.run:S.kind==='guard'?.8:1;
  if(!A.on){A.on=true;A.k=wide;A.yaw=R.yaw;}A.k=go(A.k,wide,wide<A.k?.035:.09);const hy=facing(HDB*4),cy=facing(CHB*4),sees=Number.isFinite(I.look)&&!S.dead;let h=0,c=0,keep=0;
  if(sees){const a=wrap(I.look-R.yaw),s=S.kind==='run'||S.kind==='guard'?0:z.chest;keep=1-sstep(z.back[0],z.back[1],abs(a));/* 등 뒤는 고개로 볼 수 없다 */c=clamp(a*.24,-s,s)*keep;h=wrap(clamp(clamp(a,-z.most,z.most),cy+c-z.neck,cy+c+z.neck)-hy)*keep;}
  /* 몸이 도는 동안에도 눈은 그 적에 머문다 */A.h.x-=wrap(R.yaw-A.yaw)*keep;A.yaw=R.yaw;crit(A.h,h,I.soft?5:16,dt);crit(A.c,c,I.soft?4:10,dt);
  const cw=A.c.x*A.k,y=clamp(A.h.x,cy+A.c.x-z.neck-hy,cy+A.c.x+z.neck-hy)*A.k,sick=clamp(I.wound||0,0,1)*(act?0:S.kind==='run'?.45:S.kind==='guard'?.5:1);A.w=go(A.w,sick,act?.035:.24);A.t=(A.t+dt*2*PI/z.breath)%(2*PI);
  if(!sees&&!(I.wound>0)&&A.w<1e-4&&abs(A.h.x)+abs(A.c.x)<1e-4&&abs(A.h.v)+abs(A.c.v)<1e-3){A.on=false;A.h.x=A.h.v=A.c.x=A.c.v=A.w=0;return;}
  const low=A.w>0&&z.tip?tipLow(z.tip):0,b=sin(A.t+.5*sin(A.t)),lo=A.w*(z.bow[0]-.012*b),up=A.w*(z.bow[1]-z.heave*b);if(A.w>0){LT[pelvis*3+1]-=A.w*(z.sink-.004*b);addRot(LOWB,lo,0,0);fk(GQ,GP);}
  if(A.w>0||cw){addRot(CHB,up,cw,0);fkFrom(CHCHAIN);if(A.w>0){for(const m of arm){addRot(m.a,-(lo+up)*z.hang,0,0);fkFrom(m.list);}if(z.tip)lift(z.tip,low);}}
  addRot(HDB,-(lo+up)*z.chin,y-cw,0);fkFrom(HDCHAIN);}
 // ── 내려다보는 카메라와 마주 보는 얼굴(R2915) ── I.face = 몸이 카메라(I.view)를 볼 때 얼굴이 들려 있을 높이(도). 안 주면 뼈는 그대로다
 //  카메라는 35도 위에 있다. 고개가 반듯하면 화면에는 정수리와 앞머리가 대부분이고 얼굴은 입만 남는다. 그래서 카메라를 보는 만큼만 고개를 든다: 이미 그만큼 들었으면 그대로 두고, 웅크리거나 몸이 꺾인 자세도 24도까지만 편다. 목이 3할 5푼, 머리가 나머지
 function faceStep(dt,level){let see=0,goal=0;rot(tv,0,GQ,HDB*4,AHEAD,0);const h=hypot(tv[0],tv[2]),up=Math.atan2(tv[1],h),vh=eye?hypot(eye[0],eye[2]):0,snap=gaze.first||!(dt>0);
  if(level>0&&vh>.05&&h>.2&&!S.dead){const s=sin(R.yaw),c=cos(R.yaw),x=c*eye[0]-s*eye[2],z=s*eye[0]+c*eye[2];see=sstep(.10,.80,(x*tv[0]+z*tv[2])/(vh*h))*(S.kind==='attack'||S.kind==='skill'||S.layered?.7:1);goal=clamp(level-up,0,24*DEG);}
  if(snap){gaze.x=see;gaze.v=0;gaze.up=goal;gaze.first=false;}else{crit(gaze,see,13,dt);if(see>0)gaze.up+=(goal-gaze.up)*(1-exp(-dt*30))/* 멈추며 숙일 때 고개가 한 번 끄덕이는 것은 조금 남긴다 */;}const a=gaze.up*max(0,gaze.x);if(!(a>1e-4))return;const u=-a/max(h,.2),ax=tv[2]*u,az=-tv[0]*u;addRot(NKB,ax*.35,0,az*.35);fkFrom(NKCHAIN);addRot(HDB,ax*.65,0,az*.65);fkFrom(HDCHAIN);}
 // 진자: 손잡이가 빨라진 만큼(kx,kz = 줄어든 세계 속도) 칼끝이 가던 쪽으로 채이고, 제 박자로 흔들리며 잦아든다
 function dragStep(dt,kx,kz,s,c){const on=!S.dead&&(S.kind==='run'&&!S.layered||S.kind==='idle'&&S.since<heavy.rest)?1:0,X=drag.x,Z=drag.z;drag.k+=(on-drag.k)*(1-exp(-dt/.06));X.v+=kx*heavy.kick;Z.v+=kz*heavy.kick;const q=heavy.most/max(heavy.most,hypot(X.v,Z.v));X.v*=q;Z.v*=q;const x=X.step(dt),z=Z.step(dt);if(drag.k<.002)return;addRot(arm[1].h,(s*x+c*z)*drag.k,0,-(c*x-s*z)*drag.k);fkFrom(arm[1].list);}
 // 화면에서 칼날과 얼굴 사이(모델 기준: C = 보는 쪽, f = 칼 뿌리에서 얼굴까지, d = 칼날 방향). 부호 = 얼굴이 있는 편, lever = 얼굴 옆을 지나는 칼날 자리(m), front = 칼날이 얼굴보다 카메라 쪽에 있는가
 function veerGap(f,i,d,j){const [X,Y,Z]=veer.c,fx=f[i],fy=f[i+1],fz=f[i+2],dx=d[j],dy=d[j+1],dz=d[j+2],dc=dx*X+dy*Y+dz*Z,L=sqrt(max(1e-4,1-dc*dc)),fc=fx*X+fy*Y+fz*Z,t=(fx*dx+fy*dy+fz*dz-fc*dc)/(L*L);
  veer.e=(fx*(Y*dz-Z*dy)+fy*(Z*dx-X*dz)+fz*(X*dy-Y*dx))/L;veer.lever=max(.35,t*L);veer.front=sstep(.02,.14,t*dc-fc)*sstep(.05,.30,t)*(1-sstep(1.45,1.70,t));}
 // 달리는 한 바퀴의 여덟 순간에서 얼굴과 칼의 자리. 이 방향으로 달리면 칼이 얼굴의 어느 편에 얼마나 가까이 오는지를 첫 걸음 전에 안다(걸음과 흔들림에 이쪽저쪽으로 바뀌지 않는다)
 function veerLoop(){const G=new Float64Array(54),T=m.clips.run.T;for(let k=0;k<9;k++){const n=k<8?'run':'idle'/* 아홉째 = 선 자세 */,t=k<8?T*k/8:0,a=peek(n,t,weapon,null),z=peek(n,t,weapon,YUP),h=peek(n,t,veer.head,FACE);for(let c=0;c<3;c++){G[k*6+c]=h[c]-a[c];G[k*6+3+c]=z[c]-a[c];}}return G;}
 function veerStep(dt,run,rest){const V=veer,[D,flip,most]=heavy.face;let top=0;const on=run||rest&&V.side!==0&&V.home===V.side/* 설 때: 선 자세의 칼도 얼굴의 같은 편에 있으면, 앞으로 쏠리는 동안 얼굴을 건너지 않게 붙들었다가 놓는다 */;
  if(on){/* 도는 중이면 다 돌았을 때를 본다: 도는 동안 반대편으로 밀었다가 되돌리지 않게 */const y=R.speed>.5?Math.atan2(R.vx,R.vz):R.yaw,c=cos(y),s=sin(y),G=V.loop||(V.loop=veerLoop());V.c[0]=c*eye[0]-s*eye[2];V.c[1]=eye[1];V.c[2]=s*eye[0]+c*eye[2];
   if(run){veerGap(G,48,G,51);V.home=V.e<0?-1:1;let e=0,w=0;for(let k=0;k<8;k++){veerGap(G,k*6,G,k*6+3);e+=V.e*V.front;w+=V.front;}if(w>.4){e/=w;if(!V.side||e*V.side<-flip)V.side=e<0?-1:1;for(let k=0;k<8;k++){veerGap(G,k*6,G,k*6+3);top+=V.front*clamp((D-V.e*V.side)/V.lever,0,most)/8;}}else V.side=0;}
   /* 꺾거나 떠나며 흔들린 만큼은 지금 자세에서 더 비킨다 */if(V.side){const h=V.head*3,w=weapon*3;rot(tv,0,GQ,V.head*4,FACE,0);for(let k=0;k<3;k++)tv[k]+=GP[h+k]-GP[w+k];rot(tv,3,GQ,weapon*4,YUP,0);veerGap(tv,0,tv,3);top=max(top,V.front*clamp((D*.75-V.e*V.side)/V.lever,0,most));}if(run)V.ran=top;else top=max(top,V.ran*(1-sstep(.10,.36,S.since)));}
  V.k+=((on?1:0)-V.k)*(1-exp(-dt/(on?.09:.05)));for(let i=0;i<3;i++)V.x[i].step(dt,-V.side*top*V.c[i]);V.top=top;if(!on&&V.k<.002){V.side=0;for(const x of V.x)x.x=x.v=0;return;}addRot(arm[1].h,V.x[0].x*V.k,V.x[1].x*V.k,V.x[2].x*V.k);fkFrom(arm[1].list);}
 const LOWCHAIN=below(need('Spine_Low')),CHCHAIN=below(need('Spine_Chest'));
 const NKB=need('Neck'),NKCHAIN=below(NKB),AHEAD=[0,0,1],gaze={x:0,v:0,up:0,first:true};
 const LOWB=need('Spine_Low'),CHB=need('Spine_Chest'),HDB=need('Head'),HDCHAIN=below(HDB),alive={on:false,k:0,w:0,t:0,yaw:0,h:{x:0,v:0},c:{x:0,v:0}},
  ALIVE=Object.assign({chest:10*DEG,neck:79*DEG,most:75*DEG,back:[115*DEG,150*DEG],run:.75/* 달리면서도 곁눈으로 */,bow:[.17,.19]/* 허리, 가슴 */,heave:.05,sink:.065,hang:.72/* 팔이 숙인 몸을 안 따라가는 몫: 나머지만큼 무기가 처진다 */,chin:.55/* 숙여도 눈은 앞을 본다 */,breath:1.25/* 초 */},opt.alive);
 function reset(){fe.on=false;fresh=cut=gaze.first=true;R.first=true;for(const k of [heft.x,heft.z,heft.y])k.x=k.v=0;heft.q.fill(0);heft.w=1;heft.wait=0;heft.on=false;for(const k of ['vx','vz','sx','sz','ix','iz','inst','speed','pace'])R[k]=0;/* 새 자리에서는 달려오던 바람도 없다 */alive.on=false;alive.w=alive.h.x=alive.h.v=alive.c.x=alive.c.v=0;S.act=S.legs=S.arms=0;hips.y=hips.v=S.twist=0;hips.at=null;hips.on=false;hips.t=9;OA.on=OA.late=false;for(const f of feet){f.mode='new';f.kn=f.hn=false;}for(const o of [hit,lean])for(const k in o){o[k].x=o[k].v=0;}push.on=false;push.k=0;hw=1;hitT=9;if(drag){drag.x.x=drag.x.v=drag.z.x=drag.z.v=drag.k=0;}if(veer){veer.k=veer.side=veer.top=veer.ran=veer.home=0;for(const x of veer.x)x.x=x.v=0;}if(cloth){cloth.first=true;cloth.acc=cloth.rx=cloth.rz=0;}if(bow)bow.first=true;if(halo){halo.first=true;halo.goal=halo.roll;halo.w=0;halo.key='';}S.kind='idle';S.clip='idle';S.t=0;S.stroke=-1;S.layered=false;S.dead=false;S.turn=S.from=null;TW.on=false;TW.w=R.air=0;S.drop=S.hold=S.lag=0;S.cast=null;if(sing)sing.w=0;}
 strides();
 // 자세 o 에서 뼈 i 에 붙은 점 l 의 자리(모델 기준: 몸 앞이 +z). 지금 움직임은 건드리지 않는다
 const peekO=newPose(),peekQ=new Float64Array(N*4),peekX=new Float64Array(N*3),aft={x:off.x.slice(),w:off.w.slice(),p:off.p.slice(),u:off.u.slice()};
 function pointIn(o,i,l){const q=LQ.slice(),x=LT.slice();for(let j=0;j<NM;j++)for(let k=0;k<4;k++)LQ[MB[j]*4+k]=o.q[j*4+k];for(let k=0;k<3;k++)LT[pelvis*3+k]=o.v[k];if(weapon!==undefined){for(let k=0;k<4;k++)LQ[weapon*4+k]=o.q[QW+k];for(let k=0;k<3;k++)LT[weapon*3+k]=o.v[3+k];}fk(peekQ,peekX);LQ.set(q);LT.set(x);const r=[0,0,0];if(l)rot(r,0,peekQ,i*4,l,0);for(let k=0;k<3;k++)r[k]+=peekX[i*3+k];return r;}
 // 구운 동작 n 의 t 초째에서. 총알이 나갈 총구를 미리 묻는 데 쓴다
 const peek=(n,t,i,l)=>pointIn(sample(n,t,peekO),i,l);
 // 지금 보이는 자세에서 dt 뒤로: 이어 붙이며 남은 차이가 그때까지 줄어드는 것까지 센다. 2D 그림이 이번 장면에 그려질 뼈 자리를 먼저 알아야 할 때 쓴다
 // dt 초 뒤 무게가 이 점을 얼마나 더 옮기는가(느린 화면에서 창끝 빛이 몸보다 뒤처지지 않게)
 function heftAhead(dt,r){if(!heft.on||!(dt>0))return;const H={x:{...heft.x},y:{...heft.y},z:{...heft.z},q:heft.q.slice(),w:heft.w},s=sin(R.yaw),c=cos(R.yaw);heftGo(H,dt,heft.legs);const h=(s*H.x.x+c*H.z.x)*H.w-(s*heft.x.x+c*heft.z.x)*heft.w,o=(c*H.x.x-s*H.z.x)*H.w-(c*heft.x.x-s*heft.z.x)*heft.w,b=h*(.45-HF.hip);
  for(const [j,p,q] of [[pelvis,h*.45-b,o*.5],[ix.Spine_Low,h*.4+b,o*.3],[ix.Spine_Chest,h*.25,0]]){const x=r[0]-GP[j*3],y=r[1]-GP[j*3+1],z=r[2]-GP[j*3+2];r[0]+=q*y;r[1]-=q*x+p*z;r[2]+=p*y;}r[1]+=H.y.x*H.w-heft.y.x*heft.w;}
 // 한 장면 앞의 획 시각: 맞힌 뒤의 멈칫과 되따라잡기도 함께 내다본다(R2584). 이걸 빼면 때릴 때마다 창끝 빛이 창보다 앞서 나가 허공에 떴다. hold = 이번 장면에 막 맞혀서 몸이 아직 모르는 멈칫
 const lagAhead=(dt,hold)=>{if(S.kind!=='attack')return S.lag;const H=hold>0&&S.heldId!==S.attackId?min(.12,hold*(S.stroke===m.strokes-1?1.5:1)):S.hold;return H>0?S.lag+min(dt,H,max(0,S.t+dt-S.lag-S.lead))*.94:max(0,S.lag-dt*.30);},later=(dt,hold,f)=>{const lag=S.lag;S.lag=lagAhead(dt,hold);const r=f();S.lag=lag;return r;};
 function forecast(dt,i,l,hold){for(const k in aft)aft[k].set(off[k]);const a=pointIn(blendIn(poseAt(peekO,0),aft),i,l);decay(dt,aft);const b=pointIn(blendIn(later(dt,hold,()=>poseAt(peekO,dt)),aft),i,l),r=[0,0,0];if(l)rot(r,0,GQ,i*4,l,0);for(let k=0;k<3;k++)r[k]+=GP[i*3+k]+b[k]-a[k];heftAhead(dt,r);return r;}
 const self={names:def.names,show:SHOW>0||!!halo||!!veer/* 보는 쪽을 알려 달라(I.view) */,ix,peek,pick,shotTime:strokeTime,shotAhead:(dt,hold)=>later(dt,hold,()=>strokeTime(S.t+dt)),forecast,hold:()=>weapon===undefined?0:min(P.v[17],ease(grip)),strokeAt:()=>strokeTime(S.t)/* 지금 획의 몇 초째 자세인가 */,parents:par,LQ,LT,GQ,GP,step,reset,flinch,sample,motion:m,state:S,root:R,feet,arms:arm,cloth,bow,veer,stats,toWorld,
  blade(o,r){rot(tv,0,GQ,weapon*4,[0,r,0],0);tv[0]+=GP[weapon*3];tv[1]+=GP[weapon*3+1];tv[2]+=GP[weapon*3+2];toWorld(o,0,tv,0);return o;},
  // 뼈 i(또는 그 뼈에 붙은 점 l)의 세계 자리
  at(i,l,o){if(l)rot(tv,0,GQ,i*4,l,0);else tv[0]=tv[1]=tv[2]=0;tv[0]+=GP[i*3];tv[1]+=GP[i*3+1];tv[2]+=GP[i*3+2];toWorld(o,0,tv,0);return o;},ankle:G0P[feet[0].i*3+1]};
 return self;}
host.__STORYWORLD_HERO_RIG_R1600__=Object.freeze({revision:'R1600-rig-2',readMotion,create,math:Object.freeze({qmul,qcmul,rot,rotc,swing,qlog,qexp,frameq,wrap,ease})});
})();
