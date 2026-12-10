#!/usr/bin/env python3
"""R1464 QA 5차(12-10) 순찰자 S3 손질 검사(PIL 만).
 ① fx 발자국이 진하다: 정점 칸(8~11) 몸통 픽셀(알파>40) 평균 밝기 < 90(먹·핏빛) — Dots 원본은 옅은 흰 얼룩
 ② fx 알파 정점 ≤ .6(153), 0 아님(보임)
 ③ 표 scale 1.5
 ④ 시전 자세 = Dots r2(12-10 14:16Z, 열쇠 꾸러미 드는 6칸): 시트 3072×512, 3~4칸에서 오른손이 어깨까지 올라감(손 쪽 픽셀 높이), 몸 키 vis 표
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
C = D['cast'].get('순찰자') or {}
cp = os.path.join(R, C.get('path', 'x'))
chk(C.get('path') == 'assets/r1464/s3-patroller-steps/cast/atk_side6.webp' and os.path.exists(cp), '④ 시전 시트 표·파일', C)
if os.path.exists(cp):
    im = Image.open(cp).convert('RGBA'); chk(im.size == (3072, 512) and C.get('n') == 6, f'④ 시전 시트 크기 {im.size}·6칸')
    def lx(k, y):
        a_ = im.crop((k * 512, y, k * 512 + 512, y + 20)).split()[3].point(lambda v: 255 if v > 60 else 0); bb = a_.getbbox(); return bb[0] if bb else 999
    hip = [lx(k, 250) for k in range(6)]; sh = [lx(k, 190) for k in range(6)]
    chk(min(hip[2], hip[3]) > max(hip[0], hip[5]) + 25, f'④ 3~4칸 오른손이 엉덩이 옆에서 떠남(y250 왼끝 {hip})')
    chk(max(sh[2], sh[3]) + 12 < min(sh[0], sh[5]), f'④ 3~4칸 열쇠 꾸러미가 어깨 높이에서 앞으로(y190 왼끝 {sh})')
    chk(100 < C.get('vis', 0) < 600, f"④ 몸 키 vis {C.get('vis')}")
chk(not D['fx']['코어 아래의 검은 뿌리'].get('scale') and not D['fx']['봉합부인'].get('scale'), '⑤ 회귀: S1·S2 그대로')
print(json.dumps({'total': n, 'failed': n - ok})); sys.exit(0 if ok == n else 1)
