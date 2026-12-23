// R1580 환도 3D 새 몸 — 사용자 2026-12-22 "앞도 누더기화하고 모든방향이질감없게 최고품질로 리깅까지신경써서 인체공학적으로 완벽하게".
//  · 새 몸(assets/r1580/hwando-3d.glb): CC0 인체 골격 비율 위에 옷을 겹쳐 지은 모델. 앞·뒤·옆이 같은 누더기 천 다섯 겹(기준 = 네 방향 걷기 시트).
//    만든 순서와 스크립트는 r96/tools/r1580. 원래 뼈 이름·쉬는 자세·동작 3개·칼은 1비트도 안 바꾸고 발목·손목·망토 관절 12개만 더했다.
//  · 붙이는 법: 예전 몸(r1302)·예전 두건(r1550)을 받으러 갈 때 주소만 새 파일로 바꾼다(R1320c 칼과 같은 방식). 예전 파일은 그대로 있다.
//    새 몸을 못 받으면 예전 몸 + 예전 두건으로 돌아간다(꼭짓점 순서가 다른 두 파일이 섞이지 않게).
//  · 망토: 움직이는 반대쪽으로 자락이 날리고 멈추면 가라앉는다(망토 관절 8개만 돌림). 판정·피해·저장·속도는 안 건드린다.
//  · 끄기: localStorage storyworld.r1580.body=off 또는 주소 ?body80=0 뒤 새로고침 → 예전 몸.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HWANDO_BODY_R1580__)return;
const REV='R1580-hwando-body-1',KEY='storyworld.r1580.body',GLB='assets/r1580/hwando-3d.glb',HOOD='assets/r1580/hwando-hood.bin';
const SWAP=Object.freeze([[/^((?:.*\/)?)assets\/r1302\/hwando-3d\.glb([?#].*)?$/,GLB],[/^((?:.*\/)?)assets\/r1550\/hwando-hood\.bin([?#].*)?$/,HOOD]]);
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const stats={routed:0,fellBack:0,attached:0,frames:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
// 켬·끔은 새로고침 때 한 번 정한다(도중에 바꾸면 몸과 두건의 짝이 어긋난다)
let active=G(()=>localStorage.getItem(KEY),null)!=='off';{const m=/[?&]body80=([01])\b/.exec(G(()=>location.search,'')||'');if(m)active=m[1]==='1';}
function route(u,on){if(!on||typeof u!=='string')return u;for(const [re,to] of SWAP){const m=re.exec(u);if(m)return m[1]+to+(m[2]||'');}return u;}
function wrap(){const prev=window.fetch;if(typeof prev!=='function'||prev.__r1580)return;
 const f=function(u,...a){const v=route(u,active);if(v===u)return prev.call(this,u,...a);stats.routed++;const back=()=>{active=false;stats.fellBack++;return prev.call(this,u,...a);};
  return Promise.resolve(prev.call(this,v,...a)).then(r=>r&&r.ok?r:back(),back);};
 f.__r1580=true;window.fetch=f;}
// 본체(R1302)의 상태 정보는 예전 경로를 말한다 → 실제로 받은 파일 이름으로 바로잡는다
function servedApi(api,on){if(!api||api.__r1580||typeof api.inspect!=='function')return api;
 return Object.freeze({...api,__r1580:true,inspect:()=>{const i=api.inspect();return i&&typeof i.glbPath==='string'?{...i,glbPath:route(i.glbPath,on())}:i;}});}
// 자리에 놓이는 순간 한 번만 감싼다. 뒤에 덧붙이는 R561 은 감싼 것을 이어받으므로 서로 다시 감싸지 않는다
function wrapApi(){const K='__STORYWORLD_HWANDO3D_R1302__';let cur=servedApi(window[K],()=>active);Object.defineProperty(window,K,{configurable:true,enumerable:true,get:()=>cur,set:v=>{cur=servedApi(v,()=>active);}});}
// ── 망토 흔들림 ── 상태 {x,z}: 자락 끝이 기우는 방향·크기(라디안, 몸 기준 x 왼쪽 z 앞). 용수철(감쇠비 .75)이라 멈추면 한 번 되돌아 흔들리고 가라앉는다.
const MAX=.42,GAIN=.055,WN=9,ZETA=.75;
function sway(s,o){const dt=fin(o&&o.dt)&&o.dt>0?Math.min(o.dt,.05):0,V=v=>fin(v)?clamp(v,-9,9):0;let x=fin(s.x)?s.x:0,z=fin(s.z)?s.z:0,vx=fin(s.vx)?s.vx:0,vz=fin(s.vz)?s.vz:0;
 const tx=-V(o&&o.vx)*GAIN,tz=-V(o&&o.vz)*GAIN;for(let i=0;i<3;i++){const h=dt/3;vx+=(WN*WN*(tx-x)-2*ZETA*WN*vx)*h;vz+=(WN*WN*(tz-z)-2*ZETA*WN*vz)*h;x+=vx*h;z+=vz*h;}
 const l=Math.hypot(x,z);if(l>MAX){x*=MAX/l;z*=MAX/l;vx*=.5;vz*=.5;}return {x,z,vx,vz};}
// 한 관절이 받을 기울기: 바깥으로는 다, 안쪽(다리 쪽)으로는 3할만 + 숨결 같은 작은 살랑임
function lean(s,i,t){const a=2*Math.PI*(i+.5)/8,dx=Math.sin(a),dz=Math.cos(a),d=s.x*dx+s.z*dz,k=d<0?.3:1,w=.012+.05*Math.hypot(s.x,s.z),f=w*Math.sin(t*(1.7+.23*i)+i*2.1);return [s.x*k+dx*f,s.z*k+dz*f];}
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
let mo=null,tower=null;
function wrapMO(){const M=window.__STORYWORLD_TOWER_MOTION_R1503__;if(!M||M===mo||M.__r1580)return;
 const W=Object.freeze({...M,__r1580:true,prep(T,a,role,opt){const r=M.prep(T,a,role,opt);if(role==='hero'&&a)tower={a,T};return r;},
  place(a,s,now){const r=M.place(a,s,now);try{if(tower&&tower.a===a){const x=attach(tower.T,a.inner||a.obj);if(x){last=x;step(x,now);}}}catch(e){fail(e);}return r;}});window.__STORYWORLD_TOWER_MOTION_R1503__=W;mo=W;}
try{wrap();if(active)wrapApi();}catch(e){fail(e);}
(function loop(ms){if(active)try{wrapMO();hostStep((fin(ms)?ms:0)/1000);}catch(e){fail(e);}requestAnimationFrame(loop);})();
window.__STORYWORLD_HWANDO_BODY_R1580__=Object.freeze({revision:REV,glb:GLB,hood:HOOD,on:()=>active,set:v=>{G(()=>localStorage.setItem(KEY,v?'on':'off'));return !!v;},pure:Object.freeze({route,servedApi,sway,lean,MAX}),
 inspect:()=>({revision:REV,on:active,...stats,sway:last?{x:+last.s.x.toFixed(3),z:+last.s.z.toFixed(3)}:null,lastError})});
})();
