"""뱀 몸 도구: 길(점들)을 따라 마디 뼈를 놓고 관을 두른다. 몸길이는 늘 같고, 머리에서 꼬리 쪽으로 재어 놓으므로 목이 뻗으면 똬리가 그만큼 풀려 미끄러진다."""
from core import *
from anim import *
from scipy.spatial.transform import Rotation as Ro
class Snake:
    def __init__(s,ctrl,N,rad,L=None,up0=.45,rest=None):
        """ctrl 묶을 때의 길(꼬리→머리 밑동), rad(머리에서 잰 거리 0~1)->반지름, up0 등을 위로 두고 시작할 자리(0 꼬리~1 머리)"""
        s.N=N;s.rad=rad;s.up0=up0;CI=C=s.dense(ctrl);s.L=L or s.len(C);s.CI=CI;s.XI,s.FI=s.frames(CI);s.tw_ref=s.tw
        if rest is not None:C=s.dense(rest)   # 뼈대에 묶는 자세: 똬리 대신 편 몸에 붙여야 풀고 감을 때 비늘이 덜 늘어난다
        s.C0=C;s.X0,s.F0=s.frames(C)
        for i in range(N+1):J[f's{i}']=('root',s.X0[i].copy())
        J['hd']=('root',s.X0[N].copy())
    @staticmethod
    def dense(c,m=24):c=np.asarray(c,float);n=(len(c)-1)*m;return np.array([cr(c,x) for x in np.linspace(0,len(c)-1,n+1)])
    @staticmethod
    def len(C):return np.linalg.norm(np.diff(C,axis=0),axis=1).sum()
    def at(s,C,f):
        """머리에서 f(0~1)*L 만큼 꼬리 쪽인 자리와 머리 쪽 방향"""
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C[::-1],axis=0),axis=1))];x=np.asarray(f)*s.L;R=C[::-1];o=np.stack([np.interp(x,d,R[:,k]) for k in range(3)],-1);ov=np.maximum(x-d[-1],0)[...,None];o=o+nz(R[-1]-R[-6])*ov
        e=.03;a=np.maximum(x-e,0);b=np.minimum(x+e,d[-1]);tn=nz(np.stack([np.interp(a,d,R[:,k])-np.interp(np.maximum(b,a+1e-4),d,R[:,k]) for k in range(3)],-1));bad=x>=d[-1]-.01;tn[bad]=nz(R[-6]-R[-1]);return o,tn
    def carry(s,tn,k0,d0):
        """등 방향을 비틀림 없이 옮긴다"""
        n=len(tn);D=np.zeros((n,3));D[k0]=nz(d0-tn[k0]*(d0@tn[k0]))
        for r in (range(k0+1,n),range(k0-1,-1,-1)):
            for i in r:j=i-1 if r.step>0 else i+1;D[i]=al(tn[j],tn[i])@D[j]
        return D
    def frames(s,C,ref=None,hup=(0,1,0),tw0=0.,neck=.24):
        n=s.N+1;f=1-np.arange(n)/s.N;X,tn=s.at(C,f);D=s.carry(tn,int(s.N*s.up0),V(0,1,0));u=V(*hup);u=nz(u-tn[-1]*(u@tn[-1]));a=np.arctan2(np.cross(D[-1],u)@tn[-1],D[-1]@u)
        if ref is not None:a=a-2*np.pi*np.round((a-ref)/(2*np.pi))
        s.tw=a
        F=[]
        for i in range(n):w=np.clip(1-f[i]/neck,0,1);w=w*w*(3-2*w);d=Ro.from_rotvec(tn[i]*(a*w)).as_matrix()@D[i];F.append(np.stack([np.cross(d,tn[i]),d,tn[i]],1))
        return X,np.array(F)   # 열 = 옆(몹의 왼쪽), 등, 앞
    def post(s,G,T,q):
        C=np.asarray(q['P'],float).reshape(-1,3);X,F=s.frames(C,s.tw_ref)
        for i in range(s.N+1):G[f's{i}']=F[i]@s.F0[i].T;T[f's{i}']=X[i]
        G['hd']=F[-1]@E_(*np.asarray(q.get('hd',(0,0,0)),float))@s.F0[-1].T;T['hd']=X[-1]
    def tie(s):pass
    def lit(s):
        """그림에 굽는 빛은 묶는 자세가 아니라 쉬는 자세(똬리)의 방향으로"""
        for p in PARTS:
            W=np.asarray(p['W']);k=[IX[f's{i}'] for i in range(s.N+1)];R=np.einsum('iab,icb->iac',s.FI,s.F0);w=W[:,k];p['turn']=np.einsum('vi,iab->vab',w,R)+(1-w.sum(1))[:,None,None]*np.eye(3)
    def rel(s,p,i=None):
        """똬리 자세에서 잡은 자리 p 를 마디 i(없으면 가장 가까운 마디)에 붙여 묶는 자세로 옮긴다"""
        p=V(*p);i=int(np.argmin(np.linalg.norm(s.XI-p,axis=1))) if i is None else i;return s.X0[i]+s.F0[i]@s.FI[i].T@(p-s.XI[i])
    def occ(s,a,sv,reach=.085):
        """쉬는 자세에서 몸이 서로 맞닿거나 바닥에 닿는 자리의 그늘(0~1). a 둘레(-1~1), sv 꼬리에서 잰 몸길이"""
        g=np.linspace(0,1,90);X,_=s.at(s.CI,g);R=np.array([s.rad(x) for x in g]);f=np.clip(1-np.asarray(sv)/s.L,0,1);x=np.clip((1-f)*s.N,0,s.N-1e-6);i=x.astype(int);h=(x-i)[:,None];F=s.FI[i]*(1-h[...,None])+s.FI[i+1]*h[...,None];c=np.stack([np.interp(f,g,X[:,k]) for k in range(3)],1);r=np.interp(f,g,R)[:,None];w=np.asarray(a)*np.pi;P=c+(F[:,:,0]*np.sin(w)[:,None]+F[:,:,1]*np.cos(w)[:,None])*r;o=np.zeros(len(P))
        for k in range(0,len(P),20000):
            D=np.linalg.norm(P[k:k+20000,None]-X[None],axis=2)-R[None];D[np.abs(f[k:k+20000,None]-g[None])*s.L<.55]=9;o[k:k+20000]=np.clip(1-np.maximum(D.min(1),0)/reach,0,1)
        return np.maximum(o,np.clip(1-P[:,1]/.07,0,1)*.8)
    def bw(s,f):
        """머리에서 f 인 자리의 마디 무게"""
        x=np.clip((1-f)*s.N,0,s.N-1e-6);i=int(x);h=x-i;h=h*h*(3-2*h);w=np.zeros(len(NAMES));w[IX[f's{i}']]=1-h;w[IX[f's{i+1}']]=h;return w
    def ring(s,nr,power=1.):
        """몸길이를 따라 고른 자리들"""
        return np.linspace(1,0,nr)**power
    def fr(s,f):
        """f 자리의 (가운데, 틀) — 마디 틀 사이를 잇는다"""
        X,_=s.at(s.C0,np.array([f]));x=np.clip((1-f)*s.N,0,s.N-1e-6);i=int(x);return X[0],half(s.F0[i],s.F0[i+1],x-i)
    def tube(s,nr,ns,kind,seed,sect,den=1.,seg=.8,cap=True):
        """관 한 벌. sect(f,a)->(옆 비율,등 비율) 로 단면을 바꾼다. a 0 = 등, ±π = 배"""
        fs=s.ring(nr);A=[];W=[];lu=[];an=np.linspace(-np.pi,np.pi,ns,endpoint=False)
        for f in fs:
            c,F=s.fr(f);r=s.rad(f);w=s.bw(f)
            for a in an:kx,ky=sect(f,a);A.append(c+F[:,0]*np.sin(a)*r*kx+F[:,1]*np.cos(a)*r*ky);W.append(w)
        Tt=[];uvf=[];luf=[];S=(1-fs)*s.L;R=np.array([s.rad(f) for f in fs])
        for i in range(nr-1):
            sg=int((S[i]+S[i+1])*.5/seg)
            for j in range(ns):
                a0,a1=an[j],an[j]+2*np.pi/ns;q=[(i,j,a0),(i,(j+1)%ns,a1),(i+1,(j+1)%ns,a1),(i+1,j,a0)]
                for t in ((0,1,2),(0,2,3)):
                    Tt.append([q[k][0]*ns+q[k][1] for k in t]);uvf.append([(q[k][2]*(R[i]+R[i+1])*.5*0+q[k][2]*R[q[k][0]]+sg*4,S[q[k][0]]) for k in t]);luf.append([(q[k][2]/np.pi,S[q[k][0]]) for k in t])
        A=np.array(A);Tt=np.array(Tt);uvf=np.array(uvf);luf=np.array(luf);W=np.array(W)
        if cap:
            for i,e in ((0,0),(nr-1,1)):
                c=len(A);A=np.vstack([A,A[i*ns:(i+1)*ns].mean(0)[None]]);W=np.vstack([W,W[i*ns][None]]);t=np.array([(i*ns+j,i*ns+(j+1)%ns,c) if e else (i*ns+(j+1)%ns,i*ns+j,c) for j in range(ns)]);r=R[i];p=lambda a:(np.sin(a)*r+60+9*e,np.cos(a)*r);u=np.array([[p(an[j]),p(an[j]+2*np.pi/ns),(60+9*e,0)] if e else [p(an[j]+2*np.pi/ns),p(an[j]),(60+9*e,0)] for j in range(ns)]);Tt=np.vstack([Tt,t]);uvf=np.concatenate([uvf,u]);luf=np.concatenate([luf,np.tile([[(0.,S[i])]*3],(ns,1,1))])
        n=np.cross(A[Tt[:,1]]-A[Tt[:,0]],A[Tt[:,2]]-A[Tt[:,0]]);k=0
        cen=np.array([s.at(s.C0,np.array([fs[min(t[0]//ns,nr-1)]]))[0][0] for t in Tt[:ns*2]])
        if ((A[Tt[:ns*2]].mean(1)-cen)*n[:ns*2]).sum()<0:Tt=Tt[:,::-1];uvf=uvf[:,::-1];luf=luf[:,::-1]
        PARTS.append(dict(P=A,T=Tt,W=W,kind=kind,uvw=np.zeros((len(A),2)),uvf=uvf,luf=luf,seed=seed,den=den));return PARTS[-1]
    def blade(s,f,a,l,wd,out,kind,seed,lift=.35,fold=.3,th=.006,n=6,nu=1,jag=.06,sect=None,den=1.2,tip=0.,prof=(.62,.95,1.,.80,.42,.03),sink=.02,lean=0.,free=0.):
        """등에 붙은 판비늘 하나: 자리 f·각 a 에서 꼬리 쪽으로 l 만큼 덮는다. lift 뜨는 정도, lean 옆으로 눕기"""
        c,F=s.fr(f);kx,ky=sect(f,a) if sect else (1,1);r=s.rad(f);o=F[:,0]*np.sin(a)*kx+F[:,1]*np.cos(a)*ky;o_=nz(F[:,0]*np.sin(a)+F[:,1]*np.cos(a));t=np.linspace(0,1,n);sd=np.cross(o_,F[:,2]);P=[]
        for x in t:
            f2=min(f+x*l/s.L,1.);c2,F2=s.fr(f2);k2=sect(f2,a) if sect else (1,1);o2=F2[:,0]*np.sin(a)*k2[0]+F2[:,1]*np.cos(a)*k2[1];on=nz(F2[:,0]*np.sin(a)+F2[:,1]*np.cos(a));P.append(c2+o2*s.rad(f2)+on*(-sink*(1-x)+out*(lift*x+(1-lift)*x*x))+sd*lean*x*x*l)
        w=s.bw(f+.35*l/s.L);leaf(np.array(P),np.interp(t,np.linspace(0,1,len(prof)),prof)*wd,o_,lambda x:{NAMES[i]:w[i] for i in np.where(w>0)[0]},kind,seed,fold=fold,th=th,nu=nu,jag=jag,den=den)
def loop(r,y,a0,a1,n,c=(0,0),r1=None,y1=None,ex=1.):
    """똬리 한 바퀴의 점들. 각 a 는 앞(+Z)에서 몹의 왼쪽(+X)으로 도는 각(도)"""
    t=np.linspace(0,1,n);a=np.radians(a0+(a1-a0)*t);R=r+((r if r1 is None else r1)-r)*t;Y=y+((y if y1 is None else y1)-y)*t;return [V(c[0]+np.sin(q)*p*ex,h,c[1]+np.cos(q)*p) for q,p,h in zip(a,R,Y)]
def scales(a,sv,r,n=12,ln=.085,sd=0):
    """겹친 비늘 무늬. a 둘레(-1~1, 0 등), sv 몸길이 자리(머리 쪽이 큼). 돌려줌: 비늘 번호 난수, 끝까지의 비율 0(뿌리)~1(끝), 가장자리까지 거리(0~1)"""
    U=a*n*.5;Vv=sv/ln;m=len(a);best=np.zeros(m);tt=np.zeros(m);ed=np.zeros(m);got=np.zeros(m,bool);j0=np.floor(Vv).astype(int)
    for dj in (2,1,0):
        j=j0+dj;of=.5*(j%2);c=np.round(U-of)+of;t=(j-Vv)/1.9;du=np.abs(U-c);wd=.60*np.sqrt(np.clip(1-np.clip((t-.25)/.75,0,1)**2.0,0,1));ins=(t>=0)&(t<1)&(du<wd)&~got;h=np.sin(c*12.9898+j*78.233+sd)*43758.5453;h=h-np.floor(h);best=np.where(ins,h,best);tt=np.where(ins,t,tt);ed=np.where(ins,np.clip((wd-du)/.6,0,1),ed);got|=ins
    return best,tt,ed
def fitk(S,path,LN,lo=.55,hi=1.8,m=8):
    """path(k) 의 똬리 크기 k 를 골라 길이를 맞춘다"""
    for _ in range(16):
        k=(lo+hi)/2
        if S.len(S.dense(path(k),6))<LN:lo=k
        else:hi=k
    return S.dense(path(k),m)
def slither(S,p,nk,y,A=.40,lam=.62,z1=.14,back=2.6,w0=.45):
    """제 길을 따라 흘러가는 구불구불한 몸 + 앞에 세운 목(nk)"""
    z=np.linspace(-back,z1,42);w=np.clip((z1+.06-z)/w0,0,1);w=w*w*(3-2*w);C=np.stack([A*w*np.sin(2*np.pi*(z/lam+p)),y+0*z,z],1);return np.asarray(S.dense(np.vstack([C,[V(*q) for q in nk]]),6)).ravel()
def fin(S,f0,f1,a,h,kind,seed,n=40,rag=.35,wave=.35,lay=.4,sect=None,th=.004,den=1.,wf=9.,sink=.02):
    """몸을 따라 붙은 너덜너덜한 지느러미 막. h(x) 높이, lay 옆으로 눕는 정도, wave 물결"""
    r_=np.random.default_rng(seed);A=[];W=[];uv=[];uw=[];O=[];U=(0,.55,1.);X=np.linspace(0,1,n);jg=r_.uniform(-rag,rag*.4,n)
    for sd in (1,-1):
        for i,x in enumerate(X):
            f=f0+(f1-f0)*x;c,F=S.fr(f);k=sect(f,a) if sect else (1,1);on=nz(F[:,0]*np.sin(a)+F[:,1]*np.cos(a));o=F[:,0]*np.sin(a)*k[0]+F[:,1]*np.cos(a)*k[1];s_=np.cross(on,F[:,2]);w=S.bw(f);H=h(x)*(1+jg[i])
            for u in U:A.append(c+o*S.rad(f)-on*sink*(1-u)+(on*(1-.35*lay*u)+s_*(lay*u+wave*u*np.sin(x*wf*2*np.pi*.5+seed)))*H*u+s_*sd*th*(1-u*.8)*(0 if i in(0,n-1) or u==1 else 1));W.append(w);uv.append((u,x));uw.append((u*H,x*abs(f1-f0)*S.L));O.append(s_)
    _two_(np.array(A),n,3,np.array(W),np.array(uv),np.array(uw),kind,seed,den,np.array(O))
from core import _two as _two_
def link(c,R,rx,ry,t,w,kind,seed,n=10,m=5):
    """사슬 고리 하나(타원 토러스). R 열 = 넓은 쪽, 긴 쪽, 두께 쪽"""
    A=[];F=[]
    for i in range(n):
        a=2*np.pi*i/n;d=R[:,0]*np.cos(a)*rx+R[:,1]*np.sin(a)*ry;e=nz(R[:,0]*np.cos(a)*ry+R[:,1]*np.sin(a)*rx)
        for j in range(m):b=2*np.pi*j/m;A.append(c+d+(e*np.cos(b)+R[:,2]*np.sin(b))*t);F+=[(i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+(j+1)%m),(i*m+j,((i+1)%n)*m+(j+1)%m,i*m+(j+1)%m)]
    A=np.array(A);F=np.array(F);uvf=np.array([[((k//m)+(m*0)+(n if (k//m)==0 and max(t_)//m==n-1 else 0),(k%m)+(m if k%m==0 and any(q%m==m-1 for q in t_) else 0)) for k in t_] for t_ in F],float)*V(2*np.pi*max(rx,ry)/n,2*np.pi*t/m)
    if (np.cross(A[F[:,1]]-A[F[:,0]],A[F[:,2]]-A[F[:,0]])*(A[F].mean(1)-np.array([A[(t_[0]//m)*m:(t_[0]//m)*m+m].mean(0) for t_ in F]))).sum()<0:F=F[:,::-1];uvf=uvf[:,::-1]
    PARTS.append(dict(P=A,T=F,W=w(A) if callable(w) else one(A,w),kind=kind,uvw=np.zeros((len(A),2)),uvf=uvf,lu=np.zeros((len(A),2)),seed=seed,den=.8))

def straight(nk,y,L,bx=None):
    """묶는 자세의 길: 목(nk)은 그대로, 몸은 뒤로 곧게"""
    x,h,z=nk[0];bx=x if bx is None else bx;return [V(bx,y,-L-.6),V(bx,y,-L*.6),V(bx,y,-L*.3),V(bx,y,z-.55),V(bx,y+.02,z-.28),V(x,y+(h-y)*.38,z-.05)]+[V(*q) for q in nk]
