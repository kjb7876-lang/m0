# R3770 보스전 시험판('시체들이 되살아난 밤' · 첫 동료의 악마잔영) 그림 도구

- 게임 쪽: `r96/client-source/boss-light-r3770.js`(빛과 그림자·바닥·이펙트·카메라), `local-light-r451.js`의 `stage()`(지형과 몸이 같은 빛을 받게 하는 연결).
- 이 폴더에서 실행한다. 중간 파일은 `/tmp/r3770/` 에 둔다(먼저 만들 것).
- 순서: `python sim.py dust` → `python view.py dust 256`(먼지) · `python soul.py 14`(불길: 부력·소용돌이·압력을 푸는 2D 유체, 숫자는 씨) → `python fx.py`(이펙트 시트). `blender -b -P sword.py -- <이름> <크기>`(칼 무덤·손·묘비·돌·칼날) → `python flat.py`(무대 시트). `python floor.py`(바닥: rg 기울기, b 홈, a 금).
- 끄기: `localStorage['storyworld.r3770.boss']='off'` 또는 설정 창의 '보스전 빛과 그림자(시험)'.

## 자산표

| 파일 | 크기 | 만든 방법 | 용도 | 적용 |
|---|---|---|---|---|
| `assets/r3770/dist04.webp` | 1024×1024 | 이 저장소의 Blender 모형과 코드(직접 제작), 사슬 띠만 옛 `r2951/dist04.webp` | 칼 무덤·손·돌·칼날·재 | 적용 |
| `assets/r3770/floor.webp` | 1024×1024 | 코드로 새긴 문양(직접 제작) | 바닥 홈과 금 | 적용 |
| `assets/r3770/fx.webp` | 2048×1024 | 연기·불길 시뮬레이션으로 구운 프레임 32장(임시, 직접 구운 그림) | 불길·먼지 | 적용 |

밖에서 받은 그림이나 다른 게임의 자산은 쓰지 않았다. 해시는 `r96/runtime-manifest.json` 에 있다.
