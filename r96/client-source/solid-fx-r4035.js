// R4035 단단한 것만 입체로 (사용자 2026-12-31 03:12Z "너가 추천한방향으로 개선작업" — 먹 번짐·연기·피의 검기는 그림 그대로, 칼날·돌·얼음처럼 단단한 것만 3D 로 섞는다)
//  · 서하 R 의 얼음 기둥, 슬레이어 성혈검우의 십자검, 낙석의 바위와 바위 조각을 진짜 입체로 세운다. 땅의 금·언 바닥·피 튐·먼지는 예전 그림이 그대로 맡는다.
//  · 자리는 모두 때(나이)만으로 다시 계산한다(물리 계산·상태 없음). 그래서 멈춤·느린 시간·함께하기 친구 화면에서도 같은 모양이다. 게임 난수를 쓰지 않는다.
//  · 화가(skill-sig-r2401 · slayer-blood-passive-r947 · disaster-r330)가 그릴 때마다 ice()·sword()·boulder()·rubble() 를 부른다. 참이면 입체가 맡은 것이고, 거짓이면 예전 그림을 그린다(탑 완전 3D·끔·준비 전).
//  · 받는 파일이 없다(도형은 코드로 짓는다). 그리기 호출은 쓰는 동안만 최대 일곱, 안 쓸 때는 0.
//  · 십자검은 늘 똑바로 선다(세로축으로만 돈다). 영웅·몹을 앞에서 가리는 것은 옅어지고, 몸 바로 곁의 얼음은 낮게 자란다.
//  피해·판정·재사용 대기·소리는 그대로. 끄기: localStorage['storyworld.r4035.solid']='{"on":false}'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_SOLID_FX_R4035__)return;
const REV='R4035-solid-fx-2',KEY='storyworld.r4035.solid',LAYER=2,FACE=Math.PI/4,CAP=Object.freeze({crystal:72,sword:24,chunk:176,shade:64}),G=11;
const MAT=Object.freeze({ice:0,steel:1,rock:2,ember:3});
const {min,max,sin,cos,abs,floor,hypot,PI,sqrt,exp}=Math,TAU=PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);},fin=v=>typeof v==='number'&&Number.isFinite(v),O=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const rnd=n=>{const v=sin(n*127.1+311.7)*43758.5453;return v-floor(v);};
let on=true;try{if(JSON.parse(localStorage.getItem(KEY)||'null')?.on===false)on=false;}catch(_){}
const stats={ice:0,sword:0,rock:0,fallback:0,drawn:0,dropped:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,240);};
// ── 돌림 ── (x,y,z,w) 를 Q 에 쓴다
const Q=[0,0,0,1];
function turn(yaw,ax=1,az=0,ang=0){/* 세로축으로 yaw, 그다음 땅의 (ax,az) 축으로 ang */const s=sin(ang/2),c=cos(ang/2),Y=sin(yaw/2),C=cos(yaw/2);/* tilt*yaw */Q[0]=ax*s*C+0-az*s*Y;Q[1]=c*Y;Q[2]=az*s*C+ax*s*Y;Q[3]=c*C;return Q;}
function spin(ax,ay,az,ang){const l=hypot(ax,ay,az)||1,s=sin(ang/2)/l;Q[0]=ax*s;Q[1]=ay*s;Q[2]=az*s;Q[3]=cos(ang/2);return Q;}
// ── 튀는 조각 ── 던져진 뒤 t 초의 높이·간 거리 몫. 한 번 튀고 눕는다(닫힌 식)
const hop=[0,0];function toss(h0,vy,t){const t1=(vy+sqrt(vy*vy+2*G*h0))/G;if(t<=t1){hop[0]=max(0,h0+vy*t-G*t*t/2);hop[1]=t;return hop;}const v2=min(2.2,(G*t1-vy)*.28),t2=2*v2/G,s=t-t1;hop[0]=s<t2?max(0,v2*s-G*s*s/2):0;hop[1]=t1+min(s,t2)*.45;return hop;}
// put(도형, 재질, x, 높이, y, 너비, 키, 두께, 돌림, 씨, 사라짐 0~1, 진하기)
// ── 서하 R: 얼음 기둥 ── 둘레에 무리 지어 솟는다. 뒤(화면 위)는 크고 앞은 낮다.
const ICE=Object.freeze({grow:.15,span:.15,crack:1.425,end:1.9});
const plans=new Map(),ice1=(x,y,h,q,front,main)=>Object.freeze({x,y,h,w:h*(.86+.34*rnd(q+4))*(main?.92:1.14),lean:main?.03+.10*rnd(q+3):.08+.18*rnd(q+3),dir:Math.atan2(y,x)+(rnd(q+5)-.5)*.9,yaw:rnd(q+6)*TAU,late:.01+.07*rnd(q+7)+(main?0:.025),front,seed:floor(rnd(q+8)*97),parts:h>1.1?4:3});
function icePlan(seed,low){const k=(seed|0)%64+(low?1000:0);let L=plans.get(k);if(L)return L;L=[];const s=(seed|0)%64*17+3,groups=low?8:9;let n=0;
 for(let g=0;g<groups;g++){const a=(g+.5+(rnd(s+g*3.1)-.5)*.7)/groups*TAU,r=.64+.24*rnd(s+g*5.7),front=clamp((cos(a)+sin(a))/Math.SQRT2*.5+.5)/* 0 뒤 1 앞 */,tall=min(mix(2.12,.74,sm(.10,.80,front))*mix(.74,1.10,rnd(s+g*7.9)),front>.8?.74:9),m=low?1+(g&1):2+(rnd(s+g*2.3)>.4?1:0);
  for(let i=0;i<m;i++){const q=s+g*31+i*11.3,main=i===0,b=a+(main?0:(i%2?1:-1)*(.17+.12*rnd(q))),rr=r+(main?0:(rnd(q+1)-.5)*.26),h=main?tall:tall*mix(.42,.70,rnd(q+2));
   L.push(ice1(cos(b)*rr,sin(b)*rr,h,q,front,main));n++;}}
 for(let i=0;i<(low?7:15);i++){/* 바닥 안쪽에 흩어진 낮은 떨기 */const q=s+900+i*13.7,a=(i+rnd(q)*.9)*2.39996,r=.30+.52*rnd(q+1),f=clamp((cos(a)+sin(a))/Math.SQRT2*.5+.5);L.push(ice1(cos(a)*r,sin(a)*r,min(mix(1.0,.76,f)*(.78+.40*rnd(q+2)),.74),q,f,false));}
 L=Object.freeze(L);plans.set(k,L);return L;}
const back=t=>{t=clamp(t);const c=1.9,u=t-1;return(1+(c+1)*u*u*u+c*u*u)*sm(0,.34,t);};/* 살짝 넘쳤다 제 키로 */
// 몸 곁이면 낮게(0 = 몸 자리, 1 = 멀다)
const room4=(x,y,B)=>{let d=9;for(const b of B)d=min(d,hypot(x-b.x,y-b.y));return sm(.34,.80,d);};
function icePose(put,o,age){const R=o.r,B=o.bodies||[];if(!(age>=0)||age>=ICE.end)return;for(const c of icePlan(o.seed,o.low)){const x=o.x+c.x*R,y=o.y+c.y*R,far=room4(x,y,B),h=c.h*mix(.24,1,far),w=c.w*mix(.45,1,far),up=back((age-ICE.grow-c.late)/ICE.span),t=age-ICE.crack-c.late*.45;if(age<ICE.grow+c.late)continue;
  const lx=cos(c.dir),ly=sin(c.dir);
  if(t<0){const warn=sm(-.10,0,t),shake=warn*sin(age*95+c.seed)*.012;put('crystal',MAT.ice,x+shake,0,y-shake,w*mix(.55,1,clamp(up)),h*max(.02,up),w*mix(.55,1,clamp(up)),turn(c.yaw,ly,-lx,c.lean),c.seed,0,1);if(c.h>.5)put('shade',0,x-.05,0,y+.05,w*1.15*min(1,up),1,w*1.15*min(1,up),turn(0),0,0,.30);continue;}
  const T=ICE.end-ICE.crack-c.late*.45;for(let i=0;i<c.parts;i++){const q=c.seed*3.7+i*19.1,f=(i+.5)/c.parts,h0=h*f*cos(c.lean),a=c.dir+(rnd(q)-.5)*4.4,hx=h*f*sin(c.lean),ow=w*.40*rnd(q+8)*f,v=.9+1.5*rnd(q+1),vy=.2+2.2*rnd(q+2),[z,s0]=toss(h0,vy,t),s=.5*(1-exp(-5*s0)),big=1-.55*f,k=(.035+.085*h)*big*(1.0+.5*rnd(q+3));
   put('chunk',MAT.ice,x+lx*hx+cos(a)*(ow+v*s),z+k*.25,y+ly*hx+sin(a)*(ow+v*s),k,max(k*2.0,h/c.parts*.55),k*.42,spin(rnd(q+4)-.5,rnd(q+5)-.5,rnd(q+6)-.5,q+t*(7+9*rnd(q+7))),q%97,sm(T*.55,T,t),1);}}}
// ── 슬레이어 성혈검우: 십자검 ── 세로축으로만 돈다(정십자)
/* 깊이 박히고(가로대가 몹 머리 위로 솟지 않게), 먼저 꽂힌 것부터 땅으로 꺼진다 — 녹이지 않으므로 공중에 남는 조각이 없다 */
const SWORD=Object.freeze({drop:4.2,sink:.24,stay:.27,each:.04,pull:.17});
function swordPose(put,o){const q=(o.i|0)*7.3+1,H=o.h,w=H;/* 십자가는 늘 똑바로: 카메라 정면만 본다 */
 if(!(o.since>=0)){const k=clamp(o.k),z=(1-k*k)*o.drop;put('sword',MAT.steel,o.x,z,o.y,w,H,w,turn(FACE),q,0,sm(0,.15,k));put('shade',0,o.x,0,o.y,.30+.35*k,1,.30+.35*k,turn(0),0,0,.40*k);return;}
 const t=o.since,end=SWORD.stay+SWORD.each*min(6,o.i|0),out=clamp((t-end+SWORD.pull)/SWORD.pull),down=out*out;if(t>=end)return;const jolt=sin(t*62)*exp(-t*13)*.014;put('sword',MAT.steel,o.x,H*(jolt-SWORD.sink*sm(0,.05,t)-(1-SWORD.sink)*down),o.y,w,H,w,turn(FACE),q,0,1);put('shade',0,o.x-.03,0,o.y+.03,.62,1,.62,turn(0),0,0,.42*(1-down));}
// ── 낙석 ── 돌며 떨어진 바위가 깨져 조각으로 튀고, 구르다 눕고, 끝에 땅으로 꺼진다
const ROCK=Object.freeze({size:.56,parts:6,partsLow:4});
/* 부딪칠 때 먼지: 처음부터 크게, 첫 .15초가 가장 진하고 1.1초에 걷힌다 */
function dust(v){const g=1-clamp(v/.45);return {size:1.45+1.35*(1-g*g*g),a:.95*Math.pow(1-clamp((v-.15)/.95),1.4)};}
function boulderPose(put,o){const u=clamp(o.u),q=o.seed*13.7+2,k=o.r*ROCK.size/.9*(1+.16*sin(q)),z=(1-u*u)*o.drop+k*.55;put('chunk',MAT.rock,o.x,z,o.y,k,k*.94,k*1.04,spin(rnd(q)-.3,.35,rnd(q+1)-.6,(1-u)*7+q),q%97,0,1);put('shade',0,o.x,0,o.y,k*(1.3+2.1*u),1,k*(1.3+2.1*u),turn(0),0,0,.16+.40*u);
 if(!o.low)for(let i=0;i<3;i++){/* 뒤따르는 잔돌 */const r=q+i*7.1,d=.35+.35*i,p=k*(.14+.09*rnd(r)),zz=z+d+k;if(u<.97)put('chunk',MAT.rock,o.x+(rnd(r+1)-.5)*k*1.5,zz,o.y+(rnd(r+2)-.5)*k*1.5,p,p,p,spin(rnd(r+3)-.5,1,rnd(r+4)-.5,u*15+r),r%97,0,sm(.08,.25,u));}}
function rubblePose(put,o){const t=o.since,L=o.life,q=o.seed*13.7+2,k=o.r*ROCK.size/.9*(1+.16*sin(q)),N=o.low?ROCK.partsLow:ROCK.parts,B=o.bodies||[];if(!(t>=0)||t>=L)return;const onBody=room4(o.x,o.y,B)<.5,S=[];
 for(let i=0;i<N;i++)S.push(k*(i===0&&!onBody?.78:mix(.24,.50,rnd(q+i*9.7+3))));
 for(let i=0;i<N;i++){const r=q+i*9.7,core=i===0&&!onBody,s=S[i];let rank=0;for(let j=0;j<N;j++)if(S[j]>s||(S[j]===s&&j<i))rank++;/* 작은 것부터 꺼진다 */
  const end=rank<3?L-.14*rank:min(L,1.99-.01*(rank-3)),out=sm(end-(rank<3?.36:.18),end,t);if(t>=end)continue;
  const a=(i+rnd(r)*.8)/(N-1)*TAU,v=core?0:(onBody?1.9:1.2)+1.9*rnd(r+1),vy=core?0:1.8+2.8*rnd(r+2),[z,d]=toss(core?0:k*.5,vy,t),roll=min(t,.62),x=o.x+cos(a)*v*d*.8,y=o.y+sin(a)*v*d*.8;
  put('chunk',MAT.rock,x,z+s*(core?.30:.42)-out*s*1.9,y,s,s*(core?.80:.86),s*1.08,spin(rnd(r+4)-.5,.6*rnd(r+5),rnd(r+6)-.5,q+i+(core?0:roll*(6+7*rnd(r+7)))),r%97,0,1);if(s>k*.26)put('shade',0,x,0,y,s*2.7,1,s*2.7,turn(0),0,0,.42*(1-out)*clamp(1-z*.7));}}
// ── 도형 ── 면마다 납작한 빛, 진짜 모서리에만 먹선(aE)
function shape(faces,center){/* 면의 keep[i]=0 이면 i 번째 변에는 먹선을 긋지 않는다 */const P=[],N=[],E=[],S=[],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=v=>{const l=hypot(...v)||1;return v.map(c=>c/l);};
 for(let f of faces){const m0=f.length;let kp=f.keep||f.map(()=>1),n=nm(cr(sub(f[1],f[0]),sub(f[2],f[0])));const mid=f.reduce((m,p)=>m.map((c,i)=>c+p[i]/f.length),[0,0,0]),c=center(mid);if(n[0]*(mid[0]-c[0])+n[1]*(mid[1]-c[1])+n[2]*(mid[2]-c[2])<0){f=[...f].reverse();kp=kp.map((_,i)=>kp[(2*m0-2-i)%m0]);n=n.map(v=>-v);}
  for(let i=1;i<f.length-1;i++){const t=[f[0],f[i],f[i+1]],first=i===1,last=i===f.length-2;/* 부채꼴의 안쪽 금은 모서리가 아니다 */t.forEach((p,j)=>{P.push(...p);N.push(...n);S.push(...nm(sub(p,center(p))));const e=[0,0,0];e[j]=1;if(!kp[i])e[0]=1;if(!last||!kp[m0-1])e[1]=1;if(!first||!kp[0])e[2]=1;E.push(...e);});}}
 return {P,N,E,S,tris:P.length/9};}
const inked=(f,...k)=>{f.keep=k;return f;};
function crystalShape(){/* 한 뿌리에서 갈라져 나온 뾰족한 갈래 넷 */const all={P:[],N:[],E:[],S:[],tris:0};
 for(const [bx,bz,tx,ty,tz,r,n,tw] of[[0,0,.06,1,.03,.205,5,.3],[.13,-.04,.50,.62,-.17,.150,4,.9],[-.12,.06,-.42,.74,.18,.155,4,.2],[.03,.14,.16,.46,.50,.140,4,1.2]]){const ax=t=>[mix(bx,tx,t),ty*t,mix(bz,tz,t)],ring=(t,k)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU+tw,q=k*(1+.20*((i*2)%3-1)),c=ax(t);return[c[0]+cos(a)*q,c[1]+(t>0?.05*ty*((i*3)%4/2-.75):0),c[2]+sin(a)*q];}),A=ring(0,r*.84),B=ring(.24,r),tip=ax(1),F=[];
  for(let i=0;i<n;i++){const j=(i+1)%n;F.push(inked([A[i],B[i],B[j]],1,0,0),inked([A[i],B[j],A[j]],0,1,0),inked([B[i],tip,B[j]],1,1,0));}const q=shape(F,p=>ax(clamp(p[1]/ty)*.97+.005));for(const k of['P','N','E','S'])all[k].push(...q[k]);all.tris+=q.tris;}return all;}
function chunkShape(SEED=40){/* 여러 평면으로 깎은 돌: 면마다 큰 네모를 다른 평면들로 잘라 낸다(모서리가 진짜 모서리뿐) */const C=13,pl=Array.from({length:C},(_,i)=>{const z=1-2*(i+.5)/C,a=i*2.399963+1.3*rnd(i*5.1+SEED),r=sqrt(1-z*z);return[r*cos(a),z,r*sin(a),.50+.46*rnd(i*3.3+5+SEED)];}),F=[],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 for(const p of pl){const u0=abs(p[1])<.9?[0,1,0]:[1,0,0],cx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n=v=>{const l=hypot(...v);return v.map(c=>c/l);},u=n(cx(u0,p)),v=cx(p,u);let f=[[-3,-3],[3,-3],[3,3],[-3,3]].map(([a,b])=>[0,1,2].map(i=>p[i]*p[3]+u[i]*a+v[i]*b));
  for(const q of pl){if(q===p)continue;const o=[];for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],da=dot(a,q)-q[3],db=dot(b,q)-q[3];if(da<=1e-9)o.push(a);if((da<-1e-9&&db>1e-9)||(da>1e-9&&db<-1e-9)){const t=da/(da-db);o.push(a.map((c,k)=>c+(b[k]-c)*t));}}f=o;if(f.length<3)break;}if(f.length>2)F.push(f.map(p=>[p[0]*.80,p[1]*1.18,p[2]*.98]));}/* 한쪽으로 길게 눌린 바위 */
 return shape(F,()=>[0,0,0]);}
function swordShape(){/* 키 1, 칼끝이 땅(0). 그림 시트(R947)와 같은 비례: 가로대 .80, 자루 끝 1 */const F=[],loft=(rows,sec)=>{for(let k=0;k<rows.length-1;k++){const a=sec(rows[k]),b=sec(rows[k+1]),n=a.length;for(let i=0;i<n;i++){const j=(i+1)%n;F.push(inked([a[i],b[i],b[j],a[j]],0,0,0,0));}}},cap=(r,sec)=>F.push(sec(r));
 const blade=([y,w,d])=>[[-w,y,0],[-w*.34,y,d],[w*.34,y,d],[w,y,0],[w*.34,y,-d],[-w*.34,y,-d]];const B=[[0,.004,.003],[.12,.040,.015],[.36,.054,.021],[.62,.060,.024],[.775,.059,.024]];loft(B,blade);
 const box=(x0,x1,y0,y1,d)=>{const a=[[x0,y0,-d],[x1,y0,-d],[x1,y1,-d],[x0,y1,-d]],b=a.map(p=>[p[0],p[1],d]);F.push(a,b,[a[0],a[1],b[1],b[0]],[a[1],a[2],b[2],b[1]],[a[2],a[3],b[3],b[2]],[a[3],a[0],b[0],b[3]]);};
 /* 가로대: 끝이 벌어진다 */const bar=([x,h,d])=>[[x,.80-h,-d],[x,.80-h,d],[x,.80+h,d],[x,.80+h,-d]],U=[[-.205,.047,.026],[-.150,.018,.020],[-.062,.020,.024],[0,.044,.036],[.062,.020,.024],[.150,.018,.020],[.205,.047,.026]];loft(U,bar);cap(U[0],bar);cap(U[6],bar);
 box(-.021,.021,.826,.93,.020);const pom=([y,r])=>Array.from({length:6},(_,i)=>[cos(i/6*TAU)*r,y,sin(i/6*TAU)*r]);const Pm=[[.925,.018],[.950,.035],[.976,.035],[1,.010]];loft(Pm,pom);cap(Pm[3],pom);
 return shape(F,p=>p[1]<.77?[0,p[1],0]:p[1]>.829?[0,min(p[1],.965),0]:[clamp(p[0],-.17,.17),.80,0]);}
const VERT=`attribute vec4 aI;attribute vec3 aE;attribute vec3 aS;uniform vec2 uRes;uniform float uInk;varying vec3 vP;varying vec3 vN;varying vec3 vE;varying vec4 vI;varying float vY;varying float vK;
void main(){vP=position;vE=aE;vI=aI;mat3 M=mat3(instanceMatrix);vec3 q=vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2]));vN=normalize(M*(normal/q));vK=clamp(length(M[0])*4.5,.4,1.)*(aI.x<.5?1.:.5);/* 작은 것은 먹선도 가늘게, 쇠와 돌은 절반 */vec4 w=instanceMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;
 if(uInk>0.){vec2 n=(projectionMatrix*viewMatrix*vec4(M*(aS/q),0.)).xy*uRes;float l=length(n);if(l>0.)gl_Position.xy+=n/l*uInk*vK*2./uRes*gl_Position.w;}}`;
const FRAG=`uniform float uInk;uniform float uT;uniform float uDim;varying vec3 vP;varying vec3 vN;varying vec3 vE;varying vec4 vI;varying float vY;varying float vK;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){float mat=vI.x,seed=vI.y;if(vY<-.004)discard;vec3 sp=mat>.5&&mat<1.5?vP*vec3(16.,9.,16.):mat<.5?vP*vec3(2.1,4.5,2.1):vP*2.6;sp+=seed*3.1;float n1=ns(sp),n2=ns(sp*2.7+9.);float d=n1*.62+n2*.38;
 if(vI.z>0.&&d<vI.z*1.08-.04)discard;float burn=vI.z>0.?1.-smoothstep(0.,.10,d-(vI.z*1.08-.04)):0.;
 vec3 L=normalize(vec3(-.14,.75,.636)),V=normalize(vec3(.61,.50,.61));vec3 N=normalize(vN);float lam=dot(N,L)+(n2-.5)*.22;float k=smoothstep(-.12,.10,lam)*.5+smoothstep(.46,.64,lam)*.5;
 vec3 e=vE/max(fwidth(vE),vec3(1e-5));float ed=1.-smoothstep(.55,1.45,min(e.x,min(e.y,e.z)));vec3 c,ink;
 if(mat<.5){ink=vec3(.085,.235,.30);vec3 lo=vec3(.33,.57,.63),mi=vec3(.58,.83,.86),hi=vec3(.92,.99,.98);c=k<.5?mix(lo,mi,k*2.):mix(mi,hi,k*2.-1.);c=mix(c*vec3(.74,.84,.95),c,smoothstep(.0,.45,vP.y));
  /* 속의 금과 갇힌 빛 */float cr=abs(ns(vec3(vP.xz*2.4,vP.y*6.)+seed)-.5);c=mix(c,vec3(.93,.99,1.),(1.-smoothstep(.0,.05,cr))*.55);c+=vec3(.05,.10,.14)*smoothstep(.55,1.,vP.y)*(1.-k);float g=pow(max(0.,dot(reflect(-L,N),V)),14.);c=mix(c,vec3(1.),g*.75);c=mix(c,vec3(.92,.97,1.),(1.-smoothstep(.0,.16,vP.y+(n1-.5)*.16))*.55);c=mix(c,vec3(1.),burn*.8);ed*=.72;}
 else if(mat<1.5){ink=vec3(.17,.022,.04);bool hilt=vP.y>.768;vec3 lo=vec3(.17,.165,.20),mi=vec3(.45,.45,.50),hi=vec3(.86,.87,.90);if(hilt){lo=vec3(.055,.045,.055);mi=vec3(.165,.140,.150);hi=vec3(.42,.38,.38);}
  c=k<.5?mix(lo,mi,k*2.):mix(mi,hi,k*2.-1.);float g=pow(max(0.,dot(reflect(-L,N),V)),10.);c*=.80+.38*n1;c=mix(c,vec3(.97,.97,1.),g*(hilt?.22:.55));
  if(!hilt){/* 가운데 홈은 어둡고, 날은 가늘게 빛난다 */float fu=1.-smoothstep(.007,.013,abs(vP.x));c=mix(c,vec3(.13,.11,.14),fu*step(.10,vP.y)*.75);}
  /* 피: 자루 밑에서 홈을 타고 흘러내린다. 날의 셋 가운데 하나쯤만 덮는다. 손잡이는 마른 피 */float run=ns(vec3(vP.x*34.,vP.y*3.0+uT*.9,seed))*.8+.34*smoothstep(.30,.77,vP.y)+.16*(1.-smoothstep(.0,.035,abs(vP.x)));float bl=hilt?smoothstep(.52,.74,n1*.7+n2*.3)*.7:smoothstep(.74,.82,run);vec3 bc=hilt?vec3(.20,.018,.035)+.10*k:mix(vec3(.26,.006,.03),vec3(.62,.045,.09),k*.75+.25*n2);c=mix(c,bc,bl*.92);c+=vec3(.9,.45,.42)*g*bl*.25;
  float rim=ed*smoothstep(.35,.75,lam);if(hilt)c=mix(c,vec3(.56,.50,.49),rim*.55);ed*=.5;}
 else{ink=vec3(.05,.052,.05);vec3 lo=vec3(.105,.118,.114),mi=vec3(.285,.312,.292),hi=vec3(.525,.545,.490);c=k<.5?mix(lo,mi,k*2.):mix(mi,hi,k*2.-1.);float n3=ns(vP*vec3(9.,3.6,9.)+seed),n4=ns(vP*19.+seed);c*=.50+.50*n1+.36*n3+.20*n4;/* 결 */float cr=abs(ns(vP*vec3(3.2,1.3,3.2)+seed*5.)-.5);c=mix(c,ink,(1.-smoothstep(.0,.045,cr))*.55);
  /* 닳은 모서리: 빛 쪽은 밝게 부서지고 그늘 쪽만 먹선 */float wear=ed*smoothstep(.10,.55,lam)*smoothstep(.34,.60,n4*.6+n3*.4);c=mix(c,vec3(.68,.68,.60),wear*.6);if(mat>2.5)c=mix(c,vec3(1.,.42,.12),(1.-smoothstep(.0,.10,cr))*.9);ed*=.5*(1.-smoothstep(.0,.5,lam)*.8);}
 c=mix(c,ink,ed*.85*vK);if(uInk>0.)c=ink;gl_FragColor=vec4(c*uDim,vI.w);}`;
const SFRAG='varying vec2 vU;varying float vA;void main(){float d=length(vU);float a=vA*(1.-smoothstep(.15,1.,d));if(a<.004)discard;gl_FragColor=vec4(.02,.018,.03,a);}',SVERT='attribute vec4 aI;varying vec2 vU;varying float vA;void main(){vU=position.xz*2.;vA=aI.w;vec4 w=instanceMatrix*vec4(position,1.);w.y=.02;gl_Position=projectionMatrix*viewMatrix*w;}';
// ── 화면에 세우기 ──
let host=null,X=null,seen=-1e9,shapes=null;const now=()=>typeof performance!=='undefined'?performance.now():Date.now();
const SHAPES=()=>shapes||(shapes={crystal:crystalShape(),sword:swordShape(),chunk:chunkShape()});
function build(r){const T=r.T,S=SHAPES(),u={uRes:{value:new T.Vector2(960,540)},uT:{value:0},uDim:{value:1}},mat=ink=>new T.ShaderMaterial({uniforms:{...u,uInk:{value:ink}},vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthTest:true,depthWrite:!ink,side:ink?T.BackSide:T.FrontSide,toneMapped:false}),body=mat(0),line=mat(1.25),M={},all=[];
 const inst=(name,geo,m,order,cap,A,mt)=>{const o=new T.InstancedMesh(geo,m,cap);if(mt)o.instanceMatrix=mt;else o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.name='r4035-'+name;o.count=0;o.visible=false;o.frustumCulled=false;o.renderOrder=order;o.layers.set(LAYER);o.castShadow=o.receiveShadow=false;Object.assign(o.userData,{r1055Skip:true,r451:true,presentationOnly:true,r4035:true});all.push(o);return o;};
 for(const k of['crystal','sword','chunk']){const g=new T.BufferGeometry(),q=S[k],A=new T.InstancedBufferAttribute(new Float32Array(CAP[k]*4),4);A.setUsage(T.DynamicDrawUsage);g.setAttribute('position',new T.Float32BufferAttribute(q.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(q.N,3));g.setAttribute('aE',new T.Float32BufferAttribute(q.E,3));g.setAttribute('aS',new T.Float32BufferAttribute(q.S,3));g.setAttribute('aI',A);const a=inst(k,g,body,4,CAP[k]),b=inst(k+'-ink',g,line,5,CAP[k],A,a.instanceMatrix);M[k]={a,b,A,n:0};}
 {const g=new T.PlaneGeometry(1,1);g.rotateX(-PI/2);const A=new T.InstancedBufferAttribute(new Float32Array(CAP.shade*4),4);A.setUsage(T.DynamicDrawUsage);g.setAttribute('aI',A);M.shade={a:inst('shade',g,new T.ShaderMaterial({vertexShader:SVERT,fragmentShader:SFRAG,transparent:true,depthTest:true,depthWrite:false,toneMapped:false}),3,CAP.shade),b:null,A,n:0};}
 const o={r,T,M,all,u,m:new T.Matrix4(),p:new T.Vector3(),q:new T.Quaternion(),s:new T.Vector3()};for(const q of all)r.scene.add(q);
 try{/* 첫 시전 때 끊기지 않게 셰이더를 미리 짓는다 */const g=new T.Group();for(const q of all)q.visible=true;for(const q of all)g.add(q);r.renderer.compile(g,r.camera,r.scene);for(const q of all){q.visible=false;r.scene.add(q);}}catch(e){fail(e);for(const q of all){q.visible=false;r.scene.add(q);}}
 return o;}
const list=[];let spent=true,lastT=NaN;
function add(e){if(spent){list.length=0;spent=false;}if(list.length<48)list.push(e);else stats.dropped++;return true;}
// 앞에서 몸을 가리는 것은 옅게: 화면에서 겹치고 카메라 쪽에 있을 때
/* h = 물건 꼭대기 높이, h0 = 바닥 높이. 화면에서 앞뒤 1칸 = 높이 .68칸, 몸 키 1.855 */
function veil(x,h,y,w,B,h0=0){let a=1;for(const b of B){const f=(x+y-b.x-b.y)/Math.SQRT2,s=abs(x-y-b.x+b.y)/Math.SQRT2;if(f>.02&&f*.68<h&&h0<f*.68+1.855&&s<w+.34)a=min(a,mix(b.hero?.40:.62,1,sm(w+.12,w+.34,s)));}return a;}
function flush(r){if(r!==host){host=r;X=null;}if(!X){if(!r.T||!r.scene)return;X=build(r);}seen=now();const t=O(()=>time,0);if(spent&&t!==lastT)list.length=0;spent=true;lastT=t;const M=X.M;for(const k in M)M[k].n=0;
 if(list.length){X.r.renderer.getDrawingBufferSize?.(X.u.uRes.value);X.u.uT.value=t%1000;const B=bodies();let low=null;
  const put=(k,mat,x,h,y,sx,sy,sz,q,seed,dis,a)=>{const m=M[k];if(!(a>.01)||!(sx>0&&sy>0)||!fin(x+y+h))return;if(m.n>=CAP[k]){stats.dropped++;return;}if(k!=='shade'){const v=veil(x,h+sy,y,sx*(k==='sword'?.12:k==='crystal'?.36:1),B,k==='chunk'?h-sy:h);a*=mat===MAT.rock?mix(v,1,sm(.35,.9,h-sy)):v;/* 돌은 하늘에 있는 동안 비치지 않는다 */}X.p.set(x,h,y);X.q.set(q[0],q[1],q[2],q[3]);X.s.set(sx,sy,sz);X.m.compose(X.p,X.q,X.s);X.m.toArray(m.a.instanceMatrix.array,m.n*16);const A=m.A.array,i=m.n++*4;A[i]=mat;A[i+1]=seed;A[i+2]=dis;A[i+3]=a;};
  for(const e of list)try{e.f(put,e,e.age);}catch(err){fail(err);}}
 for(const k in M){const m=M[k];for(const o of[m.a,m.b])if(o){o.count=m.n;o.visible=m.n>0;if(o.parent!==r.scene)r.scene.add(o);}if(m.n){m.a.instanceMatrix.needsUpdate=true;m.A.needsUpdate=true;stats.drawn+=m.n;}}}
const taken=new WeakSet();
function wrapFn(fn){const w=function(...a){try{if(this?.T&&this.scene&&this.commands&&this.__r4035!==a[0]){this.__r4035=a[0];flush(this);}}catch(e){fail(e);}try{return fn.apply(this,a);}finally{if(this)this.__r4035=undefined;}};for(const k of Object.keys(fn))try{w[k]=fn[k];}catch(_){}return w;}
function hook(t){if(!t||taken.has(t)||typeof t.render!=='function')return;taken.add(t);t.render=wrapFn(t.render);}
function arm(){try{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three,p=r?Object.getPrototypeOf(r):window.StoryPhase1?.ThreeRenderer?.prototype;hook(p);if(r&&Object.prototype.hasOwnProperty.call(r,'render'))hook(r);}catch(e){fail(e);}}
// ── 화가들이 부르는 창구 ──
const low=()=>O(()=>!!settings.lowFx,false)===true;
// 방금까지 쿼터뷰가 그려지고 있을 때만(탑 완전 3D·멈춘 렌더러에서는 예전 그림)
const ready=()=>on&&!!X&&!host?.failure&&now()-seen<600&&O(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,false)!==true;
const tall=()=>O(()=>actorHeight(),66)/1.855;/* 땅에서 위로 1칸 = 화면 몇 px (3D 몸 키 1.855 = actorHeight) */
function bodies(){const B=[];try{if(player&&player.hp>0)B.push({x:player.x,y:player.y,hero:true});}catch(_){}try{for(const e of room.enemies)if(e&&e.hp>0&&e.visible!==false&&B.length<40&&fin(e.x+e.y))B.push({x:e.x,y:e.y,hero:false});}catch(_){}return B;}
const near=(B,x,y,r)=>B.filter(b=>hypot(b.x-x,b.y-y)<r);
const no=()=>{stats.fallback++;return false;};
/* px = 땅 그림의 반지름(화면 px) */
function ice(x,y,px,age,seed=0){if(!ready()||!fin(x+y+px+age))return no();const a=project(x+.5,y-.5),b=project(x-.5,y+.5),r=px/max(1,hypot(a.x-b.x,a.y-b.y)/Math.SQRT2);stats.ice++;return add({f:icePose,x,y,r,age,seed,low:low(),bodies:near(bodies(),x,y,r+1)});}
/* k = 떨어지는 몫 0~1, since = 꽂힌 뒤 초(떨어지는 중이면 -1), px = 칼 키 */
function sword(x,y,k,since,px,i=0){if(!ready()||!fin(x+y+px))return no();const u=tall();stats.sword++;return add({f:swordPose,x,y,k,since,h:px/u,drop:SWORD.drop*O(()=>actorHeight(),66)/u,i,low:low(),age:0});}
function boulder(x,y,u,r,seed,px){if(!ready()||!fin(x+y+u+r+seed))return no();stats.rock++;return add({f:boulderPose,x,y,u,r,seed,drop:px/tall(),low:low(),age:0});}
function rubble(x,y,since,life,r,seed){if(!ready()||!fin(x+y+since+life+r+seed))return no();stats.rock++;return add({f:rubblePose,x,y,since,life,r,seed,low:low(),bodies:near(bodies(),x,y,1.6),age:0});}
if(typeof setInterval==='function')setInterval(arm,500);arm();
window.__STORYWORLD_SOLID_FX_R4035__=Object.freeze({revision:REV,CAP,MAT,ICE,SWORD,ROCK,ready,ice,sword,boulder,rubble,dust,
 pure:Object.freeze({icePlan,icePose,swordPose,boulderPose,rubblePose,veil,toss:(h,v,t)=>[...toss(h,v,t)],shapes:SHAPES}),
 set:v=>{on=v!==false;if(!on){list.length=0;spent=true;}try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return on;},
 inspect:()=>({revision:REV,on,ready:ready(),live:list.length,meshes:X?Object.fromEntries(Object.entries(X.M).map(([k,m])=>[k,m.n])):null,calls:X?X.all.filter(o=>o.visible).length:0,tris:Object.fromEntries(Object.entries(SHAPES()).map(([k,s])=>[k,s.tris])),stats:{...stats},lastError,GPU:false})});
})();
