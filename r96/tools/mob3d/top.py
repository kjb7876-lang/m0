"""동작 끝(또는 비율 f)에서 조각 종류마다 가장 낮은 높이: python flr.py Death 1  (작업칸 t 에서)"""
import sys,numpy as np,model as t,motion as k
from lib import *
n,f=sys.argv[1],float(sys.argv[2]);k.author(t.R,False);P,N,F=t.M.mesh();Ps,Ws=k.LOG[n];i=int(round(f*(len(Ps)-1)));o=0;D={}
for p in t.M.parts:
    q=p['P'].reshape(-1,3);w=[w for r in p['W'] for w in r];y=[sum(v*((Ws[i][b]@(a-t.R.J[b]))[1]+Ps[i][b][1]) for b,v in m.items())/sum(m.values()) for a,m in zip(q,w)];D[p['tag']]=max(D.get(p["tag"],-9),max(y))
print({a:round(float(b),2) for a,b in D.items()})
