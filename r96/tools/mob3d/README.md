# 일반 몹 새 3D 만드는 작업칸(R1802에서 정리)

원화 투영 방식: 2D 원화의 부위 윤곽을 떠서 입체를 만들고, 비스듬한 카메라로 원화를 겉면에 비춰 입힌다.

## 차리기
1. `bash setup.sh /home/user/m0` : /tmp/w 에 작업칸·파이썬(bpy)·glb 줄이는 도구를 놓고 서버를 띄운다.
2. 서버 둘(`serve.sh`): 4410 은 모델 보기(look.mjs 가 look.html 을 엶), 4411 은 게임 촬영(film.mjs). 4411 은 저장소가 아니라 사본 /tmp/w/site-copy 를 보여 주므로, 저장소를 고친 뒤에는 `bash site.sh <저장소>` 로 옮긴다. 컨테이너가 다시 켜지면 `serve.sh` 만 다시.

## 한 마리
1. `bash new.sh fs r1395/212-fallen-sentinel-mid` : 작업칸(두 글자)과 원화 폴더.
2. `python3 grid.py ...` 로 눈금 얹은 원화를 보고 윤곽 좌표를 뜬다.
3. `fs/t/model.py`(모양), `fs/t/motion.py`(동작)를 쓴다. 보기 모델: 사람·옷 r1800, 유령 천 r1797, 네발짐승 r1796, 염소머리 r1795, 거미 r1794, 기계 구 r1802, 무더기 r1801, 떠 있는 돌 r1799, 나방 r1792.
4. `bash b.sh fs --anim` 짓기, `bash q.sh fs` 크게 보기, `bash gs.sh fs 25 12` 게임 크기로 원화와 견주기.
5. `node r96/qa/r1339/stretch-check.mjs <glb>` : slab% .6 이하, p99.9 .05 이하, gap .02 이하.
6. `bash pack.sh fs` → `gt/fs/out.glb` 를 `r96/runtime-text/assets/r####/` 로.
7. `python3 wire.py <저장소> R#### <종류> <glb> <이름> <크기 정규식> <눈높이> <돌기> <지역> [1317:옛종류 …]` : r1410 의 NEW3D 표 한 줄, R1396 EXTRA, 옛 오버레이 OWN, pages.yml 검사 줄.
8. 검사 `r96/qa/r####/r####-cpu-check.cjs` 는 `qa/mob3d/lib.cjs` 에 사양 한 줄을 넘긴다. 붙이기 전에 먼저 돌려 실패를 확인한다.
9. `python3 scripts/sync-r99.py mob-3d-hf-r1410.js mob3d-master-r1396.js <고친 옛 오버레이> assets/r####/<이름>.glb`

## 게임 색 맞춤(SAT·CON)
게임의 2D 몹은 거르개를 지나 원화보다 색이 빠지고 희다. 원화가 아니라 게임 화면에 맞춘다.
1. 같은 장면을 두 번 찍는다: `node film.mjs 2d <지역> <이름> x-2d`, `node film.mjs new <지역> <이름> x-new`.
2. `python3 cmp.py cmpo/x '<이름>' x` 의 나란한 그림을 보고, `python3 colstat.py film/x-2d/000.png film/x-new/000.png` 로 몸 화소의 밝기 p10/50/90 과 채도를 잰다.
3. SAT = 2D 채도 ÷ 3D 채도, CON = 2D 의 (p90−p10) ÷ 3D 의 (p90−p10)를 첫 값으로 넣고 한 번 더 찍어 고친다. 작업칸의 `tone` 파일에 `SAT=.85 CON=1.28` 처럼 적으면 b.sh 가 읽는다.
4. 지금까지 쓴 범위는 SAT .8~1.0, CON 1.0~1.3. 첫 시도는 SAT .9, CON 1.15 가 무난하다.

## 함정
- 게임에서 몹은 약 100px: 굵고 적은 덩어리, 어두운 틈. 가는 가시와 살은 소음이 된다.
- 닿는 순간은 공격 동작의 정확히 .50. 쓰러진 뒤 바닥 아래로 .06 넘게 들어가지 않게.
- 멀리서 쏘는 몹(R1210)은 `e.attack` 이 없고 `e.r1210` 만 있다(r1410 이 공격 동작으로 이어 줌).
- ep1b01~ep1b08 은 자동 검사 브라우저에서도 3D 인 지역이라, 새 모델은 단추(R1396)를 켰을 때만 옛 모델을 이긴다.
