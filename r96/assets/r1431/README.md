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
