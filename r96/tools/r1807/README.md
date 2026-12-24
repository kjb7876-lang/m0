# R1807 악마화 나무의 침식 근위 3D 만들기

2D 원화(R1395 046, 뿌리에 감긴 망자)에서 재질을 뜨고, 엮인 뿌리 몸을 스크립트로 지어 `r96/runtime-text/assets/r1807/dist00-erosion-sentry.glb` 를 만든다. 외부 모델 생성기와 투명 조각은 쓰지 않는다. 조각·물감·그늘 굽기·미리 보기 도구는 `../r1806` 것을 같이 쓴다.

```bash
cd <작업 폴더>
python3 <저장소>/r96/tools/r1807/guard.py          # 약 10초(CPU), 결과 guard.glb
npx gltf-transform resample guard.glb a.glb && npx gltf-transform prune a.glb b.glb
npx gltf-transform webp b.glb c.glb --quality 90 && npx gltf-transform meshopt c.glb out.glb --level medium
```

| 파일 | 하는 일 |
|---|---|
| `sw.py` | 원화에서 뿌리·껍질·얼굴 재질 뜨기 |
| `guard.py` | 뼈대와 몸 짓기. 짓는 동안은 채찍 팔이 +X 이고, 쓸 때 좌우를 뒤집어 원화처럼 오른팔로 만든다 |
| `motion.py` | 동작 다섯(Idle, Walk, Attack_Claw, Hit, Death), 어깨·등 껍질은 용수철로 늦게 따라온다 |

앞은 +Z, 발바닥은 y=0. 공격이 닿는 순간은 1.2초 가운데 0.5~0.6초다. GLB 를 바꾸면 `scripts/sync-r99.py` 를 돌리고 `r96/qa/r1806/r1806-cpu-check.cjs` 의 해시를 새로 적는다.

2D 그림과 옛 3D(`assets/r1312/mob-root-bound-guard-3d.glb`)는 지우지 않았다. 같은 몹으로 Dots 와 Gemini 가 낸 비교판을 심사에 참고했고, 모델과 그림은 가져오지 않았다.
