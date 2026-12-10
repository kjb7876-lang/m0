#!/usr/bin/env python3
"""R1464 QA 5차(12-10) 순찰자 S3 손질 검사(PIL 만).
 ① fx 발자국이 진하다: 정점 칸(8~11) 몸통 픽셀(알파>40) 평균 밝기 < 90(먹·핏빛) — Dots 원본은 옅은 흰 얼룩
 ② fx 알파 정점 ≤ .6(153), 0 아님(보임)
 ③ 표 scale 1.5
 ④ 시전 자세는 빼고 R380 기본 몸(QA 재심사: 원본에 열쇠 드는 칸 없음 → Dots 재요청)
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
chk('순찰자' not in D['cast'], '④ 시전 자세는 빼고 R380 기본 몸(QA 재심사 12-10: 열쇠 드는 칸 없음, Dots 재요청)', D['cast'].get('순찰자'))
chk(not os.path.exists(os.path.join(R, 'assets/r1464/s3-patroller-steps/cast/atk_side6.webp')), '④ 쓰지 않는 시전 시트 파일 없음')
chk(not D['fx']['코어 아래의 검은 뿌리'].get('scale') and not D['fx']['봉합부인'].get('scale'), '⑤ 회귀: S1·S2 그대로')
print(json.dumps({'total': n, 'failed': n - ok})); sys.exit(0 if ok == n else 1)
