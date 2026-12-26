# R1600 영웅 3D 새 몸·새 동작을 만드는 도구

슬레이어를 만들 때 쓴 스크립트다. 다음 영웅도 같은 길로 만든다. 경로는 작업 폴더 `/tmp/w` 로 적혀 있다.

1. 몸 다듬기와 색: `tex/` 의 align(원화를 앞모습에 맞춤) → clean_*·smooth_back → uv → bake → comp → sides2 → final. shade·sides·soft 는 불러 쓰는 묶음.
2. 외투 찢김 정리: `coat/` 의 hmap → mend → mend2 → clean_tex → mend3. close·pyread 는 이어 베기의 끝과 처음, 칼이 몸에 가리는 시간을 재는 검사.
3. 뼈대와 무게: `rig/` 의 skel·bind·slayer_cfg·slayer_bind.
4. 동작: `rig/slayer_combo.py`(이어 베기)·`slayer_loco.py`(대기·달리기)·`slayer_skill.py`(기술) 의 열쇠 자세를 motion·opt 가 부드럽게 잇는다.
5. 내보내기: `python3 export.py slayer && python3 bake_motion.py && node pack.mjs slayer <glb> <json>` → `assets/r1600/slayer-3d.glb`·`slayer-motion.bin`.
6. 보기: `stage/sheet.cjs`(검수 시트 칸)·`sheet.py`(시트)·`film.mjs`(실제 게임 촬영)·`compose.py`(전후 영상).

## 윤서하·네온부터 쓰는 길 (`hero/` 공용, `seoha/`·`neon/` 영웅별)

작업 폴더는 `/tmp/w/h`, 뼈대와 동작은 `/tmp/w/rig` 이다.

1. `load` 로 원본 모델을 읽고 `lab_<영웅>` 으로 면마다 부위 이름을 붙인다. 다리 안쪽이 비면 `hip_<영웅>` 이 허벅지를 채운다.
2. `<영웅>_cfg`(관절·천 줄) → `<영웅>_bind`(뼈와 무게) → `uv_h` → `align_h`(원화 맞춤) → `bake_h` → `<영웅>_paint fin`(색). 네온은 `neon_all.sh` 한 번.
3. `layer`(천 안감)·`lid`(뚫린 끝 막기)·`holes`·`touch`·`<영웅>_post` 로 구멍과 찌꺼기를 없앤다.
4. 동작은 `seoha_moves`(맨손 시전)·`neon_moves`(창 이어 찌르기, `spear` 가 두 손을 자루에 묶음).
5. `export.py <영웅>` → `bake_motion.py <영웅>` → (네온만) `slim.mjs` → `pack.mjs <영웅> <glb> <json>`. `out/body.vtx·idx` 를 영웅끼리 같이 쓰므로 내보낸 바로 뒤에 묶는다.
6. 재기: `runslip`(발 미끄러짐)·`poke`(정강이가 천을 뚫음)·`tipsp`(창끝 빠르기)·`dupw`(솔기 무게)·`holeview`·`glbopen`(열린 테두리)·`shots`(한 장에 여러 자세).

## 발과 왼손 (R1615·R1616)

- `feet/foot-meter.mjs`·`meter.sh <포트> <폴더> <영웅…>`: 빌드한 게임에서 영웅마다 44장면을 돌려 디딘 발이 몇 cm 끌리는지 잰다. 모의 실험(`qa/r1610/sim.cjs`)이 못 찾는 끌림(벽 스치기, EGO 점멸 뒤 밀림)은 여기서 나온다.
- `feet/tracks.py`: 발자국 전후 그림. `feet/rerecord-tables.py <작업 폴더>`: 다리나 왼팔만 바뀐 뒤 옛 자세 표를 다시 적는다. 윗몸이 그대로인지는 `qa/r1615/r1615-upper-same-cpu-check`, 왼팔 말고 그대로인지는 `qa/r1616` 이 따로 본다.
- 왼 손목의 앞뒤 굽힘(`ftL` 셋째 값)은 뼈 축이 거꾸로라 부호를 바꿔 넣어야 한다. `seoha_moves`·`michaela_moves` 맨 위의 덧씌운 `new` 가 그 일을 한다. 치기 끝 자세를 되읽어 시작하는 되돌아오기 동작(`Rec1`~`Rec4`)은 되읽은 값을 먼저 되돌려야 두 번 뒤집히지 않는다.
- `rig/patch_left.py <영웅> <새 파일>`: 왼손이 바뀐 동작만 다시 구워 넣고 나머지 바이트는 그대로 둔다.

## 과감한 공격과 기술 (R1619·R2570)

- 자세 원본은 `moves/`(기억사수·헌터·라우렌·페르소나)와 `hero/michaela_moves`·`seoha/seoha_moves`. `python3 <영웅>_moves.py W "0,.1,.2" 135:30,60:30` 으로 뼈대 그림을 먼저 본다.
- `rig/patch_clips.py <영웅> <새 파일> 새동작,… 견줄동작,…`: 고른 동작만 다시 구워 넣고 나머지는 한 바이트도 안 바꾼다. 견줄 동작에서 다른 값이 0 이면 원본이 게임 파일과 같다는 뜻이다. 기억사수는 `patch_gunner`, 헌터는 `patch_archer`.
- `moves/plant.py`: 라우렌처럼 창 끝을 땅에 박고 몸을 끄는 자세에서, 박힌 끝을 못박고 자루가 손을 따라 눕게 푼다.
- 앞팔 비틀림이 125도를 넘으면 팔이 사탕 봉지처럼 꼬인다. 머리 위로 들 때는 손을 몸 앞 .16 에 두고 팔꿈치를 바깥 앞쪽(.90,.05,.35)으로.
- 뛰어오다 바로 쓰는 첫 장면에 놀고 있는 팔이 한 장면 72도를 넘기 쉽다(`qa/r1610`). 그 팔은 무기 손보다 한 박 늦게 뒤로 보낸다.

## 온몸으로 치는 기본 공격 (R2574)

- `preview/strip.py <영웅> 그림.jpg "chain|0,.07,.158|-90:30"`: 자세 원본을 찰흙 그림 줄로 본다(-90 은 화면 오른쪽 보기, 2초). `preview/reach.py` 는 손이 목표에 못 미친 거리와 비틀림.
- 맨손 자리는 가슴 기준이라, 가슴이 52도 돌면 앞으로 뻗은 줄 알았던 손이 과녁에서 25~30도 빗나간다. `wR`·`wL`(영웅 앞이 z)로 적으면 그 때의 가슴 각으로 바꿔 준다. 몸을 적지 않은 때는 `at=(골반, 등뼈)`.
- 뒤로 던지는 팔은 팔꿈치 방향을 함께 돌린다: 앞으로 뻗을 때 아래, 늘어뜨릴 때 뒤, 뒤로 뻗을 때 위. 팔과 팔꿈치 방향이 나란해지면 어깨가 한 장면에 90도 돈다.
- 두 팔을 앞뒤로 크게 바꿀 때 놀고 있는 손은 엉덩이 옆으로 늘어뜨려 지나간다(어깨 가까이로 지나가면 같은 흠).
- 동작 파일 머리의 `lift`(patch_clips 의 LIFT=1): 들어 올린 앞발의 높이를 화면에서 깎지 않는다. 슬레이어는 긴 외투 밖으로 다리가 나와 쓰지 않는다.

원본 모델은 `assets/r1305/<영웅>-3d.glb` 이고 그대로 둔다. 외부 모델·유료 생성은 쓰지 않았다.
