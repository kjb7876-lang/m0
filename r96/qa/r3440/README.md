# R3440 보스 스킬 화면의 겹치고 잘리던 글

- `r3440-cpu-check.cjs` 파일만 보는 검사(CI).
- `r3440-browser.mjs` 실제 화면 검사. 헤드리스 크로미움·소프트웨어 렌더링이라 실제 휴대폰·GPU·자연 플레이 확인은 아니다.
  `SW_URL=<주소> PHASE=mp|ml|ph|se|p12|p19 [ONLY=menu,book,card,hud,name,cast,hell] [OUT=그림 폴더] node r96/qa/r3440/r3440-browser.mjs`

고치기 전 판(147d1acf): mp 10/23, ml 15/23, ph 15/23, p12 15/23.
