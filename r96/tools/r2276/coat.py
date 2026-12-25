"""옆그림 한 장뿐인 긴 외투 사람 공용(R2276~R2279): 원화를 옆에서 그대로 비추고 앞·뒤는 같은 그림을 둘러 이어 붙인다. 앞 +Z, 오른쪽 -X."""
from hum import *
from artx import ArtX
class Coat:
    def __init__(s,A,cx,gy,kg=200.):s.A=A;s.cx=cx;s.gy=gy;s.kg=kg;s.M=Model()
    def p(s,x,y,X=0.):return V(X,(s.gy-y)/s.kg,(x-s.cx)/s.kg)
    def side(s,L,dx=0.,dy=0.,mixf=.55,A=None,inset=3.):
        """L = [(y, 뒤 x, 앞 x)…] 원화 윤곽. 앞 한가운데(각 0)는 앞 윤곽, 뒤 한가운데는 뒤 윤곽의 그림. mixf = 옆그림 그대로와 둘레 길이대로를 섞는 정도"""
        ys=[q[0] for q in L];b=[q[1]+inset for q in L];f=[q[2]-inset for q in L]
        def G(P,O,t,a):y=s.gy-P[...,1]*s.kg+dy;u=np.abs(a)/pi_;k=(1-mixf)*(1-np.cos(a))/2+mixf*u;xf=np.interp(y,ys,f);xb=np.interp(y,ys,b);return xf+(xb-xf)*k+dx,y
        return G
pi_=math.pi
one=lambda P,O,t,a:np.ones(np.shape(t))
def coat(K,L,hw,W,layer='coat',nu=56,nv=30,teeth=9,cut=.16,deepk=1.,sq=.92,fold=(9,.030,.5),flare=None,g=1.1,ao=.45,tag='cloth',dens=1.6,seed=0,arc=None,gin=.30,gap=.014,mixf=.55,start=.62,A=None,Lm=None):
    """외투 한 벌: L = [(y, 뒤 x, 앞 x)…] 위→아래, hw = 가로 반폭(m) 목록. teeth = 찢긴 밑단 갈래 수, cut = 갈래 깊이(m). Lm = 그림을 읽을 윤곽(없으면 L)"""
    A=A or K.A;C=[K.p((b+f)/2,y) for y,b,f in L];dp=[(f-b)/2/K.kg*deepk for y,b,f in L];rs=np.random.RandomState(seed);dl=.55+.45*rs.rand(teeth*2+2)
    def drop(P,t,a):
        u=(a+pi_)/(2*pi_)*teeth;i=np.floor(u).astype(int)%teeth;v=np.abs((u%1)-.5)*2;h=cut*dl[i]*v**1.15;k=np.clip((t-start)/(1-start),0,1)**1.6;P=P.copy();P[...,1]+=h*k
        if flare is not None:P=flare(P,t,a)
        return P
    bump=lambda th,v:1+fold[1]*(.35+v)*np.sin(fold[0]*th+fold[2]+1.4*np.sin(2*th))
    shell(K.M,C,hw,dp,W,[(A,layer,K.side(Lm or L,mixf=mixf),one)],nu=nu,nv=nv,sq=sq,bump=bump,g=g,ao=ao,tag=tag,dens=dens,drop=drop,arc=arc)
    if gin:inner(K.M,gap,gin,tag+'in',.35)
def flat(K,P,W,layer,ctr=None,g=1.,**k):
    """옆그림을 그대로 비추는 맵(모자·머리·손처럼 작은 덩어리)"""
    return [(K.A,layer,lambda P_,O,t,a:(K.cx+P_[...,2]*K.kg*.97+.03*(ctr or K.cx)-.03*K.cx,K.gy-P_[...,1]*K.kg),one)]
def ell(K,c,r,W,layer,A=None,G=None,nu=26,nv=16,axis=Y,front=Z,tag='head',g=1.1,ao=.3,prof=None,dens=2.,sq=1.,drop=None):
    """타원 덩어리. r = (가로, 높이, 앞뒤). prof = [(높이 -1~1, 굵기 배)…]"""
    c=np.asarray(c,float);pr=prof or [(math.cos(q),math.sin(q)) for q in np.linspace(.12,pi_-.12,9)];ax=nz(np.asarray(axis,float));C=[c+ax*(h*r[1]) for h,_ in pr]
    if G is None:G=lambda P,O,t,a:(K.cx+(P[...,2]-c[2])*K.kg*.90+c[2]*K.kg,K.gy-P[...,1]*K.kg)
    shell(K.M,C,[r[0]*q for _,q in pr],[r[2]*q for _,q in pr],W,[(A or K.A,layer,G,one)],front=front,nu=nu,nv=nv,sq=sq,cap=(.004,.004),g=g,ao=ao,tag=tag,dens=dens,drop=drop)
def hat(K,c,tilt,rb,rc,h,W,layer='all',dip=.05,top=.03,crown=(1.,.97,.93,.88,.80),g=1.15,brimart=None,A=None,crz=0.):
    """중절모: c = 챙 가운데, tilt = 앞으로 숙인 각, rb = 챙 (가로,앞뒤), rc = 통 (가로,앞뒤), h = 통 높이, dip = 앞뒤로 내려온 챙"""
    R=Rx(tilt);c=np.asarray(c,float);A=A or K.A;nu=36;th=np.linspace(-pi_,pi_,nu+1);G=lambda P,O,t,a:(K.cx+c[2]*K.kg+(P[...,2]-c[2])*K.kg*.94,K.gy-P[...,1]*K.kg)
    def ring(rx,rz,y,z=0.,dy=None):q=np.stack([np.sin(th)*rx,np.full(nu+1,y)+(dy(th) if dy else 0),np.cos(th)*rz+z],1);return c+q@R.T
    br=lambda k:(lambda t:-dip*k*np.abs(np.cos(t))**2.+dip*.35*k*np.abs(np.sin(t))**3)
    pin=lambda t:-top*np.exp(-(np.sin(t)/.45)**2)
    rows_=[ring(rc[0]*.98,rc[1]*.98,-.012),ring(rc[0]*1.35,rc[1]*1.2,-.010,0,br(.25)),ring(rb[0]*.82,rb[1]*.82,-.012,0,br(.65)),ring(rb[0],rb[1],-.010,0,br(1.)),ring(rb[0]*1.005,rb[1]*1.005,.002,0,br(1.)),ring(rb[0]*.84,rb[1]*.84,.006,0,br(.65)),ring(rc[0]*1.35,rc[1]*1.2,.008,0,br(.25)),ring(rc[0]*1.04,rc[1]*1.03,.012)]
    n=len(crown);rows_+=[ring(rc[0]*q,rc[1]*q,.02+h*i/(n-1),crz*i/(n-1)) for i,q in enumerate(crown)];q=crown[-1];rows_+=[ring(rc[0]*q*.72,rc[1]*q*.80,.02+h*1.02,crz,lambda t:-top*.35*np.ones_like(t)),ring(rc[0]*q*.30,rc[1]*q*.55,.02+h*.98,crz,lambda t:-top*np.ones_like(t)),ring(.002,.002,.02+h*.97,crz,lambda t:-top*np.ones_like(t))]
    P=np.array(rows_);O=nz(P-(c+R@V(0,.03,0)));nv=len(P);O[:4]=nz(O[:4]*.3-R@Y);t=np.tile(np.linspace(0,1,nv)[:,None],(1,nu+1));a=np.tile(th[None],(nv,1));g_=np.stack(np.broadcast_arrays(*G(P,O,t,a)),-1).astype(float);K.M.add(P,W,art([(A,layer,g_,np.ones(P.shape[:2]))],g,.35,.3),O,True,2.2,'hat')
def fray(K,b,d,L,w,W,st,out,layer='all',A=None,g=1.2,curl=(0,0,0),nv=9,tag='rag',thick=.010,gb=.6):
    """찢긴 천 한 가닥: b 에서 d 쪽으로 L 만큼, 끝은 뾰족하게. curl = 끝이 휘는 쪽"""
    b,d,c=[np.asarray(q,float) for q in (b,d,curl)];d=nz(d);P=[b+d*L*u+c*u*u for u in np.linspace(0,1,5)];return strap(K.M,np.array(P),[w,w*1.02,w*.8,w*.5,.006],out,W,A or K.A,layer,st,g,nv=nv,nu=5,thick=thick,tag=tag,dens=1.8,wave=.006,gb=gb)
