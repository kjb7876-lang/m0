"""R1801 일흔두 번째 인장 잔류체 — 2D 원화(r1395/059) 그대로의 입체. 앞 +Z(뾰족한 쪽), 1 m = 원화 200 화소, 바닥 = 원화 446 줄, z=0 = 원화 250 칸.
낡은 널빤지와 해진 천이 쌓인 기어다니는 더미. 앞쪽 널빤지는 다섯 장의 턱으로 갈라져 있어 공격할 때 벌어지고 그 안의 붉은 속살이 드러난다. 양옆은 원화 옆 그림을 거울로 비춰 입힌다."""
from lib import *
from swt import SW,S as AS,B as AB
from proj import View,orth
from scipy.interpolate import PchipInterpolator as PC
rs=np.random.RandomState(1801);R=Rig();M=Model();A_=R.add;SX={'R':-1,'L':1};pi=math.pi
f1=lambda t,*k:np.interp(t,np.linspace(0,1,len(k)),k)
_tube=tube
def tube(M,C,r,W,*a,**k):return _tube(M,C,r,W if callable(W) else (lambda t,W=W:W),*a,**k)
# ================= 원화 투영 =================
VS,VB=View(AS,-90,4,1),View(AB,180,8);VW={'S':VS,'B':VB};PX={'S':(200.,250.,200.,446.),'B':(190.,392.,200.,446.)}
VS.lay('heap',[[(0,120),(511,120),(511,460),(0,460)]],[[(60,130),(145,130),(145,196),(128,214),(100,300),(84,300),(84,215),(60,205)]],soft=8)
VB.lay('heap',[[(0,120),(511,120),(511,460),(0,460)]],[[(340,120),(440,120),(440,190),(425,300),(400,250),(395,190)]],soft=8)
def topwood(c,q,n,H,W):
    """위와 앞을 보는 면은 옆 그림이 길게 번지므로 널빤지 결로 바꿔 칠한다"""
    t=SW['wood3'].astype(np.float32);h,w=t.shape[:2];x=q[...,0]/.15;k=np.floor(x+.5);tr=lambda a:1-np.abs((a%2)-1);m=cv2.remap(t,((x-k+.5)*(w-1)).astype(np.float32),(tr(q[...,2]/.55+k*.37)*(h-1)).astype(np.float32),cv2.INTER_LINEAR);e=np.abs(x-k)*2;m=m*(1-.75*np.clip((e-.82)/.18,0,1))[...,None]*.95;b=np.clip((np.maximum(np.abs(n[...,1]),np.abs(n[...,2])*1.1)-.66)/.16,0,1)[...,None];return c*(1-b)+m*b
def pj(g=1.,ao=.40,top=.35,pw=3.,vs=('S','B'),fn=None,bias={}):M.parts[-1]['paint']=orth(M.parts[-1],VW,'heap',{k:PX[k] for k in vs},g=g,ao=ao,top=top,pw=pw,fn=fn,bias=bias)
# ================= 더미 겉면 =================
ZT=np.array([-1.24,-1.08,-.86,-.66,-.5,-.25,0,.15,.3,.5,.7,.9,1.1,1.27]);HT=PC(ZT,[.08,.36,.70,.98,1.06,1.09,1.12,.96,.77,.62,.48,.34,.19,.04]);WT_=PC(ZT,[.24,.46,.60,.66,.69,.71,.71,.69,.63,.53,.42,.29,.14,.03])
def sp(z,a,off=0.):
    """겉면의 한 점. a 0 = 왼쪽(+X) 바닥, 90도 = 등줄기, 180도 = 오른쪽 바닥"""
    h,w=float(HT(z)),float(WT_(z));c,s=math.cos(a),math.sin(a);p=V(w*c,h*max(s,0)**.85,z);n=nz(V(c/w,s/h,0)+V(0,0,1)*(.55 if z>.2 else -.5 if z<-.7 else 0));return p+n*off,n
def art(px,py,s,off=0.):
    z=(px-250)/200;y=(446-py)/200;h=float(HT(np.clip(z,-1.22,1.25)));a=math.asin(min(.97,max(0,y/h)**(1/.85)));p,n=sp(np.clip(z,-1.22,1.25),a if s=='L' else pi-a,off);p=p.copy();p[1]=max(p[1],y) if y>h*.95 else p[1];return p,n
# ================= 뼈대 =================
A_('root',V(0,0,0),V(0,.1,0));A_('base',V(0,.08,0),V(0,.3,0),'root');A_('bF',V(0,.08,.55),V(0,.2,.7),'root');A_('bR',V(0,.08,-.75),V(0,.2,-.9),'root');A_('rg',V(0,.95,-.10),V(0,1.1,-.10),'root')
JH={'jT':V(0,.80,.16),'jR':V(-.40,.44,.16),'jL':V(.40,.44,.16)}
for k,h in JH.items():A_(k,h,h*V(.3,.3,0)+V(0,0,.9),'root')
A_('post',V(0,1.02,-.70),V(0,1.30,-.75),'root')
for s in 'RL':A_('cl'+s,V(SX[s]*.10,1.00,-.62),V(SX[s]*.45,.3,-.95),'root');A_('sd'+s,V(SX[s]*.56,.10,-.10),V(SX[s]*.6,.5,-.1),'root')
def WH(p):
    """더미 무게: 높을수록 등줄기 뼈, 바닥은 앞·가운데·뒤 뼈. 등줄기가 내려오면 더미가 그대로 납작해진다"""
    y,z=p[1],p[2];h=float(np.clip(y/.95,0,1));f=float(smooth((z-.05)/.55));r=float(smooth((-z-.25)/.5));w={'rg':h*(1-.55*f)*(1-.25*r)};q=1-w['rg'];w['bF']=q*f;w['bR']=q*r;w['base']=q*max(0,1-f-r);sd=.55*(1-h)*max(0,1-f-r)*float(smooth((abs(p[0])-.25)/.25));w['base']-=min(sd,w['base']);w['sd'+('L' if p[0]>0 else 'R')]=min(sd,q*max(0,1-f-r));return {k:v for k,v in w.items() if v>1e-3}
def blend(a,b,t):o={};[o.__setitem__(k,o.get(k,0)+v*(1-t)) for k,v in a.items()];[o.__setitem__(k,o.get(k,0)+v*t) for k,v in b.items()];return {k:v for k,v in o.items() if v>1e-3}
WJ=lambda j:lambda p,*_:blend(WH(p),{j:1.},float(smooth((p[2]-.14)/.20)))
WHf=lambda p,*_:WH(p)
# ================= 몸통 =================
zs=np.array([-1.24,-1.16,-1.05,-.94,-.82,-.70,-.58,-.44,-.30,-.15,0,.12,.24,.34]);nu=28;P=np.zeros((len(zs)+1,nu+1,3));O=np.zeros_like(P);J=rs.rand(nu+1)
for i,z in enumerate(zs):
    for j in range(nu+1):a=j/nu*pi;k=.014*math.sin(9*a+7*z)+.010*math.sin(17*a-11*z);P[i,j],O[i,j]=sp(z,a,k);P[i,j,1]=max(P[i,j,1],.0)
    for j,b in ((0,1),(nu,-1)):q=rs.rand();P[i,j]=P[i,j]+V(b*(.02+.05*q),.05*(i%2)*rs.rand(),0)
P[-1]=P[-2]*V(.55,.55,1)+V(0,.06,-.06);O[-1]=V(0,0,1)
M.add(P,WHf,Paint('leg1'),O,False,1.25,'heap');pj(.74,fn=lambda c,q,n,H,W:np.where((n[...,2]<-.45)[...,None],c,topwood(c,q,n,H,W)))
# ================= 널빤지 =================
def plank(pts,w,W,s,off=.040,th=.030,g=1.08,dens=1.1,point=0.,jag=.35,tag='plank',proj=True,name='wood',nrm=None):
    """pts = 원화 자리(가운데 줄), w = 반폭(화소). 앞판과 옆날을 한 장으로 접어 두께를 준다"""
    C=[art(x,y,s,off) for x,y in pts];t=np.linspace(0,len(C)-1,max(4,2*len(C)));Pc=cat([c[0] for c in C],t);N=nz(cat([c[1] for c in C],t));T=nz(np.gradient(Pc,axis=0));N=nz(N-T*(N*T).sum(1)[:,None]);Xd=nz(np.cross(T,N));n=len(t);hw=np.ones(n)*w/200
    if point:hw=hw*np.interp(np.linspace(0,1,n),[0,1-point,1],[1,.95,.10])
    q=np.random.RandomState(int(abs(pts[0][0]*7+pts[0][1]*3))%9999);U=np.array([-1,-1,-.35,.35,1,1.]);D=np.array([1,0,0,0,0,1.]);Q=np.zeros((n+2,6,3));O=np.zeros_like(Q);jg=(q.rand(6)-.3)*jag*w/200;jg[0]=jg[1];jg[-1]=jg[-2]
    for i in range(n):
        for j in range(6):Q[i+1,j]=Pc[i]+Xd[i]*U[j]*hw[i]*(1+.06*(q.rand()-.5))-N[i]*D[j]*th+T[i]*(jg[j]*(i==n-1)-jg[5-j]*(i==0));O[i+1,j]=N[i]+Xd[i]*U[j]*(.2+.8*D[j])
    Q[0]=Q[1]-N[0]*th*(1-D)[:,None];Q[-1]=Q[-2]-N[-1]*th*(1-D)[:,None];O[0]=N[0]*.4-T[0];O[-1]=N[-1]*.4+T[-1];M.add(Q,W,Paint(name,len_=.45,wid=.16,gain=g,ao=.35,top=.4),O,False,dens,tag)
    if proj:pj(g,vs=('S',),ao=.35,top=.4)
BODY=[([(196,266),(236,246),(272,230)],15),([(200,240),(232,222),(258,206)],8),([(204,284),(228,278),(250,268)],8),([(152,388),(160,345),(176,308)],11),([(178,394),(184,358),(188,332)],9),([(126,388),(134,350),(148,318)],10),([(192,352),(222,368),(254,384)],17),([(240,300),(252,325),(262,348)],8),([(262,268),(290,300),(318,330)],10),([(160,404),(186,412),(212,424)],12),([(196,442),(222,428),(250,412)],11),([(116,404),(122,418),(130,434)],13),([(258,436),(285,428),(310,430)],10),([(60,440),(66,424),(80,404)],9),([(24,414),(34,396),(44,378)],10)]
NOSE=[('jT',[(276,252),(310,282),(345,312)],9,.3),('jS',[(285,300),(335,330),(392,362)],9,.35),('jS',[(330,322),(385,352),(440,388)],9,.4),('jS',[(302,345),(360,366),(425,398)],9,.4),('jS',[(352,372),(410,395),(478,426)],8,.5),('lo',[(268,402),(320,418),(372,434)],11,.2),('lo',[(320,400),(390,416),(455,434)],9,.45),('lo',[(380,424),(440,434),(502,442)],7,.6)]
for s in 'LR':
    for i,(p,w) in enumerate(BODY):plank(p,w,WHf,s,off=.034+.010*(i%3),g=1.04)
    for i,(j,p,w,pt) in enumerate(NOSE):plank(p,w,WHf if j=='lo' else WJ('jT' if j=='jT' else 'j'+s),s,off=.040+.010*(i%3),point=pt,g=1.04)
# 등줄기에 얹힌 널빤지(위에서 보이는 자리)
for i,(z0,z1,x,w) in enumerate(((-.42,.02,-.10,15),(-.30,.16,.12,14),(-.52,-.12,.02,12),(.02,.34,-.05,13))):
    C=[];h=lambda z:float(HT(z))+.045+.012*i;pts=np.array([V(x,h(z)-abs(x)*.12,z) for z in np.linspace(z0,z1,4)]);WP_=lambda t,a=pts:WH(a[0]*(1-t)+a[-1]*t);sheet(M,pts,np.tile(X,(4,1)),np.tile(Y,(4,1)),np.full(4,w/200*1.5),np.full(4,w/200*1.5),WP_,Paint('wood',len_=.45,wid=.22,gain=1.0,ao=.35,top=.4),nc=4,bulge=.10,tag='plank',dens=1.);sheet(M,pts-Y*.03,np.tile(X,(4,1)),np.tile(-Y,(4,1)),np.full(4,w/200*1.5),np.full(4,w/200*1.5),WP_,Paint('wood',gain=.4,ao=.3),nc=3,bulge=-.10,tag='plank',dens=.4)
for z0,z1,x0,x1,w,jn in ((.10,.62,-.10,-.06,.075,'jT'),(.14,.80,.09,.05,.080,'jT'),(.30,1.02,-.01,.0,.085,'jT')):
    t=np.linspace(0,1,7);pts=np.array([V(x0+(x1-x0)*k,float(HT(z0+(z1-z0)*k))+.055+.02*(1-k),z0+(z1-z0)*k) for k in t]);hw=w*np.interp(t,[0,.6,1],[1,.95,.12]);N=np.tile(nz(V(0,.8,.5)),(7,1));wj=lambda t,a=pts,j=jn:WJ(j)(a[0]*(1-t)+a[-1]*t)
    sheet(M,pts,np.tile(X,(7,1)),N,hw,hw,wj,Paint('wood',len_=.45,wid=.17,gain=.98,ao=.35,top=.4),nc=4,bulge=.22,tag='plank',dens=1.1);sheet(M,pts-N*.028,np.tile(X,(7,1)),-N,hw,hw,wj,Paint('wood',gain=.4,ao=.3),nc=3,bulge=-.22,tag='plank',dens=.4)
# 밑단: 바닥에 끌리는 부러진 널빤지와 천 끝
for k in range(12):
    s_=1 if k%2 else -1;q=np.random.RandomState(50+k);z=(-1.12,-.96,-.72,-.40,.10,.52)[k//2]+.06*q.rand();p0,n=sp(z,.42 if s_>0 else pi-.42,.050);p1=V(p0[0]+s_*.090,.018,z+(.16+.14*q.rand())*(1 if k//2>2 else -1));pts=np.array([p0,p0*.45+p1*.55+n*.02,p1]);Xd=np.tile(nz(np.cross(p1-p0,n)),(3,1));hw=np.array([.050,.060,.030+.02*q.rand()]);red=k%5==0
    sheet(M,pts,Xd,np.tile(n,(3,1)),hw,hw,lambda t,a=pts:WH(a[0]*(1-t)+a[-1]*t),Paint('cloth' if red else 'wood2',len_=.6 if red else .4,wid=.12,gain=.92,ao=.35,top=.4),nc=3,bulge=.12,tag='plank',dens=1.)
# ================= 앞턱: 다섯 장으로 갈라진 뾰족한 껍질 =================
def jaw(a0,a1,z1,off,W,nu,seed,g):
    q=np.random.RandomState(seed);nv=9;P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);tip=z1-.16*q.rand(nu+1)-.10*np.abs(np.linspace(-1,1,nu+1))**2
    for i in range(nv):
        for j in range(nu+1):z=.16+(tip[j]-.16)*(i/(nv-1));P[i,j],O[i,j]=sp(z,a0+(a1-a0)*j/nu,off+.008*math.sin(11*j+3*i))
    M.add(P,W,Paint('leg1'),O,False,1.2,'jaw');pj(g*.88,vs=('S',),fn=topwood);M.add(P-O*.022,W,Paint('flesh',len_=.5,wid=.25,gain=.50,ao=.3),-O,False,.6,'jawin')
jaw(0,.66,1.25,0,WHf,6,1,.95);jaw(pi-.66,pi,1.25,0,WHf,6,2,.95);jaw(.50,1.22,1.14,.014,WJ('jL'),7,3,1.02);jaw(pi-1.22,pi-.50,1.14,.014,WJ('jR'),7,4,1.02);jaw(1.02,pi-1.02,1.08,.030,WJ('jT'),8,5,1.05)
# 붉은 속살: 힘줄이 꼬인 원뿔
def fl(g):
    c=SW['flesh'].astype(np.float32)
    def f(o,H,W,hm,wm,r):u=(np.arange(W)+.5)/W;v=(np.arange(H)+.5)/H;tw=np.abs(((u[None]*3+v[:,None]*.8)%1)*2-1);q=cv2.remap(c,(tw*(c.shape[1]-1)).astype(np.float32),np.tile((v*(c.shape[0]-1))[:,None],(1,W)).astype(np.float32),cv2.INTER_LINEAR);return q*g*np.array([1.15,.95,.95],np.float32)
    return Paint('leg1',fn=f,grain=.05,ao=.35,top=.3)
WF_=lambda t:blend({'rg':.35,'base':.35,'bF':.30},{'bF':1.},float(smooth((t-.05)/.6)))
loft(M,[(V(0,.40,.04),.40,.36,X,Y),(V(0,.38,.26),.38,.32,X,Y),(V(0,.31,.52),.28,.24,X,Y),(V(0,.21,.78),.18,.15,X,Y),(V(0,.11,.98),.07,.06,X,Y),(V(0,.08,1.05),.006,.006,X,Y)],WF_,fl(.92),nu=16,nv=14,tag='flesh',dens=1.1);M.parts[-1]['W']=[[WH(p) for p in r] for r in M.parts[-1]['P']]
# 옆구리의 열린 틈: 도톰한 속살
for s in 'RL':
    c,n=art(229,323,s,-.010);l=nz(np.cross(Y,n));u=nz(np.cross(n,l));loft(M,[(c-n*.03,.150,.135,l,u),(c+n*.012,.135,.120,l,u),(c+n*.040,.085,.076,l,u),(c+n*.050,.006,.006,l,u)],WH(c),Paint('leg1'),nu=14,nv=7,tag='flesh',dens=1.6);pj(1.22,vs=('S',),ao=.3,top=.25,fn=lambda c,q,n,H,W:c*np.array([1.12,.92,.92],np.float32))
    # 팔각 도장 판
    for (x,y,r,ry,g) in ((180,277,.125,.112,1.18),(272,352,.135,.118,1.18)):
        c,n=art(x,y,s,.075);l=nz(np.cross(Y,n));u=nz(np.cross(n,l));loft(M,[(c-n*.05,r,ry,l,u),(c-n*.004,r,ry,l,u),(c+n*.006,r*.90,ry*.90,l,u),(c+n*.002,r*.5,ry*.5,l,u),(c+n*.003,.004,.004,l,u)],WH(c),Paint('leg1'),nu=8,nv=5,tag='plate',dens=1.8);pj(g,vs=('S',),ao=.25,top=.3)
    # 밧줄: 널빤지를 묶은 두 가닥
    for q,r in (([(140,346),(165,336),(194,328)],.013),([(140,316),(160,330),(192,330)],.011),([(318,318),(336,310),(356,306)],.013),([(300,336),(330,322),(352,312)],.012),([(256,378),(248,394),(246,410)],.014),([(266,378),(268,396),(262,412)],.013),([(236,404),(252,408),(270,404)],.012)):tube(M,[art(x,y,s,.085)[0] for x,y in q],[r*1.15],lambda t,q=q,s=s:WH(art(*q[1],s)[0]),Paint('strap',len_=.2,wid=.05,gain=1.15,ao=.3),nu=5,nv=6,tag='rope',dens=1.)
# ================= 뒤쪽 =================
c,n=V(0,.52,-1.06),nz(V(0,.45,-1));l=X;u=nz(np.cross(n,l));u=u if u[1]>0 else -u;loft(M,[(c-n*.02,.125,.112,l,u),(c+n*.045,.125,.112,l,u),(c+n*.056,.112,.100,l,u),(c+n*.052,.06,.055,l,u),(c+n*.054,.004,.004,l,u)],WH(c),Paint('plate',len_=.25,wid=.25,gain=1.05,ao=.3),nu=8,nv=5,tag='plate',dens=1.6)
for x0,x1 in ((-.30,-.10),(.30,.10)):tube(M,[V(x0*1.3,.28,-1.06),V((x0+x1)/2,.42,-1.09),V(x1,.50,-1.09)],[.030],WH(V(0,.4,-1.05)),Paint('strap',len_=.25,wid=.06,gain=1.05,ao=.3),nu=6,nv=6,flat=.5,tag='rope')
bs=V(.0,.20,-1.20);tube(M,[bs,bs+V(0,.16,-.010),bs+V(0,.33,-.035)],[.034,.026,.028],WH(V(0,.1,-1.15)),Paint('metal',len_=.3,wid=.08,gain=1.,ao=.3),nu=7,nv=7,tag='stake');loft(M,[(bs+V(0,.325,-.034),.03,.03,X,Z),(bs+V(0,.345,-.036),.062,.058,X,Z),(bs+V(0,.375,-.040),.056,.052,X,Z),(bs+V(0,.392,-.042),.006,.006,X,Z)],WH(V(0,.1,-1.15)),Paint('horn',len_=.2,wid=.1,gain=1.,ao=.3),nu=9,nv=6,tag='stake')
# ================= 망치 기둥 =================
PT={'post':1.};zy=lambda x,y,X0=0.:V(X0,(446-y)/200,(x-250)/200)
tube(M,[zy(100,300),zy(95,262),zy(95,225),zy(98,192)],[.030,.027,.026,.030],lambda t:blend(WH(zy(100,300)),PT,float(smooth(t/.35))),Paint('metal',len_=.35,wid=.08,gain=.85,ao=.3),nu=7,nv=10,tag='post')
for y in (262,268):loft(M,[(zy(95,y+3),.030,.030,X,Z),(zy(95,y),.050,.050,X,Z),(zy(95,y-3),.030,.030,X,Z)],PT,Paint('strap',gain=1.,ao=.3),nu=8,nv=3,tag='post')
a,b=zy(80,179),zy(134,207);d=nz(b-a);u=nz(np.cross(X,d));rg=[]
for t,r in ((-.02,.02),(0,.056),(.10,.062),(.12,.055),(.38,.055),(.40,.064),(.48,.064),(.50,.055),(.80,.056),(.82,.066),(.98,.066),(1.,.050),(1.01,.01)):rg.append((a+(b-a)*t,r,r,X,u))
loft(M,rg,PT,Paint('metal',len_=.35,wid=.18,around=2,gain=1.18,ao=.3,top=.5),nu=12,nv=25,tag='post',dens=1.5)
C=np.array([zy(72,198),zy(74,180),zy(84,163),zy(102,150),zy(122,142),zy(138,137)]);T=nz(np.gradient(C,axis=0));U=nz(np.cross(X,T));loft(M,[(c,w,h,X,n) for c,n,w,h in zip(C,U,(.02,.095,.135,.145,.115,.02),(.010,.040,.055,.055,.040,.008))],PT,Paint('horn',len_=.5,wid=.20,around=1,gain=1.12,ao=.3,top=.6),nu=12,nv=14,tag='post',dens=1.4,disp=lambda th,t:1+.13*np.sin(5*th+31*t)*np.abs(np.sin(17*t))+.05*np.sin(11*th-23*t))
# ================= 해진 천 =================
CL=[([(128,206),(118,262),(94,312),(58,346)],12),([(134,214),(128,282),(104,334),(74,386)],15),([(142,232),(132,316),(96,386),(46,440)],13),([(148,262),(142,336),(108,400),(78,442)],13),([(150,300),(146,360),(126,410),(104,440)],10),([(132,212),(160,236),(188,236),(214,214)],10)]
for s in 'RL':
    for k,(p,w) in enumerate(CL):
        C=[art(x,y,s,.060+.012*(k%3)) for x,y in p];t=np.linspace(0,3,10);Pc=cat([c[0] for c in C],t);N=nz(cat([c[1] for c in C],t));T=nz(np.gradient(Pc,axis=0));N=nz(N-T*(N*T).sum(1)[:,None]);Xd=nz(np.cross(T,N));hw=w/200*np.interp(np.linspace(0,1,10),[0,.2,.7,.92,1],[.55,.95,1.1,.8,.12]);W=(lambda p_,i,j,s=s:blend(WH(p_),{'cl'+s:1.},.75*float(smooth((i/9-.05)/.6)))) if k<5 else WHf
        i=M.add(np.stack([Pc-Xd*hw[:,None]*1.0-N*.02,Pc-Xd*hw[:,None]*.5+N*.012,Pc-N*.006,Pc+Xd*hw[:,None]*.5+N*.014,Pc+Xd*hw[:,None]*1.-N*.02],1),W,Paint('cloth',len_=.95,wid=.16,gain=1.2,ao=.35,top=.4),np.repeat(N[:,None],5,1),False,1.2,'cloth')
        if k<5:pj(1.15,vs=('S',),ao=.35,top=.4)
for x0,k in ((-.16,0),(.0,1),(.16,2)):
    C=np.array([V(x0*.4,1.02,-.70),V(x0*.9,.80,-.90),V(x0*1.2,.52,-1.12),V(x0*1.5,.16,-1.30)]);t=np.linspace(0,3,9);Pc=cat(C,t);N=np.tile(nz(V(x0,.55,-1)),(9,1));hw=.075*np.interp(np.linspace(0,1,9),[0,.2,.75,1],[.6,1,1.1,.15]);sheet(M,Pc,np.tile(X,(9,1)),N,hw,hw,lambda t:blend(WH(V(0,1-.8*t,-.9)),{'clL':.5,'clR':.5},.6*float(smooth(t/.7))),Paint('cloth',len_=.95,wid=.16,gain=1.1,ao=.35,top=.4),nc=4,bulge=.2,tag='cloth',dens=1.2)
# ================= 가죽 손잡이 =================
tube(M,[zy(262,240),zy(284,236),zy(310,246),zy(336,268),zy(350,294),zy(350,326)],[.032,.036,.036,.036,.036,.030],lambda t:blend(WH(zy(270,240)),{'jT':1.},float(smooth(t/.3))),Paint('strap',len_=.35,wid=.09,around=1,gain=1.18,ao=.25,top=.5),nu=7,nv=16,tag='strap',flat=1.5,dens=1.3)
for x,y in ((302,242),(310,246),(350,300),(351,308)):
    c=zy(x,y);loft(M,[(c-Z*.014,.03,.03,X,Y),(c,.062,.056,X,Y),(c+Z*.014,.03,.03,X,Y)],{'jT':1.},Paint('strap',gain=1.2,ao=.3),nu=8,nv=3,tag='strap')
if __name__=='__main__':print(M.tris(),len(M.parts))
