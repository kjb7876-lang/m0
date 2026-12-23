#!/usr/bin/env python3
"""R1674 길의 장치 그림 — v290 조형물 세 점의 잘린 꼭대기를 이어 붙이고, 아래에 남은 옆 그림 조각을 지운다.

원본 묶음을 512칸으로 자를 때 꼭대기 몇 줄이 바로 위 칸 그림의 맨 아래에 남았다. 이웃한 줄의 폭이 그대로 이어지므로
(제어반 맨 아랫줄 36 → 오벨리스크 첫 줄 38, 부서진 문 94 → 봉인 기둥 96) 그 줄들을 원래 자리로 되돌린다.
새로 그린 픽셀은 없다. 원본(assets/props/v290)은 그대로 두고 파생본만 만든다. 사용: python3 scripts/r1674-rejoin-props.py
"""
import sys
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'r96/hospital-three-pc/site/assets/props/v290'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'r96/runtime-text/assets/r1674'
SOLID = 24  # 이보다 옅은 픽셀은 가장자리 번짐으로 본다


def parts(im):
    """이어진 덩어리마다 (픽셀 수, 맨 윗줄, 맨 아랫줄, 픽셀 목록)."""
    w, h = im.size
    alpha = im.getchannel('A').tobytes()
    seen = bytearray(w * h)
    out = []
    for start in range(w * h):
        if seen[start] or alpha[start] <= SOLID:
            continue
        seen[start] = 1
        stack, cells = [start], []
        while stack:
            i = stack.pop()
            cells.append(i)
            x, y = i % w, i // w
            for nx in (x - 1, x, x + 1):
                for ny in (y - 1, y, y + 1):
                    j = ny * w + nx
                    if 0 <= nx < w and 0 <= ny < h and not seen[j] and alpha[j] > SOLID:
                        seen[j] = 1
                        stack.append(j)
        ys = [i // w for i in cells]
        out.append((len(cells), min(ys), max(ys), cells))
    return sorted(out, key=lambda p: -p[0])


def split(name):
    """본 그림과, 아래 끝에 걸린 옆 그림 조각을 나눈다."""
    im = Image.open(SRC / f'{name}.webp').convert('RGBA')
    w, h = im.size
    body = parts(im)[0]
    keep = Image.new('L', im.size, 0)
    tail = Image.new('L', im.size, 0)
    for n, top, bottom, cells in parts(im):
        stray = bottom >= h - 2 and top > body[2]
        target = tail if stray else keep
        px = target.load()
        for i in cells:
            x, y = i % w, i // w
            for nx in (x - 1, x, x + 1):  # 가장자리 번짐 한 칸까지 함께
                for ny in (y - 1, y, y + 1):
                    if 0 <= nx < w and 0 <= ny < h:
                        px[nx, ny] = 255
    blank = Image.new('RGBA', im.size, (0, 0, 0, 0))
    return Image.composite(im, blank, keep), Image.composite(im, blank, tail)


def span(im, y):
    a = im.getchannel('A').load()
    xs = [x for x in range(im.width) if a[x, y] > 40]
    return xs[0], xs[-1]


def rejoin(above, name):
    """above 그림 아래에 남은 꼭대기 조각을 name 그림 위에 다시 얹는다."""
    tip = split(above)[1]
    body = split(name)[0]
    tb, bb = tip.getbbox(), body.getbbox()
    last = max(y for y in range(tb[1], tb[3]) if any(v > 40 for v in tip.getchannel('A').crop((0, y, tip.width, y + 1)).tobytes()))
    first = min(y for y in range(bb[1], bb[3]) if any(v > 40 for v in body.getchannel('A').crop((0, y, body.width, y + 1)).tobytes()))
    (a0, a1), (b0, b1) = span(tip, last), span(body, first)
    if not 0 <= (b1 - b0) - (a1 - a0) <= 6:
        raise SystemExit(f'{name}: 이음매 폭이 맞지 않는다 {a1 - a0} → {b1 - b0}')
    dx = round((b0 + b1) / 2 - (a0 + a1) / 2)
    piece = tip.crop((0, tb[1], tip.width, last + 1))
    body = body.crop((0, first, body.width, body.height))
    out = Image.new('RGBA', (body.width, piece.height + body.height), (0, 0, 0, 0))
    out.alpha_composite(body, (0, piece.height))
    shifted = Image.new('RGBA', piece.size, (0, 0, 0, 0))
    shifted.paste(piece, (dx, 0))
    out.alpha_composite(shifted, (0, 0))
    return out


def save(im, name):
    keep = Image.new('L', im.size, 0)  # 본 그림에서 떨어진 점(40픽셀 미만)과 옅은 찌꺼기는 버린다
    px = keep.load()
    for n, _, _, cells in parts(im):
        for i in cells if n >= 40 else ():
            px[i % im.width, i // im.width] = 255
    im = Image.composite(im, Image.new('RGBA', im.size, (0, 0, 0, 0)), keep.filter(ImageFilter.MaxFilter(3)))
    b = im.getbbox()
    im = im.crop((max(0, b[0] - 2), max(0, b[1] - 2), min(im.width, b[2] + 2), min(im.height, b[3] + 2)))
    OUT.mkdir(parents=True, exist_ok=True)
    im.save(OUT / f'{name}.webp', quality=92, method=6, exact=False)
    print(name, im.size, (OUT / f'{name}.webp').stat().st_size)


if __name__ == '__main__':
    save(split('surveillance_console')[0], 'wall-console')
    save(rejoin('surveillance_console', 'time_obelisk'), 'sand-obelisk')
    save(rejoin('ruined_portal', 'silver_seal_pillar'), 'seal-pillar')
