# R1431 무한의 탑 3D 보스방 자산표

출처: Dots 납품 `SW-TOWER01_무한의탑보스방` r1 (2026-12-07, 드라이브 'Dots 작업' 결과 폴더 — 읽기 전용 재사용 원천).
공개 저장소라 드라이브 파일 ID 는 여기에 적지 않는다(작업 보고·운영 기록에 따로 남긴다).

**상태: Dots 후보(최종 아트 아님).** 7분야 심사(통과 평균 7.77 초과)를 아직 거치지 않았다. r2(북쪽 나선·문 충돌 보완)가 오면 바꾼다.

| 저장소 파일 | 원본 이름 | SHA-256 | 크기(바이트) | 용도 | 적용 |
|---|---|---|---|---|---|
| SW-TOWER01_room_assembled.glb | SW-TOWER01_room_assembled_후보.glb | 670146e3d2fe18e728213267da7b725b602e31c1a5000bc51e1fec84c6d78f85 | 2702236 | 탑 방 R1(1~10층) 조립본(쿼터뷰용, 25,916 삼각형, 아틀라스 A·노멀·ORM 내장) | 적용(후보) — 게임에서는 동쪽 6 m 벽을 난간(W04) 모양으로 바꾸고 남동 기둥을 그루터기로 낮춘다(쿼터뷰 카메라가 남동에서 봄). 재질은 조명 없는 단색 재질+면 방향 밝기로 바꿔 쓴다(노멀·ORM 은 실행 때 쓰지 않음) |
| SW-TOWER01_layout.json | SW-TOWER01_layout.json | 56ff01aa0b9cbe105e682bfd8091c713fc3d09f9eeee964de3da4261f2e5de7d | 44755 | 충돌 상자(assembled.colliders)·문 자리(portals) | 적용 — 봉인문·남쪽 입구 막이는 게임이 넣는다 |
| SW-TOWER01_atlas_B.png | SW-TOWER01_atlas_B.png | 15deda8ec6bcc411161c15cd52d403f5cafa2390738307aad63ec54ad4043736 | 632354 | 주기 변주 B(각성: 먹붉은 실금) | 적용(후보) |
| SW-TOWER01_atlas_C.png | SW-TOWER01_atlas_C.png | 69170c047b1efd3de4efa0a243b9668dbeabd3e13a1f2b6c19c6a836f183eb77 | 479595 | 주기 변주 C(먹물 반전: 잿빛 흰 돌) | 적용(후보) |

저장소에 넣지 않은 것(받아서 확인만 함):

| 원본 이름 | SHA-256 | 크기(바이트) | 넣지 않은 까닭 |
|---|---|---|---|
| SW-TOWER01_atlas_A.png | b0cfba22331718ec1579e9cfedec61c369c19d38338c2a2fcd15760ba9314d3b | 683148 | 조립본 glb 안에 같은 그림이 들어 있음 |
| SW-TOWER01_atlas_normal.png | 1e0b9700983b8a9940a17fd8b0efa26f6ca1f118d18f4dd59d250f9387789853 | 890657 | glb 내장, 실행 때 쓰지 않음 |
| SW-TOWER01_atlas_ORM.png | 1946d5c6e11528047ad074b91529bb4beea77b39681a598b3ba5baf6333bce28 | 265458 | glb 내장, 실행 때 쓰지 않음 |
| SW-TOWER01_technical.json | 98935adb7d969126b37804223ff579b1eb83d220dd2745d0c84c591ef0f5aed1 | 4241 | 납품 검수 기록(해시 대조에만 씀) |
| SW-TOWER01_room_closed_후보.glb | 00879b43b21692fc99477bd0041bf7f657f7c4b81d6c21aee4769aa6047328c3 | 2712024 | 1인칭용(지금은 쿼터뷰만) — 받지 않음 |

층 구간별 방 R2~R6(11~60층)은 그림이 아직 없다 → R1 모양을 빌려 색조만 바꾼 **임시판**으로 나온다(`tower-3d-r1431.js` 의 `ROOMS` 표에 자산 경로를 넣으면 바뀐다).
자산을 읽지 못하면 코드로 지은 상자 방(임시판)으로 떨어진다.

실행 파일 위치: `r96/runtime-text/assets/r1431/`(빌드 목록 `runtime-manifest.json` 에 등록).

## 아스트라(GPT) 방 그림 SW-TOWER-GPT — R2~R6 (2026-12-07 적용, **후보** · 7분야 심사 전 · 최종 아트 아님)

무한의 탑 방 R2~R6(11~60층, 10층마다, 61층부터 반복)의 바닥·벽·기둥/문틀·결투단·북벽 부조 그림. 모양·충돌은 R1(Dots SW-TOWER01 glb·layout.json)을 그대로 빌린다. R1 은 바꾸지 않았다.
원천: 사용자 Google Drive(읽기 전용 — 원본은 그대로 두고 받아서 가공본만 저장소에 둔다. 파일 id 는 공개 저장소에 적지 않는다).

### 원본(저장소에 넣지 않음)

| 원본 이름(확장자) | 크기(화소) | 바이트 | SHA-256 | 내용 |
|---|---|---|---|---|
| SW-TOWER-GPT_R2_isolation-ward_ATLAS (PNG) | 2048×2048 | 2850212 | a7d72a3cf7f6929f31a62525ce9319ea70adea9e5280e07c42acfd32376171ba | R2 병원 격리병동 — 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| SW-TOWER-GPT_R2_isolation-ward_WALL (PNG) | 1024×1536 | 2249314 | 2eed2b15135ccfe2968f34b79808194e8a60f42725d5c83ab99471de6e2c3b18 | R2 병원 격리병동 — 북벽 4×6 m 한 칸 부조 |
| SW-TOWER-GPT_R3_scorched_banquet_ATLAS (PNG) | 2048×2048 | 2798448 | a8c3d8c4f1c686756d189ef7ed94ce21affc1537441137cf93263572591983e2 | R3 7대죄 호텔 탐식 주방 — 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| SW-TOWER-GPT_R3_scorched_banquet_WALL (PNG) | 1024×1536 | 2459422 | 66d92c60dc10982db2525a32209aeb3371bbe2b94260ef6192e6e6602e05e39d | R3 7대죄 호텔 탐식 주방 — 북벽 4×6 m 한 칸 부조 |
| SW-TOWER-GPT_R4_kairos_corridor_ATLAS (PNG) | 2048×2048 | 2751804 | 29fd287f7fb147e404e1cc0d1d3c308ec987c00be685faedd22029c21731f605 | R4 카이로스 기계 회랑 — 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| SW-TOWER-GPT_R4_kairos_corridor_WALL (PNG) | 1024×1536 | 2868873 | 2400e118321576d0a5cecf462bcc7bbae5ba4f1c242d746f6cd9d11494a5cfe1 | R4 카이로스 기계 회랑 — 북벽 4×6 m 한 칸 부조 |
| SW-TOWER-GPT_R5_dream_glass_ATLAS (PNG) | 2048×2048 | 2960606 | fd1f3bec422273814aee535681d304f989b594959e38585da084679df4361772 | R5 사몽 원형 광장 — 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| SW-TOWER-GPT_R5_dream_glass_WALL (PNG) | 1024×1536 | 2139921 | 137ca275d0fc7050cda12089133bb948c18136999433ce3cb4f8dc05d10cca8b | R5 사몽 원형 광장 — 북벽 4×6 m 한 칸 부조 |
| SW-TOWER-GPT_R6_cult_conclave_ATLAS (PNG) | 2048×2048 | 2681698 | 402f73910f5a977d2a734d7ece08da2d0aa0db05ad7d5bae9525896e699d1b9d | R6 교단 의식 홀 — 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| SW-TOWER-GPT_R6_cult_conclave_WALL (PNG) | 1024×1536 | 1203741 | 13fbfefa0c98dea43d169f7454133360be9a8a6c9056e49985bd62d9e959905b | R6 교단 의식 홀 — 북벽 4×6 m 한 칸 부조 |

### 게임용 가공본(`r96/runtime-text/assets/r1431/`, 모두 적용됨)

가공(PIL): 아틀라스는 1024 칸으로 자르고(기둥·결투단 칸은 512 로 줄임), 평균 밝기가 목표(바닥 92·벽 84·기둥 88·결투단 100·북벽 88, sRGB)보다 어두운 칸만 감마로 들어 올렸다(밝은 칸은 그대로 — 어두운 탑 그림이 화면에서 검게 뭉개진 앞선 심사 감점 때문). R5 북벽 그림은 둘레 회색 여백을 잘라 1024×1536 으로 맞췄다. WebP 품질 82.

| 파일 | 원본 | 칸 | 크기(화소) | 바이트 | SHA-256 | 용도(조각) | 적용 |
|---|---|---|---|---|---|---|---|
| SW-TOWER-GPT_R2_floor.webp | SW-TOWER-GPT_R2_isolation-ward_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 82146 | 900e36a76ea68a70d5b1a1843a52728ed90ce0411d23409b25908519d366a276 | R2 바닥판 36장(4 m 에 한 장) | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R2_wall.webp | SW-TOWER-GPT_R2_isolation-ward_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 62788 | e8fc8754d50f013c2c1e0b0aaffb4bdefa36ab60c481b9c84bc978d80e58b25f | R2 서벽·동/남 난간·모서리·문 옆 채움·상인방 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R2_pillar.webp | SW-TOWER-GPT_R2_isolation-ward_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 30564 | bd20f937f09dba26d6b84297f1b85d255b21ac0f3b3ee54817a9bcd947387bec | R2 기둥 4·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R2_dais.webp | SW-TOWER-GPT_R2_isolation-ward_ATLAS (PNG) | ATLAS 오른쪽 아래 | 512×512 | 57822 | 52ff2eb4e29edbab4c97a9291717a917d7380a9bce64fc68356a9fbb1c1d2a18 | R2 가운데 결투단 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R2_north.webp | SW-TOWER-GPT_R2_isolation-ward_WALL (PNG) | WALL 전체 | 1024×1536 | 115056 | a3a2747e8a882a65042e7bd0dde81d739022d07668a753a1dcb1cf8f4b332916 | R2 북벽 4 m 판 4장(한 칸씩) | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R3_floor.webp | SW-TOWER-GPT_R3_scorched_banquet_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 81064 | 81b8a14bdabc07d769d5dc5c7253d56709d25475af38cc850f832eab349332cd | R3 바닥판 36장(4 m 에 한 장) | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R3_wall.webp | SW-TOWER-GPT_R3_scorched_banquet_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 108248 | 507029fdfd59c1c0b89434b40b49b5a5b692a9f8e9789f7f4e893e1af2c3543b | R3 서벽·동/남 난간·모서리·문 옆 채움·상인방 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R3_pillar.webp | SW-TOWER-GPT_R3_scorched_banquet_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 33452 | d0e7ef06822822d52f6670f79543816999eb3f780176c771609d50f55c3ccb9f | R3 기둥 4·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R3_dais.webp | SW-TOWER-GPT_R3_scorched_banquet_ATLAS (PNG) | ATLAS 오른쪽 아래 | 512×512 | 40754 | 34d30c5bcb8286a02ef638bb8a88244d4bff636f5a8f4d6fd4e4b965d1d6296c | R3 가운데 결투단 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R3_north.webp | SW-TOWER-GPT_R3_scorched_banquet_WALL (PNG) | WALL 전체 | 1024×1536 | 221438 | c2c86b921e8299db9d6639030f32133fac51310abe3138ab37343f83917b7243 | R3 북벽 4 m 판 4장(한 칸씩) | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R4_floor.webp | SW-TOWER-GPT_R4_kairos_corridor_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 116968 | fe25b0d6b9823decc333ef78f37eaea9295934bad25d9b0d7e8be27fb6cfe5d2 | R4 바닥판 36장(4 m 에 한 장) | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R4_wall.webp | SW-TOWER-GPT_R4_kairos_corridor_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 91670 | a9bb4e56a0c5e5491d74c1a739e758ceb7dde9cc7cdacecc4570f90f54c436ef | R4 서벽·동/남 난간·모서리·문 옆 채움·상인방 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R4_pillar.webp | SW-TOWER-GPT_R4_kairos_corridor_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 32224 | 68d532b11a232d220c5c11fec4d33acc8cf46efc0c157846b9e742b6588c85a4 | R4 기둥 4·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R4_dais.webp | SW-TOWER-GPT_R4_kairos_corridor_ATLAS (PNG) | ATLAS 오른쪽 아래 | 512×512 | 22448 | 0ef553e79da6d316fd26a558818ebbbde5717b975ea9955ef849d65e9e27ae3d | R4 가운데 결투단 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R4_north.webp | SW-TOWER-GPT_R4_kairos_corridor_WALL (PNG) | WALL 전체 | 1024×1536 | 335690 | 08117c8d2c03a2490b1bb866d3d2f3644047cd0d46ee3d9ee105b294e79988fc | R4 북벽 4 m 판 4장(한 칸씩) | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R5_floor.webp | SW-TOWER-GPT_R5_dream_glass_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 90506 | a24bfd50e0d86fc87f6948dca35820ec391e8828534de382e3fa1d0b4be38c53 | R5 바닥판 36장(4 m 에 한 장) | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R5_wall.webp | SW-TOWER-GPT_R5_dream_glass_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 82112 | 9b01205112fb706b2197a59aa2b211e91a35d732d43710ab7b9895bdbf9c8fcf | R5 서벽·동/남 난간·모서리·문 옆 채움·상인방 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R5_pillar.webp | SW-TOWER-GPT_R5_dream_glass_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 33484 | 95f471ca8e900c677f45dbf9ec6aca518c32923616c9e1b93bdde1b936ea86f6 | R5 기둥 4·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R5_dais.webp | SW-TOWER-GPT_R5_dream_glass_ATLAS (PNG) | ATLAS 오른쪽 아래 | 512×512 | 22910 | 63e31e11376b39bf915b7bec2ec26e79dbb59761b3425a67e267ff08969de45f | R5 가운데 결투단 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R5_north.webp | SW-TOWER-GPT_R5_dream_glass_WALL (PNG) | WALL 전체 | 1024×1536 | 163480 | ce506615c2e2f11c478548c6667d641e6d34da87bdd8f578a58d41a7ff40c0d5 | R5 북벽 4 m 판 4장(한 칸씩) | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R6_floor.webp | SW-TOWER-GPT_R6_cult_conclave_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 111224 | 1960c5aa3d2b6a646ed63ee10e46d130cc86d271f88ea2164447ef08efca3f74 | R6 바닥판 36장(4 m 에 한 장) | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R6_wall.webp | SW-TOWER-GPT_R6_cult_conclave_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 86310 | f02b0e90e811d3d79ba04b1cfda9744946999aa2999389946e0e04246d4a3ed9 | R6 서벽·동/남 난간·모서리·문 옆 채움·상인방 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R6_pillar.webp | SW-TOWER-GPT_R6_cult_conclave_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 19666 | eec9a98be2a450e20d19a7e375448a162c7089eb09b3e8d84c1d7e4e27c3f3cd | R6 기둥 4·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R6_dais.webp | SW-TOWER-GPT_R6_cult_conclave_ATLAS (PNG) | ATLAS 오른쪽 아래 | 512×512 | 13552 | 5ca02f1b9176ec2b3383a1cb9a77556ab78e6facc3e2ee2e5971a1ff06360536 | R6 가운데 결투단 | 적용(tower-3d-r1431.js ROOMS.skin) |
| SW-TOWER-GPT_R6_north.webp | SW-TOWER-GPT_R6_cult_conclave_WALL (PNG) | WALL 전체 | 1024×1536 | 334558 | bddbb348958b2d1c03c484b967cfec6d4512b2e09259f97517f57f8f1393a5db | R6 북벽 4 m 판 4장(한 칸씩) | 적용(tower-3d-r1431.js ROOMS.skin) |

합계 25개 2390134 바이트. 한 장이라도 읽지 못하면 그 방은 그림을 전부 버리고 임시 색조판(R1 그림+색조)으로 남는다.
벽 꾸밈·가운데 빛·바닥 겹무늬·아래층 윤곽은 여전히 코드로 만든 임시판이다. 실제 GPU·실기기 화면은 미검증(헤드리스 소프트웨어 렌더 검사만).

## 3차 손질 — 방 구조·구조물 (2026-12-07, 코드 **임시판** · 새 그림 자산 없음)

7분야 재심사 지적(모든 층이 같은 배치, 벽 꾸밈이 어둠에 묻힘, 임시판만 흰 막대 난간, 큰 보스 머리가 체력 막대에 잘림)에 대한 손질이다. 새로 받은 그림은 없고 기존 조각·그림 칸을 다시 배치했다.

| 방 | 기둥(수·모양) | 결투단 | 빛 가장자리 구조물(임시판) |
|---|---|---|---|
| R1 | 4 (Dots 원래 배치, 남동은 낮은 밑동) | 둥근 단(Dots 그대로) | 화로 2 |
| R2 | 6 (가는 기둥, 북·서벽 줄) | 8각·띠 테두리 | 등주 2 |
| R3 | 2 (북쪽 모서리) | 4각·두 단 | 화로 3 |
| R4 | 8 (아주 가는 기둥, 북·서벽 열주) | 6각·꼭짓점 이 | 등주 2 |
| R5 | 8 (낮은 말뚝 1.3 m, 네 벽 가운데) | 둥근 단·겹고리 | 유리 파편 2 |
| R6 | 4 (북·서벽 가운데 쌍) | 7각·띠 테두리 | 화로 2 |

- 기둥·결투단 조각은 그 방의 기둥·결투단 그림 칸을 그대로 쓴다(R1 은 Dots 아틀라스, R2~R6 은 아스트라 pillar·dais). 구조물(화로·등주·유리 파편)과 그 불빛은 three.js 기본 도형으로 만든 **임시판**이며 최종 아트가 아니다.
- 충돌: 기둥·구조물 자리는 막히고, 결투 공간(가운데 16×16 m) 289/289 칸과 문 길은 그대로 비어 있다(`r96/qa/r1431/r1431-cpu-check.cjs` ⑭).
- glb 를 못 읽었을 때의 임시판(상자 방)도 같은 구조를 쓰고, 코드로 그린 돌결 그림(256×256, 임시판)을 입혔다. 난간 덮개·문틀은 흰 막대 대신 벽 밝기 1.3배 이하의 돌 띠다.
- 큰 보스(발록 등): 머리 꼭대기가 보스 체력 막대 아래쪽보다 위에 오면 그 층만 확대를 1.0배로 풀고, 그래도 걸리면 보스 시작 자리를 화면 아래로 최대 4 m 옮긴다.

## Dots 탑 보스 3D SW-TOWER02 (2026-12-07 받음 · **후보** — Dots 미술 점수 없음 · 7분야 심사 전 · 최종 판정 아님)

- 받은 것: B01~B26 GLB 26개 + TURNAROUND 그림 26장 + QA 묶음 13개(B01~B13). 모두 Dots DONE 메모의 SHA-256 과 일치(65/65). B14~B26 의 QA 묶음 13개는 받지 않았다. B27·B28 은 Drive 에 없었다.
- Dots QA 묶음에는 기술 값(삼각형·뼈·클립·Khronos 검사)만 있고 **미술 점수가 없다**(DONE 메모: 미술 점수·게임 적용 미검증). 그래서 사용자 기준(QA 7.0 이상 적용) 대신 저장소의 기존 3D 몹 늘어남 검사(`r96/qa/r1339/stretch-check.mjs`: slab ≤ 0.6 %, p99.9 ≤ 0.05)로 걸렀다. 이 검사를 넘은 것만 넣었다(원본 그대로 7종 + R1431c 가중치 손질본 14종).
- 적용 범위: **무한의 탑 보스방에서만 3D**(`mob3d-master-r1396.js` TOWER3D, `mob-3d-hf-r1410.js` TOWER_ONLY). 원래 지역에서는 2D 그대로다. GLB 는 원본 그대로(재압축·텍스처 축소 없음, 모두 4 MB 이하) `r96/runtime-text/assets/r1431/bosses/` 에 있다. 클립은 idle·move(걷기)·attack·hit·death 를 쓰고 skill 은 아직 쓰지 않는다.
- B24~B26(병원 중간보스 1~3)은 게임 보스 이름과 짝이 확인되지 않아 넣지 않았다(이름을 지어내지 않음).

| B | Dots 파일 | 게임 보스(지역) | 크기(바이트) | SHA-256 | slab % | p99.9 | Dots 미술 점수 | 적용 | 사유 |
|---|---|---|---|---|---|---|---|---|---|
| B01 | SW-TOWER02-B01_GoblinChieftain.glb | 고블린 추장 (last305) | 2043036 | `da14b0ea54a9428d06925e2bbb79333fe4d692da8789d86cdd6a5c533c085878` | 1.375 | 0.1565 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B02 | SW-TOWER02-B02_GreatGatekeeper01.glb | 대수문장 01 (kair05) | 2684732 | `44fe7ea31fbe7637c3293359d6665d269c24a3803393cd7166926f195476da6d` | 0.096 | 0.0142 | 없음 | 탑 3D 적용 | 늘어남 검사 통과 · 이름 일치 |
| B03 | SW-TOWER02-B03_GreatGatekeeper06.glb | 대수문장 06 (kair10) | 2480656 | `a511afe574afa6b92e55401ab5c6c83be445764e76dba75b82d73099e34bbb11` | 0.015 | 0.0140 | 없음 | 탑 3D 적용 | 늘어남 검사 통과 · 이름 일치 |
| B04 | SW-TOWER02-B04_Arbelia.glb | 아르벨리아를 묶은 변조 명령 (kair02) | 2175072 | `17963225a95b3caefd74721db567775ab4533551e7ee2784ffefc184acb90c37` | 0.781 | 0.0926 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B05 | SW-TOWER02-B05_NightmareKingEgo.glb | EGO 강탈 악몽왕 (hando03) | 2524544 | `7c704d4af6905b6428b52c02cbaea22e37f84970f3e1977d39ab647595e15e67` | 0.000 | 0.0000 | 없음 | 탑 3D 적용 | 늘어남 검사 통과 · 이름 일치 |
| B06 | SW-TOWER02-B06_BoyMammon.glb | 소년이 된 총지배인 · 맘몬 (ep1b06b) | 2752028 | `a7387081a6e8f3a59fd98b9cab3eb7312c2446a5b5e02f2d76d701b7862ff91e` | 0.857 | 0.1795 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B07 | SW-TOWER02-B07_CompanionRevenant.glb | 첫 동료의 악마잔영 (dist04) | 2379876 | `8efe46feeaf72b136c98815aa47a429c3d784cf412fe945c2602b19074ca5cf9` | 1.127 | 0.1166 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B08 | SW-TOWER02-B08_ShadowCourier.glb | 숨이 끊긴 전령의 그림자 (dist05) | 2278832 | `0b2997893d512674b60c10c5e6cd12c2621a43b368112e364b1d74561e31e1a2` | 0.964 | 0.1117 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B09 | SW-TOWER02-B09_SummoningMonolith.glb | 소환진 검은기둥 (dist06) | 2623340 | `e930dc167c606e4fb5c03c30cbba8b03082ff448890c5b1a07387e802856954e` | 0.405 | 0.0291 | 없음 | 탑 3D 적용 | 늘어남 검사 통과 · 이름 일치 |
| B10 | SW-TOWER02-B10_RuinHeart.glb | 오만의 폐허핵 (ep1a10) | 2449264 | `f74d8544cd8298cd6b8ed11b7da8a529909ccebdc4e1714e60bfdde3be9b8fb0` | 1.252 | 0.2668 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B11 | SW-TOWER02-B11_SmilingSeraphMask.glb | 초천사의 웃는 가면 (ep1a11) | 2834224 | `44dd37cd4ca6b5ce83ca89f3c43e2141535b73c5cad55b2bc6e4402614bfd5fb` | 0.240 | 0.0295 | 없음 | 탑 3D 적용 | 늘어남 검사 통과 · 이름 일치 |
| B12 | SW-TOWER02-B12_WinterthornWarden.glb | 겨울숲 가시파수 (ep1b06b) | 2963044 | `bbc5f97e5f9b8e746e8d4908ab12fc79f855044d5a42af5e35bff88a03f2c3f1` | 0.000 | 0.0000 | 없음 | 탑 3D 적용 | 늘어남 검사 통과 · 이름 일치 |
| B13 | SW-TOWER02-B13_WarRegistrar.glb | 제4단계 전쟁관리자 (u201) | 2278256 | `5deb5115e854f6fadc753245cc9765e72afbb8a5e711da788f886d984a2cb526` | 1.097 | 0.1397 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B14 | SW-TOWER02-B14_MercyProctor.glb | 제8단계 자비 교정관 (u202) | 2351200 | `157f60984d10ac7297b52ce9cece05eebd873c1e882a55338fd233a89be324b8` | 1.726 | 0.1046 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B15 | SW-TOWER02-B15_FirstCommandBlight.glb | 최초명령 코어 오염체 (kair01) | 2084120 | `1f2d4cf0b06b96d12ceccf51816c0e5489fa482b563bb9fbab4183749ad11886` | 0.243 | 0.0895 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B16 | SW-TOWER02-B16_SignalDevourer.glb | 의존 신호 포식자 (hando01) | 2748756 | `b8c05e01b5d96813800027ac0ca09b81676b0992a4cebae460a93adfd62c3418` | 0.948 | 0.1650 | 없음 | 미적용 | 원본은 늘어남 검사 초과 → 손질 뒤 통과했지만 탑 결투 발-바닥 검사 초과(아래 R1431c 표) |
| B17 | SW-TOWER02-B17_CoreBearer.glb | 코어 운반 집행자 (hando02) | 2812532 | `5204658c8719597af139ec3404c09671ea7d19a60a9881a80355392b02a52e9c` | 0.820 | 0.1660 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B18 | SW-TOWER02-B18_BladeEffigy.glb | 환수검 모조체 (hando03) | 2344952 | `38bf08d5b07f31c348a8a71d988c64e0cca61c288d510da65ddb62fd0c8b293a` | 1.341 | 0.0644 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B19 | SW-TOWER02-B19_WrongwayWitness.glb | 파란불 역주행 목격자 (murder01) | 2080008 | `fdfef7ecfbe06ec9ea0d984b1788bacd552bdb9a70db3e2114d57c9e877e48b5` | 0.852 | 0.0918 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B20 | SW-TOWER02-B20_TestimonySeal.glb | 진술 봉쇄 인과핵 (murder04) | 2448404 | `1e673dcc22f427ad93e017bbf8352b9f477f4ba8eea7578d249731b368d8cf60` | 3.012 | 0.4082 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B21 | SW-TOWER02-B21_RooftopKeeper.glb | 옥상 인과보관인 (murder03) | 2252152 | `2c2eded709d9224bbfb33322e624e307112a3d75596af6a10d07b128125fe1b7` | 1.634 | 0.1731 | 없음 | 탑 3D 적용(가중치 손질본 — 아래 R1431c 표) | 원본은 늘어남 검사 초과 → 손질 뒤 통과 · 이름 일치 |
| B22 | SW-TOWER02-B22_ChipFirewall.glb | 칩 제단 방화벽 (cult01) | 2775008 | `4c0470bbb66c18f841058065a3fcba3d93df82ae4451aaac7b636183216823ff` | 0.233 | 0.0438 | 없음 | 탑 3D 적용 | 늘어남 검사 통과 · 이름 일치 |
| B23 | SW-TOWER02-B23_IncubatorThrone.glb | 적그리스도 배양좌 (cult04) | 2433868 | `8b5ffc38a11b2dd80fe13bdb6d6604a9e2fc33f61dee5dc25e0bc44ae0d8190c` | 0.973 | 0.2077 | 없음 | 미적용 | 원본은 늘어남 검사 초과 → 손질 뒤 통과했지만 탑 결투 발-바닥 검사 초과(아래 R1431c 표) |
| B24 | SW-TOWER02-B24_QuarantineOrderly.glb | 미확인 | 2356136 | `c1c60debac2d5b2d332d5fb1babf2cb1e9f12603f939f2cd232e4fceb49898e5` | 0.753 | 0.0677 | 없음 | 미적용 | 게임 보스 이름과 짝 미확인 · 늘어남 검사 초과 |
| B25 | SW-TOWER02-B25_TheatreLamp.glb | 미확인 | 2280092 | `740b97b6be1aa8ca1b3f36291e8121494bfd426a67e412f45e2f12822ffe87e0` | 0.961 | 0.1097 | 없음 | 미적용 | 게임 보스 이름과 짝 미확인 · 늘어남 검사 초과 |
| B26 | SW-TOWER02-B26_SyringeSpine.glb | 미확인 | 2345544 | `ed6e17b45e7ca8e160a6fa34412975f3fd1ab336b5cd194528d23b906c160cfa` | 0.140 | 0.0238 | 없음 | 미적용 | 게임 보스 이름과 짝 미확인 |

- 원본 그대로 적용 7종 GLB 합계: 18885548 바이트(18.9 MB). 26종 전체 원본은 63779676 바이트(63.8 MB).
- 표의 slab %·p99.9 는 Dots 원본을 잰 값이다. 늘어남 검사에 걸렸던 16종은 아래 R1431c 에서 손질했고 그중 14종을 넣었다(손질 뒤 수치는 아래 표).

## R1431c — 늘어남 초과 16종 가중치 손질(14종 적용 · 2종 미적용) (2026-12-07 · **후보** — 7분야 심사 전 · 최종 판정 아님)

- 원인(실측, `scripts/r1431/tower-boss-weight-fix.mjs` 머리말): 늘어나는 변은 16종 모두 **몸 메시 한 장**(허깅페이스 생성본)에만 있다. Dots 뼈대를 붙일 때 가중치가 뼈까지 거리로만 매겨져 표면에서 이웃인 정점끼리 가중치가 크게 뛴다(예: B01 골반 .91 ↔ 허벅지 .45/정강이 .45). 소품 메시(망치·지팡이 등)는 늘어나는 변 0.
- 손질 (a) 가중치 다시 나눔: 늘어나는 변의 두 끝과 이웃 한 겹만 골라 가중치를 이웃 평균으로 폄(라플라스), 기준 안에 들 때까지 반복. **정점 자리·면·UV·그림·뼈대는 Dots 원본 그대로**이고 `JOINTS_0`/`WEIGHTS_0` 값만 바뀐다(파일 크기 같음, 쉬는 자세 모양 같음).
- 손질 (b) 뼈 회전 줄임: B20(팔·집게가 몸통에 붙어 생성됨)·B23(앉은 몸의 팔이 의자에 붙어 생성됨)은 (a)만으로 기준을 못 넘어, 팔 뼈 회전 키를 쉬는 자세 쪽으로 줄였다(B20 팔·아래팔·집게 ×0.4, B23 어깨·손목 ×0.5 — 공격 때 팔 움직임이 그만큼 작다).
- 조각을 지운 것(c)은 없다. 판정은 `r96/qa/r1339/stretch-check.mjs` 계산을 `r96/qa/r1431/r1431-cpu-check.cjs` ⑮⑯ 이 파일마다 기준(slab ≤ 0.6 %·p99.9 ≤ 0.05·gap ≤ 0.02)으로 한다.
- 형태 확인: 원본·손질본을 같은 자세(늘어남이 가장 큰 순간 4방향 + 공격·피격·죽음·대기)로 헤드리스 렌더해 나란히 봤다 — 윤곽은 같고 끌려 늘어난 판이 줄었다. 쉬는 자세는 Dots TURNAROUND 와 같다(B01 대조). 헤드리스 소프트웨어 렌더만이며 GPU·실기기·실제 플레이는 미검증.
- 남은 한계: 원본 메시가 한 덩어리라 팔·옷자락이 크게 움직이는 순간에는 여전히 면이 뭉개져 보인다(기준 안). 미술 점수 없음 — 7분야 심사 전 후보다.
- 적용(14종) 범위는 앞의 7종과 같다: **무한의 탑 보스방에서만 3D**. 소년 맘몬(B06)·오만의 폐허핵(B10)도 탑 안에서만 쓰고, 맘몬 맵(ep1b06·ep1b06b)과 기존 맘몬 자산은 건드리지 않았다.
- 다시 만들기: `node scripts/r1431/tower-boss-weight-fix.mjs <Dots 원본 폴더> r96/runtime-text/assets/r1431/bosses` (입력이 같으면 결과 SHA-256 도 같다).

| B | 저장소 파일(`assets/r1431/bosses/`) | 게임 보스(지역) | 크기(바이트) | 손질본 SHA-256 | Dots 원본 SHA-256 | 늘어난 곳(뼈 짝) | 손질 | 바뀐 정점 % | 손질 전 slab % / p99.9 | 손질 뒤 slab % | 손질 뒤 p99.9 | 적용 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B01 | SW-TOWER02-B01_GoblinChieftain_wfix.glb | 고블린 추장 (last305) | 2043036 | `00125fe2ba0b769ac609138a0a2b9af18800f6218d8006346b5bbabc9da6f943` | `da14b0ea54a9428d06925e2bbb79333fe4d692da8789d86cdd6a5c533c085878` | 골반↔정강이·허벅지, 손↔허벅지, 허벅지 좌↔우 | (a) 가중치 이웃 평균 | 30.7 | 1.375 / 0.1565 | 0.401 | 0.0356 | 탑 3D 적용 |
| B04 | SW-TOWER02-B04_Arbelia_wfix.glb | 아르벨리아를 묶은 변조 명령 (kair02) | 2175072 | `7d36387cb04de06d21e4b152b4dc008cfbf4278518fd99dd68610ce12a76d982` | `17963225a95b3caefd74721db567775ab4533551e7ee2784ffefc184acb90c37` | 옷자락(TrainTail)↔리본 끝(RibbonTip), 아래팔↔망토(Mantle) | (a) 가중치 이웃 평균 | 25.5 | 0.781 / 0.0926 | 0.256 | 0.0157 | 탑 3D 적용 |
| B06 | SW-TOWER02-B06_BoyMammon_wfix.glb | 소년이 된 총지배인 · 맘몬 (ep1b06b) | 2752028 | `3466d576f454ae25d9447440fe3bf1fb9e6f47e9435137e94c5fcc1602062b92` | `a7387081a6e8f3a59fd98b9cab3eb7312c2446a5b5e02f2d76d701b7862ff91e` | 코트(Coat)↔손·아래팔·허벅지, 팔↔가슴 | (a) 가중치 이웃 평균 | 17.4 | 0.857 / 0.1795 | 0.353 | 0.0205 | 탑 3D 적용 |
| B07 | SW-TOWER02-B07_CompanionRevenant_wfix.glb | 첫 동료의 악마잔영 (dist04) | 2379876 | `e09f7b2672eed89f019114b8f2c1cc8ad3183ce1f24e208738c12efb42c426e2` | `8efe46feeaf72b136c98815aa47a429c3d784cf412fe945c2602b19074ca5cf9` | 코트(Coat)↔정강이, 코트 꼬리(CoatTail)↔정강이, 머리끝(HairTip) | (a) 가중치 이웃 평균 | 37.5 | 1.127 / 0.1166 | 0.323 | 0.0214 | 탑 3D 적용 |
| B08 | SW-TOWER02-B08_ShadowCourier_wfix.glb | 숨이 끊긴 전령의 그림자 (dist05) | 2278832 | `8bec0a93057ac9d7205e55650ac1d558d6c11003f2c47bb5bd9e153f11114146` | `0b2997893d512674b60c10c5e6cd12c2621a43b368112e364b1d74561e31e1a2` | 끌리는 자락(TrailingRoot)↔꼬리(Tail), 술(Fringe), 아래팔 | (a) 가중치 이웃 평균 | 28.4 | 0.964 / 0.1117 | 0.327 | 0.0185 | 탑 3D 적용 |
| B10 | SW-TOWER02-B10_RuinHeart_wfix.glb | 오만의 폐허핵 (ep1a10) | 2449264 | `f6e6eace07e7fe6487044c236b28f2475295add1bc1fd7659f7feeea37e88181` | `f74d8544cd8298cd6b8ed11b7da8a529909ccebdc4e1714e60bfdde3be9b8fb0` | 코트(Coat)↔정강이·아래팔·손, 코트 꼬리(CoatTail) | (a) 가중치 이웃 평균 | 41.8 | 1.252 / 0.2668 | 0.363 | 0.0249 | 탑 3D 적용 |
| B13 | SW-TOWER02-B13_WarRegistrar_wfix.glb | 제4단계 전쟁관리자 (u201) | 2278256 | `ecd0e629728ec2c96c93b8743c1d5b091b024f83b8e4910ec1daa8c009b71186` | `5deb5115e854f6fadc753245cc9765e72afbb8a5e711da788f886d984a2cb526` | 머리끝(HairTip)↔골반, 코트(Coat)↔정강이·허벅지, 손↔허벅지 | (a) 가중치 이웃 평균 | 31.3 | 1.097 / 0.1397 | 0.443 | 0.0240 | 탑 3D 적용 |
| B14 | SW-TOWER02-B14_MercyProctor_wfix.glb | 제8단계 자비 교정관 (u202) | 2351200 | `7c0d8f67cf2a9eafd7b05d4d1b45cf50546cb03dbf555c2444543973cfb6c39b` | `157f60984d10ac7297b52ce9cece05eebd873c1e882a55338fd233a89be324b8` | 꼬리(Tail)↔끌리는 자락(TrailingRoot), 부유(Float)↔꼬리 | (a) 가중치 이웃 평균 | 26.3 | 1.726 / 0.1046 | 0.265 | 0.0161 | 탑 3D 적용 |
| B15 | SW-TOWER02-B15_FirstCommandBlight_wfix.glb | 최초명령 코어 오염체 (kair01) | 2084120 | `86762a1691519770080a94274828dd429a425fe625c30228d2a9bd0748f2bd08` | `1f2d4cf0b06b96d12ceccf51816c0e5489fa482b563bb9fbab4183749ad11886` | 허벅지·정강이 좌↔우, 아래팔↔허벅지(무릎 꿇은 자세) | (a) 가중치 이웃 평균 | 9.1 | 0.243 / 0.0895 | 0.192 | 0.0210 | 탑 3D 적용 |
| B16 | (저장소에 넣지 않음 — 도구로 만든 `SW-TOWER02-B16_SignalDevourer_wfix.glb`) | 의존 신호 포식자 (hando01) | 2748756 | `5254da0609664847f6254b73b7706ee37cab86cf38d455de01ba5dcc86518c96` | `b8c05e01b5d96813800027ac0ca09b81676b0992a4cebae460a93adfd62c3418` | 골반↔허벅지·아래팔, 등지느러미(Dorsal)↔팔·골반 | (a) 가중치 이웃 평균 | 26.4 | 0.948 / 0.1650 | 0.482 | 0.0300 | 미적용 — 늘어남은 통과. 탑 결투 발-바닥 검사 초과: 화면 아래 끝이 땅 기준점보다 22.5px 아래(허용 14px, 키 92.8px). 몸 바닥이 넓고(가로 2.3·세로 2.2·키 2.3) Root 가 대기 5 %·걷기 10 %·공격 15 % 내려앉음 — Dots 원본도 같은 값 |
| B17 | SW-TOWER02-B17_CoreBearer_wfix.glb | 코어 운반 집행자 (hando02) | 2812532 | `f08902a562bb7104110f034321555d7582a2954d5fc04e767e245ad56b45dc57` | `5204658c8719597af139ec3404c09671ea7d19a60a9881a80355392b02a52e9c` | 코트(Coat)↔정강이·허벅지, 정강이 좌↔우, 가슴↔어깨갑(Pauldron) | (a) 가중치 이웃 평균 | 26.4 | 0.820 / 0.1660 | 0.330 | 0.0254 | 탑 3D 적용 |
| B18 | SW-TOWER02-B18_BladeEffigy_wfix.glb | 환수검 모조체 (hando03) | 2344952 | `e7bba7b06e53afa86271fe4e2b4fd2e4fc12501c696dafe702446e7d3c319fac` | `38bf08d5b07f31c348a8a71d988c64e0cca61c288d510da65ddb62fd0c8b293a` | 꼬리(Tail)↔끌리는 자락(TrailingRoot), 부유(Float)↔술(Fringe) | (a) 가중치 이웃 평균 | 19.6 | 1.341 / 0.0644 | 0.253 | 0.0137 | 탑 3D 적용 |
| B19 | SW-TOWER02-B19_WrongwayWitness_wfix.glb | 파란불 역주행 목격자 (murder01) | 2080008 | `3d58b4e95fcb9986f530dd6a7f855c5388f3651e00b60482ab92b4d7185a8d62` | `fdfef7ecfbe06ec9ea0d984b1788bacd552bdb9a70db3e2114d57c9e877e48b5` | 코트(Coat)↔정강이, 팔↔가슴, 허벅지 좌↔우 | (a) 가중치 이웃 평균 | 27.5 | 0.852 / 0.0918 | 0.248 | 0.0169 | 탑 3D 적용 |
| B20 | SW-TOWER02-B20_TestimonySeal_wfix.glb | 진술 봉쇄 인과핵 (murder04) | 2448404 | `d84051741d97a48266f6d3678c9f027b0289d1709e169e069d8c49e703abee21` | `1e673dcc22f427ad93e017bbf8352b9f477f4ba8eea7578d249731b368d8cf60` | 팔·집게(Arm·Forearm·Claw)↔골반·발(팔이 몸통에 붙어 생성됨) | (a) + (b) 팔·아래팔·집게 회전 ×0.4 | 49.8 | 3.012 / 0.4082 | 0.418 | 0.0251 | 탑 3D 적용 |
| B21 | SW-TOWER02-B21_RooftopKeeper_wfix.glb | 옥상 인과보관인 (murder03) | 2252152 | `1f025ae25215b5ec069c36ec750e8403e6ac265b4c8f9103a6c1aa5adc3c6e5f` | `2c2eded709d9224bbfb33322e624e307112a3d75596af6a10d07b128125fe1b7` | 허벅지 좌↔우, 아래팔↔허벅지, 코트(Coat)↔허벅지 | (a) 가중치 이웃 평균 | 34.1 | 1.634 / 0.1731 | 0.365 | 0.0163 | 탑 3D 적용 |
| B23 | (저장소에 넣지 않음 — 도구로 만든 `SW-TOWER02-B23_IncubatorThrone_wfix.glb`) | 적그리스도 배양좌 (cult04) | 2433868 | `10c27259c0a4e71a867b81a2b79f7a4f660bc28ee9ce24858c0a9bbbeb8e233a` | `8b5ffc38a11b2dd80fe13bdb6d6604a9e2fc33f61dee5dc25e0bc44ae0d8190c` | 의자(Seat)↔손목(Wrist), 등받이(Back)↔가슴·어깨(앉은 몸이 의자에 붙어 생성됨) | (a) + (b) 어깨·손목 회전 ×0.5 | 22.6 | 0.973 / 0.2077 | 0.316 | 0.0149 | 미적용 — 늘어남은 통과. 탑 결투 발-바닥 검사 초과: 14.3px 아래(허용 14px, 키 92.5px). 의자 바닥이 넓어 쿼터뷰에서 앞 모서리가 기준점 아래로 옴 — Dots 원본도 같은 모양 |

- 저장소에 넣은 손질본 14종 GLB 합계: 32729732 바이트(32.7 MB). 탑 보스 GLB 21종(원본 7 + 손질본 14) 합계: 51615280 바이트(51.6 MB).
- 아직 넣지 않은 것: B16·B23(위 표 — 발-바닥 검사 기준을 고치지 않고 뺐다. Dots 가 Root 내려앉음·기준점을 손보거나 검사에 바닥 넓이 항을 넣기로 정하면 다시 넣는다), B24~B26(게임 보스 이름과 짝 미확인 — 이름을 지어내지 않음).

## 아스트라 탑 방 변주 SW-ASTRA4 ③ — 12종 (2026-12-07 적용, **후보** · 7분야 심사 전 · 최종 아트 아님)

무한의 탑 61~180층의 방 변주. 적용 안내(납품 폴더의 안내문)대로 **V2 = 61~120층, V3 = 121~180층**, T1~T6 순으로 10개 층씩(T1 정원·지옥문 → R1 계열 … T6 교단 → R6 계열)이다. 안내문이 180층 뒤를 정하지 않아 작업 지시대로 **181층부터는 V2·V3 를 60층씩 번갈아**(181~240 V2, 241~300 V3 …) 쓴다 — 기본판(1~60층)은 첫 바퀴에만 나온다.
모양·충돌·벽 꾸밈은 같은 계열(R1~R6)을 빌리고, 그림 4칸과 구조 표(`STRUCT_VAR` — 제작 목록의 판 설명에 적힌 기둥 수·결투단 모양)만 다르다. 예전의 '보스 명단 주기마다 아틀라스 A→B→C'는 이 규칙으로 합쳤다(아틀라스 글자 = 변주 번호, 변주 그림을 못 읽었을 때 R1 계열의 Dots 아틀라스 B·C 대체판·임시판 색에만 쓰임).
원천: 사용자 Google Drive(읽기 전용 — 원본은 그대로 두고 받아서 가공본만 저장소에 둔다. 파일 id 는 공개 저장소에 적지 않는다). 받은 24장(ATLAS 12·KEY 12) 모두 제작 목록의 SHA-256·크기와 맞았고, 전부 이미지로 열어 칸 배치(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단 — SW-TOWER-GPT 와 같음)를 확인했다. 북벽 부조(WALL) 그림은 이번 납품에 없다.

### 원본(저장소에 넣지 않음)

| 원본 이름 | 크기(화소) | 바이트 | SHA-256 | 내용 |
|---|---|---|---|---|
| T1V2_ash-root-gate_ATLAS (PNG) | 2048×2048 | 2793293 | c7e8ef245e56e9630b78f843bb8e4c6014e5b5072157c350919952827c0d738d | 재 덮인 뿌리 문(61~70층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T1V2_ash-root-gate_KEY (PNG) | 1920×1080 | 1529539 | 4b719c047de3ea9ff612fca284afbe5a0a5ffac90d77f3641638147c5f20436a | 재 덮인 뿌리 문(61~70층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T1V3_bloodroot-bloom_ATLAS (PNG) | 2048×2048 | 2809774 | dfdda5e3e69ab1a9d73df89a4dfece89ee135349c6efeb932ac9facc08c9ba01 | 핏빛 뿌리 꽃(121~130층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T1V3_bloodroot-bloom_KEY (PNG) | 1920×1080 | 1519738 | c5a0f78cf33422d0f4f3e158c84cd0e4c43e0f8403244f77c045712ff7b210d7 | 핏빛 뿌리 꽃(121~130층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T2V2_blackout-ward_ATLAS (PNG) | 2048×2048 | 2943757 | e6fa67b4192f20a9bf8512d2f9afd266a092d62f20d7ea4479c723c644c540d1 | 정전 병동(71~80층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T2V2_blackout-ward_KEY (PNG) | 1920×1080 | 2924083 | 5ef07f0d276321aedaf2eafe7f7432c91ecd97999e3a4cecb52f693f404cc579 | 정전 병동(71~80층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T2V3_flooded-ward_ATLAS (PNG) | 2048×2048 | 2901934 | e5e3e0ed47bec8dbc42fd7e892dcd151f790cd08d9107711e69e0fe6899e8f98 | 물 고인 병동(131~140층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T2V3_flooded-ward_KEY (PNG) | 1920×1080 | 2850848 | d33e223ef38721dea9c9a43c837792bce67dfc2ecfa3c306a8d6d43081f3accb | 물 고인 병동(131~140층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T3V2_cold-banquet_ATLAS (PNG) | 2048×2048 | 2971540 | 6714dfd41c5a455ea0bb65170d1684c2d948c0e422c59f12765c206f3a47641d | 식은 연회(81~90층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T3V2_cold-banquet_KEY (PNG) | 1920×1080 | 2673544 | ba305c012f0f2dda155d4d06daf9104cc6943197d75ca75ff6c0db9d34d67bdd | 식은 연회(81~90층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T3V3_inverted-ballroom_ATLAS (PNG) | 2048×2048 | 2991756 | 05a7578586c9be8a5cb10197c23a61ac0b57f1bef899a3a6c4fc439250ef23cb | 뒤집힌 무도회장(141~150층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T3V3_inverted-ballroom_KEY (PNG) | 1920×1080 | 2911799 | acdbe8b4bbd69917772233744db44a10de514b973ef3d24c28e17de40e7699ac | 뒤집힌 무도회장(141~150층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T4V2_stopped-clockheart_ATLAS (PNG) | 2048×2048 | 2884826 | bfc0ee262efde10ed64e2527ecd5eb6dd0c0b5a487d491f340d2aae64d2a359b | 멈춘 시계 심장(91~100층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T4V2_stopped-clockheart_KEY (PNG) | 1920×1080 | 1510459 | 74b3ee302d45c12838dbbbc9e5618d8cf99590182d633833b7a9f5a86f8f996a | 멈춘 시계 심장(91~100층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T4V3_coolant-corridor_ATLAS (PNG) | 2048×2048 | 2805206 | 82a0210de3f04d6aff0118d5aac700143260d066ae8cd608eb84c1f31f00ced9 | 냉각 회랑(151~160층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T4V3_coolant-corridor_KEY (PNG) | 1920×1080 | 1731058 | 0ace917d052679195fde268f1f58f9be178d15b5e59201616045f38b57343bd9 | 냉각 회랑(151~160층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T5V2_mirror-maze-heart_ATLAS (PNG) | 2048×2048 | 2795354 | 399345c9a253edee7ad262a762a57807878c936fa9f722d60dbec7bd9e9f4580 | 거울 미로의 심장(101~110층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T5V2_mirror-maze-heart_KEY (PNG) | 1920×1080 | 2811537 | 9c4f33dc5a9e18187e4cc8db03a386b7ffea16d84da822bf0f67a02e7dc1b7c8 | 거울 미로의 심장(101~110층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T5V3_classroom-on-water_ATLAS (PNG) | 2048×2048 | 2891799 | b07caf5dd31b5f5beb6c8e9d0a1fa2ba96425da9df400725891999eadf7a045c | 물 위의 교실(161~170층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T5V3_classroom-on-water_KEY (PNG) | 1920×1080 | 2730445 | 9b656333c30a42e8a6ba60720e16389f88f5b75052beeba4f34214ae93976aca | 물 위의 교실(161~170층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T6V2_nerve-choir_ATLAS (PNG) | 2048×2048 | 2969600 | aa03d67861f768d23c4ee7ae7003fe7ff85acc663613a28eb87211bbed4b09f7 | 신경 성가대(111~120층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T6V2_nerve-choir_KEY (PNG) | 1920×1080 | 2711879 | 1f8c9c936dfd0432b516b86d7d441cd52f9dc31fa1618717f0a8f3b819b62004 | 신경 성가대(111~120층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |
| T6V3_white-surgical-altar_ATLAS (PNG) | 2048×2048 | 2917289 | 1a096c44842e06df2b4c32c00ac4961c290e3a54228dcece77754ab07b8b6230 | 흰 수술 제단(171~180층) — 반복 재질 네 칸(윗줄 바닥·벽, 아랫줄 기둥/문틀·결투단) |
| T6V3_white-surgical-altar_KEY (PNG) | 1920×1080 | 2484104 | 0825d702b41dd0298b8098eb92d52353da2dd47633fe7a54552375fbd036f358 | 흰 수술 제단(171~180층) — 게임 시점 콘셉트(참고용, 게임에 넣지 않음) |

### 게임용 가공본(`r96/runtime-text/assets/r1431/`, 모두 적용됨)

가공(`scripts/r1431/astra4-tower-assets.py`, PIL): 아틀라스를 1024 칸으로 자르고(기둥 칸만 512 로 줄임), 평균 밝기가 목표(바닥 92·벽 84·기둥 88·결투단 100, sRGB)보다 어두운 칸만 감마로 들어 올렸다(밝은 칸은 그대로). WebP 품질 82.

| 파일 | 원본 | 칸 | 크기(화소) | 바이트 | SHA-256 | 감마(1 = 그대로) | 용도(조각) | 적용 |
|---|---|---|---|---|---|---|---|---|
| SW-ASTRA4_R1V2_floor.webp | T1V2_ash-root-gate_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 111948 | d1f8324727745fb89357901d2ef0501484ce11cfb3393d8a36f4914bf2d7e344 | 0.602 | R1V2 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R1V2_wall.webp | T1V2_ash-root-gate_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 156934 | 095bb08899131cadf492d50e7d538275f3f97e9d6ee3cabf33dc218b20a32787 | 0.602 | R1V2 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R1V2_pillar.webp | T1V2_ash-root-gate_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 63698 | 257b9e171da9b395f6c5940763fc0c640d80f13746b1413ae3976c2a06aeb8ff | 0.602 | R1V2 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R1V2_dais.webp | T1V2_ash-root-gate_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 96964 | e1d8dc9d1dc89c92c032757f9591f1548b9110bc506c7b46861f6d1344383079 | 0.602 | R1V2 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R1V3_floor.webp | T1V3_bloodroot-bloom_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 106786 | e9e9b22dcd3914b895bc70dd46867fcd95b9139c98d2f506ef5ab5fc38df56d2 | 0.602 | R1V3 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R1V3_wall.webp | T1V3_bloodroot-bloom_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 136422 | 3d82fc687f1e9baaab7c97b92ba43cecde06a56de004d93adf752ff0db70105d | 0.602 | R1V3 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R1V3_pillar.webp | T1V3_bloodroot-bloom_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 47896 | 6824203b243fccde3096c2f7380e44d925a10af1775d1a563d75eef4de5490a7 | 0.602 | R1V3 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R1V3_dais.webp | T1V3_bloodroot-bloom_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 102676 | 828a6687ce7b141e82c29a207f0d1fe0ac654273ecb7455172a321ed86173083 | 0.56 | R1V3 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R2V2_floor.webp | T2V2_blackout-ward_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 88652 | 953da7b07e349ed1bbc89668c9622f20dbb668096f322a248cf5fd8abfcd68c6 | 0.865 | R2V2 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R2V2_wall.webp | T2V2_blackout-ward_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 91828 | a9604410bfc3af9fc7f3f5a1fdbc935098aa1cfc2a690b98e22fc03767e63fd4 | 1.0 | R2V2 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R2V2_pillar.webp | T2V2_blackout-ward_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 32836 | 8de6b3ba742caef6ea2eeb0985a8f277d51ae6d7901ad52b118b3460174a27b5 | 0.93 | R2V2 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R2V2_dais.webp | T2V2_blackout-ward_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 104412 | 1c07eb274aaf3d0993f34a945c9cef8d2932c81a2695f7f6ae5c5a110ab179bd | 1.0 | R2V2 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R2V3_floor.webp | T2V3_flooded-ward_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 99852 | 32a9d8fd741a334a0a637709495cafdb04c62438f0bc80f911eea853c3de3d8a | 0.804 | R2V3 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R2V3_wall.webp | T2V3_flooded-ward_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 94888 | 9f96447941bddb139060cd459479ec9f26cb378f30d1d48c6e5b0765fb14cf66 | 1.0 | R2V3 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R2V3_pillar.webp | T2V3_flooded-ward_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 41798 | 482800269005268652f034af8305e8b71c9ed6be6f46feb9e86ffd063d6590c3 | 1.0 | R2V3 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R2V3_dais.webp | T2V3_flooded-ward_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 126160 | 4506204237ed4ce35a8269ccc2232fc9bf7b42daed329d4ccea206cdea8766fc | 1.0 | R2V3 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R3V2_floor.webp | T3V2_cold-banquet_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 45124 | 51941c3b830938e21922ee2a59d549282c6223208126fc4b0779b9c39b993c68 | 0.647 | R3V2 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R3V2_wall.webp | T3V2_cold-banquet_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 94884 | 294a1773d3e29fcff368e45e1ad99fddd5afae82f4bf175a1b6f8afebb648894 | 0.647 | R3V2 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R3V2_pillar.webp | T3V2_cold-banquet_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 35650 | c75a23ffd4b96765b303bdf5511cda911a4f0b608223778b1002791629b962f9 | 0.647 | R3V2 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R3V2_dais.webp | T3V2_cold-banquet_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 79368 | ff59a25e38dc15ed57f71c3db2974efada096cdff46bda34d547af6784818b6b | 0.602 | R3V2 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R3V3_floor.webp | T3V3_inverted-ballroom_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 108510 | ce37069fd2b28ffd0dc327535f1c6f0c4f7cfdbb9de52933e36fe58fd52e466e | 1.0 | R3V3 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R3V3_wall.webp | T3V3_inverted-ballroom_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 155100 | f7093e3b7473de54b27c69b7ec96325ce180f659456defbab357eac335d8d7f9 | 0.865 | R3V3 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R3V3_pillar.webp | T3V3_inverted-ballroom_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 65318 | c26bc08efd96bc3e77e8470a56fabbbcab8d4fe756f9fd5c907c2b43059d1f76 | 0.865 | R3V3 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R3V3_dais.webp | T3V3_inverted-ballroom_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 66180 | 057d9ec3b8b987e597d56971b2bc4bbc0f1088698be1c7188030528a23066187 | 0.45 | R3V3 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R4V2_floor.webp | T4V2_stopped-clockheart_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 168554 | 0396479ea97f7c910c59c13c293c0d0440908f4e0f64f4da6904b1b045af835b | 0.56 | R4V2 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R4V2_wall.webp | T4V2_stopped-clockheart_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 129298 | efbecd566f27f9615b6a58fe8a4f44826166cbe2d50cf5c5f98a81e0ef696fe7 | 0.602 | R4V2 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R4V2_pillar.webp | T4V2_stopped-clockheart_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 56928 | f5429af3938250adcde291e1f3e48b8a258849d704b93538fad7c368a3b5306b | 0.602 | R4V2 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R4V2_dais.webp | T4V2_stopped-clockheart_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 169868 | cca164df411a7078f3eb13c4cc7cb59b02bc5bf2412deff275eed01b1c292574 | 0.602 | R4V2 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R4V3_floor.webp | T4V3_coolant-corridor_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 190074 | 796dd6c163b544bd30dcf7306617c173ebfffe6b636d627130a9c7907398bcea | 0.602 | R4V3 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R4V3_wall.webp | T4V3_coolant-corridor_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 142384 | 9605a3e2a7c67ccbdd305e4154588e54546202a49b8b021359d1f42747eb42be | 0.696 | R4V3 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R4V3_pillar.webp | T4V3_coolant-corridor_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 59500 | fde9e1aad972f8752aa873aa4ee889e12fb75073d6dc71bacf3c51f751f47079 | 0.748 | R4V3 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R4V3_dais.webp | T4V3_coolant-corridor_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 131460 | e90d9b3c729fd347e04e9c933d121ef43f46b55d0f73f8931316907badc90eff | 0.602 | R4V3 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R5V2_floor.webp | T5V2_mirror-maze-heart_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 58360 | 80c3de2105055809b439431f47d061fb391c8eb3a07daa1a3ef0fdbb4b42b86f | 0.647 | R5V2 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R5V2_wall.webp | T5V2_mirror-maze-heart_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 78196 | ba0db681e22d354a91b06d0a023674af490a86fab00dc12f752a4beaf483d9e2 | 0.865 | R5V2 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R5V2_pillar.webp | T5V2_mirror-maze-heart_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 35260 | 9c9f30524a0fef9193aad663af99bd64571b09af0a0225bc4aa3bd7a4d61ac35 | 0.696 | R5V2 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R5V2_dais.webp | T5V2_mirror-maze-heart_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 71976 | 9ce7da4c0557aa52cbffdd650406eb3a778c66f1d1db569ce747bfe4013fc89a | 0.696 | R5V2 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R5V3_floor.webp | T5V3_classroom-on-water_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 115530 | 9515da603ed7452f97b5367a4dd0a74574409616ac6772a253efda7e96de3f61 | 0.52 | R5V3 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R5V3_wall.webp | T5V3_classroom-on-water_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 62882 | 0fe81dc37942ff95f96a246365ca5faf1ad232bd42a46e18127808984a8ba1c6 | 0.602 | R5V3 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R5V3_pillar.webp | T5V3_classroom-on-water_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 40334 | 27d95235545874c4fee73d5aa57d7eeb3e76ce23b186b56fcdaf3938c5543a7e | 0.748 | R5V3 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R5V3_dais.webp | T5V3_classroom-on-water_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 69560 | efbb9a4603811e1c625241a8c680267b115b8e3f7b0289b36c789bd51c797146 | 0.647 | R5V3 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R6V2_floor.webp | T6V2_nerve-choir_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 102188 | ae3f4e269196068819698a4ddeeb8c2daa66cb5a64b34856e64b0efc2c983790 | 1.0 | R6V2 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R6V2_wall.webp | T6V2_nerve-choir_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 84336 | 96b427127f7f1d8bb6e653808e8a556e88ac9253797ae9b1fb7bd74498a7f350 | 1.0 | R6V2 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R6V2_pillar.webp | T6V2_nerve-choir_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 28348 | f9a7760b7e2f8564ea99122a9227690cc2665051e2855ad5888252b0b390f170 | 1.0 | R6V2 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R6V2_dais.webp | T6V2_nerve-choir_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 78270 | aaf736deb4b53a74432d925cd047195ac1d693d3c4aa2914bb389fa44922557b | 1.0 | R6V2 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R6V3_floor.webp | T6V3_white-surgical-altar_ATLAS (PNG) | ATLAS 왼쪽 위 | 1024×1024 | 120412 | b9f858a7e6adfd874d93cec40b0d90b2ba0c8f090c60bd5b3fa974c8284604b3 | 1.0 | R6V3 바닥판 36장 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R6V3_wall.webp | T6V3_white-surgical-altar_ATLAS (PNG) | ATLAS 오른쪽 위 | 1024×1024 | 78816 | c59ab4f18e4a7117697d68af58456752d50d621c8546bac18dd05d2a25ba1b03 | 1.0 | R6V3 서벽·북벽 판·동/남 난간·모서리·문 옆 채움·상인방(북벽 부조 그림이 없어 북벽 4 m 판에도 반복) | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R6V3_pillar.webp | T6V3_white-surgical-altar_ATLAS (PNG) | ATLAS 왼쪽 아래 | 512×512 | 16110 | ee39d89fc7b213e64d4af455201ddd88a9f9bf1045f51513b7085821732c2c1e | 1.0 | R6V3 기둥·문틀·문짝·비석·실 다발 | 적용(tower-3d-r1431.js VARIANTS.skin) |
| SW-ASTRA4_R6V3_dais.webp | T6V3_white-surgical-altar_ATLAS (PNG) | ATLAS 오른쪽 아래 | 1024×1024 | 62564 | 393b18a8e0bae61e4e7a6fdb9c8bb936a0965b9ba562148cfceff4b4865c7f1c | 1.0 | R6V3 가운데 결투단(지름 12 m 에 한 번) | 적용(tower-3d-r1431.js VARIANTS.skin) |

합계 48장 4305092 바이트. 바닥은 4 m 에 한 장(R3V3 흑백 대리석·R6V3 먹색 실금은 무늬가 커서 8 m 에 한 장).

## 아스트라 탑 전투 이펙트 SW-ASTRA4 ④ — 18종 304프레임 (2026-12-07 적용, **후보** · 7분야 심사 전 · 최종 아트 아님)

무한의 탑 보스방(완전 3D) 안에서만 시점 맞춤 판(빌보드·바닥 판·진행 판)이 이 시트를 프레임 애니메이션으로 재생한다(`tower-3d-r1431.js` SFX_DEF). 2D 지역 이펙트는 그대로다.
칸 256×256, 위→아래·왼→오른. E08·E09 는 6열×4행 24프레임, 나머지 4열×4행 16프레임(합계 304). 진행 판은 그림 오른쪽이 진행 방향 — 카메라에 비친 진행 방향으로 돌린다.
받은 18장 모두 제작 목록의 SHA-256 와 맞았고, 전부 이미지로 열어 칸 배치·내용을 확인했다. 칸 가장자리 1 px 띠의 알파 최대값은 모두 0(칸 경계 넘침 없음). 거의 빈 칸은 E01 15번·E05 14·15번·E10 15번뿐이고 모두 사라지는 끝 프레임이라 그대로 쓴다. 이상한 시트가 없어 18종 모두 적용했다.
시트를 못 읽으면 그 이펙트만 빠지고 엔진 그림(임시판)이 그대로 나온다. 알파는 R1369 규칙(위험 0.7·그 안에 선 캐릭터 자리 0.3, 적중 첫 0.1초 0.6 → 0.25, 배경 0.35 이하·캐릭터 뒤, 캐릭터를 40% 넘게 가리면 0.3). 도형(코드 원·선) 투사체는 쓰지 않는다.

### 원본(저장소에 넣지 않음)과 게임용 가공본(`r96/runtime-text/assets/r1431/`, 모두 적용됨)

가공(`scripts/r1431/astra4-tower-assets.py fx`, PIL): 크기 그대로 알파 WebP(품질 84).

| 파일 | 원본 이름(PNG) | 원본 바이트 | 원본 SHA-256 | 프레임(열×행) | 가공 바이트 | 가공 SHA-256 | 판 | 용도 | 적용 |
|---|---|---|---|---|---|---|---|---|---|
| SW-ASTRA4_E01.webp | E01_boss-swing-arc_16f | 772028 | 6b0b81ad12b29a45abf9b6f7741d8b5bf69427d750b6b3a1f781fbebe12d7e7e | 16(4×4) | 210316 | 9ac0cd0899f9aef69526e7b564c629ff2a9fb0209ba2b1a22b5abcbe5a41c766 | 진행 판 | 보스 근접 공격 시작 — 보스→영웅 쪽 휘두름 호(한 번 0.42초) | 적용 |
| SW-ASTRA4_E02.webp | E02_boss-slam-impact_16f | 1150540 | c6779726b91cd3458728386eb6c54215d5f7690296d1ceed85c49070fce4727e | 16(4×4) | 276710 | a7b354c4b911abeee4419b9092a819f069e453ea83a88f7cabe5da679a2d5967 | 바닥 판 | 보스 패턴 착탄 자리(위험 0.7, 캐릭터 자리 0.3) | 적용 |
| SW-ASTRA4_E03.webp | E03_boss-warning-ring_16f | 1624536 | ed62db90e9b97c2356a9cfb8942f33b6ae63f7d095d6ec6d353ffb11a7893d8e | 16(4×4) | 417042 | 45a10e531cead88dec9354070e66b7bf38cdfaf1f82f6110c576afda7c557e58 | 바닥 판 | 보스 패턴 예고 동안 보스 발밑 고리(예고 비율로 프레임, 보스 예고만 바닥 예고) | 적용 |
| SW-ASTRA4_E04.webp | E04_black-thread-spike_16f | 846808 | cbb038110f47f690ff7661ccec618443745045e64e7c16a9c857949bc83522ea | 16(4×4) | 247348 | b53c8a50e5f7c311f92cc2f64229050215351da62f4b7884c0ce6b0a2da8b85b | 진행 판·반복 | 줄(line) 모양 보스 패턴 비행체·방 계열 시트를 못 읽었을 때 | 적용 |
| SW-ASTRA4_E05.webp | E05_projectile-burst_16f | 793845 | 560fee822a2b62f9d64da98b96aad0b65250ca6a7e9fc5b85d149048b8f5af90 | 16(4×4) | 229130 | eacae117e5bdb4227087c56cf0651d2dbff9953edbe049bffe5f1507a2bd90a1 | 빌보드 | 보스 비행체 착탄 파열(적중: 첫 0.1초 0.6 → 0.25). 먹색이라 앞의 작은 점 5칸을 건너뛰고 4 m·밝은 테두리 가산 판·가산 판을 더함 | 적용 |
| SW-ASTRA4_E06.webp | E06_brand-mark_16f | 1097586 | 521b667ea7043d4d13b76cdd0979ed1d32f757777db1870f011910c5a262f583 | 16(4×4) | 325716 | c8289be47fb9ce47f340c5373da7a1689bd240fb42379f83a1a917c8864e3fb8 | 빌보드·반복 | 엔진 저주 낙인(enemy-curse-brand) 자리에서 맥동 | 적용 |
| SW-ASTRA4_E07.webp | E07_boss-split-clone_16f | 1662023 | adb371c3b37b194cdc414c962ef067417825ac3045f4d9aad5e7a7391a30eaf9 | 16(4×4) | 438884 | 64816cb768c9b865c32a7bf7441837ddf40df6357a2995f25aa0ae1ae731d9a3 | 빌보드 | 보스 위상 전환 분신(배경 0.35 이하, 보스 뒤) | 적용 |
| SW-ASTRA4_E08.webp | E08_boss-fade-ash_24f | 1543698 | df7248a1408bf937cb438f4be8fa391524f9ff8d83500b5b8261e54a64e32ede | 24(6×4) | 454372 | 519d69fef96d504bfd7da504916d9504bd2c57df8a80084eda3a4d0040efeb66 | 빌보드 | 보스 처치 — 재로 흩어짐(24프레임) | 적용 |
| SW-ASTRA4_E09.webp | E09_seal-door-mist_24f | 1003565 | a973b938c727eea983859beed81b7aab94e9100b3f10edc89d637bda66ba5295 | 24(6×4) | 252940 | babb23f9b02b89a11db2d8203e03b6520495a4860335be233275b1335a7730b5 | 빌보드 | 봉인문 열림 안개(24프레임) | 적용 |
| SW-ASTRA4_E10.webp | E10_floor-clear-pillar_16f | 400874 | a259207ef29d03c845b3482dc66b8d90e834e7bca822da945bd937263ef3798c | 16(4×4) | 114130 | e70b41d1402e4027d4d67fc2363c9bd7f804e4fb537667237c6a90030f857ee4 | 빌보드 | 층 클리어 빛기둥(결투단 가운데) | 적용 |
| SW-ASTRA4_E11.webp | E11_enrage-pulse_16f | 1116575 | 11f6777e5b96d7a2a9e12cd5797ac9ecec6aec9758ccc3ff55c81c6af5ad08a8 | 16(4×4) | 308704 | 6ab5bbb77c17fed5dba4fd1b1ac1300d47ff5b501477d218d07674e03f776ead | 바닥 판 | 보스 위상 전환·격노 맥동(배경 0.35 이하) | 적용 |
| SW-ASTRA4_E12.webp | E12_resonance-purify_16f | 1087183 | 2c0279957ed1c8158bf281cff2e9f49431cc7ac7aa7c520b672acb669e1b6dc8 | 16(4×4) | 302948 | 27760579d9f31cbb95e064d1cd827414a8b85050797c3af84d01271160bf4a92 | 바닥 판 | 층 클리어 때 영웅 발밑 정화(배경 0.35 이하) | 적용 |
| SW-ASTRA4_E13.webp | E13_root-ember-thorn_16f | 592779 | 36ebd7749cb210d6708753450971add0508696833bb0dbf955003e515386ab05 | 16(4×4) | 169324 | 01a5cc8f36f3868fe34d1d14b8845d3e47020a3352ae4047180b1c246c8487a7 | 진행 판·반복 | R1 계열(정원·지옥문) 보스 패턴 비행체 | 적용 |
| SW-ASTRA4_E14.webp | E14_syringe-needle-volley_16f | 678925 | 2f09031316502dac8a1de1a4952b448901af3b87f2a66d4ca3bf170e6eb12689 | 16(4×4) | 198502 | f059324b1e207d99982aa4d047cc28ac4ec9b2be88c21aa6b0b439f654ecfc4f | 진행 판·반복 | R2 계열(격리병동) 보스 패턴 비행체 | 적용 |
| SW-ASTRA4_E15.webp | E15_chandelier-shard_16f | 486746 | 381c220654942230ab67e3d16cec5fda4b1761e60b61ba96b14fbe44082cfb33 | 16(4×4) | 122704 | 66f34bbf1cc05e753e2a821d263df4d879157fcb14c9594e070d8558bbbc9afc | 진행 판·반복 | R3 계열(7대죄 호텔) 보스 패턴 비행체 | 적용 |
| SW-ASTRA4_E16.webp | E16_cog-disc_16f | 908862 | 27fe093551692e039222db10a64e5ef6bf43bfefcc70e5c5ec7892d95d814337 | 16(4×4) | 246326 | ecf0c1eda889cc12063d29b40cebd7fba995e826498a212c816e0d86662aef82 | 진행 판·반복 | R4 계열(기계 회랑) 보스 패턴 비행체 | 적용 |
| SW-ASTRA4_E17.webp | E17_mirror-glass-shard_16f | 324142 | d4f3e443af4b5541e5b85beb54334b8234fd1fb88024a483cb3c334db8cfe417 | 16(4×4) | 98020 | 74da3183ccb7efaa3bab053fcbabbf67d899872d818adae78c8b88019b2307bd | 진행 판·반복 | R5 계열(사몽) 보스 패턴 비행체 | 적용 |
| SW-ASTRA4_E18.webp | E18_nerve-whip-tip_16f | 290312 | 71c45fb75d1f5840e95f68f9fbda31a577d0996af3ad27293da506937e6f53ab | 16(4×4) | 108488 | 3bfdd36b773b763a9f018c8e0b286789bd1c7be687ccc232c346dd6a3f5e8bc2 | 진행 판·반복 | R6 계열(교단) 보스 패턴 비행체 | 적용 |

합계 18장 4521604 바이트(방 변주 48장 4,305,092 바이트와 합쳐 새 자산 8826696 바이트). 실제 GPU·실기기 화면은 미검증(헤드리스 소프트웨어 렌더 검사만).
