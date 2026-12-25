"""R1798 갈망의 약병핵 — 2D 원화(r1395/055) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소.
허리를 깊이 숙인 두건 쓴 짐꾼이 가죽 틀에 묶은 큰 약병 셋을 세모꼴로 졌다. 천·가죽·유리는 원화에서 뜬 결이고 투명 판은 쓰지 않는다."""
from lib import *
from swt import SW,WID
rs=np.random.RandomState(1798);R=Rig();M=Model();A_=R.add;SX={'R':-1,'L':1};MR=lambda p,s:np.asarray(p,float)*V(SX[s],1,1)
f1=lambda t,*k:np.interp(t,np.linspace(0,1,len(k)),k)
# ================= 뼈대 =================
A_('root',V(0,0,0),V(0,.1,0));A_('hips',V(0,.62,-.05),V(0,.70,.02),'root');A_('spine',V(0,.72,.04),V(0,.82,.14),'hips');A_('chest',V(0,.83,.16),V(0,.90,.32),'spine');A_('head',V(0,.90,.36),V(0,.90,.60),'chest')
A_('pack',V(0,.93,.08),V(0,1.60,.30),'chest')
AR=(V(.235,.845,.215),V(.400,.655,.040),V(.390,.450,.165));LG=(V(.125,.60,-.04),V(.200,.385,.110),V(.205,.125,-.020),V(.225,.0,.185))
for s in 'RL':
    a,e,w=[MR(p,s) for p in AR];A_('arm'+s,a,e,'chest');A_('fore'+s,e,w,'arm'+s);A_('hand'+s,w,w+nz(w-e)*.12+V(0,0,.02),'fore'+s)
    h,k,c,t=[MR(p,s) for p in LG];A_('th'+s,h,k,'hips');A_('si'+s,k,c,'th'+s);A_('ft'+s,c,t,'si'+s)
A_('skF',V(0,.64,.12),V(0,.34,.17),'hips');A_('skR',V(-.17,.64,-.04),V(-.24,.34,-.05),'hips');A_('skL',V(.17,.64,-.04),V(.24,.34,-.05),'hips')
A_('cp0',V(0,.76,-.12),V(0,.56,-.28),'hips');A_('cp1',V(0,.56,-.28),V(0,.32,-.42),'cp0')
# ================= 물감 =================
def along(name,rep=1.,gain=1.,ao=.45,top=.45,edge=0.,vd=None,mirror=False,sat=1.,con=0.,fl=0.,base=(147,136,119)):
    c0=SW[name].astype(np.float32)
    def f(o,H,W,hm,wm,r):
        v=(np.arange(H)+.5)/H*rep;v=1-np.abs((v%2)-1);v=v if rep!=1 else (np.arange(H)+.5)/H;u=(np.arange(W)+.5)/W;u=1-np.abs(((u*mirror)%2)-1) if mirror else u;im=c0 if c0.shape[0]<=H*1.3 else cv2.GaussianBlur(c0,(0,0),c0.shape[0]/H*.35)
        q=cv2.remap(im,np.tile((u*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((v*(c0.shape[0]-1))[:,None],(1,W)).astype(np.float32),cv2.INTER_LINEAR)
        if con:l=q@np.array([.3,.59,.11],np.float32);b=cv2.GaussianBlur(l,(0,0),max(4,H/8));q=q*(1+con*np.clip((l-b)/40,-1,1))[...,None]
        if fl:q=q*(1-fl)+np.array(base,np.float32)*fl
        if edge:e=np.exp(-((np.minimum(np.arange(W)+.5,W-np.arange(W)-.5)/W)/.13)**2)[None,:,None]*edge;q=q+(np.array([196,176,150],np.float32)-q)*e
        return q*(1 if vd is None else f1((np.arange(H)+.5)/H,*vd)[:,None,None])
    return Paint('leg1',fn=f,grain=0,ao=ao,top=top,gain=gain,sat=sat)
LEATHER=lambda rep=3,g=1.25:along('strap',rep,g,ao=.40,top=.6,edge=.10)
def metal(o,H,W,hm,wm,r):return np.tile((np.array([150,136,108],np.float32)*f1((np.arange(W)+.5)/W,1.2,.6,.45,.7,1.2)[:,None])[None],(H,1,1))
def seg(name,ctrl,W,up,nv,nu,tag,rk=1.,flat=.95,dens=1.5,gain=1.,mir=False,vd=None):
    """원화의 좌우 윤곽을 그대로 폭으로 쓰는 관. up = 보이는 바깥쪽"""
    el,er,_=WID[name];el,er=(er,el) if mir else (el,er);t=np.linspace(0,1,nv);path=cat(np.asarray(ctrl,float),t*(len(ctrl)-1));l=np.interp(t,np.linspace(0,1,len(el)),el)*rk;r=np.interp(t,np.linspace(0,1,len(er)),er)*rk
    Tn=nz(np.gradient(path,axis=0));th=np.linspace(0,2*np.pi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i in range(nv):
        a=nz(np.cross(Tn[i],up));b=np.cross(a,Tn[i]);c,s_=np.cos(th),np.sin(th);w=np.where(c>0,r[i],l[i]);h=(l[i]+r[i])/2*flat;o=np.outer(c*w,a)+np.outer(s_*h,b);P[i]=path[i]+o;O[i]=o+1e-6*b
    P[:,-1]=P[:,0];Wl=[[W(x)]*(nu+1) for x in t];c0=SW[name].astype(np.float32);c0=c0[:,::-1] if mir else c0
    def f(o,H,W_,hm,wm,rr):
        u=(np.arange(W_)+.5)/W_;u=np.where(u<.5,1-2*u,2*u-1);v=(np.arange(H)+.5)/H;im=c0 if c0.shape[0]<=H*1.3 else cv2.GaussianBlur(c0,(0,0),c0.shape[0]/H*.4);q=cv2.remap(im,np.tile((u*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((v*(c0.shape[0]-1))[:,None],(1,W_)).astype(np.float32),cv2.INTER_LINEAR)
        k=np.where((np.arange(W_)+.5)/W_>.5,.72,1.)[None,:,None];return q*k*(1 if vd is None else f1(v,*vd)[:,None,None])
    if tag=='arm':
        g0=f
        def f(o,H,W_,hm,wm,rr):
            q=g0(o,H,W_,hm,wm,rr);q=q*.62+np.array([147,136,119],np.float32)*.38;v=(np.arange(H)+.5)/H;u=(np.arange(W_)+.5)/W_;x=v[:,None]*9.5+.38*np.sin(u*2*np.pi+.8)[None]+.12*np.sin(u*6*np.pi)[None];k=np.abs((x%1)*2-1);return q*(1.06-.50*np.clip((k-.62)/.38,0,1)**1.4+.10*np.exp(-((k-.40)/.15)**2))[...,None]
    M.add(P,Wl,Paint('leg1',fn=f,grain=0,ao=.45,top=.55,gain=gain),O,True,dens,tag)
TW=lambda y:ramp(y,[(.62,'hips'),(.74,'spine'),(.86,'chest')])
# ================= 몸통: 엉덩이에서 어깨까지 앞으로 숙임 =================
nT=nz(V(0,.72,.70));bk=nz(np.cross(X,nT))
TR=[(V(0,.485,-.06),.150,.120,X,Z),(V(0,.56,-.055),.185,.150,X,Z),(V(0,.65,-.03),.195,.165,X,nz(V(0,-.3,1))),(V(0,.735,.05),.210,.175,X,nz(V(0,-.6,1))),(V(0,.815,.14),.245,.180,X,nz(V(0,-.9,1))),(V(0,.865,.235),.245,.165,X,nz(V(0,-1.1,1))),(V(0,.885,.325),.170,.140,X,nz(V(0,-1.3,.9))),(V(0,.89,.385),.095,.09,X,nz(V(0,-1.4,.8)))]
loft(M,TR,lambda t:TW(np.interp(t,np.linspace(0,1,len(TR)),[.55,.6,.65,.735,.815,.865,.885,.89])),along('chestF',1.,1.05,mirror=4,fl=.35),nu=22,nv=19,disp=lambda t,v:1+.03*np.sin(t*5+v*9),tag='torso',dens=1.1)
# ================= 머리: 두건과 매끈한 빈 얼굴 =================
HS=.86;HC=V(0,.915,.470);fa=nz(V(0,-.22,1.));fu=nz(V(0,1,.22));th=np.linspace(-np.pi,np.pi,29)
sv=np.array([0,.07,.18,.34,.52,.70,.86,.985]);P=np.zeros((len(sv),29,3));O=np.zeros_like(P);A0=math.radians(64)
for i,s in enumerate(sv):
    al=A0+(math.pi-A0)*s
    for j,a in enumerate(th):
        d=fa*math.cos(al)+(X*math.sin(a)+fu*math.cos(a))*math.sin(al);k=1+.06*math.exp(-(s/.08)**2)-.035*abs(math.sin(3.5*a+.6))*math.sin(math.pi*s);P[i,j]=HC+d*V(.172,.185,.200)*k*HS+fa*(.052*max(0,math.cos(a))**2*math.exp(-(s/.15)**2))-fu*.03*s*max(0,-math.cos(a));O[i,j]=d
P[:,-1]=P[:,0];M.add(P,{'head':1.},along('hood',.8,1.16,ao=.5,top=.6,mirror=4,vd=(1.28,1.04,1.02,.92),fl=.62),O,True,1.6,'hood')
q=P[0];M.add(np.stack([q,HC+(q-HC)*.92+fa*.004,HC+(q-HC)*.74-fa*.055]),{'head':1.},along('hood',1.,.22,ao=.2,mirror=4,fl=.6),np.tile(fa,(3,29,1)),True,1.2,'hood')
# 얼굴: 테 안쪽 매끈한 달걀
def face(o,H,W,hm,wm,r):
    v=(np.arange(H)+.5)/H;u=((np.arange(W)+.5)/W*2-1)*np.pi;c0=SW['face'].astype(np.float32);x=45+np.outer(v*38,np.sin(u));y=66-np.outer(v*44,np.cos(u));q=cv2.remap(cv2.GaussianBlur(c0,(0,0),2.2),x.astype(np.float32),y.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);l=np.outer(v,np.cos(u));q=q*.40+np.array([122,121,108],np.float32)*.60;return q*np.clip(.92-.42*l-1.05*np.clip(v-.40,0,1)[:,None]**1.1,.10,1)[...,None]
rr=np.linspace(.001,1,9);P=np.zeros((9,29,3));
for i,k in enumerate(rr):
    al=k*math.pi*.5;P[i]=HC+fa*(-.030+.190*math.cos(al))*HS-fu*.016+(np.outer(np.sin(th),X)*(.104-.030*np.clip(-np.cos(th),0,1)**1.4)[:,None]*HS+np.outer(np.cos(th),fu)*.150*HS)*math.sin(al)
P[:,-1]=P[:,0];M.add(P,{'head':1.},Paint('leg1',fn=face,grain=0,ao=.35,top=.35),P-HC,True,1.8,'face')
# 두건 아래 목도리 자락
for s in (-1,1):
    C=cat([V(s*.150,.960,.470),V(s*.185,.880,.440),V(s*.180,.790,.400)],np.linspace(0,2,6));N=np.tile(nz(V(s*.9,0,.45)),(6,1));sheet(M,C,np.tile(nz(np.cross(N[0],Y)),(6,1)),N,[.055,.062,.058,.045,.025,.004],[.055,.062,.058,.045,.025,.004],lambda t:ramp(t,[(.4,'head'),(1.,'chest')]),along('ragA',1.,1.05,edge=.12,fl=.45),nc=4,bulge=.2,tag='flap')
# 목을 두른 넓은 가죽 띠 둘
def band(c,rx,ry,ax,ay,w,n,W,bul=.010,g=1.30,rep=5,nv=4,tag='belt',dens=1.3,wave=0.):
    """납작한 띠 고리: 중심 c, 두 축, 폭 방향 n"""
    a=np.linspace(0,2*np.pi,25);P=np.zeros((nv,25,3));O=np.zeros_like(P);n=nz(n)
    for i in range(nv):
        e=i/(nv-1)*2-1
        for j,t in enumerate(a):o=ax*math.cos(t)*rx+ay*math.sin(t)*ry;P[i,j]=c+o+nz(o)*(bul*(1-e**4)+.012)+n*(w*e+wave*math.sin(2*t));O[i,j]=o
    P[:,-1]=P[:,0];c0=SW['strap'].astype(np.float32).transpose(1,0,2)
    def f(o,H,W_,hm,wm,r):
        u=(np.arange(W_)+.5)/W_*rep*2;u=1-np.abs((u%2)-1);return cv2.remap(c0,np.tile((u*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile(((np.arange(H)+.5)/H*(c0.shape[0]-1))[:,None],(1,W_)).astype(np.float32),cv2.INTER_LINEAR)
    M.add(P,W,Paint('leg1',fn=f,grain=0,ao=.4,top=.6,gain=g),O,True,dens,tag)
ay=nz(V(0,1.,-.35))
band(V(0,.885,.335),.200,.175,X,ay,.036,nz(V(0,.35,1)),{'chest':1.},g=1.5);band(V(0,.868,.262),.250,.200,X,ay,.040,nz(V(0,.35,1)),{'chest':1.},g=1.5)
# 가슴에서 허리로 내려오는 멜빵
for s in (-1,1):
    c=[V(s*.215,.99,.225),V(s*.235,.90,.315),V(s*.190,.775,.315),V(s*.165,.685,.225),V(s*.200,.64,.10)];k=9;C=cat(c,np.linspace(0,4,k));N=nz(C-np.array([V(0,.80,.12)]*k));T=nz(np.gradient(C,axis=0));Xd=nz(np.cross(T,N));sheet(M,C+N*.012,Xd,N,[.026]*k,[.026]*k,lambda t:TW(.95-.33*t),LEATHER(2),nc=3,bulge=.15,tag='belt')
band(V(0,.655,-.02),.200,.175,X,nz(V(0,-.2,1)),.028,Y,{'hips':.7,'spine':.3})
# ================= 짐: 가죽 틀에 묶은 약병 셋 =================
PK={'pack':1.};pc=V(0,.985,.050);pu=nz(V(0,1,.24));pf=nz(np.cross(X,pu));pt=lambda x,h,z:pc+X*x+pu*h+pf*z      # 짐의 자리: 옆, 위, 앞
def lay(h):return f1(np.clip(h/.60,0,1),.345,.330,.290,.205,.125,.076),f1(np.clip(h/.60,0,1),.262,.238,.205,.160,.105,.070)
# 속: 어두운 등판
loft(M,[(pt(0,h,0),lay(h)[0]*.50,lay(h)[1]*.52,X,pf) for h in (-.04,.08,.20,.32,.44)],PK,along('strap',2.,.34,ao=.3,mirror=4),nu=10,nv=7,tag='pack',dens=.5)
def bottle(c,r,hb,ax,name,seed):
    """배가 부른 유리병: 어깨, 목, 천으로 묶은 코르크"""
    ax=nz(ax);u=nz(np.cross(ax,pf));w=np.cross(u,ax);pr=[(-.50,.30),(-.47,.62),(-.40,.86),(-.22,.985),(.0,1.),(.18,.93),(.32,.74),(.42,.50),(.47,.36)];a=np.linspace(0,2*np.pi,21);P=np.array([[c+ax*(h*hb)+(u*math.cos(t)+w*math.sin(t))*r*k*(1+.018*(1 if j%2 else -1)*(k>.8)) for j,t in enumerate(a)] for h,k in pr]);O=P-c;P[:,-1]=P[:,0]
    c0=SW['glB'].astype(np.float32)[14:92,36:126]
    def f(o,H,W,hm,wm,rr):
        v=1-(np.arange(H)+.5)/H;uu=(np.arange(W)+.5)/W;x=1-np.abs(((uu*6+.3)%2)-1);y=1-np.abs(((v*1.6)%2)-1);q=cv2.remap(c0,np.tile((x*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((y*(c0.shape[0]-1))[:,None],(1,W)).astype(np.float32),cv2.INTER_LINEAR);l=q@np.array([.3,.59,.11],np.float32);l=np.clip((l-l.mean())/(l.std()+1e-6),-1.6,2.)
        g=f1(v,.62,1.32,1.10,.80,.56,.38)[:,None]+.17*l*.9+.10*np.cos((uu*4)*2*np.pi)[None]*np.exp(-((v-.28)/.18)**2)[:,None];hi=np.exp(-((v-.25)/.10)**2)[:,None]*np.clip(np.cos((uu*4)*2*np.pi),0,1)[None]**3
        b=np.array([104,146,118],np.float32)*np.clip(g,.25,1.7)[...,None];return b+(np.array([216,236,226],np.float32)-b)*np.clip(hi*.75+.22*np.clip(l-1.,0,1),0,.9)[...,None]
    M.add(P,PK,Paint('leg1',fn=f,grain=0,ao=.40,top=.35),O,True,1.5,'glass')
    b=c+ax*hb*.44;loft(M,[(b,.44*r,.44*r,u,w),(b+ax*.018,.52*r,.52*r,u,w),(b+ax*.030,.40*r,.40*r,u,w),(b+ax*.050,.42*r,.42*r,u,w),(b+ax*.060,.50*r,.50*r,u,w),(b+ax*.088,.52*r,.52*r,u,w),(b+ax*.096,.46*r,.46*r,u,w),(b+ax*.097,.02*r,.02*r,u,w)],PK,Paint('leg1',fn=lambda o,H,W,hm,wm,rr:np.repeat(np.stack([np.interp((np.arange(H)+.5)/H,[0,.25,.40,.55,.62,.9,1],c_) for c_ in ([92,112,60,122,132,150,140],[76,92,50,102,112,128,120],[60,74,40,84,94,108,102])],-1)[:,None],W,1).astype(np.float32)*(1+.10*np.sin(np.arange(W)/W*31))[None,:,None],grain=.10,ao=.35,top=.5),nu=12,nv=11,tag='cork',dens=1.2)
    return b
bottle(pt(0,.400,.0),.118,.265,pu,'glT',1)
for s in (-1,1):bottle(pt(s*.150,.155,.02),.112,.225,nz(pu+X*s*.06),'glA',2+s)
# 틀: 모서리 띠, 밑판 띠, 가운데 띠, 엇갈린 끈
def strip(c,w,n=9,rep=2,o=V(0,0,0),g=1.30,th=.012,tag='frame',W=PK,ctr=None):
    """바깥에서 보이는 두께 있는 가죽 끈"""
    C=cat(np.asarray(c,float),np.linspace(0,len(c)-1,n));q=pt(0,0,0) if ctr is None else ctr;N=C-q;N=N-pu*(N@pu)[:,None];N=nz(N);T=nz(np.gradient(C,axis=0));N=nz(N-T*(N*T).sum(1)[:,None]);Xd=nz(np.cross(T,N));u=np.array([-1,-1,-.6,.6,1,1]);d=np.array([-1.,.2,1,1,.2,-1.]);P=np.zeros((n,6,3))
    for i in range(n):P[i]=C[i]+np.outer(u*w,Xd[i])+np.outer(d*th,N[i])
    M.add(P,W,LEATHER(rep,g),np.repeat(N[:,None],6,1),False,1.2,tag)
cor=lambda sx,sz,h,k=1.:pt(sx*lay(h)[0]*.80*k,h,sz*lay(h)[1]*.86*k)
for sx in (-1,1):
    for sz in (-1,1):strip([cor(sx,sz,h) for h in (-.06,.08,.22,.36,.50,.575)],.021,11,3,g=1.45)
def loopb(h,w,k=1.,g=1.3,tilt=0.):
    a,b=lay(h);n=33;t=np.linspace(0,2*np.pi,n);sq=lambda x:np.sign(x)*abs(x)**.62;C=[pt(sq(math.sin(q))*a*.86*k,h+tilt*math.cos(q),sq(math.cos(q))*b*.92*k) for q in t];strip(C,w,n,8,g=g)
loopb(-.045,.034,1.03,1.35,.02);loopb(.045,.017,1.02,1.2);loopb(.300,.014,1.00)
for sz in (-1,1):       # 앞뒤 엇갈린 끈과 가운데 네모 쇠
    d=lambda x,h:pt(x,h,sz*(lay(h)[1]*.93+.006));strip([d(-.215,.285),d(-.02,.165),d(.20,.035)],.015,7);strip([d(.215,.285),d(.02,.165),d(-.20,.035)],.015,7);strip([d(0,.53),d(0,.41),d(0,.29)],.013,6)
for sx in (-1,1):       # 옆 엇갈린 끈
    d=lambda z,h:pt(sx*(lay(h)[0]*.90+.006),h,z);strip([d(-.15,.285),d(0,.165),d(.17,.035)],.013,7);strip([d(.15,.285),d(0,.165),d(-.17,.035)],.013,7)
def buckle(c,n,r=.030,W=PK):
    n=nz(n);u=nz(np.cross(pu,n));w=np.cross(n,u);t=np.linspace(0,2*np.pi,9);P=np.zeros((9,6,3));O=np.zeros_like(P)
    for i,a in enumerate(t):
        k=1/max(abs(math.cos(a)),abs(math.sin(a)));o=(u*math.cos(a)+w*math.sin(a))*r*k
        for j,m in enumerate(np.linspace(0,2*np.pi,6)):v=nz(o)*math.cos(m)*.009+n*math.sin(m)*.009;P[i,j]=c+n*.012+o+v;O[i,j]=v
    P[:,-1]=P[:,0];P[-1]=P[0];M.add(P,W,Paint('leg1',fn=metal,grain=.08,ao=.35,top=.7,gain=1.2),O,True,1.4,'buckle')
for sz in (-1,1):buckle(pt(0,.165,sz*(lay(.165)[1]*.93+.012)),pf*sz);buckle(pt(-.19*sz,-.045,sz*(lay(0)[1]*.95+.012)),pf*sz,.034)
for sx in (-1,1):buckle(pt(sx*(lay(.165)[0]*.90+.012),.165,0),X*sx);buckle(pt(sx*(lay(0)[0]*.88+.022),-.045,-.12),X*sx,.036)
# 묶은 코르크에서 튀어나온 작은 철사 고리
def wire(c,u,w,r=.030):
    t=np.linspace(-.6,math.pi+.9,9);tube(M,[c+u*math.cos(a)*r*.0+u*(math.sin(a)*r+.01)+w*math.cos(a)*r for a in t],[.0055]*3,lambda t:PK,Paint('leg1',fn=metal,grain=.05,ao=.3),nu=4,nv=9,up=np.cross(u,w),tag='wire')
wire(pt(.055,.545,0),X,pu);wire(pt(-.055,.545,0),-X,pu);wire(pt(.225,.290,.03),X,pu,.028);wire(pt(-.225,.290,.03),-X,pu,.028)
# 병에서 어깨로 이어지는 관: 흰빛 도는 S 자, 좌우 하나씩
for s in (-1,1):
    c=[pt(s*.205,.045,.05),pt(s*.285,.020,.0),V(s*.315,.955,.020),V(s*.300,.900,.075),V(s*.290,.905,.165),V(s*.270,.955,.245),V(s*.205,.965,.285)]
    tube(M,c,[.021,.022,.023,.023,.022,.021,.019],lambda t:ramp(t,[(.45,'pack'),(.85,'chest')]),along('hose',1.,1.30,ao=.35,top=.6,mirror=2),nu=7,nv=24,up=Z,tag='hose',dens=1.4,bump=lambda b,v:1+.05*np.sin(v*95))
# ================= 팔: 천으로 감은 굵은 팔과 주먹 =================
for s in 'RL':
    a,e,w=[MR(p,s) for p in AR];sd=V(SX[s],0,0);d=nz(w-e)
    seg('arm',[a+V(-SX[s]*.075,.020,.015),a+sd*.010+V(0,.012,0),a*.45+e*.55+sd*.018,e+V(0,0,-.006),e*.5+w*.5+sd*.010,w,w+d*.02],lambda v,s=s:ramp(v,[(.05,'chest'),(.20,'arm'+s),(.46,'arm'+s),(.62,'fore'+s),(.92,'fore'+s),(1.,'hand'+s)]),nz(V(SX[s],.35,.25)),24,12,'arm',f1(np.linspace(0,1,24),1.05,1.12,1.08,1.02,1.02,1.0,.92),.98,1.5,1.12,s=='L')
    H={'hand'+s:1.};f=nz(V(-SX[s]*.10,.15,1)-d*(V(-SX[s]*.10,.15,1)@d));l=np.cross(d,f)
    loft(M,[(w-d*.012,.046,.046,l,f),(w+d*.022,.060,.056,l,f+0*d),(w+d*.062+f*.008,.070,.064,l,f),(w+d*.100+f*.012,.064,.058,l,f),(w+d*.122+f*.012,.040,.036,l,f),(w+d*.127+f*.012,.003,.003,l,f)],H,along('fist',1.,1.10,ao=.4,mirror=4),nu=12,nv=11,tag='fist',dens=1.5)
    for q in range(4):  # 주먹 쥔 손가락 마디
        o=l*((q-1.5)*.031);b=w+d*.052+f*.060+o;tube(M,[b,b+d*.040+f*.012,b+d*.074-f*.012,b+d*.078-f*.048],[.0165,.0185,.0175,.010],lambda t,H=H:H,along('fist',1.,1.22,ao=.45,mirror=2,vd=(.75,1.1,1.1,.7)),nu=6,nv=7,up=l,tag='fist',dens=1.3)
    b=w+d*.040+f*.050-l*SX[s]*.050;tube(M,[b,b+f*.030+d*.025+l*SX[s]*.02,b+f*.036+d*.045+l*SX[s]*.055],[.017,.018,.012],lambda t,H=H:H,along('fist',1.,1.18,ao=.45,mirror=2),nu=6,nv=6,up=d,tag='fist',tip=1.)
    # 어깨를 덮는 천 자락
    band(a*.80+e*.20+sd*.002,.108,.108,nz(np.cross(nz(e-a),Z)),nz(np.cross(np.cross(nz(e-a),Z),nz(e-a))),.028,nz(e-a),{'arm'+s:1.},.012,1.0,3,4,'cuff')
    c_=M.parts[-1];c_['paint']=along('arm',.6,1.18,ao=.4,mirror=5)
# ================= 다리와 큰 장화 =================
for s in 'RL':
    h,k,c,t=[MR(p,s) for p in LG];sd=V(SX[s],0,0)
    seg('legf',[h+V(0,.05,0),h*.6+k*.4+V(0,0,.028),k+V(0,.010,.020),k*.5+c*.5+V(0,0,.010),c+V(0,.030,0)],lambda v,s=s:ramp(v,[(.04,'hips'),(.18,'th'+s),(.40,'th'+s),(.58,'si'+s),(.92,'si'+s),(1.,'ft'+s)]),nz(V(SX[s]*.45,.1,1)),20,12,'leg',f1(np.linspace(0,1,20),.95,1.0,.96,.92,.90),1.02,1.3,1.22,s=='R')
    f=nz((t-c)*V(1,0,1));l=np.cross(Y,f);g=V(c[0],0,c[2]);F={'ft'+s:1.}
    # 목이 긴 장화: 정강이를 감싸는 통, 접힌 윗단, 발등, 두꺼운 밑창
    loft(M,[(c*.45+k*.55,.084,.084,l,f),(c*.62+k*.38,.088,.090,l,f),(c+V(0,.055,0),.076,.082,l,f),(c+V(0,-.005,0)+f*.004,.074,.088,l,f),(g+Y*.070+f*.012,.074,.098,l,f),(g+Y*.022+f*.018,.076,.106,l,f)],lambda v,s=s:ramp(v,[(.45,'si'+s),(.66,'ft'+s)]),along('shaft',2.,1.25,ao=.42,mirror=3,con=.15),nu=14,nv=13,tag='boot',dens=1.25)
    band(c*.47+k*.53,.082,.082,l,f,.020,nz(k-c),{'si'+s:1.},.010,1.15,3,3,'boot')
    toe=[(-.02,.060,.074,.076),(.05,.062,.072,.072),(.11,.052,.074,.060),(.165,.042,.074,.048),(.205,.034,.060,.036),(.228,.028,.034,.022),(.234,.026,.004,.004)]
    loft(M,[(g+f*z+Y*(y+.014),w_,hh,l,Y) for z,y,w_,hh in toe],F,along('boot',1.,1.45,ao=.40,mirror=4),nu=12,nv=14,tag='boot',dens=1.4)
    sole=np.linspace(0,2*np.pi,19);P=np.zeros((5,19,3))
    for i,(y,k_) in enumerate(((.034,.94),(.034,1.),(.0,1.),(.0,.9),(.0,.02))):
        for j,q in enumerate(sole):x=math.sin(q);z=math.cos(q);P[i,j]=g+l*x*(.082-.010*(z<0))*k_*abs(x)**-.25*1. if False else g+l*(np.sign(x)*abs(x)**.75*(.084 if z>0 else .078)*k_)+f*((.072)+np.sign(z)*abs(z)**.8*(.172 if z>0 else .165)*k_)+Y*y
    P[:,-1]=P[:,0];M.add(P,F,along('strap',4.,.80,ao=.3),P-(g+f*.07+Y*.017),True,1.,'sole')
# ================= 해진 겉옷 =================
def rag(C,N,w,W,name,g=1.,k=11,tag='rag',torn=.0,seed=0):
    """두께가 보이는 해진 자락: 끝이 갈라져 뾰족하다"""
    q=np.random.RandomState(seed);t=np.linspace(0,1,k);C=cat(np.asarray(C,float),t*(len(C)-1));T=nz(np.gradient(C,axis=0));N=nz(cat(np.asarray(N,float),t*(len(N)-1)));N=nz(N-T*(N*T).sum(1)[:,None]);Xd=nz(np.cross(T,N));u=np.array([-1,-.5,0,.5,1.]);env=w*np.interp(t,[0,.25,.7,1],[.72,1.,1.,.80]);L=np.linalg.norm(C[-1]-C[0]);P=np.zeros((k,5,3));tip=min(L,.30)*np.array([-.16*q.rand()-.02,.14*q.rand(),-.12-.10*q.rand(),.16*q.rand()+.02,-.18*q.rand()-.02])
    for i in range(k):
        for j in range(5):P[i,j]=C[i]+Xd[i]*u[j]*env[i]*(1+(.10*q.rand()-.05)*(abs(u[j])==1))-N[i]*.18*w*u[j]**2+T[i]*tip[j]*max(0,(t[i]-.72)/.28)**1.3+N[i]*.012*math.sin(6*u[j]+seed)
    WW=[[W(x)]*5 for x in t]
    M.add(P,WW,along(name,1.,g,ao=.5,edge=.08,vd=(.66,.94,1.04,1.02),fl=.40),np.repeat(N[:,None],5,1),False,1.15,tag);P2=P-N[:,None]*.006;M.add(P2,WW,along(name,1.,g*.5,ao=.4),-np.repeat(N[:,None],5,1),False,.5,tag)
def swing(a,sc):
    d={n:max(0,math.cos(a-c))**1.5 for n,c in (('skF',0),('skL',np.pi/2),('cp0',np.pi),('skR',-np.pi/2))};S=sum(d.values());return lambda v:mix((1-sc*float(smooth(min(1,v*1.3))),{'hips':1.}),(sc*float(smooth(min(1,v*1.3))),{n:x/S for n,x in d.items() if x>0}))
nm=['ragD','ragA','ragB','ragC','ragE']
for row,(n,y0,L0,o0) in enumerate(((9,.665,.405,.016),(7,.690,.300,.046))):
    for j in range(n):
        a=(j+.5*row+.25)/n*2*np.pi;u=V(math.sin(a),0,math.cos(a));L=L0*(1+.18*max(0,-math.cos(a))+.05*rs.rand());r=lambda k:V(u[0]*(.192+k),0,u[2]*(.160+k));b=V(0,y0,-.03)
        rag([b+r(o0),b+r(o0+.040)-Y*L*.35,b+r(o0+.075)-Y*L*.70,b+r(o0+.105)-Y*L],[nz(u+Y*.4),nz(u+Y*.2),u,u],.098 if row==0 else .118,swing(a,.88),nm[(j*3+row)%5],1.06+.08*row,9,'skirt',seed=100+row*30+j)
# 짐 밑에서 뒤로 흘러내리는 긴 자락
CP=lambda x:(lambda v:ramp(v,[(.05,'spine'),(.30,'cp0'),(.62,'cp1')]))
for row,(xs,dy) in enumerate((((-.19,-.065,.065,.19),0.),((-.13,0,.13),.035))):
    for j,x in enumerate(xs):
        e=abs(x)/.19;rag([V(x*.9,.875+dy*.6,-.02),V(x*1.05,.775+dy,-.170),V(x*1.15,.595+dy,-.300-.02*(1-e)),V(x*1.25,.360+.05*e+dy*1.4,-.420+.04*e)],[nz(V(x,1,-.6)),nz(V(x,.6,-1)),nz(V(x,.4,-1)),nz(V(x,.35,-1))],  .100-.004*row,CP(x),['ragA','ragB','ragE','ragC','ragB','ragA','ragE'][j+row*4],1.08+.08*row,12,'cape',seed=200+row*10+j)
UP=.075;g_=lambda y:y+UP*np.clip((y-.13)/.42,0,1)
for p in M.parts:
    if p['tag'] in ('leg','boot','sole'):p['P'][...,1]=g_(p['P'][...,1])
    else:p['P'][...,1]+=UP
for n in R.J:
    lo=n[:2] in ('si','ft','th')
    for D in (R.J,R.T):D[n]=D[n].copy();D[n][1]=g_(D[n][1]) if lo else D[n][1]+(0 if n=='root' else UP)
if __name__=='__main__':print(M.tris(),len(M.parts))
