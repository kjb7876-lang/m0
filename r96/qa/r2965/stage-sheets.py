#!/usr/bin/env python3
"""R2965 교주의 사몽(cult04) 장면의 그림 시트. 짜임은 R2964 와 같다(띠 넷 + 256px 칸 열둘).
합일 코어·뒤집힌 제단과 바닥 판·신경 기둥은 그 방에 이미 선 것(assets/r1740/atlas)이고, '한꺼번에 쏟아지는 대죄와 수문장들의 힘' 여섯은
앞서 싸운 보스들의 장면에 섰던 물건을 그대로 다시 쓴다(금화·웃는 가면·해골·식칼·거울·검). 새로 그린 것은 검은 신경선과 푸른 줄뿐이고 임시 그림이다.
쓰는 법: python3 r96/qa/r2965/stage-sheets.py  (numpy 필요, CI 에서는 돌리지 않는다)"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2964', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2964'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
A = os.path.join(HERE, '..', '..', 'runtime-text', 'assets'); OUT = os.path.join(A, 'r2965'); H, CELL = R.H, R.CELL


def lent(rel, i):
    """앞 보스의 시트에서 칸 하나를 그대로 가져온다"""
    im = Image.open(os.path.join(A, rel)).convert('RGBA'); x, y = i % 4 * CELL, 256 + i // 4 * CELL
    return im.crop((x, y, x + CELL, y + CELL))


def coin():
    """금화(여우 얼굴): 앞 보스의 것은 밝은 방에 맞춘 색이라 검은 방에서 납작하게 뜬다 → 아래로 그늘을 넣고 낡은 구리빛으로 가라앉힌다"""
    im = lent('r2957/ep1b06.webp', 1); p = np.asarray(im).astype(np.float32); y, x = np.mgrid[0:CELL, 0:CELL] / CELL; k = np.clip(1.22 - .95 * (x * .45 + y * .75), .3, 1.1)[..., None]
    p[..., :3] = np.clip(p[..., :3] * k * np.array((.86, .8, .66)), 0, 255); return Image.fromarray(p.astype(np.uint8), 'RGBA')


def cracked():
    """웃는 가면: 매끈한 새 탈이 아니라 오래 쓰여 금이 가고 이마 한쪽이 떨어져 나간 탈"""
    im = lent('r2956/ep1b05.webp', 1).resize((1024, 1024), Image.LANCZOS); a = im.getchannel('A'); p = np.asarray(im).astype(np.float32); y, x = np.mgrid[0:1024, 0:1024] / 1024; r = np.random.default_rng(7)
    n = np.asarray(Image.fromarray((r.random((40, 40)) * 255).astype(np.uint8)).resize((1024, 1024), Image.BICUBIC)).astype(np.float32) / 255; f = np.asarray(Image.fromarray((r.random((190, 190)) * 255).astype(np.uint8)).resize((1024, 1024), Image.BICUBIC)).astype(np.float32) / 255
    k = np.clip(1.2 - .8 * (x * .5 + y * .6), .34, 1.05) * (.7 + .26 * n + .16 * f); p[..., :3] = np.clip(p[..., :3] * k[..., None] * np.array((.92, .84, .76)), 0, 255); im = Image.fromarray(p.astype(np.uint8), 'RGBA'); d = ImageDraw.Draw(im)
    def crack(q, w):
        for off, col, m in ((5, (214, 196, 176), .55), (0, (20, 12, 16), 1)): [d.line([(u[0] + off, u[1] + off), (v[0] + off, v[1] + off)], fill=col + (255,), width=max(3, round(w * m * (1 - .7 * i / len(q)))), joint='curve') for i, (u, v) in enumerate(zip(q, q[1:]))]
    crack([(690, 60), (640, 170), (676, 260), (596, 372), (640, 470), (572, 560), (606, 660), (560, 740)], 22); crack([(676, 260), (760, 318), (742, 400), (812, 470)], 14); crack([(596, 372), (500, 330), (430, 356), (350, 300)], 12); crack([(300, 960), (360, 840), (330, 760), (392, 690)], 15); crack([(640, 470), (720, 540), (706, 610)], 10)
    hole = Image.new('L', im.size, 255); ImageDraw.Draw(hole).polygon([(700, 0), (640, 120), (694, 168), (724, 262), (812, 300), (1024, 330), (1024, 0)], fill=0); im.putalpha(Image.composite(a, Image.new('L', im.size), hole)); d = ImageDraw.Draw(im); d.line([(662, 74), (640, 120), (694, 168), (724, 262), (812, 300)], fill=(58, 38, 40, 255), width=20, joint='curve')
    return im.resize((CELL, CELL), Image.LANCZOS)


def paving():
    """들려 일어선 바닥 돌판: 이 방의 바닥을 이루는 큰 네모 판 한 장. 앞면의 결은 그 방의 바닥 타일에서 가져온다"""
    N = 1024; t = Image.open(os.path.join(A, 'r1740/tiles/p8dream.webp')).convert('L').crop((60, 540, 380, 860)).resize((N, N), Image.BICUBIC); t = np.asarray(t).astype(np.float32); t = t / t.mean()
    face = [(196, 250), (716, 96), (800, 800), (270, 962)]; side = [(716, 96), (800, 122), (884, 806), (800, 800)]; foot = [(270, 962), (800, 800), (884, 806), (352, 976)]
    m = np.array([[u, v, 1, 0, 0, 0, -U * u, -U * v] if k == 0 else [0, 0, 0, u, v, 1, -V * u, -V * v] for (u, v), (U, V) in zip(face, ((0, 0), (N, 0), (N, N), (0, N))) for k in (0, 1)], float); w = np.linalg.solve(m, np.array([c for q in ((0, 0), (N, 0), (N, N), (0, N)) for c in q], float))
    g = np.asarray(Image.fromarray(np.clip(t * 128, 0, 255).astype(np.uint8)).transform((N, N), Image.PERSPECTIVE, tuple(w), Image.BICUBIC)).astype(np.float32) / 128; y, x = np.mgrid[0:N, 0:N] / N; k = (.55 + .5 * g) * np.clip(1.32 - .62 * y - .12 * x, .5, 1.3)
    p = np.zeros((N, N, 4), np.float32); p[..., :3] = np.clip(np.array((112, 84, 110)) * k[..., None], 0, 255); p[..., 3] = 255; tex = Image.fromarray(p.astype(np.uint8), 'RGBA'); im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im); ink = (10, 7, 12, 255)
    out = [face[0], face[1], side[1], side[2], foot[3], face[3]]; d.line(out + out[:2], fill=ink, width=30, joint='curve'); d.polygon(side, fill=(42, 28, 42, 255)); d.polygon(foot, fill=(26, 17, 27, 255)); mk = Image.new('L', (N, N)); ImageDraw.Draw(mk).polygon(face, fill=255); im.paste(tex, (0, 0), mk); d = ImageDraw.Draw(im)
    q = lambda u, v: tuple((1 - v) * ((1 - u) * a + u * b) + v * ((1 - u) * e + u * c) for a, b, c, e in zip(*face)); d.line([q(0, 0), q(1, 0)], fill=(206, 170, 200, 255), width=12); d.line([q(0, 0), q(0, 1)], fill=(150, 116, 146, 255), width=8); d.line([q(.035, .035), q(.965, .035), q(.965, .965), q(.035, .965), q(.035, .035)], fill=(58, 40, 57, 255), width=7, joint='curve')
    for L, z in (([(.62, 0), (.52, .2), (.6, .38), (.4, .58), (.46, .8), (.36, 1)], 15), ([(.6, .38), (.8, .5), (.78, .7), (.94, .82)], 9), ([(.4, .58), (.2, .5), (.12, .3)], 8)): v = [q(*c) for c in L]; d.line(v, fill=ink, width=z + 9, joint='curve'); d.line(v, fill=(196, 44, 58, 255), width=z, joint='curve'); d.line([(a - 2, b - 3) for a, b in v], fill=(255, 128, 122, 255), width=max(2, z // 4), joint='curve')
    r = np.random.default_rng(3)
    for i in range(9): u = .06 + i * .108; a, b = q(u, 1); z = r.uniform(22, 50); s = [(a - z, b - 14), (a + z * .8, b - 20), (a + z * .4, b + z * .5), (a - z * .5, b + z * .7)]; d.polygon(s, fill=(34, 23, 34, 255)); d.line(s[:2], fill=(92, 68, 90, 255), width=5)
    return im.resize((CELL, CELL), Image.LANCZOS)


def sheet():
    q = lambda *a: R.fit(R.whole(R.crop('cult04', *a)), base=True)
    rows = [R.nerve((120, 14, 30), (255, 76, 80)), R.neon((244, 252, 255), (88, 156, 250), (14, 30, 78)), R.beam((214, 232, 255)), R.wisp((92, 58, 74), 12, (18, 12, 20))]
    cells = [q(0, 0, 508, 597), q(350, 600, 228, 217), paving(), q(0, 600, 165, 316),
             coin(), cracked(), lent('r2951/dist01.webp', 1), lent('r2956/ep1b04.webp', 1), lent('r2956/ep1b03.webp', 1), lent('r2951/dist04.webp', 7),
             R.spark((255, 110, 104)), R.shard((12, 8, 14), (58, 44, 58), (206, 82, 92))]
    return rows, cells


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); rows, cells = sheet(); im = Image.new('RGBA', (1024, 1024))
    for i, s in enumerate(rows): im.paste(s, (0, i * H))
    for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
    p = os.path.join(OUT, 'cult04.webp'); im.save(p, quality=86, method=6); print('cult04', len(cells), os.path.getsize(p))
