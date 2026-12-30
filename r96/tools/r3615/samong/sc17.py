# R3617 사몽역행 장면 소품(Dots 참고 그림 C1~C4 를 보고 새로 지은 모형). 한 소품 = 칸 넷(k=0..3)
from rcz3 import *
from lib1 import *
from lib2 import *
from kit import _mesh,F
J=JOBS={}
GD=lambda n='gd',c=(.62,.42,.15):mat(n,color=c,rough=.36,metal=.6,noise=.3,nscale=9,grime=.55,edge=.45)
BK=lambda n='bk',c=(.062,.058,.062):mat(n,color=c,rough=.46,metal=.45,noise=.3,nscale=10,grime=.5,edge=.55)
MH=lambda n='mh',c=(.27,.105,.075):W1(n,c)
def place(f,at=(0,0,0),rx=0,ry=0,rz=0):
    """묶음을 게임 좌표에서 돌려(도) 옮긴다: rx = 앞뒤로 눕힘, ry = 좌우로 기울임(+ 오른쪽이 내려감), rz = 바닥에서 돌림"""
    with group() as g:f()
    T=Matrix.Translation((at[0],-at[1],at[2]))@Matrix.Rotation(-math.radians(rz),4,'Z')@Matrix.Rotation(math.radians(ry),4,'Y')@Matrix.Rotation(math.radians(rx),4,'X')
    for o in g.objs:o.matrix_world=T@o.matrix_world
    return g.objs
# ---- C1 만찬 식탁 끝 상석 --------------------------------------------------------------------------
def leg(x,y,h,w,b):
    lathe([(.062,0),(.062,.10),(.050,.11),(.050,.15),(.088,.20),(.092,.25),(.055,.30),(.062,.33),(.098,h-.36),(.104,h-.30),(.070,h-.26),(.092,h-.22),(.092,h-.19)],(x,y,0),w,20);cyl(.066,.085,(x,y,0),b,18);box(.19,.19,.19,(x,y,h-.19),w,.010)
    for i in range(10): a=i*math.pi/5;tube([(x+.072*math.cos(a),y+.072*math.sin(a),.36),(x+.100*math.cos(a),y+.100*math.sin(a),h-.38)],.012,w,5)
def headseat(k):
    """긴 만찬 식탁의 끝 상석: 짙은 마호가니 상판에 황동 띠, 붉은 가죽 등받이 의자. 흰 냅킨 곁 종이에 적힌 이름이 k 마다 문질러져 지워진다. 식탁은 +x 로 이어진다"""
    w=MH();w2=MH('mh2',(.34,.135,.095));b=GD('cb',(.46,.31,.12));r=C('led',(.27,.045,.045),.42,nscale=5,noise=.35,grime=.4,edge=.2);H=.85;X0,X1,D=-.62,1.32,.62
    # 상판: 서쪽 끝은 둥글고 동쪽은 곧다
    def slab(o,x1): q=.34+o;return [(x1,-D-o),(x1,D+o)]+[(X0+.34-q*math.sin(a),D-.34+q*math.cos(a)) for a in np.linspace(0,math.pi/2,9)]+[(X0+.34-q*math.cos(a),-D+.34-q*math.sin(a)) for a in np.linspace(0,math.pi/2,9)]
    prism(slab(0,X1),.050,(0,0,H-.05),w2,.010);prism(slab(.022,X1),.044,(0,0,H-.072),b,.006);prism(slab(-.10,X1-.06),.15,(0,0,H-.222),w,.008)
    prism(slab(-.085,X1-.07),.005,(0,0,H-.0015),MH('mh3',(.20,.075,.055)),.0);prism(slab(-.105,X1-.09),.006,(0,0,H-.0012),w2,.0)
    for q in slab(.026,X1)[2::2]+[(x,s*(D+.026)) for s in(-1,1) for x in np.arange(.0,X1-.05,.26)]: solid(ell((q[0],q[1],H-.050),(.020,.020,.020)),(q[0]-.03,q[1]-.03,H-.08),(q[0]+.03,q[1]+.03,H-.02),.007,b,'st',0)
    for x in(X0+.26,X1-.20):
        for s in(-1,1): leg(x,s*(D-.22),H-.06,w,b);vcyl(.045,.02,(x,s*(D-.22)+.10,H-.155),b,'y',14)
    box(X1-X0-.46,.06,.06,((X0+X1)/2+.03,0,.24),w,.008);[box(.06,2*(D-.22),.06,(x,0,.24),w,.008) for x in(X0+.26,X1-.20)];box(.14,.09,.09,((X0+X1)/2,0,.225),b,.006)
    # 상석 의자: +x 를 본다
    def chair():
        S=.50
        for y in(-.25,.25):
            lathe([(.034,0),(.040,.05),(.030,.10),(.046,.30),(.036,.40),(.046,S-.04)],(.24,y,0),w,14)
            tube([(-.30,y,0),(-.27,y,.28),(-.25,y,S)],.036,w,8,6);lathe([(.040,0),(.040,.16),(.026,.20),(.040,.36),(.026,.52),(.044,.60),(.044,.78),(.022,.82),(.046,.88),(.030,.94),(.0,.965)],(-.28,y*1.10,S),w,16)
        box(.60,.62,.09,(-.02,0,S-.05),w,.012);solid(rbox((-.01,0,S+.085),(.27,.28,.055),.05),(-.32,-.32,S),(.32,.32,S+.17),.014,r,'seat',2)
        prism([(-.26,.30),(.26,.30),(.26,.80),(.20,.90),(.09,.955),(0,1.02),(-.09,.955),(-.20,.90),(-.26,.80)],.055,(-.30,0,S-.10),w,.010,axis='x')
        solid(rbox((-.235,0,S+.46),(.038,.185,.235),.036),(-.30,-.22,S+.2),(-.17,.22,S+.72),.012,r,'pad',1)
        for t in np.linspace(0,1,26,endpoint=False):
            u=t*4;y,z={0:(-.20+.40*(u%1),-.25),1:(.20,-.25+.50*(u%1)),2:(.20-.40*(u%1),.25),3:(-.20,.25-.50*(u%1))}[int(u)];solid(ell((-.215,y,S+.46+z),(.012,.013,.013)),(-.235,y-.02,S+.44+z),(-.195,y+.02,S+.48+z),.006,b,'nl',0)
        for a in range(8): t=a*math.pi/4;solid(ell((-.238,.045*math.cos(t),S+.80+.045*math.sin(t)),(.014,.030,.030)),(-.26,.045*math.cos(t)-.04,S+.76+.045*math.sin(t)),(-.215,.045*math.cos(t)+.04,S+.84+.045*math.sin(t)),.008,w2,'fl',0)
        for s in(-1,1): tube([(-.24,s*.07,S+.79),(-.236,s*.13,S+.815),(-.24,s*.19,S+.765)],.014,w2,6,5)
    place(chair,(-1.02,0,0))
    # 냅킨과 종이
    n=C('nap',(.70,.69,.65),.95,noise=.10,grime=.18);p=C('ppr',(.60,.475,.30),.95,nscale=5,noise=.30,grime=.25);z=H+.004
    for i in range(3): grid(lambda u,v,i=i:(-.10+.36*(u-.5)+.012*i,.33+.30*(v-.5),z+.012+.020*i+.012*math.sin(u*7+i)+(.018*math.sin(v*math.pi) if i==2 else 0)),12,8,n,.016,'np')
    place(lambda:grid(lambda u,v:(.44*(u-.5),.58*(v-.5),.006+.030*max(0,abs(u-.5)*2-.8)+.022*max(0,abs(v-.5)*2-.85)),14,16,p,.006,'pp'),(-.13,-.17,z),rz=-6)
    ink=mat('ink',color=(.020,.016,.022),rough=.8,noise=0,grime=0);fade=[1.0,.66,.30,.0][k];rs=np.random.RandomState(5)
    if fade>0:
        # 흘려 쓴 이름 석 자(읽히지 않는 붓글씨): 끝 글자부터 문질러진다
        ST=[((-.8,-.55),(.1,-.70),(.75,-.45)),((-.25,-1.0),(-.35,.0),(-.85,.85)),((-.1,-.1),(.35,.35),(.9,.75)),((.45,-.95),(.55,.1),(.40,.95)),((-.6,.55),(.0,.40),(.55,.60))]
        N=0
        for g_,cy in enumerate((-.17,0,.17)):
            for i,q in enumerate((ST[:3],ST[1:4]+ST[:1],ST[2:])[g_]):
                N+=1
                if N/10>fade+.02:continue
                P=[(-.13-.062*b_,-.17+cy+.066*a_,z+.014) for a_,b_ in q];tube(P,.011,ink,6,6,flat=(.021,.006))
    if k>0:
        for i in range([0,3,6,8][k]):
            y=-.36+.045*i+rs.uniform(-.01,.01);m=mat('sm%d'%i,color=(.17,.135,.10) if k<3 else (.26,.20,.14),rough=.95,noise=0,grime=0);x=-.13+rs.uniform(-.03,.03)
            grid(lambda u,v,y=y,x=x:(x+(.22+.05*math.sin(i*2.1))*(u-.5),y+.036*(v-.5)*(1-abs(u-.5)*1.5)+.018*math.sin(u*3+i),z+.0125),12,3,m,.001,'sm')
for k in range(4): J['c1_%d'%k]=lambda k=k:grp(lambda:headseat(k))
# ---- C2 단상 앞 저울 -------------------------------------------------------------------------------
def scales(k):
    """심문장의 저울: 세로 홈이 진 검은 쇠 기둥, 황동 접시. 0 기울었다 → 1 더 내려앉는다 → 2 팔이 부러져 떨어진다 → 3 부서진 채 멎는다"""
    b=BK();b2=BK('bk2',(.085,.078,.078));g=GD('sg',(.50,.33,.13));gi=GD('sgi',(.40,.26,.10));br=GD('brk',(.62,.36,.18))
    box(1.06,1.06,.20,(0,0,0),BK('bb',(.045,.042,.046)),.014);box(.98,.98,.030,(0,0,.20),g,.010);box(.88,.88,.030,(0,0,.23),b,.010)
    lathe([(.36,0),(.38,.04),(.34,.09),(.30,.11),(.31,.15),(.23,.20),(.17,.33),(.19,.38),(.22,.41),(.22,.46),(.17,.50),(.155,.54)],(0,0,.26),b,30);ring(.345,.345,.020,g);ring(.215,.695,.030,g)
    lathe([(.140,0),(.100,1.10),(.125,1.14),(.125,1.18),(.085,1.21)],(0,0,.80),b,26);[tube([(.132*math.cos(a),.132*math.sin(a),.84),(.098*math.cos(a),.098*math.sin(a),1.86)],.017,b2,6) for a in np.linspace(0,2*math.pi,14,endpoint=False)];ring(.122,1.945,.020,g)
    cz=2.18;box(.26,.22,.36,(0,0,2.00),b2,.03);[prism([(0,-.10),(.055,0),(0,.10),(-.055,0)],.03,(0,s*.125-.015,cz),g,.004,axis='y') for s in(-1,1)]
    lathe([(.10,0),(.12,.03),(.06,.07),(.05,.12),(.085,.16),(.05,.20),(.035,.24),(.075,.31),(.0,.48)],(0,0,2.36),g,8,smooth=False)
    mid=k==1.5;k=2 if mid else k;ang=[13,21,21,17][k];L=.98;t=math.radians(ang)
    def arm(s,broken=False):
        """기둥 옆면에서 뻗는 팔(원점 = 기둥 가운데, s 쪽으로)"""
        x0=.12 if not broken else .34
        prism([(s*x,z) for x,z in((x0,-.13),(x0+.10,-.115),(.45,-.055),(.80,-.035),(L,-.055),(L+.055,0),(L,.055),(.80,.040),(.50,.075),(.25,.135),(x0,.15))],.085,(0,-.0425,0),b,.012,axis='y')
        prism([(s*x,z) for x,z in((max(.20,x0+.03),-.055),(.44,-.005),(.40,.045),(max(.20,x0+.03),.070))],.10,(0,-.05,0),mat('hole',color=(.010,.010,.012),rough=.9,noise=0,grime=0),.0,axis='y')
        for y in(-.055,.055): vcyl(.050,.012,(s*L,y+.006,0),g,'y',16)
        if broken:
            rs=np.random.RandomState(4)
            for i in range(5): z=-.10+.05*i;box(.07,.07,.05,(s*(x0-.01+rs.uniform(-.02,.03)),0,z),br,.006,tilt=(rs.uniform(-20,20),rs.uniform(-30,30)))
    def chains(x,z,pz,px=None,R=.33,lean=0):
        px=x if px is None else px;tube([(x+.045*math.cos(a),0,z-.03+.055*math.sin(a)) for a in np.linspace(0,6.283,13)],.011,g,6)
        for q in(.5,2.6,4.7):
            A=np.array((x,0,z-.08));B=np.array((px+R*math.cos(q),R*math.sin(q),pz+.075));n=max(5,int(np.linalg.norm(B-A)/.052))
            for i in range(n):
                p=A+(B-A)*(i+.5)/n;d=(B-A)/np.linalg.norm(B-A);u=np.cross(d,(0,1,0) if i%2 else (.7,.7,.2));u/=np.linalg.norm(u);h=np.linalg.norm(B-A)/n*.66
                tube([tuple(p+d*h*math.cos(a)+u*.017*math.sin(a)) for a in np.linspace(0,6.283,9)],.0062,b2,5)
            solid(ell(B,(.026,.026,.026)),B-.04,B+.04,.010,g,'rg',0)
    def pan(x,z,y=0): lathe([(.0,-.055),(.14,-.045),(.29,.010),(.355,.068),(.372,.072),(.372,.088),(.348,.088),(.28,.034),(.13,-.018),(.0,-.026)],(x,y,z),g,36);lathe([(.0,0),(.12,.006),(.24,.040)],(x,y,z-.022),gi,30)
    def R(s): return (s*L*math.cos(t),cz-s*(-1)*0+(-s)*L*math.sin(t))
    place(lambda:arm(-1),(0,0,cz),ry=ang);x,z=R(-1);chains(x,z,z-1.02);pan(x,z-1.02)
    if k<2: place(lambda:arm(1),(0,0,cz),ry=ang);x,z=R(1);chains(x,z,z-1.02);pan(x,z-1.02)
    else:
        rs=np.random.RandomState(9);[box(.06,.12,.07,(.15+rs.uniform(-.01,.02),0,cz-.13+.055*i),br,.006,tilt=(rs.uniform(-25,25),rs.uniform(-25,25))) for i in range(5)]
        if mid:   # 막 부러진 순간: 팔이 기둥 곁에서 꺾여 내려오기 시작한다
            a=math.radians(33);place(lambda:arm(1,True),(.10,.03,cz-.17),ry=33);x,z=.10+L*math.cos(a),cz-.17-L*math.sin(a);chains(x,z,z-.98,px=x+.05);pan(x+.05,z-1.0,0)
        elif k==2:
            place(lambda:arm(1,True),(.30,.10,cz-.62),ry=52);x,z=.30+L*math.cos(math.radians(52)),cz-.62-L*math.sin(math.radians(52));chains(x,z,.18,px=x+.16);pan(x+.16,.16,0)
        else:
            place(lambda:arm(1,True),(.52,.42,.50),ry=20,rz=18);place(lambda:pan(0,0),(1.40,.86,.075),rx=6,ry=7)
            for q in((1.16,.62),(1.30,1.16),(1.72,.74)):
                A=np.array((1.44,.70,.20));P=[(1.44,.70,.18),((1.44+q[0])/2+.05,(.70+q[1])/2,.16),(q[0],q[1],.12)];Q=bez(P,9)
                for i in range(0,len(Q)-1):
                    a_,b_=Q[i],Q[i+1];d=b_-a_;u=np.cross(d/np.linalg.norm(d),(0,0,1) if i%2 else (.6,.6,.4));u/=np.linalg.norm(u);p=(a_+b_)/2;tube([tuple(p+d*.62*math.cos(a)+u*.017*math.sin(a)) for a in np.linspace(0,6.283,9)],.0062,b2,5)
            Q=[(1.72,.74,.03),(1.90,.60,.02),(2.02,.66,.02),(2.12,.56,.02)];Q=bez(Q,5)
            for i in range(len(Q)-1): d=Q[i+1]-Q[i];p=(Q[i]+Q[i+1])/2;u=np.cross(d/np.linalg.norm(d),(0,0,1));tube([tuple(p+d*.62*math.cos(a)+u*.017*math.sin(a)) for a in np.linspace(0,6.283,9)],.0062,b2,5)
for k in(0,1,1.5,2,3): J['c2_%s'%('1b' if k==1.5 else k)]=lambda k=k:move(grp(lambda:scales(k)),(0,0,0),-24)
# ---- C3 열린 황금 금고 -----------------------------------------------------------------------------
def silh(m):
    """종잇장처럼 납작해진 사람의 금박 실루엣"""
    q=ell((0,0,1.02),(.082,.10,.105)).u(cap((0,0,.90),(0,0,.95),.040),.02).u(rbox((0,0,.70),(.125,.10,.20),.07),.04).u(cap((-.062,0,.52),(-.075,0,.05),.066,.036),.03).u(cap((.062,0,.52),(.085,0,.05),.066,.036),.03)
    q=q.u(cap((-.11,0,.86),(-.235,0,1.10),.044,.036),.03).u(cap((-.235,0,1.10),(-.19,0,1.38),.034,.030),.02).u(cap((.11,0,.86),(.225,0,1.00),.044,.036),.03).u(cap((.225,0,1.00),(.255,0,1.24),.034,.028),.02)
    slab_=F(lambda p:np.abs(p[:,1])-.018);f=F(lambda p:np.maximum(q(p),slab_(p)));solid(f,(-.32,-.05,0),(.34,.05,1.46),.012,m,'sil',1)
def vault(k):
    """맘몬의 열린 금고: 두 문이 활짝 열렸고 안쪽 받침에 납작한 금박 사람이 섰다. 위에 매달린 유리관 셋이 k 마다 끊어져 떨어진다. 앞 = +y"""
    g=GD('vg',(.70,.46,.12));g2=GD('vg2',(.44,.28,.075));gi=GD('vgi',(.24,.155,.045));k_=BK('vk',(.075,.072,.080));s=STEEL('vs',(.40,.41,.43),.3);gl=mat('vgl',color=(.62,.72,.76),rough=.12,noise=0,grime=0,alpha=.42);liq=mat('vlq',color=(.80,.86,.88),rough=.2,noise=0,grime=0,alpha=.60);W,D,H=1.86,1.02,2.06;z0=.14
    box(W+.16,D+.14,z0,(0,0,0),k_,.016);box(W+.16,D+.14,.13,(0,0,z0+H),k_,.016)
    box(W,.07,H,(0,-D/2+.035,z0),gi,.004);[box(.09,D,H,(x*(W/2-.045),0,z0),g2,.012) for x in(-1,1)];box(W-.16,D-.05,.05,(0,0,z0),g2,.004);box(W-.16,D-.05,.05,(0,0,z0+H-.05),g2,.004)
    for x in(-1,1): box(.05,.05,H,(x*(W/2-.05),D/2-.005,z0),g,.008);box(.012,D-.16,H-.14,(x*(W/2-.096),0,z0+.07),gi,.0)
    box(W,.05,.06,(0,D/2-.005,z0+H-.06),g,.008);box(W,.05,.05,(0,D/2-.005,z0),g,.008)
    def door_(s_):
        """원점 = 돌쩌귀, 문은 s_ 쪽(+x)으로 뻗고 안쪽 면이 앞을 본다"""
        w=W/2-.01;c=s_*w/2;box(w,.10,H-.02,(c,-.05,0),k_,.014);box(w-.05,.030,H-.07,(c,.012,.025),g,.012);box(w-.21,.024,H-.23,(c,.030,.105),g2,.012);box(w-.26,.022,H-.28,(c,.040,.13),g,.010)
        hx=s_*.17;tube([(hx+s_*.17*math.cos(a),.13,H*.50+.27*math.sin(a)) for a in np.linspace(-math.pi/2,math.pi/2,16)],.026,GD('hd',(.50,.34,.14)),9);tube([(hx,.13,H*.5-.27),(hx,.05,H*.5-.27)],.022,g2,8);tube([(hx,.13,H*.5+.27),(hx,.05,H*.5+.27)],.022,g2,8);tube([(hx,.12,H*.5),(hx+s_*.17,.13,H*.5)],.018,g2,8);vcyl(.055,.10,(hx,.15,H*.5),g,'y',18)
        for q in(-.32,0,.30): vcyl(.048,.035,(s_*(w-.18),.075,H*.5-.10+q),s,'y',18)
        for z in(.34,H-.42): cyl(.040,.20,(0,.0,z),g2,14)
    place(lambda:door_(-1),(-W/2,D/2-.02,z0+.01),rz=-38);place(lambda:door_(1),(W/2,D/2-.02,z0+.01),rz=6)
    lathe([(.36,0),(.38,.02),(.38,.11),(.35,.13),(.0,.13)],(.02,.02,z0+.05),k_,36);place(lambda:silh(GD('sl',(.95,.66,.17))),(.02,.03,z0+.17))
    lathe([(.0,0),(.30,0),(.33,.02),(.33,.04)],(.0,.0,z0+H-.09),mat('lp',color=(.95,.70,.25),rough=.4,emit=(1.0,.62,.18,1.5)),30)
    l=bpy.data.lights.new('in','POINT');l.energy=26;l.color=(1,.74,.36);l.shadow_soft_size=.18;o=bpy.data.objects.new('in',l);link(o);o.location=(.0,-.16,z0+H-.30)
    zt=z0+H-.05
    def tubeg(x,y,drop,ln,st):
        """st 0 온전 1 금이 가 기운다 2 떨어지는 중 3 바닥에 깨져 있다(윗마개와 끊긴 줄만 남음)"""
        r=.062;cx=GD('tcp',(.52,.35,.14))
        def body(broken=False):
            lathe([(.0,.0),(r*.6,.012),(r*.93,.045),(r,.09),(r,ln),(.0,ln)] if not broken else [(.0,.0),(r*.6,.012),(r*.93,.045),(r,.09),(r,ln*.42)],(0,0,-ln),gl,18);tube([(-r*.45,-r*.5,-ln+.06),(-r*.45,-r*.5,-.03 if not broken else -ln*.62)],.008,mat('hl',color=(.95,.97,1),rough=.3,emit=(.8,.88,.95,.55)),5)
            if not broken: lathe([(.0,.012),(r*.55,.02),(r*.84,.05),(r*.86,.09),(r*.86,ln*.45),(.0,ln*.45)],(0,0,-ln),liq,16)
        def cork(): cyl(r*1.22,.055,(0,0,-.02),cx,18)
        top=zt-drop
        if st<2:
            tube([(x,y,zt),(x,y,top)],.008,cx,6);place(lambda:(cork(),body()),(x,y,top),ry=0 if st==0 else 9)
        elif st==2: tube([(x,y,zt),(x+.012,y,zt-drop*.45)],.008,cx,6);place(lambda:(cork(),body()),(x+.02,y+.06,z0+.05+ln+.18),ry=-24,rx=10)
        else:
            tube([(x,y,zt),(x+.010,y,zt-drop*.4),(x+.035,y+.01,zt-drop*.55)],.008,cx,6,4);rs=np.random.RandomState(int(abs(x)*100)+3)
            place(lambda:(cork(),),(x+.10,y+.16,z0+.12),rx=80,rz=25);place(lambda:body(True),(x-.06,y+.10,z0+.05+r),rx=88,rz=rs.uniform(-60,60))
            for i in range(9):
                a=rs.uniform(0,6.28);d=rs.uniform(.06,.24);q=rs.uniform(.022,.045);prism([(q*math.cos(t+a)*rs.uniform(.6,1),q*math.sin(t+a)) for t in(0,2.0,4.1)],.008,(x+d*math.cos(a),min(y+.14+d*math.sin(a)*.7,D/2-.06),z0+.052),gl,.0)
    S=[(0,0,0),(1,0,1),(2,1,2),(3,3,3)][k]
    tubeg(-.52,.22,.26,.62,S[0]);tubeg(.44,.26,.66,.40,S[1]);tubeg(.66,-.02,.20,.62,S[2])
for k in range(4): J['c3_%d'%k]=lambda k=k:grp(lambda:vault(k))
# ---- C4 객차 지붕 무인 기관포탑 ---------------------------------------------------------------------
def turret(k,look=-30,turn=-62):
    """버려진 무인 기관포탑: 닳은 회색 쇠 몸통, 두 줄 포신, 붉은 조준 눈. 0 딴 데를 본다 → 1 영웅 쪽으로 돈다 → 2 돌던 축이 부러져 주저앉는다 → 3 금 간 채 멎는다"""
    s=mat('ts',color=(.175,.178,.180),rough=.55,metal=.42,noise=.4,nscale=7,grime=.6,edge=.75);s2=mat('ts2',color=(.115,.115,.120),rough=.5,metal=.45,noise=.4,nscale=9,grime=.6,edge=.7);on=k<2;e=mat('te',color=(.35,.012,.012),rough=.16,noise=0,grime=0,emit=(.80,.02,.015,.75)) if on else mat('te0',color=(.13,.030,.030),rough=.3,noise=.1,grime=.2);cr=mat('tcr',color=(.008,.008,.010),rough=1,noise=0,grime=0)
    def base():
        cyl(.60,.17,(0,0,.33),s,44,b=.022);cyl(.50,.05,(0,0,.29),s2,36)
    def leg3():
        for a in(90,205,-30):
            t=math.radians(a);c,sn=math.cos(t),math.sin(t);v=[(.36,.34),(.54,.34),(.86,.0),(.66,.0)];n=(-sn,c);P=[(r*c+q*.085*n[0],r*sn+q*.085*n[1],z) for q in(-1,1) for r,z in v];_f=[(0,1,2,3),(7,6,5,4)]+[(i,i+4,(i+1)%4+4,(i+1)%4) for i in range(4)];o=_mesh('lg',P,_f,s,False);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();bev(o,.014)
    def head():
        """원점 = 받침 윗면 가운데, 포신은 +x"""
        cyl(.34,.06,(0,0,0),s2,32,b=.01)
        q=rbox((-.06,0,.42),(.43,.37,.37),.035);cut=F(lambda p:(p[:,0]*.55+p[:,2]-.88)/1.14).fn;cut2=F(lambda p:(-p[:,0]*.35-p[:,2]*1.0-.03)/1.06).fn;cs=lambda sg:(lambda p:(sg*p[:,1]*.62+p[:,2]-.96)/1.18)
        f=F(lambda p:np.maximum.reduce([q(p),cut(p),cut2(p),cs(1)(p),cs(-1)(p)]));solid(f,(-.52,-.40,.03),(.40,.40,.82),.014,s,'hd',1)
        for y in(-1,1): box(.46,.075,.40,(-.09,y*.385,.22),s,.028)
        box(.20,.56,.32,(.42,0,.16),s2,.03)
        for y in(-.14,.14): tube([(.48,y,.32),(1.16,y,.32)],.072,s2,20);tube([(1.06,y,.32),(1.24,y,.32)],.094,s,20);vcyl(.050,.012,(1.245,y,.32),cr,'x',16);tube([(.50,y,.32),(.60,y,.32)],.092,s,20)
        solid(ell((.40,0,.57),(.085,.085,.085)),(.29,-.1,.46),(.5,.1,.68),.010,e,'eye',1);tube([(.375,.098*math.cos(a),.57+.098*math.sin(a)) for a in np.linspace(0,6.283,20)],.020,s2,8)
        if k>=2:
            rs=np.random.RandomState(3)
            def crack(P,w,nrm):
                for A,B in zip(P[:-1],P[1:]): tube([A,B],.01,cr,4,r_end=.007,flat=(w,.010))
                for q in P[1:-1:2]: d=rs.uniform(-.05,.05,3);d[nrm]=0;tube([q,tuple(np.array(q)+d)],.01,cr,4,flat=(w*.6,.010))
            crack([(.02,.424,.62),(-.03,.424,.55),(.015,.424,.49),(-.035,.424,.42),(-.005,.424,.36),(-.05,.424,.29),(-.03,.424,.22)],.012,1);crack([(-.035,.424,.42),(-.10,.424,.45),(-.15,.424,.41),(-.21,.424,.44)],.009,1)
            if k==3: crack([(-.10,.24,.792),(-.04,.15,.792),(-.09,.07,.792),(-.02,-.02,.792),(-.07,-.12,.792),(-.01,-.22,.792)],.016,2);crack([(-.02,-.02,.792),(.05,.02,.792),(.11,-.02,.792)],.012,2)
    leg3()
    if k<2: base();place(head,(0,0,.50),rz=[turn,look][0 if k==0 else 1]+(0 if k==0 else 60))
    else:
        t=8 if k==2 else 13;place(base,(0,0,-.02 if k==2 else -.05),ry=t,rz=0);place(head,(.06,0,.49 if k==2 else .44),ry=t+(7 if k==2 else 13),rz=30)
        rs=np.random.RandomState(7);st=mat('rb',color=(.15,.152,.155),rough=.8,metal=.1,noise=.4,edge=.7)
        for i in range(4 if k==2 else 8):
            a=rs.uniform(-.5,1.9);d=rs.uniform(.66,.80);r=rs.uniform(.040,.085);V=rs.normal(size=(9,3));V/=np.linalg.norm(V,axis=1)[:,None];K=np.hstack([V,r*rs.uniform(.6,1,(9,1))]);A=np.array((d*math.cos(a),d*math.sin(a),r*.45))
            solid(F(lambda p,A=A,K=K:np.maximum(np.max((p-A)@K[:,:3].T-K[:,3],1),-p[:,2])),A-r*1.2,A+r*1.2,.014,st,'rk',0)
def mounted(k,turn=-62):
    """쇠 깔판 위의 포탑: 객차 지붕에도 바닥에도 그대로 놓는다"""
    s=mat('pl',color=(.095,.097,.102),rough=.6,metal=.42,noise=.45,nscale=6,grime=.6,edge=.7);r=mat('pr',color=(.16,.095,.060),rough=.8,metal=.35,noise=.5,edge=.4)
    box(1.86,1.72,.07,(0,.14,.09),s,.010)
    for y in(-.66,.14,.94): box(1.90,.09,.10,(0,y,0),s,.010)
    for x in(-.62,-.31,0,.31,.62): box(.035,1.60,.014,(x,.14,.158),s,.004)
    for x in(-.84,.84):
        for y in(-.62,.90): vcyl(.045,.03,(x,y,.158),r,None,6)
    place(lambda:turret(k,turn=turn),(0,0,.165))
for k in range(4): J['c4_%d'%k]=lambda k=k:grp(lambda:mounted(k))
for n_,a_ in(('0b',-32),('0c',0)): J['c4_'+n_]=lambda a_=a_:grp(lambda:mounted(0,a_))   # 돌아가는 사이 칸
