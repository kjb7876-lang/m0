# 사몽 광장·길 조형물: S-03 도장 마당(B)·입장 통로(D)·단풍 수련 길(G) · S03-2 관객 흔적
from s3y3 import *
from s1e import root
from kit import _mesh
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def one(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
WD=lambda n='dw1',c=(.200,.140,.095):mat(n,color=c,rough=.92,noise=.45,nscale=7,grime=.6,edge=.45)
WD2=lambda n='dw2',c=(.115,.080,.058):mat(n,color=c,rough=.92,noise=.45,nscale=7,grime=.6,edge=.45)
ROPE=lambda n='drp',c=(.300,.245,.160):mat(n,color=c,rough=.96,noise=.35,nscale=16,grime=.35,edge=.4)
WHT=lambda n='dwh',c=(.52,.51,.48):mat(n,color=c,rough=.95,noise=.14,nscale=12,grime=.18,edge=.35)
KN=lambda n='dkn',c=(.050,.052,.060):mat(n,color=c,rough=.5,metal=.35,noise=.35,nscale=9,grime=.4,edge=.6)
DK=lambda n='ddk',c=(.014,.014,.018):C(n,c,.9,noise=.2)
RD=lambda n='drd',c=(.150,.026,.032):C(n,c,.92,noise=.3,nscale=9,edge=.35)
STO=lambda n='dst',c=(.205,.205,.210):mat(n,color=c,rough=.95,noise=.5,nscale=6,grime=.7,edge=.4)
def pose(g,*Ms):
    M=Matrix.Identity(4)
    for m in Ms:M=M@m
    for o in g.objs:o.matrix_world=M@o.matrix_world
R_=lambda d,a:Matrix.Rotation(math.radians(d),4,a)
T_=lambda x,y,z:Matrix.Translation((x,-y,z))
def wrap(r,z0,z1,m,w=.017,x=0,y=0,step=1.75):
    n=max(2,int((z1-z0)/(w*step)));tube([(x+r*math.cos(a),y+r*math.sin(a),z0+(z1-z0)*a/(6.2832*n)) for a in np.linspace(0,6.2832*n,n*14)],w,m,6)
def arcseg(R0,R1,a0,a1,d,at,m,teeth=0,b=.012):
    """고리 조각(세워진 판): 안지름 R0 바깥 R1, 각도 a0~a1도. teeth 는 바깥 톱니 수(한 바퀴 기준)"""
    A=np.linspace(math.radians(a0),math.radians(a1),max(8,int((a1-a0)/3)));P=[(R0*math.cos(a),R0*math.sin(a)) for a in A[::-1]]
    if not teeth: P=[(R1*math.cos(a),R1*math.sin(a)) for a in A]+P
    else:
        Q=[];p=2*math.pi/teeth;k0=int(math.ceil(A[0]/p));Q.append((A[0],R1-.09))
        for k in range(k0,int(A[-1]/p)+1):
            for t,r in((-.30,R1-.09),(-.20,R1),(.20,R1),(.30,R1-.09)):
                q=(k+t)*p
                if A[0]<q<A[-1]:Q.append((q,r))
        Q.append((A[-1],R1-.09));P=[(r*math.cos(a),r*math.sin(a)) for a,r in Q]+P
    prism([(at[0]+x,at[2]+z) for x,z in P],d,(0,at[1],0),m,b,axis='y')
def cutring():
    """부러진 검은 고리: 사람 키 두 배의 톱니 테가 한 군데 뚝 끊겼다. 끊긴 두 단면만 희게 빛나고, 떨어져 나온 토막은 발치에 누웠다"""
    k=KN('ck1',(.030,.030,.037));k2=KN('ck2',(.066,.066,.078));w=GLOW('ck3',(.80,.88,1.0),1.0);s=STO();R=1.62;Z=1.88
    box(2.5,1.10,.16,(0,0,0),s,.03);box(1.7,.74,.18,(0,0,.16),STO('ck4',(.150,.150,.157)),.03)
    with group() as g:
        arcseg(R-.24,R+.17,82,395,.34,(0,.17,Z),k,26);arcseg(R-.15,R+.02,82,395,.44,(0,.22,Z),k2)
        [cyl(.035,.03,((R-.065)*math.cos(a),.235,Z+(R-.065)*math.sin(a)),k,12,axis='y') for a in np.radians(np.arange(92,392,20))]
        for a in(82.0,395.0):                                       # 끊긴 단면: 고르지 않은 흰 빛
            with group() as h: prism([(R-.225,-.045),(R-.12,-.10),(R-.02,-.035),(R+.09,-.085),(R+.135,-.02),(R+.10,.055),(R+.0,.02),(R-.12,.06),(R-.22,.03)],.36,(0,.18,0),w,.006,axis='y')
            pose(h,T_(0,0,Z),R_(-a,'Y'))
        [tube([((R-.24)*math.cos(math.radians(a)),0,Z+(R-.24)*math.sin(math.radians(a))),((R-.24)*math.cos(math.radians(a))+.02,.03,Z+(R-.24)*math.sin(math.radians(a))-l*.6),((R-.24)*math.cos(math.radians(a))+.06*(-1)**i,.05,Z+(R-.24)*math.sin(math.radians(a))-l)],.011,DK(),5,6,r_end=.005) for i,(a,l) in enumerate(((100,.8),(112,1.25),(124,.55),(136,.95),(148,.40)))]
    pose(g,R_(-2,'Y'))
    [box(.30,.62,.46,(x,0,.30),k2,.03) for x in(-.62,.62)]
    with group() as g: arcseg(R-.24,R+.17,-24,20,.32,(-R,.16,0),k,26);arcseg(R-.15,R+.02,-24,20,.42,(-R,.21,0),k2)
    pose(g,T_(1.35,1.05,.20),R_(-42,'Z'),R_(80,'X'))
def post(k=0):
    """수련 기둥: 0 새끼줄을 촘촘히 감은 말뚝 1 세로로 쩍 갈라진 것 2 팔 셋이 달린 목인 3 붕대를 덧감고 기운 것"""
    w=WD('pw%d'%k,((.200,.140,.095),(.150,.112,.085),(.215,.145,.092),(.165,.120,.088))[k]);d=WD2();r=ROPE();s=STO();i=KN()
    lathe([(.42,0),(.44,.05),(.36,.13),(.22,.17),(0,.17)],(0,0,0),s,28)
    with group() as g:
        if k!=1: tube([(0,0,.05),(.005,0,1.0),(0,0,2.02)],.155,w,20,r_end=.135);cyl(.142,.05,(0,0,2.02),d,20,r2=.115)
        if k==0: wrap(.160,1.02,1.72,r,.021);wrap(.170,.42,.66,r,.021);tube([(.15,.08,1.04),(.23,.13,.90),(.21,.15,.70),(.25,.16,.55)],.017,r,6,6)
        elif k==1:
            f=cap((0,0,.05),(0,0,2.0),.165,.145);dv=lambda p:.022*np.sin(p[:,2]*5+p[:,0]*9)
            cr=F(lambda p:np.maximum(np.maximum(np.abs(p[:,0]-.022*np.sin(p[:,2]*7)-.012*np.sin(p[:,2]*19))-.065*np.clip((p[:,2]-.55)/1.4,0,1),.55-p[:,2]),-.09-p[:,1]));solid(f.cut(cr),(-.2,-.2,.02),(.2,.2,2.18),.011,w,'sp',1)
            wrap(.168,.38,.56,r,.020);[prism([(0,0),(.05,.02),(.32,.0),(.05,-.02)],.025,(.24+.12*q,.30-.2*q,0),w,.004,rot=35+80*q) for q in range(3)]
        elif k==2:
            for z,a in((1.62,-28),(1.62,28),(1.18,0)):
                A=math.radians(90+a);tube([(0,0,z),(.33*math.cos(A),.33*math.sin(A),z+.01),(.62*math.cos(A),.62*math.sin(A),z+.02)],.046,d,10,r_end=.030)
            tube([(0,.05,.62),(0,.34,.56),(0,.50,.30)],.052,d,10,4,r_end=.034);[tube([(.160*math.cos(a),.160*math.sin(a),z) for a in np.linspace(0,6.283,25)],.016,i,6) for z in(.40,.95,1.42,1.84)]
        else:
            wrap(.165,.95,1.62,WHT(),.034,step=1.35);solid(ell((.05,.155,1.28),(.11,.04,.13)),(-.1,.08,1.1),(.2,.22,1.46),.012,C('pbl',(.120,.052,.050),.95),'st',1);tube([(.14,.10,.98),(.24,.16,.80),(.20,.20,.55),(.27,.20,.30)],.024,WHT(),6,7,flat=(.034,.008))
    if k in(1,3): pose(g,R_((0,-4,0,7)[k],'Y'),R_((0,2,0,3)[k],'X'))
def waterjar():
    """물독과 바가지: 수련 뒤 마시던 물. 뚜껑은 옆에 기대 세웠다"""
    c=mat('jr',color=(.120,.070,.046),rough=.30,noise=.35,nscale=5,grime=.4,edge=.6);w=mat('jw',color=(.070,.095,.115),rough=.08);b=ROPE('jb',(.36,.24,.12));lathe([(.0,0),(.27,0),(.36,.14),(.45,.40),(.44,.62),(.34,.80),(.32,.86),(.38,.90),(.37,.94),(.29,.92),(.28,.84)],(0,0,0),c,44);cyl(.30,.01,(0,0,.82),w,32)
    solid(ell((.06,.06,.90),(.15,.14,.09)).cut(ell((.06,.06,.95),(.12,.11,.10)),.01),(-.12,-.1,.78),(.24,.22,.945),.010,b,'gd',1);tube([(.17,.12,.92),(.36,.25,1.02)],.020,b,8,3)
    with group() as g: lathe([(0,0),(.36,0),(.37,.03),(.30,.07),(.07,.10),(.06,.15),(0,.15)],(0,0,0),c,36)
    pose(g,T_(.52,.20,.36),R_(12,'Z'),R_(-74,'Y') if 0 else R_(72,'Y'))
def straw():
    """짚단 표적: 나무 틀에 둥글게 만 짚을 세웠다. 한가운데만 닳아 우묵하다"""
    w=WD();d=WD2();s=[ROPE('sw%d'%q,c) for q,c in enumerate(((.33,.265,.150),(.27,.212,.118),(.38,.31,.185)))];Z=1.22
    [tube([(q*.58,-.02,0),(q*.40,-.10,1.95)],.045,w,9) for q in(-1,1)];tube([(0,-.72,0),(0,-.14,1.78)],.042,w,9);[box(1.12,.07,.08,(0,-.06,z),d,.01) for z in(.52,1.86)]
    for i in range(9): R=.075+.066*i;tube([(R*math.cos(a),.05+.012*(i>2)+.02*(i>4),Z+R*math.sin(a)) for a in np.linspace(0,6.283,40)],.047,s[(i*2)%3],7)
    vcyl(.60,.10,(0,-.07,Z),s[1],seg=44);[tube([(.09*math.cos(a),.095,Z+.09*math.sin(a)),(.62*math.cos(a),.12,Z+.62*math.sin(a)),(.66*math.cos(a),.0,Z+.66*math.sin(a))],.012,d,5) for a in np.arange(6)*1.0472+.3]
    r=np.random.RandomState(4);[tube([(x,.25+y,.012),(x+.16*math.cos(a),.25+y+.16*math.sin(a),.016)],.008,s[i%3],4) for i,(x,y,a) in enumerate(zip(r.uniform(-.55,.55,15),r.uniform(0,.35,15),r.uniform(0,6.28,15)))]
def yardgate():
    """도장 마당의 닫힌 나무 대문: 넓은 처마, 빗장 하나, 문에 남은 주먹 자국"""
    w=WD('yg',(.155,.108,.076));d=WD2('yg2',(.088,.062,.047));t=mat('ygt',color=(.075,.080,.092),rough=.7,noise=.4,nscale=8,grime=.5,edge=.6);i=KN();W=2.3;H=2.2
    [box(.24,.26,H,(q*(W/2+.12),.10,0),d,.02) for q in(-1,1)];box(W+.8,.30,.22,(0,.10,H),d,.02)
    for q in(-1,1):
        [box(W/8-.012,.06,H-.05,(q*(W/16+j*W/8),.06,.04),w,.006) for j in range(4)];[box(W/2-.05,.035,.11,(q*W/4,.105,z),d,.008) for z in(.45,1.62)]
    box(1.15,.07,.12,(0,.15,1.06),d,.012);[box(.10,.10,.20,(x,.14,1.02),i,.01) for x in(-.42,.42)];[vcyl(.05,.012,(x,.092,z),DK(),seg=14) for x,z in((-.72,1.32),(-.60,1.36),(.66,1.28))]
    for j in range(13):
        x=-1.56+.26*j;tube([(x,-.06,H+.62),(x,.28,H+.44),(x,.62,H+.30)],.078,t,8)
        if j<12: box(.20,.70,.05,(x+.13,.27,H+.36),t,.0,tilt=(25,0)) if 0 else None
    grid(lambda u,v:(-1.62+3.24*u,-.08+.72*v,H+.58-.34*v+.03*v*v),2,6,t,.05,'rf');box(3.3,.16,.16,(0,-.06,H+.56),t,.03)
def entrygate():
    """선수 입장 문: 뒤가 환하게 트인 굴문. 양옆 검은 장막이 걷혀 있고 문턱에서 검은 매트가 시작된다"""
    s=STL('eg1',(.105,.110,.122));k=INK('eg2',(.030,.028,.034));W=2.0;H=2.55;box(W,.02,H,(0,-.05,0),mat('eg3',color=(.60,.60,.60),rough=.8,emit=(.86,.91,1.0,.30)),.0)
    box(W*.94,.03,.02,(0,-.03,0),DK(),.0);[box(.26,.42,H+.10,(q*(W/2+.13),.06,0),s,.02) for q in(-1,1)];box(W+.96,.48,.40,(0,.09,H+.02),s,.025);box(W+.70,.03,.22,(0,.335,H+.11),DK(),.008)
    [cyl(.055,.05,(-1.05+.35*q,.34,H+.22),GLOW('egl',(1.0,.96,.86),1.6 if q in(1,2,4,5) else .06) if q in(1,2,4,5) else DK('egd',(.05,.05,.055)),14,axis='y') for q in range(7)]
    for q in(-1,1):
        def fn(u,v,q=q): p=.30+.46*(1-math.sin(min(1,v/.62)*math.pi/2)) if v<.62 else .30+.16*((v-.62)/.38);return(q*(W/2+.02-W/2*u*p*1.15),.14+.05*math.sin(u*25)*(.4+.6*v),H-.02-(H-.06)*v)
        grid(fn,50,20,k,.018,'cu');tube([(q*(W/2+.0),.24,1.10),(q*(W/2-.18),.24,.98),(q*(W/2-.36),.20,1.04)],.024,ROPE('egr',(.33,.27,.15)),7,6)
        with group() as g: box(.40,.26,.62,(0,0,0),s,.02);box(.30,.02,.46,(0,.135,.08),DK(),.01)
        move(g.objs,(q*(W/2+.42),.36,0),0)
def stand(k=0):
    """빈 관람석 두 단과 쇠 난간: 접힌 의자들. 0 한 자리만 내려와 있다 1 난간에 수건 하나가 남았다"""
    c=mat('sd1',color=(.135,.137,.145),rough=.95,noise=.45,nscale=6,grime=.6,edge=.4);s=STL('sd2',(.150,.158,.172));p=(MAP('sd3',(.165,.108,.070)),MAP('sd4',(.115,.080,.058)));W=3.2
    box(W,.62,.30,(0,.10,0),c,.02);box(W,.62,.68,(0,-.50,0),c,.02)
    for j in range(2):
        z=.30+.38*j;y=.02-.60*j
        for i in range(6):
            x=-W/2+.30+i*.52;dn=(k==0 and j==1 and i==3);box(.44,.035,.40,(x,y-.17,z+.30),p[(i+j)%2],.014,tilt=(8,0));tube([(x-.24,y-.08,z),(x-.24,y-.10,z+.42)],.018,s,6)
            if dn: box(.44,.34,.035,(x,y+.02,z+.29),p[0],.012)
            else: box(.44,.035,.32,(x,y-.105,z+.24),p[(i+j+1)%2],.012,tilt=(-7,0))
        tube([(-W/2+.06,y-.08,z),(-W/2+.06,y-.10,z+.42)],.018,s,6);tube([(-W/2+3.18,y-.08,z),(-W/2+3.18,y-.10,z+.42)],.018,s,6)
    [tube([(x,.50,0),(x,.50,.96)],.028,s,8) for x in(-W/2+.05,-.53,.53,W/2-.05)];[tube([(-W/2+.05,.50,z),(W/2-.05,.50,z)],w,s,8) for z,w in((.96,.032),(.66,.018),(.36,.018))]
    if k==1: t=WHT();grid(lambda u,v:(.62+.38*u+.01*math.sin(v*9),.50+(.045 if v>.5 else -.045)*(1 if abs(v-.5)>.06 else .4),1.0-(.62 if v>.5 else .36)*abs(2*v-1)),3,17,t,.014,'tw')
def stretcher():
    """바퀴 들것: 흰 시트가 한쪽으로 흘러내렸다. 끈은 풀려 있고 위에는 아무도 없다"""
    s=STL();w=WHT();b=KN('kb',(.030,.045,.070));k=DK();L=2.0
    solid(rbox((0,0,.70),(L/2,.32,.065),.05),(-1.1,-.4,.6),(1.1,.4,.8),.016,b,'bd',1);solid(rbox((-.74,0,.80),(.20,.25,.060),.055),(-1,-.3,.7),(-.5,.3,.9),.014,w,'pl',2)
    grid(lambda u,v:(-.42+1.36*u+.04*math.sin(v*8),(-.26+.62*min(1,v/.55)) if v<.55 else .36+.035*math.sin(u*19)+.02,(.785+.014*math.sin(u*14+v*9)) if v<.55 else .785-(.50+.09*math.sin(u*7))*(v-.55)/.45),44,20,w,.013,'sh')
    [tube([(-L/2-.06,y,.63),(L/2+.06,y,.63)],.024,s,8) for y in(-.33,.33)];[tube([(x,-.33,.63),(x,.33,.63)],.020,s,7) for x in(-L/2-.06,L/2+.06)]
    for x0,x1 in((-.72,.52),(.72,-.52)):
        [tube([(x0,y,.62),(x1,y,.14)],.022,s,7) for y in(-.27,.27)]
    for x in(-.60,.60):
        tube([(x,-.27,.15),(x,.27,.15)],.018,s,6)
        for y in(-.27,.27): cyl(.075,.05,(x,y-.025,.075),k,16,axis='y');cyl(.03,.06,(x,y-.03,.075),s,10,axis='y')
    [tube([(x,.34,.72),(x+.02,.40,.52),(x+.05,.41,.28)],.018,KN('bl',(.10,.10,.11)),5,5,flat=(.032,.007)) for x in(-.55,)]
def spot(on=1):
    """대련장 조명: 세 발 받침 위의 둥근 등"""
    s=KN();k=DK();[tube([(0,0,.42),(.40*math.cos(a),.40*math.sin(a),.02)],.024,s,7) for a in(.5,2.6,4.7)];tube([(0,0,.30),(0,0,2.1)],.030,s,9);cyl(.045,.08,(0,0,1.1),k,12)
    with group() as g: cyl(.24,.32,(0,-.12,0),s,30,axis='y');cyl(.27,.05,(0,.19,0),k,30,axis='y');cyl(.215,.02,(0,.232,0),GLOW('sg',(1.0,.97,.88),2.2),28,axis='y');[tube([(x,.255,-.22),(x,.255,.22)],.008,k,5) for x in(-.09,.09)];[box(.03,.26,.02,(q*.27,.0,-.01),s,.004) for q in(-1,1)]
    pose(g,T_(0,0,2.18),R_(14,'X'));tube([(-.28,0,2.18),(-.20,0,2.02),(0,0,1.98),(.20,0,2.02),(.28,0,2.18)],.018,s,7,4);tube([(0,.03,.6),(.10,.24,.2),(.46,.46,.015),(.86,.30,.015)],.012,k,5,7)
def leafm(P,N,S,m,seed):
    """단풍잎 무리: 다섯 갈래 잎을 한 그물로"""
    r=np.random.RandomState(seed);v=[];f=[];star=[(0,-.35),(.14,-.10),(.52,-.20),(.30,.10),(.44,.46),(.13,.34),(0,.72),(-.13,.34),(-.44,.46),(-.30,.10),(-.52,-.20),(-.14,-.10)]
    for p,n,s in zip(P,N,S):
        n=n/np.linalg.norm(n);a=np.cross(n,r.normal(size=3));a/=np.linalg.norm(a);b=np.cross(n,a);i=len(v);v+= [tuple(p+(a*x+b*y)*s+n*.12*s*(abs(x)*-1)) for x,y in star];f.append(tuple(range(i,i+12)))
    return _mesh('lf',v,f,m,False)
def maple(k=0):
    """단풍나무: 가는 줄기 두셋이 갈라져 오르고 검붉은 잎이 층층이 얹혔다. 0 둥글게 퍼진 것 1 한쪽으로 기울고 반쯤 진 것"""
    r=np.random.RandomState(k+5);b=mat('mb',color=(.082,.070,.066),rough=.95,noise=.5,nscale=8,grime=.5,edge=.5);M=[mat('ml%d'%q,color=c,rough=.85,noise=.25,nscale=5,edge=.2) for q,c in enumerate(((.260,.030,.030),(.180,.018,.026),(.360,.075,.036),(.105,.012,.022)))]
    H=(2.0,2.15)[k];root([(0,0,-.02),(.03,0,.5),((-.05,.14)[k],.02,1.1),((.02,.34)[k],0,H)],.125,.045,b,12,8,k);[root([(.10*math.cos(a),.10*math.sin(a),.12),(.24*math.cos(a),.24*math.sin(a),.03),(.38*math.cos(a+.2),.38*math.sin(a+.2),-.01)],.055,.015,b,8,6,a) for a in np.arange(5)*1.257+.4]
    B=(((-.95,.1,2.25,.62),(.85,.25,2.20,.66),(.05,-.35,2.78,.72),(-.45,.45,1.92,.44),(.50,-.4,2.55,.55),(-.55,-.25,2.62,.55),(.0,.35,2.42,.50)),((1.05,.15,2.30,.62),(.35,-.25,2.78,.62),(-.45,.15,2.35,.42),(.95,-.35,2.62,.50),(.55,.40,2.05,.36)))[k]
    for x,y,z,R in B: root([((-.05,.14)[k],.02,1.15+.2*r.rand()),(x*.45,y*.45,(1.3+z)/2+.05),(x*.9,y*.9,z-.05)],.050,.014,b,8,7,x)
    for i,(x,y,z,R) in enumerate(B):
        n=int((620,420)[k]*R*R/.4);u=r.normal(size=(n,3));u/=np.linalg.norm(u,axis=1)[:,None];rad=R*(r.rand(n)**.30);P=np.c_[x+u[:,0]*rad,y+u[:,1]*rad,z+u[:,2]*rad*.50+.03*np.sin(u[:,0]*9)];N=u*np.array([.6,.6,.7])+np.array([-.10,.2,.65])
        lit=u[:,2]*.75-u[:,0]*.35+r.normal(size=n)*.30;q=np.where(lit>.62,2,np.where(lit>-.02,0,np.where(lit>-.5,1,3)))
        for m in range(4):
            s=q==m
            if s.any(): leafm(P[s],N[s],r.uniform(.085,.135,s.sum()),M[m],i*7+m)
def ropepost():
    """길가의 말뚝 둘과 늘어진 새끼줄: 수련 길의 가장자리"""
    w=WD2();r=ROPE()
    for x in(-.82,.82): tube([(x,0,0),(x+.01,0,.86)],.070,w,11,r_end=.060);cyl(.064,.03,(x+.01,0,.86),WD(),11,r2=.045);[tube([(x+.074*math.cos(a),.074*math.sin(a),.66+.036*q) for a in np.linspace(0,6.283,17)],.018,r,6) for q in range(3)]
    tube([(-.80,.05,.70),(-.42,.06,.46),(0,.06,.36),(.42,.06,.46),(.80,.05,.70)],.022,r,7,9);tube([(.86,.07,.68),(.96,.12,.48),(.93,.13,.30)],.017,r,6,5)
def dobokbench():
    """평상에 개어 둔 흰 도복 한 벌과 검은 띠, 벗어 둔 짚신"""
    w=WD('bw',(.185,.130,.090));d=WD2();c=WHT('bd',(.50,.49,.46));b=C('bb',(.030,.029,.034),.9);[box(1.6,.15,.05,(0,y,.38),w,.010) for y in(-.25,-.085,.085,.25)];[box(.09,.62,.09,(x,0,.29),d,.01) for x in(-.62,.62)];[box(.09,.09,.30,(x,y,0),d,.01) for x in(-.62,.62) for y in(-.24,.24)]
    [solid(rbox((-.18,0,.455+.060*q),(.27-.012*q,.21-.01*q,.030),.028),(-.5,-.25,.42),(.12,.25,.62),.010,c,'dg%d'%q,2) for q in range(3)];grid(lambda u,v:(-.35+.34*u,.212,.60-.16*v),2,2,c,.004,'nn') if 0 else None
    solid(rbox((-.18,0,.60),(.035,.215,.020),.015),(-.24,-.24,.57),(-.12,.24,.63),.008,b,'bt',1);solid(ell((-.18,.02,.630),(.060,.045,.026)),(-.26,-.05,.60),(-.10,.08,.66),.008,b,'kn',1);[tube([(-.18,.02,.630),(-.18+.10*q,.13,.615),(-.18+.14*q,.23,.52)],.016,b,6,6,flat=(.024,.007)) for q in(-1,1)]
    s=ROPE('bs',(.32,.26,.16))
    for x in(.30,.50): solid(rbox((x,.50,.03),(.065,.15,.026),.025),(x-.1,.32,0),(x+.1,.68,.07),.009,s,'zs',1);tube([(x-.06,.46,.05),(x,.42 if 0 else .56,.10),(x+.06,.46,.05)],.014,s,6,4)
def dojogate():
    """도장으로 드는 문: 활짝 열려 안이 환하다. 기와 처마와 흰 문살, 문턱에 벗어 둔 신 한 켤레"""
    w=WD('gw',(.190,.128,.086));d=WD2('gw2',(.095,.066,.049));t=mat('gt',color=(.082,.086,.098),rough=.7,noise=.4,nscale=8,grime=.45,edge=.6);p=mat('gp',color=(.62,.58,.48),rough=.9,emit=(1.0,.86,.60,.20));W=2.1;H=2.3
    box(W,.02,H,(0,-.10,.10),mat('gl',color=(.60,.52,.38),rough=.8,emit=(1.0,.84,.56,.34)),.0);[box(.022,.03,H-.75,(-W/2+.21*j,-.085,.85),mat('gl2',color=(.30,.21,.13),rough=.9),.0) for j in range(1,10)];[box(W,.03,.022,(0,-.085,z),mat('gl2',color=(.30,.21,.13),rough=.9),.0) for z in(.85,1.25,1.65,2.05)];box(W+.7,.62,.12,(0,.20,0),STO(),.02);box(W+.3,.30,.08,(0,.10,.12),d,.012)
    [box(.22,.26,H+.05,(q*(W/2+.11),.08,.10),d,.02) for q in(-1,1)];box(W+.9,.30,.22,(0,.08,H+.12),d,.02)
    for q in(-1,1):                                                 # 밖으로 접힌 문짝: 종이 바른 문살
        with group() as g: box(.92,.035,H-.12,(.46,0,.16),p,.004);[box(.05,.07,H-.10,(x,0,.15),w,.006) for x in(.02,.90)];[box(.92,.07,.05,(.46,0,z),w,.006) for z in(.15,.72,H-.01)];[box(.018,.055,H-.72,(.20+.175*j,0,.74),w,.0) for j in range(4)];[box(.86,.055,.018,(.46,0,.96+.24*j),w,.0) for j in range(5)]
        if q>0: pose(g,T_(W/2,.20,0),R_(-68,'Z')) if 0 else move(g.objs,(W/2,.20,0),62)
        else: move(g.objs,(-W/2,.20,0),118)
    for j in range(13): x=-1.62+.27*j;tube([(x,-.10,H+.80),(x,.30,H+.60),(x,.74,H+.44)],.080,t,8);cyl(.080,.03,(x,.735,H+.435),d,12,axis='y')
    grid(lambda u,v:(-1.70+3.40*u,-.12+.84*v,H+.76-.36*v+.03*v*v),2,6,t,.06,'rf');box(3.5,.18,.20,(0,-.10,H+.74),t,.04);s=C('gs',(.050,.046,.050),.7)
    for x in(-.16,.12): solid(ell((x,.62,.06),(.075,.17,.06)).cut(ell((x,.56,.11),(.05,.10,.06)),.01),(x-.1,.42,.0),(x+.1,.82,.13),.009,s,'sh',1)
def medlamp():
    """길가 처치 자리: 낮은 상자 위에 붕대 두루마리와 물그릇, 곁에 세운 등불 하나"""
    w=WD('hw',(.180,.125,.088));d=WD2();c=WHT();k=KN();box(.74,.50,.40,(0,0,0),w,.015);box(.80,.56,.05,(0,0,.40),d,.012);[cyl(.085,.13,(x,y,.45),c,20) for x,y in((-.24,-.06),(-.10,.10))];tube([(-.10,.185,.46),(.02,.27,.452),(.14,.30,.30),(.13,.32,.10)],.020,c,5,7,flat=(.050,.007))
    lathe([(0,0),(.09,0),(.16,.07),(.17,.09),(.15,.085),(.08,.02),(0,.02)],(.20,.02,.45),mat('hb',color=(.40,.39,.36),rough=.3),24)
    tube([(.62,.0,0),(.62,.0,1.45),(.58,.05,1.60),(.46,.12,1.62)],.028,d,9,5);solid(rbox((.46,.12,1.30),(.115,.115,.17),.03),(.3,-.04,1.1),(.62,.28,1.5),.012,mat('hl',color=(.70,.64,.52),rough=.9,emit=(1.0,.82,.52,.9)),'ln',1);[box(.27,.27,.03,(.46,.12,z),k,.006) for z in(1.11,1.47)];[box(.016,.016,.36,(.46+a,.12+b,1.12),k,.0) for a in(-.12,.12) for b in(-.12,.12)];tube([(.46,.12,1.49),(.46,.12,1.61)],.008,k,5)
def audience(k=0):
    """관객이 떠난 자리: 접이의자 셋과 두고 간 것들. 0 목도리·종이컵 1 하나가 넘어지고 응원 수건이 걸렸다"""
    s=STL('as',(.165,.172,.186));p=MAP('ap',(.155,.103,.069));t=WHT()
    def chair(x,y,a,fall=0):
        with group() as g:
            box(.44,.42,.035,(0,.02,.44),p,.012);box(.44,.03,.24,(0,-.25,.70),p,.012,tilt=(8,0))
            for q in(-.21,.21): tube([(q,.24,0),(q,-.12,.60),(q,-.28,.96)],.017,s,7);tube([(q,-.26,0),(q,.18,.44)],.017,s,7)
            tube([(-.21,.20,.08),(.21,.20,.08)],.012,s,6);tube([(-.21,-.28,.96),(.21,-.28,.96)],.017,s,7)
        if fall: pose(g,T_(x,y,.03),R_(-a,'Z'),R_(88,'X') if 0 else R_(-90,'X'),T_(0,.27,-.0))
        else: move(g.objs,(x,y,0),a)
    chair(-.68,0,6);chair(.0,.02,-4);chair(.72,.06,9,fall=0) if k==0 else chair(.80,.30,24,1)
    if k==0: r=RD();grid(lambda u,v:(-.86+.16*u,-.30+(.05 if v>.5 else -.05),1.0-(.70 if v>.5 else .34)*abs(2*v-1)),3,15,r,.02,'sc');[cyl(.045,.11,(x,y,z),t,14,r2=.052) for x,y,z in((.10,.10,.475),(-.36,.34,0))]
    else: grid(lambda u,v:(-.16+.34*u,-.29+(.05 if v>.5 else -.05),1.0-(.50 if v>.5 else .30)*abs(2*v-1)),3,15,t,.015,'tw');box(.22,.30,.012,(-.68,.04,.476),C('pg',(.40,.38,.34),.9),.003,rot=14)
one('xd_cutring',cutring,-38,1.45);[one('xd_post%d'%k,lambda k=k:post(k),(-20,-60,-45,-30)[k]) for k in range(4)];one('xd_waterjar',waterjar,-30);one('xd_straw',straw,-28);one('xd_strawb',straw,-66);both('xd_yardgate',yardgate)
both('xd_entrygate',entrygate);[both('xd_stand%d'%k,lambda k=k:stand(k)) for k in(0,1)];one('xd_stretcher',stretcher,-16);one('xd_stretcherb',stretcher,-74);one('xd_spot0',spot,-10);one('xd_spot1',spot,-80)
[both('xd_maple%d'%k,lambda k=k:maple(k),1.32) for k in(0,1)];one('xd_ropepost0',ropepost,0);one('xd_ropepost1',ropepost,-90);one('xd_dobokbench0',dobokbench,0);one('xd_dobokbench1',dobokbench,-90);both('xd_dojogate',dojogate);one('xd_medlamp0',medlamp,-12);one('xd_medlamp1',medlamp,-78);[both('xd_audience%d'%k,lambda k=k:audience(k)) for k in(0,1)]
