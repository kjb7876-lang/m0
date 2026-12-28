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
