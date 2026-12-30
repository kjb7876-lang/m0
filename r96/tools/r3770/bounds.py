# 이펙트 시트의 칸마다 그림이 든 네모(왼쪽, 아래, 오른쪽, 위 0..1)를 잰다. 게임은 빈 데를 셈하지 않게 이 네모만 그린다. python bounds.py → boss-light-r3770.js 의 BOUND 에 붙인다. python bounds.py check → 표가 모든 시트를 덮는지 본다
import numpy as np, glob, os, re, sys
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__)); N=256; A=[np.asarray(Image.open(f).convert('RGBA'))[...,3] for f in sorted(glob.glob(here+'/../../runtime-text/assets/r3770/fx*.webp'))]; T=[]
for i in range(32):
    c=np.max([a[i//8*N:i//8*N+N,i%8*N:i%8*N+N] for a in A],0)>2; x=np.where(c.any(0))[0]; y=np.where(c.any(1))[0]
    if not len(x): T.append([.4,.4,.6,.6]); continue
    T.append([max(0,(x.min()-2)/N),max(0,1-(y.max()+3)/N),min(1,(x.max()+3)/N),min(1,1-(y.min()-2)/N)])
R=[[int(np.floor(v*100)) if k<2 else int(np.ceil(v*100)) for k,v in enumerate(q)] for q in T]
if len(sys.argv)>1:
    js=re.search(r'BOUND=Object\.freeze\((\[\[.*?\]\])\)',open(here+'/../../client-source/boss-light-r3770.js').read()).group(1); B=eval(js); ok=all(b[0]<=r[0] and b[1]<=r[1] and b[2]>=r[2] and b[3]>=r[3] for b,r in zip(B,R)) and len(B)==32; print('덮는다' if ok else '모자란다'); sys.exit(0 if ok else 1)
print(str(R).replace(' ','')); print('넓이', [round((r[2]-r[0])*(r[3]-r[1])/1e4,2) for r in R])
