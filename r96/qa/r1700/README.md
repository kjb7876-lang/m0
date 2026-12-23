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

`r1702`~`r1711-*-cpu-check.cjs` 는 CI 에서 돕니다. `fail-first-*.txt` 는 고치기 전 코드에서 실패한 기록입니다.
