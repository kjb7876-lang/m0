#!/usr/bin/env python3
# 환도 「묵월」 먹 초승달 시트 만들기: 도트가 그린 검풍 시트(assets/r590/hwando-q-wind-blade.webp, 256칸 6x4, 20칸 되풀이)의 모양 그대로
#  먹 몸 + 한지빛 얇은 테두리 + 뒤로 갈수록 마르는 결을 한 장에 미리 구워 둔다(hwando-ink-sweep.webp 와 같은 방식). 게임은 필터 없이 한 장만 그린다.
#  R1614(#1769 심사 권고): 테두리가 굵고 매끈해 오려 붙인 종이 같던 것 → 굵기가 들쭉날쭉하고 군데군데 끊긴 마른 붓 자국으로(초승달을 따라 길게 흐르는 결)
#  python3 -I r96/qa/r1589/make-ink-moon.py <검풍 시트> <나올 webp>
import math, random, sys
from PIL import Image, ImageFilter, ImageChops
src, out = sys.argv[1:3]
CELL, COLS, N = 256, 6, 20
X0, Y0, W, H = 100, 28, 132, 180          # 칸에서 남기는 자리(초승달 몸과 마르는 결)
S = Image.open(src).convert('RGBA'); sheet = Image.new('RGBA', (W*COLS, H*4), (0, 0, 0, 0))
def ramp(x, a, b): t = min(1, max(0, (x-a)/(b-a))); return t*t*(3-2*t)
fade = Image.new('L', (CELL, 1)); fade.putdata([int(255*ramp(x, 102, 158)) for x in range(CELL)]); fade = fade.resize((CELL, CELL))
edge = Image.new('L', (CELL, 1)); edge.putdata([int(255*ramp(x, 118, 176)) for x in range(CELL)]); edge = edge.resize((CELL, CELL))
# 마른 붓: 초승달의 둥근 가장자리를 따라 길고(각 9도·3.5도) 가로로 아주 가는(1.7점·1.1점) 결. 두 뿔로 갈수록 더 자주 끊긴다
CX, CY = X0+48, Y0+95; rnd = random.Random(1614); GRID = [[[rnd.random() for _ in range(64)] for _ in range(64)] for _ in range(2)]
def grain2(g, u, v): i, j = math.floor(u), math.floor(v); a, b = u-i, v-j; a, b = a*a*(3-2*a), b*b*(3-2*b); q = lambda x, y: GRID[g][y % 64][x % 64]; return (q(i, j)*(1-a)+q(i+1, j)*a)*(1-b)+(q(i, j+1)*(1-a)+q(i+1, j+1)*a)*b
def dry(x, y):
    t, r = math.degrees(math.atan2(y-CY, x-CX)), math.hypot(x-CX, y-CY); v = .62*grain2(0, t/9+20, r/1.7)+.38*grain2(1, t/3.5+30, r/1.1)
    k = .03+.97*ramp(v-.05*min(1, max(0, abs(t)-20)/50), .42, .52); return int(255*k*ramp(r, 50, 62))  # 안쪽 오목한 가장자리에는 두지 않는다(점점이 부스러기로 보임)
brush = Image.new('L', (CELL, CELL)); brush.putdata([dry(x, y) for y in range(CELL) for x in range(CELL)])
fat = Image.new('L', (CELL, CELL)); fat.putdata([int(255*ramp(grain2(1, math.degrees(math.atan2(y-CY, x-CX))/16+7, 3.5), .35, .70)) for y in range(CELL) for x in range(CELL)])
for i in range(N):
    c = S.crop(((i % COLS)*CELL, (i//COLS)*CELL, (i % COLS)*CELL+CELL, (i//COLS)*CELL+CELL)); r, g, b, a = c.split(); lum = Image.merge('RGB', (r, g, b)).convert('L')
    # 먹 몸: 옅은 안쪽도 먹으로 차게(알파를 끌어올림), 뒤쪽은 마른 결만 남게
    body = ImageChops.multiply(a.point(lambda v: min(255, int(max(0, v-18)*1.55))), fade)
    # 비백: 시트의 밝고 어두운 결을 먹의 옅고 짙은 결로(먹빛 9~70)
    soft = lum.filter(ImageFilter.GaussianBlur(5)); grain = ImageChops.subtract(soft, lum, 1, 128)
    ink = grain.point(lambda v: max(8, min(74, int(20+(v-128)*1.9))))
    # 한지빛 테두리: 몸보다 2~7점 넓게(굵기는 자리마다 다름), 마른 붓 결로 끊어서. 날아가는 쪽 가장자리는 또렷하고, 뒤로 갈수록 사라진다
    wide = body.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(.8)); thin = body.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.7))
    rim = ImageChops.multiply(ImageChops.multiply(Image.composite(wide, thin, fat), edge), brush)
    under = Image.merge('RGBA', (Image.new('L', a.size, 246), Image.new('L', a.size, 243), Image.new('L', a.size, 234), rim)); over = Image.merge('RGBA', (ink, ink, ink.point(lambda v: min(255, v+4)), body))
    cell = Image.alpha_composite(under, over).crop((X0, Y0, X0+W, Y0+H)); sheet.paste(cell, ((i % COLS)*W, (i//COLS)*H))
sheet.save(out, 'WEBP', quality=88, method=6, alpha_quality=92); print(sheet.size, 'pivot', (205-X0, 122-Y0))
