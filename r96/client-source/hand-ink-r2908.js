// R2908 맨손의 먹 — 맨손으로 싸우는 두 영웅(윤서하·페르소나)의 손이 쓸고 간 자리에, 칼을 쓰는 영웅과 같은 굵은 붓 자국(R1618)을 저마다의 빛깔로 깐다.
//  · 전에는 윤서하의 네 타에 아무 자취가 없고 페르소나는 7cm 실선뿐이라, 몸을 크게 써도 팔만 휘젓는 것처럼 보였다.
//  · 뼈대(R1600)가 그 장면에 놓은 손 자리를 그대로 읽는다. 이어 치기에서는 그 박자에 치는 손이 앞으로 쓸고 가는 동안에만, 기술에서는 손이 아주 빠른 동안에만 긋는다(드는 동작·걷기·막기·맞기에는 없다).
//  · 띠의 폭은 늘 보는 쪽에 눕는다: 어느 쪽을 보고 쳐도 실처럼 가늘어지지 않는다. 밝은 날은 손이 도는 호의 바깥쪽이다.
//  · 몸 앞은 .28, 그 밖은 .66(R1475 의 설정값을 따름). 판정·시간·입력·자세는 읽기만 한다. 무한의 탑과 배치 영웅에는 없다.
(()=>{'use strict';
if(window.__STORYWORLD_HAND_INK_R2908__)return;const Q=window.__STORYWORLD_HERO_SHADE_R1617__?.kit,{makeTrail:make}=window.__STORYWORLD_HERO_LOOK_R1600__||{},RIG=window.__STORYWORLD_HERO_RIG_R1600__;if(!Q||!make||!RIG)return;
const REV='R2908-hand-ink-1',KEY='storyworld.r2908.hand',{hypot,min,max,abs}=Math,{clamp,G,host,clock,actor}=Q;
const F=Object.freeze,ink=(o,k)=>F({a:.60,life:.13,...o,ink:F({life:.24,wash:.22,fold:-.4,thrust:.2,...k})});
// main 의 .22배가 붓털의 바탕빛이 된다(R1618 셰이더) → 바닥빛에 지지 않게 1 보다 크게
const HERO=F({
 seoha:ink({dark:[.02,.05,.16],main:[.12,.50,1.42],hot:[.94,.98,1.]},{ink:[.008,.034,.125],edge:[.60,.88,1.]}),
 persona:ink({dark:[.16,.012,.02],main:[1.70,.14,.12],hot:[1.,.84,.72]},{ink:[.20,.004,.045],edge:[1.,.30,.20]})});
// w: 띠의 폭(m), out: 그 가운데 손이 지난 길 바깥으로 나가는 몫, on·full: 붓이 닿는 빠르기와 다 눌리는 빠르기(m/초), open: 붓이 다 벌어지는 길이(m, 칼은 1.1), tip: 손바닥에서 손끝 쪽으로(m)
// jab: 손이 보는 쪽과 나란히 가는 방향에서는 쓸고 간 자국이 짧게 접힌다 → 그때만, 탄이 떠나는 순간 치는 손에서 적 쪽으로 뻗는 붓 자국을 하나 더(last: 이어 치기를 끝맺는 타는 늘). [뻗기 시작, 다 뻗기까지, 손 뒤로, 손 앞으로, 반 폭, 기술이면 닿는 때]
const CUT=F({w:.36,out:.40,tip:.10,on:4.5,full:5,skill:7.5,gap:.1,rest:1.2,open:.42,lift:F([3,6]),fade:.30,show:F([.45,.75])/* 화면에 보인 획의 길이(m): 이보다 짧으면 뻗는 자국을 다 긋고, 이보다 길면 안 긋는다 */,last:F({seoha:3,persona:3}),jab:F({seoha:F({0:F([-.03,.045,.14,.68,.18]),1:F([-.03,.045,.14,.68,.18]),3:F([-.035,.05,.22,.98,.27]),E:F([-.03,.045,.18,.90,.23,.265])}),persona:F({0:F([-.03,.045,.14,.68,.18]),1:F([-.03,.045,.14,.68,.18]),3:F([-.03,.045,.18,.88,.23]),E:F([-.03,.045,.18,.90,.23,.19])})})});
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],ease=v=>(v=clamp(v,0,1),v*v*(3-2*v));
let on=G(()=>localStorage.getItem(KEY),null)!=='off',L=null;const stats={points:0,frames:0,built:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
const reach=(rig,h,o)=>{rig.at(h.elbow,null,h.e);rig.at(h.palm,null,o);const l=hypot(o[0]-h.e[0],o[1]-h.e[1],o[2]-h.e[2])||1;for(let i=0;i<3;i++)o[i]+=(o[i]-h.e[i])/l*CUT.tip;return o;};
const hands=ix=>['L','R'].map(k=>({k,palm:ix['Weapon_Socket_'+k],elbow:ix['Forearm_'+k],root:ix['Arm_'+k],e:[0,0,0]})),cue=(c,k)=>c==='B'||c===k;
// 타마다 손이 앞으로 쓸고 가는 때와 도는 축을 동작에서 바로 읽는다(동작을 다시 구워도 맞는다). 가장 빠른 때에서 앞뒤로, 손이 느려지거나 치켜드는 몸짓을 만날 때까지
const plans=new Map();function plan(m){if(plans.has(m.hero))return plans.get(m.hero);const R=RIG.create(m.def,m,{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]},n=Math.round(m.stroke*120),dt=m.stroke/n,H=hands(R.ix),out=[];for(let i=0;i<4;i++)R.step(dt,I);
 for(let s=0;s<=m.strokes;s++){I.attack={id:s+1,lead:m.hit,cd:m.stroke};const P=H.map(()=>[]);for(let i=0;i<n;i++){R.step(dt,I);H.forEach((h,j)=>P[j].push(reach(R,h,[0,0,0])));}
  out[s%m.strokes]=H.map((h,j)=>{if(!cue(m.hands?.[s%m.strokes],h.k))return null;const p=P[j],D=i=>sub(p[i+1],p[i]),v=i=>hypot(...D(i))/dt,c0=clamp(Math.round(m.hit/dt)-1,10,n-10);let c=c0;for(let i=c0-10;i<=c0+4;i++)if(v(i)>v(c))c=i;let a=c,b=c;for(let i=c,w=v(c);i>1&&(c-i)*dt<.12&&v(i-1)>=CUT.on;){i--;if(v(i)>w*1.25+1)break;if(v(i)<w){w=v(i);a=i;}}/* 치기 앞에서 한 번 느려졌으면 거기까지는 손을 드는 몸짓이다 */while(b<n-3&&(b-c0)*dt<.09&&v(b+1)>=CUT.on)b++;
   const N=[0,0,0];for(let i=a;i<b;i++){const x=cross(D(i),D(i+1));for(let q=0;q<3;q++)N[q]+=x[q];}const l=hypot(...N)||1;return{from:(a-c0)*dt,to:(b-c0)*dt,axis:N.map(x=>x/l),dt,c0,p};});}
 plans.set(m.hero,out);return out;}
// 손 쪽 가장자리는 붓털 결로 풀리게(자로 자른 듯한 안쪽 변이 남지 않게). 이 띠의 셰이더에만 넣는다
// 앞으로 뻗는 자국(dart)은 앞쪽이 붓털마다 다른 데서 끝난다: 뾰족하게 모으면 손에 쥔 단검처럼 보인다(R2909). uTipAge = 앞 끝의 나이
function soft(m,dart){const f=m.fragmentShader,a='void band(float u,float v){',b='/* 칼이 멎으면';if(!f.includes(a)||!f.includes(b))return;if(dart)m.uniforms.uTipAge={value:0};
 m.fragmentShader=f.replace(a,(dart?'uniform float uTipAge;float fray(float u,float v){float L=.24*n1(v*13.+5.)+.13*n1(v*43.)+.95*(v-.5)*(v-.5);return smoothstep(L-.03,L+.05,u-uTipAge+.015);}\n':'')+'float inner(float v){return smoothstep(0.,.55,v*1.4+.5*(n1(v*46.+3.)-.5));}\n'+a).replace(b,(dart?'a*=fray(u,v);':'')+'a*=inner(v);'+b);}
function build(r,A){const T=r.T,k=A.look,rig=k.rig,C=HERO[A.id];if(!C||!rig.motion.hands||rig.ix.Weapon!==undefined)return null;const one=(n,dart)=>{const t=make(T,C,k.trail.mesh.layers.mask,rig);t.mesh.name=n;soft(t.mesh.material,dart);return t;};stats.built++;
 return{T,A,rig,C,plan:plan(rig.motion),H:hands(rig.ix).map(h=>({...h,trail:one('r2908-hand-ink-'+h.k),p:[0,0,0],was:null,cut:0,no:0,far:0,show:0,sign:1,side:null,over:true})),dart:one('r2908-hand-jab',true),jab:null,t:NaN,at:0,turn:null,hit:9,key:'',cuts:0,since:NaN,warm:false};}
const every=f=>{if(L){for(const h of L.H)f(h.trail,h);f(L.dart,null);}};
function free(){every(({mesh:m})=>{m.removeFromParent();m.geometry.dispose();m.material.dispose();});}
const wipe=()=>{every((t,h)=>{t.clear();if(h){h.was=null;h.over=true;}});if(L)L.t=NaN;};
// 처음 치는 순간 멈칫하지 않게, 서 있는 동안 셰이더와 그림을 올려 둔다
function warm(r,now){if(L.warm)return;if(!(now-L.since<CUT.rest*4))L.since=now;if(now-L.since<CUT.rest||!L.dart.inked())return;L.warm=true;const R=r.renderer,m=L.dart.mesh,p=m.parent,s=new L.T.Scene();G(()=>R.initTexture(m.material.uniforms.tB.value));s.add(m);m.visible=true;G(()=>R.compileAsync?R.compileAsync(s,r.camera).catch(()=>{}):R.compile(s,r.camera));m.visible=false;p.add(m);}
function step(scene){const r=host(),now=clock();if(!r||!on||stats.errors>=3||!Number.isFinite(now))return;const A=actor();if(!A||!HERO[A.id]||!A.look){wipe();return;}
 if(!L||L.A!==A){if(L)free();L=build(r,A);if(!L)return;}const home=A.look.trail.mesh;every(({mesh:m})=>{if(m.parent!==scene)scene.add(m);});if(L.t===now)return;every(({mesh:m})=>{/* 뼈대의 자리 → 장면: 몸과 같은 틀 */m.layers.mask=home.layers.mask;m.position.copy(home.position);m.scale.copy(home.scale);m.updateMatrixWorld(true);});
 const {rig,C}=L,s=rig.state,dt=now-L.t,jump=rig.root.jump,ok=dt>0&&dt<=CUT.gap&&!jump,key=s.kind+s.clip+s.stroke;if(dt<0||jump)every((t,h)=>{t.clear();if(h)h.over=true;});L.t=now;let inked=true;every(t=>{inked=!!t.inked()&&inked;});if(inked)warm(r,now);
 const chain=s.kind==='attack',act=chain||s.kind==='skill'&&s.clip!=='Dash',hit=chain?s.t-s.lead:9,at=chain?rig.shotTime(s.t)-rig.motion.hit:0,fresh=hit<L.hit-.05;L.hit=hit;if(key!==L.key){L.key=key;every(t=>t.seed());}if(fresh)L.cuts++;
 const E=r.camera?.matrixWorld?.elements,V=E?[E[8],E[9],E[10]]:[.612,.5,.612],yaw=rig.root.yaw,cs=Math.cos(yaw),sn=Math.sin(yaw),turn=L.turn=a=>[a[0]*cs+a[2]*sn,a[1],a[2]*cs-a[0]*sn];
 for(const [i,h] of L.H.entries()){reach(rig,h,h.p);const q=h.was,W=chain?L.plan[s.stroke]?.[i]:null;if(fresh||!act)h.over=false;
  if(inked&&dt>0&&q&&ok)path(h,W,q,at,L.at,dt,(p,b,u,m)=>brush(h,b,p,now-dt*(1-u),dt/m,W,W?L.at+(at-L.at)*u:0,{chain,act,V,turn,rig}));else if(!ok)h.over=true;
  h.was=[...h.p];}
 L.at=at;
 const J=act?CUT.jab[A.id]?.[chain?s.stroke:s.clip]:null;if(inked)thrust(J,chain?hit:J?s.t-J[5]:9,now,V,turn([0,0,1]),chain?rig.motion.hands[s.stroke]:rig.motion.casts?.[s.clip]?.[0]?.[0]||'R',!chain||CUT.last[A.id]===s.stroke);const a=A.look.sources[0]?.opacity??1;{const u=L.dart.mesh.material.uniforms.uTipAge,p=L.dart.pts;if(u&&p.length)u.value=clamp((now-p[p.length-1].t)/(inked?C.ink.life:C.life),0,1);}every(t=>{t.mesh.material.uniforms.uA.value=C.a*a;t.draw(now,inked?C.ink.life:C.life);if(t.mesh.visible)stats.frames++;});}
// 느린 화면에서는 한 장면에 손이 .8m 넘게 간다 → 앞 장면의 손에서 지금 손까지를, 동작에 적힌 손의 길을 따라 .008초씩 나눠 잇는다(기술은 그대로 한 토막)
function path(h,W,q,at,was,dt,f){const m=W&&at>was&&at-was<=CUT.gap?clamp(Math.round((at-was)/W.dt),1,12):1;if(m<2){f(h.p,q,1,1);return;}const on=t=>{const x=clamp(t/W.dt+W.c0,0,W.p.length-1.001),i=Math.floor(x),a=W.p[i],b=W.p[i+1];return L.turn(a.map((y,c)=>y+(b[c]-y)*(x-i)));},a=on(was),b=on(at),d0=sub(q,a),d1=sub(h.p,b);let last=q;
 for(let k=1;k<=m;k++){const u=k/m,o=k===m?h.p:on(was+(at-was)*u).map((y,c)=>y+d0[c]+(d1[c]-d0[c])*u);f(o,last,u,m);last=o;}}
// 한 토막: b 에서 p 까지. 붓을 대고 있으면 띠에 한 칸을 더하고, 떼는 순간 끝을 가늘게 한다
function brush(h,b,p,t,dt,W,at,{chain,act,V,turn,rig}){const d=sub(p,b),l=hypot(...d),v=dt>0?l/dt:0,near=!act?0:!chain?1:!W?0:clamp((at-W.from)/.02+.5,0,1)*(at<=W.to?1:0),w=h.over?0:clamp((v-(chain?CUT.on*.6:CUT.skill))/CUT.full,0,1)*near,P=h.trail.pts,e=P[P.length-1],drawn=!!e&&e.j>=h.cut&&e.w>0;
 if(!(w>.04)){if(drawn&&!h.over){/* 막 대자마자 뗀 것은 손을 드는 끝이다: 다시 긋는다 */h.over=chain&&(h.far>.2||at>0);lift(h);h.cut++;}return;}
 const x=cross(V,d),n=hypot(...x);if(!drawn){h.far=h.show=0;h.side=null;h.cut=L.cuts+(h.no=(h.no+1)%64)/64;/* 날을 바깥에: 이어 치기는 손이 도는 축으로, 기술은 어깨에서 먼 쪽으로 정하고 한 획 안에서는 바꾸지 않는다 */if(W)h.sign=dot(V,turn(W.axis))>0?-1:1;else{const o=[0,0,0];rig.at(h.root,null,o);h.sign=dot(x,sub(p,o))<0?-1:1;}}
 h.far+=l;h.show+=n;if(n>l*.10){const u=x.map(y=>y*h.sign/n);if(h.side){const f=1-Math.exp(-dt*60);h.side=h.side.map((y,c)=>y+(u[c]-y)*f);const z=hypot(...h.side)||1;h.side=h.side.map(y=>y/z);}else h.side=u;}if(!h.side)return;
 const put=(o,t,far,k)=>{h.trail.push(o.map((y,c)=>y-h.side[c]*k*(1-CUT.out)),o.map((y,c)=>y+h.side[c]*k*CUT.out),t,w,0,.06,h.cut);P[P.length-1].s=far*1.1/CUT.open;};if(!drawn)put(b,t-dt,0,CUT.w*.3);put(p,t,h.far,CUT.w*clamp((v-CUT.lift[0])/CUT.lift[1],.10,1));stats.points++;}
// 붓을 뗀 끝은 붓끝처럼 가늘게 한다
function lift(h){const P=h.trail.pts;for(let i=P.length-1,m=0;i>=0&&P[i].j===h.cut&&m<CUT.fade;i--){const p=P[i],f=ease(m/CUT.fade),c=p.a.map((x,q)=>x+(p.b[q]-x)*(1-CUT.out));if(i)m+=hypot(...sub(c,P[i-1].a.map((x,q)=>x+(P[i-1].b[q]-x)*(1-CUT.out))));p.a=p.a.map((x,q)=>c[q]+(x-c[q])*f);p.b=p.b.map((x,q)=>c[q]+(x-c[q])*f);}}
function thrust(J,hit,now,V,d,who,all){if(!J||hit<J[0]||hit>.12){L.jab=null;return;}if(L.jab?.n>=1)return;const [l,g]=L.H.map(h=>h.p),c=who==='B'?l.map((x,i)=>(x+g[i])/2):[...(who==='L'?l:g)],P=L.dart.pts;if(!L.jab){L.dart.seed();const m=max(0,...L.H.map(h=>cue(who,h.k)&&h.cut>=L.cuts?h.show:0));L.size=all?1:1-ease((m-CUT.show[0])/(CUT.show[1]-CUT.show[0]));}L.jab={t:L.jab?.t??now,n:clamp((hit-J[0])/J[1],.15,1)};for(let i=P.length-1;i>=0;i--)P.splice(i,1);if(L.size<.2)return;
 const x=cross(d,V),k=J[4]/(hypot(...x)||1),S=x.map(y=>y*k),n=L.jab.n*(2-L.jab.n),to=-J[2]+(J[2]+J[3])*n;for(let i=0;i<=12;i++){const u=i/12,/* 손 쪽을 넓게 열고 앞은 조금만 모은다, 살짝 휘어서 */f=(.18+.82*ease(u/.24))*(1-.42*ease((u-.5)/.5))*(.55+.45*L.size),e=(4*u*(1-u)-.5)*.32,o=c.map((y,q)=>y+d[q]*(-J[2]+(to+J[2])*u)+S[q]*e);P.push({a:o.map((y,q)=>y-S[q]*f),b:o.map((y,q)=>y+S[q]*f),t:L.jab.t+J[1]-L.C.ink.life*.8*(1-u),w:1,k:1,s:9,j:0});}}
Q.each(s=>{try{step(s);}catch(e){fail(e);G(wipe);}});
window.__STORYWORLD_HAND_INK_R2908__={revision:REV,HERO,CUT,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)wipe();return on;},live:()=>!!L&&(L.H.some(h=>h.trail.mesh.visible)||L.dart.mesh.visible),trails:()=>L?[...L.H.map(h=>h.trail),L.dart]:[],plan:()=>L?.plan||null,inspect:()=>({revision:REV,on,...stats,lastError})};
})();
