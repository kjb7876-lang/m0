// R720 — 무한 생존 '영웅 배치'(사용자 2026-11-11 08:43Z "생존모드에서 i 키누르면 영웅배치 창이 열리고 영웅을 어떠한 재화로 사면 영웅을 정화코어 사정거리 내에 배치하고
//  그영웅은 반자동모드로 사거리내에서 공격하는데 그영웅의 사거리와 이동반경등을 늘릴 수 있고 그 영웅도 키우면서 할 수 있는 시스템을 만들어봐 지금시스템이랑 충돌안하게
//  뒤에 서사영웅일수록 비싸도록 그리고 영웅변경시 그영웅으로 변경하면 기존영웅이 그영웅자리에 들어가는 거임 검토해봐 디펜스요소도 조금 섞는느낌으로").
//
//  · 열기: 무한 생존(R600) 안에서만 I 키(위쪽 단추 줄의 '배치' 단추도 같음). 창이 열린 동안 전투는 멈춘다(엔진 창과 같은 멈춤). 스토리·사몽·영화 모드에서는 아무 일도 하지 않는다.
//  · 재화 '정화 결정': 적 처치 1, 짙은 형상 3, 중간보스 12, 보스 25, 지역 정화 완료 보너스(20+지역 순서×2, 최대 80). 생존 경험치 조각·77초 강화 카드와는 따로 센다.
//  · 가격(사용자 2026-11-12 06:02Z "네온 한서하 라우렌 좀비싸게 미카엘라 가장비싸게 슬레이어 헌터 싸게 기억사수 환도 중간가격", 합계는 예전과 비슷하게):
//    헌터 50 · 슬레이어 65 · 환도 95 · 기억사수 110 · 윤서하 150 · 네온 165 · 라우렌 180 · 미카엘라 280. 비싼 영웅은 기본 위력 배수도 조금 높다.
//  · 배치: 사면 지금 조종 영웅이 선 자리에 놓인다. 정화 코어 사거리(R600 바닥 고리, 코어 '넓은 빛' 강화로 넓어짐) 안이어야 하고, 코어 바로 위·다른 자리와 겹치는 곳은 안 된다.
//    자리는 코어 기준 위치로 기억해 다음 지역에서도 같은 자리에 선다. 자리 옮기기는 무료, 동시 배치는 최대 4.
//  · 행동(반자동): 자기 자리의 이동 반경 안에서만 움직이며 사거리 안 적을 스스로 친다(근거리는 다가가고, 원거리는 사거리 안이면 자리를 지킨다). 적은 배치 영웅을 노리지 않는다(포탑처럼 맞지 않음).
//    피해는 엔진 hitEnemy 를 그대로 부른다 → 처치 경험치 조각·코어 회복·처치 수는 R600 규칙 그대로.
//  · 키우기(정화 결정): 사거리 +0.6칸(5단계)·이동 반경 +0.8칸(5단계)·레벨(10까지: 위력 +14%/레벨·간격 −3.5%/레벨). 강화는 '자리'에 쌓인다.
//  · 교대: 배치된 영웅으로 조종 영웅을 바꾸면(이 창의 '교대' 단추든, 엔진 영웅 변경 창이든) 조종하던 영웅이 그 자리에 들어가 자리 강화를 이어받는다. 조종 영웅 위치는 그대로.
//  · 저장하지 않는다(생존 모드와 같음). 새 판(다시 도전)이면 결정·보유·자리를 비운다. 엔진 auto·guide·저장·R600 공개 객체는 건드리지 않는다.
//  · 원래 영웅 그대로(사용자 2026-11-12 06:02Z "배치영웅이펙트랑 스킬구조 원래 영웅이랑 똑같이하면됨 기존 영웅을 그냥 옮겨와서 소환하는매커니즘"):
//    배치 영웅마다 조종 영웅과 같은 모양의 '몸'(player 사본, r720Ally 표식)을 두고, 그 몸을 잠깐 엔진의 player 자리에 끼운 채
//    엔진의 기본 공격(basicAttack)·고유기(R49 autoSpecial → special)·본편 W·E·R(__STORYWORLD_WER__.cast, 미카엘라 R247 fire)과 영웅 그리기(drawHero)를 그대로 부른다.
//    → 영웅별 덧씌우기(연계·시트 이펙트·자세·색)가 조종할 때와 같은 코드로 탄다. 스킬 고르는 규칙은 A키 오토공격(R597)과 같다(S 블링크·D 방어·F EGO·T 는 안 씀).
//    지연 작업(delay)은 걸린 순간의 몸을 기억해 그 몸으로 다시 끼운 채 돈다. 그 안에서 나간 피해(hitEnemy)·투사체(makeShot)에 자리 위력 배수를 곱한다.
//    스킬 배움 단계(R663)·패시브·레벨은 조종 영웅 것을 함께 쓰고, 쿨타임·콤보·자세는 몸마다 따로다. 몸이 받은 회복·공명·보호막은 조종 영웅에게 가지 않는다.
//  끄기: localStorage 'storyworld.r720.heroDefense'='0' (창·보상·배치가 모두 꺼진다).
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_HERO_DEFENSE_R720__)return;
const REV='R720-hero-defense-9-r1305',KEY='storyworld.r720.heroDefense';
let on=true;try{if(localStorage.getItem(KEY)==='0')on=false;}catch(_){}
const stats={opens:0,buys:0,places:0,moves:0,upgrades:0,swaps:0,hits:0,rewards:0,clears:0,resets:0,draws:0,heroDraws:0,errors:0,casts:{basic:0,q:0,w:0,e:0,r:0}};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fin=Number.isFinite;

// ── 순수 규칙(QA 가 CPU 에서 부른다) ──
const PRICES=Object.freeze({hunter:50,slayer:65,hwando:95,gunner:110,seoha:150,neon:165,lauren:180,michaela:280}),PRICE_NEW=300,PACE0=1.5,BEAT=.35;
const MAX=Object.freeze({slots:4,range:5,radius:5,level:10});
const STICK=1.4,HYST=.8,FACE_DZ=.4,MIN_STEP=.05,SIDE_HOLD=.6;/* R1050: 표적 고정 칸·거리 히스테리시스 칸·좌우 무감대(화면 가로 칸, R1053 시선과 같은 0.4) */
const RANGE_STEP=.6,RADIUS0=1.6,RADIUS_STEP=.8,TOWER_RANGE=7.6,CORE_GAP=1.2,SLOT_GAP=.9,SPEED=3.4,EDGE=.8;
const heroes=H=>H||G(()=>HEROES,{});
// R1148(사용자 2026-11-18 07:35Z "무한생존모드에서 영웅배치 칸에서 777그냥 누르면 히든영웅에고 랑 페르소나영웅 추가되고 배치및 전환 가능하게 버그없이 서사순서상관없이"):
//  히든 영웅 EGO(환도 위 형상 R1046)·페르소나(라우렌 위 형상 R1113)를 배치 목록의 '형상 영웅'으로 둔다. 배치 id 는 'ego'·'persona', 몸은 원래 영웅(hero)+형상 표식(field).
//  해금은 각 형상 모듈의 unlocked() 를 그대로 따른다(배치 창 777·영웅창 777·페르소나 격파 모두 같은 저장).
//  R1148b(사용자 07:59Z "같은 몸 금지 개선 … 각각 독립적이게"): EGO·환도·페르소나·라우렌은 서로 다른 영웅이다 — 넷을 한 판에 함께 둘 수 있고 교대는 정확히 그 영웅 자리와만 맞바꾼다.
//  이어지는 기술(지연 작업·결계)은 쓴 몸(owner)으로 기록해 그 몸으로 돌린다(asOwner) — 같은 기술 코드를 쓰는 두 몸의 상태가 섞이지 않는다.
const FORMS=Object.freeze({ego:Object.freeze({base:'hwando',field:'egoSovereignR1046',api:'__STORYWORLD_EGO_SOVEREIGN_R1046__',name:'EGO',color:'#c8323f'}),
 persona:Object.freeze({base:'lauren',field:'personaHeroR1113',api:'__STORYWORLD_PERSONA_HERO_R1113__',name:'페르소나',color:'#cc3428'})});
const isForm=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(FORMS,id);
const formApi=id=>isForm(id)?G(()=>window[FORMS[id].api],null):null;
const formOn=id=>isForm(id)&&G(()=>formApi(id).unlocked()===true,false);
const shut=id=>isForm(id)&&!formOn(id);/* R3205: 해금 전인 숨은 영웅은 어떤 길로도 자리에 서지 못한다 */
const baseOf=id=>isForm(id)?FORMS[id].base:id;
function idOf(p){if(!p)return null;for(const k in FORMS){const f=FORMS[k];if(p[f.field]===true&&p.hero===f.base)return k;}return p.hero||null;}
function info(id,H){const h=heroes(H);if(!isForm(id))return h[id];const f=FORMS[id],b=h[f.base];if(!b)return undefined;const pr=G(()=>formApi(id).profile||formApi(id).data.profile,null);
 return {...b,name:pr&&pr.name||f.name,color:pr&&pr.color||f.color};}
function order(H){const ids=Object.keys(heroes(H));for(const k in FORMS)if(ids.includes(FORMS[k].base)&&!ids.includes(k)&&formOn(k))ids.push(k);return ids;}
function indexOf(id,H){return order(H).indexOf(id);}
function price(id,H){const i=indexOf(id,H);if(i<0)return Infinity;return PRICES[id]||PRICE_NEW;}
// 위력 배수: 싼 영웅 1.00 부터 가격 순으로 +0.04 씩
function tier(id,H){if(indexOf(id,H)<0)return 0;const by=order(H).map((k,i)=>[price(k,H),i,k]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(r=>r[2]);return 1+.04*by.indexOf(id);}
function cost(kind,lv){const l=Math.floor(+lv);if(!(l>=0))return Infinity;
 if(kind==='range')return l<MAX.range?Math.round(25*Math.pow(1.5,l)):Infinity;
 if(kind==='radius')return l<MAX.radius?Math.round(20*Math.pow(1.5,l)):Infinity;
 if(kind==='level')return l>=1&&l<MAX.level?Math.round(30*Math.pow(1.35,l-1)):Infinity;
 return Infinity;}
const ascCount=s=>Number.isSafeInteger(s?.asc)&&s.asc>0?s.asc:0;
const ascCost=s=>45+Math.min(155,3*ascCount(s));
const ascPower=s=>.54*ascCount(s)/(12+ascCount(s));
function slotStats(s,H){const h=s&&info(s.hero,H);if(!h)return null;const lv=clamp(Math.floor(+s.lv||1),1,MAX.level),rl=clamp(Math.floor(+s.rangeLv||0),0,MAX.range),ml=clamp(Math.floor(+s.radiusLv||0),0,MAX.radius);
 const melee=!!(h.melee||h.type==='blade'||h.type==='heavy');
 /* R1305(사용자 2026-11-25 03:53~54Z "자리고정해서 타워형처럼 공격모션만"·"모든영웅다 원거리판정하고 근접영웅 사거리도 늘려서 다 사거리 엇비슷하게"·"무한생존모드만"):
   배치 영웅은 이동 반경 0(자리 고정 타워)이고, 기본 사거리는 원래 사거리와 TOWER_RANGE 중 큰 값(근접 3.15→7.6, 원거리 7.6~8.3) — 이 모듈은 무한 생존 안에서만 돈다. */
 return {range:Math.max(+h.range||3,TOWER_RANGE)+RANGE_STEP*rl,radius:0,ranged:true,baseRange:+h.range||3,pace:PACE0*(1-.035*(lv-1)),interval:(+h.interval||.5)*PACE0*(1-.035*(lv-1)),dmgMul:.5*tier(s.hero,H)*(1+.14*(lv-1)+ascPower(s)),melee,lv};}
function reward(e){if(!e)return 0;if(e.r600Boss)return e.boss?25:12;if(e.r600Elite)return 3;return 1;}
function clearBonus(i){return Math.min(80,20+2*Math.max(0,Math.floor(+i||0)));}
function fresh(main){const owned={};if(main)owned[main]=true;return {crystals:0,main:main||null,owned,slots:[]};}
function doBuy(st,id,H){const p=price(id,H);if(!st||!fin(p))return {ok:false,why:'unknown'};if(st.owned[id]||st.main===id)return {ok:false,why:'owned'};
 if(!(st.crystals>=p))return {ok:false,why:'poor',need:p};st.crystals-=p;st.owned[id]=true;return {ok:true,paid:p};}
function spot(st,pos,env,skip){if(!pos||!fin(pos.x)||!fin(pos.y)||!env||!env.centre||!fin(env.range))return {ok:false,why:'bad'};
 const ox=pos.x-env.centre.x,oy=pos.y-env.centre.y,d=Math.hypot(ox,oy);if(d>env.range+1e-9)return {ok:false,why:'far'};if(d<CORE_GAP)return {ok:false,why:'core'};
 for(let i=0;i<st.slots.length;i++){if(i===skip)continue;const s=st.slots[i];if(Math.hypot(s.ox-ox,s.oy-oy)<SLOT_GAP)return {ok:false,why:'crowded'};}
 return {ok:true,ox,oy};}
function doPlace(st,id,pos,env){if(!st||!st.owned[id])return {ok:false,why:'unowned'};if(st.main===id)return {ok:false,why:'main'};if(st.slots.some(s=>s.hero===id))return {ok:false,why:'placed'};
 if(st.slots.length>=MAX.slots)return {ok:false,why:'full'};const r=spot(st,pos,env,-1);if(!r.ok)return r;
 st.slots.push({hero:id,ox:r.ox,oy:r.oy,lv:1,rangeLv:0,radiusLv:0});return {ok:true,slot:st.slots.length-1};}
function doMove(st,i,pos,env){const s=st&&st.slots[i];if(!s)return {ok:false,why:'none'};const r=spot(st,pos,env,i);if(!r.ok)return r;s.ox=r.ox;s.oy=r.oy;return {ok:true,slot:i};}
function doUpgrade(st,i,kind,soloAsc=false){const s=st&&st.slots[i];if(!s)return {ok:false,why:'none'};const f=kind==='range'?'rangeLv':kind==='radius'?'radiusLv':kind==='level'?'lv':null;if(!f)return {ok:false,why:'unknown'};
 if(soloAsc&&kind==='level'&&s.lv>=MAX.level){const c=ascCost(s);if(!(st.crystals>=c))return {ok:false,why:'poor',need:c};st.crystals-=c;s.asc=ascCount(s)+1;s.ascPaid=(s.ascPaid||0)+c;return {ok:true,paid:c,level:s.lv,asc:s.asc};}
 const c=cost(kind,s[f]);if(!fin(c))return {ok:false,why:'max'};if(!(st.crystals>=c))return {ok:false,why:'poor',need:c};st.crystals-=c;s[f]++;return {ok:true,paid:c,level:s[f]};}
// R1124: 강화는 자리의 것. 교체는 그대로 이어받고, 자리 자체를 해제하면 지출한 강화 결정만 돌려준다(영입 비용은 반환하지 않음).
function upgradeRefund(s){if(!s)return 0;let sum=0;for(const [kind,key,start,max]of[['level','lv',1,MAX.level],['range','rangeLv',0,MAX.range],['radius','radiusLv',0,MAX.radius]]){
 const end=clamp(Math.floor(+s[key]||start),start,max);for(let lv=start;lv<end;lv++)sum+=cost(kind,lv);}return Math.max(0,sum-(Number.isSafeInteger(s.drawDeduction)?Math.max(0,s.drawDeduction):0))+(Number.isSafeInteger(s.ascPaid)?Math.max(0,s.ascPaid):0);}
function doRemove(st,i){const s=st&&Number.isInteger(i)&&st.slots[i];if(!s)return {ok:false,why:'none'};
 const refund=upgradeRefund(s);st.slots.splice(i,1);st.crystals+=refund;return {ok:true,slot:i,hero:s.hero,refund};}
function doReplace(st,i,id,H){const s=st&&Number.isInteger(i)&&st.slots[i];if(!s)return {ok:false,why:'none'};
 if(indexOf(id,H)<0)return {ok:false,why:'unknown'};if(!st.owned[id])return {ok:false,why:'unowned'};if(st.main===id)return {ok:false,why:'main'};
 if(st.slots.some(v=>v.hero===id))return {ok:false,why:'placed'};const prev=s.hero;s.hero=id;return {ok:true,slot:i,hero:id,prev};}
// ── R1149b 멀티 배치(사용자 2026-11-18 07:35Z "4명이하일때는 각자 1명의 영웅만 배치가능하고 5명부터는 영웅배치 없이 각자 플레이하는 영웅으로만"):
//  자리판(st.slots)은 모두가 함께 쓰고 자리마다 주인(owner)을 적는다. 지갑(w: 정화 결정·보유·조종 영웅)은 사람마다 따로. 방장만 규칙을 돌리고 손님은 명령 글을 보낸다.
function mpOwn(st,owner){if(!st||!owner||!Array.isArray(st.slots))return -1;return st.slots.findIndex(s=>s&&s.owner===owner);}
function mpPlace(st,w,owner,id,pos,env,capN,mains){if(!st||!w||!owner)return {ok:false,why:'off'};if(shut(id))return {ok:false,why:'unknown'};if(!w.owned||!w.owned[id])return {ok:false,why:'unowned'};if(w.main===id)return {ok:false,why:'main'};
 if(Array.isArray(mains)&&mains.includes(id))return {ok:false,why:'ally'};if(st.slots.some(s=>s.hero===id))return {ok:false,why:'placed'};
 if(!(capN>0)||st.slots.filter(s=>s.owner===owner).length>=capN||st.slots.length>=MAX.slots)return {ok:false,why:'full'};
 const r=spot(st,pos,env,-1);if(!r.ok)return r;st.slots.push({hero:id,ox:r.ox,oy:r.oy,lv:1,rangeLv:0,radiusLv:0,owner});return {ok:true,slot:st.slots.length-1};}
// 방에 없는 사람의 자리를 걷어낸다(뒤에서부터). 지운 자리 번호를 돌려준다. 주인 없는 자리(혼자 하는 판)는 건드리지 않는다.
function mpPrune(st,ids){const out=[];if(!st||!Array.isArray(st.slots)||!Array.isArray(ids))return out;for(let i=st.slots.length-1;i>=0;i--){const s=st.slots[i];if(s&&s.owner&&!ids.includes(s.owner)){st.slots.splice(i,1);out.push(i);}}return out;}
// 손님 명령 글: 서버 패시브 칸 규칙([A-Za-z0-9_-], 64자) 안. 자리는 코어 중심에서 잰 칸×100 정수(음수는 n 접두).
const MP_OPS=Object.freeze({buy:'b',place:'p',move:'m',up:'g',remove:'x',replace:'r'}),MP_KINDS=Object.freeze(['level','range','radius']),MP_FAR=40,MP_ID=/^[A-Za-z0-9]{1,24}$/;
const mpNum=v=>{const k=Math.round(v*100);return k<0?'n'+(-k):String(k);},mpVal=t=>{const m=/^(n?)(\d{1,4})$/.exec(t);return m?(m[1]?-1:1)*(+m[2])/100:NaN;};
function mpEncode(op,arg,pos,c){const k=MP_OPS[op];if(!k)return null;const a=arg==null?'':String(arg);let t=k;
 if(op==='buy'||op==='place'||op==='replace'){if(!MP_ID.test(a))return null;t+='-'+a;}else if(op==='up'){if(!MP_KINDS.includes(a))return null;t+='-'+a;}
 if(op==='place'||op==='move'||(op==='buy'&&pos)){if(!pos||!c||!fin(pos.x)||!fin(pos.y)||!fin(c.x)||!fin(c.y))return null;const ox=pos.x-c.x,oy=pos.y-c.y;if(Math.abs(ox)>MP_FAR||Math.abs(oy)>MP_FAR)return null;t+='-'+mpNum(ox)+'-'+mpNum(oy);}
 return t;}
function mpDecode(t){if(typeof t!=='string'||t.length>50)return null;const p=t.split('-'),op=Object.keys(MP_OPS).find(k=>MP_OPS[k]===p[0]);if(!op)return null;let i=1;const out={op};
 if(op==='buy'||op==='place'||op==='replace'){if(!MP_ID.test(p[i]||''))return null;out.arg=p[i++];}else if(op==='up'){if(!MP_KINDS.includes(p[i]))return null;out.arg=p[i++];}
 if(op==='place'||op==='move'||(op==='buy'&&p.length>i)){const ox=mpVal(p[i]||''),oy=mpVal(p[i+1]||'');if(!fin(ox)||!fin(oy))return null;out.ox=ox;out.oy=oy;i+=2;}
 return p.length===i?out:null;}
// 조종 영웅이 바뀌었다: 새 영웅이 자리에 있었으면 예전 조종 영웅이 그 자리에 들어간다(자리 강화·위치는 그대로).
function onHeroChange(st,next){if(!st||!next||next===st.main||indexOf(next)<0)return {swapped:false};const prev=st.main;let i=st.slots.findIndex(s=>s.hero===next);

 st.main=next;st.owned[next]=true;if(prev)st.owned[prev]=true;if(i<0||!prev)return {swapped:false};st.slots[i].hero=prev;return {swapped:true,slot:i,prev};}
function anchorOf(s,c,A){let x=c.x+s.ox,y=c.y+s.oy;if(A){x=clamp(x,A.x0+EDGE,A.x1-EDGE);y=clamp(y,A.y0+EDGE,A.y1-EDGE);}return {x,y};}
// R1050(사용자 2026-11-15 09:56Z "무한생존모드에서 영웅배치시 배치된영웅 공격모션이 안나가는 문제"): 몸이 공격·스킬·궁극기 동작 중인가.
//  배치 영웅이 공격하는 동안에도 think 가 움직이는 표적을 매 장면 조금씩 쫓아, 영웅 그리기 사슬(R119 걷기·R895 규칙)이 '걷는 중'으로 보고
//  공격 그림 대신 걷기 그림을 그렸다(네온 공격 장면 0%·라우렌 20%). 조종 영웅은 멈춰 쏘면 공격 그림이 나오므로, 배치 영웅도 동작 동안 선다.
const planted=b=>{if(!b)return false;for(const k of ['attackAnim','skillAnim','ultimateAnim']){const v=b[k];if(typeof v==='number'&&fin(v)&&v>0)return true;}return false;};
// R1050 ① 대상 쪽 보기: 지금 방향 prev 에서 (dx,dy) 쪽으로 — 좌우는 화면 가로 차가 FACE_DZ 칸을 넘을 때만 바꾼다(경계에서 번갈아 뒤집힘 방지). NaN·Infinity 는 그대로.
function faceToward(prev,dx,dy){const keep=prev||'front';if(!fin(dx)||!fin(dy))return keep;const sx=dx-dy,sy=(dx+dy)*.5;
 const want=Math.abs(sx)>Math.abs(sy)*1.35?(sx>0?'right':'left'):sy>0?'front':'back';/* 엔진 facing() 과 같은 나눔 */
 if((want==='left'||want==='right')&&(keep==='left'||keep==='right')&&want!==keep&&Math.abs(sx)<FACE_DZ)return keep;
 if((keep==='left'||keep==='right')&&(want==='front'||want==='back')&&Math.abs(sx)>=FACE_DZ*.5&&Math.abs(sx)>Math.abs(sy)*.9)return keep;/* 비스듬한 경계에서 옆↔앞 번갈음도 막는다 */
 return want;}
// R1050 ① 화면 좌우(최종 그림 기준): 몸 시트 이름의 방향(-e·-ne·-se·-r = 오른쪽, -w·-nw·-sw·-l = 왼쪽) + 뒤집혀 그렸는가. 위·아래·모름은 null.
function sideOf(src,mirrored){const m=/[-_](e|ne|se|r|w|nw|sw|l)\d*\.(?:webp|png)/i.exec(String(src||''));if(!m)return null;const r=/^(e|ne|se|r)$/i.test(m[1]);return (r!==!!mirrored)?'right':'left';}
// 좌우 잠금(R444 적 좌우 바꿈 무감대와 같은 생각): 바꾼 지 SIDE_HOLD 초 안에 반대쪽이 오면 true(그 그림을 되뒤집어 그린다).
function sideHold(s,side,t){if(!s||!side||!fin(t))return false;if(!s.side||s.side===side||t-s.at>=SIDE_HOLD){if(s.side!==side){s.side=side;s.at=t;}return false;}return true;}
const alive=(e,engaged)=>!!e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead'&&(!e.boss||engaged!==false);
// 한 걸음: 자리(anchor)의 이동 반경 안에서 표적에 맞춰 서고, 쉴 틈이 끝났고 사거리 안이면 맞힐 적을 돌려준다.
// R1305 근접 영웅의 원거리 판정: 엔진 근접 공격(부채꼴 판정)을 표적 앞 '닿는 점'에서 낸다. 자리→표적 직선 위, 표적에서 근접 사거리의 0.6배. 이미 닿으면 자리 그대로.
function reachPoint(an,t,mr){const o={x:an&&an.x,y:an&&an.y};if(!t||!fin(t.x)||!fin(t.y)||!fin(o.x)||!fin(o.y)||!(mr>0))return o;const dx=t.x-o.x,dy=t.y-o.y,d=Math.hypot(dx,dy);if(d<=mr*.7)return o;const k=(d-mr*.6)/d;return {x:o.x+dx*k,y:o.y+dy*k};}
// R1305 좌·우만(사용자 "모든영웅 좌나우공격모션만"): 화면 가로 차(엔진 facing 과 같은 dx-dy)로 left/right. 차가 FACE_DZ 칸 안이면 지금 좌우 유지.
function sideFace(prev,dx,dy){const keep=prev==='left'||prev==='right'?prev:'right';if(!fin(dx)||!fin(dy))return keep;const sx=dx-dy;if(Math.abs(sx)<FACE_DZ)return keep;return sx>0?'right':'left';}
function think(a,enemies,dt,st,anchor,env){const out={hits:[],target:null,moved:false};if(!a||!st||!anchor)return out;
 if(!fin(a.x)||!fin(a.y)){a.x=anchor.x;a.y=anchor.y;}a.cd=Math.max(0,(+a.cd||0)-dt);
 const eng=env?env.engaged:true,reach=st.radius+st.range;let tg=null,best=Infinity;const near=[];
 let cur=null,curD=Infinity;
 for(const e of enemies||[]){if(!alive(e,eng)||!fin(e.x)||!fin(e.y))continue;if(Math.hypot(e.x-anchor.x,e.y-anchor.y)>reach)continue;const d=Math.hypot(e.x-a.x,e.y-a.y);near.push([d,e]);if(d<best){best=d;tg=e;}if(e===a.tgt){cur=e;curD=d;}}
 /* R1050 ② 표적 고정(사용자 2026-11-15 11:12Z "영웅들도", R1053 적 규칙과 같은 원칙): 지금 표적이 살아 닿으면 새 적이 STICK 칸 넘게 가깝지 않은 한 그대로 — 매 장면 가장 가까운 적으로 바꿔 몸이 좌우로 흔들리던 것 */
 if(cur&&curD<=best+STICK){tg=cur;best=curD;}a.tgt=tg||null;
 const step=SPEED*dt;let gx=anchor.x,gy=anchor.y,stop=0;const hold=!!(env&&env.hold);/* R1050: 공격·스킬 동작 중이면 제자리(표적은 그대로 고른다) */
 if(tg){gx=tg.x;gy=tg.y;stop=st.melee?Math.min(st.range*.8,1.4):st.range*.95;/* ② 거리 히스테리시스: 붙어 선 뒤에는 HYST 칸 더 멀어질 때까지 다시 걷지 않는다(경계 들락날락 방지) */if(a.held&&a.heldTgt===tg)stop=Math.min(stop+HYST,Math.max(stop,st.range));}else a.held=false;
 const dx=gx-a.x,dy=gy-a.y,d=Math.hypot(dx,dy);
 if(tg){a.held=d<=stop+MIN_STEP;a.heldTgt=tg;}/* 남은 거리가 MIN_STEP 칸 안이면 닿은 것으로(다가오는 표적 앞에서 점점 작아지는 걸음 방지) */
 if(!hold&&d>stop+(tg?MIN_STEP:1e-6)){const k=Math.min(step,d-stop)/d;let nx=a.x+dx*k,ny=a.y+dy*k;
  {const lx=nx-anchor.x,ly=ny-anchor.y,l=Math.hypot(lx,ly);if(l>st.radius){nx=anchor.x+lx/l*st.radius;ny=anchor.y+ly/l*st.radius;}}
  /* R1050 ② 꼼지락 방지: 반경 가장자리에 막혀 실제로 갈 거리가 MIN_STEP 칸 미만이면 걷지 않는다(가장자리에서 비비며 걷기 그림이 깜빡이던 것) */
  const mv=Math.hypot(nx-a.x,ny-a.y);if(mv>=Math.min(MIN_STEP,d-stop-1e-9)&&mv>1e-4){a.x=nx;a.y=ny;out.moved=true;}}
 const lx=a.x-anchor.x,ly=a.y-anchor.y,l=Math.hypot(lx,ly);if(l>st.radius){a.x=anchor.x+lx/l*st.radius;a.y=anchor.y+ly/l*st.radius;}
 if(tg){out.target=tg;if(a.cd<=0){const inr=[];for(const[,e]of near){const dd=Math.hypot(e.x-a.x,e.y-a.y);if(dd<=st.range+1e-9)inr.push([dd,e]);}
   if(inr.length){inr.sort((p,q)=>p[0]-q[0]);out.hits=inr.slice(0,st.targets||1).map(p=>p[1]);a.cd=st.interval;}}}
 return out;}

// ── 상태 ──
let st=fresh(null),allies=[],runKey=null,lastRoom=null,clearKey=null,mine=false;const used=new Map();/* 영웅 → 배치 몸이 읽은 그림 주소 */
const SV=()=>window.__STORYWORLD_SURVIVAL_R600__;
// R1149b: 함께 하기(멀티). 한도(cap)는 혼자 4자리, 2~4명 각자 1자리, 5명부터 0(배치 닫힘). 손님은 방장이 보낸 배치 상태를 그리기만 한다.
const MPX=()=>window.__STORYWORLD_SURVIVAL_COOP_R1149__;
const multi=()=>G(()=>MPX().active()===true,false),guest=()=>multi()&&G(()=>MPX().role(),null)==='guest',me=()=>G(()=>MPX().selfId(),'')||'';
const cap=()=>{if(!multi())return MAX.slots;const l=G(()=>MPX().deployLimit(),0);return l==null?MAX.slots:Math.max(0,l|0);};
const here=()=>on&&(!multi()||cap()>0)&&G(()=>SV().here()===true,false)&&!G(()=>room.survivalR600.duelR1430===true,false);/* R1430: 포탈 일기토 방에는 배치 영웅이 따라가지 않는다(본진에 남음) */
const wal=new Map();let mpRes={},mode='',gpose=[],gkey='',gresN=null;/* 방장: 손님 지갑·명령 결과 / 손님: 받은 자세·바뀜 표식 */
const mpRoster=()=>{const a=G(()=>MPX().roster(),[]);return Array.isArray(a)?a.filter(p=>p&&p.id):[];};
const mains=()=>mpRoster().map(p=>p.hero).filter(Boolean);
function walOf(id){if(!multi()||!id)return null;if(id===me())return st;let w=wal.get(id);if(!w){const p=mpRoster().find(r=>r.id===id);if(!p)return null;w=fresh(p.hero);wal.set(id,w);}return w;}
const newAlly=()=>({x:NaN,y:NaN,cd:.4,dir:'front',anim:0,moving:false,ringAt:now(),prop:null,body:null,beat:0});
const sv=()=>G(()=>SV().state(),null);
const now=()=>G(()=>time,0);
const P=()=>G(()=>player,null);
const stage=()=>G(()=>room.survivalR600,null);
const env=()=>{const x=stage(),s=sv();return x&&s?{centre:x.centre,range:+s.core?.stats?.range||5.5}:null;};
const hname=id=>G(()=>info(id).name,id);
function ensure(){const k=G(()=>SV().inspect().stats.starts,0),h=G(()=>player.hero,null),md=guest()?'g':multi()?'h':'s';
 if(md!==mode){mode=md;runKey=null;st.main=null;gpose=[];gkey='';gresN=null;}/* 혼자 ↔ 방장 ↔ 손님이 바뀌면 새 판으로 */
 if(md==='g'&&st.main)return st;/* 손님: 판 상태는 방장 것을 받아 쓴다 */
 if(runKey!==k||!st.main){if(runKey!==null&&runKey!==k)stats.resets++;runKey=k;dropProps();st=fresh(h&&idOf(G(()=>player,null)));allies=[];clearKey=null;lastRoom=null;wal.clear();mpRes={};}
 return st;}
function load(id){try{const p=ensureImages(heroPaths(baseOf(id)));if(p&&p.catch)p.catch(fail);return p;}catch(e){fail(e);return null;}}
// ── 배치 영웅의 몸: 조종 영웅(player)과 같은 모양의 사본. 엔진 함수를 부르는 동안만 player 자리에 끼운다 ──
const SHARED=['upgrades','progressionR62'],TIMERS=['attackCD','attackAnim','skillAnim','hurtAnim','dashAnim','ultimateAnim','blinkCD','specialCD','invincible','parry','ego','egoCD','samong','samongCD','grazeGuard','counter'];/* R1788: 자세 시계 셋(맞음·돌진·궁극기)도 몸마다 — 엔진은 조종 영웅 것만 줄이므로, 빠뜨리면 조종 영웅이 순간이동하거나 맞은 순간 만들어진 몸이 끝까지 그 그림 한 장으로 굳는다(R949·R952·R1157 도 같은 목록) */
const cur=[];let realP=null;
const curAlly=()=>cur.length?cur[cur.length-1]:null;
function mkBody(id,a){const p=realP||P();if(!p||p.r720Ally)return null;const b={};
 for(const k of Object.keys(p)){const v=p[k];if(v&&typeof v==='object'&&!SHARED.includes(k)){try{b[k]=structuredClone(v);}catch(_){b[k]=Array.isArray(v)?[]:{};}}else b[k]=v;}
 Object.defineProperty(b,'r720Ally',{value:true,enumerable:false});
 b.hero=baseOf(id);for(const k in FORMS)b[FORMS[k].field]=k===id;/* R1148: 형상 표식은 이 몸의 것만(조종 영웅 표식이 사본으로 새지 않게) */b.x=a.x;b.y=a.y;b.direction='front';b.combo=0;for(const k of TIMERS)b[k]=0;b.attackCD=.4;b.resonance=0;b.shield=0;b.guard=false;b.pending=false;b.moving=false;b.visible=true;b.disabled=false;b.visualLiftPx=0;b.storyWER={ready:{},buffs:{}};
 return b;}
function refresh(b,p){for(const k of SHARED)b[k]=p[k];b.level=p.level;b.hp=Math.max(1,+p.maxHp||0,+b.hp||0,100);b.ego=0;b.samong=0;b.resonance=0;b.pending=false;}
// R1558c: 이펙트 주인 표시 — 배치 몸이 만든 이펙트·탄과 그린 명령에 r720Hero(영웅 이름)를 붙인다. 조종 영웅 것으로 보고 색을 바꾸는 파일(R1095 먹빛·R302 두 색)이 이것으로 가른다.
//  도는 동안 window.__STORYWORLD_ACTING_ALLY_R720__ 에 그 영웅 이름이 있다(제 목록에 이펙트를 쌓는 파일이 읽어 간다). 그림 표시일 뿐 판정·피해는 그대로다.
const ACTING='__STORYWORLD_ACTING_ALLY_R720__';
function formOf(b){for(const k in FORMS)if(b[FORMS[k].field])return k;return b.hero;}
const cmdsNow=()=>G(()=>ctx.commands,null);
// R1788: 새로 쌓인 것은 '자리 번호'가 아니라 '본 적 없는 것'으로 가른다 — 엔진은 목록이 차면(160) 맨 앞을 빼고 넣고, 도는 동안 목록을 통째로 갈기도 해서, 싸움이 붐빌수록 주인이 안 적혔다.
//  새것은 늘 맨 뒤에 쌓이므로 뒤에서부터 본 적 있는 것이 나올 때까지만 본다. 여러 영웅이 함께 쓰는 자리표(life 무한·r720Shared·돌가루 층)는 주인이 없고, 앞뒤로 옮겨 다니니 건너뛴다.
//  엔진의 타격 그림(pxfSprite)은 기록 32개를 돌려 쓴다 → 쓸 때마다 바뀌는 pxfEvent 까지 같아야 '본 것'이고, 다시 쓰이면 앞서 쓴 영웅의 이름을 지운다.
const known=new WeakMap(),shared=o=>o.life===Infinity||o.r720Shared||o.type==='r113Layer';
function firstSeen(o){const k=o.pxfEvent??0;if(known.get(o)===k)return false;if(o.pxfEvent!==undefined&&o.r720Hero)o.r720Hero=undefined;known.set(o,k);return true;}
function claim(id){for(const l of [G(()=>effects,null),G(()=>projectiles,null)]){if(!Array.isArray(l))continue;for(let i=l.length-1;i>=0;i--){const o=l[i];if(!o||typeof o!=='object'||shared(o))continue;if(!firstSeen(o))break;if(id&&!o.r720Hero)try{o.r720Hero=id;}catch(_){}}}}
function owning(id,fn){const prev=window[ACTING]||null,c0=cmdsNow(),n0=Array.isArray(c0)?c0.length:0;claim(prev);window[ACTING]=id;
 try{return fn();}finally{window[ACTING]=prev;claim(id);const l=cmdsNow();if(Array.isArray(l)&&l===c0)for(let i=n0;i<l.length;i++){const o=l[i];if(o&&typeof o==='object'&&!o.r720Hero)try{o.r720Hero=id;}catch(_){}}}}
// R1788: 영웅 전용 파일은 제 목록에 쌓아 두고 나중에(조종 영웅 차례에) 그리거나 때려서 주인이 적히지 않았다 → 파일 번호·sourceHero 로 안다.
//  배치 영웅은 조종 영웅과 같을 수 없으므로(교대 규칙) 그 파일의 것은 늘 한 몸 것이다. 두 형상이 함께 쓰는 라우렌·환도 파일(R946·R561·R102)은 그 파일이 스스로 r720Hero 를 적는다.
const SOLO=new Set(['slayer','seoha','neon','michaela','hunter','gunner']);
const foeId=id=>!!id&&G(()=>room.enemies.some(e=>e&&String(e.id)===id),false);
const FILE_HERO=Object.freeze({r585:'slayer',r947:'slayer',r1379:'slayer',r564:'seoha',r949:'seoha',r437:'neon',r562:'neon',r951:'neon',r247:'michaela',r563:'michaela',r948:'michaela',r535:'hunter',r952:'hunter',r953:'gunner',
 /* 번호만으로 못 가르는 것: 피의 회오리(다른 영웅의 창끝·열십자 베기도 R425) · 영웅 이름이 붙은 적중(R1027) · 톱니(윤서하)와 조준경(기억사수), 적에게 걸린 중독(네온 R562 의 독뿐이다) */
 r425:id=>/^r425:(?:spear-tip|xcross)/.test(id)?null:'slayer',r1027:id=>(/^r1027:hit-([a-z]+)(?![a-z-])/.exec(id)||[])[1],r1153:id=>/^r1153:gears:/.test(id)?'seoha':/^r1153:reticle:/.test(id)?'gunner':foeId((/^r1153:st:(.+):poison$/.exec(id)||[])[1])?'neon':null});
const placedHero=h=>SOLO.has(h)&&allies.some(a=>a&&a.body&&formOf(a.body)===h)?h:null;
function fileHero(o){if(!o||!allies.length||window[ACTING]||o.r720Hero||o.kind!=='effect'||o.enemy===true||o.pxfSide==='enemy'||typeof o.id!=='string')return null;
 const m=/^r\d+(?![a-z0-9])/.exec(o.id),h=m&&FILE_HERO[m[0]];return h?placedHero(typeof h==='function'?h(o.id):h):null;}
const hitHero=s=>!s||!allies.length||window[ACTING]||s.r720Hero?null:placedHero(s.r952?'hunter':s.sourceHero);/* 헌터가 부른 그림자 슬레이어(R952)는 헌터 것 */
// R1788: 다른 파일들도 load 때 저마다 바깥을 싸고 맞은 '뒤에' 그림을 쌓는다(R1553 조각·먹 튐, R1032 재발동). 모두 올라온 다음 맨 바깥에서 한 번 더 알려 준다.
function outer(){try{if(typeof hitEnemy!=='function')return;const base=hitEnemy,w=function(e,dmg,s,...r){const h=s&&typeof s.r720Hero==='string'?s.r720Hero:hitHero(s),run=()=>base.call(this,e,dmg,s,...r);return h&&window[ACTING]!==h?owning(h,run):run();};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hitEnemy=w;}catch(err){fail(err);}}
const ownedBy=(o,fn)=>o&&typeof o==='object'&&typeof o.r720Hero==='string'&&window[ACTING]!==o.r720Hero?owning(o.r720Hero,fn):fn();
// 그릴 때는 그 배치 몸을 잠깐 끼운다 — 그리는 순간의 영웅 색을 고르는 파일(R302)이 배치 영웅의 두 색을 쓴다. 이미 치운 배치 영웅이면 표시만 남긴다
function paintOwned(o,fn){if(o&&o.pxfEvent!==undefined&&o.r720Hero)firstSeen(o);const id=o&&typeof o==='object'?o.r720Hero:null;if(typeof id!=='string'||window[ACTING]===id)return fn();const a=here()?allies.find(v=>v&&v.body&&validAlly(v)&&formOf(v.body)===id):null;return a?as(a,fn):owning(id,fn);}
// R101 적중 섬광은 제 목록에 'r101:번호' 로 쌓이고 그 파일은 바이트가 고정돼 있어(SW-0027 검사) 스스로 주인을 적지 못한다 → 밖에서 짝을 맞춘다.
//  타격마다 R101 의 적중 수가 늘었으면 자리와 주인을 적어 두고(조종 영웅 것도 적어야 순서가 안 섞인다), 새 번호가 처음 그려질 때 같은 자리의 가장 오래된 기록을 붙인다.
const r101={told:0,last:0,wait:[],by:new Map(),lit:new WeakMap()};
const r101Hits=()=>+window.__STORYWORLD_POLISH_R101__?.inspect?.()?.stats?.hits||0;
// R1788: 한 타격이 섬광을 여럿 낳는다 — 영웅의 타격은 둘레 적에게 번지고(R118, 안쪽에서 바로 때려 여기를 다시 지나지 않는다), 맞는 순간 안에서 패시브가 또 때리기도 한다(여기를 겹쳐 지난다).
//  그래서 안쪽에서 이미 맡은 몫(told)을 빼고 남은 수만큼, 맞은 적과 지금 번진 적(r118SplashAt)마다 하나씩 적는다. R101 은 한 적에 .08초 동안 하나만 내므로 막 번쩍인 적은 건너뛴다.
function r101Watch(e,s,fn){if(!e||!allies.length||!here())return fn();const hero=window[ACTING]||(typeof s?.r720Hero==='string'?s.r720Hero:null),x=e.x,y=e.y,t=now(),n0=r101Hits(),told=r101.told;
 const v=fn();const own=r101Hits()-n0-(r101.told-told);if(own>0){r101.told+=own;const dim=q=>{const at=r101.lit.get(q);return at===undefined||t<at||t-at>=.08;},foes=G(()=>room.enemies,null),L=[e,...(Array.isArray(foes)?foes.filter(q=>q&&q!==e&&q.r118SplashAt===t):[])].filter(dim);
  for(const q of (L.length?L:[e]).slice(0,own)){r101.lit.set(q,t);const at=[[q.x,q.y]],l=G(()=>effects,null);if(q===e)at.push([x,y]);if(Array.isArray(l))for(const f of l)if(f&&f.type==='e568HeroImpact'&&f.age===0&&f.targetIdE568===String(q.id))at.push([f.x,f.y]);
   r101.wait.push({at,hero,t});if(r101.wait.length>64)r101.wait.shift();}}return v;}
function r101Owner(o){const n=+String(o.id).slice(5);if(!(n>0))return null;if(n>r101.last){r101.last=n;const t=now();r101.wait=r101.wait.filter(w=>t>=w.t&&t-w.t<1);const i=r101.wait.findIndex(w=>w.at.some(q=>q[0]===o.x&&q[1]===o.y));
  if(i>=0){const w=r101.wait.splice(i,1)[0];if(w.hero){r101.by.set(n,w.hero);if(r101.by.size>96)r101.by.delete(r101.by.keys().next().value);}}}return r101.by.get(n)||null;}
// 몸 a.body 를 player 로 끼우고 fn 을 돈다. 끝나면(오류여도) 반드시 조종 영웅으로 되돌린다.
function as(a,fn){const b=a&&a.body;if(!b)return undefined;return owning(formOf(b),()=>as0(a,fn));}
function as0(a,fn){const b=a.body;if(cur.length){cur.push(a);const prev=player;player=b;try{return fn();}finally{player=prev;cur.pop();}}
 const real=player;if(!real||real.r720Ally)return undefined;realP=real;refresh(b,real);
 /* 엔진의 겨눔·이동 명령(target·command·route)은 조종 영웅 것이다. 배치 영웅이 공격하며 이 값을 바꾸면 조종 영웅이 그 적에게 끌려간다(엔진 협동 R62 도 같은 값을 영웅마다 바꿔 끼운다). */
 let sT,sC,sR,sw=false;try{sT=target;sC=command;sR=route;target=b.targetR720||null;command=null;route=[];sw=true;}catch(_){}
 cur.push(a);player=b;try{return fn();}finally{player=real;cur.pop();if(sw){try{b.targetR720=target||null;if(command!==null||(route&&route.length))stats.cmdLeaks=(stats.cmdLeaks||0)+1;target=sT;command=sC;route=sR;}catch(_){}}}}
const validAlly=a=>!!a&&!!a.body&&allies.includes(a)&&here();
const mulOf=a=>{const s=st.slots[allies.indexOf(a)],ss=s&&slotStats(s);return ss?ss.dmgMul:1;};
// 스킬 고르기 — A키 오토공격(R597)과 같은 규칙. player 는 지금 배치 영웅의 몸이다.
const big=e=>!!(e&&(e.boss||e.elite||e.major));
function tryQ(){const b=player,R=window.__STORYWORLD_HANDO_FINAL_R49__;if(b.specialCD>0||!R?.autoSpecial)return false;const cd=b.specialCD;R.autoSpecial();return b.specialCD>cd;}
function trySlot(slot){const b=player,R=window.__STORYWORLD_HANDO_FINAL_R49__,t=G(()=>R.autoTarget(slot),null);if(!t)return false;
 if(slot==='e'){const base=G(()=>HEROES[b.hero].range,0);if(Math.hypot(t.x-b.x,t.y-b.y)<base*.7)return false;}
 if(slot==='r'&&!big(t)){const range=G(()=>R.rangeFor('r'),0);if(!(range>0)||G(()=>room.enemies.filter(e=>R.eligible(e,range)).length,0)<2)return false;}
 if(G(()=>window.__STORYWORLD_WER__.cast(slot,true),false)===true)return true;
 const M=window.__STORYWORLD_MICHAELA_R247__;if((slot==='w'||slot==='e')&&b.hero==='michaela'&&G(()=>M.on(),false))return G(()=>M.fire(slot,true),false)===true;
 return false;}
function act(a,ss,t){const b=player,h=HEROES[b.hero],r0=h.range,ox=b.x,oy=b.y;
 /* R1305: 근접 영웅은 엔진 사거리(부채꼴)는 원래대로 두고 몸을 표적 앞 닿는 점에 잠깐 옮겨 친다(원거리 판정) — 그리기는 끝난 뒤 자리 위치로. 원거리 영웅은 자리 사거리를 이 한 번 동안 영웅 사거리로 읽힌다 */
 const close=!!(h.melee||h.type==='blade'||h.type==='heavy');if(close){h.range=G(()=>window.__STORYWORLD_MELEE_REACH_R1815__.tower(b.hero),r0)||r0;/* R1815: 조종 영웅의 칼 사거리가 줄어도 배치 영웅은 예전 부채꼴 */const q=reachPoint({x:ox,y:oy},a.tgt,h.range);b.x=q.x;b.y=q.y;}else h.range=ss.range;
 try{const cd=b.attackCD;if(!(cd>0)){basicAttack();if(b.attackCD>cd){b.attackCD*=ss.pace;stats.casts.basic++;}}
  if(t>=(a.beat||0)){a.beat=t+BEAT*ss.pace;if(tryQ())stats.casts.q++;else for(const k of ['r','w','e'])if(trySlot(k)){stats.casts[k]++;break;}}
 }finally{h.range=r0;if(close){b.x=ox;b.y=oy;}}}

// ── 방 소품(깊이 정렬에 끼워 그리기 위해) ──
function dropProps(r=G(()=>room,null)){try{if(r&&Array.isArray(r.props)&&r.props.some(p=>p&&p.r720AllyProp))r.props=r.props.filter(p=>!(p&&p.r720AllyProp));}catch(e){fail(e);}}
function syncProps(){const r=G(()=>room,null),x=stage();if(!r||!x||!Array.isArray(r.props))return;const fresh0=r!==lastRoom;lastRoom=r;
 while(allies.length<st.slots.length)allies.push(newAlly());
 if(allies.length>st.slots.length)allies.length=st.slots.length;
 for(let i=0;i<st.slots.length;i++){const a=allies[i],an=anchorOf(st.slots[i],x.centre,x.arena);if(fresh0||!fin(a.x)||!fin(a.y)){a.x=an.x;a.y=an.y;if(a.body){a.body.x=a.x;a.body.y=a.y;}}
  if(!a.prop)a.prop={id:'r720:ally:'+i,r720AllyProp:true,r720Slot:i,x:a.x,y:a.y,solid:false,visible:true,autoTargetEligible6:false,label:'배치 영웅',height:66};
  a.prop.x=a.x;a.prop.y=a.y;a.prop.r720Slot=i;}
 const want=new Set(allies.map(a=>a.prop));let have=0,stale=false;for(const p of r.props){if(p&&p.r720AllyProp){if(want.has(p))have++;else stale=true;}}
 if(stale||have!==want.size){r.props=r.props.filter(p=>!(p&&p.r720AllyProp));for(const a of allies)r.props.push(a.prop);}}

// ── 한 프레임 ──
function sync(){ensure();if(guest()){syncProps();return;}const p=P();if(!p)return;
 const pid=idOf(p);if(pid!==st.main){const prev=st.main,r=onHeroChange(st,pid);if(r.swapped){stats.swaps++;load(prev);const a=allies[r.slot];if(a){a.cd=.5;a.anim=0;a.body=null;a.ringAt=now();}try{toast(hname(pid)+' 교대 · '+hname(prev)+'이(가) 그 자리를 지킵니다',2.6);}catch(_){}}}
 const s=sv();if(s&&s.phase==='clear'){const k=(s.loop||0)+':'+s.i;if(clearKey!==k){clearKey=k;st.crystals+=clearBonus(s.i);for(const w of wal.values())w.crystals+=clearBonus(s.i);stats.earned=(stats.earned||0)+clearBonus(s.i);stats.clears++;}}
 if(multi())mpHostSync();
 syncProps();}
// R1149b 방장: 방 사람마다 지갑을 만들고 나간 사람 자리를 걷어낸다.
function mpHostSync(){const ids=mpRoster().map(p=>p.id),id=me();if(!ids.length||!id)return;for(const k of ids)if(k!==id)walOf(k);for(const i of mpPrune(st,ids)){retire(allies[i]);allies.splice(i,1);}}
// R1149b 손님: 방장이 보낸 자리·자세로 몸만 맞춘다(생각·공격은 방장이 돈다).
function guestStep(dt){const d=dt>0?dt:1/60;for(let i=0;i<st.slots.length;i++){const s=st.slots[i],a=allies[i],g=gpose[i];if(!a||!g)continue;
  if(!a.body||a.bodyFor!==s.hero){a.body=mkBody(s.hero,a);a.bodyFor=s.hero;load(s.hero);/* 손님 화면도 그 영웅 그림을 읽어 둔다(방장은 배치할 때 읽는다) */}const b=a.body;if(!b)continue;
  if(fin(g.x)&&fin(g.y)){const k=Math.min(1,d*12),jump=!fin(a.x)||!fin(a.y)||Math.hypot(g.x-a.x,g.y-a.y)>3;a.x=jump?g.x:a.x+(g.x-a.x)*k;a.y=jump?g.y:a.y+(g.y-a.y)*k;}
  if(!fin(a.x)||!fin(a.y))continue;b.x=a.x;b.y=a.y;b.direction=typeof g.d==='string'?g.d:'front';b.moving=!!g.m;a.moving=!!g.m;b.moveVX150=0;b.moveVY150=0;
  for(const k of ['attackAnim','skillAnim'])b[k]=Math.max(0,(+b[k]||0)-d);if(g.fresh){g.fresh=false;b.attackAnim=clamp(+g.a||0,0,5);b.skillAnim=clamp(+g.k||0,0,8);b.combo=g.c|0;}
  a.dir=b.direction;a.anim=b.attackAnim;if(a.prop){a.prop.x=a.x;a.prop.y=a.y;}}}
function step(dt){const x=stage(),r=G(()=>room,null);if(!x||!r||!st.slots.length)return;const t=now(),eng=!!r.engaged;
 for(let i=0;i<st.slots.length;i++){const s=st.slots[i],a=allies[i],ss=slotStats(s);if(!a||!ss)continue;const an=anchorOf(s,x.centre,x.arena),px=a.x,py=a.y;
  if(!a.body||a.bodyFor!==s.hero){a.body=mkBody(s.hero,a);a.bodyFor=s.hero;a.beat=t+.6;}const b=a.body;if(!b)continue;
  if(fin(b.x)&&fin(b.y)&&Math.hypot(b.x-a.x,b.y-a.y)<6){a.x=b.x;a.y=b.y;}/* 돌진 스킬로 몸이 움직였으면 따라간다(think 가 이동 반경 안으로 다시 묶는다) */
  const o=think(a,frozen?[]:r.enemies,dt,ss,an,{engaged:eng,hold:planted(b)});a.cd=9;/* 자체 타격 규칙은 쓰지 않는다(엔진 공격을 부른다) */a.moving=o.moved;
  b.x=a.x;b.y=a.y;b.moving=o.moved;{const mx=a.x-px,my=a.y-py,ml=Math.hypot(mx,my);b.moveVX150=o.moved&&ml>1e-6?mx/ml:0;b.moveVY150=o.moved&&ml>1e-6?my/ml:0;}/* 걷기 방향 그림은 입력 방향(moveVX150)을 먼저 본다 */for(const k of TIMERS)b[k]=Math.max(0,(+b[k]||0)-dt);
  /* R1305: 좌·우만 — 표적 쪽 좌우, 표적이 없으면 지금 좌우 유지 */
  if(o.target&&fin(o.target.x)&&fin(o.target.y))b.direction=sideFace(b.direction,o.target.x-a.x,o.target.y-a.y);else b.direction=sideFace(b.direction,NaN,NaN);/* R1050 ①: 전투 중엔 걷거나 서 있어도 표적 쪽을 본다 */
  if(o.target&&!frozen){const wasPlanted=planted(b);try{as(a,()=>act(a,ss,t));}catch(err){fail(err);}
   /* R1050: 이 장면에 공격·스킬을 막 시작했으면 이 장면 걸음도 무른다(몸이 스킬로 직접 움직인 경우는 그대로) — 멈춘 뒤 시작한 공격(R895 규칙 5)으로 읽혀 걷기 꼬리가 공격 그림을 덮지 않는다 */
   if(o.target&&fin(o.target.x)&&fin(o.target.y))b.direction=sideFace(b.direction,o.target.x-a.x,o.target.y-a.y);/* 엔진 공격이 앞·뒤로 돌렸어도 좌우로 */
   if(o.moved&&!wasPlanted&&planted(b)&&fin(px)&&fin(py)&&Math.hypot(b.x-a.x,b.y-a.y)<1e-6){a.x=px;a.y=py;b.x=px;b.y=py;o.moved=false;a.moving=false;b.moving=false;b.moveVX150=0;b.moveVY150=0;stats.plants=(stats.plants||0)+1;}}
  if(fin(b.x)&&fin(b.y)){const lx=b.x-an.x,ly=b.y-an.y,l=Math.hypot(lx,ly);if(l>ss.radius){b.x=an.x+lx/l*ss.radius;b.y=an.y+ly/l*ss.radius;}a.x=b.x;a.y=b.y;}else{b.x=a.x;b.y=a.y;}
  a.dir=b.direction;a.anim=b.attackAnim;a.prop.x=a.x;a.prop.y=a.y;}}

// ── 그리기(엔진 조형물 그리기 순서 안 — R600 코어와 같은 길) ──
const RING_SECS=4;
const X1153=()=>{try{return window.__STORYWORLD_DOTS_STATUS_R1153__||null;}catch(_){return null;}};
/* R1512(드라이브 155): 배치 영웅 2D 몸 그림에 r720Ally·r945Clone 표지를 붙여 R1336(이펙트 정리)과 R1302(해시 고정 3D 몸 고르기)가 지우거나 3D 몸으로 오인하지 않게 한다. */
function allyMark(rec,st0){if(st0<0||!rec||!Array.isArray(rec.commands))return;for(let i=st0;i<rec.commands.length;i++){const c=rec.commands[i];if(c&&c.kind==='image'&&c.owner&&c.owner.kind==='hero'&&!c.owner.r720Ally){c.owner={...c.owner,r720Ally:true,r945Clone:true};stats.marked=(stats.marked||0)+1;}}}
function drawAlly(p){const i=p.r720Slot,s=st.slots[i],a=allies[i];if(!s||!a||a.prop!==p)return;const ss=slotStats(s);if(!ss)return;
 const x=stage();if(!x)return;const t=now(),ui=G(()=>zoom,1),tile=G(()=>TILE,64),h=actorHeight(),an=anchorOf(s,x.centre,x.arena),qa=project(an.x,an.y),col=G(()=>info(s.hero).color,'#c9b88c');
 /* R1787: 2D 몸은 블링크로만 옮기므로(R1374) 걷는 동안 떠난 자리에 선다 → 고리·눈금도 그 몸 자리에. 고리는 바닥 표시(contact, 이펙트 옅게 하기에 걸리지 않음)로 묶어, 앞에 선 조종 영웅의 정강이 위로 그려지지 않게 한다. */
 const bd=a.body;if(bd){bd.x=a.x;bd.y=a.y;}const at=(bd&&as(a,()=>G(()=>window.__STORYWORLD_HERO2D_RULES_R1374__.stand(bd),null)))||a,q=project(at.x,at.y);
 const ground=()=>{ctx.save();try{
  /* R2180: 부드러운 고리 그림 한 벌. 그림이 아직 없거나 꺼졌으면 아래 코드 고리 */if(!X1153()?.foot?.(q.x,q.y,tile*ui,col,t,i)){
  // 발밑 빛 웅덩이(영웅 색 — 조종 영웅에서 멀어 어두운 곳에서도 보이게)·자리 표식 테두리 + 놓거나 고친 직후 잠깐 보이는 이동 반경 고리 — 임시 코드 그림
  ctx.globalAlpha=.2+.05*Math.sin(t*2.4+i);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse?.(q.x,q.y,tile*ui*.95,tile*ui*.46,0,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=.78;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse?.(q.x,q.y,tile*ui*.56,tile*ui*.28,0,0,Math.PI*2);ctx.stroke();/* 발밑 고리: 배치 영웅 표시(적의 붉은 테두리·조종 영웅의 흰 테두리와 구분) */
  /* R1153: Dots CX-0150MX F 배치 발밑 고리 — 영웅색 고리 위에 흰 테두리 빛(밝은 점이 고리를 돈다) */X1153()?.deploy?.(q.x,q.y,tile*ui,col,t,i);}
  ctx.strokeStyle=col;
  if(Math.hypot(a.x-an.x,a.y-an.y)>.35){ctx.globalAlpha=.4;ctx.lineWidth=1.2;ctx.setLineDash?.([3,4]);ctx.beginPath();ctx.ellipse?.(qa.x,qa.y,tile*ui*.4,tile*ui*.2,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash?.([]);}/* 자리를 비웠을 때만 자리 표식 */
  const ra=RING_SECS-(t-a.ringAt);if(ra>0){ctx.globalAlpha=.34*clamp(ra,0,1);ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.setLineDash?.([4,6]);ctx.beginPath();ctx.ellipse?.(qa.x,qa.y,ss.radius*tile*ui,ss.radius*tile*ui*.5,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash?.([]);}
  ctx.globalAlpha=1;
 }catch(e){fail(e);}finally{ctx.restore();}};
 if(typeof ctx.scope==='function')ctx.scope({id:'r720:ring:'+i,kind:'contact',x:at.x,y:at.y,groundAligned:true},ground);else ground();
 // 몸 그리기: 엔진 영웅 그리기(drawHero)를 그 몸으로 부른다 → 자세·시트 이펙트·색 덧씌우기가 조종 영웅과 같다
 try{const b=a.body;if(!b){return;}const pose=G(()=>heroArt[baseOf(s.hero)].idle.front,null);
  if(!pose||!readyImage(pose)){if(!(a.loadAt>t-3)){a.loadAt=t;load(s.hero);}return;}
  b.x=a.x;b.y=a.y;let rec=null,st0=-1;as(a,()=>{rec=G(()=>ctx,null);st0=Array.isArray(rec&&rec.commands)?rec.commands.length:-1;drawHero();if(st0>=0&&!(Array.isArray(rec.commands)&&rec.commands.length>=st0))st0=-1;formFx(s.hero,rec,st0);sideFix();allyMark(rec,st0);});stats.draws++;stats.heroDraws++;/* 기록 명령 목록은 drawHero 를 부르는 그 자리(몸 안)에서 읽는다 — 조형물 그리기 밖에서는 다른 목록이다 */
  function sideFix(){
  /* R1050 ①: 배치 영웅 좌우 잠금 — 상태마다 그림을 고르는 규칙(걷기=이동 방향·공격=가까운 적·서기=마지막 걸음)이 달라 0.6초 안에 좌우가 번갈아 뒤집히던 것.
     몸 그림 좌우가 바뀐 지 SIDE_HOLD 초 안이면 이번 그리기의 영웅 그림들을 발 기준으로 되뒤집는다(판정·방향 값은 그대로). */
  if(st0>=0)try{let best=null,bh=0;for(let i=st0;i<rec.commands.length;i++){const c=rec.commands[i];if(!c||c.kind!=='image'||c.owner?.kind!=='hero'||!Array.isArray(c.points)||c.points.length<4)continue;const sp=String(c.sourcePath||c.image?.src||'');if(/barrier|aura|glow|ring|fx\//i.test(sp))continue;const hh=Math.abs(c.points[3][1]-c.points[0][1]);if(hh>bh){bh=hh;best=c;}}
   if(best){const side=sideOf(best.sourcePath||best.image?.src,best.points[1][0]<best.points[0][0]);a.face??={side:null,at:-9};
    if(sideHold(a.face,side,t)&&fin(q.x)){for(let i=st0;i<rec.commands.length;i++){const c=rec.commands[i];if(c&&c.kind==='image'&&c.owner?.kind==='hero'&&Array.isArray(c.points))c.points=c.points.map(pt=>[2*q.x-pt[0],pt[1]]);}stats.sideHeld=(stats.sideHeld||0)+1;}}}catch(e){fail(e);}}
  // 레벨 눈금(머리 위 작은 점, 영웅 색)
  ctx.save();try{const n=ss.lv,w=3*ui,g=1.5*ui,tw=n*w+(n-1)*g;ctx.globalAlpha=.9;for(let k=0;k<n;k++){ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(q.x-tw/2+k*(w+g)-.5,q.y-h*1.06-.5,w+1,w+1);ctx.fillStyle=col;ctx.fillRect(q.x-tw/2+k*(w+g),q.y-h*1.06,w,w);}}finally{ctx.restore();}
 }catch(e){fail(e);}}

// R1148: 형상 영웅(EGO·페르소나)의 몸 그림 바꾸기 중 일부는 drawHero 안이 아니라 렌더러 render 감싸기에서 '조종 영웅이 그 형상일 때' 프레임 전체에 돈다.
//  배치 몸은 그 순간 조종 영웅이 아니므로, 몸을 player 로 끼운 채(형상 판정이 참) 이 몸이 방금 쌓은 그리기 명령에만 같은 처리기를 같은 순서(바깥 감싸기 먼저)로 한 번 돌린다.
const FORM_FX=Object.freeze({ego:['__STORYWORLD_EGO_DOTS_R1139B__','__STORYWORLD_EGO_POLISH_R1139__','__STORYWORLD_EGO_INK_R1099__'],persona:['__STORYWORLD_PERSONA_HERO_R1113__']});
function formFx(id,rec,st0){if(!isForm(id)||!(st0>=0)||!rec||!Array.isArray(rec.commands)||rec.commands.length<=st0)return 0;let n=0;const part=rec.commands.slice(st0);
 for(const k of FORM_FX[id]){const f=G(()=>window[k].process,null);if(typeof f!=='function')continue;try{n+=+f(part)||0;}catch(e){fail(e);}}
 rec.commands.splice(st0,rec.commands.length-st0,...part);stats.formFx=(stats.formFx||0)+1;return n;}
// ── 행동(창·검사 공용) ──
function give(n,owner){if(!here()||guest())return false;ensure();const w=owner?walOf(owner):st;if(!w)return false;w.crystals=Math.max(0,w.crystals+(+n||0));if(!owner&&multi())for(const o of wal.values())o.crystals=Math.max(0,o.crystals+(+n||0));/* R1430: 주인을 안 정한 보상(둥지·사냥터·일기토)은 처치 보상처럼 방 사람 모두 같은 양 */return true;}
// R1149b 방장: 한 사람(owner)의 배치 명령을 규칙대로 돌린다. 결과는 mpRes 에 적어 그 손님 화면에 알린다.
function mpApply(owner,op,arg,pos){if(!here()||guest())return {ok:false,why:'off'};ensure();const w=walOf(owner),e=env();if(!w||!e)return {ok:false,why:'off'};
 const i=mpOwn(st,owner),tmp={crystals:w.crystals,owned:w.owned,main:w.main,slots:st.slots},none={ok:false,why:'none'};let r;
 if(op==='buy'){r=doBuy(w,arg);if(r.ok){stats.buys++;load(arg);if(pos){const pl=mpPlace(st,w,owner,arg,pos,e,cap(),mains());if(pl.ok){stats.places++;syncProps();}r={...r,placed:pl.ok,placeWhy:pl.ok?undefined:pl.why};}}}
 else if(op==='place'){r=mpPlace(st,w,owner,arg,pos,e,cap(),mains());if(r.ok){stats.places++;load(arg);syncProps();}}
 else if(op==='move'){r=i<0?none:doMove(st,i,pos,e);if(r.ok){stats.moves++;const a=allies[i],x=stage();if(a&&x){const an=anchorOf(st.slots[i],x.centre,x.arena);a.x=an.x;a.y=an.y;a.ringAt=now();if(a.body){a.body.x=a.x;a.body.y=a.y;}if(a.prop){a.prop.x=a.x;a.prop.y=a.y;}}}}
 else if(op==='up'){r=i<0?none:doUpgrade(tmp,i,arg);if(r.ok){w.crystals=tmp.crystals;stats.upgrades++;if(allies[i])allies[i].ringAt=now();}}
 else if(op==='remove'){r=i<0?none:doRemove(tmp,i);if(r.ok){w.crystals=tmp.crystals;retire(allies[i]);allies.splice(i,1);syncProps();stats.removes=(stats.removes||0)+1;}}
 else if(op==='replace'){r=i<0?none:(mains().includes(arg)&&w.main!==arg)?{ok:false,why:'ally'}:doReplace(tmp,i,arg);if(r.ok){retire(allies[i]);allies[i]=newAlly();load(arg);syncProps();stats.replaces=(stats.replaces||0)+1;}}
 else r={ok:false,why:'unknown'};
 mpRes[owner]=[(((mpRes[owner]||[0])[0]|0)+1)%1000,r.ok?'':String(r.why||'x')];return r;}
// 방장이 받은 손님 명령 글
function mpCommand(owner,text){const d=mpDecode(text),x=stage();if(!d||!owner||!multi()||guest()||owner===me())return false;stats.mpCommands=(stats.mpCommands||0)+1;
 mpApply(String(owner),d.op,d.arg,d.ox!==undefined&&x?{x:x.centre.x+d.ox,y:x.centre.y+d.oy}:null);return true;}
// 멀티에서 내 행동: 방장은 바로, 손님은 방장에게 명령 글(sendDeploy)
function mpDo(op,arg,pos){if(!here())return {ok:false,why:'off'};if(!guest())return mpApply(me(),op,arg,pos);
 const x=stage(),t=mpEncode(op,arg,pos,x&&x.centre);if(!t)return {ok:false,why:op==='place'||op==='move'?'far':'off'};return G(()=>MPX().sendDeploy(t)===true,false)?{ok:true,sent:true}:{ok:false,why:'net'};}
// 방장 → 손님: 지갑·명령 결과·자리·자세
function mpPublic(){if(!multi()||guest()||!here())return null;ensure();const id=me(),w={},pack=v=>({c:Math.floor(+v.crystals||0),o:Object.keys(v.owned||{}).filter(k=>v.owned[k]).slice(0,12)}),r2=v=>Math.round((+v||0)*100)/100;
 if(id)w[id]=pack(st);for(const [k,v] of wal)w[k]=pack(v);
 return {w,r:{...mpRes},s:st.slots.map((s,i)=>{const a=allies[i]||{},b=a.body||{};return {h:s.hero,o:s.owner||'',ox:r2(s.ox),oy:r2(s.oy),lv:s.lv|0,rl:s.rangeLv|0,ml:s.radiusLv|0,x:fin(a.x)?r2(a.x):null,y:fin(a.y)?r2(a.y):null,d:b.direction||'front',a:r2(b.attackAnim),k:r2(b.skillAnim),m:a.moving?1:0,c:b.combo|0};})};}
// 손님: 받은 배치 상태를 그대로 쓴다. 지갑·자리가 바뀌었거나 내 명령 결과가 오면 열린 창을 다시 그린다.
function mpSync(def){if(!multi()||!guest()||!def||typeof def!=='object')return false;ensure();const id=me(),w=def.w&&def.w[id],rows=(Array.isArray(def.s)?def.s:[]).filter(v=>v&&typeof v.h==='string'&&info(v.h)).slice(0,MAX.slots);
 const main=idOf(P())||st.main,owned={};if(main)owned[main]=true;if(w&&Array.isArray(w.o))for(const k of w.o)if(typeof k==='string'&&MP_ID.test(k))owned[k]=true;
 st.main=main;st.crystals=w?Math.max(0,+w.c||0):0;st.owned=owned;
 st.slots=rows.map(v=>({hero:v.h,owner:String(v.o||''),ox:+v.ox||0,oy:+v.oy||0,lv:clamp(v.lv|0,1,MAX.level),rangeLv:clamp(v.rl|0,0,MAX.range),radiusLv:clamp(v.ml|0,0,MAX.radius)}));
 gpose=rows.map(v=>({x:v.x==null?NaN:+v.x,y:v.y==null?NaN:+v.y,d:v.d,a:v.a,k:v.k,m:v.m,c:v.c,fresh:true}));stats.mpSyncs=(stats.mpSyncs||0)+1;
 const res=def.r&&def.r[id],key=JSON.stringify([st.crystals,Object.keys(owned),st.slots]);let msg=null;
 if(Array.isArray(res)&&res[0]!==gresN){if(gresN!==null)msg=res[1]?(WHY[res[1]]||'지금은 할 수 없습니다.'):'반영했습니다.';gresN=res[0];}else if(!Array.isArray(res)&&gresN===null)gresN=-1;
 if((key!==gkey||msg!==null)&&mine&&G(()=>modal,false)){gkey=key;try{render(msg||'');}catch(e){fail(e);}}gkey=key;return true;}
const placementPoint=pos=>pos||G(()=>window.__STORYWORLD_SURVIVAL_COMMAND_R1124__?.placementPoint?.(),null)||P();
function placeHere(id,pos){if(shut(id))return {ok:false,why:'unknown'};if(!here())return {ok:false,why:'off'};ensure();if(multi()){const q=placementPoint(pos);return q?mpDo('place',id,{x:q.x,y:q.y}):{ok:false,why:'off'};}const p=placementPoint(pos),e=env();if(!p||!e)return {ok:false,why:'off'};const r=doPlace(st,id,{x:p.x,y:p.y},e);if(r.ok){stats.places++;load(id);syncProps();}return r;}
function buy(id){if(!here())return {ok:false,why:'off'};ensure();if(multi()){const q=placementPoint();return mpDo('buy',id,q?{x:q.x,y:q.y}:null);}const lock=towerLock(id);if(lock)return {ok:false,why:'locked',need:lock.need};const r=doBuy(st,id);if(!r.ok)return r;stats.buys++;const pl=placeHere(id);if(!pl.ok)load(id);return {...r,placed:pl.ok,placeWhy:pl.ok?undefined:pl.why};}
const T1477=()=>window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__;const R1482=()=>window.__STORYWORLD_SURVIVAL_RELIC_R1482__;/* R1482 성유물 칸(혼자 하기 무한생존) */
function towerLock(id){return multi()?null:G(()=>T1477()?.heroLock(id,st.main),null);}
function stageRandom1477(st,ids,p,e,policy,rng=Math.random){
 const eligible=policy.randomPool(ids,st.main);
 /* R1512: 4자리가 다 찼을 때만 배치 영웅 중에서 고른다. 자리가 남았는데 선 곳만 막힌 경우까지 배치 영웅만 고르면
    제자리 연타로 45 결정 = 확정 +1 레벨이 되어 한 영웅만 싸게 몰아 키운다 → 확률은 그대로, 새 영웅이 나오면 아래 doPlace 가 선 곳 오류(차감 없음). */
 const full=st.slots.length>=MAX.slots;
 const pool=full?eligible.filter(id=>st.slots.some(s=>s.hero===id)):eligible;
 if(!pool.length&&eligible.length&&full)return {ok:false,why:'full'};
 if(!pool.length)return {ok:false,why:'empty'};
 const {COST}=policy.pure;
 if(!(st.crystals>=COST))return {ok:false,why:'poor',need:COST};
 const id=pool[Math.floor(rng()*pool.length)],slot=st.slots.findIndex(s=>s.hero===id);
 if(!id||id===st.main)return {ok:false,why:'empty'};
 const out={...st,owned:{...st.owned},slots:st.slots.map(s=>({...s})),crystals:st.crystals-COST};
 if(slot>=0){const a=out.slots[slot];
  if(a.lv>=MAX.level)a.asc=ascCount(a)+1;
  else{a.drawDeduction=(a.drawDeduction||0)+cost('level',a.lv);a.lv++;}
  return {ok:true,id,slot,out,kind:'upgrade',paid:COST,level:a.lv,asc:ascCount(a)};}
 out.owned[id]=true;
 const trial=doPlace(out,id,p,e);
 return trial.ok?{ok:true,id,slot:trial.slot,out,kind:'place',paid:COST}:trial;
}
let summonBusy1477=false;
async function towerRandomSummon(){
 const policy=T1477();if(summonBusy1477||!policy||multi()||!canOpen())return {ok:false,why:'off'};
 summonBusy1477=true;
 try{
  ensure();const p=placementPoint(),at=p&&{x:p.x,y:p.y},ctx=G(()=>room,null);
  const r=stageRandom1477(st,order(),at,env(),policy);if(!r.ok)return r;
  const old=st,raw=JSON.stringify(old),mounted=mine,requestHero=idOf(P());
  if(r.kind==='place'){
   await ensureImages(heroPaths(baseOf(r.id)));
   if(st!==old||raw!==JSON.stringify(st)||G(()=>room,null)!==ctx||!canOpen()||multi()||idOf(P())!==requestHero||
      mounted&&(!mine||!G(()=>modal,false))||!policy.randomPool(order(),st.main).includes(r.id)||!spot(st,at,env(),-1).ok)return {ok:false,why:'off'};
  }
  const props=ctx?.props,oldAllies=allies.slice(),oldRoom=lastRoom;
  st=r.out;
  try{if(r.kind==='place'){syncProps();stats.places++;}
   else if(r.kind==='upgrade'&&allies[r.slot])allies[r.slot].ringAt=now();
  }catch(e){st=old;allies=oldAllies;lastRoom=oldRoom;if(ctx&&props)ctx.props=props;throw e;}
  const {out,...result}=r;return result;
 }catch(e){fail(e);return {ok:false,why:'off'};}finally{summonBusy1477=false;}
}
function moveHere(i,pos){if(!here())return {ok:false,why:'off'};ensure();if(multi()){const q=placementPoint(pos);return q?mpDo('move','',{x:q.x,y:q.y}):{ok:false,why:'off'};}const p=placementPoint(pos),e=env();if(!p||!e)return {ok:false,why:'off'};const r=doMove(st,i,{x:p.x,y:p.y},e);
 if(r.ok){stats.moves++;const a=allies[i],x=stage();if(a&&x){const an=anchorOf(st.slots[i],x.centre,x.arena);a.x=an.x;a.y=an.y;a.ringAt=now();if(a.body){a.body.x=a.x;a.body.y=a.y;}if(a.prop){a.prop.x=a.x;a.prop.y=a.y;}}}return r;}
function upgrade(i,kind){if(!here())return {ok:false,why:'off'};ensure();if(multi())return mpDo('up',kind,null);const r=doUpgrade(st,i,kind,true);if(r.ok){stats.upgrades++;if(allies[i])allies[i].ringAt=now();}return r;}
function retire(a){if(a?.body){a.body.r720Retired=true;a.body.hp=0;a.body.disabled=true;}if(a)a.body=null;}
function remove(i){if(!here())return {ok:false,why:'off'};ensure();if(multi())return mpDo('remove','',null);const r=doRemove(st,i);if(!r.ok)return r;
 retire(allies[i]);allies.splice(i,1);syncProps();stats.removes=(stats.removes||0)+1;return r;}
function replace(i,id){if(!here())return {ok:false,why:'off'};ensure();if(multi())return mpDo('replace',id,null);const r=doReplace(st,i,id);if(!r.ok)return r;
 retire(allies[i]);allies[i]=newAlly();
 load(id);syncProps();stats.replaces=(stats.replaces||0)+1;return r;}
// R1148: 조종 영웅을 배치 id 로(형상이면 원래 영웅 + 그 표식만 켬, 아니면 형상 표식을 모두 끔)
function setHero(p,id){p.hero=baseOf(id);for(const k in FORMS)p[FORMS[k].field]=false;if(isForm(id)){p[FORMS[id].field]=true;try{formApi(id)?.setForm?.(true);}catch(e){fail(e);}}}
// 교대: 엔진 영웅 변경(showHeroes '이 영웅으로 변경')과 같은 일을 한다 — 그림 읽기 → 영웅 교체 → 아이콘. 저장은 하지 않는다.
async function swapTo(i){if(!here())return {ok:false,why:'off'};if(multi())return {ok:false,why:'multi'};/* R1149b: 함께 하기에서는 조종 영웅을 바꾸지 않는다 */ensure();const s=st.slots[i],p=P();if(!s||!p||!(p.hp>0))return {ok:false,why:'none'};const id=s.hero,prev=p.hero;
 try{await ensureImages(heroPaths(baseOf(id)));}catch(e){fail(e);return {ok:false,why:'load'};}
 if(!here()||st.slots[i]!==s||s.hero!==id||P()!==p)return {ok:false,why:'changed'};
 setHero(p,id);p.combo=0;p.ego=0;p.samong=0;p.shield=0;p.direction='front';const r=onHeroChange(st,id);if(r.swapped){stats.swaps++;load(prev);if(allies[i]){allies[i].cd=.5;allies[i].anim=0;allies[i].body=null;allies[i].ringAt=now();}}
 try{refreshIcons?.();}catch(_){}return {ok:true,slot:i,hero:id,prev};}

// 검사 훅: 자리를 조금 옮겨 배치 영웅이 걸어가게 한다 / 배치 영웅에게 기본 공격·고유기를 바로 쓰게 한다(적이 없어도 조종 영웅의 빈 공격과 같은 길)
let frozen=false;/* 검사: 배치 영웅이 스스로 공격하지 않게(걷기·자세 측정용) */
function qaNudge(i,dx,dy){const s=st.slots[i];if(!here()||!s)return false;s.ox+=+dx||0;s.oy+=+dy||0;return true;}
function qaCast(i,kind){const a=allies[i],s=st.slots[i];if(!here()||!a||!a.body||!s)return false;const b=a.body;return as(a,()=>{if(kind==='q'){b.specialCD=0;special();return b.skillAnim>0;}if(kind==='w'||kind==='e'||kind==='r'){try{b.storyWER??={ready:{},buffs:{}};b.storyWER.ready[b.hero+':'+kind]=0;}catch(_){}if(G(()=>window.__STORYWORLD_WER__.cast(kind,true),false)===true)return true;const M=window.__STORYWORLD_MICHAELA_R247__;return (kind!=='r'&&b.hero==='michaela'&&G(()=>M.on(),false))?G(()=>M.fire(kind,true),false)===true:false;}b.attackCD=0;basicAttack(true);return b.attackAnim>0;})===true;}
// 검사 훅: Q·W·E·R 을 배운 상태로(끄면 원래 단계로). 저장은 하지 않는 생존 모드 안에서만.
let qaKeep=null;function qaSkills(v){if(!here())return false;const p=realP&&!cur.length?P():P(),A=window.__STORYWORLD_PROGRESSION_R62__;if(!p||p.r720Ally||!A?.state)return false;const rk=A.state(p).ranks;if(!rk)return false;
 const ids=['Q','W','E','R'].map(k=>'skill'+k+'R663');if(v){if(!qaKeep){qaKeep={};for(const k of ids){qaKeep[k]=rk[k];rk[k]=Math.max(1,+rk[k]||0);}}}else if(qaKeep){for(const k of ids){if(qaKeep[k]===undefined)delete rk[k];else rk[k]=qaKeep[k];}qaKeep=null;}return true;}

// ── 창 ──
const WHY={far:'정화 코어 사거리 밖입니다. 바닥 고리 안쪽을 고르세요.',core:'정화 코어 바로 곁에는 놓을 수 없습니다.',crowded:'다른 배치 영웅과 너무 가깝습니다.',full:'자리가 가득 찼습니다(최대 '+MAX.slots+').',poor:'정화 결정이 모자랍니다.',max:'이미 최대 단계입니다.',placed:'이미 배치된 영웅입니다.',main:'지금 조종 중인 영웅입니다.',unowned:'아직 영입하지 않은 영웅입니다.',none:'이 배치 자리는 이미 해제되었습니다.',unknown:'변경할 영웅을 선택하세요.',ally:'동료가 조종 중인 영웅입니다.',net:'방장에게 보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.',multi:'함께 하기에서는 조종 영웅을 바꿀 수 없습니다.'};
const CSS='#r720Panel .r720Top{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:6px 0 10px;font-size:13px}#r720Panel .r720Cry{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:14px;border:1px solid rgba(143,212,200,.5);background:rgba(18,34,34,.8);color:#bff3ea;font-weight:700;font-size:15px}'+
 '#r720Panel .r720Cry i{display:inline-block;width:9px;height:9px;transform:rotate(45deg);background:linear-gradient(135deg,#d8fff7,#4fb8aa);box-shadow:0 0 6px #7fe6d6}#r720Panel .r720Badge{padding:3px 9px;border-radius:12px;border:1px solid rgba(201,184,140,.4);background:rgba(32,26,30,.85);color:#f1e6d2;font-size:12px;font-weight:700}#r720Panel .r720Spot{color:#c9b88c}#r720Panel .r720Spot.bad{color:#f0a48c}#r720Panel .r720St{color:#b9ad97;font-size:11px;margin:2px 0 5px}'+
 '#r720Panel h3{margin:14px 0 6px;font-size:13px;letter-spacing:.1em;color:#c9b88c}#r720Panel .r720Slots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}@media (max-width:720px){#r720Panel .r720Slots{grid-template-columns:1fr}}'+
 '#r720Panel .r720Slot{--c:#c9b88c;display:grid;grid-template-columns:56px minmax(0,1fr);gap:10px;padding:9px 10px;border-radius:8px;border:1px solid color-mix(in srgb,var(--c) 45%,#3a3229);background:linear-gradient(180deg,rgba(32,26,30,.92),rgba(16,13,16,.95));text-align:left}'+
 '#r720Panel .r720Slot.empty{display:flex;align-items:center;justify-content:center;min-height:40px;grid-column:1/-1;border-style:dashed;border-color:rgba(201,184,140,.28);color:#9c917c;font-size:12px}'+
 '#r720Panel .pf{display:block;position:relative;overflow:hidden;border:1px solid color-mix(in srgb,var(--c) 55%,#3a3229);background:#07090c;border-radius:4px;box-shadow:inset 0 0 14px #000}#r720Panel .pf.s{width:56px;height:72px}#r720Panel .pf.h{width:64px;height:80px}#r720Panel .pf img{width:100%;height:100%;object-fit:cover;object-position:50% 14%;display:block}#r720Panel .pf img.sp{object-fit:contain;object-position:50% 50%}#r720Panel .r720Slot b{font-size:14px;color:#f1e6d2}#r720Panel .r720Slot b em{font-style:normal;font-size:12px;color:var(--c);margin-left:6px}#r720Panel .r720Slot p{margin:2px 0 6px;font-size:11.5px;line-height:1.45;color:#d8ccb8}'+
 '#r720Panel .r720Btns{display:flex;flex-wrap:wrap;gap:5px}#r720Panel .r720Btns button,#r720Panel .r720Hero button{min-height:30px;padding:4px 9px;font-size:12px;border-radius:6px;border:1px solid rgba(201,184,140,.45);background:#141a20;color:#efe6d6;cursor:pointer}'+
 '#r720Panel .r720Btns button:hover:not(:disabled),#r720Panel .r720Hero button:hover:not(:disabled),#r720Panel .r720Btns button:focus-visible,#r720Panel .r720Hero button:focus-visible{border-color:#c9b88c;outline:none;box-shadow:0 0 0 2px rgba(201,184,140,.3)}'+
 '#r720Panel button:disabled{opacity:.45;cursor:default}#r720Panel .r720Btns button.sw{border-color:rgba(143,212,200,.55);color:#bff3ea}'+
 '#r720Panel .r720Heroes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}@media (max-width:720px){#r720Panel .r720Heroes{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
 '#r720Panel .r720Hero{--c:#c9b88c;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 6px 9px;border-radius:8px;border:1px solid rgba(201,184,140,.3);background:linear-gradient(180deg,rgba(32,26,30,.92),rgba(16,13,16,.95));text-align:center}'+
 '#r720Panel .r720Hero.main,#r720Panel .r720Hero.placed{border-color:color-mix(in srgb,var(--c) 60%,#3a3229)}#r720Panel .r720Hero b{font-size:13px;color:#f1e6d2}#r720Panel .r720Hero span{font-size:11px;color:#b9ad97;min-height:15px}#r720Panel .r720Hero .st{color:var(--c)}'+
 '#r720Panel .r720Replace{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;padding-top:8px;border-top:1px solid rgba(201,184,140,.2)}#r720Panel .r720Replace select{flex:1;min-width:120px;max-width:100%;min-height:34px;border:1px solid rgba(201,184,140,.45);border-radius:6px;background:#141a20;color:#efe6d6;padding:4px 6px;font:12px \'Malgun Gothic\',sans-serif}#r720Panel .r720Replace select:focus-visible{outline:2px solid #c9b88c;outline-offset:1px}'+
 '@media (pointer:coarse){#r720Panel .r720Btns button,#r720Panel .r720Hero button,#r720Panel .r720Replace select{min-height:44px;padding:6px 12px}}body:has(#modal:not(.hidden) #r720Panel) #r600Hud{visibility:hidden}#r720Msg{min-height:18px;margin-top:8px;font-size:12px;color:#f0c48c}#r720NavBtn{border-color:#5fb8aa}';
function css(){try{if(!document.getElementById('r720Style')){const s=document.createElement('style');s.id='r720Style';s.textContent=CSS;document.head.appendChild(s);}}catch(e){fail(e);}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const face=id=>G(()=>urlFor(heroArt[baseOf(id)].idle.front),''),art=id=>(isForm(id)?G(()=>urlFor(formApi(id).profile?.portrait||formApi(id).data.profile.portrait),''):G(()=>urlFor(window.__STORYWORLD_HEROES_R108__.portraitPath(id)),''))||face(id);
const pic=(id,cls)=>'<span class="pf '+cls+'"><img alt="" src="'+esc(art(id))+'" onerror="this.onerror=null;this.className=\'sp\';this.src=\''+esc(face(id))+'\'"></span>';
const f1=v=>(Math.round(v*10)/10).toFixed(1);
function render(msg){const p=placementPoint(),e=env(),ids=order();const sp=p&&e?spot(st,{x:p.x,y:p.y},e,-1):{ok:false,why:'far'};
 const MU=multi(),my=MU?me():'',capN=MU?cap():MAX.slots,others=MU?mains():[],own=MU?st.slots.filter(s=>s.owner===my).length:st.slots.length;/* R1149b: 함께 하기에서는 내 자리만 보이고 한도는 각자 1 */
 const free=own<capN&&st.slots.length<MAX.slots,slotOf=id=>st.slots.findIndex(s=>s.hero===id);
 const availFor=i=>ids.filter(id=>st.owned[id]&&st.main!==id&&slotOf(id)<0&&!others.includes(id)),pointName=G(()=>window.__STORYWORLD_SURVIVAL_COMMAND_R1124__?.placementPoint?.(),null)?'선택한 곳':'지금 선 곳';
 const slotCard=(s,i)=>{const ss=slotStats(s),h=info(s.hero)||{},available=availFor(i),mv=p&&e?spot(st,{x:p.x,y:p.y},e,i):{ok:false},up=(k,lv,label)=>{const c=!MU&&k==='level'&&lv>=MAX.level?ascCost(s):cost(k,lv),mx=!fin(c);return '<button type="button" data-r720up="'+i+':'+k+'"'+(mx||st.crystals<c?' disabled':'')+'>'+label+(mx?' 최대':' ↑ '+c)+'</button>';};
  return '<div class="r720Slot" style="--c:'+esc(h.color||'#c9b88c')+'">'+pic(s.hero,'s')+'<div><b>'+esc(h.name||s.hero)+'<em>자리 '+(i+1)+' · 레벨 '+ss.lv+(ascCount(s)?' · 초월 +'+ascCount(s):'')+'</em></b><p class="r720St">사거리 '+f1(ss.range)+'칸 · 자동 원거리</p><div class="r720Btns">'+
   up('level',s.lv,!MU&&s.lv>=MAX.level?'초월':'레벨')+up('range',s.rangeLv,'사거리')+'<button type="button" data-r720move="'+i+'"'+(mv.ok?'':' disabled')+'>'+pointName+'으로 옮기기</button>'+(MU?'':'<button type="button" class="sw" data-r720swap="'+i+'">직접 조종 영웅으로 교대</button>')+'</div>'+
   '<div class="r720Btns r720Replace"><select data-r720replacement="'+i+'" aria-label="자리 '+(i+1)+'의 새 배치 영웅"'+(available.length?'':' disabled')+'>'+(available.length?available.map(id=>'<option value="'+esc(id)+'">'+esc(hname(id))+'</option>').join(''):'<option value="">대기 중인 보유 영웅 없음</option>')+'</select><button type="button" data-r720replace="'+i+'"'+(available.length?'':' disabled')+'>배치 영웅 변경</button><button type="button" data-r720remove="'+i+'">배치 해제'+(upgradeRefund(s)?' · 강화 '+upgradeRefund(s)+' 반환':'')+'</button></div></div></div>';};
 const heroCard=id=>{const h=info(id)||{},pr=price(id),si=slotOf(id),isMain=st.main===id,own=!!st.owned[id],lock=towerLock(id);let state,btn='';
  if(isMain)state='<span class="st">조종 중</span>';else if(MU&&others.includes(id))state='<span class="st">동료가 조종 중</span>';else if(MU&&si>=0)state='<span class="st">'+(st.slots[si].owner===my?'내가 배치함':'동료가 배치함')+'</span>';else if(si>=0)state='<span class="st">자리 '+(si+1)+' 배치됨</span>';
  else if(own){state='<span>보유 · 대기 중</span>';btn='<button type="button" data-r720place="'+esc(id)+'"'+(free&&sp.ok?'':' disabled')+'>'+pointName+'에 배치</button>';}
  else if(lock){state='<span>보스 '+lock.need+'회 처치 필요</span>';btn='<button type="button" disabled>잠김</button>';}
  else{state='<span>자리 고정 · 사거리 '+f1(slotStats({hero:id,lv:1,rangeLv:0,radiusLv:0}).range)+'칸</span>';btn='<button type="button" data-r720buy="'+esc(id)+'"'+(st.crystals>=pr?'':' disabled')+'>영입 '+pr+'</button>';}
  return '<div class="r720Hero'+(isMain?' main':si>=0?' placed':'')+'" style="--c:'+esc(h.color||'#c9b88c')+'">'+pic(id,'h')+'<b>'+esc(h.name||id)+'</b>'+state+btn+'</div>';};
 const left=Math.max(0,Math.min(capN-own,MAX.slots-st.slots.length)),empties=left>0?['<div class="r720Slot empty">빈 자리 '+left+'개 — 영웅을 영입하면 '+pointName+'에 놓입니다</div>']:[];
 const soft=!free||sp.ok||sp.why==='crowded',spotText=!free?(MU?'함께 하기에서는 각자 영웅 1명만 배치합니다 · 변경·해제는 가능합니다':'자리가 가득 찼습니다 · 배치 변경·해제·교대는 가능합니다'):sp.ok?pointName+'에 배치할 수 있습니다':sp.why==='crowded'?pointName+'에는 이미 배치 영웅이 있습니다':(WHY[sp.why]||pointName+'에는 배치할 수 없습니다');
 const tower=MU?null:G(()=>T1477()?.summary(),null);
 const towerHtml=tower?'<p class="small">3D 무한의 탑 · 보스 '+tower.kills+'회 · 다음 '+tower.next+'층: 생존 Lv.'+tower.level+' <button type="button" id="r1477Random"'+(st.crystals<tower.cost?' disabled':'')+'>랜덤 소환 '+tower.cost+'</button> · 중복은 자동 강화(레벨 10부터 초월). 배치할 자리가 없으면 배치 영웅만 나옵니다.</p>':'';
 const relicHtml=MU?'':G(()=>R1482()?.panelHtml?.(st.crystals),'')||'';
 css();mine=false;
 openPanel('<div id="r720Panel"><div class="eyebrow">무한 생존 · 영웅 배치</div><h2>영웅 배치</h2><p class="small">정화 결정으로 영웅을 영입해 정화 코어 곁에 세웁니다. 배치 영웅은 자기 자리의 이동 반경 안에서 사거리에 든 적을 스스로 공격합니다. '+(MU?'함께 하기에서는 각자 영웅 1명만 배치하고, 정화 결정은 각자 따로 모입니다.':'창이 열린 동안 전투는 멈춥니다.')+'</p>'+
  '<div class="r720Top"><span class="r720Cry"><i></i>정화 결정 '+Math.floor(st.crystals)+'</span><span class="r720Badge">배치 '+own+' / '+capN+'</span><span class="r720Spot'+(soft?'':' bad')+'">' +esc(spotText)+'</span></div>'+towerHtml+
  '<h3>'+(MU?'내 배치 자리 ':'배치 자리 ')+own+' / '+capN+'</h3><p class="small">배치 영웅 변경은 자리와 강화를 유지합니다. 배치 해제는 영웅 보유를 유지하고 직접 들인 강화 결정만 전액 돌려줍니다. 랜덤 소환 비용은 돌려주지 않습니다.</p><div class="r720Slots">'+st.slots.map((s,i)=>!MU||s.owner===my?slotCard(s,i):'').join('')+empties.join('')+'</div>'+
  relicHtml+String(G(()=>window.__STORYWORLD_SURVIVAL_GUIDE_R1498__.html(),'')||'')+
  '<h3>영웅 — 뒤의 영웅일수록 값이 비싸고 기본 위력이 높습니다</h3><div class="r720Heroes">'+ids.map(heroCard).join('')+'</div>'+
  '<div id="r720Msg">'+esc(msg||'')+'</div><div class="actions"><button id="r720Close" class="primary">닫기 (I)</button></div></div>');
 mine=true;
 try{const q=s=>document.querySelectorAll(s),say=r=>r.ok?(r.sent?'방장에게 요청했습니다. 곧 반영됩니다.':''):r.why==='full'&&MU?'함께 하기에서는 각자 영웅 1명만 배치할 수 있습니다.':(r.why==='locked'?'보스 '+r.need+'회 처치 후 영입할 수 있습니다.':WHY[r.why]||'지금은 할 수 없습니다.');
  const random=document.getElementById('r1477Random');if(random)random.onclick=async()=>{
   if(random.disabled)return;random.disabled=true;const r=await towerRandomSummon();if(!mine||!G(()=>modal,false))return;render(r.ok?hname(r.id)+(r.kind==='place'?' 배치 완료':r.kind==='upgrade'?(r.asc?' 초월 +'+r.asc:' 레벨 '+r.level):''):say(r));
  };
  if(relicHtml)G(()=>R1482()?.bind?.(render),null);
  for(const b of q('[data-r720buy]'))b.onclick=()=>{const id=b.getAttribute('data-r720buy'),r=buy(id);render(r.sent?say(r):r.ok?(r.placed?hname(id)+' 영입 · 지금 자리에 배치했습니다.':hname(id)+' 영입 · '+(WHY[r.placeWhy]||'')+' 자리를 잡은 뒤 배치하세요.'):say(r));};
  for(const b of q('[data-r720place]'))b.onclick=()=>{const id=b.getAttribute('data-r720place'),r=placeHere(id);render(r.ok&&!r.sent?hname(id)+' 배치.':say(r));};
  for(const b of q('[data-r720up]'))b.onclick=()=>{const[i,k]=b.getAttribute('data-r720up').split(':'),r=upgrade(+i,k);render(say(r));};
  for(const b of q('[data-r720move]'))b.onclick=()=>{const r=moveHere(+b.getAttribute('data-r720move'));render(r.ok&&!r.sent?'자리를 옮겼습니다.':say(r));};
  for(const b of q('[data-r720replace]'))b.onclick=()=>{const i=+b.getAttribute('data-r720replace'),id=document.querySelector('[data-r720replacement="'+i+'"]')?.value,r=replace(i,id);render(r.ok&&!r.sent?hname(r.prev)+' → '+hname(r.hero)+' · 자리와 강화를 유지했습니다.':say(r));};
  for(const b of q('[data-r720remove]'))b.onclick=()=>{const r=remove(+b.getAttribute('data-r720remove'));render(r.ok&&!r.sent?hname(r.hero)+' 배치 해제 · 보유 유지'+(r.refund?' · 강화 결정 '+r.refund+' 반환':'')+'.':say(r));};
  for(const b of q('[data-r720swap]'))b.onclick=async()=>{for(const x of q('#r720Panel button'))x.disabled=true;const r=await swapTo(+b.getAttribute('data-r720swap'));if(mine&&G(()=>modal,false)){if(r.ok)close();else render('지금은 교대할 수 없습니다.');}};
  const c=document.getElementById('r720Close');if(c)c.onclick=()=>close();}catch(e){fail(e);}}
function canOpen(){const p=P();return here()&&!!p&&p.hp>0&&!G(()=>loading,false)&&!G(()=>storyScene,null)&&G(()=>started,true)&&!G(()=>sv().over,false);}
function open(){if(!canOpen()||G(()=>modal,false))return false;ensure();stats.opens++;render('');return true;}
function close(){if(!mine)return false;mine=false;try{closePanel(true);}catch(e){fail(e);}return true;}
function toggle(){if(mine&&G(()=>modal,false))return close();return open();}

// ── 엔진 연결 ──
function install(){
 if(typeof tick==='function'){const base=tick;tick=function(...a){const t0=now(),r=base.apply(this,a);try{if(here()){sync();const adv=now()-t0;if(guest()){if(!G(()=>loading,false))guestStep(adv);}else if(adv>0&&!G(()=>modal,false)&&!G(()=>loading,false)&&(G(()=>player.hp>0,false)||(multi()&&G(()=>MPX().alive().length>0,false)))&&!G(()=>sv().over,false))step(adv);}else if(lastRoom){dropProps();lastRoom=null;}}catch(e){fail(e);}return r;};}
 if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){const first=!!e&&!e.deadRecorded,r=base.apply(this,[e,...a]);
   try{if(first&&e.deadRecorded&&here()){ensure();/* R600 이 마지막 결투 처치 한 번 동안 e.boss 를 내려 두므로 보스 여부는 그 지역 명단으로도 본다 */const big=!!e.boss||!!(e.r600Boss&&G(()=>room.survivalR600.roster.boss,null));const rw=reward({r600Boss:e.r600Boss,r600Elite:e.r600Elite,boss:big});st.crystals+=rw;for(const w of wal.values())w.crystals+=rw;stats.earned=(stats.earned||0)+rw;/* R1149b: 정화 결정은 방 사람 모두 같은 양을 각자 지갑에 */stats.rewards++;}}catch(err){fail(err);}return r;};}
 // 배치 영웅 몸으로 도는 동안: 지연 작업은 같은 몸으로 다시 끼워 돌리고, 피해·투사체에 자리 위력 배수를 곱한다
 if(typeof delay==='function'){const base=delay;delay=function(sec,fn,...r){const a=curAlly();if(a&&typeof fn==='function'){const b=a.body,f=fn;fn=function(...x){if(!validAlly(a)||a.body!==b)return;return as(a,()=>f.apply(this,x));};}return base.call(this,sec,fn,...r);};}
 if(typeof hitEnemy==='function'){const base=hitEnemy;hitEnemy=function(e,dmg,...r){const a=curAlly();if(a&&fin(dmg)){dmg*=mulOf(a);const v=base.call(this,e,dmg,...r);if(v)stats.hits++;return v;}return base.call(this,e,dmg,...r);};}
 if(typeof drawEffect==='function'){const base=drawEffect;drawEffect=function(e,...a){return paintOwned(e,()=>base.apply(this,[e,...a]));};}
 if(typeof drawProjectile==='function'){const base=drawProjectile;drawProjectile=function(s,...a){return paintOwned(s,()=>base.apply(this,[s,...a]));};}
 {const D=window.StoryPhase1?.DrawCommands?.prototype;if(D&&typeof D.scope==='function'){const base=D.scope;D.scope=function(owner,fn){if(owner&&owner.r101===true&&!owner.r720Hero&&(r101.wait.length||r101.by.size)){const h=r101Owner(owner);if(h)owner.r720Hero=h;}const file=fileHero(owner);if(file)owner={...owner,r720Hero:file};return owner&&owner.r720Hero?paintOwned(owner,()=>base.call(this,owner,fn)):base.call(this,owner,fn);};}}
 /* 배치 영웅의 탄은 몸 밖에서 맞는다 — 맞는 순간 이펙트를 쌓는 파일들보다 바깥에서 주인을 알려 준다(모든 파일이 올라온 뒤 감쌈) */
 window.addEventListener('load',()=>{try{if(typeof hitEnemy!=='function')return;const base=hitEnemy,w=function(e,dmg,s,...r){const run=()=>r101Watch(e,s,()=>ownedBy(s,()=>base.call(this,e,dmg,s,...r))),h=hitHero(s);return h?owning(h,run):run();};for(const k of Object.keys(base))try{w[k]=base[k];}catch(_){}hitEnemy=w;setTimeout(outer,0);}catch(err){fail(err);}},{once:true});
 if(typeof makeShot==='function'){const base=makeShot;makeShot=function(x,y,ang,spd,dmg,...r){const a=curAlly();if(a&&fin(dmg)){dmg*=mulOf(a);const v=base.call(this,x,y,ang,spd,dmg,...r);if(v)stats.hits++;/* 원거리는 쏜 것을 센다(맞는 순간은 몸 밖에서 일어난다) */return v;}return base.call(this,x,y,ang,spd,dmg,...r);};}
 // R720-4(사용자 2026-11-12 14:05Z "맵 바뀌면 배치한 영웅들 이미지 사라짐"): 엔진은 지역을 옮길 때 releaseImageMemory 로 조종 영웅 그림만 남기고 다 지운다
 //  (배치 영웅은 대기 정면 한 장만 남아 몸이 안 그려짐). 배치 영웅 몸이 실제로 읽은 그림 주소를 영웅별로 모아 두고, 지울 때 그 줄을 다시 넣는다(다시 받지 않음).
 if(typeof readyImage==='function'){const base=readyImage;readyImage=function(path,...r){const v=base.apply(this,[path,...r]);if(cur.length&&v&&typeof path==='string'){try{const h=G(()=>player.hero,null);if(h){const u=used.get(h)||(used.set(h,new Set()),used.get(h));if(u.size<600)u.add(path);}}catch(_){}}return v;};}
 if(typeof releaseImageMemory==='function'){const base=releaseImageMemory;releaseImageMemory=function(...a){let keep=null;try{if(here()&&st.slots.length&&typeof imageCache!=='undefined'){keep=new Map();const main=G(()=>player.hero,null);
    for(const s of st.slots){if(!s||baseOf(s.hero)===main)continue;const paths=[...(used.get(baseOf(s.hero))||[]),...G(()=>heroPaths(baseOf(s.hero)),[])];for(const q of paths){const k=G(()=>cleanPath(q),q),row=imageCache.get(k);if(row&&row.ready)keep.set(k,row);}}}}catch(e){fail(e);}
   const r=base.apply(this,a);if(keep&&keep.size){try{let n=0;for(const [k,row] of keep)if(!imageCache.has(k)){imageCache.set(k,row);n++;}stats.keptImages=(stats.keptImages||0)+n;}catch(e){fail(e);}}return r;};}
 if(typeof drawProp==='function'){const base=drawProp;drawProp=function(p,...a){if(p&&p.r720AllyProp){try{if(here())drawAlly(p);}catch(e){fail(e);}return;}return base.apply(this,[p,...a]);};}
 if(typeof openPanel==='function'){const base=openPanel;openPanel=function(...a){mine=false;return base.apply(this,a);};}
 if(typeof closePanel==='function'){const base=closePanel;closePanel=function(...a){mine=false;return base.apply(this,a);};}
 window.addEventListener('keydown',ev=>{try{if(!on||ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return;if(ev.code!=='KeyI'&&String(ev.key||'').toLowerCase()!=='i')return;
   const tg=ev.target;if(tg&&(['INPUT','TEXTAREA','SELECT'].includes(tg.tagName)||tg.isContentEditable||tg.closest?.('[contenteditable]')))return;
   if(!here())return;if(G(()=>modal,false)?!mine:!canOpen())return;ev.preventDefault();toggle();}catch(e){fail(e);}});
 // 위쪽 단추 줄 '배치' 단추(모바일·마우스) — 생존 안에서만 보이고, 정화 결정 수를 함께 보여 준다
 const nav=()=>{try{const n=document.querySelector('nav.topnav');if(!n)return;let b=document.getElementById('r720NavBtn');
   if(!b){css();b=document.createElement('button');b.id='r720NavBtn';b.type='button';b.title='영웅 배치 창 열기 (B)';b.onclick=()=>{try{if(mine&&G(()=>modal,false))close();else if(!open())toast?.('지금은 영웅 배치 창을 열 수 없습니다.',2);}catch(e){fail(e);}};n.insertBefore(b,n.firstChild);}
   const show=here();b.style.display=show?'':'none';if(show){const tx='배치 ◆'+Math.floor(st.crystals);if(b.textContent!==tx)b.textContent=tx;}}catch(e){fail(e);}};
 if(typeof setInterval==='function'){const iv=setInterval(nav,400);iv?.unref?.();}}
try{install();}catch(e){fail(e);}
// R1148: 배치 창 비밀 입력 777 — 창이 열린 동안 숫자 7(숫자열·텐키, code 로 읽음: R291 이 key 를 바꿈) 세 번을 1.5초 간격 안에, 모바일은 창 제목 7연타.
//  EGO·페르소나 모듈의 unlock('secret-777')(영웅창 R1057 777 과 같은 저장)을 부르고 창을 다시 그린다. 서사 진행 조건은 보지 않는다. 창이 닫혀 있으면(전투 중 7 = 스킬 키) 세지 않는다.
const S7={GAP:1500,n:0,at:NaN,taps:0,tapAt:NaN};const ms=()=>G(()=>Number(performance.now()),Date.now());
const panelOn=()=>mine&&!!G(()=>modal,false);
function within(at,t){return Number.isFinite(t)&&Number.isFinite(at)&&t>=at&&t-at<=S7.GAP;}
function secret(){let any=false;for(const k in FORMS){const a=formApi(k);try{if(a&&typeof a.unlock==='function'){a.unlock('secret-777');any=true;}}catch(e){fail(e);}}
 stats.secret777=(stats.secret777||0)+1;if(any&&panelOn())render('히든 영웅 EGO·페르소나 해금 — 영웅 목록 끝에서 영입·배치·교대할 수 있습니다.');return any;}
try{window.addEventListener('keydown',ev=>{try{if(!on||!ev)return;const k=String(ev.key||'');if(['Shift','Control','Alt','Meta','AltGraph','CapsLock','NumLock','OS','Fn'].includes(k))return;
  if(!panelOn()){S7.n=0;return;}const tg=ev.target;if(tg&&(['INPUT','TEXTAREA','SELECT'].includes(tg.tagName)||tg.isContentEditable))return;
  const c=String(ev.code||''),seven=!ev.shiftKey&&!ev.ctrlKey&&!ev.altKey&&!ev.metaKey&&(c?(c==='Digit7'||c==='Numpad7'):k==='7');
  if(!seven){S7.n=0;return;}ev.preventDefault?.();if(ev.repeat)return;const t=ms();if(!within(S7.at,t))S7.n=0;S7.n++;S7.at=t;
  if(S7.n>=3){S7.n=0;S7.at=NaN;secret();}}catch(e){fail(e);}},true);}catch(e){fail(e);}
try{window.addEventListener('click',ev=>{try{if(!on||!ev||!panelOn())return;if(!ev.target?.closest?.('#r720Panel h2')){S7.taps=0;return;}
  const t=ms();if(!within(S7.tapAt,t))S7.taps=0;S7.taps++;S7.tapAt=t;if(S7.taps>=7){S7.taps=0;S7.tapAt=NaN;secret();}}catch(e){fail(e);}},true);}catch(e){fail(e);}
const copy=()=>({crystals:st.crystals,main:st.main||G(()=>player.hero,null),owned:{...(st.main?st.owned:{[G(()=>player.hero,'')]:true})},slots:st.slots.map(s=>({...s}))});
window.__STORYWORLD_HERO_DEFENSE_R720__=Object.freeze({revision:REV,enabled:()=>on,open,close,toggle,buy,towerRandomSummon,placeHere,moveHere,upgrade,remove,replace,swapTo,qaGive:give,give,/* R1430: 본진 간이 계산용 — 배치 영웅 화력 합(영웅 공격력 1 기준 초당 배수) */dpsMul:()=>{let v=0;for(const x of st.slots){const ss=slotStats(x);if(ss&&ss.interval>0)v+=ss.dmgMul/ss.interval;}return v;},/* 그 영웅이 지금 이 판에 있는가(조종 영웅이거나 배치된 영웅) — 영웅별 덧씌우기가 '다른 몸을 그리는 차례'를 가릴 때 쓴다 */has:id=>{if(!here())return false;const m=cur.length?realP:P();return !!id&&((m&&(m.hero===id||idOf(m)===id))||st.slots.some(s=>s.hero===id||baseOf(s.hero)===id));},/* R720-4: 영웅 전용 덧씌우기의 '다음 틱에 이어지는 기술'(회오리 날리기·폭발 예약 등)을 그 영웅의 몸으로 돌린다. 그 영웅이 배치 영웅이면 그 몸을 player 로 끼워 fn 을, 아니면(조종 영웅이거나 없음) 그대로 fn 을 부른다.
   배치 영웅은 조종 영웅과 같은 영웅일 수 없으므로(교대 규칙) 영웅 전용 파일의 상태는 한 몸 것뿐이다. */asHero:(id,fn)=>{if(typeof fn!=='function')return undefined;if(!on||cur.length||!here())return fn();const m=P();if(!m||m.r720Ally||m.hero===id)return fn();const i=st.slots.findIndex(s=>s&&baseOf(s.hero)===id),a=i>=0?allies[i]:null;if(a&&a.body&&validAlly(a)&&a.body.hero===id)return as(a,fn);return fn();},/* R1148b: 이어지는 기술의 주인 몸 — 조종 영웅이거나 판에 있는 배치 몸이면 참 */alive:o=>!!o&&((!cur.length&&o===P()&&!o.r720Ally)||(o===realP&&cur.length>0)||allies.some(a=>a&&a.body===o&&validAlly(a))),
 /* R1788: 맞은 뒤 나눠 들어가는 몫(R972 도트·다단히트, R1032 재발동)은 나중에 조종 영웅 차례에 들어간다 → 처음 때린 배치 영웅 이름(없으면 조종 영웅 것)으로 fn 을 돌려 그 그림의 주인을 적는다. 피해·몸은 그대로다 */hitAs:(id,e,fn)=>{const run=()=>r101Watch(e,null,fn);return typeof id==='string'&&id&&window[ACTING]!==id?owning(id,run):run();},
 /* R1788: 배치 몸이면 그 영웅 이름(형상이면 형상 이름), 아니면 null — 제 목록에 쌓는 파일이 그릴 때 주인을 적는 데 쓴다 */heroOf:b=>b&&b.r720Ally===true?formOf(b):null,
 /* R1148b: owner 몸으로 fn 을 돌린다. 조종 영웅이면 그대로, 배치 몸이면 그 몸을 player 로 끼워서, 둘 다 아니면 부르지 않고 undefined */
 asOwner:(o,fn)=>{if(typeof fn!=='function'||!o)return undefined;if(o===player)return fn();const m=cur.length?realP:P();
  if(o===m&&m&&!m.r720Ally){const prev=player;player=m;try{return fn();}finally{player=prev;}}
  const a=allies.find(x=>x&&x.body===o);return a&&validAlly(a)?as(a,fn):undefined;},
 mpCommand,mpPublic,mpSync,mp:()=>({multi:multi(),guest:guest(),me:me(),cap:cap(),wallets:[...wal].map(([k,v])=>[k,Math.floor(v.crystals)]),res:{...mpRes}}),qaSkills,qaNudge,qaCast,qaFreeze:v=>{frozen=v===true;return frozen;},bodies:()=>allies.map(a=>a.body||null),
 state:()=>{if(here())ensure();return copy();},allies:()=>allies.map((a,i)=>({slot:i,x:a.x,y:a.y,cd:a.cd,dir:a.dir,anim:a.anim,moving:a.moving})),
 pure:Object.freeze({PRICES,MAX,ascCount,ascCost,ascPower,stageRandom1477,FORMS,baseOf,idOf,info,order,price,tier,cost,slotStats,reward,clearBonus,fresh,doBuy,doPlace,doMove,doUpgrade,upgradeRefund,doRemove,doReplace,mpOwn,mpPlace,mpPrune,mpEncode,mpDecode,onHeroChange,anchorOf,think,planted,reachPoint,sideFace,TOWER_RANGE,faceToward,sideOf,sideHold}),
 inspect:()=>({revision:REV,on,mine,stats:{...stats},lastError})});
})();
