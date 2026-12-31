// R600 — 무한 생존 모드(사용자 2026-11-10 03:51Z "픽셀모드 삭제하고 그자리에 무한뱀서류모드 추가해서 넓은 직사각형공간(스토리모드 맵크기)안에
//  서사순서대로 맵과 몹들이나오고 스킬업그레이등은 로그라이크느낌으로 3개의제안지 떠서 선택해서 강화하는걸로 길잡이는 없고 반자동은 있음
//  기본적으로 음성서사나오고 그서사 나오는동안에 6-7초정도 추가해서 몹이계속생성되게 보스서사음성나오면 보스등장하고 맵중앙에서 뱀서류처럼 플레이
//  그리고 모든적섬멸되면 다음맵으로 자동으로 전환되고 다시 중앙에서 시작 무한반복 우선은 스토리모드까지구현",
//  03:53Z "무한생존모드 중앙에 정화코어 둬서 정화코어도 지켜야 되는걸로 정화코어는 간단한 정화공격을 하고 정화코어도 강화가능하게
//  그리고 적을 처치하면 정화코어 체력이 회복되게끔 기본적인 정화코어 채력재생등 기본스펙도 있고 정화코어는 중앙에 고정되어있음 다른건 유명 뱀서류 규칙 따라서").
//
//  · 입구: 처음 화면의 '픽셀 모드로 시작' 자리에 '무한 생존으로 시작'. 영웅을 고르면 바로 첫 전투 지역에서 시작한다.
//  · 무대: 스토리 모드 전투 지역(쉼터 제외, 서사 순서 = regions 의 index 순) 하나하나를 빌린다. 그 지역의 바닥·벽 그림(테마)과 몹·보스 그림을 쓰고,
//    지형은 그 지역 지도와 같은 크기(bounds)의 넓은 직사각형 하나로 바꾼다(벽은 테두리만). 영웅은 맵 중앙(정화 코어 바로 아래)에서 시작한다.
//  · 정화 코어: 맵 중앙에 고정. 체력·초당 재생·처치 회복(적을 잡으면 회복)·정화 공격(가까운 적을 일정 간격으로 맞힘)이 있고, 3택 강화로 키운다.
//    일부 적은 코어를 노리고 걸어가 붙어서 코어를 깎는다. 코어가 부서지거나 영웅이 쓰러지면 그 판이 끝난다(결과 창 → 다시 도전 / 처음 화면).
//  · 서사: 그 지역의 보스 전 서사('pre', 없으면 본문)를 녹음 음성(R381, 없으면 브라우저 음성, 그것도 없으면 글 길이만큼)과 자막으로 흘린다.
//    서사가 나오는 동안 + 6.5초 동안 몹이 계속 나온다. 그 몹을 다 잡으면 보스 서사('post')가 나오면서 보스(없으면 중간보스)가 등장하고,
//    보스 서사 동안 + 6.5초 동안 몹이 더 나온다. 모든 적을 섬멸하면 남은 경험치 조각을 모두 끌어오고 다음 지역으로 자동 전환, 다시 중앙에서 시작.
//    마지막 지역 다음은 처음 지역으로 돌아가 한 바퀴(회차)마다 적이 단단해지며 끝없이 이어진다. 이번 범위는 스토리 모드까지(사몽·사몽역행·DLC 제외).
//  · 뱀서류 일반 규칙: 화면 밖 고리에서 몰려오는 적, 시간이 갈수록 늘어나는 물량(상한 있음), 처치 → 경험치 조각 → 가까이 가면 끌려와 흡수,
//    레벨이 오르면 게임을 멈추고 강화 제안 3개 중 하나를 고른다(영웅 재능·고유 기술·고유 패시브 + 정화 코어 강화). 길잡이는 없고 반자동(자동 공격)은 켜진 채 시작한다.
//  · 이 모드는 저장하지 않는다(기존 저장 슬롯·스토리 진행을 건드리지 않음). 판정·그림·서사 글·영웅 스킬은 엔진 것을 그대로 부른다.
//  끄기: 없음(처음 화면에서 고르지 않으면 아무것도 바꾸지 않는다). 서사 트랙(R890): 생존 중 위쪽 「서사」 단추, localStorage storyworld.r600.survival {"track":"combat"} → 음성 없이 짧은 자막(옛 {"voice":false} 도 같음).
(()=>{'use strict';
if(window.__STORYWORLD_SURVIVAL_R600__)return;
const REV='R600-survival-1',KEY='storyworld.r600.survival';
const TAIL=6.5,CLEAR_WAIT=2.2,RING=[10,15],GEM_PULL=2.8,GEM_TAKE=.75,GEM_CAP=220,CPS=6.8,GAP=.55,NO_TEXT_SECS=35;
// R1181(사용자 2026-11-18 "렉개선및 모바일최적화는?"): 조각 한 장 = 메시 하나 = 그리기 호출 한 번이라, 바닥에 쌓인 조각(최대 220)이 휴대폰 그리기 호출의 절반 가까이였다
//  (헤드리스 844×390 무한생존: 프레임당 약 400번 중 186번). 저사양(휴대폰·lowFx)에서 화면 안 조각이 GEM_THIN_MIN 을 넘으면 화면 칸(조각 폭의 절반)마다 첫 조각만 그린다.
//  거의 겹친 조각만 빠져 무더기 모양은 그대로, 줍기·경험치·저장은 그대로(그리기만). pts=[{x,y}] 화면 좌표 → 그릴 번호(오름차순).
const GEM_THIN_MIN=40;
// R1181: R266 '배우 먼저'는 조형물을 drawObjective 뒤에 먼저 그리고 깊이순 차례는 건너뛰는데, 이 파일의 drawProp 감싸기가 그 바깥이라
//  정화 구슬(구슬·빛줄기·체력 막대·조각·꼬리)을 한 프레임에 두 번 그렸다(조각 메시 2배). 미리 그리기 차례는 건너뛰고 깊이순 한 번만 그린다(보이는 위층과 같음).
const prePass=()=>{try{return !!window.__STORYWORLD_PERF_GROUPS_R266__?.prePassing?.();}catch(_){return false;}};
//  끄기: localStorage storyworld.r1181.gemThin = "off" (휴대폰에서도 조각을 모두 그림).
const gemThinOn=()=>{try{return localStorage.getItem('storyworld.r1181.gemThin')!=='off';}catch(_){return true;}};
function gemThin(pts,cell){if(!Array.isArray(pts))return [];const ok=[];for(let i=0;i<pts.length;i++){const p=pts[i];if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))ok.push(i);}
 if(ok.length<=GEM_THIN_MIN)return ok;const c=Number.isFinite(cell)&&cell>0?cell:4,seen=new Set(),out=[];
 for(const i of ok){const k=Math.floor(pts[i].x/c)*65536+Math.floor(pts[i].y/c);if(seen.has(k))continue;seen.add(k);out.push(i);}return out;}
const ORB='assets/r163/pixelfx/core-orb-teal.webp',GEM='assets/r106/fx/shard.webp';
/* Dots CX-0065V r1 시트(11-10 채택) — 코어 4상태(평상·피격·위급·파괴, 칸 256×320, 받침 바닥 (128,300)), 빛줄기(512×48, 왼쪽 끝 (0,24)), 시작·명중 섬광(64×64), 경험 조각(32×48, (16,45))·흡수 꼬리. 모두 12.5fps. 고리 3종은 r2 대기라 아직 코드 점선 고리 */
const DOT='assets/r600/dots/',SH={idle:{p:DOT+'sv-core-01.webp',n:24,w:256,h:320,loop:1},hit:{p:DOT+'sv-core-02.webp',n:8,w:256,h:320},crit:{p:DOT+'sv-core-03.webp',n:24,w:256,h:320,loop:1},die:{p:DOT+'sv-core-04.webp',n:12,w:256,h:320},beam:{p:DOT+'sv-beam-01.webp',n:24,w:512,h:48,loop:1},bstart:{p:DOT+'sv-beam-start.webp',n:8,w:64,h:64},bhit:{p:DOT+'sv-beam-hit.webp',n:8,w:64,h:64},gem:{p:DOT+'sv-gem-01.webp',n:12,w:32,h:48,loop:1},tail:{p:DOT+'sv-gem-tail.webp',n:8,w:32,h:48}},FPS=12.5;
const imageAt=path=>{const im=G(()=>readyImage(path),null)?.image;return im&&(im.naturalWidth||im.width)>0?im:null;};
const sheetImg=k=>imageAt(SH[k].p);
const sheetFrame=(k,age,fps=FPS)=>{const d=SH[k],f=Math.floor(Math.max(0,age)*fps);return d.loop?f%d.n:Math.min(d.n-1,f);};
// Each lossless beam page holds 4 × 3 original cells and fits the WebGL2 minimum texture limit.
const BEAM_PAGES=['assets/sw0011/beam-0.webp','assets/sw0011/beam-1.webp'];
const BEAM_PAGE_COLUMNS=4,BEAM_PAGE_CELLS=12;
const beamCells=Array.from({length:SH.beam.n},(_,i)=>{
 const cell=i%BEAM_PAGE_CELLS;
 return {path:BEAM_PAGES[Math.floor(i/BEAM_PAGE_CELLS)],x:(cell%BEAM_PAGE_COLUMNS)*SH.beam.w,y:Math.floor(cell/BEAM_PAGE_COLUMNS)*SH.beam.h};
});
function survivalSheets(maxTextureSize){
 const pagedBeam=!(maxTextureSize>=SH.beam.w*SH.beam.n);
 const paths=Object.values(SH).flatMap(sheet=>sheet===SH.beam&&pagedBeam?BEAM_PAGES:[sheet.p]);
 return {pagedBeam,paths};
}
// R890 서사 두 트랙(사용자 11-12 06:59Z): '스토리 음미' = 녹음 음성+자막(기본), '전투 집중' = 음성 없이 짧은 자막. 서사 글·순서·웨이브 길이(narrMinEnd, 문장 길이 기준)는 그대로.
const TRACKS=Object.freeze({story:Object.freeze({name:'스토리 음미',voice:true,compact:false}),combat:Object.freeze({name:'전투 집중',voice:false,compact:true})});
function trackOf(s){if(s&&Object.prototype.hasOwnProperty.call(TRACKS,s.track))return s.track;if(s&&s.track===undefined&&s.voice===false)return 'combat';return 'story';}
let prefs={voice:true,track:'story'};try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');prefs.track=trackOf(s);prefs.voice=TRACKS[prefs.track].voice;}catch(_){}
const stats={starts:0,stages:0,spawned:0,bosses:0,kills:0,gems:0,levels:0,choices:0,coreHits:0,coreShots:0,clears:0,loops:0,deaths:0,coreLost:0,saveBlocked:0,errors:0,coreLabel:0};let lastError=null,coreLabelText='';
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// R1006: 스토리 56지역 뒤 사몽 16장(survival-samong-r1006.js). 단계 id 'sm1006:키' → 그 장의 바탕 지역(host)·기증 몹·원문 구간·제목. 없으면 예전 그대로.
const EXT=()=>G(()=>window.__STORYWORLD_SURVIVAL_SAMONG_R1006__,null);
const extOf=id=>{const X=EXT();return X&&typeof X.stage==='function'?G(()=>X.stage(id),null):null;};
const extIds=()=>{const X=EXT();const a=X&&typeof X.ids==='function'?G(()=>X.ids(),[]):[];return Array.isArray(a)?a.filter(x=>typeof x==='string'&&!!extOf(x)):[];};
// R1430 본진 방어전(survival-wings-r1430.js): 켜고 시작한 혼자 판에서만. 물결·둥지·사냥터·동 포탈 일기토는 그 파일이 돌리고, 여기서는 고리만 연다. 없거나 꺼져 있으면 예전 그대로.
const WG=()=>G(()=>window.__STORYWORLD_SURVIVAL_WINGS_R1430__,null);
/* R1430(12-07 사용자 "본진 방어전은 기본 무한생존모드 … 멀티도 되고"): 혼자·멀티 방장이 본진 물결을 돌린다(wingsOn). 손님은 받아 그리기만 한다(wingsShow). */
const wingsOn=()=>!!(S&&S.active&&S.wingsR1430===true&&!S.guest&&WG());
const wingsShow=()=>!!(S&&S.active&&S.wingsR1430===true&&WG());
const wingsDuel=()=>wingsOn()&&G(()=>room.survivalR600.duelR1430===true,false);
const extHandoff=()=>{const X=EXT();return !!(X&&typeof X.handoff==='function'&&G(()=>X.handoff(S.ids[S.i],{loop:S.loop,kills:S.kills,i:S.i}),false)===true);};

// ── 순수 함수(QA 가 CPU 에서 부른다) ──
// 스토리 모드 전투 지역을 서사 순서대로(쉼터·사몽 층 제외).
function stageIds(list){return (list||[]).filter(r=>r&&r.id&&!r.safe&&r.layer!=='DREAM').slice().sort((a,b)=>(+a.index||0)-(+b.index||0)).map(r=>r.id);}
// 지도 크기(bounds) 그대로의 직사각형 바닥. 테두리 한 칸은 벽 자리.
function arena(bounds){const b=Array.isArray(bounds)&&bounds.length===4&&bounds.every(Number.isFinite)?bounds:[0,0,60,60];
 const x0=Math.floor(b[0])+1,y0=Math.floor(b[1])+1,x1=Math.max(x0+8,Math.ceil(b[2])-1),y1=Math.max(y0+8,Math.ceil(b[3])-1);
 return {x0,y0,x1,y1,w:x1-x0,h:y1-y0,cx:(x0+x1)/2,cy:(y0+y1)/2,bounds:[x0-1,y0-1,x1+1,y1+1]};}
// 몹이 나오는 때: 서사가 흐르는 동안 + 끝난 뒤 TAIL 초.
function spawning(st,now){if(!st)return false;if(st.narrating)return true;return Number.isFinite(st.narrEndAt)&&now<st.narrEndAt+TAIL;}
// 단계 넘기기: 'pre' → (보스 서사가 있거나 보스가 있으면) 'boss' → 'clear'.
function nextPhase(phase,hasBossPart){return phase==='pre'?(hasBossPart?'boss':'clear'):phase==='boss'?'clear':'clear';}
// 다음 지역(끝나면 처음으로, 회차 +1).
function advance(i,loop,n){if(!(n>0))return {i:0,loop};return i+1>=n?{i:0,loop:loop+1}:{i:i+1,loop};}
// 화면에 함께 있을 수 있는 몹 수: 처음 16 → 시간과 지역 순서로 늘고, 상한(PC 48·모바일/저사양 30).
function cap(sec,idx,low,diff){const top=low?30:48;return Math.round(clamp((16+sec/6+idx*.6)*diffOf(diff).cap,10,top));}
// 몹 체력 배율: 지역 순서와 회차로 오른다.
function hpMul(idx,loop,diff){return (1+idx*.045)*(1+.6*loop)*diffOf(diff).hp;}
// R1520 일반 몹 체력 곡선 완화(사용자 12-21): 처음 지역 ×1.5 → 71번째 이후 ×0.7 로 직선. 일반 몹(정예 제외) 체력에만 곱한다(보스 체력은 hpMul 기준 그대로). 스토리는 mob-curve-r1520.js 가 같은 식.
function mobCurve(idx){const t=Number.isFinite(+idx)?Math.min(1,Math.max(0,+idx/71)):0;return 1.5-.8*t;}
// R850 밸런스: 보스·중간보스 체력은 원래 체력과 상관없이 영웅 공격력 기준(보스 ×100, 중간보스 ×50)에 지역·회차·난이도 배율을 곱한다.
//  실측(헤드리스, 환도, 보통): 예전엔 원래 체력(약 1,100)에 묶여 대부분 1~2초에 죽고 원래 체력이 큰 집도의만 13초 → 보스 약 15~30초·중간보스 약 5~18초(영웅 셋, 봇이 붙어 때릴 때).
//  일반몹의 기본 피해는 ×.7, 정예는 ×1. 보스와 같은 단계 곡선을 적용한다.
const BOSS_HP=Object.freeze({boss:100,mid:50});
// R962: 코어 빛줄기 타격 출처 — 영웅 타격이 아니다(friendly:false·sourceHero). 출처가 없으면 조종 영웅의 타격 확률 패시브(라우렌·미카엘라·네온)와 영웅 광역(R118)이 코어 타격으로 발동했다.
const coreSrc=()=>({kind:'r600-core-beam',friendly:false,owner:'core',sourceHero:'r600-core',r600Core:true});/* 타격마다 새 객체: 다른 덧씌우기가 출처에 표식을 적는다 */
// 첫 다섯 지역은 기존 난이도. 이후 한 지역마다 4%, 후반에는 2.5%씩 기본 피해를 더한다.
// 다음 회차는 이전 회차의 후반 강도로 시작한다. 적 수와 보스 체력·초당 피해 한도는 별개다.
function stageDmg(idx,loop,diff){
 const stage=Math.max(0,idx||0);
 const gain=.015*Math.min(stage,4)+.04*clamp(stage-4,0,16)+.025*clamp(stage-20,0,40);
 const fullLapGain=.015*4+.04*16+.025*40;
 return Math.min(3.5,1+gain+Math.max(0,loop||0)*fullLapGain)*diffOf(diff).dmg;
}
// 보스 체력 기준 공격력은 지역 동안의 이동 평균(약 20초) — 순간 강화(버프)가 켜진 때 보스가 나오면 체력이 튀던 것(실측 서하 141↔96)을 누른다.
function smoothAtk(avg,a,dt){if(!(a>0))return avg;if(!(avg>0))return a;return avg+(a-avg)*Math.min(1,Math.max(0,dt)/20);}
// R960 보스 체력 하한(사용자 11-12 '보스몹 체력 최소 그맵의 일반몹 66배'): 보스·중간보스 체력 >= 66 × 같은 지역·회차·난이도의 일반몹 체력.
//  일반몹 체력 = 공격력×1.25×hpMul(정예는 ×6). 예전 중간보스(×50)는 일반몹의 40배라 하한으로 올라가고, 보스(×100 = 80배)는 그대로다. mobAtk 는 보스가 나오는 순간의 실제 공격력(순간 강화 중이면 몹도 그만큼 단단해짐).
const BOSS_MIN_MULT=66;
function mobHp(idx,loop,diff,atk,elite){return Math.max(1,Math.round(Math.max(8,+atk||0)*(elite?6:1.25)*hpMul(idx,loop,diff)));}
// R960 보스 초당 피해 상한(사용자 11-12 '보스는 1초에 최대 체력의 6% 이상 데미지가 입지 않음'): 보스 몸의 hp 를 접근자로 잠가, hitEnemy 를 몇 겹 감싸든(패시브·연쇄 번개) 직접 hp 를 깎든
//  모든 감소가 '최근 1초 슬라이딩 창'의 예산(최대 체력 6%)을 거친다. 치유(올리는 값)는 막지 않고, 마지막 체력이 예산보다 작으면 그대로 죽을 수 있다. 생존 보스(bossIn)에만 건다 — 스토리 모드는 그대로.
const BOSS_DPS_CAP=.06,BOSS_DPS_WIN=1;
function guardBossHp(e,nowFn,frac){let v=+e.hp;const cap=(frac>0&&frac<=1?+frac:BOSS_DPS_CAP)*(e.maxHp>0?e.maxHp:v),hits=[];/* R1430: frac = 초당 상한 비율(안 주면 보스 6%) — 출현 둥지는 12% */
 Object.defineProperty(e,'hp',{configurable:true,enumerable:true,get(){return v;},set(n){n=+n;if(!Number.isFinite(n))return;if(n>=v){v=n;return;}
  const now=nowFn();while(hits.length&&hits[0].t<=now-BOSS_DPS_WIN)hits.shift();let used=0;for(const h of hits)used+=h.d;
  const want=v-n;/* R1014: 아주 작은 감소(<=1e-6)는 예산과 상관없이 그대로 — 엔진 중간보스 단계 문턱이 '문턱까지만' 깎으라고 넘긴 7e-12 같은 값을 버리면 체력이 문턱 위에 영영 걸렸다 */
  if(want<=1e-6){v=n;return;}
  const d=Math.min(want,Math.max(0,cap*(frac?1:G(()=>window.__STORYWORLD_SELF_RECOVERY_R2100__.bossCap(e),1))/* R2100: 자아 회복도가 모자라면 상한도 좁아진다 */-used));if(d>1e-9){hits.push({t:now,d});v=want-d<1e-6?n:v-d;/* R1014: 예산이 요청보다 소수 오차만큼만 모자라면 요청값 그대로(6% 다섯 번 = 70% 문턱에 소수 찌꺼기가 남던 것) */}}});}
function bossStats(idx,loop,diff,atk,major,dmg,mobAtk){const a=Math.max(8,+atk||0),base=Math.round(a*(major?BOSS_HP.boss:BOSS_HP.mid)*hpMul(idx,loop,diff)),floor=BOSS_MIN_MULT*mobHp(idx,loop,diff,Math.max(a,+mobAtk||0),false);return {hp:Math.max(1,base,floor),floor,dmg:(+dmg>0?+dmg:8)*stageDmg(idx,loop,diff)};}
// R1135 동시 보스 수(사용자 2026-11-18 01:24Z "생존모드 이지 노멀 하드 헬 고르는거 보스들 1,2,3,6마리 나오게 해줘" + "그에 맞게 밸런스도 조절해주고").
//  보스·중간보스가 나오는 때·종류는 그대로, 같은 보스를 난이도별 마릿수만큼 한꺼번에 낸다(쉬움1·보통2·어려움3·악몽6).
//  한 마리 체력(hp)·피해(dmg) 배율을 낮춰 합계가 마릿수만큼 뛰지 않게 한다(체력 합계 = 1마리의 1·1.7·2.1·3배). 여러 마리일 때 R960 '일반몹 66배' 하한은 적용하지 않는다(사용자 11-18 02:12Z 허락). 1마리 값은 bossStats 그대로(하한 포함).
//  보스 처치 코어 회복(1마리 15배)은 마릿수로 나눠 합계를 유지한다. 쉬움(1마리)은 예전 값 그대로.
const BOSS_PLAN=Object.freeze({easy:Object.freeze({n:1,hp:1,dmg:1}),normal:Object.freeze({n:2,hp:.85,dmg:.8}),hard:Object.freeze({n:3,hp:.7,dmg:.68}),nightmare:Object.freeze({n:6,hp:.5,dmg:.5})});
function bossPlan(d){const p=Object.prototype.hasOwnProperty.call(BOSS_PLAN,d)?BOSS_PLAN[d]:BOSS_PLAN.normal;return {n:p.n,hp:p.hp,dmg:p.dmg,heal:15/p.n};}
function bossShare(B,d,floor){const p=bossPlan(d);if(p.n<=1)return {hp:B.hp,dmg:B.dmg};/* floor 는 받기만 하고 쓰지 않는다(사용자 11-18 02:12Z '일반몹의 66배 이상 이거 깨도 됨') */
 return {hp:Math.max(1,Math.round(B.hp*p.hp)),dmg:B.dmg*p.dmg};}
// 보스 자리: 영웅 둘레 고리(min~max)에 마릿수만큼 고르게 나눠, 서로 2.5칸 이상 떨어지게(화면 겹침 방지). ok(q) 가 거르는 칸(막힘·영웅 바로 옆)은 피하고,
//  끝내 못 찾으면 경기장 격자에서 가까운 빈 곳 → 그래도 없으면 막힘을 무시하고 떨어진 곳.
const BOSS_GAP=2.5;
function bossSpots(c,n,A,min,max,ok,rng=Math.random){const out=[],far=q=>out.every(o=>Math.hypot(o.x-q.x,o.y-q.y)>=BOSS_GAP),cl=(x,y)=>({x:clamp(x,A.x0+.8,A.x1-.8),y:clamp(y,A.y0+.8,A.y1-.8)}),good=q=>{try{return !!ok(q);}catch(_){return false;}};
 const a0=rng()*Math.PI*2;let grid=null;
 for(let k=0;k<n;k++){let got=null;
  for(let t=0;t<40&&!got;t++){const a=t<10?a0+(k+(t?(rng()-.5)*.8:0))*Math.PI*2/n:rng()*Math.PI*2,d=(t<20?min+rng()*(max-min):min*.6+rng()*(max*1.6-min*.6)),q=cl(c.x+Math.cos(a)*d,c.y+Math.sin(a)*d);if(far(q)&&good(q))got=q;}
  if(!got){if(!grid){grid=[];for(let y=A.y0+.8;y<=A.y1-.8;y+=BOSS_GAP+.1)for(let x=A.x0+.8;x<=A.x1-.8;x+=BOSS_GAP+.1)grid.push({x,y});grid.sort((p,q)=>Math.abs(Math.hypot(p.x-c.x,p.y-c.y)-min)-Math.abs(Math.hypot(q.x-c.x,q.y-c.y)-min));}
   got=grid.find(q=>far(q)&&good(q))||grid.find(far)||cl(c.x+k*BOSS_GAP,c.y);}
  out.push(got);}
 return out;}
function mobDamage(dmg,elite,idx,loop,diff){return (+dmg>0?+dmg:8)*(elite?1:.7)*stageDmg(idx,loop,diff);}
// R701 난이도: 몹 체력(hp)·동시 몹 수(cap)·몹이 주는 피해(dmg)·경험치(xp) 배율. 보통=1. 어려울수록 경험치는 조금 덜 준다.
const DIFFS=Object.freeze({easy:Object.freeze({name:'쉬움',text:'몹이 약하고 적게 나옵니다. 이야기를 따라가며 버티는 데 맞춰져 있습니다.',hp:.75,cap:.8,dmg:.7,xp:1.2}),
 normal:Object.freeze({name:'보통',text:'기본 균형입니다.',hp:1,cap:1,dmg:1,xp:1}),
 hard:Object.freeze({name:'어려움',text:'몹이 단단하고 많으며 더 아프게 때립니다. 강화 선택이 중요해집니다.',hp:1.35,cap:1.15,dmg:1.3,xp:.9}),
 nightmare:Object.freeze({name:'악몽',text:'몹이 매우 단단하고 빽빽하게 몰려옵니다. 코어가 오래 버티지 못합니다.',hp:1.8,cap:1.3,dmg:1.6,xp:.8})});
const diffOf=id=>Object.prototype.hasOwnProperty.call(DIFFS,id)?DIFFS[id]:DIFFS.normal;
// R701 강화 창: 레벨이 올라도 창은 77초(전투가 실제로 흐른 시간)마다 한 번만 뜨고, 그사이 쌓인 강화를 그 한 창에서 한꺼번에 고른다(창 하나에 최대 WINDOW_MAX 번, 남으면 다음 창).
const CHOICE_EVERY=77,WINDOW_MAX=10;
function choiceDue(playT,lastIdx,queued){const t=+playT;if(!(t>=0))return {due:false,idx:Math.max(0,Math.floor(+lastIdx)||0)};const last=Math.max(0,Math.floor(+lastIdx)||0),idx=Math.max(last,Math.floor(t/CHOICE_EVERY));return {due:idx>last&&(+queued||0)>0,idx};}
function windowPicks(q){const k=Math.floor(+q);return k>0?Math.min(k,WINDOW_MAX):0;}
// 생존 경험치: 이 게임은 처치로 레벨이 오르지 않는다(R62 '지도 완료마다 한 레벨' 규칙) → 생존 모드는 자기 경험치·레벨로 3택을 연다.
//  처치 경험치(엔진 값 12+장×3)를 조각으로 떨어뜨리고, 레벨 n → n+1 에 30+22n 이 든다(처음은 4~5마리, 10레벨쯤 20마리 남짓).
const xpNeed=lv=>30+22*Math.max(1,Math.floor(+lv||1));
function levelUps(xp,lv,add){let x=Math.max(0,+xp||0)+Math.max(0,+add||0),l=Math.max(1,Math.floor(+lv||1)),ups=0;while(x>=xpNeed(l)&&ups<50){x-=xpNeed(l);l++;ups++;}return {lv:l,xp:x,ups};}
// 정화 코어 기본값과 강화.
const CORE0=Object.freeze({max:900,regen:3,heal:4,dmg:1,rate:1.6,range:5.5,shots:1});
const CORE_UPS=Object.freeze([
 {id:'coreMax',name:'정화 코어 · 두꺼운 껍질',text:'코어 최대 체력 +30%, 늘어난 만큼 회복.',max:8},
 {id:'coreRegen',name:'정화 코어 · 맑은 숨',text:'코어 초당 재생 +2.',max:8},
 {id:'coreHeal',name:'정화 코어 · 되돌아오는 빛',text:'적 하나를 처치할 때 코어 회복 +3.',max:6},
 {id:'coreDmg',name:'정화 코어 · 짙은 정화',text:'코어 정화 공격 위력 +35%.',max:8},
 {id:'coreRate',name:'정화 코어 · 잦은 맥박',text:'코어 정화 공격 간격 12% 감소.',max:6},
 {id:'coreRange',name:'정화 코어 · 넓은 빛',text:'코어 정화 공격 사거리 +1칸.',max:5},
 {id:'coreShots',name:'정화 코어 · 갈래 빛',text:'코어가 한 번에 맞히는 적 +1.',max:4}]);
function coreStats(lv){const k=id=>Math.max(0,Math.floor(+(lv&&lv[id])||0));
 return {max:Math.round(CORE0.max*(1+.3*k('coreMax'))),regen:CORE0.regen+2*k('coreRegen'),heal:CORE0.heal+3*k('coreHeal'),dmg:CORE0.dmg*(1+.35*k('coreDmg')),
  rate:CORE0.rate*Math.pow(.88,k('coreRate')),range:CORE0.range+k('coreRange'),shots:CORE0.shots+k('coreShots')};}
// 3택 고르기: 최대 단계가 아닌 것 중에서 서로 다른 셋(rng 로 섞음). 고를 게 없으면 '회복'.
function pickThree(pool,rng=Math.random){const open=(pool||[]).filter(o=>o&&!(o.level>=o.max));for(let i=open.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[open[i],open[j]]=[open[j],open[i]];}
 const out=open.slice(0,3);if(!out.length)out.push({id:'mend',name:'정화의 쉼',text:'영웅과 코어 체력을 40% 회복.',max:Infinity,level:0,kind:'mend'});return out;}
// 문장 나누기(R370 과 같은 규칙 — 녹음 음성 id 가 이 문장 그대로의 해시라 같아야 한다).
function sentences(text){const P=G(()=>window.__STORYWORLD_CINEMA_MODE_R370__.pure,null);if(P&&typeof P.sentences==='function')return P.sentences(text).map(s=>s.text);
 const out=[];String(text||'').split(/\n\s*\n/).forEach(para=>{const p=para.replace(/\s+/g,' ').trim();if(!p)return;for(const raw of(p.match(/[^.?!…。]+(?:[.?!…。]+["”’」』)]*|$)/g)||[p])){const t=raw.trim();if(t)out.push(t);}});return out;}

// ── 상태 ──
let tainted=false;/* 생존 판이 엔진 진행을 새 게임으로 바꿔 놓았으니, 스토리를 다시 불러오거나 새로 시작하기 전까지는 저장하지 않는다 */
let inHitR600=0,S=null,pending=false,stageRoom=null,entering=0,hudAt=0,inKill=false,beams=[],gems=[],tails=[],choosing=false,choiceQ=0,pickRem=0,pickedDiff='normal';
const fresh=(hero,diff)=>({active:true,hero,diff:diffOf(diff)===DIFFS[diff]?diff:'normal',playT:0,choiceIdx:0,i:0,loop:0,ids:[...stageIds(G(()=>regions,[])),...extIds()],phase:'pre',narrating:false,narrEndAt:NaN,stageAt:0,bossUp:false,clearAt:NaN,
 kills:0,stageKills:0,serial:0,xp:0,lv:1,core:{lv:{},hp:CORE0.max,cd:1,hitAt:-9},taken:{},over:false,best:0,startWall:Date.now()});
const live=()=>!!S&&S.active&&G(()=>started,false)&&!!G(()=>player,null);
const here=()=>live()&&!!stageRoom&&G(()=>room,null)===stageRoom;
const living=e=>e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead';
/* R1149 멀티플레이(survival-coop-r1149.js): 방장이 생존 단계를 돌리고 손님은 같은 무대(지형·정화 코어·조각)를 받아 그리기만 한다.
   혼자일 때는 아래 도우미가 모두 예전 값(조종 영웅 하나, 배수 1)을 돌려준다. */
const MP=()=>G(()=>window.__STORYWORLD_SURVIVAL_COOP_R1149__,null);
const mpHost=()=>{const M=MP();return !!(M&&S&&!S.guest&&G(()=>M.active()&&M.role()==='host',false));};
const mpAlive=()=>{const a=G(()=>MP().alive(),[]);return Array.isArray(a)?a.filter(p=>p&&p.hp>0):[];};
const heroes=()=>{if(!mpHost())return [player];const a=mpAlive();return a.length?a:[player];};
const heroDist=q=>{let d=Infinity;for(const p of heroes()){const v=Math.hypot(q.x-p.x,q.y-p.y);if(v<d)d=v;}return d;};
const anchor=()=>{const a=heroes();return a[Math.floor(Math.random()*a.length)]||player;};
const eachHero=fn=>{if(!mpHost()){fn();return;}const M=MP();if(!(G(()=>M.eachActor(fn),0)>0))fn();};
function mpScale(e){const k=mpHost()?Math.max(1,+G(()=>MP().hpScale(),1)||1):1;e.r1149BaseHp=e.maxHp;e.r1149Scale=k;if(k>1)e.maxHp=e.hp=G(()=>MP().pure.scaleHp(e.maxHp,k),e.maxHp);}
const low=()=>G(()=>!!settings.lowFx,false)||G(()=>matchMedia('(pointer:coarse)').matches,false);
const CS=()=>coreStats(S?.core?.lv);

// ── 서사(자막 + 녹음 음성) ──
const N={q:[],cur:null,gen:0,timer:null};
function narrPlaying(){return !!N.cur||N.q.length>0;}
function narrStop(){N.gen++;N.q.length=0;N.cur=null;clearTimeout(N.timer);N.timer=null;try{window.__STORYWORLD_VOICE_R381__?.stop?.();}catch(_){}try{speechSynthesis.cancel();}catch(_){}subs(null);}
function narrPlay(scenes,opt){const list=[],noTts=!!opt?.noTts;for(const s of scenes||[]){const narr=String(s?.narrator||'').replace(/[〈〉<>]/g,'').trim();for(const t of sentences(s?.text))list.push(noTts?{text:t,narr,noTts}:{text:t,narr});}
 if(S&&list.length){let sum=0;for(const x of list)sum+=Math.max(1.2,x.text.length/CPS)+GAP;S.narrMinEnd=Math.max(S.narrMinEnd||0,G(()=>time,0))+sum;}
 N.q.push(...list);if(!N.cur&&!N.timer)narrNext();return list.length;}
function applyTrack(){prefs.voice=TRACKS[prefs.track].voice;try{if(!prefs.voice){window.__STORYWORLD_VOICE_R381__?.stop?.();try{speechSynthesis.cancel();}catch(_){}
  if(N.cur){N.q.unshift(N.cur);N.gen++;N.cur=null;clearTimeout(N.timer);N.timer=setTimeout(narrNext,0);}}/* 읽던 문장은 음성 없이 자막으로 다시 띄운다(내용이 빠지지 않게) */}catch(e){fail(e);}
 try{subsEl?.classList.toggle('compact',!!TRACKS[prefs.track].compact);}catch(_){}trackBtn();}
function setTrack(t){if(!Object.prototype.hasOwnProperty.call(TRACKS,t))return prefs.track;prefs.track=t;try{localStorage.setItem(KEY,JSON.stringify({track:t,voice:TRACKS[t].voice}));}catch(_){}applyTrack();return t;}
// 효과음·배경음 토글(사용자 11-12 07:22Z "무한생존모드에서도 효과음이나 배경음 키고 끄는거 자유롭게") — 엔진 설정(settings.sound·music, 설정 창의 같은 칸)을 그대로 바꾼다.
function toggleAudio(k){if(k!=='sound'&&k!=='music')return null;settings[k]=!settings[k];if(k==='sound'&&!settings.sound){try{stopEffects();}catch(_){}}
 try{toast?.((k==='sound'?'효과음 ':'배경음 ')+(settings[k]?'켬':'끔'),1.6);}catch(_){}trackBtn();return settings[k];}
function audioBtn(n,id,k,label,before){let b=document.getElementById(id);if(!b){b=document.createElement('button');b.id=id;b.type='button';b.onclick=()=>{try{toggleAudio(k);}catch(e){fail(e);}};n.insertBefore(b,before||n.firstChild);}
 const on=!!G(()=>settings[k],true);if(b.textContent!==label)b.textContent=label;b.classList.toggle('r890Off',!on);b.setAttribute('aria-pressed',on?'true':'false');b.title=label+' '+(on?'켜짐 — 눌러서 끄기':'꺼짐 — 눌러서 켜기');return b;}
// 위쪽 단추 줄 '서사' 토글(길잡이 단추처럼 화면에 바로 보임) — 생존 안에서만. 첫 지역에서 한 번 알림.
function trackBtn(){try{const n=document.querySelector('nav.topnav');if(!n)return;let b=document.getElementById('r890TrackBtn');
 if(!b){ensureCss();b=document.createElement('button');b.id='r890TrackBtn';b.type='button';b.onclick=()=>{try{const t=setTrack(prefs.track==='story'?'combat':'story');toast?.('서사 트랙 · '+TRACKS[t].name+(t==='story'?' (음성 + 자막)':' (음성 끔 · 짧은 자막)'),2.4);}catch(e){fail(e);}};n.insertBefore(b,n.firstChild);}
 const show=here(),sb=audioBtn(n,'r890SfxBtn','sound','효과음',b.nextSibling),mb=audioBtn(n,'r890BgmBtn','music','배경음',sb.nextSibling);for(const x of [b,sb,mb])x.style.display=show?'':'none';if(!show)return;const tx=prefs.track==='story'?'서사 · 음미':'서사 · 전투';if(b.textContent!==tx)b.textContent=tx;
 b.title='서사 트랙 바꾸기 — 지금: '+TRACKS[prefs.track].name;b.setAttribute('aria-pressed',prefs.track==='combat'?'true':'false');b.classList.toggle('r890Combat',prefs.track==='combat');
 if(S&&!S.trackHint){S.trackHint=true;try{toast?.('서사 트랙: '+TRACKS[prefs.track].name+' — 위쪽 「서사」 단추로 바꿀 수 있습니다',3.4);}catch(_){}}}catch(e){fail(e);}}
function vol(){return clamp(G(()=>Number.isFinite(+settings.voice)?+settings.voice:.8,.8),0,1);}
function paused(){return !!(S?.active&&!S.over&&(G(()=>modal,false)||G(()=>loading,false)));}
function narrNext(){N.timer=null;if(paused()&&(N.q.length||S?.narrating)){N.timer=setTimeout(narrNext,250);return;}/* 강화 창·메뉴가 열려 전투가 멈춘 동안은 다음 문장으로 넘어가지 않는다 */const it=N.q.shift()||null;N.cur=it;if(!it){subs(null);if(S&&S.narrating){S.narrating=false;S.narrEndAt=Math.max(G(()=>time,0),S.narrMinEnd||0);}return;}/* 웨이브 길이는 게임 시간 기준 최소(문장 길이 합)를 보장 — 멈춘 사이 벽시계로 서사가 끝나도 짧아지지 않게 */
 if(S){S.narrating=true;}const my=++N.gen,est=Math.max(1.2,it.text.length/CPS);subs(it);
 const done=()=>{if(my!==N.gen)return;N.gen++;N.cur=null;N.timer=setTimeout(narrNext,GAP*1000);};
 const silent=()=>{const w=()=>{if(my!==N.gen)return;if(paused()){setTimeout(w,250);return;}done();};setTimeout(w,est*1000);};
 const R=window.__STORYWORLD_VOICE_R381__;let ok=false;
 if(prefs.voice&&vol()>0&&R&&typeof R.has==='function'){try{if(R.has(it.text)){const h=R.play(it.text,{rate:1,volume:vol(),onend:done,onerror:()=>{if(my===N.gen)silent();}});ok=!!h;if(h&&N.q[0])R.preload(N.q[0].text);if(h)setTimeout(()=>{if(my===N.gen){try{h.stop();}catch(_){}done();}},(est*2+4)*1000);}}catch(e){fail(e);}}
 if(!ok&&!it.noTts&&prefs.voice&&vol()>0&&typeof speechSynthesis!=='undefined'){/* R1010: 녹음 보류 구간은 브라우저 음성으로 대신하지 않는다(녹음이 생기면 위 R381 이 그대로 튼다) */try{const v=(speechSynthesis.getVoices()||[]).find(v=>/^ko/i.test(v.lang));if(v){const u=new SpeechSynthesisUtterance(it.text);u.lang=v.lang;u.voice=v;u.volume=vol();u.onend=done;u.onerror=done;speechSynthesis.speak(u);ok=true;setTimeout(()=>{if(my===N.gen){try{speechSynthesis.cancel();}catch(_){}done();}},(est*2+4)*1000);}}catch(e){fail(e);}}
 if(!ok)silent();}
let subsEl=null;
function ensureCss(){try{if(!document.getElementById('r600Style')){const st=document.createElement('style');st.id='r600Style';st.textContent=CSS;document.head.appendChild(st);}}catch(e){fail(e);}}
function subs(it){try{if(!subsEl||!subsEl.isConnected){ensureCss();
  subsEl=document.createElement('div');subsEl.id='r600Subs';subsEl.innerHTML='<div class="w"><span class="n"></span><span class="t"></span></div>';document.body.appendChild(subsEl);}
 subsEl.classList.toggle('compact',!!TRACKS[prefs.track].compact);if(!it){subsEl.classList.remove('on');return;}subsEl.querySelector('.n').textContent=it.narr||'';subsEl.querySelector('.t').textContent=it.text;subsEl.classList.add('on');}catch(e){fail(e);}}
const CSS='#r600Subs{position:fixed;left:50%;bottom:calc(136px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(820px,calc(100vw - 32px));z-index:8990;pointer-events:none;opacity:0;transition:opacity .4s ease;text-align:center}'+
 '#r600Subs.compact{bottom:calc(150px + env(safe-area-inset-bottom,0px))}#r600Subs.compact .w{padding:4px 12px 5px;background:rgba(10,7,9,.36)}#r600Subs.compact .n{display:none}#r600Subs.compact .t{font-size:13px;line-height:1.4;opacity:.86}#r890TrackBtn.r890Combat{color:#e6c27a}#r890SfxBtn.r890Off,#r890BgmBtn.r890Off{opacity:.55;text-decoration:line-through}'+
 '#r600Subs.on{opacity:1}#r600Subs .w{display:inline-block;max-width:100%;padding:7px 16px 9px;border-radius:6px;background:linear-gradient(180deg,rgba(10,7,9,.48),rgba(10,7,9,.7));box-shadow:0 0 0 1px rgba(120,210,200,.16) inset}'+
 '#r600Subs .n{display:block;font-size:12px;letter-spacing:.08em;color:#8fd4c8;opacity:.85;margin-bottom:2px}#r600Subs .n:empty{display:none}'+
 '#r600Subs .t{display:block;font-size:16px;line-height:1.5;color:#efe6d6;text-shadow:0 1px 2px #000,0 0 8px rgba(0,0,0,.8);word-break:keep-all;overflow-wrap:anywhere}'+
 'body.r600On #quest,body.r600On #navCompassR100{display:none!important}#r600Hud{position:fixed;left:50%;top:calc(70px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:8980;pointer-events:none;font-size:12px;color:#e8e1d2;text-align:center;text-shadow:0 1px 2px #000;display:none;min-width:260px}'+
 /* R963: 곡 소개 쪽지(R313, 위 가운데 64px·7초)가 생존 안내 줄과 겹쳐 둘 다 안 읽히던 것 → 생존 중에는 안내 줄 아래로(좁은 화면은 안내 줄이 두 줄이라 더 아래) */'body.r600On #r331BgmNote{top:calc(112px + env(safe-area-inset-top,0px))!important}body.r600On:has(#r600Hud.low) #r331BgmNote{top:calc(142px + env(safe-area-inset-top,0px))!important}'+
 '@media (max-width:780px){body.r600On #r331BgmNote{top:calc(132px + env(safe-area-inset-top,0px))!important}body.r600On:has(#r600Hud.low) #r331BgmNote{top:calc(160px + env(safe-area-inset-top,0px))!important}}'+
 /* R1529: 왼쪽 50% 기준이라 화면 절반 너비에서 줄이 바뀌어 '처치 0' 의 숫자만 아래로 떨어지던 것 */'@media (min-width:781px){#r600Hud{width:max-content;max-width:calc(100vw - 24px)}}'+
 '#r600Hud.low{top:calc(100px + env(safe-area-inset-top,0px))}body.r600Modal #r600Subs{opacity:0!important;transition:none!important}#r600Hud.on{display:block}#r600Hud .s{letter-spacing:.06em;color:#c9b88c}#r600Hud .c{margin:4px auto 0;width:220px;height:7px;border-radius:4px;background:rgba(0,0,0,.55);box-shadow:0 0 0 1px rgba(143,212,200,.35) inset;overflow:hidden}'+
 '#r600Hud .c i{display:block;height:100%;background:linear-gradient(90deg,#3fa59a,#a8f0e4);transition:width .25s linear}#r600Hud .x{margin:3px auto 0;width:220px;height:3px;background:rgba(0,0,0,.5);overflow:hidden}#r600Hud .x i{display:block;height:100%;background:#d8b86a}'+
 '.r600Cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}@media (max-width:640px){.r600Cards{grid-template-columns:1fr}}'+
 '.r600Card{display:flex;flex-direction:column;gap:6px;text-align:left;padding:12px 12px 14px;min-height:118px;border-radius:8px;border:1px solid rgba(201,184,140,.35);background:linear-gradient(180deg,rgba(32,26,30,.92),rgba(16,13,16,.95));color:#efe6d6;cursor:pointer}'+
 '.r600Card:hover,.r600Card:focus-visible{border-color:#c9b88c;outline:none;box-shadow:0 0 0 2px rgba(201,184,140,.35)}.r600Card.core{border-color:rgba(120,210,200,.45)}.r600Card b{font-size:14px}.r600Card span{font-size:12px;opacity:.85;line-height:1.45}.r600Card em{font-style:normal;font-size:11px;color:#c9b88c}.r600Card.core em{color:#8fd4c8}'+
 '.r600Heroes{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:8px}.r600Heroes button{width:74px;padding:4px 2px;border-radius:8px;border:2px solid #4a4336;background:#141a20;color:#e8dcc0;font:11px \'Malgun Gothic\',sans-serif;cursor:pointer}.r600Heroes button img{width:40px;height:46px;object-fit:contain;display:block;margin:0 auto 2px}.r600Heroes button.sel{border-color:#c9b88c;box-shadow:0 0 10px rgba(201,184,140,.6);background:#1d2a2f;color:#fff}'+
'.r600Stage{display:flex;gap:14px;align-items:center;margin-top:8px;padding:8px 10px;border:1px solid rgba(201,184,140,.3);border-radius:8px;background:linear-gradient(180deg,rgba(32,26,30,.9),rgba(16,13,16,.95))}.r600Stage .pt{flex:0 0 auto}.r600Stage .pt img{width:auto;height:158px;max-width:160px;object-fit:contain;display:block}.r600Stage .info{flex:1;min-width:0;text-align:left}.r600Stage .role{font-size:11px;color:#c9b88c}.r600Stage .nm{font-size:20px;font-weight:700;margin:2px 0 4px}.r600Stage .tags span{display:inline-block;font-size:11px;padding:1px 7px;margin:0 4px 6px 0;border-radius:10px;border:1px solid rgba(201,184,140,.4)}.r600Stage p{margin:4px 0;font-size:12.5px;line-height:1.5}.r600Stage p b{color:#c9b88c;margin-right:4px}@media (max-width:640px){.r600Stage{flex-direction:column;text-align:center}.r600Stage .pt img{height:150px}}'+
'.r600Diffs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}@media (max-width:640px){.r600Diffs{grid-template-columns:1fr}}.r600Diff{display:flex;flex-direction:column;gap:6px;text-align:left;padding:12px;border-radius:8px;border:1px solid rgba(201,184,140,.35);background:linear-gradient(180deg,rgba(32,26,30,.92),rgba(16,13,16,.95));color:#efe6d6;cursor:pointer}.r600Diff:hover,.r600Diff:focus-visible,.r600Diff.sel{border-color:#c9b88c;outline:none;box-shadow:0 0 0 2px rgba(201,184,140,.35)}.r600Diff b{font-size:15px}.r600Diff span{font-size:12px;opacity:.85;line-height:1.45}.r600Diff em{font-style:normal;font-size:11px;color:#c9b88c}';

// ── 지형·방 ──
let nativeEX=null;/* R1430: 생존 무대로 바꿔 끼우기 전의 지형 — 일기토 방(작은 상자)에서 같은 지역의 본진으로 돌아올 때 작은 상자를 본진 크기로 잘못 읽지 않게 */
const duelBoxOf=id=>G(()=>WG().pure.duelBox((nativeEX||window.__STORYWORLD_EXPLORATION__).layout(id).bounds),null);
function layoutFor(id,box){const EX=window.__STORYWORLD_EXPLORATION__,host=G(()=>(nativeEX||EX).layout(id),null),A=arena(box||host?.bounds),cells=[];/* R1430: box = 일기토 방(그 지역 테마의 작은 직사각형) */
 for(let y=A.y0;y<A.y1;y++)for(let x=A.x0;x<A.x1;x++)cells.push([x,y]);
 const wall=(x,y,width,depth,n)=>({id:'r600-wall:'+id+':'+n,x,y,width,depth,height:2.7,annex:true,survivalR600:true});
 const walls=[wall((A.x0+A.x1)/2,A.y0,A.w+.24,.24,0),wall((A.x0+A.x1)/2,A.y1,A.w+.24,.24,1)/* R2760: 모서리까지 덮어 이가 빠지지 않게 */,wall(A.x0,(A.y0+A.y1)/2,.24,A.h,2),wall(A.x1,(A.y0+A.y1)/2,.24,A.h,3)];
 const [bx0,by0,bx1,by1]=A.bounds,entry={x:A.cx,y:A.cy+1.8};
 return {version:host?.version||'storyworld-exploration-r600',id,type:'r600-survival',rotation:0,mirrored:false,bounds:[bx0,by0,bx1,by1],chunkSize:10,chunkColumns:Math.ceil((bx1-bx0)/10),chunkRows:Math.ceil((by1-by0)/10),walls,centralArena:null,branches:[],
  surface:host?.surface?{...host.surface}:undefined,expanded:true,floorCells:cells,floorRects:[{x:A.x0,y:A.y0,width:A.w,depth:A.h}],nodes:[{id:0,x:A.cx,y:A.cy,radius:Math.min(A.w,A.h)/2,shape:'square',width:A.w,depth:A.h}],edges:[],
  coreFloorRects:[],coreReshaped:true,connectorFloorRects:[],backdropRects:[],fogRects:[],chunkMinX:bx0,chunkMinY:by0,entry,entrance:{...entry},
  renderEnvelope:{u0:bx0-by1-4,u1:bx1-by0+4,v0:bx0+by0-4,v1:bx1+by1+4},regional55:null,regional59:null,scenery59:null,mazeR73:null,voidCover:host?.voidCover||{tint:'#0b0a0d',opacity:1},
  worldR74:{...(host?.worldR74||{mode:'outdoor',style:'stone-garden'}),rooms:[],doors:[],nativeCorePreserved:true,wallCount:walls.length,floorCount:cells.length,survivalR600:true},
  worldR75:null,worldR78:null,worldWardR81:null,refugeR82:null,survivalR600:{centre:{x:A.cx,y:A.cy},arena:A}};}
let makeNative=null;
function roster(id){const t=G(()=>makeNative(id,'STORY'),null),out={normal:[],boss:null,mid:null,template:t};if(!t)return out;const seen=new Set();
 for(const e of t.enemies||[]){if(!e||!e.profile)continue;const mid=!!e.midboss||/^중간보스/.test(String(e.name||''))||/^mb-/.test(String(e.nativeId||''));
  if(e.boss){if(!out.boss)out.boss=e;continue;}if(mid){if(!out.mid)out.mid=e;continue;}
  const k=String(e.nativeId||e.name);if(seen.has(k))continue;seen.add(k);out.normal.push(e);}
 return out;}
/* R1575: 이야기에서 보스 결투뿐인 장(last301)은 일반 몹 명단이 비어 본진 물결이 'spawn' 에 갇혀 무한생존이 31번째 장에서 영영 멈췄다
   → 가장 가까운 앞 장(없으면 뒤 장)의 일반 몹을 빌린다. 보스·중간보스는 그대로, 체력·피해는 swarm 이 지금 장 기준으로 정한다. */
function lendNormals(R,id,ids,rosterOf){if(!R||R.normal.length||!Array.isArray(ids))return R;const i=ids.indexOf(id),at=i<0?ids.length:i,near=[...ids.slice(0,at).reverse(),...ids.slice(at+1)];
 for(const k of near){if(k===id||String(k).includes(':'))continue;let q=null;try{q=rosterOf(k);}catch(e){fail(e);}if(q?.normal?.length){R.normal=q.normal;R.lentFrom=k;stats.lent=(stats.lent||0)+1;return R;}}return R;}
function buildRoom(id,X,duel){const R0=X?X.roster(makeNative,roster):roster(id),R=!duel&&S&&(S.guest||S.wingsR1430===true)?lendNormals(R0,id,S.ids,roster):R0,t=R.template||{},L=layoutFor(id,duel&&duel.box),c=L.survivalR600.centre;
 const r={...t,id,layer:'STORY',props:[{id:'r600:core',r600CoreProp:true,x:c.x,y:c.y,solid:false,visible:true,autoTargetEligible6:false,label:'정화 코어',height:80}],enemies:[],kills:0,engaged:false,cleared:false,finalizing:false,encounterStage:'survivalR600',activeEncounter:null,fieldWaves6:[],fieldWaveIndex6:0,fieldWaveTotal6:0,fieldWaveCleared6:true,
  storyRosterIds6:[],defeatedActorIds:new Set(),exploration:L,explorationGroups:[],worldR74:1,r75Decorated:true,worldCombatR78:true,worldEnvironmentR81:true,r99Trees:true,r40RosterApplied:true,
  persona:{...(t.persona||{}),phase:'none'},objective:{x:-60,y:-60,path:t.objective?.path}/* 엔진 '기억의 표식'은 지도 밖으로(코어가 그 자리) */,survivalR600:{roster:R,centre:c,arena:L.survivalR600.arena}};
 guardTerrain(r,L);return r;}
/* R850: 생존 무대 지형 잠금 — 지역 전용 스크립트가 방 id 만 보고 지형을 바꿔 끼우지 못하게 한다(실측: '피로 물든 병원' ep1a08 에서
   병원 엔진 tick 이 매 프레임 room.exploration 을 병원 미로(벽 193개)로 갈아 끼워 몹이 벽 속 방에 갇히고 정화 완료가 안 됐다).
   읽기는 그대로, 다른 지형을 넣는 쓰기는 무시하고 센다. 바닥·벽 배열 안을 손질하는 것(같은 객체)은 막지 않는다. */
function guardTerrain(r,L){try{Object.defineProperty(r,'exploration',{configurable:true,enumerable:true,get:()=>L,set(v){if(v!==L)stats.terrainGuard=(stats.terrainGuard||0)+1;}});}catch(e){fail(e);}}
function rosterPaths(R){const out=new Set();for(const e of [...R.normal,R.boss,R.mid].filter(Boolean)){const d=e.profile;if(!d)continue;if(d.path)out.add(d.path);for(const f of Object.values(d.frames||{}))if(f?.path)out.add(f.path);for(const f of Object.values(d.actions||{}))if(f?.path)out.add(f.path);if(e.path)out.add(e.path);}return[...out];}

// ── 무대 들어가기 ──
let goOpt=null;/* R1430: wings.go 가 이 한 번의 go 에 넘기는 선택값 */
async function go(i){if(!S||entering)return false;const o=goOpt;goOpt=null;const duel=o&&o.duel?o.duel:null,quiet=!!(duel||o&&o.back);/* R1430: duel = 일기토 방으로(단계 번호는 그대로), back = 일기토에서 본진으로 돌아옴(서사·알림 다시 안 함) */if(duel){const DX=extOf(duel.id),did=DX?DX.host:duel.id;return goIn(i,did,DX,{id:did,box:duelBoxOf(did)||duel.box},quiet);}/* R1508: 남·서 문은 사몽 장(sm1006:키) — 그 장의 바탕 지역·사몽 명단으로 */const sid=S.ids[i],X=extOf(sid),id=X?X.host:sid;return goIn(i,id,X,null,quiet);}
async function goIn(i,id,X,duel,quiet){const def=G(()=>regionById[id],null);if(!def)return false;
 narrStop();gems=[];beams=[];tails=[];S.ready=false;/* 들어가는 동안(엔진 tick 이 새 방으로 돌 수 있음) 단계 판정을 멈춘다 — 앞 지역 시각으로 '빈 방'을 보고 보스로 넘기던 문제 */if(!duel)S.i=i;S.phase='pre';S.narrating=false;S.narrEndAt=NaN;S.narrMinEnd=0;S.bossUp=false;S.clearAt=NaN;S.stageKills=0;if(!quiet)S.core.hp=Math.max(S.core.hp,CS().max*.5);
 S.moving=String(def.title||'');hud(true);if(X){S.moving=String(X.title);hud(true);}/* R1006 사몽 장 제목 *//* R850: 불러오기 창이 뜨기 전 빈 시간(지역 스크립트들이 그림을 먼저 읽는 1~3초)에도 넘어가는 중임을 보여 준다 */
 const prev=stageRoom;stageRoom=buildRoom(id,X,duel);if(duel){stageRoom.props=[];stageRoom.survivalR600.duelR1430=true;/* R1430 일기토 방: 정화 코어·배치 영웅 없음 */}
 if(id==='last301')Object.defineProperty(stageRoom,'r75Falling',{configurable:true,enumerable:false,get:()=>!inHitR600,set(){}});/* R75 마지막 결투의 '정해진 쓰러짐'(보스를 살려 두고 장면으로 넘김)은 스토리 전용 — fall() 은 이미 쓰러지는 중이면 그냥 돌아가므로 생존 방에서는 그렇게 답해 끈다.
  지역을 완료로 표시하면 R75 decorate 가 적을 모두 숨기므로 쓰지 않는다. 같은 값을 보는 R75 hitEnemy(쓰러지는 중 영웅 체력 20% 고정)는 생존 hitEnemy 안에서 false 를 보게 한다. 저장·복제 대상이 아니게 열거하지 않는다. */
 const textureLimit=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.renderer?.capabilities?.maxTextureSize;
 const sheets=survivalSheets(textureLimit);
 stageRoom.survivalR600.pagedBeam=sheets.pagedBeam;
 const c=stageRoom.survivalR600.centre,extra=[...rosterPaths(stageRoom.survivalR600.roster),ORB,GEM,...sheets.paths,...(wingsShow()?G(()=>WG().paths(),[])||[]:[])],old=def.paths;def.paths=[...new Set([...(old||[]),...extra])];
 // 스토리에서 아직 열리지 않은 지역도 생존 모드에서는 들어간다: 잠긴 지역 되돌림(R63 isUnlocked4 → 최근 쉼터)을 이 진입 동안만 통과시킨다
 //  (엔진의 협동 '권한 있는 지역 불러오기' 질문에 이 지역만 예라고 답함 — QA 가 잠긴 지역에 들어갈 때 쓰는 것과 같은 길). 진행·해금 기록은 바꾸지 않는다.
 const CO=window.__STORYWORLD_COOP_SIM_R62__,lift=!!CO;if(lift){try{window.__STORYWORLD_COOP_SIM_R62__={...CO,authoritativeRegionLoad:(rid,l)=>(rid===id&&l==='STORY')||!!CO.authoritativeRegionLoad?.(rid,l)};}catch(e){fail(e);}}
 entering++;let ok=false;try{ok=await enterRegion(id,null,{layer:'STORY',restore:true,noStory:true,position:{x:c.x,y:c.y+(duel?Math.min(4,stageRoom.survivalR600.arena.h/2-1.5):1.8)}});}catch(e){fail(e);}finally{entering--;def.paths=old;if(lift)try{window.__STORYWORLD_COOP_SIM_R62__=CO;}catch(e){fail(e);}}
 S.moving='';if(!ok||G(()=>room,null)!==stageRoom){stageRoom=prev&&G(()=>room,null)===prev?prev:null;hud(true);return false;}
 stats.stages++;S.stageAt=G(()=>time,0);S.startPos=G(()=>({x:player.x,y:player.y}),null);S.ready=true;try{auto=true;guide=false;}catch(_){}
 if(wingsOn())try{WG().entered(duel?'duel':'base',stageRoom);}catch(e){fail(e);}
 if(quiet){hud(true);return true;}
 const pre=X?X.pre:scenesOf(def,'pre');const n=narrPlay(pre.length||X?pre:scenesOf(def,'body'));if(!n){S.narrEndAt=G(()=>time,0)+(X&&Number.isFinite(X.idle)?X.idle:NO_TEXT_SECS)-TAIL;}
 try{toast('무한 생존 · '+(S.loop?(S.loop+1)+'회차 · ':'')+(i+1)+'/'+S.ids.length+' '+(X?X.title:def.title),3.2);}catch(_){}hud(true);return true;}
function scenesOf(def,part){try{return (def.records||[]).map(r=>({text:part==='body'?(r.paragraphs||[]).join('\n\n'):String(r[part]||''),narrator:r.narrator})).filter(s=>s.text.trim());}catch(e){fail(e);return[];}}
// R101 의 스토리 새 게임 확인 창 영웅 줄은 고른 영웅을 기억했다가 다음 newGame 의 영웅을 바꿔 끼운다(창을 열기만 해도 환도).
//  생존에서 고른 영웅이 이기도록, 남은 선택이 다르면 그 영웅 줄을 화면 밖 한 번 열어 생존 영웅을 누르고 닫는다(R101 공개 동작만 씀).
function alignR101Hero(h){const R=window.__STORYWORLD_POLISH_R101__,ph=R?.pickedHero?.();if(!ph||ph===h)return;try{openPanel('<!-- r600: slotConfirmR73 처음부터 시작 — R101 영웅 줄 맞춤 --><div class="actions"></div>');document.querySelector('#heroRowR101 [data-hero="'+h+'"]')?.click();}catch(e){fail(e);}finally{try{closePanel(true);}catch(e){fail(e);}}}
// 스토리 처치 보상(R64·R71 패시브 포인트 떨굼)은 생존에서 주지 않는다 — 처치 직후 생존 방의 떨굼 기록과 그림 소품을 지운다(생존 성장은 경험 조각·카드만).
function stripPointDrops(r=G(()=>room,null)){if(!r||!here())return;try{if(Array.isArray(r.passivePointDropsR64)&&r.passivePointDropsR64.length)r.passivePointDropsR64.length=0;if(Array.isArray(r.props)&&r.props.some(q=>q?.passivePointDropR64))r.props=r.props.filter(q=>!q?.passivePointDropR64);}catch(e){fail(e);}}
function deactivate(){if(S)S.active=false;healPrev=null;healAcc=0;stageRoom=null;narrStop();gems=[];beams=[];tails=[];choiceQ=0;pickRem=0;choosing=false;hud(false);}

// ── 몹 ──
function baseAtk(){let v=40;try{v=Number(attackPower())||40;if(player.samong>0)v/=(7+.4*(typeof rank==='function'?rank('samongPower'):0))*(window.__STORYWORLD_SAMONG_CAP_R3741__?.power?.()??1);else if(player.ego>0)v/=1.55;}catch(_){}return Math.max(8,v);}
function spawnAt(src,at,{major=false,mid=false}={}){const def=G(()=>regionById[room.id],null);if(!src?.profile||!def)return null;let e;
 try{e=actor3(src.profile,'r600:'+room.id+':'+(++S.serial),at.x,at.y,!!(major&&!mid),'STORY',def,!!mid);}catch(err){fail(err);return null;}if(!e)return null;
 if(!e.nativeId)e.nativeId=src.nativeId;if(src.r1439Dream)e.r1439Dream=src.r1439Dream;/* R1439 */e.name=String(src.name||e.name||'').replace(/\s*(후속 증원|증원|추격대)$/,'').replace(/\s+\d+$/,'');
 e.r61PreserveHealth=true;e.r61PreserveDamage=true;/* R61 첫 tick 체력·피해 정규화가 생존 값을 덮지 않게 */e.spawnState='active';e.homeX=at.x;e.homeY=at.y;e.explorationLeash=null;e.graceUntil=G(()=>time,0)+.6;e.cd=Math.max(.6,e.cd||1);e.survivalR600=true;
 if(e.combatProfile)e.combatProfile={...e.combatProfile,aggro:80};room.enemies.push(e);stats.spawned++;return e;}
function ringPoint(c,min,max,A){for(let t=0;t<20;t++){const a=Math.random()*Math.PI*2,d=min+Math.random()*(max-min),q={x:clamp(c.x+Math.cos(a)*d,A.x0+.8,A.x1-.8),y:clamp(c.y+Math.sin(a)*d,A.y0+.8,A.y1-.8)};
  if(heroDist(q)>=min*.75&&!G(()=>blocked(q.x,q.y,.45,room),false))return q;}return null;}
function swarm(e,elite){const atk=baseAtk(),m=hpMul(S.i,S.loop,S.diff);e.ai='melee';e.type='melee';e.rangedWindup=0;e.samongSurvival=true;e.speed=(e.speed||1)*(elite?1.3:1.55);
 e.damage=mobDamage(e.damage,elite,S.i,S.loop,S.diff);e.maxHp=e.hp=mobHp(S.i,S.loop,S.diff,atk,elite);if(!elite)e.maxHp=e.hp=Math.max(1,Math.round(e.maxHp*mobCurve(S.i)));mpScale(e);if(elite){e.r600Elite=true;e.defScale=(e.defScale||1)*1.22;e.name=e.name+' · 짙은 형상';}
 if(Math.random()<.32)e.r600Core=true;}
let spawnAt0=0;
function tickSpawn(force){const x=room.survivalR600,R=x.roster,t=G(()=>time,0);if(!R.normal.length||!force&&!spawning(S,t))return 0;/* R1010: 미카엘라 결전은 서사가 끝난 뒤에도 같은 규칙으로 물결을 낸다(force) */
 const alive=room.enemies.filter(living).length,c=cap(t-S.stageAt,S.i,low(),S.diff);if(t<spawnAt0||alive>=c)return 0;spawnAt0=t+.35;let made=0;
 const n=Math.min(4,c-alive);for(let k=0;k<n;k++){const q=ringPoint(anchor(),RING[0],RING[1],x.arena);if(!q)break;const src=R.normal[S.serial%R.normal.length],e=spawnAt(src,q);if(e){swarm(e,(S.serial%13)===12);made++;}}return made;}
function bossIn(){const x=room.survivalR600,R=x.roster,src=R.boss||R.mid;if(!src)return null;
 /* R1135: 난이도별 마릿수(bossPlan(S.diff).n)만큼 같은 보스를 고르게 떨어진 자리에 한꺼번에 낸다 */const plan=bossPlan(S.diff),spots=bossSpots(player,plan.n,x.arena,7,9,q=>Math.hypot(q.x-player.x,q.y-player.y)>=5.25&&!G(()=>blocked(q.x,q.y,.45,room),false));let first=null;
 for(let k=0;k<plan.n;k++){const q=spots[k]||{x:x.centre.x,y:x.arena.y0+3};
  const e=spawnAt(src,q,{major:true,mid:!R.boss});if(!e)continue;
  const B=bossStats(S.i,S.loop,S.diff,S.atkAvg>0?S.atkAvg:baseAtk(),!!R.boss,e.damage,baseAtk());const Sh=bossShare(B,S.diff,B.floor);e.damage=Sh.dmg;e.maxHp=e.hp=Sh.hp;mpScale(e);e.r600Boss=true;e.r1135Of=plan.n;e.r1135Heal=plan.heal;guardBossHp(e,()=>G(()=>time,0));
  if(R.boss){room.engaged=true;e.phaseStage='active';e.phaseAge=0;e.rest=1.2+.3*k;e.cd=1.5+.45*k;/* 여럿이 같은 박자로 패턴을 쏘지 않게 엇갈림 */}else e.cd=Math.max(e.cd||0,.6+.45*k);
  stats.bosses++;if(!first)first=e;}
 if(!first)return null;S.bossUp=true;stats.bossWaves=(stats.bossWaves||0)+1;stats.lastBossCount=plan.n;
 try{toast((R.boss?'보스 등장 · ':'중간보스 등장 · ')+first.name+(plan.n>1?' ×'+plan.n:''),3.4);sound?.('boss');}catch(_){}return first;}
// R1430: 포탈 일기토 보스·본진 정예 물결의 중간보스 한 마리(난이도별 마릿수 없이 늘 1마리, 체력은 bossStats 그대로·66배 하한·초당 6% 잠금). keep = 물러났다 다시 들어올 때 남은 체력 비율.
function wingBoss(src,q,major,keep){const e=spawnAt(src,q,{major:true,mid:!major});if(!e)return null;
 const B=bossStats(S.i,S.loop,S.diff,S.atkAvg>0?S.atkAvg:baseAtk(),!!major,e.damage,baseAtk());e.damage=B.dmg;e.maxHp=e.hp=B.hp;mpScale(e);/* R1149 규칙: 멀티는 체력 × 인원수(혼자는 ×1) */if(keep>0&&keep<1)e.hp=Math.max(1,Math.round(e.maxHp*keep));e.r600Boss=true;e.r1135Of=1;e.r1135Heal=15;guardBossHp(e,()=>G(()=>time,0));
 if(major){room.engaged=true;e.phaseStage='active';e.phaseAge=0;e.rest=1.2;e.cd=1.5;}else e.cd=Math.max(e.cd||0,.6);stats.bosses++;return e;}
// R1547: 차례는 가까운 몹부터 주되, 무기가 닿는 자리에서 기다린 시간만큼 앞당긴다 — 늘 가까운 순이면 첫 줄이 차례를 독차지해 둘째 줄이 몇 초씩 서 있기만 했다. 동시에 치는 수(7)는 그대로.
const tokenWait=new WeakMap();
function tokenOrder(ready,p,t){const key=new Map();for(const e of ready){const d=Math.hypot(e.x-p.x,e.y-p.y),r=(Number(e.combatProfile?.attackShape?.range)||1.2)+.15;let k=d;if(d<=r){const w=tokenWait.get(e),since=w&&t>=w.last&&t-w.last<.6?w.since:t;tokenWait.set(e,{since,last:t});k=d-Math.max(0,t-since-.5)*.6;}else tokenWait.delete(e);key.set(e,k);}
 return ready.sort((a,b)=>key.get(a)-key.get(b));}
function attackTokens(){let busy=0;const ready=[];for(const e of room.enemies){if(!living(e)||!e.survivalR600||e.r600Boss)continue;if((e.attack&&!e.attack.committed)||e.rangedWindup>0)busy++;else if((e.cd||0)<=.2)ready.push(e);}
 for(const e of tokenOrder(ready,player,G(()=>time,0)).slice(Math.max(0,7-busy)))e.cd=Math.max(e.cd||0,.12+Math.random()*.2);}

// ── 정화 코어 ──
function coreTick(dt){const st=CS(),c=room.survivalR600.centre,core=S.core,t=G(()=>time,0);core.hp=Math.min(st.max,core.hp+st.regen*dt);
 // 코어를 노리는 적: 영웅이 가까이(4칸) 없으면 엔진 걸음 대신 코어로 걷는다. 붙으면 1초마다 코어를 깎는다.
 for(const e of room.enemies){if(!living(e)||!e.r600Core||e.r600Boss)continue;const sn=e.r600Snap;
  // R1495: 코어로 걷는 몹은 엔진이 영웅 쪽으로 옮긴 자리를 버리고 틱 전 자리(sn)에서 다시 계산한다. 예전엔 코어 반경 1.35 경계와 영웅 4칸 경계에
  //  여유가 없어 매 프레임 안팎을 오가며 떨고(초당 수십 번 방향 뒤집힘) 제자리걸음으로 공격 모션 없이 코어를 깎았다.
  //  코어 2.5칸 안에 들면 코어 둘레의 빈 자리(서로 0.7칸 떨어진 칸, 안쪽 고리부터)를 잡아 그리로 걸어가 선다 — 한 자리에 겹쳐 쌓이지 않게.
  if(sn&&!e.r600Chase){const dc0=Math.hypot(sn.x-c.x,sn.y-c.y);if(!e.r600Slot&&dc0<SLOT_PICK)e.r600Slot=pickSlot(e,sn,c);
   // R1495b(제미나이 91번 G2): 바깥 고리에 서 있던 몹은 안쪽 자리가 비면(앞 몹이 죽으면) 0.6초마다 한 번씩 확인해 가까운(1.5칸 안) 안쪽 자리로 다시 걸어간다 — 허공에 멈춰 코어를 치지 않게.
   if(e.r600AtCore&&e.r600Slot&&e.r600Slot.r>CORE_STOP+.01){const t=G(()=>time,0);if(!(t<(e.r600RefillAt??-9))||t<(e.r600RefillAt??-9)-5){e.r600RefillAt=t+.6;const L2=pickSlot(e,sn,c);if(L2.r<e.r600Slot.r-.01&&Math.hypot(c.x+Math.cos(L2.a)*L2.r-sn.x,c.y+Math.sin(L2.a)*L2.r-sn.y)<1.5){e.r600Slot=L2;e.r600AtCore=false;stats.slotRefills=(stats.slotRefills||0)+1;}}}
   const L=e.r600Slot,tx=L?c.x+Math.cos(L.a)*L.r:c.x,ty=L?c.y+Math.sin(L.a)*L.r:c.y;
   const d0=Math.hypot(sn.x-tx,sn.y-ty),was=!!e.r600AtCore,at=was?d0<SLOT_LEAVE:!!L&&d0<SLOT_ARRIVE;e.r600AtCore=at;
   if(at){if(!was&&L){e.x=tx;e.y=ty;}else{e.x=sn.x;e.y=sn.y;}e.moving=false;}// R1495b: 닿는 순간 자리 한가운데에 선다(남은 0.06칸까지 채움) — 옆 고리 몹과 간격이 좁아지지 않게.
   else{const q=coreStep(e,sn,tx,ty,Math.max(0,Math.min(coreStride(e,dt),L?d0:d0-CORE_STOP)),dt);e.moving=q.x!==sn.x||q.y!==sn.y;e.x=q.x;e.y=q.y;}
   e.direction=typeof facing==='function'?G(()=>facing(c.x-e.x,c.y-e.y),e.direction):e.direction;}
  else{e.r600AtCore=false;e.r600Slot=null;}
  const dc=Math.hypot(e.x-c.x,e.y-c.y);
  if(dc<CORE_ENTER||e.r600AtCore){if(t-(e.r600CoreAt||-9)>=1){e.r600CoreAt=t;const d=Math.max(1,(e.damage||8)*1.1);core.hp-=d;core.hitAt=t;stats.coreHits++;if(t-coreSndAt>=CORE_SND_GAP||t<coreSndAt){coreSndAt=t;snd('parry');}}}
  e.r600Snap=null;}
 // 정화 공격
 core.cd-=dt;if(core.cd<=0){core.cd=st.rate;const tg=room.enemies.filter(e=>living(e)&&(!e.boss||room.engaged)&&Math.hypot(e.x-c.x,e.y-c.y)<=st.range).sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y)).slice(0,st.shots);
  for(const e of tg){beams.push({x:e.x,y:e.y,at:t});try{hitEnemy(e,baseAtk()*1.1*st.dmg,coreSrc());}catch(err){fail(err);}stats.coreShots++;}
  if(!tg.length)core.cd=.25;}
 beams=beams.filter(b=>t-b.at<BEAM_LIFE);
 if(core.hp<=0&&!S.over){core.hp=0;stats.coreLost++;over('core');}}
// R1495: 영웅 쫓기는 4칸 안에서 켜고 5.5칸 밖에서 끈다(여유 1.5칸) — 경계에서 쫓기↔코어 걷기가 매 프레임 바뀌지 않게.
const CORE_ENTER=1.35,CORE_STOP=1.2,CHASE_ON=4,CHASE_OFF=5.5,SLOT_PICK=2.5,SLOT_GAP=.7,SLOT_ARRIVE=.06,SLOT_LEAVE=.6;
// R1495b: 고리는 6개(반지름 1.2~4.7, 약 140칸)까지 빈 각도를 찾는다 — 몹이 많아도 바깥 한 점에 겹쳐 서지 않게.
function pickSlot(e,p,c){const base=Math.atan2(p.y-c.y,p.x-c.x);for(let ring=0;ring<6;ring++){const r=CORE_STOP+ring*SLOT_GAP,sep=SLOT_GAP/r,taken=[];
 for(const o of room.enemies)if(o!==e&&o.r600Slot&&o.r600Slot.r===r&&living(o))taken.push(o.r600Slot.a);
 for(let k=0;k*sep<=Math.PI;k++)for(const sg of k?[1,-1]:[1]){const a=base+sg*k*sep;if(taken.every(b=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))>=sep*.999))return {a,r};}}
 return {a:base,r:CORE_STOP+6*SLOT_GAP};}
// R2990: 구슬로 걷는 길이 조형물을 그대로 뚫고 지나갔다. 그 안에서 영웅이 다가와 엔진 걸음으로 바뀌면 안전한 자리로 1~2칸 훌쩍 옮겨졌다.
//  앞이 막히면 덜 꺾이는 쪽부터 비켜 걷고(한번 고른 쪽을 지킴), 4초 넘게 못 비키면 예전처럼 곧장 지나간다.
const bodyR=e=>Math.max(.12,+(e.combatProfile?.bodyBlock?.r||e.radius||.3))+.14,propAt=(e,x,y)=>G(()=>blocked(x,y,bodyR(e),room)===true,false),inProp=e=>propAt(e,e.x,e.y),TURNS=[.5,.95,1.4,1.85,2.4];
function coreStep(e,sn,tx,ty,len,dt){const a=Math.atan2(ty-sn.y,tx-sn.x),at=b=>({x:sn.x+Math.cos(b)*len,y:sn.y+Math.sin(b)*len});
 let inside=null;const hit=(b,r)=>propAt(e,sn.x+Math.cos(b)*r,sn.y+Math.sin(b)*r),open=b=>!hit(b,Math.max(len,.24))&&(!hit(b,len)||(inside??=propAt(e,sn.x,sn.y)));
 if(!(len>0)||open(a)){e.r600Turn=Math.max(0,(e.r600Turn||0)-dt);if(!(e.r600Turn>0))e.r600Side=0;return at(a);}
 if((e.r600Turn||0)<4){e.r600Turn=(e.r600Turn||0)+dt;const s0=e.r600Side||0;
  if(s0)for(const side of [s0,-s0])for(const d of TURNS)if(open(a+side*d)){e.r600Side=side;return at(a+side*d);}
  if(!s0)for(const d of TURNS)for(const side of [1,-1])if(open(a+side*d)){e.r600Side=side;return at(a+side*d);}}
 return at(a);}
// R2991: 물결 무리가 모이는 동안(걸음 0) 정말 서 있는다. 예전엔 0 을 1 로 읽어 다 모이기 전에 걸어 나갔다
function coreStride(e,dt){const v=+e.speed;return e.speed===0&&e.r2990Pace>0?0:1.25*(v>0?v:1)*dt;}
function snapCoreWalkers(){if(!here())return;for(const e of room.enemies){if(!living(e)||!e.r600Core||e.r600Boss)continue;const dp=heroDist(e);/* R2990: 조형물을 지나는 중이면 다 빠져나온 뒤에 영웅을 쫓는다. 안에서 엔진 걸음으로 바꾸면 안전한 자리로 1~2칸 훌쩍 옮겨졌다 */e.r600Chase=e.r600Chase?dp<=CHASE_OFF:dp<=CHASE_ON&&!inProp(e);e.r600Snap=e.r600Chase?null:{x:e.x,y:e.y};}}
// R1495: 코어에 붙은 몹은 1초마다 코어를 친다 — 그 박자에 맞춰 그릴 때만 공격 자세(준비→휘두르기)를 보여 준다. 판정·피해 없음(그림 전용, 그린 뒤 되돌림).
function coreSwing(e,t){if(!e||!e.r600AtCore||e.r600Chase||e.attack||!(e.hp>0)||e.boss||e.midboss||e.persona||e.r600Boss)return null;const sh=e.combatProfile?.attackShape;if(!sh)return null;
 const w=Math.min(.45,Math.max(.12,Number(sh.windup)||.3)),a=Math.min(.4,Math.max(.1,Number(sh.active)||.2)),p=t-(e.r600CoreAt||-9);if(!(p>=0))return null;
 // R1495b(제미나이 91번 G1): 휘두른 뒤 마무리(recovery)까지 보여 Dots 공격 시트가 끝 칸까지 돈다. 시트 시간(sh.active·sh.recovery)에 맞춰 늘려 그린다.
 const SA=Math.max(.05,Number(sh.active)||.15),SR=Math.max(0,Number(sh.recovery)||.35),r=Math.max(0,Math.min(.35,SR,1-w-a-.05));
 let el,key;if(p<a){el=w+p/a*SA;key=e.r600CoreAt;}else if(p<a+r){el=w+SA+(p-a)/Math.max(.001,r)*SR*.98;key=e.r600CoreAt;}else if(p>=1-w&&p<1){el=p-(1-w);key=e.r600CoreAt+1;}else return null;
 // 박자마다 새 공격(새 번호) — R1064 표본·R286 좌우 교대가 한 공격으로 뭉치지 않고, 앞 박자의 표시(r1064·r286Seen)가 남지 않게.
 if(!e.r600Swing||e.r600Swing.key!==key){e.r600SwingN=((e.r600SwingN|0)+1)%100000;e.r600Swing={id:-600-e.r600SwingN,key,committed:true,struckQuality:true,r600Fake:true};}
 const c=room.survivalR600.centre,A=e.r600Swing;A.elapsed=el;A.castWindup150=w;A.shape154=sh;A.angle=Math.atan2(c.y-e.y,c.x-e.x);A.origin154={x:e.x,y:e.y};return A;}

// ── R961 효과음(사용자 2026-11-12 "무한생존모드 효과음디버깅") ──
//  공개판 측정: 생존 전용 사건(조각 줍기·레벨 업·코어 피격·판 끝)은 sound() 를 한 번도 부르지 않았고, 엔진 회복 차임(swHeal)은 틱당 0.12% 실회복에도 불려
//  다쳤을 때 0.85초마다 울렸다. 사건마다 이미 있는 소리를 간격을 두고 부르고, 회복 차임은 생존 안에서만 '모인 회복량 4% + 3초 간격'으로 줄인다. 소리 파일·스토리 모드는 그대로.
const CORE_SND_GAP=1.5,GEM_SND_GAP=.3,HEAL_MIN=.04,HEAL_GAP=3,SFX=Object.freeze({CORE_SND_GAP,GEM_SND_GAP,HEAL_MIN,HEAL_GAP});
const snd=(k,al)=>{try{if(typeof sound==='function')sound(k,!!al);}catch(_){}};let coreSndAt=-9,gemSndAt=-9,healAcc=0,healPrev=null,healAt=-9;
function healCue(acc,maxHp,t,last){return maxHp>0&&acc>=HEAL_MIN*maxHp&&(t-last>=HEAL_GAP||t<last);}
function healTrack(){try{const hp=+player.hp||0;if(healPrev!=null&&hp>healPrev)healAcc+=hp-healPrev;healPrev=hp;}catch(_){}}
if(typeof sound==='function'){const base=sound;sound=function(k,...a){
  if(k==='swHeal'&&S?.active&&here()){let pass=true;try{healTrack();const t=G(()=>time,0);pass=healCue(healAcc,maxHP(),t,healAt);if(pass){healAcc=0;healAt=t;stats.healCues=(stats.healCues||0)+1;}else stats.healMuted=(stats.healMuted||0)+1;}catch(e){fail(e);pass=true;}if(!pass)return undefined;}
  return base.call(this,k,...a);};}

// ── 경험치 조각 ──
function gemTick(dt,vacuum){const hs=heroes();let got=0;for(const g of gems){let p=hs[0],d=Infinity;for(const h of hs){const v=Math.hypot(g.x-h.x,g.y-h.y);if(v<d){d=v;p=h;}}if(vacuum||d<GEM_PULL||g.pull){g.pull=true;const sp=(vacuum?14:9)*dt,k=Math.min(1,sp/Math.max(.001,d));g.x+=(p.x-g.x)*k;g.y+=(p.y-g.y)*k;}
  if(Math.hypot(g.x-p.x,g.y-p.y)<GEM_TAKE){g.taken=true;got+=g.v;tails.push({x:g.x,y:g.y,at:G(()=>time,0)});if(tails.length>40)tails.shift();}}
 if(got){gems=gems.filter(g=>!g.taken);{const t=G(()=>time,0);if(t-gemSndAt>=GEM_SND_GAP||t<gemSndAt){gemSndAt=t;snd('pickup');}}credit(got);}}
const CAP=()=>(typeof HERO_LEVEL_CAP!=='undefined'&&HERO_LEVEL_CAP>0)?HERO_LEVEL_CAP:777; // R1011 영웅 만렙 공유(예전 99)
let rawGainXP=null;
// ── R3020 성장 공유(사용자 2026-12-26 "무한의탑이랑 스킬등 레벨및 패시브포인트등 공유되게") ──
// 무한의 탑은 무한생존 판 안에서 들어가는 방이라 here() 가 거짓이다 → 성장·해금은 inRun() 으로 묻는다(혼자 하는 판만, 멀티는 탑이 없음).
const inTower=()=>live()&&!S.multi&&!S.guest&&G(()=>room.towerR1431===true,false);
const inRun=()=>here()||inTower();
// 해금에 쓰는 레벨 = 무한생존 레벨. 777 시험 모드에서만 거기서 정한 영웅 레벨을 쓴다.
const runLevel=()=>!S?.active?0:G(()=>window.__STORYWORLD_CHEAT777__.active()===true,false)?Math.max(S.lv,+G(()=>player.level,1)||1):S.lv;
// 층을 깬 경험치: 처음이면 그 층 권장 레벨에서 한 번 오를 만큼(보스 경험치가 더 크면 그것), 다시 깬 층은 보스 경험치의 60%(정화 결정과 같은 비율).
const towerGain=(v,floorLv,first)=>{v=+v;if(!(v>0&&Number.isFinite(v)))return 0;return first?Math.max(v,xpNeed(floorLv)):Math.round(v*.6);};
function towerXp(v,floorLv,first){if(!inTower()||S.over)return 0;const x=towerGain(v,floorLv,first),lv=S.lv;if(!x)return 0;credit(x);
 if(S.lv>lv)try{toast('레벨 '+S.lv+' · 패시브 포인트 +'+(S.lv-lv)+' · 무한생존과 함께 자랍니다',3);}catch(_){}return x;}
// ── 탑 난이도 맞춤(되돌리는 곳은 여기 하나): 그 층 권장 레벨로 들어가면 처치 시간이 성장 공유 전과 같게(사용자 12-24 '탑은 처음엔 깨기 어렵게'), 더 키우고 들어가면 그만큼 빨라진다.
//  lv = 권장 레벨, quarter = 보스 체력 배율(쿼터뷰), full3d = 완전 3D 에서 영웅 피해를 나누는 값. 사이는 직선으로 잇고 끝 너머는 끝값. on:false 면 모두 1.
const TOWER_TUNE=Object.freeze({on:true,lv:[1,5,14,22,30,50,70],quarter:[1,2,2.4,2.2,2.05,1.6,2.2],full3d:[.7,1,1,1,1,1,1]});
const tuneAt=(lv,row,at=TOWER_TUNE.lv)=>{lv=+lv;if(!(lv>at[0]))return row[0];for(let i=1;i<at.length;i++)if(lv<=at[i])return row[i-1]+(row[i]-row[i-1])*(lv-at[i-1])/(at[i]-at[i-1]);return row[row.length-1];};
const towerReq=floor=>window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__.pure.reqLevel(floor,S.diff);
const towerTough=(floor,view='quarter')=>G(()=>TOWER_TUNE.on&&inTower()?tuneAt(towerReq(floor),TOWER_TUNE[view]):1,1);
// 완전 3D 는 피해를 체력 비율로 주고받는다 → '권장 레벨의 보통 성장'(레벨마다 강화 하나를 공격·체력·속도·저항에 고르게) 대비 지금 공격·체력. 1 아래로는 안 내려간다.
const growthOf=(atk,atk0,hp,hp0)=>{const k=(a,b,m)=>a>0&&b>0?Math.max(1,Math.min(m,a/b)):1;return {hit:k(atk,atk0,2),vital:k(hp,hp0,1.6)};};
// 최대 체력은 R71 이 777 로 고정하고 체력 성장을 '받는 피해 감소'로 바꾼다 → 완전 3D 에는 R71 의 원래 체력(260+성장)에 최대 체력 유물 몫만 곱해 견준다.
const growHp=()=>{const h=window.__STORYWORLD_HEALTH_R71__;return h?.legacyMaxHP&&h.maxHP>0?h.legacyMaxHP()*maxHP()/h.maxHP:maxHP();};
const towerGrowth=floor=>G(()=>{const l=towerReq(floor)-1,n=Math.floor(l/4);return inTower()?growthOf(baseAtk(),2*HEROES[player.hero].power*(1+.12*Math.min(8,n)+.04*l),growHp(),260+5*l+35*Math.min(6,n)):null;},null);
// 탑에서 쌓인 강화는 저절로 창을 띄우지 않고(층을 이어 오르는 걸 끊지 않게) 귀환 단추 아래 단추로 원할 때 고른다. 안 고르면 본진 77초 고르기에 그대로 남는다.
const PICK_ID='r3020Pick';
function pickButton(){let b=document.getElementById(PICK_ID);const n=inTower()&&!S.over&&!choosing?windowPicks(choiceQ):0;if(!n||!G(()=>window.__STORYWORLD_TOWER_R1431__.state().active,false)||G(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,false)){b?.remove();return;}
 if(!b){b=document.createElement('button');b.type='button';b.id=PICK_ID;Object.assign(b.style,{position:'fixed',left:'calc(env(safe-area-inset-left, 0px) + 12px)',top:'calc(38% + 54px)',zIndex:'8800',minHeight:'44px',padding:'9px 14px',background:'#0f0d0cd9',border:'1px solid #d8b45a',borderRadius:'2px',color:'#f3e3b2',font:'700 14px/1.3 "Gowun Batang","Malgun Gothic",serif',cursor:'pointer',touchAction:'manipulation'});
  b.onclick=()=>{if(!inTower())return;S.forceChoice=true;showChoice();pickButton();};document.body.appendChild(b);}
 const t='쌓인 강화 고르기 '+n;if(b.textContent!==t)b.textContent=t;}
// ── R3020 끝 ──
// 조각을 먹으면 생존 경험치. 레벨이 오르면 3택을 하나씩 열고, 영웅 레벨(엔진 공격력·최대 체력 비례)도 같이 올린다. R3020: 혼자 하는 판은 레벨마다 패시브 포인트도 1점(스토리와 같은 규칙), 멀티는 예전 그대로 없음.
function credit(v){stats.gems++;const r=levelUps(S.xp,S.lv,v*diffOf(S.diff).xp);S.xp=r.xp;S.lv=r.lv;if(r.ups>0){choiceQ+=r.ups;stats.levels+=r.ups;snd('upgrade');if(!S.multi&&!S.guest)player.points=(+player.points||0)+r.ups;
  try{eachHero(()=>{player.level=Math.min(CAP(),Math.max(player.level,S.lv));player.hp=Math.min(maxHP(),player.hp+maxHP()*.08*r.ups);fx?.('sigil',player.x,player.y,{asset:VFX.heal,size:2,life:.8});});}catch(e){fail(e);}
  if(mpHost()){/* R1149: 멀티에서는 정화 코어가 알아서 레벨업(레벨 하나에 강화 하나, 덜 오른 것부터) — 선택지는 각자 영웅 것만 */
   try{const M=MP();for(let k=0;k<r.ups;k++){const id=M.pure.autoCore(S.core.lv,CORE_UPS);if(!id)break;apply({id:'c:'+id,key:id,kind:'core',auto:true});}M.onLevel(r.ups);}catch(e){fail(e);}}}}

// ── 3택 강화 ──
function pool(){const out=[];try{for(const u of UPGRADES){if(u.dream)continue;const k=typeof upgradeKey==='function'?upgradeKey(u):u.id;out.push({id:'u:'+u.id,key:k,name:u.name,text:u.text,max:u.max,level:+(player.upgrades?.[k]||0),kind:'hero'});}}catch(e){fail(e);}
 for(const u of CORE_UPS)out.push({id:'c:'+u.id,key:u.id,name:u.name,text:u.text,max:u.max,level:+(S.core.lv[u.id]||0),kind:'core'});return mpHost()?G(()=>MP().pure.heroCards(out,true),out):G(()=>window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__?.filterOffers(out),out);}
function apply(o){try{if(o.kind==='mend'){player.hp=Math.min(maxHP(),player.hp+maxHP()*.4);S.core.hp=Math.min(CS().max,S.core.hp+CS().max*.4);return;}
 if(o.kind==='core'){const before=CS().max;S.core.lv[o.key]=(S.core.lv[o.key]||0)+1;const after=CS().max;if(after>before)S.core.hp+=after-before;return;}
 player.upgrades=player.upgrades||{};player.upgrades[o.key]=(+player.upgrades[o.key]||0)+1;if(/vital$/.test(o.key))player.hp=Math.min(maxHP(),player.hp+(window.__STORYWORLD_HEALTH_R71__?.scaleLegacyHeal?.(35,player)??35));
 try{refreshIcons?.();}catch(_){}}catch(e){fail(e);}finally{S.taken[o.id]=(S.taken[o.id]||0)+1;if(!o.auto)stats.choices++;}}
function showChoice(){if(choosing||!inRun()||G(()=>modal,false)||G(()=>loading,false)||S.over)return;
 const k=choiceDue(S.playT||0,S.choiceIdx||0,choiceQ);S.choiceIdx=k.idx;if(!k.due&&!S.forceChoice)return;S.forceChoice=false;
 const total=windowPicks(choiceQ);if(!total)return;choosing=true;choiceQ-=total;pickRem=total;stats.windows=(stats.windows||0)+1;try{document.body.classList.add('r600Modal');}catch(_){}renderChoice(total);}
function renderChoice(total){
 const opts=pickThree(pool());const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));const nth=total-pickRem+1;
 try{closePanel(true);}catch(_){}
 openPanel('<div class="eyebrow">생존 레벨 '+S.lv+' · 쌓인 강화 '+nth+' / '+total+'</div><h2>기억이 선명해집니다</h2><p class="small">'+(total>1?(inTower()?'':'77초 동안 ')+'쌓인 강화를 한꺼번에 고릅니다. 세 갈래 중 하나씩, '+total+'번 고르세요.':'세 갈래 중 하나를 고르세요.')+' 고르는 동안 전투는 멈춥니다.</p><div class="r600Cards">'+
  opts.map((o,n)=>'<button type="button" class="r600Card '+(o.kind==='core'?'core':'')+'" id="r600Pick'+n+'"><b>'+esc(o.name)+'</b><span>'+esc(o.text)+'</span><em>'+(o.kind==='mend'?'즉시':((o.kind==='core'?'정화 코어 · ':'영웅 · ')+'단계 '+o.level+' → '+(o.level+1)+(Number.isFinite(o.max)?' / '+o.max:'')))+'</em></button>').join('')+'</div>');
 let used=false;// 한 카드 줄에서 한 번만(두 번 눌러도, 닫힌 창의 단추가 남아 있어도 다시 적용하지 않음)
 opts.forEach((o,n)=>{const b=document.getElementById('r600Pick'+n);if(b)b.onclick=()=>{if(used)return;used=true;for(let k=0;k<opts.length;k++){const x=document.getElementById('r600Pick'+k);if(x){x.disabled=true;x.removeAttribute('id');}}apply(o);pickRem--;
   if(pickRem>0&&inRun()&&!S.over){renderChoice(total);return;}pickRem=0;choosing=false;try{closePanel(true);}catch(_){}hud(true);};});
 setTimeout(()=>{try{document.getElementById('r600Pick0')?.focus?.();}catch(_){}},30);}

// ── 끝 ──
// R2990 보물함: 강화 n개를 고르기 창 없이 바로 붙인다(후보·한도는 고르기 창과 같음). 붙은 것의 이름·단계를 돌려준다.
window.__STORYWORLD_SURVIVAL_GRANT_R2990__=n=>{const out=[];n=Math.max(0,Math.min(9,Math.floor(+n)||0));for(let k=0;k<n&&S?.active&&!S.over;k++){const o=pickThree(pool())[0];if(!o)break;apply({...o,auto:true});out.push({name:o.name,kind:o.kind,level:(+o.level||0)+1});if(o.kind==='mend')break;}return out;};
function over(why){if(!S||S.over)return;snd('r546Fall',true);S.over=true;S.overWhy=why;S.overAt=G(()=>time,0);S.overWall=performance.now();S.overSecs=Math.round((Date.now()-S.startWall)/1000);narrStop();try{clearControls?.();}catch(_){}
 /* 코어 파괴는 Dots 파괴 시트(12칸 ≈ 1초)를 다 보여 준 뒤 결과 창 — 창이 열리면 화면이 멈추고 어두워져 파괴 장면이 안 보인다 */
 if(why==='core')S.panelAfter=S.overWall+DIE_MS;/* 창은 tick 감싸기가 이 시각 뒤에 연다 */else resultPanel();}
function resultPanel(){if(!S)return;const why=S.overWhy;
 const X=extOf(S.ids[S.i]),def=X?{title:X.title}:G(()=>regionById[S.ids[S.i]],null),secs=S.overSecs||0,hero=S.hero;
 openPanel('<div class="eyebrow">무한 생존 · 기록</div><h2>'+(why==='core'?'정화 코어가 부서졌습니다':'정화가 끊겼습니다')+'</h2>'+
  '<p>'+(S.loop?(S.loop+1)+'회차 · ':'')+(S.i+1)+' / '+S.ids.length+' 지역 「'+(def?.title||'')+'」까지 · 처치 '+S.kills+' · 생존 레벨 '+S.lv+' · '+Math.floor(secs/60)+'분 '+(secs%60)+'초</p>'+(wingsShow()?String(G(()=>WG().resultHtml(),'')||''):'')+
  (S.multi?(S.guest?'<p class="small">방장이 다시 도전을 누르면 함께 이어집니다.</p><div class="actions"><button id="r600Title">방 나가기</button></div>':'<div class="actions"><button id="r600Again" class="primary">함께 다시 도전</button><button id="r600Title">방 나가기</button></div>'):'<div class="actions"><button id="r600Again" class="primary">다시 도전</button><button id="r600Title">처음 화면</button></div>'));
 if(S.multi){const M=MP(),a=document.getElementById('r600Again'),l=document.getElementById('r600Title'),d=S.diff;if(a)a.onclick=()=>{S.leaving=true;try{closePanel(true);}catch(_){}try{M.startHost(d);}catch(e){fail(e);}};if(l)l.onclick=()=>{try{M.leave();}catch(e){fail(e);}};return;}
 const again=document.getElementById('r600Again'),ttl=document.getElementById('r600Title');
 if(again)again.onclick=()=>{S.leaving=true;try{closePanel(true);}catch(_){}start(hero,S.diff);};if(ttl)ttl.onclick=()=>{deactivate();try{showTitle();}catch(e){fail(e);}};}

// ── 한 프레임 ──
function step(dt){const t=G(()=>time,0);healTrack();if(S.over||!S.ready)return;
 if(mpHost()&&room.enemies.some(e=>e.coopReplicaR62))room.enemies=room.enemies.filter(e=>!e.coopReplicaR62);/* R1149: 멀티는 인원수만큼 몹을 복제하지 않고 체력에 인원수를 곱한다 */
 if(wingsOn()&&S.phase!=='handoff'){let took=false;try{took=WG().step(dt)===true;}catch(e){fail(e);}/* R1430: 본진 물결·일기토는 그 파일이 한 프레임을 돌린다(참을 돌려주면 예전 단계 진행은 건너뜀) */
  if(took){if(S.over)return;S.atkAvg=smoothAtk(S.atkAvg,baseAtk(),dt);room.enemies=room.enemies.filter(e=>living(e)||t-(e.deadAt||t)<1.5);if(t-hudAt>.25)hud(true);return;}}
 tickSpawn();attackTokens();coreTick(dt);gemTick(dt,S.phase==='clear');if(S.over)return;S.atkAvg=smoothAtk(S.atkAvg,baseAtk(),dt);
 const alive=room.enemies.some(living),sp=spawning(S,t);
 if(S.phase!=='clear'&&S.phase!=='handoff'&&!alive&&!sp&&t-S.stageAt>3){const def=G(()=>regionById[room.id],null),X=extOf(S.ids[S.i]);
  if(S.phase==='pre'&&X&&X.finale&&extHandoff()){S.phase='handoff';stats.handoffs=(stats.handoffs||0)+1;}/* R1006: M(미카엘라) 몹 물결 뒤는 R1010 결전·엔딩이 이어 간다 — 이 단계는 더 진행하지 않는다 */
  else if(S.phase==='pre'){const post=X?X.post:scenesOf(def,'post'),R=room.survivalR600.roster,has=post.length>0||!!(R.boss||R.mid);S.phase=nextPhase('pre',has);
   if(S.phase==='boss'){const n=narrPlay(post);if(!n)S.narrEndAt=t;bossIn();}}
  else S.phase='clear';
  if(S.phase==='clear'){S.clearAt=t+CLEAR_WAIT;stats.clears++;prefetchNext();try{toast('정화 완료 · 남은 조각을 모읍니다',2.2);fx?.('sigil',room.survivalR600.centre.x,room.survivalR600.centre.y,{asset:VFX.cross,size:3,life:1.2});sound?.('clear');}catch(_){}}}
 room.enemies=room.enemies.filter(e=>living(e)||t-(e.deadAt||t)<1.5);
 if(S.phase==='clear'&&t>=S.clearAt&&!gems.length&&!entering&&!choosing&&!narrPlaying()){const n=advance(S.i,S.loop,S.ids.length);if(n.loop>S.loop)stats.loops++;S.loop=n.loop;go(n.i);}
 if(t-hudAt>.25)hud(true);}

/* R850: 정화 완료 뒤 대기(2.2초+조각 흡수) 동안 다음 지역 지도·세계 그림을 미리 읽는다 — 넘어갈 때 불러오기 창이 짧아진다.
   엔진 그림 저장소(ensureImages)를 그대로 쓰므로 같은 그림을 두 번 받지 않는다. 실패는 무시(넘어갈 때 엔진이 다시 읽고 알린다). */
function prefetchNext(){try{if(!S||typeof ensureImages!=='function')return;const n=advance(S.i,S.loop,S.ids.length),id=G(()=>extOf(S.ids[n.i])?.host,null)||S.ids[n.i],def=G(()=>regionById[id],null);if(!def)return;
 const list=[...(def.paths||[]),...(G(()=>window.__STORYWORLD_WORLD_R74__.assetPaths(id,'STORY'),[])||[])];stats.prefetch=(stats.prefetch||0)+1;
 Promise.resolve(ensureImages(list)).catch(()=>{stats.prefetchMiss=(stats.prefetchMiss||0)+1;});}catch(e){fail(e);}}
// ── 그리기 ──
const BEAM_LIFE=.32,DIE_MS=Math.round(SH.die.n/FPS*1000)+150;
function coreState(t){if(S.over&&S.overWhy==='core')return['die',(performance.now()-(S.overWall??performance.now()))/1000];/* 결과 창(멈춤) 앞뒤로 벽시계 */if(t-S.core.hitAt<SH.hit.n/FPS)return['hit',t-S.core.hitAt];if(S.core.hp/CS().max<.35)return['crit',t];return['idle',t];}
function drawCore(){if(!here())return;const c=room.survivalR600.centre,q=project(c.x,c.y),ui=G(()=>zoom,1),t=G(()=>time,0),st=CS();
 const ah=Math.max(64,typeof actorHeight==='function'?actorHeight():70);
 // 시트 배율: 칸 안 몸체 높이(받침 바닥 y300 ~ 구슬 꼭대기 y90 = 211px)를 예전 코드 코어 높이(영웅 키의 1.25배)에 맞춘다
 const k=ah*1.25/211,D=120*k,oy=q.y-150*k;// 구슬 중심(칸 y≈150)
 ctx.save();try{
  // 바닥 고리(정화 사거리) — Dots 고리 r2 전까지 임시 점선
  ctx.globalAlpha=.26;ctx.strokeStyle='#8fe6d8';ctx.lineWidth=1.5;ctx.setLineDash?.([6,6]);ctx.beginPath();ctx.ellipse?.(q.x,q.y,st.range*TILE*ui,st.range*TILE*ui*.5,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash?.([]);
  // 바닥 빛 웅덩이(받침 그림자 위 은은한 청록, 파괴되면 꺼짐)
  const [stt,age]=coreState(t),dead=stt==='die';
  ctx.globalAlpha=dead?Math.max(0,.18-age*.2):.16+.05*Math.sin(t*3);ctx.fillStyle='#7fe6d6';ctx.beginPath();ctx.ellipse?.(q.x,q.y,TILE*ui*1.3,TILE*ui*.62,0,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=.42;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse?.(q.x,q.y,88*k,30*k,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  const im=sheetImg(stt)||sheetImg('idle'),d=SH[im===sheetImg(stt)?stt:'idle'];
  if(im){const f=sheetFrame(im===sheetImg(stt)?stt:'idle',age);ctx.drawImage(im,f*d.w,0,d.w,d.h,q.x-128*k,q.y-300*k,d.w*k,d.h*k);}
  else{const row=G(()=>readyImage(ORB),null),o=row?.image;if(o&&(o.naturalWidth||o.width)>0){const kk=D/44,fr=Math.floor(t*10)%36;ctx.drawImage(o,fr%6*136,Math.floor(fr/6)*112,136,112,q.x-68*kk,oy-48*kk,136*kk,112*kk);}else{ctx.fillStyle='#7fd6c8';ctx.beginPath();ctx.arc(q.x,oy,D*.5,0,Math.PI*2);ctx.fill();}}
  const top=q.y+ah*.3;
  // 정화 빛줄기(구슬 → 적): 빛줄기 시트를 길이에 맞춰 늘리고, 시작·명중 섬광을 양 끝에
  const beamFrame=sheetFrame('beam',t),cell=room.survivalR600.pagedBeam?beamCells[beamFrame]:null;
  const bi=cell?imageAt(cell.path):sheetImg('beam'),sx=cell?cell.x:beamFrame*SH.beam.w,sy=cell?cell.y:0;
  const si=sheetImg('bstart'),hi=sheetImg('bhit'),bh=Math.max(10,ah*.2);
  for(const b of beams){const p=project(b.x,b.y),ag=t-b.at,a=clamp(1-ag/BEAM_LIFE,0,1),tx=p.x,ty=p.y-ah*.3,len=Math.hypot(tx-q.x,ty-oy),an=Math.atan2(ty-oy,tx-q.x);const ff=8/BEAM_LIFE;
   if(bi&&len>1){ctx.save();ctx.globalAlpha=.35+.65*a;ctx.translate(q.x,oy);ctx.rotate(an);ctx.drawImage(bi,sx,sy,SH.beam.w,SH.beam.h,0,-bh/2,len,bh);ctx.restore();}
   else{ctx.globalAlpha=a*.9;ctx.strokeStyle='#c8fff4';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(q.x,oy);ctx.lineTo(tx,ty);ctx.stroke();}
   ctx.globalAlpha=1;const fs=bh*2.6;
   if(si)ctx.drawImage(si,sheetFrame('bstart',ag,ff)*64,0,64,64,q.x-fs/2,oy-fs/2,fs,fs);
   if(hi)ctx.drawImage(hi,sheetFrame('bhit',ag,ff)*64,0,64,64,tx-fs/2,ty-fs/2,fs,fs);}
  // 체력 막대
  ctx.globalAlpha=1;const big=G(()=>!!window.__STORYWORLD_UI_COMBAT_R1021__?.on?.(),false),w=Math.max(big?96:64,D*(big?1.6:1.3)),cbh=big?8:5,hp=clamp(S.core.hp/st.max,0,1);ctx.globalAlpha=G(()=>window.__STORYWORLD_SURVIVAL_FEW_R4250__.barDim(c,hp),1);/* R4250: 막대가 그 위에서 싸우는 몸을 가리지 않게 */ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(q.x-w/2-1,top-cbh-2,w+2,cbh+2);ctx.fillStyle=hp>.35?'#7fe0d0':'#ff7a5a';ctx.fillRect(q.x-w/2,top-cbh-1,w*hp,cbh);
  // R1021: 가운데 막대가 정화 구슬 체력임을 글로(사용자 2026-11-14 "가운데 체력바로 정화구슬 체력알게") — 위쪽 HUD 의 같은 막대는 R1021 이 숨긴다
  if(big&&typeof ctx.fillText==='function'){const cur=Math.max(0,Math.ceil(Number.isFinite(+S.core.hp)?+S.core.hp:0)),mx=Math.max(1,Math.round(Number.isFinite(+st.max)?+st.max:1));coreLabelText='정화 구슬 '+cur+'/'+mx;
   ctx.font='700 12px "Nanum Myeongjo","SWFace","Noto Serif KR",Batang,serif';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillText(coreLabelText,q.x+1,top-cbh-3);ctx.fillStyle=hp>.35?'#dffaf4':'#ffd2c4';ctx.fillText(coreLabelText,q.x,top-cbh-4);stats.coreLabel=(stats.coreLabel||0)+1;}
  ctx.globalAlpha=1;// 경험치 조각
  const gs=sheetImg('gem'),g0=gs?null:G(()=>readyImage(GEM),null)?.image,gk=Math.max(.32,ah*.0055);// 조각 높이 ≈ 영웅 키의 1/4
  const gv=[],gp=[];for(const g of gems){const p=project(g.x,g.y);if(p.x<-20||p.y<-20||p.x>W+20||p.y>H+20)continue;gv.push(g);gp.push(p);}
  const gi=low()&&gemThinOn()?gemThin(gp,16*gk):null;stats.gemDrawn=gi?gi.length:gp.length;stats.gemOnScreen=gp.length;
  for(let n=0,N=gi?gi.length:gp.length;n<N;n++){const j=gi?gi[n]:n,g=gv[j],p=gp[j];
   if(gs){const f=(sheetFrame('gem',t)+((g.x*7+g.y*13)|0))%SH.gem.n;ctx.drawImage(gs,f*32,0,32,48,p.x-16*gk,p.y-45*gk,32*gk,48*gk);}
   else if(g0&&(g0.naturalWidth||g0.width)>0)ctx.drawImage(g0,p.x-4,p.y-14,8,16);else{ctx.fillStyle='#d8b86a';ctx.fillRect(p.x-2,p.y-8,4,8);}}
  const ts=sheetImg('tail');if(ts){tails=tails.filter(x=>t-x.at<SH.tail.n/16);for(const x of tails){const p=project(x.x,x.y);ctx.drawImage(ts,sheetFrame('tail',t-x.at,16)*32,0,32,48,p.x-16*gk*1.4,p.y-24*gk*1.4-ah*.25,32*gk*1.4,48*gk*1.4);}}
 }catch(e){fail(e);}finally{ctx.restore();}}

// ── HUD ──
let hudEl=null,towerHudTimer=0;
function hud(on){try{if(!hudEl||!hudEl.isConnected){subs(null);hudEl=document.createElement('div');hudEl.id='r600Hud';hudEl.innerHTML='<div class="s"></div><div class="c"><i></i></div><div class="x"><i></i></div>';document.body.appendChild(hudEl);}
 try{document.body.classList.toggle('r600On',!!(on&&here()));const bb=document.getElementById('bossbar');const br=bb&&!bb.classList.contains('hidden')?bb.getBoundingClientRect():null,showB=!!(br&&br.height>0&&getComputedStyle(bb).display!=='none'&&getComputedStyle(bb).visibility!=='hidden');/* bossbar 는 position:fixed 라 offsetParent 가 늘 null — 크기로 본다 */hudEl.classList.toggle('low',showB);hudEl.style.top=showB?Math.round(br.bottom+6)+'px':'';}catch(_){}
 if(on&&S?.active&&S.moving&&!S.over){hudEl.querySelector('.s').textContent='무한 생존 · 다음 지역으로 이동 · '+S.moving;hudEl.classList.add('on');return;}
 if(!on||!here()){hudEl.classList.remove('on');return;}hudAt=G(()=>time,0);const X=extOf(S.ids[S.i]),def=X?{title:X.title}:G(()=>regionById[room.id],null),st=CS();
 const ph=S.phase==='pre'?(spawning(S,hudAt)?'몰려오는 적':'남은 적 정리'):S.phase==='boss'?(S.bossUp?'보스전':'보스 서사'):S.phase==='handoff'?'마지막 대면':'정화 완료';
 const wtx=wingsShow()&&S.phase!=='handoff'?String(G(()=>WG().hudText(),'')||''):'';/* R1430 본진 방어전 안내 줄 */
 hudEl.querySelector('.s').textContent=(wtx?'무한 생존 '+(S.loop?(S.loop+1)+'회차 · ':'· ')+wtx+' · 처치 '+S.kills:'무한 생존 '+(S.loop?(S.loop+1)+'회차 · ':'· ')+(S.i+1)+'/'+S.ids.length+' '+(def?.title||'')+' · '+ph+' · 처치 '+S.kills)+(choiceQ?' · 강화 '+choiceQ+' 대기('+Math.max(0,Math.ceil(((S.choiceIdx||0)+1)*CHOICE_EVERY-(S.playT||0)))+'초)':'');
 const tw=G(()=>window.__STORYWORLD_TOWER_R1431__.state(),null);/* R1529: 탑 안에서도 본진 물결·둥지 줄이 남아 있던 것 → 층·보스. 입장 중에는 층이 0 이고 고르기 창이 게임을 멈추므로 층이 정해질 때까지 다시 본다 */
 if(tw?.active){hudEl.querySelector('.s').textContent='무한의 탑'+(tw.floor>0?' · '+tw.floor+'층'+(tw.boss?' · '+tw.boss:'')+' · 처치 '+S.kills:'');if(!(tw.floor>0&&tw.boss)&&!towerHudTimer)towerHudTimer=setTimeout(()=>{towerHudTimer=0;hud(true);},300);}
 hudEl.querySelector('.c i').style.width=(100*clamp(S.core.hp/st.max,0,1)).toFixed(1)+'%';
 hudEl.querySelector('.x i').style.width=(100*clamp(S.xp/xpNeed(S.lv),0,1)).toFixed(1)+'%';hudEl.classList.add('on');}catch(e){fail(e);}}

// ── 시작 ──
function difficultyPicker(){ensureCss();const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const pct=v=>(v>=1?'+':'')+Math.round((v-1)*100)+'%';
 openPanel('<div class="eyebrow">무한 생존 · 난이도</div><h2>얼마나 깊이 버틸까요</h2><p class="small">정화 코어를 지키며 몰려오는 적을 버팁니다. 난이도는 몹 체력·동시 등장 수·몹이 주는 피해·경험치에 반영됩니다. 강화 창은 난이도와 관계없이 77초마다 한 번, 쌓인 강화를 한꺼번에 고릅니다.</p>'+
  '<div class="r600Diffs">'+Object.keys(DIFFS).map(id=>{const d=DIFFS[id];return '<button type="button" class="r600Diff'+(id===pickedDiff?' sel':'')+'" data-r600diff="'+id+'"><b>'+esc(d.name)+'</b><span>'+esc(d.text)+'</span><em>몹 체력 '+pct(d.hp)+' · 몹 수 '+pct(d.cap)+' · 받는 피해 '+pct(d.dmg)+' · 경험치 '+pct(d.xp)+' · 보스 '+bossPlan(id).n+'마리</em></button>';}).join('')+'</div>'+(WG()?String(G(()=>WG().optionHtml(),'')||''):'')+String(G(()=>window.__STORYWORLD_SURVIVAL_FEW_R4250__.optionHtml(),'')||'')+String(G(()=>window.__STORYWORLD_SURVIVAL_GUIDE_R1498__.html(),'')||'')+'<div class="actions"><button id="r600Back">뒤로</button></div>');
 try{WG()?.optionBind?.();}catch(e){fail(e);}/* R1430 본진 방어전 켜기 칸 */try{window.__STORYWORLD_SURVIVAL_FEW_R4250__?.optionBind();}catch(e){fail(e);}/* R4250 적고 강한 싸움 시험판 */
 for(const b of document.querySelectorAll('[data-r600diff]'))b.onclick=()=>{pickedDiff=b.getAttribute('data-r600diff');heroPicker();};
 const back=document.getElementById('r600Back');if(back)back.onclick=()=>{pending=false;try{showTitle();}catch(e){fail(e);}};}
// R1171(사용자 2026-11-18 12:20Z "모바일에서 생존모드로 페르소나및 히든에고영웅 플래이가안됨"): 영웅 고르기 창이 HEROES 8명만 보여 줘
//  EGO(환도 위 형상 R1046)·페르소나(라우렌 위 형상 R1113)를 고를 길이 없었다(배치 창 777 → 영입 → 교대로만). 해금됐으면 칸을 맨 뒤에 두고,
//  창이 열린 동안 7·7·7(키, code 로 읽음)이나 제목 7연타(모바일)로 해금한다(R1057·R1148 과 같은 저장 unlock('secret-777')).
//  시작은 원래 영웅으로 새 게임을 연 뒤 그 형상 표식만 켠다(배치 창 R720 이 idOf 로 주인을 'ego'/'persona' 로 따라간다). 멀티 입장은 그대로(서버가 형상을 모름).
const FORMS_R1171=Object.freeze({ego:Object.freeze({base:'hwando',field:'egoSovereignR1046',api:'__STORYWORLD_EGO_SOVEREIGN_R1046__'}),persona:Object.freeze({base:'lauren',field:'personaHeroR1113',api:'__STORYWORLD_PERSONA_HERO_R1113__'})});
const isFormR1171=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(FORMS_R1171,id);
const baseHero=id=>isFormR1171(id)?FORMS_R1171[id].base:id;
function pickIds(H,on){const ids=Object.keys(H||{});for(const k in FORMS_R1171){let u=false;try{u=on(k)===true;}catch(_){u=false;}if(u&&ids.includes(FORMS_R1171[k].base))ids.push(k);}return ids;}
function secretStep(s,t,need){if(!Number.isFinite(t))return {s:{n:0,at:NaN},fire:false};const at=+s?.at,c=Number.isFinite(at)&&t-at>=0&&t-at<=1500?(+s.n||0)+1:1;if(c>=need)return {s:{n:0,at:NaN},fire:true};return {s:{n:c,at:t},fire:false};}
const formApiR1171=id=>isFormR1171(id)?G(()=>window[FORMS_R1171[id].api],null):null;
const formUnlockedR1171=id=>G(()=>formApiR1171(id).unlocked()===true,false);
function unlockFormsR1171(){let any=false;for(const k in FORMS_R1171){try{const a=formApiR1171(k);if(a&&typeof a.unlock==='function'){a.unlock('secret-777');any=true;}}catch(e){fail(e);}}if(any)stats.formUnlocks=(stats.formUnlocks||0)+1;return any;}
function applyFormR1171(id){try{const p=G(()=>player,null);if(!p)return false;for(const k in FORMS_R1171)if(p.hero===FORMS_R1171[k].base&&k!==id){p[FORMS_R1171[k].field]=false;try{formApiR1171(k)?.setForm?.(false);}catch(e){fail(e);}}
 if(!isFormR1171(id))return false;const f=FORMS_R1171[id];if(p.hero!==f.base)return false;const a=formApiR1171(id);let on=false;try{on=a&&typeof a.setForm==='function'?a.setForm(true)===true:false;}catch(e){fail(e);}if(!on&&formUnlockedR1171(id))p[f.field]=true;
 if(p[f.field]===true){stats.formStarts=(stats.formStarts||0)+1;return true;}return false;}catch(e){fail(e);return false;}}
let pickerSecret={key:{n:0,at:NaN},tap:{n:0,at:NaN}},pickerOpen=null;
const pickerOn=()=>{try{return !!pickerOpen&&G(()=>modal,false)&&!!document.querySelector('#panel [data-r600hero]');}catch(_){return false;}};
const nowMs=()=>G(()=>performance.now(),Date.now());
function pickerSecretFire(){if(unlockFormsR1171()&&pickerOpen)try{pickerOpen();}catch(e){fail(e);}}
try{window.addEventListener('keydown',ev=>{try{if(!pickerOn())return;if(ev.code!=='Digit7'&&ev.code!=='Numpad7'){pickerSecret.key={n:0,at:NaN};return;}if(ev.repeat)return;const r=secretStep(pickerSecret.key,nowMs(),3);pickerSecret.key=r.s;if(r.fire)pickerSecretFire();}catch(e){fail(e);}},true);
 window.addEventListener('click',ev=>{try{if(!pickerOn())return;if(!ev.target?.closest?.('#panel h2')){pickerSecret.tap={n:0,at:NaN};return;}const r=secretStep(pickerSecret.tap,nowMs(),7);pickerSecret.tap=r.s;if(r.fire)pickerSecretFire();}catch(e){fail(e);}},true);}catch(e){fail(e);}
// 영웅 고르기: 스토리 모드 영웅 고르기처럼 초상화·역할·패시브·Q 설명을 보여 주고, 영웅을 눌러 바꿔 본 뒤 '이 영웅으로 시작'.
function heroPicker(keep){ensureCss();const H=G(()=>HEROES,{}),ids=pickIds(H,formUnlockedR1171);pickerSecret={key:{n:0,at:NaN},tap:{n:0,at:NaN}};const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const prof=id=>isFormR1171(id)?G(()=>formApiR1171(id).profile||formApiR1171(id).data.profile,null)||{}:null;const art=id=>(isFormR1171(id)?G(()=>urlFor(prof(id).portrait),''):'')||G(()=>urlFor(window.__STORYWORLD_HEROES_R108__.portraitPath(baseHero(id))),'assets/r108/heroes/'+baseHero(id)+'.webp'),face=id=>G(()=>urlFor(heroArt[baseHero(id)].idle.front),art(id));const nameOf=id=>(isFormR1171(id)&&prof(id).name)||H[baseHero(id)]?.name||id;
 const role=id=>isFormR1171(id)?('HIDDEN · '+(prof(id).title||prof(id).role||nameOf(id))):(G(()=>window.__STORYWORLD_HEROES_R108__.roles[id],'')||'');
 let sel=keep&&ids.includes(keep)?keep:G(()=>window.__STORYWORLD_POLISH_R101__?.pickedHero?.(),null);if(!ids.includes(sel))sel=H.hwando?'hwando':ids[0];
 const detail=id=>{const h=H[baseHero(id)]||{},p=prof(id)||{}/* R2980: EGO·페르소나는 제 패시브·Q */,ranged=!h.melee&&Number(h.range)>4;return '<div class="pt"><img alt="'+esc(nameOf(id))+'" src="'+esc(art(id))+'" onerror="this.onerror=null;this.src=\''+esc(face(id))+'\'"></div><div class="info"><div class="role">'+esc(role(id))+'</div><div class="nm">'+esc(nameOf(id))+'</div><div class="tags"><span>'+(ranged?'원거리':'근거리')+'</span>'+(h.resource?'<span>'+esc(h.resource)+'</span>':'')+'</div><p><b>패시브</b> '+esc(p.passive||h.passive||'')+'</p><p><b>Q</b> '+esc(p.special||h.special||'')+'</p></div>';};
 openPanel('<div class="eyebrow">무한 생존 · 영웅 고르기 · 난이도 '+esc(diffOf(pickedDiff).name)+'</div><h2>누구의 기억으로 버틸까요</h2><p class="small">정화 코어를 지키며 몰려오는 적을 버팁니다. 이 모드는 저장하지 않습니다.</p>'+
  '<div class="r600Heroes">'+ids.map(id=>'<button type="button" data-r600hero="'+esc(id)+'" class="'+(id===sel?'sel':'')+'"><img alt="" src="'+esc(face(id))+'"><span>'+esc(nameOf(id))+'</span></button>').join('')+'</div><div class="r600Stage" id="r600Stage">'+detail(sel)+'</div><div class="actions"><button id="r600Go">이 영웅으로 시작</button><button id="r600Back">난이도로</button></div>');
 for(const b of document.querySelectorAll('[data-r600hero]'))b.onclick=()=>{sel=b.getAttribute('data-r600hero');for(const x of document.querySelectorAll('[data-r600hero]'))x.classList.toggle('sel',x===b);const st=document.getElementById('r600Stage');if(st)st.innerHTML=detail(sel);};
 pickerOpen=()=>heroPicker(sel);const go=document.getElementById('r600Go');if(go)go.onclick=()=>{pickerOpen=null;start(sel,pickedDiff);};
 const back=document.getElementById('r600Back');if(back)back.onclick=()=>{pickerOpen=null;difficultyPicker();};}
async function start(hero,diff){try{pending=false;stats.starts++;deactivate();if(diff)pickedDiff=diff;S=fresh(hero||'hwando',pickedDiff);S.wingsR1430=G(()=>WG().enabled()===true,false);/* R1430: 본진 방어전이 기본 방식(끄기 스위치 storyworld.r1430.wings {"on":false}) */choiceQ=0;spawnAt0=0;tainted=true;
 /* 스토리 세이브가 있으면 엔진 newGame 이 '새 여정 확인'을 요구하며 막는다(덮어쓰기 보호). 생존은 저장을 아예 쓰지 않으므로 이 한 번만
    'R73 새 여정 확인됨'으로 답해 통과시킨다 — 덮어쓰기 대기(pendingOverwrite5)는 켜지 않으므로 기존 세이브를 지우는 길도 타지 않는다. */
 const SL=window.__STORYWORLD_SAVE_SLOTS_R73__,liftSlots=!!SL;if(liftSlots){try{window.__STORYWORLD_SAVE_SLOTS_R73__=Object.freeze({...SL,confirmedNew:()=>true});}catch(e){fail(e);}}
 alignR101Hero(baseHero(S.hero));entering++;let ok;try{ok=await newGame(baseHero(S.hero));}finally{entering--;if(liftSlots)try{window.__STORYWORLD_SAVE_SLOTS_R73__=SL;}catch(e){fail(e);}}try{window.__STORYWORLD_INTRO_VIDEO_R309__?.skip?.();}catch(_){}/* 생존은 스토리 오프닝 영상 없이 바로 */if(ok===false||!S?.active){deactivate();return false;}
 for(let i=0;i<100&&G(()=>loading,false);i++)await new Promise(r=>setTimeout(r,100));
 applyFormR1171(S.hero);/* R1171: EGO·페르소나 = 원래 영웅 + 형상 표식(고른 게 보통 영웅이면 남은 표식을 끈다) */
 try{storyQueue=[];storyScene=null;storyDone=null;if(G(()=>modal,false))closePanel(true);}catch(_){}
 if(!S.ids.length){deactivate();return false;}return await go(0);}catch(e){fail(e);deactivate();return false;}}
function titleButton(){const panel=document.getElementById('panel'),normal=document.getElementById('campaignNew54')||document.getElementById('newBtn');if(!panel||!normal||document.getElementById('survivalStartR600'))return;
 const b=document.createElement('button');b.id='survivalStartR600';b.type='button';b.textContent='무한 생존으로 시작';b.title='맵 중앙의 정화 코어를 지키며 서사 순서대로 몰려오는 적을 버팁니다(저장하지 않음)';
 b.onclick=()=>{pending=true;difficultyPicker();};const cin=document.getElementById('cinemaStartR461');if(cin&&cin.parentNode)cin.parentNode.insertBefore(b,cin);else(normal.parentNode||panel).appendChild(b);stats.titleButtons=(stats.titleButtons||0)+1;}

// ── 엔진 연결 ──
// ── R1149 멀티플레이 ──
// 방장: 협동 방 안에서 새 게임 없이 바로 첫 지역으로(협동 세션이 이미 판을 갖고 있고, 혼자 하기 저장은 협동이 따로 보존한다).
async function startHost(hero,diff){try{pending=false;stats.starts++;deactivate();if(diff)pickedDiff=diff;S=fresh(hero||'hwando',pickedDiff);S.multi=true;S.wingsR1430=G(()=>WG().enabled()===true,false);/* R1430: 멀티도 본진 방어전 */choiceQ=0;spawnAt0=0;tainted=true;
 try{storyQueue=[];storyScene=null;storyDone=null;if(G(()=>modal,false))closePanel(true);}catch(_){}
 if(!S.ids.length){deactivate();return false;}return await go(0);}catch(e){fail(e);deactivate();return false;}}
// 손님: 방장이 알린 지역(단계 i·회차·난이도)의 생존 무대를 먼저 만들어 둔다 → 이어지는 협동 지역 불러오기가 이 무대(직사각형 지형·정화 코어)를 쓴다. 몹·단계는 돌리지 않는다.
let guestPaths=null,guestForce=false;
function guestEnter(info){try{guestForce=false;if(!info||typeof info.id!=='string')return false;const def=G(()=>regionById[info.id],null);if(!def)return false;const duel=info.duel===true;
 const same=!!stageRoom&&stageRoom.id===info.id&&G(()=>room,null)===stageRoom&&G(()=>zone,null)===info.id,keep=same&&(stageRoom.survivalR600.duelR1430===true)===duel?stageRoom:null;
 guestForce=same&&!keep;/* R1430: 같은 지역 이름으로 본진↔일기토 방을 오갈 때는 무대가 달라 손님도 다시 불러와야 한다(협동은 같은 지역이면 안 불러온다) *//* 같은 지역 다시 알림(늦은 참가·다시 도전): 협동이 지역을 다시 불러오지 않으므로 지금 무대를 그대로 쓴다 */
 if(!S||!S.active||!S.guest||S.over||S.diff!==info.diff){deactivate();try{if(G(()=>modal,false))closePanel(true);}catch(_){}S=fresh(G(()=>player.hero,'hwando'),info.diff);S.guest=true;S.multi=true;choiceQ=0;tainted=true;}
 const i=clamp(Math.floor(+info.i)||0,0,Math.max(0,S.ids.length-1)),X=duel?null:extOf(S.ids[i]),fit=X?X.host===info.id:S.ids[i]===info.id;
 narrStop();gems=[];beams=[];tails=[];S.ready=false;S.i=i;S.loop=Math.max(0,Math.floor(+info.loop)||0);S.phase='pre';S.narrating=false;S.narrEndAt=NaN;S.bossUp=false;S.clearAt=NaN;S.moving=String((fit&&X?X.title:def.title)||'');hud(true);
 stageRoom=keep||buildRoom(info.id,fit?X:null,duel?{id:info.id,box:duelBoxOf(info.id)}:null);if(duel&&!keep){stageRoom.props=[];stageRoom.survivalR600.duelR1430=true;}const sheets=survivalSheets(window.__STORYWORLD_PHASE1__?.controller?.state?.three?.renderer?.capabilities?.maxTextureSize);stageRoom.survivalR600.pagedBeam=sheets.pagedBeam;
 if(guestPaths)guestPaths.def.paths=guestPaths.old;guestPaths={def,old:def.paths};def.paths=[...new Set([...(def.paths||[]),...rosterPaths(stageRoom.survivalR600.roster),ORB,GEM,...sheets.paths,...(G(()=>WG().enabled()?WG().paths():[],[])||[])])];return true;}catch(e){fail(e);return false;}}
function guestReady(ok){try{if(guestPaths){guestPaths.def.paths=guestPaths.old;guestPaths=null;}if(!S?.guest)return false;S.moving='';
 if(!ok||G(()=>room,null)!==stageRoom){hud(true);return false;}stats.stages++;S.stageAt=G(()=>time,0);S.ready=true;hud(true);return true;}catch(e){fail(e);return false;}}
// 손님: 방장이 스냅샷에 실어 보낸 생존 상태를 받는다(정화 코어·레벨·조각·빛줄기·판 끝).
function guestSync(st){try{if(!S?.guest||!st||typeof st!=='object')return false;const n=(v,d=0)=>Number.isFinite(+v)?+v:d;
 S.loop=Math.max(0,Math.floor(n(st.loop)));if(['pre','boss','clear','handoff'].includes(st.phase))S.phase=st.phase;S.bossUp=st.bossUp===true;S.lv=Math.max(1,Math.floor(n(st.lv,1)));S.xp=Math.max(0,n(st.xp));S.kills=Math.max(0,Math.floor(n(st.kills)));S.narrating=st.spawning===true;
 if(st.core&&typeof st.core==='object'){const lv={};for(const u of CORE_UPS){const k=Math.floor(n(st.core.lv&&st.core.lv[u.id]));if(k>0)lv[u.id]=Math.min(u.max,k);}S.core.lv=lv;S.core.hp=clamp(n(st.core.hp),0,CS().max);S.core.hitAt=n(st.core.hitAt,-9);}
 const flat=Array.isArray(st.gems)?st.gems.slice(0,GEM_CAP*2):[];gems=[];for(let k=0;k+1<flat.length;k+=2)if(Number.isFinite(+flat[k])&&Number.isFinite(+flat[k+1]))gems.push({x:+flat[k],y:+flat[k+1],v:1});
 const bf=Array.isArray(st.beams)?st.beams.slice(0,60):[];beams=[];for(let k=0;k+2<bf.length;k+=3)if(Number.isFinite(+bf[k])&&Number.isFinite(+bf[k+1])&&Number.isFinite(+bf[k+2]))beams.push({x:+bf[k],y:+bf[k+1],at:+bf[k+2]});
 if(st.w1430&&typeof st.w1430==='object'&&WG()){S.wingsR1430=true;try{WG().guestSync(st.w1430,S,stageRoom);}catch(e){fail(e);}}else if(S.wingsR1430){S.wingsR1430=false;try{WG().guestSync(null,S,stageRoom);}catch(e){fail(e);}}
 if(st.over===true&&!S.over){S.over=true;S.overWhy=st.why==='core'?'core':'hero';S.overAt=G(()=>time,0);S.overWall=performance.now();S.overSecs=Math.max(0,Math.floor(n(st.secs)));narrStop();S.panelAfter=S.overWall+(S.overWhy==='core'?DIE_MS:0);}
 return true;}catch(e){fail(e);return false;}}
function guestFrame(){if(!S?.guest||!here())return;const t=G(()=>time,0);if(S.over&&performance.now()>=(S.panelAfter||0)&&!G(()=>modal,false)&&!G(()=>loading,false))resultPanel();if(t-hudAt>.25||t<hudAt)hud(true);}
// 손님: 방장 스냅샷에 처음 나온 몹을 이 무대의 몹 명부(같은 그림·같은 설정)로 만들어 둔다 → 협동 스냅샷 적용이 그 몸에 값을 덧씌운다.
function guestMob(row){try{if(!S?.guest||!here()||!row||typeof row.id!=='string')return false;if(room.enemies.some(e=>e.id===row.id))return true;const R=room.survivalR600.roster,def=G(()=>regionById[room.id],null);
 const src=[...R.normal,R.boss,R.mid].filter(Boolean).find(e=>e.nativeId===row.nativeId);if(!src?.profile||!def)return false;
 const e=actor3(src.profile,row.id,+row.x||0,+row.y||0,row.boss===true,'STORY',def,row.midboss===true);if(!e)return false;if(!e.nativeId)e.nativeId=src.nativeId;if(src.r1439Dream)e.r1439Dream=src.r1439Dream;/* R1439 */e.survivalR600=true;room.enemies.push(e);return true;}catch(e){fail(e);return false;}}
const r2=v=>Math.round(v*100)/100;
function publicState(){if(!S||!S.active||S.guest)return null;const t=G(()=>time,0);
 return {v:1,i:S.i,loop:S.loop,diff:S.diff,phase:S.phase,bossUp:!!S.bossUp,spawning:!!(S.ready&&spawning(S,t)),lv:S.lv,xp:Math.round(S.xp),kills:S.kills,core:{hp:Math.round(S.core.hp),lv:{...S.core.lv},hitAt:r2(+S.core.hitAt||-9)},
  gems:gems.slice(0,GEM_CAP).flatMap(g=>[r2(g.x),r2(g.y)]),beams:beams.slice(-20).flatMap(b=>[r2(b.x),r2(b.y),r2(b.at)]),over:!!S.over,why:S.overWhy||null,secs:S.over?(S.overSecs||0):Math.round((Date.now()-S.startWall)/1000),hostPend:choiceQ+pickRem,w1430:wingsOn()?G(()=>WG().mpPublic(),null):null};}
// 방장: 손님이 고른 영웅 강화를 그 손님 영웅(협동이 player 자리에 끼운 몸)에 적용한다. 정화 코어 강화는 받지 않는다.
function coopPick(uid){try{if(!mpHost()||S.over)return false;if(uid==='mend'){player.hp=Math.min(maxHP(),player.hp+maxHP()*.4);return true;}
 const u=UPGRADES.find(x=>x&&x.id===uid&&!x.dream);if(!u)return false;const k=typeof upgradeKey==='function'?upgradeKey(u):u.id;if(+(player.upgrades?.[k]||0)>=u.max)return false;apply({id:'u:'+u.id,key:k,kind:'hero'});return true;}catch(e){fail(e);return false;}}
const towerRoom=id=>G(()=>window.__STORYWORLD_TOWER_R1431__?.ownsRoom?.(id,'STORY')===true,false);// R1782: 같은 지역에 선 무한의 탑 방은 탑이 답한다
function install(){makeNative=makeRoom;
 const EX=window.__STORYWORLD_EXPLORATION__;if(EX&&typeof EX.layout==='function'){if(!EX.survivalR600)nativeEX=EX;const own={};for(const k of Object.keys(EX))own[k]=EX[k];own.layout=function(id,...a){if(stageRoom&&S?.active&&id===stageRoom.id&&G(()=>layer,'')==='STORY'&&!towerRoom(id))return stageRoom.exploration;return EX.layout.call(EX,id,...a);};own.survivalR600=true;try{window.__STORYWORLD_EXPLORATION__=Object.freeze(own);}catch(e){fail(e);}}
 const getBase=getRoom;getRoom=function(id=zone,l=layer){if(stageRoom&&S?.active&&id===stageRoom.id&&l==='STORY'&&!towerRoom(id))return stageRoom;return getBase.apply(this,arguments);};
 const enterBase=enterRegion;enterRegion=async function(...a){
  const towerEntry=G(()=>window.__STORYWORLD_TOWER_R1431__?.ownsWingTransition?.(a[0],a[2])===true,false);
  if(!entering&&S?.active&&!towerEntry){/* 메뉴 '쉼터로' 등 생존 밖으로 나가는 길은 타이틀로(엔진 진행이 생존용 새 게임이라 그대로 들어가면 자동 저장이 스토리 슬롯을 덮는다) */deactivate();try{showTitle();}catch(e){fail(e);}setTimeout(()=>{try{if(!S?.active&&!document.getElementById('survivalStartR600'))showTitle();}catch(e){fail(e);}},120);/* 바깥 감싸기가 창을 닫아도 타이틀이 남게 */return false;}return enterBase.apply(this,a);};
 const tickBase=tick;tick=function(dt){if(S?.guest){const r=tickBase.apply(this,arguments);try{guestFrame();}catch(e){fail(e);}return r;}try{snapCoreWalkers();}catch(e){fail(e);}const t0=G(()=>time,0);const r=tickBase.apply(this,arguments);try{if(mpHost()&&here()&&S.ready&&!S.over&&!G(()=>loading,false)&&!mpAlive().length){if(wingsDuel()&&G(()=>WG().duelLost()===true,false)){stats.duelLost=(stats.duelLost||0)+1;S.duelGraceWall=performance.now()+12000;/* R1430: 멀티 일기토에서 모두 쓰러지면 판을 끝내지 않고 본진으로 — 협동 부활(8초)이 일으켜 세울 때까지 기다린다 */}else if(!(wingsOn()&&performance.now()<(S.duelGraceWall||0))){stats.deaths++;over('hero');}}}catch(e){fail(e);}/* R1149: 멀티는 모두 쓰러져야 판이 끝난다 *//* 캠페인 연출(R317 궁전 장면·R368 배신 영상 등)은 modal/loading 없이 tick 을 일찍 돌려보내 엔진 시간을 멈춘다 — 생존 단계는 엔진이 실제로 흘린 시간만큼만 진행 */const adv=G(()=>time,0)-t0;try{if(here()&&S.over&&!S.leaving&&performance.now()>=(S.panelAfter||0)&&!G(()=>modal,false)&&!G(()=>loading,false)){stats.resultRecovered=(stats.resultRecovered||0)+1;resultPanel();}/* 결과 창을 Esc 로 닫았으면 다시 띄운다(다시 도전·처음 화면 전까지 멈춤) */}catch(e){fail(e);}try{if(here()&&adv>0&&!G(()=>modal,false)&&!G(()=>loading,false)&&(player.hp>0||mpHost()&&mpAlive().length>0)){if(choosing&&!S.over){choosing=false;choiceQ+=Math.max(1,pickRem);pickRem=0;S.forceChoice=true;stats.choiceRecovered=(stats.choiceRecovered||0)+1;}/* 카드를 고르지 않고 창이 닫혔으면(Esc 등) 다시 띄운다 */S.playT=(S.playT||0)+adv;step(adv);showChoice();}}catch(e){fail(e);}/* R3020: 탑에서 고르다 창이 닫혔으면 남은 만큼 되돌려 두고, 단추를 맞춘다 */try{if(adv>0&&inTower()&&!S.over&&!G(()=>modal,false)&&!G(()=>loading,false)&&player.hp>0&&!G(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,false)){if(choosing){choosing=false;choiceQ+=Math.max(1,pickRem);pickRem=0;S.forceChoice=false;}}pickButton();}catch(e){fail(e);}return r;};
 rawGainXP=gainXP;gainXP=function(v,...a){if(here()&&inKill){if(Number.isFinite(+v)&&+v>0&&inKill.e){gems.push({x:inKill.e.x+(Math.random()-.5)*.4,y:inKill.e.y+(Math.random()-.5)*.4,v:+v*(inKill.e.r4250?.n||1)/* R4250 시험판: 몸 하나가 대신한 마릿수만큼 */});
   if(gems.length>GEM_CAP){const a0=gems.shift(),b0=gems[0];b0.v+=a0.v;}}return;}return rawGainXP.call(this,v,...a);};
 const hitBaseR600=hitEnemy;hitEnemy=function(...a){if(!here())return hitBaseR600.apply(this,a);inHitR600++;try{return hitBaseR600.apply(this,a);}finally{inHitR600--;}};
 const killBase=killEnemy;killEnemy=function(e,...a){const first=!!e&&!e.deadRecorded;if(!here()||!first)return killBase.apply(this,[e,...a]);inKill={e};let r;const hideBoss=!!(e.boss&&['last301','hando01'].includes(G(()=>zone,'')));/* R75 마지막 결투·두 주인의 성(hando01) 처치 가로채기(보스를 10%로 살려 두는 스토리 연출)는 e.boss 로 고른다 — 생존에서는 이 한 번 동안만 보스 표시를 내린다 */if(hideBoss)e.boss=false;try{r=killBase.apply(this,[e,...a]);}finally{inKill=false;if(hideBoss)e.boss=true;stripPointDrops();}
  try{if(e.deadRecorded){S.kills++;S.stageKills++;stats.kills++;const st=CS();S.core.hp=Math.min(st.max,S.core.hp+st.heal*(e.r600Boss?(e.r1135Heal>0?e.r1135Heal:15):1));}}catch(err){fail(err);}return r;};
 if(typeof finishEncounter==='function'){const base=finishEncounter;finishEncounter=function(...a){if(here())return;return base.apply(this,a);};}
 if(typeof saveGame==='function'){const base=saveGame;saveGame=function(...a){if(S?.active){stats.saveBlocked++;return true;/* 생존은 쓸 것이 없음 — 쓰지 않고 '저장됨'으로 답해 메뉴 '처음 화면'이 막히지 않게 */}if(tainted){stats.saveBlocked++;return false;}return base.apply(this,a);};}
 if(typeof guideStep==='function'){const base=guideStep;guideStep=function(...a){if(here()){try{guide=false;}catch(_){}return;}return base.apply(this,a);};}
 // 코어·빛줄기·조각은 엔진 그리기 순서 안(지형 위, 배우 그리기 전 — 출구 표식 자리)에서 그린다. draw 뒤에 그리면 프레임 명령이 이미 넘어가 화면에 닿지 않는다.
 if(typeof drawExits==='function'){const base=drawExits;drawExits=function(...a){if(here())return;return base.apply(this,a);};}
 if(typeof updateHUD==='function'){const base=updateHUD;let plain='';updateHUD=function(...a){const r=base.apply(this,a);try{const el=document.getElementById('hint');if(el){const tx=el.textContent||'';if(!/포탈|표식|제단|기록/.test(tx))plain=tx;else if(here()&&plain)el.textContent=plain;}}catch(e){fail(e);}return r;};}
 if(typeof drawEnemy==='function'){const base=drawEnemy;drawEnemy=function(e,...a){let A=null;if(e&&e.r600AtCore&&here()){try{A=coreSwing(e,G(()=>time,0));}catch(err){fail(err);A=null;}}
 if(!A)return base.apply(this,[e,...a]);const mv=e.moving;e.attack=A;e.moving=false;stats.coreSwingDraws=(stats.coreSwingDraws||0)+1;try{return base.apply(this,[e,...a]);}finally{if(e.attack===A)e.attack=null;e.moving=mv;}};}
if(typeof drawProp==='function'){const base=drawProp;drawProp=function(p,...a){if(p&&p.r600CoreProp){if(prePass())return;if(here()){try{drawCore();stats.coreDraws=(stats.coreDraws||0)+1;}catch(e){fail(e);}}return;}return base.apply(this,[p,...a]);};}
 if(typeof travel==='function'){const base=travel;travel=function(...a){if(here())return false;return base.apply(this,a);};}
 if(typeof interact==='function'){const base=interact;interact=function(...a){if(here())return false;return base.apply(this,a);};}
 if(typeof enterNarrative==='function'){const base=enterNarrative;enterNarrative=function(...a){if(S?.active)return;return base.apply(this,a);};}
 if(typeof showDeath==='function'){const base=showDeath;showDeath=function(...a){if(S?.guest)return base.apply(this,a);if(S?.active&&!S.over&&mpHost()&&mpAlive().length>0)return base.apply(this,a);/* R1149: 동료가 살아 있으면 협동 부활 규칙으로 */if(S?.active&&!S.over&&mpHost()&&wingsOn())return base.apply(this,a);/* R1430: 멀티에서 마지막 사람이 쓰러져도 협동 쓰러짐 표시는 그대로 남긴다(판 끝·본진 귀환은 tick 이 정한다) */if(S?.active&&!S.over&&wingsDuel()&&G(()=>WG().duelLost()===true,false)){stats.duelLost=(stats.duelLost||0)+1;return;}/* R1430: 일기토에서 쓰러지면 판이 끝나지 않고 본진으로 돌아간다 */if(S?.active&&!S.over){stats.deaths++;over('hero');return;}if(S?.active&&S.over)return;return base.apply(this,a);};}
 if(typeof showTitle==='function'){const base=showTitle;showTitle=function(...a){if(S?.active&&!entering)deactivate();pending=false;const r=base.apply(this,a);try{titleButton();}catch(e){fail(e);}return r;};}
 if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(...a){if(S?.active)deactivate();const r=await base.apply(this,a);if(r!==false&&!entering)tainted=false;return r;};}
 if(typeof newGame==='function'){const base=newGame;newGame=async function(...a){if(!entering&&S?.active)deactivate();const r=await base.apply(this,a);if(r!==false&&!entering)tainted=false;return r;};}
 try{titleButton();}catch(e){fail(e);}}
try{install();}catch(e){fail(e);}
// R1491: 처음 화면이 열려 있는데 '무한 생존으로 시작'이 빠졌으면 다시 붙인다(다른 덧씌움이 처음 화면을 다시 그리다 끊겨도 모드가 사라지지 않게).
try{const iv=setInterval(()=>{try{const m=document.getElementById('modal');if(!m||m.classList.contains('hidden')||S?.active||document.getElementById('survivalStartR600'))return;const n=stats.titleButtons||0;titleButton();if((stats.titleButtons||0)>n)stats.titleHeals=(stats.titleHeals||0)+1;}catch(e){fail(e);}},1000);iv?.unref?.();}catch(_){}
// 창(강화 고르기·결과·메뉴)이 열려 있으면 자막을 감춘다(카드를 가리지 않게).
try{const iv=setInterval(trackBtn,400);iv?.unref?.();}catch(_){}
try{const iv=setInterval(()=>{try{document.body.classList.toggle('r600Modal',!!(S?.active&&G(()=>modal,false)));}catch(_){}},200);iv?.unref?.();}catch(_){}
window.__STORYWORLD_SURVIVAL_R600__=Object.freeze({revision:REV,start,qaCredit:v=>{if(!S?.active)return false;credit(+v||0);return true;},qaGems:(n,x,y,r)=>{if(!S?.active)return false;n=Math.max(0,Math.min(GEM_CAP,Math.floor(+n)||0));r=Number.isFinite(+r)?+r:.2;for(let i=0;i<n;i++)gems.push({x:+x+(Math.random()-.5)*2*r,y:+y+(Math.random()-.5)*2*r,v:0});return gems.length;},qaPlayT:v=>{if(!S?.active)return false;S.playT=Math.max(0,+v||0);return true;},qaGo:i=>S?.active?go(i):false,qaBossIn:()=>S?.active?(bossIn()||null):null,/* R1439 검사: 몹 물결을 기다리지 않고 이 단계 보스를 바로 낸다 */qaCoreHp:v=>{if(!S?.active)return false;S.core.hp=Math.max(0,+v||0);S.core.hitAt=G(()=>time,0);if(S.core.hp<=0&&!S.over){stats.coreLost++;over('core');}return true;},/* 검사·스크린샷용: 코어 체력을 바로 정한다(0 이면 다음 단계에서 파괴) */stageIds:()=>S?[...S.ids]:[],active:()=>!!S?.active,here,inRun,runLevel,towerXp,towerGrowth,towerTough,TOWER_TUNE,tuneAt,/* R3020 */
 /* R1430 본진 방어전 연결(survival-wings-r1430.js 가 부른다) */wings:Object.freeze({S:()=>S,on:wingsOn,show:wingsShow,multi:()=>mpHost(),alive:()=>mpHost()?mpAlive():[],handoff:()=>{const X=extOf(S.ids[S.i]);if(!(X&&X.finale)||!extHandoff())return false;S.phase='handoff';stats.handoffs=(stats.handoffs||0)+1;return true;},ext:()=>extOf(S.ids[S.i])||null,nativeBounds:id=>G(()=>(nativeEX||window.__STORYWORLD_EXPLORATION__).layout(id).bounds,null),nativeWalls:id=>G(()=>(nativeEX||window.__STORYWORLD_EXPLORATION__).layout(id).walls,null)/* R2760 */,go:(i,o)=>{goOpt=o||null;try{return go(i);}finally{goOpt=null;}},next:()=>{const n=advance(S.i,S.loop,S.ids.length);if(n.loop>S.loop)stats.loops++;S.loop=n.loop;return go(n.i);},spawn:(src,at,o)=>spawnAt(src,at,o),swarm,boss:wingBoss,roster:id=>roster(id),guard:(e,frac)=>guardBossHp(e,()=>G(()=>time,0),frac),scenes:(id,part)=>scenesOf(G(()=>regionById[id],null)||{},part),coreTick,gemTick,tokens:attackTokens,baseAtk,coreStats:()=>CS(),living,cap:()=>cap(G(()=>time,0)-S.stageAt,S.i,low(),S.diff),low,over,gemCount:()=>gems.length,gemSum:()=>gems.reduce((s,g)=>s+(+g.v||0),0),creditGems:()=>{let v=0;for(const g of gems)v+=+g.v||0;gems=[];if(v>0)credit(v);return v;},narrate:(sc,o)=>narrPlay(sc,o),prefetch:prefetchNext,busy:()=>entering>0||choosing,prePass}),
 /* R1149 멀티플레이 연결(survival-coop-r1149.js 가 부른다) */coop:Object.freeze({startHost,guestEnter,guestReady,guestSync,guestMob,publicState,guestForce:()=>guestForce,pick:coopPick,guest:()=>!!S?.guest,multi:()=>!!S?.multi,forceChoice:()=>{if(!S?.active||S.guest||S.over||!(choiceQ>0))return false;S.forceChoice=true;showChoice();return choosing;},leave:()=>{if(S?.active&&S.multi)deactivate();}}),
 state:()=>S?{tainted,diff:S.diff,playT:S.playT,choiceIdx:S.choiceIdx,pickRem,narrMinEnd:S.narrMinEnd||0,ready:!!S.ready,startPos:S.startPos||null,i:S.i,loop:S.loop,id:S.ids[S.i],phase:S.phase,narrating:S.narrating,narrEndAt:S.narrEndAt,bossUp:S.bossUp,kills:S.kills,core:{...S.core,stats:CS()},choiceQ,gems:gems.length,over:S.over,ids:S.ids.length,lv:S.lv,hero:S.hero,secs:Math.round(((S.over&&S.overSecs)||(Date.now()-S.startWall)/1000))}:null,
  finaleWave:()=>{try{if(!here()||!S||S.over||!S.ready)return 0;return tickSpawn(true)||0;}catch(e){fail(e);return 0;}},/* R1010 결전 물결 */
 track:()=>prefs.track,setTrack,narr:()=>({playing:narrPlaying(),queued:N.q.length,cur:N.cur?.text||null,list:[N.cur?.text,...N.q.map(x=>x.text)].filter(Boolean)}),narrate:(scenes,opt)=>{try{return here()?narrPlay(scenes,opt):0;}catch(e){fail(e);return 0;}},/* R1010: 결전 대면 서사를 생존 자막으로 */skipNarration:()=>{N.q.length=0;if(S){S.narrMinEnd=0;/* 서사가 벽시계로 이미 끝났어도 남은 최소 웨이브 길이를 지금으로 당긴다 */if(!S.narrating&&S.narrEndAt>G(()=>time,0))S.narrEndAt=G(()=>time,0);}/* 일부러 건너뛰면 최소 웨이브 길이도 함께 끝낸다 */if(N.cur){N.gen++;N.cur=null;narrNext();}},
 pure:Object.freeze({coreStride,lendNormals,GEM_THIN_MIN,gemThin,FORMS_R1171,pickIds,baseHero,secretStep,BOSS_PLAN,bossPlan,bossShare,bossSpots,BOSS_GAP,DIFFS,diffOf,CHOICE_EVERY,WINDOW_MAX,choiceDue,windowPicks,xpNeed,levelUps,stageIds,arena,spawning,nextPhase,advance,cap,hpMul,mobCurve,mobHp,BOSS_MIN_MULT,BOSS_DPS_CAP,guardBossHp,trackOf,TRACKS,healCue,SFX,bossStats,mobDamage,smoothAtk,BOSS_HP,coreStats,pickThree,sentences,TAIL,CORE0,CORE_UPS}),
 inspect:()=>({revision:REV,stats:{...stats},lastError,coreLabelText,active:!!S?.active,here:here(),pending})});
})();
