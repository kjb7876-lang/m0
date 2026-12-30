import numpy as np, os
from PIL import Image
S=Image.new('RGBA',(2048,1024),(0,0,0,0))
for b,n in enumerate(('erupt','dust')):
    F=np.load('/tmp/r3770/%s_f.npy'%n)
    for i,o in enumerate(F): S.paste(Image.fromarray(o).resize((256,256),Image.LANCZOS) if o.shape[0]!=256 else Image.fromarray(o),((i%8)*256,(b*2+i//8)*256))
f='../../runtime-text/assets/r3770/fx.webp'; S.save(f,quality=88,method=6,alpha_quality=90); print(os.path.getsize(f))
