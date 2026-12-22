"""R1550b 코·입 그림 품질 재기(PIL 만). 칸마다 눈·코·입 상자의 결 대비(흐린 그림과의 차이, 밝기 0~255 표준편차)를 JSON 으로 낸다."""
import json, os, sys
from PIL import Image, ImageChops, ImageFilter, ImageStat
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'runtime-text', 'assets', 'r1550', 'hwando-face.webp')
a = Image.open(sys.argv[1] if len(sys.argv) > 1 else p).convert('L')
N = a.size[0] // 2; BOX = {'eyes': (.12, .20, .88, .36), 'nose': (.36, .42, .64, .57), 'mouth': (.28, .65, .72, .79)}
def box(im, i, b): x, y = i % 2 * N, i // 2 * N; return im.crop(tuple(int(round(v)) for v in (x + b[0] * N, y + b[1] * N, x + b[2] * N, y + b[3] * N)))
out = []
for i in range(4):
    o = {}
    for k, b in BOX.items():
        c = box(a, i, b); s = c.filter(ImageFilter.GaussianBlur(N * .02)); o[k] = round(ImageStat.Stat(ImageChops.difference(c, s)).rms[0], 2); o[k + 'Max'] = c.getextrema()[1]
    out.append(o)
d = lambda i, j, b: round(ImageStat.Stat(ImageChops.difference(box(a, i, b), box(a, j, b))).mean[0], 2)
print(json.dumps({'frames': out, 'calmAngryMouth': d(0, 1, BOX['mouth']), 'calmHalfMouth': d(0, 2, BOX['mouth'])}))
