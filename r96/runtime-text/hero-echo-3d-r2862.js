// R2862 — 영웅의 분신(환도 수묵 분신 R945, 근접 영웅의 실검무 분신 R767, 윤서하의 평행세계 분신 R564, 달리기·점멸 잔상)을 2D 그림 대신 지금 조종하는 3D 몸으로 세운다.
//  · 사용자 2026-12-26 02:09Z "소환몹도 3d화해주고 모든 소환하는것들도 3d로 나오게해줘".
//  · 그리기는 그대로 부르고, 화면에 넘기기 직전에 분신의 2D 몸 그림만 빼서 그 자리·진하기로 3D 몸을 세운다. 분신의 수·자리·피해·소리·바닥 먹·물보라는 읽기만 한다.
//  · 몸은 새로 받지 않는다. 조종 영웅의 도형과 그림을 같이 쓰고 뼈대 값만 베껴 온다. 삼각형은 배치 영웅(R2740)의 가벼운 목록을 쓴다.
//  · 수묵 분신: 먹 세 단계로 칠한 몸 + 먹선. 저마다 맡은 적을 보고, 벨 때는 조종 영웅이 마지막으로 벤 동작을 제 때에 되풀이한다.
//  · 잔상·실검무 분신: 떠난 순간의 자세로 굳은 옅은 몸.
//  · 3D 영웅을 껐거나 아직 안 왔으면 예전 2D 그대로. 끄기: localStorage storyworld.r2862.echo3d='off'. 점검: window.__STORYWORLD_HERO_ECHO3D_R2862__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_ECHO3D_R2862__)return;
const REV='R2862-hero-echo3d-1',KEY='storyworld.r2862.echo3d',LAYER=2,INKS=10,TRAILS=6,FULL=.86,SHIFT=.07,{min,max,abs,hypot,atan2,sin,cos,PI}=Math;
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},clamp=(v,a,b)=>v<a?a:v>b?b:v,fin=Number.isFinite,smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);},wrap=a=>atan2(sin(a),cos(a));
const stats={frames:0,ink:0,trail:0,removed:0,builds:0,strikes:0,errors:0,ms:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,400);};
let on=G(()=>localStorage.getItem(KEY),null)!=='off';
const ALLY=()=>window.__STORYWORLD_ALLY_HERO3D_R2740__,SHADE=()=>window.__STORYWORLD_HERO_SHADE_R1617__,INK=()=>window.__STORYWORLD_HWANDO_INK_R945__,clock=()=>{const t=G(()=>time,NaN);return fin(t)?t:0;};

// ── 화면에 넘길 목록에서 분신 고르기 ──
const isBody=c=>!!c&&c.kind==='image'&&!!c.owner&&c.owner.groundAligned!==true&&!!ALLY()?.pure.isBody(c);
// 2D 수묵 분신은 두 겹이다: 비켜 그린 짙은 먹 그림자(+SHIFT)와 몸. 그림자 겹은 분신으로 세지 않는다
function add(L,c){const o=c.owner,a=fin(c.style?.globalAlpha)?c.style.globalAlpha:1,e=L.find(q=>abs(q.x-o.x)<.004&&abs(q.y-o.y)<.004);if(e){e.a=max(e.a,a);return;}if(fin(o.x)&&fin(o.y))L.push({x:o.x,y:o.y,h:+o.renderHeight||0,a});}
function pick(list,o){const ink=[],trail=[],keys=new Set();let w=0;for(let i=0;i<list.length;i++){const c=list[i];let hit=false;
  if(c&&c.kind==='image'){if(o.ink&&c.summonerEcho&&c.inkContact)hit=true;/* 벨 때 적 곁에 덧붙던 2D 환도 */else if(o.trail&&c.r2862){add(trail,{owner:c.r2862,style:c.r2862.a!=null?{globalAlpha:c.r2862.a}:c.style});hit=true;}
   else if(c.owner&&(o.ink&&c.owner.r945Clone||o.trail&&c.owner.r767Clone)&&isBody(c)){add(c.owner.r945Clone?ink:trail,c);hit=true;}}
  if(hit){if(c.key!=null)keys.add(String(c.key));stats.removed++;}else list[w++]=c;}
 list.length=w;if(keys.size){w=0;for(const c of list)if(!(c?.owner?.r350&&c.key!=null&&/^r\d+:(ghost|over):/.test(c.key)&&keys.has(String(c.key).replace(/^r\d+:(ghost|over):/,''))))list[w++]=c;list.length=w;}
 return {ink:ink.filter(e=>!ink.some(q=>q!==e&&q.a>=e.a&&abs(e.x-SHIFT-q.x)<.004&&abs(e.y-SHIFT-q.y)<.004)).slice(-INKS),trail:trail.slice(-TRAILS)};}
// 엔진 잔상(ghost)은 이펙트로 그려져 누구 것인지 안 남는다 → 조종 영웅의 그림일 때만 표지를 단다
const mine=a=>G(()=>{if(String(a).split(/[\/_.-]/).includes(player.hero))return true;/* 방향 그림 묶음(hero_direction334/<영웅>/)으로 바뀐 것 */for(const k of Object.values(heroArt[player.hero]))if(k===a||k&&typeof k==='object'&&Object.values(k).includes(a))return true;return false;},false);
if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e,...a){const L=on&&e&&e.type==='ghost'?G(()=>ctx.commands,null):null;if(!Array.isArray(L)||!mine(e.asset))return base.call(this,e,...a);const s=L.length,r=base.call(this,e,...a);for(let i=s;i<L.length;i++)if(L[i]?.kind==='image')L[i].r2862={x:e.x,y:e.y,renderHeight:0,a:e.r564&&e.life>.5?.46*min(1,(1-e.age/e.life)/.3):null/* 서하의 평행세계 분신은 스치는 잔상이 아니라 곁에서 함께 쏘는 몸이다 → 끝날 때만 옅어진다 */};return r;};}

// ── 벤 동작 기록 ── 조종 영웅이 마지막으로 벤 자세들을 시간과 함께 담아 둔다
const LEN=.42;function reel(){let rec=null,done=null;return{start(t){rec={t,L:[]};},live:()=>!!rec,push(t,f){if(!rec)return;const u=t-rec.t;if(u<0){rec=null;return;}if(u>LEN){if(rec.L.length>=4&&rec.L[rec.L.length-1].u>=.2)done=rec.L;rec=null;return;}rec.L.push({u,v:f()});},
 at(u){if(!done||u<0||u>done[done.length-1].u+.06)return null;let v=done[0].v;for(const q of done){if(q.u>u+1e-6)break;v=q.v;}return v;},clear(){rec=done=null;}};}

// ── 몸 ──
const VS=`#include <common>
#include <skinning_pars_vertex>
uniform float uW;uniform mat3 uUv;uniform mat4 uHome;varying vec3 vN,vB;varying vec2 vU;
void main(){vU=(uUv*vec3(uv,1.)).xy;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 W=modelMatrix*vec4(transformed,1.);vN=normalize(transformedNormal);vB=(uHome*W).xyz;
vec4 mvPosition=viewMatrix*W;mvPosition.xyz+=vN*uW;gl_Position=projectionMatrix*mvPosition;}`;
const LIB=`uniform sampler2D tM,tE;uniform vec3 uTint,uHot,uInk;uniform float uA,uGrow,uShell;varying vec3 vN,vB;varying vec2 vU;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
`;
// 수묵: 짙은 먹·중간 먹·옅은 먹 세 단계. 경계는 번지고, 밝은 쪽 둘레에만 마른 붓이 지나간 흰 줄. 발치는 먹물에 잠긴다. 나타날 때는 발에서 위로 차오르고, 사라질 때는 얼룩으로 뜯긴다
const FS_INK=LIB+`void main(){float wash=n3(vB*vec3(5.,3.2,5.)),fine=n3(vB*vec3(26.,9.,26.)),edge=vB.y/1.9*.55+wash*.45-uGrow*1.08+.04;if(edge>0.)discard;
 vec3 n=normalize(vN),INKC=vec3(.040,.044,.058);float f=abs(n.z),lit=clamp(dot(n,normalize(vec3(-.52,.62,.58)))*.5+.5,0.,1.);
 if(uShell>.5){gl_FragColor=vec4(dec(INKC*.7),uA);}else{
 float l=pow(max(dot(texture2D(tM,vU).rgb,vec3(.2126,.7152,.0722)),0.),.4545),t=l*.62+lit*.50+(wash-.5)*.26+(fine-.5)*.08;
 vec3 c=INKC;c=mix(c,vec3(.185,.195,.225),smoothstep(.40,.50,t));c=mix(c,vec3(.44,.455,.48),smoothstep(.66,.76,t));c=mix(c,vec3(.74,.75,.76),smoothstep(.93,1.03,t));
 c=mix(c,INKC,smoothstep(.42,.12,f)*(1.-.75*lit));c=mix(c,uTint*.92,smoothstep(.40,.16,f)*smoothstep(.60,.80,lit)*smoothstep(.36,.60,fine)*.85);
 c=mix(c,INKC,smoothstep(.42,.02,vB.y+(wash-.5)*.24)*.85);c=mix(c,INKC*.6,smoothstep(-.07,-.01,edge));vec3 e=texture2D(tE,vU).rgb;c=mix(c,uHot,clamp(max(e.r,max(e.g,e.b))*1.4,0.,1.));
 gl_FragColor=vec4(dec(clamp(c,0.,1.)),uA);}
#include <colorspace_fragment>
}`;
// 잔상: 영웅 제 빛깔이 옅게 비치고 둘레만 또렷하다. 깊이를 남기지 않아 뒤의 몹을 도려내지 않는다
const FS_TRAIL=LIB+`void main(){vec3 n=normalize(vN);float r=1.-abs(n.z),l=pow(max(dot(texture2D(tM,vU).rgb,vec3(.2126,.7152,.0722)),0.),.4545),w=n3(vB*vec3(7.,3.,7.));
 float lit=clamp(dot(n,normalize(vec3(-.52,.62,.58)))*.5+.5,0.,1.),t=l*.6+lit*.55+(w-.5)*.2;/* 바탕은 그 영웅의 먹, 밝은 쪽만 제 빛깔 */
 vec3 c=mix(uInk*1.6,uTint*.62,smoothstep(.42,.86,t));c=mix(c,mix(uTint,uHot,.5),smoothstep(.55,.92,r)*(.35+.65*lit));gl_FragColor=vec4(dec(clamp(c,0.,1.)),uA*(.70+.30*smoothstep(.15,.85,r))*mix(1.,smoothstep(.0,.5,vB.y+w*.3),.6));
#include <colorspace_fragment>
}`;
let T=null,B=null,making=null,blank=null;const lods=Object.create(null);
const lod=id=>lods[id]??=Promise.all([fetch('assets/r2740/'+id+'-lod.bin',{credentials:'same-origin'}).then(q=>q.ok?q.arrayBuffer():null).catch(()=>null),import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js').then(async m=>{await m.MeshoptDecoder.ready;return m.MeshoptDecoder;})]).then(([b,d])=>b&&{b,d});
function thinOf(o,cuts){const x=cuts.get(o.geometry);if(!x)return o.geometry;const g=new T.BufferGeometry();for(const k of ['position','normal','uv','skinIndex','skinWeight'])if(o.geometry.attributes[k])g.setAttribute(k,o.geometry.attributes[k]);g.setIndex(x);return g;}
function slot(kind,K,low){const u={uA:{value:0},uGrow:{value:1},uHome:{value:new T.Matrix4()},uTint:{value:new T.Vector3(...K.tint)},uInk:{value:new T.Vector3(...K.ink)},uHot:{value:new T.Vector3(...K.hot)}},s={kind,u,parts:[],C:new T.Matrix4(),yaw:NaN,key:null,born:0,hit:-9,seen:0,pose:null},ink=kind==='ink';
 B.src.forEach(({o,geo},i)=>{const map=o.material.map;map?.updateMatrix();const mat=shell=>new T.ShaderMaterial({name:'r2862-'+kind,vertexShader:VS,fragmentShader:ink?FS_INK:FS_TRAIL,transparent:true,depthTest:true,depthWrite:ink,side:shell?T.BackSide:T.FrontSide,uniforms:{...u,tM:{value:map||blank.w},tE:{value:o.material.emissiveMap||blank.b},uUv:{value:map?map.matrix:new T.Matrix3()},uShell:{value:shell?1:0},uW:{value:shell?.013:0}}});
  let sk=null;if(o.isSkinnedMesh){sk=new T.Skeleton(o.skeleton.bones,o.skeleton.boneInverses);sk.update=()=>{};sk.computeBoneTexture();}
  const put=shell=>{const m=sk?new T.SkinnedMesh(geo,mat(shell)):new T.Mesh(geo,mat(shell));if(sk){m.bindMode='detached';m.skeleton=sk;m.bindMatrix.copy(o.bindMatrix);}m.name='r2862-'+kind;m.frustumCulled=false;m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;m.updateMatrixWorld=()=>{};m.renderOrder=ink?shell?-8.6:-8.5:-8.4;m.layers.set(LAYER);m.visible=false;m.userData.r1055Skip=m.userData.r451=true;m.castShadow=m.receiveShadow=false;return m;};
  s.parts.push({i,sk,m:ink&&!low?[put(false),put(true)]:[put(false)]});});return s;}
const each=(s,f)=>{for(const p of s.parts)for(const m of p.m)f(m,p);},hide=s=>{if(s.key!==null||s.parts[0]?.m[0].visible)each(s,m=>{m.visible=false;});s.key=null;s.pose=null;s.yaw=NaN;s.hit=-9;};
function free(b){for(const s of b.slots)each(s,(m,p)=>{m.removeFromParent();m.material.dispose();p.sk?.dispose();});for(const q of b.src)if(q.geo!==q.o.geometry)q.geo.setIndex(null);}
const low=()=>!!G(()=>SHADE().kit.weak(),false);
async function build(r,S){const L=await lod(S.id);if(!S.g.parent)return null;T=r.T;blank??={w:Object.assign(new T.DataTexture(new Uint8Array([150,150,150,255]),1,1),{needsUpdate:true}),b:Object.assign(new T.DataTexture(new Uint8Array([0,0,0,255]),1,1),{needsUpdate:true})};
 const kit=SHADE().kit,src=[];S.g.traverse(o=>{if(usable(o))src.push(o);});if(!src.length)return null;
 const cuts=L?ALLY().pure.thin(T,src.map(o=>o.geometry),L.b,L.d):new Map(),b={id:S.id,g:S.g,low:low(),slots:[],src:src.map(o=>({o,geo:thinOf(o,cuts)})),reel:reel(),anim:NaN};const was=B;B=b;try{const K=kit.KIN[S.id];for(let i=0;i<(S.id==='hwando'?INKS:0);i++)b.slots.push(slot('ink',K,b.low));for(let i=0;i<TRAILS;i++)b.slots.push(slot('trail',K,b.low));}catch(e){B=was;throw e;}B=was;stats.builds++;
 // 첫 분신이 나올 때 멈칫하지 않게 셰이더를 미리 짓는다
 const s=new T.Scene(),one=['ink','trail'].map(k=>b.slots.find(q=>q.kind===k)).filter(Boolean);for(const q of one)each(q,m=>{s.add(m);m.visible=true;});await G(()=>r.renderer.compileAsync(s,r.camera,r.scene),null)?.catch?.(()=>{});for(const q of one)each(q,m=>{m.visible=false;s.remove(m);});return b;}
// 준비된 몸. 없으면 짓기 시작하고 null(그동안은 2D)
// 몸에 달린 것이 달라졌는가(칼은 몸보다 늦게 온다): 1초에 한 번 본다
let looked=0;const usable=o=>o.isMesh&&!o.userData.heldSpiritReplacement&&o.geometry?.attributes?.position?.count>60&&SHADE().kit.usable(o),count=g=>{let n=0;g.traverse(o=>{if(usable(o))n++;});return n;};
function ready(r,S){if(B&&B.g===S.g&&B.id===S.id&&B.low===low()){const t=performance.now();if(t-looked<1000||making)return B;looked=t;if(count(S.g)<=B.src.length)return B;}if(!making&&SHADE()?.kit&&ALLY()?.pure.thin&&stats.errors<5&&G(()=>!!SHADE().kit.KIN[S.id],false)){making=build(r,S).then(b=>{if(b){if(B)free(B);B=b;}},fail).finally(()=>{making=null;});}return B&&B.g===S.g&&B.id===S.id?B:null;}

// ── 자세 ──
let m1=null,m2=null,q1=null,v1=null,v2=null;
const shown=(o,g)=>{for(;o&&o!==g;o=o.parent)if(!o.visible)return false;return true;};
function live(b){const P={H:b.H??=new T.Matrix4(),mw:[],bm:[],on:[]};P.H.copy(b.g.matrixWorld).invert();for(const {o} of b.src){P.on.push(shown(o,b.g));P.mw.push(o.matrixWorld);if(o.isSkinnedMesh){o.skeleton.update();P.bm.push(o.skeleton.boneMatrices);}else P.bm.push(null);}return P;}
const keep=P=>({H:P.H.clone(),mw:P.mw.map(m=>m.clone()),bm:P.bm.map(a=>a&&a.slice()),on:P.on.slice()});
function stand(s,b,P,e,yaw,k){q1.setFromAxisAngle(v1.set(0,1,0),yaw);s.C.compose(v2.set(e.x,e.h,e.y),q1,v1.set(k,k,k));s.u.uHome.value.copy(s.C).invert();m1.multiplyMatrices(s.C,P.H);
 for(const p of s.parts){const mw=P.mw[p.i],vis=P.on[p.i];if(vis&&p.sk){const a=P.bm[p.i];p.sk.boneMatrices.set(a.length>p.sk.boneMatrices.length?a.subarray(0,p.sk.boneMatrices.length):a);p.sk.boneTexture.needsUpdate=true;m2.copy(mw).invert();}for(const m of p.m){m.visible=vis;if(!vis)continue;m.matrixWorld.multiplyMatrices(m1,mw);if(p.sk)m.bindMatrixInverse.copy(m2);if(m.parent!==b.scene)b.scene.add(m);}}}

// ── 한 장면 ──
let want=null,serial=0,hooked=false;
// 조종 영웅의 3D 몸(R1302 가 화면에 세워 둔 것). 숨겨졌으면 2D 로 그리는 장면이다
const NAME=/^r1305-(.+)-3d-shared$/;let held=null;
function source(r){if(!held||held.g.parent!==r.scene||!held.g.visible){held=null;for(const g of r.scene.children){const m=g.visible&&NAME.exec(g.name);if(m){held={g,id:m[1]};break;}}}return held;}
function take(list){if(!hooked&&SHADE()?.kit){hooked=true;SHADE().kit.each(scene=>{try{step(scene);}catch(e){fail(e);if(B)for(const s of B.slots)hide(s);}});}
 want=null;serial++;if(!on||!Array.isArray(list))return;const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null),s=r?.T&&r.scene?source(r):null;if(!s||stats.errors>=20||!ready(r,s))return;const L=pick(list,{ink:s.id==='hwando',trail:true});want={...L,serial};}
// 그리기 바로 앞: 다른 덧씌우기(몸 고르기 R1302, 앞뒤 정하기 R1689 …)는 인스턴스의 render 를 감싸고, 여기는 맨 안쪽(원형)이라 그들이 2D 분신까지 다 읽은 뒤에 불린다
{const C=G(()=>window.StoryPhase1.CommandScene.prototype,null);if(C&&typeof C.render==='function'){const base=C.render,w=function(list){if(this===G(()=>window.__STORYWORLD_PHASE1__.controller.state.three.commands,null))try{take(list);}catch(e){fail(e);}return base.apply(this,arguments);};for(const k of Object.keys(base))w[k]=base[k];C.render=w;}}
let did=-1;
function step(scene){if(did===serial)return;did=serial;const b=B;if(!b)return;if(!want||!b.g.visible){for(const s of b.slots)hide(s);return;}
 const t0=performance.now(),now=clock(),p=G(()=>player,null);T??=b.T;m1??=new T.Matrix4();m2??=new T.Matrix4();q1??=new T.Quaternion();v1??=new T.Vector3();v2??=new T.Vector3();b.scene=scene;
 const E=b.g.matrixWorld.elements,yaw0=atan2(E[8],E[10]),k=hypot(E[0],E[1],E[2])||1;let P=null;const pose=()=>P??=live(b);
 // 벤 동작 담기: 공격이 막 시작된 순간부터
 if(b.id==='hwando'&&p){const a=+p.attackAnim||0;if(a>b.anim+.005)b.reel.start(now);b.anim=a;if(b.reel.live())b.reel.push(now,()=>keep(pose()));}
 const used=new Set(),free1=(kind,key,e)=>{let s=b.slots.find(q=>q.kind===kind&&q.key===key&&!used.has(q));if(!s)s=b.slots.find(q=>q.kind===kind&&!used.has(q)&&q.key===null)||b.slots.find(q=>q.kind===kind&&!used.has(q));if(!s)return null;used.add(s);if(s.key!==key){s.key=key;s.yaw=NaN;s.hit=-9;s.pose=null;s.born=now;}return s;};
 if(want.ink.length){const S=(G(()=>INK().echoSlots(),null)||[]).slice(),hits=G(()=>INK().cloneContacts(p,now),[])||[],foes=G(()=>room.enemies,[])||[];
  for(const e of want.ink){/* 그림의 자리는 내딛는 몸짓만큼 밀려 있다 → 가까운 분신을 찾아 그 분신의 참자리에 세운다 */let q=null,d=.6;for(const c of S){const z=hypot(c.x-e.x,c.y-e.y);if(z<d){d=z;q=c;}}if(q){S.splice(S.indexOf(q),1);e.x=q.x;e.y=q.y;}const s=free1('ink',q?q.id:'at:'+e.x.toFixed(1)+':'+e.y.toFixed(1),e);if(!s)continue;
   const foe=q&&q.target!=null?foes.find(f=>f&&f.id===q.target&&f.hp>0):null,goal=foe?atan2(foe.x-e.x,foe.y-e.y):yaw0;s.yaw=fin(s.yaw)?wrap(s.yaw+wrap(goal-s.yaw)*min(1,max(0,now-s.seen)*16)):goal;s.seen=now;
   for(const h of hits)if(h.at>s.hit&&hypot(h.fromX-e.x,h.fromY-e.y)<.4){s.hit=h.at;stats.strikes++;}
   const R=b.reel.at(now-s.hit+.10),grow=q?min(smooth((now-q.t0)/.34),clamp((q.ends-now)/.5,0,1)):1,was=q?FULL*max(.2,smooth((now-q.t0)/.3+.35)*(q.ends-now<.5?clamp((q.ends-now)/.5,.15,1):1)):FULL;
   s.u.uGrow.value=grow;s.u.uA.value=clamp(e.a/was,0,1);stand(s,b,R||pose(),e,s.yaw,k);stats.ink++;}}
 for(const e of want.trail){const s=free1('trail',e.x.toFixed(2)+':'+e.y.toFixed(2),e);if(!s)continue;if(!s.pose){s.pose=keep(pose());s.yaw=yaw0;}s.u.uA.value=clamp(e.a*1.35,0,.62);stand(s,b,s.pose,e,s.yaw,k);stats.trail++;}
 for(const s of b.slots)if(!used.has(s))hide(s);stats.frames++;stats.ms+=performance.now()-t0;}

window.__STORYWORLD_HERO_ECHO3D_R2862__=Object.freeze({revision:REV,on:()=>on,set(v){on=v!==false;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on&&B)for(const s of B.slots)hide(s);return on;},take,pure:Object.freeze({pick,isBody,reel}),
 inspect:()=>({revision:REV,on,id:B?.id||null,tris:B?B.src.reduce((s,q)=>s+(q.geo.index?.count||0)/3,0):0,shown:B?B.slots.filter(s=>s.key!==null).map(s=>({kind:s.kind,key:s.key,yaw:+s.yaw.toFixed(2),a:+s.u.uA.value.toFixed(2),grow:+s.u.uGrow.value.toFixed(2)})):[],...stats,ms:+(stats.ms/max(1,stats.frames)).toFixed(3),lastError})});
})();
