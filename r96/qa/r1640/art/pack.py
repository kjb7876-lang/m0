# 만든 24칸 시트(384칸)를 게임에 넣을 크기(288칸, 빛 웅덩이는 192칸)로 줄여 담는다: 화면에서는 1080p 에 약 150px 로 그려진다
import sys,os
from PIL import Image
OUT='/home/user/m0/r96/runtime-text/assets/r1640'; os.makedirs(OUT,exist_ok=True); tot=0
for n in sys.argv[1:]:
    im=Image.open('/tmp/r1640/art/sheets/%s.webp'%n).convert('RGBA'); c0=im.width//6; c1=192 if n=='pool' else 288; out=Image.new('RGBA',(c1*6,c1*4))
    for k in range(24):
        r,q=divmod(k,6); a=im.crop((q*c0,r*c0,q*c0+c0,r*c0+c0)).convert('RGBa').resize((c1,c1),Image.LANCZOS).convert('RGBA'); out.paste(a,(q*c1,r*c1))
    out.save('%s/%s.webp'%(OUT,n),quality=80,method=6,alpha_quality=90); tot+=os.path.getsize('%s/%s.webp'%(OUT,n))
print(len(sys.argv)-1,'장',round(tot/1e6,2),'MB')
