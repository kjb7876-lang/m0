# 미로 방마다 물건 하나가 설 수 있는 자리 훑기: python3 scan.py z_s01n S01-4 s1_watch
import sys,importlib,math
from relax import *
import relax as R
from setkit import *
def main(mod,zid,arts):
    m=importlib.import_module(mod);old=sys.stdout
    import build_tab as B;import io,contextlib;o=io.StringIO()
    with contextlib.redirect_stdout(o): zs=m.zones(B.tab)
    z=next(z for z in zs if z.id.endswith(zid))
    W=walls(z);C=z.cells;K=m.keepof(z,m.EXTRA.get(zid,()));M=marks(z.id)
    occ=[(lambda q,t:(q[1]+t[0],q[2]+t[2],q[1]+t[1],q[2]+t[3]))(q,meta(q[0])) for q in z.d['props']]+[tuple(s[:4]) for s in z.d['solid']]
    for art in arts:
        t=meta(art)
        for i,r in enumerate(z.R):
            ok=[]
            for ix in range(1,20):
                for iy in range(1,20):
                    x,y=r['x']+ix*.3,r['y']+iy*.3;b=(x+t[0],y+t[2],x+t[1],y+t[3])
                    if b[0]<r['x']+.15 or b[1]<r['y']+.15 or b[2]>r['x']+5.85 or b[3]>r['y']+5.85: continue
                    if any(b[0]<q[2]+.1 and q[0]<b[2]+.1 and b[1]<q[3]+.1 and q[1]<b[3]+.1 for q in occ): continue
                    if any(b[0]<mx+k and b[2]>mx-k and b[1]<my+k and b[3]>my-k for mx,my,k in M): continue
                    if any(math.hypot(max(b[0]-kx,0,kx-b[2]),max(b[1]-ky,0,ky-b[3]))<kr for kx,ky,kr in K): continue
                    if lane(C,r,b): continue
                    c=cover(W,art,x,y)
                    if c<=.25: ok.append((round(c,2),round(ix*.3,1),round(iy*.3,1)))
            ok.sort();print(art,i,len(ok),ok[:3],ok[len(ok)//2:len(ok)//2+2])
main(sys.argv[1],sys.argv[2],sys.argv[3:])
