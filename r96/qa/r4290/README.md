# R4290 자동 플레이 봇

화면 없이 진짜 게임(빌드된 site)을 Node 에서 돌리며, 사람처럼 키만 눌러 끝까지 해 보고 이상한 것을 적는다. 같은 줄(영웅·지역·난이도·갈래·씨앗·초)이면 똑같이 되풀이된다.

- 한 판: `node play.cjs hwando dist03 hard manual 11 200` (갈래 manual 직접 · semi 반자동 · guide 길잡이 · monkey 마구). `OUT=파일` 은 입력 기록까지, `REPLAY=파일` 은 적힌 키만 다시. `SW_SITE=폴더` 는 다른 빌드.
- 여러 판: `node fleet.cjs run 결과.jsonl 0 224 4 180`, 묶어 보기 `node fleet.cjs sum 결과.jsonl`. 번호가 곧 뽑기라 이어 돌릴 수 있다.
- 3D 몸이 보는 방향(헛돌기·떨림): `SW_URL=http://127.0.0.1:4410/m0/ node face.mjs 결과.json 'hwando dist04 hell semi 1 20'`.
- 검사: `node bot-check.cjs pure`(1초, CI) · `node bot-check.cjs play`(빌드 필요, 약 1분).

판정은 `watch.js` 의 WHY 표. 걸린 것이 곧 버그는 아니다. 넘기기 전에 같은 줄로 다시 돌려 눈으로 볼 것.
일부러 그런 것: 색욕의 입맞춤(지금 체력의 66%), last301·hando01·hando02 의 정해진 패배.

견줄 때: 2026-12-31 의 224판은 영웅과 난이도가 엮인 옛 뽑기라 영웅끼리 견줄 수 없다(지금은 고침). 영웅을 견주려면 지역·난이도·갈래·씨앗을 같게 두고 영웅만 바꿔 돌린다. `through-wall` 은 벽과 닫힌 문만 본다(조형물 위로 지나간 투사체는 세지 않음). 그래도 방금 모퉁이로 숨은 적은 셀 수 있으니, 넘기기 전에 누가 때렸는지 볼 것.
