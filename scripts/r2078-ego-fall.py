#!/usr/bin/env python3
"""R2078 쓰러진 EGO 그림: 환도의 쓰러짐 시트(assets/r196/hwando/death-*.webp)를 EGO 빛깔(먹 옷, 언주 결, 금빛 끝)로 다시 물들인 파생본.
EGO 는 환도의 틀을 쓰는 영웅이라 몸·자세는 같고 옷 빛깔만 다르다. 원본은 읽기만 한다.
  python3 scripts/r2078-ego-fall.py [--sheet 미리보기.png]"""
import sys
from pathlib import Path
from PIL import Image
A = Path(__file__).resolve().parents[1] / 'r96/runtime-text/assets'
RAMP = [(0, (9, 7, 11)), (70, (26, 19, 27)), (130, (47, 25, 34)), (180, (96, 30, 39)), (225, (144, 48, 48)), (255, (206, 146, 112))]


def ramp(ch):
    out = []
    for v in range(256):
        for (a, p), (b, q) in zip(RAMP, RAMP[1:]):
            if a <= v <= b:
                out.append(round(p[ch] + (q[ch] - p[ch]) * (v - a) / (b - a)))
                break
    return out


def dye(path):
    im = Image.open(path).convert('RGBA')
    alpha = im.getchannel('A')
    grey = im.convert('L')
    # 밝은 옷이라 거의 모두 밝다 → 둘레보다 밝은 결만 언주·금빛으로 남도록 낮은 빛을 뺀다
    body = sorted(v for v, a in zip(grey.tobytes(), alpha.tobytes()) if a > 128)
    lo, hi = body[len(body) // 20], body[len(body) * 97 // 100]
    flat = grey.point([max(0, min(255, round(255 * (max(0, v - lo) / max(1, hi - lo)) ** 1.9))) for v in range(256)])
    out = Image.merge('RGBA', [flat.point(ramp(c)) for c in range(3)] + [alpha])
    return out


if __name__ == '__main__':
    done = []
    for d in ('s', 'se', 'e', 'ne', 'n'):
        im = dye(A / f'r196/hwando/death-{d}.webp')
        (A / 'r2078').mkdir(exist_ok=True)
        im.save(A / f'r2078/ego-death-{d}.webp', lossless=False, quality=90, alpha_quality=100, method=6)
        done.append((d, im))
    if '--sheet' in sys.argv:
        w, h = done[0][1].size
        o = Image.new('RGB', (w, h * 10), (74, 58, 84))
        for i, (d, im) in enumerate(done):
            src = Image.open(A / f'r196/hwando/death-{d}.webp').convert('RGBA')
            o.paste(src, (0, i * 2 * h), src)
            o.paste(im, (0, (i * 2 + 1) * h), im)
        o.save(sys.argv[sys.argv.index('--sheet') + 1])
    print('R2078', [f'ego-death-{d}.webp' for d, _ in done])
