"""hits.py 촬영폴더 : 시각마다 몸이 붉게 물든 넓이(공격 준비 표시)를 적는다"""
import sys,os,json,numpy as np
from PIL import Image
b=sys.argv[1];L=json.load(open(b+'/log.json'))['log'];BX=tuple(json.loads(sys.argv[2])) if len(sys.argv)>2 else (0,0,1280,720);o=[]
for q in L:
    if isinstance(q[1],str):print(q);continue
    f=f'{b}/{round(q[0]*120):05d}.jpg'
    if os.path.exists(f):v=np.asarray(Image.open(f).crop(BX).resize((330,248))).astype(int);o.append((round(q[0],2),int(((v[...,0]-v[...,2])>12).sum()),int(((v[...,0]-v[...,2])>25).sum())))
print(' '.join(f'{t}:{a}/{c}' for t,a,c in o[::4]))
