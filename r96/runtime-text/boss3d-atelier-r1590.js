// R1590 새 3D 보스 — 2D 원화 조각으로 지은 모델과 새 동작을 '살아 있는 그림' 한 장으로 싸움터에 세운다(타락천사 기사, 불면 순환의 뒤틀린 문 last301).
//  · 사용자 2026-12-23: "맵은퀄이괜찮은데 몹과 영웅들모션이 주로문제", "쓰리디로가는데 투디급이미지로", "보스들부터", "타락천사 새 3d퀄리티 좋네 저런식으로하면됨", 결정 카드 '기본으로 켜기'.
//  · 모델: R1395 029 원화에서 뜬 조각을 뼈대에 입힌 GLB(뼈 214개, 동작 9가지). 외부 생성기 없이 스크립트로 지었다. 옷자락과 깃 끝은 여기서 사슬로 흔들린다.
//  · 그리기: 매 장면 작은 그림판에 두 배로 그려 2D 몹과 같은 먹선·한지빛 테·색 거르개·등불빛을 입혀 카드 한 장으로 붙인다. 2D 몸 그림 명령만 빼고 바닥·이펙트·체력 막대·다른 몹은 건드리지 않는다.
//  · 전투 판정·수치·맵·서사는 그대로다. 동작 시각을 엔진의 공격 단계에 맞춰, 엔진이 때리는 순간이 칼이 닿는 순간이다.
//  · 켜고 끄기: R1396 설정 키 하나(storyworld.r1396.mob3d)를 따른다. 정한 적이 없으면 3D, 끄면 바로 2D. 낮은 성능 단계(R1023 0·1)와 사몽·무한생존·무한의 탑은 예전 그대로다.
//  · 모델을 받는 동안, 못 받았을 때, 휘두르는 도중에는 2D 가 그대로 나온다.
//  · 미검증: 실제 그래픽 장치와 휴대폰 실기기 프레임, 자연 플레이(헤드리스 소프트웨어 렌더만).
/* R1590 보스 붓질 재질 — 뷰어와 게임이 같이 쓴다. 그림(atlas) × 꼭짓점 그늘 × 위 왼쪽 빛 + 쇠 윤기 + 가장자리 빛 */
(function(root){
'use strict';
const VS_HEAD=`#include <common>
uniform float uFloor9;
attribute vec4 color;varying vec3 vN9;varying vec4 vC9;varying float vS9;varying float vD9;varying vec3 vP9;`;
const VS_BODY=`#include <begin_vertex>
vec3 n9=normal;
#ifdef USE_SKINNING
mat4 b9=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w);
n9=mat3(bindMatrixInverse)*(mat3(b9)*(mat3(bindMatrix)*n9));
#endif
vN9=normalize(normalMatrix*n9);vC9=color;vP9=position;`;
const VS_END=`{float sF=length(modelMatrix[1].xyz),dF=uFloor9-(modelMatrix*vec4(transformed,1.)).y;if(dF>0.)transformed.y+=dF*.94/max(sF,1e-5);}   // 바닥 아래로 내려간 천과 깃은 바닥에 눕힌다(순서는 지킨다)
#include <project_vertex>
{float sF=max(1e-5,length(modelViewMatrix[1].xyz));vS9=(mvPosition.x-modelViewMatrix[3].x)/sF;vD9=(dot(mvPosition.xyz-modelViewMatrix[3].xyz,normalize(vec3(0.,-modelViewMatrix[1].z,modelViewMatrix[1].y))))/sF;}   // vD9: 바닥을 따라 잰 앞뒤(+ 가 보는 쪽)`;
const FS_HEAD=`#include <common>
varying vec3 vN9;varying vec4 vC9;varying float vS9;varying float vD9;
uniform vec3 uL9;uniform vec4 uKey9;uniform vec4 uShade9;uniform vec4 uRim9;uniform float uSpec9;uniform float uFlash9;uniform vec4 uTint9;uniform float uDis9;uniform float uFade9;varying vec3 vP9;uniform float uHot9;uniform float uFlat9;uniform float uFar9;
float h9n(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float n9n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h9n(i),h9n(i+vec3(1,0,0)),f.x),mix(h9n(i+vec3(0,1,0)),h9n(i+vec3(1,1,0)),f.x),f.y),mix(mix(h9n(i+vec3(0,0,1)),h9n(i+vec3(1,0,1)),f.x),mix(h9n(i+vec3(0,1,1)),h9n(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const FS_BODY=`#include <opaque_fragment>
{vec3 q9=normalize(vN9);if(!gl_FrontFacing)q9=-q9;
float ao=clamp(dot(vC9.rgb,vec3(.3333))*1.39,0.,1.);
float l9=dot(q9,uL9);float w9=smoothstep(-.55,.95,l9);
vec3 alb=gl_FragColor.rgb*vC9.rgb*1.389;
vec3 lit=mix(uShade9.rgb*uShade9.a,uKey9.rgb*uKey9.a,w9);
float p9=max(1.-smoothstep(.0,.03,vC9.a),uFlat9);lit=mix(lit,vec3(mix(.90,1.20,w9)),p9);   // 원화를 통째로 입힌 조각은 붓질이 이미 명암을 품고 있어 빛을 옅게만 얹는다
float st9=smoothstep(.955,.985,vC9.a);   // 칼날: 어느 쪽을 봐도 몸보다 한 단계 밝다
lit*=mix(1.07,.88,smoothstep(-1.15,1.15,vS9));   // 원화처럼 화면 왼쪽이 밝고 오른쪽이 가라앉는다
lit*=mix(uFar9,1.07,smoothstep(-.72,.16,vD9));lit=mix(lit,vec3(mix(1.02,1.34,w9)),st9);   // 먼 쪽 날개는 가라앉고 가까운 머리·어깨가 앞으로 나온다(2D 원화의 앞뒤 순서)
vec3 c9=alb*lit;
float lum=dot(gl_FragColor.rgb,vec3(.3,.59,.11));
vec3 h9=normalize(uL9+vec3(0.,0.,1.));float s9=pow(max(dot(q9,h9),0.),mix(8.,34.,vC9.a));
c9+=uKey9.rgb*s9*vC9.a*uSpec9*(.25+lum*1.6)*ao*(1.-.72*st9);
float r9=pow(1.-clamp(q9.z,0.,1.),2.6)*smoothstep(-.15,.75,dot(q9,vec3(uL9.x,uL9.y,0.)*1.2))*(gl_FrontFacing?1.:0.);   // 뒷면 모서리의 흰 점을 막는다
c9+=uRim9.rgb*uRim9.a*r9*(.35+lum)*ao;
if(!gl_FrontFacing)c9*=1.28;   // 깃·천의 안쪽 면: 뒷면 그늘값을 그대로 쓰므로 조금 들어 올린다
c9=max(c9,alb*.30+vec3(.052,.046,.052));   // 그늘이 새까맣게 뭉개지지 않게 바닥값을 둔다
#ifdef HOT9
{vec3 a9=gl_FragColor.rgb;float hl=clamp((a9.r-a9.b-.27)/.30,0.,1.)*clamp((a9.r-.45)/.25,0.,1.);   // 원화의 용암빛: 그늘에서도 스스로 빛나고, 식으면 검붉은 돌이 된다
float hk=clamp(uHot9,0.,1.),hu=max(uHot9-1.,0.);vec3 m9=texture2D(map,vMapUv,3.).rgb;float hg=clamp((m9.r-m9.b-.12)/.34,0.,1.)*(1.-hl);
c9=mix(c9,mix(vec3(.150,.062,.052),a9*vec3(1.13,1.05,.98)*(1.+.42*hu),hk*hk*(3.-2.*hk)),hl);
c9+=vec3(.30,.085,.018)*hg*(.45*hk+1.15*hu)*ao;}   // 틈 둘레 바위에 번지는 열
#endif
c9=mix(c9,uTint9.rgb,uTint9.a);
float d9=0.;if(uDis9>0.){float q=n9n(vP9*9.)*.62+n9n(vP9*31.)*.38;d9=q-uDis9*1.12+.06;if(d9<0.)discard;c9=mix(vec3(.10,.085,.09),c9,smoothstep(0.,.10,d9));}
gl_FragColor=vec4(c9+vec3(uFlash9),uFade9);
#ifdef ENC9
gl_FragColor.rgb=mix(gl_FragColor.rgb*12.92,1.055*pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.41666))-.055,step(.0031308,gl_FragColor.rgb));gl_FragColor.a=1.;
#endif
}`;
function make(T,map,o={}){
  const M=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.45,transparent:false});
  const u={uL9:{value:new T.Vector3(-.5,.66,.56).normalize()},uKey9:{value:new T.Vector4(1.0,.985,.965,1.4)},uShade9:{value:new T.Vector4(.90,.90,1.04,.38)},uRim9:{value:new T.Vector4(1.,.96,.90,o.rim??.75)},uSpec9:{value:o.spec??1.25},uFlash9:{value:0},uDis9:{value:0},uFade9:{value:1},uFloor9:{value:0},uHot9:{value:1},uFlat9:{value:o.flat||0},uFar9:{value:o.far??.86},uTint9:{value:new T.Vector4(0,0,0,0)}};
  if(o.enc||o.hot)M.defines={...(o.enc?{ENC9:1}:{}),...(o.hot?{HOT9:1}:{})};
  Object.assign(M.userData,{u9:u});
  M.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>',VS_HEAD).replace('#include <begin_vertex>',VS_BODY).replace('#include <project_vertex>',VS_END);s.fragmentShader=s.fragmentShader.replace('#include <common>',FS_HEAD).replace('#include <opaque_fragment>',FS_BODY);};
  M.customProgramCacheKey=()=>'boss-paint-r1590i'+(o.enc?'|enc':'')+(o.hot?'|hot':'');
  return M;
}
root.BOSS_PAINT_R1590={make};
})(typeof window!=='undefined'?window:globalThis);

/* R1590 보스 몸놀림 — 굽은 동작 읽기 + 이어 붙이기(관성 잇기) + 맞은 흔들림 + 옷자락·깃 끝 용수철. 뷰어와 게임이 같이 쓴다. */
(function(root){
'use strict';
const H=1/60;
function make(T,scene,anims,X,opt={}){
 const bones={};let skel=null,mesh=null;scene.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh){mesh=o;skel=o.skeleton;}});
 const V=(a)=>a?new T.Vector3(a[0],a[1],a[2]):new T.Vector3(),Q=()=>new T.Quaternion();
 // ---- 동작
 const clips={};for(const c of anims){const tr=[];for(const k of c.tracks){const j=k.name.lastIndexOf('.'),n=k.name.slice(0,j),b=bones[n];if(!b)continue;tr.push({b,n,q:/quaternion$/.test(k.name),v:k.values,k:k.times.length});}const m=(X.clips&&X.clips[c.name])||{};clips[c.name]={name:c.name,dur:c.duration,fps:(c.tracks[0].times.length-1)/c.duration,tr,loop:!!m.loop,m};}
 const rest={};for(const n in bones)rest[n]={p:bones[n].position.clone(),q:bones[n].quaternion.clone()};
 const animated=new Set();for(const c in clips)for(const t of clips[c].tr)animated.add(t.n);
 const A={T,scene,bones,clips,X,mesh,cur:null,t:0,off:null,offT:0,offD:.25,speed:1,wind:V([-.7,.1,.25]),windPow:1,floor:0,kickV:{},clock:0};
 const qa=Q(),qb=Q(),qi=Q(),v1=V(),v2=V(),v3=V(),v4=V();
 function sample(c,t,put){const f=Math.max(0,Math.min(1,t/c.dur))*(c.fps*c.dur),i=Math.min(Math.floor(f),Math.round(c.fps*c.dur)-1),u=f-i;for(const k of c.tr){const v=k.v;if(k.q){const a=i*4,b=a+4;qa.set(v[a],v[a+1],v[a+2],v[a+3]);qb.set(v[b],v[b+1],v[b+2],v[b+3]);qa.slerp(qb,u);put(k,qa,null);}else{const a=i*3,b=a+3;v1.set(v[a]+(v[b]-v[a])*u,v[a+1]+(v[b+1]-v[a+1])*u,v[a+2]+(v[b+2]-v[a+2])*u);put(k,null,v1);}}}
 const wind0=A.wind.clone(),last={};// 마지막으로 보인 (흔들림 얹기 전) 자세
 function apply(){if(!A.cur)return;const w=A.off?ease(A.offT/A.offD):0;
  sample(A.cur,A.t,(k,q,p)=>{const L=last[k.n]||(last[k.n]={q:Q(),p:V()});if(q){if(w>0&&A.off[k.n]&&A.off[k.n].q){qi.identity().slerp(A.off[k.n].q,w);q.premultiply(qi);}k.b.quaternion.copy(q);L.q.copy(q);}else{if(w>0&&A.off[k.n]&&A.off[k.n].p)p.addScaledVector(A.off[k.n].p,w);k.b.position.copy(p);L.p.copy(p);}});}
 const ease=x=>{x=Math.min(1,Math.max(0,x));return 1-x*x*x*(x*(x*6-15)+10);};
 /** 동작 바꾸기: 지금 보이는 자세와 새 동작 첫 자세의 차이를 재서 blend 초 동안 녹인다 */
 A.play=(name,o={})=>{const c=clips[name];if(!c)return false;if(A.cur===c&&!o.restart)return true;const t0=o.t||0;const had=A.cur;
  if(had&&(o.blend??.25)>0){const off={};sample(c,t0,(k,q,p)=>{const L=last[k.n];if(!L)return;const e=off[k.n]||(off[k.n]={});if(q){e.q=L.q.clone().multiply(qi.copy(q).invert());if(e.q.w<0)e.q.set(-e.q.x,-e.q.y,-e.q.z,-e.q.w);}else e.p=L.p.clone().sub(p);});A.off=off;A.offT=0;A.offD=o.blend??.25;}else A.off=null;
  A.cur=c;A.t=t0;return true;};
 // ---- 맞은 흔들림(어느 동작 위에나 얹힘)
 const K={};for(const [n,s] of Object.entries(X.kick||{}))if(bones[n])K[n]={b:bones[n],s,x:V(),v:V()};
 A.kick=(dx,dz,pow=1)=>{/* dx,dz: 몸 기준 밀리는 방향(왼쪽 +x, 앞 +z) */for(const n in K){const k=K[n],s=k.s;k.v.x+=dz*s[0]*pow*s[3];k.v.z+=-dx*s[1]*pow*s[3];k.v.y+=dx*s[2]*pow*s[3];}};
 function kicks(dt){for(const n in K){const k=K[n],w=k.s[3],z=k.s[4];if(k.x.lengthSq()<1e-9&&k.v.lengthSq()<1e-7)continue;const m=Math.max(1,Math.ceil(dt/H));for(let i=0;i<m;i++){const h=dt/m;k.v.addScaledVector(k.x,-w*w*h).multiplyScalar(Math.exp(-2*z*w*h));k.x.addScaledVector(k.v,h);}
   const a=k.x.length();if(a>1e-5){qi.setFromAxisAngle(v1.copy(k.x).divideScalar(a),Math.min(.9,a));k.b.quaternion.premultiply(qi);}}}
 // ---- 옷자락·깃 끝
 const chains=(X.chains||[]).map((c,ci)=>{const bs=c.b.map(n=>bones[n]);if(bs.some(b=>!b))return null;return {c,ph:c.ph??ci*2.399,parent:bs[0].parent,hp:V(),hq:Q(),pp:V(),tq:Q(),tp:Q(),seg:bs.map((b,i)=>{const tl=V(X.tails[c.b[i]]);return {b,ax:tl.clone().normalize(),len:tl.length(),rq:rest[c.b[i]].q.clone(),cur:V(),prev:V(),dir:V(),q:Q()};})};}).filter(Boolean);
 // 옆 사슬끼리 붙들기: 큰 천 한 장이 사슬마다 따로 놀아 늘어나거나 뭉치지 않게
 const rings=(X.rings||[]).map(r=>{const cs=r.c.map(i=>chains.find(c=>c.c===X.chains[i])).filter(Boolean);return {r,cs,d:null};}).filter(r=>r.cs.length>2);
 const cols=(X.cols||[]).map(c=>({b:bones[c.b],a:V(c.p),e:V(c.q),r:c.r,wa:V(),we:V(),pa:V(),pe:V()})).filter(c=>c.b);
 let init=false,acc=0;const sc3=V(),ps=V(),lastRoot=V();A.sc=1;
 function roots(){scene.updateWorldMatrix(true,true);scene.matrixWorld.decompose(ps,qa,sc3);A.sc=Math.abs(sc3.y);
  for(const c of chains){c.pp.copy(c.hp);c.parent.matrixWorld.decompose(v1,c.hq,v2);c.tp.copy(c.tq);c.tq.copy(c.hq);if(c.c.up){v1.set(0,0,1).applyQuaternion(c.hq);qb.setFromAxisAngle(v2.set(0,1,0),Math.atan2(v1.x,v1.z));c.tq.slerp(qb,c.c.up);}c.hp.copy(c.seg[0].b.position).applyMatrix4(c.parent.matrixWorld);}
  for(const c of cols){c.pa.copy(c.wa);c.pe.copy(c.we);c.wa.copy(c.a).applyMatrix4(c.b.matrixWorld);c.we.copy(c.e).applyMatrix4(c.b.matrixWorld);}}
 function ringRest(){for(const R of rings){R.d=[];const n=R.cs.length;for(let i=0;i<n;i++){const a=R.cs[i],b=R.cs[(i+1)%n],m=Math.min(a.seg.length,b.seg.length),o=[];for(let j=0;j<m;j++)o.push(a.seg[j].cur.distanceTo(b.seg[j].cur)/A.sc);R.d.push(o);}}}
 function lateral(){for(const R of rings){if(!R.d)continue;const n=R.cs.length,k=R.r.k??.5;for(let q=0;q<2;q++)for(let i=0;i<n;i++){const a=R.cs[i],b=R.cs[(i+1)%n],o=R.d[i];for(let j=0;j<o.length;j++){const p=a.seg[j].cur,s=b.seg[j].cur;v1.copy(s).sub(p);const d=v1.length(),d0=o[j]*A.sc,hi=d0*(R.r.max??1.2),lo=d0*(R.r.min??.6),e=d>hi?d-hi:d<lo?d-lo:0;if(e&&d>1e-6){v1.multiplyScalar(e*.5*k/d);p.add(v1);s.sub(v1);}}}
   for(const c of R.cs){hp.copy(c.hp);for(const s of c.seg){v1.copy(s.cur).sub(hp).normalize();s.cur.copy(hp).addScaledVector(v1,s.len*A.sc);hp.copy(s.cur);}}}}
 function settle(){for(const c of chains){c.pp.copy(c.hp);c.tp.copy(c.tq);qa.copy(c.tq);v1.copy(c.hp);for(const s of c.seg){qa.multiply(s.rq);v2.copy(s.ax).applyQuaternion(qa);s.cur.copy(v1).addScaledVector(v2,s.len*A.sc);s.prev.copy(s.cur);v1.copy(s.cur);}}for(const c of cols){c.pa.copy(c.wa);c.pe.copy(c.we);}ringRest();}
 /** 고리처럼 늘 화면을 마주 봐야 하는 것: 부모가 어디를 보든 화면 쪽으로 서고, 부모가 기운 만큼의 일부만 따라 기운다. 쓰러질 때는 부모를 그대로 따른다 */
 const fI=Q(),fA=Q(),fB=Q(),fC=Q(),fY=V([0,1,0]);
 function faceCam(){if(!Number.isFinite(A.camYaw))return;for(const c of chains){if(!c.c.face)continue;const s=c.seg[0];if(!c.rq0)c.rq0=s.rq.clone();
   v1.set(0,0,1).applyQuaternion(c.hq);fA.copy(c.hq).multiply(fB.setFromAxisAngle(fY,-Math.atan2(v1.x,v1.z)));fC.copy(fI).slerp(fA,c.c.lean??.3).multiply(fB.setFromAxisAngle(fY,A.camYaw)).multiply(c.rq0);
   const k=/death/.test(A.cur?.name||'')?Math.min(1,Math.max(0,(A.t-(c.c.let??.35))/.7)):0;if(k>0)fC.slerp(fA.copy(c.hq).multiply(c.rq0),k*k*(3-2*k));
   s.rq.copy(fA.copy(c.hq).invert()).multiply(fC);}}
 const bk=V();let swp=NaN;// 자락이 뒤로 흐르는 쪽과 세기(원화의 '늘 뒤로 날리는 치마')
 const hp=V(),hq=Q(),rd=V(),nx=V(),ca=V(),ce=V(),dq=Q();
 function noise(t,ph){return .55*Math.sin(t*1.31+ph)+.3*Math.sin(t*2.93+ph*1.7+1.3)+.22*Math.sin(t*6.1+ph*2.3);}
 function step(u){A.clock+=H;const S=A.sc,G=-10.5*S*H*H;if(X.trail&&Number.isFinite(A.rootYaw)){const r=A.rootYaw+(A.turn||0)*.5,p=X.trail,m9=A.cur&&A.cur.m,z9=m9&&m9.hit&&p.atk?Math.max(0,Math.min(1,(A.t-m9.hit+.16)/.1,(m9.hit+(p.hold??.6)-A.t)/.35)):0,f9=p.k*p.f+z9*(p.atk||0);A.wind.set(wind0.x*(1-p.k)-Math.sin(r)*f9,wind0.y*(1-p.k)+p.up+z9*(p.atkUp||0),wind0.z*(1-p.k)-Math.cos(r)*f9);
   if(p.sw){const nm=A.cur&&A.cur.name,g9=nm==='death'?0:m9&&m9.speed?p.sw.walk:p.sw.idle+(p.sw.atk-p.sw.idle)*(m9&&m9.hit?Math.max(0,Math.min(1,(A.t-m9.hit+.14)/.1,(m9.hit+(p.hold??.6)+.26-A.t)/.4)):0);swp=Number.isFinite(swp)?swp+(g9-swp)*(1-Math.exp(-H*14)):g9;bk.set(-Math.sin(r),p.sw.up||0,-Math.cos(r)).normalize();}}
  for(const c of chains){const p=c.c;hp.lerpVectors(c.pp,c.hp,u);hq.slerpQuaternions(c.tp,c.tq,u);const k=(p.w||5)**2*H*H,d=Math.exp(-(p.c||4)*H),gust=(p.wind||0)*A.windPow*S*H*H*(1+.75*noise(A.clock,c.ph)),mc=Math.cos((p.max||80)*Math.PI/180);
   for(let i=0;i<c.seg.length;i++){const s=c.seg[i],L=s.len*S;hq.multiply(s.rq);rd.copy(s.ax).applyQuaternion(hq);if(p.tr&&swp>0)rd.addScaledVector(bk,p.tr*swp/(1-Math.min(.9,p.tr*swp))).normalize();
    nx.copy(s.cur).sub(s.prev).multiplyScalar(d).add(s.cur);const kk=k*(p.taper?Math.pow(p.taper,i):1);
    nx.x+=(hp.x+rd.x*L-s.cur.x)*kk+A.wind.x*gust;nx.y+=(hp.y+rd.y*L-s.cur.y)*kk+G*(p.g??1)+A.wind.y*gust;nx.z+=(hp.z+rd.z*L-s.cur.z)*kk+A.wind.z*gust;
    if(p.flap){const f=p.flap*S*H*H*Math.sin(A.clock*(p.ff||9)+c.ph-i*1.1)*(.4+.6*i);nx.x+=f*c.hq.x*0+A.wind.z*f;nx.z-=A.wind.x*f;}
    v3.copy(nx).sub(hp).normalize();
    if(p.r)for(const o of cols){ca.lerpVectors(o.pa,o.wa,u);ce.lerpVectors(o.pe,o.we,u);v1.copy(ce).sub(ca);v2.copy(hp).addScaledVector(v3,L);v4.copy(v2).sub(ca);const t=Math.max(0,Math.min(1,v4.dot(v1)/(v1.lengthSq()+1e-9)));v1.multiplyScalar(t).add(ca);v4.copy(v2).sub(v1);const D=v4.length(),R=(o.r+p.r)*S;if(D<R&&D>1e-6){v2.addScaledVector(v4,(R-D)/D);v3.copy(v2).sub(hp).normalize();}}
    if(p.floor!==false){const y=hp.y+v3.y*L,f=A.floor+(p.fl||.02)*S;if(y<f){const ny=Math.max(-1,Math.min(1,(f-hp.y)/L)),hz=Math.hypot(v3.x,v3.z);const w=Math.sqrt(Math.max(0,1-ny*ny));if(hz>1e-4){v3.x*=w/hz;v3.z*=w/hz;}else{v3.x=w;v3.z=0;}v3.y=ny;}}
    const dt=v3.dot(rd);if(dt<mc){v1.copy(v3).addScaledVector(rd,-dt);if(v1.lengthSq()<1e-9)v1.set(1,0,0);v1.normalize();v3.copy(rd).multiplyScalar(mc).addScaledVector(v1,Math.sqrt(1-mc*mc));}
    s.prev.copy(s.cur);s.cur.copy(hp).addScaledVector(v3,L);s.dir.copy(v3);
    dq.setFromUnitVectors(rd,v3);hq.premultiply(dq);hp.copy(s.cur);}}lateral();}
 function write(){for(const c of chains){hq.copy(c.hq);hp.copy(c.hp);for(const s of c.seg){v1.copy(s.cur).sub(hp).normalize();qa.copy(hq).multiply(s.rq);rd.copy(s.ax).applyQuaternion(qa);dq.setFromUnitVectors(rd,v1);qb.copy(dq).multiply(qa);/* 세계 회전 */s.b.quaternion.copy(hq).invert().multiply(qb);hq.copy(qb);hp.addScaledVector(v1,s.len*A.sc);}}}
 // ---- 날개를 화면 쪽으로: 몸이 어디를 보든 날개가 칼날처럼 얇게 서지 않게, 뒤로 젖히는 정도를 보는 각도에 맞춰 바꾼다(2D 원화의 '늘 펼쳐 보이는 날개')
 const W=X.wings?{L:bones[X.wings.L],R:bones[X.wings.R],b:{L:NaN,R:NaN},l:{L:0,R:0},f:{L:0,R:0},hand:{L:bones.wcL,R:bones.wcR},fan:{L:[0,1,2,3,4].map(k=>bones['pf'+k+'L']).filter(Boolean),R:[0,1,2,3,4].map(k=>bones['pf'+k+'R']).filter(Boolean)}}:null,WT=[[-180,12],[-150,30],[-122,42],[-104,-27],[-88,-28],[-64,-21],[-45,-12],[-20,-3],[0,10],[30,30],[60,44],[92,48],[114,46],[134,-22],[152,-12],[180,12]];
 function swept(a){a=((a+180)%360+360)%360-180;for(let i=1;i<WT.length;i++)if(a<=WT[i][0]){const p=WT[i-1],q=WT[i],u=(a-p[0])/(q[0]-p[0]),k=u*u*(3-2*u);return p[1]+(q[1]-p[1])*k;}return WT[0][1];}
 const OT=[[-180,0],[-122,0],[-104,1],[-60,1],[-24,0],[180,0]];function opened(a){a=((a+180)%360+360)%360-180;for(let i=1;i<OT.length;i++)if(a<=OT[i][0]){const p=OT[i-1],q=OT[i],u=(a-p[0])/(q[0]-p[0]);return p[1]+(q[1]-p[1])*u*u*(3-2*u);}return 0;}
 A.camYaw=NaN;A.rootYaw=NaN;
 function wings(dt){if(!W||!Number.isFinite(A.camYaw))return;qa.identity();for(let o=W.L.parent;o;o=o.parent)qa.premultiply(o.quaternion);v1.set(0,0,1).applyQuaternion(qa);let cy=Math.atan2(v1.x,v1.z),back=0;if(Number.isFinite(A.rootYaw)){/* 날개는 무거워서 허리 비틀림을 조금만 따라온다: 베는 도중에 날개가 칼날처럼 서거나 앞뒤로 뒤집히지 않게 */let d=cy-A.rootYaw;d-=2*Math.PI*Math.round(d/(2*Math.PI));d-=(A.turn||0)*.85;/* 화면을 보려고 돌린 만큼은 비틀림이 아니다 */const keep=X.wings.keep??.35;back=-d*(1-keep);cy+=back;}
  if(back){qb.setFromAxisAngle(v2.set(0,1,0),back);qi.copy(qa).invert().multiply(qb).multiply(qa);for(const s of ['L','R'])W[s].quaternion.premultiply(qi);}
  /* 동작이 날개를 앞으로 감싸면(망토처럼) 화면 쪽으로 돌리던 보정을 푼다: 감싼 날개는 옆에서 이미 넓게 보인다 */
  if(!W.o)W.o={L:0,R:0};for(const s of ['L','R']){const h=W.hand[s];if(!h||!X.wings.wrap||!(A.cur&&A.cur.name===X.wings.wrap.clip)){W.o[s]=0;continue;}const q=s==='L'?1:-1;v1.copy(h.position).applyQuaternion(h.parent.quaternion).add(h.parent.position).applyQuaternion(W[s].quaternion).applyQuaternion(qa);const F=Math.atan2(v1.x*Math.sin(cy)+v1.z*Math.cos(cy),q*(v1.x*Math.cos(cy)-v1.z*Math.sin(cy)))*180/Math.PI,u=Math.max(0,Math.min(1,(F-X.wings.wrap.from)/(X.wings.wrap.to-X.wings.wrap.from))),g9=Math.max(0,Math.min(1,(Math.abs(Math.sin(cy-A.camYaw))-X.wings.wrap.side)/.2));W.o[s]=u*u*(3-2*u)*g9*g9*(3-2*g9);}
  const psi=(cy-A.camYaw)*180/Math.PI,k=dt>0?1-Math.exp(-dt/(X.wings.tau||.16)):0;
  const far9=X.wings.far,FR=far9&&far9.rest,rk=FR&&!(A.cur&&A.cur.m&&A.cur.m.hit)&&!(A.cur&&A.cur.name==='death')?1:0;W.rk=!init||!Number.isFinite(W.rk)?rk:W.rk+(rk-W.rk)*(dt>0?1-Math.exp(-dt/.13):0);const F9=n=>FR&&FR[n]!=null?far9[n]+(FR[n]-far9[n])*W.rk:far9[n];/* 서 있거나 걸을 때는 먼 날개를 바깥으로 더 펴서 머리 위로 처지지 않게 한다 */
  for(const s of ['L','R']){const q=s==='L'?1:-1,o9=1-W.o[s],b=(swept(-q*psi)-X.wings.base)*o9-W.o[s]*(X.wings.wrap?X.wings.wrap.near||0:0)*Math.max(0,-q*Math.sin(psi*Math.PI/180)),dead=A.cur&&A.cur.name==='death',far=X.wings.far,fw=A.cur&&A.cur.m&&A.cur.m.hit?(far&&far.atk)??.4:1,fo=far&&!dead?opened(-q*psi)*fw*o9:0,fn=far&&!dead?opened(q*psi)*fw*o9:0,l=dead?0:(X.wings.lift||0)*q*Math.sin(psi*Math.PI/180)*(1-fo-fn)+(fo?F9('lift')*fo:0)+(fn?(far.near||0)*fn:0),ne=X.wings.near,na=ne&&fn&&A.cur&&A.cur.m&&A.cur.m.hit&&!(X.wings.wrap&&A.cur.name===X.wings.wrap.clip)?fn*Math.max(0,Math.min(1,(A.t-A.cur.m.hit+.16)/.13)):0;W.n=W.n||{L:0,R:0};W.n[s]=Number.isFinite(W.b[s])&&init?W.n[s]+(na-W.n[s])*(dt>0?1-Math.exp(-dt/(na>W.n[s]?.06:.2)):0):na;if(!Number.isFinite(W.b[s])||!init){W.b[s]=b;W.l[s]=l;W.f[s]=fo;}else{W.b[s]+=(b-W.b[s])*k;W.l[s]+=(l-W.l[s])*k;W.f[s]+=(fo-W.f[s])*k;}
   /* 옆을 볼 때 먼 쪽 날개는 손목과 칼깃을 바깥으로 펼친다: 접힌 채면 머리 위에 갈고리처럼 선다 */
   if(W.f[s]>.01&&far){const z=q*W.f[s]*Math.PI/180;qb.setFromAxisAngle(v2.set(0,0,1),z*F9('hand'));W.hand[s].quaternion.premultiply(qb);W.fan[s].forEach((o,i)=>{qb.setFromAxisAngle(v2.set(0,0,1),z*F9('fan')*(1-i/4*.88));o.quaternion.premultiply(qb);});}
   /* 베며 내딛는 순간 몸이 꺼지는 만큼 가까운 날개는 뒤로 치켜 올라가 깃이 부채처럼 펴진다: 두건과 휘날리는 자락이 날개에 가리지 않는다 */
   if(W.n[s]>.01){const ne=X.wings.near,z=q*W.n[s]*Math.PI/180;qb.setFromAxisAngle(v2.set(0,0,1),z*ne.hand);W.hand[s].quaternion.premultiply(qb);W.fan[s].forEach((o,i)=>{qb.setFromAxisAngle(v2.set(0,0,1),z*ne.fan*(1-i/4*.88));o.quaternion.premultiply(qb);});qb.setFromAxisAngle(v2.set(0,0,1),z*ne.lift);W[s].quaternion.premultiply(qb);}
   qb.setFromAxisAngle(v2.set(0,1,0),q*W.b[s]*Math.PI/180);qi.copy(qa).invert().multiply(qb).multiply(qa);W[s].quaternion.premultiply(qi);/* 세운 축(바닥에 수직)으로 돌려야 몸을 숙여도 깃 끝 높이가 그대로다 */qb.setFromAxisAngle(v2.set(0,0,1),q*W.l[s]*Math.PI/180);W[s].quaternion.premultiply(qb);
   if(far&&far.scale){const n9=q*Math.sin(psi*Math.PI/180),u9=dead?0:Math.max(0,Math.min(1,(n9-.08)/.6)),e9=u9*u9*(3-2*u9);W.d=W.d||{L:0,R:0};if(!init)W.d[s]=e9;else W.d[s]+=(e9-W.d[s])*k;W[s].scale.setScalar(1-(1-far.scale)*W.d[s]);}/* 먼 쪽 날개는 작게: 원화처럼 앞뒤가 바로 갈린다 */
   /* 동작이 날개를 화면과 나란히 세우면(칼날처럼 얇아지면) 보이는 쪽으로 조금 되돌린다 */
   v1.set(0,0,1).applyQuaternion(W[s].quaternion).applyQuaternion(qa);const hz=Math.hypot(v1.x,v1.z);if(hz>.2){const R=Math.PI,wr=x=>{return x-2*R*Math.round(x/(2*R));},yt=cy+q*(W.b[s]+X.wings.base)*R/180,dl=wr(Math.atan2(v1.x,v1.z)-yt);let t0=wr(yt-A.camYaw);if(t0>R/2)t0-=R;else if(t0<-R/2)t0+=R;const th=t0+dl,m=Math.abs(th),l0=.66,l1=.98;if(m>l0&&o9>.02){const tn=Math.sign(th)*(l0+(l1-l0)*(1-Math.exp(-(m-l0)/(l1-l0))));qb.setFromAxisAngle(v2.set(0,1,0),(tn-th)*o9);qi.copy(qa).invert().multiply(qb).multiply(qa);W[s].quaternion.premultiply(qi);}}
   /* 칼을 치켜들며 몸을 틀면 먼 날개가 등 뒤로 넘어가 머리 뒤에 깃발처럼 선다: 앞쪽(보는 쪽)에서 너무 돌아가지 않게 잡는다 */
   if(far&&far.az&&W.d&&W.d[s]>.01&&W.hand[s]){v1.copy(W.hand[s].position).applyQuaternion(W.hand[s].parent.quaternion).add(W.hand[s].parent.position).applyQuaternion(W[s].quaternion).applyQuaternion(qa);const sg=Math.sin(psi*Math.PI/180)<0?-1:1,cc=Math.cos(A.camYaw),ss=Math.sin(A.camYaw),az=Math.atan2(-(v1.x*ss+v1.z*cc),(v1.x*cc-v1.z*ss)*sg)*180/Math.PI,m=Math.abs(az),[a0,a1]=far.az;if(m>a0){const over=m-a0-(a1-a0)*(1-Math.exp(-(m-a0)/(a1-a0)));qb.setFromAxisAngle(v2.set(0,1,0),-sg*Math.sign(az)*over*W.d[s]*Math.PI/180);qi.copy(qa).invert().multiply(qb).multiply(qa);W[s].quaternion.premultiply(qi);}}
   /* 먼 쪽 날개가 화면에서 서는 각도를 잡는다: 베느라 몸이 기울어도 머리 위로 치솟지 않고 머리 뒤에 낮고 작게 남는다 */
   if(far&&far.top!=null&&W.d&&W.d[s]>.01&&W.hand[s]){v1.copy(W.hand[s].position).applyQuaternion(W.hand[s].parent.quaternion).add(W.hand[s].parent.position).applyQuaternion(W[s].quaternion).applyQuaternion(qa);const X9=v1.x*Math.cos(A.camYaw)-v1.z*Math.sin(A.camYaw),th=Math.atan2(v1.y,Math.abs(X9))*180/Math.PI,atk=A.cur&&A.cur.m&&A.cur.m.hit?1:0,hi=atk?(far.topAtk??far.top):far.top,over=th-hi;let cut=over>0?over*(atk?.96:.86):0;W.c=W.c||{L:0,R:0};if(!init)W.c[s]=cut;else W.c[s]+=(cut-W.c[s])*(dt>0?1-Math.exp(-dt/.035):0);const z=-(X9<0?-1:1)*W.c[s]*W.d[s]*Math.PI/180;qb.setFromAxisAngle(v2.set(Math.sin(A.camYaw),0,Math.cos(A.camYaw)),z);qi.copy(qa).invert().multiply(qb).multiply(qa);W[s].quaternion.premultiply(qi);}}}
 /** 원화의 '비스듬한 앞모습': 걷는 다리는 그대로 두고 허리 위만 보는 쪽으로 돌린다. 칼을 휘두를 때는 조금만 */
 const TQ=(X.turn&&X.turn.b||[]).filter(q=>bones[q[0]]).map(q=>({b:bones[q[0]],s:q[1]}));let tv=NaN,tr=0;
 function turn3q(dt){if(!TQ.length||!Number.isFinite(A.camYaw)||!Number.isFinite(A.rootYaw))return;const m=A.cur&&A.cur.m,w=m&&m.hit?(X.turn.atk??.4):A.cur&&A.cur.name==='death'?0:1,g=-(X.turn.max||.42)*Math.sin(A.rootYaw-A.camYaw)*w;if(!Number.isFinite(tv)||!init)tv=g;else tv+=(g-tv)*(1-Math.exp(-dt*7));
  /* 걷지 않을 때는 발까지 통째로 조금 돌아선다: 2D 원화처럼 옆을 봐도 가슴과 얼굴이 보인다. 맞거나 쓰러질 때는 돌던 만큼을 지킨다 */
  if(X.turn.root&&bones.root){const n=A.cur&&A.cur.name;if(!/death|hit/.test(n||'')||!init){const k=(m&&m.hit?(X.turn.rootAtk??.4):m&&m.speed?(X.turn.rootWalk??0):1),gr=-X.turn.root*Math.sin(A.rootYaw-A.camYaw)*k;if(!init)tr=gr;else tr+=(gr-tr)*(1-Math.exp(-dt*(m&&m.hit?9:5)));}qb.setFromAxisAngle(v2.set(0,1,0),tr);bones.root.quaternion.copy(rest.root.q).premultiply(qb);bones.root.position.copy(rest.root.p).applyQuaternion(qb);}
  A.turn=tv+tr/.85;for(const q of TQ){qb.setFromAxisAngle(v2.set(0,1,0),tv*q.s);q.b.quaternion.premultiply(qb);}}
 // ---- 칼 넓은 면을 화면 쪽으로: 어느 방향을 봐도 칼이 실선처럼 얇아지지 않게 자루 안에서 칼만 굴린다(앞뒤가 같은 칼이라 반 바퀴마다 같다). X.blade.face = 넓은 면이 보는 쪽(칼 뼈 기준 라디안)
 let br=NaN;
 function bladeFace(dt){const B=X.blade,b=B&&B.face!=null&&bones[B.b];if(!b||!Number.isFinite(A.camYaw))return;qa.identity();for(let o=b;o;o=o.parent)qa.premultiply(o.quaternion);const el=.314;v1.set(Math.sin(A.camYaw)*Math.cos(el),Math.sin(el),Math.cos(A.camYaw)*Math.cos(el)).applyQuaternion(qi.copy(qa).invert());
  const l=Math.hypot(v1.x,v1.y),dead=A.cur&&A.cur.name==='death';let w=Math.atan2(v1.y,v1.x)-B.face;if(dead)w=(w-Math.PI*Math.round(w/Math.PI))*(B.dead||0);/* 쓰러진 뒤: 놓인 칼은 B.dead 만큼만 화면을 본다 */if(!init||!Number.isFinite(br))br=w-Math.PI*Math.round(w/Math.PI);w-=Math.PI*Math.round((w-br)/Math.PI);br+=(w-br)*(1-Math.exp(-dt*(dead?5:30*l)));qb.setFromAxisAngle(v2.set(0,0,1),br);b.quaternion.multiply(qb);}
 A.reset=()=>{init=false;};
 /** 한 장면 전진. o.t 를 주면 동작 시각을 직접 정한다(게임의 공격 단계 맞추기) */
 A.update=(dt,o={})=>{if(!A.cur)return;if(o.t!=null)A.t=o.t;else A.t+=dt*A.speed;if(A.cur.loop)A.t=((A.t%A.cur.dur)+A.cur.dur)%A.cur.dur;else A.t=Math.min(A.t,A.cur.dur);if(A.off){A.offT+=dt;if(A.offT>=A.offD)A.off=null;}
  for(const c of chains)for(const s of c.seg)s.b.quaternion.copy(s.rq);apply();turn3q(dt);wings(dt);if(dt>0)kicks(dt);bladeFace(dt);roots();faceCam();
  if(!init||ps.distanceTo(lastRoot)>1.2*A.sc){settle();init=true;acc=0;for(let i=0;i<(o.warm??40);i++)step(1);}
  lastRoot.copy(ps);acc+=Math.min(.1,dt);const n=Math.floor(acc/H+1e-6);for(let i=0;i<n;i++)step((i+1)/n);acc-=n*H;write();};
 A.rest=rest;A.chains=chains;A.X=X;return A;
}
root.BOSS_ACTOR_R1590={make};
})(typeof window!=='undefined'?window:globalThis);

/* R1590 보스 곁그림 — ① 칼이 지나간 자리의 깃 붓자국(원화의 깃털 붓질을 칼 길 위에 눕힌 것) ② 휘두르거나 맞을 때 떨어지는 깃. 그림은 모두 모델과 같은 원화 조각을 쓴다. */
(function(root){
'use strict';
const VS=`attribute float aA;attribute vec3 aT;varying vec2 vU;varying float vA;varying vec3 vT;void main(){vU=uv;vA=aA;vT=aT;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS=`varying vec2 vU;varying float vA;varying vec3 vT;uniform sampler2D map;uniform float uBoost;uniform float uCap;   // uCap: 몸 테두리 먹선이 붙지 않는 가장 진한 값(카드 셰이더 E 의 .56 이하)
void main(){vec4 t=texture2D(map,vU);float a=smoothstep(.12,.62,t.a)*vA*uCap;if(a<.004)discard;gl_FragColor=vec4(t.rgb*vT*uBoost,a);
#ifdef ENC9
gl_FragColor.rgb=mix(gl_FragColor.rgb*12.92,1.055*pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.41666))-.055,step(.0031308,gl_FragColor.rgb));
#endif
#include <colorspace_fragment>
gl_FragColor.rgb*=gl_FragColor.a;}`;
function mat(T,map,enc,boost,cap){const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{map:{value:map},uBoost:{value:boost},uCap:{value:cap}},transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,toneMapped:false});if(enc)m.defines={ENC9:1};return m;}
function geo(T,n,idx){const g=new T.BufferGeometry(),d=T.DynamicDrawUsage;for(const [k,s] of [['position',3],['uv',2],['aA',1],['aT',3]]){const a=new T.BufferAttribute(new Float32Array(n*s),s);a.setUsage(d);g.setAttribute(k,a);}g.setIndex(idx);return g;}
/** ① 붓자국: 지난 0.1초 동안 칼이 지나간 길을 동작에서 직접 다시 계산한다(화면이 끊겨도 호가 매끈) */
function smear(T,A,X,map,o){const B=X.blade;if(!B||!A.bones[B.b])return null;const N=16,ST=B.strands,W=B.window||.10;
 const chain=[];for(let b=A.bones[B.b];b&&b!==A.scene;b=b.parent)if(A.rest[b.name])chain.unshift(b.name);
 const idx=[];ST.forEach((_,s)=>{for(let i=0;i<N;i++){const a=s*(N+1)*2+i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}});
 const g=geo(T,ST.length*(N+1)*2,idx),m=new T.Mesh(g,mat(T,map,o.enc,1,.52));m.frustumCulled=false;m.renderOrder=5;m.visible=false;A.scene.add(m);
 const uv=g.attributes.uv.array;ST.forEach((s,k)=>{const [u0,v0,u1,v1]=s.uv;for(let i=0;i<=N;i++){const a=(k*(N+1)*2+i*2)*2,v=v0+(v1-v0)*(i/N);uv[a]=u0;uv[a+1]=v;uv[a+2]=u1;uv[a+3]=v;}});
 const tr={};for(const n in A.clips){const c=A.clips[n],t=tr[n]={};for(const k of c.tr)if(chain.includes(k.n))(t[k.n]||(t[k.n]={}))[k.q?'q':'p']=k.v;}
 const Q=new T.Quaternion(),Qa=new T.Quaternion(),Qb=new T.Quaternion(),P=new T.Vector3(),p=new T.Vector3(),p2=new T.Vector3(),pts=Array.from({length:N+1},()=>[new T.Vector3(),new T.Vector3()]);
 const hist=[];let clip=null;
 function at(c,t,out){const f=Math.max(0,Math.min(1,t/c.dur))*(c.fps*c.dur),i=Math.min(Math.floor(f),Math.round(c.fps*c.dur)-1),u=f-i,R=tr[c.name];P.set(0,0,0);Q.identity();for(const n of chain){const k=R[n]||{},r=A.rest[n];if(k.p){const a=i*3;p.set(k.p[a]+(k.p[a+3]-k.p[a])*u,k.p[a+1]+(k.p[a+4]-k.p[a+1])*u,k.p[a+2]+(k.p[a+5]-k.p[a+2])*u);}else p.copy(r.p);P.add(p.applyQuaternion(Q));if(k.q){const a=i*4;Qa.fromArray(k.q,a);Qb.fromArray(k.q,a+4);Qa.slerp(Qb,u);}else Qa.copy(r.q);Q.multiply(Qa);}
  out[0].fromArray(B.p).applyQuaternion(Q).add(P);out[1].fromArray(B.q).applyQuaternion(Q).add(P);}
 return {mesh:m,update(dt,on){const c=A.cur;if(c!==clip){clip=c;hist.length=0;}
  if(dt>0){for(const h of hist)h[0]+=dt;while(hist.length>1&&hist[1][0]>W)hist.shift();}
  if(!hist.length||dt>0)hist.push([0,A.t]);if(!on||!c||hist.length<2){m.visible=false;return;}
  const span=Math.min(W,hist[0][0]);let j=hist.length-1,len=0;
  for(let i=0;i<=N;i++){const age=span*i/N;while(j>0&&hist[j][0]<age)j--;const a=hist[j],b=hist[Math.min(hist.length-1,j+1)],k=a[0]>b[0]?(age-b[0])/(a[0]-b[0]):0;at(c,b[1]+(a[1]-b[1])*Math.max(0,Math.min(1,k)),pts[i]);if(i)len+=p.copy(pts[i][1]).sub(pts[i-1][1]).length();}
  const sp=len/Math.max(.016,span),al=Math.max(0,Math.min(1,(sp-7)/9));if(al<=.01){m.visible=false;return;}m.visible=true;
  const pos=g.attributes.position.array,aa=g.attributes.aA.array,at3=g.attributes.aT.array;
  ST.forEach((s,k)=>{for(let i=0;i<=N;i++){const u=i/N*s.len,fi=Math.min(N,u*N),q=Math.min(N-1,Math.floor(fi)),w=fi-q,a=k*(N+1)*2+i*2;for(let e=0;e<2;e++){const v=e?s.v[1]:s.v[0];p.copy(pts[q][0]).lerp(pts[q][1],v);p2.copy(pts[q+1][0]).lerp(pts[q+1][1],v);p.lerp(p2,w);const z=(a+e)*3;pos[z]=p.x;pos[z+1]=p.y;pos[z+2]=p.z;const h=i/N;aa[a+e]=al*(s.a||.9)*(1-Math.pow(h,2.2))*Math.min(1,.35+h*6);const l=Math.pow(h,.7);for(let d=0;d<3;d++)at3[z+d]=B.head[d]+(B.tail[d]-B.head[d])*l;}}});
  for(const n of ['position','aA','aT'])g.attributes[n].needsUpdate=true;}};}
/** ② 떨어지는 깃: 세계 자리에서 흩날리다 바닥에 눕고 사라진다 */
function feathers(T,A,X,map,o){const F=X.feathers;if(!F||!F.length)return null;const M=o.max||28,S=3,idx=[];for(let i=0;i<M;i++)for(let s=0;s<S;s++){const a=i*(S+1)*2+s*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
 const g=geo(T,M*(S+1)*2,idx),m=new T.Mesh(g,mat(T,map,o.enc,1,.56));m.frustumCulled=false;m.renderOrder=4;m.visible=false;const L=[],v=()=>new T.Vector3(),d=v(),x=v(),n=v(),t=v(),key=v();key.set(-.35,.85,.4).normalize();let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 return {mesh:m,list:L,
  /** n 장을 뼈 자리에서 떨군다. dir: 세계 방향으로 더 밀기 */
  shed(k,names,dir,pow=1,sc=1){for(let i=0;i<k;i++){if(L.length>=M)L.shift();const b=A.bones[names[Math.floor(rnd()*names.length)]];if(!b)continue;b.getWorldPosition(t);const f=F[Math.floor(rnd()*F.length)],s=(.88+.24*rnd())*sc;L.push({f,p:v().copy(t).add(d.set((rnd()-.5)*.5,(rnd()-.4)*.4,(rnd()-.5)*.5).multiplyScalar(sc)),v:v().set((dir?dir.x:0)*pow*2.2+(rnd()-.5)*1.8,.6+rnd()*1.4*pow,(dir?dir.z:0)*pow*2.2+(rnd()-.5)*1.8).multiplyScalar(sc),a:rnd()*6.28,w:(rnd()-.5)*5,ph:rnd()*6.28,tl:rnd()*1.2-.6,h:.52*s,t:0,life:1.7+rnd()*.9,land:0});}},
  update(dt,floor){if(!L.length){m.visible=false;return;}const pos=g.attributes.position.array,uv=g.attributes.uv.array,aa=g.attributes.aA.array,at3=g.attributes.aT.array;aa.fill(0);
   for(let i=L.length-1;i>=0;i--){const q=L[i];q.t+=dt;if(q.t>q.life){L.splice(i,1);continue;}if(!q.land){const sw=Math.sin(q.t*5.2+q.ph),k=Math.exp(-dt*2.6);q.v.x=q.v.x*k+(-.35+sw*.9*Math.cos(q.a))*dt*2.2;q.v.z=q.v.z*k+(.1+sw*.9*Math.sin(q.a))*dt*2.2;q.v.y=q.v.y*Math.exp(-dt*3.2)-dt*(2.7-1.2*Math.abs(sw));q.a+=q.w*dt*(.4+.6*Math.abs(sw));q.tl=.75*sw;q.p.addScaledVector(q.v,dt);if(q.p.y<=floor+.015){q.p.y=floor+.015;q.land=1;q.life=Math.min(q.life,q.t+.7);}}else q.tl*=Math.exp(-dt*9);}
   L.forEach((q,i)=>{const fl=q.land?1:0;d.set(Math.cos(q.a),fl?0:Math.sin(q.tl)*.9,Math.sin(q.a)).normalize();n.set(-d.y*d.x,1,-d.y*d.z).normalize();const r=fl?0:Math.cos(q.t*4.1+q.ph)*.8;x.crossVectors(d,n).normalize();x.multiplyScalar(Math.cos(r)).addScaledVector(n,Math.sin(r));n.crossVectors(x,d).normalize();const [u0,v0,u1,v1,asp]=q.f,w=q.h*asp*.5,al=Math.min(1,q.t*14)*Math.min(1,(q.life-q.t)/.45),li=.62+.75*Math.abs(n.dot(key));
    for(let s=0;s<=S;s++){const c=s/S-.5,b=-(c*c)*q.h*.35;for(let e=0;e<2;e++){const a=i*(S+1)*2+s*2+e,z=a*3,y=e?w:-w;pos[z]=q.p.x+d.x*c*q.h+x.x*y+n.x*b;pos[z+1]=q.p.y+d.y*c*q.h+x.y*y+n.y*b;pos[z+2]=q.p.z+d.z*c*q.h+x.z*y+n.z*b;uv[a*2]=e?u1:u0;uv[a*2+1]=v0+(v1-v0)*s/S;aa[a]=al;at3[z]=at3[z+1]=at3[z+2]=li;}}});
   m.visible=L.length>0;for(const k of ['position','uv','aA','aT'])g.attributes[k].needsUpdate=true;}};}
/** ③ 깃 떨구는 때: 모델 파일의 X.shed = {동작:[[시각,장수,[뼈],앞쪽 방향(1 앞 · -1 뒤 · 0 없음),세기]]} */
function cues(T,A,X,fe){const C=X.shed||{},D=new T.Vector3();let c=null,pt=-1,done=0;return (yaw,sc)=>{const n=A.cur&&A.cur.name;if(!n||!fe)return;if(A.cur!==c||A.t<pt-.05){c=A.cur;done=0;}pt=A.t;(C[n]||[]).forEach(([t,k,b,dir,pow],i)=>{if(done>>i&1||A.t<t||A.t>t+.3)return;done|=1<<i;fe.shed(k,b,dir?D.set(Math.sin(yaw),0,Math.cos(yaw)).multiplyScalar(dir):null,pow,sc);});};}
/** 발밑 그늘: 바닥에 닿은 발 아래에만 작고 옅게(사용자 결정: 큰 타원 금지). 발이 뜨면 옅어지고, 쓰러지면 몸 아래로 번진다 */
function ground(T,A,X){const B=n=>A.bones[n],S=[['footL','toeL',.24,.21,.54],['footR','toeR',.24,.21,.54],['hips',null,.42,.28,.28],['chest',null,.42,.28,.28]].filter(s=>B(s[0]));const n=S.length;if(!n)return null;const idx=[];for(let i=0;i<n;i++){const a=i*4;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
 const g=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array(n*12),3),K=new T.BufferAttribute(new Float32Array(n*4),1),U=new Float32Array(n*8);P.setUsage(T.DynamicDrawUsage);K.setUsage(T.DynamicDrawUsage);for(let i=0;i<n;i++)U.set([-1,-1,1,-1,-1,1,1,1],i*8);g.setAttribute('position',P);g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('aA',K);g.setIndex(idx);
 const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:'attribute float aA;varying vec2 vU;varying float vA;void main(){vU=uv;vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vU;varying float vA;void main(){float k=max(0.,1.-dot(vU,vU)),a=vA*k*sqrt(k);if(a<.004)discard;gl_FragColor=vec4(vec3(.030,.022,.030)*a,a);}',transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,toneMapped:false}));m.frustumCulled=false;m.renderOrder=1;m.visible=false;
 const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),rest=S.map(s=>null);let lie=0;
 return {mesh:m,update(dt,floor,sc,yaw){const p=P.array,k=K.array,dead=A.cur&&A.cur.name==='death';lie+=((dead?1:0)-lie)*(1-Math.exp(-dt*3));m.visible=true;
  S.forEach((s,i)=>{a.setFromMatrixPosition(B(s[0]).matrixWorld);let h,al=s[4],L=s[2]*sc,W=s[3]*sc;
   if(s[1]&&B(s[1])){b.setFromMatrixPosition(B(s[1]).matrixWorld);h=(Math.min(a.y-.06*sc,b.y)-floor)/sc;d.set(b.x-a.x,0,b.z-a.z);const l=d.length();if(l>.02*sc)d.divideScalar(l);else d.set(Math.sin(yaw),0,Math.cos(yaw));a.lerp(b,.55);L+=l*.5;al*=1-Math.max(0,Math.min(1,(h-.03)/.20));}
   else{d.set(Math.sin(yaw),0,Math.cos(yaw));h=(a.y-floor)/sc;al*=lie*(1-Math.max(0,Math.min(1,(h-.12)/.55)));}
   const y=floor+.008*sc,o=i*12;for(let e=0;e<4;e++){const u=e&1?1:-1,v=e&2?1:-1;p[o+e*3]=a.x+d.x*L*v+d.z*W*u;p[o+e*3+1]=y;p[o+e*3+2]=a.z+d.z*L*v-d.x*W*u;k[i*4+e]=al;}});P.needsUpdate=true;K.needsUpdate=true;}};}
root.BOSS_FX_R1590={smear,feathers,cues,ground};
})(typeof window!=='undefined'?window:globalThis);

/* ===== 게임에 붙이기 ===== */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS3D_R1590__||!window.StoryPhase1)return;
const REV='R1590-boss3d-2',HOST_LAYER=2,TAU=Math.PI*2,HOLD=3,KEEP=20000,TRIES=3;// HOLD 쓰러진 뒤 사라질 때까지(초), KEEP 지역을 떠난 뒤 모델을 내려놓을 때까지(ms), TRIES 모델 받기 횟수
// 표 한 줄 = 보스 하나. fit: 2D 그림의 보이는 키를 이 값(m)으로 나눠 모델 배율을 정한다. size: 키를 잴 2D 그림 경로. melee·cast: 번갈아 쓰는 베기와 시전 동작, far: 화면 왼쪽을 볼 때의 베기. old: 같은 보스의 예전 3D 이름.
//  box·mid·tight: 그림판에 담을 가장 넓은 폭(m)·가운데 높이·가만히 있을 때의 폭. edge: 겹친 팔다리 사이 안쪽 먹선 세기. hot: 용암빛과 불꽃.
const KINDS={fallenKnight:{name:'타락천사 기사',zone:'last301',old:'r1410:fallenKnight',glb:'assets/r1590/l301-boss-fallen-knight.glb',fit:2.70,size:/029-fallen-angel-knight|l301-boss/,melee:['atk1','atk2'],far:['atk1','atk3'],cast:'cast'}};
const NOT_BODY=/(^|[\/_.-])(fx|vfx|pixelfx|effects?|sigil|telegraph|smoke|spark|blood|proj|projectile|bullet|beam|aura|halo|shadow|icon|bar)([\/_.-]|$)/i;
const GHOST=['r350:ghost:','r448:ghost:','r448:over:'];
const stats={frames:0,consumed:0,errors:0,loads:0,cpu:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
// ---- 2D 냐 3D 냐: 설정 키는 R1396 하나(storyworld.r1396.mob3d)뿐이다. 따로 저장하지 않고 그릴 때마다 묻는다 → 단추를 누르면 바로 바뀐다.
//  사용자가 정한 적이 없으면 이 표의 보스는 3D 가 기본(사용자 2026-12-23 '기본으로 켜기'). 자동 검사 브라우저는 정하지 않으면 예전 장면 그대로 2D.
const auto=(()=>{try{return !!navigator.webdriver;}catch(_){return false;}})();
/** 1 사용자가 3D 로 정함, -1 사용자가 2D 로 정함, 0 정한 적 없음 */
const key=()=>window.__STORYWORLD_MOB3D_MASTER_R1396__;
const said=()=>{try{const m=key();return m&&m.explicit()?(m.on()?1:-1):0;}catch(_){return 0;}};
const on=()=>{try{const m=key();if(typeof m?.want3d==='function')return m.want3d();}catch(_){}const s=said();return s?s>0:!auto;};
/** 성능이 낮은 단계(R1023 0·1)에서는 직접 켠 사람만 3D */
const weak=()=>{if(said()>0)return false;try{const t=window.__STORYWORLD_MOBILE_TIER_R1023__;return !!(t&&t.active()&&t.tier()<=1);}catch(_){return false;}};
const flat={};// 종류 → 이번 싸움은 2D 로 끝까지 가기로 한 적(싸우는 도중 왔다 갔다 하지 않게)
const base=n=>String(n||'').replace(/^중간보스\s*·\s*/,'').replace(/\s+\d+$/,'').trim();
const BY={};for(const [id,k] of Object.entries(KINDS))BY[k.name]=id;
const story=()=>{try{return typeof room==='object'&&!!room&&(room.layer==='STORY'||room.layer==null)&&!room.samongR103&&!room.survivalR600&&room.towerR1431!==true;}catch(_){return false;}};
const enemyById=id=>{try{return (room?.enemies||[]).find(e=>String(e.id)===id)||null;}catch(_){return null;}};
const here=id=>story()&&KINDS[id].zone===String(room.id);
/** 지금 하고 있는 공격(없으면 null) */
const doing=e=>e.attack&&!e.attack.storyWorldPose5?e.attack:e.r61Action||(Number(e.rangedWindup)>0?'rw':null);
const kindOf=e=>{if(!e||!on()||!story())return null;const id=BY[base(e.name)];return id&&KINDS[id].zone===String(room.id)?id:null;};
const live={};// 종류 → {state, g, A, mat, ...}
let T=null,host=null,mods=null;
const modules=()=>mods||(mods=Promise.all([import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js')]).then(async([a,b])=>{await b.MeshoptDecoder.ready;return {GLTFLoader:a.GLTFLoader,D:b.MeshoptDecoder};}));
const clock=()=>performance.now();
function load(id){const L=live[id]||(live[id]={id,state:'idle',tries:0,next:0,seen:clock()});if(L.state!=='idle'||!T||clock()<L.next)return L;L.state='loading';L.tries++;stats.loads++;const r=host;
 Promise.all([modules(),fetch(KINDS[id].glb,{credentials:'same-origin'}).then(q=>{if(!q.ok)throw Error('GLB HTTP '+q.status);return q.arrayBuffer();})]).then(async([M,b])=>{
  const g=await new M.GLTFLoader().setMeshoptDecoder(M.D).parseAsync(b,new URL('.',new URL(KINDS[id].glb,document.baseURI)).href);
  let X=null,mesh=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o;if(o.userData&&o.userData.clips)X=o.userData;});if(!mesh||!X)throw Error('모델 정보 없음');
  const map=mesh.material.map;map.colorSpace=T.NoColorSpace;map.needsUpdate=true;map.anisotropy=8;const mat=window.BOSS_PAINT_R1590.make(T,map,{hot:!!KINDS[id].hot,...(X.paint||{}),...(KINDS[id].paint||{})});/* 물감 값 그대로 곱한다: 빛 계산을 선형으로 하면 그늘이 희뿌옇게 뜬다 */mesh.material=mat;
  g.scene.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});const grp=new T.Group();grp.name='r1590-boss3d:'+id;grp.add(g.scene);
  Object.assign(L,{g:grp,scene:g.scene,mesh,mat,X,A:window.BOSS_ACTOR_R1590.make(T,g.scene,g.animations,X),yaw:NaN,yv:0,hs:[],target:0,lastT:NaN,eid:null,alt:0,act:null,v:0,px:NaN,py:NaN,flash:0});
  const F=window.BOSS_FX_R1590;L.sm=F.smear(T,L.A,X,map,{});L.fe=F.feathers(T,L.A,X,map,{});L.cue=F.cues(T,L.A,X,L.fe);L.gr=F.ground(T,L.A,X);L.fi=KINDS[id].hot&&F.fire?F.fire(T,L.A,X,map,{}):null;L.hot=1;
  await warm(L,r);if(live[id]!==L||host!==r){free(L);return;}L.state='ready';L.held=clock();/* 다 받은 순간부터 첫 장면이 그려질 때까지는 아직 바꾸는 중 */
 }).catch(e=>{fail(e);free(L);if(L.tries<TRIES){L.state='idle';L.next=clock()+1500*L.tries;}else L.state='failed';});return L;}
/** 처음 나타나는 순간 멈칫하지 않게: 그림판·카드의 셰이더를 미리 만들고(기다리는 동안 게임은 2D 로 계속) 그림과 모양을 그래픽 장치에 미리 올린다 */
async function warm(L,r){const R=r.renderer;stageOf(L);R.initTexture(L.mat.map);L.A.play('idle',{blend:0});L.A.update(0);L.g.updateMatrixWorld(true);
 const keep=fn=>{const rt=R.getRenderTarget();try{return fn();}finally{R.setRenderTarget(rt);}},a=keep(()=>{R.setRenderTarget(L.rt);return R.compileAsync(L.bs,L.cam);}),b=keep(()=>{R.setRenderTarget(null);return R.compileAsync(L.quad,r.camera);});
 await Promise.race([Promise.all([a,b]),new Promise(k=>setTimeout(k,5000))]);shoot(L,R);L.A.cur=null;L.A.reset();}
/** 그래픽 메모리 돌려주기 */
function free(L){try{L.quad?.removeFromParent();for(const o of [L.quad,L.sm?.mesh,L.fe?.mesh,L.gr?.mesh,L.fi?.mesh]){o?.geometry.dispose();o?.material.dispose();}L.rt?.depthTexture?.dispose();L.rt?.dispose();L.mesh?.geometry.dispose();L.mesh?.skeleton.dispose();L.mat?.map.dispose();L.mat?.dispose();}catch(e){fail(e);}for(const k of ['quad','rt','bs','cam','g','scene','mesh','mat','X','A','sm','fe','gr','fi','cue'])delete L[k];}
function drop(id){const L=live[id];delete live[id];if(L&&L.state==='ready')free(L);}
/** 새 모델이 지금 이 보스를 실제로 그릴 수 있나 */
const mine=id=>live[id]?.state==='ready'&&on()&&here(id)&&!(said()<=0&&(weak()||flat[id]!=null));
// ---- 3D 를 작은 그림판에 크게 그린 뒤, 2D 몹과 똑같은 테두리·색 거르개를 씌운 '살아 있는 그림' 한 장으로 붙인다
//  (계단 없이 부드러운 깃 끝, 2D 몹과 같은 먹선+한지빛 테, 같은 앞뒤 순서). 테 두께·색은 R409·R1393 값을 따른다.
const BOX=5.6,MAXRT=1024,CAM_YAW=Math.PI/4;
const CVS='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const CFS=`varying vec2 vU;uniform sampler2D tM;uniform vec2 uPx;uniform vec4 uF;uniform float uA;uniform float uR;uniform vec4 uInk;uniform vec4 uPap;uniform vec2 uS;uniform vec3 uTone;uniform vec4 uRim;uniform vec4 uGlow;uniform sampler2D tD;uniform vec4 uEdge;
float FL(vec4 s){return uEdge.w*smoothstep(.40,.68,(s.r-s.b)/max(s.a,1e-3));}   // 불빛 정도: 불과 달군 칼날에는 먹선을 두르지 않는다
vec3 B(float r,float l){vec2 a=vec2(uPx.x*r,0.),b=vec2(0.,uPx.y*r);vec4 s=texture2D(tM,vU+a,l)+texture2D(tM,vU-a,l)+texture2D(tM,vU+b,l)+texture2D(tM,vU-b,l);return s.rgb/max(s.a,1e-3);}
float E(vec2 u){vec4 s=texture2D(tM,u,.55);return smoothstep(.56,.94,s.a)*(1.-FL(s));}   // 칼 자취와 깃(.56 이하)에는 먹선을 두르지 않는다
void main(){vec4 c=texture2D(tM,vU,-.25);float k=0.,p=0.;
for(int i=0;i<12;i++){float t=float(i)*.5236;vec2 d=vec2(cos(t),sin(t))*uPx*uR;k=max(k,E(vU+d*.55));p+=E(vU+d*1.3);}p=min(1.,p/3.2);
vec3 q=c.a>.002?c.rgb/c.a:vec3(0.);if(c.a>.9){vec3 n=B(.8,.2),w=B(3.4,1.4);q=clamp(q+(q-n)*uS.x+(n-w)*uS.y,0.,1.);}q*=uTone;q*=uF.x;q=(q-.5)*uF.y+.5;float l=dot(q,vec3(.2126,.7152,.0722));q=mix(vec3(l),q,uF.z);q=mix(q,vec3(l),uF.w);q=clamp(q,0.,1.);float hi=max(q.r,max(q.g,q.b));if(hi>.56)q*=(.56+(hi-.56)*.62)/hi;/* 깃 하이라이트가 2D 원화보다 튀지 않게 */q=mix(q,uGlow.rgb,uGlow.a);
if(uRim.a>0.){vec2 e=vec2(-uPx.x,uPx.y)*1.06;float in9=smoothstep(.90,.99,c.a),ed=1.-smoothstep(.60,.95,min(texture2D(tM,vU+e).a,texture2D(tM,vU+e*.5).a+.03));q=min(q+uRim.rgb*(uRim.a*in9*ed),vec3(1.));}
if(uEdge.x>0.&&c.a>.6){float z=texture2D(tD,vU).r,e=0.;for(int i=0;i<12;i++){float t=float(i)*.5236+.26;e+=smoothstep(uEdge.y,uEdge.y*2.2,z-texture2D(tD,vU+vec2(cos(t),sin(t))*uPx*uEdge.z).r);}q=mix(q,uInk.rgb,smoothstep(.10,.46,e/12.)*uEdge.x*(1.-.7*FL(c)));}   // 앞에 있는 팔·칼·날개가 뒤쪽 몸에 드리우는 먹선
vec4 o=vec4(q*c.a,c.a);float a=k*uInk.a*(1.-o.a);o+=vec4(uInk.rgb*a,a);a=p*uPap.a*(1.-o.a);o+=vec4(uPap.rgb*a,a);if(o.a<.004)discard;gl_FragColor=o*uA;}`;
function stageOf(L){if(L.rt)return;L.bs=new T.Scene();L.bs.add(L.g);if(L.fe)L.bs.add(L.fe.mesh);if(L.gr)L.bs.add(L.gr.mesh);if(L.fi)L.bs.add(L.fi.mesh);L.cam=new T.OrthographicCamera(-1,1,1,-1,.1,80);L.cam.layers.enableAll();
 L.rt=new T.WebGLRenderTarget(256,256,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:true,generateMipmaps:true});/* 두 배로 그려 반으로 줄이는 밉맵이 가장자리를 부드럽게 한다 */L.rt.texture.anisotropy=1;if(KINDS[L.id].edge){L.rt.depthTexture=new T.DepthTexture(256,256);L.rt.depthTexture.type=T.UnsignedIntType;L.rt.depthTexture.minFilter=L.rt.depthTexture.magFilter=T.NearestFilter;}
 const m=new T.ShaderMaterial({vertexShader:CVS,fragmentShader:CFS,transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,toneMapped:false,
  uniforms:{tM:{value:L.rt.texture},uPx:{value:new T.Vector2()},uF:{value:new T.Vector4(1,1,1,0)},uA:{value:1},uR:{value:2.35},uS:{value:new T.Vector2(0,.18)},uInk:{value:new T.Vector4(12/255,9/255,10/255,.78)},uPap:{value:new T.Vector4(206/255,198/255,182/255,.27)},uTone:{value:new T.Vector3(1,1,1)},uRim:{value:new T.Vector4(1,.93,.82,0)},uGlow:{value:new T.Vector4(.95,.24,.1,0)},tD:{value:L.rt.depthTexture||null},uEdge:{value:new T.Vector4(KINDS[L.id].edge||0,.002,1.15,KINDS[L.id].hot?1:0)}}});
 L.quad=new T.Mesh(new T.PlaneGeometry(1,1),m);L.quad.name='r1590-boss3d-card';L.quad.frustumCulled=false;L.quad.layers.set(HOST_LAYER);L.quad.userData.r1055Skip=true;L.quad.userData.r451=true;L.quad.visible=false;}
/** 그림판에 한 장 그리기(렌더러 상태는 그대로 돌려놓는다) */
function shoot(L,R){const rt=R.getRenderTarget(),ca=R.getClearAlpha(),ac=R.autoClear;CV.c=CV.c||new T.Color();R.getClearColor(CV.c);try{R.setRenderTarget(L.rt);R.setClearColor(0,0);R.autoClear=true;R.clear(true,true,false);R.render(L.bs,L.cam);}finally{R.setRenderTarget(rt);R.setClearColor(CV.c,ca);R.autoClear=ac;}}
/** 엔진이 2D 몸 그림에 건 거르개(brightness·contrast·saturate·grayscale)를 그대로 옮긴다 */
function filterOf(f,out){let b=1,c=1,s=1,g=0;for(const m of String(f||'').matchAll(/(brightness|contrast|saturate|grayscale)\(([\d.]+)(%?)\)/g)){const v=Number(m[2])*(m[3]?.01:1);if(!Number.isFinite(v))continue;if(m[1]==='brightness')b*=v;else if(m[1]==='contrast')c*=v;else if(m[1]==='saturate')s*=v;else g=Math.max(g,Math.min(1,v));}
 return out.set(Math.min(3,b),Math.min(3,c),Math.min(3,s),g);}
/** 공격 준비 예고빛: 2D 보스 몸에 칠하는 붉은빛(R1564b 양 × 번쩍임 세기 설정)을 같은 값으로 받는다 */
function glowOf(id){try{const e=id!=null&&enemyById(id);if(!e||window.__STORYWORLD_HIT_IMPACT_R1553__?.inspect?.().prefs?.white===false)return 0;const g=window.__STORYWORLD_CLUTCH_R1564B__?.glow?.(e)||0,f=Number(window.__STORYWORLD_FEEL_R1421__?.flash?.());return Math.max(0,Math.min(.6,g*(Number.isFinite(f)?Math.max(0,Math.min(1,f)):1)));}catch(e){fail(e);return 0;}}
/** 발밑 등불빛: 2D 몹이 받는 것(R451 빛 × R453 몸 맞춤 — 밝기·색·채도·왼쪽 위 테 빛)을 같은 값으로 받는다 */
function light(L,u){let l=null,N=null;try{const R=window.__STORYWORLD_LOCAL_LIGHT_R451__;N=window.__STORYWORLD_ACTOR_TONE_R453__;if(N&&R?.owns?.()&&N.prefs().on)l=R.lightAt(L.x,L.y);}catch(e){fail(e);}
 if(!l){u.uTone.value.set(1,1,1);u.uRim.value.w=0;return;}
 const t=N.toneOf(l),g=1/2.2;u.uTone.value.set(t[0]**g,t[1]**g,t[2]**g);u.uF.value.z*=N.satOf('enemy',l);const mx=Math.max(l[0],l[1],l[2],1e-3),lit=Math.max(0,Math.min(1,((l[0]+l[1]+l[2])/3-.7)/.6));
 u.uRim.value.set(.6+.4*l[0]/mx,.93*(.6+.4*l[1]/mx),.82*(.6+.4*l[2]/mx),N.prefs().rim?.045+.06*lit:0);}
// 2D 원화는 게임 카메라(내려보는 각 30도)보다 낮은 눈높이에서 그려져 있다. 같은 눈높이로 그려야 두건 정수리가 아니라 앞모습이 보이고 2D 몹 옆에 자연스럽게 선다.
const EYE=18*Math.PI/180,MID0=1.12;
const CV={p:null,q:null,c:null,up:null,e:null,q2:null};
/** 그림판 폭: 가만히 있을 때는 몸에 꼭 맞게(또렷하게), 칼을 크게 휘두를 때만 넓힌다. 뼈 끝점들이 화면에서 가운데로부터 얼마나 먼지로 정한다 */
function boxOf(L){const K=KINDS[L.id],full=K.box||BOX;if(!K.tight)return full;const A=L.A,B=A.X.blade,mid=K.mid||MID0;let m=0;CV.b=CV.b||new T.Vector3();const cs=Math.cos(CAM_YAW),sn=Math.sin(CAM_YAW),at=(b,p)=>{if(p)CV.b.fromArray(p).applyMatrix4(b.matrixWorld);else CV.b.setFromMatrixPosition(b.matrixWorld);const x=(CV.b.x-L.x)/L.scale,y=(CV.b.y-L.h)/L.scale-mid,z=(CV.b.z-L.y)/L.scale;m=Math.max(m,Math.abs(x*cs-z*sn),Math.abs(y*.951-(x*sn+z*cs)*.309));};
 if(B&&A.bones[B.b])at(A.bones[B.b],B.q);for(const n in A.X.tails||{})if(A.bones[n])at(A.bones[n],A.X.tails[n]);const want=Math.max(K.tight,Math.min(full,2*(m+.34)));L.bx=!(L.bx>0)||want>L.bx?want:L.bx+(want-L.bx)*.06;return L.bx;}
function paint(L,r,filter,alpha){const cam=r.camera,R=r.renderer,q=L.quad;CV.p=CV.p||new T.Vector3();CV.up=CV.up||new T.Vector3();CV.q=CV.q||new T.Quaternion();CV.q2=CV.q2||new T.Quaternion();CV.e=CV.e||new T.Euler(0,0,0,'YXZ');
 cam.updateMatrixWorld();cam.getWorldQuaternion(CV.q);const upp=(cam.top-cam.bottom)/(cam.zoom||1)/r.projection.height,MID=KINDS[L.id].mid||MID0,W=boxOf(L)*L.scale,pr=Math.min(2,R.getPixelRatio()||1),px=W/upp;
 const want=Math.min(MAXRT,Math.max(128,Math.ceil((KINDS[L.id].tight?px/L.bx*Math.max(KINDS[L.id].tight,5.):px)*pr*(L.ss||2)/32)*32));if(Math.abs(want-L.rt.width)>31)L.rt.setSize(want,want);
 L.g.updateMatrixWorld(true);CV.up.set(0,0,1).applyQuaternion(CV.q);const el=Math.asin(Math.max(-1,Math.min(1,CV.up.y))),yaw=Math.atan2(CV.up.x,CV.up.z),eye=Math.min(EYE,el);CV.q2.setFromEuler(CV.e.set(-eye,yaw,0,'YXZ'));CV.p.set(L.x,L.h+MID*L.scale,L.y);/* 눈높이를 낮춰도 발은 제자리 */CV.up.set(0,1,0).applyQuaternion(CV.q);q.position.copy(CV.p).addScaledVector(CV.up,MID*L.scale*(Math.cos(eye)-Math.cos(el)));q.quaternion.copy(CV.q);q.scale.set(W,W,1);q.renderOrder=L.order;
 const c=L.cam;c.left=-W/2;c.right=W/2;c.top=W/2;c.bottom=-W/2;c.near=.1;c.far=40;c.quaternion.copy(CV.q2);c.position.set(0,0,20).applyQuaternion(CV.q2).add(CV.p);c.updateProjectionMatrix();c.updateMatrixWorld(true);
 const u=q.material.uniforms;u.uPx.value.set(1/px,1/px);u.uEdge.value.y=.055*L.scale/39.9;filterOf(filter,u.uF.value);u.uA.value=alpha;light(L,u);u.uGlow.value.w=glowOf(L.eid);
 shoot(L,R);
 if(q.parent!==r.scene){q.removeFromParent();r.scene.add(q);}q.visible=true;}
// ---- 크기: 2D 원화의 보이는 키에 맞춘다(그림 칸의 알파 상자)
const cache=new WeakMap();let cv=null;
function frac(c){const im=c.image,r=c.sourceRect;if(!im||!Array.isArray(r))return 0;const [sx,sy,sw,sh]=r.map(Math.round);if(!(sw>2&&sh>2))return 0;let m=cache.get(im);if(!m)cache.set(im,m=new Map());const k=[sx,sy,sw,sh].join();if(m.has(k))return m.get(k);let v=0;
 try{const W=Math.min(96,sw),H=Math.min(128,sh);cv=cv||document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,sx,sy,sw,sh,0,0,W,H);const d=g.getImageData(0,0,W,H).data;let a=-1,b=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){if(a<0)a=y;b=y;break;}if(a>=0)v=(b-a+1)/H;}catch(_){}m.set(k,v);return v;}
const quadH=c=>{const p=c.points;return Array.isArray(p)&&p.length===4?(Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1])+Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]))/2:0;};
const ppu=r=>r.projection.tile*r.projection.zoom*Math.sqrt(1.5);
const wrap=a=>a-TAU*Math.round(a/TAU);/* 값이 깨져도(무한대) 멈추지 않게 되풀이 대신 한 번에 */
// ---- 게임 상태 → 동작
/** 준비 시간이 게임마다 달라도 '터지는 순간'은 늘 같은 속도: 준비(0~snap)는 늘이고, snap 뒤는 실제 시간 */
function warp(m,el,W){const lead=m.hit-m.snap,pre=Math.max(.05,W-lead);if(el>=pre)return m.snap+(el-pre);const raise=Math.min(m.snap*.76*(pre>m.snap?1.35:1),pre*.6);return el<raise?m.snap*.76*(el/raise):m.snap*.76+(m.snap*.24)*((el-raise)/(pre-raise));}
function drive(L,e,dead,t,dt){const A=L.A,K=KINDS[L.id],C=A.clips;
 if(dead){if(L.pose!=='death'){L.pose='death';L.act=null;A.speed=1;A.play('death',{blend:.16,restart:true});}A.update(dt);return;}
 // 공격 시작 알아채기
 const a=e.attack&&!e.attack.storyWorldPose5&&Number.isFinite(e.attack.elapsed)?e.attack:null,s=a&&(a.shape154||e.combatProfile?.attackShape),W=a?(Number.isFinite(a.castWindup150)?a.castWindup150:Number(s?.windup)||.6):0,q=e.r61Action,rw=Number(e.rangedWindup)||0;
 let act=L.act;
 if(a&&a!==L.doneSrc&&(!act||act.src!==a)){/* 끝까지 흘려 보낸 공격은 엔진 쪽 기록이 남아 있어도 다시 시작하지 않는다 */const to=Number.isFinite(a.angle)?Math.atan2(Math.cos(a.angle),Math.sin(a.angle)):L.yaw,S9=K.far&&Math.sin(to-CAM_YAW)<-.2?K.far:K.melee/* 화면 왼쪽으로 벨 때는 칼 든 손이 먼 쪽이라, 칼이 몸에 가리지 않는 되돌려 베기를 쓴다 */,n=S9[L.alt++%S9.length];act=L.act={src:a,clip:n,W,el:a.elapsed,kind:'melee',done:false};}
 else if(!a&&q&&Number.isFinite(q.releaseAt)&&(!act||act.src!==q)&&t<q.releaseAt){act=L.act={src:q,clip:K.cast,W:q.releaseAt-q.start,el:t-q.start,kind:'skill',done:false};}
 else if(!a&&!q&&rw>0&&(!act||act.src!=='rw'||act.free)){act=L.act={src:'rw',clip:K.cast,W:rw,el:0,kind:'ranged',done:false};}
 if(act){const m=C[act.clip].m;
  if(act.src===a)act.el=a.elapsed;else if(act.src===q&&q)act.el=t-q.start;else if(act.src==='rw'&&rw>0&&!act.free)act.el=act.W-rw;
  else{/* 엔진 쪽 공격이 끝났다: 터진 뒤면 끝까지 흘려 보내고, 터지기 전에 끊겼으면 그만둔다 */if(!act.free&&act.el<act.W-.08&&act.src!=='rw'){L.act=act=null;}else{act.free=true;act.el+=dt;}}
  if(act){const tc=warp(m,act.el,act.W),mv=moving(e)&&tc>m.hit+.34;if(tc>=C[act.clip].dur*.985||mv&&act.free){L.doneSrc=act.src;L.act=act=null;}else{if(L.pose!==act.clip||L.playing!==act){L.pose=act.clip;L.playing=act;A.speed=1;A.play(act.clip,{blend:.14,t:tc,restart:true});}A.update(dt,{t:tc});return;}}}
 // 크게 휘청: 공격 중이 아닐 때 센 한 방에만, 드물게
 if(L.stag>0){L.stag-=dt;if(L.pose!=='hit'){L.pose='hit';A.speed=1;A.play('hit',{blend:.05,restart:true});}if(A.t<C.hit.dur*.97){A.update(dt);return;}L.stag=0;}
 const mv=moving(e)&&L.v>.12;L.mt=mv?Math.min(.3,(L.mt||0)+dt):Math.max(0,(L.mt||0)-dt*1.6);const walk=L.pose==='walk'?L.mt>.02:L.mt>.06;
 if(walk){if(L.pose!=='walk'){L.pose='walk';A.play('walk',{blend:.28,t:L.foot?.56*.98:0});L.foot=!L.foot;}A.speed=Math.max(.45,Math.min(1.9,L.v/(L.scale*C.walk.m.speed)));}
 else{const turning=Math.abs(L.yerr||0)>.42||L.pose==='turn'&&Math.abs(L.yerr||0)>.10;const n=turning?'turn':'idle';if(L.pose!==n){L.pose=n;A.play(n,{blend:n==='turn'?.12:.34});}A.speed=n==='turn'?1.15:1;}
 A.update(dt);}
const moving=e=>(e.moving===true||Math.hypot(Number(e.moveDX)||0,Number(e.moveDY)||0)>1e-4)&&e.state!=='idle'||e.r1439Moving===true;
function face(L,e,dead,t,dt){if(dead||!(dt>0)&&Number.isFinite(L.yaw))return;let tx=NaN;
 const a=e.attack&&!e.attack.storyWorldPose5?e.attack:null;if(a&&Number.isFinite(a.angle))tx=Math.atan2(Math.cos(a.angle),Math.sin(a.angle));else if(e.rangedWindup>0&&Number.isFinite(e.rangedAim))tx=Math.atan2(Math.cos(e.rangedAim),Math.sin(e.rangedAim));else if(e.r61Action&&t<e.r61Action.endAt&&Number.isFinite(e.r61Action.angle))tx=Math.atan2(Math.cos(e.r61Action.angle),Math.sin(e.r61Action.angle));
 else if(L.act)return void(L.yv*=.8);else if(L.pose==='walk'&&L.v>.12&&Math.hypot(L.vx,L.vy)>.05)tx=Math.atan2(L.vx,L.vy);else if(player)tx=Math.atan2(player.x-e.x,player.y-e.y);
 if(!Number.isFinite(tx))return;if(!Number.isFinite(L.yaw)){L.yaw=tx;L.yv=0;}
 // 몸 돌리기: 천천히 붙고 천천히 멈추는 용수철(최대 초당 약 400도)
 const n=Math.max(1,Math.ceil(dt/.01)),h=dt/n,w=L.act?13:9;for(let i=0;i<n;i++){const er=wrap(tx-L.yaw);L.yv+=(er*w*w-L.yv*2*w)*h;L.yv=Math.max(-7,Math.min(7,L.yv));L.yaw=wrap(L.yaw+L.yv*h);}L.yerr=wrap(tx-L.yaw);}
function hits(L,e,dead,dt){const fl=Number(e?.flash)||0;if(!dead&&fl>L.flash+1e-6){const dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1,c=Math.cos(-L.yaw),s=Math.sin(-L.yaw),wx=dx/d,wz=dy/d;const lost=Math.max(0,(L.hp??e.hp)-e.hp)/Math.max(1,e.maxHp),big=lost>.035;
  L.A.kick(wx*c+wz*s,-wx*s+wz*c,big?1.5:.75);L.fl=big?.32:.2;L.cool=L.cool||0;if(!L.act&&(big||L.cool<=0)){L.stag=.6;L.cool=2.6;}}
 L.flash=fl;L.hp=e?.hp;L.cool=Math.max(0,(L.cool||0)-dt);L.fl=Math.max(0,(L.fl||0)-dt*2.6);L.mat.userData.u9.uFlash9.value=L.fl*.5;}
let frameT=null;
function consume(r,cmds){stats.frames++;if(!on()||!Array.isArray(cmds)||!story()){hideAll();return;}T=r.T;host=r;const t=Number.isFinite(frameT)?frameT:(typeof time==='number'?time:0);
 const by=new Map();for(const c of cmds){if(c?.kind!=='image'||c.owner?.kind!=='enemy'||c.owner.r350)continue;let id=String(c.owner.id||'');if(id.startsWith('r248:mob:'))id=id.slice(9);else if(id.startsWith('enemy:'))id=id.slice(6);else continue;let b=by.get(id);if(!b)by.set(id,b=[]);b.push(c);}
 const seen=new Set(),drop=new Set();
 for(const [eid,rows0] of by){const e=enemyById(eid),kid=kindOf(e);if(!kid)continue;
  if(flat[kid]!==undefined&&flat[kid]!==eid)delete flat[kid];if(said()<=0&&(weak()||flat[kid]===eid)){flat[kid]=eid;continue;}/* 느린 기기: 이번 싸움은 2D 로 */
  const L=load(kid),d=doing(e);if(L.state!=='ready'){L.was=d;continue;}if(!seen.has(kid)&&L.eid!==eid&&d&&d===L.was)L.held=clock();if(seen.has(kid)||L.eid!==eid&&(d&&d===L.was||e.hp<=0))continue;/* 2D 로 휘두르기 시작한 공격은 2D 로 끝까지: 도중에 갈아타지 않는다 */const rows=rows0.filter(c=>!NOT_BODY.test(String(c.sourcePath||'')));if(!rows.length)continue;seen.add(kid);
  try{if(L.eid!==eid||t-L.lastT>.6||t<L.lastT-1){const same=L.eid===eid;Object.assign(L,{eid,yaw:NaN,act:null,doneSrc:null,pose:null,lastT:NaN,px:NaN,deadAt:null,hp:undefined,flash:Number(e.flash)||0,stag:0});if(!same)Object.assign(L,{hs:[],target:0});L.A.reset();L.A.cur=null;if(L.fe)L.fe.list.length=0;}
   for(const c of rows)if(L.hs.length<8&&KINDS[kid].size.test(String(c.sourcePath||''))){const v=frac(c)*quadH(c);if(v>8)L.hs.push(v/ppu(r));}
   if(L.hs.length){const s=[...L.hs].sort((a,b)=>a-b);L.target=s[s.length>>1];}
   const o=rows[0].owner;frame(L,e,e.hp<=0||o.alive===false,t,r,Number(o.x),Number(o.y),Number(o.renderHeight)||0,Math.max(...rows.map(c=>Number(c.order)).filter(Number.isFinite)),Math.max(...rows.map(c=>Number(c.style?.globalAlpha??1))),rows[0].style?.filter);for(const c of rows)drop.add(c);}catch(er){fail(er);if(L.quad)L.quad.visible=false;}}
 for(const id in live){const L=live[id];if(L.state!=='ready'||seen.has(id))continue;if(here(id)&&L.deadAt!=null&&t-L.deadAt<HOLD&&L.quad?.visible){try{frame(L,enemyById(L.eid)||{hp:0},true,t,r,L.x,L.y,L.h,L.order,1,L.filter);}catch(er){fail(er);}}else if(L.quad)L.quad.visible=false;}
 if(!drop.size)return;const keys=new Set();for(const c of drop)if(c.key!=null)for(const p of GHOST)keys.add(p+c.key);
 for(let n=cmds.length-1;n>=0;n--){const c=cmds[n];if(drop.has(c)||c?.owner?.r350&&c.key!=null&&keys.has(String(c.key)))cmds.splice(n,1);}stats.consumed++;}
function frame(L,e,dead,t,r,x,y,h,order,alpha,filter){if(!Number.isFinite(x+y)){if(!Number.isFinite(L.x+L.y))return;x=L.x;y=L.y;}/* 자리 값이 깨진 한 장면은 앞 자리로 */const t0=performance.now(),dt=Number.isFinite(L.lastT)?Math.max(0,Math.min(.1,t-L.lastT)):0;L.lastT=t;
 if(dead){if(L.deadAt==null)L.deadAt=Number.isFinite(Number(e?.deadAt))?Number(e.deadAt):t;if(t-L.deadAt>=HOLD){if(L.quad)L.quad.visible=false;return;}}else L.deadAt=null;
 if(dt>0){const vx=Number.isFinite(L.px)?(x-L.px)/dt:0,vy=Number.isFinite(L.py)?(y-L.py)/dt:0,k=1-Math.exp(-dt*14);if(Math.hypot(vx,vy)<8){L.vx=(L.vx||0)+(vx-(L.vx||0))*k;L.vy=(L.vy||0)+(vy-(L.vy||0))*k;}L.v=Math.hypot(L.vx||0,L.vy||0);}L.px=x;L.py=y;
 L.x=x;L.y=y;L.h=h;L.order=Number.isFinite(order)?order:12;L.filter=filter;
 L.scale=(L.target>0?L.target:2.6)/KINDS[L.id].fit;face(L,e,dead,t,dt);hits(L,e,dead,dt);
 L.g.position.set(x,h,y);L.g.rotation.y=Number.isFinite(L.yaw)?L.yaw:0;L.g.scale.setScalar(L.scale);L.A.floor=h;L.A.camYaw=CAM_YAW;L.A.rootYaw=L.yaw;
 if(!L.A.cur){L.pose='idle';L.A.play('idle',{blend:0});}
 drive(L,e,dead,t,dt);
 if(L.fi){const m=L.act&&L.A.cur?.m,el=L.A.t,w=dead?0:m?.hit?Math.max(0,Math.min(1,el/m.snap))*(el<m.hit?1:Math.max(0,1-(el-m.hit)/.5)):0,g=dead?Math.max(0,1-(t-L.deadAt-.25)/1.5):1+.07*Math.sin(t*2.7)+.55*w;L.hot+=(g-L.hot)*(1-Math.exp(-dt*(g>L.hot?9:7)));L.mat.userData.u9.uHot9.value=L.hot;L.g.updateMatrixWorld(true);L.fi.update(dt,L.hot,CAM_YAW,L.scale);if(!L.fe)L.sm?.update(dt,!dead);}
 if(L.fe){L.sm?.update(dt,!dead);L.g.updateMatrixWorld(true);L.cue(L.yaw||0,L.scale);L.fe.update(dt,h);}
 if(L.gr){if(!L.fe)L.g.updateMatrixWorld(true);L.gr.update(dt,h,L.scale,L.yaw||0);}
 const u=L.mat.userData.u9;if(u.uFloor9)u.uFloor9.value=h;if(u.uDis9)u.uDis9.value=dead?Math.max(0,Math.min(1,(t-L.deadAt-2.15)/.8)):0;paint(L,r,dead?'saturate(.5) contrast(1.08)':filter,dead?1:Math.max(0,Math.min(1,alpha)));stats.cpu=stats.cpu*.95+(performance.now()-t0)*.05;}
function hideAll(){for(const id in live)if(live[id].quad)live[id].quad.visible=false;}
// ---- 렌더러 감싸기(R1410 과 같은 방식, 밑 표식은 이어받는다)
const scenes=new WeakSet();
function wrapCmds(r){const s=r?.commands;if(!s||typeof s.render!=='function'||s.render.__r1590||scenes.has(s))return;const b=s.render,w=function(c){try{consume(r,c);}catch(e){fail(e);hideAll();}return b.apply(this,arguments);};Object.assign(w,b);w.__r1590=true;scenes.add(s);s.render=w;}
const seenR=new WeakSet();let depth=0;
const wrapFn=fn=>{if(fn.__r1590)return fn;const w=function(f){if(depth===0){try{frameT=Number.isFinite(f?.time)?f.time:null;wrapCmds(this);}catch(e){fail(e);}}depth++;try{return fn.apply(this,arguments);}finally{depth--;}};Object.assign(w,fn);w.__r1590=true;return w;};
try{const C=window.StoryPhase1?.ThreeRenderer?.prototype;if(C&&typeof C.render==='function')C.render=wrapFn(C.render);}catch(e){fail(e);}
const cur=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.scene&&r?.T&&r?.projection?r:null;};
// 예전 3D(R1410)가 같은 보스를 먼저 가져가지 않게: 새 모델이 실제로 나올 때만 예전 것을 쉬게 하고, 나머지 물음은 원래 규칙에 그대로 넘긴다
const OLD={};for(const [id,k] of Object.entries(KINDS))if(k.old)OLD[k.old]=id;
function dims(){const D=window.__STORYWORLD_MOB_DIM_R1385__;if(!D||D.r1590)return;window.__STORYWORLD_MOB_DIM_R1385__=Object.freeze(Object.assign({},D,{r1590:true,use:(tag,kid,b)=>{const id=OLD[tag+':'+kid];return id&&mine(id)?false:D.use(tag,kid,b);}}));}
function inst(){try{dims();const r=cur();if(!r)return;if(Object.prototype.hasOwnProperty.call(r,'render')&&!seenR.has(r)){seenR.add(r);r.render=wrapFn(r.render);}wrapCmds(r);if(host&&host!==r)for(const id in live)drop(id);host=r;T=r.T;
 for(const id in KINDS){if(here(id)){if(live[id])live[id].seen=clock();if(on()&&!weak())load(id);}else{const L=live[id];if(!L)continue;if(L.quad)L.quad.visible=false;if(clock()-L.seen>KEEP)drop(id);}}}catch(e){fail(e);}}
// 2D·3D 단추(R1780)에 '이 방 보스는 3D 가 기본'이라고 한 번 알린다: 단추가 처음부터 3D 로 보이고 같은 보스의 예전 3D 가 쉰다
try{for(const k of Object.values(KINDS))key()?.prefer3d?.({zone:k.zone,name:k.name,replaces:k.old});}catch(e){fail(e);}
(function loop(){inst();if(!on())hideAll();requestAnimationFrame(loop);})();
/** 2D·3D 단추(R1780)의 안내말에 쓰는 셈. loads 가 loaded+failed 보다 많으면 '불러오는 중': 모델을 받는 중이거나, 다 받았지만 하던 공격이 끝나기를 기다리는 중 */
function tally(){const o={loads:0,loaded:[],failed:[],shown:0};for(const id in live){const L=live[id];if(!here(id)||L.state==='idle'&&!L.tries)continue;o.loads++;if(L.state==='failed')o.failed.push(id);else if(L.state==='ready'&&(L.quad?.visible||!(clock()-L.held<500))){o.loaded.push(id);if(L.quad?.visible)o.shown++;}}return o;}
window.__STORYWORLD_BOSS3D_R1590__=Object.freeze({revision:REV,on,kinds:Object.freeze(Object.fromEntries(Object.entries(KINDS).map(([k,v])=>[k,v.glb]))),warp,pump:inst,live:id=>live[id]||null,
 /** 새 모델이 이 적을 그리고 있나(다른 덧씌우기가 겹쳐 그리지 않게) */takes:e=>{const k=kindOf(e);return !!k&&mine(k);},
 inspect:()=>{const q=tally();return {revision:REV,on:on(),said:said(),weak:weak(),flat:{...flat},loaded:q.loaded,failed:q.failed,shown:q.shown,stats:{...stats,loads:q.loads,starts:stats.loads},lastError,live:Object.fromEntries(Object.entries(live).map(([k,L])=>[k,{state:L.state,visible:!!L.quad?.visible,rt:L.rt?.width,pose:L.pose,t:L.A?+L.A.t.toFixed(3):null,act:L.act?{clip:L.act.clip,kind:L.act.kind,el:+L.act.el.toFixed(3),W:+L.act.W.toFixed(3)}:null,scale:L.scale,target:L.target,yaw:L.yaw,v:L.v}]))};}});
})();
