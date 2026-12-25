#!/usr/bin/env python3
# 환도 「묵월」 먹 초승달 시트 만들기: 도트가 그린 검풍 시트(assets/r590/hwando-q-wind-blade.webp, 256칸 6x4, 20칸 되풀이)의 모양 그대로
#  먹 몸 + 한지빛 얇은 테두리 + 뒤로 갈수록 마르는 결을 한 장에 미리 구워 둔다(hwando-ink-sweep.webp 와 같은 방식). 게임은 필터 없이 한 장만 그린다.
#  python3 -I r96/qa/r1589/make-ink-moon.py <검풍 시트> <나올 webp>
import sys
from PIL import Image, ImageFilter, ImageChops
src, out = sys.argv[1:3]
CELL, COLS, N = 256, 6, 20
X0, Y0, W, H = 100, 28, 132, 180          # 칸에서 남기는 자리(초승달 몸과 마르는 결)
S = Image.open(src).convert('RGBA'); sheet = Image.new('RGBA', (W*COLS, H*4), (0, 0, 0, 0))
def ramp(x, a, b): t = min(1, max(0, (x-a)/(b-a))); return t*t*(3-2*t)
fade = Image.new('L', (CELL, 1)); fade.putdata([int(255*ramp(x, 102, 158)) for x in range(CELL)]); fade = fade.resize((CELL, CELL))
edge = Image.new('L', (CELL, 1)); edge.putdata([int(255*ramp(x, 118, 176)) for x in range(CELL)]); edge = edge.resize((CELL, CELL))
for i in range(N):
    c = S.crop(((i % COLS)*CELL, (i//COLS)*CELL, (i % COLS)*CELL+CELL, (i//COLS)*CELL+CELL)); r, g, b, a = c.split(); lum = Image.merge('RGB', (r, g, b)).convert('L')
    # 먹 몸: 옅은 안쪽도 먹으로 차게(알파를 끌어올림), 뒤쪽은 마른 결만 남게
    body = ImageChops.multiply(a.point(lambda v: min(255, int(max(0, v-18)*1.55))), fade)
    # 비백: 시트의 밝고 어두운 결을 먹의 옅고 짙은 결로(먹빛 9~70)
    soft = lum.filter(ImageFilter.GaussianBlur(5)); grain = ImageChops.subtract(soft, lum, 1, 128)
    ink = grain.point(lambda v: max(8, min(74, int(20+(v-128)*1.9))))
    # 한지빛 테두리: 몸보다 4점 넓게. 날아가는 쪽 가장자리는 또렷하고, 뒤로 갈수록 사라진다
    wide = body.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.1)); rim = ImageChops.multiply(wide, edge)
    under = Image.merge('RGBA', (Image.new('L', a.size, 246), Image.new('L', a.size, 243), Image.new('L', a.size, 234), rim)); over = Image.merge('RGBA', (ink, ink, ink.point(lambda v: min(255, v+4)), body))
    cell = Image.alpha_composite(under, over).crop((X0, Y0, X0+W, Y0+H)); sheet.paste(cell, ((i % COLS)*W, (i//COLS)*H))
sheet.save(out, 'WEBP', quality=88, method=6, alpha_quality=92); print(sheet.size, 'pivot', (205-X0, 122-Y0))
