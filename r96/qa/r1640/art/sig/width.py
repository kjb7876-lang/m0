# 터지는 칸(10~11)의 몸 너비로 배율을 정한다: 판정 원 지름 1.92칸에 맞춘다
import sys,json
import numpy as np
from PIL import Image
for n in sys.argv[1:]:
    im=Image.open(f'/tmp/r1640/sig/sheets/{n}.webp').convert('RGBA');W=[];top=255
    for i in range(24):
        a=np.asarray(im.crop((i%6*256,i//6*256,i%6*256+256,i//6*256+256)))[...,3]>150
        xs=np.where(a.sum(0)>5)[0]; ys=np.where(a.sum(1)>3)[0]
        if i in (10,11) and len(xs): W.append((xs[-1]-xs[0])/256)
        if len(ys): top=min(top,ys[0])
    w=max(W);print(n,round(w,2),'scale',round(min(2,max(1.3,1.01/w)),2),'top',top)
