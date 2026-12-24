# R1700 렉 재기와 기준값

그래픽 카드 없는 기계(헤드리스)에서 **자바스크립트가 한 장면에 쓰는 시간**과 **지역에 들어갈 때의 멈춤**을 잽니다. 그래픽 카드가 쓰는 시간, 실제 휴대폰, 멀티 중계는 여기서 알 수 없습니다.

## 내 변경이 느려지게 했는지 보기

1. 고치기 전 빌드와 고친 빌드를 다른 포트로 띄웁니다(정적 서버, `/m0/` 아래).
2. 두 빌드를 번갈아 두세 번씩 잽니다. 재는 동안 다른 무거운 일을 돌리지 않습니다.

```
SW_URL=http://127.0.0.1:4412/m0/ SCN=story:dist06,survival:8 WARM=20 N=220 OUT=/tmp/old.jsonl node bench.mjs
SW_URL=http://127.0.0.1:4411/m0/ SCN=story:dist06,survival:8 WARM=20 N=220 OUT=/tmp/new.jsonl node bench.mjs
node compare.mjs /tmp/old.jsonl /tmp/new.jsonl
SW_URL=http://127.0.0.1:4411/m0/ SCN=story:dist06 node entry.mjs      # 지역에 들어갈 때(진짜 시계)
```

- `WARM=20 N=220` 이면 두 빌드의 싸움이 거의 같은 순서로 흘러 차이가 또렷합니다. 더 길게 재면 싸움이 갈라져 5~10% 는 저절로 달라집니다.
- 장면 이름: `story:<지역>` `samong:<방>` `survival:<무대>` `tower:<층>` `tower3d:<층>` `cinema:<지역>` `title`.
- 느린 함수를 찾을 때는 `PROF=폴더` 를 더하면 CPU 표본(`.cpuprofile`)이 남습니다.

## 저장해 둔 기준값

`baseline.json` 의 `before` 는 고치기 전, `after` 는 R1702~R1711 뒤입니다. `node compare.mjs before after` 로 봅니다.
시간(ms)은 잰 기계의 값이라 다른 기계와 바로 견줄 수 없습니다. 그리기·새 메시·올리기 횟수는 기계가 달라도 견줄 수 있습니다.

## CPU 검사

`r1702`~`r1719-*-cpu-check.cjs` 는 CI 에서 돕니다. `fail-first-*.txt` 는 고치기 전 코드에서 실패한 기록입니다.

## 새 3D 보스·몹을 넣을 때

```
SW_URL=http://127.0.0.1:4411/m0/ SCN=story:dist00 NAME=뿌리의 MOB3D=off node boss3d.mjs
SW_URL=http://127.0.0.1:4411/m0/ SCN=story:dist00 NAME=뿌리의 MOB3D=on  node boss3d.mjs
```

보스 곁에 서서 한 장면 계산 시간을 2D 와 3D 로 잽니다. 12-24 main 3150e5b3 에서 잰 값(클라우드, ms):

| 보스 | 2D | 3D |
|---|---|---|
| dist00 뿌리의 문지기 | 22.0 | 25.6 |
| dist06 발록 | 23.7 | 24.1 |
| last301 타락천사 기사 | 18.5 | 19.3 |
| ep1a11 루시퍼 | 26.2 | 24.4 |

- 견줄 선: 3D 로 바꿔 더 드는 시간이 **한 장면 2ms 아래**. dist00 은 3.6ms 로 넘었습니다.
- 메모리: 여섯 보스 지역을 두 바퀴 돌아도 그래픽 카드에 남는 그림이 늘지 않습니다(지역을 떠나고 20초 뒤 내려놓음). 새 공급자도 떠난 지역의 모델을 내려놓아야 합니다.

## 실제 PC 에서 재기

`pc.js` 는 공개판을 띄워 재고, 바뀐 덧씌우기만 끼운 판과 견줄 수 있습니다. 쓰는 법은 파일 첫머리에 있습니다. 사용자의 게임 저장을 건드리지 않도록 저장소를 메모리로 바꿉니다.

## 그림 미리 풀기(R1714)

- 새 공통 이펙트 그림을 넣으면 `decode-ahead-r1714.js` 의 `FX` 목록에 경로를 더합니다. 목록에 없으면 싸우다 처음 쓸 때 주 스레드에서 풀립니다.
- 어떤 그림을 왜 골랐는지와 픽셀이 같은 조건은 `r1714-uses.md` 에 있습니다. 캔버스에 줄여 그리는 새 방법을 더하면 `SW_URL=... node r1714-browser.mjs` 로 바이트까지 같은지 다시 봅니다.
- 그림의 점을 되읽는 코드를 새로 쓸 때의 약속은 `r1718-uses.md` 에 있습니다(R1718·R1719).
- 끄고 견주기: `localStorage['storyworld.r1714.decodeAhead']='off'`.
