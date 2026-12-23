# 닿는 칸(8~12)에서 바닥(200) 위로 솟은 키를 화면 한 칸(unit) 단위로 잰다
import re,json,numpy as np
from PIL import Image
s=open('/home/user/m0/r96/client-source/boss-signature-r1642.js').read();s=s[s.index('const ART='):s.index('let registered')]
R={}
for art,sc in re.findall(r"art:'([a-z0-9-]+)',scale:([\d.]+)",s):
    im=Image.open(f'/home/user/m0/r96/runtime-text/assets/r1642/{art}.webp').convert('RGBA');h=0
    for i in range(8,13):
        a=np.asarray(im.crop((i%6*256,i//6*256,i%6*256+256,i//6*256+256)))[...,3]>110;ys=np.where(a.sum(1)>8)[0]
        if len(ys):h=max(h,200-ys[0])
    R[art]=float(round(h/256*1.9*float(sc),1))
json.dump(R,open('/tmp/r1640/sig/tall.json','w'));print(R)
