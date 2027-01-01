/* R204 유기적 동굴 지형 — 시범 지역: 거미동굴(dist01). 사용자 2026-11-01 "스토리월드 유기적 2.5D 맵 리마스터 … 기존 자산 최우선 …
 * 거미동굴 맵 하나부터 시범 적용 … 영상의 맵 같은 형식이 목표".
 *  보이는 것만 바꾼다. 충돌(exploration.walls·floorCells)·문·몹·보스·저장·카메라·캐릭터 크기는 그대로다.
 *  · 바닥 칸(floorCells)에서 부호 거리장을 만들고(칸당 4점) 부드럽게 한 뒤 고정 시드 노이즈를 ±0.28칸 섞는다.
 *    그 0 등고선이 동굴 경계다 — 직각·계단 외곽선이 생기지 않고, 실제 보행 칸 경계에서 0.4칸 넘게 벗어나지 않는다.
 *  · 바닥: 기존 질감 3종(r118 거미동굴 바닥·r118 검은 모래·r99 갈라진 암반)을 거리장 텍스처의 노이즈 채널로 섞어
 *    한 장의 지면 메시로 그린다(셰이더 혼합 — 큰 베이크 텍스처 없이 512px 질감 3장 + 320px 거리장 1장). 절벽 밑은 접촉 그림자.
 *  · 암반 대지: 같은 거리장으로 잘라낸 높이장 메시(칸당 1점). 카메라 쪽(남동) 대지는 낮게(0.45), 뒤쪽은 높게(1.6) — 통로를 가리지 않게.
 *    절벽면: 0 등고선(마칭 스퀘어)을 위로 세운 면. 질감은 r99 이끼 암벽면(오른쪽 반), 아래로 갈수록 어둡게.
 *  · 장식(고정 시드): 대지 가장자리의 종유석·바위 기둥(낮은 다각 원뿔, 암벽 질감), 바닥 데칼(기존 균열·뼈·뿌리 그림 + 직접 그린 거미줄·잔돌).
 *  · 영웅 앞을 가리는 대지·절벽·기둥은 영웅 둘레만 성글게 비춰 보인다(디더). 시야(횃불) 마스크는 엔진 attachSight24 로 그대로 붙인다.
 *  · 원래 벽판·벽 장식·바닥 청크는 숨기기만 한다(지우지 않음). storyworld.r204.cave {on:false} 로 원래 모습.
 * Canonical source; copied to runtime-text by scripts/sync-r99.py. */
(()=>{'use strict';
const A=window.StoryPhase1,C=A?.ThreeRenderer?.prototype;
if(!A||!C||window.__STORYWORLD_CAVE_R204__)return;
const REV='R451-cave-1',KEY='storyworld.r204.cave';
let prefs={on:true,widen:true,widenAll:true,skeleton:false,inflate:true,unify:true,rooms:true,roomFloors:true,edge:true,round:true};/* R220: 사용자 "벽에 기둥이 오히려 품질을 저하" → 기둥 골격(R218)은 기본 끔 */try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(typeof s?.on==='boolean')prefs.on=s.on;if(typeof s?.widen==='boolean')prefs.widen=s.widen;if(typeof s?.skeleton==='boolean')prefs.skeleton=s.skeleton;if(typeof s?.inflate==='boolean')prefs.inflate=s.inflate;if(typeof s?.unify==='boolean')prefs.unify=s.unify;if(typeof s?.roomFloors==='boolean')prefs.roomFloors=s.roomFloors;if(typeof s?.borderRuns==='boolean')prefs.borderRuns=s.borderRuns;if(typeof s?.edge==='boolean')prefs.edge=s.edge;if(typeof s?.round==='boolean')prefs.round=s.round;}catch(_){}
const orgPath=n=>n.includes('/')?n:'assets/r207/organic/'+n+'.png';/* R281: 이름 대신 경로를 준 데칼(assets/r281/…)도 받는다 */
const stats={blocks:0,builds:0,buildMs:0,hidden:0,segments:0,pillars:0,decals:0,frames:0,errors:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e).slice(0,300);};
// 지역별 설정. 확장할 때 여기에 한 줄씩 더한다.
const ZONES={
 // 마수궁 피난 거점(첫 맵): 무너진 석조 회랑 — 정원 돌길·이끼·흙 바닥, 벽면은 기존 벽돌(r118 공방 벽), 윗면은 이끼 낀 잔해(r99 폐허 오른쪽 반).
 //  통로 넓히기 없음(회랑 레이아웃 그대로), 불룩도 작게(건축물), 둔덕 위 낮은 돌 경계.
 // R1525: castle.webp 오른쪽·vault.webp 왼쪽 반은 빈 그림(새까만 단색)이라, 이것을 쓰던 일곱 지역의 바위 옆면·바닥 일부가 질감 없는 검은 판이었다
 //  → 다듬은 돌벽(workshop 오른쪽, 바닥보다 어둡게 faceK)·석판(blackkeep 왼쪽)으로. 검사 qa/r1525/r1525-tiles-check.py.
 hub:{decalMix:{near:[[5,3],[6,3],[2,1],[11,2]],open:[[0,2],[5,3],[6,3],[7,2],[11,1]]},tufts:['assets/r138/props/weed.webp',.11,1/70],seed:0x5d00a1,tint:[.96,.9,.8],floorBGain:1.05,hiTop:1.75,loTop:.55,bulge:.7,widen:false,web:false,pillars:false,boulders:1/120,floorK:1.15,topK:2.0,
  tex:{floorA:['assets/r118/tiles/garden.webp',0],floorB:['assets/r118/tiles/castle.webp',0],rock:['assets/r99/outdoor/ground-ruin.webp',1],face:['assets/r118/tiles/workshop.webp',1]},
  patches:[['garden_root_paving_break_01','floor',.32,1/420,.8],['garden_soil_paving_transition_01','floor',.34,1/380,.8]],uprights:[['garden_low_border_01',.3]],uprightRate:1/160,uprightEdge:[-1.0,-.35]},
 // 거미동굴: 흙·암반 동굴, 종유석, 거미줄
 dist01:{seed:0x5d0124,tint:[1.0,.78,.55],hiTop:1.6,loTop:.45,bulge:1.35,widen:true,web:true,pillars:true,
  // R207 Drive 「첫 정원 → 거미동굴」 512 패치: 절벽 밑 흙·자갈·접지 그림자(바닥 평면), 뒤쪽 대지 가장자리 암벽 조각(세운 그림)
  patches:[['soil_rock_transition_01','base',.3,1/90,.5],['soil_rock_transition_02','base',.3,1/90,.5],['cliff_contact_shadow_01','base',.42,1/110,1]],
  // 암벽 조각(세운 그림)은 동굴 암반 질감과 어긋나 보여 쓰지 않는다(R207 2차) — 대신 대지 위 낮은 바위 무더기(boulders)
  boulders:1/60,floorK:1.02,topK:2.25},
 // 악마화 나무의 정원: 정원 돌길·이끼 흙·마른 풀, 이끼 낀 둔덕, 둔덕 위 마른 나무(r99 원화 12장). 거미줄 없음.
 dist00:{decalMix:{near:[[2,3],[11,3],[5,2],[6,2]],open:[[0,2],[11,3],[5,2],[6,2],[7,1],[2,1]]},decalDensity:11,tufts:['assets/r138/props/weed.webp',.12,1/34],seed:0x5d0077,tint:[.86,.92,.76],topK:1.9,floorK:1.0,hiTop:1.3,loTop:.4,bulge:1.35,widen:true,web:false,pillars:false,trees:'dead',
  tex:{floorA:['assets/r118/tiles/garden.webp',0],floorB:['assets/r99/outdoor/ground-moss.webp',0],rock:['assets/r99/outdoor/surround-moss.webp',-1],face:['assets/r99/outdoor/ground-moss.webp',1]},
  patches:[['garden_root_paving_break_01','floor',.36,1/260,.8],['garden_soil_paving_transition_01','floor',.38,1/220,.8],['soil_rock_transition_02','base',.3,1/120,.5],
   ['assets/r281/garden/garden-soil-fringe-outer-01.png','floor',.38,1/300,.8]/* R281: 드라이브 정원 흙띠 바깥 배치 변형(조건부·최종 아님) */],
  uprights:[['garden_low_border_01',.34]],uprightRate:1/110},
 // R210 — 나머지 1부 야외 지역(사용자 "나머지맵들도 작업 … 모든맵이 화풍이 비슷해야함"). 통로 넓히기는 하지 않는다(맵 레이아웃·전수 검사 그대로), 불룩도 중간.
 // 늪지대의 뿔악마: 이끼 흙·진흙 바닥, 물 먹은 이끼 둔덕, 마른 나무
 dist02:{decalMix:{near:[[2,3],[11,4],[5,1],[6,1]],open:[[10,4],[9,1],[11,4],[5,1],[6,1],[0,1]]},decalDensity:10,tufts:['assets/r138/props/weed.webp',.13,1/22],seed:0x5d0202,tint:[.78,.86,.7],topK:1.9,floorK:.98,hiTop:1.2,loTop:.4,bulge:1.1,widen:false,web:false,pillars:false,trees:'dead',boulders:1/150,
  tex:{floorA:['assets/r118/tiles/swampmud.webp',0],floorB:['assets/r99/outdoor/ground-moss.webp',0],rock:['assets/r99/outdoor/surround-moss.webp',-1],face:['assets/r118/tiles/swampmud.webp',1]},/* R405: 드라이브 SW-TILE B07 늪 진흙 바닥·흙 절개면(전엔 풀밭 meadow) */
  patches:[['soil_rock_transition_01','base',.3,1/120,.5],['garden_soil_paving_transition_01','floor',.34,1/300,.8]]},
 // 무너진 성: 성 돌바닥·정원 돌길, 벽면은 성 벽돌, 윗면은 무너진 잔해 — 건축물이라 불룩 작게(hub 처럼)
 dist03:{decalMix:{near:[[5,3],[6,3],[0,2],[8,1]],open:[[0,3],[5,3],[6,2],[7,2],[8,1],[1,.4]]},decalDensity:12,seed:0x5d0303,tint:[.92,.86,.8],floorBGain:1.04,hiTop:1.75,loTop:.55,bulge:.7,widen:false,web:false,pillars:false,boulders:1/110,floorK:1.1,faceK:.72,topK:2.0,
  tex:{floorA:['assets/r118/tiles/castle.webp',0],floorB:['assets/r118/tiles/garden.webp',0],rock:['assets/r99/outdoor/ground-ruin.webp',1],face:['assets/r118/tiles/workshop.webp',1]},
  patches:[['garden_root_paving_break_01','floor',.3,1/420,.8]],uprights:[['garden_low_border_01',.3]],uprightRate:1/170,uprightEdge:[-1.0,-.35]},
 // 시체들이 되살아난 밤: 검은 흙·이끼 무덤가, 암반 둔덕, 마른 나무
 dist04:{decalMix:{near:[[2,3],[1,2],[5,2],[11,1]],open:[[1,2],[0,2],[5,2],[6,2],[11,2],[7,1]]},decalDensity:11,tufts:['assets/r138/props/weed.webp',.11,1/40],seed:0x5d0404,tint:[.8,.8,.88],topK:2.0,floorK:1.0,hiTop:1.3,loTop:.42,bulge:1.1,widen:false,web:false,pillars:false,trees:'dead',boulders:1/90,
  tex:{floorA:['assets/r118/tiles/sandblack.webp',0],floorB:['assets/r99/outdoor/ground-moss.webp',0],rock:['assets/r99/outdoor/surround-cliff.webp',-1],face:['assets/r99/outdoor/ground-cliff.webp',1]},
  patches:[['soil_rock_transition_02','base',.3,1/110,.5],['cliff_contact_shadow_01','base',.4,1/130,1]]},
 // 일곱 기둥: 금고·성 돌바닥 신전 터, 잔해 윗면 — 건축물
 dist05:{decalMix:{near:[[5,3],[6,3],[0,2]],open:[[0,4],[5,3],[6,2],[7,2],[8,.6]]},decalDensity:12,seed:0x5d0505,tint:[.9,.86,.84],floorBGain:1.03,hiTop:1.7,loTop:.55,bulge:.7,widen:false,web:false,pillars:false,boulders:1/130,floorK:1.1,faceK:.72,topK:2.0,
  tex:{floorA:['assets/r118/tiles/blackkeep.webp',0],floorB:['assets/r118/tiles/castle.webp',0],rock:['assets/r99/outdoor/ground-ruin.webp',1],face:['assets/r118/tiles/workshop.webp',1]}},
 // 추락: 낭떠러지 암반·검은 모래
 dist06:{decalMix:{near:[[5,4],[6,3],[7,2]],open:[[5,4],[6,3],[7,3],[0,3]]},decalDensity:10,seed:0x5d0606,tint:[.92,.82,.72],hiTop:1.6,loTop:.45,bulge:1.15,widen:false,web:false,pillars:false,boulders:1/70,floorK:1.0,topK:2.2,
  tex:{floorA:['assets/r118/tiles/cave.webp',0],floorB:['assets/r118/tiles/sandblack.webp',0],rock:['assets/r99/outdoor/ground-cliff.webp',0],face:['assets/r99/outdoor/surround-cliff.webp',1]},
  patches:[['cliff_contact_shadow_01','base',.42,1/110,1]]},
 // R212 — 정원·해안 마을·설원 계열의 나머지 야외 지역(사용자 "다른맵들도작업"). 서사 지역 이름만 보고 겉모습 결을 고른다(서사·배치는 그대로). 넓히기 없음.
 // 중립 지역의 재각성(4부): 되살아나는 정원 — 살아 있는 나무·풀
 last304:{seed:0x5d3040,tint:[.84,.94,.78],topK:1.9,floorK:1.0,hiTop:1.3,loTop:.4,bulge:1.1,widen:false,web:false,pillars:false,trees:'living',boulders:1/140,
  decalMix:{near:[[2,2],[11,4],[5,2],[6,2]],open:[[11,4],[0,1],[5,2],[6,2],[7,1]]},decalDensity:11,tufts:['assets/r138/props/weed.webp',.12,1/26],
  tex:{floorA:['assets/r118/tiles/meadow.webp',0],floorB:['assets/r118/tiles/garden.webp',0],rock:['assets/r99/outdoor/surround-moss.webp',-1],face:['assets/r99/outdoor/ground-moss.webp',1]},
  patches:[['garden_soil_paving_transition_01','floor',.36,1/260,.85]],uprights:[['garden_low_border_01',.32]],uprightRate:1/140},
 // 고블린 두목과 장미 인장(4부): 장미 정원 돌길·이끼
 last305:{seed:0x5d3050,tint:[.9,.86,.8],topK:1.9,floorK:1.02,hiTop:1.3,loTop:.42,bulge:1.0,widen:false,web:false,pillars:false,trees:'living',boulders:1/120,
  decalMix:{near:[[2,2],[11,3],[5,2],[6,2]],open:[[0,2],[11,2],[5,3],[6,2],[7,1]]},decalDensity:12,tufts:['assets/r138/props/weed.webp',.11,1/34],
  tex:{floorA:['assets/r118/tiles/garden.webp',0],floorB:['assets/r99/outdoor/ground-paving.webp',0],rock:['assets/r99/outdoor/surround-moss.webp',-1],face:['assets/r99/outdoor/ground-moss.webp',1]},
  patches:[['garden_root_paving_break_01','floor',.34,1/280,.8]],uprights:[['garden_low_border_01',.3]],uprightRate:1/130},
 // 빼앗긴 시간(5부): 시간을 빼앗긴 마른 정원
 kair05:{seed:0x5d5050,tint:[.86,.84,.8],topK:2.0,floorK:1.0,hiTop:1.3,loTop:.4,bulge:1.1,widen:false,web:false,pillars:false,trees:'dead',boulders:1/110,
  decalMix:{near:[[2,3],[5,2],[6,2],[0,1]],open:[[0,3],[5,2],[6,2],[7,1],[11,1]]},decalDensity:12,tufts:['assets/r138/props/weed.webp',.1,1/50],
  tex:{floorA:['assets/r118/tiles/garden.webp',0],floorB:['assets/r118/tiles/meadow.webp',0],rock:['assets/r99/outdoor/ground-ruin.webp',1],face:['assets/r99/outdoor/ground-moss.webp',1]}},
 // 잠들지 못하는 마을(4부): 바닷가 마을 — 포장 돌길·모래, 낮은 언덕, 둔덕 위 풀
 last302:{seed:0x5d3020,tint:[.74,.8,.96]/* R730: 남색 달빛(귀비탕 영상의 창살 너머 달빛) — 석등·화로의 호박색과 맞서게. 전엔 [.9,.88,.84] */,floorBGain:1.03,topK:1.9,floorK:1.05,hiTop:1.4,loTop:.5,bulge:.8,widen:false,web:false,pillars:false,trees:'joseon'/* R832: 언덕 위 대지에 소나무·감나무(문 둘레 비움, R481 덤불도 같은 그림) */,boulders:1/130,
  decalMix:{near:[[5,3],[6,3],[2,1],[11,1]],open:[[5,3],[6,2],[7,2],[11,1],[2,.5]]}/* R810: 거미 모양 균열(0번) 뺌 — 마을 길에 벌레처럼 읽혔다 */,decalDensity:13,tufts:['assets/r138/props/weed.webp',.1,1/60],
  tex:{floorA:['assets/r118/tiles/sleepport.webp',0],floorB:['assets/r118/tiles/gravepath.webp',1]/* R810: 금빛 사막 모래(r118 금모래) → 잿빛 막돌 길(마을 골목) — 밤 장면이 누런 사막으로 읽혔다 */,rock:['assets/r99/outdoor/surround-cliff.webp',-1],face:['assets/r99/outdoor/ground-cliff.webp',1]}},/* R407: 드라이브 SW-TILE B19 포구 젖은 모래(전엔 포장 돌길) */
 // 한약과 불면귀(4부): 약초 마을 — 돌길·풀밭, 살아 있는 나무 몇 그루
 last303:{seed:0x5d3030,tint:[.72,.82,.9]/* R730: 달빛 아래 약초 마을. 전엔 [.88,.9,.8] */,floorBGain:1.02,topK:1.9,floorK:1.03,hiTop:1.4,loTop:.48,bulge:.85,widen:false,web:false,pillars:false,trees:'joseon'/* R832: Dots CX-0074NT 굽은 소나무·잎 진 감나무 3각도(+좌우) — 전엔 서양 활엽수 1종 흔들림 12장 */,boulders:1/150,
  decalMix:{near:[[2,2],[11,2],[5,2],[6,2]],open:[[11,2],[5,2],[6,2],[7,1]]}/* R810: 균열(0번) 뺌 */,decalDensity:12,tufts:['assets/r138/props/weed.webp',.11,1/40],
  tex:{floorA:['assets/r118/tiles/gravepath.webp',1]/* R810: 서양식 네모 판석 → 잿빛 막돌 길(약초 마을 골목) */,floorB:['assets/r118/tiles/meadow.webp',0],rock:['assets/r99/outdoor/surround-moss.webp',-1],face:['assets/r99/outdoor/ground-moss.webp',1]}},
 // 눈보라 속의 소년(2부): 눈 덮인 바위 언덕·검은 돌
 ep1b06b:{seed:0x5d1066,tint:[.92,.96,1.06],topK:2.1,floorK:1.04,hiTop:1.5,loTop:.45,bulge:1.15,widen:false,web:false,pillars:false,trees:'dead',boulders:1/80,
  decalMix:{near:[[5,4],[6,3],[7,2]],open:[[5,3],[6,3],[7,2],[0,1]]},decalDensity:13,
  tex:{floorA:['assets/r118/tiles/snow.webp',0],floorB:['assets/r118/tiles/sandblack.webp',0],rock:['assets/r118/tiles/snow.webp',0],face:['assets/r99/outdoor/ground-cliff.webp',1]}},
 // R213 — 돌 유적 계열 야외 지역(탐침 계열 stone, 판타지 유적 서사). 건축물이라 불룩 작게(무너진 성·일곱 기둥처럼), 넓히기 없음.
 // 솔로몬의 봉인식(2부): 봉인 의식 터 — 금고 돌바닥·성 돌, 균열·쇠사슬
 ep1b01:{seed:0x5d1010,tint:[.9,.86,.86],floorBGain:1.03,hiTop:1.7,loTop:.55,bulge:.75,widen:false,web:false,pillars:false,boulders:1/120,floorK:1.08,faceK:.72,topK:2.0,
  decalMix:{near:[[5,3],[6,3],[0,2],[8,1]],open:[[0,4],[5,2],[6,2],[7,2],[8,.8]]},decalDensity:12,
  tex:{floorA:['assets/r118/tiles/blackkeep.webp',0],floorB:['assets/r118/tiles/castle.webp',0],rock:['assets/r99/outdoor/ground-ruin.webp',1],face:['assets/r118/tiles/workshop.webp',1]}},
 // 하늘에 서려는 자(2부): 높이 쌓은 돌 언덕 — 높은 윗면, 벽돌 벽면
 ep1b08:{seed:0x5d1080,tint:[.88,.86,.9],floorBGain:1.02,hiTop:1.95,loTop:.6,bulge:.8,widen:false,web:false,pillars:false,boulders:1/100,floorK:1.06,topK:2.1,
  decalMix:{near:[[5,3],[6,3],[7,2],[0,1]],open:[[0,3],[5,3],[6,2],[7,2]]},decalDensity:12,
  tex:{floorA:['assets/r118/tiles/castle.webp',0],floorB:['assets/r99/outdoor/ground-paving.webp',0],rock:['assets/r99/outdoor/ground-ruin.webp',1],face:['assets/r118/tiles/workshop.webp',1]}},
 // 최초명령의 세계(5부): 오래된 돌 평원 — 포장 돌·흙, 낮은 바위 언덕
 kair01:{seed:0x5d5010,tint:[.9,.88,.84],floorBGain:1.02,hiTop:1.5,loTop:.5,bulge:.9,widen:false,web:false,pillars:false,boulders:1/90,floorK:1.04,topK:2.0,
  decalMix:{near:[[5,3],[6,3],[2,1],[0,1]],open:[[0,3],[5,3],[6,2],[7,2],[11,.6]]},decalDensity:12,tufts:['assets/r138/props/weed.webp',.1,1/80],
  tex:{floorA:['assets/r99/outdoor/ground-paving.webp',0],floorB:['assets/r118/tiles/garden.webp',0],rock:['assets/r99/outdoor/surround-cliff.webp',-1],face:['assets/r99/outdoor/ground-cliff.webp',1]}},
 // 예순여섯 수문장(5부): 문을 지키는 돌 회랑 — 성 돌바닥·잔해 윗면
 kair04:{seed:0x5d5040,tint:[.88,.84,.82],floorBGain:1.03,hiTop:1.75,loTop:.55,bulge:.7,widen:false,web:false,pillars:false,boulders:1/110,floorK:1.1,faceK:.72,topK:2.0,
  decalMix:{near:[[5,3],[6,3],[0,2],[1,.5]],open:[[0,3],[5,3],[6,2],[7,2],[8,.6],[1,.3]]},decalDensity:12,
  tex:{floorA:['assets/r118/tiles/castle.webp',0],floorB:['assets/r118/tiles/blackkeep.webp',0],rock:['assets/r99/outdoor/ground-ruin.webp',1],face:['assets/r118/tiles/workshop.webp',1]},
  uprights:[['garden_low_border_01',.3]],uprightRate:1/170,uprightEdge:[-1.0,-.35]},
 // R214 — 큰 레이아웃(바닥 8022칸) 돌 계열 지역. 건축물이라 불룩 작게, 넓히기 없음.
 // 타락천사 기사(4부, coast): 바닷가 성채 — 포장 돌·모래, 바위 둔덕
 last301:{seed:0x5d3010,tint:[.88,.88,.9],floorBGain:1.03,hiTop:1.6,loTop:.5,bulge:.8,widen:false,web:false,pillars:false,boulders:1/140,floorK:1.05,topK:2.0,
  decalMix:{near:[[5,3],[6,3],[0,2],[8,.6]],open:[[0,3],[5,3],[6,2],[7,2],[8,.5]]},decalDensity:13,
  tex:{floorA:['assets/r118/tiles/blackkeep.webp',0],floorB:['assets/r118/tiles/sandgold.webp',0],rock:['assets/r99/outdoor/surround-cliff.webp',-1],face:['assets/r118/tiles/blackkeep.webp',1]}},/* R407: 드라이브 SW-TILE B19 해안 성채 슬레이트(전엔 포장 돌길·성 벽돌) */
 // 성 안에 소환된 의목사(hando, stone): 성 안뜰 — 성 돌바닥, 잔해 윗면
 hando01:{seed:0x5d6010,tint:[.9,.86,.84],floorBGain:1.03,hiTop:1.75,loTop:.55,bulge:.7,widen:false,web:false,pillars:false,boulders:1/130,floorK:1.1,faceK:.72,topK:2.0,
  decalMix:{near:[[5,3],[6,3],[0,2],[8,1]],open:[[0,3],[5,3],[6,2],[7,2],[8,.6]]},decalDensity:13,
  tex:{floorA:['assets/r118/tiles/castle.webp',0],floorB:['assets/r118/tiles/garden.webp',0],rock:['assets/r99/outdoor/ground-ruin.webp',1],face:['assets/r118/tiles/workshop.webp',1]}},
 // 두 주인의 각성(hando, stone): 같은 성 — 금고 돌·성 돌
 hando02:{seed:0x5d6020,tint:[.88,.84,.86],floorBGain:1.03,hiTop:1.75,loTop:.55,bulge:.7,widen:false,web:false,pillars:false,boulders:1/130,floorK:1.1,faceK:.72,topK:2.0,
  decalMix:{near:[[5,3],[6,3],[0,2],[8,1]],open:[[0,4],[5,3],[6,2],[7,2],[8,.6]]},decalDensity:13,
  tex:{floorA:['assets/r118/tiles/blackkeep.webp',0],floorB:['assets/r118/tiles/castle.webp',0],rock:['assets/r99/outdoor/ground-ruin.webp',1],face:['assets/r118/tiles/workshop.webp',1]}}};/* 윗면은 눈, 벽면은 바위, 바닥 일부는 검은 흙(밟힌 눈) */
const R=4,M=8;
// R217 통로 확장(사용자 2026-11-02 "전체적인 맵통로 확장") — 쉼터(hub)를 뺀 유기 지형 지역 모두 좁은 통로(바닥 깊이 2칸 이하) 둘레를 2.3칸까지 넓힌다(바닥 깊이 2칸 이하 = 폭 4칸 이하 통로만, 원래 R204 는 1.5칸·거미동굴 등 5곳).
//  긴 벽(4칸 이상)·문 둘레·맵 가장자리는 그대로, 원래 바닥에서 닿는 칸만 더한다(widen 참고). storyworld.r204.cave {widen:false} 로 끈다.
const WIDEN_SKIP=new Set(['hub']);for(const [id,c] of Object.entries(ZONES))if(!WIDEN_SKIP.has(id)){c.widen=true;c.widenHW=c.widenHW||2;c.widenR=c.widenR||2.3;}
// R215 디테일 전용(decorOnly) — 사용자 "모든맵개선" + 앞서 "현대 건물 안(학교·호텔)은 직각 타일 허용". 실내·현대·기계 계열은 원래 벽·바닥·충돌을 그대로 두고
//  같은 화풍의 바닥 장식(균열·잔해·얼룩·쇠사슬)만 덧입힌다. 지형을 숨기지 않고, 이동 판정·길찾기도 바꾸지 않는다.
const DECO=(seed,kind)=>{const K={
  clinic:{bone:[.5,.54,.53],floorLift:1,tint:[.82,.8,.8],decalMix:{near:[[0,2],[5,2],[6,2],[10,1]],open:[[0,3],[5,2],[6,1],[7,1],[10,1.2]]},decalDensity:18},
  urban:{bone:[.58,.55,.52],floorLift:1.4,tint:[.84,.82,.8],decalMix:{near:[[0,2],[5,2],[6,2],[11,1]],open:[[0,3],[5,2],[6,2],[7,1],[10,1]]},decalDensity:18},
  home:{bone:[.52,.4,.3],floorLift:1.8,tint:[.86,.82,.78],decalMix:{near:[[0,2],[5,1],[6,1]],open:[[0,2],[5,1],[7,1],[10,.5]]},decalDensity:26},
  forge:{bone:[.46,.4,.35],floorLift:1.15,tint:[.86,.8,.74],decalMix:{near:[[5,3],[6,3],[0,2],[8,1]],open:[[0,3],[5,2],[7,2],[8,1]]},decalDensity:16},
  machine:{bone:[.4,.44,.5],floorLift:1.1,tint:[.7,.74,.82],decalMix:{near:[[0,2],[7,1]],open:[[0,2],[7,1]]},decalDensity:34}}[kind];
 return {seed,decorOnly:true,kind,bulge:0,widen:false,web:false,pillars:false,...K};};
Object.assign(ZONES,{
 ep1a08:DECO(0x5e1a08,'clinic'),ep1a09:DECO(0x5e1a09,'clinic'),ep1a10:DECO(0x5e1a10,'urban'),ep1a11:DECO(0x5e1a11,'clinic'),ep1a09b:DECO(0x5e1a9b,'urban'),
 ep1b02:DECO(0x5e1b02,'home'),ep1b03:DECO(0x5e1b03,'home'),ep1b04:DECO(0x5e1b04,'home'),ep1b05:DECO(0x5e1b05,'urban'),ep1b06:DECO(0x5e1b06,'forge'),ep1b07:DECO(0x5e1b07,'forge'),ep1b09:DECO(0x5e1b09,'machine'),
 u201:DECO(0x5e2201,'machine'),u202:DECO(0x5e2202,'machine'),u203:DECO(0x5e2203,'machine'),u204:DECO(0x5e2204,'machine'),u205:DECO(0x5e2205,'machine'),u206:DECO(0x5e2206,'machine'),
 hando03:DECO(0x5e6030,'machine'),murder01:DECO(0x5e7001,'urban'),murder02:DECO(0x5e7002,'home'),murder03:DECO(0x5e7003,'urban'),murder04:DECO(0x5e7004,'home'),
 cult01:DECO(0x5e8001,'machine'),cult02:DECO(0x5e8002,'machine'),cult03:DECO(0x5e8003,'machine'),cult04:DECO(0x5e8004,'machine'),cult05:DECO(0x5e8005,'urban'),cult06:DECO(0x5e8006,'machine')});
/* R1740: 새 쉼터(story-plans-r1740.js 의 작은 지도)를 쓸 때만 쉼터 일곱 곳도 여기서 꾸민다. 끄면 예전 쉼터 그림 그대로. */
if(window.__STORYWORLD_STORY_PLANS_R1740__?.prefs?.().on)Object.assign(ZONES,{
 /* 실내 다섯 */dreamRest:DECO(0x5e1a12,'clinic'),restEp1b:DECO(0x5e1b10,'clinic'),restLast3:DECO(0x5e3060,'urban'),restU2:DECO(0x5e2207,'urban'),restHando:DECO(0x5e6040,'home'),
 /* 두 사람의 성(정본 48·49 "문양이 다른 동서양의 벽돌들이 위태롭게 이음새를 맞대고 있었다"): 진흙 절벽이 아니라 벽돌로 쌓은 성안이다 → 셋째 지역(hando03)과 같이 제 벽·바닥을 그대로 보인다 */hando01:DECO(0x5d6010,'machine'),hando02:DECO(0x5d6020,'machine'),
 /* 바깥 둘. 최초명령 재작성 — 검은 모래가 금빛으로 물드는 시계판 뜰. 남겨진 몽세 — 저마다 윤곽을 편 몽세의 풀밭 섬. */
 restKairo:{seed:0x5d5099,tint:[1,.93,.78],floorBGain:.9,topK:1.8,floorK:1.05,hiTop:1.15,loTop:.4,bulge:.5,widen:false,web:false,pillars:false,boulders:1/260,
  decalMix:{near:[[5,2],[6,2]],open:[[5,1],[6,1]]},decalDensity:26,
  tex:{floorA:['assets/r118/tiles/sandgold.webp',0],floorB:['assets/r118/tiles/sandblack.webp',0],rock:['assets/r99/outdoor/surround-cliff.webp',-1],face:['assets/r99/outdoor/ground-cliff.webp',1]}},
 village:{seed:0x5d8099,/* 합일이 걷힌 뒤 첫 새벽 — 금빛이 도는 풀밭 */tint:[1.16,1.02,.76],hue:.7,topK:3.1,floorK:2.1,hiTop:1.05,loTop:.35,bulge:.45,widen:false,web:false,pillars:false,trees:'living',boulders:1/300,
  decalMix:{near:[[5,2],[6,2]],open:[[5,1],[6,1]]},decalDensity:34,tufts:['assets/r138/props/weed.webp',.11,1/36],
  tex:{floorA:['assets/r118/tiles/meadow.webp',0],floorB:['assets/r118/tiles/garden.webp',0],rock:['assets/r99/outdoor/surround-moss.webp',-1],face:['assets/r99/outdoor/ground-moss.webp',1]}}});
// R1740 5부 — 정본 37 "카이로스 아카데미움에 들어갔다"·38 "층마다 거대한 수문장"·39 "관문마다 내리는 지시"·47 "최초명령 코어 앞에 섰다": 들판과 바위 언덕이 아니라 학교 안·요새 층·모래시계 홀이다 → 제 벽·바닥을 그대로 보인다.
//  방과 길은 손대지 않는다(keepRooms: 방을 부풀리는 R219 를 건너뛰고, 지금까지와 같은 통로 넓히기 R256 만 그대로 둔다).
const KEEP=(seed,kind,o)=>({...DECO(seed,kind),keepRooms:true,widen:true,widenHW:2,widenR:2.3,...o});
if(window.__STORYWORLD_STORY_PLANS_R1740__?.prefs?.().on)Object.assign(ZONES,{kair01:KEEP(0x5d5010,'machine'),kair04:KEEP(0x5d5040,'machine'),kair05:KEEP(0x5d5050,'machine'),restKairo:DECO(0x5d5099,'machine')});
// R1740 4부 — 땅과 언덕 그림만 새로(언덕 모양·통로·씨앗은 예전 그대로): 젖은 풀밭과 흙둑(정본 31 "젖은 풀잎이 붙어 있었다"), 숲길(32), 젖은 모래와 돌담(34 "젖은 모래 해안"), 약초 마당과 담(35).
//  성벽(33 "성의 잔해 뒤편으로 시꺼먼 바다")은 들판이 아니라 쌓은 성벽 위다 → 제 벽·바닥을 그대로 보인다.
if(window.__STORYWORLD_STORY_PLANS_R1740__?.prefs?.().on){const T4=k=>{const q=(n,h)=>['assets/r1740/tiles/'+n+'.webp',h];return{floorA:q(k,0),floorB:q(k+'2',0),rock:q(k+'2',1),face:q(k,1)};},MIX=m=>({near:m.near.filter(q=>q[0]),open:m.open.filter(q=>q[0])}),/* 거미처럼 읽히는 균열(0번)은 뺀다(R810 과 같은 까닭) */G4=(id,k,o)=>({...ZONES[id],bulge:.45,patches:[],uprights:[],tex:T4(k),decalMix:MIX(ZONES[id].decalMix),...o});
 Object.assign(ZONES,{last304:G4('last304','p4n',{tint:[1.02,1.05,.98],hue:.6,topK:2.6,floorK:1.7}),last305:G4('last305','p4o',{tint:[1.04,1.02,.92],hue:.6,topK:2.6,floorK:1.7}),
  last302:G4('last302','p4j',{tint:[1,1.02,1.08],hue:.6,topK:3,floorK:1.7}),last303:G4('last303','p4i',{tint:[1.02,1.03,1],hue:.6,topK:2.9,floorK:1.7}),last301:KEEP(0x5d3010,'machine')});}
// R1740 2부 — 솔로몬의 봉인식(정본 9 "검은 바다 위에 일흔두 개의 형상")·하늘에 서려는 자(16 "여섯 뿔 별"·신호선 일곱 가닥이 모이는 최상층): 흙바위 언덕이 아니라 인장 벽과 물 위, 저택의 최상층이다 → 제 벽·바닥을 그대로 보인다(통로 넓히기 R217·R256 은 그대로 켜 둔다).
if(window.__STORYWORLD_STORY_PLANS_R1740__?.prefs?.().on)Object.assign(ZONES,{ep1b01:KEEP(0x5d1010,'machine'),ep1b08:KEEP(0x5d1080,'machine')});
// R1740 맘몬 두 곳(사용자 2026-12-24 "맘몬맵등 손대지말라고한명령 다 제거하고 개선해줘"): 금고는 제 벽·바닥 그대로 두고 거미처럼 읽히는 균열(0번)만 뺀다. 눈보라 속의 소년은 땅과 언덕 그림만 새로(언덕 모양·통로·씨앗은 예전 그대로).
if(window.__STORYWORLD_STORY_PLANS_R1740__?.prefs?.().on){const q=(n,h)=>['assets/r1740/tiles/'+n+'.webp',h];Object.assign(ZONES,{ep1b06:{...ZONES.ep1b06,decalMix:{near:[[5,3],[6,3]],open:[[5,2],[7,1]]},decalDensity:26},
 ep1b06b:{...ZONES.ep1b06b,bulge:.45,trees:null,patches:[],uprights:[],tint:[.84,1.0,1.26],hue:.95,topK:2.6,floorK:1.35,tex:{floorA:q('p2z',0),floorB:q('p2z2',0),rock:q('p2z2',1),face:q('p2z',1)},decalMix:{near:[[7,1]],open:[[7,.3]]},decalDensity:240}});}
// R1740 1부 — 무너진 성(정본 5 "성 안에는 검은 기둥 일곱 개")·일곱 기둥(6 "기둥에서 나오는 빛")·추락(7 "궁전의 중심부"): 흙바위 언덕이 아니라 성과 궁전 안이다 → 제 벽·바닥을 그대로 보인다(통로 넓히기 R217·R256 은 그대로 켜 둔다).
//  거미동굴·늪·묘지·정원은 땅과 언덕 그림만 새로(언덕 모양·통로·씨앗은 예전 그대로). 병원·거리 다섯 곳은 거미처럼 읽히는 균열(0번)만 뺀다.
if(window.__STORYWORLD_STORY_PLANS_R1740__?.prefs?.().on){const T1=k=>{const q=(n,h)=>['assets/r1740/tiles/'+n+'.webp',h];return{floorA:q(k,0),floorB:q(k+'2',0),rock:q(k+'2',1),face:q(k,1)};},no0=m=>({near:m.near.filter(q=>q[0]),open:m.open.filter(q=>q[0])}),G1=(id,k,o)=>({...ZONES[id],bulge:.45,patches:[],uprights:[],tex:T1(k),decalMix:{near:[[5,2],[6,2],[7,.5]],open:[[5,1],[6,1],[7,.3]]}/* 잔돌만: 검은 얼룩·웅덩이 그림은 새 물·잔디 위에서 구멍처럼 읽혔다 */,decalDensity:24,...o});
 Object.assign(ZONES,{hub:G1('hub','p1m',{bulge:.7,trees:null,tint:[1,1.02,1.05],hue:.95,topK:2.4,floorK:1.7})/* 첫 거점: 궁전의 무너진 흰 회랑 */,dist00:G1('dist00','p1l',{trees:null,tint:[1.02,1.05,.96],hue:.95,topK:2.6,floorK:1.7}),dist01:G1('dist01','p1k',{bulge:1.35,tint:[1.02,1,1.06],hue:.95,topK:2.6,floorK:1.7}),dist02:G1('dist02','p1j',{trees:null,tint:[.98,1.04,1.02],hue:.95,topK:2.6,floorK:1.7}),dist04:G1('dist04','p1h',{tint:[.98,1.02,1.08],hue:.95,topK:2.6,floorK:1.7}),
  dist03:KEEP(0x5d0303,'machine'),dist05:KEEP(0x5d0505,'machine'),dist06:KEEP(0x5d0606,'machine')});
 for(const id of['ep1a08','ep1a09','ep1a09b','ep1a10','ep1a11'])ZONES[id]={...ZONES[id],decalMix:no0(ZONES[id].decalMix)};}
                       // 칸당 거리장 점 수, 맵 바깥 여백(칸)
const TEX={floorA:['assets/r118/tiles/cave.webp',0],floorB:['assets/r118/tiles/sandblack.webp',0],rock:['assets/r99/outdoor/ground-cliff.webp',0],
 face:['assets/r99/outdoor/ground-moss.webp',1],crack:['assets/r106/fx/crack.webp',-1],bones:['assets/r138/props/bones.webp',-1],root:['assets/r138/props/root.webp',-1]};
const solo=()=>{const c=window.__STORYWORLD_COOP_SIM_R62__;return !c?.mode||c.mode()==='off';};

// ---- 결정적 난수·노이즈 -------------------------------------------------------------------------
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function hash2(x,y,s){let h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 const a=hash2(xi,yi,s),b=hash2(xi+1,yi,s),c=hash2(xi,yi+1,s),d=hash2(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const fbm=(x,y,s,o=4)=>{let t=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){t+=a*vnoise(x*f,y*f,s+i*101);n+=a;a*=.5;f*=2.03;}return t/n*2-1;};
// R1709 지역에 들어설 때의 멈춤: 거리장 하나(464×480점)에 모서리 난수를 446만 번 뽑아, 첫 장면이 0.3~0.5초 섰다. 셈하는 순서를 그대로 두고 되풀이만 없앤다(값은 비트까지 같다).
//  fbmRows: 격자 한 줄의 점들이 모서리 난수 두 줄을 나눠 쓴다. row(j)[i] === fbm(px*k+b, py*k, s, o), px=(i+.5)/R-M, py=(j+.5)/R-M. 돌려주는 줄은 다음 줄이 덮어쓴다.
function fbmRows(n,k,b,s,o){const row=new Float64Array(n),oct=[];let a=.5,f=1,sum=0;
 for(let q=0;q<o;q++){const cell=new Int32Array(n),u=new Float64Array(n);let lo=Infinity,hi=-Infinity;
  for(let i=0;i<n;i++){const x=(((i+.5)/R-M)*k+b)*f,c=Math.floor(x),t=x-c;cell[i]=c;u[i]=t*t*(3-2*t);if(c<lo)lo=c;if(c>hi)hi=c;}
  for(let i=0;i<n;i++)cell[i]-=lo;
  oct.push({a,f,s:s+q*101,cell,u,lo,y:NaN,A:new Float64Array(hi-lo+2),B:new Float64Array(hi-lo+2)});sum+=a;a*=.5;f*=2.03;}
 const pick=(line,O,y)=>{for(let c=0;c<line.length;c++)line[c]=hash2(O.lo+c,y,O.s);};
 return j=>{row.fill(0);const py=((j+.5)/R-M)*k;
  for(const O of oct){const y=py*O.f,yi=Math.floor(y),yf=y-yi,v=yf*yf*(3-2*yf);
   if(yi!==O.y){if(yi===O.y+1){const t=O.A;O.A=O.B;O.B=t;}else pick(O.A,O,yi);pick(O.B,O,yi+1);O.y=yi;}
   const {a,cell,u,A,B}=O;for(let i=0;i<n;i++){const c=cell[i],h0=A[c],h1=A[c+1],h2=B[c],h3=B[c+1],w=u[i];row[i]+=a*(h0+(h1-h0)*w+(h2-h0)*v+(h0-h1-h2+h3)*w*v);}}
  for(let i=0;i<n;i++)row[i]=row[i]/sum*2-1;return row;};}
//  hyp: 두 변의 빗변. 크롬의 Math.hypot 과 같은 셈이고, 부를 때마다 배열을 만들지 않는다(사거리 배율을 끼운 R571·R663 도 거치지 않는다).
const hyp=(a,b)=>{a=Math.abs(a);b=Math.abs(b);const m=a>b?a:b;if(!(m>0))return m;a/=m;b/=m;return Math.sqrt(a*a+b*b)*m;};

// ---- 거리장 ------------------------------------------------------------------------------------
// 노드 (i,j) 의 월드 좌표 = ((i+.5)/R - M, (j+.5)/R - M) — 칸 경계에 걸치지 않는 점. 보행 칸 (cx,cy) 는 [cx,cx+1)×[cy,cy+1).
const INF=1e9;
function chamfer(d,GW,GH){const a=1,b=Math.SQRT2;// 두 방향 챔퍼 거리(점 단위)
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=j*GW+i;let v=d[k];if(!v)continue;
  if(i>0)v=Math.min(v,d[k-1]+a);if(j>0){v=Math.min(v,d[k-GW]+a);if(i>0)v=Math.min(v,d[k-GW-1]+b);if(i<GW-1)v=Math.min(v,d[k-GW+1]+b);}d[k]=v;}
 for(let j=GH-1;j>=0;j--)for(let i=GW-1;i>=0;i--){const k=j*GW+i;let v=d[k];if(!v)continue;
  if(i<GW-1)v=Math.min(v,d[k+1]+a);if(j<GH-1){v=Math.min(v,d[k+GW]+a);if(i<GW-1)v=Math.min(v,d[k+GW+1]+b);if(i>0)v=Math.min(v,d[k+GW-1]+b);}d[k]=v;}}
function blur(src,GW,GH){const o=new Float32Array(GW*GH);// 둘레 3×3 평균
 for(let j=0;j<GH;j++){const rim=j===0||j===GH-1;for(let i=0;i<GW;i++){const k=j*GW+i;
  if(!rim&&i>0&&i<GW-1){const a=k-GW,b=k+GW;o[k]=(0+src[a-1]+src[a]+src[a+1]+src[k-1]+src[k]+src[k+1]+src[b-1]+src[b]+src[b+1])/9;continue;}
  let s=0,n=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=GW||jj>=GH)continue;s+=src[jj*GW+ii];n++;}o[k]=s/n;}}return o;}
// 레이아웃만 보고 셀 수 있는 앞부분(칸 지도·벽까지 거리·통로 반폭). 지킬 자리(몹·조형물 위치)는 뒤의 field 가 본다 → 불러오는 화면 동안 미리 세어 둘 수 있다(R1709 warm).
function fieldBase(ex,cfg){
 const W=ex.bounds[2],H=ex.bounds[3],GW=(W+2*M)*R,GH=(H+2*M)*R,N=GW*GH;
 const walk=new Uint8Array((W+2*M)*(H+2*M)),CW=W+2*M;
 for(const c of ex.floorCells||[]){const x=(c.x??c[0])+M,y=(c.y??c[1])+M;if(x>=0&&y>=0&&x<CW&&y<H+2*M)walk[y*CW+x]=1;}
 const inside=new Uint8Array(N);
 for(let j=0;j<GH;j++){const r=Math.floor(j/R)*CW;for(let i=0;i<GW;i++)inside[j*GW+i]=walk[r+Math.floor(i/R)];}
 // 바닥 칸 사이에 선 벽판(미로 칸막이 등)도 바위로 본다 — 원래 벽 그림을 숨기므로 보이지 않는 벽이 생기지 않게. 문 벽은 제외.
 // Authored sin furniture owns its silhouette; its AABB remains in native collision.
 for(const w of ex.walls||[]){if(w.sinFurniture||/door/i.test(String(w.id||'')))continue;
  // 선분이 아닌 상자 벽(기둥·덩어리): AABB 안을 바위로
  if((!w.endpoints||w.endpoints.length!==2)&&Number.isFinite(w.x)&&Number.isFinite(w.y)&&w.width>0&&w.depth>0&&!w.decorative){const hx=w.width/2+.05,hy=w.depth/2+.05;
   for(let j=Math.max(0,Math.floor((w.y-hy+M)*R));j<=Math.min(GH-1,Math.ceil((w.y+hy+M)*R));j++)for(let i=Math.max(0,Math.floor((w.x-hx+M)*R));i<=Math.min(GW-1,Math.ceil((w.x+hx+M)*R));i++){const px=(i+.5)/R-M,py=(j+.5)/R-M;if(Math.abs(px-w.x)<=hx&&Math.abs(py-w.y)<=hy)inside[j*GW+i]=0;}continue;}
  const e=w.endpoints;if(!e||e.length!==2)continue;const [[x0,y0],[x1,y1]]=e,len=Math.hypot(x1-x0,y1-y0);if(!(len>0))continue;
  const ux=(x1-x0)/len,uy=(y1-y0)/len,minx=Math.min(x0,x1)-.4,maxx=Math.max(x0,x1)+.4,miny=Math.min(y0,y1)-.4,maxy=Math.max(y0,y1)+.4;
  for(let j=Math.max(0,Math.floor((miny+M)*R));j<=Math.min(GH-1,Math.ceil((maxy+M)*R));j++)for(let i=Math.max(0,Math.floor((minx+M)*R));i<=Math.min(GW-1,Math.ceil((maxx+M)*R));i++){
   const px=(i+.5)/R-M-x0,py=(j+.5)/R-M-y0,t=px*ux+py*uy;if(t<-.05||t>len+.05)continue;if(Math.abs(px*uy-py*ux)<.3)inside[j*GW+i]=0;}}
 // 벽까지 거리 — 안쪽은 바깥까지, 바깥은 안쪽까지
 const dIn=new Float32Array(N).fill(INF),dOut=new Float32Array(N).fill(INF);
 for(let k=0;k<N;k++){if(inside[k])dOut[k]=0;else dIn[k]=0;}
 chamfer(dIn,GW,GH);chamfer(dOut,GW,GH);
 const raw=new Float32Array(N);for(let k=0;k<N;k++)raw[k]=(inside[k]?(dIn[k]-.5):-(dOut[k]-.5))/R;// 칸 단위 부호 거리(+ = 보행)
 const sm=blur(blur(blur(raw,GW,GH),GW,GH),GW,GH);
 // 통로 반폭: 각 점에서 거리장 기울기(벽 → 안쪽) 방향으로 가운데선(값이 더 오르지 않는 곳)까지 걸어가 그 값을 쓴다.
 //  이웃 최댓값으로 재면 통로 입구에서 옆방 안쪽 값이 섞여 좁은 통로를 넓다고 보고 양쪽 절벽이 통로를 막을 수 있다.
 //  (R1709: 불룩이 없는 실내 지역은 아래 '두껍게'가 묻는 점만 잰다.)
 const S=(x,y)=>{const i=Math.max(0,Math.min(GW-1,Math.round(x))),j=Math.max(0,Math.min(GH-1,Math.round(y)));return sm[j*GW+i];};
 const halfWidth=(i,j,k)=>{if(raw[k]<=0)return 0;if(raw[k]>cfg.bulge+1.4)return 9;let x=i,y=j,v=sm[k],best=raw[k];
  for(let t=0;t<28;t++){const gx=S(x+1,y)-S(x-1,y),gy=S(x,y+1)-S(x,y-1),gl=hyp(gx,gy);if(gl<1e-4)break;const nx=x+gx/gl*.75,ny=y+gy/gl*.75,nv=S(nx,ny);if(nv<=v+1e-4)break;x=nx;y=ny;v=nv;if(nv>best)best=nv;}
  return best;};
 const hw=cfg.bulge>0?new Float32Array(N):null;if(hw)for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=j*GW+i;hw[k]=halfWidth(i,j,k);}
 return {W,H,GW,GH,N,CW,walk,inside,raw,sm,hw,halfWidth};}
function field(ex,cfg,protect){
 const {W,H,GW,GH,N,CW,walk,inside,raw,sm,hw,halfWidth}=takeBase(ex,cfg),f=new Float32Array(N),s=cfg.seed,prot=protect||[];
 const swell=hw&&fbmRows(GW,.2,0,s,3),ripple=fbmRows(GW,.62,0,s+33,2);
 for(let j=0;j<GH;j++){const y=(j+.5)/R-M,n2=ripple(j),n1=hw&&swell(j),near=hw?prot.filter(q=>Math.abs(q[1]-y)<q[2]+1.001):[];
  for(let i=0;i<GW;i++){const k=j*GW+i;let bulge=0;
   // 절벽 불룩: 벽에서 보행 쪽으로만(최대 cfg.bulge 칸). 통로는 2.3칸 이상 남기고, 지켜야 할 자리(입구·문·조형물·몹) 둘레 2.6칸은 건드리지 않는다.
   if(hw){let allow=Math.min(cfg.bulge,Math.max(0,hw[k]-1.15));
    if(allow>0){const x=(i+.5)/R-M;for(const q of near){if(!(Math.abs(q[0]-x)<q[2]+1.001))continue;const dd=hyp(q[0]-x,q[1]-y)-q[2];if(dd<1){allow*=Math.max(0,dd);if(allow<=0)break;}}
     bulge=allow*Math.min(1,Math.max(0,(n1[i]*.5+.5-.2)/.42));}}
   f[k]=Math.min(sm[k]-bulge+.3*(n2[i]*.67),raw[k]);}}// 잔물결 ±0.2칸

 // 얇게 튀어나온 바위 두껍게(사용자 "뜬금없이 얇게 튀어나온 건 일정 두께 이상"): 바위 쪽으로 기울기를 따라 걸어 바위 한가운데 깊이(r)를 재고,
 //  r<THICK/2 이면 둘레를 (THICK/2-r)만큼 바닥 쪽으로 키운다 → 바위 두께가 THICK(1.4칸) 이상. 키운 자리는 이동 판정도 막는다(f<raw).
 {const TH=(cfg.thick??1.4)/2,g=f.slice(),SF=(x,y)=>{const i=Math.max(0,Math.min(GW-1,Math.round(x))),j=Math.max(0,Math.min(GH-1,Math.round(y)));return g[j*GW+i];};
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=j*GW+i,v=g[k];if(v>TH+.15||v<-TH)continue;let x=i,y=j,cur=v,deep=-v;
   for(let t=0;t<16;t++){const gx=SF(x+1,y)-SF(x-1,y),gy=SF(x,y+1)-SF(x,y-1),gl=hyp(gx,gy);if(gl<1e-4)break;const nx=x-gx/gl*.75,ny=y-gy/gl*.75,nv=SF(nx,ny);if(nv>=cur-1e-4)break;x=nx;y=ny;cur=nv;deep=Math.max(deep,-nv);}
   if(deep>0&&deep<TH){let add=(TH-deep)*Math.min(1,Math.max(0,(TH+.15-v)/(TH+.15)));
    if(v>0)add=Math.min(add,Math.max(0,Math.fround(hw?hw[k]:halfWidth(i,j,k))-1.15-(raw[k]-v)));// 바닥 쪽으로 키울 땐 통로 반폭 1.15칸(폭 2.3칸)은 남긴다
    f[k]=Math.min(f[k],v-add);}}}
 // R208 연결 보장(이지 모드 자연 진행에서 dist00 도착 포털 앞 목이 바위 언덕에 막혀 길잡이가 멈춤):
 //  원래 지형(raw)에서 입구로부터 영웅 몸(.27칸)으로 갈 수 있던 점이 바위 언덕(f) 때문에 끊기면, 원래 길(입구에서 그 점까지)을 따라 반경 .75칸만 바닥 깊이 .7까지 되돌린다(바위 모양은 거의 그대로).
 {const OK=.27,starts=[];const add=q=>{if(q&&Number.isFinite(q.x)&&Number.isFinite(q.y))starts.push(q);};add(ex.entry);(ex.starts||[]).forEach(add);for(const q of prot)starts.push({x:q[0],y:q[1]});
  const idx=(x,y)=>{const i=Math.floor((x+M)*R),j=Math.floor((y+M)*R);return i>=0&&j>=0&&i<GW&&j<GH?j*GW+i:-1;};
  const bfs=(arr,par)=>{const seen=new Uint8Array(N),q=new Int32Array(N);let h=0,t=0;for(const st of starts){const k=idx(st.x,st.y);if(k>=0&&arr[k]>=OK&&!seen[k]){seen[k]=1;q[t++]=k;if(par)par[k]=-1;}}
   while(h<t){const k=q[h++],i=k%GW;for(let d=0;d<4;d++){const kk=d===0?(i<GW-1?k+1:-1):d===1?(i>0?k-1:-1):d===2?k+GW:k-GW;if(kk<0||kk>=N||seen[kk]||arr[kk]<OK)continue;seen[kk]=1;if(par)par[kk]=k;q[t++]=kk;}}return seen;};
  const par=new Int32Array(N).fill(-1),nat=bfs(raw,par);let carved=0;
  for(let pass=0;pass<4;pass++){const got=bfs(f,null);let any=false;
   for(let k=0;k<N;k++){if(!nat[k]||got[k]||f[k]<OK)continue;any=true;/* 바위에 덮인 점은 의도된 것 — 아직 걸을 수 있는데 끊긴 주머니만 잇는다 */let c=k,steps=0;
    while(c>=0&&steps++<4000){const ci=c%GW,cj=(c-ci)/GW;for(let dj=-3;dj<=3;dj++)for(let di=-3;di<=3;di++){const ii=ci+di,jj=cj+dj;if(ii<0||jj<0||ii>=GW||jj>=GH||di*di+dj*dj>9)continue;const kk=jj*GW+ii,want=Math.min(raw[kk],.7);if(f[kk]<want){f[kk]=want;carved++;}}
     if(got[c])break;c=par[c];}}
   if(!any)break;}
  // 길찾기는 칸 중심만 .29(+.32 여유)로 묻는다 → 이웃한 두 칸 중심이 모두 길로 보이면 그 사이 직선 위 얇은 바위(잔물결)를 걷어 실제 이동(.27)과 맞춘다.
  const atF=(x,y)=>{const i=Math.max(0,Math.min(GW-1,Math.floor((x+M)*R))),j=Math.max(0,Math.min(GH-1,Math.floor((y+M)*R)));return j*GW+i;};
  const PATH=.61,left=walk.slice();let slivers=0;const CH=H+2*M;const stop=(k,need)=>f[k]<need&&raw[k]-f[k]>.02;/* 판정 감싸기와 같은 조건 */
  for(const c of ex.floorCells||[]){const cx=c.x??c[0],cy=c.y??c[1],gx=cx+M,gy=cy+M;if(!(gx>=0&&gy>=0&&gx<CW&&gy<CH&&left[gy*CW+gx]))continue;left[gy*CW+gx]=0;/* 같은 칸은 한 번만 */const ax=cx+.5,ay=cy+.5;if(stop(atF(ax,ay),PATH)||raw[atF(ax,ay)]<.29)continue;
   for(let d=0;d<4;d++){const dx=d===1?0:1,dy=d===0?0:d===3?-1:1;if(gx+dx>=CW||gy+dy<0||gy+dy>=CH||!walk[(gy+dy)*CW+gx+dx])continue;const bx=ax+dx,by=ay+dy;if(stop(atF(bx,by),PATH)||raw[atF(bx,by)]<.29)continue;
    let bad=false;for(let t=.1;t<.95;t+=.1){const k=atF(ax+dx*t,ay+dy*t);if(stop(k,.34)&&raw[k]>=.3){bad=true;break;}}if(!bad)continue;
    for(let t=0;t<=1.0001;t+=.1){const ci=Math.floor((ax+dx*t+M)*R),cj=Math.floor((ay+dy*t+M)*R);for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const ii=ci+di,jj=cj+dj;if(ii<0||jj<0||ii>=GW||jj>=GH||di*di+dj*dj>4)continue;const kk=jj*GW+ii,want=Math.min(raw[kk],.7);if(f[kk]<want){f[kk]=want;slivers++;}}}}}
  stats.carved=(stats.carved||0)+carved;stats.slivers=(stats.slivers||0)+slivers;}
 // R443 튀어나온 바위 끝 둥글게(사용자 2026-11-09 "모서리같은거 뾰족튀어나온거 쫌 둥글게해서 거슬리지 않게"):
 //  바위 안쪽 심(f<=-RO)에서 RO 칸 안에 들지 못하는 바위 점 = 반지름 RO 원이 들어가지 못하는 뾰족한 끝 → 그 점만 바위에서 뺀다(형태학 열림).
 //  곧은 가장자리·넓은 바위는 그대로, 심이 1.35칸 안에 없는 얇은 칸막이도 그대로(사라지지 않게). 실제 이동 칸(raw)보다 바닥을 넓게 보이게 하지는 않는다
 //  (보이는 바닥 ⊆ 걸을 수 있는 칸 — R204 약속): 불룩·잔물결·두껍게 하기로 생긴 뾰족한 끝만 깎이고, 칸 모서리 자체는 raw 까지만. 끄기 storyworld.r204.cave {round:false}.
 let rounded=0;if(prefs.round!==false){const RO=cfg.roundR??.6,dC=new Float32Array(N).fill(INF);for(let k=0;k<N;k++)if(f[k]<=-RO)dC[k]=0;chamfer(dC,GW,GH);
  for(let k=0;k<N;k++){const v=f[k];if(v>=0||v<-.6||!dC[k])continue;const d=dC[k]/R;if(d<=RO+.03||d>1.35)continue;const want=Math.min(.08,d-RO,raw[k]);if(want>v+.005){f[k]=want;rounded++;}}}
 stats.tipsRounded=(stats.tipsRounded||0)+rounded;
 // R1537 부스러기: 길을 도로 파낸 뒤(R208) 불룩한 바위 끝이 본바위에서 떨어져 통로에 막대처럼 섰다(하늘에 서려는 자 문 옆 .35칸×높이 1.7) → 실제 바위 칸(raw<=0)과 이어지지 않은 덩어리는 둘레 두 점까지 바닥으로.
 let crumbs=0;{const seen=new Uint8Array(N),q=new Int32Array(N);for(let k0=0;k0<N;k0++){if(f[k0]>=0||seen[k0])continue;let h=0,t=0,real=false;seen[k0]=1;q[t++]=k0;
   while(h<t){const k=q[h++],i=k%GW;if(raw[k]<=0)real=true;for(let d=0;d<4;d++){const kk=d===0?(i>0?k-1:-1):d===1?(i<GW-1?k+1:-1):d===2?k-GW:k+GW;if(kk>=0&&kk<N&&!seen[kk]&&f[kk]<0){seen[kk]=1;q[t++]=kk;}}}
   if(real)continue;crumbs++;for(let n=0;n<t;n++){const i=q[n]%GW,j=(q[n]-i)/GW;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=GW||jj>=GH)continue;const kk=jj*GW+ii,want=Math.min(raw[kk],.7);if(raw[kk]>0&&f[kk]<want&&(f[kk]>=0||kk===q[n]))f[kk]=want;}}}}
 stats.crumbs=(stats.crumbs||0)+crumbs;
 let mod=0;for(let k=0;k<N;k++)if(raw[k]>0&&raw[k]-f[k]>.3)mod++;
 let G=f;for(let n=0;n<4;n++)G=blur(G,GW,GH);
 return {W,H,GW,GH,f,raw,inside,walk,CW,G,bulgedCells:Math.round(mod/(R*R)),protect:prot.length};
}
// 불러오는 화면 동안 미리 센 것(warm). 한 칸만 두고, 한 번 쓰면 비운다(거리장이 그 배열을 그대로 가져간다). 그 사이 벽·바닥이 바뀌었으면 버리고 다시 센다.
let early=null;
const baseSig=(ex,cfg)=>{let h=2166136261;const mix=v=>{h=Math.imul(h^v,16777619);};for(const c of ex.floorCells||[]){mix(c.x??c[0]);mix(c.y??c[1]);}
 return JSON.stringify([h,ex.bounds,cfg.bulge,(ex.walls||[]).map(w=>[w.id,w.sinFurniture,w.endpoints,w.x,w.y,w.width,w.depth,w.decorative])]);};
function takeBase(ex,cfg){const e=early?.ex===ex&&early.base?early:null;if(e){const {base,sig}=e;e.base=null;if(sig===baseSig(ex,cfg)){stats.warmUsed=(stats.warmUsed||0)+1;return base;}}return fieldBase(ex,cfg);}
function takeEarly(ex,cfg){const e=early;early=null;if(!e||e.ex===ex&&e.cfg===cfg)return e;e.atlas?.dispose?.();return null;}// 다른 지역 것이면 놓아 준다
const at=(F,a,x,y)=>{const gx=(x+M)*R-.5,gy=(y+M)*R-.5,i=Math.max(0,Math.min(F.GW-2,Math.floor(gx))),j=Math.max(0,Math.min(F.GH-2,Math.floor(gy))),u=Math.min(1,Math.max(0,gx-i)),v=Math.min(1,Math.max(0,gy-j)),k=j*F.GW+i;
 return a[k]*(1-u)*(1-v)+a[k+1]*u*(1-v)+a[k+F.GW]*(1-u)*v+a[k+F.GW+1]*u*v;};
// R443 문 둘레 비우기(사용자 2026-11-09 "보스방 문주변을 깔끔하게해 거슬리지 않게"): 문 둘레 4.5칸 + 문보다 카메라 쪽(+x+y)으로 13칸까지 화면에서 문과 겹치는 띠에는
//  키 큰 장식(마른 나무·세운 돌 경계·종유석·바위 무더기)을 두지 않는다 — 문 앞 7칸 나무가 문을 덮어 가리던 것. 끄기 {round:false} 와 같이 묶음.
function nearDoorR443(F,x,y,tall=false){if(prefs.round===false)return false;for(const d of F.doors||[]){const dx=x-d[0],dy=y-d[1];if(Math.hypot(dx,dy)<4.5)return true;
  if(tall){const fwd=dx+dy,side=Math.abs(dx-dy);if(fwd>0&&fwd<13&&side<(d[2]||3.5)+2)return true;}}return false;}
function rawTop(F,cfg,x,y){const g=at(F,F.G,x,y),gx=at(F,F.G,x+.5,y)-at(F,F.G,x-.5,y),gy=at(F,F.G,x,y+.5)-at(F,F.G,x,y-.5),L=hyp(gx,gy)||1;
 // 기울기는 보행 쪽을 가리킨다. 보행 쪽이 (-x,-y)(카메라에서 먼 쪽)이면 이 대지는 카메라와 통로 사이 → 낮게.
 const front=Math.max(0,(-gx-gy)/(L*Math.SQRT2)),deep=Math.min(1,Math.max(0,(-g-2.5)/2.5));
 const s=Math.max(1-Math.min(1,Math.max(0,(front-.15)/.55)),deep);
 // 윗선이 들쭉날쭉하게: 높이에 비례한 잔물결(대지 윗면과 절벽 윗선이 같은 함수를 써서 이어진다)
 let hh=cfg.loTop+(cfg.hiTop-cfg.loTop)*s;
 // 문 둘레: 문틀(약 2.6) 높이까지 절벽을 올려 문이 바위 사이에 박혀 보이게(1.6칸 안은 문틀 높이, 3.6칸까지 서서히)
 for(const d of F.doors||[]){const dd=hyp(d[0]-x,d[1]-y);if(dd<3.6){const w=dd<1.6?1:1-(dd-1.6)/2;hh=Math.max(hh,hh+(2.55-hh)*w*w);}}
 return hh*(1+.22*fbm(x*1.7,y*1.7,cfg.seed+71,2))+.06*fbm(x*4.1,y*4.1,cfg.seed+5,1);}
// R1537: 카메라는 +x+y 쪽 30° 위에서 내려다본다. 윗면이 뒤(-x-y)로 30° 보다 가파르게 꺼지면 뒷면이라 안 그려져, 앞면만 떨어진 판처럼 서 보였다(하늘에 서려는 자 문 옆 2×2 바위).
//  → 앞쪽 바위 높이에서 BACK_SLOPE(약 24°)로 내려오는 선 아래로는 꺼지지 않게 받친다. 30° 보다 완만해 앞 윗선보다 거의 더 가리지 않는다. 바위 밖(거리장 0 이상)에서 멈춘다.
// 절벽 앞면 윗선: 윗면 판(1칸 격자 삼각형)이 실제로 그리는 높이. 앞면만 정확한 곡선 높이를 쓰면 잔물결이 격자 사이에서 어긋나 문 옆 바위에 검은 틈이 보였다(어느 약초꾼의 죽음).
function rimTop(F,cfg,x,y){const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,b=cornerTop(F,cfg,i+1,j),c=cornerTop(F,cfg,i,j+1);
 if(u+v<=1){const a=cornerTop(F,cfg,i,j);return a+(b-a)*u+(c-a)*v;}const d=cornerTop(F,cfg,i+1,j+1);return d+(c-d)*(1-u)+(b-d)*(1-v);}
// R1709: 칸 모서리 높이는 윗면 판이 한 번씩, 절벽 앞면이 조각마다 예닐곱 번씩 묻고, 그때마다 카메라 쪽 반 칸 자리들을 다시 잰다 → 처음 잰 값을 거리장에 적어 두고 다시 쓴다.
function heights(F,cfg){let t=F.heights;if(!t||t.cfg!==cfg||t.doors!==F.doors){const w=2*(F.W+2*M)+1,h=2*(F.H+2*M)+1;t=F.heights={cfg,doors:F.doors,w,h,raw:new Float64Array(w*h).fill(NaN),top:new Float64Array(w*h).fill(NaN)};}return t;}
function halfTop(F,cfg,x,y){const t=heights(F,cfg),a=(x+M)*2,b=(y+M)*2;if(!(a>=0&&b>=0&&a<t.w&&b<t.h))return rawTop(F,cfg,x,y);const k=b*t.w+a,v=t.raw[k];return v===v?v:(t.raw[k]=rawTop(F,cfg,x,y));}
function cornerTop(F,cfg,x,y){const t=heights(F,cfg),a=(x+M)*2,b=(y+M)*2;if(!(a>=0&&b>=0&&a<t.w&&b<t.h))return topHeight(F,cfg,x,y);const k=b*t.w+a,v=t.top[k];return v===v?v:(t.top[k]=topHeight(F,cfg,x,y,halfTop));}
const BACK_SLOPE=.45;
function topHeight(F,cfg,x,y,raw=rawTop){let h=raw(F,cfg,x,y);const most=Math.max(cfg.hiTop,F.doors?.length?2.55:0)*1.2+.06;
 for(let i=1;i<=12;i++){const drop=BACK_SLOPE*i*.5*Math.SQRT2;if(most-drop<=h)break;const u=x+i*.5,v=y+i*.5;if(at(F,F.f,u,v)>=0)break;const q=raw(F,cfg,u,v)-drop;if(q>h)h=q;}
 return h;}

// ---- 통로 넓히기(사용자 "모든 맵 통로 지금보다 2~3배 넓게" — 이 시범 지역부터) -----------------------------------
// 엔진 충돌은 floorCells(바닥 칸)와 얇은 벽 AABB(walls)뿐이다. 좁은 통로 칸 옆에 바닥 칸을 더하고, 양쪽이 다 바닥이 된 벽판을 빼서
// 새 레이아웃 객체로 바꿔 끼운다(엔진 충돌 색인은 레이아웃 객체마다 새로 만든다) → 충돌·길찾기·몹 배치가 모두 같은 바닥을 쓴다.
//  · 폭 4칸 이하 통로만, 반지름 1.5칸. 문 둘레 3.5칸·맵 가장자리 2칸은 넓히지 않는다(닫힌 문을 돌아가지 못하게).
//  · 다른 통로·방과 새로 이어지는 지름길은 만들지 않는다: 새 칸 둘레 2.3칸 안의 원래 바닥 칸이 모두, 넓히는 칸에서 원래 바닥으로 8걸음 안이어야 한다.
function widen(ex,cfg,doorPts){const W=ex.bounds[2],H=ex.bounds[3],key=(x,y)=>x+','+y,S=new Set((ex.floorCells||[]).map(c=>key(c[0],c[1])));
 const has=(x,y)=>S.has(key(x,y));const dist=new Map();// 칸 단위 체비쇼프 거리(바닥 안쪽 깊이)
 const q=[];for(const c of ex.floorCells){const [x,y]=c;let edge=false;for(let dy=-1;dy<=1&&!edge;dy++)for(let dx=-1;dx<=1;dx++)if(!has(x+dx,y+dy)){edge=true;break;}if(edge){dist.set(key(x,y),1);q.push([x,y]);}}
 for(let h=0;h<q.length;h++){const [x,y]=q[h],d=dist.get(key(x,y));for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const k=key(x+dx,y+dy);if(S.has(k)&&!dist.has(k)){dist.set(k,d+1);q.push([x+dx,y+dy]);}}}
 const hwOf=(x,y)=>{let m=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)m=Math.max(m,dist.get(key(x+dx,y+dy))||0);return m;};
 const nearDoor=(x,y)=>doorPts.some(p=>Math.hypot(p[0]-x-.5,p[1]-y-.5)<(p[2]||3.5));// 문 폭의 절반 + 3칸(넓은 문 끝을 돌아가는 길이 생기지 않게)
 const reach=(sx,sy,lim)=>{const seen=new Map([[key(sx,sy),0]]),qq=[[sx,sy]];for(let h=0;h<qq.length;h++){const [x,y]=qq[h],d=seen.get(key(x,y));if(d>=lim)continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(x+dx,y+dy);if(S.has(k)&&!seen.has(k)){seen.set(k,d+1);qq.push([x+dx,y+dy]);}}}return seen;};
 // 4칸 이상 긴 벽은 그대로 둔다(원래 지도의 큰 벽 — 그 목록·순서를 바꾸지 않는다). 그 바로 뒤 칸은 넓히지 않는다(벽 뒤 1칸 바닥 띠 방지).
 const longEdge=new Set();for(const w of ex.walls||[]){const e=w.endpoints;if(!e||e.length!==2)continue;const [[x0,y0],[x1,y1]]=e;
  if(x0===x1&&Math.abs(y1-y0)>=4)for(let y=Math.min(y0,y1);y<Math.max(y0,y1);y++)longEdge.add('v:'+x0+':'+y);else if(y0===y1&&Math.abs(x1-x0)>=4)for(let x=Math.min(x0,x1);x<Math.max(x0,x1);x++)longEdge.add('h:'+x+':'+y0);}
 const behindLong=(x,y)=>(has(x-1,y)&&longEdge.has('v:'+x+':'+y))||(has(x+1,y)&&longEdge.has('v:'+(x+1)+':'+y))||(has(x,y-1)&&longEdge.has('h:'+x+':'+y))||(has(x,y+1)&&longEdge.has('h:'+x+':'+(y+1)));
 const add=new Set();
 const HW=cfg.widenHW||2,GR=cfg.widenR||1.5,GI=Math.ceil(GR),CK=GR+.8,CI=Math.ceil(CK),RL=Math.ceil(CK*3);
 for(const c of ex.floorCells){const [x,y]=c;if(hwOf(x,y)>HW||nearDoor(x,y))continue;let R8=null;
  for(let dy=-GI;dy<=GI;dy++)for(let dx=-GI;dx<=GI;dx++){if(Math.hypot(dx,dy)>GR)continue;const nx=x+dx,ny=y+dy,k=key(nx,ny);if(S.has(k)||add.has(k))continue;
   if(nx<2||ny<2||nx>W-3||ny>H-3||nearDoor(nx,ny)||behindLong(nx,ny))continue;
   if(GR>1.5){const sx=Math.sign(dx),sy=Math.sign(dy);let thin=false;for(let t=1;t<=2&&!thin;t++)if(has(nx+sx*t,ny+sy*t)||(sx&&sy&&(has(nx+sx*t,ny)||has(nx,ny+sy*t))))thin=true;if(thin)continue;}/* R217: 넓힌 칸 너머 2칸 안에 다른 바닥이 있으면(두 통로 사이 바위 벽) 넓히지 않는다 — 벽이 종잇장처럼 얇아지지 않게 */R8=R8||reach(x,y,RL);let ok=true;
   for(let yy=-CI;yy<=CI&&ok;yy++)for(let xx=-CI;xx<=CI;xx++){if(Math.hypot(xx,yy)>CK)continue;const kk=key(nx+xx,ny+yy);if(S.has(kk)&&!R8.has(kk)){ok=false;break;}}
   if(ok)add.add(k);}}
 // R262: 모서리 둥글게 — 사용자 "모서리부분은 둥글게 깍아서 너무 맵중간중간에 뾰족한부분나와 거슬리지 않도록".
 //  넓힌 뒤 남은 뾰족한 곳(바닥 쪽으로 튀어나온 벽 끝·한 칸 홈 = 상하좌우 바닥 3개 이상, 볼록한 직각 모서리 = 직각 두 바닥 + 그 사이 대각 바닥)을 바닥으로 깎는다. 두 번(2칸 깊이까지).
 //  안전 규칙은 넓히기와 같다(문 둘레·지도 가장자리 2칸·긴 벽 바로 뒤 제외) + 그 칸 둘레 8칸의 바닥이 이미 하나로 이어져 있을 때만(새 지름길·벽 뚫림 없음).
 if(prefs.round!==false){const hasA=(x,y)=>S.has(key(x,y))||add.has(key(x,y)),ring=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
  const simple=(x,y)=>{const idx=[];ring.forEach(([dx,dy],i)=>{if(hasA(x+dx,y+dy))idx.push(i);});if(!idx.length)return false;const seen=new Set([idx[0]]),st=[idx[0]];
   while(st.length){const i=st.pop();for(const j of idx){if(seen.has(j))continue;if(Math.abs(ring[i][0]-ring[j][0])+Math.abs(ring[i][1]-ring[j][1])===1){seen.add(j);st.push(j);}}}return seen.size===idx.length;};
  let rounded=0;for(let pass=0;pass<2;pass++){const cand=new Set();for(const k of [...S,...add]){const [x,y]=k.split(',').map(Number);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])cand.add(key(x+dx,y+dy));}
   for(const k of cand){const [x,y]=k.split(',').map(Number);if(hasA(x,y)||x<2||y<2||x>W-3||y>H-3||nearDoor(x,y)||behindLong(x,y))continue;
    const n=hasA(x,y-1),e=hasA(x+1,y),so=hasA(x,y+1),w=hasA(x-1,y),o=n+e+so+w;
    const convex=(n&&e&&hasA(x+1,y-1))||(e&&so&&hasA(x+1,y+1))||(so&&w&&hasA(x-1,y+1))||(w&&n&&hasA(x-1,y-1));
    if((o>=3||(o===2&&convex))&&simple(x,y)){add.add(k);rounded++;}}}
  stats.rounded=(stats.rounded||0)+rounded;}
 if(!add.size)return null;
 // 벽: 각 벽이 덮는 칸 경계(세로 'v:x:y' = (x-1,y)|(x,y), 가로 'h:x:y' = (x,y-1)|(x,y))를 구한다.
 //  넓힌 칸에 닿는 경계이고 양쪽이 다 바닥이 되면 그 벽을 뺀다 — 원래부터 양쪽이 바닥이던 미로 칸막이는 그대로 둔다. 긴 벽은 덮는 경계가 모두 해당될 때만 뺀다.
 const S2=new Set([...S,...add]),has2=(x,y)=>S2.has(key(x,y)),isAdd=(x,y)=>add.has(key(x,y));
 const edgesOf=w=>{const e=w.endpoints;if(!e||e.length!==2)return null;const [[x0,y0],[x1,y1]]=e,out=[];
  if(x0===x1&&Number.isInteger(x0)&&Number.isInteger(y0)&&Number.isInteger(y1))for(let y=Math.min(y0,y1);y<Math.max(y0,y1);y++)out.push(['v',x0,y,[x0-1,y],[x0,y]]);
  else if(y0===y1&&Number.isInteger(y0)&&Number.isInteger(x0)&&Number.isInteger(x1))for(let x=Math.min(x0,x1);x<Math.max(x0,x1);x++)out.push(['h',x,y0,[x,y0-1],[x,y0]]);
  else return null;return out;};
 let removed=0;const blockedEdge=new Set();
 // 긴 벽은 넓힌 칸에 닿아 열린 경계만 1칸 단위로 잘라 낸다(나머지 구간은 1칸 벽판으로 남김) — 긴 벽 뒤에 1칸짜리 바닥 띠가 생기지 않게.
 const unit=(w,[k,x,y],n)=>k==='v'?{...w,id:w.id+'#'+n,x,y:y+.5,width:w.width??.24,depth:1,endpoints:[[x,y],[x,y+1]],analyticBounds12:[x-.12,y,x+.12,y+1],r204Split:true}
  :{...w,id:w.id+'#'+n,x:x+.5,y,width:1,depth:w.depth??.24,endpoints:[[x,y],[x+1,y]],analyticBounds12:[x,y-.12,x+1,y+.12],r204Split:true};
 const walls=[];for(const w of ex.walls||[]){const es=edgesOf(w);if(!es||!es.length||/door/i.test(String(w.id||''))){walls.push(w);continue;}
  if(es.length>=4){walls.push(w);for(const [k,x,y] of es)blockedEdge.add(k+':'+x+':'+y);continue;}
  const open=es.map(([,, ,a,b])=>has2(...a)&&has2(...b)&&(isAdd(...a)||isAdd(...b)));
  if(open.every(Boolean)){removed++;continue;}
  if(!open.some(Boolean)){walls.push(w);for(const [k,x,y] of es)blockedEdge.add(k+':'+x+':'+y);continue;}
  removed++;es.forEach((e,n)=>{if(open[n])return;walls.push(unit(w,e,n));blockedEdge.add(e[0]+':'+e[1]+':'+e[2]);});}
 // 원래 바닥에서 4방향(남은 벽을 넘지 않고)으로 닿는 추가 칸만 남긴다 — 벽 뒤에 갇힌 조각을 만들지 않는다.
 const edgeKey=(x,y,nx,ny)=>nx!==x?'v:'+Math.max(x,nx)+':'+y:'h:'+x+':'+Math.max(y,ny);
 const reachAdd=new Set(),qq=[...S].map(k=>k.split(',').map(Number)),seenB=new Set(S);
 for(let h=0;h<qq.length;h++){const [x,y]=qq[h];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(seenB.has(k)||!add.has(k)||blockedEdge.has(edgeKey(x,y,nx,ny)))continue;seenB.add(k);reachAdd.add(k);qq.push([nx,ny]);}}
 const dropped=add.size-reachAdd.size;
 // 버린 칸에 닿아 뺐던 벽은 되살린다
 // 버린 칸이 있으면 그 칸에 닿는 열린 경계에 1칸 벽판을 되살린다
 const keepWalls=walls.slice();if(dropped){const dropSet=new Set([...add].filter(k=>!reachAdd.has(k)));let n=0;
  for(const w of ex.walls||[]){const es=edgesOf(w);if(!es||/door/i.test(String(w.id||'')))continue;for(const e of es){const [k,x,y,a,b]=e,ek=k+':'+x+':'+y;if(blockedEdge.has(ek))continue;
    if(dropSet.has(key(...a))||dropSet.has(key(...b))){keepWalls.push(unit(w,e,'r'+(n++)));blockedEdge.add(ek);}}}}
 const floorCells=[...ex.floorCells,...[...reachAdd].map(k=>k.split(',').map(Number))];
 const out={...ex,floorCells,walls:keepWalls,r204Widened:{added:reachAdd.size,dropped,wallsRemoved:removed,before:S.size,after:S.size+reachAdd.size}};Object.defineProperty(out,'r204Source',{value:ex});return out;}
// R443 문 곁 외딴 1칸 기둥 빼기(사용자 2026-11-09 보스방 문 옆 네모 바위 덩어리에 "이것도 없애"): R171 틀은 보스방 문 안쪽(18..19,17..18)에 벽판 4장으로 둘러싼
//  1칸 기둥을 두는데, R204 에서는 두께 1.4칸 네모 바위로 그려져 문 바로 옆에 각진 덩어리로 섰다. 문 둘레 5칸 안에서 사방 8칸이 모두 바닥인 외딴 1칸 상자만
//  골라 벽판 4장을 빼고 그 칸을 바닥으로 더한다(그림과 충돌이 같이 — 보이지 않는 벽이 남지 않게). 문 벽·긴 벽·다른 칸막이는 그대로. 끄기 {round:false}.
function dePillar(ex,src){if(prefs.round===false||!ex?.floorCells)return null;const key=(x,y)=>x+','+y,S=new Set(ex.floorCells.map(c=>key(c.x??c[0],c.y??c[1]))),doors=layoutDoorPoints(src||ex);
 const cellOf=w=>{const e=w.endpoints;if(!e||e.length!==2||/door/i.test(String(w.id||'')))return null;const [[x0,y0],[x1,y1]]=e;if(![x0,y0,x1,y1].every(Number.isInteger))return null;
  if(x0===x1&&Math.abs(y1-y0)===1)return [['v',x0,Math.min(y0,y1)]];if(y0===y1&&Math.abs(x1-x0)===1)return [['h',Math.min(x0,x1),y0]];return null;};
 const edges=new Map();ex.walls.forEach((w,i)=>{const c=cellOf(w);if(c)edges.set(c[0].join(':'),i);});
 const drop=new Set(),addCells=[];
 // R1537: 보스방 가운데(dist03·dist05·ep1b01·ep1b08 의 (10,9))에 벽판이 두 장만 남은 외딴 1칸이 접힌 종이 같은 바위 조각으로 서 있었다.
 //  문까지 6.5칸이고 넓히기가 벽판 둘을 이미 빼서 앞 조건(문 5칸 안·벽판 4장)에 걸리지 않던 것 → 사방 8칸이 바닥인 막힌 칸이면 문 거리·남은 벽판 수와 무관하게 뺀다.
 //  1칸보다 긴 벽이 가장자리에 닿으면(칸막이의 일부) 그대로 둔다.
 const longOn=(cx,cy)=>ex.walls.some(w=>{const e=w.endpoints;if(!e||e.length!==2||cellOf(w))return false;const x0=Math.min(e[0][0],e[1][0]),x1=Math.max(e[0][0],e[1][0]),y0=Math.min(e[0][1],e[1][1]),y1=Math.max(e[0][1],e[1][1]);return x1>=cx&&x0<=cx+1&&y1>=cy&&y0<=cy+1;});
 const cand=new Set();for(const k of S){const [x,y]=k.split(',').map(Number);if(!S.has(key(x+1,y)))cand.add(key(x+1,y));}for(const k of edges.keys()){const [t,x,y]=k.split(':');if(t==='h')cand.add(key(+x,+y));}
 for(const k of cand){const [cx,cy]=k.split(',').map(Number),open=S.has(k);
  const box=['h:'+cx+':'+cy,'h:'+cx+':'+(cy+1),'v:'+cx+':'+cy,'v:'+(cx+1)+':'+cy].filter(b=>edges.has(b));if(open&&box.length<4)continue;
  let ring=true;for(let dy=-1;dy<=1&&ring;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;if(!S.has(key(cx+dx,cy+dy))){ring=false;break;}}if(!ring)continue;
  if(open?!doors.some(d=>Math.hypot(d[0]-cx-.5,d[1]-cy-.5)<5):longOn(cx,cy))continue;
  for(const b of box)drop.add(edges.get(b));if(!S.has(key(cx,cy)))addCells.push([cx,cy]);}
 if(!drop.size&&!addCells.length)return null;const gone=Math.max(addCells.length,Math.ceil(drop.size/4));stats.pillarsRemoved=(stats.pillarsRemoved||0)+gone;
 const out={...ex,floorCells:[...ex.floorCells,...addCells],walls:ex.walls.filter((w,i)=>!drop.has(i)),r204Widened:{...(ex.r204Widened||{added:0,dropped:0,wallsRemoved:0,before:S.size,after:S.size}),pillarsRemoved:gone}};
 if(!ex.r204Source)Object.defineProperty(out,'r204Source',{value:ex});else Object.defineProperty(out,'r204Source',{value:ex.r204Source});return out;}
// R219 실내 넓히기(사용자 2026-11-02 "이동가능한공간이 적고 벽지붕 같은 공간 너무 이질감이 있고 너무 많아서 … 맵 외곽쪽을 벽으로 채워서 여기가 진짜 내부라는 점이 들도록 모든실내맵"):
//  디테일 전용(실내) 지역은 R171 병동 틀(68×70)에서 바닥이 42%뿐이고 나머지가 지붕 덮개였다. 바닥을 둘레로 최대 depth 칸(기본 3) 넓히되
//  ① 길로 먼 두 곳(원래 바닥 위 4방향 길 거리 > 1.5×직선거리+4)이 만나는 자리는 1칸 벽(이음매)으로 남겨 방·구역 구분을 지키고
//  ② 문(R74 doors)·입구 둘레는 그대로, 길 거리를 잴 때 문 선은 넘지 못하게 해(닫힌 문 우회 방지) ③ 맵 가장자리 1칸은 외벽으로 남긴다.
//  벽은 새 바닥 경계를 이어 다시 만들고(원래 양쪽이 바닥이던 칸막이는 유지), 바닥 사각형(floorRects)도 새로 만든다 — 엔진 바닥·벽 덩어리가 같은 지도를 그리게.
function inflate(ex,opt={}){const D=opt.depth??8,MARGIN=opt.margin??1;const [bx0,by0,W,H]=ex.bounds;const key=(x,y)=>x+','+y;
 const S=new Set(ex.floorCells.map(c=>key(c[0],c[1])));const has=(x,y)=>S.has(key(x,y));
 const doors=[];for(const d of ex.worldR74?.doors||[])doors.push([d.x,d.y,Math.max(3.5,(Number(d.width)||0)/2+2.5)]);for(const q of [ex.entry])if(q)doors.push([q.x,q.y,2.5]);
 const nearDoor=(x,y)=>doors.some(([dx,dy,r])=>Math.hypot(dx-x-.5,dy-y-.5)<r);
 // 1) 바닥에서 바깥으로 BFS(8방향) — 가장 가까운 원래 바닥(src)과 깊이
 const src=new Map(),dep=new Map(),q=[];for(const c of ex.floorCells){const k=key(c[0],c[1]);src.set(k,k);dep.set(k,0);q.push([c[0],c[1]]);}
 for(let h=0;h<q.length;h++){const [x,y]=q[h],k=key(x,y),d=dep.get(k);if(d>=D)continue;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy,nk=key(nx,ny);
  if(nx<MARGIN||ny<MARGIN||nx>W-1-MARGIN||ny>H-1-MARGIN||dep.has(nk)||nearDoor(nx,ny))continue;dep.set(nk,d+1);src.set(nk,src.get(k));q.push([nx,ny]);}}
 // 2) 원래 바닥 위 길 거리(4방향) — 필요할 때만, 제한 거리 BFS 를 캐시
 // 문 선을 넘는 이동은 막는다(닫힌 문 너머는 '길로 가깝다'고 보지 않음 — 문 우회 방지)
 const doorCut=new Set();for(const d of ex.worldR74?.doors||[]){const w=Number(d.width)||0,dp=Number(d.depth)||0;if(w>=dp){const y=Math.round(d.y);for(let x=Math.floor(d.x-w/2);x<Math.ceil(d.x+w/2);x++)doorCut.add('h:'+x+':'+y);}else{const x=Math.round(d.x);for(let y=Math.floor(d.y-dp/2);y<Math.ceil(d.y+dp/2);y++)doorCut.add('v:'+x+':'+y);}}
 const cut=(x,y,dx,dy)=>dx?doorCut.has('v:'+(dx>0?x+1:x)+':'+y):doorCut.has('h:'+x+':'+(dy>0?y+1:y));
 const cache=new Map();const pathWithin=(a,b,lim)=>{let m=cache.get(a);if(!m||m.lim<lim){m={lim,seen:new Map([[a,0]])};const qq=[a.split(',').map(Number)];for(let h=0;h<qq.length;h++){const [x,y]=qq[h],d=m.seen.get(key(x,y));if(d>=lim)continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nk=key(x+dx,y+dy);if(S.has(nk)&&!m.seen.has(nk)&&!cut(x,y,dx,dy)){m.seen.set(nk,d+1);qq.push([x+dx,y+dy]);}}}cache.set(a,m);}
  const d=m.seen.get(b);return d!=null&&d<=lim;};
 const close=(a,b)=>{if(a===b)return true;const [ax,ay]=a.split(',').map(Number),[bx,by]=b.split(',').map(Number);const e=Math.hypot(ax-bx,ay-by);return pathWithin(a,b,Math.ceil(1.5*e+4));};
 // 3) 이음매: 이웃 칸의 src 가 길로 먼 곳이면 그 칸은 벽으로 남김
 const add=new Set();
 // R224 방형식(사용자 영상 "실내맵은 이런 느낌 방형식으로", 디아블로·이터널리턴 참고): BFS 대신 방(worldR74.rooms) 직사각형을 한 칸씩 키운다.
 //  · 다른 방과는 1칸 틈(= 벽)을 남기고, 원래 통로가 그 틈을 지나는 곳은 그대로 바닥 → 출입구.
 //  · 문·입구 둘레(nearDoor)와 외벽 여백은 넘지 않고, 원래 바닥은 그 방에서 길로 가까운 것만 먹는다(닫힌 문 우회 방지 — R219 와 같은 기준).
 let roomRects=null;
 if(opt.rooms){const RM=(ex.worldR74?.rooms||[]).filter(r=>Number.isFinite(r.x)&&Number.isFinite(r.y)&&Number(r.width)>=3&&Number(r.depth)>=3).map(r=>{const x0=Math.floor(r.x-r.width/2),y0=Math.floor(r.y-r.depth/2);return {x0,y0,x1:x0+Math.round(r.width),y1:y0+Math.round(r.depth),c:key(Math.floor(r.x),Math.floor(r.y)),id:r.id};}).filter(r=>S.has(r.c));
  const G=opt.exact?0:opt.grow||10,gap=1;const free=(x,y,me)=>x>=MARGIN&&y>=MARGIN&&x<=W-1-MARGIN&&y<=H-1-MARGIN&&!nearDoor(x,y)&&RM.every(o=>o===me||x<o.x0-gap||x>=o.x1+gap||y<o.y0-gap||y>=o.y1+gap)&&(!S.has(key(x,y))||close(me.c,key(x,y)));
  for(let it=0;it<G;it++){let grew=false;for(const r of RM){
   const tryStrip=(cells,apply)=>{if(cells.every(([x,y])=>free(x,y,r))){apply();grew=true;}};
   tryStrip(Array.from({length:r.x1-r.x0},(_,i)=>[r.x0+i,r.y0-1]),()=>r.y0--);
   tryStrip(Array.from({length:r.x1-r.x0},(_,i)=>[r.x0+i,r.y1]),()=>r.y1++);
   tryStrip(Array.from({length:r.y1-r.y0},(_,i)=>[r.x0-1,r.y0+i]),()=>r.x0--);
   tryStrip(Array.from({length:r.y1-r.y0},(_,i)=>[r.x1,r.y0+i]),()=>r.x1++);}if(!grew)break;}
  if(opt.exact)roomRects=opt.exact.map(r=>({...r}));/* R1740: 손으로 그린 평면도는 방을 키우거나 채우지 않고 낮은 벽만 세운다 */
  else{for(const r of RM)for(let y=r.y0;y<r.y1;y++)for(let x=r.x0;x<r.x1;x++){const k=key(x,y);if(!S.has(k))add.add(k);}
  roomRects=RM.map(r=>({id:r.id,x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1}));}stats.roomsR224=(stats.roomsR224||0)+1;}
 else for(const [k,d] of dep){if(d===0)continue;const [x,y]=k.split(',').map(Number),s=src.get(k);let seam=false;
  for(let dy=-1;dy<=1&&!seam;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nk=key(x+dx,y+dy),t=src.get(nk);if(t&&!close(s,t)){seam=true;break;}}
  if(!seam)add.add(k);}
 // 이음매가 대각선으로만 이어지면 새 바닥끼리 대각선으로 붙어 벽이 끊긴다 → 원래 바닥(src)이 서로 먼 두 새 칸이 대각선이면 둘 다 뺀다
 if(!opt.rooms)for(const k of [...add]){const [x,y]=k.split(',').map(Number),s=src.get(k);for(const [dx,dy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const nk=key(x+dx,y+dy);if((add.has(nk)||S.has(nk))&&!close(s,src.get(nk))){add.delete(k);break;}}}
 // 4) 새 바닥에서 원래 바닥으로 4방향으로 이어진 칸만
 const F=new Set(S),qq=[...S].map(k=>k.split(',').map(Number));for(let h=0;h<qq.length;h++){const [x,y]=qq[h];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nk=key(x+dx,y+dy);if(add.has(nk)&&!F.has(nk)){F.add(nk);qq.push([x+dx,y+dy]);}}}
 const fh=(x,y)=>F.has(key(x,y));
 // 5) 벽: 원래 칸막이(양쪽 다 바닥이던 벽)는 남기고, 새 바닥 경계 변을 이어 붙인 벽을 만든다
 const tpl=ex.walls[0]||{};let n=0;const walls=[];
 const mk=(o,x0,y0,x1,y1,h)=>{const hz=y0===y1,len=hz?x1-x0:y1-y0;return {...tpl,id:'r219-wall:'+(n++),x:hz?x0+len/2:x0,y:hz?y0:y0+len/2,width:hz?len:.24,depth:hz?.24:len,height:h||opt.wallH||tpl.height||2.85,angle:0,endpoints:[[x0,y0],[x1,y1]],analyticBounds12:hz?[x0,y0-.12,x1,y0+.12]:[x0-.12,y0,x0+.12,y1],r219:true,...(opt.rooms?{r224Room:true}:{})};};
 // 칸막이: 원래부터 양쪽이 다 바닥이던 벽만(원래 경계벽 바깥이 새 바닥이 된 경우는 칸막이가 아니다 — 남기면 새 바닥을 갈라 놓는다)
 const isPart=w=>{const e=w.endpoints;if(!e)return false;const [[x0,y0],[x1,y1]]=e;if(x0===x1){for(let y=Math.min(y0,y1);y<Math.max(y0,y1);y++)if(!(has(x0-1,y)&&has(x0,y)))return false;return true;}
  if(y0===y1){for(let x=Math.min(x0,x1);x<Math.max(x0,x1);x++)if(!(has(x,y0-1)&&has(x,y0)))return false;return true;}return false;};
 const keepPart=ex.walls.filter(isPart);
 // 남은 칸막이를 막힌 변으로 보고, 원래 바닥에서 몸이 지나갈 수 있는 변으로 닿지 않는 새 칸은 뺀다(엔진 '모든 바닥 칸이 이어짐' 검사와 같은 기준)
 {const blk=new Set();for(const w of keepPart){const [[x0,y0],[x1,y1]]=w.endpoints;if(x0===x1)for(let y=Math.min(y0,y1);y<Math.max(y0,y1);y++)blk.add('v:'+x0+':'+y);else for(let x=Math.min(x0,x1);x<Math.max(x0,x1);x++)blk.add('h:'+x+':'+y0);}
  const edge=(x,y,dx,dy)=>dx?'v:'+(dx>0?x+1:x)+':'+y:'h:'+x+':'+(dy>0?y+1:y);const ok=new Set(S),q3=[...S].map(k=>k.split(',').map(Number));
  for(let h=0;h<q3.length;h++){const [x,y]=q3[h];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nk=key(x+dx,y+dy);if(F.has(nk)&&!ok.has(nk)&&!blk.has(edge(x,y,dx,dy))){ok.add(nk);q3.push([x+dx,y+dy]);}}}
  for(const k of [...F])if(!ok.has(k))F.delete(k);}
 // 가로 변: y 경계, (x,y-1)|(x,y) 중 하나만 바닥
 for(let y=0;y<=H;y++){let run=null;for(let x=0;x<=W;x++){const e=x<W&&(fh(x,y-1)!==fh(x,y));if(e&&run==null)run=x;if(!e&&run!=null){walls.push(mk(tpl,run,y,x,y));run=null;}}}
 for(let x=0;x<=W;x++){let run=null;for(let y=0;y<=H;y++){const e=y<H&&(fh(x-1,y)!==fh(x,y));if(e&&run==null)run=y;if(!e&&run!=null){walls.push(mk(tpl,x,run,x,y));run=null;}}}
 // 6) floorRects: 행 단위 구간 → 같은 구간이 이어지는 행을 묶음
 const rects=[];const open=new Map();for(let y=0;y<=H;y++){const runs=[];let r0=null;for(let x=0;x<=W;x++){const f=x<W&&y<H&&fh(x,y);if(f&&r0==null)r0=x;if(!f&&r0!=null){runs.push(r0+':'+x);r0=null;}}
  const next=new Map();for(const r of runs){const o=open.get(r);if(o){o.depth++;next.set(r,o);}else{const [a,b2]=r.split(':').map(Number);const o2={x:a,y,width:b2-a,depth:1};rects.push(o2);next.set(r,o2);}}open.clear();for(const [k,v] of next)open.set(k,v);}
 const floorCells=[...F].map(k=>k.split(',').map(Number));
 stats.inflated={before:S.size,after:F.size};const out={...ex,floorCells,floorRects:rects,walls:[...walls,...keepPart],r219:{before:S.size,after:F.size,walls:walls.length,kept:keepPart.length}};Object.defineProperty(out,"r219Source",{value:ex});if(roomRects)out.r224Rooms=roomRects;return out;}
// 문·입구 자리: 레이아웃 안의 R74 문(worldR74.doors)·입구·관문, 이름에 door 가 든 벽.
const layoutDoorPoints=L=>{const out=[],pt=(q,rad)=>{if(q&&Number.isFinite(q.x)&&Number.isFinite(q.y))out.push([q.x,q.y,rad||3.5]);};
 for(const d of L.worldR74?.doors||[])pt(d,Math.max(3.5,(Number(d.width)||0)/2+3));for(const q of [L.gate,L.entrance,L.entry])pt(q);for(const w of L.walls||[])if(/door/i.test(String(w.id||'')))pt(w);return out;};
// R171 지도 레이아웃이 처음 방에 붙을 때(꾸미기 전에) 부른다 — 같은 원본 레이아웃에는 늘 같은 결과 객체를 돌려준다(꾸미기·색인이 한 번만).
const widened=new WeakMap();
// R1740: 유기 지형은 칸만 보고 절벽을 그리지만, 제 벽을 보이는 지역(keepRooms)은 엔진이 floorRects·walls 를 그린다 → 통로를 넓힌 뒤 바닥 판과 벽을 새 칸대로 다시 짓는다(칸은 그대로).
//  통로를 넓히다 남은 다섯 칸 이하의 구멍은 바닥으로 메운다(뜻 없는 작은 벽 토막이 방 한가운데 서지 않게).
function plug(L,id){const post=id==='kair10',/* 붕괴 의식장: 검은 모래가 솟는 한 칸 돌기둥(R1300)은 메울 구멍이 아니다 */[bx,by,W,H]=L.bounds,S=new Set(L.floorCells.map(c=>c[0]+','+c[1])),seen=new Set(),add=[];for(const[x,y]of L.floorCells)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k0=(x+a)+','+(y+b);if(S.has(k0)||seen.has(k0))continue;const q=[[x+a,y+b]];let open=false;seen.add(k0);
  // 빈 칸 덩어리를 끝까지 잇는다(도중에 끊으면 큰 바깥 빈터의 끄트머리를 작은 구멍으로 잘못 봐 문 옆을 뚫는다). 맵 밖에 닿으면 구멍이 아니다.
  for(let h=0;h<q.length;h++){const[i0,j0]=q[h];if(i0<bx||j0<by||i0>=bx+W||j0>=by+H){open=true;continue;}for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(i0+i)+','+(j0+j);if(!S.has(k)&&!seen.has(k)){seen.add(k);q.push([i0+i,j0+j]);}}}if(!open&&q.length<=5&&!(post&&q.length===1))add.push(...q);}
 return add.length?grown(L,add,S):L;}
// 새로 난 칸을 바닥에 더하고, 그 칸을 두르던 벽도 함께 뺀다. 남기면 양쪽이 바닥인 칸막이로 읽혀, 보스 방 한가운데에 들어갈 수 없는 네 칸짜리 상자가 선다(dist03·dist05·ep1b01·ep1b08 의 (20,15)).
function grown(L,add,S){const A=new Set(add.map(c=>c[0]+','+c[1])),inner=w=>{const e=w.endpoints;if(e?.length!==2)return false;const[[ax,ay],[ex,ey]]=e,x0=Math.min(ax,ex),x1=Math.max(ax,ex),y0=Math.min(ay,ey),y1=Math.max(ay,ey),v=x0===x1;if(!v&&y0!==y1)return false;let hit=false;
  for(let i=v?y0:x0;i<(v?y1:x1);i++){const p=v?(x0-1)+','+i:i+','+(y0-1),q=v?x0+','+i:i+','+y0;if(!(S.has(p)||A.has(p))||!(S.has(q)||A.has(q)))return false;if(A.has(p)||A.has(q))hit=true;}return hit;};
 return{...L,floorCells:[...L.floorCells,...add],walls:(L.walls||[]).filter(w=>!inner(w))};}
// R1740 톱니 벽 펴기(7분야 심사 권고 12-24): 비스듬한 벽이 한 칸씩 줄줄이 꺾여 톱니로 보이던 곳을 세 칸 안팎의 큰 꺾임(병풍 모양)으로 바꾼다.
//  벽 쪽으로 바닥을 더하기만 한다(방·길은 그대로). 문·입구 둘레와, 펴면 맞은편 바닥과의 벽이 두 칸보다 얇아지는 자리는 손대지 않는다. 더할 칸 목록을 돌려준다.
function teeth(L){const cells=L?.floorCells||[],B=L?.bounds;if(!cells.length||!B)return[];const S=new Set(cells.map(c=>c[0]+','+c[1])),on=(x,y)=>S.has(x+','+y),E=new Map(),edge=(a,b,c,d)=>{const k=a+','+b;(E.get(k)||E.set(k,[]).get(k)).push([c,d]);};
 for(const[x,y]of cells){if(!on(x,y-1))edge(x,y,x+1,y);if(!on(x+1,y))edge(x+1,y,x+1,y+1);if(!on(x,y+1))edge(x+1,y+1,x,y+1);if(!on(x-1,y))edge(x,y+1,x,y);}
 const keep=layoutDoorPoints(L).filter(q=>Number.isFinite(q[2])),X0=B[0]+1,Y0=B[1]+1,X1=B[0]+B[2]-1,Y1=B[1]+B[3]-1,out=new Map();
 // 더할 칸 둘레 바닥에서 열두 걸음 안에 너머 바닥(to)에 모두 닿는가
 const around=(more,to)=>{const D=new Map(),Z=[];for(const[x,y]of more)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+a)+','+(y+b);if(on(x+a,y+b)&&!D.has(k)){D.set(k,0);Z.push([x+a,y+b]);break;}}if(!Z.length)return false;const one=Z[0];D.clear();D.set(one.join(),0);
  const q=[one];for(let i=0;i<q.length;i++){const[x,y]=q[i],d=D.get(x+','+y);if(d>=12)continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+a)+','+(y+b);if(on(x+a,y+b)&&!D.has(k)){D.set(k,d+1);q.push([x+a,y+b]);}}}return to.every(c=>D.has(c.join()));};
 // 꼭짓점 줄 V 를 size(가로+세로) 안팎의 토막으로 끊어, 토막마다 네모를 바닥으로 채운다. left = 못 편 꺾임 수
 const bend=(V,size)=>{const cut=[0],add=[];let left=0;for(let a=0;a<V.length-1;){let b=a+1;while(b<V.length-1&&(Math.min(Math.abs(V[b][0]-V[a][0]),Math.abs(V[b][1]-V[a][1]))<2||Math.abs(V[b][0]-V[a][0])+Math.abs(V[b][1]-V[a][1])<size))b++;cut.push(b);a=b;}
  if(cut.length>2){const[a,b]=cut.slice(-2);if(Math.abs(V[a][0]-V[b][0])+Math.abs(V[a][1]-V[b][1])<size-1)cut.splice(-2,1);}
  for(let j=1;j<cut.length;j++){const[ax,ay]=V[cut[j-1]],[bx,by]=V[cut[j]],x0=Math.min(ax,bx),x1=Math.max(ax,bx),y0=Math.min(ay,by),y1=Math.max(ay,by),more=[];for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(!on(x,y))more.push([x,y]);if(!more.length)continue;
   /* 바깥쪽(벽 쪽) 두 방향: 가는 쪽의 왼편 */const ox=Math.sign(by-ay),oy=-Math.sign(bx-ax),fx=ox>0?x1:x0-1,fy=oy>0?y1:y0-1;let free=x0>=X0&&y0>=Y0&&x1<=X1&&y1<=Y1;const over=[];
   for(let t=0;t<2;t++){for(let x=x0;x<x1;x++)over.push([x,fy+oy*t]);for(let y=y0;y<y1;y++)over.push([fx+ox*t,y]);for(let v=0;v<2;v++)over.push([fx+ox*t,fy+oy*v]);}
   /* 벽 너머에 바닥이 있으면, 이미 몇 걸음 안에 걸어 돌아갈 수 있는 같은 자리(벽 끄트머리)일 때만(그리고 작은 꺾임일 때만) 편다 → 새 지름길이 생기지 않는다 */
   if(free&&over.some(c=>on(c[0],c[1])))free=size<8&&around(more,over.filter(c=>on(c[0],c[1])));
   if(free&&!keep.some(([qx,qy,r])=>more.some(c=>Math.hypot(c[0]+.5-qx,c[1]+.5-qy)<r)))add.push(...more);else left+=cut[j]-cut[j-1];}return{add,left};};
 while(E.size){const k0=E.keys().next().value,g=[];let k=k0,[x,y]=k0.split(',').map(Number),d=null;
  /* 둘레 한 바퀴를 곧은 토막 {x,y(시작), d(방향), n(길이)} 으로. 바닥은 늘 오른편 */
  do{const O=E.get(k);let i=O.length>1&&d?O.findIndex(b=>d[0]*(b[1]-y)-d[1]*(b[0]-x)>0):0;const b=O.splice(Math.max(0,i),1)[0];if(!O.length)E.delete(k);const e=[b[0]-x,b[1]-y],q=g[g.length-1];if(q&&q.d[0]===e[0]&&q.d[1]===e[1])q.n++;else g.push({x,y,d:e,n:1});d=e;[x,y]=b;k=x+','+y;}while(k!==k0&&E.get(k));
  const n=g.length;if(n<6)continue;const at=i=>g[(i%n+n)%n],turn=i=>at(i).d[0]*at(i+1).d[1]-at(i).d[1]*at(i+1).d[0],saw=i=>turn(i)===-turn(i+1)&&Math.max(at(i+1).n,at(i+2).n)<=2,ones=(a,b)=>{let m=0;for(let j=a;j<=b;j++)if(at(j).n===1)m++;return m;};
  let s=0;while(s<n&&saw(s))s++;if(s===n)continue;
  for(let i=s+1,c=0;i<=s+n;i++){if(saw(i)){c++;continue;}if(c>=4&&ones(i-c+1,i+1)>=2){/* 토막 i-c+1 … i+1 이 톱니 한 줄(한 칸짜리가 둘 넘게 섞였다) */
    const V=[];for(let j=i-c+1;j<=i+2;j++)V.push([at(j).x,at(j).y]);
    /* 큰 꺾임(네 칸)부터 해 보고, 벽이 얇아져 다 못 펴는 줄은 세 칸·두 칸짜리 꺾임과 견줘 톱니가 덜 남는 쪽을 쓴다 */
    let best=null;for(const size of[8,6,4]){const r=bend(V,size);if(!best||r.left<best.left)best=r;if(!best.left)break;}
    for(const q of best.add)out.set(q.join(),q);}c=0;}}
 return[...out.values()];}
// 대각선으로 선 얇은 벽 끄트머리 두 곳은 펼 벽이 없다(한두 칸 두께) → 거꾸로 벽을 세 칸 두께로 세운다. {지역:[[x0,y0,x1,y1]…]}
const THICK={dist06:[[28,61,31,65],[26,65,29,70]],ep1b01:[[53,12,56,15],[51,15,54,19]]};
const thicken=(L,id)=>{const R=THICK[id];return R?{...L,floorCells:L.floorCells.filter(([x,y])=>!R.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]))}:L;};
function reshell(L,id){const src=L.r204Source||L,T=[];let P=thicken(plug(L,id),id);for(let i=0;i<3;i++){const t=teeth(P);if(!t.length)break;T.push(...t);P=grown(P,t,new Set(P.floorCells.map(c=>c[0]+','+c[1])));}/* 편 자리 옆에 남은 토막까지 한두 번 더 본다 */
 const out={...inflate(P,{depth:0}),teethR1740:T};Object.defineProperty(out,'r204Source',{value:src});Object.defineProperty(out,'r219Source',{value:src});return out;}
window.__STORYWORLD_LAYOUT_HOOK_R204__=(id,L)=>{try{if(!prefs.on||!solo()||!L?.floorCells?.length||L.r204Widened||L.r219)return null;if(widened.has(L))return widened.get(L);
 if(L.buildingR1740&&L.r1740Rooms){const nx=inflate(L,{depth:1,rooms:true,exact:L.r1740Rooms,wallH:window.__R224_WALLH||1.3});widened.set(L,nx);return nx;}
 if(ZONES[id]?.decorOnly&&!ZONES[id].keepRooms){if(!prefs.inflate)return null;const nx=inflate(L,{depth:ZONES[id].inflateDepth||3,rooms:prefs.rooms!==false,wallH:prefs.rooms!==false?(window.__R224_WALLH||1.3):0});widened.set(L,nx);return nx;}/* R219 */
 if(id==='kair10'){const nx=teeth(L).length?reshell(L,id):null;widened.set(L,nx);return nx;}/* 붕괴 의식장: 제 벽을 그대로 보이는 지역이라 톱니만 편다 */
 if(L.restR1740)return null;/* R1740: 쉼터의 오솔길(세 칸)은 그린 폭 그대로 */
 /* R256(사용자 2026-11-03 "맵통로 전반적으로 더 넓혀주고"): 넓히기를 켠 시범 지역(dist00·dist01)만이 아니라, 유기 지형으로 다시 그린 모든 지역
    (현대·실내 디테일 전용과 첫 거점 hub 은 빼고)에 같은 넓히기를 쓴다. 안전 규칙(문 둘레·가장자리·긴 벽·두 통로 사이 얇은 벽·새 지름길 금지)은 그대로. */
 const allOn=prefs.widenAll!==false&&ZONES[id]&&!ZONES[id].decorOnly&&id!=='hub';
 if(!prefs.widen||!(ZONES[id]?.widen||allOn))return null;
 let nx=widen(L,ZONES[id]?.widen?ZONES[id]:{...ZONES[id],widenR:ZONES[id].widenR||1.5,widenHW:ZONES[id].widenHW||2},layoutDoorPoints(L));nx=dePillar(nx||L,L)||nx;if(nx&&ZONES[id]?.keepRooms)nx=reshell(nx,id);widened.set(L,nx);if(nx)stats.widened=nx.r204Widened;return nx;}catch(e){fail(e);return null;}};

// ---- 게임 쪽 거리장: 이동 판정(blocked)과 렌더러가 같은 것을 쓴다 ------------------------------------
// 첫 렌더 때(몹·조형물이 다 놓인 뒤) 만든다. 만들기 전에는 막는 것도 그리는 것도 없다(Legacy 렌더러도 그대로).
const cache=new WeakMap();
const roomOn=r=>!!(prefs.on&&solo()&&r&&r.layer==='STORY'&&r.towerR1431!==true&&ZONES[r.id]&&r.exploration?.floorCells?.length);/* R1431: 무한의 탑 방(주인 지역 id 를 빌려 쓰는 3D 결투장)에는 바위 언덕·판정을 만들지 않는다 */
// [x,y,반지름]: 입구·문·상자·영웅 2.4칸, 조형물 1.3칸(+자기 반지름), 몹 1.0칸
function protectPoints(r){const out=[],ex=r.exploration,pt=(q,rad)=>{if(q&&Number.isFinite(q.x)&&Number.isFinite(q.y))out.push([q.x,q.y,rad]);};
 for(const q of [ex.entrance,ex.entry,ex.gate])pt(q,1.6);for(const q of r.props||[])pt(q,/door|chest|altar|gate|portal/i.test(String(q.kind||q.id||''))?2.2:.9+(Number(q.radius)||0));
 for(const q of r.enemies||[])pt(q,1.0);for(const d of window.__STORYWORLD_WORLD_R74__?.doors||[])pt(d,2.4);if(typeof player==='object'&&player&&typeof room!=='undefined'&&r===room)pt(player,1.2);return out;}
function fieldFor(r,make=false){const ex=r?.exploration;if(!ex)return null;let F=cache.get(ex);if(F||!make||!roomOn(r))return F||null;
 const t0=performance.now();F=field(ex,ZONES[r.id],protectPoints(r));F.zone=r.id;F.doors=layoutDoorPoints(ex);F.ms=Math.round(performance.now()-t0);cache.set(ex,F);try{window.__STORYWORLD_POLISH_R100__?.resetNav?.();if(typeof room!=='undefined'&&r===room&&typeof route!=='undefined'&&Array.isArray(route)&&route.length)route=[];}catch(_){}/* R208: 거리장이 생기기 전에 잰 길안내 격자·경로는 버린다 */return F;}
// 맵에 들어설 때(로딩 중) 거리장을 미리 계산하고, 게임 시작 뒤 한가할 때 지형 질감을 미리 받아 둔다 → 첫 화면에서 바로 새 지형
/* R208 전환 안정: 지역에 들어간 뒤 2.5초 동안은 화면 흔들림(shake)을 0 으로 둔다 — 로딩 직후 끊긴 프레임 위에 피격·연출 흔들림이 겹치면 크게 흔들려 보였다. */
let calmUntil=0;const calm=()=>{try{if(typeof shake==='number'&&shake>0)shake=0;}catch(_){}if(performance.now()<calmUntil&&typeof requestAnimationFrame==='function')requestAnimationFrame(calm);};
/* R1709 불러오는 화면 동안 미리 세기: 첫 장면 하나가 0.7초 넘게 서던 일 가운데 레이아웃·지역 설정·그림만 보면 되는 것을 지역 그림을 기다리는 동안 해 둔다.
   거리장은 여전히 첫 렌더에서 몹·조형물 자리를 보고 만든다 → 그 전에는 판정도 그림도 바뀌지 않는다. 늦거나 실패하면 build 가 예전처럼 그 자리에서 센다. */
const pause=ms=>new Promise(done=>setTimeout(done,ms||0));
async function warm(id,lay,trip){try{const cfg=ZONES[id];if(!cfg||lay!=='STORY'||!prefs.on||!solo())return;
 while(!loading){if(trip.over)return;await pause(16);}/* 앞선 영상·창이 끝나 엔진이 지역 그림을 부르기 시작할 때까지. 레이아웃은 엔진이 그때 만들어 둔다(여기서 먼저 만들지 않는다) */
 const ex=window.__STORYWORLD_EXPLORATION__?.layout?.(id,lay);if(!ex?.floorCells?.length)return;early?.atlas?.dispose?.();const e=early={ex,cfg,base:null,sig:null,blotches:null,atlas:null};
 const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three,T=r?.T;if(!cfg.decorOnly&&T)primeBake(T,r,cfg);
 if(!cache.has(ex)){e.base=fieldBase(ex,cfg);e.sig=baseSig(ex,cfg);await pause();}
 if(early!==e)return;if(!cfg.decorOnly){e.blotches=blotches((ex.bounds[2]+2*M)*R,(ex.bounds[3]+2*M)*R,cfg.seed);await pause();}
 const {want}=pictures({zone:id},cfg,null),ims=Object.fromEntries(await Promise.all(Object.entries(want).map(async([k,p])=>[k,await p])));
 for(const [n] of [...(cfg.patches||[]),...(cfg.uprights||[])]){if(early!==e)return;bboxOf(ims['org:'+n]);await pause();}
 if(early!==e||!T)return;e.atlas=decalAtlas(T,{spatialResources:new Set()},ims,cfg);stats.warmed=(stats.warmed||0)+1;}catch(_){}}/* 미리 세기의 실패는 build 가 다시 겪고 알린다 */
if(typeof enterRegion==='function'){const en=enterRegion;enterRegion=async function(...a){calmUntil=performance.now()+1e5;calm();let out;const trip={over:false};try{const busy=typeof loading!=='undefined'&&loading,entering=en.apply(this,a);if(!busy)warm(a[0],a[2]?.layer||(typeof layer!=='undefined'?layer:'STORY'),trip);out=await entering;}finally{trip.over=true;calmUntil=performance.now()+2500;}return out;};}/* 지형장은 첫 렌더에서 만든다(전환 직후 미리 만들면 렌더 전 판정까지 바뀜 — 전수 검사 projectile) */
if(typeof setTimeout==='function')setTimeout(()=>{try{
 // On touch devices build() requests the active terrain set when the room is first rendered.
 if(window.__STORYWORLD_MOBILE_R63__?.isMobile?.()||window.matchMedia?.('(pointer:coarse)')?.matches)return;
 const paths=new Set();for(const z of Object.values(ZONES)){for(const [p] of Object.values({...TEX,...(z.tex||{})}))paths.add(p);for(const [n] of [...(z.patches||[]),...(z.uprights||[])])paths.add(orgPath(n));if(z.trees)for(let i=0;i<12;i++)paths.add('assets/r99/outdoor/tree-'+z.trees+'-'+String(i).padStart(2,'0')+'.webp');}
 let i=0;const list=[...paths];const next=()=>{if(i>=list.length)return;loadImg(list[i++]).catch(()=>{}).finally(()=>setTimeout(next,60));};next();}catch(e){fail(e);}},2500);
if(typeof blocked==='function'){const base=blocked;
 blocked=function(x,y,rad=.27,where=(typeof room!=='undefined'?room:null)){if(base.call(this,x,y,rad,where))return true;
  /* R208: 바위 언덕 판정은 몸(반지름 .2 초과: 영웅·몹·길잡이 .29)에만 — 투사체(.08·.18)는 원래처럼 terrainContact153 기준(렌더 시점에 따라 결과가 달라지던 전수 검사 projectile) */
  if(!(rad>.2))return false;
  if(ZONES[where?.id]?.decorOnly)return false;/* R215: 디테일 전용 지역은 판정을 바꾸지 않는다 */
  try{if(prefs.on&&where?.exploration){const F=cache.get(where.exploration);if(F&&roomOn(where)){const fv=at(F,F.f,x,y);
   // 길찾기(findPath·R100·R101)는 칸 중심을 반지름 .29 로 묻고 대각선 모서리 깎기는 보지 않는다 → 새 바위 둘레에선 .32칸 여유를 더해 경로가 바위 가장자리를 스치지 않게 한다(실제 이동 .27 은 그대로).
   const need=rad>=.285&&rad<=.3?rad+.32:rad;if(fv<need&&at(F,F.raw,x,y)-fv>.02){stats.blocks++;return true;}}}}catch(e){fail(e);}return false;};}

// ---- 텍스처 -------------------------------------------------------------------------------------
const imgs=new Map();
function loadImg(p){
 if(imgs.has(p))return imgs.get(p);
 const pending=new Promise((resolve,reject)=>{
  const im=new Image();im.decoding='async';
  im.onload=()=>resolve(im);im.onerror=()=>reject(Error('image failed '+p));im.src=p;
 }).catch(error=>{imgs.delete(p);throw error;});
 imgs.set(p,pending);return pending;
}
function tileTex(T,r,im,half,size=512){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.imageSmoothingQuality='high';
 const w=im.naturalWidth,h=im.naturalHeight,sx=half===1&&w>h?w/2:0,sw=half>=0&&w>h?w/2:w;/* R1537: 정사각 그림에는 '오른쪽 절반'이 없다 — 그림 밖을 읽어 절벽 절반이 새까맣게 나왔다(추락 dist06) */g.drawImage(im,sx,0,sw,h,0,0,size,size);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=Math.min(4,r.renderer?.capabilities?.getMaxAnisotropy?.()||1);r.spatialResources.add(t);return t;}
function blotches(w,h,s){const data=new Uint8Array(w*h*4),broad=fbmRows(w,.11,0,s+7,4),fine=fbmRows(w,.31,9,s+19,3);
 for(let j=0;j<h;j++){const n1=broad(j),n2=fine(j);for(let i=0,k=j*w*4;i<w;i++,k+=4){data[k+1]=Math.round((n1[i]*.5+.5)*255);data[k+2]=Math.round((n2[i]*.5+.5)*255);data[k+3]=255;}}return data;}
function fieldTex(T,r,F,made){const w=F.GW,h=F.GH,data=made||blotches(w,h,ZONES_SEED(F));
 for(let k=0;k<w*h;k++)data[k*4]=Math.max(0,Math.min(255,Math.round((.5+F.f[k]/6)*255)));
 const t=new T.DataTexture(data,w,h,T.RGBAFormat);t.colorSpace=T.NoColorSpace;t.magFilter=t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.flipY=false;t.needsUpdate=true;r.spatialResources.add(t);return t;}
let SEED=1;const ZONES_SEED=()=>SEED;

// 거미줄·잔돌 데칼(직접 그린 보조 자산) + 기존 균열·뼈·뿌리 그림을 한 장(1024×512, 4×2 칸)에 모은다.
function decalAtlas(T,r,ims,cfg){const c=document.createElement('canvas');c.width=1024;c.height=768;/* R212: 4×3 칸(8~11 추가) */const g=c.getContext('2d');const rnd=rng(cfg.seed^0x77);
 const put=(im,k)=>{const x=(k%4)*256,y=Math.floor(k/4)*256;const w=im.naturalWidth,h=im.naturalHeight,s=Math.min(236/w,236/h);g.drawImage(im.__c||im,x+128-w*s/2,y+128-h*s/2,w*s,h*s);};
 // r106 균열은 원래 하얗게 빛나는 효과 그림 → 바닥 균열로 쓰도록 어둡게(밝기 반전에 가깝게 눌러) 칠한다
 {const c2=document.createElement('canvas');c2.width=ims.crack.naturalWidth;c2.height=ims.crack.naturalHeight;const g2=c2.getContext('2d',{willReadFrequently:true});/* R851: 되읽는 캔버스는 CPU 캔버스로(GPU 동기화 멈춤) */g2.drawImage(ims.crack,0,0);const id=g2.getImageData(0,0,c2.width,c2.height),d=id.data;
  for(let i=0;i<d.length;i+=4){d[i]=26;d[i+1]=20;d[i+2]=16;d[i+3]=Math.min(255,d[i+3]*.85);}g2.putImageData(id,0,0);put({naturalWidth:c2.width,naturalHeight:c2.height,__c:c2},0);}
 put(ims.bones,1);put(ims.root,2);
 // 3: 거미줄(모서리형) 4: 거미줄(둥근형)
 const web=(ox,oy,corner)=>{g.save();g.translate(ox,oy);g.strokeStyle='rgba(222,214,200,.55)';g.lineWidth=1.1;const n=corner?7:11,ang=corner?Math.PI/2:Math.PI*2,R0=corner?236:118,cx=corner?6:128,cy=corner?6:128;
  const spokes=[];for(let i=0;i<n;i++){const a=(corner?0:0)+ang*(i+(corner?.0:.0))/(corner?n-1:n)+(rnd()-.5)*.12;spokes.push(a);g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*R0,cy+Math.sin(a)*R0);g.stroke();}
  for(let ring=1;ring<=9;ring++){const rr=R0*ring/10*(0.95+rnd()*.1);g.beginPath();spokes.forEach((a,i)=>{const q=rr*(0.92+rnd()*.12),x=cx+Math.cos(a)*q,y=cy+Math.sin(a)*q;if(!i)g.moveTo(x,y);else g.quadraticCurveTo(cx+Math.cos(a-.06)*q*.93,cy+Math.sin(a-.06)*q*.93,x,y);});if(!corner)g.closePath();g.stroke();}
  g.restore();};
 web(768,0,true);web(0,256,false);
 // 5,6,7: 잔돌 무더기(크기 다르게) — 어두운 흙색 작은 돌
 for(const [k,n,sz] of [[5,22,16],[6,40,10],[7,9,30]]){const ox=(k%4)*256,oy=Math.floor(k/4)*256;for(let i=0;i<n;i++){const a=rnd()*Math.PI*2,d=Math.sqrt(rnd())*90,x=ox+128+Math.cos(a)*d,y=oy+128+Math.sin(a)*d*.8,s=sz*(.5+rnd());
   const gr=g.createRadialGradient(x-s*.25,y-s*.3,s*.1,x,y,s);gr.addColorStop(0,'rgba(150,132,110,1)');gr.addColorStop(.7,'rgba(78,66,54,1)');gr.addColorStop(1,'rgba(30,24,20,0)');
   g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(x+s*.25,y+s*.3,s*.9,s*.5,0,0,Math.PI*2);g.fill();
   g.fillStyle=gr;g.beginPath();const m=6+Math.floor(rnd()*3);for(let q=0;q<m;q++){const aa=q/m*Math.PI*2,rr=s*(.7+rnd()*.35);const px=x+Math.cos(aa)*rr,py=y+Math.sin(aa)*rr*.75;q?g.lineTo(px,py):g.moveTo(px,py);}g.closePath();g.fill();}}
 // R212 8: 땅에 떨어진 쇠사슬(r138, 성) 9: 물결(r138 ripple, 늪 웅덩이 위) 10: 늪 웅덩이(검푸른 물·젖은 가장자리) 11: 이끼 얼룩
 if(ims.chain)put(ims.chain,8);
 if(ims.ripple){const c3=document.createElement('canvas');c3.width=ims.ripple.naturalWidth;c3.height=ims.ripple.naturalHeight;const g3=c3.getContext('2d',{willReadFrequently:true});g3.drawImage(ims.ripple,0,0);const id=g3.getImageData(0,0,c3.width,c3.height),d=id.data;
  for(let i=0;i<d.length;i+=4){d[i]=Math.min(255,d[i]*.55+20);d[i+1]=Math.min(255,d[i+1]*.62+24);d[i+2]=Math.min(255,d[i+2]*.6+22);d[i+3]=d[i+3]*.55;}g3.putImageData(id,0,0);put({naturalWidth:c3.width,naturalHeight:c3.height,__c:c3},9);}
 // R1537: 실내·현대(decorOnly) 바닥에서는 늪 웅덩이가 새까만 타원 구멍처럼 보였다(옥상의 순환·새빛호텔·고서진 등) → 따로 칠해 한 번에 옅게 얹는 물 자국으로. 늪·동굴은 그대로.
 {const ox=2*256,oy=2*256,atlas=g;let c4=null;if(cfg.decorOnly){c4=document.createElement('canvas');c4.width=c4.height=256;}{const g=c4?c4.getContext('2d'):atlas;if(c4)g.translate(-ox,-oy);for(let i=0;i<5;i++){const x=ox+128+(rnd()-.5)*70,y=oy+128+(rnd()-.5)*40,rx=40+rnd()*50,ry=rx*(.45+rnd()*.2);
   const gr=g.createRadialGradient(x,y,rx*.1,x,y,rx);gr.addColorStop(0,'rgba(44,58,54,.9)');gr.addColorStop(.55,'rgba(30,40,34,.86)');gr.addColorStop(.86,'rgba(50,54,36,.55)');/* 탁한 늪물(검은 구멍처럼 보이지 않게) */gr.addColorStop(1,'rgba(40,36,24,0)');
   g.fillStyle=gr;g.beginPath();g.ellipse(x,y,rx,ry,(rnd()-.5)*.6,0,Math.PI*2);g.fill();}
  for(const [a,w,al] of [[.0,3,.32],[.5,1.6,.22]]){g.strokeStyle='rgba(176,196,190,'+al+')';g.lineWidth=w;g.beginPath();g.ellipse(ox+116+a*20,oy+118+a*8,50-a*14,17-a*5,-.2,Math.PI*1.08,Math.PI*1.8);g.stroke();}/* 물 같은 반사 띠 */}
  if(c4){atlas.save();atlas.globalAlpha=.4;atlas.drawImage(c4,ox,oy);atlas.restore();}}
 {const ox=3*256,oy=2*256;for(let i=0;i<60;i++){const a=rnd()*Math.PI*2,d=Math.sqrt(rnd())*96,x=ox+128+Math.cos(a)*d,y=oy+128+Math.sin(a)*d*.75,s=6+rnd()*16;
   const gr=g.createRadialGradient(x,y,1,x,y,s);gr.addColorStop(0,'rgba(78,96,46,.7)');gr.addColorStop(1,'rgba(40,52,24,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,s,0,Math.PI*2);g.fill();}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;r.spatialResources.add(t);return t;}

// ---- 셰이더 조각 --------------------------------------------------------------------------------
const NOISE_GLSL=`
float r204h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec4 r204tex(sampler2D t,vec2 w,float sc,float rot,vec2 off){float c=cos(rot),s=sin(rot);vec2 q=mat2(c,-s,s,c)*w*sc+off;return texture2D(t,q);}
`;
function cutaway(shader,uniforms){// 영웅 앞의 조각만 성글게 지운다(화면 거리 + 카메라 쪽 깊이)
 shader.uniforms.r204Hero=uniforms.r204Hero;shader.uniforms.r204Aspect=uniforms.r204Aspect;shader.uniforms.r204Back=uniforms.r204Back;// R1537: 영웅 뒤쪽(-x·-y) 바위 경계 — 그 너머 조각은 영웅을 가리지 않으므로 지우지 않는다
 shader.vertexShader='varying vec4 r204Clip;varying vec3 r204CutP;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nr204Clip=gl_Position;r204CutP=(modelMatrix*vec4(transformed,1.0)).xyz;');
 shader.fragmentShader='varying vec4 r204Clip;varying vec3 r204CutP;\nuniform vec2 r204Back;uniform vec4 r204Hero;\nuniform float r204Aspect;\n'+shader.fragmentShader.replace('void main() {','void main() {\n{vec2 nd=r204Clip.xy/r204Clip.w-r204Hero.xy;nd.x*=r204Aspect;float dz=r204Clip.z/r204Clip.w;float dd=length(nd);\n if(r204Hero.w>0.5&&dz<r204Hero.z-0.002&&dd<0.2&&r204CutP.x>r204Back.x&&r204CutP.z>r204Back.y){float keep=smoothstep(0.13,0.2,dd);if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(0.06711056,0.00583715))))>=keep)discard;}}');}

// R443 영웅 아래(카메라 쪽) 언덕 높낮이 — 사용자 2026-11-09 "언덕이 영웅 위에 있으면 높낮이 구분되는데 언덕이 영웅 아래에 있으면 구분이 안됨".
//  카메라는 남동(+x+y)에서 내려다본다. 뒤쪽 대지는 절벽면이 카메라를 보지만, 카메라 쪽 대지는 절벽면이 대지 뒤로 숨어 윗면만 보이고 윗면 밝기가 바닥과 비슷했다.
//  · 바닥(굽기 1회): 바로 카메라 쪽(+0.55칸)에 바위가 있는 바닥 가장자리에 어두운 낙차 그늘 띠(약 1칸) — 숨은 절벽 밑 그늘.
//  · 대지 윗면: 보행 쪽이 뒤(-x-y)에 있는 카메라 쪽 대지만, 가장자리에 밝은 입술선(약 0.2칸) + 그 안 윗면은 한 단 어둡고 차게.
//  → 바닥 → 그늘 띠 → 밝은 입술 → 어두운 윗면 순서로 값이 끊겨 턱이 읽힌다. 형태·충돌·높이·메시·텍스처 수는 그대로(윗면 셰이더 질감 2회 추가 읽기).
//  · R100 야외 덮개(r100-hedge-top)도 숨긴다: 원래 산울타리 벽 사이를 벽 높이(1.1·0.95)의 평평한 이끼판으로 덮는데, R204 가 그 벽을 숨기고 유기 대지를 그리는
//    지역에서는 옆면 없는 평판만 남아 카메라 쪽 낮은 대지(0.4)를 통째로 덮었다 — 영웅 아래 언덕이 '칸 모양 평판'으로 보여 높낮이·모서리가 읽히지 않던 직접 원인.
//    (실내·디테일 전용 지역은 R220 이 이미 숨김. 지역을 나가면 restoreNative 가 되돌린다.)
//  끄기 storyworld.r204.cave {edge:false}.
const EDGE_GROUND=()=>prefs.edge===false?'':`float r443f=(texture2D(r204Field,fu+vec2(0.55,0.55)/r204Span).r-0.5)*6.0;
   col*=1.0-0.5*(1.0-smoothstep(-0.7,0.05,r443f))*(1.0-smoothstep(0.1,1.15,fv));`;
const EDGE_TOP=()=>prefs.edge===false?'':`float r443b=(texture2D(r204Field,fu-vec2(0.6,0.6)/r204Span).r-0.5)*6.0,r443a=(texture2D(r204Field,fu+vec2(0.6,0.6)/r204Span).r-0.5)*6.0;
   float r443k=smoothstep(0.2,0.75,r443b-r443a),r443l=smoothstep(-0.24,-0.05,fv);
   col*=mix(vec3(1.0),vec3(0.7,0.72,0.76),r443k*(1.0-r443l));
   col*=mix(vec3(0.62,0.65,0.72),vec3(1.0),max(smoothstep(-0.42,-0.1,fv),r443k));// R1525: 뒤쪽·옆 대지 윗면도 안쪽은 한 단 어둡고 차게 — 바닥과 밝기가 같아 바위 덩어리가 '잘린 판'으로 읽히던 것
   col+=r443k*smoothstep(-0.3,-0.06,fv)*(vec3(0.1,0.095,0.085)*r204Tint+col*0.45);`;
function groundMaterial(T,r,F,tx,cfg,U,roof){const m=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{r204Field:{value:tx.field},r204A:{value:tx.floorA},r204B:{value:tx.floorB},r204C:{value:tx.rock},r204Min:{value:new T.Vector2(-M,-M)},r204Span:{value:new T.Vector2(F.W+2*M,F.H+2*M)},r204Tint:{value:new T.Vector3(...cfg.tint)},r204FloorK:{value:cfg.floorK??.92},r204BGain:{value:cfg.floorBGain??2.2}});
  sh.vertexShader='varying vec2 r204W;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nr204W=(modelMatrix*vec4(transformed,1.0)).xz;');
  sh.fragmentShader='varying vec2 r204W;\nuniform sampler2D r204Field,r204A,r204B,r204C;uniform vec2 r204Min,r204Span;uniform vec3 r204Tint;uniform float r204FloorK;uniform float r204BGain;\n'+NOISE_GLSL+sh.fragmentShader.replace('#include <map_fragment>',`
   vec2 fu=(r204W-r204Min)/r204Span;vec4 fd=texture2D(r204Field,fu);float fv=(fd.r-0.5)*6.0;
   vec4 a1=r204tex(r204A,r204W,0.21,0.0,vec2(0.0)),a2=r204tex(r204A,r204W,0.137,1.1,vec2(0.37,0.11));vec3 ta=mix(a1.rgb,a2.rgb,smoothstep(0.35,0.65,fd.b));
   vec3 tb=r204tex(r204B,r204W,0.17+0.05*fd.b,0.6,vec2(0.0)).rgb*r204BGain;
   vec3 tc=r204tex(r204C,r204W,0.12+0.07*fd.g,1.9,vec2(0.2,0.7)).rgb;float lc=dot(tc,vec3(0.3,0.59,0.11));tc=vec3(lc)*1.25;
   float wB=smoothstep(0.42,0.62,fd.g),wC=smoothstep(0.55,0.75,fd.b)*(1.0-wB*0.5);
   vec3 col=mix(mix(ta,tb,wB),tc,wC*0.75);
   ${roof?'if('+keepDeckGLSL(roof,'r204W')+') col=ta*vec3(0.90,0.95,1.06);':''}
   float lum=dot(col,vec3(0.3,0.59,0.11));col=mix(vec3(lum)*r204Tint,col*r204Tint,${(cfg.hue??.35).toFixed(2)})*r204FloorK;
   float fl=(texture2D(r204Field,fu+vec2(-0.55,-0.55)/r204Span).r-0.5)*6.0;
   float ao=mix(0.3,1.0,smoothstep(-0.05,1.4,fv))*mix(0.62,1.0,smoothstep(0.0,1.8,fl));col*=ao;
   ${EDGE_GROUND()}
   diffuseColor.rgb*=col;`);};
 m.customProgramCacheKey=()=>'r204-ground-v1'+(prefs.edge!==false?'-r443':'')+(roof?JSON.stringify(roof):'')+(cfg.hue!=null?'-h'+cfg.hue:'');return m;}

function topMaterial(T,r,F,tx,cfg,U){const m=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{r204TopK:{value:cfg.topK??2.5},r204Field:{value:tx.field},r204C:{value:tx.rock},r204Min:{value:new T.Vector2(-M,-M)},r204Span:{value:new T.Vector2(F.W+2*M,F.H+2*M)},r204Tint:{value:new T.Vector3(...cfg.tint)}});
  sh.vertexShader='varying vec2 r204W;varying float r204Y;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 r204wp=modelMatrix*vec4(transformed,1.0);r204W=r204wp.xz;r204Y=r204wp.y;');
  sh.fragmentShader='varying vec2 r204W;varying float r204Y;\nuniform sampler2D r204Field,r204C;uniform vec2 r204Min,r204Span;uniform vec3 r204Tint;uniform float r204TopK;\n'+NOISE_GLSL+sh.fragmentShader.replace('#include <map_fragment>',`
   vec2 fu=(r204W-r204Min)/r204Span;vec4 fd=texture2D(r204Field,fu);float fv=(fd.r-0.5)*6.0;if(fv>0.0)discard;
   vec4 c1=r204tex(r204C,r204W,0.16,0.4,vec2(0.0)),c2=r204tex(r204C,r204W,0.27,2.0,vec2(0.3,0.6));vec3 tc=mix(c1.rgb,c2.rgb,fd.g);float lc=dot(tc,vec3(0.3,0.59,0.11));
   vec3 col=vec3(lc)*r204Tint*r204TopK;float rim=smoothstep(-0.32,-0.04,fv);col*=mix(0.66,1.0,smoothstep(0.3,1.6,r204Y))*(1.0+rim*0.55);col*=mix(0.55,1.0,fd.b);
   col*=mix(1.0,0.42,smoothstep(0.4,4.5,-fv));// 통로에서 먼 바위일수록 어둡게(깊이감·통로 가독성)
   col*=1.0-0.28*smoothstep(-0.55,-0.3,fv)*(1.0-smoothstep(-0.3,-0.12,fv));// 가장자리 바로 안쪽 어두운 균열 띠 → 밝은 입술과 대비
   ${EDGE_TOP()}
   diffuseColor.rgb*=col;`);};
 m.customProgramCacheKey=()=>'r204-top-v1'+(prefs.edge!==false?'-r443':'')+'-r1525';return m;}

function faceMaterial(T,r,tx,cfg,lip=false){const m=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,vertexColors:true});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{r204F:{value:tx.face},r204Tint:{value:new T.Vector3(...cfg.tint.map(v=>v*(cfg.faceK??1)))}});
  sh.vertexShader='varying vec3 r204P;varying float r204Rel;\n'+(lip?'attribute float r204top;\n':'')+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nr204P=(modelMatrix*vec4(transformed,1.0)).xyz;r204Rel='+(lip?'clamp(r204P.y/max(0.2,r204top),0.0,1.0)':'0.5')+';');
  sh.fragmentShader='varying vec3 r204P;varying float r204Rel;\nuniform sampler2D r204F;uniform vec3 r204Tint;\n'+NOISE_GLSL+sh.fragmentShader.replace('#include <map_fragment>',`
   vec2 q=vec2((r204P.x-r204P.z)*0.19,r204P.y*0.26+(r204P.x+r204P.z)*0.03);vec3 t1=texture2D(r204F,q).rgb,t2=texture2D(r204F,q*0.61+vec2(0.31,0.17)).rgb;vec3 tc=mix(t1,t2,0.4);
   float lc=dot(tc,vec3(0.3,0.59,0.11));float st=0.82+0.3*fract(sin(floor((r204P.x-r204P.z)*3.1)*12.9898)*43758.5);vec3 col=vec3(lc)*r204Tint*2.1*st;col*=mix(0.3,1.0,smoothstep(0.0,1.3,r204P.y));
   col*=1.0+0.5*smoothstep(0.86,1.0,r204Rel)-0.18*smoothstep(0.55,0.8,r204Rel)*(1.0-smoothstep(0.8,0.9,r204Rel));// 윗가장자리 밝은 입술·그 아래 그늘 띠
   diffuseColor.rgb*=col;`);};
 m.customProgramCacheKey=()=>'r204-face-v2'+(lip?'-lip':'');return m;}

// ---- 바닥 굽기: 질감 3종 혼합·접촉 그림자를 진입할 때 한 번만 렌더 타깃(칸당 16px)에 굽는다 ----------------------
// 매 프레임은 구운 그림 1장 + 잔결(거미동굴 바닥 질감) 1장만 읽는다 — 모바일 채움 비용을 줄인다.
const BAKE_PPU=16;
function bakeGround(T,r,F,bakeMat,detail,cfg,roof,field){const sw=F.W+2*M,sh=F.H+2*M,rt=new T.WebGLRenderTarget(sw*BAKE_PPU,sh*BAKE_PPU,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,colorSpace:T.SRGBColorSpace});
 const geo=groundMesh(T,F),scene=new T.Scene(),cam=new T.OrthographicCamera(-sw/2,sw/2,sh/2,-sh/2,-10,10);scene.add(new T.Mesh(geo,bakeMat));
 cam.up.set(0,0,-1);cam.position.set(F.W/2,5,F.H/2);cam.lookAt(F.W/2,0,F.H/2);cam.updateMatrixWorld();cam.updateProjectionMatrix();
 const prev=r.renderer.getRenderTarget();r.renderer.setRenderTarget(rt);r.renderer.render(scene,cam);r.renderer.setRenderTarget(prev);geo.dispose();bakeMat.dispose();
 r.spatialResources.add(rt);
 const m=new T.MeshBasicMaterial({map:rt.texture,toneMapped:false});
 m.onBeforeCompile=sh2=>{sh2.uniforms.r204D={value:detail};
  if(roof){sh2.uniforms.swRoofField={value:field};sh2.uniforms.swRoofSpan={value:new T.Vector2(sw,sh)};}sh2.vertexShader='varying vec2 r204W;\n'+sh2.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nr204W=(modelMatrix*vec4(transformed,1.0)).xz;');
  const mask=roof?'if('+keepVoidGLSL(roof,'r204W')+'&&texture2D(swRoofField,(r204W+'+M.toFixed(1)+')/swRoofSpan).r<0.5) discard;\n':'';
  const uniforms=roof?'uniform sampler2D swRoofField;uniform vec2 swRoofSpan;\n':'';
  sh2.fragmentShader='varying vec2 r204W;\nuniform sampler2D r204D;\n'+uniforms+sh2.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+mask+'float r204d=dot(texture2D(r204D,r204W*0.47).rgb,vec3(0.33));diffuseColor.rgb*=clamp(0.55+r204d*1.05,0.6,1.35);');};
 m.customProgramCacheKey=()=>'r204-ground-baked-v1'+(roof?JSON.stringify(roof):'');return m;}

// 굽기 셰이더는 굽는 그 자리에서 다 만들어질 때까지 화면을 세운다 → 불러오는 화면에서 같은 셰이더를 만들기 시작해 두고 버리지 않는다(다음 지역도 이어 쓴다).
function primeBake(T,r,cfg){const gl=r.renderer;if(r.__r204Prime||typeof gl?.compile!=='function')return;r.__r204Prime=true;
 const px=new T.DataTexture(new Uint8Array(4),1,1),rt=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),scene=new T.Scene();
 scene.add(new T.Mesh(new T.PlaneGeometry(1,1),groundMaterial(T,r,{W:1,H:1},{field:px,floorA:px,floorB:px,rock:px},cfg)));
 const prev=gl.getRenderTarget();gl.setRenderTarget(rt);try{gl.compile(scene,new T.OrthographicCamera());}finally{gl.setRenderTarget(prev);rt.dispose();}}

// ---- 기하 ---------------------------------------------------------------------------------------
function groundMesh(T,F){const g=new T.PlaneGeometry(F.W+2*M,F.H+2*M,1,1);g.rotateX(-Math.PI/2);g.translate(F.W/2,0,F.H/2);return g;}
function topMesh(T,F,cfg,roof){// 칸당 1점 격자, 보행 쪽(f>0)은 셰이더가 버린다. 경계 근처는 거리장 0 근방이라 높이가 이어진다.
 const nx=F.W+2*M+1,ny=F.H+2*M+1,pos=new Float32Array(nx*ny*3),idx=[];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=i-M,y=j-M,k=(j*nx+i)*3;pos[k]=x;pos[k+1]=cornerTop(F,cfg,x,y);pos[k+2]=y;}
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){if(keepVoid(roof,i-M+.5,j-M+.5))continue;const a=j*nx+i,b=a+1,c=a+nx,d=c+1;
  // 전부 보행 칸 한가운데면(네 점 모두 f>0.6) 삼각형을 만들지 않는다
  // 이 칸 안 거리장 점이 모두 보행 쪽으로 넉넉하면(>0.25) 삼각형을 만들지 않는다 — 작은 바위섬 윗면이 빠지지 않게 칸 안 모든 점을 본다
  let mn=1e9;for(let q=0;q<R&&mn>.25;q++)for(let w=0;w<R;w++){const v=F.f[(j*R+q)*F.GW+i*R+w];if(v<mn)mn=v;}if(mn>.25)continue;idx.push(a,c,b,b,c,d);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);g.computeBoundingSphere();return g;}
// 마칭 스퀘어 표: 네 모서리 부호 → 조각이 지나는 변(0 위·1 오른쪽·2 아래·3 왼쪽), 둘씩 한 조각
const SEGS=[[],[3,0],[0,1],[3,1],[1,2],[3,0,1,2],[0,2],[3,2],[2,3],[2,0],[0,1,2,3],[2,1],[1,3],[1,0],[0,3],[]];
function faceMesh(T,F,cfg,roof){// 마칭 스퀘어: 노드 값 f, 0 등고선 조각마다 세로 면. 법선은 보행 쪽(앞면) — 뒤쪽 면은 컬링.
 const pos=[],col=[],idx=[],tops=[];let n=0;const f=F.f,GW=F.GW,GH=F.GH;
 const P=(i,j)=>[(i+.5)/R-M,(j+.5)/R-M];const L=[-.55,.62,-.56];// 빛: 왼쪽 위 앞
 const edge=(i0,j0,i1,j1)=>{const v0=f[j0*GW+i0],v1=f[j1*GW+i1],t=v0/(v0-v1),a=P(i0,j0),b=P(i1,j1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
 const side=(e,i,j)=>e===0?edge(i,j,i+1,j):e===1?edge(i+1,j,i+1,j+1):e===2?edge(i,j+1,i+1,j+1):edge(i,j,i,j+1);
 for(let j=0;j<GH-1;j++)for(let i=0;i<GW-1;i++){const a=f[j*GW+i],b=f[j*GW+i+1],c=f[(j+1)*GW+i+1],d=f[(j+1)*GW+i];
  const code=(a>0?1:0)|(b>0?2:0)|(c>0?4:0)|(d>0?8:0);if(code===0||code===15)continue;
  const segs=SEGS[code];for(let g=0;g<segs.length;g+=2){const p=side(segs[g],i,j),q=side(segs[g+1],i,j);
   // 보행 쪽을 향하는 법선: 조각 가운데에서 f 의 기울기
   const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;if(keepVoid(roof,mx,my))continue;const gx=at(F,f,mx+.1,my)-at(F,f,mx-.1,my),gy=at(F,f,mx,my+.1)-at(F,f,mx,my-.1);
   let nx=-(q[1]-p[1]),ny=q[0]-p[0];if(nx*gx+ny*gy<0){nx=-nx;ny=-ny;}const nl=hyp(nx,ny)||1;nx/=nl;ny/=nl;
   const h0=rimTop(F,cfg,p[0],p[1]),h1=rimTop(F,cfg,q[0],q[1]);
   const sh=.5+.5*Math.max(0,nx*L[0]+ny*L[2])+.12;const cA=Math.min(1.15,sh);
   pos.push(p[0],-.03,p[1], q[0],-.03,q[1], p[0],h0,p[1], q[0],h1,q[1]);for(let k=0;k<4;k++)col.push(cA,cA,cA);tops.push(h0,h1,h0,h1);
   // 앞면(반시계, 바깥=보행 쪽)이 되도록 감는 방향을 법선으로 고른다
   const cross=(q[0]-p[0])*ny-(q[1]-p[1])*nx;if(cross<0)idx.push(n,n+2,n+1,n+1,n+2,n+3);else idx.push(n,n+1,n+2,n+1,n+3,n+2);n+=4;}}
 stats.segments=n/4;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('r204top',new T.Float32BufferAttribute(tops,1));g.setIndex(idx);g.computeBoundingSphere();return g;}
function pillarMesh(T,F,cfg,roof){// 종유석·바위 기둥: 대지 가장자리(f -0.6~-2.6)에 고정 시드로. 6~8각 뿔, 꼭짓점을 흔든다.
 const rnd=rng(cfg.seed^0x3141),pos=[],col=[],idx=[];let n=0,count=0;const want=cfg.pillars===false?0:Math.round((F.W*F.H)/55);
 for(let t=0;t<want*30&&count<want;t++){const x=rnd()*F.W,y=rnd()*F.H,fv=at(F,F.f,x,y);if(fv>-.6||fv<-2.6||keepVoid(roof,x,y))continue;
  if(prefs.round!==false&&(nearDoorR443(F,x,y,true)||topHeight(F,cfg,x,y)<(cfg.loTop+cfg.hiTop)/2))continue;/* R443: 문 앞·카메라 쪽 낮은 대지(영웅 아래)엔 뾰족 기둥을 세우지 않는다 */
  const base=topHeight(F,cfg,x,y),tall=(.9+rnd()*2.2)*(fv<-1.5?1.25:.85)*Math.min(1,Math.max(.35,base/cfg.hiTop)),rad=.18+rnd()*.32,sides=6+Math.floor(rnd()*3),lean=[(rnd()-.5)*.25,(rnd()-.5)*.25];
  const rings=prefs.round!==false?[[0,1],[.45,.76],[.74,.5],[.9,.3],[1,.02]]/* R443: 끝을 둥글게(볼록한 옆선 + 짧은 끝) */:[[0,1],[.45,.72],[.8,.38],[1,.04]];const start=n;
  for(const [hv,rv] of rings)for(let s=0;s<=sides;s++){const a=s/sides*Math.PI*2+rnd()*.15,rr=rad*rv*(.8+rnd()*.35);pos.push(x+Math.cos(a)*rr+lean[0]*hv*tall,base-.05+hv*tall,y+Math.sin(a)*rr+lean[1]*hv*tall);const lit=.55+.45*Math.max(0,Math.cos(a+2.4));const c=Math.min(1.1,lit*(0.7+hv*.4));col.push(c,c,c);n++;}
  for(let ri=0;ri<rings.length-1;ri++)for(let s=0;s<sides;s++){const a=start+ri*(sides+1)+s,b=a+1,c=a+sides+1,d=c+1;idx.push(a,b,c,b,d,c);}
  count++;}
 // 대지 위 낮은 바위 무더기: 깊은 대지(f<-1.1)에 납작하고 넓은 다각 덩어리 — 넓은 대지가 밋밋하지 않게. 높이는 대지 높이의 일부라 영웅을 가리지 않는다.
 if(cfg.boulders){const wantB=Math.round(F.W*F.H*cfg.boulders);let nb=0;
  for(let t=0;t<wantB*30&&nb<wantB;t++){const cx=rnd()*F.W,cy=rnd()*F.H,fv=at(F,F.f,cx,cy);if(fv>-1.1||keepVoid(roof,cx,cy))continue;if(nearDoorR443(F,cx,cy))continue;const base=topHeight(F,cfg,cx,cy);
   const grp=1+Math.floor(rnd()*3);for(let gi=0;gi<grp;gi++){const x=cx+(rnd()-.5)*1.2,y=cy+(rnd()-.5)*1.2;if(at(F,F.f,x,y)>-.8||keepVoid(roof,x,y))continue;
    const rad=.35+rnd()*.55,tall=(.25+rnd()*.45)*Math.min(1,.5+base/cfg.hiTop),sides=7+Math.floor(rnd()*3),rings=[[0,1],[.45,1.08],[.8,.75],[1,.25]],start=n;
    for(const [hv,rv] of rings)for(let k=0;k<=sides;k++){const a2=k/sides*Math.PI*2+rnd()*.25,rr=rad*rv*(.75+rnd()*.4);pos.push(x+Math.cos(a2)*rr,base-.06+hv*tall,y+Math.sin(a2)*rr*.85);const lit=.5+.5*Math.max(0,Math.cos(a2+2.4));const c=Math.min(1.05,lit*(.62+hv*.45));col.push(c,c,c);n++;}
    for(let ri=0;ri<rings.length-1;ri++)for(let k=0;k<sides;k++){const a3=start+ri*(sides+1)+k,b=a3+1,c=a3+sides+1,d=c+1;idx.push(a3,b,c,b,d,c);}}nb++;}
  stats.boulders=nb;}
 stats.pillars=count;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;}
// R212: 지역마다 장식 비율(cfg.decalMix {near,open}: [[칸,무게]…])·밀도(cfg.decalDensity, 칸 수 나눔). 없으면 예전 동굴 규칙.
const pickW=(list,r)=>{let t=0;for(const [,w] of list)t+=w;let x=r*t;for(const [k,w] of list){x-=w;if(x<=0)return k;}return list[list.length-1][0];};
const DSIZE={0:1.8,1:1.1,2:1.5,3:1.6,4:1.6,5:1.0,6:1.0,7:.9,8:1.5,9:1.4,10:2.4,11:1.7};
// R218 실내 골격(사용자 2026-11-02 "내부맵도 개선 다만 내부맵은 건물답게 골격이 확실히 있어야해"):
//  디테일 전용(실내·현대) 지역의 벽 모서리·T자·끝점과 긴 벽(6칸 이상)의 4칸마다 기둥(받침·몸통·머리)을 세운다. 높이는 그 벽 높이에 맞춘다.
//  문 둘레(문 폭 절반+1칸)는 비운다. 판정·길찾기는 바꾸지 않는다(보기 전용, 벽 두께 안쪽에 서므로 걸리지 않음).
function skeletonPoints(ex){const walls=(ex.walls||[]).filter(w=>Array.isArray(w.endpoints)&&w.endpoints.length===2&&!/door/i.test(String(w.id||'')));
 const doors=layoutDoorPoints(ex).map(([x,y,r])=>[x,y,Math.max(1.6,(r||3.5)-1.5)]),nearDoor=(x,y)=>doors.some(d=>Math.hypot(d[0]-x,d[1]-y)<d[2]);
 const pts=new Map(),key=(x,y)=>Math.round(x*4)+','+Math.round(y*4);
 const put=(x,y,h,kind)=>{if(nearDoor(x,y))return;const k=key(x,y),o=pts.get(k);if(o){o.h=Math.max(o.h,h);o.n++;if(kind==='end')o.end=true;}else pts.set(k,{x,y,h,n:1,end:kind==='end'});};
 for(const w of walls){const [[x0,y0],[x1,y1]]=w.endpoints,h=Number(w.height)||2.85,len=Math.hypot(x1-x0,y1-y0);if(!(len>.6))continue;put(x0,y0,h,'end');put(x1,y1,h,'end');
  if(len>=6){const n=Math.floor(len/4);for(let i=1;i<n;i++){const t=i/n;put(x0+(x1-x0)*t,y0+(y1-y0)*t,h,'mid');}}}
 return [...pts.values()];}
function skeletonMesh(T,ex,cfg){const pts=skeletonPoints(ex);if(!pts.length)return null;const pos=[],uv=[],col=[],idx=[];let n=0;const bc=cfg.bone||[.55,.55,.55];
 const box=(cx,cz,w,y0,y1,shade)=>{const h=w/2,X=[cx-h,cx+h],Z=[cz-h,cz+h];
  const faces=[[[X[0],y1,Z[0]],[X[1],y1,Z[0]],[X[1],y1,Z[1]],[X[0],y1,Z[1]],1.0],[[X[1],y0,Z[0]],[X[1],y0,Z[1]],[X[1],y1,Z[1]],[X[1],y1,Z[0]],.82],[[X[0],y0,Z[1]],[X[1],y0,Z[1]],[X[1],y1,Z[1]],[X[0],y1,Z[1]],.64],[[X[0],y0,Z[0]],[X[0],y0,Z[1]],[X[0],y1,Z[1]],[X[0],y1,Z[0]],.5],[[X[0],y0,Z[0]],[X[1],y0,Z[0]],[X[1],y1,Z[0]],[X[0],y1,Z[0]],.56]];
  for(const [a,b,c,d,k] of faces){const s=k*shade,top=a[1]===b[1]&&b[1]===c[1];for(const [v,uu,vv] of [[a,0,0],[b,1,0],[c,1,1],[d,0,1]]){pos.push(...v);uv.push(uu*w*1.6,top?vv*w*1.6:(v[1]-y0)*.55);const g=top?1:.72+.28*Math.min(1,(v[1]-y0)/Math.max(.2,y1-y0));col.push(bc[0]*s*g,bc[1]*s*g,bc[2]*s*g);}idx.push(n,n+1,n+2,n,n+2,n+3);n+=4;}};
 for(const p of pts){const big=p.n>1||!p.end?1:0,h=p.h,w=big?.44:.38;box(p.x,p.y,w+.14,0,.18,.78);box(p.x,p.y,w,.18,h-.02,1);box(p.x,p.y,w+.16,h-.02,h+.12,1.08);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();stats.skeleton=pts.length;return g;}
function decalMesh(T,F,cfg){// 바닥 데칼: 보행 영역(f>0.15) — 균열·잔돌·뼈는 아무 데나, 뿌리·거미줄은 절벽 가까이(f<1.2)
 const rnd=rng(cfg.seed^0x2718),pos=[],uv=[],idx=[];let n=0,count=0;const want=Math.round((F.W*F.H)/(cfg.decalDensity||14));const mix=cfg.decalMix;
 for(let t=0;t<want*20&&count<want;t++){const x=rnd()*F.W,y=rnd()*F.H,fv=at(F,F.f,x,y);if(fv<.15)continue;
  const near=fv<1.2;let k;const r0=rnd();
  if(mix)k=pickW(near?mix.near:mix.open,r0);else if(near)k=r0<.32&&cfg.web?(r0<.16?3:4):r0<.55?2:r0<.8?5:6;else k=r0<.3?0:r0<.55?5:r0<.75?6:r0<.88?7:1;
  if(k===10&&fv<1.6)continue;/* 웅덩이는 트인 곳에만 */
  const size=(DSIZE[k]||1)*(.65+rnd()*.7),rot=k===10||k===9?(rnd()-.5)*.3:rnd()*Math.PI*2,u0=(k%4)/4,v0=Math.floor(k/4)/3;
  const cs=Math.cos(rot)*size/2,sn=Math.sin(rot)*size/2;const yy=.012+count*1e-5;
  pos.push(x-cs+sn,yy,y-sn-cs, x+cs+sn,yy,y+sn-cs, x+cs-sn,yy,y+sn+cs, x-cs-sn,yy,y-sn+cs);
  uv.push(u0,1-v0, u0+.25,1-v0, u0+.25,1-v0-1/3, u0,1-v0-1/3);idx.push(n,n+2,n+1,n,n+3,n+2);n+=4;count++;}
 stats.decals=count;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();return g;}

function blobTex(T,r){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
 const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;r.spatialResources.add(t);return t;}
// 바닥에 놓인 조형물(문·상자·빛 소품 포함, 공중 장식 제외) 아래 타원. 반지름은 소품 반지름의 1.25배(최소 0.45칸), 화면 세로로 눌린 모양은 바닥 평면이라 저절로 생긴다.
// R412: 그늘은 보이는 발 자리(R111·R412 그리기 자리 r111To, 거울 반영)에 깔고, 숨긴 장식(r303Hide)·빼낸 등불에는 깔지 않는다
const footR412=q=>{try{const f=window.__STORYWORLD_PROPS_TIDY_R412__?.footOf?.(q);return f&&Number.isFinite(f.x+f.y)?f:q;}catch(_){return q;}};
function propShadowMesh(T,F,rm){if(window.__STORYWORLD_PROPS_DECLUTTER_R1366__?.noBlob?.())return null;/* R1366: 둥근 그늘 대신 밑동 접촉 그림자 */const props=(rm?.props||[]).filter(q=>Number.isFinite(q.x)&&Number.isFinite(q.y)&&!q.flying&&!q.r204NoShadow&&!q.r303Hide).map(q=>({q,f:footR412(q)})).filter(({f})=>at(F,F.f,f.x,f.y)>-.2);if(!props.length)return null;
 const pos=[],uv=[],idx=[];let n=0;for(const{q,f}of props){const rad=Math.max(.45,(Number(q.radius)||.4)*1.25),y=.011;
  pos.push(f.x-rad,y,f.y-rad, f.x+rad,y,f.y-rad, f.x+rad,y,f.y+rad, f.x-rad,y,f.y+rad);uv.push(0,0,1,0,1,1,0,1);idx.push(n,n+2,n+1,n,n+3,n+2);n+=4;}
 stats.propShadows=props.length;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();return g;}
// 둔덕 위 나무: 뒤쪽(높은) 둔덕에만 — 카메라 쪽 낮은 둔덕엔 세우지 않아 영웅을 가리지 않는다. 원화 12장 중 고정 시드로 고르고 좌우 반전·크기만 바꾼다.
function treeSprites(T,r,F,cfg,ims){const rnd=rng(cfg.seed^0x7ee5),g=new T.Group(),mats=[];let n=0;const want=Math.round((F.W*F.H)/120);
 for(let i=0;i<12;i++){const im=ims['tree'+i];if(!im)continue;const t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;r.spatialResources.add(t);
  const m=new T.SpriteMaterial({map:t,alphaTest:.45,depthWrite:true,toneMapped:false,color:new T.Color(cfg.tint[0]*.9,cfg.tint[1]*.9,cfg.tint[2]*.9)});r.spatialResources.add(m);mats.push(m);}
 if(!mats.length)return null;const placed=[];
 for(let t=0;t<want*40&&n<want;t++){const x=rnd()*F.W,y=rnd()*F.H,fv=at(F,F.f,x,y);if(fv>-.9||fv<-4)continue;const h=topHeight(F,cfg,x,y);if(h<1.05)continue;if(nearDoorR443(F,x,y,true))continue;
  if(placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<2.2))continue;placed.push([x,y]);
  const s=new T.Sprite(mats[Math.floor(rnd()*mats.length)]);const hgt=3.4+rnd()*1.8;s.scale.set(hgt*.95,hgt,1);s.center.set(.5,.04);s.position.set(x,h-.05,y);s.layers.set(2);s.renderOrder=-27;s.userData.r204=true;g.add(s);n++;}
 stats.trees=n;return n?g:null;}

// ---- R207 Drive 유기 지형 패치 ---------------------------------------------------------------------
// 그림 자체가 이 게임의 2:1 아이소 시점으로 그려져 있다 → 화면 픽셀을 바닥 좌표로 되돌린 평면 사각형에 붙이면 그린 모양 그대로 바닥에 눕는다.
//  화면 (dpx,dpy) px(줌 1) → 바닥 x−y = dpx/34, x+y = dpy/17 (엔진 Projection tile=34). 늘이기·회전·반전 없음(조명 방향 보존). 비충돌.
const ISO_T=34;
function isoQuad(cx,cy,box,s,yOff){const P=(px,py)=>{const dx=(px-box.cx)*s,dy=(py-box.cy)*s;return[cx+(dx/ISO_T+dy/(ISO_T/2))/2,yOff,cy+(dy/(ISO_T/2)-dx/ISO_T)/2];};
 return[P(box.x0,box.y0),P(box.x1,box.y0),P(box.x1,box.y1),P(box.x0,box.y1)];}
const boxes=new WeakMap();
function bboxOf(im){const had=boxes.get(im);if(had)return had;const box=measureBox(im);boxes.set(im,box);return box;}
function measureBox(im){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height).data;
 let x0=c.width,y0=c.height,x1=0,y1=0;for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2)if(d[(y*c.width+x)*4+3]>24){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y;}
 return{x0,y0,x1:x1+2,y1:y1+2,cx:(x0+x1)/2,cy:(y0+y1)/2,w:c.width,h:c.height};}
// 바위 조각은 회보라 암석이라 지역 색(tint)으로 다시 칠한다(밝기만 살림) — 화풍·색 일관
function tintedCanvas(im,tint){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const id=g.getImageData(0,0,c.width,c.height),d=id.data;
 for(let i=0;i<d.length;i+=4){const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,k=Math.pow(l,1.1)*1.05;d[i]=Math.min(255,k*255*tint[0]);d[i+1]=Math.min(255,k*255*tint[1]);d[i+2]=Math.min(255,k*255*tint[2]);}g.putImageData(id,0,0);return c;}
function organicDecor(T,r,F,cfg,ims,rm){const rnd=rng(cfg.seed^0x0207),g=new T.Group();let np=0,nu=0;
 const avoid=[...(F.doors||[]).map(d=>[d[0],d[1],Math.max(3,(d[2]||3.5)-.5)]),...(rm?.props||[]).filter(q=>Number.isFinite(q.x)).map(q=>[q.x,q.y,1.4+(Number(q.radius)||0)])];
 const clear=(x,y)=>!avoid.some(a=>Math.hypot(a[0]-x,a[1]-y)<a[2]);
 for(const [name,where,sc,rate,bright=1] of cfg.patches||[]){const im=ims['org:'+name];if(!im)continue;const box=bboxOf(im),t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;r.spatialResources.add(t);
  const m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,color:new T.Color(cfg.tint[0]*.92*bright,cfg.tint[1]*.92*bright,cfg.tint[2]*.92*bright),polygonOffset:true,polygonOffsetFactor:-4});r.spatialResources.add(m);if(r.sightState24)A.attachSight24?.(m,r.sightState24);
  const pos=[],uv=[],idx=[];let k=0;const want=Math.max(1,Math.round(F.W*F.H*rate)),placed=[];
  for(let t2=0;t2<want*40&&k<want;t2++){const x=rnd()*F.W,y=rnd()*F.H,fv=at(F,F.f,x,y);if(where==='base'?(fv<.25||fv>1.1):fv<1.3)continue;if(!clear(x,y)||placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<3.2))continue;placed.push([x,y]);
   const q=isoQuad(x,y,box,sc*(.85+rnd()*.3),.013+np*1e-5);for(const v of q)pos.push(...v);uv.push(box.x0/box.w,1-box.y0/box.h,box.x1/box.w,1-box.y0/box.h,box.x1/box.w,1-box.y1/box.h,box.x0/box.w,1-box.y1/box.h);
   const b=k*4;idx.push(b,b+2,b+1,b,b+3,b+2);k++;np++;}
  if(!k)continue;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeBoundingSphere();r.spatialResources.add(geo);
  const mesh=new T.Mesh(geo,m);mesh.layers.set(2);mesh.renderOrder=-17;mesh.userData.r204=true;mesh.name='r207-patch:'+name;g.add(mesh);}
 // 세운 그림(암벽 조각·낮은 돌 경계): 뒤쪽 높은 대지 가장자리만(카메라 쪽 낮은 대지·바닥엔 두지 않아 영웅·길을 가리지 않음). 바닥 기준점 = 그림 아래 끝 가운데.
 const ups=(cfg.uprights||[]).map(([name,sc])=>{const im=ims['org:'+name];if(!im)return null;const box=bboxOf(im),src=/garden/.test(name)?im:tintedCanvas(im,cfg.tint),t=new (src instanceof HTMLCanvasElement?T.CanvasTexture:T.Texture)(src);
  t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;r.spatialResources.add(t);const m=new T.SpriteMaterial({map:t,alphaTest:.4,depthWrite:true,toneMapped:false});r.spatialResources.add(m);return{m,box,sc};}).filter(Boolean);
 if(ups.length&&prefs.borderRuns!==false){const rr=borderRuns(T,r,F,cfg,ups,clear,g);nu+=rr;}
 else if(ups.length){const want=Math.round(F.W*F.H*(cfg.uprightRate||1/100)),placed=[];
  const [eLo,eHi]=cfg.uprightEdge||[-1.4,-.35];for(let t2=0;t2<want*40&&nu<want;t2++){const x=rnd()*F.W,y=rnd()*F.H,fv=at(F,F.f,x,y);if(fv>eHi||fv<eLo)continue;const h=topHeight(F,cfg,x,y);if(h<1.0)continue;if(!clear(x,y)||nearDoorR443(F,x,y,true)||placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<2.6))continue;placed.push([x,y]);
   const u=ups[Math.floor(rnd()*ups.length)],sp=new T.Sprite(u.m),wpx=u.box.w*u.sc,hpx=u.box.h*u.sc,ppu=ISO_T*Math.SQRT2;// 화면 px → 월드 크기(정사영: 화면 1px ≈ 1/(34·√2) 단위)
   sp.scale.set(wpx/ppu,hpx/ppu*1.15,1);sp.center.set(u.box.cx/u.box.w,1-(u.box.y1-6)/u.box.h);sp.position.set(x,h-.05,y);sp.layers.set(2);sp.renderOrder=-26;sp.userData.r204=true;g.add(sp);nu++;}}
 stats.organicPatches=np;stats.organicUprights=nu;return(np||nu)?g:null;}

// R451(사용자 2026-11-09 "성벽조형물 일자로 이어지게 단일로는 안쓰도록"): 낮은 돌 경계(garden_low_border)를 아무 데나 한 장씩 흩지 않고
//  뒤쪽 높은 대지 가장자리의 곧은 구간을 따라 2장 이상 끝과 끝을 이어 한 줄로 세운다. 대지 가장자리가 월드 축(x·z)으로 곧으니
//  줄도 그 축을 따른다. 그림 속 돌줄 기울기(화면 약 -0.33)가 등각 축 기울기(약 0.53)와 달라 그대로 이으면 계단처럼 어긋나므로,
//  카메라 쪽을 보는 판(스프라이트와 같은 면)에 세로 기울임(shear)만 더해 돌줄이 축과 나란하게 한다(세로 모서리는 그대로 세로).
//  반대 대각선 축은 좌우 뒤집어 쓴다. 곧은 구간이 2장 길이가 안 되면 아예 두지 않는다(단독 금지). 끄기: storyworld.r204.cave {"borderRuns":false}.
const rowGeo=new WeakMap();
function rowOf(im){let o=rowGeo.get(im);if(o)return o;const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,w,h).data;
 const cols=[];for(let x=0;x<w;x+=2){let b=-1;for(let y=h-1;y>=0;y--)if(d[(y*w+x)*4+3]>200){b=y;break;}if(b>=0)cols.push([x,b]);}
 const x0=cols[0][0],x1=cols[cols.length-1][0],mid=cols.filter(q=>q[0]>x0+(x1-x0)*.12&&q[0]<x1-(x1-x0)*.12);
 let mx=0,my=0;for(const q of mid){mx+=q[0];my+=q[1];}mx/=mid.length;my/=mid.length;let sxy=0,sxx=0;for(const q of mid){sxy+=(q[0]-mx)*(q[1]-my);sxx+=(q[0]-mx)**2;}
 const m=sxx?sxy/sxx:0,ax=(x0+x1)/2;o={x0,x1,ax,ay:my+m*(ax-mx),m,w,h};rowGeo.set(im,o);return o;}
function borderRuns(T,r,F,cfg,ups,clear,parent){const u=ups[0],im=u.m.map?.image;if(!im||!im.naturalWidth)return 0;const row=rowOf(im),rnd=rng(cfg.seed^0x0442);
 const cam=r.camera;cam?.updateMatrixWorld?.();const e=cam?.matrixWorld?.elements;const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return v.map(q=>q/l);},R3=nrm(e?[e[0],e[1],e[2]]:[Math.SQRT1_2,0,-Math.SQRT1_2]),U3=nrm(e?[e[4],e[5],e[6]]:[-.3536,.866,-.3536]);
 const ppu=ISO_T*Math.SQRT2,VS=1.15,want=Math.round(F.W*F.H*(cfg.uprightRate||1/100)),[eLo,eHi]=cfg.uprightEdge||[-1.4,-.35],lo=eLo-.35,hi=eHi+.05;
 const okAt=(x,y)=>{if(x<0||y<0||x>F.W||y>F.H)return false;const fv=at(F,F.f,x,y);if(fv>hi||fv<lo)return false;if(topHeight(F,cfg,x,y)<1.0)return false;if(nearDoorR443(F,x,y,true))return false;return clear(x,y);};
 const axes=[[1,0],[0,1]].map(([dx,dz])=>{const ud=dx*R3[0]+dz*R3[2],vd=dx*U3[0]+dz*U3[2];return{dx,dz,ud:Math.abs(ud),D:vd/ud};});
 const cands=[];
 for(const ax of axes){const s0=u.sc,L=(row.x1-row.x0)*s0/ppu*.87/ax.ud;const along=ax.dx?F.W:F.H,across=ax.dx?F.H:F.W,ST=.25;
  for(let c=.5;c<across;c+=.5){let t0=-1;for(let t=0;t<=along+ST;t+=ST){const x=ax.dx?t:c,y=ax.dx?c:t;const ok=t<=along&&okAt(x,y);
    if(ok&&t0<0)t0=t;else if(!ok&&t0>=0){const len=t-ST-t0,n=Math.floor((len+.2)/L);if(n>=2){let fs=0;const k=Math.round(len/ST);for(let i=0;i<=k;i++){const tt=t0+i*ST;fs+=Math.abs(at(F,F.f,ax.dx?tt:c,ax.dx?c:tt)-(eLo+eHi)/2);}
      const mid=t0+len/2;cands.push({ax,c,a0:mid-n*L/2,n,L,score:n*10-fs/(k+1)});}t0=-1;}}}}
 cands.sort((a,b)=>b.score-a.score);const taken=[],grid=new Map(),key=(x,y)=>Math.floor(x/2)+','+Math.floor(y/2);
 const near=(x,y,d)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const b=grid.get((Math.floor(x/2)+i)+','+(Math.floor(y/2)+j));if(b)for(const p of b)if(Math.hypot(p[0]-x,p[1]-y)<d)return true;}return false;};
 let total=0;const quads={n:[],f:[]};
 for(const c0 of cands){const {ax,c,L}=c0;
  // 다른 줄과 1.9칸 안으로 겹치는 조각(모서리에서 만나는 두 줄 등)은 끝에서 덜어 내고, 남은 가장 긴 연속 구간이 2장 이상일 때만 쓴다
  const free=[];for(let i=0;i<c0.n;i++){let f=true;for(let t=c0.a0+i*L;t<=c0.a0+(i+1)*L+1e-6;t+=.5){const x=ax.dx?t:c,y=ax.dx?c:t;if(near(x,y,1.9)){f=false;break;}}free.push(f);}
  let bs=-1,bn=0;for(let i=0;i<c0.n;){if(!free[i]){i++;continue;}let j=i;while(j<c0.n&&free[j])j++;if(j-i>bn){bn=j-i;bs=i;}i=j;}
  if(bn<2||total+bn>want+1)continue;const cd={...c0,a0:c0.a0+bs*L,n:bn};
  const pts=[];for(let t=cd.a0;t<=cd.a0+cd.n*L+1e-6;t+=.5)pts.push(ax.dx?[t,c]:[c,t]);
  for(const p of pts){const k=key(p[0],p[1]);(grid.get(k)||grid.set(k,[]).get(k)).push(p);}taken.push(cd);total+=cd.n;
  const flip=Math.sign(ax.D)!==Math.sign(-row.m*VS),sc=u.sc*(.97+rnd()*.06);
  for(let i=0;i<cd.n;i++){const t=cd.a0+(i+.5)*L,x=ax.dx?t:c,y=ax.dx?c:t,h=topHeight(F,cfg,x,y)-.05;quads[flip?'f':'n'].push({x,y,h,sc,D:ax.D});}}
 const s2=1/ppu;let n=0;
 for(const side of ['n','f']){const list=quads[side];if(!list.length)continue;const flip=side==='f',mat=new T.MeshBasicMaterial({map:u.m.map,alphaTest:.4,depthWrite:true,toneMapped:false,side:T.DoubleSide,color:flip?new T.Color(.9,.9,.9):new T.Color(1,1,1)});r.spatialResources.add(mat);
  const pos=[],uv=[],idx=[];let k=0;const rowS=-row.m*VS*(flip?-1:1);
  for(const q of list){const corner=(ix,iy)=>{let uu=(ix-row.ax)*q.sc*s2,vv=-(iy-row.ay)*q.sc*s2*VS;if(flip)uu=-uu;vv+=(q.D-rowS)*uu;return[q.x+uu*R3[0]+vv*U3[0],q.h+uu*R3[1]+vv*U3[1],q.y+uu*R3[2]+vv*U3[2]];};
   for(const v of [corner(0,0),corner(row.w,0),corner(row.w,row.h),corner(0,row.h)])pos.push(...v);uv.push(0,1,1,1,1,0,0,0);const b=k*4;idx.push(b,b+2,b+1,b,b+3,b+2);k++;}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeBoundingSphere();r.spatialResources.add(geo);
  const mesh=new T.Mesh(geo,mat);mesh.layers.set(2);mesh.renderOrder=-26;mesh.userData.r204=true;mesh.name='r451-border-runs:'+side;parent.add(mesh);n+=k;}
 stats.borderRuns=taken.length;stats.borderRunSegments=n;stats.borderRunMin=taken.length?Math.min(...taken.map(q=>q.n)):0;return n;}

// R212 풀 덤불(r138 weed): 절벽 밑 바닥(f .2~1.0) 가장자리에 세운 그림. 지역 색으로 살짝 누름. 문·소품 둘레는 비움.
function tuftSprites(T,r,F,cfg,ims,rm){const im=ims.tuft;if(!im||!cfg.tufts)return null;const [,sc,rate]=cfg.tufts,rnd=rng(cfg.seed^0x7af7),g=new T.Group();
 const box=bboxOf(im),t=new T.Texture(im);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;r.spatialResources.add(t);
 const mats=[.85,1,1.12].map(k=>{const c=i=>Math.min(1.2,(.45+.55*cfg.tint[i])*k);const m=new T.SpriteMaterial({map:t,alphaTest:.35,depthWrite:true,toneMapped:false,color:new T.Color(c(0),c(1),c(2)*.95)});r.spatialResources.add(m);return m;});
 const avoid=[...(F.doors||[]).map(d=>[d[0],d[1],Math.max(3,(d[2]||3.5)-.5)]),...(rm?.props||[]).filter(q=>Number.isFinite(q.x)).map(q=>[q.x,q.y,1.2+(Number(q.radius)||0)])];
 const want=Math.round(F.W*F.H*rate),placed=[],ppu=ISO_T*Math.SQRT2;let n=0;
 for(let t2=0;t2<want*40&&n<want;t2++){const x=rnd()*F.W,y=rnd()*F.H,fv=at(F,F.f,x,y);const top=n%3===2;/* 셋에 하나는 둔덕 윗면(이끼·풀이 자란 대지) */
  if(top?(fv>-.9||fv<-3):(fv<.2||fv>1.0))continue;const hy=top?topHeight(F,cfg,x,y):.02;if(top&&hy<.6)continue;if(avoid.some(a=>Math.hypot(a[0]-x,a[1]-y)<a[2])||placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<1.1))continue;placed.push([x,y]);
  const k=sc*(.7+rnd()*.6),sp=new T.Sprite(mats[Math.floor(rnd()*mats.length)]);sp.scale.set(box.w*k/ppu*(rnd()<.5?-1:1),box.h*k/ppu*1.1,1);sp.center.set(box.cx/box.w,1-(box.y1-4)/box.h);sp.position.set(x,hy,y);sp.layers.set(2);sp.renderOrder=-25;sp.userData.r204=true;g.add(sp);n++;}
 stats.tufts=n;return n?g:null;}

// ---- SW-0018: 북쪽과 동쪽의 보스 성가퀴 · 멀리 내려다보이는 검은 바다 -------------------------------
const KEEP_SEA='assets/sw0018/black-sea.webp';
function keepRoof(frame,alternate=false){
 if(alternate||frame?.zone!=='last301'||frame.layer!=='STORY')return null;
 const ex=frame.exploration,b=ex?.worldWardR81?.bossBounds;
 if(!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite))return null;
 const [x0,z0,x1,z1]=b;
 if(x1-x0<10||z1-z0<8)return null;
 // Use the two uninterrupted native walls. Leave both portal/approach sides alone.
 const north=ex.walls?.find(w=>Math.abs(w.y-z0)<.15&&Math.abs(w.x-(x0+x1)/2)<.2&&w.width>=x1-x0-.3&&w.depth<=.6);
 const east=ex.walls?.find(w=>Math.abs(w.x-x1)<.15&&Math.abs(w.y-(z0+z1)/2)<.2&&w.depth>=z1-z0-.3&&w.width<=.6);
 if(!north||!east)return null;
 return {x0,z0,x1,z1};
}
function keepVoid(p,x,z){
 return p&&(x>=p.x0-2&&x<p.x1+2&&z<p.z0||x>=p.x1&&x<p.x1+2&&z<p.z1);
}
const glNum=n=>n.toFixed(3);
function keepVoidGLSL(p,w){
 const x=w+'.x',z=w+'.y';
 return '(('+x+'>='+glNum(p.x0-2)+'&&'+x+'<'+glNum(p.x1+2)+'&&'+z+'<'+glNum(p.z0)+')||('+x+'>='+glNum(p.x1)+'&&'+x+'<'+glNum(p.x1+2)+'&&'+z+'<'+glNum(p.z1)+'))';
}
function keepDeckGLSL(p,w){
 return w+'.x>='+glNum(p.x0)+'&&'+w+'.x<='+glNum(p.x1)+'&&'+w+'.y>='+glNum(p.z0)+'&&'+w+'.y<='+glNum(p.z1);
}
function keepRamparts(T,r,group,plan,map,sea){
 const {x0,z0,x1,z1}=plan,pos=[],uv=[],col=[],idx=[];
 function panel(points,u,v,light,shade=light){
  const at=pos.length/3;
  for(let i=0;i<4;i++){pos.push(...points[i]);const k=i>=2?light:shade;col.push(k,k,k);}
  uv.push(0,0,u,0,u,v,0,v);idx.push(at,at+1,at+2,at,at+2,at+3);
 }
 function stone(a,c,b,d,base,cap,dark=.46){
  panel([[a,base,d],[b,base,d],[b,cap,d],[a,cap,d]],(b-a)*.6,(cap-base)*.4,.94,dark);
  panel([[b,base,c],[a,base,c],[a,cap,c],[b,cap,c]],(b-a)*.6,(cap-base)*.4,.79,dark);
  panel([[a,base,c],[a,base,d],[a,cap,d],[a,cap,c]],(d-c)*.6,(cap-base)*.4,.90,dark);
  panel([[b,base,d],[b,base,c],[b,cap,c],[b,cap,d]],(d-c)*.6,(cap-base)*.4,1.04,dark);
  panel([[a,cap,d],[b,cap,d],[b,cap,c],[a,cap,c]],(b-a)*.6,(d-c)*.6,1.18);
 }
 const rail=.64,top=1.10;
 // The masonry drops below the playable deck. Walk and line checks still use the native wall.
 stone(x0,z0-rail,x1,z0,-4.6,.76,.28);
 stone(x1,z0,x1+rail,z1,-4.6,.70,.26);
 stone(x0,z0-rail-.07,x1+.09,z0,.76,.90);
 stone(x1,z0-.08,x1+rail+.07,z1,.70,.85);
 for(let x=x0+.48;x<x1-.26;x+=1.62)stone(x,z0-rail,x+.88,z0,.90,top+.28);
 for(let z=z0+.52;z<z1-.38;z+=1.54)stone(x1,z,x1+rail,z+.78,.85,top+.18);
 stone(x1-.15,z0-rail-.17,x1+rail+.14,z0+.2,.83,1.73);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
 geo.setIndex(idx);geo.computeBoundingSphere();
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,toneMapped:false});
 const wall=new T.Mesh(geo,mat);wall.name='sw0018-blackkeep-ramparts';wall.layers.set(2);wall.renderOrder=-28;wall.userData.presentationOnly=true;wall.userData.r204=true;
 r.spatialResources.add(geo);r.spatialResources.add(mat);group.add(wall);
 // A single baked view sits down in the opening. The opaque deck masks it in the fight.
 const seaMap=new T.Texture(sea);seaMap.colorSpace=T.SRGBColorSpace;seaMap.needsUpdate=true;
 const seaGeo=new T.PlaneGeometry(104,84);seaGeo.rotateX(-Math.PI/2);seaGeo.rotateY(Math.PI/4);
 seaGeo.translate((x0+x1)/2-6,-6,(z0+z1)/2-12);
 const seaMat=new T.MeshBasicMaterial({map:seaMap,side:T.DoubleSide,toneMapped:false});
 // Screen-aligned sampling gives the distant scenery a stable horizon while the deck moves.
 seaMat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec4 swSeaClip;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nswSeaClip=gl_Position;');
  shader.fragmentShader='varying vec4 swSeaClip;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 uv=swSeaClip.xy/swSeaClip.w*0.5+0.5;
   vec3 sea=texture2D(map,vec2(uv.x,uv.y*0.55+0.02)).rgb;
   diffuseColor.rgb*=sea*1.72;
  `);
 };
 seaMat.customProgramCacheKey=()=>'sw0018-distant-sea';
 const water=new T.Mesh(seaGeo,seaMat);water.name='sw0018-blackkeep-sea';water.layers.set(2);water.renderOrder=-31;water.userData.r204=true;water.userData.presentationOnly=true;
 r.spatialResources.add(seaMap);r.spatialResources.add(seaGeo);r.spatialResources.add(seaMat);group.add(water);
}

// SW-0019: only the narrow route from the entry to the central clearing carries
// sand. Distances on native floor cells give it a continuous direction at bends.
const SAND_OFFSETS=[[1,0],[-1,0],[0,1],[0,-1]];
function timeSandCells(ex){
 const start=ex?.entry,end=ex?.worldWardR81?.gatherAnchor;
 if(!start||!end||!ex.floorCells?.length)return [];
 const key=(x,y)=>x+','+y;
 const floor=new Map(ex.floorCells.map(([x,y])=>[key(x,y),[x,y]]));
 const nearest=p=>{
  for(let r=0;r<=3;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
   const k=key(Math.floor(p.x)+dx,Math.floor(p.y)+dy);
   if(floor.has(k))return k;
  }
  return null;
 };
 const entry=nearest(start),target=nearest(end);
 if(!entry||!target)return [];
 const walk=seeds=>{
  const queue=[...seeds],dist=new Map(queue.map(k=>[k,0]));
  for(let i=0;i<queue.length;i++){
   const k=queue[i],[x,y]=floor.get(k),next=dist.get(k)+1;
   for(const [dx,dy] of SAND_OFFSETS){
    const n=key(x+dx,y+dy);
    if(floor.has(n)&&!dist.has(n)){dist.set(n,next);queue.push(n);}
   }
  }
  return dist;
 };
 const toEnd=walk([target]);
 if(!toEnd.has(entry))return [];
 const path=[];
 for(let k=entry;k!==target;){
  path.push(k);
  const [x,y]=floor.get(k);
  k=SAND_OFFSETS.map(([dx,dy])=>key(x+dx,y+dy)).find(n=>toEnd.get(n)===toEnd.get(k)-1);
 }
 const fromPath=walk(path),radius=4,selected=new Map(),centers=[];
 function span(x,y,dx,dy){
  let width=1;
  for(const dir of [-1,1])for(let i=1;i<=8&&floor.has(key(x+dx*i*dir,y+dy*i*dir));i++)width++;
  return width;
 }
 for(const [k,[x,y]] of floor){
  const distance=toEnd.get(k);
  if(!(fromPath.get(k)<=radius&&distance>4&&distance<toEnd.get(entry)-3))continue;
  if(Math.min(span(x,y,1,0),span(x,y,0,1))<=9){
   selected.set(k,{x,y,distance});
   centers.push([x,y]);
  }
 }
 for(const [x,y] of centers)for(const [dx,dy] of SAND_OFFSETS){
  const px=x+dx,py=y+dy,k=key(px,py);
  if(floor.has(k)&&!selected.has(k)&&fromPath.get(k)<=radius+1)selected.set(k,{x:px,y:py,distance:toEnd.get(k)});
 }
 return [...selected.values()].map(({x,y,distance})=>({
  x,y,corners:[[0,0],[1,0],[1,1],[0,1]].map(([dx,dy])=>{
   const around=[[-1,-1],[-1,0],[0,-1],[0,0]].map(([u,v])=>key(x+dx+u,y+dy+v)),neighbors=around.map(k=>selected.get(k)).filter(Boolean);
   const d=neighbors.length?neighbors.reduce((a,c)=>a+c.distance,0)/neighbors.length:distance;
   // R1537: 옆이 모래 없는 맨바닥이면 그 모서리는 완전히 투명 — 한 칸에 걸쳐 스며들게(자로 자른 보라 띠가 되던 것). 벽 쪽은 벽까지 남긴다.
   if(around.some(k=>floor.has(k)&&!selected.has(k)))return [d,0];
   return [d,neighbors.length>=4?.97:neighbors.length===3?.85:neighbors.length===2?.58:.09];
  })
 }));
}
function timeSandMesh(T,r,ex){
 const cells=timeSandCells(ex);
 if(!cells.length)return null;
 const pos=[],flow=[],idx=[];
 for(const {x,y,corners} of cells){
  const first=pos.length/3;
  pos.push(x,.024,y,x+1,.024,y,x+1,.024,y+1,x,.024,y+1);
  for(const q of corners)flow.push(...q);
  idx.push(first,first+2,first+1,first,first+3,first+2);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('sandFlow',new T.Float32BufferAttribute(flow,2));
 geo.setIndex(idx);geo.computeBoundingSphere();
 const clock={value:0};
 const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4});
 mat.onBeforeCompile=sh=>{
  sh.uniforms.swSandClock=clock;
  sh.vertexShader='attribute vec2 sandFlow; varying vec2 vSandFlow; varying vec2 vSandGround;\n'+sh.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvSandFlow=sandFlow; vSandGround=position.xz;');
  sh.fragmentShader='uniform float swSandClock; varying vec2 vSandFlow; varying vec2 vSandGround;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#include <color_fragment>
float dust = fract(sin(dot(floor(vSandGround*25.0),vec2(127.1,311.7)))*43758.5453);
float bands = sin(vSandFlow.x*2.65+swSandClock*2.3+sin(vSandGround.x*5.3-vSandGround.y*4.1)*.95);
float drift = pow(max(0.0,bands),6.0);
float ash = step(.985,dust)*(.32+.68*drift);
vec3 shade = vec3(.009,.007,.014)+vec3(.18,.125,.20)*(.42*drift+.74*ash+.06*dust);
diffuseColor = vec4(shade, clamp(vSandFlow.y*(.84+.10*drift+.07*dust),0.0,.97));
`);
 };
 mat.customProgramCacheKey=()=> 'sw0019-kair05-sand-flow';
 if(r.sightState24)A.attachSight24?.(mat,r.sightState24);
 const mesh=new T.Mesh(geo,mat);
 mesh.name='sw0019-time-sand';mesh.renderOrder=-18;mesh.layers.set(2);
 mesh.userData.presentationOnly=true;mesh.userData.r204=true;mesh.userData.sandClock=clock;
 r.spatialResources.add(geo);r.spatialResources.add(mat);
 return mesh;
}

// ---- 장면 연결 ----------------------------------------------------------------------------------
const FLOOR_CMD=/^r9[02]:floor:/;
const HIDE=/wall|partition|masonry|roof-caps|cap-rims|cap-trim|contact-skirt|nonwalkable|-edge|decor|halo|annex-ground|jamb|threshold|door-contact|door-apertures/i;
const roomOf=frame=>typeof room!=='undefined'&&room?.exploration===frame?.exploration?room:null;
function eligible(r,frame){const rm=roomOf(frame);return !!(rm&&roomOn(rm)&&frame?.layer==='STORY'&&r.spatialBuilt);}
function build(r,frame){const t0=performance.now(),T=r.T,cfg=ZONES[frame.zone],ex=frame.exploration;SEED=cfg.seed;
 const gen=r.sceneGeneration,alternate=Boolean(roomOf(frame)?.egoVisitId151||window.__STORYWORLD_SURVIVAL_R600__?.here?.());
 const roof=keepRoof(frame,alternate);r.__r204={gen,pending:true,zone:frame.zone};
 const {TX,want}=pictures(frame,cfg,roof);
 Promise.all(Object.values(want)).then(list=>{if(r.disposed||r.sceneGeneration!==gen)return;const ims={};Object.keys(want).forEach((k,i)=>ims[k]=list[i]);
  const F=fieldFor(roomOf(frame),true);if(!F)throw Error('no field');
  const made=takeEarly(ex,cfg),atlas=made?.atlas;if(atlas)r.spatialResources.add(atlas);
  const roofView=ims.keepSea?roof:null;
  // R216(Codex #136): 디테일 전용은 바닥 굽기(전체 맵 렌더 타깃)·지형 재질을 만들지 않고 장식 재질만 만든다
  if(cfg.decorOnly){const dm=new T.MeshBasicMaterial({map:atlas||decalAtlas(T,r,ims,cfg),transparent:true,depthWrite:false,toneMapped:false,color:new T.Color(cfg.tint[0]*.82,cfg.tint[1]*.82,cfg.tint[2]*.82),polygonOffset:true,polygonOffsetFactor:-2});
   r.spatialResources.add(dm);if(r.sightState24&&A.attachSight24)A.attachSight24(dm,r.sightState24);const group=new T.Group();group.name='r204-cave';const own=window.__STORYWORLD_STORY_SET_R1740__?.rowsOf?.(roomOf(frame));/* R1740: 서사에 맞춰 꾸민 방은 제 바닥 그림에 금·얼룩이 들어 있다 — 거미처럼 읽히던 공통 균열은 얹지 않는다 */const geo=decalMesh(T,F,own?{...cfg,decalDensity:1e9}:cfg),mesh=new T.Mesh(geo,dm);
   mesh.name='r215-decals';mesh.layers.set(2);mesh.renderOrder=-19;mesh.userData.presentationOnly=true;mesh.userData.r204=true;r.spatialResources.add(geo);group.add(mesh);
   if(prefs.skeleton===true){const sg=skeletonMesh(T,ex,cfg);if(sg){let tex=null;r.spatialRoot.traverse(o=>{if(!tex&&/masonry-boundary-bevel-and-fascia/.test(o.name||'')&&o.material?.map)tex=o.material.map;});
     let map=null;if(tex){map=tex.clone();map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;r.spatialResources.add(map);}
     const U=r.__r204U||(r.__r204U={r204Hero:{value:new T.Vector4(0,0,0,0)},r204Aspect:{value:1},r204Back:{value:new T.Vector2(-1e4,-1e4)}});
     const sm=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,map,toneMapped:false});sm.onBeforeCompile=sh=>cutaway(sh,U);sm.customProgramCacheKey=()=>'r218-skeleton'+(map?'-map':'');
     r.spatialResources.add(sm);if(r.sightState24&&A.attachSight24)A.attachSight24(sm,r.sightState24);const sk=new T.Mesh(sg,sm);sk.name='r218-skeleton';sk.layers.set(2);sk.renderOrder=-26;sk.userData.presentationOnly=true;sk.userData.r204=true;r.spatialResources.add(sg);group.add(sk);}}
   if(prefs.unify!==false&&cfg.floorLift>1){let k=0;r.spatialRoot.traverse(o=>{if(/annex-ground/.test(o.name||'')&&o.material?.color&&!o.material.userData?.r218Lift){const c=o.material.color;c.setRGB(c.r*cfg.floorLift,c.g*cfg.floorLift,c.b*cfg.floorLift);/* 1을 넘겨도 된다(MeshBasic·톤매핑 없음 → 그림 자체가 밝아짐) */o.material.userData.r218Lift=true;k++;}});stats.floorLifted=k;}
   dimRoofs(r);interiorShell(r);interiorProps(roomOf(frame),cfg);themeProps(roomOf(frame),frame.zone);furnish(roomOf(frame),cfg,frame.zone);
   {const rg=roomFloorMesh(T,roomOf(frame),cfg,frame.zone);if(rg){const rmat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.MultiplyBlending,premultipliedAlpha:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});r.spatialResources.add(rmat);r.spatialResources.add(rg);if(r.sightState24&&A.attachSight24)A.attachSight24(rmat,r.sightState24);const rmesh=new T.Mesh(rg,rmat);rmesh.name='r228-room-floors';rmesh.layers.set(2);rmesh.renderOrder=-20;rmesh.userData.presentationOnly=true;rmesh.userData.r204=true;group.add(rmesh);}}
   r.spatialRoot.add(group);
   r.__r204={gen,pending:false,zone:frame.zone,group,F,sightState:r.sightState24,decorOnly:true};stats.builds++;stats.buildMs=Math.round(performance.now()-t0);return;}
  const tx={field:fieldTex(T,r,F,made?.blotches),floorA:tileTex(T,r,ims.floorA,0),floorB:tileTex(T,r,ims.floorB,0),rock:tileTex(T,r,ims.rock,TX.rock[1]),face:tileTex(T,r,ims.face,TX.face[1])};
  const U=r.__r204U||(r.__r204U={r204Hero:{value:new T.Vector4(0,0,0,0)},r204Aspect:{value:1},r204Back:{value:new T.Vector2(-1e4,-1e4)}});
  const mats={ground:bakeGround(T,r,F,groundMaterial(T,r,F,tx,cfg,U,roofView),tx.floorA,cfg,roofView,tx.field),top:topMaterial(T,r,F,tx,cfg,U),face:faceMaterial(T,r,tx,cfg,true),pillar:faceMaterial(T,r,tx,cfg),
   decal:new T.MeshBasicMaterial({map:atlas||decalAtlas(T,r,ims,cfg),transparent:true,depthWrite:false,toneMapped:false,color:new T.Color(cfg.tint[0]*.82,cfg.tint[1]*.82,cfg.tint[2]*.82),polygonOffset:true,polygonOffsetFactor:-2})};
  for(const k of ['top','face','pillar']){const m=mats[k],before=m.onBeforeCompile;m.onBeforeCompile=function(sh,re){before.call(this,sh,re);cutaway(sh,U);};const key=m.customProgramCacheKey;m.customProgramCacheKey=()=>key()+'|cut';}
  for(const m of Object.values(mats)){r.spatialResources.add(m);if(r.sightState24&&A.attachSight24)A.attachSight24(m,r.sightState24);}
  const group=new T.Group();group.name='r204-cave';
  const add=(geo,mat,name,order)=>{const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.layers.set(2);mesh.renderOrder=order;mesh.userData.presentationOnly=true;mesh.userData.r204=true;mesh.frustumCulled=true;r.spatialResources.add(geo);group.add(mesh);return mesh;};
  // 앞에서 뒤로 그린다: 대지·절벽·기둥이 먼저 깊이를 채우면 그 뒤 바닥 조각은 깊이 검사에서 일찍 버려진다(덧그리기 감소)
  add(faceMesh(T,F,cfg,roofView),mats.face,'r204-cliff-faces',-30);if(cfg.pillars!==false||cfg.boulders)add(pillarMesh(T,F,cfg,roofView),mats.pillar,'r204-stalagmites',-29);add(topMesh(T,F,cfg,roofView),mats.top,'r204-plateau',-28);
  add(groundMesh(T,F),mats.ground,'r204-ground',-20);add(decalMesh(T,F,cfg),mats.decal,'r204-decals',-19);
  if(roofView)keepRamparts(T,r,group,roofView,tx.face,ims.keepSea);
  const sand=frame.zone==='kair05'&&!alternate?timeSandMesh(T,r,ex):null;
  if(sand)group.add(sand);
  // 조형물 발밑 그늘(사용자 "조형물도 자연스럽게"): 바닥에 붙은 부드러운 어두운 타원 — 소품이 바닥에 놓여 있게 보이도록
  {const rm=roomOf(frame),pg=propShadowMesh(T,F,rm);if(pg){const m=new T.MeshBasicMaterial({map:blobTex(T,r),transparent:true,depthWrite:false,toneMapped:false,color:0x000000,opacity:.62,polygonOffset:true,polygonOffsetFactor:-3});r.spatialResources.add(m);if(r.sightState24)A.attachSight24?.(m,r.sightState24);add(pg,m,'r204-prop-shadows',-18);}}
  if(cfg.trees){const tg=treeSprites(T,r,F,cfg,ims);if(tg){tg.name='r204-trees';group.add(tg);}}
  if(cfg.tufts){const tg=tuftSprites(T,r,F,cfg,ims,roomOf(frame));if(tg){tg.name='r212-tufts';group.add(tg);}}
  if(cfg.patches||cfg.uprights){const og=organicDecor(T,r,F,cfg,ims,roomOf(frame));if(og){og.name='r207-organic';group.add(og);}}
  r.spatialRoot.add(group);r.__r204={gen,pending:false,zone:frame.zone,group,F,roof:roofView,sand,sightState:r.sightState24,shadowKey:shadowKey(roomOf(frame))};stats.builds++;stats.buildMs=Math.round(performance.now()-t0);
 }).catch(e=>{fail(e);if(r.__r204?.gen===gen)r.__r204.failed=true;});}
// 이 지역 지형에 쓸 질감 표와 그림들(이름 → 약속)
function pictures(frame,cfg,roof){
 const TX={...TEX,...(cfg.tex||{}),...((()=>{try{return window.__STORYWORLD_R204_TEX__?.(frame.zone)||{};}catch(_){return{};}})())},want=cfg.decorOnly?{crack:loadImg(TEX.crack[0]),bones:loadImg(TEX.bones[0]),root:loadImg(TEX.root[0])}/* R216: 디테일 전용은 장식판에 쓰는 그림만 */:Object.fromEntries(Object.entries(TX).map(([k,[p]])=>[k,loadImg(p)]));
 for(const [n] of [...(cfg.patches||[]),...(cfg.uprights||[])])want['org:'+n]=loadImg(orgPath(n));
 want.chain=loadImg('assets/r138/props/chain.webp').catch(()=>null);want.ripple=loadImg('assets/r138/props/ripple.webp').catch(()=>null);/* R212 */
 if(cfg.tufts)want.tuft=loadImg(cfg.tufts[0]).catch(()=>null);
 if(roof)want.keepSea=loadImg(KEEP_SEA).catch(()=>null);
 if(cfg.trees)for(let i=0;i<12;i++)want['tree'+i]=loadImg('assets/r99/outdoor/tree-'+cfg.trees+'-'+String(i).padStart(2,'0')+'.webp');
 return {TX,want};}
// R220 실내 일관성(사용자 2026-11-02 "보고바탕진행" — R220 측정: 실내 맵 바깥이 물·절벽 같은 야외 그림, 길거리 소품, 방마다 다른 밝기):
//  ① 실내 지역에서는 야외용 바깥 덮개(r100-hedge-top: 이끼·절벽 그림)와 맵 밖 바닥판(r98-annex-ground-open: 물·절벽 그림)을 숨긴다 —
//     바깥은 병원(ep1a08~)처럼 어두운 바탕이 되어 '건물 안'으로 읽힌다. 원래 레이어는 기억했다가 실내를 벗어나면 되돌린다(restoreNative).
const SHELL=/^(r100-hedge-top|r98-annex-ground-open)$/;
function interiorShell(r){if(prefs.unify===false)return 0;let k=0;r.spatialRoot.traverse(o=>{if(SHELL.test(o.name||'')&&o.userData.r204Mask==null){o.userData.r204Mask=o.layers.mask;o.layers.mask=0;k++;}});if(k){r.__r204Hidden=true;stats.shellHidden=(stats.shellHidden||0)+k;}return k;}
//  ② 실내에 깔린 지역 공통 소품 중 길거리·야외 그림(가로등·시장 좌판·이끼 바위·죽은 나무·부서진 대문)은 뺀다. 주택(home)·도심(urban, 살인사건 집·아파트) 계열은 지붕 환풍구(r80-058)도 뺀다.
//     이름 붙은 서사 소품(q.name)·상자·상호작용 물건은 그대로 둔다.
const OUTDOOR_PROP=/street_lamp|ruined_market|moss_boulder|dead_tree|broken_gate|\/tree-|boulder/i,HOME_EXTRA=/world-r80\/r80-058\./;
// R224 방 가구(사용자 영상: 회의실 탁자·소파·책장·벤치처럼 방 용도 가구가 벽에 붙어 있음). 방(r224Rooms)마다 뒤쪽 두 벽(위·왼쪽, 화면에서 보이는 벽)을 따라
//  지역 계열 가구(world-r80 그림)를 1~4개 놓는다. 막지 않는 장식(solid:false)이고 문·입구·목표·출입구 둘레는 비운다.
const FURN={clinic:['r80-142','r80-144','r80-148','r80-141','r80-143','r80-149','r80-146','r80-145'],home:['r80-024','r80-026','r80-027','r80-025'],
 urban:['r80-054','r80-056','r80-051','r80-024'],forge:['r80-045','r80-039','r80-018','r80-027'],machine:['r80-075','r80-001','r80-151','r80-152','r80-002'],cult:['r80-061','r80-062','r80-064','r80-069','r80-075']};
function furnish(rm,cfg,zid){if(prefs.rooms===false||!rm||!Array.isArray(rm.props)||rm.r224Furnished)return 0;const L=rm.exploration,R=L?.r224Rooms;rm.r224Furnished=true;if(!R?.length)return 0;
 const A=window.__STORYWORLD_ASSETS_R80_DATA__?.assets||{};const set=(/^cult/.test(zid)?FURN.cult:FURN[cfg.kind]||FURN.urban).filter(id=>A[id]);if(!set.length)return 0;
 const F=new Set(L.floorCells.map(c=>c[0]+','+c[1]));const keep=[];for(const d of L.worldR74?.doors||[])keep.push([d.x,d.y,(+d.width||0)/2+2.2]);for(const q of [L.entry,L.gate,rm.objective,rm.altar])if(q&&Number.isFinite(q.x))keep.push([q.x,q.y,3]);
 let n=0,h=(cfg.seed>>>0)||1;const rnd=()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h/4294967296;};
 for(const r of R){const w=r.x1-r.x0,d=r.y1-r.y0;if(w<5||d<5)continue;const want=Math.max(1,Math.min(4,Math.round(w*d/45)));let put=0;
  const spots=[];for(let x=r.x0+1.5;x<r.x1-1;x+=3.2)spots.push([x,r.y0+.85]);for(let y=r.y0+2.6;y<r.y1-1;y+=3.2)spots.push([r.x0+.85,y]);
  for(let i=spots.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[spots[i],spots[j]]=[spots[j],spots[i]];}
  for(const [x,y] of spots){if(put>=want)break;const cx=Math.floor(x),cy=Math.floor(y);if(!F.has(cx+','+cy))continue;
   if(keep.some(([kx,ky,kr])=>Math.hypot(kx-x,ky-y)<kr))continue;
   // 출입구 둘레: 방 바깥으로 이어진 바닥 칸이 1.5칸 안에 있으면 비움
   let door=false;for(let dy=-2;dy<=2&&!door;dy++)for(let dx=-2;dx<=2;dx++){const ax=cx+dx,ay=cy+dy;if((ax<r.x0||ax>=r.x1||ay<r.y0||ay>=r.y1)&&F.has(ax+','+ay)){door=true;break;}}if(door)continue;
   if(rm.props.some(q=>Math.hypot((q.x||0)-x,(q.y||0)-y)<1.6))continue;
   const id=set[Math.floor(rnd()*set.length)],a=A[id];
   rm.props.push({id:'r224:furn:'+rm.id+':'+(n++),path:a.path,x,y,height:64*(a.scale||1),solid:false,visible:true,enabled:true,r80Dressing:true,r80Art:id,r80PresentationOnly:true,r224Furniture:true});put++;}}
 if(n)try{const ps=[...new Set(rm.props.filter(q=>q.r224Furniture).map(q=>q.path))];if(typeof ensureImages==='function')Promise.resolve(ensureImages(ps)).catch(()=>{});}catch(_){}/* 그림은 방에 들어온 뒤 읽는다(R80 은 자기 소품 그림만 미리 읽음) */
 stats.furniture=(stats.furniture||0)+n;return n;}
// R1062(사용자 2026-11-15 "전수조사해서 이런 사례 없게끔"): 지역 주제와 안 맞는 엔진 공통 소품을 지역별 표로 뺀다. R220 거르기(야외 소품)는 그대로 두고 그 뒤에 한 번 더 거른다.
//  전수 측정(qa/r1062/survey.md): 병원(ep1a08·09·11)의 쓰러진 돌기둥·호텔 짐수레, 집(ep1b02·03·04)의 짐수레·돌기둥, 기계 중추(hando03)의 돌기둥, 무대·기계 법정(ep1b05·cult06)과 병원·집의 야외 게시판.
//  이름 붙은 서사 소품·상자·상호작용 물건은 건드리지 않는다(그림이 어긋난 서사 소품은 그리는 쪽에서 바로잡는다 — R1061). 맘몬(ep1b06)은 표에 없다.
const THEME_DENY=Object.freeze({ep1a08:/collapsed_pillar|hotel_luggage_cart|blank_memorial/,ep1a09:/collapsed_pillar|hotel_luggage_cart|blank_memorial/,ep1a11:/collapsed_pillar|hotel_luggage_cart|blank_memorial/,
 ep1b02:/hotel_luggage_cart|blank_memorial/,ep1b03:/collapsed_pillar|blank_memorial/,ep1b04:/hotel_luggage_cart|blank_memorial/,murder04:/blank_memorial/,hando03:/collapsed_pillar/,ep1b05:/blank_memorial/,cult06:/blank_memorial/,
 /* R1237(사용자 2026-11-19 11:48Z): 환자와 중독의 도시 — 미카엘라 옆 빨간 호텔 짐수레가 안 어울림 */ep1a10:/hotel_luggage_cart/});
function themeProps(rm,zid){if(prefs.unify===false||!rm||!Array.isArray(rm.props)||rm.r1062Props)return 0;rm.r1062Props=true;const re=THEME_DENY[zid];if(!re)return 0;const before=rm.props.length;
 rm.props=rm.props.filter(q=>{if(!q||q.name||q.interactive||q.altar||q.chest||/chest|altar|portal|door|note|memory/i.test(String(q.kind||'')+String(q.id||'')))return true;return !(/assets\/props\//.test(String(q.path||''))&&re.test(String(q.path||'')));});
 const k=before-rm.props.length;stats.themeRemoved=(stats.themeRemoved||0)+k;return k;}
function interiorProps(rm,cfg){if(prefs.unify===false||!rm||!Array.isArray(rm.props)||rm.r220Props)return 0;const before=rm.props.length;
 rm.props=rm.props.filter(q=>{if(!q||q.name||q.interactive||q.altar||q.chest||/chest|altar|portal|door|note|memory/i.test(String(q.kind||'')+String(q.id||'')))return true;const pth=String(q.path||'');
  if(OUTDOOR_PROP.test(pth))return false;if((cfg.kind==='home'||cfg.kind==='urban')&&HOME_EXTRA.test(pth))return false;return true;});
 rm.r220Props=true;const k=before-rm.props.length;stats.propsRemoved=(stats.propsRemoved||0)+k;return k;}
// R219: 실내에 남은 지붕 덮개(벽 위 평판)는 어둡게 — 벽 덩어리로 읽히게(사용자 "벽지붕 같은 공간 이질감"). 엔진이 덮개를 나중에 다시 만들 수 있어 실내 프레임에서 가끔 다시 본다.
function dimRoofs(r){if(prefs.unify===false)return 0;let k=0;r.spatialRoot.traverse(o=>{if(!/roof/i.test(o.name||''))return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m?.color&&!m.userData?.r219Dim){m.color.multiplyScalar(.45);m.userData.r219Dim=true;k++;}}});if(k)stats.roofDimmed=(stats.roofDimmed||0)+k;return k;}
let dimTick=0;
// 엔진이 매 프레임 visible 을 다시 켜는 메시가 있어(벽 가림·R188) 레이어를 비워 숨긴다(원래 레이어는 기억했다가 되돌린다).
/* R4075: 그리기마다(한 장면에 네 번 넘게) 모든 메시의 이름을 다시 보던 것 → 가리지 않아도 되는 이름은 기억해 두고, 이름·바다 틈·가장자리 설정이 바뀌면 다시 본다. 이미 가린 것은 바로 넘긴다 */
function hideNative(r){let n=0;const how=(r.__r204?.roof?1:0)|(prefs.edge!==false?2:0);r.spatialRoot.traverse(o=>{if(o.r4075Name===o.name&&o.r4075How===how||o.userData?.r204Mask!=null)return;if(o===r.spatialRoot||o.userData?.r204||o.name==='r204-cave'||o.parent?.name==='r204-cave')return;
 const seaOpening=!!r.__r204?.roof&&/^regional-backdrop:last301:/.test(o.name||'');
 if((seaOpening||HIDE.test(o.name||'')||prefs.edge!==false&&o.name==='r100-hedge-top')&&o.userData.r204Mask==null){o.userData.r204Mask=o.layers.mask;o.layers.mask=0;n++;}else{o.r4075Name=o.name;o.r4075How=how;}});stats.hidden+=n;r.__r204Hidden=true;}
function restoreNative(r){r.spatialRoot.traverse(o=>{if(o.userData?.r204Mask!=null){o.layers.mask=o.userData.r204Mask;delete o.userData.r204Mask;}});r.__r204Hidden=false;}
function heroUniform(r,frame){const U=r.__r204U;if(!U)return;const h=frame.entities?.find(e=>e.hero);if(!h){U.r204Hero.value.w=0;return;}
 const v=new r.T.Vector3(h.x,.9,h.y).project(r.camera);U.r204Hero.value.set(v.x,v.y,v.z,1);const el=r.renderer.domElement;U.r204Aspect.value=el.width/Math.max(1,el.height);
 // R1537: 영웅에서 -x·-y 로 바위 가장자리까지(6칸 안) 재고, 굽은 가장자리를 감안해 .6칸 앞까지를 뒤쪽 바위로 본다(영웅 자리는 넘지 않게).
 const F=r.__r204?.F,back=(dx,dy)=>{if(!F)return -1e4;for(let s=.2;s<=6;s+=.2)if(at(F,F.f,h.x+dx*s,h.y+dy*s)<0)return (dx?h.x:h.y)-Math.max(.1,s-.6);return -1e4;};U.r204Back.value.set(back(-1,0),back(0,-1));}
// R213(Codex #134): 풀 덤불·나무는 SpriteMaterial 이라 R24 시야 마스크(attachSight24 은 메시 재질만)를 받지 않아 시야 밖에서도 보였다.
//  → 시야가 켜져 있으면 12장면마다 각 그림의 바닥 점이 보이는지(SIGHT24.pointVisible) 물어 안 보이면 레이어를 끈다(엔진이 visible 을 되살리므로 layers.mask 로).
let sightTick=0;function spriteSight(st){try{const S=window.__STORYWORLD_SIGHT24__,on=!!S?.enabled;if(!st?.group)return;if(on&&(++sightTick%12))return;
 /* R4076: 풀 덤불은 지역에 수백 개인데 보이는 것은 곁의 몇십 개다. 안 보이는 것은 가지(children)에서 떼어 두어, 화면마다 여러 번 도는 자리 계산·훑기가 건너뛰게 한다. 모두는 r4076All 이 안다(차례 그대로). 나무는 숲(R481)이 모두 봐야 해서 떼지 않는다 */
 for(const g of st.group.children){if(g.name!=='r212-tufts'&&g.name!=='r204-trees')continue;const all=g.name==='r212-tufts'?g.r4076All||(g.r4076All=new Set()):null,near=[];if(all)for(const sp of g.children)all.add(sp);
  for(const sp of all||g.children){if(all&&sp.parent!==g){all.delete(sp);continue;}const want=!on||S.pointVisible(sp.position.x,sp.position.z)?4:0;if(sp.layers.mask!==want)sp.layers.mask=want;if(want)near.push(sp);}
  if(all&&(near.length!==g.children.length||near.some((sp,i)=>sp!==g.children[i])))g.children=near;}}catch(e){fail(e);}}
// R412: 방에 들어온 뒤 R412 가 조형물을 벽에서 빼거나(보이는 발 자리) 등불을 솎거나 장식을 숨기면 발밑 그늘도 다시 깐다(그늘 판만 새로 — 지형은 그대로)
function shadowKey(rm){let k=String(rm?.props?.length||0);try{const s=window.__STORYWORLD_PROPS_TIDY_R412__?.inspect?.().stats;if(s)k+=':'+s.unwalled+':'+s.hidden+':'+s.lampsRemoved;}catch(_){}return k;}
function shadowSync(r,st,frame){try{const rm=roomOf(frame);if(!rm||!st?.group)return;const k=shadowKey(rm);if(st.shadowKey===k)return;st.shadowKey=k;
 const mesh=st.group.children.find(o=>o.name==='r204-prop-shadows');if(!mesh)return;const g=propShadowMesh(r.T,st.F,rm);if(!g){mesh.visible=false;return;}r.spatialResources.add(g);mesh.geometry=g;mesh.visible=true;stats.shadowSyncs=(stats.shadowSyncs||0)+1;}catch(e){fail(e);}}
function before(r,frame){try{
 const st=r.__r204;if(!eligible(r,frame)){if(st?.group)st.group.visible=false;if(r.__r204Hidden)restoreNative(r);return;}/* R211: 그룹이 없어도(빌드 실패·대기 중 지역 이탈) 가린 원래 지형을 되돌린다 — Codex #132 */
 // 새 지형이 준비되기 전에는 원래(사각) 지형·2D 바닥 그림을 보이지 않는다 — 맵에 들어설 때 옛 지형이 잠깐 보였다 통째로 바뀌는 '팝'·끊김 방지(사용자 "맵 변경 시 이상한 곳 보여주고 화면이 흔들림")
 const deco=!!ZONES[frame.zone]?.decorOnly;/* R215: 디테일 전용 — 원래 지형을 가리지 않는다 */
 const veil=()=>{if(deco)return;hideNative(r);if(Array.isArray(frame.commands))frame.commands=frame.commands.filter(c=>c?.owner?.kind!=='ground');stats.veiled=(stats.veiled||0)+1;};
 if(!st||st.gen!==r.sceneGeneration||st.zone!==frame.zone){build(r,frame);veil();return;}
 if(st.failed){if(r.__r204Hidden)restoreNative(r);return;}/* R211: 그림을 못 읽어 빌드가 실패하면 원래 지형으로 */if(st.pending){veil();return;}st.group.visible=true;
 if(r.sightState24&&st.sightState!==r.sightState24){for(const o of st.group.children)A.attachSight24?.(o.material,r.sightState24);st.sightState=r.sightState24;}
 if(deco){heroUniform(r,frame);if(!(++dimTick%30)){dimRoofs(r);interiorShell(r);}stats.frames++;return;}
 hideNative(r);heroUniform(r,frame);spriteSight(st);shadowSync(r,st,frame);stats.frames++;
 if(st.sand)st.sand.userData.sandClock.value=typeof time==='number'?time%4096:0;
 // 사각 방에 맞춰 그린 옛 바닥 무늬(R90·R92 floor 명령)는 새 바닥과 어긋나므로 이 지역에서만 뺀다
 if(Array.isArray(frame.commands)){const n0=frame.commands.length;
  frame.commands=frame.commands.filter(c=>!FLOOR_CMD.test(String(c?.owner?.id||'')));stats.floorCmdsDropped=n0-frame.commands.length;}}catch(e){fail(e);}}
// R228 방마다 다른 바닥(사용자 영상·디아블로·이터널리턴: 방이 바뀌면 바닥 결이 바뀐다). R224 방(r224Rooms) 사각형마다 그 지역 계열(진료·집·도시·대장간·기계·교단) 안에서
//  고정 시드로 고른 색 한 겹을 옅게 깔고, 가장자리 띠(0.35칸)는 조금 더 어둡게 해 방 경계가 깔개·타일 구역처럼 보이게 한다. 그림만(판정·길찾기 그대로).
const RFLOOR={clinic:[[.62,.78,.8],[.82,.84,.78],[.55,.66,.72]],home:[[.62,.42,.26],[.74,.55,.36],[.5,.32,.24]],urban:[[.56,.56,.6],[.66,.6,.52],[.46,.5,.56]],
 forge:[[.62,.36,.2],[.5,.4,.3],[.7,.48,.26]],machine:[[.42,.52,.66],[.5,.56,.6],[.36,.44,.58]],cult:[[.5,.16,.18],[.36,.2,.3],[.58,.26,.2]]};
// R435: 설원(ep1b09, R118 눈 질감)은 바깥 지면이라 방 깔개 띠가 눈 위에 그은 네모 선으로 보인다(사용자 2026-11-09 "설원쪽 … 네모난 선같은건 뭐야") → 깔지 않는다.
const NATURAL_FLOOR_R435=new Set(['ep1b09']);
const strHash=t=>{let h=2166136261;for(const ch of String(t)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
function roomFloorMesh(T,rm,cfg,zid){if(globalThis.__STORYWORLD_STORY_SET_R1740__?.rowsOf?.(rm)||prefs.rooms===false||prefs.roomFloors===false||NATURAL_FLOOR_R435.has(zid))return null;const R=rm?.exploration?.r224Rooms;if(!R?.length)return null;
 const pal=(/^cult/.test(zid||'')?RFLOOR.cult:RFLOOR[cfg?.kind])||RFLOOR.urban;const pos=[],col=[],idx=[];let n=0,k=0;
 const quad=(x0,y0,x1,y1,c,a,y)=>{pos.push(x0,y,y0, x1,y,y0, x1,y,y1, x0,y,y1);for(let i=0;i<4;i++)col.push(c[0],c[1],c[2]);idx.push(n,n+2,n+1,n,n+3,n+2);n+=4;};
 for(const q of R){if(q.plain||!(q.x1-q.x0>=2&&q.y1-q.y0>=2))continue;const h=strHash(zid+':'+q.id),c=pal[Math.abs(h)%pal.length],e=.35,y=.0102+(k++)*1e-5;
  const m=Math.max(...c),t=(a,d)=>c.map(v=>(1-a+a*v/m)*d);/* 곱하기 혼합: 바닥 무늬는 그대로, 색조만(1=그대로) */
  const a0=q.x0+.08,b0=q.y0+.08,a1=q.x1-.08,b1=q.y1-.08,ce=t(.6,.58);/* 가장자리 띠 네 줄(겹치지 않게) + 안쪽 */
  quad(a0,b0,a1,b0+e,ce,1,y);quad(a0,b1-e,a1,b1,ce,1,y);quad(a0,b0+e,a0+e,b1-e,ce,1,y);quad(a1-e,b0+e,a1,b1-e,ce,1,y);quad(a0+e,b0+e,a1-e,b1-e,t(.55,.97),1,y);}
 if(!n)return null;stats.roomFloors=k;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeBoundingSphere();return g;}
// R224 방 이름(이터널리턴식 구역 표시): 실내에서 다른 방(r224Rooms)에 들어서면 그 방 이름·용도를 잠깐 띄운다. 같은 방은 다시 띄우지 않고, 전투 중(room.engaged)·모달·서사 장면에서는 쉰다.
let lastRoomKey=null;
function roomLabelTick(){try{if(prefs.rooms===false||typeof room!=='object'||!room||typeof player!=='object'||!player||modal||loading||(typeof storyScene!=='undefined'&&storyScene))return;
 const L=room.exploration,R=L?.r224Rooms;if(!R?.length||!ZONES[room.id]?.decorOnly){lastRoomKey=null;return;}
 const x=player.x,y=player.y,r=R.find(q=>x>=q.x0&&x<q.x1&&y>=q.y0&&y<q.y1);if(!r)return;const k=room.id+':'+r.id;if(k===lastRoomKey)return;const first=lastRoomKey==null||!lastRoomKey.startsWith(room.id+':');lastRoomKey=k;if(first||room.engaged)return;
 const info=(L.worldR74?.rooms||[]).find(q=>q.id===r.id);const name=info?.name||info?.purpose;if(!name||typeof toast!=='function')return;
 toast('◇ '+name+(info.purpose&&info.purpose!==name?' · '+info.purpose:''),1.6);stats.roomLabels=(stats.roomLabels||0)+1;}catch(e){fail(e);}}
setInterval(roomLabelTick,400);
// perf-r97 이 인스턴스에 render 를 복사해 두므로 프로토타입과 인스턴스를 함께 감싼다.
// R260: 엔진은 그리기(C.render) 도중에 벽 위 테두리(r90 cap-rims)·모서리 선(r188 -edge)·벽 밑 띠(contact-skirt)를 다시 만들 때가 있다.
//  before() 는 그리기 전에만 숨기므로 새로 생긴 선이 그 한 프레임 보였다 사라졌다(사용자 "거미동굴처음에 검은선같은느낌들이 깜빡이는버그").
//  → 실제 GL 그리기(한 프레임에 여러 패스) 직전마다 한 번 더 숨긴다(새로 생긴 것만 골라 숨기므로 가볍다; 새 지형이 붙었거나 붙기를 기다리는 중이고, 디테일 전용이 아닐 때만).
function glGuard(r){const gl=r?.renderer;if(!gl||gl.__r260)return;const base=gl.render;if(typeof base!=='function')return;
 gl.render=function(...a){try{{const st=r.__r204,zid=typeof zone!=='undefined'?zone:null;
  const mine=st&&(st.gen===r.sceneGeneration||st.zone===zid)&&!st.failed&&!ZONES[st.zone]?.decorOnly&&(st.pending||st.group?.visible);/* 새 지형을 기다리는 중(입장 직후)도 */
  const first=!mine&&prefs.on&&zid&&ZONES[zid]&&!ZONES[zid].decorOnly&&typeof room!=='undefined'&&room?.id===zid&&roomOn(room)&&(typeof layer==='undefined'||layer==='STORY')&&!(st?.failed&&st.zone===zid);/* 입장 첫 프레임: 엔진이 그리기 안에서 장면을 막 만들어(spatialBuilt 는 그 뒤에 켜짐) before() 가 아직 못 본 경우 */
  if(mine||first){const n0=stats.hidden;hideNative(r);if(stats.hidden>n0)stats.lateHidden=(stats.lateHidden||0)+(stats.hidden-n0);}}}catch(e){fail(e);}return base.apply(this,a);};gl.__r260=true;}
const wrapFn=fn=>{if(fn.__r204)return fn;const w=function(frame){before(this,frame);try{glGuard(this);}catch(e){fail(e);}return fn.apply(this,arguments);};w.__r204=true;return w;};
C.render=wrapFn(C.render);
// Other overlays replace the outer function; its marker does not identify this renderer's installed hooks.
const wrappedRenderers=new WeakSet();
function wrapInst(){try{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;if(r&&Object.prototype.hasOwnProperty.call(r,'render')&&!wrappedRenderers.has(r)){wrappedRenderers.add(r);r.render=wrapFn(r.render);}}catch(e){fail(e);}}
setInterval(wrapInst,500);wrapInst();
function set(p){if(typeof p?.on==='boolean')prefs.on=p.on;if(typeof p?.widen==='boolean')prefs.widen=p.widen;if(typeof p?.skeleton==='boolean')prefs.skeleton=p.skeleton;if(typeof p?.inflate==='boolean')prefs.inflate=p.inflate;if(typeof p?.unify==='boolean')prefs.unify=p.unify;if(typeof p?.rooms==='boolean')prefs.rooms=p.rooms;if(typeof p?.borderRuns==='boolean')prefs.borderRuns=p.borderRuns;if(typeof p?.edge==='boolean')prefs.edge=p.edge;if(typeof p?.round==='boolean')prefs.round=p.round;try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}return{...prefs};}
window.__STORYWORLD_CAVE_R204__=Object.freeze({revision:REV,set,roofVoidAt:keepVoid,decalKinds:id=>{const m=ZONES[id]?.decalMix;return m?[...new Set([...m.near,...m.open].map(q=>q[0]))].sort((a,b)=>a-b):null;}/* R810 검사용: 지역 데칼 칸 목록 */,skeletonPoints,inflate,teeth,interiorProps,furnish,themeProps,themeDeny:()=>Object.fromEntries(Object.entries(THEME_DENY).map(([k,v])=>[k,v.source])),zoneKind:id=>ZONES[id]?.decorOnly?ZONES[id].kind:null/* R1062 검사용 */,zones:Object.keys(ZONES),rowOf:id=>ZONES[id]||null/* R1740 검사용 */,field,topHeight:(F,z,x,y)=>topHeight(F,ZONES[z],x,y),rimTop:(F,z,x,y)=>rimTop(F,ZONES[z],x,y),at,
 inspect:()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three,st=r?.__r204,F=st?.F;return{revision:REV,prefs:{...prefs},active:!!st?.group?.visible,zone:st?.zone||null,field:F?{ms:F.ms,bulgedCells:F.bulgedCells,protect:F.protect,size:[F.W,F.H]}:null,stats:{...stats},lastError};}});
})();
