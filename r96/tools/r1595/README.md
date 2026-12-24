# R1595 늪의 뿔악마 군주 3D 만들기

2D 원화 열두 장(비스듬한 앞, 앞, 뒤, 공격 자세 일곱 장, 무릎 꿇은 자세, 포효)에서 몸 조각을 떠 한 뼈대에 달고, 동작을 구워 `r96/runtime-text/assets/r1590/dist02-boss-swamplord.glb` 를 만든다. 외부 모델 생성기는 쓰지 않는다. 길은 `../r1593/`(뿌리의 문지기)과 같고, 표만 이 보스 것으로 적었다.

## 다시 만들기

```bash
export R1595_ART=<배경을 지운 원화 폴더>   # S SR SA SG F FR FA B BR BA K H .png
export R1595_OUT=<결과 폴더>
python3 seg.py S SR SA SG F FR FA B BR BA K H
python3 root.py                            # 처음 한 번은 조각 다듬기로 몇 분, 다음부터는 바뀐 조각만(약 50초)
npx gltf-transform webp    $R1595_OUT/out/root.glb $R1595_OUT/k1.glb --quality 88
npx gltf-transform meshopt $R1595_OUT/k1.glb       $R1595_OUT/dist02-boss-swamplord.glb
```

만든 뒤에는 `python3 scripts/sync-r99.py assets/r1590/dist02-boss-swamplord.glb` 를 돌리고 `r96/qa/r1591/r1591-cpu-check.cjs` 표의 모델 해시를 새 값으로 바꾼다. 처음부터 다시 만들면 꼭짓점 몇 개가 달라 해시는 같지 않다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `seg.py` · `joints.py` | 원화마다 부위 씨앗과 관절 자리 |
| `edit.py` | 어긋난 조각 고치기(칼에 가린 종아리, 공처럼 튀어나온 무릎과 팔꿈치, 등에 남은 갑옷 조각) |
| `pcs.py` | 관절 뒤 메움, 손목 이음, 색 맞추기 |
| `root.py` · `lord_mo.py` | 뼈대와 층, 동작(서기·걷기·후려 베기·땅 찍기·포효·맞기·쓰러지기) |

`hum`·`gcut`·`piece`·`card`·`cmo`·`kit` 은 `../r1593/`·`../r1592/`·`../r1590/` 것을 함께 쓴다.

## 이 보스에서 새로 안 것

- 손목은 손 그림의 앞머리(약 22칸)를 아래팔도 함께 가져야 손이 돌아도 이음선이 보이지 않는다. 메워 그린 띠는 밝기가 달라 팔찌처럼 보인다. 두 손으로 쥔 자세처럼 손이 크게 돌면 그 길이를 줄인다(`ext`).
- 관절 덮개(`caps`)가 살 밖으로 나오면 공 관절처럼 보인다. 무릎은 안쪽으로 밀고 작게 한다.
- 원화에서 칼이 가린 종아리는 `under` 로 다시 그리고, 결을 옮기다 따라온 흰 손가락은 `heal` 로 지운다.
- 게임의 어두운 숲 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(`lift`).
- 뿔에 매달린 가면은 선 원화의 것을 모든 자세가 함께 써서 개수와 얼굴이 바뀌지 않는다.
