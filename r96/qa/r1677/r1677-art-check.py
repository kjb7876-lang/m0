#!/usr/bin/env python3
"""R1677 꿈의 길 장치 그림 검사 (PIL 만 씀). 앞뒤 그림이 있고, 크기가 맞고, 눈에 띄게 다르고, 떨어진 점·잘린 가장자리가 없는지 본다."""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageStat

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


ok('장치 25곳', len(rows) == 25, len(rows))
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
