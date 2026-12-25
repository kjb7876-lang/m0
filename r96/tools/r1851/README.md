# R1851~ 2부 보스 새 3D 만들기 — 카드 인형 묶음 제작

2부(ep1b) 보스를 여럿이 나란히 만들 때 쓴 공용 틀이다. 보스마다 다른 것은 **조각 목록(`conf.py`)·동작(`mo.py`)·표 한 줄(`row.js`)·가까이 볼 곳(`show.json`)** 네 가지뿐이고, 나머지는 모두 `lib/` 이 한다. 원화에서 몸 조각을 떠 한 뼈대에 달고 동작 21개(서기·걷기·공격 둘·기술·맞음·쓰러짐 × 옆·앞·뒤)를 구워 `r96/runtime-text/assets/r1590/ep1b*-boss-*.glb` 를 만든다. 외부 모델 생성기는 쓰지 않는다.

| 번호 | 보스 | 표 이름 | 폴더 |
|---|---|---|---|
| R1851 | 교만의 잔향 · 제72문 | `gate72` | `ep1b01-gate72/` |
| R1852 | 나태의 껍데기 파수 | `slothShell` | `ep1b02-sloth-shell/` |
| R1853 | 나태에 잠식된 남자 | `slothMan` | `ep1b02-sloth-man/` |
| R1854 | 금이 간 비교잔영 | `crackedEcho` | `ep1b03-cracked-echo/` |
| R1855 | 호텔 부매니저 · 레비아탄 | `leviathan` | `ep1b03-leviathan/` |
| R1856 | 폐기주방 감독 | `kitchenOverseer` | `ep1b04-kitchen-overseer/` |
| R1857 | 탐식의 귀 베엘제붑 | `beelzebub` | `ep1b04-beelzebub/` |
| R1858 | 심장빛 무대감독 | `stageDirector` | `ep1b05-stage-director/` |
| R1859 | 붉은 하이힐의 서윤 | `seoyun` | `ep1b05-seoyun/` |
| R1860 | 금고 장부감시자 | `ledgerWatcher` | `ep1b06-ledger-watcher/` |

## 쓰는 법

도구는 정해진 작업 자리(`/tmp/b2`, `/tmp/pup`, `/tmp/gt`, `/tmp/w`)에서 돈다. 다른 자리에 풀면 경로를 바꿔야 한다.

```bash
mkdir -p /tmp/b2 /tmp/pup /tmp/kn4 && cp -r lib film pack GUIDE.md /tmp/b2/ && cp kit/* ../r1592/{gcut,piece}.py ../r1593/hum.py /tmp/pup/ && cp ../r1590/{kit,mo}.py /tmp/kn4/
cp -r ep1b02-sloth-man /tmp/b2/18 && cp -r ep1b03-cracked-echo /tmp/b2/19
python3 /tmp/b2/18/prep_run.py                 # 원화 시트에서 쓸 칸을 잘라 1024 칸으로 키우고 색을 게임 2D 에 맞춘다
python3 /tmp/b2/lib/build.py 18                # 조각 → 뼈대 → 동작 → out/root.glb (구울 때마다 떠 있는 조각 검사)
bash /tmp/b2/lib/game.sh 18                    # 모델을 줄여 이 보스만의 시험 게임 자리(4500+번호)에 넣는다
bash /tmp/b2/film/shoot.sh 18 full both        # 같은 장소·같은 시각으로 지금 2D 와 새 3D 를 찍는다
python3 /tmp/b2/pack/pack.py 18 all            # 순간비교.jpg · 검수시트.jpg · 비교영상.mp4
```

자세한 순서, 짜는 규칙, 겪은 함정은 [`GUIDE.md`](GUIDE.md) 에 있다.

## 폴더

| 폴더 | 하는 일 |
|---|---|
| `kit/` | `../r1592/` 의 `card.py`·`cmo.py` 를 고친 판. 여러 원화의 회전이 크게 다를 때 면이 찢어지지 않게 하고(`firm`), 그림이 바뀌는 시각을 내림으로 적어 새 자세가 옛 그림에 한 칸 먼저 비치지 않게 한다 |
| `lib/` | `eng.py` 조각 뜨기·달기·저장, `mot.py` 원화마다 다른 자세를 관절 각으로 읽어 잇기, `audit.py` 떠 있는 조각 검사, `prep.py` 원화 자르기, `lane.sh`·`game.sh` 게임을 다시 짓지 않고 보스 하나만 갈아 끼운 시험 자리, `bosses.py` 보스 표 |
| `film/` | 정해진 시간표로 옆·앞·뒤를 찍는다. 한 화면을 셋까지만 함께 돌린다 |
| `pack/` | 심사 자료 만들기. `cfg.py` 에 보스마다 이름과 칸 크기만 적는다. `row_qa.py` 는 다 지은 모델에서 검사 표 한 줄을 만든다 |

## 여러 보스를 나란히 만들며 배운 것

- 원화가 바뀔 때는 두 그림의 관절 각을 먼저 맞춘다(`mot.py`). 새 그림을 옛 그림의 자세에서 시작하게 하면 바뀌는 순간이 튀지 않는다.
- 크기는 지역 배율이 같은 촬영끼리만 견준다. 배율이 다르면 같은 보스가 10% 넘게 달라 보여 엉뚱하게 크기를 고치게 된다(`shoot.sh` 가 지역마다 정한 값에서 시작한다).
- 의자·이불처럼 몸과 한 덩어리인 물건은 저절로 나뉘지 않는다. 손으로 다각형을 그어 나누고(`poly.py`), 가려졌던 자리는 같은 보스의 다른 그림에서 가져온다.
- 떠다니는 몸은 발이 없으므로 몸 전체의 오르내림, 자락의 늦은 흔들림, 바닥 그림자 셋이 무게를 만든다.
