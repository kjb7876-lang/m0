// R1821 새 3D 보스 표 — 1부 첫 이야기(순서표 1~15번). 한 줄 = 보스 하나, 칸의 뜻은 boss3d-atelier-r1590.js 의 KINDS 설명과 같다.
// 다른 부의 표는 건드리지 않는다(여러 갈래에서 함께 만들어도 부딪히지 않게). 보스를 더하면 qa/r1591/kinds/a.cjs 에 검사 줄도 하나 더한다.
(window.__STORYWORLD_BOSS3D_KINDS__=window.__STORYWORLD_BOSS3D_KINDS__||[]).push({
 // 초천사의 웃는 가면(R1598): 무기 대신 여섯 개의 가는 팔. 땅에 닿지 않고 늘 떠 있다(발 없음). 앞으로 찌르기와 여섯 팔 펴기, 날개로 몸을 감싸는 버티기, 우는 가면으로 스러지는 끝
 smilingmask:{name:'초천사의 웃는 가면',zone:'ep1a11',glb:'assets/r1590/ep1a11-boss-smiling-mask.glb',fit:2.62,pace:.9,size:/461-archangel-smiling-mask|mb-ep1a11/,melee:['atk1','atk2'],cast:'cast',box:6.4,mid:1.45,tight:4.2,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.92) contrast(1.03)'},
 // 백의 안정화 감독(R1822): 유리관 곤봉 한 자루. 절도 있게 걷다가 온몸을 실어 길게 내지르기, 발을 구르며 감아 내려치기, 곤봉을 세웠다 땅 찍기, 곤봉에 기대 버티다 접히는 끝
 stabilizer:{name:'백의 안정화 감독',zone:'ep1a08',glb:'assets/r1590/ep1a08-boss-stabilizer.glb',fit:2.58,pace:.9,size:/215-stabilization-supervisor/,melee:['atk1','atk2'],cast:'cast',low:{atk1:.26,atk2:.08},box:5.8,mid:1.3,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 첫 동료의 악마잔영(R1826): 보랏빛으로 물든 휜 칼, 물속처럼 흐르는 외투. 숨을 참았다 세로로 가르기, 낮게 가라앉아 쓸어 베기, 칼을 세워 얼굴 앞에 멈췄다 꽂기
 fallencomrade:{name:'첫 동료의 악마잔영',vivid:1,zone:'dist04',old:'r1410:firstComradeShade',glb:'assets/r1590/dist04-boss-fallen-comrade.glb',fit:2.36,pace:.9,size:/mb-dist04/,melee:['atk1','atk2'],cast:'cast',low:{atk2:.15},box:5.6,mid:1.3,tight:3.9,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 숨이 끊긴 전령의 그림자(R1827): 발이 보이지 않는 옷자락. 소매에서 팔뼈가 길게 나와 움켜쥐기, 두루마리를 채찍처럼 펴기, 귀를 대고 듣다가 전갈 읽기, 옷만 비어 내려앉는 끝
 messenger:{name:'숨이 끊긴 전령의 그림자',over:.74,vivid:1,zone:'dist05',glb:'assets/r1590/dist05-boss-messenger.glb',fit:2.32,pace:.9,size:/mb-dist05/,melee:['atk1','atk2'],cast:'cast',low:.23,box:6.4,mid:1.3,tight:3.9,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.92) contrast(1.03)'},
 // 병원 심부의 집도의(R1823): 등에서 돋은 뼈 팔 넷이 저마다 따로 논다. 파고들어 긋기, 모아 찌르기, 뒤 팔을 부채처럼 펴기
 deepsurgeon:{name:'병원 심부의 집도의',vivid:1,zone:'ep1a08',old:'r1322c:surgeon',glb:'assets/r1590/ep1a08-boss-deep-surgeon.glb',fit:2.38,pace:.92,size:/462-hospital-deep-surgeon/,melee:['atk1','atk2'],cast:'cast',low:.2,lamp:.6,shade:.85,box:5.8,mid:1.25,tight:3.5,max:1536,ash:[2.5,1.1],hold:3.9,gone:'saturate(.92) contrast(1.03)'},
 // 중독을 부르는 주사기 환영체(R1824): 두 손으로 쥔 큰 주사기, 땅에 닿지 않는 몸(발 없음). 화살처럼 찌르기, 거꾸로 쥐고 내리꽂기, 밀대를 누르면 약물이 실제로 줄어든다, 빈 옷이 주사기 위로 내려앉는 끝
 syringewraith:{name:'중독을 부르는 주사기 환영체',over:.74,vivid:1,zone:'ep1a09',old:'r1322c:syringe',glb:'assets/r1590/ep1a09-boss-syringe-wraith.glb',fit:2.69,pace:.9,size:/002-syringe-apparition/,melee:['atk1','atk2'],cast:'cast',low:{atk1:.2},box:6.4,mid:1.45,tight:4.2,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.92) contrast(1.03)'},
 // 오만의 폐허핵(R1825): 가슴에 푸른 핵이 박힌 돌갑옷 거인. 한 발마다 내려앉아 멈칫하는 걸음, 두 주먹으로 땅 내려찍기, 한 팔을 감았다 옆으로 후려치기, 두 팔을 벌려 핵을 밝히기, 핵이 먼저 꺼지고 무릎과 주먹으로 버티다 무너지는 끝
 ruincore:{name:'오만의 폐허핵',vivid:1,zone:'ep1a10',glb:'assets/r1590/ep1a10-boss-ruin-core.glb',fit:2.66,pace:.9,size:/460-pride-ruin-core/,melee:['atk1','atk2'],cast:'cast',low:{atk2:.12},box:6.2,mid:1.35,tight:4.0,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.94) contrast(1.03)'},
 // 소환진 검은기둥(R1828): 발이 없는 기둥이라 자리에서 숨 쉬듯 뒤틀린다. 밑동의 뼈 더미에서 큰 팔이 뻗어 땅을 움켜쥐기, 기둥째 기울며 내리치기, 두 팔을 들어 부르기, 불이 꺼지고 위 동강부터 부서지는 끝
 blackpillar:{name:'소환진 검은기둥',zone:'dist06',old:'r1410:blackPillar',glb:'assets/r1590/dist06-boss-black-pillar.glb',fit:2.56,pace:.9,size:/459-black-summoning-pillar/,melee:['atk1','atk2'],cast:'cast',shot:['atk1','atk2','cast'],box:6.4,mid:1.2,tight:4.6,max:1536,hot:true,ash:[2.2,1.35],hold:4.2},
 // 대수문장 01(R1830): 겹겹이 포갠 잎 자락과 가지 뿔, 시계판을 단 미늘창. 땅에 닿지 않고 미끄러지듯 다가와 온몸이 누워 찌르기, 창을 하늘로 세웠다 내려찍기, 시계판을 돌려 고리를 띄우기, 낙엽 더미로 내려앉는 끝
 gate01:{name:'대수문장 01',vivid:1,zone:'kair05',glb:'assets/r1590/kair05-boss-gate01.glb',fit:2.84,pace:.9,size:/032-great-gatekeeper-01/,melee:['atk1','atk2'],cast:'cast',low:.23,over:.7,box:7.0,mid:1.62,tight:4.6,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.92) contrast(1.03)'},
 // 대수문장 02(R1831): 수레바퀴 광배와 등에 멘 약 유리통, 갈고리 지팡이. 한 걸음에 한 번 지팡이를 짚는 행렬 걸음, 당겨 앉았다 낮고 길게 찌르기, 머리 위로 돌려 비스듬히 긋기, 빈손을 들면 약이 차오르기, 광배가 떨어져 구르는 끝
 gate02:{name:'대수문장 02',vivid:.8,zone:'kair06',old:'r1410:greatGatekeeper02',glb:'assets/r1590/kair06-boss-gate02.glb',fit:2.58,pace:1.0,size:/033-great-gatekeeper-02/,melee:['atk1','atk2'],cast:'cast',low:.23,over:.7,box:5.9,mid:1.35,tight:3.9,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 대수문장 04(R1832): 시계판을 박은 가시 철퇴와 어깨 시계추. 한 발마다 온몸이 내려앉는 걸음, 머리 뒤로 넘겨 한 박자 멈췄다 내려찍기, 낮게 감았다 휩쓸기, 자루 끝으로 땅을 찍어 시각을 새기기, 철퇴를 짚어 버티다 무너지는 끝
 gate04:{name:'대수문장 04',vivid:1,zone:'kair07',old:'r1410:greatGatekeeper04',glb:'assets/r1590/kair07-boss-gate04.glb',fit:2.62,pace:.86,size:/034-great-gatekeeper-04/,melee:['atk1','atk2'],cast:'cast',low:{atk1:.07,atk2:.23},over:.5,box:6.6,mid:1.5,tight:4.4,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.92) contrast(1.03)'},
 // 대수문장 05(R1833): 무기 없이 몸에서 돋은 뿌리로 싸운다. 해파리처럼 울컥 떠서 다가오기, 등 뒤에서 솟는 큰 뿌리 손으로 내려찍기, 두 갈고리로 조이기, 꺼진 수정을 하나씩 밝혀 터뜨리기, 수정이 꺼져 떨어지고 가라앉는 끝
 gate05:{name:'대수문장 05',over:.74,vivid:1,zone:'kair08',old:'r1410:greatGatekeeper05',glb:'assets/r1590/kair08-boss-gate05.glb',fit:2.62,pace:.9,size:/035-great-gatekeeper-05/,melee:['atk1','atk2'],cast:'cast',box:6.4,mid:1.45,tight:4.2,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.92) contrast(1.03)'},
 // 망각 묘지기 · 삭제된 선택(R1834): 얼음 초승달 지팡이와 푸른 마름모 방패. 지팡이를 짚는 걸음, 머리 뒤로 넘겼다 걸어 내리기, 방패 뒤에 웅크렸다 발목 높이로 후리기, 방패를 꽂고 두 손으로 치켜들기, 방패에 기대 무너지는 끝
 gravekeeper:{name:'망각 묘지기 · 삭제된 선택',over:.74,vivid:1,zone:'kair09',old:'r1410:oblivionGravekeeper',glb:'assets/r1590/kair09-boss-oblivion-gravekeeper.glb',fit:2.55,pace:.9,size:/036-oblivion-gravekeeper/,melee:['atk1','atk2'],cast:'cast',shade:1.3,low:{atk1:.15,atk2:.06},box:5.8,mid:1.3,tight:3.5,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
 // 대수문장 06(R1835): 양날 봉과 뿔에 매단 수정 줄, 머리 뒤의 초승달. 서 있다가 봉을 반 바퀴 고쳐 쥐기, 한 손을 놓고 끝까지 찌르기, 머리 위로 돌려 반대쪽 날로 내려 베기, 봉을 세우면 수정 줄이 떠오르기, 초승달이 꺼지고 봉에 기대 무릎 꿇는 끝
 gate06:{name:'대수문장 06',vivid:1,zone:'kair10',glb:'assets/r1590/kair10-boss-gate06.glb',fit:2.6,pace:.9,size:/037-great-gatekeeper-06/,melee:['atk1','atk2'],cast:'cast',low:.1,over:.7,box:6.0,mid:1.3,tight:3.9,max:1536,ash:[2.35,1.05],hold:3.8,gone:'saturate(.95) contrast(1.03)'},
});
