# R1809 수렁 주문사 3D 만들기

2D 원화(R1395 051, 발 없이 떠다니는 이끼 두건 망토)에서 재질을 뜨고, 몸을 스크립트로 지어 `r96/runtime-text/assets/r1809/bog-spellbinder.glb` 를 만든다. 외부 모델 생성기와 투명 조각은 쓰지 않는다. 조각·물감·그늘 굽기·미리 보기 도구는 `../r1806` 것을 같이 쓴다.

```bash
cd <작업 폴더>
python3 <저장소>/r96/tools/r1809/mage.py         # 약 6초(CPU), 결과 mage.glb
npx gltf-transform resample mage.glb a.glb && npx gltf-transform prune a.glb b.glb
npx gltf-transform webp b.glb c.glb --quality 90 && npx gltf-transform meshopt c.glb out.glb --level medium
```

| 파일 | 하는 일 |
|---|---|
| `sw.py` | 원화에서 두건·천·이끼·나무·황동·손 재질 뜨기 |
| `mage.py` | 뼈대와 몸 짓기: 네 겹으로 겹친 해진 옷자락, 두건과 깜깜한 속, 세 갈래 뿌리 지팡이, 박, 밧줄과 메달 |
| `motion.py` | 동작 다섯(Idle, Walk, Attack, Hit, Death). 옷자락 여덟 줄은 몸보다 늦게 끌려오고, 쓰러지면 남은 높이만큼만 내려가 바닥을 따라 눕는다 |

앞은 +Z, 바닥은 y=0 이고 몸은 떠 있다(옷자락 끝 약 0.17m). 공격은 1.1초이고 박을 내미는 순간은 0.55초다. GLB 를 바꾸면 `scripts/sync-r99.py` 를 돌리고 `r96/qa/r1809/r1809-cpu-check.cjs` 의 해시를 새로 적는다.

2D 그림과 옛 3D(`assets/r1329/SW-R1329-03_swamp_mage.glb`)는 지우지 않았다.
