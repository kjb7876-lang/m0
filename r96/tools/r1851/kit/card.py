"""원화 조각 인형 공방 — 원화 여러 장에서 뗀 조각을 한 뼈대에 단다.
모든 것은 '오른쪽을 보는' 카드 평면(X 오른쪽, Y 위, Z 보는 사람 쪽, 1 = 1m)에서 짠다. 왼쪽을 볼 때는 게임에서 통째로 뒤집는다.
원화마다 그려진 자세가 달라도, 그 자세의 뼈 자리만 찍어 주면 꼭짓점을 쉬는 자세로 되돌려 놓으므로 뼈가 그 자세가 되는 순간 원화와 똑같아진다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/kn4']
from kit import *
from scipy.ndimage import gaussian_filter
import cv2
EL=math.radians(18)
class SMesh(Mesh):
    def __init__(s):super().__init__();s.slot=[]
    def add(s,P,*a,slot=0,**k):super().add(P,*a,**k);s.slot.append(np.full(len(P),slot))
class View:
    """원화 한 장의 자: 그림 칸 → 카드 평면(m). cx 몸 가운데, gy 바닥(발끝), PX 1m 의 칸 수(가로)"""
    def __init__(s,PX,cx,gy):s.PX=PX;s.PY=PX*math.cos(EL);s.cx=cx;s.gy=gy
    def __call__(s,p):p=np.asarray(p,float);return np.stack([(p[...,0]-s.cx)/s.PX,(s.gy-p[...,1])/s.PY],-1)
def R2(a):c,s=math.cos(a),math.sin(a);return np.array([[c,-s],[s,c]])
wrap=lambda a:a-2*math.pi*round(a/(2*math.pi))
def grid(p,gs):
    """비치지 않는 칸만 남긴 바둑판"""
    h_,w_=p['im'].shape[:2];nx=max(3,int(round(w_/gs))+1);ny=max(3,int(round(h_/gs))+1);gx=np.linspace(0,w_,nx);gy=np.linspace(0,h_,ny);al=p['im'][...,3];keep=np.zeros((ny-1,nx-1),bool)
    for r in range(ny-1):
        for c in range(nx-1):b=al[max(0,int(gy[r])-1):int(gy[r+1])+2,max(0,int(gx[c])-1):int(gx[c+1])+2];keep[r,c]=(b>60).any()
    ID=-np.ones((ny,nx),int);Q=[]
    for r in range(ny):
        for c in range(nx):
            if keep[max(r-1,0):r+1,max(c-1,0):c+1].any():ID[r,c]=len(Q);Q.append((gx[c],gy[r]))
    F=[]
    for r in range(ny-1):
        for c in range(nx-1):
            if keep[r,c]:a,b,d,e=ID[r,c],ID[r,c+1],ID[r+1,c],ID[r+1,c+1];F+=[(a,d,b),(b,d,e)] if (r+c)%2 else [(a,d,e),(a,e,b)]
    Q=np.array(Q);h=cv2.remap(p['h'].astype(np.float32),np.clip(Q[:,0],0,w_-1).astype(np.float32)[None],np.clip(Q[:,1],0,h_-1).astype(np.float32)[None],cv2.INTER_LINEAR)[0];return Q,h,np.array(F),Q/np.array([w_,h_])
def firm(x,m,lo=.55):
    """원화마다 크게 돌아간 뼈(팔이 반대쪽을 봄)와 섞이면 되돌린 자리가 튀어 조금만 움직여도 면이 찢어진다: 섞은 회전이 무너지는 만큼 가장 센 뼈로 몰아 준다"""
    if len(x)<2:return x
    c=sum(k*math.cos(m[b][0]) for b,k in x.items());q=sum(k*math.sin(m[b][0]) for b,k in x.items())
    if c*c+q*q>=lo:return x
    t=max(x,key=x.get);lo_,hi=0.,1.
    for _ in range(12):
        u=(lo_+hi)/2;y={b:k*(1-u)+(u if b==t else 0) for b,k in x.items()};c=sum(k*math.cos(m[b][0]) for b,k in y.items());q=sum(k*math.sin(m[b][0]) for b,k in y.items())
        if c*c+q*q>=lo:hi=u
        else:lo_=u
    return {b:k*(1-hi)+(hi if b==t else 0) for b,k in x.items()}
def segd(P,a,b):
    d=b-a;t=np.clip(((P-a)@d)/max(d@d,1e-9),0,1);return np.linalg.norm(P-a-t[:,None]*d,axis=1)
class Card:
    def __init__(s,views,atlas,rest='S'):s.V=views;s.R=Rig();s.at=atlas;s.M=SMesh();s.rest=rest;s.pt={v:{} for v in views};s.pc={};s.z={}
    # ---- 뼈
    def bone(s,n,a,b,par=None,z=0.,m=None):
        """a, b: 쉬는 자세 원화의 관절·끝 자리(칸). m 이면 이미 m 단위"""
        f=(lambda q:np.asarray(q,float)) if m else s.V[s.rest];A,B=f(a),f(b);s.R.add(n,np.r_[A,z],np.r_[B,z],par);s.pt[s.rest][n]=(A,B);return n
    def chain(s,n,L,par,z=0.,seg=None,lens=None):
        """먹선을 따라 이은 마디들. L 꺾은선(칸) → n0, n1 …"""
        J=s.joints(s.rest,L,seg,lens);o=[]
        for i in range(len(J)-1):s.R.add(f'{n}{i}',np.r_[J[i],z],np.r_[J[i+1],z],o[-1] if o else par);s.pt[s.rest][f'{n}{i}']=(J[i],J[i+1]);o.append(f'{n}{i}')
        s.pc[n]=o;return o
    def joints(s,v,L,seg=None,lens=None):
        P=s.V[v](L);sl=np.linalg.norm(np.diff(P,axis=0),axis=1);c=np.r_[0,np.cumsum(sl)];u=np.linspace(0,c[-1],seg+1) if lens is None else np.r_[0,np.cumsum(lens)]
        if lens is not None and u[-1]>c[-1]:P=np.vstack([P,P[-1]+nz(P[-1]-P[-2])*(u[-1]-c[-1]+.01)]);c=np.r_[c,u[-1]+.01]
        return np.stack([np.interp(u,c,P[:,0]),np.interp(u,c,P[:,1])],-1)
    def paint(s,v,**k):
        """다른 원화에 그려진 자세: 뼈=(관절, 끝), 사슬=꺾은선"""
        for n,q in k.items():
            if n in s.pc:
                b=s.pc[n];ln=[np.linalg.norm(s.R.T[x]-s.R.J[x]) for x in b];J=s.joints(v,q,lens=ln)
                for i,x in enumerate(b):s.pt[v][x]=(J[i],J[i+1])
            else:s.pt[v][n]=(s.V[v](q[0]),s.V[v](q[1]))
    def mat(s,v,n):
        """쉬는 자세 → 원화 v 의 자세: (돌림각, 관절 자리)"""
        q=s.pt[v].get(n)
        J,T=s.R.J[n][:2],s.R.T[n][:2]
        if q is None:
            p=s.R.P[n]
            if p is None:return 0.,J
            a,o=s.mat(v,p);return a,o+R2(a)@(J-s.R.J[p][:2])
        a,b=q;d0=T-J;d1=b-a;return wrap(math.atan2(d1[1],d1[0])-math.atan2(d0[1],d0[0])),a
    def rests(s,v,chains):
        """이 원화의 사슬 자리와 마디 각도(부모 기준, 라디안): 옷자락이 원화의 모양으로 돌아가려는 자리"""
        o={}
        for i,c in enumerate(chains):
            b0=c['b'][0]
            if b0 not in s.pt[v]:continue
            pa=s.R.P[b0];ap,op=s.mat(v,pa);A=[];prev=ap*(1-c.get('up',0))   # up: 부모가 기운 만큼을 덜 따라가는 사슬
            for n in c['b']:a,_=s.mat(v,n);A.append(round(wrap(a-prev),4));prev=a
            p=R2(-ap)@(s.mat(v,b0)[1]-op);o[i]=dict(p=[round(float(x),4) for x in p],a=A)
        return o
    # ---- 조각
    def put(s,D,scale=lambda n:1.,tint=lambda n:1.):
        s.D=D
        for n,p in D.items():
            im=np.clip(p['im']*np.array([tint(n)]*3+[1.]),0,255).astype(np.uint8);k=scale(n)
            if k!=1:
                a=im.astype(np.float32);a[...,:3]*=a[...,3:]/255;w,h=max(4,round(im.shape[1]*k)),max(4,round(im.shape[0]*k));a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);a[...,:3]/=np.maximum(a[...,3:]/255,1e-3);im=np.clip(a,0,255).astype(np.uint8)
            s.at.put(n,im[...,:3],im[...,3]/255.)
    def plate(s,n,v,slot,z,W,gs=15,p=4.,eps=7.,kh=1.,rel=0,tint=1.,off=(0,0),name=None,rad=None,zs=None,flip=False,fz=0.,lift=True):
        """조각 n(원화 v)을 slot 묶음에 단다. W: {'뼈':1} 또는 뼈 이름들(가까운 뼈에 저절로 무게). off 칸 단위로 옮기기, zs(q) 칸 자리마다 깊이 더하기"""
        q=s.D[n];Q,h,F,uv=grid(q,gs);w_=q['im'].shape[1]
        if flip:Q=Q.copy();Q[:,0]=w_-Q[:,0]
        X=Q+np.array([q['x0'],q['y0']])+np.array(off,float);P=s.V[v](X);z_=z+h*kh+(0 if zs is None else zs(X))
        if fz:
            u=cv2.GaussianBlur(q['u'],(0,0),3.);z_=z_-fz*cv2.remap(u,np.clip(Q[:,0],0,w_-1).astype(np.float32)[None],np.clip(Q[:,1],0,q['im'].shape[0]-1).astype(np.float32)[None],cv2.INTER_LINEAR)[0]   # 메운 속은 다른 조각 뒤로 물린다
        if isinstance(W,dict):w=[W]*len(P)
        else:
            L=list(W);px=s.V[v].PX;D=np.stack([segd(P,*(lambda a,o:(o,o+R2(a)@(s.R.T[b][:2]-s.R.J[b][:2])))(*s.mat(v,b))) for b in L]);k=np.array([(rad or {}).get(b,1.) for b in L])[:,None];w9=1/(D/k+eps/px)**p;w9/=w9.sum(0)
            if rel:
                e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.unique(np.vstack([e,e[:,::-1]]),axis=0);dg=np.maximum(np.bincount(e[:,0],minlength=len(P)),1)
                for _ in range(rel):S=np.zeros_like(w9.T);np.add.at(S,e[:,0],w9.T[e[:,1]]);w9=(.45*w9.T+.55*S/dg[:,None]).T
            if len(L)>4:lim=np.sort(w9,0)[-4];w9=np.where(w9>=lim,w9,0)
            w9=np.where(w9<.01,0,w9);w9/=w9.sum(0);w=[{L[j]:float(c[j]) for j in np.nonzero(c)[0]} for c in w9.T]
        m={b:s.mat(v,b) for b in {k for x in w for k in x}};w=[firm(x,m) for x in w];O=np.zeros_like(P);P=P+np.c_[np.zeros(len(P)),(z_ if lift or zs is None else z_-zs(X))*math.tan(EL)]   # 18도 내려다보면 앞으로 나온 조각이 화면에서 아래로 밀린다: 그만큼 올려 두어 원화 제자리에 오게
        N=normals(np.c_[P,z_],F)   # 결 방향은 그 원화의 자세에서 잰다(쉬는 자세에서는 접혀 있을 수 있다)
        for i,x in enumerate(w):
            A=np.zeros((2,2));t=np.zeros(2)
            for b,k in x.items():a,o=m[b];r=R2(a);A+=k*r;t+=k*(o-r@s.R.J[b][:2])
            O[i]=np.linalg.solve(A,P[i]-t);N[i,:2]=np.linalg.solve(A,N[i,:2]);N[i]/=max(np.linalg.norm(N[i]),1e-9)
        P3=np.c_[O,z_]
        if N[:,2].sum()<0:F=F[:,[0,2,1]];N=-N
        s.M.add(P3,F,s.at.uv(n,uv[:,0],uv[:,1]),w,N,(tint,)*3,0.,name or n,slot=slot)
