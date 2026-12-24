# R1591 발록(지옥의 문지기) 3D 만들기

2D 원화 시트에서 몸 조각을 통째로 떠 뼈대에 입히고, 동작을 구워 `r96/runtime-text/assets/r1590/dist06-boss-balrog.glb` 를 만든다. 외부 모델 생성기는 쓰지 않는다. 추락(dist06)과 결전의 날(ep1a09b) 두 곳이 같은 모델을 쓴다.

## 다시 만들기

```bash
export R1591_ART=<원화 폴더>     # sheet/ 칸 시트 9장(idle_side4, walk_side6, atk_down6 …), cut/ 배경을 뗀 1024 그림 10장(S, F, B, AS …)
export R1591_OUT=<결과 폴더>
python3 balrog.py                                              # 약 30초(CPU), 결과 $R1591_OUT/out/balrog.glb
npx gltf-transform webp    $R1591_OUT/out/balrog.glb $R1591_OUT/k1.glb --quality 90
npx gltf-transform meshopt $R1591_OUT/k1.glb         $R1591_OUT/dist06-boss-balrog.glb
python3 ../r1590/clean.py $R1591_OUT/mesh.npz $R1591_OUT/tags.json   # 깔끔함 검사(떠 있는 조각, 겹친 면, 넓이 없는 면)
```

뼈대·그림판·GLB 쓰기(`kit.py`)와 자세 열쇠(`mo.py`)는 `../r1590/` 것을 함께 쓴다.
만든 뒤에는 `python3 scripts/sync-r99.py assets/r1590/dist06-boss-balrog.glb` 를 돌리고 `r96/qa/r1591/r1591-cpu-check.cjs` 표의 모델 해시를 새 값으로 바꾼다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `cut.py` · `pieces.py` | 손으로 딴 다각형을 먹선 한가운데로 끌어당겨 몸 조각을 통째로 뜨기 |
| `bart.py` · `bparts.py` | 원화 칸 읽기, 칼·꼬리·날개 막 그림 |
| `fire_art.py` | 갈기와 칼의 불길 그림 |
| `balrog.py` | 뼈대에 조각 달기, 그림판과 GLB 내보내기 |
| `balrog_mo.py` | 동작(서기·걷기·돌기·내려찍기·휩쓸기·불길 부르기·피격·쓰러짐)과 왼쪽 볼 때의 짝 |
| `relaxw.py` | 살가죽 무게 고르기 |

게임 쪽 코드(불길, 칼 자취, 게임 상태 연결, 켜고 끄는 규칙)는 `r96/client-source/boss3d-atelier-r1590.js` 에 있다.
