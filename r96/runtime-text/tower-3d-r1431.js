// R1431 무한의 탑 — 완전 3D 보스방(사용자 2026-12-07 05:56Z "무한의탑 3d 보스방은 모든게 3d화 해서 완전 3d플레이로", 05:57Z "투사체와 이펙트는 1인칭이나 쿼터뷰등
//  시점따라 화면에 맞게 계산해서 적용", "이펙트가 조금 멀리서 부터 보이면 좀 낫지 않을까", 06:0xZ "응 구현해").
//  설계: dots-requests/SW-TOWER01/tower-3d-room-design.md, 계획 plans/survival-4wing-boss-plan.md 6절.
//
//  · 방: 24×24 m(4 m 격자 6×6), 가운데 지름 12 m 결투단, 기둥 4·층수 비석 1·실 다발 2·북쪽 봉인문(문짝 2장). 영웅 1 : 3D 보스 1 결투장.
//    방 그림: Dots SW-TOWER01 r1 **후보**(assets/r1431, 7분야 심사 전 — 최종 아트 아님) 조립본 glb + layout.json 충돌. 주기마다 아틀라스 A→B→C.
//    자산을 못 읽으면 **임시판**(three.js 상자·원기둥, 단색)으로 떨어진다. 층 구간별 방 R1~R6(10층마다, 60층 뒤 다시)은 ROOMS 표 — R2~R6 은 R1 모양을 빌리고 그림만 아스트라 SW-TOWER-GPT(후보)로 바꾼 판(그림을 못 읽으면 색조 임시판).
//    ※ 게임 카메라는 +x+y 대각선(쿼터뷰)에서 본다. 요청서는 '+Z 정면'을 가정해 남쪽만 난간으로 적었지만, 게임에서는 동쪽 벽·남동 기둥도 영웅을 가린다
//      → 임시판은 남·동을 1 m 난간, 남동 기둥을 그루터기로 낮춘다(modules({low:['S']}) 로 요청서 배치도 만들 수 있음). glb 는 동쪽 벽을 난간(W04) 모양으로 바꾸고 남동 기둥을 그루터기로 낮춘다(viewRole).
//  · 같은 three 렌더러·같은 WebGL 문맥에 붙인다(새 문맥·새 렌더러 없음). 탑 메시는 모두 userData.r1055Skip·r451(수묵 R1055·국지광 R451 제외).
//    엔진 2D 바닥·벽은 숨긴다: 지형 메시 layers.mask=0(원래 값 기억, R204 방식), 바닥·출구·표식 그림 명령은 render 감싸기에서 frame.commands 로 뺀다.
//  · 충돌: 엔진과 같은 길(__STORYWORLD_EXPLORATION__.layout → explorationBlocked)로, floorCells·floorRects·walls 를 한곳(buildLayout)에서 같이 만든다.
//    문이 열리면 새 지형 객체로 바꿔 끼운다(엔진 색인이 객체별 캐시). 결투 공간(가운데 16×16 m)에는 충돌 물체가 없다.
//  · 보스: 방에 room.towerR1431=true(무한생존 표시는 붙이지 않음) → R1396 이 지정표의 3D 보스를 설정과 상관없이 3D 로 그린다.
//    GPU 문맥을 잃었을 때만(R1781: 사용자 "무한의탑은 항상 3d" — 낮은 성능 단계는 더는 2D 로 바꾸지 않음) room.tower2dR1431=true 로 2D 로 바꾸고 화면에 알린다. 한 층에 보스 1명, 층을 넘기면 이전 보스 GLB 의 GPU 자원을 푼다.
//    층 f 보스 = 명단[(f−1) mod N], 주기 k=⌊(f−1)/N⌋, 체력 ×1.35^k(k≥20 부터 ×1.15)·피해 ×1.18^k. 명단 = 이야기 지역 보스·중간보스 중 R1396 표가 3D 인 것(서사 순서).
//  · 이펙트·투사체를 시점에 맞는 3D 판으로(그림 시트는 엔진 것을 그대로):
//      공중 이펙트(주인 effect·hazard 의 그림) → 카메라를 향하는 빌보드 판   바닥 이펙트(groundAligned 그림) → 바닥에 눕힌 판
//      투사체(주인 projectile 의 그림) → 실제 3D 자리, 카메라를 향하되 그 카메라에 비친 진행 방향으로 돌림 + 지나온 자리 3칸 꼬리(같은 그림, 옅게)
//    크기는 미터(화면 픽셀 ÷ pixelsPerUnit)라 쿼터뷰에서는 지금 2D 와 같은 크기·자리. 가까운 거리 흐리기: 카메라에서 near(1.5 m) 안은 안 보이고 다음 2 m 에서 서서히.
//    R1431d: 아스트라 SW-ASTRA4 ④ 전투 이펙트 시트 18종(E01~E18)을 이 판들이 프레임 애니메이션으로 재생 — 보스 패턴 예고(보스 발밑 E03)·비행(방 계열 E13~E18, 줄 모양 E04)·착탄(E05 파열+E02)·근접(E01)·위상(E11·E07)·처치(E08)·클리어(E10·E12·E09)·저주 낙인(E06).
//      시트를 못 읽으면 그 이펙트만 엔진 그림 그대로. 알파는 R1369 규칙(sfxAlpha). 탑 보스방 안에서만.
//    영웅 자신의 이펙트는 카메라가 가까울 때 몸 앞 1 m 로 민다(쿼터뷰는 카메라가 멀어 0). 알파는 R1369 가 정한 값을 그대로 받는다(CommandScene 맨 안쪽에서 가로챔).
//    3D 판으로 바꾸지 않는 것(엔진 2D 겹그림 그대로): 선·면으로 그린 것(보스 예고·범위·궤적 fill/stroke), 자르기(clip)가 있는 그림(R1369 위험 범위 안쪽),
//      영웅·몹 몫으로 그린 이펙트(오라·보호막 등 owner 가 hero·enemy), 소품·접촉 그림자, 글자(피해 숫자).
//  · 7분야 심사 2차(2026-12-07 평균 7.24 미달 → 손질): ① 조명·색 — 조명 없는 재질의 밝기 배율을 바닥·벽 따로(GLB_GAIN: A·B 올림, C 는 노출을 낮추고 먹색·종이빛 색조),
//      결투단 가운데 따뜻한 머리 위 빛(바닥 위 '곱하기 밝힘' 판 — 장면 조명 아님), 벽 쪽 먹 번짐으로 가장자리만 어둡게. ② 연출 — 보스 시작 자리를 결투단 가운데로(북쪽 3 m → .5 m),
//      봉인문이 열리면 문틀 금테+빛기둥(문 이펙트, 바닥 예고 아님). ③ 실내 — 북·서 벽에만 붙는 꾸밈(방마다 구성이 다름, 결투 공간 밖·충돌 없음·둥근 그림자 없음)과 바닥 겹무늬(금·옅은 진),
//      동·남 난간 너머 아래층 윤곽. ④ 카메라 — 탑 보스방에서만 12% 확대(나가면 되돌림, 기울이기·돌리기 없음). 층 넘김에는 짧은 먹 번짐 전환.
//      ※ 이 꾸밈·빛·겹무늬·아래층은 모두 코드로 만든 **임시판**(three.js 기본 도형·캔버스 그림)이다 — 최종 아트 아님. Dots 방 그림(R2~R6 포함)이 오면 바꾼다.
//  · 방 그림 R2~R6(2026-12-07 아스트라(GPT) SW-TOWER-GPT 그림 — **후보**, 7분야 심사 전·최종 아트 아님): 모양·충돌은 R1 glb 그대로 빌리고, 조각마다 그림 칸을 바꾼다.
//      바닥판 → floor(4 m 에 한 장), 결투단 → dais, 북벽 4 m 판 4장 → north(4×6 m 부조 한 칸씩), 그 밖의 벽·난간·모서리·문 옆 채움·상인방 → wall, 기둥·문틀·문짝·비석·실 다발 → pillar.
//      그림 좌표는 glb 의 아틀라스 좌표 대신 방 기준 미터로 다시 만든다(skinUV). 주기(A·B·C)는 색 배율만 바꾼다(SKIN_CYCLE). 한 장이라도 못 읽으면 전부 버리고 지금 임시 색조판(R1 그림+색조) 그대로.
//      R1(1~10층·61~70층…)은 Dots glb·아틀라스 A→B→C 그대로. 꾸밈·빛·겹무늬는 여전히 코드 임시판.
//  · 3차 손질(2026-12-07 7분야 재심사 — "모든 층이 똑같은 배치·색만 바뀜", "벽 꾸밈이 가장자리 어둠에 묻힘", "임시판만 흰 막대 난간", "큰 보스 머리가 체력 막대에 잘림"):
//      ① 방 구조 표(STRUCT): 방마다 기둥 수·자리·굵기·높이, 결투단 모양(8각·4각 두 단·6각 이·겹고리·7각)·테두리가 다르다. glb 방은 원래 기둥 4개를 숨기고 같은 기둥 조각을 그 방 자리에 세운다. 충돌(structBoxes)도 같이 바뀐다 — 결투 공간 16×16 m·문 길은 그대로.
//      ② 빛 가장자리 구조물(화로·등주·유리 파편, 방마다 2~3점): 벽에서 1.2 m 넘게 떨어져 자기 불빛·바닥 빛을 가진다(코드 **임시판**). ③ 임시판(glb 실패)도 같은 구조·돌결 그림, 난간 덮개·문틀은 벽 밝기 1.3배 이하의 돌 띠.
//      ④ 큰 보스: 3D 보스의 실제 머리 꼭대기(화면)가 보스 체력 막대 아래쪽보다 위면 그 층은 확대 1.0배, 그래도 걸리면 보스 시작 자리를 화면 아래로 최대 4 m 옮긴다(결투 공간 안).
//  · 시점: 지금은 엔진 쿼터뷰 고정(카메라를 기울이거나 돌리지 않음). 1인칭·가까운 3인칭은 사용자 결정 대기 — 카메라 거리는 CAM.distance 매개변수로만 열어 둔다.
//  · 입구: window.__STORYWORLD_TOWER_R1431__ enter({floor})·advance()·exit()·state(). 주소 ?tower=N(게임이 시작되면 N층으로). 무한생존 허브(R1430)가 이 API 를 부른다.
//    탑 안에서는 저장·처치 보상(경험치·포인트 떨굼)·지역 완료 처리를 하지 않는다(보상은 R1430 설계). 영웅이 쓰러지면 들어오기 전 자리로 돌아간다.
//  · 정식 입구: 무한생존 허브 북쪽 포탈(R1430 registerWing('N') — 있으면 등록, 없으면 기다림). 해금 = 결말 기록(R950) 또는 시험용 표시.
//  · 미검증: 실제 GPU·실기기 모바일·자연 플레이, R1430 포탈과의 실제 왕복(그 오버레이가 아직 없음), 1인칭(미구현). 헤드리스 소프트웨어 렌더 검사만(r96/qa/r1431).
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_TOWER_R1431__)return;
const REV='R1431-tower-3d-11';
const SPEC=Object.freeze({size:24,grid:4,wallT:.4,wallH:6,railH:1,daisR:6,daisH:.15,duel:16,pillarH:6,pillarR:.6,steleH:1.6,doorW:2,doorH:2.35});
const NEAR=1.5,FADE_SPAN=2,HERO_FX_PUSH=1,TRAIL_N=3,TRAIL_ALPHA=Object.freeze([.28,.18,.09]),AIR_BIAS=.75,GROUND_Y=.055,HOST_LAYER=2,FLOOR_LAYER=1,FLOOR_ORDER=.5;
const GLB_URL='assets/r1431/SW-TOWER01_room_assembled.glb',LAYOUT_URL='assets/r1431/SW-TOWER01_layout.json',ATLAS_URL=v=>'assets/r1431/SW-TOWER01_atlas_'+v+'.png';
// 층 구간별 방(10층마다 바뀌고 60층 뒤 R1 부터 다시). 자료 표 — 방 그림이 오면 glb·layout·atlas 경로만 넣는다.
//  R1 = Dots SW-TOWER01 r1(후보, 7분야 심사 전). R2~R6 은 R1 모양을 빌린 임시판(temp) — 그림만 아스트라 SW-TOWER-GPT(skin, 후보)로 바꾸고, 그림을 못 읽으면 색조(tint)만 바꾼 판.
//  이름은 스토리 모드의 그 장 보스방(요청서 SW-TOWER-GPT 2부) — 새 지역·설정을 지어내지 않는다.
const SKIN_SLOTS=Object.freeze(['floor','wall','pillar','dais','north']);
const skinUrls=id=>Object.freeze(Object.fromEntries(SKIN_SLOTS.map(k=>[k,'assets/r1431/SW-TOWER-GPT_'+id+'_'+k+'.webp'])));
const ROOMS=Object.freeze([
 {id:'R1',floors:[1,10],name:'1부 · 악마화 나무의 정원·소환진·지옥문',glb:GLB_URL,layout:LAYOUT_URL,atlas:ATLAS_URL,tint:[1,1,1],temp:false,skin:null},
 {id:'R2',floors:[11,20],name:'1부 병원 · 격리병동·주사실',glb:null,layout:null,atlas:null,tint:[.8,1.06,1.04],temp:true,skin:skinUrls('R2')},
 {id:'R3',floors:[21,30],name:'2부 7대죄 호텔 · 탐식 주방·색욕 바·불타는 식당',glb:null,layout:null,atlas:null,tint:[1.16,.96,.72],temp:true,skin:skinUrls('R3')},
 {id:'R4',floors:[31,40],name:'기계 회랑 · 카이로스 기계 회랑·중앙 제어',glb:null,layout:null,atlas:null,tint:[1.12,.82,.78],temp:true,skin:skinUrls('R4')},
 {id:'R5',floors:[41,50],name:'사몽 · 서막 원형 광장·꿈 유리',glb:null,layout:null,atlas:null,tint:[.94,.82,1.2],temp:true,skin:skinUrls('R5')},
 {id:'R6',floors:[51,60],name:'교단 · 교단 지역·마지막 결전',glb:null,layout:null,atlas:null,tint:[1.22,1.22,1.16],temp:true,skin:skinUrls('R6')}
].map(r=>Object.freeze({...r,family:r.id,variant:1,floors:Object.freeze(r.floors),tint:Object.freeze(r.tint)})));
// 방 변주(2026-12-07 아스트라 SW-ASTRA4 ③ 탑 방 변주 12종 — **후보**, 7분야 심사 전·최종 아트 아님. 적용 안내: "V2 는 61~120층, V3 는 121~180층 시안, T1~T6 순으로 10개 층씩").
//  한 규칙: 60층 한 바퀴(LAP)마다 변주가 바뀐다 — 1~60층 = 기본(R1~R6), 61~120층 = V2, 121~180층 = V3, 181층부터는 V2·V3 를 60층씩 번갈아(181~240 V2, 241~300 V3 …).
//   안내문은 180층 뒤를 정하지 않아 작업 지시("안내에 없으면 그 뒤는 V2·V3 를 번갈아")를 따랐다. 기본판(1~60층)은 첫 바퀴에만 나온다.
//  변주 방은 같은 계열(family)의 모양·충돌·꾸밈을 빌리고 그림(바닥·벽·기둥/문틀·결투단 4칸)과 구조 표(STRUCT — 기둥·결투단 모양)만 다르다. 북벽 4 m 판은 벽 칸을 그대로 반복한다(북벽 부조 그림은 납품에 없음).
//  결투단 칸은 가운데 무늬 한 장(문자반·팔각 테·겹고리)이라 지름 12 m 단 전체에 한 번만 입힌다(daisOnce). 그림을 한 장이라도 못 읽으면 그 계열의 임시 색조판(R1 계열은 Dots 아틀라스 B·C)으로 떨어진다.
//  예전의 '보스 명단 주기마다 아틀라스 A→B→C'는 이 규칙으로 합쳤다: 아틀라스 글자 = 변주 번호('ABC'[변주−1]) — 변주 그림을 못 읽었을 때의 대체판·임시판 색에만 쓰인다.
const LAP=60,VARIANT_SLOTS=Object.freeze(['floor','wall','pillar','dais']);
const variantOf=f=>{const n=Math.floor(+f),k=Math.floor(((fin(n)&&n>=1?n:1)-1)/LAP);return k===0?1:(k%2===1?2:3);};
const varUrls=id=>Object.freeze(Object.fromEntries(VARIANT_SLOTS.map(k=>[k,'assets/r1431/SW-ASTRA4_'+id+'_'+k+'.webp'])));
const VARIANT_NOTE=Object.freeze({R1V2:'재 덮인 뿌리 문',R1V3:'핏빛 뿌리 꽃',R2V2:'정전 병동',R2V3:'물 고인 병동',R3V2:'식은 연회',R3V3:'뒤집힌 무도회장',R4V2:'멈춘 시계 심장',R4V3:'냉각 회랑',R5V2:'거울 미로의 심장',R5V3:'물 위의 교실',R6V2:'신경 성가대',R6V3:'흰 수술 제단'});
// 바닥 한 장의 크기(m). 기본 4 m. 무늬가 큰 판(흑백 대리석·먹색 실금)은 8 m 에 한 장 — 4 m 로 깔면 무늬가 너무 잘게 되풀이돼 전투가 묻힌다(콘셉트 그림의 무늬 크기에 맞춤)
const VARIANT_FLOOR_M=Object.freeze({R3V3:8,R6V3:8});
const VARIANTS=Object.freeze(ROOMS.flatMap(r=>[2,3].map(v=>{const id=r.id+'V'+v;return Object.freeze({...r,id,family:r.id,variant:v,floors:Object.freeze([r.floors[0]+LAP*(v-1),r.floors[1]+LAP*(v-1)]),note:VARIANT_NOTE[id],temp:true,skin:varUrls(id),daisOnce:true,floorM:VARIANT_FLOOR_M[id]||4});})));
const ALL_ROOMS=Object.freeze([...ROOMS,...VARIANTS]);
const famOf=id=>{const m=/^R[1-6]/.exec(String(id||''));return m?m[0]:'R1';};
const roomOf=f=>{const n=Math.floor(+f),k=fin(n)&&n>=1?n:1,base=ROOMS[Math.floor((k-1)/10)%ROOMS.length],v=variantOf(k);return v===1?base:VARIANTS.find(q=>q.family===base.id&&q.variant===v)||base;};
const skinOf=room=>(room&&room.skin)||null;
const assetsOf=room=>{const own=!!(room&&room.glb&&room.layout),src=own?room:ROOMS[0];return {glb:src.glb,layout:src.layout,atlas:src.atlas,borrowed:!own};};
// glb 조각의 게임 속 역할: 게임 카메라는 남동(+x+z)에서 본다 → 동쪽 6 m 벽은 남쪽 난간(W04) 모양으로 바꾸고 남동 기둥은 그루터기로 낮춘다(안 그러면 영웅을 가린다).
function viewRole(name){const n=String(name||'');if(/^D02_leaf_[LR]$/.test(n))return 'leaf';if(/^P02$/.test(n))return 'stele';if(/^E_-?\d+$/.test(n))return 'rail';if(/^P01_9_8$/.test(n))return 'stump';return 'keep';}
// 조명 없는 재질의 밝기 배율(선형 색 공간 — 화면 밝기로는 약 ^(1/2.2)). 2차 심사 전: A·B 2.3, C 1.05 한 값. 바닥을 벽보다 밝게 해 방 가운데가 읽히게 한다.
const fz=o=>Object.freeze(o);
const GLB_GAIN=fz({A:fz({floor:7.4,wall:4.6}),B:fz({floor:8.2,wall:5}),C:fz({floor:.4,wall:.44})});
// 아스트라 방 그림: 조각 이름 → 그림 칸. 북벽의 4 m 판(N_±10·N_±6)만 부조(north) — 문 옆 3 m 채움·상인방은 부조가 잘리므로 벽 그림.
function skinSlot(name){const n=String(name||'');if(/^F02$/.test(n))return 'dais';if(/^F0[13]/.test(n))return 'floor';if(/^N_-?\d+$/.test(n))return 'north';if(/^(P0[123]|D0[12])(_|$)/.test(n))return 'pillar';return 'wall';}
// 방 기준 좌표(미터, x=동 y=위 z=남)와 면 방향 → 그림 좌표. 바닥 4 m·벽 4 m·기둥 2 m·결투단 6 m 에 한 장, 북벽 부조는 4 m(가로)×6 m(세로) 한 칸에 한 장.
//  세로 면은 방 안에서 볼 때 그림이 뒤집히지 않게 면 방향에 따라 가로를 뒤집는다.
function skinUV(slot,p,n){const x=p[0],y=p[1],z=p[2],ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);
 if(slot==='floor')return [x/4,-z/4];
 if(slot==='north'&&az>=ax&&az>=ay)return [(x+SPEC.size/2)/4,y/SPEC.wallH];
 const s=slot==='pillar'?2:slot==='dais'?6:4;if(ay>ax&&ay>az)return [x/s,-z/s];
 return ax>az?[(n[0]<0?z:-z)/s,y/s]:[(n[2]<0?-x:x)/s,y/s];}
// 방 그림 밝기 배율(선형 색 공간). 그림은 어두운 칸만 미리 감마로 들어 올려 두었다(자산표). 헤드리스 화면의 방 구역 평균 밝기 55 이상·거의 검은 화소 40% 이하가 되게 맞춘 값.
const SKIN_GAIN=fz({R2:fz({floor:1,wall:1.8,pillar:1.2,dais:1,north:1.6}),R3:fz({floor:1.5,wall:2,pillar:1.6,dais:1.5,north:2}),R4:fz({floor:1.5,wall:2,pillar:1.6,dais:1.4,north:2.1}),
 R5:fz({floor:1.5,wall:1.7,pillar:1.6,dais:1.4,north:1.8}),R6:fz({floor:.6,wall:1.4,pillar:1.5,dais:.55,north:.9})});
// 주기(A·B·C): 방 그림은 그대로 두고 색만 — B 는 살짝 붉게, C 는 노출을 낮추고 먹·종이빛
// 변주 방 그림 밝기 배율(같은 기준: 헤드리스 방 구역 평균 55 이상·거의 검은 화소 40% 이하). 북벽은 벽 칸을 쓴다(north = 북벽 판에 곱하는 값).
const VAR_GAIN=fz({R1V2:fz({floor:1.5,wall:2,pillar:1.6,dais:1.5,north:2}),R1V3:fz({floor:1.5,wall:2,pillar:1.6,dais:1.5,north:2}),R2V2:fz({floor:1,wall:1.6,pillar:1.2,dais:1,north:1.5}),R2V3:fz({floor:1.1,wall:1.6,pillar:1.2,dais:1,north:1.5}),
 R3V2:fz({floor:1.5,wall:2,pillar:1.6,dais:1.5,north:2}),R3V3:fz({floor:.9,wall:1.9,pillar:1.6,dais:1.3,north:1.9}),R4V2:fz({floor:1.5,wall:2,pillar:1.6,dais:1.4,north:2}),R4V3:fz({floor:1.5,wall:2,pillar:1.6,dais:1.4,north:2}),
 R5V2:fz({floor:1.5,wall:1.7,pillar:1.6,dais:1.4,north:1.8}),R5V3:fz({floor:1.5,wall:1.9,pillar:1.6,dais:1.4,north:1.9}),R6V2:fz({floor:.9,wall:1.3,pillar:1.3,dais:.7,north:1.1}),R6V3:fz({floor:.5,wall:.75,pillar:1.3,dais:.42,north:.7})});
const SKIN_CYCLE=fz({A:fz({gain:1,tint:fz([1,1,1])}),B:fz({gain:1,tint:fz([1.06,.96,.96])}),C:fz({gain:.8,tint:fz([1,.84,.62])})});
function skinColor(id,slot,atlas){const g=SKIN_GAIN[id]||VAR_GAIN[id],c=VAR_GAIN[id]?SKIN_CYCLE.A:SKIN_CYCLE[atlas]||SKIN_CYCLE.A;/* 변주 방은 자기 그림이 곧 변주라 색 배율을 더 얹지 않는다 */if(!g||!fin(g[slot]))return null;return [g[slot]*c.gain*c.tint[0],g[slot]*c.gain*c.tint[1],g[slot]*c.gain*c.tint[2]];}
// 임시판(상자 방) 색 배율
/* 임시판 돌결 그림(밝은 회색 바탕 #e2e2e2 = 선형 .76 + 줄눈·얼룩)을 곱해도 단색일 때와 같은 밝기가 되게 하는 배율 */const PH_MAP_GAIN=2.15;
const PH_GAIN=fz({A:fz({floor:1.6,wall:2.5}),B:fz({floor:1.7,wall:2.6}),C:fz({floor:.5,wall:.6})});
// 아틀라스별 색조: C(잿빛 흰 돌)는 먹·종이빛으로 살짝 물들여 같은 탑의 다른 층으로 읽히게(채도 조금)
const GRADE=fz({A:fz({tint:fz([1,1,1])}),B:fz({tint:fz([1.04,.98,.98])}),C:fz({tint:fz([1,.88,.72])})});
// 빛·겹무늬·문 강조 자료. pool = 결투단 가운데 따뜻한 머리 위 빛(바닥 위 곱하기 밝힘 판: 화면색 ×(1+세기·그림)). strength 는 화면 밝기 기준 더하는 배율(가운데).
const LIGHT=fz({pool:fz({x:0,z:0,r:11,y:.17,color:fz([1,.82,.56]),strength:fz({A:.95,B:.95,C:.3})}),
 floorLayer:fz({opacity:fz({A:.3,B:.34,C:.4}),inkEdge:.42}),door:fz({y0:0,column:5.2,ground:false,color:0xf4c869})});
const TOWER_ZOOM=1.12,TRANSITION=fz({ms:420});
const STUMP=.2,WING_KEY='storyworld.r1431.tower.unlock',FINALE_REC='storyworld.r950.finale.rec';
// 임시판 색(아틀라스 A·B·C 자리): A 흑요+은, B 실금이 먹붉은 색, C 잿빛 흰 돌+먹색 실금
// 임시판 색조: 장면에 조명이 없어도 읽히도록 밝기를 올린 값(최종 색은 Dots 아틀라스)
const ATLAS_TINT=Object.freeze({A:0x3a3b46,B:0x46303a,C:0x77746b});
const ATLAS_TRIM=Object.freeze({A:0x8a90a0,B:0x8e3a40,C:0x2a2a30});
const LOCK2D=new Set(['u204','u205','last302','last303']);
const CAM={distance:null,near:NEAR,span:FADE_SPAN};// distance=null → 엔진 카메라 그대로(쿼터뷰). 숫자를 넣으면 그 거리의 카메라로 흐리기·밀기만 계산(시점 자체는 사용자 결정 뒤).
const stats={transitions:0,enters:0,floors:0,clears:0,exits:0,hidden:0,dropped:0,saveBlocked:0,fallbacks:0,errors:0,frames:0};let lastError=null;
const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,400);};
const G=(f,d)=>{try{const v=f();return v===undefined?d:v;}catch(_){return d;}};
const fin=Number.isFinite;

// ───────── 순수 계산(r96/qa/r1431 CPU 검사가 직접 부른다) ─────────
// 방 모듈(방 한가운데 바닥이 원점, x=동, z=남, 미터). 임시판: 모양·치수만 요청서를 따르고 그림은 없다.
function modules(opt){const low=new Set((opt&&opt.low)||['S','E']),S=SPEC,H=S.size/2,T=S.wallT,out=[],st=opt&&opt.room?structOf(opt.room):null;
 const add=m=>{out.push(Object.assign({tempR1431:true,collide:false,shape:'box',y:0,rotY:0},m));};
 let n=0;for(let j=0;j<6;j++)for(let i=0;i<6;i++){const edge=i===0||j===0||i===5||j===5;add({name:(edge?'F03':'F01'+'abc'[(i+2*j)%3])+'_'+(n++),type:'floor',variant:edge?'edge':'abc'[(i+2*j)%3],x:-H+2+4*i,z:-H+2+4*j,w:4,d:4,h:.1,y:-.1});}
 add({name:'F02',type:'dais',shape:'cyl',x:0,z:0,r:S.daisR,w:S.daisR*2,d:S.daisR*2,h:S.daisH,drawH:.04,sides:st?st.dais.sides:48,rim:st?st.dais.rim:'none',rot:st?st.dais.rot:0});
 const sideH=s=>low.has(s)?S.railH:S.wallH,sideT=s=>low.has(s)?'rail':'wall',c=H-T/2;
 // 벽: 4 m 조각 6개씩. 북쪽 가운데에는 봉인문(D02), 남쪽 가운데에는 입구 문틀(D01)이 끼어 가운데 두 조각이 3 m 로 줄어든다.
 for(const s of ['N','S','E','W']){const horiz=s==='N'||s==='S',sg=s==='N'||s==='W'?-1:1,gate=s==='N'||s==='S';
  const spans=gate?[[-12,-8],[-8,-4],[-4,-1],[1,4],[4,8],[8,12]]:[[-12,-8],[-8,-4],[-4,0],[0,4],[4,8],[8,12]];
  spans.forEach(([a,b],i)=>{const mid=(a+b)/2,len=b-a;add({name:(low.has(s)?'W04':i%2?'W02':'W01')+'_'+s+i,type:sideT(s),side:s,x:horiz?mid:sg*c,z:horiz?sg*c:mid,w:horiz?len:T,d:horiz?T:len,h:sideH(s),collide:true});});}
 for(const [sx,sz,a,b] of [[-1,-1,'N','W'],[1,-1,'N','E'],[-1,1,'S','W'],[1,1,'S','E']])add({name:'W03_'+a+b,type:'corner',x:sx*(H-.3),z:sz*(H-.3),w:.6,d:.6,h:low.has(a)&&low.has(b)?S.railH+.2:S.wallH+.2,collide:true});
 // 문: D01 남쪽 입구(늘 닫힘 — 포탈로 들어온 자리), D02 북쪽 봉인문(층을 깨면 열림)
 add({name:'D01_frame',type:'frame',side:'S',x:0,z:c,w:S.doorW,d:T,h:S.doorH});add({name:'D01_block',type:'door',side:'S',x:0,z:c,w:S.doorW,d:T,h:S.railH,collide:true});
 add({name:'D02_frame',type:'frame',side:'N',x:0,z:-c,w:S.doorW,d:T,h:S.doorH});add({name:'D02_lintel',type:'lintel',side:'N',x:0,z:-c,w:S.doorW,d:T,h:sideH('N')-S.doorH,y:S.doorH});
 add({name:'D02_block',type:'door',side:'N',x:0,z:-c,w:S.doorW,d:T,h:S.doorH,collide:true,seal:true});
 add({name:'D02_leaf_L',type:'leaf',x:-S.doorW/2,z:-c+.08,w:S.doorW/2,d:.12,h:S.doorH,hinge:-1});add({name:'D02_leaf_R',type:'leaf',x:S.doorW/2,z:-c+.08,w:S.doorW/2,d:.12,h:S.doorH,hinge:1});
 for(let k=0;k<3;k++)add({name:'D02_stair_'+k,type:'stair',x:0,z:-H-.5-k*.6,w:S.doorW,d:.6,h:.2*(k+1)});
 // 기둥 4개(결투 공간 밖 모서리). 카메라 쪽(남동) 기둥은 영웅을 가리지 않게 그루터기로 그린다(규격 높이 h 는 6 m 그대로, drawH 만 낮춤).
 if(st){st.pillars.forEach((q,i)=>add({name:'P01_'+i,type:'pillar',shape:'cyl',x:q.x,z:q.z,r:q.r,w:q.r*2,d:q.r*2,h:S.pillarH,drawH:q.h,collide:true}));
  featuresOf(opt.room).forEach((f,i)=>add({name:'FX_'+i,type:'feature',kind:f.kind,x:f.x,z:f.z,w:f.r*2,d:f.r*2,h:1.2,collide:true}));}
 else for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const near=low.has('S')&&low.has('E')&&sx>0&&sz>0;add({name:'P01_'+(sz<0?'N':'S')+(sx<0?'W':'E'),type:'pillar',shape:'cyl',x:sx*10,z:sz*10,r:S.pillarR,w:S.pillarR*2,d:S.pillarR*2,h:S.pillarH,drawH:near?1.2:S.pillarH,collide:true});}
 add({name:'P02',type:'stele',x:3.2,z:-10.4,w:.9,d:.36,h:S.steleH,collide:true});
 add({name:'P03_a',type:'chain',x:-7,z:-10.9,w:.5,d:.3,h:5,y:1});add({name:'P03_b',type:'chain',x:-10.9,z:5,w:.3,d:.5,h:5,y:1});
 return out;}
// 방마다 다른 구조(3차 손질 — 재심사 "모든 층이 기둥 하나·아치·번호판·둥근 단 배치가 똑같고 색만 바뀜"): 기둥 수·자리·굵기·높이, 결투단 모양(sides 각형)·테두리(rim), 빛 가장자리의 벽 쪽 구조물(features).
//  모두 결투 공간(가운데 16×16 m) 밖·문 길 밖. 충돌도 여기서 같이 나온다(structBoxes). R1 은 Dots 원래 배치. 그림은 같은 텍스처 계열(기둥 칸), 구조물은 코드 **임시판**.
const PL=(x,z,h,r)=>fz({x,z,h:h==null?SPEC.pillarH:h,r:r==null?.675:r}),FT=(kind,x,z)=>fz({kind,x,z,r:.45,light:1,pool:3.2,collide:true,temp:true});
const STRUCT=fz({
 R1:fz({pillars:fz([PL(-9.45,-8.85),PL(9.45,-8.85),PL(-9.45,8.85),PL(9.45,8.85,1.2)]),dais:fz({sides:48,rim:'none',rot:0}),features:fz([FT('brazier',-5.6,-9),FT('brazier',-9,-5.2)])}),
 R2:fz({pillars:fz([PL(-9.45,-8.85,6,.5),PL(-4.7,-9.4,6,.5),PL(4.7,-9.4,6,.5),PL(9.45,-8.85,6,.5),PL(-9.4,-3,6,.5),PL(-9.4,2.6,6,.5)]),dais:fz({sides:8,rim:'band',rot:Math.PI/8}),features:fz([FT('lamp',-7,-9),FT('lamp',-9,-6)])}),
 R3:fz({pillars:fz([PL(-9.45,-8.85),PL(9.45,-8.85)]),dais:fz({sides:4,rim:'step',rot:0}),features:fz([FT('brazier',-5.2,-9),FT('brazier',-9,-4.8),FT('brazier',-9,1.5)])}),
 R4:fz({pillars:fz([PL(-9.6,-8.9,6,.38),PL(-9.6,-4.5,6,.38),PL(-9.6,0,6,.38),PL(-9.6,4.5,6,.38),PL(-9.6,8.9,6,.38),PL(-4.8,-9.6,6,.38),PL(4.8,-9.6,6,.38),PL(9.6,-9.6,6,.38)]),dais:fz({sides:6,rim:'teeth',rot:0}),features:fz([FT('lamp',-7.2,-9),FT('lamp',-9,-6.7)])}),
 R5:fz({pillars:fz([PL(-3.3,-9.2,1.3,.4),PL(3.3,-9.2,1.3,.4),PL(-3.3,9.2,1.3,.4),PL(3.3,9.2,1.3,.4),PL(-9.2,-3.3,1.3,.4),PL(-9.2,3.3,1.3,.4),PL(9.2,-3.3,1.3,.4),PL(9.2,3.3,1.3,.4)]),dais:fz({sides:48,rim:'double',rot:0}),features:fz([FT('shard',-6.6,-9),FT('shard',-9,-6.6)])}),
 R6:fz({pillars:fz([PL(-3.4,-9.5,6,.55),PL(3.4,-9.5,6,.55),PL(-9.5,-3.4,6,.55),PL(-9.5,3.4,6,.55)]),dais:fz({sides:7,rim:'band',rot:Math.PI/2}),features:fz([FT('brazier',-6.4,-9),FT('brazier',-9,-6.4)])})});
// 변주 방 구조(SW-ASTRA4 제작 목록의 판 설명을 따름 — 기둥 수·결투단 모양). 적지 않은 것은 그 계열 그대로. 카메라 쪽(동·남)에 서는 기둥은 그루터기 높이로 낮춘다(영웅을 가리지 않게).
const STRUCT_VAR=fz({
 R1V2:fz({pillars:fz([PL(-9.45,-8.85),PL(9.45,-8.85),PL(-9.45,8.85,2.6),PL(9.45,8.85,1.2)]),dais:fz({sides:8,rim:'none',rot:Math.PI/8})}),/* 부러진 기둥 2 + 온전한 2, 팔각 단 */
 R1V3:fz({pillars:fz([PL(-9.45,-8.85,6,.6),PL(-3.4,-9.4,6,.6),PL(3.4,-9.4,6,.6),PL(9.45,-8.85,6,.6),PL(-9.4,-2.2,6,.6),PL(-9.4,3.4,6,.6)]),dais:fz({sides:48,rim:'double',rot:0})}),/* 벽 따라 기둥 6, 뿌리 고리 2겹 */
 R2V2:fz({pillars:fz([PL(-9.45,-8.85,6,.42),PL(9.45,-8.85,6,.42),PL(-9.4,-3,6,.42),PL(-9.4,3,6,.42)]),dais:fz({sides:4,rim:'band',rot:0})}),/* 굳은 링거대 기둥 4, 네모 단 */
 R2V3:fz({pillars:fz([PL(-9.45,-8.85,6,.5),PL(9.45,-8.85,6,.5)]),dais:fz({sides:48,rim:'double',rot:0})}),/* 물 위 타일 섬(겹고리) */
 R3V2:fz({dais:fz({sides:48,rim:'band',rot:0})}),/* 원형 식탁 자리 */
 R3V3:fz({pillars:fz([PL(-9.45,-8.85,6,.7),PL(9.45,-8.85,6,.7),PL(-9.45,8.85,6,.7),PL(9.45,8.85,1.2,.7)]),dais:fz({sides:48,rim:'double',rot:0})}),/* 거꾸로 박힌 샹들리에 기둥 4, 겹고리 */
 R4V2:fz({dais:fz({sides:48,rim:'band',rot:0})}),/* 멈춘 문자반 */
 R4V3:fz({dais:fz({sides:8,rim:'band',rot:Math.PI/8})}),/* 팔각 격자 단 */
 R5V2:fz({dais:fz({sides:48,rim:'double',rot:0})}),
 R5V3:fz({dais:fz({sides:4,rim:'step',rot:0})}),/* 네모 단 */
 R6V2:fz({dais:fz({sides:48,rim:'band',rot:0})}),/* 원형 단 */
 R6V3:fz({pillars:fz([PL(-9.5,-3.4,6,.55),PL(-9.5,1.6,6,.55),PL(-9.5,6.6,6,.55),PL(9.5,-8.85,6,.55),PL(9.5,-3,1.3,.55),PL(9.5,3,1.3,.55)]),dais:fz({sides:4,rim:'band',rot:0})})});/* 서·동 벽에 기둥 3개씩(동쪽 가운데·남쪽은 낮게) */
const structCache=new Map();
const structOf=id=>{const key=String(id||'R1');let st=structCache.get(key);if(!st){const base=STRUCT[famOf(key)]||STRUCT.R1,v=STRUCT_VAR[key];st=STRUCT[key]||(v?fz({pillars:v.pillars||base.pillars,dais:v.dais||base.dais,features:v.features||base.features}):base);structCache.set(key,st);}return st;};
const featuresOf=id=>structOf(id).features;
// 납품 충돌 상자에서 기둥(P01_*)만 그 방 구조의 기둥으로 바꾸고 구조물 상자를 더한다(벽·문·비석은 그대로)
function structBoxes(id,boxes){const st=structOf(id),out=(boxes||[]).filter(b=>!/^P01/.test(String(b.name)));
 st.pillars.forEach((q,i)=>out.push({name:'P01_'+i,min:[q.x-q.r,q.z-q.r],max:[q.x+q.r,q.z+q.r],h:q.h,seal:false}));
 st.features.forEach((f,i)=>{if(f.collide)out.push({name:'FX_'+i,min:[f.x-f.r,f.z-f.r],max:[f.x+f.r,f.z+f.r],h:1.2,seal:false});});return out;}
// 큰 보스: 3D 보스의 머리 꼭대기(화면 y)가 보스 체력 막대 아래쪽보다 위에 있으면 그 층은 확대를 풀어(1.0배) 머리가 막대 밑으로 잘리지 않게 한다
const bigBoss=(topY,barBottom)=>fin(topY)&&fin(barBottom)&&topY<barBottom;
// 1.0배로도 걸리면 보스를 화면 아래(카메라 쪽)로 옮길 화면 거리(px): 막대 아래 + 여백 8 까지. 최대 BIG_SHIFT_MAX m(결투 공간 안)
const BIG_SHIFT_MAX=4,bigShift=(topY,barBottom)=>fin(topY)&&fin(barBottom)&&topY<barBottom+8?barBottom+8-topY:0;
// 임시판 테두리(난간 덮개·문틀) 밝기: 벽 밝기의 1.3배를 넘지 않게(재심사 "흰 막대 난간·문틀") — 선형 밝기
const linLum=hex=>{const f=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);};return .2126*f(hex>>16&255)+.7152*f(hex>>8&255)+.0722*f(hex&255);};
function phTone(atlas){const g=PH_GAIN[atlas]||PH_GAIN.A,wall=linLum(ATLAS_TINT[atlas]||ATLAS_TINT.A)*1.18*g.wall,raw=linLum(ATLAS_TRIM[atlas]||ATLAS_TRIM.A)*g.wall,k=Math.min(1,1.3*wall/raw);return {wall,trim:raw*k,k};}
const box2=m=>({name:m.name,min:[m.x-m.w/2,m.z-m.d/2],max:[m.x+m.w/2,m.z+m.d/2],h:m.h,seal:!!m.seal});
function collisionOf(list){return (list||[]).filter(m=>m&&m.collide).map(box2);}
// Dots layout.json(SW-TOWER01-layout-v1): assembled.colliders [{id,min:[x,y,z],max:[x,y,z]}] + assembled.portals(D01 남쪽 입구·D02 북쪽 봉인문).
//  머리 위 상자(상인방 등 바닥에서 1.9 m 넘게 뜬 것)는 걷는 데 걸리지 않아 뺀다. 문짝 충돌은 납품본에 없다('게임이 관리') → 문 자리마다 막이를 넣는다(D02 는 봉인 = 층을 깨면 빠짐).
//  옛 가정 형식(modules[].collision)도 읽는다.
function collisionFromLayout(json){const out=[];if(!json||typeof json!=='object')return out;
 const push=(name,min,max,seal)=>{if(!Array.isArray(min)||!Array.isArray(max))return;const three=min.length>=3&&max.length>=3;const x0=+min[0],z0=+min[three?2:1],x1=+max[0],z1=+max[three?2:1];if(![x0,z0,x1,z1].every(fin)||!(x1>x0)||!(z1>z0))return;
  if(three&&fin(+min[1])&&+min[1]>=1.9)return;out.push({name:String(name||''),min:[x0,z0],max:[x1,z1],h:three&&fin(+max[1])?+max[1]:SPEC.wallH,seal:!!seal});};
 const A=json.assembled;
 if(A&&Array.isArray(A.colliders)){for(const c of A.colliders)if(c)push(c.id,c.min,c.max,false);
  for(const p of Array.isArray(A.portals)?A.portals:[]){const t=p&&p.translation;if(!Array.isArray(t))continue;const x=+t[0],z=+t[2],w=(+p.clearWidthM>0?+p.clearWidthM:SPEC.doorW)/2;if(!fin(x)||!fin(z))continue;
   if(/D02/.test(String(p.id)))push('D02_block',[x-w,0,z-1.19],[x+w,SPEC.doorH,z+.2],true);else push(String(p.id||'door')+'_block',[x-w,0,z-.2],[x+w,SPEC.railH,z+.24],false);}
  return out;}
 for(const m of Array.isArray(json.modules)?json.modules:[]){const c=m&&m.collision;if(!c)continue;const k=out.length;push(m.name,c.min,c.max,/D02_block/.test(String(m.name||'')));if(out.length>k&&!(c.min.length>=3&&c.max.length>=3))out[k].h=SPEC.wallH;}
 return out;}
// 지형: 바닥 칸·바닥 사각형·벽을 여기 한곳에서 같이 만든다(판정과 그림이 어긋나지 않게). 문이 열리면 봉인문 막이만 뺀 새 객체.
function buildLayout(id,host,boxes,opt){const S=SPEC,H=S.size/2,b=host&&Array.isArray(host.bounds)&&host.bounds.length===4&&host.bounds.every(fin)?host.bounds:[0,0,100,104];
 const [bx0,by0,bx1,by1]=b,clampC=(lo,hi)=>Math.max(Math.ceil(lo)+H,Math.min(Math.floor(hi)-H,Math.round((lo+hi)/2)));
 const cx=clampC(bx0,bx1),cy=clampC(by0,by1),A={x0:cx-H,y0:cy-H,x1:cx+H,y1:cy+H,w:S.size,h:S.size,cx,cy},doorOpen=!!(opt&&opt.doorOpen),cells=[];
 for(let y=A.y0;y<A.y1;y++)for(let x=A.x0;x<A.x1;x++)cells.push([x,y]);
 const walls=[];let n=0;for(const q of boxes||[]){if(doorOpen&&q.seal)continue;const w=q.max[0]-q.min[0],d=q.max[1]-q.min[1];if(!(w>0&&d>0))continue;
  walls.push({id:'r1431-wall:'+id+':'+(n++),name:q.name,x:cx+(q.min[0]+q.max[0])/2,y:cy+(q.min[1]+q.max[1])/2,width:w,depth:d,height:fin(q.h)?q.h:S.wallH,annex:true,towerR1431:true});}
 const entry={x:cx,y:cy+7};
 return {version:(host&&host.version)||'storyworld-exploration-r1431',id,type:'r1431-tower',rotation:0,mirrored:false,bounds:[bx0,by0,bx1,by1],chunkSize:10,chunkColumns:Math.ceil((bx1-bx0)/10),chunkRows:Math.ceil((by1-by0)/10),walls,centralArena:null,branches:[],
  surface:host&&host.surface?{...host.surface}:undefined,expanded:true,floorCells:cells,floorRects:[{x:A.x0,y:A.y0,width:A.w,depth:A.h}],nodes:[{id:0,x:cx,y:cy,radius:H,shape:'square',width:A.w,depth:A.h}],edges:[],
  coreFloorRects:[],coreReshaped:true,connectorFloorRects:[],backdropRects:[],fogRects:[],chunkMinX:bx0,chunkMinY:by0,entry,entrance:{...entry},
  renderEnvelope:{u0:bx0-by1-4,u1:bx1-by0+4,v0:bx0+by0-4,v1:bx1+by1+4},regional55:null,regional59:null,scenery59:null,mazeR73:null,voidCover:{tint:'#050507',opacity:1},
  worldR74:{...((host&&host.worldR74)||{mode:'outdoor',style:'stone-garden'}),rooms:[],doors:[],nativeCorePreserved:true,wallCount:walls.length,floorCount:cells.length,towerR1431:true},
  worldR75:null,worldR78:null,worldWardR81:null,refugeR82:null,towerR1431:{centre:{x:cx,y:cy},arena:A,doorOpen,boss:{x:cx,y:cy-.5},door:{x:cx,y:A.y0}}};}/* 보스 시작 자리: 결투단 가운데(2차 심사 — 전에는 북쪽 3 m 라 멀고 작게 보였다) */
function doorTrigger(L,x,y){const t=L&&L.towerR1431;return !!(t&&t.doorOpen&&Math.abs(x-t.door.x)<SPEC.doorW/2&&y<=t.door.y+1);}
// 가까운 거리 흐리기: near 안은 0, near+span 부터 1, 사이는 부드럽게(smoothstep)
function nearFade(d,near,span){const n=fin(near)?near:NEAR,s=fin(span)&&span>0?span:FADE_SPAN;if(!fin(d))return 1;if(d<=n)return 0;if(d>=n+s)return 1;const t=(d-n)/s;return t*t*(3-2*t);}
function camDistance(a,b){return Math.hypot(a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0));}
// 영웅 자신의 이펙트: 카메라가 가까울수록 바라보는 쪽으로 최대 1 m(쿼터뷰처럼 멀면 0)
function heroFxOffset(facing,camDist,near,span){const k=HERO_FX_PUSH*(1-nearFade(camDist,fin(near)?near:NEAR,fin(span)?span:FADE_SPAN));if(!(k>0)||!fin(facing))return {dx:0,dy:0};return {dx:Math.cos(facing)*k,dy:Math.sin(facing)*k};}
// 이펙트 3분류. 그림 명령만(선·면·글자, 자르기가 있는 그림은 2D 그대로).
function classify(c){if(!c||c.kind!=='image'||!c.owner||!Array.isArray(c.points)||c.points.length!==4)return null;if(Array.isArray(c.clips)&&c.clips.length)return null;
 const k=c.owner.kind;if(k==='projectile')return 'projectile';if(k==='effect'||k==='hazard')return c.owner.groundAligned===true?'ground':'air';return null;}
function uvOf(c){const r=Array.isArray(c.sourceRect)&&c.sourceRect.length===4?c.sourceRect:[0,0,1,1],s=Array.isArray(c.imageSize)&&c.imageSize.length===2?c.imageSize:[r[2]||1,r[3]||1];
 const u0=r[0]/s[0],u1=(r[0]+r[2])/s[0],v0=1-r[1]/s[1],v1=1-(r[1]+r[3])/s[1];return [[u0,v0],[u1,v0],[u1,v1],[u0,v1]];}
// 공중·투사체 판: 주인 바닥 자리(없으면 화면 가운데)를 기준으로, 화면에서 본 중심을 세계 자리(가로=화면 오른쪽 축, 세로=높이)로 옮기고 꼭짓점은 중심 기준 미터로.
function planeOf(c,P){const ppu=P.pixelsPerUnit,o=c.owner||{};const anchor=fin(o.x)&&fin(o.y)?{x:o.x,y:o.y}:P.screenToWorld(P.width/2,P.height*.52);
 const s=P.worldToScreen(anchor.x,anchor.y,0),p=c.points;let mx=0,my=0;for(const q of p){mx+=q[0];my+=q[1];}mx/=4;my/=4;
 const right=(mx-s.x)/ppu,up=(s.y-my)/ppu,k=Math.SQRT1_2;
 const verts=p.map(q=>[(q[0]-mx)/ppu,(my-q[1])/ppu]);
 return {x:anchor.x+right*k,y:anchor.y-right*k,height:up/(Math.sqrt(3)/2)+(fin(o.renderHeight)?o.renderHeight:0),w:Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])/ppu,h:Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1])/ppu,verts,uv:uvOf(c),anchor};}
function groundQuad(c,P){return c.points.map(q=>{const w=P.screenToWorld(q[0],q[1]);return [w.x,w.y];});}
// 속도를 그 카메라 화면에 비춘 방향(라디안, 화면 y 는 아래로)
function velAngle(vx,vy,project,x,y){const n=Math.hypot(vx,vy);if(!(n>1e-9))return null;const a=project(x,y),b=project(x+vx/n*.5,y+vy/n*.5);const dx=b.x-a.x,dy=b.y-a.y;if(!(Math.hypot(dx,dy)>1e-9))return null;return Math.atan2(dy,dx);}
// 2D 그림은 엔진 투영(proj2d)의 진행 방향으로 이미 돌아가 있다 → 지금 카메라(projCam)에서의 방향과의 차이만큼만 더 돌린다(쿼터뷰는 0).
function projectileRoll(vx,vy,proj2d,projCam,x,y){const a=velAngle(vx,vy,proj2d,x,y),b=velAngle(vx,vy,projCam,x,y);if(a===null||b===null)return 0;let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<=-Math.PI)d+=2*Math.PI;return d;}
// 확대: 탑 보스방 안에서만 엔진 카메라 값 × TOWER_ZOOM
const zoomIn=(z,inside,big)=>inside&&fin(z)?z*(big?1:TOWER_ZOOM):z;
// 가운데 빛의 세기(가운데에서 가장 세고 반지름 끝에서 0, 부드럽게)
function poolAt(d,atlas){const q=LIGHT.pool,s=q.strength[atlas]||0,t=Math.max(0,Math.min(1,Math.abs(d)/q.r));return s*(1-t*t*(3-2*t));}
// 봉인문 강조 세기: 닫힘 0, 열리면 문짝이 열린 만큼(frac 0~1) 켜지고 천천히 숨쉰다
function doorGlow(open,frac,t){if(!open)return 0;const f=Math.max(0,Math.min(1,+frac||0));return f*(.82+.18*(.5+.5*Math.sin((+t||0)*2.6)));}
// 벽 꾸밈(**임시판** — 코드 도형, 최종 아트 아님). 북·서 벽(카메라 맞은편)에만 붙인다: 결투 공간(가운데 16×16 m)·동남 난간 쪽에는 두지 않고 충돌도 더하지 않는다.
//  kind 별 크기(w=벽을 따라, d=벽에서 나온 길이, h=높이, y=바닥에서 높이). 방마다 구성이 다르다(R2~R6 은 그림이 올 때까지 임시판).
const DECOR_KINDS=fz({sconce:fz({w:2.2,d:.42,h:.9,y:2.35}),chain:fz({w:.5,d:.2,h:4.6,y:1.2}),emblem:fz({w:1.6,d:.12,h:1.6,y:3.3}),statue:fz({w:.9,d:.6,h:2.1,y:0}),banner:fz({w:1.1,d:.08,h:3.4,y:1.9}),
 pipe:fz({w:7,d:.3,h:.3,y:4.3}),bar:fz({w:2.4,d:.12,h:.5,y:2.6}),gear:fz({w:1.8,d:.16,h:1.8,y:2.4}),shard:fz({w:.9,d:.6,h:2.4,y:0}),brazier:fz({w:2,d:.62,h:1.3,y:0})});
const DECOR_SETS=fz({
 R1:'N sconce -8.6|N chain -6|N sconce -3.2|N emblem 0|N sconce 3.2|N statue 6|N sconce 8.6|W sconce -6.5|W chain -2.5|W sconce 1.2|W sconce 4.3|W chain 8|W sconce 9.6',
 R2:'N bar -7.5|N bar -3.4|N emblem 0|N bar 3.4|N bar 7.5|N pipe -6.5|N pipe 6.5|W bar -6|W bar -1|W bar 4.3|W bar 9.4|W pipe -4|W pipe 4',
 R3:'N banner -8|N sconce -5.4|N banner -2.9|N banner 2.9|N sconce 5.4|N banner 8|W brazier -7|W banner -3.5|W sconce 0|W banner 3.6|W banner 8.3|W brazier 10.3',
 R4:'N gear -7.2|N bar -3.4|N bar 3.4|N gear 7.2|N pipe -6.5|N pipe 6.5|W gear -5.5|W bar -1|W bar 4.3|W gear 8.6|W pipe -4|W pipe 4',
 R5:'N shard -8.6|N chain -6|N shard -3.6|N emblem 0|N shard 4|N chain 6.5|N shard 9|W shard -6|W chain -2|W shard 2.5|W chain 4.6|W shard 8.4|W shard 10.2',
 R6:'N statue -8|N banner -5.2|N brazier -2.7|N brazier 2.7|N banner 5.2|N statue 8|W banner -6.5|W sconce -2.5|W statue 1.5|W sconce 4.3|W banner 8.3|W brazier 10.3'});
const WALL_FACE=11.57;
function decorOf(id){const set=DECOR_SETS[famOf(id)]||DECOR_SETS.R1;return set.split('|').map(row=>{const [side,kind,u]=row.split(' '),k=DECOR_KINDS[kind],v=+u,n=side==='N';
  return {kind,side,u:v,y:k.y,h:k.h,x:n?v:-(WALL_FACE-k.d/2),z:n?-(WALL_FACE-k.d/2):v,w:n?k.w:k.d,d:n?k.d:k.w,collide:false,temp:true};});}
const cycleOf=(f,N)=>{const n=Math.floor(+N)||0;if(n<=0)return 0;return Math.floor((Math.max(1,Math.floor(+f)||1)-1)/n);};
const bossIndexOf=(f,N)=>{const n=Math.floor(+N)||0;if(n<=0)return 0;return (Math.max(1,Math.floor(+f)||1)-1)%n;};
// 주기 k: 체력 ×1.35^k(주기 20 부터는 ×1.15 씩), 피해 ×1.18^k
function scaleOf(k){k=Math.max(0,Math.floor(+k)||0);return {hp:Math.pow(1.35,Math.min(k,20))*Math.pow(1.15,Math.max(0,k-20)),dmg:Math.pow(1.18,k)};}
const atlasOf=k=>'ABC'[(Math.max(0,Math.floor(+k)||0))%3];/* k = 변주 번호−1(60층 한 바퀴마다 — 보스 명단 주기가 아님) */
const atlasAt=f=>atlasOf(variantOf(f)-1);
const exactName=n=>String(n||'').replace(/^중간보스\s*·\s*/,'').replace(/\s+(후속 증원|증원|추격대)$/,'').trim();
const baseName=n=>exactName(n).replace(/\s+\d+$/,'').trim();
// 탑 명단: 지역(서사 순서)마다 보스·중간보스 중 3D 표가 '3d' 인 것. names: 'tag:kid' → 게임 이름, table: 'tag:kid' → '3d'|'2d'
function rosterOf(rows,names,table,opt){const hold=new Set((opt&&opt.hold)||[]),byName=new Map();for(const key of Object.keys(names||{})){if((table||{})[key]!=='3d'||hold.has(key))continue;const nm=String(names[key]);if(!byName.has(nm))byName.set(nm,key);}
 const out=[];for(const r of rows||[]){if(!r||LOCK2D.has(String(r.id)))continue;for(const b of r.bosses||[]){if(!b||!(b.boss||b.mid))continue;const ex=exactName(b.name),key=byName.get(ex)||byName.get(baseName(b.name));if(!key)continue;
   out.push({zone:String(r.id),name:ex,key,mid:!b.boss,nativeId:b.nativeId||''});}}
 return out;}
// 3D 모델 한 그루의 GPU 자원을 한 번씩 푼다(지오메트리·재질·텍스처·뼈 텍스처). JS 쪽 데이터는 남아 다시 쓰면 three 가 다시 올린다.
const TEX_KEYS=['map','emissiveMap','normalMap','roughnessMap','metalnessMap','aoMap','alphaMap','bumpMap','specularMap','lightMap'];
function releaseTree(root){const st={geometries:0,materials:0,textures:0,skeletons:0};if(!root||typeof root.traverse!=='function')return st;const gs=new Set(),ms=new Set(),ts=new Set(),ss=new Set();
 root.traverse(o=>{if(!o)return;if(o.geometry&&typeof o.geometry.dispose==='function')gs.add(o.geometry);const m=o.material;for(const one of Array.isArray(m)?m:m?[m]:[]){if(typeof one.dispose==='function')ms.add(one);for(const k of TEX_KEYS){const t=one[k];if(t&&typeof t.dispose==='function')ts.add(t);}}
  if(o.skeleton&&typeof o.skeleton.dispose==='function')ss.add(o.skeleton);});
 for(const x of gs){try{x.dispose();st.geometries++;}catch(_){}}for(const x of ms){try{x.dispose();st.materials++;}catch(_){}}for(const x of ts){try{x.dispose();st.textures++;}catch(_){}}for(const x of ss){try{x.dispose();st.skeletons++;}catch(_){}}
 return st;}
// 탑 방에서 빼는 엔진 2D 그림: 바닥·출구·표식, 엔진 벽 그림, 주인 지역 소품(room.props 밖에서 그리는 지역 잔해·R92 등불 포함). 배우·이펙트·글자는 남긴다.
function dropCommand(c){const o=c&&c.owner;if(!o||c.kind==='text')return false;return o.kind==='ground'||o.kind==='exits'||o.kind==='objective'||o.kind==='prop'||o.terrainWall===true;}

// ───────── 상태 ─────────
let S=null,stage=null,entering=0,busy=false,serial=0,makeNative=null,installed=false,inHit=0,inKill=false,rosterCache=null,assetState=null;
const here=()=>!!(S&&S.active&&stage&&G(()=>room,null)===stage&&stage.towerR1431===true);
// R1485: 다음 층을 읽는 동안(아직 앞 층 방) — 엔진 바닥·벽이 다시 보이거나 확대가 풀려 깜빡이지 않게
const loadingNext=()=>!!(S&&S.active&&entering>0&&G(()=>room&&room.towerR1431===true,false));
const now=()=>G(()=>time,0);
const host=()=>{const r=G(()=>window.__STORYWORLD_PHASE1__.controller.state.three,null);return r&&r.scene&&r.T&&r.projection&&r.commands?r:null;};
// 명단에서 빼 두는 것: 표는 3d 지만 지금 게임 그림이 3D 모델과 다른 모습이라 3D 로 나오지 않는 보스(헤드리스 전수 확인 r96/qa/r1431/census.txt). 2D 로 나오면 '모든 보스 3D' 와 어긋난다.
// 표에는 3D 지만 지금 그림 길로는 3D 모델이 붙지 않는 보스(2026-12-07 헤드리스 전수 qa/r1431/census.txt): R1395 가 2D 그림을 바꾼 뒤 R1382 의 형태 확인(FORM)이 맞지 않아 원래 지역에서도 2D 로 나온다 → 탑 명단에서 뺀다(고쳐지면 여기서 지운다)
const HOLD=Object.freeze(['r1382:slothMan','r1382:wrathEar']);
const APIS={r1312:'__STORYWORLD_MOB3D_R1312__',r1315:'__STORYWORLD_MOB3D_R1315__',r1316:'__STORYWORLD_MOB3D_R1316__',r1317:'__STORYWORLD_MOB3D_R1317__',r1322:'__STORYWORLD_MOB3D_R1322__',r1322c:'__STORYWORLD_BOSS3D_R1322C__',r1329:'__STORYWORLD_MOB3D_R1329__',r1330:'__STORYWORLD_MOB3D_R1330__',r1338:'__STORYWORLD_BALROG3D_R1338__',r1343:'__STORYWORLD_MOB3D_R1343__',r1382:'__STORYWORLD_MOB3D_R1382__',r1410:'__STORYWORLD_MOB3D_R1410__'};
// 이름표가 없는 오버레이(R1315)의 보스: 지역 명부 이름 그대로(탐식의 주방 ep1b04 보스).
const NAME_EXTRA=Object.freeze({'r1315:glutton':'최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑'});
function names3d(){const out=Object.assign({},NAME_EXTRA);for(const tag of Object.keys(APIS)){const nm=G(()=>window[APIS[tag]].names,null);if(nm)for(const kid of Object.keys(nm))out[tag+':'+kid]=String(nm[kid]);}return out;}
// R1502(12-20, 죠죠 "무한생존·무한의 탑 렉 특히 초반"): 명단을 만들려고 56개 지역 방을 한 태스크 안에서 모두 makeRoom 했다(헤드리스 7.4초 멈춤 —
//  무한생존 시작 몇 초 뒤 미리 받기 warmFloor 가, 탑 입장 때는 로딩 안에서). → 지역마다 결과(보스 이름 줄)를 기억하고, 첫 화면·무한생존에서
//  쉬는 틈(requestIdleCallback)마다 한 지역씩 미리 잰다. 스토리 진행·로딩·탑 안에서는 재지 않는다. 다 재기 전엔 미리 받기가 기다리고,
//  탑 입장은 남은 지역만 그 자리에서 잰다(결과는 예전과 같은 makeRoom(id,'STORY') 그대로).
const ROWS=new Map(),RS={steps:0,syncRows:0,lastMs:0,maxMs:0,saved:0};
// R1711: 지역 줄은 배포본이 같으면 늘 같다(두 번 재서 같음) → 배포 시각(index.html 의 Last-Modified)과 함께 저장해 두고 다음 접속 때 다시 쓴다.
//  배포가 바뀌면 버린다. 만들다 실패한 지역(bad)은 저장하지 않는다. 시각을 모르거나 저장 공간이 없으면 예전처럼 접속할 때마다 잰다.
const ROWS_KEY='storyworld.r1711.rows',ROWS_AT=String(G(()=>document.lastModified,'')||'');
const rowOk=b=>!!b&&typeof b==='object'&&typeof b.name==='string'&&typeof b.boss==='boolean'&&typeof b.mid==='boolean'&&typeof b.nativeId==='string';
let rowsLoaded=false;
function loadRows(ids){rowsLoaded=true;if(!ROWS_AT)return;const d=G(()=>JSON.parse(localStorage.getItem(ROWS_KEY)||'null'),null);if(!d||d.at!==ROWS_AT||!d.rows||typeof d.rows!=='object')return;
 for(const id of ids){const bosses=Object.prototype.hasOwnProperty.call(d.rows,id)?d.rows[id]:null;if(!ROWS.has(id)&&Array.isArray(bosses)&&bosses.every(rowOk)){ROWS.set(id,{id,bosses});RS.saved++;}}}
function saveRows(){if(!ROWS_AT)return;const rows={};for(const r of ROWS.values())if(!r.bad)rows[r.id]=r.bosses;try{localStorage.setItem(ROWS_KEY,JSON.stringify({at:ROWS_AT,rows}));}catch(_){/* 저장 공간 없음: 다음 접속 때 다시 잰다 */}}
function rowIds(){const list=G(()=>regions,[])||[],ids=list.filter(r=>r&&r.id&&!r.safe&&r.layer!=='DREAM').slice().sort((a,b)=>(+a.index||0)-(+b.index||0)).map(r=>r.id);if(!rowsLoaded&&ids.length)loadRows(ids);return ids;}
function rowOf(id,mk){let row=ROWS.get(id);if(row)return row;const t=G(()=>mk(id,'STORY'),null);row={id,bosses:((t&&t.enemies)||[]).filter(e=>e&&e.profile&&(e.boss||e.midboss)).map(e=>({name:e.name,boss:!!e.boss,mid:!e.boss&&!!e.midboss,nativeId:e.nativeId||''}))};if(!t)row.bad=true;ROWS.set(id,row);return row;}
function regionRows(){const mk=makeNative||G(()=>makeRoom,null);if(typeof mk!=='function')return [];const n=RS.syncRows,rows=rowIds().map(id=>{if(!ROWS.has(id))RS.syncRows++;return rowOf(id,mk);});if(RS.syncRows>n)saveRows();return rows;}
function rowsReady(){const ids=rowIds();return ids.length>0&&ids.every(id=>ROWS.has(id));}
function rowsWant(){if(!installed||(rosterCache&&rosterCache.length)||G(()=>loading,false)||(S&&S.active))return false;if(!G(()=>started,false))return true;/* 첫 화면 */
 const rm=G(()=>room,null);if(!(rm&&rm.survivalR600&&!rm.duelR1430&&!rm.towerR1431))return false;
 // R2093: 싸우는 동안엔 재지 않는다 — 무거운 싸움엔 쉬는 틈이 없어 시간 초과로 불리고, 방 하나(0.1초 안팎)를 만들 때마다 화면이 멈췄다. 창이 열려 멈춘 때나 살아 있는 적이 없을 때만.
 return !!G(()=>modal,false)||!(rm.enemies||[]).some(e=>e&&e.hp>0);}
let rowsQueued=false;
function rowsStep(dl){rowsQueued=false;try{if(!rowsWant())return;const enough=!dl||dl.didTimeout||(typeof dl.timeRemaining==='function'?dl.timeRemaining()>=6:true);if(!enough){rowsTick();return;}
  const mk=makeNative||G(()=>makeRoom,null);if(typeof mk!=='function')return;const id=rowIds().find(x=>!ROWS.has(x));if(!id)return;
  const t0=G(()=>performance.now(),0);rowOf(id,mk);saveRows();RS.steps++;RS.lastMs=G(()=>performance.now(),0)-t0;RS.maxMs=Math.max(RS.maxMs,RS.lastMs);if(!rowsReady())rowsTick();}catch(e){fail(e);}}
function rowsTick(){if(rowsQueued||!rowsWant()||rowsReady())return;rowsQueued=true;try{if(typeof requestIdleCallback==='function')requestIdleCallback(rowsStep,{timeout:G(()=>started,false)?3000:1000})/* 첫 화면은 끊겨도 티가 덜 나 더 자주 */;else setTimeout(()=>rowsStep(null),400);}catch(e){rowsQueued=false;fail(e);}}
function roster(){if(rosterCache&&rosterCache.length)return rosterCache;try{const base=G(()=>window.__STORYWORLD_MOB3D_MASTER_R1396__.table(),null);if(!base)return [];/* 탑 전용 3D 보스(Dots SW-TOWER02 — R1396 towerTable)도 명단에 */const table=Object.assign({},base,G(()=>window.__STORYWORLD_MOB3D_MASTER_R1396__.towerTable(),null)||{});rosterCache=rosterOf(regionRows(),names3d(),table,{hold:HOLD});}catch(e){fail(e);rosterCache=[];}return rosterCache;}

// ───────── 방 그리기(같은 장면·같은 문맥) ─────────
const R={r:null,group:null,source:'none',mats:null,leaves:[],stele:null,steleTex:null,steleCanvas:null,steleText:'',doorAngle:0,doorTarget:0,atlas:'A',theme:'R1',meshes:0,viewHidden:0,glbTried:false,glbBase:null,glbAtlas:null,glbRoot:null,swapped:0,structId:null,structMeshes:[],structHidden:[],phTex:null,featN:0,extra:null,extraKey:'',doorFx:null,doorMats:[],flick:[],decorN:0,decorKinds:[],glow:0};
function mark(o,role){o.userData.r1431=role;o.userData.r1055Skip=true;o.userData.r451=true;o.userData.presentationOnly=true;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;}
function materialsFor(T,atlas){const base=ATLAS_TINT[atlas]||ATLAS_TINT.A,trim=ATLAS_TRIM[atlas]||ATLAS_TRIM.A,C=h=>new T.Color(h);
 const gain=PH_GAIN[atlas]||PH_GAIN.A,gr=(GRADE[atlas]||GRADE.A).tint;
 const tk=phTone(atlas).k,map=stoneTex(T);
 const mk=(hex,mul,floor)=>{const col=C(hex).multiplyScalar(mul*(floor?gain.floor:gain.wall)*(map?PH_MAP_GAIN:1));col.r*=gr[0];col.g*=gr[1];col.b*=gr[2];const m=new T.MeshBasicMaterial({color:col,vertexColors:true,map});if(floor){m.transparent=true;m.opacity=1;m.depthWrite=true;}m.userData.r1431=true;return m;};
 return {floorA:mk(base,1,1),floorB:mk(base,.9,1),floorC:mk(base,1.1,1),edge:mk(base,.78,1),dais:mk(base,1.22,1),groove:mk(trim,1,1),wall:mk(base,1.18),wall2:mk(base,1.02),rail:mk(base,1.12),pillar:mk(base,1.26),trim:mk(trim,tk),dark:mk(base,.5),door:mk(trim,.55*tk)};}
function retint(atlas){if(!R.mats||!R.r)return;const T=R.r.T,next=materialsFor(T,atlas),t=roomOf(S?S.floor:1).tint;for(const k of Object.keys(next)){if(R.mats[k]){R.mats[k].color.copy(next[k].color);R.mats[k].color.r*=t[0];R.mats[k].color.g*=t[1];R.mats[k].color.b*=t[2];}next[k].dispose();}R.atlas=atlas;}
// Dots glb 재질 색: 조명 없는 단색 재질이라 아틀라스별 밝기 배율(GLB_GAIN) × 방 색조
function tintGlb(){if(R.source!=='glb'||!R.mats)return;const g=GLB_GAIN[R.atlas]||GLB_GAIN.A,gr=(GRADE[R.atlas]||GRADE.A).tint,t=roomOf(S?S.floor:1).tint;for(const k of ['wall','floor'])if(R.mats[k]){const m=g[k];R.mats[k].color.setRGB(m*gr[0]*t[0],m*gr[1]*t[1],m*gr[2]*t[2]);}}
function setGlbMap(tex){if(!R.mats)return;for(const k of ['wall','floor'])if(R.mats[k]&&R.mats[k].map!==tex){R.mats[k].map=tex;R.mats[k].needsUpdate=true;}}
// 면 방향별 밝기를 세계 좌표 법선으로 굽는다(조각마다 돌려 놓은 각이 달라 지오메트리를 조각별로 복제)
function bakeShade(T,geo,nm,v){const n=geo.attributes.normal;if(!n)return;const c=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();const k=Math.max(.45,Math.min(1,.45+.55*Math.max(0,v.y)+.33*Math.max(0,v.z)+.17*Math.max(0,v.x)));c[i*3]=c[i*3+1]=c[i*3+2]=k;}geo.setAttribute('color',new T.BufferAttribute(c,3));}
// 임시판 돌결 그림(코드로 그린 **임시판**): 4 m 에 한 장 — 마름돌 줄눈·얼룩. 단색 상자가 다른 층(그림 있는 방)과 따로 놀지 않게 같은 돌 계열로 읽히게 한다.
function stoneTex(T){if(R.phTex)return R.phTex;try{const t=canvasTex(T,256,256,(g,w)=>{const rnd=rng(4177);g.fillStyle='#e2e2e2';g.fillRect(0,0,w,w);
   for(let k=0;k<420;k++){const x=rnd()*w,y=rnd()*w,q=6+rnd()*26,a=.05+rnd()*.09;g.fillStyle=rnd()<.5?'rgba(255,255,255,'+a+')':'rgba(0,0,0,'+a+')';g.fillRect(x-q/2,y-q/2,q,q*(.4+rnd()*.8));}
   g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=2.5;for(let j=0;j<4;j++){const y=j*64+1;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();for(let i=0;i<2;i++){const x=(i*128+(j%2?64:0))+1;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+64);g.stroke();}}
   g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=1;for(let j=0;j<4;j++){g.beginPath();g.moveTo(0,j*64+4);g.lineTo(w,j*64+4);g.stroke();}
   g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;for(let k=0;k<7;k++){let x=rnd()*w,y=rnd()*w;g.beginPath();g.moveTo(x,y);for(let i=0;i<5;i++){x+=(rnd()-.5)*26;y+=(rnd()-.2)*20;g.lineTo(x,y);}g.stroke();}});
  t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;R.phTex=t;return t;}catch(e){fail(e);return null;}}
// 조각 하나의 그림 칸·방 기준 그림 좌표(임시판 상자·방 구조 조각용 — glb 조각의 skinPrep 과 같은 좌표)
function slotPrep(T,m,slot,floor,flatUV){try{m.updateMatrix();const geo=m.geometry,pos=geo.attributes.position,nor=geo.attributes.normal;if(!pos||!nor)return;const uv=new Float32Array(pos.count*2),alt=slot==='north'?new Float32Array(pos.count*2):null,v=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(m.matrix),p=[0,0,0],n=[0,1,0];
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(m.matrix);p[0]=v.x;p[1]=v.y;p[2]=v.z;v.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize();n[0]=v.x;n[1]=v.y;n[2]=v.z;const q=skinUV(slot,p,n);uv[i*2]=q[0];uv[i*2+1]=q[1];if(alt){const w=skinUV('wall',p,n);alt[i*2]=w[0];alt[i*2+1]=w[1];}}
  const a=new T.BufferAttribute(uv,2);m.userData.r1431Slot=slot;m.userData.r1431Floor=!!floor;m.userData.uvSkin=a;if(alt)m.userData.uvSkinWall=new T.BufferAttribute(alt,2);
  if(flatUV){const b=new Float32Array(pos.count*2);for(let i=0;i<pos.count;i++){b[i*2]=flatUV[0];b[i*2+1]=flatUV[1];}m.userData.uvBase=new T.BufferAttribute(b,2);}else m.userData.uvBase=a;
  geo.setAttribute('uv',m.userData.uvBase);m.userData.matBase=m.material;}catch(e){fail(e);}}
// 결투단 모양·테두리 조각(방 기준 좌표). sides 각형 단(32 미만일 때만 새로), rim: band 띠 · step 두 단 · teeth 띠+꼭짓점 이 · double 겹고리
function daisParts(T,d){const S=SPEC,R0=S.daisR,H=S.daisH,out=[],n=d.sides,rot=d.rot||0,poly=n<32;
 const disc=(r,h,name)=>{const g=new T.CylinderGeometry(r,r,h,n,1,false);g.rotateY(rot);out.push({geo:g,x:0,y:h/2,z:0,ry:0,slot:'dais',name});};
 const ring=(r,w,h,name)=>{const k=poly?n:24,a0=poly?rot:0;for(let i=0;i<k;i++){const a=a0+i/k*Math.PI*2,b=a0+(i+1)/k*Math.PI*2,x0=Math.sin(a)*r,z0=Math.cos(a)*r,x1=Math.sin(b)*r,z1=Math.cos(b)*r,L=Math.hypot(x1-x0,z1-z0);
   out.push({geo:new T.BoxGeometry(L+w*.5,h,w),x:(x0+x1)/2,y:h/2,z:(z0+z1)/2,ry:Math.atan2(-(z1-z0),x1-x0),slot:'dais',rim:true,name:name+'_'+i});}};
 if(poly)disc(R0,H,'F02_poly');
 if(d.rim==='band')ring(R0-.17,.34,H+.13,'F02_rim');
 else if(d.rim==='step'){disc(R0*.7,H+.12,'F02_step');ring(R0-.17,.34,H+.1,'F02_rim');}
 else if(d.rim==='teeth'){ring(R0-.17,.34,H+.13,'F02_rim');for(let i=0;i<n;i++){const a=rot+i/n*Math.PI*2;out.push({geo:new T.BoxGeometry(.8,H+.2,.8),x:Math.sin(a)*(R0+.2),y:(H+.2)/2,z:Math.cos(a)*(R0+.2),ry:a,slot:'dais',rim:true,name:'F02_tooth_'+i});}}
 else if(d.rim==='double'){ring(R0-.15,.3,H+.12,'F02_rim');ring(R0*.78,.22,H+.07,'F02_rim2');}
 return out;}
const RIM_DIM=.74;function dimGeo(geo,k){const c=geo.attributes.color;if(!c)return;for(let i=0;i<c.count;i++)c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);c.needsUpdate=true;}
function steleDraw(text){try{if(!R.steleCanvas){R.steleCanvas=document.createElement('canvas');R.steleCanvas.width=128;R.steleCanvas.height=256;}const g=R.steleCanvas.getContext('2d');if(!g)return;
  g.fillStyle='#0d0d11';g.fillRect(0,0,128,256);g.strokeStyle='rgba(150,156,170,.55)';g.lineWidth=3;g.strokeRect(8,8,112,240);g.fillStyle='#c9ccd4';g.textAlign='center';g.textBaseline='middle';
  const s=String(text);g.font='bold '+(s.length>3?44:s.length>2?58:78)+'px serif';g.fillText(s,64,118);g.font='22px serif';g.fillStyle='rgba(180,184,196,.8)';g.fillText('層',64,206);
  R.steleText=s;if(R.steleTex)R.steleTex.needsUpdate=true;}catch(e){fail(e);}}
// 장면 조명을 건드리지 않으려고(3D 보스 조명에 섞임) 면 방향별 밝기를 꼭짓점 색으로 굽는다: 윗면 1·카메라 쪽 옆면 .78/.62·뒷면 .45
function shadeGeo(T,geo){try{const n=geo.attributes.normal;if(!n||geo.attributes.color)return;const c=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){const x=n.getX(i),y=n.getY(i),z=n.getZ(i);const v=Math.max(.45,Math.min(1,.45+.55*Math.max(0,y)+.33*Math.max(0,z)+.17*Math.max(0,x)));c[i*3]=c[i*3+1]=c[i*3+2]=v;}geo.setAttribute('color',new T.BufferAttribute(c,3));}catch(_){}}
// 임시판(최종 아트 아님): 단색 상자·원기둥. Dots SW-TOWER01 이 오면 glb 로 바뀐다.
function buildPlaceholder(r){const T=r.T,g=new T.Group();g.name='r1431-tower-room';g.userData.r1431='room-root';g.userData.r1055Skip=true;g.userData.tempR1431=true;
 const M=R.mats=materialsFor(T,R.atlas);R.leaves=[];R.stele=null;let n=0;
 // 바닥·결투단은 배경 패스(층 1)에 둔다: 엔진의 배경 칠(순서 0, 투명 목록) 뒤·발 접촉 그림자(순서 1 이상) 앞 → 재질을 투명 목록에 넣고 순서 .5
 const put=(geo,mat,x,y,z,name,layer,slot,ry)=>{shadeGeo(T,geo);const m=new T.Mesh(geo,mat);m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.name='r1431:'+name;mark(m,'room');m.layers.set(layer);m.renderOrder=layer===FLOOR_LAYER?FLOOR_ORDER:-10;g.add(m);n++;if(slot)slotPrep(T,m,slot,layer===FLOOR_LAYER&&slot!=='dais');return m;};
 for(const m of modules({room:R.theme})){const h=fin(m.drawH)?m.drawH:m.h;if(m.type==='feature')continue;/* 구조물 그림은 buildExtras */
  if(m.type==='floor')put(new T.BoxGeometry(m.w-.04,m.h,m.d-.04),m.variant==='edge'?M.edge:m.variant==='a'?M.floorA:m.variant==='b'?M.floorB:M.floorC,m.x,m.y+m.h/2,m.z,m.name,FLOOR_LAYER,'floor');
  else if(m.type==='dais'){if(m.sides>=32)put(new T.CylinderGeometry(m.r,m.r,h,48),M.dais,m.x,h/2,m.z,m.name,FLOOR_LAYER,'dais').renderOrder=FLOOR_ORDER+.1;
   for(const q of daisParts(T,m)){shadeGeo(T,q.geo);if(q.rim)dimGeo(q.geo,RIM_DIM);put(q.geo,M.dais,q.x,q.y,q.z,q.name,FLOOR_LAYER,'dais',q.ry).renderOrder=FLOOR_ORDER+(q.rim?.15:.1);}
   for(let k=0;k<7;k++){const a=k/7*Math.PI*2+.3;const q=put(new T.BoxGeometry(.5,.012,.14),M.groove,m.x+Math.cos(a)*(m.r-.45),h+.006,m.z+Math.sin(a)*(m.r-.45),'F02_groove_'+k,FLOOR_LAYER);q.rotation.y=-a;q.renderOrder=FLOOR_ORDER+.2;}}
  else if(m.type==='pillar'){put(new T.CylinderGeometry(m.r*.82,m.r,h,10),M.pillar,m.x,h/2,m.z,m.name,HOST_LAYER,'pillar');put(new T.CylinderGeometry(m.r*1.15,m.r*1.15,.25,10),M.trim,m.x,.125,m.z,m.name+'_base',HOST_LAYER,'pillar');}
  else if(m.type==='leaf'){const geo=new T.BoxGeometry(m.w,m.h,m.d);geo.translate(-m.hinge*m.w/2,m.h/2,0);const q=put(geo,M.door,m.x,0,m.z,m.name,HOST_LAYER,'pillar');q.userData.hinge=m.hinge;R.leaves.push(q);}
  else if(m.type==='frame'){for(const sx of [-1,1])put(new T.BoxGeometry(.3,m.h,m.d+.16),M.trim,m.x+sx*(m.w/2+.15),m.h/2,m.z,m.name+(sx<0?'_L':'_R'),HOST_LAYER,'pillar');put(new T.BoxGeometry(m.w+.6,.3,m.d+.16),M.trim,m.x,m.h+.15,m.z,m.name+'_top',HOST_LAYER,'pillar');}
  else if(m.type==='door')continue;// 충돌만(그림은 문짝·난간)
  else if(m.type==='stele'){R.stele=put(new T.BoxGeometry(m.w,m.h,m.d),M.pillar,m.x,m.h/2,m.z,m.name,HOST_LAYER,'pillar');
   if(!R.steleTex){steleDraw(R.steleText||'1');R.steleTex=new T.CanvasTexture(R.steleCanvas);R.steleTex.colorSpace=T.SRGBColorSpace;}
   const face=new T.MeshBasicMaterial({map:R.steleTex,toneMapped:false});face.userData.r1431=true;R.mats.steleFace=face;
   const f1=put(new T.PlaneGeometry(m.w*.8,m.h*.8),face,m.x,m.h*.52,m.z+m.d/2+.012,m.name+'_face',HOST_LAYER);f1.userData.face=true;
   const f2=put(new T.PlaneGeometry(m.d*.8,m.h*.8),face,m.x+m.w/2+.012,m.h*.52,m.z,m.name+'_face_e',HOST_LAYER);f2.rotation.y=Math.PI/2;}
  else if(m.type==='chain'){for(let k=0;k<3;k++)put(new T.BoxGeometry(.05,m.h-k*.7,.05),M.dark,m.x+(k-1)*.16,m.y+(m.h+k*.7)/2,m.z+(k%2?.08:-.06),m.name+'_'+k,HOST_LAYER);}
  else{const mat=m.type==='wall'?(/^W02/.test(m.name)?M.wall2:M.wall):m.type==='rail'?M.rail:m.type==='corner'?M.pillar:m.type==='stair'?M.edge:M.wall;
   put(new T.BoxGeometry(m.w,h,m.d),mat,m.x,m.y+h/2,m.z,m.name,HOST_LAYER,m.type==='stair'?'floor':m.type==='corner'?'pillar':m.type==='wall'&&m.side==='N'&&m.w===4?'north':'wall');
   /* 덮개: 흰 막대가 아니라 벽과 같은 돌 띠(두께 .16, 벽보다 조금 넓게) */
   if(m.type==='wall'||m.type==='rail')put(new T.BoxGeometry(m.w+(m.side==='N'||m.side==='S'?0:.14),.16,m.d+(m.side==='N'||m.side==='S'?.14:0)),M.trim,m.x,m.y+h+.08,m.z,m.name+'_cap',HOST_LAYER,'pillar');}}
 R.meshes=n;R.source='placeholder';return g;}
// Dots 방: 조립본 glb 를 같은 장면에 얹는다. 자산을 못 읽으면(404·형식 오류·읽기 실패) 임시판이 그대로 남는다.
const assetCache=new Map();
// R1486(#1409 리뷰 P2): 미리 받기가 네트워크 실패로 끝나면 glb:false 가 영구히 남아 새로고침 전까지 임시 도형이었다.
//  네트워크 실패(st.err)는 실제 입장 때 바로, 미리 받기에서는 PROBE_RETRY 초 뒤에 다시 받는다. 레이아웃이 기준에 안 맞은 경우는 그대로 둔다.
const PROBE_RETRY=5;
function probeAssets(a,keep){a=a||assetsOf(ROOMS[0]);const key=String(a.glb)+'|'+String(a.layout);let st=assetCache.get(key);
 if(st&&st.err&&st.done&&(!keep||Date.now()/1000-st.at>PROBE_RETRY)){assetCache.delete(key);st=null;stats.probeRetries=(stats.probeRetries||0)+1;}
 if(!st){st={layout:null,glb:false,urls:a,promise:null,err:false,done:false,at:Date.now()/1000};assetCache.set(key,st);
  st.promise=(async()=>{try{if(!a.glb||!a.layout)return st;const q=await fetch(a.layout,{credentials:'same-origin'});if(!q.ok){st.err=true;return st;}const j=await q.json();const b=await fetch(a.glb,{method:'HEAD',credentials:'same-origin'});if(!b.ok){st.err=true;return st;}
    const C=collisionFromLayout(j);if(C.length>=4&&C.every(q=>!(q.min[0]<SPEC.duel/2&&q.max[0]>-SPEC.duel/2&&q.min[1]<SPEC.duel/2&&q.max[1]>-SPEC.duel/2))){st.layout=j;st.glb=true;}}catch(_){st.err=true;}finally{st.done=true;st.at=Date.now()/1000;}return st;})();}
 if(!keep)assetState=st;return st.promise;}
// R1484 미리 받아 두기(12-17, 죠죠 실제 플레이 "첫 로딩 렉이 심하다"): 방 glb(2.7MB)·보스 glb(~3MB)·방 그림·전투 이펙트 시트(18장 4.5MB)를
//  들어간 뒤에야 받기 시작해 첫 층에서 멈칫했다. 무한생존 본진에서 북쪽 포탈이 열려 있으면 다음 도전 층을, 탑 안에서는 층을 깬 뒤 다음 층을
//  쉬는 틈(requestIdleCallback)에 미리 받는다. 방 glb 는 받은 바이트를 들고 있다가 그대로 쓴다(브라우저 캐시에 기대지 않음).
//  보스는 그 오버레이의 warm(종류)로 미리 읽어 둔다(처음 보일 때 읽던 것을 앞당김). 데이터 절약(saveData)·2G 에서는 하지 않는다.
const ADV_RETRY=2,DEATH_HP=.4,BIG_CALLS=240;/* 보스 크기 재기: 250ms × 240 = 1분까지만 */
const WARM={done:new Set(),bytes:new Map(),busy:false,n:0,fx:false,last:0,err:0,floors:[]};
function glbBytes(url){let p=WARM.bytes.get(url);if(!p){p=fetch(url,{credentials:'same-origin'}).then(q=>{if(!q.ok)throw Error('GLB HTTP '+q.status);return q.arrayBuffer();});WARM.bytes.set(url,p);p.catch(()=>{if(WARM.bytes.get(url)===p)WARM.bytes.delete(url);});}return p;}
function warmGet(u){return fetch(u,{credentials:'same-origin'}).then(q=>q.ok?q.blob():null).catch(()=>null);}
function warmOk(){const nc=G(()=>navigator.connection,null);if(nc&&(nc.saveData||/(^|-)2g$/.test(String(nc.effectiveType||''))))return false;if(G(()=>localStorage.getItem('storyworld.r1484.warm'),null)==='0')return false;return true;}
async function warmFloor(floor){if(WARM.busy||WARM.done.has(floor)||!warmOk())return false;WARM.busy=true;WARM.done.add(floor);WARM.n++;WARM.last=floor;WARM.floors.push(floor);if(WARM.floors.length>12)WARM.floors.shift();
 try{const room=roomOf(floor),a=assetsOf(room),jobs=[];
  if(a.glb&&a.layout){jobs.push(Promise.all([import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js').then(m=>m.MeshoptDecoder.ready)]).catch(()=>null));
   jobs.push(probeAssets(a,true).then(st=>st&&st.glb?glbBytes(a.glb).catch(()=>null):null));}
  const sk=skinOf(room);if(sk)for(const k of SKIN_SLOTS)if(typeof sk[k]==='string')jobs.push(warmGet(sk[k]));
  try{const list=roster(),N=list.length;if(N){const ent=list[bossIndexOf(floor,N)],[tag,kid]=String(ent&&ent.key||'').split(':'),api=tag&&APIS[tag]&&window[APIS[tag]];
   const fresh=G(()=>window.__STORYWORLD_BOSS3D_R1590__.glbFor(ent.name,ent.zone),null),full=G(()=>window.__STORYWORLD_TOWER_FULL3D_R1487__.state().active,false);if(fresh&&!full)jobs.push(warmGet(fresh));/* 쿼터뷰 보스는 새 모델(R1590)로 나온다. 탑에 들어가기 전에는 완전 3D 를 고를 수도 있어 둘 다, 쿼터뷰로 오르는 중에는 새 것만 */
   if(api&&kid&&!(fresh&&!full&&S&&S.active)){if(typeof api.warm==='function')api.warm(kid);else if(api.kinds&&api.kinds[kid])jobs.push(warmGet(api.kinds[kid]));}}}catch(e){fail(e);}
  if(!WARM.fx){WARM.fx=true;const fam=famOf(room.id);for(const id of ['E01','E02','E03','E04','E05','E06','E07','E08','E09','E10','E11','E12',SFX_SHOT[fam]])jobs.push(warmGet(SFX_URL(id)));}
  await Promise.all(jobs);return true;}catch(e){WARM.err++;fail(e);return false;}finally{WARM.busy=false;}}
function warmWant(){if(!installed||!G(()=>started,false)||G(()=>loading,false))return 0;
 if(S&&S.active)return here()&&S.phase==='cleared'?S.floor+1:0;
 const rm=G(()=>room,null);if(!rm||!rm.survivalR600||rm.duelR1430||rm.towerR1431)return 0;if(!G(()=>northReady(),false))return 0;
 const n=Math.floor(+G(()=>course()?.summary()?.next,1));return n>=1?n:1;}
function warmTick(){try{rowsTick();const f=warmWant();if(!f||WARM.busy||WARM.done.has(f))return;if(!(rosterCache&&rosterCache.length)&&!rowsReady())return;/* R1502: 명단은 쉬는 틈 재기가 다 채운 뒤에 */const go2=()=>{warmFloor(f).catch(fail);};if(typeof requestIdleCallback==='function')requestIdleCallback(go2,{timeout:4000});else setTimeout(go2,200);}catch(e){fail(e);}}
try{setInterval(warmTick,2500);}catch(e){fail(e);}
function loadGlb(r){if(R.glbTried||!assetState||!assetState.glb)return;R.glbTried=true;const T=r.T,st=assetState,url=st.urls.glb;
 Promise.all([import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js'),glbBytes(url)])
 .then(async([{GLTFLoader},{MeshoptDecoder},data])=>{await MeshoptDecoder.ready;const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data,new URL('.',new URL(url,document.baseURI)).href);
  const root=gltf.scene;if(R.r!==r||!R.group||assetState!==st){releaseTree(root);return;}
  root.name='r1431-tower-room-glb';root.userData.r1431='room-glb';root.userData.r1055Skip=true;root.updateMatrixWorld(true);
  const list=[],olds=new Set();let baseTex=null,railGeo=null;root.traverse(o=>{if(!o.isMesh)return;list.push(o);for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m)continue;olds.add(m);if(!baseTex&&m.map)baseTex=m.map;}if(!railGeo&&/^S_-?\d+$/.test(o.name||''))railGeo=o.geometry;});
  if(!list.length||!baseTex)throw Error('GLB 에 메시·바탕 그림 없음');
  const mk=floor=>{const m=new T.MeshBasicMaterial({map:baseTex,vertexColors:true,side:T.DoubleSide});if(floor){m.transparent=true;m.opacity=1;m.depthWrite=true;}m.userData.r1431=true;return m;};
  const M={wall:mk(false),floor:mk(true)},nm=new T.Matrix3(),v=new T.Vector3(),box=new T.Box3(),leaves=[];let n=0,swapped=0,stele=null;
  for(const o of list){const role=viewRole(o.name);
   if(role==='rail'&&railGeo){o.geometry=railGeo;swapped++;}else if(role==='stump'){o.scale.y=STUMP;swapped++;}
   o.updateMatrixWorld(true);const geo=o.geometry.clone();bakeShade(T,geo,nm.getNormalMatrix(o.matrixWorld),v);o.geometry=geo;
   box.setFromObject(o);const floor=box.max.y<.4;o.userData.r1431Floor=floor;skinPrep(T,o,nm,v);o.material=floor?M.floor:M.wall;o.userData.matBase=o.material;mark(o,'room');o.layers.set(floor?FLOOR_LAYER:HOST_LAYER);o.renderOrder=floor?FLOOR_ORDER+(box.max.y>.05?.1:0):-10;n++;
   if(role==='leaf'){o.userData.hinge=/_L$/.test(o.name)?-1:1;leaves.push(o);}else if(role==='stele')stele=o;}
  for(const m of olds){for(const k of TEX_KEYS){const t=m[k];if(t&&t!==baseTex&&typeof t.dispose==='function')try{t.dispose();}catch(_){}}try{m.dispose();}catch(_){}}
  // 층수 비석: 앞면(+Z) 빈 판에 층 번호 글자판을 붙인다
  if(stele){stele.geometry.computeBoundingBox();const bb=stele.geometry.boundingBox,w=bb.max.x-bb.min.x,h=bb.max.y-bb.min.y;if(!R.steleTex){steleDraw(R.steleText||'1');R.steleTex=new T.CanvasTexture(R.steleCanvas);R.steleTex.colorSpace=T.SRGBColorSpace;}
   const face=new T.MeshBasicMaterial({map:R.steleTex,toneMapped:false});face.userData.r1431=true;M.steleFace=face;const f=new T.Mesh(new T.PlaneGeometry(w*.7,h*.66),face);f.position.set((bb.min.x+bb.max.x)/2,bb.min.y+h*.54,bb.max.z+.014);f.name='r1431:P02_face';mark(f,'room');f.layers.set(HOST_LAYER);f.renderOrder=-9;f.userData.face=true;stele.add(f);n++;}
  disposeRoomMeshes();R.group.userData.tempR1431=false;R.group.add(root);R.mats=M;R.leaves=leaves;R.meshes=n;R.swapped=swapped;R.viewHidden=0;R.source='glb';R.glbRoot=root;R.glbBase=baseTex;R.stele=stele;R.doorAngle=0;
  R.structId=null;R.structMeshes=[];R.structHidden=[];tintGlb();applyAtlasGlb(r);applyStruct(r);applySkin(r);
 }).catch(e=>{fail(e);/* glb 를 못 읽음 → 임시판 그대로, 충돌도 임시판 것으로 되돌린다(그림과 판정을 같게) */st.glb=false;st.layout=null;stats.glbFail=(stats.glbFail||0)+1;
  try{if(stage&&R.r===r){const L=stage.__L;stage.__L=buildLayout(stage.id,{bounds:L.bounds,version:L.version,surface:L.surface,worldR74:L.worldR74},assetBoxes(),{doorOpen:L.towerR1431.doorOpen});if(R.source==='placeholder')applySkin(r);}}catch(e2){fail(e2);}});}
// 방 구조를 glb 방에 입힌다: 원래 기둥 4개를 숨기고 그 방의 기둥을 같은 기둥 조각(같은 그림 칸)으로 세운다. 결투단은 각형·테두리 조각을 더한다(둥근 단이면 원래 조각 그대로).
function clearStruct(){for(const o of R.structMeshes){try{o.removeFromParent();if(o.userData.ownGeo)o.geometry.dispose();}catch(e){fail(e);}}R.structMeshes=[];for(const o of R.structHidden)o.visible=true;R.structHidden=[];R.structId=null;}
function applyStruct(r){if(R.source!=='glb'||!R.glbRoot||R.r!==r)return;const id=R.theme;if(R.structId===id)return;clearStruct();R.structId=id;try{const T=r.T,root=R.glbRoot,st=structOf(id),olds=[];let tpl=null,f02=null;
  root.traverse(o=>{if(!o.isMesh)return;if(/^P01_/.test(o.name||'')){olds.push(o);if(o.name==='P01_-9_-8')tpl=o;}else if(o.name==='F02')f02=o;});
  const mid=o=>{const u=o&&o.userData.uvBase;if(!u)return [0,0];let a=0,b=0;for(let i=0;i<u.count;i++){a+=u.getX(i);b+=u.getY(i);}return [a/u.count,b/u.count];};
  const add=(m,parent,floor)=>{mark(m,'room');m.userData.structR1431=true;m.layers.set(floor?FLOOR_LAYER:HOST_LAYER);parent.add(m);R.structMeshes.push(m);return m;};
  if(id!=='R1'&&tpl){for(const o of olds){o.visible=false;R.structHidden.push(o);}
   st.pillars.forEach((q,i)=>{const m=new T.Mesh(tpl.geometry,tpl.userData.matBase);m.name='P01s_'+i;m.position.copy(tpl.position);m.quaternion.copy(tpl.quaternion);m.position.x=q.x;m.position.z=q.z;m.scale.set(q.r/.675,q.h/SPEC.pillarH,q.r/.675);
    m.userData.r1431Slot=tpl.userData.r1431Slot;m.userData.r1431Floor=false;m.userData.uvBase=tpl.userData.uvBase;m.userData.uvSkin=tpl.userData.uvSkin;m.userData.matBase=tpl.userData.matBase;add(m,tpl.parent,false).renderOrder=-10;});}
  if(f02){const parts=daisParts(T,st.dais),flatD=mid(f02);if(st.dais.sides<32){f02.visible=false;R.structHidden.push(f02);}
   for(const q of parts){const m=new T.Mesh(q.geo,R.mats.floor);m.name=q.name;m.position.set(q.x,q.y,q.z);m.rotation.y=q.ry;m.userData.ownGeo=true;shadeGeo(T,q.geo);if(q.rim)dimGeo(q.geo,RIM_DIM);add(m,root,true).renderOrder=FLOOR_ORDER+(q.rim?.15:.1);slotPrep(T,m,'dais',false,flatD);}}
 }catch(e){fail(e);}}
// 임시판은 방이 바뀌면 그 방 구조로 다시 짓는다(기둥·결투단이 방마다 다름)
function rebuildPlaceholder(r){if(R.source!=='placeholder'||!R.group||R.r!==r)return;try{disposeRoomMeshes();const g=buildPlaceholder(r);retint(R.atlas);for(const o of [...g.children])R.group.add(o);}catch(e){fail(e);}}
// ───────── 아스트라 방 그림(R2~R6) ─────────
// glb 조각마다 방 기준 좌표로 그림 좌표를 한 번 만들어 둔다(원래 아틀라스 좌표는 uvBase 로 남긴다 — R1·실패 때 되돌림)
function skinPrep(T,o,nm,v){try{const geo=o.geometry,pos=geo.attributes.position,nor=geo.attributes.normal;if(!pos||!nor||!geo.attributes.uv)return;const slot=skinSlot(o.name),uv=new Float32Array(pos.count*2),alt=slot==='north'?new Float32Array(pos.count*2):null,p=[0,0,0],n=[0,1,0];/* alt: 북벽 부조 그림이 없는 변주 방은 북벽 판에 벽 칸을 반복한다 */
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);p[0]=v.x;p[1]=v.y;p[2]=v.z;v.fromBufferAttribute(nor,i).applyMatrix3(nm).normalize();n[0]=v.x;n[1]=v.y;n[2]=v.z;const q=skinUV(slot,p,n);uv[i*2]=q[0];uv[i*2+1]=q[1];if(alt){const w=skinUV('wall',p,n);alt[i*2]=w[0];alt[i*2+1]=w[1];}}
  o.userData.r1431Slot=slot;o.userData.uvBase=geo.attributes.uv;o.userData.uvSkin=new T.BufferAttribute(uv,2);if(alt)o.userData.uvSkinWall=new T.BufferAttribute(alt,2);}catch(e){fail(e);}}
const SK={id:null,pending:null,failed:null,token:0,mats:null,tex:null};
function skinDispose(){if(SK.mats)for(const k of Object.keys(SK.mats))try{SK.mats[k].dispose();}catch(_){}if(SK.tex)for(const t of SK.tex)try{t.dispose();}catch(_){}SK.mats=null;SK.tex=null;SK.id=null;}
// 방 그림을 걷고 원래 재질·그림 좌표로(R1 로 넘어갈 때·다른 방 그림으로 바꿀 때)
const skinRoot=()=>R.source==='glb'?R.glbRoot:R.source==='placeholder'?R.group:null;
function skinClear(){SK.token++;SK.pending=null;const root=skinRoot();if(SK.mats&&root&&R.mats)root.traverse(o=>{if(!o.isMesh||!o.userData.r1431Slot)return;o.material=o.userData.matBase||(o.userData.r1431Floor?R.mats.floor:R.mats.wall);if(o.userData.uvBase)o.geometry.setAttribute('uv',o.userData.uvBase);});skinDispose();}
function skinTint(){if(!SK.mats||!SK.id)return;for(const k of SKIN_SLOTS){const c=skinColor(SK.id,k,R.atlas);if(c&&SK.mats[k])SK.mats[k].color.setRGB(c[0],c[1],c[2]);}}
function applySkin(r){if(!skinRoot()||R.r!==r)return;const room=roomOf(S?S.floor:1),urls=skinOf(room),want=urls?room.id:null;
 if(SK.id===want&&!SK.pending){skinTint();return;}if(want&&(SK.pending===want||SK.failed===want))return;
 skinClear();if(!want)return;const T=r.T,token=SK.token,root=skinRoot();SK.pending=want;
 const one=u=>new Promise((res,rej)=>{try{new T.TextureLoader().load(u,res,undefined,()=>rej(Error('방 그림 읽기 실패 '+u)));}catch(e){rej(e);}});
 const slots=SKIN_SLOTS.filter(k=>typeof urls[k]==='string');
 Promise.allSettled(slots.map(k=>one(urls[k]))).then(rs=>{const texs=rs.filter(q=>q.status==='fulfilled').map(q=>q.value),drop=()=>{for(const t of texs)try{t.dispose();}catch(_){}};
  if(token!==SK.token||R.r!==r||skinRoot()!==root||roomOf(S?S.floor:1).id!==want){drop();return;}
  SK.pending=null;if(texs.length!==slots.length){/* 한 장이라도 못 읽음 → 전부 버리고 임시 색조판 그대로 */drop();SK.failed=want;stats.skinFail=(stats.skinFail||0)+1;return;}
  let aniso=1;try{aniso=Math.min(4,r.renderer.capabilities.getMaxAnisotropy()||1);}catch(_){}
  const M={};slots.forEach((k,i)=>{const t=texs[i];if(k==='dais'&&room.daisOnce){t.repeat.set(.5,.5);t.offset.set(.5,.5);}else if(k==='floor'&&room.floorM>4)t.repeat.set(4/room.floorM,4/room.floorM);/* 가운데 무늬 한 장을 지름 12 m 단 전체에 한 번 */t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso;t.needsUpdate=true;
   const m=new T.MeshBasicMaterial({map:t,vertexColors:true,side:T.DoubleSide});if(k==='floor'||k==='dais'){m.transparent=true;m.opacity=1;m.depthWrite=true;}m.userData.r1431=true;m.userData.r1431Skin=want;M[k]=m;});
  const northAlt=!M.north&&!!M.wall;if(northAlt){const m=new T.MeshBasicMaterial({map:M.wall.map,vertexColors:true,side:T.DoubleSide});m.userData.r1431=true;m.userData.r1431Skin=want;M.north=m;}/* 북벽 부조 그림이 없으면 벽 칸을 북벽 판에 반복(밝기 배율만 따로) */
  root.traverse(o=>{if(!o.isMesh||!o.userData.r1431Slot||!o.userData.uvSkin)return;const k=o.userData.r1431Floor&&o.userData.r1431Slot!=='dais'?'floor':o.userData.r1431Slot;o.material=M[k];o.geometry.setAttribute('uv',northAlt&&k==='north'&&o.userData.uvSkinWall?o.userData.uvSkinWall:o.userData.uvSkin);});
  SK.mats=M;SK.tex=texs;SK.id=want;skinTint();}).catch(fail);}
function applyAtlasGlb(r){if(R.source!=='glb'||!R.glbBase)return;const T=r.T,want=R.atlas,st=assetState;tintGlb();
 if(want==='A'||!st||typeof st.urls.atlas!=='function'){setGlbMap(R.glbBase);if(R.glbAtlas){R.glbAtlas.dispose();R.glbAtlas=null;}return;}
 new T.TextureLoader().load(st.urls.atlas(want),tex=>{const b=R.glbBase;if(R.source!=='glb'||R.atlas!==want||R.r!==r||!b){tex.dispose();return;}tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.wrapS=b.wrapS;tex.wrapT=b.wrapT;tex.minFilter=b.minFilter;tex.magFilter=b.magFilter;tex.anisotropy=b.anisotropy;tex.needsUpdate=true;
  const old=R.glbAtlas;R.glbAtlas=tex;setGlbMap(tex);if(old)old.dispose();},undefined,()=>{setGlbMap(R.glbBase);/* 변주 그림을 못 읽으면 바탕(A) 그대로 */});}
function disposeRoomMeshes(){SK.token++;SK.pending=null;SK.failed=null;skinDispose();if(!R.group)return;const kids=[...R.group.children];for(const o of kids){if(o===R.extra)continue;/* 빛·꾸밈은 방 그림이 바뀌어도 남는다(dropExtras 가 치움) */R.group.remove(o);releaseTree(o);}if(R.mats){for(const k of Object.keys(R.mats))try{R.mats[k].dispose();}catch(_){}}R.mats=null;R.leaves=[];R.stele=null;R.glbRoot=null;R.structMeshes=[];R.structHidden=[];R.structId=null;if(R.glbBase){try{R.glbBase.dispose();}catch(_){}R.glbBase=null;}if(R.glbAtlas){try{R.glbAtlas.dispose();}catch(_){}R.glbAtlas=null;}}
function ensureRoom(r){if(R.r===r&&R.group&&R.group.parent===r.scene)return;if(R.group)dropRoom();
 R.r=r;R.glbTried=false;R.atlas=atlasAt(S?S.floor:1);R.theme=roomOf(S?S.floor:1).id;const g=buildPlaceholder(r);retint(R.atlas);const c=stage.exploration.towerR1431.centre;g.position.set(c.x,0,c.y);R.group=g;r.scene.add(g);R.doorAngle=0;loadGlb(r);if(!assetState||!assetState.glb)applySkin(r);}
function dropRoom(){try{dropExtras();if(R.group){R.group.removeFromParent();disposeRoomMeshes();}if(R.steleTex){R.steleTex.dispose();R.steleTex=null;}if(R.phTex){R.phTex.dispose();R.phTex=null;}}catch(e){fail(e);}R.group=null;R.r=null;R.source='none';R.meshes=0;R.swapped=0;}
function placeRoom(){if(!R.group||!stage)return;const t=stage.exploration.towerR1431,c=t.centre;if(R.group.position.x!==c.x||R.group.position.z!==c.y)R.group.position.set(c.x,0,c.y);
 const text=String(S?S.floor:1);if(text!==R.steleText)steleDraw(text);
 const at=atlasAt(S?S.floor:1),th=roomOf(S?S.floor:1).id;if(at!==R.atlas||th!==R.theme){const sw=at!==R.atlas;if(th!==R.theme)SK.failed=null;const thSw=th!==R.theme;R.theme=th;if(R.source==='glb'){R.atlas=at;if(sw)applyAtlasGlb(R.r);else tintGlb();applyStruct(R.r);applySkin(R.r);}else{R.atlas=at;if(thSw)rebuildPlaceholder(R.r);else retint(at);applySkin(R.r);}}
 if(R.extraKey!==extraKeyNow())buildExtras();
 // 봉인문: 열리면 문짝이 방 안쪽(남)으로 105° 돌아간다(문 뒤 계단과 겹치지 않고 카메라에서 열린 것이 보인다)
 R.doorTarget=t.doorOpen?1.83:0;if(R.doorAngle!==R.doorTarget){const d=R.doorTarget-R.doorAngle,stp=.07;R.doorAngle=Math.abs(d)<=stp?R.doorTarget:R.doorAngle+Math.sign(d)*stp;for(const q of R.leaves)q.rotation.y=(q.userData.hinge||1)*R.doorAngle;}
 animateExtras(t.doorOpen);}
// ───────── 2차 심사 손질: 가운데 빛·바닥 겹무늬·벽 꾸밈·봉인문 강조·아래층(모두 **임시판** — 코드 도형·캔버스 그림, 최종 아트 아님) ─────────
//  장면 조명은 더하지 않는다(3D 보스 조명에 섞임). 모두 조명 없는 재질이고 r1055Skip·r451 표시를 단다. 캔버스는 2D(새 WebGL 문맥 없음).
function rng(seed){let a=(seed>>>0)||1;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function canvasTex(T,w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(g)draw(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
// 둥근 빛 그림: 가운데 흰색 → 가장자리 검정(곱하기·더하기 섞기에서 검정 = 영향 없음)
const glowTex=T=>canvasTex(T,128,128,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);for(let i=0;i<=10;i++){const t=i/10,v=Math.round(255*(1-t*t*(3-2*t)));q.addColorStop(t,'rgb('+v+','+v+','+v+')');}g.fillStyle='#000';g.fillRect(0,0,w,w);g.fillStyle=q;g.fillRect(0,0,w,w);});
// 빛기둥 그림: 아래가 밝고 위로 사라짐, 좌우 가장자리는 부드럽게
const columnTex=T=>canvasTex(T,32,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,h,0,0);q.addColorStop(0,'#fff');q.addColorStop(.35,'#aaa');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,h);
 const e=g.createLinearGradient(0,0,w,0);e.addColorStop(0,'rgba(0,0,0,1)');e.addColorStop(.3,'rgba(0,0,0,0)');e.addColorStop(.7,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=e;g.fillRect(0,0,w,h);});
// 바닥 겹무늬: 결투단 둘레의 옅은 진(고리 둘·눈금·일곱 살)과 금. 흰 선+알파(색은 재질이 정한다). 방마다 금 자리가 다르다.
const floorTex=(T,seed)=>canvasTex(T,1024,1024,(g,w)=>{const rnd=rng(seed),m=w/24,c=w/2;g.clearRect(0,0,w,w);g.strokeStyle='#fff';g.lineCap='round';
 const ring=(r,lw,a)=>{g.globalAlpha=a;g.lineWidth=lw;g.beginPath();g.arc(c,c,r*m,0,Math.PI*2);g.stroke();};ring(7.1,3,.9);ring(7.55,1.2,.6);ring(9.4,2,.55);
 for(let k=0;k<56;k++){const a=k/56*Math.PI*2,r0=7.1,r1=k%8===0?7.55:7.3;g.globalAlpha=.7;g.lineWidth=k%8===0?2.4:1.2;g.beginPath();g.moveTo(c+Math.cos(a)*r0*m,c+Math.sin(a)*r0*m);g.lineTo(c+Math.cos(a)*r1*m,c+Math.sin(a)*r1*m);g.stroke();}
 for(let k=0;k<7;k++){const a=k/7*Math.PI*2+.3;g.globalAlpha=.5;g.lineWidth=1.6;g.beginPath();g.moveTo(c+Math.cos(a)*7.55*m,c+Math.sin(a)*7.55*m);g.lineTo(c+Math.cos(a)*9.4*m,c+Math.sin(a)*9.4*m);g.stroke();
  g.globalAlpha=.6;g.beginPath();g.arc(c+Math.cos(a+.224)*8.47*m,c+Math.sin(a+.224)*8.47*m,.34*m,0,Math.PI*2);g.stroke();}
 // 금: 벽 쪽에서 가운데로 뻗다 가지를 친다
 for(let k=0;k<9;k++){let a=rnd()*Math.PI*2,r=10.6+rnd()*.8,x=c+Math.cos(a)*r*m,y=c+Math.sin(a)*r*m,dir=a+Math.PI+(rnd()-.5)*.9;g.globalAlpha=.75;g.lineWidth=1.8;g.beginPath();g.moveTo(x,y);
  const steps=6+Math.floor(rnd()*7);for(let i=0;i<steps;i++){dir+=(rnd()-.5)*.9;const L=(.35+rnd()*.55)*m;x+=Math.cos(dir)*L;y+=Math.sin(dir)*L;g.lineTo(x,y);
   if(rnd()<.3){g.stroke();const bd=dir+(rnd()<.5?1:-1)*(.6+rnd()*.5),bl=(.4+rnd()*.7)*m;g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(bd)*bl,y+Math.sin(bd)*bl);g.stroke();g.lineWidth=1.8;g.beginPath();g.moveTo(x,y);}}g.stroke();}
 g.globalAlpha=1;});
// 먹 번짐: 가운데는 맑고 벽 쪽으로 갈수록 짙어진다(+ 얼룩 몇 점) → 방 가운데는 밝게, 가장자리만 어둡게 남는다
const inkTex=(T,seed)=>canvasTex(T,256,256,(g,w)=>{const rnd=rng(seed^0x9e37),c=w/2;g.clearRect(0,0,w,w);const q=g.createRadialGradient(c,c,c*.56,c,c,c*1.38);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,1)');g.fillStyle=q;g.fillRect(0,0,w,w);
 for(let k=0;k<14;k++){const a=rnd()*Math.PI*2,r=(.76+rnd()*.2)*c,x=c+Math.cos(a)*r,y=c+Math.sin(a)*r,s=(.06+rnd()*.1)*w,b=g.createRadialGradient(x,y,0,x,y,s);b.addColorStop(0,'rgba(255,255,255,.55)');b.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=b;g.fillRect(x-s,y-s,2*s,2*s);}});
// 꾸밈·빛의 차림 글자: 방 그림(아스트라)이 붙은 방은 늘 A 차림 — B·C 차림(붉은 금·낮은 빛)은 Dots 아틀라스 B·C·임시판 색에 맞춘 것이라 그 대체판에서만 쓴다
const styleNow=()=>SK.id&&SK.id===R.theme?'A':R.atlas;
const extraKeyNow=()=>R.theme+'|'+styleNow()+'|'+R.source;
function dropExtras(){try{if(R.extra){R.extra.removeFromParent();releaseTree(R.extra);}}catch(e){fail(e);}R.extra=null;R.extraKey='';R.doorFx=null;R.doorMats=[];R.flick=[];R.decorN=0;R.decorKinds=[];R.glow=0;R.featN=0;}
// 문 자리(방 기준 z): Dots 방은 납품 배치도의 D02, 임시판은 북벽 가운데
function doorZ(){const ps=R.source==='glb'&&assetState&&assetState.layout&&assetState.layout.assembled&&assetState.layout.assembled.portals;if(Array.isArray(ps))for(const q of ps)if(q&&/D02/.test(String(q.id))&&Array.isArray(q.translation)&&fin(+q.translation[2]))return +q.translation[2];return -(SPEC.size/2-SPEC.wallT/2);}
const THEME_FX=fz({R1:fz({flame:[1,.66,.26],cloth:0x5a2026,metal:0x8a90a0}),R2:fz({flame:[.72,.95,1],cloth:0x2c4a4c,metal:0x9fb4b6}),R3:fz({flame:[1,.7,.3],cloth:0x7a2a22,metal:0xb08a48}),R4:fz({flame:[1,.5,.34],cloth:0x4a2c28,metal:0x8c6a5a}),R5:fz({flame:[.78,.66,1],cloth:0x3a2c5a,metal:0x9a8cc0}),R6:fz({flame:[1,.86,.6],cloth:0xd8d2c4,metal:0x2a2a30})});
function buildExtras(){const r=R.r;if(!r||!R.group)return;dropExtras();try{const T=r.T,at=styleNow(),th=R.theme,fam=famOf(th),fxc=THEME_FX[fam]||THEME_FX.R1,seed=(+fam.slice(1)||1)*7919+(roomOf(S?S.floor:1).variant-1)*104729,g=new T.Group();g.name='r1431-tower-extra';g.userData.r1431='room-extra';g.userData.r1055Skip=true;g.userData.tempR1431=true;
 const glow=glowTex(T),col=columnTex(T),lines=floorTex(T,seed),ink=inkTex(T,seed),C=h=>new T.Color(h),base=ATLAS_TINT[at]||ATLAS_TINT.A,trim=ATLAS_TRIM[at]||ATLAS_TRIM.A,ph=PH_GAIN[at]||PH_GAIN.A;
 const basic=o=>{const m=new T.MeshBasicMaterial(o);m.userData.r1431=true;return m;};
 const put=(parent,geo,mat,role,layer,order,name,kind)=>{const m=new T.Mesh(geo,mat);m.name='r1431:'+name;mark(m,role);m.userData.tempR1431=true;if(kind)m.userData.decorKind=kind;m.layers.set(layer);m.renderOrder=order;parent.add(m);return m;};
 const flat=(w,d)=>{const q=new T.PlaneGeometry(w,d);q.rotateX(-Math.PI/2);return q;};
 // ① 가운데 따뜻한 머리 위 빛: 화면색 ×(1+세기·그림) — 바닥 그림의 결은 그대로 두고 밝기만 올린다
 {const q=LIGHT.pool,s=q.strength[at]||0;put(g,flat(q.r*2,q.r*2),basic({map:glow,color:new T.Color().setRGB(q.color[0]*s,q.color[1]*s,q.color[2]*s,T.SRGBColorSpace),transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,toneMapped:false}),'light',FLOOR_LAYER,FLOOR_ORDER+.3,'light_pool').position.set(q.x,q.y,q.z);}
 // ② 바닥 겹무늬: 벽 쪽 먹 번짐 + 옅은 진·금(이펙트를 묻지 않게 옅게)
 put(g,flat(23.1,23.1),basic({map:ink,color:C(at==='C'?0x15151b:0x030305),transparent:true,opacity:LIGHT.floorLayer.inkEdge,depthTest:false,depthWrite:false,toneMapped:false}),'floorlayer',FLOOR_LAYER,FLOOR_ORDER+.32,'floor_ink').position.y=.172;
 put(g,flat(23.1,23.1),basic({map:lines,color:C(at==='C'?0x17171d:trim),transparent:true,opacity:LIGHT.floorLayer.opacity[at]||.3,depthTest:false,depthWrite:false,toneMapped:false}),'floorlayer',FLOOR_LAYER,FLOOR_ORDER+.34,'floor_lines').position.y=.174;
 // ③ 난간 너머 아래층 윤곽(동·남쪽 허공에 탑의 아래층이 어렴풋이)
 for(let k=1;k<=2;k++){const y=-8.5*k,f=k===1?.5:.26,slab=put(g,new T.BoxGeometry(24,.6,24),basic({color:C(base).multiplyScalar(ph.wall*f),transparent:true,opacity:1,vertexColors:true}),'void',FLOOR_LAYER,FLOOR_ORDER-.4+.05*k,'lower_floor_'+k);shadeGeo(T,slab.geometry);slab.position.y=y-.3;
  put(g,flat(23.1,23.1),basic({map:lines,color:C(trim),transparent:true,opacity:k===1?.3:.16,depthWrite:false,toneMapped:false}),'void',FLOOR_LAYER,FLOOR_ORDER-.38+.05*k,'lower_lines_'+k).position.y=y+.02;
  put(g,flat(13,13),basic({map:glow,color:new T.Color().setRGB(.5*f,.4*f,.27*f,T.SRGBColorSpace),transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),'void',FLOOR_LAYER,FLOOR_ORDER-.36+.05*k,'lower_glow_'+k).position.y=y+.04;}
 // ④ 벽 꾸밈(임시판): 북·서 벽에만. 벽 면이 원점, +z 가 방 안쪽
 const M={stone:basic({color:C(base).multiplyScalar(ph.wall*1.5),vertexColors:true}),dark:basic({color:C(base).multiplyScalar(ph.wall*.7),vertexColors:true}),metal:basic({color:C(fxc.metal).multiplyScalar(at==='C'?.6:1.25),vertexColors:true}),cloth:basic({color:C(fxc.cloth).multiplyScalar(at==='C'?.8:1.6),vertexColors:true,side:T.DoubleSide}),
  flame:basic({color:new T.Color().setRGB(fxc.flame[0],fxc.flame[1],fxc.flame[2],T.SRGBColorSpace),toneMapped:false}),glass:basic({color:new T.Color().setRGB(fxc.flame[0]*.8,fxc.flame[1]*.8,fxc.flame[2]*.9,T.SRGBColorSpace),transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide})};
 const halo=(k)=>basic({map:glow,color:new T.Color().setRGB(fxc.flame[0]*k,fxc.flame[1]*k,fxc.flame[2]*k,T.SRGBColorSpace),transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:1});
 const decor=new T.Group();decor.name='r1431-decor';g.add(decor);let count=0;const kinds=new Set();
 for(const d of decorOf(th)){const G=new T.Group();G.name='r1431-decor:'+d.kind;G.position.set(d.side==='N'?d.u:-WALL_FACE,0,d.side==='N'?-WALL_FACE:d.u);G.rotation.y=d.side==='N'?0:Math.PI/2;decor.add(G);count++;kinds.add(d.kind);
  const box=(w,h,dp,mat,x,y,z,rx,ry,rz)=>{const m=put(G,new T.BoxGeometry(w,h,dp),mat,'decor',HOST_LAYER,-10,d.kind,d.kind);m.position.set(x,y,z);if(rx||ry||rz)m.rotation.set(rx||0,ry||0,rz||0);return m;};
  const cyl=(rt,rb,h,seg,mat,x,y,z,rx,ry,rz)=>{const m=put(G,new T.CylinderGeometry(rt,rb,h,seg),mat,'decor',HOST_LAYER,-10,d.kind,d.kind);m.position.set(x,y,z);if(rx||ry||rz)m.rotation.set(rx||0,ry||0,rz||0);return m;};
  const light=(w,h,y,k,z)=>{const m=put(G,new T.PlaneGeometry(w,h),halo(k),'decor',HOST_LAYER,-9,d.kind+'_halo',d.kind);m.position.set(0,y,z||.03);R.flick.push({m,base:1,ph:count*1.7});return m;};
  const fire=(x,y,z,s)=>{const m=put(G,new T.OctahedronGeometry(s,0),M.flame,'decor',HOST_LAYER,-10,d.kind+'_flame',d.kind);m.position.set(x,y,z);m.scale.set(1,1.7,1);R.flick.push({m,scale:true,ph:count*2.3});return m;};
  const y=d.y;
  if(d.kind==='sconce'){box(.12,.5,.1,M.metal,0,y+.1,.05);box(.1,.08,.34,M.metal,0,y,.2);cyl(.13,.09,.08,8,M.metal,0,y+.06,.34);cyl(.045,.045,.3,6,M.stone,0,y+.25,.34);fire(0,y+.5,.34,.075);light(2.2,2.2,y+.45,.5);}
  else if(d.kind==='chain'){for(let k=0;k<3;k++){const L=d.h-k*.9-(count%2)*.5;box(.05,L,.05,M.dark,(k-1)*.17,SPEC.wallH-.2-L/2,.07+(k%2)*.07);box(.13,.13,.06,M.metal,(k-1)*.17,SPEC.wallH-.2-L-.05,.07+(k%2)*.07,0,0,Math.PI/4);}box(.6,.1,.16,M.metal,0,SPEC.wallH-.2,.08);}
  else if(d.kind==='emblem'){const cy=y+d.h/2;cyl(.74,.74,.06,24,M.dark,0,cy,.03,Math.PI/2);const t=put(G,new T.TorusGeometry(.7,.05,6,28),M.metal,'decor',HOST_LAYER,-10,d.kind,d.kind);t.position.set(0,cy,.07);
   for(let k=0;k<7;k++){const a=k/7*Math.PI*2+.3;box(.04,.58,.03,M.metal,Math.cos(a)*.34,cy+Math.sin(a)*.34,.075,0,0,a-Math.PI/2);}cyl(.14,.14,.05,10,M.flame,0,cy,.08,Math.PI/2);light(2.4,2.4,cy,.3);}
  else if(d.kind==='statue'){box(.8,.5,.5,M.stone,0,.25,.3);cyl(.2,.3,.95,8,M.stone,0,.975,.3);box(.62,.28,.3,M.stone,0,1.5,.3,0,0,.12);cyl(.1,.13,.3,6,M.dark,-.2,1.72,.3,0,0,.5);
   const hd=put(G,new T.IcosahedronGeometry(.17,0),M.stone,'decor',HOST_LAYER,-10,d.kind,d.kind);hd.position.set(.5,.17,.4);box(.3,.12,.2,M.dark,-.48,.06,.42,0,.5,0);}
  else if(d.kind==='banner'){box(1.2,.08,.08,M.metal,0,y+d.h,.06);box(1,d.h-.5,.03,M.cloth,0,y+d.h/2+.25,.05);box(.7,.7,.03,M.cloth,0,y+.5,.05,0,0,Math.PI/4);box(.5,.06,.035,M.metal,0,y+d.h*.62,.055);box(.06,.5,.035,M.metal,0,y+d.h*.62,.055);}
  else if(d.kind==='pipe'){const pw=DECOR_KINDS.pipe.w;cyl(.11,.11,pw,8,M.metal,0,y,.16,0,0,Math.PI/2);cyl(.07,.07,pw,6,M.dark,0,y-.3,.1,0,0,Math.PI/2);for(const x of [-pw/2+.4,0,pw/2-.4])box(.1,.5,.26,M.dark,x,y-.12,.13);}
  else if(d.kind==='bar'){box(1.5,.1,.08,M.flame,0,y+.2,.08);box(1.7,.2,.06,M.dark,0,y+.2,.03);light(2.4,1.5,y+.2,.42);}
  else if(d.kind==='gear'){const cy=y+d.h/2,t=put(G,new T.TorusGeometry(.72,.1,6,20),M.metal,'decor',HOST_LAYER,-10,d.kind,d.kind);t.position.set(0,cy,.08);for(let k=0;k<4;k++)box(1.4,.09,.06,M.dark,0,cy,.07,0,0,k*Math.PI/4+count*.3);
   for(let k=0;k<10;k++){const a=k/10*Math.PI*2+count*.3;box(.18,.2,.1,M.metal,Math.cos(a)*.84,cy+Math.sin(a)*.84,.08,0,0,a);}cyl(.16,.16,.14,10,M.dark,0,cy,.08,Math.PI/2);}
  else if(d.kind==='shard'){const lean=.16+(count%3)*.05;box(.62,d.h,.035,M.glass,0,d.h/2*Math.cos(lean),.07+d.h/2*Math.sin(lean),-lean,0,(count%2?1:-1)*.1);box(.3,d.h*.55,.03,M.glass,.36,d.h*.275,.3,-lean*1.4,.3,.24);box(.8,.07,.34,M.dark,0,.035,.3);}
  else if(d.kind==='brazier'){cyl(.07,.16,.8,6,M.metal,0,.4,.32);cyl(.3,.14,.24,10,M.dark,0,.92,.32);fire(0,1.16,.32,.15);fire(.1,1.1,.3,.09);light(2,2.2,1.3,.5,.03);}}
 // 꼭짓점 밝기(면 방향)를 세계 좌표로 굽는다 — 서쪽 벽 꾸밈은 90° 돌아가 있다
 // ④-2 빛 가장자리의 벽 쪽 구조물(임시판, 방마다 다름): 벽에서 떨어져 따뜻한 빛 가장자리에 서 있어 실제로 보인다. 자기 불빛(빛무리)과 바닥 빛을 가진다
 const feats=new T.Group();feats.name='r1431-features';g.add(feats);let fN=0;
 for(const f of featuresOf(th)){const G=new T.Group();G.name='r1431-feature:'+f.kind;G.position.set(f.x,0,f.z);feats.add(G);fN++;const S=1.4;
  const box=(w,h,dp,mat,x,y,z,ry)=>{const m=put(G,new T.BoxGeometry(w*S,h*S,dp*S),mat,'feature',HOST_LAYER,-10,f.kind,f.kind);m.position.set(x*S,y*S,z*S);if(ry)m.rotation.y=ry;return m;};
  const cyl=(rt,rb,h,seg,mat,y)=>{const m=put(G,new T.CylinderGeometry(rt*S,rb*S,h*S,seg),mat,'feature',HOST_LAYER,-10,f.kind,f.kind);m.position.set(0,y*S,0);return m;};
  const fire=(x,y,s)=>{const m=put(G,new T.OctahedronGeometry(s*S,0),M.flame,'feature',HOST_LAYER,-10,f.kind+'_flame',f.kind);m.position.set(x*S,y*S,0);m.scale.set(1,1.7,1);R.flick.push({m,scale:true,ph:fN*2.9});return m;};
  const glowAt=(y,w,k)=>{for(const ry of [Math.PI/4,-Math.PI/4]){const m=put(G,new T.PlaneGeometry(w,w),basic({map:glow,color:new T.Color().setRGB(fxc.flame[0]*k,fxc.flame[1]*k,fxc.flame[2]*k,T.SRGBColorSpace),transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:1,side:T.DoubleSide}),'feature',HOST_LAYER,-9,f.kind+'_halo',f.kind);m.position.set(0,y*S,0);m.rotation.y=ry;R.flick.push({m,base:1,ph:fN*1.3+ry});}};
  if(f.kind==='brazier'){cyl(.26,.34,.22,8,M.stone,.11);cyl(.08,.14,.86,6,M.metal,.62);cyl(.36,.16,.3,10,M.metal,1.14);cyl(.38,.38,.05,10,M.dark,1.3);fire(0,1.52,.19);fire(.12,1.44,.11);fire(-.1,1.42,.09);glowAt(1.5,3.4,.62);}
  else if(f.kind==='lamp'){cyl(.22,.3,.2,8,M.stone,.1);cyl(.055,.075,1.9,6,M.metal,1.1);box(.5,.06,.06,M.metal,0,2.02,0);box(.34,.42,.34,M.dark,0,1.72,0);box(.26,.3,.26,M.flame,0,1.72,0);box(.4,.06,.4,M.metal,0,1.96,0);box(.4,.05,.4,M.metal,0,1.5,0);glowAt(1.72,3.2,.6);}
  else{cyl(.42,.5,.16,7,M.dark,.08);box(.5,2.1,.06,M.glass,0,1.1,0,.5);box(.36,1.5,.05,M.glass,.24,.8,.1,-.7);box(.26,1.05,.05,M.glass,-.26,.6,-.08,1.9);const core=put(G,new T.OctahedronGeometry(.16*S,0),M.flame,'feature',HOST_LAYER,-10,f.kind+'_core',f.kind);core.position.set(0,1.05*S,0);core.scale.set(1,2.6,1);R.flick.push({m:core,scale:true,ph:fN*2.1});glowAt(1.05,3.6,.55);}
  const k=.5*f.light*(at==='C'?.7:1),pool=put(G,flat(f.pool*2,f.pool*2),basic({map:glow,color:new T.Color().setRGB(fxc.flame[0]*k,fxc.flame[1]*k,fxc.flame[2]*k,T.SRGBColorSpace),transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,toneMapped:false}),'featurelight',FLOOR_LAYER,FLOOR_ORDER+.31,f.kind+'_pool',f.kind);pool.position.y=.176;}
 R.featN=fN;
 g.updateMatrixWorld(true);{const nm=new T.Matrix3(),v=new T.Vector3();[decor,feats].forEach(q=>q.traverse(o=>{if(o.isMesh&&o.material.vertexColors)bakeShade(T,o.geometry,nm.getNormalMatrix(o.matrixWorld),v);}));}
 // ⑤ 봉인문 강조(문 이펙트): 문틀 금테 3 + 빛기둥 2(엇갈린 판) + 문 위 빛무리. 닫혀 있으면 숨긴다
 {const D=new T.Group();D.name='r1431-door-fx';D.position.set(0,0,doorZ()+.14);D.visible=false;g.add(D);const gold=C(LIGHT.door.color),W=SPEC.doorW,Hh=SPEC.doorH,mats=[];
  const dm=(o,k)=>{const m=basic(Object.assign({color:gold.clone(),transparent:true,opacity:0,depthWrite:false,toneMapped:false},o));mats.push({m,k});return m;};
  const rim=dm({},.95);for(const sx of [-1,1])put(D,new T.BoxGeometry(.1,Hh+.1,.12),rim,'doorfx',HOST_LAYER,-8,'door_rim').position.set(sx*(W/2+.06),(Hh+.1)/2,0);put(D,new T.BoxGeometry(W+.24,.1,.12),rim,'doorfx',HOST_LAYER,-8,'door_rim_top').position.set(0,Hh+.08,0);
  const beam=dm({map:col,blending:T.AdditiveBlending,side:T.DoubleSide},.7);const b1=put(D,new T.PlaneGeometry(W*.92,LIGHT.door.column),beam,'doorfx',HOST_LAYER,-7,'door_column');b1.position.set(0,LIGHT.door.y0+LIGHT.door.column/2,.12);
  const b2=put(D,new T.PlaneGeometry(W*.92,LIGHT.door.column),beam,'doorfx',HOST_LAYER,-7,'door_column_x');b2.position.set(0,LIGHT.door.y0+LIGHT.door.column/2,.5);b2.rotation.y=Math.PI/2;
  put(D,new T.PlaneGeometry(4.4,5),dm({map:glow,blending:T.AdditiveBlending},.5),'doorfx',HOST_LAYER,-8.5,'door_halo').position.set(0,2.3,.02);
  R.doorFx=D;R.doorMats=mats;}
 R.group.add(g);R.extra=g;R.extraKey=extraKeyNow();R.decorN=count;R.decorKinds=[...kinds];}catch(e){fail(e);}}
// 불꽃 흔들림·문 강조 세기(매 장면)
function animateExtras(open){const t=now();for(const f of R.flick){const k=.86+.14*Math.sin(t*7.3+f.ph)*Math.sin(t*3.1+f.ph*.7);if(f.scale)f.m.scale.set(k,1.7*(.9+.2*(k-.72)/.28),k);else f.m.material.opacity=.8+.2*(k-.72)/.28;}
 const D=R.doorFx;if(!D)return;const g=doorGlow(!!open,R.doorAngle/1.83,t);R.glow=g;D.visible=g>.004;if(!D.visible)return;for(const q of R.doorMats)q.m.opacity=q.k*g;D.scale.y=.7+.3*Math.min(1,R.doorAngle/1.83);}
// 층 넘김 전환: 먹이 걷히듯 짧게(움직임 줄이기 설정이면 건너뜀)
let fadeTimer=0;
function transition(){try{if(G(()=>settings.reducedMotion,false))return;const st=document.getElementById('stage')||document.body;if(!st)return;let d=document.getElementById('towerFadeR1431');if(d)d.remove();d=document.createElement('div');d.id='towerFadeR1431';d.setAttribute('aria-hidden','true');
  Object.assign(d.style,{position:'absolute',left:'0',top:'0',right:'0',bottom:'0',zIndex:'4',pointerEvents:'none',opacity:'1',background:'radial-gradient(ellipse at 50% 52%,rgba(5,5,7,.55) 0%,rgba(5,5,7,.96) 70%)',transition:'opacity '+TRANSITION.ms+'ms ease-out'});st.appendChild(d);stats.transitions++;
  const off=()=>{try{d.style.opacity='0';}catch(_){}};if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>requestAnimationFrame(off));else off();clearTimeout(fadeTimer);fadeTimer=setTimeout(()=>{try{d.remove();}catch(_){}},TRANSITION.ms+140);}catch(e){fail(e);}}
// 확대(탑 보스방에서만): 엔진 카메라가 정한 값을 매 장면 되돌린 뒤 카메라를 돌리고, 끝나면 × TOWER_ZOOM (값이 쌓이지 않게 — R217 과 같은 방식). 기울이기·돌리기 없음.
const Z={raw:null,set:0,f:TOWER_ZOOM};
function unzoom(){try{if(Z.raw!==null&&typeof zoom==='number'){zoom=Math.abs(zoom-Z.set)<1e-9?Z.raw:zoom/Z.f;}}catch(e){fail(e);}Z.raw=null;}
// 엔진 지형 메시 숨기기: 엔진이 visible 을 매 프레임 되살리므로 layers.mask=0(원래 값 기억)
function hideNative(r){let n=0;r.spatialRoot.traverse(o=>{if(!(o.isMesh||o.isSprite||o.isLine||o.isPoints)||o.userData.r1431)return;if(o.userData.r1431Mask==null)o.userData.r1431Mask=o.layers.mask;if(o.layers.mask!==0){o.layers.mask=0;n++;}});if(n)stats.hidden+=n;r.__r1431Hidden=true;}
// 지역 분위기(비·눈 R450, 어둠·빛 웅덩이·안개 R300, 하늘 연무 R98, 옛 조명 R89)는 주인 지역 것이라 탑 방에서는 끈다(같은 방식, 나가면 되살림).
const ATMOS=/^(r450-|r300-|r98-sky|r89-retro)/;
function hideAtmos(r){for(const o of r.scene.children){if(o.userData.r1431||!ATMOS.test(o.name||''))continue;if(o.userData.r1431Mask==null)o.userData.r1431Mask=o.layers.mask;if(o.layers.mask!==0)o.layers.mask=0;}}
// R1497(사용자 12-18 "쿼터뷰에서 영웅 움직일 때 검은 선"): before() 의 숨김은 render 앞 한 번이라, 그 render 도중 새로 만들어진 엔진 지형 메시
//  (R89 벽 밑 그림자 띠·R90 벽 윗단 테·새 덩어리 벽)가 그 프레임 숨김을 못 받아 원래 지역 벽 자리를 따라 계단 모양 검은 겹선으로 한 프레임 보였다.
//  Three 가 장면을 그리기 직전(scene.onBeforeRender, 컬링 앞)에 한 번 더 숨긴다. 앞 고리는 이어 부른다.
const guardedScenes=new WeakSet();
function guardScene(r){const sc=r&&r.scene;if(!sc||guardedScenes.has(sc))return;guardedScenes.add(sc);const pb=sc.onBeforeRender;
 sc.onBeforeRender=function(...a){try{if(here()&&R.r===r&&!loadingNext()){hideNative(r);hideAtmos(r);stats.lateHide=(stats.lateHide||0)+1;}}catch(e){fail(e);}return typeof pb==='function'?pb.apply(this,a):undefined;};}
function restoreNative(r){if(!r||!r.spatialRoot)return;const back=o=>{if(o.userData&&o.userData.r1431Mask!=null){o.layers.mask=o.userData.r1431Mask;delete o.userData.r1431Mask;}};r.spatialRoot.traverse(back);for(const o of r.scene.children)back(o);r.__r1431Hidden=false;}
// 주인 지역 꾸밈 소품(R80 조형물·지역 잔해·R92 등불·R103 보물상자)은 탑 방에 두지 않는다 — 방은 3D 메시가 전부다.
function stripProps(){try{if(stage&&Array.isArray(stage.props)&&stage.props.length){stats.propsStripped=(stats.propsStripped||0)+stage.props.length;stage.props.length=0;}}catch(e){fail(e);}}

// ───────── 이펙트·투사체 판 ─────────
const FX={rows:new Map(),list:[],collecting:false,firstBody:Infinity,frame:0,tracks:new Map(),on:true,st:{created:0,removed:0,live:0,air:0,ground:0,projectile:0,trail:0,faded:0}};
const sigOf=c=>String(c.style&&c.style.filter||'none')+'|'+String(c.style&&c.style.globalCompositeOperation||'source-over');
function viewPoint(r){const cam=r.camera;if(CAM.distance==null||!fin(CAM.distance))return cam.position;const P=r.projection,T=r.T,t=new T.Vector3(P.camX,0,P.camY),d=cam.position.clone().sub(t).normalize();return t.addScaledVector(d,CAM.distance);}
function fadeAt(r,x,h,y){const v=viewPoint(r);return nearFade(camDistance({x:v.x,y:v.y,z:v.z},{x,y:h,z:y}),CAM.near,CAM.span);}
function projCam(r){const cam=r.camera,P=r.projection,T=r.T,v=new T.Vector3();return (x,y)=>{v.set(x,0,y).project(cam);return {x:(v.x+1)*P.width/2,y:(1-v.y)*P.height/2};};}
function makeRow(r,c,cls,key){const T=r.T,sc=r.commands,mat=sc.material(c);mat.depthTest=true;mat.depthWrite=false;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(12),3));geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(8),2));geo.setIndex([0,1,2,0,2,3]);
 const mesh=new T.Mesh(geo,mat);mesh.name='r1431-fx:'+cls;mark(mesh,'fx');mesh.userData.r1431Class=cls;mesh.layers.set(HOST_LAYER);r.scene.add(mesh);
 const row={key,cls,mesh,image:c.image,sig:sigOf(c),base:fin(mat.userData.originalOpacity)?mat.userData.originalOpacity:1,seen:0,r,roll:0,fade:1};FX.rows.set(key,row);FX.st.created++;FX.st[cls]++;return row;}
function dropRow(row){try{row.mesh.removeFromParent();row.mesh.geometry.dispose();row.mesh.material.dispose();if(row.image&&row.r&&row.r.commands&&!row.r.commands.disposed)row.r.commands.release(row.image);}catch(e){fail(e);}FX.rows.delete(row.key);FX.st.removed++;}
function setQuad(row,verts3,uv){const g=row.mesh.geometry,p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<4;i++){p.setXYZ(i,verts3[i][0],verts3[i][1],verts3[i][2]);u.setXY(i,uv[i][0],uv[i][1]);}p.needsUpdate=true;u.needsUpdate=true;}
function placeBillboard(row,r,pl,opt){const T=r.T,cam=r.camera,m=row.mesh;m.position.set(pl.x,pl.height,pl.y);m.quaternion.copy(cam.quaternion);
 if(opt&&opt.roll){row.q=row.q||new T.Quaternion();row.axis=row.axis||new T.Vector3(0,0,1);m.quaternion.multiply(row.q.setFromAxisAngle(row.axis,-opt.roll));}
 // 몸에 묻히지 않게 카메라 쪽(배경 순서 그림은 반대쪽)으로 조금 민다 — 정사영에서는 화면 크기·자리가 그대로다
 if(opt&&opt.bias){row.dir=row.dir||new T.Vector3();row.dir.set(0,0,1).applyQuaternion(cam.quaternion);m.position.addScaledVector(row.dir,opt.bias);}
 setQuad(row,pl.verts.map(v=>[v[0],v[1],0]),pl.uv);}
function syncOne(r,c,cls,key,alphaMul,t){const P=r.projection;let row=FX.rows.get(key);
 if(row&&(row.image!==c.image||row.sig!==sigOf(c)||row.cls!==cls||row.r!==r)){dropRow(row);row=null;}
 if(!row)row=makeRow(r,c,cls,key);row.seen=FX.frame;const m=row.mesh;let fade=1;
 if(cls==='ground'){const q=groundQuad(c,P);m.position.set(0,0,0);m.quaternion.identity();setQuad(row,q.map(v=>[v[0],GROUND_Y,v[1]]),uvOf(c));const cx=(q[0][0]+q[2][0])/2,cy=(q[0][1]+q[2][1])/2;fade=fadeAt(r,cx,GROUND_Y,cy);row.world={x:cx,h:GROUND_Y,y:cy};}
 else{const pl=planeOf(c,P);let roll=0;
  if(cls==='air'){const px=G(()=>player.x,NaN),py=G(()=>player.y,NaN);if(fin(px)&&Math.hypot(pl.anchor.x-px,pl.anchor.y-py)<.35){const v=viewPoint(r),o=heroFxOffset(heroFacing(),camDistance({x:v.x,y:v.y,z:v.z},{x:px,y:1,z:py}),CAM.near,CAM.span);pl.x+=o.dx;pl.y+=o.dy;}}
  else{const tr=track(c.owner,t);if(tr&&(tr.vx||tr.vy))roll=projectileRoll(tr.vx,tr.vy,(x,y)=>P.worldToScreen(x,y,0),projCam(r),pl.anchor.x,pl.anchor.y);}
  row.roll=roll;placeBillboard(row,r,pl,{roll,bias:cls==='air'?(fin(c.order)&&c.order<FX.firstBody?-AIR_BIAS:AIR_BIAS):.2});fade=fadeAt(r,pl.x,pl.height,pl.y);row.world={x:pl.x,h:pl.height,y:pl.y};row.plane=pl;}
 row.fade=fade;if(fade<1)FX.st.faded++;const a=Math.max(0,Math.min(1,+(c.style&&c.style.globalAlpha)));m.material.opacity=row.base*(fin(a)?a:1)*fade*alphaMul;m.visible=m.material.opacity>.004;m.renderOrder=fin(c.order)?c.order:0;
 if(c.mutable&&m.material.map)m.material.map.needsUpdate=true;return row;}
const heroFacing=()=>{const p=G(()=>player,null);if(!p)return NaN;if(fin(p.attackAngle))return p.attackAngle;if(fin(p.skillAngle))return p.skillAngle;const dx=+p.moveVX150||0,dy=+p.moveVY150||0;return dx||dy?Math.atan2(dy,dx):NaN;};
// 투사체 자취: 주인 id 별로 지난 자리·속도를 기억한다(꼬리·진행 방향)
function track(o,t){if(!o||!fin(o.x)||!fin(o.y))return null;const id=String(o.id);let tr=FX.tracks.get(id);if(!tr){tr={x:o.x,y:o.y,vx:0,vy:0,hist:[],seen:FX.frame,at:t};FX.tracks.set(id,tr);return tr;}
 if(tr.seen!==FX.frame){const dx=o.x-tr.x,dy=o.y-tr.y;if(Math.hypot(dx,dy)>1e-5){tr.vx=dx;tr.vy=dy;if(!tr.hist.length||Math.hypot(tr.hist[0].x-tr.x,tr.hist[0].y-tr.y)>.18){tr.hist.unshift({x:tr.x,y:tr.y});if(tr.hist.length>TRAIL_N)tr.hist.length=TRAIL_N;}}tr.x=o.x;tr.y=o.y;tr.seen=FX.frame;tr.at=t;}return tr;}
function frameBegin(r,commands){FX.list.length=0;FX.collecting=FX.on;FX.frame++;let fb=Infinity;for(const c of commands||[])if(c&&c.spatialRole==='body'&&fin(c.order)&&c.order<fb)fb=c.order;FX.firstBody=fb;}
function take(c){if(sfxTake(c))return 'sheet';const cls=classify(c);if(!cls)return null;FX.list.push(c);return cls;}
function frameEnd(r){FX.collecting=false;try{sfxTick(r);}catch(e){fail(e);}const t=now(),low=!!G(()=>settings.lowFx,false);const mainOf=new Map();
 for(const c of FX.list){try{const cls=classify(c),key=String(c.key);syncOne(r,c,cls,key,1,t);
   if(cls==='projectile'&&!low){const id=String(c.owner.id),a=Math.abs((c.points[1][0]-c.points[0][0])*(c.points[3][1]-c.points[0][1]));const cur=mainOf.get(id);if(!cur||a>cur.a)mainOf.set(id,{a,c});}}catch(e){fail(e);}}
 // 꼬리: 투사체마다 가장 큰 그림 한 장을 지나온 자리에 옅게(같은 시트, 최대 24발)
 let shots=0;for(const [id,{c}] of mainOf){if(++shots>24)break;const tr=FX.tracks.get(id);if(!tr)continue;const P=r.projection;
  for(let i=0;i<tr.hist.length&&i<TRAIL_N;i++){try{const h=tr.hist[i],s0=P.worldToScreen(c.owner.x,c.owner.y,0),s1=P.worldToScreen(h.x,h.y,0),dx=s1.x-s0.x,dy=s1.y-s0.y;
    const ghost={...c,key:c.key+':r1431trail'+i,owner:{...c.owner,x:h.x,y:h.y},points:c.points.map(q=>[q[0]+dx,q[1]+dy]),order:(fin(c.order)?c.order:0)-.001*(i+1)};
    const row=syncOne(r,ghost,'projectile',String(ghost.key),TRAIL_ALPHA[i],t);row.trail=true;}catch(e){fail(e);}}}
 let live=0,trail=0;for(const row of [...FX.rows.values()]){if(row.seen!==FX.frame&&!row.qa)dropRow(row);else{live++;if(row.trail)trail++;}}FX.st.live=live;FX.st.trail=trail;
 if(FX.tracks.size>64)for(const [id,tr] of FX.tracks)if(FX.frame-tr.seen>120)FX.tracks.delete(id);}
function clearFx(){for(const row of [...FX.rows.values()])dropRow(row);FX.tracks.clear();FX.list.length=0;FX.collecting=false;FX.st.live=0;FX.st.trail=0;}
// ───────── 전투 이펙트 시트(아스트라 SW-ASTRA4 ④ E01~E18, 탑 보스방 전용) ─────────
//  칸 256×256, 위→아래·왼→오른 순. E08·E09 6열×4행 24프레임, 나머지 4열×4행 16프레임. 진행 판은 그림 오른쪽이 진행 방향.
//  쓰임(적용 안내): 진행 판 E01·E04·E13~E18 / 바닥 판 E02·E03·E11·E12 / 빌보드 E05~E10. E04·E06 은 반복 재생.
//  역할(role)이 알파 규칙(R1369)을 정한다: hazard 0.7(그 안에 선 캐릭터 자리만 0.3) · hit 첫 0.1초 0.6 → 0.25 · bg 0.35 이하·캐릭터 뒤 · air 기본값, 캐릭터를 40% 넘게 가리면 0.3.
//  시트를 못 읽으면 그 이펙트만 건너뛰고(엔진 그림을 가리지 않음) 엔진·임시판 그대로. 2D 지역은 건드리지 않는다(here() 안에서만 돈다).
const SFX_URL=id=>'assets/r1431/SW-ASTRA4_'+id+'.webp';
const SFX_DEF=fz({
 E01:fz({name:'boss-swing-arc',use:'shot',role:'air',n:16,cols:4,dur:.42,size:3.2,base:.85,why:'보스 근접 공격 시작(휘두름 호)'}),
 E02:fz({name:'boss-slam-impact',use:'ground',role:'hazard',n:16,cols:4,dur:.6,size:3.4,why:'보스 패턴 착탄 자리(바닥)'}),
 E03:fz({name:'boss-warning-ring',use:'ground',role:'hazard',n:16,cols:4,dur:0,size:3.4,ring:true,why:'보스 패턴 예고 중 보스 발밑 고리(보스 예고 — 바닥 예고 예외)'}),
 E04:fz({name:'black-thread-spike',use:'shot',role:'air',n:16,cols:4,loop:true,fps:20,size:1.9,base:.95,why:'줄(line) 모양 패턴의 비행체'}),
 E05:fz({name:'projectile-burst',use:'air',role:'hit',n:16,cols:4,dur:.42,start:5,size:4,add:true,rim:true,why:'보스 비행체가 닿은 순간 파열(적중) — 먹색이라 어두운 바닥에서 흐림: 앞의 작은 점 5칸을 건너뛰어 첫 0.1초(알파 0.6)에 퍼지는 파열이 보이게, 4 m, 밝은 테두리 판 + 가산 판'}),
 E06:fz({name:'brand-mark',use:'air',role:'air',n:16,cols:4,loop:true,fps:12,size:1.2,base:.9,why:'엔진 저주 낙인(enemy-curse-brand) 자리 — 맥동 반복'}),
 E07:fz({name:'boss-split-clone',use:'air',role:'bg',n:16,cols:4,dur:1,size:3.4,base:.35,why:'보스 위상 전환(분신) — 보스 뒤'}),
 E08:fz({name:'boss-fade-ash',use:'air',role:'air',n:24,cols:6,dur:1.5,size:3.4,base:.9,why:'보스 처치 — 재로 흩어짐'}),
 E09:fz({name:'seal-door-mist',use:'air',role:'air',n:24,cols:6,dur:1.8,size:3.2,base:.85,why:'봉인문 열림 안개'}),
 E10:fz({name:'floor-clear-pillar',use:'air',role:'air',n:16,cols:4,dur:1.3,size:4.2,base:.9,why:'층 클리어 빛기둥(결투단 가운데)'}),
 E11:fz({name:'enrage-pulse',use:'ground',role:'bg',n:16,cols:4,dur:.9,size:5,base:.35,why:'보스 위상 전환·격노 맥동(바닥, 캐릭터 뒤)'}),
 E12:fz({name:'resonance-purify',use:'ground',role:'bg',n:16,cols:4,dur:1.1,size:3,base:.35,why:'층 클리어 때 영웅 발밑 정화'}),
 E13:fz({name:'root-ember-thorn',use:'shot',role:'air',n:16,cols:4,loop:true,fps:20,size:1.9,base:.95,why:'R1 정원·지옥문 보스 비행체'}),
 E14:fz({name:'syringe-needle-volley',use:'shot',role:'air',n:16,cols:4,loop:true,fps:20,size:1.9,base:.95,why:'R2 격리병동 보스 비행체'}),
 E15:fz({name:'chandelier-shard',use:'shot',role:'air',n:16,cols:4,loop:true,fps:20,size:1.9,base:.95,why:'R3 7대죄 호텔 보스 비행체'}),
 E16:fz({name:'cog-disc',use:'shot',role:'air',n:16,cols:4,loop:true,fps:20,size:1.7,base:.95,why:'R4 기계 회랑 보스 비행체'}),
 E17:fz({name:'mirror-glass-shard',use:'shot',role:'air',n:16,cols:4,loop:true,fps:20,size:1.9,base:.95,why:'R5 사몽 보스 비행체'}),
 E18:fz({name:'nerve-whip-tip',use:'shot',role:'air',n:16,cols:4,loop:true,fps:20,size:1.9,base:.95,why:'R6 교단 보스 비행체'})});
const SFX_SHOT=fz({R1:'E13',R2:'E14',R3:'E15',R4:'E16',R5:'E17',R6:'E18'});
// 예고 고리(E03)는 끝으로 갈수록 연기가 안쪽까지 차올라, 색이 빠진 층에서는 보스 발밑이 새까만 구멍처럼 읽혔다(R1821 심사). 테두리는 그대로 두고 안쪽만 캐릭터 자리 세기로.
//  d = 판 중심에서 잰 거리 ÷ 칸 반지름(시트의 붉은 테두리는 .78~.86)
const SFX_RING=fz({k:.3,from:.45,to:.78,ember:.5});
function sfxRingK(d){if(!fin(d))return 1;const t=Math.max(0,Math.min(1,(d-SFX_RING.from)/(SFX_RING.to-SFX_RING.from)));return SFX_RING.k+(1-SFX_RING.k)*t*t*(3-2*t);}
// 위험 그림의 끝 셈: 안에 선 캐릭터 자리는 0.3. 고리는 안쪽 옅기와 캐릭터 자리 가운데 더 옅은 쪽 하나만(두 번 곱하면 자리가 도려낸 듯 비어 보임), 불씨는 조금 더 붉게
/** 처치 이펙트 고르기: E08 은 두건 쓴 사람이 재로 흩어지는 그림이라, 제 몸이 쓰러져 흩어지는 새 3D 보스(R1590)에는 쓰지 않는다(뒤에 딴사람이 겹쳐 서 보였음) */
function sfxFall(b){try{if(window.__STORYWORLD_BOSS3D_R1590__?.takes?.(b))return null;}catch(_){}return 'E08';}
function sfxHazardGLSL(ring){const F=v=>v.toFixed(4);return ring?`{float Rk=mix(${F(SFX_RING.k)},1.0,smoothstep(${F(SFX_RING.from)},${F(SFX_RING.to)},distance(vR1431W.xz,uRing.xy)/max(uRing.z,.01)));for(int i=0;i<3;i++){vec4 Hh=uHoles[i];if(Hh.w>0.5)Rk=min(Rk,mix(uHoleK,1.0,smoothstep(Hh.z*.55,Hh.z,distance(vR1431W.xz,Hh.xy))));}gl_FragColor.a*=Rk;float Em=clamp((gl_FragColor.r-max(gl_FragColor.g,gl_FragColor.b))*3.0,0.0,1.0);gl_FragColor.rgb+=vec3(.62,.12,.05)*Em*${F(SFX_RING.ember)};}`
 :'for(int i=0;i<3;i++){vec4 Hh=uHoles[i];if(Hh.w>0.5&&distance(vR1431W.xz,Hh.xy)<Hh.z)gl_FragColor.a*=uHoleK;}';}
const SFX_TRAIL=fz([.28,.16]),SFX_HOLE=fz({k:.3/.7,hero:.55}),SFX_BODY=fz({cap:.3,over:.4});
// 프레임 번호: 한 번 재생(dur)·반복(fps)·진행 비율(p, 0~1) 중 하나
function sfxFrame(def,age,p){const n=def.n,s0=def.start|0;if(fin(p))return Math.max(0,Math.min(n-1,Math.floor(p*n)));if(def.loop)return ((Math.floor(Math.max(0,age)*def.fps)%n)+n)%n;if(!(def.dur>0))return s0;return Math.max(s0,Math.min(n-1,s0+Math.floor(age/def.dur*(n-s0))));}
// 프레임 칸의 uv([좌상,우상,우하,좌하], 텍스처 flipY)
function sfxUV(def,f){const cols=def.cols,rows=Math.ceil(def.n/cols),c=f%cols,r=Math.floor(f/cols),u0=c/cols,u1=(c+1)/cols,v0=1-r/rows,v1=1-(r+1)/rows;return [[u0,v0],[u1,v0],[u1,v1],[u0,v1]];}
// 알파(R1369): overlap = 캐릭터 가림 비율(캐릭터 화면 상자 중 이 판이 덮는 몫)
function sfxAlpha(role,age,overlap,base){let a;if(role==='hazard')a=.7;else if(role==='hit')a=age<.1?.6:.25;else if(role==='bg')a=Math.min(.35,fin(base)?base:.35);else a=Math.min(1,fin(base)?base:.9);
 if((role==='air'||role==='hit'&&age>=.1)&&overlap>SFX_BODY.over)a=Math.min(a,SFX_BODY.cap);return a;}
// 비행 패턴의 시트: 줄 모양은 E04(검은 실 가시), 나머지는 그 방 계열 그림
const sfxShotOf=(fam,shape)=>shape==='line'?'E04':(SFX_SHOT[fam]||'E04');
const SFX={hzSt:new Map(),tex:new Map(),r:null,sprites:new Map(),flight:new Map(),brand:new Map(),hz:new Map(),boss:null,phase:null,door:false,theme:null,frame:0,
 st:{spawned:{},hidden:0,live:0,loaded:[],failed:[],shots:0,impacts:0,trail:0,capped:0}};
function sfxTex(id){const e=SFX.tex.get(id);return e&&e.tex?e.tex:null;}
function sfxLoad(r,ids){const T=r.T;for(const id of ids){if(SFX.tex.has(id)||!SFX_DEF[id])continue;const e={tex:null,failed:false};SFX.tex.set(id,e);
  try{new T.TextureLoader().load(SFX_URL(id),t=>{if(SFX.r!==r||SFX.tex.get(id)!==e){t.dispose();return;}t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;e.tex=t;if(SFX_DEF[id].rim)try{e.rim=sfxRimTex(T,t.image);}catch(err){fail(err);}SFX.st.loaded.push(id);},undefined,()=>{e.failed=true;SFX.st.failed.push(id);});}catch(err){e.failed=true;fail(err);}}}
// 밝은 테두리 판(E05): 시트 알파를 넓히고 번지게 해 옅은 상아색으로 칠한 판을 가산으로 먹색 파열 밑에 깐다(화면 밖 캔버스, 한 번만 만듦)
function sfxRimTex(T,img){const W=img.width,H=img.height,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');if(!g)return null;
 /* 칸 256 px 이 화면에서 약 140 px 로 줄어드니 테두리는 칸 기준 8 px 남짓(화면 4 px 안팎)으로 넓히고 흐리게 번지게 — 칸 가장자리는 비어 있어 옆 칸으로 넘지 않는다 */
 /* blur 필터 없이 번지게(R181: 기록기가 못 받는 filter 금지) — 반경 5·8·11 px 고리를 겹쳐 가장자리를 옅게 */for(const [rr,al] of [[5,.4],[8,1],[11,.4]]){g.globalAlpha=al;for(let k=0;k<16;k++){const a=k/16*Math.PI*2;g.drawImage(img,Math.round(Math.cos(a)*rr),Math.round(Math.sin(a)*rr));}}g.globalAlpha=1;
 g.globalCompositeOperation='source-in';g.fillStyle='#f6ead2';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';g.globalAlpha=.6;g.drawImage(img,0,0);g.globalAlpha=1;
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;}
function sfxEnsure(r){if(SFX.r!==r){sfxClear(true);SFX.r=r;}const fam=famOf(R.theme||'R1'),shot=SFX_SHOT[fam];
 if(SFX.theme!==shot){for(const id of Object.values(SFX_SHOT))if(id!==shot&&SFX.tex.has(id)){const e=SFX.tex.get(id);for(const sp of [...SFX.sprites.values()])if(sp.id===id)sfxDrop(sp);if(e.tex)e.tex.dispose();if(e.rim)e.rim.dispose();SFX.tex.delete(id);}SFX.theme=shot;}
 sfxLoad(r,['E01','E02','E03','E04','E05','E06','E07','E08','E09','E10','E11','E12',shot]);}
function sfxMat(T,def,tex,add){const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,toneMapped:false,opacity:0});if(add)m.blending=T.AdditiveBlending;
 if(def.role==='hazard'){const H=[new T.Vector4(),new T.Vector4(),new T.Vector4()];m.userData.holes=H;m.userData.holeK={value:SFX_HOLE.k};const ring=!!def.ring;if(ring)m.userData.ring=new T.Vector3(0,0,1);
  m.onBeforeCompile=sh=>{sh.uniforms.uHoles={value:H};sh.uniforms.uHoleK=m.userData.holeK;if(ring)sh.uniforms.uRing={value:m.userData.ring};
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR1431W;').replace('#include <project_vertex>','#include <project_vertex>\nvR1431W=(modelMatrix*vec4(transformed,1.0)).xyz;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR1431W;uniform vec4 uHoles[3];uniform float uHoleK;'+(ring?'uniform vec3 uRing;':'')).replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+sfxHazardGLSL(ring));};
  m.customProgramCacheKey=()=>ring?'r1431-sfx-ring':'r1431-sfx-holes';}
 m.userData.r1431=true;return m;}
function sfxMesh(r,def,tex,add){const T=r.T,geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(12),3));geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(8),2));geo.setIndex([0,1,2,0,2,3]);
 const m=new T.Mesh(geo,sfxMat(T,def,tex,add));mark(m,'fx');m.layers.set(HOST_LAYER);m.name='r1431-sfx';r.scene.add(m);return m;}
// 판 하나 만들기(시트가 아직 없으면 null — 부른 쪽은 엔진 그림을 그대로 둔다)
function sfxSpawn(r,key,id,o){const def=SFX_DEF[id],tex=sfxTex(id);if(!def||!tex)return null;let sp=SFX.sprites.get(key);if(sp&&sp.id!==id){sfxDrop(sp);sp=null;}
 if(!sp){sp={key,id,def,t0:now(),mesh:sfxMesh(r,def,tex,false),glow:def.add?sfxMesh(r,def,tex,true):null,rim:def.rim&&SFX.tex.get(id).rim?sfxMesh(r,def,SFX.tex.get(id).rim,true):null,persist:false,seen:SFX.frame};sp.mesh.name='r1431-sfx:'+id;if(sp.glow)sp.glow.name='r1431-sfx:'+id+':glow';SFX.sprites.set(key,sp);SFX.st.spawned[id]=(SFX.st.spawned[id]||0)+1;}
 Object.assign(sp,o||{});sp.seen=SFX.frame;return sp;}
function sfxDrop(sp){for(const m of [sp.mesh,sp.glow,sp.rim])if(m)try{m.removeFromParent();m.geometry.dispose();m.material.dispose();}catch(e){fail(e);}SFX.sprites.delete(sp.key);}
function sfxClear(all){for(const sp of [...SFX.sprites.values()])sfxDrop(sp);SFX.flight.clear();SFX.brand.clear();SFX.hz.clear();SFX.hzSt.clear();SFX.boss=null;SFX.phase=null;SFX.door=false;
 if(all){for(const e of SFX.tex.values()){if(e.tex)try{e.tex.dispose();}catch(_){}if(e.rim)try{e.rim.dispose();}catch(_){}}SFX.tex.clear();SFX.theme=null;SFX.r=null;}}
// 엔진 그림 가로채기(CommandScene 의 '보이는가' 안): 시트가 준비된 것만 숨기고 기억한다
function sfxTake(c){if(!c||c.kind!=='image'||!c.owner||!Array.isArray(c.points)||c.points.length!==4||!SFX.r)return false;const o=c.owner;
 if(o.kind==='hazard'&&o.groundAligned!==true&&/^hazard:/.test(String(o.id))){const hid=String(o.id).slice(7),h=SFX.hz.get(hid);if(!h)return false;const st=h.row150&&h.row150.stage;
  if(st==='flight'){const id=sfxShotOf(famOf(R.theme||'R1'),h.storyPattern5&&h.storyPattern5.shape);if(!sfxTex(id))return false;const a=Math.abs((c.points[1][0]-c.points[0][0])*(c.points[3][1]-c.points[0][1]))+Math.abs((c.points[1][1]-c.points[0][1])*(c.points[3][0]-c.points[0][0]));const cur=SFX.flight.get(hid);if(!cur||a>cur.a)SFX.flight.set(hid,{c,a,id,h});SFX.st.hidden++;return true;}
  if(st==='impact'&&sfxTex('E05')){SFX.st.hidden++;return true;}return false;}
 if(o.kind==='effect'&&/enemy-curse-brand\.webp/.test(String(c.sourcePath||''))&&sfxTex('E06')){SFX.brand.set(String(c.key),c);SFX.st.hidden++;return true;}
 return false;}
// 화면 상자(CSS px 아님, 엔진 투영 px)
function sfxRect(r,pts){const P=r.projection,T=r.T,v=new T.Vector3();let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const p of pts){v.set(p[0],p[1],p[2]).project(r.camera);const x=(v.x+1)*P.width/2,y=(1-v.y)*P.height/2;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}return {x0,y0,x1,y1};}
function sfxChars(r){const out=[],cam=r.camera,T=r.T,right=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion);
 const box=(x,y,h,w)=>{const pts=[];for(const s of [-1,1])for(const yy of [0,h])pts.push([x+right.x*w/2*s,yy,y+right.z*w/2*s]);return sfxRect(r,pts);};
 const px=G(()=>player.x,NaN),py=G(()=>player.y,NaN);if(fin(px)&&fin(py))out.push({who:'hero',x:px,y:py,r:SFX_HOLE.hero,rect:box(px,py,1.8,.8)});
 const b=S&&S.boss;if(b&&b.hp>0&&fin(b.x)&&fin(b.y)){const h=S.big?3.4:2.4,rr=Math.max(.6,+b.radius||.8);out.push({who:'boss',x:b.x,y:b.y,r:rr,rect:box(b.x,b.y,h,Math.max(1,rr*1.6))});}return out;}
function sfxOverlap(a,chars){let m=0;for(const c of chars){const b=c.rect,w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),h=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);if(w>0&&h>0){const ar=(b.x1-b.x0)*(b.y1-b.y0);if(ar>0)m=Math.max(m,w*h/ar);}}return m;}
// 판 놓기: 빌보드(air·shot)는 카메라를 보고, shot 은 카메라에 비친 진행 방향으로 돌린다. 바닥(ground)은 눕힌다.
function sfxPlace(r,sp,chars,t){const def=sp.def,T=r.T,cam=r.camera,age=t-sp.t0,f=sfxFrame(def,age,sp.p),uv=sfxUV(def,f),s=sp.size||def.size,hs=s/2;let world;
 for(const m of [sp.mesh,sp.glow,sp.rim]){if(!m)continue;const g=m.geometry,pa=g.attributes.position,ua=g.attributes.uv;
  if(def.use==='ground'){m.position.set(sp.x,GROUND_Y+.012+(def.role==='hazard'?.004:0),sp.y);m.quaternion.identity();const ca=Math.cos(sp.rot||0),sa=Math.sin(sp.rot||0),q=[[-hs,-hs],[hs,-hs],[hs,hs],[-hs,hs]];for(let i=0;i<4;i++){const a=q[i][0],b=q[i][1];pa.setXYZ(i,a*ca-b*sa,0,a*sa+b*ca);}}
  else{m.position.set(sp.x,sp.h||1,sp.y);m.quaternion.copy(cam.quaternion);if(sp.roll){sp.q=sp.q||new T.Quaternion();sp.ax=sp.ax||new T.Vector3(0,0,1);m.quaternion.multiply(sp.q.setFromAxisAngle(sp.ax,-sp.roll));}
   const d=new T.Vector3(0,0,1).applyQuaternion(cam.quaternion);m.position.addScaledVector(d,def.role==='bg'?-AIR_BIAS:AIR_BIAS*.8);const q=[[-hs,hs],[hs,hs],[hs,-hs],[-hs,-hs]];for(let i=0;i<4;i++)pa.setXYZ(i,q[i][0],q[i][1],0);}
  for(let i=0;i<4;i++)ua.setXY(i,uv[i][0],uv[i][1]);pa.needsUpdate=ua.needsUpdate=true;m.updateMatrixWorld(true);}
 const m=sp.mesh,pa=m.geometry.attributes.position,v=new T.Vector3(),pts=[];for(let i=0;i<4;i++){v.set(pa.getX(i),pa.getY(i),pa.getZ(i)).applyMatrix4(m.matrixWorld);pts.push([v.x,v.y,v.z]);}
 const rect=sfxRect(r,pts),ov=def.use==='ground'?0:sfxOverlap(rect,chars),fade=fadeAt(r,sp.x,def.use==='ground'?GROUND_Y:(sp.h||1),sp.y),a=sfxAlpha(def.role,age,ov,def.base)*(fin(sp.mul)?sp.mul:1)*fade*(sp.fadeOut?Math.max(0,1-age/sp.fadeOut):1);
 if(ov>SFX_BODY.over&&def.role!=='hazard')SFX.st.capped++;
 m.material.opacity=a;m.visible=a>.004;m.renderOrder=def.role==='bg'?-2:def.use==='ground'?-1:950;if(sp.glow){sp.glow.material.opacity=a*.8;sp.glow.visible=m.visible;sp.glow.renderOrder=951;}if(sp.rim){sp.rim.material.opacity=a;sp.rim.visible=m.visible;sp.rim.renderOrder=949;}
 if(m.material.userData.holes){const H=m.material.userData.holes;for(let i=0;i<3;i++){const c=chars[i];if(c)H[i].set(c.x,c.y,c.r,1);else H[i].set(0,0,0,0);}if(m.material.userData.ring)m.material.userData.ring.set(sp.x,sp.y,hs);}
 sp.last={frame:f,alpha:a,overlap:ov,rect,fade,age};world=pts;return world;}
const sfxBoss=()=>S&&S.boss||null;
function sfxEvents(r,t){const b=sfxBoss(),P=r.projection,fam=famOf(R.theme||'R1');
 // ① 보스 패턴(story-pattern): 예고 = 보스 발밑 E03(예고 비율로 프레임), 비행 = 진행 판(E13~E18·E04)+꼬리, 착탄 = E05 파열 + E02 바닥
 const live=new Set();for(const h of G(()=>hazards,[])||[]){if(!h||h.type!=='story-pattern'||!/^r1431:/.test(String(h.owner||'')))continue;const id=String(h.id);live.add(id);const st=h.row150&&h.row150.stage,prev=SFX.hz.get(id);
  const was=prev?SFX.hzSt.get(id):null;SFX.hz.set(id,h);SFX.hzSt.set(id,st);
  if(st==='warning'&&b&&b.hp>0){const p=fin(h.age)&&fin(h.warning)&&h.warning>0?Math.min(1,h.age/h.warning):0;sfxSpawn(r,'w:'+id,'E03',{x:b.x,y:b.y,p,persist:true,size:Math.max(SFX_DEF.E03.size,(+b.radius||.8)*3.2),rot:0});}
  if(was!==st&&(st==='impact'||st==='active'||st==='recovery')&&was&&was!=='impact'){const sz=Math.max(2.4,Math.min(SFX_DEF.E02.size,(+h.radius||2)*.8));sfxSpawn(r,'i:'+id,'E02',{x:h.x,y:h.y,size:sz,rot:(+id%8)*Math.PI/4});SFX.st.impacts++;
   const fl=SFX.sprites.get('f:'+id),at=fl?{x:fl.x,y:fl.y,h:Math.max(.7,fl.h||.9)}:{x:h.x,y:h.y,h:.9};sfxSpawn(r,'x:'+id,'E05',{x:at.x,y:at.y,h:at.h});}}
 for(const id of [...SFX.hz.keys()])if(!live.has(id)){SFX.hz.delete(id);SFX.hzSt.delete(id);}
 // 비행체: 엔진이 그린 자리(planeOf)에 진행 판. 방향 = 지난 자리에서 지금 자리(카메라에 비친 각)
 let shots=0;const low=!!G(()=>settings.lowFx,false);
 for(const [hid,{c,id}] of SFX.flight){const pl=planeOf(c,P),tk=track({id:'r1431sfx:'+hid,x:pl.x,y:pl.y},t);let roll=0;if(tk&&(tk.vx||tk.vy)){const a=velAngle(tk.vx,tk.vy,projCam(r),pl.x,pl.y);if(a!==null)roll=a;}
  const size=Math.max(1.3,Math.min(2.6,Math.max(pl.w,pl.h)*1.25,SFX_DEF[id].size*1.2));sfxSpawn(r,'f:'+hid,id,{x:pl.x,y:pl.y,h:Math.max(.5,pl.height),roll,size,persist:true});shots++;
  if(!low&&tk)for(let i=0;i<tk.hist.length&&i<SFX_TRAIL.length;i++){const q=tk.hist[i];const g=sfxSpawn(r,'f:'+hid+':t'+i,id,{x:q.x,y:q.y,h:Math.max(.5,pl.height),roll,size:size*.92,persist:true,mul:SFX_TRAIL[i]});if(g)SFX.st.trail++;}}
 SFX.st.shots+=shots;
 // 낙인: 엔진 저주 낙인 자리에 E06 반복
 for(const [k,c] of SFX.brand){const pl=planeOf(c,P);sfxSpawn(r,'b:'+k,'E06',{x:pl.x,y:pl.y,h:Math.max(.4,pl.height),size:Math.max(.8,Math.min(1.8,Math.max(pl.w,pl.h))),persist:true});}
 // ② 보스: 공격 시작 = E01(보스→영웅 쪽 휘두름) · 위상 바뀜 = E11 바닥 맥동 + E07 분신(보스 뒤) · 쓰러짐 = E08 재
 if(b){const prev=SFX.boss&&SFX.boss.e===b?SFX.boss:null,px=G(()=>player.x,NaN),py=G(()=>player.y,NaN);
  if(prev&&b.hp>0&&b.state==='attack'&&prev.state!=='attack'&&fin(px)){const dx=px-b.x,dy=py-b.y,dd=Math.hypot(dx,dy);if(dd<6&&dd>1e-3){const ux=dx/dd,uy=dy/dd,a=velAngle(ux,uy,projCam(r),b.x,b.y);sfxSpawn(r,'s:'+t.toFixed(3),'E01',{x:b.x+ux*Math.min(1.4,dd*.5),y:b.y+uy*Math.min(1.4,dd*.5),h:1.1,roll:a===null?0:a,size:SFX_DEF.E01.size*(S.big?1.25:1)});}}
  if(prev&&fin(+b.phase)&&fin(+prev.phase)&&+b.phase>+prev.phase&&b.hp>0){sfxSpawn(r,'p:'+b.phase,'E11',{x:b.x,y:b.y,size:SFX_DEF.E11.size*(S.big?1.3:1)});sfxSpawn(r,'c:'+b.phase,'E07',{x:b.x,y:b.y,h:1.5,size:SFX_DEF.E07.size*(S.big?1.3:1)});}
  if(prev&&prev.hp>0&&!(b.hp>0)){const fall=sfxFall(b);if(fall)sfxSpawn(r,'d:'+S.floor,fall,{x:b.x,y:b.y,h:S.big?1.9:1.5,size:SFX_DEF.E08.size*(S.big?1.35:1)});}
  SFX.boss={e:b,state:b.state,phase:b.phase,hp:b.hp,x:b.x,y:b.y};}
 // ③ 층 클리어(봉인문 열림): 결투단 가운데 E10 빛기둥 · 영웅 발밑 E12 · 봉인문 E09 안개
 const open=!!(stage&&stage.exploration&&stage.exploration.towerR1431&&stage.exploration.towerR1431.doorOpen);
 if(open&&!SFX.door&&S&&S.phase==='cleared'){const T4=stage.exploration.towerR1431,c0=T4.centre,d=T4.door,px=G(()=>player.x,c0.x),py=G(()=>player.y,c0.y);
  sfxSpawn(r,'k:'+S.floor,'E10',{x:c0.x,y:c0.y,h:2,size:SFX_DEF.E10.size});sfxSpawn(r,'u:'+S.floor,'E12',{x:px,y:py,size:SFX_DEF.E12.size});sfxSpawn(r,'m:'+S.floor,'E09',{x:d.x,y:d.y+.7,h:1.5,size:SFX_DEF.E09.size});}
 SFX.door=open;}
function sfxTick(r){if(!here()||R.r!==r)return;if(!FX.on){if(SFX.sprites.size)sfxClear(false);return;}sfxEnsure(r);SFX.frame++;const t=now();try{sfxEvents(r,t);}catch(e){fail(e);}
 const chars=sfxChars(r);let live=0;
 for(const sp of [...SFX.sprites.values()]){const age=t-sp.t0,def=sp.def;
  if(sp.qa){if(sp.freeze&&fin(sp.age))sp.t0=t-sp.age;else if(age>(sp.qaHold||30)){sfxDrop(sp);continue;}if(sp.qaHold<0){sfxDrop(sp);continue;}}
  else if(sp.persist?sp.seen!==SFX.frame:(!def.loop&&def.dur>0&&age>def.dur)){sfxDrop(sp);continue;}
  try{sfxPlace(r,sp,chars,t);live++;}catch(e){fail(e);sfxDrop(sp);}}
 SFX.st.live=live;SFX.flight.clear();SFX.brand.clear();}
// 검사용: 시트 판 하나를 정해진 자리에 놓는다(탑 방 안에서만). o = {x,y,h,size,roll,p,age,freeze} — age 를 주면 그만큼 지난 프레임, freeze 면 그 순간(프레임·알파)에 멈춤(헤드리스는 화면 찍는 동안에도 게임 시간이 흐른다). hold<0 이면 다음 갱신에 지움
function qaSfx(id,o){const r=host();if(!r||!here()||!SFX_DEF[id])return null;sfxEnsure(r);const t=now(),sp=sfxSpawn(r,'qa:'+id+':'+(o&&o.tag||0),id,{...o,qa:true,qaHold:o&&o.hold||30});if(!sp)return {ready:false,failed:!!(SFX.tex.get(id)&&SFX.tex.get(id).failed)};
 if(o&&fin(o.age))sp.t0=t-o.age;const chars=sfxChars(r);sfxPlace(r,sp,chars,t);return {ready:true,key:sp.key,...sp.last,rect:sp.last.rect,mesh:sp.mesh.visible,blend:sp.mesh.material.blending,glow:!!sp.glow,rim:!!sp.rim};}
function sfxInspect(){const out={ready:[...SFX.tex.entries()].filter(([,e])=>e.tex).map(([k])=>k).sort(),failed:[...SFX.tex.entries()].filter(([,e])=>e.failed).map(([k])=>k).sort(),theme:SFX.theme,live:SFX.st.live,spawned:{...SFX.st.spawned},hidden:SFX.st.hidden,shots:SFX.st.shots,impacts:SFX.st.impacts,trail:SFX.st.trail,capped:SFX.st.capped,sprites:[]};
 for(const sp of SFX.sprites.values())out.sprites.push({key:sp.key,id:sp.id,use:sp.def.use,role:sp.def.role,alpha:sp.last?+sp.last.alpha.toFixed(3):null,frame:sp.last?sp.last.frame:null,overlap:sp.last?+sp.last.overlap.toFixed(3):null,rect:sp.last?sp.last.rect:null,visible:sp.mesh.visible,layer:sp.mesh.layers.mask,skip:!!sp.mesh.userData.r1055Skip,r451:!!sp.mesh.userData.r451,blend:sp.mesh.material.blending,holes:!!sp.mesh.material.userData.holes,glow:!!sp.glow,rim:!!sp.rim});
 return out;}

// ───────── 렌더 감싸기(밑 함수의 표식을 물려받아 서로 다시 감싸지 않게, 인스턴스 render 도 같이) ─────────
const wrappedScenes=new WeakSet(),wrappedInst=new WeakSet();let depth=0;
function wrapScene(r){const sc=r&&r.commands;if(!sc||typeof sc.render!=='function'||wrappedScenes.has(sc))return;wrappedScenes.add(sc);
 const base=sc.render,w=function(commands){if(!here()||R.r!==r)return base.apply(this,arguments);try{frameBegin(r,commands);}catch(e){fail(e);}try{return base.apply(this,arguments);}finally{try{frameEnd(r);}catch(e){fail(e);FX.collecting=false;}}};
 Object.assign(w,base);w.__r1431=true;sc.render=w;
 // CommandScene 이 명령마다 맨 안쪽에서 부르는 '보이는가' 질문에 끼어 3D 판으로 바꿀 그림을 가져온다 → R1369 등 모든 손질이 끝난 알파를 받는다.
 const vis=sc.visibleCommand24;if(typeof vis==='function'){const v=function(c){if(FX.collecting){try{if(take(c))return false;}catch(e){fail(e);}}return vis.apply(this,arguments);};Object.assign(v,vis);v.__r1431=true;sc.visibleCommand24=v;}}
function before(r,frame){stats.frames++;if(!here()){if(r&&r.__r1431Hidden&&!loadingNext())restoreNative(r);return;}
 if(R.r&&R.r!==r){clearFx();dropRoom();}
 ensureRoom(r);placeRoom();hideNative(r);hideAtmos(r);guardScene(r);wrapScene(r);
 if(Array.isArray(frame&&frame.commands)){const n0=frame.commands.length;frame.commands=frame.commands.filter(c=>!dropCommand(c));stats.dropped+=n0-frame.commands.length;}}
const wrapFn=fn=>{if(typeof fn!=='function'||fn.__r1431)return fn;const w=function(frame){if(depth===0){try{before(this,frame);}catch(e){fail(e);}}depth++;try{return fn.apply(this,arguments);}finally{depth--;}};Object.assign(w,fn);w.__r1431=true;return w;};
try{const C=window.StoryPhase1&&window.StoryPhase1.ThreeRenderer&&window.StoryPhase1.ThreeRenderer.prototype;if(C&&typeof C.render==='function')C.render=wrapFn(C.render);}catch(e){fail(e);}
function wrapInst(){try{const r=host();if(!r)return;if(Object.prototype.hasOwnProperty.call(r,'render')&&!wrappedInst.has(r)){wrappedInst.add(r);r.render=wrapFn(r.render);}}catch(e){fail(e);}}

// ───────── 2D 대체(문맥 잃음) 알림 ─────────
let force2d=false,noticeTimer=0;
function notice(text){try{let d=document.getElementById('towerNoticeR1431');const st=document.getElementById('stage')||document.body;if(!st)return;if(!d){d=document.createElement('div');d.id='towerNoticeR1431';d.setAttribute('role','status');
   Object.assign(d.style,{position:'absolute',left:'50%',top:'16%',transform:'translateX(-50%)',zIndex:'5',padding:'8px 14px',background:'rgba(12,12,16,.86)',border:'1px solid rgba(150,156,170,.45)',borderRadius:'6px',color:'#dfe2ea',font:'13px/1.5 system-ui,sans-serif',pointerEvents:'none',maxWidth:'86%',textAlign:'center'});st.appendChild(d);}
  d.textContent=text;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{try{d.remove();}catch(_){}},7000);}catch(e){fail(e);}}
function evalMode(){if(!S||!stage)return;const r=host();if(!r&&S.seenThree)S.lost=true;if(r)S.seenThree=true;const want=!!(S.lost||force2d);
 if(want!==(stage.tower2dR1431===true)){stage.tower2dR1431=want;if(want){stats.fallbacks++;notice('무한의 탑 · 그래픽 연결이 끊겨 이번 도전은 보스를 2D 로 보여 줍니다.');}}}

// ───────── 방·층 ─────────
function assetBoxes(id){id=id||roomOf(S?S.floor:1).id;return assetState&&assetState.layout?structBoxes(id,collisionFromLayout(assetState.layout)):collisionOf(modules({room:id}));}
function guardTerrain(r){let L=r.__L;try{Object.defineProperty(r,'exploration',{configurable:true,enumerable:true,get:()=>r.__L,set(v){if(v!==r.__L)stats.terrainGuard=(stats.terrainGuard||0)+1;}});}catch(e){fail(e);}return L;}
function buildStage(entry,floor){const id=entry.zone,t=G(()=>makeNative(id,'STORY'),null)||{};const src=(t.enemies||[]).find(e=>e&&e.profile&&(e.boss||e.midboss)&&(exactName(e.name)===entry.name||baseName(e.name)===entry.name))||null;
 const hostL=G(()=>window.__STORYWORLD_EXPLORATION__.layout(id),null),L=buildLayout(id,hostL,assetBoxes());
 const r={...t,id,layer:'STORY',props:[],enemies:[],kills:0,engaged:false,cleared:false,finalizing:false,encounterStage:'towerR1431',activeEncounter:null,fieldWaves6:[],fieldWaveIndex6:0,fieldWaveTotal6:0,fieldWaveCleared6:true,
  storyRosterIds6:[],defeatedActorIds:new Set(),explorationGroups:[],worldR74:1,r75Decorated:true,worldCombatR78:true,worldEnvironmentR81:true,r99Trees:true,r40RosterApplied:true,
  persona:{...(t.persona||{}),phase:'none'},objective:{x:-60,y:-60,path:t.objective&&t.objective.path},towerR1431:true,towerInfoR1431:{floor,entry,src}};
 delete r.exploration;Object.defineProperty(r,'__L',{value:L,writable:true,enumerable:false});guardTerrain(r);
 if(id==='last301')Object.defineProperty(r,'r75Falling',{configurable:true,enumerable:false,get:()=>!inHit,set(){}});/* 마지막 결투의 '정해진 쓰러짐'(스토리 연출)은 탑에서 끈다 — 무한생존 R600 과 같은 방식 */
 return r;}
function srcPaths(src){const out=new Set();const d=src&&src.profile;if(d){if(d.path)out.add(d.path);for(const f of Object.values(d.frames||{}))if(f&&f.path)out.add(f.path);for(const f of Object.values(d.actions||{}))if(f&&f.path)out.add(f.path);}if(src&&src.path)out.add(src.path);return [...out];}
function spawnBoss(){const info=stage.towerInfoR1431,src=info.src,def=G(()=>regionById[stage.id],null),t=stage.exploration.towerR1431;if(!src||!def)return null;let e;
 try{e=actor3(src.profile,'r1431:'+stage.id+':'+(++serial),t.boss.x,t.boss.y,!info.entry.mid,'STORY',def,!!info.entry.mid);}catch(err){fail(err);return null;}if(!e)return null;
 if(!e.nativeId)e.nativeId=src.nativeId;e.name=String(src.name||e.name||'').replace(/\s*(후속 증원|증원|추격대)$/,'');
 e.r61PreserveHealth=true;e.r61PreserveDamage=true;e.spawnState='active';e.homeX=t.boss.x;e.homeY=t.boss.y;e.explorationLeash=null;e.graceUntil=now()+.6;e.cd=Math.max(.6,e.cd||1);e.towerR1431=true;
 const sc=scaleOf(S.cycle),hp0=+src.maxHp>0?+src.maxHp:+src.hp>0?+src.hp:+e.maxHp||1,d0=+src.damage>0?+src.damage:+e.damage||8;e.maxHp=e.hp=Math.max(1,Math.round(hp0*sc.hp*(G(()=>window.__STORYWORLD_SURVIVAL_R600__.towerTough(S.floor),1)||1)));/* R3020: 권장 레벨 처치 시간 맞춤 */e.damage=d0*sc.dmg;
 if(e.combatProfile)e.combatProfile={...e.combatProfile,aggro:80};
 /* 초당 6% 상한(최소 17초)은 무한생존 것을 그대로 */try{window.__STORYWORLD_SURVIVAL_R600__&&window.__STORYWORLD_SURVIVAL_R600__.pure.guardBossHp(e,now);}catch(err){fail(err);}
 if(!info.entry.mid){stage.engaged=true;e.phaseStage='active';e.phaseAge=0;e.rest=1.2;e.cd=1.5;}
 stage.enemies.push(e);S.boss=e;return e;}
async function go(floor){const list=roster();if(!list.length||!S)return false;const N=list.length;floor=Math.max(1,Math.floor(+floor)||1);const entry=list[bossIndexOf(floor,N)],id=entry.zone,def=G(()=>regionById[id],null);if(!def)return false;
 await probeAssets(assetsOf(roomOf(floor)));const prev=stage,prevFloor=S.floor,prevCycle=S.cycle,prevPhase=S.phase,prevBoss=S.boss;S.floor=floor;S.cycle=cycleOf(floor,N);S.phase='loading';S.waitDoor=false;S.boss=null;S.big=false;S.bigDone=false;BIG.top=BIG.bar=BIG.top1=null;BIG.shift=0;BIG.n=0;BIG.next=0;BIG.calls=0;
 queueRelease();stage=buildStage(entry,floor);if(S.lost||force2d)stage.tower2dR1431=true;
 const old=def.paths;def.paths=[...new Set([...(old||[]),...srcPaths(stage.towerInfoR1431.src)])];
 const vis=G(()=>visited,null),vkey=G(()=>layerKey(id,'STORY'),null),hadVisit=!!(vis&&vkey!=null&&vis.has(vkey));
 const CO=window.__STORYWORLD_COOP_SIM_R62__,lift=!!CO;if(lift){try{window.__STORYWORLD_COOP_SIM_R62__={...CO,authoritativeRegionLoad:(rid,l)=>(rid===id&&l==='STORY')||!!(CO.authoritativeRegionLoad&&CO.authoritativeRegionLoad(rid,l))};}catch(e){fail(e);}}
 const t=stage.exploration.towerR1431;entering++;let ok=false;
 try{ok=await enterRegion(id,null,{layer:'STORY',restore:true,noStory:true,position:{x:stage.exploration.entry.x,y:stage.exploration.entry.y}});}catch(e){fail(e);}
 finally{entering--;def.paths=old;if(lift)try{window.__STORYWORLD_COOP_SIM_R62__=CO;}catch(e){fail(e);}if(!hadVisit&&vis&&vkey!=null)try{vis.delete(vkey);}catch(_){}}
 if(!ok||G(()=>room,null)!==stage){stage=prev&&G(()=>room,null)===prev?prev:null;S.floor=prevFloor;S.cycle=prevCycle;S.phase=stage?prevPhase:'idle';if(stage)S.boss=prevBoss;return false;}
 try{guide=false;}catch(_){}
 const boss=spawnBoss();S.phase=boss?'fight':'cleared';S.floorAt=now();stats.floors++;evalMode();transition();
 if(!boss){if(wingProgress)notice('보스를 준비하지 못했습니다. 본진으로 돌아가 다시 시도하세요.');else openDoor();}
 try{toast('무한의 탑 · '+floor+'층'+(S.cycle?' · '+(S.cycle+1)+'주기':'')+' · '+entry.name+(S.retHint?'':' · 돌아갈 땐 왼쪽 「본진으로 귀환」(B)'),S.retHint?3.2:4.2);S.retHint=true;}catch(_){}
 if(R.group&&assetState&&assetState.glb&&R.source==='placeholder'&&R.r)loadGlb(R.r);
 return true;}
function openDoor(){if(!stage)return;const L=stage.__L;if(L.towerR1431.doorOpen)return;stage.__L=buildLayout(stage.id,{bounds:L.bounds,version:L.version,surface:L.surface,worldR74:L.worldR74},assetBoxes(),{doorOpen:true});S.doorOpen=true;try{const d=stage.__L.towerR1431.door;stage.objective={...(stage.objective||{}),x:d.x,y:d.y+1.5};}catch(_){}}
// 이전 층 보스 3D 모델: 그 오버레이가 장면에서 뗀 뒤에 GPU 자원을 푼다(붙어 있는 동안 풀면 다음 그리기에서 다시 올라간다)
const pending=[],released={floors:0,geometries:0,materials:0,textures:0,skeletons:0};
function bossGroups(){const r=host(),out=[];if(!r)return out;for(const o of r.scene.children)if(/-mob3d:/.test(o.name||''))out.push(o);return out;}
const freed=new WeakSet();
function liveIds(){const out=new Set();try{for(const e of room.enemies||[])if(e&&e.hp>0)out.add(String(e.id));}catch(_){}return out;}
function stale(g){/* 장면에 숨겨 둔 채 남은 이전 층 모델(오버레이가 떼지 않고 숨기기만 하는 경우) */if(g.visible)return false;const id=String(g.name||'').split('-mob3d:')[1]||'';return !liveIds().has(id);}
function queueRelease(){try{for(const g of bossGroups()){if(g.visible)freed.delete(g);if(freed.has(g))continue;if(!pending.some(p=>p.g===g))pending.push({g,at:performance.now()});}}catch(e){fail(e);}}
function pumpRelease(forceAll){for(let i=pending.length-1;i>=0;i--){const p=pending[i];if(p.g.parent&&!forceAll&&!stale(p.g))continue;if(p.g.parent)freed.add(p.g);
  const cur=bossGroups();/* 같은 모델을 지금 보스가 쓰고 있으면(같은 보스가 이어짐) 풀지 않는다 */let shared=false;const geos=new Set();p.g.traverse(o=>{if(o.geometry)geos.add(o.geometry);});for(const g of cur){if(g===p.g)continue;g.traverse(o=>{if(o.geometry&&geos.has(o.geometry))shared=true;});}
  pending.splice(i,1);if(shared)continue;const st=releaseTree(p.g);released.floors++;released.geometries+=st.geometries;released.materials+=st.materials;released.textures+=st.textures;released.skeletons+=st.skeletons;}}
// 큰 보스 재기: 3D 보스 그림의 머리 꼭대기를 화면(CSS px)으로 옮겨 보스 체력 막대 아래쪽과 견준다. 그 층에서 한 번 크다고 나오면 층이 끝날 때까지 1.0배(값이 오락가락하지 않게)
const BIG={next:0,top:null,bar:null,n:0,calls:0},BIG_SAMPLES=260,BIG_TRIES=16;
function measureBig(any){const r=host(),b=S&&S.boss;if(!r||!b||!r.camera||!r.renderer)return null;{const s0=stage.exploration.towerR1431.boss;if(!any&&Math.hypot(b.x-s0.x,b.y-s0.y)>1.2+(BIG.shift||0))return null;}const T=r.T,bar=document.getElementById('bossbar'),cv=r.renderer.domElement;if(!bar||!cv)return null;const br=bar.getBoundingClientRect(),cr=cv.getBoundingClientRect();if(!(br.height>0)||!(cr.height>0))return null;
 /* 실제 꼭짓점(뼈대 변형 뒤)을 띄엄띄엄 비춰 잰다 — 묶음 상자는 쉬는 자세·먹선 껍데기 때문에 실제 머리보다 높게 나온다. 보스가 시작 자리 근처에 있을 때만(자리마다 화면 높이가 달라진다) */
 const s0=stage.exploration.towerR1431.boss;if(!any&&Math.hypot(b.x-s0.x,b.y-s0.y)>1.2+(BIG.shift||0))return null;let top=Infinity;const v=new T.Vector3();
 for(const g of bossGroups()){if(!g.visible)continue;g.updateMatrixWorld(true);g.traverse(o=>{const pos=o.isMesh&&o.visible&&!/ink/i.test(o.name||'')&&o.geometry&&o.geometry.attributes&&o.geometry.attributes.position;if(!pos)return;const st=Math.max(1,Math.floor(pos.count/BIG_SAMPLES));
   for(let k=0;k<pos.count;k+=st){if(typeof o.getVertexPosition==='function')o.getVertexPosition(k,v);else v.fromBufferAttribute(pos,k);v.applyMatrix4(o.matrixWorld).project(r.camera);const y=cr.top+(1-v.y)/2*cr.height;if(fin(y)&&y<top)top=y;}});}
 if(!fin(top))return null;return {top,bar:br.bottom};}
function bigTick(){if(!S||S.phase!=='fight'||S.big&&S.bigDone||!S.big&&BIG.n>=BIG_TRIES)return;const t=typeof performance!=='undefined'?performance.now():Date.now();if(t<BIG.next)return;BIG.next=t+250;if(++BIG.calls>BIG_CALLS)return;try{const m=measureBig();if(!m)return;
  if(!S.big){BIG.top=m.top;BIG.bar=m.bar;BIG.n++;if(bigBoss(m.top,m.bar)){S.big=true;S.bigAt=t;stats.big=(stats.big||0)+1;}return;}
  /* 1.0배가 된 뒤(다음 재기) 다시 잰다 */BIG.top1=m.top;S.bigDone=true;const need=bigShift(m.top,m.bar);if(!(need>0))return;const b=S.boss,r=host(),c=stage.exploration.towerR1431.boss;if(!b||!r||Math.hypot(b.x-c.x,b.y-c.y)>1.2)return;
  const T=r.T,cr=r.renderer.domElement.getBoundingClientRect(),v=new T.Vector3(),sy=(x,z)=>{v.set(x,0,z).project(r.camera);return cr.top+(1-v.y)/2*cr.height;},ppm=sy(b.x+Math.SQRT1_2,b.y+Math.SQRT1_2)-sy(b.x,b.y);if(!(ppm>1))return;
  const d=Math.min(BIG_SHIFT_MAX,need/ppm)*Math.SQRT1_2;b.x+=d;b.y+=d;b.homeX=b.x;b.homeY=b.y;BIG.shift=+(d*Math.SQRT2).toFixed(2);stats.bigShift=(stats.bigShift||0)+1;}catch(e){fail(e);}}
function step(){if(!S||!S.active)return;evalMode();queueRelease();pumpRelease(false);if(!here()||G(()=>loading,false))return;stripProps();bigTick();
 const b=S.boss;if(S.phase==='fight'&&b&&(b.deadRecorded||!(b.hp>0))){S.phase='cleared';S.clearAt=now();stats.clears++;stage.cleared=false;
  if(wingProgress)course()?.clear(wingProgress,stage,b);
  S.waitDoor=true;}
 /* R3080: 기록은 쓰러진 순간에, 문은 처치 장면이 끝난 뒤에 */
 if(S.phase==='cleared'&&S.waitDoor&&!G(()=>window.__STORYWORLD_BOSS_ROOMS_R3080__.wait(S.clearAt),false)){S.waitDoor=false;
  const access=wingProgress?course()?.check(wingProgress,S.floor+1):null;
  if(!access||access.ok)openDoor();
  try{toast(access&&!access.ok?(S.floor+1)+'층: 생존 Lv.'+access.level+' 필요 · 왼쪽 「본진으로 귀환」(B)으로 돌아가 레벨을 올리세요.':'봉인문이 열렸습니다 · 북쪽 문으로 들어가면 '+(S.floor+1)+'층 · 쉬려면 왼쪽 「본진으로 귀환」(B)',4.2);}catch(_){}}
 if(S.phase==='cleared'&&!S.waitDoor&&(!wingProgress||S.doorOpen)&&!busy&&now()-(S.clearAt||0)>.6&&!(now()-(S.advFailAt??-1e9)<ADV_RETRY)&&doorTrigger(stage.exploration,G(()=>player.x,NaN),G(()=>player.y,NaN)))advance();}
function cleanupVisual(){try{clearFx();sfxClear(true);const r=R.r||host();dropRoom();if(r)restoreNative(r);const h=host();if(h&&h!==r)restoreNative(h);}catch(e){fail(e);}}
function deactivate(){if(wingProgress)course()?.abandon(wingProgress);courseControls(false);wingProgress=null;wingApi=null;if(S)S.active=false;unzoom();queueRelease();cleanupVisual();stage=null;const d=document.getElementById('towerNoticeR1431');if(d)try{d.remove();}catch(_){}}
async function enter(opt){if(busy||entering||(wingProgress&&(opt?.r1477Route!==wingProgress||S?.active)))return false;if(!install())return false;if(!G(()=>started,false)||G(()=>loading,false))return false;busy=true;
 try{const floor=Math.max(1,Math.floor(+(opt&&opt.floor))||1);if(!roster().length)return false;
  if(!S||!S.active){S={active:true,floor:0,cycle:0,phase:'idle',boss:null,doorOpen:false,lost:false,seenThree:!!host(),view:opt?.view==='quarter'||opt?.view==='full3d'?opt.view:null,origin:{zone:G(()=>zone,null),layer:G(()=>layer,'STORY'),x:G(()=>player.x,15),y:G(()=>player.y,19),guide:G(()=>guide,false)},best:0};stats.enters++;}
  S.doorOpen=false;const ok=await go(floor);if(!ok&&!stage){S.active=false;S=null;}return ok;}catch(e){fail(e);return false;}finally{busy=false;}}
async function advance(){if(busy||entering||!S||!S.active)return false;
 if(wingProgress&&(S.phase!=='cleared'||!S.doorOpen||!course()?.check(wingProgress,S.floor+1)?.ok))return false;
 const door=S.doorOpen;busy=true;let ok=false;try{S.best=Math.max(S.best,S.phase==='cleared'?S.floor:S.floor-1);S.doorOpen=false;ok=await go(S.floor+1);return ok;}catch(e){fail(e);return false;}finally{busy=false;
  /* R1485: 실패하면 문을 되돌리고 2초 쉰 뒤에만 다시(문 앞에 서 있으면 매 프레임 방을 다시 짓던 것) */if(!ok&&S&&S.active){if(here())S.doorOpen=door;S.advFailAt=now();stats.advFails=(stats.advFails||0)+1;try{toast('다음 층을 준비하지 못했습니다 · 잠시 뒤 문으로 다시 들어가거나 「본진으로 귀환」(B)',3.4);}catch(_){}}}}
async function exit(){if(busy||entering||!S)return false;busy=true;const o=S.origin,api=wingApi;try{
  if(wingProgress){
   const old=stage,token=wingProgress,policy=course();
   if(!policy?.active(token)){deactivate();S=null;return false;}
   const owner=G(()=>player,null),oldCam=G(()=>cam,null);
   const fields=['x','y','hp','direction','guard','parry','ego','samong','invincible','invReason','finalAwakening'];
   const pose=owner&&fields.map(k=>[k,Object.prototype.hasOwnProperty.call(owner,k),owner[k]]);
   let ok=false;wingReturn={token,id:token.origin};
   try{ok=(await api?.resume?.())===true;}catch(e){fail(e);}finally{wingReturn=null;}
   if(ok&&policy?.returned(token,old)){deactivate();S=null;stats.exits++;pumpRelease(true);return true;}
   // A later wrapper may fail after swapping to the native return room. Roll
   // back only that unconfirmed room and the same actor, not an unrelated move.
   const cur=G(()=>room,null);
   if(policy?.active(token)&&cur!==old&&cur?.id===token.origin&&cur.survivalR600&&owner&&G(()=>player,null)===owner){
    try{room=old;zone=old.id;layer=old.layer;if(oldCam)cam=oldCam;
     for(const [k,had,value] of pose){if(had)owner[k]=value;else delete owner[k];}
    }catch(e){fail(e);}
   }
   // While a Survival attempt is owned, do not fall through to a Story map.
   if(!policy?.active(token)){deactivate();S=null;}
   else try{toast('본진으로 돌아가지 못했습니다. 잠시 뒤 귀환을 다시 시도하세요.',3.4);}catch(_){}
   return false;
  }
  deactivate();stats.exits++;const def=o&&G(()=>regionById[o.zone],null);S=null;
  /* 무한생존 북쪽 포탈(R1430)로 들어왔으면 그쪽이 되돌린다. 되돌리지 못하면(방이 그대로) 들어오기 전 자리로 */
  if(api&&typeof api.resume==='function'){const old=G(()=>room,null);let moved=false;try{await api.resume();moved=G(()=>room,null)!==old;}catch(e){fail(e);}if(moved){pumpRelease(true);return true;}}
  if(!def)return true;
  entering++;let ok=false;try{ok=await enterRegion(o.zone,null,{layer:o.layer,restore:true,noStory:true,position:{x:o.x,y:o.y}});}finally{entering--;}try{guide=!!o.guide;}catch(_){}pumpRelease(true);return ok!==false;}catch(e){fail(e);return false;}finally{busy=false;}}

// ───────── 엔진 연결(무한생존 R600 과 같은 자리들 — 그 파일은 건드리지 않는다) ─────────
function install(){if(installed)return true;if(typeof makeRoom!=='function'||typeof enterRegion!=='function'||typeof getRoom!=='function'||typeof tick!=='function')return false;installed=true;makeNative=makeRoom;
 const EX=window.__STORYWORLD_EXPLORATION__;if(EX&&typeof EX.layout==='function'){const own={};for(const k of Object.keys(EX))own[k]=EX[k];own.layout=function(id,...a){if(stage&&S&&S.active&&id===stage.id&&!returningWing(id,G(()=>layer,''))&&G(()=>layer,'')==='STORY'&&(entering||G(()=>room,null)===stage))return stage.exploration;return EX.layout.call(EX,id,...a);};own.towerR1431=true;try{window.__STORYWORLD_EXPLORATION__=Object.freeze(own);}catch(e){fail(e);}}
 const getBase=getRoom;getRoom=function(id=zone,l=layer){if(ownsRoom(id,l))return stage;return getBase.apply(this,arguments);};
 const enterBase=enterRegion;enterRegion=async function(...a){if(!entering&&S&&S.active&&!(returningWing(a[0],a[2]?.layer)&&a[2]?.restore===true&&a[2]?.noStory===true)){/* 메뉴 등 다른 길로 탑을 떠남: 탑 그림을 치우고 그대로 보낸다 */deactivate();S=null;}return enterBase.apply(this,a);};
 if(typeof cameraTick==='function'){const base=cameraTick;cameraTick=function(...a){unzoom();const r=base.apply(this,a);try{if((here()||loadingNext())&&typeof zoom==='number'&&fin(zoom)&&zoom>0){Z.raw=zoom;const big=!!(S&&S.big);Z.f=big?1:TOWER_ZOOM;zoom=Z.set=zoomIn(zoom,true,big);}}catch(e){fail(e);}return r;};}
 const tickBase=tick;tick=function(dt){const r=tickBase.apply(this,arguments);try{step();}catch(e){fail(e);}return r;};
 if(typeof gainXP==='function'){const base=gainXP;gainXP=function(...a){if(here()&&inKill){if(S.boss&&+a[0]>0)S.boss.xpR3020=+a[0];/* R3020: 층을 깬 순간 R1477 이 한 번 준다 */return;}return base.apply(this,a);};}
 if(typeof hitEnemy==='function'){const base=hitEnemy;hitEnemy=function(...a){if(!here())return base.apply(this,a);inHit++;try{return base.apply(this,a);}finally{inHit--;}};}
 if(typeof killEnemy==='function'){const base=killEnemy;killEnemy=function(e,...a){if(!here()||!e||e.deadRecorded)return base.apply(this,[e,...a]);inKill=true;const hideBoss=!!(e.boss&&['last301','hando01'].includes(G(()=>zone,'')));/* 스토리 처치 가로채기(보스를 살려 두는 연출)는 e.boss 로 고른다 — R600 과 같이 이 한 번만 내린다 */if(hideBoss)e.boss=false;
   try{return base.apply(this,[e,...a]);}finally{inKill=false;if(hideBoss)e.boss=true;try{const r=G(()=>room,null);if(r&&Array.isArray(r.passivePointDropsR64)&&r.passivePointDropsR64.length)r.passivePointDropsR64.length=0;if(r&&Array.isArray(r.props)&&r.props.some(q=>q&&q.passivePointDropR64))r.props=r.props.filter(q=>!(q&&q.passivePointDropR64));}catch(err){fail(err);}}};}
 if(typeof finishEncounter==='function'){const base=finishEncounter;finishEncounter=function(...a){if(here())return;return base.apply(this,a);};}
 if(typeof saveGame==='function'){const base=saveGame;saveGame=function(...a){if(S&&S.active){stats.saveBlocked++;return true;/* 탑 안은 저장하지 않는다(스토리 저장의 지역을 탑 방으로 바꾸지 않게) */}return base.apply(this,a);};}
 if(typeof guideStep==='function'){const base=guideStep;guideStep=function(...a){if(here()){try{guide=false;}catch(_){}return;}return base.apply(this,a);};}
 if(typeof drawExits==='function'){const base=drawExits;drawExits=function(...a){if(here())return;return base.apply(this,a);};}
 if(typeof travel==='function'){const base=travel;travel=function(...a){if(here())return false;return base.apply(this,a);};}
 if(typeof interact==='function'){const base=interact;interact=function(...a){if(here())return false;return base.apply(this,a);};}
 if(typeof enterNarrative==='function'){const base=enterNarrative;enterNarrative=function(...a){if(S&&S.active)return;return base.apply(this,a);};}
 if(typeof showDeath==='function'){const base=showDeath;showDeath=function(...a){if(here()){const f=S.floor;/* R1485: 쓰러지면 동쪽 일기토처럼 체력 40%·잠깐 무적으로 본진에(전에는 가득 회복). 귀환이 막히면 .6초마다 8번까지 다시 */try{player.hp=Math.max(1,Math.round(G(()=>maxHP(),1)*DEATH_HP));player.invincible=Math.max(+player.invincible||0,1.5);}catch(_){}
  let tries=0;const again=()=>{exit().then(ok=>{if(ok){try{toast('무한의 탑 · '+f+'층에서 쓰러졌습니다 · 본진으로 돌아왔습니다',3.2);}catch(_){}return;}if(S&&S.active&&++tries<8)setTimeout(again,600);}).catch(fail);};setTimeout(again,0);return;}return base.apply(this,a);};}
 if(typeof showTitle==='function'){const base=showTitle;showTitle=function(...a){if(S&&S.active&&!entering){deactivate();S=null;}return base.apply(this,a);};}
 if(typeof restoreSave==='function'){const base=restoreSave;restoreSave=async function(...a){if(S&&S.active){deactivate();S=null;}return base.apply(this,a);};}
 if(typeof newGame==='function'){const base=newGame;newGame=async function(...a){if(S&&S.active&&!entering){deactivate();S=null;}return base.apply(this,a);};}
 return true;}
// 엔진 연결은 첫 화면 갱신 때 한다: 이 파일은 3D 오버레이들 옆(mob3d-master-r1396 뒤)에서 읽히지만, 감싸기는 뒤에 읽히는 오버레이(무한생존 R600·바위 언덕 R204 등)까지 모두 읽힌 다음 맨 바깥에 걸어야 한다
//  (스크립트 순서 검사 r176 이 combat-r118 앞자리를 고정해 두어 맨 끝에는 둘 수 없다). enter()·?tower= 도 install() 을 먼저 부른다.
try{requestAnimationFrame(function loop(){try{if(!installed)install();rowsTick();wrapInst();if(S&&S.active&&!here())pumpRelease(false);}catch(e){fail(e);}requestAnimationFrame(loop);});}catch(e){fail(e);}
// 주소 ?tower=N: 게임이 시작돼 조작할 수 있게 되면 N층으로(검사·시험용 입구. 정식 입구는 무한생존 허브 북쪽 포탈 R1430)
try{const m=/[?&]tower=(\d+)\b/.exec(location.search||'');if(m){const f=Math.max(1,+m[1]||1);let done=false;const iv=setInterval(()=>{try{if(done||!G(()=>started,false)||G(()=>loading,false)||G(()=>storyScene,null)||G(()=>modal,false)||!host())return;done=true;clearInterval(iv);enter({floor:f});}catch(e){fail(e);}},500);}}catch(e){fail(e);}

// ───────── 무한생존 북쪽 포탈(R1430) 연결 — 그 파일들은 건드리지 않고 등록 훅만 부른다 ─────────
// 해금: 결말을 본 기록(R950 결전 기록이 하나라도 있음) 또는 시험용 표시(localStorage storyworld.r1431.tower.unlock='1'·주소 ?tower=N).
function unlocked(){try{if(/[?&]tower=\d+/.test(location.search||''))return true;}catch(_){}
 try{if(localStorage.getItem(WING_KEY)==='1')return true;const o=JSON.parse(localStorage.getItem(FINALE_REC)||'null');return !!(o&&typeof o==='object'&&Object.keys(o).length);}catch(_){return false;}}
let wingReg=false,wingApi=null,wingProgress=null,wingReturn=null;
const course=()=>window.__STORYWORLD_SURVIVAL_TOWER_PROGRESSION_R1477__;
const returningWing=(id,l)=>!!(wingReturn&&wingReturn.token===wingProgress&&wingReturn.id===id&&l==='STORY');
// R1484(12-17, 죠죠 "탑에서 무한생존 전장으로 돌아가는 길이 없어 찾기 힘들다"): 버튼이 스타일 없이 왼쪽 아래(모바일 조이스틱 자리)에 있었다.
//  → 왼쪽 가운데 금빛 테두리 판으로 크게, B 키로도 누른다. 들어갈 때·층을 깰 때 안내 한 줄. 탑 안이면 어느 입구로 들어왔든 보인다.
const RETURN_LABEL='무한생존 본진으로 귀환';
function courseControls(on){
 try{
  let el=document.getElementById('r1477Return');if(!on){el?.remove();return;}
  if(!document.getElementById('r3020ReturnCss')){const s=document.createElement('style');s.id='r3020ReturnCss';s.textContent='#modal:not(.hidden)~:is(#r1477Return,#r3020Pick){visibility:hidden!important}@media(max-height:520px){#r3020Pick{top:calc(38% - 54px)!important}}';(document.head||document.body).appendChild(s);}/* R3020: 탑 안에서 여는 고르기·P 창을 귀환 단추가 덮지 않게 */
  if(el)return;el=document.createElement('button');el.type='button';el.id='r1477Return';el.title=RETURN_LABEL+' (B)';el.setAttribute('aria-label',RETURN_LABEL+' (B 키)');
  const a=document.createElement('span');a.textContent='◀ ';a.setAttribute('aria-hidden','true');a.style.color='#d8b45a';
  const t=document.createElement('span');t.textContent=RETURN_LABEL;
  const k=document.createElement('span');k.textContent='B';k.setAttribute('aria-hidden','true');Object.assign(k.style,{marginLeft:'8px',padding:'1px 6px',border:'1px solid #d8b45a99',borderRadius:'4px',font:'11px/1.4 system-ui,sans-serif',color:'#d8c48f'});
  el.append(a,t,k);
  Object.assign(el.style,{position:'fixed',left:'calc(env(safe-area-inset-left, 0px) + 12px)',top:'38%',zIndex:'8800',minHeight:'44px',padding:'9px 14px',background:'linear-gradient(90deg,rgba(30,22,8,.94),rgba(11,20,32,.9))',border:'1px solid #d8b45a',borderRadius:'8px',color:'#f3e3b2',font:'600 14px/1.3 system-ui,"Malgun Gothic",sans-serif',boxShadow:'0 0 14px rgba(216,180,90,.32),0 2px 8px rgba(0,0,0,.6)',cursor:'pointer',touchAction:'manipulation',letterSpacing:'.5px'});
  el.onclick=async()=>{if(el.disabled)return;el.disabled=true;el.style.opacity='.6';try{await exit();}finally{el.disabled=false;el.style.opacity='1';}};
  document.body.appendChild(el);
 }catch(e){fail(e);}
}
// B 키: 탑 안에서만, 글 입력 중·창이 열려 있을 때는 무시
try{document.addEventListener('keydown',ev=>{try{if(ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return;if(ev.key!=='b'&&ev.key!=='B'&&ev.code!=='KeyB')return;if(!here()||busy||entering)return;
 const tg=ev.target,tn=String(tg&&tg.tagName||'').toUpperCase();if(tn==='INPUT'||tn==='TEXTAREA'||tn==='SELECT'||tg?.isContentEditable)return;if(G(()=>modal,false)||G(()=>storyScene,null))return;
 const el=document.getElementById('r1477Return');if(!el||el.disabled)return;ev.preventDefault();el.click();}catch(e){fail(e);}});}catch(e){fail(e);}
// 버튼은 탑 안이면 늘 보이게(R1477 입구가 아니어도 exit() 가 들어오기 전 자리로 돌려보낸다)
try{setInterval(()=>{try{if(S&&S.active&&here())courseControls(true);else if(!S||!S.active)courseControls(false);}catch(e){fail(e);}},500);}catch(e){fail(e);}
function northReady(){const r=course();return r?.enabled()?r.northReady():unlocked();}
// R1513(12-21, 죠죠 "무한의탑에 안 들어가지고 본부로 강제귀환"): 층 불러오기가 한 번 실패하면(엔진 로딩 겹침 등 일시 실패) 곧바로 본진으로 되돌렸다.
//  → 들어갈 수 없는 때(로딩·다른 전환 중)는 본진을 멈추지 않고 그냥 넘기고, 실패하면 본진 방이 그대로인 동안 .7초 간격으로 두 번 더 해 본다.
//  그래도 안 되면 안내 한 번. 포탈 위에 계속 서 있을 때의 쉼(4초)과 '방이 그대로면 본진을 다시 짓지 않기'는 본진 쪽(survival-wings enterWing)이 맡는다.
const ENTRY_TRIES=3,ENTRY_GAP=700;
/* 엔진 enterRegion 의 그림 읽기 실패 창('필수 그림을 읽지 못했습니다', 다시 읽기·이전 화면 단추)을 닫는다 — 다시 시도 전에 */
function closeLoadFail(){try{if(typeof document!=='undefined'&&document.getElementById&&(document.getElementById('retryRegion')||document.getElementById('regionBack'))&&typeof closePanel==='function')closePanel(true);}catch(e){fail(e);}}
const enterable=()=>!busy&&!entering&&G(()=>started,false)&&!G(()=>loading,false);
async function courseWingEnter(api){
 const r=course();if(!r?.enabled())return wingEnter(api);
 if(S?.active||wingProgress)return false;
 if(!enterable())return false;
 const token=r.begin();if(!token)return false;
 wingProgress=token;
 let sus=false,ok=false;const home=G(()=>room,null);
 try{if(typeof api?.suspend==='function'){await api.suspend();sus=true;}
  for(let k=0;k<ENTRY_TRIES&&!ok;k++){
   if(k){stats.entryRetries=(stats.entryRetries||0)+1;closeLoadFail();await new Promise(f=>setTimeout(f,ENTRY_GAP));
    /* 본진 방이 그대로이고 같은 입장 차례일 때만 다시 */if(G(()=>room,null)!==home||!r.active(token)||S?.active)break;
    for(let w=0;w<20&&!enterable();w++)await new Promise(f=>setTimeout(f,100));}
   ok=await enter({floor:token.floor,r1477Route:token,view:api?.view});}
 }catch(e){fail(e);}
 if(!ok)stats.entryFails=(stats.entryFails||0)+1;
 if(ok&&r.active(token)){wingApi=api||null;courseControls(true);return true;}
 if(S?.active&&here()){wingApi=api||null;return exit();}
 if(sus&&r.active(token))try{await api?.resume?.();}catch(e){fail(e);}
 r.abandon(token);if(wingProgress===token)wingProgress=null;
 try{toast('무한의 탑으로 들어가지 못했습니다.',3.4);}catch(_){}
 return false;
}
// Only the exact staged floor being entered may ride through R600's save-protective exit gate.
function ownsWingTransition(id,options){
 const x=options||{};
 return !!(S?.active&&entering>0&&stage?.towerR1431===true&&stage.id===id&&
  x.layer==='STORY'&&x.restore===true&&x.noStory===true);
}
// R1782: 본진과 탑 층이 같은 지역(예: 거미동굴 본진 · 1층 보라검천사도 거미동굴)이면 무한생존의 방 찾기가 먼저 본진 방을 돌려줘 탑에 못 들어갔다 → 무한생존이 '지금 이 지역은 탑 방인가'를 묻는다.
function ownsRoom(id,l){return !!(stage&&S&&S.active&&id===stage.id&&!returningWing(id,l)&&l==='STORY'&&(entering||G(()=>room,null)===stage));}
async function wingEnter(api){let sus=false;try{if(api&&typeof api.suspend==='function'){await api.suspend();sus=true;}}catch(e){fail(e);}
 let ok=false;try{ok=await enter({floor:1,view:api?.view});}catch(e){fail(e);}
 if(ok)wingApi=api||null;else{
  if(sus&&typeof api.resume==='function'){try{await api.resume();}catch(e){fail(e);}}
  try{toast('무한의 탑 1층으로 넘어가지 못했습니다. 잠시 뒤 북쪽 포탈에 다시 들어가세요.',3.4);}catch(e){fail(e);}
 }return ok;}
function tryWing(){if(wingReg)return true;const W=window.__STORYWORLD_SURVIVAL_WINGS_R1430__;if(!W||typeof W.registerWing!=='function')return false;
 try{wingReg=W.registerWing('N',{title:'무한의 탑',ready:northReady,enter:courseWingEnter})!==false;}catch(e){fail(e);wingReg=false;}return wingReg;}
try{if(!tryWing()){let tries=0;const iv=setInterval(()=>{try{if(tryWing()||++tries>900){if(typeof clearInterval==='function')clearInterval(iv);}}catch(e){fail(e);}},1000);}}catch(e){fail(e);}

// ───────── 검사용 ─────────
// 세 종류 판을 정해진 자리에 실제 장면으로 넣어 방향·크기·바닥 눕힘을 잰 뒤 지운다(탑 방 안에서만).
function qaProbe(){const r=host();if(!r||!here())return null;const P=r.projection,T=r.T,cam=r.camera,ppu=P.pixelsPerUnit,c0=stage.exploration.towerR1431.centre;let image=null;for(const row of r.commands.rows.values())if(row.image){image=row.image;break;}if(!image)return null;
 const mk=(owner,pts,key)=>({kind:'image',key,owner,image,mutable:false,sourcePath:'qa',sourceRect:[0,0,8,8],imageSize:[image.naturalWidth||image.width||8,image.naturalHeight||image.height||8],points:pts,style:{globalAlpha:1,filter:'none',globalCompositeOperation:'source-over'},clips:[],order:50});
 const quadAt=(x,y,lift,w,h,ang)=>{const s=P.worldToScreen(x,y,0),cx=s.x,cy=s.y-lift*ppu,ca=Math.cos(ang),sa=Math.sin(ang),hw=w*ppu/2,hh=h*ppu/2;return [[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([a,b])=>[cx+a*ca-b*sa,cy+a*sa+b*ca]);};
 const toScreen=v=>{const q=v.clone().project(cam);return {x:(q.x+1)*P.width/2,y:(1-q.y)*P.height/2};},out={};FX.frame++;const t=now();
 try{// 투사체: (−2,2) → (−1.6,1.7) 로 움직임
  const v={x:.4,y:-.3},ang=P.screenVector(Math.atan2(v.y,v.x)),o1={kind:'projectile',id:'r1431qa:p',x:c0.x-2,y:c0.y+2},o2={...o1,x:o1.x+v.x,y:o1.y+v.y};
  track(o1,t);FX.frame++;const pts=quadAt(o2.x,o2.y,.8,1.2,.4,ang),row=syncOne(r,mk(o2,pts,'r1431qa:p'),'projectile','r1431qa:p',1,t);row.qa=true;row.mesh.updateMatrixWorld(true);
  const pp=row.mesh.geometry.attributes.position,a=toScreen(new T.Vector3(pp.getX(0),pp.getY(0),pp.getZ(0)).applyMatrix4(row.mesh.matrixWorld)),b=toScreen(new T.Vector3(pp.getX(1),pp.getY(1),pp.getZ(1)).applyMatrix4(row.mesh.matrixWorld)),got=Math.atan2(b.y-a.y,b.x-a.x),want=velAngle(v.x,v.y,projCam(r),o2.x,o2.y);
  let d=got-want;while(d>Math.PI)d-=2*Math.PI;while(d<=-Math.PI)d+=2*Math.PI;const dir=new T.Vector3(0,0,1).applyQuaternion(cam.quaternion),pos=row.mesh.position.clone().addScaledVector(dir,-.2);
  out.projectile={rollErr:Math.abs(d),roll:row.roll,posErr:Math.hypot(pos.x-o2.x,pos.y-.8/(Math.sqrt(3)/2),pos.z-o2.y),trail:FX.tracks.get('r1431qa:p').hist.length,screenAngle:got,velAngle:want};
  // 바닥
  const gp=[[c0.x+1,c0.y+1],[c0.x+3,c0.y+1],[c0.x+3,c0.y+3],[c0.x+1,c0.y+3]].map(([x,y])=>{const s=P.worldToScreen(x,y,0);return [s.x,s.y];}),rg=syncOne(r,mk({kind:'hazard',id:'r1431qa:g',x:c0.x+2,y:c0.y+2,groundAligned:true},gp,'r1431qa:g'),'ground','r1431qa:g',1,t);rg.qa=true;
  const ys=[];const pa=rg.mesh.geometry.attributes.position;for(let i=0;i<4;i++)ys.push(pa.getY(i));out.ground={flat:ys.every(y=>y===ys[0]),y:ys[0],x0:pa.getX(0),z0:pa.getZ(0)};
  // 공중: 2×1.5 m, 주인 (3,−2), 1 m 위
  const ap=quadAt(c0.x+3,c0.y-2,1,2,1.5,0),ra=syncOne(r,mk({kind:'effect',id:'r1431qa:a',x:c0.x+3,y:c0.y-2},ap,'r1431qa:a'),'air','r1431qa:a',1,t);ra.qa=true;ra.mesh.updateMatrixWorld(true);
  const sv=[];const aa=ra.mesh.geometry.attributes.position;for(let i=0;i<4;i++)sv.push(toScreen(new T.Vector3(aa.getX(i),aa.getY(i),aa.getZ(i)).applyMatrix4(ra.mesh.matrixWorld)));
  const xs=sv.map(q=>q.x),yy=sv.map(q=>q.y),n=new T.Vector3(0,0,1).applyQuaternion(ra.mesh.quaternion);
  out.air={facing:n.dot(dir),screenW:Math.max(...xs)-Math.min(...xs),screenH:Math.max(...yy)-Math.min(...yy),wantW:2*ppu,wantH:1.5*ppu,centreErr:Math.hypot((xs[0]+xs[2])/2-(ap[0][0]+ap[2][0])/2,(yy[0]+yy[2])/2-(ap[0][1]+ap[2][1])/2),w:ra.plane.w,h:ra.plane.h};
  out.fade={quarter:ra.fade,at0:nearFade(0),at15:nearFade(1.5),at25:nearFade(2.5),at35:nearFade(3.5),camDist:camDistance({x:cam.position.x,y:cam.position.y,z:cam.position.z},{x:ra.world.x,y:ra.world.h,z:ra.world.y})};
 }catch(e){fail(e);out.error=String(e&&e.message||e);}
 for(const k of ['r1431qa:p','r1431qa:g','r1431qa:a']){const row=FX.rows.get(k);if(row)dropRow(row);}FX.tracks.delete('r1431qa:p');return out;}
// 검사용: 지금 층 보스를 엔진 처치 길(killEnemy)로 바로 잡는다 — 초당 6% 체력 상한(무한생존 것)을 이 한 번만 푼다. 실제 플레이는 상한 그대로.
function qaClear(){if(!here()||!S.boss)return false;const e=S.boss;try{const v=+e.hp;Object.defineProperty(e,'hp',{configurable:true,enumerable:true,writable:true,value:0});killEnemy(e);return e.deadRecorded===true;}catch(err){fail(err);return false;}}
function state(){return {active:!!(S&&S.active),view:S?S.view||null:null,floor:S?S.floor:0,cycle:S?S.cycle:0,phase:S?S.phase:'idle',boss:stage&&stage.towerInfoR1431?stage.towerInfoR1431.entry.name:null,bossKey:stage&&stage.towerInfoR1431?stage.towerInfoR1431.entry.key:null,zone:stage?stage.id:null,
 room:roomOf(S?S.floor:1).id,skin:SK.id,roomTemp:roomOf(S?S.floor:1).temp||R.source!=='glb',wing:!!wingApi,doorOpen:!!(stage&&stage.exploration.towerR1431.doorOpen),mode:stage&&stage.tower2dR1431===true?'2d':'3d',atlas:atlasAt(S?S.floor:1),family:roomOf(S?S.floor:1).family,variant:roomOf(S?S.floor:1).variant,n:rosterCache?rosterCache.length:0,best:S?S.best:0,here:here()};}
function inspect(){return {revision:REV,stats:{...stats},roster:{rev:'R1502-rows-1',ready:rowsReady(),rows:ROWS.size,total:rowIds().length,steps:RS.steps,syncRows:RS.syncRows,saved:RS.saved,lastMs:Math.round(RS.lastMs),maxMs:Math.round(RS.maxMs),list:rosterCache?rosterCache.length:0},errors:stats.errors,lastError,room:{source:R.source,meshes:R.meshes,struct:{id:R.source==='glb'?R.structId:R.theme,pillars:structOf(R.theme).pillars.length,dais:structOf(R.theme).dais.sides+'/'+structOf(R.theme).dais.rim,meshes:R.structMeshes.length,hidden:R.structHidden.length,features:R.featN},steleText:R.steleText,doorAngle:R.doorAngle,atlas:R.atlas,theme:R.theme,viewHidden:R.viewHidden,swapped:R.swapped,temp:R.source!=='glb'||roomOf(S?S.floor:1).temp,skin:{id:SK.id,pending:SK.pending,failed:SK.failed,want:skinOf(roomOf(S?S.floor:1))?roomOf(S?S.floor:1).id:null},decor:{count:R.decorN,kinds:[...R.decorKinds],theme:R.theme,temp:true},doorFx:{present:!!R.doorFx,visible:!!(R.doorFx&&R.doorFx.visible),glow:R.glow},light:{pool:!!R.extra,gain:R.source==='glb'?GLB_GAIN[R.atlas]:PH_GAIN[R.atlas]}},fx:{...FX.st,on:FX.on},sfx:sfxInspect(),
 released:{...released,pending:pending.length},boss3d:bossGroups().some(g=>g.visible),cam:{...CAM,zoom:{factor:S&&S.big?1:TOWER_ZOOM,big:!!(S&&S.big),top:BIG.top,bar:BIG.bar,top1:BIG.top1,shift:BIG.shift||0,measures:BIG.n,applied:Z.raw!==null,raw:Z.raw}},installed,assets:assetState?{glb:assetState.glb,layout:!!assetState.layout}:null};}
window.__STORYWORLD_TOWER_R1431__=Object.freeze({revision:REV,qaRoster:()=>roster(),/* R3080: 완전 3D 입구(R1487)가 북쪽 문과 같은 조건·같은 길로 들어간다 */northReady,enterWing:(api,view)=>courseWingEnter({...(api||{}),view}),enter,advance,exit,state,inspect,ownsWingTransition,ownsRoom,qaBossTop:()=>{try{return measureBig(true);}catch(e){return null;}},unlocked,wing:()=>({registered:wingReg,inside:!!wingApi}),rooms:()=>ALL_ROOMS.map(r=>({id:r.id,family:r.family,variant:r.variant,floors:[...r.floors],name:r.name,note:r.note||null,temp:r.temp,skin:!!r.skin})),roster:()=>roster().map(r=>({...r})),here,qaProbe,qaClear,qaSfx,
 qaForce2d:v=>{force2d=!!v;evalMode();return force2d;},setCamera:o=>{if(o&&typeof o==='object'){if('distance'in o)CAM.distance=o.distance==null?null:+o.distance;if(fin(+o.near))CAM.near=+o.near;if(fin(+o.span)&&+o.span>0)CAM.span=+o.span;}return {...CAM};},setFx:v=>{FX.on=!!v;if(!FX.on)clearFx();return FX.on;},
 pure:Object.freeze({sfxFall,SFX_RING,sfxRingK,sfxHazardGLSL,SFX_DEF,SFX_SHOT,SFX_TRAIL,SFX_BODY,SFX_HOLE,sfxFrame,sfxUV,sfxAlpha,sfxShotOf,SFX_URL,bigShift,BIG_SHIFT_MAX,STRUCT,structOf,featuresOf,structBoxes,bigBoss,phTone,ROOMS,VARIANTS,ALL_ROOMS,LAP,variantOf,famOf,atlasAt,VAR_GAIN,STRUCT_VAR,VARIANT_SLOTS,roomOf,assetsOf,skinOf,skinSlot,skinUV,skinColor,SKIN_GAIN,SKIN_CYCLE,SKIN_SLOTS,viewRole,GLB_GAIN,PH_GAIN,GRADE,LIGHT,TOWER_ZOOM,TRANSITION,zoomIn,poolAt,doorGlow,decorOf,DECOR_KINDS,SPEC,NEAR,FADE_SPAN,TRAIL_N,TRAIL_ALPHA,ATLAS_TINT,modules,collisionOf,collisionFromLayout,buildLayout,doorTrigger,nearFade,camDistance,heroFxOffset,classify,uvOf,planeOf,groundQuad,velAngle,projectileRoll,cycleOf,bossIndexOf,scaleOf,atlasOf,rosterOf,releaseTree,dropCommand,exactName,baseName})});
})();
