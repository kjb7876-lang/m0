"""쓰러진 끝 자세에서 부위마다 (가장 낮은, 가장 높은) 높이: 작업칸 t 에서 python ../../lie.py"""
import sys;sys.path.insert(0,'.')
import numpy as np,model as t,motion as k
from lib import *
k.author(t.R,False);Ps,Ws=k.LOG['Death'];i=len(Ps)-1;D={}
for p in t.M.parts:
    q=p['P'].reshape(-1,3);w=[w for r in p['W'] for w in r];y=[sum(v*((Ws[i][b]@(a-t.R.J[b]))[1]+Ps[i][b][1]) for b,v in m.items())/sum(m.values()) for a,m in zip(q,w)];d=D.setdefault(p['tag'],[9,-9]);d[0]=min(d[0],min(y));d[1]=max(d[1],max(y))
print({a:[round(float(x),2) for x in v] for a,v in D.items()})
