# R1640 보스 기믹 · R1641 보스전 연출 · R1642 고유 스킬 채우기

| 파일 | 하는 일 | 실행 |
|---|---|---|
| `r1640-cpu-check.cjs`, `world.cjs` | 모의 세계에서 규칙 검사(인자 = 묶음 이름 정규식) | `node r96/qa/r1640/r1640-cpu-check.cjs` |
| `fail-first-cpu.txt` | 구현 전에 돌린 첫 실패 기록(11/58) | |
| `dev.mjs` | 빌드한 게임을 가상 시계로 한 장씩 넘기는 상주 페이지. 덧씌우기 파일은 `client-source` 를 바로 싣는다 | `node dev.mjs 4500 1280 720` (정적 서버 4410 의 `/m0/` 필요) |
| `tour.mjs` | 지역마다 컷인·전환·기믹·빈틈·스킬 이름을 찍고 한 줄로 요약 | `node tour.mjs 4500 out dist00 dist01` |
| `bosses.mjs` | 실제 게임에서 지역별 보스 id 세기 | `node bosses.mjs 4500` |
| `art/` | 기믹 물건 그림(블렌더 모듈 `bpy`): 모형 `cut12.py`·`floor12.py`, 그리기 `batch.py`, 24칸 시트 `sheet.py`, 줄여 담기 `pack.py` | `python batch.py cut12 root 8` → `sheet.py root` → `pack.py root` |
| `sheet-check.py` | 새 고유 스킬 시트를 숫자로 검사(칸 수, 빈 칸, 칸 끝 잘림, 멈춘 칸, 형태 변화, 허연 테) | `python3 sheet-check.py` |
| `sig.mjs` | 실제 게임에서 보스 고유 스킬을 한 번 쓰게 하고 네 순간을 찍는다 | `node sig.mjs 4500 out dist00:dist00-boss` |
| `art/sig/` | 고유 스킬 시트: 모형 `s1~s4.py`(도구 `kit.py`), 그리기 `ren.py`, 겹치기 `c1~c3.py`(도구 `comp.py`·`blob.py`), 이름표 `names.json` | 작업 폴더 `/tmp/r1640/{sig,art,fx}` 에 복사한 뒤 `python ren.py s1 root` → `python c1.py root` |

## 고유 스킬 그림(R1642b)

보스마다 새로 그린 24칸 시트(칸 256px, 6열, 초당 16칸, 10번째 칸에서 닿음). 외부 그림을 쓰지 않고 이 저장소의 스크립트로 직접 모형을 만들어 그렸다.
게임은 위험 그림을 최대 .7 로 비쳐 그리므로(R1369) 시트에 먹선 한 겹과 벌린 명암을 넣었다. 판정이 끝난 뒤(12번째 칸부터) 빨리 걷힌다.
바뀐 것은 그림이다. 예외로 세 겹 고리 모양 넷(`mb-dist02`, `mb-ep1a10`, `b08-boss`, `u206-mid`)은 27곳 안팎에 한꺼번에 솟아 뭉쳐 보이던 것을 하나씩 걸러 사이에 설 틈을 남겼다. 한 번 피해, 상한, 재사용 시간은 그대로다.

처음 연결 전에 돌린 검사: 16개 가운데 7개 실패(그림 없음, 임시 표시, 미리 부르기, 그리는 순서 등), `sheet-check.py` 는 '표에 새 시트가 하나도 없음'으로 실패.

모든 브라우저 확인은 헤드리스(소프트웨어 렌더링)다. 실제 PC·휴대폰에서 본 것이 아니다.
