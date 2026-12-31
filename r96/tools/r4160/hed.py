"""hed.py: 게임 모델의 공격 동작에서 '힘을 모으는 손'을 '치는 손'에 맞춘다(R4160).
 python3 hed.py 이름 → out/이름.json (gwpk.mjs 로 심는다). 그림(카드)과 박자는 그대로, 준비 구간의 자세만 고친다.
  graft=(t0,t1,다른 동작,s0,s1): 그 구간을 같은 보스의 다른 동작에서 옮겨 온다(그림도 함께)
  add={뼈:[(때,도,dx,dy),…]}: 부모 기준으로 더 돌리고 옮긴다. 0 에서 0 으로 매끄럽게"""
import json,os,sys,math,numpy as np
EX=os.environ.get('EX','.')  # gwex.mjs 로 뽑은 이름.json 이 있는 폴더
from scipy.interpolate import PchipInterpolator as Pch
def qmul(a,b):
    x1,y1,z1,w1=a;x2,y2,z2,w2=b;return np.array([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2])
class Src:
    def __init__(s,f):s.d=json.load(open(f));s.N={n['n']:n for n in s.d['nodes'] if not n['mesh']};s.C=s.d['clips'];s.X=s.d['ex']['clips']
    def dur(s,c):return max(t[k][-1] for t in s.C[c].values() for k in('tp','tq') if k in t)
    def at(s,c,t):
        o={}
        for b,n in s.N.items():
            e=s.C[c].get(b,{})
            def g(k,df):
                if k not in e:return np.array(df,float)
                T=e['t'+k];i=int(np.searchsorted(T,t,'right'))-1
                if i>=len(T)-1:return np.array(e[k][-1])
                i=max(i,0);u=min(max((t-T[i])/(T[i+1]-T[i]),0),1);a,b2=np.array(e[k][i]),np.array(e[k][i+1])
                if k=='q' and a@b2<0:b2=-b2
                r=a+(b2-a)*u;return r/np.linalg.norm(r) if k=='q' else r
            o[b]=(g('p',n['t']),g('q',n['q']))
        return o
def edit(S,c,graft=(),add={},fps=30,vis=None):
    T=S.dur(c);m=json.loads(json.dumps(S.X[c]));V=m['vis'];cuts=[v[0] for v in V]
    for t0,t1,c2,s0,s1 in graft:
        w=[v for v in S.X[c2]['vis'] if v[0]<=(s0+s1)/2][-1]
        for v in V:
            if abs(v[0]-t0)<.002:v[1],v[2]=w[1],w[2]
    cv={b:Pch([k[0] for k in K],np.array([[*k[1:],0,0][:3] for k in K],float)) for b,K in add.items()}
    n=int(round(T*fps))+1;ts=np.minimum(np.arange(n)/fps,T);tr={b:([],[]) for b in S.N}
    for t in ts:
        o=S.at(c,t)
        for t0,t1,c2,s0,s1 in graft:
            if t0-1e-6<=t<t1-1e-6:o=S.at(c2,s0+(t-t0)/(t1-t0)*(s1-s0))
        for b,(p,q) in o.items():
            if b in cv and cv[b].x[0]<=t<=cv[b].x[-1]:a,dx,dy=cv[b](t);h=math.radians(a)/2;q=qmul(np.array([0,0,math.sin(h),math.cos(h)]),q);p=p+np.array([dx,dy,0])
            y=tr[b][1];tr[b][0].append(p);y.append(-q if y and q@y[-1]<0 else q)
    out={}
    for b,(p,q) in tr.items():
        p,q=np.array(p),np.array(q);e={}
        if np.abs(p-S.N[b]['t']).max()>1e-4:e['p']=np.round(p,5).tolist()
        if min(np.abs(q-S.N[b]['q']).max(),np.abs(q+np.array(S.N[b]['q'])).max())>1e-4:e['q']=np.round(q,6).tolist()
        if e:out[b]=e
    return dict(t=[round(float(x),5) for x in ts],tr=out),m
def run(k,E):
    S=Src(f'{EX}/{k}.json');C,M={},{}
    for c,e in E.items():C[c],M[c]=edit(S,c,**e)
    json.dump(dict(clips=C,meta=M),open(f'{EX}/out_{k}.json','w'))
if __name__=='__main__':
    from fixes import FIX
    for k in sys.argv[1:]:run(k,FIX[k])
