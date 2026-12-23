# R1590 타락천사 기사 3D 만들기

2D 원화(SW-2D-R1395 029)에서 조각을 통째로 떠 뼈대에 입히고, 동작 9가지를 구워 `r96/runtime-text/assets/r1590/l301-boss-fallen-knight.glb` 를 만든다. 외부 모델 생성기는 쓰지 않는다.

## 다시 만들기

```bash
export R1590_ART=<1024 원화와 512 칸 시트 PNG 가 있는 폴더>   # SW-2D-R1395_029_*.png
export R1590_OUT=<결과 폴더>
python3 knight.py                                              # 약 25초(CPU), 결과 knight.glb
npx gltf-transform webp    $R1590_OUT/knight.glb $R1590_OUT/k1.glb --quality 90
npx gltf-transform meshopt $R1590_OUT/k1.glb     $R1590_OUT/l301-boss-fallen-knight.glb
python3 clean.py $R1590_OUT/mesh.npz $R1590_OUT/tags.json      # 깔끔함 검사(떠 있는 조각, 겹친 면, 넓이 없는 면)
```

필요한 것: python3 의 numpy·scipy·opencv·Pillow, `@gltf-transform/cli` 4.5.1.
만든 뒤에는 `python3 scripts/sync-r99.py assets/r1590/l301-boss-fallen-knight.glb` 를 돌리고 `r96/qa/r1590/r1590-cpu-check.cjs` 의 모델 해시를 새 값으로 바꾼다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `swatch.py` | 원화 위 띠를 곧게 펴 조각 그림으로 뜨기 |
| `knight_art.py` · `art4.py` · `art5.py` · `art6.py` | 깃·비늘·천·팔다리 조각의 자리와 밝기 표 |
| `kit.py` | 뼈대·그림판·굽은 판·GLB 쓰기 도구 |
| `knight.py` | 몸 짓기, 그늘 굽기, 그림판과 GLB 내보내기 |
| `mo.py` · `knight_mo.py` | 자세 열쇠와 손발 IK, 동작 9가지(서기·걷기·돌기·베기 셋·시전·피격·쓰러짐) |
| `clean.py` | 만듦새 검사 |

게임 쪽 코드(천과 깃의 흔들림, 칼 자취, 게임 상태 연결)는 `r96/client-source/boss3d-atelier-r1590.js` 에 있다.
