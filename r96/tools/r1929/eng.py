"""칩 제단 방화벽 동작 틀. 닫힌 원화와 열린 원화의 꽃잎 자리를 'op'(벌어진 몫) 하나로 잇는다: op=0 이면 닫힌 원화 그대로, op=1 이면 열린 원화 그대로, 그 사이는 두 자세의 가운데.
어느 원화가 보이든 뼈는 같은 자리에 있으므로 원화를 바꾸는 순간에도 꽃잎이 튀지 않는다(바꾸는 때는 op .35~.65 사이가 가장 매끄럽다).
조종값(적지 않은 이름은 그 열쇠에서 0):
 x y        온몸 옮김(m, 오른쪽이 앞)          hips chest  온몸/꽃 기울기(도, + 반시계 = 뒤로 젖힘). (도, 세운축, 눕힘) 셋을 주면 입체로 돈다
 op         꽃잎 전체가 벌어진 몫               op_pT …     그 꽃잎만 더할 몫(eye 도 됨)
 pT …       꽃잎 돌림(도, + 반시계)             d_pT …      꽃잎 옮김(m, 화면 x y)            s_pT … 꽃잎 크기에 더할 몫(0 = 그대로)
 st1 st2 st3, d_st1 …  받침 돌 돌림·옮김       d_eye, s_eye, d_pup, s_pup  눈알·눈동자
 s_hips     온몸 크기에 더할 몫(앞에서 볼 때 다가옴 +, 뒤에서 볼 때 멀어짐 −)
 w_pT=(몫, X, Y, 각도) …  그 조각의 가운데를 세상 자리(m) X Y 에 두고 원화에서 '각도'만큼 돌려 눕힌다(흩어질 때). 꽃잎·돌·눈 모두 된다"""
import sys;sys.path[:0]=['/tmp/pup','/tmp/kn4','/tmp/b76']
from cmo import *
S_,C_=math.sin,math.cos;PI2=2*math.pi;RD=math.radians;DG=math.degrees;HIT=.86;REL=.98
PET=('pT','pUR','pUL','pLR','pLL');ST=('st1','st2','st3');PAIR=dict(S='SA',F='FA',B='BA');MOV=('hips',*PET,*ST,'eye','pup','core');OPN=(*PET,'eye','pup',*ST)
OUTW=dict(S=dict(pT=1.,pUR=.45,pUL=.7,pLR=-.6,pLL=-1.),F=dict(pT=0.,pUR=1.,pUL=-1.,pLR=1.,pLL=-1.),B=dict(pT=0.,pUR=-1.,pUL=1.,pLR=-1.,pLL=1.))      # 바깥으로 벌어지는 쪽
EYE=dict(S=1.12,SA=1.12,F=1.,FA=167/147.,B=1.,BA=1.,SC=1.12,FC=167/147.,BC=1.);EY1=dict(S=1/1.12,F=147/167.,B=1.)      # 앞 원화의 눈은 닫혔을 때가 조금 크다
LAG=dict(pT=.035,pUR=.02,pUL=.028,pLR=.045,pLL=.052,st1=.075,st2=.05,st3=.10,chest=.012)      # 돌은 한 박자 늦게(초)
def mono(T,Y,ts):
    T=np.asarray(T,float);Y=np.asarray(Y,float)
    if len(T)==1:return np.repeat(Y,len(ts),0)
    n=len(T);h=np.diff(T)[:,None];dl=np.diff(Y,axis=0)/h;m=np.zeros_like(Y)
    for i in range(1,n-1):a,b=dl[i-1],dl[i];w1=2*h[i]+h[i-1];w2=h[i]+2*h[i-1];ok=a*b>0;m[i]=np.where(ok,(w1+w2)/(w1/np.where(ok,a,1.)+w2/np.where(ok,b,1.)),0)
    ts=np.clip(ts,T[0],T[-1]);i=np.clip(np.searchsorted(T,ts,side='right')-1,0,n-2);H=(T[i+1]-T[i])[:,None];s=((ts-T[i])/H[:,0])[:,None];return (2*s**3-3*s*s+1)*Y[i]+(s**3-2*s*s+s)*H*m[i]+(-2*s**3+3*s*s)*Y[i+1]+(s**3-s*s)*H*m[i+1]
ramp=lambda t,a,b:smooth(np.clip((t-a)/max(b-a,1e-6),0,1))
def fan(v,k,**w):
    """꽃잎을 저마다 바깥으로 k 도(음수면 안으로 오므림)"""
    return {n:OUTW[v][n]*k*w.get(n,1.) for n in PET}
def add(*D):
    o={}
    for d in D:
        for k,x in d.items():
            x=np.atleast_1d(np.asarray(x,float))
            if k in o:n=max(len(o[k]),len(x));y=np.zeros(n);y[:len(o[k])]+=o[k];y[:len(x)]+=x;o[k]=y
            else:o[k]=x.copy()
    return o
class Eng:
    def __init__(s,K):
        C=K.C;R=C.R;s.C=C;s.R=R;s.N=[n for n in R.order if R.P[n] is not None];s.loc={}
        for v in C.V:
            o={}
            for n in s.N:a,p=C.mat(v,n);ap,q=C.mat(v,R.P[n]);o[n]=(wrap(a-ap),R2(-ap)@(p-q),ap,a,p)
            s.loc[v]=o
        P9=C.M.arrays()[0];s.ctr={};s.hull={}      # 조각 가운데(뼈에서 본 자리, 쉬는 자세)
        for tag,i0,i1 in C.M.tag:
            if '_' in tag:
                n,v=tag.rsplit('_',1)
                if n in s.N:q=P9[i0:i1,:2];s.ctr[(v,n)]=(q.min(0)+q.max(0))/2-R.J[n][:2];s.hull[(v,n)]=P9[i0:i1]-np.r_[R.J[n][:2],0.]
    def solve(s,v,c):
        """v 닫힌 원화 이름(S F B), c 조종값 → 뼈마다 (자리, 회전행렬)"""
        A,B=s.loc[v],s.loc[PAIR[v]];g=lambda n,k=1:np.r_[np.atleast_1d(np.asarray(c.get(n,0.),float)),np.zeros(4)][:k];op=float(g('op')[0]);W={'root':np.eye(3)};P={'root':np.zeros(3)};out={}
        for n in s.N:
            pa=s.R.P[n];k=(op+float(g('op_'+n)[0])) if n in OPN else 0.
            if n in ST:k=min(1.,max(0.,op))
            a=A[n][0]+k*wrap(B[n][0]-A[n][0]);p=A[n][1]+k*(B[n][1]-A[n][1]);r=g(n,3);d=g('d_'+n,2);p=p+R2(-A[n][2])@d;m=Rz(DG(a)+r[0])
            if r[1] or r[2]:m=Ry(r[1])@Rx(r[2])@m
            q=np.r_[p,0.]
            if n=='hips':q[:2]+=[float(g('x')[0]),float(g('y')[0])]
            wq=g('w_'+n,4)
            if wq[0]>1e-4:
                u=wq[0];cc=s.ctr.get((s.now,n),np.zeros(2))*float(1+g('s_'+n)[0]);wa=A[n][3]+k*wrap(B[n][3]-A[n][3])+RD(wq[3]);th=math.atan2(W[pa][1,0],W[pa][0,0]);t9=np.array(wq[1:3])-R2(wa)@cc;l9=W[pa][:2,:2].T@(t9-P[pa][:2]);q[:2]=q[:2]*(1-u)+l9*u;a0=math.atan2(m[1,0],m[0,0]);m=Rz(DG(wrap(wa-th-a0)*u))@m if u>.02 else m
            W[n]=W[pa]@m;P[n]=P[pa]+W[pa]@q;out[n]=(q,m)
        s.W,s.Pw=W,P;return out
    def clip(s,v,T,fn,segs,loop=False,fps=30,meta=None):
        """fn(t) → 조종값. segs=[(시작, 원화)]"""
        fn0,mem=fn,{}
        def fn(x):
            k=round(float(x),5)
            if k not in mem:mem[k]=fn0(x)
            return mem[k]
        n=int(round(T*fps))+1;t=np.arange(n)/fps;L={b:([],[]) for b in s.N};G={b:[] for b in MOV};ix=[max(i for i,g in enumerate(segs) if x>=g[0]-1e-6) for x in t]
        for j,x in enumerate(t):
            s.now=segs[ix[j]][1];c=fn(0. if loop and j==n-1 else x);o=s.solve(v,c)
            for b,(p,m) in o.items():q=m2q(m);Q=L[b][1];Q.append(-q if Q and q@Q[-1]<0 else q);L[b][0].append(p)
        def sc(b,x,vw):
            c=fn(x);z=1.+float(np.ravel(c.get('s_'+b,0.))[0])
            if b=='hips':return round(z,4)
            if b=='eye':k=float(np.ravel(c.get('op',0.))[0])+float(np.ravel(c.get('op_eye',0.))[0]);z*=EYE[vw]*(1+(EY1[v]-1)*k)
            return round(max(z,.001),4)
        for b in MOV:
            for i,(t0,vw) in enumerate(segs):
                t1=segs[i+1][0] if i+1<len(segs) else T
                for x in np.unique(np.r_[t0,[q for q in t if t0<q<t1],t1-1e-4]):G[b].append([round(float(x),4),sc(b,float(x),vw)])
        gr={b:([q for i,q in enumerate(g) if i in(0,len(g)-1) or not(g[i-1][1]==q[1]==g[i+1][1])]+[[99.,g[-1][1]]]) for b,g in G.items() if any(abs(q[1]-1)>1e-3 for q in g)};tr={}
        for b,(p,q) in L.items():
            p,q=np.array(p),np.array(q);r=np.r_[(s.R.J[b]-s.R.J[s.R.P[b]])[:2],0.];p[:,2]=(s.R.J[b]-s.R.J[s.R.P[b]])[2]
            if loop:p[-1]=p[0];q[-1]=q[0]
            tr[b]=(p if np.abs(p[:,:2]-r[:2]).max()>1e-4 else None,q)
        cut=[i for i in range(n-1) if ix[i]!=ix[i+1]];return (t,tr),dict(cut=cut,vis=[[round(g[0],3),s.VIS[g[1]],g[1]] for g in segs],grow=gr,**(meta or {}))
    def keys(s,K,ex=None,hot=(.62,.74,.92,1.06),end=None,lag=1.):
        """열쇠 [(시각, 조종값)] → fn(t). hot 사이(치는 순간)에는 늦춤을 없앤다"""
        T=[k[0] for k in K];nm={n for _,d in K for n in d};tr={}
        for n in nm:
            m=max(len(np.atleast_1d(np.asarray(d.get(n,0.),float))) for _,d in K);Y=[]
            for i,(_,d) in enumerate(K):
                x=np.r_[np.atleast_1d(np.asarray(d.get(n,0.),float)),np.zeros(m)][:m]
                if n[:2]=='w_' and n not in d:x=Y[-1]*np.r_[0.,np.ones(m-1)] if Y else np.r_[0.,np.ravel(next(q[n] for _,q in K if n in q))[1:m]]      # 놓인 자리는 몫이 0 인 동안에도 그 자리를 지킨다
                Y.append(x)
            tr[n]=np.array(Y,float)
        e=end if end is not None else T[-1]
        def f(t):
            w=1. if hot is None else 1-ramp(t,hot[0],hot[1])*(1-ramp(t,hot[2],hot[3]));w*=1-ramp(t,e-.25,e-.02);c={}
            for n,Y in tr.items():b=n.split('_')[-1];c[n]=mono(T,Y,np.array([t-LAG.get(b,0.)*lag*w]))[0]
            return add(c,ex(t)) if ex else c
        return f
