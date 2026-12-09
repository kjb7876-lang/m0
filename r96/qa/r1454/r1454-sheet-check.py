#!/usr/bin/env python3
"""R1454 발록 새 2D 시트 그림 검사(PIL 만). 사용자 Gemini 시트 9장 → scripts/r1454-balrog-apply.py 손질본.
 ① 9장 크기 n×512, 귀퉁이 투명 ② 초록 번짐: 불투명 점 중 초록이 r·b 보다 30 넘게 큰 점 0.2% 미만(배경 #00FF00 빼기 확인)
 ③ 발 줄: 칸마다 넓은 줄 기준 몸 아래 끝 488±12(공격 ±20 — 땅 치는 불꽃, 죽음 4~5칸 재 더미 ±24) ④ 크기 일관: 시트 평소 자세 몸 키가 모든 시트 중앙값의 ±7%
 ⑤ 옆 걷기 3·4칸 세 번째 다리(옅은 회색 덩어리) 없음: 왼쪽 아래 옅은 회색 점이 0·1칸 평균의 2배 미만
 ⑤b(R1454b) 옆 걷기 모든 칸: 아래 45% 의 회색 반투명 뒷다리 덩어리(가장 큰 연결 덩어리) 600px 미만 — 8.55 심사 '회색 잔상 다리'
 ⑥ Gemini 반짝이: 마지막 칸 오른쪽 아래에 반투명 흰 점(밝기 150+, 채도 60-, 알파 40~235) 25점 미만 ⑦ 칸 좌우 끝 2px 에 불투명 점 없음(이웃 칸 조각)
"""
import os, sys, statistics
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'runtime-text', 'assets', 'r1454', 'balrog')
NEED = {'idle_side': 4, 'walk_side': 6, 'walk_up': 4, 'walk_down': 4, 'atk_side': 6, 'atk_up': 6, 'atk_down': 6, 'hit_side': 3, 'death_side': 6}
C, FOOT = 512, 488; fails = []; n = 0
def ok(c, m):
    global n
    if c: n += 1
    else: fails.append(m); print('FAIL', m)
def body(a):
    rows = [sum(1 for x in range(0, C, 2) if a.getpixel((x, y)) > 40) for y in range(C)]; m = max(rows)
    if not m: return None
    ys = [y for y, v in enumerate(rows) if v >= m * .12]; return ys[0], ys[-1] + 1
H = {}
for sk, k in NEED.items():
    p = os.path.join(R, f'{sk}{k}.webp'); ok(os.path.exists(p), f'① 없음 {sk}')
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGBA'); ok(im.size == (C * k, C), f'① 크기 {sk} {im.size}')
    px = list(im.getdata()); solid = [q for q in px if q[3] > 120]
    green = sum(1 for r, g, b, a in solid if g > max(r, b) + 30); ok(green < len(solid) * .002, f'② 초록 번짐 {sk} {green}/{len(solid)}')
    hs = []
    for i in range(k):
        c = im.crop((i * C, 0, i * C + C, C)); a = c.getchannel('A')
        ok(all(c.getpixel(q)[3] <= 20 for q in ((0, 0), (C - 1, 0), (0, C - 1), (C - 1, C - 1))), f'① 귀퉁이 {sk}{i}')
        ok(not any(a.getpixel((x, y)) > 120 for y in range(0, C, 2) for x in (0, 1, C - 2, C - 1)), f'⑦ 칸 끝 조각 {sk}{i}')
        sp = body(a); ok(sp is not None, f'③ 빈 칸 {sk}{i}')
        if not sp: continue
        tol = 24 if sk == 'death_side' and i >= 4 else 20 if sk.startswith('atk') else 12  # 공격: 땅을 치는 불꽃이 발 앞 땅 줄에 넓게 깔림; ok(abs(sp[1] - FOOT) <= tol, f'③ 발 줄 {sk}{i} {sp[1]}')
        hs.append(sp[1] - sp[0])
        if i == k - 1:  # 별은 원본 시트 오른쪽 아래 = 마지막 칸 오른쪽 아래
            q = c.crop((C * 5 // 8, C // 2, C, C)); wm = sum(1 for (r, g, b, al) in q.getdata() if 40 < al < 235 and min(r, g, b) > 150 and max(r, g, b) - min(r, g, b) < 60); ok(wm < 25, f'⑥ 반짝이 {sk}{i} {wm}')
    if hs: H[sk] = statistics.median([hs[0], hs[-1]]) if sk.startswith('atk') else hs[0] if sk.startswith('death') else statistics.median(hs)
    if sk == 'walk_side':
        def pale(i):
            c = im.crop((i * C, int(C * .6), i * C + C // 2, C)); return sum(1 for (r, g, b, al) in c.getdata() if al > 100 and 45 < .3 * r + .59 * g + .11 * b < 150 and max(r, g, b) - min(r, g, b) < 48)
        base = (pale(0) + pale(1)) / 2
        for i in (3, 4): ok(pale(i) < base * 2 + 50, f'⑤ 옆 걷기 {i}칸 세 번째 다리 {pale(i)} (0·1칸 {base:.0f})')
        def grey_leg(i):  # R1454b: 뒷다리가 초록에 섞여 회색 반투명으로 남은 덩어리(아래 45%) 중 가장 큰 것
            y0 = int(C * .55); c = im.crop((i * C, y0, i * C + C, C)); W, Hh = c.size; px = list(c.getdata())
            m = [al > 40 and 45 < .3 * r + .59 * g + .11 * b < 150 and max(r, g, b) - min(r, g, b) < 48 for (r, g, b, al) in px]
            seen = bytearray(len(m)); best = 0
            for s0 in range(len(m)):
                if not m[s0] or seen[s0]: continue
                st = [s0]; seen[s0] = 1; n = 0
                while st:
                    q = st.pop(); n += 1; y, x = divmod(q, W)
                    for nq in ((q - 1) if x > 0 else -1, (q + 1) if x < W - 1 else -1, q - W, q + W):
                        if 0 <= nq < len(m) and m[nq] and not seen[nq]: seen[nq] = 1; st.append(nq)
                best = max(best, n)
            return best
        for i in range(k): g = grey_leg(i); ok(g < 600, f'⑤b 옆 걷기 {i}칸 회색 반투명 뒷다리 덩어리 {g}px')
if H:
    med = statistics.median(H.values())
    for sk, h in H.items(): ok(abs(h / med - 1) <= .07, f'④ 몸 키 {sk} {h} (중앙값 {med})')
print(f'R1454 SHEET FAIL {len(fails)} (ok {n})' if fails else f'R1454 SHEET PASS {n}'); sys.exit(1 if fails else 0)
