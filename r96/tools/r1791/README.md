# R1791 뿌리 추적자(dist00) 새 3D

외부 생성기 없이 스크립트만으로 지은 모델이다. 재질은 우리 2D 원화(`assets/r1395/047-dist00-root-tracker/`)에서 부위마다 떠서 입힌다.

- `lib.py` 격자 조각 모델 공방(R1806 의 것을 바탕으로 함, `r96/tools/r1590/kit.py` 를 씀)
- `swt.py` 원화에서 부위별 재질 뜨기(이끼 가지, 그루터기, 부리)
- `proj.py` 원화 투영 물감. 부위마다 옆·앞·뒤 그림에서 그 부위만 오려(가려진 자리는 가까운 결로 메움) 면 방향에 따라 이어 칠한다. 부위의 투영 상자를 원화 상자에 맞춘다
- `tracker.py` 몸(원화 옆모습 윤곽을 따른 몸통, 등줄기·옆구리 이끼 겹, 그루터기 둘, 부리, 집게 팔, 다리)과 뼈 32개
- `tmotion.py` 동작 다섯(Idle 2.4초, Walk .96초, Attack 1.0초에서 .50 에 닿음, Hit .42초, Death 1.6초)
- `build.py` 그늘 굽기, 그림판, 게임 화면 색 맞추기, GLB 쓰기, 바닥 뚫림 보고
- `clean.py` 떠 있는 조각·겹친 면, `stretch.py` 동작 중 늘어나는 면
- `pack.sh` 게임용으로 줄이기

```
pip install numpy scipy opencv-python-headless pillow
M0=<저장소> python build.py out.glb --anim   # raw.glb
sh pack.sh raw.glb ../../runtime-text/assets/r1791/dist00-root-tracker.glb
```

게임에서는 `mob-3d-hf-r1410.js` 의 `EYE.rootTracker=18` 이 몸을 눈높이 18도로 보이게 맞춘다. 2D 원화가 그 각도로 그려져 있어서다.
