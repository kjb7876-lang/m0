# R1740 이야기 맵 꾸밈 도구

- 게임 쪽: `r96/client-source/story-set-r1740.js`(놓는 코드), `story-set-r1740-<묶음>.js`(자동 생성 자료), `r96/runtime-text/assets/r1740/`(그림).
- 만드는 순서: `a_*.py`(조형물, Blender) → `t_*.py`(바닥·벽) → `d_*.py`·`dec17.py`(깔개·빛) → `z_*.py`(구역 배치, 미리보기) → `b_*.py`(한 장 묶음 + 자료 js) → `python3 scripts/sync-r99.py <새 파일…>` → 빌드.
- `base/` 는 R1620(사몽 맵) 도구에서 가져온 공용 부품이다. 경로는 작업 폴더(`/tmp/w`) 기준이라 다시 쓸 때 맞춰야 한다.
- 자료 형식: `story-set-r1740.js` 머리말 주석. 끄기: `localStorage['storyworld.r1740.set']='{"on":false}'`.
- 재료 출처와 해시: `CREDITS.md`.
