# 이펙트 시트 묶기: python fx.py <불길 이름> <나갈 파일> [먼지 빛깔 r,g,b]
import numpy as np, os, sys
name,dst=(sys.argv[1:3] if len(sys.argv)>2 else ('soul','fx.webp')); tint=[float(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else [1,1,1]
from PIL import Image
S=Image.new('RGBA',(2048,1024),(0,0,0,0))
for b,n in enumerate((name,'dust')):
    F=np.load('/tmp/r3770/%s_f.npy'%n)
    if n=='dust': F=F.copy(); F[...,:3]=np.clip(F[...,:3]*np.array(tint),0,255)
    for i,o in enumerate(F): S.paste(Image.fromarray(o).resize((256,256),Image.LANCZOS) if o.shape[0]!=256 else Image.fromarray(o),((i%8)*256,(b*2+i//8)*256))
f='../../runtime-text/assets/r3770/'+dst; S.save(f,quality=88,method=6,alpha_quality=90); print(os.path.getsize(f))
