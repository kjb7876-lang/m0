# R1810 피로 꿰맨 전령 3D 만들기

2D 원화(R1395 053, 감은 눈의 가면 머리 셋이 한 몸에 붉은 끈으로 꿰인 마른 사람)를 보고, 몸을 스크립트로 지어 `r96/runtime-text/assets/r1810/stitched-herald.glb` 를 만든다. 외부 모델 생성기와 투명 조각은 쓰지 않는다. 조각·물감·그늘 굽기·미리 보기 도구는 `../r1806` 것을 같이 쓴다.

```bash
cd <작업 폴더>
python3 <저장소>/r96/tools/r1810/herald.py       # 약 12초(CPU), 결과 herald.glb
npx gltf-transform resample herald.glb a.glb && npx gltf-transform prune a.glb b.glb
npx gltf-transform webp b.glb c.glb --quality 90 && npx gltf-transform meshopt c.glb out.glb --level medium
```

| 파일 | 하는 일 |
|---|---|
| `sw.py` | 원화에서 천·두건·손의 결 뜨기 |
| `herald.py` | 뼈대와 몸 짓기: 머리 셋(가면과 머리를 덮은 천), 어깨 숄, 비스듬히 감긴 바지, 종 모양 소맷부리, 앞뒤로 엇갈린 붉은 끈, 덩굴무늬 구두 |
| `motion.py` | 동작 다섯(Idle, Walk, Attack_Claw, Hit, Death). 치마·소맷부리·곁머리 둘은 몸보다 늦게 따라오고, 곁머리는 몸을 숙여도 얼굴이 보이게 고개를 든다 |

앞은 +Z, 발바닥은 y=0, 키 1.7m 다. 공격은 1.1초이고 할퀴는 순간은 0.55초다. GLB 를 바꾸면 `scripts/sync-r99.py` 를 돌리고 `r96/qa/r1810/r1810-cpu-check.cjs` 의 해시를 새로 적는다.

2D 그림과 옛 3D(`assets/r1317/mob-twinned-messenger-3d.glb`)는 지우지 않았다.
