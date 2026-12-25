"""늘어지는 것(외투 자락·끈·머리채)을 한꺼번에 푸는 작은 천 풀이. 기둥마다 뼈 줄 하나, 뿌리는 부모 뼈에 붙고 나머지는 중력·당김·제 모양·다리·바닥·옆 기둥을 따른다. 결과는 뼈 돌기."""
import numpy as np,math
from kit import nz,smooth
from mo import m2q,fromto
def run(R,cols,ts,P,W,loop,parent,stiff,force,damp=2.4,caps=(),links=(),floor=.014,sub=8,it=6,settle=1.2,thick=.012,flat=.0):
    """cols = [[뼈 이름…]…](길이 같음), stiff = 마디마다 제 모양으로 돌아가는 세기(1/s²), force(t) -> (기둥,마디,3) 가속도, caps(P,W) -> [(a,b,ra,rb)], links = [(기둥,기둥,마디,늘어남 한계)]"""
    C=len(cols);n=len(cols[0]);J=R.J;X0=np.array([[J[b] for b in c]+[R.T[c[-1]]] for c in cols]);L=np.linalg.norm(np.diff(X0,axis=1),axis=2);T=ts[-1];M=(len(ts)-1)*sub+1;h=T/(M-1);dt=h
    par=[parent]*C if isinstance(parent,str) else parent
    from scipy.interpolate import CubicSpline as CS
    A=np.array([[p[a]+w[a]@(X0[i]-J[a]).T.T[0] if False else p[a]+(w[a]@(X0[i]-J[a]).T).T for i,a in enumerate(par)] for p,w in zip(P,W)])   # (장면,기둥,마디+1,3) 제 모양 자리
    q=np.linspace(0,T,M);RS=CS(ts,A.reshape(len(ts),-1))(q).reshape(M,C,n+1,3);K=[np.array([[*c[0],*c[1],c[2],c[3]] for c in caps(p,w)]) for p,w in zip(P,W)] if callable(caps) else None;K=CS(ts,np.array([k.ravel() for k in K]))(q).reshape(M,-1,8) if K is not None else None
    st=np.asarray(stiff,float);st=st if st.ndim==2 else np.tile(st,(C,1));LK=[(a,b,j,float(np.linalg.norm(X0[a,j]-X0[b,j]))*m) for a,b,j,m in links];la=np.array([l[0] for l in LK],int);lb=np.array([l[1] for l in LK],int);lj=np.array([l[2] for l in LK],int);lm=np.array([l[3] for l in LK])
    def push(x,k):
        for c in k:
            a,b=c[:3],c[3:6];d=b-a;u=np.clip(((x-a)@d)/(d@d+1e-9),0,1);p=a+u[...,None]*d;r=c[6]+(c[7]-c[6])*u+thick;v=x-p;l=np.linalg.norm(v,axis=-1)+1e-9;m=np.maximum(0,r-l);x=x+v/l[...,None]*m[...,None]
        return x
    def step(x,xp,k,t):
        rs=RS[k];v=(x-xp)*(1-min(.9,damp*dt));f=np.zeros_like(x)+np.array([0,-9.8,0]);f[:,1:]+=force(t);xn=x+v+f*dt*dt
        # 제 모양: 부모 마디에서 본 쉬는 방향으로 살짝 돌려놓는다
        kk=1-np.exp(-st*dt*dt*0.5-0*st);tgt=xn[:,:-1]+(rs[:,1:]-rs[:,:-1]);xn[:,1:]+=(tgt-xn[:,1:])*kk[...,None]
        for i_ in range(it):
            xn[:,0]=rs[:,0]
            for j in range(n):
                d=xn[:,j+1]-xn[:,j];l=np.linalg.norm(d,axis=1)+1e-9;e=d*(1-L[:,j]/l)[:,None]
                if j==0:xn[:,1]-=e
                else:xn[:,j+1]-=e*.5;xn[:,j]+=e*.5
            if len(LK):
                d=xn[la,lj]-xn[lb,lj];l=np.linalg.norm(d,axis=1)+1e-9;m=np.maximum(0,l-lm)/l;e=d*(m*.5)[:,None];np.add.at(xn,(la,lj),-e*(lj>0)[:,None]);np.add.at(xn,(lb,lj),e*(lj>0)[:,None])
            if K is not None:
                y=push(xn[:,1:],K[k]);mid=.5*(xn[:,1:]+xn[:,:-1]);dm=push(mid,K[k])-mid;xn[:,1:]=y+dm*.6;xn[:,1:-1]+=dm[:,1:]*.4
            xn[:,1:,1]=np.maximum(xn[:,1:,1],floor)
        for j in range(n):xn[:,j+1]=xn[:,j]+nz(xn[:,j+1]-xn[:,j])*L[:,j][:,None]
        return xn,x
    x=RS[0].copy();xp=x.copy()
    for _ in range(int(settle/dt)):x,xp=step(x,xp,0,0.)
    for ps in range(3 if loop else 1):
        rec=[x.copy()]
        for k in range(1,M):
            x,xp=step(x,xp,k,q[k])
            if k%sub==0:rec.append(x.copy())
    rec=np.array(rec)
    if loop:
        e=rec[0]-rec[-1];w=np.linspace(0,1,len(ts));w=w*w*(3-2*w);rec=rec+e[None]*w[:,None,None,None]
    out={}
    for i,c in enumerate(cols):
        d0=[nz(X0[i,j+1]-X0[i,j]) for j in range(n)];Q=[[] for _ in c]
        for f in range(len(ts)):
            Wp=W[f][par[i]]
            for j in range(n):d=nz(rec[f,i,j+1]-rec[f,i,j]);w=fromto(Wp@d0[j],d)@Wp;Q[j].append(m2q(Wp.T@w));Wp=w
        for j,b in enumerate(c):
            v=Q[j]
            for f in range(1,len(v)):
                if v[f]@v[f-1]<0:v[f]=-v[f]
            out[b]=(None,np.array(v))
    return out,rec
