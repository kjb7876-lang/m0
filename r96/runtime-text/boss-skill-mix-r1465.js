// R1465 모든 보스: 고유 프레임 스킬 위주 + 다양한 패턴 — 사용자 2026-12-10 07:52Z "고유 프레임애니메이션만들면 다양한 패턴으로 사용하고
//  보스들 공유스킬보다 고유스킬들을 위주로 사용하게해 스킬사용시 게임내 모든 보스들", 07:51Z "서사에맞는 고유 프레임애니메이션 이펙트스킬도 사용해야해",
//  07:54Z "모든 보스들은 각자 고유의 프레임애니메이션 스킬이 1개이상은 있어야함".
//  ① 고유 스킬 목록(uniqueOf): R1346·R1358 시그니처 + 자기 파일에 있는 고유 프레임 스킬(OWN 표) + 다른 스레드가 register 로 넣은 것.
//     전수(qa/r1465) 결과 프레임 그림 고유 스킬이 없던 7명을 채움: 발록(R473 은 공용 운석 자리 바꾸기라 그림 스킬이 아님)·회장(R472 시야 봉인은 화면 덮개),
//     금이 간 비교잔영·폐기주방 감독(질투·탐식 지역 중간보스). 그림은 저장소 Dots 시트를 쓴 임시본 — Dots 요청 SW-R1465 가 오면 R1358 useDots 로 바꾼다.
//     맘몬 지역(소년 맘몬·금고 장부감시자·겨울숲 가시파수)도 사용자 08:14Z 승인으로 채움(맘몬 본보스 b06 은 이미 R1263 '탐욕의 장부').
//  ② 고유 위주: 시그니처 재사용 14~16초 → 6~8초(첫 시전 5→3초). 공용 스킬(R241 운석·바닥 고리, R330 재해)은 지우지 않고(사용자 11-26 결정),
//     쏘기 전에 commonOk 로 묻는다 — 시그니처 보스는 '고유 시전 수 ≥ 공용×2' 이고 공용끼리 20초 넘게 떨어져야, 자기 파일 고유 스킬 보스는 48초에 한 번.
//     막히면 공용 쪽이 3초 뒤 다시 묻는다. 고유 스킬이 없는 적(일반 몹·표에 없는 보스)은 예전 그대로.
//  ③ 다양한 패턴(variant): 시전마다 6박자 순서 — 기본 / 거울+비틂 / 다른 모양 A / 기본 두 겹 / 다른 모양 B / 넓게. 기본 모양이 2/3 라 정체성은 남고,
//     그림은 늘 그 보스의 고유 시트 하나(새 도형·바닥 예고 없음). 다른 모양 두 개는 보스 이름 해시로 골라 보스마다 다르다.
//  ④ 다른 스레드 연결(register): register(id 또는 'name:보스 이름',{variants:[{shape,mirror,rot,spread,repeat}], cd, own:'종류', name})
//     — 사몽 보스(이름으로)·감정의 탑·악성 사념체처럼 새 보스·새 스킬도 같은 틀로 셈과 변주를 받는다. 자기 파일 스킬은 note('unique',e,'종류') 로 알리면 셈에 들어간다.
//  끄기: localStorage['storyworld.r1465.mix']='{"on":false}' (R1346 예전 시간·고정 모양, 공용 그대로).
(()=>{'use strict';
if(window.__STORYWORLD_BOSS_SKILL_MIX_R1465__)return;
const REV='R1465-mix-1',KEY='storyworld.r1465.mix';
let prefs={on:true,mammon:true};/* 맘몬 지역: 사용자 08:14Z 승인 */try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const G=k=>{try{return Function('return typeof '+k+'!=="undefined"?'+k+':undefined')();}catch(_){return undefined;}};
const T=()=>{const t=G('time');return typeof t==='number'&&Number.isFinite(t)?t:0;};
const ID=()=>window.__STORYWORLD_BOSS_IDENTITY_R1346__;
const TUNE=Object.freeze({first:3,cd:6,ratio:2,gap:20,ownGap:48,ownFirst:12,retry:3,beforeSig:15,meteor:16});
const stats={commonAsked:0,commonHeld:0,commonCast:0,uniqueCast:0,variants:0,registered:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
// 자기 파일에 있는 고유 프레임 스킬(모두 assets/*.webp 프레임 시트를 그림 — qa/r1465 가 파일을 확인). cd = 그 파일의 재사용 초
const OWN=Object.freeze({
 'a11-boss':[['masks-r1239','루시퍼 가면 낙하',12.5]],'mb-ep1a11':[['masks-r1239','웃는 가면 낙하',12.5]],
 'b02-boss':[['sloth-throw-r1258','나태의 던지기',6.5]],'b03-boss':[['envy-glass-r1343','질투의 유리 파편',11]],
 'b04-boss':[['gut-writhe-r1345','탐식 위장 꿈틀',16],['sin-skills-r1263','탐식의 만찬',13]],
 'b05-boss':[['kiss-lips-r1042','색욕의 입맞춤',11],['seoyun-spotlight-r1274','붉은 하이힐 조명',16],['sin-skills-r1263','매혹의 빛',13]],
 'b06-boss':[['sin-skills-r1263','탐욕의 장부',13]],'b07-boss':[['sin-skills-r1263','분노의 변신',13]],'b09-boss':[['sin-skills-r1263','현세·몽세 합치기',13]],
 'mb-ep1b01':[['boss72-shadows-r1241','제72문 그림자',14]]});
// 전수에서 프레임 고유 스킬이 없던 보스 → R1346 시그니처(임시 시트, Dots SW-R1465 요청). 터짐·장판·재해는 R1346 표 값 그대로 이어받음
const SB='boss-';
const FILL=Object.freeze({
 'dist06-boss':{sig:{shape:'line',sheet:SB+'fire-wall',why:'발록의 검이 가른 불길',req:'SW-R1465-01',temp:true}},
 'b08-boss':{sig:{shape:'expand',sheet:'enemy-curse-brand',why:'인장을 지우는 봉인 파문',req:'SW-R1465-02',temp:true}},
 'mb-ep1b03':{burst:'frost',r411:[SB+'lightning-strike',SB+'gravity-well'],disaster:'wisp',sig:{shape:'zigzag',sheet:'r1465-envy-strike',why:'금이 간 비교의 유리 균열',req:'SW-R1465-03',temp:true}},
 // 맘몬 지역 3명 — 사용자 2026-12-10 08:14Z 카드 '넣기(임시 시트+Dots 요청)'. 낙인(R1358)·Dots 끼우기 제외 규칙은 R1358 그대로(그 파일 MAMMON)
 'b06b-boss':{burst:'blackburst',r411:[SB+'gravity-well',SB+'bone-spikes'],disaster:false,sig:{shape:'orbit',sheet:'black-burst',why:'소년 맘몬의 탐욕 고리',req:'SW-R1465-05',temp:true}},
 'mb-ep1b06':{burst:'curse',r411:[SB+'infection-mark',SB+'gravity-well'],disaster:'wisp',sig:{shape:'cross',sheet:'black-burst',why:'금고 장부 봉인',req:'SW-R1465-06',temp:true}},
 'mb-ep1b06b':{burst:'frost',r411:[SB+'ground-fissure',SB+'bone-spikes'],disaster:'tornado',sig:{shape:'line',sheet:'enemy-cold-wave',why:'겨울숲 가시 줄기',req:'SW-R1465-07',temp:true}},
 'mb-ep1b04':{burst:'poison',r411:[SB+'infection-mark',SB+'corpse-explosion'],disaster:'poison',sig:{shape:'rain',sheet:'r1465-gastric',why:'폐기주방 위액 물결',req:'SW-R1465-04',temp:true}}});
// QA 12-10 08:30Z: 임시 시트 색을 서사에 — 유리 파편은 크게·밝게(반사), 위액 물결은 누런 갈색 → 산성 초록(hue-rotate)
const SHEETS=Object.freeze({'r1465-envy-strike':{path:'assets/r1343/dots-d04-strike12.webp',cell:256,n:12,cols:12,fps:12,py:200,scale:1.7,bright:1.3},
 'r1465-gastric':{path:'assets/r1345/gastric-ripple24.webp',cell:256,n:24,cols:12,fps:16,py:200,hue:55,sat:1.6}});
// 재해(R330) — 사용자 12-10 08:55Z "보스들 운석비중 줄이고 재해비중늘려 공용스킬 재해는 모든 보스들 공용으로 다쓰게하고 각 보스에 맞는 재해스킬사용하도록".
//  R1346 이 본보스 재해를 껐던 것을 되살리고 보스 서사에 맞춘 종류를 준다(중간보스는 R1346 표 종류 그대로, 표에 없는 보스는 R330 이름·지역 규칙).
//  화산(= 또 하나의 운석 6발)은 불 계열만. 종류: volcano·tornado·blizzard·poison·bomb·flood·wisp·nuke
const DISASTER=Object.freeze({
 'dist00-boss':'poison'/* 악마화 나무의 썩은 수액 */,'dist06-boss':'volcano'/* 발록·지옥 */,'a11-boss':'wisp'/* 가면 벗은 초천사의 혼불 */,
 'b02-boss':'wisp'/* 나태 — 무기력한 혼불 */,'b03-boss':'flood'/* 레비아탄 */,'b04-boss':'poison'/* 탐식 독가스 */,'b05-boss':'tornado'/* 붉은 꽃잎 회오리 */,
 'b06-boss':'bomb'/* 금고 폭발 */,'b06b-boss':'blizzard'/* 겨울숲 */,'b07-boss':'volcano'/* 분노·방화 */,'b08-boss':'bomb'/* 그룹 회장 */,'b09-boss':'blizzard'/* 설원 아래 전선 */,
 'u203-boss':'tornado'/* 도시 0번지 소거 */,'l301-boss':'wisp'/* 타락천사 기사 */,'l303-boss':'wisp'/* 불면귀 */,'l305-boss':'bomb'/* 고블린 추장 */,
 'kair-great-01':'tornado','kair-great-02':'bomb','kair-great-03':'flood','kair-great-04':'blizzard','kair-great-05':'poison','kair-great-06':'wisp'/* 대수문장 — 시간 수문 6갈래 */,
 'k103-boss':'flood'/* 세이렌 */,'h103-boss':'wisp'/* EGO 강탈 악몽왕 */,'c102-boss':'bomb'/* 네트워크 합창체 */,'c103-boss':'poison'/* 이단의 목사 */,'c104-boss':'nuke'/* 교만의 사이보그 교주(최종) */,
 'mb-ep1b03':'blizzard','mb-ep1b04':'poison','mb-ep1b06':'bomb','mb-ep1b06b':'blizzard','mb-ep1b01':'wisp','mb-ep1a08s':'poison'/* 병원 집도의 */,
 /* 상위 수문장 49~60(시간 탑 — R1358 시그니처 이름 근거) */'kair-elite-49':'bomb','kair-elite-50':'tornado','kair-elite-51':'bomb','kair-elite-52':'blizzard','kair-elite-53':'wisp','kair-elite-54':'tornado',
 'kair-elite-55':'wisp','kair-elite-56':'flood','kair-elite-57':'flood','kair-elite-58':'bomb','kair-elite-59':'poison','kair-elite-60':'poison'});
function disasterKind(e){if(!prefs.on||!e)return null;const id=idOf(e),r=regOf(e);if(r&&r.disaster)return String(r.disaster);if(DISASTER[id])return DISASTER[id];
 try{const s=ID()?.spec?.(e);if(s&&typeof s.disaster==='string')return s.disaster;}catch(_){}return null;}
const MAMMON=Object.freeze(['b06b-boss','mb-ep1b06','mb-ep1b06b']);// prefs.mammon=false 면 이 셋을 승인 대기로 되돌림
let installed=false;
function install(){const A=ID();if(installed||!A?.register||!A.addSheet)return false;installed=true;
 for(const [k,v] of Object.entries(SHEETS))A.addSheet(k,v);
 for(const [id,v] of Object.entries(FILL)){if(!prefs.mammon&&MAMMON.includes(id))continue;try{if(A.register(id,v))stats.registered++;}catch(e){fail(e);}}return true;}
const reg=new Map();// id 또는 'name:이름' → {variants,cd,own:[{kind,name,cd}]}
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
function idOf(e){if(!e)return '';try{const s=ID()?.spec?.(e);if(s&&s.id)return s.id;}catch(_){}return String(e.nativeId||e.id||'');}
function regOf(e){return reg.get('name:'+(e&&e.name))||reg.get(idOf(e))||null;}
function sigOf(e){try{const s=ID()?.spec?.(e);return s&&s.sig?s:null;}catch(_){return null;}}
function uniqueOf(e){if(!e)return [];install();const id=idOf(e),out=[],s=sigOf(e),r=regOf(e);
 if(s)out.push({kind:'r1346-signature',name:s.sig.why||s.sig.shape,shape:s.sig.shape,sheet:s.sig.sheet,cd:TUNE.cd+1,before:TUNE.beforeSig,temp:!!s.sig.temp,frame:true});
 for(const [kind,name,cd] of OWN[id]||[])out.push({kind,name,cd,before:cd,frame:true});
 for(const o of r?.own||[])out.push({...o,frame:true});
 return out;}
const pending=()=>prefs.mammon?[]:MAMMON.slice();
// ---- 보스별 셈 ----
const per=new WeakMap(),byId={};
function stOf(e){let s=per.get(e);if(!s){s={u:0,c:0,m:0,d:0,lastC:null,first:null};per.set(e,s);}return s;}
function note(kind,e,what,t){if(!e)return;const s=stOf(e),id=idOf(e),b=byId[id]||(byId[id]={unique:0,common:0,held:0,kinds:{}});const now=Number.isFinite(t)?t:T();
 if(kind==='unique'){s.u++;b.unique++;stats.uniqueCast++;}else{s.c++;s.lastC=now;b.common++;stats.commonCast++;if(what==='meteor')s.m++;else if(what==='disaster')s.d++;}
 if(what)b.kinds[what]=(b.kinds[what]||0)+1;}
function commonOk(kind,e,t){if(e&&e.r1640Quiet>(Number.isFinite(t)?t:T()))return false;/* R1640: 기믹이 막 나왔거나 빈틈인 동안 공용 스킬도 쉰다 */if(!prefs.on||!e)return undefined;stats.commonAsked++;const u=uniqueOf(e);if(!u.length)return undefined;
 const now=Number.isFinite(t)?t:T(),s=stOf(e);let ok=true;
 if(sigOf(e)||regOf(e)?.counted){if(s.lastC!=null&&now-s.lastC<TUNE.gap)ok=false;else if((s.c+1)*TUNE.ratio>s.u)ok=false;}
 else{if(s.first==null)s.first=now;if(now-s.first<TUNE.ownFirst)ok=false;else if(s.lastC!=null&&now-s.lastC<TUNE.ownGap)ok=false;}
 if(ok&&kind==='meteor'&&disasterKind(e)&&s.m*2>s.d)ok=false;/* 사용자 08:55Z: 공용 안에서 운석 비중 낮추고 재해 위주 — 운석은 재해 2번에 1번꼴 */
 if(!ok){stats.commonHeld++;const b=byId[idOf(e)]||(byId[idOf(e)]={unique:0,common:0,held:0,kinds:{}});b.held++;}
 return ok;}
function cd(e,base){if(!prefs.on)return base;const r=regOf(e);return r&&r.cd>0?r.cd:(sigOf(e)?TUNE.cd:base);}
function first(e){return prefs.on?TUNE.first:undefined;}
// ---- 변주 ----
const ALT=['line','wall','ring','expand','spiral','cross','rain','orbit','zigzag'];
function variant(e,sig,n){if(!prefs.on||!sig)return null;const r=regOf(e);const k=Math.max(1,n|0);
 if(r&&r.variants&&r.variants.length){stats.variants++;return {...r.variants[(k-1)%r.variants.length]};}
 const id=idOf(e),h=hash(id),base=sig.shape,pool=ALT.filter(s=>s!==base),a=pool[h%pool.length],b=pool[(h>>>8)%pool.length]===a?pool[(h%pool.length+3)%pool.length]:pool[(h>>>8)%pool.length];
 const seq=[{shape:base},{shape:base,mirror:true,rot:.45},{shape:a,salt:'a'},{shape:base,repeat:2},{shape:b,salt:'b'},{shape:base,spread:1.3,rot:-.3}];
 stats.variants++;return {...seq[(k-1)%seq.length]};}
// 자리 변형(R1346 start 가 부름): 거울(보스→영웅 축 기준)·영웅 둘레 비틂·넓힘·두 겹(0.85초 뒤 비틀어 한 번 더)
function shapeSpots(pts,v,e,p){if(!v||!Array.isArray(pts))return pts;let out=pts.map(q=>({...q}));const dx=p.x-e.x,dy=p.y-e.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
 if(v.mirror)out=out.map(q=>{const rx=q.x-e.x,ry=q.y-e.y,a=rx*ux+ry*uy,b=-rx*uy+ry*ux;return {...q,x:e.x+ux*a+uy*b,y:e.y+uy*a-ux*b};});
 const rot=(q,ang)=>{const c=Math.cos(ang),s=Math.sin(ang),rx=q.x-p.x,ry=q.y-p.y;return {...q,x:p.x+rx*c-ry*s,y:p.y+rx*s+ry*c};};
 if(v.rot)out=out.map(q=>rot(q,v.rot));
 if(v.spread>0&&v.spread!==1)out=out.map(q=>({...q,x:p.x+(q.x-p.x)*v.spread,y:p.y+(q.y-p.y)*v.spread}));
 if(v.repeat>1){const base=out.slice();for(let r=1;r<v.repeat;r++)for(const q of base)out.push({...rot(q,.5*r),d:q.d+.85*r});}
 return out;}
// ---- 전수표(분당 횟수 — 재사용 시간으로 계산, 전 = R1465 전, 후 = 지금 규칙) ----
function census(list){install();return (list||[]).map(e=>{const id=idOf(e),u=uniqueOf(e),A=ID();
 const common=[{kind:'meteor',name:'R241 운석·바닥 고리',cd:TUNE.meteor}];
 let dis=true;try{dis=A?.allow?.('disaster',e)!==false;}catch(_){}if(dis)common.push({kind:'disaster',name:'R330 재해 · '+(A?.disasterKind?.(e)||'이름·지역 규칙'),cd:e&&e.boss?13:18});
 let oldDis=true;try{const sp=A?.spec?.(e);oldDis=!sp||sp.disaster!==false;}catch(_){}/* 전 = R1346 표만(본보스 재해 끔) */
 const cOld=60/TUNE.meteor+(oldDis?60/(e&&e.boss?13:18):0);
 const cRate=common.reduce((s,k)=>s+60/k.cd,0),uB=FILL[id]?0:u.reduce((s,k)=>s+60/k.before,0)/* 이번에 채운 보스는 전에는 프레임 고유 스킬 0 */,uA=u.reduce((s,k)=>s+60/k.cd,0);
 const sh=(a,b)=>a+b>0?+(a/(a+b)).toFixed(3):0;let cA=cRate;
 if(prefs.on&&u.length){cA=sigOf(e)?Math.min(cRate,uA/TUNE.ratio,60/TUNE.gap):Math.min(cRate,60/TUNE.ownGap);}
 return {id,name:e&&e.name||'',tier:e&&e.boss?'boss':'mid',unique:u,common,pending:pending().includes(id),
  before:{unique:+uB.toFixed(2),common:+cOld.toFixed(2),share:sh(uB,cOld)},after:{unique:+uA.toFixed(2),common:+cA.toFixed(2),share:sh(uA,cA),meteor:+(dis&&prefs.on?cA/3:cA).toFixed(2),disaster:+(dis&&prefs.on?cA*2/3:0).toFixed(2)}};});}
function register(key,v){if(!key||!v||typeof v!=='object')return null;const cur=reg.get(String(key))||{};const own=v.own?[...(cur.own||[]),{kind:String(v.own),name:v.name||String(v.own),cd:v.cd>0?v.cd:13,before:v.cd>0?v.cd:13}]:cur.own;
 const r={...cur,...v,own};if(v.own)delete r.cd;if(v.own&&v.counted===undefined)r.counted=!!cur.counted;reg.set(String(key),r);stats.registered++;return r;}
function set(v){prefs={...prefs,...(v&&typeof v==='object'?v:{on:v!==false})};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return {...prefs};}
try{install();}catch(e){fail(e);}
window.__STORYWORLD_BOSS_SKILL_MIX_R1465__=Object.freeze({revision:REV,tune:TUNE,uniqueOf,commonOk,note,cd,first,disasterKind,disasters:DISASTER,variant,shapeSpots,register,census,pending,set,own:OWN,fill:FILL,
 inspect:()=>({revision:REV,prefs:{...prefs},...stats,byId:JSON.parse(JSON.stringify(byId)),lastError})});
})();
