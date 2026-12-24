# R1597 핏빛 수호로 추격자 3D 만들기

2D 원화 열한 장(비스듬한 앞, 앞, 뒤와 저마다의 공격 자세, 무릎 꿇은 자세, 맞는 자세)에서 몸 조각을 떠 한 뼈대에 달고, 동작을 구워 `r96/runtime-text/assets/r1590/dist03-boss-bloodhunter.glb` 를 만든다. 외부 모델 생성기는 쓰지 않는다. 길은 `../r1593/`(뿌리의 문지기)·`../r1596/`(보라검천사)과 같고, 표만 이 보스 것으로 적었다.

## 다시 만들기

```bash
export R1597_ART=<배경을 지운 원화 폴더>   # S SP SA F FR FA B BR BA K H .png
export R1597_OUT=<결과 폴더>
python3 seg.py S SP SA F FR FA B BR BA K H
python3 root.py                            # 처음 한 번은 조각 다듬기로 1~2분, 다음부터는 바뀐 조각만(약 17초)
npx gltf-transform webp    $R1597_OUT/out/root.glb $R1597_OUT/k1.glb --quality 88
npx gltf-transform meshopt $R1597_OUT/k1.glb       $R1597_OUT/dist03-boss-bloodhunter.glb
```

만든 뒤에는 `python3 scripts/sync-r99.py assets/r1590/dist03-boss-bloodhunter.glb` 를 돌리고 `r96/qa/r1591/r1591-cpu-check.cjs` 표의 모델 해시를 새 값으로 바꾼다. 처음부터 다시 만들면 꼭짓점 몇 개가 달라 해시는 같지 않을 수 있다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `seg.py` · `joints.py` | 원화마다 부위 씨앗과 관절 자리 |
| `edit.py` | 어긋난 조각 고치기(그늘진 팔의 빛깔 맞추기, 덮개 폭) |
| `pcs.py` | 관절 뒤 메움, 칼이 지나간 자리 메우기, 바닥 붓줄 지우기 |
| `root.py` · `hunter_mo.py` | 뼈대와 층, 원화끼리 조각 빌리기, 동작(서기·걷기·찌르기·두 손 내려베기·칼 치켜들기·맞기·쓰러지기) |

`hum`·`gcut`·`piece`·`card`·`cmo`·`kit` 은 `../r1593/`·`../r1592/`·`../r1590/` 것을 함께 쓴다.

## 이 보스에서 새로 안 것

- 칼이 몸 앞을 지나가는 원화가 많다. 칼은 가장 또렷한 원화(FR) 한 장만 쓰고, 다른 원화에서는 칼 둘레까지 넓게 도려낸 다음 옆 결로 메운다.
- 칼에 가려 상한 정강이·골반 갑옷은 같은 쪽을 본 이웃 원화에서 빌린다. 빌린 조각은 `P()` 가 카메라 높이 차이(들림)를 다시 셈해야 손에서 떨어지지 않는다.
- 두 손으로 쥐는 자세는 `grip()` 이 왼손을 자루에 맞추어 팔 두 마디 각도를 푼다.
- 뒷모습은 앞모습보다 발 사이가 좁다. 같은 동작이라도 뒤에서는 벌리는 값을 따로 둔다.
- 떨어지는 갑옷 조각은 무릎 꿇은 원화(K)에 그려진 조각을 그대로 쓴다. 새로 그리지 않는다.
