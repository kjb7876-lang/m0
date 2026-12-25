// R1647 보스 고유 스킬 그림 다듬기 — 사용자 2026-12-24 "영웅이랑 보스몹은 맥스 … 고품질", 2026-12-23 "자산들마다 각 객체는 깔끔해야함 품질높고 군더더기없고"
//  보스 고유 스킬 시트를 다시 재 보니 많은 그림이 터지는 순간 거의 비어 있거나, 닿은 뒤 굳은 채 흐려지기만 했다. 게임에서는 닿은 뒤 여섯 칸이 가장 잘 보인다.
//  보스마다 정본 장면을 입체로 만들어 24칸을 새로 그렸다. 솟고, 닿고, 부서지고, 무너지는 모양이 칸마다 실제로 달라진다.
//   바꾸는 것은 그림뿐이다. 모양·스킬 이름·재사용 시간·피해·예고 길이는 그 보스의 지금 줄을 그대로 이어받는다.
//   새 그림을 못 받았으면 지금 그림(alt)으로 그린다. 근거 장면은 qa/r1647/README.md 에 있다.
//   강재헌은 예전 물결 고리가 새로 그린 것보다 잘 읽혀 그대로 두었다.
//  R1648: 나머지 이야기 보스 47종도 같은 규칙으로 새로 그렸다(닿은 뒤 굳어 있거나 칸 끝에서 잘리던 것). 1차 심사 권고도 넣었다:
//   한쪽을 보는 그림(face 1 = 오른쪽, -1 = 왼쪽)은 보스에게서 바깥으로 뻗게 좌우를 뒤집고, 첫 번째 나팔은 보스에게 붙은 안쪽 고리만 inner 배로 작게 그린다(판정은 그대로).
//   피와 벤 자리는 15세 눈높이에 맞춰 먹에 가까운 검붉은 색으로만 그린다(메스·피 발자국).
//  R1650: 빼 두었던 맘몬 지역 셋도 새로 그리고(사용자 2026-12-24 "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘 사몽역행처럼 서사와분위기맞게"),
//   배경에 묻히던 여섯(장화·모래낫·부서진 시계·뼈 갈비·얼음 난파·쇠숫자)은 가장자리 빛과 속 명암을 더했다(2차 심사 권고).
//  R1654: 고유 스킬이 아예 없던 중간보스 둘에게 줄을 새로 준다(사용자 2026-12-10 "모든 보스들은 각자 고유의 프레임애니메이션 스킬이 1개이상은 있어야함").
//   피해·재사용·예고는 적지 않아 다른 중간보스와 같은 기본값이고, 재해 종류는 지금 쓰는 것 그대로다.
//  끄기: localStorage['storyworld.r1647.signature']='{"on":false}'. 점검: window.__STORYWORLD_BOSS_SIGNATURE_R1647__.inspect()
// Canonical source; copied to runtime-text by scripts/sync-r99.py.
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_BOSS_SIGNATURE_R1647__)return;
const REV='R1647-boss-signature-4',KEY='storyworld.r1647.signature',D='sm1464:';
let on=true;try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')on=s.on;}catch(_){}
// 보스 → 새 그림. scale 은 닿은 뒤의 그림 폭을 판정 원(지름 1.9칸)에 맞춘 값, tall 은 닿는 순간 바닥 위로 솟은 키(화면 한 칸 단위, R1642 와 같은 뜻)
//  face·inner 는 위 설명과 같다. keep:.5 는 세 겹 고리로 마흔 곳 가까이 솟는 첫 번째 나팔만: 하나씩 걸러 그림이 뭉치지 않고 사이에 설 틈이 보인다(한 번 피해·상한·재사용은 그대로). 이야기 보스는 R1642 의 자리 수를 이어받는다
const ART=Object.freeze({
 [D+'코어 아래의 검은 뿌리']:{art:'core-root',scale:1.35,tall:1.7},[D+'봉합부인']:{art:'stitched-bouquet',scale:1.35,tall:1.7},[D+'순찰자']:{art:'watchman-step',scale:1.55,tall:1.9},
 [D+'검은 고리']:{art:'rewind-gear',scale:1.35,tall:1.9},[D+'교주의 인장']:{art:'rose-seal',scale:1.5,tall:2.0},
 [D+'상대 초인']:{art:'phase-blade',scale:2.1,tall:2},[D+'검은 명령선']:{art:'command-wire',scale:1.3,tall:1.7,face:1},[D+'페르소나']:{art:'mirror-twins',scale:1.45,tall:1.8},
 [D+'총지배인']:{art:'choice-shutter',scale:1.45,tall:1.8},[D+'백색 손님']:{art:'frozen-clap',scale:1.6,tall:2.1},[D+'재판관']:{art:'ruler-gavel',scale:1.35,tall:1.6,face:1},
 [D+'종이 왕']:{art:'paper-castle',scale:1.6,tall:1.7},[D+'첫 번째 나팔']:{art:'first-horn',scale:1.3,tall:1.6,keep:.5,face:1,inner:.8},[D+'백색 사수']:{art:'white-shell',scale:1.35,tall:1.9,face:-1},
 [D+'스토리텔러']:{art:'ink-hook',scale:1.5,tall:1.7},[D+'일곱 번째 나팔']:{art:'name-sleeve',scale:1.8,tall:1.95,face:-1},[D+'미카엘라']:{art:'closing-rampart',scale:1.7,tall:1.9},
 // 이야기 보스
 'l303-boss':{art:'sleepless-eye',scale:2.15,tall:2.15},'u203-boss':{art:'white-gate',scale:1.6,tall:1.7},'kair-elite-55':{art:'black-sundial',scale:1.6,tall:1.65},
 // 이야기 보스 2차(R1648)
 // 1부
 'dist00-boss':{art:'black-root',scale:1.85,tall:1.9},'mb-dist02':{art:'bog-burst',scale:1.55,tall:1.5},'mb-dist03':{art:'blood-footprint',scale:1.4,tall:1.65,face:1},'mb-dist06':{art:'black-pillar',scale:2.2,tall:2.3},'mb-ep1a08s':{art:'surgeon-scalpel',scale:1.6,tall:1.8},'mb-ep1a09':{art:'memory-syringe',scale:2.5,tall:2.8},
 'mb-ep1a10':{art:'fallen-crown',scale:2,tall:2.5},'mb-ep1a11':{art:'smiling-mask',scale:1.75,tall:2.1},
 // 2부
 'mb-ep1b02':{art:'snail-shell',scale:1.75,tall:1.2},'mb-ep1b03':{art:'mirror-shards',scale:1.7,tall:1.85},'mb-ep1b04':{art:'kitchen-pot',scale:2.15,tall:2.2},'mb-ep1b08':{art:'chapel-spears',scale:1.9,tall:1.8},
 // 맘몬의 금고와 겨울숲(R1650): 장부가 든 금고, 여우 눈이 박힌 금화를 움켜쥔 동전 손, 얼어 터지는 겨울나무
 'mb-ep1b06':{art:'sealed-ledger',scale:1.65,tall:1.5},'b06b-boss':{art:'coin-coil',scale:1.85,tall:1.65},'mb-ep1b06b':{art:'frost-thorns',scale:1.55,tall:1.7},
 // 3·4부
 'u202-mid':{art:'riot-press',scale:2.4,tall:2},'u204-mid':{art:'struck-dogtag',scale:1.9,tall:2.3},'u206-mid':{art:'core-cables',scale:1.4,tall:1.2},'l305-boss':{art:'spiked-club',scale:1.75,tall:1.75,face:1},'l301-boss':{art:'six-blades',scale:2.15,tall:2.4},
 // 5부
 'mb-kair04-v31231':{art:'sand-scythe',scale:1.65,tall:1.5,face:-1},'mb-kair09-v31231':{art:'clock-shatter',scale:1.8,tall:2.1},'kair-great-01':{art:'bone-ribs',scale:1.7,tall:1.7},'kair-great-02':{art:'split-wall',scale:1.8,tall:1.5},'kair-great-03':{art:'open-hour',scale:1.7,tall:1.4},
 'kair-great-05':{art:'mercy-palm',scale:2.4,tall:2.8},'kair-great-06':{art:'lifted-column',scale:2,tall:2.5},'k103-boss':{art:'siren-wave',scale:1.45,tall:1.1},'kair-elite-51':{art:'noon-bell',scale:1.95,tall:1.9},'kair-elite-52':{art:'frozen-second',scale:2.25,tall:2.6},
 'kair-elite-54':{art:'cracked-dial',scale:1.8,tall:1.3},'kair-elite-56':{art:'red-hour-hand',scale:1.85,tall:1.9,face:1},'kair-elite-57':{art:'iron-numerals',scale:1.7,tall:1.3},'kair-elite-58':{art:'falling-clocktower',scale:2.15,tall:2.3},'kair-elite-59':{art:'blood-pendulum',scale:2.35,tall:2.1},
 'kair-elite-60':{art:'fog-hands',scale:1.7,tall:1.8},
 // 6~8부
 'h103-boss':{art:'ego-claw',scale:1.95,tall:1.8},'c103-boss':{art:'gold-gate',scale:1.55,tall:1.9},'mb-hando01':{art:'false-compass',scale:2,tall:2.3},'mb-hando02':{art:'silver-nail',scale:1.65,tall:1.6},'mb-hando03':{art:'mimic-blade',scale:1.95,tall:1.9},
 'mb-murder01':{art:'wrong-way-car',scale:1.55,tall:1.2,face:-1},'mb-murder02':{art:'vacant-room-key',scale:2.3,tall:2.8},'blue-executor':{art:'blue-signal',scale:1.85,tall:1.8,face:-1},'murder04-mid':{art:'causal-rings',scale:1.95,tall:1.6},'c101-mid':{art:'chip-plinth',scale:1.8,tall:1.6},
 'c103-mid':{art:'three-faces',scale:2.15,tall:2.3},'c104-mid':{art:'polar-wreck',scale:1.6,tall:1.9},'c105-mid':{art:'bio-tank',scale:1.55,tall:1.8},'c106-mid':{art:'machine-gavel',scale:1.8,tall:2.2,face:-1}});
// 줄이 없던 중간보스(R1654). keep 은 위와 같다. thin = 영웅과 겹치는 그림의 짙기, open = 보스와 사이에 벽이 있는 자리에는 솟지 않는다. art 는 assets/r1647(그림 검사 sheet-motion-check.py 가 같이 본다), alt 는 그림을 못 받았을 때 대신 쓰는 이미 있는 시트
//  꼭두각시 실안개: "마치 보이지 않는 실에 끌리는 것처럼 내게 달려들고 있었다" — 막대에 매달린 젖은 한지 인형이 끌려 올라가 두 소매로 바닥을 내리친다
//  최초명령 코어 오염체: "최초명령만 오염시켜, 인간의 미래를 결정짓는 첫 문장을 자기들 것으로" — 하얀 코어를 검은 모래가 덮치고, 빛이 붉게 죽으며 가시로 터진다
const OWN=Object.freeze({
 'mb-last302-v31231':{art:'strung-puppet',scale:1.29,tall:1.79,thin:.38,alt:'boss-tentacle-bind',row:{burst:'void',r411:['boss-tentacle-bind','boss-gravity-well'],disaster:'flood',sig:{shape:'wall',why:'보이지 않는 실'}}},
 'mb-kair01-v31231':{art:'blackened-core',scale:1.3,tall:1.43,keep:.5,open:true,alt:'boss-gravity-well',row:{burst:'blackburst',r411:['boss-gravity-well','boss-ground-fissure'],disaster:'bomb',sig:{shape:'expand',why:'오염된 첫 문장'}}}});
let drawn=0,given=0,lastError=null,missing=Object.keys(ART);
function own(){const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__;if(!A?.addSheet||!A.register||!A.table)return;const has=new Set(A.table().map(r=>r.id));
 for(const [id,v] of Object.entries(OWN)){if(has.has(id)||!A.sheetOf(v.alt))continue;const key='r1654-'+v.art;if(!A.sheetOf(key))A.addSheet(key,{path:'assets/r1647/'+v.art+'.webp',cell:256,n:24,cols:6,fps:16,py:200,scale:v.scale,tall:v.tall,tail:12,alt:v.alt,...(v.keep?{keep:v.keep}:{}),...(v.thin?{thin:v.thin}:{}),...(v.open?{open:true}:{})});
  if(A.sheetOf(key)&&A.register(id,{...v.row,sig:{...v.row.sig,sheet:key}}))given++;}}
// 지금 걸린 줄을 읽어 그림만 바꾼 줄로 다시 건다. 사몽 줄은 R1464 가 첫 틱에 거므로 여기서 먼저 부른다(한 번만 걸린다)
function put(){const A=window.__STORYWORLD_BOSS_IDENTITY_R1346__;if(!A?.addSheet||!A.register||!A.table)return;window.__STORYWORLD_SAMONG_BOSS_OWN_R1464__?.registerAll?.();
 const now=Object.fromEntries(A.table().map(r=>[r.id,r])),left=[];
 for(const id of missing){const v=ART[id],cur=now[id],old=cur?.sig&&A.sheetOf(cur.sig.sheet);if(!old){left.push(id);continue;}
  const key='r1647-'+v.art,{temp,req,...sig}=cur.sig;if(!A.sheetOf(key))A.addSheet(key,{path:'assets/r1647/'+v.art+'.webp',cell:256,n:24,cols:6,fps:16,py:200,scale:v.scale,tall:v.tall,tail:12,alt:cur.sig.sheet,...(v.keep||old.keep?{keep:v.keep||old.keep}:{}),...(v.face?{face:v.face}:{}),...(v.inner?{inner:v.inner}:{}),...(old.clear?{clear:old.clear}:{})});
  if(A.sheetOf(key)&&A.register(id,{burst:cur.burst,r411:cur.r411,disaster:cur.disaster,own:cur.own,sig:{...sig,sheet:key}}))drawn++;else left.push(id);}
 missing=left;}
if(on)try{put();own();}catch(e){lastError=String(e?.stack||e).slice(0,240);}
window.__STORYWORLD_BOSS_SIGNATURE_R1647__=Object.freeze({revision:REV,ART,OWN,set:v=>{on=typeof v==='boolean'?v:v?.on!==false;try{localStorage.setItem(KEY,JSON.stringify({on}));}catch(_){}return {on};},inspect:()=>({revision:REV,on,drawn,given,missing:[...missing],lastError})});
})();
