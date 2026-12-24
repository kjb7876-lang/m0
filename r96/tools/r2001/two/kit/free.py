"""뼈 값을 그대로 적는 동작(떠 있는 몹·네발짐승·물건): 값 = {뼈: (끄덕, 돌기, 기울기)} 또는 {뼈: dict(t=옮김, e=각, s=크기)}. moves.py 로 굽고, 짓기(build.py)가 쓰는 LOG·LIFT 를 채운다."""
import numpy as np,moves
from moves import *
class Free:
    def __init__(s,R,body='body',lag={},M=None,hop={}):
        """hop = {동작: fn(t) → 가장 낮은 점의 높이(m)}. M 을 주면 그 동작 내내 몸을 바닥에 맞춰 올리고 내린다. fn 이 None 이면 바닥을 뚫을 때만 올린다"""
        s.M=M;s.hop=hop;s.R=R;s.body=body;s.lag=lag;s.LOG={};s.LIFT={};R.scaled=getattr(R,'scaled',())
    def author(s,CLIP,verbose=True):
        out={}
        for c in CLIP:
            n,f,d,lp=c[:4];lag=c[4] if len(c)>4 else s.lag;k=bake(s.R,f,d,loop=lp,fps=60 if n=='Attack' else 30,lag=lag)
            if n in s.hop:s.floor(k,s.hop[n])
            if n in s.LIFT:t,o=k;T=o[s.body][0].copy();T[:,1]+=np.interp(t,np.linspace(0,d,len(s.LIFT[n])),s.LIFT[n]);o[s.body]=(T,)+o[s.body][1:]
            out[n]=k;Ps=[];Ws=[]
            for i in range(len(k[0])):
                w=world(s.R,k,i);Ps.append({b:(w[b]@np.r_[s.R.J[b],1])[:3] for b in s.R.order});Ws.append({b:w[b][:3,:3] for b in s.R.order})
            s.LOG[n]=(Ps,Ws)
        return out
    def floor(s,k,fn):
        if not hasattr(s,'VV'):
            pp=s.M.parts;s.VV=np.concatenate([p['P'].reshape(-1,3) for p in pp]);nm=s.R.order;s.WW=np.zeros((len(s.VV),len(nm)))
            for i,w in enumerate(w for p in pp for r in p['W'] for w in r):
                for b,v in w.items():s.WW[i,nm.index(b)]+=v
            s.WW/=s.WW.sum(1,keepdims=True)
        t,o=k;T=o[s.body][0].copy()
        for i in range(len(t)):
            w=world(s.R,k,i);y=sum(s.WW[:,j]*(s.VV@w[b][1,:3]+w[b][1,3]) for j,b in enumerate(s.R.order) if s.WW[:,j].any());T[i,1]+=(fn(t[i])-y.min()) if fn else max(0.,.002-y.min())
        o[s.body]=(T,)+o[s.body][1:]
