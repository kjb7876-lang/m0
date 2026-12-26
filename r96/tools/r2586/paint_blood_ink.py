# R2586 조종 영웅이 맞을 때 튀는 먹피 그림판을 그린다. 무게와 땅 떨어짐까지 그림 안에서 셈한다(돌려 그리지 않고 좌우만 뒤집어 쓴다).
#   python3 paint_blood_ink.py 나갈그림.webp [미리보기.png]
# 그림판 1920x576: 가로 10장(때), 세로 = 옆으로 튀는 줄기 셋(얕게 맞음 둘, 크게 맞음 하나). 칸 192x192, 맞은 자리 = (.24, .46), 오른쪽으로 튄다
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, map_coordinates
S = 2; N = 10; C = 192; OX, OY = .24, .46
rng = np.random.default_rng(2586)
sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
def noise(w, h, sx, sy):
    """붓결: 가로 sx, 세로 sy 픽셀 크기의 부드러운 잡음 0..1"""
    n = blur(rng.standard_normal((h, w)).astype(np.float32), (sy, sx), mode='wrap')
    return .5+.5*np.clip(n/(2.1*n.std()), -1, 1)
def stroke(A, E, W, pts, wid, hair, dry, rim=1., tone=0., seed=0):
    """한 붓: pts 를 잇는 가운데 줄, wid(0..1) 폭, hair 결 그림, dry 마른 정도(0 젖음 .. 1 마름)"""
    h, w = A.shape; m = wid.max()+3; x0, x1 = int(max(0, pts[:, 0].min()-m)), int(min(w, pts[:, 0].max()+m+1)); y0, y1 = int(max(0, pts[:, 1].min()-m)), int(min(h, pts[:, 1].max()+m+1))
    if x1 <= x0 or y1 <= y0: return
    Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32); best = np.full(X.shape, 1e9, np.float32); U = np.zeros_like(X); V = np.zeros_like(X); L = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]; T = max(L[-1], 1e-3)
    for i in range(len(pts)-1):
        a, b = pts[i], pts[i+1]; d = b-a; l2 = max(d@d, 1e-6); k = np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1])/l2, 0, 1); q = np.hypot(X-a[0]-k*d[0], Y-a[1]-k*d[1]); g = q < best
        best = np.where(g, q, best); U = np.where(g, (L[i]+k*np.sqrt(l2))/T, U); V = np.where(g, np.sign((X-a[0])*d[1]-(Y-a[1])*d[0])*q, V)
    R = np.interp(U, np.linspace(0, 1, len(wid)), wid); hh, hw = hair.shape
    n = map_coordinates(hair, [(V*1.6+seed*37.3) % hh, (U*T*.9+seed*91.7) % hw], order=1, mode='wrap')
    cov = sm(1.1, -1.1, best-R*(.80+.40*n)); keep = sm(dry*1.15-.20, dry*1.15+.06, n+.18*(1-np.abs(V)/np.maximum(R, .5)))
    a = cov*keep; e = a*sm(.45, 1., best/np.maximum(R, .5))*rim; s = (slice(y0, y1), slice(x0, x1)); up = a > A[s]
    W[s] = np.where(up, np.clip(tone+.55*(n-.35)+.35*dry, 0, 1), W[s]); A[s] = np.maximum(A[s], a); E[s] = np.maximum(E[s]*(1-.5*a), e)
def spray(big):
    """맞은 자리에서 +x 로 튀는 먹피: 짧은 번짐 + 끊어지는 줄기 + 방울. 단위는 칸 너비, 시간 0..1(.36초)"""
    n = C*S; hair = noise(512, 256, 26, 1.5); fine = noise(n, n, 9, 1.4); lump = noise(n, n, 20, 20); bead = noise(n, n, 5.5, 5.5); K = 11+big*7; D = 14+big*10
    el = np.clip(rng.normal(.16, .36, K), -.62, .95); sp = (.95+.95*rng.random(K)**1.3)*np.cos(el*.9)*(1+.14*big); w0 = (.0088+.0180*rng.random(K)**1.8)*(1+.14*big); cut = .34+.45*rng.random(K); lag = .05*rng.random(K); wob = rng.uniform(0, 6.3, K)
    ed = np.clip(rng.normal(.20, .62, D), -1.5, 1.6); sd = (.55+1.15*rng.random(D))*np.where(np.abs(ed) > .9, .6, 1); rd = .0042+.0095*rng.random(D)**2.2; ld = .10*rng.random(D); spk = (.25+.75*rng.random(13+3*big)**1.5)*(.55+.45*np.cos(np.arange(13+3*big)/(13+3*big)*2*np.pi+.24))
    G = 1.75; drag = 2.1
    def at(e, s, q, w=0.):
        k = (1-np.exp(-drag*q))/drag; return np.stack([OX+np.cos(e)*s*k, OY-np.sin(e)*s*k+G*q*q*.5+.004*np.sin(w+q*19)], -1)*n
    Y, X = np.mgrid[0:n, 0:n].astype(np.float32); X = X/n-OX; Y = Y/n-OY; out = []
    for j in range(N):
        t = (j+.55)/N; T = t*.62; A = np.zeros((n, n), np.float32); E = A.copy(); W = A.copy()
        g = 1-np.exp(-10*t); x, y = X-.030*g, Y-.030*t; th = np.arctan2(y, x); r = np.hypot(x, y); u = ((th/(2*np.pi)) % 1)*len(spk); a0 = np.floor(u).astype(int); f = u-a0; lobe = np.interp(np.abs(f-.5)*2, [0, .35, 1], [1, .55, 0])*spk[a0 % len(spk)]
        R = (.026+.030*g)*(1+.22*np.cos(th))+lobe*(.018+.070*g); q = r/R+(fine-.5)*.16; m = sm(1.02, .90, q)*sm(t*2.0-.42, t*2.0-.26, .62*bead+.38*(1-np.clip(q, 0, 1)))*(t < .58); A = np.maximum(A, m*.97); E = m*sm(.62, .98, q); W = m*(.05+.55*np.clip(lump-.3, 0, 1)+.25*t)
        for i in range(K):
            q1 = max(0, T-lag[i]*.4+.045); L = .200-.095*t; q0 = max(0, q1-L*(1.15-.6*t))
            if q1 <= 0: continue
            snap = t > cut[i]; q = np.linspace(q0, q1, 12); P = at(el[i], sp[i], q, wob[i]); sh = np.interp(np.linspace(0, 1, 12), [0, .45, .86, 1], [.03, .30, 1., .50]); wd = sh*w0[i]*n*(1.08-.62*t)
            if snap:
                u = np.linspace(0, 1, 12); wd = wd*np.clip(.62+.62*np.sin(u*9+wob[i]), .0, 1.)
            stroke(A, E, W, P, np.maximum(wd, .0), hair, .0+.55*max(0, t-.5), 1., .06+.25*rng.random()*t, i+big*50.)
        for i in range(D):
            q = max(0, T-ld[i]*.6+.02); 
            if T < ld[i]*.6: continue
            v = np.stack([at(ed[i], sd[i], np.array([max(0, q-.020*(1-.5*t)), q]))])[0]; f = max(0, 1-max(0, t-.30)*1.28)**.6; stroke(A, E, W, v, np.array([.35, 1.])*rd[i]*n*f, hair, 0., .8, .08, i+7.)
        out.append((A, E, W))
    return out
cell = lambda x: x.reshape(C, S, C, S, -1).mean((1, 3))
def paint(a, e, w):
    """먹(검붉음) → 가장자리의 진한 붉은색 → 맺힌 물기 한 점. 곱해지지 않은 RGBA"""
    ink = np.array([.055, .004, .014]); mid = np.array([.260, .008, .026]); edge = np.array([.930, .085, .080]); a, e, w = a[..., None], np.clip(e, 0, 1)[..., None], np.clip(w, 0, 1)[..., None]
    c = ink+(mid-ink)*(.25+.75*w); c = c+(edge-c)*sm(.16, .80, e)*.95; return np.concatenate([c*a, a], 2)
rows = []
for big in (0, 0, 1):
    row = []
    for a, e, w in spray(big):
        p = cell(paint(a, e, w)); x = np.minimum(np.arange(C)+.5, C-np.arange(C)-.5); p = p*(sm(1, 12, x)[None]*sm(1, 12, x)[:, None])[..., None]; row.append(p)
    rows.append(np.concatenate(row, 1))
sheet = np.concatenate(rows, 0); al = sheet[..., 3:]; rgb = np.where(al > .004, sheet[..., :3]/np.maximum(al, .004), 0); im = Image.fromarray((np.clip(np.concatenate([rgb, al], 2), 0, 1)*255+.5).astype(np.uint8), 'RGBA'); im.save(sys.argv[1], quality=86, method=6, alpha_quality=90)
# hero-hurt-r2586.js 의 BOX: 칸마다 그림이 있는 네모(짙기 10 넘는 곳, 2픽셀 넉넉히)
A = np.array(Image.open(sys.argv[1]).convert('RGBA'))[..., 3] > 10; box = []
for j in range(3):
    for i in range(N):
        q = A[j*C:j*C+C, i*C:i*C+C]; y = np.where(q.any(1))[0]; x = np.where(q.any(0))[0]; box.append(','.join(map(str, (max(0, x[0]-2), max(0, y[0]-2), min(C, x[-1]+3), min(C, y[-1]+3)))))
print('BOX', '|'.join(box))
if len(sys.argv) > 2:
    bg = np.concatenate([np.full((C, C*N, 3), c) for c in ([.42, .31, .29], [.24, .36, .20], [.62, .60, .58])], 0); Image.fromarray((np.clip(sheet[..., :3]+bg*(1-al), 0, 1)*255).astype(np.uint8)).save(sys.argv[2], quality=88)
