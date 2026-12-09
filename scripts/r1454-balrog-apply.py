#!/usr/bin/env python3
"""R1454 발록 보스 새 2D 시트 — 사용자가 Gemini(나노바나나)로 만든 초록(#00FF00) 배경 시트 9장을 게임 규격(R1377 칸 512·발 줄 488·가운데 256)으로 맞춘다.
사용자 2026-12-09 "제미나이 나노바나나로 발록보스 퀄높게 스프라이트 생성" → 시트 9장 업로드(죽음6·피격3·대기4·공격 옆/위/아래 6·걷기 옆6/위4/아래4).

사용: python3 scripts/r1454-balrog-apply.py <원본 폴더(시트이름.png)> <출력 폴더> [--apply]
  --apply 이면 r96/runtime-text/assets/r1454/balrog/ 에 webp 와 r96/client-source/mob-2d-r1454-data.js 를 쓴다.

손질(이미지 처리만, PIL+numpy — 이 스크립트는 CI 검사가 아니다):
 ① 초록 빼기: 알파 = 초록 넘침(g-max(r,b))의 반대, 가장자리 초록 번짐은 g 를 max(r,b) 로 눌러 지운다(불꽃 노랑은 r>g 라 그대로).
 ② Gemini 반짝이 워터마크(시트 오른쪽 아래 흰 별): 오른쪽 아래 상자 안 밝고 채도 낮은 점만 지운다.
 ③ 죽음 시트 칸 사이 세로 테두리 줄, 칸 좌우 끝에 닿은 이웃 칸 조각을 지운다.
 ④ 옆 걷기 3·4칸 다리 잔상(반투명 어두운 다리): 그 두 칸만 반투명·어두운 점을 지운다.
 ⑤ 위 공격: Gemini 가 2~4칸을 앞모습으로 그렸다 → 등 모습 칸(0·1·5)과 위 걷기 칸(검을 내린 등 모습)으로 6칸을 다시 엮는다.
 ⑥ 크기: 시트마다 평소 자세(대기·걷기·피격 = 모든 칸 중앙값, 공격 = 첫·끝 칸, 죽음 = 첫 칸)의 몸 키를 같은 값으로, 발 줄은 칸마다 488, 가로는 시트마다 발 가운데 중앙값을 256 에(칸 안 움직임은 그대로).
"""
import os, sys, json, hashlib, statistics
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CELL, FOOT, CX, PAD = 512, 488, 256, 6
SHEETS = {'idle_side': 4, 'walk_side': 6, 'walk_up': 4, 'walk_down': 4, 'atk_side': 6, 'atk_up': 6, 'atk_down': 6, 'hit_side': 3, 'death_side': 6}
KEYS = ['dist06-boss@dist06', 'dist06-boss@ep1a09b']  # 문 앞(본편 제6구역)·결전의 날 발록 — 같은 인물
REL = 'assets/r1454/balrog'
# 12-09 13:47Z 사용자가 약점 3장(옆 걷기·위 공격 전부 등·아래 공격 앞모습)을 다시 뽑아 올림 → r2 원본엔 ④⑤ 손질이 필요 없다(첫 판은 원본 폴더 r1/)
GHOST = ()          # 첫 판 옆 걷기: (3, 4)
REBUILD_UP = False  # 첫 판 위 공격: True
GREY_LEG, LEG_DARK = 1500, .45  # R1454b 원본 칸 기준 회색 다리 덩어리 최소 크기(px)·어둡게 배율

def key_green(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    BG = (10., 250., 0.); mx = np.maximum(r, b); gx = np.clip(g - mx, 0, 255)
    # 회색 몸이 초록에 섞였다고 보면 a = (240-gx)/240 — 이보다 크게 잡으면 불꽃 테두리가 노란 초록 띠로 남는다(1차 시안)
    k = np.clip((240 - gx) / 240, 0, 1); k = np.where(k < .1, 0, np.clip((k - .1) / .9, 0, 1)); al = k * 255; k = np.maximum(k, 1e-3); ib = 1 - k
    # 바탕 초록을 덜어 낸 본디 색(반투명 연기·불꽃 가장자리가 초록으로 물들지 않게), g 는 max(r,b) 를 넘지 않게
    R = np.clip((r - ib * BG[0]) / k, 0, 255); B = np.clip((b - ib * BG[2]) / k, 0, 255); G = np.clip((g - ib * BG[1]) / k, 0, 255)
    G = np.minimum(G, np.maximum(R, B)); warm = R > B + 40; G = np.where(warm, np.minimum(G, R * .9), G)
    G = np.where(k < .92, np.maximum(G, np.minimum(R, B)), G)  # 반투명 연기가 분홍(G<R,B)으로 뜨지 않게
    # 옅은 점(알파 .4 미만)을 1/a 로 펴면 바탕 초록의 잡티가 흰 티끌로 핀다 → 밝고 채도 낮은 옅은 점은 지운다(불꽃 무리는 주황이라 남음)
    L = .3 * R + .59 * G + .11 * B; sat = np.maximum(np.maximum(R, G), B) - np.minimum(np.minimum(R, G), B)
    al = np.where((k < .4) & (L > 140) & (sat < 60), 0, al)
    return np.dstack([R, G, B, al]).astype(np.uint8)

def lum(o): return .3 * o[..., 0] + .59 * o[..., 1] + .11 * o[..., 2]

def unmark(o):
    """Gemini 반짝이 별: 모든 시트에서 (w-120, h-120) 중심 반지름 32 안. 초록 위(반투명)는 지우고, 재 더미 위(불투명·밝은 회색)는 재 색으로 어둡게"""
    h, w = o.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; disk = (yy - (h - 120)) ** 2 + (xx - (w - 120)) ** 2 <= 32 ** 2
    f = o.astype(np.float32); L = lum(f); sat = f[..., :3].max(-1) - f[..., :3].min(-1)
    lite = disk & (L > 110) & (sat < 70); faint = lite & (o[..., 3] < 200)  # 별 모양 점만(불꽃 무리에 둥근 구멍 안 나게)
    o[..., 3][faint] = 0; solid = lite & ~faint; o[..., :3][solid] = (f[..., :3][solid] * .55).astype(np.uint8)
    return int(faint.sum() + solid.sum())

def comps(mask):
    """4-이웃 연결 덩어리 라벨(작은 그림이라 단순 BFS)"""
    from collections import deque
    H, W = mask.shape; lab = np.zeros((H, W), np.int32); n = 0; sizes = [0]; boxes = [None]
    ys, xs = np.nonzero(mask)
    for y, x in zip(ys, xs):
        if lab[y, x]: continue
        n += 1; q = deque([(y, x)]); lab[y, x] = n; cnt = 0; bx = [x, y, x, y]
        while q:
            cy, cx = q.popleft(); cnt += 1
            if cx < bx[0]: bx[0] = cx
            if cx > bx[2]: bx[2] = cx
            if cy < bx[1]: bx[1] = cy
            if cy > bx[3]: bx[3] = cy
            for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; q.append((ny, nx))
        sizes.append(cnt); boxes.append(bx)
    return lab, sizes, boxes

def clean_cell(c, keep_frac):
    """칸 좌우 끝에 닿은 조각(이웃 칸 몸)과 keep_frac 미만 작은 조각 지우기 — 1/4 크기로 라벨"""
    a = c[..., 3]; H4, W4 = a.shape[0] // 4, a.shape[1] // 4; small = a[:H4 * 4, :W4 * 4].reshape(H4, 4, W4, 4).max((1, 3)) > 30; lab, sizes, boxes = comps(small)
    if len(sizes) <= 1: return c
    big = int(np.argmax(sizes)); tot = sum(sizes); W = small.shape[1]; drop = np.zeros(len(sizes), bool)
    for i in range(1, len(sizes)):
        if i == big: continue
        edge = boxes[i][0] <= 1 or boxes[i][2] >= W - 2
        if edge or sizes[i] < tot * keep_frac: drop[i] = True
    m = np.zeros(a.shape, bool); m[:H4 * 4, :W4 * 4] = np.repeat(np.repeat(drop[lab], 4, 0), 4, 1)
    c = c.copy(); c[..., 3][m] = 0; return c

def rows_span(a, thr=40):
    rows = (a > thr).sum(1); m = rows.max()
    if m == 0: return None
    ys = np.nonzero(rows >= m * .12)[0]; return int(ys[0]), int(ys[-1]) + 1

def measure(c):
    a = c[..., 3]; sp = rows_span(a)
    if not sp: return None
    top, foot = sp; h = foot - top
    band = a[max(top, foot - max(4, h // 10)):foot] > 40; xs = np.nonzero(band.any(0))[0]
    fx = float((xs[0] + xs[-1]) / 2) if len(xs) else c.shape[1] / 2
    return {'top': top, 'foot': foot, 'h': h, 'fx': fx}

def split(o, n):
    w = o.shape[1] // n; return [o[:, i * w:(i + 1) * w].copy() for i in range(n)]

def load(src, sk, n, log):
    o = key_green(Image.open(os.path.join(src, f'{sk}{n}.png')))
    log[sk] = {'watermark_px': 0 if os.environ.get('R1454_RAW') else unmark(o)}  # R1454_RAW=1: 검사 확인용(별 안 지움)
    if sk == 'death_side':  # 칸 사이 세로 테두리
        w = o.shape[1] // n
        for i in range(1, n): o[:, i * w - 5:i * w + 5, 3] = 0
    cells = split(o, n)
    if sk == 'walk_side' and GHOST:  # ④ 다리 잔상 = 3·4칸에 세 번째 다리(옅은 회색·불투명, 들린 다리)가 덧그려짐 → 그 덩어리와 테두리만 지운다
        from PIL import ImageFilter
        for i in GHOST:
            c = cells[i]; f = c.astype(np.float32); L = lum(f); sat = f[..., :3].max(-1) - f[..., :3].min(-1); H = c.shape[0]
            m = (L > 40) & (L < 150) & (sat < 48) & (c[..., 3] > 100); m[:int(H * .62)] = False; m[:, int(c.shape[1] * .5):] = False
            lab, sizes, boxes = comps(m)
            if len(sizes) > 1:
                big = int(np.argmax(sizes)); g = lab == big
                g = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(21))) > 0
                c[..., 3][g] = 0; log[sk][f'ghost_px_{i}'] = int(g.sum())
    if sk == 'walk_side':  # R1454b ⑧ 뒷다리 회색: 사용자 3판(12-09 14:22Z)도 지나가는 다리를 회색·반쯤 비친 색으로 그림 → 지우지 않고 몸 색(어둡게·불투명)으로 칠한다
        for i, c in enumerate(cells):
            f = c.astype(np.float32); L = lum(f); sat = f[..., :3].max(-1) - f[..., :3].min(-1); H = c.shape[0]
            m = (L > 45) & (L < 150) & (sat < 48) & (c[..., 3] > 40); m[:int(H * .55)] = False
            lab, sizes, boxes = comps(m)
            for j, sz in enumerate(sizes):
                if j == 0 or sz < GREY_LEG: continue
                g = lab == j; v = f[g]
                v[:, :3] = v[:, :3] * LEG_DARK + np.array([8, 2, 0], np.float32)  # 몸 바탕 검붉은 색
                v[:, 3] = 255; c[g] = np.clip(v, 0, 255).astype(np.uint8)
                log[sk][f'grey_leg_px_{i}'] = log[sk].get(f'grey_leg_px_{i}', 0) + int(sz)
    keep = .002 if sk == 'death_side' else .01
    return [clean_cell(c, keep) for c in cells]

def neutral(sk, M):
    if sk.startswith('atk'): return statistics.median([M[0]['h'], M[-1]['h']])
    if sk.startswith('death'): return M[0]['h']
    return statistics.median([m['h'] for m in M])

def place(c, m, s, ax):
    im = Image.fromarray(c, 'RGBA'); W, H = im.size
    im = im.resize((max(1, round(W * s)), max(1, round(H * s))), Image.LANCZOS)
    out = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
    out.paste(im, (round(CX - ax * s), round(FOOT - m['foot'] * s)))  # 빈 칸에 그대로(마스크 붙이면 알파가 제곱돼 가장자리가 어두워짐)
    return out

def main():
    src, outdir = sys.argv[1], sys.argv[2]; apply = '--apply' in sys.argv; os.makedirs(outdir, exist_ok=True)
    log, data, meas = {}, {}, {}
    for sk, n in SHEETS.items():
        cells = load(src, sk, n, log); M = [measure(c) for c in cells]
        mf = statistics.median([m['foot'] for m in M])
        for m in M:
            if abs(m['foot'] - mf) > 12 * cells[0].shape[0] / CELL: m['foot_raw'] = m['foot']; m['foot'] = mf  # 칼끝·터지는 불이 땅 아래로 내려간 칸
        data[sk] = (cells, M)
    # 크기: 모든 시트 평소 몸 키 → 같은 목표 T. 칸 안에 들어가는 가장 큰 T 를 찾는다(위 PAD, 좌우 PAD)
    def fits(T):
        for sk, (cells, M) in data.items():
            s = T / neutral(sk, M); ax = statistics.median([m['fx'] for m in M])
            for i, (c, m) in enumerate(zip(cells, M)):
                if REBUILD_UP and sk == 'atk_up' and i in (2, 3, 4): continue  # 다시 엮을 때 버리는 앞모습 칸
                a = c[..., 3] > 40; ys, xs = np.nonzero(a.any(1))[0], np.nonzero(a.any(0))[0]
                l = CX + (xs[0] - ax) * s; r = CX + (xs[-1] - ax) * s; t = FOOT + (ys[0] - m['foot']) * s
                if l < PAD or r > CELL - PAD or t < PAD: return sk
        return None
    T = 404
    while T > 250 and fits(T): T -= 2
    print('목표 몸 키', T, '(막힌 시트', fits(T + 2), ')')
    sheets = {}
    for sk, (cells, M) in data.items():
        s = T / neutral(sk, M); ax = statistics.median([m['fx'] for m in M])
        imgs = [place(c, m, s, ax) for c, m in zip(cells, M)]
        sheets[sk] = imgs; meas[sk] = {'scale': round(s, 4), 'neutral_h': neutral(sk, M), 'feet_src': [m['foot'] for m in M]}
    # ⑤ 위 공격 다시 엮기: 등 0·1 + 1(머무름) + 위 걷기 1칸(검 내린 등) ×2 + 등 5
    if REBUILD_UP:
        U, WU = sheets['atk_up'], sheets['walk_up']
        sheets['atk_up'] = [U[0], U[1], U[1], WU[1], WU[1], U[5]]; meas['atk_up']['rebuilt'] = 'atk_up 0,1,1 + walk_up 1,1 + atk_up 5'
    res = {'T': T, 'sheets': {}}
    for sk, imgs in sheets.items():
        n = len(imgs); sheet = Image.new('RGBA', (CELL * n, CELL), (0, 0, 0, 0))
        for i, im in enumerate(imgs): sheet.paste(im, (i * CELL, 0))
        p = os.path.join(outdir, f'{sk}{n}.png'); sheet.save(p)
        res['sheets'][sk] = {'n': n, **meas[sk], **log.get(sk, {})}
        if apply:
            dst = os.path.join(ROOT, 'r96', 'runtime-text', REL, f'{sk}{n}.webp'); os.makedirs(os.path.dirname(dst), exist_ok=True)
            sheet.save(dst, 'WEBP', quality=90, method=6)
    vis = T
    if apply:
        S = {sk: {'path': f'{REL}/{sk}{len(imgs)}.webp', 'n': len(imgs), 'feet': [FOOT] * len(imgs)} for sk, imgs in sheets.items()}
        js = ("// R1454 발록 보스 새 2D 시트 — scripts/r1454-balrog-apply.py 가 만든다(사용자 Gemini 시트 9장, 7분야 8.7 심사 통과분).\n"
              "// 사용자 2026-12-09 \"제미나이 나노바나나로 발록보스 퀄높게 스프라이트\". 문 앞(dist06)·결전의 날(ep1a09b) 발록 둘 다 같은 시트.\n"
              "// 표의 idle(엔진 그림 기준 배우기)·이름은 그대로 두고 sheets·vis 만 바꾼다. death_side 는 R462 재 소멸이 몸 대신 쓴다(mob-death-r462.js r1454).\n"
              "(function(){'use strict';const T=window.__STORYWORLD_MOB_DIR_ART_R1377_DATA__;if(!T||!T.enemies)return;const S="
              + json.dumps(S, ensure_ascii=False, separators=(',', ':')) + ",K=" + json.dumps(KEYS) + ",V=" + str(vis) +
              ";const on=(()=>{try{return JSON.parse(localStorage.getItem('storyworld.r1454.balrog')||'null')?.on!==false;}catch(_){return true;}})();if(!on)return;"
              "for(const k of K){const D=T.enemies[k];if(!D)continue;D.sheets=JSON.parse(JSON.stringify(S));D.vis=V;D.r1454=1;}"
              "window.__STORYWORLD_BALROG_2D_R1454__=Object.freeze({rev:'R1454-1',keys:K.slice(),vis:V});})();\n")
        open(os.path.join(ROOT, 'r96', 'client-source', 'mob-2d-r1454-data.js'), 'w', encoding='utf-8').write(js)
    json.dump(res, open(os.path.join(outdir, 'report.json'), 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(res, ensure_ascii=False))

if __name__ == '__main__':
    main()
