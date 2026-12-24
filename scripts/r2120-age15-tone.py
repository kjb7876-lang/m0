#!/usr/bin/env python3
"""R2120: 15세 등급에 맞춰 피·상처가 가장 진한 시트 일곱 장의 낮춘 판을 만든다(사용자 2026-12-24 13:19Z).

원본은 읽기만 한다. 결과는 r96/runtime-text/assets/r2120/<같은 이름>, 크기·칸 배치는 원본과 같다.
  ink   : 바닥 핏자국·피 발자국. 선명한 붉은빛을 마른 검붉은 먹빛으로, 옅게.
  wound : 외과의 메스. 벌어진 살을 어두운 틈(먹)으로, 실밥과 메스는 그대로.
  gut   : 탐식의 위장. 젖은 붉은 살을 바랜 검자주로, 번들거림을 줄인다.
  burst : 보스 폭발. 새빨간 속을 꺼져 가는 불씨로, 튀는 뼛조각은 잿빛으로.
다시 만들기: python3 scripts/r2120-age15-tone.py  (검사 r96/qa/r2120/r2120-tone-check.py)"""
import hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image

A = Path(__file__).resolve().parents[1] / 'r96/runtime-text/assets'
OUT = A / 'r2120'
JOBS = [('r299/blood-dragged.webp', 'ink', .74), ('r299/blood-dried.webp', 'ink', .84),
        ('r1642/blood-footprint.webp', 'ink', .86), ('r1642/surgeon-scalpel.webp', 'wound', 1),
        ('r1345/gut-fold12.webp', 'gut', 1), ('r1345/gut-wall12.webp', 'gut', 1),
        ('r411/fx/boss-corpse-explosion.webp', 'burst', .82)]
mix = lambda a, b, t: a + (b - a) * t


def ramp(l, dark, light, top):
    """밝기 l(0~255)을 dark → light 색으로. top 보다 밝은 곳은 light 에서 멈춘다."""
    t = np.clip(l / top, 0, 1)[..., None]
    return np.array(dark, float) * (1 - t) + np.array(light, float) * t


def tone(im, kind, alpha):
    p = np.asarray(im.convert('RGBA')).astype(np.float32)
    c, a = p[..., :3], p[..., 3]
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    m = np.maximum(g, b)
    lum = r * .299 + g * .587 + b * .114
    red = np.clip((r - m * 1.12) / 26, 0, 1)[..., None]  # 붉은 정도 0~1
    val = np.maximum(r, m)                               # 붉은 곳의 결은 밝기보다 가장 센 색에 남아 있다
    if kind == 'ink':
        c = mix(c, ramp(val, (9, 4, 5), (94, 37, 35), 205), red)
    elif kind == 'wound':
        deep = np.clip((r - m - 60) / 90, 0, 1)[..., None]  # 새빨간 속살일수록 깊은 틈
        c = mix(c, mix(ramp(val, (14, 9, 11), (104, 74, 74), 235), np.array([20., 9., 13.]), deep), red)
    elif kind == 'gut':
        c = mix(c * .9, ramp(val, (7, 4, 6), (86, 44, 52), 175), red)
    else:
        bone = np.clip((lum - 120) / 60, 0, 1)[..., None] * (1 - red)
        # 불씨: 속은 노랑, 둘레는 채도 높은 주황(#d8692c 둘레, 심사 지적), 가장자리는 식은 붉은 재. 11번째 칸부터 식는다(시트 6×4칸, 256px)
        yy, xx = np.indices(val.shape)
        heat = np.interp(yy // 256 * 6 + xx // 256, [0, 10, 13, 16, 23], [1, 1, .5, .25, .1])
        t = np.clip((val - 108) / 118, 0, 1) * heat + np.clip((lum - 100) / 90, 0, 1) * .3 * heat
        stops = [0, .2, .36, .9, 1.22]
        cols = [(12, 9, 9), (58, 30, 24), (198, 84, 26), (238, 116, 18), (255, 206, 70)]
        ember = np.dstack([np.interp(t, stops, [q[k] for q in cols]) for k in range(3)])
        c = mix(c, ember, red)
        c = mix(c, (lum * .62)[..., None] * np.array([1.0, .97, .94]), bone)
    out = np.dstack([np.clip(c, 0, 255), np.clip(a * alpha, 0, 255)])
    return Image.fromarray(np.rint(out).astype(np.uint8), 'RGBA')


def main():
    OUT.mkdir(exist_ok=True)
    rows = []
    for path, kind, alpha in JOBS:
        src, dst = A / path, OUT / Path(path).name
        tone(Image.open(src), kind, alpha).save(dst, 'WEBP', quality=84, method=6)
        rows.append({'from': 'assets/' + path, 'file': 'assets/r2120/' + dst.name, 'way': kind, 'alpha': alpha,
                     'fromSha256': hashlib.sha256(src.read_bytes()).hexdigest(),
                     'sha256': hashlib.sha256(dst.read_bytes()).hexdigest(), 'bytes': dst.stat().st_size})
        print(dst.name, dst.stat().st_size)
    (OUT / 'index.json').write_text(json.dumps({'schema': 'storyworld-derived/v1', 'round': 'R2120',
        'note': '15세 겨냥 낮춘 판. 원본은 그대로 둔다.', 'files': rows}, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main()
