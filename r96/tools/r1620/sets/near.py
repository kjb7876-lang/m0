# 한 점 둘레에서 뒷벽에 안 묻히고 앞벽에 안 가리는 자리 찾기: python3 near.py S01-5 그림 x y 반지름
import sys
from relax import *
from setkit import *
import build_tab as B
def spots(zid,art,x,y,R=2.5,step=.25,lim=.25,bur=.02,occ=(),lanes=False):
    z=Zone('sz115-'+zid);W=walls(z);C=z.cells;M=marks(z.id);t=meta(art);out=[]
    n=int(R/step)
    for i in range(-n,n+1):
        for j in range(-n,n+1):
            a,b=x+i*step,y+j*step;q=(a+t[0],b+t[2],a+t[1],b+t[3])
            if not all((int(math.floor(u)),int(math.floor(v))) in C for u in(q[0]+.02,q[1]*0+a,q[2]-.02) for v in(q[1]+.02,b,q[3]-.02)): continue
            if any(q[0]<mx+k and q[2]>mx-k and q[1]<my+k and q[3]>my-k for mx,my,k in M): continue
            if lanes:
                r=next((r for r in z.R if r['x']<=a<=r['x']+r['w'] and r['y']<=b<=r['y']+r['h']),None)
                if r and lane(C,r,q): continue
            c=cover(W,art,a,b);u=bury(W,art,a,b)
            if c<=lim and u<=bur: out.append((round(math.hypot(a-x,b-y),2),round(a,2),round(b,2),round(c,2),round(u,3)))
    return sorted(out)
if __name__=='__main__':
    a=sys.argv
    print(spots(a[1],a[2],float(a[3]),float(a[4]),float(a[5]) if len(a)>5 else 2.5,lanes=len(a)>6)[:6])
