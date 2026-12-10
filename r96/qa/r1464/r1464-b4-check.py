#!/usr/bin/env python3
"""R1464 QA 3차(12-10) 검은 고리 보스 몸 B4 손질 검사(PIL 만).
 ① 공격 3시트(옆·위·아래): 정점 칸이 첫 칸과 모양이 다르다(알파 겹침 IoU < .9) — 공격이 읽혀야 함
 ② 공격 정점 칸 안쪽 빈 구멍에 빛(알파 > 0 인 밝은 픽셀)이 있다
 ③ 테두리 금속 반사광: 모든 몸 시트 가장자리 띠 평균 밝기가 몸 전체 평균보다 밝다
 ④ 쓰러짐 death_side 6칸: 칸마다 몸이 있고 점점 납작해진다(마지막 칸 높이 < 첫 칸 .5), 속이 꽉 찬 원판 아님(구멍 남음)
 ⑤ 발 줄: 모든 칸 몸 아래끝이 488±6
 ⑥ 회귀: 다른 보스(B1·B3) 시트는 손대지 않음 — 표 sha 그대로(data js 의 경로만 확인)
"""
import os, sys, json
from PIL import Image, ImageChops, ImageFilter, ImageStat
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'runtime-text', 'assets', 'r1464', 'b4-black-loop-boss')
n = ok = 0
def chk(c, m, d=''):
    global n, ok
    n += 1; ok += bool(c); print(('ok ' if c else 'FAIL ') + m, '' if c else d)
def cells(p, k):
    im = Image.open(os.path.join(R, p)).convert('RGBA'); return [im.crop((i * 512, 0, i * 512 + 512, 512)) for i in range(k)]
def mask(c): return c.split()[3].point(lambda v: 255 if v > 60 else 0)
def iou(a, b):
    A, B = mask(a), mask(b); i = ImageStat.Stat(ImageChops.multiply(A, B)).sum[0]; u = ImageStat.Stat(ImageChops.lighter(A, B)).sum[0]; return i / max(1, u)
def hole(c):
    m = mask(c); bb = m.getbbox();
    if not bb: return None
    from PIL import ImageDraw
    f = m.copy(); ImageDraw.floodfill(f, (0, 0), 128); return f.point(lambda v: 255 if v == 0 else 0)  # 바깥과 안 이어진 빈칸 = 구멍
for sh in ('atk_side6.webp', 'atk_up6.webp', 'atk_down6.webp'):
    if not os.path.exists(os.path.join(R, sh)): chk(False, sh + ' 있음'); continue
    C = cells(sh, 6); v = min(iou(C[0], C[k]) for k in (2, 3))
    chk(v < .9, f'① {sh} 공격 정점 칸 모양 변화(IoU {v:.3f} < .9)')
    bb = mask(C[3]).getbbox(); cx, cy, rw, rh = (bb[0] + bb[2]) // 2, (bb[1] + bb[3]) // 2, (bb[2] - bb[0]) // 5, (bb[3] - bb[1]) // 5
    box = C[3].crop((cx - rw, cy - rh, cx + rw, cy + rh)); lit = sum(1 for (r, g, b, al) in box.getdata() if al > 40 and min(r, g) > 170 and b > 200)  # 고리 안쪽 가운데의 창백한 빛
    chk(lit > 400, f'② {sh} 정점 칸 구멍 안 빛 {lit}px > 400')
for sh, k in (('idle_side4.webp', 4), ('walk_side6.webp', 6), ('atk_side6.webp', 6), ('hit_side3.webp', 3), ('walk_up4.webp', 4), ('atk_up6.webp', 6), ('walk_down4.webp', 4), ('atk_down6.webp', 6)):
    C = cells(sh, k); c = C[0]; m = mask(c); edge = ImageChops.subtract(m, m.filter(ImageFilter.MinFilter(9)))
    g = c.convert('L'); e = ImageStat.Stat(g, edge).mean[0]; b = ImageStat.Stat(g, m).mean[0]
    chk(e > b * 1.12, f'③ {sh} 테두리 반사광(가장자리 {e:.0f} > 몸 {b:.0f}×1.12)')
    feet = [mask(x).getbbox()[3] for x in C if mask(x).getbbox()]
    chk(all(abs(f - 488) <= 6 for f in feet), f'⑤ {sh} 발 줄 488±6', feet)
p = os.path.join(R, 'death_side6.webp')
chk(os.path.exists(p), '④ death_side6.webp 있음')
if os.path.exists(p):
    C = cells('death_side6.webp', 6); bbs = [mask(x).getbbox() for x in C]
    chk(all(bbs), '④ 쓰러짐 칸마다 몸 있음')
    if all(bbs):
        h = [b[3] - b[1] for b in bbs]; chk(h[-1] < h[0] * .5 and all(h[i + 1] <= h[i] + 2 for i in range(5)), f'④ 점점 납작해짐 {h}')
        hs = [ImageStat.Stat(hole(x)).sum[0] / 255 if hole(x) else 0 for x in C[:3]]; chk(all(v > 500 for v in hs), f'④ 앞 3칸 구멍 남음(꽉 찬 원판 아님) {hs}')
        chk(all(abs(b[3] - 488) <= 6 for b in bbs), '④ 쓰러짐 발 줄 488±6', [b[3] for b in bbs])
js = open(os.path.join(R, '..', '..', '..', 'samong-boss-dots-r1464-data.js'), encoding='utf-8').read()
chk('"assets/r1464/b4-black-loop-boss/death_side6.webp"' in js, '④ 표에 검은 고리 death_side')
chk('b1-rival-superhuman/death_side12.webp' in js and 'b3-seventh-trumpet/idle_side4.webp' in js, '⑥ 회귀: 상대 초인 F1·일곱 번째 나팔 표 그대로')
print(json.dumps({'total': n, 'failed': n - ok}))
sys.exit(0 if ok == n else 1)
