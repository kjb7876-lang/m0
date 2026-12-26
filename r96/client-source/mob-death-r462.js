// R462 — 사망 모션 없는 몹의 죽음 연출(사용자 2026-11-09 "사망모션 없는 몹들은 다른걸로 대체해서 적용하지말고 불타면서 소멸하거나
//  피터지면서 소멸하고 시체나 사체남기도록").
//  · 일반 몹(보스·중간보스·페르소나 제외)은 자기 사망 모션 그림이 없다. 엔진 죽음 불꽃(spawnBurnDeath3)은 몸 그림으로 profile.frames.death 를 쓰는데,
//    이 그림이 다른 몹 그림일 때가 있다(R188·R375·R380 이 일부만 고침). → 몸은 '살아 있을 때 마지막으로 화면에 그려진 그 몹의 그림'만 쓴다.
//  · 몹 성격으로 두 갈래:
//    불(악마·망령·해골·기계·마법·가면·천사 등 살이 없는 것): 몸이 빨갛게 달아오르며 검게 타 들어가고 그 자리에 쓰러진 뒤
//      드라이브 core24 '화염벽' 시트(R411, 적 쪽 그림)가 몸 위로 타오른다 → 숯이 된 사체가 남는다(불씨 몇 초).
//    피(짐승·벌레·좀비·사람 등 살이 있는 것): 몸이 하얗게 번쩍·떨리다 쓰러지며 '시체 폭발' 시트(R411, 적 쪽)로 피와 뼛조각이 터진다
//      → 피 웅덩이(R190 CC0 피 시트 한 칸) 위에 핏빛 시체가 남는다.
//  · 쓰러짐은 그 몹 자기 그림으로만 만든다(다른 몹 그림을 빌리지 않음). R532 부터 눕히기 대신 찢김 조각(아래).
//  · 시체는 바닥 층(제단 그리기 바로 뒤, 몸·영웅보다 아래)에 그린다. 한 방 최대 24구(저사양 10), 45초(저사양 15초) 뒤 4초에 걸쳐 사라진다. 지역을 옮기면 비운다.
//  · 3D 그리기에서는 사체마다 바닥 자리를 주인으로 달아(줄 열쇠 'r462:corpse:…') R451 국지 조명이 바닥과 같은 빛을 곱한다(R462-2).
//  · 판정·보상·처치 수·저장·AI 는 그대로(그림만). 보스·중간보스는 원래 연출 그대로.
//  · 끄기: localStorage['storyworld.r462.mobDeath']='{"on":false}' 뒤 새로고침. 시체만 끄기 {"corpses":false}. 사체 굽기만 끄기(R690) {"bake":false}.
//  R532(사용자 2026-11-10 02:52Z "몹들이 죽을때 종이처럼 눕혀서 죽는게 별로야 … 죽을때 찢기거나 터져서 죽는 느낌으로 그리고 죽을때 나오는 실루엣이미지도 본체이미지랑 일관성있도록"):
//  · 몸 그림 한 장을 통째로 기울이고 납작하게 눌러 '눕히던' 것(종이처럼 보임)을 없앴다. 대신 그 몹 자기 그림을 들쭉날쭉한 조각(가로 3~4 × 세로 3, 저사양 2×3)으로
//    찢어(clip 다각형) 피는 터져 흩어지고(포물선 → 바닥에 떨어져 미끄러지다 멈춤), 불은 붉게 달아오르며 금(빛나는 균열)이 간 뒤 그 자리에 부서져 내려앉는다.
//    조각은 돌며 포물선으로 날아 바닥에 떨어진다(깊이 띠 안 서로 다른 자리). 불은 금이 벌어진 틈으로 달아오른 몸(같은 그림)이 비친다.
//  · 사체 = 같은 그림·같은 좌우·같은 키의 조각들이 멈춘 자리 그대로(죽는 장면 끝 모습과 이어짐). 색은 검은 실루엣이 아니라 본체 색에 가깝게(피 밝기 .82, 불 .58).
//  · 조각 모양·움직임은 몹 id 로 정해진다(같은 몹은 늘 같은 모양). 판정·보상·AI 는 그대로(그림만).
//  · 원래 '눕히기'는 설정 '몹 죽음 연출 → 쓰러져 눕기'(prefs.style='lay')로 남겨 둠(연령 등급 대비, 사용자 2026-11-10 07:26Z).
//  R660(사용자 2026-11-10 14:16Z "광장에서 … 렉이심함", 14:18Z "몹죽을때 생기는버그쪽이 렉의심됨") — 렉 고침, 모양은 그대로:
//  · sprite(…,{filter}) 는 엔진 색 보정 캐시(spriteTintCache3, 32칸)에서 '그림|필터' 마다 시트 전체 캔버스를 새로 만들고 Three.js 가 새 텍스처로 올린다.
//    죽는 동안 밝기 값이 매 프레임 바뀌어 광장에서 게임 1초에 55장(3,900만 화소)을 새로 만들었다(헤드리스 프레임 426ms ↔ 연출 끔 154ms).
//  · 3D 기록기(ctx.scope)에서는 필터를 ctx.filter 로 건다(기록기가 셰이더 행렬로 처리, 캔버스·업로드 없음). 2D 캔버스용으로 죽는 동안의
//    색 변화는 0.12초 단위로 끊어(몹 하나당 필터 열쇠 10개 안) 같은 열쇠를 다시 쓴다. 검사 qa/r660/death-lag-cpu-check.cjs.
//  R690(사용자 2026-11-11 00:59Z "몹들죽을때 이미지여러개 겹치고왔다갔다혼란스럽게하면서 렉", 01:00Z "무한생존모드에서도 체크") — 모양은 그대로:
//  · 겹침: 같은 죽음을 R91(다른 몹 '가족' 공용 잔해 그림·공용 파편 시트)·R165(연기)가 따로 또 그렸다 → owns(e) 를 내보내
//    R462 가 맡는 몹이면 그 둘은 건너뛴다(보스·R462 가 못 맡은 몹은 그대로).
//  · 렉: 사체 조각을 몸 그림 한 장에서 clip 으로 잘라(사체 하나 9~12번) 매 프레임 그려 3D 기록기가 삼각형을 다시 자르고 지오메트리를 새로 만들었다
//    (무한 생존 8마리씩 동시 처치: 헤드리스 프레임 중앙값 259ms ↔ 사체 끔 181ms). → 조각이 멈춘 사체 모습을 사체마다 캔버스 한 장에 한 번 굽고
//    (정적 그림 표시 __storyworldStaticSource — 매 프레임 복사·업로드 없음) 이후엔 clip 없는 그림 한 장으로 그린다. 검사 qa/r690/r690-cpu-check.cjs.
//  R1054(사용자 2026-11-15 11:00Z 15세 이용가 표 "몬스터 사망 — 어둠으로 소멸, 재가 되어 사라짐 / 인체가 찢기거나 장기가 노출됨은 청불 위험",
//   "시체 — 천으로 덮거나 실루엣"): 15세 정책(age15-r1054.js 의 window.__STORYWORLD_AGE15_R1054__.on)이 켜져 있으면 기본 연출은 'ash'.
//  · 찢김 조각·피 터짐 시트·피 웅덩이·몸 사체를 쓰지 않는다. 그 몹 자기 그림이 통째로(돌리거나 누르지 않음) 검은 실루엣으로 어두워지며
//    살짝 떠오르듯 옅어지고, 그 자리에서 어두운 연기(R108 eden smoke 16칸 시트)와 재 조각(R976 ash-flakes 시트 회색 줄)이 피어올라 사라진다.
//  · 사체 대신 옅은 재 자국(피 웅덩이 칸을 무채색 .12 밝기로) 6초 + 2초에 걸쳐 사라짐. 불 테마·불 스킬로 죽으면 화염벽 시트만 더한다(R777 규칙 그대로).
//  · 설정 창의 '찢기고 터짐'·'쓰러져 눕기' 고르기는 15세 정책 아래에서 숨기고 예전에 저장된 값도 무시한다(정책이 기본값, 설정 토글 아님).
//  · 정책 전역이 없으면(단독 검사·옛 빌드) 예전 그대로. 보스·중간보스는 원래 연출 그대로(자기 사망 프레임). 검사 qa/r1054/age15-cpu-check.cjs.
//  R691(Codex #420 P2, 사용자 03:46Z "동시에 많은 사망 효과가 남을 때 렉"): 조각 모음이 공유 캐시(48칸)에만 있어 죽는 중인 몹이 48마리를 넘으면
//   매 프레임 서로 밀어내 다시 만들었다 → 그 죽음(fx.r462)이 직접 들고, 사체는 같은 것을 써서 구운 뒤 놓는다. 검사 qa/r691/r691-cpu-check.cjs.
(()=>{'use strict';
if(window.__STORYWORLD_MOB_DEATH_R462__)return;
const REV='R690-R691-R777-R1054-R1416-mobdeath-9',KEY='storyworld.r462.mobDeath';
let prefs={on:true,corpses:true,style:'gore',flame:'auto'};try{prefs={...prefs,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){}
const stats={fireDeaths:0,fireHits:0,looks:0,fire:0,blood:0,noLook:0,corpses:0,corpseDraws:0,sheetDraws:0,cleared:0,errors:0};let lastError=null;
const A15=()=>{try{return !!(typeof window!=='undefined'&&window.__STORYWORLD_AGE15_R1054__&&window.__STORYWORLD_AGE15_R1054__.on===true);}catch(_){return false;}},style=()=>A15()?'ash':prefs.style;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,160);};
const T=()=>typeof time==='number'?time:0,low=()=>!!(typeof settings!=='undefined'&&settings?.lowFx),fin=v=>typeof v==='number'&&Number.isFinite(v);
const recorder=()=>typeof ctx!=='undefined'&&!!ctx&&typeof ctx.scope==='function',FQ=.12,qAge=a=>Math.round(a/FQ)*FQ;
// 자기 그림 한 장: 3D 기록기에서는 필터를 ctx.filter 로(저장 구간 안에서), sprite 에는 넘기지 않는다(R660).
let baking=false;
function own(look,x,y,hPx,opt){
 // R690 굽는 캔버스(2D)에서는 필터를 ctx.filter 로 건다(색 보정 캐시 안 탐). 이 브라우저 캔버스가 filter 를 모르면 아래 원래 길.
 if(baking&&opt.filter&&opt.filter!=='none'&&'filter' in ctx){const keep=ctx.filter,o={...opt,filter:undefined};ctx.filter=opt.filter;
  try{if(!(look.frame&&drawAssetFrame3(look.path,look.frame,x,y,hPx,o)))sprite(look.path,x,y,hPx,o);}finally{ctx.filter=keep;}return;}
 if(look.frame&&drawAssetFrame3(look.path,look.frame,x,y,hPx,opt))return;
 if(opt.filter&&opt.filter!=='none'&&recorder()){const keep=ctx.filter;ctx.filter=opt.filter;try{sprite(look.path,x,y,hPx,{...opt,filter:undefined});}finally{ctx.filter=keep;}return;}
 sprite(look.path,x,y,hPx,opt);}
const clamp01=v=>v<0?0:v>1?1:v,ease=v=>{v=clamp01(v);return v*v*(3-2*v);};
const hash=s=>{let h=2166136261;for(const c of String(s||''))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
const major=e=>!!(e&&(e.boss||e.midboss||e.miniBoss||e.r104Boss||e.persona||e.elite==='boss'));
// ---- 불 / 피 고르기 ---------------------------------------------------------------------------------------
// 살이 있는 것(짐승·벌레·좀비·점액·사람)은 피, 영혼·악마·뼈·기계·마법·물건(살이 없는 것)은 불. 162종 이름(본편·사몽 전 지역)을 보고 정한 낱말표.
//  ① 피 우선(불 낱말이 섞여도 피) → ② 불 → ③ 피 → ④ 나머지는 불(대부분 잔영·결정 같은 추상체).
const BLOOD_FIRST=/좀비|점액체|슬라임|개와 늑대|위장|소화액|식재료|피로 꿰맨|피냄새/;
const FIRE=/망령|혼령|잔영|잔향|잔재|잔류|환각|그림자|안개|파동|신호|공허|악마|천사|가고일|주문사|화염술사|흑마|마법|저주|십자가|가면|인장|봉인|공명|수문장|기계|로봇|드론|사이보그|보행기|태엽|연산|결정|핵|칩|수호기사|수호병|근위|전우|방패동료|호위병|파수|부활자|유리|칼날|지폐|동전|탄환|립스틱|요요|사탕|사진|문장|기록|연결|집행|검흔|모조체|구속자|불길|불면귀|재 나방|박수|하이힐|공포|관측|수집|형상|감시|안정화|쓰레기|오물|한탄|인과|그을|해골|뼈|유령|귀신|기억/;
const BLOOD=/거미|알집|짐승|늑대|사냥개|추적견|여우|뱀|고블린|의료인|환자|신도|수상한 자|갈망하는 자|추적자|전령|염소|포식|실험체|생체|용|쥐|박쥐|벌레|곰|개$|개 /;
function kindOf(look){const n=String(look?.name||'').replace(/^중간보스 · /,'');if(BLOOD_FIRST.test(n))return'blood';if(FIRE.test(n))return'fire';if(BLOOD.test(n))return'blood';return'fire';}
// ---- 살아 있을 때 마지막 그림 기억 -------------------------------------------------------------------------
// drawEnemy 가 실제로 그린 몸(sprite·drawAssetFrame3 중 가장 큰 그림)을 그대로 적어 둔다 → R385 빌리기·R380·R375 덧씌우기를 모두 탄 '화면에 보이던 그 몹'.
const looks=new Map();let capturing=null;
function remember(e,c){if(!e||!c)return;const prev=looks.get(e.id);if(!prev)stats.looks++;looks.delete(e.id);looks.set(e.id,c);
 if(looks.size>260){const it=looks.keys();for(let i=0;i<60;i++)looks.delete(it.next().value);}}
// R1234(사용자 2026-11-19 "몹이 죽을때 가끔 커지는 문제"): 죽음 몸 높이(look.h)는 엔진 명목 높이(actorHeight×spriteRect×defScale)였는데,
//  살아 있을 때는 R425 크기 맞춤(띠)·R205 중간보스 반 크기 등이 실제 그림을 줄이거나 키운다 → 주사실 '중간보스 ·' 몹 둘이 죽는 순간 1.63·1.92배로 커지고
//  우두머리는 0.87배로 작아졌다(헤드리스 실측). → 이번 그리기에서 실제로 그려진 같은 칸 그림(같은 그림·같은 원본 칸)의 화면 높이로 맞춘다.
//  drawAssetFrame3 는 칸 높이 sh 를 height/visibleHeight 배로 그리므로 화면 상자 높이 = sh×h×z/vh → h = 상자 높이×vh/(sh×z).
//  같은 칸을 못 찾거나 10배 넘게 다르면(다른 그림) 원래 값.
const pathTail=p=>String(p||'').replace(/^https?:\/\/[^/]+\//,'').replace(/^(?:\.\/)?(?:m0\/)?/,'');
function drawnLookH(C,n0,look,z){const a=look&&look.frame&&look.frame.assetFrame,sr=a&&a.sourceRect,vh=a&&+a.visibleHeight;if(!Array.isArray(C)||!sr||!(vh>0)||!(sr[3]>0)||!(look.h>0))return look?look.h:0;
 z=z>0?z:1;const want=sr.map(v=>Math.round(v)).join(','),lp=pathTail(look.path);let best=null,bh=0;
 for(let i=Math.max(0,n0);i<C.length;i++){const q=C[i];if(!q||q.kind!=='image'||!q.points||!q.sourceRect)continue;if(q.sourceRect.map(v=>Math.round(v)).join(',')!==want)continue;
  const qp=pathTail(q.sourcePath||q.image&&q.image.src);if(lp&&qp&&!qp.endsWith(lp)&&!lp.endsWith(qp))continue;
  const P=q.points,h=Math.hypot(P[3][0]-P[0][0],P[3][1]-P[0][1]);if(h>bh){bh=h;best=q;}}
 if(!best||!(bh>2))return look.h;const h=bh*vh/(sr[3]*z),r=h/look.h;if(!(r>.1&&r<10))return look.h;stats.drawnH=(stats.drawnH||0)+1;try{look.drawnR1234=true;}catch(_){}return h;}
// R1234: Dots 죽음 시트(R1065)는 칸·visibleHeight 기준이 살아 있을 때 시트와 달라 같은 hPx 로 그리면 몸이 커졌다(재 나방 1.22~1.46배, 헤드리스).
//  → 두 칸의 '그림 속 몸 높이 비율'(알파 줄 범위, 칸마다 한 번만 재고 기억)로 죽음 칸 높이를 살아 있을 때 몸 높이에 맞춘다(0.5~1.5배 안).
function matchDeathH(h,alive,df){if(!alive||!df||!(alive.frac>0)||!(df.frac>0)||!(alive.vh>0)||!(df.vh>0)||!(alive.sh>0)||!(df.sh>0))return h;
 const r=(alive.sh*alive.frac/alive.vh)/(df.sh*df.frac/df.vh);if(!Number.isFinite(r))return h;return h*Math.max(.5,Math.min(1.5,r));}
const fracMemo=new Map();
const AHEAD=()=>window.__STORYWORLD_DECODE_AHEAD_R1714__,canRead=im=>{const A=AHEAD();return !A?.ready||A.ready(im);},readTo=(g,...a)=>{const A=AHEAD();if(A?.read)A.read(g,...a);else g.drawImage(...a);};/* R1718: 아직 안 풀린 그림은 뒤에서 풀릴 때까지 '아직 모름'으로 지나간다 */
function frameFrac(path,frame){const a=frame&&frame.assetFrame,sr=a&&a.sourceRect;if(!path||!sr||!(+a.visibleHeight>0))return null;const k=path+'|'+sr.map(v=>Math.round(v)).join(',');
 if(fracMemo.has(k))return fracMemo.get(k);const im=image(path);if(!im)return null;let v=null;
 try{const [sx,sy,sw,sh]=sr.map(Math.round),H=64,W=Math.max(4,Math.min(256,Math.round(64*sw/Math.max(1,sh))));const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
  readTo(g,im,sx,sy,sw,sh,0,0,W,H);const d=g.getImageData(0,0,W,H).data;let y0=-1,y1=-1;for(let y=0;y<H;y++){let n=0;for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>90)n++;if(n>0){if(y0<0)y0=y;y1=y;}}
  v=y0<0?null:{sh,vh:+a.visibleHeight,frac:(y1-y0+1)/H};c.width=c.height=1;}catch(err){fail(err);v=null;}
 if(fracMemo.size>400)fracMemo.delete(fracMemo.keys().next().value);fracMemo.set(k,v);return v;}
function dotsH(look,DF,h){if(!look||!look.drawnR1234)return h;/* 살아 있을 때 그 칸이 실제로 그려진 게 확인된 그림만(엔진이 고른 칸을 다른 오버레이가 가려 그린 몹은 칸 비율이 엉뚱함 — 재 나방 우두머리 0.68배) */try{const A=frameFrac(look.path,look.frame),D=frameFrac(DF.path,DF.frame);if(!A||!D)return h;const r=matchDeathH(h,A,D);if(r!==h)stats.dotsSized=(stats.dotsSized||0)+1;return r;}catch(err){fail(err);return h;}}
function wrapDraws(){
 if(typeof sprite==='function'&&!sprite.__r462){const base=sprite;const w=function(path,x,y,height,opt){const c=capturing;if(c&&fin(height)&&height>=c.h&&path&&!/assets\/(?:vfx|r190|r411|r438|rc144)\//.test(String(path)))
   {c.h=height;c.path=path;c.frame=null;c.flip=!!opt?.flip;c.x=x;c.y=y;}return base.apply(this,arguments);};w.__r462=true;try{sprite=w;}catch(_){}}
 if(typeof drawAssetFrame3==='function'&&!drawAssetFrame3.__r462){const base=drawAssetFrame3;const w=function(path,frame,x,y,height,opt){const c=capturing;if(c&&fin(height)&&height>=c.h&&path&&frame?.assetFrame)
   {c.h=height;c.path=path;c.frame=frame;c.flip=!!opt?.flip;c.x=x;c.y=y;}return base.apply(this,arguments);};w.__r462=true;try{drawAssetFrame3=w;}catch(_){}}
 if(typeof drawEnemy==='function'&&!drawEnemy.__r462){const base=drawEnemy;const w=function(e,...a){
   if(!prefs.on||!e||major(e)||!(e.hp>0)||e.spawnState==='dead')return base.apply(this,[e,...a]);
   // 엔진 drawEnemy 는 그림을 window.__STORYWORLD_STORY_COMBAT_R54__.frameFor / __STORYWORLD_PHASE1_ART__.enemy 로 고른다(R380 등은 ctx.drawImage 로 바로 그림).
   //  그리는 동안만 둘을 엿보는 껍데기로 바꿔 '이번에 고른 그림'을 받아 적는다(값은 그대로 돌려줌).
   const prior=capturing,c={h:0,path:null,frame:null,flip:false,picked:null};capturing=c;let n0=-1;try{if(typeof ctx==='object'&&ctx&&Array.isArray(ctx.commands))n0=ctx.commands.length;}catch(_){}try{e.r1206Look=null;}catch(_){}
   const S=window.__STORYWORLD_STORY_COMBAT_R54__,A=window.__STORYWORLD_PHASE1_ART__;
   try{if(S&&typeof S.frameFor==='function')window.__STORYWORLD_STORY_COMBAT_R54__={...S,frameFor(x,f){const r=S.frameFor(x,f);if(x===e&&r&&(r.path||r.assetFrame))c.picked=r;return r;}};}catch(_){}
   try{if(A&&typeof A.enemy==='function')window.__STORYWORLD_PHASE1_ART__={...A,enemy(x){const r=A.enemy(x);if(x===e&&r?.frame&&!c.picked)c.picked=r.frame.path?r.frame:{...r.frame,path:r.path};return r;}};}catch(_){}
   try{return base.apply(this,[e,...a]);}finally{capturing=prior;
    try{if(window.__STORYWORLD_STORY_COMBAT_R54__!==S)window.__STORYWORLD_STORY_COMBAT_R54__=S;}catch(_){}try{if(window.__STORYWORLD_PHASE1_ART__!==A)window.__STORYWORLD_PHASE1_ART__=A;}catch(_){}
    try{const z=typeof zoom==='number'&&zoom>0?zoom:1;let look=null;
     // R1206(사용자 2026-11-19 "사몽 에피소드 몹 죽을 때 다른 몹 이미지 그림자"): 엔진 몸 그림을 가리고 자기 시트를 ctx.drawImage 로 직접 그리는 쪽(R248 이름 시트·R161 꼭두각시)은
     //  sprite/frameFor 로 잡히는 게 '가려진 엔진 몸(다른 몹 그림)'이다 → 그 쪽이 이번 그리기에 남긴 실제 그림(e.r1206Look)을 먼저 쓴다.
     const own=e.r1206Look;if(own&&own.path&&own.frame?.assetFrame&&fin(own.h)&&own.h>4){look={path:own.path,frame:own.frame,flip:!!own.flip,h:own.h/z};stats.ownLooks=(stats.ownLooks||0)+1;}
     else if(c.path&&c.h>4)look={path:c.path,frame:c.frame,flip:c.flip,h:c.h/z};
     else if(c.picked&&(c.picked.path||e.path)&&c.picked.assetFrame){const f=c.picked,b=f.assetFrame.bakedFacing,
       flip=typeof f.flip==='boolean'?f.flip:b==='left'?e.direction==='right':b==='right'?e.direction==='left':b==='front'||b==='back'||b==='eight-way'?false:e.direction==='left',
       hh=(typeof actorHeight==='function'?actorHeight():60)*(e.combatProfile?.spriteRect?.height||1)*(e.defScale||1);
       look={path:f.path||e.path,frame:f,flip,h:hh/z};}
     if(look&&n0>=0){try{look.h=drawnLookH(ctx.commands,n0,look,z);}catch(err){fail(err);}}
     if(look){look.asp=aspectOf(look);remember(e,{id:e.id,name:e.name,nativeId:e.nativeId,dir:e.direction,...look});}}catch(err){fail(err);}}};
  w.__r462=true;try{drawEnemy=w;}catch(_){}}
 return typeof drawEnemy==='function'&&!!drawEnemy.__r462;}
// ---- 시트 ----------------------------------------------------------------------------------------------
const SHEETS={fire:{p:'assets/r411/fx/boss-fire-wall.webp',cell:256,cols:6,frames:24,pivot:[128,175],vis:110},
 blood:{p:'assets/r411/fx/boss-corpse-explosion.webp',cell:256,cols:6,frames:24,pivot:[128,192],vis:150},
 pool:{p:'assets/r190/blood/blood-death.webp',cell:128,cols:4,frames:16,pivot:[64,64],vis:96},
 /* R1054 15세 '재로 소멸': 기존 프레임 시트만(코드 원·선 아님). 연기 4×4(마지막 칸 빔) · 재 조각 8×2(아래 줄 회색) */
 smoke:{p:'assets/r108/eden/smoke.webp',cell:256,cols:4,frames:15,pivot:[128,228],vis:220},
 flakes:{p:'assets/r976/ash-flakes.webp',cell:32,cols:8,frames:16,pivot:[16,16],vis:22}};
const asked=new Map();
function image(p){try{const row=typeof readyImage==='function'?readyImage(p):null;if(row?.image)return row.image;const t=Date.now();
 if(t-(asked.get(p)||0)>1500){asked.set(p,t);if(typeof ensureImages==='function')Promise.resolve(ensureImages([p])).catch(()=>{});}}catch(e){fail(e);}return null;}
function sheet(name,fr,x,y,heightPx,alpha,o={}){const S=typeof name==='string'?SHEETS[name]:name/* R1359: 시트 객체도 받음(Dots D08 재 구름) */,im=image(S.p);if(!im||alpha<=.01)return false;fr=Math.max(0,Math.min(S.frames-1,fr|0));
 const neutralSmoke=name==='smoke',previousSmoke=neutralSmoke&&ctx.r462DeathSmoke;
 const s=heightPx/S.vis;ctx.save();try{ctx.globalAlpha*=clamp01(alpha);if(o.filter)ctx.filter=o.filter;ctx.translate(x,y);if(o.squash)ctx.scale(1,o.squash);ctx.scale(o.flip?-s:s,s);
  // The same decoded sheet also serves hero skills. Mark this one call on this drawing context.
  if(neutralSmoke)ctx.r462DeathSmoke=im;
  ctx.drawImage(im,(fr%S.cols)*S.cell,Math.floor(fr/S.cols)*S.cell,S.cell,S.cell,-S.pivot[0],-S.pivot[1],S.cell,S.cell);stats.sheetDraws++;}finally{if(neutralSmoke)ctx.r462DeathSmoke=previousSmoke;ctx.restore();}return true;}
// 그 몹 자기 그림을 발밑(x,y) 기준으로 그린다(돌리거나 누르지 않음).
function body(look,x,y,hPx,o){ctx.save();try{ctx.translate(x,y);const opt={alpha:o.alpha,flip:look.flip,filter:o.filter};
  own(look,0,0,hPx,opt);}finally{ctx.restore();}}
// ---- R532 찢김 조각 ----------------------------------------------------------------------------------------
// 단위: 몸 키 = 1. 몸 상자 x∈[-w/2,w/2](w = 그림 가로/세로), y∈[-1,0](0 = 발밑). 꼭짓점 격자를 흔들고 변마다 가운데 점을 수직으로 흔들어(이웃 조각과 같은 점 공유)
//  빈틈·겹침 없이 상자를 덮는 들쭉날쭉한 조각을 만든다. 상자 바깥 테두리 점은 그릴 때만 바깥으로 넓혀(clip) 상자 밖으로 삐져나온 그림(날개·꼬리)도 조각에 실린다.
function aspectOf(look){try{const r=look.frame?.assetFrame?.sourceRect,vh=look.frame?.assetFrame?.visibleHeight;let a=null;
 if(r&&r[2]>0&&r[3]>0)a=r[2]/Math.max(1,vh||r[3]);else{const row=typeof readyImage==='function'?readyImage(look.path):null,c=row?.crop;if(c&&c.w>0&&c.h>0)a=c.w/c.h;}
 return a&&Number.isFinite(a)?Math.max(.35,Math.min(2.4,a)):.8;}catch(_){return .8;}}
const rng=seed=>{let t=seed>>>0;return()=>{t=(t+0x6D2B79F5)>>>0;let r=Math.imul(t^(t>>>15),1|t);r=(r+Math.imul(r^(r>>>7),61|r))^r;return((r^(r>>>14))>>>0)/4294967296;};};
const shardBox=asp=>{const w=Math.max(.35,Math.min(2.4,+asp||.8));return{x0:-w/2,y0:-1,w,h:1};};
const shardCache=new Map();
function shards(seed,asp,lowFx){const B=shardBox(asp),key=seed+'|'+B.w.toFixed(3)+'|'+(lowFx?1:0);if(shardCache.has(key))return shardCache.get(key);
 const R=rng(seed),cols=lowFx?2:B.w>1.2?4:3,rows=3,cw=B.w/cols,rh=B.h/rows,P=[];
 for(let i=0;i<=cols;i++){P[i]=[];for(let j=0;j<=rows;j++){const inX=i>0&&i<cols,inY=j>0&&j<rows;
  P[i][j]=[B.x0+i*cw+(inX?(R()-.5)*.56*cw:0),B.y0+j*rh+(inY?(R()-.5)*.56*rh:0)];}}
 // 변 가운데 점(이웃 조각과 공유): 가로변 H[i][j] = P[i][j]→P[i+1][j], 세로변 V[i][j] = P[i][j]→P[i][j+1]. 바깥 테두리는 곧게.
 const mid=(a,b,k)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;return[mx-dy/L*k,my+dx/L*k];},H=[],V=[];
 for(let i=0;i<cols;i++){H[i]=[];for(let j=0;j<=rows;j++)H[i][j]=j>0&&j<rows?mid(P[i][j],P[i+1][j],(R()-.5)*.44*rh):mid(P[i][j],P[i+1][j],0);}
 for(let i=0;i<=cols;i++){V[i]=[];for(let j=0;j<rows;j++)V[i][j]=i>0&&i<cols?mid(P[i][j],P[i][j+1],(R()-.5)*.44*cw):mid(P[i][j],P[i][j+1],0);}
 const out=[];
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const poly=[P[i][j],H[i][j],P[i+1][j],V[i+1][j],P[i+1][j+1],H[i][j+1],P[i][j+1],V[i][j]];
  let cx=0,cy=0;for(const v of poly){cx+=v[0];cy+=v[1];}cx/=poly.length;cy/=poly.length;
  const r=()=>R(),edge={l:i===0,r:i===cols-1,t:j===0,b:j===rows-1};
  out.push({poly,c:[cx,cy],edge,box:B,rnd:[r(),r(),r(),r(),r(),r()]});}
 if(shardCache.size>400)shardCache.clear();shardCache.set(key,out);return out;}
// 그릴 때만: 상자 바깥 테두리 위 점을 바깥으로 넓힌다(조각 사이 경계는 그대로).
function wide(p){const B=p.box,e=1e-9;return p.poly.map(([x,y])=>[x<=B.x0+e?B.x0-.45-B.w*.35:x>=B.x0+B.w-e?B.x0+B.w+.45+B.w*.35:x,y<=B.y0+e?B.y0-.5:y>=-e?.18:y]);}
// 조각 하나의 움직임(닫힌 식, 몸 키 단위): 터짐/부서짐 시작 전에는 제자리, 그 뒤 포물선 → 바닥 띠(발밑 ±)에 닿으면 미끄러지다 멈춘다.
const BURST={blood:.06,fire:.34};
function pieceAt(kind,p,age){const [cx,cy]=p.c,r=p.rnd,t0=BURST[kind]??.06;if(!(age>t0))return{x:cx,y:cy,ang:0,flying:false,landed:false};const t=age-t0;
 let vx,vy,G,w;const gy=-.14+r[0]*.26;
 if(kind==='fire'){vx=cx*(.3+.6*r[1])+(r[2]-.5)*.3;vy=-(.1+.4*r[3]);G=5.2;w=(r[4]-.5)*4;}
 else{const dx=cx,dy=cy+.45,L=Math.hypot(dx,dy)||1,sp=1+r[1];vx=dx/L*sp*.85+(r[2]-.5)*.5;vy=dy/L*sp*.55-(.8+.8*r[3]);G=6.5;w=(r[4]-.5)*10;}
 const disc=vy*vy-2*G*(cy-gy),tl=disc>0?(-vy+Math.sqrt(disc))/G:.01;
 let x,y,ang;if(t<tl){x=cx+vx*t;y=cy+vy*t+.5*G*t*t;ang=w*t;}else{const k=1-Math.exp(-(t-tl)*8);x=cx+vx*tl+vx*.12*k;y=gy;ang=w*tl+w*.08*k;}
 const lim=kind==='fire'?.7:1.5;if(Math.abs(x)>lim)x=Math.sign(x)*lim;return{x,y,ang,flying:t<tl,landed:t>=tl};}
// 조각들 그리기. (두께 한 겹은 뺐다: 3D 기록기 그리기 순서가 실행마다 달라 어두운 겹이 조각 위로 올라와 검은 실루엣처럼 보였음, 거미 촬영) 가장자리 선은 긋지 않는다(조각 다각형은 그림 밖 투명한 곳까지 덮어 선이 네모 테두리로 보였음, 첫 촬영).
//  o.gap(몸 키 단위): 조각을 몸 가운데에서 바깥으로 그만큼 벌린다 — 밑에 깐 달아오른 몸이 그림 모양 그대로 금 사이로 비친다(불).
function tracePoly(P,k){ctx.beginPath();P.forEach((v,i)=>i?ctx.lineTo(v[0]*k,v[1]*k):ctx.moveTo(v[0]*k,v[1]*k));ctx.closePath();}
// R690 조각 모음: 죽음 하나마다 2D 캔버스 한 장에 조각들을 칸으로 나눠 '정확히' 잘라 둔다(필터 없이). 3D 기록기의 clip 은 조각을 덜 잘라
//  조각마다 몸이 거의 통째로 겹쳐 보였고(같은 프레임 비교), 매 프레임 삼각형을 다시 잘랐다 → 날아가는 조각·사체 굽기는 이 칸을 clip 없이 그린다.
const atlasCache=new Map();
function atlasFor(look,seed,lowFx){if(!bakeable(look))return null;const key=seed+'|'+look.path+'|'+(look.frame?.assetFrame?.sourceRect||'')+'|'+(look.flip?1:0)+'|'+(lowFx?1:0)+'|'+(+look.asp||.8).toFixed(3);
 if(atlasCache.has(key)){const A=atlasCache.get(key);atlasCache.delete(key);atlasCache.set(key,A);return A;}
 const z=typeof zoom==='number'&&zoom>0?zoom:1,hb=Math.max(24,Math.min(128,Math.round((+look.h||60)*z))),S=shards(seed,look.asp||.8,lowFx),cells=[];let X=0,Hm=0;
 for(const p of S){let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;const W=wide(p);for(const [vx,vy] of W){x0=Math.min(x0,vx);x1=Math.max(x1,vx);y0=Math.min(y0,vy);y1=Math.max(y1,vy);}
  const sw=Math.ceil((x1-x0)*hb)+2,sh=Math.ceil((y1-y0)*hb)+2;cells.push({p,W,sx:X,sy:0,sw,sh,ox:(p.c[0]-x0)*hb+1,oy:(p.c[1]-y0)*hb+1,x0,y0});X+=sw+2;Hm=Math.max(Hm,sh);}
 let A=null;try{const cv=document.createElement('canvas');cv.width=Math.max(1,X);cv.height=Math.max(1,Hm);const g=cv.getContext&&cv.getContext('2d');
  if(g){const keep=ctx,kb=baking;baking=true;ctx=g;
   try{for(const c of cells){g.save();try{g.translate(c.sx+1-c.x0*hb,1-c.y0*hb);tracePoly(c.W,hb);g.clip();own(look,0,0,hb,{alpha:1,flip:look.flip});}finally{g.restore();}}}
   finally{ctx=keep;baking=kb;}
   try{cv.__storyworldStaticSource=Object.freeze({path:'r462:pieces:'+key,immutable:true});}catch(_){}
   A={cv,hb,cells};stats.atlases=(stats.atlases||0)+1;}}catch(e){fail(e);A=null;}
 atlasCache.set(key,A);while(atlasCache.size>48)atlasCache.delete(atlasCache.keys().next().value);return A;}
function drawPieces(look,x,y,hPx,kind,age,o){const S=shards(o.seed,look.asp||.8,low()),gap=+o.gap||0;
 // R691: 그 죽음이 들고 있는 조각 모음을 먼저 쓴다(캐시에서 밀려나도 다시 만들지 않음)
 const H=o.holder;let A=null;if(prefs.bake!==false){if(H&&H.atlas&&H.atlasLow===low())A=H.atlas;else{A=atlasFor(look,o.seed,low());if(H&&A){H.atlas=A;H.atlasLow=low();}}}
 if(A&&A.cells.length===S.length){const k=hPx/A.hb;
  for(const c of A.cells){const p=c.p,q=pieceAt(kind,p,age);let gx=0,gy=0;
   if(gap>0){const dx=p.c[0],dy=p.c[1]+.45,L=Math.hypot(dx,dy)||1;gx=dx/L*gap*hPx;gy=dy/L*gap*hPx;}
   ctx.save();try{ctx.translate(x+q.x*hPx+gx,y+q.y*hPx+gy);if(q.ang)ctx.rotate(q.ang);ctx.globalAlpha*=clamp01(o.alpha??1);if(o.filter&&o.filter!=='none')ctx.filter=o.filter;
    ctx.drawImage(A.cv,c.sx,c.sy,c.sw,c.sh,-c.ox*k,-c.oy*k,c.sw*k,c.sh*k);}finally{ctx.restore();}}
  return;}
 for(const p of S){const q=pieceAt(kind,p,age),W=wide(p),opt={alpha:o.alpha,flip:look.flip,filter:o.filter};let gx=0,gy=0;
  if(gap>0){const dx=p.c[0],dy=p.c[1]+.45,L=Math.hypot(dx,dy)||1;gx=dx/L*gap*hPx;gy=dy/L*gap*hPx;}
  const one=(dy,filter)=>{ctx.save();try{ctx.translate(x+q.x*hPx+gx,y+q.y*hPx+gy+dy);if(q.ang)ctx.rotate(q.ang);ctx.translate(-p.c[0]*hPx,-p.c[1]*hPx);
    tracePoly(W,hPx);ctx.clip();own(look,0,0,hPx,filter?{...opt,filter}:opt);}finally{ctx.restore();}};
  one(0,null);}}
// ---- 죽는 순간(엔진 enemyBurnDeath 효과를 그대로 쓰되, 그리기만 바꿈) -----------------------------------------
const LIFE={fire:1.7,blood:1.15};
// ---- 설정으로 남긴 '눕히기' 죽음(R462 원래 연출, 사용자 2026-11-10 07:26Z "그림눕히는 효과는 연령나중에 통과위해서 설정으로 남겨둬") ----
//  prefs.style='lay': 몸 그림을 기울여 주저앉히고(회전+납작) 눕힌 몸을 사체로 남긴다(찢김 조각 없음). 기본은 'gore'(찢김·터짐).
const FALL={fire:[.3,.78],blood:[0,.24]},lay=()=>style()==='lay';
function bodyLay(look,x,y,hPx,o){const side=o.side||1,fall=ease(o.fall||0),ang=side*fall*.52,squash=1-fall*.5;
 ctx.save();try{ctx.translate(x-side*fall*hPx*.1,y);if(squash<1)ctx.scale(1,squash);
  own(look,0,0,hPx,{alpha:o.alpha,flip:look.flip,angle:ang,filter:o.filter});}finally{ctx.restore();}}
function drawDyingLay(fx,base){const R=fx.r462,look=R.look,q=project(fx.x,fx.y),z=typeof zoom==='number'&&zoom>0?zoom:1,hPx=Math.max(14,look.h*z),age=fx.age,[f0,f1]=FALL[R.kind],fall=clamp01((age-f0)/(f1-f0));
 if(R.kind==='fire'){const F=!!R.flame;if(F)embersOnly(base,fx);
  if(age<f1){const fa=qAge(age),heat=F?clamp01(fa/.3):0,char=clamp01((fa-.12)/.6),b=((F?1.45:1)-heat*.25)*(1-char)+.3*char;
   bodyLay(look,q.x,q.y,hPx,{side:R.side,fall,alpha:1,filter:`brightness(${b.toFixed(3)}) saturate(${((F?1.5:1)-char*(F?1.1:.6)).toFixed(3)}) contrast(${(1+char*.2).toFixed(3)})`});}
  const t=clamp01((age-.08)/(fx.life-.08));if(F)sheet('fire',Math.floor(t*24),q.x-R.side*hPx*.05,q.y+hPx*.04,hPx*(.34+.14*fall),(age<.2?age/.2:1)*(t>.8?(1-t)/.2:1),{flip:R.side<0});
 }else{if(age<f1){const flash=age<.1?1.55:1.2,shake=Math.sin(age*95)*hPx*.03*(1-fall);
   bodyLay(look,q.x+shake,q.y,hPx,{side:R.side,fall,alpha:1,filter:`brightness(${flash}) saturate(.7)`});}
  const t=clamp01((age-.05)/(fx.life-.05));sheet('blood',Math.floor(t*24),q.x-R.side*hPx*.08,q.y+hPx*.02,hPx*.9,1,{flip:R.side<0});}}
// ---- R777 불 연출은 불 관련 스킬·테마에서만(사용자 11-12 07:35Z '불연출은 불관련 테마나 스킬에 나오도록 불관련스킬에 적중시 나오는이펙트',
//  '근데 그것도 자연스럽게 나와야해') -------------------------------------------------------------------------------------
//  prefs.flame: 'auto'(기본) = 아래 셋 중 하나일 때만 불타며 죽는다 / true = 늘(R775 전) / false = 절대 안 함.
//   ① 불 관련 스킬에 맞고 곧 죽음: 헌터 '불씨 가시'(Z)·가시 분열·꽃잎(C)·폭풍 마지막 화살 불붙임과 그 불탐(2.5초 동안 계속 불탐 → 2.6초),
//      헌터 '뒤틀린 가시살' 대폭발, 기억사수 R '기억 소거 폭격'(불기둥·연기) → 맞은 뒤 1초 안. 출처 이름·속성에 fire·flame·burn·blaze·ember·hellfire·화염·불 이 든 타격도.
//   ② 불 테마 지역: ep1b07 불을 지른 남자(호텔 화재) · dist06 지옥의 소환진(발록) · kair07 검은 공방(대장간).
//   ③ 스스로 불인 몹: 이름에 화염·불길·불꽃·불타·용암 (예: 호텔 화염기사, 불길 속의 늑대·용 — 어느 지역·무한 생존에서나).
//  자연스럽게: 엔진의 바닥에 깔린 납작한 불꽃 한 장(VFX.burnFlame)은 쓰지 않고, 그 몹 자기 그림 조각이 달아올랐다 숯이 되며 부서지는 위로
//   드라이브 화염벽 시트(24프레임, 피어올랐다 사그라짐)를 몸 크기에 맞춰 발밑에서 피워 올리고 불티는 남긴다. 살 있는 몹도 불에 죽으면 그을린 '불' 갈래로.
//   보스·중간보스(엔진 몸)는 불에 죽을 때 엔진 불꽃 그대로. 불탄 사체에만 남은 불씨가 4.5초 깜빡인다.
const FIRE_ZONES=Object.freeze(['ep1b07','dist06','kair07']);
const FIRE_SELF=/화염|불길|불꽃|불타|용암/;
const FIRE_WORD=/fire|flame|burn|blaze|ember|hellfire|inferno|magma|화염|불꽃|불길|방화|화상/i;
const FIRE_ABILITY=new Set(['gunnerStrikeR561']),FIRE_R535=new Set(['burn','shard','petal','blast']);
const fireHits=new Map();
function fireWindow(src){try{if(!src||typeof src!=='object')return 0;
 if(src.r535&&FIRE_R535.has(src.r535))return src.r535==='blast'?1:2.6;
 if(src.r535==='storm'&&src.r535Final)return 2.6;
 if(FIRE_ABILITY.has(src.ability))return 1;
 for(const k of ['element','elem','kind','type','ability','status'])if(typeof src[k]==='string'&&FIRE_WORD.test(src[k]))return 1;}catch(_){}return 0;}
function noteHit(e,src){const w=fireWindow(src);if(!w||!e||e.id==null)return;const until=T()+w,prev=fireHits.get(e.id)||0;if(until>prev)fireHits.set(e.id,until);stats.fireHits++;
 if(fireHits.size>400){const now=T();for(const [k,v] of fireHits)if(v<now)fireHits.delete(k);}}
function zoneId(){try{if(typeof room!=='undefined'&&room&&room.id)return String(room.id);}catch(_){}try{if(typeof zone!=='undefined'&&zone)return String(zone);}catch(_){}return'';}
function fireDeath(id,name){if(prefs.flame===true)return true;if(prefs.flame===false)return false;
 if((fireHits.get(id)||-1)>=T())return true;if(FIRE_ZONES.includes(zoneId()))return true;return FIRE_SELF.test(String(name||''));}
function wrapHit(){if(typeof hitEnemy!=='function'||hitEnemy.__r777)return typeof hitEnemy==='function';const base=hitEnemy;
 const w=function(e,value,source,...a){try{noteHit(e,source);}catch(err){fail(err);}return base.call(this,e,value,source,...a);};w.__r777=true;try{hitEnemy=w;}catch(_){}return true;}
function newLook(id){try{const l=window.__STORYWORLD_MOB_DIR_ART_R1377__?.lookOf?.(id);return l&&l.path&&l.frame?.assetFrame?l:null;}catch(_){return null;}}
// R2275: 새 그림 없는 아주 큰 보스(사몽 검은 뿌리)는 엔진 재 소멸의 가림막(192칸)이 늘어나 굵은 붉은 네모로 깨져 영웅까지 덮는다 → 마지막 모습 그대로 어두운 재로 사라진다.
const BIG_BODY=300;/* 화면 배율을 뺀 키·폭. 가림막 한 칸이 화면 약 3px 를 넘기 시작하는 크기 */
function bigLook(fx){if(!(fx.boss||fx.midboss)||fx.r764||fx.r763||!A15())return null;const L=window.__STORYWORLD_MOB_DIR_ART_R1377__?.engineLook?.(fx.sourceId);
 return L&&L.h*Math.max(1,aspectOf(L))>=BIG_BODY?{...L,big:true,r1416:true}:null;}
function adopt(fx){if(fx.r462!==undefined)return fx.r462;fx.r462=null;if(!prefs.on)return null;
 /* R1416(사용자 2026-12-02 "몹들죽을때예전몹그림안나오게"): 새 2D 그림(R1377 표)으로 그려지던 몹은 그 마지막 새 그림 칸으로 죽는다 —
    여기 기억(drawEnemy 안 엔진 그림)은 R1377 이 바꿔 끼우기 전 옛 그림이다. 보스·중간보스도 새 그림이 있으면 같은 재 소멸(엔진 쓰러짐은 옛 그림) */
 const nl=newLook(fx.sourceId)||bigLook(fx);if((fx.boss||fx.midboss)&&!nl)return null;
 const old=looks.get(fx.sourceId),look=nl?{...nl,name:nl.name||old?.name||'',asp:aspectOf(nl)}:old;if(!look){stats.noLook++;return null;}if(nl)stats.newLooks=(stats.newLooks||0)+1;
 const flame=fireDeath(fx.sourceId,look.name);if(flame)stats.fireDeaths++;
 const kind=flame?'fire':kindOf(look),h=hash(fx.sourceId),ash=A15();fx.r462={big:!!nl?.big,kind,look,flame,side:(look.flip?-1:1)*((h>>>3)&1?1:-1),seed:h,lay:!ash&&lay(),ash};
 const L0=fin(+fx.life)?+fx.life:0;fx.life=Math.max(L0,ash?ASH_LIFE:LIFE[kind]);stats[kind]++;if(ash)stats.ash=(stats.ash||0)+1;
 if(prefs.corpses)addCorpse(fx);return fx.r462;}
// ---- R1054 15세 '어둠·재로 소멸' ---------------------------------------------------------------------------------
//  0~.06초 맞은 번쩍(통째) → .45초까지 검은 실루엣으로 어두워짐 → .3~1.05초 살짝 떠오르며 옅어져 사라짐.
//  .12초부터 어두운 연기 시트(16칸)와 재 조각(회색 줄 8칸, 몸 위 5점에서 떠오름)이 피었다 흩어진다. 나이·좌표가 NaN 이면 그리지 않는다.
const ASH_LIFE=1.25;
// R1454: R1377 표 death_side 시트(look.death) → 나이 0~.96초에 0→끝 칸(.16초씩), 칸·발 기준점·몸 키(vis)는 표 그대로
function deathOwn(look,age){const d=look&&look.death;if(!d||!d.path||!(d.n>0)||!Number.isFinite(+age)||age<0)return null;const c=d.cell||512;let k=Math.max(0,Math.min(d.n-1,Math.floor(age/.16))),fk=1;/* R1472(사용자 2026-12-11 "둘다개선"): 첫 칸(쓰러지는 순간)을 조금 오래(전체 길이 그대로), 한 단계 작게 다시 그려진 칸(사념체 1칸부터 0.80~0.88배)은 칸 배율 fk 로 첫 칸 크기에 맞춘다 — 몸 키(visibleHeight)를 fk 로 나눠 발 줄 기준으로 키움 */try{const M=window.__STORYWORLD_MOTION_R1472__;if(M&&M.on){const j=M.deathCell(d.n,age);if(Number.isInteger(j)&&j>=0&&j<d.n)k=j;const v=M.fk(d.path,k);if(v>0)fk=v;}}catch(_){}const fy=Array.isArray(d.feet)&&d.feet[k]>0?d.feet[k]:d.foot||c*.95;return {id:'r1454',path:d.path,cell:k,frame:{assetFrame:{sourceRect:[k*c,0,c,c],pivot:[d.cx||c/2,fy],visibleHeight:d.vis/fk},flip:!!look.flip}};}
function drawDyingAsh(fx,base){const R=fx.r462,look=R.look,age=+fx.age;if(!fin(age)||age<0)return;const q=project(fx.x,fx.y);if(!q||!fin(q.x)||!fin(q.y))return;
 const z=typeof zoom==='number'&&zoom>0?zoom:1,hPx=Math.max(14,(fin(look.h)?look.h:60)*z),life=fin(+fx.life)&&fx.life>.2?+fx.life:ASH_LIFE,fa=qAge(age);
 if(R.flame)embersOnly(base,fx);
 const dark=clamp01(fa/.45)*(R.big?.7:1),fade=R.big?1-ease(clamp01(age/.85)):1-ease(clamp01((fa-.3)/.75))/* R2275: 화면을 가로지르는 몸은 검은 덩어리로 남지 않게 맞은 때부터 옅어진다 */,rise=ease(clamp01((fa-.3)/.75));
 /* R1065c: Dots 죽음 시트(CX-0115MD)가 있는 몹은 검은 실루엣 대신 자기 그림 6칸으로 휘청 → 무너짐 → 재·빛 조각으로 흩어짐(피·시체 없음, 15세). 연기·재 조각은 그대로 위에. */
 let DF=null;/* R1416: 새 그림 몹에는 옛 디자인 Dots 죽음 시트를 이름으로 고르지 않는다 */if(!look.r1416)try{DF=window.__STORYWORLD_MOB_ATTACK_DOTS_R1065__?.deathFrame?.(look,age)||null;}catch(_){DF=null;}
 /* R1454: 새 그림 몹이라도 제 표에 죽음 시트(death_side)가 있으면(발록 Gemini 6칸) 그 칸으로 무너진다 */else if(look.death)try{DF=deathOwn(look,age);}catch(_){DF=null;}
 if(DF){const b=(age<.06?1.45:1)*(1-.35*dark),fadeD=1-clamp01((age-.95)/.25);if(fadeD>.01){R.dots=DF.id;R.deathPath=DF.path;stats.dotsDeath=(stats.dotsDeath||0)+1;
   body({...look,path:DF.path,frame:DF.frame},q.x,q.y,dotsH(look,DF,hPx),{alpha:fadeD,filter:`brightness(${b.toFixed(3)}) saturate(${(1-.3*dark).toFixed(3)})`});}}
 else if(fade>.01){const b=(age<.06?1.5:1)*(1-dark)+.07*dark;
  body(look,q.x,q.y-hPx*.05*rise,hPx,{alpha:fade,filter:`brightness(${b.toFixed(3)}) saturate(${(1-dark).toFixed(3)}) contrast(${(1+dark*.25).toFixed(3)})`});}
 const t=clamp01((age-.12)/(life-.12));
 if(age>.12&&t<1&&!window.__STORYWORLD_ASH_DEATH_R2781__?.owns?.(fx)/* R2781: 3D 로 죽는 몹의 재와 연기는 그쪽이 그린다 */){/* R1359: Dots D08 재 구름(몸 키로 작은·중간·보스판)이 있으면 그것, 못 받았거나 끄면 예전 R108 연기 */let A8=null;try{A8=window.__STORYWORLD_DOTS_FX_R1359__?.ash?.(fin(look.h)?look.h:60)||null;}catch(_){A8=null;}
  /* R1359b: D08 이 있어도 R108 검은 연기를 옅게(.38배) 밑에 깐다 — 밝은 바닥에서 재 구름 가장자리가 읽히게(QA 1차), SW-0012 연기 표식 경로도 그대로 */
  const A8ok=!!(A8&&image(A8.p));
  sheet('smoke',Math.floor(t*15),q.x,q.y+hPx*.02,hPx*(.85+.35*t),(DF?.45:.82)*(A8ok?.38:1)*(t>.7?(1-t)/.3:1),{filter:'brightness(.14) saturate(0) contrast(1.1)',flip:R.side<0});
  if(A8ok)sheet(A8,Math.floor(t*A8.frames),q.x,q.y-hPx*A8.lift,hPx,(DF?.6:.9)*(t>.85?(1-t)/.15:1),{filter:A8.filter,flip:R.side<0});
  for(let i=0;i<5;i++){const r=((R.seed>>>(i*5))&31)/31,u=clamp01(t*1.25-i*.05);if(u<=0||u>=1)continue;
   const fx2=q.x+(r-.5)*hPx*.5+Math.sin(u*5+i)*hPx*.06,fy=q.y-hPx*(.25+.5*((i*37%10)/10))-u*hPx*.55;
   sheet('flakes',8+((i*3+Math.floor(u*8))%8),fx2,fy,hPx*.09,(1-u)*.9,{filter:'brightness(.32) saturate(0)'});}}
 if(R.flame){const tf=clamp01((age-.06)/(life-.06));sheet('fire',Math.floor(Math.sqrt(tf)*24),q.x-R.side*hPx*.04,q.y-hPx*.05,hPx*(.42+.3*ease(clamp01(age/.45))),(age<.12?age/.12:1)*(tf>.8?(1-tf)/.2:1),{flip:R.side<0});}}
function drawDying(fx,base){if(fx.r462.ash){drawDyingAsh(fx,base);return;}if(fx.r462.lay){drawDyingLay(fx,base);return;}const R=fx.r462,look=R.look,q=project(fx.x,fx.y),z=typeof zoom==='number'&&zoom>0?zoom:1,hPx=Math.max(14,look.h*z),age=fx.age,fa=qAge(age);
 if(R.kind==='fire'){
  // 엔진 불꽃·불티는 살리되 엔진 몸 그림(다른 몹일 수 있음)은 빼고 그린다
  // R775(사용자 11-12 07:11Z '죽을때 불붙는 연출 없애'): 기본(flame:false)은 엔진 불꽃·불티, 달아오름, 화염벽 시트 없이 금 간 몸이 어두워지며 부서져 내려앉기만.
  const F=!!R.flame;if(F)embersOnly(base,fx);
  // 0~.34초: 붉게 달아오르며 몸에 빛나는 금이 번진다 → 금을 따라 부서져 내려앉으며 숯이 된다(사체 색 .58 로 이어짐)
  const heat=F?clamp01(fa/.3):0,char=clamp01((fa-.18)/.6),b=((F?1.45:1)-heat*.2)*(1-char)+.58*char,crack=clamp01((age-.06)/.26),glow=F?crack*(1-clamp01((age-BURST.fire)/.3)):0;
  if(glow>.01)body(look,q.x,q.y,hPx,{alpha:glow,filter:'brightness(2.6) saturate(1.8) contrast(1.2)'});
  drawPieces(look,q.x,q.y,hPx,'fire',age,{holder:R,seed:R.seed,alpha:1,thick:true,gap:.018*glow,filter:`brightness(${b.toFixed(3)}) saturate(${((F?1.5:1)-char*(F?.9:.4)).toFixed(3)}) contrast(${(1+char*.12).toFixed(3)})`});
  const t=clamp01((age-.06)/(fx.life-.06));if(F)sheet('fire',Math.floor(Math.sqrt(t)*24),q.x-R.side*hPx*.04,q.y-hPx*.05,hPx*(.42+.3*ease(clamp01(age/.45))),(age<.12?age/.12:1)*(t>.8?(1-t)/.2:1),{flip:R.side<0});/* R777: 확 붙어 0.45초에 몸 아래 절반을 감싸고 천천히 사그라짐 */
 }else{
  // 맞는 순간 .06초 번쩍·떨림(통째) → 조각으로 터져 흩어지고 피 시트가 터진다
  if(age<=BURST.blood){const shake=Math.sin(age*95)*hPx*.03;body(look,q.x+shake,q.y,hPx,{alpha:1,filter:'brightness(1.55) saturate(.7)'});}
  else{const cool=clamp01((fa-BURST.blood)/.35),b=1.3*(1-cool)+.82*cool;
   drawPieces(look,q.x,q.y,hPx,'blood',age,{holder:R,seed:R.seed,alpha:1,thick:true,filter:`brightness(${b.toFixed(3)}) saturate(${(.8+.15*cool).toFixed(3)}) contrast(1.05)`});}
  const t=clamp01((age-.03)/(fx.life-.03));sheet('blood',Math.floor(t*24),q.x-R.side*hPx*.08,q.y+hPx*.02,hPx*.9,1,{flip:R.side<0});
 }}
// R775: 엔진 죽음(보스·중간보스·기억 못 한 몹·R462 끔)도 불꽃 그림(VFX.burnFlame)과 불티를 빼고 몸만. 그 한 번 동안 texture 를 감싸 불꽃만 거른다.
function noFlame(base,self,args,keepEmbers){const fx=args[0];let F=null;try{F=VFX.burnFlame;}catch(_){}if(!keepEmbers&&fx&&fx.embers&&fx.embers.length){fx.r775Embers=fx.embers;fx.embers=[];}
 let tx=null;try{tx=texture;}catch(_){}if(typeof tx!=='function'||!F)return base.apply(self,args);
 texture=function(p){if(p===F){stats.flamesHidden=(stats.flamesHidden||0)+1;return;}return tx.apply(this,arguments);};try{return base.apply(self,args);}finally{texture=tx;}}
// R777: R462 가 맡은 불 죽음 — 엔진에서는 불티만(몸 그림·납작한 불꽃 한 장 빼고)
function embersOnly(base,fx){const keep=fx.bodyPath;fx.bodyPath=null;try{noFlame(base,null,[fx],true);}finally{fx.bodyPath=keep;}}
// R2275: 새 그림 없는 보스·중간보스의 엔진 죽음 몸을 살아 있을 때 마지막으로 보이던 그림·칸·높이·발 자리·좌우에 맞춘다(전엔 죽는 순간 몸이 작아졌다). 불면귀 죽음 시트(R764)는 제 것을 쓴다.
function fitEngineBody(fx){if(!prefs.on||!(fx.boss||fx.midboss)||fx.r764||fx.r763)return;
 if(fx.r2275===undefined){const L=window.__STORYWORLD_MOB_DIR_ART_R1377__?.engineLook?.(fx.sourceId);fx.r2275=L?L.h:0;if(L){fx.bodyPath=L.path;fx.bodyFrame=L.frame;fx.bakedFacing='right';fx.bodyDirection=L.flip?'left':'right';fx.bodyOptions={...(fx.bodyOptions||{}),flip:L.flip};fx.rc150AshCacheKey=L.path+'|'+JSON.stringify(L.frame.assetFrame)+'|'+L.flip;}}
 if(fx.r2275>0)fx.bodyHeight=fx.r2275*(typeof zoom==='number'&&zoom>0?zoom:1);}
// R2275: 재가 되는 몸은 영웅을 가리는 이펙트가 아니라 몸이다. R350 이 '영웅 앞 이펙트'로 보고 절반 넘게 옅게 해서 죽는 순간 유령처럼 비쳤다 → 몸 그림 명령만 뺀다(불꽃·연기는 그대로).
function markBody(fx,from){const C=ctx.commands;if(!Array.isArray(C))return;const R=fx?.r462,own=/* 실제 기록기는 주소까지 붙은 길을 적는다 */[R?.look?.path,R?.deathPath].filter(Boolean),mine=p=>p==='original-actor-canvas'||own.some(o=>p.includes(o));
 for(let i=from;i<C.length;i++){const c=C[i];if(c?.kind==='image'&&c.owner&&mine(String(c.sourcePath||'')))c.owner={...c.owner,r350:true};}}
function wrapBurn(){if(typeof drawBurnDeath3!=='function'||drawBurnDeath3.__r462)return typeof drawBurnDeath3==='function';const base=drawBurnDeath3;
 const w=function(fx,...a){const from=ctx.commands?.length||0;try{return paint.call(this,fx,a);}finally{try{markBody(fx,from);}catch(err){fail(err);}}};
 const paint=function(fx,a){try{if(fx&&adopt(fx)){drawDying(fx,base);return;}if(fx)fitEngineBody(fx);}catch(err){fail(err);}if(fx&&fx.r777Fire===undefined){let nm='';try{const L=looks.get(fx.sourceId);nm=L?.name||fx.name||'';}catch(_){}fx.r777Fire=fireDeath(fx.sourceId,nm);if(fx.r777Fire)stats.fireDeaths++;}
   return fx&&fx.r777Fire?base.apply(this,[fx,...a]):noFlame(base,this,[fx,...a]);};w.__r462=true;try{drawBurnDeath3=w;}catch(_){}return true;}
// ---- 시체 ----------------------------------------------------------------------------------------------
let corpses=[],corpseRoom=null,corpseSerial=0;
// 3D 기록기(ctx.scope 가 있을 때 = Three.js 그리기)에서는 사체마다 주인을 그 바닥 자리(x·y)로 달고 줄 열쇠를 'r462:corpse:<번호>:…' 로 한다
//  → R451 국지 조명이 사체(웅덩이·그을음·몸)에도 바닥과 같은 빛을 곱한다. 주인이 없으면(기본 'scene') 빛 밖이라 등 밑에선 바닥보다 어둡고
//  어두운 곳에선 바닥보다 밝게 뜬다. 주인 종류는 그대로 'scene' 이라 그리는 층·순서·화면 자리는 같다. 2D 캔버스는 그대로.
const CORPSE_OWNER='r462:corpse:';
function addCorpse(fx){if(typeof room==='undefined'||!room)return;if(corpseRoom!==room){corpses=[];corpseRoom=room;}const R=fx.r462,max=low()?10:24;
 const born=T()-(+fx.age||0);corpses.push({holder:R.ash?null:R,flame:!!R.flame,x:fx.x,y:fx.y,kind:R.kind,look:R.look,side:R.side,seed:R.seed,lay:!!R.lay,ash:!!R.ash,uid:++corpseSerial,born,t0:born+(R.ash?ASH_LIFE*.7:R.lay?FALL[R.kind][1]:(+fx.life||LIFE[R.kind]))});stats.corpses++;
 while(corpses.length>max)corpses.shift();}
// R690 사체 굽기: 조각이 다 멈춘 모습(SETTLED 초)을 캔버스 한 장에 한 번 그린다. 발밑 = (ox,oy), 굽는 키 hb 픽셀.
const ASH_STAY=6,SETTLED=30,CORPSE_FILTER={blood:'brightness(.82) saturate(.95) contrast(1.05)',fire:'brightness(.58) saturate(.6) contrast(1.12)'};
function bakeable(look){try{if(typeof document==='undefined'||typeof document?.createElement!=='function')return false;const row=typeof readyImage==='function'?readyImage(look.path):null;return !!row?.image;}catch(_){return false;}}
// 경계: 조각마다 그 clip 다각형(그림은 이 안에서만 찍힘)을 멈춘 자리로 옮긴 꼭짓점들 → 잘림 없이 넉넉하다.
function bakeCorpse(c,hPx){const look=c.look,S=shards(c.seed,look.asp||.8,low());
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const p of S){const q=pieceAt(c.kind,p,SETTLED),co=Math.cos(q.ang||0),si=Math.sin(q.ang||0);
  for(const [vx,vy] of wide(p)){const dx=vx-p.c[0],dy=vy-p.c[1],X=q.x+dx*co-dy*si,Y=q.y+dx*si+dy*co;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);}}
 if(!(x1>x0&&y1>y0))return null;let hb=Math.max(14,Math.min(160,Math.round(hPx)));const area=(x1-x0)*(y1-y0);if(area*hb*hb>1.2e6)hb=Math.max(14,Math.floor(Math.sqrt(1.2e6/area)));
 const cv=document.createElement('canvas'),W=Math.ceil((x1-x0)*hb)+4,H=Math.ceil((y1-y0)*hb)+4;cv.width=W;cv.height=H;const g=cv.getContext&&cv.getContext('2d');if(!g)return null;
 const ox=-x0*hb+2,oy=-y0*hb+2,keep=ctx;baking=true;ctx=g;
 try{g.save();try{g.translate(ox,oy);drawPieces(look,0,0,hb,c.kind,SETTLED,{seed:c.seed,alpha:1,filter:CORPSE_FILTER[c.kind],holder:c.holder});}finally{g.restore();}}
 finally{ctx=keep;baking=false;}
 // 3D 기록기: 정적 그림으로 표시 → 매 프레임 복사(스냅숏)·텍스처 재업로드 없이 한 번만 올린다
 try{cv.__storyworldStaticSource=Object.freeze({path:'r462:corpse-bake:'+c.uid,immutable:true});}catch(_){}
 stats.bakes=(stats.bakes||0)+1;if(c.holder){c.holder.atlas=null;}c.holder=null;return{cv,ox,oy,hb,W,H};}
// 구운 사체 한 장 그리기(없으면 굽는다). 그림이 아직 안 읽혔거나 캔버스를 못 만들면 false → 예전처럼 조각으로 그린다.
function baked(c,q,hPx,alpha){if(prefs.bake===false)return false;if(!c.bake&&!c.noBake&&bakeable(c.look)){c.bake=bakeCorpse(c,hPx);if(!c.bake)c.noBake=true;}const B=c.bake;if(!B)return false;
 const k=hPx/B.hb;ctx.save();try{ctx.globalAlpha*=alpha;ctx.drawImage(B.cv,q.x-B.ox*k,q.y-B.oy*k,B.W*k,B.H*k);stats.bakeDraws=(stats.bakeDraws||0)+1;}finally{ctx.restore();}return true;}
function drawCorpses(){if(!prefs.on||!prefs.corpses||!corpses.length)return;if(typeof room==='undefined'||room!==corpseRoom){corpses=[];stats.cleared++;return;}
 const now=T(),stay=low()?15:45,z=typeof zoom==='number'&&zoom>0?zoom:1;
 corpses=corpses.filter(c=>now-c.t0<(c.ash?ASH_STAY+2:stay+4));const scope=typeof ctx.scope==='function'?ctx.scope.bind(ctx):null;
 for(const c of corpses){const age=now-c.t0;if(age<0)continue;const q=project(c.x,c.y),hPx=Math.max(14,c.look.h*z),fade=c.ash?(age>ASH_STAY?1-(age-ASH_STAY)/2:clamp01(age/.4)):age>stay?1-(age-stay)/4:1;if(!(fade>0)||!q||!fin(q.x)||!fin(q.y))continue;
  const one=()=>{ctx.save();try{
   /* R1054 15세: 몸 사체 없이 옅은 재 자국만 */
   if(c.ash){sheet('pool',7,q.x-c.side*hPx*.06,q.y,hPx*.6,.42*fade,{squash:.38,flip:(c.seed&1)===1,filter:'brightness(.12) saturate(0)'});stats.corpseDraws++;return;}
   if(c.kind==='blood'){const grow=clamp01(age/.9);sheet('pool',Math.round(3+grow*4),q.x-c.side*hPx*.1,q.y,hPx*(.55+.35*grow),.78*fade,{squash:.42,flip:(c.seed&1)===1});
    if(c.lay)bodyLay(c.look,q.x,q.y,hPx,{side:c.side,fall:1,alpha:.95*fade,filter:'brightness(.68) saturate(1.2) contrast(1.06)'});
    else if(!baked(c,q,hPx,.97*fade))drawPieces(c.look,q.x,q.y,hPx,'blood',now-c.born,{holder:c.holder,seed:c.seed,alpha:.97*fade,filter:CORPSE_FILTER.blood});}
   else{/* 그을린 바닥 자국: 피 웅덩이 칸을 검게(몬스터 그림자는 R444 가 없앴으므로 shadow() 는 쓰지 않음) */
    sheet('pool',7,q.x-c.side*hPx*.1,q.y,hPx*.75,.6*fade,{squash:.4,flip:(c.seed&1)===1,filter:'brightness(.12) saturate(0)'});
    if(c.lay)bodyLay(c.look,q.x,q.y,hPx,{side:c.side,fall:1,alpha:.96*fade,filter:'brightness(.42) saturate(.35) contrast(1.12)'});
    else if(!baked(c,q,hPx,.97*fade))drawPieces(c.look,q.x,q.y,hPx,'fire',now-c.born,{holder:c.holder,seed:c.seed,alpha:.97*fade,filter:CORPSE_FILTER.fire});
    const glow=c.flame?clamp01(1-age/4.5):0;if(glow>0&&typeof texture==='function'&&typeof VFX!=='undefined'&&VFX.burnFlame){const fl=.75+.25*Math.sin(now*9+c.seed%7);
     texture(VFX.burnFlame,q.x-c.side*hPx*.12,q.y-hPx*.12,hPx*.5,hPx*.22,{alpha:.22*glow*fl*fade});}}
   stats.corpseDraws++;}catch(err){fail(err);}finally{ctx.restore();}};
  if(scope)scope({...ctx.owner,id:CORPSE_OWNER+c.uid,kind:'scene',x:c.x,y:c.y},one);else one();}}
function wrapObjective(){if(typeof drawObjective!=='function'||drawObjective.__r462)return typeof drawObjective==='function';const base=drawObjective;
 const w=function(...a){const r=base.apply(this,a);try{drawCorpses();}catch(err){fail(err);}return r;};w.__r462=true;try{drawObjective=w;}catch(_){}return true;}
// ---- 설치 ----------------------------------------------------------------------------------------------
let tries=0,ok=false;
function install(){try{const a=wrapDraws(),b=wrapBurn(),c=wrapObjective(),d=wrapHit();ok=a&&b&&c;void d;}catch(e){fail(e);}return ok;}
install();(function arm(){if(!ok&&++tries<80&&typeof setTimeout==='function')setTimeout(()=>{install();arm();},250);})();
try{if(typeof enterRegion==='function'){const base=enterRegion;enterRegion=function(...a){corpses=[];corpseRoom=null;return base.apply(this,a);};}}catch(e){fail(e);}
function set(p){prefs={...prefs,...p};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}}
// 설정 창: '몹 죽음 연출' — 찢김·터짐(기본) / 쓰러져 눕기(R462 원래). 다음 죽음부터 바뀐다(이미 남은 사체는 그대로).
try{if(typeof showSettings==='function'){const base=showSettings;showSettings=function(...a){const r=base.apply(this,a);try{const grid=document.querySelector('#panel .settings')||document.querySelector('.settings');
 if(grid&&!document.getElementById('r532DeathStyle')){const l=document.createElement('label'),s=document.createElement('select');s.id='r532DeathStyle';
  /* R1054 15세 정책: 찢김·눕기 고르기 없이 '어둠·재로 소멸' 하나(정책이 기본값) */
  const OPTS=A15()?[['ash','어둠·재로 소멸(15세)']]:[['gore','찢기고 터짐'],['lay','쓰러져 눕기']];
  for(const [v,t] of OPTS){const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o);}
  s.value=A15()?'ash':prefs.style==='lay'?'lay':'gore';s.onchange=()=>{if(!A15())set({style:s.value==='lay'?'lay':'gore'});};l.appendChild(document.createTextNode('몹 죽음 연출 '));l.appendChild(s);grid.appendChild(l);}}catch(e){fail(e);}return r;};}}catch(e){fail(e);}
// R690: 이 몹의 죽음을 R462 가 맡는가(그렇다면 R91 공용 잔해·파편, R165 연기는 겹치지 않게 건너뜀)
function owns(e){try{return !!(prefs.on&&e&&typeof e==='object'&&!major(e)&&looks.has(e.id));}catch(_){return false;}}
window.__STORYWORLD_MOB_DEATH_R462__=Object.freeze({revision:REV,drawnLookH,matchDeathH,set,kindOf,owns,corpseOwner:CORPSE_OWNER,shards,shardBox,pieceAt,
 lookOf:id=>{const l=looks.get(id);return l?{...l}:null;},fireZones:FIRE_ZONES,isFireSource:src=>fireWindow(src)>0,
 inspect:()=>({revision:REV,installed:ok,prefs:{...prefs},style:style(),age15:A15(),corpses:corpses.length,corpsesBurning:corpses.filter(c=>c.flame&&T()-c.t0>=0&&T()-c.t0<4.5).length,fireZones:[...FIRE_ZONES],fireTracked:fireHits.size,atlasCache:atlasCache.size,stats:{...stats},lastError})});
})();
