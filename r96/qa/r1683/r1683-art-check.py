#!/usr/bin/env python3
"""R1683 맘몬의 금고 저울 두 장(PIL 만). 화면 검증은 아니다.
치기 전 = 한쪽으로 기울고 낮은 접시에만 동전이 수북, 친 뒤 = 수평이고 두 접시가 비고 동전은 바닥. 받침은 제자리여야 바뀔 때 튀지 않는다."""
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageStat

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'runtime-text/assets/r1683'
bad, n = 0, 0


def ok(name, passed, detail=''):
    global bad, n
    n += 1
    bad += not passed
    print(('PASS ' if passed else 'FAIL ') + name + ('' if passed else ' ' + str(detail)[:400]))


a, b = (Image.open(ART / f'{k}.webp').convert('RGBA') for k in ('scale-tilted', 'scale-spilled'))
W, H = a.size
ok('두 장의 도화지가 같다', a.size == b.size, (a.size, b.size))
ba, bb = (im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox() for im in (a, b))
ok('위아래 끝이 같다(바뀔 때 커지거나 내려앉지 않는다)', abs(ba[1] - bb[1]) <= 1 and abs(ba[3] - bb[3]) <= 1, (ba, bb))


def gold(im):
    """동전 빛: 놋쇠보다 훨씬 짙은 금빛"""
    r, g, b_, al = im.split()
    on = lambda c, v: c.point(lambda q: 255 if q > v else 0)
    return ImageChops.multiply(ImageChops.multiply(on(al, 200), on(r, 120)), on(ImageChops.subtract(r, b_), 95))


def share(m, box):
    x0, y0, x1, y1 = (round(v * k) for v, k in zip(box, (W, H, W, H)))
    return ImageStat.Stat(m.crop((x0, y0, x1, y1))).mean[0] / 255


ga, gb = gold(a), gold(b)
low, high, floor = (.62, .69, .90, .87), (.04, .42, .33, .58), (.05, .84, .95, .98)
ok('치기 전: 낮은 접시에 동전이 수북하다', share(ga, low) >= .28, share(ga, low))
ok('치기 전: 높은 접시는 비어 있다', share(ga, high) <= .03, share(ga, high))
ok('친 뒤: 두 접시가 모두 비었다', share(gb, (.04, .5, .33, .72)) <= .03 and share(gb, (.66, .5, .97, .76)) <= .05, (share(gb, (.04, .5, .33, .72)), share(gb, (.66, .5, .97, .76))))
ok('친 뒤: 동전은 바닥에 있고 앞보다 세 배 넘게 많다', share(gb, floor) >= max(.05, share(ga, (.05, .9, .6, .98)) * 3), (share(ga, floor), share(gb, floor)))
ok('발치의 한 닢은 두 장에 똑같이 있다', share(ga, (.2, .92, .32, .99)) > .2 and share(gb, (.2, .92, .32, .99)) > .2, (share(ga, (.2, .92, .32, .99)), share(gb, (.2, .92, .32, .99))))


def tips(im):
    """팔 양 끝(가장 왼쪽·오른쪽 고리)의 높이: 위쪽 절반에서 좌우 끝 10% 안의 가장 높은 점"""
    al = im.getchannel('A')
    out = []
    for x0, x1 in ((.12, .24), (.72, .88)):
        c = al.crop((round(x0 * W), 0, round(x1 * W), H)).point(lambda v: 255 if v > 90 else 0)
        out.append(c.getbbox()[1])
    return out


ta, tb = tips(a), tips(b)
ok('치기 전에는 한쪽으로 크게 기울어 있다', ta[1] - ta[0] >= H * .15, ta)
ok('친 뒤에는 수평이다', abs(tb[1] - tb[0]) <= H * .025, tb)
post = (round(.36 * W), round(.3 * H), round(.52 * W), round(.72 * H))
diff = ImageStat.Stat(ImageChops.difference(a.crop(post).convert('RGB'), b.crop(post).convert('RGB')).convert('L')).mean[0]
ok('기둥은 한 점도 움직이지 않는다', diff <= 4, diff)


def loose(im):
    """몸에서 떨어진 덩어리 [점 수, 가장 아래 높이]. 접시를 매단 사슬은 원래 그림에서도 고리마다 끊겨 있다"""
    al = im.getchannel('A').tobytes()
    seen, out = bytearray(W * H), []
    for s in range(W * H):
        if seen[s] or al[s] <= 40:
            continue
        seen[s], stack, k, foot = 1, [s], 0, 0
        while stack:
            i = stack.pop()
            k += 1
            x, y = i % W, i // W
            foot = max(foot, y)
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1), (x - 1, y - 1), (x + 1, y + 1), (x - 1, y + 1), (x + 1, y - 1)):
                j = ny * W + nx
                if 0 <= nx < W and 0 <= ny < H and not seen[j] and al[j] > 40:
                    seen[j] = 1
                    stack.append(j)
        out.append((k, foot / H))
    return sorted(out)


for k, im in (('치기 전', a), ('친 뒤', b)):
    blobs = loose(im)
    crumbs = [v for v in blobs if v[0] < 12 or v[0] < 150 and v[1] > .58]
    ok(f'{k}: 떠 있는 부스러기가 없다', not crumbs, crumbs)
    rim = [im.getpixel((x, y))[3] for x in range(W) for y in (0, H - 1)] + [im.getpixel((x, y))[3] for y in range(H) for x in (0, W - 1)]
    ok(f'{k}: 도화지 끝에서 잘리지 않는다', max(rim) == 0, max(rim))
print(f'R1683 art {n - bad}/{n} 통과')
sys.exit(bool(bad))
