// R1462 서사 인물 '악성 사념체' — 사용자 2026-12-10 "감정의탑뿐만아니라 게임 모든 서사스토리에"(인물마다 '<이름> 악성 사념체' 중간보스),
//  "다리없고 유령망령느낌으로 모션 뽑기좋게", "피안도 이토준지 다크판타지초현실주의 인간망령형으로",
//  "서사에맞는 프레임애니메이션 고유스킬공격1개씩은 보유하고 사용하도록". 기획 24명(1순위 13·2순위 11), 그림은 Dots(SW-2D-R1462/SN-xx).
//  · 등장: 그림이 들어온 구역만. 그 구역의 원래 중간보스가 쓰러지는 순간(게임 중 tick) 그 중간보스를 본떠(체력·피해·속도·AI 같음)
//    '두 번째 중간보스'를 숨김 상태로 방 적 목록 맨 뒤에 붙인다. 엔진 제단 흐름(summon3)이 살아 있는 중간보스를 먼저 부르므로
//    제단 → 원래 중간보스 → 제단 → 사념체 → 제단 → 보스 순서가 된다. makeRoom 결과(원래 적 계약 R81·R86)는 건드리지 않는다.
//    쓰러뜨린 사념체는 '<층>:<구역>' 으로 기억해(저장 복원 뒤 다시 안 나옴), 원래 중간보스가 다시 살아 있는 새 도전이면 지운다.
//    원래 중간보스·보스·일반 몹·서사 글은 그대로(서사 불변). 사념체가 살아 있으면 보스 단계로 안 넘어간다(엔진 그대로).
//  · 그림: R1377 방향 그림 표에 '<id>@<구역>' 항목(대기·걷기 3방향·공격 3방향·피격·죽음 + skill_cast_side)을 넣는다. 엔진 기본 그림 경로는 대기 첫 칸(body.webp).
//  · SN-01 r2(QA 12-10 8.31 미달 4가지): 외곽 흰 안개 테 빼기(r1462/dehalo.py), 시전 1·2칸 옆 조각 지움(despeck.py), skill_fx8 이름표 덩어리마다 4.4배+충돌 칸 금빛 섬광·먼지(fxtags.py),
//    walk_side 떠오름·자락 흔들림(walkbob.py). 원본은 r1462/src/SN-01, 고친 판 r1462/src/SN-01-r2.
//  · 고유 스킬: 깨어 있고(active) 영웅이 가까우면 쿨마다 시전 — 몸은 skill_cast_side 8칸(R1377 가 e.r1462Cast 를 보고 고름), 시전 중간에
//    영웅 둘레 자리마다 skill_fx 8칸 시트를 한 번 재생, 시트 충돌 칸(impact)에 그 자리 반지름 안이면 한 시전에 한 번 hurt.
//    바닥 예고 장판·도형 투사체 없음(시트 첫 칸들이 떨어지는 그림 = 신호). 시전자 몸과 겹치는 이펙트는 0.3(R1369).
//  끄기: localStorage['storyworld.r1462.thoughtform']='{"on":false}'. 점검: window.__STORYWORLD_THOUGHTFORM_R1462__.inspect()
(()=>{'use strict';
if(window.__STORYWORLD_THOUGHTFORM_R1462__)return;
const REV='R1462-thoughtform-14',KEY='storyworld.r1462.thoughtform';
let prefs={on:true};try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s.on==='boolean')prefs.on=s.on;}catch(_){}
const stats={rooms:0,spawned:0,casts:0,hits:0,fxDrawn:0,errors:0};let lastError=null,lastDraw=null;
const fail=e=>{stats.errors++;lastError=String(e?.message||e).slice(0,200);};
const G=k=>{try{return Function('return typeof '+k+'!=="undefined"?'+k+':undefined')();}catch(_){return undefined;}};
const T=()=>{const t=G('time');return typeof t==='number'&&Number.isFinite(t)?t:0;};
const F6=[488,488,488,488,488,488];
// 시트 칸 수는 Dots 납품 규격(R1377 + skill_cast_side8·skill_fx8). feet 는 칸마다 발 줄(scripts 없이 PIL 로 잰 값).
const SHEETS=(dir,ft)=>{const o={};for(const [k,f,n] of [['idle_side','idle_side4',4],['walk_side','walk_side6',6],['walk_up','walk_up4',4],['walk_down','walk_down4',4],
 ['atk_side','atk_side6',6],['atk_up','atk_up6',6],['atk_down','atk_down6',6],['hit_side','hit_side3',3],['death_side','death_side6',6],['skill_cast_side','skill_cast_side8',8]])
 o[k]={path:dir+f+'.webp',n,feet:(ft&&ft[k])||F6.concat(F6).slice(0,n)};return o;};
// rain3: 영웅 자리와 둘레 두 자리(시간 차) — 위에서 떨어지는 시트(이름표·칼날 비)
// blades6: 그림자 칼 여섯 자루가 영웅 둘레에 차례로 / one: 한 판(실 창·비상벨 파동) / fan3: 빗방울 부채 세 박자 / sweep2: 기록지가 두 줄 훑음 / stamp3: 도장 셋
const LAYOUT={rain3:[[0,0,0],[1.45,-.85,.16],[-1.35,.95,.32]],blades6:[[0,0,0],[1.1,.35,.12],[-1.1,-.35,.24],[.45,1.05,.36],[-.45,-1.05,.48],[.9,-.8,.6]],
 one:[[0,0,0]],fan3:[[0,0,0],[.55,.35,.3],[-.55,-.35,.6]],sweep2:[[0,0,0],[0,.9,.18]],stamp3:[[0,0,0],[1.35,.7,.22],[-1.35,-.7,.44]]};
const TABLE=[
 {sn:'SN-01',zone:'ep1a10',base:'mb-ep1a10',nid:'r1462-sn01',name:'마지막 수호자 악성 사념체',dir:'assets/r1462/sn01/',vis:399,
  feet:{idle_side:[484,484,483,483],walk_side:[484,484,484,484,484,484]/* 떠오름 칸이라 발 줄은 떠오르기 전 값(QA 12-10 4번) */,walk_up:[482,482,482,482],walk_down:[486,486,486,486],atk_side:[483,484,481,482,483,483],
   atk_up:[482,482,482,483,482,482],atk_down:[486,486,483,483,486,486],hit_side:[483,484,483],death_side:[484,487,487,487,487,488],skill_cast_side:[483,488,488,488,488,488,488,483]},
  skill:{name:'수호자의 이름표',layout:'rain3',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.05,size:4.6,anchor:488,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
// SN-02~07 Dots 납품(12-10). anchor = 시트 칸에서 땅에 닿는 줄(가로로 뻗는 시트는 가운데 아래), flip = 오른쪽으로 뻗는 시트라 영웅이 왼쪽이면 뒤집음,
//  QA 12-10(6종 8.29~8.61 미달): 그림 크기 약 1.6배(size)·반지름 1.25배, 터지는 칸 진하게(r1462/fxpunch.py), 걷기 3방향 떠오름(walkbob.py, 발 줄은 떠오르기 전 값), 옅은 네모 안개 지움(clean8.py). 원본 src/SN-0x, 고친 판 SN-0x-r2.
//  pull = 맞으면 사념체 쪽으로 끌리는 칸 수(라우렌 실 창, 막힌 칸 앞에서 멈춤). 수치는 SN-01 기준에 스킬 모양만 다르게.
 {sn:'SN-02',zone:'u202',base:'u202-mid',nid:'r1462-sn02',name:'의목사 B 악성 사념체',dir:'assets/r1462/sn02/',vis:397,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[487,487,488,487],atk_side:[488,488,487,487,488,488],atk_up:[488,488,488,488,488,488],atk_down:[487,487,487,487,487,487],hit_side:[488,487,488],death_side:[488,487,484,483,477,488],skill_cast_side:[488,488,488,488,488,488,488,488]},
  skill:{name:'구원의 칼날',layout:'one',fx:'skill_fx8',n:8,fps:12,impact:4,radius:1.3,size:5.8,anchor:432,dmgK:1.25,cast:1.0,release:.55,cd:9,first:4,range:8}},
 {sn:'SN-03',zone:'hando01',base:'mb-hando01',nid:'r1462-sn03',name:'라우렌 두 주인 악성 사념체',dir:'assets/r1462/sn03/',vis:403,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[488,487,487,487],atk_side:[488,488,488,488,488,488],atk_up:[488,488,488,488,488,488],atk_down:[488,487,487,488,488,488],hit_side:[488,488,487],death_side:[488,488,488,488,488,487],skill_cast_side:[487,487,487,487,488,488,488,487]},
  skill:{name:'기다리는 인형의 창',layout:'one',fx:'skill_fx8',n:8,fps:11,impact:2,radius:1.5,size:7.6,anchor:300,flip:1,pull:1.2,dmgK:1.2,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 {sn:'SN-04',zone:'murder01',base:'mb-murder01',nid:'r1462-sn04',name:'윤하람 악성 사념체',dir:'assets/r1462/sn04/',vis:398,
  feet:{idle_side:[486,486,486,486],walk_side:[486,486,486,486,486,486],walk_up:[488,488,488,488],walk_down:[486,486,486,486],atk_side:[486,488,488,487,487,486],atk_up:[488,488,488,488,488,488],atk_down:[486,488,488,487,487,486],hit_side:[484,484,486],death_side:[484,488,487,487,486,482],skill_cast_side:[486,488,488,488,488,488,488,486]},
  skill:{name:'받지 못한 전화',layout:'fan3',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.35,size:7.6,anchor:330,flip:1,dmgK:1.25,cast:1.0,release:.5,cd:9,first:4,range:8}},
 {sn:'SN-05',zone:'murder02',base:'mb-murder02',nid:'r1462-sn05',name:'장민재 악성 사념체',dir:'assets/r1462/sn05/',vis:404,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[487,487,487,487],atk_side:[488,487,487,488,488,488],atk_up:[488,488,488,488,488,488],atk_down:[487,488,488,488,488,487],hit_side:[488,488,488],death_side:[488,488,487,475,474,470],skill_cast_side:[488,488,488,488,487,488,488,488]},
  skill:{name:'지워진 출입 기록',layout:'sweep2',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.5,size:8.2,anchor:370,flip:1,dmgK:1.3,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 {sn:'SN-06',zone:'murder04',base:'murder04-mid',nid:'r1462-sn06',name:'고서진 악성 사념체',dir:'assets/r1462/sn06/',vis:404,
  feet:{idle_side:[488,488,487,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[488,488,488,488],atk_side:[488,488,488,488,488,488],atk_up:[488,487,487,487,488,488],atk_down:[488,488,488,488,488,488],hit_side:[488,488,488],death_side:[488,488,486,488,488,487],skill_cast_side:[488,488,488,488,488,488,488,488]},
  skill:{name:'끊긴 비상벨',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.95,size:7.8,anchor:380,dmgK:1.35,cast:1.0,release:.5,cd:10,first:4,range:7}},
 {sn:'SN-07',zone:'murder03',base:'mb-murder03',nid:'r1462-sn07',name:'한이경 악성 사념체',dir:'assets/r1462/sn07/',vis:403,
  feet:{idle_side:[487,487,486,487],walk_side:[487,487,487,487,487,487],walk_up:[488,488,488,488],walk_down:[487,487,487,487],atk_side:[487,488,488,488,488,487],atk_up:[488,488,488,488,488,488],atk_down:[487,487,487,487,487,487],hit_side:[488,488,487],death_side:[488,488,488,488,487,484],skill_cast_side:[487,488,488,488,487,488,488,487]},
  skill:{name:'공실 도장',layout:'stamp3',fx:'skill_fx8',n:8,fps:10,impact:2,radius:1.25,size:6.2,anchor:400,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
// SN-08·09 사몽 S-03(Dots 12-10 12:04Z·12:10Z). SN-08 은 QA 8.58 뒤 r3(r1462/sn08fix.py: 은회색 테두리 반사광·밝기×1.2, atk_up 3·4칸 밝기 0칸에 맞춤, 정지 칸 돌조각 밝힘). 사몽 구역은 원래 중간보스가 없어 samong 으로 등장 때를 정한다: kills = 그 구역 처치 목표 절반, exit = 끝의 문 10칸 안.
//  room.id 는 사몽 에피소드 host(이야기 지역 id)라 zone 은 room.samongR103.zone 으로 맞춘다. 걷기 발 줄은 떠오르기 전 값(488). 원본 src/SN-0x, 고친 판 SN-0x-r2(clean8·walkbob·fxpunch).
 {sn:'SN-08',zone:'sz115-S03-2',samong:'kills',nid:'r1462-sn08',name:'백태강 악성 사념체',dir:'assets/r1462/sn08/',vis:404,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[487,487,487,487],walk_down:[488,488,488,488],atk_side:[488,488,488,488,488,488],atk_up:[487,488,488,487,487,487],atk_down:[488,487,487,488,488,488],hit_side:[488,488,488],death_side:[487,488,487,487,485,480],skill_cast_side:[488,488,488,488,487,487,488,488]},
  skill:{name:'검은 사슬의 정지',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.6,size:9.5/* QA 12-10 8.58: 1.4배 */,anchor:400,flip:1,dmgK:1.3,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 {sn:'SN-09',zone:'sz115-S03-6',samong:'exit',nid:'r1462-sn09',name:'한시우 악성 사념체',dir:'assets/r1462/sn09/',vis:402,
  feet:{idle_side:[488,487,487,487],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[487,487,487,487],atk_side:[488,488,488,488,488,488],atk_up:[488,488,488,487,487,488],atk_down:[487,488,488,488,488,487],hit_side:[488,487,488],death_side:[487,487,486,485,483,488],skill_cast_side:[488,487,487,488,488,488,487,488]},
  skill:{name:'바꿔 쓰는 얼굴',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.5,size:7.2,anchor:330,flip:1,dmgK:1.25,cast:1.0,release:.5,cd:9,first:4,range:8}},
// SN-10~14(Dots 12-10 14:1xZ, R1462j). 사몽 S-05·RA·RE 는 samong 으로 등장 때를 정한다: kills = 처치 목표 절반(목표 없으면 들어선 지 10초), dais = 대면 구역 단상 16칸 안. SN-14 는 이야기 ep1b01(제72문 뒤). SN-10·11 은 QA 8.64·8.52 뒤 r2(r1462/sn1011fix.py: 밝기·은회색 테 반사광, 10 몸 알파·흰 종이 fx, 11 감마·붉은 깃털 채도·술 튐, 잔 fx 1.6배).
 {sn:'SN-10',zone:'sz115-S05-2',samong:'kills',nid:'r1462-sn10',name:'경성 장교 악성 사념체',dir:'assets/r1462/sn10/',vis:403,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[487,487,487,487],walk_down:[488,488,488,488],atk_side:[488,487,487,487,487,488],atk_up:[487,488,488,488,488,487],atk_down:[488,488,488,488,488,488],hit_side:[488,488,488],death_side:[488,488,488,488,488,485],skill_cast_side:[488,488,488,488,488,488,488,488]},
  skill:{name:'밀고 보고서',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.7,size:8.6,anchor:380,flip:1,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
 {sn:'SN-11',zone:'sz115-S05-5',samong:'kills',nid:'r1462-sn11',name:'지현 악성 사념체',dir:'assets/r1462/sn11/',vis:402,
  feet:{idle_side:[487,487,486,487],walk_side:[487,487,487,487,487,487],walk_up:[487,487,487,487],walk_down:[488,488,488,488],atk_side:[487,487,487,487,487,487],atk_up:[487,487,487,487,487,487],atk_down:[488,488,488,488,488,488],hit_side:[488,486,487],death_side:[488,484,484,486,482,477],skill_cast_side:[487,488,487,487,487,486,487,487]},
  skill:{name:'깨진 잭콕 잔',layout:'stamp3',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.55,size:11.8,anchor:380,flip:1,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
 {sn:'SN-12',zone:'sz115-RE-3',samong:'dais',nid:'r1462-sn12',name:'기억사수 악성 사념체',dir:'assets/r1462/sn12/',vis:403,
  feet:{idle_side:[488,488,487,488],walk_side:[488,488,488,488,488,488],walk_up:[487,487,487,487],walk_down:[487,487,487,487],atk_side:[488,488,488,488,488,488],atk_up:[487,488,488,488,488,487],atk_down:[487,488,488,488,488,487],hit_side:[488,488,488],death_side:[488,488,488,488,487,486],skill_cast_side:[488,488,488,488,488,488,488,488]},
  skill:{name:'백색 조준경',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.5,size:8.4,anchor:330,dmgK:1.35,cast:1.0,release:.5,cd:9,first:4,range:8}},
 {sn:'SN-13',zone:'sz115-RA-3',samong:'kills',nid:'r1462-sn13',name:'도겸 악성 사념체',dir:'assets/r1462/sn13/',vis:429,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[488,488,488,488],atk_side:[488,488,488,488,488,488],atk_up:[488,488,488,488,488,488],atk_down:[488,488,488,488,488,488],hit_side:[488,488,488],death_side:[488,488,488,488,487,487],skill_cast_side:[488,488,488,488,488,488,488,488]},
  skill:{name:'덧씌운 여섯 이름',layout:'blades6',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.0,size:5.6,anchor:380,dmgK:1.2,cast:1.0,release:.5,cd:9,first:4,range:8}},
 {sn:'SN-14',zone:'ep1b01',base:'mb-ep1b01',nid:'r1462-sn14',name:'의목사 A 악성 사념체',dir:'assets/r1462/sn14/',vis:403,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[488,488,488,488],atk_side:[488,487,487,488,488,488],atk_up:[488,487,487,488,488,488],atk_down:[488,488,488,488,488,488],hit_side:[488,488,488],death_side:[488,488,487,486,482,471],skill_cast_side:[488,487,488,488,488,488,488,488]},
  skill:{name:'영웅의 명패',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.7,size:8.8,anchor:410,dmgK:1.35,cast:1.0,release:.5,cd:9,first:4,range:8}},
// SN-15~17(Dots 12-11 00:1xZ, R1462l). 걷기 떠오름은 Dots 가 넣어 옴(walkbob 안 함, 발 줄은 그대로 잰 값). skill_fx8 은 칸 오른쪽에 치우쳐 r1462/fxshift.py 로 가운데로(15 -56·16 -112·17 -64px) + fxpunch.
//  SN-15 서윤(ep1b05 '심장빛 무대감독' 뒤, 구역 보스는 붉은 하이힐의 서윤): 등 뒤의 실 = 붉은 실이 감아 끌어당긴 뒤 하이힐 충격(pull).
//  SN-16 아르벨리아(kair02): 원래 중간보스가 없는 구역 → pre = 보스 앞 중간보스(들어선 방에서 보스가 숨은 채일 때 한 번, 체력 = 보스). 삭제 모래시계 = 모래 폭포 세 자리, 맞으면 잠깐 느려짐(slow 초, 엔진 heroSlowUntil150).
//  SN-17 이우솔(murder02): base = 장민재 사념체(SN-05) → 사념체 다음 두 번째 사념체. 기록 없는 7층 = 방화문 틈 연기 손이 붙잡음(slow).
 {sn:'SN-15',zone:'ep1b05',base:'mb-ep1b05',nid:'r1462-sn15',name:'서윤 악성 사념체',dir:'assets/r1462/sn15/',vis:402,
  feet:{idle_side:[487,487,487,487],walk_side:[487,487,487,487,487,487],walk_up:[487,486,486,486],walk_down:[487,487,487,487],atk_side:[487,486,486,488,488,487],atk_up:[487,487,487,487,487,487],atk_down:[487,488,488,487,487,487],hit_side:[487,487,487],death_side:[487,487,484,487,481,451],skill_cast_side:[487,487,487,487,487,486,486,487]},
  skill:{name:'등 뒤의 실',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:5,radius:1.5,size:8.6/* QA 8.71: 실·하이힐 약함 → 3~5칸 진하게·1.3배 */,anchor:440,flip:1,pull:1.2,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
 {sn:'SN-16',zone:'kair02',pre:'kair-great-03',nid:'r1462-sn16',name:'아르벨리아 악성 사념체',dir:'assets/r1462/sn16/',vis:401,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[487,487,487,487],walk_down:[488,488,488,488],atk_side:[488,487,487,488,488,488],atk_up:[487,488,488,488,488,487],atk_down:[488,488,488,488,488,488],hit_side:[488,488,488],death_side:[488,488,488,488,488,487],skill_cast_side:[488,488,488,488,488,488,488,488]},
  skill:{name:'삭제 모래시계',layout:'rain3',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.05,size:6.0,anchor:486,slow:1.6,dmgK:1.2,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 {sn:'SN-17',zone:'murder02',base:'r1462-sn05',nid:'r1462-sn17',name:'이우솔 악성 사념체',dir:'assets/r1462/sn17/',vis:401,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[487,487,487,487],atk_side:[488,487,487,487,488,488],atk_up:[488,487,488,488,488,488],atk_down:[487,487,487,488,488,487],hit_side:[483,482,488],death_side:[486,487,482,484,475,459],skill_cast_side:[488,486,487,487,487,486,487,488]},
  skill:{name:'기록 없는 7층',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.6,size:7.4,anchor:460,slow:1.2,dmgK:1.3,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
// SN-18~22(Dots 12-11 02:1xZ, 2순위 사몽 5종): 다섯 구역 모두 R162 처치 66 전투 → kills(처치 33). 원본 r1462/src/SN-xx, 정리본 SN-xx-r2(clean8·fxpunch).
//  SN-18 정원사(S01-2 봉합 정원): 꿰맨 장미 넝쿨이 바닥을 꿰매며 뻗음(오른쪽으로 자라는 시트 → flip, fxshift +40). SN-19 백재인(S03-3 대련): 찢긴 검은 도복 띠 채찍(fxshift -40·fxrim 회벽빛 테).
//  SN-20 서문철(S03-5 빗속): 붉은 신호탄 뒤 빗줄기. SN-21 서연화(S03-4): 검은 눈물 웅덩이 세 곳에서 손(fxrim 옅은 테). SN-22 나루(S06-16): 시계 톱니 장막, 맞으면 잠깐 느려짐(서사 '시간 유예').
 {sn:'SN-18',zone:'sz115-S01-2',samong:'kills',nid:'r1462-sn18',name:'얼굴 없는 정원사 악성 사념체',dir:'assets/r1462/sn18/',vis:401,
  feet:{idle_side:[487,487,487,487],walk_side:[487,487,487,487,487,487],walk_up:[487,487,487,487],walk_down:[488,488,488,488],atk_side:[487,488,488,488,488,487],atk_up:[487,487,488,488,488,487],atk_down:[488,488,488,488,488,488],hit_side:[488,487,487],death_side:[488,488,488,488,487,487],skill_cast_side:[487,488,488,488,488,488,488,487]},
  skill:{name:'꿰맨 장미 넝쿨',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.6,size:7.6,anchor:463,flip:1,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
 {sn:'SN-19',zone:'sz115-S03-3',samong:'kills',nid:'r1462-sn19',name:'백재인 악성 사념체',dir:'assets/r1462/sn19/',vis:401,
  feet:{idle_side:[487,487,487,487],walk_side:[487,487,487,487,487,487],walk_up:[487,487,487,487],walk_down:[487,486,486,486],atk_side:[487,488,488,487,487,487],atk_up:[487,486,487,488,488,487],atk_down:[487,486,486,488,488,487],hit_side:[488,487,487],death_side:[488,487,486,434,433,416],skill_cast_side:[487,487,488,488,488,488,488,487]},
  skill:{name:'찢긴 도복 띠',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:5,radius:1.4,size:7.2,anchor:472,flip:1,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
 {sn:'SN-20',zone:'sz115-S03-5',samong:'kills',nid:'r1462-sn20',name:'서문철 악성 사념체',dir:'assets/r1462/sn20/',vis:400,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,487,488],walk_down:[488,488,488,488],atk_side:[488,488,488,488,488,488],atk_up:[488,488,488,488,488,488],atk_down:[488,488,488,488,488,488],hit_side:[488,488,488],death_side:[488,488,488,488,488,485],skill_cast_side:[488,488,488,488,488,488,488,488]},
  skill:{name:'빗속 특임대 신호탄',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.9,size:8.4,anchor:425,dmgK:1.3,cast:1.0,release:.5,cd:10,first:4,range:7}},
 {sn:'SN-21',zone:'sz115-S03-4',samong:'kills',nid:'r1462-sn21',name:'서연화 악성 사념체',dir:'assets/r1462/sn21/',vis:401,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[488,488,488,488],atk_side:[488,488,488,487,487,488],atk_up:[488,487,488,487,488,488],atk_down:[488,487,487,488,488,488],hit_side:[487,487,488],death_side:[488,488,488,488,488,487],skill_cast_side:[488,487,488,488,488,488,487,488]},
  skill:{name:'칠흑의 눈물',layout:'stamp3',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.15,size:5.4,anchor:469,dmgK:1.25,cast:1.0,release:.5,cd:9,first:4,range:8}},
 {sn:'SN-22',zone:'sz115-S06-16',samong:'kills',nid:'r1462-sn22',name:'나루 악성 사념체',dir:'assets/r1462/sn22/',vis:401,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,487,487],walk_up:[488,488,488,488],walk_down:[488,488,488,488],atk_side:[488,487,488,488,488,488],atk_up:[488,488,488,487,488,488],atk_down:[488,488,488,487,487,488],hit_side:[488,488,488],death_side:[488,488,487,488,487,486],skill_cast_side:[488,488,488,488,488,488,487,488]},
  skill:{name:'시간 유예 장막',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.7,size:8.0,anchor:420,slow:1.6,dmgK:1.2,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
// SN-23·24(Dots 12-11 03:1xZ, 마지막 2종). SN-23 해온(S06-9 허리가 끊어진 고가도로, 처치 66 → kills): 귀환로 신호 = 관제 화면 조각이 쏟아져 세 자리에 꽂힘(rain3).
//  SN-24 미카엘라 '남의 밤의 성녀'(M-2 남의 밤의 방들 = 미로 → exit, M-1 결전·R1464-S18 과 별개): 끝나지 않는 돌봄 기록 = 기록철 종이가 감싸 묶었다 하트로 찢어짐, 맞으면 잠깐 느려짐.
 {sn:'SN-23',zone:'sz115-S06-9',samong:'kills',nid:'r1462-sn23',name:'해온 악성 사념체',dir:'assets/r1462/sn23/',vis:401,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[487,487,487,487],atk_side:[488,488,488,488,488,488],atk_up:[488,487,488,487,488,488],atk_down:[487,487,487,487,487,487],hit_side:[488,488,488],death_side:[488,487,487,478,478,477],skill_cast_side:[488,488,488,488,487,487,488,488]},
  skill:{name:'귀환로 신호',layout:'rain3',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.1,size:6.2,anchor:472,dmgK:1.2,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 {sn:'SN-24',zone:'sz115-M-2',samong:'exit',nid:'r1462-sn24',name:'미카엘라 악성 사념체',dir:'assets/r1462/sn24/',vis:401,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[488,488,488,488],atk_side:[488,488,488,488,488,488],atk_up:[488,488,488,488,488,488],atk_down:[488,487,487,488,488,488],hit_side:[488,487,488],death_side:[488,480,480,488,487,481],skill_cast_side:[488,487,487,487,487,487,487,488]},
  skill:{name:'끝나지 않는 돌봄 기록',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.6,size:7.6,anchor:470,slow:1.2,dmgK:1.25,cast:1.0,release:.5,cd:9.5,first:4,range:8}}
];
// QA r2 미달로 뺐다가(12-10 11:42Z) Dots r2(feedback-1, 12:05Z) 로 되돌린 것: SN-02 skill_fx8 다시 그림(칼 여섯 자루가 한 칸 안에 차례로 → layout one), SN-03 idle·walk·atk 7시트 다시 그림. 원본 src/SN-0x-dots-r2, 합친 판 SN-0x-r3.
// 비어 있으면 보류 없음
const HELD_R1462=[

];
/* 이야기 구역마다 차례 목록(SN-05 → SN-17 처럼 한 구역 두 사념체) */const BY_ZONE=new Map();for(const s of TABLE)if(!s.samong){if(!BY_ZONE.has(s.zone))BY_ZONE.set(s.zone,[]);BY_ZONE.get(s.zone).push(s);}
const BY_SZ=new Map(TABLE.filter(s=>s.samong).map(s=>[s.zone,s])),BY_NID=new Map(TABLE.map(s=>[s.nid,s]));
/* R1463f: 한 사몽 구역에 사념체 여럿(감정의 탑 7층 지수→어머니 등) — 첫째는 BY_SZ, 뒤는 SZ_CHAIN 에 차례로. 앞이 쓰러져야 다음 */const SZ_CHAIN=new Map();
const smList=z=>{const s=BY_SZ.get(z);return s?[s,...(SZ_CHAIN.get(z)||[])]:null;},smKey=(s,i)=>'SAMONG:'+s.zone+(i?':'+s.sn:'');
function smRing(r,p){let at=null;for(let t=0;t<24&&!at;t++){const a=t*2.399,d=5+(t%4);const q={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d};if(smFloor(q)&&!crowded(r,q))at=q;}
 if(!at)for(let t=0;t<24&&!at;t++){const a=t*2.399,d=5+(t%4);const q={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d};if(smFloor(q))at=q;}return at;}
// ── 그림 표(R1377) ──
function registerArt(){const D=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!D||!D.enemies)return false;
 for(const s of TABLE){const k=s.nid+'@'+s.zone;if(D.enemies[k]&&D.enemies[k].r1462)continue;
  D.enemies[k]={name:s.name,game:s.name,r1462:s.sn,full:1,anyRef:1,own:1,idle:[],block:[],cell:512,foot:488,cx:256,sheets:SHEETS(s.dir,s.feet),vis:s.vis};
  /* 사몽 방 id 는 host(이야기 지역)라 지역 키가 안 맞는다 → 제 id 키도(nid 는 사념체만 씀) */if((s.samong||s.ext)&&!D.enemies[s.nid])D.enemies[s.nid]=D.enemies[k];}return true;}
// ── 방 만들기 ──
function copyActor(b){const c={};for(const [k,v] of Object.entries(b)){if(v&&typeof v==='object'){if(Array.isArray(v))c[k]=v.slice();else if(v instanceof Set)c[k]=new Set();else if(v instanceof Map)c[k]=new Map();
  else{try{c[k]=structuredClone(v);}catch(_){c[k]=null;}}}else c[k]=v;}return c;}
// R1346 보스 표: 사념체는 제 고유 스킬이 있으니(own) 공용 시그니처를 받지 않고, 이름 해시로 붙던 R330 재해(화산 등)도 끈다 — 고유 스킬이 묻히지 않게(사용자 12-10 '공용보다 고유 스킬 위주'). 공용 운석(R241)은 모든 보스 유지 규칙대로 둔다.
function registerIdentity(){const I=window.__STORYWORLD_BOSS_IDENTITY_R1346__;if(!I||typeof I.register!=='function')return false;for(const s of TABLE){try{I.register(s.nid,{own:true,disaster:false});}catch(err){fail(err);}}return true;}
function addTo(r,id,b,s,dk){if(!s||!b)return null;registerArt();registerIdentity();
 const c=copyActor(b);const zp=String(b.id||'').includes(':')?String(b.id).split(':')[0]:String(id);
 Object.assign(c,{id:zp+':'+s.nid,nativeId:s.nid,name:s.name,path:s.dir+'body.webp',midboss:true,boss:false,hp:b.maxHp,maxHp:b.maxHp,spawnState:'hidden',state:'idle',x:Number(b.homeX??b.x),y:Number(b.homeY??b.y),
  deadRecorded:false,attack:null,aim:null,r1462:s.sn,r1462Cast:null,floatR1462:true});
 {const q=clearSpot(r,c.x,c.y,b);c.x=c.homeX=q.x;c.y=c.homeY=q.y;}
 if(restoreRooms)try{window.__STORYWORLD_SCALE_MELEE_R61__?.normalize?.(c,r);}catch(err){fail(err);}/* R2682: 이어하기에서 R61 이 처음 보는 몹으로 여기면 저장된 공격력에 지역 배수를 또 곱한다(이어할 때마다 1.15~1.65배) → 원래 있던 우두머리처럼 복원 전에 알려 둔다 */
 r.enemies.push(c);r.r1462Spawned=s.nid;r.r1462DK=dk||null;r.r1462Down=0;stats.spawned++;try{image(s.dir+s.skill.fx+'.webp');}catch(_){}stats.rooms++;return c;}
const DKEY='storyworld.r1462.defeated';let defeated={};try{const v=JSON.parse(localStorage.getItem(DKEY)||'{}');if(v&&typeof v==='object')defeated=v;}catch(_){}
const saveDef=()=>{try{localStorage.setItem(DKEY,JSON.stringify(defeated));}catch(_){}};
const layerNow=()=>String(G('layer')||'STORY');
function doneZone(id){try{const f=G('completed');return typeof f==='function'?!!f(id):false;}catch(_){return false;}}
// 방마다 한 번: 원래 중간보스가 쓰러졌고(체력 0) 사념체가 아직 없고 지역이 끝나지 않았으면 붙인다
const rootOf=s=>{let b=s;for(let i=0;i<8&&String(b.base||'').startsWith('r1462-')&&BY_NID.has(b.base);i++)b=BY_NID.get(b.base);return b;};
const slain=(r,nid)=>!!(r.defeatedActorIds&&typeof r.defeatedActorIds.has==='function'&&r.defeatedActorIds.has(String(r.id)+':'+nid));/* 저장본에 함께 남는 쓰러짐 기록 — 기억(localStorage)이 없는 기기에서도 */
const TPL=new WeakMap();/* 방마다 원래 중간보스 본(엔진이 쓰러진 적을 목록에서 빼도 남게) — 한 방 여러 사념체라 base 마다 */
function template(r,s){let M=TPL.get(r);if(!M){M=new Map();TPL.set(r,M);}const b=r.enemies.find(e=>e&&e.midboss&&e.nativeId===s.base);if(b){if(b.hp>0||!M.has(s.base))M.set(s.base,copyActor(b));return {b,t:M.get(s.base)};}
 if(!M.has(s.base)&&!String(s.base).startsWith('r1462-')){try{const mk=G('makeRoom');const f=typeof mk==='function'?mk(String(r.id)):null;const o=f&&f.enemies&&f.enemies.find(e=>e&&e.midboss&&e.nativeId===s.base);if(o)M.set(s.base,copyActor(o));}catch(err){fail(err);}}
 /* R1734: 앞 사념체(SN-05)를 쓰러뜨린 저장을 불러오면 본이 없어 뒤 사념체(SN-17)가 안 나왔다 → 뿌리 중간보스 본으로 */if(!M.has(s.base)&&String(s.base).startsWith('r1462-')&&slain(r,s.base)){const o=template(r,rootOf(s)).t;if(o)M.set(s.base,copyActor(o));}
 return {b:null,t:M.get(s.base)||null};}
// 원래 중간보스가 쓰러졌거나(체력 0) 목록에서 빠졌고, 사념체가 아직 없고, 쓰러뜨린 적 없고, 지역이 끝나지 않았으면 붙인다
// 구역의 첫 사념체는 예전 쓰러짐 키(층:구역) 그대로, 뒤 사념체는 층:구역:SN
const dkey=(s,id,l)=>(l||layerNow())+':'+id+((BY_ZONE.get(id)||[])[0]===s?'':':'+s.sn);
function ensureSpawn(r){const id=String(r&&r.id||''),L=BY_ZONE.get(id);if(!prefs.on||!L||!Array.isArray(r.enemies)||r.samongR103||r.survivalR600||r.towerR1431)return null;/* R1462t: 무한의 탑 층(R1431)도 이야기 지역 id 를 빌림(survivalR600 없음) → 빼기 *//* 사몽 방 id 는 에피소드 host(ep1a10·u202 등 이야기 지역)·무한생존 방도 지역 id 를 빌림 → 이야기 사념체가 새지 않게(R1462i) */
 for(const s of L){const c=s.pre?spawnPre(r,id,s):spawnAfter(r,id,s);if(c)return c;}return null;}
function spawnAfter(r,id,s){const dk=dkey(s,id);const {b,t}=template(r,s);
 if(b&&b.hp>0){if(defeated[dk]){delete defeated[dk];saveDef();}return null;}/* 새 도전(원래 중간보스가 살아 있음) */
 if(!t||r.enemies.some(e=>e&&e.nativeId===s.nid)||defeated[dk]||slain(r,s.nid)||doneZone(id))return null;return addTo(r,id,t,s,dk);}
// pre(R1462l): 원래 중간보스가 없는 구역 — 들어선 방에서 보스가 숨은 채(보스전 전)일 때 방마다 한 번 보스 앞 중간보스로. 새 방 = 새 도전이라 쓰러짐 기억은 안 본다.
function spawnPre(r,id,s){const P=r.r1462Pre||(r.r1462Pre={});if(P[s.nid])return null;const B=r.enemies.find(e=>e&&e.boss&&e.nativeId===s.pre);
 if(!B||!(B.hp>0)||B.spawnState!=='hidden'||r.engaged||r.enemies.some(e=>e&&e.nativeId===s.nid)||slain(r,s.nid)||doneZone(id))return null;P[s.nid]=1;return addTo(r,id,copyActor(B),s,dkey(s,id));}
// ── 저장·불러오기(R1734) ── 엔진 복원은 makeRoom 이 만든 적에서 같은 id 를 찾아 저장된 체력·자리·싸움 상태를 덮어쓴다. 사념체는 tick 에서 붙는 추가 적이라 짝이 없어 줄이 버려졌다
//  (싸우던 사념체가 체력이 가득 찬 채 숨어서 다시 나오고, 둘째 사념체는 사라짐). 복원하는 동안만, 저장에 살아 있던 사념체를 새 방에 미리 붙여 다른 우두머리와 같은 길로 잇는다.
let restoreRooms=null;const isRow=v=>!!v&&typeof v.id==='string'&&v.id.includes(':r1462-');
const roomKey=(id,l)=>{const f=G('layerKey');return typeof f==='function'?f(id,l):l+':'+id;};
function seedRestored(r){const id=String(r&&r.id||''),L=BY_ZONE.get(id);if(!restoreRooms||!prefs.on||!L||!Array.isArray(r.enemies)||r.samongR103||r.survivalR600||r.towerR1431)return null;const l=String(r.layer||layerNow());
 const saved=restoreRooms[roomKey(id,l)],row=(saved&&Array.isArray(saved.enemies)?saved.enemies:[]).find(v=>isRow(v)&&Number(v.hp)>0);if(!row)return null;const s=L.find(q=>id+':'+q.nid===row.id);
 if(!s||r.enemies.some(e=>e&&e.nativeId===s.nid))return null;const b=s.pre?r.enemies.find(e=>e&&e.boss&&e.nativeId===s.pre):template(r,rootOf(s)).t;if(!b)return null;
 if(s.pre)(r.r1462Pre||(r.r1462Pre={}))[s.nid]=1;const dk=dkey(s,id,l);if(defeated[dk]){delete defeated[dk];saveDef();}stats.restored=(stats.restored||0)+1;return addTo(r,id,copyActor(b),s,dk);}
// 엔진은 저장된 적 40줄·쓰러짐 80개까지만 읽는다 → 사념체 줄을 맨 앞으로(원본 저장은 그대로 두고 사본에서)
function frontRows(raw){if(!raw||typeof raw!=='object'||!raw.rooms||typeof raw.rooms!=='object')return raw;let rooms=null;const front=(a,f)=>Array.isArray(a)&&a.some(f)?[...a.filter(f),...a.filter(v=>!f(v))]:a;
 for(const [k,v] of Object.entries(raw.rooms)){if(!v||typeof v!=='object')continue;const e=front(v.enemies,isRow),d=front(v.defeatedActorIds,x=>typeof x==='string'&&x.includes(':r1462-'));if(e!==v.enemies||d!==v.defeatedActorIds)(rooms||(rooms={...raw.rooms}))[k]={...v,enemies:e,defeatedActorIds:d};}
 return rooms?{...raw,rooms}:raw;}
let restoreHooked=false;function installRestore(){const MR=G('makeRoom'),RS=G('restoreSave');if(restoreHooked||typeof MR!=='function'||typeof RS!=='function')return;restoreHooked=true;
 const mk=function(...a){const r=MR.apply(this,a);if(restoreRooms)try{seedRestored(r);}catch(err){fail(err);}return r;};
 const rs=async function(input,...a){const raw=frontRows(input),prior=restoreRooms;restoreRooms=raw&&raw.rooms&&typeof raw.rooms==='object'?raw.rooms:null;try{return await RS.call(this,raw,...a);}finally{restoreRooms=prior;}};
 try{Function('f','makeRoom=f')(mk);Function('f','restoreSave=f')(rs);}catch(err){fail(err);}}
// ── 사몽 구역(R1462i) ── 원래 중간보스가 없어 정한 때에 사몽 생성 길(spawnMob)로 깨어 있는 중간보스를 낸다.
//  전투 구역: samongBossR170 표지로 ZN.done() 이 막고 HUD 가 '…를 쓰러뜨려야 문'. 미로: 끝의 문이 처음부터 열려 있어 살아 있는 동안 문 그림을 걷어 둔다(쓰러뜨리면 하나 돌려놓음).
function smAtk(){let v=40;try{const ap=G('attackPower');v=Number(typeof ap==='function'?ap():0)||40;const p=hero()||{};const rk=G('rank');if(p.samong>0)v/=(7+.4*(typeof rk==='function'?Number(rk('samongPower'))||0:0))*(window.__STORYWORLD_SAMONG_CAP_R3741__?.power?.()??1);else if(p.ego>0){const n=Math.max(1,p.egoStackR169||1);v/=1.55*(1+.07*(n-1));}}catch(_){}return Math.max(1,v);}
function smFloor(q){const bl=G('blocked');try{return typeof bl!=='function'||!bl(q.x,q.y,.45,G('room'));}catch(_){return true;}}
// R1462k(QA UX): 몰려 있는 몹(우두머리 무리 등)에 가려지지 않게 산 몹에서 2.5칸 넘게 떨어진 빈 바닥을 고른다(없으면 원래 자리).
function crowded(r,q,self){return (r.enemies||[]).some(o=>o&&o!==self&&o.hp>0&&!o.deadRecorded&&o.spawnState!=='dead'&&Math.hypot((Number(o.x)||0)-q.x,(Number(o.y)||0)-q.y)<2.5);}
function clearSpot(r,x,y,self){const q0={x,y};if(!crowded(r,q0,self))return q0;for(const d of [2.6,3.4,4.2,5])for(let k=0;k<12;k++){const a=k*Math.PI/6,q={x:x+Math.cos(a)*d,y:y+Math.sin(a)*d};if(smFloor(q)&&!crowded(r,q,self))return q;}return q0;}
function smSpawn(r,s,at){const SM=window.__STORYWORLD_SAMONG_R103__,x=r.samongR103;if(!SM||typeof SM.spawnMob!=='function')return null;const ep=SM.episodes?.[x.ep]||{},z=window.__STORYWORLD_SAMONG_ZONES_R115__?.zone?.(x.zone)||{};
 const rows=z.mobs||ep.mobs||[];if(!rows.length)return null;registerArt();registerIdentity();let e=null;try{e=SM.spawnMob(rows[0],at,{name:s.name,tag:'r1462',aggro:60});}catch(err){fail(err);}if(!e)return null;
 const hp=Math.round(smAtk()*60);Object.assign(e,{nativeId:s.nid,name:s.name,path:s.dir+'body.webp',midboss:true,boss:false,samongBossR170:true,r61PreserveHealth:true,spawnState:'active',maxHp:hp,hp,deadRecorded:false,attack:null,aim:null,r1462:s.sn,r1462Cast:null,floatR1462:true,cd:1.2});
 r.r1462Sm={nid:s.nid,id:e.id,zone:s.zone,portals:[]};stats.spawned++;stats.rooms++;try{image(s.dir+s.skill.fx+'.webp');}catch(_){}try{const ts=G('toast');if(typeof ts==='function')ts(s.name,3);}catch(_){}return e;}
function smStep(r){const x=r&&r.samongR103;if(!x||!x.zone)return;const L=smList(String(x.zone));if(!L)return;const M=r.r1462Sm;
 if(M){const mi=Math.max(0,L.findIndex(q=>q.nid===M.nid)),dk=smKey(L[mi],mi);const e=(r.enemies||[]).find(q=>q&&q.id===M.id),alive=!!e&&e.hp>0&&!e.deadRecorded&&e.spawnState!=='dead';
  /* R4619 단상 앞에서 막아선 사념체(기억사수)가 있는 동안 대면 보스는 단상에서 기다린다: 한 명씩 */if(alive&&L[mi].samong==='dais')for(const b of r.enemies||[])if(b&&b.boss&&b!==e&&b.hp>0){const t=T();b.r4619Wait=t+.5;b.graceUntil=Math.max(Number(b.graceUntil)||0,t+.5);}
  if(alive){if(Array.isArray(r.props))for(const p of r.props.filter(p=>p&&p.samongR103==='portal')){M.portals.push(p);r.props.splice(r.props.indexOf(p),1);if(!M.told){M.told=1;try{const ts=G('toast');if(typeof ts==='function')ts((BY_NID.get(M.nid)?.name||'악성 사념체')+'가 끝의 문을 막고 있습니다 · 쓰러뜨리면 문이 열립니다.',3.5);}catch(_){}}}}
  else if(!M.down){M.down=1;defeated[dk]=1;saveDef();if(M.portals.length&&Array.isArray(r.props))r.props.push(M.portals[M.portals.length-1]);M.portals=[];
   /* R1463f: 다음 차례가 있으면 곧바로 영웅 둘레에(그 사이 문으로 빠져나가지 않게 같은 순간) */const nx=L[mi+1],p=hero();if(nx&&prefs.on&&!defeated[smKey(nx,mi+1)]&&p){const at=smRing(r,p);if(at)smSpawn(r,nx,at);}}return;}
 const si=L.findIndex((q,k)=>!defeated[smKey(q,k)]);if(si<0)return;const s=L[si],dk=smKey(s,si);
 if(!prefs.on||defeated[dk]||!Array.isArray(r.enemies))return;const SM=window.__STORYWORLD_SAMONG_R103__,S=SM?.state?.()||{};if((S.zoneDone||[]).includes(s.zone))return;
 const p=hero();if(!p)return;const z=window.__STORYWORLD_SAMONG_ZONES_R115__?.zone?.(s.zone)||{};let at=null;
 if(s.samong==='kills'){const goal=Number(z.goal?.kills)||0;/* R1462j: 처치 목표가 없는 구역(R162 끈 저장의 탐색·버티기)은 들어선 지 10초 뒤 */
  if(goal>0){if((Number(S.kills)||0)<Math.ceil(goal/2))return;}else{if(r.r1462T0==null)r.r1462T0=T();if(T()-r.r1462T0<10)return;}
  at=smRing(r,p);}
 else if(s.samong==='dais'){/* R1462j 대면 구역(RE-3 승전식): 단상 16칸 안에 들어서면 영웅과 단상 사이 4~5칸 앞에 */const X=r.exploration?.samongR103?.dais;if(!X)return;const d=Math.hypot(p.x-X.x,p.y-X.y);if(d>16)return;
  const k=Math.min(5,Math.max(3.2,d*.35));for(const off of [0,.5,-.5,1,-1]){const a=Math.atan2(X.y-p.y,X.x-p.x)+off,q={x:p.x+Math.cos(a)*k,y:p.y+Math.sin(a)*k};if(smFloor(q)){at=q;break;}}}
 else{const X=r.exploration?.samongR103?.exit;if(!X)return;const d=Math.hypot(p.x-X.x,p.y-X.y);if(d>10)return;const k=Math.min(4.5,Math.max(3.6,d*.5));for(const off of [0,.6,-.6,1.2,-1.2]){const a=Math.atan2(p.y-X.y,p.x-X.x)+off,q={x:X.x+Math.cos(a)*k,y:X.y+Math.sin(a)*k};if(smFloor(q)){at=q;break;}}}
 if(at)smSpawn(r,s,at);}
// 미로에서 문을 걷어 둔 동안 사몽 HUD('문이 열렸습니다')를 상태에 맞게(QA 12-10: 길을 잘못 알 수 있음). 사몽 hud() 는 updateHUD 뒤에 돌므로 그 뒤에 덮는다.
function smHud(){const r=G('room'),M=r&&r.r1462Sm;if(!M||M.down)return;const dais=smList(M.zone)?.find(q=>q.nid===M.nid)?.samong==='dais';if(!dais&&!M.portals.length)return;const e=(r.enemies||[]).find(q=>q&&q.id===M.id);if(!e||!(e.hp>0)||e.deadRecorded)return;
 const t=(BY_NID.get(M.nid)?.name||'악성 사념체')+(dais&&!M.portals.length?'를 쓰러뜨리면 대면이 시작됩니다':'를 쓰러뜨리면 끝의 문이 열립니다');const d=G('document');if(!d||typeof d.getElementById!=='function')return;for(const k of ['questText','questUnlock','hint',...(dais?['questInlineSummary']:[])]){const el=d.getElementById(k);if(el&&el.textContent!==t)el.textContent=t;}}
// 보스바(QA 12-11): 이름은 R62 가 '깨어 있는 보스·중간보스'(사념체)로 쓰는데, 숫자(R66)·막대는 엔진이 room.engaged 일 때만 고쳐서 전투 시작 전 사몽 방에선 앞 싸움 보스 값이 남는다 → 이름이 사념체면 그 사념체 값으로.
function barHud(){const d=G('document'),r=G('room');if(!d||typeof d.getElementById!=='function'||!r||!Array.isArray(r.enemies))return;const tt=d.getElementById('bossTitle'),t=tt&&String(tt.textContent||'');if(!t||!/악성 사념체/.test(t))return;
 const e=r.enemies.find(q=>q&&q.r1462&&q.hp>0&&!q.deadRecorded&&q.spawnState==='active'&&t.endsWith(q.name));if(!e)return;
 const R=window.__STORYWORLD_R66__;if(R&&typeof R.updateBossHP==='function')R.updateBossHP(e);const f=d.getElementById('bossHP'),m=Number(e.maxHp)||0;if(f&&f.style&&m>0){const w=Math.max(0,Math.min(100,e.hp/m*100))+'%';if(f.style.width!==w)f.style.width=w;}}
// ── 고유 스킬 ──
let casts=[];const state=new WeakMap();
const hero=()=>{const p=G('player');return p&&typeof p==='object'?p:null;};
function awake(e,r){return !!e&&e.hp>0&&e.spawnState==='active'&&!e.disabled&&!!r&&Array.isArray(r.enemies)&&r.enemies.includes(e);}
function endCast(e){if(!e)return;const st=state.get(e);if(st&&st.speed!=null){e.speed=st.speed;st.speed=null;}e.r1462Cast=null;}
function start(e,s,now,p){const k=s.skill;e.r1462Cast={t0:now,t1:now+k.cast,rel:k.release,angle:Math.atan2(p.y-e.y,p.x-e.x)/* 새 3D 몸(R2947)이 터지는 때와 영웅 쪽을 안다 */,sheet:'skill_cast_side',skill:k.name};const st=state.get(e);st.speed=e.speed;e.speed=0;e.cd=Math.max(Number(e.cd)||0,k.cast+.2);
 const C={e,s,k,t0:now,fire:now+k.release,rows:[],hit:false,dmg:Math.max(1,(Number(e.damage)||12)*k.dmgK),fired:false};casts.push(C);if(casts.length>8)casts.shift();stats.casts++;}
function fire(C,p){const L=LAYOUT[C.k.layout]||LAYOUT.rain3;C.left=p.x<C.e.x;for(const [dx,dy,d] of L)C.rows.push({x:p.x+dx,y:p.y+dy,t0:C.fire+d,hit:false});C.fired=true;}
function hurtHero(C,w){if(C.hit)return;const hf=G('hurt');if(typeof hf!=='function')return;let r;try{r=hf(C.dmg,{kind:'r1462-thoughtform',name:C.k.name,owner:C.e.id,enemy:C.e,source:C.e,boss:true,r1462:C.s.sn,x:w.x,y:w.y});}catch(err){fail(err);return;}
 if(r==='ignored'||r==='invulnerable'||r==='parried'||r===false)return;C.hit=true;stats.hits++;if(C.k.pull)pull(C);if(C.k.slow)slowHero(C);}
// 모래·연기 손(R1462l): 엔진 느려짐(heroSlowUntil150 = 걸음 0.62배)·상태 표시(storyStatus150)를 그대로 쓴다
function slowHero(C){const p=hero();if(!p)return;const t=T(),u=t+C.k.slow;p.heroSlowUntil150=Math.max(Number(p.heroSlowUntil150)||0,u);p.storyStatus150={key:'slow',label:C.k.name,until:p.heroSlowUntil150};stats.slows=(stats.slows||0)+1;}
// 실 창: 영웅을 사념체 쪽으로 조금 끈다 — 네 걸음으로 나눠 막힌 칸(blocked) 앞에서 멈춘다. 끄는 길이는 사념체까지 거리-1.2 를 넘지 않음
function pull(C){const p=hero(),bl=G('blocked');if(!p||typeof bl!=='function')return;const dx=C.e.x-p.x,dy=C.e.y-p.y,d=Math.hypot(dx,dy);if(!(d>1.3))return;
 const L=Math.min(C.k.pull,d-1.2),ux=dx/d,uy=dy/d;for(let i=0;i<4;i++){const nx=p.x+ux*L/4,ny=p.y+uy*L/4;let b=true;try{b=bl(nx,ny);}catch(_){}if(b)break;p.x=nx;p.y=ny;}stats.pulls=(stats.pulls||0)+1;}
function step(){const now=T(),r=G('room'),p=hero();if(!prefs.on||!r||!p||G('loading')){return;}
 /* 쓰러짐 기억: 체력 0 이거나 엔진이 목록에서 뺐으면(쓰러진 적 정리) */if(r.r1462Spawned&&!r.r1462Down&&!(r.enemies||[]).some(e=>e&&e.nativeId===r.r1462Spawned&&e.hp>0)){r.r1462Down=1;defeated[r.r1462DK||(layerNow()+':'+r.id)]=1;saveDef();}
 try{ensureSpawn(r);}catch(err){fail(err);}try{smStep(r);}catch(err){fail(err);}
 if(G('modal'))return;
 for(const C of casts){const live=awake(C.e,r);if(!C.fired&&now>=C.fire){if(live)fire(C,p);else C.fired=true;}
  for(const w of C.rows){if(w.hit||now<w.t0+C.k.impact/C.k.fps)continue;w.hit=true;if(!live)continue;if(Math.hypot(p.x-w.x,p.y-w.y)<=C.k.radius&&!(p.invincible>0))hurtHero(C,w);}}
 casts=casts.filter(C=>!C.fired||C.rows.some(w=>now-w.t0<C.k.n/C.k.fps+.05));
 for(const e of r.enemies||[]){if(!e||!BY_NID.has(e.nativeId))continue;const s=BY_NID.get(e.nativeId),k=s.skill;let st=state.get(e);if(!st){st={next:0,speed:null};state.set(e,st);}
  if(e.r1462Cast&&(now>=e.r1462Cast.t1||!awake(e,r)))endCast(e);
  if(!awake(e,r)){st.next=0;continue;}
  const d=Math.hypot(p.x-e.x,p.y-e.y);if(d>k.range){if(st.next)st.next=Math.max(st.next,now+1.5);continue;}
  if(!st.next){st.next=now+k.first;continue;}
  /* R4619 둘만의 싸움: 치는 몸에 기술을 겹치지 않고 한 대가 끝난 틈에 펼친다. 성날수록 잦다 */const du=window.__STORYWORLD_BOSS_DUEL_R4093__;if(du?.holds?.(e))continue;if(now>=st.next&&!e.r1462Cast&&!casts.some(C=>C.e===e)){st.next=now+k.cd*(du?.haste?.(e)??1);start(e,s,now,p);}}
 if(casts.length)arm();}
// ── 그리기(효과 목록 표지 하나로 effects 그리기 순서를 탄다 — R1346 과 같은 방식) ──
const asked=new Map();
function image(p){try{const got=G('readyImage')?.(p),im=got&&got.ready!==false?got.image:null;/* 덜 읽힌 그림을 넘기면 기록기가 빈 텍스처를 굳혀 버린다 — 다 읽힌 것만 */if(im&&(im.complete!==false)&&(im.naturalWidth||im.width)>0)return im;const t=Date.now();if(t-(asked.get(p)||0)>1500){asked.set(p,t);const en=G('ensureImages');if(typeof en==='function')Promise.resolve(en([p])).catch(()=>{});else G('addImage')?.(p,'R1462 사념체 스킬');}}catch(e){fail(e);}return null;}
function unit(x,y){const pr=G('project');if(typeof pr!=='function')return 34;const a=pr(x,y),b=pr(x+1,y),c=pr(x,y+1);return Math.max(Math.hypot(b.x-a.x,b.y-a.y),Math.hypot(c.x-a.x,c.y-a.y));}
function draw(){const c=G('ctx'),pr=G('project');if(!c||typeof pr!=='function')return;const now=T();
 for(const C of casts){const im=image(C.s.dir+C.k.fx+'.webp');if(!im)continue;
  for(const w of C.rows){const a=now-w.t0;if(a<0)continue;const f=Math.floor(a*C.k.fps);if(f>=C.k.n)continue;const q=pr(w.x,w.y),W=unit(w.x,w.y)*C.k.size;
   let al=1;const pe=pr(C.e.x,C.e.y),U=unit(C.e.x,C.e.y);if(Math.abs(q.x-pe.x)<U*1.1&&q.y>pe.y-U*2.2&&q.y-W*.9<pe.y)al=.3;/* 시전자 몸과 겹치면 0.3(R1369) */
   const an=(C.k.anchor||488)/512,fl=!!(C.k.flip&&C.left);
   const fn=()=>{const ga=c.globalAlpha;try{c.globalAlpha=al;if(fl&&typeof c.scale==='function'){c.save();try{c.translate(q.x,0);c.scale(-1,1);c.drawImage(im,f*512,0,512,512,-W/2,q.y-W*an,W,W);}finally{c.restore();}}
    else c.drawImage(im,f*512,0,512,512,q.x-W/2,q.y-W*an,W,W);stats.fxDrawn++;lastDraw={sn:C.s.sn,src:C.s.dir+C.k.fx+'.webp',f,x:q.x,y:q.y,w:W,an:C.k.anchor||488,fl,al};}finally{c.globalAlpha=ga;}};
   if(typeof c.scope==='function')c.scope({id:'r1462:'+C.s.sn+':'+C.t0+':'+w.x.toFixed(2),kind:'effect',x:w.x,y:w.y,enemy:true},fn);else fn();}}}
const SENT={type:'r1462-fx',x:0,y:0,age:0,life:Infinity};
function arm(){try{const fx=G('effects');if(Array.isArray(fx)&&!fx.includes(SENT)){SENT.age=0;fx.push(SENT);}}catch(_){}}
function installLoop(){const DE=G('drawEffect');if(typeof DE==='function'&&!DE.__r1462){const base=DE;const w=function(fx,...a){if(fx&&fx.type==='r1462-fx'){try{if(prefs.on)draw();}catch(err){fail(err);}return;}return base.apply(this,[fx,...a]);};w.__r1462=true;try{Function('f','drawEffect=f')(w);}catch(err){fail(err);}}
 const UH=G('updateHUD');if(typeof UH==='function'&&!UH.__r1462){const base=UH;const w=function(...a){const r=base.apply(this,a);try{smHud();}catch(err){fail(err);}try{barHud();}catch(err){fail(err);}return r;};w.__r1462=true;try{Function('f','updateHUD=f')(w);}catch(err){fail(err);}}
 const TK=G('tick');if(typeof TK==='function'&&!TK.__r1462){const base=TK;const w=function(...a){const r=base.apply(this,a);try{step();}catch(err){fail(err);}return r;};w.__r1462=true;try{Function('f','tick=f')(w);}catch(err){fail(err);}}}
registerArt();installLoop();installRestore();
if(typeof G('tick')!=='function'){let n=0;const again=()=>{registerArt();installLoop();installRestore();if(typeof G('tick')!=='function'&&++n<40)setTimeout(again,250);};setTimeout(again,0);}
function set(v){prefs={...prefs,...(v&&typeof v==='object'?v:{on:v!==false})};try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}if(!prefs.on){for(const C of casts)endCast(C.e);casts=[];}return {...prefs};}
// R1463 감정의 탑 등 다른 오버레이가 같은 고유 스킬·그리기 틀을 쓰게: add(entry) — TABLE 항목 모양(sn·zone·nid·name·dir·skill, feet·vis 선택).
//  BY_NID·R1377 그림 표·R1346 등록. BY_ZONE(이야기)에는 안 넣고, samong 이 있으면 BY_SZ(사몽 경로)에 넣어 등장까지 맡고, 없으면 소환은 부르는 쪽이 한다. 이미 있는 nid·모르는 layout·모자란 항목은 false.
function add(x){try{const k=x&&x.skill;if(!x||typeof x.nid!=='string'||!x.nid||typeof x.name!=='string'||typeof x.dir!=='string'||!k||!LAYOUT[k.layout]||typeof k.fx!=='string')return false;
 for(const f of ['n','fps','impact','radius','size','dmgK','cast','release','cd','first','range'])if(!Number.isFinite(k[f]))return false;if(BY_NID.has(x.nid))return false;
 /* samong:'kills'|'exit'|'dais' + zone 이면 R1462 사몽 경로(등장·문 잠금·HUD·쓰러짐 기억)를 탄다 — R1463 탑 스레드 요청. 구역당 하나 */if(x.samong!=null&&(!['kills','exit','dais'].includes(x.samong)||!x.zone||(x.chain===true?!BY_SZ.has(String(x.zone)):BY_SZ.has(String(x.zone)))))return false;/* R1463f: chain:true 면 이미 첫째가 있는 구역 뒤 차례로 */
 const s={vis:400,...x,zone:String(x.zone||''),ext:true,skill:{...k}};TABLE.push(s);BY_NID.set(s.nid,s);if(s.samong){if(x.chain===true){if(!SZ_CHAIN.has(s.zone))SZ_CHAIN.set(s.zone,[]);SZ_CHAIN.get(s.zone).push(s);}else BY_SZ.set(s.zone,s);}registerArt();registerIdentity();return true;}catch(err){fail(err);return false;}}
window.__STORYWORLD_THOUGHTFORM_R1462__=Object.freeze({revision:REV,set,add,table:()=>TABLE.map(s=>({sn:s.sn,zone:s.zone,nid:s.nid,samong:s.samong||null,name:s.name,skill:s.skill.name})),skill:sn=>{const s=TABLE.find(t=>t.sn===sn);return s?{...s.skill}:null;},
 cast:e=>{const s=e&&BY_NID.get(e.nativeId);if(!s)return false;if(!state.get(e))state.set(e,{next:0,speed:null});start(e,s,T(),hero());arm();return true;},
 defeated:()=>({...defeated}),
 inspect:()=>({revision:REV,prefs:{...prefs},...stats,casting:casts.length,spots:casts.flatMap(C=>C.rows.filter(w=>!w.hit).map(w=>[+w.x.toFixed(2),+w.y.toFixed(2)])),lastError,lastDraw})});
})();
