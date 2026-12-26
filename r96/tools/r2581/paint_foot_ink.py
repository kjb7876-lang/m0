# R2581 땅을 치는 발의 먹 튐 그림판을 그린다(붓 자국을 짧게 흘려 여덟 장에 담음).
#   python3 paint_foot_ink.py 나갈그림.webp [미리보기.png]
# 그림판 1536x640: 가로 8장(때), 세로 = 바닥에 눕는 튐 둘(192x192, 오른쪽이 발이 밀고 간 쪽) + 곧게 서는 먹 줄기 둘(192x128, 아래가 땅)
# 빛깔 칸: R = 덮는 정도, G = 색이 도는 가장자리, B = 먹의 옅고 짙음(1 이 옅음). 영웅의 색은 게임 안 셰이더가 입힌다
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, map_coordinates
S = 2; N = 8; C = 192; H = 128
rng = np.random.default_rng(2581)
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
def ground(v):
    """발이 +x 로 밀고 가 멈춘 자리에서 앞으로 부채처럼 튀는 먹"""
    n = C*S; hair = noise(512, 256, 26, 1.5); out = []; K = 30
    th = np.where(rng.random(K) < .74, rng.normal(0, .62, K), rng.uniform(-np.pi, np.pi, K)); f = (.5+.5*np.cos(th))**1.15; L = (.46+.54*rng.random(K))*(.30+.70*f)*.40; r0 = .030+.035*rng.random(K); w0 = (.0085+.0175*rng.random(K)**1.5)*(.55+.6*f); lag = .10+.16*rng.random(K); bend = rng.normal(0, .30, K); k = 5.2+2.2*rng.random(K)
    D = 34; dt = np.where(rng.random(D) < .8, rng.normal(0, .72, D), rng.uniform(-np.pi, np.pi, D)); dr = (.20+.26*rng.random(D))*(.40+.60*(.5+.5*np.cos(dt))); ds = .0028+.0062*rng.random(D)**2; dk = 5+3*rng.random(D)
    for j in range(N):
        t = (j+.35)/N; A = np.zeros((n, n), np.float32); E = A.copy(); W = A.copy(); O = np.array([.40, .5])*n
        q = np.linspace(-.27, .085, 14); wob = .006*np.sin(q*21+v*2.); P = np.stack([q, wob], 1)*n+O; skid = np.interp(np.linspace(0, 1, 14), [0, .30, .72, .93, 1], [.10, .52, 1., .88, .30])*.052*n*min(1, .72+t*1.8)
        stroke(A, E, W, P, skid, hair, .06+1.0*t**1.15, .5, .12+.25*t, v+.3)
        for i in range(K):
            hd = r0[i]+L[i]*(1-np.exp(-k[i]*(t+.05))); tl = r0[i]*.5+(hd-r0[i]*.5)*sm(lag[i]*.4, lag[i]+.62, t)*.86; s = np.linspace(tl, hd, 9); a = th[i]+bend[i]*(s/.4)**1.2
            w = np.interp(np.linspace(0, 1, 9), [0, .55, .86, 1], [.06, .60, 1., .42])*w0[i]*n*(1.12-.72*t); stroke(A, E, W, np.stack([np.cos(a), np.sin(a)], 1)*s[:, None]*n+O, np.maximum(w, .3), hair, .02+.98*t**1.6, 1., .10+.35*rng.random(), i)
        for i in range(D):
            r = .06+dr[i]*(1-np.exp(-dk[i]*(t+.03))); s = np.array([r-ds[i]*2.4*(1-t), r]); g = max(0, 1-t*1.02)**.55; stroke(A, E, W, np.stack([np.cos(dt[i])*s, np.sin(dt[i])*s], 1)*n+O, np.array([.45, 1.])*ds[i]*n*g, hair, .0, .7, .1, i)
        out.append((A, E, W))
    return out
def crown(v):
    """발이 친 자리에서 위로 솟았다 떨어지는 먹 줄기와 방울, 그 밑에 낮게 깔리는 옅은 먹 번짐. 아래 변이 땅"""
    w, h = C*S, H*S; out = []; hair = noise(512, 256, 26, 1.5); big = noise(w, h, 22, 5); fine = noise(w, h, 9, 1.4); K = 24; X0 = .42
    fwd = rng.random(K) < .72; el = np.where(fwd, rng.uniform(.30, 1.25, K), np.pi-rng.uniform(.45, 1.15, K)); sp = (1.10+1.05*rng.random(K))*np.where(fwd, 1, .62); w0 = .0080+.0125*rng.random(K)**1.4; b = np.cos(el)*.03+.018*rng.standard_normal(K); wait = .05*rng.random(K)
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32); X = X/w-X0; Y = (h-1-Y)/w; at = lambda i, q: np.stack([b[i]+np.cos(el[i])*sp[i]*.92*q, np.maximum(0, np.sin(el[i])*sp[i]*1.02*q-2.35*q*q)], -1)
    for j in range(N):
        t = (j+.35)/N; g = 1-np.exp(-4.6*(t+.05)); r = np.hypot((X-.05*g)/(.10+.24*g), Y/(.030+.050*g)); A = (.62*(1-t)**1.2*sm(1.05, .25, r+(big-.5)*.9)*sm(t*1.1-.3, t*1.1+.1, fine)).astype(np.float32)*sm(-.001, .006, Y); E = np.zeros_like(A); W = np.full_like(A, .62)
        for i in range(K):
            q1 = max(0, t*.52+.055-wait[i]); q0 = max(0, q1-(.150-.075*t)); q = np.linspace(q0, q1, 8); P = at(i, q)
            if P[-1, 1] < .004 and t > .2: continue
            wd = np.interp(np.linspace(0, 1, 8), [0, .5, .85, 1], [.08, .55, 1., .5])*w0[i]*w*(1.1-.62*t); stroke(A, E, W, np.stack([(P[:, 0]+X0)*w, h-1-P[:, 1]*w], 1), np.maximum(wd, .3), hair, .02+.85*t**1.8, 1., .08+.3*rng.random(), i+v*7)
        out.append((A, E, W))
    return out
def cells(row, h): return np.concatenate([np.stack([a, np.clip(e, 0, 1), np.clip(w, 0, 1)], 2).reshape(h, S, C, S, 3).mean((1, 3)) for a, e, w in row], 1)
sheet = np.concatenate([cells(ground(0), C), cells(ground(1), C), cells(crown(0), H), cells(crown(1), H)], 0)
# 칸의 가장자리는 비운다(이웃 장면이 비치지 않게). 서는 줄기의 아래 변은 땅에 닿아 있어야 하므로 둔다
y = 0
for i, h in enumerate([C, C, H, H]):
    X = np.minimum(np.arange(C)+.5, C-np.arange(C)-.5); Yy = np.minimum(np.arange(h)+.5, h-np.arange(h)-.5) if i < 2 else np.arange(h)+.5; m = np.tile(sm(1, 9, X), N)[None]*sm(1, 9, Yy)[:, None]; sheet[y:y+h, :, 0] *= m; sheet[y:y+h, :, 1] *= m; y += h
im = Image.fromarray((np.clip(sheet, 0, 1)*255+.5).astype(np.uint8)); im.save(sys.argv[1], quality=88, method=6)
if len(sys.argv) > 2:
    a, e, w = [sheet[..., i:i+1] for i in range(3)]; bg = np.array([.24, .42, .22])*np.ones_like(sheet); ink = np.array([.10, .02, .05]); ash = np.array([.52, .47, .47]); tint = np.array([.95, .12, .10]); c = ink+(ash-ink)*w*.75; c = c+(tint-c)*e*.55; Image.fromarray((np.clip(bg+(c-bg)*a*.8, 0, 1)*255).astype(np.uint8)).save(sys.argv[2])
