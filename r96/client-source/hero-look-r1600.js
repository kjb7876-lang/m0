// R1600 3D 영웅 모습 — 새 몸(R1600 GLB)에만 쓰는 재질·먹선·칼 궤적과, 계산기(hero-rig-r1600.js)의 뼈 값을 모델에 옮기는 부분.
//  · 재질: 그림(텍스처) 색을 그대로 살리고 그 위에 왼쪽 위 빛 3단 명암, 구석 그늘, 쇠붙이 광택, 붉은 빛줄기, 가장자리 빛만 얹는다. 장면 조명을 안 받아 어느 맵·탑에서도 같은 색이다.
//  · 대검: 칼날 전체에 흰 테를 두르지 않는다. 베는 순간에만 나아가는 쪽 날이 짧게 빛나고, 칼 면이 바늘처럼 얇게 보일 자리에서는 손안에서 30도 안쪽으로 돌려 면을 보인다.
//  · 먹선: 화면 픽셀 두께로 그린다(멀어도 뭉치지 않고 가까워도 두꺼워지지 않는다). 칼끝에서는 저절로 가늘어진다.
//  · 칼 궤적: 실제 칼날이 지나간 자리만 잇는 붓 자국(최대 불투명도 .6).
//  · 바닥 그림자: 두 장화 밑의 작은 접지 그림자와, 팔다리·대검을 바닥에 눕힌 짧고 옅은 몸 그림자를 한 장에 그린다. 몸 아래 바닥에 깔리므로 장화를 덮지 않는다.
//  · 그리는 차례(본편, opt.over): 하늘 안개 판(r98-sky-haze)은 불투명한 것을 다 그린 뒤 화면 전체를 덮는다 → 몸을 깊이 쓰는 반투명 줄에 세워 안개·바닥 무늬 다음, 이펙트 앞에 그린다(2D 몹과 같은 줄).
//  · 맨손으로 시전하는 영웅(무기 뼈가 없음)은 칼 궤적·칼 면 돌리기가 없고, 대신 닿는 순간에 고유색 빛(그림의 발광 자리)이 밝아진다. 시전 이펙트는 게임의 프레임 시트가 맡는다.
//  게임 상태는 읽지 않는다. 본편은 hero-motion-r1600.js, 탑은 탑 쪽 덧댐이 update 를 부른다.
(()=>{'use strict';
const host=typeof window==='undefined'?globalThis:window;
if(host.__STORYWORLD_HERO_LOOK_R1600__)return;
const {min,max,hypot,exp,PI}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const HEROES=Object.freeze({
 slayer:Object.freeze({rim:[.99,.55,.50],ink:[.075,.028,.030],pale:[.80,.66,.56],glow:[1.25,.16,.12],edge:[1,.88,.78],cool:[.13,.17,.25],lit:[1.13,1.08,1.02],shade:[.60,.55,.62],lift:.30,sat:1.04,
  trail:Object.freeze({r0:.78,r1:1.46,dark:[.30,.01,.02],main:[.90,.06,.08],hot:[1,.82,.70],life:.13,a:.60}),body:Object.freeze({regrip:.115})}),
 // 윤서하: 크림색 긴 외투, 푸른 시계 후광(#78CEFF). 밝은 천이 허옇게 뜨지 않게 밝은 쪽을 눌러 둔다
 seoha:Object.freeze({rim:[.62,.80,.98],ink:[.040,.036,.060],pale:[.34,.47,.62],glow:[.47,.81,1.],cool:[.12,.20,.30],lit:[1.04,1.02,1.00],shade:[.56,.56,.68],lift:.20,sat:1.06,rimK:.36,crown:.34,air:.75/* 긴 머리·후광이 등에 드리운 붙박이 그늘은 머리가 움직이면 어긋난다 → 밝은 외투에서는 거의 뺀다 */,trail:null,tower:Object.freeze({crown:0,rim:[.45,.72,1.],lit:[.76,.72,.67],shade:[.32,.30,.37]})}),
 // 네온: 검은 찢긴 옷과 창날의 청록 번개(#34E6C4). 창은 손안에서 미끄러지므로 궤적은 창날 길이만큼만
 neon:Object.freeze({rim:[.50,.96,.84],ink:[.030,.044,.046],pale:[.40,.64,.58],glow:[.14,1.04,.66],gem:.8,edge:[.80,1.,.94],blade:[.76,.86,1.02,1.18],cool:[.10,.20,.22],lit:[1.10,1.08,1.05],shade:[.55,.60,.64],lift:.30,sat:1.06,rimK:.50,crown:.30,
  trail:Object.freeze({r0:.64,r1:1.16,dark:[.01,.15,.13],main:[.08,.88,.68],hot:[.80,1.,.94],life:.12,a:.60}),tower:Object.freeze({crown:0,lift:.20,rim:[.30,.95,.75],lit:[1.02,1.,.96],shade:[.44,.49,.52]})}),
  // 미카엘라: 흰 갑옷과 검은 외투, 분홍 하트(#FF5FA8). 지팡이는 베는 날이 아니라 궤적·날 빛이 없고, 자루가 둥글어 하트의 넓은 면을 보는 쪽으로 크게 돌릴 수 있다
  michaela:Object.freeze({rim:[.98,.66,.82],ink:[.052,.030,.046],pale:[.80,.56,.68],glow:[1.25,.34,.72],gem:.9,cool:[.17,.17,.28],lit:[1.00,.985,.985],shade:[.55,.55,.66],lift:.20,sat:1.06,rimK:.34,crown:.32,trail:null,wand:true,turn:1.25,body:Object.freeze({coat:Object.freeze({stiff:[200,150,120,100],g:6.4})})/* 두꺼운 외투: 밑단이 안으로 말리지 않고 치마폭처럼 벌어진다 */,reach:[-.20,.58],tower:Object.freeze({crown:0,rim:[.95,.50,.72],lit:[.74,.70,.71],shade:[.32,.29,.36]})}),
  // 라우렌: 자주색 긴 외투와 강철 판금, 보랏빛 룬 건틀릿과 창날(#C8A0DF). 넓게 베는 창이라 궤적을 조금 길게 남긴다
  lauren:Object.freeze({rim:[.80,.64,1.],ink:[.042,.026,.054],pale:[.70,.57,.82],glow:[.66,.27,1.18],gem:.9,edge:[.95,.88,1.],blade:[.76,.86,1.02,1.18],cool:[.14,.14,.26],lit:[1.10,1.06,1.06],shade:[.56,.54,.66],lift:.26,sat:1.06,rimK:.44,crown:.30,
   trail:Object.freeze({r0:.62,r1:1.16,dark:[.07,.01,.16],main:[.50,.17,.94],hot:[.95,.86,1.],life:.14,a:.60}),body:Object.freeze({coat:Object.freeze({stiff:[260,220,200,180],g:9,cone:[46,28,24,20]})/* 빳빳한 긴 외투: 엉덩이께에서 부풀지 않고 밑단까지 곧게 퍼진다. 앞자락이 옆으로 누우면 둥근 막대처럼 보여 들리는 각을 줄임 */}),tower:Object.freeze({crown:0,lift:.18,rim:[.62,.42,.98],lit:[1.00,.96,.97],shade:[.44,.42,.52]})}),
  // 헌터: 검은 가죽과 핏빛 문양(#E0202C), 왼손의 긴 활. 활은 베는 날이 아니라 궤적이 없다. 휘는 활은 몸과 같은 뼈대의 메시라 따로 돌리지 않는다
  hunter:Object.freeze({rim:[.98,.60,.55],ink:[.050,.024,.028],pale:[.96,.88,.78]/* 핏빛 이펙트 속에서 몸이 묻히지 않게 바깥 테는 상아색 */,glow:[1.25,.16,.14],gem:.9,cool:[.13,.16,.24],lit:[1.20,1.09,1.05],shade:[.58,.55,.64],lift:.36,sat:1.24,rimK:.46,crown:.42,trail:null,body:Object.freeze({flow:true,regrip:.05,near:.30,coat:Object.freeze({stiff:[200,150,120,100],g:6.4})}),tower:Object.freeze({crown:0,lift:.20,rim:[.98,.40,.38],lit:[1.02,.98,.96],shade:[.44,.42,.50]})})});
// 본편 카메라 쪽(세계 축): 위로 30도, 대각선 45도
const ISO=Object.freeze([Math.cos(PI/6)*Math.SQRT1_2,.5,Math.cos(PI/6)*Math.SQRT1_2]);
const VS=`#include <common>
#ifndef R16U
#define R16U 1.
#endif
#include <uv_pars_vertex>
#include <skinning_pars_vertex>
varying vec3 vR16n;varying vec3 vR16v;varying float vR16y;
#ifdef BLADE
varying vec2 vR16b;varying float vR16e;
#endif
void main(){
#include <uv_vertex>
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
vR16n=normalize(transformedNormal);vR16v=-mvPosition.xyz;vR16y=(modelMatrix*vec4(transformed,1.)).y;
#ifndef BLADE
{// 뒤집혀 보이는 면(외투 안감의 뒷면)은 깊이만 2cm 뒤로 물린다: 겉천이 늘 이겨 안감 색이 점으로 새지 않는다
vec3 e=isOrthographic?vec3(0.,0.,1.):normalize(vR16v);float r16Behind=smoothstep(.05,.35,-dot(vR16n,e));vec4 q=projectionMatrix*vec4(mvPosition.xyz-e*(.02*R16U*length(modelViewMatrix[0].xyz)*r16Behind),1.);gl_Position.z=q.z/q.w*gl_Position.w;}
#endif
#ifdef BLADE
vR16b=position.xy*BLADE;vR16e=normal.x;
#endif
}`;
const FS=`uniform vec3 diffuse;uniform vec3 emissive;uniform float opacity;
uniform float uGlow;uniform vec3 uRim,uGlowC,uLit,uShade;uniform vec4 uTone;uniform vec3 uFoot;uniform vec4 uCool;uniform float uCrown,uAir,uGem;
#ifdef BLADE
uniform vec2 uEdge;uniform vec3 uEdgeC;uniform vec4 uEdgeR;varying vec2 vR16b;varying float vR16e;
#endif
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <emissivemap_pars_fragment>
#include <roughnessmap_pars_fragment>
varying vec3 vR16n;varying vec3 vR16v;varying float vR16y;
vec3 enc(vec3 c){return mix(1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
void main(){
 vec3 own=enc(diffuse);vec3 orm=vec3(1.,.8,0.);vec3 em=vec3(0.);
#ifdef USE_MAP
 own*=enc(texture2D(map,vMapUv).rgb);
#endif
#ifdef USE_ROUGHNESSMAP
 orm=texture2D(roughnessMap,vRoughnessMapUv).rgb;
#endif
#ifdef USE_EMISSIVEMAP
 em=enc(texture2D(emissiveMap,vEmissiveMapUv).rgb);
#endif
 vec3 n=normalize(vR16n);vec3 v=isOrthographic?vec3(0.,0.,1.):normalize(vR16v);if(!gl_FrontFacing&&dot(n,v)<0.)n=-n;/* 뒤집힌 가는 면은 법선이 보는 쪽을 가리키면 그대로 둔다(천에 어두운 실선이 생기지 않는다) */
 float leg=1.-smoothstep(.45,.95,vR16y-uTone.w);
#ifdef BLADE
 leg=0.;
#endif
 float l=dot(own,vec3(.2126,.7152,.0722));own=mix(own,sqrt(max(own,0.)),uTone.x+uCool.w*leg*(1.-smoothstep(.20,.46,l)));/* 다리 쪽은 어두운 천만 밝힌다 */l=dot(own,vec3(.2126,.7152,.0722));own=max(mix(vec3(l),own,uTone.y),0.);
 vec3 L=normalize(vec3(-.48,.66,.58));float key=dot(n,L),aa=min(.2,.3*fwidth(key));
 float ao=mix(orm.r,1.,uAir*smoothstep(.16,.36,l));key-= (1.-ao)*.55;
 float band=.5*smoothstep(-.20-aa,.04+aa,key)+.5*smoothstep(.32-aa,.58+aa,key);
 float metal=orm.b,gl=1.-orm.g;
#ifdef BLADE
 metal*=.5;gl*=.6;own*=1.-.70*smoothstep(.10,.42,abs(vR16e));/* 칼 면은 잿빛 쇠로 가라앉힌다. 밝은 것은 아래의 날 빛 하나 */
#endif
 vec3 c=own*mix(uShade,uLit,band)*mix(.62,1.,ao)*(1.-.30*metal);
vec3 h=normalize(L+v);float nh=max(dot(n,h),0.);
 // 쇠: 하늘(위)·땅(아래) 사이 어두운 띠가 있는 반사 + 또렷한 빛점
 vec3 r=reflect(-v,n);float sky=smoothstep(.05,.75,r.y)-.55*smoothstep(-.35,-.02,r.y)*smoothstep(.30,.02,r.y);
 c+=metal*(own*.55+.07)*sky*(.35+gl);c+=(metal*.50+.05)*(own*.4+.6)*(smoothstep(.0,1.,pow(nh,mix(10.,90.,gl)))*(.25+gl*.9));
 float edge=1.-clamp(abs(dot(n,v)),0.,1.),side=smoothstep(-.35,.6,dot(normalize(n.xy+vec2(1e-5)),normalize(vec2(-.62,.78))));
 c+=uRim*pow(edge,2.6)*side*uTone.z*mix(.55,1.,ao);
 c+=uRim*pow(edge,1.7)*mix(.45,1.,side)*uCrown*smoothstep(1.12,1.40,vR16y-uTone.w)*mix(.5,1.,ao);/* 머리·어깨 역광: 어두운 바닥에 묻히지 않게 */
 c+=uCool.rgb*pow(edge,2.2)*(1.-side)*leg*mix(.5,1.,ao)*(1.-smoothstep(.10,.34,max(own.r,max(own.g,own.b))-min(own.r,min(own.g,own.b))));/* 뒤쪽 다리: 차갑고 약한 가장자리 빛 */
 c*=mix(vec3(1.),uFoot,1.-smoothstep(0.,.30,(vR16y-uTone.w)));
 float e=max(em.r,max(em.g,em.b));vec3 gc=mix(uGlowC*(.55+.6*e),own*1.12,uGem*smoothstep(.30,.75,max(own.r,max(own.g,own.b))));c=mix(c,gc,clamp(e*uGlow*1.1,0.,.92));c+=uGlowC*e*e*uGlow*.35*(1.-.55*uGem);
 if(uGem>0.){float mg=max(c.r,max(c.g,c.b));c=mix(c,c/max(mg,1.),e);}/* 등불 유리: 칠한 밝고 어두움을 살리고, 밝아져도 고유색이 옆 색으로 넘어가지 않게 */
 c+=enc(emissive);
#ifdef BLADE
 // 나아가는 쪽 날(깎인 면)만, 칼 뿌리에서 자라 끝으로 가며 가늘어지는 빛
 float lead=smoothstep(.10,.55,vR16e*uEdge.x)*step(0.,vR16b.x*uEdge.x)*smoothstep(uEdgeR.x,uEdgeR.y,vR16b.y)*(1.-.75*smoothstep(uEdgeR.z,uEdgeR.w,vR16b.y));c=mix(c,uEdgeC,clamp(lead*uEdge.y,0.,1.)*.9);
#endif
 c=min(c,.80)+.16*(1.-exp(-max(c-.80,0.)/.16));/* 밝은 끝은 부드럽게 눌러 새하얗게 날아가지 않는다 */
 gl_FragColor=vec4(dec(clamp(c,0.,1.)),opacity);
#include <colorspace_fragment>
}`;
const V3=(T,a)=>new T.Vector3(a[0],a[1],a[2]);
// 휴대폰·낮은 사양: 그림을 반으로 줄여 올린다(그래픽 메모리 1/4)
function halve(t){const m=t&&t.image,w=m&&m.width,h=m&&m.height;if(!(w>512)||t.userData.r1600Half||typeof document==='undefined')return;const c=document.createElement('canvas');c.width=w>>1;c.height=h>>1;const x=c.getContext('2d');if(!x)return;x.imageSmoothingQuality='high';x.drawImage(m,0,0,c.width,c.height);t.image=c;t.userData.r1600Half=true;t.needsUpdate=true;m.close?.();}
function uniforms(T,base,tune){const cfg=tune?{...base,...tune}:base;return{uGlow:{value:1},uRim:{value:V3(T,cfg.rim)},uGlowC:{value:V3(T,cfg.glow)},uLit:{value:V3(T,cfg.lit)},uShade:{value:V3(T,cfg.shade)},uTone:{value:new T.Vector4(cfg.lift,cfg.sat,cfg.rimK??.42,0)},uFoot:{value:V3(T,cfg.foot||[.90,.89,.93])},uCool:{value:new T.Vector4(...(cfg.cool||[0,0,0]),cfg.legLift??.14)},uEdge:{value:new T.Vector2(1,0)},uEdgeC:{value:V3(T,cfg.edge||[1,.9,.82])},uEdgeR:{value:new T.Vector4(...(cfg.blade||[.18,.62,1.12,1.50]))},uCrown:{value:cfg.crown??0},uAir:{value:cfg.air??0},uGem:{value:cfg.gem??0},uPx:{value:new T.Vector2(.002,.002)}};}
// 재질: 받은 표준 재질 물건을 그대로 두고(투명도·고유색 빛을 다른 덧댐이 계속 만질 수 있게) 셰이더 글만 통째로 바꾼다
function dress(m,U,blade=0,unit=1){m.defines={...m.defines,R16U:unit.toFixed(5)};if(blade)m.defines.BLADE=blade.toFixed(12);m.side=0;/* 앞면만: 안감은 따로 뒤집어 둔 면이 있다. 뒷면까지 그리면 겉천에 검은 점이 찍힌다 */m.emissive?.setRGB?.(0,0,0);m.emissiveIntensity=1;/* 붉은 빛줄기는 그림(emissiveMap)과 uGlow 로만. emissive 값은 다른 덧댐이 더하는 고유색 몸 빛 자리 */m.forceSinglePass=true;m.alphaTest=0;m.onBeforeCompile=s=>{for(const k in U)s.uniforms[k]=U[k];s.vertexShader=VS;s.fragmentShader=FS;};m.customProgramCacheKey=()=>'r1600-look-v6'+(blade?'-blade':'');m.userData.r1600=true;m.needsUpdate=true;return m;}
// 모델 파일은 꼭짓점 자리를 잘게 눌러 담고(1/16384) 물체 배율로 되돌린다 → 몸 길이로 적은 물림 값은 그 배율만큼 키워야 실제 길이가 된다.
// 안 하면 물림이 0 이나 마찬가지라 껍질이 머리카락·허리 앞까지 나와 테두리 색으로 덮는다
const unitOf=m=>1/(Math.abs(m.scale.y)||1);
// 먹선 껍질: 화면에서 px 만큼 부풀린 뒷면. 갈라진 꼭짓점은 같은 자리끼리 법선을 합쳐 틈이 없다
// three 는 뒷면 재질(FLIP_SIDED)에서 법선을 한 번 뒤집는다 → 되돌려야 선이 몸 바깥으로 간다(안 그러면 둘레가 끊기고 옷 안자락이 까맣게 덮임)
// push: 껍질을 카메라에서 이만큼(모델 길이) 뒤로 물린다. 앞뒤가 그보다 벌어진 자리에만 몸 안쪽 선이 생겨 잔주름마다 선이 서지 않는다
// r16Out.w: 가는 부분(시위 1, 화살 .5)은 선을 줄인다. 시위 둘레에 선이 다 붙으면 멀리서 굵은 막대로 보인다
const SVS=(px,push,unit=1,slim=1)=>`#include <common>
#include <skinning_pars_vertex>
attribute vec4 r16Out;uniform vec2 uPx;
void main(){vec3 objectNormal=r16Out.xyz;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
#ifdef FLIP_SIDED
transformedNormal=-transformedNormal;
#endif
vec2 q=(projectionMatrix*vec4(transformedNormal,0.)).xy/uPx;float L=length(q);
gl_Position.xy+=(L>1e-5?q/L*min(1.,L*1e3):vec2(0.))*(1.-${slim.toFixed(2)}*r16Out.w)*uPx*${px.toFixed(3)}*gl_Position.w;vec4 deep=projectionMatrix*vec4(mvPosition.xyz+(isOrthographic?vec3(0.,0.,-1.):normalize(mvPosition.xyz))*${(push*unit).toFixed(5)}*length(modelViewMatrix[1].xyz),1.);gl_Position.z=deep.z/deep.w*gl_Position.w;}`;
// 뼈 이름으로 가는 부분을 찾는다: 이어진 조각 가운데 시위 뼈에 매인 꼭짓점이 있으면 그 조각 전체(끝은 활대 뼈에 매여 있다)
function slender(mesh,id,k){const B=mesh.skeleton?.bones,J=mesh.geometry.attributes.skinIndex,W=mesh.geometry.attributes.skinWeight,ix=mesh.geometry.index;if(!B||!J||!W||!ix)return null;const at=n=>B.findIndex(b=>b.name===n),nock=at('Nock'),arrow=at('Arrow');if(nock<0)return null;
 const up=Int32Array.from({length:k},(_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;},w=new Float32Array(k);for(let i=0;i<ix.count;i+=3){const a=find(id[ix.getX(i)]);up[find(id[ix.getX(i+1)])]=a;up[find(id[ix.getX(i+2)])]=a;}
 for(let i=0;i<id.length;i++)if(W.getX(i)>.5){const b=J.getX(i),v=b===nock?1:b===arrow?.5:0;if(v){const r=find(id[i]);w[r]=max(w[r],v);}}return i=>w[find(id[i])];}
function outNormals(T,mesh){const g=mesh.geometry;if(g.attributes.r16Out)return;const p=g.attributes.position,n=g.attributes.normal,N=p.count,I=p.isInterleavedBufferAttribute,B=I?p.data.array:p.array,st=I?p.data.stride:p.itemSize,of=I?p.offset:0,small=B instanceof Int16Array||B instanceof Uint16Array,at=new Map(),id=new Uint32Array(N),sum=new Float64Array(N*3);let k=0;
 for(let i=0;i<N;i++){const a=i*st+of,h=small?((B[a]+65536)*131072+B[a+1]+65536)*131072+B[a+2]+65536:B[a]+','+B[a+1]+','+B[a+2];let j=at.get(h);if(j===undefined){j=k++;at.set(h,j);}id[i]=j;sum[j*3]+=n.getX(i);sum[j*3+1]+=n.getY(i);sum[j*3+2]+=n.getZ(i);}
 const thin=slender(mesh,id,k),o=new Int8Array(N*4);for(let i=0;i<N;i++){const j=id[i]*3,f=127/(hypot(sum[j],sum[j+1],sum[j+2])||1);o[i*4]=Math.round(sum[j]*f);o[i*4+1]=Math.round(sum[j+1]*f);o[i*4+2]=Math.round(sum[j+2]*f);if(thin)o[i*4+3]=Math.round(thin(i)*127);}
 g.setAttribute('r16Out',new T.BufferAttribute(o,4,true));}
function shell(T,mesh,U,rgb,px,order,push,name,slim=1){outNormals(T,mesh);const m=new T.ShaderMaterial({side:T.BackSide,uniforms:{uPx:U.uPx,uC:{value:V3(T,rgb)},uA:{value:1}},vertexShader:SVS(px,push,unitOf(mesh),slim),fragmentShader:`uniform vec3 uC;uniform float uA;
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
void main(){gl_FragColor=vec4(dec(uC),uA);
#include <colorspace_fragment>
}`});
 m.userData.r1305Ink=true;m.userData.r1600=true;const s=mesh.isSkinnedMesh?new T.SkinnedMesh(mesh.geometry,m):new T.Mesh(mesh.geometry,m);s.name=name;if(mesh.isSkinnedMesh){s.bind(mesh.skeleton,mesh.bindMatrix);s.bindMode=mesh.bindMode;}s.frustumCulled=false;s.castShadow=s.receiveShadow=false;s.position.copy(mesh.position);s.quaternion.copy(mesh.quaternion);s.scale.copy(mesh.scale);s.renderOrder=mesh.renderOrder+order;s.layers.mask=mesh.layers.mask;s.userData.r1055Skip=s.userData.r451=true;mesh.parent.add(s);return s;}
// ── 칼 궤적 ── 칼날 안쪽·끝 두 점의 지난 자리를 이어 만든 띠(세계 좌표, 모델 크기 1)
function makeTrail(T,cfg,layers){const N=48,SUB=8,M=N*SUB,pos=new Float32Array(M*2*3),uv=new Float32Array(M*2*2),idx=[];for(let i=0;i<M-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(35048));g.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(35048));g.setIndex(idx);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,uniforms:{uD:{value:V3(T,cfg.dark)},uM:{value:V3(T,cfg.main)},uH:{value:V3(T,cfg.hot)},uA:{value:cfg.a},uS:{value:0}},
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 uD,uM,uH;uniform float uA,uS;varying vec2 vU;
float h1(float n){return fract(sin(n*91.345+uS)*47453.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
vec3 dec(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}
void main(){float u=clamp(vU.x,0.,1.),v=clamp(vU.y,0.,1.);
 // 붓 자국: 짙은 것은 칼끝이 지나간 좁은 띠뿐이고 안쪽은 엷은 번짐, 꼬리는 결이 갈라지며 마른다
 float hair=.50*n1(v*22.+u*1.3)+.32*n1(v*57.+9.-u*2.)+.18*n1(v*130.+3.);
 float tip=smoothstep(.56,.90,v)*(1.-smoothstep(.965,1.,v)),wash=.15*smoothstep(.0,.55,v)*(1.-smoothstep(.20,.70,u));
 float dry=mix(-.25,.92,smoothstep(.0,.95,u)),bristle=smoothstep(dry-.10,dry+.14,hair*.72+.34*tip);
 float a=(tip+wash*(1.-tip))*bristle*(1.-smoothstep(.62,1.,u));
 float hot=smoothstep(.80,.95,v)*(1.-smoothstep(.0,.30,u));vec3 c=mix(uM,uD,smoothstep(.10,.80,u+.30*(1.-v)));c=mix(c,uH,hot*.80);
 gl_FragColor=vec4(dec(c),a*uA);if(gl_FragColor.a<.004)discard;
#include <colorspace_fragment>
}`});
 const mesh=new T.Mesh(g,m);mesh.name='r1600-blade-trail';mesh.frustumCulled=false;mesh.renderOrder=3;mesh.userData.r1055Skip=mesh.userData.r451=mesh.userData.r1600Trail=true;mesh.visible=false;if(layers!==undefined)mesh.layers.mask=layers;
 const pts=[];let k=0,live=0;
 return{mesh,pts,push(a,b,t,w){pts.push({a:[...a],b:[...b],t,w});while(pts.length>N)pts.shift();},clear(){pts.length=0;mesh.visible=false;},seed(){m.uniforms.uS.value=(m.uniforms.uS.value+1.7)%50;},
  draw(now,life){while(pts.length&&now-pts[0].t>life*1.05)pts.shift();const n=pts.length;live=0;for(const p of pts)live=max(live,p.w);if(n<3||live<=.02){mesh.visible=false;return;}
   let q=0;const cr=(p0,p1,p2,p3,u,i)=>{const a=p1[i],b=(p2[i]-p0[i])*.5,c=p0[i]-2.5*p1[i]+2*p2[i]-.5*p3[i],d=1.5*(p1[i]-p2[i])+.5*(p3[i]-p0[i]);return a+u*(b+u*(c+u*d));};
   for(let i=n-1;i>0;i--){const P=pts[min(n-1,i+1)],A=pts[i],B=pts[i-1],Q=pts[max(0,i-2)];for(let s=0;s<SUB;s++){const u=s/SUB,o=q*6,e=q*4,age=(now-(A.t+(B.t-A.t)*u))/life,w=A.w+(B.w-A.w)*u;
     for(let c=0;c<3;c++){const y=cr(P.b,A.b,B.b,Q.b,u,c),x0=cr(P.a,A.a,B.a,Q.a,u,c),f=clamp(age,0,1)*.35+(1-w)*.65;/* 늙거나 느린 자리는 칼끝 쪽으로 좁아진다 */pos[o+c]=x0+(y-x0)*f;pos[o+3+c]=y;}
     uv[e]=uv[e+2]=max(age,1-w);uv[e+1]=0;uv[e+3]=1;q++;}}
   g.setDrawRange(0,max(0,(q-1)*6));g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true;mesh.visible=q>2;}};}
// 궤적이 없는 영웅: 부르는 쪽이 구별하지 않아도 되게 빈 물건을 준다
function noTrail(T){const mesh=new T.Object3D();mesh.name='r1600-no-trail';mesh.visible=false;return{mesh,pts:[],push(){},clear(){mesh.visible=false;},seed(){},draw(){}};}
// ── 바닥 그림자 ── 그림자 한 토막 = 바닥에 누운 알약꼴 [ax,az,bx,bz,굵기,번짐,진하기,0]. 앞의 둘은 두 장화, 나머지는 몸·팔다리·대검
const ORDER=Object.freeze({ring:-13,shade:-12,body:-9}),CAPS=16,SHADE=Object.freeze({max:.60,cast:.34,foot:.60,gone:.30});
// 본편 빛은 왼쪽 위 앞에서 온다: 키 1에 화면 오른쪽 .50, 뒤쪽 .10 으로 눕는 그림자(세계 축. 카메라가 45도 돌아 있다). 뒤로 많이 눕히면 몸에 가려 안 보인다
const LIGHT=Object.freeze([(.50-.10)*Math.SQRT1_2,-(.50+.10)*Math.SQRT1_2]);
const LIMBS=[['Shin_L','Foot_L',.055],['Shin_R','Foot_R',.055],['Thigh_L','Shin_L',.080],['Thigh_R','Shin_R',.080],['Pelvis','Spine_Chest',.150],['Neck','Head',.095],['Arm_L','Forearm_L',.055],['Arm_R','Forearm_R',.055],['Forearm_L','Weapon_Socket_L',.045],['Forearm_R','Weapon_Socket_R',.045]];
function makeShade(T,rig,cfg,light,layers){const list=new Float32Array(CAPS*8),A=[],B=[];for(let i=0;i<CAPS;i++){A.push(new T.Vector4());B.push(new T.Vector4());}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,defines:{CAPS},uniforms:{uP:{value:A},uQ:{value:B},uN:{value:0},uA:{value:1},uBox:{value:new T.Vector4(0,0,1,1)},uMax:{value:SHADE.max},uCast:{value:SHADE.cast}},
  vertexShader:'uniform vec4 uBox;varying vec2 vP;void main(){vP=uBox.xy+position.xz*uBox.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(vP.x,0.,vP.y,1.);}',
  fragmentShader:`uniform vec4 uP[CAPS];uniform vec4 uQ[CAPS];uniform int uN;uniform float uA,uMax,uCast;varying vec2 vP;
void main(){float foot=1.,body=1.;for(int i=0;i<CAPS;i++){if(i>=uN)break;vec4 p=uP[i],q=uQ[i];vec2 d=p.zw-p.xy,w=vP-p.xy;float t=clamp(dot(w,d)/max(dot(d,d),1e-6),0.,1.),r=length(w-d*t)-q.x;float c=(1.-smoothstep(-q.y,q.y,r))*q.z;if(i<2)foot*=1.-c;else body*=1.-c;}
 float a=1.-foot*(1.-uCast*(1.-body));a=min(a,uMax)*uA;if(a<.004)discard;gl_FragColor=vec4(.010,.007,.014,a);
#include <colorspace_fragment>
}`});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3));g.setIndex([0,2,1,0,3,2]);
 const mesh=new T.Mesh(g,m);mesh.name='r1600-floor-shade';mesh.frustumCulled=false;mesh.renderOrder=ORDER.shade;mesh.userData.r1055Skip=mesh.userData.r451=true;if(layers!==undefined)mesh.layers.mask=layers;
 const ix=rig.ix,limbs=LIMBS.map(([a,b,r])=>[ix[a],ix[b],r]),o=[0,0,0],q=[0,0,0],e=[0,0,0];
 const self={mesh,list,count:0,max:SHADE.max,cast:SHADE.cast,light,
  // floor: 바닥 높이(모델 크기 1). 자리는 영웅 발밑(rig.root)에서 잰 세계 방향 값이다
  fit(floor=0){const R=rig.root,[lx,lz]=self.light;let n=0,x0=9,x1=-9,z0=9,z1=-9;
   const put=(ax,az,bx,bz,r,soft,a)=>{const k=n*8;list[k]=ax;list[k+1]=az;list[k+2]=bx;list[k+3]=bz;list[k+4]=r;list[k+5]=soft;list[k+6]=a;list[k+7]=0;A[n].set(ax,az,bx,bz);B[n].set(r,soft,a,0);n++;const g=r+soft;x0=min(x0,ax-g,bx-g);x1=max(x1,ax+g,bx+g);z0=min(z0,az-g,bz-g);z1=max(z1,az+g,bz+g);};
   for(const f of rig.feet){/* 앞꿈치가 닿아 있으면 진하고, 뒤꿈치가 들리면 앞꿈치로 모이고, 발이 뜨면 번지며 사라진다 */rig.at(f.i,f.ball,o);rig.at(f.i,null,q);let dx=o[0]-q[0],dz=o[2]-q[2];const d=hypot(dx,dz)||1;dx/=d;dz/=d;const h=max(0,o[1]-floor),u=clamp(h/SHADE.gone,0,1),heel=clamp(1-(q[1]-floor-h-rig.ankle)/.13,0,1),bx=o[0]-R.x,bz=o[2]-R.z,back=.055+(d+.03)*heel;
    put(bx-dx*back,bz-dz*back,bx+dx*.075,bz+dz*.075,.052*(1+u),.072+.14*u,SHADE.foot*(1-u)*(1-u));}
   {/* 몸 바로 밑 그늘: 외투 자락과 다리에 가려 어두운 자리 */const a=rig.feet[0].out,b=rig.feet[1].out,c=Math.cos(R.yaw),s=Math.sin(R.yaw),ax=c*a[0]+s*a[2],az=-s*a[0]+c*a[2],bx=c*b[0]+s*b[2],bz=-s*b[0]+c*b[2],mx=(ax+bx)/2,mz=(az+bz)/2;put(mx+(ax-mx)*.45,mz+(az-mz)*.45,mx+(bx-mx)*.45,mz+(bz-mz)*.45,.11,.17,.85*(R.dead?0:1));}
   const cast=(a,b,r,w)=>{const ha=max(0,a[1]-floor),hb=max(0,b[1]-floor);put(a[0]-R.x+lx*ha,a[2]-R.z+lz*ha,b[0]-R.x+lx*hb,b[2]-R.z+lz*hb,r,.035+.055*(ha+hb),w);};
   for(const [a,b,r] of limbs){rig.at(a,null,o);rig.at(b,null,q);cast(o,q,r,1);}
   if(ix.Weapon!==undefined){const r=cfg.reach||REACH;rig.blade(o,r[0]);rig.blade(e,r[1]);cast(o,e,.045,.85);}/* 외투 자락: 골반에서 무릎 높이까지 넓게 */rig.at(limbs[4][0],null,o);q[0]=(o[0]+R.x)*.5;q[1]=floor+max(.02,(o[1]-floor)*.42);q[2]=(o[2]+R.z)*.5;cast(o,q,.15,.9);
   self.count=n;m.uniforms.uN.value=n;m.uniforms.uBox.value.set((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2);}};
 return self;}
// 칼의 두 축(날 쪽 x, 면 쪽 z)을 세계 방향으로
const REACH=[.05,1.16];/* 그림자를 드리우는 무기 길이(손잡이부터) */
function swordAxes(rig,ex,ez){const Q=rig.GQ,k=rig.ix.Weapon*4,x=Q[k],y=Q[k+1],z=Q[k+2],w=Q[k+3],c=Math.cos(rig.root.yaw),s=Math.sin(rig.root.yaw),put=(o,a,b,d)=>{o[0]=c*a+s*d;o[1]=b;o[2]=c*d-s*a;};put(ex,1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y));put(ez,2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y));}
// 이어 베기 획마다 닿는 순간의 칼 축(몸이 앞(+z)을 볼 때). 칼을 드는 동안 미리 그쪽으로 돌려 두어 닿는 순간에 면이 보이게 한다. 동작 파일마다 한 번만 잰다
const contacts=new Map();
function contactAxes(RIG,motion){if(contacts.has(motion.hero))return contacts.get(motion.hero);const out=[],R=RIG.create(motion.def,motion,{}),I={x:0,y:0,z:0,yaw:0,moving:false,vel:[0,0]},dt=motion.stroke/30;for(let i=0;i<4;i++)R.step(dt,I);
 for(let k=0;k<=motion.strokes;k++){I.attack={id:k+1,lead:motion.hit,cd:motion.stroke};let a=null;for(let i=0;i<30;i++){R.step(dt,I);if(!a&&R.state.t>=motion.hit+.02){a=[[0,0,0],[0,0,0]];swordAxes(R,a[0],a[1]);}}out[k%motion.strokes]=a;}contacts.set(motion.hero,out);return out;}
// ── 모델에 붙이기 ── model: GLTFLoader 의 scene(또는 그 묶음), motion: ArrayBuffer
function mount(T,model,motionBuf,id,opt={}){const cfg=HEROES[id],RIG=host.__STORYWORLD_HERO_RIG_R1600__;if(!cfg||!RIG)throw Error('R1600 hero '+id);const motion=RIG.readMotion(motionBuf);if(motion.hero!==id)throw Error('R1600 motion hero');
 const meshes=[];model.traverse(o=>{if(o.isMesh&&/-r1600$/.test(o.name))meshes.push(o);});const skins=meshes.filter(m=>m.isSkinnedMesh);if(!skins.length)throw Error('R1600 body');
 // 뼈: 순서와 쉬는 자세는 동작 파일에 적힌 것을 쓴다(그 사이 예전 믹서가 뼈를 움직였어도 상관없다)
 const have=new Map();for(const m of skins)for(const b of m.skeleton.bones)have.set(b.name,b);const def=motion.def,bones=def.names.map(n=>have.get(n));if(bones.some(b=>!b))throw Error('R1600 bones');
 const rig=RIG.create(def,motion,opt.rig||cfg.body||{}),U=uniforms(T,cfg,opt.tune),mats=[],shells=[],sources=[],swords=[],held=rig.ix.Weapon!==undefined,armed=held&&!!cfg.trail,wand=held&&!!cfg.wand,touch=armed||wand?contactAxes(RIG,motion):null;
 for(const m of meshes){m.frustumCulled=false;m.userData.r1055Skip=m.userData.r451=true;const src=Array.isArray(m.material)?m.material[0]:m.material;if(m.isSkinnedMesh&&!/-body-r1600$/.test(m.name)){/* 휘는 활: 공용 3D 영웅은 뼈 없는 메시만 무기로 센다 → 받은 재질에 같은 표시와 쇠 값을 단다(그리는 셰이더는 이 값을 쓰지 않아 모습은 그대로) */src.userData.r1305Weapon=true;src.metalness=.65;src.roughness=.25;}if(opt.half)for(const k of ['map','emissiveMap','roughnessMap'])halve(src[k]);const mat=opt.over?src.clone():src;sources.push(src);if(opt.over){/* 받은 재질은 공용 3D 영웅이 장면마다 투명도·줄을 고쳐 적으므로 그대로 두고, 내 복사본을 입힌다 */m.material=mat;m.renderOrder=ORDER.body;}dress(mat,U,m.isSkinnedMesh||wand?0:m.scale.x,unitOf(m));mat.transparent=!!opt.over;mat.depthWrite=true;mat.name=id+(/-body-r1600$/.test(m.name)?'_MatBody':'_MatDark');/* 밖에서 어느 영웅의 모델인지 이름으로 알아본다(무기는 원래 모델의 이름을 이어받음) */mats.push(mat);shells.push(shell(T,m,U,cfg.ink,1.35,-1,.024,'r1305-ink-shell'),...(opt.pale===false||!m.isSkinnedMesh?[]:[shell(T,m,U,cfg.pale,2.25,-2,.096,'r1600-pale-shell',.75)]));if(!m.isSkinnedMesh)for(const o of [m,...shells.slice(-1)])swords.push([o,o.quaternion.clone()]);}
 const trail=armed?makeTrail(T,cfg.trail,meshes[0].layers.mask):noTrail(T),shade=opt.over||opt.light?makeShade(T,rig,cfg,opt.light||LIGHT,meshes[0].layers.mask):null,b0=[0,0,0],b1=[0,0,0],p1=[0,0,0];const spin=new T.Quaternion(),yAxis=new T.Vector3(0,1,0),TURN=cfg.turn||PI/6,SLEW=PI*2.8,ex=[0,0,0],ez=[0,0,0];let now=0,glow=0,last=null,lastStroke='';
 // 칼 면을 보는 쪽으로: 가장 넓게 보이는 각까지, 30도 안에서, 부드럽게
 const face=(dt,s)=>{let a=0;const on=wand&&s.kind!=='dead'||s.kind==='attack'||s.kind==='skill'&&s.clip!=='Dash'||s.kind==='guard'||s.kind==='rec'||s.kind==='idle'&&s.clip!=='calm';if(on){const V=self.view,n=s.kind==='attack'&&s.t<s.lead-.08?touch[s.stroke]:null,X=n?n[0]:ex,Z=n?n[1]:ez,c=n?Math.cos(rig.root.yaw):1,d=n?Math.sin(rig.root.yaw):0,C=[c*V[0]-d*V[2],V[1],d*V[0]+c*V[2]],kx=X[0]*C[0]+X[1]*C[1]+X[2]*C[2],kz=Z[0]*C[0]+Z[1]*C[1]+Z[2]*C[2];a=Math.atan2(kx,kz);if(a>PI/2)a-=PI;else if(a<-PI/2)a+=PI;if(Math.abs(a)>1.40&&a*self.turn<0)a=-a;a=clamp(a,-TURN,TURN);}
  const d=a-self.turn;self.turn+=clamp(d*(1-exp(-dt*24)),-SLEW*dt,SLEW*dt);if(Math.abs(self.turn)<1e-4&&!on)self.turn=0;spin.setFromAxisAngle(yAxis,self.turn);for(const [o,q] of swords)o.quaternion.copy(q).multiply(spin);};
 // 흐려질 때: 몸의 깊이만 먼저 그려, 외투 너머로 다리·안감이 겹쳐 비치지 않고 몸이 한 장으로 옅어진다
 let veils=null;const veil=on=>{if(!on&&!veils)return;veils||=meshes.map((o,i)=>{const m=dress(mats[i].clone(),U,o.isSkinnedMesh||wand?0:o.scale.x,unitOf(o));m.colorWrite=false;m.depthWrite=m.transparent=true;m.opacity=1;m.userData={r1600:true,r1305Ink:true};const v=o.isSkinnedMesh?new T.SkinnedMesh(o.geometry,m):new T.Mesh(o.geometry,m);v.name='r1600-depth-veil';if(o.isSkinnedMesh){v.bind(o.skeleton,o.bindMatrix);v.bindMode=o.bindMode;}v.frustumCulled=v.castShadow=v.receiveShadow=false;v.position.copy(o.position);v.quaternion.copy(o.quaternion);v.scale.copy(o.scale);v.renderOrder=o.renderOrder-3;v.layers.mask=o.layers.mask;v.userData.r1055Skip=v.userData.r451=true;o.parent.add(v);if(!o.isSkinnedMesh)swords.push([v,(swords.find(s=>s[0]===o)||[0,o.quaternion])[1].clone()]);return v;});for(const v of veils){v.visible=on;/* 탑 카메라가 옅어질 때마다 영웅 안 모든 재질의 깊이 쓰기를 끈다 */if(on)v.material.depthWrite=v.material.transparent=true;}};
 const self={id,rig,meshes,shells,mats,sources,uniforms:U,trail,shade,cfg,bones,turn:0,view:[...ISO],
  // 뼈 값 옮기기. 뿌리(root)는 묶음 안에서 그대로 두고 회전·자리는 묶음(group)이 맡는다
  apply(){const {LQ,LT}=rig;for(let i=0;i<bones.length;i++){const b=bones[i],k=i*4,j=i*3;b.quaternion.set(LQ[k],LQ[k+1],LQ[k+2],LQ[k+3]);b.position.set(LT[j],LT[j+1],LT[j+2]);}if(rig.bow)bones[rig.ix.Arrow].scale.setScalar(rig.bow.arrow?1:1e-4);/* 메긴 화살은 시위를 쥔 동안만 보인다(날아가는 화살은 게임이 그린다) */},
  // 한 장면: I 는 계산기 입력(세계 자리는 모델 크기 1 기준)
  update(dt,I){if(rig.bow)I.view=self.view;/* 활은 보는 쪽에 맞춰 기울인다 */rig.step(dt,I);self.apply();now+=dt;const s=rig.state,act=s.kind==='attack'||(s.kind==='skill'&&s.clip!=='Dash');
   if(!armed){/* 맨손: 이어 쏘기는 닿는 순간 앞뒤로, 기술은 손이 빠른 동안 밝아진다 */let g=0;if(s.kind==='attack'){const u=s.t-s.lead;g=u<0?clamp(1+u/.10,0,1):exp(-u/.10);}else if(act&&dt>0){for(const a of rig.arms){rig.at(a.h,null,b0);const q=a.was||(a.was=[...b0]);g=max(g,clamp((hypot(b0[0]-q[0]-I.x+(a.ox??I.x),b0[1]-q[1],b0[2]-q[2]-I.z+(a.oz??I.z))/dt-2)/7,0,1));a.was=[...b0];a.ox=I.x;a.oz=I.z;}}
    if(!act)for(const a of rig.arms)a.was=null;if(wand){swordAxes(rig,ex,ez);face(dt,s);}glow+=(g-glow)*(1-exp(-dt*(g>glow?30:5)));U.uGlow.value=(opt.glowBase??.82)+.10*Math.sin(now*2.1)+.85*glow;shade?.fit(rig.root.y||0);return self;}
   rig.blade(b0,cfg.trail.r0);rig.blade(b1,cfg.trail.r1);
   /* 빠르기는 칼 가운데쯤(손잡이에서 1.04)에서 잰 값으로 맞춰 둔 문턱을 쓴다 */const MID=1.04/cfg.trail.r1,fresh=!!last&&!rig.root.jump,d1=[p1[0],p1[1],p1[2]],v=dt>0&&last?hypot(b1[0]-p1[0],b1[1]-p1[1],b1[2]-p1[2])/dt*MID:0;for(let k=0;k<3;k++)p1[k]=b1[k];last=true;swordAxes(rig,ex,ez);{const dx=b1[0]-d1[0],dy=b1[1]-d1[1],dz=b1[2]-d1[2],m=dx*ex[0]+dy*ex[1]+dz*ex[2],sp=act&&dt>0&&fresh?Math.abs(m)/dt*MID:0,e=U.uEdge.value,u=s.kind==='attack'?s.t-s.lead:0,p=clamp((sp-6)/9,0,1)*clamp((u+.12)/.05,0,1)*clamp((.17-u)/.07,0,1);/* 이어 베기는 닿는 순간 앞뒤로만. 다음 칼을 드는 빠른 움직임에는 안 빛난다 */if(Math.abs(m)>1e-4)e.x=m<0?-1:1;e.y+=(p-e.y)*(1-exp(-dt*(p>e.y?45:22)));if(e.y<.004)e.y=0;}face(dt,s);const key=s.kind+s.clip+s.stroke;if(key!==lastStroke){lastStroke=key;trail.seed();}
   if(rig.root.jump)trail.clear();if(dt>0)trail.push(b0,b1,now,act?clamp((v-7)/11,0,1):0);trail.draw(now,cfg.trail.life);
   const g=act?clamp((v-4)/14,0,1):0;glow+=(g-glow)*(1-exp(-dt*(g>glow?26:5)));U.uGlow.value=(opt.glowBase??.82)+.10*Math.sin(now*2.1)+.65*glow;shade?.fit(rig.root.y||0);return self;},
  // 먹선 두께(화면 픽셀 → 잘린 좌표). k 는 화면이 작을 때 줄이는 배율
  screen(w,h,k=1){U.uPx.value.set(2*k/w,2*k/h);},
  fade(a){const solid=a>=.98;veil(!solid&&a>.02);if(opt.over)for(const m of mats){m.opacity=a;m.depthWrite=solid;}if(shade)shade.mesh.material.uniforms.uA.value=a;
   for(const s of shells){const m=s.material,t=!!opt.over||!solid;m.uniforms.uA.value=a;m.depthWrite=solid;if(m.transparent!==t){m.transparent=t;m.needsUpdate=true;}s.visible=a>.25;}if(armed)trail.mesh.material.uniforms.uA.value=cfg.trail.a*a;}};
 return self;}
host.__STORYWORLD_HERO_LOOK_R1600__=Object.freeze({revision:'R1600-look-6',HEROES,ORDER,mount});
})();
