/* R4480 보스가 분노한다 — 사용자 2027-01-01 "페이즈 달라지면 색변화도 일어나게해 보스쪽에 오라같은걸 넣던지 해서 보스가 분노한 느낌이 확실히 나면서 페이즈 변화한게 눈에띄게",
 *  "사슬등은 사슬들이 플레이어에게 길게날아가플레이어를 묶는공격을 하던지", "최소 2페이즈화", "모든모드에 적용하는거알지?"
 *  ① 국면: 장면이 쥔 보스는 그 장면의 국면(65%·30%, 사몽은 진술), 그 밖의 모든 모드에서는 체력으로. 한 번 오른 국면은 내려가지 않는다.
 *  ② 오라: 몸을 찍은 그림(R1590 의 그림판)의 윤곽에서 불길이 피어오른다. 자세를 바꾸면 불길도 따라 바뀐다. 몸 뒤에 그려 몸을 덮지 않고, 영웅 둘레에서는 옅어진다.
 *     색은 그 보스의 이야기에서(뿌리 = 수액의 붉은 호박빛, 물밑 = 독의 초록 …). 몸빛도 같은 쪽으로 물들고 가장자리에 빛이 든다. 국면이 바뀌는 순간 한 번 크게 터진다.
 *     옛 광폭화 오라(R1357 시트)는 이 오라가 서는 보스에서는 쉰다.
 *  ③ 묶기: bind(초, {by}) — 영웅이 제자리에 묶인다. 막기·받아치기·기술은 쓸 수 있고, 순간 이동(블링크)하면 풀린다.
 * 피해·체력은 안 건드린다. 끄기: localStorage 'storyworld.r4480.fury'='off' */
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_FURY_R4480__)return;
const KEY='storyworld.r4480.fury',G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}},T=()=>G(()=>time,0),SC=()=>window.__STORYWORLD_BOSS_SCENES_R2951__;
let on=G(()=>localStorage.getItem(KEY),null)!=='off',lastError=null,installed=false;const stats={turns:0,painted:0,binds:0,freed:0,errors:0},fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const RULE=Object.freeze({turn:Object.freeze([.65,.3]),/* 국면마다 오라의 세기 */level:Object.freeze([0,.72,1]),rise:.55,burst:.9,/* 몸빛이 물드는 몫, 가장자리 빛 */dye:.36,rim:.3,/* 그림판보다 얼마나 넓게 */wide:1.5,slim:Object.freeze([.11,9]),rage:Object.freeze([.35,.6])});const RAGE=[.62,.05,.02],BODY=[1,.46,.36];
/* 이야기에서 고른 빛깔 [밝은 속, 깊은 겉]. 0~1 */
const C=Object.freeze({blood:[[1,.34,.2],[.42,.02,.04]],amber:[[1,.58,.2],[.44,.1,.02]],fire:[[1,.66,.24],[.62,.08,.02]],venom:[[.62,1,.42],[.04,.3,.16]],teal:[[.46,1,.86],[.01,.26,.3]],soul:[[.62,.86,1],[.05,.16,.46]],violet:[[.86,.56,1],[.24,.04,.46]],gold:[[1,.86,.46],[.5,.24,.02]],bile:[[.92,.9,.36],[.3,.24,.02]],rose:[[1,.42,.6],[.5,.02,.16]],frost:[[.82,.96,1],[.12,.3,.5]],dust:[[.9,.76,.56],[.28,.2,.12]],signal:[[.5,.72,1],[.03,.08,.4]],white:[[1,.96,.88],[.42,.36,.34]],/* 흰 옷의 백이온: 흰 불은 옷과 섞인다 → 봉인이 타들어 가는 검은 보라와 붉은 심 */vow:[[1,.44,.5],[.2,.02,.26]],sand:[[1,.8,.44],[.34,.2,.06]],moss:[[.8,1,.56],[.16,.28,.06]]});
const TONE=Object.freeze({'dist00-boss':'amber','mb-dist01':'violet','mb-dist02':'venom','mb-dist03':'blood','mb-dist04':'soul','mb-dist05':'fire','dist06-boss':'fire','mb-ep1a08':'teal','maze-chief-r1':'blood','mb-ep1a10':'rose','mb-ep1a11':'gold','a11-boss':'white','mb-ep1b01':'soul',
 'mb-ep1b02':'dust','b02-boss':'bile','mb-ep1b03':'frost','b03-boss':'teal','mb-ep1b04':'amber','b04-boss':'bile','mb-ep1b05':'rose','b05-boss':'rose','mb-ep1b06':'gold','b06-boss':'gold','mb-ep1b06b':'frost','b06b-boss':'frost','mb-ep1b07':'fire','b07-boss':'fire','mb-ep1b08':'signal','b08-boss':'blood','mb-ep1b09':'signal','b09-boss':'signal',
 'u201-mid':'amber','u202-mid':'white','u204-mid':'signal','u205-mid':'violet','u206-mid':'teal','u203-mid':'amber','u203-boss':'blood','l305-boss':'moss','l301-boss':'violet','mb-last302-v31231':'blood','l303-boss':'violet',
 'mb-kair01-v31231':'sand','mb-kair04-v31231':'dust','kair-great-01':'sand','kair-great-02':'moss','kair-great-04':'frost','kair-great-05':'signal','mb-kair09-v31231':'soul','kair-great-06':'sand','kair-great-03':'gold','k103-boss':'sand',
 'mb-hando01':'rose','mb-hando02':'amber','mb-hando03':'soul','h103-boss':'violet','mb-murder01':'signal','mb-murder02':'dust','murder04-mid':'teal','mb-murder03':'dust','blue-executor':'signal','c101-mid':'gold','c102-boss':'rose','c105-mid':'venom','c106-mid':'gold','c103-mid':'gold','c103-boss':'vow','c104-mid':'blood','c104-boss':'signal'/* 보랏빛 방에 묻히지 않게, 그의 의지를 잇는 푸른 줄의 빛깔 */,
 /* 사몽(R4591): 몸을 빌린 본편 보스의 빛깔이 아니라 제 이야기의 빛깔 *//* 구역의 첫 상대(R4613) */'sz115-P-2':'venom','sz115-S06-3':'signal','sz115-S06-18':'amber'/* 청록빛 눈밭에 묻히지 않게(R4614) */,'sz115-S01-5':'blood','sz115-S02-8':'teal','sz115-S03-7':'rose','sz115-S04-11':'signal','sz115-S04-14':'amber','sz115-S05-6':'fire','sz115-S06-5':'blood','sz115-S06-23':'signal','sz115-S07-3':'gold','sz115-RB-6':'white','sz115-RC-3':'frost','sz115-RC-6':'gold','sz115-RE-3':'sand','sz115-RF-1':'soul','sz115-RG-3':'rose','sz115-M-1':'white',/* 무한생존에만 나오는 셋(R4617) */'sm1006:RB':'gold','sm1006:RD':'fire','sm1006:RG':'violet',
 /* 악성 사념체(R4619): 저마다의 고유 기술과 이야기에서 */'r1462-sn01':'gold','r1462-sn02':'white','r1462-sn03':'rose','r1462-sn04':'signal','r1462-sn05':'teal','r1462-sn06':'blood','r1462-sn07':'amber','r1462-sn08':'violet','r1462-sn09':'soul','r1462-sn10':'amber','r1462-sn11':'fire','r1462-sn12':'white','r1462-sn13':'violet','r1462-sn14':'gold','r1462-sn15':'soul','r1462-sn16':'violet','r1462-sn17':'signal','r1462-sn18':'moss','r1462-sn19':'blood','r1462-sn20':'fire','r1462-sn21':'soul','r1462-sn22':'amber','r1462-sn23':'signal','r1462-sn24':'white','r1463-ts01':'gold','r1463-ts02':'amber','r1463-ts03':'dust','r1463-ts04':'teal','r1463-ts05':'rose','r1463-ts06':'signal','r1463-ts07':'dust','r1463-ts08':'rose','r1463-ts09':'vow','r1463-ts10':'signal','r1463-ts11':'frost','r1463-ts12':'soul','r1463-ts13':'teal','r1463-ts14':'white'});
const dreamKey=e=>G(()=>{if(e?.r1439Dream)return window.__STORYWORLD_BOSS_DUEL_R4093__.standIn(e);/* 무한생존의 사몽 보스(R4617) */if(room.layer!=='DREAM')return null;const W=window.__STORYWORLD_DREAM_BOSS_R2966__;const x=room.samongR103;return W.boss(room)===e?W.key():x&&x.leadId===e.id?x.zone:null;},null);
const toneOf=e=>C[TONE[dreamKey(e)]||TONE[e?.nativeId]||TONE[e?.id]||TONE[String(e?.id||'').split(':').pop()]||'blood'];

// ── 국면 ──
const book=new WeakMap();
const big=e=>!!(e&&(e.boss||e.midboss||e.persona||e.trial)&&!e.r61Clone&&!e.r945Clone&&!e.r61Summoned);
const byHp=f=>f<=RULE.turn[1]?2:f<=RULE.turn[0]?1:0;
function of(e){if(!on||!big(e))return null;let b=book.get(e);const t=T();if(!b){b={e,stage:0,k:0,at:-99,t};book.set(e,b);}
 if(b.t>t+1)b.t=t;const dt=clamp(t-b.t,0,.1);b.t=t;const live=e.hp>0&&!e.deadRecorded;
 if(live){const q=G(()=>SC().owns(e)?SC().inspect():null,null),n=q&&q.mode!=='sleep'?q.stage|0:byHp(e.hp/Math.max(1,+e.maxHp||1));
  /* 다시 찬 체력(다시 도전·이어 하기)으로 처음이 되면 가라앉는다 */if(n>b.stage){b.stage=n;b.at=t;stats.turns++;}else if(e.hp>=e.maxHp*.985&&n===0)b.stage=0;}
 const want=live?RULE.level[b.stage]:0;b.k+=clamp(want-b.k,-dt/.35,dt/RULE.rise);b.pop=Math.exp(-Math.max(0,t-b.at)/RULE.burst*2.6)*(t>=b.at?1:0);return b;}
const stage=e=>of(e)?.stage||0,shows=e=>{const b=of(e);return !!b&&b.k>.01&&t3(e);};

// ── 오라와 몸빛: R1590 이 보스 그림판을 놓을 때마다 부른다 ──
let T3=null,noise=null;const aura=new Map(),seen=new WeakMap(),t3=e=>T()-(seen.get(e)??-9)<.3;
/* 이음매 없는 결: 겹친 값 잡음. 한 번만 만든다 */
function grain(){if(noise)return noise;const N=128,d=new Uint8Array(N*N*4);let s=0x4480;const r=()=>{s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0;return((s^s>>>14)>>>0)/4294967296;};
 const layer=(n)=>{const g=Array.from({length:n*n},r);return(x,y)=>{x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(p,o)=>g[((p%n)+n)%n+(((o%n)+n)%n)*n];return mix(mix(q(i,j),q(i+1,j),a),mix(q(i,j+1),q(i+1,j+1),a),b);};};
 const A=[4,8,16,32].map(layer),B=[6,12,24,48].map(layer),w=[.5,.27,.15,.08];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(x+y*N)*4,f=L=>L.reduce((t,g,i)=>t+g(x/N,y/N)*w[i],0);d[o]=clamp((f(A)-.2)/.6)*255;d[o+1]=clamp((f(B)-.2)/.6)*255;d[o+2]=r()*255;d[o+3]=255;}
 noise=new T3.DataTexture(d,N,N,T3.RGBAFormat);noise.wrapS=noise.wrapT=T3.RepeatWrapping;noise.minFilter=noise.magFilter=T3.LinearFilter;noise.needsUpdate=true;return noise;}
const VS='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`varying vec2 vU;uniform sampler2D tM,tN;uniform float uT,uK,uP,uS,uA,uL,uG,uF,uZ;/* uZ = 그림판이 보통 보스의 몇 배인가(R4614): 불길은 몸이 아니라 세상의 크기를 따른다 *//* uL·uG = 크게 그린 그림판(탑)에서 결을 같은 크기로 흐리고 더 일렁이게 */uniform vec3 uC,uD;uniform vec4 uH;
float A(vec2 p,float l){/* 그림판의 옆 끝에서 불길이 칼로 자른 듯 끊기지 않게 */vec2 e=step(vec2(0.),p)*step(p,vec2(1.));e.x*=smoothstep(0.,.07/uZ,min(p.x,1.-p.x));return e.x*e.y*textureLod(tM,p,l+uL).a;}
float R(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 b=(vU-.5)*uS+.5,q=b*vec2(3.6,1.05)*uZ;
float n=texture2D(tN,q*.55+vec2(0.,-uT*.3)).r,m=texture2D(tN,q*1.25+vec2(.31,-uT*.74)).g,g=n*.45+m*.55,H=.52*(.45+.55*uK+.9*uP)/uZ;
// 몸의 윤곽에서 위로 피어오른다: 아래쪽 어딘가에 몸이 있으면 그만큼 탄다. 높이 오를수록 가늘어지고 크게 일렁인다
/* 납작 엎드린 몸은 표본 사이로 빠져 불길이 톱니로 찢긴다: 표본 간격만큼 흐린 그림에서 읽는다 */
float f=0.,J=.1+.8*R(gl_FragCoord.xy*.37),w=(n-.5)*.26*uG/uZ,G9=log2(float(textureSize(tM,0).y)*H*(.35+1.1*m)/float(TAPS))+1.-uL;for(int i=0;i<TAPS;i++){float t=(float(i)+J)/float(TAPS);/* 오를수록 몸의 한가운데로 모여 끝이 뾰족해진다 */vec2 p=b-vec2(w*t+(m-.5)*.08*t*uG/uZ-(b.x-.5)*.55*t/uZ,H*t*(.35+1.1*m));f=max(f,A(p,max(1.+2.2*t,G9))*(1.-t));}
float near=A(b,4.2);f=max(f,near*(.36+.5*uP))*uF;/* 몸 바로 뒤와 날개 사이는 비운다: 판때기처럼 보이지 않게 */float in9=smoothstep(.42,.86,A(b,5.4))*(1.-.7*uP);
// 혀처럼 갈라진 불길: 결이 옅은 자리는 아주 비고, 밝은 심은 몸에 붙은 데만
float v=f*1.72-(1.-g)*(1.3-.4*f)-.36*in9,d=smoothstep(-.02,.26,v),hot=smoothstep(.26,.7,v)*smoothstep(.3,.8,f)*smoothstep(.4,.68,g)*(1.-.5*in9);/* 심은 결을 따라 가늘게: 넓은 면이 한 빛깔로 눕지 않게 */
float smoke=smoothstep(.04,.6,f*1.2-(1.-n)*.3)*.6;
vec3 c=mix(uD*.16,uD*1.55,d);c=mix(c,mix(uD*1.7,uC,.62),hot);c+=uC*hot*hot*(.22+.5*uP);
float al=max(smoke,d*.95)*(1.-.45*in9);
// 튀어 오르는 불티
vec2 k=b*vec2(24.,15.)*uZ+vec2(sin(b.y*9.*uZ+uT)*.5,-uT*3.1),o=floor(k);float r=R(o),l=length((fract(k)-vec2(.3+.4*R(o+7.),.5))*vec2(1.,1.5)),z=step(.86,r)*smoothstep(.16,.04,l)*smoothstep(.02,.2,max(A(b-vec2(0.,.12/uZ),5.),A(b-vec2(0.,.26/uZ),5.)));
c=mix(c,uC*1.35,z);al=max(al,z);
vec2 x=abs(vU-.5);al*=uK*uA*(1.-smoothstep(.4,.5,max(x.x,x.y)));
float e=length((b-uH.xy)/uH.zw);al*=mix(.08,1.,smoothstep(.55,1.2,e));   // 영웅 둘레
if(al<.004)discard;gl_FragColor=vec4(c*al,al*(1.-.5*max(hot,z)));}`;
function make(L){const low=G(()=>settings.lowFx===true,false),mt=new T3.ShaderMaterial({vertexShader:VS,fragmentShader:FS,defines:{TAPS:low?6:12},uniforms:{tM:{value:null},tN:{value:grain()},uT:{value:0},uL:{value:0},uG:{value:1},uF:{value:1},uZ:{value:1},uK:{value:0},uP:{value:0},uS:{value:RULE.wide},uA:{value:1},uC:{value:new T3.Vector3()},uD:{value:new T3.Vector3()},uH:{value:new T3.Vector4(9,9,1,1)}},transparent:true,depthTest:false,depthWrite:false,side:T3.DoubleSide,blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneMinusSrcAlphaFactor,blendEquation:T3.AddEquation,toneMapped:false});
 const M=new T3.Mesh(new T3.PlaneGeometry(1,1),mt);M.name='r4480-fury';M.frustumCulled=false;M.layers.mask=L.quad.layers.mask;M.userData.r1055Skip=true;M.userData.r451=true;M.visible=false;return M;}
/* 무한생존에서 셋 넘게 함께 선 보스(심사 권고 #2263): 모두 타오르면 불길이 한 덩어리 벽이 되어 누가 치는지 안 보인다 → 싸움을 이끄는 하나만 온전히, 나머지는 절반. 몸빛과 가장자리 빛은 그대로라 분노는 모두에게서 보인다 */
const share=(e,L,top)=>{if(e?.r600Boss!==true||e===top)return 1;let n=0;for(const q of L||[])if(q&&q.r600Boss===true&&q.hp>0&&!q.r61Clone)n++;return n>=3?.5:1;},leads=e=>G(()=>window.__STORYWORLD_BOSS_DUEL_R4093__.owns(e),false);
const foe=id=>G(()=>room.enemies.find(e=>String(e.id)===id),null);
/* 몸빛(심사 2027-01-01 "얼굴과 옷을 덮는다"): 셰이더가 밝은 자리와 얼굴을 비켜 물들인다. 눈에 띄는 일은 오라와 가장자리 빛이 맡는다 */
/* R4614 그림판이 열 칸을 넘는 몸(검은 뿌리): 불길과 결이 몸과 함께 몇 배로 늘어나 곧게 선 막이 되지 않게 그만큼 줄인다. 열 칸까지는 1 */
const grand=W=>W>10?clamp(1+(W-10)/6,1,4):1;
/* R4614 어두운 나무껍질은 물들여도 어둡다: 이런 몸은 틈에서 빛이 새어 나온다. [물드는 몫, 새는 빛의 세기] */
const SEEP=Object.freeze({'sz115-P-2':Object.freeze([.72,1])});
const bodyDye=(hot,stage)=>{const top=Math.max(...hot),r=stage>1?.72:.45;return hot.map((c,i)=>mix(c/top,BODY[i],r)*(i?1:1.14));};
let V3=null;const faceOf=L=>G(()=>{const b=L.A.bones.head,c=L.cam,W=c.right-c.left;if(!b||!(W>0))return null;V3=V3||new T3.Vector3();V3.setFromMatrixPosition(b.matrixWorld).project(c);const s=L.scale||1;return[V3.x*.5+.5,V3.y*.5+.5+.06*s/W,.2*s/W,.25*s/W];},null);
/* R4609 마른 몸은 흐린 그림에서 옅어져 불길이 스러진다(교주): 뼈가 모인 폭을 재어 그만큼 돋운다. 몸마다 1초에 한 번 */
const slim=sd=>clamp(1+(RULE.slim[0]-sd)*RULE.slim[1],1,1.75);
function lean(L){const t=T(),o=L.r4609;if(o&&Math.abs(t-o.t)<1)return o.k;let k=o?.k??1;G(()=>{const c=L.cam,B=Object.values(L.A.bones),W=c.right-c.left;if(!(W>0)||B.length<4)return;V3=V3||new T3.Vector3();let n=0,a=0,b=0;for(const q of B){V3.setFromMatrixPosition(q.matrixWorld).project(c);if(!Number.isFinite(V3.x))continue;n++;a+=V3.x;b+=V3.x*V3.x;}if(n<4)return;const sd=Math.sqrt(Math.max(0,b/n-a*a/(n*n)))/2;stats.sd=sd;k=slim(sd);});L.r4609={t,k};return k;}
function dye(L,u,hot,stage,w){if(!u.uDye)return;u.uDye.value.set(...bodyDye(hot,stage),w);const f=faceOf(L);if(f&&f.every(Number.isFinite))u.uFc.value.set(...f);else u.uFc.value.set(9,9,1,1);}
function seep(u,hot,stage,w){const v=u.uVe?.value;if(!v)return;const c=stage>1?[1,.3,.14]:hot;v.set(c[0],c[1],c[2],w);}
/* L = R1590 의 몸, o = {T(three), r(렌더러), alpha, dead, W(그림판 폭), mr} */
function paint(L,o){const old=aura.get(L);try{T3=T3||o.T;const e=foe(L.eid),b=e&&!/~g$/.test(L.id)?of(e):null;if(b)seen.set(e,T());/* R4449 삼킬수록 부푸는 몸: 발을 그대로 두고 카드째 키운다 */if(e&&!/~g$/.test(L.id)&&o.alpha>0){const z=G(()=>window.__STORYWORLD_BOSS_TRAIT_R4448__.swell(e),1);if(z>0&&z!==1&&Number.isFinite(z)){const q=L.quad,f=q.position;q.scale.x*=z;q.scale.y*=z;f.set(L.x+(f.x-L.x)*z,(L.h||0)+(f.y-(L.h||0))*z,L.y+(f.z-L.y)*z);stats.swelled=(stats.swelled||0)+1;}}if(!b||b.k<.01||!(o.alpha>0)){if(old)old.visible=false;if(L.quad.material.uniforms.uDye)L.quad.material.uniforms.uDye.value.w=0;seep(L.quad.material.uniforms,BODY,0,0);return;}
  const q=L.quad,u=q.material.uniforms,[hot,deep]=toneOf(e),calm=G(()=>settings.reducedMotion===true,false),beat=calm?0:.5+.5*Math.sin(T()*(b.stage>1?7.5:5)),k=b.k*(.9+.1*beat);
  /* 몸빛: 이야기의 빛깔에 핏빛을 섞는다. 마지막 국면일수록 붉다 */const sp=SEEP[dreamKey(e)];dye(L,u,hot,b.stage,clamp(k*(sp?sp[0]:RULE.dye)+b.pop*.3));seep(u,hot,b.stage,sp?clamp(sp[1]*k*(.8+.2*beat)+b.pop*.4,0,1.4):0);
  {const r=RULE.rim*k*(.75+.25*beat)+b.pop*.5;u.uRim.value.set(hot[0],hot[1],hot[2],Math.max(u.uRim.value.w,r));}
  const M=old||make(L);if(!old)aura.set(L,M);const v=M.material.uniforms;M.position.copy(q.position);M.quaternion.copy(q.quaternion);M.scale.copy(q.scale).multiplyScalar(RULE.wide);M.scale.z=1;M.renderOrder=q.renderOrder-.02;
  v.tM.value=L.rt.texture;v.uT.value=calm?0:T()%512;v.uZ.value=grand(o.W);v.uK.value=k;v.uP.value=b.pop;{const to=share(e,G(()=>room.enemies,[]),leads(e)?e:null),d=clamp(T()-(b.st??-9),0,.1);b.st=T();b.sh=b.sh===undefined?to:b.sh+clamp(to-b.sh,-d*1.6,d*1.6);}v.uA.value=o.alpha*.9*b.sh;v.uF.value=lean(L);v.uC.value.set(...hot);/* 겉불은 국면이 오를수록 핏빛에 가까워진다: 빛깔은 보스마다 달라도 성난 것은 한눈에 */const a=b.stage>1?RULE.rage[1]:RULE.rage[0];v.uD.value.set(...deep.map((q,i)=>mix(q,RAGE[i],a)));
  const p=G(()=>player,null);if(p&&p.hp>0){const a=new T3.Vector3(p.x,L.h+.95,p.y).sub(q.position),x=new T3.Vector3(1,0,0).applyQuaternion(q.quaternion),y=new T3.Vector3(0,1,0).applyQuaternion(q.quaternion);v.uH.value.set(a.dot(x)/(o.W*o.mr)+.5,a.dot(y)/o.W+.5,.85/o.W,1.15/o.W);}else v.uH.value.set(9,9,1,1);
  if(M.parent!==o.r.scene){M.removeFromParent();o.r.scene.add(M);}M.visible=true;stats.painted++;}catch(x){fail(x);if(old)old.visible=false;}}
/* R4607 무한의 탑 완전 3D: 게임이 멈춰 있어 국면도 시계도 탑이 준다. g = {colors,k,pop,stage,t} 또는 null. 깊이를 재서 앞에 선 영웅을 덮지 않는다 */
function wear(T,L,root,g){const old=aura.get(L);try{if(!on||!g||!(g.k>.01)||!L.quad||!L.rt){if(old)old.visible=false;if(L.quad?.material?.uniforms?.uDye)L.quad.material.uniforms.uDye.value.w=0;return false;}T3=T3||T;const q=L.quad,[hot,deep]=g.colors,calm=G(()=>settings.reducedMotion===true,false),beat=calm?0:.5+.5*Math.sin(g.t*(g.stage>1?7.5:5)),k=g.k*(.9+.1*beat),M=old||make(L),v=M.material.uniforms,a=g.stage>1?RULE.rage[1]:RULE.rage[0];if(!old)aura.set(L,M);
  M.material.depthTest=true;M.layers.set(0);M.position.copy(q.position);M.quaternion.copy(q.quaternion);M.scale.copy(q.scale).multiplyScalar(RULE.wide);M.scale.z=1;M.renderOrder=.48;
  v.tM.value=L.rt.texture;v.uT.value=calm?0:g.t%512;v.uK.value=k;v.uP.value=g.pop;v.uA.value=.9;v.uC.value.set(...hot);v.uD.value.set(...deep.map((c,i)=>mix(c,RAGE[i],a)));v.uH.value.set(9,9,1,1);
  v.uL.value=clamp(Math.log2((L.rt.width||256)/300),0,2.5);v.uG.value=2.3;v.uF.value=.74;
  /* 몸빛 */const u=q.material.uniforms;dye(L,u,hot,g.stage,clamp(k*RULE.dye+g.pop*.3));u.uRim.value.set(hot[0],hot[1],hot[2],Math.max(.1,RULE.rim*k*(.75+.25*beat)+g.pop*.5));
  if(M.parent!==root){M.removeFromParent();root.add(M);}M.visible=true;stats.worn=(stats.worn||0)+1;return true;}catch(x){fail(x);if(old)old.visible=false;return false;}}
/* 그 몸을 이번 장면에 안 그렸으면 오라도 숨긴다 */
function rest(){for(const[L,M]of aura){if(!L.quad?.visible||L.quad.parent!==M.parent){M.visible=false;}if(!L.quad||!L.rt){M.removeFromParent();M.material.dispose();M.geometry.dispose();aura.delete(L);}}}

// ── 묶기 ──
let B=null;
function bind(sec,o={}){const p=G(()=>player,null);if(!on||!p||!(p.hp>0)||p.invincible>0&&!o.force)return false;B={to:T()+sec,x:p.x,y:p.y,by:o.by||null,onEnd:o.onEnd||null,p};stats.binds++;return true;}
function loose(how){const b=B;B=null;if(!b)return;if(how==='blink')stats.freed++;G(()=>b.onEnd?.(how));}
const bound=()=>!!B&&B.to>T();
function install(){if(installed||typeof tick!=='function')return installed;installed=true;const base=tick;
 tick=function(dt,...a){if(on)try{for(const e of room?.enemies||[])if(big(e))of(e);}catch(_){}const b=B,p=G(()=>player,null),x=p?.x,y=p?.y,r=base.call(this,dt,...a);if(b&&b===B){try{const q=G(()=>player,null);
   if(q!==b.p||!(q.hp>0)||b.by&&!(b.by.hp>0))loose('over');else if(T()>=b.to)loose('time');else if(Math.hypot(q.x-x,q.y-y)>.75||q.dashAnim>0&&Math.hypot(q.x-x,q.y-y)>.2)loose('blink');
   else{/* 보스가 끌어당기는 만큼(b.x·b.y 를 옮김)만 움직인다 */if(!G(()=>blocked(b.x,b.y,.3),false)){q.x=b.x;q.y=b.y;}else{b.x=q.x=x;b.y=q.y=y;}q.moving=false;}}catch(e){fail(e);B=null;}}return r;};for(const k of Object.keys(base))try{tick[k]=base[k];}catch(_){}
 return true;}
const set=v=>{on=!!v;G(()=>localStorage.setItem(KEY,on?'on':'off'));if(!on){B=null;for(const M of aura.values())M.visible=false;}return on;};
if(typeof document!=='undefined'&&document.readyState==='complete')install();else if(typeof addEventListener==='function')addEventListener('load',()=>{try{install();}catch(e){fail(e);}},{once:true});
window.__STORYWORLD_BOSS_FURY_R4480__=Object.freeze({revision:'R4480',RULE,TONE,colors:C,keyOf:dreamKey,pure:Object.freeze({bodyDye,slim,grand,share}),of,stage,shows,paint,wear,rest,bind,bound,loose,bond:()=>B,meshes:()=>[...aura.values()],set,install,inspect:()=>({on,installed,auras:[...aura.values()].filter(m=>m.visible).length,bound:bound(),...stats,lastError})});
})();
