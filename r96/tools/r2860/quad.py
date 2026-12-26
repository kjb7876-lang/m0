"""네발짐승: 뼈대와 동작(쉬기 idle·달리기 run·잔상 공격 shot·고유 스킬 leap)"""
from kit import *
def rig(B, hip, chest, neck, head, nose, tail, hind, fore, hx, fx):
    """hip… 는 (u,v). hind/fore = [위, 무릎, 발목, 발끝]"""
    B.bone('hips', None, *hip); B.bone('spine', 'hips', (hip[0] + chest[0]) / 2, (hip[1] + chest[1]) / 2); B.bone('chest', 'spine', *chest); B.bone('neck', 'chest', *neck); B.bone('head', 'neck', *head); B.bones[-1]['tip'] = (*nose, 0)
    p = 'hips'
    for i, t in enumerate(tail[:-1]): p = B.bone(f'tail{i}', p, *t)
    if tail: B.bones[-1]['tip'] = (*tail[-1], 0)
    for s, k in (('L', 1), ('R', -1)):
        for nm, L, par, x in (('h', hind, 'hips', hx), ('f', fore, 'chest', fx)):
            q = par
            for j, t in enumerate(L[:-1]): q = B.bone(f'{nm}{j}{s}', q, *t, x * k)
            B.bones[-1]['tip'] = (*L[-1], x * k)
def leg(o, nm, side, a, b, c): o[f'{nm}0{side}'] = (a, 0, 0); o[f'{nm}1{side}'] = (b, 0, 0); o[f'{nm}2{side}'] = (c, 0, 0)
def motions(B, tail=4, run=.46, gait='gallop', amp=1.0, lift=6, heavy=False, tuck=1.0, ears=(), tw=1.0, back=1.0, trunk=(), nod=(0, 0)):
    # nod = 고개를 드는 각(목, 머리): 모든 동작에 더한다. 숙인 얼굴이 털 뭉치에 묻히던 양·매머드(R2865)
    def held(f):
        def g(t):
            o = f(t)
            for b, a in zip(('neck', 'head'), nod): r = o.get(b, (0, 0, 0)); o[b] = (r[0] - a, r[1], r[2])
            return o
        return g if any(nod) else f
    def tails(o, t, up, wag, lag=.14, cur=0):
        for i in range(tail): o[f'tail{i}'] = (up * (1 if i == 0 else .35) + cur * i + 5 * S(t - i * lag) * tw, wag * S(t * 1 - .1 - i * lag) * tw, 0)
    def ear(o, t, k):
        for e in ears: o[e] = (k + 4 * S(t * 2 + .1), 0, 0)
    def trk(o, t, k, sw=6):
        for i, b in enumerate(trunk): o[b] = (k * (.6 + .3 * i) + sw * S(t - .13 * i), 0, 0)
    def idle(t):
        o = {}; b = S(t); o['_hips'] = (0, -.5 + .5 * b, 0); o['spine'] = (.8 * b, 0, 0); o['chest'] = (-.9 * b, 0, 0); o['neck'] = (2.2 * S(t - .15), 3 * S(t - .3), 0); o['head'] = (-1.6 * S(t - .2), 5 * S(t - .35), 0)
        tails(o, t, 3, 12); ear(o, t, 0); trk(o, t, 0, 5)
        for s in 'LR': leg(o, 'h', s, -1.2 * b, 2.0 * b, -.9 * b); leg(o, 'f', s, .8 * b, -1.4 * b, .8 * b)
        return o
    def gallop(t):
        o = {}; c = S(t); q = S(t + .25); o['_hips'] = (0, lift * max(0, S(t + .02)) - 1.2, 0)
        o['hips'] = (7 * amp * S(t + .32), 0, 0); o['spine'] = (-9 * amp * back * S(t + .22), 0, 0); o['chest'] = (-9 * amp * back * S(t + .18), 0, 0); o['neck'] = (8 * amp * S(t + .2), 0, 0); o['head'] = (6 * amp * S(t + .12), 0, 0)
        tails(o, t, 14, 0, .1); ear(o, t, 6); trk(o, t, -8, 9)
        for s, d in (('L', 0), ('R', -.09)):
            a = S(t + d); f = S(t + .5 + d + .04); leg(o, 'h', s, 4 + 38 * amp * a, 10 - 30 * amp * tuck * max(0, S(t + d + .30)) + 6 * a, 8 * a + 16 * max(0, S(t + d + .1)) )
            leg(o, 'f', s, -2 + 40 * amp * f, 4 + 42 * amp * tuck * max(0, S(t + .5 + d + .30)), 14 * max(0, S(t + .5 + d + .2)))
        return o
    def trot(t):
        o = {}; o['_hips'] = (0, lift * (.5 + .5 * math.cos(4 * math.pi * t)) - 1, 0); o['spine'] = (1.5 * S(2 * t), 4 * S(t), 2 * S(t)); o['chest'] = (-2 * S(2 * t), -4 * S(t), -2 * S(t)); o['neck'] = (3 * S(2 * t + .1), 0, 0); o['head'] = (2.5 * S(2 * t), 0, 0)
        tails(o, t, 6, 14); ear(o, t * 2, 3); trk(o, t, -4, 10)
        for s, d in (('L', 0), ('R', .5)):
            for nm, e in (('h', 0), ('f', .5)):
                a = S(t + d + e); up = max(0, S(t + d + e + .27)); leg(o, nm, s, 26 * amp * a, (-26 if nm == 'h' else 30) * amp * tuck * up, 12 * up)
        return o
    def shot(t):
        # 뒤로 움츠렸다가 앞으로 덮치고 돌아온다. 닿는 순간 .4
        k = key(t, [(0, 0.), (.2, -1.), (.42, 1.), (.6, .8), (1, 0.)]); w, d = max(0, -k), max(0, k); o = {'_hips': (0, -5 * w + 3 * d, -9 * w + 20 * d)}
        o['hips'] = (-6 * w - 5 * d, 0, 0); o['spine'] = (5 * w - 6 * d * back, 0, 0); o['chest'] = (7 * w - 9 * d * back, 0, 0); o['neck'] = (-14 * w + 12 * d, 0, 0); o['head'] = (6 * w + 4 * d, 0, 0); tails(o, t, 10 * w + 18 * d, 0); ear(o, t, 12 * d); trk(o, t, 14 * w - 26 * d, 2)
        for i, s in enumerate('LR'): leg(o, 'h', s, -14 * w + 30 * d, 18 * w - 4 * d, -6 * w + 10 * d); leg(o, 'f', s, 16 * w - (58 if i == 0 else 40) * d * amp, -12 * w + 10 * d, 8 * w - 8 * d)
        return o
    def leap(t):
        # 0~.4 깊게 웅크림, .55 몸을 쭉 뻗어 날아듦, .75 앞발로 찍음, 1 가라앉음
        w = key(t, [(0, 0.), (.3, 1.), (.4, 1.), (.52, 0.), (1, 0.)]); d = key(t, [(0, 0.), (.4, 0.), (.55, 1.), (.68, .9), (.8, 0.), (1, 0.)]); l = key(t, [(0, 0.), (.66, 0.), (.78, 1.), (1, .25)])
        o = {'_hips': (0, -9 * w + 4 * d - 5 * l, -10 * w + 14 * d + 4 * l), 'hips': (-8 * w - 9 * d + 7 * l, 0, 0), 'spine': (8 * w - 7 * d * back + 6 * l, 0, 0), 'chest': (9 * w - 11 * d * back + 7 * l, 0, 0), 'neck': (-20 * w + 14 * d - 10 * l, 0, 0), 'head': (8 * w + 6 * d - 4 * l, 0, 0)}
        tails(o, t, 16 * w + 20 * d - 4 * l, 0); ear(o, t, 16 * d); trk(o, t, 18 * w - 44 * d + 16 * l, 2)
        for i, s in enumerate('LR'):
            leg(o, 'h', s, -22 * w + 52 * d - 16 * l, 30 * w - 8 * d + 12 * l, -10 * w + 22 * d); leg(o, 'f', s, 20 * w - (66 if i == 0 else 54) * d * amp - 14 * l, -18 * w + 8 * d + 6 * l, 10 * w - 14 * d + 6 * l)
        return o
    B.clip('idle', 1.8 if not heavy else 2.4, held(idle)); B.clip('run', run, held(gallop if gait == 'gallop' else trot), 30); B.clip('shot', .5, held(shot), 30); B.clip('leap', 1.0, held(leap), 30)
