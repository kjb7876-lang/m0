#!/usr/bin/env python3
"""R2965 교주의 사몽(cult04) 장면의 그림 시트. 짜임은 R2964 와 같다(띠 넷 + 256px 칸 열둘).
합일 코어·뒤집힌 제단과 바닥 판·신경 기둥은 그 방에 이미 선 것(assets/r1740/atlas)이고, '한꺼번에 쏟아지는 대죄와 수문장들의 힘' 여섯은
앞서 싸운 보스들의 장면에 섰던 물건을 그대로 다시 쓴다(금화·웃는 가면·해골·식칼·거울·검). 새로 그린 것은 검은 신경선과 푸른 줄뿐이고 임시 그림이다.
쓰는 법: python3 r96/qa/r2965/stage-sheets.py  (numpy 필요, CI 에서는 돌리지 않는다)"""
import os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); _argv, sys.argv = sys.argv, ['x']
_p = os.path.join(HERE, '..', 'r2964', 'stage-sheets.py'); _s = open(_p, encoding='utf8').read().rsplit("if __name__ == '__main__':", 1)[0]
R = type(sys)('sheets2964'); R.__file__ = _p; exec(compile(_s, _p, 'exec'), R.__dict__); sys.argv = _argv
A = os.path.join(HERE, '..', '..', 'runtime-text', 'assets'); OUT = os.path.join(A, 'r2965'); H, CELL = R.H, R.CELL


def lent(rel, i):
    """앞 보스의 시트에서 칸 하나를 그대로 가져온다"""
    im = Image.open(os.path.join(A, rel)).convert('RGBA'); x, y = i % 4 * CELL, 256 + i // 4 * CELL
    return im.crop((x, y, x + CELL, y + CELL))


def coin():
    """금화: 앞 보스의 것은 밝은 방에 맞춘 색이라 검은 방에서 납작하게 뜬다 → 아래로 그늘을 넣고 낡은 구리빛으로 가라앉힌다"""
    im = lent('r2957/ep1b06.webp', 1); p = np.asarray(im).astype(np.float32); y, x = np.mgrid[0:CELL, 0:CELL] / CELL; k = np.clip(1.22 - .95 * (x * .45 + y * .75), .3, 1.1)[..., None]
    p[..., :3] = np.clip(p[..., :3] * k * np.array((.86, .8, .66)), 0, 255); return Image.fromarray(p.astype(np.uint8), 'RGBA')


def sheet():
    q = lambda *a: R.fit(R.whole(R.crop('cult04', *a)), base=True)
    rows = [R.nerve((120, 14, 30), (255, 76, 80)), R.neon((244, 252, 255), (88, 156, 250), (14, 30, 78)), R.beam((214, 232, 255)), R.wisp((92, 58, 74), 12, (18, 12, 20))]
    cells = [q(0, 0, 508, 597), q(350, 600, 228, 217), q(168, 600, 179, 269), q(0, 600, 165, 316),
             coin(), lent('r2956/ep1b05.webp', 1), lent('r2951/dist01.webp', 1), lent('r2956/ep1b04.webp', 1), lent('r2956/ep1b03.webp', 1), lent('r2951/dist04.webp', 7),
             R.spark((255, 110, 104)), R.shard((12, 8, 14), (58, 44, 58), (206, 82, 92))]
    return rows, cells


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); rows, cells = sheet(); im = Image.new('RGBA', (1024, 1024))
    for i, s in enumerate(rows): im.paste(s, (0, i * H))
    for i, s in enumerate(cells): im.paste(s, (i % 4 * CELL, 256 + i // 4 * CELL))
    p = os.path.join(OUT, 'cult04.webp'); im.save(p, quality=86, method=6); print('cult04', len(cells), os.path.getsize(p))
