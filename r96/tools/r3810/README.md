# R3810 거리장으로 빚는 두 발 몹 — 여러 몹 공용 도구
몸·옷·무기를 거리장(SDF)으로 빚고, 면을 줄이고, 색·때·그늘을 겉면 자리마다 계산해 1024 그림 한 장에 굽는다. 외부 모델이나 동작 키는 들어 있지 않다.
- core.py 뼈대·모양 · anim.py 동작 다섯(열쇠 자세 → 두 마디 팔다리 → 자락 용수철) · bake.py 펼치기·칠하기·GLB 쓰기 · mob_*.py 몹마다의 모양·색·자세
- 짓기: `python mk.py <몹> -b`(모양부터), `python mk.py <몹>`(동작만) → gltf-transform resample·prune·webp·meshopt → assets/mob3d/
- 필요: bpy 5, numpy, scipy, opencv, scikit-image. 검사: r96/qa/r3810
