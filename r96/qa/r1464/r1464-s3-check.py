#!/usr/bin/env python3
"""R1464 QA 5차(12-10) 순찰자 S3 손질 검사(PIL 만).
 ① fx 발자국이 진하다: 정점 칸(8~11) 몸통 픽셀(알파>40) 평균 밝기 < 90(먹·핏빛) — Dots 원본은 옅은 흰 얼룩
 ② fx 알파 정점 ≤ .6(153), 0 아님(보임)
 ③ 표 scale 1.5
 ④ 시전 6칸: 정점(열쇠 흔들기 칸)이 두 칸 이상 머묾 + 그중 한 칸은 1.04배 이상 큼, 발 줄 488±6
 ⑤ 회귀: S1·S2 fx 는 손대지 않음(표 scale 없음)
"""
import os, sys, json
from PIL import Image, ImageStat, ImageChops
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'runtime-text')
n = ok = 0
def chk(c, m, d=''):
    global n, ok
    n += 1; ok += bool(c); print(('ok ' if c else 'FAIL ') + m, '' if c else d)
fx = Image.open(os.path.join(R, 'assets/r1464/fx/s3-patroller-steps-fx24.webp')).convert('RGBA')
cells = [fx.crop(((i % 6) * 256, (i // 6) * 256, (i % 6) * 256 + 256, (i // 6) * 256 + 256)) for i in range(24)]
lum = []
for i in range(8, 12):
    c = cells[i]; m = c.split()[3].point(lambda v: 255 if v > 40 else 0)
    if m.getbbox(): lum.append(ImageStat.Stat(c.convert('L'), m).mean[0])
chk(lum and max(lum) < 90, f'① 정점 발자국 진함(밝기 {[round(x) for x in lum]} < 90)')
amax = fx.split()[3].getextrema()[1]; chk(60 < amax <= 153, f'② 알파 정점 {amax} ≤ 153')
js = open(os.path.join(R, 'samong-boss-dots-r1464-data.js'), encoding='utf-8').read()
D = json.loads(js[js.index('const D=') + 8:js.index(';const T=')])
chk(D['fx']['순찰자'].get('scale') == 1.5, '③ 표 scale 1.5', D['fx']['순찰자'])
cs = Image.open(os.path.join(R, D['cast']['순찰자']['path'])).convert('RGBA')
C = [cs.crop((i * 512, 0, i * 512 + 512, 512)) for i in range(6)]
def bb(c): return c.split()[3].point(lambda v: 255 if v > 60 else 0).getbbox()
H = [bb(c)[3] - bb(c)[1] for c in C]; W = [bb(c)[2] - bb(c)[0] for c in C]
same = [i for i in range(1, 6) if ImageStat.Stat(ImageChops.difference(C[i].split()[3], C[i - 1].split()[3])).mean[0] < 3 or (W[i] >= 170 and W[i - 1] >= 170)]
chk(sum(1 for w in W if w >= 170) >= 2, f'④ 열쇠 흔들기 칸(넓이 ≥170) 두 칸 이상 {W}')
chk(max(H) >= min(H) * 1.04, f'④ 정점 칸 1.04배 이상 {H}')
chk(all(abs(bb(c)[3] - 488) <= 6 for c in C), '④ 발 줄 488±6', [bb(c)[3] for c in C])
chk(not D['fx']['코어 아래의 검은 뿌리'].get('scale') and not D['fx']['봉합부인'].get('scale'), '⑤ 회귀: S1·S2 그대로')
print(json.dumps({'total': n, 'failed': n - ok})); sys.exit(0 if ok == n else 1)
