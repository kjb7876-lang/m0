#!/usr/bin/env python3
"""R1814 슬레이어 W '칼 한 번의 피의 검기' 프레임 시트(무한의 탑용, 자체 제작).
 R1813 심사 권고: 탑 W 검기(R1812 시트)의 핏줄기가 빗살처럼 고르게 나 보인다 → R 의 끊어진 호(scripts/r1813-blood-arc.py)와 같은 재료로 다시 굽는다.
 한 번 벨 때 하나뿐이라 R 보다 배가 두껍고, 한 박자 늦은 얇은 날이 바로 뒤를 따른다.
 python3 scripts/r1814-blood-slash.py <나갈 폴더> [a|b]    필요: numpy numba pillow (CI 에서는 돌리지 않는다)"""
import sys, os, importlib.util
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location('r1813', os.path.join(HERE, 'r1813-blood-arc.py')); R = importlib.util.module_from_spec(_s); sys.modules['r1813'] = R; _s.loader.exec_module(R)
W, H, N, SS, PX, PY, sm = R.W, R.H, R.N, R.SS, R.PX, R.PY, R.sm


def echo(seed, half, depth, thick, skew, lean):
    """뒤따르는 얇은 날 24칸: 본 날보다 늦게 그어지고 먼저 끊긴다"""
    out = []
    for i in range(N):
        u = i / (N - 1); head = -.97 + 1.92 * (1 - (1 - min(1, u / .22)) ** 1.7); die = sm(.52, .92, u)
        d, e, q = R.blade(W * SS, H * SS, SS, PX - 34 - 24 * u, PY + 6, half * .80, depth * .97, thick * (1 - .8 * die), -skew, head, (die - .24 * (1 - die)) * .62, float(seed), u, -lean)
        im = R.down(R.shade(d, e, q, SS, float(seed), u, 1.3, .55 * (1 - die), 1., 0., 3.)); im[..., 3] *= .9 * (1 - .75 * die); out.append(im)
    return out


if __name__ == '__main__':
    out = sys.argv[1]; want = sys.argv[2:] or ['a', 'b']; os.makedirs(out, exist_ok=True)
    for k, o in dict(a=(227, 172, .90, 62, .20, 5), b=(233, 172, .82, 56, -.24, -6)).items():
        if k in want: R.pack([R.over(b, t) for b, t in zip(echo(o[0] + 5, o[1], o[2], 11, o[4], o[5]), R.arc_frames(*o))], 6, f'{out}/slayer-w-slash-{k}.webp', 86)
