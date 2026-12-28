# R3350 베기 자국 시트를 만드는 도구

게임 안 베기 자국(`hero-look-r1600.js` 의 `brush`)에 쓰는 한 줄짜리 시트를 만든다. 그림은 [slashfx](https://github.com/KanghyuckMoon/slashfx)(MIT, 커밋 9fc671fb)로 뽑는다. README 에 결과물은 상업 게임에도 자유롭게 쓸 수 있다고 적혀 있다.

사용자 지시: 2026-12-28 "히든영웅에고로 시험" → 견준 그림을 보고 "넣어". 스킬 이펙트는 Dots 시트로 만든다는 상시 규칙의 한 번뿐인 예외다.

1. 칼길: `python3 ego_arc.py …` 가 위에서 내려다본 부채꼴 칼길을 적는다(`ego-arc.toml` 이 그 결과).
2. 층 뽑기: `slashfx flipbook --element ego-ink.toml --path ego-arc.toml --cell 256 --grid 8x6 --alpha straight --out ink`, 같은 꼴로 `ego-light.toml` → `light`.
3. 겹치기: `TIP=ink python3 comp.py ego 30 1.54 ink:1.3:9,11,13,15,18,21,24,27,30,33,36,40 light:3.0:9,10,11,12,13,14,15,17,19,22,-1,-1` → `ego.png`(3072x256). `TIP` 에 적은 층은 앞쪽 끝을 붓끝처럼 뾰족하게 깎는다.
4. 줄이기: 1536x128 로 LANCZOS 축소, webp 품질 90.

| 자산 | 크기 | sha256 | 쓰는 곳 |
|---|---|---|---|
| `assets/r3350/slash/ego.webp` | 1536x128(128 칸 열둘), 39,592바이트 | f279e462411faa071105f63d2b7a65f1c57946026ad6ef35159c4c3eaaf12170 | 본편 3D EGO 기본 공격 |

예전 시트 두 장(`assets/r1139/ego/trail-horizontal.webp`, `assets/r1048/fx/ego_slash.webp`)은 지우지 않았다. 2D EGO 가 계속 쓴다.

## R3351 슬레이어·라우렌의 칼 띠

칼이 쓸고 간 자리에 까는 먹 띠(R1618)를 영웅의 색과 재질로 바꾼 그림이다. 자리 셈은 그대로라 배치도 먹 띠와 같다: 가로 = 지난 시간(왼쪽이 칼날), 세로 = 칼 안쪽에서 칼끝, 네 줄 = 마르는 차례. 색은 셰이더가 물들이지 않고 그림 그대로 쓴다(`ink.sheet`).

1. 층 뽑기: `slashfx flipbook --element slA.toml --path band-line.toml --cell 256 --grid 6x4 --alpha straight --out d_slA`. `slA slB laA laB hwB` 는 `band-line.toml`, `slE laE` 는 `band-edge.toml`.
2. 겹쳐 펴기(R=6,9,13,17):
   - 슬레이어: `V1=-.80 python3 band.py slayer "d_slA:2.4:1:0:#380220_.5:$R" d_slB:1.0:1.2:.10:*1,1.7:5,8,-1,-1 d_slB:.6:1.1:-.05:*1,1.7:-1,-1,11,14 d_slE:2.2:.5:-.36:*1,2.6:6,8,11,-1 d_hwB:1.4:.7:-.46:ff5038:5,7,-1,-1`
   - 라우렌: `V1=-.82 python3 band.py lauren "d_laB:2.4:1:0:#1a0540_.55:$R" d_laA:.7:1.2:-.05:*1.1,1.8:$R d_laE:2.2:.5:-.37:*1.02,1.5:6,8,11,-1 d_hwB:1.4:.8:-.46:d0a0ff:5,7,10,13`

| 자산 | 크기 | sha256 | 쓰는 곳 |
|---|---|---|---|
| `assets/r3351/slash/slayer.webp` | 512x256, 42,358바이트 | 45c9a845a6ecea689c08d46fb4939d5b72f06e96fdbcc4b843e6bd095ec4757e | 본편 3D 슬레이어 의 칼 궤적 |
| `assets/r3351/slash/lauren.webp` | 512x256, 38,322바이트 | e7b6a2aa4904f4c1c1c1952a6667e1a0b65caf1e902bae84050741e5a7885284 | 본편 3D 라우렌 의 칼 궤적 |

네온과 환도도 같은 길로 만들어 게임 장면에서 견주었지만, 지금 먹 띠보다 뚜렷이 낫지 않아 넣지 않았다. 윤서하·페르소나(맨손), 미카엘라(지팡이), 헌터(활), 기억사수(총)는 베는 날이 없어 대상이 아니다.
