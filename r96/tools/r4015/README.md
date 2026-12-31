# R4015 남은 2D 소품을 입체 그림으로

- 불꽃: `sh all.sh`(약 10분) — 연료가 붙어 타며 떠오르는 불을 작은 칸 공간에서 계산한다(`sim.py`, numpy·numba·scipy). 결과는 `/tmp/fl2/<이름>.npz`(서른두 칸). `pack.py` 가 그 가운데 열여섯 칸을 골라 앞 여섯 칸을 뒤 칸과 섞어 이어 돌게 하고, 버섯처럼 퍼진 끝·떨어진 조각을 거두고, 색 사다리로 칠한다. 다시 계산했으면 `PICK=1 python pack.py …`(약 5분)로 시작 칸을 다시 골라 `START` 에 적는다. 검사는 `qa/r4015/r4015-fire-check.py`.
- 미카엘라: `mk-page.html` 을 게임 폴더에 두고 `node mk2.mjs 20` — 지금 영웅 모델(`assets/r1600/michaela-3d.glb`)을 줄 당기는 자세로 구부려 그물과 손끝 자리를 적는다. `python mk40.py 0 20 표본수` 가 소품과 같은 카메라·빛으로 굽는다.
- 오르골: `python sc40.py orgel 0 16 <폴더> 4.4 24`, `python sc40.py table 0 8 <폴더> 3.6 24`.
- 묶기: `python pack.py <저장소>/r96` — `assets/r4015/` 그림과 `client-source/left2d-r4015.js` 의 자료 표를 함께 만든다. 그 뒤 `scripts/sync-r99.py`.

모형 도구(iso.py·paint.py)는 `r96/tools/r3615/` 것을 쓴다. 밖에서 받은 모형·그림은 없다.
