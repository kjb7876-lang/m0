#!/usr/bin/env python3
"""R1674 길의 장치 그림 — 불빛이 있는 조형물 여덟 점의 '꺼진 뒤' 파생본.

장치를 풀면 불·수정·화면의 빛이 꺼진다. 원본에서 빛나는 색(정한 색상 범위의 선명하고 밝은 픽셀)만 식은 잿빛으로 낮추고,
화로는 그릇 위로 솟은 불꽃을 지우고, 불꽃에 가렸던 뒤쪽 테는 바로 옆 테를 이어 붙인다. 새로 그린 픽셀은 없고 원본은 그대로 둔다. 사용: python3 scripts/r1674-lights-out.py [출력 폴더]
"""
import colorsys
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'r96/runtime-text/assets'
SITE = ROOT / 'r96/hospital-three-pc/site/assets'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else SRC / 'r1674'
FIRE, COLD = (-.03, .15), (.42, .86)  # 색상(0~1): 불 주황·노랑, 수정 청록~보라
# 이름: (원본, 빛의 색상 범위, 선명도 문턱, 밝기 문턱, 식은 빛의 밝기)
ITEMS = {
    'pillar-out': ('world-r80/r80-018', FIRE, .62, .34, .16),
    'console-out': ('r1674/wall-console', COLD, .30, .24, .15),
    'anchor-out': ('props/v31238/memory-time-anchor', COLD, .30, .30, .22),
    'turret-out': ('world-r80/r80-035', COLD, .16, .32, .26),
    'obelisk-out': ('r1674/sand-obelisk', COLD, .30, .26, .17),
    'furnace-out': ('world-r80/r80-039', FIRE, .72, .62, .12),
    'signal-out': ('world-r80/r80-052', COLD, .38, .30, .13),
}


def ramp(v, lo, width):
    return max(0.0, min(1.0, (v - lo) / width))


def cool(im, hues, sat, val, ash):
    w, h = im.size
    px = im.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if not a:
                continue
            hue, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if hue > 1 + hues[0]:
                hue -= 1
            if not hues[0] <= hue <= hues[1]:
                # 빛의 한가운데는 거의 희다: 불·수정 곁의 흰 점도 함께 식힌다
                if not (v > .9 and s < sat):
                    continue
            k = ramp(s, sat - .12, .2) * ramp(v, val - .1, .22)
            if v > .9 and s < sat:
                k = max(k, .8)
            if k <= 0:
                continue
            t = ash * (.55 + .75 * v)
            cold = (t * 1.02, t, t * 1.02)
            px[x, y] = tuple(round(255 * (c * (1 - k) + d * k)) for c, d in zip((r / 255, g / 255, b / 255), cold)) + (a,)
    return im


def douse(im):
    """화로(512×494): 그릇 바깥 테 = 가운데 (256,202), 가로 206·세로 63 타원. 안쪽 테 = 가로 187·세로 55."""
    src = im.copy().load()
    px = im.load()
    cx, cy = 256, 202

    def edge(x, a, b):
        return cy - b * max(0.0, 1 - ((x - cx) / a) ** 2) ** .5

    def hot(p):
        hue, s, v = colorsys.rgb_to_hsv(*(c / 255 for c in p[:3]))
        return (hue < .16 or hue > .97) and s > .6 and v > .42

    for y in range(0, 262):
        for x in range(52, 460):
            r, g, b, a = src[x, y]
            top, rim = edge(x, 206, 63), edge(x, 187, 55)
            if 203 < x < 221 and 108 < y < top - 1 and a and max(r, g, b) - min(r, g, b) > .62 * max(r, g, b):  # 뒤 기둥에 묻은 불티
                px[x, y] = (0, 0, 0, 0)
                continue
            if y < top - 1:  # 그릇 위: 불꽃만 지우고 뒤쪽 기둥은 남긴다
                if a and 188 < x < 356 and not (x < 219 and y < 150 and not hot((r, g, b))) and not (x < 210 and y < 130):
                    px[x, y] = (0, 0, 0, 0)
                continue
            if y < rim + 1 and 184 < x < 358:  # 불꽃이 가렸던 뒤쪽 테: 왼쪽 테를 이어 붙인다
                u = 112 + (x - 184) % 70
                px[x, y] = src[u, min(261, round(y - top + edge(u, 206, 63)))]
                continue
            inside = ((x - cx) / 187) ** 2 + ((y - cy) / (55 if y < cy else 62)) ** 2 < 1
            if inside and a and not (y > 214 and abs(x - 258) < (y - 214) * .36 + 2):
                v = max(r, g, b) / 255
                t = .055 + .17 * min(v, .8) * (.75 if hot((r, g, b)) else 1)
                px[x, y] = (round(255 * t * 1.06), round(255 * t), round(255 * t * .97), a)
    return im


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (art, *how) in [*ITEMS.items(), ('brazier-out', ('world-r80/r80-022',))]:
        src = next(p for p in (SRC / f'{art}.webp', SITE / f'{art}.webp') if p.exists())
        im = Image.open(src).convert('RGBA')
        im = cool(im, *how) if how else douse(im)
        out = OUT / f'{name}.webp'
        im.save(out, quality=88, method=6, exact=False)
        print(name, im.size, out.stat().st_size)


if __name__ == '__main__':
    main()
