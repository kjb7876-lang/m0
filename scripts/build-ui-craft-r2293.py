#!/usr/bin/env python3
"""R2293 게임 창 재질 — 닥종이 결, 손으로 뜯은 종이 가장자리, 붓 자국(그림 가림막), 낙관, 창 제목 붓글씨 조각.
모두 이 스크립트가 숫자로 그린다(외부 그림 없음). 글꼴만 SIL OFL 1.1(google/fonts): East Sea Dokdo(붓글씨), Noto Serif KR(낙관 한자).
  python3 scripts/build-ui-craft-r2293.py <글꼴 폴더: EastSeaDokdo-Regular.ttf, NotoSerifKR-wght.ttf>
"""
import hashlib, json, re, subprocess, sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates

ROOT = Path(__file__).resolve().parents[1]; FD = Path(sys.argv[1]); OUT = ROOT / 'r96/runtime-text/assets/r2293'; OUT.mkdir(parents=True, exist_ok=True)
R = np.random.default_rng(2293)
PAPER = np.array([222, 209, 181], np.float32)      # R1086 한지(#e4dac2)보다 한 단계 가라앉힌 빛
INK = np.array([30, 26, 24], np.float32)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def soft(shape, s, wrap=True):
    a = gaussian_filter(R.normal(size=shape).astype(np.float32), s, mode='wrap' if wrap else 'reflect'); return (a - a.mean()) / a.std()

def fibers(n, size, lo, hi, dark):
    """닥 섬유: 길고 가늘게 휘는 올. 이어 붙는 무늬가 되도록 아홉 곳에 그린다."""
    k = 2; im = Image.new('L', (size * k, size * k)); d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y = R.uniform(0, size, 2); a = R.uniform(0, 6.28); ln = R.uniform(lo, hi); c = R.normal(0, .035); p = []
        for _ in range(int(ln / 3)):
            p.append((x, y)); x += np.cos(a) * 3; y += np.sin(a) * 3; a += c + R.normal(0, .05)
        v = int(R.uniform(60, 150) * dark)
        for ox in (-size, 0, size):
            for oy in (-size, 0, size): d.line([((px + ox) * k, (py + oy) * k) for px, py in p], fill=v, width=1 if R.random() < .75 else 2)
    return np.asarray(im.resize((size, size), Image.LANCZOS), np.float32) / 255

def paper(size=640):
    s = (size, size); a = soft(s, 70) * 3.2 + soft(s, 22) * 1.7 + soft(s, 5) * 1.0 + soft(s, .8) * 1.9      # 얼룩 · 두께 · 결 · 알갱이
    a += gaussian_filter(R.normal(size=s).astype(np.float32), (.6, 7), mode='wrap') * 9                       # 발(簾) 자국: 가로로 눕는 옅은 줄
    tone = PAPER + a[..., None] * np.array([1, 1.02, 1.12], np.float32)
    tone -= fibers(150, size, 26, 90, 1)[..., None] * np.array([34, 38, 44], np.float32); tone += fibers(120, size, 20, 70, 1)[..., None] * np.array([20, 20, 18], np.float32)
    Image.fromarray(np.clip(tone, 0, 255).astype(np.uint8)).save(OUT / 'hanji.webp', quality=82, method=6)
    return np.clip(tone, 0, 255)

def edge(tex, W=1200, H=900, out=30, band=130):
    """아홉 조각 테두리: 바깥 out px 은 뜯긴 종이와 그 아래 그림자, 안쪽은 가장자리로 갈수록 짙어지는 때."""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); wob = soft((H, W), 16, 0) * 2.6 + soft((H, W), 5, 0) * 1.5 + soft((H, W), 1.4, 0) * .9
    d = np.minimum(np.minimum(x, W - 1 - x), np.minimum(y, H - 1 - y)); q = np.hypot(np.minimum(np.minimum(x, W - 1 - x) - 34, 0), np.minimum(np.minimum(y, H - 1 - y) - 34, 0)); d = np.where((np.minimum(x, W - 1 - x) < 34) & (np.minimum(y, H - 1 - y) < 34), 34 - q, d)
    e = d - 19 + wob                                                                                              # 0 이 종이 끝
    body = ss(-.8, .8, e); lip = ss(-.5, 2.2, e) * (1 - ss(3, 11, e + soft((H, W), 3, 0) * 1.4))                   # 끝에 일어난 흰 보풀
    shade = (1 - ss(0, 92, e + soft((H, W), 26, 0) * 12)); grime = shade ** 1.7 * .40 + ss(.6, 2.4, soft((H, W), 20, 0)) * shade * .14
    t = np.tile(tex, (2, 2, 1))[:H, :W] if H <= tex.shape[0] * 2 and W <= tex.shape[1] * 2 else None
    dirt = np.array([92, 66, 38], np.float32); a_in = np.clip(grime + lip * .8, 0, 1)                             # 안쪽은 때만 얹고(투명), 바깥 띠는 종이 자체를 그린다
    rgb = t * (1 - grime[..., None]) + dirt * grime[..., None]; rgb = rgb * (1 - lip[..., None] * .62) + np.array([240, 230, 206], np.float32) * lip[..., None] * .62
    over = ss(out + 12, out - 2, d)                                                                               # 1 이면 종이를 통째로, 0 이면 때만
    al = body * np.maximum(over, 0) ; g = body * (1 - over)
    col = rgb * al[..., None] + dirt * (g * grime)[..., None]; alpha = al + g * grime * (1 - 0)
    sh = gaussian_filter(np.roll(body, 7, 0), 9) * (1 - body) * .62; col += np.array([0, 0, 0]) * sh[..., None]; alpha2 = np.clip(alpha + sh, 0, 1)
    col = np.where(alpha2[..., None] > 1e-3, col / np.maximum(alpha2, 1e-3)[..., None], 0); im = np.dstack([np.clip(col, 0, 255), alpha2 * 255]).astype(np.uint8)
    im[band + 20:H - band - 20, band + 20:W - band - 20] = 0
    Image.fromarray(im).save(OUT / 'edge.webp', quality=86, method=6, alpha_quality=90)

def stroke_mask(w, h, name, strokes, along=1, rough=1., q=80):
    """붓으로 눌러 칠한 자리(흰 곳만 보인다): 겹친 큰 획 여러 개, 끝은 마른 붓털로 갈라진다."""
    k = 1; y, x = np.mgrid[0:h, 0:w].astype(np.float32); A = np.zeros((h, w), np.float32)
    for (cx, cy, L, T, ang) in strokes:
        c, s = np.cos(ang), np.sin(ang); u = (x - cx * w) * c + (y - cy * h) * s; v = -(x - cx * w) * s + (y - cy * h) * c; Lp, Tp = L * max(w, h), T * min(w, h)
        n = 512; bend = np.interp(u.ravel(), np.linspace(-Lp, Lp, n), gaussian_filter1d(R.normal(size=n), 60) * 60 * Tp * .02).reshape(u.shape); v = v + bend
        hair = gaussian_filter1d(R.normal(size=900).astype(np.float32), 1.2); hair = (hair - hair.min()) / (hair.max() - hair.min()); hv = np.interp(v.ravel(), np.linspace(-Tp * 1.1, Tp * 1.1, 900), hair).reshape(u.shape)
        endL = -Lp * (1 - .10 * hv * rough); endR = Lp * (1 - .34 * hv ** 1.3 * rough)                          # 시작은 뭉툭, 끝은 갈라지게
        prof = ss(0, 26, u - endL) * ss(0, 60, endR - u); side = ss(0, 9, Tp * (1 - .05 * hv) + (soft((h, w), 9, 0) * 3.4 + soft((h, w), 2, 0) * 1.4) * rough - np.abs(v))
        dry = ss(.42, .60, hv + .32 * (1 - ss(-Lp * .1, Lp, u)) + soft((h, w), 3, 0) * .05); m = prof * side * (1 - ss(-.05, .72, u / Lp + soft((h, w), 40, 0) * .06) * (1 - (.12 + .88 * dry))); A = np.maximum(A, m)
    A = np.clip(A, 0, 1); im = np.zeros((h, w, 4), np.uint8); im[..., 3] = (A * 255).astype(np.uint8); Image.fromarray(im).save(OUT / name, quality=q, method=6, alpha_quality=80); return A

def seal(size=128):
    k = 4; S = size * k; f = ImageFont.truetype(str(FD / 'NotoSerifKR-wght.ttf'), int(S * .74)); f.set_variation_by_axes([900])
    im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im); d.rounded_rectangle([S * .05, S * .05, S * .95, S * .95], S * .09, fill=255); d.text((S / 2, S * .50), '合', font=f, fill=0, anchor='mm'); a = np.asarray(im.resize((size, size), Image.LANCZOS), np.float32) / 255
    s = (size, size); warp = [np.mgrid[0:size, 0:size][i] + soft(s, 6, 0) * 1.1 + soft(s, 1.6, 0) * .45 for i in (0, 1)]; a = map_coordinates(a, warp, order=1, mode='constant'); a *= .55 + .45 * ss(-1.6, .1, soft(s, 1.3, 0) + soft(s, 9, 0) * .5)
    col = np.array([163, 40, 28], np.float32) + soft(s, 5, 0)[..., None] * 9; Image.fromarray(np.dstack([np.clip(col, 0, 255), np.clip(a, 0, 1) * 255]).astype(np.uint8)).save(OUT / 'seal.webp', lossless=True)

def ink_font():
    """창 제목에 나올 수 있는 글자(코드 안 h1~h3·지역 이름·영웅 이름 …)만. 이름이 늘면 다시 돌린다 — 검사 r2293 이 빠진 글자를 찾는다."""
    src = ''.join(p.read_text(errors='ignore') for p in sorted((ROOT / 'r96/client-source').glob('*.js')) if p.stat().st_size < 900000) + (ROOT / 'r96/runtime-text/index.html').read_text(errors='ignore')
    ks = {bytes([a, b]).decode('euc-kr') for a in range(0xb0, 0xc9) for b in range(0xa1, 0xff)}; used = {c for c in ks if src.count(c) >= 3}; ch = ''.join(sorted(used | set(map(chr, range(32, 127))) | set('·—–…×‘’“”「」')))
    subprocess.run([sys.executable, '-m', 'fontTools.subset', str(FD / 'EastSeaDokdo-Regular.ttf'), '--text=' + ch, '--flavor=woff2', '--obfuscate-names', f'--output-file={OUT / "brush.woff2"}'], check=True); return len(ch)

if __name__ == '__main__':
    tex = paper(); edge(tex); n = ink_font() if '--font' in sys.argv or not (OUT / 'brush.woff2').exists() else None
    stroke_mask(560, 840, 'wash-tall.webp', [(.56, .20, .30, .19, -.05), (.55, .40, .31, .22, .04), (.57, .60, .31, .23, -.04), (.55, .80, .30, .19, .05)])
    stroke_mask(520, 96, 'stroke.webp', [(.49, .5, .48, .40, 0)], rough=.8)
    stroke_mask(420, 260, 'wash-card.webp', [(.50, .30, .46, .26, -.03), (.49, .56, .46, .27, .03), (.51, .78, .44, .20, -.02)], rough=.7)
    seal(); (OUT / 'OFL.txt').write_text((ROOT / 'r96/runtime-text/assets/r2066/OFL.txt').read_text())
    H = lambda f: hashlib.sha256(f.read_bytes()).hexdigest(); USE = {'hanji.webp': '창 바탕(이어 붙는 닥종이)', 'edge.webp': '창 가장자리 아홉 조각', 'wash-tall.webp': '세로 그림 가림막', 'wash-card.webp': '카드 그림 가림막', 'stroke.webp': '고른 줄·으뜸 단추의 붓 자국', 'seal.webp': '낙관', 'brush.woff2': '창 제목 붓글씨(East Sea Dokdo, OFL)'}
    rows = [{'file': k, 'use': u, 'source': '이 저장소의 scripts/build-ui-craft-r2293.py', 'bytes': (OUT / k).stat().st_size, 'sha256': H(OUT / k)} for k, u in USE.items()]
    from fontTools.ttLib import TTFont
    glyphs = ''.join(map(chr, sorted(TTFont(OUT / 'brush.woff2').getBestCmap())))
    (OUT / 'index.json').write_text(json.dumps({'round': 'R2293', 'note': '코드로 그린 재질. 외부 그림 없음, 글꼴은 SIL OFL 1.1.', 'files': rows, 'glyphs': glyphs}, ensure_ascii=False, indent=1) + '\n'); print([(r['file'], r['bytes']) for r in rows], n)
