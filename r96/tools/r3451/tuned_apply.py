"""tuned/<이름>.json 을 K 에 얹는다: 값은 바꾸고, 쓰러질 때 뼈마다 더할 돌림은 원래 덧동작에 더한다"""
import json,os,numpy as np
def _v(r,t):
    k=np.array([a for a,_ in r]);v=np.array([np.zeros(3) if np.isscalar(q) else q for _,q in r],float);i=int(np.clip(np.searchsorted(k,t)-1,0,len(k)-2));u=np.clip((t-k[i])/(k[i+1]-k[i]),0,1);u=u*u*(3-2*u);return v[i]*(1-u)+v[i+1]*u
def apply(n,K):
    p='tuned/%s.json'%n
    if os.environ.get('NOTUNE') or not os.path.exists(p):return K
    q=json.load(open(p));K={**K,**q['K']};X={k:dict(v) for k,v in K.get('X',{}).items()}
    for clip,B in q['X'].items():
        d=dict(X.get(clip,{}))
        for b,r in B.items():
            nw=[(0,0),(.45,tuple(np.array(r)*.35)),(.82,tuple(r)),(1.6,tuple(r))] if clip=='Death' else [(0,0),(.40,0),(.50,tuple(r)),(.58,tuple(r)),(1.,0)]
            if d.get(b):ts=sorted({t for t,_ in d[b]}|{t for t,_ in nw});nw=[(t,tuple(_v(d[b],t)+_v(nw,t))) for t in ts]
            d[b]=nw
        X[clip]=d
    K['X']=X;return K
