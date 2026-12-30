# R3570 버튼과 창 모양 통일

규칙 둘만 남긴다.
- 종이 위: 한지 바탕 + 먹 테 단추(R2293과 같은 손 모서리, 나눔명조 700). 으뜸 단추는 붓 자국.
- 그림·전투 위: 같은 모서리·같은 글꼴의 어두운 단추.

파일: `client-source/ui-one-shape-r3570.js`(CSS 오버레이 하나). 새 컷신을 만들면 그 파일의 `CINE` 표에 id 한 줄을 더한다.
끄기: localStorage `storyworld.r3570.shape` = `off`.

검사
- `node r96/qa/r3570/r3570-cpu-check.cjs`
- `SW_URL=http://127.0.0.1:4501/m0/ PHASE=mp|ph|p12 node r96/qa/r3570/r3570-browser.mjs` (`ONLY=note,story,…` 로 나눠 돌림, `SHOT=폴더` 로 그림 저장)

기록: `fail-first.txt` = 고치기 전 판에서 실패한 줄, `last.txt` = 고친 판의 마지막 실행. 모두 헤드리스다.
못 본 것: 실제 기기, GPU, 자연 플레이, 영상 컷신의 실제 재생, 오르골의 실제 진입 화면(뼈대만 세워 확인).
