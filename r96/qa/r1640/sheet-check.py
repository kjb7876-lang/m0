#!/usr/bin/env python3
"""R1642 보스 고유 스킬 프레임 시트 검사(PIL 만 사용).

사용자 기준 두 가지를 숫자로 본다.
 - "프레임애니메이션스킬": 한 장을 키웠다 줄이는 그림이 아니라 칸마다 형태가 정말 바뀌는가
 - "각 객체는 깔끔해야함 … 군더더기없고": 칸 끝에서 잘리지 않는가, 가장자리에 밝은 테가 없는가, 빈 칸이 없는가

쓰기: python3 r96/qa/r1640/sheet-check.py            표(boss-signature-r1642.js)의 시트 전부
      python3 r96/qa/r1640/sheet-check.py 파일.webp… 고른 시트만(칸 256, 24칸)
"""
import os, re, sys
from PIL import Image, ImageChops, ImageFilter, ImageStat

HERE = os.path.dirname(os.path.abspath(__file__))
R96 = os.path.normpath(os.path.join(HERE, '..', '..'))
CELL, N = 256, 24


def cells(path, cell=CELL, n=N):
    im = Image.open(path).convert('RGBA')
    cols = im.width // cell
    return im, [im.crop((i % cols * cell, i // cols * cell, i % cols * cell + cell, i // cols * cell + cell)) for i in range(n)]


def cover(a):  # 비치지 않는 넓이(0~1)
    return ImageStat.Stat(a).mean[0] / 255


def solid(a, t=110):
    return a.point(lambda v: 255 if v > t else 0)


def iou(a, b):
    u = ImageStat.Stat(ImageChops.lighter(a, b)).sum[0]
    return ImageStat.Stat(ImageChops.darker(a, b)).sum[0] / u if u else 1.0


def fitted(a, s=72):  # 크기와 자리를 빼고 형태만 남긴다: 키웠다 줄인 그림은 여기서 같아진다
    m = solid(a)
    b = m.getbbox()
    return m.crop(b).resize((s, s), Image.BILINEAR).point(lambda v: 255 if v > 127 else 0) if b else Image.new('L', (s, s))


def flat(c):
    o = Image.new('RGB', c.size, (0, 0, 0))
    o.paste(c, (0, 0), c)
    return o


def check(path):
    bad = []
    im, fr = cells(path)
    if im.width % CELL or im.height % CELL or im.width * im.height != CELL * CELL * N:
        return ['크기 %dx%d (칸 %d, %d칸이 아님)' % (im.width, im.height, CELL, N)], {}
    al = [c.getchannel('A') for c in fr]
    cov = [cover(a) for a in al]
    empty = [i for i in range(4, 19) if cov[i] < .012]
    if empty:
        bad.append('빈 칸 %s' % empty)
    if cov[23] > .02:
        bad.append('마지막 칸이 비지 않아 뚝 사라짐 %.3f' % cov[23])
    edge = 0
    for a in al:
        for box in ((0, 0, CELL, 2), (0, CELL - 2, CELL, CELL), (0, 0, 2, CELL), (CELL - 2, 0, CELL, CELL)):
            edge = max(edge, a.crop(box).getextrema()[1])
    if edge > 60:
        bad.append('칸 끝에서 잘림(가장자리 알파 %d)' % edge)
    move = []
    for i in range(3, 20):
        d = ImageStat.Stat(ImageChops.difference(flat(fr[i]), flat(fr[i + 1]))).mean
        move.append(sum(d) / 3 / 255 / max(.01, (cov[i] + cov[i + 1]) / 2))
    still = [i + 3 for i, m in enumerate(move) if m < .006]
    if len(still) > 2:
        bad.append('멈춘 칸 %s' % still)
    pair = [iou(fitted(al[a]), fitted(al[b])) for a, b in ((5, 10), (8, 12), (10, 15), (12, 19)) if solid(al[a]).getbbox() and solid(al[b]).getbbox()]
    form = min(pair) if pair else 1.0
    if not pair:
        bad.append('또렷한 칸이 없음(모두 비침)')
    elif form > .80:
        bad.append('형태가 거의 그대로(가장 많이 달라진 두 칸의 겹침 %.2f)' % form)
    # 밝은 테: 반투명 가장자리가 바로 안쪽보다 뚜렷이 밝으면 배경 찌꺼기
    c = fr[12]
    a = al[12]
    rim = ImageChops.multiply(a.point(lambda v: 255 if 40 < v < 170 else 0), solid(a, 235).filter(ImageFilter.MaxFilter(7)))  # 또렷한 몸에서 세 점 안쪽의 반투명 줄(멀리 번진 빛·연기는 테가 아니다)
    ins = ImageChops.multiply(solid(a, 235), rim.filter(ImageFilter.MaxFilter(9)))  # 테 바로 안쪽 네 점까지만 견준다
    R, G, B = c.convert('RGB').split()
    L = ImageChops.darker(ImageChops.darker(R, G), B)  # 허연 정도(가장 어두운 색 성분): 금빛·핏빛처럼 제 색으로 밝은 끝은 찌꺼기가 아니다
    r = ImageStat.Stat(L, rim).mean[0] if rim.getbbox() else 0
    q = ImageStat.Stat(L, ins).mean[0] if ins.getbbox() else 255
    if r > q + 46:
        bad.append('가장자리가 안쪽보다 허염(%d > %d)' % (r, q))
    return bad, dict(form=round(form, 2), move=round(min(move), 3), edge=edge, cover=round(max(cov), 3), rim=round(r - q))


def tall_row():
    # 표의 tall(닿는 순간 바닥 위로 솟은 키, 화면 한 칸 단위)이 실제 그림과 맞는지: 한 줄로 서는 스킬의 간격이 이 값으로 정해진다
    src = open(os.path.join(R96, 'client-source', 'boss-signature-r1642.js'), encoding='utf-8').read()
    out = []
    rows = re.findall(r"art:'([a-z0-9-]+)',scale:([\d.]+)(?:,tall:([\d.]+))?", src)
    for art, scale, tall in rows:
        top = 200
        for f in cells(os.path.join(R96, 'runtime-text', 'assets', 'r1642', art + '.webp'))[1][8:13]:
            box = solid(f.getchannel('A')).crop((0, 0, CELL, 200)).filter(ImageFilter.MinFilter(3)).getbbox()
            if box:
                top = min(top, box[1])
        real = (200 - top) / CELL * 1.9 * float(scale)
        if not tall or abs(real - float(tall)) > .25:
            out.append('%s 표 %s 실제 %.1f' % (art, tall or '없음', real))
    print('FAIL 키가 표와 다름 ' + '; '.join(out) if out or not rows else 'PASS 키 %d장이 표와 맞음' % len(rows))
    return bool(out) or not rows


def main():
    files = sys.argv[1:]
    if not files:
        src = open(os.path.join(R96, 'client-source', 'boss-signature-r1642.js'), encoding='utf-8').read()
        files = [os.path.join(R96, 'runtime-text', 'assets', 'r1642', n + '.webp') for n in sorted(set(re.findall(r"art:'([a-z0-9-]+)'", src)))]
        if not files:
            print('FAIL 표에 새 시트가 하나도 없음')
            sys.exit(1)
    n = 0
    for p in files:
        if not os.path.exists(p):
            n += 1
            print('FAIL', os.path.basename(p), '파일 없음')
            continue
        bad, m = check(p)
        n += bool(bad)
        print('FAIL' if bad else 'PASS', os.path.basename(p), m, '; '.join(bad))
    late = not sys.argv[1:] and tall_row()
    print('%d / %d 통과' % (len(files) - n, len(files)))
    sys.exit(1 if n or late else 0)


main()
