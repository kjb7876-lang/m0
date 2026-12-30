# R3760 거리장으로 빚는 두 발 몹
원화를 투영하지 않고 몸을 거리장(SDF)으로 빚어 하나의 겉면을 만들고, 면을 줄인 뒤 색·때·굴곡 그늘·먹선을 겉면 자리마다 계산해 1024 그림 한 장에 굽는다. 외부 모델 파일이나 동작 키는 들어 있지 않다.
- model.py 모양과 뼈 무게 · bake.py 펼치기·칠하기·GLB 쓰기 · motion.py 동작 다섯(무기 길을 먼저 정하고 두 팔이 따라감, 자락·끈은 용수철 계산)
- 짓기: `python mk.py -b`(모양·그림부터) 또는 `python mk.py`(동작만) → `pack.sh`(resample·prune·webp·meshopt) → assets/mob3d/r3760-samong-black-sun-patrol.glb
- 필요: bpy 5, numpy, scipy, opencv, scikit-image. 검사: r96/qa/r3760
