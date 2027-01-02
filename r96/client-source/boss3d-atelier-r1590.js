// R1590 새 3D 보스 — 2D 원화 조각으로 지은 모델과 새 동작을 '살아 있는 그림' 한 장으로 싸움터에 세운다(타락천사 기사, 불면 순환의 뒤틀린 문 last301).
//  · 사용자 2026-12-23: "맵은퀄이괜찮은데 몹과 영웅들모션이 주로문제", "쓰리디로가는데 투디급이미지로", "보스들부터", "타락천사 새 3d퀄리티 좋네 저런식으로하면됨", 결정 카드 '기본으로 켜기'.
//  · 모델: R1395 029 원화에서 뜬 조각을 뼈대에 입힌 GLB(뼈 214개, 동작 9가지). 외부 생성기 없이 스크립트로 지었다. 옷자락과 깃 끝은 여기서 사슬로 흔들린다.
//  · 그리기: 매 장면 작은 그림판에 두 배로 그려 2D 몹과 같은 먹선·한지빛 테·색 거르개·등불빛을 입혀 카드 한 장으로 붙인다. 2D 몸 그림 명령만 빼고 바닥·이펙트·체력 막대·다른 몹은 건드리지 않는다.
//  · 전투 판정·수치·맵·서사는 그대로다. 동작 시각을 엔진의 공격 단계에 맞춰, 엔진이 때리는 순간이 칼이 닿는 순간이다.
//  · 켜고 끄기: R1396 설정 키 하나(storyworld.r1396.mob3d)를 따른다. 정한 적이 없으면 3D, 끄면 바로 2D. 낮은 성능 단계(R1023 0·1)와 사몽·무한생존·무한의 탑은 예전 그대로다.
//  · 모델을 받는 동안, 못 받았을 때, 휘두르는 도중에는 2D 가 그대로 나온다.
//  · 미검증: 실제 그래픽 장치와 휴대폰 실기기 프레임, 자연 플레이(헤드리스 소프트웨어 렌더만).
/* R1590 보스 붓질 재질 — 뷰어와 게임이 같이 쓴다. 그림(atlas) × 꼭짓점 그늘 × 위 왼쪽 빛 + 쇠 윤기 + 가장자리 빛 */
(function(root){
'use strict';
const VS_HEAD=`#include <common>
uniform float uFloor9;
#ifdef PUP9
attribute vec2 uv1;uniform float uVis9[16];varying float vV9;varying float vG9;
#endif
#ifdef OVER9
uniform vec2 uOver9;attribute float aOver9;   // (첫 뼈 번호, 보는 쪽으로 당기는 거리 m), 그 살이 당길 뼈에 붙은 몫
#endif
attribute vec4 color;varying vec3 vN9;varying vec4 vC9;varying float vS9;varying float vD9;varying vec3 vP9;varying float vH9;`;
const VS_BODY=`#include <begin_vertex>
vec3 n9=normal;
#ifdef USE_SKINNING
mat4 b9=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w);
n9=mat3(bindMatrixInverse)*(mat3(b9)*(mat3(bindMatrix)*n9));
#endif
vN9=normalize(normalMatrix*n9);vC9=color;vP9=position;`;
const VS_END=`{float sF=length(modelMatrix[1].xyz),dF=uFloor9-(modelMatrix*vec4(transformed,1.)).y;vH9=max(0.,-dF)/max(sF,1e-5);if(dF>0.){float k9=.94;
#ifdef CARD9
k9-=smoothstep(.04,.22,dF/max(sF,1e-5))*(.20+.09*sin(transformed.x*8.3+1.1)+.06*sin(transformed.x*19.7));   // 무릎 꿇은 옷자락은 바닥에서 보는 쪽으로 주름지며 퍼진다(한 줄로 잘려 보이지 않게)
#endif
transformed.y+=dF*k9/max(sF,1e-5);}}   // 바닥 아래로 내려간 천과 깃은 바닥에 눕힌다(순서는 지킨다)
#include <project_vertex>
{float sF=max(1e-5,length(modelViewMatrix[1].xyz));vS9=(mvPosition.x-modelViewMatrix[3].x)/sF;vD9=(dot(mvPosition.xyz-modelViewMatrix[3].xyz,normalize(vec3(0.,-modelViewMatrix[1].z,modelViewMatrix[1].y))))/sF;}
#ifdef CARD9
{vec4 q9=projectionMatrix*(modelViewMatrix*vec4(transformed.xy,position.z,1.));gl_Position.z=q9.z/q9.w*gl_Position.w;}   // 카드 조각의 앞뒤는 쉬는 자세의 층으로만 가른다: 날개를 비틀어도 서로 뚫고 나오지 않는다
#endif
#ifdef OVER9
if(uOver9.y>0.){vec4 q9=projectionMatrix*(mvPosition+vec4(0.,0.,uOver9.y*aOver9*length(modelViewMatrix[1].xyz),0.));gl_Position.z=q9.z/q9.w*gl_Position.w;}   // 베는 순간의 칼은 영웅 뒤로 숨지 않게 깊이만 보는 쪽으로 당긴다(화면 자리는 그대로)
#endif
#ifdef PUP9
vG9=uv1.y;vV9=uVis9[int(uv1.x*32.+.5)];if(abs(vV9)<.0005)gl_Position=vec4(2.,2.,2.,1.);   // 지금 보는 쪽이 아닌 조각은 그리지 않는다
#endif
   // vD9: 바닥을 따라 잰 앞뒤(+ 가 보는 쪽)`;
const FS_HEAD=`#include <common>
#ifdef CARD9
#define MIR9 uMir9
#else
#define MIR9 1.
#endif
#ifdef HOT9
#define BLD9 .84,1.06,w9
#else
#define BLD9 1.02,1.34,w9
#endif
#ifdef CARD9
#define BACK9 mix(1.28,1.,p9)
#else
#define BACK9 1.28
#endif
#ifdef PUP9
#define PUPF9 1.
#else
#define PUPF9 0.
#endif
varying vec3 vN9;varying vec4 vC9;varying float vS9;varying float vD9;
uniform vec3 uL9;uniform vec4 uKey9;uniform vec4 uShade9;uniform vec4 uRim9;uniform float uSpec9;uniform float uFlash9;uniform vec4 uTint9;uniform float uDis9;uniform float uFade9;varying vec3 vP9;varying float vH9;uniform float uHot9;uniform float uFlat9;uniform float uFar9;
#ifdef PUP9
varying float vV9;varying float vG9;
#endif
#ifdef CARD9
uniform float uMir9;uniform float uDark9;uniform vec4 uFace9[3];
vec3 dark9(vec3 a){float mx=max(a.r,max(a.g,a.b)),mn=min(a.r,min(a.g,a.b)),l=(mx+mn)*.5,s=mx>1e-4?(mx-mn)/mx:0.,fe=smoothstep(.30,.66,l)*(1.-smoothstep(.22,.48,s)),hu=abs(atan(1.732*(a.g-a.b),2.*a.r-a.g-a.b+1e-5))*57.296,rd=(1.-smoothstep(15.,40.,hu))*smoothstep(.35,.60,s)*(1.-fe),lu=dot(a,vec3(.3,.59,.11)),t=clamp((lu-.35)/.65,0.,1.);
vec3 ink=t<.6?mix(vec3(.030,.022,.038),vec3(.115,.070,.115),t/.6):mix(vec3(.115,.070,.115),vec3(.40,.29,.385),(t-.6)/.4);
return a*.86*clamp(1.-fe-rd,0.,1.)+ink*fe+vec3(a.r*.74+.03,a.g*.14,a.b*.22+.02)*rd;}
vec3 dusk9(vec3 a,vec2 m){float k=smoothstep(.10,.16,vG9)*(1.-smoothstep(.45,.60,vG9));for(int i=0;i<3;i++)k=max(k,1.-smoothstep(.70,1.05,length((m-uFace9[i].xy)/uFace9[i].zw)));return mix(dark9(a),a*vec3(.90,.83,.88),k);}   // 얼굴과 손은 살빛 그대로 창백하게 남는다   // 2D 검은 판과 같은 칠: 흰 깃은 먹빛, 붉은 천은 핏빛, 피부와 금은 조금 어둡게
#endif
float h9n(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float n9n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h9n(i),h9n(i+vec3(1,0,0)),f.x),mix(h9n(i+vec3(0,1,0)),h9n(i+vec3(1,1,0)),f.x),f.y),mix(mix(h9n(i+vec3(0,0,1)),h9n(i+vec3(1,0,1)),f.x),mix(h9n(i+vec3(0,1,1)),h9n(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const FS_BODY=`#include <opaque_fragment>
#ifdef PUP9
if(vV9<.99){float g9=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));if(vV9>0.?g9>vV9:g9<1.+vV9)discard;}   // 바꿔 끼우는 동안: 들어오는 조각과 나가는 조각이 서로 빈 점을 채운다
#endif
#ifdef CARD9
if(uDark9>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,dusk9(gl_FragColor.rgb,vMapUv),uDark9);
#endif
{vec3 q9=normalize(vN9);if(!gl_FrontFacing)q9=-q9;
float ao=clamp(dot(vC9.rgb,vec3(.3333))*1.39,0.,1.);
float l9=dot(q9,uL9);float w9=smoothstep(-.55,.95,l9);
vec3 alb=gl_FragColor.rgb*vC9.rgb*1.389;
vec3 lit=mix(uShade9.rgb*uShade9.a,uKey9.rgb*uKey9.a,w9);
float p9=max(1.-smoothstep(.0,.03,vC9.a),uFlat9);lit=mix(lit,vec3(mix(.90,1.20,w9)),p9);   // 원화를 통째로 입힌 조각은 붓질이 이미 명암을 품고 있어 빛을 옅게만 얹는다
float st9=smoothstep(.955,.985,vC9.a);   // 칼날: 어느 쪽을 봐도 몸보다 한 단계 밝다
lit*=mix(1.07,.88,smoothstep(-1.15,1.15,vS9*MIR9));   // 원화처럼 화면 왼쪽이 밝고 오른쪽이 가라앉는다
lit*=mix(uFar9,1.07,smoothstep(-.72,.16,vD9));lit=mix(lit,vec3(mix(BLD9)),st9);   // 먼 쪽 날개는 가라앉고 가까운 머리·어깨가 앞으로 나온다(2D 원화의 앞뒤 순서)
vec3 c9=alb*lit;
float lum=dot(gl_FragColor.rgb,vec3(.3,.59,.11));
vec3 h9=normalize(uL9+vec3(0.,0.,1.));float s9=pow(max(dot(q9,h9),0.),mix(8.,34.,vC9.a));
c9+=uKey9.rgb*s9*vC9.a*uSpec9*(.25+lum*1.6)*ao*(1.-.72*st9);
float r9=pow(1.-clamp(q9.z,0.,1.),2.6)*smoothstep(-.15,.75,dot(q9,vec3(uL9.x,uL9.y,0.)*1.2))*(gl_FrontFacing?1.:0.);   // 뒷면 모서리의 흰 점을 막는다
c9+=uRim9.rgb*uRim9.a*r9*(.35+lum)*ao;
if(!gl_FrontFacing)c9*=BACK9;   // 깃·천의 안쪽 면: 뒷면 그늘값을 그대로 쓰므로 조금 들어 올린다
c9=max(c9,alb*.30+mix(vec3(.052,.046,.052),vec3(.016,.013,.016),p9*PUPF9));   // 그늘이 새까맣게 뭉개지지 않게 바닥값을 둔다
#ifdef HOT9
{vec3 a9=gl_FragColor.rgb;float hl=clamp((a9.r-a9.b-.27)/.30,0.,1.)*clamp((a9.r-.45)/.25,0.,1.);   // 원화의 용암빛: 그늘에서도 스스로 빛나고, 식으면 검붉은 돌이 된다
float hk=clamp(uHot9,0.,1.),hu=max(uHot9-1.,0.);vec3 m9=texture2D(map,vMapUv,3.).rgb;float hg=clamp((m9.r-m9.b-.12)/.34,0.,1.)*(1.-hl);
c9=mix(c9,mix(vec3(.150,.062,.052),a9*vec3(1.13,1.05,.98)*(1.+.42*hu),hk*hk*(3.-2.*hk)),hl);
c9+=vec3(.30,.085,.018)*hg*(.45*hk+1.15*hu)*ao;}   // 틈 둘레 바위에 번지는 열
#endif
#ifdef CARD9
{vec3 a9=gl_FragColor.rgb;float gd=clamp((a9.r-a9.b-.10)/.30,0.,1.)*clamp((a9.r-.30)/.35,0.,1.);   // 스스로 빛나는 금빛(후광·손): 물감의 금색만 밝아진다
c9+=vG9*uHot9*(a9*vec3(1.25,1.02,.62)*(.35+gd)+vec3(.16,.10,.03)*gd);}
#endif
c9=mix(c9,uTint9.rgb,uTint9.a);
#ifdef HOT9
if(uDis9>0.){float q=n9n(vP9*8.)*.60+n9n(vP9*27.)*.40,d9=(q-.5)*.62+(1.-clamp(vH9/2.05,0.,1.))*.92+(1.-clamp((abs(vP9.x)-.5)/1.2,0.,1.))*.36+.33-uDis9*1.98;if(d9<0.)discard;c9=mix(c9*vec3(.50,.46,.46),c9,smoothstep(.10,.42,d9));c9=mix(c9,vec3(1.,.46,.10),(1.-smoothstep(.0,.045,d9))*.92);}   // 재로 허물어짐: 위에서부터, 펼친 날개는 몸통보다 먼저(끝에 날개 조각만 공중에 남지 않게), 가장자리는 불씨
#else
#ifdef CARD9
if(uDis9>0.){float q=n9n(vP9*8.)*.60+n9n(vP9*27.)*.40,d9=(q-.5)*.66+clamp(vH9/2.6,0.,1.)*.80+.30-uDis9*1.46;if(d9<0.)discard;c9=mix(c9*vec3(1.02,.94,.84)+vec3(.05,.035,.01),c9,smoothstep(.08,.40,d9));c9=mix(c9,vec3(1.,.86,.55),(1.-smoothstep(.0,.05,d9))*.95);}   // 아래에서부터 금빛 재가 되어 흩어진다
#else
float d9=0.;if(uDis9>0.){float q=n9n(vP9*9.)*.62+n9n(vP9*31.)*.38;d9=q-uDis9*1.12+.06;if(d9<0.)discard;c9=mix(vec3(.10,.085,.09),c9,smoothstep(0.,.10,d9));}
#endif
#endif
gl_FragColor=vec4(c9+vec3(uFlash9),uFade9);
#ifdef ENC9
gl_FragColor.rgb=mix(gl_FragColor.rgb*12.92,1.055*pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.41666))-.055,step(.0031308,gl_FragColor.rgb));gl_FragColor.a=1.;
#endif
}`;
function make(T,map,o={}){
  const M=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.45,transparent:false});
  const u={uL9:{value:new T.Vector3(-.5,.66,.56).normalize()},uKey9:{value:new T.Vector4(1.0,.985,.965,1.4)},uShade9:{value:new T.Vector4(.90,.90,1.04,.38)},uRim9:{value:new T.Vector4(1.,.96,.90,o.rim??.75)},uSpec9:{value:o.spec??1.25},uFlash9:{value:0},uDis9:{value:0},uFade9:{value:1},uFloor9:{value:0},uHot9:{value:1},uFlat9:{value:o.flat||0},uFar9:{value:o.far??.86},uTint9:{value:new T.Vector4(0,0,0,0)}};if(o.card){u.uMir9={value:1};u.uDark9={value:0};u.uFace9={value:[0,1,2].map(i=>new T.Vector4(...((o.face||[])[i]||[-9,-9,1,1])))};}if(o.puppet)u.uVis9={value:new Float32Array(16).fill(1)};if(o.over)u.uOver9={value:new T.Vector2(-1,0)};
  if(o.enc||o.hot||o.puppet||o.card||o.over)M.defines={...(o.over?{OVER9:1}:{}),...(o.card?{CARD9:1}:{}),...(o.enc?{ENC9:1}:{}),...(o.hot?{HOT9:1}:{}),...(o.puppet?{PUP9:1}:{})};
  Object.assign(M.userData,{u9:u});
  M.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>',VS_HEAD).replace('#include <begin_vertex>',VS_BODY).replace('#include <project_vertex>',VS_END);s.fragmentShader=s.fragmentShader.replace('#include <common>',FS_HEAD).replace('#include <opaque_fragment>',FS_BODY);};
  M.customProgramCacheKey=()=>'boss-paint-r1590p'+(o.enc?'|enc':'')+(o.hot?'|hot':'')+(o.puppet?'|pup':'')+(o.card?'|card':'')+(o.over?'|over':'');
  return M;
}
root.BOSS_PAINT_R1590={make};
})(typeof window!=='undefined'?window:globalThis);

/* R1590 보스 몸놀림 — 굽은 동작 읽기 + 이어 붙이기(관성 잇기) + 맞은 흔들림 + 옷자락·깃 끝 용수철. 뷰어와 게임이 같이 쓴다. */
(function(root){
'use strict';
const H=1/60;
function make(T,scene,anims,X,opt={}){
 const bones={};let skel=null,mesh=null;scene.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh){mesh=o;skel=o.skeleton;}});
 const V=(a)=>a?new T.Vector3(a[0],a[1],a[2]):new T.Vector3(),Q=()=>new T.Quaternion();
 // ---- 동작
 /* 뼈가 많은 모델은 옷자락·손가락 줄을 초당 15장으로 담는다(R3141). 읽을 때 다른 뼈와 같은 칸 수로 펴서, 그리는 길은 그대로 둔다 */
 const full=(k,N,dur)=>{const n=k.times.length,w=k.values.length/n,o=new Float32Array(N*w),t9=k.times;if(n<2){for(let i=0;i<N;i++)o.set(k.values,i*w);return o;}for(let i=0,j=0;i<N;i++){const t=Math.min(t9[n-1],i*dur/(N-1));while(j<n-2&&t9[j+1]<=t)j++;const u=Math.max(0,Math.min(1,(t-t9[j])/(t9[j+1]-t9[j]))),a=j*w,b=a+w;let s=1,h=0;if(w===4)s=k.values[a]*k.values[b]+k.values[a+1]*k.values[b+1]+k.values[a+2]*k.values[b+2]+k.values[a+3]*k.values[b+3];const d9=Math.acos(Math.min(1,w===4?Math.abs(s):1)),e9=Math.sin(d9),A9=e9>1e-3?Math.sin((1-u)*d9)/e9:1-u,B9=(e9>1e-3?Math.sin(u*d9)/e9:u)*(s<0?-1:1);/* 멀리 떨어진 두 키 사이도 고른 빠르기로 돈다 */for(let q=0;q<w;q++){const v=k.values[a+q]*A9+k.values[b+q]*B9;o[i*w+q]=v;h+=v*v;}if(w===4){h=Math.sqrt(h)||1;for(let q=0;q<4;q++)o[i*w+q]/=h;}}return o;};
 const clips={};for(const c of anims){const tr=[],M9=c.tracks.reduce((m,k)=>Math.max(m,k.times.length),2),/* 줄인 모델은 때의 사이가 고르지 않을 수 있다(R4165): 고른 줄로 여기면 동작이 앞뒤로 밀리므로 1/30초 칸으로 펴서 담는다 */odd=c.tracks.map(k=>{const t=k.times,l=t.length;if(l<3)return false;for(let i=1;i<l;i++)if(Math.abs(t[i]-i*c.duration/(l-1))>.0025)return true;return false;}),N9=odd.includes(true)?Math.max(Math.round(c.duration*30)+1,...c.tracks.map((k,i)=>odd[i]?0:k.times.length))/* 고른 줄의 칸에 맞춰야 그림이 바뀌는 칸 번호가 어긋나지 않는다 */:M9;for(const [i9,k] of c.tracks.entries()){const j=k.name.lastIndexOf('.'),n=k.name.slice(0,j),b=bones[n];if(!b)continue;tr.push({b,n,q:/quaternion$/.test(k.name),v:k.times.length!==N9||odd[i9]?full(k,N9,c.duration):k.values,k:N9});}const m=(X.clips&&X.clips[c.name])||{};clips[c.name]={name:c.name,base:X.puppet?c.name.replace(/m$/,''):X.card?c.name.replace(/[SFB]$/,''):c.name,dur:c.duration,fps:(N9-1)/c.duration,tr,loop:!!m.loop,m};}
 /* R4170 여러 동작을 한 줄에 담은 모델: 표의 of(담긴 동작)와 at(처음·끝 칸)대로 잘라 저마다의 동작으로 쓴다 */
 for(const n in X.clips||{}){const m=X.clips[n],c=m.of&&clips[m.of];if(!c)continue;const [a,b]=m.at,k9=b-a+1;clips[n]={name:n,base:X.card?n.replace(/[SFB]$/,''):n,dur:(b-a)/c.fps,fps:c.fps,tr:c.tr.map(t=>{const w=t.q?4:3;return t.k<=b?{...t}:{...t,v:t.v.subarray(a*w,(b+1)*w),k:k9};}),loop:!!m.loop,m};}for(const n in X.clips||{})if(X.clips[n].of)delete clips[X.clips[n].of];
 /* R4425 몸을 도는 고리(X.ring = {b:[뼈…], c:서 있을 때의 가운데, r:반지름}): 동작의 표 ring = [[때, 느낌, 가운데 x, y, 가로, 세로, 기울기, 돈 각, 앞뒤(1 아래 반만 앞 · 2 모두 앞), 쉬는 자리 몫]…] 에서 조각마다의 길을 편다. even:1 이면(R4428 가면 조각) 서 있을 때 한곳에 숨어 있던 조각을 고르게 벌려 세우고, 표의 끝 수는 고리 결에서 더 돌린 각(90 이면 바큇살처럼 선다). 조각 스물둘의 길을 파일에 담으면 150KB 가 더 든다 */
 if(X.ring)for(const n in clips){const K=clips[n].m.ring,c=clips[n],R=X.ring,I={};if(!K)continue;for(const t of clips['idle'+n.slice(-1)]?.tr||[])if(!t.q)I[t.n]=t.v;const N=Math.round(c.dur*c.fps)+1,nb=R.b.length,D=Math.PI/180,E={in:u=>u*u,out:u=>1-(1-u)*(1-u),lin:u=>u,ss:u=>u*u*(3-2*u)},te=(x,y,a)=>Math.atan2(y*Math.cos(a),-x*Math.sin(a));
  R.b.forEach((b,i)=>{if(!bones[b])return;const o=I[b]||bones[b].position.toArray()/* 서 있을 때 한곳에 숨은 조각은 서 있는 동작에 길이 없다 */,P=new Float32Array(N*3),Q9=new Float32Array(N*4),f0=Math.atan2((o[1]-R.c[1])/R.r[1],(o[0]-R.c[0])/R.r[0]),f9=Math.PI*2*i/nb,f=R.even?f9:f9+Math.atan2(Math.sin(f0-f9),Math.cos(f0-f9)),ex=o[0]-R.c[0]-R.r[0]*Math.cos(f),ey=o[1]-R.c[1]-R.r[1]*Math.sin(f);
   for(let j=0,g=1;j<N;j++){const t=j/c.fps;while(g<K.length-1&&t>K[g][0]+1e-4)g++;const p=K[g-1],q=K[g],u=E[q[1]](Math.max(0,Math.min(1,(t-p[0])/Math.max(1e-6,q[0]-p[0])))),[cx,cy,rx,ry,tl9,tn9,,w]=[2,3,4,5,6,7,8,9].map(k=>p[k]+(q[k]-p[k])*u),ob=(u<.5?p:q)[8],tl=tl9*D,tn=tn9*D,a=f+tn,x=rx*Math.cos(a),y=ry*Math.sin(a);const rd=R.even?(p[10]+(q[10]-p[10])*u)*D:0;let d=R.even?te(rx,ry,a)+rd:te(rx,ry,a)-te(R.r[0],R.r[1],f);d+=Math.PI*2*Math.round(((R.even?a+Math.PI/2+rd:tn)-d)/Math.PI/2);d=(d+tl)/2;
    P.set([cx+x*Math.cos(tl)-y*Math.sin(tl)+ex*w,cy+x*Math.sin(tl)+y*Math.cos(tl)+ey*w,ob&&w<.5?(ob===2||Math.sin(a)<0?.2:-.221):o[2]],j*3);let s=1;if(j&&Q9[j*4-2]*Math.sin(d)+Q9[j*4-1]*Math.cos(d)<0)s=-1;Q9.set([0,0,s*Math.sin(d),s*Math.cos(d)],j*4);}
   c.tr=c.tr.filter(t=>t.n!==b);c.tr.push({b:bones[b],n:b,q:false,v:P,k:N},{b:bones[b],n:b,q:true,v:Q9,k:N});});}
 const rest={};for(const n in bones)rest[n]={p:bones[n].position.clone(),q:bones[n].quaternion.clone()};
 const animated=new Set();for(const c in clips)for(const t of clips[c].tr)animated.add(t.n);
 // 카드 인형은 원화마다 관절 자리가 다르다. 어떤 동작에 열쇠가 없는 뼈는 쉬는 자리로 되돌려, 앞서 보이던 원화의 자리가 남지 않게 한다
 if(X.card){const S=[new Set(),new Set()],ch=new Set((X.chains||[]).flatMap(c=>c.b));for(const c in clips)for(const t of clips[c].tr)if(!ch.has(t.n))S[+t.q].add(t.n);
  for(const c in clips){const h=[new Set(),new Set()];for(const t of clips[c].tr)h[+t.q].add(t.n);for(const q of [0,1])for(const n of S[q])if(!h[q].has(n)){const r=(q?rest[n].q:rest[n].p).toArray();clips[c].tr.push({b:bones[n],n,q:!!q,v:new Float32Array([...r,...r]),k:2,c:1});}}}
 const A={T,scene,bones,clips,X,mesh,cur:null,t:0,off:null,offT:0,offD:.25,speed:1,wind:V([-.7,.1,.25]),windPow:1,floor:0,kickV:{},clock:0};
 const qa=Q(),qb=Q(),qi=Q(),v1=V(),v2=V(),v3=V(),v4=V();
 function sample(c,t,put){const f=Math.max(0,Math.min(1,t/c.dur))*(c.fps*c.dur),i=Math.min(Math.floor(f),Math.round(c.fps*c.dur)-1);let u=f-i;if(c.m.cut&&c.m.cut.includes(i))u=t<c.m.at9[c.m.cut.indexOf(i)]-1e-6?0:1;/* 그림을 고르는 viewAt 과 같은 잣대(1/60초 칸에 딱 겹치면 새 그림이 옛 자세로 그려지던 것) */for(const k of c.tr){const v=k.v,i9=k.c?0:i;if(k.q){const a=i9*4,b=a+4;qa.set(v[a],v[a+1],v[a+2],v[a+3]);qb.set(v[b],v[b+1],v[b+2],v[b+3]);qa.slerp(qb,u);put(k,qa,null);}else{const a=i9*3,b=a+3;v1.set(v[a]+(v[b]-v[a])*u,v[a+1]+(v[b+1]-v[a+1])*u,v[a+2]+(v[b+2]-v[a+2])*u);put(k,null,v1);}}}
 /** R4176 이 동작이 힘을 내보내는 자리(뼈와 그 뼈에서 본 점): 서 있다가 닿는 때까지 가장 크게 움직인 손, 그 손에 무기가 있으면 무기 끝, 두 손이 함께 움직이면 두 손의 가운데. 손이 없는 몸은 빈 줄 */
 const HAND9=/^(?:hand|hn|ha|hd)[A-Z]$/;A.gripOf=c=>{if(!c)return [];if(c.grip9)return c.grip9;const hit=Number(c.m.hit);if(!(hit>0))return c.grip9=[];
  const at=t=>{const o={},M=new T.Matrix4(),N=new T.Matrix4(),one=V([1,1,1]);sample(c,t,(k,q,p)=>{const d=o[k.n]||(o[k.n]={});if(q)d.q=q.clone();else d.p=p.clone();});return (n,l)=>{M.identity();for(let b=bones[n];b&&b.isBone;b=b.parent){const d=o[b.name]||{},r=rest[b.name];M.premultiply(N.compose(d.p||r.p,d.q||r.q,one));}return V(l||[0,0,0]).applyMatrix4(M);};};
  const P=at(0),Q9=at(hit),tip=n=>(X.blade?.b===n&&X.blade.q)||X.reach?.[n]||[0,0,0],go=(n,l)=>P(n,l).distanceTo(Q9(n,l));
  let H=Object.keys(bones).filter(n=>HAND9.test(n));if(H.some(n=>/^hand/.test(n)))H=H.filter(n=>/^hand/.test(n));H=H.map(n=>({n,d:go(n)})).sort((x,y)=>y.d-x.d);
  const w=['muz','orb','sword','wpn','sp'].find(n=>bones[n]),held=()=>{for(let b=bones[w].parent;b;b=b.parent)if(H.some(h=>h.n===b.name))return b.name;const h=H.map(h=>({n:h.n,d:Q9(h.n).distanceTo(Q9(w))})).sort((x,y)=>x.d-y.d)[0];return h&&h.d<.3?h.n:null;},by=w&&held();
  let L9=H.length>1&&H[1].d>H[0].d*.85?[H[0].n,H[1].n]:H.length?[H[0].n]:[];if(w&&(!L9.length||L9.includes(by)||!by&&go(w,tip(w))>H[0].d))L9=[w];
  return c.grip9=L9.map(n=>({b:n,p:tip(n)}));};
 /** R4531 이 동작의 그때에 머리·엉덩이·두 손이 몸 안에서 놓이는 자리. 서로 다른 동작을 잇기 좋은 때를 찾는 데 쓴다 */A.spotsAt=(c,t,N=['head','hips'])=>{const o={},M=new T.Matrix4(),M2=new T.Matrix4(),one=V([1,1,1]);sample(c,t,(k,q,p)=>{const d=o[k.n]||(o[k.n]={});if(q)d.q=q.clone();else d.p=p.clone();});return N.map(n=>{if(!bones[n])return null;M.identity();for(let b=bones[n];b&&b.isBone;b=b.parent){const d=o[b.name]||{},r=rest[b.name];M.premultiply(M2.compose(d.p||r.p,d.q||r.q,one));}return V().applyMatrix4(M);});};
 A.picAt=(c,t)=>c.m.vis?viewAt(c,t)[1]?.join():'';A.setAt=(c,t)=>c.m.vis?viewAt(c,t)[2]:'';
 const wind0=A.wind.clone(),last={};// 마지막으로 보인 (흔들림 얹기 전) 자세
 function apply(){if(!A.cur)return;const w=A.off?ease(A.offT/A.offD):0;
  sample(A.cur,A.t,(k,q,p)=>{const L=last[k.n]||(last[k.n]={q:Q(),p:V()});if(q){if(w>0&&A.off[k.n]&&A.off[k.n].q){qi.identity().slerp(A.off[k.n].q,w);q.premultiply(qi);}k.b.quaternion.copy(q);L.q.copy(q);}else{if(w>0&&A.off[k.n]&&A.off[k.n].p)p.addScaledVector(A.off[k.n].p,w);k.b.position.copy(p);L.p.copy(p);}});}
 /** R4167: 엉덩이(와 다리)·가슴을 제 때보다 앞선 자세로 돌리고, 팔과 머리는 세계에서 보던 쪽을 지켜 뒤에 남긴다(허리가 먼저 풀리고 팔이 끌려온다) */
 const HB=new Set(['hips','sk','thR','shR','ftR','thL','shL','ftL','thighR','shinR','footR','thighL','shinL','footL']),CB=new Set(['spine','chest']),M8=[0,1,2].map(()=>new T.Matrix4()),one8=V([1,1,1]),V8=Array.from({length:9},()=>V()),Q8=Array.from({length:5},()=>Q()),V8Q=Q();
 /** 가슴의 바뀜 M 을 그 뼈의 부모 자리에서 본 것(R4175). 팔이 가슴에 바로 달린 몸은 M 그대로, 윗가슴·빗장뼈를 거치는 몸은 그만큼 옮겨 본다 */
 const P8=[new T.Matrix4(),new T.Matrix4(),new T.Matrix4()],seen8=(b,M,o)=>{if(b.parent===bones.chest)return M;P8[0].identity();for(let q=b.parent;q&&q!==bones.chest;q=q.parent)P8[0].premultiply(P8[1].compose(q.position,q.quaternion,one8));return o.copy(P8[0]).invert().multiply(M).multiply(P8[0]);};
 function lead9(){const E=A.extra,c=A.cur;if(!E||E.lh==null||!bones.chest||!bones.spine||!bones.hips)return;const vis=t=>c.m.vis?viewAt(c,t):0,v0=vis(A.t),fit=t=>{if(vis(t)===v0)return t;let a=A.t,b=t;for(let i=0;i<12;i++){const m=(a+b)/2;vis(m)===v0?a=m:b=m;}return a;},tw=o=>{o.identity();for(const n of ['hips','spine','chest'])o.multiply(M8[2].compose(bones[n].position,bones[n].quaternion,one8));return o;};
  tw(M8[0]);const D={};sample(c,A.t,(k,q,p)=>{if(HB.has(k.n)||CB.has(k.n)){const d=D[k.n]||(D[k.n]={});if(q)d.q=q.clone();else d.p=p.clone();}});const G=[];
  for(const [set,t] of [[HB,fit(E.lh)],[CB,fit(E.lc??E.lh)]])sample(c,t,(k,q,p)=>{if(!set.has(k.n))return;const d=D[k.n],b=k.b;G.push(q?[b,b.quaternion.clone(),b.quaternion.clone().multiply(d.q.invert().multiply(q))]:[b,b.position.clone(),b.position.clone().add(p).sub(d.p)]);});
  /* 팔이 닿는 만큼만 앞선다: 손을 제자리에 두고 뻗을 수 있는 데까지 */
  const ARM=['R','L'].map(s=>{const a=bones['arm'+s],f=bones['fore'+s],h=bones['hand'+s];if(!a||!f||!h)return null;const w=h.position.clone().applyQuaternion(f.quaternion).add(f.position).applyQuaternion(a.quaternion).add(a.position);return [a,w,Math.max(w.distanceTo(a.position),(f.position.length()+h.position.length())*.995)+(f.position.length()+h.position.length())*(E.ls??.025)];}).filter(Boolean);
  const go=g=>{for(const [b,x,y] of G)x.isQuaternion?b.quaternion.slerpQuaternions(x,y,g):b.position.lerpVectors(x,y,g);},far=()=>{const N=M8[1].copy(tw(M8[1])).invert().multiply(M8[0]);return ARM.some(([a,w,l])=>V8[0].copy(w).applyMatrix4(seen8(a,N,P8[2])).distanceTo(a.position)>l);};go(1);if(far()){let a=0,b=1;for(let i=0;i<7;i++){const m=(a+b)/2;go(m);far()?b=m:a=m;}go(a);}
  /* 새 가슴에서 본 옛 자리 = M. 어깨는 가슴을 따라가고 손은 있던 길 그대로, 팔꿈치만 다시 굽힌다 */
  const M0=M8[1].copy(tw(M8[1])).invert().multiply(M8[0]);if(bones.neck)bones.neck.quaternion.premultiply(Q8[0].setFromRotationMatrix(seen8(bones.neck,M0,P8[2])));
  for(const s of 'RL'){const a=bones['arm'+s],f=bones['fore'+s],h=bones['hand'+s];if(!a||!f||!h)continue;const M=seen8(a,M0,P8[2]),R=Q8[0].setFromRotationMatrix(M),S=a.position,qa8=Q8[1].copy(R).multiply(a.quaternion),qf8=Q8[2].copy(qa8).multiply(f.quaternion),qh8=Q8[3].copy(qf8).multiply(h.quaternion),e=V8[0].copy(f.position).applyQuaternion(a.quaternion).add(S),w=V8[1].copy(h.position).applyQuaternion(V8Q.copy(a.quaternion).multiply(f.quaternion)).add(e);
   const s0=V8[2].copy(S).applyMatrix4(M);e.applyMatrix4(M);w.applyMatrix4(M);const la=e.distanceTo(s0),lf=w.distanceTo(e),u=V8[3].copy(w).sub(S),l=Math.max(Math.abs(la-lf)+1e-4,Math.min(u.length(),(la+lf)*.999));u.normalize();const x=(la*la-lf*lf+l*l)/(2*l),r=Math.sqrt(Math.max(0,la*la-x*x)),k=V8[4].copy(e).sub(S);k.addScaledVector(u,-k.dot(u));if(k.lengthSq()<1e-9)continue;k.normalize();const K8=V8[5].copy(S).addScaledVector(u,x).addScaledVector(k,r),W=V8[6].copy(S).addScaledVector(u,l);
   qa8.premultiply(V8Q.setFromUnitVectors(V8[7].copy(e).sub(s0).normalize(),V8[8].copy(K8).sub(S).normalize()));qf8.premultiply(V8Q.setFromUnitVectors(V8[7].copy(w).sub(e).normalize(),V8[8].copy(W).sub(K8).normalize()));
   a.quaternion.copy(qa8);f.quaternion.copy(qa8.invert().multiply(qf8));h.quaternion.copy(V8Q.copy(qf8).invert().multiply(qh8));}}
 const ease=x=>{x=Math.min(1,Math.max(0,x));return 1-x*x*x*(x*(x*6-15)+10);};
 /** 동작 바꾸기: 지금 보이는 자세와 새 동작 첫 자세의 차이를 재서 blend 초 동안 녹인다 */
 A.play=(name,o={})=>{if(PU){classify(name);name=vary(name);}else if(CD){name=name.replace(/[SFB]$/,'');if(!o.same)classC(name);name=varyC(name);}const c=clips[name];if(!c)return false;if(A.cur===c&&!o.restart)return true;const t0=o.t||0;const had=A.cur;
  if(had&&(o.blend??.25)>0){const off={},only=CD&&viewAt(c,t0)[2]!==set9&&!(o.tie&&A.picAt(c,t0)===A.picAt(had,A.t))/* 이어지는 동작이 같은 그림을 쓰면 갈래 이름이 달라도 온몸을 잇는다(R4531) */?CD.keep9||(CD.keep9=new RegExp(CD.keep)):null;sample(c,t0,(k,q,p)=>{const L=last[k.n];if(!L||only&&!only.test(k.n))return;const e=off[k.n]||(off[k.n]={});if(q){e.q=L.q.clone().multiply(qi.copy(q).invert());if(e.q.w<0)e.q.set(-e.q.x,-e.q.y,-e.q.z,-e.q.w);}else e.p=L.p.clone().sub(p);});A.off=off;A.offT=0;A.offD=o.blend??.25;}else A.off=null;
  A.cur=c;A.t=t0;return true;};
 // ---- 맞은 흔들림(어느 동작 위에나 얹힘)
 const K={};for(const [n,s] of Object.entries(X.kick||{}))if(bones[n])K[n]={b:bones[n],s,x:V(),v:V()};
 A.kick=(dx,dz,pow=1)=>{if(rl9)rl9.keep=0;/* dx,dz: 몸 기준 밀리는 방향(왼쪽 +x, 앞 +z) */for(const n in K){const k=K[n],s=k.s;k.v.x+=dz*s[0]*pow*s[3];k.v.z+=-dx*s[1]*pow*s[3];k.v.y+=dx*s[2]*pow*s[3];const m=1.6*Math.max(Math.abs(s[0]),Math.abs(s[1]),Math.abs(s[2]))*s[3];let mx=m;if(k.x.lengthSq()>1e-6&&k.x.dot(k.v)>0)mx=Math.sqrt(Math.max(0,m*m*.316-s[3]*s[3]*k.x.lengthSq()));if(k.v.length()>mx)k.v.setLength(mx);/* 연달아 맞아도 밀림이 쌓여 몸이 접히지 않는다. R4175: 아직 밀려나는 중에 또 맞으면 이미 밀린 만큼 덜 민다 */}};
 function kicks(dt,keep){if(rl9)rl9.rise=0;for(const n in K){const k=K[n],w=k.s[3],z=k.s[4];if(k.x.lengthSq()<1e-9&&k.v.lengthSq()<1e-7)continue;const m=Math.max(1,Math.ceil(dt/H));if(rl9&&k.x.dot(k.v)>1e-4)rl9.rise=1;if(!(keep&&k.x.lengthSq()>1e-6&&k.x.dot(k.v)<=0)/* 센 한 대: 가장 밀린 자리에서 잠깐 붙든다 */)for(let i=0;i<m;i++){const h=dt/m;k.v.addScaledVector(k.x,-w*w*h).multiplyScalar(Math.exp(-2*z*w*h));if(A.hot9){const q9=Math.exp(-30*h);k.v.multiplyScalar(q9);k.x.multiplyScalar(q9);}/* 정해진 박자로 치는 순간에는 흔들림도 빨리 재운다 */k.x.addScaledVector(k.v,h);}
   const a=k.x.length();if(a>1e-5){qi.setFromAxisAngle(v1.copy(k.x).divideScalar(a),Math.min(.9,a));k.b.quaternion.premultiply(qi);}}}
 /** R4160 맞은 몸(어느 동작 위에나): 제 맞는 동작에서 상체가 움직인 만큼만 떼어 지금 자세에 얹는다. 걷거나 겨누는 중에도 몸통째 젖혀졌다 돌아온다. 발과 골반은 그대로라 미끄러지지 않는다 */
 const RE9=/^(spine\d?|chest\d?|neck|head|arm[RL]|fore[RL])$/,TW9=.38/* 온몸 휘청에서 허리와 가슴이 함께 도는 각(라디안) */,RB9={},RD9={}/* 지금 얹힌 만큼: 잇달아 맞아 처음부터 다시 틀어도 자세가 튀지 않게 따라간다 */;let rl9=null,rn9=false;
 A.reel=(w,keep=0)=>{if(!(w>0))return;const left=rl9?rl9.w*Math.max(0,1-rl9.t/.8):0;/* 이미 크게 젖혀진 동안의 작은 한 대는 삼킨다 */if(keep>0){if(A.clock-(A.kept??-9)<1)keep=0;else{A.kept=A.clock;w*=1.7;}}/* 잇달아 맞을 때는 처음 한 번만 붙든다 */if(w>left*1.3)rl9={t:0,w:Math.min(1,w),keep/* 가장 젖혀진 자세를 붙드는 시간 */};};
 function reels(dt){if(!rl9&&!rn9)return;const c=clips['hit'+(CD?cls:'')]||clips.hit,cur=A.cur;if(!c||!cur||/^(hit|death|kneel)/.test(cur.base||cur.name)){rl9=null;rn9=false;for(const n in RD9)RD9[n].set(0,0,0,1);return;}
  const m=cur.m,hot=A.hot9!=null?A.hot9:m.hit&&A.t<m.hit+.12,D=Math.min(.62,c.dur);for(const n in RD9)RD9[n].g=null;
  if(rl9){if(dt>0){if(rl9.keep>0&&rl9.t>=rl9.top){if(!(rl9.rise>0)||(rl9.late=(rl9.late||0)+dt)>.05)rl9.keep-=dt;/* 용수철이 아직 밀려 나는 중이면 다 밀릴 때까지 기다린다 */}else rl9.t+=dt;if(hot&&(A.hot9||A.t>(m.snap??m.hit-.14)-.22))rl9.w*=Math.exp(-dt*30);/* 치는 순간에는 제 자세로: 닿는 자리와 때가 달라지지 않게 */}if(rl9.t>=D||rl9.w<.01)rl9=null;}
  if(rl9){const t=rl9.t,x=Math.max(0,(t-D*.42)/(D*.58)),w0=rl9.w*(1-x*x*(3-2*x)),b0=RB9[c.name]||(RB9[c.name]=(()=>{const o={};sample(c,0,(k,q)=>{if(q&&RE9.test(k.n))o[k.n]=q.clone();});/* 맞는 동작의 크기가 보스마다 달라(몸통이 도는 각 9~40도) 비슷하게 맞춘다 */let pk=0;o.top=D*.3;for(let j=1;j<12;j++){let a=0;sample(c,j*D/12,(k,q)=>{const b=q&&o[k.n];if(b&&/^(spine|chest)/.test(k.n))a+=2*Math.acos(Math.min(1,Math.abs(q.dot(b))));});if(a>pk){pk=a;o.top=Math.min(D*.42,j*D/12);}}o.k9=pk>.02?Math.max(.45,Math.min(1.5,TW9/pk)):1;A.reelPeak=pk;return o;})());rl9.top=b0.top;
   const w=Math.min(1.2,w0*b0.k9);sample(c,t,(k,q)=>{const b=q&&b0[k.n];if(!b||hot&&/^(arm|fore)/.test(k.n))return;const d=RD9[k.n]||(RD9[k.n]=Q());qi.copy(q).multiply(qb.copy(b).invert());if(qi.w<0)qi.set(-qi.x,-qi.y,-qi.z,-qi.w);qi.slerp(qa.identity(),1-w);d.g=(d.g9||(d.g9=Q())).copy(qi);});}
  const f=dt>0?1-Math.exp(-dt*(hot?60:36)):0;rn9=false;for(const n in RD9){const d=RD9[n];d.slerp(d.g||qa.identity(),f);if(1-Math.abs(d.w)>1e-7){rn9=true;bones[n].quaternion.premultiply(d);}}}
 // ---- 옷자락·깃 끝
 const chains=(X.chains||[]).map((c,ci)=>{const bs=c.b.map(n=>bones[n]);if(bs.some(b=>!b))return null;return {c,ph:c.ph??ci*2.399,parent:bs[0].parent,hp:V(),hq:Q(),pp:V(),tq:Q(),tp:Q(),seg:bs.map((b,i)=>{const tl=V(X.tails[c.b[i]]);return {b,ax:tl.clone().normalize(),len:tl.length(),rq:rest[c.b[i]].q.clone(),cur:V(),prev:V(),dir:V(),q:Q()};})};}).filter(Boolean);
 // 옆 사슬끼리 붙들기: 큰 천 한 장이 사슬마다 따로 놀아 늘어나거나 뭉치지 않게
 const rings=(X.rings||[]).map(r=>{const cs=r.c.map(i=>chains.find(c=>c.c===X.chains[i])).filter(Boolean);return {r,cs,d:null};}).filter(r=>r.cs.length>2);
 const cols=(X.cols||[]).map(c=>({b:bones[c.b],a:V(c.p),e:V(c.q),r:c.r,wa:V(),we:V(),pa:V(),pe:V()})).filter(c=>c.b);
 let init=false,acc=0;const sc3=V(),ps=V(),lastRoot=V();A.sc=1;
 function roots(){scene.updateWorldMatrix(true,true);scene.matrixWorld.decompose(ps,qa,sc3);A.sc=Math.abs(sc3.y);
  for(const c of chains){c.pp.copy(c.hp);c.parent.matrixWorld.decompose(v1,c.hq,v2);c.tp.copy(c.tq);c.tq.copy(c.hq);if(c.c.up){v1.set(0,0,1).applyQuaternion(c.hq);qb.setFromAxisAngle(v2.set(0,1,0),Math.atan2(v1.x,v1.z));c.tq.slerp(qb,c.c.up);}c.hp.copy(c.seg[0].b.position).applyMatrix4(c.parent.matrixWorld);}
  for(const c of cols){c.pa.copy(c.wa);c.pe.copy(c.we);c.wa.copy(c.a).applyMatrix4(c.b.matrixWorld);c.we.copy(c.e).applyMatrix4(c.b.matrixWorld);}}
 function ringRest(){if(CD)return;for(const R of rings){R.d=[];const n=R.cs.length;for(let i=0;i<n;i++){const a=R.cs[i],b=R.cs[(i+1)%n],m=Math.min(a.seg.length,b.seg.length),o=[];for(let j=0;j<m;j++)o.push(a.seg[j].cur.distanceTo(b.seg[j].cur)/A.sc);R.d.push(o);}}}
 function lateral(){for(const R of rings){if(!R.d)continue;const n=R.cs.length,k=R.r.k??.5;/* open: 앞뒤로 펼친 옷자락은 양 끝을 잇지 않는다(NaN) */for(let q=0;q<2;q++)for(let i=0;i<n;i++){const a=R.cs[i],b=R.cs[(i+1)%n],o=R.d[i];for(let j=0;j<o.length;j++){const p=a.seg[j].cur,s=b.seg[j].cur;v1.copy(s).sub(p);const d=v1.length(),d0=o[j]*A.sc,hi=d0*(R.r.max??1.2),lo=d0*(R.r.min??.6),e=d>hi?d-hi:d<lo?d-lo:0;if(e&&d>1e-6){v1.multiplyScalar(e*.5*k/d);p.add(v1);s.sub(v1);}}}
   for(const c of R.cs){hp.copy(c.hp);for(const s of c.seg){v1.copy(s.cur).sub(hp).normalize();s.cur.copy(hp).addScaledVector(v1,s.len*A.sc);hp.copy(s.cur);}}}}
 function settle(){for(const c of chains){c.pp.copy(c.hp);c.tp.copy(c.tq);qa.copy(c.tq);v1.copy(c.hp);for(const s of c.seg){qa.multiply(s.rq);v2.copy(s.ax).applyQuaternion(qa);s.cur.copy(v1).addScaledVector(v2,s.len*A.sc);s.prev.copy(s.cur);v1.copy(s.cur);}}for(const c of cols){c.pa.copy(c.wa);c.pe.copy(c.we);}ringRest();}
 /** 고리처럼 늘 화면을 마주 봐야 하는 것: 부모가 어디를 보든 화면 쪽으로 서고, 부모가 기운 만큼의 일부만 따라 기운다. 쓰러질 때는 부모를 그대로 따른다 */
 const fI=Q(),fA=Q(),fB=Q(),fC=Q(),fY=V([0,1,0]);
 function faceCam(){if(!Number.isFinite(A.camYaw))return;for(const c of chains){if(!c.c.face)continue;const s=c.seg[0];if(!c.rq0)c.rq0=s.rq.clone();
   v1.set(0,0,1).applyQuaternion(c.hq);fA.copy(c.hq).multiply(fB.setFromAxisAngle(fY,-Math.atan2(v1.x,v1.z)));fC.copy(fI).slerp(fA,c.c.lean??.3).multiply(fB.setFromAxisAngle(fY,A.camYaw)).multiply(c.rq0);
   const k=/death/.test(A.cur?.base||'')?Math.min(1,Math.max(0,(A.t-(c.c.let??.35))/.7)):0;if(k>0)fC.slerp(fA.copy(c.hq).multiply(c.rq0),k*k*(3-2*k));
   s.rq.copy(fA.copy(c.hq).invert()).multiply(fC);}}
 const bk=V();let swp=NaN;// 자락이 뒤로 흐르는 쪽과 세기(원화의 '늘 뒤로 날리는 치마')
 const hp=V(),hq=Q(),rd=V(),nx=V(),ca=V(),ce=V(),dq=Q();
 function noise(t,ph){return .55*Math.sin(t*1.31+ph)+.3*Math.sin(t*2.93+ph*1.7+1.3)+.22*Math.sin(t*6.1+ph*2.3);}
 function step(u){A.clock+=H;const S=A.sc,G=-10.5*S*H*H;if(X.trail&&Number.isFinite(A.rootYaw)){const r=A.rootYaw+(A.turn||0)*.5,p=X.trail,m9=A.cur&&A.cur.m,z9=m9&&m9.hit&&p.atk?Math.max(0,Math.min(1,(A.t-m9.hit+.16)/.1,(m9.hit+(p.hold??.6)-A.t)/.35)):0,f9=p.k*p.f+z9*(p.atk||0);A.wind.set(wind0.x*(1-p.k)-Math.sin(r)*f9,wind0.y*(1-p.k)+p.up+z9*(p.atkUp||0),wind0.z*(1-p.k)-Math.cos(r)*f9);
   if(p.sw){const nm=A.cur&&A.cur.base,g9=nm==='death'?0:m9&&m9.speed?p.sw.walk:p.sw.idle+(p.sw.atk-p.sw.idle)*(m9&&m9.hit?Math.max(0,Math.min(1,(A.t-m9.hit+.14)/.1,(m9.hit+(p.hold??.6)+.26-A.t)/.4)):0);swp=Number.isFinite(swp)?swp+(g9-swp)*(1-Math.exp(-H*14)):g9;bk.set(-Math.sin(r),p.sw.up||0,-Math.cos(r)).normalize();}}
  for(const c of chains){const p=c.c;hp.lerpVectors(c.pp,c.hp,u);hq.slerpQuaternions(c.tp,c.tq,u);const k=(p.w||5)**2*H*H,d=Math.exp(-(p.c||4)*H),gust=(p.wind||0)*A.windPow*S*H*H*((p.gm??1)+.75*noise(A.clock,c.ph)),mc=Math.cos((c.lim||p.max||80)*Math.PI/180);
   for(let i=0;i<c.seg.length;i++){const s=c.seg[i],L=s.len*S;hq.multiply(s.rq);rd.copy(s.ax).applyQuaternion(hq);if(p.tr&&swp>0)rd.addScaledVector(bk,p.tr*swp/(1-Math.min(.9,p.tr*swp))).normalize();
    nx.copy(s.cur).sub(s.prev).multiplyScalar(d).add(s.cur);const kk=k*(p.taper?Math.pow(p.taper,i):1);
    nx.x+=(hp.x+rd.x*L-s.cur.x)*kk+A.wind.x*gust;nx.y+=(hp.y+rd.y*L-s.cur.y)*kk+G*(p.g??1)+A.wind.y*gust;nx.z+=(hp.z+rd.z*L-s.cur.z)*kk+A.wind.z*gust;
    if(p.flap){const f=p.flap*S*H*H*Math.sin(A.clock*(p.ff||9)+c.ph-i*1.1)*(.4+.6*i);nx.x+=f*c.hq.x*0+A.wind.z*f;nx.z-=A.wind.x*f;}
    v3.copy(nx).sub(hp);if(CD)v3.addScaledVector(fN,-v3.dot(fN));v3.normalize();
    if(p.r)for(const o of cols){ca.lerpVectors(o.pa,o.wa,u);ce.lerpVectors(o.pe,o.we,u);v1.copy(ce).sub(ca);v2.copy(hp).addScaledVector(v3,L);v4.copy(v2).sub(ca);const t=Math.max(0,Math.min(1,v4.dot(v1)/(v1.lengthSq()+1e-9)));v1.multiplyScalar(t).add(ca);v4.copy(v2).sub(v1);const D=v4.length(),R=(o.r+p.r)*S;if(D<R&&D>1e-6){v2.addScaledVector(v4,(R-D)/D);v3.copy(v2).sub(hp).normalize();}}
    if(p.floor!==false){const y=hp.y+v3.y*L,f=A.floor+(p.fl||.02)*S;if(y<f){const ny=Math.max(-1,Math.min(1,(f-hp.y)/L)),hz=Math.hypot(v3.x,v3.z);const w=Math.sqrt(Math.max(0,1-ny*ny));if(hz>1e-4){v3.x*=w/hz;v3.z*=w/hz;}else{v3.x=w;v3.z=0;}v3.y=ny;}}
    const dt=v3.dot(rd);if(dt<mc){v1.copy(v3).addScaledVector(rd,-dt);if(v1.lengthSq()<1e-9)v1.set(1,0,0);v1.normalize();v3.copy(rd).multiplyScalar(mc).addScaledVector(v1,Math.sqrt(1-mc*mc));}
    s.prev.copy(s.cur);s.cur.copy(hp).addScaledVector(v3,L);s.dir.copy(v3);
    dq.setFromUnitVectors(rd,v3);hq.premultiply(dq);hp.copy(s.cur);}}lateral();}
 function write(){for(const c of chains){hq.copy(c.hq);hp.copy(c.hp);for(const s of c.seg){v1.copy(s.cur).sub(hp).normalize();qa.copy(hq).multiply(s.rq);rd.copy(s.ax).applyQuaternion(qa);dq.setFromUnitVectors(rd,v1);qb.copy(dq).multiply(qa);/* 세계 회전 */s.b.quaternion.copy(hq).invert().multiply(qb);hq.copy(qb);hp.addScaledVector(v1,s.len*A.sc);}}}
 // ---- 날개를 화면 쪽으로: 몸이 어디를 보든 날개가 칼날처럼 얇게 서지 않게, 뒤로 젖히는 정도를 보는 각도에 맞춰 바꾼다(2D 원화의 '늘 펼쳐 보이는 날개')
 const W=X.wings?{L:bones[X.wings.L],R:bones[X.wings.R],b:{L:NaN,R:NaN},l:{L:0,R:0},f:{L:0,R:0},hand:{L:bones.wcL,R:bones.wcR},fan:{L:[0,1,2,3,4].map(k=>bones['pf'+k+'L']).filter(Boolean),R:[0,1,2,3,4].map(k=>bones['pf'+k+'R']).filter(Boolean)}}:null,WT=[[-180,12],[-150,30],[-122,42],[-104,-27],[-88,-28],[-64,-21],[-45,-12],[-20,-3],[0,10],[30,30],[60,44],[92,48],[114,46],[134,-22],[152,-12],[180,12]];
 function swept(a){a=((a+180)%360+360)%360-180;for(let i=1;i<WT.length;i++)if(a<=WT[i][0]){const p=WT[i-1],q=WT[i],u=(a-p[0])/(q[0]-p[0]),k=u*u*(3-2*u);return p[1]+(q[1]-p[1])*k;}return WT[0][1];}
 const OT=[[-180,0],[-122,0],[-104,1],[-60,1],[-24,0],[180,0]];function opened(a){a=((a+180)%360+360)%360-180;for(let i=1;i<OT.length;i++)if(a<=OT[i][0]){const p=OT[i-1],q=OT[i],u=(a-p[0])/(q[0]-p[0]);return p[1]+(q[1]-p[1])*u*u*(3-2*u);}return 0;}
 A.camYaw=NaN;A.rootYaw=NaN;
 function wings(dt){if(!W||!Number.isFinite(A.camYaw))return;qa.identity();for(let o=W.L.parent;o;o=o.parent)qa.premultiply(o.quaternion);v1.set(0,0,1).applyQuaternion(qa);let cy=Math.atan2(v1.x,v1.z),back=0,sp=0;if(Number.isFinite(A.rootYaw)){/* 날개는 무거워서 허리 비틀림을 조금만 따라온다: 베는 도중에 날개가 칼날처럼 서거나 앞뒤로 뒤집히지 않게 */let d=cy-A.rootYaw;const w9=A.cur&&A.cur.m.whirl;if(w9){/* 공중에서 한 바퀴 도는 동작: 동작에 적힌 도는 각 [[시각, 도], …]은 비틀림이 아니라 몸이 정말 돈 것이라 날개도 함께 돈다 */let i=1;while(i<w9.length-1&&A.t>w9[i][0])i++;const p=w9[i-1],n=w9[i],u=Math.max(0,Math.min(1,(A.t-p[0])/Math.max(1e-3,n[0]-p[0])));sp=(p[1]+(n[1]-p[1])*u)*Math.PI/180;d-=sp;const z=w9[w9.length-1][0];W.w9=Math.max(0,Math.min(1,(A.t-w9[0][0])/.1,1-(A.t-z)/.16));}else W.w9=0;d-=2*Math.PI*Math.round(d/(2*Math.PI));d-=(A.turn||0)*.85;/* 화면을 보려고 돌린 만큼은 비틀림이 아니다 */const keep=X.wings.keep??.35;back=-d*(1-keep);cy+=back;}
  if(back){qb.setFromAxisAngle(v2.set(0,1,0),back);qi.copy(qa).invert().multiply(qb).multiply(qa);for(const s of ['L','R'])W[s].quaternion.premultiply(qi);}
  /* 동작이 날개를 앞으로 감싸면(망토처럼) 화면 쪽으로 돌리던 보정을 푼다: 감싼 날개는 옆에서 이미 넓게 보인다 */
  if(!W.o)W.o={L:0,R:0};for(const s of ['L','R']){const h=W.hand[s];if(!h||!X.wings.wrap||!(A.cur&&A.cur.name===X.wings.wrap.clip)){W.o[s]=0;continue;}const q=s==='L'?1:-1;v1.copy(h.position).applyQuaternion(h.parent.quaternion).add(h.parent.position).applyQuaternion(W[s].quaternion).applyQuaternion(qa);const F=Math.atan2(v1.x*Math.sin(cy)+v1.z*Math.cos(cy),q*(v1.x*Math.cos(cy)-v1.z*Math.sin(cy)))*180/Math.PI,u=Math.max(0,Math.min(1,(F-X.wings.wrap.from)/(X.wings.wrap.to-X.wings.wrap.from))),g9=Math.max(0,Math.min(1,(Math.abs(Math.sin(cy-A.camYaw))-X.wings.wrap.side)/.2));W.o[s]=u*u*(3-2*u)*g9*g9*(3-2*g9);}
  const psi=(cy-sp-A.camYaw)*180/Math.PI,k=dt>0?1-Math.exp(-dt/(X.wings.tau||.16)):0;
  const far9=X.wings.far,FR=far9&&far9.rest,rk=FR&&!(A.cur&&A.cur.m&&A.cur.m.hit)&&!(A.cur&&A.cur.base==='death')?1:0;W.rk=!init||!Number.isFinite(W.rk)?rk:W.rk+(rk-W.rk)*(dt>0?1-Math.exp(-dt/.13):0);const F9=n=>FR&&FR[n]!=null?far9[n]+(FR[n]-far9[n])*W.rk:far9[n];/* 서 있거나 걸을 때는 먼 날개를 바깥으로 더 펴서 머리 위로 처지지 않게 한다 */
  for(const s of ['L','R']){const q=s==='L'?1:-1,o9=1-W.o[s],b=(swept(-q*psi)-X.wings.base)*o9-W.o[s]*(X.wings.wrap?X.wings.wrap.near||0:0)*Math.max(0,-q*Math.sin(psi*Math.PI/180)),dead=A.cur&&A.cur.base==='death',far=X.wings.far,fw=A.cur&&A.cur.m&&A.cur.m.hit?(far&&far.atk)??.4:1,fo=far&&!dead?opened(-q*psi)*fw*o9:0,fn=far&&!dead?opened(q*psi)*fw*o9:0,l=dead?0:(X.wings.lift||0)*q*Math.sin(psi*Math.PI/180)*(1-fo-fn)+(fo?F9('lift')*fo:0)+(fn?(far.near||0)*fn:0),ne=X.wings.near,na=ne&&fn&&A.cur&&A.cur.m&&A.cur.m.hit&&!(X.wings.wrap&&A.cur.name===X.wings.wrap.clip)?fn*Math.max(0,Math.min(1,(A.t-A.cur.m.hit+.16)/.13)):0;W.n=W.n||{L:0,R:0};W.n[s]=Number.isFinite(W.b[s])&&init?W.n[s]+(na-W.n[s])*(dt>0?1-Math.exp(-dt/(na>W.n[s]?.06:.2)):0):na;if(!Number.isFinite(W.b[s])||!init){W.b[s]=b;W.l[s]=l;W.f[s]=fo;}else{W.b[s]+=(b-W.b[s])*k;W.l[s]+=(l-W.l[s])*k;W.f[s]+=(fo-W.f[s])*k;}
   /* 옆을 볼 때 먼 쪽 날개는 손목과 칼깃을 바깥으로 펼친다: 접힌 채면 머리 위에 갈고리처럼 선다 */
   if(W.f[s]>.01&&far){const z=q*W.f[s]*Math.PI/180;qb.setFromAxisAngle(v2.set(0,0,1),z*F9('hand'));W.hand[s].quaternion.premultiply(qb);W.fan[s].forEach((o,i)=>{qb.setFromAxisAngle(v2.set(0,0,1),z*F9('fan')*(1-i/4*.88));o.quaternion.premultiply(qb);});}
   /* 베며 내딛는 순간 몸이 꺼지는 만큼 가까운 날개는 뒤로 치켜 올라가 깃이 부채처럼 펴진다: 두건과 휘날리는 자락이 날개에 가리지 않는다 */
   if(W.n[s]>.01){const ne=X.wings.near,z=q*W.n[s]*Math.PI/180;qb.setFromAxisAngle(v2.set(0,0,1),z*ne.hand);W.hand[s].quaternion.premultiply(qb);W.fan[s].forEach((o,i)=>{qb.setFromAxisAngle(v2.set(0,0,1),z*ne.fan*(1-i/4*.88));o.quaternion.premultiply(qb);});qb.setFromAxisAngle(v2.set(0,0,1),z*ne.lift);W[s].quaternion.premultiply(qb);}
   qb.setFromAxisAngle(v2.set(0,1,0),q*W.b[s]*Math.PI/180);qi.copy(qa).invert().multiply(qb).multiply(qa);W[s].quaternion.premultiply(qi);/* 세운 축(바닥에 수직)으로 돌려야 몸을 숙여도 깃 끝 높이가 그대로다 */qb.setFromAxisAngle(v2.set(0,0,1),q*W.l[s]*Math.PI/180);W[s].quaternion.premultiply(qb);
   if(far&&far.scale){const n9=q*Math.sin(psi*Math.PI/180),u9=dead?0:Math.max(0,Math.min(1,(n9-.08)/.6)),e9=u9*u9*(3-2*u9);W.d=W.d||{L:0,R:0};if(!init)W.d[s]=e9;else W.d[s]+=(e9-W.d[s])*k;W[s].scale.setScalar(1-(1-far.scale)*W.d[s]);}/* 먼 쪽 날개는 작게: 원화처럼 앞뒤가 바로 갈린다 */
   /* 동작이 날개를 화면과 나란히 세우면(칼날처럼 얇아지면) 보이는 쪽으로 조금 되돌린다 */
   v1.set(0,0,1).applyQuaternion(W[s].quaternion).applyQuaternion(qa);const hz=Math.hypot(v1.x,v1.z);if(hz>.2){const R=Math.PI,wr=x=>{return x-2*R*Math.round(x/(2*R));},yt=cy+q*(W.b[s]+X.wings.base)*R/180,dl=wr(Math.atan2(v1.x,v1.z)-yt);let t0=wr(yt-A.camYaw);if(t0>R/2)t0-=R;else if(t0<-R/2)t0+=R;const th=t0+dl,m=Math.abs(th),l0=.66,l1=.98;if(m>l0&&o9>.02&&!(W.w9>.99)){/* 도는 동안에는 날개가 옆으로 서는 때를 그냥 지나간다 */const tn=Math.sign(th)*(l0+(l1-l0)*(1-Math.exp(-(m-l0)/(l1-l0))));qb.setFromAxisAngle(v2.set(0,1,0),(tn-th)*o9*(1-(W.w9||0)));qi.copy(qa).invert().multiply(qb).multiply(qa);W[s].quaternion.premultiply(qi);}}
   /* 칼을 치켜들며 몸을 틀면 먼 날개가 등 뒤로 넘어가 머리 뒤에 깃발처럼 선다: 앞쪽(보는 쪽)에서 너무 돌아가지 않게 잡는다 */
   if(far&&far.az&&W.d&&W.d[s]>.01&&W.hand[s]){v1.copy(W.hand[s].position).applyQuaternion(W.hand[s].parent.quaternion).add(W.hand[s].parent.position).applyQuaternion(W[s].quaternion).applyQuaternion(qa);const sg=Math.sin(psi*Math.PI/180)<0?-1:1,cc=Math.cos(A.camYaw),ss=Math.sin(A.camYaw),az=Math.atan2(-(v1.x*ss+v1.z*cc),(v1.x*cc-v1.z*ss)*sg)*180/Math.PI,m=Math.abs(az),[a0,a1]=far.az;if(m>a0){const over=m-a0-(a1-a0)*(1-Math.exp(-(m-a0)/(a1-a0)));qb.setFromAxisAngle(v2.set(0,1,0),-sg*Math.sign(az)*over*W.d[s]*(1-(W.w9||0))*Math.PI/180);qi.copy(qa).invert().multiply(qb).multiply(qa);W[s].quaternion.premultiply(qi);}}
   /* 먼 쪽 날개가 화면에서 서는 각도를 잡는다: 베느라 몸이 기울어도 머리 위로 치솟지 않고 머리 뒤에 낮고 작게 남는다 */
   if(far&&far.top!=null&&W.d&&W.d[s]>.01&&W.hand[s]){v1.copy(W.hand[s].position).applyQuaternion(W.hand[s].parent.quaternion).add(W.hand[s].parent.position).applyQuaternion(W[s].quaternion).applyQuaternion(qa);const X9=v1.x*Math.cos(A.camYaw)-v1.z*Math.sin(A.camYaw),th=Math.atan2(v1.y,Math.abs(X9))*180/Math.PI,atk=A.cur&&A.cur.m&&A.cur.m.hit?1:0,hi=atk?(far.topAtk??far.top):far.top,over=th-hi;let cut=over>0?over*(atk?.96:.86):0;W.c=W.c||{L:0,R:0};if(!init)W.c[s]=cut;else W.c[s]+=(cut-W.c[s])*(dt>0?1-Math.exp(-dt/.035):0);const z=-(X9<0?-1:1)*W.c[s]*W.d[s]*(1-(W.w9||0))*Math.PI/180;qb.setFromAxisAngle(v2.set(Math.sin(A.camYaw),0,Math.cos(A.camYaw)),z);qi.copy(qa).invert().multiply(qb).multiply(qa);W[s].quaternion.premultiply(qi);}}}
 /** 원화의 '비스듬한 앞모습': 걷는 다리는 그대로 두고 허리 위만 보는 쪽으로 돌린다. 칼을 휘두를 때는 조금만 */
 const TQ=(X.turn&&X.turn.b||[]).filter(q=>bones[q[0]]).map(q=>({b:bones[q[0]],s:q[1]}));let tv=NaN,tr=0;
 function turn3q(dt){if(!TQ.length||!Number.isFinite(A.camYaw)||!Number.isFinite(A.rootYaw))return;const m=A.cur&&A.cur.m,w=m&&m.hit?(X.turn.atk??.4):A.cur&&A.cur.base==='death'?0:1,g=-(X.turn.max||.42)*Math.sin(A.rootYaw-A.camYaw)*w;if(!Number.isFinite(tv)||!init)tv=g;else tv+=(g-tv)*(1-Math.exp(-dt*7));
  /* 걷지 않을 때는 발까지 통째로 조금 돌아선다: 2D 원화처럼 옆을 봐도 가슴과 얼굴이 보인다. 맞거나 쓰러질 때는 돌던 만큼을 지킨다 */
  if(X.turn.root&&bones.root){const n=A.cur&&A.cur.name;if(!/death|hit/.test(n||'')||!init){const k=(m&&m.hit?(X.turn.rootAtk??.4):m&&m.speed?(X.turn.rootWalk??0):1),gr=-X.turn.root*Math.sin(A.rootYaw-A.camYaw)*k;if(!init)tr=gr;else tr+=(gr-tr)*(1-Math.exp(-dt*(m&&m.hit?9:5)));}qb.setFromAxisAngle(v2.set(0,1,0),tr);bones.root.quaternion.copy(rest.root.q).premultiply(qb);bones.root.position.copy(rest.root.p).applyQuaternion(qb);}
  A.turn=tv+tr/.85;for(const q of TQ){qb.setFromAxisAngle(v2.set(0,1,0),tv*q.s);q.b.quaternion.premultiply(qb);}}
 // ---- 조각 인형(X.puppet): 보는 쪽마다 그 쪽 원화 조각을 보이고, 몸은 늘 원화가 그려진 각도 둘레에 머문다
 const PU=X.puppet||null,PV=PU||X.card?new Float32Array(16):null;let cls='',was9='',pt9=0,pr9=0,ai9=0,arm9='F';const leg9={L:0,R:0},D9=Math.PI/180,w9=x=>x-2*Math.PI*Math.round(x/(2*Math.PI)),view9=V(),rt9=V(),up9=V(),qw=Q(),qb9=Q(),qc9=Q(),ey9=V([0,1,0]);A.vis=PV;A.view=0;
 const ss9=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},PT=PV?new Float32Array(16):null;
 const tab=(T9,x)=>{for(let i=1;i<T9.length;i++)if(x<=T9[i][0]){const p=T9[i-1],q=T9[i],u=(x-p[0])/(q[0]-p[0]);return p[1]+(q[1]-p[1])*u;}return T9[T9.length-1][1];};
 const worldQ=(b,o)=>{o.identity();for(let p=b;p;p=p.parent)o.premultiply(p.quaternion);return o;};
 const PG=PU?(PU.gaze||[[0,0],[13,10],[14,20],[45,28],[90,33],[115,38]]):null,PB=PU?(PU.back||.45):0;
 function turnY(b,a){/* 세계의 세운 축으로 a 만큼 돌린다 */if(Math.abs(a)<1e-5)return;worldQ(b.parent,qw);qb9.setFromAxisAngle(ey9,a);qc9.copy(qw).invert().multiply(qb9).multiply(qw);b.quaternion.premultiply(qc9);}
 function yawOf(b){v1.set(0,0,1).applyQuaternion(worldQ(b,qw));return Math.atan2(v1.x,v1.z);}
 /* 보는 쪽 정하기: S 비스듬한 옆, F 앞, B 뒤. 화면 왼쪽을 볼 때는 짝 동작(m)을 써서 칼이 늘 화면 앞쪽으로 나온다. 휘두르는 동안에는 바꾸지 않는다 */
 let sg9=1,rel9=0,side9='';const vary=n=>{n=n.replace(/m$/,'');return side9&&clips[n+'m']?n+'m':n;};
 function classify(next){if(!Number.isFinite(A.camYaw))return;const m=A.cur&&A.cur.m,nx=next&&clips[next.replace(/m$/,'')],to=Number.isFinite(A.aimYaw)&&(nx?nx.m.hit:m&&m.hit)?A.aimYaw:Number.isFinite(A.rootYaw)?A.rootYaw:0;rel9=w9(to-A.camYaw)/D9;const a=Math.abs(rel9);
  if(!init||!cls||nx&&nx.m.hit)cls=a>112?'B':a<13?'F':'S';else if(m&&m.hit&&A.t<(m.lock??m.hit+.45)||/death/.test(A.cur?.base||''))return;
  else if(cls==='B'){if(a<102)cls='S';}else if(a>114)cls='B';else if(cls==='F'){if(a>17)cls='S';}else if(a<9)cls='F';
  if(!init||!A.cur||(cls==='F'?a:cls==='B'?180-a:99)>5)sg9=rel9<0?-1:1;side9=(sg9<0)!==(cls==='B')?'m':'';}
 function steer(dt){if(!Number.isFinite(A.camYaw))return;const real=w9((Number.isFinite(A.rootYaw)?A.rootYaw:0)-A.camYaw)/D9,a=Math.abs(rel9),sg=sg9,c=cls,m=A.cur&&A.cur.m,nm=A.cur&&A.cur.base;
  const d=c==='B'?180-(180-a)*PB:c==='F'?a*.75:tab(PG,Math.max(14,Math.min(115,a))),g=w9((d*sg-real)*D9),jump=!init||(c!==was9&&(c==='B'||was9==='B'));was9=c;
  const kr=nm==='death'||nm==='hit'?NaN:m&&m.hit?(PU.rootAtk??.62):m&&m.speed?(PU.rootWalk??.2):1,lim=(PU.root??52)*D9;let gr=Number.isFinite(kr)?Math.max(-lim,Math.min(lim,g*kr)):pr9;if(jump)pr9=Number.isFinite(kr)?gr:Math.max(-lim,Math.min(lim,g));else pr9+=(gr-pr9)*(1-Math.exp(-dt*(m&&m.hit?9:5)));
  const gt=g-pr9;if(jump)pt9=gt;else pt9+=(gt-pt9)*(1-Math.exp(-dt*8));
  qb.setFromAxisAngle(v2.set(0,1,0),pr9);bones.root.quaternion.copy(rest.root.q).premultiply(qb);bones.root.position.copy(rest.root.p).applyQuaternion(qb);for(const [n,k] of [['spine',.3],['chest',.35],['chest2',.35]]){qb.setFromAxisAngle(v2.set(0,1,0),pt9*k);bones[n].quaternion.premultiply(qb);}A.turn=(pt9+pr9)/.85;
  /* 허리를 비틀어도 가슴 판이 모로 서지 않게: 원화 각도에서 벗어난 만큼을 부드럽게 줄이고, 줄인 만큼 두 팔은 제 방향을 지킨다 */
  const base=A.camYaw+(c==='B'?Math.PI-sg*(PU.backYaw??0)*D9:c==='F'?0:sg*(PU.psi??28)*D9),soft=(x,L)=>L*Math.tanh(x/L);
  for(const [n,L,ks] of [['hips',PU.limHip??34,['thighL','thighR','spine']],['chest',PU.lim??24,['clavL','clavR','neck']]]){const b=bones[n],x=w9(yawOf(n==='chest'?bones.chest2:b)-base),k=soft(x,L*D9)-x;turnY(b,k);for(const q of ks)if(bones[q])turnY(bones[q],-k);}
  {const b=bones.head,x=w9(yawOf(b)-base),k=soft(x,(PU.limHead??20)*D9)-x;turnY(b,k);}
  {const z=m&&m.aim?w9((rel9-(d*sg+(A.cur.name!==A.cur.base?-m.aim:m.aim)))*D9):0,L=(PU.aim??50)*D9,t=A.t,k=m&&m.aim?ss9((t-m.snap+.26)/.34)*(1-ss9((t-m.hit-.34)/.48)):0;ai9=Math.max(-L,Math.min(L,z))*k;if(Math.abs(ai9)>1e-4)for(const s of ['L','R']){turnY(bones['clav'+s],ai9*.4);turnY(bones['arm'+s],ai9*.6);}}
  A.view=c==='B'?PU.torso.B:c==='F'?PU.torso.F:sg>0?PU.torso.S:PU.torso.M;arm9=c==='B'?'B':'F';}
 const RL=PU?PU.roll.map(r=>({r,b:bones[r.b],ax:V(r.ax),n:V(r.n),e:V(r.ax).cross(V(r.n)),a:NaN,arm:r.arm&&bones[r.arm],aa:r.aa&&V(r.aa)})).filter(q=>q.b):[],m9=new T.Matrix4();
 function faces(dt){if(!PU||!Number.isFinite(A.camYaw))return;const el=.314,cy=Math.cos(A.camYaw),sy=Math.sin(A.camYaw);view9.set(sy*Math.cos(el),Math.sin(el),cy*Math.cos(el));rt9.set(cy,0,-sy);up9.crossVectors(view9,rt9);
  for(const q of RL){worldQ(q.b.parent,qa);if(q.r.k==='d'){/* 어깨 덮개: 화면을 마주 보고, 몸이 기운 만큼과 팔이 들린 만큼의 일부만 따라 돈다 */
     worldQ(bones.chest2,qb);v1.set(0,1,0).applyQuaternion(qb);const lean=Math.atan2(-v1.dot(rt9),v1.dot(up9));worldQ(q.arm,qb);v1.copy(q.aa).applyQuaternion(qb);const X9=v1.dot(rt9),Y9=v1.dot(up9),ln=Math.hypot(X9,Y9),s9=q.r.b.endsWith('R')!==(arm9==='B')?-1:1,a0=Math.atan2(-.93,.37*s9);let da=w9(Math.atan2(Y9,X9)-a0)*Math.min(1,ln/.5);da=Math.max(-1.7,Math.min(1.7,da));const w=lean*.6+da*(PU.del??.42);if(!init||!Number.isFinite(q.a))q.a=w;else q.a+=w9(w-q.a)*(1-Math.exp(-dt*28));
     m9.makeBasis(rt9,up9,view9);qb.setFromRotationMatrix(m9).multiply(qc9.setFromAxisAngle(v2.set(0,0,1),q.a));q.b.quaternion.copy(qa.invert()).multiply(qb);continue;}
   /* 앞이나 뒤에서 본 발: 뒤꿈치를 들면 발등 판이 바닥에 묻혀 잘려 보인다 → 숙임을 거의 빼고 발 전체가 들리게 한다 */
   let off9=null;if(q.r.k==='f'){const y9=yawOf(q.b.parent),sd=Math.abs(Math.sin(w9(y9-A.camYaw))),w=.88*(1-ss9((sd-.42)/.40));if(w>.01){qb9.setFromAxisAngle(ey9,y9);qc9.copy(qa).slerp(qb9,w);off9=qb9.copy(qa).invert().multiply(qc9);qa.copy(qc9);}}
   v1.copy(view9).applyQuaternion(qi.copy(qa).invert());const x=v1.dot(q.n),y=v1.dot(q.e),l=Math.hypot(x,y);let t=Math.atan2(y,x);if(!init||!Number.isFinite(q.a))q.a=t;else q.a+=w9(t-q.a)*(1-Math.exp(-dt*70*Math.min(1,l*l*2.2)));q.b.quaternion.setFromAxisAngle(q.ax,q.a);if(off9)q.b.quaternion.premultiply(off9);}
  PT.fill(0);PT[0]=1;PT[A.view]=1;PT[PU.arms[arm9]]=1;
  for(const s of ['L','R']){const f=w9(yawOf(bones['foot'+s])-A.camYaw)/D9,a=Math.abs(f);let k=leg9[s];const want=a>118?3:a<28?0:f>0?1:2;if(!init)k=want;else if(k===3){if(a<106)k=want;}else if(k===0){if(a>36)k=want;}else if(a<20)k=0;else if(a>126)k=3;else if((k===1)!==(f>0))k=f>0?1:2;leg9[s]=k;PT[PU.legs[s][k]]=1;}
  for(let i=0;i<16;i++){if(!init||!(dt>0)&&!PV[i]){PV[i]=PT[i];continue;}const q=dt/.09;if(PT[i])PV[i]=PV[i]<0?Math.min(1,1+PV[i]+q):Math.min(1,PV[i]+q);else if(PV[i])PV[i]=Math.min(0,(PV[i]>0?-PV[i]:PV[i])+q);if(Math.abs(PV[i])<1e-3)PV[i]=PT[i]?1e-3:0;}
  const u=mesh.material&&mesh.material.userData&&mesh.material.userData.u9;if(u&&u.uVis9)u.uVis9.value=PV;}
 // ---- 카드 인형(X.card): 원화에서 뗀 조각을 카드 한 장의 앞뒤 층으로 세운다. 늘 화면을 마주 보고 조금만 돌아 앞뒤 깊이를 보인다. 오른쪽을 보는 몸 하나로 짜고 왼쪽은 그림을 통째로 뒤집는다(A.mirror)
 const CD=X.card||null,Z9=V([0,0,1]);let L9solo=false,set9='',par9=0,seat9=0,halo9=0,add9=0;A.mirror=1;A.flips=0;
 if(CD)for(const n in clips){const m=clips[n].m;if(m.cut)m.at9=m.cut.map(i=>{const T0=i/clips[n].fps;let b=T0;for(const v of m.vis)if(v[0]>T0-1e-6&&v[0]<=T0+1/clips[n].fps+1e-6)b=v[0];return b;});}
 if(CD)for(const n of Object.keys(clips))if(/S$/.test(n)){const b=n.slice(0,-1);clips[b]=clips[n];if(clips[n].m.solo)clips[b+'F']=clips[b+'B']=clips[n];/* 한 보기로만 짠 큰 동작은 앞·뒤에서 불러도 그것이 나온다 */}// 길이·때를 물을 때는 보기와 무관한 이름으로 찾는다(atk1 → atk1S)
 const viewAt=(c,t)=>{let r=c.m.vis[0];for(const v of c.m.vis)if(t>=v[0]-1e-6)r=v;return r;};
 const varyC=n=>clips[n+cls]?n+cls:clips['idle'+cls]?'idle'+cls:n;
 /* 어느 원화로 설까: S 비스듬한 옆, F 앞, B 뒤. 휘두르거나 쓰러지는 동안에는 바꾸지 않는다 */
 /** 이쪽을 치면 등 그림으로 서는가 */A.behind=yaw=>Number.isFinite(A.camYaw)&&Math.abs(w9(yaw-A.camYaw))/D9>(cls==='B'?(A.back||112)-14:(A.back||112));
 let since9=null;
 function classC(next){if(!Number.isFinite(A.camYaw)){if(!cls)cls='S';return;}const m=A.cur&&A.cur.m,nx=next&&clips[next+'S'],hot=nx&&nx.m.hit,to=Number.isFinite(A.aimYaw)&&(nx?hot:m&&m.hit)?A.aimYaw:Number.isFinite(A.rootYaw)?A.rootYaw:0;rel9=w9(to-A.camYaw)/D9;if(next?nx&&nx.m.solo:m&&m.solo){/* 비스듬한 앞으로만 짠 큰 동작: 어디서 불러도 그 보기로 서고, 하는 동안 돌아서지 않는다 */cls='S';L9solo=true;/* 이 동작에서 돌아올 때도 한 번 */if(next){const s9=Math.abs(rel9),M=init&&Math.min(s9,180-s9)<25?A.mirror:rel9<0?-1:1;/* 바로 앞뒤에서는 서 있던 좌우 그대로: 치는 팔이 화면 반대쪽으로 옮겨 가지 않는다 */if(M!==A.mirror){A.mirror=M;A.flips++;seat9=1;}}return;}
  const a=Math.abs(rel9),busy=!hot&&(m&&m.hit&&A.t<(m.lock??m.hit+.45)||/death/.test(A.cur?.base||'')||nx&&/death|hit/.test(next));let c=cls;
  const b9=A.back||112;/* 뒤 그림으로 넘어가는 각도(표의 back): 등 뒤로 막 넘어간 영웅에게 옆 그림으로 칠 보스는 넓게 준다 */if(!init||!c||hot)c=a>b9?'B':a<16?'F':'S';else if(!busy){/* R4424: 등 그림으로 넘나드는 것은 .2초를 머문 뒤에. 뒤를 스쳐 간 영웅 때문에 등이 잠깐 번쩍이던 것 */const q9=c!=='B'&&a<=b9+2&&a>134&&/^walk/.test(A.cur?.base||'')/* 비스듬히 오래 멀어져 걸으면(.7초) 그때는 등을 보인다. 싸움의 짧은 걸음에는 안 바뀐다 */,w=q9||(c==='B'?a<b9-14:a>b9+2);if(!w)since9=null;else since9??=A.clock;const go=w&&A.clock-since9>=(q9?.7:.2);if(c==='B'){if(go)c='S';}else if(go)c='B';else if(c==='F'){if(a>23)c='S';}else if(a<10)c='F';}
  let M=A.mirror;if(!init||!busy&&!(c==='F'&&cls==='F')&&(c==='B'?180-a:a)>(L9solo?25:5))M=rel9<0?-1:1;if((c==='B'?180-a:a)>25)L9solo=false;cls=c;if(M!==A.mirror){A.mirror=M;A.flips++;seat9=1;}}
 function place9(){if(!CD||!A.at)return;const c=Math.cos(A.camYaw),s=Math.sin(A.camYaw),[x,h,z]=A.at,u=(x*c-z*s)*A.mirror,w=x*s+z*c,g=A.grp||scene.parent;g.position.set(u*c+w*s,h,-u*s+w*c);g.rotation.y=A.camYaw;}
 /** 원화가 바뀌는 순간: 쉬는 자리에서 벗어나 흔들리던 만큼을 재 두었다가(dev9) 새 원화의 자리에 그대로 얹는다(carry9). 자락이 새 모양으로 채이듯 튀지 않는다 */
 let carry=0;
 function dev9(){for(const c of chains){hp.copy(c.hp);hq.copy(c.tq);for(const s of c.seg){hq.multiply(s.rq);rd.copy(s.ax).applyQuaternion(hq);v3.copy(s.cur).sub(hp).normalize();s.d9=Math.max(-.6,Math.min(.6,Math.atan2(v1.crossVectors(rd,v3).dot(fN),rd.dot(v3))));dq.setFromUnitVectors(rd,v3);hq.premultiply(dq);hp.copy(s.cur);}}}
 function carry9(){carry=0;for(const c of chains){c.pp.copy(c.hp);c.tp.copy(c.tq);hp.copy(c.hp);hq.copy(c.tq);for(const s of c.seg){hq.multiply(s.rq);rd.copy(s.ax).applyQuaternion(hq);v3.copy(rd).applyAxisAngle(fN,s.d9||0);v4.copy(s.cur).sub(s.prev).multiplyScalar(s.new9?0:.5);s.new9=0;s.cur.copy(hp).addScaledVector(v3,s.len*A.sc);s.prev.copy(s.cur).sub(v4);dq.setFromUnitVectors(rd,v3);hq.premultiply(dq);hp.copy(s.cur);}}}
 const restSide9=(CD,v)=>CD.rest[v]||CD.rest[v?.[0]]||CD.rest.S;
 /** 사슬이 돌아가려는 자리를 지금 원화의 것으로 바꾼다. 표에 없는 묶음(R4571: 앞모습의 FU, 등모습의 BU 처럼 한 동작에서만 쓰는 것)은 같은 쪽에서 본 그림의 자리를 쓴다. 옆모습 자리를 쓰면 옷자락이 허리에서 떨어져 찢겨 보인다 */
 function setRest(v){if(init&&set9&&!seat9){dev9();carry=1;}A.set=set9=v;const R=restSide9(CD,v);for(const c of chains){const r=R[X.chains.indexOf(c.c)]||CD.rest.S[X.chains.indexOf(c.c)];if(!r)continue;c.lim=r.l||0;if(r.n||c.new9)for(const s of c.seg){s.d9=0;s.new9=1;}c.new9=r.n;c.a9=r.a;c.seg.forEach((s,i)=>s.rq.setFromAxisAngle(Z9,r.a[i]));const b=c.seg[0].b;b.position.set(r.p[0],r.p[1],rest[b.name].p.z);}
  ringC();}
 /** 이웃 사슬 사이의 제 간격을 지금 쉬는 자리에서 다시 잰다 */
 function ringC(){for(const Q9 of rings){Q9.d=[];const P9=Q9.cs.map(c=>{const o=[],q=v3.copy(c.seg[0].b.position).clone();let a=0;for(const s of c.seg){a+=2*Math.atan2(s.rq.z,s.rq.w);q.add(v1.copy(s.ax).applyAxisAngle(Z9,a).multiplyScalar(s.len));o.push(q.clone());}return o;});for(let i=0;i<P9.length;i++){const a=P9[i],b=P9[(i+1)%P9.length],o=[];for(let j=0;j<Math.min(a.length,b.length);j++)o.push(Q9.r.open&&i===P9.length-1?NaN:a[j].distanceTo(b[j]));Q9.d.push(o);}}}
 /** 동작이 옷자락과 다리의 쉬는 모양을 굽힌다(m.bend: 사슬 번호 → [시각, 마디마다 더할 각도(도)…]): 무릎을 꿇을 때 앞자락은 무릎 위로 걸리고 뒷자락은 바닥에 눕는다 */
 let bent9=false,dip9=0;const gr9={};
 function bend9(m){const B=m.bend;if(!B&&!bent9)return;chains.forEach(c=>{const K9=B&&B[X.chains.indexOf(c.c)];if(!c.a9||!K9&&!c.bn)return;c.bn=!!K9;let i=1;if(K9){while(i<K9.length-1&&A.t>K9[i][0])i++;}const p=K9&&K9[i-1],q=K9&&K9[i],u=K9?ss9((A.t-p[0])/(q[0]-p[0])):0;c.seg.forEach((s,j)=>s.rq.setFromAxisAngle(Z9,c.a9[j]+(K9?((p[j+1]||0)*(1-u)+(q[j+1]||0)*u)*D9:0)));});bent9=!!B;ringC();}
 function cardC(dt){const m=A.cur.m,V9=viewAt(A.cur,A.t),nm=A.cur.base,dead=nm==='death';if(V9[2]!==set9)setRest(V9[2]);bend9(m);
  /* 치는 동안 그림은 묶이고 영웅은 돌아 나갈 수 있다: 그 그림이 견디는 만큼만 비스듬히 돌린다(R4424). 더 돌면 겹쳐 둔 조각(정강이·소매)이 몸 밖으로 벌어진다 */const a=Math.abs(rel9),t9=m.hit&&!/S$/.test(A.cur.name)?9:cls==='S'?13:cls==='F'?13.8:(180-(A.back||112))*.42,g=cls==='S'?Math.max(-t9,Math.min(t9,(a-52)*.3)):cls==='F'?Math.max(-t9,Math.min(t9,rel9*A.mirror*.6)):-Math.min((180-a)*.42,t9);par9=!init?g:par9+(g-par9)*(1-Math.exp(-dt*7));qb.setFromAxisAngle(ey9,par9*D9);bones.root.quaternion.copy(rest.root.q).premultiply(qb);
  if(m.hit&&bones.hips&&/S$/.test(A.cur.name)/* 보고 있는 그림의 방향으로: 치고 난 뒤 보는 방향의 갈래(cls)가 먼저 바뀌어도 숙인 몸이 한 장면에 펴지지 않는다 */){const f=Math.atan2(-Math.cos(rel9*D9)*.5,Math.abs(Math.sin(rel9*D9))),k=ss9((A.t-m.snap+.12)/.2)*(1-ss9((A.t-m.hit-.30)/.42));const q9=A.low&&typeof A.low==='object'?A.low[nm]:A.low,lo=Number.isFinite(q9)?Math.max(0,Math.min(.3,q9)):0;/* 표의 low: 옆모습에서 무기가 영웅 머리 위로 지나가는 큰 보스를 그만큼 더 숙인다 */dip9=Math.max(lo?-.38:-.30,Math.min(.24,f*(CD.aim??.5)-lo))*k;bones.hips.quaternion.premultiply(qb.setFromAxisAngle(Z9,dip9));}else if(dip9){dip9*=Math.exp(-dt*8);if(Math.abs(dip9)<.003||dead)dip9=0;else if(bones.hips&&sidePic9(V9[2]))bones.hips.quaternion.premultiply(qb.setFromAxisAngle(Z9,dip9));}/* R4531 치다가 끊기면 숙였던 만큼을 한 장면에 펴지 않고 풀어 준다 */
  if(CD.spin&&bones[CD.spin.b]){const w=m.hit?Math.max(0,Math.min(1,A.t/m.snap))*(1-ss9((A.t-m.hit-.1)/.7)):0;halo9+=dt*(dead?0:CD.spin.v+(CD.spin[nm]??1.2)*w);bones[CD.spin.b].quaternion.multiply(qb.setFromAxisAngle(Z9,halo9));}
  const F8=CD.forms&&CD.forms[A.form|0]||null;/* 모습(A.form, 싸움의 국면이 바꾼다): on 더 보일 묶음, grow 뼈 배율, add 몸가짐에 더할 각도(도) */
  for(const n of CD.grow||[]){const b=bones[n],T9=m.grow&&m.grow[n],w9=dead&&F8&&F8.dead?.[n]!=null?F8.dead[n]:F8&&F8.grow?.[n]!=null?F8.grow[n]:1/* dead: 쓰러질 때만 다른 배율 */,k9=gr9[n]=!init||gr9[n]==null?w9:gr9[n]+(w9-gr9[n])*(1-Math.exp(-dt*9))/* 모습이 바뀔 때 뚝 끊기지 않게 */;b.scale.setScalar(Math.max(1e-4,(T9?tab([[-1,T9[0][1]],...T9],A.t):1)*k9));}
  if(CD.forms){const D8=F8&&F8.add&&F8.add[cls],w8=D8&&!m.solo&&!dead?1:0;add9=!init?w8:add9+(w8-add9)*(1-Math.exp(-dt*6));if(D8&&add9>.002)for(const n in D8)if(bones[n])bones[n].quaternion.premultiply(qb.setFromAxisAngle(Z9,D8[n]*add9*D9));}
  PT.fill(0);PT[0]=1;for(const s of V9[1])PT[s]=1;if(F8&&F8.on)for(const s of F8.on[V9[2][0]]||[])PT[s]=1;const F9=CD.fade||1e-4;for(let i=0;i<16;i++){if(!init||!(dt>0)&&!PV[i]){PV[i]=PT[i];continue;}const q=dt/F9;if(PT[i])PV[i]=PV[i]<0?Math.min(1,1+PV[i]+q):Math.min(1,PV[i]+q);else if(PV[i])PV[i]=Math.min(0,(PV[i]>0?-PV[i]:PV[i])+q);if(Math.abs(PV[i])<1e-3)PV[i]=PT[i]?1e-3:0;}
  const u=mesh.material&&mesh.material.userData&&mesh.material.userData.u9;if(u&&u.uVis9)u.uVis9.value=PV;
  const c9=Math.cos(A.camYaw+par9*D9),s9=Math.sin(A.camYaw+par9*D9),W9=CD.wind||{},k=(W9[nm]??W9.idle??.6)+(m.hit?(W9.burst??1.6)*Math.max(0,Math.min(1,(A.t-m.hit+.1)/.06))*(1-ss9((A.t-m.hit-.05)/.5)):0);A.wind.set(-c9*k,.05*k,s9*k);fN.set(s9,0,c9);}
 const fN=V([0,0,1]);
 // ---- 칼 넓은 면을 화면 쪽으로: 어느 방향을 봐도 칼이 실선처럼 얇아지지 않게 자루 안에서 칼만 굴린다(앞뒤가 같은 칼이라 반 바퀴마다 같다). X.blade.face = 넓은 면이 보는 쪽(칼 뼈 기준 라디안)
 let br=NaN;
 function bladeFace(dt){const B=X.blade,b=B&&B.face!=null&&bones[B.b];if(!b||!Number.isFinite(A.camYaw))return;qa.identity();for(let o=b;o;o=o.parent)qa.premultiply(o.quaternion);const el=.314;v1.set(Math.sin(A.camYaw)*Math.cos(el),Math.sin(el),Math.cos(A.camYaw)*Math.cos(el)).applyQuaternion(qi.copy(qa).invert());
  const l=Math.hypot(v1.x,v1.y),dead=A.cur&&A.cur.base==='death';let w=Math.atan2(v1.y,v1.x)-B.face;if(dead)w=(w-Math.PI*Math.round(w/Math.PI))*(B.dead||0);/* 쓰러진 뒤: 놓인 칼은 B.dead 만큼만 화면을 본다 */if(!init||!Number.isFinite(br))br=w-Math.PI*Math.round(w/Math.PI);w-=Math.PI*Math.round((w-br)/Math.PI);br+=(w-br)*(1-Math.exp(-dt*(dead?5:30*l)));qb.setFromAxisAngle(v2.set(0,0,1),br);b.quaternion.multiply(qb);}
 A.reset=()=>{init=false;};
 /** 공통 몸짓(R1841)이 얹는 각도(도, +는 보는 쪽으로 숙임): A.extra = {lean, chest, head} | null. 카드 인형은 옆모습에서만 */
 const X9=[['lean',bones.spine?'spine':'hips'],['chest',bones.chest2?'chest2':'chest'],['head',bones.head?'head':'neck']].filter(q=>bones[q[1]]),ex9=V([1,0,0]);
 /** 겨눔(R4175): 비스듬히 넘어가는 칼은 보는 쪽마다 영웅 옆에 떨어진다. 뛰어 있는 동안 몸통째 돌려 칼끝을 상대에게 맞춘다. off = [그 동작, 짝 동작]의 칼끝이 벗어난 각(도), 화면을 보려고 돌린 몸(A.turn)이 칼끝에 미치는 몫 */
 function aim9(){const E=A.extra;if(!E?.aim||!E.off||!bones.root)return;const n=A.cur.name;if(/^atk/.test(n))A.aimM=/m$/.test(n)?1:0;qb.setFromAxisAngle(ey9,-(E.off[A.aimM||0]*D9+A.turn*E.off[2])*E.aim);bones.root.quaternion.premultiply(qb);bones.root.position.applyQuaternion(qb);}
 /** 옆에서 본 그림인가: 이름이 S·P 로 시작하거나, F·B 로 시작하지 않으면서 옆모습 동작이 쓰는 그림(G·K·H 처럼 지은 이름) */
 const sidePic9=v=>/^[SP]/.test(v||'')||!/^[FB]/.test(v||'')&&(A.sides9||(A.sides9=new Set(Object.entries(clips).filter(([k])=>/S$/.test(k)).flatMap(([,c])=>(c.m?.vis||[]).map(q=>q[2]))))).has(v);
 function extra9(){const E=A.extra;if(!E||CD&&cls!=='S'&&!E.all)return;const fb=CD&&cls!=='S'&&!(E.pic&&sidePic9(set9))/* 앞·등에서도 옆 그림을 빌려 서 있으면 그 그림의 결대로 젖힌다(R4531) */;for(const [k,n] of X9){const a=E[k];if(a)bones[n].quaternion.premultiply(qb.setFromAxisAngle(CD&&!fb?Z9:ex9,(fb?(cls==='B'?-a:a):CD?-a:a)*D9));}/* 앞·등에서 치는 팔의 높이(R4165): 그림 안에서만 돌린다 */if(fb&&E.arm){const b=bones[cls==='B'?'armL':'armR'];if(b)b.quaternion.premultiply(qb.setFromAxisAngle(Z9,(cls==='B'?-1:1)*E.arm*D9));}}
 /** 한 장면 전진. o.t 를 주면 동작 시각을 직접 정한다(게임의 공격 단계 맞추기) */
 A.update=(dt,o={})=>{if(!A.cur)return;if(CD){classC();if(A.cur.loop&&varyC(A.cur.base)!==A.cur.name)A.play(A.cur.base,{t:A.t,blend:.22,same:1});place9();}if(PU){classify();if(A.cur.loop&&vary(A.cur.base)!==A.cur.name)A.play(A.cur.base,{t:A.t,blend:.24});}if(o.t!=null)A.t=o.t;else A.t+=dt*A.speed;if(A.cur.loop)A.t=((A.t%A.cur.dur)+A.cur.dur)%A.cur.dur;else A.t=Math.min(A.t,A.cur.dur);if(A.off){A.offT+=dt;if(A.offT>=A.offD)A.off=null;}
  for(const c of chains)for(const s of c.seg)s.b.quaternion.copy(s.rq);apply();lead9();if(PU)steer(dt);else if(CD)cardC(dt);else turn3q(dt);aim9();extra9();wings(dt);reels(dt);kicks(dt,rl9&&rl9.keep>0)/* 멈춘 장면에도 밀린 자세는 그대로 얹는다(빼면 한 장면 툭 펴진다) */;bladeFace(dt);if(PU)faces(dt);roots();if(carry)carry9();faceCam();
  if(!init||seat9||ps.distanceTo(lastRoot)>1.2*A.sc||chains.some(c=>!Number.isFinite(c.seg[c.seg.length-1].cur.x))/* 사슬 끝이 한 번 깨지면(NaN) 다음 걸음마다 옮아 몸 전체가 사라진 채 남는다: 제자리로 다시 놓는다 */){const fl=init&&seat9;settle();init=true;acc=0;seat9=0;for(let i=0;i<(fl?8:o.warm??40);i++)step(1);if(fl)for(const c of chains)for(const s of c.seg)s.prev.x+=fN.z*.02*A.sc,s.prev.z-=fN.x*.02*A.sc;/* 돌아서며 옷자락이 한 번 쏠린다 */}
  lastRoot.copy(ps);acc+=Math.min(.1,dt);const n=Math.floor(acc/H+1e-6);if(!n)for(const c of chains){v1.copy(c.hp).sub(c.pp);for(const s of c.seg){s.cur.add(v1);s.prev.add(v1);}}/* 때린 순간 시간이 멎은 장면에도 몸은 옮겨 간다: 옷자락도 매달린 자리를 따라간다(안 그러면 앞치마가 위로 접혀 허리가 드러난다) */for(let i=0;i<n;i++)step((i+1)/n);acc-=n*H;write();};
 A.rest=rest;A.chains=chains;A.X=X;return A;
}
root.BOSS_ACTOR_R1590={make};
})(typeof window!=='undefined'?window:globalThis);

/* R1841 모든 보스의 공통 몸짓 — 무릎 꿇기·포효·등장·큰 기술. 새 모델 파일 없이 이미 있는 동작(쓰러짐의 앞부분, 시전)을 이어 붙이고 허리·가슴·머리에 각도를 얹어 짓는다. 제 동작(solo)이 있는 보스는 그것을 쓴다. 뷰어와 게임이 같이 쓴다. */
(function(root){
'use strict';
/** 쓰러짐 동작에서 무릎을 꿇고 멈춘 때(1/100초). 모델의 뼈 자리를 재서 골랐다. 안 적힌 보스는 1.00초, 0 은 무릎 꿇을 몸이 아닌 보스(기계·기둥): 예전처럼 비틀거린다 */
const AT={0:"blackpillar chipfirewall computeCore coreroot incubseat",55:"patroller",65:"blueexecutor corecarrier fallencomrade rooftopcustodian slothShell",45:"ledgerWatcher",75:"crackedEcho kitchenOverseer leviathan wrongwaywitness",80:"gate54 nightmareking",85:"blackloop gate72 gravekeeper hostess paperking phantomreplica slothMan whiteguest",90:"gate04 sirenmor upper57 upper59",95:"beelzebub bulmyeongwi cmdwire gate01 rivalsuper ruincore",105:"bloodhunter firsttrumpet messenger swamplord syringewraith violetangel",110:"deepsurgeon firstcmd gate52 judge netchoir stabilizer whiteshooter",115:"seoyun",120:"fallenKnight gate53 kangjaeheon",125:"grandmanager stageDirector",130:"arbelia gate02",145:"cmdentity lucifer seventhtrumpet",150:"michaela",155:"signaldevourer smilingmask",160:"cmdcraft",185:"persona personaGunner personaHunter personaLauren personaMichaela personaNeon personaSeoha personaSlayer",190:"core",195:"balrog",325:"rootkeeper"},KN={};for(const v in AT)for(const k of AT[v].split(' '))KN[k]=+v/100;
const kneelAt=id=>KN[id]??1;
/** 시전이 '치켜들었다가 내리치는' 보스: 포효는 내리친 자세가 아니라 치켜든 자세에서 터진다 */
const UP=new Set('controller cultseal deepsurgeon fallencomrade gate04 gate49 gate51 gateframe judge memcensor mercy messenger restharvest reversal stabilizer warmanager'.split(' '));
/** 시전이 한 발로 매달리듯 뻗는 보스: 포효도 선 자세 그대로, 고개만 천천히 든다 */
const STILL=new Set(['patroller']);
/** 젖힐 때 가슴이 따라가는 몫(안 적으면 1): 어깨판이 큰 보스는 머리가 그 뒤로 숨는다 */
const ARCH={reversal:.5};
const cl=x=>x<0?0:x>1?1:x,ss=x=>{x=cl(x);return x*x*(3-2*x);},mix=(a,b,u)=>a+(b-a)*u,hit9=(u,w,z)=>u<0?0:Math.exp(-z*u)*Math.sin(w*u);
const NONE={lean:0,chest:0,head:0,sc:1,up:0,shake:0,flash:0};
/** 포효: 움츠리며 모았다가(g) 터지고(b) 젖힌 채 떨다가(h) 풀린다(r). pow 는 세기 */
function roar(C,pow,h0,up,arch=1){const c=C.cast,m=c.m,sn=m.snap,ht=m.hit,g=.46,b=up?.12:.08,h=h0,r=.60,end=Math.min(c.dur*.98,ht+.62),B=g+b;
 return {dur:B+h+r,hit:B,marks:{roar:B},at(el){let t;if(up)t=el<g?.26*sn*ss(el/g):el<B?mix(.26*sn,.97*sn,ss((el-g)/b)):el<B+h?sn*(.97-.04*(el-B)/h):mix(.93*sn,.16*sn,ss((el-B-h)/r));else if(el<g)t=sn*(1-(1-cl(el/g))**1.7);else if(el<B)t=mix(sn,ht,(el-g)/b);else if(el<B+h)t=ht+.10*(el-B)/h;else t=mix(ht+.10,end,cl((el-B-h)/r));
  const u=el-B,k=ss(el/g)*(1-cl((el-g)/b)),o=u<0?cl((el-g)/b):1-ss((u-h)/(r*.8)),w=u<0?0:Math.exp(-3.2*u),sp=u<0?0:Math.exp(-7*u)*Math.cos(17*u);
  return {i:0,c:'cast',t,b:.12,lean:(9*k-7*o-4*sp)*pow,chest:(8*k-(8*o+5*sp)*arch)*pow,head:(13*k-17*o-7*sp+2.2*o*Math.sin(u*31))*pow,sc:1-.034*k+(u<0?0:(.028*o+.052*Math.exp(-5.5*u))*pow),up:-.03*k,shake:(u<0?.006*k:.034*w*o)*pow,flash:u<0?0:.30*Math.exp(-9*u)*pow};}};}
/** 선 채로 하는 포효: 때와 부푸는 몸은 roar 와 같고, 팔다리는 서 있는 그대로 고개만 천천히 든다 */
function still(C,pow,h0){const R=roar(C,pow,h0,false),B=R.hit,at=R.at;return {...R,at(el){const q=at(el),k=ss(el/B)*(1-ss((el-B+.05)/.30)),o=ss((el-B+.05)/.34)*(1-ss((el-B-h0+.1)/.60));return {...q,c:'idle',t:null,lean:1.5*k-1.5*o,chest:3*k-3.5*o,head:6*k-(11+.5*Math.sin(Math.max(0,el-B)*21))*o};}};}
const cry=(id,C,pow,h0)=>STILL.has(id)?still(C,pow,h0):roar(C,pow,h0,UP.has(id),ARCH[id]);
/** 무릎 꿇기: 맞고 휘청(0~.3) → 무너져 무릎이 땅에 닿음(down) → 고개를 떨구고 거친 숨(버티는 동안) → 이를 악물고 일어남 */
function kneel(C,tk,H){const d=C.death,down=.72,upT=.84,ta=Math.min(.42,tk*.45),t1=Math.min(.10,ta*.4),U=down+H;
 return {dur:U+upT,hit:null,marks:{down,up:U},at(el){let t;if(el<.30)t=mix(.02,ta,ss(el/.30));else if(el<down)t=mix(ta,tk,((el-.30)/(down-.30))**1.8);else if(el<U)t=tk;else t=mix(tk,t1,ss((el-U)/upT));
  const u=el-down,o=u<0?0:1-ss((el-U)/(upT*.6)),q=u<0?0:ss(u/.5)*o,br=Math.sin(Math.max(0,u)*4.1),v=el-U,gl=v<0?0:Math.sin(Math.PI*cl(v/upT));
  return {i:0,c:'death',t:t+(q?.012*br*q:0),b:.09,lean:1.2*br*q+4*hit9(u,16,7),chest:(3+2.4*br)*q+5*hit9(u-.04,15,6),head:(9+3*Math.sin(Math.max(0,u-.12)*4.1))*q+9*hit9(u-.07,14,5)-11*gl,sc:1,up:u<0?0:-.045*Math.exp(-16*u)*Math.cos(20*u)*o,shake:u<0?0:.022*Math.exp(-11*u)+(v<0?0:.007*gl),flash:0};}};}
/** 등장: 꿇은 채 고개를 숙이고 있다가 일어나 포효한다 */
function intro(C,tk,wait,id){const kn=tk>0?kneel(C,tk,0):null,R=cry(id,C,1,.62),k0=wait,up=.95,S=kn?k0+up:.35,U=.72;
 return {dur:S+R.dur,hit:S+R.hit,marks:{rise:kn?k0:0,snap:kn?k0:0,roar:S+R.hit},at(el){if(el>=S){const q=R.at(el-S);q.i=1;q.b=.30;return q;}if(!kn)return {...NONE,i:0,c:'idle',t:null,b:.2};
  if(el<k0){const br=Math.sin(el*3.4);return {...NONE,i:0,c:'death',t:tk,b:0,lean:1*br,chest:4+2*br,head:14+2*Math.sin(el*3.4-.5)-10*ss((el-k0+.28)/.28)};}
  const q=kn.at(U+cl((el-k0)/up)*.84);q.i=0;q.b=0;return q;}};}
/** 큰 기술: 모아서 터뜨린 채 hold 초 버틴다 */
function ult(C,H,id){const R=cry(id,C,1.1,H);return {...R,marks:{down:R.hit,roar:R.hit,burst:R.hit+H}};}
/** 이름으로 짓는다. 없는 이름이거나 지을 수 없는 보스면 null */
function make(id,C,name,hold){const h=typeof hold==='number'&&Number.isFinite(hold)?Math.max(.3,Math.min(12,hold)):null,tk=Math.min(kneelAt(id),(C.death?.dur||0)*.72);if(!C.cast?.m?.hit||!C.death)return null;
 if(name==='kneel')return tk>0?kneel(C,tk,h??1.4):null;if(name==='roar'||name==='form1')return cry(id,C,1,.55);if(name==='form2')return cry(id,C,1.18,.72);if(name==='ult')return ult(C,h??1.2,id);if(name==='intro')return intro(C,tk,h??.5,id);return null;}
/** 닿을 거리에 맞춘 걸음(모델 m, R1839). w=[가까운 끝, 먼 끝] 은 이 동작의 무기가 영웅 몸통에 닿아 보이는 거리, d 는 영웅까지: 모자라면 그만큼 파고들고, 너무 붙었으면 조금 물러나고, 이미 멀리 피한 영웅은 쫓지 않는다 */
function step(w,d){if(!(w&&w.length===2&&w[1]>w[0]&&Number.isFinite(d)))return .17;const a=w[0],o=d-w[1];if(d<a)return Math.max(-.22,d-a);return o>.6?mix(.6,.3,cl((o-.6)/.4)):Math.max(Math.min(.12,d-a),o);}
/** 때리는 순간의 무게: 닿은 자세로 .055초 멈췄다가 .3초까지 따라잡는다(닿는 때와 전체 길이는 그대로). fwd = 몸이 쏠리는 거리(m, st 는 닿는 순간의 걸음: 클수록 천천히 돌아온다), shake = 치기 직전의 떨림 */
const STOP=.055;
function weight(m,t,st=.17){const u=t-m.hit,k9=Math.max(0,st-.17),t9=u<=0||u>=.30?t:m.hit+(u<STOP?u*.10:mix(STOP*.10,.30,(u-STOP)/(.30-STOP))),a=t/m.snap,pull=ss((a-.35)/.6),go=ss((t-m.snap)/((m.hit-m.snap)*.92))/* 디딘 발이 손보다 한 장면 먼저 닿는다 */,back=ss((u-.16-.1*k9)/(.42+.5*k9));return {t:t9,fwd:-.075*pull*(1-go)+st*go*(1-back),shake:a<1&&a>.72?.008*(a-.72)/.28:u>=0&&u<.12?.016*(1-u/.12):0};}
root.BOSS_SYN_R1841={make,weight,step,kneelAt};
})(typeof window!=='undefined'?window:globalThis);

/* R4165 읽고 피하는 큰 공격: 예고(w) → 멈춰 힘 모으기(c, .12초) → 터짐(s) → 빈틈(r). 이미 있는 동작의 그림과 뼈를 새 박자로 이어 붙이고 허리·가슴·머리·걸음을 얹는다. 길이는 싸움 쪽이 e.attack.r4093={move,windup,active,recovery} 로 준다.
 seg: [구간 끝의 때, 동작, 시작 시각, 끝 시각, 느낌(o 빠르게 시작 · q 조금 빠르게 시작 · i 점점 빠르게 · l 고르게 · s 부드럽게), 앞 동작과 섞는 초]. 때는 [구간 글자, 0~1]. x = twin 의 첫 닿음과 둘째 닿음 사이.
 곡선: lean 허리 chest 가슴 head 고개(+ 앞으로 숙임, 도) · fwd 앞으로(m) · up 떠오름(m) · sc 몸 높이 배율 · shake 떨림(m) */
(function(root){
'use strict';
const COIL=.12,GAP=.55,cl=x=>x<0?0:x>1?1:x,ss=x=>{x=cl(x);return x*x*(3-2*x);},EZ={l:x=>x,s:ss,o:x=>1-(1-x)**2.6,q:x=>1-(1-x)**1.7,i:x=>x**2.2};
const T={rootkeeper:{
 /* 짧은 내려치기: 팔이 곧장 머리 위로 솟는다. 키가 가장 커지는 예고 */
 chop:{arm:[['w',.2,0],['w',.7,-34],['c',1,-34],['s',.5,0]],seg:[[['w',.24],'atk2',0,.16,'l',.24],[['w',.56],'atk2',.16,.50,'l'],[['w',1],'atk2',.50,.715,'q'],[['c',1],'atk2',.715,.722,'l'],[['s',.5],'atk2',.722,.86,'i'],[['r',.10],'atk2',.86,.95,'o'],[['r',.55],'atk2',.95,1.13,'l'],[['r',1],'atk2',1.13,1.90,'s']],
  lean:[['w',0,0],['w',.5,-4],['c',0,-7],['c',1,-7.5],['s',.5,7],['r',.15,9],['r',.55,6],['r',1,0]],chest:[['w',0,0],['w',.6,-6],['c',0,-9],['c',1,-9.5],['s',.5,8],['r',.2,7],['r',.6,4],['r',1,0]],head:[['w',0,0],['w',.6,5],['c',0,8],['c',1,8],['s',.5,-6],['r',.25,8],['r',.6,10],['r',1,0]],fwd:[['w',0,0],['w',1,-.12],['c',1,-.125],['s',.5,.26],['r',.5,.24],['r',1,0]],sc:[['w',0,1],['w',.5,1.015],['c',1,1.02],['s',.5,.965],['r',.3,.975],['r',.6,.985],['r',1,1]],shake:[['c',0,0],['c',.5,.006],['c',1,.008],['s',.5,.010],['s',1,.030],['r',.16,0]]},
 /* 크게 쓸기: 팔이 긴 뿌리 채찍으로 풀리며 몸 뒤로 멀리 끌린다. 옆으로 가장 넓은 예고 */
 sweep:{/* 등 뒤의 영웅을 칠 때: 앞을 보는 그림으로 바뀌면 뿌리 팔이 화면 반대쪽으로 옮겨 가 다른 팔처럼 보인다. 등 그림 그대로, 같은 팔을 옆으로 뻗었다가 낮게 훑는다 */back:[[['w',.40],'atk1',0,.19,'q',.16],[['w',1],'atk1',.19,.206,'q'],[['c',1],'atk1',.206,.208,'l'],[['s',.5],'atk2',.812,.86,'i',.055],[['s',1],'atk2',.86,.95,'o'],[['r',.50],'atk2',.95,1.2,'l'],[['r',1],'atk2',1.2,1.92,'l']],seg:[[['w',.40],'sweep',0,.50,'q',.16],[['w',1],'sweep',.50,.775,'q'],[['c',1],'sweep',.775,.782,'l'],[['s',.5],'sweep',.782,.95,'i'],[['s',1],'sweep',.95,1.02,'o'],[['r',.50],'sweep',1.02,1.30,'l'],[['r',1],'sweep',1.30,1.90,'l']],
  lean:[['w',0,0],['w',.4,5],['c',0,9],['c',1,9.5],['s',.5,6],['r',.2,10],['r',.6,7],['r',1,0]],chest:[['w',0,0],['w',.5,-4],['c',0,-8],['c',1,-8],['s',.5,9],['r',.2,9],['r',.6,5],['r',1,0]],head:[['w',0,0],['w',.5,-3],['c',0,-6],['c',1,-6],['s',.5,4],['r',.3,11],['r',.65,9],['r',1,0]],fwd:[['w',0,0],['w',1,-.19],['c',1,-.195],['s',.5,.22],['s',1,.28],['r',.5,.24],['r',1,0]],sc:[['w',0,1],['w',.5,.975],['c',1,.955],['s',.5,.97],['r',.3,.965],['r',.6,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.007],['c',1,.010],['s',.5,.010],['s',1,.026],['r',.14,0]]},
 /* 두 번 이어 치기: 발톱을 어깨 뒤로 당겼다가 앞으로 훑고, 그 힘으로 치켜들어 내리친다 */
 twin:{arm:[['w',.2,0],['w',.7,52],['c',1,52],['s',.5,0]],seg:[[['w',.40],'atk1',0,.46,'q',.16],[['w',1],'atk1',.46,.725,'q'],[['c',1],'atk1',.725,.732,'l'],[['s',.5],'atk1',.732,.86,'i'],[['x',.18],'atk1',.86,1.01,'o'],[['x',.36],'atk2',.40,.47,'l',.36],[['x',.62],'atk2',.47,.60,'l'],[['x',.84],'atk2',.60,.712,'l'],[['x',1],'atk2',.716,.86,'i'],[['r',.08],'atk2',.86,.96,'o'],[['r',.56],'atk2',.96,1.16,'l'],[['r',1],'atk2',1.16,1.92,'s']],
  lean:[['w',0,0],['w',.5,2],['c',0,4],['c',1,4],['s',.5,6],['x',.08,7],['x',.60,-4],['x',.82,-5],['x',1,8],['r',.15,11],['r',.6,7],['r',1,0]],chest:[['w',0,0],['w',.6,-5],['c',0,-8],['c',1,-8],['s',.5,7],['x',.08,6],['x',.60,-5],['x',.82,-7],['x',1,8],['r',.2,9],['r',.6,5],['r',1,0]],head:[['w',0,0],['w',.6,3],['c',0,4],['c',1,4],['s',.5,-4],['x',.78,5],['x',1,-5],['r',.3,12],['r',.65,10],['r',1,0]],fwd:[['w',0,0],['w',1,-.145],['c',1,-.15],['s',.5,.14],['x',.3,.18],['x',.75,.12],['x',1,.40],['r',.5,.36],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.975],['s',.5,.98],['x',.7,1.015],['x',1,.96],['r',.35,.965],['r',.6,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.006],['c',1,.008],['s',.5,.022],['x',.24,0],['x',.8,.006],['x',1,.032],['r',.14,0]]},
 /* 온몸으로 내려찍기: 먼저 바닥에 손을 박고 웅크려 힘을 끌어올린 뒤, 뜯어내듯 솟구쳐 온몸으로 떨어진다. 손이 박혀 오래 못 뺀다 */
 crush:{seg:[[['w',.10],'cast',0,.21,'l',.24],[['w',.27],'cast',.21,.37,'l'],[['w',.34],'cast',.37,.62,'l'],[['w',.47],'cast',.62,.78,'l'],[['w',.57],'cast',.78,.86,'l'],[['w',.68],'cast',.86,.92,'l'],[['w',.79],'cast',.92,1.08,'l'],[['w',1],'atk2',.50,.715,'q',.24],[['c',1],'atk2',.715,.722,'l'],[['s',.5],'atk2',.722,.86,'i'],[['r',.05],'atk2',.86,.96,'o'],[['r',.60],'atk2',.96,1.13,'l'],[['r',1],'atk2',1.13,1.94,'s']],
  lean:[['w',0,0],['w',.3,9],['w',.42,12],['w',.84,-6],['c',0,-11],['c',1,-11.5],['s',.5,10],['r',.1,14],['r',.24,10],['r',.32,14],['r',.44,9],['r',.52,13],['r',.62,6],['r',1,0]],chest:[['w',0,0],['w',.3,7],['w',.42,10],['w',.86,-9],['c',0,-13],['c',1,-13],['s',.5,10],['r',.1,11],['r',.24,5],['r',.32,11],['r',.44,4],['r',.52,10],['r',.64,3],['r',1,0]],head:[['w',0,0],['w',.3,10],['w',.5,14],['w',.74,2],['c',0,8],['c',1,8],['s',.5,-6],['r',.12,14],['r',.24,3],['r',.32,13],['r',.44,2],['r',.52,14],['r',.66,8],['r',1,0]],fwd:[['w',0,0],['w',.5,-.04],['c',0,-.21],['c',1,-.215],['s',.5,.44],['r',.55,.42],['r',1,0]],up:[['w',0,0],['w',.52,0],['w',.76,.20],['c',0,.26],['c',1,.265],['s',.5,0],['r',1,0]],sc:[['w',0,1],['w',.3,.95],['w',.5,.92],['w',.72,1.03],['c',1,1.035],['s',.5,.935],['r',.12,.95],['r',.6,.965],['r',1,1]],shake:[['w',.25,0],['w',.5,.012],['w',.56,0],['c',0,0],['c',.5,.009],['c',1,.012],['s',.5,.010],['s',1,.036],['r',.10,.012],['r',.14,0],['r',.22,0],['r',.27,.008],['r',.32,0],['r',.42,0],['r',.47,.010],['r',.53,0]]},
},
/* R4170 보라검천사: 넷 모두 오른손의 보라검으로 친다. 자세는 모델에 저마다의 동작으로 들어 있고(R4160 도구 poseclip.mjs), 여기서는 박자와 몸의 무게만 얹는다 */
violetangel:{
 /* 찌르기: 칼끝을 겨눈 채 허리 뒤로 끝까지 당겼다가 온몸으로 밀어 넣는다. 가장 낮은 예고 */
 chop:{seg:[[['w',.42],'atk1',0,.36,'l',.16],[['w',1],'atk1',.36,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['r',.12],'atk1',.8667,1,'o'],[['r',.55],'atk1',1,1.28,'l'],[['r',1],'atk1',1.28,1.86,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,5],['r',.2,7],['r',.6,4],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-3],['r',.35,8],['r',.65,6],['r',1,0]],fwd:[['w',0,0],['w',1,-.12],['c',1,-.13],['s',.5,.38],['r',.5,.34],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.985],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.022],['r',.16,0]]},
 /* 크게 베기: 칼을 등 뒤로 곧게 뻗어 몸을 비틀었다가 앞을 크게 훑는다. 가장 넓은 예고 */
 sweep:{seg:[[['w',.34],'sweep',0,.30,'l',.16],[['w',1],'sweep',.30,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.50],'sweep',.94,1.32,'l'],[['r',1],'sweep',1.32,1.86,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,4],['r',.2,6],['r',.6,4],['r',1,0]],head:[['w',0,0],['w',.5,-3],['c',1,-5],['s',.5,3],['r',.3,9],['r',.65,7],['r',1,0]],fwd:[['w',0,0],['w',1,-.16],['c',1,-.165],['s',.5,.20],['s',1,.26],['r',.5,.22],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.965],['s',.5,.98],['r',.4,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.006],['c',1,.008],['s',.5,.010],['s',1,.024],['r',.14,0]]},
 /* 두 번 베기: 곧게 서서 머리 위로 세운 칼을 내려치고, 그 칼을 허리 뒤로 거두어 찌른다. 가장 높은 예고 */
 twin:{seg:[[['w',.36],'atk2',0,.30,'l',.16],[['w',1],'atk2',.30,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['x',.16],'atk2',.8667,.96,'o'],[['x',.66],'atk1',.36,.62,'l',.36],[['x',.80],'atk1',.62,.735,'l'],[['x',1],'atk1',.735,.8667,'i'],[['r',.12],'atk1',.8667,1,'o'],[['r',.56],'atk1',1,1.28,'l'],[['r',1],'atk1',1.28,1.86,'s']],
  lean:[['w',0,0],['c',0,-5],['c',1,-6],['s',.5,7],['x',.2,8],['x',.7,-1],['x',.82,-2],['x',1,5],['r',.2,8],['r',.6,5],['r',1,0]],head:[['w',0,0],['c',0,5],['s',.5,-4],['x',.8,3],['x',1,-3],['r',.35,10],['r',.65,8],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.16],['x',.3,.20],['x',.78,.10],['x',1,.40],['r',.5,.36],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.97],['x',.7,.975],['x',1,.98],['r',.4,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.020],['x',.2,0],['x',.8,.006],['x',1,.026],['r',.14,0]]},
 /* 내려꽂기: 움츠렸다가 거미 다리와 날개를 펴며 떠올라, 거꾸로 세운 칼을 땅에 박는다. 박힌 칼에 기대어 오래 숨을 고른다 */
 crush:{seg:[[['w',.17],'crush',0,.30,'l',.16],[['w',.46],'crush',.30,.80,'l'],[['w',1],'crush',.80,1.56,'q'],[['c',1],'crush',1.56,1.5667,'l'],[['s',.5],'crush',1.5667,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.66],'crush',1.80,2.70,'l'],[['r',1],'crush',2.70,3.40,'s']],
  lean:[['w',0,0],['w',.17,7],['w',.5,-2],['c',0,-5],['c',1,-6],['s',.5,3],['r',.1,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.17,8],['w',.5,0],['c',0,6],['s',.5,-4],['r',.12,12],['r',.24,5],['r',.36,12],['r',.48,5],['r',.6,11],['r',1,0]],fwd:[['w',0,0],['w',.3,-.06],['c',0,-.14],['c',1,-.15],['s',.5,.42],['r',.6,.40],['r',1,0]],sc:[['w',0,1],['w',.17,.95],['w',.4,1.015],['c',1,1.02],['s',.5,.955],['r',.12,.97],['r',.24,.99],['r',.36,.97],['r',.48,.99],['r',.6,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.007],['c',1,.010],['s',.5,.012],['s',1,.036],['r',.10,.012],['r',.14,0]]},
},
/* R4171 늪의 뿔악마 군주: 넷 모두 오른손의 뿔칼로 친다. 무겁고 느려 당김이 길고, 닿은 뒤 진흙에 칼이 박힌다 */
swamplord:{
 /* 내려찍기: 뿔칼을 머리 위로 곧장 치켜들었다가 땅에 찍는다. 가장 높은 예고 */
 chop:{seg:[[['w',.36],'atk2',0,.30,'l',.16],[['w',1],'atk2',.30,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.98,'o'],[['r',.58],'atk2',.98,1.30,'l'],[['r',1],'atk2',1.3333,1.86,'s']],
  lean:[['w',0,0],['c',0,-4],['c',1,-5],['s',.5,4],['r',.15,6],['r',.6,4],['r',1,0]],head:[['w',0,0],['c',0,6],['s',.5,-4],['r',.3,9],['r',.6,7],['r',1,0]],fwd:[['w',0,0],['w',1,-.12],['c',1,-.13],['s',.5,.20],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.965],['r',.3,.975],['r',.6,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.006],['c',1,.009],['s',.5,.012],['s',1,.034],['r',.14,0]]},
 /* 크게 훑기: 칼 든 팔을 등 뒤로 곧게 뻗었다가 앞을 크게 훑는다. 가장 넓은 예고 */
 sweep:{seg:[[['w',.34],'atk1',0,.30,'l',.16],[['w',1],'atk1',.30,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['s',1],'atk1',.8667,.94,'o'],[['r',.50],'atk1',.94,1.32,'l'],[['r',1],'atk1',1.3667,1.86,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,4],['r',.2,6],['r',.6,4],['r',1,0]],head:[['w',0,0],['w',.5,-3],['c',1,-5],['s',.5,3],['r',.3,9],['r',.65,7],['r',1,0]],fwd:[['w',0,0],['w',1,-.16],['c',1,-.165],['s',.5,.16],['s',1,.20],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.98],['c',1,.965],['s',.5,.98],['r',.4,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.006],['c',1,.009],['s',.5,.010],['s',1,.026],['r',.14,0]]},
 /* 두 번 치기: 몸을 낮춰 칼을 진흙에 끌다가 긁어 올리고, 올라간 칼을 그대로 내려찍는다. 가장 낮은 예고 */
 twin:{seg:[[['w',.36],'rise',0,.30,'l',.16],[['w',1],'rise',.30,.728,'q'],[['c',1],'rise',.728,.735,'l'],[['s',.5],'rise',.735,.8667,'i'],[['x',.22],'rise',.8667,1.02,'o'],[['x',.80],'atk2',.45,.735,'l',.22],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.98,'o'],[['r',.60],'atk2',.98,1.30,'l'],[['r',1],'atk2',1.3333,1.86,'s']],
  lean:[['w',0,0],['c',0,5],['c',1,6],['s',.5,-2],['x',.2,-5],['x',.7,-5],['x',.82,-6],['x',1,4],['r',.15,7],['r',.6,5],['r',1,0]],head:[['w',0,0],['c',0,-5],['s',.5,3],['x',.7,5],['x',1,-4],['r',.3,10],['r',.62,8],['r',1,0]],fwd:[['w',0,0],['w',1,-.12],['c',1,-.13],['s',.5,.14],['x',.3,.18],['x',.78,.08],['x',1,.26],['r',.5,.24],['r',1,0]],sc:[['w',0,1],['w',.6,.965],['c',1,.955],['s',.5,.99],['x',.7,1.01],['x',1,.965],['r',.35,.97],['r',.6,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.006],['c',1,.008],['s',.5,.018],['x',.2,0],['x',.7,.006],['x',1,.034],['r',.14,0]]},
 /* 솟구쳐 찍기: 늪에 무릎을 꿇고 가라앉았다가 솟구쳐 온몸으로 찍는다. 박힌 칼을 두 번 애써 뽑는다 */
 crush:{seg:[[['w',.16],'crush',0,.30,'l',.16],[['w',.52],'crush',.30,1.0,'l'],[['w',1],'crush',1.0333,1.555,'q',.06],[['c',1],'crush',1.555,1.5667,'l'],[['s',.5],'crush',1.5667,1.70,'i'],[['r',.05],'crush',1.70,1.80,'o'],[['r',.68],'crush',1.80,2.98,'l'],[['r',1],'crush',3.0333,3.40,'s']],
  lean:[['w',0,0],['w',.17,6],['w',.48,6],['w',.7,-2],['c',0,-5],['c',1,-6],['s',.5,3],['r',.1,6],['r',.24,2],['r',.32,6],['r',.46,1],['r',.6,4],['r',1,0]],head:[['w',0,0],['w',.3,-3],['w',.5,-5],['w',.66,0],['c',0,6],['s',.5,-4],['r',.12,12],['r',.24,3],['r',.34,12],['r',.46,2],['r',.6,11],['r',1,0]],fwd:[['w',0,0],['w',.5,-.05],['c',0,-.14],['c',1,-.15],['s',.5,.24],['r',.6,.22],['r',1,0]],sc:[['w',0,1],['w',.17,.96],['w',.5,.95],['w',.7,1.015],['c',1,1.02],['s',.5,.955],['r',.12,.965],['r',.6,.975],['r',1,1]],shake:[['w',.3,0],['w',.48,.010],['w',.54,0],['c',0,0],['c',.5,.007],['c',1,.011],['s',.5,.012],['s',1,.040],['r',.10,.014],['r',.14,0],['r',.20,0],['r',.26,.008],['r',.31,0],['r',.41,0],['r',.47,.010],['r',.53,0]]},
},
/* R4172 핏빛 수호로 추격자: 넷 모두 오른손의 대검으로 친다. 윤곽은 높게(내려베기)·뒤로 길게(크게 베기)·허리 높이로 겨눔(찌르고 내려베기)·무릎 꿇음(꿰뚫기) */
bloodhunter:{
 /* 내려베기: 대검을 머리 위로 치켜들었다가 앞으로 벤다. 가장 높은 예고 */
 chop:{seg:[[['w',.38],'atk2',0,.30,'l',.14],[['w',1],'atk2',.30,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,1,'o'],[['r',.56],'atk2',1,1.30,'l'],[['r',1],'atk2',1.3333,1.86,'s']],
  lean:[['w',0,0],['c',0,-4],['c',1,-5],['s',.5,5],['r',.15,7],['r',.6,4],['r',1,0]],head:[['w',0,0],['c',0,5],['s',.5,-4],['r',.3,9],['r',.62,7],['r',1,0]],fwd:[['w',0,0],['w',1,-.12],['c',1,-.13],['s',.5,.30],['r',.5,.26],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.97],['r',.35,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['s',1,.026],['r',.14,0]]},
 /* 크게 베기: 대검을 등 뒤로 길게 뻗었다가 앞을 넓게 훑는다. 가장 넓은 예고 */
 sweep:{seg:[[['w',.34],'sweep',0,.30,'l',.16],[['w',1],'sweep',.30,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.50],'sweep',.94,1.32,'l'],[['r',1],'sweep',1.3667,1.86,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-3],['c',1,-5],['s',.5,3],['r',.3,9],['r',.65,7],['r',1,0]],fwd:[['w',0,0],['w',1,-.16],['c',1,-.165],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.965],['s',.5,.98],['r',.4,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.006],['c',1,.008],['s',.5,.010],['s',1,.024],['r',.14,0]]},
 /* 찌르고 내려베기: 선 채로 칼끝을 허리 높이로 겨눴다가 찌르고, 거둔 칼을 치켜들어 내려벤다 */
 twin:{seg:[[['w',.38],'atk1',0,.30,'l',.16],[['w',1],'atk1',.30,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.16],'atk1',.8667,1,'o'],[['x',.80],'atk2',.45,.735,'l',.30],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,1,'o'],[['r',.58],'atk2',1,1.30,'l'],[['r',1],'atk2',1.3333,1.86,'s']],
  lean:[['w',0,0],['c',0,-1],['c',1,-2],['s',.5,3],['x',.2,2],['x',.7,-4],['x',.82,-5],['x',1,5],['r',.15,8],['r',.6,5],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-3],['x',.7,5],['x',1,-4],['r',.3,10],['r',.62,8],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.10],['x',.3,.12],['x',.78,.06],['x',1,.34],['r',.5,.30],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.985],['x',.7,1.01],['x',1,.97],['r',.35,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.016],['x',.2,0],['x',.7,.006],['x',1,.028],['r',.14,0]]},
 /* 꿰뚫기: 한쪽 무릎을 꿇고 칼을 바닥 가까이 눕혀 겨눴다가 온몸을 뻗어 꿰뚫는다. 칼끝이 땅에 박혀 두 번 애써 뽑는다 */
 crush:{seg:[[['w',.14],'crush',0,.30,'l',.14],[['w',.31],'crush',.30,.60,'l'],[['w',1],'crush',.60,1.50,'l'],[['c',1],'crush',1.50,1.5333,'l'],[['s',.5],'crush',1.5333,1.70,'i'],[['r',.07],'crush',1.70,1.8333,'o'],[['r',.68],'crush',1.8333,2.98,'l'],[['r',1],'crush',3.0333,3.40,'s']],
  lean:[['w',0,0],['w',.17,5],['w',.6,2],['c',0,-1],['c',1,-2],['s',.5,3],['r',.1,6],['r',.24,1],['r',.33,6],['r',.47,0],['r',.6,4],['r',1,0]],head:[['w',0,0],['w',.3,6],['w',.6,0],['c',0,-8],['c',1,-9],['s',.5,-4],['r',.12,12],['r',.24,3],['r',.34,12],['r',.46,2],['r',.6,11],['r',1,0]],fwd:[['w',0,0],['w',.5,-.05],['c',0,-.12],['c',1,-.13],['s',.5,.08],['r',.6,.06],['r',1,0]],sc:[['w',0,1],['w',.17,.98],['c',1,.965],['s',.5,.98],['r',.12,.97],['r',.6,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.008],['c',1,.012],['s',.5,.012],['s',1,.034],['r',.10,.012],['r',.14,0],['r',.20,0],['r',.26,.008],['r',.31,0],['r',.41,0],['r',.47,.010],['r',.53,0]]},
},
/* R4173 첫 동료의 악마잔영: 넷 모두 오른손의 휜 칼로 벤다. 윤곽은 높게(내려베기)·어깨 뒤로 길게(가로 베기)·뒤쪽 아래로 늘어뜨림(올려베고 내려베기)·깊이 앉아 멈춤(발도) */
fallencomrade:{
 /* 내려베기: 두 손으로 머리 위에 곧게 치켜들었다가 벤다. 가장 높은 예고 */
 chop:{seg:[[['w',.38],'atk1',0,.30,'l',.14],[['w',1],'atk1',.30,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['r',.12],'atk1',.8667,1,'o'],[['r',.56],'atk1',1,1.30,'l'],[['r',1],'atk1',1.3333,1.86,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,4],['r',.15,6],['r',.6,4],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-3],['r',.3,7],['r',.62,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.05],['c',1,-.055],['s',.5,.12],['r',.5,.11],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.97],['r',.35,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.022],['r',.14,0]]},
 /* 가로 베기: 두 손을 뒤쪽 어깨로 당겨 칼을 길게 눕혔다가 앞을 넓게 훑는다. 가장 넓은 예고 */
 sweep:{seg:[[['w',.34],'sweep',0,.30,'l',.16],[['w',1],'sweep',.30,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.52],'sweep',.94,1.32,'l'],[['r',1],'sweep',1.3667,1.86,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,3],['r',.3,7],['r',.65,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.14],['c',1,-.145],['s',.5,.12],['s',1,.16],['r',.5,.14],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.98],['r',.4,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 올려베고 내려베기: 선 채 칼을 뒤쪽 아래로 늘어뜨렸다가 올려 베고, 머리 위로 간 칼을 두 손으로 내려벤다 */
 twin:{seg:[[['w',.38],'atk2',0,.30,'l',.16],[['w',1],'atk2',.30,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['x',.20],'atk2',.8667,1.02,'o'],[['x',.80],'atk1',.45,.735,'l',.22],[['x',1],'atk1',.735,.8667,'i'],[['r',.10],'atk1',.8667,1,'o'],[['r',.58],'atk1',1,1.30,'l'],[['r',1],'atk1',1.3333,1.86,'s']],
  lean:[['w',0,0],['c',0,3],['c',1,4],['s',.5,-1],['x',.2,-3],['x',.7,-4],['x',.82,-5],['x',1,4],['r',.15,7],['r',.6,4],['r',1,0]],head:[['w',0,0],['c',0,-4],['s',.5,3],['x',.7,4],['x',1,-3],['r',.3,8],['r',.62,6],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.12],['x',.3,.14],['x',.78,.08],['x',1,.22],['r',.5,.20],['r',1,0]],sc:[['w',0,1],['w',.6,.975],['c',1,.965],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.026],['r',.14,0]]},
 /* 발도: 깊이 앉아 칼을 허리 뒤에 감추고 숨을 죽인다. 어깨가 한 번 가라앉으면 곧 벤다. 벤 자세로 굳었다가 칼을 짚고 무릎을 꿇는다 */
 crush:{seg:[[['w',.12],'crush',0,.2333,'l',.12],[['w',.30],'crush',.2333,.50,'l'],[['w',.72],'crush',.50,1.0,'l'],[['w',1],'crush',1.0,1.50,'q'],[['c',1],'crush',1.50,1.5333,'l'],[['s',.5],'crush',1.5333,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.30],'crush',1.80,2.2667,'l'],[['r',.74],'crush',2.30,2.98,'l'],[['r',1],'crush',3.0333,3.40,'s']],
  lean:[['w',0,0],['w',.3,2],['w',.72,2],['c',0,5],['c',1,6],['s',.5,3],['r',.28,3],['r',.36,0],['r',.7,0],['r',1,0]],head:[['w',0,0],['w',.3,-3],['w',.72,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,-2],['r',.38,4],['r',.5,0],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.12],['c',1,-.13],['s',.5,.34],['r',.6,.32],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['w',.72,.985],['c',1,.96],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.72,0],['c',0,.003],['c',1,.010],['s',.5,.010],['s',1,.024],['r',.10,0]]},
},
/* R4174 숨이 끊긴 전령의 그림자: 두루마리 쥔 손이 셋을, 늘어나는 뼈팔이 하나를 친다. 윤곽은 높게(내려치기)·반대쪽으로 길게(가로 채찍)·아래로 늘어뜨림(채어 올리기)·깊이 웅크림(뼈팔 뻗기) */
messenger:{
 /* 내려치기: 두루마리를 머리 위로 치켜들었다가 내려친다. 종이가 채찍처럼 풀린다 */
 chop:{seg:[[['w',.38],'atk2',0,.30,'l',.14],[['w',1],'atk2',.30,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.98,'o'],[['r',.58],'atk2',.98,1.42,'l'],[['r',1],'atk2',1.4667,1.93,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.15,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.16],['r',.5,.14],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.97],['r',.35,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 가로 채찍: 몸을 틀어 풀린 종이를 반대쪽 뒤로 길게 끌었다가 앞을 넓게 훑는다. 가장 넓은 예고 */
 sweep:{seg:[[['w',.34],'sweep',0,.30,'l',.16],[['w',1],'sweep',.30,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.52],'sweep',.94,1.39,'l'],[['r',1],'sweep',1.4333,1.93,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,3],['r',.3,6],['r',.65,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.12],['c',1,-.125],['s',.5,.12],['s',1,.15],['r',.5,.13],['r',1,0]],sc:[['w',0,1],['w',.6,.99],['c',1,.975],['s',.5,.98],['r',.4,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.018],['r',.14,0]]},
 /* 채어 올리고 내려치기: 선 채 두루마리를 아래로 늘어뜨렸다가 위로 채고, 올라간 두루마리를 그대로 내려친다 */
 twin:{seg:[[['w',.38],'atk1',0,.30,'l',.16],[['w',1],'atk1',.30,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.22],'atk1',.8667,1.05,'o'],[['x',.80],'atk2',.45,.735,'l',.22],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.98,'o'],[['r',.60],'atk2',.98,1.42,'l'],[['r',1],'atk2',1.4667,1.93,'s']],
  lean:[['w',0,0],['c',0,3],['c',1,4],['s',.5,-1],['x',.2,-3],['x',.7,-4],['x',.82,-5],['x',1,3],['r',.15,6],['r',.6,4],['r',1,0]],head:[['w',0,0],['c',0,-4],['s',.5,3],['x',.7,4],['x',1,-3],['r',.3,7],['r',.62,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.09],['c',1,-.10],['s',.5,.12],['x',.3,.14],['x',.78,.08],['x',1,.22],['r',.5,.20],['r',1,0]],sc:[['w',0,1],['w',.6,.98],['c',1,.965],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.975],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.024],['r',.14,0]]},
 /* 뼈팔 뻗기: 두루마리를 품에 안고 웅크려 뼈팔을 늘어뜨렸다가 그 팔이 길게 늘어나 앞을 꿰뚫는다. 박힌 손을 세 번에 나눠 끌어당긴다 */
 crush:{seg:[[['w',.14],'crush',0,.30,'l',.12],[['w',.34],'crush',.30,.60,'l'],[['w',1],'crush',.60,1.50,'l'],[['c',1],'crush',1.50,1.5333,'l'],[['s',.5],'crush',1.5333,1.70,'i'],[['r',.06],'crush',1.70,1.78,'o'],[['r',.74],'crush',1.78,3.03,'l'],[['r',1],'crush',3.0667,3.46,'s']],
  lean:[['w',0,0],['w',.3,3],['w',.7,2],['c',0,5],['c',1,6],['s',.5,4],['r',.30,4],['r',.40,-2],['r',.46,3],['r',.56,-3],['r',.62,2],['r',.75,0],['r',1,0]],head:[['w',0,0],['w',.3,-2],['c',0,-5],['c',1,-6],['s',.5,-3],['r',.12,4],['r',.38,-2],['r',.46,5],['r',.56,-2],['r',.64,4],['r',1,0]],fwd:[['w',0,0],['w',.7,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.16],['r',.6,.10],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.965],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.72,0],['c',0,.004],['c',1,.011],['s',.5,.010],['s',1,.028],['r',.10,0],['r',.32,0],['r',.38,.008],['r',.44,0],['r',.50,0],['r',.56,.008],['r',.60,0]]},
},
/* R4175 발록: 모델에 이미 있는 큰 동작들을 새 박자로 잇는다. 칼은 늘 오른손. 앞의 다섯보다 무겁고 느리게, 내리찍기의 당김은 가장 크게 */
balrog:{lead:.62/* 허리가 먼저 풀리는 때를 짧게: 팔이 윗가슴에 달려 멈춘 손까지 끌려오지 않게 */,
 /* 내려베기: 불칼을 머리 뒤까지 넘겼다가 땅까지 내려친다 */
 chop:{seg:[[['w',.45],'atk1',0,.42,'l',.16],[['w',1],'atk1',.42,.69,'q'],[['c',1],'atk1',.69,.695,'l'],[['s',.5],'atk1',.695,.86,'i'],[['r',.10],'atk1',.86,.95,'o'],[['r',.58],'atk1',.95,1.16,'l'],[['r',1],'atk1',1.16,1.90,'s']],
  lean:[['w',0,0],['w',.6,-4],['c',0,-7],['c',1,-7.5],['s',.5,6],['r',.15,8],['r',.6,5],['r',1,0]],chest:[['w',0,0],['w',.6,-5],['c',0,-8],['c',1,-8],['s',.5,6],['r',.2,7],['r',.6,4],['r',1,0]],head:[['w',0,0],['w',.6,5],['c',1,8],['s',.5,-5],['r',.3,8],['r',.62,8],['r',1,0]],fwd:[['w',0,0],['w',1,-.14],['c',1,-.15],['s',.5,.22],['r',.5,.20],['r',1,0]],sc:[['w',0,1],['w',.6,1.012],['c',1,1.02],['s',.5,.965],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.006],['c',1,.008],['s',.5,.012],['s',1,.036],['r',.16,0]]},
 /* 쓸어 올려 베기: 칼을 뒤쪽 바닥에 늘어뜨리고 몸을 낮게 틀었다가 앞을 넓게 쓴다. 낮고 넓은 예고 */
 sweep:{seg:[[['w',.36],'atk2',0,.42,'l',.16],[['w',1],'atk2',.42,.70,'q'],[['c',1],'atk2',.70,.71,'l'],[['s',.5],'atk2',.71,.89,'i'],[['s',1],'atk2',.89,.94,'o'],[['r',.52],'atk2',.94,1.24,'l'],[['r',1],'atk2',1.24,1.90,'s']],
  lean:[['w',0,0],['w',.5,8],['c',0,12],['c',1,13],['s',.5,5],['r',.2,9],['r',.6,7],['r',1,0]],chest:[['w',0,0],['w',.5,4],['c',0,7],['c',1,7],['s',.5,6],['r',.25,8],['r',.6,5],['r',1,0]],head:[['w',0,0],['w',.5,-6],['c',0,-10],['c',1,-10],['s',.5,-3],['r',.3,9],['r',.65,8],['r',1,0]],fwd:[['w',0,0],['w',1,-.20],['c',1,-.21],['s',.5,.20],['s',1,.26],['r',.5,.22],['r',1,0]],sc:[['w',0,1],['w',.5,.965],['c',1,.935],['s',.5,.965],['r',.35,.965],['r',1,1]],shake:[['c',0,0],['c',.5,.007],['c',1,.010],['s',.5,.010],['s',1,.028],['r',.14,0]]},
 /* 두 번 치기: 가슴 앞에 눕혀 겨눈 칼을 바깥쪽으로 되돌려 베고(휩쓸기 동작을 거꾸로), 돌아간 칼을 그대로 치켜들어 내려친다 */
 twin:{seg:[[['w',.40],'form2',.05,.55,'l',.16],[['w',1],'form2',.55,.90,'q'],[['c',1],'form2',.90,.905,'l'],[['s',.5],'atk2',.98,.86,'i',.06],[['x',.32],'atk2',.86,.765,'l'],[['x',.46],'atk2',.765,.745,'o'],[['x',.80],'atk1',.42,.695,'l',.20],[['x',1],'atk1',.695,.86,'i'],[['r',.10],'atk1',.86,.95,'o'],[['r',.60],'atk1',.95,1.16,'l'],[['r',1],'atk1',1.16,1.90,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,7],['x',.2,3],['x',.65,-5],['x',.8,-6],['x',1,6],['r',.15,10],['r',.6,6],['r',1,0]],chest:[['w',0,0],['c',0,2],['c',1,2],['s',.5,7],['x',.2,2],['x',.65,-6],['x',.8,-7],['x',1,6],['r',.2,8],['r',.6,5],['r',1,0]],head:[['w',0,0],['c',0,-4],['c',1,-4],['s',.5,-3],['x',.75,7],['x',1,-5],['r',.3,10],['r',.65,8],['r',1,0]],fwd:[['w',0,0],['w',1,-.15],['c',1,-.16],['s',.5,.14],['x',.3,.17],['x',.78,.17],['x',1,.42],['r',.5,.36],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.985],['x',.7,1.015],['x',1,.96],['r',.35,.965],['r',1,1]],shake:[['c',0,0],['c',.5,.006],['c',1,.008],['s',.5,.020],['x',.24,0],['x',.8,.006],['x',1,.036],['r',.14,0]]},
 /* 뛰어올라 내리찍기: 칼을 발 앞에 박고 웅크려 힘을 모으고, 날개를 활짝 펴 칼을 하늘로 세운 뒤, 뛰어올라 등 뒤로 넘긴 칼과 온몸으로 떨어진다. 박힌 칼에 기대 무릎 꿇은 채 오래 못 일어난다 */
 crush:{seg:[[['w',.09],'greet',.08,.38,'l',.18],[['w',.24],'greet',.38,.52,'l'],[['w',.32],'greet',.52,.80,'l'],[['w',.37],'greet',.80,1.34,'l'],[['w',.51],'greet',1.34,1.47,'l'],[['w',.58],'greet',1.47,1.59,'l'],[['w',.74],'greet',1.59,2.15,'l'],[['w',1],'atk3',.50,.70,'q',.24],[['c',1],'atk3',.70,.71,'l'],[['s',.5],'atk3',.71,.86,'i'],[['r',.05],'atk3',.86,.96,'o'],[['r',.12],'atk3',.96,1.04,'l'],[['r',.24],'kneel',.55,.80,'l',.20],[['r',.72],'kneel',.80,2.70,'l'],[['r',1],'kneel',2.75,3.66,'l']],off:[38.8,-51,.81],aim:[['w',.70,0],['w',1,1],['r',.74,1],['r',1,0]],
  lean:[['w',0,0],['w',.3,9],['w',.42,-2],['w',.7,-8],['c',0,-12],['c',1,-13],['s',.5,8],['r',.1,11],['r',.24,3],['r',.72,3],['r',1,0]],chest:[['w',0,0],['w',.3,7],['w',.42,-4],['w',.7,-9],['c',0,-13],['c',1,-13],['s',.5,8],['r',.1,8],['r',.24,3],['r',.72,3],['r',1,0]],head:[['w',0,0],['w',.3,10],['w',.42,-2],['w',.7,-4],['c',0,9],['c',1,9],['s',.5,-6],['r',.12,8],['r',.3,8],['r',.5,5],['r',.7,8],['r',1,0]],fwd:[['w',0,0],['w',.6,-.06],['c',0,-.20],['c',1,-.21],['s',.5,-.02],['r',.6,-.02],['r',1,0]],up:[['w',0,0],['w',.74,0],['c',0,.30],['c',1,.34],['s',.5,0],['r',1,0]],sc:[['w',0,1],['w',.3,.93],['w',.44,1.03],['w',.7,1.03],['c',1,1.03],['s',.5,.93],['r',.12,.95],['r',.7,.98],['r',1,1]],shake:[['w',.12,0],['w',.3,.010],['w',.38,.016],['w',.48,0],['c',0,0],['c',.5,.008],['c',1,.012],['s',.5,.012],['s',1,.050],['r',.10,.012],['r',.16,0]]},
},
/* R4178 백의 안정화 감독: 큰 주사기의 자루를 쥐고 넷을 친다. 윤곽은 높게(내려꽂기)·뒤로 길게(휘두르기)·선 채 겨눔(찌르기)·무릎 꿇고 겨눔(꿰뚫기) */
stabilizer:{
 /* 내려꽂기: 주사기를 머리 뒤로 넘겼다가 바늘이 바닥에 박히도록 내려친다 */
 chop:{seg:[[['w',.40],'atk2',0,.3333,'l',.14],[['w',1],'atk2',.3333,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.98,'o'],[['r',.60],'atk2',.98,1.50,'l'],[['r',1],'atk2',1.5333,1.93,'s']],
  lean:[['w',0,0],['c',0,-4],['c',1,-5],['s',.5,1],['r',.15,3],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-4],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.06],['r',.5,.06],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.024],['r',.14,0]]},
 /* 크게 휘두르기: 주사기를 등 뒤로 길게 끌었다가 바닥을 스쳐 앞을 넓게 쓴다 */
 sweep:{seg:[[['w',.36],'sweep',0,.3333,'l',.16],[['w',1],'sweep',.3333,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.40,'l'],[['r',1],'sweep',1.4333,1.83,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,7],['r',.65,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.13],['c',1,-.135],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.98],['r',.4,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 찌르고 내려꽂기: 선 채 곧게 한 번 찌르고, 주사기를 그대로 치켜들어 내려친다 */
 twin:{seg:[[['w',.40],'atk1',0,.3333,'l',.16],[['w',1],'atk1',.3333,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.22],'atk1',.8667,1.0,'o'],[['x',.80],'atk2',.42,.735,'l',.22],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.98,'o'],[['r',.60],'atk2',.98,1.50,'l'],[['r',1],'atk2',1.5333,1.93,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,2],['x',.2,3],['x',.7,-4],['x',.82,-5],['x',1,3],['r',.15,6],['r',.6,4],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-4],['r',.3,7],['r',.62,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['x',.3,.10],['x',.78,.06],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.024],['r',.14,0]]},
 /* 꿰뚫기: 무릎을 꿇고 바늘을 겨눈 채 압력을 올렸다가 온몸을 던져 찌른다. 바닥에 박힌 바늘에 매달려 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.2333,'l',.12],[['w',.33],'crush',.2333,.50,'l'],[['w',1],'crush',.50,1.50,'l'],[['c',1],'crush',1.50,1.5333,'l'],[['s',.5],'crush',1.5333,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.30],'crush',1.80,2.30,'l'],[['r',.56],'crush',2.3333,2.70,'l'],[['r',.80],'crush',2.70,3.0,'l'],[['r',1],'crush',3.0333,3.40,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,4],['c',1,5],['s',.5,3],['r',.28,3],['r',.36,0],['r',.7,0],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,4],['r',.5,0],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',.72,-.06],['c',0,-.12],['c',1,-.13],['s',.5,.15],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.012],['s',.5,.010],['s',1,.028],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0],['r',.60,.007],['r',.66,0]]},
},
/* R4179 병원 심부의 집도의: 큰 메스와 등의 네 팔로 친다. 윤곽은 높게(네 팔까지 곧추세워 내려찍기)·가로로 길게(칼을 끌어 뒤로 뻗기)·좁게(옆구리에 붙여 겨누기)·낮고 넓게(거미처럼 웅크려 네 팔 펴기) */
deepsurgeon:{
 /* 내려찍기: 칼을 머리 뒤로 넘기고 등의 팔을 모두 세웠다가 바닥까지 내려찍는다 */
 chop:{seg:[[['w',.40],'atk2',0,.3333,'l',.14],[['w',1],'atk2',.3333,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.30,'l'],[['r',1],'atk2',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-4],['c',1,-5],['s',.5,1],['r',.15,3],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-4],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.06],['r',.5,.06],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.024],['r',.14,0]]},
 /* 크게 긋기: 칼을 등 뒤로 끌었다가 앞을 넓게 긋고, 등의 팔이 반 박자 늦게 따라 긋는다 */
 sweep:{seg:[[['w',.36],'sweep',0,.3333,'l',.16],[['w',1],'sweep',.3333,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.30,'l'],[['r',1],'sweep',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,7],['r',.65,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.13],['c',1,-.135],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.98],['r',.4,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 찌르고 내려찍기: 옆구리에 붙인 칼을 곧게 찌르고, 그대로 치켜들어 내려찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.3333,'l',.16],[['w',1],'atk1',.3333,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.22],'atk1',.8667,1.0,'o'],[['x',.38],'atk1',1.0,1.2,'l'],[['x',.82],'atk2',.36,.735,'l',.32],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.30,'l'],[['r',1],'atk2',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,2],['x',.2,3],['x',.7,-4],['x',.82,-5],['x',1,3],['r',.15,6],['r',.6,4],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-4],['r',.3,7],['r',.62,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['x',.3,.10],['x',.78,.06],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.024],['r',.14,0]]},
 /* 덮치기: 낮게 웅크려 등의 네 팔을 거미처럼 펴고, 떨림이 멎으면 뛰어올라 다섯 날로 덮친다. 바닥에 박힌 칼을 뽑느라 무릎 꿇은 채 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.2333,'l',.12],[['w',.33],'crush',.2333,.50,'l'],[['w',1],'crush',.50,1.50,'l'],[['c',1],'crush',1.50,1.5333,'l'],[['s',.5],'crush',1.5333,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.30],'crush',1.80,2.2667,'l'],[['r',.66],'crush',2.3,2.70,'l'],[['r',.84],'crush',2.70,3.0,'l'],[['r',1],'crush',3.0,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,4],['c',1,5],['s',.5,3],['r',.28,3],['r',.36,0],['r',.7,0],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,4],['r',.5,0],['r',.62,4],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.20],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.06],['c',0,-.12],['c',1,-.13],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.012],['s',.5,.010],['s',1,.028],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0],['r',.60,.007],['r',.66,0]]},
},
/* R4420 중독을 부르는 주사기 환영체: 두 손으로 쥔 큰 주사기로 친다. 떠다니는 몸이라 온몸을 날려 찌른다. 윤곽은 높게(머리 위로 치켜들기)·가로로(바늘을 뒤로 끌기)·좁게(옆구리에 붙여 겨누기)·낮게(바늘을 바닥에 꽂고 독을 빨아올리기) */
syringewraith:{
 /* 내리꽂기: 주사기를 머리 위로 치켜들었다가 몸을 날려 바닥에 꽂는다 */
 chop:{seg:[[['w',.40],'atk2',0,.3333,'l',.14],[['w',1],'atk2',.3333,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.30,'l'],[['r',1],'atk2',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-4],['c',1,-5],['s',.5,1],['r',.15,3],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-4],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.06],['r',.5,.06],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.024],['r',.14,0]]},
 /* 크게 휘두르기: 바늘을 등 뒤로 돌려 쥐었다가 바닥을 스쳐 위로 넓게 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.3333,'l',.16],[['w',1],'sweep',.3333,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.30,'l'],[['r',1],'sweep',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,7],['r',.65,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.13],['c',1,-.135],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.98],['r',.4,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 찌르고 내리꽂기: 옆구리에 붙인 주사기로 날아들며 찌르고, 솟아올라 내리꽂는다 */
 twin:{seg:[[['w',.40],'atk1',0,.3333,'l',.16],[['w',1],'atk1',.3333,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.22],'atk1',.8667,1.0,'o'],[['x',.32],'atk1',1.0,1.15,'l'],[['x',.86],'atk2',.36,.735,'l',.40],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.30,'l'],[['r',1],'atk2',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,2],['x',.2,3],['x',.7,-4],['x',.82,-5],['x',1,3],['r',.15,6],['r',.6,4],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-4],['r',.3,7],['r',.62,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['x',.3,.10],['x',.78,.06],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.024],['r',.14,0]]},
 /* 솟구쳐 덮치기: 바늘을 바닥에 꽂고 엎드려 독을 빨아올린 뒤, 솟구쳐 온몸으로 떨어진다. 박힌 주사기에 매달려 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.2333,'l',.12],[['w',.33],'crush',.2333,.50,'l'],[['w',1],'crush',.50,1.50,'l'],[['c',1],'crush',1.50,1.5333,'l'],[['s',.5],'crush',1.5333,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.30],'crush',1.80,2.2667,'l'],[['r',.66],'crush',2.3,2.70,'l'],[['r',.84],'crush',2.70,3.0,'l'],[['r',1],'crush',3.0,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,4],['c',1,5],['s',.5,3],['r',.28,3],['r',.36,0],['r',.7,0],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,4],['r',.5,0],['r',.62,4],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.20],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.06],['c',0,-.12],['c',1,-.13],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.012],['s',.5,.010],['s',1,.028],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0],['r',.60,.007],['r',.66,0]]},
},
// 오만의 폐허핵(R4421): 맨주먹의 돌 거인
ruincore:{
 /* 내려찍기: 두 주먹을 머리 위로 모아 들었다가 엎드리며 바닥까지 찍는다 */
 chop:{seg:[[['w',.40],'atk1',0,.3667,'l',.14],[['w',1],'atk1',.3667,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['r',.12],'atk1',.8667,.9667,'o'],[['r',.60],'atk1',.9667,1.40,'l'],[['r',1],'atk1',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,1],['r',.15,2],['r',.6,2],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-3],['r',.3,5],['r',.62,3],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.06],['r',.5,.06],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.028],['r',.14,0]]},
 /* 후리기: 한 팔을 등 뒤로 길게 끌었다가 바닥을 스쳐 넓게 후려 올린다 */
 sweep:{seg:[[['w',.36],'atk2',0,.3333,'l',.16],[['w',1],'atk2',.3333,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['s',1],'atk2',.8667,.94,'o'],[['r',.54],'atk2',.94,1.30,'l'],[['r',1],'atk2',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,6],['r',.6,4],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,7],['r',.65,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.12],['c',1,-.125],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.98],['r',.4,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 지르고 내려찍기: 옆구리에 붙인 주먹을 곧게 지르고, 두 주먹을 치켜들어 찍는다 */
 twin:{seg:[[['w',.40],'jab',0,.3333,'l',.16],[['w',1],'jab',.3333,.728,'q'],[['c',1],'jab',.728,.735,'l'],[['s',.5],'jab',.735,.8667,'i'],[['x',.22],'jab',.8667,1.0,'o'],[['x',.70],'jab',1.0,1.40,'l'],[['x',.86],'atk1',.60,.735,'l'],[['x',1],'atk1',.735,.8667,'i'],[['r',.10],'atk1',.8667,.9667,'o'],[['r',.60],'atk1',.9667,1.40,'l'],[['r',1],'atk1',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,2],['x',.2,3],['x',.7,-4],['x',.82,-5],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['x',.3,.10],['x',.78,.06],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 온몸으로 찍기: 가슴의 핵을 끌어안고 주저앉아 달군 뒤, 솟구쳐 두 주먹으로 떨어진다. 핵이 꺼진 채 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.2333,'l',.12],[['w',.33],'crush',.2333,.50,'l'],[['w',1],'crush',.50,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.30],'crush',1.80,2.2667,'l'],[['r',.78],'crush',2.2667,3.0,'l'],[['r',1],'crush',3.0333,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.18],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// 초천사의 웃는 가면(R4422): 여섯 날개로 떠서 녹슨 칼을 쥔 천사
smilingmask:{
 /* 내리꽂기: 칼을 머리 위로 똑바로 세우고 날개를 곧추세웠다가 몸을 날려 내리꽂는다 */
 chop:{seg:[[['w',.40],'atk2',0,.3667,'l',.14],[['w',1],'atk2',.3667,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.30,'l'],[['r',1],'atk2',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,1],['r',.15,3],['r',.6,2],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-4],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.06],['r',.5,.06],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.024],['r',.14,0]]},
 /* 크게 베기: 칼을 등 뒤까지 감고 날개를 가로로 편 뒤 바닥을 스쳐 위로 넓게 벤다 */
 sweep:{seg:[[['w',.36],'sweep',0,.3333,'l',.16],[['w',1],'sweep',.3333,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.30,'l'],[['r',1],'sweep',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,7],['r',.65,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.12],['c',1,-.125],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.98],['r',.4,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 찌르고 내리꽂기: 칼을 옆구리에 붙이고 날개를 접었다가 날아 찌르고, 솟아올라 내리꽂는다 */
 twin:{seg:[[['w',.40],'atk1',0,.3333,'l',.16],[['w',1],'atk1',.3333,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.22],'atk1',.8667,1.0,'o'],[['x',.32],'atk1',1.0,1.15,'l'],[['x',.86],'atk2',.40,.735,'l',.40],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.30,'l'],[['r',1],'atk2',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,2],['x',.2,3],['x',.7,-4],['x',.82,-5],['x',1,2],['r',.15,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-4],['r',.3,7],['r',.62,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['x',.3,.10],['x',.78,.06],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.024],['r',.14,0]]},
 /* 감쌌다 덮치기: 여섯 날개로 몸을 감싸 고치처럼 웅크렸다가, 활짝 펴며 솟구쳐 거꾸로 내리꽂는다. 웃음이 깨진 가면으로 무릎 꿇어 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.2333,'l',.12],[['w',.33],'crush',.2667,.50,'l'],[['w',1],'crush',.50,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.24],'crush',1.80,2.10,'l'],[['r',.80],'crush',2.1333,2.90,'l'],[['r',1],'crush',2.9333,3.50,'s']],
  lean:[['w',0,0],['w',.3,1],['c',0,2],['c',1,3],['s',.5,2],['r',.2,3],['r',.26,0],['r',.8,0],['r',1,0]],head:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,-3],['r',.2,3],['r',.38,5],['r',.5,1],['r',.62,4],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.18],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.013],['s',.5,.010],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// 루시퍼(R4423): 여섯 날개와 등 뒤의 해, 맨손
lucifer:{
 /* 내리누르기: 손을 하늘로 치켜들고 날개를 세웠다가 손바닥으로 바닥까지 내리누른다 */
 chop:{seg:[[['w',.40],'atk1',0,.40,'l',.14],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['r',.12],'atk1',.8667,.9667,'o'],[['r',.60],'atk1',.9667,1.40,'l'],[['r',1],'atk1',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,1],['r',.15,2],['r',.6,2],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-3],['r',.3,5],['r',.62,3],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.06],['r',.5,.06],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.015],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.026],['r',.14,0]]},
 /* 휩쓸기: 팔을 등 뒤로 길게 뻗고 날개를 가로로 젖혔다가 바닥을 스쳐 넓게 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'atk2',0,.40,'l',.16],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['s',1],'atk2',.8667,.94,'o'],[['r',.54],'atk2',.94,1.30,'l'],[['r',1],'atk2',1.3333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,6],['r',.6,4],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,7],['r',.65,5],['r',1,0]],fwd:[['w',0,0],['w',1,-.12],['c',1,-.125],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.98],['r',.4,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 밀치고 내리누르기: 가슴에 거둔 손바닥으로 밀치고, 그 손을 치켜들어 내리누른다 */
 twin:{seg:[[['w',.40],'jab',0,.40,'l',.16],[['w',1],'jab',.40,.728,'q'],[['c',1],'jab',.728,.735,'l'],[['s',.5],'jab',.735,.8667,'i'],[['x',.22],'jab',.8667,1.0,'o'],[['x',.70],'jab',1.0,1.40,'l'],[['x',.86],'atk1',.60,.735,'l'],[['x',1],'atk1',.735,.8667,'i'],[['r',.10],'atk1',.8667,.9667,'o'],[['r',.60],'atk1',.9667,1.40,'l'],[['r',1],'atk1',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,2],['x',.2,3],['x',.7,-4],['x',.82,-5],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['x',.3,.10],['x',.78,.06],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.026],['r',.14,0]]},
 /* 솟구쳐 누르기: 날개로 등을 덮고 무릎 꿇어 웅크렸다가, 활짝 펴며 솟구쳐 온몸으로 내리누른다. 무릎 꿇은 채 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.2333,'l',.12],[['w',.33],'crush',.2667,.50,'l'],[['w',1],'crush',.50,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.30],'crush',1.80,2.2667,'l'],[['r',.78],'crush',2.2667,3.0667,'l'],[['r',1],'crush',3.1,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.18],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.034],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4425 교만의 잔향 · 제72문의 네 공격: 고리가 왕관, 눕는 띠, 문, 알로 모양을 바꾼다
gate72:{
 /* 왕관과 내리찍기: 고리가 머리 위로 올라가 왕관이 되고, 손을 높이 들었다 내리찍으면 땅에서 뿌리 손이 솟는다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.40,'l'],[['r',1],'atk2',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 눕는 띠와 후려치기: 고리가 허리에서 넓은 띠로 눕고, 띠가 도는 쪽으로 온몸을 돌려 후려친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.40,'l'],[['r',1],'sweep',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 문을 꿰뚫고 내리찍기: 고리가 앞에 문처럼 서면 그 가운데를 찌르고, 그 손을 들어 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.22],'atk1',.8667,1.0,'o'],[['x',.66],'atk1',1.0,1.40,'l'],[['x',.86],'atk2',.60,.735,'l'],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.40,'l'],[['r',1],'atk2',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,2],['x',.2,3],['x',.7,-4],['x',.82,-5],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.3,.10],['x',.78,.06],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 알로 웅크렸다 솟구쳐 내리찍기: 고리가 가슴의 작은 알로 오그라들고, 왕관으로 터지며 솟구쳐 내리찍으면 뿌리 손 셋이 솟는다. 고리가 바닥에 떨어진 채 오래 무릎 꿇는다 */
 crush:{seg:[[['w',.17],'crush',0,.2333,'l',.12],[['w',.33],'crush',.2667,.50,'l'],[['w',1],'crush',.50,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.78],'crush',2.1333,2.90,'l'],[['r',1],'crush',2.9333,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4426 나태의 껍데기 파수의 네 공격: 두 손으로 쥔 침대 머리판으로 친다
slothShell:{lead:.5/* 등딱지가 통째로 도는 몸: 허리가 손보다 조금만 먼저 돈다 */,
 /* 내리찍기: 한 발을 들며 침대 머리판을 머리 위로 들었다가 몸무게째 바닥까지 내리찍는다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.40,'l'],[['r',1],'atk2',1.4333,1.9333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 쓸기: 머리판을 등 뒤로 끌고 웅크렸다가 앞을 낮고 넓게 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.3667,'l'],[['r',1],'sweep',1.40,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 떠밀고 내리찍기: 머리판을 끌어안았다가 온몸으로 밀치고, 그대로 들어 올려 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.22],'atk1',.8667,1.0,'o'],[['x',.66],'atk1',1.0,1.3667,'l'],[['x',.86],'atk2',.45,.735,'l'],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.40,'l'],[['r',1],'atk2',1.4333,1.9333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,2],['x',.2,3],['x',.7,-4],['x',.82,-5],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.3,.10],['x',.78,.06],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 껍데기에 숨었다 덮치기: 머리와 팔다리를 숨기고 머리판으로 입구를 닫았다가, 솟구쳐 온몸으로 짓누른다. 머리판에 눌린 채 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.33],'crush',.2333,.50,'l'],[['w',1],'crush',.50,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.78],'crush',2.10,2.90,'l'],[['r',1],'crush',2.9333,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.022],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4427 나태에 잠식된 남자: 등짐 자루를 두 손으로(내리치기, 돌리기, 등짐 넘겨 치고 내리치기, 짐에 파묻혔다 덮치기)
slothMan:{
 /* 내리치기: 짐에서 뽑은 자루를 두 손으로 머리 위에 들었다가 허리를 접으며 내리친다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.9333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 돌리기: 자루를 등 뒤로 길게 끌었다가 앞을 크게 휘돌려 짐 위로 되넘긴다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.40,'l'],[['r',1],'sweep',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 등짐 넘겨 치고 내리치기: 허리를 꺾어 등짐을 통째로 머리 위로 넘겨 치고, 자루를 뽑아 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.64],'atk1',1.0,1.4333,'l'],[['x',.86],'atk2',.50,.735,'l'],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.9333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,2],['x',.2,3],['x',.6,2],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 파묻혔다 덮치기: 짐 더미 속에 웅크려 사람이 안 보이다가, 짐을 머리 위로 들고 솟구쳐 온몸으로 내리찍는다. 짐 위에 엎드려 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.1667,'l',.12],[['w',.33],'crush',.20,.50,'l'],[['w',1],'crush',.50,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.93],'crush',2.70,3.1333,'l'],[['r',1],'crush',3.1667,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4428 금이 간 비교잔영: 떠 있는 두 손과 가면 조각 열여섯(후광 내리찍기, 칼날 띠 쓸기, 문 꿰뚫고 내리찍기, 껍질에서 솟구쳐 덮치기)
crackedEcho:{
 /* 후광과 내리찍기: 가면 조각이 머리 뒤에 바큇살처럼 서고, 두 팔을 치켜들었다 내리찍으면 조각이 바닥에 꽂힌다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.40,'l'],[['r',1],'atk2',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 칼날 띠와 쓸어 올리기: 조각이 허리에서 넓은 띠로 눕고, 낮게 끈 손으로 앞을 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.40,'l'],[['r',1],'sweep',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 문을 꿰뚫고 내리찍기: 조각이 앞에서 안을 겨눈 문이 되면 그 가운데를 발톱으로 꿰뚫고, 두 팔을 들어 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.22],'atk1',.8667,1.0,'o'],[['x',.66],'atk1',1.0,1.40,'l'],[['x',.86],'atk2',.60,.735,'l'],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.40,'l'],[['r',1],'atk2',1.4333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,2],['x',.2,3],['x',.7,-4],['x',.82,-5],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.3,.10],['x',.78,.06],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 껍질에 웅크렸다 솟구쳐 내리찍기: 조각이 웅크린 몸을 껍질처럼 덮고, 후광으로 터지며 솟구쳐 내리찍는다. 조각이 바닥에 흩어진 채 오래 엎드린다 */
 crush:{seg:[[['w',.17],'crush',0,.2333,'l',.12],[['w',.33],'crush',.2667,.50,'l'],[['w',1],'crush',.50,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.78],'crush',2.1333,2.90,'l'],[['r',1],'crush',2.9333,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4429 호텔 부매니저 · 레비아탄: 손짓으로 부리는 어깨의 뱀(곧추서 내리꽂기, 등 뒤에서 휩쓸기, 물고 내리꽂기, 감싸고 솟구쳐 덮치기)
leviathan:{
 /* 내리꽂기: 두 팔을 치켜들면 뱀이 머리 위로 곧추서고, 팔을 내리는 대로 뱀이 위에서 내리꽂힌다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,-1],['r',.15,0],['r',.6,0],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.10],['s',.5,-.12],['r',.5,-.10],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 휩쓸기: 뱀을 등 뒤로 길게 늘어뜨렸다가 손을 휘둘러 앞을 휩쓴다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,1],['r',.2,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.13],['c',1,-.14],['s',.5,-.055],['s',1,-.045],['r',.5,-.04],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 물고 내리꽂기: 목 뒤로 접혀 움츠린 뱀이 뻗은 손을 따라 곧게 물고, 곧바로 두 팔과 함께 내리꽂힌다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,-1],['r',.15,0],['r',.6,0],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,-.04],['x',.2,-.05],['x',.55,-.09],['x',.82,-.09],['x',1,-.17],['r',.5,-.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 감싸고 덮치기: 꿇은 몸을 뱀이 감싸 덮고 있다가 함께 솟구쳐 내리꽂고, 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.1667,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.93],'crush',2.70,3.10,'l'],[['r',1],'crush',3.1333,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.06],['r',.6,.04],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4460 폐기주방 감독: 손에 쥔 식칼(머리 위 내리찍기, 낮게 빼어 크게 베기, 겨누고 두 번 찍기, 화덕 배를 끌어안았다 덮치기)
kitchenOverseer:{lead:.62/* 팔을 사람처럼 굽히자(R4532) 허리가 먼저 도는 몫이 커져 머리가 한 장면에 튀었다 */,
 /* 내리찍기: 식칼을 두 손으로 머리 위에 치켜들었다가 도마를 찍듯 온몸으로 내리찍는다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 크게 베기: 몸을 낮추고 칼을 뒤로 길게 빼었다가 앞을 크게 벤다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.08],['s',1,.12],['r',.5,.10],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 겨누고 두 번 찍기: 왼손으로 겨누며 칼을 어깨에 재었다가 곧게 찍고, 곧바로 머리 위에서 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.045],['x',.2,.06],['x',.6,.10],['x',.82,.10],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 덮치기: 화덕 배를 끌어안고 웅크렸다가 솟구쳐 온몸으로 내리찍고, 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.1667,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.1333,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4461 탐식의 귀 베엘제붑: 프라이팬과 무쇠 통이 된 팔
beelzebub:{
 /* 팬 내리찍기: 무쇠 프라이팬을 머리 뒤로 넘겼다가 온몸으로 내리찍는다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 통 팔 휘두르기: 무쇠 통이 된 팔을 등 뒤로 길게 끌었다가 바닥을 훑으며 크게 휘두른다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 겨누고 두 번: 팬으로 겨누며 통 팔을 접었다가 온몸으로 내려치고, 곧바로 팬을 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 덮치기: 배를 끌어안고 둥글게 말렸다가 솟구쳐 온몸으로 내리찍고, 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.1667,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.1333,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4462 심장빛 무대감독: 사슬에 매단 두 심장등
stageDirector:{
 /* 커튼콜 내리찍기: 두 심장등을 머리 위로 던져 올렸다가 절하듯 온몸으로 내리친다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 등불 휘돌리기: 심장등 하나를 등 뒤 바닥에 길게 끌었다가 앞을 크게 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 가리키고 던지기: 한 팔로 영웅을 똑바로 가리킨 채 등불을 길게 던지고, 곧바로 두 등불을 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 막 내리기: 옷자락 속으로 움츠렸다가 줄에 낚여 떠올라 두 등불과 함께 떨어지고, 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.1667,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.1333,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4463 붉은 하이힐의 서윤: 실에 당겨졌다 풀리는 몸
seoyun:{
 /* 손가방 내려치기: 가방을 머리 위로 치켜들고 버티다 크게 내디디며 내려친다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 돌며 휘두르기: 낮게 웅크려 가방을 등 뒤로 멀리 뺐다가 한 바퀴 돌며 앞을 쓸고 지나간다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 당겨졌다 차기: 등 뒤의 실에 끌려 젖혀진 채 버티다 굽을 앞으로 내지르고, 곧바로 가방을 내려친다. 버티는 자세는 예고를 1초까지 늘려도 떨림만 남는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.5333,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 실에 들려 내리찍기: 풀썩 꺾였다가 실에 낚여 떠올라 온몸으로 떨어지고, 치마 속에 주저앉아 오래 못 일어난다 */
 crush:{seg:[[['w',.17],'crush',0,.1667,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.1333,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4464 금고 장부감시자: 무겁게 당겨 잠그고 한 번에 밀어 여는 몸
ledgerWatcher:{
 /* 장부 내려찍기: 활짝 벌린 장부를 머리 뒤까지 넘겨 들고 버티다 온몸으로 찍으며 덮는다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 추 쓸어 올리기: 끈에 매단 추를 등 뒤 바닥에 길게 끌었다가 앞을 밑에서 위로 쓸어 지나간다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 금고문 밀치기: 닫은 장부를 옆구리로 끌어당겼다가 문을 열어젖히듯 두 팔로 밀치고, 곧바로 장부를 내려찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 추 내리꽂기: 장부를 끌어안고 몸을 잠갔다가 뛰어올라 추를 머리 위로 돌리고 통째로 내리꽂는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
},
// R4465 총지배인 맘몬: 여우처럼 가볍게, 손끝이 먼저 나가는 몸
mammonAdult:{
 /* 부채 내려치기: 지폐 부채를 머리 위로 활짝 들었다가 길게 내디디며 내려친다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 감췄다 베어 올리기: 부채를 등 뒤에 감추고 낮게 숨었다가 밑에서 위로 흩뿌리듯 벤다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 튕겨 찌르기: 허리를 젖히고 부채를 귀 옆에 대었다가 손끝으로 튕겨 찌르고, 곧바로 내려친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 절하다 튀어 오르기: 손님을 맞듯 무릎 꿇어 절하다가 튀어 올라 부채로 바닥을 친다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.036],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기(R4465): 제자리에 서서 부채를 높이 펼쳐 들고 버티다가, 때가 되면 내리쳐 쏟아지게 한다. 동전 비 같은 무대 공격에 쓴다 */
 call:{seg:[[['w',.40],'cast',0,1.0,'s',.16],[['c',1],'cast',1.0,1.28,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.14],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['w',.4,-2],['c',1,-4],['s',.5,2],['r',.6,2],['r',1,0]],head:[['w',0,0],['w',.4,4],['c',1,5],['s',.5,-2],['r',.3,4],['r',1,0]],sc:[['w',0,1],['w',.4,1.015],['c',1,1.025],['s',.5,.97],['r',.35,.975],['r',1,1]],shake:[['w',.4,0],['w',.45,.003],['c',1,.007],['s',1,.026],['r',.14,0]]},
 /* 들킨 순간(R4465): 속임수가 안 통해 움찔 물러났다가 부채를 내린 채 굳는다. 기다린 사람이 벌을 줄 틈 */
 gap:{seg:[[['w',1],'hit',.02,.10,'o',.06],[['s',.5],'hit',.10,.13,'l'],[['r',.10],'hit',.13,.20,'s'],[['r',.72],'hit',.20,.27,'l'],[['r',1],'hit',.27,.6333,'s']],
  lean:[['w',0,0],['w',1,-7],['r',.10,-4],['r',.72,-3],['r',1,0]],head:[['w',0,0],['w',1,-9],['r',.12,6],['r',.30,9],['r',.72,8],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['r',.12,-.13],['r',.72,-.13],['r',1,0]],sc:[['w',0,1],['w',1,1.01],['r',.16,.975],['r',.45,.985],['r',.72,.975],['r',1,1]],shake:[['w',0,.02],['s',1,.006],['r',.2,0]]},
},
// R4466 겨울숲 가시파수: 웅크렸다 펴는 몸. 얼음 가시 갑옷을 안으로 말아 숨겼다가 한꺼번에 편다
thornWarden:{
 /* 두 발톱 내리찍기: 두 팔을 가지처럼 하늘로 펼쳤다가 함께 내리찍는다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 바닥 쓸기: 한 팔을 뒤로 깊이 감고 낮게 숨었다가 바닥부터 훑어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 갈고리 긁기: 어깨 위로 말아 쥔 팔로 긁어내리고, 곧바로 두 발톱을 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.18],['r',.5,.16],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 공처럼 웅크렸다 펴기: 온몸을 말았다가 튀어 오르며 활짝 펴고 언 땅에 박힌다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,.20],['r',.6,.13],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 얼음 두르기(R4467 에서 더함): 공처럼 웅크려 떨다가 어깨를 활짝 펴며 굳힌다 */
 call:{seg:[[['w',.30],'crush',0,.20,'l',.12],[['w',.60],'crush',.20,.60,'l'],[['c',1],'crush',.60,.88,'l'],[['s',1],'atk2',.28,.48,'i',.12],[['r',.50],'atk2',.48,.56,'l'],[['r',1],'idle',0,.25,'l',.22]],
  lean:[['w',0,0],['w',.5,3],['c',1,5],['s',1,-4],['r',.5,-3],['r',1,0]],head:[['w',0,0],['w',.5,-3],['c',1,-5],['s',1,4],['r',1,0]],sc:[['w',0,1],['w',.5,.98],['c',1,.95],['s',1,1.03],['r',.5,1.015],['r',1,1]],shake:[['w',.4,0],['w',.6,.006],['c',1,.014],['s',1,.012],['r',.2,0]]}
},
// R4467 소년이 된 맘몬: 작은 몸이 금빛 손에 끌려 다닌다. 손이 먼저 가고 몸이 매달려 따라간다(이름표는 boss3d-kinds-b.js)
mammonBoy:{
 /* 떠받쳤다 내려치기: 제 손을 두 팔로 떠받쳐 들었다가, 손의 무게에 딸려 가며 내리친다 */
 chop:{seg:[[['w',.40],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 떨쳐 내기: 뒤로 처진 손을 질질 끌다가 온몸으로 떨쳐 낸다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 감췄다 튀어나오기: 손을 품에 감추었는데 손이 먼저 튀어나가고, 이어 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 낚여 오르기: 머리를 감싸고 쪼그렸다가 손에 낚여 공중에 매달린 뒤 땅에 꽂힌다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 밀어내기(R4467): 몸을 안고 웅크렸다가 몸을 펴며 눈보라로 밀어낸다 */
 call:{seg:[[['w',.66],'atk1',0,.45,'l',.16],[['c',1],'atk1',.45,.735,'l'],[['s',1],'atk2',.05,.195,'o',.12],[['r',.30],'atk2',.195,.20,'l'],[['r',1],'idle',0,.4,'l',.30]],
  lean:[['w',0,0],['w',.5,4],['c',1,6],['s',.2,-4],['s',1,-6],['r',.5,-2],['r',1,0]],head:[['w',0,0],['w',.5,6],['c',1,9],['s',.2,-6],['s',1,-7],['r',1,0]],sc:[['w',0,1],['w',.5,.98],['c',1,.965],['s',.25,1.02],['s',1,1.01],['r',1,1]],shake:[['w',.4,0],['w',.6,.004],['c',1,.010],['s',.2,.014],['s',1,.004],['r',.2,0]]},
 /* 손이 풀린 순간(R4467): 붙들고 있던 작은 손이 스르르 풀리고, 멍하니 제 손을 내려다본다 */
 gap:{seg:[[['w',1],'hit',0,.06,'l',.16],[['s',.5],'hit',.06,.08,'l'],[['r',.16],'idle',0,.3,'l',.30],[['r',.80],'idle',.3,1.5,'l'],[['r',1],'idle',1.5,1.9,'l']],
  lean:[['w',0,0],['w',1,-4],['r',.14,2],['r',.30,5],['r',.78,5],['r',1,0]],head:[['w',0,0],['w',1,-6],['r',.16,10],['r',.32,19],['r',.56,17],['r',.78,19],['r',1,0]],fwd:[['w',0,0],['w',1,-.05],['r',.2,-.06],['r',.78,-.06],['r',1,0]],sc:[['w',0,1],['w',1,1.005],['r',.25,.975],['r',.5,.985],['r',.78,.975],['r',1,1]]}
},
// R4468 호텔 화염기사: 달군 쇠를 내려치는 몸. 놋쇠 관창이 망치이고, 허리로 들어 온몸의 무게로 친다(이름표는 boss3d-kinds-b.js)
flameKnight:{
 /* 모루 치기: 관창을 머리 뒤까지 넘겨 들었다가 달군 쇠를 치듯 내려친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 끌어 후려치기: 깊이 웅크려 관창을 바닥에 끌다가 몸통을 돌려 밑에서 후려친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 재어 지르기: 관창을 허리에 바싹 당겼다가 곧게 내지르고, 이어 내려친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 달궈 박기: 주저앉아 불통을 달군 뒤, 뛰어올라 관창을 땅에 박고 식힌다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 칼을 식힘(R4468): 새빨갛게 단 관창을 바닥에 꽂고, 거기 기대어 어깨로 숨을 몰아쉰다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.16,'s'],[['r',.78],'crush',2.16,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,4],['r',.2,7],['r',.4,5],['r',.6,7],['r',.78,5],['r',1,0]],sc:[['w',0,1],['w',1,.985],['r',.2,.98],['r',.7,.98],['r',1,1]],shake:[['w',.8,0],['w',1,.012],['s',1,.006],['r',.06,0]]}
},
// R4469 불을 지른 청소부(분노의 귀): 꾹 눌러 참으며 걸레 자루를 비틀어 쥐다가 한꺼번에 터뜨린다. 두 손은 늘 자루를 쥔다(이름표는 boss3d-kinds-b.js)
wrathEar:{
 /* 내려치기: 참으며 자루를 머리 뒤로 넘겨 들었다가 바닥에 내려친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 훑어 올리기: 걸레를 등 뒤로 끌고 낮게 숨었다가 바닥을 훑어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 밀어 찌르기: 자루를 허리에 끼고 당겼다가 곧게 밀어 찌르고, 이어 내려친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 귀를 막고 터뜨리기: 귀를 막고 웅크려 떨다가, 뛰어올라 두 손으로 내리박는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 짐승을 내보냄(R4469): 귀를 막고 웅크려 떨다가, 참지 못하고 두 팔을 앞으로 내뻗는다 */
 call:{seg:[[['w',.24],'crush',0,.20,'l',.14],[['w',.62],'crush',.20,.60,'l'],[['c',1],'crush',.60,.85,'l'],[['s',1],'sweep',.8333,.9333,'o',.08],[['r',.30],'sweep',.9333,1.1,'o'],[['r',1],'sweep',1.1,1.8333,'s']],
  lean:[['w',0,0],['c',1,2],['s',.5,-2],['r',.3,-1],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,2],['s',.5,-6],['r',.3,-5],['r',1,0]],sc:[['w',0,1],['w',.5,.985],['c',1,.97],['s',.5,1.01],['r',1,1]],shake:[['w',.4,0],['w',.6,.006],['c',1,.014],['s',.5,.020],['r',.2,0]]},
 /* 사람으로 돌아옴(R4469): 짐승이 빠져나가 텅 빈 몸으로, 고개를 떨군 채 좌우로 비틀거린다 */
 gap:{seg:[[['w',1],'hit',0,.06,'l',.16],[['s',.5],'hit',.06,.08,'l'],[['r',.18],'idle',0,.3,'l',.30],[['r',.78],'idle',.3,1.3,'l'],[['r',1],'idle',1.3,1.7,'l']],
  lean:[['w',0,0],['w',1,-4],['r',.14,3],['r',.30,7],['r',.46,3],['r',.62,7],['r',.76,4],['r',1,0]],head:[['w',0,0],['w',1,-6],['r',.16,10],['r',.32,20],['r',.56,16],['r',.76,19],['r',1,0]],fwd:[['w',0,0],['w',1,-.06],['r',.18,-.02],['r',.34,-.10],['r',.50,-.02],['r',.66,-.09],['r',.78,-.05],['r',1,0]],sc:[['w',0,1],['w',1,1.005],['r',.22,.972],['r',.76,.972],['r',1,1]]}
},
// R4470 흑마법사의 시체경호체: 줄에 들린 듯 손과 가슴이 먼저 홱 당겨지고 머리는 늘어진 채 늦게 따라온다. 치고 나면 줄이 놓인 듯 축 처진다(이름표는 boss3d-kinds-b.js)
corpseBodyguard:{
 /* 끌려 올라 찢기: 늘어진 두 손이 머리 위로 홱 끌려 올라갔다가 떨어지며 찢는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 추처럼 휘두르기: 접힌 몸이 팔을 등 뒤로 늘어뜨렸다가 밑에서 휘둘러 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 튕겨 할퀴기: 몸을 감싸 쥐고 움츠렸다가 튕겨 나가 할퀴고, 이어 내리찢는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 줄에 들려 덮치기: 푹 꺼졌다가 등을 들린 채 공중에 매달리고, 줄이 끊겨 떨어지며 덮친다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 줄에 들림(R4470): 쓰러지듯 푹 꺼졌다가, 전극이 당겨 등부터 홱 들려 매달린다(되풀이) */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,4],['c',1,9],['s',1,6],['r',.3,-2],['r',1,0]],shake:[['w',.4,0],['c',0,.006],['c',1,.014],['s',1,.022],['r',.3,.004],['r',.5,0]]},
 /* 축 처짐(R4470): 전극이 번쩍인 뒤 줄이 놓여, 늘어진 몸이 한 번씩 움찔거린다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.74],'crush',2.20,2.70,'l'],[['r',.87],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,3],['r',.2,8],['r',.74,6],['r',1,0]],shake:[['w',.6,0],['w',1,.016],['s',1,.010],['r',.08,0],['r',.30,0],['r',.33,.012],['r',.38,0],['r',.58,0],['r',.61,.010],['r',.66,0]]}
},
// R4471 백색 정장의 호텔 그룹 회장: 거의 움직이지 않고 손가락 하나로 시킨다. 왼손은 뒷짐. 치고 나면 제 심장을 움켜쥔다(이름표는 boss3d-kinds-b.js)
hotelChairman:{
 /* 가리키기: 손가락을 하늘로 세웠다가 딱 내려 가리킨다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 털어 내기: 손을 어깨 너머로 감았다가 손등으로 털어 낸다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 밀어 세우기: 손바닥을 허리로 거두었다가 밀어 세우고, 이어 손가락을 내린다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 내리누르기: 두 손으로 바닥을 떠서 들어 올리고, 떠오른 채 멈췄다가 온 방을 내리누른다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기(R4471): 손가락을 하늘로 세운 채 버티다가, 때가 되면 내려 가리킨다 */
 call:{seg:[[['w',.45],'atk2',0,.50,'l',.14],[['c',1],'atk2',.50,.735,'l'],[['s',1],'atk2',.735,.8667,'i'],[['r',.15],'atk2',.8667,.9667,'o'],[['r',.55],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',1,-2],['s',1,1],['r',1,0]],head:[['w',0,0],['c',1,-3],['s',1,2],['r',1,0]]},
 /* 심장을 쥠(R4471): 들었던 손이 풀리며 제 심장을 움켜쥐고, 허리를 굽힌 채 버틴다 */
 gap:{seg:[[['w',1],'crush',2.24,2.30,'l',.30],[['s',1],'crush',2.30,2.32,'l'],[['r',.34],'crush',2.32,2.70,'l'],[['r',.50],'crush',2.70,2.40,'s'],[['r',.76],'crush',2.40,2.90,'l'],[['r',1],'crush',2.90,3.50,'s']],
  lean:[['w',0,0],['w',1,2],['r',.76,3],['r',1,0]],head:[['w',0,0],['w',1,5],['r',.2,9],['r',.76,8],['r',1,0]],shake:[['w',.6,0],['w',1,.008],['r',.3,.003],['r',.5,.006],['r',.76,0]]}
},
// R4472 생체부트로더 연산핵: 고리 팔이 메트로놈처럼 똑딱거리다 딱 멎은 그 박자에 친다. 팔다리가 없어 온몸을 굴려 힘을 싣는다(이름표는 boss3d-kinds-b.js)
computeCore:{
 /* 내려찍기: 고리 팔을 머리 뒤로 젖혔다가 앞으로 내려찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 한 바퀴 돌려 치기: 바닥으로 가라앉아 고리 팔을 뒤로 끌었다가 밑에서 돌려 친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 들이받기: 고리 팔을 앞에 세우고 물러났다가 온몸으로 찌르고, 이어 내려찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 떨어지기: 똑딱똑딱 박자를 재다가 솟아올라 온몸으로 떨어진다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 불러오기(R4472): 똑딱거리며 가라앉다가 막대가 다 차면 솟구친다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 막대가 빔(R4472): 박자를 잃고 바닥에서 뒤뚱거린다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.74],'crush',2.20,2.70,'l'],[['r',.87],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4473 사이보그 회장: 두 손을 주머니에 넣은 채 태연하고, 등에서 난 기계 다리 넷이 벌레처럼 저마다 먼저 움직인다(이름표는 boss3d-kinds-b.js)
cyborgChairman:{
 /* 사마귀 내려찍기: 두 낫다리를 머리 위로 세웠다가 내려찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 후려 올리기: 다리를 모두 등 뒤로 접고 낮췄다가 밑에서 후려 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 튀어 나가 찌르기: 두 낫다리를 가슴 앞에 모았다가 튀어 나가 찌르고, 이어 내려찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 넷을 꽂기: 네 다리를 벌려 바닥에 붙었다가 뛰어올라 넷을 한꺼번에 꽂는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 읽기(R4473): 네 다리를 벌려 바닥에 붙어 살피다가, 다리로 몸을 번쩍 들어 올려 내려다본다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 다리가 꽂힘(R4473): 꽂힌 기계 다리를 하나씩 흔들어 뽑는다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.64,'l'],[['r',.90],'crush',2.64,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4474 제4단계 전쟁관리자: 발은 제자리를 밟고 창 달린 기계 팔은 태엽처럼 감겼다 풀린다(이름표는 boss3d-kinds-c.js)
warmanager:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리꽂듯 베기: 창 팔을 머리 뒤로 감아 올렸다가 내려벤다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 바닥 훑기: 팔을 등 뒤로 곧게 뻗고 웅크렸다가 바닥을 훑어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 곧게 찌르기: 창을 어깨에 메듯 겨누고 물러났다가 찌르고, 이어 내려벤다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 행진하고 내리꽂기: 창을 세워 들고 제자리를 두 번 밟은 뒤, 뛰어올라 거꾸로 내리꽂는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 행진(R4474): 제자리를 두 번 밟고 낮췄다가, 창을 들고 솟구친다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 되감기(R4474): 꽂힌 창을 태엽 감듯 한 눈금씩 뽑는다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.64,'l'],[['r',.90],'crush',2.64,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.80,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4475 제8단계 자비 교정관: 때리기 전에 늘 두 팔을 열어 안아 주려 하고, 그 품이 닫히며 친다(이름표는 boss3d-kinds-c.js)
mercy:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 타이르듯 내려치기: 지팡이를 머리 뒤로 들어 올렸다가 내려친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 퍼 올리기: 지팡이를 등 뒤로 눕혔다가 밑에서 퍼 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 날아들어 찌르기: 두 팔을 벌려 부르다가 온몸으로 날아들어 찌르고, 이어 내려친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 안아 조이기: 지팡이를 끌어안고 엎드렸다가 두 팔을 펴고 떠올라, 안듯이 덮쳐 조인다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 품을 엶(R4475): 지팡이를 끌어안고 엎드렸다가, 두 팔을 활짝 펴며 떠오른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 빈 품(R4475): 안은 팔을 조였다 풀었다 하며 빈 품을 내려다본다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4476 기계화 제12단계 기억 검열기: 바닥의 표시가 지워져도 몸만 보고 알 수 있게 망치의 자리가 네 예고마다 다르다(이름표는 boss3d-kinds-c.js)
memcensor:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리찍기: 망치를 하늘로 곧게 치켜들었다가 내리찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 쓸어 올리기: 망치를 등 뒤 바닥으로 눕히고 웅크렸다가 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 곧게 내지르기: 망치를 어깨에 메고 빈손으로 겨눈 뒤 내지르고, 이어 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 눈을 가리고 내려찍기: 망치를 바닥에 짚고 제 눈을 가렸다가, 뛰어올라 바닥째 찍는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기: 눈을 가린 채 망치를 바닥에 짚었다가, 치켜들어 남은 표시를 마저 지운다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 빈틈: 박힌 망치를 비틀어 뽑으며 비어 가는 얼굴을 숙인다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4477 제14단계 역전 관리자: 칼을 가는 길의 반대쪽으로 감았다가 푼다. 온몸 공격 앞에는 완전한 고요가 온다(이름표는 boss3d-kinds-c.js)
reversal:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내려베기: 팔을 뒤로 돌려 머리 위까지 감아 올렸다가 내려벤다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 쓸어 올리기: 칼을 등 뒤로 눕히고 웅크렸다가 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 곧게 찌르기: 칼을 어깨에 나란히 당겨 겨누었다가 찌르고, 이어 내려벤다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 고요와 내리찍기: 칼을 얼굴 앞에 세우고 완전히 멎었다가, 뛰어올라 한 바퀴 감아 내리찍는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 고요(R4477): 칼을 얼굴 앞에 세우고 멎었다가, 거꾸로 감아올린다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 풀린 태엽(R4477): 꽂힌 칼이 저 혼자 들썩이고 팔이 따라 떨린다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4478 제17단계 중앙이주 코어: 둥근 몸을 굴려 집게 둘을 크게 벌렸다가 온 무게로 눌러 닫는다(이름표는 boss3d-kinds-c.js)
core:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리누르기: 몸을 젖히며 앞 집게를 치켜들었다가 내리누른다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 퍼 올리기: 가라앉아 집게를 배 밑으로 감췄다가 몸을 굴려 퍼 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 물기: 두 집게를 위아래로 벌린 채 물러났다가 날아들어 물고, 이어 내리누른다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 벌렸다 내리누르기: 두 집게를 활짝 벌려 조였다 폈다 하다가 솟아올라 온몸으로 내리누른다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 집게를 벌렸다 조이며 가라앉다가 막대가 다 차면 솟구친다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 집게를 딱 벌린 채 바닥에서 버둥거린다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4479 기억의 문 수호 프레임: 두 팔이 문짝이다. 덜컥 열리고 덜컥 멎었다가 쾅 닫히며 친다(이름표는 boss3d-kinds-c.js)
gateframe:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 빗장 내리꽂기: 한 짝으로 가슴을 가리고 한 짝을 치켜들었다가 내리꽂는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 후려 닫기: 두 팔을 활짝 열어젖혔다가 한 짝으로 후려 닫는다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 밀어붙이기: 두 짝을 겹쳐 닫고 물러났다가 밀어붙이고, 이어 빗장을 내리꽂는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 온몸으로 닫기: 두 짝을 꼭 닫고 가라앉았다가 활짝 열며 솟구쳐 온몸으로 닫힌다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 두 짝을 꼭 닫고 가라앉았다가 활짝 열어젖힌다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 문짝이 헐거워져 덜컥거린다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4530 컨트롤러 · 기억의 문: 보이지 않는 줄이 낫을 먼저 당기고 몸이 딸려 온다. 팽팽해질 때까지 끌려갔다가 놓이는 순간 날아든다(이름표는 boss3d-kinds-c.js)
controller:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리찍기: 오른 낫이 머리 뒤 높이 끌려 올라갔다가 갈고리째 내리찍힌다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 베어 올리기: 낫이 등 뒤로 끌려가 몸까지 젖혀졌다가 밑에서 베어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 날아들기: 두 낫을 가슴 앞에 엇걸고 물러났다가 날아들어 찌르고, 이어 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 내리꽂기: 두 낫을 끌어안고 움츠렸다가 매달린 듯 떠올라 두 낫을 함께 내리꽂는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 두 낫을 끌어안았다가 줄에 매달린 듯 떠오른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 줄이 엉켜 바닥에 박힌 낫을 잡아당기다 늘어진다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4533 고블린 추장: 작고 날쌔다. 치기 전에 늘 깡충 물러나고, 고개를 젖혀 늑대를 부른다(이름표는 boss3d-kinds-c.js)
goblinchief:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내려찍기: 깡충 물러나며 망치를 머리 뒤로 메었다가 내려찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 쓸어 올리기: 망치를 등 뒤 바닥으로 눕히고 납작 웅크렸다가 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 달려들어 받기: 망치를 허리에 끼고 멀리 물러났다가 달려들어 받고, 이어 내려찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 부르고 덮치기: 웅크려 고개를 젖히고 늑대를 부른 뒤, 높이 뛰어 내려찍는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기(R4533): 웅크려 망치를 끌어안고 고개를 젖혔다가, 깡충 뛰어오르며 늑대를 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 빈틈(R4533): 늑대가 오지 않아 박힌 망치에 기대어 두리번거린다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4534 꼭두각시 실안개: 관절이 먼저, 몸이 나중. 손이 실에 먼저 끌려가 멈추고 몸은 한 박자 늦게 딸려 간다(이름표는 boss3d-kinds-c.js)
puppetmist:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리덮기: 조종대를 쥔 손이 먼저 하늘로 끌려 올라가고, 몸이 매달렸다가 두 손으로 내리덮는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 퍼 올리기: 빈손이 먼저 등 뒤로 끌려가고, 몸이 젖혀졌다가 밑에서 퍼 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 끌려가다 놓이기: 두 손은 앞에 걸린 채 몸만 뒤로 끌려가다 날아들고, 이어 내리덮는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 낚아채여 내리꽂기: 실이 끊긴 듯 주저앉았다가, 두 손부터 낚아채여 떠올라 내리꽂힌다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기(R4534): 실이 끊긴 듯 주저앉았다가 두 손부터 낚아채여 떠오른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 빈틈(R4534): 실이 풀려 두 팔이 제멋대로 까딱이고 몸은 축 늘어진다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4535 불면귀: 예고 동안은 졸린 듯 흔들리고, 치는 순간 한 번에 코앞까지 온다. 덮친 뒤에는 눈이 감겨 핵이 드러난다(이름표는 boss3d-kinds-c.js)
bulmyeongwi:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리치기: 머리 타래 두 팔을 천장까지 들어 올렸다가 채찍처럼 내리친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 휘감아 쓸기: 한 팔을 등 뒤로 늘어뜨려 몸째 기울였다가 휘감아 쓴다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 파고들기: 웅크려 눈을 반쯤 감았다가 머리째 파고들고, 이어 두 팔로 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 졸다가 내리꽂기: 졸듯 가라앉았다가 솟구쳐 머리부터 내리꽂힌다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기(R4535): 졸듯 가라앉아 흔들리다가 두 팔을 쳐들며 솟구친다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 빈틈(R4535): 눈이 감기고 타래가 풀려 핵이 드러난 채 꾸벅인다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4536 최초명령 코어 오염체: 몸은 묶여 꼼짝하지 못하고, 몸에서 번져 나온 사슬 넷이 대신 날아가 때린다(이름표는 boss3d-kinds-c.js)
firstcmd:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리치기: 등 뒤 하늘에 말아 올린 사슬 넷이 머리 위를 넘어 앞바닥으로 떨어진다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 후려치기: 사슬을 모두 한쪽으로 끌었다가 몸을 숙이며 길게 후려친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 찌르기: 사슬을 몸 곁에 감았다가 곧게 뻗어 찌르고, 이어 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 일어서 내리꽂기: 사슬을 다리처럼 딛고 떠올라 온몸으로 떨어지며 내리꽂는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기(R4536): 엎드려 삼켰다가 사슬을 다리처럼 딛고 일어선다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,.86,'l'],[['s',1],'crush',.86,1.20,'l'],[['r',.22],'crush',1.20,1.3333,'o'],[['r',.36],'crush',1.3333,1.42,'l'],[['r',.62],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 빈틈(R4536): 사슬이 풀려 바닥에 늘어지고 묶인 몸이 앞으로 엎어진다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4537 휴식 수확관: 칼을 몸에서 가장 먼 데까지 끌었다가 둥글게 거둬들인다. 자루가 가득 차면 몸이 무거워 오래 멎는다(이름표는 boss3d-kinds-c.js)
restharvest:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 거둬 내리베기: 칼을 머리 뒤로 넘기고 몸을 젖혔다가 깊이 내디디며 내리벤다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 낫으로 거두기: 납작 낮춰 칼을 등 뒤로 길게 끌었다가 바닥에서부터 크게 거둬 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 찌르고 베기: 칼끝을 겨눈 채 물러났다가 깊이 찌르고, 이어 내리벤다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 추수: 칼을 바닥에 세워 짚고 고개를 숙였다가 솟구쳐 온몸으로 내리찍는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 칼을 바닥에 세워 짚고 쓸어 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 가득 찬 자루에 눌려 칼에 기대 숨을 고른다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4538 대수문장 01: 기둥처럼 곧은 몸이 큰 도끼의 무게로만 움직인다. 빗장을 들어 올리듯 솟구쳐 내리찍고, 그 뒤에는 박힌 도끼에 매달려 쉰다(이름표는 boss3d-kinds-a.js)
gate01:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리찍기: 도끼를 머리 위로 곧게 치켜들었다가 기둥이 넘어지듯 내리찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 쓸기: 몸을 낮춰 도끼를 등 뒤로 끌었다가 크게 쓸어 친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 찌르고 내리찍기: 자루를 빗장처럼 겨눠 물러났다가 찌르고, 이어 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 관문 내리닫기: 도끼를 빗장처럼 낮게 쥐고 가라앉았다가, 관문을 들어 올리듯 솟구쳐 온 무게로 내리찍는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 빗장을 들어 올리며 작은 관문을 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 박힌 도끼에 매달려 끊긴 쪽 어깨를 내준 채 숨을 고른다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4539 대수문장 02: 두 팔이 서로 다른 박자로 움직인다. 한 팔이 먼저 치고 다른 팔이 늦게 따라오며, 덮친 뒤에는 두 박자가 엉켜 멈칫한다(이름표는 boss3d-kinds-a.js)
gate02:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리찍기: 무기를 머리 위로 올리는 동안 다른 팔은 한 박자 늦게 따라 오른다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 쓸기: 한 팔은 앞을 짚고 다른 팔이 뒤에서 크게 돌아온다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 엇박 두 번: 먼저 온 팔이 찌르고, 늦은 팔이 이어 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 두 박자 맞추기: 어긋나던 두 팔이 처음으로 함께 솟구쳐 온 무게로 떨어진다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 두 팔을 번갈아 들어 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 두 박자가 엉켜 팔을 늘어뜨린 채 멈칫한다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4540 대수문장 04: 풀무질하는 가슴. 치기 전에 가슴의 동력로가 크게 부풀고, 치는 순간 한꺼번에 내뿜는다. 덮친 뒤에는 등의 동력로를 연 채 헐떡인다(이름표는 boss3d-kinds-a.js)
gate04:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리찍기: 숨을 들이켜며 철퇴를 머리 뒤로 넘겼다가 내쉬며 내리찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 쓸기: 철퇴를 등 뒤로 길게 끌었다가 쓸어 친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 짧은 숨 두 번: 철퇴를 어깨에 걸쳤다가 후려치고, 이어 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 풀무질: 철퇴를 바닥에 짚고 가슴을 세 번 크게 부풀렸다가 솟구쳐 내리찍는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 철퇴를 짚고 가슴을 부풀려 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 등의 동력로를 연 채 헐떡인다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4542 망각 묘지기: 삽으로 파고 덮는다. 땅을 파 올리듯 쓸고, 구덩이를 메우듯 내리찍는다. 덮친 뒤에는 묻으려고 허리를 굽힌 채 머문다(이름표는 boss3d-kinds-a.js)
gravekeeper:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리찍기: 삽을 머리 위로 들었다가 흙을 다지듯 내리찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 파 올리기: 삽을 등 뒤 땅에 박았다가 흙을 퍼 올리듯 쓸어 친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 찌르고 덮기: 삽날을 겨눠 찌르고, 이어 내리덮는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 묻기: 삽을 짚고 웅크렸다가 솟구쳐 온 무게로 덮는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 삽을 짚고 묻힌 것을 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 묻으려고 허리를 굽힌 채 머문다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4541 대수문장 05: 입력된 듯 정확한 동작. 눈금을 넘기듯 세 번 끊어 자세를 잡고, 마지막 눈금에서 멎었다가 등에서 돋은 집게발로 친다(이름표는 boss3d-kinds-a.js)
gate05:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내려찍기: 집게발을 등 뒤로 높이 세웠다가 내려찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 훑어 치기: 낮게 깔려 집게발을 뒤로 빼었다가 바닥을 훑어 친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 찌르고 찍기: 집게발을 접고 물러났다가 곧게 찌르고, 이어 내려찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 떨어지기: 갈고리를 벌리며 한 눈금씩 가라앉았다가 솟아올라 온몸으로 떨어진다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기: 몸을 낮춰 눈금을 세다가 집게발을 세운다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 빈틈: 눈금이 어긋나 집게발을 짚은 채 멎는다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4543 대수문장 06: 고리를 굴려 누르기. 긴 지팡이를 바퀴처럼 한 바퀴 굴려 힘을 모으고, 도는 것이 멎는 자리에서 온 무게로 누른다(이름표는 boss3d-kinds-a.js)
gate06:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내리누르기: 지팡이를 머리 위에서 굴리다 뒤로 넘겨 내리누른다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 굴려 쓸기: 깊이 낮춰 지팡이를 뒤로 굴려 뺐다가 바닥을 굴리듯 쓸어 친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 밀고 누르기: 지팡이를 허리에 붙여 물러났다가 밀어 찌르고, 이어 내리누른다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 온몸으로 누르기: 지팡이를 빗장처럼 눕혀 웅크렸다가 솟구치며 한 바퀴 굴려 온몸으로 누른다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기: 지팡이를 눕혀 웅크렸다가 세워 올린다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 빈틈: 지팡이를 짚고 가쁘게 버틴다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4544 아르벨리아를 묶은 변조 명령: 우아하고 느린, 끝나지 않은 동작. 두 손이 해 둘레의 빛을 모아 올렸다가, 멎은 듯 머문 뒤 떨어진다(이름표는 boss3d-kinds-c.js)
arbelia:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 내려오는 손: 빛 구슬을 머리 위로 떠올려 머물렀다가 두 손으로 내리누른다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 옷자락 쓸기: 몸을 비스듬히 기울여 옷자락을 펼쳤다가 낮게 쓸고 지나간다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 밀고 내리기: 물러나며 빛을 품었다가 밀어 내고, 이어 들어 올려 내리누른다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 지는 해: 꽃봉오리처럼 오므라들었다가 높이 떠올라 온몸으로 내려앉는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기: 꽃봉오리처럼 오므렸다가 두 팔을 펼쳐 올린다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 빈틈: 내려앉은 채 옷자락만 가늘게 떤다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4545 세이렌 모르: 시곗바늘. 팔은 움직이지 않고 몸이 바늘처럼 한 칸씩 기울며, 봉은 늘 곧게 선 채 떠서 오르내린다(이름표는 boss3d-kinds-c.js)
sirenmor:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 정각: 봉이 머리보다 높이 떠올랐다가 곧게 떨어진다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.004],['c',1,.006],['s',.5,.010],['s',1,.030],['r',.14,0]]},
 /* 분침: 몸이 기울고 봉이 등 뒤로 물러났다가 바닥을 스치며 선 채로 밀려온다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.010],['s',1,.020],['r',.14,0]]},
 /* 초침 둘: 봉을 가슴 앞에 세워 물러났다가 밀어 내고, 이어 떨어뜨린다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.005],['c',1,.007],['s',.5,.012],['x',.2,0],['x',.7,.005],['x',1,.028],['r',.14,0]]},
 /* 자정: 몸을 접어 가라앉았다가 봉과 함께 솟아올라 함께 떨어진다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.006],['c',1,.014],['s',.5,.012],['s',1,.030],['r',.10,0],['r',.40,0],['r',.46,.007],['r',.52,0]]},
 /* 부르기: 몸을 접었다가 봉과 함께 떠오른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 빈틈: 바늘이 멎은 듯 몸이 기울어 봉 곁에 머문다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4548 의존 신호 포식자: 매달려 끌어내리기. 왼팔의 큰 집게가 먼저 걸고, 온 몸무게가 거기에 매달려 끌어내린다. 작은 오른손은 늘 땅을 짚는다(이름표는 boss3d-kinds-d.js)
signaldevourer:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 걸어 끌어내리기: 집게를 높이 들어 걸고 매달려 끌어내린다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 긁어 올리기: 집게를 배 밑으로 끌어들였다가 바닥을 긁으며 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.15],['s',1,.17],['r',.5,.12],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 내질러 걸기: 집게를 가슴에 당겼다가 내지르고, 이어 끌어내린다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 온몸으로 매달리기: 납작 엎드렸다가 솟구쳐 온 무게로 끌어내린다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 부르기: 납작 엎드렸다가 집게를 높이 든다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.20],'crush',1.3333,1.36,'l'],[['r',.72],'crush',1.36,1.08,'s'],[['r',1],'idle',0,.27,'l',.20]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.002],['c',1,.005],['s',1,.008],['r',.3,.0015],['r',.5,0]]},
 /* 빈틈: 집게가 땅에 박혀 가쁘게 버틴다 */
 gap:{seg:[[['w',1],'crush',2.7333,2.76,'l',.30],[['s',1],'crush',2.76,2.765,'l'],[['r',.34],'crush',2.765,2.80,'l'],[['r',.50],'crush',2.80,2.75,'s'],[['r',.80],'crush',2.75,2.82,'l'],[['r',1],'crush',2.82,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.006],['s',1,.004],['r',.08,0],['r',.30,0],['r',.33,.004],['r',.38,0],['r',.58,0],['r',.61,.0035],['r',.66,0]]}
},
// R4550 코어 운반 집행자: 지게꾼의 무거운 걸음. 쇠우리에 든 코어를 두 손으로 떠메고, 팔이 아니라 온몸의 무게로 휘두른다. 치고 나면 코어가 바닥에 붙어 한참 못 든다(이름표는 boss3d-kinds-d.js)
corecarrier:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 떠메어 내려놓기: 코어를 머리 위로 떠메었다가 앞에 내리찧는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 크게 둘러 치기: 코어를 뒤로 늘어뜨렸다가 몸을 돌려 크게 둘러 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 밀치고 찧기: 코어를 가슴에 끌어안고 물러났다가 밀치고, 이어 머리 위에서 찧는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 온몸으로 찧기: 쪼그려 코어를 땅에서 뽑아 들며 솟구쳐 온 무게로 찧는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 코어를 발치에 내려놓고 눌러 땅속의 봉인을 깨운다. 그동안 몸은 낮게 웅크려 있다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 코어가 바닥에 붙어 못 든다: 두 번 들어 올리려다 만다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4551 환수검 모조체: 영웅과 닮은 자세. 떠도는 검객의 칼 쓰는 법을 그대로 베껴 머리 위 자세, 허리에 감춘 자세, 찌르기 자세를 차례로 취한다. 남는 네 팔이 한 박자 늦게 따라온다(이름표는 boss3d-kinds-d.js)
phantomreplica:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 머리 위 자세: 칼을 등 뒤까지 들어 올렸다가 곧게 내려 벤다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 허리 자세: 칼을 왼쪽 허리 뒤로 감췄다가 뽑으며 올려 벤다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 찌르기 자세: 칼을 옆구리로 당겼다가 내지르고, 이어 내려 벤다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 칼을 땅에 짚고 여섯 팔을 오므렸다가 솟구쳐 온몸으로 내려 벤다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 빈 팔 넷을 펼쳐 환영을 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 칼끝이 땅에 떨어지고 여섯 팔이 늘어진다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4552 EGO 강탈 악몽왕: 움켜쥐는 큰 손. 두 낫손이 위아래에서 맞물려 움켜쥐고, 쥔 것을 제 몸 쪽으로 거두어 간다(이름표는 boss3d-kinds-d.js)
nightmareking:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 두 손으로 움켜쥐기: 두 낫손을 높이 들었다가 위아래로 맞물려 쥐고 끌어당긴다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 훑어 거두기: 뒤로 뺀 큰 손으로 바닥을 훑어 올린다. 남은 손은 비어 있다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 한 손으로 걸고, 이어 두 손으로 움켜쥔다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 제 몸을 감싸 안고 웅크렸다가 두 손을 벌리며 솟구쳐 덮쳐 쥔다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 두 낫손을 벌려 쥐었던 것을 펼쳐 보인다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 움켜쥔 것을 놓치고 두 낫손이 땅에 늘어진다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4553 파란불 역주행 목격자: 걷다가 갑자기 꺾이는 몸. 축 늘어져 버티다가 치이는 순간처럼 허리와 목이 꺾이고, 등짐에서 뜯어낸 차 문짝이 그 힘으로 날아든다(이름표는 boss3d-kinds-d.js)
wrongwaywitness:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 문짝을 머리 뒤로 늘어뜨렸다가, 허리가 꺾이며 내리친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 문짝을 뒤로 질질 끌며 걷다가, 몸이 홱 돌아가며 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 문짝을 가슴에 안고 물러섰다가 들이받고, 이어 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 치이기 직전처럼 문짝 뒤에 웅크렸다가, 치인 몸처럼 떠올라 문짝째 떨어진다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 안고 있던 차 문짝을 쳐들어 사고 난 차들을 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 뜯긴 문짝에 끌려 앞으로 꼬꾸라진 채 버틴다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4554 공실장부 당직감사: 장부를 덮고 넘기기. 몸째 장부 위로 덮였다가, 한 장을 넘기듯 활짝 펼치며 종을 내리친다(이름표는 boss3d-kinds-d.js)
nightAuditor:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 종을 뒤로 높이 치켜들었다가 도장 찍듯 내리친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 장부 위로 몸을 덮어 종을 품었다가, 책장을 넘기듯 활짝 펼치며 쓸어 낸다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 종을 등 뒤로 늘어뜨려 물러섰다가 곧게 내지르고, 이어 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 장부를 덮고 웅크렸다가 외투를 펼치며 떠올라, 종으로 바닥에 도장을 찍는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 종을 높이 들어 방마다 빈 이름을 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 장부를 덮은 채 그 위에 엎드려 숨을 고른다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4555 진술 봉쇄 인과핵: 조여 닫는 팔. 두 집게팔을 활짝 열어 보이고, 치는 순간 위아래와 앞뒤에서 맞물려 닫힌다(이름표는 boss3d-kinds-d.js)
sealedCore:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 두 집게를 높이 열었다가 위아래에서 맞물려 내리찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 두 팔을 앞뒤로 활짝 벌렸다가 가운데로 쓸어 닫는다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 낮게 웅크려 집게를 품었다가 곧게 내지르고, 이어 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 두 팔로 핵을 감싸 잠갔다가 활짝 열며 솟구쳐, 떨어지며 닫는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 두 집게팔을 활짝 벌려 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 집게가 바닥에 박혀 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4556 옥상 인과보관인: 서랍을 밀어 넣기. 등에 진 서랍을 뒤로 길게 빼어 들고, 치는 순간 온몸으로 밀어 닫는다(이름표는 boss3d-kinds-d.js)
rooftopcustodian:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 등 위의 서랍을 머리 위로 빼어 들었다가 앞으로 내리밀어 닫는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 서랍을 뒤로 길게 빼며 두 팔을 벌렸다가 가로로 밀어 닫는다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 웅크려 두 손바닥을 허리로 당겼다가 곧게 밀고, 이어 내리밀어 닫는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 모은 것을 품에 안고 웅크렸다가 솟구쳐, 떨어지며 통째로 밀어 넣는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 등의 서랍을 빼어 들어 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 서랍을 놓쳐 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4557 파란불: 둥글게 도는 몸. 신호봉을 돌리던 몸이 봉과 함께 한 바퀴 돌아 친다(이름표는 boss3d-kinds-d.js)
blueexecutor:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 신호봉을 머리 뒤로 돌려 올렸다가 둥글게 내리친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 봉을 뒤로 눕히고 한 바퀴 돌며 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 봉을 허리에 눕혀 겨누었다가 곧게 찌르고, 이어 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 봉을 세워 웅크렸다가 솟구쳐 봉을 한 바퀴 돌리고, 떨어지며 내리친다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 봉을 머리 위로 돌려 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 도는 힘에 끌려 비틀거리며 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4558 기계재판 집행핵: 망치와 저울. 망치를 들면 집게가 가라앉고, 망치가 떨어지는 순간 집게가 저울처럼 솟는다(이름표는 boss3d-kinds-d.js)
execcore:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 망치를 높이 들었다가 판결을 내리찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 망치를 뒤로 길게 빼어 기울었다가 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 집게를 들고 망치를 가라앉혔다가 내지르고, 이어 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 망치를 품고 가라앉았다가 떠올라, 온몸의 무게로 떨어진다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 망치와 집게를 저울처럼 들어 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 망치가 바닥에 박혀 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4559 ID 생체조 관리자: 거꾸로 펴지는 몸. 집게손이 먼저 가 있고 몸이 뒤늦게 따라가 펴진다(이름표는 boss3d-kinds-d.js)
bioman:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 집게손이 먼저 머리 위에 가 있고, 몸이 뒤따라 젖혀졌다가 내리찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 두 집게손을 뒤로 늘어뜨렸다가 바닥에서 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 주저앉아 집게를 감췄다가 곧게 찌르고, 이어 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 배양병을 감싸 웅크렸다가 두 집게손을 펼치며 떠올라 덮친다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 두 집게손을 펼쳐 들어 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 배양병을 감싸 안고 굽어 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4560 네트워크 합창체: 메트로놈. 파이프가 박자에 맞춰 하나씩 서고, 한 목소리만 늦게 선다. 몸이 추처럼 넘어가며 친다(이름표는 boss3d-kinds-d.js)
netchoir:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 파이프를 하나씩 세워 펼쳤다가 몸째 넘어지며 내리친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 추처럼 뒤로 기울었다가 파이프를 낮게 휘둘러 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 파이프를 오므려 낮췄다가 한 다발로 찌르고, 이어 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 바닥까지 가라앉아 소리를 모았다가 떠올라 온몸으로 떨어진다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 바닥에 가라앉았다가 파이프를 차례로 세워 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 머리를 박은 채 소리가 끊겨 */
 gap:{seg:[[['w',1],'crush',0,.20,'l',.14],[['s',1],'crush',.20,.2667,'l'],[['r',.20],'crush',.2667,.40,'o'],[['r',.40],'crush',.40,.90,'l'],[['r',.52],'crush',.90,.60,'s'],[['r',.78],'crush',.60,.90,'l'],[['r',.88],'crush',.40,.2333,'s'],[['r',1],'crush',.20,0,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4561 칩 제단 방화벽: 벽째 밀기. 돌벽을 꼭 닫아 웅크렸다가 통째로 밀어붙이고, 윗돌을 눈꺼풀처럼 덮는다(이름표는 boss3d-kinds-d.js)
chipfirewall:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 윗돌을 젖혀 들었다가 눈꺼풀처럼 내리덮는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 벽을 닫고 물러났다가 아랫돌을 열며 통째로 민다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 웅크려 조였다가 벌어지며 들이받고, 이어 윗돌로 덮는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 바닥까지 눌렀다가 벽을 활짝 열며 떠올라 온 무게로 떨어진다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 벽을 꼭 닫고 바닥까지 눌렀다가 활짝 열어 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 과열된 벽이 벌어진 채 주저앉아 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4562 적그리스도 배양좌: 안에서 미는 몸. 의자가 먼저 들썩이고 안에 묻힌 몸이 튀어나와 민다(이름표는 boss3d-kinds-d.js)
incubseat:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 의자를 뒤로 젖혔다가 앞발로 내리찧으며 손으로 내리친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 웅크려 물러났다가 의자째 미끄러져 나가며 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 수그려 죽은 듯 있다가 튀어나와 찌르고, 이어 내리찧는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 안에서 몸부림치다 의자째 솟구쳐 떨어진다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 안에서 몸부림쳐 막을 밝히며 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 찢어진 막 사이로 몸이 늘어져 */
 gap:{seg:[[['w',1],'crush',0,.20,'l',.14],[['s',1],'crush',.20,.2667,'l'],[['r',.20],'crush',.2667,.40,'o'],[['r',.40],'crush',.40,.90,'l'],[['r',.52],'crush',.90,.60,'s'],[['r',.78],'crush',.60,.90,'l'],[['r',.88],'crush',.40,.2333,'s'],[['r',1],'crush',.20,0,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4563 교만의 사이보그 교주: 군더더기 없는 위엄. 몸은 거의 움직이지 않고 손짓 하나에 등의 전선이 친다(이름표는 boss3d-kinds-d.js)
hierarch:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 한 손을 곧게 들면 전선이 칼날처럼 서고, 손을 내리면 머리를 넘어 내리찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 손을 뒤로 감췄다가 크게 내딛으며 아래에서 위로 걷어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 한 손으로 가리키고 다른 손으로 찌른 뒤, 이어 전선을 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 팔짱을 낀 채 전선을 다리처럼 짚고 떠올라 덮친다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 몸은 세운 채 전선을 땅에 짚고 떠올라 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 내디딘 채 전선이 늘어져 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4564 이단의목사 한리안: 탄막의 손. 책을 편 손은 겨누고 물든 오른팔이 친다. 백이온과 짝을 이룬다(이름표는 boss3d-kinds-d.js)
rian:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 물든 팔을 머리 위로 치켜들었다가 책 너머로 내리긋는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 물든 팔을 등 뒤 아래로 감췄다가 크게 내딛으며 걷어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 책을 내민 채 낮게 내딛어 겨누고, 곧게 찌른 뒤 이어 내리긋는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 책을 끌어안고 웅크렸다가 떠올라 팔을 치켜들고 덮친다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 웅크렸다가 떠올라 탄막을 펼쳐 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 내디딘 채 팔이 늘어져 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4565 이단의목사 백이온: 방벽의 손. 팔은 도포 안에 두고 등의 널 여섯이 벽이 되었다가 친다. 한리안과 짝을 이룬다(이름표는 boss3d-kinds-d.js)
baekion:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 널을 모아 머리 위로 높이 세웠다가 한꺼번에 넘어뜨린다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 널을 등 뒤로 눕혔다가 바닥을 쓸며 앞으로 걷어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 널을 창처럼 눕혀 뒤로 당겼다가 밀어 찌르고, 이어 넘어뜨린다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 널을 앞에 벽처럼 세우고 웅크렸다가, 날개처럼 펼쳐 떠올라 덮친다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 널을 벽처럼 세웠다가 날개로 펼쳐 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 널이 흩어져 늘어진 채 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4566 강재헌(사몽 S-04): 삼키는 손. 왼손으로 끌어당기고 오른손으로 삼킨다(이름표는 boss3d-kinds-e.js)
kangjaeheon:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 왼손을 내밀어 끌어당기며 오른손을 치켜들었다가 내리누른다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 오른손을 등 뒤 아래로 길게 뺐다가 크게 내딛으며 퍼 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 두 손을 가슴에 움켜 모았다가 한꺼번에 밀어내고, 이어 내리누른다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 두 팔로 둘레를 끌어모으며 웅크렸다가 떠올라 두 손으로 덮친다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 빈 왼손을 들어 무대의 그림자를 부르며 끌어당긴다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 삼킨 것이 얹혀 몸을 못 가눈다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4567 교주의 인장(사몽 S-05): 되감김. 사슬 갈고리로 겨눠 되감고, 천으로 감은 주먹과 제 몸으로 찍는다(이름표는 boss3d-kinds-e.js)
cultseal:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 천 주먹을 머리 위로 감아 올렸다가 망치처럼 내리친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 천 주먹을 등 뒤 아래로 되감았다가 크게 내딛으며 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 두 팔을 배에 감아 넣었다가 주먹을 곧게 풀어 내지르고, 되감아 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 두 팔을 벌려 감으며 웅크렸다가 솟구쳐, 온몸을 엎어 도장처럼 찍는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 사슬 갈고리와 주먹을 벌려 감으며 둘레의 것을 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 제 무게에 엎어진 채 일어서지 못한다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.28],'crush',2.12,2.38,'l'],[['r',.42],'crush',2.38,2.18,'s'],[['r',.57],'crush',2.18,2.38,'l'],[['r',1],'crush',2.38,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4568 상대 초인(사몽 S-06): 둘로 갈린 몸. 왼 칼이 겨누고 오른 칼이 베며, 마지막에는 두 칼이 하나로 모인다(이름표는 boss3d-kinds-e.js)
rivalsuper:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 왼 칼로 겨누며 오른 칼을 머리 뒤로 치켜들었다가 내리긋는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 오른 칼을 등 뒤 아래로 길게 뺐다가 크게 내딛으며 올려 벤다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 오른 칼을 허리에 감춰 장전하듯 당겼다가 곧게 찌르고, 이어 내리긋는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 두 칼을 가슴에 엇걸고 웅크렸다가 떠올라, 두 칼을 모아 내리꽂는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 엇건 두 칼을 풀며 눈알들을 영웅에게 보낸다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 두 칼을 늘어뜨린 채 갈라진 몸을 다시 맞추지 못한다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4569 백색 손님(사몽 RB-6): 깍듯한 박수. 왼손은 계급장을 권하듯 내밀고, 오른손이 친다. 웅크림은 깊은 절이다(이름표는 boss3d-kinds-e.js)
whiteguest:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 왼손으로 계급장을 권하듯 내밀며 오른손을 치켜들었다가 내리친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 오른손을 등 뒤 아래로 길게 뺐다가 내딛으며 손등으로 올려 친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 두 손을 활짝 벌렸다가 영웅을 사이에 두고 손뼉을 치고, 이어 오른손으로 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 깊이 절하며 웅크렸다가 떠올라, 머리 위에서 모은 두 손으로 덮친다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 두 손을 들어 손뼉을 치며 신문지를 날린다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 박수를 치고 난 두 손을 내밀고 멋쩍게 굳는다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4570 재판관(사몽 RC-3): 내려지는 판결. 왼손은 늘 피고를 가리키고, 의사봉은 높이 멈췄다가 한 번에 떨어진다(이름표는 boss3d-kinds-e.js)
judge:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 의사봉을 머리 뒤로 높이 치켜들었다가 내리친다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 의사봉을 등 뒤로 길게 끌었다가 내딛으며 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 의사봉을 가슴 앞에 곧추세워 짧게 두드리고, 이어 높이 들어 내리친다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 의사봉을 바닥에 짚고 숙고하다가 솟구쳐 판결을 내린다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 의사봉을 높이 들어 선고를 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 판결이 깨져 의사봉을 떨군 채 고개를 숙인다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4571 종이 왕(사몽 RC-6): 서명. 오른손은 붓처럼 긋고, 등 뒤의 종이 부채가 도장처럼 떨어진다(이름표는 boss3d-kinds-e.js)
paperking:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 등 뒤에서 종이 부채를 활짝 펴 세웠다가 통째로 내리덮는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 오른손을 등 뒤로 길게 뺐다가 서명을 긋듯 퍼 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 왼손을 치켜들었다가 할퀴어 누르고, 이어 부채로 내리덮는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 웅크려 바닥에 서명을 휘갈긴 뒤 부채를 펴며 떠올라 덮친다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 웅크려 바닥에 서명을 휘갈기고 일어서며 부채를 편다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 부채를 떨구고 숨을 고른다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4572 백색 사수(사몽 RE-3): 줄 맞춰. 왼손이 명령선을 하나 긋고, 긴 총을 창과 곤봉처럼 휘두른다(이름표는 boss3d-kinds-e.js)
whiteshooter:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 총을 두 손으로 머리 위에 곧추세웠다가 총열로 내리찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 왼손으로 영웅에게 줄을 긋고 총을 등 뒤로 끌었다가 쓸어 올린다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 어깨에 견착해 몸을 낮췄다가 총구로 찌르며 쏘고, 이어 머리 위에서 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 무릎을 꿇고 겨누다가 솟구쳐 총을 곤봉처럼 내리찍는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 무릎을 꿇고 겨누었다가 일어서며 총을 치켜들어 부른다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 총을 짚고 무릎을 꿇어 숨을 고른다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
},
// R4573 스토리텔러(사몽 RF-1·RG-3): 책을 읽어 주는 손. 왼손은 글줄을 짚고, 책을 이어 붙인 오른 주먹이 마침표를 찍는다(이름표는 boss3d-kinds-e.js)
storyteller:{
lead:.4/* 창 팔이 곧아 허리가 앞서면 팔꿈치가 꺾인다 */,
 /* 왼손으로 글줄을 짚으며 오른 주먹을 머리 위로 세웠다가 마침표를 찍듯 내리찍는다 */
 chop:{seg:[[['w',.52],'atk2',0,.40,'l',.14],[['w',1],'atk2',.40,.728,'q'],[['c',1],'atk2',.728,.735,'l'],[['s',.5],'atk2',.735,.8667,'i'],[['r',.12],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,4],['s',.5,-2],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['r',.5,.08],['r',1,0]],sc:[['w',0,1],['w',.6,1.01],['c',1,1.02],['s',.5,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.002],['c',1,.003],['s',.5,.005],['s',1,.015],['r',.14,0]]},
 /* 오른팔을 등 뒤로 길게 뺐다가 책장을 넘기듯 아래에서 올려 친다 */
 sweep:{seg:[[['w',.36],'sweep',0,.40,'l',.16],[['w',1],'sweep',.40,.728,'q'],[['c',1],'sweep',.728,.735,'l'],[['s',.5],'sweep',.735,.8667,'i'],[['s',1],'sweep',.8667,.94,'o'],[['r',.54],'sweep',.94,1.50,'l'],[['r',1],'sweep',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-3],['c',1,-4],['s',.5,3],['r',.2,5],['r',.6,3],['r',1,0]],head:[['w',0,0],['w',.5,-2],['c',1,-3],['s',.5,2],['r',.3,6],['r',.65,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.10],['c',1,-.11],['s',.5,.24],['s',1,.26],['r',.5,.18],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['r',.4,.98],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.005],['s',1,.01],['r',.14,0]]},
 /* 두 주먹을 가슴에 모아 책을 덮었다가 펼치며 지르고, 이어 내리찍는다 */
 twin:{seg:[[['w',.40],'atk1',0,.40,'l',.16],[['w',1],'atk1',.40,.728,'q'],[['c',1],'atk1',.728,.735,'l'],[['s',.5],'atk1',.735,.8667,'i'],[['x',.10],'atk1',.8667,1.0,'o'],[['x',.78],'atk1',1.0,1.48,'l'],[['x',.90],'atk2',.41,.735,'l',.08],[['x',1],'atk2',.735,.8667,'i'],[['r',.10],'atk2',.8667,.9667,'o'],[['r',.60],'atk2',.9667,1.50,'l'],[['r',1],'atk2',1.50,1.8333,'s']],
  lean:[['w',0,0],['c',0,-2],['c',1,-3],['s',.5,-1],['x',.2,-1],['x',.5,0],['x',.82,-1],['x',1,2],['r',.15,4],['r',.6,3],['r',1,0]],head:[['w',0,0],['c',0,3],['s',.5,-2],['x',.7,4],['x',1,-3],['r',.3,6],['r',.62,4],['r',1,0]],fwd:[['w',0,0],['w',1,-.08],['c',1,-.09],['s',.5,.08],['x',.2,.08],['x',.6,.10],['x',.82,.10],['x',1,.02],['r',.5,.02],['r',1,0]],sc:[['w',0,1],['w',.6,.985],['c',1,.97],['s',.5,.99],['x',.7,1.01],['x',1,.97],['r',.35,.97],['r',1,1]],shake:[['c',0,0],['c',.5,.0025],['c',1,.0035],['s',.5,.006],['x',.2,0],['x',.7,.0025],['x',1,.014],['r',.14,0]]},
 /* 두 주먹으로 땅을 짚고 웅크렸다가 떠올라 함께 내리찍는다 */
 crush:{seg:[[['w',.17],'crush',0,.20,'l',.12],[['w',.42],'crush',.20,.60,'l'],[['w',1],'crush',.60,1.49,'l'],[['c',1],'crush',1.49,1.50,'l'],[['s',.5],'crush',1.50,1.70,'i'],[['r',.06],'crush',1.70,1.80,'o'],[['r',.20],'crush',1.80,2.10,'l'],[['r',.62],'crush',2.10,2.70,'l'],[['r',.80],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  lean:[['w',0,0],['w',.3,2],['c',0,3],['c',1,4],['s',.5,2],['r',.28,3],['r',.7,2],['r',1,0]],head:[['w',0,0],['w',.3,-3],['c',0,-6],['c',1,-7],['s',.5,-3],['r',.2,3],['r',.38,6],['r',.5,2],['r',.62,5],['r',.78,0],['r',1,0]],up:[['w',0,0],['c',1,0],['s',.22,.14],['s',.5,0],['r',1,0]],fwd:[['w',0,0],['w',.72,-.05],['c',0,-.10],['c',1,-.11],['s',.5,-.04],['r',.6,-.03],['r',1,0]],sc:[['w',0,1],['w',.3,.985],['c',1,.955],['s',.5,.985],['r',.12,.98],['r',.6,.985],['r',1,1]],shake:[['w',.40,0],['c',0,.003],['c',1,.007],['s',.5,.006],['s',1,.015],['r',.10,0],['r',.40,0],['r',.46,.0035],['r',.52,0]]},
 /* 두 주먹으로 땅을 쿵 짚어 책장을 불러일으킨다 */
 call:{seg:[[['w',.20],'crush',0,.20,'l',.14],[['w',.55],'crush',.20,.60,'l'],[['c',1],'crush',.60,1.0,'l'],[['s',1],'crush',1.0,1.3333,'o'],[['r',.30],'crush',1.3333,1.42,'l'],[['r',.60],'crush',1.42,1.12,'s'],[['r',1],'idle',0,.27,'l',.26]],
  head:[['w',0,0],['w',.5,2],['c',1,4],['s',1,3],['r',.3,-1],['r',1,0]],shake:[['w',.4,0],['c',0,.004],['c',1,.010],['s',1,.016],['r',.3,.003],['r',.5,0]]},
 /* 주먹을 바닥에 박은 채 책들이 덜컥거리며 무너질 듯 멈춘다 */
 gap:{seg:[[['w',1],'crush',2.02,2.10,'l',.30],[['s',1],'crush',2.10,2.12,'l'],[['r',.34],'crush',2.12,2.65,'l'],[['r',.50],'crush',2.65,2.20,'s'],[['r',.80],'crush',2.20,2.70,'l'],[['r',.90],'crush',2.70,3.10,'l'],[['r',1],'crush',3.10,3.50,'s']],
  head:[['w',0,0],['w',1,2],['r',.2,4],['r',.74,3],['r',1,0]],shake:[['w',.6,0],['w',1,.012],['s',1,.008],['r',.08,0],['r',.30,0],['r',.33,.008],['r',.38,0],['r',.58,0],['r',.61,.007],['r',.66,0]]}
}};
/** 닿는 때와 전체 길이. 모르는 보스·이름이면 null */
function make(id,m,back){const D0=T[id]?.[m?.move];if(!D0?.seg)return null;const LD=T[id].lead||1;const D=back&&D0.back?{...D0,seg:D0.back}:D0;const f=(x,d,a)=>Number.isFinite(x)&&x>0?Math.max(a,Math.min(6,x)):d,W=f(m.windup,.8,.2),A=f(m.active,.14,.06),R=f(m.recovery,.8,.2),X=D.seg.some(q=>q[0][0]==='x')?GAP:0,co=Math.min(COIL,W*.3),c1=W+A*.5,R0=W+A+X;
 const at9=([k,u])=>k==='w'?(W-co)*u:k==='c'?W-co+co*u:k==='s'?W+A*u:k==='x'?c1+X*u:(X?c1+X:W+A*.5)+((R0+R)-(X?c1+X:W+A*.5))*u;
 const S=D.seg.map(q=>({end:at9(q[0]),c:q[1],a:q[2],b:q[3],e:EZ[q[4]],x:q[5]||.1})),K={};for(const k of ['lean','chest','head','fwd','up','sc','shake','arm','aim'])K[k]=(D[k]||[]).map(q=>[at9(q),q[2]]);
 const tab=(L,t,d)=>{if(!L.length)return d;if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<L[i][0])return L[i-1][1]+(L[i][1]-L[i-1][1])*ss((t-L[i-1][0])/Math.max(1e-6,L[i][0]-L[i-1][0]));return L[L.length-1][1];};
 const C=X?[c1,c1+X]:[c1],T0=t=>{let i=0;while(i<S.length-1&&t>=S[i].end)i++;const s=S[i],a=i?S[i-1].end:0;return [s.c,s.a+(s.b-s.a)*s.e(cl((t-a)/Math.max(1e-6,s.end-a)))];};
 /* R4167 힘이 이어지는 차례: 실제로 힘껏 치는 사람(장작 패기·야구 투구와 타격·주먹)은 손이 가장 빠르기 .10초 전에 엉덩이가, .08초 전에 가슴이 가장 빨리 돈다. 닿는 자세와 때는 그대로 두고, 엉덩이와 가슴만 먼저 닿는 자세로 돌려 놓는다 */
 const ahead=(t,a,b)=>{for(const c of C){if(t<=c-a||t>=c)continue;const [k,z]=T0(t),[k0,p]=T0(c-a),[k1,q]=T0(c-1e-4);if(k!==k1||k0!==k1||q<=p)return null;return Math.max(z,p+(q-p)*ss((t-c+a)/(a-b)));}return null;};
 return {dur:R0+R,contacts:C,recover:R0,/* 닿기 .12초 전부터 .05초 뒤까지: 맞은 반동을 풀어 닿는 자세를 지킨다 */hot:t=>C.some(c=>t>c-.16&&t<c+.05),at(t){let i=0;while(i<S.length-1&&t>=S[i].end)i++;const s=S[i],t0=i?S[i-1].end:0,u=s.e(cl((t-t0)/Math.max(1e-6,s.end-t0))),o={all:1,b:s.x,i:s.c,c:s.c,t:s.a+(s.b-s.a)*u};for(const k in K)o[k]=tab(K[k],t,k==='sc'?1:0);if(D.off)o.off=D.off;o.lh=ahead(t,.125*LD,.02*LD);o.lc=ahead(t,.1*LD,0);o.ls=t<W?.025:.025+.97*cl((t-W)/.05);/* 당겨 멈춘 동안 손이 끌려가도 되는 몫(팔 길이의 .025). 휘두르기 시작하면 푼다 */return o;}};}
/** 자세 무너짐: 튕겨 젖혀짐 → 비틀 → 무릎이 꺾여 버팀 → 다시 섬. H 초 안에 모두. KN = 무릎 꿇는 동작에서 [꿇기 시작, 꿇은 자세, 일어서기 시작, 선 자세]의 때 */
const KN={violetangel:[.20,.98,2.90,3.98],swamplord:[.505,.75,3.05,3.98],bloodhunter:[.25,.75,3.05,3.98],fallencomrade:[.25,.80,3.25,3.98],messenger:[.25,.80,3.25,3.98],balrog:[.12,.72,2.80,3.68],stabilizer:[.25,.90,3.30,4.75],deepsurgeon:[.25,.90,3.05,4.0],syringewraith:[.20,.80,3.05,3.95],ruincore:[.25,.70,3.1,4.2],smilingmask:[.33,.80,3.30,3.47,1],lucifer:[.30,.85,3.10,3.60],gate72:[.25,.86,3.5,4.4],slothShell:[.30,.90,3.3,4.7],slothMan:[.25,.95,3.0,4.4],crackedEcho:[.25,.90,3.5,4.65],leviathan:[.25,.90,3.3,4.6],kitchenOverseer:[.25,1.18,3.7,4.75],beelzebub:[.25,.92,3.5,4.75],stageDirector:[.25,.90,3.5,4.6],seoyun:[.25,1.08,3.5,4.6],ledgerWatcher:[.25,1.0,3.3,4.23],mammonAdult:[.25,1.0,3.3,4.65],thornWarden:[.3,1.0,4.15,4.9],mammonBoy:[.3,.9,4.15,4.8],flameKnight:[.25,.94,3.61,4.4],wrathEar:[.25,.84,3.6,4.6],corpseBodyguard:[.25,.94,3.66,4.35],hotelChairman:[.25,.84,3.6,4.6],computeCore:[.25,.84,3.6,4.6],cyborgChairman:[.25,.84,3.6,4.85],warmanager:[.25,.84,3.6,4.6],mercy:[.25,.84,3.6,4.6],memcensor:[.25,.84,3.6,4.6],reversal:[.25,.84,3.6,4.6],core:[.25,.84,3.6,4.6],gateframe:[.25,.84,3.6,4.6],controller:[.25,.84,3.6,4.6],goblinchief:[.25,.84,3.6,4.6],puppetmist:[.25,.84,3.6,4.6],bulmyeongwi:[.25,.84,3.6,4.6],firstcmd:[.92,1.12,3.8,5.0],restharvest:[.25,.84,3.6,4.6],gate01:[.25,.84,3.6,4.6],gate02:[.25,.84,3.6,4.6],gate04:[.25,.84,3.6,4.6],gravekeeper:[.25,.84,3.6,4.6],gate05:[.25,.84,3.6,4.6],gate06:[.25,.84,3.6,4.6],arbelia:[.25,.84,3.6,4.6],sirenmor:[.25,.84,3.6,4.6],signaldevourer:[.25,.84,3.4,5.0],corecarrier:[.25,.84,3.6,4.6],phantomreplica:[.25,.84,3.6,4.6],nightmareking:[.25,.84,3.6,4.6],wrongwaywitness:[.25,.84,3.6,4.6],nightAuditor:[.25,.84,3.6,4.6],sealedCore:[.25,.84,3.6,4.6],rooftopcustodian:[.25,.84,3.6,4.6],blueexecutor:[.25,.84,3.6,4.6],execcore:[.25,.84,3.6,4.6],bioman:[.25,.84,3.6,4.6],netchoir:[.25,.84,3.6,4.6],chipfirewall:[.25,.84,3.6,4.6],incubseat:[.25,.84,3.6,4.6],hierarch:[.25,.84,3.6,4.6],rian:[.25,.84,3.6,4.6],baekion:[.25,.84,3.6,4.6],kangjaeheon:[.25,.84,3.6,4.6],cultseal:[.45,1.14,3.62,4.5],rivalsuper:[.45,.90,3.6,4.5],whiteguest:[.45,.90,3.6,4.5],judge:[.45,.90,3.6,4.5],paperking:[.45,.90,3.6,4.5],whiteshooter:[.45,.90,3.6,4.5],storyteller:[.45,.90,3.6,4.5]};
/* R4531(사용자 2027-01-01 "보스들모션들만 더 자연스러워지면"): 치던 몸이 한 장면 만에 똑바로 섰다가 꿇지 않는다. from = {c:치던 동작, t:그때, b:되튀어 갈 때, k:꿇는 동작에서 그 자세와 가장 가까운 때} 가 오면 치던 자세 그대로 되튀고, 선 자세를 거치지 않고 바로 무너진다 */
const tz=(x,r=.24)=>{x=cl(x);const v=1/(1-r);return x<r?v*x*x/(2*r):x>1-r?1-v*(1-x)*(1-x)/(2*r):v*(x-r/2);};/* 천천히 떼고 고르게 가다 천천히 멎는다 */
function stagger(H,id,from,way,rise){const [k0,k1,k2,k3,flat]=KN[id]||[.10,.78,2.05,2.70];const a=from?.18:.15,b=Math.min(a+Math.max(.38,Math.min(.72,(way?.len?.(from?Math.min(k1-.12,Math.max(k0,from.k)):k0,k1)||.6)*.55)),H*.54)/* 많이 무너지는 몸은 그만큼 오래 떨어진다 */,RISE=rise||Math.min(.74,Math.max(.44,H*.48)),up=Math.max(b+.01,H-RISE),k9=from?Math.max(k0,Math.min(k1-.12,from.k)):k0,go=way||((a,b,u)=>a+(b-a)*u),hold=Math.max(.05,up-b),run=Math.min(1,(k2-k1)/hold);return {dur:H,hit:null,marks:{down:b,up},at(t){const back=t<a?1-Math.pow(1-t/a,1.8):1-ss((t-a)/(b-a)),dn=ss((t-a)/(b-a))*(1-ss((t-up)/(H-up))),w=Math.max(0,t-b),in9=ss(w/.22),br=Math.sin(w*6.2)*in9,br2=Math.sin(w*6.2-.7)*in9;
 const q=t<a?(from?{c:from.c,t:from.t+(from.b-from.t)*(1-Math.pow(1-t/a,1.8))}:{c:'hit',t:.02+.14*ss(t/a)}):t<b?{c:'kneel',t:go(k9,k1,tz((t-a)/(b-a),.15))}:t<up?{c:'kneel',t:k1+w*run}:flat?{c:'idle',t:0,b:Math.min(.5,H-up)}/* 일어서며 딴 몸짓을 하는 보스는 선 자세로 바로 녹아 선다 */:{c:'kneel',i:'up',b:.22,t:go(Math.max(k1+hold*run,k2),k3,tz((t-up)/(H-up)))};
 return {all:1,pic:1,i:q.i||q.c,c:q.c,t:Math.min(k3,Math.max(0,q.t)),b:q.b||(t<a?(from?.03:.06):from?.34:.14),lean:(from?-14:-14)*back+(3+3.4*br)*dn,chest:(from?-14:-12)*back+(4+6*br)*dn,head:(from?-12:-18)*back+(9+5.6*br2)*dn,sc:1-(.02+.014*br)*dn/* 들이쉬면 펴지며 커지고 내쉬면 숙으며 준다 */,up:0,shake:.03*Math.exp(-14*t)+(t>b?.012*Math.exp(-16*(t-b)):0),flash:.5*Math.exp(-16*t)};}};}
root.BOSS_MOVES_R4165={make,stagger:(H,id,from,way,rise)=>({...stagger(H,id,from,way,rise),from:from||null}),kn:id=>KN[id]||[.10,.78,2.05,2.70],has:id=>!!T[id]};
})(typeof window!=='undefined'?window:globalThis);

/* R1590 보스 곁그림 — ① 칼이 지나간 자리의 깃 붓자국(원화의 깃털 붓질을 칼 길 위에 눕힌 것) ② 휘두르거나 맞을 때 떨어지는 깃. 그림은 모두 모델과 같은 원화 조각을 쓴다. */
(function(root){
'use strict';
const VS=`attribute float aA;attribute vec3 aT;varying vec2 vU;varying float vA;varying vec3 vT;void main(){vU=uv;vA=aA;vT=aT;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS=`varying vec2 vU;varying float vA;varying vec3 vT;uniform sampler2D map;uniform float uBoost;uniform vec3 uDye;uniform float uCap;   // uCap: 몸 테두리 먹선이 붙지 않는 가장 진한 값(카드 셰이더 E 의 .56 이하)
void main(){vec4 t=texture2D(map,vU);float a=smoothstep(.12,.62,t.a)*vA*uCap;if(a<.004)discard;gl_FragColor=vec4(t.rgb*vT*uBoost*uDye,a);
#ifdef ENC9
gl_FragColor.rgb=mix(gl_FragColor.rgb*12.92,1.055*pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.41666))-.055,step(.0031308,gl_FragColor.rgb));
#endif
#include <colorspace_fragment>
gl_FragColor.rgb*=gl_FragColor.a;}`;
function mat(T,map,enc,boost,cap){const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{map:{value:map},uBoost:{value:boost},uDye:{value:new T.Vector3(1,1,1)},uCap:{value:cap}},transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,toneMapped:false});if(enc)m.defines={ENC9:1};return m;}
function geo(T,n,idx){const g=new T.BufferGeometry(),d=T.DynamicDrawUsage;for(const [k,s] of [['position',3],['uv',2],['aA',1],['aT',3]]){const a=new T.BufferAttribute(new Float32Array(n*s),s);a.setUsage(d);g.setAttribute(k,a);}g.setIndex(idx);return g;}
/** ① 붓자국: 지난 0.1초 동안 칼이 지나간 길을 동작에서 직접 다시 계산한다(화면이 끊겨도 호가 매끈) */
function smear(T,A,X,map,o){const B=X.blade;if(!B||!A.bones[B.b])return null;const N=16,ST=B.strands,W=B.window||.10;
 const chain=[];for(let b=A.bones[B.b];b&&b!==A.scene;b=b.parent)if(A.rest[b.name])chain.unshift(b.name);
 const idx=[];ST.forEach((_,s)=>{for(let i=0;i<N;i++){const a=s*(N+1)*2+i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}});
 const g=geo(T,ST.length*(N+1)*2,idx),m=new T.Mesh(g,mat(T,map,o.enc,1,B.cap||.52));m.frustumCulled=false;m.renderOrder=5;m.visible=false;A.scene.add(m);
 const uv=g.attributes.uv.array;ST.forEach((s,k)=>{const [u0,v0,u1,v1]=s.uv;for(let i=0;i<=N;i++){const a=(k*(N+1)*2+i*2)*2,v=v0+(v1-v0)*(i/N);uv[a]=u0;uv[a+1]=v;uv[a+2]=u1;uv[a+3]=v;}});
 const tr={};for(const n in A.clips){const c=A.clips[n],t=tr[n]={};for(const k of c.tr)if(!k.c&&chain.includes(k.n)/* R4169: 채워 넣은 쉬는 자리는 두 칸뿐이라 장면 번호로 읽으면 NaN 이 된다. 빼 두면 아래에서 A.rest 를 쓴다 */)(t[k.n]||(t[k.n]={}))[k.q?'q':'p']=k.v;}
 const Q=new T.Quaternion(),Qa=new T.Quaternion(),Qb=new T.Quaternion(),P=new T.Vector3(),p=new T.Vector3(),p2=new T.Vector3(),pts=Array.from({length:N+1},()=>[new T.Vector3(),new T.Vector3()]);
 const AX=new T.Vector3(0,0,1),hist=[];let clip=null,base=null,stay=0;const nz9=(k,i)=>.5+.5*Math.sin(i*1.9+k*2.3)*Math.cos(i*.73+k*1.7);
 const CH=chain.find(n=>/chest/i.test(n)),PV=new T.Vector3();
 /** 그림이 바뀌는 칸 i 에서 뼈가 새 자세로 넘어가는 시각: 몸(sample)과 같은 잣대(R4424. 자국만 칸의 1/4 로 따로 세어 한두 장면 먼저 가 있었다) */const cutT=(c,i)=>c.m.at9?c.m.at9[c.m.cut.indexOf(i)]-1e-6:(i+.25)/c.fps;
 function at1(c,t,out,U){const f=Math.max(0,Math.min(1,t/c.dur))*(c.fps*c.dur),i=Math.min(Math.floor(f),Math.round(c.fps*c.dur)-1),u=U!=null?U:c.m.cut&&c.m.cut.includes(i)?+(t>=cutT(c,i)):f-i/* 그림이 바뀌는 칸에서는 뼈가 뒤섞이므로 사이를 메우지 않는다 */,R=tr[c.name];P.set(0,0,0);Q.identity();for(const n of chain){const k=R[n]||{},r=A.rest[n];if(k.p){const a=i*3;p.set(k.p[a]+(k.p[a+3]-k.p[a])*u,k.p[a+1]+(k.p[a+4]-k.p[a+1])*u,k.p[a+2]+(k.p[a+5]-k.p[a+2])*u);}else p.copy(r.p);P.add(p.applyQuaternion(Q));if(n===CH)PV.copy(P);if(k.q){const a=i*4;Qa.fromArray(k.q,a);Qb.fromArray(k.q,a+4);Qa.slerp(Qb,u);}else Qa.copy(r.q);Q.multiply(Qa);}
  let d=0;if(B.v)for(const v of c.m.vis||[])if(v[0]<=t+1e-6)d=B.v[v[2]]||0;/* 그림마다 칼이 그려진 기울기가 다르다(R4170): 그 차이(라디안)만큼 칼날을 돌려 읽는다 */out[0].fromArray(B.p).applyAxisAngle(AX,d).applyQuaternion(Q).add(P);out[1].fromArray(B.q).applyAxisAngle(AX,d).applyQuaternion(Q).add(P);}
 /* R4172: 그림이 바뀌는 칸은 앞뒤 칼날을 부채꼴로 돌려 잇는다. 곧게 이으면 자국이 다각형으로 꺾인다. 지금 막 지나는 칸은 그림이 바뀐 만큼만 */
 const E9=[0,1,2].map(()=>new T.Vector3()),G9=[0,1,2].map(()=>new T.Vector3()),n9=new T.Vector3(),m9=new T.Vector3(),I9=new T.Quaternion(),J9=new T.Quaternion();
 /** a 에서 b 로: 길이는 고르게, 방향은 돌려서 u 만큼 간 화살 */
 function turn(a,b,u,out){const x=a.length(),y=b.length();if(x<1e-4||y<1e-4)return out.copy(a).lerp(b,u);J9.setFromUnitVectors(n9.copy(a).divideScalar(x),m9.copy(b).divideScalar(y)).slerp(I9,1-u);return out.copy(n9).applyQuaternion(J9).multiplyScalar(x+(y-x)*u);}
 function at(c,t,out){const F=c.fps,f=t*F,i=Math.floor(f);if(!c.m.cut||!c.m.cut.includes(i)||t>=c.dur)return at1(c,t,out);const h=A.t*F-i,u=h>=1?f-i:A.t>=cutT(c,i)?Math.min(1,(f-i)/Math.max(h,1e-3)):0;
  for(const [e,k] of [[E9,i],[G9,i+1]]){at1(c,k/F+1e-5,e,0);e[2].copy(CH?PV:e[0]);e[1].sub(e[0]);e[0].sub(e[2]);}
  const w=n9.copy(E9[0]).cross(G9[0]).dot(m9.copy(E9[1]).cross(G9[1]))>0;/* 손이 칼날과 거꾸로 돌면 손은 곧게 간다 */(w?turn(E9[0],G9[0],u,out[0]):out[0].copy(E9[0]).lerp(G9[0],u)).add(out[1].copy(E9[2]).lerp(G9[2],u));turn(E9[1],G9[1],u,out[1]).add(out[0]);}
 /* 조각 인형(X.puppet)은 보는 쪽에 맞춰 몸과 팔을 더 돌린다: 지금 손이 실제로 있는 자리와 동작 속 자리의 차이를 재서 지난 길에도 똑같이 준다 */
 const fixM=new T.Matrix4(),tm=new T.Matrix4(),one=new T.Vector3(1,1,1),hand=chain[chain.length-(X.puppet?2:1)];/* 카드 인형은 칼 뼈 자체에 맞춘다: 칼에도 흔들림이 얹힌다 */
 function fix(c,t){const n=X.puppet?chain.pop():null;at1(c,t,pts[0]);if(n)chain.push(n);fixM.compose(P,Q,one).invert();tm.copy(A.scene.matrixWorld).invert().multiply(A.bones[hand].matrixWorld);fixM.premultiply(tm);for(const q of pts)for(const e of q)e.applyMatrix4(fixM);}
 return {mesh:m,update(dt,on){const c=A.cur;if(c!==clip){clip=c;hist.length=0;}
  if(dt>0){for(const h of hist)h[0]+=dt;while(hist.length>1&&hist[1][0]>W)hist.shift();}
  if(!hist.length||dt>0)hist.push([0,A.t]);if(!on||!c||hist.length<2){m.visible=false;return;}
  /* 친 뒤에는 지나간 불길이 그 자리에 남아, 불 혀로 끊어지며 조금 떠오르다 사라진다 */
  const past=B.stay&&c.m.hit&&(c.base||c.name)!=='cast'?A.t-c.m.hit-(B.from&&B.from[c.base||c.name]||.03):-1;if(past>0){if(past>=B.stay||!base){m.visible=false;return;}const h=past/B.stay,ps=g.attributes.position.array,al9=g.attributes.aA.array;stay+=dt;ST.forEach((s,k)=>{for(let i=0;i<=N;i++){const a=k*(N+1)*2+i*2,n=nz9(k,i),u=Math.max(0,Math.min(1,(n+.42-h*(1.42+1.3*(1-i/N)))/.42)),e=u*u*(3-2*u);for(let q=0;q<2;q++){al9[a+q]=base.a[a+q]*e;const z=(a+q)*3,mid=(base.p[a*3+1]+base.p[a*3+4])/2;ps[z+1]=base.p[z+1]+(mid-base.p[z+1])*h*.35+h*(.05+.13*n);}}});m.visible=true;g.attributes.position.needsUpdate=g.attributes.aA.needsUpdate=true;return;}base=null;stay=0;
  const span=Math.min(W,hist[0][0],B.since&&c.m.snap?Math.max(.001,A.t-c.m.snap+.02):9/* R4420: since:1 이면 치기 시작한 뒤의 길만 그린다. 바닥에서 솟구쳤다 떨어지는 공격에서 솟구친 길까지 남아 자국이 두 줄로 서던 것 */);let j=hist.length-1,len=0;
  for(let i=0;i<=N;i++){const age=span*i/N;while(j>0&&hist[j][0]<age)j--;const a=hist[j],b=hist[Math.min(hist.length-1,j+1)],k=a[0]>b[0]?(age-b[0])/(a[0]-b[0]):0;at(c,b[1]+(a[1]-b[1])*Math.max(0,Math.min(1,k)),pts[i]);if(i)len+=p.copy(pts[i][1]).sub(pts[i-1][1]).length();}
  /* R4424: 동작의 칸과 칸 사이가 꺾여 자국이 서너 도막의 다각형으로 보였다. 양 끝은 두고 사이를 이웃과 고르게 섞어 둥근 호로 만든다 */for(let r=0;r<4;r++)for(let e=0;e<2;e++){p.copy(pts[0][e]);for(let i=1;i<N;i++){p2.copy(pts[i][e]);pts[i][e].multiplyScalar(2).add(p).add(pts[i+1][e]).multiplyScalar(.25);p.copy(p2);}}
  {/* R4424: 카드 인형도 상대 쪽으로 몸을 기울이고 팔을 비틀므로 동작 속 자리와 칼이 .2~.8 어긋났다 */const keep=pts[0].map(e=>e.clone());fix(c,A.t);pts[0].forEach((e,i)=>e.copy(keep[i]).applyMatrix4(fixM));}
  /* R4176: 빈손으로 던지는 시전에는 다른 손의 칼에 자국을 세우지 않는다(칼로 친 것처럼 읽힌다) */if((c.base||c.name)==='cast'){const G9=A.gripOf?.(c)||[];if(G9.length&&!G9.some(g=>chain.includes(g.b))){m.visible=false;return;}}
  const sp=len/Math.max(.016,span),al=Math.max(0,Math.min(1,(sp-7)/9));if(al<=.01){m.visible=false;return;}m.visible=true;
  const pos=g.attributes.position.array,aa=g.attributes.aA.array,at3=g.attributes.aT.array;
  const m9=c.m,gt=B.only&&A.extra?.all&&A.hot9===false&&!(A.t>=m9.hit)?0/* 예고로 빌려 온 동작(R4175): 치켜드는 칼에 자국이 서면 벌써 친 것처럼 보인다 */:B.only&&m9.hit?Math.max(0,Math.min(1,(A.t-m9.snap+.02)/.05,(m9.hit+.26-A.t)/.12)):1,so=(B.soft&&B.soft[c.base||c.name]||1)*gt;/* 몸 앞을 지나는 동작은 옅게 */ST.forEach((s,k)=>{for(let i=0;i<=N;i++){const u=i/N*s.len,fi=Math.min(N,u*N),q=Math.min(N-1,Math.floor(fi)),w=fi-q,a=k*(N+1)*2+i*2;const tp=s.w?Math.pow(i/N,s.tp||.75):0;for(let e=0;e<2;e++){const v=s.w?s.v[e]+(s.w[e]-s.v[e])*tp:s.v[e];/* w: 꼬리로 갈수록 이 폭으로 좁아져 초승달이 된다 */p.copy(pts[q][0]).lerp(pts[q][1],v);p2.copy(pts[q+1][0]).lerp(pts[q+1][1],v);p.lerp(p2,w);const z=(a+e)*3;pos[z]=p.x;pos[z+1]=p.y;pos[z+2]=p.z;const h=i/N;aa[a+e]=al*so*(s.a||.9)*(1-Math.pow(h,2.2))*Math.min(1,.35+h*6);const l=Math.pow(h,.7);for(let d=0;d<3;d++)at3[z+d]=B.head[d]+(B.tail[d]-B.head[d])*l;}}});
  if(B.stay)base={p:pos.slice(),a:aa.slice()};for(const n of ['position','aA','aT'])g.attributes[n].needsUpdate=true;}};}
/** ② 떨어지는 깃: 세계 자리에서 흩날리다 바닥에 눕고 사라진다 */
function feathers(T,A,X,map,o){const F=X.feathers;if(!F||!F.length)return null;const M=o.max||28,S=3,idx=[];for(let i=0;i<M;i++)for(let s=0;s<S;s++){const a=i*(S+1)*2+s*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
 const g=geo(T,M*(S+1)*2,idx),m=new T.Mesh(g,mat(T,map,o.enc,1,.56));m.frustumCulled=false;m.renderOrder=4;m.visible=false;const L=[],v=()=>new T.Vector3(),d=v(),x=v(),n=v(),t=v(),key=v();key.set(-.35,.85,.4).normalize();let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 return {mesh:m,list:L,
  /** n 장을 뼈 자리에서 떨군다. dir: 세계 방향으로 더 밀기. only: X.feathers 가운데 이 번호들만(깃과 나뭇잎을 가려 쓴다) */
  shed(k,names,dir,pow=1,sc=1,only=null){for(let i=0;i<k;i++){if(L.length>=M)L.shift();const b=A.bones[names[Math.floor(rnd()*names.length)]];if(!b)continue;b.getWorldPosition(t);const f=only?F[only[Math.floor(rnd()*only.length)]]:F[Math.floor(rnd()*F.length)],s=(.88+.24*rnd())*sc*(f[5]||1);L.push({f,p:v().copy(t).add(d.set((rnd()-.5)*.5,(rnd()-.4)*.4,(rnd()-.5)*.5).multiplyScalar(sc)),v:v().set((dir?dir.x:0)*pow*2.2+(rnd()-.5)*1.8,.6+rnd()*1.4*pow,(dir?dir.z:0)*pow*2.2+(rnd()-.5)*1.8).multiplyScalar(sc),a:rnd()*6.28,w:(rnd()-.5)*5,ph:rnd()*6.28,tl:rnd()*1.2-.6,h:.52*s,t:0,life:1.7+rnd()*.9,land:0});}},
  update(dt,floor){if(!L.length){m.visible=false;return;}const pos=g.attributes.position.array,uv=g.attributes.uv.array,aa=g.attributes.aA.array,at3=g.attributes.aT.array;aa.fill(0);
   for(let i=L.length-1;i>=0;i--){const q=L[i];q.t+=dt;if(q.t>q.life){L.splice(i,1);continue;}if(!q.land){const sw=Math.sin(q.t*5.2+q.ph),k=Math.exp(-dt*2.6);q.v.x=q.v.x*k+(-.35+sw*.9*Math.cos(q.a))*dt*2.2;q.v.z=q.v.z*k+(.1+sw*.9*Math.sin(q.a))*dt*2.2;q.v.y=q.v.y*Math.exp(-dt*3.2)-dt*(2.7-1.2*Math.abs(sw));q.a+=q.w*dt*(.4+.6*Math.abs(sw));q.tl=.75*sw;q.p.addScaledVector(q.v,dt);if(q.p.y<=floor+.015){q.p.y=floor+.015;q.land=1;q.life=Math.min(q.life,q.t+.7);}}else q.tl*=Math.exp(-dt*9);}
   L.forEach((q,i)=>{const fl=q.land?1:0;d.set(Math.cos(q.a),fl?0:Math.sin(q.tl)*.9,Math.sin(q.a)).normalize();n.set(-d.y*d.x,1,-d.y*d.z).normalize();const r=fl?0:Math.cos(q.t*4.1+q.ph)*.8;x.crossVectors(d,n).normalize();x.multiplyScalar(Math.cos(r)).addScaledVector(n,Math.sin(r));n.crossVectors(x,d).normalize();const [u0,v0,u1,v1,asp]=q.f,w=q.h*asp*.5,al=Math.min(1,q.t*14)*Math.min(1,(q.life-q.t)/.45),li=.62+.75*Math.abs(n.dot(key));
    for(let s=0;s<=S;s++){const c=s/S-.5,b=-(c*c)*q.h*.35;for(let e=0;e<2;e++){const a=i*(S+1)*2+s*2+e,z=a*3,y=e?w:-w;pos[z]=q.p.x+d.x*c*q.h+x.x*y+n.x*b;pos[z+1]=q.p.y+d.y*c*q.h+x.y*y+n.y*b;pos[z+2]=q.p.z+d.z*c*q.h+x.z*y+n.z*b;uv[a*2]=e?u1:u0;uv[a*2+1]=v0+(v1-v0)*s/S;aa[a]=al;at3[z]=at3[z+1]=at3[z+2]=li;}}});
   m.visible=L.length>0;for(const k of ['position','uv','aA','aT'])g.attributes[k].needsUpdate=true;}};}
/** ③ 깃 떨구는 때: 모델 파일의 X.shed = {동작:[[시각,장수,[뼈],앞쪽 방향(1 앞 · -1 뒤 · 0 없음),세기,[쓸 조각 번호]]]} */
function cues(T,A,X,fe){const C=X.shed||{},D=new T.Vector3();let c=null,pt=-1,done=0;return (yaw,sc)=>{const n=A.cur&&A.cur.name;if(!n||!fe)return;if(A.cur!==c||A.t<pt-.05){c=A.cur;done=0;}pt=A.t;(C[n]||C[A.cur.base]||[]).forEach(([t,k,b,dir,pow,only],i)=>{if(done>>i&1||A.t<t||A.t>t+.3)return;done|=1<<i;fe.shed(k,b,dir?D.set(Math.sin(yaw),0,Math.cos(yaw)).multiplyScalar(dir):null,pow,sc,only);});};}
/** 발밑 그늘: 바닥에 닿은 발 아래에만 작고 옅게(사용자 결정: 큰 타원 금지). 발이 뜨면 옅어지고, 쓰러지면 몸 아래로 번진다 */
function ground(T,A,X){const B=n=>A.bones[n]||A.bones[X.names?.[n]]/* 뼈 이름이 다른 뼈대는 파일이 짝을 준다 */,Z9=X.foot,S=[['footL','toeL',.24,.21,.54],['footR','toeR',.24,.21,.54],['hips',null,.42,.28,.28],['chest',null,.42,.28,.28]].filter(s=>B(s[0]));if(X.hover)S.unshift(['hips','*',X.hover.r,X.hover.r*.42,X.hover.a]);const n=S.length;if(!n)return null;const idx=[];for(let i=0;i<n;i++){const a=i*4;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
 const g=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array(n*12),3),K=new T.BufferAttribute(new Float32Array(n*4),1),U=new Float32Array(n*8);P.setUsage(T.DynamicDrawUsage);K.setUsage(T.DynamicDrawUsage);for(let i=0;i<n;i++)U.set([-1,-1,1,-1,-1,1,1,1],i*8);g.setAttribute('position',P);g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('aA',K);g.setIndex(idx);
 const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:'attribute float aA;varying vec2 vU;varying float vA;void main(){vU=uv;vA=aA;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vU;varying float vA;void main(){float k=max(0.,1.-dot(vU,vU)),a=vA*k*sqrt(k);if(a<.004)discard;gl_FragColor=vec4(vec3(.030,.022,.030)*a,a);}',transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,toneMapped:false}));m.frustumCulled=false;m.renderOrder=1;m.visible=false;
 const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),rest=S.map(s=>null);let lie=0;
 return {mesh:m,update(dt,floor,sc,yaw){const p=P.array,k=K.array,dead=A.cur&&(A.cur.base||A.cur.name)==='death';lie+=((dead?1:0)-lie)*(1-Math.exp(-dt*3));m.visible=true;
  S.forEach((s,i)=>{a.setFromMatrixPosition(B(s[0]).matrixWorld);let h,al=s[4],L=s[2]*sc,W=s[3]*sc;
   if(s[1]&&B(s[1])){b.setFromMatrixPosition(B(s[1]).matrixWorld);h=(Math.min(a.y-.06*sc,b.y)-floor)/sc;d.set(b.x-a.x,0,b.z-a.z);const l=d.length();if(l>.02*sc)d.divideScalar(l);else d.set(Math.sin(yaw),0,Math.cos(yaw));a.lerp(b,.55);L+=l*.5;al*=1-Math.max(0,Math.min(1,(h-.03)/.20));}
   else if(Z9&&s[0].startsWith('foot')){/* 발가락 뼈가 없는 뼈대(조각 인형): 발목에서 본 앞꿈치 자리를 파일이 준다 */b.fromArray(Z9.p).applyMatrix4(B(s[0]).matrixWorld);h=(Math.min(a.y-Z9.y*sc,b.y)-floor)/sc;d.set(b.x-a.x,0,b.z-a.z);const l=d.length();if(l>.02*sc)d.divideScalar(l);else d.set(Math.sin(yaw),0,Math.cos(yaw));a.lerp(b,.5);L=(Z9.l+l*.4)*sc;W=Z9.w*sc;al*=1-Math.max(0,Math.min(1,(h-.03)/.22));}
   else if(s[1]==='*'){d.set(Math.sin(yaw),0,Math.cos(yaw));h=(a.y-floor)/sc;al*=1-.45*Math.max(0,Math.min(1,(h-X.hover.y)/.5));L*=1+.10*(X.hover.y-h);W*=1+.10*(X.hover.y-h);}
   else{d.set(Math.sin(yaw),0,Math.cos(yaw));h=(a.y-floor)/sc;al*=lie*(1-Math.max(0,Math.min(1,(h-.12)/.55)));}
   const y=floor+.008*sc,o=i*12;for(let e=0;e<4;e++){const u=e&1?1:-1,v=e&2?1:-1;p[o+e*3]=a.x+d.x*L*v+d.z*W*u;p[o+e*3+1]=y;p[o+e*3+2]=a.z+d.z*L*v-d.x*W*u;k[i*4+e]=al;}});P.needsUpdate=true;K.needsUpdate=true;}};}
root.BOSS_FX_R1590={smear,feathers,cues,ground};
})(typeof window!=='undefined'?window:globalThis);

/* R1590 보스의 불 — 그림은 모두 원화에서 뜬 낱장이고, 움직임은 셰이더가 물감 무늬를 위로 흘려 만든다.
   ① 몸의 불꽃: 보는 쪽마다 그 쪽 원화의 바로 그 자리에. 몸이 움직이면 불길 끝이 한 박자 늦게 따라온다
   ② 칼의 혀: 평소엔 셋만, 힘을 모으면 칼 전체가 탄다
   ③ 땅을 칠 때 솟는 불과 갈라진 바닥 ④ 불티 ⑤ 쓰러진 뒤 재 더미와 연기 */
(function(root){
'use strict';
const VS=`attribute vec2 aL;attribute vec4 aR;attribute vec4 aK;attribute vec2 aE;varying vec2 vL;varying vec4 vR;varying vec4 vK;varying vec2 vE;void main(){vL=aL;vR=aR;vK=aK;vE=aE;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// aK: 위상 · 진하기 · 일렁임 · 종류(0 불, 1 그림 그대로, 2 연기)   aE: 삭아 없어진 정도 · 밝기
const FS=`varying vec2 vL;varying vec4 vR;varying vec4 vK;varying vec2 vE;uniform sampler2D map;uniform float uT;
float h9(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float v9(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h9(i),h9(i+vec2(1.,0.)),f.x),mix(h9(i+vec2(0.,1.)),h9(i+vec2(1.,1.)),f.x),f.y);}
vec4 tx(vec2 q){q=clamp(q,vec2(.006),vec2(.994));vec4 c=texture2D(map,mix(vR.xy,vR.zw,q));c.rgb*=c.a;return c;}
void main(){vec4 t;float al,y=vL.y,g=uT+vK.x;
if(vK.w<.5){float k=vK.z*smoothstep(.03,.70,y);   // 뿌리는 붙박이, 끝으로 갈수록 크게 흔들린다
 float n1=v9(vec2(vL.x*2.3+vK.x*3.1,y*2.3-g*2.5))-.5,n2=v9(vec2(vL.x*5.3-vK.x,y*5.2-g*4.3))-.5;vec2 w=vec2(n1*.34+n2*.13,(n2*.5-abs(n1)*.5)*.18)*k;
 float a=fract(g*1.25),b=fract(a+.5),m=smoothstep(.28,.72,abs(1.-2.*a));t=mix(tx(vL+w-vec2(0.,(a-.5)*.24*k)),tx(vL+w-vec2(0.,(b-.5)*.24*k)),m);   // 두 장을 번갈아 밀어 올려 끊김 없이 타오른다
 float e=v9(vec2(vL.x*4.1+vK.x*5.,y*2.9-g*3.3));al=smoothstep(.0,.13,min(vL.x,1.-vL.x)+(e-.62)*.20)*smoothstep(.16,.66,t.a)*(1.-smoothstep(.62,.98,y*(.52+e*.86))*k*.9);}
else if(vK.w<1.5){t=tx(vL);al=t.a;}
else{float n1=v9(vec2(vL.x*2.+vK.x,y*2.2-g*.55))-.5,n2=v9(vec2(vL.x*3.7-vK.x,y*3.6-g*.8))-.5;t=tx(vL+vec2(n1*.30+n2*.12,n2*.08)*smoothstep(0.,.5,y));al=t.a*smoothstep(0.,.16,y)*(1.-smoothstep(.55,1.,y));}
if(vE.x>0.){float q=v9(vL*vec2(7.,5.)+vK.x*3.)*.6+v9(vL*vec2(17.,13.)-vK.x)*.4;al*=smoothstep(vE.x*1.16-.12,vE.x*1.16+.05,q);}
al*=vK.y;if(al<.004)discard;gl_FragColor=vec4(t.rgb/max(t.a,.02)*vE.y,1.)*al;
#ifdef ENC9
gl_FragColor.rgb=al*mix(gl_FragColor.rgb/al*12.92,1.055*pow(max(gl_FragColor.rgb/al,vec3(0.)),vec3(.41666))-.055,step(.0031308,gl_FragColor.rgb/al));
#endif
#include <colorspace_fragment>
}`;
const S=7,EM=18,sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
function fire(T,A,X,map,o={}){
 const R=X.fire||{},F=(X.flames||[]).filter(f=>A.bones[f.b]&&R[f.tex]);if(!F.length)return null;
 const AH=X.ash,BU=X.burst,EB=X.ember,NB=F.length,iA=0,iB=AH?4:0,iC=iB+NB,iD=iC+(BU?4:0),N=iD+(EB?EM:0),idx=[];   // 그리는 차례: 재 더미·연기 → 몸과 칼의 불 → 땅의 불 → 불티
 for(let i=0;i<N;i++)for(let s=0;s<S;s++){const a=i*(S+1)*2+s*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
 const g=new T.BufferGeometry(),AT={};for(const [k,z] of [['position',3],['aL',2],['aR',4],['aK',4],['aE',2]]){const a=new T.BufferAttribute(new Float32Array(N*(S+1)*2*z),z);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);AT[k]=a.array;}g.setIndex(idx);
 for(let i=0;i<N;i++)for(let s=0;s<=S;s++)for(let e=0;e<2;e++){const a=(i*(S+1)*2+s*2+e)*2;AT.aL[a]=e;AT.aL[a+1]=s/S;}
 const mt=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{map:{value:map},uT:{value:0}},transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,toneMapped:false});if(o.enc)mt.defines={ENC9:1};
 const m=new T.Mesh(g,mt);m.frustumCulled=false;m.renderOrder=3;m.visible=false;
 const V=()=>new T.Vector3(),view=V(),rt=V(),up=V(),v1=V(),v2=V(),c=V(),d=V(),sd=V(),bend=V(),Y=new T.Vector3(0,1,0),qa=new T.Quaternion(),W=F.map(()=>({q:V(),a:0,on:false})),live=[],emb=[];let clock=0,clip=null,pt=-1,done=0,acc=0,seed=11;
 const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const hide=i=>{for(let k=i*(S+1)*2*4+1,n=(S+1)*2;n--;k+=4)AT.aK[k]=0;};
 /** 낱장 하나 놓기. p 뿌리 가운데(세계), w·h 크기, rot 뿌리의 기울기(끝으로 가며 바로 선다), k [위상,진하기,일렁임,종류], bn 끝이 밀리는 만큼 */
 function card(i,tex,flip,p,w,h,rot,k,er,li,bn){const r=R[tex],b=i*(S+1)*2;c.copy(p);
  for(let s=0;s<=S;s++){const t=s/S,f=rot*(1-.8*sm(0,.8,t)),cs=Math.cos(f),sn=Math.sin(f);d.copy(up).multiplyScalar(cs).addScaledVector(rt,sn);if(s)c.addScaledVector(d,h/S);sd.copy(rt).multiplyScalar(cs).addScaledVector(up,-sn).multiplyScalar(w*.5);const q=bn?Math.pow(t,1.6):0;
   for(let e=0;e<2;e++){const a=b+s*2+e,z=e?1:-1;AT.position[a*3]=c.x+sd.x*z+(bn?bn.x*q:0);AT.position[a*3+1]=c.y+sd.y*z+(bn?bn.y*q:0);AT.position[a*3+2]=c.z+sd.z*z+(bn?bn.z*q:0);AT.aR[a*4]=flip?r[2]:r[0];AT.aR[a*4+1]=r[1];AT.aR[a*4+2]=flip?r[0]:r[2];AT.aR[a*4+3]=r[3];AT.aK[a*4]=k[0];AT.aK[a*4+1]=k[1];AT.aK[a*4+2]=k[2];AT.aK[a*4+3]=k[3];AT.aE[a*2]=er;AT.aE[a*2+1]=li;}}}
 function ember(p,sc,n,pow,spread){for(let i=0;i<n;i++){if(emb.length>=EM)emb.shift();const a=rnd()*6.283;emb.push({p:V().copy(p).addScaledVector(rt,(rnd()-.5)*spread*sc).addScaledVector(Y,(rnd()-.3)*spread*.5*sc),v:V().set(Math.cos(a)*pow*(.4+rnd()),(.55+rnd()*.7)+pow*(.5+rnd()*1.1),Math.sin(a)*pow*(.4+rnd())).multiplyScalar(sc),t:0,life:.65+rnd()*.75,s:(.055+.055*rnd())*sc,ph:rnd()*6.28,tex:rnd()<.8?'sp0':'sp1'});}}
 return {mesh:m,live,emb,reset(){for(const w of W)w.on=false;live.length=emb.length=0;clip=null;},
 /** hot 0~1.6 불기운 · yaw 카메라 방위 · sc 몸 배율 · floor 바닥 높이 · dead 쓰러진 뒤 흐른 시간(초, 살아 있으면 -1) */
 update(dt,hot,yaw,sc,floor=0,dead=-1){clock+=dt;mt.uniforms.uT.value=clock%977;m.visible=true;const el=.314;view.set(Math.sin(yaw)*Math.cos(el),Math.sin(el),Math.cos(yaw)*Math.cos(el));rt.set(Math.cos(yaw),0,-Math.sin(yaw));up.copy(Y);
  const cur=A.cur,li=.94+.12*Math.min(1.6,Math.max(0,hot)),hh=Math.min(1.22,Math.max(0,hot)),burn=sm(1.10,1.42,hot);
  // ①② 붙은 불꽃
  F.forEach((f,j)=>{const i=iB+j,w=W[j],b=A.bones[f.b];v1.fromArray(f.p).applyMatrix4(b.matrixWorld);if(!w.on||w.q.distanceToSquared(v1)>9*sc*sc){w.q.copy(v1);w.on=true;}else w.q.lerp(v1,1-Math.exp(-dt*(f.blade?13:10)));
   const sz=f.blade?((f.i||0)+(f.h-(f.i||0))*burn)/f.h:1,on=!(f.v&&A.view&&f.v!==A.view)&&sz>.02&&hh>.03;if(!on){hide(i);return;}
   const h=f.h*sz*sc*hh*(1+.06*Math.sin(clock*4.7+f.ph*2.1)),wd=(f.w||f.h*.6)*(f.blade?.45+.55*sz:1)*sc*Math.min(1,.35+hh);
   bend.copy(w.q).sub(v1).multiplyScalar(f.bend??1);const l=bend.length(),L=.95*h;if(l>1e-5)bend.multiplyScalar(L*Math.tanh(l/L)/l);   // 끝은 조금 전 자리에 남으려 한다
   let rot=0;if(!f.blade){b.getWorldQuaternion(qa);v2.copy(Y).applyQuaternion(qa);rot=Math.atan2(v2.dot(rt),Math.max(.2,v2.y));rot=Math.max(-.9,Math.min(.9,rot));}
   if(f.z)v1.addScaledVector(view,f.z*sc);card(i,f.tex,f.flip,v1,wd,h*(1-.30*Math.min(1,l/L)),rot,[f.ph*2.7,Math.min(1,hh*2.2)*(f.a??1)*(f.blade?Math.min(1,sz*3):1),f.warp??1,0],hot<.6?1-hot/.6:0,li,bend);});
  // ③ 땅을 치는 순간
  if(cur!==clip||A.t<pt-.05){clip=cur;done=0;}const t0=pt;pt=A.t;
  if(BU&&cur)(BU.clips[cur.name]||[]).forEach((e,n)=>{if(done>>n&1||A.t<e.t||A.t>e.t+.25||dt<=0)return;done|=1<<n;const p=V().fromArray(e.p).applyMatrix4(A.bones[e.b].matrixWorld);p.y=floor;live.push({p,t:0,s:(e.s||1)*sc,f:A.view===2,ph:rnd()*9});if(live.length>2)live.shift();ember(p,sc,9,1.5,.7);});
  if(BU){for(let n=live.length-1;n>=0;n--)if((live[n].t+=dt)>1.05)live.splice(n,1);
   for(let n=0;n<2;n++){const q=live[n],i=iC+n;if(!q){hide(i);hide(i+2);continue;}const t=q.t,k=t<.07?.55+.52*sm(0,.07,t):1.07-.07*sm(.07,.16,t),fall=sm(.14,.46,t);
    v2.copy(q.p).addScaledVector(view,.12*sc).addScaledVector(Y,-.17*sc*(BU.bk[1]/.36));card(i,'bk',q.f,v2,BU.bk[0]*q.s*Math.min(1,.7+t*5),BU.bk[1]*q.s,0,[q.ph,.80*(1-sm(.62,1.05,t)),0,1],sm(.55,1.05,t)*.85,1.05-.45*sm(.2,.8,t),null);
    v2.copy(q.p).addScaledVector(view,.16*sc);card(i+2,'bu',q.f,v2,BU.bu[0]*q.s*k,BU.bu[1]*q.s*k*(1+.18*fall),0,[q.ph+1,.66*(1-sm(.30,.50,t)),.35+.5*fall,0],fall*.95,1.06,null);}}
  // ④ 불티: 머리와 칼에서 몇 개만
  if(EB){if(dead<0&&hot>.5){acc+=dt*EB.rate*(1+2.2*burn);while(acc>1){acc--;const b=A.bones[EB.b[Math.floor(rnd()*EB.b.length)]];if(!b)continue;v1.set(0,.15,b.name==='sword'?.4+1.4*rnd():-.1).applyMatrix4(b.matrixWorld);ember(v1,sc,1,.12,.45);}}
   for(let n=emb.length-1;n>=0;n--){const q=emb[n];q.t+=dt;if(q.t>q.life){emb.splice(n,1);continue;}const k=Math.exp(-dt*2.4);q.v.multiplyScalar(k);q.v.y+=dt*.9*sc;q.v.addScaledVector(rt,Math.sin(q.t*7+q.ph)*dt*1.1*sc);q.p.addScaledVector(q.v,dt);if(q.p.y<floor+.02*sc)q.p.y=floor+.02*sc;}
   for(let n=0;n<EM;n++){const q=emb[n],i=iD+n;if(!q){hide(i);continue;}const a=Math.atan2(q.v.dot(rt),Math.max(.05,q.v.y)),l=q.v.length()/sc;card(i,q.tex,false,q.p,q.s*.42,q.s*(.9+Math.min(1.2,l*.28)),0,[0,.92*sm(0,.05,q.t)*(1-sm(.55,1,q.t/q.life)),0,1],0,1.12,v2.copy(rt).multiplyScalar(Math.tan(Math.max(-1.1,Math.min(1.1,a)))*q.s));}}
  // ⑤ 재 더미와 연기
  if(AH){const b=A.bones[AH.b];if(dead<0){for(let i=0;i<4;i++)hide(iA+i);}else{v1.setFromMatrixPosition(b.matrixWorld);v1.y=floor-.03*sc;const k=sm(1.75,2.45,dead);v2.copy(v1).addScaledVector(view,.05*sc);card(iA,'md',A.view===2,v2,AH.md[0]*sc*(.80+.20*k),AH.md[1]*sc*(.35+.65*k),0,[0,sm(1.70,2.0,dead),0,1],1-sm(1.70,2.3,dead),1,null);
    for(let n=0;n<3;n++){const s0=1.15+n*.38,t=dead-s0;if(t<=0){hide(iA+1+n);continue;}v2.copy(v1).addScaledVector(rt,[-.05,.42,-.48][n]*sc).addScaledVector(Y,(.35+.22*t)*sc).addScaledVector(view,-.1*sc);card(iA+1+n,'sm',n===1,v2,AH.sm[0]*sc*[1,.72,.62][n]*(1+.12*t),AH.sm[1]*sc*[1,.78,.66][n],0,[n*2.3,.42*sm(0,.5,t),1,2],0,1,null);}
    if(dt>0&&dead>.9&&dead<2.6&&rnd()<dt*9){v2.copy(v1).addScaledVector(Y,(1.5-.45*dead)*sc);ember(v2,sc,1,.25,1.2);}}}
  for(const k of ['position','aR','aK','aE'])g.attributes[k].needsUpdate=true;}};}
root.BOSS_FX_R1590.fire=fire;
})(typeof window!=='undefined'?window:globalThis);
/* R1590 보스의 빛 — 원화의 후광(타오르는 해)을 그대로 뜬 그림이 손끝과 머리 뒤에서 번져 나간다. 코드로 그린 원이나 선은 쓰지 않는다 */
(function(root){
'use strict';
const VS='attribute float aA;attribute float aB;varying vec2 vU;varying float vA;varying float vB;void main(){vU=uv;vA=aA;vB=aB;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`varying vec2 vU;varying float vA;varying float vB;uniform sampler2D map;uniform vec4 uR;uniform vec3 uDye;uniform vec3 uTi;uniform vec3 uTw;uniform float uAd;
void main(){vec4 t=texture2D(map,mix(uR.xy,uR.zw,vU));vec2 d=vU-.5;float r=length(d)*2.;float a=smoothstep(.10,.60,t.a)*vA*smoothstep(1.02,.86,r);
if(a<.004)discard;float l9=dot(t.rgb,vec3(.36,.46,.18));vec3 c=mix(t.rgb*uTw*(1.+vB),uTi*(.55+1.1*l9)*(1.+vB),.6)*uDye;/* 게임의 한지빛 거르개를 지나도 금빛으로 남게(보랏빛 수정처럼 다른 빛이면 모델의 suns.tint) */gl_FragColor=vec4(min(c,vec3(1.)),a);
#ifdef ENC9
gl_FragColor.rgb=mix(gl_FragColor.rgb*12.92,1.055*pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.41666))-.055,step(.0031308,gl_FragColor.rgb));
#endif
#include <colorspace_fragment>
gl_FragColor.rgb*=gl_FragColor.a;gl_FragColor.a*=1.-uAd;/* 다른 빛(tint)은 반쯤 더하기로 섞어 바탕이 비친다 */}`;
function light(T,A,X,map,o={}){const D=X.suns;if(!D)return null;const N=8,idx=[];for(let i=0;i<N;i++){const a=i*4;idx.push(a,a+2,a+1,a+1,a+2,a+3);}
 const g=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array(N*12),3),K=new T.BufferAttribute(new Float32Array(N*4),1),B=new T.BufferAttribute(new Float32Array(N*4),1),U=new Float32Array(N*8);for(const a of [P,K,B])a.setUsage(T.DynamicDrawUsage);for(let i=0;i<N;i++)U.set([0,0,1,0,0,1,1,1],i*8);g.setAttribute('position',P);g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('aA',K);g.setAttribute('aB',B);g.setIndex(idx);
 const mt=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{map:{value:map},uR:{value:new T.Vector4(...D.uv)},uDye:{value:new T.Vector3(1,1,1)},uTi:{value:new T.Vector3(...(D.tint||[1,.82,.46]))},uTw:{value:D.tint?new T.Vector3(1.1,1.1,1.1):new T.Vector3(1.3,1.1,.82)},uAd:{value:D.tint?.6:0}},transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,toneMapped:false});if(o.enc)mt.defines={ENC9:1};
 const m=new T.Mesh(g,mt);m.frustumCulled=false;m.renderOrder=5;m.visible=false;const live=[],v=new T.Vector3(),rt=new T.Vector3(),up=new T.Vector3(),vw=new T.Vector3();let clip=null,pt=-1,done=0,hot=0;
 const ez=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
 return {mesh:m,live,reset(){live.length=0;clip=null;hot=0;},get hot(){return hot;},
 update(dt,yaw,sc,dead){const c=A.cur,el=.314;vw.set(Math.sin(yaw)*Math.cos(el),Math.sin(el),Math.cos(yaw)*Math.cos(el));rt.set(Math.cos(yaw),0,-Math.sin(yaw));up.crossVectors(vw,rt);
  if(c!==clip||A.t<pt-.05){clip=c;done=0;}pt=A.t;const q=c&&(D.clips[c.name]||D.clips[c.base])||[];q.forEach((e,i)=>{if(done>>i&1||A.t<e.t||A.t>e.t+.3||live.length>=N)return;done|=1<<i;live.push({e,t:0,b:A.bones[e.b],r:e.r||0,p:new T.Vector3()});});
  const mm=c&&c.m,w=dead>=0?Math.max(0,1.2-dead*1.5):mm&&mm.hit?(A.t<mm.hit?.10+.75*Math.max(0,Math.min(1,A.t/mm.snap))**2:.10+1.25*Math.exp(-(A.t-mm.hit)*5.5)):.10;hot+=(w-hot)*(1-Math.exp(-dt*(w>hot?16:9)));
  K.array.fill(0);for(let i=live.length-1;i>=0;i--){const s=live[i];s.t+=dt;if(s.t>s.e.life)live.splice(i,1);}
  live.forEach((s,i)=>{const e=s.e,u=s.t/e.life,k=ez(u*1.15),S=(e.s0+(e.s1-e.s0)*k)*sc*.5,ro=s.r+(e.w||.5)*k;if(s.b&&(!e.stay||s.t<=dt)){v.fromArray(e.p||[0,0,0]).applyMatrix4(s.b.matrixWorld);s.p.copy(v);}v.copy(s.p).addScaledVector(vw,(e.z??.3)*sc);if(e.mv){const q=ez(u*1.05)*sc;v.addScaledVector(rt,e.mv[0]*q).addScaledVector(up,e.mv[1]*q);}/* 손끝에서 맞는 이 쪽으로 밀려 나간다 */const al=(e.a??.5)*Math.min(1,s.t/.03)*Math.pow(1-u,e.fd??1.35),cs=Math.cos(ro)*S,sn=Math.sin(ro)*S,sq=e.sq||1,dc=Math.cos(e.dir||0),ds=Math.sin(e.dir||0);
   for(let j=0;j<4;j++){const x=j&1?1:-1,y=j&2?1:-1,a0=(x*cs-y*sn)*sq,b0=x*sn+y*cs,a=a0*dc-b0*ds,b=a0*ds+b0*dc,z=(i*4+j)*3;P.array[z]=v.x+rt.x*a+up.x*b;P.array[z+1]=v.y+rt.y*a+up.y*b;P.array[z+2]=v.z+rt.z*a+up.z*b;K.array[i*4+j]=al;B.array[i*4+j]=.35*(1-u);}});
  m.visible=live.length>0;P.needsUpdate=K.needsUpdate=B.needsUpdate=true;const uu=A.mesh.material.userData.u9;if(uu)uu.uHot9.value=hot;}};}
Object.assign(root.BOSS_FX_R1590||(root.BOSS_FX_R1590={}),{light});
})(typeof window!=='undefined'?window:globalThis);
/* ===== 게임에 붙이기 ===== */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS3D_R1590__||!window.StoryPhase1)return;
const REV='R1821-boss3d-8',HOST_LAYER=3,TAU=Math.PI*2,HOLD=3,KEEP=20000,TRIES=3;// HOLD 쓰러진 뒤 사라질 때까지(초), KEEP 지역을 떠난 뒤 모델을 내려놓을 때까지(ms), TRIES 모델 받기 횟수
//  HOST_LAYER: 3D 몸을 그리는 층. 엔진은 2층(바닥에 누운 그림자와 가구)을 다 그린 뒤 3층(2D 몸과 이펙트)을 그린다. 2층에 두면 차례 번호가 더 큰 바닥 그림자가 몸 위에 덧그려져 치마에 검은 구멍처럼 보였다 → 2D 몸과 같은 3층
// 표 한 줄 = 보스 하나. zone: 나오는 지역(여럿이면 배열). opt: 기본 3D 보스로 등록하지 않는 줄(2D 를 고른 사람에게는 안 나옴. R2920부터 고른 적 없으면 3D). fit: 2D 그림의 보이는 키를 이 값(m)으로 나눠 모델 배율을 정한다. size: 키를 잴 2D 그림 경로. melee·cast: 번갈아 쓰는 베기와 시전 동작, shot: 멀리서 때릴 때(e.rangedWindup) 차례로 쓰는 동작(적지 않으면 cast), over: 옆에 나란히 선 영웅 위로 무기를 비쳐 보이는 세기(0~.9, 허리부터). 도끼·갈고리처럼 가는 무기에만 적는다. 안 적으면 가슴 위에만 .35. low: 옆으로 때릴 때 더 숙이는 각도(라디안, 0~.3. 숫자 하나 또는 {atk1:.23}), far: 화면 왼쪽을 볼 때의 베기. old: 같은 보스의 예전 3D 이름.
//  box·mid·tight·max: 그림판에 담을 가장 넓은 폭(m)·가운데 높이·가만히 있을 때의 폭·가장 큰 그림판(px). edge: 겹친 팔다리 사이 안쪽 먹선 세기. ring: 몸 둘레 먹선 [굵기 배율, 빨강, 초록, 파랑(0~255), 진하기](없으면 모두 같은 검은 먹선. 흰 몸처럼 먹선이 도드라지는 보스만). hot: 용암빛과 불꽃. ash: 쓰러진 뒤 재로 허물어지기 [시작, 걸리는 시간], hold: 쓰러진 뒤 사라질 때까지(초). hover: 늘 떠 있는 높이(m). dark: 단계가 넘어가면(e.phase 1 이상) 검게 물드는 몸. gone: 쓰러진 뒤의 색 거르개. leave: 재 대신 빛 속에서 옅어져 떠나기 [시작, 걸리는 초](R3159, hold 는 그 끝보다 뒤로).
//  deep: 앞뒤로 넓게 뻗은 진짜 입체 보스(뿌리·거미·큰 치마)가 영웅을 통째로 덮지 않게 점마다 실제 깊이로 가린다. 값은 뒤로 미는 칸 수(.35 쯤이면 같은 자리일 때 영웅이 앞). 안 적으면 늘 영웅 위.
//  veil: deep 과 함께 쓴다. 보스가 영웅보다 앞에 나왔을 때 영웅 둘레를 옅게 하는 세기(0~1, 안 적으면 .8). 사람만 한 보스는 .2 쯤.
//  deepBack: deep 과 함께 쓴다. 몸을 젖혀도 몸 가운데보다 이 칸 수 넘게는 뒤로 밀지 않는다(0 이면 목·머리가 뒤 조형물에 뚫리지 않음). 뒤로도 넓게 뻗어 영웅이 그 안에 설 수 있는 보스(뿌리·고리)에는 적지 않는다.
//  카드 인형(모델 정보 X.card)은 오른쪽을 보는 몸 하나로 짜여 있다: 왼쪽을 볼 때는 거울 자리에서 찍어 그림을 통째로 뒤집고, 몸을 바꿔 끼우는 순간에는 앞 그림이 .09초 동안 밑에 남아 사라진다.
const KINDS={fallenKnight:{name:'타락천사 기사',zone:'last301',old:'r1410:fallenKnight',glb:'assets/r1590/l301-boss-fallen-knight.glb',fit:2.70,size:/029-fallen-angel-knight|l301-boss/,melee:['atk1','atk2'],far:['atk1','atk3'],reach:{atk1:[.22,.64],atk2:[.22,.72],atk3:[.22,.81]},cast:'cast'},
 balrog:{name:'발록 · 지옥의 문지기',zone:['dist06','ep1a09b'],old:'r1338:balrog',glb:'assets/r1590/dist06-boss-balrog.glb',fit:3.47,size:/r1454\/balrog|dist06-boss/,melee:['atk1','atk3','atk2'],reach:{atk1:[.44,2.08],atk2:[.84,2.24],atk3:[1.64,2.6]},cast:'cast',box:7.4,mid:1.36,tight:3.9,max:1536,hot:true,edge:.34,ash:[1.55,1.35],hold:4.4},
 lucifer:{name:'루시퍼 · 가면 벗은 초천사',back:138,zone:'ep1a11',old:'r1382:lucifer',glb:'assets/r1590/ep1a11-boss-lucifer.glb',fit:3.30,size:/r1395\/003-lucifer|r1392m\/lucifer-dark/,melee:['atk1','atk2'],reach:{atk1:[.42,1.45],atk2:[.42,1.14]},cast:'cast',box:6.4,mid:1.55,tight:4.3,max:1536,hover:.22,dark:true,ash:[2.2,1.1],hold:3.7,gone:'saturate(.92) contrast(1.03)'},
 rootkeeper:{name:'뿌리의 문지기',back:138,zone:'dist00',glb:'assets/r1590/dist00-boss-rootkeeper.glb',fit:2.96,pace:1,shade:.85,glow:.8,size:/455-root-gatekeeper|dist00-boss/,melee:['atk1','atk2'],reach:{atk1:[1.34,2.0],atk2:[.3,1.9]},low:{atk1:.12},cast:'cast',box:7.6,mid:1.55,tight:3.7,max:1536,ash:[3.55,1.3],hold:4.9,gone:'saturate(.9) contrast(1.03)'},
 swamplord:{name:'늪의 뿔악마 군주',back:138,zone:'dist02',glb:'assets/r1590/dist02-boss-swamplord.glb',fit:2.72,pace:.9,size:/456-horned-swamp-lord|mb-dist02/,melee:['atk1','atk2'],reach:{atk1:[.35,1.69],atk2:[.35,1.63]},cast:'cast',box:5.6,mid:1.22,tight:3.3,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.9) contrast(1.03)'},
 violetangel:{name:'보라검천사',back:138,vivid:.8,zone:'dist01',old:'r1410:violetAngel',glb:'assets/r1590/dist01-boss-violet-angel.glb',fit:2.55,pace:.9,size:/001-violet-sword-pursuer-angel|mb-dist01/,melee:['atk1','atk2'],reach:{atk1:[.32,1.9],atk2:[.32,1.88]},low:{atk2:.24,atk1:.12},cast:'cast',box:6.0,mid:1.36,tight:3.9,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.92) contrast(1.03)'},
 bloodhunter:{name:'핏빛 수호로 추격자',back:138,zone:'dist03',glb:'assets/r1590/dist03-boss-bloodhunter.glb',fit:2.56,pace:.9,size:/458-crimson-path-pursuer|mb-dist03/,melee:['atk1','atk2'],reach:{atk1:[.32,1.16],atk2:[.32,1.74]},cast:'cast',box:5.8,mid:1.3,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'}};
// 부별 표(boss3d-kinds-*.js, R1821): 보스를 여러 갈래에서 만들어도 부딪히지 않게 부마다 따로 적고 여기서 합친다. 망가진 줄은 건너뛰고, 이미 있는 이름표는 덮어쓰지 않는다.
//  room: 이야기 방이 아닌 곳(사몽 등)에 나오는 보스가 설 방을 고르는 물음(없으면 이야기 방에서만).
//  who: 이름이 똑같은 일반 몹이 함께 나오는 지역에서 이 적이 그 보스인지 고르는 물음(없으면 이름만 본다).
for(const q of [].concat(window.__STORYWORLD_BOSS3D_KINDS__||[]))if(q&&typeof q==='object')for(const [id,k] of Object.entries(q))if(!Object.prototype.hasOwnProperty.call(KINDS,id)&&k&&k.name&&typeof k.name==='string'&&k.glb&&typeof k.glb==='string'&&k.zone&&Number(k.fit)>0&&typeof k.size?.test==='function'&&k.melee?.length&&k.cast)KINDS[id]=k;
const NOT_BODY=/(^|[\/_.-])(fx|vfx|pixelfx|effects?|sigil|telegraph|smoke|spark|blood|proj|projectile|bullet|beam|aura|halo|shadow|icon|bar)([\/_.-]|$)/i;
const GHOST=['r350:ghost:','r448:ghost:','r448:over:'];
const stats={frames:0,consumed:0,errors:0,loads:0,cpu:0};let lastError=null;const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,400);};
// ---- 2D 냐 3D 냐: 설정 키는 R1396 하나(storyworld.r1396.mob3d)뿐이다. 따로 저장하지 않고 그릴 때마다 묻는다 → 단추를 누르면 바로 바뀐다.
//  사용자가 정한 적이 없으면 이 표의 보스는 3D 가 기본(사용자 2026-12-23 '기본으로 켜기'). 자동 검사 브라우저는 정하지 않으면 예전 장면 그대로 2D.
const auto=(()=>{try{return !!navigator.webdriver;}catch(_){return false;}})();
/** 1 사용자가 3D 로 정함, -1 사용자가 2D 로 정함, 0 정한 적 없음 */
const key=()=>window.__STORYWORLD_MOB3D_MASTER_R1396__;
const said=()=>{try{const m=key();return m&&m.explicit()?(m.on()?1:-1):0;}catch(_){return 0;}};
/** 무한의 탑 쿼터뷰(R1431): 방 이름과 보스 이름이 이야기 방과 같아 같은 표를 쓴다. 탑은 단추와 상관없이 늘 3D(사용자 2026-12-23)이고, 그래픽 연결이 끊겨 2D 로 대신하는 동안과 완전 3D(R1487)로 싸우는 동안에는 쉰다 */
const tower=()=>{try{return typeof room==='object'&&!!room&&room.towerR1431===true&&(room.layer==='STORY'||room.layer==null)&&!room.samongR103&&!room.survivalR600;}catch(_){return false;}};
const full9={t:-1e9,v:false},full3d=()=>{const t=clock();if(!(Math.abs(t-full9.t)<8)){full9.t=t;try{full9.v=window.__STORYWORLD_TOWER_FULL3D_R1487__?.state?.().active===true;}catch(_){full9.v=false;}}return full9.v;};/* 상태를 묻는 값이 커서 한 장면에 한 번쯤만 */
const climb=()=>tower()&&room.tower2dR1431!==true&&!full3d();
const on=()=>{if(climb())return !auto||said()!==0;try{const m=key();if(typeof m?.want3d==='function')return m.want3d();}catch(_){}const s=said();return s?s>0:!auto;};
/** 성능이 낮은 단계(R1023 0·1)에서는 직접 켠 사람만 3D */
const weak=()=>{if(said()>0)return false;try{const t=window.__STORYWORLD_MOBILE_TIER_R1023__;return !!(t&&t.active()&&t.tier()<=1);}catch(_){return false;}};
const flat={};// 종류 → 이번 싸움은 2D 로 끝까지 가기로 한 적(싸우는 도중 왔다 갔다 하지 않게)
/* 앞말(중간보스 · 보스 · 보스격 · 준보스)과 사몽의 뒷말(짙은 형상)만 뗀다. 이름 속의 '·' 는 그대로. 분신(R61)은 본체와 같은 이름으로 본다 */const full=n=>String(n||'').replace(/^(?:(?:보스격|보스|중간보스|준보스)\s*·\s*)+/,'').replace(/\s*·\s*(?:짙은 형상|분신)$/,'').trim(),base=n=>full(n).replace(/\s+\d+$/,'').trim();
// 분신(R61: 보스마다 17초에 하나, 같은 때 둘까지)의 자리. 새 3D 몸은 보스마다 하나뿐이라, 분신이 먼저 그려지면 본체의 몸을 빼앗고 본체가 2D 로 돌아갔다(R1835) → 본체 자리는 늘 본체 것이고 분신은 '종류~1'·'종류~2' 에 제 몸을 둔다. 표 줄은 본체와 같은 것을 쓴다(열거되지 않으므로 보스 목록에는 나오지 않는다)
const SEATS=id=>[id+'~1',id+'~2'],echo=e=>e?.r61Clone===true;for(const id of Object.keys(KINDS))for(const s of [...SEATS(id),id+'~g'])Object.defineProperty(KINDS,s,{value:KINDS[id]});
// 손님(R2861): 영웅이 불러 온 보스(기억사수의 귀환 전우, 윤서하의 아르벨리아). 방의 적 목록에 없고 그 보스의 지역도 아닌 곳에 선다 → 부르는 쪽이 그릴 때마다 invite 로 알리면 '종류~g' 자리에 제 몸을 둔다. 진짜 보스의 자리·눈길·규칙은 그대로다
const guests=new Map(),asked={};// 적 이름 → {e, kid, foe 싸우는 적, tall 화면 키(px), at 마지막으로 부른 장면}, 종류 → 모델을 들고 있을 때(ms)
const guestOf=e=>{const q=e&&guests.size?guests.get(String(e.id)):null;return q&&q.e===e?q:null;};
const BY={};for(const [id,k] of Object.entries(KINDS))(BY[k.name]||(BY[k.name]=[])).push(id);
const story=()=>{try{return typeof room==='object'&&!!room&&(room.layer==='STORY'||room.layer==null)&&!room.samongR103&&!room.survivalR600&&(room.towerR1431!==true||climb());}catch(_){return false;}};
const enemyById=id=>{try{return (room?.enemies||[]).find(e=>String(e.id)===id)||null;}catch(_){return null;}};
/** 무한생존 동쪽 「이야기의 문」 일기토 방(R3660): 이야기 방과 같은 표를 쓰되, 그 문의 보스 하나만(같은 지역의 중간보스 모델은 받지 않는다) */
const door=()=>{try{return !!room.survivalR600&&key()?.door?.()===true;}catch(_){return false;}},duelist=id=>door()&&cands(room.survivalR600.roster?.boss?.name).includes(id);
const fits=id=>{const q=KINDS[id].room;if(typeof q!=='function')return story()||duelist(id);try{return typeof room==='object'&&!!room&&!!q(room);}catch(_){return false;}};
const zones=k=>[].concat(k.zone),at=id=>zones(KINDS[id]).includes(String(room.id)),here=id=>fits(id)&&at(id);
const ELSE=Object.keys(KINDS).filter(id=>typeof KINDS[id].room==='function'),open=()=>guests.size>0||story()||door()||ELSE.some(fits);
/** 이 보스를 지금 3D 로 보여 주기로 했나 */
const wanted=id=>on()&&(!KINDS[id].opt||said()>=0);/* R2920: 기본이 3D 라 고른 적 없는 사람에게도 */
/** 지금 하고 있는 공격(없으면 null) */
/** 악성 사념체의 고유 기술(R1462)은 엔진의 공격 기록 없이 e.r1462Cast {t0, t1, rel 터지는 때, angle} 만 남긴다. 엔진의 기술 기록(r61Action)과 같은 꼴로 바꿔 준다(R2947). 깨졌거나 지난 기록이면 null */
const TF9=new WeakMap(),skill9=e=>{if(e.r61Action)return e.r61Action;const c=e.r1462Cast;if(!c||typeof c!=='object')return null;let q=TF9.get(c);if(q===undefined){const r=c.rel==null?.5:c.rel;q=Number.isFinite(c.t0)&&Number.isFinite(c.t1)&&c.t1>c.t0&&r>0?{start:c.t0,releaseAt:Math.min(c.t1,c.t0+r),endAt:c.t1,angle:c.angle}:null;TF9.set(c,q);}return q&&(typeof time==='number'?time:0)<=q.endAt+.1?q:null;};
const doing=e=>e.attack&&!e.attack.storyWorldPose5?e.attack:skill9(e)||actOf(e)||(shot9(e,typeof time==='number'?time:0)>0?'rw':null);
/** 손님의 공격: 부른 쪽이 적어 둔 {start, releaseAt, endAt, angle, melee}. 끝난 기록은 없는 것으로 친다 */
/** 멀리서 쏘기까지 남은 때(초). R4176: 엔진의 원거리(rangedWindup)만이 아니라 지역의 힘을 빌려 쏘는 것(R1210)도 센다. 전에는 이때 몸이 가만히 서 있었다 */
const shot9=(e,t)=>{const rw=Number(e.rangedWindup)||0,s=e.r1210;return rw>0?rw:s?.boss&&s.mode==='windup'&&s.windup>0?Math.max(1e-3,Math.min(s.windup,s.t0+s.windup-t)):0;};
const actOf=e=>{const q=e.r2860Act;return q&&typeof time==='number'&&time<q.endAt?q:null;};
/** 이름으로 고른 보스 후보. 몹 떼에서 장면마다 이름을 다시 자르지 않게 한 번만 셈한다. 숫자로만 갈리는 보스(상위수문장 49·50)가 있어 온이름을 먼저 본다 */
const CAND=new Map(),cands=n=>{let c=CAND.get(n);if(!c){c=[];for(const k of new Set([full(n),base(n)]))c.push(...(BY[k]||[]));if(CAND.size>600)CAND.clear();CAND.set(n,c);}return c;};
const kindOf=e=>{if(!e||!on())return null;const g9=guestOf(e);if(g9)return wanted(g9.kid)&&!weak()?g9.kid:null;for(const id of cands(e.name))if(here(id)&&wanted(id)&&(typeof KINDS[id].who!=='function'||KINDS[id].who(echo(e)?enemyById(String(e.r61Summon?.owner))||e:e)))return id;return null;};
/** 이 적이 앉을(앉은) 자리: 본체는 종류 그대로, 분신은 제 자리나 빈자리(없으면 null: 셋째부터는 2D) */
const seat=(kid,e)=>{if(guestOf(e))return kid+'~g';if(!echo(e))return kid;const id=String(e.id);let free=null;for(const s of SEATS(kid)){const L=live[s];if(L?.want===id)return s;if(!free&&(!L||L.want==null||!enemyById(L.want)&&!L.quad?.visible))free=s;}return free;};
const live={};// 종류 → {state, g, A, mat, ...}
let T=null,host=null,mods=null;
const modules=()=>mods||(mods=Promise.all([import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js'),import('./vendor/three/examples/jsm/utils/SkeletonUtils.js')]).then(async([a,b,c])=>{await b.MeshoptDecoder.ready;return {GLTFLoader:a.GLTFLoader,D:b.MeshoptDecoder,copy:c.clone};}));
const clock=()=>performance.now();
function load(id){const L=live[id]||(live[id]={id,state:'idle',tries:0,next:0,seen:clock()});if(L.state!=='idle'||!T||clock()<L.next)return L;L.state='loading';L.tries++;stats.loads++;const r=host;
 Promise.all([modules(),fetch(KINDS[id].glb,{credentials:'same-origin'}).then(q=>{if(!q.ok)throw Error('GLB HTTP '+q.status);return q.arrayBuffer();})]).then(async([M,b])=>{
  const g=await new M.GLTFLoader().setMeshoptDecoder(M.D).parseAsync(b,new URL('.',new URL(KINDS[id].glb,document.baseURI)).href);
  let X=null,mesh=null;g.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o;if(o.userData&&o.userData.clips)X=o.userData;});if(!mesh||!X)throw Error('모델 정보 없음');
  const map=mesh.material.map;map.colorSpace=T.NoColorSpace;map.needsUpdate=true;map.anisotropy=8;const seed=M.copy(g.scene);/* 분신에게 나눠 줄, 아직 움직인 적 없는 뼈대(그림과 모양은 같은 것) */L.twin=()=>M.copy(seed);L.anims=g.animations;dress(L,g.scene,g.animations,X,map);
  await warm(L,r);if(live[id]!==L||host!==r){free(L);return;}L.state='ready';L.held=clock();/* 다 받은 순간부터 첫 장면이 그려질 때까지는 아직 바꾸는 중 */
 }).catch(e=>{fail(e);free(L);if(L.tries<TRIES){L.state='idle';L.next=clock()+1500*L.tries;}else L.state='failed';});return L;}
/** 뼈대에 물감·동작·이펙트를 입힌다(본체와 분신이 함께 쓴다) */
function dress(L,scene,anims,X,map){const id=L.id;let mesh=null;scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o;if(o.isMesh)o.frustumCulled=false;});
  const mat=window.BOSS_PAINT_R1590.make(T,map,{hot:!!KINDS[id].hot,over:!!(X.over&&!X.card),...(X.paint||{}),...(KINDS[id].paint||{})});/* 물감 값 그대로 곱한다: 빛 계산을 선형으로 하면 그늘이 희뿌옇게 뜬다 */mesh.material=mat;if(mat.defines?.OVER9&&!mesh.geometry.attributes.aOver9)overMark(mesh,X.over);
  const grp=new T.Group();grp.name='r1590-boss3d:'+id;grp.add(scene);
  Object.assign(L,{g:grp,scene,mesh,mat,X,A:window.BOSS_ACTOR_R1590.make(T,scene,anims,X),yaw:NaN,yv:0,hs:[],vs:[],target:0,lastT:NaN,eid:null,alt:0,act:null,v:0,px:NaN,py:NaN,flash:0,card:!!X.card,dk:0,ga:0,sig:''});
  const F=window.BOSS_FX_R1590;L.sm=F.smear(T,L.A,X,map,{});L.fe=F.feathers(T,L.A,X,map,{});L.cue=F.cues(T,L.A,X,L.fe);L.gr=F.ground(T,L.A,X);L.fi=KINDS[id].hot&&F.fire?F.fire(T,L.A,X,map,{}):null;L.li=X.suns&&F.light?F.light(T,L.A,X,map,{}):null;L.hot=1;}
/** 분신의 몸: 새로 받지 않고 본체의 뼈대만 베껴 짓는다. 본체가 다 준비된 뒤에만 */
function twin(id,kid,eid){const L=live[id]||(live[id]={id,state:'idle',tries:0,next:0,seen:clock(),echo:true}),M=live[kid];if(L.want!==eid){L.want=eid;L.asked=clock();}if(L.state!=='idle'||!T||M?.state!=='ready'||!M.twin)return L;L.state='loading';const r=host;
 (async()=>{dress(L,M.twin(),M.anims,M.X,M.mat.map);await warm(L,r);if(live[id]!==L||host!==r){free(L);return;}L.state='ready';L.held=clock();})().catch(e=>{fail(e);free(L);L.state='failed';});return L;}
/** 처음 나타나는 순간 멈칫하지 않게: 그림판·카드의 셰이더를 미리 만들고(기다리는 동안 게임은 2D 로 계속) 그림과 모양을 그래픽 장치에 미리 올린다 */
async function warm(L,r){const R=r.renderer;stageOf(L);R.initTexture(L.mat.map);if(L.card){L.A.camYaw=L.A.rootYaw=CAM_YAW;L.A.at=[0,0,0];L.A.grp=L.g;}L.A.play('idle',{blend:0});L.A.update(0);L.g.updateMatrixWorld(true);
 const keep=fn=>{const rt=R.getRenderTarget();try{return fn();}finally{R.setRenderTarget(rt);}},a=keep(()=>{R.setRenderTarget(L.rt);return R.compileAsync(L.bs,L.cam);}),b=keep(()=>{R.setRenderTarget(null);return R.compileAsync(L.quad,r.camera);});
 await Promise.race([Promise.all([a,b]),new Promise(k=>setTimeout(k,5000))]);shoot(L,R);L.A.cur=null;L.A.reset();}
/** 그래픽 메모리 돌려주기 */
function free(L){try{L.quad?.removeFromParent();L.gh?.removeFromParent();L.gh?.material.dispose();L.ov?.removeFromParent();L.ov?.material.dispose();L.sh?.removeFromParent();L.sh?.material.dispose();for(const o of [L.quad,L.sm?.mesh,L.fe?.mesh,L.gr?.mesh,L.fi?.mesh,L.li?.mesh]){o?.geometry.dispose();o?.material.dispose();}L.rt?.depthTexture?.dispose();L.rt?.dispose();L.rt2?.dispose();L.mesh?.skeleton.dispose();if(!L.echo){L.mesh?.geometry.dispose();L.mat?.map.dispose();}/* 분신은 본체의 그림·모양을 나눠 쓴다 */L.mat?.dispose();}catch(e){fail(e);}for(const k of ['quad','sh','gh','rt','rt2','bs','cam','g','scene','mesh','mat','X','A','sm','fe','gr','fi','li','cue','twin','anims'])delete L[k];}
function drop(id){for(const s of [...SEATS(id),id+'~g'])if(live[s])drop(s);const L=live[id];delete live[id];if(L&&L.state==='ready')free(L);}
/** 이름과 지역으로 보스 표의 이름표를 찾는다(방 규칙이 따로 있는 줄은 빼고) */
const find=(name,zone)=>{for(const n of new Set([full(name),base(name)]))for(const id of BY[n]||[])if(typeof KINDS[id].room!=='function'&&zones(KINDS[id]).includes(String(zone)))return id;return null;};
/** 곧 부를 손님의 모델을 미리 받아 둔다(한 번 부르면 12초 동안 들고 있는다). 3D 로 보여 줄 수 없으면 false */
function prepare(name,zone){const kid=find(name,zone);if(!kid||!wanted(kid)||weak())return false;asked[kid]=clock()+12000;if(load(kid).state==='ready'&&!live[kid+'~g'])twin(kid+'~g',kid,null);/* 몸까지 미리 지어 두면 첫 장면부터 빈틈 없이 선다 */return true;}
/** 손님을 이번 장면에 세운다(그리기 직전마다). 모델이 준비됐으면 true: 그 적의 몸 그림이 새 3D 로 바뀐다 */
function invite(e,o){if(e?.id==null||!o||!prepare(o.name,o.zone))return false;const kid=find(o.name,o.zone),f=o.foe;
 for(const [k,g] of guests)if(g.kid===kid&&g.e!==e){if(stats.frames-g.at<3)return false;/* 같은 보스를 둘이 부르면 먼저 온 쪽만 3D */guests.delete(k);}
 guests.set(String(e.id),{flat:guestOf(e)?.flat,e,kid,foe:f&&Number.isFinite(f.x+f.y)?f:null,tall:Number(o.tall)||0,at:stats.frames});return live[kid]?.state==='ready'&&live[kid+'~g']?.state!=='failed';}
/** 새 모델이 지금 이 보스를 실제로 그릴 수 있나 */
const mine=id=>live[id]?.state==='ready'&&wanted(id)&&here(id)&&!(said()<=0&&(weak()||flat[id]!=null));
// ---- 3D 를 작은 그림판에 크게 그린 뒤, 2D 몹과 똑같은 테두리·색 거르개를 씌운 '살아 있는 그림' 한 장으로 붙인다
//  (계단 없이 부드러운 깃 끝, 2D 몹과 같은 먹선+한지빛 테, 같은 앞뒤 순서). 테 두께·색은 R409·R1393 값을 따른다.
const BOX=5.6,MAXRT=1024,CAM_YAW=Math.PI/4;
/* R4094 판의 네 모서리를 그릴 자리(uBx)로 당긴다. 덧그리는 판(uOv.z 0 이상)은 영웅 상자 안에서만 남으므로 그 상자로 더 당긴다(제 깊이를 쓰는 보스는 그대로). 카드는 늘 화면을 똑바로 봐서 점과 그림의 짝은 그대로다 */
const CVS=`varying vec2 vU;varying vec2 vN;uniform vec4 uBx;uniform vec3 uOv;uniform vec4 uHb;
void main(){mat4 M=projectionMatrix*modelViewMatrix;vec2 u=mix(uBx.xy,uBx.zw,uv);
#ifndef DEEP9
if(uOv.z>=0.){vec4 a=M*vec4(-.5,-.5,0.,1.),b=M*vec4(.5,.5,0.,1.);vec2 A=a.xy/a.w,D=b.xy/b.w-A;if(abs(D.x)>1e-6&&abs(D.y)>1e-6&&uHb.z>uHb.x&&uHb.w>uHb.y)u=(clamp(A+D*u,uHb.xy,uHb.zw)-A)/D;if(D.y>1e-6)u.y=max(u.y,min(1.,(uOv.x-A.y)/D.y));}
#endif
vU=u;gl_Position=M*vec4(u-.5,0.,1.);vN=gl_Position.xy/gl_Position.w;}`;
const CFS=`varying vec2 vU;varying vec2 vN;uniform vec4 uHb;uniform vec4 uHz;uniform vec4 uMb[2];uniform vec4 uMz[2];uniform vec3 uOv;uniform sampler2D tM;uniform vec2 uPx;uniform vec4 uF;uniform vec2 uHue;uniform float uA;uniform float uR;uniform vec4 uInk;uniform vec4 uPap;uniform vec2 uS;uniform vec3 uTone;uniform vec4 uDye,uFc;uniform vec4 uRim;uniform vec4 uGlow;uniform sampler2D tD;uniform vec4 uEdge;uniform vec4 uLamp,uLampC;uniform float uVi;uniform vec2 uGl;uniform vec4 uWv;uniform float uWn;
#ifdef DEEP9
uniform vec4 uDp;uniform vec4 uDq;uniform float uDr;uniform vec4 uHr;uniform vec4 uHd;
#endif
float FL(vec4 s){return uEdge.w*smoothstep(.40,.68,(s.r-s.b)/max(s.a,1e-3));}   // 불빛 정도: 불과 달군 칼날에는 먹선을 두르지 않는다
float EM(vec3 c){float a=max(c.r,max(c.g,c.b)),d=(a-min(c.r,min(c.g,c.b)))/max(a,.05);return smoothstep(.55,.82,a)*smoothstep(.40,.62,d);}   // 스스로 빛나는 자리(R1836): 밝으면서 뚜렷하게 물든 곳. 흰 옷·살빛·어두운 천은 아니다
vec3 B(float r,float l){vec2 a=vec2(uPx.x*r,0.),b=vec2(0.,uPx.y*r);vec4 s=texture2D(tM,vU+a,l)+texture2D(tM,vU-a,l)+texture2D(tM,vU+b,l)+texture2D(tM,vU-b,l);return s.rgb/max(s.a,1e-3);}
vec3 H(vec3 c){float l=dot(c,vec3(.213,.715,.072));return vec3(l)+(c-l)*uHue.x+uHue.y*vec3(dot(c,vec3(-.213,-.715,.928)),dot(c,vec3(.143,.140,-.283)),dot(c,vec3(-.787,.715,.072)));}   // CSS hue-rotate 와 같은 식
float E(vec2 u){vec4 s=texture2D(tM,u,.55);return smoothstep(.56,.94,s.a)*(1.-FL(s));}   // 칼 자취와 깃(.56 이하)에는 먹선을 두르지 않는다
float D9(vec4 b,vec4 z){return vN.x>b.x&&vN.x<b.z&&vN.y>b.y&&vN.y<b.w?clamp(z.x+min(0.,(vN.y-z.y)*z.z)-max(0.,vN.y-z.y)*z.w,0.,1.):0.;}
void main(){float w9=uOv.z<0.?1.:uOv.z*smoothstep(uOv.x,uOv.y,vN.y);if(w9<.004)discard;vec4 c=texture2D(tM,vU,-.25);float k=0.,p=0.;
if(uInk.a+uPap.a>0.)for(int i=0;i<12;i++){float t=float(i)*.5236;vec2 d=vec2(cos(t),sin(t))*uPx*uR;k=max(k,E(vU+d*.55));p+=E(vU+d*1.3);}p=min(1.,p/3.2);
vec3 q=c.a>.002?c.rgb/c.a:vec3(0.);if(c.a>.9){vec3 n=B(.8,.2),w=B(3.4,1.4);q=clamp(q+(q-n)*uS.x+(n-w)*uS.y,0.,1.);}q*=uTone;if(uDye.a>0.){float b5=dot(q,vec3(.2126,.7152,.0722)),f5=1.-smoothstep(.55,1.,length((vU-uFc.xy)/uFc.zw));q*=mix(vec3(1.),uDye.rgb,uDye.a*(1.-.72*smoothstep(.34,.7,b5))*(1.-.88*f5));}/* R4480 분노의 물: 밝은 옷과 얼굴(uFc)은 거의 그대로 */if(uHue.y!=0.)q=clamp(H(q),0.,1.);vec3 q0=q;q*=uF.x;q=(q-.5)*uF.y+.5;float l=dot(q,vec3(.2126,.7152,.0722));q=mix(vec3(l),q,uF.z);q=mix(q,vec3(l),uF.w);if(uVi>0.){float a9=max(q0.r,max(q0.g,q0.b)),d9=a9-min(q0.r,min(q0.g,q0.b)),c9=smoothstep(0.,.05,max(q0.g,q0.b)-q0.r);vec3 v9=vec3(l)+(q0-dot(q0,vec3(.2126,.7152,.0722)))*uF.x*(1.+.45*uVi);q=mix(q,v9,uVi*smoothstep(.10-.07*c9,.30-.18*c9,d9)*smoothstep(.30-.16*c9,.62-.26*c9,d9/max(a9,.04)));}/* 제 빛깔(청록 갑옷, 검붉은 금)은 방의 거르개를 지나도 남긴다: 많이 물든 자리만(푸르고 보랏빛인 쪽은 옅어도), 살빛과 가죽은 그대로 */q=clamp(q,0.,1.);float hi=max(q.r,max(q.g,q.b));if(hi>.56)q*=mix((.56+(hi-.56)*.62)/hi,1.,FL(c));/* 깃 하이라이트가 2D 원화보다 튀지 않게. 불은 원화처럼 밝게 둔다 */q=mix(q,uGlow.rgb,uGlow.a);
vec3 g9=vec3(0.);if(uGl.x>0.){vec3 r9=c.a>.002?c.rgb/c.a:vec3(0.);float e9=EM(r9)*smoothstep(.5,.9,c.a)*min(uGl.x,1.);if(uHue.y!=0.)r9=clamp(H(r9),0.,1.);q=mix(q,max(q,min(r9*(1.+.14*uGl.x),vec3(1.))),e9);   // 불빛 자리는 방의 거르개를 거치지 않은 제 빛깔로
for(int i=0;i<24;i++){float t=float(i),a=t*2.39996,d=(t+1.)/24.;vec4 s=textureLod(tM,vU+vec2(cos(a),sin(a))*uPx*uGl.y*sqrt(d),1.6);vec3 k=s.rgb/max(s.a,1e-3);g9+=k*(EM(k)*s.a*(1.-.86*d));}if(uHue.y!=0.)g9=max(H(g9),vec3(0.));g9*=uGl.x*.15;}   // 둘레로 번지는 빛: 해바라기 씨 차례로 스물네 곳
if(uRim.a>0.){vec2 e=vec2(-uPx.x,uPx.y)*1.06;float in9=smoothstep(.90,.99,c.a),ed=1.-smoothstep(.60,.95,min(texture2D(tM,vU+e).a,texture2D(tM,vU+e*.5).a+.03));q=min(q+uRim.rgb*(uRim.a*in9*ed),vec3(1.));}
if(uLamp.z>0.&&c.a>.5){float lit=0.,dim=0.,z=uLampC.w>0.?texture2D(tD,vU).r:0.,h9=uEdge.y;   // 등불 쪽 빛: 등불을 보는 가장자리와 팔·머리의 턱은 밝고, 반대쪽과 앞 조각에 가린 자리는 가라앉는다
for(int i=1;i<=4;i++){float t=float(i)*.25;vec2 e=uLamp.xy*uPx*uLamp.w*t,a=vU+e,b=vU-e;float A=smoothstep(.35,.9,textureLod(tM,a,float(i)*.5).a),D=smoothstep(.35,.9,textureLod(tM,b,float(i)*.5).a);lit+=1.-A;dim+=1.-D;if(uLampC.w>0.){float za=texture2D(tD,a).r-z,zb=texture2D(tD,b).r-z;lit+=A*smoothstep(h9,h9*4.,za)*.8;dim+=A*smoothstep(h9,h9*4.,-za)*1.1+D*smoothstep(h9,h9*4.,zb)*.35;}}
lit=min(lit*.25,1.);dim=min(dim*.25,1.);vec4 m9=textureLod(tM,vU,3.6);float s9=uLamp.z*(1.-FL(c));lit*=1.-.62*smoothstep(.34,.66,dot(m9.rgb,vec3(.2126,.7152,.0722))/max(m9.a,.2));   // 흰 옷은 이미 밝다: 둘레가 통째로 밝은 자리는 덜 올려 붓결이 하얗게 날아가지 않게
q=min(q*(1.+uLampC.rgb*s9*.62*lit)+uLampC.rgb*s9*.055*lit*lit,vec3(1.));q*=1.-s9*.34*dim*(1.-lit);}
if(uEdge.x>0.&&c.a>.6){float z=texture2D(tD,vU).r,e=0.;for(int i=0;i<12;i++){float t=float(i)*.5236+.26;e+=smoothstep(uEdge.y,uEdge.y*2.2,z-texture2D(tD,vU+vec2(cos(t),sin(t))*uPx*uEdge.z).r);}q=mix(q,uInk.rgb,smoothstep(.10,.46,e/12.)*uEdge.x*(1.-.7*FL(c)));}   // 앞에 있는 팔·칼·날개가 뒤쪽 몸에 드리우는 먹선
vec4 o=vec4(q*c.a,c.a);float a=k*uInk.a*(1.-o.a);o+=vec4(uInk.rgb*a,a);a=p*uPap.a*(1.-o.a);o+=vec4(uPap.rgb*a,a);if(uGl.x>0.)o.rgb+=g9*(1.-o.rgb)*mix(1.,.62,o.a);if(o.a+g9.r+g9.g+g9.b<.004)discard;gl_FragColor=o*uA*w9;if(uWn>.002)gl_FragColor*=1.-uWn*(1.-smoothstep(.5,1.,length((vU-uWv.xy)/uWv.zw)));   // 뒤에 선 영웅이 비치는 창(see9)
gl_FragDepth=max(D9(uHb,uHz),max(D9(uMb[0],uMz[0]),D9(uMb[1],uMz[1])));
#ifdef DEEP9
/*DEEP*/float y9=(vU.y-.5)*uDp.x,z9=texture2D(tD,vU).r,s9=z9>.9999?0.:19.9-z9*39.9,nP=uDq.y*s9-uDq.x*y9,nS=-uDq.z*(y9+uDp.z),t9=min((nS-nP+uDp.y)/uDq.w,(uDp.w+uDq.w*(y9+uDp.z)-.03)/uDq.z);gl_FragDepth=clamp(gl_FragCoord.z+t9*uDr,0.,1.);   // 보스 몸의 그 점이 실제로 선 자리의 깊이(바닥 밑으로는 내려가지 않게)
#ifdef DBACK9
t9=min(t9,(nS+DBACK9+uDp.y)/uDq.w);gl_FragDepth=clamp(gl_FragCoord.z+t9*uDr,0.,1.);   // 젖힌 목·머리가 바로 뒤 조형물 속으로 들어가지 않게
#endif
/*HERO*/if(uHr.z>0.){float e9=length(vec2((vU.x-uHr.x)/uHr.z,(vU.y-uHr.y)/uHr.w)),n9=uHd.x-(y9-uHd.y)*uHd.z-t9;gl_FragColor*=1.-uHd.w*(1.-smoothstep(.44,1.,e9))*smoothstep(.0,.3,n9);}/*HEROEND*/   // 영웅보다 앞에 나온 가닥이 영웅 몸을 덮으면 그 둘레만 옅게 한다
#endif
}`;   // 앞에 선 영웅에게만 가려지는 깊이(ahead9)
function stageOf(L){if(L.rt)return;L.bs=new T.Scene();L.bs.add(L.g);if(L.fe)L.bs.add(L.fe.mesh);if(L.gr)L.bs.add(L.gr.mesh);if(L.fi)L.bs.add(L.fi.mesh);if(L.li)L.bs.add(L.li.mesh);L.cam=new T.OrthographicCamera(-1,1,1,-1,.1,80);L.cam.layers.enableAll();
 L.rt=board();if(KINDS[L.id].edge||deepOf(L)!==null){L.rt.depthTexture=new T.DepthTexture(256,256);L.rt.depthTexture.type=T.UnsignedIntType;L.rt.depthTexture.minFilter=L.rt.depthTexture.magFilter=T.NearestFilter;}
 L.quad=new T.Mesh(new T.PlaneGeometry(1,1),cardMat(L));L.quad.name='r1590-boss3d-card';host9(L.quad);
 // 나란히 선 영웅 가슴 위에만 옅게 겹치는 같은 그림(ahead9): 카드가 영웅에게 가려진 자리에만 그린다. 값은 카드와 함께 쓰고 겹침 세기(uOv)만 따로 둔다
 const m=cardMat(L);m.uniforms={...L.quad.material.uniforms,uMb:{value:[none9(),none9()]},uOv:{value:L.ho=new T.Vector3()}};m.depthTest=true;m.depthFunc=T.GreaterDepth;L.ov=new T.Mesh(L.quad.geometry,m);L.ov.name='r1590-boss3d-over';host9(L.ov);
 if(shadeOf(L)>0){L.sh=new T.Mesh(L.quad.geometry,shadeMat(L));L.sh.name='r1590-boss3d-shade';host9(L.sh);L.sh.layers.set(2);L.sh.renderOrder=-1;}}
const board=()=>{const t=new T.WebGLRenderTarget(256,256,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:true,generateMipmaps:true});/* 두 배로 그려 반으로 줄이는 밉맵이 가장자리를 부드럽게 한다 */t.texture.anisotropy=1;return t;};
function host9(q){q.frustumCulled=false;q.layers.set(HOST_LAYER);q.userData.r1055Skip=true;q.userData.r451=true;q.visible=false;}
// ── 바닥 그림자 ── 2D 도 3D 도 보스는 바닥에 그늘이 없어 붙인 종이처럼 떠 보였다. 지금 그린 몸 그림의 모양을 그대로 바닥에 눕힌다(둥근 얼룩이 아니라 무기·날개·옷자락까지 동작을 따라 움직인다).
//  · 빛은 영웅 그림자(hero-look-r1600.js)와 같이 왼쪽 위 앞에서: 키 1 에 화면 오른쪽 .56, 뒤 .32(영웅은 .50·.10 이지만 보스는 몸이 커서 조금 더 뒤로 눕혀야 팔과 무기의 모양이 읽힌다). 바닥 한 점마다 그 위로 빛이 지나온 길을 따라 몸 그림을 훑어, 가린 것이 있으면 어둡다. 몸 두께(depth)만큼 앞뒤로 번진다.
//  · 디딘 발 밑은 더 짙고, 높은 곳의 그림자일수록 옅고 부드럽다. 바닥 층(2)에서 몸·가구보다 먼저 그리므로 몸을 덮지 않는다(바닥에 무늬를 덧칠하는 방에서는 그 칠 바로 위, 몸이 남긴 깊이에 가려진다). 표의 shade 로 짙기를 바꾸거나(0~1.5) 0 으로 끈다.
const SHADE9=Object.freeze({light:[.56,.32],cast:.66,foot:.7,depth:.36,taps:16,lift:.015});
const shadeOf=L=>{const v=KINDS[L.id].shade;return typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1.5,v)):1;};
function shadeMat(L){return new T.ShaderMaterial({transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{tM:{value:L.rt.texture},uL:{value:new T.Vector2(...SHADE9.light)},uG:{value:new T.Vector4()},uB:{value:new T.Vector4()},uC:{value:new T.Vector4()},uK:{value:Math.min(.75,SHADE9.cast*shadeOf(L))},uF:{value:Math.min(.8,SHADE9.foot*shadeOf(L))},uA:{value:1}},
 vertexShader:'uniform vec4 uB;varying vec2 vP;void main(){vP=vec2(mix(uB.x,uB.y,uv.x),mix(uB.z,uB.w,uv.y));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 // uG = 뜬 높이, 머리 높이, 그림 한가운데 높이, 좌우 / uC = 그림판 너비, 눈높이의 cos, 몸 두께의 반, 밉 단계
 fragmentShader:`uniform sampler2D tM;uniform vec2 uL;uniform vec4 uG,uC;uniform float uK,uF,uA;varying vec2 vP;
float body(float a,float h,float lod){vec2 t=vec2(.5+a/(uC.x*uG.w),.5+(h-uG.z)*uC.y/uC.x);if(t.x<0.||t.x>1.||t.y<0.||t.y>1.)return 0.;vec2 e=smoothstep(vec2(0.),vec2(.05),min(t,1.-t));return textureLod(tM,t,lod).a*e.x*e.y;}
void main(){float lay=0.,foot=0.;
 for(int i=0;i<${SHADE9.taps};i++){float k=(float(i)+.5)/${SHADE9.taps}.,h=uG.y*k,H=h+uG.x,d=vP.y-uL.y*H,x=vP.x-uL.x*H,m=smoothstep(.05,.88,body(x,h,uC.w+.45+2.*k));if(m<=0.)continue;float w=body(x,h,uC.w+3.1),hd=uC.z*(.17+.95*w*w);   // 그 자리의 두께: 몸통은 두껍게, 팔·무기·날개는 가늘게 눕는다
  lay=max(lay,m*exp(-1.5*d*d/(hd*hd))*(1.-.22*k-.34*smoothstep(.5,1.,k)));}   // 위로 갈수록 옅고 흐리게: 치켜든 팔의 그림자가 멀리 따로 떨어진 얼룩이 되지 않게
 float near=1.-smoothstep(.05,.45,uG.x);if(near>0.){float q=vP.y/(uC.z*.5),s=exp(-1.6*q*q);if(s>.01)foot=smoothstep(.1,.9,(body(vP.x-.02,.03,uC.w+.8)+body(vP.x-.05,.10,uC.w+.8)+body(vP.x-.09,.18,uC.w+.8))/3.)*s*near;}
 float a=1.-(1.-uK*lay)*(1.-uF*foot);a*=uA;if(a<.004)discard;gl_FragColor=vec4(.010,.007,.014,a);
#include <colorspace_fragment>
}`});}
// ── 등불 쪽 빛 ── 바닥을 밝히는 빛(R451: 등불·전구·영웅 둘레 빛)이 어느 쪽에서 더 센지 둘레 네 곳에서 재어, 보스 몸의 그쪽을 밝히고 반대쪽을 가라앉힌다. 걸어서 등불을 지나면 빛도 돌아간다.
//  바닥 그림자도 센 등불 반대쪽으로 돈다(약하면 영웅 그림자와 같은 쪽 그대로). 빛을 모르는 지역은 원화처럼 늘 왼쪽 위에서 옅게. 표의 lamp 로 세기를 바꾸거나(0~1.5) 0 으로 끈다.
const LAMP9=Object.freeze({step:1.1,gain:2.3,idle:.44,from:[-.6,.8],reach:.17,ease:3,swing:.62,turn:[.08,.32],color:[1,.95,.86]});
const lampOf=L=>{const v=KINDS[L.id].lamp;return typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1.5,v)):1;};
function lamp9(L,u,W,dt){const P=L.lp||(L.lp={x:0,z:0,s:0,a:NaN,c:[...LAMP9.color],set:false}),R=CV.lr=CV.lr||new T.Vector3(),B=CV.lb=CV.lb||new T.Vector3(),D=LAMP9.step;let gx=0,gz=0,s=0,c=LAMP9.color;
 try{const Q=window.__STORYWORLD_LOCAL_LIGHT_R451__,N=window.__STORYWORLD_ACTOR_TONE_R453__;if(Q?.owns?.()&&N?.prefs().on){const f=[[D,0],[-D,0],[0,D],[0,-D]].map(o=>Q.lightAt(L.x+o[0],L.y+o[1]));if(f.every(v=>v&&Number.isFinite(v[0]+v[1]+v[2]))){const m=f.map(v=>Math.max(0,.3*v[0]+.59*v[1]+.11*v[2])),all=(m[0]+m[1]+m[2]+m[3])/4;gx=m[0]-m[1];gz=m[2]-m[3];const g=Math.hypot(gx,gz);if(g>1e-5&&all>1e-4){s=Math.min(1,g/all*LAMP9.gain);gx/=g;gz/=g;const b=f[m.indexOf(Math.max(...m))],k=Math.max(b[0],b[1],b[2],1e-3);c=b.map((v,i)=>.35*LAMP9.color[i]+.65*Math.max(0,v)/k);}else gx=gz=0;}}}catch(e){fail(e);}
 /* 화면 오른쪽(R)과 뒤쪽(B)으로 옮겨 부드럽게 따라간다 */R.set(1,0,0).applyQuaternion(CV.q);R.y=0;R.normalize();B.set(-R.z,0,R.x).negate();if(B.dot(CV.lf=(CV.lf||new T.Vector3()).set(0,0,-1).applyQuaternion(CV.q))<0)B.negate();
 const a=(gx*R.x+gz*R.z)*s,b=(gx*B.x+gz*B.z)*s,k=P.set&&dt<.5?1-Math.exp(-dt*LAMP9.ease):1;P.x+=(a-P.x)*k;P.z+=(b-P.z)*k;P.s=Math.hypot(P.x,P.z);for(let i=0;i<3;i++)P.c[i]+=(c[i]-P.c[i])*k;P.set=true;
 /* 등불은 머리보다 높다: 옆 등불은 옆 위에서, 뒤 등불은 거의 위에서 비춘다 */const i9=LAMP9.idle*(1-.7*P.s),to=Math.atan2(LAMP9.from[0]*i9+P.x,LAMP9.from[1]*i9+P.s*.42+P.z*.45),g9=lampOf(L);P.a=k<1&&Number.isFinite(P.a)?P.a+(to-P.a)*(1-Math.exp(-dt*6)):to;/* 빛의 각은 늘 위쪽 반원 안이라 짧은 쪽으로 돈다 */
 /* 바닥 그림자가 눕는 쪽: 늘 쓰는 방향에서 등불 반대쪽으로 각을 돌린다. 두 방향을 그냥 섞으면 서로 지워져 그림자가 짧아지고 사라진다 */const w9=Math.max(0,Math.min(1,(P.s*Math.min(1,g9)-LAMP9.turn[0])/(LAMP9.turn[1]-LAMP9.turn[0]))),n9=P.s>1e-4?1/P.s:0,sx=-P.x*n9*LAMP9.swing,sz=-P.z*n9*LAMP9.swing*.8,d0=Math.atan2(SHADE9.light[1],SHADE9.light[0]),near=v=>Math.atan2(Math.sin(v),Math.cos(v)),l9=Math.hypot(...SHADE9.light)*(1-w9)+Math.hypot(sx,sz)*w9,e9=k<1&&Number.isFinite(P.d)?1-Math.exp(-dt*4.5):1;
 let dt9=near(d0+(n9?near(Math.atan2(sz,sx)-d0)*w9*w9*(3-2*w9):0));/* 바로 뒤로 누우면 몸에 가려 양옆의 팔 그림자만 얼룩처럼 남는다 → 뒤로 누울 때는 옆으로 비낀다(지금 누운 쪽을 지킴) */const mid=Math.PI/2,aside=.96;if(Math.abs(dt9-mid)<aside){const left=e9<1?dt9-mid>(P.d>mid?-.3:.3):dt9>mid;dt9=mid+(left?aside:-aside);}
 /* 몸 그림은 카메라를 보는 납작한 판이라 똑바로 옆으로 누우면 종잇장처럼 얇아져 사라진다 → 앞이나 뒤로 조금은 눕는다(지금 누운 쪽을 지킴) */const flat=.42,ax9=Math.abs(dt9)<mid?0:Math.PI,off9=near(dt9-ax9);if(Math.abs(off9)<flat){const was=e9<1?near(P.d-ax9):0,up=Math.abs(was)<1.2&&Math.abs(was)>.05?off9>(was>0?-.15:.15):off9>=0;dt9=near(ax9+(up?flat:-flat));}
 P.d=e9<1?P.d+near(dt9-P.d)*e9:dt9;P.l=e9<1?P.l+(l9-P.l)*e9:l9;
 u.uLamp.value.set(Math.sin(P.a),Math.cos(P.a),g9*(LAMP9.idle+(1-LAMP9.idle)*P.s),LAMP9.reach*L.scale*(1/Math.abs(u.uPx.value.y))/W);u.uLampC.value.set(P.c[0],P.c[1],P.c[2],L.rt.depthTexture?1:0);}
/** 방바닥에 무늬를 덧칠하는 방이 있다(병원 보스방의 수술실 바닥은 짙은 칠이라 먼저 그린 그림자를 통째로 덮었다). 그런 칠의 마지막 차례를 찾아 그림자를 그 바로 위에 둔다. 위험 표시와 몸보다 뒤의 칠은 세지 않는다. 없으면 -1 */
const PAINTED9=new Set(['ground','hospital-architecture','arena-backdrop']);let floorTop=-1;
function paintedTo(cmds){let top=-1;for(const c of cmds){const w=c?.owner;if(!w)continue;if(w.kind==='enemy'||w.kind==='hazard')break;if(w.groundAligned===true&&PAINTED9.has(w.kind)&&c.order>top)top=c.order;}return top;}
/** 몸 그림(paint)을 그린 바로 뒤: 그림판의 크기·높이·좌우를 그대로 받아 바닥에 눕힌다 */
function shade9(L,r,W,M,eye,mr,alpha){const m=L.sh,u=m.material.uniforms,hv=Math.max(0,L.hv||0),D=SHADE9.depth*Math.max(.6,L.scale),P=L.lp,on9=P&&Number.isFinite(P.d),lx=on9?Math.cos(P.d)*P.l:SHADE9.light[0],lz=on9?Math.sin(P.d)*P.l:SHADE9.light[1],top=Math.min(W,(W/2)/Math.cos(eye)+M),R=CV.sr=CV.sr||new T.Vector3(),B=CV.sb=CV.sb||new T.Vector3(),U=CV.su=CV.su||new T.Vector3(0,1,0),X=CV.sm=CV.sm||new T.Matrix4();
 R.set(1,0,0).applyQuaternion(CV.q);R.y=0;R.normalize();B.crossVectors(U,R);/* 화면 뒤쪽 */
 u.uL.value.set(lx,lz);const x0=-W/2+Math.min(0,lx)*(top+hv),x1=W/2+Math.max(0,lx)*(top+hv),z0=Math.min(0,lz)*(top+hv)-D*(lz<0?1.5:1.1),z1=Math.max(0,lz)*(top+hv)+D*1.5;u.uB.value.set(x0,x1,z0,z1);u.uG.value.set(hv,top,M,mr<0?-1:1);u.uC.value.set(W,Math.cos(eye),D,Math.max(0,Math.log2(Math.max(1,L.rt.width*.05/W))));u.uA.value=alpha;u.tM.value=L.rt.texture;
 X.makeBasis(R,B,U);m.quaternion.setFromRotationMatrix(X);m.position.set(L.x,L.h+SHADE9.lift,L.y).addScaledVector(R,(x0+x1)/2).addScaledVector(B,(z0+z1)/2);m.scale.set(x1-x0,z1-z0,1);m.renderOrder=floorTop<0?-1:floorTop+.5;if(m.parent!==r.scene){m.removeFromParent();r.scene.add(m);}m.visible=alpha>.01;}
/** 표의 deep: 진짜 입체 보스의 점마다 실제 깊이를 써서 영웅과 앞뒤로 가려지게 한다(값은 영웅 쪽을 먼저 보이게 뒤로 미는 칸 수). 카드 인형은 납작해서 쓰지 않는다 */
const deepOf=L=>{const d=KINDS[L.id].deep;return !L.card&&typeof d==='number'&&Number.isFinite(d)?d:null;};
/** 표의 deepBack(deep 과 함께): 몸 가운데보다 이 칸 수 넘게는 뒤로 밀지 않는다. 몸을 크게 젖히는 보스의 목이 바로 뒤에 선 조형물에 가려 구멍 나 보이는 것을 막는다 */
const backOf=L=>{const b=KINDS[L.id].deepBack;return typeof b==='number'&&Number.isFinite(b)&&b>=0?{DBACK9:b.toFixed(3)}:{};};
/** 표의 vivid: 물든 자리의 빛깔을 방의 채도 거르개에서 얼마나 지킬지(0~1, 안 적으면 .45) */
const vividOf=L=>{const v=KINDS[L.id].vivid;return v===undefined?.45:typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;};
/** R4350(사용자 2026-12-31 "몹·보스 모두 빼기"): 몸 둘레의 먹선과 바깥 한지빛 테를 안 그린다. 표의 ring 값은 되돌릴 때 쓴다. 편이 된 손님(~g)의 푸른 테는 편을 알리는 표지라 남긴다 */
const bare9=L=>!L.id.endsWith('~g')&&window.__STORYWORLD_MOB_INK_R3585__?.outline?.()!==true;
function cardMat(L){const deep=deepOf(L)!==null,bare=bare9(L)?0:1;return new T.ShaderMaterial({vertexShader:CVS,fragmentShader:CFS,...(deep?{defines:{DEEP9:1,...backOf(L)}}:{}),transparent:true,depthTest:deep,depthWrite:false,side:L.card?T.DoubleSide:T.FrontSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,toneMapped:false,
  uniforms:{uOv:{value:new T.Vector3(0,1,-1)},uBx:{value:new T.Vector4(0,0,1,1)},uHb:{value:L.hb||(L.hb=new T.Vector4())},uHz:{value:L.hd||(L.hd=new T.Vector4())},uMb:{value:L.mb||(L.mb=[none9(),none9()])},uMz:{value:L.mz||(L.mz=[new T.Vector4(),new T.Vector4()])},tM:{value:L.rt.texture},uPx:{value:new T.Vector2()},uF:{value:new T.Vector4(1,1,1,0)},uHue:{value:new T.Vector2(1,0)},uDye:{value:new T.Vector4(1,1,1,0)},uFc:{value:new T.Vector4(9,9,1,1)},uA:{value:1},uR:{value:2.35*(KINDS[L.id].ring?.[0]||1)},uS:{value:new T.Vector2(0,.18)},uInk:{value:new T.Vector4(...(KINDS[L.id].ring?[KINDS[L.id].ring[1]/255,KINDS[L.id].ring[2]/255,KINDS[L.id].ring[3]/255,KINDS[L.id].ring[4]*bare]:[12/255,9/255,10/255,.78*bare]))},uPap:{value:L.id.endsWith('~g')?new T.Vector4(112/255,164/255,1,.72)/* 손님은 편이 같은 줄 알게 2D 귀환 전우처럼 코발트 테 */:new T.Vector4(206/255,198/255,182/255,.27*bare)},uTone:{value:new T.Vector3(1,1,1)},uRim:{value:new T.Vector4(1,.93,.82,0)},uGlow:{value:new T.Vector4(.95,.24,.1,0)},tD:{value:L.rt.depthTexture||null},uEdge:{value:new T.Vector4(KINDS[L.id].edge||0,.002,1.15,KINDS[L.id].hot?1:0)},uLamp:{value:new T.Vector4(-.6,.8,0,0)},uLampC:{value:new T.Vector4(1,.95,.86,L.rt.depthTexture?1:0)},uVi:{value:vividOf(L)},uGl:{value:new T.Vector2(0,1)},uWv:{value:new T.Vector4(.5,.5,.1,.1)},uWn:{value:0},...(deep?{uDp:{value:new T.Vector4()},uDq:{value:new T.Vector4()},uDr:{value:0},uHr:{value:new T.Vector4()},uHd:{value:new T.Vector4()}}:{})}});}
/** 카드 인형이 다른 원화로 바뀌거나 좌우를 뒤집는 순간: 방금까지의 그림을 밑에 깔아 두고 새 그림을 그 위에 바로 그린다. 두 그림이 섞여 흐려지지 않고, 지나간 자리만 옅게 남는다 */
function swap9(L,dt,gd=dt){if(L.gn9>0)L.gn9-=gd;const A=L.A,sig=A.set+(A.mirror<0?'-':'+'),q=L.quad;if(L.sig&&L.sig!==sig&&q.visible&&dt>0){if(!L.gh){L.rt2=board();L.gh=new T.Mesh(q.geometry,cardMat(L));L.gh.name='r1590-boss3d-ghost';host9(L.gh);}
  const old=L.rt,g=L.gh.material.uniforms,u=q.material.uniforms;L.rt=L.rt2;L.rt2=old;for(const k of ['uPx','uF','uHue','uTone','uDye','uFc','uRim','uGlow','uLamp','uLampC','uWv'])g[k].value.copy(u[k].value);g.uWn.value=u.uWn.value;if(sig.slice(-1)!==L.sig.slice(-1))u.uWv.value.x=1-u.uWv.value.x;g.tM.value=old.texture;u.tM.value=L.rt.texture;L.gh.position.copy(q.position);L.gh.quaternion.copy(q.quaternion);L.gh.scale.copy(q.scale);L.gh.renderOrder=q.renderOrder-.01;if(!(L.gn9>0)){L.ga=.78;L.gn9=.1;}/* 60장 화면에서 두 장이면 사라진다: 두 몸이 겹쳐 보이지 않게. 한 휘두름(.1초) 안에 그림이 또 바뀌면 새 잔상을 남기지 않는다(R2655) */}L.sig=sig;}
/** 영웅이 보스보다 카메라에 가까이 섰나. 카드는 깊이를 재지 않고 맨 위에 붙으므로, 그대로 두면 앞에 선 영웅을 보스의 다리가 덮는다.
 *  앞에 섰을 때만 영웅 바로 뒤 깊이로 재서 영웅 몸이 카드를 가리게 한다. 영웅 둘레 밖에서는 깊이를 0 으로 적어 벽과 가구가 보스를 자르지 않고, 영웅 발 아래쪽은 바닥보다 조금 앞에 두어 바닥에도 잘리지 않는다 */
const HERO9={on:.3,off:.18,back:.55,wide:1.5,low:.7,high:2.8,lift:.02,sideOn:-.16,sideOff:-.24,thin:[.85,1.6,.35]};
/** 나란히 섰을 때 영웅 위에 겹치는 세기: 표에 over(0~.9)를 적은 보스는 허리부터 그 세기로, 적지 않으면 가슴 위에만 옅게 */
const thinOf=K=>typeof K?.over==='number'&&K.over>0?[.45,1.1,Math.min(.9,K.over)]:HERO9.thin;
function ahead9(L,r,cam,dt){let p=null;try{p=player;}catch(_){}const V=CV.h||(CV.h=[0,1,2,3].map(()=>new T.Vector3())),f=V[0].set(0,0,-1).applyQuaternion(CV.q);f.y=0;f.normalize();const pl=L.hz9||(L.hz9={b:HERO9.back,w:0,on:false}),was=pl.on;pl.on=false;
 const near=p&&p.visible!==false?-((Number(p.x)-L.x)*f.x+(Number(p.y)-L.y)*f.z):NaN;L.front=near>(L.front?HERO9.off:HERO9.on);L.side=!L.front&&near>(L.side?HERO9.sideOff:HERO9.sideOn);if(!L.front&&!L.side)return false;
 const [tb,tw]=behind9(L,r,f,near,p),k9=was&&dt>0?1-Math.exp(-dt*ORDER9.rate):1;pl.b+=(tb-pl.b)*k9;pl.w+=(tw-pl.w)*k9;if(Math.abs(pl.w-tw)<1e-3)pl.w=tw;if(Math.abs(pl.b-tb)<1e-4)pl.b=tb;pl.on=true;
 const at=(v,back,h)=>v.set(Number(p.x)+f.x*back,L.h+h,Number(p.y)+f.z*back).project(cam),z=v=>v.z*.5+.5,a=at(V[1],pl.b,HERO9.lift),x=a.x,y=a.y,d=z(a),b=at(V[2],pl.b-1,HERO9.lift),c=at(V[3],pl.b,HERO9.lift+1),up=(d-z(c))/(c.y-y)*pl.w,top=at(V[3],0,HERO9.high).y,half=HERO9.wide*2*(cam.zoom||1)/(cam.right-cam.left);
 const foot=at(V[3],0,0).y,[h0,h1,k]=thinOf(KINDS[L.id]);L.ho?.set(at(V[3],0,h0).y,at(V[3],0,h1).y,k);L.hd.set(d,y,(d-z(b))/(y-b.y),up);L.hb.set(x-half,foot-HERO9.low*2*(cam.zoom||1)/(cam.top-cam.bottom),x+half,top);if([d,y,L.hd.z,up,x,foot,top].every(Number.isFinite))return true;return pl.on=L.front=L.side=false;}
// ── 다른 몹과의 앞뒤(R2604) ── 전에는 영웅 둘레 네모 안에서만 보스의 깊이를 재고 밖에서는 늘 맨 위에 그려서, 깊이를 적는 다른 몸(엔진의 2D 몸·새 3D 몹)과 뒤쪽 벽이 네모 금을 따라 반듯하게 잘려 보였다. 이제 앞뒤를 하나로 정한다:
//  보스보다 앞에 선 2D 몸은 제 네모(그림 크기)를 하나씩 더 받아 어디서나 보스 앞에, 뒤에 선 것은 영웅 네모의 깊이를 영웅과 그것 사이로 당겨 어디서나 보스 뒤에. 앞에 선 3D 몹은 차례가 뒤라 본디 보스 위에 그려진다.
//  gap·body·wall: 2D 판·3D 몸·벽 앞에 남기는 틈(칸), far·wide: 이만큼 뒤·옆까지 본다, cap·min: 깊이를 재는 판이 영웅 뒤로 물러나는 끝과 가장 가까운 끝, back·foot: 앞에 선 2D 몸의 판이 그 몸보다 뒤로·발밑으로 나가는 만큼, push: 보스 뒤에 선 몹의 곧은 판을 영웅에게서 더 물리는 만큼, rate: 옮겨 가는 빠르기
const ORDER9=Object.freeze({gap:.06,body:.4,wall:.04,far:2.2,wide:2.3,cap:1.1,min:.12,back:.05,foot:.1,push:.3,rate:9}),STAND=[],BOX9=[0,0,0,0],none9=()=>new T.Vector4(2,2,-2,-2);
/** 이번 장면에 깊이를 적는 엔진의 2D 몸(2층에 카메라를 보고 선 판): 자리와 화면 네모(px) */
function stands(cmds){STAND.length=0;for(let i=0;i<cmds.length;i++){const c=cmds[i];if(c?.spatialRole!=='body'||c.kind!=='image')continue;const o=c.owner,k=o&&o.kind;if(k!=='enemy'&&k!=='prop'&&k!=='hero'||!Number.isFinite(o.x+o.y)||(c.style?.globalAlpha??1)<.98||!boxed(c.points))continue;STAND.push({c,x:o.x,y:o.y,h:Number(o.renderHeight)||0,prop:k==='prop',hero:k==='hero',a:0});}}
function boxed(p){if(!Array.isArray(p)||p.length<3)return false;const B=BOX9;B[0]=B[1]=Infinity;B[2]=B[3]=-Infinity;for(let i=0;i<p.length;i++){const q=p[i];if(!q||!Number.isFinite(q[0]+q[1]))return false;if(q[0]<B[0])B[0]=q[0];if(q[0]>B[2])B[2]=q[0];if(q[1]<B[1])B[1]=q[1];if(q[1]>B[3])B[3]=q[1];}return B[2]>B[0]&&B[3]>B[1];}
const mine9=(L,s)=>L.rows9?.includes(s.c);
/** 영웅 네모 안에서 보스를 잴 깊이 판: [영웅 뒤 몇 칸, 서 있는 정도(0 같은 깊이, 1 똑바로 선 몸과 나란히)] */
function behind9(L,r,f,near,p){const O=ORDER9,px=Number(p.x),py=Number(p.y),cap=Math.min(O.cap,Math.max(HERO9.back,near)),gap=(x,y)=>(x-px)*f.x+(y-py)*f.z,lat=(x,y)=>(y-py)*f.x-(x-px)*f.z,side=(x,y)=>Math.abs(lat(x,y)),rear=(x,y)=>(x-L.x)*f.x+(y-L.y)*f.z>0;let lim=Infinity,tall=Infinity;
 for(const s of STAND){if(mine9(L,s)||side(s.x,s.y)>=HERO9.wide+O.wide||!s.prop&&!rear(s.x,s.y)||s.hero&&Math.hypot(s.x-px,s.y-py)<.05)continue;const q=s.c.owner.r83DoorPlane;
  if(!q){const g=gap(s.x,s.y);if(g>0&&g<HERO9.back+O.gap+.01)lim=Math.min(lim,g-O.gap);continue;}
  // 곧게 선 판(R1689 가 영웅 바로 뒤로 당긴 몹, 벽을 따라 선 가구): 보스도 곧은 판으로 재고, 몹의 판은 보스 판 바로 뒤로 물린다(제 발 자리보다 더 물리지는 않는다)
  const a=gap(q.ax,q.ay),b=gap(q.bx,q.by),u=lat(q.ax,q.ay),v=lat(q.bx,q.by),at=t=>a+(b-a)*(Math.abs(v-u)<1e-6?0:Math.max(0,Math.min(1,(t-u)/(v-u))));let g=Infinity;const c=lat(L.x,L.y);for(const t of [0,c,c-.9,c+.9]){const z=at(t);if(z>0)g=Math.min(g,z);}if(!(g<O.far))continue;
  if(!s.prop&&!q.r2604){const k=Math.min(gap(s.x,s.y),g+O.push)-g;if(k>0){s.c.owner.r83DoorPlane={ax:q.ax+f.x*k,ay:q.ay+f.z*k,bx:q.bx+f.x*k,by:q.by+f.z*k,r2604:true};g+=k;}}
  tall=Math.min(tall,g-O.gap);}
 let near9=null;try{for(const e of room.enemies){if(!e||String(e.id)===L.eid||!Number.isFinite(e.x+e.y))continue;const g=gap(e.x,e.y);if(g>0&&g<O.far&&rear(e.x,e.y)&&side(e.x,e.y)<O.wide)(near9||(near9=new Map())).set(String(e.id),g);}}catch(_){}
 if(near9)for(const o of r.scene.children){const i=o.visible?o.name.indexOf('mob3d:'):-1,g=i>0?near9.get(o.name.slice(i+6)):undefined;if(g!==undefined)tall=Math.min(tall,g-O.body);}
 const w=L.wl||(L.wl={x:NaN,y:NaN,n:0,g:Infinity});if(!(Math.hypot(px-w.x,py-w.y)<.06)||++w.n>12){w.x=px;w.y=py;w.n=0;w.g=Infinity;try{if(typeof explorationBlocked==='function')look:for(let g=.25;g<=2;g+=.25)for(const b of [0,-.9,.9])if(explorationBlocked(px+f.x*g-f.z*b,py+f.z*g+f.x*b,.05)){w.g=g-.25-O.wall;break look;}}catch(_){w.g=Infinity;}}
 tall=Math.min(tall,w.g);const up=tall<Infinity?1:0;return [Math.max(O.min,Math.min(up?cap:HERO9.back,lim,tall)),up];}
/** 보스보다 앞에 선 2D 몸(많아야 둘, 옆으로 가까운 차례): 그 그림 네모 안에서는 그 몸 바로 뒤 깊이로 보스를 잰다 */
function front9(L,r,cam,W){const O=ORDER9,B=L.mb;for(const b of B)b.set(2,2,-2,-2);if(!STAND.length)return false;const V=CV.h||(CV.h=[0,1,2,3].map(()=>new T.Vector3())),f=V[0].set(0,0,-1).applyQuaternion(CV.q);f.y=0;f.normalize();
 const H=r.projection.height,wide=H*(cam.right-cam.left)/(cam.top-cam.bottom),pick=[null,null];if(!(H>0&&wide>0))return false;
 for(const s of STAND){if(s.prop||mine9(L,s)||s.hero)continue;const m=-((s.x-L.x)*f.x+(s.y-L.y)*f.z);if(!(m>0))continue;const a=Math.abs((s.y-L.y)*f.x-(s.x-L.x)*f.z);if(pick[1]&&a>=pick[1].a||a>W*.5+4||!boxed(s.c.points)||a>W*.5+(BOX9[2]-BOX9[0])*(cam.right-cam.left)/(cam.zoom||1)/wide*.5)continue;s.a=a;if(!pick[0]||a<pick[0].a){pick[1]=pick[0];pick[0]=s;}else if(!pick[1]||a<pick[1].a)pick[1]=s;}
 let n=0;for(const s of pick){if(!s)continue;boxed(s.c.points);const q=s.c.owner.r83DoorPlane,X=q?(q.ax+q.bx)/2:s.x,Y=q?(q.ay+q.by)/2:s.y,at=(v,back,h)=>v.set(X+f.x*back,s.h+h,Y+f.z*back).project(cam),z=v=>v.z*.5+.5,e=at(V[1],O.back,q?-O.foot:0),d=z(e),t=at(V[2],O.back,1-O.foot),w=q?(d-z(t))/(t.y-e.y):0,y=q?e.y:at(V[2],0,-O.foot).y,c=at(V[3],0,-O.foot),cy=c.y,cz=z(c),g=at(V[3],-1,-O.foot),k=(cz-z(g))/(cy-g.y);if(![d,y,k,w].every(Number.isFinite))continue;L.mz[n].set(d,y,k,w);B[n++].set(BOX9[0]/wide*2-1,1-BOX9[3]/H*2,BOX9[2]/wide*2-1,1-BOX9[1]/H*2);}
 return n>0;}
/** 이 보스를 깊이로 재야 하나(영웅이나 다른 몸이 앞에 섰나) */
function order9(L,r,cam,W,dt){const h=ahead9(L,r,cam,dt),m=front9(L,r,cam,W);if(!h)L.hb.set(2,2,-2,-2);return h||m;}
const gone=L=>{if(L.quad)L.quad.visible=false;if(L.sh)L.sh.visible=false;if(L.ov)L.ov.visible=false;if(L.gh)L.gh.visible=false;L.ga=0;};
/** 그림판에 한 장 그리기(렌더러 상태는 그대로 돌려놓는다) */
function shoot(L,R){const rt=R.getRenderTarget(),ca=R.getClearAlpha(),ac=R.autoClear;CV.c=CV.c||new T.Color();R.getClearColor(CV.c);try{R.setRenderTarget(L.rt);R.setClearColor(0,0);R.autoClear=true;R.clear(true,true,false);R.render(L.bs,L.cam);}finally{R.setRenderTarget(rt);R.setClearColor(CV.c,ca);R.autoClear=ac;}}
/** 엔진이 2D 몸 그림에 건 거르개(brightness·contrast·saturate·grayscale·hue-rotate)를 그대로 옮긴다 */
function hueOf(f,out){let a=0;for(const m of String(f||'').matchAll(/hue-rotate\((-?[\d.]+)(deg|rad|turn)?\)/g))a+=Number(m[1])*(m[2]==='rad'?1:m[2]==='turn'?TAU:Math.PI/180);return Number.isFinite(a)&&Math.abs(Math.sin(a/2))>1e-4?out.set(Math.cos(a),Math.abs(Math.sin(a))>1e-6?Math.sin(a):1e-6):out.set(1,0);}
function filterOf(f,out){let b=1,c=1,s=1,g=0;for(const m of String(f||'').matchAll(/(brightness|contrast|saturate|grayscale)\(([\d.]+)(%?)\)/g)){const v=Number(m[2])*(m[3]?.01:1);if(!Number.isFinite(v))continue;if(m[1]==='brightness')b*=v;else if(m[1]==='contrast')c*=v;else if(m[1]==='saturate')s*=v;else g=Math.max(g,Math.min(1,v));}
 return out.set(Math.min(3,b),Math.min(3,c),Math.min(3,s),g);}
/** 공격 준비 예고빛: 2D 보스 몸에 칠하는 붉은빛(R1564b 양 × 번쩍임 세기 설정)을 같은 값으로 받는다 */
/** 표의 glow(0~1, 안 적으면 0): 화로·눈·심장·신호처럼 스스로 빛나는 자리를 방의 어둠에서 지키고 둘레로 번지게 한다(R1836). 숨 쉬듯 일렁이고, 큰 공격을 모을 때 밝아졌다가 쓰러지면 꺼진다 */
const emitOf=L=>{const v=KINDS[L.id].glow;return typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;};
function emit(L,u,px,dt){const g=emitOf(L);if(!g){if(u.uGl.value.x)u.uGl.value.x=0;return;}const dead=L.deadAt!=null,m=L.act&&!dead?L.A?.cur?.m:null,el=L.A?.t||0,w=m?.hit?(el<m.hit?Math.max(0,Math.min(1,el/m.hit)):Math.max(0,1-(el-m.hit)/.45)):0,k=1-Math.exp(-Math.max(0,Math.min(.1,dt||0))*(dead?2.6:14));
 L.gw=(L.gw??0)+(w*w*(3-2*w)-(L.gw??0))*k;L.gd=(L.gd??1)+((dead?0:1)-(L.gd??1))*k;const t=L.gt=(L.gt||0)+Math.max(0,Math.min(.1,dt||0)),p=1+.07*Math.sin(t*2.3+L.id.length)+.035*Math.sin(t*5.9);u.uGl.value.set(Math.min(1.6,g*L.gd*(p+.42*L.gw)),px);}
function glowOf(id){try{const e=id!=null&&enemyById(id);if(!e||window.__STORYWORLD_HIT_IMPACT_R1553__?.inspect?.().prefs?.white===false)return 0;const g=window.__STORYWORLD_CLUTCH_R1564B__?.glow?.(e)||0,f=Number(window.__STORYWORLD_FEEL_R1421__?.flash?.());return Math.max(0,Math.min(.6,g*(Number.isFinite(f)?Math.max(0,Math.min(1,f)):1)));}catch(e){fail(e);return 0;}}
/** 발밑 등불빛: 2D 몹이 받는 것(R451 빛 × R453 몸 맞춤 — 밝기·색·채도·왼쪽 위 테 빛)을 같은 값으로 받는다 */
function light(L,u){let l=null,N=null;try{const R=window.__STORYWORLD_LOCAL_LIGHT_R451__;N=window.__STORYWORLD_ACTOR_TONE_R453__;if(N&&R?.owns?.()&&N.prefs().on)l=R.lightAt(L.x,L.y);}catch(e){fail(e);}
 if(!l){u.uTone.value.set(1,1,1);u.uRim.value.w=0;return;}
 const t=N.toneOf(l),g=1/2.2;u.uTone.value.set(t[0]**g,t[1]**g,t[2]**g);u.uF.value.z*=N.satOf('enemy',l);const mx=Math.max(l[0],l[1],l[2],1e-3),lit=Math.max(0,Math.min(1,((l[0]+l[1]+l[2])/3-.7)/.6));
 u.uRim.value.set(.6+.4*l[0]/mx,.93*(.6+.4*l[1]/mx),.82*(.6+.4*l[2]/mx),N.prefs().rim?.045+.06*lit:0);}
// 2D 원화는 게임 카메라(내려보는 각 30도)보다 낮은 눈높이에서 그려져 있다. 같은 눈높이로 그려야 두건 정수리가 아니라 앞모습이 보이고 2D 몹 옆에 자연스럽게 선다.
const EYE=18*Math.PI/180,MID0=1.12;
const CV={p:null,q:null,c:null,up:null,e:null,q2:null};
/** R3158 표의 wide 칸 {동작:[[시작, 끝, 폭(m)] …]}: 높이 뛰거나 팔·사슬을 멀리 뻗는 동안만 그림판을 넓혀 몸이 가장자리에서 일자로 잘리지 않게 한다. 왼쪽 거울(…m)은 제 것이 없으면 원래 동작의 것을 쓴다 */
function wideOf(K,n,t){let v=0;const w=K.wide&&n?K.wide[n]||K.wide[n.replace(/m$/,'')]:0;if(w)for(const q of w)if(t>=q[0]&&t<=q[1]&&q[2]>v)v=q[2];return v;}
/** 그림판 폭: 가만히 있을 때는 몸에 꼭 맞게(또렷하게), 칼을 크게 휘두를 때만 넓힌다. 뼈 끝점들이 화면에서 가운데로부터 얼마나 먼지로 정한다 */
/** R4094 그림판에서 그릴 자리(왼쪽·아래·오른쪽·위, 0~1). 팔을 크게 뻗으면 정사각 그림판이 커지지만 뻗지 않은 쪽은 비어 있다. e: 뻗은 점들의 범위(칸), t: 몸 기본 크기, b: 지금 그림판 크기, pad: 살·먹선·빛무리 여유, n: 판 한 변의 화면 점 수(모서리를 점에 맞춰 그림이 옛 자리에서 밀리지 않게) */
function crop9(e,t,b,pad,n=0){const u=(v,up)=>{let q=v/b+.5;if(n>0)q=(up?Math.ceil(q*n-1e-6):Math.floor(q*n+1e-6))/n;return Math.max(0,Math.min(1,q));};if(!e||!(b>0)||!e.every(Number.isFinite))return [0,0,1,1];const h=t/2+.15;/* 몸이 기본 자리를 살짝 넘는 보스까지 */return [u(Math.min(e[0]-pad,-h)),u(Math.min(e[1]-pad,-h)),u(Math.max(e[2]+pad,h),1),u(Math.max(e[3]+pad,h),1)];}
const CROP9=.85;/* 몸이 뻗는 뼈의 반대쪽으로 나가는 보스 넷까지 다 드는 여유(qa/r4094/crop-fit) */
function boxOf(L){const K=KINDS[L.id],full=K.box||BOX;const e9=[0,0,0,0];if(!K.tight)return full;const A=L.A,B=A.X.blade,mid=K.mid||MID0;let m=0;CV.b=CV.b||new T.Vector3();const cs=Math.cos(CAM_YAW),sn=Math.sin(CAM_YAW),at=(b,p)=>{if(p)CV.b.fromArray(p).applyMatrix4(b.matrixWorld);else CV.b.setFromMatrixPosition(b.matrixWorld);const o=L.g.position,x=(CV.b.x-o.x)/L.scale,y=(CV.b.y-o.y)/L.scale-mid,z=(CV.b.z-o.z)/L.scale;const X9=x*cs-z*sn,Y9=y*.951-(x*sn+z*cs)*.309;e9[0]=Math.min(e9[0],X9);e9[1]=Math.min(e9[1],Y9);e9[2]=Math.max(e9[2],X9);e9[3]=Math.max(e9[3],Y9);m=Math.max(m,Math.abs(X9),Math.abs(Y9));};
 if(B&&A.bones[B.b])at(A.bones[B.b],B.q);for(const n in A.X.tails||{})if(A.bones[n])at(A.bones[n],A.X.tails[n]);for(const n in A.X.reach||{})if(A.bones[n])at(A.bones[n],A.X.reach[n]);const wide=wideOf(K,A.cur?.name,A.t),want=Math.max(K.tight,Math.min(full,2*(m+.34)),wide);L.bx=!(L.bx>0)||want>L.bx?want:L.bx+(want-L.bx)*.06;
 /* 표가 따로 넓힌 동작은 무엇이 뻗는지 모르니 전부 그린다. 줄 때는 그림판처럼 천천히 */const k=L.e9;if(wide>K.tight)e9.fill(NaN);if(k&&k.every(Number.isFinite)&&!(wide>K.tight))for(let i=0;i<4;i++)if(i<2?e9[i]>k[i]:e9[i]<k[i])e9[i]=k[i]+(e9[i]-k[i])*.06;L.e9=e9;return L.bx;}
/** over 칸의 b 는 뼈 이름 하나이거나 여럿(두 손과 손가락, 손목의 끈). 꼭짓점마다 그 뼈들에 붙은 몫을 미리 더해 둔다 */
function overMark(mesh,o){const g=mesh.geometry,a=g.attributes.skinIndex,w=g.attributes.skinWeight,B=new Set([].concat(o.b)),on=mesh.skeleton.bones.map(b=>B.has(b.name)),q=new Float32Array(a.count);for(let i=0;i<a.count;i++){let k=0;for(let j=0;j<4;j++)if(on[a.getComponent(i,j)])k+=w.getComponent(i,j);q[i]=Math.min(1,k);}g.setAttribute('aOver9',new T.BufferAttribute(q,1));}
/** 모델의 over 칸 = {b: 뼈, d: 당기는 거리(m), at: {동작: [당기기 시작, 다 당김, 놓기 시작, 다 놓음](초)}}: deep 보스의 칼이 닿는 순간 앞에 선 영웅 뒤로 숨지 않게 그 뼈의 살만 보는 쪽으로 당겨 깊이를 잰다 */
function over9(L,u,dt){const o=L.X.over,s=L.mesh.skeleton;if(L.oi===undefined)L.oi=s?s.bones.findIndex(b=>b.name===[].concat(o.b)[0]):-1;const w=L.A.cur&&o.at?.[L.A.cur.name],t=L.A.t;const ss=(a,b)=>{const k=Math.max(0,Math.min(1,(t-a)/Math.max(1e-3,b-a)));return k*k*(3-2*k);};const v=w&&L.oi>=0?o.d*Math.min(ss(w[0],w[1]),1-ss(w[2],w[3])):0,p=u.uOver9.value.y,c=20*Math.max(0,Math.min(.1,dt||0));u.uOver9.value.set(L.oi,p+Math.max(-c,Math.min(c,v-p)));/* 빨라진 휘두름(R2655)에서도 당김은 한 장면에 .34 m 를 넘지 않는다 */}
/** 납작한 무기(가위·부채·고리)는 어느 쪽에서 봐도 넓은 면이 보이게 제 축(날 방향)으로 돌린다. 모델의 flat 칸 = [{b: 뼈, z: 날 방향, n: 넓은 면이 보는 쪽(둘 다 그 뼈의 축), m: 이만큼(0~1)만 보이면 더 돌리지 않음(휜 칼)}]. 앞뒤가 같은 무기라 가까운 쪽으로 돈다 */
function flat9(L){const F=L.X?.flat;if(!F||L.card)return;const c=CV.q2;for(const f of F){const b=L.A.bones[f.b];if(!b)continue;b.updateWorldMatrix(true,false);const q=CV.f0||(CV.f0=new T.Quaternion()),d=CV.f1||(CV.f1=new T.Vector3()),n=CV.f2||(CV.f2=new T.Vector3()),v=CV.f3||(CV.f3=new T.Vector3()),k=CV.f4||(CV.f4=new T.Vector3());b.getWorldQuaternion(q);k.fromArray(f.z||[0,0,1]).normalize();d.copy(k).applyQuaternion(q);n.fromArray(f.n||[0,1,0]).applyQuaternion(q);v.set(0,0,1).applyQuaternion(c);v.addScaledVector(d,-v.dot(d));if(!(v.lengthSq()>.01))continue;/* 날 끝이 똑바로 보는 사람을 향하면 그대로 */v.normalize();let a=Math.atan2(CV.f5.copy(n).cross(v).dot(d),n.dot(v));if(a>Math.PI/2)a-=Math.PI;else if(a<-Math.PI/2)a+=Math.PI;if(f.m){const c9=Math.acos(Math.min(1,f.m));a=Math.abs(a)<=c9?0:a-Math.sign(a)*c9;}if(Number.isFinite(a)&&a)b.quaternion.multiply(q.setFromAxisAngle(k,a));}}
/** 영웅 둘레 창(deep 을 적은 보스만): 넓게 뻗은 가닥·치마·고리가 영웅보다 앞에 나와 몸을 덮으면, 셰이더가 영웅 둘레만 옅게 그린다. 여기서는 영웅 몸 가운데(발에서 HEROY 칸 위)가 그림판의 어디에, 얼마나 깊이 있는지를 넘긴다 */
const HEROY=.65,HEROW=.78,HEROH=1.22;
/** 표의 veil(0~1): 그 창의 세기. 사람만 한 보스는 창이 몸 전체를 지우므로 작게 적는다(엔진도 영웅을 덮은 몹을 이미 옅게 한다). 안 적으면 .8 */
const veilOf=L=>{const v=KINDS[L.id].veil;return typeof v==='number'&&v>=0&&v<=1?v:.8;};
function hero9(L,u,q,W,el){const p=typeof player==='object'&&player,h=u.uHr.value,d=u.uHd.value;if(!(p&&p.hp>0&&Number.isFinite(p.x+p.y))){h.set(0,0,0,0);d.set(0,0,0,0);return;}
 const v=CV.h0||(CV.h0=new T.Vector3()),a=CV.h1||(CV.h1=new T.Vector3());v.set(p.x,L.h+HEROY,p.y).sub(q.position);const x=v.dot(a.set(1,0,0).applyQuaternion(CV.q)),y=v.dot(a.set(0,1,0).applyQuaternion(CV.q)),z=-v.dot(a.set(0,0,1).applyQuaternion(CV.q));
 h.set(x/W+.5,y/W+.5,HEROW/W,HEROH*Math.cos(el)/W);d.set(z,y,Math.tan(el),veilOf(L));}
// ── 영웅이 비치는 창(R1849) ── 전에는 보스가 영웅 앞에 서면 몸이 통째로 반쯤 비쳐(R110·R1685) 큰 동작이 귀신처럼 흐려졌다. 새 3D 보스는 몸을 진하게 두고 영웅이 있는 자리에만 작은 창을 낸다.
//  open: 보스가 영웅보다 이만큼(칸) 앞에 나오면 열리기 시작해 다 열리는 거리, core: 가장 세게 비치는 정도, side: 나란히 서도 보스 몸 너비 안(키 1 m 에 이만큼부터 옅어져 이만큼에서 닫힘)이면 여는 몫, size: 창의 반너비·반높이(칸), rate: 여닫는 빠르기
const SEE9=Object.freeze({open:[.1,.45],core:.80,side:[.55,.85,.66],size:[.46,.84],rate:7});
function see9(L,q,W,mr,dead,dt){const u=q.material.uniforms,p=typeof player==='object'&&player;let to=0;
 if(!dead&&p&&p.hp>0&&p.visible!==false&&Number.isFinite(p.x+p.y)){const v=CV.h0||(CV.h0=new T.Vector3()),a=CV.h1||(CV.h1=new T.Vector3());v.set(p.x,L.h+HEROY,p.y).sub(q.position);const x=v.dot(a.set(1,0,0).applyQuaternion(CV.q))/(W*mr)+.5,y=v.dot(a.set(0,1,0).applyQuaternion(CV.q))/W+.5,d=(L.x+L.y-p.x-p.y)*Math.SQRT1_2,w=Math.abs(L.x-L.y-p.x+p.y)*Math.SQRT1_2/L.scale,g=x9=>{x9=Math.max(0,Math.min(1,x9));return x9*x9*(3-2*x9);},f=Math.max(g((d-SEE9.open[0])/(SEE9.open[1]-SEE9.open[0])),g((d+.3)/.3)*(1-g((w-SEE9.side[0])/(SEE9.side[1]-SEE9.side[0])))*SEE9.side[2]);
  u.uWv.value.set(x,y,SEE9.size[0]/W,SEE9.size[1]/W);if(x>-.05&&x<1.05&&y>-.05&&y<1.05)to=Math.max(0,SEE9.core-(deepOf(L)!==null?veilOf(L)*.5:0))*f;}
 const n=u.uWn.value;u.uWn.value=dt>0?n+Math.max(-dt*SEE9.rate,Math.min(dt*SEE9.rate,to-n)):to;}
function paint(L,r,filter,alpha,dt=0,dead=false){/* R4509 제 모습을 지우는 보스 */if(!dead)alpha*=window.__STORYWORLD_BOSS_TRAIT_R4448__?.veil?.(L.eid)??1;if(L.card){const c=clock(),gd=Math.max(dt,Math.max(0,Math.min(100,c-(L.gT??c)))/1000);L.gT=c;L.ga=Math.max(0,L.ga-gd/.048);swap9(L,dt,gd);}/* 잔상은 화면 시간으로 센다: 센 한 대로 느려진 장면에서 앞 그림이 열몇 장씩 남아 몸이 둘로 보였다(R4168) */const cam=r.camera,R=r.renderer,q=L.quad;CV.p=CV.p||new T.Vector3();CV.up=CV.up||new T.Vector3();CV.q=CV.q||new T.Quaternion();CV.q2=CV.q2||new T.Quaternion();CV.e=CV.e||new T.Euler(0,0,0,'YXZ');
 cam.updateMatrixWorld();cam.getWorldQuaternion(CV.q);const upp=(cam.top-cam.bottom)/(cam.zoom||1)/r.projection.height,MID=KINDS[L.id].mid||MID0,W=boxOf(L)*L.scale,pr=Math.min(2,R.getPixelRatio()||1),px=W/upp;
 const want=Math.min(KINDS[L.id].max||MAXRT,Math.max(128,Math.ceil((KINDS[L.id].tight?px/L.bx*Math.max(KINDS[L.id].tight,5.):px)*pr*(L.ss||2)/32)*32));if(Math.abs(want-L.rt.width)>31)L.rt.setSize(want,want);
 L.g.updateMatrixWorld(true);CV.up.set(0,0,1).applyQuaternion(CV.q);const el=Math.asin(Math.max(-1,Math.min(1,CV.up.y))),yaw=Math.atan2(CV.up.x,CV.up.z),eye=Math.min(EYE,el);CV.q2.setFromEuler(CV.e.set(-eye,yaw,0,'YXZ'));if(L.X.flat){CV.f5=CV.f5||new T.Vector3();flat9(L);L.g.updateMatrixWorld(true);}const up9=L.h+(L.hv||0),mr=L.card?L.A.mirror:1;CV.p.set(L.x,up9+MID*L.scale,L.y);/* 눈높이를 낮춰도 발은 제자리 */CV.up.set(0,1,0).applyQuaternion(CV.q);q.position.copy(CV.p).addScaledVector(CV.up,MID*L.scale*(Math.cos(eye)-Math.cos(el)));q.quaternion.copy(CV.q);q.scale.set(W*mr,W,1);q.renderOrder=L.order;if(L.card)CV.p.set(L.g.position.x,up9+MID*L.scale,L.g.position.z);/* 찍는 자리는 거울 쪽 */
 const c=L.cam;c.left=-W/2;c.right=W/2;c.top=W/2;c.bottom=-W/2;c.near=.1;c.far=40;c.quaternion.copy(CV.q2);c.position.set(0,0,20).applyQuaternion(CV.q2).add(CV.p);c.updateProjectionMatrix();c.updateMatrixWorld(true);
 const u=q.material.uniforms;u.uPx.value.set(mr/px,1/px);u.uBx.value.set(...(KINDS[L.id].tight?crop9(L.e9,KINDS[L.id].tight,L.bx,CROP9,px*(R.getPixelRatio()||1)):[0,0,1,1]));u.uEdge.value.y=.055*L.scale/39.9;filterOf(filter,u.uF.value);hueOf(filter,u.uHue.value);u.uA.value=alpha;light(L,u);lamp9(L,u,W,dt);u.uGlow.value.w=glowOf(L.eid)*(L.act?.mv?.45:1)/* 자세로 읽히는 공격은 갑옷 결이 보이게 옅게(R4166) */;emit(L,u,Math.max(4,Math.min(30,.36*L.scale*px/W)),dt);
 if(u.uDp){const m9=MID*L.scale;u.uDp.value.set(W,deepOf(L),m9*(Math.cos(eye)-Math.cos(el)),(L.hv||0)+m9);u.uDq.value.set(Math.sin(eye),Math.cos(eye),Math.sin(el),Math.cos(el));u.uDr.value=1/(cam.far-cam.near);hero9(L,u,q,W,el);}
 see9(L,q,W,mr,dead,dt);/* R4480 국면이 오른 보스의 오라와 몸빛 */window.__STORYWORLD_BOSS_FURY_R4480__?.paint?.(L,{T,r,alpha:dead?0:alpha,W,mr});
 shoot(L,R);q.material.depthTest=deepOf(L)!==null||order9(L,r,cam,W,dt);if(L.gh)L.gh.material.depthTest=q.material.depthTest;
 if(q.parent!==r.scene){q.removeFromParent();r.scene.add(q);}q.visible=true;if(L.sh)shade9(L,r,W,MID*L.scale,eye,mr,alpha);
 if(L.ov){const o=L.ov;o.visible=!!L.side;if(o.visible){o.position.copy(q.position);o.quaternion.copy(q.quaternion);o.scale.copy(q.scale);o.renderOrder=q.renderOrder+.01;if(o.parent!==r.scene){o.removeFromParent();r.scene.add(o);}}}
 if(L.gh){const g=L.gh;g.visible=L.ga>.02;if(g.visible){g.material.uniforms.uA.value=alpha*L.ga*L.ga;if(g.parent!==r.scene){g.removeFromParent();r.scene.add(g);}}}}
// ---- 크기: 2D 원화의 보이는 키에 맞춘다(그림 칸의 알파 상자)
const cache=new WeakMap();let cv=null;
function frac(c){const im=c.image,r=c.sourceRect;if(!im||!Array.isArray(r))return 0;const [sx,sy,sw,sh]=r.map(Math.round);if(!(sw>2&&sh>2))return 0;let m=cache.get(im);if(!m)cache.set(im,m=new Map());const k=[sx,sy,sw,sh].join();if(m.has(k))return m.get(k);let v=0;
 try{const W=Math.min(96,sw),H=Math.min(128,sh);cv=cv||document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(im,sx,sy,sw,sh,0,0,W,H);const d=g.getImageData(0,0,W,H).data;let a=-1,b=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){if(a<0)a=y;b=y;break;}if(a>=0)v=(b-a+1)/H;}catch(_){}m.set(k,v);return v;}
const quadH=c=>{const p=c.points;return Array.isArray(p)&&p.length===4?(Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1])+Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]))/2:0;};
/* 기준 키에 곱하는 값: 2D 보스 일곱의 서기·걷기 그림을 재면 그림 키가 기준 키의 1.03~1.09배 */const VIS9=1.05,mid9=a=>{const q=[...a].sort((x,y)=>x-y);return q[q.length>>1];};
const ppu=r=>r.projection.tile*r.projection.zoom*Math.sqrt(1.5);
const wrap=a=>a-TAU*Math.round(a/TAU);/* 값이 깨져도(무한대) 멈추지 않게 되풀이 대신 한 번에 */
// ---- 게임 상태 → 동작
/** 준비 시간이 게임마다 달라도 '터지는 순간'은 늘 같은 속도: 준비(0~snap)는 늘이고, snap 뒤는 실제 시간 */
/** R2655 공격의 박자: 박자표(boss3d-beat-r2655.js)가 있으면 끝까지 당긴 자세([0]~[1])에서 멈춰 버티다가 .1초 안에 점점 빨라지며 닿는다. 닿는 때(W)와 그 뒤는 예전 그대로다. 몸이 쏠리는 걸음(weight)은 예전 박자로 가므로 발이 손보다 먼저 나간다 */
const HIT_T=.1;
function beatOf(L,clip){const T=window.__STORYWORLD_BOSS3D_BEAT_R2655__,k=L.id.split('#')[0];if(!T||!KINDS[k])return null;const n=L.A.cur?.name;if(!n||n.replace(/[SFB]?m?$/,'')!==clip)return null;/* 아직 앞 동작이 서 있는 첫 장면 */if(L.bt?.n===n&&L.bt.T===T)return L.bt.v;const b=T[KINDS[k].glb.replace(/^.*\/|\.glb$/g,'')]?.[n],hit=L.A.cur.m?.hit,v=Array.isArray(b)&&b.length===7&&b.every((x,i)=>x>0&&(!i||x>=b[i-1]))&&b[6]<=hit*1000?b.map(x=>x/1000):null;L.bt={n,T,v};return v;}
function pace9(m,el,W,b){const pre=Math.max(.05,W-HIT_T);if(el>=pre){const u=Math.max(0,Math.min(6,6*(1-(W-el)/Math.min(HIT_T,Math.max(1e-3,W-pre))))),i=Math.min(5,Math.floor(u)),p=i?b[i+1]:b[1],q=i<5?b[i+2]:m.hit;return p+(q-p)*(u-i);}const raise=Math.min(b[0]*(pre>m.snap?1.35:1),pre*.6);return el<raise?b[0]*(el/raise):b[0]+(b[1]-b[0])*((el-raise)/(pre-raise));}
function warp(m,el,W){const lead=m.hit-m.snap,pre=Math.max(.05,W-lead);if(el>=pre)return m.snap+(el-pre);const raise=Math.min(m.snap*.76*(pre>m.snap?1.35:1),pre*.6);return el<raise?m.snap*.76*(el/raise):m.snap*.76+(m.snap*.24)*((el-raise)/(pre-raise));}
// ---- 큰 동작과 모습(R1840): 등장·변신·큰 기술·무릎 꿇기. 싸움 쪽이 act·form·at·marks 로 부른다. 모델에 그 동작(solo)이 있는 보스만
/** 싸움의 국면마다 달라지는 모습(모델 card.forms 의 차례). 적마다 기억하므로 새로 나온 보스는 언제나 0 */
const formOf=new WeakMap();
/** 되풀이 구간(loopAt)이 있는 동작은 버티는 시간을 정할 수 있다. 구간을 딱 맞는 횟수로 되풀이하므로 이음매가 없다 */
const holdOf=(m,h)=>{const P=m.loopAt?m.loopAt[1]-m.loopAt[0]:0;return P?(typeof h==='number'&&Number.isFinite(h)?Math.max(.3,Math.min(12,h)):P):0;};
/** 부른 뒤 el 초 → 동작 시각 */
function bigTime(m,el,H){if(!m.loopAt)return el;const [a,b]=m.loopAt,P=b-a;if(el<a)return el;if(el>=a+H)return el-H+P;const n=Math.max(1,Math.round(H/P));return a+((el-a)*n*P/H)%P;}
/** 동작 시각 → 부른 뒤 몇 초 */
const bigAt=(m,t,H)=>m.loopAt&&t>=m.loopAt[1]-1e-6?t+H-(m.loopAt[1]-m.loopAt[0]):t;
/** 떨림의 이번 장면 몫: 세기는 늘 k 그대로이고 방향만 장면마다 크게 꺾인다(두 사인을 따로 쓰면 같은 한 방이 때의 위상에 따라 60~140%로 들쭉날쭉했다. 1.05 = 옛 떨림에서 잰 최고치의 평균) */
const jolt=(k,t)=>[1.05*k*Math.cos(t*151),1.05*k*Math.sin(t*151)];
/** 큰 동작에 적힌 울림 quake [[시각, 세기(m)], …]: 칼을 박고 발을 구르는 순간부터 .5초 동안 잦아드는 몸 떨림 */
function quakeAt(m,t){let a=0;for(const q of m.quake||[]){const d=t-q[0];if(d>=0&&d<.5)a=Math.max(a,q[1]*Math.exp(-7*d)*(1-d/.5));}return a;}
/** 큰 동작에 적힌 불기운 heat [[시각, 더할 값], …]: 몸 틈의 용암빛과 불꽃이 자세를 따라 달아오르고 사그라든다 */
function heatAt(m,t){const h=m.heat;if(!h||!h.length)return 0;if(t<=h[0][0])return h[0][1];for(let i=1;i<h.length;i++)if(t<h[i][0]){const u=(t-h[i-1][0])/Math.max(1e-3,h[i][0]-h[i-1][0]),k=u*u*(3-2*u);return h[i-1][1]+(h[i][1]-h[i-1][1])*k;}return h[h.length-1][1];}
function bigInfo(c,h){const m=c.m,H=holdOf(m,h),marks={};for(const k in m.marks||{})marks[k]=bigAt(m,m.marks[k],H);const q=m.hit??m.marks?.burst??null;return {dur:bigAt(m,c.dur,H),hit:q==null?null:bigAt(m,q,H),marks};}
/** 지금 그려지고 있는 이 적의 3D 몸. 꺼져 있거나 아직 못 받았거나 쓰러졌으면 null */
function bodyOf(e){if(!e||e.id==null||!on()||!open())return null;const k=kindOf(e),s=k&&seat(k,e),L=s&&live[s];return L&&L.state==='ready'&&L.eid===String(e.id)&&L.A?L:null;}
const SYN9=()=>window.BOSS_SYN_R1841,own9=(L,name)=>{const c=L.A.clips[name];return c?.m.solo?c:null;};
/** R4531 꿇는 동작을 몸이 움직인 거리로 고르게 편다: 한 곳에 몰린 일어서기가 .1초 만에 벌떡 서는 것처럼 보이지 않게. go(a,b,u) = a 에서 b 까지 길의 u 만큼 간 때 */
function way9(L){const A=L.A,K=own9(L,'kneel')||A.clips.kneelS||A.clips.kneel;if(!K)return null;const C=K.way9||(K.way9=new Map())/* 같은 길은 한 번만 잰다 */;const go=(a,b,u)=>{const id=a.toFixed(3)+'|'+b.toFixed(3);let q=C.get(id);if(!q){const N=Math.max(40,Math.min(160,Math.round((b-a)*120)));q=[0];let P=A.spotsAt(K,a);for(let i=1;i<=N;i++){const Q=A.spotsAt(K,a+(b-a)*i/N);let d=.0015,m9=0;P.forEach((p,j)=>{if(p&&Q[j]){m9=Math.max(m9,p.distanceTo(Q[j]));if(!j)d+=.75*Math.abs(p.y-Q[j].y);}});d+=m9;q.push(q[i-1]+d);P=Q;}C.set(id,q);}const N=q.length-1,w=Math.max(0,Math.min(1,u))*q[N];let i=1;while(i<N&&q[i]<w)i++;return a+(b-a)*(i-1+(w-q[i-1])/Math.max(1e-6,q[i]-q[i-1]))/N;};go.len=(a,b)=>{go(a,b,0);const q=C.get(a.toFixed(3)+'|'+b.toFixed(3));return q[q.length-1];};return go;}
/** R4531 치다가 받아치기를 맞은 순간의 몸: 같은 그림 안에서 무기가 온 길을 조금 되돌아가고, 꿇는 동작에서 그 자세와 가장 가까운 때를 찾는다 */
function recoil9(L){const A=L.A,c=A.cur,K=own9(L,'kneel')||A.clips.kneelS||A.clips.kneel,big=L.big;if(big?.syn&&big.clip!=='stagger'&&big.clip!=='kneel')return null;if(big?.syn&&big.from&&big.el<.2)return big.from;/* 빈틈이 바로 이어 열리면 되튀던 자세를 잇는다 */if(!c?.m.hit||!K)return null;const T0=A.t,pic=A.picAt(c,T0),c1=Math.max(0,Math.min(1,(T0-(c.m.snap??0))/.05));if(c1<=0)return null;let b=T0;const P0=A.spotsAt(c,T0),far=q=>Math.max(...A.spotsAt(c,q).map((p,i)=>p&&P0[i]?p.distanceTo(P0[i]):0));for(let i=1;i<=8;i++){const t=T0-i*.01;if(t<(c.m.snap??0)||A.picAt(c,t)!==pic||far(t)>.10)break;b=t;}
 const P=A.spotsAt(c,b),k=window.BOSS_MOVES_R4165.kn(L.id.split('#')[0]);let best=k[0],d9=1e9,top9=0;for(let i=16;i>=0;i--){const t=k[0]+(k[1]-k[0])*i/16,Q=A.spotsAt(K,t);let d=0;P.forEach((p,j)=>{if(p&&Q[j])d+=p.distanceToSquared(Q[j]);});if(Q[0]&&P[0]){top9=Math.max(top9,Q[0].y);d+=2*Math.max(0,top9-Math.max(P[0].y,Q[0].y))**2;}/* 무너지는 몸이 다시 솟았다가 내려가지 않게 */if(d<d9){d9=d;best=t;}}/* 그림이 바뀌며 몸이 옆으로 옮겨 앉는 만큼(화면 가로, 모델 단위): 무너지는 동안 밀려나며 메운다 */const Q=A.spotsAt(K,best),kp=new RegExp(A.X.card?.keep||'$^').test('hips')&&P[1]&&Q[1]?P[1].x-Q[1].x:0/* 그림이 바뀌어도 엉덩이 자세를 잇는 몸은 그만큼 이미 이어져 있다 */,d9s=[0,1].filter(i=>P[i]&&Q[i]).map(i=>P[i].x-Q[i].x-kp),dx=d9s.length?(Math.max(...d9s)+Math.min(...d9s))/2:0;return {c:c.name,t:T0,b,k:best,dx:A.setAt(c,b)!==A.setAt(K,best)/* 같은 갈래의 그림끼리는 자세가 그대로 녹아 이어진다 */?Math.max(-.45,Math.min(.45,dx)):0,dt:.56};}
function act9(e,name,o){const L=bodyOf(e);if(!L||name==='death'||!(e.hp>0)||L.deadAt!=null)return null;L.calledT=L.lastT;const c=own9(L,name),syn=c?null:name==='stagger'?(window.BOSS_MOVES_R4165.has(L.id.split('#')[0])&&own9(L,'kneel')?window.BOSS_MOVES_R4165.stagger(Math.max(.6,Math.min(o?.long?12:4,Number(o?.hold)||1.2)),L.id.split('#')[0],recoil9(L),way9(L),o?.rise):SYN9().make(L.id.split('#')[0],L.A.clips,'kneel',Math.max(.3,(Number(o?.hold)||1.2)-.9))):SYN9().make(L.id.split('#')[0],L.A.clips,name,o?.hold);if(!c&&!syn)return null;const f=/^form(\d)$/.exec(name);if(f)form9(e,+f[1]);else if(name==='intro')form9(e,0);
 {const p=L.foe||typeof player==='object'&&player,dx=p?p.x-e.x:0,dy=p?p.y-e.y:0;if(Math.hypot(dx,dy)>.05&&!syn?.from/* 치다가 받아쳐진 몸은 치던 쪽 그대로 되튄다(R4531) */){L.yaw=Math.atan2(dx,dy);L.yv=0;}}/* 큰 동작은 언제나 영웅 쪽을 보고 시작한다 */
 if(name==='stagger'&&syn&&L.big?.syn&&L.big.el<.2&&L.big.from)o={...o,el:L.big.el,ex9:L.big.ex9};L.big={clip:name,ex9:o?.ex9||null,from:syn?.from||null,el:o?.el||0,H:c?holdOf(c.m,o?.hold):0,syn,seg:-1,src:e.attack||null,open:Number(e.r1640Open)||0};L.act=null;L.rage=name==='kneel'&&L.rage?.n?{...L.rage,until:L.lastT+9}:null;L.stag=0;L.open=false;return syn?{dur:syn.dur,hit:syn.hit,marks:{...syn.marks}}:bigInfo(c,o?.hold);}
/** 화남(1·2 = 체력 65%·30% 의 전환, 0 = 처음 마주친 인사, 모습은 그대로): 하던 공격이 끝나는 틈에 포효한다(제 변신이 있는 보스는 변신). 4초 안에 틈이 없으면 그만둔다. 싸움 쪽이 방금 큰 동작을 불렀으면 겹치지 않는다. rest: 포효하는 동안 엔진의 쉼(e.rest)으로 세워 둔다(혼자 할 때만) */
/** 이번 공격의 걸음(R1839): 닿기 직전까지 영웅과의 거리를 좇고, 닿은 뒤에는 굳힌다. 겨눈 쪽에서 옆으로 비켜난 영웅은 좇지 않는다 */
function stride9(L,e,act,m,tc,yaw,dt){const p=L.foe||(typeof player==='object'?player:null),w=KINDS[L.id].reach?.[act.clip];if(tc<m.hit||act.st==null){let v=.17;if(p&&w&&L.scale>0){const dx=(p.x-e.x)/L.scale,dy=(p.y-e.y)/L.scale,a=Math.sin(yaw),b=Math.cos(yaw);if(Math.abs(dx*b-dy*a)<.55)v=SYN9().step(w,dx*a+dy*b);}act.st=act.st==null?v:act.st+(v-act.st)*(1-Math.exp(-dt*22));}return act.st;}
/* 빈틈(무릎)이나 인사 동안 체력이 단계를 넘으면 받아 두었다가 그 동작이 끝난 뒤에 한다. 몰아칠 때 가장 흔한 순간이라 잊으면 분노를 못 본다 */
function rage9(e,n,o){const L=bodyOf(e),k=n===0?0:Math.max(1,Math.min(2,Math.round(Number(n))||1));if(!L||!(e.hp>0)||L.deadAt!=null)return false;const g=L.rage;if(g){if(k<=g.n)return false;g.n=k;g.rest||=o?.rest===true;return true;}
 const wait=k>0&&/^(kneel|greet)$/.test(L.big?.clip);if(!wait&&(L.big||L.lastT-(L.calledT??-9)<1.5))return false;L.rage={n:k,until:L.lastT+(wait?9:4),rest:o?.rest===true};if(Number.isFinite(e.r1346CastT))L.sg=e.r1346CastT;/* 전환이 남긴 시전 표시는 포효가 대신한다 */return true;}
/** 큰 동작의 마지막 한 방(때리는 순간이나 땅이 울리는 순간)의 시각 */
const lastHit=m=>Math.max(Number(m.hit)||0,...(Array.isArray(m.quake)?m.quake:[]).map(q=>Number(q[0])||0));
function calm9(L,e,t){const g=L.rage;if(!g)return;if(t>g.until||!(e.hp>0)){L.rage=null;return;}const q=e.r61Action;if(L.big||L.act||e.attack||Number(e.rangedWindup)>0||q&&t<q.releaseAt||Number(e.r1640Open)>t)return;L.rage=null;const own=g.n?'form'+g.n:'greet',name=own9(L,own)?own:'roar'/* 제 변신(form1·2)이나 제 인사(greet)가 있으면 그것으로 */,r=act9(e,name);if(!r)return;L.big.soft=true;if(g.n)L.rg=g.n;if(g.rest){const w=r.dur*.82,k=L.big.syn?Math.min(2.4,w):Math.min(r.dur*.88,Math.max(w,lastHit(L.A.clips[name].m)+.7));/* 제 큰 동작은 마지막 한 방의 여운까지 세워 둔다. 2.4초로 자르면 65%·30% 의 내려찍기가 닿기 직전에 다음 공격이 끊는다 */L.big.keep=L.big.syn?0:k;e.rest=Math.max(Number(e.rest)||0,k);}}
/** 모습을 바꾸고 지금 모습을 돌려준다. 값을 안 주면 묻기만 한다 */
function form9(e,n){if(!e||typeof e!=='object')return null;const L=bodyOf(e),F=L?.X?.card?.forms;if(!L)return n===undefined?formOf.get(e)??null:null;if(n!==undefined){const v=Math.round(Number(n));if(F&&Number.isFinite(v))formOf.set(e,Math.max(0,Math.min(F.length-1,v)));}return F?formOf.get(e)||0:0;}
/** 몸의 한 자리가 화면에서 보이는 곳을 게임 좌표로: {x,y} 칸, h 바닥에서 높이(칸). 카드 한 장으로 그리고 왼쪽은 거울이므로, 뼈의 자리를 그림판에서 읽어 보스가 선 세로 면에 놓는다. gnd 는 짚은 손 바로 밑의 바닥 */
const SPOT={wing:'wgLb',whip:'wh4',heart:'chest'};
function at9(e,name){const L=bodyOf(e);if(!L||!L.quad?.visible)return null;const ground=name==='gnd',b=L.A.bones[ground?'handR':SPOT[name]||name];if(!b)return null;const q=L.quad,v=new T.Vector3().setFromMatrixPosition(b.matrixWorld).applyMatrix4(L.cam.matrixWorldInverse),p=new T.Vector3(v.x*(L.card?L.A.mirror:1),v.y,0).applyQuaternion(q.quaternion).add(q.position),d=new T.Vector3(0,0,1).applyQuaternion(q.quaternion);
 let k;if(ground)k=(L.h-p.y)/d.y;else{const n=Math.hypot(d.x,d.z)||1,nx=d.x/n,nz=d.z/n;k=((L.x-p.x)*nx+(L.y-p.z)*nz)/(d.x*nx+d.z*nz);}p.addScaledVector(d,k);return {x:p.x,y:p.z,h:ground?0:p.y-L.h,floor:L.h,side:L.card?L.A.mirror:1};}
const still9=()=>{try{return settings.reducedMotion===true;}catch(_){return false;}};/* 모션 줄이기: 떨림 없이 */
function drive(L,e,dead,t,dt){const A=L.A,K=KINDS[L.id],C=A.clips;if(L.X.card?.forms)A.form=dead&&!formOf.has(e)?A.form|0:formOf.get(e)||0;
 const ex9k=A.extra;A.extra=null;A.hot9=null;L.sf=false;L.jx=L.jy=L.ju=0;L.js=1;
 const fz9=L.fz>1e-6&&!dead&&!L.big,dt0=dt;L.fzc=Math.max(0,(L.fzc||0)-dt);if(L.fz>0)L.fz-=dt;if(fz9&&!L.act&&!e.attack)dt=0;/* 굳은 동안에는 숨도 걸음도 멈춘다. 공격 중에는 아래에서 빈틈일 때만 */
 if(dead){if(L.pose!=='death'){L.pose='death';L.act=L.big=L.rage=null;A.speed=1;A.play('death',{blend:.16,restart:true});}A.update(dt);return;}
 // 기믹을 풀어 빈틈이 난 동안(e.r1640Open 까지): 무릎 꿇는 동작이 있는 보스는 무릎을 꿇는다. 이미 부른 무릎 꿇기와 겹치면 그 하나로 친다
 calm9(L,e,t);{const op=Number(e.r1640Open);if(op>t&&op!==L.opened){L.opened=op;L.knelt=NaN;const own=own9(L,'kneel');if(op-t>=(own?1.3:1.6)){/* 그보다 짧은 빈틈은 맞고 비틀거린다 */if(L.big?.clip==='kneel')L.knelt=op;else{const c9=L.calledT;const mv9=own&&L.big?.syn&&L.big.clip==='stagger'&&window.BOSS_MOVES_R4165.has(L.id.split('#')[0]);/* 받아치기에 이어진 빈틈만 되튀던 몸에서 잇는다. 기믹을 풀어 난 빈틈은 제 무릎 꿇기 그대로 */if(mv9?act9(e,'stagger',{hold:op-t+.52,rise:.58,long:true})/* 빈틈이 끝나는 순간부터 일어선다: 일찍 일어서면 아직 칠 수 있는 때를 잘못 알린다 */:act9(e,'kneel',{hold:op-t-(own?own.m.loopAt[0]:.72)})){if(mv9)L.big.clip='kneel';L.big.soft=true;L.knelt=op;}L.calledT=c9;}}}}
 if(L.big?.soft&&(e.attack&&e.attack!==L.big.src||L.big.keep>0&&L.big.el>=L.big.keep&&e.r61Action&&t<e.r61Action.releaseAt))L.big=null;/* 스스로 꿇은 무릎은 엔진이 새 공격을 시작하면 푼다: 동작 없이 맞는 일이 없게 */
 if(L.big?.syn){const b=L.big,s0=!(b.el>0);b.el+=s0?1e-4:dt;if(b.soft&&moving(e)&&L.v>.5&&!(Number(e.r1640Open)>t))b.go=(b.go||0)+dt;if(b.el<b.syn.dur-1e-6&&!(b.go>.2)){const q=b.syn.at(b.el);L.pose=b.clip;if(q.i!==b.seg){b.seg=q.i;A.speed=1;A.play(q.c,{blend:q.b,t:q.t??0,restart:true,tie:true});}
   if(b.from?.dx&&b.el+dt>=.18&&L.card){/* 자리는 다음 장면에 놓인다 */const u=Math.max(0,1-(b.el+dt-.18)/b.from.dt),g=u*u*(3-2*u)*b.from.dx*L.scale*(A.mirror||1),yc=A.camYaw||0;L.sx=Math.cos(yc)*g;L.sy=-Math.sin(yc)*g;L.sf=true;}
   if(s0&&(b.clip==='stagger'||b.clip==='kneel'))b.ex9=ex9k;if(b.ex9&&b.el<.24){const u9=b.el/.24,w9=1-u9*u9*(3-2*u9);for(const n of ['lean','chest','head'])q[n]=(q[n]||0)+(b.ex9[n]||0)*w9;if(b.ex9.sc)q.sc+=(b.ex9.sc-1)*w9;if(b.ex9.aim&&b.ex9.off){q.aim=b.ex9.aim*w9;q.off=b.ex9.off;}}/* R4531 치던 몸가짐을 한 장면에 놓지 않는다 */
   A.extra=q;const k=still9()?0:q.shake*L.scale;[L.jx,L.jy]=jolt(k,t);L.ju=q.up*L.scale;L.js=q.sc;if(q.flash>L.fl)L.fl=q.flash;A.update(dt,q.t==null?{}:{t:q.t});return;}L.big=null;if(e.attack)L.doneSrc=e.attack;}
 if(L.big){const b=L.big,c=C[b.clip],s0=!(b.el>0);b.el+=s0?1e-4:dt;if(b.keep>b.el&&!(e.rest>=b.keep-b.el))e.rest=b.keep-b.el;/* 엔진의 단계 시계가 쉼을 .65초로 덮어써도 이어 간다 */const tc=bigTime(c.m,b.el,b.H);if(tc<c.dur*.995){if(L.pose!==b.clip||s0){L.pose=b.clip;A.speed=1;A.play(b.clip,{blend:.12,t:tc,restart:true});}const k=still9()?0:quakeAt(c.m,tc)*L.scale;[L.jx,L.jy]=jolt(k,t);A.update(dt,{t:tc});return;}L.big=null;if(e.attack)L.doneSrc=e.attack;/* 큰 동작 사이에 시작된 공격은 중간부터 끼어들지 않는다 */}
 // 공격 시작 알아채기
 const a=e.attack&&!e.attack.storyWorldPose5&&Number.isFinite(e.attack.elapsed)?e.attack:null,s=a&&(a.shape154||e.combatProfile?.attackShape),W=a?(Number.isFinite(a.castWindup150)?a.castWindup150:Number(s?.windup)||.6):0,q=skill9(e)||actOf(e),rw=shot9(e,t);
 let act=L.act;
 if(a&&a!==L.doneSrc&&(!act||act.src!==a)){/* 끝까지 흘려 보낸 공격은 엔진 쪽 기록이 남아 있어도 다시 시작하지 않는다 */const to=Number.isFinite(a.angle)?Math.atan2(Math.cos(a.angle),Math.sin(a.angle)):L.yaw,S9=K.far&&Math.sin(to-CAM_YAW)<-.2?K.far:K.melee/* 화면 왼쪽으로 벨 때는 칼 든 손이 먼 쪽이라, 칼이 몸에 가리지 않는 되돌려 베기를 쓴다 */,n=S9[L.alt++%S9.length];const mv9=a.r4093?window.BOSS_MOVES_R4165.make(L.id.split('#')[0],a.r4093,L.A.behind?.(to)):null;/* 싸움 쪽이 박자를 정해 준 공격(R4165) */act=L.act={src:a,clip:n,W:mv9?mv9.contacts[mv9.contacts.length-1]:W,el:a.elapsed,kind:'melee',done:false,mv:mv9};}
 else if(!a&&q&&Number.isFinite(q.releaseAt)&&(!act||act.src!==q)&&t<q.releaseAt){act=L.act={src:q,clip:q.melee?K.melee[L.alt++%K.melee.length]:K.cast,W:q.releaseAt-q.start,el:t-q.start,kind:q.melee?'melee':'skill',done:false};}
 else if(!a&&!q&&rw>0&&(!act||act.src!=='rw'||act.free)){const S9=Array.isArray(K.shot)?K.shot.filter(n=>C[n]):[];act=L.act={src:'rw',clip:S9.length?S9[L.alt++%S9.length]:K.cast,W:rw,el:0,kind:'ranged',done:false};}
 /* 고유 스킬(R1346)과 단계 전환(R1641)은 공격 기록 없이 쓴 시각(e.r1346CastT)만 남긴다. 그림이 터지는 때(약 .3~.6초 뒤)에 맞춰 시전 동작을 한 번 얹는다. 엔진이 발을 묶지 않으므로 서 있을 때만 */
 const sg=e.r1346CastT;if(Number.isFinite(sg)&&sg!==L.sg&&t>=sg&&!a&&!q&&!act&&!(rw>0)){if(t-sg>.35)L.sg=sg;else if(!(moving(e)&&L.v>.3)){L.sg=sg;act=L.act={src:'sig',clip:K.cast,W:.55,el:t-sg,kind:'skill',done:false,free:true};}}
 if(act){const m=C[act.clip].m;
  if(act.src===a)act.el=a.elapsed;else if(act.src===q&&q)act.el=t-q.start;else if(act.src==='rw'&&rw>0&&!act.free)act.el=act.W-rw;
  else{/* 엔진 쪽 공격이 끝났다: 터진 뒤면 끝까지 흘려 보내고, 터지기 전에 끊겼으면 그만둔다 */if(!act.free&&act.el<act.W-.08&&act.src!=='rw'){L.act=act=null;}else{act.free=true;act.el+=dt;}}
  if(act?.mv){/* 빈틈에 베이면 그 자리에서 굳었다가 천천히 따라잡는다. 예고와 치는 때는 늦추지 않고, 빈틈이 끝나는 때도 그대로 */const M9=act.mv;act.lag=act.el>M9.recover+.02?Math.min(Math.max(0,(act.lag||0)+(fz9?dt0:-dt0*.4)),Math.max(0,M9.dur-act.el)*.5):0;const e9=act.el-act.lag,q=M9.at(e9),p9=M9.at(e9+(fz9?0:dt));/* 자리·높이·크기는 다음 장면에 놓이므로 한 장면 앞을 본다 */if(act.el>=M9.dur||act.free&&moving(e)&&act.el>M9.recover+(M9.dur-M9.recover)*.82){L.doneSrc=act.src;L.act=act=null;}else{
   const y9=Number.isFinite(L.aim)?L.aim:L.yaw||0,k9=still9()?0:p9.shake*L.scale;if(!act.from){act.from=[L.sx||0,L.sy||0];act.age=0;}const c9=Math.exp(-10*(act.age+=dt));L.sx=Math.sin(y9)*p9.fwd*L.scale+act.from[0]*c9;L.sy=Math.cos(y9)*p9.fwd*L.scale+act.from[1]*c9;L.sf=true;[L.jx,L.jy]=jolt(k9,t);L.ju=p9.up*L.scale;L.js=p9.sc;
   if(L.pose!==q.c||L.playing!==act){const same=L.playing===act;L.pose=q.c;L.playing=act;A.speed=1;A.play(q.c,{blend:q.b,t:q.t,restart:true});}A.extra=q;A.hot9=M9.hot(act.el);A.update(dt,{t:q.t});return;}}
  if(act){const tc=warp(m,act.el,act.W),mv=moving(e)&&(tc>m.hit+.34||act.src==='sig'&&L.v>.3);if(tc>=C[act.clip].dur*.985||mv&&act.free){L.doneSrc=act.src;L.act=act=null;}else{const y9=Number.isFinite(L.aim)?L.aim:L.yaw||0,w9=SYN9().weight(m,tc),f9=act.kind==='melee'?SYN9().weight(m,warp(m,act.el+dt,act.W),stride9(L,e,act,m,tc,y9,dt)).fwd*L.scale:0/* 자리는 다음 장면에 놓이므로 한 장면 앞을 본다 */,k9=still9()?0:w9.shake*L.scale;if(!act.from){act.from=[L.sx||0,L.sy||0];act.age=0;}const c9=Math.exp(-10*(act.age+=dt));L.sx=Math.sin(y9)*f9+act.from[0]*c9;L.sy=Math.cos(y9)*f9+act.from[1]*c9;L.sf=true;[L.jx,L.jy]=jolt(k9,t);
    const b9=beatOf(L,act.clip),t9=!b9?w9.t:act.el<act.W?pace9(m,act.el,act.W,b9):SYN9().weight(m,m.hit+act.el-act.W).t;if(L.pose!==act.clip||L.playing!==act){L.pose=act.clip;L.playing=act;A.speed=1;A.play(act.clip,{blend:.14,t:t9,restart:true});}A.update(dt,{t:t9});return;}}}
 // 기믹을 풀어 빈틈이 난 동안(R1640 e.r1640Open 까지): 맞고 젖혀진 자세로 비틀거리며 버틴다
 const open=Number(e.r1640Open)>t&&L.knelt!==Number(e.r1640Open);if(open||L.open){const h9=C.hit.dur*.34;if(L.pose!=='hit'){L.pose='hit';A.speed=1;A.play('hit',{blend:.08,restart:true});}L.stag=0;if(open){L.open=true;A.update(dt,A.t<h9?undefined:{t:h9+C.hit.dur*.05*Math.sin((t-Number(e.r1640Open))*3.4)});return;}if(A.t<C.hit.dur*.97){A.speed=1;A.update(dt);return;}L.open=false;}
 // 크게 휘청: 공격 중이 아닐 때 센 한 방에만, 드물게
 const mv=moving(e)&&L.v>.12;L.mt=mv?Math.min(.3,(L.mt||0)+dt):Math.max(0,(L.mt||0)-dt*1.6);
 if(L.stag>0){L.stag-=dt;/* R2380: 제 발로 걷는 중에는 굳지 않고 걷기를 잇는다(밀쳐짐 반동 A.kick 과 번쩍임은 그대로). 남은 값도 버려 멈춘 뒤에 늦게 휘청이지 않는다 */if(mv&&L.v>.3&&L.mt>.06&&window.__STORYWORLD_WALK_PACE_R2380__?.walking?.(e)!==false)L.stag=0;else{if(L.pose!=='hit'){L.pose='hit';A.speed=1;A.play('hit',{blend:.05,restart:true});}if(A.t<C.hit.dur*.97){A.update(dt);return;}L.stag=0;}}
 const walk=L.pose==='walk'?L.mt>.02:L.mt>.06;
 if(walk){if(L.pose!=='walk'){L.pose='walk';A.play('walk',{blend:.28,t:L.foot?.56*.98:0});L.foot=!L.foot;}A.speed=(backs9(L,e)?-1:1)*Math.max(.45,Math.min(2.6,L.v/(L.scale*C.walk.m.speed*(KINDS[L.id].pace||1))))/* pace: 디딘 발이 앞으로 밀리지 않게 잰 값. 2.6(R2380, 전에는 1.9): 쫓는 걸음 2.4칸/초까지 발이 따라간다 */;}
 else{const turning=Math.abs(L.yerr||0)>.42||L.pose==='turn'&&Math.abs(L.yerr||0)>.10;const n=turning?'turn':'idle';if(L.pose!==n){L.pose=n;A.play(n,{blend:n==='turn'?.12:.34});}A.speed=n==='turn'?1.15:1+.14*(L.rg||0);/* 화난 뒤에는 숨이 가쁘다 */}
 tired9(L,e,t,dt,walk);const ex9=A.extra?{...A.extra}:null,sw9=sway9(L,t,dt,!walk&&L.pose==='idle');A.update(dt);if(sw9)A.extra=ex9;/* 이 장면에만 얹고, 지친 몸의 몫은 남긴다 */}
/** R2360: 멈춰 선 동안에는 이미 터진 동작의 긴 되돌림을 접고 바로 지친 자세로 넘어간다(걷기 시작할 때 접는 것과 같은 .34초 뒤). 아직 안 터졌거나 엔진의 공격이 살아 있으면 그대로 둔다 */
function rest9(L,e,t){const a=L.act;if(a&&!a.mv/* 박자를 정해 준 공격은 제 빈틈을 끝까지 */&&e.r2360Open>t&&!e.attack&&!(Number(e.rangedWindup)>0)&&a.el>a.W+.34){L.doneSrc=a.src;L.act=null;}}
/** R2360: 큰 기술을 쓰고 멈춰 선 동안(e.r2360Open 까지) 지친 몸. 어깨와 고개를 떨구고 숨을 몰아쉰다. 끝나기 .35초 전부터 몸을 세워 다시 움직인다고 알린다. 서 있을 때만 얹으므로 공격·걷기·맞음·무릎 꿇기가 늘 이긴다 */
function tired9(L,e,t,dt,walk){const left=Number(e.r2360Open)-t,on=left>.35&&left<60&&!walk;if(!(t-L.tiredT<.2))L.tired=0;L.tiredT=t;L.tired=(L.tired||0)+((on?1:0)-(L.tired||0))*(1-Math.exp(-dt*(on?6.5:8)));const w=L.tired;if(!(w>.004)){L.tired=0;return;}
 const B=L.A.bones,b=still9()?0:Math.sin(t*TAU/1.3);if((B.spine||B.chest||B.chest2)&&B.head&&SYN9().kneelAt(L.id.split('#')[0])>0){L.A.extra={lean:w*(9+1.2*b),chest:w*(13+3.2*b),head:w*(19+2.4*Math.sin(t*TAU/1.3-.6))};L.js=1-w*(.022-.010*b);/* 앞·뒤 그림으로 선 카드 인형은 허리를 굽힐 수 없어 숨과 처짐만 보인다 */}else L.js=1-w*(.028-.014*b);/* 기계·기둥·문장처럼 숙일 몸이 아닌 보스는 가라앉으며 숨만 쉰다 */}
/** R4579 내리친 무기 끝이 바닥에 눌려 뭉툭해지지 않게, 치는 동안 바닥을 낮추는 깊이(m). 카메라가 비스듬해 영웅 자리에 꽂힌 무기 끝은 보스의 발밑보다 화면 아래에 온다. 파일에 sink 를 적은 동작은 그 값이 먼저다(qa/r4579) */
const SINK_R4579={blueexecutor:'crushS:.2 atk1B:.2',chipfirewall:'atk1F:.6 atk2F:.2 sweepF:.5 crushF:.4',core:'atk1F:.5 atk2S:.4 atk2F:.55 atk2B:.3 sweepS:.3 sweepB:.25',cultseal:'atk1F:.35 atk2F:.45 crushS:.6 sweepF:.25 crushF:.45 crushB:.5',cyborgChairman:'atk1S:.2 crushS:.25 crushB:.15',execcore:'atk2S:.3 atk2B:.2 crushS:.45 crushB:.35',flameKnight:'crushS:.25 sweepF:.2 crushF:.2 crushB:.15',gate02:'atk2F:.25 crushF:.3',gate04:'atk1F:.15 atk2S:.3 atk2B:.2 crushS:.4 crushF:.2 crushB:.3',gate05:'crushS:.2 crushF:.15',gate06:'atk1F:.3 atk2F:.25 sweepF:.25 crushF:.35',goblinchief:'atk1F:.3 atk2F:.25 sweepF:.2 crushF:.3',gravekeeper:'atk1F:.2 atk2F:.2 crushF:.25',judge:'atk2S:.3 atk2B:.25 crushS:.35 crushF:.3 crushB:.25',mammonBoy:'atk2S:.25 atk2B:.15 crushS:.3 crushB:.2',memcensor:'crushS:.25 crushB:.2',messenger:'crushF:.15',netchoir:'atk1F:.65 atk2F:.55 sweepF:.5 crushF:.65',nightmareking:'sweepS:.2 crushS:.2',phantomreplica:'atk1F:.2 crushF:.2',restharvest:'atk1F:.4 atk2F:.35 sweepF:.25 crushF:.45',reversal:'atk1F:.3 atk2S:.15 atk2F:.25 crushS:.25 sweepF:.2 crushF:.35 crushB:.2',rooftopcustodian:'crushS:.3 crushB:.2',ruincore:'atk1S:.4 crushS:.35',sealedCore:'atk1F:.25 atk2F:.3 sweepS:.25 crushS:.2 crushF:.4',signaldevourer:'atk1F:.55 atk2S:.45 atk2F:.65 atk2B:.4 crushS:.4 sweepF:.45 crushF:.65 sweepB:.2 crushB:.3',sirenmor:'atk1F:.4 atk2F:.4 crushS:.2 sweepF:.3 crushF:.45',slothMan:'atk2S:.2',slothShell:'atk1F:.2 atk2S:.25 atk2F:.35 crushS:.45 sweepF:.2 crushF:.4 crushB:.35',smilingmask:'atk2S:.45 atk2F:.25 crushS:.55 crushF:.4',stabilizer:'atk1F:.95 atk2F:.95 crushF:.75',thornWarden:'atk1S:.3 atk1B:.2 crushS:.25 crushF:.25 crushB:.2',warmanager:'atk1F:.25 atk2S:.25 atk2F:.25 atk2B:.2 crushS:.15 sweepF:.35 crushF:.25',wrathEar:'atk1F:.2 atk2S:.15 atk2F:.2 crushS:.45 crushF:.35 crushB:.35',wrongwaywitness:'atk1F:.3 atk2F:.25 crushS:.25 sweepF:.15 crushF:.35 crushB:.15'};
const sink9=(id,A)=>{const c=A.cur;if(!c)return 0;if(c.m.sink!=null)return c.m.sink;const s=SINK_R4579[id];if(!s)return 0;const n=c.name,k=/^duel/.test(n)?(A.t<1.8667?'sweep':'crush')+n.slice(4):n,m=(' '+s).match(new RegExp(' '+k+':([\\d.]+)'));return m?+m[1]:0;};
/** R4531 서 있는 동안의 무게 옮김: 제 쉬는 동작의 기우는 결을 그대로 키운다(따로 흔들면 서로 지워지거나 숨과 어긋난다). 한 바퀴에 머리가 키의 5% 를 오가도록 모자란 만큼만 허리에 더하고, 가슴과 고개는 한 박자 늦게 따라와 영웅을 계속 본다. 걷거나 치기 시작하면 스르르 사라진다 */
function swayOf(A,c){if(c.sw9)return c.sw9;const N=32,P=[];for(let i=0;i<N;i++)P.push(A.spotsAt(c,c.dur*i/N)[0]);const x=P.map(p=>p.x),m=x.reduce((a,b)=>a+b)/N,H=Math.max(...P.map(p=>p.y)),top=Math.max(...x.map(v=>Math.abs(v-m))),own=(Math.max(...x)-Math.min(...x))/H;return c.sw9={u:x.map((v,i)=>top/H>.002?(v-m)/top:Math.sin(i/N*TAU)),amp:Math.max(0,Math.min(4.8,(.056-own)*70))};}
function sway9(L,t,dt,on){const A=L.A,B=A.bones;L.swayDeg=0;L.sway=(L.sway||0)+((on&&!still9()?1:0)-(L.sway||0))*(1-Math.exp(-dt*(on?2.2:7)));const w=L.sway;if(!(w>.004)||!L.card||!B.spine||!B.head||!(SYN9().kneelAt(L.id.split('#')[0])>0))return;const c=A.clips.idleS||A.clips.idle;if(!c)return;const S=swayOf(A,c),t0=A.cur===c?A.t:L.swt||0,f=d=>{const n=S.u.length,q=(((t0-d)/c.dur)%1+1)%1*n,i=Math.floor(q);return S.u[i%n]+(S.u[(i+1)%n]-S.u[i%n])*(q-i);};L.swt=t0;const a=w*S.amp,E=A.extra||(A.extra={});E.lean=(E.lean||0)+a*f(0);E.chest=(E.chest||0)+a*.45*f(.2);E.head=(E.head||0)-a*.8*f(.3);L.swayDeg=a*f(0);return true;}
const moving=e=>(e.moving===true||Math.hypot(Number(e.moveDX)||0,Number(e.moveDY)||0)>1e-4)&&e.state!=='idle'||e.r1439Moving===true;
/** R4111: 둘만의 싸움(R4093)에서 곁의 영웅에게서 물러서는 걸음인가. 그때는 등을 보이지 않고 영웅을 본 채 걸음을 거꾸로 디딘다 */
function backs9(L,e){const p=player;if(!p||L.foe||!(Math.hypot(L.vx,L.vy)>.05))return false;try{if(window.__STORYWORLD_BOSS_DUEL_R4093__?.owns?.(e)!==true)return false;}catch(_){return false;}const x=p.x-e.x,y=p.y-e.y,d=Math.hypot(x,y);return d>.05&&d<2.8&&(x*L.vx+y*L.vy)/d<-.3*Math.hypot(L.vx,L.vy);}
function face(L,e,dead,t,dt){L.aim=NaN;if(dead||!(dt>0)&&Number.isFinite(L.yaw))return;let tx=NaN;
 const a=e.attack&&!e.attack.storyWorldPose5?e.attack:null,q9=skill9(e);if(a&&Number.isFinite(a.angle))tx=L.aim=Math.atan2(Math.cos(a.angle),Math.sin(a.angle));else if(e.rangedWindup>0&&Number.isFinite(e.rangedAim))tx=Math.atan2(Math.cos(e.rangedAim),Math.sin(e.rangedAim));else if(!a&&shot9(e,t)>0&&Number.isFinite(e.r1210?.aim?.a))tx=Math.atan2(Math.cos(e.r1210.aim.a),Math.sin(e.r1210.aim.a));else if(q9&&t<q9.endAt&&Number.isFinite(q9.angle))tx=Math.atan2(Math.cos(q9.angle),Math.sin(q9.angle));else if(Number.isFinite(actOf(e)?.angle))tx=L.aim=Math.atan2(Math.cos(e.r2860Act.angle),Math.sin(e.r2860Act.angle));
 else if(L.act||L.big&&(L.big.syn||!L.card))return void(L.yv*=.8);else if(!backs9(L,e)&&L.pose==='walk'&&L.v>.12&&Math.hypot(L.vx,L.vy)>.05){tx=Math.atan2(L.vx,L.vy);if(L.card&&(L.foe||player)){/* 원화 카드는 곁의 영웅을 좇는 동안 걸음마다 꺾지 않고 영웅을 본다(뒤로 물러날 때는 가는 쪽) */const p9=L.foe||player,px=p9.x-e.x,py=p9.y-e.y,q=Math.atan2(px,py);if(Math.hypot(px,py)<2.8&&Math.abs(wrap(q-tx))<1.4)tx=q;}}else if(L.foe||player){/* foe: 완전 3D 탑(R2490)은 엔진의 영웅이 멈춰 있어 싸우는 영웅의 자리를 따로 넘긴다 */const p9=L.foe||player;tx=Math.atan2(p9.x-e.x,p9.y-e.y);}
 if(!L.foe&&!Number.isFinite(L.aim)&&!(e.rangedWindup>0)&&!(q9&&t<q9.endAt))tx=window.__STORYWORLD_ENEMY_FACE_R444__?.heading?.(e)??tx;/* R4270 */
 if(!Number.isFinite(tx))return;if(!Number.isFinite(L.yaw)){L.yaw=tx;L.yv=0;}
 // 몸 돌리기: 천천히 붙고 천천히 멈추는 용수철(최대 초당 약 400도)
 const n=Math.max(1,Math.ceil(dt/.01)),h=dt/n,w=L.act?13:9;for(let i=0;i<n;i++){let er=wrap(tx-L.yaw);if(L.card){/* 옆에서 반대 옆으로는 등이 아니라 앞쪽으로 돈다 */const a9=wrap(L.yaw-CAM_YAW),b9=wrap(tx-CAM_YAW),k9=KINDS[L.id].back?(KINDS[L.id].back+2.6)*Math.PI/180:2;if(Math.abs(a9)<k9&&Math.abs(b9)<k9)er=b9-a9;}L.yv+=(er*w*w-L.yv*2*w)*h;L.yv=Math.max(-7,Math.min(7,L.yv));L.yaw=wrap(L.yaw+L.yv*h);}L.yerr=wrap(tx-L.yaw);}
/** R2654: 맞은 몸 밀기. 때리는 쪽(전투·연출)이 방향과 세기를 정해 부른다. 공격·큰 동작 중에는 박자가 밀리지 않게 굳히지 않고 조금만 흔든다 */
const SHOVE=.03/* 세기 1 의 밀림: 보스 키에 대한 몫 */,W_SH=15/* 돌아오는 용수철 빠르기 */;
function shove9(e,dx,dz,p=1,hold=0){const L=e&&bodyOf(e);if(!L||L.state!=='ready'||L.pose==='death'||!(e.hp>0)||!L.quad?.visible)return false;const d=Math.hypot(dx,dz);if(!(d>1e-6)||!Number.isFinite(d)||!(p>0))return true;L.shv={x:dx/d,y:dz/d,p:Math.min(2,p),t:hold>0?Math.min(.15,hold):0,own:true};return true;}
/** 굳는 동안 0 을 돌려준다(자세를 그대로 둔다). 풀리는 장면에 밀고, 밀린 자리는 용수철로 돌아온다 */
function shoves(L,dead,dt){const q=L.shv,o=L.psh||(L.psh={x:0,y:0,vx:0,vy:0});if(dead){L.shv=null;o.x=o.y=o.vx=o.vy=0;return dt;}let stop=false;
 if(q){const busy=!!(L.act||L.big);if(q.t>1e-6&&!busy){q.t-=dt;stop=true;}else{L.shv=null;const k=q.p*(busy?.55:1);push9(L,q.x,q.y,q.k!=null?q.k*(busy?.55:1):k*.75);L.A.reel?.((q.r??q.p*.3)*(busy?.55:1),q.big&&!busy?.08:0);/* 서 있을 때 센 한 대: 더 크게, 젖혀진 자세를 잠깐 붙든다(심사 12-31) */const top=SHOVE*(KINDS[L.id].fit||2.6)*L.scale,far=Math.max(0,1-Math.max(0,o.x*q.x+o.y*q.y)/(top*2.6))/* 이미 그쪽으로 밀려 있으면 덜 민다: 연달아 맞아도 쌓이지 않게 */,v=top*k*far*W_SH*Math.E,m0=top*2.2*W_SH*Math.E;o.vx+=q.x*v;o.vy+=q.y*v;const m=Math.hypot(o.vx,o.vy);if(m>m0){o.vx*=m0/m;o.vy*=m0/m;}}}
 if(!stop&&(o.x||o.y||o.vx||o.vy)){const n=Math.max(1,Math.ceil(dt/.01)),h=dt/n,w=W_SH;for(let i=0;i<n;i++){o.vx+=(-w*w*o.x-2*w*o.vx)*h;o.vy+=(-w*w*o.y-2*w*o.vy)*h;o.x+=o.vx*h;o.y+=o.vy*h;}if(Math.hypot(o.x,o.y)<1e-3&&Math.hypot(o.vx,o.vy)<1e-2)o.x=o.y=o.vx=o.vy=0;}
 return stop?0:dt;}
/** wx·wz 쪽으로 몸을 젖힌다. 카드 인형은 화면 좌우로만 밀린다 */
function push9(L,wx,wz,p){const c=Math.cos(-L.yaw),s=Math.sin(-L.yaw);if(L.card)L.A.kick((wx*Math.cos(CAM_YAW)-wz*Math.sin(CAM_YAW))*L.A.mirror,0,p);else L.A.kick(wx*c+wz*s,-wx*s+wz*c,p);}
function hits(L,e,dead,dt){const fl=Number(e?.flash)||0;if(!dead&&fl>L.flash+1e-6){const p9=L.foe||player,dx=e.x-p9.x,dy=e.y-p9.y,d=Math.hypot(dx,dy)||1,wx=dx/d,wz=dy/d;const cut=Math.max(0,(L.hp??e.hp)-e.hp),lost=cut/Math.max(1,e.maxHp),r9=cut>0&&L.usual>0?cut/L.usual:1/* 이 싸움에서 늘 맞던 한 대와의 비 */,big=lost>.035||r9>=1.6,tiny=!big&&r9<.35/* 타거나 중독된 잔 피해 */;if(cut>0&&!tiny)L.usual=L.usual>0?L.usual+(Math.min(cut,L.usual*3)-L.usual)*.2:cut;
  /* 멈칫(R4165): 박자를 정해 싸우는 보스는 베인 순간 몸만 잠깐 굳는다. 잇달아 맞아도 굳어 버리지 않게 사이를 둔다 */if(cut>0&&!tiny&&!(L.fzc>0)&&window.BOSS_MOVES_R4165.has(L.id.split('#')[0])){L.fz=big?.07:.05;L.fzc=.24;}
  if(L.shv?.own)L.shv.own=false;/* 이 한 대는 불러 준 밀기(shove)가 맡는다 */else L.shv={x:wx,y:wz,p:big?.72:tiny?.1:.4,k:big?.96:tiny?.12:.7,r:big?.6:tiny?0:.28,big,t:0};L.fl=big?.32:tiny?.1:.2;L.cool=L.cool||0;if(!tiny&&!L.act&&!L.big&&(big?L.cool<=1.2:L.cool<=0)){L.stag=.6;L.cool=2.6;}}
 L.flash=fl;L.hp=e?.hp;L.cool=Math.max(0,(L.cool||0)-dt);L.fl=Math.max(0,(L.fl||0)-dt*2.6);L.mat.userData.u9.uFlash9.value=L.fl*.5;}
/* R2657 처음부터 제 크기로 서기: 보스 배율(R1435)은 일반 몹과 보스의 2D 키를 여러 장 잰 뒤에야 정해져, 처음 만난 보스가 1초 동안 25~33% 자라 보였다.
   제 키(칸)를 boss3d-beat-r2655.js 의 표나 지난 싸움에서 먼저 알고 그 키로 서 있다가, 잰 값이 모이면 그 값을 따른다(보통 몇 % 안). 뒤 단계에서 몸이 커지는 것은 그대로 보인다 */
const TALL9=()=>window.__STORYWORLD_BOSS3D_TALL_R2657__||null;
/** 무한의 탑에서는 같은 보스도 크기가 달라 따로 적는다 */const tallKey=id=>{try{return room.towerR1431===true?id+'~t':id;}catch(_){return id;}};
/** 2D 쪽이 이 보스의 크기를 다 쟀나(R1377). 물을 곳이 없으면 null */const sized9=e=>{try{const f=window.__STORYWORLD_MOB_DIR_ART_R1377__?.sized35;return f&&e?!!f(e):null;}catch(_){return null;}};
/** 지금 서야 할 키: 잰 값이 아직 모이는 동안은 아는 키, 그 뒤에는 잰 값. 넉넉히 잰 뒤에는 다음 싸움을 위해 적어 둔다 */
/** 이야기의 문(R3660): 일반 몹이 없는 방이라 2D 쪽 보스 배율이 서지 않아 잰 키가 이야기보다 최대 19% 작다 → 이야기에서 다 자란 키(표·기록)로 서고, 몸이 정말 커지는 단계(1.3배 넘게)만 따라간다. 분신은 본체와의 비율 그대로 */
function doorTall(L,t){const m=L.target,B=L.echo?live[String(L.id).replace(/~\d$/,'')]:null;if(L.echo)return m>0&&B?.fix>0&&B.fm>0?m*B.fix/B.fm:m||0;if(!(m>0))return L.fix;if(L.fm==null){if(t-L.hT>1.6)L.fm=m;return L.fix;}return m/L.fm>1.3?L.fix*m/L.fm:L.fix;}
function tallNow(L,e,t){const m=L.target;if(L.fix>0)return doorTall(L,t);if(!(m>0))return L.tall||0;const el=t-L.hT;if(L.tall>0){const q=m/L.tall,z=L.sz;/* 다 쟀다고 한 뒤에도 배율이 붙고 가운데 값이 따라오기까지 1.1초쯤 더 걸린다 */if((z==null?el<1.6:!z||t-L.szT<1.1)&&q>.5&&q<1.3&&Math.abs(q-1)>.04)return L.tall;if(z===false)return L.tall;
  /* 아는 키와 잰 키가 다르면(먼저 만난 일반 몹이 달라 10% 안팎) 3초쯤에 걸쳐(1초에 4% 안팎) 눈에 안 띄게 옮긴다. 그 사이 몸이 정말 커지는 단계가 오면 바로 따라간다 */if(L.tm==null){L.tm=m;L.tt=t;L.tr=Math.abs(q-1)/3;}const st=Math.max(0,Math.min(.2,t-L.tt))*Math.max(.04,L.tr);L.tt=t;
  if(q>.5&&q<1.3&&Math.abs(q-1)>st+.004&&Math.abs(m/L.tm-1)<.08)return L.tall*=1+Math.sign(q-1)*st;L.tall=0;}
 if(!L.kept&&e&&(e.boss||e.midboss)&&e.hp>e.maxHp*.7&&el>2.4){L.kept=true;TALL9()?.keep(tallKey(L.id),m);}return m;}
let frameT=null;
function consume(r,cmds){stats.frames++;if(!on()||!Array.isArray(cmds)||!open()){hideAll();return;}T=r.T;host=r;floorTop=paintedTo(cmds);stands(cmds);const t=Number.isFinite(frameT)?frameT:(typeof time==='number'?time:0);
 const by=new Map();for(const c of cmds){if(c?.kind!=='image'||c.owner?.kind!=='enemy'||c.owner.r350)continue;let id=String(c.owner.id||'');if(id.startsWith('r248:mob:'))id=id.slice(9);else if(id.startsWith('enemy:'))id=id.slice(6);else if(id.startsWith('r161:puppet:'))id=id.slice(12);/* 사몽 방의 꼭두각시 길(R161) */else continue;let b=by.get(id);if(!b)by.set(id,b=[]);b.push(c);}
 const seen=new Set(),drop=new Set(),who9=new Map();try{for(const e of room.enemies)if(e&&!who9.has(String(e.id)))who9.set(String(e.id),e);}catch(_){}for(const [k,g] of guests){if(stats.frames-g.at>30)guests.delete(k);else who9.set(k,g.e);}
 for(const [eid,rows0] of by){const e=who9.get(eid),kid=kindOf(e);if(!kid)continue;
  const g9=guestOf(e),two=!!g9||echo(e);if(g9);else if(two){if(flat[kid]!==undefined||said()<=0&&weak())continue;}/* 본체가 2D 인 싸움에서는 분신도 2D */else{if(flat[kid]!==undefined&&flat[kid]!==eid)delete flat[kid];if(said()<=0&&(weak()||flat[kid]===eid)){flat[kid]=eid;continue;}/* 느린 기기: 이번 싸움은 2D 로 */}
  const sid=seat(kid,e);if(!sid)continue;const L=two?twin(sid,kid,eid):load(kid),d=doing(e);if(L.state!=='ready'){L.was=d;if(two&&L.state==='loading'&&clock()-L.asked<400&&!g9?.flat)for(const c of rows0)drop.add(c);else if(g9)g9.flat=true;/* 갓 나온 분신은 몸을 짓는 동안(보통 한두 장면) 2D 로 번쩍이지 않게 비워 둔다 */continue;}if(!seen.has(sid)&&L.eid!==eid&&d&&d===L.was)L.held=clock();if(seen.has(sid)||L.eid!==eid&&(d&&d===L.was||e.hp<=0||!two&&L.eid!=null&&by.has(L.eid)&&enemyById(L.eid)?.hp>0&&kindOf(enemyById(L.eid))===kid))continue;/* 2D 로 휘두르기 시작한 공격은 2D 로 끝까지: 도중에 갈아타지 않는다. 이름이 같은 적이 또 있으면 먼저 잡은 쪽이 지킨다 */const rows=rows0.filter(c=>!NOT_BODY.test(String(c.sourcePath||'')));if(!rows.length)continue;seen.add(sid);
  try{if(L.eid!==eid||t-L.lastT>.6||t<L.lastT-1){const same=L.eid===eid;Object.assign(L,{eid,yaw:NaN,act:null,big:null,rage:null,rg:0,calledT:null,knelt:null,jx:0,jy:0,sx:0,sy:0,ju:0,js:1,opened:null,doneSrc:null,pose:null,lastT:NaN,px:NaN,deadAt:null,cf:NaN,hp:undefined,flash:Number(e.flash)||0,stag:0,shv:null,psh:null});if(!same)Object.assign(L,{hs:[],vs:[],hT:t,target:0,scale:0,kept:two||!!g9||door(),fm:null,fix:!g9&&door()&&TALL9()?.of(kid)||0,sz:null,szT:null,tm:null,tt:0,tr:0,tall:two||g9?0:TALL9()?.of(tallKey(kid))||0});L.A.reset();L.A.cur=null;if(L.fe)L.fe.list.length=0;L.fi?.reset?.();L.li?.reset?.();if(!same){L.dk=0;L.sig='';}}
   // 크기: 2D 엔진이 몸 그림에 남기는 기준 키(R1377 r1377Vis)를 따른다. 자세가 달라도 같고, 일반 몹을 본 뒤에 늦게 붙는 보스 배율(R1435)과 뒤 단계의 확대(R1229)까지 든다. 숨쉬기·눌림(8% 안쪽)은 뺀다
   for(const c of rows){const k=c.r1435H>0?quadH(c)/c.r1435H:0,v=c.r1377Vis>0&&k>0?VIS9*c.r1377Vis*(Math.abs(k-1)<.08?1:k):0;if(v>8&&v<4000){L.vs.push(v/ppu(r));if(L.vs.length>30)L.vs.shift();}}
   L.sz=two?null:sized9(e);if(L.sz&&L.szT==null)L.szT=t;
   if(g9)L.foe=g9.foe;if(g9?.tall>8)L.target=g9.tall/ppu(r);else if(L.vs.length){const m=mid9(L.vs);if(!(Math.abs(m/L.target-1)<.015))L.target=m;}
   else{/* 기준 키가 없는 그림이면 그림에서 잰다: 처음 1초쯤 자라는 동안(R1435)을 지나 2.4초까지, 마지막 24장의 가운데 값. 배율이 늦게 붙는 싸움(그림을 늦게 받은 페르소나)은 붙은 뒤 1.6초까지 더 잰다: 전에는 2.4초에 멈춰 싸움 내내 30% 작게 남았다 */
    for(const c of rows)if((L.hs.length<8||t-L.hT<2.4||t-L.hT<20&&(L.sz===false||L.szT!=null&&t-L.szT<1.6))&&KINDS[kid].size.test(String(c.sourcePath||''))){const v=frac(c)*quadH(c);if(v>8){L.hs.push(v/ppu(r));if(L.hs.length>24)L.hs.shift();}}
    if(L.hs.length)L.target=mid9(L.hs);}
   const o=rows[0].owner;L.rows9=rows0;frame(L,e,e.hp<=0||o.alive===false,t,r,Number(o.x),Number(o.y),Number(o.renderHeight)||0,Math.max(...rows.map(c=>Number(c.order)).filter(Number.isFinite)),Math.max(...rows.map(c=>Number(c.style?.globalAlpha??1)))*(two&&!g9?aside(L,kid,t):1),rows[0].style?.filter);for(const c of rows)drop.add(c);}catch(er){fail(er);gone(L);}}
 for(const id in live){const L=live[id];if(L.state!=='ready'||seen.has(id))continue;if(here(id)&&L.quad?.visible&&(L.deadAt!=null?t-L.deadAt<(KINDS[id].hold||HOLD):slain(L.eid))){try{L.rows9=null;frame(L,enemyById(L.eid)||{hp:0},true,t,r,L.x-(L.sx||0),L.y-(L.sy||0),L.h,L.order,L.cf>=0?L.cf:1,L.filter);}catch(er){fail(er);}}else gone(L);}
 if(!drop.size)return;const keys=new Set();for(const c of drop)if(c.key!=null)for(const p of GHOST)keys.add(p+c.key);
 for(let n=cmds.length-1;n>=0;n--){const c=cmds[n];if(drop.has(c)||c?.owner?.r350&&c.key!=null&&keys.has(String(c.key)))cmds.splice(n,1);}stats.consumed++;}
/* 아직 싸움이 시작되지 않은 보스를 엔진은 .76 으로 비쳐 보이게 그린다: 새 3D 는 기다리는 동안에도 또렷하다 */
function solid(e,a){try{return e?.boss&&!room.engaged&&Math.abs(a-.76)<.002?1:a;}catch(_){return a;}}
/** 분신이 비켜 주기(R2656): 본체가 기믹에 풀려 무릎 꿇은 동안(e.r1640Open 까지) 분신은 ASIDE 만큼 옅어진다. 똑같이 생긴 분신이 앞을 가리면 어느 쪽이 무너진 본체인지 읽히지 않는다. 그림만 옅고 자리·판정은 그대로다 */
const ASIDE=.24,ASIDE_RATE=3.4;
function aside(L,kid,t){const m=enemyById(live[kid]?.eid),to=m?.hp>0&&Number(m.r1640Open)>t?ASIDE:1,d=Number.isFinite(L.lastT)?Math.max(0,Math.min(.1,t-L.lastT))*ASIDE_RATE:0;return L.cf=L.cf>=0?L.cf+Math.max(-d,Math.min(d,to-L.cf)):to;}
/** 이 적의 몸을 지금 새 3D 가 그리고 있나: 영웅 앞의 몸을 통째로 흐리는 옛 규칙(R110·R1685)이 묻는다 */
function shows(e){if(!e||e.id==null)return false;const s=String(e.id);for(const k in live){const L=live[k];if(L.eid===s&&L.state==='ready'&&L.quad?.visible&&(k.endsWith('~g')||here(k)))return true;}return false;}
/** 처치하지 않는 보스(R3159, 표의 leave:[시작, 걸리는 초]): 재로 허물어지지 않고 무릎 꿇은 채 머물다가 빛에 물들며 옅어져 떠난다. lit 은 몸이 먼저 밝아지는 정도, a 는 짙기 */
function leave9(w,s){const q=Math.max(0,Math.min(1,(s-w[0])/w[1])),m=(a,b)=>{const v=Math.max(0,Math.min(1,(q-a)/(b-a)));return v*v*(3-2*v);};return {lit:.42*m(0,.45),a:1-m(.12,1)};}
function frame(L,e,dead,t,r,x,y,h,order,alpha,filter){if(!Number.isFinite(x+y)){if(!Number.isFinite(L.x+L.y))return;x=L.x-(L.sx||0);y=L.y-(L.sy||0);}/* 자리 값이 깨진 한 장면은 앞 자리로 */const t0=performance.now(),dt=Number.isFinite(L.lastT)?Math.max(0,Math.min(.1,t-L.lastT)):0;L.lastT=t;
 if(dead){if(L.deadAt==null)L.deadAt=Number.isFinite(Number(e?.deadAt))?Number(e.deadAt):t;if(t-L.deadAt>=(KINDS[L.id].hold||HOLD)){gone(L);return;}}else L.deadAt=null;
 if(dt>0){const vx=Number.isFinite(L.px)?(x-L.px)/dt:0,vy=Number.isFinite(L.py)?(y-L.py)/dt:0,k=1-Math.exp(-dt*14);if(Math.hypot(vx,vy)<8){L.vx=(L.vx||0)+(vx-(L.vx||0))*k;L.vy=(L.vy||0)+(vy-(L.vy||0))*k;}L.v=Math.hypot(L.vx||0,L.vy||0);}L.px=x;L.py=y;
 const ju=dead?0:L.ju||0,js=dead?1:L.js||1;if(!dead){x+=L.jx||0;y+=L.jy||0;}if(!L.sf&&(L.sx||L.sy)){const k=Math.exp(-10*dt);L.sx*=k;L.sy*=k;if(Math.hypot(L.sx,L.sy)<.003)L.sx=L.sy=0;}if(!dead&&L.psh){x+=L.psh.x;y+=L.psh.y;}x+=L.sx||0;y+=L.sy||0;/* 때리며 파고든 걸음(R1839): 공격이 끊기거나 쓰러져도 튀지 않고 스르르 제자리로 *//* 공통 몸짓(R1841)의 쏠림·떨림·부풂: 그림만 움직이고 판정 자리(e.x, e.y)는 그대로 */L.x=x;L.y=y;L.h=h;L.order=Number.isFinite(order)?order:12;L.filter=filter;
 {const h9=tallNow(L,e,t),g=(h9>0?h9:2.6)/KINDS[L.id].fit;L.scale=L.scale>0?L.scale+(g-L.scale)*(1-Math.exp(-dt*6)):g;}face(L,e,dead,t,dt);hits(L,e,dead,dt);
 L.hv=(KINDS[L.id].hover||0)*L.scale+ju;if(L.card){L.A.at=[x,h+L.hv,y];L.A.grp=L.g;L.A.back=KINDS[L.id].back;}else{L.g.position.set(x,h+L.hv,y);L.g.rotation.y=Number.isFinite(L.yaw)?L.yaw:0;}L.g.scale.setScalar(L.scale*js);L.A.floor=h;L.A.low=KINDS[L.id].low;L.A.camYaw=CAM_YAW;L.A.rootYaw=L.yaw;L.A.aimYaw=L.aim;
 if(!L.A.cur){L.pose='idle';L.A.play('idle',{blend:0});}
 if(!dead)rest9(L,e,t);drive(L,e,dead,t,shoves(L,dead,dt));
 if(L.fi){const m=L.act&&L.A.cur?.m,el=L.A.t,w=dead?0:m?.hit?Math.max(0,Math.min(1,el/m.snap))*(el<m.hit?1:Math.max(0,1-(el-m.hit)/.5)):0,g=dead?Math.max(0,1-(t-L.deadAt-.25)/1.5):1+.07*Math.sin(t*2.7)+.55*w+.09*(L.rg||0)/* 화난 뒤에는 늘 더 뜨겁다 */+(L.big&&!L.big.syn&&L.A.cur?heatAt(L.A.cur.m,el):0);L.hot+=(g-L.hot)*(1-Math.exp(-dt*(g>L.hot?9:7)));L.mat.userData.u9.uHot9.value=L.hot;L.g.updateMatrixWorld(true);L.fi.update(dt,L.hot,CAM_YAW,L.scale,h,dead?t-L.deadAt:-1);if(!L.fe)L.sm?.update(dt,!dead);}
 if(L.fe||L.A.X.blade?.solo/* R4178: 떨굴 깃이 없는 보스는 자국도 안 그려졌다. 새로 짓는 보스부터 파일에 적어 켠다 */){/* R4424: 자국은 손이 지금 있는 자리에 맞춰 세운다. 뼈 자리를 먼저 새로 세지 않으면 한 장면 전의 손에 맞춰져 빠른 휘두름에서 칼과 떨어졌다 */L.g.updateMatrixWorld(true);L.sm?.update(dt,!dead);if(L.fe){L.cue(L.card?CAM_YAW+Math.PI/2:L.yaw||0,L.scale);L.fe.update(dt,h);}}
 if(L.gr){if(!L.fe)L.g.updateMatrixWorld(true);L.gr.update(dt,h,L.scale,L.card?CAM_YAW+Math.PI/2:L.yaw||0);}
 if(L.card){const u=L.mat.userData.u9,d9=KINDS[L.id].dark&&Number(e?.phase)>=1?1:KINDS[L.id].dark&&dead?L.dk:0;L.dk=dt>0?L.dk+Math.max(-dt/.6,Math.min(dt/.6,d9-L.dk)):d9;/* 가면이 갈라지면 .6초에 걸쳐 검게 물든다 */u.uMir9.value=L.A.mirror;u.uL9.value.x=-Math.abs(u.uL9.value.x)*L.A.mirror;u.uDark9.value=L.dk;if(L.li){L.g.updateMatrixWorld(true);L.li.update(dt,CAM_YAW,L.scale,dead?L.A.t:-1);L.li.mesh.material.uniforms.uDye.value.set(1+.05*L.dk,1-.40*L.dk,1-.52*L.dk);}if(L.fe)L.fe.mesh.material.uniforms.uDye.value.set(1-.70*L.dk,1-.76*L.dk,1-.66*L.dk);}
 const u=L.mat.userData.u9;if(u.uFloor9){const w9=sink9(L.id,L.A);L.sk9=dt>0?(L.sk9||0)+(w9-(L.sk9||0))*(1-Math.exp(-dt*14)):w9;u.uFloor9.value=h-L.sk9*L.scale;}/* 앞으로 내지른 무기 끝은 화면에서 발밑보다 아래에 온다: 동작에 적힌 sink(m)만큼 바닥을 낮춰 눌리지 않게 */if(u.uOver9)over9(L,u,dt);const K9=KINDS[L.id],as=K9.ash||[2.15,.8],lv=dead&&K9.leave?leave9(K9.leave,t-L.deadAt):null;if(u.uDis9)u.uDis9.value=dead&&!lv?Math.max(0,Math.min(1,(t-L.deadAt-as[0])/as[1])):0;if(lv)u.uFlash9.value=lv.lit;paint(L,r,dead?(K9.gone||(K9.hot?'saturate(.94) contrast(1.02)':'saturate(.5) contrast(1.08)')):filter,dead?(lv?lv.a:K9.hold?Math.max(0,Math.min(1,(K9.hold-(t-L.deadAt))/.5)):1):solid(e,Math.max(0,Math.min(1,alpha))),dt,dead);stats.cpu=stats.cpu*.95+(performance.now()-t0)*.05;}
/* 엔진은 처치한 그 순간 적을 방에서 빼고(killEnemy) 죽음 효과(drawBurnDeath3: 마지막 2D 그림이 검게 흩어짐)만 남긴다 → 그려지던 새 3D 는 '처치한 이름'에 적혀 있으면 그 자리에서 끝까지 쓰러지고, 그 적의 2D 죽음 그림은 그리지 않는다. 처치가 아니라 그냥 사라진 적은 바로 사라진다 */
function slain(id){try{const d=room.defeatedActorIds;return !enemyById(id)&&!!d&&(d.has(id)||d.has(Number(id)));}catch(_){return false;}}
const falling=id=>{if(id==null||!on())return false;const s=String(id);for(const k in live){const L=live[k];if(L.eid===s&&L.state==='ready'&&here(k)&&(L.deadAt!=null||L.quad?.visible))return true;}return false;};
let burn=null,burns=0;/* 다른 덧씌우기가 몇 초 뒤에 바깥을 또 감싸므로 늘 맨 바깥인지 본다. 밑 표식은 이어받아 그쪽이 다시 감싸지 않게 한다 */
function wrapBurn(){if(typeof drawBurnDeath3!=='function'||drawBurnDeath3===burn||burns>=24)return;const b=drawBurnDeath3,w=function(f){let mine9=false;try{mine9=falling(f?.sourceId);}catch(e){fail(e);}return mine9?undefined:b.apply(this,arguments);};burn=drawBurnDeath3=Object.assign(w,b);burns++;}
function hideAll(){for(const id in live)gone(live[id]);}
// ---- 렌더러 감싸기(R1410 과 같은 방식, 밑 표식은 이어받는다)
const scenes=new WeakSet();
function wrapCmds(r){const s=r?.commands;if(!s||typeof s.render!=='function'||s.render.__r1590||scenes.has(s))return;const b=s.render,w=function(c){try{consume(r,c);}catch(e){fail(e);hideAll();}return b.apply(this,arguments);};Object.assign(w,b);w.__r1590=true;scenes.add(s);s.render=w;}
const seenR=new WeakSet();let depth=0;
const wrapFn=fn=>{if(fn.__r1590)return fn;const w=function(f){if(depth===0){try{frameT=Number.isFinite(f?.time)?f.time:null;wrapCmds(this);}catch(e){fail(e);}}depth++;try{return fn.apply(this,arguments);}finally{depth--;}};Object.assign(w,fn);w.__r1590=true;return w;};
try{const C=window.StoryPhase1?.ThreeRenderer?.prototype;if(C&&typeof C.render==='function')C.render=wrapFn(C.render);}catch(e){fail(e);}
const cur=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.scene&&r?.T&&r?.projection?r:null;};
// 예전 3D(R1410)가 같은 보스를 먼저 가져가지 않게: 새 모델이 실제로 나올 때만 예전 것을 쉬게 하고, 나머지 물음은 원래 규칙에 그대로 넘긴다
const OLD={};for(const [id,k] of Object.entries(KINDS))if(k.old)OLD[k.old]=id;
/** 탑은 층마다 정해 둔 옛 3D(층 정보의 key)를 늘 켜 둔다 → 그 층 보스를 새 모델이 맡으면, 받는 동안에도 그 옛 모델을 쉬게 한다(옛 모델이 보였다가 새 모델로 바뀌지 않게). 끝내 못 받았거나 느린 기기면 옛 모델 그대로 */
const resting=k=>{try{if(!climb()||room.towerInfoR1431?.entry?.key!==k)return false;let id=null;for(const e of room.enemies||[])if(id=kindOf(e))break;return !!id&&live[id]?.state!=='failed'&&!(said()<=0&&(weak()||flat[id]!=null));}catch(_){return false;}};
/** 손님을 새 모델이 맡으면 같은 보스의 옛 3D 도 쉰다(받는 동안에도) */
const lodged=id=>{if(!guests.size||live[id]?.state==='failed'||!wanted(id)||weak())return false;for(const g of guests.values())if(g.kid===id&&stats.frames-g.at<3)return true;return false;};
function dims(){const D=window.__STORYWORLD_MOB_DIM_R1385__;if(!D||D.r1590)return;window.__STORYWORLD_MOB_DIM_R1385__=Object.freeze(Object.assign({},D,{r1590:true,use:(tag,kid,b)=>{const id=OLD[tag+':'+kid];return id&&(mine(id)||lodged(id))||resting(tag+':'+kid)?false:D.use(tag,kid,b);}}));}
/** 「이야기의 문」이 열려 있으면 본진에 있는 동안 그 문의 보스를 미리 받아 둔다: 들어가자마자 등장 장면이 시작되므로 그때 받으면 앞부분이 2D 로 나온다. 1초에 한 번만 묻는다 */
let nextDoor9=0;function nextDoor(){const t=clock();if(t>=nextDoor9-5000&&t<nextDoor9)return;nextDoor9=t+1000;try{const q=room.survivalR600;if(!q||q.duelR1430===true||!on()||weak())return;const w=window.__STORYWORLD_SURVIVAL_WINGS_R1430__,s=(w.state().sides||[]).find(v=>v?.side==='E'&&v.open),b=s&&w.pure.EAST[s.i],id=b&&find(b.name,b.id);if(id&&wanted(id))asked[id]=t+12000;}catch(_){}}
/** 표에 near 가 있는 보스(R3601: 큰 보스와 한 방을 쓰는 사념체)는 방에 들어설 때가 아니라 곧 나올 때, 또는 이미 나와 있을 때 받는다: 들어서자마자 두 모델을 한꺼번에 받지 않게 */
const due=id=>{const f=KINDS[id].near;if(typeof f!=='function')return true;try{return f(room)===true||(room.enemies||[]).some(e=>e&&e.hp>0&&cands(e.name).includes(id));}catch(_){return true;}};
function inst(){try{give9();nextDoor();dims();wrapBurn();const r=cur();if(!r)return;if(Object.prototype.hasOwnProperty.call(r,'render')&&!seenR.has(r)){seenR.add(r);r.render=wrapFn(r.render);}wrapCmds(r);if(host&&host!==r)for(const id in live)drop(id);host=r;T=r.T;
 for(const id in KINDS){if(!here(id)&&asked[id]>clock()){for(const s of SEATS(id))if(live[s])drop(s);if(live[id])live[id].seen=clock();if(wanted(id)&&!weak())load(id);}else if(here(id)){if(live[id])live[id].seen=clock();if(wanted(id)&&!weak()&&(live[id]||due(id)))load(id);}else{const L=live[id];if(!L)continue;for(const s of SEATS(id))if(live[s])drop(s);gone(L);if(clock()-L.seen>KEEP)drop(id);}}}catch(e){fail(e);}}
// 2D·3D 단추(R1780)에 '이 방 보스는 3D 가 기본'이라고 한 번 알린다: 단추가 처음부터 3D 로 보이고 같은 보스의 예전 3D 가 쉰다
try{for(const k of Object.values(KINDS))if(!k.opt)for(const z of zones(k))key()?.prefer3d?.({zone:z,name:k.name,replaces:k.old});}catch(e){fail(e);}
(function loop(){inst();if(!on())hideAll();requestAnimationFrame(loop);})();
/** 2D·3D 단추(R1780)의 안내말에 쓰는 셈. loads 가 loaded+failed 보다 많으면 '불러오는 중': 모델을 받는 중이거나, 다 받았지만 하던 공격이 끝나기를 기다리는 중 */
function tally(){const o={loads:0,loaded:[],failed:[],shown:0};for(const id in live){const L=live[id];if(L.echo||!here(id)||L.state==='idle'&&!L.tries)continue;o.loads++;if(L.state==='failed')o.failed.push(id);else if(L.state==='ready'&&(L.quad?.visible||!(clock()-L.held<500))){o.loaded.push(id);if(L.quad?.visible)o.shown++;}}return o;}
/** R4176 멀리 쏘거나 힘을 부르는 동안 그 힘이 맺히는 자리(발밑에서 잰 화소)와 얼굴의 자리. 그 밖의 때에는 null = 예전 자리(가슴) */
function hand9(id){try{let L=null;for(const k in live)if(String(live[k].eid)===String(id)&&live[k].quad?.visible)L=live[k];const r=host,P=r?.projection,c=L?.A.cur;if(!L||L.act?.kind!=='ranged'&&L.act?.kind!=='skill'||c?.base!==L.act.clip||typeof P?.worldToScreen!=='function')return null;const G=L.A.gripOf(c);if(!G.length)return null;
 const v=CV.g9||(CV.g9=new T.Vector3()),W=P.width,H=P.height,e=enemyById(String(id));if(!e)return null;const o=P.worldToScreen(e.x,e.y),px=(n,p)=>{const b=L.A.bones[n];b.updateWorldMatrix(true,false);v.fromArray(p).applyMatrix4(b.matrixWorld).project(L.cam);v.set(v.x/2,v.y/2,0).applyMatrix4(L.quad.matrixWorld).project(r.camera);return [(v.x+1)*W/2-o.x,(1-v.y)*H/2-o.y];};
 const Q=G.map(g=>px(g.b,g.p)),out={x:Q.reduce((s,q)=>s+q[0],0)/Q.length,y:Q.reduce((s,q)=>s+q[1],0)/Q.length};if(!Number.isFinite(out.x+out.y))return null;
 if(L.A.bones.head){const h=px('head',[0,.12,0]),k=px('head',[0,.34,0]);out.head={x:h[0],y:h[1],r:Math.hypot(k[0]-h[0],k[1]-h[1])};}return out;}catch(err){fail(err);return null;}}
/* 표를 넣는 쪽(mob-strike-hand-r4200.js)이 먼저 실리든 나중에 실리든 한 번만 잇는다 */
function give9(){const S=window.__STORYWORLD_STRIKE_HAND_R4200__;if(!give9.on&&typeof S?.provide==='function'){give9.on=true;S.provide(hand9);}}
/** R4031 이 적의 새 3D: 'on' 보임 · 'load' 모델 오는 중 · 'wait' 맡았는데 안 보임 · 'no' 안 맡음(약한 기기·멈춤 때문에 2D 로 내린 것, 읽기 실패 포함) */
function body3d(e){const k=kindOf(e),s=k&&seat(k,e);if(!s||!(guestOf(e)||wanted(k)&&here(k))||said()<=0&&(weak()||flat[s]!=null)||live[s]?.state==='failed')return 'no';return shows(e)?'on':live[s]?.state==='ready'?'wait':'load';}
window.__STORYWORLD_BOSS3D_R1590__=Object.freeze({revision:REV,on,quakeAt,heatAt,shows,body3d,/** R4176 힘이 맺히는 자리 */handAt:hand9,kinds:Object.freeze(Object.fromEntries(Object.entries(KINDS).map(([k,v])=>[k,v.glb]))),warp,pump:inst,live:id=>live[id]||null,
 /** 이 지역의 이 보스를 맡는 새 모델 파일(탑이 다음 층 것을 미리 받을 때). 없으면 null */glbFor:(name,zone)=>KINDS[find(name,zone)]?.glb||null,/** 손님(R2861) */invite,prepare,
 /** 완전 3D 탑(tower-boss3d-r2490.js)이 같은 몸·같은 동작을 자기 장면에 세울 때 쓰는 손잡이. find 는 glbFor 와 같은 규칙으로 표의 이름표를 찾는다 */rig:Object.freeze({ready:()=>!!T,kind:id=>KINDS[id]||null,find,modules,dress,stageOf,warm,frame,free}),
 /** 맞은 몸 밀기(R2654): shove(적, dx, dz, 세기 0~2, 굳는 초 0~.15) → 받았으면 true. dx·dz 는 맞은 힘이 향하는 게임 좌표 쪽. 굳었다가 그쪽으로 젖혀지며 밀리고 제자리로 온다. 그 한 대의 자동 밀림(hits)은 이것이 대신한다 */shove:shove9,
 /** 새 모델이 이 적을 그리고 있나(다른 덧씌우기가 겹쳐 그리지 않게) */takes:e=>{const k=kindOf(e),s=k&&seat(k,e);if(s&&guestOf(e))return live[s]?.state==='ready'&&live[s].want===String(e.id);return !!s&&mine(k)&&(s===k||live[s]?.want===String(e.id)&&mine(s));},
 /** 큰 동작(R1840·R1841): act(적, 'intro'|'form1'|'form2'|'sweep'|'ult'|'kneel'|'roar', {hold: 버티는 초}) → {dur, hit, marks}(부른 때부터 초). 하던 공격보다 먼저 끝까지 보인다. 제 동작이 없는 보스는 공통 몸짓으로 짓는다(sweep 은 제 동작뿐). 3D 가 아니거나 지을 수 없으면 null. rage(적, 0|1|2, {rest}) 는 틈을 보아 포효 */act:act9,rage:rage9,/** 표에 적힌 닿는 거리(R1839)와 가까운 공격의 이름 */reach:k=>KINDS[k]?.reach||null,melee:k=>[...new Set([...(KINDS[k]?.melee||[]),...(KINDS[k]?.far||[])])],
 /** 박자를 정해 준 공격(R4165): moveR4165('chop'|'sweep'|'twin'|'crush', {windup, active, recovery}, 보스 이름표) → {contacts: 닿는 때들, dur, recover: 빈틈이 시작하는 때}(공격이 시작한 때부터 초). 모르는 이름이면 null */moveR4165:(move,o,id='rootkeeper')=>{const m=window.BOSS_MOVES_R4165.make(id,{...o,move});return m&&{contacts:[...m.contacts],dur:m.dur,recover:m.recover};},
 /** 모습: form(적) 은 묻기, form(적, 0~2) 는 바꾸기 */form:form9,/** 자리: at(적, 'handR'|'halo'|'head'|'wing'|'gnd'|뼈 이름) → {x, y, h} 게임 좌표 */at:at9,
 /** 때: marks(적, 동작, {hold}) → {snap, …}. 처치는 marks(적, 'death') */marks:(e,name,o)=>{const L=bodyOf(e),c=L&&L.A.clips[name];return c?.m.solo?bigInfo(c,o?.hold).marks:null;},
 sinkOf:(id,clip,t,m={})=>sink9(id,{cur:{name:clip,m},t}),inspect:()=>{const q=tally();return {revision:REV,on:on(),said:said(),weak:weak(),flat:{...flat},loaded:q.loaded,failed:q.failed,shown:q.shown,stats:{...stats,loads:q.loads,starts:stats.loads},lastError,live:Object.fromEntries(Object.entries(live).map(([k,L])=>[k,{state:L.state,visible:!!L.quad?.visible,rt:L.rt?.width,pose:L.pose,t:L.A?+L.A.t.toFixed(3):null,act:L.act?{clip:L.act.clip,kind:L.act.kind,el:+L.act.el.toFixed(3),W:+L.act.W.toFixed(3)}:null,scale:L.scale,target:L.target,yaw:L.yaw,v:L.v}]))};}});
})();
