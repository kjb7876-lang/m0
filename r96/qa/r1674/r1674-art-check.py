#!/usr/bin/env python3
"""R1674 길의 장치 그림 검사 (PIL 만 씀).

7분야 심사 12-23(8.30) 지적: ① 42곳 모두 '쓴 뒤' 그림이 할 일의 결과를 보여 줄 것(닫힌 관, 끊긴 사슬, 잘린 뿌리·전선 …)
② 그림에 떨어진 점·얼룩·점선·남은 불빛이 없을 것 ③ 그림 한가운데가 물건 한가운데일 것.
"""
import colorsys
import json
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parents[3]
TEXT, SITE = ROOT / 'r96/runtime-text/assets', ROOT / 'r96/hospital-three-pc/site/assets'
JS = r"""
const fs=require('fs'),vm=require('vm');const w={};const read=f=>fs.readFileSync('r96/client-source/'+f,'utf8');
new Function('window',read('region-score-r1670-data.js'))(w);const Z=w.__STORYWORLD_REGION_SCORE_R1670__.zones;
const m=read('map-node-r1674.js').match(/AFTER=Object\.freeze\((\{[^}]*\})\)/);const A=vm.runInNewContext('('+m[1]+')');
console.log(JSON.stringify(Object.entries(Z).filter(([,z])=>z.node).map(([k,z])=>[k,z.node.art,A[k]||null,z.node.act])));
"""
rows = json.loads(subprocess.check_output(['node', '-e', JS], cwd=ROOT))
passed, failed = 0, []


def ok(name, cond, note=''):
    global passed
    if cond:
        passed += 1
    else:
        failed.append(name)
        print('FAIL', name, note)


def find(art):
    return next((p for p in (TEXT / f'{art}.webp', SITE / f'{art}.webp') if p.is_file()), None)


def parts(im):
    """이어진 덩어리마다 픽셀 수(옅은 번짐 제외), 큰 것부터."""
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
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1), (x - 1, y - 1), (x + 1, y + 1), (x - 1, y + 1), (x + 1, y - 1)):
                j = ny * w + nx
                if 0 <= nx < w and 0 <= ny < h and not seen[j] and a[j] > 40:
                    seen[j] = 1
                    stack.append(j)
        out.append(n)
    return sorted(out, reverse=True)


def lit(im, hues, sat=.55, val=.5):
    """불빛 픽셀 수: 정한 색상 범위에서 선명하고 밝은 것."""
    n = 0
    for r, g, b, a in zip(*[iter(im.tobytes())] * 4):
        if a < 128:
            continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        n += s > sat and v > val and any(lo <= h <= hi for lo, hi in hues)
    return n


def dots(im):
    """둘레보다 갑자기 밝은 외톨이 픽셀 수(점선·깨진 경계)."""
    base = Image.new('RGBA', im.size, (60, 58, 62, 255))
    g = Image.alpha_composite(base, im).convert('L')
    d = ImageChops.subtract(g, g.filter(ImageFilter.MedianFilter(3)))
    return sum(d.histogram()[46:])


def onto(im, size):
    """가로만 넓힌 그림과 겹쳐 볼 수 있게 가운데에 놓는다."""
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    out.paste(im, ((size[0] - im.width) // 2, 0))
    return out


FIRE, COLD, RED = ((0, .15), (.97, 1)), ((.42, .86),), ((0, .06), (.94, 1))
# 불이 꺼져야 하는 곳: 남은 불빛이 원래의 3% 이하
DARK = {'dist05': FIRE, 'dist06': FIRE, 'ep1b07': FIRE, 'u201': FIRE, 'u202': COLD, 'u203': COLD, 'kair04': COLD, 'kair06': COLD,
        'kair07': FIRE, 'kair08': FIRE, 'kair09': COLD, 'kair10': RED, 'cult06': FIRE, 'cult03': RED}
# 켜져야 하는 곳: 쓴 뒤에 불빛이 늘어난다
LIT = {'kair01': COLD, 'murder01': RED, 'murder02': COLD, 'murder04': FIRE}
# 끊기·베기·부수기: 몸이 둘 이상의 큰 조각(가장 큰 조각의 8% 이상)으로 나뉜다
SPLIT = {'dist00': 2, 'ep1a11': 2, 'cult05': 2, 'ep1b09': 1}

ok('장치가 있는 지역은 42곳', len(rows) == 42, len(rows))
for zone, art, after, act in rows:
    ok(f'{zone} {act}: 쓴 뒤 그림이 있다', bool(after))
    src = find(art)
    ok(f'{zone} 쓰기 전 그림 파일', src is not None, art)
    if not after or not src:
        continue
    dst = find(after if '/' in after else 'r1674/' + after)
    ok(f'{zone} 쓴 뒤 그림 파일', dst is not None, after)
    if not dst:
        continue
    a, b = Image.open(src).convert('RGBA'), Image.open(dst).convert('RGBA')
    ok(f'{zone} 키가 같아 바뀔 때 커지거나 튀지 않는다', a.height == b.height and b.width >= a.width and (b.width - a.width) % 2 == 0, (a.size, b.size))
    if a.height != b.height or b.width < a.width:
        continue
    wide = onto(a, b.size)
    seen = ImageChops.lighter(wide.getchannel('A'), b.getchannel('A')).point(lambda v: 255 if v > 60 else 0)
    base = Image.new('RGBA', b.size, (92, 88, 96, 255))
    diff = ImageChops.difference(Image.alpha_composite(base, wide).convert('RGB'), Image.alpha_composite(base, b).convert('RGB')).convert('L')
    share = sum(ImageChops.multiply(diff, seen).histogram()[24:]) / max(1, ImageStat.Stat(seen).sum[0] / 255)
    ok(f'{zone} {act}: 앞뒤가 눈에 띄게 다르다(5% 이상)', share >= .05, f'{share:.3f}')
    if zone in DARK:
        x, y = lit(a, DARK[zone]), lit(b, DARK[zone])
        ok(f'{zone} 불빛이 꺼졌다', y <= max(6, x * .03), (x, y))
    if zone in LIT:
        x, y = lit(a, LIT[zone]), lit(b, LIT[zone])
        ok(f'{zone} 불빛이 켜졌다', y >= x + 120, (x, y))
    if zone in SPLIT:
        p, q = parts(a), parts(b)
        ok(f'{zone} {act}: 조각이 나뉘었다', sum(n >= q[0] * .08 for n in q) >= SPLIT[zone] and len([n for n in q if n >= 200]) >= len([n for n in p if n >= 200]), q[:4])
    ok(f'{zone} 점선·깨진 경계가 늘지 않는다', dots(b) <= dots(a) * 1.25 + 60, (dots(a), dots(b)))

for f in sorted((TEXT / 'r1674').glob('*.webp')):
    im = Image.open(f).convert('RGBA')
    p = parts(im)
    ok(f'{f.name} 떨어진 점이 없다(12픽셀 미만 조각)', not [n for n in p if n < 12], p[-6:])
    x0, _, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    ok(f'{f.name} 물건이 그림 가운데 있다', abs((x0 + x1) / 2 - im.width / 2) <= im.width * .09, (x0, x1, im.width))
    ok(f'{f.name} 바닥이 그림 아래 끝에 닿는다', im.height - y1 <= im.height * .06, (y1, im.height))
    ok(f'{f.name} 크기 상한 130KB', f.stat().st_size <= 130_000, f.stat().st_size)
print(json.dumps({'passed': passed, 'failed': len(failed)}, ensure_ascii=False))
sys.exit(1 if failed else 0)
