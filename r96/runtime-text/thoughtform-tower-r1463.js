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
  skill:{name:'부서지는 구조',layout:'one',fx:'skill_fx8',n:8,fps:10,impact:4,radius:1.9,size:5.4,anchor:330,dmgK:1.3,cast:1.0,release:.5,cd:9.5,first:4,range:8}}
];
const A=window.__STORYWORLD_THOUGHTFORM_R1462__,added=[],failed=[];
if(A&&typeof A.add==='function')for(const t of TOWER){let r=false;try{r=A.add(t)===true;}catch(_){}(r?added:failed).push(t.sn);}
window.__STORYWORLD_THOUGHTFORM_TOWER_R1463__=Object.freeze({revision:REV,ready:!!A&&failed.length===0&&added.length===TOWER.length,added:added.slice(),failed:failed.slice(),table:()=>TOWER.map(t=>({sn:t.sn,zone:t.zone,name:t.name,skill:t.skill.name}))});
})();
