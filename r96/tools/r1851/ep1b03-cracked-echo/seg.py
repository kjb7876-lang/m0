"""나눈 결과 보기(공용 segv 와 같되 임시 그림도 내 자리에만 쓴다): seg.py out.jpg H 원화…"""
import sys;sys.path[:0]=['/tmp/b2/lib']
from eng import *
from gcut import paint
c=conf(19);out,H=sys.argv[1],int(sys.argv[2]);T=[]
for v in sys.argv[3:]:
    n,l=lab(c,v);a=pic(c,v).copy();ys,xs=np.where(a[...,3]>40);b=(max(0,xs.min()-8),max(0,ys.min()-8),min(1024,xs.max()+9),min(1024,ys.max()+9));f=f'/tmp/b2/look/19-_s.jpg';paint(a,l,f,n,z=H/(b[3]-b[1]),parts={**{q:[([(8,8)],1)] for q in n},**seeds(c,v)},crop=b,k=.38);T.append(Image.open(f).convert('RGB').copy())
o=Image.new('RGB',(sum(t.width+4 for t in T),max(t.height for t in T)));x=0
for t in T:o.paste(t,(x,0));x+=t.width+4
o.save(out,quality=88);print(o.size)
