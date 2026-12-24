# R1793 보랏빛 알집지기(dist01) 새 3D

외부 생성기 없이 스크립트만으로 지은 모델이다. 겉면은 우리 2D 원화(`assets/r1395/049-dist01-violet-eggnest-keeper` 의 걷기 시트 첫 칸, 앞·옆·뒤)에서 뜬다.

- `swt.py` 원화에서 다리 여덟의 마디를 따라 펴서 뜬 겉면과 좌우 윤곽 폭(이 폭이 그대로 3D 다리의 굵기가 된다)
- `proj.py` 몸통·머리·알집에 원화를 비스듬한 카메라(좌우 60도, 위 5도)로 비춰 입히기
- `keeper.py` 몸: 알집 배, 등딱지, 머리와 송곳니, 다리 여덟. 뼈 31개
- `kmotion.py` 동작 다섯(Idle 2.6초, Walk .60초에 네 발씩 번갈아, Attack 1.0초에서 앞다리를 들었다가 .50 에 내리찍음, Hit .42초, Death 1.5초). 디딘 발은 바닥에 고정
- `build.py` 그림판, 게임 화면 색 맞추기, GLB 쓰기, 바닥 뚫림 보고

```
pip install numpy scipy opencv-python-headless pillow bpy
python build.py x --anim   # raw.glb
sh pack.sh                 # 게임용(안의 경로는 작업 폴더에 맞게)
```
게임에서는 원화의 옆 그림이 머리를 우리 쪽으로 튼 그림이라 옆을 볼 때 카메라 쪽으로 28도 돌려세운다(`mob-3d-hf-r1410.js` 의 `TURN`).
