# R3618 사몽역행 장면 소품 넷 더(Dots 참고 그림 C5~C8 을 보고 새로 지은 모형). 이미 놓여 있던 멈춘 소품과 바꿔 놓는다
import inspect,lib2
from sc17 import *
from kit import _mesh,F
from sc17 import place,GD,BK
import rfz1
J=JOBS={}
A2=lambda d:math.radians(d)
# ---- C5 천장 조명 틀(승전식) ------------------------------------------------------------------------
def rig(tilt,cut,lit,sway=0,last=0):
    """네모 쇠틀에 스포트라이트 넷. 왼쪽 줄 고리를 축으로 tilt 도 기운다. lit = 켜진 등 번호들, last = 오른쪽 끝 등이 돌아간 각"""
    k=mat('rgk',color=(.115,.112,.112),rough=.55,metal=.45,noise=.45,nscale=8,grime=.7,edge=.65);r=mat('rgr',color=(.17,.105,.070),rough=.85,metal=.2,noise=.5,edge=.3);h=mat('rgh',color=(.135,.135,.142),rough=.42,metal=.5,noise=.35,nscale=9,grime=.55,edge=.7);c=mat('rgc',color=(.040,.036,.034),rough=.9,noise=.4,nscale=30)
    on=mat('rgl',color=(1.0,.66,.30),rough=.6,emit=(1.0,.58,.22,1.0));off=mat('rgo',color=(.26,.235,.19),rough=.22,noise=.2,grime=.3);L=2.70;H=.32;D=.17;hx=1.10
    with group() as g:
        for y in(-D,D):
            for z in(0,H): box(L,.050,.050,(0,y,z-.025),k,.006)
        for x in(-L/2+.025,L/2-.025):
            for y in(-D,D): box(.050,.050,H,(x,y,0),k,.006)
            for z in(0,H): box(.050,2*D,.050,(x,0,z-.025),k,.006)
        n=8
        for i in range(n):
            x0=-L/2+.03+i*(L-.06)/n;x1=x0+(L-.06)/n
            for y in(-D,D): tube([(x0,y,H*(i%2)),(x1,y,H*(1-i%2))],.017,k,6)
            tube([(x0,-D if i%2 else D,H),(x1,D if i%2 else -D,H)],.013,k,6)
        for i in range(5):
            x=-L/2+.08+i*(L-.16)/4
            for z in(0,H): vcyl(.020,.016,(x,D+.030,z),r,None,8) if False else solid(ell((x,D+.026,z),(.020,.012,.020)),(x-.03,D,z-.03),(x+.03,D+.05,z+.03),.007,r,'rv',0)
        for s in(-1,1): tube([(s*hx+.085*math.cos(a),0,H+.055+.085*math.sin(a)) for a in np.linspace(0,6.283,17)],.020,k,8)
        for j,x in enumerate((-1.02,-.34,.34,1.02)):
            def lamp():
                lathe([(.0,.0),(.105,.0),(.125,-.03),(.130,-.10),(.140,-.12),(.185,-.40),(.200,-.405),(.200,-.45),(.180,-.45),(.170,-.42)],(0,0,.05),h,30);lathe([(.0,.0),(.172,.0),(.172,.012),(.0,.012)],(0,0,-.375),on if j in lit else off,30)
                ring(.150,-.075,.012,k)
            a=last if j==3 else (4,-3,3,0)[j];fw=(66 if last>20 and j==3 else 52) if j in lit else (10,6,12,8)[j]+(24 if j==3 and last>20 else 0)
            tube([(x-.23,0,-.36),(x-.23,0,-.08),(x+.23,0,-.08),(x+.23,0,-.36)],.020,k,8);cyl(.035,.09,(x,0,-.085),k,14)
            for s in(-1,1): vcyl(.040,.06,(x+s*.215,.0,-.36),k,'x',14)
            place(lamp,(x,0,-.30),rx=-fw,ry=-a)
    P=Vector((-hx,0,H+.14));T=Matrix.Translation((sway,0,2.62))@Matrix.Translation(P)@Matrix.Rotation(A2(tilt),4,'Y')@Matrix.Translation(-P)
    for o in g.objs:o.matrix_world=T@o.matrix_world
    pl=T@P;pr=T@Vector((hx,0,H+.14));top=6.95
    def rope(Q,r_end=None):
        Q=bez(Q,14) if len(Q)>2 else Q;tube([tuple(q) for q in Q],.021,c,8,r_end=r_end)
    rope([tuple(pl),(-hx,0,top)]);cyl(.034,.08,(pl[0],-pl[1],pl[2]+.03),k,12)
    if not cut: rope([tuple(pr),(hx,0,top)]);cyl(.034,.08,(pr[0],-pr[1],pr[2]+.03),k,12)
    else:
        e={1:[(hx,0,top),(hx-.02,0,4.60),(hx+.10,.02,4.25),(hx-.04,.02,4.02)],2:[(hx,0,top),(hx-.10,0,4.55),(hx-.16,.02,4.20),(hx+.02,.02,3.92)],3:[(hx,0,top),(hx+.01,0,4.55),(hx+.05,.02,4.22),(hx+.16,.02,3.90)]}[cut];e=[e[0],(e[0][0],0,6.2),((e[0][0]*3+e[1][0])/4,0,5.35)]+e[1:];rope(e)
        q=e[-1]
        for a in(-34,-8,20): tube([q,(q[0]+.10*math.sin(A2(a+20)),q[1],q[2]-.11*math.cos(A2(a)))],.007,c,5)
        cyl(.034,.08,(pr[0],-pr[1],pr[2]+.02),k,12);tube([(pr[0],-pr[1],pr[2]+.10),(pr[0]+.03,-pr[1],pr[2]+.20)],.016,c,6)
RIG={'0':dict(tilt=0,cut=0,lit=(1,)),'1':dict(tilt=1.6,cut=0,lit=(1,),last=0),'2':dict(tilt=19,cut=1,lit=(),last=-14,sway=.03),'2b':dict(tilt=7,cut=2,lit=(3,),last=36,sway=-.03),'3':dict(tilt=11.5,cut=3,lit=(3,),last=54)}
for n,a in RIG.items(): J['c5_'+n]=lambda a=a:grp(lambda:rig(**a))
# ---- C6 밥그릇 놓인 작은 식탁과 손님 의자(그림을 그리지 않을 권리) ---------------------------------------------
def guest(k):
    """회초리 없는 식탁. 0 빈 의자와 밥그릇 → 식탁보가 펴지고 등받이를 따라 무명실이 붙으며 손님 자리가 그려진다"""
    w=W1('gw',(.40,.215,.135));w2=W1('gw2',(.33,.215,.130));ce=mat('ce',color=(.74,.69,.58),rough=.30,noise=.16,nscale=9,grime=.30);ri=mat('ri',color=(.60,.57,.48),rough=.85,noise=.12,grime=.15);cl=C('gcl',(.44,.40,.31),.95,nscale=26,noise=.16,grime=.15);st=C('gst',(.62,.33,.10),.9,noise=.1,grime=0);t=C('gth',(.62,.58,.48),.95,noise=.08,grime=0)
    def table():
        W,D,Z=.92,.70,.54
        for i in range(4): box(W-.004*i,D/4-.006,.050,(0,-D/2+D/8+i*D/4,Z),w2,.010)
        box(W-.14,.035,.075,(0,D/2-.08,Z-.075),w2,.006);box(W-.14,.035,.075,(0,-D/2+.08,Z-.075),w2,.006)
        for s in(-1,1): box(.035,D-.14,.075,(s*(W/2-.08),0,Z-.075),w2,.006)
        for x in(-1,1):
            for y in(-1,1): box(.070,.070,Z,(x*(W/2-.075),y*(D/2-.075),0),w2,.010)
        box(W-.16,.035,.045,(0,D/2-.075,.17),w2,.006);box(W-.16,.035,.045,(0,-D/2+.075,.17),w2,.006)
        for s in(-1,1): box(.035,D-.16,.045,(s*(W/2-.075),0,.22),w2,.006)
        z=Z+.052;bx,by=(-.22,-.10)
        lathe([(.0,.0),(.060,.0),(.062,.018),(.052,.024),(.100,.050),(.140,.105),(.152,.150),(.144,.150),(.130,.108),(.0,.075)],(bx,by,z),ce,34)
        rs=np.random.RandomState(5);solid(ell((bx,by,z+.135),(.132,.132,.070)),(bx-.15,by-.15,z+.10),(bx+.15,by+.15,z+.22),.010,ri,'rc',1)
        for i in range(90):
            a=rs.uniform(0,6.283);r=.125*math.sqrt(rs.uniform(0,1));h=z+.135+.068*math.sqrt(max(0,1-(r/.132)**2));b=rs.uniform(0,3.14);tube([(bx+r*math.cos(a)-.010*math.cos(b),by+r*math.sin(a)-.010*math.sin(b),h),(bx+r*math.cos(a)+.010*math.cos(b),by+r*math.sin(a)+.010*math.sin(b),h+.002)],.0062,ri,5)
        if k:
            f=(0,.40,.74,1)[k];X0,X1=.0,.42;Y0,Y1=-.22,.26   # 식탁보: 뒤에서 앞으로 펴진다
            Yf=Y0+(Y1-Y0)*f;grid(lambda u,v:(X0+(X1-X0)*u+.006*math.sin(v*17),Y0+(Yf-Y0)*v+.005*math.sin(u*19),z+.006+.003*math.sin(u*9+v*7)),20,20,cl,.008,'mat')
            if k<3: tube([(X0+.005,Yf,z+.026),(X1-.005,Yf,z+.026)],.022 if k==1 else .015,cl,10)
            if k==3:
                q=[(X0+.055,Y0+.055),(X1-.055,Y0+.055),(X1-.055,Y1-.055),(X0+.055,Y1-.055),(X0+.055,Y0+.055)];tube([(x,y,z+.018) for x,y in q],.0065,st,6)
                for x,y in q[:4]:
                    for a in(0,2.1,4.2): tube([(x+.020*math.cos(a)+.018*math.cos(u),y+.020*math.sin(a)+.018*math.sin(u),z+.019) for u in np.linspace(0,6.283,9)],.005,st,5)
    def chair():
        box(.52,.48,.045,(0,0,.46),w,.014);box(.42,.030,.055,(0,.20,.405),w,.006);box(.42,.030,.055,(0,-.20,.405),w,.006);[box(.030,.36,.055,(s*.21,0,.405),w,.006) for s in(-1,1)]
        for x in(-.215,.215):
            box(.056,.056,.46,(x,.190,0),w,.010);box(.056,.056,.46,(x,-.195,0),w,.010)
            tube([(x,-.200,.44),(x,-.210,.80),(x*.98,-.262,1.20)],.030,w,12,6)
        for z in(.68,.88,1.08): grid(lambda u,v,z=z:(-.205+.41*u,-.212-(z-.66)*.11-.024*math.sin(math.pi*u),z+.085*(v-.5)+.012*math.sin(math.pi*u)),14,4,w,.024,'slat')
        P=[(-.215,-.166,.50),(-.215,-.172,.80),(-.212,-.210,1.06),(-.185,-.226,1.125),(-.09,-.238,1.150),(0,-.243,1.158),(.09,-.238,1.150),(.185,-.226,1.125),(.212,-.210,1.06),(.215,-.172,.80),(.215,-.166,.50)]
        if k: tube([tuple(p) for p in bez(P,8)][:int((.30,.66,1)[k-1]*len(bez(P,8)))],.0100,t,7)
    move(grp(table),(-.50,.10,0),0);move(grp(chair),(.33,-.04,0),0)
for k in range(4): J['c6_%d'%k]=lambda k=k:move(grp(lambda:guest(k)),(0,0,0),-45)
# ---- C7 회전 기둥과 태엽 고리(겹친 밤의 전장) ----------------------------------------------------------
def pillar(a,broken=0,spark=0):
    """황동 돔과 받침, 검은 세로살, 톱니 돋은 태엽 고리 셋. a 도 돌아간다. broken: 맨 위 고리가 끊겨 처진다"""
    b=GD('pb',(.47,.32,.125));b2=GD('pb2',(.30,.20,.080));k=mat('pk',color=(.052,.050,.058),rough=.34,metal=.55,noise=.3,nscale=9,grime=.45,edge=.75);x_=mat('px',color=(.40,.38,.37),rough=.4,metal=.4,noise=.2,edge=.3)
    lathe([(.66,0),(.68,.03),(.68,.13),(.64,.17),(.58,.18),(.575,.25),(.53,.29),(.47,.31),(.46,.36)],(0,0,0),b,48);lathe([(.385,.30),(.385,2.46)],(0,0,0),b2,44)
    lathe([(.47,2.42),(.52,2.45),(.52,2.55),(.47,2.58),(.455,2.60),(.43,2.72),(.36,2.83),(.25,2.92),(.12,2.965),(.0,2.975)],(0,0,0),b,48);ring(.44,2.40,.022,k);ring(.44,.38,.022,k)
    def turn():
        for i in range(8):
            q=i*math.pi/4;place(lambda:box(.060,.070,2.02,(0,0,0),k,.008),(.425*math.cos(q),.425*math.sin(q),.38),rz=math.degrees(q))
            if i%4==0: place(lambda:box(.030,.050,1.90,(0,0,0),b,.004),(.462*math.cos(q),.462*math.sin(q),.44),rz=math.degrees(q))   # 두 살에만 황동 띠: 도는 것이 읽히게
        def gear(z,gap=None,arc=None,at=(0,0,0),rx=0,ry=0,n=12):
            def f():
                R=.600;lo,hi=arc if arc else (0,360);A=np.linspace(A2(lo),A2(hi),max(8,int((hi-lo)/6)));H=.055
                for y0 in(0,):
                    V=[];Fc=[]
                    for q in A:
                        for r_,z_ in((R-.045,-H),(R+.045,-H),(R+.045,H),(R-.045,H)): V.append((r_*math.cos(q),r_*math.sin(q),z_))
                    for i in range(len(A)-1):
                        for j in range(4): Fc.append((i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4))
                    if arc: Fc+=[(0,1,2,3),((len(A)-1)*4+3,(len(A)-1)*4+2,(len(A)-1)*4+1,(len(A)-1)*4)]
                    o=_mesh('gr',V,Fc,k,False);bm=bmesh.new();bm.from_mesh(o.data)
                    if not arc: bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005)
                    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();bev(o,.010)
                for i in range(n):
                    q=360/n*i+10
                    if arc and not(lo+4<=q<=hi-4) and not(lo+4<=q+360<=hi-4):continue
                    place(lambda:box(.085,.085,.085,(0,0,-.0425),k,.008),(.680*math.cos(A2(q)),.680*math.sin(A2(q)),0),rz=q)
                if arc:
                    for e in(lo,hi): place(lambda:box(.075,.022,.090,(0,0,-.045),x_,.004,tilt=(12,18)),(R*math.cos(A2(e)),R*math.sin(A2(e)),0),rz=e)
            place(f,(at[0],at[1],z),rx=rx,ry=ry)
        gear(.86);gear(1.42)
        if not broken: gear(1.98)
        return gear
    G=[None]
    def T(): G[0]=turn()
    place(T,(0,0,0),rz=a)
    if broken:
        c=45   # 화면 앞쪽(+x+y)이 끊긴 자리
        G[0](1.98,arc=(c+28,c+178),rx=0,ry=(0,-5,-9)[broken],at=(-.02,.05,0));G[0](1.98,arc=(c-178,c-28),rx=(0,5,13)[broken],at=(.05,-.02,0))
        if broken==2:
            rs=np.random.RandomState(8)
            for i in range(5): q=A2(c+rs.uniform(-46,46));d=rs.uniform(.80,1.0);place(lambda:box(.10,.065,.055,(0,0,0),k,.008),(d*math.cos(q),d*math.sin(q),.0),rz=rs.uniform(0,180))
for n,a in {'0':(0,),'0b':(14,),'0c':(28,),'1':(42,),'2':(47,1),'3':(47,2)}.items(): J['c7_'+n]=lambda a=a:grp(lambda:pillar(*a))
# ---- C8 나무뿌리 틈에 맞춰지는 식탁 그림(처음의 정원) ---------------------------------------------------------
_s=inspect.getsource(lib2.stump);_ns=dict(vars(lib2));exec(_s[:_s.index('    # 뿌리 틈')].replace('def stump','def stump0'),_ns)
J['stump0']=lambda:grp(_ns['stump0'])   # 그림이 기대 있지 않은 밑동(그림은 따로 움직인다)
def picture(k):
    """도겸의 식탁 그림. 0 뿌리 앞 바닥에 놓였다 → 일어나 → 뿌리 틈에 기대 문 윤곽이 포개지고, 무명실 문이 은은히 밝아지며 손잡이가 잡힌다"""
    pg=C('draw',(.42,.38,.295),.95,noise=.20,nscale=7,grime=.35);ln=C('dl',(.15,.12,.11),.9,noise=0,grime=0);th=mat('wthr',color=(.84,.81,.74),rough=.9) if k<3 else mat('wthr2',color=(.88,.72,.44),rough=.8,emit=(1.0,.62,.24,.16));hd=GD('hdl',(.55,.38,.15));dk=mat('dkd',color=(.020,.014,.012),rough=1,noise=0,grime=0)
    def sheet():
        lib2.paperq(1.30,1.02,(0,0,0),pg);y=.032;q=lambda P,r=.0125,m=ln: tube([(x,y,z) for x,z in P],r,m,6)
        q([(-.54,.40),(-.06,.40),(-.02,.30),(-.58,.30),(-.54,.40)]);[q([(x,.30),(x,.10)]) for x in(-.55,-.06)];[q([(x,.38),(x,.20)],.009) for x in(-.44,-.16)]
        for x in(-.40,-.20): q([(x-.065,.455),(x-.040,.395),(x+.040,.395),(x+.065,.455),(x-.065,.455)],.010);q([(x-.05,.462),(x-.02,.492),(x+.02,.492),(x+.05,.462)],.008)
        d=[(.10,.20),(.10,.86),(.50,.86),(.50,.20),(.10,.20)]
        if k==3: prism([(.125,.225),(.475,.225),(.475,.835),(.125,.835)],.010,(0,.024,0),mat('dkd2',color=(.24,.18,.12),rough=.95,noise=.3,grime=.3),.0,axis='y');prism([(.112,.215),(.140,.215),(.140,.845),(.112,.845)],.012,(0,.028,0),mat('lt',color=(.90,.62,.28),rough=.6,emit=(1.0,.60,.22,.5)),.0,axis='y')
        tube([(x,.038,z) for x,z in d],.018,th,6)
        for z in np.arange(.27,.84,.095): tube([(.075,.042,z),(.125,.046,z+.02)],.010,th,5);tube([(.475,.042,z+.02),(.525,.046,z)],.010,th,5)
        if k==3: solid(ell((.43,.065,.52),(.034,.030,.034)),(.38,.01,.47),(.48,.12,.57),.008,hd,'dk',1);cyl(.016,.05,(.43,.05,.52),hd,10,axis='y')
    f=1/math.sqrt(2)
    r,tx,ty,z,rz={'0':(3.10,-84,0,.03,-20),'1':(3.00,-58,-4,.04,-31),'2':(2.86,-34,-13,.08,-41),'3':(2.74,-17,-8,.06,-45)}[str(k)]
    with group() as g:sheet()
    # 뒤로 눕힘(+x 축) · 기울임, 그다음 화면을 보게 돌린다. 원점 = 맞춰진 자리의 바닥
    for o in g.objs:o.matrix_world=Matrix.Rotation(A2(tx),4,'X')@Matrix.Rotation(A2(ty),4,'Y')@o.matrix_world
    move(g.objs,((r-2.44)*f,(r-2.44)*f,z),rz)
for k in range(4): J['c8_%d'%k]=lambda k=k:grp(lambda:picture(k))
