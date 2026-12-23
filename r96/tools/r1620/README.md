# R1620 방 꾸밈 공방

사몽·사몽역행 구역을 정본 장면대로 꾸미는 그림과 자료를 만드는 도구입니다. 게임 쪽 코드는 `r96/client-source/samong-set-r1620.js`(놓고 그리기)와 `samong-set-r1620-data.js`(자동 생성 자료) 둘뿐입니다.

## 순서

1. `tk/l_*.py`: 구역의 바닥·벽 그림을 2D 높이그림으로 칠한다(`tilekit.py`).
2. `bl/*.py`: 조형물을 블렌더(bpy)로 모델링해 게임 각도로 뽑고(`iso.py`), 붓결·먹선으로 마감한다(`paint.py`). 한 그림에 물건 하나.
3. `sets/z_*.py`: 구역마다 어디에 무엇을 놓을지 적는다(`setkit.py`). 좌표는 게임 칸.
4. `sets/build.py`: 쓰는 조형물만 묶음 그림(webp)으로 담고 자료(js)를 만든다.
5. `deploy.sh`: 저장소와 시험판에 넣는다. 그다음 `python3 scripts/sync-r99.py`.
6. `assets.py`: 자산표(`ASSETS.md`)와 `CREDITS.md` 의 R1620 절을 다시 쓴다.

도구는 `/tmp/w/` 에서 돈다: `mkdir -p /tmp/w/bl/{out,fin,atlas,decal,tiles} && cp -r r96/tools/r1620/* /tmp/w/`.

## 다른 구역에 쓰기

새 자료 파일에서 `window.__STORYWORLD_SAMONG_SET_R1620__.register({atlas, art, look, zone})` 를 부르거나, 엔진보다 먼저 읽히면 `(window.__STORYWORLD_SET_PACKS_R1620__ ||= []).push({...})` 로 넣는다. `zone` 의 열쇠는 사몽 구역 id 나 본편 지역 id 다. 이미 있는 구역은 덮어쓰지 않는다.

끄기(비교용): `localStorage['storyworld.r1620.set']='{"on":false}'`.

## 지키는 것

- 단서·진술·기록·상자·문·기억 조각은 숨기거나 막지 않는다. 입구에서 출구까지 걸을 수 있어야 한다.
- 벽 그림의 가는 진한 줄은 게임에서 점선으로 부서진다. 이음은 0.04칸, 띠는 0.14칸보다 넓고 옅게 칠한다.
- 화면 아래쪽 벽에 가까운 자리는 벽에 가려진다. 가리는 만큼 검사가 잡는다(`r96/qa/r1620`).
