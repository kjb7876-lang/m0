# ab.py OUTDIR TAG zone:이름:한줄 … : 위 = 고치기 전(입구·보스방·다른 길), 아래 = 이번 판(입구·가운데·집결·보스방)
import sys
from PIL import Image,ImageDraw,ImageFont
import glob
F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',n)
W,H=960,507;D=sys.argv[1];T=sys.argv[2]
for a in sys.argv[3:]:
    z,n,t=a.split(':');o=Image.new('RGB',(W*2+8,44+338+44+(H+8)*2),(18,18,20));d=ImageDraw.Draw(o);d.text((12,10),f'{n} ({z}) · 고치기 전',font=F(22),fill=(235,228,210))
    for i,k in enumerate((1,2,4)):
        try:im=Image.open(f'/tmp/w/shots/{z}-{k}.jpg').convert('RGB')
        except Exception:continue
        o.paste(im.resize((640,338),Image.LANCZOS),(i*644,44))
    d.text((12,44+338+10),'고친 뒤 · '+t,font=F(22),fill=(235,228,210))
    for i in range(4):o.paste(Image.open(f'/tmp/w/r17/shots/{z}-{T}-{i}.jpg').convert('RGB').resize((W,H),Image.LANCZOS),((W+8)*(i%2),44+338+44+(H+8)*(i//2)))
    o.save(f'{D}/{z}.jpg',quality=86);print(z,o.size)
