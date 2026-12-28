// R1617 먹그림자 거인 — 영웅이 R 을 쓰는 동안, 영웅 뒤에 먹으로 그린 거대한 형상이 일어나 같은 동작을 반 박 늦게 함께 내지른다.
//  · 형상은 새로 만든 모델이 아니라 그 영웅의 3D 몸과 무기를 작은 그림판에 한 번 더 그린 것이다. 그 그림판을 크게 세워, 둘레는 머리칼 같은 먹 가닥으로 풀고 안은 펜으로 그은 듯한 결로 채운다.
//  · 조금 더 늦은 자세 두 벌이 뒤에 옅게 겹쳐, 크게 휘두를 때 팔과 무기가 여럿으로 보인다.
//  · 바닥 그림자 다음, 영웅과 몹 앞에 그린다 → 영웅·몹·위험 표시를 가리지 않는다. 피해·판정·시간·입력은 읽기만 한다.
(()=>{'use strict';
if(window.__STORYWORLD_HERO_SHADE_R1617__)return;
const REV='R1617-hero-shade-3',KEY='storyworld.r1617.shade',LAYER=2,{min,max,abs,exp,hypot,PI}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
// 영웅마다: tint 테 빛, hot 눈빛, ink 먹색, eyes 눈 쌍 수, slant 눈초리, hair 가닥 길이, curl 가닥이 감기는 정도, k 몸의 몇 배, box 그림판에 담는 폭(모델 m), arm 어깨에서부터 팔과 무기가 몸보다 몇 배 긴가
const KIN=Object.freeze({
 slayer:{grin:1,tint:[.95,.12,.10],hot:[1.,.62,.40],ink:[.045,.008,.014],eyes:1,slant:.55,hair:.27,curl:.2,k:2.8,box:4.4,arm:1.18},
 hwando:{tint:[.86,.88,.94],hot:[1.,.98,.92],ink:[.016,.018,.026],eyes:1,slant:.30,hair:.32,curl:.1,k:2.9,box:3.9,arm:1.2},
 ego:{grin:1,tint:[.92,.16,.20],hot:[1.,.90,.86],ink:[.034,.006,.014],eyes:3,slant:.45,hair:.35,curl:.3,k:2.9,box:3.9,arm:1.2},
 lauren:{tint:[.62,.32,1.],hot:[.95,.86,1.],ink:[.024,.010,.046],eyes:2,slant:.20,hair:.30,curl:1.4,k:2.7,box:4.4,arm:1.2},
 neon:{tint:[.12,.92,.74],hot:[.84,1.,.95],ink:[.006,.028,.030],eyes:2,slant:.50,hair:.24,curl:.4,k:2.7,box:4.4,arm:1.25},
 persona:{tint:[.92,.24,.16],hot:[.62,.90,1.],ink:[.036,.008,.010],eyes:4,slant:.10,hair:.35,curl:.7,k:3.0,box:3.3,arm:1.55},
 seoha:{tint:[.40,.72,1.],hot:[.86,.96,1.],ink:[.012,.020,.044],eyes:2,slant:.15,hair:.38,curl:1.0,k:3.0,box:3.3,arm:1.4},
 michaela:{tint:[1.,.36,.66],hot:[1.,.84,.92],ink:[.040,.010,.028],eyes:2,slant:.05,hair:.30,curl:.6,k:2.9,box:3.6,arm:1.25},
 hunter:{grin:1,tint:[.95,.18,.16],hot:[1.,.80,.55],ink:[.030,.008,.012],eyes:1,slant:.60,hair:.32,curl:.2,k:2.9,box:3.7,arm:1.25},
 gunner:{tint:[.30,.52,1.],hot:[.72,.88,1.],ink:[.010,.016,.044],eyes:1,slant:.25,hair:.27,curl:.3,k:2.8,box:3.7,arm:1.18}});
const LAG=[.05,.12,.19],SIZE=512,WEAK=256,BACK=.02,ORDER=-10.5,RISE=.20,FALL=.42,PEAK=.666,TOP=.777,REST=.8;
let on=G(()=>localStorage.getItem(KEY),null)==='on'/* R3103: 사용자 지시(2026-12-28)로 기본은 끔. 다시 켜려면 set(true) */,T=null,L=null,hooked=null,seen=null;const stats={shown:0,warmed:0,frames:0,draws:0,floors:0,errors:0,ms:0,hooks:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
const host=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r&&r.scene&&r.camera&&r.renderer&&r.T?(T=r.T,r):null;},clock=()=>G(()=>time,NaN);
// 약한 기기(모바일 낮은 단계)와 '가벼운 화면' 설정에서는 한 벌만, 작은 그림판에, 가닥 없이
const weak=()=>G(()=>!!(typeof settings!=='undefined'&&settings?.lowFx),false)||G(()=>{const M=window.__STORYWORLD_MOBILE_TIER_R1023__;return!!M&&M.active()&&M.tier()<=1;},false);
// 사용자가 정한 이펙트 불투명도(R1475)를 넘지 않는다
const level=()=>{const v=G(()=>+window.__STORYWORLD_HIT_TRANSLUCENT_R1271__.level(),NaN);return Number.isFinite(v)?clamp(v,.05,TOP):PEAK;};
const VS=`#include <common>
#include <skinning_pars_vertex>
varying vec3 vN,vV;varying vec2 vUv0;
#ifdef USE_UV
#endif
void main(){vUv0=uv;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
vN=normalize(transformedNormal);vV=-mvPosition.xyz;}`,FS=`uniform sampler2D tE;uniform float uK,uE;varying vec3 vN,vV;varying vec2 vUv0;
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float rim=1.-abs(n.z);vec3 e=texture2D(tE,vUv0).rgb;
 gl_FragColor=vec4(rim*rim,max(e.r,max(e.g,e.b))*uE,clamp(dot(n,normalize(vec3(-.48,.66,.58)))*.5+.5,0.,1.),uK);}`;
const QV='varying vec2 vP;void main(){vP=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',QF=`uniform sampler2D tM;uniform vec3 uInk,uTint,uHot;uniform vec4 uKin,uEye[2],uMouth;uniform float uFull,uT,uIn,uOut,uA,uHit,uFoot;varying vec2 vP;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .55*n2(p)+.29*n2(p*2.1+7.3)+.16*n2(p*4.3+1.7);}
vec4 S(vec2 u){return texture2D(tM,clamp(u,vec2(.004),vec2(.996)));}
float U(vec2 u){return smoothstep(.04,.22,S(u).a);}
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
void main(){vec2 p=vP;float t=uT;
 vec2 w=vec2(fb(p*9.+vec2(0.,-t*2.)),fb(p*9.+vec2(5.2,-t*2.4)))-.5;float low=1.-smoothstep(uFoot,uFoot+.22,p.y);
 vec2 q=p+w*(.016+.05*low+.07*uOut);vec4 m=S(q);
 // 가닥: 몸에서 위로 풀려 오르는 머리칼 같은 먹. 가닥마다 길이와 흔들림이 다르다
 float hair=0.;vec2 c0=p-vec2(.5,.52);
 for(int i=0;i<7;i++){if(uFull<.5)break;float col=floor((p.x+w.x*.03)*150.),ph=h2(vec2(col,3.)),k=(float(i)+ph)/7.,sw=(sin(p.y*17.+t*3.4+p.x*13.)+.6*sin(p.y*31.-t*2.3+ph*6.))*.011*k,an=uKin.w*k*.55;
  vec2 r=mat2(cos(an),-sin(an),sin(an),cos(an))*(c0+vec2(sw,-uKin.z*k*(.55+.75*ph)*(1.+.8*uOut)))+vec2(.5,.52);
  float x=(p.x+w.x*.05+sw)*96.,st=.62*n2(vec2(x,p.y*3.6-t*2.6))+.38*n2(vec2(x*2.3,p.y*7.-t*3.4));hair=max(hair,S(r).a*(1.-k)*smoothstep(.38+.30*k,.56+.26*k,st));}
 float core=smoothstep(.10,.42,m.a),front=smoothstep(.55,.95,m.a);
 // 둘레 테: 붓이 스친 듯 굵었다 가늘어지고 끊기는 밝은 줄
 float dry=n2(vec2(p.x*30.+p.y*17.,p.y*30.-p.x*17.)+t*.6),e=.0010+.0098*smoothstep(.18,.85,dry),d=e*.707,ring=.125*(U(q+vec2(e,0.))+U(q-vec2(e,0.))+U(q+vec2(0.,e))+U(q-vec2(0.,e))+U(q+vec2(d))+U(q-vec2(d))+U(q+vec2(d,-d))+U(q+vec2(-d,d)));/* 여덟 자리의 평균: 겹친 세 벌의 바깥 윤곽에만, 계단 없이, 끝이 가늘게 */
 float line=smoothstep(.04,.22,m.a)*smoothstep(.96,.56,ring)*smoothstep(.10,.34,dry)*smoothstep(uFoot+.02,uFoot+.16,p.y),rim=smoothstep(.58,.95,m.r)*front;
 // 안쪽: 바탕은 먹. 큰 덩어리의 밝고 어두움을 먹 번짐으로 칠해 몸이 유리처럼 비쳐 보이지 않게 하고, 밝은 쪽 어깨와 무기 둘레에만 몸의 굴곡을 따라 휘는 펜 자국을 몇 줄 둔다
 float top=smoothstep(uFoot+.10,uFoot+.36,p.y),wash=smoothstep(.44,.60,m.b+(fb(p*13.+3.)-.5)*.34)*front,high=smoothstep(.66,.84,m.b+(n2(vec2(p.x*46.+p.y*20.,p.y*13.-p.x*8.))-.5)*.34)*front*(.35+.65*top);
 float v=p.y*44.+p.x*10.+m.b*7.+n2(p*4.5)*6.,id=floor(v),lt=smoothstep(.62,.96,m.b)*top,pen=smoothstep(1.-.62*lt,1.-.62*lt+.22,1.-abs(fract(v)-.5)*2.)*step(.42,h2(vec2(id,9.)))*step(.02,lt)*front*smoothstep(.36,.60,n2(vec2(p.x*20.+id*3.7,id*1.3)));
 vec3 lc=min(uTint*1.08+.10,vec3(1.));vec3 c=uInk*(.40+.45*m.b)+uTint*(.015+.150*wash+.225*high);c=mix(c,uTint*.80,pen*(.50+.45*dry));c=mix(c,uTint*.75,rim*high*.45);c=mix(c,mix(lc,uHot,.10+.6*uHit),line*.95);c=mix(c,uHot,clamp(m.g*(.55+uHit),0.,1.)*front);
 float a=max(core*(.86+.14*front),hair*.90);c=mix(c,uTint*.30+uInk,hair*(1.-core)*.45);
 // 눈: 보는 쪽에 드러난 것만. 짝수마다 아래로 작아지며 늘어선다. 입: 째진 웃음과 이
 float eye=0.;for(int s=0;s<2;s++){if(uEye[s].z<.02)continue;for(int i=0;i<4;i++){if(float(i)>=uKin.x)break;float z=1.-.17*float(i);vec2 f=(p-uEye[s].xy)/uMouth.w+vec2(0.,float(i)*.20);float d=s==0?-1.:1.,sl=uKin.y*d;f=vec2(f.x+f.y*sl,f.y-f.x*sl);float r=length(f*vec2(1./(.150*z*max(.45,uEye[s].z)),1./(.050*z)));eye=max(eye,uEye[s].z*2.*(smoothstep(1.3,.6,r)+.38*exp(-r*.5)));}}
 if(uMouth.z>.02){vec2 f=(p-uMouth.xy)/uMouth.w;f.x/=max(.35,uMouth.z);float bend=f.y-.55*f.x*f.x+.05,gap=.055*(1.-smoothstep(.20,.36,abs(f.x))),tooth=.6+.4*smoothstep(.25,.5,abs(fract(f.x*15.)-.5));eye=max(eye,smoothstep(gap,gap*.45,abs(bend))*tooth*step(.001,gap)*.8);}
 eye=clamp(eye,0.,1.);c=mix(c,uHot,eye);a=max(a,eye*core);
 float up=smoothstep(-.10,.10,uIn*1.35-p.y-.28*fb(p*9.+3.)),go=smoothstep(uOut*1.25-.22,uOut*1.25+.02,fb(p*8.+vec2(0.,-t*.8))+.15*(1.-p.y));
 a*=up*mix(1.,go,step(.001,uOut))*smoothstep(uFoot-.03,uFoot+.10,p.y+w.y*.20)*smoothstep(0.,.05,min(min(p.x,1.-p.x),1.-p.y));
 a*=uA;if(a<.004)discard;gl_FragColor=vec4(dec(clamp(c,0.,1.)),a);
#include <colorspace_fragment>
}`;
const ARM=/^Arm_([LR])$/,armOf=b=>{for(let o=b;o;o=o.parent)if(ARM.test(o.name||''))return o;return null;};
const usable=o=>o.isMesh&&o.visible&&o.material&&!Array.isArray(o.material)&&!o.material.userData?.r1305Ink&&!o.userData.r1600Trail&&!/^r1600-|spirit|light|shade|smear|trail|ink/i.test(o.name)&&o.material.side!==T.BackSide;
function build(r,g,id){T=r.T;const K=KIN[id],src=[],low=weak(),N=low?WEAK:SIZE;let head=null;g.traverse(o=>{if(usable(o)&&o.geometry?.attributes?.position?.count>60)src.push(o);if(o.isBone&&!head&&/^(mixamorig:?)?Head/i.test(o.name))head=o;});if(!src.length)return null;
 const rt=new T.WebGLRenderTarget(N,N,{depthBuffer:true,stencilBuffer:false,samples:low?0:min(4,r.renderer.capabilities?.maxSamples||0)});rt.texture.generateMipmaps=false;rt.texture.minFilter=rt.texture.magFilter=T.LinearFilter;rt.texture.colorSpace=T.NoColorSpace;
 const bs=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,60),black=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;bs.matrixWorldAutoUpdate=false;
 const copies=(low?LAG.slice(0,1):LAG).map((lag,i)=>{const list=src.map(o=>{const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:T.DoubleSide,blending:T.NoBlending,uniforms:{tE:{value:o.material.emissiveMap||black},uK:{value:[1,.5,.28][i]},uE:{value:i?0:1}}});let c;if(o.isSkinnedMesh){c=new T.SkinnedMesh(o.geometry,m);const s=new T.Skeleton(o.skeleton.bones,o.skeleton.boneInverses);s.update=()=>{};s.computeBoneTexture();c.bindMode='detached';c.skeleton=s;c.bindMatrix.copy(o.bindMatrix);}else c=new T.Mesh(o.geometry,m);c.frustumCulled=false;c.matrixAutoUpdate=c.matrixWorldAutoUpdate=false;c.renderOrder=-i;bs.add(c);return c;});return{lag,list};});
 const qm=new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,vertexShader:QV,fragmentShader:QF,uniforms:{tM:{value:rt.texture},uInk:{value:new T.Vector3(...K.ink)},uTint:{value:new T.Vector3(...K.tint)},uHot:{value:new T.Vector3(...K.hot)},uEye:{value:[new T.Vector4(),new T.Vector4()]},uMouth:{value:new T.Vector4()},uFoot:{value:.2},uKin:{value:new T.Vector4(K.eyes,K.slant,K.hair,K.curl)},uT:{value:0},uIn:{value:0},uOut:{value:0},uA:{value:PEAK},uHit:{value:0},uFull:{value:low?0:1}}});
 const quad=new T.Mesh(new T.PlaneGeometry(1,1),qm);quad.name='r1617-hero-shade';quad.frustumCulled=false;quad.renderOrder=ORDER;quad.layers.mask=1<<LAYER;quad.visible=false;quad.userData.r1055Skip=quad.userData.r451=true;quad.matrixAutoUpdate=false;
 const arms=[...new Set(src.flatMap(o=>o.isSkinnedMesh?o.skeleton.bones.map(armOf):[armOf(o)]).filter(Boolean))],reach=src.map(o=>o.isSkinnedMesh?o.skeleton.bones.map((b,i)=>[i,arms.indexOf(armOf(b))]).filter(x=>x[1]>=0):arms.indexOf(armOf(o)));
 return{id,g,low,K,src,arms,reach,head,rt,bs,cam,copies,quad,black,hist:[],t:NaN,age:0,T:1.4,v:new T.Vector3(),f:new T.Vector3(),b:new T.Vector3(),u:new T.Vector3(),p:new T.Vector3(),q:new T.Quaternion(),m:new T.Matrix4(),c:new T.Color()};}
function free(S){S.quad.removeFromParent();S.quad.geometry.dispose();S.quad.material.dispose();S.rt.dispose();S.black.dispose();for(const c of S.copies)for(const m of c.list){m.material.dispose();if(m.isSkinnedMesh)m.skeleton.dispose?.();}}
const HWANDO=o=>o.visible&&/^r130[25]-hwando-3d/.test(o.name||'');
// 지금 R 을 쓰는 중인가: {id, g, t(기술이 시작된 지), T(길이)}
function casting(){const H=window.__STORYWORLD_HERO_R1600__,A=G(()=>H.actor(),null);if(A&&!A.dead&&A.g.visible){const s=A.look.rig.state;return s.kind==='skill'&&s.clip==='R'?{id:A.id,g:A.g,t:s.t,T:A.look.rig.motion.clips.R.T}:null;}
 // 환도는 제 동작표(R1585)를 쓴다
 const a=G(()=>window.__STORYWORLD_HWANDO_ACTS_R1585__.inspect().act,null);if(!a||a.name!=='r')return null;const g=host()?.scene.children.find(HWANDO);return g?{id:'hwando',g,t:clock()-a.at,T:1.62}:null;}
// 방의 납작한 바닥 그림(이어 붙인 바닥, 수술실 바닥 무늬)은 깊이를 안 남기고 늦게 그려져 형상을 덮는다 → 그 방에서 한 번만, 저희끼리의 차례는 지킨 채 형상 바로 앞으로 옮긴다
const judged=new WeakSet();function floors(r){if(!r.spatialRoot)return;let B=null;r.spatialRoot.traverse(o=>{if(!o.isMesh||judged.has(o))return;judged.add(o);const m=Array.isArray(o.material)?o.material[0]:o.material,z=o.renderOrder;if(!m||!m.transparent||m.depthWrite||z<=ORDER||z>2)return;B??=new r.T.Box3();B.setFromObject(o);if(B.isEmpty()||B.max.y-B.min.y>.06||B.max.y>.12)return;o.renderOrder=ORDER-.4+.3*(z-ORDER)/(2-ORDER);stats.floors++;});}
// 게임이 2D 로 그리는 방 바닥 무늬는 장면마다 차례를 새로 받는다 → 형상이 서 있는 동안 장면마다 옮긴다. 위험 표시(hazard)·발밑 그림자(contact)·이펙트는 건드리지 않는다
const DECOR=/^ground$|-architecture$/,decor=(scene,at)=>{for(const o of scene.children){if(o.layers.mask!==1<<LAYER||o.renderOrder<=ORDER)continue;const w=o.userData.owner;if(!w)continue;if(o.renderOrder>2&&DECOR.test(w.kind||''))o.renderOrder=ORDER-.09+min(.08,o.renderOrder*1e-4);
 else if(w.kind==='prop'&&w.x+w.y<at.x+at.z-1)o.renderOrder=ORDER-.009+min(.008,max(0,o.renderOrder)*1e-5);/* 영웅보다 1칸 넘게 뒤에 선 화분·나무: 늦게 그려져 형상의 머리를 덮던 것 */}};
// 팔은 어깨 자리를 못박고 k 배로 키운다(뼈 행렬 m 의 o 번째부터). 망토에 묻힌 팔과 무기가 몸 밖으로 나온다
const grow=(m,o,c,k)=>{for(let i=0;i<3;i++)for(let j=0;j<3;j++)m[o+i*4+j]*=k;m[o+12]=c[12]+(m[o+12]-c[12])*k;m[o+13]=c[13]+(m[o+13]-c[13])*k;m[o+14]=c[14]+(m[o+14]-c[14])*k;};
const snap=(S,now)=>{const e=S.hist.length>24?S.hist.shift():{b:[],w:[]},k=S.K.arm;e.t=now;S.src.forEach((o,i)=>{const w=(e.w[i]??=new T.Matrix4()).copy(o.matrixWorld);if(o.isSkinnedMesh){o.skeleton.update();const b=(e.b[i]??=new Float32Array(o.skeleton.boneMatrices.length));b.set(o.skeleton.boneMatrices);for(const [n,a] of S.reach[i])grow(b,n*16,S.arms[a].matrixWorld.elements,k);}else if(S.reach[i]>=0)grow(w.elements,0,S.arms[S.reach[i]].matrixWorld.elements,k);});if(S.head)(e.h??=new T.Matrix4()).copy(S.head.matrixWorld);(e.o??=new T.Vector3()).copy(S.g.position);S.hist.push(e);};
const at=(S,t)=>{const h=S.hist;for(let i=h.length-1;i>=0;i--)if(h[i].t<=t+1e-6)return h[i];return h[0];};
function draw(S,r,now){const K=S.K,cam=r.camera,R=r.renderer,k=S.g.scale.y||1,box=K.box*k;cam.updateMatrixWorld();cam.getWorldQuaternion(S.q);const o=S.g.position,V=S.v;
 S.copies.forEach((c,i)=>{const e=at(S,now-c.lag),z=i*1.2;/* 늦은 자세는 뒤로 */c.list.forEach((m,j)=>{m.matrixWorld.copy(e.w[j]);const x=e.o;m.matrixWorld.elements[12]+=o.x-x.x;m.matrixWorld.elements[13]+=o.y-x.y;m.matrixWorld.elements[14]+=o.z-x.z;V.set(0,0,-1).applyQuaternion(S.q).multiplyScalar(z);m.matrixWorld.elements[12]+=V.x;m.matrixWorld.elements[13]+=V.y;m.matrixWorld.elements[14]+=V.z;if(m.isSkinnedMesh){m.skeleton.boneMatrices.set(e.b[j]);m.skeleton.boneTexture.needsUpdate=true;m.bindMatrixInverse.copy(e.w[j]).invert();}});});
 const c=S.cam,mid=.46*box;c.left=-box/2;c.right=box/2;c.top=box-mid;c.bottom=-mid;/* 발이 그림판의 .22 높이에 오게 */const foot=.20;c.top=box*(1-foot);c.bottom=-box*foot;c.quaternion.copy(S.q);c.position.set(0,0,20).applyQuaternion(S.q).add(o);c.updateProjectionMatrix();c.updateMatrixWorld(true);
 const rt=R.getRenderTarget(),ca=R.getClearAlpha(),ac=R.autoClear;R.getClearColor(S.c);try{R.setRenderTarget(S.rt);R.setClearColor(0,0);R.autoClear=true;R.clear(true,true,false);R.render(S.bs,c);}finally{R.setRenderTarget(rt);R.setClearColor(S.c,ca);R.autoClear=ac;}
 // 세로로 선 판: 화면에서는 그림판 그대로, 깊이는 영웅 뒤 BACK 만큼
 const u=S.quad.material.uniforms,E=cam.matrixWorld.elements,el=Math.asin(clamp(E[9],-1,1)),rx=E[0],rz=E[2],rn=hypot(rx,rz)||1,X=rx/rn,Z=rz/rn,fx=-E[8]/hypot(E[8],E[10]),fz=-E[10]/hypot(E[8],E[10]),grow=1+.10*exp(-S.age/.10),W=box*K.k*grow,H=W/Math.cos(el),d=BACK*k,base=-foot*W/Math.cos(el)-d*Math.tan(el);
 S.quad.matrix.set(X*W,0,fx,o.x+fx*d,0,H,0,o.y+base+H/2,Z*W,0,fz,o.z+fz*d,0,0,0,1);S.quad.matrixWorldNeedsUpdate=true;
 // 눈과 입: 머리뼈에서 본 자리를 그림판에 옮기고, 그 자리가 보는 쪽을 향한 만큼만 밝힌다
 const e0=at(S,now-LAG[0]),size=.40*k/box;u.uMouth.value.set(0,0,0,size);for(const q of u.uEye.value)q.z=0;
 if(S.head&&e0.h){const h=e0.h.elements,n=hypot(h[8],h[9],h[10])||1,F=S.f.set(h[8]/n,h[9]/n,h[10]/n),B=S.b.set(E[8],E[9],E[10]),dt=F.dot(B);
  if(dt<.72){/* 얼굴이 돌아가 있어도 눈은 이쪽을 본다 */V.copy(F).addScaledVector(B,-dt);const l=V.length();if(l<1e-3)V.set(X,0,Z);else V.multiplyScalar(1/l);F.copy(B).multiplyScalar(.72).addScaledVector(V,.694);}
  const U=S.u.set(h[4],h[5],h[6]).normalize(),P=S.p.crossVectors(U,F).normalize(),put=(x,y,o4,w)=>{V.set(0,.09,.01).applyMatrix4(e0.h);V.x+=o.x-e0.o.x;V.y+=o.y-e0.o.y;V.z+=o.z-e0.o.z;V.addScaledVector(P,x*n).addScaledVector(U,y*n).addScaledVector(F,.09*n).project(c);o4.x=V.x*.5+.5;o4.y=V.y*.5+.5;o4.z=w;},side=P.dot(B);
  put(.048,0,u.uEye.value[0],clamp(.62+side,.25,1));put(-.048,0,u.uEye.value[1],clamp(.62-side,.25,1));if(K.grin)put(0,-.075,u.uMouth.value,1);}
 u.uT.value=(now%60);u.uIn.value=clamp(S.age/RISE,0,1);u.uOut.value=clamp((S.age-(S.T-.10))/FALL,0,1);u.uHit.value=0;u.uA.value=S.alpha;stats.draws++;}
const hide=S=>{S.live=false;S.quad.visible=false;S.hist.length=0;};
// 지금 보이는 영웅 {id,g}. R 을 누른 순간 멈칫하지 않게, 서 있는 동안 그림판과 셰이더를 미리 만들어 둔다
const actor=()=>{const A=G(()=>window.__STORYWORLD_HERO_R1600__.actor(),null);if(A&&A.g.visible&&!A.dead)return A;const r=host(),g=G(()=>player.hero==='hwando'&&!player.egoSovereignR1046,false)&&r?.scene.children.find(HWANDO);return g?{id:'hwando',g}:null;};
function warm(r,now){const A=actor();if(!A||!KIN[A.id]){seen=null;return;}if(!seen||seen.g!==A.g||seen.id!==A.id){seen={id:A.id,g:A.g,t:now};return;}if(now-seen.t<REST||L&&L.g===A.g&&L.id===A.id&&L.low===weak())return;
 if(L)free(L);L=build(r,A.g,A.id);if(!L)return;const s=new T.Scene();s.add(L.quad);const v=L.quad.visible;L.quad.visible=true;const go=(a,c)=>{if(r.renderer.compileAsync)r.renderer.compileAsync(a,c).catch(()=>{});else r.renderer.compile(a,c);};go(L.bs,L.cam);go(s,r.camera);L.quad.visible=v;L.quad.removeFromParent();stats.warmed++;}
function step(scene){const r=host();if(!r||!on||stats.errors>=3)return;const now=clock();if(!Number.isFinite(now))return;const C=casting(),where=G(()=>room,null);
 if(C&&KIN[C.id]){if(!L||L.g!==C.g||L.id!==C.id){if(L)free(L);L=build(r,C.g,C.id);if(!L)return;}if(C.t<L.ct-.05||!L.live&&!L.cut){L.live=true;L.cut=false;L.hist.length=0;L.age=0;L.T=C.T;L.room=where;stats.shown++;floors(r);}L.ct=C.t;L.age=C.t;}
 else if(L)L.cut=false;/* cut = 방이 바뀌거나 쓰러져 접은 R 은 다시 일어나지 않는다 */
 if(!C&&L?.live){L.age+=max(0,now-(L.t||now));if(L.age<L.T-.10)L.age=L.T-.10;}
 if(!L?.live){warm(r,now);return;}L.t=now;if(L.quad.parent!==scene)scene.add(L.quad);decor(scene,L.g.position);
 const A=actor();if(L.age>=L.T-.10+FALL||!L.g.visible||L.room!==where||!A||A.g!==L.g||A.id!==L.id||G(()=>player.hp<=0,false)){hide(L);L.cut=!!C;return;}
 const t0=performance.now();if(!(L.hist.length&&L.hist[L.hist.length-1].t===now))snap(L,now);L.alpha=level();draw(L,r,now);L.quad.visible=true;L.quad.updateMatrixWorld(true);stats.frames++;stats.ms+=performance.now()-t0;}
// 그 장면의 자세를 다 넣은 뒤에 봐야 한다: 환도의 동작(R1581)은 나중에 그리기 앞에 끼어들어 자세를 넣고 그린 뒤 되돌린다 → 누가 우리 바깥에 끼어들면 우리가 다시 맨 바깥에 선다. 앞서 끼운 것은 지나가기만 한다
// more = 같은 자리(맨 바깥)에서 이어 부르는 다른 겹들(R2573 점멸의 먹 허물). 저마다 제 오류를 스스로 거른다
const more=[];let mine=null;function hook(scene){if(scene!==hooked)stats.hooks=0;const prev=scene.onBeforeRender;let busy=false;const me=function(...a){try{prev?.apply(this,a);}finally{if(me===mine&&!busy){busy=true;try{step(scene);}catch(e){fail(e);if(L)hide(L);}try{for(const f of more)f(scene);}finally{busy=false;}}}};scene.onBeforeRender=mine=me;hooked=scene;stats.hooks++;}
(function tick(){try{const s=host()?.scene;if(s&&(s!==hooked||s.onBeforeRender!==mine&&stats.hooks<12))hook(s);}catch(e){fail(e);}requestAnimationFrame(tick);})();
window.__STORYWORLD_HERO_SHADE_R1617__={revision:REV,KIN,kit:{KIN,VS,FS,LAYER,clamp,G,host,clock,weak,level,usable,actor,casting,floors,decor,each:f=>more.push(f)},set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on&&L)hide(L);return on;},inspect:()=>({revision:REV,on,live:!!L?.live,id:L?.id||null,age:L?.age,hooked:!!hooked,...stats,lastError})};
})();
