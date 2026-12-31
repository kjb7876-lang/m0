# R3770 보스전 빛과 그림자 그림 도구 (거미동굴 · 늪 · 무너진 성 · 시체들이 되살아난 밤)

- 게임 쪽: `r96/client-source/boss-light-r3770.js`(빛과 그림자·바닥·이펙트·카메라), `local-light-r451.js`의 `stage()`(지형과 몸이 같은 빛을 받게 하는 연결).
- 이 폴더에서 실행한다. 중간 파일은 `/tmp/r3770/` 에 둔다(먼저 만들 것).
- 순서: `python sim.py dust` → `python view.py dust 256`(먼지) · `python soul.py 14`(불길: 부력·소용돌이·압력을 푸는 2D 유체, 숫자는 씨) → `python fx.py`(이펙트 시트). `blender -b -P sword.py -- <이름> <크기>`(칼 무덤·손·묘비·돌·칼날) → `python flat.py`(무대 시트). `python floor.py`(바닥: rg 기울기, b 홈, a 금).
- 다른 보스: `python ground.py rock|mire|slab|ember|abyss|ward|grace|street|visage|sea|heap|lens|gut|stage|vault|snow|char|signal|ice|mud|iron|strip|fan|tape|ringstone|root|wall|maru|sand|hour|relay|ringwood|forge|nerve|epitaph|vortex|marble|cog|twin|cobble|taiji|asphalt|carpet|jangpan|roof|webskin|tank|skies|warmap|order|sixfold|quilt|nightile|mat|onyx|wetcrete|setts|halves|archive|banquet|feast|folded|gilt|railway|blueprint|lastpage|breach`(지역 바닥) · `python soul.py 5 violet`, `soul.py 11 marsh`, `soul.py 17 blood`, `soul.py 5 amber`, `soul.py 9 abyss`, `soul.py 7 ward`, `soul.py 21 grace`, `soul.py 13 moon`, `soul.py 27 visage`(불길) 다음에 `python fx.py violet fx-violet.webp 1.02,.94,1.10`, `fx.py marsh fx-mire.webp .80,.92,.84`, `fx.py blood fx-blood.webp 1.02,.90,.88`, `fx.py amber fx-amber.webp 1.02,.92,.82`, `fx.py abyss fx-abyss.webp .94,.84,.78`, `fx.py ward fx-ward.webp .90,1.0,.96`, `fx.py grace fx-grace.webp 1.04,.96,.82`, `fx.py moon fx-moon.webp .94,.98,1.06`, `fx.py visage fx-visage.webp 1.0,.95,.95`, `fx.py sea fx-sea.webp .74,.94,1.02`, `fx.py mold fx-mold.webp .98,.98,.78`, `fx.py venom fx-venom.webp .86,1.0,.90`, `fx.py flesh fx-flesh.webp 1.06,.88,.84`, `fx.py rose fx-rose.webp 1.04,.86,.92`(이펙트 시트, 끝 숫자는 먼지 빛깔). **불길(시트의 앞 열여섯 칸)은 이제 Dots 가 그린 혼불 원화다**: `python flame.py <원화 폴더>` 가 원화(SW-2D-R3770, `soul-fire-a.png` sha256 c6dfbdd4…, `soul-fire-b.png` 4583c931…, 각 8×2×512)를 보스의 빛깔과 폭으로 옮긴 뒤 위와 같은 `fx.py` 로 묶는다. `soul.py` 는 그 전에 쓰던 임시 불길이고 빛깔표만 함께 쓴다. 먼지 열여섯 칸도 Dots 의 돌먼지(`dust-burst.png` sha256 c94560bb…)다: `flame.py <원화 폴더> dust` 로 줄이고 `fx.py` 가 보스마다 빛깔만 조금 바꾼다. `sim.py`·`view.py` 는 그 전에 쓰던 먼지다. 게임 쪽은 `BOSSES` 표에 한 줄이면 된다. 시트를 새로 구우면 `python bounds.py` 가 찍는 칸 크기를 `BOUND` 표에 옮긴다(빈 자리를 칠하지 않게). `python bounds.py check` 로 표가 그림을 덮는지 확인한다.
- 끄기: `localStorage['storyworld.r3770.boss']='off'` 또는 설정 창의 '보스전 빛과 그림자(시험)'.

## 자산표

| 파일 | 크기 | 만든 방법 | 용도 | 적용 |
|---|---|---|---|---|
| `assets/r3770/dist04.webp` | 1024×1024 | 이 저장소의 Blender 모형과 코드(직접 제작), 사슬 띠만 옛 `r2951/dist04.webp` | 칼 무덤·손·돌·칼날·재 | 적용 |
| `assets/r3770/floor.webp` | 1024×1024 | 코드로 새긴 문양(직접 제작) | 바닥 홈과 금 | 적용 |
| `assets/r3770/fx.webp` | 2048×1024 | 불길 16장 = Dots 혼불 A, 먼지 16장 = Dots 돌먼지(보스마다 빛깔만) | 불길·먼지 | 적용 |
| `assets/r3770/rock.webp` | 1024×1024 | `ground.py rock`(직접 제작) | 거미동굴 바닥 | 적용 |
| `assets/r3770/mire.webp` | 1024×1024 | `ground.py mire`(직접 제작) | 늪 바닥 | 적용 |
| `assets/r3770/slab.webp` | 1024×1024 | `ground.py slab`(직접 제작) | 무너진 성 바닥 | 적용 |
| `assets/r3770/ember.webp` | 1024×1024 | `ground.py ember`(직접 제작) | 일곱 기둥 바닥 | 적용 |
| `assets/r3770/abyss.webp` | 1024×1024 | `ground.py abyss`(직접 제작) | 추락 바닥 | 적용 |
| `assets/r3770/fx-violet.webp` · `fx-mire.webp` · `fx-blood.webp` · `fx-amber.webp` · `fx-abyss.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py`), 먼지 = Dots 돌먼지 | 보스마다의 불길·먼지 | 적용 |
| `assets/r3770/ward.webp` | 1024×1024 | `ground.py ward`(직접 제작) | 피로 물든 병원 바닥 | 적용 |
| `assets/r3770/grace.webp` | 1024×1024 | `ground.py grace`(직접 제작) | 주사실 바닥 | 적용 |
| `assets/r3770/street.webp` | 1024×1024 | `ground.py street`(직접 제작) | 중독의 도시 바닥 | 적용 |
| `assets/r3770/visage.webp` | 1024×1024 | `ground.py visage`(직접 제작) | 천사의 가면 바닥 | 적용 |
| `assets/r3770/fx-ward.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py`), 먼지 = Dots 돌먼지 | 피로 물든 병원 이펙트 | 적용 |
| `assets/r3770/fx-grace.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py`), 먼지 = Dots 돌먼지 | 주사실 이펙트 | 적용 |
| `assets/r3770/fx-moon.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py`), 먼지 = Dots 돌먼지 | 중독의 도시 이펙트 | 적용 |
| `assets/r3770/fx-visage.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py`), 먼지 = Dots 돌먼지 | 천사의 가면 이펙트 | 적용 |
| `assets/r3770/sea.webp` | 1024×1024 | `ground.py sea`(직접 제작) | 솔로몬의 봉인식 바닥 | 적용 |
| `assets/r3770/fx-sea.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py`), 먼지 = Dots 돌먼지 | 솔로몬의 봉인식 이펙트 | 적용 |
| `assets/r3770/heap.webp` | 1024×1024 | `ground.py heap`(직접 제작) | 나태의 집 바닥 | 적용 |
| `assets/r3770/fx-mold.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py`), 먼지 = Dots 돌먼지 | 나태의 집 이펙트 | 적용 |
| `assets/r3770/lens.webp` | 1024×1024 | `ground.py lens`(직접 제작) | 금이 간 안경 바닥 | 적용 |
| `assets/r3770/fx-venom.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py`), 먼지 = Dots 돌먼지 | 금이 간 안경 이펙트 | 적용 |
| `assets/r3770/gut.webp` | 1024×1024 | `ground.py gut`(직접 제작) | 탐식의 주방 바닥 | 적용 |
| `assets/r3770/fx-flesh.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py`), 먼지 = Dots 돌먼지 | 탐식의 주방 이펙트 | 적용 |
| `assets/r3770/stage.webp` | 1024×1024 | `ground.py stage`(직접 제작) | 붉은 하이힐 바닥 | 적용 |
| `assets/r3770/fx-rose.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py`), 먼지 = Dots 돌먼지 | 붉은 하이힐 이펙트 | 적용 |
| `assets/r3770/vault.webp` | 1024×1024 | `ground.py vault`(직접 제작) | 맘몬의 금고 바닥 | 적용 |
| `assets/r3770/snow.webp` | 1024×1024 | `ground.py snow`(직접 제작) | 눈보라 속 소년 바닥 | 적용 |
| `assets/r3770/char.webp` | 1024×1024 | `ground.py char`(직접 제작) | 불을 지른 남자 바닥 | 적용 |
| `assets/r3770/signal.webp` | 1024×1024 | `ground.py signal`(직접 제작) | 백색 정장 회장 바닥 | 적용 |
| `assets/r3770/ice.webp` | 1024×1024 | `ground.py ice`(직접 제작) | 생체 부트로더 바닥 | 적용 |
| `assets/r3770/mud.webp` | 1024×1024 | `ground.py mud`(직접 제작) | 방어의 군단 바닥 | 적용 |
| `assets/r3770/iron.webp` | 1024×1024 | `ground.py iron`(직접 제작) | 잔인한 구원 바닥 | 적용 |
| `assets/r3770/strip.webp` | 1024×1024 | `ground.py strip`(직접 제작) | 시스템의 거부권 바닥 | 적용 |
| `assets/r3770/fan.webp` | 1024×1024 | `ground.py fan`(직접 제작) | 관리자 권한 바닥 | 적용 |
| `assets/r3770/tape.webp` | 1024×1024 | `ground.py tape`(직접 제작) | 중앙 코어 이주실 바닥 | 적용 |
| `assets/r3770/ringstone.webp` | 1024×1024 | `ground.py ringstone`(직접 제작) | 기억의 문 바닥 | 적용 |
| `assets/r3770/fx-bone.webp` | 2048×1024 | 불길 = Dots 혼불(`flame.py bone`), 먼지 = Dots 돌먼지 | 관리자 권한 이펙트 | 적용 |
| `assets/r3770/root.webp` | 1024×1024 | `ground.py root`(직접 제작) | 고블린 두목 바닥 | 적용 |
| `assets/r3770/wall.webp` | 1024×1024 | `ground.py wall`(직접 제작) | 타락천사 기사 바닥 | 적용 |
| `assets/r3770/maru.webp` | 1024×1024 | `ground.py maru`(직접 제작) | 꼭두각시 실안개 바닥 | 적용 |
| `assets/r3770/sand.webp` | 1024×1024 | `ground.py sand`(직접 제작) | 불면귀 바닥 | 적용 |
| `assets/r3770/hour.webp` | 1024×1024 | `ground.py hour`(직접 제작) | 과로의 수문장 바닥 | 적용 |
| `assets/r3770/relay.webp` | 1024×1024 | `ground.py relay`(직접 제작) | 대수문장 01 바닥 | 적용 |
| `assets/r3770/ringwood.webp` | 1024×1024 | `ground.py ringwood`(직접 제작) | 대수문장 02 바닥 | 적용 |
| `assets/r3770/forge.webp` | 1024×1024 | `ground.py forge`(직접 제작) | 대수문장 04 바닥 | 적용 |
| `assets/r3770/nerve.webp` | 1024×1024 | `ground.py nerve`(직접 제작) | 대수문장 05 바닥 | 적용 |
| `assets/r3770/epitaph.webp` | 1024×1024 | `ground.py epitaph`(직접 제작) | 망각 묘지기 바닥 | 적용 |
| `assets/r3770/vortex.webp` | 1024×1024 | `ground.py vortex`(직접 제작) | 대수문장 06 바닥 | 적용 |
| `assets/r3770/marble.webp` | 1024×1024 | `ground.py marble`(직접 제작) | 아르벨리아 바닥 | 적용 |
| `assets/r3770/cog.webp` | 1024×1024 | `ground.py cog`(직접 제작) | 세이렌 바닥 | 적용 |
| `assets/r3770/twin.webp` | 1024×1024 | `ground.py twin`(직접 제작) | 의존 신호 포식자 바닥 | 적용 |
| `assets/r3770/cobble.webp` | 1024×1024 | `ground.py cobble`(직접 제작) | 코어 운반 집행자 바닥 | 적용 |
| `assets/r3770/taiji.webp` | 1024×1024 | `ground.py taiji`(직접 제작) | 악몽왕 바닥 | 적용 |
| `assets/r3770/asphalt.webp` | 1024×1024 | `ground.py asphalt`(직접 제작) | 역주행 목격자 바닥 | 적용 |
| `assets/r3770/carpet.webp` | 1024×1024 | `ground.py carpet`(직접 제작) | 야간 감사관 바닥 | 적용 |
| `assets/r3770/jangpan.webp` | 1024×1024 | `ground.py jangpan`(직접 제작) | 진술 봉쇄 인과핵 바닥 | 적용 |
| `assets/r3770/roof.webp` | 1024×1024 | `ground.py roof`(직접 제작) | 파란불 집행체 바닥 | 적용 |
| `assets/r3770/webskin.webp` | 1024×1024 | `ground.py webskin`(직접 제작) | 묶인 악몽 바닥 | 적용 |
| `assets/r3770/tank.webp` | 1024×1024 | `ground.py tank`(직접 제작) | 지워지는 이름 바닥 | 적용 |
| `assets/r3770/skies.webp` | 1024×1024 | `ground.py skies`(직접 제작) | 두 하늘 바닥 | 적용 |
| `assets/r3770/warmap.webp` | 1024×1024 | `ground.py warmap`(직접 제작) | 두 가지 목표 바닥 | 적용 |
| `assets/r3770/order.webp` | 1024×1024 | `ground.py order`(직접 제작) | 질서의 방벽 바닥 | 적용 |
| `assets/r3770/sixfold.webp` | 1024×1024 | `ground.py sixfold`(직접 제작) | 하나의 뜻 바닥 | 적용 |
| `assets/r3770/quilt.webp` | 1024×1024 | `ground.py quilt`(직접 제작) | 봉합부인 바닥 결 | 적용 |
| `assets/r3770/nightile.webp` | 1024×1024 | `ground.py nightile`(직접 제작) | 순찰자 바닥 결 | 적용 |
| `assets/r3770/mat.webp` | 1024×1024 | `ground.py mat`(직접 제작) | 검은 고리 바닥 결 | 적용 |
| `assets/r3770/onyx.webp` | 1024×1024 | `ground.py onyx`(직접 제작) | 강재헌 13층 바닥 결 | 적용 |
| `assets/r3770/wetcrete.webp` | 1024×1024 | `ground.py wetcrete`(직접 제작) | 강재헌 16층 바닥 결 | 적용 |
| `assets/r3770/setts.webp` | 1024×1024 | `ground.py setts`(직접 제작) | 불을 놓은 거리 바닥 결 | 적용 |
| `assets/r3770/halves.webp` | 1024×1024 | `ground.py halves`(직접 제작) | 절반의 통제실 바닥 결 | 적용 |
| `assets/r3770/archive.webp` | 1024×1024 | `ground.py archive`(직접 제작) | 멈춘 기록의 뒤끝 바닥 결 | 적용 |
| `assets/r3770/banquet.webp` | 1024×1024 | `ground.py banquet`(직접 제작) | 손님 자리가 하나뿐인 식탁 바닥 결 | 적용 |
| `assets/r3770/feast.webp` | 1024×1024 | `ground.py feast`(직접 제작) | 박수가 멎지 않는 만찬 바닥 결 | 적용 |
| `assets/r3770/folded.webp` | 1024×1024 | `ground.py folded`(직접 제작) | 거꾸로 매달린 관람석 바닥 결 | 적용 |
| `assets/r3770/gilt.webp` | 1024×1024 | `ground.py gilt`(직접 제작) | 서명란이 빈 금고 바닥 결 | 적용 |
| `assets/r3770/railway.webp` | 1024×1024 | `ground.py railway`(직접 제작) | 빛을 먼저 끊는 승전식 바닥 결 | 적용 |
| `assets/r3770/blueprint.webp` | 1024×1024 | `ground.py blueprint`(직접 제작) | 여섯 서명을 묶은 손 바닥 결 | 적용 |
| `assets/r3770/lastpage.webp` | 1024×1024 | `ground.py lastpage`(직접 제작) | 베어야 할 획 하나 바닥 결 | 적용 |
| `assets/r3770/breach.webp` | 1024×1024 | `ground.py breach`(직접 제작) | 손끝에 매달린 문 바닥 결 | 적용 |

밖에서 받은 그림이나 다른 게임의 자산은 쓰지 않았다. 해시는 `r96/runtime-manifest.json` 에 있다.
