# S-03 장 조형물 셋째 묶음: 관람석 뒤 천막(6) · 검은 고리(7)
from s3y2 import *
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def four(n,f,s=1,**kw): both(n,f,s,**kw);J[n+'_s']=(lambda:move(grp(f),(0,0,0),180,s),dict(kw));J[n+'_e']=(lambda:move(grp(f),(0,0,0),90,s),dict(kw))
def one(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
RNG=lambda n='rn3',c=(.026,.025,.032):mat(n,color=c,rough=.32,metal=.4,noise=.35,nscale=7,grime=.25,edge=.85)   # 검은 고리의 쇠
PUL=lambda e=1.5,n='pu3':GLOW(n,(.95,.085,.060),e)                                                              # 맥동하는 붉은 속빛
def jacket(x,ink,seed,sway=0,cl=None):
    """줄에 널린 도복 저고리 하나(앞 = +y): 어깨는 줄에 걸리고 자락이 저 혼자 한쪽으로 쏠렸다"""
    r=np.random.RandomState(seed);z=1.86;full=ink>=9;w=INK('dbk',(.026,.023,.030)) if full else cl or DOB();sw=lambda q:q[:,0]-x-sway*np.clip(z-q[:,2],0,2)**1.6
    def f(q):
        X=sw(q);Z=q[:,2]-z;body=np.maximum(np.abs(X)-(.255-.035*np.clip(-Z,0,1)),np.maximum(Z,-.86-Z-.03*np.sin(q[:,0]*19+seed)));t=np.clip((np.abs(X)-.22)/.34,0,1);sl=np.maximum(np.maximum(np.abs(X)-.56,.18-np.abs(X)),np.maximum(Z+.02+.10*t*1.6,-.30-.16*t-Z));d=np.minimum(body,sl);y=np.abs(q[:,1]-.03*np.sin(X*15+seed)*np.clip(-Z,0,1))-.030;return np.maximum(d,y)*.8
    lo,hi=V(x-.66+min(0,sway),-.12,z-.98),V(x+.66+max(0,sway),.12,z+.05);solid(F(f),lo,hi,.014,w,'jk',1)
    if 0<ink<9: _ink(F(f),lo,hi,[(x+sway*.2,.03,z-.34)],ink,.014,seed)
    S=lambda X,Z,y=.052:(x+X+sway*max(0,-Z)**1.6,y,z+Z);w2=INK('dbk2',(.050,.045,.054)) if full else DOB('dob2',(.27,.265,.25));tube([S(-.10,-.01),S(.0,-.27),S(.10,-.49)],.013,w2,6,6);tube([S(.10,-.01),S(.02,-.24)],.013,w2,6,4)
    b=C('fbl3',(.035,.033,.038),.85);tube([S(-.235,-.50,.045),S(0,-.505,.055),S(.235,-.50,.045)],.020,b,6,8);[tube([S(.015*q,-.505,.066),S(.045*q+.01,-.62,.070),S(.065*q+.02,-.76 if q>0 else -.71,.062)],.013,b,6,6) for q in(-1,1)]
from s3y1 import _ink
def dobokline(k=0):
    """빨랫줄에 널린 도복 넷: 바람도 없는데 저마다 다른 쪽으로 쏠렸다. 0 흰 것이 먹빛에 젖어 간다 1 검게 죽은 것이 더 많다"""
    w=OLD('dl3',(.155,.110,.080));s=C('dl4',(.17,.14,.10),.9);W=2.35;[(tube([(x,0,0),(x,0,2.05)],.040,w,9),tube([(x,-.34,0),(x,0,.50)],.026,w,7),tube([(x,.34,0),(x,0,.50)],.026,w,7)) for x in(-W,W)];tube([(-W-.08,0,1.98),(-W/2,0,1.88),(0,0,1.85),(W/2,0,1.88),(W+.08,0,1.98)],.014,s,6,16)
    for i,(x,ink,sway) in enumerate(((( -1.66,0,.10),(-.55,.20,-.13),(.55,.34,.15),(1.66,9,-.09)),((-1.66,9,-.14),(-.55,9,.11),(.55,.30,-.09),(1.66,9,.14)))[k]): jacket(x,ink,i+k*5+1,sway)
def under(k=0):
    """관람석 밑을 뒤에서 본 쇠뼈대: 비스듬한 널 밑면과 버팀 쇠. 1 = 널 틈으로 새는 대련장 불빛"""
    s=STL('un3',(.120,.128,.140));w=MAP('un4',(.150,.098,.062));w2=MAP('un5',(.115,.076,.050));W=3.3
    for i in range(4):
        z=.55+.52*i;y=.36-.30*i;box(W,.30,.05,(0,y,z),(w,w2)[i%2],.008);box(W,.035,.20,(0,y-.15,z+.05),(w2,w)[i%2],.006)
        if k and i>0: box(W-.3,.012,.030,(0,y+.165,z-.10),GLOW('un6',(1.0,.80,.50),1.3),.0)
    for x in(-1.55,-.52,.52,1.55):
        tube([(x,.52,0),(x,.52,.50)],.032,s,8);tube([(x,-.60,0),(x,-.60,2.12)],.036,s,8);tube([(x,.52,.42),(x,-.60,2.06)],.034,s,8);tube([(x,.52,.06),(x,-.60,1.06)],.022,s,7)
    [tube([(a,.0-.60*(q>0),.12),(b,.0-.60*(q>0),1.06)],.018,s,6) for a,b,q in((-1.55,-.52,1),(.52,-.52,1),(.52,1.55,1))];tube([(-1.55,-.60,1.06),(1.55,-.60,1.06)],.024,s,7)
def drape(k=0):
    """천장에서 드리운 두꺼운 장막 한 폭: 0 묶여 걷힌 것 1 늘어진 것"""
    c=mat('dr3',color=(.078,.020,.026),rough=.95,noise=.35,nscale=6,grime=.5,edge=.35);s=IRN();b=BRS('dr4',(.30,.21,.085));W=1.5;H=2.55;tube([(-W-.10,0,H),(W+.10,0,H)],.030,s,8);[tube([(x,0,0),(x,0,H+.05)],.034,s,8) for x in(-W-.04,W+.04)];[box(.44,.44,.05,(x,0,0),s,.012) for x in(-W-.04,W+.04)]
    if k==1: grid(lambda u,v:(-W+2*W*u+.02*math.sin(v*5+u*9),.070*math.sin(u*41)*(.45+.55*v)+.03*math.sin(u*17+v*3),H-.02-(H-.10)*v-.035*v*math.sin(u*13)),110,20,c,.018,'dr')
    else:
        for q in(-1,1):
            def fn(u,v,q=q): t=min(1,v/.62);pin=.24+.76*(1-math.sin(t*math.pi/2)) if v<.62 else .24+.30*((v-.62)/.38);return (q*(W-.02-(W-.06)*u*pin),.066*math.sin(u*23)*(.4+.6*v)+.02,H-.02-(H-.10)*v)
            grid(fn,60,24,c,.018,'dr%d'%q);z=H-.02-(H-.10)*.62;tube([(q*(W+.02),.09,z+.10),(q*(W-.20),.13,z),(q*(W-.42),.10,z+.05)],.026,b,7,8);solid(ell((q*(W-.20),.15,z-.10),(.035,.035,.10)),(q*(W-.20)-.06,.09,z-.24),(q*(W-.20)+.06,.21,z+.04),.010,b,'ts',1)
def tentpole():
    """천막 기둥: 굵은 나무 기둥에 감아 맨 밧줄과 땅에 박은 말뚝 둘"""
    w=OLD('tp3',(.170,.120,.085));r=C('tp4',(.225,.180,.115),.95,noise=.4,nscale=14);tube([(0,0,0),(0,0,2.95)],.085,w,12);[tube([(.095*math.cos(a),.095*math.sin(a),z+a*.0075) for a in np.linspace(0,6.283*4,60)],.020,r,6) for z in(1.10,2.45)]
    for x,y in((.95,.35),(-.95,.35)): tube([(0,0,2.52),(x,y,.22)],.016,r,6);tube([(x*1.02,y*1.02,0),(x*.95,y*.95,.30)],.034,w,8,r_end=.026);tube([(x+.05*math.cos(a),y+.05*math.sin(a),.20+.006*a) for a in np.linspace(0,6.283*2,24)],.014,r,5)
def gear_(R,n,h,m,at,rot=0,hole=.30,cut=None):
    """톱니바퀴 하나(판 위에 눕힌 것)"""
    P=[]
    for i in range(n):
        a=2*math.pi*i/n;w=math.pi/n
        for t,q in((-.95,.86),(-.52,.86),(-.36,1.0),(.36,1.0),(.52,.86)): P.append((R*q*math.cos(a+w*t+rot),R*q*math.sin(a+w*t+rot)))
    if cut: P=[p for p in P if math.degrees(math.atan2(p[1],p[0]))%360<cut]+[(0,0)]
    prism(P,h,at,m,.010)
def gearseg(k=0):
    """고리에서 떨어져 나온 톱니: 0 바닥에 누운 큰 톱니와 작은 톱니 1 반으로 쪼개져 비스듬히 선 톱니. """
    m=RNG();e=PUL(1.1);r=np.random.RandomState(k)
    if k==0: gear_(.74,16,.13,m,(0,0,0));cyl(.24,.06,(0,0,.13),RNG('rn4',(.045,.042,.050)),26);hoop(.50,.135,.012,e);[box(.10,.44,.030,(.34*math.cos(a),.34*math.sin(a),.125),RNG('rn4',(.045,.042,.050)),.008,rot=math.degrees(a)+90) for a in(.4,2.5,4.6)];gear_(.36,10,.11,RNG('rn4',(.045,.042,.050)),(.92,.44,0),.2);cyl(.10,.05,(.92,.44,.11),m,18)
    else:
        with group() as g: gear_(.95,18,.13,m,(0,0,0),cut=188);tube([(.60*math.cos(a),.60*math.sin(a),.137) for a in np.linspace(.15,2.95,24)],.013,e,6)
        tilt(g.objs,'X',76);move(g.objs,(0,0,.06))
def puppet(k=0):
    """검은 실에 매여 억지로 일으켜진 패배자: 고개와 손목이 꺾인 채 매달렸다. 0 반쯤 일어섰다 1 무릎이 꿇린 채 두 팔만 들렸다"""
    A=(dict(pel=(.02,-.02,.80),che=(-.05,.08,1.18),nec=(-.08,.16,1.40),hed=(-.17,.28,1.46),fr=(0,.95,-.12),face=(-.35,.75,-.65),sh=((-.24,.08,1.28),(.15,.08,1.30)),el=((-.50,.02,1.42),(.42,.04,1.52)),ha=((-.62,.10,1.74),(.60,.08,1.30)),hip=((-.09,-.02,.76),(.10,-.02,.76)),kn=((-.12,.22,.46),(.20,.10,.44)),an=((-.10,.06,.11),(.30,-.16,.13)),to=((-.12,.22,.035),(.34,-.02,.035))),
       dict(pel=(0,-.10,.50),che=(.04,.0,.90),nec=(.06,.08,1.12),hed=(.14,.22,1.17),fr=(0,.95,-.10),face=(.30,.70,-.70),sh=((-.16,.0,1.02),(.24,.0,1.02)),el=((-.42,.0,1.18),(.50,-.02,1.22)),ha=((-.50,.06,1.52),(.56,.06,1.56)),hip=((-.10,-.10,.46),(.10,-.10,.46)),kn=((-.16,.26,.12),(.18,.24,.12)),an=((-.14,-.22,.10),(.17,-.24,.10)),to=((-.14,-.40,.045),(.18,-.42,.045))))[k]
    fig(A,ink=(.52,9)[k],seed=21+k,skin=((.34,.29,.25),(.36,.27,.21))[k]);t=INK('pth',(.018,.016,.021));top=3.0
    for p in(A['ha'][0],A['ha'][1],A['nec'],A['el'][1-k]): x,y,z=p;tube([(x,y,z+.04),(x*1.05,y*.6,(z+top)/2),(x*1.08,y*.3,top)],.0125,t,6,8);tube([(x+.075*math.cos(a),y+.075*math.sin(a),z+.02) for a in np.linspace(0,6.283,12)],.013,t,5) if p is not A['nec'] else None
def ringcore(R,w,n,seed=0,cut=False,plan=None):
    """세로로 선 검은 고리: 두 겹 테 사이에 톱니가 맞물리고 속이 붉게 맥동한다"""
    m=RNG();m2=RNG('rn4',(.045,.042,.050));e=PUL();Z=R+w+.22;r=np.random.RandomState(seed)
    def arc(q,y,rad,mt,a0=0,a1=6.2832,k=72): tube([(q*math.cos(a),y,Z+q*math.sin(a)) for a in np.linspace(a0,a1,k)],rad,mt,8)
    with group() as g:
        lathe([(R-w*.5,-.11),(R+w*.5,-.11),(R+w*.5,.11),(R-w*.5,.11),(R-w*.5,-.11)],(0,0,0),m,72,smooth=False)
        for i in range(n): a=2*math.pi*i/n;box(w*.52,.20*R/1.5,.30,((R+w*.72)*math.cos(a),(R+w*.72)*math.sin(a),-.15),m2,.018,rot=math.degrees(a))
        for i in range(n): a=2*math.pi*(i+.5)/n;box(.13,.10*R/1.5,.26,((R-w*.58)*math.cos(a),(R-w*.58)*math.sin(a),-.13),m,.012,rot=math.degrees(a))
    tilt(g.objs,'X',90);move(g.objs,(0,0,Z));arc(R,.125,.030,e);arc(R+w*.36,.12,.022,m2);arc(R-w*.36,.12,.022,m2)
    return Z
def ringpeek():
    """걷힌 장막 틈으로 드러난 고리: 두꺼운 천 사이에서 톱니 달린 검은 테가 붉게 맥동한다"""
    Z=ringcore(.98,.30,16,3);c=mat('dr3',color=(.078,.020,.026),rough=.95,noise=.35,nscale=6,grime=.5,edge=.35);s=IRN();W=1.75;H=2.95;tube([(-W-.05,.20,H),(W+.05,.20,H)],.032,s,8);[(tube([(x,.20,0),(x,.20,H+.05)],.036,s,8),box(.46,.46,.05,(x,.16,0),s,.012)) for x in(-W,W)]
    for q in(-1,1):
        def fn(u,v,q=q): t=min(1,v/.58);pin=.42+.42*(1-math.sin(t*math.pi/2)) if v<.58 else .42+.22*((v-.58)/.42);return (q*(W-.02-(W-.02)*u*pin),.24+.060*math.sin(u*25)*(.4+.6*v),H-.02-(H-.10)*v)
        grid(fn,56,24,c,.018,'dr%d'%q)
    box(1.7,.60,.16,(0,0,0),RNG('rn4',(.045,.042,.050)),.02);[tube([(x,-.02,.14),(x*.72,-.02,.52)],.055,RNG(),9) for x in(-.70,.70)]
def matroll():
    """말아 세운 연습 매트 셋과 겹쳐 둔 완충판"""
    c=[mat('mr3%d'%i,color=q,rough=.75,noise=.3,nscale=8,grime=.5,edge=.4) for i,q in enumerate(((.060,.085,.125),(.130,.035,.035),(.060,.085,.125)))]
    for i,(x,y,R,h) in enumerate(((-.62,-.05,.25,1.62),(-.10,-.12,.22,1.50),(.36,-.02,.24,1.66))):
        with group() as g:
            tube([((R*t+.012)*math.cos(t*30),(R*t+.012)*math.sin(t*30),h) for t in np.linspace(.12,1,64)],.010,C('mr6',(.32,.31,.28),.9),5);cyl(R,h,(0,0,0),c[i],30,b=.02);hoop(R+.006,h*.30,.014,C('mr7',(.03,.03,.034),.8));hoop(R+.006,h*.74,.014,C('mr7',(.03,.03,.034),.8))
        move(g.objs,(x,y,0),i*50)
    [box(.92,.60,.115,(1.06,.06,.12*i),c[(i+1)%2],.030,rot=(-5,3,-2,6)[i]) for i in range(4)]
def foldchairs():
    """접어서 손수레에 세워 둔 철제 의자들"""
    s=STL();k=C('fc3',(.085,.090,.100),.6);box(1.45,.74,.05,(0,0,.16),IRN(),.012);[(solid(ell((x,y,.08),(.075,.035,.075)),(x-.1,y-.06,-.01),(x+.1,y+.06,.17),.010,RUBR(),'w',1)) for x in(-.58,.58) for y in(-.28,.28)];tube([(-.70,-.32,.18),(-.70,-.32,1.02),(-.70,.32,1.02),(-.70,.32,.18)],.026,IRN(),8)
    for i in range(7):
        with group() as g: tube([(0,-.22,0),(0,-.22,.94),(0,-.12,1.0),(0,.12,1.0),(0,.22,.94),(0,.22,0)],.017,s,7);box(.030,.36,.22,(.0,0,.72),k,.010);box(.030,.38,.36,(.028,0,.28),k,.012);tube([(.03,-.20,.12),(.03,.20,.12)],.013,s,6)
        tilt(g.objs,'Y',-9);move(g.objs,(-.50+.165*i,0,.21))
def cart():
    """들것을 싣던 쇠수레: 바퀴 넷, 개켜 쌓은 도복 두 무더기(검은 것이 더 많다)와 흘러내린 띠"""
    s=STL('ca3',(.20,.21,.22));c=C('ca4',(.115,.150,.145),.9,noise=.3);W=1.9;[tube([(-W/2,y,.52),(W/2+.10,y,.52)],.030,s,8) for y in(-.36,.36)];[tube([(x,-.36,.52),(x,.36,.52)],.022,s,7) for x in(-W/2,0,W/2)];[(tube([(x,y,.10),(x,y,.52)],.024,s,7),solid(ell((x,y,.09),(.09,.030,.09)),(x-.12,y-.05,-.01),(x+.12,y+.05,.19),.010,RUBR(),'w',1)) for x in(-.80,.80) for y in(-.34,.34)]
    grid(lambda u,v:(-W/2+W*u,-.34+.68*v,.54-.05*math.sin(v*math.pi)+.008*math.sin(u*30)),30,8,c,.016,'cl')
    for q,(x,y,z,l,wd,a,m) in enumerate(((-.42,.0,.56,.34,.26,3,DOB()),(-.42,.0,.65,.32,.25,-4,INK()),(-.42,.01,.74,.31,.24,6,DOB()),(.40,.0,.56,.34,.26,-3,INK()),(.40,.0,.65,.32,.25,5,INK()))):   # 개켜 쌓은 도복
        with group() as g: solid(rbox((0,0,.045),(l,wd,.045),.04).disp(lambda p,q=q:.006*np.sin(p[:,0]*19+q)*np.sin(p[:,1]*17)),(-l-.06,-wd-.06,-.02),(l+.06,wd+.06,.11),.012,m,'fd%d'%q,2);tube([(-l*.2,wd*.95,.045),(0,wd*1.02,.050),(l*.2,wd*.95,.045)],.012,m,6,5)
        move(g.objs,(x,y,z),a)
    b=C('fbl3',(.035,.033,.038),.85);tube([(.16,-.02,.76),(.34,.10,.765),(.52,-.04,.765),(.66,.16,.745),(.70,.36,.62),(.69,.40,.40)],.020,b,7,18)
def ropecoil():
    """감아 둔 밧줄과 모래주머니 둘"""
    r=C('tp4',(.225,.180,.115),.95,noise=.4,nscale=14);b=CLT('rc4',(.155,.130,.095));[tube([((.33-.01*z)*math.cos(a)-.34,(.33-.01*z)*math.sin(a),.035+.055*z) for a in np.linspace(0,6.283,33)],.034,r,8) for z in range(5)];tube([(-.04,.08,.05),(.10,.42,.03),(-.14,.58,.03)],.030,r,7,8)
    for i,(x,y,z,a) in enumerate(((.34,-.14,.0,8),(.38,.16,.0,-14),(.34,.02,.20,20))):
        with group() as g: solid(rbox((0,0,.11),(.36,.19,.11),.09).disp(lambda p,i=i:.014*np.sin(p[:,0]*17+i)*np.sin(p[:,1]*15)),(-.42,-.25,-.02),(.42,.25,.25),.013,b,'sb',2);tube([(.34,-.05,.12),(.42,0,.15),(.34,.05,.12)],.016,r,6,5)
        move(g.objs,(x,y,z),a)
def fusebox():
    """천막 전기를 모으는 분전반: 굵은 전선 다발이 바닥으로 흘러내린다"""
    p=PAINT('fb3',(.110,.130,.125));k=RUBR();box(.92,.30,1.20,(0,0,.62),p,.02);[tube([(x,0,0),(x,0,.64)],.034,IRN(),8) for x in(-.36,.36)];box(.80,.02,1.04,(0,.156,.70),PAINT('fb4',(.140,.160,.150)),.010);[box(.10,.03,.15,(-.26+.17*(i%4),.170,1.38-.24*(i//4)),(C('fb5',(.030,.030,.034),.5),C('fb6',(.28,.040,.030),.5))[i==5],.008) for i in range(8)];[solid(ell((-.26+.17*i,.172,1.63),(.018,.012,.018)),(-.30+.17*i,.15,1.59),(-.22+.17*i,.20,1.67),.005,GLOW('fb7%d'%(i==2),((.20,.85,.45),(1.0,.12,.08))[i==2],1.6),'l',0) for i in range(4)]
    [tube([(-.30+.12*i,.02,.64),(-.34+.13*i,.10,.30),(-.42+.20*i,.34,.03),(-.60+.34*i,.62+.05*i,.022)],.026,k,7,10) for i in range(5)]
both('s3_dobokline0',lambda:dobokline(0));both('s3_dobokline1',lambda:dobokline(1));both('s3_under0',lambda:under(0));both('s3_under1',lambda:under(1));both('s3_drape0',lambda:drape(0));both('s3_drape1',lambda:drape(1));both('s3_tentpole',tentpole);one('s3_gearseg0',lambda:gearseg(0),-20);one('s3_gearseg1',lambda:gearseg(1),-20)
one('s3_puppet0',lambda:puppet(0),-30);one('s3_puppet1',lambda:puppet(1),-60);both('s3_ringpeek',ringpeek);both('s3_matroll',matroll);both('s3_foldchairs',foldchairs);both('s3_cart',cart);one('s3_ropecoil',ropecoil,-25);both('s3_fusebox',fusebox)
# ---- 7 검은 고리 ----------------------------------------------------------------------------------
def blackring():
    """기절한 육신을 되일으키던 검은 고리: 사람 키 두 배의 톱니 테, 속에서 붉은 빛이 맥동하고 꼭두각시 실이 쏟아져 내린다. 위쪽 매듭 한 곳이 어긋나 있다"""
    Z=ringcore(1.52,.44,22,8);m=RNG();m2=RNG('rn4',(.045,.042,.050));e=PUL(2.0,'pu4');box(3.3,1.0,.20,(0,0,0),m2,.03);box(2.5,.76,.16,(0,0,.20),m,.03);[tube([(x,0,.30),(x*.80,0,.95)],.10,m,10) for x in(-1.36,1.36)]
    for s,R,n,x,z in((1,.46,12,-1.62,Z-1.62),(1,.34,10,1.66,Z-1.48)):
        with group() as g: gear_(R,n,.14,m2,(0,0,0));cyl(R*.34,.05,(0,0,.14),m,18)
        tilt(g.objs,'X',90);move(g.objs,(x,.18,z))
    a=math.radians(78);x,z=1.52*math.cos(a),Z+1.52*math.sin(a);solid(ell((x,.14,z),(.115,.085,.115)),(x-.2,.02,z-.2),(x+.2,.27,z+.2),.012,e,'kn',1);[tube([(x+.16*math.cos(t),.17,z+.16*math.sin(t)),(x+.30*math.cos(t+.2),.15,z+.30*math.sin(t+.2))],.026,m,7,r_end=.010) for t in np.linspace(0,6.283,8)[:-1]]
    r=np.random.RandomState(6);t_=INK('pth',(.018,.016,.021))
    for i in range(13): x=-1.12+.187*i;zt=Z+math.sqrt(max(.02,1.26**2-x*x))*(.98);l=r.uniform(.7,1.9);tube([(x,.02,zt),(x+r.uniform(-.06,.06),.05,zt-l*.5),(x+r.uniform(-.10,.10),.03,max(.42,zt-l))],.013,t_,5,7,r_end=.006)
def fallencurtain(k=0):
    """힘없이 무너져 내린 뒤편 장막: 부러진 봉과 겹겹이 주저앉은 천"""
    c=mat('dr3',color=(.078,.020,.026),rough=.95,noise=.35,nscale=6,grime=.5,edge=.35);s=IRN();r=np.random.RandomState(k+3);W=(1.9,1.4)[k];ph=r.uniform(0,6.28,4)
    solid(ell((0,0,-.06),(W,.62,.46)).disp(lambda p:.085*np.sin(p[:,0]*6.5+ph[0]+p[:,1]*3)*np.sin(p[:,1]*7+ph[1])+.040*np.sin(p[:,0]*15+p[:,1]*8+ph[2])+.016*np.sin(p[:,0]*33+ph[3])).cut(F(lambda p:p[:,2]-.004)),(-W-.2,-.85,-.02),(W+.2,.85,.60),.022,c,'cu',2)
    if k==0: tube([(-W*.95,-.30,.10),(-.2,-.12,.46),(.30,-.10,.52)],.032,s,8);tube([(.34,-.06,.50),(W*.80,.36,.30),(W*1.06,.52,.06)],.032,s,8)
    else:
        tube([(-W-.05,-.1,0),(-W-.05,-.1,2.3)],.036,s,8);box(.44,.44,.05,(-W-.05,-.1,0),s,.012);tube([(-W-.05,-.1,2.24),(-W+.98,-.1,2.20),(-W+1.12,-.1,2.12)],.026,s,8);grid(lambda u,v:(-W-.02+1.04*u+.42*u*v**1.6+.03*math.sin(v*7+u*5),-.09+.055*math.sin(u*30)*(.5+.5*v)+.20*v**2*u,2.20-.03*u-(1.92-.10*math.sin(u*11))*v),44,24,c,.018,'hg')   # 봉에 아직 걸린 자락이 더미로 이어진다
def bandage():
    """관람석 맨 뒷줄에 버려진 흰 붕대: 풀린 두루마리와, 끝에 비대칭으로 기워 낸 바늘땀(크게 그린다)"""
    w=mat('ba3',color=(.44,.435,.41),rough=.95,noise=.14,nscale=14,grime=.12,edge=.4);d=DOB('ba4',(.27,.265,.25));k=C('ba5',(.24,.030,.034),.9,noise=0)
    cyl(.135,.23,(-.40,-.02,.135),w,28,axis='y');[tube([(-.40+.028*q*math.cos(a),.215,.135+.028*q*math.sin(a)) for a in np.linspace(0,6.283,17)],.005,d,4) for q in(1.2,2.3,3.4,4.4)]
    f=lambda u:(-.40+1.18*u,.085+.10*math.sin(u*4.6),.018+.035*max(0,math.sin(u*9.5)))
    grid(lambda u,v:(f(u)[0]-.0,f(u)[1]-.115+.23*v+.0,f(u)[2]),60,5,w,.012,'st')
    for i,(o,l) in enumerate(((.0,.09),(.030,.05),(-.018,.11),(.022,.065),(-.035,.08))): u=.80+.045*i;x,y,z=f(u);tube([(x-.022,y+o-l/2,z+.014),(x+.018,y+o+l/2,z+.014)],.0085,k,5)
def dobokpiece():
    """반듯하게 접어 내려놓은 도복 조각: 먹빛이 올 깊이 배었고 한쪽 끝은 찢겼다"""
    w=DOB();k=INK();r=IRM()
    with group() as g:
        solid(rbox((0,0,.045),(.44,.32,.045),.035).disp(lambda p:.006*np.sin(p[:,0]*21)*np.sin(p[:,1]*17)),(-.52,-.40,-.01),(.52,.40,.11),.012,w,'a',2);f=rbox((.02,.01,.125),(.40,.29,.040),.032).disp(lambda p:.006*np.sin(p[:,0]*19+1)*np.sin(p[:,1]*21));lo,hi=(-.46,-.36,.07),(.50,.36,.19);solid(f,lo,hi,.012,w,'b',2);_ink(f,lo,hi,[(.10,.02,.16)],.27,.011,4)
        for i in range(7): x=-.34+.115*i;prism([(x-.045,.0),(x+.045,.0),(x+.02,.09+.03*(i%3)),(x-.015,.05)],.018,(0,.30,.05),(w,k)[i in(3,4)],.003)
def door16():
    """피로 쓴 16 이 번져 오르는 문: 먹빛 나무 문짝과 돌 문틀, 문틈으로 새는 붉은 빛"""
    f=mat('df3',color=(.085,.080,.090),rough=.85,noise=.45,nscale=6,grime=.6,edge=.45);W=1.72;H=3.0;[box(.30,.44,H,(s*(W/2+.11),0,0),f,.03) for s in(-1,1)];box(W+.70,.48,.34,(0,0,H),f,.03);box(W+.50,.58,.12,(0,.05,0),f,.02);box(W+.06,.10,H,(0,-.10,.06),VOID(),.0);plate(W-.06,H-.10,(0,.045,.10),'s3door16',.42);box(W-.06,.05,H-.12,(0,.010,.10),DWD('df4',(.045,.036,.038)),.006)
    e=PUL(1.8,'pu5');box(.022,.02,H-.14,(-W/2+.015,.055,.10),e,.0);box(W-.04,.03,.022,(0,.06,.115),e,.0);cyl(.040,.05,(W/2-.24,.09,1.42),BRS('df5',(.24,.165,.070)),16,axis='y');tube([(W/2-.24+.075*math.cos(a),.12,1.34+.085*math.sin(a)) for a in np.linspace(0,6.283,18)],.014,BRS('df5',(.24,.165,.070)),6)
def cracked():
    """갈라져 들린 마루 한 자락: 널이 솟구치고 틈이 검다"""
    r=np.random.RandomState(5);w=[MAP('cr3%d'%i,c) for i,c in enumerate(((.10,.075,.058),(.075,.056,.046),(.125,.092,.066)))];prism([(-1.12,-.20),(-.5,-.30),(.2,-.18),(.7,-.28),(1.16,-.12),(1.10,.16),(.5,.30),(-.1,.18),(-.6,.32),(-1.10,.14)],.014,(0,0,0),VOID(),.0)
    for i in range(7):
        x=-1.05+.35*i;t=(4,-14,22,-8,31,-18,9)[i];L=r.uniform(.55,.95)
        with group() as g: prism([(-.15,-L*.5),(.15,-L*.5),(.16,L*.28),(.08,L*.5),(.0,L*.34),(-.10,L*.46),(-.16,L*.22)],.050,(0,0,0),w[i%3],.006)
        tilt(g.objs,'X',t);move(g.objs,(x,.10*(-1)**i,abs(math.sin(math.radians(t)))*L*.5+.0),r.uniform(-14,14))
both('s3_blackring',blackring);both('s3_fallencurtain0',lambda:fallencurtain(0));both('s3_fallencurtain1',lambda:fallencurtain(1));one('s3_bandage',bandage,-45,.95);one('s3_dobokpiece',dobokpiece,-25,.95);both('s3_door16',door16);one('s3_cracked',cracked,-30)
