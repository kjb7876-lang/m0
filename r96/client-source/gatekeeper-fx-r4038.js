// R4038 문지기 싸움의 이펙트 — 첫 보스 '뿌리의 문지기'와 환도의 기준 싸움(R4093)에서만 켜진다. 사용자 2026-12-31 "다크소울이나 하데스쪽느낌으로 가자"
//  · 까닭(이어 찍은 그림): 벨 때마다 문지기 몸 위에 붉은 타격 그림(R2400), 먹 휩쓸기 두세 겹(R945), 껍질 자국(R2464), 파편(R3791)이 함께 얹혀 맞는 몸짓도 예고 몸짓도 안 보였다.
//  ① 문지기 몸 위에서는 그림을 걷는다: 닿는 순간만 옅게 보이고 .12초면 비며, 예고 동안에는 늘 비어 있다(자리로 재므로 몸 밖은 그대로. R4037 의 두 번째 자리).
//  ② 새로 베면 앞 띠는 바로 사라진다. 이어 벨수록 심지(R4036)만 커진다. 문지기가 예고하는 동안에는 심지도 그 몸 위에서 옅다.
//  ③ 문지기의 큰 공격 둘(쓸기 sweep·내려찍기 crush): 뿌리 팔이 지나간 자리에 먹 띠 하나. 닿는 순간에만 보이고 .2초 안에 사라진다. 내려찍기는 땅에서 입체 돌(R4035)이 튄다.
//  ④ 받아치기에 성공하면 짧은 쇠불꽃 하나(.18초).
//  R4039: 둘만의 싸움(R4093)을 넓힌 보스들에서도(크기는 CFG.more, 없으면 CFG.other) ①②④를 켠다. ③과 그것을 위해 지우는 공격 그림은 문지기만.
//  R4093 이 없거나 꺼졌으면 아무것도 하지 않는다. 판정·피해·시간·적의 값은 읽기만 한다. 끄기: localStorage['storyworld.r4038.fx']='off'
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_GATEKEEPER_FX_R4038__)return;const Q=window.__STORYWORLD_HERO_SHADE_R1617__?.kit;if(!Q)return;
const REV='R4038-gatekeeper-fx-4',KEY='storyworld.r4038.fx',{G,clamp}=Q,{hypot,min,max,sin,cos,floor}=Math,fin=Number.isFinite;
const CFG=Object.freeze({veil:Object.freeze({link:.82,hit:.15,full:.92,from:.03,to:.12}),core:Object.freeze({tell:.22,open:.9}),grow:Object.freeze({step:.088,top:5,open:.12,link:1.5,one:.16}),band:.18,
 arm:Object.freeze({sweep:.12,crush:.13,from:.045,late:.16,gone:.2,life:.13,finger:.3,wide:.72,fast:.25,still:.15,least:.5,quick:25}),stone:Object.freeze({life:1.5,twin:Object.freeze([[1.75,.1,.52],[2.05,-.34,.36]]),at:Object.freeze([[1.6,0,.95],[2.2,.36,.72],[2.1,-.42,.62]])}),spark:.18,
 /* 문지기 몸: 화면에 보이는 키와 반폭(칸) */body:Object.freeze({tall:2.75,wide:1.08}),/* 문지기 방식으로 넓힌 보스(R4093 표): 몸 위에서 먹과 타격 그림을 걷는 것만. 뿌리 팔의 띠와 돌은 문지기만 */more:Object.freeze({'mb-dist01':Object.freeze({tall:2.9,wide:1.25}),'mb-dist02':Object.freeze({tall:3,wide:1.35}),'mb-dist03':Object.freeze({tall:2.9,wide:1.15}),'mb-dist04':Object.freeze({tall:3,wide:1.2})}),/* 표에 없는 보스 */other:Object.freeze({tall:2.9,wide:1.2})});
const step=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
// 몸 위에서 덜어 내는 몫(0 그대로 ~ 1 모두). age = 마지막으로 벤 뒤 초, n = 이어 벤 차례(첫 칼과 다섯째 깊은 칼만 크게 보인다)
const veil=(age,tell,n=1)=>{const V=CFG.veil,h=n>1&&n%5?V.link:V.hit;return tell||!(age>=0)?V.full:h+(V.full-h)*step(V.from,V.to,age);};
const coreOver=tell=>tell?CFG.core.tell:CFG.core.open;
const grow=(n,open)=>{const g=CFG.grow;return 1+g.step*(clamp(fin(n)?floor(n):1,1,g.top)-1)+(open?g.open:0);};
// 이어 벤 차례. 한 동작에서 잇달아 나온 획(.16초 안)은 한 칼이다
const chain=(c,now)=>c.n>0&&now>=c.at&&now-c.at<CFG.grow.one?c:({n:c.n>0&&now-c.at<=CFG.grow.link&&now>=c.at?c.n+1:1,at:now});
// 환도의 먹 휩쓸기(R945)와 벤 자리의 먹 자국(R1034, 1초 남던 것). 월섬 회천(W)의 십자 먹은 cross 로 지킨다
const sweepArt=(c,cross)=>c?.kind==='image'&&(c.owner?.kind==='scene'||!cross&&c.owner?.r1034Ink===true)&&/hwando-ink-sweep/.test(c.sourcePath||'');
// 문지기가 칠 때마다 팔의 띠와 같은 자리에 겹치던 것(R98 주황 불꽃·R163 땅 솟음 시트·R438 충격파)과, 입체 돌을 덮던 네모난 흙 그림(R1682 slam). 위험 예고(hazard)와 땅의 금(R240)은 그대로 둔다
const NOISE=/^r98:|^r163:pvfx-earth-rupture|^r438:enemy:/,SOIL=/^r1682:slam:/,rooted=c=>c?.kind==='image'&&typeof c.owner?.id==='string'&&(c.owner.kind==='effect'?NOISE:c.owner.kind==='prop'?SOIL:null)?.test(c.owner.id)===true;
// 실 베기(R111)의 흰 별: 일곱 겹이 겹쳐 문지기 가슴에 .4초 넘게 남았다 → 벤 순간에만
const THREAD=/^r111:thread-slash/,late=(c,age)=>age>=CFG.band&&c?.kind==='image'&&c.owner?.kind==='effect'&&typeof c.owner.id==='string'&&THREAD.test(c.owner.id);
function sift(L,age,cross=false,root=true){const noise=root?rooted:()=>false;let last=-1,n=0,x=0;for(let i=0;i<L.length;i++)if(sweepArt(L[i],cross)){n++;last=i;}else if(noise(L[i])||late(L[i],age))x++;if(!x&&(!n||n===1&&age<CFG.band))return L;const keep=age<CFG.band?last:-1;return L.filter((c,i)=>i===keep||!sweepArt(c,cross)&&!noise(c)&&!late(c,age));}
// 앞 획의 점을 늙힌다(R2576 이 다음 그리기에서 지운다). 한 획이 꺾여 나뉜 것은 j 의 소수로 온다
function stale(P){if(P.length<2)return;const j=floor(P[P.length-1].j);for(const q of P)if(floor(q.j)!==j)q.t=-1e9;}
// 지금 공격의 뿌리 팔: note = 자리를 적을 때, show = 보일 때
function arm(a){const r=a?.r4093,w=CFG.arm[r?.move];if(!r||!fin(r.windup)||typeof w!=='number'||r.move!=='sweep'&&r.move!=='crush')return null;const t=a.elapsed-r.windup;return t>=-w-1e-9&&t<CFG.arm.gone-1e-9?{t,note:t<=CFG.arm.late,show:t>=CFG.arm.from}:null;}
const trek=S=>{let l=0;for(let i=1;i<S.length;i++)l+=hypot(...S[i].h.map((v,c)=>v-S[i-1].h[c]));return l;},busier=(A,B)=>trek(B)>trek(A)?1:0;
// 궤적을 시작할 자리: 손이 가장 높던 때(등 뒤에서 들어 올리는 길은 그리지 않는다). 아직 올라가는 중이면 -1
function fall(L){let k=0;for(let i=1;i<L.length;i++)if(L[i].h[1]>=L[k].h[1]-1e-6)k=i;return L.length>1&&k<L.length-1?k:-1;}
// 실제로 휘두른 토막 [처음, 끝]. 새 팔 동작(R4166)은 들어 올린 채 멈췄다가 .06초 만에 내려오고, 닿으면 멎은 채 조금 떤다 → 가장 빠른 걸음에서 앞뒤로, 빠른 동안만 고른다
function swing(L){const A=CFG.arm,top=fall(L);if(top<0)return null;const v=L.map((q,i)=>i?hypot(...q.h.map((n,c)=>n-L[i-1].h[c]))/max(1e-4,q.t-L[i-1].t):0);let m=top+1;for(let i=m;i<L.length;i++)if(v[i]>v[m])m=i;let a=m-1,b=m,l=0;while(a>top&&v[a]>=v[m]*A.fast)a--;const d=i=>hypot(...L[i].h.map((n,c)=>n-L[i-1].h[c]));while(b<L.length-1&&v[b+1]>=v[m]*A.still&&d(b+1)>=d(m)*A.still/* 멈칫한 동안의 떨림은 빼고 */)b++;for(let i=a+1;i<=b;i++)l+=d(i);return l>=A.least&&v[m]>=A.quick/* 겨누는 느린 움직임은 휘두름이 아니다 */?[a,b]:null;}
// 띠의 폭: b 는 손가락 끝(손목에서 팔 방향으로 .3m), a 는 팔뚝 위
const edge=(f,h)=>{const l=hypot(...h.map((v,c)=>v-f[c]))||1;return{a:f.map((v,c)=>v+(h[c]-v)*.45),b:h.map((v,c)=>v+(v-f[c])/l*CFG.arm.finger)};};
// 쓸기에서는 손목에서 뿌리 가지가 2m 더 뻗는다 → 띠의 머리가 그 굵은 첫 마디(wh1)에 오도록 손 자리를 옮겨 적는다(맨 끝 wh4 는 화면 아래로 너무 멀리 돌아 안 보였다)
function grab(f,h,w){if(!w||!w.every(fin))return h;const d=w.map((v,c)=>v-f[c]),l=hypot(...d);return l>CFG.arm.finger?w.map((v,c)=>v-d[c]/l*CFG.arm.finger):h;}
// 그릴 줄(꼬리 → 머리). 한 장면에 80도 넘게 도는 팔이라 장면 사이는 팔꿈치를 축으로 돌려 채운다. 꼬리로 갈수록 손끝 쪽으로 가늘어지며 먼저 늙는다.
// eye(카메라 쪽)를 주면 폭을 화면 쪽으로 편다: 휘두르는 면과 카메라가 나란할 때 띠가 옆으로 서서 칼 한 자루처럼 보이지 않게
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,c)=>v-b[c]);
function turn(p,q,u){const a=hypot(...p)||1,b=hypot(...q)||1,w=Math.acos(clamp(dot(p,q)/a/b,-1,1)),l=a+(b-a)*u;if(w<1e-3||w>3.1)return p.map((v,c)=>v+(q[c]-v)*u);const x=sin((1-u)*w)/sin(w)/a*l,y=sin(u*w)/sin(w)/b*l;return p.map((v,c)=>v*x+q[c]*y);}
function ribbon(L,eye){const g=swing(L);if(!g)return[];const[a,b]=g,n=max(3,Math.ceil(9/(b-a))),R=[],cr=(i,u,c)=>{const y=L[max(0,i-1)].f[c],p=L[i].f[c],q=L[i+1].f[c],z=L[min(L.length-1,i+2)].f[c];return p+u*((q-y)*.5+u*((y-2.5*p+2*q-.5*z)+u*(1.5*(p-q)+.5*(z-y))));};
 for(let i=a;i<b;i++)for(let k=0;k<n;k++){const u=k/n,f=[0,1,2].map(c=>cr(i,u,c)),d=turn(sub(L[i].h,L[i].f),sub(L[i+1].h,L[i+1].f),u);R.push(edge(f,f.map((v,c)=>v+d[c])));}R.push(edge(L[b].f,L[b].h));let l=0;const at=R.map((q,i)=>l+=i?hypot(...sub(q.b,R[i-1].b)):0),end=L[b].t,m=R.length-1;let was=null;
 const D=R.map(q=>sub(q.a,q.b));if(eye)for(let i=m;i>=0;i--){const t=sub(R[min(m,i+1)].b,R[max(0,i-1)].b);let x=[t[1]*eye[2]-t[2]*eye[1],t[2]*eye[0]-t[0]*eye[2],t[0]*eye[1]-t[1]*eye[0]],k=hypot(...x);if(k<1e-4){D[i]=was||D[i];continue;}k=(was?dot(x,was):dot(x,D[i]))<0?-k:k;was=D[i]=x.map(v=>v/k);}
 const W=eye?CFG.arm.wide:hypot(...D[m]);return R.map((q,i)=>{const u=l?at[i]/l:1,w=W/(hypot(...D[i])||1)*(.06+.94*Math.pow(u,.55));return{a:q.b.map((v,c)=>v+D[i][c]*w),b:q.b,t:end-(1-u)*CFG.arm.life*.5};});}
// 받아치기 불꽃의 자리: 칼날에서 문지기의 손과 가장 가까운 곳, 거기서 손 쪽으로 조금
function meet(tip,grip,hand){if(![tip,grip,hand].every(p=>p&&p.every(fin)))return null;const d=tip.map((v,c)=>v-grip[c]),u=clamp(d.reduce((n,v,c)=>n+v*(hand[c]-grip[c]),0)/(d.reduce((n,v)=>n+v*v,0)||1),.4,.85),p=grip.map((v,c)=>v+d[c]*u),y=hand.map((v,c)=>v-p[c]),k=y.reduce((n,v,c)=>n+v*d[c],0)/(d.reduce((n,v)=>n+v*v,0)||1),w=y.map((v,c)=>v-d[c]*k)/* 칼날과 직각인 쪽만: 손잡이 쪽으로 미끄러지지 않게 */,l=hypot(...w)||1;return p.map((v,c)=>v+w[c]/l*min(.16,l));}
// 조각이 튀는 쪽: 손잡이에서 칼끝 쪽으로, 조금 위로(영웅의 몸과 머리를 덮지 않게)
function fling(tip,grip){if(!tip||!grip)return[0,1,0];const x=tip[0]-grip[0],z=tip[2]-grip[2],h=hypot(x,z)||1,v=[x/h,.62,z/h],l=hypot(...v);return v.map(q=>q/l);}
function stones(e,a){const m=a?.r4093?.move,two=m==='twin'&&a.landed4093>=2;if(m!=='crush'&&!two)return[];const c=cos(a.angle),s=sin(a.angle),k=+String(a.id||'').split(':')[1]||0;return CFG.stone[two?'twin':'at'].map(([d,x,r],i)=>({x:e.x+c*d-s*x,y:e.y+s*d+c*x,r,seed:k*3+i+1}));}
const spark=t=>t>=0&&t<CFG.spark?Math.pow(1-t/CFG.spark,1.6):0;

let on=G(()=>localStorage.getItem(KEY),null)!=='off',S=null,X=null,lastError=null;const stats={frames:0,cuts:0,arms:0,slams:0,sparks:0,errors:0},fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const now=()=>G(()=>time,NaN),W=window,solid=()=>W.__STORYWORLD_SOLID_FX_R4035__,clear=v=>G(()=>W.__STORYWORLD_HERO_CLEAR_R4037__.foe(v));
const boss=()=>{const D=W.__STORYWORLD_BOSS_DUEL_R4093__,i=D&&G(()=>D.inspect(),null);if(!i?.on)return null;const L=G(()=>room.enemies,null)||[],open=!!i.open,awake=m=>!!m&&m!=='sleep',F=G(()=>W.__STORYWORLD_FIRST_BOSS_R2460__.inspect(),null);
 if(awake(F?.mode)){const e=L.find(q=>q&&q.boss&&(q.nativeId==='dist00-boss'||q.id==='dist00-boss'));if(e)return e.hp>0?{e,open,root:true,body:CFG.body,st:fin(F.stats?.cutsIn)?F.stats:null}:null;}
 const e=L.find(q=>q&&q.hp>0&&q.nativeId!=='dist00-boss'&&q.id!=='dist00-boss'&&G(()=>D.owns(q),false)===true);return e&&awake(G(()=>W.__STORYWORLD_BOSS_SCENES_R2951__.inspect().mode,''))?{e,open,root:false,body:Object.hasOwn(CFG.more,e.nativeId)?CFG.more[e.nativeId]:CFG.other,st:null}:null;};
function rest(){if(!S)return;S=null;clear(null);if(X){X.trail.clear();X.fire.visible=false;}}
function watch(){const b=on?boss():null;if(!b){rest();return null;}const t=now(),e=b.e;if(!S||S.e!==e)S={e,hp:e.hp,cut:-9,j:null,chain:{n:0,at:-9},hit:{n:0,at:-9},fresh:false,blow:-9,big:false,atk:null,arms:[[],[]],slam:null,parry:-9,seen:e.r4093?.at};S.t=t;S.open=b.open;S.body=b.body;S.root=b.root;
 // 벤 때: 새 획이 나왔거나 문지기의 체력이 줄었을 때
 const P=G(()=>W.__STORYWORLD_HWANDO_INK_BAND_R2576__.pts(),null);if(P?.length){const j=floor(P[P.length-1].j);if(j!==S.j){S.j=j;S.cut=t;const c=chain(S.chain,t);if(c!==S.chain){S.chain=c;S.fresh=true;stats.cuts++;}}stale(P);}
 /* 무대(R2460)가 센 칼과 깊은 칼. 그 값이 없는 판에서는 획 하나에 처음 줄어든 체력(출혈·화상은 칼이 아니다) */
 const land=(d)=>{S.blow=t;S.hit=chain(S.hit,t);S.big=d===undefined?S.hit.n===1||S.hit.n%5===0:d||S.hit.n===1;},q=b.st;
 if(q){if(S.in!==undefined&&q.cutsIn>S.in)land(q.deep>S.deep);S.in=q.cutsIn;S.deep=q.deep||0;}else if(e.hp<S.hp&&S.fresh&&t-S.chain.at<.45){S.fresh=false;land();}S.hp=e.hp;if(t-S.chain.at>CFG.grow.link||t<S.chain.at)S.chain={n:0,at:-9};
 const a=e.attack?.r4093?e.attack:null;S.tell=!!a&&a.elapsed<a.r4093.windup;if(a&&S.atk!==a.id){S.atk=a.id;S.arms=[[],[]];S.pick=-1;S.slam=S.slam&&t-S.slam.at<CFG.stone.life?S.slam:null;}
 if(S.root&&a&&a.committed&&(a.r4093.move==='crush'&&a.elapsed>=a.r4093.windup||a.r4093.move==='twin'&&a.landed4093>=2)&&S.slam?.id!==a.id){S.slam={id:a.id,at:t,list:stones(e,a)};stats.slams++;}
 if(S.slam){const s=t-S.slam.at;if(s>=0&&s<CFG.stone.life)for(const q of S.slam.list)solid()?.rubble?.(q.x,q.y,s,CFG.stone.life,q.r,q.seed);else S.slam=null;}
 const p=e.r4093;if(p&&fin(p.at)&&p.at!==S.seen){S.seen=p.at;S.parry=p.at;stats.sparks++;}
 S.over=veil(t-S.blow,S.tell,S.big?1:2);clear({x:e.x,y:e.y,tall:S.body.tall,wide:S.body.wide,k:S.over});S.cross=G(()=>W.__STORYWORLD_HWANDO_INK_TRACE_R1034__.inspect().marks.some(m=>m.k==='w'),false);stats.frames++;return S;}
// ── 화면에 놓는 것: 뿌리 팔의 띠와 쇠불꽃 ──
const TRAIL=Object.freeze({dark:[.05,.03,.03],main:[.46,.22,.15],hot:[.96,.66,.44],a:.85,life:.13,bend:1,ink:Object.freeze({r0:0,r1:1,ink:[.10,.028,.022],edge:[.74,.40,.26],life:.13,wash:.5,thrust:.2,round:.010,fold:-.6})});
// 쇠불꽃: 부딪친 자리의 일그러진 흰 불덩이(.07초)와, 맞은 쪽의 반대로 부채처럼 튀는 거친 붓 조각. 투명도 규칙(R1369)의 적중 .6 안
const FLECK=18,LUMP=6,SV=`attribute vec4 aK;attribute vec2 aC;uniform vec3 uO,uN;uniform float uT,uS;uniform vec2 uR;varying vec2 vC;varying vec3 vH;
void main(){vC=aC;float n=aK.w;mat4 m=projectionMatrix*modelViewMatrix;vec4 p=m*vec4(uO,1.),e=m*vec4(uO+uN*.1,1.);vec2 k=vec2(uR.x/uR.y,1.),o=(e.xy/e.w-p.xy/p.w)*k;float h=projectionMatrix[1][1]*length(modelViewMatrix[1].xyz),g=aK.x+(n>.5?0.:atan(o.y,o.x)),t=n>.5?uT*2.5:.2+.8*uT;vec2 d=vec2(cos(g),sin(g));
float far=n>.5?aK.y:aK.y*(1.-pow(1.-min(t,1.),2.4)),len=n>.5?aK.z*(1.-.6*min(t,1.)):aK.z*(.45+.55*smoothstep(0.,.18,t))*(1.-.75*t),wide=n>.5?aK.z*.62*(1.-.8*min(t,1.)):(.022+.16*aK.z)*(1.-.7*t);vec2 q=d*(far+aC.x*len)+vec2(-d.y,d.x)*aC.y*wide;q.y-=n>.5?0.:.42*t*t*(.4+aK.y);
p.xy+=q*h*uS/k;gl_Position=p;vH=vec3(n>.5?step(t,1.)*(1.-t*t):1.-t,n,aK.x*7.);}`,SF=`uniform float uA;varying vec2 vC;varying vec3 vH;
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}float h1(float n){return fract(sin(n*91.345)*47453.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
void main(){float x=vC.x,y=abs(vC.y),r=n1(x*7.+vH.z+sign(vC.y)*3.)*.5+n1(x*19.+vH.z*3.)*.22,body=(vH.y>.5?1.-pow(abs(x*2.-1.),2.):smoothstep(0.,.22,x)*pow(1.-x,.55))-r*(.35+.5*x)-y,a=smoothstep(0.,.16,body)*uA*vH.x;if(a<.004)discard;
float hot=smoothstep(.12,.55,body)*(vH.y>.5?1.:smoothstep(.35,.9,vH.x));vec3 c=mix(mix(vec3(.72,.20,.05),vec3(1.,.60,.24),smoothstep(0.,.3,body)),vec3(1.,.97,.90),hot);gl_FragColor=vec4(dec(c),a);
#include <colorspace_fragment>
}`;
function build(r){const T=r.T,make=W.__STORYWORLD_HERO_LOOK_R1600__?.makeTrail;if(!make)return null;const box=new T.Object3D(),v=new T.Vector3(),mask=1<<3;box.name='r4038-gatekeeper-fx';box.userData.r1055Skip=box.userData.r451=true;
 /* 띠는 영웅의 몸 앞에서 옅어진다(R1369). Head·Pelvis 자리는 영웅이 선 자리에서 바로 잡는다 */
 const trail=make(T,TRAIL,mask,{ix:{Head:0,Pelvis:1},root:{y:0},at:(i,_,o)=>{const p=G(()=>player,null);o[0]=p?p.x:0;o[1]=i?.9:1.6;o[2]=p?p.y:0;}});trail.mesh.name='r4038-root-arm';trail.mesh.renderOrder=89410;trail.mesh.material.depthTest=false;box.add(trail.mesh);
 const K=[],C=[],I=[],LINES=FLECK+LUMP;let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};for(let i=0;i<LINES;i++){const lump=i>=FLECK,u=(i+rnd())/FLECK*2-1,q=lump?[i*2.4+rnd(),-.03,.07+.07*rnd(),1]:[u*Math.abs(u)*1.1+(rnd()-.5)*.3,(.25+.85*rnd())*(1-.4*Math.abs(u)),.12+.26*rnd()*rnd()+.12*(1-Math.abs(u)),0];for(const c of[[0,-1],[1,-1],[1,1],[0,1]]){K.push(...q);C.push(...c);}const o=i*4;I.push(o,o+1,o+2,o,o+2,o+3);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(LINES*12),3));g.setAttribute('aK',new T.Float32BufferAttribute(K,4));g.setAttribute('aC',new T.Float32BufferAttribute(C,2));g.setIndex(I);
 const fire=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:SV,fragmentShader:SF,uniforms:{uO:{value:new T.Vector3()},uN:{value:new T.Vector3(0,1,0)},uT:{value:0},uS:{value:1},uA:{value:1},uR:{value:new T.Vector2(16,9)}}}));fire.name='r4038-parry-spark';fire.frustumCulled=false;fire.visible=false;fire.renderOrder=89430;fire.layers.set(3);fire.userData.r1055Skip=fire.userData.r451=true;box.add(fire);
 return{r,box,trail,fire,warm:0,v,g:null,tip:null,grip:null};}
const spot=(e,n)=>{const p=G(()=>W.__STORYWORLD_BOSS3D_R1590__.at(e,n),null);return p&&fin(p.x+p.y+p.h)?[p.x,p.h+(p.floor||0),p.y]:null;};
// 영웅의 칼: 손잡이와 칼끝(칼은 몸보다 늦게 붙으므로 찾을 때까지 다시 본다)
function blade(){const g=G(()=>Q.actor()?.g,null);if(!g)return[null,null];if(X.g!==g||!X.tip){X.g=g;X.tip=X.grip=null;X.grip=g.getObjectByName('r1313-hwando-weapon')||null;X.grip?.traverse(o=>{if(!X.tip&&/^BladeTip/.test(o.name))X.tip=o;});}const at=o=>o?(o.getWorldPosition(X.v),[X.v.x,X.v.y,X.v.z]):null;return[at(X.tip),at(X.grip)];}
// 싸움이 시작되면 셰이더를 미리 올려 둔다(첫 공격에서 멈칫하지 않게)
function warm(r){if(X.warm||!X.trail.inked())return;X.warm=1;const s=new r.T.Scene(),p=X.trail.mesh.parent;for(const m of[X.trail.mesh,X.fire]){s.add(m);m.visible=true;}G(()=>r.renderer.compileAsync?r.renderer.compileAsync(s,r.camera).catch(()=>{}):r.renderer.compile(s,r.camera));for(const m of[X.trail.mesh,X.fire]){m.visible=false;p.add(m);}}
function show(scene){const r=Q.host();if(!r?.T||!r.camera)return;if(!X||X.r!==r){X=build(r);if(!X)return;}if(X.box.parent!==scene)scene.add(X.box);warm(r);const e=S.e,t=S.t,a=e.attack?.r4093?e.attack:null,q=S.root?arm(a):null;
 if(q?.note&&S.noted!==t){S.noted=t;['R','L'].forEach((k,i)=>{const f=spot(e,'fore'+k),h=spot(e,'hand'+k);if(f&&h)S.arms[i].push({f,h:i?h:grab(f,h,spot(e,'wh1')),t});});}
 let R=null;if(q?.show&&X.trail.inked()){const b=busier(S.arms[0],S.arms[1]);const E=r.camera.matrixWorld.elements,l=hypot(E[8],E[9],E[10])||1;R=ribbon(S.arms[b],[E[8]/l,E[9]/l,E[10]/l]);}
 if(R?.length){if(S.pick!==1){S.pick=1;X.trail.seed();stats.arms++;}X.trail.pts.length=0;for(const p of R)X.trail.push(p.a,p.b,p.t,1,0,.05,stats.arms);X.trail.draw(t,CFG.arm.life);}else if(X.trail.mesh.visible)X.trail.clear();
 const k=spark(t-S.parry),m=X.fire;if(m.visible=k>0){const u=m.material.uniforms;if(S.sparkAt!==S.parry){/* 부딪친 자리에 못박는다: 손이 물러나도 따라가지 않는다 */S.sparkAt=S.parry;const[tip,grip]=blade(),p=G(()=>player,null),near=k=>{const h=spot(e,k);return h&&tip?{h,d:hypot(...h.map((v,c)=>v-tip[c]))}:null;},R=near('handR'),L=near('handL'),h=(R&&L?R.d<=L.d?R:L:R||L)?.h,o=meet(tip,grip,h)||(p?[p.x+(e.x-p.x)*.35,1,p.y+(e.y-p.y)*.35]:null);if(o){u.uO.value.set(...o);u.uN.value.set(...fling(tip,grip));}G(()=>r.renderer.getDrawingBufferSize(u.uR.value));}u.uT.value=(t-S.parry)/CFG.spark;u.uA.value=min(1,k*1.25)*.6;u.uS.value=1.35;}}
Q.each(scene=>{if(stats.errors>=5)return;try{if(watch())show(scene);}catch(e){fail(e);G(rest);}});
const core=()=>S?{grow:grow(S.chain.n||1,S.open),foe:{x:S.e.x,y:S.e.y,tall:S.body.tall,wide:S.body.wide*.5,k:coreOver(S.tell)}}:null;
W.__STORYWORLD_GATEKEEPER_FX_R4038__=Object.freeze({revision:REV,CFG,pure:Object.freeze({veil,coreOver,grow,chain,sift,stale,arm,busier,fall,swing,edge,grab,ribbon,meet,fling,stones,spark}),core,sift:L=>S?sift(L,S.t-S.cut,S.cross,S.root):L,
 set:v=>{on=v!==false;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)rest();return on;},inspect:()=>({revision:REV,on,live:!!S,tell:!!S?.tell,chain:S?.chain.n||0,hit:S?.hit.n||0,over:S?.over??0,stats:{...stats},lastError})});
})();
