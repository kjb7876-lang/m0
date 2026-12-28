#!/usr/bin/env python3
"""R2066 첫 화면 제목 글씨 — '합일몽세' 붓글씨 그림과 화면용 글꼴 조각을 만든다.

쓰는 글꼴(모두 SIL OFL 1.1, google/fonts): East Sea Dokdo(제목·지역 이름), Nanum Myeongjo Bold(본문), Song Myung(낙관).
  python3 scripts/build-title-logo-r2066.py <글꼴 폴더>
글꼴 폴더에는 EastSeaDokdo-Regular.ttf, NanumMyeongjo-Bold.ttf, SongMyung-Regular.ttf 가 있어야 한다.
"""
import sys, random
import numpy as np
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'r96/runtime-text/assets/r2066'
FD = Path(sys.argv[1])
SEED = 2073; random.seed(SEED); RNG = np.random.default_rng(SEED)

def noise(size, cell, stretch=1):
    """부드러운 잡음 한 장(가로로 stretch 배 늘임)."""
    w, h = size
    g = RNG.normal(128, 90, (max(2, h // cell), max(2, w // (cell * stretch))))  # 씨앗이 정해져 있어 돌릴 때마다 같은 그림
    small = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
    return small.resize(size, Image.BICUBIC)

def blur(a, r):
    return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32)

def bristle(ink):
    """붓털 자국: 획의 결을 따라 길게 이어진 가는 틈과 뜯긴 끝."""
    k = 2; small = ink.resize((ink.width // k, ink.height // k), Image.LANCZOS); m = np.asarray(small, np.float32); h, w = m.shape
    soft = blur(m, 7) / 255; gy, gx = np.gradient(soft)
    def fld(a, r):  # 부호 있는 값의 부드럽게 하기
        s_ = max(1e-6, float(np.abs(a).max())); return blur((a / s_ * .5 + .5) * 255, r) / 127.5 - 1
    top = max(float((gx * gx + gy * gy).max()), 1e-9)
    jxx, jyy, jxy = fld(gx * gx / top, 13), fld(gy * gy / top, 13), fld(gx * gy / top, 13)
    # 가장 덜 변하는 방향 = 획이 가는 방향
    th = .5 * np.arctan2(2 * jxy, jxx - jyy) + np.pi / 2; vx, vy = np.cos(th), np.sin(th)
    rs = np.random.default_rng(2066); n0 = rs.random((h, w)).astype(np.float32); n0 = np.asarray(Image.fromarray((n0 * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)), np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); acc = n0.copy(); cnt = 1
    for sgn in (1, -1):
        px, py = xx.copy(), yy.copy(); lx, ly = vx * sgn, vy * sgn
        for _ in range(46):
            px += lx; py += ly; ix, iy = np.clip(px, 0, w - 1).astype(np.int32), np.clip(py, 0, h - 1).astype(np.int32)
            nx, ny = vx[iy, ix], vy[iy, ix]; f = np.where(nx * lx + ny * ly < 0, -1, 1); lx, ly = nx * f, ny * f; acc += n0[iy, ix]; cnt += 1
    acc /= cnt; acc = (acc - acc[m > 128].mean()) / acc[m > 128].std()
    # 마른 자리: 넓은 잡음이 고른 곳 + 획의 아래쪽 끝. 나머지는 먹이 차 있다
    big = np.asarray(noise((w, h), 52).filter(ImageFilter.GaussianBlur(15)), np.float32); big = (big - big.mean()) / big.std()
    dry = np.clip((big - .5) * .95, 0, .9)
    gap = np.clip((acc - (1.5 - .8 * dry)) * 3, 0, 1) * np.clip(dry * 1.6, 0, 1)
    out = np.asarray(ink, np.float32) * (1 - np.asarray(Image.fromarray((gap * 255).astype(np.uint8)).resize(ink.size, Image.BICUBIC), np.float32) / 255 * .92)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

def logo():
    W, H = 2000, 760
    font = ImageFont.truetype(str(FD / 'EastSeaDokdo-Regular.ttf'), 760)
    ink = Image.new('L', (W, H), 0)
    x = 40
    # 글자마다 크기와 높이를 조금씩 달리해 손으로 쓴 간판처럼 — '몽'이 가장 크다
    for ch, k, dy, gap in (('합', 1.02, 0, -34), ('일', .97, 14, -44), ('몽', 1.0, -10, -40), ('세', 1.06, 8, 0)):
        f = font.font_variant(size=int(560 * k))
        l, t, r, b = f.getbbox(ch)
        g = Image.new('L', (r - l + 40, b - t + 40), 0)
        ImageDraw.Draw(g).text((20 - l, 20 - t), ch, font=f, fill=255)
        y = int((H - g.height) / 2 + dy)
        ink.paste(ImageChops.lighter(ink.crop((x, y, x + g.width, y + g.height)), g), (x, y))
        x += g.width - 40 + gap + 34
    # 마른 붓 자국: 붓털 자국은 획이 가는 방향으로만 난다. 획의 방향장(구조 텐서)을 따라 잡음을 흘려(LIC) 결을 만들고,
    # 획의 끝·모서리 가까이에서만, 속은 거의 메워 둔다.
    body = bristle(ink)
    # 먹 튀김
    drops = Image.new('L', (W, H), 0); sp = ImageDraw.Draw(drops)
    for _ in range(30):
        a = random.uniform(150, W); r = random.choice((1, 1.5, 2, 3, 4)) * random.uniform(.7, 1.4)
        y = max(110, min(H * .80, random.gauss(H * .56, H * .17)))
        near = ink.crop((int(max(0, a - 70)), int(max(0, y - 70)), int(min(W, a + 70)), int(max(1, min(H, y + 70))))).getextrema()[1]
        if near: sp.ellipse((a - r * 1.5, y - r, a + r * 1.5, y + r), fill=random.randint(120, 230))
    body = ImageChops.lighter(body, drops).filter(ImageFilter.GaussianBlur(.7))
    # 색: 위는 뼈빛, 아래는 잿불이 비친 금빛
    grad = Image.new('RGB', (1, H))
    for y in range(H):
        t = y / H; k = max(0, min(1, (t - .34) / .5))
        grad.putpixel((0, y), tuple(int(a + (b - a) * k) for a, b in zip((255, 248, 232), (214, 168, 104))))
    im = Image.composite(grad.resize((W, H)), Image.new('RGB', (W, H), (255, 246, 228)), Image.new('L', (W, H), 255)).convert('RGBA')
    im.putalpha(body)
    im = im.crop(im.getbbox())
    # 낙관(붉은 도장)
    s = 118; seal = Image.new('RGBA', (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(seal)
    d.rounded_rectangle((4, 4, s - 5, s - 5), 12, fill=(176, 30, 34, 255))
    f = ImageFont.truetype(str(FD / 'SongMyung-Regular.ttf'), 88); l, t, r, b = f.getbbox('합')
    d.text(((s - r - l) / 2, (s - b - t) / 2), '합', font=f, fill=(255, 240, 220, 255), stroke_width=1, stroke_fill=(255, 240, 220, 255))
    wear = noise((s, s), 5).point(lambda v: 255 if v > 24 else 120)
    seal.putalpha(ImageChops.multiply(seal.getchannel('A'), wear))
    full = Image.new('RGBA', (im.width + 24 + s, im.height), (0, 0, 0, 0)); full.alpha_composite(im, (0, 0)); full.alpha_composite(seal.rotate(-3, Image.BICUBIC), (im.width + 18, im.height - s - 86))
    full = full.crop(full.getbbox()); full.thumbnail((1400, 1400), Image.LANCZOS)
    full.save(OUT / 'logo.webp', quality=90, method=6, alpha_quality=95); print('logo', full.size, (OUT / 'logo.webp').stat().st_size)
    return full

# 화면에 쓰는 글자만 추린다. 지역 이름은 r96/qa/r2066/region-names.json(게임에서 뽑은 64곳)에서 읽는다.
FACE = '''처음부터 시작이어하기게임으로 돌아가기무한 생존으로 시작영화 모드로 시작저장 파일 불러오기조작 안내설정게임 저장 슬롯 현재
이전 진행 불러오기정화 코어를 지키며 버티기자동 플레이 서사 자막과 음성함께 하기 안내혼자 하기온라인 방 만들기방 코드로 참가
기억을 지나, 각자의 세계를 남기다.레벨 난이도로 입장 적용 첫 클리어 취소 이지 노말 하드 헬 점 배 기본
처음부터 시작하면 환도로 첫 기억 앞에서 시작합니다. 기존 진행은 한 번 백업합니다. 사몽은 스토리의 마지막 기억을 완료하면 열립니다. 저장 슬롯 다른 슬롯은 저장 슬롯 메뉴에서 선택 혼자 하기 온라인 방 만들기 방 코드로 참가 함께 하기 안내'''

FALL = '꿈속에서의 죽음은 곧 장면의 전환'  # 쓰러졌을 때의 정본 문장(R2076)
LEARN = '걷기 건너가기 베기 쏘기 막기 비키기 지금 받아쳤다 막았다 비켰다'  # 처음 배우는 안내(R2071)의 큰 글씨

def fonts():
    import json, re, subprocess
    names = ''.join(sum(json.loads((ROOT / 'r96/qa/r2066/region-names.json').read_text()), []))
    more = ''.join(json.loads((ROOT / 'r96/qa/r2069/samong-names.json').read_text()))  # 사몽 구역 이름(R2069 이름 카드·위 띠)
    boss = ''.join(json.loads((ROOT / 'r96/qa/r2076/boss-names.json').read_text())) + FALL  # 보스 등장 그림의 이름(R2076)
    boss += ''.join(json.loads((ROOT / 'r96/qa/r1656/skill-names.json').read_text()))  # 보스 머리 위 스킬 이름과 '빈틈'(R1656)
    src = ''.join(re.findall('[가-힣]', ''.join(re.sub(r'/\*INK\*/.*?/\*END\*/', '', p.read_text(), flags=re.S) for p in sorted((ROOT / 'r96/client-source').glob('first-*-r20*.js')))))
    # 오프닝 위에 얹는 프롤로그 원문(R2067) — 정본 자료에서 바로 읽는다
    canon = (ROOT / 'r96/client-source/story-canon-r106-data.js').read_text(); tale = json.loads(re.search(r'"prologue":(\{.*?\})', canon, re.S).group(1))
    src += tale['pre'] + tale['post']
    ascii_ = ''.join(map(chr, range(32, 127))) + '·—–…×+←→↑↓“”‘’'
    for out, font, text in (('ink', 'EastSeaDokdo-Regular', names + more + boss + '이지노말하드헬기억을 잇는 중' + LEARN + ascii_), ('face', 'NanumMyeongjo-Bold', names + FACE + src + ascii_)):
        chars = ''.join(sorted(set(text) - {'\n'})); f = OUT / f'{out}.woff2'
        subprocess.run([sys.executable, '-m', 'fontTools.subset', str(FD / f'{font}.ttf'), '--text=' + chars, '--flavor=woff2', '--layout-features=*', '--obfuscate-names', f'--output-file={f}'], check=True)
        print(out, len(chars), f.stat().st_size)
        if out == 'ink':  # 이름 카드가 '글꼴에 없는 글자'를 알아보게 글자 목록을 코드에도 적는다
            h = ROOT / 'r96/client-source/first-hud-r2069.js'; t = h.read_text(); lit = "'" + chars.replace('\\', '\\\\').replace("'", "\\'") + "'"
            h.write_text(re.sub(r'/\*INK\*/.*?/\*END\*/', lambda _: '/*INK*/' + lit + '/*END*/', t, count=1, flags=re.S))

def index():
    # 출처·해시 기록(검사 r2066 이 배포 목록과 대조)
    import hashlib, json
    sha = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()
    G = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
    rows = [('logo.webp', '첫 화면 제목 붓글씨 그림', 'East Sea Dokdo + Song Myung(낙관), scripts/build-title-logo-r2066.py'),
            ('ink.woff2', '지역 이름·난이도 붓글씨(쓰는 글자만)', 'East Sea Dokdo'), ('face.woff2', '처음 화면들 본문(쓰는 글자만)', 'Nanum Myeongjo Bold'),
            ('title-poster.jpg', '첫 화면 배경 첫 장면(영상을 받기 전·움직임 줄이기)', '사용자 오프닝 영상 18.50초(assets/r309/intro/opening-hapil.mp4), scripts/build-title-loop-r2066.py'),
            ('title-loop.mp4', '첫 화면 배경 10초 루프 1600×900', '사용자 오프닝 영상 18.50초(assets/r309/intro/opening-hapil.mp4), scripts/build-title-loop-r2066.py')]
    fonts_ = [('EastSeaDokdo-Regular.ttf', 'eastseadokdo'), ('NanumMyeongjo-Bold.ttf', 'nanummyeongjo'), ('SongMyung-Regular.ttf', 'songmyung')]
    d = {'round': 'R2066', 'note': '모두 SIL OFL 1.1 글꼴에서 만든 파생본. 새 문구를 넣으면 scripts/build-title-logo-r2066.py 로 글꼴을 다시 추린다.',
         'files': [{'file': f, 'use': u, 'source': o, 'bytes': (OUT / f).stat().st_size, 'sha256': sha(OUT / f)} for f, u, o in rows],
         'fonts': [{'file': f, 'sha256': sha(FD / f), 'url': G + k + '/' + f} for f, k in fonts_]}
    (OUT / 'index.json').write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); logo(); fonts(); index()
