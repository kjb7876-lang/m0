"""R2860 영물 3D 짓기: 원화 한 칸을 부위마다 오려 부풀려(실루엣 그대로) 뼈를 심고 glb 로 낸다.
좌표는 모두 원화 화소(한 칸 256). 모델은 앞 +Z, 위 +Y, 오른쪽 -X, 크기 1 = 원화 한 칸."""
import json, math, struct, io
import numpy as np, cv2, triangle
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from scipy.ndimage import distance_transform_edt, map_coordinates, gaussian_filter
ART = __file__.rsplit('/tools/', 1)[0] + '/runtime-text/assets/'
K = 4           # 물감 확대
F = 256.0

def poly_mask(poly, k):
    m = np.zeros((256 * k, 256 * k), np.uint8)
    cv2.fillPoly(m, [np.round(np.array(poly, float) * k).astype(np.int32)], 1)
    return m > 0

class Beast:
    def __init__(s, sheet, frame=0, ground=None, clean=1.0, fill=None):
        im = np.array(Image.open(ART + sheet).convert('RGBA'))[:256, frame * 256:frame * 256 + 256].astype(np.float32)
        al = im[..., 3]
        # 가장자리의 반투명·테 색을 안쪽 색으로 바꾼다
        solid = distance_transform_edt(al > 200) > clean
        ix = distance_transform_edt(~solid, return_distances=False, return_indices=True)
        rgb = im[..., :3][ix[0], ix[1]]
        s.tex = np.clip(cv2.resize(rgb, None, fx=K, fy=K, interpolation=cv2.INTER_LANCZOS4), 0, 255)
        s.alpha = cv2.resize(al, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)
        s.bones, s.parts, s.clips = [], [], {}
        s.ground = ground if ground is not None else np.where(al > 90)[0].max()
    def pop(s, poly, gain=.5, blur=5.0, lift=0.0, eye=()):
        """얼굴처럼 작은 자리의 명암을 또렷하게(R2865): 넓게 흐린 그림과의 차이를 gain 만큼 더하고 lift 만큼 밝힌다. eye = [(u, v, r)] 는 더 짙게"""
        m = cv2.GaussianBlur(poly_mask(poly, K).astype(np.float32), (0, 0), 2.5 * K)[..., None]
        L = s.tex.mean(2, keepdims=True); d = L - cv2.GaussianBlur(L, (0, 0), blur * K)[..., None]; T = s.tex * (1 + m * np.clip(d * gain / np.maximum(L, 24), -.5, .5) + m * lift)
        for u, v, r in eye:
            yy, xx = np.mgrid[:256 * K, :256 * K]; q = np.exp(-(((xx / K - u) ** 2 + (yy / K - v) ** 2) / r ** 2) ** 2)[..., None]; T = T * (1 - .62 * q)
        s.tex = np.clip(T, 0, 255)
    # ---- 뼈: (이름, 부모, z, y, x) 원화 좌표
    def bone(s, name, parent, u, v, x=0.0):
        s.bones.append(dict(n=name, p=parent, u=u, v=v, x=x)); return name
    def pos(s, u, v, x): return np.array([x, s.ground - v, u - 128.0]) / F
    # ---- 부위
    def part(s, name, poly, bones, thick=.75, cap=99, x=0.0, area=9.0, tilt=0.0, hinge=None, both=False, map3=None,
             soft=4.0, use_alpha=True, pull=1.6, shade=1.0, rim=0.0, alpha_min=110, keep=1, uvshift=None, bend=None, wrap=.9):
        """thick 두께 배율, cap 반두께 한도(화소), x 좌우 자리, tilt hinge 축 둘레로 바깥으로 눕힘(도), both 양쪽에 하나씩"""
        g = 2; m = poly_mask(poly, g)
        if use_alpha: m &= cv2.resize(s.alpha, (256 * g, 256 * g), interpolation=cv2.INTER_AREA) > alpha_min
        m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4)
        order = 1 + np.argsort(-st[1:, 4])[:keep]
        m = np.isin(lab, order)
        cs, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        m = np.zeros_like(m, np.uint8); cv2.drawContours(m, cs, -1, 1, -1); m = m > 0
        # 부풀리기: 안쪽에서 u'' = -4, 높이 = √u
        idx = -np.ones(m.shape, int); yy, xx = np.where(m); idx[yy, xx] = np.arange(len(yy)); N = len(yy)
        R, C, V = [np.arange(N)], [np.arange(N)], [np.full(N, 4.0)]
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            y2, x2 = np.clip(yy + dy, 0, m.shape[0] - 1), np.clip(xx + dx, 0, m.shape[1] - 1); j = idx[y2, x2]; ok = j >= 0
            R.append(np.where(ok)[0]); C.append(j[ok]); V.append(np.full(ok.sum(), -1.0))
        u = spsolve(coo_matrix((np.concatenate(V), (np.concatenate(R), np.concatenate(C))), (N, N)).tocsr(), np.full(N, 4.0))
        H = np.zeros(m.shape); H[yy, xx] = np.sqrt(np.maximum(u, 0)) / g * thick
        H = cap * np.tanh(H / cap) if cap < 90 else H
        dist = distance_transform_edt(m)
        gy, gx = np.gradient(gaussian_filter(dist, 1.5))
        for c in cs:
            if len(c) < 8: continue
            c = c[:, 0, :].astype(float) + .5
            c = cv2.approxPolyDP(c.astype(np.float32)[:, None], .8, True)[:, 0].astype(float)
            if len(c) < 3: continue
            # 긴 변은 나눠 고르게
            P = []
            for a, b in zip(c, np.roll(c, -1, 0)):
                k = max(1, int(np.linalg.norm(b - a) / (2.2 * g * math.sqrt(area) * .7))); P += [a + (b - a) * i / k for i in range(k)]
            P = np.array(P); seg = np.stack([np.arange(len(P)), np.roll(np.arange(len(P)), -1)], 1)
            T = triangle.triangulate(dict(vertices=P, segments=seg), f'pq28a{area * g * g:.2f}')
            q, tri = T['vertices'], T['triangles']; e = T['vertex_markers'][:, 0] > 0
            smp = lambda A, o=1: map_coordinates(A, [q[:, 1] - .5, q[:, 0] - .5], order=o, mode='nearest')
            # 세 꼭짓점이 모두 가장자리인 뾰족한 끝은 가운데 점을 더해 두께를 준다
            fl = e[tri].all(1)
            if fl.any():
                c0 = q[tri[fl]].mean(1); k0 = len(q) + np.arange(len(c0)); a3 = tri[fl]
                q = np.concatenate([q, c0]); e = np.concatenate([e, np.zeros(len(c0), bool)])
                tri = np.concatenate([tri[~fl], np.stack([a3[:, 0], a3[:, 1], k0], 1), np.stack([a3[:, 1], a3[:, 2], k0], 1), np.stack([a3[:, 2], a3[:, 0], k0], 1)])
            h = np.where(e, rim, smp(H)); d = smp(dist) / g
            # 등·배로 넘어가는 가장자리는 안쪽 그림을 접어 넣어 결이 늘어지지 않게 한다
            gxy = np.stack([smp(gx), smp(gy)], 1); gxy /= np.maximum(1e-3, np.linalg.norm(gxy, axis=1))[:, None]; far = q + gxy * 3.6 * g
            fold = map_coordinates(H, [far[:, 1] - .5, far[:, 0] - .5], order=1, mode='nearest') * wrap + 2.4
            thin = np.clip(map_coordinates(dist, [far[:, 1] - .5, far[:, 0] - .5], order=1, mode='nearest') / g / 3.2, .2, 1.0)
            ins = lambda k: (lambda r: map_coordinates(dist, [r[:, 1] - .5, r[:, 0] - .5], order=1, mode='nearest') / g > 1.2)(q + gxy * k[:, None] * g)
            for _ in range(5): fold = np.where(ins(fold), fold, fold * .65)
            inn = np.where(e, np.maximum(pull, fold), np.maximum(0, pull - d))[:, None] * np.stack([smp(gx), smp(gy)], 1) / np.maximum(1e-3, np.hypot(smp(gx), smp(gy)))[:, None]
            p2 = q / g; uv = p2 + inn
            if uvshift is not None: uv = np.array([uvshift(*c) for c in uv], float)
            s.parts.append(dict(name=name, p=p2, uv=uv, h=h, e=e, tri=tri, bones=bones, x=x, tilt=tilt, hinge=hinge, both=both, map3=map3, soft=soft, shade=shade, bend=bend, ink=np.where(e, thin, 1.0)))
    # ---- 모두 합쳐 꼭짓점으로
    def mesh(s):
        names = [b['n'] for b in s.bones]; J = {b['n']: s.pos(b['u'], b['v'], b['x']) for b in s.bones}; kids = {}
        for b in s.bones: kids.setdefault(b['p'], []).append(b['n'])
        end = {b['n']: s.pos(*b['tip']) if 'tip' in b else None for b in s.bones}
        VP, VU, VJ, VW, IX, VC = [], [], [], [], [], []; base = 0
        for P in s.parts:
            for side in ((1, -1) if P['both'] else (0,)):
                for lay in (1, -1):
                    x = P['h'] * lay; pu, pv = P['p'][:, 0], P['p'][:, 1]
                    if P['map3']: X = np.array([P['map3'](a, b, c) for a, b, c in zip(pu, pv, x)])   # (x 바깥, 위, 앞) 화소
                    else:
                        if P['bend']: x = x + P['bend'](pu, pv)
                        X = np.stack([x, s.ground - pv, pu - 128], 1)
                    if P['tilt']:
                        a = math.radians(P['tilt']); h0 = np.array([0, s.ground - P['hinge'][1], 0]); dv = P['hinge'][2] if len(P['hinge']) > 2 else 'z'
                        if dv == 'z': Y = X[:, 1] - h0[1]; X = np.stack([X[:, 0] * math.cos(a) + Y * math.sin(a), h0[1] + Y * math.cos(a) - X[:, 0] * math.sin(a), X[:, 2]], 1)
                        else: Z = X[:, 2] - (P['hinge'][0] - 128); X = np.stack([X[:, 0] * math.cos(a) + Z * math.sin(a), X[:, 1], P['hinge'][0] - 128 + Z * math.cos(a) - X[:, 0] * math.sin(a)], 1)
                    X[:, 0] += P['x']
                    if side == -1: X[:, 0] *= -1
                    X = X / F
                    bn = [b + ('L' if side == 1 else 'R') if P['both'] and b + 'L' in names else b for b in P['bones']]
                    D = []
                    for b in bn:
                        a = J[b]; tips = [J[k] for k in kids.get(b, []) if k in bn] or ([end[b]] if end[b] is not None else [])
                        if not tips: D.append(np.linalg.norm(X - a, axis=1)); continue
                        t = tips[0]; ab = t - a; k = np.clip(((X - a) @ ab) / max(1e-9, ab @ ab), 0, 1)[:, None]; D.append(np.linalg.norm(X - a - ab * k, axis=1))
                    D = np.array(D).T * F; w = 1 / (D + 1.5) ** P['soft']; w /= w.sum(1, keepdims=True)
                    o = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, o, 1); ww = np.where(ww < .02, 0, ww); ww /= ww.sum(1, keepdims=True)
                    jj = np.array([names.index(b) for b in bn])[o]
                    if ww.shape[1] < 4: ww = np.pad(ww, ((0, 0), (0, 4 - ww.shape[1]))); jj = np.pad(jj, ((0, 0), (0, 4 - jj.shape[1])))
                    flip = (lay == 1) ^ (side == -1)
                    if P['map3']: flip = not flip
                    t = P['tri'] if not flip else P['tri'][:, ::-1]
                    VP.append(X); VU.append(P['uv'] / F); VJ.append(np.where(ww > 0, jj, 0)); VW.append(ww); VC.append(np.stack([np.full(len(X), P['shade']), P['ink']], 1)); IX.append(t + base); base += len(X)
        P = np.concatenate(VP); I = np.concatenate(IX)
        # 앞뒷면이 만나는 테두리는 법선을 함께 쓴다
        n = np.zeros_like(P); f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
        for k in range(3): np.add.at(n, I[:, k], f)
        key = np.round(P * 4096).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); g = np.zeros((inv.max() + 1, 3)); np.add.at(g, inv, n); n = g[inv]
        n /= np.maximum(1e-12, np.linalg.norm(n, axis=1, keepdims=True))
        return P.astype(np.float32), n, np.concatenate(VU), np.concatenate(VJ), np.concatenate(VW), np.concatenate(VC), I.astype(np.uint32)
    # ---- 동작: fn(t 0~1) → {뼈:(rx,ry,rz 도)} 와 '_'+뼈:(dx,dy,dz 화소)
    def clip(s, name, dur, fn, fps=24): s.clips[name] = (dur, fn, fps)
    def save(s, path, q=88, size=768, extra=None):
        P, Nn, U, J, W, C, I = s.mesh(); u0, u1 = np.maximum(0, U.min(0) - .01), np.minimum(1, U.max(0) + .01)
        T = s.tex; a, b = (u0 * F * K).astype(int), np.ceil(u1 * F * K).astype(int); T = T[a[1]:b[1], a[0]:b[0]]
        k = size / max(T.shape[:2]); sh = (int(round(T.shape[1] * k)), int(round(T.shape[0] * k))); T = cv2.resize(T, sh, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
        T = np.clip(T + (T - cv2.GaussianBlur(T, (0, 0), 1.6)) * .55, 0, 255).astype(np.uint8)
        buf = io.BytesIO(); Image.fromarray(T).save(buf, 'WEBP', quality=q, method=6); tex = buf.getvalue()
        U = (U * F * K - a) / (b - a)
        blob = bytearray(); views, acc = [], []
        def add(data, ct, ty, norm=False, target=None, mm=False, stride=None):
            while len(blob) % 4: blob.append(0)
            raw = data.tobytes(); v = dict(buffer=0, byteOffset=len(blob), byteLength=len(raw))
            if target: v['target'] = target
            if stride: v['byteStride'] = stride
            views.append(v); blob.extend(raw); A = dict(bufferView=len(views) - 1, componentType=ct, count=len(data), type=ty)
            if norm: A['normalized'] = True
            if mm: A['min'] = np.atleast_1d(data.min(0)).tolist(); A['max'] = np.atleast_1d(data.max(0)).tolist()
            acc.append(A); return len(acc) - 1
        n4 = np.zeros((len(P), 4), np.int8); n4[:, :3] = np.round(Nn * 127); w = np.round(W * 255).astype(int); w[np.arange(len(w)), w.argmax(1)] += 255 - w.sum(1)
        c4 = np.full((len(P), 4), 255, np.uint8); c4[:, :3] = np.clip(C[:, :1] * 255, 0, 255); c4[:, 3] = np.clip(C[:, 1] * 255, 0, 255)   # 알파 = 먹선 굵기
        at = dict(POSITION=add(P, 5126, 'VEC3', target=34962, mm=True), NORMAL=add(n4, 5120, 'VEC3', True, 34962, stride=4), TEXCOORD_0=add(np.clip(np.round(U * 65535), 0, 65535).astype(np.uint16), 5123, 'VEC2', True, 34962),
                  JOINTS_0=add(J.astype(np.uint8), 5121, 'VEC4', target=34962), WEIGHTS_0=add(w.astype(np.uint8), 5121, 'VEC4', True, 34962), COLOR_0=add(c4, 5121, 'VEC4', True, 34962))
        ix = add(I.reshape(-1).astype(np.uint16 if len(P) < 65536 else np.uint32), 5123 if len(P) < 65536 else 5125, 'SCALAR', target=34963)
        names = [b['n'] for b in s.bones]; G = {b['n']: s.pos(b['u'], b['v'], b['x']) for b in s.bones}
        inv = np.tile(np.eye(4, dtype=np.float32), (len(names), 1, 1))
        for i, n in enumerate(names): inv[i, 3, :3] = -G[n]
        ib = add(inv.reshape(-1, 16).astype(np.float32), 5126, 'MAT4')
        nodes = []
        for b in s.bones:
            loc = G[b['n']] - (G[b['p']] if b['p'] else 0); o = dict(name=b['n'], translation=[float(v) for v in loc]); ch = [i for i, c in enumerate(s.bones) if c['p'] == b['n']]
            if ch: o['children'] = ch
            b['loc'] = loc; nodes.append(o)
        nodes.append(dict(name='body', mesh=0, skin=0)); nodes.append(dict(name='beast', children=[len(nodes) - 1] + [i for i, b in enumerate(s.bones) if not b['p']], extras=extra or {}))
        anims = []; tcache = {}
        for name, (dur, fn, fps) in s.clips.items():
            n = max(2, int(round(dur * fps)) + 1); ts = np.linspace(0, dur, n).astype(np.float32); rows = [fn(i / (n - 1)) for i in range(n)]
            ti = add(ts, 5126, 'SCALAR', mm=True); smps, chs = [], []
            for i, b in enumerate(s.bones):
                if any(b['n'] in r for r in rows):
                    Q = np.array([quat(*r.get(b['n'], (0, 0, 0))) for r in rows], np.float32)
                    for k in range(1, n):
                        if Q[k] @ Q[k - 1] < 0: Q[k] *= -1
                    q16 = np.round(Q * 32767).astype(np.int16); smps.append(dict(input=ti, output=add(q16, 5122, 'VEC4', True), interpolation='LINEAR')); chs.append(dict(sampler=len(smps) - 1, target=dict(node=i, path='rotation')))
                else: smps.append(dict(input=ti, output=add(np.tile(np.array([0, 0, 0, 32767], np.int16), (n, 1)), 5122, 'VEC4', True), interpolation='LINEAR')); chs.append(dict(sampler=len(smps) - 1, target=dict(node=i, path='rotation')))
                if any('_' + b['n'] in r for r in rows) or i == 0:
                    L = np.array([b['loc'] + np.array(r.get('_' + b['n'], (0, 0, 0))) / F for r in rows], np.float32); smps.append(dict(input=ti, output=add(L, 5126, 'VEC3'), interpolation='LINEAR')); chs.append(dict(sampler=len(smps) - 1, target=dict(node=i, path='translation')))
            anims.append(dict(name=name, samplers=smps, channels=chs))
        while len(blob) % 4: blob.append(0)
        views.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(tex))); blob.extend(tex)
        while len(blob) % 4: blob.append(0)
        J0 = dict(asset=dict(version='2.0', generator='StoryWorld r2860'), extensionsUsed=['EXT_texture_webp'], extensionsRequired=['EXT_texture_webp'], scene=0, scenes=[dict(nodes=[len(nodes) - 1])], nodes=nodes,
                  meshes=[dict(name='beast', primitives=[dict(attributes=at, indices=ix, material=0)])], skins=[dict(joints=list(range(len(names))), inverseBindMatrices=ib)],
                  materials=[dict(name='paint', pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=1), doubleSided=True)],
                  textures=[dict(sampler=0, extensions=dict(EXT_texture_webp=dict(source=0)))], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], images=[dict(bufferView=len(views) - 1, mimeType='image/webp')],
                  animations=anims, accessors=acc, bufferViews=views, buffers=[dict(byteLength=len(blob))])
        js = json.dumps(J0, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
        open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x4E4942) + bytes(blob))
        print(path.split('/')[-1], 'tris', len(I), 'verts', len(P), 'tex', len(tex), 'bytes', 28 + len(js) + len(blob))

def quat(rx, ry, rz):
    """도. 먼저 rx(고개 숙임 +), 다음 rz, 다음 ry"""
    a, b, c = [math.radians(v) / 2 for v in (rx, ry, rz)]
    def mul(p, q): x1, y1, z1, w1 = p; x2, y2, z2, w2 = q; return (w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2)
    return mul(mul((0, math.sin(b), 0, math.cos(b)), (0, 0, math.sin(c), math.cos(c))), (math.sin(a), 0, 0, math.cos(a)))
S = lambda t: math.sin(2 * math.pi * t)
def key(t, rows):
    """rows [(시각, 값 …)] 부드럽게 잇기"""
    if t <= rows[0][0]: return rows[0][1]
    for (a, x), (b, y) in zip(rows, rows[1:]):
        if t <= b:
            k = (t - a) / (b - a); k = k * k * (3 - 2 * k); return tuple(p + (q - p) * k for p, q in zip(x, y)) if isinstance(x, tuple) else x + (y - x) * k
    return rows[-1][1]

def grid(X0, Y0, V0):
    """확대해 본 눈금 그림(한 화소 = 원화 1/3.906)의 좌표를 원화 좌표로"""
    k = 1000 / 256
    def one(p): return ((p[0] - X0) / k, V0 + (p[1] - Y0) / k)
    return lambda *p: one(p[0]) if len(p) == 1 and not isinstance(p[0], list) else [one(q) for q in (p[0] if len(p) == 1 else p)]
def disc(c, r, n=20): return [(c[0] + r * math.cos(2 * math.pi * i / n), c[1] + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
