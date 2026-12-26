// R2577 미카엘라 장미 먹 — 지팡이를 휘두르면 하트가 쓸고 간 자리에, 칼을 쓰는 영웅과 같은 굵은 붓 자국(R1618)을 미카엘라의 장미빛으로 깐다.
//  · 전에는 지팡이가 초당 15~49m 로 도는데도 아무 자취가 없어, 네 타와 Q·E·R 의 큰 휘두름이 팔만 움직인 것처럼 보였다.
//  · 뼈대(R1600)가 그 장면에 놓은 지팡이 자리를 그대로 읽는다. 이어 치기에서는 한쪽으로 쓸고 가는 동안에만, 기술에서는 크게 휘두르는 동안에만 긋는다(드는 동작·걷기·막기·맞기에는 없다).
//  · 몸 앞은 .28, 그 밖은 .66(R1475 의 설정값을 따름). 판정·시간·입력·자세는 읽기만 한다. 무한의 탑과 배치 영웅에는 없다.
(()=>{'use strict';
if(window.__STORYWORLD_MICHAELA_WAND_INK_R2577__)return;const Q=window.__STORYWORLD_HERO_SHADE_R1617__?.kit,{makeTrail:make,sweepOf}=window.__STORYWORLD_HERO_LOOK_R1600__||{},RIG=window.__STORYWORLD_HERO_RIG_R1600__;if(!Q||!make||!sweepOf||!RIG)return;
const REV='R2577-michaela-wand-ink-2',KEY='storyworld.r2577.wand',{hypot,abs,min}=Math,{clamp,G,host,clock,actor}=Q;
// main 의 .22배가 붓털의 바탕빛이 된다(R1618 셰이더) → 풀밭 위에서도 장미빛이 남게 1 보다 크게. r0·r1: 손잡이에서 잰 띠의 안팎(하트 끝 = .58)
const CFG=Object.freeze({dark:[.20,.01,.09],main:[1.75,.12,.80],hot:[1,.90,.95],a:.60,life:.13,ink:Object.freeze({r0:.11,r1:.80,thrust:.17,ink:[.40,.012,.18],edge:[1,.60,.82],life:.24,wash:.22,fold:-.4/* 한 타가 한 획이다: 옆에서 돌려 내리찍는 타에서도 붓을 떼지 않는다 */})});
// from: 쓸기 시작하는 때를 손으로 정한 타. 첫 타는 어깨 뒤에서 머리 위로 넘어오는 데서부터(내리찍는 데서만 그으면 짧고 넓어 세모로 보인다), 넷째 타는 내리다가 옆으로 꺾이는 데서부터
// 붓끝: 지팡이가 느려지면(lift[0] m/초 아래) 붓을 떼듯 끝이 가늘어진다. arc: 한 장면에 크게 돈 지팡이는 손 둘레로 이만큼(라디안)씩 나눠 이어 둥근 호가 된다
// jab: 넷째 타(3)는 화면 깊이 쪽으로 쓸어 거의 안 보인다 → 끝에 하트가 나가는 쪽으로 뻗는 붓 자국을 하나 더 긋는다. [뻗기 시작, 다 뻗기까지, 지팡이 끝에서 물러난 거리]
const CUT=Object.freeze({on:5,skill:8,full:7,gap:.1,rest:1.2,from:Object.freeze([-.086,,,-.052]),lift:Object.freeze([8,11]),arc:.10,/* 폭은 쓸고 온 길이를 따른다: 짧은 휘두름이 넓으면 세모로 보인다. [처음 몫, 다 넓어지는 길이 m] */reach:Object.freeze([.22,1.9]),/* 광선을 쏜 뒤 지팡이를 거두는 동작에는 긋지 않는다(초) */cast:Object.freeze({W:.3}),jab:Object.freeze({3:Object.freeze([-.02,.05,.10])})});
let on=G(()=>localStorage.getItem(KEY),null)!=='off',L=null;const stats={cuts:0,points:0,frames:0,built:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
// 손 쪽 가장자리는 붓털 결로 풀리게(자로 자른 듯한 안쪽 변이 남지 않게). 이 띠의 셰이더에만 넣는다
function soft(m){const f=m.fragmentShader,a='void band(float u,float v){',b='/* 칼이 멎으면';if(f.includes(a)&&f.includes(b))m.fragmentShader=f.replace(a,'float inner(float v){return smoothstep(0.,.55,v*1.4+.5*(n1(v*46.+3.)-.5));}\n'+a).replace(b,'a*=inner(v);'+b);}
function build(r,A){const T=r.T,k=A.look,K=CFG.ink;if(k.rig.ix.Weapon===undefined)return null;const one=n=>{const t=make(T,CFG,k.trail.mesh.layers.mask,k.rig);t.mesh.name=n;soft(t.mesh.material);return t;},trail=one('r2577-michaela-wand-ink'),dart=one('r2577-michaela-wand-jab');stats.built++;return{T,A,trail,dart,rig:k.rig,sweep:sweepOf(RIG,k.rig.motion,K.r0,K.r1),a:[0,0,0],b:[0,0,0],p:[0,0,0],o:[0,0,0],v:0,w:0,far:0,jab:null,x:0,z:0,t:NaN,hit:9,key:'',cuts:0,since:NaN,warm:false};}
function free(S){for(const {mesh:m} of [S.trail,S.dart]){m.removeFromParent();m.geometry.dispose();m.material.dispose();}}
const wipe=()=>{if(L){L.trail.clear();L.dart.clear();L.t=NaN;}};
// 처음 휘두르는 순간 멈칫하지 않게, 서 있는 동안 셰이더와 그림을 올려 둔다
function warm(r,now){if(L.warm)return;if(!(now-L.since<CUT.rest*4))L.since=now;if(now-L.since<CUT.rest||!L.trail.inked())return;L.warm=true;const R=r.renderer,m=L.trail.mesh,p=m.parent,s=new L.T.Scene();G(()=>R.initTexture(m.material.uniforms.tB.value));s.add(m);m.visible=true;G(()=>R.compileAsync?R.compileAsync(s,r.camera).catch(()=>{}):R.compile(s,r.camera));m.visible=false;p.add(m);}
function step(scene){const r=host(),now=clock();if(!r||!on||stats.errors>=3||!Number.isFinite(now))return;const A=actor();if(!A||A.id!=='michaela'||!A.look){wipe();return;}
 if(!L||L.A!==A){if(L)free(L);L=build(r,A);if(!L)return;}const home=A.look.trail.mesh,two=[L.trail.mesh,L.dart.mesh];for(const m of two)if(m.parent!==scene)scene.add(m);if(L.t===now)return;for(const m of two){/* 뼈대의 자리 → 장면: 몸과 같은 틀 */m.layers.mask=home.layers.mask;m.position.copy(home.position);m.scale.copy(home.scale);m.updateMatrixWorld(true);}
 const {rig,trail,dart}=L,K=CFG.ink,s=rig.state,dt=now-L.t,ok=dt>0&&dt<=CUT.gap&&!rig.root.jump,key=s.kind+s.clip+s.stroke;if(dt<0||rig.root.jump){trail.clear();dart.clear();}L.t=now;
 rig.blade(L.a,K.r0);rig.blade(L.b,K.r1);const v=ok?hypot(L.b[0]-L.p[0],L.b[1]-L.p[1],L.b[2]-L.p[2])/dt:0;const was={a:L.o.slice(),b:L.p.slice(),v:L.v,w:L.w};for(let i=0;i<3;i++){L.p[i]=L.b[i];L.o[i]=L.a[i];}L.v=v;L.w=0;dart.inked();if(!trail.inked()){trail.draw(now,CFG.life);return;}warm(r,now);
 if(key!==L.key){L.key=key;trail.seed();}const chain=s.kind==='attack',act=chain||s.kind==='skill'&&s.clip!=='Dash',hit=chain?s.t-s.lead:9,W=chain?L.sweep?.[s.stroke]:null;if(hit<L.hit-.05){L.cuts++;stats.cuts++;}L.hit=hit;
 const near=t=>{if(!chain)return 1;if(!W)return 0;const m=rig.shotTime(t)-rig.motion.hit;return clamp((m-(CUT.from[s.stroke]??W[0]))/.02,0,1)*clamp((W[1]+.02-m)/.04,0,1);},// 장면 사이의 자리에서도 제 때에만 긋는다(back = 지금에서 얼마나 앞인가)
  press=(q,back)=>act&&ok&&!(!chain&&s.t>=(CUT.cast[s.clip]??9))?clamp((q-(chain?CUT.on:CUT.skill))/CUT.full,0,1)*near(s.t-back):0,w=press(v,0);
 if(dt>0){L.w=w;sweep(was,ok?dt:0,now,press,v,abs(hit-.04)<.07?.09:.05);if(w>0)stats.points++;jab(r,chain?CUT.jab[s.stroke]:null,hit,now);}
 for(const t of [trail,dart]){t.mesh.material.uniforms.uA.value=CFG.a*(A.look.sources[0]?.opacity??1);t.draw(now,K.life);}if(trail.mesh.visible)stats.frames++;}
// 앞 장면의 지팡이에서 지금 지팡이까지를 손 둘레로 고르게 나눠 잇는다. 폭은 바깥 끝에서 손 쪽으로, 빠를수록 넓다
function sweep(q,dt,now,press,v,hold){const {trail,a,b}=L,D=(x,y)=>[x[0]-y[0],x[1]-y[1],x[2]-y[2]],d1=D(b,a),d0=D(q.b,q.a),n1=hypot(...d1)||1,n0=hypot(...d0)||1,c=clamp((d0[0]*d1[0]+d0[1]*d1[1]+d0[2]*d1[2])/(n0*n1),-1,1),t=Math.acos(c),n=dt>0&&(press(v,0)>0||q.w>0||press(v,dt*.5)>0)&&t<2.6?clamp(Math.ceil(t/CUT.arc),1,14):1,sn=Math.sin(t);
 for(let j=1;j<=n;j++){const u=j/n,x=n>1&&sn>1e-3?Math.sin((1-u)*t)/sn:1-u,y=n>1&&sn>1e-3?Math.sin(u*t)/sn:u,vv=q.v+(v-q.v)*u,z=press(vv,dt*(1-u)),e=[0,0,0],h=[0,0,0];for(let i=0;i<3;i++){const o=q.a[i]+(a[i]-q.a[i])*u,d=(d0[i]/n0*x+d1[i]/n1*y)*n1;e[i]=n>1?o+d:b[i];h[i]=n>1?d:d1[i];}L.far=z>.02?L.far+(L.tip?hypot(e[0]-L.tip[0],e[1]-L.tip[1],e[2]-L.tip[2]):0):0;L.tip=e;const g=clamp((vv-CUT.lift[0])/CUT.lift[1],.05,1)*min(1,CUT.reach[0]+(1-CUT.reach[0])*L.far/CUT.reach[1]);trail.push(h.map((x,i)=>e[i]-x*g),e,now-dt*(1-u),z,0,hold,L.cuts);}}
function jab(r,J,hit,now){if(!J||hit<J[0]||hit>.12){L.jab=null;return;}if(L.jab&&L.jab.n>=1)return;const d=[0,1,2].map(i=>(L.b[i]-L.a[i])/(CFG.ink.r1-CFG.ink.r0)),l=hypot(...d)||1,E=r.camera?.matrixWorld?.elements,V=E?[E[8],E[9],E[10]]:[.612,.5,.612];for(let i=0;i<3;i++)d[i]/=l;L.jab={t:L.jab?.t??now,n:clamp((hit-J[0])/J[1],.15,1)};if(L.jab.t===now)L.dart.seed();L.dart.stab(L.b.map((x,i)=>x-d[i]*J[2]),d,V,L.jab.n,L.jab.t+J[1],CFG.ink.life);}
Q.each(s=>{try{step(s);}catch(e){fail(e);wipe();}});
window.__STORYWORLD_MICHAELA_WAND_INK_R2577__={revision:REV,CFG,CUT,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)wipe();return on;},live:()=>!!L?.trail.mesh.visible,trail:()=>L?.trail||null,dart:()=>L?.dart||null,inspect:()=>({revision:REV,on,live:!!L?.trail.mesh.visible,...stats,lastError})};
})();
