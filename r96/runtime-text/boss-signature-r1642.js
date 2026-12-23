// R1642 스토리 보스 고유 스킬 채우기 — 사용자 2026-12-23 "모든 스토리모드 서사에맞게 보스가 공격하고 프레임애니메이션스킬 사용하도록"
//  실제 게임에서 52개 지역의 보스를 하나씩 세어 보니 셋은 고유 스킬이 없고 공용 스킬만 썼다(R1465 전수는 데이터 표만 봐서 놓침).
//   · 휴식 수확관(kair04)  정본 "시간은 검은 모래가 되어 관문 쪽으로 빨려 들어가고 있었다" → 관문에서 뻗어 오는 모래 줄기
//   · 망각 묘지기(kair09)  정본 "봉인에서 풀려난 기억들이 수천 개의 날카로운 시계 파편으로 변해 내 쪽으로 날아들고" → 둘레에 쏟아지는 시계 파편
//   · 파란불(murder03)     정본 "집행체는 세 단계에 걸쳐 사건의 인과를 단단히 고정하고 있었다" → 여섯, 셋, 하나로 조여드는 세 단계 고리
//  시전 규칙(재사용 시간·피해·예고)은 R1346 그대로다. 같은 지역의 다른 보스와 모양이 겹치지 않는다.
//  temp:true 인 줄은 저장소에 있는 비슷한 시트를 빌린 임시 그림이다(전용 시트가 오면 sheet 만 바꾼다).
//  끄기: localStorage['storyworld.r1642.signature']='{"on":false}'. 점검: window.__STORYWORLD_BOSS_SIGNATURE_R1642__.inspect()
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_SIGNATURE_R1642__)return;
const REV='R1642-boss-signature-1',KEY='storyworld.r1642.signature',B='boss-';
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')on=s.on;}catch(_){}
const ROWS=Object.freeze({
 'mb-kair04-v31231':{burst:'void',r411:[B+'gravity-well',B+'ground-fissure'],disaster:'tornado',sig:{shape:'line',sheet:'r1358-kair-elite-50',why:'검은 모래 수확',temp:true}},
 'mb-kair09-v31231':{burst:'curse',r411:[B+'gravity-well',B+'bone-spikes'],disaster:'wisp',sig:{shape:'rain',sheet:'r1358-kair-elite-54',why:'기억의 시계 파편',temp:true}},
 'blue-executor':{burst:'shock',r411:[B+'lightning-strike',B+'gravity-well'],disaster:'flood',sig:{shape:'ring',sheet:'r1358-mb-murder01',why:'세 단계 인과 고정',temp:true}}});
let registered=0,lastError=null;
if(on)try{const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__;if(A?.register)for(const [id,v] of Object.entries(ROWS))if(A.sheetOf(v.sig.sheet)&&A.register(id,v))registered++;}catch(e){lastError=String(e?.stack||e).slice(0,240);}
window.__STORYWORLD_BOSS_SIGNATURE_R1642__=Object.freeze({revision:REV,ROWS,set:v=>{on=typeof v==='boolean'?v:v?.on!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return {on};},inspect:()=>({revision:REV,on,registered,lastError})});
})();
