// R1583 환도 3D 새 몸 + 조선 환도 — 사용자 2026-12-23 "이거모델자체를 다른쓰레드 슬레이어급 퀄리티로 만든다음해야하는거아님?" · "복장을 고려조선방랑자느낌있고 검은 조선환도같게".
//  · 몸(assets/r1583/hwando-3d.glb): 정교한 원본 조각을 옷 조각별로 나눠 다시 짠 떠돌이 무사. 먹색 깃과 흰 동정, 고름, 천 허리띠, 행전, 버선과 짚신, 봇짐. 만든 스크립트는 r96/tools/r1583.
//    원래 뼈·쉬는 자세·동작 3개는 그대로 두고 R1580 이 더한 관절에 소매 끝(Cuff_*)과 칼자루를 쥔 자리(Grip_R)만 더했다.
//  · 칼(assets/r1313/hwando-r1583.glb): 가늘고 살짝 휜 외날, 꽃잎 코등이, 가죽끈 자루, 붉은 술. 환도만 쓴다(EGO 는 원래 칼). 자리표는 hero-weapons-3d-r1313.js 가 sword() 를 묻는다.
//  · 붙이는 법: R1580 과 같이 받으러 가는 주소만 바꾼다. 새 몸을 못 받으면 R1580 몸으로, 새 칼을 못 받으면 원래 칼로 돌아간다. 두건 파일은 언제나 받은 몸의 짝만 준다.
//  · 겉칠: 공용 덧칠(R1320)은 그림을 꼭짓점 색으로 줄이고 흰 옷을 하얗게 날린다 → 이 몸은 그림 색을 그대로 쓰고 왼쪽 위 빛 명암만 얹는다(슬레이어 R1600 과 같은 말투).
//    먹선은 화면 픽셀 두께. 칼에는 흰 테를 두르지 않고, 빠르게 벨 때 나아가는 쪽 날만 짧게 빛난다.
//    칼날은 옆으로 서도 화면에서 가는 선보다 얇아지지 않고, 한 장면에 수십 도를 도는 베기에서는 칼이 지나온 자리가 붓결로 짧게 남는다(칼 자신의 흐림. 반월 그림 R1353 은 그대로다).
//  · 끄기: localStorage storyworld.r1583.body=off 또는 주소 ?body83=0 뒤 새로고침 → R1580 몸. R1580 을 끄면 이것도 꺼진다. 점검: window.__STORYWORLD_HWANDO_BODY_R1583__.inspect()
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HWANDO_BODY_R1583__)return;
const REV='R1583-hwando-body-1',KEY='storyworld.r1583.body',DIR='assets/r1583/',GLB=DIR+'hwando-3d.glb',HOOD=DIR+'hwando-hood.bin',SWORD='assets/r1313/hwando-r1583.glb',OLD_SWORD='assets/r1313/joseon-hwando.glb';
const HOST='__STORYWORLD_HWANDO3D_R1302__',TOWER='__STORYWORLD_TOWER_HERO_R1509__',PAINT='r1583';
const SWAP=Object.freeze([[/^((?:.*\/)?)assets\/r1302\/hwando-3d\.glb([?#].*)?$/,GLB],[/^((?:.*\/)?)assets\/r1550\/hwando-hood\.bin([?#].*)?$/,HOOD]]);
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},fin=Number.isFinite,clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const stats={routed:0,fellBack:0,hoodRetry:0,swordFellBack:0,again:0,dressed:0,limber:0,armed:0,outlines:0,smears:0,frames:0,errors:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e&&e.stack||e).slice(0,300);};
// 켬·끔은 새로고침 때 한 번 정한다(도중에 바꾸면 몸과 두건의 짝이 어긋난다)
// R4350 둘레선(먹선)은 그리지 않는다(사용자 2026-12-31 "모두 빼기"). 되돌리기: localStorage storyworld.r4350.outline='on' 뒤 새로 고침
const OUTLINE=G(()=>localStorage.getItem('storyworld.r4350.outline'),null)==='on';
let active=G(()=>localStorage.getItem(KEY),null)!=='off';{const m=/[?&]body83=([01])\b/.exec(G(()=>location.search,'')||'');if(m)active=m[1]==='1';}
active=active&&G(()=>window.__STORYWORLD_HWANDO_BODY_R1580__.on(),false)===true;

// ── 받으러 가는 주소 ──
function route(u,on){if(!on||typeof u!=='string')return u;for(const [re,to] of SWAP){const m=re.exec(u);if(m)return m[1]+to+(m[2]||'');}return u;}
let served=null;// 새 몸을 받았는지(Promise). 아직 안 불렀으면 null
// 칼 파일은 본편(R1313)과 탑(R1509)이 저마다 받는다. 환도와 EGO 가 한 파일을 나눠 쓰던 때에는 먼저 받아 둔 것으로 끝났지만, 이제 EGO 만 예전 칼을 써서 탑을 나왔다 들어갈 때 또 받게 된다 → 온전히 받은 칼은 기억해 두고 다시 물으면 사본을 준다. 못 받았거나 잘린 것은 기억하지 않는다
const BLADE=/(?:^|\/)assets\/r1313\/(?:hwando-r1583|joseon-hwando(?:-07)?)\.glb(?:[?#]|$)/,kept=new Map(),whole=b=>{const v=new DataView(b);return b.byteLength>12&&v.getUint32(0,true)===0x46546C67&&v.getUint32(8,true)===b.byteLength;};
function once(u,ask){const had=kept.get(u);if(had)return had.then(b=>b?(stats.again++,new Response(b.slice(0),{headers:{'content-type':'model/gltf-binary'}})):ask());
 const got=(async()=>ask())(),bytes=got.then(r=>r.ok&&r.clone?r.clone().arrayBuffer():null).then(b=>b&&whole(b)?b:null).catch(()=>null);
 kept.set(u,bytes);bytes.then(b=>{if(!b)kept.delete(u);});return got;}
function wrapFetch(){const prev=window.fetch;if(typeof prev!=='function'||prev.__r1583)return;
 const f=function(u,...a){const ask=v=>prev.call(this,v,...a),go=v=>typeof v==='string'&&BLADE.test(v)?once(v,()=>ask(v)):ask(v),ok=v=>(async()=>go(v))().then(r=>r&&r.ok?r:null,()=>null);
  if(active&&typeof u==='string'&&u.includes(SWORD))return ok(u).then(r=>r||(stats.swordFellBack++,window.fetch(u.replace(SWORD,OLD_SWORD),...a))/* 맨 바깥부터 다시: 조선 환도 07(R1320c)로 간다 */);
  const v=route(u,active);if(v===u)return go(u);stats.routed++;
  if(v.includes(HOOD))return (async()=>{const lost=async()=>!!served&&!await served;/* 두건을 받는 사이에 몸이 예전 것으로 바뀌었을 수 있다 */if(await lost())return go(u);const r=await ok(v);if(await lost())return go(u);if(r)return r;stats.hoodRetry++;return go(v);})();
  const got=ok(v);served=got.then(r=>!!r);return got.then(r=>r||(active=false,stats.fellBack++,go(u)));};
 Object.assign(f,prev);f.__r1583=true;window.fetch=f;}
// 본체의 상태 정보도 실제로 받은 몸을 말하게 한다
function servedApi(api){if(!api||api.__r1583||typeof api.inspect!=='function')return api;
 return Object.freeze({...api,__r1583:true,inspect:()=>{const i=api.inspect();return active&&i&&/assets\/r1(?:302|580)\/hwando-3d\.glb$/.test(i.glbPath||'')?{...i,glbPath:GLB}:i;}});}
function wrapApi(){const d=Object.getOwnPropertyDescriptor(window,HOST),read=d&&d.get||(()=>d&&d.value),write=d&&d.set;let raw,cur;if(d&&!d.configurable)return;let val=read();
 Object.defineProperty(window,HOST,{configurable:true,enumerable:true,get:()=>{const r=write?read():val;if(r!==raw){raw=r;cur=servedApi(r);}return cur;},set:v=>{if(write)write.call(window,v);else val=v;}});}

// ── 이 몸인가 ── 묶음마다 한 번만 찾는다(묶음은 모델을 단 채로 만들어진다)
const known=new WeakMap();
function own(g){if(!active||!g||typeof g.getObjectByName!=='function')return false;let k=known.get(g);if(k===undefined){k=!!g.getObjectByName('Grip_R');known.set(g,k);}return k;}

// ── 겉칠 ──
//  lit·shade: 왼쪽 위 빛을 받은 쪽·그늘 쪽 곱. back: 옷 안쪽. rim: 가장자리 빛. ink: 먹선 색. 흰 옷이라 바깥에 밝은 선은 두르지 않는다(작은 화면에서 흰 점으로 부서진다)
const LOOK=Object.freeze({
 host:Object.freeze({lit:[1.10,1.05,.98],shade:[.66,.65,.72],foot:[.80,.79,.84],rim:[.30,.29,.27],back:.55,ink:[.055,.050,.060],edge:[1,.97,.90]}),
 tower:Object.freeze({lit:[.86,.78,.71],shade:[.40,.36,.42],foot:[.62,.56,.56],rim:[.42,.24,.17],back:.5,ink:[.040,.034,.042],edge:[1,.95,.86]})});
const LINE=Object.freeze({body:1.35,sword:.95,small:.8,large:1.6,at:200,gap:2.5,faint:.8});// 먹선 굵기(화면 px). 화면에 선 키 at px 를 1 로 보고 small~large 배. gap: 앞뒤 거리가 화면 px 로 이만큼 벌어진 자리에만 몸 안쪽 선을 긋는다(잔주름마다 선이 생기지 않게). faint: 본편 크기에서 칼날 둘레 선을 옅게 하는 몫(칼날이 두 화소라 진한 선은 칼날을 덮어 끊겨 보이게 한다)
const ORDER=-9;// 하늘 안개 판(renderOrder -990)은 불투명한 것을 다 그린 뒤 화면 전체를 덮는다 → 깊이를 쓰는 반투명 줄에 세워 안개 다음, 이펙트 앞에 그린다
const COMMON=`vec3 enc(vec3 c){return mix(1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}`;
// 칼날이 옆으로 서면(두께 7mm) 화면에서 .2px 이 되어 사라진다 → 화면에서 반폭이 uThin.w 보다 좁은 만큼만 날의 가운뎃줄에서 벌린다. 납작하게 보일 때와 칼끝 뾰족함은 그대로
//  uMid: 가운뎃줄 x = m0+m1·y+m2·y²+m3·y³, uThin: 날 반폭·반두께·칼끝 높이(칼 좌표)·바라는 반폭(uPx 단위)
const KEEN=`uniform vec2 uPx;uniform vec4 uMid,uThin;
void keen(inout vec4 p,vec3 q){if(q.y<.10||q.y>uThin.z)return;mat4 M=projectionMatrix*modelViewMatrix;
 vec4 a=M*vec4(uMid.x+q.y*(uMid.y+q.y*(uMid.z+q.y*uMid.w)),q.y,0.,1.),b=M*vec4(uMid.y+q.y*(2.*uMid.z+3.*q.y*uMid.w),1.,0.,0.);
 vec2 ax=(b.xy-a.xy/a.w*b.w)/uPx;float l=length(ax);if(l<1e-3)return;vec2 n=vec2(-ax.y,ax.x)/l;
 float w=max(abs(dot(M[0].xy,n/uPx))*uThin.x,abs(dot(M[2].xy,n/uPx))*uThin.y)/a.w,want=uThin.w*smoothstep(.10,.15,q.y)*smoothstep(uThin.z,uThin.z-.07,q.y);
 if(w<want)p.xy+=n*dot((p.xy/p.w-a.xy/a.w)/uPx,n)*(want/max(w,1e-3)-1.)*uPx*p.w;}`;
const VERT=`#include <common>
#include <uv_pars_vertex>
#include <skinning_pars_vertex>
varying vec3 vN83;varying vec3 vV83;varying float vY83;
#ifdef BLADE83
varying vec3 vB83;varying vec3 vF83;varying float vE83;
${KEEN}
#endif
void main() {
#include <uv_vertex>
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
vN83=normalize(transformedNormal);vV83=-mvPosition.xyz;vY83=(modelMatrix*vec4(transformed,1.)).y;
#ifdef BLADE83
vB83=position;vE83=normal.x;vF83=normalMatrix*vec3(0.,0.,1.);keen(gl_Position,position);
#endif
}`;
const FRAG=`uniform vec3 diffuse,emissive;uniform float opacity;uniform vec3 uLit,uShade,uFoot,uRim;uniform vec3 uBody;
#ifdef BLADE83
uniform vec2 uEdge;uniform vec3 uEdgeC;uniform float uFar,uCut;varying vec3 vB83;varying vec3 vF83;varying float vE83;
#endif
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
varying vec3 vN83;varying vec3 vV83;varying float vY83;
${COMMON}
void main() {
#ifdef BLADE83
 if(vB83.y>uCut)discard;/* 칼집 안 */
#endif
 vec3 own=enc(diffuse);
#ifdef USE_MAP
 own*=enc(texture2D(map,vMapUv).rgb);
#endif
 vec3 n=normalize(vN83),v=isOrthographic?vec3(0.,0.,1.):normalize(vV83),L=normalize(vec3(-.48,.66,.58));
 if(!gl_FrontFacing){n=-n;own*=uBody.y;}
 float key=dot(n,L),aa=min(.2,.3*fwidth(key)),band=.5*smoothstep(-.22-aa,.06+aa,key)+.5*smoothstep(.30-aa,.62+aa,key);
 vec3 c=own*mix(uShade,uLit,band);
 float edge=1.-clamp(abs(dot(n,v)),0.,1.),side=smoothstep(-.35,.6,dot(normalize(n.xy+vec2(1e-5)),normalize(vec2(-.62,.78))));
#ifdef BLADE83
 // 쇠: 하늘(위)과 땅(아래) 사이에 어두운 띠가 있는 반사. 손잡이·코등이·동호인(칼날 뿌리 아래)은 그림 그대로
 float steel=smoothstep(.100,.108,vB83.y);vec3 r=reflect(-v,n);float sky=smoothstep(-.10,.80,r.y)-.45*smoothstep(-.45,-.05,r.y)*smoothstep(.35,.0,r.y);
 c=mix(c,own*(.80+.80*sky)+vec3(.050,.055,.065),steel);c+=steel*pow(max(dot(n,normalize(L+v)),0.),48.)*.30;
 // 화면에서 두세 화소 굵기밖에 안 되는 칼날에 면마다 다른 명암을 찍으면 끊긴 점선처럼 보인다 → 작을수록(uFar) 칼날 전체를 넓은 면 하나의 밝기로 고르게 칠한다
 vec3 f=normalize(vF83);if(dot(f,v)<0.)f=-f;c=mix(c,vec3(.74,.775,.81)*(.86+.30*smoothstep(-.10,.80,reflect(-v,f).y)),steel*uFar);
 float lead=steel*mix(smoothstep(.05,.40,vE83*uEdge.x)*(1.-.6*smoothstep(.80,1.05,vB83.y)),.8,uFar);c=mix(c,uEdgeC,clamp(lead*uEdge.y,0.,1.)*.9);
#else
 c+=uRim*pow(edge,2.6)*side;
 c*=mix(uFoot,vec3(1.),smoothstep(0.,.34,(vY83-uBody.x)/uBody.z));
#endif
 c+=enc(emissive);
 c=min(c,.82)+.13*(1.-exp(-max(c-.82,0.)/.13));/* 밝은 천은 부드럽게 눌러 새하얗게 날아가지 않는다 */
 gl_FragColor=vec4(dec(clamp(c,0.,1.)),opacity);
#include <colorspace_fragment>
}`;
const V3=(T,a)=>new T.Vector3(a[0],a[1],a[2]);
const makeUniforms=(T,L)=>({uLit:{value:V3(T,L.lit)},uShade:{value:V3(T,L.shade)},uFoot:{value:V3(T,L.foot)},uRim:{value:V3(T,L.rim)},uBody:{value:new T.Vector3(0,L.back,1)},uEdge:{value:new T.Vector2(1,0)},uEdgeC:{value:V3(T,L.edge)},uPx:{value:new T.Vector2(.002,.002)},uMid:{value:new T.Vector4(0,0,0,0)},uThin:{value:new T.Vector4(.02,.0036,1,0)},uFar:{value:0},uGap:{value:.01},uCut:{value:99}});
const mark=o=>{const u=o.userData||(o.userData={});u.r1055Skip=true;u.r451=true;};// 맵 수묵(R1055)·국지 조명(R451)은 지형용이다
// 받은 표준 재질의 복사본에 셰이더 글만 바꿔 끼운다. 원본에는 공용 3D 영웅이 장면마다 투명도를 적고, 여기서 그 값을 따른다. emissive 는 성장 단계 빛(R1510)의 자리
function paint(T,src,U,blade){const m=src.clone();m.side=T.DoubleSide;m.forceSinglePass=true;m.alphaTest=0;m.emissive?.setRGB?.(0,0,0);m.vertexColors=false;if(m.map)m.map.anisotropy=4;
 m.defines={...m.defines};if(blade)m.defines.BLADE83='';m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=VERT;s.fragmentShader=FRAG;};m.customProgramCacheKey=()=>'r1583-look-3'+(blade?'-blade':'');m.userData={...src.userData,[PAINT]:true};m.needsUpdate=true;return m;}

// ── 먹선 ── 화면에서 px 만큼 부풀린 뒷면. 갈라진 꼭짓점은 같은 자리끼리 법선을 합쳐 틈이 없다
const raw=A=>A.isInterleavedBufferAttribute?{a:A.data.array,s:A.data.stride,o:A.offset}:{a:A.array,s:A.itemSize,o:0};
const welds=new WeakMap();
function weld(g){let w=welds.get(g);if(w)return w;const P=raw(g.attributes.position),n=g.attributes.position.count,at=new Map(),id=new Uint32Array(n);let k=0;for(let i=0;i<n;i++){const b=i*P.s+P.o,h=P.a[b]+','+P.a[b+1]+','+P.a[b+2];let j=at.get(h);if(j===undefined)at.set(h,j=k++);id[i]=j;}welds.set(g,w={id,k,version:-1});return w;}
const version=g=>{const n=g.attributes.normal;return (n.isInterleavedBufferAttribute?n.data:n).version;};
// 두건을 걷거나 쓰면(R1550) 꼭짓점이 바뀐다 → 법선 판이 바뀐 때만 다시 합친다
function outward(T,g){const w=weld(g),v=version(g);if(w.version===v)return;w.version=v;const N=g.attributes.normal,q=raw(N),n=N.count,sum=new Float32Array(w.k*3);let o=g.attributes.r1583Out;if(!o)g.setAttribute('r1583Out',o=new T.BufferAttribute(new Int8Array(n*4),4,true));
 for(let i=0;i<n;i++){const j=w.id[i]*3,b=i*q.s+q.o;sum[j]+=q.a[b];sum[j+1]+=q.a[b+1];sum[j+2]+=q.a[b+2];}
 for(let i=0;i<n;i++){const j=w.id[i]*3,f=127/(Math.hypot(sum[j],sum[j+1],sum[j+2])||1);for(let c=0;c<3;c++)o.array[i*4+c]=Math.round(sum[j+c]*f);}o.needsUpdate=true;}
// three 는 뒷면 재질(FLIP_SIDED)에서 면 방향을 한 번 뒤집는다. 되돌리지 않으면 선이 몸 안쪽으로 밀려 얼굴 둘레를 덮고 바깥 둘레는 끊긴다
function outline(T,mesh,U,rgb,px,name,blade){outward(T,mesh.geometry);
 const m=new T.ShaderMaterial({side:T.BackSide,transparent:true,uniforms:{uPx:U.uPx,uGap:U.uGap,uMid:U.uMid,uThin:U.uThin,uFar:U.uFar,uCut:U.uCut,uW:{value:px},uC:{value:V3(T,rgb)},uA:{value:1}},vertexShader:`#include <common>
#include <skinning_pars_vertex>
attribute vec3 r1583Out;${blade?KEEN+'uniform float uFar;varying float vI83,vC83;':'uniform vec2 uPx;'}uniform float uW,uGap;
void main() {
vec3 objectNormal=r1583Out;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
${blade?'keen(gl_Position,position);vI83=uFar*smoothstep(.100,.108,position.y);vC83=position.y;':''}
#ifdef FLIP_SIDED
transformedNormal=-transformedNormal;
#endif
vec2 q=(projectionMatrix*vec4(transformedNormal,0.)).xy/uPx;float len=length(q);
gl_Position.xy+=(len>1e-5?q/len*min(1.,len*1e3):vec2(0.))*uPx*uW*gl_Position.w;
vec4 deep=projectionMatrix*vec4(mvPosition.xyz+(isOrthographic?vec3(0.,0.,-1.):normalize(mvPosition.xyz))*uGap,1.);gl_Position.z=deep.z/deep.w*gl_Position.w;
}`,fragmentShader:`uniform vec3 uC;uniform float uA;${blade?'uniform float uCut;varying float vI83,vC83;':''}
${COMMON}
void main() {${blade?'if(vC83>uCut)discard;':''}
gl_FragColor=vec4(dec(uC),uA${blade?`*(1.-${LINE.faint.toFixed(2)}*vI83)`:''});
#include <colorspace_fragment>
}`});
 m.userData.r1305Ink=true;m.userData[PAINT]=true;const s=mesh.isSkinnedMesh?new T.SkinnedMesh(mesh.geometry,m):new T.Mesh(mesh.geometry,m);s.name=name;if(mesh.isSkinnedMesh){s.bind(mesh.skeleton,mesh.bindMatrix);s.bindMode=mesh.bindMode;}
 s.frustumCulled=false;s.castShadow=s.receiveShadow=false;s.position.copy(mesh.position);s.quaternion.copy(mesh.quaternion);s.scale.copy(mesh.scale);s.renderOrder=ORDER-1;s.layers.mask=mesh.layers.mask;mark(s);s.visible=OUTLINE;mesh.parent.add(s);stats.outlines++;return s;}

// ── 보조 관절 ── 뼈 섞기는 두 뼈의 회전을 곧이곧대로 평균 낸다 → 위팔이 가슴에 대해 크게 들리거나 제 축으로 돌면 그 사이 천은 서로 다른 데를 보는 둘의 평균이 되어 끈처럼 졸아든다.
//  사이에 조금씩만 돌아간 관절을 끼운다. 어깨: Lift(드는 몫의 반), Turn0(다 들고 안 비틂), Turn1·Turn2(비틀기 ⅓·⅔), 그다음이 위팔. 팔꿈치·무릎·엉덩이: Half(반만 굽음)
//  뼈를 움직이는 쪽(동작·맞기·옛 클립)은 이 관절을 모른다 → 뼈 자리가 다 정해진 뒤, 그리기 바로 앞(skeleton.update)에서 이웃한 뼈가 선 자리만 보고 놓는다.
//  다리 쪽 이름은 Crus(정강이)·Hip(엉덩이): 무한의 탑이 thigh·shin·leg·knee·foot 이라는 낱말로 발과 다리를 찾으므로 그 낱말을 피한다
//  FREE: 비틀기를 0 으로 치는 위팔 방향(가슴에서 봄). 그 반대쪽에서는 비틀림이 정해지지 않으므로 팔이 가지 않는 등 뒤 위쪽을 반대로 둔다
const FREE={L:[.3,-.6,.74],R:[-.3,-.6,.74]};
function limber(T,sk){const at=new Map(sk.bones.map((b,i)=>[b.name,i])),V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),m=new T.Matrix4(),one=V(),used=[],B={},jobs=[],I=Q();
 // 뼈마다: 쉬는 회전(모델 기준, 거꾸로)과 지금 자리·회전·크기. d = 쉬는 자세에서 지금까지 돈 회전
 const bone=n=>{if(B[n])return B[n];const i=at.get(n);if(i===undefined)return null;const b={o:sk.bones[i],p:V(),q:Q(),s:V(),d:Q(),from:V(),rest:Q()};m.copy(sk.boneInverses[i]).invert().decompose(b.from,b.rest,one);b.back=b.rest.clone().invert();used.push(b);return B[n]=b;};
 const spare=n=>{const i=at.get(n);if(i===undefined)return null;const r=Q();m.copy(sk.boneInverses[i]).invert().decompose(V(),r,one);return {o:sk.bones[i],rest:r};},x=Q();
 const put=(h,d,j)=>h.o.matrixWorld.compose(j.p,x.copy(d).multiply(h.rest),j.s);// h 를 관절 j 자리에, 쉬는 자세에서 d 만큼 돌려 놓는다
 for(const s of ['L','R']){const c=bone('Spine_Chest'),a=bone('Arm_'+s),f=bone('Forearm_'+s),h=['Lift','Turn0','Turn1','Turn2'].map(n=>spare(n+'_Arm_'+s));if(!c||!a||!f||h.some(v=>!v))continue;
  const ax=V().subVectors(f.from,a.from).normalize(),free=V().fromArray(FREE[s]).normalize(),K=Q().setFromUnitVectors(ax,free),r=Q(),S=Q(),w=Q(),q=Q(),u=V();
  jobs.push(()=>{r.copy(c.d).invert().multiply(a.d);u.copy(ax).applyQuaternion(r);S.setFromUnitVectors(free,u).multiply(K);w.copy(S).invert().premultiply(r);
   put(h[0],q.copy(I).slerp(S,.5).premultiply(c.d),a);put(h[1],q.copy(S).premultiply(c.d),a);for(const k of [1,2])put(h[k+1],q.copy(I).slerp(w,k/3).multiply(S).premultiply(c.d),a);});}
 for(const s of ['L','R'])for(const [n,up,mid] of [['Forearm_'+s,'Arm_'+s,'Forearm_'],['Shin_'+s,'Thigh_'+s,'Crus_'],['Thigh_'+s,'Pelvis','Hip_']]){const a=bone(up),b=bone(n),h=spare('Half_'+mid+s),q=Q();if(a&&b&&h)jobs.push(()=>put(h,q.copy(a.d).slerp(b.d,.5),b));}
 return jobs.length?()=>{for(const b of used){b.o.matrixWorld.decompose(b.p,b.q,b.s);b.d.copy(b.q).multiply(b.back);}for(const j of jobs)j();}:null;}
// 먹선 껍질도 같은 skeleton 을 쓴다. 겹쳐 감싸지 않게 표시해 둔다
function bendy(T,sk){if(sk.__r1583)return;sk.__r1583=true;const go=limber(T,sk),was=sk.update;if(!go)return;sk.update=function(){try{go();}catch(e){fail(e);}return was.apply(this,arguments);};stats.limber++;}
// ── 옷 입히기 ── model: 공용 3D 영웅 모델(본편 또는 탑). where: 'host' | 'tower'
const looks=new WeakMap();
const isInk=o=>!!(o.material&&o.material.userData&&o.material.userData.r1305Ink);
function dress(T,model,where){let k=looks.get(model);if(k)return k;let body=null;const old=[];model.traverse(o=>{if(!o.isSkinnedMesh)return;if(isInk(o))old.push(o);else if(!body)body=o;});if(!body)return null;
 for(const o of old){o.removeFromParent();o.material.dispose();}
 const L=LOOK[where],U=makeUniforms(T,L);k={T,model,where,L,U,body,src:body.material,mats:[],lines:[],sword:null,tip:null,smear:null,thin:false,rec:[],root:null,size:1,now:NaN,p:new T.Vector3(),q:new T.Vector3(),r:new T.Vector3(),s:new T.Vector3()};
 bendy(T,body.skeleton);wear(k,body,false);model.traverse(o=>{if(o.isMesh)mark(o);});looks.set(model,k);stats.dressed++;return k;}
function wear(k,mesh,blade){const {T,U,L}=k,src=mesh.material,m=paint(T,src,U,blade);m.transparent=true;m.depthWrite=true;mesh.material=m;mesh.renderOrder=ORDER;mark(mesh);k.mats.push({m,src});const n=blade?'r1583-sword-ink':'r1305-ink-shell',line=outline(T,mesh,U,L.ink,blade?LINE.sword:LINE.body,n,blade);if(blade)line.onBeforeRender=mesh.onBeforeRender=()=>sheathe(k);/* 먹선이 칼보다 먼저 그려진다. 먹선을 안 그려도 칼 조각마다 제 차례에 읽는다 */k.lines.push(line);}
// 받은 칼에서 날의 가운뎃줄(3차식)·반폭·반두께·칼끝 높이를 잰다. 모양이 다른 칼(예비 칼)이면 null → 벌리지 않는다
function measure(P){const n=P.count,Y=[],X=[];let top=-9;for(let i=0;i<n;i++)top=Math.max(top,P.getY(i));if(!(top>.9&&top<1.2))return null;for(let i=0;i<n;i++){const y=P.getY(i);if(y>.12&&y<top-.05){Y.push(y);X.push(P.getX(i));}}if(Y.length<40)return null;
 const A=Array.from({length:4},()=>new Float64Array(5));for(let i=0;i<Y.length;i++){const p=[1,Y[i],Y[i]**2,Y[i]**3];for(let a=0;a<4;a++){for(let b=0;b<4;b++)A[a][b]+=p[a]*p[b];A[a][4]+=p[a]*X[i];}}
 for(let c=0;c<4;c++){let v=c;for(let a=c+1;a<4;a++)if(Math.abs(A[a][c])>Math.abs(A[v][c]))v=a;[A[c],A[v]]=[A[v],A[c]];if(!(Math.abs(A[c][c])>1e-12))return null;for(let a=0;a<4;a++)if(a!==c){const f=A[a][c]/A[c][c];for(let b=c;b<5;b++)A[a][b]-=f*A[c][b];}}
 const mid=A.map((r,c)=>r[4]/r[c]),at=y=>mid[0]+y*(mid[1]+y*(mid[2]+y*mid[3]));let wide=0,thick=0;for(let i=0;i<n;i++){const y=P.getY(i);if(y>.2&&y<.8){wide=Math.max(wide,Math.abs(P.getX(i)-at(y)));thick=Math.max(thick,Math.abs(P.getZ(i)));}}return {mid,wide,thick,top};}
// 칼은 몸보다 늦게 붙고 다시 받으면 새로 붙는다
function arm(k){if(k.sword&&k.sword.parent)return;const w=k.model.getObjectByName('r1313-hwando-weapon')||k.model.getObjectByName('r1509-hwando-weapon');if(!w)return;const list=[];w.traverse(o=>{if(o.isMesh&&!isInk(o)&&!o.material?.userData?.[PAINT])list.push(o);});if(!list.length)return;
 k.tip=w.getObjectByName('BladeTip')||null;const main=list.reduce((a,b)=>b.geometry.attributes.position.count>a.geometry.attributes.position.count?b:a),m=k.tip&&measure(main.geometry.attributes.position);if(m){k.U.uMid.value.set(...m.mid);k.U.uThin.value.set(m.wide,m.thick,m.top,0);}k.thin=!!m;
 k.mats.length=k.lines.length=1;/* 몸 것만 남기고 옛 칼 것은 버림 */for(const o of list)wear(k,o,true);k.sword=w;k.rec.length=0;if(k.tip){if(k.smear)k.smear.removeFromParent();k.smear=smear(k,main);const was=main.onBeforeRender;main.onBeforeRender=function(...a){was?.apply(this,a);try{pose(k);}catch(e){fail(e);}};}stats.armed++;}
const lineScale=px=>fin(px)?clamp(px/LINE.at,LINE.small,LINE.large):1;
// 먹선 껍질을 뒤로 물리는 깊이(모델 m): 화면에서 LINE.gap px 만큼의 길이. 작게 비칠수록 깊다
const lineGap=px=>fin(px)&&px>0?clamp(LINE.gap*1.75/px,.002,.14):.01;
// 어느 쪽으로 서도 화면에서 지킬 칼날 반폭(px). 키 62px(1280×720)에서 .8, 탑 가까이에서 2.2
const keenPx=px=>fin(px)?clamp(.5+px*.0048,.75,2.2):0;
// 칼날이 너무 가늘어 면을 나눠 칠할 수 없는 만큼(1 = 한 줄). px: 화면 장치의 화소로 잰 영웅 키
const farness=px=>fin(px)?1-smooth(110,240,px):0;
// 나아가는 쪽 날 빛: 몸이 움직인 몫을 뺀 칼끝 빠르기(모델 m/초)로 켠다. 달릴 때는 칼끝이 느려 안 빛난다
const EDGE=Object.freeze({from:9,to:17,up:45,down:20});
const edgePower=v=>fin(v)?smooth(EDGE.from,EDGE.to,v):0;
// ── 칼의 흐림 ── 1/60초에 60~90도를 도는 베기는 칼이 순간이동한 것처럼 보인다 → 실제로 그린 칼 자리들 사이를 이어 그 길만 짧게(keep 초) 남긴다.
//  slow 보다 느린 되돌리기·달리기에는 없다. 한 장면에 turn 넘게 돌았으면 어느 쪽으로 돌았는지 알 수 없어 잇지 않는다
const SMEAR=Object.freeze({keep:.055,slow:22,fast:45,turn:2.6,from:.36,poses:7,cols:12,lead:.26});
// rec: 새 것부터 {t,h:[날 뿌리],d:[날 방향],l,v:칼끝 빠르기}. 돌려줌: 쓸 자리 수와 자리마다 나이 q(0 지금 ~ 1 사라짐)·세기 a
function trail(rec,now){const out=[];for(let i=0;i<rec.length&&i<SMEAR.poses;i++){const r=rec[i];if(i){const n=rec[i-1],c=clamp(n.d[0]*r.d[0]+n.d[1]*r.d[1]+n.d[2]*r.d[2],-1,1);if(!(n.t>r.t)||n.t-r.t>.1||Math.acos(c)>SMEAR.turn||now-n.t>=SMEAR.keep)break;}out.push({q:Math.max(0,(now-r.t)/SMEAR.keep),a:smooth(SMEAR.slow,SMEAR.fast,r.v)});}
 return out.length>1&&out.some((o,i)=>i<out.length-1&&o.a>0)?out:[];}
function smear(k,main){const {T,U,L}=k,n=(SMEAR.poses-1)*SMEAR.cols,P=new Float32Array((n+1)*6),I=[];for(let i=0;i<=n;i++){P[i*6]=P[i*6+3]=i/SMEAR.cols;P[i*6+4]=1;if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);g.setDrawRange(0,0);const v4=()=>Array.from({length:SMEAR.poses},()=>new T.Vector4());
 const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{uH:{value:v4()},uD:{value:v4()},uL:{value:1},uRoot:{value:new T.Vector4()},uA:{value:1},uInk:{value:V3(T,L.ink)},uEdgeC:U.uEdgeC},vertexShader:`uniform vec4 uH[${SMEAR.poses}],uD[${SMEAR.poses}],uRoot;uniform float uL;varying vec4 vS83;
void main() {
float s=min(floor(position.x),${SMEAR.poses-2}.),f=position.x-s;int i=int(s);vec4 a=uH[i],b=uH[i+1],p=uD[i],q=uD[i+1];
float w=acos(clamp(dot(p.xyz,q.xyz),-1.,1.)),n=sin(w);vec3 d=n<1e-3?normalize(mix(p.xyz,q.xyz,f)):(sin((1.-f)*w)*p.xyz+sin(f*w)*q.xyz)/n;
vS83=vec4(mix(a.w,b.w,f),position.y,p.w,s<.5?f*w:9.);
gl_Position=projectionMatrix*viewMatrix*vec4(uRoot.xyz+uRoot.w*(mix(a.xyz,b.xyz,f)+d*uL*mix(${SMEAR.from},1.,position.y)),1.);
}`,fragmentShader:`uniform float uA;uniform vec3 uInk,uEdgeC;varying vec4 vS83;
${COMMON}
float h1(float x){return fract(sin(x*91.7)*43758.5);}
float n1(float x){float i=floor(x),f=x-i;return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
void main() {
 float q=clamp(vS83.x,0.,1.),v=vS83.y;
 // 붓결은 칼 길이 쪽으로만 달라진다 → 지나온 길을 따라 갈라지고, 꼬리로 갈수록 먹이 말라 성겨진다
 float hair=.55*n1(v*23.)+.45*n1(v*57.+7.),dry=smoothstep(q*.95-.12,q*.95+.24,hair),tip=smoothstep(.80,.97,v)*(1.-smoothstep(.985,1.,v));
 // 앞날(R1589): 지금 칼에 붙은 좁은 띠(${SMEAR.lead} 라디안)만 밝다. 뒤는 예전처럼 옅은 먹빛
 float lead=(1.-smoothstep(0.,float(${SMEAR.lead}),vS83.w))*smoothstep(.22,.75,v)*(1.-smoothstep(.985,1.,v));
 float a=vS83.z*uA*min(.94,pow(1.-q,1.4)*dry*(.46*smoothstep(0.,.55,v)+.30*tip)+.42*lead);if(a<.004)discard;
 gl_FragColor=vec4(dec(mix(uInk,uEdgeC,clamp(.80-1.5*q+.35*tip+.60*lead,0.,1.))),a);
#include <colorspace_fragment>
}`});
 // 탑은 영웅 재질을 한꺼번에 불투명·깊이 쓰기로 돌린다. 흐림을 섞지 않고 찍으면 흰 판과 까만 점선이 되므로 이 재질만은 늘 비친다
 for(const [n,v] of [['transparent',true],['depthWrite',false]])Object.defineProperty(m,n,{get:()=>v,set(){},enumerable:true,configurable:true});
 m.customProgramCacheKey=()=>'r1583-look-smear';m.userData[PAINT]=true;const o=new T.Mesh(g,m);o.name='r1583-sword-smear';o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.renderOrder=ORDER+.5;o.layers.mask=main.layers.mask;mark(o);k.sword.add(o);return o;}
// 칼을 그리는 바로 그 순간(동작 덧씌우기들이 자세를 다 정한 뒤) 칼 자리를 읽는다. 장면마다 한 번
// 칼집에 든 만큼 칼날을 가린다: 동작(R1581)이 적어 둔 '손잡이에서 칼집 입구까지'(모델 m)를 칼 좌표 높이로 바꾼다. 칼집 밖이면 null
const CUT=.963,sheathe=k=>{const c=k.sword?.userData?.r1585Cut,cut=fin(c)?c:null;k.U.uCut.value=cut===null?99:cut/CUT;return cut;};
function pose(k){const now=k.now,R=k.rec,e=k.U.uEdge.value,cut=sheathe(k);if(!k.root||!k.tip||!fin(now))return;if(R.length&&!(now>=R[0].t&&now-R[0].t<.25))R.length=0;if(R.length&&R[0].t===now)return;
 const size=k.size;k.p.setFromMatrixPosition(k.tip.matrixWorld).sub(k.root.position).divideScalar(size);k.q.set(0,.10,0).applyMatrix4(k.tip.parent.matrixWorld).sub(k.root.position).divideScalar(size);const h=k.q.toArray();k.q.subVectors(k.p,k.q);const l=k.q.length()||1,p=k.p.toArray(),was=R[0],dt=was?now-was.t:0;
 const r={t:now,h,d:[k.q.x/l,k.q.y/l,k.q.z/l],l,p,v:0};let want=0;if(was&&dt<.1&&cut===null){k.q.set(p[0]-was.p[0],p[1]-was.p[1],p[2]-was.p[2]).divideScalar(dt);r.v=k.q.length();k.r.setFromMatrixColumn(k.tip.matrixWorld,0).normalize();const along=k.q.dot(k.r);want=edgePower(Math.abs(along));if(Math.abs(along)>1)e.x=along<0?-1:1;}
 if(dt>0){e.y+=(want-e.y)*(1-Math.exp(-dt*(want>e.y?EDGE.up:EDGE.down)));if(e.y<.004)e.y=0;}R.unshift(r);if(R.length>SMEAR.poses)R.length=SMEAR.poses;
 const s=k.smear;if(!s)return;const t=trail(R,now),u=s.material.uniforms;s.geometry.setDrawRange(0,Math.max(0,t.length-1)*SMEAR.cols*6);if(!t.length)return;stats.smears++;for(let i=0;i<SMEAR.poses;i++){const c=R[Math.min(i,t.length-1)],o=t[Math.min(i,t.length-1)];u.uH.value[i].set(...c.h,o.q);u.uD.value[i].set(...c.d,o.a);}
 u.uL.value=l;u.uRoot.value.set(k.root.position.x,k.root.position.y,k.root.position.z,size);u.uA.value=alphaOf(k);}
// 지금 투명도. 본편은 게임이 원래 재질(src)에 적고, 탑은 그려지는 재질(덧칠한 것)에 바로 적는다(카메라가 바짝 붙으면 .2)
const alphaOf=k=>k.where==='tower'?k.body.material.opacity:k.src.opacity;
// 장면마다: 투명도·먹선 굵기·땅 높이. px = 화면에 선 키
function tend(k,now,root,w,h,px,ground,size){arm(k);outward(k.T,k.body.geometry);k.now=now;k.root=root;k.size=Math.max(1e-6,Math.abs(size)||1);const f=lineScale(px);k.U.uThin.value.w=k.thin?keenPx(px)/f:0;k.U.uFar.value=k.thin?farness(px*(G(()=>host().renderer.getPixelRatio(),1)||1)):0;k.U.uPx.value.set(2*f/Math.max(1,w),2*f/Math.max(1,h));k.U.uGap.value=lineGap(px)*k.size;k.U.uBody.value.x=ground;k.U.uBody.value.z=Math.max(1e-6,size);
 const a=alphaOf(k),tower=k.where==='tower';for(const {m,src} of k.mats){m.opacity=tower?a:src.opacity;m.depthWrite=m.opacity>=.98;}for(const s of k.lines){s.material.uniforms.uA.value=a;s.material.depthWrite=a>=.98;s.visible=OUTLINE&&a>.25;}stats.frames++;}

// ── 본편 ──
const NAME='r1305-hwando-3d-shared',TALL=1.75;let hooked=null,last=null;
const host=()=>{const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);return r&&r.scene&&r.T?r:null;};
function hostStep(r){let g=null;for(const o of r.scene.children)if(o.visible&&o.name===NAME){g=o;break;}if(!g||!own(g))return;const model=g.children.find(o=>/-3d-model$/.test(o.name||''));if(!model)return;const k=dress(r.T,model,'host');if(!k)return;last=k;
 for(const o of g.children)if(o!==model&&!o.userData.r1055Skip)o.traverse(mark);const q=r.projection||{},s=g.scale.y||1,c=r.camera?.view,near=c&&c.enabled&&c.height>0&&c.fullHeight>0?c.fullHeight/c.height:1;/* 화면 일부만 크게 비출 때 */tend(k,G(()=>time,performance.now()/1000),g,q.width||1280,q.height||720,s*TALL*(q.tile||34)*(q.zoom||1)*Math.sqrt(1.5)*near,g.position.y,s);}
function hook(){const r=host();if(!r||r.scene===hooked)return;const scene=r.scene,prev=scene.onBeforeRender;scene.onBeforeRender=function(...a){try{prev?.apply(this,a);}finally{try{hostStep(host()||r);}catch(e){fail(e);}}};hooked=scene;}
// ── 탑 완전 3D ── 탑은 영웅 모델을 R1509 의 dress·arm·frame 으로 다룬다. 그 바깥에서 이 몸일 때만 겉칠을 바꾼다
let cam=null,towerLook=null;
function wrapTower(){const B=window[TOWER];if(!B||B.__r1583||typeof B.dress!=='function')return;
 window[TOWER]=Object.freeze({...B,__r1583:true,
  dress(T,model,id){const r=B.dress(T,model,id);try{if(id==='hwando'&&r&&own(model)){const k=dress(T,model,'tower');if(k){towerLook=k;k.body.onBeforeRender=(a,b,c)=>{if(c&&c.isPerspectiveCamera)cam=c;};}}}catch(e){fail(e);}return r;},
  frame(a,st){const r=B.frame(a,st);try{const m=a&&a.inner,k=m&&(looks.get(m)||towerLook&&towerLook.model===m&&towerLook);if(k){last=k;const o=a.obj,el=host()?.renderer?.domElement,H=el?.clientHeight||window.innerHeight||720,W=el?.clientWidth||window.innerWidth||1280,size=m.scale.y*(o.scale.y||1);
    const d=cam?Math.max(.5,Math.hypot(cam.position.x-o.position.x,cam.position.y-o.position.y-1,cam.position.z-o.position.z)):4,px=TALL*size/(2*d*Math.tan((cam?cam.fov:50)*Math.PI/360))*H;tend(k,+a.mixer?.time||0,o,W,H,px*.66,o.position.y,size);}}catch(e){fail(e);}return r;}});}

try{if(active){wrapFetch();wrapApi();}}catch(e){fail(e);}
if(active)(function loop(){try{hook();wrapTower();}catch(e){fail(e);}requestAnimationFrame(loop);})();
window.__STORYWORLD_HWANDO_BODY_R1583__=Object.freeze({revision:REV,glb:GLB,hood:HOOD,on:()=>active,own,sword:()=>active?SWORD:null,set:v=>{G(()=>localStorage.setItem(KEY,v?'on':'off'));return !!v;},look:()=>last,dress:(T,model)=>dress(T,model,'host'),tend,/* R2740: 배치·소환된 환도도 본편과 같은 겉칠을 입는다 */
 pure:Object.freeze({limber,route,servedApi,edgePower,lineScale,lineGap,keenPx,farness,measure,trail,LOOK,EDGE,SMEAR,VERT,FRAG}),
 inspect:()=>({revision:REV,on:active,...stats,where:last?last.where:null,sword:!!(last&&last.sword),edge:last?+last.U.uEdge.value.y.toFixed(3):0,lastError})});
})();
