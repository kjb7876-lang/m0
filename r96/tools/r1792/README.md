# R1792 재 나방(dist01) 새 3D

외부 생성기 없이 스크립트만으로 지은 모델이다. 날개 윤곽과 겉면은 우리 2D 원화(`assets/r1395/048-dist01-ash-moth-1` 의 원본 크기 그림, `ref/`)에서 그대로 뜬다.

- `moth.py` 몸: 원화 윤곽을 따라 자른 두께 있는 잎 날개 넷(앞면은 앞 그림, 뒷면은 뒤 그림을 맞춰 입힘), 배, 두건 머리와 붉은 입술, 더듬이 잎 둘, 등줄기 잎. 뼈 18개
- `mmotion.py` 동작 다섯(Idle 3.0초, Walk 1.2초에 두 번 날갯짓, Attack 1.0초에서 .50 에 닿음, Hit .45초, Death 1.4초)
- `build.py` 그림판, 게임 화면 색 맞추기, GLB 쓰기, 바닥 뚫림 보고. GLB 쓰기는 `../r1791/lib.py` 를 쓴다
- `clean.py` 떠 있는 조각·겹친 면

```
pip install numpy scipy opencv-python-headless pillow bpy
python build.py raw.glb --anim
sh pack.sh raw.glb ../../runtime-text/assets/r1792/dist01-ash-moth.glb
```
