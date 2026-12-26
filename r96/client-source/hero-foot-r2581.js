// R2581 땅을 치는 발 — 힘을 실어 내딛는 발, 급히 멈추는 발, 떠나며 땅을 미는 발, 점멸하고 닿는 발 밑에서 먹이 짧게 튄다. 몸이 무게 없이 바닥 위를 떠다니는 듯 보이던 것을 없앤다.
//  · 3D 영웅의 발볼 뼈가 실제로 간 길을 읽어, 밀고 가다 땅에 멈춘 순간에 그 발 밑에서 밀던 쪽으로 튀긴다. 달리는 걸음과 잔걸음에는 나오지 않는다.
//  · 그림은 붓 자국을 짧게 흘린 여덟 장(assets/r2581/foot-ink.webp, 그리는 법 tools/r2581). 바닥에 눕는 튐과 곧게 솟는 줄기를 판 하나에 모아 한 번에 그린다.
//  · 바닥 그림자 다음, 몸들 앞에 그린다 → 몹·영웅·위험 표시를 가리지 않는다. 자리·판정·시간·입력은 읽기만 하고 카메라는 건드리지 않는다.
(()=>{'use strict';
if(window.__STORYWORLD_HERO_FOOT_R2581__)return;const Q=window.__STORYWORLD_HERO_SHADE_R1617__?.kit;if(!Q)return;
const REV='R2581-hero-foot-1',KEY='storyworld.r2581.foot',SHEET='assets/r2581/foot-ink.webp',{min,max,abs,hypot,random}=Math,{clamp,G,host,clock,weak,level,actor,casting,KIN}=Q;
const POOL=8,LIFE=.34,TOP=.666,ORDER=-10.47,REST=.5,LIFT=.03/* 바닥에서 띄우는 높이(m) */,FOOT=.40/* 그림에서 발이 놓인 가로 자리 */,CROWN=.42,
 LEAST=.17/* 이보다 작은 걸음은 튀지 않는다: 닿기 앞 .1초에 발이 간 거리 + 들렸던 높이(m) */,WINDOW=.10,GAP=.14/* 같은 발이 다시 튀기까지 */,BEAT=.24/* 두 발이 잇달아 닿아도 한 동작에 한 번. 훨씬 센 걸음(두 배)만 끼어든다 */,RUN=2.2,STAND=1.5/* 몸이 가는 빠르기(m/s): 넘으면 달리는 중, 아래면 섰다 */,BRAKE=.25,PUSH=.45,JUMP=.8,FAR=8;
// 풀밭의 초록이 비쳐도 올리브색으로 뜨지 않게, 먹에 영웅의 색을 조금 섞는다(R2573·R2576 과 같은 까닭). heft 는 몸과 무기의 무게
const INK=Object.freeze({slayer:[.20,0,.115],hwando:[.105,.012,.100],ego:[.165,0,.075],lauren:[.095,.008,.155],neon:[.006,.050,.058],persona:[.175,.004,.055],seoha:[.034,.034,.135],michaela:[.155,.008,.105],hunter:[.155,.004,.055],gunner:[.024,.024,.145]}),HEFT=Object.freeze({slayer:1.18,persona:1.06,ego:1.04,michaela:.9,seoha:.9,neon:.92});
let on=G(()=>localStorage.getItem(KEY),null)!=='off',M=null,W=null,floored=null,sheet=null,askedAt=-1e9;const live=[],log=[],stats={shown:0,errors:0,warmed:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);},ready=()=>on&&stats.errors<3;
const VS='attribute vec2 aU;attribute vec4 aP;varying vec2 vU;varying vec4 vP;void main(){vU=aU;vP=aP;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`uniform sampler2D tS;uniform vec3 uInk,uTint,uHot;uniform float uA;varying vec2 vU;varying vec4 vP;/* vP = 때 0..1, 짙기, 줄의 위 끝, 줄의 높이 */
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
vec3 at(float f){return texture2D(tS,vec2((f+clamp(vU.x,.004,.996))*.125,vP.z+vP.w*clamp(vU.y,.004,.996))).rgb;}
void main(){float f=clamp(vP.x*8.-.35,0.,7.),k=floor(f);vec3 s=mix(at(k),at(min(k+1.,7.)),smoothstep(.35,1.,f-k));float a=smoothstep(.04,.80,s.r)*uA*vP.y*(1.-smoothstep(.86,1.,vP.x));if(a<.004)discard;
 float e=clamp(s.g/max(s.r,.05),0.,1.),w=s.b,first=1.-smoothstep(.0,.30,vP.x);vec3 c=mix(uInk*.62,uInk*.55+mix(vec3(.46,.44,.45),uTint,.30)*.50,w*.50);c=mix(c,mix(uTint*.86,uHot,.55*first),smoothstep(.25,.85,e)*(.42+.40*first));gl_FragColor=vec4(dec(clamp(c,0.,1.)),a);
#include <colorspace_fragment>
}`;
function sheetOf(r){if(sheet)return sheet;const im=G(()=>readyImage(SHEET)?.image,null);if(!im){const n=performance.now();if(n-askedAt>1500){askedAt=n;G(()=>{Promise.resolve(ensureImages([SHEET])).catch(()=>{});});}return null;}
 const T=r.T,t=new T.Texture(im);t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;sheet=t;G(()=>r.renderer.initTexture(t));return t;}
function build(r){const T=r.T,n=POOL*2,g=new T.BufferGeometry(),ix=[],add=(k,s)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(n*4*s),s));add('position',3);add('aU',2);add('aP',4);for(let i=0;i<n;i++){const a=i*4;ix.push(a,a+1,a+2,a,a+2,a+3);}g.setIndex(ix);g.setDrawRange(0,0);
 const V=()=>({value:new T.Vector3()}),m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,vertexShader:VS,fragmentShader:FS,uniforms:{tS:{value:null},uInk:V(),uTint:V(),uHot:V(),uA:{value:0}}}));m.name='r2581-foot-ink';m.frustumCulled=false;m.renderOrder=ORDER;m.layers.mask=1<<Q.LAYER;m.visible=false;m.userData.r1055Skip=m.userData.r451=true;m.matrixAutoUpdate=false;return m;}
// 서 있는 동안 그림과 셰이더를 미리 올려 첫 걸음에 멈칫하지 않게 한다
function warm(r,scene){if(M)return;if(!sheetOf(r))return;M=build(r);M.material.uniforms.tS.value=sheet;scene.add(M);const s=new r.T.Scene(),c=M.clone();c.visible=true;s.add(c);if(r.renderer.compileAsync)r.renderer.compileAsync(s,r.camera).catch(()=>{});else r.renderer.compile(s,r.camera);stats.warmed++;}
function puff(why,now,x,y,z,dx,dz,s,id){const l=hypot(dx,dz)||1,p={why,at:now,x,y,z,dx:dx/l,dz:dz/l,s:+s.toFixed(3),size:(.92+.80*clamp((s-LEAST)/.5,0,1))*(HEFT[id]||1),flip:random()<.5?-1:1,row:stats.shown%2};if(live.length>=(weak()?POOL/2:POOL))live.shift();live.push(p);stats.shown++;log.push({why,at:now,x:+x.toFixed(3),z:+z.toFixed(3),dx:+p.dx.toFixed(3),dz:+p.dz.toFixed(3),s:p.s});if(log.length>64)log.shift();}
// 발 하나의 길: h 는 최근 자리들 [때,x,y,z]
const foot=o=>({o,h:[],air:false,base:null,pk:0,last:-9,x:0,y:0,z:0,v:0}),where=(h,t)=>{for(let i=h.length-1;i>0;i--)if(h[i-1][0]<=t){const a=h[i-1],b=h[i],k=clamp((t-a[0])/max(1e-6,b[0]-a[0]),0,1);return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,a[3]+(b[3]-a[3])*k];}return h[0].slice(1);};
const KEEP=.32;function track(f,now,dt){const e=f.o.matrixWorld.elements,x=e[12],y=e[13],z=e[14],q=f.h[f.h.length-1];f.v=q&&dt>0?hypot(x-q[1],z-q[3])/dt:0;f.h.push([now,x,y,z]);while(f.h.length>2&&f.h[1][0]<now-KEEP)f.h.shift();f.x=x;f.y=y;f.z=z;f.base=f.base===null?y:min(y,f.base+.04*dt);f.pk=max(f.v,f.pk*Math.exp(-dt*14));
 const up=y-f.base;if(up>.045||f.v>max(1.1,.30*f.pk)){f.air=true;return null;}if(!f.air)return null;f.air=false;/* 땅에 멈췄다 */const a=where(f.h,now-dt-WINDOW);let top=y;for(const s of f.h)if(s[0]>=now-dt-.17)top=max(top,s[2]);return{dx:x-a[0],dz:z-a[2],D:hypot(x-a[0],z-a[2]),H:top-y};}
// 공격이나 기술을 하는 중인가. 아홉 영웅은 뼈대(R1600), 환도는 제 동작표(R1585)와 누름 표(R1552)
const busy=(A,now)=>{const k=G(()=>A.look.rig.state.kind,null);if(k==='attack'||k==='skill')return true;if(G(()=>window.__STORYWORLD_HWANDO_ACTS_R1585__.inspect().act,null)&&A.id==='hwando')return true;const w=G(()=>window.__STORYWORLD_HIT_SYNC_R1552__.swing(),null);return!!w&&A.id==='hwando'&&now-w.at<.55;};
const NAMES=/^(Toe|Sole)_([LR])$/;function watch(A,room,now){const F=[];A.g.traverse(o=>{if(o.isBone&&NAMES.test(o.name)&&!F.some(f=>f.o.name.slice(-1)===o.name.slice(-1)))F.push(foot(o));});return{g:A.g,id:A.id,room,since:now,F,P:[],run:false,ran:-9,stood:now,brake:null,pushed:-9,beat:-9,might:0};}
function read(A,now,room){if(!W||W.g!==A.g||W.id!==A.id||W.room!==room)W=watch(A,room,now);if(W.F.length<2)return;const o=A.g.position,q=W.P[W.P.length-1],dt=q?now-q[0]:0;if(q&&dt<=0){if(dt<0)W=null;return;}
 const d=q?hypot(o.x-q[1],o.z-q[2]):0;if(q&&d>=JUMP&&d/dt>12){const ux=o.x-q[1],uz=o.z-q[2];for(const f of W.F){Object.assign(f,foot(f.o));track(f,now,0);}W.P=[[now,o.x,o.z]];W.run=false;W.brake=null;if(d<=FAR){const f=W.F.reduce((a,b)=>a.x*ux+a.z*uz>=b.x*ux+b.z*uz?a:b);f.last=W.pushed=W.beat=now;W.might=.34;puff('land',now,f.x,o.y,f.z,ux,uz,.34/* 닿은 자리에는 점멸 그림(R2401)도 있어 작게 */,A.id);}return;}
 W.P.push([now,o.x,o.z]);while(W.P.length>2&&W.P[1][0]<=now-.05)W.P.shift();const p=W.P[0],t=max(1e-6,now-p[0]),vx=(o.x-p[1])/t,vz=(o.z-p[2])/t,v=hypot(vx,vz),L=W.F.map(f=>track(f,now,dt));
 if(!W.run&&v>RUN){W.run=true;if(now-W.stood>.10&&now-W.pushed>PUSH&&now-W.since>.2){W.pushed=now;const f=W.F.reduce((a,b)=>a.x*vx+a.z*vz<=b.x*vx+b.z*vz?a:b);f.last=now;puff('push',now,f.x,o.y,f.z,-vx,-vz,.30,A.id);}W.ran=now;W.brake=null;}
 else if(W.run&&v<STAND){W.run=false;W.stood=now;if(now-W.ran>.12)W.brake={at:now,x:W.vx,z:W.vz};}
 if(W.run){W.vx=vx;W.vz=vz;}if(W.brake&&now-W.brake.at>BRAKE)W.brake=null;
 if(W.run)return;L.forEach((l,i)=>{if(!l)return;const f=W.F[i],B=W.brake,s=l.D+l.H;if(now-f.last<GAP||s<LEAST||!B&&!busy(A,now)||!B&&now-W.beat<BEAT&&s<W.might*2)return;f.last=W.beat=now;W.might=s;let dx=l.dx,dz=l.dz;if(B){W.brake=null;dx=B.x;dz=B.z;}else if(l.D<.06){const e=A.g.matrixWorld.elements;dx=e[8];dz=e[10];}puff(B?'brake':'step',now,f.x,o.y,f.z,dx,dz,B?max(.36,min(s,.62)):s,A.id);});}
const put=(P,U,A,n,c,uv,a)=>{for(let i=0;i<4;i++){P.setXYZ(n*4+i,c[i][0],c[i][1],c[i][2]);U.setXY(n*4+i,uv[i][0],uv[i][1]);A.setXYZW(n*4+i,a[0],a[1],a[2],a[3]);}},UV=[[0,0],[1,0],[1,1],[0,1]];
function draw(r,scene,id,now){const g=M.geometry,P=g.attributes.position,U=g.attributes.aU,A=g.attributes.aP,E=r.camera.matrixWorld.elements,rn=hypot(E[0],E[2])||1,X=E[0]/rn,Z=E[2]/rn,tall=1/max(.5,Math.sqrt(1-E[9]*E[9])),low=weak(),K=KIN[id],u=M.material.uniforms;let n=0;
 for(const p of live){const t=clamp((now-p.at)/LIFE,0,1),k=.84+.16*clamp((p.s-LEAST)/.3,0,1),S=p.size*(.92+.12*t),nx=-p.dz*p.flip,nz=p.dx*p.flip,y=p.y+LIFT;put(P,U,A,n++,UV.map(q=>[p.x+p.dx*(q[0]-FOOT)*S+nx*(q[1]-.5)*S,y,p.z+p.dz*(q[0]-FOOT)*S+nz*(q[1]-.5)*S]),UV,[t,k,.3*p.row,.3]);
  if(!low){const c=p.dx*X+p.dz*Z,w=S*.66*(c<0?-1:1)*(.62+.38*abs(c)),h=S*.66*(2/3)*tall;put(P,U,A,n++,UV.map(q=>[p.x+X*(q[0]-CROWN)*w,p.y+.006+h*(1-q[1]),p.z+Z*(q[0]-CROWN)*w]),UV,[t,k,.6+.2*(1-p.row),.2]);}}
 P.needsUpdate=U.needsUpdate=A.needsUpdate=true;g.setDrawRange(0,n*6);u.uInk.value.fromArray(INK[id]);u.uTint.value.fromArray(K.tint);u.uHot.value.fromArray(K.hot);u.uA.value=min(level(),TOP);if(M.parent!==scene)scene.add(M);M.visible=true;M.updateMatrixWorld(true);}
const clear=()=>{live.length=0;if(M)M.visible=false;},NOWHERE={x:-1e9,z:0}/* 바닥 무늬만 앞으로 옮기고 화분·나무는 그대로 둔다 */;
function step(scene){const r=host(),now=clock();if(!r||!Number.isFinite(now))return;if(!ready()){clear();return;}const where_=G(()=>room,null),A=actor();if(!A||!KIN[A.id]||G(()=>player.hp<=0,false)){W=null;clear();return;}
 if(W&&W.room!==where_)clear();read(A,now,where_);for(let i=live.length-1;i>=0;i--)if(now-live[i].at>=LIFE||now<live[i].at)live.splice(i,1);
 if(!live.length||!M){if(M)M.visible=false;if(!M&&W&&now-W.since>REST&&!casting())warm(r,scene);return;}if(floored!==where_){floored=where_;Q.floors(r);}Q.decor(scene,NOWHERE);draw(r,scene,A.id,now);}
Q.each(scene=>{try{step(scene);}catch(e){fail(e);clear();}});
window.__STORYWORLD_HERO_FOOT_R2581__={revision:REV,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on)clear();return on;},inspect:()=>({revision:REV,on,live:live.length,ages:live.map(p=>clock()-p.at),log:log.slice(),...stats,lastError})};
})();
