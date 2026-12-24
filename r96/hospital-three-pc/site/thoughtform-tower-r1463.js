// R1463 감정의 탑 악성 사념체(사용자 2026-12-10 "모든 서사 등장인물마다 '이름' 악성 사념체 … 스토리에 맞게", "다리없고 유령망령느낌",
//  "서사에맞는 프레임애니메이션 고유스킬공격1개씩"). 그림은 사용자가 Gemini 로 직접 뽑은 원화(scripts/r1463-ts-apply.py 로 512칸·발 줄 488 맞춤).
//  R1462 add() 를 써서 사몽 경로(samong:'kills' = 그 구역 처치 목표 절반에 깨어 있는 중간보스, 쓰러뜨려야 문)에 넣는다.
//  TS-01 류찬(S04-2 로비와 번호 없는 우편함, 판돈 룰렛) · TS-02 지연(S04-3 4층 지연의 식당, 식사 규칙 사기 의자 식탁).
//  TS-03 경비원~TS-14 하늘은 Dots SW-2D-R1463 결과가 오면 TOWER 에 한 줄씩 더한다. 강재헌은 서사상 사념체 없음(13층 못 이김·16층 안 쓰러짐).
(function(){'use strict';
const REV='r1463-tower-1';
const TOWER=[
 {sn:'TS-01',zone:'sz115-S04-2',samong:'kills',nid:'r1463-ts01',name:'류찬 악성 사념체',dir:'assets/r1463/ts01/',vis:400,
  feet:{idle_side:[488,488,488,488],walk_side:[488,488,488,488,488,488],walk_up:[489,488,488,489],walk_down:[488,488,488,488],atk_side:[488,488,488,488,488,488],atk_up:[488,488,488,488,488,488],atk_down:[489,488,488,488,488,488],hit_side:[489,489,489],death_side:[488,488,489,490,490,492],skill_cast_side:[489,489,489,488,489,489,489,489]},
  skill:{name:'목숨 값 판돈',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:5,radius:1.8,size:4.8,anchor:400,dmgK:1.35,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 {sn:'TS-02',zone:'sz115-S04-3',samong:'kills',nid:'r1463-ts02',name:'지연 악성 사념체',dir:'assets/r1463/ts02/',vis:400,
  feet:{idle_side:[489,489,489,489],walk_side:[488,488,488,489,488,487],walk_up:[489,489,488,489],walk_down:[488,488,488,488],atk_side:[488,488,488,489,488,488],atk_up:[489,488,489,488,489,489],atk_down:[489,489,489,489,489,489],hit_side:[489,489,489],death_side:[489,488,488,489,488,491],skill_cast_side:[488,488,488,488,489,489,489,489]},
  skill:{name:'식사 규칙',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:2.0,size:4.9,anchor:420,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
 // TS-03 경비원(S04-4 2층 경비실): Dots SW-2D-R1463 8시트 + 사용자 Gemini 걷기 3장(scripts/r1463-ts03-merge.py — 몸 키 398 맞춤·walkbob, Dots fx 알파 최대 76 → ×2.4, 내리꽂는 3·4칸 ×3.2).
 //  고유 스킬 '부서지는 구조' — 철문이 열리며 지렛대가 밀리고 몸 없는 판석이 솟았다가 한 줄로 내리꽂힘.
 {sn:'TS-03',zone:'sz115-S04-4',samong:'kills',nid:'r1463-ts03',name:'경비원 악성 사념체',dir:'assets/r1463/ts03/',vis:400,
  feet:{idle_side:[486,486,488,489],walk_side:[488,488,488,488,488,488],walk_up:[488,488,488,488],walk_down:[488,488,488,488],atk_side:[488,488,488,488,488,488],atk_up:[489,489,488,489,488,489],atk_down:[488,489,489,489,489,489],hit_side:[487,487,485],death_side:[489,488,489,489,488,489],skill_cast_side:[489,488,489,488,489,489,489,489]},
  skill:{name:'부서지는 구조',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.9,size:5.4,anchor:330,dmgK:1.3,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 // TS-04~06: Dots SW-2D-R1463 11시트 전부(12-11 13~15Z). scripts/r1463-ts03-merge.py --imp — fx 알파 최대 76 → ×2.4(터지는 칸 ×3.2)·먹 그림자 테·clean8.
 // TS-04 수아(S04-5 3층 서고, 미로라 끝의 문 10칸 안에서 등장): 눈 없는 얼굴·꿰맨 입·기억빛 유리병. '기억을 병에 담다' — 병이 앞으로 날아가 부서지고 잿빛으로 사라짐.
 {sn:'TS-04',zone:'sz115-S04-5',samong:'exit',nid:'r1463-ts04',name:'수아 악성 사념체',dir:'assets/r1463/ts04/',vis:400,
  feet:{idle_side:[489,488,488,488],walk_side:[487,487,488,486,488,488],walk_up:[488,488,485,484],walk_down:[489,489,488,489],atk_side:[488,487,488,488,489,489],atk_up:[489,488,489,489,489,487],atk_down:[488,488,489,488,485,488],hit_side:[489,487,488],death_side:[488,487,489,486,487,489],skill_cast_side:[487,485,486,487,489,489,488,489]},
  skill:{name:'기억을 병에 담다',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.7,size:5.2,anchor:330,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
 // TS-05 아린(S04-6 5층 그림 복도): 금박 액자 눈구멍·붓 손. '박제된 자화상' — 빈 액자가 떨어지며 검보라 물감이 일렁임.
 {sn:'TS-05',zone:'sz115-S04-6',samong:'kills',nid:'r1463-ts05',name:'아린 악성 사념체',dir:'assets/r1463/ts05/',vis:400,
  feet:{idle_side:[484,484,486,484],walk_side:[484,484,485,485,484,486],walk_up:[488,488,488,488],walk_down:[484,489,484,488],atk_side:[487,488,488,488,487,488],atk_up:[485,485,486,487,488,489],atk_down:[489,488,488,488,488,487],hit_side:[484,484,484],death_side:[488,488,489,488,488,486],skill_cast_side:[486,487,488,487,487,488,488,487]},
  skill:{name:'박제된 자화상',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.6,size:4.6,anchor:400,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
 // TS-06 성호(S04-7 6층 무너지는 복도): 찢어진 운동복·짧은 어깨 돌진. '멈추지 못하는 복도' — 판석 연쇄 붕괴.
 {sn:'TS-06',zone:'sz115-S04-7',samong:'kills',nid:'r1463-ts06',name:'성호 악성 사념체',dir:'assets/r1463/ts06/',vis:400,
  feet:{idle_side:[488,488,489,489],walk_side:[488,488,488,488,488,488],walk_up:[489,489,488,489],walk_down:[488,489,489,488],atk_side:[489,488,488,489,489,488],atk_up:[489,488,488,489,489,489],atk_down:[489,489,489,488,488,489],hit_side:[487,489,488],death_side:[488,488,488,488,489,489],skill_cast_side:[488,489,489,489,487,488,487,488]},
  skill:{name:'멈추지 못하는 복도',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.9,size:5.6,anchor:350,dmgK:1.3,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 // TS-07 지수(S04-8 7층 지수의 집들, 미로): 판잣집 껍데기 몸·목공 망치. '허물고 또 짓는 집' — 영웅 자리에 판자 집이 지어졌다 무너짐.
 {sn:'TS-07',zone:'sz115-S04-8',samong:'exit',nid:'r1463-ts07',name:'지수 악성 사념체',dir:'assets/r1463/ts07/',vis:400,
  feet:{idle_side:[489,485,488,488],walk_side:[489,487,489,489,488,489],walk_up:[489,489,488,489],walk_down:[489,488,489,488],atk_side:[488,488,488,489,489,488],atk_up:[489,489,488,488,489,489],atk_down:[488,489,489,489,489,488],hit_side:[488,488,489],death_side:[489,489,484,489,487,484],skill_cast_side:[488,488,488,489,489,488,488,488]},
  skill:{name:'허물고 또 짓는 집',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.5,size:5.6,anchor:488,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
 // TS-08 7층 안쪽 환상의 방: 누빈 방 껍질·크림 카디건·호박빛 등. '완벽한 환상의 방' — 부드러운 방이 부풀어 영웅을 안쪽으로 당김(지수 다음 차례).
 {sn:'TS-08',zone:'sz115-S04-8',samong:'exit',chain:true,nid:'r1463-ts08',name:'지수의 어머니 악성 사념체',dir:'assets/r1463/ts08/',vis:400,
  feet:{idle_side:[489,489,489,489],walk_side:[488,488,489,489,489,489],walk_up:[489,489,489,489],walk_down:[487,488,485,489],atk_side:[488,489,489,489,489,489],atk_up:[489,489,489,488,489,489],atk_down:[489,489,489,489,489,489],hit_side:[489,489,489],death_side:[489,489,489,489,489,489],skill_cast_side:[488,488,488,489,489,488,489,489]},
  skill:{name:'완벽한 환상의 방',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.4,size:5.6,anchor:488,pull:1.0,dmgK:1.2,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 // TS-09 8층 기록실: 검은 옷·둥근 잉크 안경·떠 있는 장부·펜. '심판의 문서' — 검은 잉크비가 쏟아지다 맑은 물로 바뀜.
 {sn:'TS-09',zone:'sz115-S04-9',samong:'kills',nid:'r1463-ts09',name:'태경 악성 사념체',dir:'assets/r1463/ts09/',vis:400,
  feet:{idle_side:[489,489,489,489],walk_side:[488,488,489,489,489,488],walk_up:[488,488,489,488],walk_down:[488,488,489,484],atk_side:[486,488,489,489,488,488],atk_up:[489,488,488,488,489,489],atk_down:[489,489,488,489,488,489],hit_side:[488,488,489],death_side:[488,488,489,488,489,488],skill_cast_side:[489,489,488,488,488,488,488,488]},
  skill:{name:'심판의 문서',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:2,radius:1.4,size:5.2,anchor:488,dmgK:1.3,cast:1.0,release:.5,cd:9,first:4,range:8}},
 // TS-10 9층 계산실: 열린 금속 머리 뚜껑·톱니·주판알·계산자. '오차 없는 연산' — 갈 길에 점을 찍고 차례로 터짐(태경 다음 차례).
 {sn:'TS-10',zone:'sz115-S04-9',samong:'kills',chain:true,nid:'r1463-ts10',name:'민재 악성 사념체',dir:'assets/r1463/ts10/',vis:400,
  feet:{idle_side:[488,488,488,486],walk_side:[488,489,486,487,488,489],walk_up:[488,488,489,488],walk_down:[489,489,489,489],atk_side:[487,487,488,487,488,487],atk_up:[489,488,488,489,488,489],atk_down:[489,489,489,489,489,489],hit_side:[488,488,489],death_side:[488,489,488,489,489,489],skill_cast_side:[488,488,489,488,489,489,488,488]},
  skill:{name:'오차 없는 연산',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:5,radius:1.6,size:7.0,anchor:390,flip:1,dmgK:1.3,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 // TS-11 10층 반론실: 숯빛 정장·녹슨 톱니 고리·설계도. '면도날 반론' — 은빛 면도날 부채꼴 세 번.
 {sn:'TS-11',zone:'sz115-S04-10',samong:'kills',nid:'r1463-ts11',name:'세라 악성 사념체',dir:'assets/r1463/ts11/',vis:400,
  feet:{idle_side:[489,488,489,488],walk_side:[489,488,488,489,488,489],walk_up:[489,489,489,489],walk_down:[489,489,489,489],atk_side:[488,488,489,489,489,489],atk_up:[488,488,488,488,488,488],atk_down:[488,488,488,488,488,488],hit_side:[489,488,489],death_side:[489,489,489,487,489,489],skill_cast_side:[488,488,489,489,489,487,489,489]},
  skill:{name:'면도날 반론',layout:'fan3',fx:'skill_fx8',n:8,fps:10,impact:5,radius:1.35,size:7.2,anchor:400,flip:1,dmgK:1.25,cast:1.0,release:.5,cd:9,first:4,range:8}},
 // TS-12 11층 장례식장: 귀 막은 손·검은 상복·흰 국화·종이 등 셋. '오지 않은 장송곡' — 국화·향 곡소리 파동 세 번(세라 다음 차례).
 {sn:'TS-12',zone:'sz115-S04-10',samong:'kills',chain:true,nid:'r1463-ts12',name:'은서 악성 사념체',dir:'assets/r1463/ts12/',vis:400,
  feet:{idle_side:[488,488,488,488],walk_side:[489,486,489,488,487,488],walk_up:[489,489,489,489],walk_down:[489,488,489,489],atk_side:[488,487,486,488,487,488],atk_up:[489,489,489,489,489,489],atk_down:[489,489,488,488,489,489],hit_side:[486,485,487],death_side:[489,488,489,488,488,486],skill_cast_side:[488,488,489,487,488,487,488,486]},
  skill:{name:'오지 않은 장송곡',layout:'stamp3',fx:'skill_fx8',n:8,fps:10,impact:3,radius:1.3,size:5.6,anchor:400,dmgK:1.25,cast:1.0,release:.5,cd:9,first:4,range:8}},
 // TS-13 12층 객석: 가면·지휘봉. '강제 동기화' — 둘레 가면이 한 박자로 손뼉 치며 조여 듦(은서 다음 차례).
 {sn:'TS-13',zone:'sz115-S04-10',samong:'kills',chain:true,nid:'r1463-ts13',name:'도윤 악성 사념체',dir:'assets/r1463/ts13/',vis:400,
  feet:{idle_side:[487,488,488,489],walk_side:[488,488,488,486,488,487],walk_up:[488,489,488,489],walk_down:[488,489,489,489],atk_side:[488,489,488,488,488,489],atk_up:[489,489,489,488,488,488],atk_down:[488,488,489,488,489,489],hit_side:[489,488,488],death_side:[488,488,488,489,487,487],skill_cast_side:[484,488,485,489,488,487,485,487]},
  skill:{name:'강제 동기화',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:2.0,size:5.6,anchor:256,dmgK:1.3,cast:1.0,release:.5,cd:9.5,first:4,range:8}},
 // TS-14 15층 감정을 태우는 불: 노란 후드·시계 목걸이. '처음으로 되돌리기' — 바닥 시계가 거꾸로 돌며 불씨가 되감김.
 {sn:'TS-14',zone:'sz115-S04-13',samong:'kills',nid:'r1463-ts14',name:'하늘 악성 사념체',dir:'assets/r1463/ts14/',vis:400,
  feet:{idle_side:[486,485,486,486],walk_side:[489,488,488,487,488,488],walk_up:[487,488,489,489],walk_down:[489,489,488,488],atk_side:[488,488,486,488,484,488],atk_up:[488,489,489,489,488,489],atk_down:[488,488,488,488,488,488],hit_side:[488,487,489],death_side:[488,487,489,488,489,489],skill_cast_side:[488,489,489,489,488,488,488,488]},
  skill:{name:'처음으로 되돌리기',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.8,size:4.8,anchor:256,dmgK:1.0,cast:1.0,release:.5,cd:9,first:4,range:8}}
];
const A=window.__STORYWORLD_THOUGHTFORM_R1462__,added=[],failed=[];
if(A&&typeof A.add==='function')for(const t of TOWER){let r=false;try{r=A.add(t)===true;}catch(_){}(r?added:failed).push(t.sn);}
window.__STORYWORLD_THOUGHTFORM_TOWER_R1463__=Object.freeze({revision:REV,ready:!!A&&failed.length===0&&added.length===TOWER.length,added:added.slice(),failed:failed.slice(),table:()=>TOWER.map(t=>({sn:t.sn,zone:t.zone,name:t.name,skill:t.skill.name}))});
})();
