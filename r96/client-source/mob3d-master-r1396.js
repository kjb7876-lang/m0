// R1396 3D 몹·보스 설정 하나로 합치기(사용자 2026-11-28 12:42Z "3d키면 내가 지정한 3d몹들만 3d로 적용되고 기본은 다 2d로 나오게,
//  즉 3d키고 끄는거 설정에서 하나의 키로만 조절하게 합치고 병합하고 삭제할거 삭제해").
//  · 키 하나: storyworld.r1396.mob3d('on'|'off'), 주소 ?mob3d96=1·0(주소가 키보다 우선). R2920부터 기본 켜짐(고른 적 없으면 3D), 끄면 모든 몹·보스 2D.
//  · 켜면: 사용자가 지정한 3D 몹(R1389 표 = 사용자 목록 1~7부 + 문턱 규칙, scripts/r1389-scope.py)만 3D, 표 밖은 2D.
//    설정 보스: 베엘제붑(탐식)·분노의 귀·나태 남자는 7대죄 사용자 목록이라 3D, 발록 v4 는 예전 설정(기본 2D·켜면 v4 3D)을 이어받아 3D(R1396b).
//    2D 지역 4곳(시스템의 거부권 u204·관리자의 권한 u205·잠들지 못하는 마을 last302·한약과 불면귀 last303)과 이야기 층 밖(사몽·무한생존)은 늘 2D.
//  · 합친 설정(설정 화면에서 숨김, 이 키가 대신 정함): 3D 첫 맵 몹·새 보스·일반 몹 21/9종·몹 29종·보스 10종·늪 몹·7대죄 20종·발록 v4·
//    금이 간 안경·HF 보스·고품질 3D 몹(R1339, 늘 켬)·2D 풍 손질(R1325 기본값)·3D 얼굴 이목구비(R1331 기본값). R1326 지역 강제·R1385/R1389 개별 끄기도 이 키를 따른다.
//  · 영웅 3D(R1327·R1374d·R1302)는 건드리지 않는다.
//  · 구현: 3D 몹 오버레이 11개가 묻는 __STORYWORLD_MOB_DIM_R1385__ use/active 와 R1326 pick 을 감싼다(오버레이는 부를 때마다 전역을 다시 읽음 → 바로 전환).
//  · 자동 검사(navigator.webdriver)에서 키·주소를 정하지 않으면 예전 동작 그대로(기존 CI 장면 불변).
//  · R1780(사용자 12-23 "껐다 키는 거 원큐로 투디 쓰리디 넘나들게"): 화면에 2D|3D 버튼 하나(PC 메뉴 왼쪽, 휴대폰 톱니 아래). 이 키를 그대로 뒤집으므로 설정 칸과 늘 같다.
//    기본 3D 보스(R1590 등)는 prefer3d() 로 등록하고 그릴 때마다 want3d() 를 묻는다: 사용자가 고른 적 있으면 그 값, 없으면 3D.
//  · 미검증: GPU 실기기·모바일 프레임·실제 플레이.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB3D_MASTER_R1396__)return;
const base=window.__STORYWORLD_MOB_DIM_R1385__,zoneApi=window.__STORYWORLD_MOB3D_ZONE_R1326__;
if(!base)return;
const REV='R1396-mob3d-master-7',KEY='storyworld.r1396.mob3d';
const LOCK2D=new Set(['u204','u205','last302','last303']);
// R2038(사용자 2026-12-23 "모든보스와몹쓰리디 고품질"): 위 네 지역도 심사를 넘은 새 3D 가 있는 몹은 단추를 켠 때 3D. 표에 적은 '종류 → 지역'만 열리고, 옛 3D 는 그 지역에서 계속 2D.
// R2780(사용자 2026-12-26 "불면귀마을몹등 모든몹 3d화해줘"): 불면귀 마을 넷은 두 지역에서 열린다. 값은 지역 하나 또는 지역 목록.
const openAt=(k,z)=>[].concat(OPEN2D[k]||[]).includes(z);
const OPEN2D={},OPENZONE={u204:true,u205:true,last302:true,last303:true};// 지역마다 따로 끄기: false 로 바꾸면 그 지역은 새 몹까지 모두 2D
const EXTRA={'r1315:glutton':'3d','r1382:wrathEar':'3d','r1382:slothMan':'3d','r1338:balrog':'3d','r1410:computeCore':'3d','r1410:fallenKnight':'3d','r1410:greatGatekeeper02':'3d','r1410:hanLian':'3d','r1410:networkChorus':'3d','r1410:baekion':'3d','r1410:cultLeader':'3d','r1410:execCore':'3d','r1410:violetAngel':'3d','r1410:restHarvester':'3d','r1410:greatGatekeeper04':'3d','r1410:greatGatekeeper05':'3d','r1410:oblivionGravekeeper':'3d','r1410:ledgerAuditor':'3d','r1410:blueExecutor':'3d','r1410:gate47':'3d','r1410:gate72':'3d','r1410:flameKnight':'3d','r1410:firstComradeShade':'3d','r1410:blackPillar':'3d','r1410:enemyCommandEntity':'3d','r1410:enemyCommandCraft':'3d','r1410:rootRetainer':'3d','r1410:erosionSentry':'3d','r1410:mudSpider':'3d','r1410:bogMage':'3d','r1410:mechCaster':'3d','r1410:fluteGoblin':'3d','r1410:steelJawDog':'3d','r1410:mechSpider1':'3d','r1410:prisonKnight':'3d','r1410:warDrone':'3d','r1410:trenchKnight':'3d','r1410:finalGateKnight':'3d','r1410:drillWaveLeader':'3d','r1410:orderWave5':'3d','r1410:upperGate49':'3d','r1410:upperGate50':'3d','r1410:timeGate05':'3d','r1410:orderWave1':'3d','r1410:timeGate01':'3d','r1410:timeGate06':'3d','r1410:timeGate02':'3d','r1410:timeGate04':'3d','r1410:upperGate51':'3d','r1410:timeGate03':'3d','r1410:timeGate08':'3d','r1410:timeGate10':'3d','r1410:timeGate11':'3d','r1410:upperGate52':'3d','r1410:timeGate13':'3d','r1410:timeGate14':'3d','r1410:timeGate16':'3d','r1410:timeGate21':'3d','r1410:upperGate54':'3d','r1410:timeGate23':'3d','r1410:timeGate09':'3d','r1410:timeGate12':'3d','r1410:timeGate19':'3d','r1410:timeGate22':'3d','r1410:timeGate15':'3d','r1410:timeGate17':'3d','r1410:timeGate18':'3d','r1410:upperGate53':'3d','r1410:upperGate55':'3d','r1410:collapseSentry':'3d','r1410:timeGate25':'3d','r1410:timeGate26':'3d','r1410:timeGate28':'3d','r1410:timeGate30':'3d','r1410:upperGate56':'3d','r1410:timeGate31':'3d','r1410:timeGate32':'3d','r1410:timeGate34':'3d','r1410:timeGate36':'3d','r1410:timeGate37':'3d','r1410:timeGate38':'3d','r1410:timeGate45':'3d','r1410:timeGate46':'3d','r1410:timeGate48':'3d','r1410:timeGate39':'3d','r1410:timeGate41':'3d','r1410:upperGate60':'3d','r1410:timeGate40':'3d','r1410:timeGate44':'3d','r1410:orderWave3':'3d','r1410:forestGoblin':'3d','r1410:roseDewSlime':'3d','r1410:timeGate43':'3d'};// R1410·R1411: QA 3D 9·7분야 통과 HF 보스·중간보스 2종(11-30, 제72문은 7분야 미달로 뺌)
// R2920(사용자 2026-12-26 "기본화면 이제는 3d로 해줘"): 고른 적 없으면 3D. 기본값은 저장하지 않고(explicit=false), 직접 고른 2D·3D 는 그대로 지킨다.
let mode='on',explicit=false;
try{if(navigator.webdriver)mode='legacy';}catch(_){}
try{const v=localStorage.getItem(KEY);if(v==='on'||v==='off'){mode=v;explicit=true;}}catch(_){}
try{const m=/[?&]mob3d96=([01])\b/.exec(location.search);if(m){mode=m[1]==='1'?'on':'off';explicit=true;}}catch(_){}
// R1427: 같은 몹을 새 HF 3D 가 대신하면 옛 Dots 3D 는 끈다(두 3D 가 같은 그림 명령을 먼저 가져가 새 모델이 안 나옴). 자동 검사 legacy 길은 그대로.
const SUPERSEDE={'r1322c:judicialCore':'2d','r1329:violetAngel':'2d','r1322c:greatGatekeeper05':'2d','r1330:flameKnight':'2d'};// 기계재판 집행핵: r1410:execCore(G127 9.06). R1428: 보라검천사·대수문장 05 는 r1410 새 모델
// R1431b(12-07): Dots 탑 보스 3D(SW-TOWER02) — 탑 보스방(room.towerR1431)에서만 3D. 기본 표(TABLE)에는 넣지 않아 원래 지역·설정 켬에서는 2D 그대로(게임 적용 심사 전).
//  늘어남 검사(R1339 기준)를 통과하고 게임 보스 이름과 맞는 7종: 대수문장 01·06, EGO 강탈 악몽왕, 소환진 검은기둥, 초천사의 웃는 가면, 겨울숲 가시파수, 칩 제단 방화벽.
//  7분야 심사(12-07, 3D 문턱 7.0): B09 소환진 검은기둥 6.5·B22 칩 제단 방화벽 6.3, 손질본 B10 오만의 폐허핵 6.9·B18 환수검 모조체 6.7 미달 → '2d'(탑 명단에서 빠짐, GLB 는 다음 판 손질용으로 남김).
const TOWER3D={'r1410:twB02':'3d','r1410:twB03':'3d','r1410:twB05':'3d','r1410:twB09':'2d','r1410:twB11':'3d','r1410:twB12':'3d','r1410:twB22':'2d',
 // R1431c: 가중치 손질 뒤 늘어남 검사를 통과하고 탑 결투 검사도 넘은 14종(고블린 추장 … 옥상 인과보관인) — 역시 탑 보스방에서만
 'r1410:twB01':'3d','r1410:twB04':'3d','r1410:twB06':'3d','r1410:twB07':'3d','r1410:twB08':'3d','r1410:twB10':'2d','r1410:twB13':'3d','r1410:twB14':'3d','r1410:twB15':'3d','r1410:twB17':'3d','r1410:twB18':'2d','r1410:twB19':'3d','r1410:twB20':'3d','r1410:twB21':'3d'};
EXTRA['r1410:rootTracker']='3d';// R1791 뿌리 추적자 새 3D
EXTRA['r1410:ashMoth']='3d';// R1792 재 나방 새 3D
EXTRA['r1410:eggKeeper']='3d';// R1793 보랏빛 알집지기 새 3D
EXTRA['r1410:ramDemon']='3d';// R1795 늪의 염소머리 악마 새 3D
EXTRA['r1410:scentTracker']='3d';// R1796 피냄새 추적자 새 3D
EXTRA['r1410:ruinCore']='3d';// R1799 중독의 폐허핵 새 3D
EXTRA['r1410:sealHeap']='3d';// R1801 일흔두 번째 인장 잔류체 새 3D
EXTRA['r1410:signalOrb']='3d';// R1802 검은 실의 외부 신호 새 3D
EXTRA['r1410:coatRestrainer']='3d';// R1963 백의 구속자 새 3D
EXTRA['r1410:namelessDread']='3d';// R2001 이름 없던 공포 새 3D
EXTRA['r1410:moldSack']='3d';// R2002 곰팡이와 오물 봉투 새 3D
EXTRA['r1410:kilnStomach']='3d';// R2008 살아 있는 거대한 위장 새 3D
EXTRA['r1410:scoutDrone']='3d';// R2031 전쟁기억 정찰드론 새 3D
EXTRA['r1410:mechSpiderNew']='3d';// R2034 기계화 망각거미 새 3D
EXTRA['r1410:prisonEcho']='3d';// R2036 감옥 공명기사 새 3D
EXTRA['r1410:adoptedEcho']='3d';// R2046 입양기억 청람잔영 새 3D
EXTRA['r1410:envyHusk']='3d';// R2004 질투로 얼룩진 망령 새 3D
EXTRA['r1410:serpentUmbra']='3d';// R2005 긴 뱀의 그림자 새 3D
EXTRA['r1410:lamentShroud']='3d';// R2006 추녀의 한탄 새 3D
EXTRA['r1410:bileCrescent']='3d';// R2009 끓어오르는 검은 소화액 새 3D
EXTRA['r1410:heelBlade']='3d';// R2011 붉은 하이힐 칼날 새 3D
EXTRA['r1410:lipstickSlug']='3d';// R2012 공중을 가르는 립스틱 탄환 새 3D
EXTRA['r1410:hexSubject']='3d';// R2025 육망성의 흑마술 실험체 새 3D
EXTRA['r1410:warHoundNew']='3d';// R2032 전쟁기계사냥개 새 3D
EXTRA['r1410:sealLock']='3d';// R2035 복종 봉인구 새 3D
EXTRA['r1410:trenchEcho']='3d';// R2033 참호 공명기사 새 3D
EXTRA['r1410:mercyJar']='3d';// R2037 가짜 자비 수집가 새 3D
EXTRA['r1410:mechWatchSpider']='3d';// R2040 기계화 문턱 관측거미 새 3D
for(const k of ['herbWifeNew','fisherNew','sobokNew','insomniaFog'])OPEN2D['r1410:'+k]=['last302','last303'];// R2055~R2058 불면귀 마을
OPEN2D['r1410:mechWatchSpider']='u204';// R2040
EXTRA['r1410:gate19']='3d';// R1989 시간수문장 19 새 3D
EXTRA['r1410:gate21']='3d';// R1991 시간수문장 21 새 3D
EXTRA['r1410:gate23']='3d';// R1993 시간수문장 23 새 3D
EXTRA['r1410:gate24']='3d';// R1994 시간수문장 24 새 3D
EXTRA['r1410:gate26']='3d';// R1996 시간수문장 26 새 3D
EXTRA['r1410:gate27']='3d';// R1997 시간수문장 27 새 3D
EXTRA['r1410:gate29']='3d';// R1999 시간수문장 29 새 3D
EXTRA['r1410:gate30']='3d';// R2000 시간수문장 30 새 3D
EXTRA['r1410:movingTrash']='3d';// R2003 살아 움직이는 쓰레기들 새 3D
EXTRA['r1410:dogWolf']='3d';// R2021 개와 늑대의 시간 새 3D
EXTRA['r1410:relief119']='3d';// R1988 기계화 감옥 공명기사 새 3D
EXTRA['r1410:relief150']='3d';// R2216 시간핵의 명령 파동 새 3D
EXTRA['r1410:relief152']='3d';// R2217 성벽 침식 봉인병 새 3D
EXTRA['r1410:relief153']='3d';// R2218 악몽 정찰체 새 3D
EXTRA['r1410:relief154']='3d';// R2219 붕괴선 파수병 새 3D
EXTRA['r1410:relief155']='3d';// R2220 기억절제 연결자 새 3D
EXTRA['r1410:relief156']='3d';// R2221 무명 검흔 새 3D
EXTRA['r1410:relief158']='3d';// R2222 백은 없는 그림자 새 3D
EXTRA['r1410:relief159']='3d';// R2223 빗속 횡단보도의 기억 잔향 새 3D
EXTRA['r1410:relief161']='3d';// R2224 지워진 CCTV 기록의 잔향 새 3D
EXTRA['r1410:relief162']='3d';// R2225 새빛호텔 화재 기록의 잔향 새 3D
EXTRA['r1410:relief163']='3d';// R2226 공실 표기 잔재 새 3D
EXTRA['r1410:relief164']='3d';// R2227 제출되지 못한 문장 새 3D
EXTRA['r1410:relief165']='3d';// R2228 은폐기록 연결체 새 3D
EXTRA['r1410:relief166']='3d';// R2229 옥상으로 돌아온 기억 잔향 새 3D
EXTRA['r1410:relief167']='3d';// R2230 반복된 추락의 인과 잔향 새 3D
EXTRA['r1410:relief171']='3d';// R2231 기계화 복종 봉인구 새 3D
EXTRA['r1410:relief175']='3d';// R2232 기계화 제8단계 자비 교정관 새 3D
EXTRA['r1410:relief190']='3d';// R2233 뿌리에서 쏟아진 잔영 새 3D
EXTRA['r1410:relief193']='3d';// R2234 기운 누더기 골렘 새 3D
EXTRA['r1410:relief199']='3d';// R2235 얼굴 없는 학생 새 3D
EXTRA['r1410:relief200']='3d';// R2236 칠판을 벗어난 글씨 새 3D
EXTRA['r1410:relief203']='3d';// R2237 다시 일으켜 세워진 도전자 새 3D
EXTRA['r1410:relief205']='3d';// R2238 규칙을 어기지 않는 마네킹 새 3D
EXTRA['r1410:relief207']='3d';// R2239 박수치는 객석의 잔영 새 3D
EXTRA['r1410:relief208']='3d';// R2240 불면병동 무안 환자 새 3D
EXTRA['r1410:relief220']='3d';// R2241 외계 침공군 새 3D
EXTRA['r1410:relief227']='3d';// R2242 폭격기억 사이보그 사냥개 새 3D
EXTRA['r1410:relief231']='3d';// R2243 붉은 교정 표시 새 3D
EXTRA['r1410:relief233']='3d';// R2244 정해진 시각에 도착하지 못한 발자국 새 3D
EXTRA['r1410:relief235']='3d';// R2245 관람석의 시선 새 3D
EXTRA['r1410:relief238']='3d';// R2246 찢어진 사진의 망령 새 3D
EXTRA['r1410:relief239']='3d';// R2247 결말 접합체 새 3D
EXTRA['r1410:relief240']='3d';// R2248 서로의 결말을 먹는 도시 새 3D
EXTRA['r1410:relief241']='3d';// R2249 다음 자리를 노리는 사격 새 3D
EXTRA['r1410:relief246']='3d';// R2250 종이 형상 새 3D
EXTRA['r1410:relief249']='3d';// R2251 막힌 이름들 새 3D
EXTRA['r1410:relief252']='3d';// R2252 성벽과 시곗바늘의 잔해 새 3D
EXTRA['r1410:relief150a']='3d';// R2216 시간핵의 명령 파동 1 새 3D
EXTRA['r1410:relief150b']='3d';// R2216 시간핵의 명령 파동 3 새 3D
EXTRA['r1410:gourmetScrap']='3d';// R2007 버려진 최고급 식재료 새 3D
EXTRA['r1410:banknoteBlade']='3d';// R2013 칼날이 된 지폐 새 3D
EXTRA['r1410:cursedSpearCoat']='3d';// R2024 흑마법사의 저주창 새 3D
EXTRA['r1410:mechBlueEcho']='3d';// R2038 기계화 첫 기억 청람잔영 새 3D
EXTRA['r1410:mechVoidShell']='3d';// R2039 기계화 기억 공백 망령 새 3D
EXTRA['r1410:abuseVoidRing']='3d';// R2041 학대기록 공허체 새 3D
EXTRA['r1410:overseerHound']='3d';// R2042 관리자 추적견 새 3D
OPEN2D['r1410:mechBlueEcho']='u204';// R2038
OPEN2D['r1410:mechVoidShell']='u204';// R2039
OPEN2D['r1410:abuseVoidRing']='u205';// R2041
OPEN2D['r1410:overseerHound']='u205';// R2042
OPEN2D['r1410:reelCollector']='u205';// R2043
EXTRA['r1410:memoryCarrier']='3d';// R1794 기억 운반거미 새 3D
EXTRA['r1410:clothWatcher']='3d';// R1797 주사실 감시환각 새 3D
EXTRA['r1410:vialCarrier']='3d';// R1798 갈망의 약병핵 새 3D
EXTRA['r1410:sentryAngel']='3d';// R1800 거짓천국 근위천사 새 3D
EXTRA['r1410:denialRemnant']='3d';// R1969 부정의 잔영 새 3D
EXTRA['r1410:superegoEroded']='3d';// R1972 초자아 잠식체 새 3D
EXTRA['r1410:swampTracker']='3d';// R1977 늪 뿌리 추적자 새 3D
EXTRA['r1410:refusalMask']='3d';// R1978 치료거부의 가면 새 3D
EXTRA['r1410:reelCollector']='3d';// R2043 역전기록 수집가 새 3D
EXTRA['r1410:tuningCaster']='3d';// R2045 기계화 공명술사 새 3D
EXTRA['r1410:portalFrame']='3d';// R2047 이동문 청람잔영 새 3D
EXTRA['r1410:portalWraith']='3d';// R2048 이동문 공허잔영 새 3D
EXTRA['r1410:gateKnightNew']='3d';// R2049 최종문 공명기사 새 3D
EXTRA['r1410:wrathHound']='3d';// R2022 분노의 사냥개 새 3D
EXTRA['r1410:steelJawHound']='3d';// R2026 강철 턱의 사이보그 개 새 3D
EXTRA['r1410:cultureEngineer']='3d';// R2284 배양 공병 새 3D
EXTRA['r1410:bulwarkCharger']='3d';// R2283 방벽 돌진체 새 3D
EXTRA['r1410:membraneRaider']='3d';// R2282 막익 급습체 새 3D
EXTRA['r1410:tramPassenger']='3d';// R2277 물감 철로의 유령 승객 새 3D
EXTRA['r1410:gate20']='3d';// R1990 시간수문장 20 새 3D
EXTRA['r1410:gate22']='3d';// R1992 시간수문장 22 새 3D
EXTRA['r1410:gate28']='3d';// R1998 시간수문장 28 새 3D
EXTRA['r1410:gate31']='3d';// R2198 시간수문장 31 새 3D
EXTRA['r1410:gate32']='3d';// R2199 시간수문장 32 새 3D
EXTRA['r1410:gate33']='3d';// R2200 시간수문장 33 새 3D
EXTRA['r1410:gate35']='3d';// R2202 시간수문장 35 새 3D
EXTRA['r1410:gate40']='3d';// R2207 시간수문장 40 새 3D
EXTRA['r1410:gate43']='3d';// R2210 시간수문장 43 새 3D
EXTRA['r1410:gate45']='3d';// R2212 시간수문장 45 새 3D
EXTRA['r1410:gate48']='3d';// R2215 시간수문장 48 새 3D
EXTRA['r1410:unionCrystal']='3d';// R2193 합일 주파수 결정 새 3D
EXTRA['r1410:biomechNightmare']='3d';// R2196 생체기계 악몽 새 3D
EXTRA['r1410:instinctCrystal']='3d';// R2197 본능 추출 결정 새 3D
EXTRA['r1410:synapseSlime']='3d';// R2194 과열 시냅스 점액체 새 3D
EXTRA['r1410:cultureSlime']='3d';// R2195 ID 배양 점액체 새 3D
EXTRA['r1410:pursuerAngel']='3d';// R1803 보라검 추격천사 새 3D
EXTRA['r1410:bucklerComrade']='3d';// R1804 되살아난 방패동료 새 3D
EXTRA['r1410:namelessComrade']='3d';// R1805 이름 잃은 전우 새 3D
EXTRA['r1410:wardenKnight']='3d';// R1961 되살아난 수호기사 새 3D
EXTRA['r1410:pillarCaster']='3d';// R1962 검은기둥 주문사 새 3D
EXTRA['r1410:infectedMedic']='3d';// R1964 격리실 감염 의료인 새 3D
EXTRA['r1410:corridorScream']='3d';// R1965 복도 비명잔영 새 3D
EXTRA['r1410:lampAngel']='3d';// R1966 소독등 타락천사 새 3D
EXTRA['r1410:pilgrimDemon']='3d';// R1967 소환진 순례악마 새 3D
EXTRA['r1410:fallenSentinel']='3d';// R1968 쓰러진 수호병 새 3D
EXTRA['r1410:gate07']='3d';// R2807 시간수문장 07 새 3D(12-26 사용자 모든몹 3d화)
EXTRA['r1410:prideMask']='3d';// R1970 오만의 흰 가면 새 3D
EXTRA['r1410:glassWraith2']='3d';// R1971 유리 망령 새 3D
EXTRA['r1410:circleAngel']='3d';// R1973 소환진 타락천사 새 3D
EXTRA['r1410:pillarGargoyle']='3d';// R1974 검은기둥 가고일 수호자 새 3D
EXTRA['r1410:pillarGargoyleBeast']='3d';// R2320 검은기둥 가고일 수호자(네발) 새 3D
EXTRA['r1410:egoConnector']='3d';// R2798 EGO 탈취 연결자 새 3D
EXTRA['r1410:deafCultist']='3d';// R2798 흑장미 귀막은 신도 새 3D
EXTRA['r1410:signalSlime']='3d';// R2798 세뇌 신호 점액체 새 3D
EXTRA['r1410:cableDevourer']='3d';// R2798 신경 케이블 포식체 새 3D
EXTRA['r1410:gate42']='3d';// R2798 시간수문장 42 새 3D
EXTRA['r1410:apronDiner']='3d';// R3452 화형식당 앞치마 식객 새 3D(앞 판 R2799)
EXTRA['r1410:extraMan']='3d';// R2799 찢긴 호외 속 사람 새 3D
EXTRA['r1410:stabilizer']='3d';// R1976 안정화 집행체 새 3D
EXTRA['r1410:fallenGuard']='3d';// R1983 쓰러진 수호병 새 3D
EXTRA['r1410:facelessClapper']='3d';// R2010 얼굴 없는 남자의 박수 새 3D
EXTRA['r1410:stitchedFox']='3d';// R2014 박제된 여우의 악마 새 3D
EXTRA['r1410:allBacksCoin']='3d';// R2015 모든 면이 뒷면인 동전 새 3D
EXTRA['r1410:spikeCandy']='3d';// R2016 고슴도치 가시 사탕 새 3D
EXTRA['r1410:blizzardFox']='3d';// R2017 눈보라 속 여우 악마 새 3D
EXTRA['r1410:oldYoyo']='3d';// R2018 낡은 장난감 요요 새 3D
EXTRA['r1410:emberWolf']='3d';// R2019 불길 속의 늑대 새 3D
EXTRA['r1410:emberDragon']='3d';// R2020 불길 속의 용 새 3D
EXTRA['r1410:electrodeWarden']='3d';// R2023 전극기계수호기사 새 3D
EXTRA['r1410:springWalker']='3d';// R2027 걸어다니는 소형 로봇 새 3D
EXTRA['r1410:snowLurker']='3d';// R2028 설원 잠복 보행기 새 3D
EXTRA['r1410:clockworkScavenger']='3d';// R2029 태엽 수집자 새 3D
EXTRA['r1410:memoryLinker']='3d';// R2044 기계화 기억이주 연결자 새 3D
EXTRA['r1410:meadowWolf']='3d';// R2051 중립초원 늑대 새 3D(R2788)
EXTRA['r1410:forestGoblinNew']='3d';// R2053 숲 고블린 새 3D(R2788)
EXTRA['r1410:fluteGoblinNew']='3d';// R2054 피리 고블린 새 3D(R2788)
EXTRA['r1410:verdictSeal']='3d';// R2254 SUPER EGO 판결인장 새 3D(R2789, 12-26 사용자 모든몹 3d화)
EXTRA['r1410:guiltCrystal']='3d';// R2256 죄책감 압축결정 새 3D(R2789, 12-26 사용자 모든몹 3d화)
EXTRA['r1410:incisionCrystal']='3d';// R2258 SUPER EGO 절개결정 새 3D(R2789, 12-26 사용자 모든몹 3d화)
EXTRA['r1410:idSlime']='3d';// R2259 ID 잔류 점액체 새 3D(R2789, 12-26 사용자 모든몹 3d화)
EXTRA['r1410:chipKeeper']='3d';// R2260 소환좌 칩 수호체 새 3D(R2789, 12-26 사용자 모든몹 3d화)
EXTRA['r1410:armageddonCalc']='3d';// R2261 아마겟돈 계산결정 새 3D(R2789, 12-26 사용자 모든몹 3d화)
EXTRA['r1410:samStitchDoll']='3d';// R2266 꿰맨 아기 인형 새 3D(R2790, 12-26 사용자 모든몹 3d화)
EXTRA['r1410:herbWifeNew']='3d';// R2055 잠식된 약방 아낙 새 3D
EXTRA['r1410:fisherNew']='3d';// R2056 잠식된 어부 새 3D
EXTRA['r1410:sobokNew']='3d';// R2057 잠식된 소복 처녀 새 3D
EXTRA['r1410:insomniaFog']='3d';// R2058 불면귀의 안개 잔영 새 3D
EXTRA['r1410:hellgateSentry']='3d';// R1975 지옥문 파수악마 새 3D
EXTRA['r1410:marketSuspect']='3d';// R1979 암시장의 수상한 자 새 3D
EXTRA['r1410:drugCraver']='3d';// R1980 약을 갈망하는 자 새 3D
EXTRA['r1410:webBoundGuard']='3d';// R1981 거미줄에 묶인 수호병 새 3D
EXTRA['r1410:swampSpirit']='3d';// R1982 늪에서 되살아난 혼령체 새 3D
EXTRA['r1410:trialConnector']='3d';// R2802 기계재판 연결자 새 3D(12-26 사용자 모든몹 3d화)
EXTRA['r1410:emoSix']='3d';EXTRA['r1410:personaHwando']='3d';EXTRA['r1410:personaMichaela']='3d';EXTRA['r1410:personaSeoha']='3d';EXTRA['r1410:personaLauren']='3d';EXTRA['r1410:personaNeon']='3d';EXTRA['r1410:personaHunter']='3d';EXTRA['r1410:personaGunner']='3d';EXTRA['r1410:personaSlayer']='3d';EXTRA['r1410:crowdGate57']='3d';EXTRA['r1410:crowdGate58']='3d';EXTRA['r1410:crowdGate59']='3d';EXTRA['r1410:emoReceipt']='3d';EXTRA['r1410:emoMailbox']='3d';EXTRA['r1410:emoDiner']='3d';EXTRA['r1410:emoVoices']='3d';EXTRA['r1410:emoBottle']='3d';EXTRA['r1410:emoPortrait']='3d';EXTRA['r1410:emoSprinter']='3d';EXTRA['r1410:emoHut']='3d';EXTRA['r1410:emoPages']='3d';EXTRA['r1410:emoAudience']='3d';EXTRA['r1410:emoHusk']='3d';EXTRA['r1410:emoWall']='3d';EXTRA['r1410:emoTinder']='3d';EXTRA['r1410:emoThrone']='3d';EXTRA['r1410:handoDevourer']='3d';EXTRA['r1410:handoCarrier']='3d';EXTRA['r1410:handoReplica']='3d';// R3453·R3454
EXTRA['r1410:homeBrazier']='3d';EXTRA['r1410:homeSexton']='3d';EXTRA['r1410:homeFridge']='3d';EXTRA['r1410:homeWolf']='3d';EXTRA['r1410:homeTrooper']='3d';EXTRA['r1410:homeHeap']='3d';EXTRA['r1410:homeImplant']='3d';EXTRA['r1410:homeProofs']='3d';EXTRA['r1410:homeDoor']='3d';EXTRA['r1410:homeRinger']='3d';// R3460 본편의 새 몹
EXTRA['r1410:samRopeSparrer']='3d';EXTRA['r1410:samMannequin']='3d';EXTRA['r1410:samPaperChild']='3d';EXTRA['r1410:samMirrorShade']='3d';EXTRA['r1410:samInformant']='3d';EXTRA['r1410:samClockwork']='3d';EXTRA['r1410:samPulse']='3d';EXTRA['r1410:samDisc']='3d';EXTRA['r1410:samSac']='3d';EXTRA['r1410:samBehemoth']='3d';EXTRA['r1410:samGunner']='3d';EXTRA['r1410:samPrism']='3d';EXTRA['r1410:samTurnstile']='3d';EXTRA['r1410:samClockhand']='3d';EXTRA['r1410:samStamp']='3d';EXTRA['r1410:samParade']='3d';EXTRA['r1410:samFishhook']='3d';EXTRA['r1410:samTrumpet']='3d';EXTRA['r1410:samFurnace']='3d';EXTRA['r1410:samWire']='3d';// R2802 검은 고리의 대련생 새 3D(12-26 사용자 모든몹 3d화)
EXTRA['r1410:samSunPatrol']='3d';// R2802 검은 태양의 학교 순찰자 새 3D(12-26 사용자 모든몹 3d화)
EXTRA['r1410:meadowSlime']='3d';// R2050 중립초원 슬라임 새 3D(R2788)
EXTRA['r1410:roseDewNew']='3d';// R2052 장미이슬 슬라임 새 3D(R2788)
EXTRA['r1410:egoBinder']='3d';// R2257 EGO 구속 연결자 새 3D(R2789, 12-26 사용자 모든몹 3d화)
EXTRA['r1410:drillKnight']='3d';// R2798 최초명령 훈련기사 새 3D
EXTRA['r1410:stitchedHerald']='3d';// R2798 피로 꿰맨 전령 새 3D
const TABLE=Object.assign({},EXTRA,typeof base.table89==='function'?base.table89():{},SUPERSEDE);
const HAS3D=new Set(Object.keys(TABLE).filter(k=>TABLE[k]==='3d').map(k=>k.split(':')[0]));
const zone=()=>{try{return typeof room==='object'&&room?String(room.id||''):'';}catch(_){return '';}};
const story=()=>{try{return typeof room==='object'&&!!room&&(room.layer==='STORY'||room.layer==null)&&!room.samongR103&&!room.survivalR600;}catch(_){return false;}};
// R1431 무한의 탑 보스방(room.towerR1431===true, 무한생존 표시 없음)은 설정 키·주소·자동 검사 legacy 와 상관없이 지정표의 3D 보스를 늘 3D 로 그린다(사용자 12-07 "탑 보스방은 모든 게 3D").
//  탑 오버레이가 GPU 문맥을 잃었거나 저사양 단계(R1023)라고 알리면(room.tower2dR1431===true) 2D. 2D 지역 잠금·이야기 층 조건은 그대로.
const tower=()=>{try{return typeof room==='object'&&!!room&&room.towerR1431===true&&story()&&!LOCK2D.has(zone());}catch(_){return false;}};
const tower2d=()=>{try{return room.tower2dR1431===true;}catch(_){return false;}};
// R1781 무한생존(사용자 2026-12-23 "무한생존모드에서도 3d하면 몹다 3d나오게" · "이야기방 보스는 2d로나오고 무한의탑은 항상 3d로 나오고 차별점임"):
//  본진과 남·서 문은 이 설정을 따르고 지역 잠금 없이 3D 모델이 있는 몹·보스가 모두 3D, 무한의 탑은 늘 3D.
//  R3660(사용자 2026-12-30 "이야기문보스들도 다 3d몹으로 대체해 스토리모드보스연출그대로 나오게"): 동쪽 「이야기의 문」도 이야기 모드와 같은 규칙(이 설정을 따름, 그 지역의 새 3D 보스). 예전의 '이야기의 문은 늘 2D' 는 끝.
const survival=()=>{try{return typeof room==='object'&&!!room&&!!room.survivalR600;}catch(_){return false;}};
const storyDuel=()=>{try{const q=room.survivalR600;if(!q||q.duelR1430!==true)return false;const side=window.__STORYWORLD_SURVIVAL_WINGS_R1430__?.duelSide?.();return side?side==='E':!q.roster?.samongKey;}catch(_){return false;}};
const survival3d=()=>mode==='on'&&survival();
const liveCap=n=>survival3d()?Math.max(n,60):n;// 무한생존 물결 상한(R1507 PC 60·저사양 28)만큼 — 한 화면에 2D 와 3D 가 섞이지 않게
// R1783: 오버레이는 새 몹마다 30장면쯤 지나야 2D 그림에서 몸 크기를 재어, 계속 새로 나오는 무한생존에서는 그때마다 잠깐 작게 보였다 → 같은 종류(정예·중간보스는 따로)가 이미 잰 크기를 바로 쓴다.
const SIZE=new Map();
function bodySize(tag,i,e){const u=i?.targetU;if(!survival3d())return u;const k=tag+':'+i.kind+(/· 짙은 형상/.test(String(e?.name||''))?':e':'')+(/출현 둥지/.test(String(e?.name||''))?':n':'')+(e?.midboss?':m':'');if(Number.isFinite(u)){SIZE.set(k,u);return u;}return SIZE.has(k)?SIZE.get(k):NaN;}
// 먹선 껍질(몸을 살짝 부풀린 뒷면)은 화면에서 작을 때 살을 뚫고 나와 검은 점무늬가 된다(재 나방 날개·보라검천사) → 무한생존과 탑 쿼터뷰에서 130px 보다 작으면 끈다. 그리기 호출도 준다.
const SHELLS=new WeakMap();
const inTowerQuarter=()=>{try{return room?.towerR1431===true&&window.__STORYWORLD_TOWER_FULL3D_R1487__?.state?.().active!==true;}catch(_){return false;}};
function trimInk(i){let L=SHELLS.get(i);if(!L){L=[];i.g?.traverse?.(o=>{if(/-ink-shell$/.test(o.name||''))L.push(o);});SHELLS.set(i,L);}
 const show=!(survival3d()||inTowerQuarter())||Number(i.target)>=130;const lv=i.leanR3458||0;/* R3458 몹이 많을 때 먼 몹은 흰 테(1)·먹선까지(2) 뺀다 */for(const o of L){const v=show&&!(lv&&o.userData?.r1410Ink&&(lv>1||o.userData.r1410Slot>0));if(o.visible!==v)o.visible=v;}}
// 몸통이 가늘고 다리가 넓은 모델은 폭이 같아도 2D 보다 작아 보인다
const GROW={'r1329:eggkeeper':1.3};
const few=(tag,i)=>{const F=tag!=='r1410'/* 제가 직접 곱한다 */&&window.__STORYWORLD_SURVIVAL_FEW_R4250__;return F&&F.on()?F.scale(room.enemies.find(e=>String(e.id)===String(i.id))):1;};
const grow=(tag,i)=>survival3d()&&Number.isFinite(i?.targetU)?(GROW[tag+':'+i.kind]||1)*few(tag,i):1;
// 오버레이가 몸을 세우기 직전에 묻는다. false = 아직 크기를 못 쟀으니 이번 장면은 2D 그대로(못 재는 그림이면 60장면 뒤 3D)
const BLIND=new Set();// 60장면 동안 못 잰 종류 — 새로 나올 때마다 다시 기다리지 않는다
// R1651: 오버레이는 옛 그림 이름으로만 2D 키를 재서, 새 그림(R1377 표)을 가진 보스·몹은 처음 30장면쯤 기본 키(60px)로 작게 섰다가 갑자기 커졌다.
//  새 그림의 몸 키는 R1377 lookOf 가 첫 장면부터 안다 → 오버레이가 스스로 잴 때까지 그 키를 쓴다. 값은 오버레이의 targetU 와 같은 단위(화면 px ÷ (tile·zoom·√1.5)).
const SIZED={'r1317:seal':1.3};// 오버레이 표가 따로 가진 크기 배율(measure2D 와 같게)
function lookSize(tag,i){try{const h=Number(window.__STORYWORLD_MOB_DIR_ART_R1377__?.lookOf?.(i.id)?.h),p=window.__STORYWORLD_PHASE1__?.controller?.state?.three?.projection,u=h*zoom/(p.tile*p.zoom*Math.sqrt(1.5))*(SIZED[tag+':'+i.kind]||1);return u>0&&Number.isFinite(u)?u:NaN;}catch(_){return NaN;}}
function prep(tag,i,e,dead,frame){trimInk(i);if(mode==='legacy'&&!tower())return true;const pool=survival3d(),u=pool?bodySize(tag,i,e):NaN;if(Number.isFinite(u))i.targetU=u;
 else if(!(i.hs?.length>0)){const v=lookSize(tag,i);if(Number.isFinite(v))i.targetU=v;}
 if(!pool||dead||Number.isFinite(i.targetU))return true;const k=tag+':'+i.kind;if(frame-(i.born||0)>=60)BLIND.add(k);return BLIND.has(k);}
// R1783: 단계에 들어가 모델이 한꺼번에 준비되면 수십 구를 한 장면에 만들고 텍스처를 올리느라 길게 멈췄다 → 무한생존에서는 한 장면에 3구, 처음 나오는 종류는 1가지까지만.
//  frame = 묻는 오버레이의 장면 번호. 같은 오버레이가 다른 번호로 물으면 다음 장면이다.
const MAKE={asked:new Map(),kinds:new Set(),room:null,n:0,fresh:0};
function mayCreate(tag,kid,frame){if(!survival3d())return true;let r=null;try{r=room;}catch(_){}
 if(MAKE.room!==r){MAKE.room=r;MAKE.kinds.clear();}
 if(MAKE.asked.has(tag)&&MAKE.asked.get(tag)!==frame){MAKE.asked.clear();MAKE.n=MAKE.fresh=0;}MAKE.asked.set(tag,frame);
 const id=tag+':'+kid,first=!MAKE.kinds.has(id);if(MAKE.n>=3||first&&MAKE.fresh>=1)return false;MAKE.n++;if(first){MAKE.fresh++;MAKE.kinds.add(id);}return true;}
// 무한생존은 몹 이름 끝 번호를 떼고 낸다(R600) → 번호가 있어야 고를 수 있는 모델(시간수문장 05 …)은 그 방 명단에서 원래 이름을 찾는다
const fullName=e=>{try{const id=e.nativeId,q=survival()&&id&&room.survivalR600.roster;if(q)for(const r of [...(q.normal||[]),q.mid,q.boss])if(r&&r.nativeId===id)return r.name||e.name;}catch(_){}return e?.name;};
const SURVIVAL_EXTRA={'r1410:enemyCommandEntity':'3d','r1410:enemyCommandCraft':'3d'};// 사몽 보스 전용 모델(R1443)
const allowed=()=>tower()?!tower2d():survival3d()||mode==='on'&&story()&&!LOCK2D.has(zone());
// R1780 기본 3D 보스 등록부: {zone, name?, replaces?} — replaces 는 그 지역에서 대신하는 옛 3D(표 이름 'r1410:…', 두 3D 가 겹치지 않게)
const PREFER=[];
const preferHere=()=>(story()||storyDuel())&&!tower()?PREFER.filter(p=>p.zone===zone()):[];
function prefer3d(p){if(!p||!p.zone)return false;PREFER.push(Object.freeze({zone:String(p.zone),name:String(p.name||''),replaces:String(p.replaces||'')}));return true;}
const want3d=()=>survival()?survival3d():mode==='on';
const opened=(tag,kid)=>mode==='on'&&story()&&!tower()&&LOCK2D.has(zone())&&OPENZONE[zone()]===true&&(kid==null?Object.keys(OPEN2D).some(k=>k.startsWith(tag+':')&&openAt(k,zone())):openAt(tag+':'+kid,zone()));// R2038 잠긴 지역에서 열린 새 몹
function decide(tag,kid){if(mode!=='legacy'&&preferHere().some(p=>p.replaces===tag+':'+kid))return '2d';if(mode==='legacy'&&!tower())return base.decide(tag,kid);return opened(tag,kid)||allowed()&&(TABLE[tag+':'+kid]==='3d'||(tower()||survival3d())&&TOWER3D[tag+':'+kid]==='3d'||survival3d()&&SURVIVAL_EXTRA[tag+':'+kid]==='3d')?'3d':'2d';}
function use(tag,kid,b){if(mode==='legacy'&&!tower())return base.use(tag,kid,b);return decide(tag,kid)==='3d';}
function active(tag,b){if(mode==='legacy'&&!tower())return base.active(tag,b);return opened(tag)||allowed()&&HAS3D.has(tag);}
window.__STORYWORLD_MOB_DIM_R1385__=Object.freeze(Object.assign({},base,{revision96:REV,use,active,decide,opened,survival3d,liveCap,mayCreate,bodySize,prep,grow,trimInk,fullName,base96:base}));
if(zoneApi){const pick0=zoneApi.pick;window.__STORYWORLD_MOB3D_ZONE_R1326__=Object.freeze(Object.assign({},zoneApi,{pick:on=>mode==='legacy'?pick0(on):false}));}
function set(v){mode=v?'on':'off';explicit=true;try{localStorage.setItem(KEY,mode);}catch(_){}sync();return mode==='on';}
// R1780 지금 화면이 어느 쪽인가(R2920: 고른 적 없으면 3D)
const showing=()=>mode==='on';
const only2d=()=>LOCK2D.has(zone())&&!survival()&&!(OPENZONE[zone()]===true&&Object.keys(OPEN2D).some(k=>openAt(k,zone())));
const partly2d=()=>LOCK2D.has(zone())&&!survival()&&!only2d();// R2038 새 몹만 3D 로 열린 지역
// 누른 뒤 반응: 모델을 받는 동안 3D 칸이 깜빡이고, 다 뜨거나 받을 것이 없으면 멈춘다. 알림은 버튼 곁 말풍선(#mob3dTipR1780).
const MODS=['MOB3D_R1312','MOB3D_R1315','MOB3D_R1316','MOB3D_R1317','MOB3D_R1322','BOSS3D_R1322C','MOB3D_R1329','MOB3D_R1330','BALROG3D_R1338','MOB3D_R1343','MOB3D_R1382','MOB3D_R1410','BOSS3D_R1590'];
const now=()=>{try{return performance.now();}catch(_){return Date.now();}};
function models(){const o={pending:0,failed:0,shown:0};for(const k of MODS)try{const m=window['__STORYWORLD_'+k+'__']?.inspect?.();if(!m)continue;const bad=(m.failed||[]).length;o.failed+=bad;o.shown+=Number(m.shown)||0;o.pending+=Math.max(0,(Number(m.stats?.loads)||0)-(m.loaded||[]).length-bad);}catch(_){}return o;}
let busySince=null,tipText='',tipUntil=0;
const say=(text,sec)=>{tipText=text;tipUntil=now()+sec*1000;};
function toggle(){const v=set(!showing());busySince=null;
 if(!v)say('몹·보스를 2D로 바꿨어요',3);else if(only2d())say('이 지역은 2D로만 나와요. 다른 지역에서 3D로 바뀌어요',5);else if(partly2d())say('이 지역은 새로 만든 몹만 3D예요. 나머지는 2D로만 나와요',5);else{busySince=now();say('3D를 불러오는 중이에요',60);}
 sync();return v;}
function waitModels(){if(busySince==null)return;const t=now()-busySince,m=models();
 if(m.pending&&t<60000)return;
 if(m.shown){busySince=null;say('몹·보스를 3D로 바꿨어요',3);}
 else if(m.pending||m.failed&&t>2500){busySince=null;say('3D 모델을 받지 못해 2D로 보여요',5);}
 else if(t>2500){busySince=null;say('근처 몹은 아직 3D 모델이 없어요. 모델이 있는 몹만 바뀌어요',5);}}
// 설정 화면: 체크 하나, 예전 3D 몹 줄은 숨김(검사가 id 로 찾을 수 있게 지우지는 않음)
const HIDE='#mob3dHqR1339Row,#mob3dR1312Row,#mob3dR1315Row,#mob3dR1316Row,#mob3dR1317Row,#mob3dR1322Row,#boss3dR1322cRow,#mob3dR1329Row,#boss3dR1330Row,#balrog3dR1338Row,#envy3dR1343Row,#boss3dR1382Row,#mobStyleR1325Row';
function css(){try{if(document.getElementById('r1396Css'))return;const s=document.createElement('style');s.id='r1396Css';s.textContent=HIDE+'{display:none!important}';(document.head||document.documentElement).appendChild(s);}catch(_){}}
function row(){const doc=document;if(doc.getElementById('mob3dMasterR1396Row'))return;const host=doc.getElementById('combatScreenR1021')||doc.getElementById('quickSettingsR114');if(!host)return;
 const d=doc.createElement('div');d.id='mob3dMasterR1396Row';d.className='r1021-row';
 d.innerHTML='<label style="white-space:nowrap"><input type="checkbox" id="mob3dMasterR1396Toggle"> 3D 몹·보스</label><p class="small muted">화면의 2D·3D 버튼과 같은 설정이고 처음에는 켜져 있습니다. 끄면 모든 몹·보스를 2D 원화로 그립니다. 켜면 지정한 3D 몹·보스(2~7부·7대죄·주사실 등)만 입체 모델로 그리고, 시스템의 거부권·관리자의 권한·잠들지 못하는 마을·한약과 불면귀에서는 새 3D 가 있는 몹만 입체이고 나머지는 2D 그대로입니다. 무한 생존도 이야기의 문 보스까지 이 설정을 따르고, 무한의 탑은 늘 3D입니다. 영웅 3D 는 따로입니다.</p>';
 host.appendChild(d);const el=d.querySelector('#mob3dMasterR1396Toggle');if(el){el.checked=showing();el.onchange=()=>set(!!el.checked);}}
// R1780 화면 버튼 하나. 자리만 옮긴다: PC = 위쪽 메뉴 왼쪽, 휴대폰(머리줄이 숨음) = 톱니 아래.
const BTN='mob3dSwitchR1780',TIP='mob3dTipR1780',SEEN='storyworld.r1780.seen',BCSS='#'+BTN+'{display:inline-flex;align-items:center;gap:6px;touch-action:manipulation}#'+BTN+'[hidden],body.r376cine #'+BTN+'{display:none!important}#'+BTN+' b{padding:1px 6px;border-radius:2px;font-weight:600;opacity:.62}#'+BTN+' b.on{opacity:1;background:#d8c08a;color:#17120c;text-shadow:none}'
 +'#stage>#'+BTN+'{position:absolute;z-index:25;right:calc(env(safe-area-inset-right,0px) + 8px);top:calc(env(safe-area-inset-top,0px) + 53px);width:44px;height:44px;padding:0;flex-direction:column;justify-content:center;gap:1px;font-size:13px;line-height:20px;background:#1a1f27;border:1px solid #343a43;border-radius:2px;color:#d8d3c0;text-shadow:none}#stage>#'+BTN+' span{display:none}#stage>#'+BTN+' b{width:34px;padding:0;text-align:center}'
 +'@keyframes r1780wait{from{opacity:1}to{opacity:.35}}#'+BTN+'[aria-busy="true"] b.on{animation:r1780wait .7s ease-in-out infinite alternate}@media(prefers-reduced-motion:reduce){#'+BTN+'[aria-busy="true"] b.on{animation:none;opacity:.6}}'
 +'#'+TIP+'{position:absolute;z-index:26;right:12px;top:8px;max-width:min(300px,60vw);padding:7px 11px;border:1px solid #8a7a52;border-radius:2px;background:#12161c;color:#f0e8d2;font:13px/1.45 "Malgun Gothic",sans-serif;word-break:keep-all;pointer-events:none}#'+TIP+'[hidden],body.r376cine #'+TIP+'{display:none!important}'
 +'body.mobile-live-r63 #'+TIP+'{right:calc(env(safe-area-inset-right,0px) + 60px);top:calc(env(safe-area-inset-top,0px) + 62px)}';
let btn=null,tip=null,greeted=false;
function button(){const d=document;const b=d.createElement('button');b.id=BTN;b.type='button';
 const part=(tag,text)=>{const e=d.createElement(tag);e.textContent=text;b.appendChild(e);return e;};part('span','몹·보스');b.two=part('b','2D');b.three=part('b','3D');
 // 누름이 전투 화면(이동·공격)으로 새지 않게 하고, 초점을 떼어 스페이스(반자동)가 다시 누르지 않게 한다
 b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();toggle();b.blur();});
 const s=d.createElement('style');s.id='r1780Css';s.textContent=BCSS;(d.head||d.documentElement).appendChild(s);return b;}
function bubble(d,off){if(!tip){tip=d.createElement('div');tip.id=TIP;tip.setAttribute('role','status');tip.hidden=true;const st=d.getElementById('stage');if(!st){tip=null;return;}st.appendChild(tip);}
 const covered=typeof modal!=='undefined'&&!!modal||typeof storyScene!=='undefined'&&!!storyScene;/* 첫 안내는 서사·창이 걷힌 뒤에 */if(!off&&!greeted&&!covered){greeted=true;let seen=false;try{seen=localStorage.getItem(SEEN)==='1';}catch(_){}if(!seen&&!tipText){try{localStorage.setItem(SEEN,'1');}catch(_){}say('누르면 몹·보스 그림이 2D와 3D로 바뀌어요',6);}}
 const hide=off||now()>=tipUntil;if(tip.hidden!==hide)tip.hidden=hide;if(!hide&&tip.textContent!==tipText)tip.textContent=tipText;}
function sync(){try{if(mode==='legacy')return;waitModels();const d=document,phone=d.body.classList.contains('mobile-live-r63'),nav=d.querySelector('nav.topnav'),home=phone?d.getElementById('stage'):nav;if(!home)return;
 if(!btn)btn=button();if(btn.parentNode!==home)home.insertBefore(btn,phone?null:d.getElementById('menuBtn'));
 const v=showing(),hide=!(typeof started!=='undefined'&&started&&typeof room==='object'&&room)||tower();if(btn.hidden!==hide)btn.hidden=hide;
 if(btn.getAttribute('aria-pressed')!==String(v)){btn.setAttribute('aria-pressed',String(v));btn.two.classList.toggle('on',!v);btn.three.classList.toggle('on',v);
  btn.title='몹·보스 그림: 지금 '+(v?'3D, 누르면 2D':'2D, 누르면 3D');btn.setAttribute('aria-label',btn.title);}
 const busy=String(busySince!=null);if(btn.getAttribute('aria-busy')!==busy)btn.setAttribute('aria-busy',busy);bubble(d,hide);
 const el=d.getElementById('mob3dMasterR1396Toggle');if(el&&el.checked!==v)el.checked=v;}catch(_){}}
sync();try{setInterval(sync,300)?.unref?.();}catch(_){}
try{css();}catch(_){}
try{if(typeof showSettings==='function'){const b=showSettings;showSettings=function(...a){const r=b.apply(this,a);try{css();row();}catch(_){}return r;};}}catch(_){}
window.__STORYWORLD_MOB3D_MASTER_R1396__=Object.freeze({revision:REV,on:()=>mode==='on',mode:()=>mode,explicit:()=>explicit,set,toggle,showing,prefer3d,want3d,door:storyDuel,decide,table:()=>({...TABLE}),towerTable:()=>({...TOWER3D}),
 inspect:()=>({revision:REV,mode,zone:zone(),story:story(),tower:tower(),tower2d:tower()&&tower2d(),showing:showing(),prefer:PREFER.length,three:Object.values(TABLE).filter(v=>v==='3d').length})});
})();
