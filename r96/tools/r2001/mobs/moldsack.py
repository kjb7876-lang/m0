"""R2002 곰팡이와 오물 봉투(ep1b02): 노끈으로 목을 묶은 곰팡이 자루. 벌어진 자락 끝 윗입술에 주황 눈 하나. 공격은 몸을 던지며 자루 입을 활짝 벌린다."""
from hull import *;import moves
D='r1395/062-ep1b02-mold-waste-sack/';G=dict(ppm=200,cx=256,gy=475,sharp=.9)
AS=Art(D+'walk_side6.webp',0,az=65,**G);AF=Art(D+'walk_down4.webp',0,az=0,**G);AB=Art(D+'walk_up4.webp',0,az=180,**G)
M=Model();R=Rig();C0=V(0,.66,-.06);z=lambda x,y,xx=0.:AS.side(x,y,xx)
R.add('root',V(0,0,0),V(0,.1,0));R.add('body',C0,C0+Y*.1,'root');R.add('neck',z(245,262),z(240,220),'body');R.add('knot',z(240,218),z(228,180),'neck')
R.add('lip',V(0,.86,.10),z(364,292),'body');R.add('jaw',V(0,.40,-.12),z(275,405),'body');R.add('sL',V(.24,.56,.02),V(.24,.5,.4),'body');R.add('sR',V(-.24,.56,.02),V(-.24,.5,.4),'body');R.add('mem',z(300,350),z(330,350),'body');R.scaled=('body',)
T=Tatters(R,C0-Y*.05,(.40,.52,.46),{'tB':(0,.1,-1),'tBD':(0,-.65,-.75),'tD':(0,-1,-.1),'tL':(1,-.05,-.2),'tLD':(.75,-.7,0),'tLB':(.7,-.3,-.7)},r0=.80,r1=1.45,front=(.12,.36))
nu=44
th=np.linspace(-np.pi,np.pi,nu+1);X1=V(1,1,1)
kz=lambda x,y,w=0.:z(x,y,-w)*V(-1,1,1)
KEY={0:[z(252,178),z(250,206),z(257,232),z(284,264),z(320,279),z(366,293)],45:[kz(247,176,.085),kz(246,206,.055),kz(253,234,.06),kz(272,276,.17),kz(302,302,.25),kz(338,318,.15)],
     90:[kz(232,176,.115),kz(238,208,.075),kz(240,238,.085),kz(240,290,.23),kz(260,336,.33),kz(302,352,.235)],135:[kz(217,180,.085),kz(229,210,.055),kz(229,240,.06),kz(213,312,.21),kz(216,372,.29),kz(274,392,.17)],180:[z(212,184),z(226,212),z(225,241),z(199,312),z(196,386),z(267,414)]}
BP=fan(KEY,nu,42);RIM=BP[-1]
def base(p):
    x,y,zz=p;nk=float(smooth((y-1.0)/.22));f=float(smooth((zz+.02)/.42));u=float(smooth((y-.55)/.45));sd=float(smooth((abs(x)-.08)/.2))*f*(1-u*.6);s_='sL' if x>0 else 'sR'
    b=mix((1-f,{'body':1.}),(f*u,{'lip':1.}),(f*(1-u),{'jaw':1.}));b=mix((1-sd*.6,b),(sd*.6,{s_:1.}));kn=float(smooth((y-1.22)/.1));return mix((1-nk,b),(nk*(1-kn),{'neck':1.}),(nk*kn,{'knot':1.}))
wt=lambda p,a=None,b=None:T.w(p,base(p)) if p[1]<1.0 else base(p)
LK=Look([(AS,'all','S',1.),(AF,'all','1',1.3),(AB,'all','1',1.5)],pw=6,light=.10)
M.grid(relief(BP,LK,.045,out=BP-V(0,.7,-.05)),wt,LK,out=BP-np.where(BP[...,1:2]>1.05,np.stack([0*BP[...,0],BP[...,1],0*BP[...,0]-.12],-1),V(0,.68,-.05)),wrap=True,tag='shell',base=BP,dens=1.1)
# 입 안막: 겹겹이 접힌 짙은 풀빛 막. 쉴 때는 앞으로 불룩하고, 벌리면 뒤로 깊이 꺼진다
PR=np.array([z(362,297),z(346,322),z(328,352),z(302,384),z(270,410)]);yy=np.linspace(PR[0,1],PR[-1,1],60);cl=np.stack([0*yy,yy,np.interp(-yy,-PR[:,1],PR[:,2])],1);tg=np.stack([0*RIM[:,0],RIM[:,1],np.interp(RIM[:,1],cl[::-1,1],cl[::-1,2])],1)
nm=11;ss=np.linspace(0,1,nm);IP=np.array([RIM*(1-s)+tg*s+Z*(.035*math.sin(math.pi*s))+(np.abs(np.sin(7*th))[:,None]*Z*.016*math.sin(math.pi*s)) for s in ss])
def mw(p,a,b):q=float(smooth(a/.55))*float(smooth((p[1]-.32)/.14));return mix((1-q,wt(p)),(q,{'mem':1.}))
def mfn(c,P,N):
    e=np.exp(-((P[...,0]/.055)**2+((P[...,1]-.80)/.20)**2))[...,None];return c*(1-.55*e)
ML=Look([(AS,'all','S',.8),(AF,'all','1',1.6)],pw=3,light=.05,fn=mfn);M.grid(IP,mw,ML,out=np.broadcast_to(Z,IP.shape),wrap=True,tag='mem')
# 눈: 윗입술 끝, 주황 눈동자가 게임 크기에서도 보이게 원화보다 조금 크게. 위아래 눈꺼풀은 자락과 같은 빛깔
EC=z(350,291)+V(0,.012,0)
def eye(c,P,N):
    r=np.hypot(N[...,0]*.86,N[...,1]*1.12);o=np.where((r<.80)[...,None],V(236,150,38),V(52,34,20));o=np.where((r<.58)[...,None],V(255,190,62),o);o=np.where((r<.27)[...,None],V(20,11,6),o);o=np.where((np.hypot(N[...,0]+.25,N[...,1]-.30)<.17)[...,None],V(255,246,220),o)
    lid=np.clip((N[...,1]-.50)/.06,0,1)[...,None];lo=np.clip((-N[...,1]-.62)/.06,0,1)[...,None];cl=np.stack([150+30*N[...,1],134+28*N[...,1],108+24*N[...,1]],-1);o=o*(1-lid)+cl*lid;o=o*(1-lo)+V(116,102,80)*lo;return np.where((N[...,2]<.12)[...,None],V(112,98,74),o).astype(np.float32)
EP,EO=ball(EC,(.070,.052,.048),20,13);M.grid(EP,{'lip':1.},Look([(AF,'all','1',1.)],fn=eye,light=0),out=EO,wrap=True,tag='eye',dens=2.2)
# 목을 조인 노끈 두 바퀴
for yy,dr,tl in((226,.108,.02),(238,.118,-.025)):
    c=z(239,yy);a_=np.linspace(0,TAU,13);rope(M,[c+V(dr*math.sin(t),tl*math.sin(t+1),dr*.98*math.cos(t)) for t in a_],.024,{'neck':1.},n=26,nu=6)
CF=[[(100,100),(420,100),(420,325),(100,325)]]
fringe(M,AF,wt,('shell','mem'),sweep=.05,ero=5,sink=.02,lift=.0,step=7,blur=4,cut=CF);fringe(M,AS,wt,('shell','mem'),mirror=True,sweep=.25,ero=10,sink=.045,lift=.004,step=7,blur=4,cut=[[(335,262),(400,262),(400,420),(290,420),(330,330)],[(228,214),(262,214),(262,250),(228,250)]]);fringe(M,AB,wt,('shell','mem'),sweep=.05,ero=5,sink=.02,lift=.0,step=7,blur=4,cut=CF)
fringe(M,AF,wt,('shell','mem'),sweep=.0,ero=2,sink=.02,step=6,blur=3,keep=[[(262,150),(345,150),(345,268),(285,268),(274,212),(262,196)]])
TONE=(1.12,1.12,84.,1.24)
def hot(c):return np.clip((c[...,0]-c[...,2]*2.0-60)/60,0,1)*np.clip((c[...,0]-150)/40,0,1)
def clips(P,W):
    S,C,add=moves.S,moves.C,moves.add;Z0=dict(body=dict(t=(0,0,0),e=(0,0,0),s=(1,1,1)),neck=(0,0,0),knot=(0,0,0),lip=(0,0,0),jaw=(0,0,0),sL=(0,0,0),sR=(0,0,0),mem=dict(t=(0,0,0)))
    def op(k):return dict(lip=(-30*k,0,0),jaw=(34*k,0,0),sL=(0,24*k,0),sR=(0,-24*k,0),mem=dict(t=(0,.03*k,-.27*k)))
    def idle(t):
        p=t/2.4;return add(T.sway(p,8),op(.05+.05*S(p,.2)),dict(body=dict(t=(.012*S(p,.2),.035*S(p),0),e=(2.5*S(p,.25),2.5*S(p,.5),2*S(p,.1)),s=(1+.015*S(p,.15),1-.02*S(p,.15),1+.015*S(p,.15))),neck=(3*S(p,.45),0,4*S(p,.35)),knot=(6*S(p,.6),0,7*S(p,.5))))
    def walk(t):
        p=t/.9;return add(T.sway(p,14,12),op(.10+.10*S(p,.15)),dict(body=dict(t=(.02*S(p,.1),.055*S(p),.03*S(2*p,.2)),e=(10+5*S(p,.3),3*S(p,.1),5*S(p,.15)),s=(1-.03*S(p),1+.04*S(p),1-.02*S(p))),neck=(-10+7*S(p,.5),0,5*S(p,.4)),knot=(-8+12*S(p,.65),0,8*S(p,.55))))
    K=moves.keyed([(0,Z0),(.16,dict(body=dict(t=(0,-.03,-.10),e=(-8,0,0),s=(1.05,.94,1.0)),neck=(8,0,0),knot=(6,0,0))),(.36,dict(body=dict(t=(0,.04,-.32),e=(-24,0,0),s=(1.10,.90,.94)),neck=(20,0,0),knot=(18,0,0))),(.41,dict(body=dict(t=(0,.05,-.34),e=(-26,0,0),s=(1.12,.89,.92)),neck=(22,0,0),knot=(20,0,0))),
        (.50,dict(body=dict(t=(0,.12,.42),e=(-6,0,0),s=(1.08,.98,1.22)),neck=(-38,0,0),knot=(-26,0,0))),(.60,dict(body=dict(t=(0,.10,.46),e=(-4,0,0),s=(1.08,.98,1.24)),neck=(-34,0,0),knot=(-34,0,0))),(.78,dict(body=dict(t=(0,.0,.12),e=(2,0,0),s=(.98,1.03,1.0)),neck=(12,0,0),knot=(10,0,0))),(1.,Z0)])
    O=[(0,0.),(.16,-.02),(.38,-.12),(.42,-.10),(.50,1.02),(.62,1.06),(.80,.15),(1.,0.)];L=[(0,0.),(.38,-12),(.5,52),(.64,42),(.86,-10),(1,0.)]
    def atk(t):return add(K(t),op(float(moves.track(O,t)[0])),T.sway(t/.5,6*math.sin(math.pi*t),float(moves.track(L,t)[0])))
    H=moves.keyed([(0,Z0),(.07,dict(body=dict(t=(.02,.03,-.17),e=(-18,6,7),s=(1.08,.90,.95)),neck=(24,0,-10),knot=(20,0,-12))),(.18,dict(body=dict(t=(.01,-.04,-.12),e=(-5,3,4),s=(.95,1.07,1.02)),neck=(-14,0,6),knot=(-16,0,8))),(.30,dict(body=dict(t=(0,.01,-.03),e=(3,0,-1),s=(1.01,.99,1)),neck=(5,0,-2),knot=(6,0,-2))),(.42,Z0)]);HL=[(0,0.),(.07,28),(.18,-12),(.3,5),(.42,0.)];HO=[(0,0.),(.07,.5),(.18,-.05),(.42,0.)]
    def hit(t):return add(H(t),op(float(moves.track(HO,t)[0])),T.sway(t/.42,0,float(moves.track(HL,t)[0])))
    DD=moves.keyed([(0,Z0),(.12,dict(body=dict(t=(0,.10,-.12),e=(-22,5,6),s=(1.06,1.02,.95)),neck=(24,0,-8),knot=(18,0,-8))),(.32,dict(body=dict(t=(.02,.10,-.12),e=(-8,-4,-6),s=(.94,1.08,.96)),neck=(-10,0,8),knot=(-8,0,10))),(.60,dict(body=dict(t=(.02,-.28,-.02),e=(8,-3,4),s=(1.10,.82,1.10)),neck=(-20,0,6),knot=(-20,0,8))),(.74,dict(body=dict(t=(.02,-.38,.02),e=(12,-3,6),s=(1.26,.52,1.24)),neck=(30,0,16),knot=(24,0,16))),(.90,dict(body=dict(t=(.02,-.36,.02),e=(11,-3,5),s=(1.22,.58,1.20)),neck=(46,0,22),knot=(30,0,16))),(1.15,dict(body=dict(t=(.02,-.40,.02),e=(11,-3,6),s=(1.30,.46,1.28)),neck=(62,0,30),knot=(26,0,18))),(1.5,dict(body=dict(t=(.02,-.41,.02),e=(11,-3,6),s=(1.32,.43,1.30)),neck=(66,0,32),knot=(28,0,18)))]);DL=[(0,0.),(.12,20),(.34,-6),(.6,24),(.75,12),(1.5,2)];DO=[(0,0.),(.12,.5),(.34,.2),(.62,.45),(.8,.12),(1.5,.02)]
    def death(t):return add(DD(t),op(float(moves.track(DO,t)[0])),T.sway(t/.6,8*max(0,1-t/.9),float(moves.track(DL,t)[0])))
    B=lambda f,d,**k:moves.bake(R,f,d,**k);o=dict(Idle=B(idle,2.4,loop=True),Walk=B(walk,.9,loop=True),Attack=B(atk,1.),Hit=B(hit,.42),Death=B(death,1.5));moves.floor(R,o['Death'],P,W,'body',lim=.0);return o
