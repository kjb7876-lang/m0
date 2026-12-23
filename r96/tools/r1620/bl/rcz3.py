# R-03 장 조형물 셋째 묶음: 맘몬의 금고(5) · 종이 왕(6)
from rcz2 import *
from rdz1 import tilt
from kit import F,bez,_mesh
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def face(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
LEAF=lambda n='lf',c=(.92,.57,.11):mat(n,color=c,rough=.34,metal=.40,noise=.45,nscale=11,grime=.45,edge=.5)
def bend(o,fn):
    me=o.data
    for v in me.vertices: v.co=Vector(fn(*v.co))
    me.update()
# ---- 5 맘몬의 금고 ---------------------------------------------------------------------------------
def vaultdoor(side=1):
    """승강장 문처럼 옆으로 벌어진 거대한 금고 문 한 짝: 두꺼운 황금 판, 층층 테두리, 빗장 봉, 반으로 갈린 큰 손잡이 바퀴. side = 갈라진 모서리 방향(+1 오른쪽). 앞 = +y"""
    g=GOLD('vd',(.78,.49,.12));g2=GOLD('vd2',(.50,.31,.08));s=STEEL('vs',(.40,.41,.43),.28);k=IRON('vk');d=C('vdk',(.012,.011,.011),.95,noise=0,grime=0);W=2.5;H=2.95
    box(W,.42,H,(0,0,.06),g2,.030)
    for i,(m,t) in enumerate(((g,.12),(g2,.28),(g,.44))): box(W-2*t,.055,H-2*t,(0,.205+.045*i,.06+t),m,.022)
    box(W+.20,.52,.10,(0,0,0),k,.012);box(W+.20,.50,.09,(0,0,H+.06),k,.012)
    for z in np.linspace(.42,H-.30,5): vcyl(.095,.40,(side*(W/2+.12),0,z),s,'x',20);vcyl(.13,.05,(side*(W/2+.015),0,z),g2,'x',20)
    for x in np.linspace(-W/2+.20,W/2-.20,6):
        for z in(.23,H-.11): solid(ell((x,.225,z),(.045,.030,.045)),(x-.06,.19,z-.06),(x+.06,.27,z+.06),.007,g,'rv',0)
    for z in np.linspace(.62,H-.52,4):
        for x in(-W/2+.20,W/2-.20): solid(ell((x,.225,z),(.045,.030,.045)),(x-.06,.19,z-.06),(x+.06,.27,z+.06),.007,g,'rv',0)
    # 갈라진 쪽 모서리에 걸친 반쪽 바퀴
    cx=side*(W/2-.02);cz=1.52;sg=-side
    for r,w,m in((.66,.050,s),(.20,.050,s)): tube([(cx+sg*r*math.sin(a),.40,cz+r*math.cos(a)) for a in np.linspace(0,math.pi,24)],w,m,10)
    for a in(20,65,115,160): t=math.radians(a);tube([(cx+sg*.18*math.sin(t),.40,cz+.18*math.cos(t)),(cx+sg*.84*math.sin(t),.40,cz+.84*math.cos(t))],.032,s,9);x,z=cx+sg*.86*math.sin(t),cz+.86*math.cos(t);solid(ell((x,.40,z),(.062,.055,.062)),(x-.08,.33,z-.08),(x+.08,.47,z+.08),.009,g,'kb',0)
    prism([(cx+sg*.13*math.sin(a),cz+.13*math.cos(a)) for a in np.linspace(0,math.pi,14)],.17,(0,.30,0),g,.0,axis='y')
    for q in range(3): vcyl(.075,.05,(-side*.52,.335,.72+.36*q),s,'y',20);vcyl(.020,.06,(-side*.52,.345,.72+.36*q),d,'y',10)
def gildman(kind=0):
    """부피를 빼앗겨 종잇장처럼 납작해진 사람: 구겨진 몸 위로 금박이 빈틈없이 덮였고, 가슴엔 이름 대신 역할이 찍혔다. 0 두 팔을 치켜든 돌보는 자 · 1 앞만 보고 달리는 자 · 2 기록하는 자"""
    g=LEAF('gm%d'%kind);g2=LEAF('gm2%d'%kind,(.56,.34,.08));p=C('gmp',(.68,.63,.50),.85,noise=.15);k=C('gmk',(.05,.04,.035),.8,noise=0,grime=0);b=IRON('gmb',(.10,.085,.06));rs=np.random.RandomState(kind+3);O=[]
    def limb(P,r0,r1=None): return cap(P[0],P[1],r0,r1 or r0)
    y=0
    if kind==0:
        q=ell((0,y,1.62),(.125,.10,.155)).u(cap((0,y,1.44),(0,y,1.50),.06),.03).u(rbox((0,y,1.12),(.19,.06,.30),.08),.06).u(cap((-.09,y,.84),(-.13,y,.10),.105,.060),.05).u(cap((.09,y,.84),(.14,y,.10),.105,.060),.05)
        for s in(-1,1): q=q.u(cap((s*.19,y,1.36),(s*.42,y,1.66),.070,.055),.04).u(cap((s*.42,y,1.66),(s*.36,y,2.04),.055,.045),.03).u(ell((s*.35,y,2.13),(.055,.05,.085)),.03).u(cap((s*.14,y,.10),(s*.20,y,.05),.06,.05),.03)
        top=2.25;tag=(0,1.16)
    if kind==1:
        q=ell((.20,y,1.58),(.120,.10,.150)).u(cap((.14,y,1.42),(.18,y,1.48),.06),.03).u(cap((.10,y,1.36),(-.06,y,.90),.17,.14),.05).u(cap((-.04,y,.88),(.36,y,.66),.115,.085),.05).u(cap((.36,y,.66),(.24,y,.16),.085,.055),.04).u(cap((-.06,y,.86),(-.34,y,.50),.115,.080),.05).u(cap((-.34,y,.50),(-.72,y,.62),.080,.052),.04).u(cap((.24,y,.14),(.38,y,.09),.055,.045),.03).u(cap((-.72,y,.62),(-.74,y,.76),.052,.04),.03)
        q=q.u(cap((.10,y,1.34),(.42,y,1.10),.070,.055),.04).u(cap((.42,y,1.10),(.66,y,1.30),.055,.045),.03).u(cap((.06,y,1.34),(-.32,y,1.22),.070,.055),.04).u(cap((-.32,y,1.22),(-.40,y,.94),.055,.045),.03);top=1.8;tag=(.03,1.12)
    if kind==2:
        q=ell((.06,y,1.50),(.125,.10,.150)).u(cap((.02,y,1.34),(.05,y,1.40),.06),.03).u(rbox((0,y,1.04),(.19,.06,.28),.08),.06).u(cap((-.09,y,.80),(-.12,y,.10),.105,.060),.05).u(cap((.09,y,.80),(.13,y,.10),.105,.060),.05).u(cap((-.17,y,1.24),(-.34,y,.98),.070,.055),.04).u(cap((-.34,y,.98),(.02,y,.86),.055,.045),.03).u(cap((.17,y,1.24),(.36,y,1.02),.070,.055),.04).u(cap((.36,y,1.02),(.28,y,1.26),.055,.040),.03);[None]
        for s in(-1,1): q=q.u(cap((s*.13,y,.10),(s*.20,y,.05),.06,.05),.03)
        top=1.7;tag=(0,1.08)
    # 납작하게: 앞뒤 2.6cm 만 남기고 자른다
    flat=q.disp(lambda p:.0045*np.sin(p[:,0]*31+p[:,2]*9)*np.sin(p[:,2]*19));o=solid(F(lambda p:np.maximum(flat(p) if callable(flat) else flat.f(p),np.abs(p[:,1])-.017)),(-.95,-.06,.0),(.85,.06,top+.05),.013,g,'gild',0)
    O=bpy.context.scene.objects[-1];f_=rs.uniform(-1,1,4);bend(O,lambda x,y_,z:(x,y_+.060*math.sin(z*3.1+f_[0]*3)+.045*math.sin(x*5.2+f_[1]*3)+.030*abs((z*2.3+x*1.7+f_[2])%1-.5),z))
    off=lambda x,z:.060*math.sin(z*3.1+f_[0]*3)+.045*math.sin(x*5.2+f_[1]*3)+.030*abs((z*2.3+x*1.7+f_[2])%1-.5)
    for i in range(5):                                                                                           # 구김 자국: 접힌 어두운 줄
        x=rs.uniform(-.07,.07);z=(.84,.90,.97,1.30,1.35)[i];a=rs.uniform(-.5,.5);l=rs.uniform(.05,.09);tube([(x+u*l*math.cos(a),off(x+u*l*math.cos(a),z+u*l*math.sin(a))+.024,z+u*l*math.sin(a)) for u in(-1,0,1)],.0055,g2,4)
    x,z=tag;box(.27,.014,.135,(x,off(x,z+.06)+.050,z),p,.004);[box(.19*q_,.006,.020,(x-.004*i,off(x,z+.06)+.060,z+.082-.040*i),k,.0) for i,q_ in enumerate((1,.7))]
    if kind==2:                                                                                                  # 눈앞에 떠오른 죄목 종이들
        for i in range(4): zz=1.30+.16*i;xx=.50+.06*(i%2);box(.23,.008,.30,(xx,.05-.03*i,zz-.10),p,.0);[box(.15,.004,.012,(xx,.062-.03*i,zz+.10-.045*r),C('gmr',(.50,.06,.045),.7,noise=0),.0) for r in range(4)]
    cyl(.30,.045,(0,0,0),b,26,b=.008);tube([(0,-.06,.04),(0,-.06,.92)],.017,b,7);tube([(-.10,-.05,.92),(.10,-.05,.92)],.013,b,6)
def raincoat():
    """낡은 노란 우비와 앞치마를 걸친 빈 껍데기: 납작한 금박 몸, 목둘레의 금빛 띠, 가슴을 뚫고 나온 유리관"""
    y_=C('ry',(.62,.46,.075),.42,nscale=7,noise=.35,grime=.45);y2=C('ry2',(.44,.32,.055),.45,nscale=7,noise=.3);ap=C('rap',(.50,.52,.50),.95,nscale=11,noise=.3,grime=.5);g=LEAF('rg');g2=LEAF('rg2',(.96,.64,.18));gl=mat('rgl',color=(.52,.64,.68),rough=.08,noise=.1,grime=0);lq=GLOW('rlq',(1.0,.66,.30),1.2);b=IRON('rb');k=C('rk',(.05,.04,.03),.8,noise=0,grime=0)
    cyl(.36,.05,(0,0,0),b,28,b=.008);tube([(0,-.08,.04),(0,-.08,1.3)],.020,b,7)
    for s in(-1,1): solid(rbox((s*.10,0,.36),(.060,.030,.36),.03),(s*.10-.09,-.05,-.0),(s*.10+.09,.05,.76),.012,g,'lg',1)
    # 우비: 아래로 퍼지는 판, 소매 둘, 뒤로 넘긴 모자
    body=cone(.50,1.46,.40,.20,sy=.42,wave=.035,n=9,seed=2);solid(body,(-.55,-.30,.48),(.55,.30,1.50),.014,y_,'coat',2)
    for s in(-1,1): solid(cap((s*.21,.02,1.38),(s*.40,.06,.98),.085,.080).u(cap((s*.40,.06,.98),(s*.36,.14,.72),.080,.092),.05),(s*.30-.26,-.12,.58),(s*.30+.26,.30,1.52),.013,y_,'slv',1);solid(ell((s*.355,.155,.62),(.045,.03,.075)),(s*.355-.07,.10,.53),(s*.355+.07,.21,.71),.009,g,'hd',0)
    solid(ell((0,.0,1.66),(.135,.12,.165)),(-.17,-.15,1.47),(.17,.15,1.85),.012,g,'fc',1);solid(ell((0,-.035,1.67),(.205,.185,.225)).cut(ell((0,.12,1.64),(.155,.19,.185)),.02),(-.25,-.25,1.42),(.25,.20,1.93),.012,y2,'hood',1)
    # 앞치마
    grid(lambda u,v:((u-.5)*(.30+.26*v),.155+.055*v+.014*math.sin(u*16)*v,1.22-.66*v),24,12,ap,.012,'apr');[tube([(s*.14,.155,1.21),(s*.15,.14,1.36),(s*.09,.06,1.48)],.012,ap,6,5) for s in(-1,1)];box(.24,.012,.13,(0,.215,.84),ap,.004);tube([(-.12,.226,.965),(.12,.226,.965)],.006,k,4)
    ring_=[(.150*math.cos(a),.02+.135*math.sin(a),1.485+.010*math.sin(a)) for a in np.linspace(0,6.283,28)];tube(ring_,.030,g2,9)
    tube([(.02,.15,1.18),(.03,.42,1.20),(.05,.72,.90),(.10,.95,.40),(.22,1.20,.05)],.040,gl,11,12);tube([(.02,.15,1.18),(.03,.42,1.20),(.05,.72,.90),(.10,.95,.40),(.22,1.20,.05)],.019,lq,7,12);tube([(.02,.17,1.18),(.02,.215,1.183)],.070,g2,14)
def breakfast():
    """일 년 뒤의 아침 식탁: 낮은 둥근 상, 탄 토스트 접시와 밥그릇, 김이 끊긴 찻잔. 유리관 끝이 접시마다 꽂혀 있다"""
    w=W1('bw',(.36,.23,.14));p=C('bp3',(.70,.70,.66),.35,noise=.12,grime=.12);b=C('bt',(.30,.16,.075),.9,nscale=20,noise=.5);bk=C('btk',(.045,.030,.024),.95,nscale=16,noise=.6);r=C('br3',(.74,.72,.66),.9,nscale=30,noise=.2);t=C('bte',(.28,.135,.05),.2,noise=.1);gl=mat('bgl',color=(.52,.64,.68),rough=.08,noise=.1,grime=0);lq=GLOW('blq',(1.0,.66,.30),1.2);c=C('bc',(.36,.12,.10),.95,nscale=9)
    cyl(.86,.055,(0,0,.44),w,40,b=.012);cyl(.80,.05,(0,0,.39),w,40);[tube([(.56*math.cos(a),.56*math.sin(a),.40),(.62*math.cos(a),.62*math.sin(a),.02)],.038,w,9,r_end=.028) for a in(.8,2.4,3.9,5.5)]
    for i,a in enumerate((.35,1.9,3.5,5.05)):
        x,y=.55*math.cos(a),.55*math.sin(a);lathe([(0,0),(.12,0),(.19,.022),(.185,.028),(.11,.010),(0,.010)],(x,y,.497),p,26)
        box(.19,.18,.030,(x-.012,y,.510),b,.012,rot=20*i);box(.15,.14,.004,(x-.012,y,.539),bk,.0,rot=20*i);box(.19,.18,.028,(x+.030,y+.016,.542),b,.012,rot=20*i+24);box(.16,.15,.004,(x+.030,y+.016,.569),bk,.0,rot=20*i+24)
        u=a+.42;X,Y=.34*math.cos(u),.34*math.sin(u);lathe([(0,0),(.050,0),(.052,.012),(.085,.055),(.092,.082),(.080,.080),(0,.070)],(X,Y,.497),p,22);(solid(ell((X,Y,.575),(.074,.074,.034)),(X-.09,Y-.09,.55),(X+.09,Y+.09,.62),.008,r,'rice',1) if i%2 else cyl(.076,.006,(X,Y,.566),t,20))
        o=a-.10;A=(x*1.02,y*1.02,.58);Bz=(.98*math.cos(o),.98*math.sin(o),.80);D=(1.16*math.cos(o-.08),1.16*math.sin(o-.08),.34);E=(1.30*math.cos(o-.16),1.30*math.sin(o-.16),.03);tube([A,Bz,D,E],.026,gl,9,12);tube([A,Bz,D,E],.012,lq,6,12);tube([A,(A[0]*1.03,A[1]*1.03,.62)],.040,GOLD('bgd'),10)
def emptychairs():
    """꾸밈없이 그린 빈 의자 두 개: 소박한 나무 의자가 나란히 비어 있고, 한 의자에 외투 하나가 걸렸다. 둘레의 금빛 장식 띠는 바닥에서 말려 올라왔다"""
    w=W1('ew',(.31,.195,.125));c=C('ec',(.11,.12,.14),.95,nscale=8);g=LEAF('eg');p=C('ep',(.40,.33,.20),.6)
    for i,(x,r) in enumerate(((-.42,8),(.42,-8))):
        with group() as gg:
            for a in(-.18,.18): box(.044,.044,.46,(a,.17,0),w,.008);box(.044,.044,1.02,(a,-.17,0),w,.008)
            box(.44,.42,.042,(0,0,.45),w,.014);[box(.34,.026,.075,(0,-.172,z),w,.010) for z in(.62,.78,.92)];[box(.33,.026,.028,(0,q*.17,.20),w,.005) for q in(-1,1)]
            if i==1: solid(rbox((0,-.185,.80),(.205,.036,.17),.03).u(cap((-.20,-.17,.90),(-.25,-.10,.50),.045,.040),.04).u(cap((.20,-.17,.90),(.25,-.10,.52),.045,.040),.04),(-.34,-.27,.40),(.34,-.02,1.02),.012,c,'coat',2)
        move(gg.objs,(x,0,0),r)
    for s in(-1,1): tube([(s*(1.02-.16*q/20-.10*math.sin(q*.6)),-.34+.055*q*.55,.02+.55*(q/20)**2) for q in range(21)],.020,g,8);tube([(s*(.90-.05*0)+s*(.03+.11*(1-t/20))*math.cos(t*.55),.28,.66+(.03+.11*(1-t/20))*math.sin(t*.55)) for t in range(21)],.018,g,8,r_end=.010)
def vaultcap():
    """대여금고 더미의 윗면: 리벳 박은 철판 뚜껑, 금빛 테, 가운데 손잡이 달린 둥근 점검 뚜껑"""
    s=STEEL('vcs',(.17,.165,.165),.5);s2=STEEL('vcs2',(.235,.225,.215),.5);g=GOLD('vcg',(.62,.40,.10));k=IRON('vck');box(3.04,3.04,.05,(0,0,0),s,.010)
    for x in(-1,0,1):
        for y in(-1,0,1): box(.92,.92,.035,(x*.985,y*.985,.045),s2,.014)
    for a in(-1,1): box(3.04,.075,.075,(0,a*1.48,.03),g,.010);box(.075,3.04,.075,(a*1.48,0,.03),g,.010)
    cyl(.40,.05,(0,0,.075),g,34,b=.010);cyl(.34,.04,(0,0,.115),s2,34,b=.008);tube([(-.18,0,.16),(-.14,0,.22),(.14,0,.22),(.18,0,.16)],.022,k,8,5)
    for x in(-1,1):
        for y in(-1,1): [solid(ell((x*.985+a*.38,y*.985+b*.38,.085),(.026,.026,.016)),(x*.985+a*.38-.035,y*.985+b*.38-.035,.06),(x*.985+a*.38+.035,y*.985+b*.38+.035,.11),.006,g,'rv',0) for a in(-1,1) for b in(-1,1)]
def goldbars():
    """영수증이 끼워진 금괴 무더기 셋: 낱개마다 사람의 재능 이름이 찍혔던 자리만 파여 있다"""
    g=GOLD('gbx',(.88,.56,.12));p=C('gbp',(.62,.59,.50),.9);k=C('gbk',(.20,.14,.05),.7);w=OLD('gbw',(.20,.15,.11));box(1.24,.80,.09,(0,0,0),w,.010)
    def bar(x,y,z,r):
        with group() as gg: prism([(-.105,0),(.105,0),(.080,.085),(-.080,.085)],.36,(0,-.18,0),g,.012,axis='y');box(.085,.20,.004,(0,0,.085),k,.0)
        move(gg.objs,(x,y,z),r)
    for l,(nx,ny) in enumerate(((5,2),(4,2),(2,1))):
        for i in range(nx):
            for j in range(ny): bar(-.46+.115*(5-nx)+.232*i,(-.19+.38*j) if ny==2 else 0,.09+.087*l,0)
    prism([(-.05,-.24),(.05,-.24),(.06,.20),(-.045,.22)],.006,(.02,.0,.355),p,.0,rot=14)
for a,q in(('n',0),('w',-90)):
    for n_,s_ in(('a',1),('b',-1)): J['rc_vaultdoor%s_%s'%(n_,a)]=(lambda s_=s_,q=q:move(grp(lambda:vaultdoor(s_)),(0,0,0),q,.86),{})
    for i in range(3): J['rc_gild%d_%s'%(i,a)]=(lambda i=i,q=q:move(grp(lambda:gildman(i)),(0,0,0),q,1.10),{})
both('rc_raincoat',raincoat,1.12);face('rc_breakfast',breakfast,-20,1.1);both('rc_emptychairs',emptychairs,1.05);both('rc_goldbars',goldbars);J['rc_vaultcap']=(lambda:move(grp(vaultcap),(0,0,0),0),{})
# ---- 6 종이 왕 -------------------------------------------------------------------------------------
def crumple(R,seed,at,m,sz=1.0,step=.022):
    """구겨진 종이 뭉치: 각진 면이 겹친 덩어리"""
    rs=np.random.RandomState(seed);V=[]
    for i in range(20): v=rs.normal(size=3);v/=np.linalg.norm(v);V.append((*v,R*rs.uniform(.62,1.0)))
    V=np.array(V);A=np.array(at)
    def f(p):
        q=(p-A)/np.array((1,1,sz));return np.max(q@V[:,:3].T-V[:,3],1)
    solid(F(f),tuple(A-R*1.3),tuple(A+R*1.3),step,m,'cr',0)
def paperthrone():
    """종이 왕의 옥좌: 구겨지고 겹겹이 접힌 판정문과 계약서로 쌓은 높은 자리. 팔걸이와 등받이도 접은 종이, 금박이 군데군데 붙었다. 앞 = +y"""
    ps=[C('pt%d'%i,c,.95,nscale=7,noise=.25,grime=.35) for i,c in enumerate(((.60,.56,.46),(.50,.465,.38),(.66,.62,.52)))];g=LEAF('ptg');r=C('ptr',(.48,.065,.05),.75,noise=.1);k=C('ptk',(.07,.06,.055),.85,noise=0,grime=0);rs=np.random.RandomState(12)
    def fold(w,d,h,at,n,m,rot=0,amp=.03):                                                                           # 아코디언으로 접은 종이 켜
        for i in range(n): z=at[2]+h*i/n;prism([(-w/2+rs.uniform(-amp,amp),-d/2+rs.uniform(-amp,amp)),(w/2+rs.uniform(-amp,amp),-d/2+rs.uniform(-amp,amp)),(w/2+rs.uniform(-amp,amp),d/2+rs.uniform(-amp,amp)),(-w/2+rs.uniform(-amp,amp),d/2+rs.uniform(-amp,amp))],h/n*.80,(at[0],at[1],z),ps[(i+m)%3],.004,rot=rot+rs.uniform(-2.5,2.5))
    fold(3.0,2.1,.30,(0,0,.0),5,0);fold(2.5,1.70,.30,(0,-.16,.30),5,1);fold(2.0,1.30,.28,(0,-.32,.60),5,2)
    fold(1.05,.86,.50,(0,-.34,.88),8,0,amp=.02)
    for s in(-1,1): fold(.30,.90,.86,(s*.68,-.34,.88),13,1,amp=.025);grid(lambda u,v,s=s:(s*(.68+(u-.5)*.40),-.34+(v-.5)*1.04,1.78+.05*math.sin(u*math.pi)+.03*math.sin(v*9)),8,16,ps[2],.020,'arm')
    # 부챗살로 접어 편 등받이
    n=17
    for i in range(n):
        a=math.radians(28+124*i/(n-1));b=math.radians(28+124*(i+1)/(n-1));L=1.95 if i%2==0 else 1.80;y=-.84-.06*(i%2);c=(0,1.42);P=[(.34*math.cos(a),1.42+.34*math.sin(a)*.6),(L*math.cos(a)*.78,1.42+L*math.sin(a)),(L*math.cos(b)*.78,1.42+L*math.sin(b)*(1.0)),(.34*math.cos(b),1.42+.34*math.sin(b)*.6)]
        if i<n-1: prism(P,.022,(0,y,0),ps[(i*2)%3],.0,axis='y');[tube([(P[0][0]+(P[1][0]-P[0][0])*t+.03,y+.028,P[0][1]+(P[1][1]-P[0][1])*t),(P[3][0]+(P[2][0]-P[3][0])*t-.03,y+.028,P[3][1]+(P[2][1]-P[3][1])*t)],.0065,k if i%3 else r,4) for t in(.35,.48,.61,.74)]
        if i%3==1 and i<n-1: prism([((1-t)*P[1][0]+t*P[2][0]+dx,(1-t)*P[1][1]+t*P[2][1]+dz) for t,dx,dz in((0,0,.01),(1,0,.01),(.9,-.02,-.22),(.35,.0,-.34),(.1,.02,-.16))],.010,(0,y+.026,0),g,.0,axis='y')
    fold(1.0,.16,1.0,(0,-.74,1.38),12,2,amp=.02)
    for i,(x,y,z,R) in enumerate(((-1.38,.70,.16,.24),(1.30,.78,.14,.21),(-1.02,.98,.11,.16),(1.62,.30,.12,.17),(.92,1.06,.09,.13))): crumple(R,20+i,(x,y,z),ps[i%3],.8)
    for x,y,z,ro in((-.95,.42,.61,12),(.80,.58,.61,-20),(.98,.88,.305,30)): prism([(-.17,-.12),(.15,-.14),(.18,.11),(-.12,.14)],.008,(x,y,z),g,.0,rot=ro)
def papercrown():
    """바닥에 떨어진 종이 왕관: 금박 입힌 두꺼운 종이띠를 접어 만들었고, 이음매가 풀려 안쪽 흰 종이가 보인다"""
    g=LEAF('pcg');p=C('pcp',(.62,.58,.48),.95,nscale=9);k=C('pck',(.10,.075,.05),.8);n=9;R=.36
    with group() as gg:
        for i in range(n*2):
            a=i*math.pi/n*.955;b=(i+1)*math.pi/n*.955;h0=.24 if i%2 else .46;h1=.46 if i%2 else .24;y0=R*(1.0+.02*(i%3));P=[(y0*math.cos(a),y0*math.sin(a)),(y0*math.cos(b),y0*math.sin(b))]
            for r_,m in((1.0,g),(.955,p)): _mesh('cw',[(P[0][0]*r_,P[0][1]*r_,0),(P[1][0]*r_,P[1][1]*r_,0),(P[1][0]*r_*1.05,P[1][1]*r_*1.05,h1),(P[0][0]*r_*1.05,P[0][1]*r_*1.05,h0)],[(0,1,2,3)],m,False)
        for z in(.05,.17): tube([(R*1.015*math.cos(a),R*1.015*math.sin(a),z) for a in np.linspace(0,2*math.pi*.955,36)],.010,k,5)
    tilt(gg.objs,'X',17);move(gg.objs,(0,.0,.115),25)
def tuberig():
    """부서진 천장 지지대: 총탄에 꺾인 철제 받침에서 유리관 다발이 깨지지 않은 채 늘어졌다. 아래 끝 = 0"""
    k=IRON('tk',(.085,.088,.10));s=STEEL('ts',(.36,.37,.39));gl=mat('tgl',color=(.50,.62,.66),rough=.08,noise=.1,grime=0,edge=.4);lq=GLOW('tlq',(1.0,.62,.24),1.05);g=GOLD('tg');H=2.3;rs=np.random.RandomState(3)
    for x0,x1,z0,z1 in((-1.15,-.12,H,H-.05),(1.15,.16,H,H-.42)): tube([(x0,0,z0),(x1,0,z1)],.050,k,10);[vcyl(.085,.03,(x0+(x1-x0)*t,.0,z0+(z1-z0)*t),s,'x',14) for t in(.25,.7)]
    for i in range(5): a=rs.uniform(0,6.28);tube([(-.12,0,H-.05),(-.12+.13*abs(math.cos(a)),.10*math.sin(a),H-.05+.14*math.cos(a*2))],.012,k,5,r_end=.002);tube([(.16,0,H-.42),(.16-.12*abs(math.cos(a)),.10*math.sin(a),H-.42+.12*math.sin(a*2))],.012,k,5,r_end=.002)
    for x in(-.92,.94): tube([(x,0,H),(x,0,H+.95)],.022,k,7)
    for i in range(8):
        t=i/7;x=-1.0+2.0*t;y=.10*(-1)**i;zz=H-.02-(.0 if x<0 else .30*(1-(x)/1.0));z1=rs.uniform(.02,.55) if i%3 else .0;e=(x*.62+rs.uniform(-.12,.12),y*1.8,z1);P=[(x,y*.4,zz+.06),(x*.98,y,zz-.35),(x*.80+rs.uniform(-.1,.1),y*1.5,(zz+z1)*.45),e];r=(.040,.032)[i%2];tube(P,r,gl,10,14);tube(P,r*.45,lq,6,14);vcyl(r*1.4,.07,(e[0],e[1],e[2]-.02 if e[2]>.03 else 0),g,'z',12)
def bigstamp():
    """허공에서 내려찍히다 멈춘 거대한 재주문 도장: 검은 자루, 놋 목, 붉은 인주가 묻은 네모난 밑면. 아래 끝 = 0"""
    w=mat('bsw',color=(.050,.040,.042),rough=.30,noise=.3,nscale=6,grime=.2,edge=.6);g=GOLD('bsg');r=C('bsr',(.52,.045,.035),.35,noise=.35,nscale=9,grime=.1);k=C('bsk',(.10,.018,.016),.6)
    box(1.10,.78,.10,(0,0,0),r,.012);box(1.16,.84,.22,(0,0,.09),w,.040);lathe([(.40,.31),(.42,.34),(.30,.42),(.17,.52),(.13,.66),(.17,.84),(.23,1.00),(.24,1.14),(.17,1.27),(.0,1.32)],mat=w,seg=30);[lathe([(a,z-.02),(a+.025,z),(a,z+.02)],mat=g,seg=30) for a,z in((.405,.335),(.150,.60))]
    box(.62,.020,.13,(0,.425,.135),g,.006);[tube([(x,.10*s+.0,.0),(x+.01,.10*s,-.0)],.02,r,6) for x in() for s in(1,)]
    for i in range(7): x=-.46+.155*i;L=(.10,.20,.06,.26,.09,.15,.05)[i];tube([(x,.392,.06),(x+.005,.400,.0),(x+.004,.398,-L)],.018,r,7,r_end=.010) if False else None
    for i in range(8): z=1.36+.10*i;tube([(.045*math.cos(b)*(1 if i%2 else .2),.045*math.cos(b)*(.2 if i%2 else 1),z+.064*math.sin(b)) for b in np.linspace(0,6.283,11)],.012,IRON('bsi',(.10,.085,.07)),6)
def gildshell(kind=0):
    """사람에게서 뜯겨 나온 금박 껍데기: 가슴과 팔의 모양만 남은 빈 겉껍질, 찢긴 안쪽에 눌러 쓴 붉은 판정문"""
    g=LEAF('sh%d'%kind);p=C('shp',(.56,.50,.40),.9,nscale=9);r=C('shr',(.55,.055,.04),.7,noise=.1);rs=np.random.RandomState(kind+5);T_=(.95,.72,1.15)[kind]
    def ed(a): return T_*(1+.10*math.sin(3*a+kind)+.07*math.sin(7*a)+.05*math.sin(13*a+1))
    def fn(u,v,k=1.0):
        a=math.radians(200)*(u-.5)+math.pi/2;z=v*ed(a)*(1.0+.0*u);rr=(.36,.30,.40)[kind]*(1-.18*(v-.5)**2*4*.5+.06*math.sin(a*5+v*4));return (rr*1.15*math.cos(a)*k,-rr*math.sin(a)*k+.16,z)
    grid(lambda u,v:fn(u,v,1.0),46,26,g,.010,'sh');grid(lambda u,v:fn(.02+.96*u,.015+.955*v,.955),46,26,p,.004,'in')
    for j in range(6):                                                                                            # 눌러 쓴 붉은 판정문: 낱말 길이가 다른 가로줄
        u0=.17
        while u0<.80:
            L=rs.uniform(.045,.13);v=.15+.115*j;q=[fn(min(.83,u0+L*k_/3),v+.006*math.sin(k_*3+j),.915) for k_ in range(4)];tube(q,.0105,r,4);u0+=L+.035
for a,q in(('n',0),('w',-90)):
    for i in range(3): J['rc_gildshell%d_%s'%(i,a)]=(lambda i=i,q=q:move(grp(lambda:gildshell(i)),(0,0,0),q,1.1),{})
both('rc_paperthrone',paperthrone,1.05);face('rc_papercrown',papercrown,-30,1.25);both('rc_tuberig',tuberig);face('rc_stamp',bigstamp,-20,1.15)
if __name__=='__main__':
    import jobs;jobs.run('rcz3',sys.argv[1:])
