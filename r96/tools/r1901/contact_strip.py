"""contact_strip.py <이름표> <저장할 그림> : film5 로 찍은 새 3D 장면에서 공격이 닿는 앞뒤 여섯 순간을 한 장에 늘어놓는다.

줄 = 옆 작은 공격, 옆 큰 공격, 앞에서 본 공격, 뒤에서 본 공격. 촬영 폴더는 /tmp/w/fm_<이름표>_3d.
모델 자(strips_h.mjs)로 맞춘 자리가 게임에서도 영웅에게 닿는지 꼭 이 그림으로 확인한다.
"""
import json
import os
import sys

from PIL import Image, ImageDraw

TIMES = (.70, .78, .82, .87, .96, 1.1)      # 동작 시각(초). 때리는 순간은 .86
ROWS = (('atk1', 0, 8), ('atk2', 0, 8), ('atk1', 15, 17.8), ('atk1', 18, 20.2))      # 동작, 촬영 시각 범위
CROP, CELL = (165, 120, 495, 450), 330


def main(kid, out):
    folder = f'/tmp/w/fm_{kid}_3d'
    with open(f'{folder}/log.json') as f:
        log = [q for q in json.load(f)['log'] if len(q) == 7]
    shots = sorted(int(n[:5]) for n in os.listdir(folder) if n.endswith('.jpg'))
    rows = []
    for clip, start, end in ROWS:
        seen = [(q[0], q[6]) for q in log if q[5] and q[5].startswith(clip) and start < q[0] < end]
        if len(seen) < 8 or max(ct for _, ct in seen) < .9:
            continue      # 아직 안 찍힌 공격
        picks = [min(seen, key=lambda s: abs(s[1] - want)) for want in TIMES]
        rows.append([(min(shots, key=lambda i: abs(i - t * 120)), ct) for t, ct in picks])
    sheet = Image.new('RGB', (CELL * len(TIMES), CELL * len(rows)))
    pen = ImageDraw.Draw(sheet)
    for y, row in enumerate(rows):
        for x, (i, ct) in enumerate(row):
            sheet.paste(Image.open(f'{folder}/{i:05d}.jpg').convert('RGB').crop(CROP), (x * CELL, y * CELL))
            pen.text((x * CELL + 5, y * CELL + 5), f'{ct:.3f}', fill=(255, 255, 0))
    sheet.save(out, quality=90)


if __name__ == '__main__':
    main(*sys.argv[1:3])
