# R3100 두 폴더의 같은 이름 사진을 점마다 견준다: python diff.py 앞 뒤
import sys,os
from PIL import Image,ImageChops
a,b=sys.argv[1:3]
for f in sorted(os.listdir(a)):
    if not f.endswith('.png') or not os.path.exists(os.path.join(b,f)):continue
    x,y=[Image.open(os.path.join(d,f)).convert('RGB') for d in (a,b)]
    d=ImageChops.difference(x,y).convert('L') if x.size==y.size else None
    if d is None:print(f,'크기가 다름',x.size,y.size);continue
    h=d.histogram();n=sum(h);lum=sum(i*c for i,c in enumerate(x.convert('L').histogram()))/n
    print(f,'다른 점 %.3f%%'%(100*(n-h[0])/n),'8 넘게 %.3f%%'%(100*sum(h[9:])/n),'32 넘게 %.3f%%'%(100*sum(h[33:])/n),'가장 큰',max(i for i,c in enumerate(h) if c),'자리',d.point(lambda v:255 if v>8 else 0).getbbox(),'화면 밝기 %.0f'%lum)
