#!/usr/bin/env python3
"""R2300 전투 화면 표시 재질 — 붓으로 한 바퀴 돌린 먹 테(ring), 먹 번진 원판(disc), 마른 붓 띠(bar). 모두 숫자로 그린다(외부 그림 없음).
  python3 scripts/build-hud-craft-r2300.py
"""
import hashlib, json
import numpy as np
from pathlib import Path
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

ROOT = Path(__file__).resolve().parents[1]; OUT = ROOT / 'r96/runtime-text/assets/r2300'; OUT.mkdir(parents=True, exist_ok=True)
R = np.random.default_rng(2300)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def noise(shape, s):
    a = gaussian_filter(R.normal(size=shape).astype(np.float32), s, mode='wrap'); return (a - a.mean()) / a.std()

def polar(n):
    y, x = np.mgrid[0:n, 0:n].astype(np.float32); c = (n - 1) / 2; x = (x - c) / c; y = (y - c) / c
    return np.hypot(x, y), (np.arctan2(x, -y) / (2 * np.pi)) % 1                                  # 반지름, 12시에서 시계 방향 0~1

def sample(tex, u, v):
    h, w = tex.shape; return map_coordinates(tex, [np.clip(v, 0, 1) * (h - 1), (u % 1) * w], order=1, mode='wrap')

def ring(n=384):
    """한 획으로 돌린 테: 1시 반에서 눌러 시작해 한 바퀴 돌며 가늘어지고, 끝은 마른 털로 갈라진다."""
    r, t = polar(n); u = (t - .125) % 1                                                             # 0 = 붓을 댄 곳, 1 = 뗀 곳
    wob = noise((1, 2048), (0, 40))[0]; w2 = noise((1, 2048), (0, 9))[0]; k = (u * 2048).astype(int) % 2048
    width = (.090 + .012 * (1 - ss(0, .5, u)) - .006 * ss(.55, 1, u)) * (1 + .10 * wob[k] + .05 * w2[k])
    mid = .893 + .006 * wob[k]
    hair = noise((14, 2048), (.6, 70)); v = (r - (mid - width / 2)) / width                            # 0~1 = 획 안쪽~바깥쪽
    a = ss(-.06, .10, v) * (1 - ss(.90, 1.06, v)); dry = ss(.62, .99, u) * 1.0 - .95                  # 끝에서만 붓털 사이가 빈다(R2301: 한쪽만 굵으면 거의 다 돈 재사용 고리처럼 보인다)
    a = a * ss(-.55, .25, sample(hair, u, v) - dry * 1.0); a *= ss(0, .012, u) * (1 - ss(.965, 1, u) * .6)
    a = np.maximum(a, ss(.826, .834, r) * (1 - ss(.842, .852, r)) * .34)                                # 안쪽 가는 줄: 마른 데서도 둥근 꼴이 이어진다
    im = np.zeros((n, n, 4), np.uint8); im[..., :3] = 255; im[..., 3] = np.clip(a * 255, 0, 255)
    Image.fromarray(im).resize((n // 2, n // 2), Image.LANCZOS).save(OUT / 'ring.webp', quality=80, method=6, alpha_quality=88)

def disc(n=384):
    """먹 원판: 가운데는 조금 밝아 그림이 뜨고 둘레로 갈수록 짙다. 바깥은 종이에 번진 먹처럼 고르지 않다."""
    r, t = polar(n); edge = .93 + sample(noise((8, 1024), (3, 26)), t, r) * .012
    a = 1 - ss(edge - .05, edge + .035, r); g = noise((n, n), 2.2) * 2.0 + noise((n, n), 16) * 3.2
    lift = (1 - ss(0, .82, r)); base = np.array([20, 16, 16], np.float32) + lift[..., None] * np.array([34, 29, 27], np.float32) + g[..., None] * (.35 + lift[..., None] * .6)
    im = np.dstack([np.clip(base, 4, 90), a * 255 * .97]).astype(np.uint8)
    Image.fromarray(im).resize((n // 2, n // 2), Image.LANCZOS).save(OUT / 'disc.webp', quality=82, method=6, alpha_quality=88)

def bar(w=960, h=48):
    """가로 붓 띠(보스 체력의 바탕과 알림 뒤): 양 끝이 마른 털로 갈라진다. 흰 곳만 보이는 가림막."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); u = x / (w - 1); v = y / (h - 1); hair = noise((h, w), (.7, 46)); top = noise((1, w), (0, 30))[0]; bot = noise((1, w), (0, 30))[0]
    a = ss(.06 + .03 * top, .17 + .03 * top, v) * (1 - ss(.83 + .03 * bot, .94 + .03 * bot, v)); d = np.minimum(u, (1 - u) * .8) / .13
    a *= ss(-.2, .5, hair * .55 + (d - .35) * 2.4)
    im = np.zeros((h, w, 4), np.uint8); im[..., :3] = 255; im[..., 3] = np.clip(a * 255, 0, 255)
    Image.fromarray(im).save(OUT / 'bar.webp', quality=78, method=6, alpha_quality=80)

ring(); disc(); bar()
files = [dict(file=p.name, bytes=p.stat().st_size, sha256=hashlib.sha256(p.read_bytes()).hexdigest()) for p in sorted(OUT.glob('*.webp'))]
(OUT / 'index.json').write_text(json.dumps(dict(revision='R2300', source='scripts/build-hud-craft-r2300.py (숫자로 그림, 외부 그림 없음)', files=files), ensure_ascii=False, indent=1) + '\n')
print([(f['file'], f['bytes']) for f in files])
