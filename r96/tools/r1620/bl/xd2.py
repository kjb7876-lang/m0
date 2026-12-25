# 사몽 광장·길 조형물: S-04 잘린 탑의 바닥(B)·승강기 갱도(D)·우편함 복도(G)
from s4z2 import *
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def one(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
KN=lambda n='ekn',c=(.060,.063,.072):mat(n,color=c,rough=.5,metal=.35,noise=.35,nscale=9,grime=.45,edge=.6)
ST=lambda n='est',c=(.165,.178,.192):mat(n,color=c,rough=.45,metal=.35,noise=.3,nscale=8,grime=.55,edge=.6)
RS=lambda n='ers',c=(.185,.098,.060):mat(n,color=c,rough=.9,noise=.55,nscale=9,grime=.6,edge=.35)
CB=lambda n='ecb',c=(.130,.122,.112):mat(n,color=c,rough=.5,metal=.3,noise=.4,nscale=22,grime=.4,edge=.7)
YL=lambda n='eyl',c=(.42,.30,.070):PAINT(n,c)
GR=lambda n='egr',c=(.085,.135,.128):PAINT(n,c)
DK=lambda n='edk',c=(.012,.012,.015):C(n,c,.9,noise=.2)
def pose(g,*Ms):
    M=Matrix.Identity(4)
    for m in Ms:M=M@m
    for o in g.objs:o.matrix_world=M@o.matrix_world
R_=lambda d,a:Matrix.Rotation(math.radians(d),4,a)
T_=lambda x,y,z:Matrix.Translation((x,-y,z))
def rope(P,r=.032,m=None,n=8):
    """굵은 쇠줄: 꼰 결이 보이게 겉가닥을 감는다"""
    from kit import bez
    m=m or CB();Q=np.array(bez(P,n) if len(P)>2 else [np.array(P[0])+(np.array(P[1])-np.array(P[0]))*t for t in np.linspace(0,1,n*2)],float);tube([tuple(q) for q in Q],r,m,8)
def liftcab():
    """멈춘 승강기: 떨어져 내려 바닥판 한가운데 비스듬히 선 칸. 문은 한 뼘 벌어졌고 안의 불은 아직 켜져 있다. 지붕 위에 끊긴 줄이 늘어졌다"""
    s=ST('lc1',(.215,.228,.240));d=KN();g=GR();W=1.05;H=2.35;wl=mat('lc2',color=(.40,.36,.29),rough=.5,noise=.2,emit=(1.0,.80,.50,.26))
    c=COD();r_=np.random.RandomState(3);[box(r_.uniform(.25,.5),r_.uniform(.2,.42),r_.uniform(.10,.20),(1.45*math.cos(a),1.30*math.sin(a),0),(c,CON())[i%2],.03,rot=r_.uniform(0,90),tilt=(r_.uniform(-14,14),r_.uniform(-14,14))) for i,a in enumerate(np.linspace(-.3,5.6,15))]
    with group() as q:
        box(2*W,2*W,.12,(0,0,0),d,.02);box(2*W,.06,H,(0,-W+.03,.10),wl,.01);[box(.06,2*W,H,(e*(W-.03),0,.10),s,.01) for e in(-1,1)];box(2*W-.12,2*W-.2,.03,(0,0,.12),mat('lc3',color=(.24,.055,.050),rough=.9,noise=.25),.0);box(2*W-.12,2*W-.1,.03,(0,0,H-.02),wl,.0)
        box(1.2,.30,.03,(0,-.1,H-.06),GLOW('lcl',(1.0,.88,.62),2.4),.004);box(2*W+.10,2*W+.10,.14,(0,0,H+.08),d,.03);box(2*W-.4,2*W-.5,.10,(0,0,H+.22),s,.02)
        box(.30,.10,H,(-W+.15,W-.05,.10),s,.01);box(.30,.10,H,(W-.15,W-.05,.10),s,.01);box(2*W,.10,.32,(0,W-.05,H-.20),s,.01)
        box(.52,.04,H-.30,(-.56,W-.10,.12),s,.008);box(.52,.04,H-.30,(.60,W-.10,.12),s,.008);[box(.40,.012,H-.62,(x,W-.075,.28),SUS('lc5',(.30,.315,.33)),.01) for x in(-.56,.60)]
        [box(.05,2*W+.04,.05,(e*(W+.01),0,z),d,.006) for e in(-1,1) for z in(.62,1.30,1.98)];box(.60,.03,.20,(0,W+.012,H-.14),DK(),.006);text('16',.17,(0,W+.034,H-.04),GLOW('lc6',(1.0,.26,.12),2.2));box(.015,.03,.52,(-.70,-W+.075,1.0),d,.0);box(.14,.02,.44,(W-.09,W+.012,.98),d,.006);[cyl(.022,.014,(W-.09,W+.022,1.06+.09*j),GLOW('lc7',(1.0,.72,.35),1.3) if j==3 else DK('lc8',(.05,.05,.055)),12,axis='y') for j in range(4)]
        box(1.4,.18,.20,(0,0,H+.32),g,.02);[cyl(.12,.14,(x,-.07,H+.62),d,22,axis='y') for x in(-.4,.4)]
        rope([(-.4,.02,H+.72),(-.2,.10,H+1.15),(.10,.20,H+1.0),(.55,.35,H+.55),(1.12,.52,H+.36),(1.22,.62,H-.4),(1.18,.66,H-1.0)],.036);rope([(.4,.0,H+.72),(.5,-.2,H+1.0),(.9,-.5,H+.9),(1.14,-.62,H+.2),(1.16,-.62,H-.7)],.036)
    pose(q,R_(-5,'Y'),R_(3.2,'X'),T_(0,0,.05))
def stump(k=0):
    """잘려 나간 기둥 밑동: 위가 들쭉날쭉 깨지고 철근이 휘어 나왔다. 0 네모 1 둥근 것 2 낮고 넓게 갈라진 것"""
    c=CON('sm%d'%k,((.235,.240,.250),(.215,.225,.225),(.25,.245,.24))[k]);i=RS();r=np.random.RandomState(k+2);H=(1.30,1.02,.62)[k];R=(.48,.52,.66)[k];ph=r.uniform(0,6.28,4)
    tr=lambda x:np.arcsin(np.sin(x))*.64;top=F(lambda p:H+.15*tr(p[:,0]*5+p[:,1]*2+ph[0])+.12*tr(p[:,1]*7-p[:,0]*3+ph[1])+.06*tr(p[:,0]*15+p[:,1]*11+ph[2])+.035*tr(p[:,1]*27-p[:,0]*9+ph[3])-p[:,2])
    f=(rbox((0,0,.6),(R,R,1.2),.05) if k!=1 else F(lambda p:np.hypot(p[:,0],p[:,1])-R)).cut(top).cut(F(lambda p:p[:,2]))
    if k==2: f=f.cut(F(lambda p:np.abs(p[:,0]-.10-.07*np.sin(p[:,1]*7)-.03*np.sin(p[:,2]*15))-.045-.05*p[:,2]))
    f=f.cut(ell(((R*.9,R*.95,H*.85),(R*.6,R*.95,H*.95),(-R*.5,R*1.0,H*.9))[k],(.24,.20,.30)).disp(lambda p:.05*tr(p[:,0]*14+p[:,2]*6)+.04*tr(p[:,2]*17-p[:,1]*8)),.0);solid(f,(-R-.05,-R-.05,-.02),(R+.05,R+.05,H+.35),.020,c,'st',0)
    for j in range(8):
        a=j*.785+.39;q=R*.70*(1.18 if k!=1 and j%2==0 else 1);x,y=q*math.cos(a),q*math.sin(a);l=r.uniform(.25,.62);t=r.uniform(0,6.28);b=r.uniform(.05,.34);tube([(x,y,H-.35),(x,y,H+l*.45),(x+b*math.cos(t),y+b*math.sin(t),H+l)],.021,i,7,5)
    for z in(.75,): 
        if k==0: [box(.30,.012,.34,(0,R+.004,.34),DK('sp',(.10,.028,.028)),.0) for _ in(0,)] if 0 else None
    for j in range(7): a=r.uniform(-.4,2.4);q=R+r.uniform(.12,.42);w=r.uniform(.10,.24);box(w,w*.8,w*.6,(q*math.cos(a),q*math.sin(a),0),c,.02,rot=r.uniform(0,90),tilt=(r.uniform(-12,12),r.uniform(-12,12)))
def wheel(R,at,m,m2,w=.20,sp=6):
    """홈 파인 도르래 바퀴(세워진 것, 축 y)"""
    x,y,z=at
    with group() as g:
        lathe([(R*.86,-w*.5),(R,-w*.5),(R,-w*.34),(R*.93,-w*.12),(R*.93,w*.12),(R,w*.34),(R,w*.5),(R*.86,w*.5),(R*.86,-w*.5)],(0,0,0),m,56,smooth=False);cyl(R*.24,w*1.3,(0,0,-w*.65),m2,26);cyl(R*.10,w*1.7,(0,0,-w*.85),KN('ax',(.12,.125,.135)),18)
        for i in range(sp): a=i*2*math.pi/sp+.2;box(R*.68,R*.13,w*.42,(R*.54*math.cos(a),R*.54*math.sin(a),-w*.21),m,.012,rot=math.degrees(a))
    tilt(g.objs,'X',90);move(g.objs,(x,y,z))
def sheave(k=0):
    """떨어진 큰 도르래: 쇠틀째 내려앉아 기울었다. 홈에 줄 한 토막이 걸려 있다"""
    y=YL('sh1',(.36,.255,.065));d=KN();R=.86
    with group() as g:
        wheel(R,(0,0,1.02),y,d,.24);[box(2.0,.12,.20,(0,q*.26,.28),d,.015) for q in(-1,1)];[prism([(-.62,.30),(-.40,.30),(-.10,1.14),(.10,1.14),(.40,.30),(.62,.30),(.18,1.30),(-.18,1.30)],.07,(0,q*.22-.035,0),d,.01,axis='y') for q in(-1,1)];[box(.16,.72,.18,(x,0,.10),d,.012) for x in(-.85,.85)]
        tube([(R*.95*math.cos(a),0,1.02+R*.95*math.sin(a)) for a in np.linspace(-.3,3.3,30)],.036,CB(),8)
    pose(g,R_(-7,'Y'),R_(5,'X'),T_(0,0,.02));rope([(-.78,0,1.05),(-.95,.10,.50),(-1.02,.35,.05),(-.62,.62,.04),(.0,.66,.04),(.40,.90,.04)],.036)
def cablecoil(k=0):
    """흘러내려 쌓인 굵은 줄 뭉치: 끝이 풀려 가닥가닥 벌어졌다"""
    c=(CB(),CB('ecb2',(.095,.090,.086)));r=np.random.RandomState(k+4)
    for i in range((7,5)[k]):
        R=(.62,.46)[k]*r.uniform(.72,1.05);x,y=r.uniform(-.09,.09,2);z=.045+.062*i;t=r.uniform(-.06,.06,2);tube([(x+R*math.cos(a)*(1+.05*math.sin(3*a+i)),y+R*math.sin(a),z+t[0]*math.cos(a)+t[1]*math.sin(a)+.03) for a in np.linspace(0,6.283,44)],.042,c[i%2],9)
    e=((.95,.62),(.86,.40))[k];rope([((.62,.46)[k],0,.30),(.80,.25,.12),(e[0],e[1],.05)],.042);[tube([(e[0],e[1],.05),(e[0]+.12*math.cos(a),e[1]+.12*math.sin(a),.05+.04*(j%3)),(e[0]+.27*math.cos(a+.2),e[1]+.27*math.sin(a+.2),.03+.07*(j%3))],.012,c[j%2],5,4) for j,a in enumerate(np.linspace(-.5,1.9,7))]
def slabfall():
    """무너져 비스듬히 꽂힌 층 바닥 한 장: 위는 어느 집 장판, 단면엔 철근. 장판 위에 못 떠난 방석 하나"""
    c=CON();i=RS();f=mat('fl4',color=(.255,.195,.110),rough=.55,noise=.3,nscale=5,grime=.5,edge=.4)
    with group() as g:
        P=[(-1.20,-.80),(1.20,-.82),(1.22,-.30),(1.05,-.12),(1.18,.22),(.92,.48),(.98,.80),(.52,.70),(.30,.94),(-.10,.74),(-.42,.92),(-.80,.70),(-1.22,.86)];prism(P,.36,(0,0,0),c,.02);prism([(x*.94-.02,y*.91-.02) for x,y in P],.03,(0,0,.36),f,.004);[box(.014,1.36,.006,(x,-.08,.388),C('fl5',(.16,.115,.065),.8),.0) for x in(-.62,-.02,.55)]
        for k,x in enumerate((-1.0,-.62,-.28,.12,.44,.80)):
            for z in(.10,.26): tube([(x,.55,z),(x+.02,.90+.05*(k%2),z),(x+.05*(-1)**k,1.10+.06*(k%3),z+(-.10,.10,-.05)[(k+int(z*10))%3])],.020,i,6,4)
        solid(rbox((.42,-.28,.430),(.22,.22,.045),.045),(.1,-.6,.36),(.75,.05,.5),.010,mat('cu4',color=(.20,.045,.055),rough=.95,noise=.25,edge=.35),'cs',1)
    pose(g,T_(0,.02,.34),R_(24,'X'),R_(-7,'Y'));[box(w,w*.9,h,(x,y,0),c,.03,rot=a) for x,y,w,h,a in((-.7,-.38,.46,.40,20),(.62,-.40,.40,.44,-14),(.0,-.55,.34,.42,40),(-1.1,.72,.24,.13,30),(.95,.80,.20,.12,60))]
def winch():
    """갱도 꼭대기의 감아올리는 기계: 줄이 감긴 큰 북, 멈춘 원동기, 붉은 손잡이"""
    d=KN();g=GR();y=YL();c=CB();b=COD();box(2.9,1.5,.22,(0,0,0),b,.03);[box(2.7,.14,.18,(0,q*.52,.22),d,.012) for q in(-1,1)]
    cyl(.50,1.15,(-.98,0,1.02),d,40,axis='x');[tube([(x,.525*math.cos(a),1.02+.525*math.sin(a)) for a in np.linspace(0,6.283,37)],.034,c,7) for x in np.linspace(-.90,.10,16)];[cyl(.72,.08,(x,0,1.02),y,44,axis='x') for x in(-1.06,.18)];[cyl(.20,.12,(x,0,1.02),d,22,axis='x') for x in(-1.16,.24)]
    [prism([(-.46,.40),(.46,.40),(.16,1.16),(-.16,1.16)],.10,(x,0,0),g,.012,axis='x') for x in(-1.30,.36)];solid(rbox((.95,0,.80),(.40,.36,.36),.14),(.5,-.4,.4),(1.4,.4,1.2),.022,g,'mt',2);[box(.66,.04,.030,(.95,.365,.58+.075*j),d,.004) for j in range(6)];cyl(.16,.20,(.46,0,.94),d,24,axis='x');box(.30,.26,.24,(.95,0,1.14),d,.02)
    tube([(1.22,.40,.40),(1.26,.52,1.02),(1.28,.56,1.24)],.026,d,8);solid(ell((1.28,.56,1.28),(.058,.058,.075)),(1.2,.48,1.18),(1.36,.64,1.38),.010,C('rk',(.40,.035,.030),.4),'k',1)
    rope([(-.62,.52,1.0),(-.62,.66,.60),(-.62,.80,.05)],.036,c);rope([(-.34,.52,1.0),(-.34,.68,.55),(-.34,.84,.05)],.036,c)
def shaftdoor(k=0,num=None):
    """갱도 벽의 층문: 0 닫혀 있고 문틈으로만 빛이 샌다 1 한 뼘 벌어졌다 2 닫힌 채 우그러졌다. 위에 층 번호"""
    s=ST('sd%d'%k,(.150,.163,.178));d=KN();b=COD();W=1.5;H=2.1;num=num or('14','9','3')[k];g=GLOW('dg',(1.0,.74,.40),1.7)
    [box(.20,.22,H+.12,(q*(W/2+.10),.08,0),b,.015) for q in(-1,1)];box(W+.40,.22,.46,(0,.08,H+.10),b,.015);box(W+.2,.34,.09,(0,.14,0),d,.01);[box(.45/3,.012,.05,(-W/2+.075+j*.15,.312,.02),YL(),.0) for j in range(0,11,2)];box(W,.02,H,(0,-.02,.09),DK() if k!=1 else mat('dw',color=(.5,.42,.28),rough=.8,emit=(1.0,.78,.46,.75)),.0)
    gap=(.012,.24,.02)[k]
    for q in(-1,1):
        with group() as h:
            w=W/2-.02;box(w,.045,H-.04,(0,.03,.09),s,.008);[box(w-.14,.02,.80,(0,.058,z),ST('se',(.120,.132,.146)),.012) for z in(.22,1.16)];tube([(-q*(w/2-.07),.075,.95),(-q*(w/2-.07),.075,1.14)],.016,d,6)
        x=q*(W/4+gap/2*1.0+(.05 if k==1 and q>0 else 0));move(h.objs,(x,0,0),(0,0,-4*q)[k])
    if k!=1: box(.022,.012,H-.10,(0,.062,.12),g if k==0 else GLOW('dg2',(1.0,.50,.25),.8),.0)
    box(.62,.04,.38,(0,.195,H+.15),DK(),.008);text(num,.30,(0,.222,H+.34),mat('nm',color=(.62,.58,.46),rough=.7));cyl(.055,.03,(W/2+.10,.19,1.10),GLOW('bt',(1.0,.30,.12),1.4) if k!=2 else DK(),16,axis='y')
def counterweight():
    """갱도에 멈춰 선 균형추: 쇠틀 안에 쌓은 무쇠 덩이, 위로 팽팽했던 줄이 늘어졌다"""
    d=KN();r_=RS();y=YL();[box(.10,.16,2.3,(q*.52,0,.16),d,.012) for q in(-1,1)];box(1.24,.30,.16,(0,0,0),d,.015);box(1.14,.22,.14,(0,0,2.40),d,.015);[box(.90,.34,.17,(.01*(-1)**i,0,.18+.185*i),(KN('cw',(.085,.086,.094)),r_)[i%4==1],.02) for i in range(9)]
    box(.96,.36,.06,(0,0,1.86),y,.01);[box(.16,.24,.10,(q*.62,0,z),d,.012) for q in(-1,1) for z in(.5,2.0)];cyl(.10,.12,(0,-.06,2.62),d,18,axis='y');rope([(0,0,2.70),(.10,.06,3.02),(.34,.16,2.92),(.60,.24,2.50),(.70,.30,1.6),(.74,.36,.8),(.82,.46,.05)],.036)
def buffer(k=0):
    """갱도 바닥의 완충 용수철 두 대: 0 멀쩡한 것 1 하나가 눌려 주저앉은 것"""
    d=KN();b=COD();y=YL();box(1.9,.80,.18,(0,0,0),b,.025);s=ST()
    for i,x in enumerate((-.50,.50)):
        h=.95 if not(k==1 and i==1) else .46;n=7;cyl(.27,.07,(x,0,.18),d,26);cyl(.08,h*.86,(x,0,.2),s,16);tube([(x+.20*math.cos(a),.20*math.sin(a),.28+(h-.06)*a/(6.2832*n)) for a in np.linspace(0,6.2832*n,n*20)],.036,(y,YL('ey2',(.34,.235,.055)))[i],8);cyl(.25,.08,(x,0,.24+h),d,26);cyl(.17,.04,(x,0,.32+h),RUBR(),22)
def shaftlamp(k=0):
    """갱도 벽의 철망등"""
    d=KN();box(.24,.09,.36,(0,.045,1.72),d,.015);cyl(.085,.24,(0,.13,1.78),GLOW('sl',(1.0,.84,.55),2.0) if k==0 else mat('sl2',color=(.12,.12,.12),rough=.2),18);[tube([(.105*math.cos(a),.13+.105*math.sin(a),1.76),(.105*math.cos(a),.13+.105*math.sin(a),2.02),(0,.13,2.10)],.008,d,5) for a in np.arange(6)*1.047];[tube([(.108*math.cos(a),.13+.108*math.sin(a),z) for a in np.linspace(0,6.283,19)],.008,d,5) for z in(1.80,1.92)];tube([(0,.03,1.72),(.0,.03,.9),(.0,.03,.0)],.022,d,7)
def mail(k=0):
    """번호 없는 우편함 벽: 0 모두 굳게 닫혀 테이프가 붙었다 1 몇 칸이 열려 편지가 비친다 2 거의 다 열려 안쪽이 환하다"""
    s=mat('ml',color=(.190,.245,.240),rough=.45,noise=.3,nscale=6,grime=.5,edge=.5);s2=mat('ml2',color=(.150,.200,.198),rough=.45,noise=.3,nscale=6,grime=.5,edge=.5);d=KN();p=mat('mp',color=(.56,.53,.45),rough=.95,noise=.12);dk=DK('mk',(.020,.022,.024));lt=mat('mli',color=(.55,.48,.34),rough=.8,emit=(1.0,.84,.56,(.0,.45,.9)[k]));r=np.random.RandomState(k+7);W=2.7;n,m=6,4;cw,ch=W/n,.42;H=ch*m
    box(W+.14,.40,.30,(0,-.02,0),d,.012);box(W+.10,.34,H+.08,(0,-.05,.30),d,.012);box(W+.20,.44,.08,(0,-.02,.36+H),mat('mt',color=(.205,.140,.095),rough=.7,noise=.35,edge=.4),.012);op={0:set(),1:{(1,2),(4,1),(2,0)},2:{(0,1),(0,2),(1,3),(1,0),(2,1),(2,2),(3,0),(3,3),(4,1),(4,2),(5,3),(5,0),(4,3)}}[k]
    for i in range(n):
        for j in range(m):
            x=-W/2+cw*(i+.5);z=.34+ch*j
            if (i,j) in op:
                box(cw-.05,.02,ch-.05,(x,.122,z),lt if k else dk,.0);a=r.uniform(94,112)
                with group() as g: box(cw-.05,.022,ch-.05,((cw-.05)/2,0,0),s,.006);box(cw*.55,.012,.035,((cw-.05)/2,.014,ch-.15),dk,.0)
                move(g.objs,(x-(cw-.05)/2,.135,z),a)
                if r.rand()<.75: box(cw*.55,.10,.012,(x,.15,z+.05),p,.002,tilt=(6,0));box(cw*.48,.09,.012,(x+.01,.17,z+.075),p,.002,tilt=(-4,0))
            else:
                box(cw-.03,.03,ch-.03,(x,.135,z),(s,s2)[(i+j)%2],.008);box(cw*.58,.016,.045,(x,.152,z+ch-.14),dk,.004);cyl(.018,.012,(x+cw*.30,.152,z+.13),ST(),10,axis='y')
                if k==0 and (i,j) in((0,2),(3,3),(5,1),(2,1)): box(cw*.95,.006,.055,(x,.165,z+.15),C('tp',(.40,.36,.26),.9),.0,tilt=(0,24*(-1)**i))
                elif r.rand()<.25: box(cw*.40,.05,.10,(x,.17,z+ch-.16),p,.002,tilt=(-24,0))
def wind(k=0):
    """복도의 창(벽에 건다): 0 널과 벽돌로 막혔다 1 널 두 장이 떨어져 새벽빛이 샌다 2 활짝 열려 바깥 하늘이 환하다. 바닥에서 1.05 위"""
    f=mat('wf',color=(.215,.150,.100),rough=.7,noise=.4,nscale=6,grime=.5,edge=.5);b=C('wb',(.165,.090,.072),.95,noise=.5,nscale=10,grime=.6);b2=C('wb2',(.130,.070,.058),.95);d=KN();w=mat('wn',color=(.185,.150,.118),rough=.95,noise=.45,nscale=7,grime=.6,edge=.45);W=1.35;H=1.35;z=1.05
    sky=lambda e:mat('sk%d'%int(e*10),color=(.62,.66,.70),rough=.9,emit=(.80,.90,1.0,e))
    box(W,.02,H,(0,.0,z),DK() if k==0 else sky(.50 if k==1 else .62),.0);[box(.11,.16,H+.20,(q*(W/2+.05),.04,z-.08),f,.012) for q in(-1,1)];box(W+.30,.18,.11,(0,.05,z+H),f,.012);box(W+.36,.26,.08,(0,.08,z-.08),f,.012)
    if k==0:
        for j in range(8):
            for i in range(-1,5): x=-W/2+.06+.30*i+(.15 if j%2 else 0);x0,x1=max(-W/2,x),min(W/2,x+.28);(box(x1-x0,.05,.150,((x0+x1)/2,.03,z+.005+.168*j),(b,b2)[(i*3+j)%4==0],.008) if x1-x0>.05 else None)
        box(W+.22,.035,.17,(0,.13,z+.36),w,.008,tilt=(0,7));box(W+.22,.035,.17,(0,.13,z+.88),w,.008,tilt=(0,-9))
    elif k==1:
        box(.05,.05,H,(0,.03,z),f,.004);[box(W,.05,.045,(0,.03,z+q),f,.004) for q in(.62,)];box(W+.20,.035,.24,(0,.13,z+.10),w,.008,tilt=(0,4));box(W+.20,.035,.24,(0,.13,z+1.08),w,.008,tilt=(0,-5));box(.95,.035,.24,(.16,.15,z+.66),w,.008,tilt=(0,-38));[box(.28,.05,.150,(-W/2+.15+.30*i,.03,z+.005),b,.008) for i in range(2)]
    else:
        for q in(-1,1):
            with group() as g:
                box(.62,.045,.06,(.31,0,.0),f,.005);box(.62,.045,.06,(.31,0,H-.07),f,.005);[box(.055,.045,H-.02,(x,0,0),f,.005) for x in(.03,.59)];box(.50,.03,.04,(.31,0,H*.5),f,.004);box(.50,.008,H-.12,(.31,0,.05),mat('gl',color=(.36,.43,.47),rough=.1,emit=(.8,.9,1,.12)),.0)
            move(g.objs,(q*W/2,.12,z),66 if q<0 else 180-66)
        [box(.10,.012,.012,(x,.012,z+y),C('cl',(.80,.80,.80),.9),.0) for x,y in()];solid(ell((-.30,.17,z+.05),(.10,.09,.06)),(-.5,.0,z-.02),(-.1,.3,z+.15),.01,C('pt',(.24,.105,.060),.8),'pot',1) if 0 else None
def frontdoor():
    """복도 끝 현관문: 두 짝이 밖으로 열려 새벽이 들이친다. 문턱의 깔개, 문 위의 꺼진 등"""
    s=ST('fd',(.215,.232,.244));b=mat('fb',color=(.270,.225,.165),rough=.8,noise=.4,nscale=5,grime=.5,edge=.4);d=KN();W=2.3;H=2.35
    box(W,.02,H,(0,-.05,.06),mat('fs',color=(.70,.72,.74),rough=.9,emit=(.88,.93,1.0,.50)),.0);[box(.26,.30,H+.10,(q*(W/2+.13),.08,0),b,.02) for q in(-1,1)];box(W+.86,.36,.42,(0,.10,H+.06),b,.02);box(W+.30,.46,.08,(0,.16,0),d,.012)
    for q in(-1,1):
        with group() as g: [box(.06,.05,H-.04,(x,0,0),s,.006) for x in(.03,1.05)];[box(1.08,.05,.08,(.54,0,z),s,.006) for z in(0,.92,H-.12)];box(1.0,.012,1.25,(.54,0,.98),mat('fg',color=(.40,.46,.50),rough=.1,emit=(.86,.93,1,.22)),.0);box(1.0,.03,.84,(.54,0,.08),mat('fp',color=(.150,.200,.198),rough=.5,noise=.3,edge=.4),.006);tube([(.96,.05,.90),(.96,.10,.95),(.96,.10,1.30),(.96,.05,1.35)],.018,BRS(),7)
        move(g.objs,(q*W/2,.20,.08),104 if q<0 else 76)
    box(1.5,.62,.03,(0,.78,0),C('mt5',(.135,.060,.055),.98,noise=.4,nscale=18),.01);cyl(.10,.10,(0,.30,H+.10),d,20);solid(ell((0,.30,H+.08),(.12,.12,.09)),(-.14,.14,H-.03),(.14,.46,H+.19),.010,mat('lm',color=(.45,.44,.38),rough=.3),'lm',1)
def parcel():
    """문 앞까지 온 배달: 국물 봉지와 쌓인 상자, 위에 얹은 배달 모자"""
    c=mat('pc',color=(.265,.185,.115),rough=.95,noise=.25,nscale=8,grime=.4,edge=.45);t=C('pt',(.40,.33,.22),.8);b=C('ph',(.36,.050,.042),.6);w=mat('pw',color=(.50,.50,.48),rough=.5,noise=.12)
    for x,y,W,D,H,z,a in((-.22,-.04,.72,.54,.40,0,4),(-.18,-.02,.54,.44,.30,.40,-9)):
        with group() as g: box(W,D,H,(0,0,0),c,.01);box(.07,D+.006,H+.006,(0,0,0),t,.0)
        move(g.objs,(x,y,z),a)
    solid(ell((-.18,-.02,.73),(.155,.165,.115)).cut(F(lambda p:p[:,2]-.70)),(-.4,-.3,.68),(.05,.3,.9),.010,b,'cap',2);box(.24,.17,.018,(-.18,.19,.705),b,.012)
    solid(rbox((.44,.10,.17),(.16,.13,.17),.06).disp(lambda p:.010*np.sin(p[:,0]*31)*np.sin(p[:,2]*22)),(.2,-.1,-.01),(.7,.3,.4),.010,w,'bg',1);[tube([(.44+q*.07,.10,.32),(.44+q*.10,.10,.46),(.44+q*.02,.10,.50)],.014,w,6,5) for q in(-1,1)]
one('xd_liftcab',liftcab,-45,1.22);[one('xd_stump%d'%k,lambda k=k:stump(k),(-32,-45,-15)[k],1.12) for k in range(3)];one('xd_sheave0',sheave,-22);one('xd_sheave1',sheave,-70);[one('xd_cablecoil%d'%k,lambda k=k:cablecoil(k),-45) for k in(0,1)];one('xd_slabfall0',slabfall,-24,1.1);one('xd_slabfall1',slabfall,-72,1.1)
both('xd_winch',winch);[both('xd_shaftdoor%d'%k,lambda k=k:shaftdoor(k)) for k in range(3)];both('xd_counterweight',counterweight);[one('xd_buffer%d'%k,lambda k=k:buffer(k),(-10,-80)[k]) for k in(0,1)];both('xd_shaftlamp',shaftlamp)
[both('xd_mail%d'%k,lambda k=k:mail(k)) for k in range(3)];[both('xd_wind%d'%k,lambda k=k:wind(k)) for k in range(3)];both('xd_frontdoor',frontdoor);one('xd_parcel0',parcel,0);one('xd_parcel1',parcel,-90)
