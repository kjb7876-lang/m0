# R1463 TS-03 경비원(TS-04~ 는 Dots 11시트 전부 — 걷기 Gemini 부분 건너뜀, --imp 로 fx 터지는 칸): Dots 8시트(이미 512칸·발 줄 488) + 사용자 Gemini 걷기 3장(초록 배경)을 한 몸 키로 합친다.
#  걷기는 r1463-ts-apply.py 의 키 빼기·칸 나누기·몸 맞춤을 그대로 쓰고, 몸 키는 Dots 대기 시트의 키(꼭대기~발 줄)에 맞춘다.
#  Dots skill_fx8 은 알파 최대 76 이라 게임에서 안 보임 → ≤8 지우고 ×K(터지는 칸 ×KI, 255 상한). 걷기에는 walkbob(QA 12-10)·clean8.
#  python3 scripts/r1463-ts03-merge.py <src(TS-03, dots/ 하위 폴더 포함)> <out png 폴더> [--apply <webp 폴더>]
import importlib.util, os, sys, math, statistics, json
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location('ta', os.path.join(here, 'r1463-ts-apply.py')); ta = importlib.util.module_from_spec(sp); sp.loader.exec_module(ta)
src, out = sys.argv[1], sys.argv[2]; ap = sys.argv[sys.argv.index('--apply') + 1] if '--apply' in sys.argv else None
K, KI = 2.4, 3.2; IMP = tuple(int(x) for x in sys.argv[sys.argv.index('--imp') + 1].split(',')) if '--imp' in sys.argv else (3, 4)
DOTSWALK = os.path.exists(os.path.join(src, 'dots', 'walk_side6.png'))  # TS-04~ 는 Dots 가 걷기까지 다 그림 → Gemini 걷기·색 맞춤·walkbob 건너뜀
os.makedirs(out, exist_ok=True); rep = {}
def height(path):
    a = np.array(Image.open(path).convert('RGBA'))[..., 3]; hs = []
    for i in range(a.shape[1] // 512):
        ys = np.nonzero((a[:, i * 512:(i + 1) * 512] > 40).sum(1) >= 3)[0]; hs.append(int(ys[-1]) + 1 - int(ys[0]))
    return statistics.median(hs)
T = height(os.path.join(src, 'dots', 'idle_side4.png')); rep['T'] = T
sheets = {}
for sk, n in (() if DOTSWALK else (('walk_side', 6), ('walk_up', 4), ('walk_down', 4))):
    cells, wm = ta.load(os.path.join(src, f'{sk}{n}.png'), n, 'green'); cells = [ta.clean(c, .006) for c in cells]
    M = [ta.measure(c) for c in cells]; mf = statistics.median([m['foot'] for m in M])
    for m in M:
        if abs(m['foot'] - mf) > 14 * cells[0].shape[0] / ta.CELL: m['foot'] = mf
    s = T / statistics.median([m['h'] for m in M]); ax = statistics.median([m['fx'] for m in M])
    imgs = [ta.place(c, m, s, ax) for c, m in zip(cells, M)]
    DY = [0, -4, -7, -8, -6, -3] if n == 6 else [int(round(-4 + 4 * math.cos(2 * math.pi * k / n))) for k in range(n)]; bob = []
    for i, c in enumerate(imgs):  # walkbob 진폭 7
        bb = c.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox(); ys = bb[1] + int((bb[3] - bb[1]) * .55); yb = bb[3]; ph = math.sin(2 * math.pi * i / n)
        cell = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
        for y in range(512):
            t = 0 if y < ys else (y - ys) / max(1, yb - ys); yy = y + DY[i % len(DY)]
            if 0 <= yy < 512: cell.paste(c.crop((0, y, 512, y + 1)), (int(round(7 * ph * t * t)), yy))
        bob.append(cell)
    sheets[sk] = bob; rep[sk] = {'scale': round(s, 4), 'watermark_px': wm}
for f in sorted(x for x in os.listdir(os.path.join(src, 'dots')) if x.endswith('.png')):
    im = Image.open(os.path.join(src, 'dots', f)).convert('RGBA'); n = im.width // 512; sk = f[:-4].rstrip('0123456789')
    cs = [im.crop((i * 512, 0, i * 512 + 512, 512)) for i in range(n)]
    if sk == 'skill_fx':
        cs = [(lambda c, k: (c.putalpha(c.getchannel('A').point(lambda v: 0 if v <= 8 else min(255, int(v * k)))), c)[1])(c, KI if i in IMP else K) for i, c in enumerate(cs)]
        rep['fx'] = {'K': K, 'KI': KI, 'imp': IMP}
    sheets[sk] = cs
# QA 12-11: Gemini 걷기 색이 더 푸르고 대비가 셈 → Dots 대기 0칸 몸(알파>200)의 채널별 평균·표준편차에 맞춤, 몸 키는 대기와 ±2% 안
ref = np.array(sheets['idle_side'][0]).astype(float); rm = ref[..., 3] > 200; RM = [ref[..., k][rm].mean() for k in range(3)]; RS = [ref[..., k][rm].std() for k in range(3)]
def bodyh(c):
    a = np.array(c)[..., 3]; ys = np.nonzero((a > 40).sum(1) >= 3)[0]; return int(ys[-1]) + 1 - int(ys[0])
H0 = statistics.median([bodyh(c) for c in sheets['idle_side']])
for sk in (() if DOTSWALK else ('walk_side', 'walk_up', 'walk_down')):
    arr = [np.array(c).astype(float) for c in sheets[sk]]; m = np.concatenate([a[..., 3].ravel() > 200 for a in arr])
    for k in range(3):
        v = np.concatenate([a[..., k].ravel() for a in arr])[m]; mu, sd = v.mean(), max(1, v.std())
        for a in arr: a[..., k] = np.clip((a[..., k] - mu) / sd * RS[k] + RM[k], 0, 255)
    sheets[sk] = [Image.fromarray(a.astype(np.uint8), 'RGBA') for a in arr]
    r = statistics.median([bodyh(c) for c in sheets[sk]]) / H0
    if abs(r - 1) > .02:  # 발 줄(488) 기준으로 다시 크기
        f = 1 / r; out = []
        for c in sheets[sk]:
            big = c.resize((round(512 * f), round(512 * f)), Image.LANCZOS); cell = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); cell.paste(big, (round(256 - 256 * f), round(488 - 488 * f)), big); out.append(cell)
        sheets[sk] = out
    rep.setdefault('match', {})[sk] = {'h_ratio_before': round(r, 3), 'h_ratio_after': round(statistics.median([bodyh(c) for c in sheets[sk]]) / H0, 3)}
# QA 12-11: fx 회갈색이 탑 바닥에 묻힘 → 먹 그림자 테(S12·S18 방식: 알파 넓혀 흐린 검은 테를 그림 뒤에)
from PIL import ImageFilter
fx = []
for c in sheets['skill_fx']:
    a = c.getchannel('A').filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(min(255, v * 1.1)))
    ink = Image.new('RGBA', (512, 512), (16, 12, 14, 0)); ink.putalpha(a); g = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); g.alpha_composite(ink); g.alpha_composite(c); fx.append(g)
sheets['skill_fx'] = fx; rep['fx']['ink'] = 'max9·blur5·×1.1'
for sk in sheets: sheets[sk] = [(lambda c: (c.putalpha(c.getchannel('A').point(lambda v: 0 if v <= 8 else v)), c)[1])(c.copy()) for c in sheets[sk]]
for sk, imgs in sheets.items():
    n = len(imgs); sh = Image.new('RGBA', (512 * n, 512), (0, 0, 0, 0))
    for i, c in enumerate(imgs): sh.paste(c, (i * 512, 0))
    sh.save(os.path.join(out, f'{sk}{n}.png'))
    if ap: os.makedirs(ap, exist_ok=True); sh.save(os.path.join(ap, f'{sk}{n}.webp'), 'WEBP', quality=88, method=6)
sheets['idle_side'][0].save(os.path.join(out, 'body.png'))
if ap: sheets['idle_side'][0].save(os.path.join(ap, 'body.webp'), 'WEBP', quality=88, method=6)
json.dump(rep, open(os.path.join(out, 'report.json'), 'w'), ensure_ascii=False, indent=1); print(json.dumps(rep, ensure_ascii=False))
