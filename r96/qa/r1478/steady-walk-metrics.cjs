'use strict';
// R1478 QA: steady-walk-page.js 가 적은 표본에서 '갈팡질팡' 지표를 센다(적 하나·10초당 횟수로 모음).
//  turn    걷다가 35° 넘게 꺾은 횟수
//  zig     1.6초 안에 왼쪽·오른쪽을 번갈아 꺾은 횟수(지그재그)
//  rev     0.2초 사이에 걷는 방향이 거의 반대로 뒤집힌 횟수(맞은 직후 제외)
//  radial  주인공이 서 있는데 다가가다 물러나거나 그 반대로 바뀐 횟수
//  stutter 0.25초보다 짧은 걸음·멈춤 토막(멈칫거림). 걷는다 = 3틱 빠르기 초당 0.3칸 초과, 멈췄다 = 0.1칸 미만(그 사이는 앞 상태 유지 —
//          느리게 도는 배회 목표를 두세 틱에 한 번 0.01칸씩 따라가는 엔진 배회 걸음은 화면에서 반 화소도 안 돼 멈칫거림으로 세지 않는다)
//  flipQuick 0.6초 안에 좌우가 다시 뒤집힌 횟수, poseFlick 원거리 준비·시전 동작 중에 몸 그림이 A→B→A 로 0.35초 안에 되돌아온 횟수(자세 깜빡임)
//  atk     공격을 시작한 횟수, noAtk 한 번도 공격하지 않은 적 수, standNear 3칸 안에서 가만히 선 시간 비율
const W=12,DT=1/60;
function perEnemy(R){const by=new Map(),r=R.rows;for(let i=0;i<r.length;i+=W){const k=r[i];let a=by.get(k);if(!a){a={t:[],x:[],y:[],f:[],ki:[],fl:[],h:[]};by.set(k,a);}a.t.push(r[i+1]);a.x.push(r[i+2]);a.y.push(r[i+3]);a.f.push(r[i+4]);a.ki.push(r[i+5]);a.fl.push(r[i+6]);a.h.push(r[i+8]);}return by;}
function metrics(R,a){const n=a.t.length,H=R.hero,hx=i=>H[i*3+1],hy=i=>H[i*3+2];const m={frames:n,drawn:0,flips:0,flipQuick:0,rev:0,radial:0,stutter:0,jumps:0,turn:0,zig:0,poseFlick:0,atk:0,idleNear:0};
 const busy=i=>(a.fl[i]&(1|2|64))!==0,hit=i=>(a.fl[i]&4)!==0,alive=i=>(a.fl[i]&32)!==0;
 const hitNear=(i,w)=>{for(let j=Math.max(0,i-w);j<=i;j++)if(hit(j))return true;return false;};
 const jump=new Uint8Array(n);for(let i=1;i<n;i++)if(Math.hypot(a.x[i]-a.x[i-1],a.y[i]-a.y[i-1])>.45){jump[i]=1;m.jumps++;}
 const jumpNear=(i,w)=>{for(let j=Math.max(1,i-w);j<=i;j++)if(jump[j])return true;return false;};
 {let lastF=-1,lastFlipT=-9;for(let i=0;i<n;i++){if(a.f[i]<0||!alive(i))continue;m.drawn++;if(lastF>=0&&a.f[i]!==lastF){m.flips++;if(a.t[i]-lastFlipT<.6)m.flipQuick++;lastFlipT=a.t[i];}lastF=a.f[i];}}
 const vx=new Float64Array(n),vy=new Float64Array(n),sp=new Float64Array(n);for(let i=8;i<n;i++){if(jumpNear(i,8))continue;vx[i]=(a.x[i]-a.x[i-8])/(8*DT);vy[i]=(a.y[i]-a.y[i-8])/(8*DT);sp[i]=Math.hypot(vx[i],vy[i]);}
 {let lastRev=-9;for(let i=20;i<n;i++){if(!alive(i)||busy(i)||busy(i-12))continue;if(sp[i]>.3&&sp[i-12]>.3){const c=(vx[i]*vx[i-12]+vy[i]*vy[i-12])/(sp[i]*sp[i-12]);if(c<-.3&&a.t[i]-lastRev>.3){lastRev=a.t[i];if(!hitNear(i,24))m.rev++;}}}}
 {let lastT=-9,lastS=0,lastTurnT=-9;for(let i=26;i<n;i++){let ok=true;for(let j=i-20;j<=i;j++)if(!alive(j)||busy(j)||hit(j)||jump[j]){ok=false;break;}if(!ok)continue;const ax=a.x[i]-a.x[i-8],ay=a.y[i]-a.y[i-8],bx=a.x[i-12]-a.x[i-20],by=a.y[i-12]-a.y[i-20],la=Math.hypot(ax,ay),lb=Math.hypot(bx,by);if(la<.07||lb<.07)continue;const ang=Math.atan2(bx*ay-by*ax,bx*ax+by*ay)*180/Math.PI;if(Math.abs(ang)<35||a.t[i]-lastT<.3)continue;lastT=a.t[i];m.turn++;const sg=ang>0?1:-1;if(lastS&&sg!==lastS&&a.t[i]-lastTurnT<1.6)m.zig++;lastS=sg;lastTurnT=a.t[i];}}
 {let lastSign=0;for(let i=10;i<n;i++){if(!alive(i)||busy(i)||jumpNear(i,10))continue;if(Math.hypot(hx(i)-hx(i-10),hy(i)-hy(i-10))>.02){lastSign=0;continue;}
   const d1=Math.hypot(a.x[i]-hx(i),a.y[i]-hy(i)),d0=Math.hypot(a.x[i-10]-hx(i-10),a.y[i-10]-hy(i-10)),vr=(d1-d0)/(10*DT);const s=vr>.25?1:vr<-.25?-1:0;if(!s)continue;if(lastSign&&s!==lastSign&&!hitNear(i,24))m.radial++;lastSign=s;}}
 {let seg=null,was=false;const mv=i=>{const v=Math.hypot(a.x[i]-a.x[i-3],a.y[i]-a.y[i-3])/(3*DT);was=v>.3?true:v<.1?false:was;return was;};const segs=[];for(let i=3;i<n;i++){if(!alive(i)||busy(i)||hit(i)||jumpNear(i,3)){if(seg){segs.push(seg);seg=null;}segs.push({brk:true});continue;}const v=mv(i);if(!seg||seg.v!==v){if(seg)segs.push(seg);seg={v,t0:a.t[i],t1:a.t[i]};}else seg.t1=a.t[i];}
  if(seg)segs.push(seg);for(let j=1;j<segs.length-1;j++){const s=segs[j],p=segs[j-1],q=segs[j+1];if(s.brk||p.brk||q.brk)continue;if(s.t1-s.t0<.25)m.stutter++;}}
 for(let i=1;i<n;i++){if((a.fl[i]&1)&&!(a.fl[i-1]&1))m.atk++;const d=Math.hypot(a.x[i]-hx(i),a.y[i]-hy(i));if(alive(i)&&!busy(i)&&d<3&&Math.hypot(a.x[i]-a.x[i-1],a.y[i]-a.y[i-1])<1e-4)m.idleNear+=DT;}
 {const src=i=>a.ki[i]<0?null:String(R.keys[a.ki[i]]).split('#')[0],cast=i=>(a.fl[i]&(2|64))!==0;let cur=null,prev=null,since=0,all=true;for(let i=0;i<n;i++){const s=src(i);if(!s||!alive(i))continue;if(cur===null){cur=s;since=a.t[i];all=cast(i);continue;}if(s!==cur){if(s===prev&&all&&cast(i)&&a.t[i]-since<.35)m.poseFlick++;prev=cur;cur=s;since=a.t[i];all=cast(i);}else if(!cast(i))all=false;}}
 m.secs=n*DT;return m;}
const KEYS=['turn','zig','rev','radial','stutter','flips','flipQuick','poseFlick','jumps','atk'];
function summarize(R,pick){const by=perEnemy(R),out={n:0,secs:0,noAtk:0,idleNear:0};for(const k of KEYS)out[k]=0;
 for(const en of R.info.enemies){if(pick&&!pick(en))continue;const a=by.get(en.k);if(!a||a.t.length<60)continue;const m=metrics(R,a);out.n++;out.secs+=m.secs;if(!m.atk)out.noAtk++;out.idleNear+=m.idleNear;for(const k of KEYS)out[k]+=m[k];}return out;}
function add(a,b){const o={...a};for(const k of Object.keys(b))o[k]=(o[k]||0)+b[k];return o;}
function per10(s){const o={n:s.n,noAtk:s.noAtk,standNear:s.secs?Math.round(100*s.idleNear/s.secs):0};for(const k of KEYS)o[k]=+(s[k]/Math.max(1,s.secs)*10).toFixed(2);o.score=+((s.zig+s.rev+s.radial+s.stutter+s.flipQuick+s.poseFlick)/Math.max(1,s.secs)*10).toFixed(2);return o;}
module.exports={perEnemy,metrics,summarize,add,per10,KEYS};
