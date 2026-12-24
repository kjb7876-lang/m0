#!/usr/bin/env python3
"""R2066 첫 화면 제목 글씨 — '합일몽세' 붓글씨 그림과 화면용 글꼴 조각을 만든다.

쓰는 글꼴(모두 SIL OFL 1.1, google/fonts): East Sea Dokdo(제목·지역 이름), Nanum Myeongjo Bold(본문), Song Myung(낙관).
  python3 scripts/build-title-logo-r2066.py <글꼴 폴더>
글꼴 폴더에는 EastSeaDokdo-Regular.ttf, NanumMyeongjo-Bold.ttf, SongMyung-Regular.ttf 가 있어야 한다.
"""
import sys, random
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'r96/runtime-text/assets/r2066'
FD = Path(sys.argv[1])
random.seed(2066)

def noise(size, cell, stretch=1):
    """부드러운 잡음 한 장(가로로 stretch 배 늘임)."""
    w, h = size
    small = Image.effect_noise((max(2, w // (cell * stretch)), max(2, h // cell)), 90)
    return small.resize(size, Image.BICUBIC)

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
    # 마른 붓 자국: 굵기가 다른 두 겹의 비스듬한 줄 — 넓은 잡음이 고른 자리(획 끝·가장자리)에서만 드러난다
    def streaks(cell, stretch, deg, lo):
        n = noise((W + 700, H + 700), cell, stretch).rotate(deg, Image.BICUBIC).crop((350, 350, 350 + W, 350 + H))
        return n.point(lambda v: 255 if v > lo + 22 else (0 if v < lo else int((v - lo) * 11.5)))
    dry = ImageChops.multiply(streaks(3, 90, 14, 104), streaks(6, 70, 12, 62))
    where = noise((W, H), 150).filter(ImageFilter.GaussianBlur(30)).point(lambda v: max(0, min(255, int((v - 139) * 6))))
    core = ink.filter(ImageFilter.GaussianBlur(13)).point(lambda v: 255 if v > 206 else 0).filter(ImageFilter.GaussianBlur(3))
    keep = ImageChops.lighter(ImageChops.lighter(dry, ImageChops.invert(where)), core)
    body = ImageChops.multiply(ink, keep)
    # 먹 튀김
    sp = ImageDraw.Draw(body)
    for _ in range(30):
        a = random.uniform(0, W); r = random.choice((1, 1.5, 2, 3, 4)) * random.uniform(.7, 1.4)
        y = max(80, min(H - 80, random.gauss(H * .60, H * .19)))
        near = ink.crop((int(max(0, a - 70)), int(max(0, y - 70)), int(min(W, a + 70)), int(max(1, min(H, y + 70))))).getextrema()[1]
        if near: sp.ellipse((a - r * 1.5, y - r, a + r * 1.5, y + r), fill=random.randint(120, 230))
    body = body.filter(ImageFilter.GaussianBlur(.7))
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
    wear = noise((s, s), 5).point(lambda v: 255 if v > 46 else 90)
    seal.putalpha(ImageChops.multiply(seal.getchannel('A'), wear))
    full = Image.new('RGBA', (im.width + 24 + s, im.height), (0, 0, 0, 0)); full.alpha_composite(im, (0, 0)); full.alpha_composite(seal.rotate(-3, Image.BICUBIC), (im.width + 18, im.height - s - 86))
    full = full.crop(full.getbbox()); full.thumbnail((1400, 1400), Image.LANCZOS)
    full.save(OUT / 'logo.webp', quality=90, method=6, alpha_quality=95); print('logo', full.size, (OUT / 'logo.webp').stat().st_size)
    return full

# 화면에 쓰는 글자만 추린다. 지역 이름은 r96/qa/r2066/region-names.json(게임에서 뽑은 64곳)에서 읽는다.
FACE = '''처음부터 시작이어하기게임으로 돌아가기무한 생존으로 시작영화 모드로 시작저장 파일 불러오기조작 안내설정게임 저장 슬롯 현재
이전 진행 불러오기정화 코어를 지키며 버티기자동 플레이 서사 자막과 음성함께 하기 안내혼자 하기온라인 방 만들기방 코드로 참가
기억을 지나, 각자의 세계를 남기다.레벨 난이도로 입장 적용 첫 클리어 취소 이지 노말 하드 점 배 기본'''

def fonts():
    import json, re, subprocess
    names = ''.join(sum(json.loads((ROOT / 'r96/qa/r2066/region-names.json').read_text()), []))
    src = ''.join(re.findall('[가-힣]', ''.join(p.read_text() for p in sorted((ROOT / 'r96/client-source').glob('first-*-r20*.js')))))
    # 오프닝 위에 얹는 프롤로그 원문(R2067) — 정본 자료에서 바로 읽는다
    canon = (ROOT / 'r96/client-source/story-canon-r106-data.js').read_text(); tale = json.loads(re.search(r'"prologue":(\{.*?\})', canon, re.S).group(1))
    src += tale['pre'] + tale['post']
    ascii_ = ''.join(map(chr, range(32, 127))) + '·—–…×+←→↑↓“”‘’'
    for out, font, text in (('ink', 'EastSeaDokdo-Regular', names + '이지노말하드기억을 잇는 중' + ascii_), ('face', 'NanumMyeongjo-Bold', names + FACE + src + ascii_)):
        chars = ''.join(sorted(set(text) - {'\n'})); f = OUT / f'{out}.woff2'
        subprocess.run([sys.executable, '-m', 'fontTools.subset', str(FD / f'{font}.ttf'), '--text=' + chars, '--flavor=woff2', '--layout-features=*', '--obfuscate-names', f'--output-file={f}'], check=True)
        print(out, len(chars), f.stat().st_size)

def index():
    # 출처·해시 기록(검사 r2066 이 배포 목록과 대조)
    import hashlib, json
    sha = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()
    G = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
    rows = [('logo.webp', '첫 화면 제목 붓글씨 그림', 'East Sea Dokdo + Song Myung(낙관), scripts/build-title-logo-r2066.py'),
            ('ink.woff2', '지역 이름·난이도 붓글씨(쓰는 글자만)', 'East Sea Dokdo'), ('face.woff2', '처음 화면들 본문(쓰는 글자만)', 'Nanum Myeongjo Bold')]
    fonts_ = [('EastSeaDokdo-Regular.ttf', 'eastseadokdo'), ('NanumMyeongjo-Bold.ttf', 'nanummyeongjo'), ('SongMyung-Regular.ttf', 'songmyung')]
    d = {'round': 'R2066', 'note': '모두 SIL OFL 1.1 글꼴에서 만든 파생본. 새 문구를 넣으면 scripts/build-title-logo-r2066.py 로 글꼴을 다시 추린다.',
         'files': [{'file': f, 'use': u, 'source': o, 'bytes': (OUT / f).stat().st_size, 'sha256': sha(OUT / f)} for f, u, o in rows],
         'fonts': [{'file': f, 'sha256': sha(FD / f), 'url': G + k + '/' + f} for f, k in fonts_]}
    (OUT / 'index.json').write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n')

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True); logo(); fonts(); index()
