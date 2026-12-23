// R1642 스토리 보스 고유 스킬 채우기 — 사용자 2026-12-23 "모든 스토리모드 서사에맞게 보스가 공격하고 프레임애니메이션스킬 사용하도록"
//  실제 게임에서 52개 지역의 보스를 하나씩 세어 보니 셋은 고유 스킬이 없고 공용 스킬만 썼다(R1465 전수는 데이터 표만 봐서 놓침).
//   · 휴식 수확관(kair04)  정본 "시간은 검은 모래가 되어 관문 쪽으로 빨려 들어가고 있었다" → 관문에서 뻗어 오는 모래 줄기
//   · 망각 묘지기(kair09)  정본 "봉인에서 풀려난 기억들이 수천 개의 날카로운 시계 파편으로 변해 내 쪽으로 날아들고" → 둘레에 쏟아지는 시계 파편
//   · 파란불(murder03)     정본 "집행체는 세 단계에 걸쳐 사건의 인과를 단단히 고정하고 있었다" → 여섯, 셋, 하나로 조여드는 세 단계 고리
//  시전 규칙(재사용 시간·피해·예고)은 R1346 그대로다. 같은 지역의 다른 보스와 모양이 겹치지 않는다.
//  R1642b: 보스 고유 스킬의 그림을 보스마다 새로 그린 24칸 시트로 바꾼다(ART 표). 솟고, 닿고, 부서지는 모양이 칸마다 실제로 달라진다.
//   바꾸는 것은 그림뿐이다(자리 수는 keep 이 있는 셋만). 모양·재사용 시간·피해·예고 길이·터짐·장판·재해는 그 보스의 예전 줄을 그대로 이어받는다.
//   새 그림을 못 받았으면 예전 그림(alt)으로 그린다. 근거 장면은 qa/r1640/README.md 에 있다.
//  끄기: localStorage['storyworld.r1642.signature']='{"on":false}'. 점검: window.__STORYWORLD_BOSS_SIGNATURE_R1642__.inspect()
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_SIGNATURE_R1642__)return;
const REV='R1642-boss-signature-2',KEY='storyworld.r1642.signature',B='boss-';
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')on=s.on;}catch(_){}
const ROWS=Object.freeze({
 'mb-kair04-v31231':{burst:'void',r411:[B+'gravity-well',B+'ground-fissure'],disaster:'tornado',sig:{shape:'line',sheet:'r1358-kair-elite-50',why:'검은 모래 수확'}},
 'mb-kair09-v31231':{burst:'curse',r411:[B+'gravity-well',B+'bone-spikes'],disaster:'wisp',sig:{shape:'rain',sheet:'r1358-kair-elite-54',why:'기억의 시계 파편'}},
 'blue-executor':{burst:'shock',r411:[B+'lightning-strike',B+'gravity-well'],disaster:'flood',sig:{shape:'ring',sheet:'r1358-mb-murder01',why:'세 단계 인과 고정'}}});
// 보스 이름표 → 새 그림. scale 은 부딪히는 순간의 그림 폭을 판정 원에 맞춘 값.
//  tall 은 닿는 순간 바닥 위로 솟은 키(화면 한 칸 단위). 한 줄로 서는 스킬이 화면 세로로 놓일 때 그림이 포개져 탑처럼 보이지 않게 R1346 이 이 키로 간격을 잡는다
//  keep:.5 는 세 겹 고리로 27곳 안팎에 솟는 일곱만: 하나씩 걸러 그림이 뭉치지 않고 사이에 설 틈이 보인다(한 번 피해·상한·재사용은 그대로)
const ART=Object.freeze({
 'dist00-boss':{art:'black-root',scale:1.45,tall:1.7},'mb-dist02':{art:'bog-burst',scale:1.35,tall:1.7,keep:.5},'mb-dist03':{art:'blood-footprint',scale:2,tall:2.3},'mb-dist04':{art:'second-death-sword',scale:1.85,tall:2.3},'mb-dist05':{art:'last-word-quill',scale:1.9,tall:2.6},
 'dist06-boss':{art:'fire-rift',scale:1.4,tall:1.5},'mb-dist06':{art:'black-pillar',scale:1.85,tall:2.3},'mb-ep1a08':{art:'fluorescent-tube',scale:1.6,tall:1.7},'mb-ep1a08s':{art:'surgeon-scalpel',scale:1.5,tall:1.4},'mb-ep1a09':{art:'memory-syringe',scale:2,tall:2.8},
 'mb-ep1a10':{art:'fallen-crown',scale:1.8,tall:2.6,keep:.5},'mb-ep1a11':{art:'smiling-mask',scale:1.4,tall:2.0},'mb-ep1b02':{art:'snail-shell',scale:1.35,tall:1.6},'mb-ep1b03':{art:'mirror-shards',scale:1.35,tall:1.6},'mb-ep1b04':{art:'kitchen-pot',scale:1.6,tall:2.2},
 'mb-ep1b05':{art:'red-heel',scale:1.4,tall:1.6},'mb-ep1b06':{art:'sealed-ledger',scale:1.55,tall:1.4},'mb-ep1b07':{art:'beast-skull',scale:1.7,tall:2.0},'mb-ep1b08':{art:'chapel-spears',scale:1.45,tall:1.8},'b08-boss':{art:'wax-seal',scale:1.9,tall:2.3,keep:.5},
 'mb-ep1b09':{art:'spine-copy',scale:1.6,tall:2.2},'b06b-boss':{art:'coin-coil',scale:1.9,tall:2.5},'mb-ep1b06b':{art:'frost-thorns',scale:1.35,tall:1.4},
 'u201-mid':{art:'scan-drone',scale:1.5,tall:1.9},'u202-mid':{art:'riot-press',scale:2,tall:2.2},'u203-mid':{art:'memory-void',scale:1.8,tall:2.0},'u203-boss':{art:'white-gate',scale:1.35,tall:1.8},'u204-mid':{art:'struck-dogtag',scale:1.7,tall:2.2},
 'u205-mid':{art:'deleted-list',scale:1.6,tall:2.0},'u206-mid':{art:'core-cables',scale:1.3,tall:1.6,keep:.5},'l305-boss':{art:'spiked-club',scale:1.35,tall:1.7},'l301-boss':{art:'six-blades',scale:1.8,tall:2.4},'l303-boss':{art:'sleepless-eye',scale:1.7,tall:2.1},
 'mb-kair04-v31231':{art:'sand-scythe',scale:1.65,tall:1.8},'mb-kair09-v31231':{art:'clock-shatter',scale:1.6,tall:2.1},'blue-executor':{art:'blue-signal',scale:1.65,tall:2.4},
 'kair-great-01':{art:'bone-ribs',scale:1.38,tall:1.7},'kair-great-02':{art:'split-wall',scale:1.3,tall:1.5},'kair-great-03':{art:'open-hour',scale:1.3,tall:1.5},'kair-great-04':{art:'time-furnace',scale:1.5,tall:2.0},'kair-great-05':{art:'mercy-palm',scale:2,tall:2.8},'kair-great-06':{art:'lifted-column',scale:1.7,tall:2.2},
 'k103-boss':{art:'siren-wave',scale:1.3,tall:1.2},'h103-boss':{art:'ego-claw',scale:1.75,tall:1.75},'c102-boss':{art:'command-stake',scale:1.85,tall:2.5},'c103-boss':{art:'gold-gate',scale:1.4,tall:2.0},'c104-boss':{art:'black-sun',scale:1.4,tall:1.8,keep:.5},
 'mb-hando01':{art:'false-compass',scale:1.7,tall:1.8},'mb-hando02':{art:'silver-nail',scale:1.3,tall:1.8},'mb-hando03':{art:'mimic-blade',scale:1.55,tall:1.8},'mb-murder01':{art:'wrong-way-car',scale:1.3,tall:1.2},'mb-murder02':{art:'vacant-room-key',scale:1.95,tall:2.8},'mb-murder03':{art:'falling-window',scale:1.65,tall:2.0},
 'murder04-mid':{art:'causal-rings',scale:1.45,tall:1.4},'c101-mid':{art:'chip-plinth',scale:1.5,tall:1.4},'c103-mid':{art:'three-faces',scale:1.85,tall:2.2},'c104-mid':{art:'polar-wreck',scale:1.3,tall:1.9},'c105-mid':{art:'bio-tank',scale:1.3,tall:1.6},'c106-mid':{art:'machine-gavel',scale:1.5,tall:2.2},
 'kair-elite-49':{art:'time-gear',scale:1.3,tall:1.2},'kair-elite-50':{art:'reverse-hourglass',scale:2,tall:2.7},'kair-elite-51':{art:'noon-bell',scale:1.65,tall:1.9,keep:.5},'kair-elite-52':{art:'frozen-second',scale:2,tall:2.9},'kair-elite-53':{art:'mainspring',scale:1.65,tall:1.9},'kair-elite-54':{art:'cracked-dial',scale:1.5,tall:1.4},
 'kair-elite-55':{art:'black-sundial',scale:1.45,tall:1.2},'kair-elite-56':{art:'red-hour-hand',scale:1.55,tall:1.9},'kair-elite-57':{art:'iron-numerals',scale:1.35,tall:1.3},'kair-elite-58':{art:'falling-clocktower',scale:2,tall:2.6,keep:.5},'kair-elite-59':{art:'blood-pendulum',scale:1.95,tall:2.2},'kair-elite-60':{art:'fog-hands',scale:1.45,tall:1.9}});
let registered=0,drawn=0,lastError=null;
if(on)try{const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__;if(A?.register)for(const [id,v] of Object.entries(ROWS))if(A.sheetOf(v.sig.sheet)&&A.register(id,v))registered++;}catch(e){lastError=String(e?.stack||e).slice(0,240);}
if(on)try{const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__;const now=A?.addSheet?Object.fromEntries(A.table().map(r=>[r.id,r])):{};
 for(const [id,v] of Object.entries(ART)){const cur=now[id],old=cur?.sig&&A.sheetOf(cur.sig.sheet);if(!old)continue;const key='r1642-'+v.art,{temp,req,...sig}=cur.sig;
  if(!A.sheetOf(key))A.addSheet(key,{path:'assets/r1642/'+v.art+'.webp',cell:256,n:24,cols:6,fps:16,py:200,scale:v.scale,tall:v.tall,tail:12,alt:cur.sig.sheet,...(v.keep||old.keep?{keep:v.keep||old.keep}:{}),...(old.clear?{clear:old.clear}:{})});
  if(A.sheetOf(key)&&A.register(id,{burst:cur.burst,r411:cur.r411,disaster:cur.disaster,sig:{...sig,sheet:key}}))drawn++;}}catch(e){lastError=String(e?.stack||e).slice(0,240);}
window.__STORYWORLD_BOSS_SIGNATURE_R1642__=Object.freeze({revision:REV,ROWS,ART,set:v=>{on=typeof v==='boolean'?v:v?.on!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return {on};},inspect:()=>({revision:REV,on,registered,drawn,lastError})});
})();
