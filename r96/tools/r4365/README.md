# R4365 쪽지·종이류 그림

코드로 네모를 칠하고 줄을 그은 임시 그림(R177 수집물, R169 기억 쪽지, R162 단서조각)을 직접 지은 모형 그림으로 바꾼다.

| 줄 | 이름 | 모형 | 쓰는 곳 |
|---|---|---|---|
| 0 | note | 손글씨 쪽지 | story-collect-r177.js |
| 1 | chart | 클립보드 진료기록 | story-collect-r177.js |
| 2 | shard | 깨진 기억 유리 | story-collect-r177.js |
| 3 | report | 끈으로 묶은 보고서 | story-collect-r177.js |
| 4 | clue | 찢긴 단서 쪽 | samong-play-r162.js |
| 5 | memo | 밀랍 봉인 편지 | play-r169.js |
| 6 | (그림자) | 바닥 그림자 | 모두 |

- 자산: `runtime-text/assets/r4365/notes.webp` 1344×784, 칸 112, 한 줄 12칸, 8fps. 외부 자산 없이 Blender 로 직접 제작, 적용됨.
- 만들기: `notes3d.py`(모형 굽기, bpy 5.3.1) → `pack.py`(한 장으로 묶기).
- 끄기: `localStorage['storyworld.r4365.noteart']='{"on":false}'` 이면 예전 모양.
- 검사: `qa/r4365/r4365-cpu-check.cjs`, `qa/r4365/sheet-check.py`, 화면 찍기 `qa/r4365/shot.mjs`.
- sha256 26bd338d51a7d048afc08714a8676f9706b26e1177ec2d5fe39d4ffc6ba37aee
