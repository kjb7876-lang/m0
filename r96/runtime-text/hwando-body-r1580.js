// R1580 환도 3D 새 몸 — 사용자 2026-12-22 "앞도 누더기화하고 모든방향이질감없게 최고품질로 리깅까지신경써서 인체공학적으로 완벽하게".
//  · 새 몸(assets/r1580/hwando-3d.glb): CC0 인체 골격 비율 위에 옷을 겹쳐 지은 모델. 앞·뒤·옆이 같은 누더기 천 다섯 겹(기준 = 네 방향 걷기 시트).
//    만든 순서와 스크립트는 r96/tools/r1580. 원래 뼈 이름·쉬는 자세·동작 3개·칼은 1비트도 안 바꾸고 발목·손목·망토 관절 12개만 더했다.
//  · 붙이는 법: 예전 몸(r1302)·예전 두건(r1550)을 받으러 갈 때 주소만 새 파일로 바꾼다(R1320c 칼과 같은 방식). 예전 파일은 그대로 있다.
//    새 몸을 못 받으면 예전 몸 + 예전 두건으로 돌아간다(꼭짓점 순서가 다른 두 파일이 섞이지 않게). 두건만 못 받으면 새 두건을 한 번 더 받는다.
//  · 망토: 움직이는 반대쪽으로 자락이 날리고 멈추면 가라앉는다(망토 관절 8개만 돌림). 판정·피해·저장·속도는 안 건드린다.
//  · 걷기: R1310 이 장화를 자기 발목 뼈로 옮겨 묶어 이름이 같은 새 몸 발목과 갈리던 것을 막는다(발목이 안 굽고 발이 더 미끄러졌음). 구운 무게를 지키고 새 몸 발목을 걷기가 움직이게 한다.
//  · 탑 완전 3D: 발치 그늘과 붉은 바닥에서 튄 빛을 밑단·장화에만 약하게 넣는다.
//  · 끄기: localStorage storyworld.r1580.body=off 또는 주소 ?body80=0 뒤 새로고침 → 예전 몸.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HWANDO_BODY_R1580__)return;
const REV='R1580-hwando-body-1',KEY='storyworld.r1580.body',GLB='assets/r1580/hwando-3d.glb',HOOD='assets/r1580/hwando-hood.bin';
const SWAP=Object.freeze([[/^((?:.*\/)?)assets\/r1302\/hwando-3d\.glb([?#].*)?$/,GLB],[/^((?:.*\/)?)assets\/r1550\/hwando-hood\.bin([?#].*)?$/,HOOD]]);
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const stats={routed:0,fellBack:0,hoodRetry:0,attached:0,kept:0,frames:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
// 켬·끔은 새로고침 때 한 번 정한다(도중에 바꾸면 몸과 두건의 짝이 어긋난다)
let active=G(()=>localStorage.getItem(KEY),null)!=='off';{const m=/[?&]body80=([01])\b/.exec(G(()=>location.search,'')||'');if(m)active=m[1]==='1';}
function route(u,on){if(!on||typeof u!=='string')return u;for(const [re,to] of SWAP){const m=re.exec(u);if(m)return m[1]+to+(m[2]||'');}return u;}
// 몸을 새 것으로 받았는지(두건이 짝을 맞추는 데 쓴다). 몸을 아직 안 불렀으면 null
let served=null;
function wrap(){const prev=window.fetch;if(typeof prev!=='function'||prev.__r1580)return;
 const f=function(u,...a){const v=route(u,active);if(v===u)return prev.call(this,u,...a);stats.routed++;const get=async()=>prev.call(this,v,...a),back=()=>{active=false;stats.fellBack++;return prev.call(this,u,...a);};
  // 두건만 실패: 새 몸이 이미 왔으면 예전 두건을 주지 않는다(꼭짓점 수가 달라 얼굴이 가려진 채 남는다). 한 번 더 받고 그 결과를 그대로 넘긴다
  if(v.includes(HOOD)){const again=async()=>{if(!(served&&await served))return back();stats.hoodRetry++;return get();};return get().then(r=>r&&r.ok?r:again(),again);}
  const got=get().then(r=>r&&r.ok?r:null,()=>null);served=got.then(r=>!!r);return got.then(r=>r||back());};
 f.__r1580=true;window.fetch=f;}
// 본체(R1302)의 상태 정보는 예전 경로를 말한다 → 실제로 받은 파일 이름으로 바로잡는다
function servedApi(api,on){if(!api||api.__r1580||typeof api.inspect!=='function')return api;
 return Object.freeze({...api,__r1580:true,inspect:()=>{const i=api.inspect();return i&&typeof i.glbPath==='string'?{...i,glbPath:route(i.glbPath,on())}:i;}});}
// 자리에 놓이는 순간 한 번만 감싼다. 뒤에 덧붙이는 R561 은 감싼 것을 이어받으므로 서로 다시 감싸지 않는다
function wrapApi(){const K='__STORYWORLD_HWANDO3D_R1302__';let cur=servedApi(window[K],()=>active);Object.defineProperty(window,K,{configurable:true,enumerable:true,get:()=>cur,set:v=>{cur=servedApi(v,()=>active);}});}
// ── 걷기(R1310)와 발목 ── R1310 은 걷기 클립을 받을 때 장화 꼭짓점을 자기가 더한 발목 뼈(Sole_*, 정강이와 같은 방향)로 옮겨 묶는다.
//  새 몸에는 같은 이름의 발목이 이미 있어 걷기는 내 발목을 돌리고 장화는 R1310 뼈에 묶였다. → 걷기가 가정하는 방향으로 내 발목의 기본 방향만 맞추고(모양 그대로), 옮겨 묶은 무게는 구운 값으로 되돌린다.
function squareAnkle(T,sk,b){const i=sk.bones.indexOf(b),j=sk.bones.indexOf(b.parent);if(i<0||j<0)return;
 const m=new T.Matrix4().makeTranslation(-b.position.x,-b.position.y,-b.position.z).multiply(sk.boneInverses[j]);sk.boneInverses=sk.boneInverses.slice();sk.boneInverses[i]=m;b.quaternion.identity();}
const kept=new WeakSet();
function keepRig(T,clip,root){if(!clip||clip.name!=='Walk'||!root||root.name!=='r1305-hwando-3d-model'||kept.has(root))return null;let body=null;root.traverse(o=>{if(!body&&o.isSkinnedMesh&&!o.material?.userData?.r1305Ink)body=o;});
 const sk=body?.skeleton,g=body?.geometry?.attributes,B=n=>sk.bones.find(b=>b.name===n);if(!sk||!g||!g.skinIndex||!g.skinWeight||!B('Cloak_0')||!B('Sole_L')||!B('Sole_R'))return null;
 kept.add(root);squareAnkle(T,sk,B('Sole_L'));squareAnkle(T,sk,B('Sole_R'));root.updateMatrixWorld(true);const I=g.skinIndex.array.slice(),W=g.skinWeight.array.slice();
 return()=>{g.skinIndex.array.set(I);g.skinWeight.array.set(W);g.skinIndex.needsUpdate=g.skinWeight.needsUpdate=true;stats.kept++;};}
function wrapMixer(){const T=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three.T,null),P=T&&T.AnimationMixer&&T.AnimationMixer.prototype;if(!P||!P.__r1310||P.__r1580)return;const base=P.clipAction;
 P.clipAction=function(clip,root,...a){let back=null;try{back=keepRig(T,clip,root||this.getRoot?.());}catch(e){fail(e);}try{return base.call(this,clip,root,...a);}finally{if(back)back();}};Object.defineProperty(P,'__r1580',{value:true});}
// ── 망토 흔들림 ── 상태 {x,z}: 자락 끝이 기우는 방향·크기(라디안, 몸 기준 x 왼쪽 z 앞). 용수철(감쇠비 .75)이라 멈추면 한 번 되돌아 흔들리고 가라앉는다.
const MAX=.42,GAIN=.055,WN=9,ZETA=.75;
function sway(s,o){const dt=fin(o&&o.dt)&&o.dt>0?Math.min(o.dt,.05):0,V=v=>fin(v)?clamp(v,-9,9):0;let x=fin(s.x)?s.x:0,z=fin(s.z)?s.z:0,vx=fin(s.vx)?s.vx:0,vz=fin(s.vz)?s.vz:0;
 const tx=-V(o&&o.vx)*GAIN,tz=-V(o&&o.vz)*GAIN;for(let i=0;i<3;i++){const h=dt/3;vx+=(WN*WN*(tx-x)-2*ZETA*WN*vx)*h;vz+=(WN*WN*(tz-z)-2*ZETA*WN*vz)*h;x+=vx*h;z+=vz*h;}
 const l=Math.hypot(x,z);if(l>MAX){x*=MAX/l;z*=MAX/l;vx*=.5;vz*=.5;}return {x,z,vx,vz};}
// 한 관절이 받을 기울기: 바깥으로는 다, 안쪽(다리 쪽)으로는 3할만 + 숨결 같은 작은 살랑임
function lean(s,i,t){const a=2*Math.PI*(i+.5)/8,dx=Math.sin(a),dz=Math.cos(a),d=s.x*dx+s.z*dz,k=d<0?.3:1,w=.012+.05*Math.hypot(s.x,s.z),f=w*Math.sin(t*(1.7+.23*i)+i*2.1);return [s.x*k+dx*f,s.z*k+dz*f];}
// 탑 바닥빛(탑 완전 3D 에서만): 발치는 바닥에 가려 어둡고, 밑단·장화는 붉은 바닥에서 튄 빛을 조금 받는다. h = 발바닥에서 잰 높이(m)
const LIT=Object.freeze({lo:.30,hi:.95,bounce:.055,foot:.2,shade:.52,tint:[2.4,-.3,-.5],dark:.02,bright:.25,near:3.5,far:9});
function groundLight(h){if(!fin(h))return {bounce:0,shade:1};const S=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};return {bounce:LIT.bounce*(1-S(LIT.lo,LIT.hi,h)),shade:1-LIT.shade*(1-S(0,LIT.foot,h))};}
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
// 붉은 바닥은 방 가운데에만 있다 → 영웅이 가운데서 멀어지면 바닥빛도 0
function roomFade(x,z){const d=Math.hypot(x,z);return fin(d)?1-smooth(LIT.near,LIT.far,d):0;}
// 더하지 않고 곱한다: 먹(어두운 색)은 최저값 그대로, 밝은 천만 붉은 기운을 받는다. 아래 셰이더와 같은 식(검사용)
function lightPixel(c,h,fade){const g=groundLight(h),l=.2126*c[0]+.7152*c[1]+.0722*c[2],w=g.bounce*fade*smooth(LIT.dark,LIT.bright,l);return c.map((v,i)=>v*g.shade*(1+w*LIT.tint[i]));}
// 장화 바로 밑 접촉 그늘: 발을 들면 옅고 넓어지다 사라진다(lift = 바닥에서 든 높이 m)
const SPOT=Object.freeze({r:.15,a:.72,gone:.35,wide:.8,long:1.25,ahead:.08,out:.028});
// 발목 관절 → 장화 바닥 한가운데(모델 실측). 앞 = 몸이 보는 쪽(+Z), 왼발 바깥 = +X
function footSpot(x,z,yaw,side,k){const s=Math.sin(yaw),c=Math.cos(yaw),o=(side==='L'?1:-1)*SPOT.out*k,a=SPOT.ahead*k;return {x:x+s*a+c*o,z:z+c*a-s*o};}
function contact(lift){if(!fin(lift))return {r:SPOT.r,a:0};const t=clamp(lift/SPOT.gone,0,1);return {r:SPOT.r*(1+.7*t),a:SPOT.a*(1-t)*(1-t)};}
function groundPatch(sh,u){const V='#include <project_vertex>',F='#include <opaque_fragment>';if(!sh||!sh.vertexShader||!sh.fragmentShader||sh.vertexShader.includes('vR1580y')||!sh.vertexShader.includes(V)||!sh.fragmentShader.includes(F))return false;
 const n=v=>v.toFixed(4);sh.uniforms.uR1580=u;
 sh.vertexShader='varying float vR1580y;\nuniform vec3 uR1580;\n'+sh.vertexShader.replace(V,V+'\nvR1580y=((modelMatrix*vec4(transformed,1.0)).y-uR1580.x)/uR1580.y;');
 sh.fragmentShader='varying float vR1580y;\nuniform vec3 uR1580;\n'+sh.fragmentShader.replace(F,`{float w80=${n(LIT.bounce)}*uR1580.z*(1.0-smoothstep(${n(LIT.lo)},${n(LIT.hi)},vR1580y))*smoothstep(${n(LIT.dark)},${n(LIT.bright)},dot(outgoingLight,vec3(.2126,.7152,.0722)));\noutgoingLight*=(1.0-${n(LIT.shade)}*(1.0-smoothstep(0.0,${n(LIT.foot)},vR1580y)))*(1.0+w80*vec3(${LIT.tint.map(n).join(',')}));}\n`+F);return true;}
// 접촉 그늘 두 장은 영웅 모델이 아니라 방에 놓는다(모델에 넣으면 재질·먹 테두리 검사가 세어 버린다)
let spotMap=null;
function spots(T,r,scene,gy,yaw,now){if(!scene)return;if(!r.spot){const F=['Sole_L','Sole_R'].map(n=>r.root.getObjectByName(n));if(F.some(f=>!f)){r.spot={F:[]};return;}
  if(!spotMap){const N=32,d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=Math.hypot(x-15.5,y-15.5)/15.5;d[(y*N+x)*4+3]=Math.round(255*(1-smooth(.1,1,q)));}spotMap=new T.DataTexture(d,N,N,T.RGBAFormat);spotMap.magFilter=spotMap.minFilter=T.LinearFilter;spotMap.needsUpdate=true;}
  const M=F.map((f,i)=>{const m=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:spotMap,color:0,transparent:true,depthWrite:false,fog:false}));m.name='r1580-contact-'+i;m.userData.r1055Skip=m.userData.r451=true;m.renderOrder=1;return m;});r.spot={F,M,low:Infinity,at:0};}
 const S=r.spot;if(!S.F.length)return;const k=Math.max(1e-6,r.k.y),y=S.F.map(f=>(f.getWorldPosition(r.v),r.v.y-gy)/k);S.low=Math.min(S.low,...y);S.at=now;
 S.F.forEach((f,i)=>{const m=S.M[i],c=contact(y[i]-S.low);if(m.parent!==scene)scene.add(m);f.getWorldPosition(r.v);const p=footSpot(r.v.x,r.v.z,yaw,i?'R':'L',k);m.position.set(p.x,gy+.015,p.z);m.rotation.y=yaw;m.scale.set(c.r*SPOT.wide*k,1,c.r*SPOT.long*k);m.material.opacity=c.a;m.visible=c.a>.01;});}
function dropSpots(r){if(r&&r.spot&&r.spot.M)for(const m of r.spot.M)if(m.parent)m.parent.remove(m);}
function ground(T,r){if(r.lit!==undefined)return;r.lit=null;const u={value:new T.Vector3(0,1,0)};r.root.traverse(o=>{if(!o.isSkinnedMesh||o.material?.userData?.r1305Ink||Array.isArray(o.material)||!o.material)return;const m=o.material,old=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh,...a){if(old)old.call(this,sh,...a);groundPatch(sh,u);};m.customProgramCacheKey=function(){return (key?key.call(this):'')+'|r1580-ground-v2';};m.needsUpdate=true;stats.lit=(stats.lit||0)+1;});r.lit=u;}
const seen=new WeakMap();
function attach(T,root){let r=seen.get(root);if(r!==undefined)return r;let body=null;const B=[];root.traverse(o=>{if(!body&&o.isSkinnedMesh&&!o.material?.userData?.r1305Ink)body=o;});
 if(body)for(let i=0;i<8;i++){const b=body.skeleton.bones.find(x=>x.name==='Cloak_'+i);if(b)B.push(b);}
 if(B.length!==8){if(body)seen.set(root,null);return null;}
 const p=body.skeleton.bones.indexOf(B[0].parent),q=new T.Quaternion();if(p>=0)new T.Matrix4().copy(body.skeleton.boneInverses[p]).invert().decompose(new T.Vector3(),q,new T.Vector3());
 r={T,root,B,rest:B.map(b=>b.quaternion.clone()),toModel:q,fromModel:q.clone().invert(),s:{x:0,z:0,vx:0,vz:0},pos:null,t:NaN,v:new T.Vector3(),q:new T.Quaternion(),q2:new T.Quaternion(),k:new T.Vector3(),ax:new T.Vector3()};seen.set(root,r);stats.attached++;return r;}
function step(r,now){const dt=fin(r.t)?now-r.t:0;if(dt<0||dt>1){r.t=now;r.pos=null;return;}if(!(dt>0)&&fin(r.t))return;r.t=now;const T=r.T;r.root.matrixWorld.decompose(r.v,r.q,r.k);const size=Math.max(1e-6,Math.abs(r.k.y));let vx=0,vz=0;
 if(r.pos&&dt>0){const d=r.ax.copy(r.v).sub(r.pos).multiplyScalar(1/(size*dt)).applyQuaternion(r.q.invert());if(d.length()<40){vx=d.x;vz=d.z;}}(r.pos||(r.pos=new T.Vector3())).copy(r.v);
 r.s=sway(r.s,{vx,vz,dt});for(let i=0;i<8;i++){const [x,z]=lean(r.s,i,now),a=Math.hypot(x,z);if(a<1e-5){r.B[i].quaternion.copy(r.rest[i]);continue;}
  // 아래로 늘어진 자락을 (x,z) 쪽으로 기울이는 회전 = 축 (-z,0,x)
  r.q2.setFromAxisAngle(r.ax.set(-z/a,0,x/a),a);r.q.copy(r.fromModel).multiply(r.q2).multiply(r.toModel).multiply(r.rest[i]);r.B[i].quaternion.copy(r.q);}
 stats.frames++;}
let last=null;
function hostStep(now){const h=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);if(!h||!h.scene||!h.T)return;for(const o of h.scene.children)if(o.visible&&o.name==='r1305-hwando-3d-shared'){const r=attach(h.T,o);if(r){last=r;step(r,now);}return;}}
let mo=null,tower=null,standing=null;
function wrapMO(){const M=window.__STORYWORLD_TOWER_MOTION_R1503__;if(!M||M===mo||M.__r1580)return;
 const W=Object.freeze({...M,__r1580:true,prep(T,a,role,opt){const r=M.prep(T,a,role,opt);if(role==='hero'&&a)tower={a,T};return r;},
  place(a,s,now){const r=M.place(a,s,now);try{if(tower&&tower.a===a){const x=attach(tower.T,a.inner||a.obj);if(x){last=x;step(x,now);ground(tower.T,x);const o=a.obj,gy=o.position.y;x.lit.value.set(gy,Math.max(1e-6,x.k.y),roomFade(o.position.x,o.position.z));spots(tower.T,x,o.parent,gy,o.rotation.y,now);if(standing&&standing!==x)dropSpots(standing);standing=x;}}}catch(e){fail(e);}return r;}});window.__STORYWORLD_TOWER_MOTION_R1503__=W;mo=W;}
try{wrap();if(active)wrapApi();}catch(e){fail(e);}
(function loop(ms){if(active)try{wrapMixer();wrapMO();hostStep((fin(ms)?ms:0)/1000);}catch(e){fail(e);}requestAnimationFrame(loop);})();
window.__STORYWORLD_HWANDO_BODY_R1580__=Object.freeze({revision:REV,glb:GLB,hood:HOOD,on:()=>active,set:v=>{G(()=>localStorage.setItem(KEY,v?'on':'off'));return !!v;},pure:Object.freeze({route,servedApi,sway,lean,MAX,groundLight,groundPatch,lightPixel,roomFade,contact,footSpot,SPOT}),
 inspect:()=>({revision:REV,on:active,...stats,sway:last?{x:+last.s.x.toFixed(3),z:+last.s.z.toFixed(3)}:null,lastError})});
})();
