#!/usr/bin/env python3
"""R1681 길 위의 장치에서 떨어져 나오는 조각 — 장치마다 그 장치의 그림에서 여덟 조각을 떼어 한 장에 모은다.

사용자 2026-12-23 "자산들마다 각 객체는 깔끔해야함 품질높고 군더더기없고". 남의 그림·그린 선을 쓰지 않고, 화면에 서 있는 그 물건의 픽셀을 그대로 떼어 낸다.
  · 줄 = device-way-r1681.js 의 표(rows) 차례, 칸 = 조각 여덟(48px). 크기는 장치 키의 SIZE 배라 화면에서 물건과 결이 같다.
  · 모양은 재질을 따른다: 나무·뼈·전선은 길쭉한 결, 유리는 뾰족한 세모, 돌·쇠는 모난 덩어리, 천·살은 해진 가장자리, 눈은 둥근 덩어리.
  · 동전(coin)은 부서지지 않는다: 떼어 내지 않고 r1683-vault-scale 이 저울에 담은 그 동전을 여덟 가지로 기울여 넣는다.
  · 떼어 낸 단면이 종이처럼 보이지 않게 가장자리를 먹색으로 눌러 두께를 준다.
쓰는 법: python3 scripts/r1681-device-shards.py [--site 빌드된 site] [--sheet 보기.png]   (로컬 전용: numpy. world-r80 그림은 빌드된 site 에만 있다)"""
import argparse, importlib.util, json, math, random, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
R96 = ROOT / 'r96'
SRC = [R96 / 'runtime-text', R96 / 'hospital-three-pc/site']
OUT = R96 / 'runtime-text/assets/r1681/device-shards.webp'
CELL, COLS, SS = 48, 8, 4
SIZE = [.24, .21, .18, .16, .14, .12, .10, .09]
LONG = {'wood': (.34, 2), 'bone': (.4, 2), 'wire': (.3, 2), 'iron': (.62, 1), 'glass': (.6, 0), 'stone': (.86, 1), 'sand': (.86, 1), 'fire': (.6, 1), 'cloth': (.72, 3), 'flesh': (.78, 3), 'snow': (.92, 3)}


def table():
    js = (R96 / 'client-source/device-way-r1681.js').read_text(encoding='utf8')
    body = js[js.index('const rows=Object.freeze({'):js.index('const SAY=')]
    return [(a or b, stuff) for a, b, _, stuff in re.findall(r"(?:'([A-Z0-9-]+)'|\b([a-z0-9]+)):R\('(\w+)','(\w+)'(?:,1)?\)", body)]


def arts():
    """지역 → 서 있는 장치 그림. 본편은 region-score-r1670-data 의 node.art, 꿈은 dream-score-r1677-data 의 nodes(before 가 있으면 그것)"""
    import subprocess
    code = r"""const vm=require('vm'),fs=require('fs');const w={};w.window=w;const c=vm.createContext(w);for(const f of ['region-score-r1670-data.js','dream-score-r1677-data.js'])vm.runInContext(fs.readFileSync(process.argv[1]+'/client-source/'+f,'utf8'),c);
const o={};for(const [k,v] of Object.entries(w.__STORYWORLD_REGION_SCORE_R1670__.zones))if(v.node)o[k]=v.node.before||'assets/'+v.node.art+'.webp';for(const [k,v] of Object.entries(w.__STORYWORLD_DREAM_SCORE_R1677__.nodes))o[k]=v.before||'assets/'+v.art+'.webp';console.log(JSON.stringify(o));"""
    return json.loads(subprocess.run(['node', '-e', code, str(R96)], capture_output=True, text=True, check=True).stdout)


def find(path):
    return next((p / path for p in SRC if (p / path).exists()), None)


def outline(stuff, rng, size):
    """가운데가 (0,0) 이고 가장 긴 반지름이 size/2 인 모난 테두리"""
    thin, kind = LONG[stuff]
    n = {0: 3 + rng.randrange(2), 1: 5 + rng.randrange(3), 2: 7 + rng.randrange(3), 3: 9 + rng.randrange(3)}[kind]
    start = rng.random() * math.tau
    pts = []
    for i in range(n):
        a = start + math.tau * (i + (rng.random() - .5) * (.6 if kind != 3 else .5)) / n
        r = {0: .82 + .18 * rng.random(), 1: .62 + .38 * rng.random(), 2: .72 + .28 * rng.random(), 3: .64 + .36 * rng.random()}[kind]
        pts.append([math.cos(a) * r, math.sin(a) * r * thin])
    if kind == 2:  # 결을 따라 갈라진 끝
        pts.sort(key=lambda p: math.atan2(p[1], p[0]))
        far = max(range(n), key=lambda i: pts[i][0])
        pts[far][0] = 1.0
    turn = rng.random() * math.tau
    c, s = math.cos(turn), math.sin(turn)
    pts = [(x * c - y * s, x * s + y * c) for x, y in pts]
    x0, x1 = min(p[0] for p in pts), max(p[0] for p in pts)
    y0, y1 = min(p[1] for p in pts), max(p[1] for p in pts)
    k = size / max(x1 - x0, y1 - y0)
    return [((x - (x0 + x1) / 2) * k, (y - (y0 + y1) / 2) * k) for x, y in pts]


def shards(path, stuff, key):
    rng = random.Random('r1681:' + key)
    im = Image.open(find(path)).convert('RGBA')
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 24)
    im = im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    w, h = im.size
    full = 440 / h  # 떼어 내기 전에 같은 키로 맞춰 결의 굵기를 고르게 한다
    im = im.resize((max(8, round(w * full)), 440), Image.LANCZOS)
    w, h = im.size
    arr = np.asarray(im).astype(np.float32)
    rgb, al = arr[..., :3], arr[..., 3] / 255
    lum = rgb @ np.array([.299, .587, .114], np.float32)
    cells, taken = [], []
    for c in range(COLS):
        size = SIZE[c] * h
        best = None
        for t in range(90):
            pts = outline(stuff, rng, size)
            cx, cy = rng.uniform(size * .3, max(size * .31, w - size * .3)), rng.uniform(size * .3, h - size * .3)
            x0, y0 = int(cx - size / 2) - 2, int(cy - size / 2) - 2
            n = int(size) + 5
            m = Image.new('L', (n, n), 0)
            ImageDraw.Draw(m).polygon([(cx + x - x0, cy + y - y0) for x, y in pts], fill=255)
            m = np.asarray(m) > 0
            yy, xx = np.where(m)
            yy, xx = yy + y0, xx + x0
            ok = (yy >= 0) & (yy < h) & (xx >= 0) & (xx < w)
            if ok.mean() < .97:
                continue
            yy, xx = yy[ok], xx[ok]
            solid = float((al[yy, xx] > .8).mean())
            l = lum[yy, xx]
            near = min([math.hypot(cx - u, cy - v) / size for u, v in taken] or [2])
            score = solid * 6 + min(1, float(l.std()) / 34) + min(1, float(l.mean()) / 90) + min(1, near) * .8
            if best is None or score > best[0]:
                best = (score, solid, cx, cy, pts, size)
        _, solid, cx, cy, pts, size = best
        taken.append((cx, cy))
        cells.append(cut(im, cx, cy, pts, size))
    return cells


def coins():
    spec = importlib.util.spec_from_file_location('vault_scale', Path(__file__).with_name('r1683-vault-scale.py'))
    v = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(v)
    base, out = v.face(), []
    for tilt, turn in ((.96, 0), (.82, 24), (.66, -18), (.5, 8), (.36, 40), (.9, 160), (.58, -70), (.74, 100)):
        c = v.coin(base, CELL * SS * .8, tilt, turn, 0, 1.15)
        cell = Image.new('RGBA', (CELL * SS, CELL * SS))
        cell.alpha_composite(c, ((cell.width - c.width) // 2, (cell.height - c.height) // 2))
        out.append(cell.resize((CELL, CELL), Image.BOX))
    return out


def cut(im, cx, cy, pts, size):
    n = CELL * SS
    k = (CELL - 5) * SS / size
    half = n / 2 / k
    big = im.transform((n, n), Image.AFFINE, (1 / k, 0, cx - half, 0, 1 / k, cy - half), Image.BICUBIC)
    m = Image.new('L', (n, n), 0)
    ImageDraw.Draw(m).polygon([(n / 2 + x * k, n / 2 + y * k) for x, y in pts], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(1.6)).point(lambda v: max(0, min(255, (v - 96) * 4)))
    mask = np.asarray(m).astype(np.float32) / 255
    px = np.asarray(big).astype(np.float32)
    al = px[..., 3] / 255 * mask
    al = np.where(al < .25, 0, np.clip((al - .25) / .5, 0, 1))
    solid = Image.fromarray((al * 255).astype(np.uint8))
    # 두께: 바깥에서 안으로 먹이 스미고, 위쪽 모서리만 조금 밝다
    inner = np.asarray(solid.filter(ImageFilter.GaussianBlur(5))).astype(np.float32) / 255
    edge = np.clip((inner - .5) / .42, 0, 1)
    up = np.asarray(solid.transform((n, n), Image.AFFINE, (1, 0, 0, 0, 1, -9))).astype(np.float32) / 255
    lit = np.clip(al - up, 0, 1)
    rgb = px[..., :3]
    lum = (rgb @ np.array([.299, .587, .114], np.float32))
    mean = float((lum * al).sum() / max(1, al.sum()))
    gain = min(1.9, max(1, 82 / max(mean, 1)))  # 아주 어두운 물건의 조각은 바닥에 묻히므로 그만큼만 들어 올린다
    rgb = rgb * gain * (.34 + .66 * edge[..., None]) + lit[..., None] * np.array([34, 31, 27], np.float32)
    out = np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8)
    small = np.asarray(Image.fromarray(out, 'RGBA').resize((CELL, CELL), Image.BOX)).copy()  # PIL 이 알파를 곱해서 줄인다(여기서 또 곱하면 가장자리에 밝은 테가 생긴다)
    small[small[..., 3] < 10] = 0
    return Image.fromarray(small, 'RGBA')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sheet')
    ap.add_argument('--site')
    o = ap.parse_args()
    if o.site:
        SRC.append(Path(o.site))
    rows, art = table(), arts()
    missing = [k for k, _ in rows if k not in art or not find(art[k])]
    if missing or len(rows) != len(art):
        sys.exit(f'표와 그림이 맞지 않는다: {missing} {len(rows)}/{len(art)}')
    atlas = Image.new('RGBA', (CELL * COLS, CELL * len(rows)))
    for r, (key, stuff) in enumerate(rows):
        for c, im in enumerate(coins() if stuff == 'coin' else shards(art[key], stuff, key)):
            atlas.paste(im, (c * CELL, r * CELL))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    atlas.save(OUT, 'WEBP', quality=88, method=6, alpha_quality=95, exact=False)
    print(OUT.relative_to(ROOT), atlas.size, OUT.stat().st_size)
    if o.sheet:
        per, w, h = 3, 560, 104
        sh = Image.new('RGB', (per * w, h * math.ceil(len(rows) / per)), (58, 52, 50))
        d = ImageDraw.Draw(sh)
        for r, (key, stuff) in enumerate(rows):
            x, y = r % per * w, r // per * h
            a = Image.open(find(art[key])).convert('RGBA')
            a = a.crop(a.getbbox())
            a.thumbnail((100, 96), Image.LANCZOS)
            sh.paste(a, (x + 4, y + 4), a)
            for c in range(COLS):
                p = atlas.crop((c * CELL, r * CELL, (c + 1) * CELL, (r + 1) * CELL))
                sh.paste(p, (x + 110 + c * 52, y + 34), p)
            d.text((x + 112, y + 8), f'{key} {stuff}', fill=(235, 225, 200))
        sh.save(o.sheet)


if __name__ == '__main__':
    main()
