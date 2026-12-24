# R1941~R1944 사몽 전반 보스 새 3D (코어 아래의 검은 뿌리·봉합부인·순찰자·검은 고리)

네 보스 모두 뒤까지 막힌 진짜 입체다. 원화에서 뜬 결을 그림판에 모아 두고, numpy 로 몸을 지어 뼈대에 달고, 동작 여덟을 구워 GLB 로 쓴다. 외부 모델 생성기는 쓰지 않았다. 작은 원화는 우리 그림만 로컬 확대 필터로 키워 썼다.

## 다시 만들기

```bash
bash setup.sh            # 스크립트를 /tmp/h3 /tmp/kn4 /tmp/s84… 에 펼친다
# 원화를 /tmp/s8N/art 에 둔 뒤
(cd /tmp/s84 && python3 root84.py)
(cd /tmp/s85 && python3 seg85.py && python3 cut85.py && python3 tex85.py && python3 lady85.py)   # tex85 가 먼저
(cd /tmp/s86 && python3 model86.py)
(cd /tmp/s87 && python3 ring87.py)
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
| `film/` | 촬영 줄, 번쩍인 칸 지우기, 모아 보기, 순간 비교판, 검수 시트 칸, 세모 줄이기 |

## 새로 안 것

- 깊이가 큰 몸(`deep`)은 영웅을 가린다. 카메라 쪽 조각만 영웅 둘레에서 옅게 하면 몸 모양은 남고 영웅은 늘 보인다.
- 피격에서 몸이 솟으면 공격 준비로 읽힌다. 낮추고 뒤로 물린다.
- 게임의 닿는 순간은 예고 0.6초 뒤다. 비교 자료의 장면 번호를 화면에서 다시 확인한다.
- 사몽 방은 다른 지역 방을 빌려 쓰므로 표의 `room` 은 `r=>!!r.samongR103` 이다.
