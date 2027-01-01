// R1410 HF 보스·중간보스 3D 2종(SW-R1354G 변경15 공격 v2, QA 3D 심사 2026-11-30 통과: 보스 문턱 9.0).
//  · R1427 추가: 기계재판 집행핵(cult06 중간보스, G127 — Dots 변경19 v3 리깅을 교단22 새 2D(묶음66)에 맞춰 다리 대신 갈고리 촉수 부유형·구리색·단안 발광·삿갓 넓힘·죽음 새로, QA 3D 9.06).
//  · R1426 추가: 교만의 사이보그 교주(cult04 최종보스, G124 머리·몸 따로 생성 + 스크립트 신경선 다발 날개·장화, QA 3D 9.00 — 교단25 새 2D(묶음65)와 같은 인물, 공격 때 하트 날개 펼침).
//  · R1425 추가: 이단의목사 백이온(cult03 보스, G123 9.00, 공격 판 펼침 1.5배·정점 0.2초 멈춤 — 교단24 새 2D(묶음63)의 긴 법의·등 금속판, 공격 때 판 펼침).
//  · R1414 추가: 네트워크 합창체(cult02 보스, G121 v5 9.00 — 교단 08 새 2D(묶음53)와 같은 오르간 파이프·얼굴·깃털 로브).
//  · R1412 추가: 이단의목사 한리안(cult03 중간보스, G122 v2 8.80 — 사용자 12-01 14:37Z '8.8이면 됐지' 승인, 책 소품 펼침).
//  · R1411 추가: 대수문장 02(G020v4 9.05). 백이온은 새 2D 들어온 뒤. 이름 끝 번호(대수문장 02)는 EXACT 로 맞춰 01·05·06 은 그대로.
//  · 대상: 생체부트로더 연산핵(ep1b09 중간보스, G017 9.05) · 타락천사 기사(last301 보스, G022 9.00).
//    교만의 잔향 · 제72문(G011 9.05)은 7분야 심사 7.14 미달(비스듬한 카메라에서 인장 고리가 옆으로 서고 바위 모서리에 가림)이라 뺌 — 고리 평면 카메라 맞춤·밝기 손질 뒤 다시.
//    자산: R1395 새 2D 원화 → TRELLIS.2(허깅페이스) 메시 → Dots 리깅·5동작(idle·walk·attack·hit·death) v2 → 텍스처 1024 webp·meshopt.
//    늘어남 검사 drag ≤0.37%, Root 돌기 0°. 공격 실루엣 폭 대기 대비 1.40·1.29배.
//  · 구조는 R1410 그대로(2D 몸 그림 명령을 빼고 3D, 크기 = 2D 보이는 키, R1055 수묵·R451 국소광 제외, 공격 방향).
//  · 켜고 끄기: R1396 설정 키 하나(storyworld.r1396.mob3d, R2920부터 기본 켜짐 = 3D). 켜면 R1396 EXTRA 의 r1410 두 종류만 3D. 따로 설정 줄은 없다.
//    자동 검사(navigator.webdriver)·키 미설정 legacy 에서는 꺼짐(기존 CI 장면 불변).
//  · 미검증: GPU 실기기·모바일 프레임, 게임 카메라 거리 손맛, 보스 고유 스킬 연출과의 겹침(헤드리스 소프트웨어 렌더만).
(()=>{'use strict';
if(typeof window==='undefined'||window.__STORYWORLD_MOB3D_R1410__)return;
const REV='R1410-boss3d-1',KEY='storyworld.r1410.boss3d',HOST_LAYER=2,MAX_LIVE=60/* R3453 이야기·사몽도 한 화면의 몹이 모두 3D */,FADE=.12,YAW_RATE=8,DEATH_HOLD=1.7;
// id: [GLB, 2D 경로 줄기(정규식), 게임 이름(접두·접미 뗀 것)]
const TABLE={
 computeCore:['assets/r1410/mb-ep1b09-compute-core.glb',/(?!)/,'생체부트로더 연산핵',true],
 fallenKnight:['assets/r1410/l301-boss-fallen-knight.glb',/(?!)/,'타락천사 기사',true],
 // R1411(12-01): SW-R1354G v4·변경14 리깅, QA 3D 9 통과 — 대수문장 02(kair06 보스, G020v4 9.05, 7분야 8.15). 백이온(G123 9.00)은 게임 2D 가 아직 옛 흰 갑옷이라 R1392 새 2D 뒤로 보류.
 greatGatekeeper02:['assets/r1411/kair-great-02.glb',/(?!)/,'대수문장 02',true],
 // R1412(12-01): SW-R1354G 변경18 v2 — 이단의목사 한리안(cult03 중간보스). 게임 2D(갈색 코트·책)와 같은 모습. 공격 때 책 소품(뼈 자식 메시)이 펼쳐짐. 원본 아틀라스는 작은 섬(덮임 23%, 섬 평균 38/255)이라 1024 로 줄일 때 검은 틈이 번져 어두운 점박이가 됨 → 틈을 이웃 섬 색으로 메운 뒤 감마 .78·1.12배, 밝은 섬(얼굴·손·셔츠) +30%, 갈색 쪽으로 데움(7분야 1차 7.40 지적 반영).
 hanLian:['assets/r1412/c103-mid-hanlian.glb',/(?!)/,'이단의목사 한리안',true],
 // R1414(12-01): SW-R1354G 변경18 G121 v5(drag .426%, QA 3D 9.00). 2D 짝 교단 08 r3 가 묶음53 으로 들어와 같은 모습이 됨.
 networkChorus:['assets/r1414/c102-boss-network-chorus.glb',/(?!)/,'네트워크 합창체',true],
 // R1425(12-03): SW-R1354G 백이온 G123(QA 3D 9.00, drag .17%) — 교단24 새 2D(R1392i 긴 법의·등 금속판, 묶음63)와 같은 인물. 공격 때 등 판이 부채처럼 펼쳐짐.
 baekion:['assets/r1425/c103-boss-baekion.glb',/(?!)/,'이단의목사 백이온',true],
 // R1426(12-05): G124 교주 — TRELLIS.2 머리·몸 따로 → 블렌더 스크립트(신경선 튜브 다발·구리 고리·장화) → Dots G124v2 뼈대·5동작 옮김(날개 Cable 사슬 가중치), drag .055%. 체력 따라 색 짙어짐(R1376)은 2D 쪽 효과라 3D 는 같은 색.
 cultLeader:['assets/r1426/c104-boss-cult-leader.glb',/(?!)/,'교만의 사이보그 교주',true],
 // R1427(12-05): G127 집행핵 — Dots 변경19 v3(뼈 17·5동작) 에 블렌더 스크립트로 정강이·발 지우고 갈고리 촉수 22개(다리뼈 가중치, 대기 위상차 흔들림)·Root 상하 부유·삿갓 넓힘·볼록 단안 발광, 구리색은 새 2D 통계로. drag .63%·slab .27%.
 execCore:['assets/r1427/c106-mid-exec-core.glb',/(?!)/,'기계재판 집행핵',true],
 // R1428(12-07): SW-R1354G 변경20 3차·재채색(Dots 리깅·5동작) 7종(R1428c: 001·031·036·042·044 재채색판으로 교체, 034·035 는 3차판) — 사용자 12-07 "7점대 이상이면 적용"(QA 7분야 7.21~7.50). 보라검천사·대수문장 05 는 옛 3D(r1329·r1322c)를 R1396 SUPERSEDE 로 끔.
 violetAngel:['assets/r1428/mb-dist01-violet-angel.glb',/(?!)/,'보라검천사',true],
 restHarvester:['assets/r1428/mb-kair04-rest-harvester.glb',/(?!)/,'휴식 수확관 · 과로의 수문장',true],
 greatGatekeeper04:['assets/r1428/kair-great-04.glb',/(?!)/,'대수문장 04',true],
 greatGatekeeper05:['assets/r1428/kair-great-05.glb',/(?!)/,'대수문장 05',true],
 oblivionGravekeeper:['assets/r1428/mb-kair09-oblivion-gravekeeper.glb',/(?!)/,'망각 묘지기 · 삭제된 선택',true],
 ledgerAuditor:['assets/r1428/mb-murder02-ledger-auditor.glb',/(?!)/,'공실장부 당직감사',true],
 blueExecutor:['assets/r1428/blue-executor.glb',/(?!)/,'파란불',true],
 // R1428(12-07): 교만의 잔향 · 제72문(G011, R1410 때 7분야 7.14 로 뺀 것) — 사용자 7점대 적용 규칙으로 다시 넣음.
 gate72:['assets/r1410/mb-ep1b01-gate72.glb',/(?!)/,'교만의 잔향 · 제72문',true],
 // R1428c(12-07): 호텔 화염기사(ep1b07 중간보스) — HF 머리·몸 따로 메시(QA 7.83) + Dots 변경21 리깅, 3D QA 7.07. 옛 Dots 3D r1330:flameKnight 는 SUPERSEDE.
 flameKnight:['assets/r1428/mb-ep1b07-flame-knight.glb',/(?!)/,'호텔 화염기사',true],
 // R1443(12-07): Dots SW-SAMONG-BOSS3D·SW-STORY-BOSS3D 2차(Dots 리깅·6동작, move→walk·skill→cast 이름만 바꿈) 중 QA 7분야 7.0 넘은 5종 — 사용자 12-07 "7점대 이상이면 적용".
 //  첫 동료의 악마잔영(dist04 중간보스, 7.14) · 소환진 검은기둥(dist06 중간보스, 7.07) (무의 기억포식자 7.21 은 지금 스토리 지역이 없고 Pages 용량 때문에 뺌) · 사몽 적 지휘 개체(S06-3, 7.21) · 사몽 적 지휘 기체(S06-18 r2, 7.14).
 firstComradeShade:['assets/r1443/mb-dist04-first-comrade-shade.glb',/(?!)/,'첫 동료의 악마잔영',true],
 blackPillar:['assets/r1443/mb-dist06-black-pillar.glb',/(?!)/,'소환진 검은기둥',true],
 enemyCommandEntity:['assets/r1443/s06-03-enemy-command-entity.glb',/(?!)/,'적 지휘 개체',true],
 enemyCommandCraft:['assets/r1443/s06-18-enemy-command-craft.glb',/(?!)/,'적 지휘 기체',true],
 // R1450(12-08): ASTRA4 ① 3D 없는 지정 몹 — TRELLIS.2 메시 + 블렌더 스크립트(다시 굽기 색·고유 공격: 예비동작→타격→복귀, 타격 순간 FX 뼈 크기 펄스) v3, QA 7분야 7.07·7.14(사용자 3D 7.0 문턱). 일반 몹(보스 아님).
 mechCaster:['assets/r1450/u206-mech-resonance-caster.glb',/(?!)/,'기계화 공명술사',false],
 fluteGoblin:['assets/r1450/l305-flute-goblin.glb',/(?!)/,'피리 고블린',false],
 // R1450b: 4차(몹별 타격 효과·곡률 명암) QA 강철 턱의 사이보그 개 7.21 · 감옥 공명기사 7.07 · 기계화 망각거미 1 7.00(번호 붙은 이름은 EXACT — 망각거미 2 등은 2D 그대로).
 steelJawDog:['assets/r1450/ep1b09-steel-jaw-cyborg-dog.glb',/(?!)/,'강철 턱의 사이보그 개',false],
 mechSpider1:['assets/r1450/u202-mech-oblivion-spider.glb',/(?!)/,'기계화 망각거미 1',false],
 prisonKnight:['assets/r1450/u202-prison-resonance-knight.glb',/(?!)/,'감옥 공명기사',false],
 // R1450c(12-08): ASTRA4 ① v5·v6, QA 7분야 7.00·7.07·7.14·7.00. 일반 몹(보스 아님).
 warDrone:['assets/r1450/u201-war-memory-scout-drone.glb',/(?!)/,'전쟁기억 정찰드론',false],
 trenchKnight:['assets/r1450/u201-trench-resonance-knight.glb',/(?!)/,'참호 공명기사',false],
 finalGateKnight:['assets/r1450/u203-final-gate-resonance-knight.glb',/(?!)/,'최종문 공명기사',false],
 drillWaveLeader:['assets/r1450/kair01-first-command-drill-wave-leader.glb',/(?!)/,'최초명령 훈련파동 우두머리',false],
 // R1450d(12-08): ASTRA4 ① 카이로노미콘 수문장 v7(부유형), QA 7분야 7.00·7.00·7.07·7.00. 일반 몹.
 orderWave5:['assets/r1450/kair03-timecore-order-wave-5.glb',/(?!)/,'시간핵의 명령 파동 5',false],
 upperGate49:['assets/r1450/kair04-upper-gatekeeper-49.glb',/(?!)/,'상위수문장 49',false],
 upperGate50:['assets/r1450/kair04-upper-gatekeeper-50.glb',/(?!)/,'상위수문장 50',false],
 timeGate05:['assets/r1450/kair04-time-gatekeeper-05.glb',/(?!)/,'시간수문장 05',false],
 // R1450d 이어서: 카이로노미콘 수문장 v8, QA 7.07·7.00·7.00.
 orderWave1:['assets/r1450/kair03-timecore-order-wave-1.glb',/(?!)/,'시간핵의 명령 파동 1',false],
 timeGate01:['assets/r1450/kair04-time-gatekeeper-01.glb',/(?!)/,'시간수문장 01',false],
 timeGate06:['assets/r1450/kair04-time-gatekeeper-06.glb',/(?!)/,'시간수문장 06',false],
 // R1450d 이어서: v9, QA 7.21·7.14·7.00.
 timeGate02:['assets/r1450/kair04-time-gatekeeper-02.glb',/(?!)/,'시간수문장 02',false],
 timeGate04:['assets/r1450/kair04-time-gatekeeper-04.glb',/(?!)/,'시간수문장 04',false],
 upperGate51:['assets/r1450/kair05-upper-gatekeeper-51.glb',/(?!)/,'상위수문장 51',false],
 // R1450d 이어서: v10, QA 7.00.
 timeGate03:['assets/r1450/kair04-time-gatekeeper-03.glb',/(?!)/,'시간수문장 03',false],
 // R1450e(12-09): 카이로노미콘 수문장 v11~v13(부유형), QA 7.00~7.14. 일반 몹.
 timeGate08:['assets/r1450/kair05-time-gatekeeper-08.glb',/(?!)/,'시간수문장 08',false],
 timeGate10:['assets/r1450/kair05-time-gatekeeper-10.glb',/(?!)/,'시간수문장 10',false],
 timeGate11:['assets/r1450/kair05-time-gatekeeper-11.glb',/(?!)/,'시간수문장 11',false],
 upperGate52:['assets/r1450/kair06-upper-gatekeeper-52.glb',/(?!)/,'상위수문장 52',false],
 timeGate13:['assets/r1450/kair06-time-gatekeeper-13.glb',/(?!)/,'시간수문장 13',false],
 timeGate14:['assets/r1450/kair06-time-gatekeeper-14.glb',/(?!)/,'시간수문장 14',false],
 timeGate16:['assets/r1450/kair06-time-gatekeeper-16.glb',/(?!)/,'시간수문장 16',false],
 timeGate21:['assets/r1450/kair07-time-gatekeeper-21.glb',/(?!)/,'시간수문장 21',false],
 // R1450e 이어서: v14, QA 7.00·7.00.
 upperGate54:['assets/r1450/kair07-upper-gatekeeper-54.glb',/(?!)/,'상위수문장 54',false],
 timeGate23:['assets/r1450/kair07-time-gatekeeper-23.glb',/(?!)/,'시간수문장 23',false],
 // R1450e 이어서: v15, QA 7.00.
 timeGate09:['assets/r1450/kair05-time-gatekeeper-09.glb',/(?!)/,'시간수문장 09',false],
 timeGate12:['assets/r1450/kair05-time-gatekeeper-12.glb',/(?!)/,'시간수문장 12',false],
 timeGate19:['assets/r1450/kair07-time-gatekeeper-19.glb',/(?!)/,'시간수문장 19',false],
 timeGate22:['assets/r1450/kair07-time-gatekeeper-22.glb',/(?!)/,'시간수문장 22',false],
 // R1450f(12-09): 카이로노미콘 수문장 v16·v17, QA 7.00. 일반 몹.
 timeGate15:['assets/r1450/kair06-time-gatekeeper-15.glb',/(?!)/,'시간수문장 15',false],
 timeGate17:['assets/r1450/kair06-time-gatekeeper-17.glb',/(?!)/,'시간수문장 17',false],
 timeGate18:['assets/r1450/kair06-time-gatekeeper-18.glb',/(?!)/,'시간수문장 18',false],
 upperGate53:['assets/r1450/kair07-upper-gatekeeper-53.glb',/(?!)/,'상위수문장 53',false],
 upperGate55:['assets/r1450/kair08-upper-gatekeeper-55.glb',/(?!)/,'상위수문장 55',false],
 // R1450h(12-10): Dots G107 붕괴선 파수병 r1 → 다시 리깅·손질 v1, QA 7.14. 일반 몹.
 collapseSentry:['assets/r1450/hando02-collapse-line-sentry.glb',/(?!)/,'붕괴선 파수병',false],
 // R1450i(12-10): 카이로노미콘 수문장 A48~A63 중 v1~v4 QA 7.00~7.14 통과 10종(부유형). 일반 몹.
 timeGate25:['assets/r1450/kair08-time-gatekeeper-25.glb',/(?!)/,'시간수문장 25',false],
 timeGate26:['assets/r1450/kair08-time-gatekeeper-26.glb',/(?!)/,'시간수문장 26',false],
 timeGate28:['assets/r1450/kair08-time-gatekeeper-28.glb',/(?!)/,'시간수문장 28',false],
 timeGate30:['assets/r1450/kair08-time-gatekeeper-30.glb',/(?!)/,'시간수문장 30',false],
 upperGate56:['assets/r1450/kair09-upper-gatekeeper-56.glb',/(?!)/,'상위수문장 56',false],
 timeGate31:['assets/r1450/kair09-time-gatekeeper-31.glb',/(?!)/,'시간수문장 31',false],
 timeGate32:['assets/r1450/kair09-time-gatekeeper-32.glb',/(?!)/,'시간수문장 32',false],
 timeGate34:['assets/r1450/kair09-time-gatekeeper-34.glb',/(?!)/,'시간수문장 34',false],
 timeGate36:['assets/r1450/kair09-time-gatekeeper-36.glb',/(?!)/,'시간수문장 36',false],
 timeGate37:['assets/r1450/kair10-time-gatekeeper-37.glb',/(?!)/,'시간수문장 37',false],
 // R1450j ASTRA4 b4 v1 독립 QA 7.07~7.29 통과 4종
 timeGate38:['assets/r1450/kair10-time-gatekeeper-38.glb',/(?!)/,'시간수문장 38',false],
 timeGate45:['assets/r1450/kair02-time-gatekeeper-45.glb',/(?!)/,'시간수문장 45',false],
 timeGate46:['assets/r1450/kair02-time-gatekeeper-46.glb',/(?!)/,'시간수문장 46',false],
 timeGate48:['assets/r1450/kair02-time-gatekeeper-48.glb',/(?!)/,'시간수문장 48',false],
 // R1450j b4 v2 독립 재심 7.00~7.14 통과 4종
 timeGate39:['assets/r1450/kair10-time-gatekeeper-39.glb',/(?!)/,'시간수문장 39',false],
 timeGate41:['assets/r1450/kair10-time-gatekeeper-41.glb',/(?!)/,'시간수문장 41',false],
 upperGate60:['assets/r1450/kair02-upper-gatekeeper-60.glb',/(?!)/,'상위수문장 60',false],
 // R1450j b4 v3·v4 독립 재심 7.00 통과 2종
 timeGate40:['assets/r1450/kair10-time-gatekeeper-40.glb',/(?!)/,'시간수문장 40',false],
 timeGate44:['assets/r1450/kair02-time-gatekeeper-44.glb',/(?!)/,'시간수문장 44',false],
 // R1450k ASTRA4 재생성(SEED 2027) 독립 QA 7.00 통과 2종
 orderWave3:['assets/r1450/kair03-timecore-order-wave-3.glb',/(?!)/,'시간핵의 명령 파동 3',false],
 forestGoblin:['assets/r1450/l305-forest-goblin.glb',/(?!)/,'숲 고블린',false],
 // R1450k 장미이슬 슬라임 재생성 v4 독립 QA 7.00
 roseDewSlime:['assets/r1450/l304-rose-dew-slime.glb',/(?!)/,'장미이슬 슬라임',false],
 timeGate43:['assets/r1450/kair02-time-gatekeeper-43.glb',/(?!)/,'시간수문장 43',false],
 // R1806(12-24): 뿌리에 묶인 근위의 기억(dist00 일반 몹) — 원화 R1452/01 을 보고 스크립트로 만든 새 몸·5동작(tools/r1806). 옛 3D 는 침식 근위와 같은 모델(r1312:guard)이었다.
 rootRetainer:['assets/r1806/dist00-root-retainer.glb',/(?!)/,'뿌리에 묶인 근위의 기억',false],
 // R1807(12-24): 악마화 나무의 침식 근위(dist00 일반 몹) — 원화 R1395/046(뿌리에 감긴 망자)을 보고 만든 새 몸·5동작(tools/r1807). 옛 3D(r1312:guard)는 날개 달린 옛 원화의 몸이라 지금 2D 와 다른 생물이었다.
 erosionSentry:['assets/r1807/dist00-erosion-sentry.glb',/(?!)/,'악마화 나무의 침식 근위',false],
 // R1808(12-24): 진흙등 거미(거미동굴) — 원화 R1452/02(등에 흙 언덕과 작은 석등을 진 거미)를 보고 만든 새 몸·5동작(tools/r1808). 옛 3D(r1316:lantern)는 이끼 낀 거미가 쇠 등불을 인 모습이라 지금 2D 와 다른 생물이었다.
 mudSpider:['assets/r1808/mudback-spider.glb',/(?!)/,'진흙등 거미',false],
 // R1809(12-24): 수렁 주문사(늪지대) — 원화 R1395/051(발 없이 떠다니는 이끼 두건 망토, 뿌리 지팡이와 속 빈 박)을 보고 만든 새 몸·5동작(tools/r1809). 옛 3D(r1329:swampMage)는 얼굴과 장화가 있는 사람 몸이라 지금 2D 와 다른 모습이었다.
 bogMage:['assets/r1809/bog-spellbinder.glb',/(?!)/,'수렁 주문사',false],
 // R1431b(12-07): Dots 탑 보스 3D(SW-TOWER02 B02·B03·B05·B09·B11·B12·B22, GLB 원본 그대로) — **무한의 탑 보스방에서만**(TOWER_ONLY). 원래 지역은 2D 그대로. 클립 idle·move·attack·skill·hit·death(걷기 = move).
 //  Dots 기술 QA(삼각형·뼈·클립·Khronos)만 있고 미술 점수는 없음 — 늘어남 검사(R1339 slab ≤ .6%·p99.9 ≤ .05) 통과분만. 7분야 심사 전(후보).
 twB02:['assets/r1431/bosses/SW-TOWER02-B02_GreatGatekeeper01.glb',/(?!)/,'대수문장 01',true],
 twB03:['assets/r1431/bosses/SW-TOWER02-B03_GreatGatekeeper06.glb',/(?!)/,'대수문장 06',true],
 twB05:['assets/r1431/bosses/SW-TOWER02-B05_NightmareKingEgo.glb',/(?!)/,'EGO 강탈 악몽왕',true],
 twB09:['assets/r1431/bosses/SW-TOWER02-B09_SummoningMonolith.glb',/(?!)/,'소환진 검은기둥',true],
 twB11:['assets/r1431/bosses/SW-TOWER02-B11_SmilingSeraphMask.glb',/(?!)/,'초천사의 웃는 가면',true],
 twB12:['assets/r1431/bosses/SW-TOWER02-B12_WinterthornWarden.glb',/(?!)/,'겨울숲 가시파수',true],
 twB22:['assets/r1431/bosses/SW-TOWER02-B22_ChipFirewall.glb',/(?!)/,'칩 제단 방화벽',true],
 // R1431c(12-07): 늘어남 기준에 걸렸던 16종 중 14종 — 스킨 가중치 손질본(*_wfix.glb, scripts/r1431/tower-boss-weight-fix.mjs: 늘어나는 변 둘레 가중치를 이웃 평균으로 폄, B20 은 팔 뼈 회전도 줄임). 정점·면·그림은 Dots 원본 그대로.
 //  손질 뒤 늘어남 검사 통과분. B16·B23 은 늘어남은 통과했지만 탑 결투 발-바닥 검사(화면 아래 끝이 땅 기준점에서 키의 15%·14px 안)를 넘어 넣지 않음. 탑 보스방 전용(TOWER_ONLY) — 소년 맘몬(B06)·오만의 폐허핵(B10)도 탑 안에서만, 맘몬 맵(ep1b06·ep1b06b)과 기존 맘몬 3D(r1330:mammon)는 그대로. 7분야 심사 전(후보).
 twB01:['assets/r1431/bosses/SW-TOWER02-B01_GoblinChieftain_wfix.glb',/(?!)/,'고블린 추장',true],
 twB04:['assets/r1431/bosses/SW-TOWER02-B04_Arbelia_wfix.glb',/(?!)/,'아르벨리아를 묶은 변조 명령',true],
 twB06:['assets/r1431/bosses/SW-TOWER02-B06_BoyMammon_wfix.glb',/(?!)/,'소년이 된 총지배인 · 맘몬',true],
 twB07:['assets/r1431/bosses/SW-TOWER02-B07_CompanionRevenant_wfix.glb',/(?!)/,'첫 동료의 악마잔영',true],
 twB08:['assets/r1431/bosses/SW-TOWER02-B08_ShadowCourier_wfix.glb',/(?!)/,'숨이 끊긴 전령의 그림자',true],
 twB10:['assets/r1431/bosses/SW-TOWER02-B10_RuinHeart_wfix.glb',/(?!)/,'오만의 폐허핵',true],
 twB13:['assets/r1431/bosses/SW-TOWER02-B13_WarRegistrar_wfix.glb',/(?!)/,'제4단계 전쟁관리자',true],
 twB14:['assets/r1431/bosses/SW-TOWER02-B14_MercyProctor_wfix.glb',/(?!)/,'제8단계 자비 교정관',true],
 twB15:['assets/r1431/bosses/SW-TOWER02-B15_FirstCommandBlight_wfix.glb',/(?!)/,'최초명령 코어 오염체',true],
 twB17:['assets/r1431/bosses/SW-TOWER02-B17_CoreBearer_wfix.glb',/(?!)/,'코어 운반 집행자',true],
 twB18:['assets/r1431/bosses/SW-TOWER02-B18_BladeEffigy_wfix.glb',/(?!)/,'환수검 모조체',true],
 twB19:['assets/r1431/bosses/SW-TOWER02-B19_WrongwayWitness_wfix.glb',/(?!)/,'파란불 역주행 목격자',true],
 twB20:['assets/r1431/bosses/SW-TOWER02-B20_TestimonySeal_wfix.glb',/(?!)/,'진술 봉쇄 인과핵',true],
 twB21:['assets/r1431/bosses/SW-TOWER02-B21_RooftopKeeper_wfix.glb',/(?!)/,'옥상 인과보관인',true]};
const TOWER_ONLY=new Set(['twB02','twB03','twB05','twB09','twB11','twB12','twB22','twB01','twB04','twB06','twB07','twB08','twB10','twB13','twB14','twB15','twB17','twB18','twB19','twB20','twB21']),inTower=()=>{try{return typeof room==='object'&&!!room&&room.towerR1431===true;}catch(_){return false;}};
// R1791(12-24): 뿌리 추적자(dist00 일반 몹) — 원화 R1395/047 에 맞춘 새 몸. 옛 3D(r1312:stalker)는 다른 생물이라 이름이 '늪 뿌리 추적자'인 늪(r1329)에만 남는다.
TABLE.rootTracker=['assets/r1791/dist00-root-tracker.glb',/(?!)/,'뿌리 추적자',false];
// R1792(12-24): 재 나방(dist01 일반 몹) — 원화 R1395/048 의 날개 윤곽을 그대로 세운 새 몸. 옛 3D(r1316:moth)는 지우지 않고 이 모델이 켜져 있으면 비켜 준다.
TABLE.ashMoth=['assets/r1792/dist01-ash-moth.glb',/(?!)/,'재 나방',false];
// R1793 보랏빛 알집지기(dist01): 2D 원화와 같은 알집 거미. 옛 r1329:eggkeeper 대신.
TABLE.eggKeeper=['assets/r1793/dist01-violet-eggkeeper.glb',/(?!)/,'보랏빛 알집지기',false];
// R1795 늪의 염소머리 악마(dist02): 2D 원화와 같은 뿔 달린 늪 악마. 옛 r1316:goat 대신.
TABLE.ramDemon=['assets/r1795/dist02-ram-demon.glb',/(?!)/,'늪의 염소머리 악마',false];
// R1796 피냄새 추적자(dist03, ep1a09b): 2D 원화와 같은 나팔 코 셋의 씨주머니 짐승. 옛 r1329:bloodHound(검은 사냥개) 대신.
TABLE.scentTracker=['assets/r1796/dist03-scent-tracker.glb',/(?!)/,'피냄새 추적자',false];
// R1799 중독의 폐허핵(ep1a10): 2D 원화와 같은, 붉은 분화구를 품고 떠 있는 무너진 도시. 옛 r1329:addictionCore(납작한 빌딩 벽) 대신.
TABLE.ruinCore=['assets/r1799/ep1a10-addiction-ruin-core.glb',/(?!)/,'중독의 폐허핵',false];
// R1801 일흔두 번째 인장 잔류체(ep1b01): 2D 원화와 같은, 나무판과 해진 천이 부리처럼 겹친 더미. 옛 r1317:seal(고리와 다리) 대신.
TABLE.sealHeap=['assets/r1801/ep1b01-signet-remnant.glb',/(?!)/,'일흔두 번째 인장 잔류체',false];
// R1794 기억 운반거미(dist01·결전의 날): 2D 원화와 같은 새장 거미. 옛 r1316:carrier 대신.
TABLE.memoryCarrier=['assets/r1794/dist01-memory-carrier.glb',/(?!)/,'기억 운반거미',false];
// R1797 주사실 감시환각(ep1a09): 2D 원화와 같은 떠다니는 붕대 천 몸. 옛 r1316:nurse(두 발로 선 간호사) 대신.
TABLE.clothWatcher=['assets/r1797/ep1a09-injection-watcher.glb',/(?!)/,'주사실 감시환각',false];
// R1798 갈망의 약병핵(ep1a09): 2D 원화와 같은, 약병 셋을 진 두건 쓴 짐꾼. 옛 r1316:vial(병 하나짜리 몸) 대신.
TABLE.vialCarrier=['assets/r1798/ep1a09-vial-carrier.glb',/(?!)/,'갈망의 약병핵',false];
// R1800 거짓천국 근위천사(ep1a11): 2D 원화와 같은, 흰 가면에 손으로 된 날개를 단 두건 천사. 옛 r1317:guard(흰 갑옷 천사) 대신.
TABLE.sentryAngel=['assets/r1800/ep1a11-false-heaven-sentry.glb',/(?!)/,'거짓천국 근위천사',false];
// R1802~: 새 일반 몹은 여기 한 줄이면 된다 — 파일, 게임 이름, 크기를 재는 2D 원화(size), 눈높이(eye, 도), 옆에서 카메라 쪽으로 돌려세우기(turn, 도), 닿는 순간(strike, 없으면 .5).
//  옛 3D 가 있으면 그 오버레이의 OWN 표에, 켜는 목록은 mob3d-master-r1396 의 EXTRA 에 적는다(tools/mob3d/wire.py 가 모두 붙여 준다). 공용 검사는 qa/mob3d/lib.cjs.
const NEW3D={
 signalOrb:{glb:'assets/r1802/ep1b01-black-thread-signal.glb',name:'검은 실의 외부 신호',size:/058-ep1b01-black-thread-signal/,eye:12,turn:50},// R1802 ep1b01
 coatRestrainer:{glb:'assets/mob3d/r3813-white-coat-restrainer.glb',name:'백의 구속자',size:/209-white-coat-restrainer/,eye:12,turn:50},// R3813 거리장으로 새로 지음
 namelessDread:{glb:'assets/r2001/ep1b01-nameless-dread.glb',name:'이름 없던 공포',size:/060-ep1b01-nameless-dread/,eye:12,turn:25,px:200},// R2001 ep1b01
 moldSack:{glb:'assets/r2002/ep1b02-mold-waste-sack.glb',name:'곰팡이와 오물 봉투',size:/062-ep1b02-mold-waste-sack/,eye:12,turn:25},// R2002 ep1b02
 kilnStomach:{glb:'assets/r2008/ep1b04-living-stomach.glb',name:'살아 있는 거대한 위장',size:/066-ep1b04-living-stomach/,eye:12,turn:45,px:176},// R2008 ep1b04
 scoutDrone:{glb:'assets/r2031/u201-war-memory-scout-drone.glb',name:'전쟁기억 정찰드론',size:/087-u201-war-memory-scout-drone/,eye:12,turn:40,px:216},// R2031 u201
 mechSpiderNew:{glb:'assets/r2034/u202-mechanized-oblivion-spider.glb',name:'기계화 망각거미',size:/090-u202-mechanized-oblivion-spider-1/,eye:12,turn:28,px:180},// R2034 u202
 prisonEcho:{glb:'assets/r2036/u202-prison-echo-knight.glb',name:'감옥 공명기사',size:/092-u202-prison-echo-knight/,eye:12,turn:16,px:215,rim:true},// R2036 u202
 adoptedEcho:{glb:'assets/r2046/u206-adopted-memory-remnant.glb',name:'입양기억 청람잔영',size:/095-u206-adopted-memory-blue-remnant/,eye:12,turn:42,px:208,rim:true,mirror:true,paint:'assets/r3952/u206-blue-remnant-paint.webp'},// R2046 u206 · R3953 원화의 남빛
 envyHusk:{glb:'assets/r2004/ep1b03-envy-wraith-r3480.glb',name:'질투로 얼룩진 망령',size:/064-ep1b03-envy-wraith/,eye:12,turn:12,px:188},// R3480 둥근 몸(전: R2004) ep1b03
 serpentUmbra:{glb:'assets/r2005/ep1b03-long-snake-shadow.glb',name:'긴 뱀의 그림자',size:/063-ep1b03-long-snake-shadow/,eye:12,turn:25,px:200,rim:true},// R2005 ep1b03
 lamentShroud:{glb:'assets/r2006/ep1b03-lament-phantom.glb',name:'추녀의 한탄',size:/065-ep1b03-lament-phantom/,eye:12,turn:25,px:200},// R2006 ep1b03
 bileCrescent:{glb:'assets/r2009/ep1b04-black-digestive-fluid.glb',name:'끓어오르는 검은 소화액',size:/068-ep1b04-black-digestive-fluid/,eye:12,turn:25,px:200},// R2009 ep1b04
 heelBlade:{glb:'assets/r2011/ep1b05-crimson-heel-blade.glb',name:'붉은 하이힐 칼날',paint:'assets/r3952/ep1b05-red-heel-paint.webp',/* R3952 검은 가죽 → 진홍 */size:/069-ep1b05-crimson-heel-blades/,eye:12,turn:25,px:200},// R2011 ep1b05
 lipstickSlug:{glb:'assets/r2012/ep1b05-lipstick-bullet.glb',name:'공중을 가르는 립스틱 탄환',size:/071-ep1b05-lipstick-bullet/,eye:12,turn:25,px:200},// R2012 ep1b05
 hexSubject:{glb:'assets/r2025/ep1b08-hexagram-subject-modern-r2782.glb',name:'육망성의 흑마술 실험체',size:/083-ep1b08-hexagram-black-magic-subject/,eye:12,turn:12,px:200},// R2025·R2782 ep1b08 현대 차림
 warHoundNew:{glb:'assets/r2032/u201-war-machine-hound.glb',name:'전쟁기계사냥개',size:/088-u201-war-machine-hound/,eye:12,turn:28,px:216,rim:true},// R2032 u201
 sealLock:{glb:'assets/r2035/u202-obedience-seal-lock.glb',name:'복종 봉인구',size:/091-u202-obedience-seal-orb/,eye:12,turn:40,px:180,rim:true},// R2035 u202
 trenchEcho:{glb:'assets/r2033/u201-trench-echo-knight.glb',name:'참호 공명기사',size:/089-u201-trench-echo-knight/,eye:12,turn:34,px:190,rim:true},// R2033 u201
 mercyJar:{glb:'assets/r2037/u202-false-mercy-collector.glb',name:'가짜 자비 수집가',size:/u2-false-mercy-collector-walk-d1/,eye:14,turn:36,px:206,rim:true},// R2037 u202
 mechWatchSpider:{glb:'assets/r2040/u204-mech-threshold-watch-spider.glb',name:'기계화 문턱 관측거미',size:/218-threshold-observer-spider/,eye:12,turn:28,px:222,rim:true},// R2040 u204
 gate27:{glb:'assets/mob3d/r2797-time-gatekeeper-27.glb',name:'시간수문장 27',size:/154-kair08-time-gatekeeper-27/,eye:12},// R2797(부조 → 입체) kair08
 movingTrash:{glb:'assets/mob3d/r3841-ep1b02-moving-trash.glb',name:'살아 움직이는 쓰레기들',size:/061-ep1b02-moving-trash/,eye:12,turn:22,px:185,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3841 거리장으로 새로 지음(앞 판 R2003) ep1b02
 dogWolf:{glb:'assets/mob3d/r2021-ep1b07-dog-and-wolf-hour.glb',name:'개와 늑대의 시간',size:/079-ep1b07-dog-and-wolf-hour/,eye:12,turn:25,px:200},// R2021 ep1b07
 relief119:{glb:'assets/mob3d/r1988-mechanized-prison-knight.glb',name:'기계화 감옥 공명기사',size:/15-mechanized-prison-knight/,eye:12,card:true},// R1988 kair07
 relief150:{glb:'assets/mob3d/r2817-kair03-timecore-order-wave-5.glb',name:'시간핵의 명령 파동',size:/107-kair03-timecore-order-wave-5/,eye:12,turn:40,twins:{'105-kair03-timecore':'relief150a','106-kair03-timecore':'relief150b'},also:['시간핵의 명령 잔류']},// R2817(다시 지음)
 relief152:{glb:'assets/mob3d/r3816-wall-erosion-seal-soldier.glb',name:'성벽 침식 봉인병',size:/108-hando01-wall-erosion-seal-soldier/,eye:12,turn:50},// R3816 거리장으로 새로 지음
 relief153:{glb:'assets/mob3d/r2818-hando01-nightmare-scout.glb',name:'악몽 정찰체',size:/110-hando01-nightmare-scout/,eye:12,turn:40},// R2818(다시 지음)
 relief154:{glb:'assets/mob3d/r2811-hando02-collapse-line-sentry.glb',name:'붕괴선 파수병',size:/112-hando02-collapse-line-sentry/,eye:12,turn:35},// R2811(부조 → 입체) hando02
 relief155:{glb:'assets/mob3d/r3851-hando02-memory-excision-linker.glb',name:'기억절제 연결자',size:/111-hando02-memory-excision-linker/,eye:12,turn:48,rim:{color:0x15131a,width:.018,opacity:.92,pale:false}},// R3851 새로 지음(앞 판 R2819)
 relief156:{glb:'assets/mob3d/r2801-hando02-nameless-sword-trace.glb',name:'무명 검흔',size:/113-hando02-nameless-sword-trace/,eye:12,turn:50},// R2801(다시 지음)
 relief158:{glb:'assets/mob3d/r3833-shadow-without-white.glb',name:'백은 없는 그림자',size:/03-shadow-without-white/,eye:12,turn:45,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3833 거리장으로 새로 지음(앞 판 R2815)
 relief159:{glb:'assets/mob3d/r3829-rain-crosswalk-echo.glb',name:'빗속 횡단보도의 기억 잔향',size:/115-murder01-rain-crosswalk-echo-1/,eye:12,turn:45,rim:{color:0x15131a,width:.034,opacity:.92,pale:false},also:['끊어진 통화의 인과 잔향']},// R3829 거리장으로 새로 지음(앞 판 R2819)
 relief161:{glb:'assets/mob3d/r2817-murder02-erased-cctv-echo-1.glb',name:'지워진 CCTV 기록의 잔향',size:/116-murder02-erased-cctv-echo-1/,eye:12,turn:40},// R2817(다시 지음)
 relief162:{glb:'assets/mob3d/r3827-saebit-hotel-fire-echo.glb',name:'새빛호텔 화재 기록의 잔향',size:/11-saebit-hotel-fire-echo/,eye:12,turn:50,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3827 거리장으로 새로 지음(앞 판 R2815)
 relief163:{glb:'assets/mob3d/r2821-vacancy-mark-remnant.glb',name:'공실 표기 잔재',size:/117-murder04-vacancy-mark-remnant/,eye:12,turn:40},// R2821(다시 지음)
 relief164:{glb:'assets/mob3d/r2818-murder04-unsubmitted-sentence.glb',name:'제출되지 못한 문장',size:/118-murder04-unsubmitted-sentence/,eye:12,turn:50},// R2818(다시 지음)
 relief165:{glb:'assets/mob3d/r3850-murder04-concealed-record-link.glb',name:'은폐기록 연결체',size:/119-murder04-concealed-record-link/,eye:12,turn:50,px:190,rim:{color:0x15131a,width:.014,opacity:.92,pale:false}},// R3850 새로 지음(앞 판 R2802)
 relief166:{glb:'assets/mob3d/r3826-rooftop-memory-echo.glb',name:'옥상으로 돌아온 기억 잔향',size:/120-murder03-rooftop-memory-echo-1/,eye:12,turn:50,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3826 거리장으로 새로 지음(앞 판 R2815)
 relief167:{glb:'assets/mob3d/r3828-repeated-fall-causality-echo.glb',name:'반복된 추락의 인과 잔향',size:/12-repeated-fall-causality-echo/,eye:12,turn:35,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3828 거리장으로 새로 지음(앞 판 R2815)
 relief171:{glb:'assets/mob3d/r2817-mechanized-obedience-seal-orb.glb',name:'기계화 복종 봉인구',size:/16-mechanized-obedience-seal-orb/,eye:12,turn:50},// R2817(다시 지음)
 relief175:{glb:'assets/mob3d/r3825-mercy-corrector.glb',name:'기계화 제8단계 자비 교정관',size:/17-mechanized-stage8-mercy-corrector/,eye:12,turn:50,ground:true,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3825 거리장으로 새로 지음(앞 판 R2815)
 relief190:{glb:'assets/mob3d/r3830-root-spilled-afterimage.glb',name:'뿌리에서 쏟아진 잔영',size:/02-root-spilled-afterimage/,eye:12,turn:50,rim:{color:0x15131a,width:.034,opacity:.92,pale:false},ground:true,samong:true},// R3830 거리장으로 새로 지음(앞 판 R2817)
 relief193:{glb:'assets/mob3d/r3839-patched-rag-golem.glb',name:'기운 누더기 골렘',size:/17-patched-rag-golem/,eye:12,turn:45,samong:true,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3839 거리장으로 새로 지음(앞 판 R2812)
 relief199:{glb:'assets/mob3d/r2235-faceless-student.glb',name:'얼굴 없는 학생',size:/21-faceless-student/,eye:12,card:true,samong:true},// R2235 ep1a09
 relief200:{glb:'assets/mob3d/r3852-chalk-escaped-writing.glb',name:'칠판을 벗어난 글씨',size:/03-chalk-escaped-writing/,eye:12,turn:40,samong:true,rim:{color:0x15131a,width:.020,opacity:.92,pale:false}},// R3852 새로 지음(앞 판 R2802)
 relief203:{glb:'assets/mob3d/r3824-re-raised-challenger.glb',name:'다시 일으켜 세워진 도전자',size:/18-re-raised-challenger/,eye:12,turn:50,samong:true},// R3824 거리장으로 새로 지음(앞 판 R2808)
 relief205:{glb:'assets/mob3d/r3810-rule-keeping-mannequin.glb',name:'규칙을 어기지 않는 마네킹',size:/20-rule-keeping-mannequin/,eye:12,turn:50,ground:true,rim:{color:0x15131a,width:.026,opacity:.92,pale:false},samong:true},// R3810(새로 빚음, 앞 판 R2238) ep1b08
 relief207:{glb:'assets/mob3d/r3818-applause-stand-afterimage.glb',name:'박수치는 객석의 잔영',size:/25-applause-stand-afterimage/,eye:12,turn:50,samong:true},// R3818 거리장으로 새로 지음(앞 판 R2815)
 relief208:{glb:'assets/mob3d/r3817-insomnia-faceless-patient.glb',name:'불면병동 무안 환자',size:/24-insomnia-faceless-patient/,eye:12,turn:50,samong:true,rim:{color:0x15131a,width:.042,opacity:.92,pale:false}},// R3817 거리장으로 새로 지음(앞 판 R2805)
 relief220:{glb:'assets/mob3d/r3821-alien-invader.glb',name:'외계 침공군',size:/05-alien-invader/,eye:12,turn:50,samong:true},// R3821 거리장으로 새로 지음(앞 판 R2808)
 relief227:{glb:'assets/mob3d/r2820-bomb-memory-cyber-hound.glb',name:'폭격기억 사이보그 사냥개',size:/20-bomb-memory-cyber-hound/,eye:12,turn:25,samong:true},// R2820(다시 지음)
 relief231:{glb:'assets/mob3d/r2815-red-correction-mark.glb',name:'붉은 교정 표시',size:/15-red-correction-mark/,eye:12,px:205,turn:40,samong:true},// R2815(다시 지음)
 relief233:{glb:'assets/mob3d/r3853-late-footsteps.glb',name:'정해진 시각에 도착하지 못한 발자국',size:/06-late-footsteps/,eye:12,turn:30,samong:true,rim:{color:0x15131a,width:.016,opacity:.92,pale:false}},// R3853 새로 지음(앞 판 R2244)
 relief235:{glb:'assets/mob3d/r2820-stand-gaze.glb',name:'관람석의 시선',size:/07-stand-gaze/,eye:12,turn:30,samong:true},// R2820(다시 지음)
 relief238:{glb:'assets/mob3d/r2815-torn-photo-wraith.glb',name:'찢어진 사진의 망령',size:/08-torn-photo-wraith/,eye:12,turn:35,samong:true},// R2815(다시 지음)
 relief239:{glb:'assets/mob3d/r3812-ending-splice.glb',name:'결말 접합체',size:/11-ending-splice/,eye:12,turn:50,samong:true},// R3812(새로 빚음, 앞 판 R2815)
 relief240:{glb:'assets/mob3d/r2820-city-eating-endings.glb',name:'서로의 결말을 먹는 도시',size:/10-city-eating-endings/,eye:12,turn:30,samong:true},// R2820(다시 지음)
 relief241:{glb:'assets/mob3d/r2821-next-seat-shot.glb',name:'다음 자리를 노리는 사격',size:/16-next-seat-shot/,eye:12,turn:40,samong:true},// R2821(다시 지음)
 relief246:{glb:'assets/mob3d/r2801-paper-figure.glb',name:'종이 형상',size:/22-paper-figure/,eye:12,samong:true},// R2801(다시 지음)
 relief249:{glb:'assets/mob3d/r2820-sealed-names.glb',name:'막힌 이름들',size:/12-sealed-names/,eye:12,turn:35,samong:true},// R2820(다시 지음)
 relief252:{glb:'assets/mob3d/r2821-wall-clockhand-wreck.glb',name:'성벽과 시곗바늘의 잔해',size:/13-wall-clockhand-wreck/,eye:12,turn:35,samong:true},// R2821(다시 지음)
 relief150a:{glb:'assets/mob3d/r2815-kair03-timecore-order-wave-1.glb',name:'시간핵의 명령 파동 1',size:/105-kair03-timecore-order-wave-1/,eye:12,turn:45},// R2815(다시 지음)
 relief150b:{glb:'assets/mob3d/r2818-kair03-timecore-order-wave-3.glb',name:'시간핵의 명령 파동 3',size:/106-kair03-timecore-order-wave-3/,eye:12,turn:40},// R2818(다시 지음)
 pursuerAngel:{glb:'assets/mob3d/r2786-dist03-violet-pursuer-angel.glb',name:'보라검 추격천사',size:/04-violet-blade-pursuer-angel/,eye:12,turn:28},// R2786 입체 · R1803 dist03
 bucklerComrade:{glb:'assets/mob3d/r2785-dist04-revived-buckler-comrade.glb',name:'되살아난 방패동료',size:/23-revived-buckler-comrade/,eye:12,turn:28},// R2785(R1804) dist04
 namelessComrade:{glb:'assets/mob3d/r2783-dist04-nameless-comrade.glb',name:'이름 잃은 전우',size:/05-nameless-comrade/,eye:12,turn:28},// R2783 입체 · R1805 dist04
 wardenKnight:{glb:'assets/mob3d/r2783-dist04-revived-warden-knight.glb',name:'되살아난 수호기사',size:/201-revived-warden-knight/,eye:12,turn:28},// R2783 입체 · R1961 dist04
 pillarCaster:{glb:'assets/mob3d/r2783-dist05-black-pillar-spellcaster.glb',name:'검은기둥 주문사',size:/06-black-pillar-spellcaster/,eye:12,turn:28},// R2783 입체 · R1962 dist05
 infectedMedic:{glb:'assets/mob3d/r3822-quarantine-infected-medic.glb',name:'격리실 감염 의료인',size:/208-quarantine-infected-medic/,eye:12,turn:50,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3822 거리장으로 새로 지음(앞 판 R2786) ep1a08
 corridorScream:{glb:'assets/mob3d/r2786-ep1a08-corridor-scream.glb',name:'복도 비명잔영',size:/214-corridor-scream/,eye:12,turn:28},// R2786 입체 · R1965 ep1a08
 lampAngel:{glb:'assets/mob3d/r2786-ep1a08-disinfection-lamp-angel.glb',name:'소독등 타락천사',size:/13-disinfection-lamp-fallen-angel/,eye:12,turn:28},// R2786 입체 · R1966 ep1a08
 pilgrimDemon:{glb:'assets/mob3d/r2784-dist05-summoning-pilgrim-demon.glb',name:'소환진 순례악마',size:/204-summoning-pilgrim-demon/,eye:12,turn:28},// R2784(R1967 부조 → 입체) dist05
 prideMask:{glb:'assets/mob3d/r2784-ep1a10-white-mask-of-pride.glb',name:'오만의 흰 가면',size:/14-white-mask-of-pride/,eye:12,turn:44},// R2784(R1970 부조 → 입체) ep1a10
 glassWraith2:{glb:'assets/mob3d/r3480-ep1a09-glass-wraith.glb',name:'유리 망령',size:/07-glass-wraith/,eye:12,turn:12},// R3480 둥근 몸(전: R2783) ep1a09
 circleAngel:{glb:'assets/mob3d/r3480-dist06-summoning-fallen-angel.glb',name:'소환진 타락천사',size:/206-summoning-fallen-angel/,eye:12,turn:12,px:190},// R3480 둥근 몸(전: R2783) dist06
 pillarGargoyle:{glb:'assets/mob3d/r3832-black-pillar-gargoyle.glb',name:'검은기둥 가고일 수호자',size:/203-black-pillar-gargoyle-b/,eye:12,turn:45,rim:{color:0x15131a,width:.034,opacity:.92,pale:false},twins:{'202-black-pillar-gargoyle-a':'pillarGargoyleBeast'}},// R3832 거리장으로 새로 지음(앞 판 R1974 부조) dist05
 pillarGargoyleBeast:{glb:'assets/mob3d/r2812-dist05-black-pillar-gargoyle-beast.glb',name:'검은기둥 가고일 수호자 2',size:/202-black-pillar-gargoyle-a/,eye:12,turn:45,px:205},// R2812 dist05(같은 이름의 네발 원화)
 stabilizer:{glb:'assets/mob3d/r3834-stabilization-enforcer.glb',name:'안정화 집행체',size:/210-stabilization-enforcer/,eye:12,turn:45,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3834 거리장으로 새로 지음(앞 판 R2784) ep1a08
 fallenGuard:{glb:'assets/mob3d/r2786-ep1a09b-fallen-guard.glb',name:'쓰러진 수호병',size:/211-fallen-sentinel\//,eye:12,turn:28},// R2786(R1983 부조 → 입체) ep1a09b
 fallenSentinel:{glb:'assets/mob3d/r1968-dist03-fallen-sentinel.glb',name:'중간보스 · 쓰러진 수호병',size:/212-fallen-sentinel-mid/,eye:12,card:true},// R1968 ep1a09b(같은 이름의 일반 몹과 그림이 다름)
 gate07:{glb:'assets/mob3d/r2807-kair05-time-gatekeeper-07.glb',name:'시간수문장 07',size:/130-kair05-time-gatekeeper-07/,eye:12,turn:40},// R2807(원화 조각을 둘러 지음)
 facelessClapper:{glb:'assets/mob3d/r2785-ep1b05-faceless-applause.glb',name:'얼굴 없는 남자의 박수',size:/070-ep1b05-faceless-mans-applause/,eye:12,turn:25,px:200},// R2785(R2010) ep1b05
 stitchedFox:{glb:'assets/mob3d/r2785-ep1b06-stuffed-fox-demon.glb',name:'박제된 여우의 악마',size:/072-ep1b06-stuffed-fox-demon/,eye:12,turn:25,px:200},// R2785(R2014) ep1b06
 allBacksCoin:{glb:'assets/mob3d/r2787-ep1b06-all-backs-coin.glb',name:'모든 면이 뒷면인 동전',size:/074-ep1b06-all-backs-coin/,eye:12,turn:45,px:186},// R2787 입체 · R2015 ep1b06
 spikeCandy:{glb:'assets/mob3d/r2791-ep1b06b-hedgehog-spike-candy.glb',name:'고슴도치 가시 사탕',size:/076-ep1b06b-hedgehog-spike-candy/,eye:12,turn:50,px:200},// R2791 R2785(R2016) ep1b06b
 blizzardFox:{glb:'assets/mob3d/r2785-ep1b06b-blizzard-fox-demon.glb',name:'눈보라 속 여우 악마',size:/075-ep1b06b-blizzard-fox-demon/,eye:12,turn:25,px:216},// R2785(R2017) ep1b06b
 oldYoyo:{glb:'assets/mob3d/r2785-ep1b06b-old-toy-yoyo.glb',name:'낡은 장난감 요요',size:/077-ep1b06b-old-toy-yoyo/,eye:12,turn:45,px:224},// R2785(R2018) ep1b06b
 emberWolf:{glb:'assets/mob3d/r2791-ep1b07-wolf-in-flames.glb',name:'불길 속의 늑대',size:/078-ep1b07-wolf-in-flames/,eye:12,turn:25,px:200},// R2791 R2785(R2019) ep1b07
 emberDragon:{glb:'assets/mob3d/r2785-ep1b07-dragon-in-flames.glb',name:'불길 속의 용',size:/080-ep1b07-dragon-in-flames/,eye:12,turn:25,px:200,paint:'assets/r3952/ep1b07-flame-dragon-paint.webp'},// R2785(R2020) ep1b07 · R3953 비늘 틈 불씨
 electrodeWarden:{glb:'assets/mob3d/r2787-ep1b08-electrode-warden-knight.glb',name:'전극기계수호기사',size:/081-ep1b08-electrode-warden-knight/,eye:12,turn:25},// R2787 입체 · R2023 ep1b08
 springWalker:{glb:'assets/mob3d/r2787-ep1b09-walking-small-robot.glb',name:'걸어다니는 소형 로봇',size:/086-ep1b09-walking-small-robot/,eye:12,turn:25,px:220},// R2787 입체 · R2027 ep1b09
 snowLurker:{glb:'assets/mob3d/r2787-ep1b09-snowfield-lurking-walker.glb',name:'설원 잠복 보행기',size:/084-ep1b09-snowfield-lurking-walker/,eye:12,turn:25},// R2787 입체 · R2028 ep1b09
 clockworkScavenger:{glb:'assets/mob3d/r3831-clockwork-scavenger.glb',name:'태엽 수집자',size:/08-clockwork-scavenger/,eye:12,turn:20,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3831 거리장으로 새로 지음(앞 판 R2029 부조) ep1b09
 memoryLinker:{glb:'assets/mob3d/r2787-u206-memory-migration-linker.glb',name:'기계화 기억이주 연결자',size:/093-u206-memory-migration-linker/,eye:12,turn:25,rim:true},// R2787 입체 · R2044 u206
 meadowSlime:{glb:'assets/mob3d/r2791-last304-meadow-slime.glb',name:'중립초원 슬라임',size:/099-last304-meadow-slime/,eye:12,turn:44,px:166,rim:true},// R2791 R2788 입체 · R2050 last304
 meadowWolf:{glb:'assets/mob3d/r2788-last304-meadow-wolf.glb',name:'중립초원 늑대',size:/100-last304-meadow-wolf/,eye:12,turn:36,px:200,rim:true,line:0x5a5040},// R2788 입체 · R2051 last304
 roseDewNew:{glb:'assets/mob3d/r2791-last304-rose-dew-slime.glb',name:'장미이슬 슬라임',size:/101-last304-rose-dew-slime/,eye:12,turn:30,px:200,rim:true},// R2791 R2788 입체 · R2052 last304
 forestGoblinNew:{glb:'assets/mob3d/r2788-last305-forest-goblin.glb',name:'숲 고블린',size:/102-last305-forest-goblin/,eye:12,turn:34,px:200,rim:true,line:0x35261c},// R2788 입체 · R2053 last305
 fluteGoblinNew:{glb:'assets/mob3d/r2788-last305-flute-goblin.glb',name:'피리 고블린',size:/103-last305-flute-goblin/,eye:12,turn:34,px:200,rim:true},// R2788 입체 · R2054 last305
 verdictSeal:{glb:'assets/mob3d/r2789-cult06-superego-verdict-seal.glb',name:'SUPER EGO 판결인장',size:/19-superego-verdict-seal/,eye:12,turn:25,px:200,line:0x37343a,rim:true},// R2789 입체 · R2254 cult06
 guiltCrystal:{glb:'assets/mob3d/r2789-cult06-guilt-compression-crystal.glb',name:'죄책감 압축결정',size:/21-guilt-compression-crystal/,eye:12,turn:25,px:200},// R2789 입체 · R2256 cult06
 egoBinder:{glb:'assets/mob3d/r2791-cult03-ego-binding-connector.glb',name:'EGO 구속 연결자',size:/09-ego-binding-connector/,eye:12,turn:28,px:200},// R2791 R2789 입체 · R2257 cult03
 incisionCrystal:{glb:'assets/mob3d/r2789-cult03-superego-incision-crystal.glb',name:'SUPER EGO 절개결정',size:/10-superego-incision-crystal/,eye:12,turn:25,px:200},// R2789 입체 · R2258 cult03
 idSlime:{glb:'assets/mob3d/r2789-cult03-id-residue-slime.glb',name:'ID 잔류 점액체',size:/11-id-residue-slime/,eye:12,turn:28,px:200,rim:true},// R2789 입체 · R2259 cult03
 chipKeeper:{glb:'assets/mob3d/r2789-cult04-summoning-seat-chip-keeper.glb',name:'소환좌 칩 수호체',size:/12-summoning-seat-chip-keeper/,eye:12,turn:28,px:170,line:0x3a2c2a,rim:true},// R2789 입체 · R2260 cult04
 armageddonCalc:{glb:'assets/mob3d/r2789-cult04-armageddon-calc-crystal.glb',name:'아마겟돈 계산결정',size:/13-armageddon-calc-crystal/,eye:12,turn:25,px:215},// R2789 입체 · R2261 cult04
 gourmetScrap:{glb:'assets/r2007/ep1b04-discarded-ingredients.glb',name:'버려진 최고급 식재료',size:/067-ep1b04-discarded-ingredients/,eye:12,turn:25,px:200},// R2007 ep1b04
 banknoteBlade:{glb:'assets/r2013/ep1b06-banknote-blade.glb',name:'칼날이 된 지폐',size:/073-ep1b06-banknote-blade/,eye:12,turn:25,px:200},// R2013 ep1b06
 cursedSpearCoat:{glb:'assets/r2024/ep1b08-warlock-cursed-spear.glb',name:'흑마법사의 저주창',size:/082-ep1b08-warlock-cursed-spear/,eye:12,turn:25,px:200},// R2024 ep1b08
 mechBlueEcho:{glb:'assets/r2038/u204-mech-first-blue-remnant.glb',name:'기계화 첫 기억 청람잔영',size:/r2187\/mech-first-blue-remnant/,eye:12,turn:36,px:208,rim:true},// R2038 u204
 mechVoidShell:{glb:'assets/r2039/u204-mech-memory-void-shell.glb',name:'기계화 기억 공백 망령',size:/b92-mech-void-wraith/,eye:12,turn:50,px:222,rim:true},// R2039 u204
 abuseVoidRing:{glb:'assets/r2041/u205-abuse-record-void.glb',name:'학대기록 공허체',size:/u205-e1-new/,eye:12,turn:44,px:168,rim:true},// R2041 u205
 overseerHound:{glb:'assets/r2042/u205-overseer-tracker-hound.glb',name:'관리자 추적견',size:/u205-e2-new/,eye:12,turn:22,px:198,rim:true},// R2042 u205
 denialRemnant:{glb:'assets/r1969/ep1a10-denial-remnant.glb',name:'부정의 잔영',size:/213-denial-remnant/,eye:12,turn:28},// R1969 ep1a10
 superegoEroded:{glb:'assets/r1972/ep1a11-superego-eroded.glb',name:'초자아 잠식체',size:/216-superego-eroded/,eye:12,turn:48},// R1972 ep1a11
 swampTracker:{glb:'assets/r1977/dist02-swamp-root-stalker.glb',name:'늪 뿌리 추적자',size:/swamp-root-stalker/,eye:12,turn:28},// R1977 dist02
 refusalMask:{glb:'assets/r1978/ep1a11-treatment-refusal-mask.glb',name:'치료거부의 가면',size:/treatment-refusal-mask/,eye:12,turn:45},// R1978 ep1a11
 reelCollector:{glb:'assets/r2043/u205-reverse-record-collector.glb',name:'역전기록 수집가',size:/u205-e3-new/,eye:12,turn:42,px:200,rim:true,mirror:true},// R2043 u205
 tuningCaster:{glb:'assets/r2045/u206-mechanized-tuning-caster.glb',name:'기계화 공명술사',size:/094-u206-mechanized-tuning-caster/,eye:12,turn:38,px:200,rim:true,mirror:true},// R2045 u206
 portalFrame:{glb:'assets/r2047/u203-portal-blue-remnant.glb',name:'이동문 청람잔영',size:/096-u203-portal-blue-remnant/,eye:12,turn:28,mirror:true,open:58,px:200,rim:true},// R2047 u203
 portalWraith:{glb:'assets/r2048/u203-portal-void-remnant.glb',name:'이동문 공허잔영',size:/097-u203-portal-void-remnant/,eye:12,turn:42,px:200,rim:true},// R2048 u203
 gateKnightNew:{glb:'assets/r2049/u203-final-gate-echo-knight.glb',name:'최종문 공명기사',size:/098-u203-final-gate-echo-knight/,eye:12,turn:20,px:200,rim:true},// R2049 u203
 wrathHound:{glb:'assets/r2022/ep1b07-wrath-hound.glb',name:'분노의 사냥개',size:/wrath-hound-v1/,eye:12,turn:25,mirror:true,open:36,px:200},// R2022 ep1b07
 steelJawHound:{glb:'assets/r2026/ep1b09-steel-jaw-cyborg-dog.glb',name:'강철 턱의 사이보그 개',size:/085-ep1b09-steel-jaw-cyborg-dog/,eye:12,turn:25,px:200},// R2026 ep1b09
 cultureEngineer:{glb:'assets/r2284/s06-culture-engineer.glb',name:'배양 공병',size:/dys-engineer-v2/,eye:12,turn:14,px:160,samong:true,rim:true},// R2284 sz115-S06
 bulwarkCharger:{glb:'assets/r2283/s06-bulwark-charger.glb',name:'방벽 돌진체',size:/dys-bulwark-v2/,eye:12,turn:14,px:160,samong:true,rim:true},// R2283 sz115-S06
 membraneRaider:{glb:'assets/r2282/s06-membrane-raider.glb',name:'막익 급습체',size:/dys-membrane-v1/,eye:12,turn:14,px:229,samong:true,rim:true},// R2282 sz115-S06
 samStitchDoll:{glb:'assets/mob3d/r2790-samong-stitched-button-doll.glb',name:'꿰맨 아기 인형',size:/prop-doll/,eye:13,turn:40,line:0x2c211c,rim:true,samong:true},// R2790 입체 · R2266 사몽 S-01
 tramPassenger:{glb:'assets/r2277/s05-tram-passenger.glb',name:'물감 철로의 유령 승객',size:/tram-passenger/,eye:12,turn:14,px:200,samong:true,rim:true},// R2277 sz115-S05
 unionCrystal:{glb:'assets/r2193/c102-e2-union-frequency-crystal.glb',name:'합일 주파수 결정',size:/06-union-frequency-crystal/,eye:12,turn:28,px:200,rim:true},// R2193 cult02
 biomechNightmare:{glb:'assets/r2196/c105-e2-biomech-nightmare.glb',name:'생체기계 악몽',size:/16-biomech-nightmare/,eye:12,turn:28,px:200,rim:true},// R2196 cult05
 instinctCrystal:{glb:'assets/r2197/c105-e3-instinct-extraction-crystal.glb',name:'본능 추출 결정',size:/17-instinct-extraction-crystal/,eye:12,turn:28,px:200,rim:true},// R2197 cult05
 synapseSlime:{glb:'assets/r2194/c102-e3-overheated-synapse-slime.glb',name:'과열 시냅스 점액체',size:/overheated-synapse-slime/,eye:12,turn:28,px:200,rim:true},// R2194 cult02
 cultureSlime:{glb:'assets/r2195/c105-e1-id-culture-slime.glb',name:'ID 배양 점액체',size:/id-culture-slime/,eye:12,turn:28,px:200,rim:true},// R2195 cult05
 herbWifeNew:{glb:'assets/mob3d/r2055-last302-herb-wife.glb',name:'잠식된 약방 아낙',size:/villagers\/herbwife-/,eye:12,turn:40,px:268,rim:true,mirror:true},// R2055 last302
 fisherNew:{glb:'assets/mob3d/r2056-last302-fisher.glb',name:'잠식된 어부',size:/villagers\/fisher-/,eye:12,turn:40,px:268,rim:true,mirror:true},// R2056 last302
 sobokNew:{glb:'assets/mob3d/r2057-last302-white-maiden.glb',name:'잠식된 소복 처녀',size:/villagers\/sobok-/,eye:12,turn:40,px:268,rim:true,mirror:true,line:0x5f606c},// R2057 last302
 insomniaFog:{glb:'assets/mob3d/r2058-last303-insomnia-fog-remnant.glb',name:'불면귀의 안개 잔영',size:/10-insomnia-fog-remnant/,eye:12,turn:40,px:210,rim:true,mirror:true},// R2058 last303
 hellgateSentry:{glb:'assets/mob3d/r3838-dist06-hellgate-sentry.glb',name:'지옥문 파수악마',size:/205-hellgate-sentry-demon/,eye:12,turn:40,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3838 거리장으로 새로 지음(앞 판 R1975) dist06
 marketSuspect:{glb:'assets/mob3d/r1979-ep1a10-blackmarket-dealer.glb',name:'암시장의 수상한 자',size:/mobs\/blackmarket-/,eye:12,turn:40},// R1979 ep1a10
 gate20:{glb:'assets/mob3d/r2816-kair07-time-gatekeeper-20.glb',name:'시간수문장 20',size:/146-kair07-time-gatekeeper-20/,eye:12,turn:40},// R2816(다시 지음)
 gate21:{glb:'assets/mob3d/r2816-kair07-time-gatekeeper-21.glb',name:'시간수문장 21',size:/147-kair07-time-gatekeeper-21/,eye:12,turn:40},// R2816(다시 지음)
 gate24:{glb:'assets/mob3d/r2816-kair07-time-gatekeeper-24.glb',name:'시간수문장 24',size:/150-kair07-time-gatekeeper-24/,eye:12,turn:40},// R2816(다시 지음)
 gate26:{glb:'assets/mob3d/r3843-kair08-time-gatekeeper-26.glb',name:'시간수문장 26',size:/153-kair08-time-gatekeeper-26/,eye:12,turn:40,rim:{color:0x15131a,width:.026,opacity:.92,pale:false}},// R3843 똬리 튼 뱀으로 새로 지음(앞 판 R2793)
 gate28:{glb:'assets/mob3d/r3844-kair08-time-gatekeeper-28.glb',name:'시간수문장 28',size:/155-kair08-time-gatekeeper-28/,eye:12,turn:40,rim:{color:0x15131a,width:.015,opacity:.92,pale:false}},// R3844 새로 지음(앞 판 R2801)
 gate29:{glb:'assets/mob3d/r2816-kair08-time-gatekeeper-29.glb',name:'시간수문장 29',size:/156-kair08-time-gatekeeper-29/,eye:12,turn:45},// R2816(다시 지음)
 gate30:{glb:'assets/mob3d/r3845-kair08-time-gatekeeper-30.glb',name:'시간수문장 30',size:/157-kair08-time-gatekeeper-30/,eye:12,turn:40,rim:{color:0x15131a,width:.015,opacity:.92,pale:false}},// R3845 새로 지음(앞 판 R2801)
 gate31:{glb:'assets/mob3d/r2811-kair09-time-gatekeeper-31.glb',name:'시간수문장 31',size:/160-kair09-time-gatekeeper-31/,eye:12,turn:40},// R2811
 gate32:{glb:'assets/mob3d/r2811-kair09-time-gatekeeper-32.glb',name:'시간수문장 32',size:/161-kair09-time-gatekeeper-32/,eye:12,turn:40},// R2811
 gate33:{glb:'assets/mob3d/r2818-kair09-time-gatekeeper-33.glb',name:'시간수문장 33',size:/162-kair09-time-gatekeeper-33/,eye:12,turn:50},// R2818(다시 지음)
 gate35:{glb:'assets/mob3d/r3846-kair09-time-gatekeeper-35.glb',name:'시간수문장 35',size:/164-kair09-time-gatekeeper-35/,eye:12,turn:30,rim:{color:0x15131a,width:.020,opacity:.92,pale:false}},// R3846 새로 지음(앞 판 R2801)
 gate40:{glb:'assets/mob3d/r2816-kair10-time-gatekeeper-40.glb',name:'시간수문장 40',size:/170-kair10-time-gatekeeper-40/,eye:12,turn:35},// R2816(다시 지음)
 gate47:{glb:'assets/mob3d/r2816-kair02-time-gatekeeper-47.glb',name:'시간수문장 47',size:/179-kair02-time-gatekeeper-47/,eye:12,turn:40},// R2816(다시 지음)
 gate48:{glb:'assets/mob3d/r2815-kair02-time-gatekeeper-48.glb',name:'시간수문장 48',size:/180-kair02-time-gatekeeper-48/,eye:12,turn:40},// R2815(다시 지음)
 drugCraver:{glb:'assets/mob3d/r3815-drug-craver.glb',name:'약을 갈망하는 자',size:/drug-craver/,eye:12,turn:50},// R3815 거리장으로 새로 지음
 webBoundGuard:{glb:'assets/mob3d/r1981-dist01-web-bound-guardian.glb',name:'거미줄에 묶인 수호병',size:/web-bound-guardian|webguard-/,eye:12,turn:28},// R1981 dist01
 swampSpirit:{glb:'assets/mob3d/r1982-dist02-swamp-spirit.glb',name:'늪에서 되살아난 혼령체',size:/swamp-spirit|swampspirit-/,eye:12,turn:28},// R1982 dist02
 egoConnector:{glb:'assets/mob3d/r2803-ego-seizing-connector.glb',name:'EGO 탈취 연결자',size:/02-ego-seizing-connector/,eye:12,turn:30},// R2803(다시 지음)
 deafCultist:{glb:'assets/mob3d/r3820-earcovered-cultist.glb',name:'흑장미 귀막은 신도',size:/02-earcovered-cultist/,eye:12,turn:50},// R3820 거리장으로 새로 지음(앞 판 R2803)
 signalSlime:{glb:'assets/mob3d/r3848-cult01-brainwash-signal-slime.glb',name:'세뇌 신호 점액체',size:/03-brainwash-signal-slime/,eye:12,turn:25,rim:{color:0x15131a,width:.028,opacity:.92,pale:false}},// R3848 새로 지음(앞 판 R2798) cult01
 cableDevourer:{glb:'assets/mob3d/r3847-cult02-nerve-cable-devourer.glb',name:'신경 케이블 포식체',size:/05-nerve-cable-devourer/,eye:12,turn:40,px:190,rim:{color:0x15131a,width:.018,opacity:.92,pale:false}},// R3847 새로 지음(앞 판 R2798) cult02
 gate42:{glb:'assets/mob3d/r2803-time-gatekeeper-42.glb',name:'시간수문장 42',size:/172-kair10-time-gatekeeper-42/,eye:12,turn:50},// R2803(다시 지음)
 gate19:{glb:'assets/mob3d/r2816-kair07-time-gatekeeper-19.glb',name:'시간수문장 19',size:/145-kair07-time-gatekeeper-19/,eye:12,turn:35},// R2816(다시 지음)
 gate23:{glb:'assets/mob3d/r2816-kair07-time-gatekeeper-23.glb',name:'시간수문장 23',size:/149-kair07-time-gatekeeper-23/,eye:12,turn:30},// R2816(다시 지음)
 gate45:{glb:'assets/mob3d/r3840-kair02-time-gatekeeper-45.glb',name:'시간수문장 45',size:/177-kair02-time-gatekeeper-45/,eye:12,turn:45,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3840 거리장으로 새로 지음(앞 판 R2801) kair02
 stitchedHerald:{glb:'assets/mob3d/r3814-stitched-herald.glb',name:'피로 꿰맨 전령',size:/053-dist04-stitched-herald/,eye:12,turn:50},// R3814 거리장으로 새로 지음
 drillKnight:{glb:'assets/mob3d/r3819-first-order-drill-knight.glb',name:'최초명령 훈련파동',also:['최초명령 훈련파동 우두머리'],size:/104-kair01-first-order-drill-wave/,eye:12,turn:50,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3819 거리장으로 새로 지음(앞 판 R2819)
 samRopeSparrer:{glb:'assets/mob3d/r3823-black-loop-sparrer.glb',name:'검은 고리의 대련생',size:/19-black-loop-sparrer/,eye:13,turn:50,samong:true,rim:{color:0x15131a,width:.034,opacity:.92,pale:false}},// R3823 거리장으로 새로 지음(앞 판 R2821)
 samSunPatrol:{glb:'assets/mob3d/r3760-samong-black-sun-patrol.glb',name:'검은 태양의 학교 순찰자',size:/sun-patrol/,eye:14,turn:50,ground:true,line:0x1f1816,rim:true,samong:true},// R3760(새로 빚음, 앞 판 R2802). ground: 바탕 그림이 유령 그림이라 떠 있던 것을 땅에 세운다(R3810) 사몽 S-02
 trialConnector:{glb:'assets/mob3d/r3849-cult06-machine-trial-connector.glb',name:'기계재판 연결자',size:/20-machine-trial-connector/,eye:12,turn:50,px:165,rim:{color:0x15131a,width:.020,opacity:.92,pale:false}},// R3849 새로 지음(앞 판 R2802)
 apronDiner:{glb:'assets/mob3d/r3452-apron-guest.glb',name:'화형식당 앞치마 식객',size:/r3452\/apron-guest/,eye:26,px:197,turn:40,samong:true},// R3452 S-04(앞 판 R2799)
 extraMan:{glb:'assets/mob3d/r2799-torn-extra-man.glb',name:'찢긴 호외의 잔향',size:/samong-s05-wraith-officer/,eye:12,px:268,samong:true},// R2799 S-05, 화면 이름은 찢긴 호외 속 사람의 잔향
 samMannequin:{glb:'assets/mob3d/r3451-table-mannequin.glb',name:'식탁의 마네킹 잔영',size:/mannequin/,eye:12,turn:40,samong:true},// R3451
 samPaperChild:{glb:'assets/mob3d/r3451-razor-paper-child.glb',name:'면도날 종이 아이',size:/paper-child/,eye:12,turn:40,samong:true},// R3451
 samMirrorShade:{glb:'assets/mob3d/r3451-audience-mirror.glb',name:'관람석 거울의 잔영',size:/mirror-shade/,eye:12,turn:40,samong:true},// R3451
 samInformant:{glb:'assets/mob3d/r3451-extra-informant.glb',name:'호외 신문의 밀고자 잔영',size:/extra-informant/,eye:12,turn:40,samong:true},// R3451
 samClockwork:{glb:'assets/mob3d/r3451-clockwork-legionary.glb',name:'폐선로 태엽 군단병',size:/clockwork-legionary/,eye:12,turn:40,samong:true},// R3451
 samPulse:{glb:'assets/mob3d/r3451-pulse-raider.glb',name:'펄스 척후병',size:/dys-pulse-raider-v2/,eye:12,turn:40,samong:true},// R3451
 samDisc:{glb:'assets/mob3d/r3451-disc-catcher.glb',name:'원반 포획체',size:/dys-disc-v2/,eye:12,turn:40,samong:true},// R3451
 samSac:{glb:'assets/mob3d/r3451-sac-mortar.glb',name:'포낭 곡사체',size:/dys-sacshell-v1/,eye:12,turn:40,samong:true},// R3451
 samBehemoth:{glb:'assets/mob3d/r3451-abyss-behemoth.glb',name:'심해 연산거수',size:/dys-behemoth-v1/,eye:12,turn:40,samong:true},// R3451
 samGunner:{glb:'assets/mob3d/r3451-siege-gunner.glb',name:'중장 광선포병',size:/dys-siege-gunner-v2/,eye:12,turn:40,samong:true},// R3451
 samPrism:{glb:'assets/mob3d/r3451-prism-stalker.glb',name:'프리즘 저격병',size:/dys-prism-stalker-v2/,eye:12,turn:40,samong:true},// R3451
 samTurnstile:{glb:'assets/mob3d/r3451-rusted-turnstile.glb',name:'녹슨 개찰구 수집체',size:/reverse-ra-new-v1|r1522\/b1-turnstile\//,eye:12,turn:40,samong:true},// R3451
 samClockhand:{glb:'assets/mob3d/r3451-clockhand-warden.glb',name:'카이로 회랑의 시계침 수문장 잔영',size:/clockhand-warden/,eye:12,turn:40,samong:true},// R3451
 samStamp:{glb:'assets/mob3d/r3451-reorder-stamp.glb',name:'재주문 도장체',size:/reverse-rc-stamp-v1/,eye:12,turn:40,samong:true},// R3451
 samParade:{glb:'assets/mob3d/r3451-parade-mannequin.glb',name:'승전식 제복 마네킹 잔영',size:/parade-mannequin/,eye:12,turn:40,samong:true},// R3451
 samFishhook:{glb:'assets/mob3d/r3451-fishhook-manuscript.glb',name:'낚싯바늘 원고지 망령',size:/fishhook-manuscript/,eye:12,turn:40,samong:true},// R3451
 samTrumpet:{glb:'assets/mob3d/r3451-empty-sleeve-trumpet.glb',name:'일곱 나팔의 빈 소매 잔영',size:/empty-sleeve-trumpet/,eye:12,turn:40,samong:true},// R3451
 samFurnace:{glb:'assets/mob3d/r3451-furnace-taxidermist.glb',name:'검은 공방의 용광로 박제공 잔영',size:/furnace-taxidermist/,eye:12,turn:40,samong:true},// R3451
 samWire:{glb:'assets/mob3d/r3451-wire-bound-dead.glb',name:'검은 제단의 전선 망자 잔영',size:/wire-bound-dead/,eye:12,turn:40,samong:true},// R3451
 emoReceipt:{glb:'assets/mob3d/r3454-wet-receipt.glb',name:'젖은 배달 영수증의 잔영',size:/r1463\/tm\/01/,eye:12,px:262,turn:40,samong:true},// R3454 감정의 탑
 emoMailbox:{glb:'assets/mob3d/r3454-mailbox-scanner.glb',name:'번호 없는 우편함 인식기',size:/r1463\/tm\/02/,eye:12,px:246,turn:40,samong:true},// R3454 감정의 탑
 emoDiner:{glb:'assets/mob3d/r3454-fourth-floor-mannequin.glb',name:'4층 식당 · 규칙을 어기지 않는 마네킹',size:/r1463\/tm\/03/,eye:12,px:246,turn:40,samong:true},// R3454 감정의 탑
 emoVoices:{glb:'assets/mob3d/r3454-unsaved-voices.glb',name:'구하지 못한 목소리',size:/r1463\/tm\/04/,eye:12,px:246,turn:40,samong:true},// R3454 감정의 탑
 emoBottle:{glb:'assets/mob3d/r3454-memory-bottle.glb',name:'기억을 담은 유리병',size:/r1463\/tm\/05/,eye:12,px:246,turn:40,samong:true},// R3454 감정의 탑
 emoPortrait:{glb:'assets/mob3d/r3454-coward-portrait.glb',name:'박제된 비겁한 초상',size:/r1463\/tm\/06/,eye:12,px:246,turn:50,samong:true},// R3454 감정의 탑
 emoSprinter:{glb:'assets/mob3d/r3454-corridor-sprinter.glb',name:'무너지는 복도의 질주자',size:/r1463\/tm\/07/,eye:12,px:256,turn:40,samong:true},// R3454 감정의 탑
 emoHut:{glb:'assets/mob3d/r3454-plank-hut.glb',name:'판자로 지은 빈집',size:/r1463\/tm\/08/,eye:12,px:246,turn:40,samong:true},// R3454 감정의 탑
 emoPages:{glb:'assets/mob3d/r3454-rain-pages.glb',name:'검은 빗물의 기록지',size:/r1463\/tm\/09/,eye:12,px:200,turn:40,samong:true},// R3454 감정의 탑
 emoAudience:{glb:'assets/mob3d/r3454-smiling-audience.glb',name:'같은 미소의 관객',size:/r1463\/tm\/10/,eye:12,px:246,turn:40,samong:true},// R3454 감정의 탑
 emoHusk:{glb:'assets/mob3d/r3454-stolen-husk.glb',name:'빼앗긴 이능의 껍데기',size:/r1463\/tm\/11/,eye:12,px:246,turn:40,samong:true},// R3454 감정의 탑
 emoWall:{glb:'assets/mob3d/r3454-blind-wall.glb',name:'눈먼 벽의 두드림',size:/r1463\/tm\/12/,eye:12,px:246,turn:50,samong:true},// R3454 감정의 탑
 emoTinder:{glb:'assets/mob3d/r3454-memory-tinder.glb',name:'기억을 태우는 땔감',size:/r1463\/tm\/13/,eye:12,px:246,turn:40,samong:true},// R3454 감정의 탑
 emoThrone:{glb:'assets/mob3d/r3454-empty-throne.glb',name:'빈 의자의 제물',size:/r1463\/tm\/14/,eye:12,px:246,turn:40,samong:true},// R3454 감정의 탑
 handoDevourer:{glb:'assets/mob3d/r3453-signal-devourer.glb',name:'의존 신호 포식자',size:/109-hando01-dependence-signal-devourer/,eye:12,px:200,turn:40,nat:/^h101-/},// R3453 같은 이름의 중간보스는 제 보스 모델
 handoCarrier:{glb:'assets/mob3d/r3453-core-carrier.glb',name:'코어 운반 집행자',size:/01-core-carrier-executor/,eye:12,px:200,turn:40,nat:/^h102-/},// R3453 같은 이름의 중간보스는 제 보스 모델
 crowdGate57:{glb:'assets/mob3d/r3456-upper-gatekeeper-57.glb',name:'상위수문장 57',size:/159-kair09-upper-gatekeeper-57/,eye:12,px:200,turn:40,sv:true},// R3456 무한생존에 떼로 나올 때만(이야기는 제 보스 모델)
 crowdGate58:{glb:'assets/mob3d/r3456-upper-gatekeeper-58.glb',name:'상위수문장 58',size:/166-kair10-upper-gatekeeper-58/,eye:12,px:200,turn:40,sv:true},// R3456 무한생존에 떼로 나올 때만(이야기는 제 보스 모델)
 crowdGate59:{glb:'assets/mob3d/r3456-upper-gatekeeper-59.glb',name:'상위수문장 59',size:/173-kair02-upper-gatekeeper-59/,eye:12,px:200,turn:40,sv:true},// R3456 무한생존에 떼로 나올 때만(이야기는 제 보스 모델)
 emoSix:{glb:'assets/mob3d/r3455-six-things-shadow.glb',name:'여섯 물건의 그림자',size:/r1179\/mobs\/m081/,eye:12,px:202,turn:40,samong:true},// R3455 무한생존 S-07
 handoReplica:{glb:'assets/mob3d/r3453-spirit-replica.glb',name:'환수검 모조체',size:/114-hando03-spirit-sword-replica/,eye:12,px:200,turn:40,nat:/^h103-s/},// R3453 같은 이름의 중간보스는 제 보스 모델
 personaHwando:{glb:'assets/mob3d/r3457-persona-clone-hwando.glb',name:'페르소나 분신',size:/r380\/mobs\/persona-hwando-w/,eye:12,px:208,twins:{'persona-michaela-w':'personaMichaela','persona-seoha-w':'personaSeoha','persona-lauren-w':'personaLauren','persona-neon-w':'personaNeon','persona-hunter-w':'personaHunter','persona-gunner-w':'personaGunner','persona-slayer-w':'personaSlayer'},samong:true},// R3457 사몽 S-07(얼굴마다 제 몸, 2D 그림 경로로 고름)
 personaMichaela:{glb:'assets/mob3d/r3457-persona-clone-michaela.glb',name:'페르소나 분신(미카엘라)',size:/r380\/mobs\/persona-michaela-w/,eye:12,px:208,samong:true},// R3457 사몽 S-07(얼굴마다 제 몸, 2D 그림 경로로 고름)
 personaSeoha:{glb:'assets/mob3d/r3457-persona-clone-seoha.glb',name:'페르소나 분신(윤서하)',size:/r380\/mobs\/persona-seoha-w/,eye:12,px:208,samong:true},// R3457 사몽 S-07(얼굴마다 제 몸, 2D 그림 경로로 고름)
 personaLauren:{glb:'assets/mob3d/r3457-persona-clone-lauren.glb',name:'페르소나 분신(라우렌)',size:/r380\/mobs\/persona-lauren-w/,eye:12,px:208,samong:true},// R3457 사몽 S-07(얼굴마다 제 몸, 2D 그림 경로로 고름)
 personaNeon:{glb:'assets/mob3d/r3457-persona-clone-neon.glb',name:'페르소나 분신(네온)',size:/r380\/mobs\/persona-neon-w/,eye:12,px:208,samong:true},// R3457 사몽 S-07(얼굴마다 제 몸, 2D 그림 경로로 고름)
 personaHunter:{glb:'assets/mob3d/r3457-persona-clone-hunter.glb',name:'페르소나 분신(헌터)',size:/r380\/mobs\/persona-hunter-w/,eye:12,px:208,samong:true},// R3457 사몽 S-07(얼굴마다 제 몸, 2D 그림 경로로 고름)
 personaGunner:{glb:'assets/mob3d/r3457-persona-clone-gunner.glb',name:'페르소나 분신(기억사수)',size:/r380\/mobs\/persona-gunner-w/,eye:12,px:208,samong:true},// R3457 사몽 S-07(얼굴마다 제 몸, 2D 그림 경로로 고름)
 personaSlayer:{glb:'assets/mob3d/r3457-persona-clone-slayer.glb',name:'페르소나 분신(슬레이어)',size:/r380\/mobs\/persona-slayer-w/,eye:12,px:208,samong:true},// R3457 사몽 S-07(얼굴마다 제 몸, 2D 그림 경로로 고름)
 // R3460: 색을 입힌 2D 시트는 주소 없는 캔버스라 외곽선 열쇠가 번호뿐이다(r409:outline:enemy:3:0,0,512,512:…) → 512 칸이면 그 시트로 보고 크기를 잰다
 homeBrazier:{glb:'assets/mob3d/r3460-dist06-brazier-priest.glb',name:'소환진 화로지기',size:/206-summoning-fallen-angel|^r409:outline:enemy:\d+:\d+,0,512,512:/,eye:12,px:205,turn:40},// R3460 본편의 새 몹(몸은 r2291.body 가 고른다, 원화는 그 자리 원래 몹의 것으로 크기만 잰다)
 homeSexton:{glb:'assets/mob3d/r3460-dist03-bell-sexton.glb',name:'종을 뒤집어쓴 성지기',size:/052-dist03-scent-tracker|^r409:outline:enemy:\d+:\d+,0,512,512:/,eye:12,px:172,turn:40},// R3460 본편의 새 몹(몸은 r2291.body 가 고른다, 원화는 그 자리 원래 몹의 것으로 크기만 잰다)
 homeFridge:{glb:'assets/mob3d/r3460-ep1b02-rusted-fridge.glb',name:'녹슨 냉장고',size:/062-ep1b02-mold-waste-sack|^r409:outline:enemy:\d+:\d+,0,512,512:/,eye:12,px:205,turn:40},// R3460 본편의 새 몹(몸은 r2291.body 가 고른다, 원화는 그 자리 원래 몹의 것으로 크기만 잰다)
 homeWolf:{glb:'assets/mob3d/r3460-last305-flute-wolf.glb',name:'피리에 홀린 늑대',size:/102-last305-forest-goblin|^r409:outline:enemy:\d+:\d+,0,512,512:/,eye:12,px:200,turn:40},// R3460 본편의 새 몹(몸은 r2291.body 가 고른다, 원화는 그 자리 원래 몹의 것으로 크기만 잰다)
 homeTrooper:{glb:'assets/mob3d/r3460-kair01-black-sand-trooper.glb',name:'검은 모래 침공병',size:/104-kair01-first-order-drill-wave|^r409:outline:enemy:\d+:\d+,0,512,512:/,eye:12,px:195,turn:40},// R3460 본편의 새 몹(몸은 r2291.body 가 고른다, 원화는 그 자리 원래 몹의 것으로 크기만 잰다)
 homeHeap:{glb:'assets/mob3d/r3460-kair03-sand-heap.glb',name:'버려진 시간의 모래 더미',size:/105-kair03-timecore-order-wave-1|^r409:outline:enemy:\d+:\d+,0,512,512:/,eye:12,px:190,turn:40},// R3460 본편의 새 몹(몸은 r2291.body 가 고른다, 원화는 그 자리 원래 몹의 것으로 크기만 잰다)
 homeImplant:{glb:'assets/mob3d/r3460-cult04-implant-devotee.glb',name:'이식 칩 신도',size:/12-summoning-seat-chip-keeper|^r409:outline:enemy:\d+:\d+,0,512,512:/,eye:12,px:195,turn:40},// R3460 본편의 새 몹(몸은 r2291.body 가 고른다, 원화는 그 자리 원래 몹의 것으로 크기만 잰다)
 homeProofs:{glb:'assets/mob3d/r3460-murder01-wet-proofs.glb',name:'젖은 교정지를 뒤집어쓴 형상',size:/115-murder01-rain-crosswalk-echo-1|^r409:outline:enemy:\d+:\d+,0,512,512:/,eye:12,px:195,turn:40},// R3460 본편의 새 몹(몸은 r2291.body 가 고른다, 원화는 그 자리 원래 몹의 것으로 크기만 잰다)
 homeDoor:{glb:'assets/mob3d/r3460-murder02-fire-door.glb',name:'닫히지 않는 7층 방화문',size:/116-murder02-erased-cctv-echo-1|^r409:outline:enemy:\d+:\d+,0,512,512:/,eye:12,px:185,turn:40},// R3460 본편의 새 몹(몸은 r2291.body 가 고른다, 원화는 그 자리 원래 몹의 것으로 크기만 잰다)
 homeRinger:{glb:'assets/mob3d/r3460-murder03-ring-keeper.glb',name:'인과의 고리지기',size:/120-murder03-rooftop-memory-echo-1|^r409:outline:enemy:\d+:\d+,0,512,512:/,eye:12,px:180,turn:40},// R3460 본편의 새 몹(몸은 r2291.body 가 고른다, 원화는 그 자리 원래 몹의 것으로 크기만 잰다)
};// NEW3D 끝
for(const [id,v] of Object.entries(NEW3D))TABLE[id]=[v.glb,/(?!)/,v.name,false];
// R1450l(12-17): 보스 3D 품질 1·2단계 — 몸 구조별 동작 라이브러리(걸음 성격·고유 공격·예비동작·정점 멈춤·무기 1.3~1.5배) 5종.
//  옛 GLB(r1410·r1428·r1443)는 그대로 두고 새 파일을 가리킨다. 7분야 3D 심사(같은 심사자·같은 시트, 문턱 7.0):
//  망각 묘지기 6.50→7.29 · 호텔 화염기사 6.07→7.29 · 소환진 검은기둥 6.14→7.14 · 공실장부 당직감사 6.21→7.00 · 제72문 6.00→7.00.
//  이펙트 조각(fx-*)은 r1450 폴더 규칙대로 가산 .3. 이펙트는 코드 도형 임시본(Dots 프레임 시트로 바꿀 대상).
const UP_R1450L={flameKnight:'assets/r1450/mb-ep1b07-flame-knight-r1450l.glb',ledgerAuditor:'assets/r1450/mb-murder02-ledger-auditor-r1450l.glb',oblivionGravekeeper:'assets/r1450/mb-kair09-oblivion-gravekeeper-r1450l.glb',blackPillar:'assets/r1450/mb-dist06-black-pillar-r1450l.glb',gate72:'assets/r1450/mb-ep1b01-gate72-r1450l.glb'};
// R1450m(12-17): 보라검천사 — 검 찌르기 1.02H·검 1.42배·오른 날개 1.45배·원화 색 맞춤·가슴 보라 발광, 3D 심사 6.57→7.21.
UP_R1450L.violetAngel='assets/r1450/mb-dist01-violet-angel-r1450m.glb';
// R1450m: 대수문장 05(갈고리 할퀴기·대각 걸음, 5.50→7.14) · 적 지휘 기체(원화 구체 드론으로 다시 생성, 휩쓸기 돌진+소켓 광선, 5.14→7.07).
UP_R1450L.greatGatekeeper05='assets/r1450/kair-great-05-r1450m.glb';UP_R1450L.enemyCommandCraft='assets/r1450/s06-18-enemy-command-craft-r1450m.glb';
for(const k in UP_R1450L)if(TABLE[k])TABLE[k][0]=UP_R1450L[k];
const KINDS={};for(const [id,[glb,test,name,boss]] of Object.entries(TABLE))KINDS[id]={glb,test,name,boss:!!boss};
// 맘몬은 인간형 0페이즈만 3D(Dots: 후속 형태 미제작) — 2D 몸 그림이 악마형·후속 형태 경로면 그 프레임은 2D 그대로.
// 크기 재기용 2D 몸 그림 경로(종류 판정에는 쓰지 않음 — 같은 그림을 쓰는 다른 몹이 3D 로 바뀌지 않게). 헤드리스 실측 경로(R1330 _probe).
const SIZE={bogMage:/051-dist02-bog-spellbinder/,mudSpider:/02-mudback-spider/,rootRetainer:/01-rootbound-retainer-memory/,erosionSentry:/046-dist00-demon-tree-erosion-sentry/,roseDewSlime:/101-last304-rose-dew-slime/,orderWave3:/106-kair03-timecore-order-wave-3/,forestGoblin:/102-last305-forest-goblin/,timeGate40:/170-kair10-time-gatekeeper-40/,timeGate44:/176-kair02-time-gatekeeper-44/,timeGate39:/169-kair10-time-gatekeeper-39/,timeGate41:/171-kair10-time-gatekeeper-41/,upperGate60:/174-kair02-upper-gatekeeper-60/,timeGate43:/175-kair02-time-gatekeeper-43/,timeGate38:/168-kair10-time-gatekeeper-38/,timeGate45:/177-kair02-time-gatekeeper-45/,timeGate46:/178-kair02-time-gatekeeper-46/,timeGate48:/180-kair02-time-gatekeeper-48/,timeGate25:/152-kair08-time-gatekeeper-25/,timeGate26:/153-kair08-time-gatekeeper-26/,timeGate28:/155-kair08-time-gatekeeper-28/,timeGate30:/157-kair08-time-gatekeeper-30/,upperGate56:/158-kair09-upper-gatekeeper-56/,timeGate31:/160-kair09-time-gatekeeper-31/,timeGate32:/161-kair09-time-gatekeeper-32/,timeGate34:/163-kair09-time-gatekeeper-34/,timeGate36:/165-kair09-time-gatekeeper-36/,timeGate37:/167-kair10-time-gatekeeper-37/,collapseSentry:/112-hando02-collapse-line-sentry/,timeGate15:/139-kair06-time-gatekeeper-15/,timeGate17:/141-kair06-time-gatekeeper-17/,timeGate18:/142-kair06-time-gatekeeper-18/,upperGate53:/143-kair07-upper-gatekeeper-53/,upperGate55:/151-kair08-upper-gatekeeper-55/,timeGate09:/132-kair05-time-gatekeeper-09/,timeGate12:/135-kair05-time-gatekeeper-12/,timeGate19:/145-kair07-time-gatekeeper-19/,timeGate22:/148-kair07-time-gatekeeper-22/,upperGate54:/144-kair07-upper-gatekeeper-54/,timeGate23:/149-kair07-time-gatekeeper-23/,timeGate08:/131-kair05-time-gatekeeper-08/,timeGate10:/133-kair05-time-gatekeeper-10/,timeGate11:/134-kair05-time-gatekeeper-11/,upperGate52:/136-kair06-upper-gatekeeper-52/,timeGate13:/137-kair06-time-gatekeeper-13/,timeGate14:/138-kair06-time-gatekeeper-14/,timeGate16:/140-kair06-time-gatekeeper-16/,timeGate21:/147-kair07-time-gatekeeper-21/,timeGate03:/125-kair04-time-gatekeeper-03/,timeGate02:/124-kair04-time-gatekeeper-02/,timeGate04:/126-kair04-time-gatekeeper-04/,upperGate51:/129-kair05-upper-gatekeeper-51/,orderWave1:/105-kair03-timecore-order-wave-1/,timeGate01:/123-kair04-time-gatekeeper-01/,timeGate06:/128-kair04-time-gatekeeper-06/,orderWave5:/107-kair03-timecore-order-wave-5/,upperGate49:/121-kair04-upper-gatekeeper-49/,upperGate50:/122-kair04-upper-gatekeeper-50/,timeGate05:/127-kair04-time-gatekeeper-05/,warDrone:/087-u201-war-memory/,trenchKnight:/089-u201-trench-echo/,finalGateKnight:/098-u203-final-gate-echo/,drillWaveLeader:/104-kair01-first-order-drill/,computeCore:/022-bio-bootloader-core|mb-ep1b09/,fallenKnight:/029-fallen-angel-knight|l301-boss/,greatGatekeeper02:/033-great-gatekeeper-02|kair-great-02|great-02-/,hanLian:/c103-mid/,baekion:/c103-boss|24-heretic-pastor-baekion/,cultLeader:/c104-boss|25-pride-cyborg-hierarch/,execCore:/c106-mid|22-machine-trial-executor-core/,networkChorus:/c102-boss|08-network-chorus/,violetAngel:/001-violet-sword-pursuer-angel|mb-dist01/,restHarvester:/031-overwork-rest-harvester|mb-kair04/,greatGatekeeper04:/034-great-gatekeeper-04|kair-great-04/,greatGatekeeper05:/035-great-gatekeeper-05|kair-great-05/,oblivionGravekeeper:/036-oblivion-gravekeeper|mb-kair09/,ledgerAuditor:/042-vacancy-ledger-night-auditor|mb-murder02/,blueExecutor:/044-blue-executor|blue-executor/,gate72:/004-echo-of-pride-gate72|mb-ep1b01/,flameKnight:/018-hotel-flame-knight|mb-ep1b07/,firstComradeShade:/mb-dist04/,blackPillar:/mb-dist06|pillar-idle6/,enemyCommandEntity:/c104-mid/,enemyCommandCraft:/u206-mid/,mechCaster:/094-u206-mechanized-tuning-caster/,fluteGoblin:/103-last305-flute-goblin|m044/,steelJawDog:/085-ep1b09-steel-jaw/,mechSpider1:/090-u202-mechanized-obl/,prisonKnight:/092-u202-prison-echo-kn/};
// 모습 맞추기: 그 프레임에 실제로 그려지는 2D 몸 그림이 3D 모델과 같은 모습일 때만 3D 로 바꾼다(e.phase 는 12초마다 도는 공격 패턴 단계라 모습과 다름 — R463).
//  · 분노의 귀: HF 입력 = 검은 갑주·왕관 모습(wrath_human 그림). R463 이 7대죄 보스를 0단계 청소부 모습으로 묶어 두므로 지금은 2D 그대로(그 묶음을 끄면 갑주 모습 프레임만 3D).
//  · 나태 남자: 인간형 0단계(등짐 남자, sloth_man_phase0 그림)만(Dots SW-R1354B 인계: 껍데기·악마에는 같은 파일 금지). 지금 게임은 R380 왕좌 덩어리 시트를 그려서 2D 그대로.
//  · 루시퍼: 가면 벗은 초천사 몸이 모든 단계(R1239: 2·3단계도 같은 몸) → 제한 없음.
const FRONT={networkChorus:.7},CAM_YAW=Math.PI/4;// R1414: 정면 끌어당김 비율(옆모습이 얇은 보스만)
const FORM={};
SIZE.rootTracker=/047-dist00-root-tracker/;SIZE.ashMoth=/048-dist01-ash-moth/;SIZE.eggKeeper=/049-dist01-violet-eggnest-keeper|purple-eggkeeper/;SIZE.memoryCarrier=/03-memory-carrier-spider|056-ep1a09b-memory-carrier/;SIZE.ramDemon=/050-dist02-swamp-ram-demon/;SIZE.scentTracker=/052-dist03-scent-tracker/;SIZE.clothWatcher=/054-ep1a09-injection-room-watcher/;SIZE.vialCarrier=/055-ep1a09-vial-core/;SIZE.ruinCore=/057-ep1a10-addiction-ruin-core/;SIZE.sentryAngel=/14-false-heaven-sentry-angel/;SIZE.sealHeap=/059-ep1b01-signet-remnant/;for(const id in NEW3D)SIZE[id]=NEW3D[id].size;
for(const [id,re] of Object.entries(SIZE))if(KINDS[id])KINDS[id].size=re;
for(const [id,re] of Object.entries(FORM))if(KINDS[id])KINDS[id].form=re;
const BOSS_KINDS=new Set(Object.keys(KINDS).filter(id=>KINDS[id].boss));
// 이름에 번호가 붙은 정확한 대상(대수문장 05)은 번호를 떼지 않고 맞춘다 — 01·02·04·06 은 그림이 달라 2D 그대로.
const EXACT=new Map(Object.entries(KINDS).filter(([,k])=>/\s\d+$/.test(k.name)).map(([id,k])=>[k.name,id]));
const HOLD_2D=new Set(['ID 배양 점액체 우두머리','ID 잔류 점액체']);// Dots 배정 HOLD(10-03·10-04 색 지시 충돌)
const BY_NAME=new Map(Object.entries(KINDS).filter(([id,k])=>!EXACT.has(k.name)&&!Object.hasOwn(NEW3D,id)).map(([id,k])=>[k.name,id]));
// R1802: 새 일반 몹(NEW3D)은 이름으로 먼저 고른다. 이 파일에 같은 몹의 옛 모델이 있으면 단추(R1396)를 켠 때만 새 모델이 이기고, 자동 검사 legacy 길은 옛 모델 그대로.
// also: 같은 원화를 쓰는 다른 이름. twins: 이름은 같은데(번호만 다름) 원화가 다른 몹 → 그 몹의 2D 원화 경로로 고른다(R2216)
const NEW_NAME=new Map(Object.entries(NEW3D).flatMap(([id,v])=>[v.name,...(v.also||[])].map(n=>[n,id])));
const twinOf=(id,e,rows)=>{const L=NEW3D[id]?.twins;if(!L)return id;let own='';try{own=window.__STORYWORLD_MOB_DIR_ART_R1377__?.entryOf?.(e)?.sheets?.walk_side?.path||'';}catch(_){}const P=[own,...rows.map(c=>c.sourcePath)].map(String);for(const [z,k] of Object.entries(L))if(P.some(p=>p.includes(z)))return k;return id;};
for(const [nm,id] of NEW_NAME)if(!BY_NAME.has(nm))BY_NAME.set(nm,id);
const newKind=n=>NEW_NAME.get(n)||(BY_NAME.has(n)?null:NEW_NAME.get(n.replace(/\s+우두머리$/,'')))||null;
// R1450l: 탑 전용 종류(twB07·twB09)가 같은 이름의 스토리 종류(첫 동료의 악마잔영·소환진 검은기둥)를 덮어써 탑 밖에서 3D 가 안 뜨던 것 — 탑 밖에서는 탑 전용 아닌 종류로 고른다.
const BY_NAME_OUT=new Map(Object.entries(KINDS).filter(([id,k])=>!EXACT.has(k.name)&&!TOWER_ONLY.has(id)).map(([id,k])=>[k.name,id]));
const LOOP=new Set(['idle','walk']);
// 먹선: R1382 의 두 겹(검정 .018 + 붉은 .024)은 날개 깃·인장 조각 같은 가는 결에서 붉은 덩어리로 뭉쳐(헤드리스 실측) 검정 한 겹만 가늘게 쓴다.
const INK=[{color:0x0e0406,width:.008,slot:0}];
// R1791: 2D 몹의 한지빛 바깥 테(R1393 look().outer)를 3D 에도. 먹선 밖 한 겹, 표에 적은 몹만. 어두운 바닥에서만 윤곽이 서고 밝은 바닥에서는 묻힌다.
const RIM={rootTracker:{color:0xfff0dc,width:.024,opacity:.6,slot:1,pale:true}};
// R1806·R1807: 뿌리 가닥과 해진 천은 윤곽이 잘게 끊겨 같은 두께의 테가 점점이 보인다 → 한 겹만 넓고 또렷하게, 색은 2D 테의 황갈색으로
RIM.rootRetainer=RIM.erosionSentry={...RIM.rootTracker,color:0xf0d2a4,width:.040,opacity:.70};
RIM.ashMoth=RIM.eggKeeper=RIM.memoryCarrier=RIM.ramDemon=RIM.scentTracker=RIM.clothWatcher=RIM.vialCarrier=RIM.ruinCore=RIM.sentryAngel=RIM.sealHeap=RIM.rootTracker;RIM.bogMage=RIM.mudSpider=RIM.rootTracker;/* R1808·R1809 */
// R2032~: 테의 보이는 폭(테−먹선)이 게임 화면에서 한 점쯤이라 옷자락·발끝에서 흰 점선으로 끊겼다 → rim:true 인 몹은 넓고 옅게 이어지는 테(헤드리스 같은 장면 비교). 나머지는 그대로
const SOFT_RIM={...RIM.rootTracker,width:.040,opacity:.42};for(const id in NEW3D){const q=NEW3D[id].rim;RIM[id]=q===true?SOFT_RIM:q?{...RIM.rootTracker,...q}:RIM.rootTracker;}// rim 이 {width,opacity} 면 그 값만 바꾼다(R2005)
// R1988: 부조 인형(표의 card:true). 2D 원화의 옆·앞·뒤와 공격 그림을 볼록한 판으로 세우고 격자 뼈로 움직이는 몹.
//  GLB = 보기마다 그물(S0 S1 F0 F1 B0 B1, 0 = 선 그림, 1 = 공격 그림, 다리로 걷는 몹은 a b c… 걷는 그림) + 보기마다 동작 다섯(IdleS…DeathB). 몸은 늘 카메라를 보고, 게임이 바라보는 각으로 보기를 고른다(왼쪽은 거울).
//  먹선과 한지빛 테는 그림에 구워 있어 껍질을 덧대지 않는다. 입체 몸 몹은 이 길을 타지 않는다.
const isCard=id=>Object.hasOwn(NEW3D,id)&&NEW3D[id].card===true,CARD_IN=22,CARD_OUT=32,CARD_VIEWS=['S','F','B'];
function cardView(yaw,prev){const D=Math.PI/180;let d=Number.isFinite(yaw)?(yaw-CAM_YAW)/D%360:0;if(d>180)d-=360;else if(d<=-180)d+=360;// 문턱은 2D 그림(R1377)과 같다: 화면 세로가 가로의 1.25배를 넘으면 앞·뒤, .8배 아래로 내려가면 옆(2:1 로 눕힌 바닥에서 22도·32도)
 const a=Math.abs(d),lim0=v=>prev?.v===v?CARD_OUT:CARD_IN;
 const v=a<=lim0('F')?'F':a>=180-lim0('B')?'B':'S',m=v==='S'&&d<0?-1:1,lim=x=>Math.max(-9,Math.min(9,x))*D;// off: 몸을 트는 만큼 판도 조금 돌려 볼록한 결이 빛을 다르게 받는다
 return {v,m,off:v==='F'?lim(d*.4):v==='B'?lim((d-Math.sign(d)*180)*.2):lim(m*(a-75)*.2)};}
// 그 시각에 보일 그림: [[때, 이름]…] 에서 지난 것 가운데 마지막. 없으면 선 그림 '0'
const cardArt=(list,t)=>{let k='0';if(Array.isArray(list))for(const [t0,a] of list)if(t>=t0)k=a;return k;},CARD_POSE={idle:'Idle',walk:'Walk',attack:'Attack',hit:'Hit',death:'Death'};
// line: 먹선 색을 바꾼 몹. 흰 옷에서는 한 점보다 가는 검은 선이 점선으로 끊겨 보여 옷 그늘 빛으로 옅게(R2057)
const inkOf=id=>NEW3D[id]?.line?[{...INK[0],color:NEW3D[id].line}]:INK,shells=id=>isCard(id)?[]:Object.hasOwn(RIM,id)?[...inkOf(id),RIM[id]]:inkOf(id).slice();
const GHOST_PREFIX=['r350:ghost:','r448:ghost:','r448:over:'];
// 몹이 가진 그림 중 몸이 아닌 것(이펙트·표식) — 빼지 않는다.
const NOT_BODY=/(^|[\/_.-])(fx|vfx|pixelfx|effects?|sigil|telegraph|smoke|spark|blood|proj|projectile|bullet|beam|aura|halo|shadow|icon|bar)([\/_.-]|$)/i;
const stats={frames:0,consumed:0,hidden:0,ghosts:0,loads:0,loadMs:{},errors:0,capped:0,created:0,disposed:0,measured:0,resting:0};
let lastError=null;const seenPaths={};const fail=e=>{stats.errors++;lastError=String(e?.stack||e?.message||e).slice(0,300);};

let on=false;// 7대죄 지역(분노의 귀 ep1b07·나태 남자 ep1b02)은 R1326 규칙으로 늘 켜짐. 루시퍼(ep1a11 천사의 가면, 2D 지역)는 이 설정을 켤 때만.
try{if(navigator.webdriver)on=false;}catch(_){}
try{const v=localStorage.getItem(KEY);if(v==='on')on=true;else if(v==='off')on=false;}catch(_){}
try{const m=/[?&]boss3d410=([01])\b/.exec(location.search);if(m)on=m[1]==='1';}catch(_){}

let T=null,hostRenderer=null,mods=null;
const kinds={};
const inst=new Map();
const currentHost=()=>{const r=window.__STORYWORLD_PHASE1__?.controller?.state?.three;return r?.scene&&r?.T&&r?.projection?r:null;};
// 불면귀 마을(last302 잠들지 못하는 마을·last303 불면귀)은 새 3D 를 넣지 않는다(사용자 11-26: 2D 퀄이 좋음). R2055~R2058: 새로 만든 몹만 3D 단추를 켰을 때 열린다(R1396 OPEN2D, OPENZONE 으로 지역마다 끔).
const NO3D=new Set(['last302','last303']);
// R1443: 사몽 전용 3D(Dots SW-SAMONG-BOSS3D)만 사몽 방(room.samongR103)에서도 켠다(R1396 은 사몽을 이야기 층으로 안 봐서 따로 판정) — 다른 종류는 사몽에서 2D 그대로(enemyKind 에서 거름).
const SAMONG_KINDS=new Set(['enemyCommandEntity','enemyCommandCraft']);
const inSamong=()=>{try{return typeof room==='object'&&!!room&&!!room.samongR103&&!room.survivalR600;}catch(_){return false;}};// R2277: 사몽 S-05(경성의 밤)는 바닥만 last302 를 빌린 방이라 불면귀 마을의 2D 묶음(NO3D)을 따르지 않는다
const sv3=()=>window.__STORYWORLD_MOB_DIM_R1385__?.survival3d?.()===true;// R1781 무한생존에서(R3660: 이야기의 문도) 3D 를 켠 때
const inStory=()=>{if(sv3())return true;try{return typeof room==='object'&&!!room&&(room.layer==='STORY'||room.layer==null)&&!room.samongR103&&!room.survivalR600&&(!NO3D.has(String(room.id))||window.__STORYWORLD_MOB_DIM_R1385__?.opened?.('r1410')===true);/* R2038 심사를 넘은 새 몹만 열림 */}catch(_){return false;}};
const samongOn=()=>inSamong()&&window.__STORYWORLD_MOB3D_MASTER_R1396__?.mode?.()==='on';// R1443: R1396 키 하나를 켰을 때만(legacy·끔은 2D)
// R1326: 7대죄 지역은 늘 3D, 불면귀 마을은 늘 2D(사용자 11-26).
const active=()=>(window.__STORYWORLD_MOB3D_ZONE_R1326__?.pick?.(on)??on)&&inStory()||(window.__STORYWORLD_MOB_DIM_R1385__?.active?.('r1410',false)??false)&&inStory()||samongOn();
const enemyById=id=>{try{return (room?.enemies||[]).find(e=>String(e.id)===id)||null;}catch(_){return null;}};
const fullName=n=>String(n||'').replace(/\s*·\s*(?:짙은 형상|분신)$/,'').replace(/^출현 둥지\s*·\s*/,'').replace(/^보물을 진\s+(?=\S)/,'').replace(/^중간보스\s*·\s*/,'중간보스 · ').replace(/\s+(후속 증원|증원|추격대)$/,'').replace(/\s+\d+$/,'').trim(),baseName=n=>fullName(n).replace(/^중간보스 · /,'').trim();// murder02·03 은 '… 잔향 3' 처럼 번호가 붙는다
const kindOfPath=p=>{const s=String(p||'');if(!s||/^r409/.test(s)&&!/:u:/.test(s))return null;for(const id in KINDS)if(KINDS[id].test.test(s))return id;return null;};
const memo=new Map();// enemyId → kind | ''
// 종류를 고른 때의 이름. 정리표(R2291)·R200·R380 은 첫 그리기 뒤에 이름을 바꾸기도 해서, 이름이 달라졌으면 그 몹만 다시 고른다. 이름표는 한 장면에 한 번만 만든다.
const memoName=new Map();let nameNow=null;
function stale(id){if(!nameNow){nameNow=new Map();try{for(const e of room?.enemies||[])nameNow.set(String(e.id),e.name);}catch(_){}}if(!nameNow.has(id))return false;/* 쓰러져 방에서 빠진 몹은 그대로 */return memoName.has(id)&&nameNow.get(id)!==memoName.get(id);}
const exactName=n=>String(n||'').replace(/\s*·\s*(?:짙은 형상|분신)$/,'').replace(/^(?:중간보스|출현 둥지)\s*·\s*/,'').replace(/^보물을 진\s+(?=\S)/,'').replace(/\s+(후속 증원|증원|추격대)$/,'').trim();
// R3453: 순찰 우두머리는 이름에서 번호가 빠지거나('시간수문장 우두머리') 번호 뒤에 우두머리가 붙어 제 모델을 못 찾았다 → 수문장은 제 번호(nativeId)로 찾는다
// R3453: 표의 nat = 이 종류가 맡는 nativeId. 이름·원화가 같은 중간보스(mb-…)는 제 보스 모델이 그린다
const notNat=(k,e)=>{if(NEW3D[k]?.sv&&!sv3())return true;const r=NEW3D[k]?.nat,i=String(e?.nativeId||'');return !!r&&!sv3()&&i!==''&&!r.test(i);};
const gateName=e=>{const m=/^kair-guardian-(\d\d)$/.exec(String(e?.nativeId||''));return m&&/^(?:(?:중간보스|출현 둥지) · )?시간수문장/.test(String(e.name||''))?'시간수문장 '+m[1]:null;};
// R3460: 2D 원화 없이 3D 로만 지은 몹은 이름이 아니라 몹에 적힌 몸으로 고른다(theme-mobs-r3450 의 body). 3D 를 못 쓰면 이름대로 원래 몹의 색 변형이 보인다
const bodyKind=e=>{const b=e&&!e.boss?e.r2291?.body:null;return b&&Object.hasOwn(NEW3D,b)&&window.__STORYWORLD_MOB_ROSTER_R2291__?.active(e)?b:null;};
function enemyKind(id,rows){if(memo.has(id)&&!stale(id))return memo.get(id);const e0=enemyById(id),g0=gateName(e0),e=g0?Object.create(e0,{name:{value:g0}}):e0;if(!e)return memo.get(id)??null;memoName.set(id,e0.name);
 {let q=e.boss?null:bodyKind(e0)||NEW_NAME.get(fullName(e.name).replace(/^(중간보스 · .+?)\s+우두머리$/,'$1'))||newKind(baseName(e.name));/* R1983: 중간보스 그림이 따로 있는 이름은 '중간보스 · …' 줄이 먼저 */if(notNat(q,e))q=null;if(q)q=twinOf(q,e,rows);if(q&&(NEW3D[q]?.samong&&!sv3()?samongOn():window.__STORYWORLD_MOB_DIM_R1385__?.use?.('r1410',q,false)===true)){memo.set(id,q);return q;}}/* R2234: 표의 samong:true 는 사몽 방에서만(무한생존은 다른 몹과 같게) */
 let k=null;for(const c of rows){k=kindOfPath(c.sourcePath);if(k)break;}
 if(!k)k=EXACT.get(exactName(window.__STORYWORLD_MOB_DIM_R1385__?.fullName?.(e)??e.name))||null;
 if(!k){const n=baseName(e.name);k=BY_NAME.get(n)||null;if(k&&TOWER_ONLY.has(k)&&!inTower())k=BY_NAME_OUT.get(n)||k;
  // '우두머리' 는 자기 모델이 있으면 그것(태엽 수집자 우두머리), HOLD 이면 2D(ID 배양 점액체 우두머리), 아니면 기본 몹 모델.
  if(!k&&/\s우두머리$/.test(n)&&!HOLD_2D.has(n))k=BY_NAME.get(n.replace(/\s+우두머리$/,''))||null;}
 if(notNat(k,e))k=null;
 // 진짜 보스(e.boss)는 보스 표시한 항목만(다른 보스는 2D 그대로 — 뿌리의 문지기 R1312·탐식 R1315 는 각자 길).
 if(e.boss&&!BOSS_KINDS.has(k))k=null;
 if(k&&!sv3()&&inSamong()!==(SAMONG_KINDS.has(k)||!!NEW3D[k]?.samong))k=null;// R1443: 사몽 방은 사몽 전용 종류만, 사몽 전용 종류는 사몽 방에서만
 if(!sv3())if(k&&TOWER_ONLY.has(k)&&!inTower())k=null;// 탑 전용 종류는 탑 방 밖에서 고르지 않는다
 memo.set(id,k||'');return k;}
// R2005: 몹 원화 폴더 이름(063-ep1b03-long-snake-shadow, 071-…-lipstick-bullet)에 든 shadow·bullet 은 그림자·탄 그림이 아니다 → 폴더 이름은 빼고 본다
const MOB_DIR=/\/\d{2,3}-[^\/]+\//;
const isBody=c=>c?.kind==='image'&&!NOT_BODY.test(String(c.sourcePath||'').replace(MOB_DIR,'/').replace(/\/silverless_shadow(?=\.)/,'/body'));
const bodyOwner=rows=>rows.reduce((o,c)=>c.owner?.r1336Dying||!o?c.owner:o,null);// R2321: 죽어 날아가는 몸(R1336 이 자리를 셈함)이 있으면 그 자리, 없으면 첫 줄
const now=()=>typeof time==='number'&&Number.isFinite(time)?time:performance.now()/1000;

function modules(){
 if(!mods)mods=Promise.all([import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),import('./vendor/three/examples/jsm/libs/meshopt_decoder.module.js'),import('./vendor/three/examples/jsm/utils/SkeletonUtils.js')])
  .then(async([{GLTFLoader},{MeshoptDecoder},SU])=>{await MeshoptDecoder.ready;return {GLTFLoader,MeshoptDecoder,SU};});
 return mods;
}
const SELF_LIT=.62;
const FX_ALPHA=.3;
// R1783: 흰 옷·흰 날개 모델은 스스로 빛 + 대비 올림에서 하얗게 날아가 얼굴과 주름이 안 보였다 → 대비를 올리기 전에 낮춘다
const DIM_WHITE={violetAngel:.6};
// R2792: 원화가 어두운 수문장은 아래 대비 올리기에서 어두운 결이 모두 새까맣게 뭉쳐 천과 갑옷이 안 보였다 → 대비를 올리기 전에 밝힌다.
Object.assign(DIM_WHITE,{timeGate08:1.2,timeGate09:1.15,timeGate12:1.15,timeGate13:1.4,timeGate14:1.4,timeGate15:1.3,timeGate17:1.35,timeGate26:1.3,timeGate30:1.3,timeGate32:2.35,timeGate34:1.2,timeGate37:1.5,timeGate44:1.15});
// R1988: 원화 결을 그대로 가진 판은 화면에서 100px 로 줄 때 밉맵이 흐린 단계를 골라 2D 보다 뿌옇다 → 한 단계 가까이 또렷한 쪽을 읽는다(1024 그림이라 반짝임은 거의 없다)
const cardMap=(src,chunk,name='map_fragment')=>{const c=typeof chunk==='string'?chunk.replace(/texture2D\(\s*(\w+),\s*(\w+)\s*\)/,'texture2D( $1, $2, -.85 )'):null;return c&&c!==chunk?src.replace('#include <'+name+'>',c):src;};
function tone(source,id){const dim=(DIM_WHITE[id]||1)*(source.userData?.r2822Gain||1),m=source.clone();m.transparent=true;m.opacity=1;m.depthTest=true;m.depthWrite=!isCard(id);m.side=T.DoubleSide;m.forceSinglePass=true;
 if('metalness'in m)m.metalness=0;if('roughness'in m)m.roughness=Math.max(.78,m.roughness||0);
 // 몹 고유 빛(emissiveMap 이 따로 있는 눈·균열·약병·등불)은 그대로, 나머지는 원화를 스스로 .5 비춰 어두운 바닥에서 결이 보이게(2D 몹 그림은 조명 없이 원화 밝기).
 const glow=!!m.emissiveMap||(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>.05);
 if(!glow&&m.emissive&&m.map){m.emissive.setRGB(1,1,1);m.emissiveMap=m.map;m.emissiveIntensity=SELF_LIT;}
 m.alphaTest=Math.max(.005,m.alphaTest||0);
 const ao=m.vertexColors&&m.name==='paint-ao';
 // 점마다 적힌 굴곡 그늘(COLOR_0, R2821 r96/tools/r2793/ao.py)은 스스로 비추는 빛에도 곱한다. 안 그러면 절반이 지워진다.
 const old=m.onBeforeCompile,key=m.customProgramCacheKey;m.onBeforeCompile=function(shader,...a){old?.call(this,shader,...a);if(isCard(id))for(const n of ['map_fragment','emissivemap_fragment'])shader.fragmentShader=cardMap(shader.fragmentShader,T.ShaderChunk?.[n],n);if(ao)shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb;');if(dim!==1){shader.uniforms.r1410Dim={value:dim};shader.fragmentShader='uniform float r1410Dim;\n'+shader.fragmentShader;}/* R2823 밝기는 값으로 넘긴다: 글에 적으면 몹마다 셰이더를 새로 만들어 처음 나올 때 멈칫한다 */
  shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
${dim!==1?'gl_FragColor.rgb*=r1410Dim;':''}
float r1410Luma=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));
gl_FragColor.rgb=clamp((mix(vec3(r1410Luma),gl_FragColor.rgb,.9)*1.2-.5)*1.22+.5,0.0,1.0);`);};
 m.customProgramCacheKey=function(){return(key?.call(this)||'')+'|r1410-hanji-tone-v1'+(dim!==1?'|dim':'')+(isCard(id)?'|card':'')+(ao?'|ao':'');};m.needsUpdate=true;return m;}
function inkMaterial(scaleX,ink){const w=(ink.width/Math.max(1e-9,Math.abs(scaleX)||1)).toFixed(6);const m=new T.MeshBasicMaterial({color:ink.color,side:T.BackSide,transparent:true,opacity:ink.opacity??1,depthTest:true,depthWrite:!ink.pale});
 if(ink.pale){m.premultipliedAlpha=true;m.blending=T.CustomBlending;m.blendEquation=T.MaxEquation;}/* 잎 껍질이 여러 겹 겹쳐도 더 밝아지지 않는다 */
 m.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#if defined( USE_SKINNING )\ntransformed += normalize( objectNormal ) * '+w+';\n#endif');};
 m.customProgramCacheKey=()=>'r1410-ink-shell-v1|'+w+'|'+ink.color;return m;}
function addInk(model,k,id){const skinned=[];model.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.r1410Ink&&!o.userData.r1450Fx)skinned.push(o);});
 for(const mesh of skinned)for(const ink of shells(id)){const key=Math.abs(mesh.scale.x).toFixed(9)+'|'+ink.color;let m=k.ink.get(key);if(!m){m=inkMaterial(mesh.scale.x,ink);k.ink.set(key,m);}
  const shell=new T.SkinnedMesh(mesh.geometry,m);shell.name='r1410-ink-shell';shell.userData.r1410Ink=true;shell.userData.r1410Slot=ink.slot;shell.bind(mesh.skeleton,mesh.bindMatrix);shell.bindMode=mesh.bindMode;
  shell.frustumCulled=false;shell.position.copy(mesh.position);shell.quaternion.copy(mesh.quaternion);shell.scale.copy(mesh.scale);shell.layers.set(HOST_LAYER);mesh.parent.add(shell);}}
/*r2822:begin*/
// R2822: 이미 지은 모델의 굴곡 그늘. 점마다 한 바이트씩 한 파일에 모아 두고(r96/tools/r2793/shade-all.py) 모델을 부를 때 점 빛깔로 입힌다.
//  게임에서 몹은 100화소 남짓이라 결보다 덩어리의 그늘이 형태를 말해 준다. 점 수가 다르거나 파일을 못 받으면 모델은 그대로 나온다.
let shadeFile=null;
const shadeBook=()=>shadeFile||(shadeFile=(async()=>{try{const r=await fetch('assets/r2822/mob-shade.bin',{credentials:'same-origin'});if(!r.ok)return null;const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true);
 return{index:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),bytes:new Uint8Array(b,4+n)};}catch(_){return null;}})());
// 첫 부름부터 2.5초까지만 기다린다. 그 안에 못 받으면 그늘 없이 내보내고, 늦게라도 받으면 그 뒤에 부르는 모델부터 입힌다.
let shadeLimit=null;
const shadeSoon=()=>Promise.race([shadeBook(),shadeLimit||(shadeLimit=new Promise(r=>setTimeout(r,2500,null)))]);
const shadeOff=()=>{try{return localStorage.getItem('storyworld.r2822.shade')==='off';}catch(_){return false;}};
const shadeEarly=()=>{if(!shadeOff())shadeSoon();};// R2823 모델과 함께 받기 시작해 기다림을 줄인다
async function shadeModel(scene,glb){let bare=false;scene.traverse(o=>{if(o.isMesh&&!o.geometry.attributes.color)bare=true;});if(!bare)return;// 제 그늘이 적힌 새 모델은 기다리지 않는다
 const book=shadeOff()?null:await shadeSoon(),row=book&&Object.hasOwn(book.index,glb)&&book.index[glb];if(!row)return;const [at,count,gain]=row;if(at+count>book.bytes.length)return;
 scene.traverse(o=>{if(!o.isMesh||o.geometry.attributes.color||o.geometry.attributes.position.count!==count||Array.isArray(o.material))return;
  const c=new Uint8Array(count*3);for(let i=0;i<count;i++)c[i*3]=c[i*3+1]=c[i*3+2]=book.bytes[at+i];o.geometry.setAttribute('color',new T.BufferAttribute(c,3,true));
  const m=o.material.clone();m.vertexColors=true;m.name='paint-ao';m.userData={...m.userData,r2822Gain:gain};o.material=m;});}
/*r2822:end*/
/*r3952:start*/
// R3952(12-30 사용자 "붉은하이힐이면 붉게나와야지"): 모델·뼈대·동작은 두고 겉칠 그림만 바꿔 끼운다(표의 paint). 못 받으면 원래 그림으로 나온다.
const paintMap=async u=>{if(!u)return null;try{return await new T.TextureLoader().loadAsync(u);}catch(_){return null;}};
function repaint(scene,t){if(!t)return;const gone=new Set();scene.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){const old=m?.map;if(!old||old===t)continue;
 for(const k of ['flipY','colorSpace','wrapS','wrapT','magFilter','minFilter','anisotropy'])t[k]=old[k];t.needsUpdate=true;m.map=t;gone.add(old);}});for(const old of gone)old.dispose?.();}
/*r3952:end*/
function load(id){
 const k=kinds[id]||(kinds[id]={state:'idle'});if(k.state!=='idle'||!T)return;k.state='loading';stats.loads++;const t0=performance.now();shadeEarly();
 Promise.all([modules(),fetch(KINDS[id].glb,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('GLB HTTP '+r.status);return r.arrayBuffer();}),paintMap(NEW3D[id]?.paint)])
 .then(async([M,data,skin])=>{const base=new URL('.',new URL(KINDS[id].glb,document.baseURI)).href;const gltf=await new M.GLTFLoader().setMeshoptDecoder(M.MeshoptDecoder).parseAsync(data,base);
  const pick=re=>gltf.animations.find(a=>re.test(a.name));
  const clips={idle:pick(/^idle$/i),walk:pick(/^walk$/i)||pick(/^float$/i)||pick(/^move$/i),attack:pick(/^attack/i),hit:pick(/^hit$/i),death:pick(/^death$/i)};
  const castClip=pick(/^cast$/i);
  let card=null;if(isCard(id)){gltf.scene.traverse(o=>{if(o.userData?.card)card=o.userData.card;});if(!card)throw Error(id+' GLB 에 card 값 없음');card={...card,clips:{}};
   for(const v of CARD_VIEWS)card.clips[v]=Object.fromEntries(Object.keys(clips).map(q=>[q,gltf.animations.find(a=>a.name.toLowerCase()===q+v.toLowerCase())]));for(const v of CARD_VIEWS)for(const [p,c] of Object.entries(card.clips[v]))if(!c)throw Error(id+' GLB 에 클립 없음: '+p+v);Object.assign(clips,card.clips.S);}
  for(const [p,c] of Object.entries(clips))if(!c)throw Error(id+' GLB 에 클립 없음: '+p);
  await window.__STORYWORLD_STRIKE_HAND_R4200__?.turn?.();/* R4200: 한꺼번에 읽어도 한 장면에 하나씩 */
  await shadeModel(gltf.scene,KINDS[id].glb);
  repaint(gltf.scene,skin);
  // R1450g(12-09, R1369 이펙트 투명도): assets/r1450/ ASTRA4 GLB 의 fx-* 재질(공격 이펙트 도형)은 불투명 단색이 아니라 가산·투명 .3, 먹선 없음.
  const fxA=/^assets\/r1450\//.test(KINDS[id].glb),isFx=src=>fxA&&/^fx-/i.test(src?.name||'');
  const cache=new Map();gltf.scene.traverse(o=>{if(!o.isMesh)return;const one=src=>{if(!cache.has(src)){const m=tone(src,id);if(isFx(src)){m.opacity=FX_ALPHA;m.blending=T.AdditiveBlending;m.depthWrite=false;m.alphaTest=0;m.userData.r1450Fx=true;}cache.set(src,m);}return cache.get(src);};o.material=Array.isArray(o.material)?o.material.map(one):one(o.material);if((Array.isArray(o.material)?o.material:[o.material]).some(m=>m.userData?.r1450Fx))o.userData.r1450Fx=true;});
  gltf.scene.updateMatrixWorld(true);const box=new T.Box3().setFromObject(gltf.scene,true);const minY=Number.isFinite(box.min.y)?Math.min(0,box.min.y):0;
  const fin=v=>Number.isFinite(v)?v:0;if(castClip)clips.cast=castClip;
  /* R4201: 기둥처럼 서 있던 몹은 팔을 벌린 싸움 자세로 */if(!card)window.__STORYWORLD_MOB_BOLD_R4201__?.stance?.(id,{scene:gltf.scene,clips,T,height:box.max.y-box.min.y,at:clips.attack.duration*(STRIKE[id]||.5)});
  /* R4200: 준비할 때 빈손을 내밀지 않게 하고 치는 손끝을 기억한다 */const hand=card?null:window.__STORYWORLD_STRIKE_HAND_R4200__?.tune?.({scene:gltf.scene,attack:clips.attack,idle:clips.idle,T,at:clips.attack.duration*(STRIKE[id]||.5)})||null;
  /* R4201: 예고는 크게 당기고 맞으면 크게 젖혀지게 한 번 굽는다 */if(!card)window.__STORYWORLD_MOB_BOLD_R4201__?.tune?.(id,{scene:gltf.scene,attack:clips.attack,hit:clips.hit,T,at:clips.attack.duration*(STRIKE[id]||.5),hand,height:box.max.y-box.min.y});
  Object.assign(k,{hand,state:'ready',scene:gltf.scene,clips,card,SU:M.SU,mats:[...cache.values()],ink:new Map(),minY,height:Math.max(.2,Number.isFinite(box.max.y)?box.max.y-minY:1.7),
   rest:{x0:fin(box.min.x),x1:fin(box.max.x),z0:fin(box.min.z),z1:fin(box.max.z),h:Math.max(.2,Number.isFinite(box.max.y)?box.max.y-minY:1.7)}});
  stats.loadMs[id]=Math.round(performance.now()-t0);
 }).catch(e=>{k.state='failed';fail(e);});
}
// R3670: 쉬는 동작 네 순간과 걷는 동작 네 순간의 꼭짓점 표본(몸 바닥 기준, 눈높이 변형·방향을 걸기 전 좌표). 종류마다 한 번만 뽑는다.
//  한 순간만 재면 숨 쉬며 늘었다 줄었다 하는 몸(혼령·나방)의 평균 키가 10% 넘게 어긋난다.
function restPoses(k,model,mixer,actions){if(k.poses||k.card)return k.poses;const out=[],v=new T.Vector3();try{model.updateMatrixWorld(true);
  for(const name of ['idle','walk']){const {a,clip}=actions[name];a.enabled=true;a.setEffectiveWeight(1);
   for(let q=0;q<4;q++){a.time=clip.duration*q/4;mixer.update(0);model.updateMatrixWorld(true);const pts=[];
    model.traverse(o=>{const pos=o.isMesh&&!o.userData.r1410Ink&&!o.userData.r1450Fx&&o.geometry?.attributes?.position;if(!pos)return;const step=Math.max(1,Math.floor(pos.count/240));/* 예전 보정(projH)과 같은 촘촘함 */for(let j=0;j<pos.count;j+=step){o.getVertexPosition(j,v);v.applyMatrix4(o.matrixWorld);pts.push([v.x,v.y,v.z]);}});out.push(pts);}
   a.time=0;a.enabled=false;a.setEffectiveWeight(0);}}catch(e){fail(e);out.length=0;}return k.poses=out;}
// R3810: 땅을 걷는 새 몹은 모델의 바닥(높이 0)에 맞춘다. 가장 낮은 점에 맞추면 늘어뜨린 철퇴 끝이 땅에 닿느라 몸이 떴다.
const floorLift=(id,minY)=>NEW3D[id]?.ground?0:-minY;
function create(eid,kindId){
 const k=kinds[kindId];const model=k.SU.clone(k.scene);model.name='r1410-'+kindId+'-model';model.position.y=floorLift(kindId,k.minY);
 model.traverse(o=>{o.layers?.set(HOST_LAYER);if(o.isMesh){o.userData.r1055Skip=true;o.userData.r451=true;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;}});addInk(model,k,kindId);
 const meshes=[];model.traverse(o=>{if(o.isMesh)meshes.push(o);});
 const g=new T.Group();g.name='r1410-mob3d:'+eid;g.layers.set(HOST_LAYER);g.visible=false;g.add(model);
 const mixer=new T.AnimationMixer(model),bind=(clips,actions={})=>{for(const [pose,clip] of Object.entries(clips)){const a=mixer.clipAction(clip);a.play();a.enabled=false;a.setEffectiveWeight(0);
  if(!LOOP.has(pose)){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;}actions[pose]={a,clip};}return actions;},sets=k.card?Object.fromEntries(CARD_VIEWS.map(v=>[v,bind(k.card.clips[v])])):null,actions=sets?sets.S:bind(k.clips);
 const i={id:eid,kind:kindId,g,model,meshes,mixer,actions,pose:'idle',poseT:0,w:{idle:1},yaw:NaN,lastT:NaN,seen:-1,x:0,y:0,h:0,deadAt:null,flash:0,visible:false,order:NaN,hs:[],target:NaN};
 if(sets){const by={};model.traverse(o=>{if(o.isMesh)by[o.name]=o;});let node=null;model.traverse(o=>{if(o.userData?.card)node=o;});model.updateMatrixWorld(true);const foot=k.card.foot||(k.card.foot={S0:footRow(by.S0),S1:footRow(by.S1)});foot.x=foot.S0.x;i.card={sets,by,node,list:k.card.art||{},view:{v:'S',m:1,off:0},art:'0',foot};showCard(i);}
 i.poses=restPoses(k,model,mixer,actions);stats.created++;return i;}
// R2291: 빠진 몹 대신 선 색 변형은 3D 에서도 2D 와 같은 색표(mob-roster-r2291 TINT)로 물든다. 같은 모델·같은 색끼리 재질을 함께 쓰고, 먹선과 보통 몹은 그대로.
const TINTED=new WeakMap();
function tinted(m,name,q){let per=TINTED.get(m);if(!per)TINTED.set(m,per=new Map());let c=per.get(name);if(c)return c;
 const rgb=[1,3,5].map(i=>(parseInt(q.c.slice(i,i+2),16)/255).toFixed(4)).join(','),hook=m.onBeforeCompile,key=m.customProgramCacheKey;c=m.clone();
 c.onBeforeCompile=function(shader,...a){hook?.call(this,shader,...a);const at=shader.fragmentShader.lastIndexOf('}');
  shader.fragmentShader=shader.fragmentShader.slice(0,at)+`vec3 r2291A=clamp((gl_FragColor.rgb*${q.b.toFixed(3)}-.5)*${q.t.toFixed(3)}+.5,0.,1.),r2291C=vec3(${rgb});
r2291C+=dot(r2291A-r2291C,vec3(.3,.59,.11));float r2291L=dot(r2291C,vec3(.3,.59,.11)),r2291N=min(r2291C.r,min(r2291C.g,r2291C.b)),r2291X=max(r2291C.r,max(r2291C.g,r2291C.b));
if(r2291N<0.)r2291C=r2291L+(r2291C-r2291L)*r2291L/(r2291L-r2291N);if(r2291X>1.)r2291C=r2291L+(r2291C-r2291L)*(1.-r2291L)/(r2291X-r2291L);
gl_FragColor.rgb=mix(r2291A,r2291C,${q.k.toFixed(3)});
}`;};
 c.customProgramCacheKey=function(){return(key?.call(this)||'')+'|r2291-'+name;};c.userData.r2291=name;c.needsUpdate=true;per.set(name,c);return c;}
function tintBody(i,name){const L=window.__STORYWORLD_MOB_ROSTER_R2291__?.tints,q=name&&L&&Object.hasOwn(L,name)?L[name]:null;if(!q)return;const one=m=>!m||m.userData?.r2291||m.userData?.r1450Fx?m:tinted(m,name,q);
 for(const o of i.meshes)if(!o.userData.r1410Ink)o.material=Array.isArray(o.material)?o.material.map(one):one(o.material);}
// R1988: 지금 보기와 그림의 그물 하나만 보이게, 왼쪽은 거울
function showCard(i){const c=i.card,on=c.view.v+c.art;for(const n in c.by)c.by[n].visible=n===on;const u=c.unit||1;c.node.scale.set(c.view.m*u,u,u);}
// 보기가 바뀌면 같은 시각의 그 보기 동작으로 바로 갈아탄다(두 보기의 뼈 값을 섞으면 그림이 구겨진다)
function turnCard(i){const c=i.card,q=cardView(i.yaw,c.seen?c.view:null);c.seen=true;if(q.v!==c.view.v){const from=i.actions,to=c.sets[q.v];for(const p in to){to[p].a.time=from[p].a.time;from[p].a.enabled=false;from[p].a.setEffectiveWeight(0);}i.actions=to;}c.view=q;i.g.rotation.y=CAM_YAW+q.off;}
// 선 그림이 아닌 그림이 나와 있는 동안과 그때 끊긴 순간은 동작끼리 섞지 않는다(그림마다 뼈 값의 뜻이 다르다)
function artCard(i,pose){const c=i.card,was=c.art;c.art=cardArt(c.list[CARD_POSE[pose]+c.view.v],i.actions[pose].a.time);if(c.art!=='0'||was!=='0')for(const [p,q] of Object.entries(i.actions)){const w=p===pose?1:0;i.w[p]=w;q.a.enabled=w>0;q.a.setEffectiveWeight(w);}showCard(i);}
// R1791: 쓰러진 몸이 한 장면에 툭 없어지지 않게 마지막 FADE_OUT 초 동안 옅어진다. 재질은 같은 종류끼리 함께 쓰므로 그 몹의 복사본만 옅게 한다(셰이더 손질과 묶음 열쇠를 옮겨 새로 굽지 않는다).
const FADE_OUT=.4,fadeLevel=left=>Number.isFinite(left)?Math.max(0,Math.min(1,left/FADE_OUT)):1;
// R1988: 영웅 앞에 선 2D 몹은 옅게 그려 영웅이 보인다(mobs-r109 seeAlpha). 부조 인형도 그 값을 따른다
const seeLevel=(a,card)=>card&&typeof a==='number'&&Number.isFinite(a)&&a<.97?Math.max(.3,a):1;
function fadeBody(i,f){
 if(f>=1){if(i.own){for(const [o,m] of i.own.base)o.material=m;for(const c of i.own.mats.values())c.dispose();i.own=null;}return;}
 if(!i.own){const mats=new Map(),own=m=>{let c=mats.get(m);if(!c){c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;mats.set(m,c);}return c;};
  i.own={mats,base:i.meshes.map(o=>[o,o.material])};for(const o of i.meshes)o.material=Array.isArray(o.material)?o.material.map(own):own(o.material);}
 for(const [m,c] of i.own.mats)c.opacity=m.opacity*f;}
function dispose(i){try{fadeBody(i,1);i.g.removeFromParent();i.mixer.stopAllAction();i.mixer.uncacheRoot(i.model);}catch(e){fail(e);}
 /* R1402: SU.clone 은 몹마다 새 Skeleton 을 만들고 렌더러가 그 뼈 텍스처(GPU)를 만든다 — 몹이 사라질 때 놓아 준다(공유 지오메트리·재질은 그대로). */
 try{const sk=new Set();i.model.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)sk.add(o.skeleton);});for(const s of sk)s.dispose();}catch(e){fail(e);}
 inst.delete(i.id);stats.disposed++;}
function attach(r,i){if(i.g.parent!==r.scene){i.g.removeFromParent();r.scene.add(i.g);}}
function hide(i){i.g.visible=false;i.visible=false;if(i.g.userData?.r3690Off)delete i.g.userData.r3690Off;}
function hideAll(){for(const i of inst.values())hide(i);}
/*r3458:begin*/
// R3458: 3D 몹이 한 화면에 많을 때(한도 60) 먼 몹은 몸을 둘러싼 껍질만 덜 그린다. 가까운 열여섯은 그대로, 그 밖은 PC 는 흰 테만·휴대폰과 저사양은 먹선까지 뺀다. 경계(16~19)에서는 하던 대로 두어 껌벅이지 않는다.
const LEAN_R3458={near:16,far:20};
function leanLevel(rank,prev){if(rank<LEAN_R3458.near||(rank<LEAN_R3458.far&&!prev))return 0;return settings?.lowFx||window.matchMedia?.('(pointer:coarse)')?.matches?2:1;}
function thin(i,lv){if(i.card||(i.leanR3458||0)===lv)return;i.leanR3458=lv;for(const o of i.meshes)if(o.userData.r1410Ink)o.visible=lv===0||(lv===1&&!(o.userData.r1410Slot>0));}
/*r3458:end*/
function setOrder(i,order){if(!Number.isFinite(order)||order===i.order)return;i.order=order;for(const o of i.meshes)o.renderOrder=o.userData.r1410Ink?order-1-(o.userData.r1410Slot||0)*.5:order;}

// 2D 몸 그림 칸의 알파 상자(보이는 키 비율) — 그림·칸마다 한 번만 잰다.
const alphaCache=new WeakMap();let probe=null;
function visibleFrac(c){const im=c.image,r=c.sourceRect;if(!im||!Array.isArray(r))return null;const [sx,sy,sw,sh]=r.map(Math.round);if(!(sw>2&&sh>2))return null;
 let per=alphaCache.get(im);if(!per){per=new Map();alphaCache.set(im,per);}const key=sx+','+sy+','+sw+','+sh;if(per.has(key))return per.get(key);
 let v=null;try{const W=Math.min(96,sw),H=Math.min(128,sh);probe=probe||document.createElement('canvas');probe.width=W;probe.height=H;const g=probe.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,W,H);g.drawImage(im,sx,sy,sw,sh,0,0,W,H);
  const d=g.getImageData(0,0,W,H).data;let top=-1,bot=-1;for(let y=0;y<H&&top<0;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){top=y;break;}
  for(let y=H-1;y>=0&&bot<0;y--)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){bot=y;break;}
  if(top>=0&&bot>=top)v=(bot-top+1)/H;stats.measured++;}catch(_){v=null;}
 per.set(key,v);return v;}
const quadH=c=>{const p=c.points;if(!Array.isArray(p)||p.length!==4)return NaN;return (Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1])+Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]))/2;};
// R1316b: 표본은 화면 픽셀 ÷ pxPerUnit(줌과 무관한 값)으로 저장하고, 화면 키는 매 프레임 지금 줌으로 다시 셈(R217 시야 배율을 바꿔도 따라감).
// R1988: 부조 인형의 키 = 2D 칸(원화 512 화소, 1 m 가 200 화소)이 그려진 높이 × 원화의 몸 키 × fit(서 있는 2D 그림이 선 그림보다 작은 비율).
// 2D 그림을 화소로 재면 R1393 이 둘레에 덧그린 테까지 들어가 3~8% 커졌다.
const cardSize=(points,card)=>{const q=quadH({points}),v=q*Number(card?.px)*200/512*(Number(card?.fit)||1);return v>0&&Number.isFinite(v)?v:NaN;};
// R1988: 2D 의 발 줄(칸의 488/512)이 서 있는 자리(anchorY)보다 올라간 화소 수. 떠 있는 몹은 2D 가 몇 화소 더 띄워 그린다(mobs-r109). 튀는 값은 키의 -.05~.45배로 자른다
const cardLift=(points,anchorY,target)=>{const q=quadH({points});if(!(q>0)||!Number.isFinite(anchorY)||!(target>0))return 0;const top=(points[0][1]+points[1][1])/2,bot=(points[2][1]+points[3][1])/2,v=anchorY-(top+(bot-top)*488/512);return Number.isFinite(v)?Math.max(-.05*target,Math.min(.45*target,v)):0;};
function liftCard(i,r,rows,dead,t){const P=r.projection,ppu=pxPerUnit(r),dt=Math.max(0,Math.min(.1,t-i.liftT));i.liftT=t;let goal=i.liftGoal??0;
 if(dead)goal=0;else if(i.pose!=='attack'&&typeof P.worldToScreen==='function'){const k=KINDS[i.kind],re=k.size||k.test,c=rows.find(c=>re.test(String(c.sourcePath||'')))||rows[0];if(c&&ppu>0)goal=cardLift(c.points,Number(P.worldToScreen(i.x,i.y,i.h)?.y),i.target)/ppu;}
 i.liftGoal=goal;i.lift=Number.isFinite(i.lift)&&Number.isFinite(dt)?i.lift+(goal-i.lift)*Math.min(1,dt*(dead?7:4)):goal;}
/** 2D 그림에서 키를 잰다. 새 원화가 아직 안 읽혀 옛 그림이 그려지는 동안(30 장면 뒤)은 옛 그림의 보이는 키로 어림만 하고, 새 원화가 나오면 버리고 다시 잰다.
 *  옛 그림 칸을 새 원화 칸(512 화소)으로 셈하면 키가 절반이 되고, 여섯 번 재면 그대로 굳었다. */
function sizeFrom(i,rows,ppu,k,card,frames,frac=visibleFrac){const done=i.hs.length>=6;if(Number.isFinite(i.targetU)&&done&&!i.guess)return false;
 const re=k.size||k.test;let main=rows.filter(c=>re.test(String(c.sourcePath||''))),guess=false;
 if(main.length){if(i.guess){i.hs.length=0;i.guess=false;}}else if(!done&&(!k.size||(i.guess||!i.hs.length)&&frames-(i.born||0)>30)){main=rows;guess=!!k.size;}
 for(const c of main){const own=!!card&&!guess,f=own?1:frac(c),q=own?cardSize(c.points,card):quadH(c);if(f>0&&q>0){i.hs.push(f*q/ppu);i.guess=guess;if(k.size&&!guess){(i.cs??=[]).push(q/ppu);i.csP=sheetOf(c);}break;}}
 if(i.hs.length){const s=[...i.hs].sort((a,b)=>a-b);i.targetU=s[s.length>>1];i.target=i.targetU*ppu;}
 // R2782: 새 원화를 기다리는 동안(30 장면)은 지금 그려지는 옛 그림의 보이는 키를 빌린다. 비워 두면 몹이 처음 나타날 때 잠깐 아주 작게 보였다. 굳는 값(hs·targetU)은 안 남긴다
 else for(const c of rows){const v=frac(c)*quadH(c)/ppu;if(v>0){i.tmpU=v;i.target=v*ppu;break;}}
 return true;}
/** R2813: 2D 는 나타난 뒤 0.6초 동안 제 기준 키를 찾아가며 크기가 바뀐다(mob-dir-art-r1377 lock35). 처음 여섯 장면만 재고 굳히면 같은 몹이 만날 때마다 최대 25% 다르게 보였다.
 *  → 다 잰 뒤에도 같은 시트가 0.5초 넘게 고른 크기로 그려지고 그 값이 4% 넘게 다르면 천천히 따라간다. 숨쉬기·짧은 튐·칸 크기가 다른 시트·공격과 피격 자세에는 움직이지 않는다. */
const sheetOf=c=>String(c?.sourcePath||'').replace(/:[^]*$/,'');
/* R3491: 판(card)은 sizeFrom 이 몸 키로 재므로 여기서도 몸 키로 잰다. 칸 전체를 재면 0.5초 뒤부터 1.5~1.8배로 커졌다 */
// R4070: 크기를 다 찾아 더 움직이지 않는가(i.calmR4070). 찾는 동안 2D 명령을 옮겨 실으면 잰 값이 1~2% 달라져 굳으므로, 고르게 자리 잡은 뒤에만 참. 옮겨 실은 명령(movedR4070)은 새로 잰 것이 아니라 표본에 안 넣는다.
function settleSize(i,rows,ppu,k,t,card){if(!(i.cellU>0)||!i.csP||i.guess||!(ppu>0)||!Number.isFinite(t))return false;
 const L=i.rs??=[],last=L.length?L[L.length-1][0]:-Infinity;if(t<last){L.length=0;i.goalT=undefined;}
 if((i.pose==='idle'||i.pose==='walk')&&(t<last||t-last>=.045)){const c=rows.find(c=>(k.size||k.test).test(String(c.sourcePath||''))&&sheetOf(c)===i.csP),q=c&&!c.movedR4070?(card?cardSize(c.points,card):quadH(c))/ppu:0;
  if(q>0){L.push([t,q]);while(L.length>8&&t-L[0][0]>.7)L.shift();
   if(L.length>=8&&t-L[0][0]>=.5){const s=L.map(x=>x[1]).sort((a,b)=>a-b),m=s[s.length>>1],even=s[s.length-2]/s[1]<1.04;if(even&&(t-i.goalT<1||Math.abs(m/(i.goalU||i.cellU)-1)>.04)){if(!(t-i.goalT<1))i.goalT=t;i.goalU=m;}
    i.calmR4070=even&&!(t-i.goalT<1)&&Math.abs(q/(i.goalU||i.cellU)-1)<=.04;}else i.calmR4070=false;}}
 const dt=Math.max(0,Math.min(.1,t-i.settleT))||0;i.settleT=t;if(!i.goalU||i.goalU===i.cellU)return false;
 const gap=i.goalU/i.cellU,r=Math.abs(gap-1)<.002?gap:1+(gap-1)*Math.min(1,dt*5);i.cellU=r===gap?i.goalU:i.cellU*r;i.targetU*=r;return true;}
function measure2D(i,rows){const ppu=hostRenderer?pxPerUnit(hostRenderer):0;if(!(ppu>0)||!sizeFrom(i,rows,ppu,KINDS[i.kind],kinds[i.kind]?.card,stats.frames))return;
 if(i.cs)i.cellU=[...i.cs].sort((a,b)=>a-b)[i.cs.length>>1];}
function pxPerUnit(r){const p=r.projection;return p.tile*p.zoom*Math.sqrt(1.5);}
// 화면에서의 세로 폭은 서 있는 키만이 아니라 몸 길이(깊이)도 기울어진 카메라에 비쳐 생긴다(사냥개처럼 긴 몸).
// → 지금 방향으로 돌린 쉬는 자세 상자의 8 꼭짓점을 게임 투영(worldToScreen)으로 비춰 세로 폭을 재고, 그 폭이 2D 의 보이는 키와 같도록 크기를 정한다.
const S0=.5;
function spanAt(i,r,yaw){const k=kinds[i.kind],R=k.rest,c=Math.cos(yaw),s=Math.sin(yaw),P=r.projection;if(!R||typeof P.worldToScreen!=='function')return NaN;let lo=Infinity,hi=-Infinity;
 for(const x of [R.x0,R.x1])for(const z of [R.z0,R.z1])for(const y of [0,R.h]){const wx=(x*c+z*s)*S0,wz=(-x*s+z*c)*S0;const q=P.worldToScreen(i.x+wx,i.y+wz,i.h+y*S0);const v=Number(q?.y);if(Number.isFinite(v)){lo=Math.min(lo,v);hi=Math.max(hi,v);}}
 return hi-lo;}
// R2003: 표에 px(1 m = 원화 몇 화소)를 적은 몹은 2D 칸(512)이 화면에 그려진 크기에서 바로 배율을 셈한다. 처음 본 방향의 그림 키에 맞추면
//  옆으로 긴 몹(여우·구두·탄환)이 돌 때마다 커졌다 작아졌다 하고 2D 와 크기가 달랐다. 이 길에서는 방향·자세가 바뀌어도 크기가 같다.
//  u 는 높이 한 칸(칸·줌·√1.5)으로 잰 값이고 몸의 가로 한 칸은 칸·줌·√2 로 보이므로 그 비를 곱한다.
const UNIT_R=Math.sqrt(1.5/2),artScale=(kind,u)=>{const a=NEW3D[kind]?.px;return a>0&&u>0&&Number.isFinite(u)?u*a/512*UNIT_R:NaN;};
// R1988: 세운 판 1m 가 화면에서 차지하는 세로 비율(applyEye 가 늘린 만큼 포함)
const camEl=r=>{const e=r?.camera?.matrixWorld?.elements;return e?Math.asin(Math.max(-1,Math.min(1,e[9]/Math.hypot(e[8],e[9],e[10])))):NaN;},cardTall=(kind,r)=>{const el=camEl(r),q=eyeMatrix(CAM_YAW,el,EYE[kind]);return q?q[5]:1;};
// R3670: px 를 안 적은 몹은 '지금 방향의 화면 키'를 2D 키에 맞춰서, 돌 때마다 몸 배율이 12~49% 바뀌었다(길거나 날개 큰 몹일수록 심함).
//  → 쉬고 걷는 자세를 24방향으로 돌려 본 화면 키(배율 1, 화소)의 조화평균 하나로 셈한다. 평균 크기는 예전과 같고, 방향·걸음에 따라 바뀌지 않는다. 못 재면 NaN(예전 길).
const steadyMemo=new WeakMap(),STEADY_N=24;
function steadyPx(i,r){const P=i?.poses,C=r?.camera,e=C?.matrixWorld?.elements,p=C?.projectionMatrix?.elements,H=r?.projection?.height;if(i?.card||!P?.length||!e||!p||p[11]!==0||!(H>0))return NaN;
 const L=Math.hypot(e[4],e[5],e[6]),u=[e[4]/L,e[5]/L,e[6]/L],el=Math.asin(Math.max(-1,Math.min(1,e[9]/Math.hypot(e[8],e[9],e[10])))),unit=Math.abs(p[5])*H/2/L,key=i.kind+'|'+el.toFixed(4);
 let per=steadyMemo.get(P);if(!per)steadyMemo.set(P,per=new Map());let v=per.get(key);
 if(v===undefined){let sum=0;for(let j=0;j<STEADY_N;j++){const yaw=j/STEADY_N*Math.PI*2,flip=flipped(i.kind,yaw,false),ry=yaw+turn(i.kind,yaw)+wide(i.kind,yaw,flip),m=eyeMatrix(ry,el,EYE[i.kind]),c=Math.cos(ry),s=Math.sin(ry);let q=[u[0]*c-u[2]*s,u[1],u[0]*s+u[2]*c];// 몸 좌표에서 본 화면 위쪽
   if(m)q=[m[0]*q[0]+m[1]*q[1]+m[2]*q[2],m[4]*q[0]+m[5]*q[1]+m[6]*q[2],m[8]*q[0]+m[9]*q[1]+m[10]*q[2]];if(flip)q[0]=-q[0];
   for(const pts of P){let lo=Infinity,hi=-Infinity;for(const a of pts){const y=a[0]*q[0]+a[1]*q[1]+a[2]*q[2];if(y<lo)lo=y;if(y>hi)hi=y;}sum+=1/(hi-lo);}}
  v=STEADY_N*P.length/sum;if(!(v>1e-3&&Number.isFinite(v)))v=NaN;per.set(key,v);}
 return v*unit;}
function scaleFor(i,r){const A=artScale(i.kind,i.cellU);if(A>0)return A*(i.grow||1);let px=i.target;if(!(px>8)){const h=Math.max(16,typeof actorHeight==='function'?actorHeight():60);px=h;}
 const k=kinds[i.kind];if(k?.card)return px/(pxPerUnit(r)*k.card.px*cardTall(i.kind,r));// R1988: 판은 원화와 같은 비율이라 2D 로 잰 키에 바로 맞춘다
 const even=steadyPx(i,r);if(even>0)return px/even;
 const span=spanAt(i,r,Number.isFinite(i.yaw)?i.yaw:0);if(span>1)return S0*px/span;
 return px/(pxPerUnit(r)*k.height);}

// R2323: 표에 px 를 적은 부조 인형은 다른 새 3D 와 같은 길(artScale)로 크기를 셈하고, 판의 제 단위(칸 = card.px m)는 그림 마디 배율로 맞춘다(화면 크기는 위 셈과 같다).
const cardUnit=(i,r)=>{const A=artScale(i.kind,i.cellU);return i.card&&A>0?i.cellU/(kinds[i.kind].card.px*cardTall(i.kind,r))/A:1;};
// R1403: 공격 준비(예고)·타격 순간에는 피격 움찔이 공격 자세를 덮지 않는다(기본 공격 .23초마다 맞으면 .3초 넘는 Hit 클립이 끝나지 않아 휘두름 예고가 안 보였다). 판정·피해·flash 그대로, 회수부터 다시 움찔.
const teleR1403=e=>{try{if(!e||e.state!=='attack')return false;if(e.rangedWindup>0)return true;const a=e.attack;if(!a||a.storyWorldPose5||!Number.isFinite(a.elapsed))return false;const s=a.shape154||e.combatProfile?.attackShape,W=Number.isFinite(a.castWindup150)?a.castWindup150:Number(s?.windup);return Number.isFinite(W)&&a.elapsed<W+(Number(s?.active)||0);}catch(_){return false;}};
// R1797: 멀리서 쏘는 몹(R1210)은 준비·발사 동안 진짜 e.attack 이 없고 2D 를 그릴 때만 가짜 공격을 넣는다 → 3D 몸은 가만히 서 있었다. 닿는 순간을 맞춘 몹(STRIKE)은 이때도 공격 동작을 한다.
const shotR1210=(e,kind)=>{const q=e?.r1210;return q&&!e.attack&&Object.hasOwn(STRIKE,kind)&&(q.mode==='windup'||q.mode==='fire')?q:null;};
function choosePose(i,e,dead,t){
 if(dead)return 'death';
 const fl=Number(e?.flash)||0;if(fl>0&&fl>i.flash+1e-6&&(window.__STORYWORLD_BOSS_LIFE_R1484__?.retrigger?.(i,t)??true))i.hitAt=t;i.flash=fl;
 if(Number.isFinite(i.hitAt)&&t-i.hitAt<i.actions.hit.clip.duration&&shotR1210(e,i.kind)?.mode!=='windup'&&!window.__STORYWORLD_WALK_PACE_R2380__?.keep?.(i,e,teleR1403(e))&&!teleR1403(e))return 'hit';/* R2380: 걷는 중에 맞으면 걷기를 잇는다 */
 // cast 클립은 이 세 모델에 없으므로(GLB 5동작) 아래 줄은 타지 않는다(R1382 구조 유지).
 if(e?.r1343Cast&&i.actions.cast)return 'cast';
 if(e?.state==='attack'||shotR1210(e,i.kind))return 'attack';
 // R2054: 엔진 원거리 공격은 쏘는 순간 상태가 곧바로 바뀌어 새 3D 가 쏘는 자세를 한 칸도 못 보이고 섰다 → 준비를 끝까지 마친 몹은 잠깐 그 자세를 잇는다(2D 와 같게). 끊긴 준비는 잇지 않는다. 표(NEW3D)의 몹만 — 먼저 심사를 통과한 몹은 심사받은 그대로 둔다.
 // R2550: 앞쪽 몹(염소머리 악마 등 STRIKE 표)도 잇는다. 내리친 자세를 한 장면도 못 보이고 등을 돌려 걸어갔다. R2550 을 끄면 예전 그대로.
 if(!i.card&&(Object.hasOwn(NEW3D,i.kind)||window.__STORYWORLD_MOB_MOTION_R2550__?.on?.()&&Object.hasOwn(STRIKE,i.kind))&&i.pose==='attack'&&t<i.shotUntil)return 'attack';
 if(i.card&&i.pose==='attack'&&i.shot&&i.strikeT>=.4&&i.strikeT<.92)return 'attack';// R1988: 멀리서 쏘는 공격은 닿는 순간 상태가 사라진다 → 뻗은 자세와 거두는 동작까지 잇는다(준비 중에 끊긴 것은 바로 그침)
 const mv=e&&((e.moving===true||Math.hypot(Number(e.moveDX)||0,Number(e.moveDY)||0)>1e-4)&&e.state!=='idle'||e.r1439Moving===true);/* R1439: 실제로 걷는데 상태가 idle 로 남은 몹도 걷기 클립 */
 if(mv&&window.__STORYWORLD_WALK_PACE_R2380__?.walking?.(e))window.__STORYWORLD_BOSS_LIFE_R1484__?.walk?.(i,true,t,true);/* R2380: 스스로 걷는 것이 확실하면 .22초를 기다리지 않는다 */
 return (window.__STORYWORLD_BOSS_LIFE_R1484__?.walk?.(i,mv,t)??mv)?'walk':'idle';
}
// 공격 중 몸 방향 = 판정 각(R444 atkAngle 과 같은 순서): 근접 e.attack.angle(R1028 가짜 공격 자세 storyWorldPose5 는 제외) > 원거리 rangedAim > 진행 중 R61 동작 각.
// 엔진 각은 atan2(dy,dx), 이 모델 yaw 는 atan2(dx,dy) 라 바꿔 넣는다. 없으면 NaN(→ 영웅 쪽).
function atkYaw(e){try{const a=e.attack;let g=null;if(a&&!a.storyWorldPose5&&Number.isFinite(a.angle))g=a.angle;else if(e.rangedWindup>0&&Number.isFinite(e.rangedAim))g=e.rangedAim;
 else if((e.r1210?.mode==='windup'||e.r1210?.mode==='fire')&&Number.isFinite(e.r1210.aim?.a))g=e.r1210.aim.a;
 else{const r=e.r61Action;if(r&&Number.isFinite(r.angle)&&typeof time==='number'&&time<Number(r.endAt))g=r.angle;}return g==null?NaN:Math.atan2(Math.cos(g),Math.sin(g));}catch(_){return NaN;}}
// R1791: 공격 동작의 닿는 순간(동작 길이의 비율)을 게임 판정 순간에 맞춘다. 표에 적은 몹만 — 나머지는 예전처럼 상태가 바뀐 뒤 흐른 시간으로 재생.
const SHOT_HOLD=.3;const STRIKE={rootTracker:.5};
STRIKE.rootRetainer=STRIKE.erosionSentry=.5;// R1806·R1807
 STRIKE.bogMage=.5;// R1809
 STRIKE.mudSpider=.5;// R1808
STRIKE.ashMoth=.5;
STRIKE.eggKeeper=.5;STRIKE.memoryCarrier=.5;STRIKE.ramDemon=.5;STRIKE.scentTracker=.5;STRIKE.clothWatcher=.5;STRIKE.vialCarrier=.5;STRIKE.ruinCore=.5;STRIKE.sentryAngel=.5;STRIKE.sealHeap=.5;for(const id in NEW3D)STRIKE[id]=NEW3D[id].strike??.5;
// R1801: 옛 3D 를 대신하는 몹(위 표, R1791~)은 2D/3D 단추로만 켠다. 늘 3D 인 지역(R1326: ep1b01~08)에서도 단추를 안 고른 자동 검사 화면은 예전 모델 하나만 그린다(둘이 겹치지 않게).
// R2792: 옛 시간수문장(r1450) 서른아홉. 이 가운데 열셋(19·21~23·26·28·30~32·40·43·45·48)은 부조 인형을 쓰다가 되돌렸다. 앞모습은 좋은데 몸이 납작해 옆을 보면 막대처럼 얇아졌다 → 옆을 볼수록 카메라 쪽으로 돌려세운다(값 = 도, 옆모습 폭이 앞모습의 85% 안팎이 되는 가장 작은 값).
//  동작도 닿는 순간(절반)에 맞춘다. 무엇을 3D 로 고르는지는 예전 그대로라 swapped 에는 넣지 않는다.
const GATE_TURN={timeGate01:35,timeGate02:50,timeGate03:50,timeGate04:50,timeGate05:50,timeGate06:54,timeGate08:50,timeGate09:54,timeGate10:45,timeGate11:35,timeGate12:54,timeGate13:50,timeGate14:54,timeGate15:50,timeGate16:0,timeGate17:54,timeGate18:45,timeGate19:54,timeGate21:45,timeGate22:54,timeGate23:50,timeGate25:0,timeGate26:0,timeGate28:0,timeGate30:50,timeGate31:25,timeGate32:0,timeGate34:50,timeGate36:0,timeGate37:0,timeGate38:0,timeGate39:50,timeGate40:45,timeGate41:35,timeGate43:50,timeGate44:0,timeGate45:54,timeGate46:45,timeGate48:0};for(const id in GATE_TURN)STRIKE[id]=.5;
const swapped=kid=>Object.hasOwn(STRIKE,kid)&&!Object.hasOwn(GATE_TURN,kid);
function strikeTime(i,e,d,s,dt){const hit=d*s,num=v=>typeof v==='number'&&Number.isFinite(v),A=e?.attack,a=A&&!A.storyWorldPose5&&num(A.elapsed)?A:null,rw=Number(e?.rangedWindup)||0,q=a?null:shotR1210(e,i.kind);let t;i.strikeHit=hit;i.strikeLeft=NaN;/* R2550: 닿기까지 남은 초와 준비 시간(strikeWind) */
 if(a){const sh=a.shape154||e.combatProfile?.attackShape||{},W=Math.max(.05,num(a.castWindup150)?a.castWindup150:num(sh.windup)?sh.windup:.45),rest=Math.max(.05,(num(sh.active)?sh.active:.15)+(num(sh.recovery)?sh.recovery:.35)),el=Math.max(0,a.elapsed);i.strikeLeft=W-el;i.strikeWind=W;
  t=el<W?hit*el/W:hit+(el-W)*Math.max(1,(d-hit)/rest);}
 else if(q&&typeof time==='number'&&num(q.t0)){const el=Math.max(0,time-q.t0),W=Math.max(.05,num(q.windup)?q.windup:.6);i.strikeLeft=q.mode==='windup'?Math.max(0,W-el):-el;i.strikeWind=W;t=q.mode==='windup'?hit*Math.min(1,el/W):hit+el;}// 멀리서 쏘기(R1210): 준비가 끝나 쏘는 순간에 닿는다
 else if(rw>0){if(!(i.strikeRw>0)||rw>i.strikeRw+1e-3)i.strikeWind=rw;i.strikeLeft=rw;const from=rw>(i.strikeRw||0)+1e-3?0:Math.min(i.strikeT||0,hit);t=Math.max(from,hit-rw);if(rw<=.12&&typeof time==='number')i.shotUntil=time+rw+SHOT_HOLD;else i.shotUntil=0;}// 남은 준비 시간이 0 이 되는 순간에 닿는다
 else{t=((i.strikeT||0)+(num(dt)?dt:0))%(d+.25);if(!i.card&&typeof time==='number'&&time<i.shotUntil)i.strikeLeft=i.shotUntil-SHOT_HOLD-time;}// R2550: 닿은 뒤 지난 시간
 if(a||q||rw>0)i.shot=!a;i.strikeRw=a?0:rw;return i.strikeT=Math.max(0,Math.min(d*.999,t));}
// R2550: 공격 박자(겨눔을 빨리 보이고 버티다 짧게 휘두름). 파일이 없으면 예전 시각 그대로. 닿는 순간은 같다
const paced=(i,t,d)=>window.__STORYWORLD_MOB_MOTION_R2550__?.strike?.(t,d,STRIKE[i.kind],i.strikeLeft,i.strikeWind)??t;
// R1791: 2D 원화는 눈높이(약 18도)로 그려졌는데 게임 카메라는 35도 위라, 덩치 낮은 몹은 등만 보이고 다리·얼굴이 숨는다.
//  표에 적은 몹은 세로를 cos(눈)/cos(카메라)배, 카메라 쪽 깊이를 sin(눈)/sin(카메라)배로 바꿔 낮은 눈높이로 본 모습이 되게 한다(발은 땅에, 화면 가로 그대로).
const EYE={rootTracker:18};
EYE.rootRetainer=EYE.erosionSentry=18;// R1806·R1807
 EYE.bogMage=18;// R1809
 EYE.mudSpider=18;// R1808
EYE.ashMoth=12;// 떠 있는 몸이라 원화가 더 낮은 눈높이로 그려졌다
EYE.eggKeeper=12;EYE.memoryCarrier=14;EYE.ramDemon=12;EYE.scentTracker=12;EYE.clothWatcher=12;EYE.vialCarrier=12;EYE.ruinCore=14;EYE.sentryAngel=12;EYE.sealHeap=12;for(const id in NEW3D)EYE[id]=NEW3D[id].eye;
// R1793: 원화의 옆 그림은 똑바른 옆모습이 아니라 머리를 우리 쪽으로 튼 비스듬한 그림이다 → 옆을 볼수록 카메라 쪽으로 돌려세운다(앞·뒤에서는 0, 사이는 이어짐).
const TURN={eggKeeper:28};TURN.bogMage=24;/* R1809 */TURN.memoryCarrier=28;TURN.ramDemon=28;TURN.scentTracker=14;TURN.clothWatcher=35;TURN.vialCarrier=30;TURN.ruinCore=35;TURN.sentryAngel=18;TURN.sealHeap=25;for(const id in NEW3D)if(NEW3D[id].turn)TURN[id]=NEW3D[id].turn;for(const id in GATE_TURN)if(GATE_TURN[id])TURN[id]=GATE_TURN[id];
const turn=(kind,yaw)=>{const deg=TURN[kind];return deg&&Number.isFinite(yaw)?deg*Math.PI/180*Math.sin(CAM_YAW-yaw):0;};
function eyeMatrix(yaw,el,deg){const a=Number(deg)*Math.PI/180;if(!Number.isFinite(yaw)||!(a>0)||!(el>.05&&el<1.5)||Math.abs(el-a)<1e-6)return null;
 const sy=Math.cos(a)/Math.cos(el),sz=Math.sin(a)/Math.sin(el),f=CAM_YAW-yaw,x=Math.sin(f),z=Math.cos(f),k=sz-1;// (x,z) = 몸 좌표에서 본 카메라 쪽
 return [1+k*x*x,0,k*x*z,0, 0,sy,0,0, k*x*z,0,1+k*z*z,0, 0,0,0,1];}
// R2046: 한 손만 내민 몹은 왼쪽을 볼 때 손이 몸 뒤로 숨는다 → mirror:true 인 몹은 2D 그림처럼 화면 왼쪽을 볼 때 좌우를 뒤집는다. 앞·뒤를 보는 경계(±10도)에서는 하던 대로 두어 깜빡이지 않게.
const flipped=(kind,yaw,prev)=>{if(!Object.hasOwn(NEW3D,kind)||!NEW3D[kind].mirror)return false;if(!Number.isFinite(yaw))return !!prev;const s=Math.sin(CAM_YAW-yaw);return s>.174?true:s<-.174?false:!!prev;};
// R2047: 옆이 트인 얇은 몸(문틀)은 앞·뒤를 보면 막대로 보인다 → open:도 인 몹은 카메라에서 본 각이 늘 open~180-open 안에 들게 돌려 열린 면을 보인다. 왼쪽·오른쪽은 flipped 가 정한 쪽을 따른다(mirror:true 와 함께 쓴다).
const wide=(kind,yaw,flip)=>{const deg=Object.hasOwn(NEW3D,kind)&&NEW3D[kind].open;if(!(deg>0)||!Number.isFinite(yaw))return 0;const f=yaw+turn(kind,yaw)-CAM_YAW,a=Math.atan2(Math.sin(f),Math.cos(f))*(flip?-1:1),lo=deg*Math.PI/180,hi=Math.PI-lo,g=a<0?(a>-Math.PI/2?lo:hi):Math.max(lo,Math.min(hi,a));return (g-a)*(flip?-1:1);};
function applyEye(i,r){const deg=EYE[i.kind];if(!deg||!r?.camera?.matrixWorld)return;const e=r.camera.matrixWorld.elements,m=eyeMatrix(i.g.rotation.y,Math.asin(Math.max(-1,Math.min(1,e[9]/Math.hypot(e[8],e[9],e[10])))),deg);if(!m)return;
 const q=i.model;if(!q.userData.r1791Base){q.updateMatrix();q.userData.r1791Base=q.matrix.clone();q.matrixAutoUpdate=false;}q.matrix.fromArray(m);if(i.flip)q.matrix.scale(new T.Vector3(-1,1,1));q.matrix.multiply(q.userData.r1791Base);q.matrixWorldNeedsUpdate=true;}
// R2322: 부조 인형이 겨누며 물러서거나 내디딜 때 발이 옮겨 간 만큼(게임 좌표). 발밑 그림자(R206)가 이만큼 따라간다.
const FOOT_MAX=1.2;
function footRow(o){const n=o.geometry.attributes.position.count,v=new T.Vector3(),P=[];let lo=Infinity,hi=-Infinity;for(let k=0;k<n;k++){o.getVertexPosition(k,v);P.push([k,v.x,v.y]);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);}
 const low=P.filter(p=>p[2]<=lo+(hi-lo)*.06),by=Math.max(1,Math.ceil(low.length/24)),q=low.filter((_,j)=>j%by===0);return{list:q.map(p=>p[0]),x:q.reduce((s,p)=>s+p[1],0)/q.length};}
function stepOf(i){const c=i?.card;if(!c?.foot||!i.visible||i.pose!=='attack'||c.view.v!=='S')return null;const on='S'+c.art,o=c.by[on],f=c.foot[on];if(!o||!f)return null;
 i.g.updateMatrixWorld(true);const v=new T.Vector3();let x=0,y=0,z=0;for(const k of f.list){o.getVertexPosition(k,v);x+=v.x;y+=v.y;z+=v.z;}const n=f.list.length;x/=n;y/=n;z/=n;
 const a=new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld),ax=a.x,az=a.z,b=new T.Vector3(c.foot.x,y,z).applyMatrix4(o.matrixWorld),dx=ax-b.x,dy=az-b.z,m=Math.hypot(dx,dy);if(!Number.isFinite(m))return null;const s=m>FOOT_MAX?FOOT_MAX/m:1;return{x:dx*s,y:dy*s};}
// R2322 끝
// R2552: 뼈대 몹은 때리며 물러난 만큼(R2551) 그림자가 따라간다
function movedOf(i){return i&&!i.card?(i.visible?window.__STORYWORLD_MOB_MOTION_R2550__?.shift?.(i)??null:null):stepOf(i);}
// R3690 화면 밖 일반 몹은 뼈 계산과 그리기를 쉰다. 전에는 화면 밖 몹도 몸·먹선 껍질을 모두 계산하고 그렸다(dist06 에서 보이는 3D 몸의 절반 안팎).
//  자세 이름·시각·방향은 계속 흐르므로 돌아온 첫 장면의 자세는 쉬지 않은 몹과 같다. 판정·쓰러짐은 엔진 몫이라 상관없다. 보스·죽는 몸·탑은 예전 그대로.
//  종류마다 처음 warm 장면은 밖이라도 그려 그림·셰이더를 미리 올린다(전과 같이, 걸어 들어올 때 멈칫하지 않게).
const OFF_R3690={on:true,side:200,up:90,down:220,warm:3};
function offView(i,r,dead){const k=kinds[i.kind],P=r?.projection,W=P?.width,H=P?.height;if(!OFF_R3690.on||!k||dead||KINDS[i.kind]?.boss||room?.towerR1431===true||!(W>0&&H>0)||typeof P.worldToScreen!=='function')return false;
 if((k.r3690=(k.r3690||0)+1)<=OFF_R3690.warm)return false;
 const q=P.worldToScreen(i.x,i.y,i.h),x=Number(q?.x),y=Number(q?.y),z=i.target>0?i.target:0,m=Math.max(OFF_R3690.side,z*2);if(!q||!Number.isFinite(x+y))return false;
 return x<-m||x>W+m||y<-Math.max(OFF_R3690.up,z*.6)||y>H+Math.max(OFF_R3690.down,z*2.2);}
// 그리기만 끈다(i.visible 은 그대로). PC 는 쉬는 동안 그림을 놓지 않게 표식을 단다(R1432). 휴대폰은 기억 자리가 모자라 예전 규칙대로 놓는다.
function tuck(i){i.g.visible=false;if(!settings?.lowFx&&!window.matchMedia?.('(pointer:coarse)')?.matches)i.g.userData.r3690Off=true;}
function animate(i,e,dead,t,alpha){
 if(i.g.userData?.r3690Off)delete i.g.userData.r3690Off;
 const dt=Number.isFinite(i.lastT)?Math.max(0,Math.min(.1,t-i.lastT)):0;i.lastT=t;
 const pose=choosePose(i,e,dead,t);if(pose!==i.pose){if(pose==='death'||i.pose==='death')fadeBody(i,1);/* R2806: 겹쳐서 옅어진 복사본인 채로 죽으면 R2781 이 재질을 못 알아봐 흩어지지 않는다 → 원래 재질로 돌려놓고 넘긴다. 되살아날 때도 먼저 돌린다 */i.pose=pose;i.poseT=0;i.strikeT=0;i.strikeRw=0;if(!LOOP.has(pose))i.actions[pose].a.reset();}else i.poseT+=dt;
 let tx=NaN;if(e&&!dead){const dx=Number(e.moveDX)||0,dy=Number(e.moveDY)||0;if(pose==='walk'&&Math.hypot(dx,dy)>1e-5)tx=Math.atan2(dx,dy);
  else{tx=atkYaw(e);if(!Number.isFinite(tx)&&typeof player==='object'&&player)tx=Math.atan2(Number(player.x)-e.x,Number(player.y)-e.y);}}
 if(e&&!dead)tx=window.__STORYWORLD_ENEMY_FACE_R444__?.heading?.(e,atkYaw(e))??tx;/* R4270 밀린 쪽·끼인 걸음을 따라 도리도리하지 않게 */
 // R1414: 앞면이 넓고 옆이 얇은 보스(오르간 합창체)는 2D 처럼 늘 정면에 가깝게 — 걷지 않을 때 화면 아래(카메라 쪽, yaw π/4)로 FRONT 비율만큼 끌어당긴다.
 const fw=FRONT[i.kind]||0;if(fw>0&&pose!=='walk'&&Number.isFinite(tx)){let d=CAM_YAW-tx;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;tx+=d*fw;}
 if(Number.isFinite(tx)){if(!Number.isFinite(i.yaw))i.yaw=tx;let df=tx-i.yaw;while(df>Math.PI)df-=Math.PI*2;while(df<-Math.PI)df+=Math.PI*2;i.yaw+=df*Math.min(1,dt*YAW_RATE);}
 i.flip=flipped(i.kind,i.yaw,i.flip);if(i.card)turnCard(i);else i.g.rotation.y=Number.isFinite(i.yaw)?i.yaw+turn(i.kind,i.yaw)+wide(i.kind,i.yaw,i.flip):0;
 for(const k in i.actions){const target=k===pose?1:0,cur=i.w[k]||0;i.w[k]=dt>0?Math.max(0,Math.min(1,cur+(target?1:-1)*dt/FADE)):target;}
 let total=0;for(const k in i.w)total+=i.w[k];total=total||1;
 const speed=e?window.__STORYWORLD_WALK_PACE_R2380__?.rate?.(e)??Math.max(.6,Math.min(1.8,(Number(e.speed)||1)/1.04)):1;/* R2380: 다리 박자 = 실제 걸은 빠르기 */
 for(const [k,A] of Object.entries(i.actions)){const w=(i.w[k]||0)/total;A.a.enabled=w>1e-3;A.a.setEffectiveWeight(w);
  if(LOOP.has(k)){if(A.a.enabled)A.a.time=(A.a.time+dt*(k==='walk'?speed:1))%A.clip.duration;}
  else if(k===pose){const d=A.clip.duration;
   const tt=k==='death'&&e?.deadAt!=null?Math.max(0,t-Number(e.deadAt)):k==='attack'?(STRIKE[i.kind]?paced(i,strikeTime(i,e,d,STRIKE[i.kind],dt),d):i.poseT%(d+.25)):i.poseT;A.a.time=Math.min(d*.999,tt);}}
 if(i.card)artCard(i,pose);
 window.__STORYWORLD_WALK_PACE_R2380__?.flinch?.(i,pose,t);
 if(!i.off&&!window.__STORYWORLD_MOB3D_STYLE_R1325__?.hold?.(i,t))i.mixer.update(0);
 fadeBody(i,dead?fadeLevel((window.__STORYWORLD_BOSS_LIFE_R1484__?.deathHold?.(i,DEATH_HOLD)??DEATH_HOLD)-(t-i.deadAt)):seeLevel(alpha,!!i.card));
 i.g.visible=Math.max(0,Math.min(1,alpha))>.02;i.visible=i.g.visible;
}
// 투영 상자 계산은 근사라(실측 약 .8배) 걷기·쉬기 자세일 때 가끔 실제 꼭짓점을 비춰 재고, 2D 보이는 키와의 비를 천천히 보정한다.
function projH(i,r,n){const cam=r.camera,H=r.projection.height,v=new T.Vector3();let top=Infinity,bottom=-Infinity;i.g.updateMatrixWorld(true);
 i.g.traverse(o=>{const pos=o.isMesh&&!o.userData.r1410Ink&&o.geometry?.attributes?.position;if(!pos)return;const step=Math.max(1,Math.floor(pos.count/n));
  for(let k=0;k<pos.count;k+=step){if(typeof o.getVertexPosition==='function')o.getVertexPosition(k,v);else v.fromBufferAttribute(pos,k);v.applyMatrix4(o.matrixWorld).project(cam);const y=(1-v.y)*H/2;if(Number.isFinite(y)){top=Math.min(top,y);bottom=Math.max(bottom,y);}}});
 return bottom-top;}
const upPx=(r,x,y,h)=>{const P=r.projection;if(typeof P?.worldToScreen!=='function')return NaN;return Number(P.worldToScreen(x,y,h)?.y)-Number(P.worldToScreen(x,y,h+1)?.y);};// 높이 1 이 화면에서 몇 화소인지
function place(i,r,x,y,h){i.x=x;i.y=y;i.h=h;let up=0;if(i.card&&i.lift){const u=upPx(r,x,y,h);if(u>1)up=i.lift*pxPerUnit(r)/u;}i.g.position.set(x,h+up,y);if(i.card){i.card.unit=cardUnit(i,r);showCard(i);}const exact=artScale(i.kind,i.cellU)>0||steadyPx(i,r)>0,c=!exact&&Number.isFinite(i.corr)?i.corr:1;i.g.scale.setScalar(scaleFor(i,r)*c);applyEye(i,r);if(exact||i.off)return;
 if(!i.card&&i.target>8&&(i.pose==='walk'||i.pose==='idle')&&(!(i.corrN>=2)||(stats.frames+(i.salt||0))%12===0)&&r.camera&&r.projection?.height){const m=projH(i,r,240);
  if(m>4){i.corrN=(i.corrN||0)+1;i.corr=Math.max(.6,Math.min(1.8,c*Math.pow(i.target/m,i.corrN<=2?1:.5)));}}}

let frameTime=null;
function consume(r,commands){
 stats.frames++;
 if(!active()||!Array.isArray(commands)){hideAll();return;}
 T=r.T;hostRenderer=r;const t=Number.isFinite(frameTime)?frameTime:now();
 // 몹별 그림 명령 모으기(유령 복사·이펙트 소유는 제외)
 const byEnemy=new Map();
 for(const c of commands){if(c?.kind!=='image'||c.owner?.kind!=='enemy'||c.owner.r350)continue;let id=String(c.owner.id||'');if(id.startsWith('r248:mob:'))id='enemy:'+id.slice(9);else if(id.startsWith('r161:puppet:'))id='enemy:'+id.slice(12);/* 사몽 꼭두각시 길로 그려지는 몹(종이 형상) */else if(!id.startsWith('enemy:'))continue; // R248 고유 몹 그림은 'r248:mob:<몹 id>' 소유로 그린다(ep1a09b 기억 운반거미)
  let b=byEnemy.get(id);if(!b)byEnemy.set(id,b={rows:[],owner:c.owner,alpha:0,order:-Infinity});b.rows.push(c);}
 const bodies=new Map();
 for(const [oid,b] of byEnemy){const kid=enemyKind(oid.slice(6),b.rows);if(!kid||!((SAMONG_KINDS.has(kid)||NEW3D[kid]?.samong)&&samongOn()||(window.__STORYWORLD_MOB_DIM_R1385__?.use?.('r1410',kid,!swapped(kid)&&(window.__STORYWORLD_MOB3D_ZONE_R1326__?.pick?.(on)??on))??true)))continue;b.kid=kid;b.rows=b.rows.filter(isBody);if(!b.rows.length)continue;b.owner=bodyOwner(b.rows);
  {const ps=b.rows.map(c=>String(c.sourcePath||''));const sp=seenPaths[kid]||(seenPaths[kid]=[]);for(const q of ps)if(q&&!sp.includes(q)){sp.push(q);if(sp.length>12)sp.shift();}
   if(KINDS[kid].form&&!ps.some(q=>KINDS[kid].form.test(q)))continue;}
  for(const c of b.rows){b.alpha=Math.max(b.alpha,Number(c.style?.globalAlpha??1));const o=Number(c.order);if(Number.isFinite(o))b.order=Math.max(b.order,o);}
  bodies.set(oid,b);const k=kinds[kid];if(!k||k.state==='idle')load(kid);}
 const px=Number(player?.x)||0,py=Number(player?.y)||0;
 const order=[...bodies.entries()].filter(([,b])=>kinds[b.kid]?.state==='ready').sort((a,b)=>(KINDS[b[1].kid].boss?1:0)-(KINDS[a[1].kid].boss?1:0)||Math.hypot(a[1].owner.x-px,a[1].owner.y-py)-Math.hypot(b[1].owner.x-px,b[1].owner.y-py));
 const cap=window.__STORYWORLD_MOB_DIM_R1385__?.liveCap?.(MAX_LIVE)??MAX_LIVE;if(order.length>cap)stats.capped+=order.length-cap;
 const take=order.slice(0,cap),drop=new Set();
 let rank=-1;for(const [oid,b] of take){rank++;const eid=oid.slice(6);let i=inst.get(eid);if(i&&i.kind!==b.kid){dispose(i);i=null;}
  if(!i&&window.__STORYWORLD_MOB_DIM_R1385__?.mayCreate?.('r1410',b.kid,stats.frames)===false)continue;// R1783 무한생존: 여러 장면에 나눠 만든다(그동안 2D 그림)
  if(!i){try{i=create(eid,b.kid);{const e=enemyById(eid);if(e?.r2291&&!e.r2291.body&&window.__STORYWORLD_MOB_ROSTER_R2291__?.active(e))tintBody(i,e.r2291.tint);}i.born=stats.frames;i.salt=(Math.random()*12)|0;inst.set(eid,i);}catch(e){fail(e);continue;}}
  try{const e=enemyById(eid),dead=!!(e&&(e.hp<=0))||b.owner.alive===false;if(dead&&i.deadAt==null)i.deadAt=Number.isFinite(Number(e?.deadAt))?Number(e.deadAt):t;if(!dead)i.deadAt=null;
   if(dead&&t-i.deadAt>=(window.__STORYWORLD_BOSS_LIFE_R1484__?.deathHold?.(i,DEATH_HOLD)??DEATH_HOLD)){hide(i);i.seen=t;for(const c of b.rows)drop.add(c);continue;}
   if(!dead){measure2D(i,b.rows);settleSize(i,b.rows,pxPerUnit(r),KINDS[i.kind],t,kinds[i.kind]?.card);}window.__STORYWORLD_MOB3D_STYLE_R1325__?.sample?.(i,b.rows);
   thin(i,dead||KINDS[i.kind]?.boss?0:leanLevel(rank,i.leanR3458||0));
   if(window.__STORYWORLD_MOB_DIM_R1385__?.prep?.('r1410',i,e,dead,stats.frames)===false){hide(i);i.seen=t;continue;}// R1783 무한생존: 크기를 다 잴 때까지는 2D 그림
   if(Number.isFinite(i.targetU))i.target=i.targetU*pxPerUnit(r);else if(Number.isFinite(i.tmpU))i.target=i.tmpU*pxPerUnit(r);
   i.target*=i.grow=window.__STORYWORLD_MOB_DIM_R1385__?.grow?.('r1410',i)??1;
   attach(r,i);setOrder(i,Number.isFinite(b.order)?b.order:12);i.x=Number(b.owner.x);i.y=Number(b.owner.y);i.h=Number(b.owner.renderHeight)||0;i.off=offView(i,r,dead);animate(i,e,dead,t,dead?1:b.alpha);if(i.card)liftCard(i,r,b.rows,dead,t);place(i,r,i.x,i.y,i.h);window.__STORYWORLD_BOSS_LIFE_R1484__?.apply?.(i,e,dead,t);if(i.off){tuck(i);stats.resting++;}i.seen=t;
   i.solidR4070=!dead&&b.alpha>=.999?stats.frames:-1;for(const c of b.rows)drop.add(c);}catch(e){fail(e);hide(i);}}
 for(const i of [...inst.values()]){if(i.seen===t)continue;const e=enemyById(i.id);
  if(i.deadAt!=null&&t-i.deadAt<(window.__STORYWORLD_BOSS_LIFE_R1484__?.deathHold?.(i,DEATH_HOLD)??DEATH_HOLD)&&i.visible){try{i.off=false;animate(i,e,true,t,1);if(i.card&&hostRenderer){liftCard(i,hostRenderer,[],true,t);place(i,hostRenderer,i.x,i.y,i.h);}}catch(e2){fail(e2);hide(i);}continue;}
  hide(i);if(!e||t-i.seen>8)dispose(i);}
 if(!drop.size)return;
 const keys=new Set();for(const c of drop)if(c.key!=null)for(const p of GHOST_PREFIX)keys.add(p+c.key);
 for(let n=commands.length-1;n>=0;n--){const c=commands[n];if(drop.has(c)){commands.splice(n,1);stats.hidden++;}else if(c?.owner?.r350&&c.key!=null&&keys.has(String(c.key))){commands.splice(n,1);stats.ghosts++;}}
 stats.consumed++;
}
// 감싼 장면은 WeakSet 으로 기억하고, 밑 함수의 표식(R1302 __r1304·R1312 __r1312 등)을 새 함수에 옮긴다(옮기지 않으면 서로 매 프레임 다시 감싸 호출이 쌓인다).
const wrappedScenes=new WeakSet();
function wrapCommands(r){const scene=r?.commands;if(!scene||typeof scene.render!=='function'||scene.render.__r1410||wrappedScenes.has(scene))return;const base=scene.render,w=function(commands){try{consume(r,commands);}catch(e){fail(e);hideAll();}return base.apply(this,arguments);};Object.assign(w,base);w.__r1410=true;wrappedScenes.add(scene);scene.render=w;}
const wrapped=new WeakSet();let depth=0;
const wrapFn=fn=>{if(fn.__r1410)return fn;const w=function(frame){if(depth===0){try{frameTime=Number.isFinite(frame?.time)?frame.time:null;wrapCommands(this);}catch(e){fail(e);}}depth++;try{return fn.apply(this,arguments);}finally{depth--;}};Object.assign(w,fn);w.__r1410=true;return w;};
try{const C=window.StoryPhase1?.ThreeRenderer?.prototype;if(C&&typeof C.render==='function')C.render=wrapFn(C.render);}catch(e){fail(e);}
function wrapInst(){try{const r=currentHost();if(!r)return;if(Object.prototype.hasOwnProperty.call(r,'render')&&!wrapped.has(r)){wrapped.add(r);r.render=wrapFn(r.render);}wrapCommands(r);if(!T)T=r.T;
 if(hostRenderer&&hostRenderer!==r){for(const i of [...inst.values()])dispose(i);}hostRenderer=r;}catch(e){fail(e);}}
let lastRoom=null;
(function tick(){wrapInst();try{const id=typeof room==='object'&&room?room.id+(room.towerR1431===true?':tower':''):null;if(id!==lastRoom){lastRoom=id;memo.clear();memoName.clear();}}catch(_){}nameNow=null;if(!active())hideAll();requestAnimationFrame(tick);})();

function row(){const doc=document;if(doc.getElementById('boss3dR1410Row'))return;const host=doc.getElementById('combatScreenR1021')||doc.getElementById('quickSettingsR114');if(!host)return;const d=doc.createElement('div');d.id='boss3dR1410Row';d.className='r1021-row';
 d.innerHTML='<label><input type="checkbox" id="boss3dR1410Toggle"> HF 보스 3D(분노의 귀·나태 남자·루시퍼, R1410)</label><p class="small muted">허깅페이스로 만들고 Dots 가 리깅한 보스 3D 입니다. 7대죄 지역(분노의 귀·나태 남자)에서는 늘 켜지고, 이 설정은 그 밖 지역(루시퍼)용입니다. 끄면 원래 2D 그림입니다.</p>';
 host.appendChild(d);const el=d.querySelector('#boss3dR1410Toggle');if(el){el.checked=on;el.onchange=()=>set(!!el.checked);}}
// 설정 줄 없음: R1396 키 하나가 정한다(row 는 검사·수동용으로만 남김).
function set(value){on=!!value;try{localStorage.setItem(KEY,on?'on':'off');}catch(_){}const el=document.getElementById('boss3dR1410Toggle');if(el)el.checked=on;if(!on)hideAll();return on;}
function measure(id){const i=inst.get(String(id));const r=hostRenderer;if(!i||!i.visible||!r)return null;i.g.updateMatrixWorld(true);
 const cam=r.camera,W=r.projection.width,H=r.projection.height,v=new T.Vector3();let top=Infinity,bottom=-Infinity,left=Infinity,right=-Infinity,count=0;
 i.g.traverse(o=>{const pos=o.isMesh&&!o.userData.r1410Ink&&(!i.card||o.visible)&&o.geometry?.attributes?.position;if(!pos)return;const step=Math.max(1,Math.floor(pos.count/1500));
  for(let n=0;n<pos.count;n+=step){if(typeof o.getVertexPosition==='function')o.getVertexPosition(n,v);else v.fromBufferAttribute(pos,n);v.applyMatrix4(o.matrixWorld).project(cam);
   const x=(v.x+1)*W/2,y=(1-v.y)*H/2;if(Number.isFinite(x+y)){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);count++;}}});
 const anchor=r.projection.worldToScreen(i.x,i.y,i.h);
 return {count,top,bottom,left,right,h:bottom-top,anchor,target:i.target,kind:i.kind,order:i.order};}
function inspect(){const list=[...inst.values()];return {revision:REV,on,active:active(),loaded:Object.keys(kinds).filter(k=>kinds[k].state==='ready'),failed:Object.keys(kinds).filter(k=>kinds[k].state==='failed'),
 shown:list.filter(i=>i.visible).length,instances:list.map(i=>({id:i.id,kind:i.kind,pose:i.pose,visible:i.visible,target:Number.isFinite(i.target)?Math.round(i.target):null,yaw:Number.isFinite(i.yaw)?+i.yaw.toFixed(3):null,cell:Number.isFinite(i.cellU)?+i.cellU.toFixed(4):null,targetU:Number.isFinite(i.targetU)?+i.targetU.toFixed(4):null,scale:+(Number(i.g?.scale?.x)||0).toFixed(4)})),stats:{...stats},lastError,paths:JSON.parse(JSON.stringify(seenPaths))};}
// 검사용: 표의 종류를 모두 미리 읽는다(실제 플레이에서는 그 몹이 처음 보일 때 읽음).
function preload(){if(!T){const r=currentHost();if(r)T=r.T;}for(const id of Object.keys(KINDS))load(id);return Object.keys(KINDS).length;}
// R4070: 바로 앞 장면에 3D 몸으로 섰고, 2D 그림에서 더 읽을 것(크기 재기·그림 색·투명도)이 없는 몹인가. 참이면 index.html 이 2D 명령을 장면마다 새로 모으지 않는다.
function solid(e){const i=e&&inst.get(String(e.id));return !!i&&active()&&i.solidR4070===stats.frames&&i.deadAt==null&&!i.card&&!KINDS[i.kind]?.boss&&Number.isFinite(i.targetU)&&i.hs.length>=6&&!i.guess&&(!(i.cellU>0)||!i.csP||i.calmR4070===true&&(!i.goalU||i.goalU===i.cellU));}
window.__STORYWORLD_MOB3D_R1410__=Object.freeze({revision:REV,solid,rest:v=>OFF_R3690.on=v!==false,/* R3690 견주기용 */step:id=>movedOf(inst.get(String(id))),kinds:Object.freeze(Object.fromEntries(Object.entries(KINDS).map(([k,v])=>[k,v.glb]))),names:Object.freeze(Object.fromEntries(Object.entries(KINDS).map(([k,v])=>[k,v.name]))),on:()=>on,set,inspect,measure,preload,eyeMatrix,turn,flipped,wide,artScale,sizeOf:scaleFor,steadyPx,place,sizeRe:id=>KINDS[id]?.size||null,choosePose,atkYaw,shells,fadeLevel,fadeBody,tintBody,isCard,cardView,cardArt,cardMap,cardSize,settleSize,sizeFrom,cardLift,seeLevel,warm:id=>{try{if(!T){const r=currentHost();if(r)T=r.T;}if(!KINDS[id]||!KINDS[id].glb)return false;load(id);return true;}catch(_){return false;}},kindOf:id=>memo.get(String(id))||null,grip:id=>{const i=inst.get(String(id));return i?window.__STORYWORLD_STRIKE_HAND_R4200__?.screen?.(i,kinds[i.kind]?.hand,hostRenderer)||null:null;},grounded:e=>!!(e&&active()&&NEW3D[memo.get(String(e.id))]?.ground),strikeTime,
 /* R1316 등 다른 오버레이가 같은 몹을 겹쳐 그리지 않게: 이 오버레이가 켜져 있고 이름이 표에 있으면 true(이 세 종류는 모두 보스 표시라 false) */
 takes:e=>{try{if(!e||!active())return false;const n=baseName(e.name);return !e.boss&&(BY_NAME.has(n)||BY_NAME.has(n.replace(/\s+우두머리$/,'')));}catch(_){return false;}},
 /* R4031 2D 시트를 받아야 하는지 묻는 자리: 3D 화면이 있나, 이 방에 3D 길이 열렸나, 이 몹의 몸이 보이나('on')·모델이 오는 중('load')·있는데 안 보임('wait')·아직 안 고름('new')·없음('no') */
 host3d:()=>!!currentHost(),lane:()=>active()&&!!currentHost(),
 body3d:e=>{if(!e||!active()||!currentHost())return 'no';const id=String(e.id);if(!memo.has(id)||stale(id))return 'new';const kid=memo.get(id),s=kinds[kid]?.state;if(!kid||s==='failed')return 'no';if(s!=='ready')return 'load';const i=inst.get(id);return i?.visible&&Math.abs(now()-i.seen)<=.5?'on':'wait';}});
})();
