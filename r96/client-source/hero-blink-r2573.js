// R2573 먹 허물 — 영웅이 점멸(회피)하면 떠난 자리에 그 순간의 자세 그대로 먹 허물이 남아 간 쪽으로 붓털처럼 찢겨 나가고, 떠난 자리와 닿은 자리를 먹 획 하나가 잇는다.
//  · 허물은 새 그림이 아니라 그 영웅의 3D 몸과 무기를 그 장면에 한 번만 더 그린 것이다. 점멸 한 번에 한 번뿐이고, 그림판 셋을 돌려 쓴다.
//  · 전에는 옅은 2D 잔상과, 떠난 자리에 뒤늦게 솟던 불기둥(R108)뿐이어서 어디서 어디로 갔는지 읽히지 않았다. 허물이 서는 점멸에서만 그 둘을 뺀다.
//  · 바닥 그림자 다음, 몸들 앞에 그린다 → 몹·영웅·위험 표시를 가리지 않는다. 자리·판정·시간·입력은 읽기만 하고 카메라는 건드리지 않는다.
(()=>{'use strict';
if(window.__STORYWORLD_HERO_BLINK_R2573__)return;const Q=window.__STORYWORLD_HERO_SHADE_R1617__?.kit;if(!Q)return;
const REV='R2573-hero-blink-1',KEY='storyworld.r2573.blink',{min,max,hypot,random}=Math,{clamp,G,host,clock,weak,level,usable,actor,casting,KIN}=Q;
const POOL=3,GROW=1.9/* 판은 그림판보다 넓다: 늘어난 붓털이 잘리지 않게 */,SIZE=384,WEAK=256,LIFE=.42,TOP=.666,HUSK=-10.4,STROKE=-10.45,REST=1.2,FAR=.8/* 이만큼(m) 못 간 점멸은 허물을 남기지 않는다 */,NEAR=8/* 이보다 멀면 방이 바뀐 것 */,FOOT=.22,FRONT=.62/* 판을 카메라 쪽으로 세우는 거리: 앞으로 내민 발이 땅에 묻히지 않게 */;
// 풀밭의 초록이 비쳐도 올리브색으로 뜨지 않게, 먹에 영웅의 색을 조금 섞는다(R1618 칼바람과 같은 까닭)
const INK=Object.freeze({slayer:[.20,0,.115],hwando:[.060,.028,.066],ego:[.165,0,.075],lauren:[.095,.008,.155],neon:[.006,.050,.058],persona:[.175,.004,.055],seoha:[.034,.034,.135],michaela:[.155,.008,.105],hunter:[.155,.004,.055],gunner:[.024,.024,.145]});
const BAND='assets/r1618/ink-band.webp',STEPS=14,WIDE=1.2,WAIST=.78;
let on=G(()=>localStorage.getItem(KEY),null)!=='off',L=null,seen=null,was=null,jump=null,mark=null,alive=NaN;const stats={shown:0,warmed:0,ghosts:0,errors:0,ms:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);},ready=()=>on&&stats.errors<3;
const NOISE=`
#define LIFE ${LIFE}
#define GROW ${GROW}
float h1(float n){return fract(sin(n*91.345)*47453.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}`;
const PV='varying vec2 vP;void main(){vP=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// 획의 띠는 자리마다 폭이 다르다 → 폭을 함께 넘겨 나누어야 붓털이 토막마다 꺾이지 않는다
const SV='attribute float aW;varying vec3 vP;void main(){vP=vec3(uv.x,uv.y*aW,aW);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// 허물: 몸을 간 쪽(uDir)으로 결마다 다른 길이로 끌어 늘이고, 뒤쪽부터 결로 갈라지며 지운다
const HF=`uniform sampler2D tM;uniform vec3 uInk,uTint,uHot;uniform vec2 uDir;uniform float uLen,uAge,uA,uSeed,PX;varying vec2 vP;${NOISE}
float I(vec2 u){return step(.004,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));}vec4 S(vec2 u){return texture2D(tM,u)*I(u);}
void main(){vec2 p=(vP-.5)*GROW+.5,D=uDir,N=vec2(-D.y,D.x),c=p-vec2(.5,.46);float a0=dot(c,D),s0=dot(c,N),t=clamp(uAge/LIFE,0.,1.),go=1.-pow(1.-max(t,.05),5.);
 float br=.60*n2(vec2(s0*58.+uSeed,a0*1.6))+.40*n2(vec2(s0*150.+uSeed*2.,a0*2.6)),len=uLen*go*(.22+1.10*br);
 vec4 m=S(p);float body=smoothstep(.10,.50,m.a),pull=0.;
 /* 끌어온 자리 사이의 거리만큼 흐린 단계에서 읽는다 → 가는 칼날도 점선으로 끊기지 않고 이어진 붓털이 된다 */float lod=clamp(log2(max(len*PX/22.,1.))+.5,0.,4.);for(int i=1;i<23;i++){float k=(float(i)-.5)/22.;vec2 q=p-D*len*k;pull=max(pull,smoothstep(.10,.44,textureLod(tM,q,lod).a*I(q))*smoothstep(.05+.60*k,.17+.62*k,br));}
 float back=mix(-.36,.36,pow(t,.85)),keep=smoothstep(back-.04,back+.10,a0*(1.-.45*smoothstep(.2,.8,a0))+(br-.5)*.30);
 float e=.0055,ring=.25*(S(p+vec2(e,0.)).a+S(p-vec2(e,0.)).a+S(p+vec2(0.,e)).a+S(p-vec2(0.,e)).a),edge=body*smoothstep(.97,.60,ring)*smoothstep(.34,.60,n2(p*27.+uSeed));
 float wash=smoothstep(.56,.76,m.b+(n2(p*24.+uSeed)-.5)*.30)*body,flash=1.-smoothstep(.0,.20,t);
 vec3 ink=uInk*(.62+.45*m.b)+uTint*.12*wash;ink=mix(ink,mix(uTint,uHot,.05+.40*flash),clamp(edge*(.62+.38*flash)+m.g*.8*body,0.,1.));
 float thread=smoothstep(.70,.84,br)*(1.-body);ink=mix(ink,uTint*.90,thread*.80);
 float a=max(body,pull)*keep*(1.-smoothstep(.84,1.,t))*uA;
 if(a<.004)discard;gl_FragColor=vec4(dec(clamp(ink,0.,1.)),a);
#include <colorspace_fragment>
}`;
// 획: 게임에 있는 먹 띠 그림(R1618)을 허리 높이로 긋는다. 닿은 쪽이 머리(굵음), 떠난 쪽이 꼬리(가늚). 순식간에 그어지고 떠난 쪽부터 마른다
const SF=`uniform sampler2D tB;uniform vec3 uInk,uTint,uHot;uniform float uAge,uA,uOn;varying vec3 vP;${NOISE}
void main(){float u=clamp(vP.x,0.,1.),v=clamp(vP.y/max(vP.z,1e-4),0.,1.),t=clamp(uAge/LIFE,0.,1.),dry=clamp(t*2.7,0.,3.),r0=floor(dry);
 vec4 s;if(uOn>.5){float x=.012+.95*u,y=.02+.96*v;s=mix(texture2D(tB,vec2(x,(r0+y)*.25)),texture2D(tB,vec2(x,(min(r0+1.,3.)+y)*.25)),smoothstep(.15,.85,dry-r0));}
 else{float b=smoothstep(.30+.35*u,.55+.35*u,n2(vec2(v*26.,u*2.)));s=vec4(vec3(0.),b*smoothstep(0.,.12,v)*smoothstep(1.,.88,v)*(1.-u));}
 float e=smoothstep(.40,.92,s.r/max(s.a,.01))*(.55+.45*n2(vec2(v*70.,u*5.))),head=1.-smoothstep(.0,.5,u),front=1.-smoothstep(.0,.13,t);
 vec3 c=mix(uInk*.9+uTint*.06*n2(vec2(v*50.,u*3.)),mix(uTint*(.62+.30*head),uHot,.62*front),e);
 float drawn=smoothstep(front*1.05-.12,front*1.05+.02,1.-(1.-u)+.001),gone=smoothstep(-.04,.12,(1.-t)*1.22-u+.24*(n2(vec2(v*30.,2.))-.5));
 float a=s.a*gone*drawn*smoothstep(0.,.07,u-.05*n2(vec2(v*34.,7.)))*(1.-smoothstep(.82,1.,t))*uA;if(a<.004)discard;gl_FragColor=vec4(dec(clamp(c,0.,1.)),a);
#include <colorspace_fragment>
}`;
let band=null,askedAt=-1e9;function bandOf(T){if(band)return band;const im=G(()=>readyImage(BAND)?.image,null);if(!im){const n=performance.now();if(n-askedAt>1500){askedAt=n;G(()=>{Promise.resolve(ensureImages([BAND])).catch(()=>{});});}return null;}
 const t=new T.Texture(im);t.flipY=false;t.premultiplyAlpha=true;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return band=t;}
const V3=(T,a)=>new T.Vector3(...a);
function build(r,g,id){const T=r.T,K=KIN[id],low=weak(),N=low?WEAK:SIZE,src=[];g.traverse(o=>{if(usable(o)&&o.geometry?.attributes?.position?.count>60)src.push(o);});if(!src.length)return null;
 const bs=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,60),black=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);black.needsUpdate=true;bs.matrixWorldAutoUpdate=false;
 const list=src.map(o=>{const m=new T.ShaderMaterial({vertexShader:Q.VS,fragmentShader:Q.FS,side:T.DoubleSide,blending:T.NoBlending,uniforms:{tE:{value:o.material.emissiveMap||black},uK:{value:1},uE:{value:1}}});let c;if(o.isSkinnedMesh){c=new T.SkinnedMesh(o.geometry,m);const s=new T.Skeleton(o.skeleton.bones,o.skeleton.boneInverses);s.update=()=>{};s.computeBoneTexture();c.bindMode='detached';c.skeleton=s;c.bindMatrix.copy(o.bindMatrix);}else c=new T.Mesh(o.geometry,m);c.name=o.name;c.frustumCulled=false;c.matrixAutoUpdate=c.matrixWorldAutoUpdate=false;bs.add(c);return c;});
 const mesh=(name,geo,vs,fs,order,u)=>{const o=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,vertexShader:vs,fragmentShader:fs,uniforms:{uInk:{value:V3(T,INK[id])},uTint:{value:V3(T,K.tint)},uHot:{value:V3(T,K.hot)},uAge:{value:0},uA:{value:0},...u}}));o.name=name;o.frustumCulled=false;o.renderOrder=order;o.layers.mask=1<<Q.LAYER;o.visible=false;o.userData.r1055Skip=o.userData.r451=true;o.matrixAutoUpdate=false;return o;};
 const slots=Array.from({length:POOL},()=>{const rt=new T.WebGLRenderTarget(N,N,{depthBuffer:true,stencilBuffer:false,samples:low?0:min(4,r.renderer.capabilities?.maxSamples||0)});rt.texture.generateMipmaps=true;rt.texture.minFilter=T.LinearMipmapLinearFilter;rt.texture.magFilter=T.LinearFilter;rt.texture.colorSpace=T.NoColorSpace;
  const g=new T.BufferGeometry(),pos=new Float32Array((STEPS+1)*6),uv=new Float32Array((STEPS+1)*4),ix=[];for(let i=0;i<=STEPS;i++){uv.set([i/STEPS,0,i/STEPS,1],i*4);if(i<STEPS){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('aW',new T.BufferAttribute(new Float32Array((STEPS+1)*2).fill(1),1));g.setIndex(ix);
  return{rt,at:NaN,room:null,husk:mesh('r2573-husk',new T.PlaneGeometry(1,1),PV,HF,HUSK,{tM:{value:rt.texture},uDir:{value:new T.Vector2(1,0)},uLen:{value:.3},uSeed:{value:0},PX:{value:N}}),stroke:mesh('r2573-stroke',g,SV,SF,STROKE,{tB:{value:null},uOn:{value:0}})};});
 return{id,g,low,K,src,list,bs,cam,black,slots,q:new T.Quaternion(),v:new T.Vector3(),c:new T.Color()};}
const hide=s=>{s.at=NaN;s.husk.visible=s.stroke.visible=false;};
function free(S){for(const s of S.slots){for(const o of [s.husk,s.stroke]){o.removeFromParent();o.geometry.dispose();o.material.dispose();}s.rt.dispose();}S.black.dispose();for(const m of S.list){m.material.dispose();if(m.isSkinnedMesh)m.skeleton.dispose?.();}}
// 지금 자세를 그림판에 담는다. 화면과 같은 쪽에서, 영웅 발이 그림판의 FOOT 높이에 오게
function capture(S,s,r){const R=r.renderer,cam=r.camera,k=S.g.scale.y||1,box=S.K.box*k,o=S.g.position,c=S.cam;cam.updateMatrixWorld();cam.getWorldQuaternion(S.q);
 S.src.forEach((x,i)=>{const m=S.list[i];m.matrixWorld.copy(x.matrixWorld);m.visible=x.visible;if(m.isSkinnedMesh){x.skeleton.update();m.skeleton.boneMatrices.set(x.skeleton.boneMatrices);m.skeleton.boneTexture.needsUpdate=true;m.bindMatrixInverse.copy(x.matrixWorld).invert();}});
 c.left=-box/2;c.right=box/2;c.top=box*(1-FOOT);c.bottom=-box*FOOT;c.quaternion.copy(S.q);c.position.set(0,0,20).applyQuaternion(S.q).add(o);c.updateProjectionMatrix();c.updateMatrixWorld(true);
 const rt=R.getRenderTarget(),ca=R.getClearAlpha(),ac=R.autoClear;R.getClearColor(S.c);try{R.setRenderTarget(s.rt);R.setClearColor(0,0);R.autoClear=true;R.clear(true,true,false);R.render(S.bs,c);}finally{R.setRenderTarget(rt);R.setClearColor(S.c,ca);R.autoClear=ac;}return box;}
// 허물의 판: 화면에서는 담은 그대로, 깊이는 떠난 자리에 곧게 선 판. 화면 아래로 갈 때는 늘어난 붓털이 땅에 묻히지 않게 그만큼 앞에 세운다
function stand(S,s,r,box,from,to){const E=r.camera.matrixWorld.elements,k=S.g.scale.y||1,el=Math.asin(clamp(E[9],-1,1)),rn=hypot(E[0],E[2])||1,X=E[0]/rn,Z=E[2]/rn,fn=hypot(E[8],E[10])||1,fx=-E[8]/fn,fz=-E[10]/fn,h=s.husk,u=h.material.uniforms;
 const dx=to[0]-from[0],dy=to[1]-from[1],dz=to[2]-from[2],a=dx*E[0]+dy*E[1]+dz*E[2],b=dx*E[4]+dy*E[5]+dz*E[6],l=hypot(a,b)||1,len=min(l*.52,1.75);u.uDir.value.set(a/l,b/l);u.uLen.value=len/box;u.uSeed.value=random()*40;
 const H=box/Math.cos(el),d=-FRONT*k-max(0,-b/l)*len/Math.max(.2,Math.sin(el)),y=from[1]+(.5-FOOT)*H-d*Math.tan(el);h.matrix.set(X*box*GROW,0,fx,from[0]+fx*d,0,H*GROW,0,y,Z*box*GROW,0,fz,from[2]+fz*d,0,0,0,1);h.matrixWorldNeedsUpdate=true;
 // 획: 떠난 허리에서 닿은 허리까지. 폭은 화면과 나란히 벌리고(색 있는 날이 위), 붓이 한 번 휘어 지나간 듯 살짝 굽는다
 const p=s.stroke.geometry.attributes.position,aW=s.stroke.geometry.attributes.aW,A=.10,B=1-.16/max(.5,hypot(dx,dz));let nx=-b/l,ny=a/l;if(ny<0||ny===0&&nx<0){nx=-nx;ny=-ny;}const wx=E[0]*nx+E[4]*ny,wy=E[1]*nx+E[5]*ny,wz=E[2]*nx+E[6]*ny,W=WIDE*k*.5*min(1.12,.70+l*.12),bow=min(.26,l*.07);
 for(let i=0;i<=STEPS;i++){const t=i/STEPS/* 0 = 닿은 쪽 */,q=B+(A-B)*t,m=bow*4*t*(1-t),n=min(1,t/.30),w=W*(.42+.58*n*n*(3-2*n))/* 닿은 쪽 끝은 영웅 등 뒤로 뾰족하게 모인다 */,cx=from[0]+dx*q+wx*m,cy=from[1]+dy*q+WAIST*k+wy*m,cz=from[2]+dz*q+wz*m;p.setXYZ(i*2,cx-wx*w,max(.03,cy-wy*w),cz-wz*w);p.setXYZ(i*2+1,cx+wx*w,cy+wy*w,cz+wz*w);aW.setX(i*2,w);aW.setX(i*2+1,w);}p.needsUpdate=aW.needsUpdate=true;}
function leave(r,scene,A,from,to,now,where){if(!L||L.g!==A.g||L.id!==A.id||L.low!==weak()){if(L)free(L);L=build(r,A.g,A.id);if(!L)return;}const t0=performance.now();
 let s=L.slots.find(x=>!(x.at===x.at));s??=L.slots.reduce((a,b)=>a.at<=b.at?a:b);hide(s);const box=capture(L,s,r);stand(L,s,r,box,from,to);for(const o of [s.husk,s.stroke])if(o.parent!==scene)scene.add(o);s.at=now;s.room=where;Q.floors(r);stats.shown++;stats.ms+=performance.now()-t0;}
// 서 있는 동안 그림판과 셰이더를 미리 만들어, 첫 점멸에 멈칫하지 않게 한다(먹 형상 R1617 의 준비와 겹치지 않게 조금 뒤에)
function warm(r,A,now){if(!seen||seen.g!==A.g||seen.id!==A.id){seen={id:A.id,g:A.g,t:now};return;}if(now-seen.t<REST||L&&L.g===A.g&&L.id===A.id&&L.low===weak()||L?.slots.some(s=>s.at===s.at))return;if(L)free(L);L=build(r,A.g,A.id);if(!L)return;bandOf(r.T);
 const go=(s,c)=>{if(r.renderer.compileAsync)r.renderer.compileAsync(s,c).catch(()=>{});else r.renderer.compile(s,c);},s=new r.T.Scene(),{husk,stroke}=L.slots[0];s.add(husk,stroke);husk.visible=stroke.visible=true;go(L.bs,L.cam);go(s,r.camera);husk.visible=stroke.visible=false;s.remove(husk,stroke);stats.warmed++;}
// 막 점멸했는가: 아홉 영웅은 뼈대(R1600)의 Dash, 환도는 제 동작표(R1585)의 f
const dash=A=>{if(A.id==='hwando'){const a=G(()=>window.__STORYWORLD_HWANDO_ACTS_R1585__.inspect().act,null);return a&&a.name==='f'?{key:'h'+a.id,t:clock()-a.at}:null;}const s=G(()=>A.look.rig.state,null);return s&&s.kind==='skill'&&s.clip==='Dash'?{key:'r',t:s.t}:null;};
function step(scene){const r=host(),now=clock();if(!r||!ready()||!Number.isFinite(now))return;const where=G(()=>room,null),A=actor(),dead=!A||G(()=>player.hp<=0,false);if(L)for(const s of L.slots)if(s.at===s.at&&(dead||s.room!==where||now-s.at>=LIFE||now<s.at))hide(s);
 if(dead||!KIN[A.id]){was=jump=mark=null;seen=null;alive=NaN;return;}alive=now;const o=A.g.position,P=[o.x,o.y,o.z];
 if(was&&was.g===A.g&&was.room===where){const d=hypot(P[0]-was.P[0],P[2]-was.P[2]);if(d>=FAR&&d<=NEAR)jump={from:was.P,to:P,at:now};}else jump=null;was={g:A.g,room:where,P};
 const D=dash(A),fresh=D&&(!mark||mark.key!==D.key||D.t<mark.t-1e-3);mark=D;if(fresh)leave.want=now;if(leave.want===undefined||now-leave.want>.08||now<leave.want)leave.want=undefined;
 if(jump&&(now-jump.at>.08||now<jump.at))jump=null;if(jump&&leave.want!==undefined){const J=jump;jump=null;leave.want=undefined;leave(r,scene,A,J.from,J.to,now,where);}
 let live=0;if(L)for(const s of L.slots)if(s.at===s.at){live++;const t=(now-s.at)/LIFE,a=min(level(),TOP);for(const m of [s.husk,s.stroke]){m.material.uniforms.uAge.value=t*LIFE;m.material.uniforms.uA.value=a;m.visible=true;m.updateMatrixWorld(true);}const tx=bandOf(r.T);s.stroke.material.uniforms.tB.value=tx;s.stroke.material.uniforms.uOn.value=tx?1:0;Q.decor(scene,s.husk.position.set(s.husk.matrix.elements[12],0,s.husk.matrix.elements[14]));}
 if(!live&&!casting())warm(r,A,now);}
Q.each(scene=>{try{step(scene);}catch(e){fail(e);if(L)for(const s of L.slots)hide(s);}});
// 이번 점멸의 떠난 자리(x,y)를 허물이 맡는가: 뒤늦게 솟던 불기둥(R108)이 물어본다
const takes=(x,y)=>ready()&&clock()-alive<.35&&G(()=>{const A=actor(),d=hypot(player.x-x,player.y-y);return!!A&&!!KIN[A.id]&&d>=FAR&&d<=NEAR;},false);
// 엔진이 점멸 때 떠난 자리에 놓는 2D 달리기 그림(잔상). 이름표가 붙은 다른 잔상(서하의 시간, 슬레이어의 분신, 소환 영웅)은 그대로 그린다
const plain=e=>!Object.keys(e).some(k=>/^r\d+$/.test(k)&&e[k]);
if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e,...a){if(e&&e.type==='ghost'){if(e.husk2573===undefined)e.husk2573=G(()=>+player.dashAnim>.1&&plain(e)&&e.age<.12&&takes(e.x,e.y),false);if(e.husk2573&&ready()){stats.ghosts++;return;}}return base.call(this,e,...a);};}
window.__STORYWORLD_HERO_BLINK_R2573__={revision:REV,takes,set:v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on&&L)for(const s of L.slots)hide(s);return on;},inspect:()=>({revision:REV,on,id:L?.id||null,live:L?L.slots.filter(s=>s.at===s.at).length:0,...stats,lastError})};
})();
