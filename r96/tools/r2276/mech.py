"""옆그림 한 장뿐인 기계 몹 공용: 상자·관·원통·무한궤도. 원화 두 배 칸(1 m = 200 화소)에서 자리를 그대로 읽는다. 앞 +Z, 오른쪽 -X."""
from core import *
from artx import ArtX
class Mech:
    def __init__(s,A,cx,gy):s.A=A;s.cx=cx;s.gy=gy;s.M=Model()
    def p(s,x,y,X=0.):return V(X,(s.gy-y)/KG,(x-s.cx)/KG)
    def box(s,x0,x1,y0,y1,hw,W,X=0.,F=None,B=None,T=None,D=None,S=None,g=1.,gs=1.,skip='',A=None,**k):
        """원화의 네모(x0~x1, y0~y1)를 옆면으로 두른 상자. hw = 가로 반폭(m), F·B·T·D = 그 면에 쓸 원화 네모(x0,y0,x1,y1), 없으면 옆면의 앞 끝·뒤 끝·위 끝을 넓혀 쓴다"""
        A=A or s.A;q=lambda r:[(r[0],r[1]),(r[2],r[1]),(r[2],r[3]),(r[0],r[3])];S=S or (x0,y0,x1,y1);w=min(14,(x1-x0)*.5);h=min(8,(y1-y0)*.4)
        F=F or (x1-w,y0,x1,y1);B=B or (x0,y0,x0+w,y1);T=T or (x0,y0,x1,y0+h);D=D or (x0,y1-h,x1,y1);r=lambda e:(e[2],e[1],e[0],e[3])
        t={'F':(A,'all',q(F)),'B':(A,'all',q(B)),'L':(A,'all',q(S),gs),'R':(A,'all',q(r(S)),gs),'T':(A,'all',q(T)),'D':(A,'all',q(D),.5)};t={a:b for a,b in t.items() if a not in skip}
        c=(s.p(x0,y0,X)+s.p(x1,y1,X))/2;box(s.M,c,V(hw,0,0),V(0,(y1-y0)/2/KG,0),V(0,0,(x1-x0)/2/KG),W,t,g=g,**k)
    def tube(s,L,r,W,c0,c1,hw=3.5,g=1.05,nu=6,nv=None,tag='tube',**k):
        """L = [(x, y, X)…] 원화 자리와 가로 자리"""
        C=[s.p(*q) for q in L]
        if callable(W) and W.__code__.co_argcount>2:f=W;W=lambda t:f(np.array([np.interp(t*(len(C)-1),range(len(C)),[c[i] for c in C]) for i in range(3)]),0,0)
        tb(s.M,C,r if np.ndim(r) else [r]*len(L),W,s.A,'all',c0,c1,g=g,nu=nu,nv=nv or max(6,len(L)*3),hw=hw,tag=tag,tip=k.pop('tip',None),**k)
    def can(s,x,L,W,X=0.,nu=18,nv=40,wide=1.,g=1.1,ao=.25,tag='can',cap=(.004,0),**k):
        """세운 원통(유리관·통·돔): L = [(y, 반폭 화소)…] 원화의 윤곽. 앞·뒤에서도 같은 그림이 보인다"""
        st=[(x,y,r) for y,r in L];C=[s.p(x,L[0][0],X),s.p(x,L[-1][0],X)];ys=np.array([q[0] for q in L],float);rs=np.array([q[1] for q in L],float);t=np.linspace(ys[0],ys[-1],nv);r=np.interp(t,ys,rs)/KG
        limb(s.M,C,{v:(s.A,'all',st) for v in 'FSB'},W,nu=nu,nv=nv,wide=r*wide,deep=r,g=g,ao=ao,top=.25,tag=tag,cap=cap,dens=k.pop('dens',1.7),pw=9.,**k)
def glass(A,rects,g=1.4,sat=1.4,green=1.,soft=5,name='all'):
    """원화의 유리통 자리(x0,y0,x1,y1)만 g 배 밝히고 sat 배 진하게. green = 초록 배수. 틀은 그대로 둔다"""
    from art import K as Q
    b,ok=A.lay[name];m=np.zeros(b.shape[:2],np.float32)
    for x0,y0,x1,y1 in rects:cv2.rectangle(m,(int(x0*Q),int(y0*Q)),(int(x1*Q),int(y1*Q)),1.,-1)
    m=cv2.GaussianBlur(m,(0,0),soft*Q)[...,None];y=b.mean(2,keepdims=True);c=np.clip((y+(b-y)*sat)*g*np.array([1,green,1],np.float32),0,255);A.lay[name]=(b*(1-m)+c*m,ok)
class Track:
    """무한궤도: 두 바퀴 사이를 도는 고리. zr·zf = 뒤·앞 바퀴 자리(m), y = 바퀴 가운데 높이, r = 고리 바깥 반지름"""
    def __init__(s,zr,zf,y,r):s.zr,s.zf,s.y,s.r=zr,zf,y,r;s.L=zf-zr;s.P=2*s.L+2*pi*r
    def at(s,u,dr=0.):
        """u(0~1, 위 뒤에서 앞으로 돈다) → (자리 z, y, 앞으로 숙인 각 rad). dr = 바깥으로 더 나간 거리"""
        d=(u%1.)*s.P;A=pi*s.r;R=s.r+dr
        if d<s.L:return s.zr+d,s.y+R,0.
        d-=s.L
        if d<A:a=d/s.r;return s.zf+R*math.sin(a),s.y+R*math.cos(a),a
        d-=A
        if d<s.L:return s.zf-d,s.y-R,pi
        a=pi+(d-s.L)/s.r;return s.zr+R*math.sin(a),s.y+R*math.cos(a),a
    def belt(s,K,X,hw,W,link,n=24,th=.034,g=1.,gap=.012):
        """고리 겉면: 마디마다 솟은 판. link = 원화의 마디 한 칸(x0,y0,x1,y1)"""
        fr=[.05,.14,.86,.95];U=[(i+f)/n for i in range(n) for f in fr];sec=[(-hw,-th,0.),(-hw*.98,-.004,.25),(-hw*.9,.0,.35),(hw*.9,0.,.8),(hw*.98,-.004,.9),(hw,-th,1.)];nu=len(U)
        P=np.zeros((6,nu+1,3));G=np.zeros((6,nu+1,2));O=np.zeros((6,nu+1,3))
        for i,(x,d,v) in enumerate(sec):
            for j in range(nu+1):
                f=fr[j%4];z,y,a=s.at(U[j%nu],d-(gap if f<.1 or f>.9 else 0));P[i,j]=(X+x,y,z);G[i,j]=(link[0]+(link[2]-link[0])*f,link[1]+(link[3]-link[1])*v);O[i,j]=V((-1 if i==0 else 1)*(1. if i in(0,5) else 0),math.cos(a),math.sin(a))
        K.M.add(P,W,art([(K.A,'all',G,np.ones(G.shape[:2]))],g,.45,.3),O,True,1.5,'belt')
    def cleat(s,K,u,X,hw,W,link,ln=.085,h=.026,g=1.1):
        z,y,a=s.at(u,.004);t=V(0,-math.sin(a),math.cos(a));n=V(0,math.cos(a),math.sin(a));q=[(link[0],link[1]),(link[2],link[1]),(link[2],link[3]),(link[0],link[3])];e=(K.A,'all',q);box(K.M,V(X,y,z)+n*h*.3,V(hw,0,0),n*h*.7,t*ln/2,W,{k:e for k in 'FBLRT'},g=g,nu=2,nv=2,tag='cleat',dens=1.6)
    def ride(s,u0,p):
        """마디 뼈의 값: 쉬는 자리 u0 에서 p 바퀴 돈 자리"""
        z0,y0,a0=s.at(u0);z,y,a=s.at(u0+p);w=math.floor(u0+p)-math.floor(u0);return (math.degrees(a-a0)+360*w,0,0,0,y-y0,z-z0)
def flatg(K,P,N,inset=7.):
    """옆그림을 그대로 비춘 화소 자리. 위·아래·앞뒤를 보는 면은 윤곽 가장자리에서 안쪽으로 조금 당겨 읽는다"""
    G=np.stack([K.cx+P[...,2]*KG,K.gy-P[...,1]*KG],-1);n=np.stack([N[...,2],-N[...,1]],-1);return G-n*inset
def foldg(K,P,O,inset=7.):
    """옆그림을 비추되, 위·아래를 보는 자리는 어깨 선에서 그림을 접어 되읽는다(한 줄이 길게 늘어지지 않게)"""
    G=flatg(K,P,O,inset);N=nz(O);n=P.shape[1]
    for i in range(len(P)):
        ax=np.abs(P[i,:,0]);y=G[i,:,1];y0,y1=y.min(),y.max();h=max(4.,y1-y0)
        for up in (1,-1):
            m=(N[i,:,1]*up>np.abs(N[i,:,0])*1.15)&(np.abs(N[i,:,2])<.93)
            if m.sum()<2:continue
            xs=ax[m].max();ys=y[m][np.argmax(ax[m])];q=(xs-ax[m])*KG*.9+up*(ys-(y0 if up>0 else y1));q=q%(2*h);q=np.where(q>h,2*h-q,q);G[i,m,1]=(y0+q) if up>0 else (y1-q)
    return G
def puff(K,ST,W,sq=.8,arc=None,nu=24,nv=None,g=1.1,ao=.35,tag='armor',dens=1.7,A=None,cap=(.0,.0),inset=7.,lip=0.,bump=None,flat=None,tint=(1,1,1),X=0.):
    """옆그림의 윤곽을 부풀린 통: ST = [(위 x,y, 아래 x,y, 가로 반폭 m)…] 뒤→앞. arc=(도, 도) 면 위(0)를 가운데로 그만큼만 덮는 덮개. lip = 앞 끝이 들리는 정도(겹친 판)"""
    A=A or K.A;S=np.array(ST,float);nv=nv or max(6,len(S)*3);t=np.linspace(0,len(S)-1,nv);Q=cat(S,t);a0,a1=[math.radians(q) for q in (arc or (-180,180))];th=np.linspace(a0,a1,nu+1);e=lambda v:np.sign(v)*np.abs(v)**sq;P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i,(tx,ty,bx_,by,w) in enumerate(Q):
        a,b=K.p(tx,ty),K.p(bx_,by);c=(a+b)/2;v=(a-b)/2;u=nz(v);k=1+lip*smooth((i/(nv-1)-.55)/.45);kk=np.ones(nu+1)*k if bump is None else k*bump(th,i/(nv-1));P[i]=c+np.outer(e(np.cos(th))*kk,v)+np.outer(e(np.sin(th))*w*kk,X_);O[i]=np.outer(np.cos(th),u)+np.outer(np.sin(th),X_)
    P[...,0]+=X
    if arc is None:P[:,-1]=P[:,0]
    for z,i in ((cap[0],0),(cap[1],-1)):
        if z:
            d=nz(P[i].mean(0)-P[1 if i==0 else -2].mean(0));m=P[i].mean(0);r=(m+d*z+(P[i]-m)*.06)[None];o=np.tile(d,(1,nu+1,1));P,O=(np.concatenate([r,P]),np.concatenate([o,O])) if i==0 else (np.concatenate([P,r]),np.concatenate([O,o]))
    G=foldg(K,P,O,inset)
    if flat:G=flat(P,O,G)
    return M_add(K,P,W,A,G,O,arc is None,g,ao,tag,dens,tint)
X_=V(1,0,0)
def M_add(K,P,W,A,G,O,wrap,g,ao,tag,dens,tint=(1,1,1)):return K.M.add(P,W,art([(A,'all',G,np.ones(G.shape[:2]))],g,ao,.32,tint=tint),O,wrap,dens,tag)
def pad(K,x,y,rx,ry,X,h,W,s=None,sq=1.,deep=.06,g=1.2,nu=20,ao=.12,tag='pad',dens=2.,A=None,to=None,tilt=0.,prof=(.0,.45,.8,.96,1.)):
    """옆면에 붙는 볼록한 원판(창·관절·등). X = 붙는 자리(+ 왼쪽, - 오른쪽), h = 솟음(m), to = 다른 원화 자리(x,y,rx,ry)에서 그림을 빌림"""
    A=A or K.A;s=s or (1 if X>0 else -1);th=np.linspace(-pi,pi,nu+1);e=lambda v:np.sign(v)*np.abs(v)**sq;q=to or (x,y,rx,ry);P=[];G=[];O=[]
    for r in prof:
        dx,dy=e(np.cos(th))*rx*r,e(np.sin(th))*ry*r;hh=h*(1-r**4)**.5 if r<1 else 0.;P.append([K.p(x+a,y+b,X)+V(s*hh,0,0) for a,b in zip(dx,dy)]);G.append(np.stack([q[0]+dx/rx*q[2]*.96,q[1]+dy/ry*q[3]*.96],1));O.append([nz(V(s*(1.2-r),-b/ry*r,a/rx*r)) for a,b in zip(dx,dy)])
    P.append([K.p(x+a*rx,y+b*ry,X)-V(s*deep,0,0) for a,b in zip(e(np.cos(th)),e(np.sin(th)))]);G.append(G[-1]);O.append(O[-1]);return M_add(K,np.array(P),W,A,np.array(G),np.array(O),True,g,ao,tag,dens)
class Walker(Legged):
    """발바닥이 늘 평평한 다리: feet = {발 이름: 발 뼈}. 자세의 발 이름 값 = (무릎 쪽, 발 앞뒤 기울기, 발 좌우 기울기, 옮김 x, y, z)"""
    def __init__(s,R,legs,feet,**k):super().__init__(R,legs,**k);s.feet=feet
    def solve(s,c,y={}):
        P,W=super().solve(c,y)
        for n,b in s.feet.items():f=c.get(n,np.zeros(6));P[b]=P[s.legs[n][1]]+W[s.legs[n][1]]@(s.J[b]-s.J[s.legs[n][1]]);W[b]=E(f[1],0,f[2])
        return P,W
def step(p,A,h,stance=.62):
    """걸음 한 발: p(0~1) → (앞뒤 옮김, 들린 높이, 발 기울기). 디딘 동안은 고르게 뒤로 밀린다"""
    p%=1.
    if p<stance:return A*(1-2*p/stance),0.,0.
    q=(p-stance)/(1-stance);return -A*math.cos(pi*q),h*math.sin(pi*q)**1.1,18*math.sin(2*pi*q)
class Beast(Walker):
    """네발짐승: 발 뼈(발목→발끝)가 발끝을 축으로 돈다. 자세의 발 값 = (무릎 쪽, 발꿈치 들기 도, 발 비틀기, 옮김 x, y, z)"""
    def __init__(s,R,legs,feet,toes,**k):super().__init__(R,legs,feet,**k);s.toes={n:np.asarray(t,float) for n,t in toes.items()}
    def solve(s,c,y={}):
        c={k:np.array(v,float) for k,v in c.items()}
        for n,t in s.toes.items():f=np.zeros(6);q=np.asarray(c.get(n,f),float);f[:len(q)]=q;d=s.legs[n][2]-t;f[3:]+=E(f[1],0,f[2])@d-d;c[n]=f
        return super().solve(c,y)
def turnp(M,i,ang,a,b):
    """이미 붙인 부위 i 를 a 를 축으로 앞으로 ang 도 숙이고 a 가 b 로 가게 옮긴다(다른 칸의 원화로 지은 머리·턱을 맞춤)"""
    q=E(ang,0,0).T
    for j in np.atleast_1d(i):m=M.parts[j];m['P']=(m['P']-a)@q+b;m['N']=m['N']@q
