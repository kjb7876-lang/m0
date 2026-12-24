# R1806 뿌리에 묶인 근위의 기억 3D 만들기

2D 원화(R1452 01)에서 재질을 뜨고, 스크립트로 지은 몸에 구워 `r96/runtime-text/assets/r1806/dist00-root-retainer.glb` 를 만든다. 외부 모델 생성기와 투명 조각은 쓰지 않는다.

```bash
cd <작업 폴더>
python3 <저장소>/r96/tools/r1806/retainer.py          # 약 10초(CPU), 결과 retainer.glb
npx gltf-transform resample retainer.glb a.glb && npx gltf-transform prune a.glb b.glb
npx gltf-transform webp b.glb c.glb --quality 90 && npx gltf-transform meshopt c.glb out.glb --level medium
python3 <저장소>/r96/tools/r1806/clean.py             # 뜬 조각·겹친 면 검사
python3 <저장소>/r96/tools/r1806/render.py retainer.glb a.png --yaws=0,-90,180 --clip Walk --times 0   # 게임 조명·색조 흉내
```

필요한 것: python3 의 numpy·scipy·opencv·Pillow·bpy(그늘 굽기와 미리 보기), `@gltf-transform/cli`.

| 파일 | 하는 일 |
|---|---|
| `sw.py` | 원화에서 나무껍질·천·쇠·투구·꽃 재질 뜨기 |
| `lib.py` | 격자 조각, 물감, 그늘 굽기, 그림판, GLB 쓰기 |
| `retainer.py` | 뼈대와 몸 짓기 |
| `motion.py` | 동작 다섯(Idle, Walk, Attack_Claw, Hit, Death) |
| `render.py` · `clean.py` | 미리 보기, 만듦새 검사 |

앞은 +Z, 발바닥은 y=0, 뿌리 팔은 왼쪽(+X). GLB 를 바꾸면 `scripts/sync-r99.py` 를 돌리고 `r96/qa/r1806/r1806-cpu-check.cjs` 의 해시를 새로 적는다.
