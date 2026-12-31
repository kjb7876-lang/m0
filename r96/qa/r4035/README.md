# R4035 단단한 것만 입체로

먹 번짐·연기·피의 검기는 그림 그대로 두고, 얼음 기둥(윤서하 R)·십자검(슬레이어 성혈검우)·낙석 바위와 조각만 3D 로 세운다.

- 코드 `r96/client-source/solid-fx-r4035.js`. 도형은 코드로 짓고 받는 파일이 없다. 끄기: `localStorage['storyworld.r4035.solid']='{"on":false}'` → 예전 그림 그대로.
- 부르는 곳: `skill-sig-r2401.js`(얼음), `slayer-blood-passive-r947.js`(십자검), `disaster-r330.js`(낙석). 창구가 거짓을 돌려주면(끔·탑 완전 3D·쿼터뷰 멈춤) 예전 시트를 그린다. 옛 그림 파일은 지우지 않았다.
- 규칙: 십자검은 카메라 정면만 본다(가로대가 화면에서 늘 수평). 몸 곁 얼음은 낮게, 몸을 앞에서 가리는 것은 옅게. 게임 난수를 쓰지 않는다.
- 검사 `node r96/qa/r4035/r4035-cpu-check.cjs`. 고치기 전 실패 기록은 `fail-first-cpu.txt`, `fail-first-shape.txt`.
- 전후 짝 찍기 `node r96/qa/r4035/pair.mjs ice,sword,rock <폴더>`(정적 서버 4410 필요). `PERF=40` 는 속도, `SERVE=4790` 은 브라우저를 켜 두고 다듬기.

헤드리스 소프트웨어 렌더링으로만 봤다. 실제 PC·휴대폰 GPU 와 자연 플레이는 미검증.
