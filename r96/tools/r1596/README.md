# R1596 보라검천사 3D 만들기

2D 원화 아홉 장(비스듬한 앞, 앞, 뒤와 저마다의 공격 자세 두 장)에서 몸 조각을 떠 한 뼈대에 달고, 동작을 구워 `r96/runtime-text/assets/r1590/dist01-boss-violet-angel.glb` 를 만든다. 외부 모델 생성기는 쓰지 않는다. 길은 `../r1593/`(뿌리의 문지기)·`../r1595/`(늪의 뿔악마 군주)와 같고, 표만 이 보스 것으로 적었다.

## 다시 만들기

```bash
export R1596_ART=<배경을 지운 원화 폴더>   # S SR SA F FR FA B BR BA .png
export R1596_OUT=<결과 폴더>
python3 seg.py S SR SA F FR FA B BR BA
python3 root.py                            # 처음 한 번은 조각 다듬기로 1~2분, 다음부터는 바뀐 조각만(약 15초)
npx gltf-transform webp    $R1596_OUT/out/root.glb $R1596_OUT/k1.glb --quality 88
npx gltf-transform meshopt $R1596_OUT/k1.glb       $R1596_OUT/dist01-boss-violet-angel.glb
```

만든 뒤에는 `python3 scripts/sync-r99.py assets/r1590/dist01-boss-violet-angel.glb` 를 돌리고 `r96/qa/r1591/r1591-cpu-check.cjs` 표의 모델 해시를 새 값으로 바꾼다. 처음부터 다시 만들면 꼭짓점 몇 개가 달라 해시는 같지 않을 수 있다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `seg.py` · `joints.py` | 원화마다 부위 씨앗과 관절 자리, 날개(`WING`)와 거미 다리(`LEGS`)의 마디 |
| `edit.py` | 어긋난 조각 고치기(칼자루의 천 조각, 공처럼 보이던 팔꿈치 덮개, 날개의 바늘구멍) |
| `pcs.py` | 관절 뒤 메움, 손목 이음, 색 맞추기 |
| `root.py` · `angel_mo.py` | 뼈대와 층, 동작(서기·걷기·찌르기·거미 다리 내려찍기·다리 펼치기·맞기·쓰러지기) |

`hum`·`gcut`·`piece`·`card`·`cmo`·`kit` 은 `../r1593/`·`../r1592/`·`../r1590/` 것을 함께 쓴다.

## 이 보스에서 새로 안 것

- 날개와 거미 다리는 원화마다 그려진 자세가 다르다. `cmo.Kin(..., painted=True)` 는 그 자세를 바탕으로 삼고, 몸 바깥으로 뻗은 쪽을 보고 '들기'의 방향을 정한다.
- 거미 다리 끝을 정한 자리에 놓으려면 `angel_mo.aim()` 으로 두 마디 각도를 푼다. 늦게 따라오는 흔들림은 `lag` 에 날개만 적어, 찍는 다리가 늦지 않게 한다.
- 원화의 앞모습은 날개가 옆모습과 반대쪽에 그려져 있다. 3D 는 늘 왼쪽 등에 둔다.
- 메워 그린 허벅지는 `soft` 로 결을 눌러야 치마 틈에서 조각처럼 보이지 않는다.
- 관절 덮개는 뒤에 깔린 쪽에만 둔다. 앞쪽 조각에 두면 공 관절처럼 보인다. 무릎과 손목은 이웃 그림의 끝자락을 함께 가져(`get`) 굽어도 이음선이 없다.
- 허리띠 속을 메우면 모서리 둥근 상자가 된다. 원화에 그려진 만큼만 쓴다.
- 무릎 꿇는 뒷다리는 `flipR` 로 원화와 반대쪽(땅 쪽)으로 굽힌다.
