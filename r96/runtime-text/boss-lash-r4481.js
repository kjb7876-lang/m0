/* R4481 둘레의 줄이 날아와 묶는다 — 사용자 2027-01-01 "사슬등은 사슬들이 플레이어에게 길게날아가플레이어를 묶는공격을 하던지 … 아 보스구나 느낌이 확나게".
 *  둘째 국면부터: 보스 둘레에 걸린 줄(그 장면의 사슬·실·전선·비닐·뱀 …)이 등 뒤로 당겨졌다가 영웅에게 길게 날아간다. 맞으면 몸에 감겨 걸음이 묶이고(R4480 bind),
 *  보스 앞으로 끌려가며, 보스가 바로 이어서 친다(R4093 이 bond 를 읽는다). 막기·받아치기는 되고, 순간 이동하면 풀린다. 막거나 비키면 안 묶인다.
 *  빈 바닥에 표시를 그리지 않는다: 줄이 당겨지는 모양이 예고다. 줄의 그림은 모두 그 장면 것. 끄기: localStorage 'storyworld.r4481.lash'='off' */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_LASH_R4481__)return;
const Q=window.__STORYWORLD_BOSS_SCENES_R2951__,N=window.__STORYWORLD_SCENE_ATTACKS_R3050__,W=window.__STORYWORLD_SCENE_ATTACKS_R3051__;if(!Q||!N||!W)return;
const KEY='storyworld.r4481.lash',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},F=()=>window.__STORYWORLD_BOSS_FURY_R4480__;let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const{V,mix,ease,clamp,rnd,strands,strand,pluck,clank,chime,noise,thump,whoosh,low}=Q.kit,{now,hits,impact,own,lay,near,cube,span,K,P}=N.kit,{crash}=W.kit;
const RULE=Object.freeze({from:1,/* 몇 번에 한 번(장식 공격 차례로) */every:3,at:1.06,lock:.8,blow:.16,reach:.62,hold:1.15,/* 끌려가 서는 자리(보스에서 몇 칸)와 걸리는 때 */to:1.75,pull:.34});
/* 장면마다 걸린 줄 가운데 묶을 만한 것. 앞에 적힌 것부터. [이름, 소리, 부딪힌 조각] */
const NAMES={chain:['날아와 묶는 사슬','iron'],link:['날아와 묶는 사슬','iron'],cable:['휘감는 전선','wire'],wire:['휘감는 철선','wire'],strap:['조여 묶는 구속띠','cloth'],tube:['감아드는 수액 줄','wet'],cord:['휘감는 끈','cloth'],vinyl:['덮쳐 감는 비닐','paper'],snake:['감아 조르는 뱀','wet'],gut:['옭아매는 창자','wet'],thread:['몸을 꿰는 실','silk'],string:['몸을 꿰는 실','silk'],silk:['날아와 감는 거미줄','silk'],bills:['휘감는 지폐 띠','paper'],tape:['휘감는 테이프','paper'],film:['휘감는 필름','paper'],weed:['발목을 감는 물풀','wet'],vine:['감아드는 덩굴','wood'],limb:['움켜쥐는 다리','iron'],nerve:['감아드는 신경 줄','wet'],plume:['휘감는 깃','cloth'],lie:['옭아매는 거짓말','silk'],barb:['휘감는 가시철조망','iron'],stream:['감아드는 힘줄기','silk'],tune:['옭아매는 가락','silk'],seam:['몸을 꿰매는 실밥','silk'],circuit:['휘감는 회로','wire'],coil:['감아드는 줄','wire'],order:['옭아매는 명령','paper'],pipe:['휘감는 관','iron'],line:['휘감는 줄','silk'],cloth:['휘감는 천','cloth'],signal:['옭아매는 신호','wire'],hide:['휘감는 꼬리','wet'],gale:['휘감는 눈보라','silk'],water:['휘감는 물줄기','wet'],brine:['휘감는 짠물','wet'],soul:['움켜쥐는 넋','silk'],road:['감아 드는 길','paper'],sand:['휘감는 모래','cloth']};
const SOUND={iron:[()=>clank(.9),()=>clank(1.8)],wire:[()=>noise(.1,.6,2600,900),()=>{clank(.9);noise(.12,.3,4200,900);}],cloth:[()=>noise(.1,.7,900,300),()=>noise(.18,.35,1500,300)],wet:[()=>noise(.14,.7,500,140),()=>noise(.2,.35,700,120)],paper:[()=>noise(.09,.6,2600,900),()=>noise(.16,.35,3400,700)],silk:[()=>chime(4,.6),()=>{chime(8,.8);noise(.1,.25,3000,900);}],wood:[()=>noise(.12,.6,420,160),()=>thump(.8)]};
const rowOf=()=>{const k=G(K,null);if(!k)return null;for(const n of Object.keys(NAMES))if(k[n]!==undefined)return n;return null;};
const turn=new WeakMap();let bonds=0;
/* 영웅 몸에 감긴 세 가닥: 앞쪽 반 바퀴 */
const ring=(x,y,h,r,tilt,up)=>{const s=Math.SQRT1_2;/* 화면 오른쪽 = (s,-s), 화면 앞 = (s,s) */const q=(a,f,d)=>V(x+s*a+s*f,h+d,y-s*a+s*f);return[q(-r,0,up*.5+tilt),q(-r*.72,r*.9,tilt*.4),q(r*.72,r*.9,-tilt*.4),q(r,0,-up*.5-tilt)];};
function run(name){const A=now(),e=A.e,k=K()[name],p0=P(),[draw,snap]=SOUND[NAMES[name][1]],AT=RULE.at,n=low()?2:3;turn.set(e,A.n);
 /* 그 장면에 실제로 걸린 줄의 뿌리에서 나온다. 가까운 것부터, 없으면 보스의 어깨 뒤 */const real=strands.filter(s=>s.row===k&&s.a>.2&&s.kind.slice(0,1)!=='r').map(s=>[s.p[0],s.p[3]].sort((a,b)=>b[1]-a[1])[0]).filter(v=>Math.hypot(v[0]-e.x,v[2]-e.y)<5).sort((a,b)=>Math.hypot(a[0]-e.x,a[2]-e.y)-Math.hypot(b[0]-e.x,b[2]-e.y)),m={x:p0.x,y:p0.y},L=[];
 for(let i=0;i<n;i++){const v=real[i*2]||real[i],o=i-(n-1)/2,d=[m.x-e.x,m.y-e.y],l=Math.hypot(...d)||1,from=v?[v[0],Math.min(4.2,Math.max(1.2,v[1])),v[2]]:[e.x-d[0]/l*.7-d[1]/l*o*1.5,2.7+.35*Math.abs(o),e.y-d[1]/l*.7+d[0]/l*o*1.5];
  const s=own(strand({p:[0,1,2,3].map(()=>V(...from)),row:k,w:.34,w1:.42,rep:.34,speed:5,wait:i*.05,sway:.02,flow:0,front:null,kind:'r4481-lash',i}));if(s)L.push([s,from,o]);}
 const wrap=[0,1,2].map(i=>own(strand({p:[0,1,2,3].map(()=>V(0,-9,0)),row:k,w:.3,w1:.3,grow:1,rep:.5,a:0,sway:0,front:1,kind:'r4481-wrap',i})));for(const s of wrap)if(s)s.over=true;
 /* 날아가는 줄에 붙는 빛의 심지: 어두운 줄도 날아오는 것이 보인다 */const lit=K().beam===undefined?[]:L.map((_,i)=>own(strand({p:[0,1,2,3].map(()=>V(0,-9,0)),row:K().beam,w:.1,w1:.3,grow:1,rep:.2,a:0,add:.8,sway:0,front:1,kind:'r4481-lit',i})));
 let caught=0,tie=null,tested=false,done=false,freeAt=0,guarded=false;
 hits(AT,RULE.blow,h=>{tested=true;const dx=m.x-e.x,dy=m.y-e.y,l=Math.hypot(dx,dy)||1,x=h.x-e.x,y=h.y-e.y,u=(x*dx+y*dy)/l,v=Math.abs(x*dy-y*dx)/l;guarded=!!h.guard;return u>.2&&u<l+.9&&v<RULE.reach;});
 return{len:9,over:()=>A.t>AT+.7&&!caught||freeAt&&A.t>freeAt+.34,sound:[[.05,draw],[.4,draw],[RULE.lock+.08,()=>whoosh(1.2)]],tick(dt){const t=A.t,h=P();
  if(t<RULE.lock){const w=near(dt,9);m.x+=(h.x+A.v[0]*.12-m.x)*w;m.y+=(h.y+A.v[1]*.12-m.y)*w;}
  const dx=m.x-e.x,dy=m.y-e.y,l=Math.hypot(dx,dy)||1,cx=dx/l,cy=dy/l,up=ease(span(t,.02,.55)),back=ease(span(t,.5,RULE.lock)),go=cube(span(t,RULE.lock+.06,AT));
  if(!done&&t>=AT+1e-6&&tested){done=true;/* 막았거나 튕겨 냈으면 감기지 못한다 */if(A.dealt>0&&!guarded&&F()?.bind?.(RULE.hold,{by:e,force:true})){caught=t;tie=F().bond();bonds++;snap();impact(.5);for(const[s]of L)pluck(s,.35);crash(h.x,h.y,{h:.9,fire:6,v:.9,shake:.45});}else{for(const[s]of L)pluck(s,.2);crash(m.x,m.y,{h:.2,fire:4,v:.6,shake:.2});}}
  const b=F()?.bond?.(),held=caught&&!freeAt&&b&&b===tie;/* 묶은 바로 그 장면부터 읽는다 */
  if(caught&&!held&&!freeAt){freeAt=t;for(const[s]of L)pluck(s,.3);snap();}
  if(held){/* 보스 앞으로 끌려간다 */const ux=b.x-e.x,uy=b.y-e.y,q=Math.hypot(ux,uy)||1,r=Math.max(RULE.to,q-(q-RULE.to)*near(dt,1/RULE.pull*2.4));if(q>RULE.to){const nx=e.x+ux/q*r,ny=e.y+uy/q*r;if(!G(()=>blocked(nx,ny,.3),true)){b.x=nx;b.y=ny;}}}
  const hx=caught&&!freeAt?h.x:m.x,hy=caught&&!freeAt?h.y:m.y,off=freeAt?ease(span(t,freeAt,freeAt+.32)):caught?0:ease(span(t,AT+.3,AT+.68)),shake=held?Math.sin(t*46)*.03:0;
  for(const[s,f,o]of L){const px=-cy,py=cx,/* 등 뒤로 크게 감아올린 모양 */wob=Math.sin(t*11+o*3)*.14*up*(1-go),c1=V(f[0]-cx*1.1+px*o*.9,f[1]+1.5*up+wob,f[2]-cy*1.1+py*o*.9),c2=V(f[0]-cx*(1.5+back*.9)+px*o*1.6,f[1]+2.1*up+back*.5-wob,f[2]-cy*(1.5+back*.9)+py*o*1.6),tip=V(f[0]-cx*(.5+1.7*back)+px*o*1.9,f[1]+1.2*up+back*1.1+wob,f[2]-cy*(.5+1.7*back)+py*o*1.9);
   const ex=hx+px*o*.2*(caught?1:2.2),ey=hy+py*o*.2*(caught?1:2.2),eh=caught?.95+o*.28+shake:mix(1,.12,span(t,AT,AT+.12)),sag=held?.05:.5*(1-span(t,AT-.05,AT+.05)),q=i=>V(mix(f[0],ex,i),mix(f[1],eh,i)+Math.sin(Math.PI*i)*sag+(held?Math.sin(t*50+i*9)*.02:0),mix(f[2],ey,i)),coil=[V(...f),c1,c2,tip],shot=[V(...f),q(.33),q(.67),V(ex,eh,ey)];
   lay(s,coil.map((v,i)=>v.map((z,j)=>mix(z,shot[i][j],go))));s.a=1-off;s.front=go>.6?1:null;s.over=held;const z=lit[L.findIndex(v=>v[0]===s)];if(z){lay(z,s.p);z.a=.85*go*(1-span(t,AT+.06,AT+.34));}}
  const g=held?ease(span(t,caught,caught+.1)):0;wrap.forEach((s,i)=>{if(!s)return;s.a=g;if(g)lay(s,ring(h.x,h.y,.52+i*.34,.34-.03*i+.02*Math.sin(t*40+i),(i%2?-1:1)*.07,.06));});}};}
/* R3050 이 다음 장식 공격을 고를 때 묻는다. n = 지금까지 쓴 장식 공격 수 */
const cache=new Map();
function move(e,S,n){if(!on||!F()?.inspect?.().on||!S||(S.stage|0)<RULE.from||!G(()=>window.__STORYWORLD_BOSS_DUEL_R4093__.owns(e),false))return null;if(n-(turn.get(e)??-99)<RULE.every)return null;const r=rowOf();if(!r)return null;if(!cache.has(r))cache.set(r,Object.freeze({name:NAMES[r][0],brand:false,run:()=>run(r)}));return cache.get(r);}
const set=v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));return on;};
window.__STORYWORLD_BOSS_LASH_R4481__=Object.freeze({revision:'R4481',RULE,NAMES,move,rowOf,set,inspect:()=>({on,row:rowOf(),bonds})});
})();
