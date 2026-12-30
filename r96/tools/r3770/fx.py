import numpy as np, os
from PIL import Image
S=Image.new('RGBA',(2048,1024),(0,0,0,0))
for b,n in enumerate(('erupt','dust')):
    F=np.load('/tmp/r3770/%s_f.npy'%n)
    if n=='dust':                       # 층층이 쌓아 구운 줄무늬를 세로로만 고른다
        from scipy.ndimage import gaussian_filter1d as g1; Q=F.astype(np.float32)/255; Q[...,:3]*=Q[...,3:]; Q=g1(Q,2.2,axis=1); Q[...,:3]/=np.maximum(Q[...,3:],1e-3); F=(np.clip(Q,0,1)*255+.5).astype(np.uint8)
    for i,o in enumerate(F): S.paste(Image.fromarray(o).resize((256,256),Image.LANCZOS) if o.shape[0]!=256 else Image.fromarray(o),((i%8)*256,(b*2+i//8)*256))
f='../../runtime-text/assets/r3770/fx.webp'; S.save(f,quality=88,method=6,alpha_quality=90); print(os.path.getsize(f))
