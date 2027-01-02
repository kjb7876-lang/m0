# R4083 두 그림을 점마다 견준다: 평균 차이, 차이 큰 점의 비율. 쓰기: diff.py 폴더 지역…
import sys
from PIL import Image,ImageChops
import numpy as np
d=sys.argv[1]
for z in sys.argv[2:]:
    o=lambda k:np.asarray(Image.open(f'{d}/{z}-{k}.png').convert('RGB')).astype(int)
    a,b,c=o('off'),o('on'),o('off2')
    for n,x,y in (('옛/새',a,b),('옛/옛',a,c)):
        e=np.abs(x-y).max(axis=2);print(z,n,'평균 %.3f'%np.abs(x-y).mean(),'치우침 R%.2f G%.2f B%.2f'%tuple((y-x).mean(axis=(0,1))),'가장 큰 %d'%e.max(),' >2: %.3f%% >4: %.3f%% >8: %.3f%% >16: %.3f%%'%tuple((e>t).mean()*100 for t in (2,4,8,16)))
    Image.fromarray(np.clip(np.abs(a-b)*16,0,255).astype('uint8')).save(f'{d}/{z}-diff.png')
