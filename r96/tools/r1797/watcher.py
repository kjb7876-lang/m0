"""R1797 주사실 감시환각 — 2D 원화(r1395/054) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소, 바닥 = 원화 474 줄.
기울어진 붕대 고리를 겹겹이 두른 몸, 겹 테를 두른 얼굴 구멍, 버클에 묶인 고리 셋, 앞으로 뻗은 붕대 고리 하나."""
from lib import *
from swt import SW,WID,S as AS,B as AB
from proj import View,orth
# ================= 원화 투영: 몸 천과 두건은 원화를 그대로 비춰 입힌다 =================
VS,VB=View(AS,-45,8,True),View(AB,180,14);VW={'S':VS,'B':VB}
VS.lay('body',[[(222,228),(262,236),(322,250),(322,262),(330,300),(338,318),(334,340),(326,362),(308,380),(296,392),(280,405),(250,425),(232,446),(205,446),(182,425),(158,402),(152,385),(165,355),(170,340),(188,318),(200,300),(206,275)]],[[(300,250),(345,240),(385,255),(385,295),(330,296),(318,282),(300,288)],[(188,282),(210,282),(210,302),(188,302)],[(205,240),(222,240),(222,260),(205,260)]],soft=10)
VS.lay('hood',[[(222,222),(226,190),(236,165),(255,150),(275,143),(300,146),(318,158),(332,185),(334,205),(326,225),(322,250),(290,240),(262,250),(240,238)]],[[(300,155),(314,160),(322,190),(318,215),(308,232),(296,220),(284,200),(284,175),(290,160)],[(222,204),(236,204),(236,222),(222,222)]],soft=10)
VB.lay('body',[[(200,234),(300,240),(318,300),(326,340),(318,360),(310,385),(300,410),(262,446),(225,446),(200,415),(180,395),(160,370),(148,340),(165,305),(150,300),(150,262)]],[[(282,216),(302,216),(302,238),(282,238)],[(294,250),(330,250),(330,276),(294,276)],[(302,290),(330,290),(330,316),(306,316)]],soft=10)
VB.lay('hood',[[(192,236),(196,190),(206,165),(225,148),(242,144),(262,148),(282,165),(292,195),(292,216),(300,240),(242,245)]],[[(280,214),(302,214),(302,240),(280,240)]],soft=10)
def px(name,Q=None,z0=0.):
    """원화 1 m = 200 화소, 바닥 = 474 줄. 몸 가운데(x=0)는 옆 원화 262, 뒤 원화 241 칸"""
    return {'S':(200.,262. if name=='body' else 262.,200.,474.),'B':(200.,241.,200.,474.)}
def cloth(name,g=1.,ao=.42,top=.30,pw=2.5):return lambda p:orth(p,VW,name,px(name),g=g,ao=ao,top=top,pw=pw)
def paint_last(f):M.parts[-1]['paint']=f(M.parts[-1])
rs=np.random.RandomState(1797);R=Rig();M=Model();A_=R.add
f1=lambda t,*k:np.interp(t,np.linspace(0,1,len(k)),k)
# ================= 뼈대 =================
A_('root',V(0,0,0),V(0,.1,0));A_('body',V(0,.74,.02),V(0,.98,.04),'root');A_('chest',V(0,.98,.04),V(0,1.16,.09),'body');A_('head',V(0,1.18,.09),V(0,1.62,.16),'chest')
TL=[V(0,.66,.0),V(0,.50,-.09),V(0,.36,-.19),V(0,.24,-.26),V(0,.11,-.17)]
for i in range(4):A_(f'tl{i}',TL[i],TL[i+1],'body' if i==0 else f'tl{i-1}')
RB=[V(.03,.98,.36),V(.06,1.06,.55),V(.09,1.06,.76)]
A_('rb0',RB[0],RB[1],'chest');A_('rb1',RB[1],RB[2],'rb0')
BK=[(V(0,1.300,-.140),'head'),(V(0,1.075,-.205),'chest'),(V(0,.860,-.320),'body')]          # 버클 자리: 등 한가운데(왼쪽에서 봐도 오른쪽에서 봐도 고리가 보인다)
BD=[nz(V(.0,.34,-.94)),nz(V(.0,.10,-1.)),nz(V(.0,-.14,-1.))]
for i,((p,b),d) in enumerate(zip(BK,BD)):A_(f'lp{i}',p,p+d*.18,b);A_(f'lq{i}',p+d*.18,p+d*.38,f'lp{i}')
# ================= 몸의 뼈대 곡면: 높이 → 가운데 z, 반지름 =================
RG=np.array([[1.20,.080,.205,.195],[1.10,.045,.235,.220],[.98,.015,.265,.250],[.87,.0,.300,.285],[.77,.0,.345,.325],[.67,-.040,.375,.345],[.57,-.075,.375,.340],[.47,-.160,.335,.300],[.37,-.235,.270,.245],[.27,-.300,.170,.160],[.20,-.310,.085,.085],[.12,-.250,.012,.012]])
def ring(y):
    o=[np.interp(-y,-RG[:,0],RG[:,k]) for k in (1,2,3)];return o
from scipy.interpolate import PchipInterpolator as PC
_pc=[PC(-RG[:,0],RG[:,k]) for k in (1,2,3)];ring=lambda y:[float(q(-np.clip(y,.12,1.20))) for q in _pc]
def bw(y):return ramp(-y,[(-1.16,'head'),(-1.04,'chest'),(-.92,'chest'),(-.80,'body'),(-.66,'body'),(-.54,'tl0'),(-.42,'tl1'),(-.31,'tl2'),(-.21,'tl3')])
# ================= 물감 =================
def ringpaint(name,rep=3,gain=1.,hem=1.,shade=.50,ao=.6,sat=1.,flip=False,ph=.3):
    """붕대 고리: 세로 = 폭(위→아래), 가로 = 둘레. 원화 줄을 거울로 이어 두르고 아래 가장자리는 밝은 실밥, 위쪽은 앞 겹의 그늘"""
    c0=SW[name].astype(np.float32).transpose(1,0,2);c0=c0[::-1] if flip else c0
    def f(o,H,W,hm,wm,r):
        u=((np.arange(W)+.5)/W*rep+ph);u=1-np.abs((u%2)-1);v=(np.arange(H)+.5)/H;im=c0
        q=cv2.remap(im,np.tile((u*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((v*(c0.shape[0]-1))[:,None],(1,W)).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        l=q@np.array([.3,.59,.11],np.float32);b=cv2.GaussianBlur(l,(0,0),max(3,H/5));q=q*(1+.10*np.clip((l-b)/40,-1,1))[...,None]
        k=f1(v,shade,.92,1.04,1.10,1.16)[:,None];e=np.exp(-((1-v)*hm/.012)**2)[:,None]*.16*hem;q=q*k[...,None];return q+(np.array([222,212,198],np.float32)-q)*e[...,None]
    return Paint('leg1',fn=f,grain=.0,ao=ao,top=.45,gain=gain,sat=sat)
def along(name,rep=1.,gain=1.,ao=.4,edge=.16):
    """길이로 놓인 붕대: 세로 = 길이, 가로 = 폭"""
    c0=SW[name].astype(np.float32)
    def f(o,H,W,hm,wm,r):
        v=(np.arange(H)+.5)/H*rep;v=1-np.abs((v%2)-1);u=(np.arange(W)+.5)/W;q=cv2.remap(c0,np.tile((u*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((v*(c0.shape[0]-1))[:,None],(1,W)).astype(np.float32),cv2.INTER_LINEAR);e=np.exp(-((np.minimum(u,1-u))/.10)**2)[None,:,None]*edge
        return q+(np.array([222,212,198],np.float32)-q)*e
    return Paint('leg1',fn=f,grain=0,ao=ao,top=.4,gain=gain)
def unroll(art,box,gain=1.,ao=.6):
    """원화 네모 자리를 둘레에 그대로 편다(가운데 = 뒤)"""
    x0,x1,y0,y1=box;im=art.fill.astype(np.float32)
    def f(o,H,W,hm,wm,r):
        u=(np.arange(W)+.5)/W;v=(np.arange(H)+.5)/H;return cv2.remap(im,np.tile((x0+(x1-x0)*u)[None],(H,1)).astype(np.float32),np.tile((y0+(y1-y0)*v)[:,None],(1,W)).astype(np.float32),cv2.INTER_CUBIC)
    return Paint('leg1',fn=f,grain=0,ao=ao,top=.45,gain=gain)
# ================= 속 천: 목에서 꼬리 끝까지 어두운 몸 =================
nu=30;ys=np.r_[np.linspace(1.18,.30,15),.25,.21,.175,.15,.12];P=np.zeros((len(ys),nu+1,3));O=np.zeros_like(P);th=np.linspace(-np.pi,np.pi,nu+1)   # 각 0 = 앞
for i,y in enumerate(ys):
    z,a,b=ring(y);fold=1-.05*np.abs(np.sin(5*th+y*7))*np.clip((1.0-y)*3,0,1);yy=y+ .06*np.cos(th)*np.clip((.45-y)*0,0,1)
    P[i]=np.stack([np.sin(th)*a*.90*fold,np.full(nu+1,y),z+np.cos(th)*b*.90*fold],-1);O[i]=np.stack([np.sin(th),0*th,np.cos(th)],-1)
P[:,-1]=P[:,0];M.add(P,lambda p,i,j:bw(ys[i]),Paint('leg1'),O,True,1.3,'core');paint_last(cloth('body',1.02))
# ================= 기울어진 붕대 고리 =================
def torn(n,amp,seed,spikes=5):
    q=np.random.RandomState(seed);x=np.linspace(0,1,n);o=np.zeros(n)
    for k in range(spikes):
        c=(k+.2+.6*q.rand())/spikes;w=.55/spikes*(.7+.6*q.rand());d=np.abs(((x-c+.5)%1)-.5);u=np.clip(1-d/w,0,1);o+=amp*(.4+.8*q.rand())*u*u*(3-2*u)
    o+=amp*.30*q.rand(n)*(np.arange(n)%2);o[-1]=o[0];return o
def wrap(y0,wd,tilt,off0,off1,name,seed,rep=3,gain=1.,amp=.045,nu=48,nv=5,roll=0.,hem=1.,twist=0.,dens=1.1,sx=1.):
    """y0 = 윗변 가운데 높이, wd = 폭, tilt = 앞이 뒤보다 얼마나 높은가, off = 몸에서 뜬 거리(위, 아래), roll = 좌우 기울기"""
    th=np.linspace(-np.pi,np.pi,nu+1);t_=torn(nu+1,amp,seed);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);YY=np.zeros((nv,nu+1))
    for i in range(nv):
        v=i/(nv-1)
        for j,a in enumerate(th):
            y=y0+tilt*math.cos(a)+roll*math.sin(a)-wd*v*(1+.18*math.sin(2*a+seed))-t_[j]*v**3;z,A,B=ring(y);k=off0+(off1-off0)*v**1.4+.012*math.sin(3*a+seed*1.7)*v
            d=V(math.sin(a),0,math.cos(a));P[i,j]=V(math.sin(a)*(A+k)*sx,y,z+math.cos(a)*(B+k));O[i,j]=d+V(0,.25,0);YY[i,j]=y
    P[:,-1]=P[:,0];M.add(P,lambda p,i,j:bw(YY[i,j]),ringpaint(name,rep,gain,hem,ph=(seed*.37)%2),O,True,dens,'wrap')
for y0,wd,ti,o0,o1,sd,am,ro in ((.470,.170,.070,-.02,.040,12,.060,.03),(.700,.230,.080,-.02,.055,14,.055,.03),(.990,.260,.045,-.02,.050,16,.050,.02)):
    wrap(y0,wd,ti,o0,o1,'wB',sd,3,1.,am,nu=44,nv=6,roll=ro,dens=1.5);paint_last(cloth('body',1.12))
# 꼬리: 뒤로 흘렀다가 앞으로 말리는 뾰족한 끝
def tl(v):return ramp(v,[(.05,'tl1'),(.35,'tl2'),(.62,'tl3')])
c=[V(0,.40,-.20),V(0,.30,-.27),V(0,.20,-.315),V(0,.115,-.285),V(0,.075,-.19),V(0,.090,-.095),V(0,.125,-.045)]
tube(M,c,[.17,.150,.112,.078,.050,.024,.002],tl,along('tail',2.,1.12),nu=12,nv=20,up=X,flat=1.25,tag='tail',dens=1.2,bump=lambda b,v:1+.10*np.sin(4*b+v*7))
# 뒤로 흘러내리는 긴 자락: 고리마다 끝이 뾰족하게 빠져나온다 (시작 각, 높이, 길이, 폭, 뒤로, 아래로, 뼈, 그림)
for s_ in (-1,1):
    for a0,y,Ln,w,dz,dy,bn,nm,g in ((2.05,.60,.42,.095,-.20,-.17,('tl0','tl1','tl2'),'wB',1.0),(2.45,.42,.32,.085,-.16,-.15,('tl1','tl2','tl3'),'wD',1.02)):
        a0=a0*s_+(.12 if s_>0 else 0);z,A,B=ring(y);p0=V(math.sin(a0-.55*s_)*(A+.03),y+.07,z+math.cos(a0-.55*s_)*(B+.03));p1=V(math.sin(a0)*(A+.055),y+.005,z+math.cos(a0)*(B+.055));p2=p1+V(-s_*.02,dy*.45,dz*.5);p3=p1+V(-s_*.05,dy,dz);C=cat([p0,p1,p2,p3],np.linspace(0,3,10))
        T=nz(np.gradient(C,axis=0));ou=nz(V(math.sin(a0),.25,math.cos(a0)*.4));N=nz(ou-T*(T@ou)[:,None]);Xd=nz(np.cross(T,N));ww=f1(np.linspace(0,1,10),w*.8,w,w*.95,w*.6,.004)
        for sg in (1,-1):sheet(M,C+N*.004*sg,Xd,N*sg,ww,ww,lambda t,bn=bn:ramp(t,[(.2,bn[0]),(.6,bn[1]),(1.,bn[2])]),along(nm,1.,g if sg>0 else g*.6),nc=4,bulge=.10*sg,tag='stream');paint_last(cloth('body',1.08 if sg>0 else .7))
# ================= 두건 =================
HC=V(0,1.395,.115);HR=V(.250,.262,.255);FT=.20   # 얼굴 축이 위로 조금 들림
fa=nz(V(0,.10,1.));fu=nz(np.cross(fa,X));fu=fu if fu[1]>0 else -fu
def egg(th):   # 얼굴 테 모양: 아래가 뾰족한 달걀
    c,s=np.sin(th),np.cos(th);return c*(1-.20*np.clip(-s,0,1)**1.5),s*np.where(s<0,1.06,1.)
nu=40;th=np.linspace(-np.pi,np.pi,nu+1);ex,ey=egg(th)      # 각 0 = 위
def hoodpaint():
    im=AB.fill.astype(np.float32)
    def f(o,H,W,hm,wm,r):
        v=(np.arange(H)+.5)/H;a=((np.arange(W)+.5)/W*2-1)*np.pi;k=1-v          # v 0 = 얼굴 테, 1 = 뒤통수
        x=243-np.outer(k**.9*44,np.sin(a));y=196-np.outer(k**.9*45,np.cos(a));q=cv2.remap(im,x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC);l=q@np.array([.3,.59,.11],np.float32);b=cv2.GaussianBlur(l,(0,0),W/36);q=q*(1+.12*np.clip((l-b)/40,-1,1))[...,None];e=np.exp(-(v*hm/.016)**2)[:,None,None]*.35;return q+(np.array([228,214,192],np.float32)-q)*e
    return Paint('leg1',fn=f,grain=0,ao=.55,top=.55,gain=1.28,tint=(1.05,1.0,.93))
sv=np.r_[0,.05,.14,.26,.40,.55,.70,.85,.985];P=np.zeros((len(sv),nu+1,3));O=np.zeros_like(P)
for i,s in enumerate(sv):
    al=math.radians(70)+(math.pi-math.radians(70))*s;puff=1+.05*math.exp(-(s/.06)**2)
    for j in range(nu+1):
        d=fa*math.cos(al)+(X*ex[j]+fu*ey[j])*math.sin(al);fold=1-.035*abs(math.sin(4*th[j]+.5))*math.sin(math.pi*s);P[i,j]=HC+d*HR*fold*puff*(1+.10*max(0,-ey[j])*math.sin(al)*(d[1]<0));O[i,j]=d
P[:,-1]=P[:,0];M.add(P,{'head':1.},Paint('leg1'),O,True,1.8,'hood');paint_last(cloth('hood',1.02,.45,.40))
# 두건 테: 안쪽으로 말려 들어간 두께
e0=P[0].copy();P2=np.stack([e0,e0+fa*.012-(e0-HC-fa*((e0-HC)@fa)[:,None])*.07,e0-fa*.02-(e0-HC-fa*((e0-HC)@fa)[:,None])*.15]);M.add(P2,{'head':1.},ringpaint('wA',4,1.15,.0,1.,ao=.3),np.tile(fa,(3,nu+1,1)),True,1.6,'hood')
# 얼굴: 겹겹이 들어간 테와 세로 눈. (원화 가운데 x,y, 반지름 x,y) → (입체 반지름 x,y, 깊이)
LV=[((307,196,1,3),(.004,.010,.100)),((307,196,5,15),(.036,.088,.096)),((307,196,9,25),(.060,.144,.076)),((307,198,11,28),(.068,.157,.094)),((307,198,13,32),(.079,.169,.120)),((306,199,15,35),(.088,.177,.090)),((305,198,18,38),(.103,.188,.096)),((305,197,21,41),(.119,.200,.128)),((303,197,24,44),(.132,.209,.100)),((300,197,30,47),(.172,.226,.096)),((297,197,35,49),(.212,.240,.048)),((296,197,37,50),(.232,.247,-.030))]
F0=HC+V(0,-.012,0)+fa*(.255*math.cos(math.radians(70)))
P=np.zeros((len(LV),nu+1,3))
for i,(_,(rx,ry,dz)) in enumerate(LV):
    ax,ay=egg(th);P[i]=F0+np.outer(ax*rx,X)+np.outer(ay*ry,fu)+fa*(dz*.62-.030)
P[:,-1]=P[:,0]
def facepaint(o,H,W,hm,wm,r):
    t=(np.arange(H)+.5)/H*(len(LV)-1);q=np.array([l[0] for l in LV],float);cx,cy,rx,ry=[np.interp(t,np.arange(len(LV)),q[:,k])[:,None] for k in range(4)];a=((np.arange(W)+.5)/W*2-1)*np.pi;a_=np.abs(a);x=cx-rx*np.sin(a_)[None];y=cy-ry*np.cos(a)[None]
    c=cv2.remap(AS.fill.astype(np.float32),x.astype(np.float32),y.astype(np.float32),cv2.INTER_CUBIC);g=np.interp(t,[0,1,2,2.4,3,4,5,6,7,8,9,11],[1.55,1.45,1.15,.34,.62,1.05,.34,.52,1.0,.40,.70,.80])[:,None,None];c=c*g;k=np.interp(t,[0,1,1.9,2.2],[.85,.55,.15,0])[:,None,None];return c+(np.array([214,244,248],np.float32)-c)*k
M.add(P,{'head':1.},Paint('leg1',fn=facepaint,grain=0,ao=.30,top=.15),np.tile(fa,(len(LV),nu+1,1)),True,2.2,'face')
# 두건과 몸 사이를 잇는 목 천: 고개를 젖혀도 틈이 보이지 않게
tube(M,[V(0,1.02,.060),V(0,1.12,.045),V(0,1.22,.030),V(0,1.31,.020)],[.200,.185,.150,.110],lambda t:ramp(t,[(.15,'chest'),(.85,'head')]),along('wB',2.,.70),nu=20,nv=9,up=Z,tag='core',dens=1.);paint_last(cloth('body',.80))
# 목 덮개와 턱 밑을 가로지르는 두 줄
def scarf(y0,wd,tilt,roll,o0,o1,name,seed,gain,am):
    global ring;wrap(y0,wd,tilt,o0,o1,name,seed,4,gain,am,nu=44,nv=5,roll=roll)
scarf(1.215,.140,-.030,.0,.015,.070,'wA',21,.80,.045);paint_last(cloth('body',1.12))
# 볼 옆으로 늘어진 뾰족한 자락
for s in (-1,1):
    C=cat([V(s*.215,1.44,.215),V(s*.240,1.33,.225),V(s*.235,1.21,.235),V(s*.225,1.07,.255)],np.linspace(0,3,8));N=np.tile(nz(V(s*.85,.1,.5)),(8,1));Xd=np.tile(nz(np.cross(N[0],Y)),(8,1));w=f1(np.linspace(0,1,8),.030,.052,.058,.045,.003);sheet(M,C,Xd,N,w,w,lambda t:ramp(t,[(.45,'head'),(.95,'chest')]),along('flap',1.,1.14),nc=5,bulge=.16,tag='flap',dens=1.3)
# ================= 고리 =================
def ribbon(c,xd,w,W,paint,n,tag,dens=1.3,th=.007):
    """두께가 있는 붕대: 납작한 관"""
    t=np.linspace(0,len(c)-1,n);C=cat(np.array(c),t);Xd=nz(cat(np.array(xd),t));T=nz(np.gradient(C,axis=0));Nn=nz(np.cross(T,Xd));w=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(w)),w);u=np.array([-1,-.5,0,.5,1]);
    for sg in (1,-1):
        P=np.zeros((n,5,3))
        for i in range(n):P[i]=C[i]+np.outer(u*w[i],Xd[i])+np.outer(sg*th*(1-u**4),Nn[i])
        M.add(P,[[W(i/(n-1))]*5 for i in range(n)],paint if sg==1 else paint,np.repeat(sg*Nn[:,None],5,1),False,dens,tag)
def loop(p,d,L,Hh,w,bones,nm,up=Y,side=None,seed=0,g=1.12):
    """버클에서 나가 둥글게 돌아오는 고리. d 나가는 방향, L 길이, Hh 고리 높이"""
    s=nz(np.cross(d,up)) if side is None else side;q=lambda a,b:p+d*(L*a)+up*(Hh*b)
    c=[q(0,.02),q(.18,.0),q(.40,.34),q(.68,.56),q(.93,.36),q(1.,.0),q(.90,-.36),q(.66,-.46),q(.42,-.24),q(.20,-.03),q(.02,-.03)];tw=[s]*len(c)
    ribbon(c,tw,[w*.72,w*.8,w,w,w,w,w,w,w*.95,w*.8,w*.7],lambda t:(lambda r:ramp(r,[(.06,bones[0]),(.42,bones[0]),(.72,bones[1])]))(1-abs(2*t-1)),along('tie',3.,g),25,nm,th=.022)
for i,((p,b),d) in enumerate(zip(BK,BD)):
    L,Hh=((.40,.25),(.46,.25),(.40,.24))[i];u0=nz(V(0,1,0)-d*d[1]);u2=nz(u0*.80-nz(np.cross(d,u0))*.60);loop(p+d*.02,d,L,Hh,.066,(f'lp{i}',f'lq{i}'),'loop',up=u2)
    # 놋쇠 버클: 네모 고리와 가운데 쇠
    u=nz(V(0,1,0)-d*d[1]+d*.25);s=nz(np.cross(d,u));o=p+d*.028;W0={f'lp{i}':.35,b:.65};br=Paint('leg1',fn=lambda o_,H,W,hm,wm,r:np.tile((np.array([150,112,58],np.float32)*f1((np.arange(W)+.5)/W,1.35,.75,.50,.75,1.35)[:,None])[None],(H,1,1)),grain=.08,ao=.5,top=.7)
    a=np.linspace(0,2*np.pi,13);sq=lambda x:np.sign(x)*np.abs(x)**.45;ring_=[o+u*(.050*sq(math.sin(k)))+s*(.040*sq(math.cos(k))) for k in a];tube(M,ring_,[.0125]*3,W0,None if False else br,nu=5,nv=17,up=d,tag='buckle') if False else None
    PP=np.zeros((17,6,3));OO=np.zeros_like(PP)
    for ii,k in enumerate(np.linspace(0,2*np.pi,17)):
        c=o+u*(.052*sq(math.sin(k)))+s*(.042*sq(math.cos(k)));r=nz(c-o)
        for jj,m in enumerate(np.linspace(0,2*np.pi,6)):v=r*math.cos(m)*.013+d*math.sin(m)*.013;PP[ii,jj]=c+v;OO[ii,jj]=v
    PP[:,-1]=PP[:,0];PP[-1]=PP[0];M.add(PP,W0,br,OO,True,1.6,'buckle');tube(M,[o-u*.05,o+d*.012,o+u*.05],[.010]*3,lambda t,W0=W0:W0,br,nu=5,nv=4,up=s,tag='buckle')
# 앞 붕대: 오른쪽 옆구리에서 가슴을 가로질러 앞으로 뻗었다 돌아온다
def srf(a,y,k):z,A,B=ring(y);return V(math.sin(a)*(A+k),y,z+math.cos(a)*(B+k))
c=[srf(-2.15,.90,.03),srf(-1.6,.86,.065),srf(-1.05,.865,.08),srf(-.5,.915,.085),V(-.01,.985,.405),V(.045,1.055,.545),V(.075,1.110,.690),V(.095,1.085,.800),V(.095,1.000,.810),V(.075,.950,.700),V(.045,.955,.560),V(.03,.965,.420),V(.10,.93,.36)]
up_=nz(V(.10,1,.05));sd=nz(V(.93,.30,-.12));tw=[up_,up_,up_,nz(V(.1,1,.0)),nz(V(.55,.8,-.05)),sd,sd,sd,sd,sd,sd,nz(V(.8,.5,-.1)),nz(V(.6,.7,-.2))]
ribbon(c,tw,[.058,.072,.078,.078,.074,.072,.072,.070,.068,.064,.058,.050,.032],lambda t:ramp(t,[(.02,'body'),(.18,'body'),(.32,'chest'),(.40,'rb0'),(.52,'rb1'),(.74,'rb1'),(.86,'rb0'),(.98,'chest')]),along('wA',3.,1.22,edge=.24),44,'ribbon',1.5,.014)
# 뒤통수 꿰맨 줄
for k in range(6):
    al=math.radians(100+13*k);d=-fa*0+(-Z*math.sin(al)*1.+Y*-math.cos(al));d=nz(V(0,math.cos(math.radians(18+20*k)),-math.sin(math.radians(18+20*k))));c0=HC+d*HR*1.012;tn=nz(np.cross(d,X))
    for sg in (1,-1):tube(M,[c0+X*.020*sg+tn*.012,c0+d*.004,c0-X*.020*sg-tn*.012],[.0045]*3,{'head':1.} if False else (lambda t:{'head':1.}),Paint('leg1',fn=lambda o,H,W,hm,wm,r:np.full((H,W,3),52,np.float32),grain=.1,ao=.2),nu=4,nv=3,up=d,tag='stitch')
if __name__=='__main__':print(M.tris(),len(M.parts))
