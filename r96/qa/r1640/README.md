# R1640 보스 기믹 · R1641 보스전 연출 · R1642 고유 스킬 채우기

| 파일 | 하는 일 | 실행 |
|---|---|---|
| `r1640-cpu-check.cjs`, `world.cjs` | 모의 세계에서 규칙 검사(인자 = 묶음 이름 정규식) | `node r96/qa/r1640/r1640-cpu-check.cjs` |
| `fail-first-cpu.txt` | 구현 전에 돌린 첫 실패 기록(11/58) | |
| `dev.mjs` | 빌드한 게임을 가상 시계로 한 장씩 넘기는 상주 페이지. 덧씌우기 파일은 `client-source` 를 바로 싣는다 | `node dev.mjs 4500 1280 720` (정적 서버 4410 의 `/m0/` 필요) |
| `tour.mjs` | 지역마다 컷인·전환·기믹·빈틈·스킬 이름을 찍고 한 줄로 요약 | `node tour.mjs 4500 out dist00 dist01` |
| `bosses.mjs` | 실제 게임에서 지역별 보스 id 세기 | `node bosses.mjs 4500` |
| `art/` | 기믹 물건 그림(블렌더 모듈 `bpy`): 모형 `cut12.py`·`floor12.py`, 그리기 `batch.py`, 24칸 시트 `sheet.py`, 줄여 담기 `pack.py` | `python batch.py cut12 root 8` → `sheet.py root` → `pack.py root` |

모든 브라우저 확인은 헤드리스(소프트웨어 렌더링)다. 실제 PC·휴대폰에서 본 것이 아니다.
