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
