# R1808 진흙등 거미 3D 만들기

2D 원화(R1452 02, 등에 흙 언덕과 작은 석등을 진 거미)에서 재질을 뜨고, 몸을 스크립트로 지어 `r96/runtime-text/assets/r1808/mudback-spider.glb` 를 만든다. 외부 모델 생성기와 투명 조각은 쓰지 않는다. 조각·물감·그늘 굽기·미리 보기 도구는 `../r1806` 것을 같이 쓴다.

```bash
cd <작업 폴더>
python3 <저장소>/r96/tools/r1808/spider.py         # 약 6초(CPU), 결과 spider.glb
npx gltf-transform resample spider.glb a.glb && npx gltf-transform prune a.glb b.glb
npx gltf-transform webp b.glb c.glb --quality 90 && npx gltf-transform meshopt c.glb out.glb --level medium
```

| 파일 | 하는 일 |
|---|---|
| `sw.py` | 원화에서 갈라진 흙·절벽·지층·다리·집게 재질 뜨기 |
| `spider.py` | 뼈대와 몸 짓기: 지층 여섯 겹, 흙 언덕과 작은 봉우리, 석등, 세 마디 다리 여덟, 얼굴 |
| `motion.py` | 동작 다섯(Idle, Walk, Attack, Hit, Death). 발은 땅 자리로 정해 미끄러지지 않고, 언덕과 석등은 몸보다 늦게 기운다 |

앞은 +Z, 가장 낮은 발끝은 y=0. 공격은 1.1초이고 무는 순간은 0.55초다. GLB 를 바꾸면 `scripts/sync-r99.py` 를 돌리고 `r96/qa/r1808/r1808-cpu-check.cjs` 의 해시를 새로 적는다.

2D 그림과 옛 3D(`assets/r1316/md73-lantern-spider.glb`)는 지우지 않았다.
