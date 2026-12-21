/* R1398 위험 영역 시트 등록(Dots 납품 원본 14장, assets/r1398/) — telegraph-plus-r1398.js 바로 뒤에서 setTexture 만 부른다.
 *  무엇: 7개 명세(arc·circle·line 의 charge/release, donut charge)를 등록. 이미지는 여기서 받지 않는다 — 본체가 그 도형·단계 표식을 처음 그릴 때
 *        엔진 addImage(경로 → urlFor: mediaPack 또는 문서 기준 상대 경로, 공개 주소에서는 asset-route-r1308 규칙 — assets/r1398/ 은 CDN 목록에 없어 같은 출처) 로 1회 요청.
 *  품질: high = 원본(-STAGE.webp) · mid = 50%(-STAGE-half.webp) · low = 시트 요청·그리기 없음(코드 표식만) · 강화 끔/예고 꺼짐 = 요청 없음.
 *  release 는 prefetch:true — 같은 도형 예고를 그리는 동안 같은 품질 변형의 release 시트를 미리 1회 요청(기다리지 않음, 준비 전 발동 프레임은 코드 표식).
 *  공유: arc 시트는 본체 규칙으로 cone 도 씀(엔진 판정 같은 분기). line 시트는 capsule 에 쓰지 않음. 반각>90° 부채꼴·cross·safe·capsule·donut release = 시트 없음(코드 표식).
 *  판정·타이머·세이브·협동에는 아무것도 쓰지 않는다. Canonical source; copied by scripts/sync-r99.py. 점검: window.__STORYWORLD_TELEGRAPH_ASSETS_R1398__.inspect() */
(()=>{'use strict';
if(window.__STORYWORLD_TELEGRAPH_ASSETS_R1398__)return;
const REV='R1398-telegraph-assets-1',DIR='assets/r1398/';
// [kind, stage, cellW, cellH, cols, frames, fps] — Dots 제작명세(TELEGRAPH_HANDOFF.md) 그대로.
const ROWS=Object.freeze([
 ['arc','charge',512,512,4,8,12],['arc','release',512,512,5,10,20],
 ['circle','charge',512,512,4,8,12],['circle','release',512,512,5,10,20],
 ['line','charge',768,192,4,8,12],['line','release',768,192,4,8,24],
 ['donut','charge',512,512,4,8,12]].map(Object.freeze));
const specOf=([kind,stage,w,h,cols,frames,fps])=>{const base=DIR+'tele-'+kind+'-'+stage,charge=stage==='charge';
 return {path:base+'.webp',cell:[w,h],cols,frames,fps,stage,loop:charge,sync:'clock',alpha:charge?.12:.22,half:{path:base+'-half.webp',cell:[w/2,h/2]},prefetch:!charge};};
const registered=[],rejected=[];let error=null;
try{const T=window.__STORYWORLD_TELEGRAPH_PLUS_R1398__;
 if(!T||typeof T.setTexture!=='function')error='R1398 본체(telegraph-plus-r1398.js) 없음 — 등록 안 함(코드 표식 그대로)';
 else for(const r of ROWS){const s=specOf(r);if(T.setTexture(r[0],s)===true)registered.push(r[0]+':'+r[1]);else rejected.push(r[0]+':'+r[1]);}
}catch(e){error=String(e&&e.message||e).slice(0,200);}
const paths=()=>ROWS.flatMap(r=>{const s=specOf(r);return [s.path,s.half.path];});
window.__STORYWORLD_TELEGRAPH_ASSETS_R1398__=Object.freeze({revision:REV,dir:DIR,rows:ROWS,specOf,paths,
 inspect:()=>({revision:REV,registered:[...registered],rejected:[...rejected],error,eagerLoads:0,finalArtReviewed:false,browserVerified:false})});
})();
