# 사몽 광장·길 조형물 첫 묶음: 서문 뿌리 갱도(D)·지하 통로(G) · S-01 다과회 광장(B)·조각보 길(D)
from s1e import *
from s7z2 import uvgrid
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def one(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
def hoop(R,z,q,m,x=0,y=0,flat=None): tube([(x+R*math.cos(a),y+R*math.sin(a),z) for a in np.linspace(0,2*math.pi,49)],q,m,8,flat=flat)
PPR=lambda n='xp',c=(.52,.49,.42):mat(n,color=c,rough=.95,noise=.16,nscale=8,grime=.25,edge=.25)
PAINT=lambda n,c,rough=.55,**k:mat(n,color=c,rough=rough,noise=k.pop('noise',.35),nscale=k.pop('nscale',6),grime=k.pop('grime',.75),edge=k.pop('edge',.3),**k)
IRN=lambda n='xi',c=(.075,.078,.086):IRON(n,c,.55)
WRM=lambda n='xwl',e=1.5:GLOW(n,(1.0,.72,.38),e)
CRT=lambda n='xcr',c=(.27,.262,.25):C(n,c,.95,noise=.5,nscale=6,grime=.8)
BRK=lambda n='xck',c=(.36,.335,.30):C(n,c,.95,noise=.5,nscale=10,grime=.4)
RTB=lambda n='xrt',c=(.085,.056,.050):mat(n,color=c,rough=.62,noise=.6,nscale=8,grime=.35,edge=.6)
FAB=lambda n,c:mat(n,color=c,rough=1,noise=.32,nscale=12,grime=.45,edge=.3)
WOD=lambda n='xw',c=(.255,.150,.092):W1(n,c)
def slab(poly,h,at,rot=0,tilt_=(0,0),m=None,m2=None,rebar=0,seed=0):
    """부서진 콘크리트 판 한 장: 윗면은 닳은 바닥, 옆은 거친 단면, 철근 몇 가닥"""
    r=np.random.RandomState(seed)
    with group() as g:
        prism(poly,h,(0,0,0),m or CRT(),.015)
        for k in range(rebar):
            a,b=np.array(poly[k]),np.array(poly[(k+1)%len(poly)]);p=a+(b-a)*r.uniform(.3,.7);o=p/np.linalg.norm(p);tube([(p[0]-o[0]*.1,p[1]-o[1]*.1,h*.5),(p[0]+o[0]*.16,p[1]+o[1]*.16,h*.5+.02),(p[0]+o[0]*.30,p[1]+o[1]*.30,h*.5+r.uniform(.03,.14))],.016,IRON('rb',(.17,.085,.05),.8),6,4)
    M=Matrix.Translation((at[0],-at[1],at[2]))@Matrix.Rotation(-math.radians(rot),4,'Z')@Matrix.Rotation(-math.radians(tilt_[0]),4,'X')@Matrix.Rotation(math.radians(tilt_[1]),4,'Y')
    for o in g.objs:o.matrix_world=M@o.matrix_world
def shard(n,R,seed,el=.8):
    r=np.random.RandomState(seed);return [(R*r.uniform(.72,1.08)*math.cos(6.283*k/n+r.uniform(-.2,.2)),R*el*r.uniform(.72,1.08)*math.sin(6.283*k/n+r.uniform(-.2,.2))) for k in range(n)]
# ---- 서문 뿌리 갱도 ----------------------------------------------------------------------------------
def rootspine(k=0):
    """바닥을 뚫고 솟았다가 다시 파고드는 뿌리 다발(길 방향 = y): 굵은 줄기 하나를 가는 줄기 셋이 감고 올라간다. 0 한 번 굽은 등 1 두 번 물결 2 갈라져 엉킨 매듭"""
    m=RTB('xrt',(.070,.047,.043));m2=RTB('xrt2',(.050,.034,.033));m3=RTB('xrt3',(.098,.066,.057))
    L=([(0,-2.15,-.30),(.10,-1.65,.12),(-.10,-.95,.52),(.12,-.10,.66),(-.04,.75,.42),(.10,1.45,.08),(.02,1.95,-.30)],[(0,-2.2,-.3),(-.12,-1.75,.14),(.08,-1.1,.42),(-.06,-.40,.06),(.10,.25,.04),(-.10,.95,.46),(.08,1.6,.20),(0,2.15,-.3)],[(-.10,-2.1,-.3),(-.32,-1.4,.24),(.16,-.55,.48),(.30,.25,.36),(-.18,1.05,.26),(-.30,1.9,-.28)])[k]
    r=np.random.RandomState(k+1);Q=np.array(bez(L,10));N=len(Q);T=np.gradient(Q,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];S=np.cross(T,(0,0,1.));S/=np.linalg.norm(S,axis=1)[:,None];U=np.cross(S,T)
    R0=lambda t:.235*(1-.30*t)*(.55+.45*math.sin(math.pi*min(1,.12+t))**.5)
    for q in range(5):   # 다발: 굵기 다른 다섯 가닥이 서로 꼬인다
        w=(.62,.50,.44,.36,.30)[q];ph=q*1.257+k;P=[tuple(Q[i]+(S[i]*math.cos(ph+i*.085*(1 if q%2 else .8))+U[i]*math.sin(ph+i*.085*(1 if q%2 else .8)))*R0(i/N)*(.50+.12*q)) for i in range(0,N,3)];root(P,.235*w*1.25,.150*w*1.1,(m,m2,m3,m2,m)[q],10,4,q+k*5,lump=.07)
    # 옆으로 갈라져 나와 바닥을 기는 곁뿌리: 다시 두 갈래로
    for i in range(7):
        j=int(N*(.14+.105*i));s=(-1)**i;p=Q[j];l=r.uniform(.55,1.05);dy=r.uniform(-.15,.55);a=[tuple(p),(p[0]+s*.26,p[1]+dy*.25,max(.08,p[2]*.62)),(p[0]+s*(.30+l*.4),p[1]+dy*.6,.06),(p[0]+s*(.34+l*.75),p[1]+dy,.045),(p[0]+s*(.30+l),p[1]+dy*1.4,-.03)];root(a,.075,.018,(m2,m,m3)[i%3],8,7,i+k,lump=.08);root([a[2],(a[2][0]+s*.18,a[2][1]-.22,.05),(a[2][0]+s*.40,a[2][1]-.34,-.02)],.036,.012,m2,7,6,i+9)
    # 뚫고 나온 자리: 들뜬 판 조각이 둘레로 벌어졌다
    for i,(x,y,R,ro,ta) in enumerate(((.46,-1.72,.34,20,(8,-20)),(-.48,-1.80,.30,70,(6,22)),(.44,1.62,.32,-10,(-8,-18)),(-.46,1.72,.28,40,(-10,20)))): slab(shard(6,R,i+k*7),.09,(x,y,.05),ro,ta,CRT('xcr%d'%(i%2),((.20,.193,.183),(.165,.158,.150))[i%2]),rebar=1 if i in(0,3) else 0,seed=i+k)
    for i in range(12): a=r.uniform(-2.2,2.2);x=r.choice((-1,1))*r.uniform(.40,.80);q=r.uniform(.035,.075);solid(ell((x,a,q*.4),(q*1.2,q,q*.8)),(x-.12,a-.12,-.02),(x+.12,a+.12,.12),.016,CRT('xcs%d'%(i%2),((.155,.146,.136),(.090,.070,.060))[i%2]),'p',0)
def nightbulb(k=0):
    """뿌리 우리: 여러 가닥이 꼬여 올라가며 안에 갇힌 악몽의 빛을 감싼다. 빛깔이 저마다 다르다. 0 푸른 물 1 누런 등불 2 자줏빛"""
    c=((.20,.52,.72),(.90,.52,.16),(.56,.24,.66))[k];M=(RTB('xrt',(.070,.047,.043)),RTB('xrt2',(.050,.034,.033)),RTB('xrt3',(.098,.066,.057)));r=np.random.RandomState(k+4);H=(1.75,1.55,1.95)[k]
    solid(ell((0,0,H*.44),(.27,.27,H*.31)).disp(lambda p:.03*np.sin(p[:,0]*14+k)*np.sin(p[:,2]*9)),(-.36,-.36,.02),(.36,.36,H*.82),.03,GLOW('nb%d'%k,c,.34),'glow',1)
    n=9
    for i in range(n):
        a=i*6.283/n+k*.3;w=r.uniform(.055,.115);tw=r.uniform(.9,1.5)*(1 if i%4 else -1);P=[]
        for t in np.linspace(0,1,8): R=.34*math.sin(math.pi*min(1,.30+.62*t))**.8+.42*max(0,.18-t)*4*(.6+.4*r.rand());P.append((R*math.cos(a+tw*t),R*math.sin(a+tw*t),-.05+(H+.05)*t+(-.03 if t==0 else 0)))
        root(P,w*1.25,w*.42,M[i%3],9,6,i+k,lump=.09)
    for i in range(6): a=i*1.047+.4+k;l=r.uniform(.55,.95);root([(.30*math.cos(a),.30*math.sin(a),.20),(.52*math.cos(a+.15),.52*math.sin(a+.15),.07),(l*math.cos(a+.35),l*math.sin(a+.35),.04),((l+.28)*math.cos(a+.5),(l+.28)*math.sin(a+.5),-.03)],.070,.016,M[(i+1)%3],8,7,i,lump=.08)
    [root([(.05*i-.05,0,H-.08),(.14*math.cos(i*2.1+k),.14*math.sin(i*2.1+k),H+.14),(.10*math.cos(i*2.1+k+1),.10*math.sin(i*2.1+k+1),H+.26+.08*i)],.055,.010,M[i],8,7,i+3) for i in range(3)]
def flashlight(k=0):
    """떨어뜨린 손전등: 켜진 채 바닥에 누웠다. 머리 = +y"""
    b=IRN('fb',(.105,.115,.105)) if k==0 else PAINT('fr',(.33,.070,.055));i=IRN()
    with group() as g:
        cyl(.075,.52,(0,-.30,0),b,20,axis='y');[cyl(.080,.020,(0,-.26+.07*j,0),i,20,axis='y') for j in range(5)];cyl(.080,.16,(0,.20,0),b,22,r2=.135,axis='y');cyl(.140,.07,(0,.35,0),i,24,axis='y');cyl(.118,.02,(0,.415,0),GLOW('fl',(1.0,.95,.80),3.0),24,axis='y');box(.040,.11,.030,(0,.05,.070),RSD('sw2',(.35,.08,.06)),.008);cyl(.080,.03,(0,-.33,0),i,20,axis='y');tube([(0,-.33,.02),(.06,-.44,-.05),(.16,-.50,-.10),(.10,-.36,-.11)],.010,THR(),6,6)
    move(g.objs,(0,0,.135))
def heave(k=0):
    """뿌리가 밀어 올려 솟은 바닥판: 흙더미를 비집고 굵은 뿌리가 지나가고, 깨진 판들이 바깥으로 기대 누웠다"""
    m=RTB('xrt2',(.066,.045,.041));r=np.random.RandomState(k+11);e=C('xhs',(.075,.056,.046),1,noise=.5,nscale=9,grime=.3)
    solid(ell((0,0,-.10),(.78,.66,.40)).disp(lambda p:.05*np.sin(p[:,0]*9+k)*np.sin(p[:,1]*8)),(-1,-1,0),(1,1,.45),.04,e,'e',0)
    A=(((-20,.62,.60,26),(85,.60,.52,30),(172,.64,.62,24),(262,.60,.50,28)),((20,.60,.55,28),(110,.62,.64,24),(215,.62,.56,30)))[k]
    for i,(an,d,R,ti) in enumerate(A):
        a=math.radians(an);slab(shard(6,R,i+k*5+2,.85),.12,(d*math.cos(a),d*math.sin(a),.02+R*.62*math.sin(math.radians(ti))),an,(0,ti),CRT('xcr%d'%(i%2),((.27,.262,.25),(.23,.222,.215))[i%2]),rebar=1 if i in(0,2) else 0,seed=i+k)
    root([(-.30,-1.05,-.10),(-.16,-.60,.16),(.02,-.10,.48),(.10,.36,.40),(.24,.80,.10),(.30,1.10,-.10)],.135,.075,m,10,12,k,lump=.09);root([(.20,-.95,-.10),(.16,-.50,.20),(-.08,-.05,.46),(-.16,.40,.30),(-.34,.92,-.08)],.080,.035,m,8,10,k+3,lump=.08)
    for i in range(3): slab(shard(5,.13+.03*i,i+20+k,.85),.07,((-1.05,.98,.15)[i],(-.62,-.70,1.12)[i],0),i*40,(0,0),CRT('xcr0'))
# ---- 서문 지하 통로 ----------------------------------------------------------------------------------
def guardlamp():
    """지키는 등: 철망 갓을 쓴 전등이 굽은 쇠기둥에 매달렸다. 기둥에 흰 띠와 작은 호출 종"""
    i=IRN('gl',(.105,.120,.118));w=PPR('gw',(.50,.49,.44));cyl(.26,.08,(0,0,0),CRT(),26,b=.01);cyl(.15,.12,(0,0,.08),i,22,r2=.075);cyl(.048,2.05,(0,0,.18),i,14);[cyl(.052,.10,(0,0,z),w,14) for z in(.72,.98)];tube([(0,0,2.20),(0,.03,2.42),(0,.18,2.56),(0,.38,2.55),(0,.46,2.44)],.036,i,10,7);lathe([(.03,2.46),(.09,2.43),(.24,2.30),(.27,2.24),(.255,2.24),(.08,2.38),(.0,2.40)],(0,.46,0),PAINT('gs',(.12,.235,.205)),30)
    solid(ell((0,.46,2.17),(.095,.095,.135)),(-.13,.33,2.0),(.13,.59,2.34),.012,WRM('gb',2.8),'b',1);[tube([(.13*math.cos(a),.46+.13*math.sin(a),2.27),(.14*math.cos(a),.46+.14*math.sin(a),2.10),(0,.46,1.97)],.008,i,5,4) for a in np.arange(6)*1.047];hoop(.142,2.12,.008,i,0,.46)
    lathe([(0,.0),(.075,.0),(.065,.03),(.045,.075),(0,.09)],(0,.09,1.34),BRASS('gb2'),20);cyl(.020,.09,(0,.05,1.40),i,8,axis='y');tube([(0,.09,1.34),(0,.10,1.12)],.007,THR(),5)
def exitarch():
    """활짝 열린 마지막 문: 두꺼운 두 짝 방공문이 바깥으로 열리고 새벽빛이 든다. 문턱에 아무도 없다. 너비 3.2"""
    s=STEEL('ds',(.180,.205,.200));d=STEEL('ds2',(.105,.120,.118));W=1.10;H=2.30;y=PAINT('ey',(.44,.33,.10))
    O=[(-W,0),(W,0),(W,H-.45)]+[(W*math.cos(t),H-.45+.62*math.sin(t)) for t in np.linspace(0,math.pi,18)]+[(-W,H-.45)];prism(O,.02,(0,-.02,0),GLOW('el',(1.0,.70,.38),.92),.0,axis='y')
    P=[(-W-.12,0),(-W-.12,H-.45)]+[((W+.12)*math.cos(t),H-.45+.74*math.sin(t)) for t in np.linspace(math.pi,0,20)]+[(W+.12,H-.45),(W+.12,0)];tube([(x,.10,z) for x,z in P],.13,s,4,flat=(.24,.16));[vcyl(.030,.03,(x*1.0,.235,z),d,seg=12) for x,z in P[1:-1:2]]
    box(2*W+.60,.44,.07,(0,.18,0),d,.015);[prism([(-W+.0+j*.275,.0),(-W+.13+j*.275,.0),(-W+.20+j*.275,.055),(-W+.07+j*.275,.055)],.008,(0,.405,.008),y,.0,axis='y') for j in range(8)]
    for q in(-1,1):
        with group() as g:
            box(W-.04,.14,H-.20,(W/2,0,.08),s,.03);[box(W-.30,.05,.62,(W/2,yy,z),d,.03) for yy in(.075,-.075) for z in(.26,1.12)];vcyl(.20,.05,(W/2,.10,1.02),d,seg=26);tube([(W/2+.17*math.cos(a),.17,1.02+.17*math.sin(a)) for a in np.linspace(0,6.283,29)],.020,BRASS('eb'),7);[tube([(W/2,.16,1.02),(W/2+.17*math.cos(a),.17,1.02+.17*math.sin(a))],.013,BRASS('eb'),6) for a in(.5,2.6,4.7)]
        if q<0: pass
        for o in g.objs:
            if q>0:o.matrix_world=Matrix.Diagonal((-1,1,1,1))@o.matrix_world
        move(g.objs,(q*(W+.10),.26,0),112 if q<0 else -104)
    box(.62,.10,.26,(0,.16,H+.36),C('eg',(.03,.10,.06),.6),.01);box(.54,.03,.18,(0,.215,H+.40),GLOW('eg2',(.25,1.0,.55),1.0),.0)
def sentrybox():
    """지키는 이의 초소: 널로 짠 반칸, 접이 걸상과 줄 그은 근무 장부, 걸린 담요. 안쪽 등은 켜져 있다. 너비 1.7"""
    w=WOD('sw',(.200,.180,.140));w2=WOD('sw2',(.150,.135,.108));i=IRN();W=1.6;D=1.05;H=2.05;box(W+.1,D+.1,.09,(0,0,0),w2,.01)
    [box(W/9-.008,.05,H-.05,(-W/2+W/18+k*W/9,-D/2+.02,.09),(w,w2)[k%2],.004) for k in range(9)]
    for s in(-1,1): [box(.05,D/6-.008,H-.05 if k<3 else .95,(s*(W/2-.02),-D/2+D/12+k*D/6,.09),(w,w2)[k%2],.004) for k in range(6)];box(.08,.08,H-.02,(s*(W/2-.02),D/2-.03,.09),w2,.008);box(.07,D*.55,.07,(s*(W/2-.02),D/4,1.02),w,.008)
    prism([(-D/2-.16,H+.26),(D/2+.24,H+.02),(D/2+.24,H+.08),(-D/2-.16,H+.32)],W+.30,(-(W+.30)/2,0,0),PAINT('sr',(.115,.150,.140)),.006,axis='x')
    box(.72,.34,.05,(.30,-.28,.86),w2,.008);box(.34,.24,.030,(.24,-.24,.915),PPR('sp',(.50,.48,.41)),.004);[tube([(.12,-.32+.045*j,.948),(.36,-.32+.045*j,.948)],.005,THR(),4) for j in range(5)];cyl(.055,.12,(.55,-.30,.91),TIN('sc'),14);cyl(.022,.62,(-.30,.02,.10),i,10);cyl(.20,.05,(-.30,.02,.70),WOD('st',(.28,.16,.095)),24);cyl(.17,.03,(-.30,.02,.09),i,22)
    solid(rbox((-.52,-.42,1.42),(.20,.055,.34),.04).disp(lambda p:.016*np.sin(p[:,0]*26)),(-.76,-.52,1.0),(-.28,-.32,1.80),.018,FAB('sb',(.185,.105,.090)),'bl',1);tube([(.0,-.05,H+.02),(0,-.05,1.80)],.010,THR(),5);lathe([(.03,1.82),(.13,1.72),(.14,1.69),(.03,1.76)],(0,-.05,0),PAINT('gs',(.12,.235,.205)),24);solid(ell((0,-.05,1.68),(.055,.055,.075)),(-.08,-.13,1.58),(.08,.03,1.78),.010,WRM('gb',2.4),'b',1)
def bunkbench():
    """벽에 붙은 접이 침상: 쇠사슬에 매달린 천 침상 둘, 개어 둔 담요. 너비 2.1"""
    i=IRN('bi',(.120,.135,.132));f=FAB('bf',(.255,.265,.225))
    for z in(.46,1.32):
        for y in(.10,.72): cyl(.026,2.0,(-1.0,y,z),i,10,axis='x')
        for x in(-1.0,1.0): cyl(.026,.62,(x,.10,z),i,10,axis='y')
        grid(lambda u,v,z=z:(-.97+1.94*u,.11+.60*v,z+.015-.07*math.sin(math.pi*v)*(.7+.3*math.sin(math.pi*u))),15,9,f,.02);[tube([(s*.96,.70,z+.02),(s*.96,.06,z+.60)],.012,i,6) for s in(-1,1)]
    [box(.07,.07,2.05,(s*1.0,.05,0),i,.008) for s in(-1,1)];solid(rbox((-.66,.40,.54),(.22,.24,.075),.05),(-.9,.1,.44),(-.4,.7,.66),.018,FAB('b1',(.20,.110,.095)),'q',1);solid(rbox((.62,.40,1.42),(.24,.22,.085),.06),(.3,.1,1.3),(.9,.7,1.56),.018,FAB('b2',(.42,.39,.32)),'q',1)
def signalbell(d=1):
    """벽의 비상종과 멈춘 확성기, 바랜 화살표 판: 화살표는 문 쪽"""
    i=IRN();box(1.30,.06,.62,(0,.03,1.10),PAINT('sbp',(.40,.38,.31)),.01);g=PAINT('sba',(.10,.235,.185));prism([(d*a,b) for a,b in((-.50,1.36),(.10,1.36),(.10,1.24),(.46,1.42),(.10,1.60),(.10,1.48),(-.50,1.48))][::d],.02,(0,.075,0),g,.0,axis='y')
    vcyl(.20,.05,(-.36,.06,2.05),i,seg=26);solid(ell((-.36,.14,2.05),(.18,.10,.18)).cut(F(lambda p:.10-p[:,1])),(-.58,.08,1.84),(-.14,.27,2.26),.014,PAINT('sbr',(.36,.075,.060)),'bell',1);vcyl(.03,.03,(-.36,.24,2.05),BRASS('sbb'),seg=12);cyl(.07,.26,(.34,.06,2.05),i,20,r2=.20,axis='y');cyl(.165,.01,(.34,.312,2.05),BLK('sbk'),22,axis='y')
# ---- S-01 다과회 광장 --------------------------------------------------------------------------------
def giantspool():
    """거대한 실패와 바늘: 핏빛 실이 겹겹이 감겼고, 풀린 끝이 바늘귀를 지나 바닥으로 흘러내린다. 실패 지름 3.4, 높이 3.1"""
    w=WOD('gsw',(.36,.235,.140));w2=WOD('gsw2',(.27,.170,.100));t=[mat('gst%d'%k,color=c,rough=.75,noise=.25,nscale=16,grime=.35,edge=.45) for k,c in enumerate(((.290,.050,.055),(.225,.036,.044),(.345,.070,.070)))];R=1.62
    lathe([(0,0),(R-.06,0),(R,.05),(R,.20),(R-.05,.27),(R-.42,.40),(0,.40)],(0,0,0),w,64);lathe([(0,2.62),(R-.42,2.62),(R-.05,2.75),(R,2.82),(R,2.97),(R-.06,3.03),(.34,3.03),(.30,2.90),(0,2.90)],(0,0,0),w,64);[hoop(R-.012,z,.020,w2) for z in(.125,2.895)];hoop(R*.62,3.035,.022,w2);cyl(.27,.02,(0,0,2.90),C('gsk',(.012,.010,.010),1,noise=0),26)
    r=np.random.RandomState(3)
    for j in range(27): z=.45+j*.081;q=1.16+.10*math.sin(j*.55)+.05*math.sin(j*1.9);hoop(q,z,.052,t[r.randint(3)])
    cyl(1.12,2.24,(0,0,.40),t[1],48);[tube([(1.24*math.cos(a),1.24*math.sin(a),z0+(z1-z0)*u) for u,a in zip(np.linspace(0,1,24),np.linspace(a0,a0+2.6,24))],.040,t[2],8) for z0,z1,a0 in((.7,2.3,-.3),(2.2,.9,.4),(1.0,1.9,1.4))]
    # 비스듬히 기대 꽂힌 바늘
    s=SIL('gsn',(.52,.52,.51));a=np.array((2.35,1.05,.0));b=np.array((.72,1.42,3.95));D=(b-a)/np.linalg.norm(b-a);P=lambda q:tuple(a+(b-a)*q);tube([P(0),P(.05),P(.5),P(.80)],.020,s,14,6,r_end=.075);e0,e1=np.array(P(.79)),np.array(P(1.0));n=np.array((.0,.10,.0));[tube([tuple(e0),tuple(e0+(e1-e0)*.35+q*n),tuple(e0+(e1-e0)*.7+q*n),tuple(e1)],.050,s,10,8) for q in(-1,1)];solid(ell(tuple(e1),(.075,.085,.075)),e1-.13,e1+.13,.014,s,'t',1)
    m=np.array(P(.90));tube([(1.02,.62,2.35),(1.10,1.10,2.75),tuple(m+(-.08,-.10,.02)),tuple(m+(.06,.14,-.04)),(1.35,1.85,2.3),(1.55,2.05,1.0),(1.70,2.15,.10),(2.05,2.35,.05),(2.45,2.15,.05)],.045,t[0],10,14)
    for i in range(6): x,y=a[0]+.30*math.cos(i*1.05),a[1]+.24*math.sin(i*1.05);slab(shard(5,.15,i+30),.05,(x,y,.02),i*50,(12*math.sin(i),12*math.cos(i)),FAB('gsf',(.115,.145,.080)),seed=i)
def rosehedge(k=0):
    """네모지게 깎은 장미 울타리 한 토막: 시든 꽃마다 웃는 입꼬리로 꿰맸다. 1 은 가운데가 무너져 실로 여몄다. 너비 2.6"""
    c=mat('hdi',color=(.036,.052,.028),rough=1,noise=.35);W=1.24;H=1.30;D=.36;f=rbox((0,0,H/2+.06),(W,D,H/2),.12)
    if k:f=f.cut(ell((.18,0,H+.12),(.42,.8,.46)),.12)
    solid(f,(-W-.1,-D-.1,0),(W+.1,D+.1,H+.2),.045,c,'in',0);r=np.random.RandomState(k+2);P=[]
    gap=lambda x,z:k and ((x-.18)/.42)**2+((z-H-.12)/.46)**2<1
    for _ in range(3600):
        q=r.rand()
        if q<.52: x,z=r.uniform(-W,W),r.uniform(.08,H+.05);p,d=(x,D,z),(0,1,.1)
        elif q<.78: x,y=r.uniform(-W,W),r.uniform(-D,D);p,d=(x,y,H+.06),(0,0,1)
        else: y,z=r.uniform(-D,D),r.uniform(.08,H+.05);s=1 if r.rand()<.75 else -1;p,d=(s*W,y,z),(s,0,.1)
        if gap(p[0],p[2]): continue
        P.append((p,d))
    if k: P+=[((.18+.42*math.cos(a),r.uniform(-D,D),H+.12-.46*abs(math.sin(a))),(-math.cos(a),0,.8)) for a in r.uniform(3.3,6.1,420)]
    [leaves(P[q::3],LEA(q),.092,seed=q+k*3) for q in range(3)]
    B=((-.92,1.02,0),(-.36,.58,0),(.52,.42,0),(.98,.98,0),(-1.0,.40,0),(.24,.94 if not k else .60,0),(-.55,1.10,0),(.86,.24,0));C_=[(.40,.150,.155),(.31,.105,.115),(.45,.22,.20)]
    for i,(x,z,_) in enumerate(B): smilebud((x,D+.055,z),(.10*math.sin(i),1,.22),.125 if i%2 else .145,i+k*9,RSE('rsh%d'%(i%3),C_[i%3]),RSD('rsd%d'%(i%3),tuple(v*.6 for v in C_[i%3])),done=0 if i in(1,6) else 1)
    for i,x in enumerate((-.70,.02,.70)): 
        if gap(x,H+.02): continue
        smilebud((x,.05,H+.12),(.05,.45,1),.135,i+20,RSE('rsh%d'%(i%3),C_[i%3]),RSD('rsd%d'%(i%3),tuple(v*.6 for v in C_[i%3])),done=i%2)
    if k: [tube([(.18-.40+.02*i,D*.7-.22*i,H+.02-.05*i),(.18,D*.7-.22*i,H-.10-.03*i),(.18+.40-.02*i,D*.7-.22*(i+.5),H+.02-.05*i)],.020,LIN('hth',(.52,.47,.37)),6,6) for i in range(4)]
    [tube([(x,D*.3,0),(x+.03,D*.3,.14)],.045,DWD(),8) for x in(-.9,0,.9)]
def tiltcup(k=0):
    """엎어진 큰 찻잔: 금테와 바랜 장미 무늬. 쏟아진 자리에 받침 접시가 기댔다. 1 은 이가 빠졌다. 지름 1.8"""
    p=POR('tcp',(.62,.59,.53));g=BRASS('tcg');dk=mat('tct',color=(.20,.085,.050),rough=.25,noise=.2);rs=RSE('tcr',(.42,.16,.165));lf=C('tcl',(.16,.22,.12),.6)
    with group() as q:
        lathe([(0,.0),(.36,.0),(.40,.05),(.36,.10),(.52,.22),(.80,.55),(.90,.95),(.93,1.10),(.90,1.12),(.86,1.10),(.83,.95),(.72,.57),(.46,.27),(0,.20)],(0,0,0),p,56);hoop(.915,1.11,.022,g);hoop(.385,.04,.018,g);cyl(.62,.02,(0,0,.44),dk,40)
        tube([(.84,0,.86),(1.16,0,.98),(1.36,0,.76),(1.20,0,.46),(.72,0,.40)],.060,p,12,9)
        for i in range(9):
            a=.35+i*.698;R=.80+.03;x,y,z=R*math.cos(a)*1.02,R*math.sin(a)*1.02,.70+.06*(i%2);n=np.array((math.cos(a),math.sin(a),-.25));u=np.array((-math.sin(a),math.cos(a),0));v=np.cross(n,u)
            for t in np.arange(5)*1.257: c=np.array((x,y,z))+(u*math.cos(t)+v*math.sin(t))*.050;solid(ell(tuple(c),(.042,)*3),c-.06,c+.06,.012,rs,'r',0)
            for s in(-1,1): c=np.array((x,y,z))+u*s*.13;solid(ell(tuple(c),(.050,.050,.026)),c-.07,c+.07,.012,lf,'l',0)
    M=Matrix.Translation((0,-.06,.92))@Matrix.Rotation(math.radians(-58),4,'X' )@Matrix.Rotation(math.radians(200 if k==0 else 160),4,'Z')@Matrix.Translation((0,0,-.62))
    for o in q.objs:o.matrix_world=M@o.matrix_world
    zmin=min((o.matrix_world@v.co).z for o in q.objs for v in o.data.vertices)
    for o in q.objs:o.matrix_world=Matrix.Translation((0,0,-zmin))@o.matrix_world
    with group() as s: lathe([(0,0),(.40,0),(.46,.03),(.86,.10),(.94,.15),(.92,.17),(.84,.13),(.44,.06),(0,.05)],(0,0,0),p,52);hoop(.93,.155,.018,g)
    move(s.objs,(-1.30 if k else 1.30,.22,0),0)
def teaboard(k=0):
    """다과회의 긴 탁자 한 토막: 흘러내린 흰 식탁보, 멈춘 시계와 식은 찻잔. 1 은 케이크 접시와 리본. 너비 2.6"""
    w=WOD('tbw',(.24,.135,.085));L=1.30;D=.52;H=.86;c=FAB('tbc',(.50,.475,.42));p=POR('tcp',(.62,.59,.53));g=BRASS('tcg')
    [lathe([(.05,0),(.07,.05),(.045,.14),(.075,.36),(.05,.55),(.07,.80)],(sx*(L-.14),sy*(D-.12),0),w,14) for sx in(-1,1) for sy in(-1,1)];box(2*L,2*D,.05,(0,0,H-.05),w,.01)
    solid(rbox((0,0,H+.005),(L+.03,D+.03,.022),.015),(-L-.1,-D-.1,H-.05),(L+.1,D+.1,H+.06),.02,c,'t',0)
    f=lambda u,v:((-L-.03)+(2*L+.06)*u,D+.035+.035*math.sin(u*31)*v+.02*v,H+.02-(.40+.06*math.sin(u*9+k))*v);grid(f,70,9,c,.012);[grid(lambda u,v,s=s:(s*(L+.035+.03*math.sin(u*19)*v),-D-.03+(2*D+.06)*u,H+.02-(.36+.05*math.sin(u*7))*v),40,9,c,.012) for s in(-1,1)]
    tube([f(u,.96) for u in np.linspace(0,1,60)],.012,LIN('tbl',(.62,.57,.46)),5)
    cup=lambda x,y:(lathe([(0,.0),(.07,0),(.15,.02),(.16,.03),(0,.015)],(x,y,H+.028),p,26),lathe([(0,.02),(.05,.02),(.09,.08),(.10,.14),(.092,.14),(.08,.08),(0,.05)],(x,y,H+.028),p,24),tube([(x+.09,y,H+.14),(x+.15,y,H+.12),(x+.09,y,H+.075)],.010,p,7,5),cyl(.082,.004,(x,y,H+.135),mat('tct',color=(.20,.085,.050),rough=.25,noise=.2),20))
    [cup(x,y) for x,y in((-.95,.26),(-.10,.30),(.92,-.20),(-.45,-.28))]
    if k==0:
        vcyl(.24,.13,(.42,-.05,H+.31),w,seg=30);vcyl(.205,.02,(.42,.085,H+.31),p,seg=30);box(.44,.18,.06,(.42,-.0,H+.03),w,.01);[tube([(.42,.112,H+.31),(.42+q*math.sin(a),.112,H+.31+q*math.cos(a))],.010,THR(),5) for a,q in((0,.15),(-.55,.10))];[box(.012,.006,.030,(.42+.17*math.sin(a),.108,H+.295+.17*math.cos(a)),THR(),.0) for a in np.arange(12)*.5236];lathe([(0,.0),(.12,0),(.17,.06),(.18,.16),(.12,.25),(.05,.27),(.03,.31),(0,.32)],(-.62,.0,H+.028),p,28);tube([(-.46,.0,H+.12),(-.34,.0,H+.20),(-.28,.0,H+.29)],.028,p,9,5,r_end=.018);tube([(-.78,.0,H+.24),(-.90,.0,H+.20),(-.79,.0,H+.10)],.016,p,8,5)
    else:
        cyl(.05,.20,(.35,-.02,H+.02),p,16);lathe([(0,.21),(.34,.21),(.36,.24),(0,.235)],(.35,-.02,H),p,36);cyl(.25,.17,(.35,-.02,H+.24),mat('ckb',color=(.56,.47,.41),rough=.8,noise=.2),34);[solid(ell((.35+.20*math.cos(a),-.02+.20*math.sin(a),H+.44),(.045,)*3),(.35+.20*math.cos(a)-.06,-.08+.20*math.sin(a),H+.37),(.35+.20*math.cos(a)+.06,.04+.20*math.sin(a),H+.50),.012,RSE('tcr',(.42,.16,.165)),'ch',0) for a in np.arange(7)*.8976];tube([(-1.1,.46,H+.04),(-.7,.20,H+.04),(-.3,.05,H+.04),(-.62,-.15,H+.04),(-.8,.30,H+.04),(-.52,.58,H-.05),(-.50,.60,H-.36)],.030,VEL('rb2',(.36,.085,.095)),6,12,flat=(.045,.010))
# ---- S-01 조각보 길 -----------------------------------------------------------------------------------
def floorneedle(k=0):
    """바닥 천을 꿰뚫은 큰 바늘: 귀에 실이 꿰였고 찔린 자리가 우물처럼 오목하다. 1 은 반대로 기울어 부러졌다"""
    s=SIL('fns',(.52,.52,.51));t=mat('fnt%d'%k,color=((.44,.39,.29),(.300,.060,.065))[k],rough=.8,noise=.25,nscale=14,grime=.3,edge=.45);D=np.array(((.34,.10,1.0),(-.40,.14,1.0))[k]);D/=np.linalg.norm(D);P=lambda z:tuple(D*z);H=(2.75,1.75)[k]
    grid(lambda u,v:((.10+.42*v)*math.cos(6.283*u),(.10+.42*v)*math.sin(6.283*u),.13*math.exp(-((v-.32)/.30)**2)*(1+.18*math.sin(u*6.283*7))-.03),42,9,FAB('fnc',(.330,.255,.225)),.01);cyl(.11,.01,(0,0,.02),BLK('fnk',(.012,.010,.010)),18)
    tube([P(-.03),P(.3),P(H*.7),P(H*.88)],.045,s,12,5,r_end=.062)
    if k==0: a,b=np.array(P(H*.87)),np.array(P(H*1.10));n=np.array((-.03,.075,0));[tube([tuple(a),tuple(a+(b-a)*.4+q*n),tuple(a+(b-a)*.75+q*n),tuple(b)],.036,s,9,8) for q in(-1,1)];solid(ell(tuple(b),(.055,.06,.05)),b-.09,b+.09,.012,s,'t',1);e=np.array(P(H*.99));tube([tuple(e+(-.05,-.35,-.8)),tuple(e+(-.02,-.10,.0)),tuple(e),tuple(e+(.05,.14,-.10)),(1.02,.55,1.3),(.92,.62,.45),(.70,.80,.05),(.20,.90,.05),(-.35,.62,.05),(-.72,.30,.05)],.032,t,9,14)
    else:
        e=P(H*.88);prism(shard(6,.055,3),.02,(e[0],e[1],e[2]-.01),SIL('fns2',(.30,.30,.30)),.002)
        with group() as g: tube([(0,-.55,.06),(0,.35,.06)],.060,s,12);[tube([(0,.34,.06),(q*.075,.50,.06),(q*.075,.66,.06),(0,.80,.06)],.034,s,9,8) for q in(-1,1)]
        move(g.objs,(.72,.30,0),-34);tube([(.98,.78,.05),(1.2,.95,.05),(1.05,1.25,.05),(.55,1.12,.05),(.10,.85,.05),(-.45,.95,.05)],.032,t,9,12)
def quiltroll(k=0):
    """둘둘 만 조각보 두루마리 셋: 끝이 풀려 조각 무늬가 보인다"""
    cs=((.30,.215,.185),(.225,.245,.235),(.335,.285,.205),(.255,.150,.150),(.215,.185,.235),(.265,.275,.200));e=FAB('qre',(.44,.40,.33))
    def roll(R,L,x,z,s,yy=0):
        N=7;w=L/N
        for j in range(N):
            for q in range(8): a0,a1=q*.785,(q+1)*.785;prism([(R*math.cos(a),R*math.sin(a)) for a in np.linspace(a0,a1,5)]+[(R*.9*math.cos(a),R*.9*math.sin(a)) for a in np.linspace(a1,a0,5)],w-.006,(yy-L/2+j*w,0,0),FAB('qr%d'%((j*2+q*3+s)%6),cs[(j*2+q*3+s)%6]),.004,axis='x') if 0 else None
        with group() as g:
            grid(lambda u,v:(-L/2+L*u,R*(1+.02*math.sin(u*44))*math.cos(6.283*v),R*(1+.02*math.sin(u*44))*math.sin(6.283*v)),2,2,e) if 0 else None
            for j in range(N):
                for q in range(9):
                    a0,a1=q*.6981,(q+1)*.6981;grid(lambda u,v,a0=a0,a1=a1,j=j:(-L/2+(j+u)*w,(R+.020*math.sin(math.pi*u)**.5*math.sin(math.pi*v)**.5)*math.cos(a0+(a1-a0)*v),(R+.020*math.sin(math.pi*u)**.5*math.sin(math.pi*v)**.5)*math.sin(a0+(a1-a0)*v)),6,6,FAB('qr%d'%((j*2+q*3+s)%6),cs[(j*2+q*3+s)%6]))
            for sx in(-1,1): cyl(R-.01,.02,(sx*L/2-.01,0,0),e,30,axis='x');tube([(sx*(L/2+.012),q*(R/7.0)*math.cos(a)/6.283*1.0+0,q*(R/7.0)*math.sin(a)/6.283) for q,a in [(t,t) for t in np.linspace(.6,40,90)]],.009,FAB('qrk',(.17,.12,.11)),4)
        move(g.objs,(x,yy,z),0)
    roll(.27,1.9,0,.27,k,-.30);roll(.25,1.75,.04,.25,k+2,.27);k or roll(.24,1.6,-.03,.68,k+4,-.02)
    if k: f=lambda u,v:(-.86+1.70*u,.45+.85*v,.03+.10*math.exp(-v*6)+.018*math.sin(u*17+v*5));[grid(lambda u,v,i=i,j=j:f((i+u)/7,(j+v)/3),6,6,FAB('qr%d'%((i*2+j*3)%6),cs[(i*2+j*3)%6]),.012) for i in range(7) for j in range(3)]
def bigbutton(k=0):
    """쌓인 큰 단추: 자개·뿔·쇠 단추가 비스듬히 포개졌다. 구멍에는 끊긴 실"""
    S=((((0,0,0),.62,0,(.45,.40,.33)),((.06,.05,.14),.50,8,(.30,.090,.085)),((-.04,.02,.28),.40,-7,(.20,.23,.245)),((.70,.40,0),.34,0,(.34,.245,.14))),(((0,0,0),.56,0,(.215,.150,.105)),((.03,-.04,.14),.46,-9,(.48,.45,.39)),((-.72,.34,0),.40,0,(.26,.235,.30))))[k]
    for i,(at,R,ti,c) in enumerate(S):
        m=mat('bb%d%d'%(k,i),color=c,rough=.30,noise=.25,nscale=5,grime=.4,edge=.5);h=[ell((q*R*.20,s*R*.20,.06),(R*.095,R*.095,.3)) for q in(-1,1) for s in(-1,1)]
        with group() as g:
            f=F(lambda p,R=R:np.maximum(np.hypot(p[:,0],p[:,1])-R,np.abs(p[:,2]-.065)-(.058-.030*(np.hypot(p[:,0],p[:,1])<R*.72))))
            for q in h:f=f.cut(q)
            solid(f,(-R-.05,-R-.05,-.02),(R+.05,R+.05,.15),.020,m,'bt',2)
            if i in(1,3) or k: tube([(-R*.20,-R*.20,.02),(-R*.1,-R*.1,.125),(R*.1,R*.1,.125),(R*.20,R*.20,.02)],.022,LIN('bbt',(.50,.45,.35)),6,5);tube([(R*.20,-R*.20,.02),(0,0,.14),(-R*.20,R*.20,.02)],.022,LIN('bbt',(.50,.45,.35)),6,5)
        for o in g.objs:o.matrix_world=Matrix.Translation(at)@Matrix.Rotation(math.radians(ti),4,'Y')@Matrix.Rotation(math.radians(ti*.7),4,'X')@o.matrix_world
def pincushion():
    """큰 바늘꽂이: 토마토 모양 헝겊 공에 머리 둥근 시침핀과 끊긴 바늘이 빽빽하다"""
    r_=FAB('pcr',(.40,.105,.090));g=FAB('pcg',(.15,.20,.115));solid(F(lambda p:(np.sqrt((p[:,0]/.80)**2+(p[:,1]/.80)**2+((p[:,2]-.50)/.52)**2)-1)*.52+.045*(1-np.abs(np.cos(np.arctan2(p[:,1],p[:,0])*3)))**2*np.clip(1.2-np.hypot(p[:,0],p[:,1])*0,0,1)),(-.9,-.9,-.05),(.9,.9,1.1),.030,r_,'t',2)
    [tube([(.80*math.cos(a),.80*math.sin(a),.44),(.66*math.cos(a),.66*math.sin(a),.80),(.30*math.cos(a),.30*math.sin(a),.99),(0,0,.99)],.020,THR(),6,7) for a in np.arange(6)*1.047+.524];[grid(lambda u,v,a=a:((.05+.42*u)*math.cos(a)+(.10*math.sin(math.pi*u)*(v*2-1))*-math.sin(a),(.05+.42*u)*math.sin(a)+(.10*math.sin(math.pi*u)*(v*2-1))*math.cos(a),1.03+.05*math.sin(math.pi*u)-.10*u),8,5,g,.02) for a in np.arange(5)*1.257]
    r=np.random.RandomState(2);H=((.50,.44,.34),(.42,.30,.10),(.12,.20,.27),(.50,.47,.42),(.28,.10,.20));s=SIL('pcn')
    for i in range(17): a=r.uniform(-1.0,2.9);b=r.uniform(.45,1.15);d=np.array((math.cos(a)*math.cos(b),math.sin(a)*math.cos(b),math.sin(b)));p=np.array((0,0,.50))+d*np.array((.72,.72,.47));l=r.uniform(.28,.50);q=p+(d+r.uniform(-.2,.2,3))*l;tube([tuple(p),tuple(q)],.013,s,6);solid(ell(tuple(q),(.055,)*3),q-.075,q+.075,.013,C('ph%d'%(i%5),H[i%5],.3,noise=.1),'h',0)
def threadwall():
    """벽의 실걸이 판: 색 바랜 실패가 줄지어 꽂혔고 한 줄은 비었다. 가위 하나가 걸렸다. 너비 1.9"""
    w=WOD('tww',(.235,.140,.090));w2=WOD('tww2',(.165,.100,.068));box(1.86,.07,1.36,(0,.035,.78),w2,.012);[box(1.96,.12,.07,(0,.06,z),w,.010) for z in(.72,2.12)];[box(.07,.12,1.42,(q*.95,.06,.74),w,.010) for q in(-1,1)]
    cs=((.36,.10,.10),(.42,.37,.27),(.17,.23,.26),(.30,.21,.30),(.42,.30,.12),(.17,.23,.14),(.46,.44,.39),(.12,.10,.115));r=np.random.RandomState(5)
    for j,z in enumerate((1.90,1.55,1.20,.90)):
        for i in range(8):
            if (j==2 and i in(4,5,6,7)) or (j,i)==(0,2): vcyl(.012,.14,(-.77+.22*i,.07,z),w,seg=8);continue
            x=-.77+.22*i;[vcyl(.080,.020,(x,y,z),w,seg=18) for y in(.075,.225)];vcyl(.062+.008*(i%2),.13,(x,.095,z),FAB('tw%d'%((i*3+j*2)%8),cs[(i*3+j*2)%8]),seg=18);[tube([(x+.068*math.cos(a),y,z+.068*math.sin(a)) for a in np.linspace(0,6.283,17)],.005,FAB('tw%d'%((i*3+j*2)%8),cs[(i*3+j*2)%8]),4) for y in(.12,.15,.18)]
    s=SIL('tws',(.40,.40,.39));[(tube([(.40+q*.02,.12,1.24),(.40-q*.10,.12,.92)],.022,s,7,flat=(.034,.010)),tube([(.40+q*.07+.055*math.cos(a),.12,1.31+.075*math.sin(a)) for a in np.linspace(0,6.283,19)],.014,s,7)) for q in(-1,1)]
def treadle():
    """발틀 재봉틀: 검은 몸통에 바랜 금 무늬, 무쇠 다리와 발판. 조각보가 아직 바늘에 물려 바닥까지 흘러내렸다"""
    k=IRN('tk',(.050,.052,.060));w=WOD('tkw',(.32,.180,.105));g=BRASS('tkg');box(1.70,.72,.07,(0,0,.98),w,.012);box(.30,.66,.20,(-.66,0,.78),w,.012);vcyl(.025,.02,(-.66,.34,.88),g,seg=12)
    for q in(-1,1): [tube(P,.030,k,8,6) for P in([(q*.55,.30,0),(q*.52,.10,.45),(q*.55,.28,.96)],[(q*.55,-.30,0),(q*.52,-.10,.45),(q*.55,-.28,.96)])];tube([(q*.55,-.34,.04),(q*.55,.34,.04)],.035,k,8);tube([(q*.53+0*a,.13*math.cos(a),.48+.13*math.sin(a)) for a in np.linspace(0,6.283,21)],.018,k,6)
    tube([(-.52,0,.48),(.52,0,.48)],.022,k,8);box(.56,.40,.035,(.0,.02,.17),k,.008);[box(.50,.030,.02,(0,-.12+.07*j,.200),IRN('tk2',(.12,.12,.13)),.0) for j in range(5)];tube([(.62,.0+.26*math.cos(a),.58+.26*math.sin(a)) for a in np.linspace(0,6.283,33)],.024,k,8);[tube([(.62,0,.58),(.62,.26*math.cos(a),.58+.26*math.sin(a))],.012,k,6) for a in np.arange(6)*1.047]
    B=1.05;box(.92,.26,.05,(.06,0,B),k,.012);solid(rbox((.40,0,B+.22),(.11,.095,.22),.06).u(rbox((.02,0,B+.42),(.46,.085,.085),.07),.09).u(rbox((-.36,0,B+.32),(.085,.085,.20),.06),.06),(-.52,-.14,B),(.58,.14,B+.56),.018,k,'bd',1);cyl(.135,.06,(.52,0,B+.40),k,28,axis='x');cyl(.142,.018,(.54,0,B+.40),g,28,axis='x');tube([(-.36,0,B+.14),(-.36,0,B+.05)],.012,SIL('tkn'),6);[tube([(x,.088,B+.42),(x+.06,.090,B+.45),(x+.12,.088,B+.42)],.007,g,5,4) for x in(-.22,-.06,.10)];cyl(.028,.10,(.18,0,B+.50),w,12);cyl(.040,.07,(.18,0,B+.515),FAB('tkt',(.36,.10,.10)),14);tube([(.18,0,B+.60),(-.20,.05,B+.58),(-.40,.10,B+.40),(-.36,.03,B+.12)],.005,FAB('tkt',(.36,.10,.10)),4,6)
    cs=((.36,.255,.215),(.255,.28,.265),(.40,.34,.24),(.30,.17,.165),(.25,.215,.275))
    def cl(u,v):
        x=-.78+.86*u;s=v*2.35
        if s<.42: return (x,-.06+s,1.075+.01*math.sin(u*12))
        if s<1.32: q=s-.42;return (x+.02*math.sin(q*6+u*3),.37+.03*math.sin(u*15)*min(1,q*3)+.05*q,1.06-q)
        q=s-1.32;return (x-.04*q,.43+.03*math.sin(u*15)+q*.92,.14*math.exp(-q*5)+.035+.02*math.sin(u*14+q*4))
    [grid(lambda u,v,i=i,j=j:cl((i+u)/4,(j+v)/11),6,6,FAB('tc%d'%((i*2+j*3)%5),cs[(i*2+j*3)%5]),.012) for i in range(4) for j in range(11)]
def thimble():
    """엎어 둔 큰 골무와 줄자: 골무에는 점점이 눌린 자국, 줄자가 풀려 있다"""
    s=SIL('thm',(.46,.44,.39));lathe([(.42,0),(.44,.03),(.42,.08),(.385,.10),(.33,.60),(.27,.74),(.14,.80),(0,.81)],(0,0,0),s,44);[solid(ell(((.405-.10*(z-.2))*math.cos(a+j*.13),(.405-.10*(z-.2))*math.sin(a+j*.13),z),(.016,)*3),((.405-.10*(z-.2))*math.cos(a+j*.13)-.03,(.405-.10*(z-.2))*math.sin(a+j*.13)-.03,z-.03),((.405-.10*(z-.2))*math.cos(a+j*.13)+.03,(.405-.10*(z-.2))*math.sin(a+j*.13)+.03,z+.03),.010,SIL('thd',(.16,.155,.145)),'d',0) for j,z in enumerate((.20,.28,.36,.44,.52)) for a in np.arange(-.9,2.7,.27)]
    y=PAINT('tpm',(.47,.38,.16));P=[(.62+.20*(1-t/30)*math.cos(t*.9)+.0,.30+.20*(1-t/30)*math.sin(t*.9),.045) for t in range(0,24)];tube([(q[0]*1.0,q[1],.05) for q in P[::-1]]+[(.95,.42,.05),(1.2,.75,.04),(.95,1.05,.04),(.45,.98,.04)],.045,y,6,4,flat=(.012,.045))
[one('xc_rootspine%d'%k,lambda k=k:rootspine(k),-45,1.42) for k in range(3)];[one('xc_nightbulb%d'%k,lambda k=k:nightbulb(k)) for k in range(3)];one('xc_flashlight0',lambda:flashlight(0),-20);one('xc_flashlight1',lambda:flashlight(1),-70);[one('xc_heave%d'%k,lambda k=k:heave(k)) for k in range(2)]
both('xc_guardlamp',guardlamp);both('xc_exitarch',exitarch);both('xc_sentrybox',sentrybox);both('xc_bunkbench',bunkbench);both('xc_signalbell',signalbell);J['xc_signalbell_n']=(lambda:grp(lambda:signalbell(-1)),{})
one('xc_giantspool',giantspool);[both('xc_rosehedge%d'%k,lambda k=k:rosehedge(k)) for k in range(2)];[one('xc_tiltcup%d'%k,lambda k=k:tiltcup(k),(-20,-70)[k]) for k in range(2)];[both('xc_teaboard%d'%k,lambda k=k:teaboard(k)) for k in range(2)]
[one('xc_floorneedle%d'%k,lambda k=k:floorneedle(k)) for k in range(2)];[both('xc_quiltroll%d'%k,lambda k=k:quiltroll(k)) for k in range(2)];[one('xc_bigbutton%d'%k,lambda k=k:bigbutton(k)) for k in range(2)];one('xc_pincushion',pincushion);both('xc_threadwall',threadwall);both('xc_treadle',treadle);one('xc_thimble',thimble)
if __name__=='__main__':
    import jobs;jobs.run('xc1',sys.argv[1:])
