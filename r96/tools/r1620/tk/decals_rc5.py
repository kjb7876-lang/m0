# R-03 맘몬의 금고 깔개 — 보관
from decals_rc import *
from decals_rc import _aa,_out
def goldleaf(W=4.2,H=3.4,name='goldleaf',seed=11,n=26):
    """흩날려 떨어진 얇은 금박 조각: 구겨지고 찢긴 낱장, 접힌 자리만 밝다"""
    im,d,k=_aa(W,H);r=np.random.RandomState(seed)
    for i in range(n):
        a=r.uniform(0,6.28);q=math.sqrt(r.rand());cx,cy=W/2+q*(W/2-.30)*math.cos(a),H/2+q*(H/2-.30)*math.sin(a);s=r.uniform(.10,.24);m=r.randint(5,8);t=np.sort(r.uniform(0,6.28,m));P=[(cx+s*r.uniform(.6,1.1)*math.cos(u),cy+s*r.uniform(.6,1.1)*math.sin(u)) for u in t];d.polygon([((x+.03)*k,(y+.04)*k) for x,y in P],fill=(10,8,5,120));c=np.array((176,136,62))*r.uniform(.78,1.10);d.polygon([(x*k,y*k) for x,y in P],fill=(*map(int,c),255));e=(P[0],P[m//2]);d.polygon([(x*k,y*k) for x,y in(P[0],P[1],e[1])],fill=(*map(int,np.minimum(255,c*1.28)),255));d.line([(x*k,y*k) for x,y in e],fill=(*map(int,c*.62),255),width=int(.012*k))
    _out(im,W,H,name,seed)
if __name__=='__main__': goldleaf()
