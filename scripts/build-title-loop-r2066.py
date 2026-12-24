#!/usr/bin/env python3
"""R2066 첫 화면 배경 루프를 큰 화면에서도 또렷하게 다시 뽑는다(재현용).

장면·움직임은 R667(scripts/build-title-loop-r667.py) 그대로다: 사용자 오프닝 영상 18.50초 한 장면 + 10초 이음매 없는 숨쉬기 카메라·맥동·불티·안개.
달라진 것
  · 960×540 → 1600×900. 원천은 1280×720 이라 두 배로 늘려 다듬은 뒤 뽑는다(예전엔 540줄을 CSS 로 또 1.22배 늘려 1920 화면에서 뭉개졌다).
  · 새 첫 화면(R2066)의 구도(왼쪽 메뉴, 인물은 오른쪽)를 영상 안에서 바로 잡아 CSS 확대를 없앤다.
  · 가운데 인물의 얼굴은 원천에서 뭉개져 있다 → 그림자에 묻고 눈빛만 남긴다(어둠 속 실루엣).
출력: OUT/title-loop.mp4 + OUT/title-poster.jpg.   쓰기: python3 scripts/build-title-loop-r2066.py OUT_DIR
"""
import importlib.util, math, os, subprocess, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('r667', os.path.join(HERE, 'build-title-loop-r667.py')); B = importlib.util.module_from_spec(sp); sp.loader.exec_module(B)
W, H, FPS, SEC, UP = 1600, 900, 24, 10, 2
B.W, B.H = W, H; N = FPS * SEC
FACE, EYES = (642, 360, 17, 23), ((636.2, 356.5), (647.4, 356.0))  # 원천 1280×720 좌표
ZOOM, CX, CY = 1 / .82, .41, .493  # 예전 CSS: scale(1.22), 기준점 0 46%

def still(tmp):
    a = B.base_frame(tmp); h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    x, y, rx, ry = FACE; d = np.sqrt(((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2); k = np.clip((1.45 - d) / .75, 0, 1); k = k * k * (3 - 2 * k)
    a = a * (1 - k[..., None] * .9) + np.array([.030, .018, .022]) * (k[..., None] * .9)
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((w * UP, h * UP), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(3.2, 85, 2)).filter(ImageFilter.UnsharpMask(1.1, 40, 2))
    b = np.asarray(im, np.float32) / 255
    return b + np.random.default_rng(2066).normal(0, .011, b.shape[:2])[..., None].astype(np.float32)  # 고운 입자: 늘어난 티를 덜어 준다

def setup(tmp):
    img = still(tmp); r, g, b = img[..., 0], img[..., 1], img[..., 2]; h, w = r.shape
    red = np.clip((r - np.maximum(g, b) - .12) * 3, 0, 1) * np.clip(r * 1.4, 0, 1)
    fire = np.clip((r + g * .6 - b * 1.2 - .85) * 3, 0, 1) * (np.arange(h)[:, None] > h * .55)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); eye = np.zeros((h, w), np.float32)
    for ex, ey in EYES:
        q = ((xx - ex * UP) / 2.6) ** 2 + ((yy - ey * UP) / 1.5) ** 2; eye += np.exp(-q) + .28 * np.exp(-q / 14)
    fog = B.periodic_noise(H, W, 30.); yy, xx = np.mgrid[0:H, 0:W]
    v = ((xx - W / 2) / (W / 2)) ** 2 * .5 + ((yy - H * .48) / (H / 2)) ** 2 * .7
    vig = np.clip(1 - .46 * v, .34, 1) * .97; f = W / 960; em = []
    for _ in range(84):
        em.append((B.rng.uniform(0, W), B.rng.uniform(0, H + 80), int(B.rng.integers(1, 4)), B.rng.uniform(4, 18) * f, B.rng.uniform(0, B.TAU), B.rng.uniform(.9, 2.2) * f * .82, B.rng.uniform(.35, .9)))
    return img.astype(np.float32), red.astype(np.float32), fire.astype(np.float32), eye, fog.astype(np.float32), em, vig.astype(np.float32)

base = B.sample
def framed(img, s, dx, dy):
    ih, iw = img.shape[:2]; c = max(W / iw, H / ih) * s * ZOOM
    return base(img, s * ZOOM, dx * UP + (CX - .5) * W * ZOOM / c * 1.0, dy * UP + (CY - .5) * H * ZOOM / c * 1.0)
B.sample = framed
S = None
def shot(i):
    img, red, fire, eye, fog, em, vig = S; t = i / FPS; ph = B.TAU * t / SEC
    glow = .55 + .45 * math.sin(2 * ph - 1.2)  # 핏줄 맥동과 같은 박자
    lit = img + eye[..., None] * np.array([1.0, .20, .10], np.float32) * (.5 + .5 * glow)
    return (B.frame_at(lit, red, fire, fog, em, vig, t) * 255 + .5).astype(np.uint8)

def main():
    global S
    out = sys.argv[1]; tmp = os.path.join(out, '.tmp'); os.makedirs(tmp, exist_ok=True); S = setup(tmp)
    if len(sys.argv) > 2: Image.fromarray(shot(int(sys.argv[2]))).save(os.path.join(out, 'one.png')); return
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', os.environ.get('CRF', '26'),
                            '-tune', 'film', '-g', '48', '-keyint_min', '48', '-sc_threshold', '0', '-x264-params', 'ipratio=1.1:pbratio=1.1', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', os.path.join(out, 'title-loop.mp4')], stdin=subprocess.PIPE)
    first = None
    with Pool(4) as p:  # fork: 준비한 배열을 그대로 나눠 쓴다
        for fr in p.imap(shot, range(N), chunksize=2):
            if first is None: first = fr
            enc.stdin.write(fr.tobytes())
    enc.stdin.close()
    if enc.wait(): sys.exit('ffmpeg failed')
    Image.fromarray(first).save(os.path.join(out, 'title-poster.jpg'), quality=80, optimize=True, progressive=True)
    print('wrap max diff', int(np.abs(shot(N).astype(int) - first.astype(int)).max()), {f: os.path.getsize(os.path.join(out, f)) for f in ('title-loop.mp4', 'title-poster.jpg')})

if __name__ == '__main__': main()
