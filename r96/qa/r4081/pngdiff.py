# 두 그림의 화소 차이(0~255). 쓰기: python3 pngdiff.py 옛.png 새.png [차이그림.png]
import sys;from PIL import Image;import numpy as np
a,b=[np.asarray(Image.open(p).convert('RGB')).astype(int) for p in sys.argv[1:3]];d=np.abs(a-b);m=d.max(2)
print(sys.argv[1].split('/')[-1],a.shape,'평균 %.2f 99%% %d 최대 %d, 6 넘는 화소 %.2f%%'%(d.mean(),np.percentile(m,99),m.max(),(m>6).mean()*100))
if len(sys.argv)>3:Image.fromarray(np.clip(m*12,0,255).astype('uint8')).save(sys.argv[3])
