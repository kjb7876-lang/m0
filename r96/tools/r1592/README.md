# R1592 루시퍼(가면 벗은 초천사) 3D 만들기 — 카드 인형

2D 원화 여러 장(비스듬한 앞, 앞, 뒤, 공격 자세 그림)에서 몸 조각을 저절로 떠 한 뼈대에 달고, 동작을 구워 `r96/runtime-text/assets/r1590/ep1a11-boss-lucifer.glb` 를 만든다. 외부 모델 생성기는 쓰지 않는다. 천과 날개로 둘러싸인 몸에 맞는 방식이고, 갑옷·짐승 몸은 `../r1591/`(조각 인형) 쪽이 맞다.

## 다시 만들기

```bash
export R1592_ART=<원화 폴더>     # SW-2D-R1395_003_* 그림 7장(콘셉트 1024, 걷기·공격 512 칸 시트)
export R1592_OUT=<결과 폴더>
python3 parts.py && python3 refine.py                          # 원화를 몸 조각 번호 그림으로 나누기(약 2분, CPU)
python3 lucifer.py                                             # 조각 다듬기 약 2분 반(처음 한 번) + 모델 12초, 결과 $R1592_OUT/out/lucifer.glb
npx gltf-transform webp    $R1592_OUT/out/lucifer.glb $R1592_OUT/k1.glb --quality 92
npx gltf-transform meshopt $R1592_OUT/k1.glb          $R1592_OUT/ep1a11-boss-lucifer.glb
python3 ../r1590/clean.py $R1592_OUT/mesh.npz $R1592_OUT/tags.json   # 깔끔함 검사(넓이 없는 면, 겹친 면)
```

뼈대·그림판·GLB 쓰기(`kit.py`)와 자세 열쇠(`mo.py`)는 `../r1590/` 것을 함께 쓴다.
만든 뒤에는 `python3 scripts/sync-r99.py assets/r1590/ep1a11-boss-lucifer.glb` 를 돌리고 `r96/qa/r1591/r1591-cpu-check.cjs` 표의 모델 해시를 새 값으로 바꾼다.

## 파일

| 파일 | 하는 일 | 다른 보스에도 그대로 씀 |
|---|---|---|
| `gcut.py` | 굵은 선(씨앗)만 그어 주면 색과 먹선을 따라 원화를 몸 조각으로 나누기 | 예 |
| `piece.py` | 조각마다 가려졌던 자리를 원화 결로 메우고 볼록함 재기 | 예 |
| `card.py` | 한 평면 뼈대에 조각 달기, 원화마다 다른 자세를 쉬는 자세로 되돌리기 | 예 |
| `cmo.py` | 카드 인형 동작 짜기(조종값, 천 사슬) | 예 |
| `parts.py` · `refine.py` · `pcs.py` | 루시퍼 원화의 씨앗, 손과 신발 바로잡기, 조각 목록 | 아니요 |
| `lucifer.py` · `lucifer_mo.py` | 루시퍼 뼈대와 층, 동작(서기·걷기·돌기·내지르기·날개 내려치기·빛 부르기·피격·쓰러짐) | 아니요 |

## 짜는 규칙

- 모든 것은 오른쪽을 보는 한 평면에서 짜고, 왼쪽을 볼 때는 게임이 통째로 뒤집는다. 몸과 카메라의 각도 차이로 비스듬한 앞·앞·뒤 그림 묶음을 고른다.
- 카메라가 18도 위에서 보므로 깊이 z 인 조각은 y 에 `z × tan 18°` 를 더해 둔다. 안 하면 목과 허리에 틈이 보인다.
- 긴 소매처럼 넓은 천은 소매 끝부터 앞자락, 안감, 금테까지 한 조각으로 뜬다. 나누면 팔을 들 때 가는 대롱처럼 남는다.
- 모든 동작이 모든 뼈의 값을 가져야 한다. 없으면 동작이 끊길 때 날개와 천이 어긋난다.

게임 쪽 코드(보기 고르기, 천 물리, 빛 고리, 켜고 끄는 규칙)는 `r96/client-source/boss3d-atelier-r1590.js` 에 있다.
