"""R2982: ego-back.cjs 가 찍은 두 배 크기 png → 흰 테 없는 webp. 쓰기: python3 pack.py in.png out.webp"""
import sys
from PIL import Image, ImageDraw, ImageFilter
i = Image.open(sys.argv[1]).convert('RGBA')
# 가장자리 반투명 점은 색이 희게 번져 있다 → 꽉 찬 점만 남기고 안으로 2점 깎은 뒤, 곱한 알파로 줄여 부드럽게
a = i.getchannel('A').point(lambda v: 255 if v >= 250 else 0).filter(ImageFilter.MinFilter(5))
# 두건 오른쪽 옆으로 삐져나온 가는 머리카락 몇 올은 부스러기처럼 보인다 → 그 자리만 가는 것을 지운다
b = a.getbbox()
w, h = b[2] - b[0], b[3] - b[1]
box = tuple(map(round, (b[0] + w * .38, b[1] + h * .055, b[0] + w * .48, b[1] + h * .125)))
part = a.crop(box)
a.paste(part.filter(ImageFilter.MinFilter(17)).filter(ImageFilter.MaxFilter(17)), box)
# 몸과 떨어진 조각은 뺀다: 망토 가운데에서 이어진 곳만 남긴다
ImageDraw.floodfill(a, (round(a.width * .42), round(a.height * .55)), 128)
a = a.point(lambda v: 255 if v == 128 else 0)
i.putalpha(a)
i = i.crop(a.getbbox())
i = i.convert('RGBa').resize((round(i.width / 2), round(i.height / 2)), Image.LANCZOS).convert('RGBA')
o = Image.new('RGBA', (i.width + 8, i.height + 8))
o.paste(i, (4, 4))
o.save(sys.argv[2], quality=92, method=6)
print(o.size)
