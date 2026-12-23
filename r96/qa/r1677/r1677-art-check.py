#!/usr/bin/env python3
"""R1677 꿈의 길 장치 그림 검사 (PIL 만 씀). 앞뒤 그림이 있고, 크기가 맞고, 눈에 띄게 다르고, 떨어진 점·잘린 가장자리가 없는지 본다."""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parents[3]
TEXT, SITE = ROOT / 'r96/runtime-text/assets', ROOT / 'r96/hospital-three-pc/site/assets'
JS = """const w={};new Function('window',require('fs').readFileSync('r96/client-source/dream-score-r1677-data.js','utf8'))(w);
console.log(JSON.stringify(Object.entries(w.__STORYWORLD_DREAM_SCORE_R1677__.nodes)));"""
rows = json.loads(subprocess.check_output(['node', '-e', JS], cwd=ROOT))
passed, failed = 0, []


def ok(name, cond, note=''):
    global passed
    if cond:
        passed += 1
    else:
        failed.append(name)
        print('FAIL', name, note)


def find(path):
    p = path.removeprefix('assets/')
    return next((q for q in (TEXT / p, SITE / p) if q.is_file()), None)


def parts(im):
    """이어진 덩어리의 픽셀 수(옅은 번짐 제외), 큰 것부터."""
    w, h = im.size
    a = im.getchannel('A').tobytes()
    seen, out = bytearray(w * h), []
    for s in range(w * h):
        if seen[s] or a[s] <= 40:
            continue
        seen[s], stack, n = 1, [s], 0
        while stack:
            i = stack.pop()
            n += 1
            x, y = i % w, i // w
            for nx in range(max(0, x - 1), min(w, x + 2)):
                for ny in range(max(0, y - 1), min(h, y + 2)):
                    j = ny * w + nx
                    if not seen[j] and a[j] > 40:
                        seen[j] = 1
                        stack.append(j)
        out.append(n)
    return sorted(out, reverse=True)


def edge(im):
    """그림판 왼쪽·오른쪽·위 끝에서 잘린 픽셀 수(진한 것만)."""
    a = im.getchannel('A')
    w, h = im.size
    return sum(sum(a.crop(b).histogram()[128:]) for b in ((0, 0, 1, h), (w - 1, 0, w, h), (0, 0, w, 1)))


def onto(im, size):
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    out.paste(im, ((size[0] - im.width) // 2, 0))
    return out


ok('장치 24곳', len(rows) == 24, len(rows))
for zone, n in rows:
    src, dst = find(n['before']), find(n['after'])
    ok(f'{zone} {n["act"]}: 앞뒤 그림 파일', bool(src and dst) and src != dst, (n['before'], n['after']))
    if not src or not dst:
        continue
    a, b = Image.open(src).convert('RGBA'), Image.open(dst).convert('RGBA')
    ok(f'{zone} 바뀔 때 커지거나 튀지 않는다(키가 같다)', a.height == b.height, (a.size, b.size))
    size = (max(a.width, b.width), max(a.height, b.height))
    p, q = onto(a, size), onto(b, size)
    seen = ImageChops.lighter(p.getchannel('A'), q.getchannel('A')).point(lambda v: 255 if v > 60 else 0)
    base = Image.new('RGBA', size, (92, 88, 96, 255))
    diff = ImageChops.difference(Image.alpha_composite(base, p).convert('RGB'), Image.alpha_composite(base, q).convert('RGB')).convert('L')
    share = sum(ImageChops.multiply(diff, seen).histogram()[24:]) / max(1, ImageStat.Stat(seen).sum[0] / 255)
    ok(f'{zone} {n["act"]}: 앞뒤가 눈에 띄게 다르다(6% 이상)', share >= .06, f'{share:.3f}')

# ── 7분야 심사 권고(12-23): 혼자 뜨는 밝기, 바닥에 안 붙은 물건, 바닥에 묻히는 윤곽 ──
node = dict(rows)


def stat(im, mask=None):
    """불투명한 곳의 평균 밝기와 채도(0~255)."""
    m = (mask or im.getchannel('A')).point(lambda v: 255 if v > 128 else 0)
    hsv = im.convert('RGB').convert('HSV')
    return ImageStat.Stat(hsv.getchannel('V'), m).mean[0], ImageStat.Stat(hsv.getchannel('S'), m).mean[0]


def rim_of(im):
    """몸 바깥 테두리 4픽셀 띠."""
    a = im.getchannel('A').point(lambda v: 255 if v > 128 else 0)
    return ImageChops.subtract(a, a.filter(ImageFilter.MinFilter(9)))


def stands(im, need):
    """맨 아래 14%에서 물건이 차지하는 너비가 전체 너비의 need 배를 넘는다(받침이나 물 자국이 바닥에 닿는다)."""
    a = im.getchannel('A').point(lambda v: 255 if v > 60 else 0)
    low = a.crop((0, round(im.height * .86), im.width, im.height)).getbbox()
    full = a.getbbox()
    return bool(low) and (low[2] - low[0]) / (full[2] - full[0]) >= need


def was(p):
    return Image.open(find('assets/' + p + '.webp')).convert('RGBA')


for k in ('before', 'after'):
    im = Image.open(find(node['S04-3'][k])).convert('RGBA')
    (v, s), (v0, s0) = stat(im), stat(was('r106/drive/mannequin-eating-1'))
    ok(f'S04-3 의자 인형({k}): 밝기와 채도가 원래보다 20~32% 낮다', .68 <= v / v0 <= .8 and .68 <= s / s0 <= .82, (round(v / v0, 2), round(s / s0, 2)))
    ok(f'RF-2 이름 적는 책({k}): 받침이 바닥에 선다', stands(Image.open(find(node['RF-2'][k])).convert('RGBA'), .6))
    ok(f'RD-3 수련({k}): 물 자국이 바닥에 깔린다', stands(Image.open(find(node['RD-3'][k])).convert('RGBA'), .6))
p0, p1 = was('r129/props/pylon'), Image.open(find(node['S06-8']['before'])).convert('RGBA')
r0, r1 = stat(p0, rim_of(p0))[0], stat(p1, rim_of(p1))[0]
ok('S06-8 중계기(쓰기 전): 윤곽이 원래보다 1.4배 넘게 밝고 하얗게 타지는 않는다', 1.4 <= r1 / r0 <= 2.4 and r1 <= 190, (round(r0), round(r1)))

files = sorted((TEXT / 'r1677').glob('*.webp'))
used = {Path(p).name for _, n in rows for p in (n['before'], n['after']) if '/r1677/' in p}
ok('만든 그림은 모두 쓰인다', {f.name for f in files} == used, {f.name for f in files} ^ used)
for f in files:
    im = Image.open(f).convert('RGBA')
    p = parts(im)
    ok(f'{f.name} 떨어진 점이 없다(40픽셀 미만 조각 없음)', all(n >= 40 for n in p), p[-6:])
    ok(f'{f.name} 왼쪽·오른쪽·위에서 잘리지 않았다', edge(im) <= 12, edge(im))
    ok(f'{f.name} 60KB 아래', f.stat().st_size < 60_000, f.stat().st_size)
print(json.dumps({'passed': passed, 'failed': len(failed)}, ensure_ascii=False))
sys.exit(bool(failed))
