// R2583 헌터 둘레에 지는 꽃잎 — 끝이 탄 붉은 꽃잎이 뒤집히며 떨어져 땅에서 스러진다. R101 이 그리던 납작한 반투명 타원을 대신한다.
//  · 3D 영웅이면 꽃잎도 장면 안의 물건이다: 몸 뒤로 지는 것은 몸에 가려지고, 앞으로 지는 것은 얼굴과 가슴을 비켜 진다. 판 하나에 모아 한 번에 그린다. 2D 영웅이면 몸을 그리기 앞뒤로 나눠 그린다.
//  · 놓인 자리에 묶여 있어 달리거나 점멸하면 뒤에 남는다. 그림 16장 × 2가지(assets/r2583/ember-petal.webp, 만드는 법 tools/r2583/petal.py). 그림이 오기 전에는 그리지 않는다.
//  · 성장 단계·설정(오라 끄기·간단한 이펙트)은 R101 과 같다. R102 고유색 표의 헌터 모양 이름만 바꿔 R101 이 타원을 그리지 않게 한다. 판정·시간·입력은 읽기만 한다.
(()=>{'use strict';
if(window.__STORYWORLD_HERO_PETAL_R2583__)return;const FX=window.__STORYWORLD_HERO_FX_R102__,HERO='hunter',Q=window.__STORYWORLD_HERO_SHADE_R1617__?.kit;if(!FX?.PALETTE?.[HERO]||!Q||typeof drawHero!=='function')return;
const REV='R2583-hero-petal-1',KEY='storyworld.r2583.petal',SHEET='assets/r2583/ember-petal.webp',CELL=48,FRAMES=16,TALL=1.86/* 영웅의 키(m) */,SIZE=.23/* 한 칸의 폭(m). 꽃잎은 손바닥만 하다 */,SPIN=13,FALL=.74/* m/초 */,FAR=14/* 이보다 멀면 다른 방 */,REST=.35,RISE=.16,FLOOR=.10,ORDER=2,POOL=6;
const {min,max,abs,sin,cos,random,floor,hypot,SQRT1_2}=Math,TAU=Math.PI*2,{clamp,G,host,clock,weak,actor}=Q;
if(G(()=>localStorage.getItem(KEY),null)==='off')return;/* 끄면 예전 타원 그대로 */
window.__STORYWORLD_HERO_FX_R102__=Object.freeze({...FX,PALETTE:Object.freeze({...FX.PALETTE,[HERO]:Object.freeze({...FX.PALETTE[HERO],form:'ember'})})});
const A=[];let who=null,where=null,at=NaN,lastError=null;const stats={shown:0,errors:0},fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);clear();};
const TIER=[0,0,.4,.55,.7,.8,.9,1],CUT=[9,9,3,2,2,1,1,0],R101=()=>window.__STORYWORLD_POLISH_R101__,full=p=>p.ego>0||p.samong>0,tier=p=>clamp(Math.round(+window.__STORYWORLD_HERO_FX_R102__.tier(p)||0),0,7);
// 얼마나 또렷한가(0 이면 없음)
function depthOf(p){if(stats.errors>=3||!p||p.hero!==HERO||!(p.hp>0)||p.visible===false||p.disabled===true||!Number.isFinite(p.x+p.y)||!G(()=>started&&!!room,false)||R101()?.prefs?.().aura===false)return 0;return full(p)?1:TIER[tier(p)];}
const picture=()=>{const im=G(()=>readyImage(SHEET)?.image,null);if(!im)G(()=>addImage(SHEET,'R2583 ember petal'));return im||null;};
// 한 장은 { x,z 놓인 자리, right 화면 오른쪽으로(m), near 보는 쪽으로(m), y 높이(m) }
function step(p){const now=clock(),r=G(()=>room,null);if(who!==p||where!==r){who=p;where=r;A.length=0;at=now;}const dt=clamp(now-at,0,.1);at=now;
 for(let i=A.length-1;i>=0;i--){const q=A[i];q.life+=dt;if(q.y>0)q.y=max(0,q.y-FALL*q.v*dt);else q.rest+=dt;if(q.rest>=REST||abs(q.x-p.x)+abs(q.z-p.y)>FAR)A.splice(i,1);}
 const most=weak()?3:clamp(POOL-(full(p)?0:CUT[tier(p)]),3,POOL),heat=clamp(+R101()?.heat?.()||0,0,1.3);
 if(A.length<most&&random()<dt*(.9+2.2*heat)*most/5){const front=random()<.5,side=random()<.5?-1:1;stats.shown++;
  A.push({x:p.x,z:p.y,front,right:side*(front?.52+.52*random():.20+.82*random()),near:front?.28+.30*random():-.34-.40*random(),y:1.60+.65*random(),v:.85+.3*random(),ph:random()*TAU,rot:(random()-.5)*.9,row:random()<.5?0:1,cell:random()*FRAMES,life:0,rest:0});}}
const wide=q=>q.front?.85:1;/* 앞으로 지는 꽃잎은 조금 작게: 붉은 활과 겹칠 때 활의 일부로 읽히지 않게(심사 권고) */
const look=(q,deep)=>{const t=q.life-q.rest,s=q.ph+t*2.6;return{i:floor(q.cell+t*SPIN*q.v)%FRAMES,right:q.right+.13*sin(s),turn:q.rot+.35*sin(s+1.2),a:.95*min(1,q.life/RISE)*(1-q.rest/REST)*(.7+.3*deep)};};
// ── 3D 영웅 ──
const VS='attribute vec2 aU;attribute float aA;varying vec2 vU;varying float vA;void main(){vU=aU;vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`uniform sampler2D tS;varying vec2 vU;varying float vA;
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
void main(){vec4 s=texture2D(tS,vU);float a=s.a*vA;if(a<.01)discard;gl_FragColor=vec4(dec(s.rgb/max(s.a,.01)),a);
#include <colorspace_fragment>
}`;
let M=null;function build(r,im){const T=r.T,g=new T.BufferGeometry(),ix=[],add=(k,s)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(POOL*4*s),s).setUsage(35048));add('position',3);add('aU',2);add('aA',1);for(let i=0;i<POOL;i++){const a=i*4;ix.push(a,a+1,a+2,a,a+2,a+3);}g.setIndex(ix);g.setDrawRange(0,0);
 const t=new T.Texture(im);t.flipY=false;t.premultiplyAlpha=true;t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,vertexShader:VS,fragmentShader:FS,uniforms:{tS:{value:t}}}));m.name='r2583-ember-petal';m.frustumCulled=false;m.renderOrder=ORDER;m.layers.mask=1<<Q.LAYER;m.visible=false;m.userData.r1055Skip=m.userData.r451=true;m.matrixAutoUpdate=false;return m;}
const CORNER=[[-1,1,0,0],[1,1,1,0],[1,-1,1,1],[-1,-1,0,1]],E=.5/CELL;
function draw(r,scene,deep,ground){const g=M.geometry,P=g.attributes.position,U=g.attributes.aU,O=g.attributes.aA,e=r.camera.matrixWorld.elements,l=hypot(e[8],e[10])||1,nx=e[8]/l,nz=e[10]/l;let n=0;
 for(const q of A){const k=look(q,deep),h=SIZE*wide(q)/2,c=cos(k.turn)*h,s=sin(k.turn)*h,x=q.x+e[0]*k.right+nx*q.near,y=ground+max(FLOOR,q.y),z=q.z+e[2]*k.right+nz*q.near;
  CORNER.forEach((v,i)=>{const a=v[0]*c-v[1]*s,b=v[0]*s+v[1]*c;P.setXYZ(n*4+i,x+e[0]*a+e[4]*b,y+e[1]*a+e[5]*b,z+e[2]*a+e[6]*b);U.setXY(n*4+i,(k.i+(v[2]?1-E:E))/FRAMES,(q.row+(v[3]?1-E:E))/2);O.setX(n*4+i,k.a);});n++;}
 P.needsUpdate=U.needsUpdate=O.needsUpdate=true;g.setDrawRange(0,n*6);if(M.parent!==scene)scene.add(M);M.visible=n>0;M.updateMatrixWorld(true);}
function clear(){A.length=0;if(M)M.visible=false;}
const solid=()=>{const a=actor();return a&&a.id===HERO?a:null;};
Q.each(scene=>{try{const r=host(),a=solid(),p=G(()=>player,null),deep=a&&r?depthOf(p):0,im=deep>0?picture():null;if(!im){if(M)M.visible=false;if(a)A.length=0;return;}if(!M)M=build(r,im);step(p);draw(r,scene,deep,a.g.position.y);}catch(e){fail(e);}});
// ── 2D 영웅 ── 몸을 덮는 막이 아니라 작은 물건이므로 '몸 위 겹침' 옅게 하기(R1369)를 받지 않는다
const OWNER=Object.freeze({id:'r2583:petal',kind:'projectile',groundAligned:false,r2583:true});
function paint(img,front,deep){if(!A.some(q=>q.front===front))return;const H=actorHeight(),m=H/TALL,S=SIZE*m,go=()=>{for(const q of A){if(q.front!==front)continue;const k=look(q,deep),d=q.near*SQRT1_2,g=project(q.x+d,q.z+d);ctx.save();ctx.translate(g.x+k.right*m,g.y-max(FLOOR,q.y)*m);ctx.rotate(-k.turn);ctx.globalCompositeOperation='source-over';ctx.globalAlpha*=k.a;ctx.drawImage(img,k.i*CELL,q.row*CELL,CELL,CELL,-S*wide(q)/2,-S*wide(q)/2,S*wide(q),S*wide(q));ctx.restore();}};
 if(typeof ctx.scope==='function')ctx.scope(OWNER,go);else go();}
// 한 장면에 영웅 그리기가 여러 번 불리면(분신) 첫 번째만 진짜 영웅이다(R1202 와 같은 까닭). 같은 장면이면 쌓인 그리기 명령이 앞서 다 그린 뒤보다 줄지 않는다
const count=()=>Array.isArray(ctx.commands)?ctx.commands.length:-1;let seenT=NaN,seenC=null,from=0,till=0;const again=()=>time===seenT&&ctx.commands===seenC&&till>from&&count()>=till;
const base=drawHero;drawHero=function(...a){let img=null,deep=0,one=false;try{if(typeof player!=='undefined'&&player?.hero===HERO&&!solid()&&!again()){one=true;seenT=time;seenC=ctx.commands;from=count();deep=depthOf(player);img=deep>0?picture():null;if(img){step(player);paint(img,false,deep);}else A.length=0;}}catch(e){img=null;fail(e);}
 const r=base.apply(this,a);if(img)try{paint(img,true,deep);}catch(e){fail(e);}if(one)till=count();return r;};
window.__STORYWORLD_HERO_PETAL_R2583__=Object.freeze({revision:REV,inspect:()=>({revision:REV,live:A.length,solid:!!M?.visible,...stats,lastError,presentationOnly:true})});
})();
