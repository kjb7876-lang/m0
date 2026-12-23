# R1600 영웅 3D 새 몸·새 동작을 만드는 도구

슬레이어를 만들 때 쓴 스크립트다. 다음 영웅도 같은 길로 만든다. 경로는 작업 폴더 `/tmp/w` 로 적혀 있다.

1. 몸 다듬기와 색: `tex/` 의 align(원화를 앞모습에 맞춤) → clean_*·smooth_back → uv → bake → comp → sides2 → final. shade·sides·soft 는 불러 쓰는 묶음.
2. 외투 찢김 정리: `coat/` 의 hmap → mend → mend2 → clean_tex → mend3. close·pyread 는 이어 베기의 끝과 처음, 칼이 몸에 가리는 시간을 재는 검사.
3. 뼈대와 무게: `rig/` 의 skel·bind·slayer_cfg·slayer_bind.
4. 동작: `rig/slayer_combo.py`(이어 베기)·`slayer_loco.py`(대기·달리기)·`slayer_skill.py`(기술) 의 열쇠 자세를 motion·opt 가 부드럽게 잇는다.
5. 내보내기: `python3 export.py slayer && python3 bake_motion.py && node pack.mjs slayer <glb> <json>` → `assets/r1600/slayer-3d.glb`·`slayer-motion.bin`.
6. 보기: `stage/sheet.cjs`(검수 시트 칸)·`sheet.py`(시트)·`film.mjs`(실제 게임 촬영)·`compose.py`(전후 영상).

원본 모델은 `assets/r1305/slayer-3d.glb` 이고 그대로 둔다. 외부 모델·유료 생성은 쓰지 않았다.
