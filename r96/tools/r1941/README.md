# R1941~R1944·R1956·R1957 사몽·엔딩 보스 새 3D (검은 뿌리·봉합부인·순찰자·검은 고리·페르소나·미카엘라)

앞의 네 보스는 뒤까지 막힌 진짜 입체를 새로 지었고, 페르소나(환도의 몸)와 미카엘라는 게임에 이미 있는 우리 영웅 모델의 몸을 바탕으로 옷과 물건을 새로 짓고 칠했다(영웅 파일은 그대로 둔다). 원화에서 뜬 결을 그림판에 모아 두고, numpy 로 몸을 지어 뼈대에 달고, 동작 여덟을 구워 GLB 로 쓴다. 외부 모델 생성기는 쓰지 않았다. 작은 원화는 우리 그림만 로컬 확대 필터로 키워 썼다.

## 다시 만들기

```bash
bash setup.sh            # 스크립트를 /tmp/h3 /tmp/kn4 /tmp/s84… 에 펼친다
# 원화를 /tmp/s8N/art 에 둔 뒤
(cd /tmp/s84 && python3 root84.py)
(cd /tmp/s85 && python3 seg85.py && python3 cut85.py && python3 tex85.py && python3 lady85.py)   # tex85 가 먼저
(cd /tmp/s86 && python3 model86.py)
(cd /tmp/s87 && python3 ring87.py)
(cd /tmp/s91 && TRIS=30000 python3 pack91.py)   # 환도 몸의 자리·그림을 /tmp/s91/raw 에 푼 뒤
(cd /tmp/s98 && NEWUV=1 python3 body98.py && python3 pack98.py)   # 미카엘라 원본 /tmp/mk9 는 r1600/wip/michaela-2.tgz
npx gltf-transform webp out/root.glb k1.glb --quality 92 && npx gltf-transform meshopt k1.glb <이름>.glb
```

만든 뒤에는 `scripts/sync-r99.py` 에 GLB 경로를 넘기고 `r96/qa/r1591/kinds/e.cjs` 의 해시를 새 값으로 바꾼다.

## 파일

| 폴더 | 하는 일 |
|---|---|
| `kit/` | `hb·lib·art` 사람 몸 짓기(원화 띠를 감아 붙임), `hum` 조종값 → 뼈 돌기, `humf` 쇄골·손가락 있는 몸, `cloth` 자락·끈 풀이, `voxao` 그늘 굽기(블렌더 없이), `kit·mo` 뼈대·GLB·동작 기본 |
| `b84/` | 껍질 마디 그림(`bark3`), 뿌리 몸(`root84`), 동작(`root_mo`) |
| `b85/` | 원화 자르기, 그림판, 몸과 앞치마(`lady85`), 동작(`lady_mo`) |
| `b86/` | 몸(`model86`), 동작과 열쇠 꾸러미 추 풀이(`motion86`) |
| `b87/` | 톱니·사슬 그림판(`atl87`), 고리 몸(`ring87`), 동작(`motion87`) |
| `b91/` | 환도 몸 읽기(`load91`), 옷 칠(`paint91`), 가면·끈·칼(`parts91`), 동작(`motion91`) |
| `b98/` | 미카엘라 몸(`body98`), 그림을 3D 자리로 되짚어 칠하기(`uvmap·paint98`), 매듭·끈·바늘(`parts98`), 동작(`motion98`) |
| `film/` | 촬영 줄, 번쩍인 칸 지우기, 모아 보기, 순간 비교판, 검수 시트 칸, 세모 줄이기 |

## 새로 안 것

- 깊이가 큰 몸(`deep`)은 영웅을 가린다. 카메라 쪽 조각만 영웅 둘레에서 옅게 하면 몸 모양은 남고 영웅은 늘 보인다.
- 피격에서 몸이 솟으면 공격 준비로 읽힌다. 낮추고 뒤로 물린다.
- 게임의 닿는 순간은 예고 0.6초 뒤다. 비교 자료의 장면 번호를 화면에서 다시 확인한다.
- 사몽 방은 다른 지역 방을 빌려 쓰므로 표의 `room` 은 `r=>!!r.samongR103` 이다.
- 손을 떠나는 물건(떨어뜨린 칼, 벗겨진 가면)은 모든 동작에 자리와 돌기를 적는다. 빠진 동작에서는 앞 동작의 자리에 떠 있다.
- 걷기: 엉덩이는 두 발이 벌어질 때 낮고 한 발로 설 때 높다. 닿는 다리 무릎은 25도 아래(`film/knee.py`).
- 옷 주름은 모양만으로는 게임 크기에서 안 읽힌다. 골을 그림에도 어둡게 긋는다(`b86/model86.py` 의 crease).
