# R1593 뿌리의 문지기 3D 만들기 — 두 발로 걷는 갑옷 보스의 자동 길

2D 원화 아홉 장(비스듬한 앞, 앞, 뒤, 공격 자세 여섯 장)에서 몸 조각을 떠 한 뼈대에 달고, 동작을 구워 `r96/runtime-text/assets/r1590/dist00-boss-rootkeeper.glb` 를 만든다. 외부 모델 생성기는 쓰지 않는다. 카드 인형 방식(`../r1592/`)을 갑옷 입은 두 발 보스에 맞게 표만 적으면 되게 넓힌 것이다.

## 다시 만들기

```bash
export R1593_ART=<배경을 지운 원화 폴더>   # S F B SA SG FA FR BA BR .png
export R1593_OUT=<결과 폴더>
python3 seg.py S F B SA SG FA FR BA BR     # 원화를 부위 번호 그림으로 나누기
python3 root.py                            # 조각 다듬기(처음 한 번 1~2분, 다음부터는 바뀐 조각만) + 모델 10초, 결과 $R1593_OUT/out/root.glb
npx gltf-transform webp    $R1593_OUT/out/root.glb $R1593_OUT/k1.glb --quality 88
npx gltf-transform meshopt $R1593_OUT/k1.glb       $R1593_OUT/dist00-boss-rootkeeper.glb
```

만든 뒤에는 `python3 scripts/sync-r99.py assets/r1590/dist00-boss-rootkeeper.glb` 를 돌리고 `r96/qa/r1591/r1591-cpu-check.cjs` 표의 모델 해시를 새 값으로 바꾼다.

## 파일

| 파일 | 하는 일 | 다른 보스에 쓸 때 |
|---|---|---|
| `seg.py` | 원화마다 부위의 굵은 선(씨앗) | 새로 적는다 |
| `joints.py` | 원화마다 관절 자리 표 | 새로 적는다 |
| `edit.py` | 저절로 만든 조각 가운데 어긋난 것만 고치기 | 새로 적는다(비워 두고 시작) |
| `pcs.py` | 관절 뒤 메움·덮개, 이웃 색 찌꺼기 지우기, 그늘진 조각 색 맞추기 | 색 거르개(`wood`·`helm`·`feather`·`cloth`)만 바꾼다 |
| `hum.py` | 사람꼴 동작 도구: 발 디딤, 손 박기, 걷기, 무게 이동 | 그대로 |
| `root.py` · `root_mo.py` | 뼈대와 층, 동작(서기·걷기·뻗기·내려치기·뿌리 부르기·맞기·쓰러지기) | 본떠서 고친다 |

조각 나누기·다듬기·뼈대·동작 굽기(`gcut`·`piece`·`card`·`cmo`)는 `../r1592/`, GLB 쓰기(`kit`)는 `../r1590/` 것을 함께 쓴다.

## 짜는 규칙

- 공격 원화는 온몸을 한 벌로 달고(묶음 2·3·5·6·8·9), 바뀌는 순간의 자세를 앞 그림과 맞춘다.
- 땅에 박은 손(`pinR`·`pinL`)은 박기 전 열쇠에 0 을 넣는다. 안 넣으면 처음부터 팔이 끌려간다.
- 땅의 뿌리는 72도 눕히면 옆면만 보여 숨는다(두께를 거의 0 으로). 때리는 순간에만 세운다.
- 원화 조각의 `dark` 는 곱하는 값이라 작을수록 어둡다. `like=(원화, 조각)` 은 그늘진 조각의 빛깔을 또렷한 조각에 맞춘다.
- 날개는 원화마다 그리지 않고 앞·뒤 한 장씩을 모든 자세가 함께 쓴다. 원화 몇 장에 있던 옅은 두 번째 날개는 선 자세와 맞지 않아 뺐다(이 보스는 한쪽 날개).
