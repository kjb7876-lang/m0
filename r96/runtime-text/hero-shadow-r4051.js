// R4051 — 영웅 몸 그림자(사용자 2026-12-31 "모델링이나 연출부분이 고퀄 aaa급게임이랑 조금 차이가 나는거 같아서 그거 품질이 올랐으면").
//  새 몸 아홉 영웅(R1600)은 뼈를 따라 눕는 몸 그림자가 있는데, 환도만 발밑 그늘(R1582)뿐이라 움직여도 바닥에 아무것도 따라오지 않았다.
//  또 아홉 영웅의 그림자는 어느 방에서나 같은 쪽으로 누워, 몸이 방의 등불을 받게 된 뒤(R4050)에는 빛과 그림자가 어긋났다.
//   1) 환도: 뼈 토막마다 바닥에 누운 알약꼴을 깔아 서 있는 몸·휘두르는 팔·칼의 그림자를 만든다. 모양 식은 hero-look-r1600 의 바닥 그림자와 같다. 판 하나, 그리기 한 번.
//   2) 모든 영웅: 곁의 등불 반대쪽으로 눕는다. 등불에 가까우면 짧고 멀면 길다. 등불이 없으면 예전처럼 왼쪽 위 빛이되 1.4배 길고 진하게(예전 값은 그림자가 몸 뒤에 묻혀 전투 화면에서 안 보였다). 보스 무대(R3770)는 무대가 제 그림자를 드리우므로 예전 방향.
//  누운 환도는 R1582 가 맡으므로 무너지는 만큼 넘겨준다. 몹 그림자는 만들지 않는다(사용자 2026-11-01).
//  판정·피해·AI·저장·원본 자산은 바꾸지 않는다. 끄기: localStorage['storyworld.r4051.heroShadow']='off'.
(()=>{'use strict';
if(window.__STORYWORLD_HERO_SHADOW_R4051__)return;
const REV='R4051-hero-shadow-1',KEY='storyworld.r4051.heroShadow';
// base: 키 1 이 드리우는 길이와 방향(방향은 hero-look-r1600 의 LIGHT). hold: 기본 빛의 몫. tall: 등불에서 한 칸 멀어질 때마다 길어지는 정도. short·long: 가장 짧고 긴 그림자. clear: 방향이 이만큼 뚜렷하면 제 길이. turn: 따라 도는 빠르기. every: 등불 목록을 다시 읽는 사이(초)
const RULE=Object.freeze({base:Object.freeze([.56*Math.SQRT1_2,-.84*Math.SQRT1_2]),hold:.2,tall:.34,short:.55,long:.95,clear:.32,turn:4.5,every:.12,cast:.60,max:.70,blade:1.5,y:.014,caps:16});
const fin=v=>typeof v==='number'&&Number.isFinite(v),clamp=(v,a,b)=>v<a?a:v>b?b:v,G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const stats={fits:0,reads:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const three=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.renderer&&r.scene&&r.T?r:null;};

// ---- 빛의 방향 ----
function lean(lights,x,y){const H=RULE.hold**2;let sx=RULE.base[0]*H,sy=RULE.base[1]*H,sum=H,far=Math.hypot(...RULE.base)*H;
 for(const l of lights||[]){if(!l||!fin(l.x)||!fin(l.y)||!(l.r>0)||!(l.k>0)||!fin(l.k))continue;const dx=x-l.x,dy=y-l.y,d=Math.hypot(dx,dy);if(!(d<l.r))continue;
  const w=(Math.min(l.k,3)*(1-d/l.r)**2)**2/* 제곱: 여러 등불이 섞여 사라지지 않고 가장 센 하나가 이끈다 */,s=Math.min(RULE.tall,RULE.long/(d||1));sx+=dx*s*w;sy+=dy*s*w;far+=d*s*w;sum+=w;}
 sx/=sum;sy/=sum;far/=sum;const n=Math.hypot(sx,sy);if(!(n>1e-6))return[0,0];
 // 방향이 뚜렷하면 제 길이를 다 주고, 등불 바로 밑이거나 양쪽이 비기면 발밑으로 모인다 → 지나갈 때 휙 뒤집히지 않는다
 const c=clamp(n/RULE.clear,0,1),long=Math.min(RULE.long,Math.max(far,RULE.short))*c*c*(3-2*c);return[sx/n*long,sy/n*long];}
function ease(a,b,dt){const u=dt>0?1-Math.exp(-RULE.turn*Math.min(dt,1)):0;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];}
let list=[],readAt=NaN,light=[...RULE.base],where=null,at=NaN,stage=false;
function aim(now){const p=G(()=>player,null),rm=G(()=>room,null);if(!p||!fin(p.x)||!fin(p.y))return;const dt=now-at;at=now;
 if(!(Math.abs(now-readAt)<RULE.every)||where!==rm){readAt=now;stats.reads++;{const q=G(()=>window.__STORYWORLD_BOSS_LIGHT_R3770__.inspect(),null);stage=q?.active===true&&q.mode!=='sleep';}const v=stage?null:G(()=>window.__STORYWORLD_LOCAL_LIGHT_R451__.lights(),null);list=Array.isArray(v)?v:[];}
 const goal=lean(list,p.x,p.y);light=where!==rm?goal:ease(light,goal,dt);where=rm;}

// ---- 환도의 토막 ----
const LIMBS=[['Shin_L','Sole_L',.055],['Shin_R','Sole_R',.055],['Thigh_L','Shin_L',.080],['Thigh_R','Shin_R',.080],['Pelvis','Spine_Chest',.150],['Spine_Chest','Head_Hood',.110],['Arm_L','Forearm_L',.055],['Arm_R','Forearm_R',.055]];
const SWORD='r1313-hwando-weapon',GROUP='r1305-hwando-3d-shared';
let rig=null;
function bones(g){if(rig&&rig.g===g&&rig.left-->0&&(rig.B[SWORD]||rig.left%10))return rig;const B={};let skin=null;const want=new Set([...LIMBS.flatMap(l=>[l[0],l[1]]),SWORD]);
 g.traverse(o=>{if(want.has(o.name)&&!B[o.name])B[o.name]=o;if(!skin&&o.isSkinnedMesh&&!o.material?.userData?.r1305Ink)skin=o;});return rig={g,B,skin,left:60};}
function caps(g,[lx,lz]){const {B}=bones(g),k=g.scale.y||1,X=g.position.x,Y=g.position.y,Z=g.position.z,out=[];
 const at=n=>{const e=B[n]?.matrixWorld?.elements;return e?[(e[12]-X)/k,(e[13]-Y)/k,(e[14]-Z)/k]:null;};
 const cast=(a,b,r,w,lim)=>{if(!a||!b)return;const ha=Math.max(0,a[1]),hb=Math.max(0,b[1]),ax=a[0]+lx*ha,az=a[2]+lz*ha;let bx=b[0]+lx*hb,bz=b[2]+lz*hb;if(lim){const d=Math.hypot(bx,bz);if(d>lim){bx*=lim/d;bz*=lim/d;}}out.push([ax,az,bx,bz,r,.035+.055*(ha+hb),w]);};
 for(const [a,b,r] of LIMBS)cast(at(a),at(b),r,1);
 const fore=[at('Forearm_L'),at('Forearm_R')],hilt=at(SWORD),pel=at('Pelvis');if(hilt)cast(fore[1],hilt,.045,1);
 if(hilt){const e=B[SWORD].matrixWorld.elements,t=G(()=>window.__STORYWORLD_HWANDO_MOTION_R1581__.kit.math.TIPWAY,null)||[0,1,0],d=[0,1,2].map(i=>e[i]*t[0]+e[4+i]*t[1]+e[8+i]*t[2]),n=Math.hypot(...d)||1;cast(hilt,hilt.map((v,i)=>v+d[i]/n),.040,.85,RULE.blade);}
 if(pel)/* 옷자락: 골반에서 무릎 높이까지 넓게 */cast(pel,[pel[0]*.5,pel[1]*.42,pel[2]*.5],.15,.9);
 return out.every(c=>c.every(fin))?out.slice(0,RULE.caps):[];}
let panel=null;
function build(T){const v=()=>Array.from({length:RULE.caps},()=>new T.Vector4());
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,defines:{CAPS:RULE.caps},uniforms:{uP:{value:v()},uQ:{value:v()},uN:{value:0},uA:{value:1},uBox:{value:new T.Vector4(0,0,1,1)},uCast:{value:RULE.cast},uMax:{value:RULE.max}},
  vertexShader:'uniform vec4 uBox;varying vec2 vP;void main(){vP=uBox.xy+position.xz*uBox.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(vP.x,0.,vP.y,1.);}',
  fragmentShader:`uniform vec4 uP[CAPS];uniform vec4 uQ[CAPS];uniform int uN;uniform float uA,uMax,uCast;varying vec2 vP;
void main(){float open=1.;for(int i=0;i<CAPS;i++){if(i>=uN)break;vec4 p=uP[i],q=uQ[i];vec2 d=p.zw-p.xy,w=vP-p.xy;float t=clamp(dot(w,d)/max(dot(d,d),1e-6),0.,1.),r=length(w-d*t)-q.x;open*=1.-(1.-smoothstep(-q.y,q.y,r))*q.z;}
 float a=min(uCast*(1.-open),uMax)*uA;if(a<.004)discard;gl_FragColor=vec4(.010,.007,.014,a);
#include <colorspace_fragment>
}`});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3));g.setIndex([0,2,1,0,3,2]);
 const s=new T.Mesh(g,m);s.name='r4051-floor-shade';s.frustumCulled=false;s.renderOrder=-12;s.userData.r1055Skip=s.userData.r451=true;s.layers.mask=1<<2;return s;}
function lay(r){let g=null;for(const o of r.scene.children)if(o.visible&&o.name===GROUP){g=o;break;}
 const lie=g?clamp(+G(()=>window.__STORYWORLD_HWANDO_MOTION_R1581__.lying().lie,0)||0,0,1):0,rows=g&&lie<.99?caps(g,light):[];if(!rows.length){if(panel)panel.visible=false;return;}
 panel||=build(r.T);if(panel.parent!==r.scene)r.scene.add(panel);const U=panel.material.uniforms;let x0=9,x1=-9,z0=9,z1=-9;
 rows.forEach(([ax,az,bx,bz,w,soft,a],i)=>{U.uP.value[i].set(ax,az,bx,bz);U.uQ.value[i].set(w,soft,a,0);const n=w+soft;x0=Math.min(x0,ax-n,bx-n);x1=Math.max(x1,ax+n,bx+n);z0=Math.min(z0,az-n,bz-n);z1=Math.max(z1,az+n,bz+n);});
 U.uN.value=rows.length;U.uBox.value.set((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2);const seen=rig.skin?.material?.opacity;U.uA.value=(fin(seen)?clamp(seen,0,1):1)*(1-lie);
 panel.scale.setScalar(g.scale.y||1);panel.position.set(g.position.x,g.position.y+RULE.y,g.position.z);panel.visible=true;panel.updateMatrixWorld(true);}
// 새 몸 영웅(R1600)은 제 그림자가 있다 → 빛 방향과 진하기만 넣는다(다음 장면부터 그 방향으로 눕는다)
const was=new WeakMap();function guide(){const s=G(()=>window.__STORYWORLD_HERO_R1600__.actor().look.shade,null);if(!s||!Array.isArray(s.light))return;s.light=light;const u=s.mesh?.material?.uniforms?.uMax;if(!was.has(s))was.set(s,[s.cast,u?.value]);const w=was.get(s);if(fin(w[0]))s.cast=on?RULE.cast:w[0];if(fin(w[1]))u.value=on?RULE.max:w[1];}
let drawn=NaN;
function step(r){const now=G(()=>time,NaN);if(now===drawn)return;drawn=now;stats.fits++;
 if(on)aim(now);else{light=[...RULE.base];where=null;}guide();if(on)lay(r);else if(panel)panel.visible=false;}
const MARK={};
function wrap(){try{const r=three(),gl=r?.renderer;if(!gl||gl.r4051===MARK||typeof gl.render!=='function')return;const base=gl.render;
 gl.render=function(scene,...a){if(scene===three()?.scene)try{step(three());}catch(e){fail(e);if(panel)panel.visible=false;}return base.call(this,scene,...a);};gl.r4051=MARK;}catch(e){fail(e);}}
wrap();setInterval(wrap,500);
function set(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}drawn=NaN;return on;}
window.__STORYWORLD_HERO_SHADOW_R4051__=Object.freeze({revision:REV,on:()=>on,set,pure:Object.freeze({RULE,lean,ease,caps}),inspect:()=>({revision:REV,on,light:[...light],lights:list.length,stage,stats:{...stats},lastError,GPUVerified:false})});
})();
