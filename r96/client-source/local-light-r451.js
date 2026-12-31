// R451 — 광원 둘레 국지 조명(사용자 2026-11-09 참고 화면 6장 "이런느낌들 거의 유사하게" → 제안 2번 "어두운 바탕 + 광원 둘레 국지 조명" 승인 "응").
//  참고 화면에서 따온 것은 규칙뿐(모양·배치·자산은 가져오지 않음): 바탕은 어둡게 깔고, 진짜 광원 둘레만 바닥·벽이 실제로 밝아지며 그 빛은 벽에 막힌다.
//  진단(헤드리스 실측, 같은 자리 6곳): 어둠 층이 모두 곱하기로만 겹쳐(R89 들고 다니는 빛 가장자리 .62 × R300 지역 어둡게 .84 × R123 비네트 × R335 원형 어둠)
//   화면 평균 밝기 .085~.135·채도 .04 — 참고 화면(평균 .21~.35, 밝은 곳 p90 .35~.5)과의 차이는 "더 어둡게"가 아니라 "빛 둘레가 확실히 밝고 그늘은 깊게"였다.
//   지금 등불(R92 세움 등·R91 벽 등)은 어둠을 덜 어둡게 할 뿐(최댓값) 바닥을 밝히지 못하고, R123·R300 은 벽 모서리 '가짜 불빛'(5칸마다)에 붉은 타원을 그렸다.
//  방법(그림 원본·판정·피해·저장은 그대로, 화면 표현만):
//   1) 진짜 광원만 모은다 — R92 세움 등(색 포함)·R91 벽 등·불 소품(R123 isLight)·제단. 종류별 색: 불꽃(따뜻·깜빡)·등잔·전구(고른 텅스텐)·형광등(임상, 차갑게)·
//      기계(파랑)·꿈(보라)·성소(금빛). 실내 규칙(사용자 2026-11-08 "실내엔 불(화염) 없게, 있어도 전구등") — 실내의 불꽃 광원은 전구 빛으로 바꾼다.
//   2) 지역마다 한 번 세계 좌표 조명맵(칸당 4텍셀)을 굽는다 — 걸을 수 있는 칸으로만 퍼지는 거리(다익스트라)라 벽 너머로 새지 않고, 모퉁이를 돌면 빨리 약해진다.
//      광원마다 제 몫을 따로 구워 더하므로, 등 몇 개만 바뀌면(걷는 중 R91 벽 등이 청크 따라 다시 놓일 때 등) 그 등 둘레 타일만 다시 굽는다.
//   3) 지형 재질(바닥·벽·덩어리 지형·벽 장식·바닥 무늬)에 셰이더 몇 줄을 붙여 색 × (지역 바탕빛 + 조명맵 + 영웅 둘레 빛) — 1 을 넘어 실제로 밝힌다.
//      벽 옆면은 그 앞 바닥 칸의 빛을 받고(높을수록 약하게), 벽 윗면·지붕은 바탕빛 위주(검은 덩어리 → 길·방이 또렷). R89 색 보정 다음에 곱한다.
//   4) 바닥 소품(그림 명령)은 발밑 빛으로 색을 곱한다(R89 가 하던 소품 어둡게를 대신). 영웅·몹은 R453 이 같은 빛을 받아 맞춘다.
//   5) R451 이 켜져 있을 때만 R89 화면 빛 사각형·R300 지역 어둡게·빛 웅덩이·R123 가짜 불빛 타원을 쉰다(끄면 예전 그대로).
//      R335 원형 어둠(사용자가 고른 기본)은 그대로 두고, 먼 등불 자리만 구멍을 내 어둠 속 불빛이 보이게 한다.
//  본편(STORY)에서만, 바닥이 세계 층(R81)으로 그려지는 지역만 — 사몽(DREAM)·시야 제한(횃불·손전등) 모드·쉼터·마을은 예전 빛을 쓴다. 끄기: 설정 '국지 조명 (R451)' 또는 localStorage['storyworld.r451.localLight']='{"on":false}'.
(()=>{'use strict';
if(window.__STORYWORLD_LOCAL_LIGHT_R451__)return;
const A=window.StoryPhase1,C=A?.ThreeRenderer?.prototype;if(!A||!C)return;
const REV='R451-local-light-9',KEY='storyworld.r451.localLight';
const DEFAULTS=Object.freeze({on:true,flicker:true});
let prefs={...DEFAULTS};try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in DEFAULTS)if(typeof s[k]==='boolean')prefs[k]=s[k];}catch(_){}
const stats={frames:0,owned:0,bakes:0,bakeMs:0,deltas:0,deltaMs:0,deltaMaxMs:0,deltaLights:0,deltaTiles:0,lights:0,lightsUsed:0,blockers:0,texels:0,patched:0,scans:0,sigScans:0,rowsLit:0,coversLit:0,corpsesLit:0,holes:0,stutters:0,errors:0};let lastError=null,disposed=false;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},finite=v=>Number.isFinite(v);

// ---- 지역 바탕빛(어둠 바탕) · 영웅 둘레 빛 ---------------------------------------------------------------------------
// k = 빛 없는 곳 밝기(곱), c = 바탕빛 색. 바깥(달빛)은 살짝 차게, 실내는 중성, 늪은 녹, 재는 붉게(색채심리 9절: 차가움=위협, 따뜻함=안전).
//  바깥(out)은 달빛처럼 살짝 차게, 건물 안(in)은 중성·따뜻하게(병원·기계는 차게), 동굴(cave)은 가장 어둡게 — 실내·실외는 R450 PLACE 표(정본·지역 이름 근거).
//  참고 화면(평균 밝기 .21~.35)은 '어둡게'보다 '빛 둘레가 확실히 밝고 바탕은 읽히게'였다 — 빛 없는 곳도 바닥 결이 보이는 밝기(실외 .76~.8, 실내 .7)로 두고,
//  어둠은 광원 둘레와의 차이(대비)·R335 원형 어둠(가볍게)으로 만든다. 보정(2026-11-09, 들어간 뒤 9초 화면): 실외 정원·늪·재·돌 .82~.86 → 화면 어두운 곳 78~86%(호러 규칙 70~85% 근처). 예전 화면(R89 들고 다니는 빛 가장자리 .62 × R300 .84)보다 바탕을 조금 올린다.
const AMB=Object.freeze({
 clinical:{k:.74,c:[.9,.96,1.03]},domestic:{k:.76,c:[.96,.96,.98]},garden:{k:.86,c:[.87,.95,1.04]},cave:{k:.68,c:[.86,.92,1.03]},swamp:{k:.82,c:[.88,.98,.93]},
 ash:{k:.82,c:[1,.93,.88]},stone:{k:.82,c:[.89,.94,1.04]},forge:{k:.74,c:[1,.92,.85]},snow:{k:.66,c:[.9,.95,1.05]},coast:{k:.8,c:[.86,.94,1.05]},
 memory:{k:.76,c:[.94,.92,1.04]},neural:{k:.74,c:[.88,.95,1.05]},regional:{k:.84,c:[.9,.95,1.03]}});
const AMB_IN=Object.freeze({clinical:{k:.7,c:[.93,.97,1]},neural:{k:.68,c:[.9,.96,1.03]},memory:{k:.7,c:[.97,.94,1.02]},default:{k:.7,c:[1,.96,.91]}});
const AMB_CAVE=Object.freeze({k:.6,c:[.88,.92,1]});
// 빛 곱의 어깨: .92 를 넘는 몫은 부드럽게 눌러 최대 1.5 — 밝은 바닥(병원 타일)이 광원 밑에서 하얗게 날아가 결을 잃지 않게.
const KNEE=.92,SHOULDER=.58,shoulder=v=>v<=KNEE?v:KNEE+SHOULDER*(1-Math.exp(-(v-KNEE)/SHOULDER));
// R810 밤 지역: 채널마다 누르면 등불 밑 빨강만 눌려(2.0→1.41, 파랑 .97 그대로) 호박색이 바랜다 → 가장 밝은 채널로 한 번에 눌러 색 비율을 지킨다(무릎 아래는 같음).
const shoulderHue=L=>{const m=Math.max(L[0],L[1],L[2]);if(!(m>KNEE))return L.map(v=>shoulder(v));const k=shoulder(m)/m;return L.map(v=>v*k);};
// R810 불면귀 밤(사용자 2026-11-11 "불면귀 맵 홍보영상맵으로 쓸 정도로"): 두 구역만 바탕빛을 남색 달빛으로 낮추고(귀비탕 영상의 창살 너머 달빛),
//  등불은 더 진한 호박색·더 세게, 반지름은 줄여(7.8→4칸) 길 전체가 아닌 석등 둘레 웅덩이로 — 길을 다 덮으면 어깨 눌림으로 흰 베이지 띠가 됐다(헤드리스 실측)(색채심리 9절: 차가운 바탕=위협, 따뜻한 등불=잠들지 못한 집의 기척).
//  헤드리스 실측(전): 바탕 .8·[.86,.94,1.05] 에 R123 세피아까지 겹쳐 화면 파랑-빨강 평균 -0.03~-0.04(누런 모래빛), 호박빛 화소 0.2~1%.
const NIGHT_R810=Object.freeze({last302:Object.freeze({k:.68,c:[.62,.8,1.2],lampK:1.4,lampR:.58,lampC:[1,.46,.12],heroC:[.8,.88,1.02],grade:[.85,.94,1],hue:1,pools:.42,poolR:.7}),last303:Object.freeze({k:.7,c:[.58,.8,1.28],lampK:1.4,lampR:.58,lampC:[1,.46,.08],heroC:[.8,.88,1.02],grade:[.85,.93,1],hue:1,pools:.42,poolR:.7})});
//  grade: 장면 맨 끝에 곱하는 밤 색(빨강 ×.88·초록 ×.94) — 나무·기와집·몹 그림은 바닥 빛을 일부만 받아 갈색이 남아 밤이 반쯤만 읽혔다(헤드리스 실측, 숲이 많은 last303 파랑-빨강 -0.013).
//   화면 전체 곱하기 판 1장(R300 어둡게 판과 같은 섞기)을 장면 맨 뒤(renderOrder 1e6)에 — 영웅도 함께 살짝 푸르다(영화의 밤 보정). 두 구역 밖·R451 을 안 맡는 때는 숨긴다.
function nightGrade(r,a,on){try{let q=r.__r810Grade;const want=on&&!!a?.grade;if(!q){if(!want)return;const T=r.T;
  q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{g:{value:new T.Vector3(1,1,1)}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform vec3 g;void main(){gl_FragColor=vec4(g,1.);}',
   transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,toneMapped:false}));
  q.name='r810-night-grade';q.renderOrder=1e6;q.frustumCulled=false;q.layers.set(2);q.userData={presentationOnly:true,r451:true};r.__r810Grade=q;}
 if(q.parent!==r.scene&&want)r.scene.add(q);q.visible=want;if(want)q.material.uniforms.g.value.set(a.grade[0],a.grade[1],a.grade[2]);}catch(e){fail(e);}}
const nightOf=id=>Object.prototype.hasOwnProperty.call(NIGHT_R810,id)?NIGHT_R810[id]:null;
function ambientFor(fam,kind,id){const N=nightOf(id);if(N&&kind!=='in'&&kind!=='cave')return N;if(kind==='in')return AMB_IN[fam]||AMB_IN.default;if(kind==='cave')return AMB_CAVE;return AMB[fam]||AMB.regional;}
// 영웅이 들고 다니는 빛(R89 의 따뜻한 중심을 이어받음): 반지름(칸)·세기·색. 등불 웅덩이가 묻히지 않게 등불보다 약하게.
const HERO=Object.freeze({r:6.6,k:.36,c:[1,.92,.8]});
// ---- 광원 종류 -------------------------------------------------------------------------------------------------
// c 색, k 세기(바닥 한가운데 더해지는 밝기), r 반지름(칸), fl 깜빡임 폭.
const TYPE=Object.freeze({
 fire:{c:[1,.55,.22],k:1.1,r:5.6,fl:.1},lamp:{c:[1,.7,.4],k:1.0,r:5.4,fl:.04},bulb:{c:[1,.79,.52],k:1.0,r:5.6,fl:0},
 fluor:{c:[.8,.92,1],k:.92,r:5.8,fl:0,stutter:true},tech:{c:[.48,.76,1],k:.88,r:5,fl:.02},magic:{c:[.66,.6,1],k:.9,r:5,fl:.04},holy:{c:[1,.86,.54],k:1.05,r:6,fl:.02}});
const FIRE=/candle|torch|brazier|fire|flame|hearth|bonfire|campfire|pyre|ember|화로|횃불|촛불|모닥/i,BULB=/bulb|caged|chandelier|sconce|ceiling|전구|샹들리에/i,
 TECH=/monitor|screen|neon|server|machine|console|전극|기계/i,MAGIC=/crystal|rune|sigil|arcane|orb|수정|룬/i,LAMP=/lantern|lamp|oil|등잔|등불|랜턴/i;
function classify(label,fam,indoor,color,fireOk){const s=String(label||'');let t=FIRE.test(s)?'fire':BULB.test(s)?'bulb':TECH.test(s)?'tech':MAGIC.test(s)?'magic':LAMP.test(s)?'lamp':null;
 if(!t){// R92 세움 등은 이름에 지역만 있다(lights_ash_01 …): 지역으로 고른다.
  if(/_(ash|forge)_/.test(s))t='fire';else if(/_(hospital|domestic)_/.test(s))t='bulb';else if(/_dream_/.test(s))t=color&&color[2]>color[0]?'magic':'lamp';else t='lamp';}
 if(color&&(color[2]>color[0]+.1||color[1]>color[0]+.1))t='magic';              // 파란 수정·초록 가마솥 같은 색 있는 등은 제 색 그대로
 if(indoor&&t==='fire'&&!fireOk)t='bulb';                                      // 실내엔 불꽃 대신 전구(사용자 2026-11-08) — 화덕·불타는 호텔은 예외
 if(fam==='clinical'&&(t==='bulb'||t==='lamp'))t='fluor';                       // 병원: 차가운 형광등(정본 "차가운 형광등과 소독약 냄새")
 if(fam==='neural'&&(t==='bulb'||t==='lamp'))t='tech';
 return t;}

// ---- 지역 정보 -------------------------------------------------------------------------------------------------
function familyOf(r){try{const L=r?.exploration,z=typeof zone!=='undefined'?zone:null;
  const f=L?.surface?.art?.r81Environment||L?.worldWardR81?.environment?.family||(z==='ep1a08'||L?.hospitalCoreB2&&!L?.worldWardR81?'clinical':null)||window.__STORYWORLD_ENVIRONMENT_R81__?.specs?.[z]?.family;
  return AMB[f]?f:'regional';}catch(_){return'regional';}}
// 실내·실외·동굴·기억 공간: R450 PLACE 표(정본·지역 이름 근거) → 없으면 R406 indoorOf.
function placeKind(r){try{const f=window.__STORYWORLD_WEATHER_R450__?.placeOf;if(typeof f==='function')return f(r)?.kind||'out';}catch(_){}
 try{return window.__STORYWORLD_PROPS_PLACE_R406__?.indoorOf?.(r)?'in':'out';}catch(_){return'out';}}
// 실내라도 불꽃을 그대로 두는 곳: 검은 공방(화덕)·불타는 호텔(정본이 불길 속).
const FIRE_OK=new Set(['kair07','ep1b07']);
// 빛이 닿는 거리(장소별): 실외 등불은 탁 트인 땅에 넓고 옅게 퍼진다(반지름 ×1.25·세기 ×1.12), 동굴은 그 사이, 건물 안은 방 크기 그대로.
//  (보정 2026-11-09: 실외 화면이 89~92% 어두워 호러 규칙 70~85% 를 넘었다 → 등불 웅덩이를 넓혀 78~87%)
const REACH=Object.freeze({out:Object.freeze({k:1.12,r:1.25}),cave:Object.freeze({k:1.05,r:1.12}),in:Object.freeze({k:1,r:1}),void:Object.freeze({k:1,r:1})});
// 숨긴 소품(r303Hide: R303 문 곁·R412 벽 속·R449 공간 정리로 쉬는 R224 가구 — 화로 r80-039 포함)은 그려지지 않으니 빛도 내지 않는다.
// 엔진 drawProp 이 건너뛰는 소품(visible:false·enabled:false·disabled·destroyed — R169 길 비우기, R438/R443 보스방 정리, R114 보스가 던진 가구)도 같다.
const drawnProp=p=>!!p&&!p.r303Hide&&p.visible!==false&&p.enabled!==false&&p.disabled!==true&&p.destroyed!==true;
const isLightProp=p=>{if(!drawnProp(p))return false;try{const f=window.__STORYWORLD_DARK_R123__?.isLight;return typeof f==='function'&&!!f(p);}catch(_){return false;}};

// 진짜 광원 목록(지역·소품 수·숨긴 소품 수·등 자리가 바뀔 때만 다시 만든다 — R449 는 방을 처음 볼 때 R224 가구를 숨기고 제 가구를 붙인다)
//  R91 벽 등은 지금 불러온 청크의 벽에만 놓이므로 걸으면 자리가 바뀐다(개수가 같아도) — 자리 해시로 알아챈다. 다시 굽기는 바뀐 등 몫만(bakeDelta).
let lightCache=null;
function posHash(ps){let h=ps.length|0;for(const p of ps)h=Math.imul(h,31)+Math.round((+p.x||0)*100)*7919+Math.round((+p.y||0)*100)|0;return h;}
function collect(r){const L=r?.exploration;if(!L)return[];const r92=window.__STORYWORLD_VISUAL_R92__,r91=window.__STORYWORLD_VISUAL_R91__,T412=window.__STORYWORLD_PROPS_TIDY_R412__;
 let hid=0;for(const p of r.props||[])if(p&&!drawnProp(p))hid++;
 const p92=r92?.lightPoints?.()||[],p91=r91?.lightPoints?.()||[],sig=[typeof zone!=='undefined'?zone:'',r.props?.length||0,hid,posHash(p92),posHash(p91),T412?.ver?.()||0,!!r.altar].join('|');
 if(lightCache&&lightCache.room===r&&lightCache.layout===L&&lightCache.sig===sig)return lightCache.list;
 const fam=familyOf(r),place=placeKind(r),indoor=place==='in',fireOk=FIRE_OK.has(r.id),G=REACH[place]||REACH.out,list=[];
 const add=(x,y,label,color,src)=>{if(!finite(x)||!finite(y))return;if(list.some(q=>Math.hypot(q.x-x,q.y-y)<.6))return;const type=classify(label,fam,indoor,color,fireOk),T=TYPE[type];
  const c=(type==='magic'||type==='lamp'&&color&&!indoor)&&Array.isArray(color)?color.slice(0,3):T.c;
  const N=(type==='lamp'||type==='fire')&&!indoor?nightOf(r.id):null;/* R810: 불면귀 밤의 등불·화로는 진한 호박색으로 더 세게 */
  list.push({x,y,type,color:N?N.lampC.slice():c,k:T.k*G.k*(N?N.lampK:1),r:T.r*G.r*(N?N.lampR:1),fl:T.fl,stutter:!!T.stutter,src,id:String(label||'').slice(0,48),ph:((Math.abs(x*12.9898+y*78.233)*43758.5453)%1)*6.283});};
 for(const p of p92)add(p.x,p.y,p.id,p.color,'r92');
 for(const p of p91)add(p.x,p.y,p.id,null,'r91');
 for(const p of r.props||[])if(isLightProp(p))add(p.x,p.y,[p.r74Prop,p.r105Prop,p.r115Prop,p.kind,p.id,p.path].join(' '),null,'prop');
 if(r.altar&&finite(r.altar.x+r.altar.y))add(r.altar.x,r.altar.y,'altar holy','','altar');
 for(const l of list)if(l.src==='altar'){l.type='holy';Object.assign(l,{color:TYPE.holy.c,k:TYPE.holy.k*G.k,r:TYPE.holy.r*G.r,fl:TYPE.holy.fl});}
 // 굽기 열쇠는 실제 빛 목록(자리·종류·세기·반지름) — R412 가 등과 상관없는 소품을 옮겨 판이 바뀌어도(들어간 뒤 10~13초) 빛이 그대로면 다시 굽지 않는다
 const lsig=list.map(l=>l.x.toFixed(2)+','+l.y.toFixed(2)+','+l.type+','+l.k.toFixed(3)+','+l.r.toFixed(2)+','+l.color.map(v=>(+v).toFixed(2)).join(':')).join('|');
 lightCache={room:r,layout:L,sig,lsig,list,fam,indoor,place};return list;}

// ---- 조명맵 굽기 -------------------------------------------------------------------------------------------------
// 칸(a,b) = [a,a+1)×[b,b+1) (explorationBlocked 와 같음). 텍셀 = 1/S 칸. 막힌 텍셀: 바닥 칸 밖 + 벽 자리.
//  벽은 충돌과 같은 축 정렬 상자(x,y 중심 · width=가로 폭 · depth=세로 폭)로 막는다 — R219 세로벽은 width .24·depth 10 이라
//  depth 를 '두께'로 읽으면 벽 둘레 5칸이 통째로 막혀 빛이 퍼지지 못한다(R451-1 실측: 벽 등 8개가 하나도 안 켜짐).
//  허리 아래 가구 충돌(높이 1.2 미만: 조리대·수레 등)은 빛을 막지 않는다. 반 텍셀 넓혀 .24 얇은 벽도 텍셀 두 줄로 막는다.
const LMAX=2,LOW_BLOCK=1.2;
// 다익스트라 더미(거리·텍셀 번호): 형식 배열 하나를 돌려 쓴다 — 칸마다 [d,i] 배열을 만들면 쓰레기 수거로 프레임이 튄다.
let HD=new Float64Array(8192),HI=new Int32Array(8192),HN=0,HPD=0,DS=new Float64Array(8192);
function hPush(d,i){if(HN>=HD.length){const nd=new Float64Array(HD.length*2),ni=new Int32Array(HD.length*2);nd.set(HD);ni.set(HI);HD=nd;HI=ni;}
 let k=HN++;while(k>0){const p=(k-1)>>1;if(HD[p]<=d)break;HD[k]=HD[p];HI[k]=HI[p];k=p;}HD[k]=d;HI[k]=i;}
function hPop(){const top=HI[0];HPD=HD[0];HN--;if(HN>0){const d=HD[HN],i=HI[HN];let k=0;for(;;){const l=2*k+1;if(l>=HN)break;const r=l+1,m=r<HN&&HD[r]<HD[l]?r:l;if(HD[m]>=d)break;HD[k]=HD[m];HI[k]=HI[m];k=m;}HD[k]=d;HI[k]=i;}return top;}
function wallBox(w){if(!w||w.decorative)return null;if(finite(w.height)&&w.height<LOW_BLOCK)return null;
 if(finite(w.x+w.y+w.width+w.depth)&&w.width>0&&w.depth>0)return[w.x-w.width/2,w.y-w.depth/2,w.x+w.width/2,w.y+w.depth/2];
 if(Array.isArray(w.endpoints)&&w.endpoints.length===2){const[a,b]=w.endpoints,t=(finite(w.thickness)?w.thickness:.24)/2;if(!finite(a[0]+a[1]+b[0]+b[1]))return null;
  return[Math.min(a[0],b[0])-t,Math.min(a[1],b[1])-t,Math.max(a[0],b[0])+t,Math.max(a[1],b[1])+t];}
 return null;}
function grid(L){const cells=L?.floorCells;if(!Array.isArray(cells)||!cells.length)return null;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const c of cells){const a=c[0],b=c[1];if(a<x0)x0=a;if(b<y0)y0=b;if(a>x1)x1=a;if(b>y1)y1=b;}
 const PAD=2,gx0=x0-PAD,gy0=y0-PAD,cw=x1-x0+1+2*PAD,ch=y1-y0+1+2*PAD,S=clamp(Math.floor(1024/Math.max(cw,ch)),2,4),W=cw*S,H=ch*S,open=new Uint8Array(W*H);
 for(const c of cells){const tx=(c[0]-gx0)*S,ty=(c[1]-gy0)*S;for(let j=0;j<S;j++){const row=(ty+j)*W;for(let i=0;i<S;i++)open[row+tx+i]=1;}}
 const half=.5/S+.01;let walls=0;
 for(const w of L.walls||[]){const b=wallBox(w);if(!b)continue;walls++;const ax=b[0]-half,ay=b[1]-half,bx=b[2]+half,by=b[3]+half;
  for(let y=Math.max(0,Math.floor((ay-gy0)*S));y<=Math.min(H-1,Math.ceil((by-gy0)*S));y++){const py=gy0+(y+.5)/S;if(py<ay||py>by)continue;
   for(let x=Math.max(0,Math.floor((ax-gx0)*S));x<=Math.min(W-1,Math.ceil((bx-gx0)*S));x++){const px=gx0+(x+.5)/S;if(px>=ax&&px<=bx)open[y*W+x]=0;}}}
 return{W,H,S,gx0,gy0,open,walls};}
// 씨앗 → 텍셀 직선이 열린 텍셀만 지나는지(반 텍셀 걸음). 벽은 늘 텍셀 두 줄 이상이라 대각선으로 새지 않는다.
function seen(open,W,sx,sy,tx,ty){const dx=tx-sx,dy=ty-sy,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))*2);for(let s=1;s<n;s++){const f=s/n;if(!open[Math.floor(sy+dy*f)*W+Math.floor(sx+dx*f)])return false;}return true;}
const bell=t=>t>=1?0:(1-t*t)*(1-t*t)*.72+(1-t)*(1-t)*(1-t)*.28;   // 종 모양 + 가까운 곳 조금 더 진하게
const NDI=[1,-1,0,0,1,1,-1,-1],NDJ=[0,0,1,-1,1,-1,1,-1],NDC=[1,1,1,1,Math.SQRT2,Math.SQRT2,Math.SQRT2,Math.SQRT2],KW=[1,2,1],TILE=32;
// 광원 하나의 몫(제 상자 안만): 걸을 수 있는 텍셀로만 퍼지는 거리(다익스트라) + 보이는 곳은 직선거리. → {i0,j0,i1,j1,bw,data(rgb)} 또는 null(묻힌 등)
function lightContrib(G,l){const{W,H,S,gx0,gy0,open}=G,R=l.r*S,lx=(l.x-gx0)*S,ly=(l.y-gy0)*S;if(!(R>0)||!finite(lx+ly))return null;
 const i0=Math.max(0,Math.floor(lx-R-2)),i1=Math.min(W-1,Math.ceil(lx+R+2)),j0=Math.max(0,Math.floor(ly-R-2)),j1=Math.min(H-1,Math.ceil(ly+R+2));if(i1<i0||j1<j0)return null;
 // 씨앗: 광원 텍셀 하나. 막혔으면(벽 등·벽 붙은 소품) 1.5칸 안에서 가장 가까운 열린 텍셀 하나 — 여러 개를 심으면 얇은 벽 너머로 샌다.
 const seedR=1.5*S,li=Math.floor(lx),lj=Math.floor(ly);let sk=-1,sd=Infinity;
 if(li>=0&&lj>=0&&li<W&&lj<H&&open[lj*W+li]){sk=lj*W+li;sd=Math.hypot(li+.5-lx,lj+.5-ly);}
 else for(let j=Math.max(j0,Math.floor(ly-seedR));j<=Math.min(j1,Math.ceil(ly+seedR));j++)for(let i=Math.max(i0,Math.floor(lx-seedR));i<=Math.min(i1,Math.ceil(lx+seedR));i++){const k=j*W+i;if(!open[k])continue;
  const d=Math.hypot(i+.5-lx,j+.5-ly);if(d<=seedR&&d<sd){sd=d;sk=k;}}
 if(sk<0)return null;
 const bw=i1-i0+1,n=bw*(j1-j0+1),si=sk%W,sj=(sk-si)/W;if(DS.length<n)DS=new Float64Array(n*2);const dist=DS;dist.fill(Infinity,0,n);/* 거리는 64비트 — 32비트로 반올림되면 꺼낸 값이 저장값보다 커져 'd>dist' 로 건너뛴다 */
 dist[(sj-j0)*bw+si-i0]=sd;HN=0;hPush(sd,sk);
 while(HN>0){const k=hPop(),d=HPD,i=k%W,j=(k-i)/W;if(d>dist[(j-j0)*bw+i-i0])continue;
  for(let q=0;q<8;q++){const di=NDI[q],dj=NDJ[q],ni=i+di,nj=j+dj;if(ni<i0||nj<j0||ni>i1||nj>j1)continue;const nk=nj*W+ni;if(!open[nk])continue;
   if(di&&dj&&(!open[j*W+ni]||!open[nj*W+i]))continue;                        // 대각선으로 벽 모서리를 깎아 지나가지 않는다
   const nd=d+NDC[q],nl=(nj-j0)*bw+ni-i0;if(nd<dist[nl]&&nd<=R){dist[nl]=nd;hPush(nd,nk);}}}
 // 보이는 텍셀은 직선거리(둥근 웅덩이·빛 그림자 경계), 모퉁이 뒤는 돌아간 거리로 약하게(반사광 정도)만.
 const sx=si+.5,sy=sj+.5,cr=l.color[0]*l.k,cg=l.color[1]*l.k,cb=l.color[2]*l.k,data=new Float32Array(n*3);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const q=(j-j0)*bw+i-i0,d=dist[q];if(!(d<=R))continue;const e=sd+Math.hypot(i+.5-sx,j+.5-sy);let f;
  if(e<=R&&seen(open,W,sx,sy,i+.5,j+.5))f=bell(e/R);else f=bell(d/R)*.3*Math.exp(-Math.max(0,d-e)/(S*.9));
  if(f>0){data[q*3]=cr*f;data[q*3+1]=cg*f;data[q*3+2]=cb*f;}}
 return{i0,j0,i1,j1,bw,data};}
// 몫 상자(+부드럽게 할 1텍셀)가 닿는 타일(32×32 텍셀) 번호들
function markTiles(G,c,set){const nx=Math.ceil(G.W/TILE);for(let ty=Math.floor(Math.max(0,c.j0-1)/TILE);ty<=Math.floor(Math.min(G.H-1,c.j1+1)/TILE);ty++)for(let tx=Math.floor(Math.max(0,c.i0-1)/TILE);tx<=Math.floor(Math.min(G.W-1,c.i1+1)/TILE);tx++)set.add(ty*nx+tx);}
// 타일 하나를 다시: (타일+1텍셀) 범위에 광원 몫을 더하고, 열린 텍셀끼리만 [1,2,1]² 로 부드럽게 → acc. 빛 그림자 경계가 계단처럼 보이지 않게, 벽 너머로는 섞지 않는다.
function smoothTile(G,acc,cs,t){const{W,H,open}=G,nx=Math.ceil(W/TILE),tx=t%nx,ty=(t-tx)/nx,x0=tx*TILE,y0=ty*TILE,x1=Math.min(W-1,x0+TILE-1),y1=Math.min(H-1,y0+TILE-1);
 const rx0=Math.max(0,x0-1),ry0=Math.max(0,y0-1),rx1=Math.min(W-1,x1+1),ry1=Math.min(H-1,y1+1),rw=rx1-rx0+1,raw=new Float32Array(rw*(ry1-ry0+1)*3);
 for(const c of cs){const a0=Math.max(rx0,c.i0),a1=Math.min(rx1,c.i1),b0=Math.max(ry0,c.j0),b1=Math.min(ry1,c.j1);if(a1<a0||b1<b0)continue;
  for(let j=b0;j<=b1;j++){let s=((j-c.j0)*c.bw+a0-c.i0)*3,d=((j-ry0)*rw+a0-rx0)*3;for(let i=a0;i<=a1;i++,s+=3,d+=3){raw[d]+=c.data[s];raw[d+1]+=c.data[s+1];raw[d+2]+=c.data[s+2];}}}
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const k=j*W+i;if(!open[k]){acc[k*3]=acc[k*3+1]=acc[k*3+2]=0;continue;}let ws=0,a0=0,a1=0,a2=0;
  for(let dj=-1;dj<=1;dj++){const y=j+dj;if(y<0||y>=H)continue;for(let di=-1;di<=1;di++){const x=i+di;if(x<0||x>=W||!open[y*W+x])continue;const w=KW[di+1]*KW[dj+1],q=((y-ry0)*rw+x-rx0)*3;ws+=w;a0+=raw[q]*w;a1+=raw[q+1]*w;a2+=raw[q+2]*w;}}
  acc[k*3]=a0/ws;acc[k*3+1]=a1/ws;acc[k*3+2]=a2/ws;}}
const lightKey=l=>(+l.x).toFixed(2)+','+(+l.y).toFixed(2)+','+l.type+','+(+l.k).toFixed(3)+','+(+l.r).toFixed(2)+','+l.color.map(v=>(+v).toFixed(2)).join(':');
// 바뀐 빛만 다시: 빠진 등·새 등의 상자가 닿는 타일만 다시 더하고 부드럽게 한다(나머지 몫은 그대로 재사용). 결과는 처음부터 구운 것과 같다(qa/r451 검사).
//  예전엔 등 하나만 바뀌어도 지역 전체를 다시 구웠다 — R91 벽 등이 청크 따라 다시 놓일 때마다 걷는 중에 30~60ms 멈춤(독립 심사 실측: 걸으면 굽기 4→14번).
function bakeDelta(B,lights){const G=B.G,next=new Map(),dirty=new Set();let added=0,removed=0;
 for(const l of lights){const key=lightKey(l);if(next.has(key))continue;if(B.contribs.has(key)){next.set(key,B.contribs.get(key));continue;}
  const c=lightContrib(G,l);next.set(key,c);if(c){added++;markTiles(G,c,dirty);}}
 for(const[key,c]of B.contribs)if(c&&!next.has(key)){removed++;markTiles(G,c,dirty);}
 B.contribs=next;const cs=[...next.values()].filter(Boolean);B.used=cs.length;for(const t of dirty)smoothTile(G,B.acc,cs,t);
 return{added,removed,tiles:dirty};}
// 순수 계산(텍스처 없이) — qa/r451 이 직접 시험한다. L: {floorCells, walls}, lights: [{x,y,r,k,color}] → {G, acc(rgb), used, contribs, tiles}
function bakeAcc(L,lights){const G=grid(L);if(!G)return null;const B={G,acc:new Float32Array(G.W*G.H*3),contribs:new Map(),used:0};B.tiles=bakeDelta(B,lights).tiles;return B;}
function encodeTiles(G,acc,data,tiles){const{W,H}=G,nx=Math.ceil(W/TILE),s=255/LMAX;
 for(const t of tiles){const tx=t%nx,ty=(t-tx)/nx,x0=tx*TILE,y0=ty*TILE,x1=Math.min(W-1,x0+TILE-1),y1=Math.min(H-1,y0+TILE-1);
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const k=j*W+i;data[k*4]=Math.min(255,acc[k*3]*s);data[k*4+1]=Math.min(255,acc[k*3+1]*s);data[k*4+2]=Math.min(255,acc[k*3+2]*s);}}}
function bake(o,r,rm,lights){const t0=performance.now(),B=bakeAcc(rm.exploration,lights);if(!B)return false;const{G,acc,used}=B,{W,H,S,gx0,gy0,open}=G;
 const data=new Uint8Array(W*H*4);for(let k=0;k<W*H;k++)data[k*4+3]=open[k]?255:0;encodeTiles(G,acc,data,B.tiles);
 const T=r.T;o.tex?.dispose?.();const tex=new T.DataTexture(data,W,H,T.RGBAFormat);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;tex.generateMipmaps=false;tex.needsUpdate=true;
 o.tex=tex;o.data=data;o.B=B;o.grid={W,H,S,gx0,gy0,open,acc};U.r451Map.value=tex;U.r451Box.value.set(gx0,gy0,S/W,S/H);
 stats.bakes++;stats.bakeMs=Math.round(performance.now()-t0);stats.lights=lights.length;stats.lightsUsed=used;stats.blockers=G.walls;stats.texels=W*H;return true;}
// 같은 지역에서 빛 목록만 바뀌었을 때: 바뀐 몫의 타일만 다시 굽고 텍스처는 그 자리에서 고친다(새로 만들지 않음).
function rebake(o,lights){const t0=performance.now(),d=bakeDelta(o.B,lights);if(d.tiles.size){encodeTiles(o.B.G,o.B.acc,o.data,d.tiles);o.tex.needsUpdate=true;}
 stats.deltas++;stats.deltaMs=Math.round((performance.now()-t0)*10)/10;stats.deltaMaxMs=Math.max(stats.deltaMaxMs,stats.deltaMs);stats.deltaLights+=d.added+d.removed;stats.deltaTiles+=d.tiles.size;
 stats.lights=lights.length;stats.lightsUsed=o.B.used;return true;}
// CPU 쪽 같은 빛(소품 색·R453 영웅·몹 색·R450 먼지): 칸 좌표 → [r,g,b] (바탕빛 + 조명맵 + 영웅 빛, 깜빡임 제외).
function mapAt(x,y){const g=o451.grid;if(!g)return[0,0,0];const fx=(x-g.gx0)*g.S-.5,fy=(y-g.gy0)*g.S-.5,i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,out=[0,0,0];let wsum=0;
 for(const[di,dj,w]of[[0,0,(1-u)*(1-v)],[1,0,u*(1-v)],[0,1,(1-u)*v],[1,1,u*v]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=g.W||b>=g.H)continue;const k=b*g.W+a;if(!g.open[k])continue;wsum+=w;for(let c=0;c<3;c++)out[c]+=g.acc[k*3+c]*w;}
 if(wsum>0&&wsum<1)for(let c=0;c<3;c++)out[c]/=wsum;                          // 벽에 붙은 발밑: 열린 쪽 빛만으로
 if(wsum===0){let best=null;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const a=i+di,b=j+dj;if(a<0||b<0||a>=g.W||b>=g.H)continue;const k=b*g.W+a;if(!g.open[k])continue;const s=g.acc[k*3]+g.acc[k*3+1]+g.acc[k*3+2];if(!best||s>best[0])best=[s,k];}
  if(best)for(let c=0;c<3;c++)out[c]=g.acc[best[1]*3+c];}
 return out;}
function lightAt(x,y,opt={}){if(o451.guest&&finite(x+y)){const s=o451.stage;if(!s)return null;const e=s.at(x,y);return e.map((v,i)=>shoulder(1+(s.dim[i]-1)*s.k+v*s.k));}if(!o451.owned||!finite(x+y))return null;const m=mapAt(x,y),a=o451.amb,h=o451.hero,c=HERO.c;
 const hd=h?Math.hypot(x-h.x,y-h.y)/HERO.r:9,hk=opt.noHero?0:HERO.k*o451.heroK*(1-smooth(0,1,hd));
 const s=o451.stage,k=s?s.k:0,e=k>0?s.at(x,y):null,D=(v,i)=>e?v*(1+(s.dim[i]-1)*k)+e[i]*k:v,Q=e?1-.28*k:1;/* R3770 무대 빛이 없으면 예전 값 그대로 */
 const L=[D(a.c[0]*a.k,0)+m[0]*Q+c[0]*hk,D(a.c[1]*a.k,1)+m[1]*Q+c[1]*hk,D(a.c[2]*a.k,2)+m[2]*Q+c[2]*hk];return a.hue?shoulderHue(L):L.map(v=>shoulder(v));}

// ---- 셰이더 덧붙이기 ----------------------------------------------------------------------------------------------
let U=null;
function uniforms(T){if(U)return U;U={r451On:{value:0},r451Map:{value:null},r451Box:{value:new T.Vector4(0,0,1,1)},r451Amb:{value:new T.Vector3(1,1,1)},
 r451Hero:{value:new T.Vector4(0,0,6,0)},r451HeroC:{value:new T.Vector3(1,.93,.82)},r451Fl:{value:Array.from({length:4},()=>new T.Vector4(0,0,1,0))},r451Top:{value:.28},r451Hue:{value:0},
 /* R3770 보스 무대의 빛: 그림(제곱근으로 담은 빛)·놓인 자리·세기·바탕빛 곱 */r451Stage:{value:null},r451StageBox:{value:new T.Vector4(0,0,1,1)},r451StageK:{value:0},r451StageDim:{value:new T.Vector4(1,1,1,1)},/* 벽과 벽 윗면이 무대 빛을 바닥만큼 받는 몫(0 = 예전 그대로) */r451StageLift:{value:0},/* 무대에서 먼 벽은 그 몫을 거둔다(1 = 다 거둠) */r451StageFar:{value:0}};return U;}
const HEAD=`#define R451_KNEE ${KNEE}
#define R451_SH ${SHOULDER}
#ifndef R451_HKT
#define R451_HKT .4
#endif
uniform float r451On;uniform sampler2D r451Map;uniform vec4 r451Box;uniform vec3 r451Amb;uniform vec4 r451Hero;uniform vec3 r451HeroC;uniform vec4 r451Fl[4];uniform float r451Top;uniform float r451Hue;uniform sampler2D r451Stage;uniform vec4 r451StageBox;uniform float r451StageK;uniform vec4 r451StageDim;uniform float r451StageLift;uniform float r451StageFar;
varying vec3 r451P;varying vec3 r451N;
vec3 r451Light(){vec3 n=r451N;bool vert=abs(n.y)<.6;vec2 q=r451P.xz;
 if(vert){vec2 h=n.xz;float hl=length(h);if(hl>1e-4)q+=h/hl*.42;}
 vec2 uv=(q-r451Box.xy)*r451Box.zw;vec3 lm=vec3(0.);
 if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){vec4 s=texture2D(r451Map,uv);lm=s.a>.004?s.rgb/s.a*${LMAX}.:vec3(0.);}
 float f=1.;for(int i=0;i<4;i++){vec4 F=r451Fl[i];f+=F.w*(1.-smoothstep(0.,F.z,length(r451P.xz-F.xy)));}lm*=max(f,0.);
 float up=1.;if(vert)up=mix(1.,.5,smoothstep(1.1,3.,r451P.y));else if(r451P.y>.3)up=r451Top;lm*=up;
 float hd=length(r451P.xz-r451Hero.xy)/max(r451Hero.z,.1);float hk=r451Hero.w*(1.-smoothstep(0.,1.,hd))*(vert?.82:(r451P.y>.3?R451_HKT:1.));
 vec3 am=r451Amb;if(r451StageK>0.){vec2 sv=(q-r451StageBox.xy)*r451StageBox.zw,sc=abs(sv-.5);vec3 st=texture2D(r451Stage,sv).rgb;float wl=float(vert||r451P.y>.3)*(r451StageLift)*(1.-r451StageFar*smoothstep(.30,.46,length(sv-.5)));am*=mix(vec3(1.),mix(r451StageDim.rgb,vec3(1.),wl),r451StageK);lm*=mix(1.,.72,r451StageK);am+=st*st*(r451StageDim.w*r451StageK*mix(up,1.,wl)*(1.-smoothstep(.44,.5,max(sc.x,sc.y))));}
 vec3 L=am+lm+r451HeroC*hk;vec3 Ls=mix(L,R451_KNEE+R451_SH*(1.-exp(-(L-R451_KNEE)/R451_SH)),step(vec3(R451_KNEE),L));
 float r451Mx=max(L.r,max(L.g,L.b));vec3 Lh=r451Mx>R451_KNEE?L*((R451_KNEE+R451_SH*(1.-exp(-(r451Mx-R451_KNEE)/R451_SH)))/r451Mx):Ls;L=mix(Ls,Lh,r451Hue);
 return mix(vec3(1.),L,r451On);}
`;
// 맵 텍셀 알파 = 열린 칸(255)/막힌 칸(0). 선형 보간에서 막힌 텍셀(빛 0)이 섞여 벽가 바닥이 검게 번지지 않도록 rgb/a 로 되돌린다.
const patched=new WeakMap();
const SKIP_NAME=/^r(89-retro|300|450)|halo|fog|pool|-dim$|mote|haze|sky|decor-lit|glow|surgeon|marker|guidance|warn|telegraph|target|select|cursor|shadow-blob/i;
// 세운 판 묶음(법선 없는 판 여러 장을 한 덩어리로): R204 낮은 돌 경계 줄(main R451, 예전엔 Sprite 한 장씩). 판 그림처럼 카메라 쪽 수평 법선으로 앞 바닥 빛을 받는다.
//  이름이 r451 로 시작해도 이 R451 의 것이 아니다 — 예전 이름 건너뛰기(^r451)에 걸려 빛을 못 받고 둘레보다 밝게 떠 보였다.
const BOARD_NAME=/^r451-border-runs:/;
// main R481 숲 덩어리(덤불·가장자리 나무 판 묶음): 법선이 없어 바닥 갈래(위 방향)로 비추되, 영웅 빛 몫만 R204 나무 그림(Sprite, ×.82)과 같게 한다(R451-9, 독립 심사 지적:
//  지붕 몫 ×.4 라 영웅이 지나갈 때 나무·풀은 약 1.3배 밝아지는데 바로 옆 덤불은 약 1.15배 — 영웅 1.2~2.5칸에서 나무가 덤불보다 9~15% 밝았다).
//  등불 빛 몫(r451Top ×.28)은 그대로 둔다 — 세운 판으로 바꾸면 넓은 덤불 판이 밝은 바닥 칸 위에 걸칠 때 판 안에 빛 경계가 생길 수 있다. 덤불·나무 자리는 바닥에서 떨어져 등불 빛은 거의 0.
const GROVE_NAME=/^r481-grove-/;
function eligible(o,rowMeshes){if(o?.isSprite){const m=o.material,name=String(o.name||o.parent?.name||'');   // R204 풀 포기(Sprite) — 예전엔 R89 화면 빛이 함께 어둡게 했다
  if(!m?.isSpriteMaterial||!m.map||m.blending!==undefined&&m.blending!==1||o.userData?.r450||o.userData?.r451||SKIP_NAME.test(name))return null;return[m];}
 if(!o?.isMesh||o.isInstancedMesh&&!o.instanceMatrix)return null;if(rowMeshes.has(o))return null;const name=String(o.name||'');
 if(o.userData?.r450||o.userData?.r451||SKIP_NAME.test(name))return null;
 const mats=Array.isArray(o.material)?o.material:[o.material];const ok=[];
 for(const m of mats){if(!m||!(m.isMeshBasicMaterial||m.isMeshStandardMaterial||m.isMeshLambertMaterial))continue;
  if(m.transparent&&!m.map&&!m.vertexColors)continue;                          // 맨 색 반투명(표시·안내 판)은 그대로
  if(m.blending!==undefined&&m.blending!==1)continue;                           // 더하기·곱하기 섞기(빛·그림자 효과)는 그대로
  ok.push(m);}
 if(ok.length&&BOARD_NAME.test(name))ok.board=true;
 else if(ok.length&&(GROVE_NAME.test(name)||o.userData?.r481===true))ok.grove=true;
 return ok.length?ok:null;}
// R1537: 수묵(R1055)의 화면 계산 한 줄(그 파일의 CALL 과 같은 글). 두 오버레이는 0.5초 타이머로 따로 붙어 차례가 불러올 때마다 달랐고, 수묵이 먼저면 색보정·등불보다 앞에서 계산돼
//  같은 방의 벽·바닥이 어둡고 갈색에 검은 테두리로 굳었다 → 이미 들어와 있으면 빼서 등불 뒤로 옮긴다(수묵이 나중일 때와 같은 셰이더).
const INK='\n#define r1055Ink(c) r1055Wash(c)\ngl_FragColor.rgb=r1055Ink(gl_FragColor.rgb);\n';
function patch(m,T,board,grove){if(patched.has(m))return;
 // R1713: 복제한 재질은 원본의 덧칠 이름을 이미 갖고 있다. 셰이더 글은 한 번만 붙으므로 이름도 한 번만 붙인다(이름이 길어지면 three 가 같은 셰이더를 또 만든다).
 const tagged=(k,t)=>k.includes('|r451',k.lastIndexOf('}')+1)?k:k+t;
 const u=uniforms(T),before=m.onBeforeCompile,key=m.customProgramCacheKey;
 if(m.isSpriteMaterial){// 판 그림: 판 중심(발) 위치의 빛을 받는다. 세운 판이라 벽 옆면처럼(앞 바닥 빛) — 법선은 카메라 쪽 수평.
  const sw=function(shader,...args){if(typeof before==='function')before.call(this,shader,...args);Object.assign(shader.uniforms,u);
   if(!shader.vertexShader.includes('varying vec3 r451P;'))shader.vertexShader='varying vec3 r451P;varying vec3 r451N;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n'+
    '{r451P=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 r451V=-(transpose(mat3(viewMatrix))*vec3(0.,0.,-1.));r451V.y=0.;r451N=dot(r451V,r451V)>1e-6?normalize(r451V):vec3(0.,0.,1.);}');
   if(!shader.fragmentShader.includes('uniform float r451On;'))shader.fragmentShader=HEAD+shader.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\ngl_FragColor.rgb*=r451Light();');};
  if(typeof before==='function')for(const k of Object.keys(before))sw[k]=before[k];
  m.onBeforeCompile=sw;m.customProgramCacheKey=function(){return tagged(typeof key==='function'?key.call(this):'','|r451s');};m.needsUpdate=true;patched.set(m,true);stats.patched++;stats.sprites=(stats.sprites||0)+1;return;}
 const wrapper=function(shader,...args){if(typeof before==='function')before.call(this,shader,...args);Object.assign(shader.uniforms,u);
  if(!shader.vertexShader.includes('varying vec3 r451P;'))shader.vertexShader='varying vec3 r451P;varying vec3 r451N;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+(board?
   '{vec4 r451W=modelMatrix*vec4(transformed,1.);r451P=r451W.xyz;vec3 r451V=-(transpose(mat3(viewMatrix))*vec3(0.,0.,-1.));r451V.y=0.;r451N=dot(r451V,r451V)>1e-6?normalize(r451V):vec3(0.,0.,1.);}':
   '{vec4 r451W=vec4(transformed,1.);vec3 r451Nn=normal;\n#ifdef USE_INSTANCING\nr451W=instanceMatrix*r451W;r451Nn=mat3(instanceMatrix)*r451Nn;\n#endif\nr451W=modelMatrix*r451W;r451P=r451W.xyz;vec3 r451M=mat3(modelMatrix)*r451Nn;r451N=dot(r451M,r451M)>1e-8?normalize(r451M):vec3(0.,1.,0.);}'));
  if(!shader.fragmentShader.includes('uniform float r451On;')){let f=shader.fragmentShader;const ink=f.includes('#include <dithering_fragment>')&&f.includes(INK);if(ink)f=f.replace(INK,'');
   shader.fragmentShader=(grove?'#define R451_HKT .82\n':'')+HEAD+f.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.rgb*=r451Light();'+(ink?INK:''));}};
 if(typeof before==='function')for(const k of Object.keys(before))wrapper[k]=before[k];
 m.onBeforeCompile=wrapper;m.customProgramCacheKey=function(){return tagged(typeof key==='function'?key.call(this):'',(board?'|r451b':grove?'|r451g':'|r451'));};m.needsUpdate=true;patched.set(m,true);stats.patched++;if(board)stats.boards=(stats.boards||0)+1;if(grove)stats.groves=(stats.groves||0)+1;}
function patchScene(r){const T=r.T,rows=new WeakSet();for(const row of r.commands?.rows?.values?.()||[])if(row?.mesh)rows.add(row.mesh);
 r.scene.traverse(o=>{if(!(o.layers.mask&4))return;const ms=eligible(o,rows);if(ms)for(const m of ms)patch(m,T,ms.board,ms.grove);});}
// 장면 맨 윗단 자식 목록의 지문(자식 id 차례). 청크 지형·R452 풀·R91 벽 장식·R81 바깥 판처럼 새 덩어리가 붙거나 빠지면 바뀐다.
//  바뀐 그 프레임에 셰이더를 붙인다 — 0.5초 타이머만 기다리면 새 재질이 그동안 빛 곱 없이(×1) 밝게 보였다가 어두워진다(독립 심사 지적).
//  R204 대지 묶음(r.__r204.group) 자식도 본다 — main R481 숲 덩어리는 R204 가 다 지은 뒤(0.4초 타이머) 그 묶음 안에 붙어 윗단 지문이 그대로라,
//  0.5초 타이머 훑기까지 빛 곱 없이(×1, 바깥 주변빛 .82 대비 약 1.2배) 밝았다가 어두워질 수 있었다. 둘째 단 전부는 보지 않는다(줄 메시가 자주 바뀌어 매 프레임 훑게 됨).
//  타이머 훑기는 그대로 둔다(다른 묶음 안에 나중에 붙는 것·재질만 바꾸는 것).
//  줄 메시(그리기 명령 한 줄 = 메시 하나)는 둘째 단이 아니라 r.scene 의 맨 윗단 자식이다(엔진: commands=new CommandScene({scene:this.scene}), 줄마다 scene.add·scene.remove).
//  그래서 전투 중 줄이 생기고 없어질 때마다 지문이 바뀌어 매 프레임 장면 전체를 훑었다(QA perf-fable: 줄만 바뀐 600프레임에 600번). 줄 메시는 eligible() 이 늘 빼는 것이라 훑어도 붙일 게 없다.
//  → 맨 윗단 자식은 차례 없는 지문(id 섞은 값의 XOR)으로 보고, 장면에 직접 붙은 줄 메시 몫은 같은 값으로 다시 XOR 해 지운다. 줄이 아닌 덩어리가 붙거나 빠지거나 바뀌면 예전처럼 그 프레임에 바뀐다.
const sigMix=id=>{const h=Math.imul(id|0,-1640531535);return h^h>>>15;};
function sceneSig(r){let s=0,x=0,n=0;const a=r?.spatialRoot?.children,b=r?.scene?.children,c=r?.__r204?.group?.children;
 if(a)for(let i=0;i<a.length;i++)s=Math.imul(s,31)+a[i].id|0;
 if(b){n=b.length;for(let i=0;i<b.length;i++)x^=sigMix(b[i].id);const rows=r.commands?.rows,sc=r.scene;
  if(rows&&typeof rows.values==='function')for(const row of rows.values()){const m=row?.mesh;if(m&&m.parent===sc){x^=sigMix(m.id);n--;}}}
 if(c)for(let i=0;i<c.length;i++)s=Math.imul(s,31)+c[i].id|0;
 return s^x^(a?.length||0)<<16^n^(c?.length||0)<<8;}
function patchIfChanged(r,timed){const t=performance.now(),ss=sceneSig(r);if(ss===o451.scanSig&&!(timed&&t>=o451.nextScan))return;
 if(ss!==o451.scanSig)stats.sigScans++;o451.scanSig=ss;o451.nextScan=t+500;stats.scans++;try{patchScene(r);}catch(e){fail(e);}}

// ---- 한 프레임 ------------------------------------------------------------------------------------------------
const o451={owned:false,guest:false,ready:false,stage:null,tex:null,data:null,B:null,grid:null,layout:null,cells:-1,lsig:null,amb:AMB.regional,hero:null,heroK:1,lights:[],nextScan:0,scanSig:0,stutterAt:0,stutterIdx:-1,stutterUntil:0};
const solo=()=>{try{const m=window.__STORYWORLD_COOP_SIM_R62__?.mode;return !m||m()==='off';}catch(_){return true;}};
const sightOn=()=>window.__STORYWORLD_SIGHT24__?.enabled===true;
const reduced=f=>!!(f?.settings?.reducedMotion||typeof settings!=='undefined'&&settings?.reducedMotion);
// 바닥이 세계 층(R81 길·R82 피난처·병원 B2)으로 그려지는 지역만 맡는다 — R81 이 그 아래를 불투명 판으로 덮어 1번 층(옛 지도 그림)이 안 보이는 곳.
//  쉼터·마을(R78 안전 지역: dreamRest·restEp1b·restU2·restLast3·restKairo·restHando·village)은 바닥 대부분이 1번 층 지도 그림이라 이 셰이더가 닿지 않는다.
//  거기서 맡으면 R89 들고 다니는 빛·R300 어둡게만 꺼지고 바닥은 ×1 로 평평하게 밝아진다(독립 심사 지적, 헤드리스 실측 1.16~1.33배) → 예전 빛 그대로 둔다.
function floorOwned(L){if(!L?.floorCells?.length)return false;try{const f=window.__STORYWORLD_WORLD_PRESENTATION_R81__?.eligible;if(typeof f==='function')return !!f(L);}catch(_){}
 return !!(L.hospitalCoreB2||L.worldWardR81||L.refugeR82);}
function wantFor(frame){return !disposed&&prefs.on&&!!frame&&frame.layer==='STORY'&&solo()&&!sightOn()&&typeof room!=='undefined'&&floorOwned(room?.exploration);}
/* R3877 사몽의 보스전: 사몽 방은 R451 이 맡지 않아(바닥 조명맵·바탕빛 없음) R3770 무대 빛이 바닥·벽·소품·몸에 닿지 않았다. 싸우는 동안만 '손님'으로
   셰이더를 켜되 바탕빛은 ×1, 조명맵·영웅 빛·깜빡임은 0 으로 두고 무대 빛만 얹는다. 방에 들어설 때(ready) 셰이더만 미리 붙여 둔다(꺼 두면 ×1 이라 그림은 그대로). */
const dreamy=f=>!disposed&&prefs.on&&f?.layer==='DREAM'&&solo()&&!sightOn();
function guest(r,frame,u){const s=o451.stage,d=dreamy(frame),go=d&&!!s&&s.k>0&&!!s.map;if(d&&(go||o451.ready))patchIfChanged(r,true);if(!go)return false;
 o451.guest=true;o451.layout=null;/* 본편으로 돌아가면 조명맵을 새로 건다 */u.r451Map.value=null;u.r451Box.value.set(1e6,1e6,1,1);u.r451Amb.value.set(1,1,1);u.r451Hue.value=0;u.r451Hero.value.w=0;for(const f of u.r451Fl.value)f.set(0,0,1,0);stageIn(u);u.r451On.value=1;return true;}
function stageIn(u){const s=o451.stage;if(s&&s.k>0&&s.map){u.r451Stage.value=s.map;u.r451StageBox.value.set(s.box[0],s.box[1],s.box[2],s.box[3]);u.r451StageDim.value.set(s.dim[0],s.dim[1],s.dim[2],s.max);u.r451StageK.value=s.k;u.r451StageLift.value=s.lift||0;u.r451StageFar.value=s.far||0;}else{u.r451StageK.value=0;u.r451Stage.value=null;}}
function update(r,frame){const want=wantFor(frame);const u=uniforms(r.T);
 if(!want&&guest(r,frame,u)){o451.owned=false;nightGrade(r,null,false);return;}o451.guest=false;
 if(!want){o451.owned=false;u.r451On.value=0;nightGrade(r,null,false);return;}
 const L=room.exploration,lights=collect(room),lsig=lightCache?.lsig;
 if(o451.layout!==L||o451.cells!==L.floorCells.length||!o451.tex||!o451.B){o451.layout=L;o451.cells=L.floorCells.length;o451.lsig=lsig;o451.scanSig=0;   // 새 지역·새 바닥: 전부 굽고 바로 훑는다
  if(!bake(o451,r,room,lights)){o451.owned=false;u.r451On.value=0;nightGrade(r,null,false);return;}}
 else if(o451.lsig!==lsig){o451.lsig=lsig;rebake(o451,lights);}                // 같은 바닥에서 등만 바뀜: 바뀐 몫만
 o451.lights=lights;/* 같은 빛(굽기 그대로)이어도 목록은 새것으로 — 깜빡임·먼 등불 구멍·R453 이 쓰는 목록 */
 patchIfChanged(r,true);
 const fam=lightCache?.fam||'regional',a=ambientFor(fam,lightCache?.place||'out',room?.id);o451.amb=a;u.r451Amb.value.set(a.c[0]*a.k,a.c[1]*a.k,a.c[2]*a.k);u.r451Hue.value=a.hue?1:0;nightGrade(r,a,true);
 const hero=frame.entities?.find?.(e=>e.hero&&finite(e.x+e.y))||(typeof player!=='undefined'&&player&&finite(player.x+player.y)?player:null);o451.hero=hero?{x:hero.x,y:hero.y}:null;
 o451.heroK=fam==='snow'?.6:lightCache?.place==='cave'?1.1:1;
 if(hero){const N=a.heroC?a:null;/* R810: 불면귀 밤에는 영웅 둘레 빛도 달빛 쪽(따뜻한 등불은 석등만) */u.r451Hero.value.set(hero.x,hero.y,HERO.r,HERO.k*o451.heroK);u.r451HeroC.value.set(...(N?N.heroC:HERO.c));}else u.r451Hero.value.w=0;
 // 깜빡임: 영웅에 가까운 불꽃·등잔 4개(화면 안 쪽). 형광등은 가끔 한 번 '툭' 꺼질 듯 떨린다(6~14초에 90ms, 공포 연출 — 움직임 줄이기에서는 없음).
 const t=performance.now(),tm=(frame.time??t/1000),calm=!prefs.flicker||reduced(frame);let n=0;
 if(hero){const near=o451.lights.filter(l=>(l.fl>0||l.stutter)&&Math.hypot(l.x-hero.x,l.y-hero.y)<16).sort((p,q)=>Math.hypot(p.x-hero.x,p.y-hero.y)-Math.hypot(q.x-hero.x,q.y-hero.y)).slice(0,4);
  for(const l of near){let w=0;if(!calm){if(l.fl>0)w=l.fl*(Math.sin(tm*7.3+l.ph)*.55+Math.sin(tm*13.1+l.ph*2.3)*.3+Math.sin(tm*2.1+l.ph*.7)*.15);
    else if(l.stutter){if(t>o451.stutterAt){o451.stutterAt=t+6000+((l.ph*1000)%8000);o451.stutterUntil=t+90;o451.stutterIdx=Math.round(l.x*31+l.y*17);stats.stutters++;}
     if(t<o451.stutterUntil&&o451.stutterIdx===Math.round(l.x*31+l.y*17))w=-.45;}}
   u.r451Fl.value[n++].set(l.x,l.y,l.r*.85,w);}}
 for(;n<4;n++)u.r451Fl.value[n].set(0,0,1,0);
 stageIn(u);
 u.r451On.value=1;o451.owned=true;stats.owned++;}

// 바닥 소품(그림 명령 줄): 발밑 빛으로 색을 곱하고 그리기 뒤 되돌린다(R89 소품 어둡게와 같은 자리·방식).
// R448 덮개(영웅 앞을 가리는 조형물 몸을 덧그림 층에 한 번 더 그린 것)도 같은 빛을 받아야 영웅 상자 안만 밝기가 튀지 않는다.
//  기록기가 덮개의 주인을 effect 로 바꾸고 id·r448 표시는 버리므로(실측: owner={kind,groundAligned,x,y,…}) 줄 열쇠(명령 key 'r448:over:…')로 알아본다.
//  덮개의 주인 x·y 는 원래 조형물 것 그대로라 lightAt 값이 원본과 같다.
const R448_COVER='r448:over:';
// R462 사체(피 웅덩이·그을음·쓰러진 몸)도 바닥에 놓인 것이라 바닥과 같은 빛을 받는다. R462 가 3D 기록기에서 사체마다 주인(종류 'scene', 그 바닥 x·y)을 달고
//  줄 열쇠를 'r462:corpse:…' 로 하므로 그것으로 알아본다(주인 없는 'scene' 줄은 화면 한가운데 기준이라 빛 자리를 모른다 → 건드리지 않음).
//  갓 탄 사체 불씨(texture 'screen' 섞기)는 스스로 빛나는 것이라 그대로 둔다. 사체가 바탕 층(1)에 놓이는 방도 있어 그 층에서는 사체 줄만 본다.
const R462_CORPSE='r462:corpse:';
function litRow(key,ow){if(!ow)return false;if(ow.kind==='prop')return true;if(typeof key!=='string')return false;
 if(ow.kind==='effect')return key.startsWith(R448_COVER);return ow.kind==='scene'&&key.startsWith(R462_CORPSE);}
const GL_TOKEN={};
function wrapGL(r){const gl=r.renderer;if(!gl||gl.r451Wrapped===GL_TOKEN)return;const base=gl.render;
 gl.render=function(scene,camera){const restore=[];
  try{const pass=camera?.layers?.mask;if((o451.owned||o451.guest)&&scene===r.scene&&camera===r.camera&&(pass===2||pass===4||pass===8)){// 세계 층(2)·덧그림 층(3) — 그 층에 있는 소품 줄, 바탕 층(1)은 사체 줄만
    if(pass===4)patchIfChanged(r,false);   // R91 은 벽 장식을 첫 세계 층 그리기 안에서 붙이고, R81 은 바깥 판을 프레임 만들 때 다시 만든다 — 그려지기 전에 바로 셰이더를 붙인다
    for(const [key,row] of r.commands?.rows?.entries?.()||[]){const ow=row?.geometryState?.owner,m=row?.mesh?.material;if(!litRow(key,ow)||!m?.color||!row.mesh.visible||!(row.mesh.layers.mask&pass)||!finite(ow.x+ow.y))continue;
     if(ow.kind==='scene'){if(m.blending!==undefined&&m.blending!==1)continue;}else if(pass===2)continue;
     const L=lightAt(ow.x,ow.y);if(!L)continue;const q=window.__STORYWORLD_STORY_SET_R1740__?.propHue?.(key)/* R3615 새 3D 소품: 바닥에만 곱하던 지역 빛깔을 소품에도 옅게(바닥은 풀빛인데 소품만 분홍빛으로 뜨던 것) */,k=[0,1,2].map(i=>clamp(L[i],.3,1.5)*(q?q[i]:1));const rr=m.color.r,gg=m.color.g,bb=m.color.b;restore.push(()=>m.color.setRGB(rr,gg,bb));
     m.color.setRGB(rr*k[0],gg*k[1],bb*k[2]);stats.rowsLit++;if(ow.kind==='scene')stats.corpsesLit++;else if(ow.kind!=='prop')stats.coversLit++;}}}catch(e){fail(e);}
  try{return base.call(this,scene,camera);}finally{for(let i=restore.length-1;i>=0;i--)restore[i]();}};
 gl.r451Wrapped=GL_TOKEN;}

// ---- 렌더러 감싸기(프로토타입 + 인스턴스 — perf-r97 이 인스턴스에 render 를 복사해 둔다) ------------------------------
const wrappedTargets=new WeakSet();
function wrapFn(fn){const w=function(frame){try{if(!disposed&&this?.T&&this.scene&&this.__r451Frame!==frame){this.__r451Frame=frame;stats.frames++;update(this,frame);if(this.renderer)wrapGL(this);}}catch(e){fail(e);try{uniforms(this.T).r451On.value=0;o451.owned=false;}catch(_){}}
  try{return fn.apply(this,arguments);}finally{if(this)this.__r451Frame=undefined;}};w.__r451=true;return w;}
function wrapOnce(target){if(!target||wrappedTargets.has(target)||typeof target.render!=='function')return;wrappedTargets.add(target);target.render=wrapFn(target.render);}
function wrapAll(){if(disposed)return;try{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;const proto=r?Object.getPrototypeOf(r):C;
 wrapOnce(proto);if(r&&Object.prototype.hasOwnProperty.call(r,'render'))wrapOnce(r);}catch(e){fail(e);}}
const timer=typeof setInterval==='function'?setInterval(wrapAll,500):0;wrapAll();
try{const d=C.dispose;if(d&&!d.__r451){C.dispose=function(...a){try{o451.tex?.dispose?.();o451.tex=null;o451.data=null;o451.B=null;o451.grid=null;o451.layout=null;o451.lsig=null;}catch(_){}return d.apply(this,a);};C.dispose.__r451=true;}}catch(e){fail(e);}

// ---- 다른 층이 묻는 것 -------------------------------------------------------------------------------------------
// owns(): R89 화면 빛·R300 어둡게·웅덩이·R123 가짜 불빛이 쉴지. 그리기 루프(R123·R182) 쪽에서도 부르므로 전역으로 판단한다.
const hosting=()=>!!o451.guest&&!!o451.stage&&!disposed&&prefs.on&&typeof layer!=='undefined'&&layer==='DREAM'&&!sightOn();
function owns(){return o451.owned&&!disposed&&prefs.on&&typeof layer!=='undefined'&&layer==='STORY'&&!sightOn();}
// R335 원형 어둠 캔버스에 먼 등불 자리 구멍(destination-out). 영웅 둘레(이미 밝음)는 건너뛴다.
function glowHoles(g){if(!owns()||typeof project!=='function'||typeof player==='undefined'||!player)return 0;const U0=(typeof TILE==='number'?TILE:34)*(typeof zoom==='number'?zoom:1);let n=0;
 const w=typeof W==='number'?W:1280,h=typeof H==='number'?H:800,prev=g.globalCompositeOperation;g.globalCompositeOperation='destination-out';
 try{for(const l of o451.lights){if(n>=14)break;const d=Math.hypot(l.x-player.x,l.y-player.y);if(d<3.5)continue;const q=project(l.x,l.y),rx=l.r*U0*1.15;
   if(q.x<-rx||q.x>w+rx||q.y<-rx||q.y>h+rx)continue;const gr=g.createRadialGradient(q.x,q.y,0,q.x,q.y,rx),a=.78*l.k;gr.addColorStop(0,'rgba(0,0,0,'+a.toFixed(3)+')');gr.addColorStop(.45,'rgba(0,0,0,'+(a*.55).toFixed(3)+')');gr.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=gr;g.save();g.translate(q.x,q.y);g.scale(1,.58);g.translate(-q.x,-q.y);g.beginPath();g.arc(q.x,q.y,rx,0,Math.PI*2);g.fill();g.restore();n++;}}
 finally{g.globalCompositeOperation=prev;}stats.holes=n;return n;}
// R335 원형 어둠(사용자가 고른 기본) 가장자리 세기: 국지 조명이 빛을 맡을 때는 6할로 — 원 모양·반경은 그대로 두고, 먼 곳 등불·바닥 결이 읽히게.
// 눈밭(snow)은 바닥이 희어 원형 어둠을 거의 그대로(9할) 둔다 — 덜어내면 눈보라 숲·설원이 우윳빛으로 떠서 '빛이 닿는 반경'이 사라진다.
const GLOW_SCALE=.6,GLOW_FAM=Object.freeze({snow:.9});function glowEdge(base){const b=finite(base)?base:.6;return owns()?+(b*(GLOW_FAM[lightCache?.fam]??GLOW_SCALE)).toFixed(3):b;}
// R450 먼지·R453 몸 색이 쓰는 광원 목록(칸 좌표).
function lights(){return o451.owned?o451.lights.map(l=>({x:l.x,y:l.y,r:l.r,k:l.k,color:l.color.slice(),type:l.type})):[];}

// ---- 설정 ----------------------------------------------------------------------------------------------------
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}}
function set(p={}){for(const k in DEFAULTS)if(typeof p[k]==='boolean')prefs[k]=p[k];save();if(!prefs.on){o451.owned=o451.guest=false;if(U)U.r451On.value=0;}return{...prefs};}
function settingsSection(){const panel=typeof document!=='undefined'&&document.getElementById('panel');if(!panel?.querySelector('#settingsClose')||document.getElementById('localLightR451'))return;
 const s=document.createElement('section');s.id='localLightR451';
 s.innerHTML='<h3>국지 조명 (R451)</h3><p class="small muted">등불·촛불·전구 둘레만 바닥과 벽이 실제로 밝아지고, 빛은 벽에 막힙니다. 끄면 예전 빛으로 돌아갑니다. 화면 표현만 바꿉니다.</p>'+
  [['on','광원 둘레 국지 조명'],['flicker','불꽃 깜빡임·형광등 떨림']].map(([k,l])=>'<label><input type="checkbox" data-r451="'+k+'"> '+l+'</label>').join(' ');
 panel.appendChild(s);s.querySelectorAll('[data-r451]').forEach(el=>{el.checked=!!prefs[el.dataset.r451];el.onchange=()=>set({[el.dataset.r451]:el.checked});});}
if(typeof showSettings==='function'){const base=showSettings;showSettings=function(...a){const r=base.apply(this,a);try{if(!disposed)settingsSection();}catch(e){fail(e);}return r;};}

function dispose(){disposed=true;if(timer)clearInterval(timer);o451.owned=false;if(U)U.r451On.value=0;try{o451.tex?.dispose?.();}catch(_){}o451.tex=null;o451.data=null;o451.B=null;o451.grid=null;o451.layout=null;}
window.__STORYWORLD_LOCAL_LIGHT_R451__=Object.freeze({revision:REV,storageKey:KEY,types:TYPE,ambient:AMB,ambientIn:AMB_IN,ambientCave:AMB_CAVE,prefs:()=>({...prefs}),set,owns:()=>owns()||hosting(),lightAt,/* R3770 */stage:v=>{o451.stage=v||null;},ready:v=>{o451.ready=!!v;},lights,glowHoles,glowEdge,classify,ambientFor,night:id=>nightOf(id),dispose,
 pure:Object.freeze({wallBox,grid,seen,bell,shoulder,shoulderHue,bakeAcc,bakeDelta,lightContrib,markTiles,lightKey,posHash,sceneSig,floorOwned,litRow,eligible,drawnProp,patchMaterial:patch,LMAX,KNEE,SHOULDER,TILE,FIRE_OK:[...FIRE_OK],REACH,GLOW_SCALE,GLOW_FAM}),
 inspect:()=>({revision:REV,prefs:{...prefs},owned:o451.owned,stats:{...stats},lastError,family:lightCache?.fam||null,indoor:lightCache?.indoor??null,place:lightCache?.place||null,ambient:o451.amb,
  lights:o451.lights.map(l=>({x:+l.x.toFixed(2),y:+l.y.toFixed(2),type:l.type,src:l.src,id:l.id})),grid:o451.grid?{W:o451.grid.W,H:o451.grid.H,S:o451.grid.S}:null,
  collisionChanged:false,gameplayChanged:false,GPUVerified:false})});
})();
