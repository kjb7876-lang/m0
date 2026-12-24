"""뼈 값을 그대로 적는 동작(떠 있는 몹·네발짐승·물건): 값 = {뼈: (끄덕, 돌기, 기울기)} 또는 {뼈: dict(t=옮김, e=각, s=크기)}. moves.py 로 굽고, 짓기(build.py)가 쓰는 LOG·LIFT 를 채운다."""
import numpy as np,moves
from moves import *
class Free:
    def __init__(s,R,body='body',lag={}):s.R=R;s.body=body;s.lag=lag;s.LOG={};s.LIFT={};R.scaled=getattr(R,'scaled',())
    def author(s,CLIP,verbose=True):
        out={}
        for c in CLIP:
            n,f,d,lp=c[:4];lag=c[4] if len(c)>4 else s.lag;k=bake(s.R,f,d,loop=lp,fps=60 if n=='Attack' else 30,lag=lag)
            if n in s.LIFT:t,o=k;T=o[s.body][0].copy();T[:,1]+=np.interp(t,np.linspace(0,d,len(s.LIFT[n])),s.LIFT[n]);o[s.body]=(T,)+o[s.body][1:]
            out[n]=k;Ps=[];Ws=[]
            for i in range(len(k[0])):
                w=world(s.R,k,i);Ps.append({b:(w[b]@np.r_[s.R.J[b],1])[:3] for b in s.R.order});Ws.append({b:w[b][:3,:3] for b in s.R.order})
            s.LOG[n]=(Ps,Ws)
        return out
