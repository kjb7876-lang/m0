#!/usr/bin/env python3
"""R2185 Dots SW-2D-R1516C 사몽 보스 새 몸 적용 — 코어 아래의 검은 뿌리(01)·순찰자(03).
사용: python3 scripts/r2185-dots-apply.py <원본 폴더(01/ 03/ 안에 idle_side4.png … death_side6.png)> [--apply]
- 9시트(8방향 모션 + 죽음 6칸, 512칸·발 줄 488) 를 검사해 webp 로 바꾸고 r96/client-source·runtime-text 의 samong-boss-dots-r2185-data.js 를 만든다(PIL 만).
- 표 키 '@samongboss:<이름>' — R1464 와 같은 키라 시전 자세(cast_side)·고유 fx 는 R1464 표가 그대로 붙인다(index.html 에서 이 표가 먼저).
- 폴더 이름에 R1369 몸 겹침 낱말(guard·halo·aura·shield·veil·cloak·hurt)·R1377 FX 낱말(ring·shadow) 금지.
"""
import os, sys, json, hashlib, importlib.util
from PIL import Image, ImageFilter
import numpy as np  # 손질 함수용(오프라인 도구, CI 검사에는 쓰지 않음)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('r1394apply', os.path.join(ROOT, 'scripts', 'r1394-samong-apply.py')); A94 = importlib.util.module_from_spec(spec); spec.loader.exec_module(A94)
CELL, FOOT, CX = 512, 488, 256
NEED = {'idle_side': 4, 'walk_side': 6, 'atk_side': 6, 'hit_side': 3, 'walk_up': 4, 'atk_up': 6, 'walk_down': 4, 'atk_down': 6, 'death_side': 6}
CASTS = {'01': ('코어 아래의 검은 뿌리', 'assets/r1464/s1-black-root/cast/atk_side6.webp', 'black-root', lambda: bright_sheet(6)), '03': ('순찰자', 'assets/r1464/s3-patroller-steps/cast/atk_side6.webp', 'patroller', lambda: face_sheet(6))}  # R1464 시전 자세도 같은 손질(원본은 그대로 두고 새 파일)
BODY = {'01': ('black-root', '코어 아래의 검은 뿌리'), '03': ('patroller', '순찰자'), '04': ('kang-jaeheon', '강재헌')}


# ---- 심사 1차(QA 12-24, 순찰자 8.07·검은 뿌리 8.43) 손질 ----
def _cells(im, n): return [im.crop((i * CELL, 0, i * CELL + CELL, CELL)) for i in range(n)]
def _join(C):
    out = Image.new('RGBA', (CELL * len(C), CELL), (0, 0, 0, 0))
    for i, c in enumerate(C): out.paste(c, (i * CELL, 0))
    return out
def _bbox(c): return c.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()

def blank_face(c, strength=1.0, lift=1.12, floor=(168, 163, 157), box=None, lthr=70, front=False):
    """순찰자(최종본: 눈도 코도 입도 없는 희고 평평한 얼굴): 머리 높이의 살색(R-B>=8)을 희고 평평하게 덮는다. 앞머리·옷은 그대로.
    QA 2차: ① 앞머리 아래 눈빛 점은 가운데값 필터로 지움 ② 턱 아래 목은 얼굴보다 22% 어둡게(턱선 분리) ③ box=(x0,y0,x1,y1) 이면 그 안만(쓰러지는 죽음 칸: 머리가 낮고 앞으로 나옴)"""
    a = np.asarray(c).astype(np.float32); body = a[..., 3] > 40
    ys = np.where(body.any(1))[0]
    if len(ys) == 0: return c
    y0, y1 = ys[0], ys[-1]; H = y1 - y0 + 1
    zone = np.zeros_like(body)
    if box: zone[box[1]:box[3], box[0]:box[2]] = True; chin = None
    else:
        top = body[y0:y0 + max(3, int(H * .04))]; cx = np.where(top.any(0))[0].mean()
        zone[y0:int(y0 + H * .24), int(max(0, cx - .12 * H)):int(min(CELL, cx + .12 * H))] = True
        row = np.where(body[y0 + int(H * .07)])[0]; hair_w = (row.max() - row.min()) if len(row) else .12 * H
        chin = y0 + 1.15 * hair_w
    L = a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114
    skin = zone & body & (L > (lthr if not box else 50)) & ((a[..., 0] - a[..., 2]) >= 8)
    mk = Image.fromarray((skin * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
    if box:  # 죽음 칸: 가장자리 톱니를 둥글게(닫기 9px + 번짐 3px 문턱)
        mk = Image.fromarray((skin * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 128 else 0)
    m = (np.asarray(mk) > 127) & body
    if m.sum() < 30: return c
    w = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))).astype(np.float32) / 255 * strength
    bl = np.asarray(Image.fromarray(a[..., :3].astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)
    med = np.median(a[m][:, :3], axis=0); flat = np.maximum(med, floor)
    tgt = np.clip((.35 * bl + .65 * flat) * lift, 0, 255)
    if chin is not None and not front:  # 턱 아래 목 그림자(2px 비탈) — 옆 칸
        yy = np.arange(CELL, dtype=np.float32)[:, None]; k = 1 - .22 * np.clip((yy - chin) / 2, 0, 1); tgt = tgt * k[..., None]
    elif front and chin is not None:  # 정면 칸: 그늘 시작을 앞머리 끝~옷깃 사이 62% 높이, 가운데가 처진 U자, 3~4px 번짐
        rows = np.where(m.any(1))[0]; my0, mb0 = rows[0], rows[-1]; cols = np.where(m.any(0))[0]; xc, hw = (cols[0] + cols[-1]) / 2, max(8, (cols[-1] - cols[0]) / 2)
        yy, xx = np.mgrid[0:CELL, 0:CELL].astype(np.float32); base = my0 + .62 * (mb0 - my0); d = .10 * (mb0 - my0)
        ys0 = base + d * (1 - np.clip((xx - xc) / hw, -1, 1) ** 2)
        sh = (yy > ys0).astype(np.float32); sh = np.asarray(Image.fromarray((sh * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3.5))).astype(np.float32) / 255
        tgt = tgt * (1 - .22 * sh)[..., None]
    out = a.copy(); out[..., :3] = a[..., :3] * (1 - w[..., None]) + tgt * w[..., None]
    # 눈빛 점: 얼굴 윗선 둘레 띠에서 작은 밝은 점을 가운데값으로 눌러 지움
    my = np.where(m.any(1))[0][0]; band = zone & body & ~m; band[:max(0, my - 18)] = False; band[my + 3:] = False
    medrgb = np.asarray(Image.fromarray(out[..., :3].astype(np.uint8)).filter(ImageFilter.MedianFilter(9))).astype(np.float32)
    bf = np.asarray(Image.fromarray((band * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))).astype(np.float32) / 255
    out[..., :3] = np.where(band[..., None], np.minimum(out[..., :3], medrgb), out[..., :3]) * 1.0
    return Image.fromarray(out.astype(np.uint8))
DEATH_BOX = {2: (286, 292, 342, 346), 3: (310, 418, 356, 466)}  # 쓰러지는 죽음 3·4칸 얼굴 자리(칸 좌표)
def death_face(im):
    cs = _cells(im, 6)
    return _join([blank_face(c) if i in (0, 1) else blank_face(c, box=DEATH_BOX[i]) if i in DEATH_BOX else c for i, c in enumerate(cs)])
def face_sheet(n, only=None, front=False):
    return lambda im: _join([blank_face(c, front=front) if (only is None or i in only) else c for i, c in enumerate(_cells(im, n))])

def brighten_top(c, amt=.14, depth=.6):
    """위쪽 결만 밝게(아래는 그대로): 몸 상자 위에서 depth 만큼 내려오며 amt → 0"""
    bb = _bbox(c)
    if not bb: return c
    a = np.asarray(c).astype(np.float32); y = np.arange(CELL, dtype=np.float32)[:, None]
    t = np.clip(1 - (y - bb[1]) / max(1, (bb[3] - bb[1]) * depth), 0, 1)
    a[..., :3] = np.clip(a[..., :3] * (1 + amt * t[..., None]), 0, 255)
    return Image.fromarray(a.astype(np.uint8))
def bright_sheet(n): return lambda im: _join([brighten_top(c) for c in _cells(im, n)])

def stretch_up(c, k):
    """칸 안 그림을 발 아래끝(바닥)에 붙인 채 세로로 k 배"""
    bb = _bbox(c)
    if not bb: return c
    h = bb[3] - bb[1]; nh = int(h * k); body = c.crop((0, bb[1], CELL, bb[3])).resize((CELL, nh), Image.BICUBIC)
    out = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0)); out.paste(body, (0, max(0, bb[3] - nh)) if bb[3] - nh >= 0 else (0, 0)); return out

def chain(*fs):
    def g(im):
        for f in fs: im = f(im)
        return im
    return g
def per_cell(n, ops):
    """ops: {칸 번호: 함수(c)}"""
    return lambda im: _join([ops[i](c) if i in ops else c for i, c in enumerate(_cells(im, n))])

FIX = {}
for _k, _n in (('idle_side', 4), ('walk_side', 6), ('atk_side', 6), ('hit_side', 3), ('walk_up', 4), ('atk_up', 6), ('walk_down', 4), ('atk_down', 6), ('death_side', 6)):
    FIX[('01', _k)] = bright_sheet(_n)  # 검은 뿌리: 위쪽 결 14% 밝게(사몽 바닥에 묻힘)
FIX[('01', 'atk_up')] = chain(per_cell(6, {2: lambda c: stretch_up(c, 1.3), 3: lambda c: stretch_up(c, 1.3)}), bright_sheet(6))  # 위 공격 3·4칸 뿌리 30% 더 뻗게
FIX[('01', 'atk_down')] = chain(per_cell(6, {3: lambda c: stretch_up(c, .82)}), bright_sheet(6))  # 정면 공격 4칸 솟구침 줄임
for _k, _n in (('idle_side', 4), ('walk_side', 6), ('atk_side', 6), ('hit_side', 3), ('walk_down', 4), ('atk_down', 6)):
    FIX[('03', _k)] = face_sheet(_n, front=_k.endswith('down'))  # 순찰자: 얼굴 비우기(최종본)
FIX[('03', 'death_side')] = death_face
MASSFEET = {('01', 'walk_down'), ('01', 'atk_down')}  # 정면 칸: 발 줄을 뻗은 뿌리 끝이 아니라 몸통 밑에

def mass_bottom(c):
    a = np.asarray(c.getchannel('A')) > 40; rows = a.sum(1); m = rows.max()
    return int(np.where(rows >= m * .4)[0][-1]) if m else FOOT

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def main():
    src = sys.argv[1]; apply = '--apply' in sys.argv
    out = {}; bad = 0; casts = {}
    for num, (slug, name) in BODY.items():
        M = {'name': name, 'r2185': num, 'full': 1, 'anyRef': 1, 'idle': [], 'block': [], 'cell': CELL, 'foot': FOOT, 'cx': CX, 'sheets': {}}; stand = []
        for key, n in NEED.items():
            p = os.path.join(src, num, f'{key}{n}.png')
            if not os.path.exists(p): print('없음', p); bad += 1; continue
            im = Image.open(p).convert('RGBA')
            if (num, key) in FIX: im = FIX[(num, key)](im)
            errs, feet, bodies = A94.check(im, n, False)
            if key == 'death_side': errs = [e for e in errs if '발 y=' not in e and '비었음' not in e]  # 흩어져 사라지는 끝 칸은 발 줄·빈 칸 허용
            for e in errs: print(num, key, e); bad += 1
            if (num, key) in MASSFEET:
                mb = [mass_bottom(c) for c in _cells(im, n)]; ref = sorted(mb)[len(mb) // 2]; feet = [mb_i + FOOT - ref for mb_i in mb]
            print(num, key, 'sha', sha(p)[:12], 'feet', feet)
            if key.split('_')[0] in ('idle', 'walk', 'hit'): stand += bodies
            rel = f'assets/r2185/{slug}/{key}{n}.webp'
            if key == 'death_side': feet = [f if 470 <= f <= 500 else FOOT for f in feet]  # 사라지는 칸은 기준 발 줄
            M['sheets'][key] = {'path': rel, 'n': n, 'feet': feet}
            if apply:
                dst = os.path.join(ROOT, 'r96', 'runtime-text', rel); os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=90, method=6)
        if num in CASTS:
            cn, csrc, cslug, cfn = CASTS[num]
            cim = cfn()(Image.open(os.path.join(ROOT, 'r96', 'runtime-text', csrc)).convert('RGBA')); crel = f'assets/r2185/{cslug}/cast_side6.webp'; casts[cn] = crel
        if apply and num in CASTS:
            dst = os.path.join(ROOT, 'r96', 'runtime-text', crel); os.makedirs(os.path.dirname(dst), exist_ok=True); cim.save(dst, 'WEBP', quality=90, method=6)
        stand = sorted(x for x in stand if x > 0); M['vis'] = max(250, stand[len(stand) // 2]) if stand else 340
        print(num, name, 'vis', M['vis']); out['@samongboss:' + name] = M
    if bad: print('오류', bad); sys.exit(1)
    if apply:
        js = ("// R2185 Dots SW-2D-R1516C 사몽 보스 새 몸(코어 아래의 검은 뿌리·순찰자) 표 — scripts/r2185-dots-apply.py 가 만든다.\n"
              "// R1464 표('@samongboss:')와 같은 키. index.html 에서 samong-boss-dots-r1464-data.js 보다 먼저 불러야 R1464 가 시전 자세를 이 표에 붙인다.\n"
              "(function(){'use strict';const D=" + json.dumps(out, ensure_ascii=False, separators=(',', ':')) +
              ";const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(T&&T.enemies){for(const k in D)T.enemies[k]=D[k];}"
              "window.__STORYWORLD_SAMONG_BOSS_R2185__=Object.freeze({rev:'R2185-dots-1',names:Object.keys(D).map(k=>k.slice(13))});})();\n")
        for d in ('client-source', 'runtime-text'):
            open(os.path.join(ROOT, 'r96', d, 'samong-boss-dots-r2185-data.js'), 'w', encoding='utf-8').write(js)
        js2 = ("// R2185 R1464 시전 자세(cast_side6)를 손질한 새 파일로 바꿈(순찰자 얼굴 비우기·검은 뿌리 위쪽 결 밝게) — scripts/r2185-dots-apply.py 가 만든다.\n"
               "// samong-boss-dots-r1464-data.js 뒤에 불러온다(그 표의 cast 객체 경로만 바꿈; 원본 R1464 파일은 그대로).\n"
               "(function(){'use strict';const C=" + json.dumps(casts, ensure_ascii=False, separators=(',', ':')) + ";const R=window.__STORYWORLD_SAMONG_BOSS_DOTS_R1464__,T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;"
               "for(const n in C){const a=R&&R.cast&&R.cast[n],b=T&&T.enemies&&T.enemies['@samongboss:'+n]&&T.enemies['@samongboss:'+n].sheets&&T.enemies['@samongboss:'+n].sheets.cast_side;if(a)a.path=C[n];if(b&&b!==a)b.path=C[n];}})();\n")
        for d in ('client-source', 'runtime-text'):
            open(os.path.join(ROOT, 'r96', d, 'samong-boss-cast-r2185.js'), 'w', encoding='utf-8').write(js2)
        print('적용', list(out))

if __name__ == '__main__':
    main()
