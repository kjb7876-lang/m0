# R2180 — 배치 영웅 발밑 고리 그림. Dots 원본(assets/r1153/deploy-ring.webp, CX-0150MX F)의 '빛이 도는 여덟 칸'에서
# 각도별 밝기만 가져와 매끈한 타원 위에 다시 얹는다(원본은 선에 돌기가 있고 화면에서 8배 줄어 톱니로 보였다). 원본 파일은 그대로 둔다.
# 출력 1280x64 = 128x64 칸 열 개: 0 빛 웅덩이 · 1 고리 선 · 2~9 도는 빛. 흰 그림이고 영웅색은 게임에서 칠한다. 64px = 1칸 단위(R720 의 TILE*zoom).
# 사용: python3 scripts/r2180-foot-ring.py
from pathlib import Path
import numpy as np
from PIL import Image

A = Path(__file__).resolve().parent.parent / 'r96' / 'runtime-text' / 'assets'
CW, CH, RX, RY = 128, 64, 64 * .56, 64 * .28
src = np.asarray(Image.open(A / 'r1153' / 'deploy-ring.webp').convert('RGBA')).astype(np.float32)
y, x = np.mgrid[0:CH, 0:CW].astype(np.float32)
x, y = x - 63.5, y - 31.5


def dist(rx, ry):
    """타원 선까지의 거리(px, 안쪽이 음수)."""
    f = np.sqrt((x / rx) ** 2 + (y / ry) ** 2) + 1e-6
    return (f - 1) * f / np.sqrt((x / rx ** 2) ** 2 + (y / ry ** 2) ** 2 + 1e-9)


def light(cell):
    """원본 한 칸의 각도별 밝기 0~1(360칸), 이웃 각도와 부드럽게 섞음."""
    v = cell[..., :3].max(-1) * cell[..., 3] / 255 / 255
    a = np.arange(360) * np.pi / 180
    out = np.zeros(360, np.float32)
    for f in np.linspace(.8, 1.25, 46):
        xx = np.clip(127.5 + 95 * f * np.cos(a), 0, 255).astype(int)
        yy = np.clip(169.5 + 35 * f * np.sin(a), 0, 255).astype(int)
        out += v[yy, xx]
    k = np.exp(-.5 * (np.arange(-40, 41) / 13) ** 2)
    return np.convolve(np.concatenate([out[-40:], out, out[:40]]), k / k.sum(), 'valid')


prof = np.stack([light(src[:, i * 256:(i + 1) * 256]) for i in range(8)])
base = np.percentile(prof, 25)
prof = np.clip((prof - base) / (prof.max(1, keepdims=True) - base), 0, 1)  # 선의 바탕 밝기는 고리 선(칸 1)이 맡는다
ang = np.degrees(np.arctan2(y / RY, x / RX)) % 360
d = dist(RX, RY)
pool = np.clip((1.0 - np.sqrt((x / 61) ** 2 + (y / 29.5) ** 2)) / .3, 0, 1)
cells = [pool * pool * (3 - 2 * pool), np.exp(-.5 * (d / 2.3) ** 2)]
for p in prof:
    v = np.interp(ang, np.arange(361), np.append(p, p[0]))
    cells.append(v * (.86 * np.exp(-.5 * (d / 2.1) ** 2) + .22 * np.exp(-.5 * (d / 5) ** 2)))
a = np.clip(np.concatenate(cells, 1) * 255, 0, 255).round().astype(np.uint8)
out = np.full((CH, CW * 10, 4), 255, np.uint8)
out[..., 3] = np.where(a <= 2, 0, a)
(A / 'r2180').mkdir(exist_ok=True)
Image.fromarray(out, 'RGBA').save(A / 'r2180' / 'foot-ring.webp', 'WEBP', lossless=True, method=6, exact=True)
print((A / 'r2180' / 'foot-ring.webp').stat().st_size, 'bytes')
