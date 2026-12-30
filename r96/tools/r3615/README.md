# R3615 새 3D 소품 도구

맵의 바닥·벽은 2D 그대로 두고, 선 소품만 입체 모형을 새 재질·빛으로 다시 구워 바꾼다(사용자 2026-12-30).

- 게임 쪽: `r96/client-source/props-3d-r3615.js`(바꿔 끼우기), `props-3d-r3615-<묶음>.js`(자동 생성 자료), `r96/runtime-text/assets/r3615/`(그림·바닥 그림자).
- 모형: `r96/tools/r1740/a_*.py`(Blender 로 직접 지은 것) + `remodel.py`(R3615 에서 새로 지은 장미·정원수, 같은 이름이면 이것이 이긴다). `p1lib.diff`·`a_p1d.diff` 는 잎(마름모 → 접힌 달걀꼴)과 잔가지를 고친 판.
- 겉면·빛: `look3d.py`. 돌·나무·껍질·쇠·천·칠을 이름과 거칠기로 가르고 결(요철)·금·흘러내린 때·흙때·닳은 모서리를 얹는다. 빛은 왼쪽 위 앞의 또렷한 해 하나 + 뒤쪽의 차가운 테두리빛.
- 순서: `iso.diff`·`paint.diff` 를 `r1740/base` 의 iso.py·paint.py 에 대고 → `python r3615.py 모듈 out 이름…`(그림 + 뒤집은 그림 `이름~` + 바닥 그림자) → `python mk3615.py out 묶음 지역…`(지역마다 한 장 + 자료 js) → `python3 scripts/sync-r99.py <새 파일…>` → 빌드.
- 경로는 작업 폴더(`/tmp/w`) 기준이라 다시 쓸 때 맞춰야 한다.
- 끄기: `localStorage['storyworld.r3615.props3d']='{"on":false}'` 뒤 새로고침 → 옛 그림.

## 자산표

| 묶음 | 원본 | 용도 | 적용 |
|---|---|---|---|
| p1 (1부 지역과 허브) | 이 저장소의 Blender 모형(직접 제작), 일부 재질 사진은 Poly Haven CC0(`r96/tools/r1740/CREDITS.md`) | 지역 소품 그림·바닥 그림자 | 적용 |
| p2 (2부 지역·맘몬의 금고·쉼터) | 이 저장소의 Blender 모형(직접 제작) | 지역 소품 그림·바닥 그림자 | 적용 |

밖에서 받은 3D 모형은 쓰지 않았다. 그림 해시는 `r96/runtime-manifest.json` 에 있다.
