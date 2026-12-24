# S-01 장 조형물 첫 묶음: 찻잔 안의 집(1) · 봉합 정원(2)
from s4z4 import *
import s01 as S01
from s01 import rosehead
from raz1 import *
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def four(n,f,s=1,**kw): both(n,f,s,**kw);J[n+'_s']=(lambda:move(grp(f),(0,0,0),180,s),dict(kw));J[n+'_e']=(lambda:move(grp(f),(0,0,0),90,s),dict(kw))
def one(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
THR=lambda n='th1':C(n,(.020,.016,.018),.6,noise=.1,grime=0)
POR=lambda n='po1',c=(.60,.575,.52):mat(n,color=c,rough=.18,noise=.14,nscale=4,grime=.35,edge=.4)
VEL=lambda n='ve1',c=(.235,.085,.095):mat(n,color=c,rough=.95,noise=.40,nscale=11,grime=.6,edge=.35)
LIN=lambda n='li1',c=(.43,.40,.34):mat(n,color=c,rough=.95,noise=.30,nscale=9,grime=.6,edge=.25)
MAH=lambda n='mh1',c=(.225,.105,.070):W1(n,c)
SIL=lambda n='si1',c=(.46,.46,.45):mat(n,color=c,rough=.22,metal=.55,noise=.22,nscale=4,grime=.5,edge=.6)
RSE=lambda n='rs1',c=(.36,.075,.090):mat(n,color=c,rough=.8,noise=.3,nscale=14,grime=.45,edge=.5)
RSD=lambda n='rs2',c=(.215,.035,.050):mat(n,color=c,rough=.85,noise=.3,nscale=14,grime=.4,edge=.4)
LEA=lambda q=0:mat('lf%d'%q,color=((.085,.125,.060),(.060,.092,.045),(.120,.160,.080))[q%3],rough=.7,noise=.25,nscale=10,grime=.3,edge=.35)
TIN=lambda n='tn1',c=(.26,.29,.27):mat(n,color=c,rough=.5,metal=.25,noise=.4,nscale=7,grime=.6,edge=.5)
def xst(P,m,l=.045,st=.09,q=.007,run=.005,nrm=(0,1,0),lift=.004):
    """표면 위의 꿰맨 땀: P 를 따라 가는 실과 가로 땀. nrm = 면이 보는 쪽"""
    P=[np.array(p,float) for p in P];N=np.array(nrm,float);tube([tuple(p+N*lift) for p in P],run,m,5);d=np.r_[0,np.cumsum([np.linalg.norm(b-a) for a,b in zip(P[:-1],P[1:])])];A=np.array(P)
    for t in np.arange(st*.5,d[-1],st):
        p=np.array([np.interp(t,d,A[:,i]) for i in range(3)]);q2=np.array([np.interp(min(d[-1],t+.02),d,A[:,i]) for i in range(3)]);q1=np.array([np.interp(max(0,t-.02),d,A[:,i]) for i in range(3)]);T=q2-q1;T/=max(1e-6,np.linalg.norm(T));S=np.cross(T,N);S=S/max(1e-6,np.linalg.norm(S))+T*.28;tube([tuple(p-S*l+N*lift),tuple(p+N*(lift+.006)),tuple(p+S*l+N*lift)],q,m,5)
def leaves(pts,m,L=.075,seed=0,up=.35,name='leaf'):
    """잎 여러 장을 한 덩이로: pts = [(자리, 바깥 방향)]"""
    r=np.random.RandomState(seed);v=[];f=[]
    for c,d in pts:
        c=np.array(c,float);d=np.array(d,float)+r.uniform(-.55,.55,3)+np.array((0,0,up));d/=np.linalg.norm(d);a=np.cross(d,r.uniform(-1,1,3));a/=max(1e-6,np.linalg.norm(a));l=L*r.uniform(.75,1.25);w=l*.46;n=np.cross(a,d);b=len(v);v+=[tuple(c),tuple(c+d*l*.45+a*w+n*l*.08),tuple(c+d*l),tuple(c+d*l*.45-a*w+n*l*.08),tuple(c+d*l*.5-n*l*.05)];f+=[(b,b+1,b+4),(b+1,b+2,b+4),(b+2,b+3,b+4),(b+3,b,b+4)]
    return _mesh(name,v,f,m,False)
from kit import _mesh
def shell(c,R,n,seed=0,sx=1,sy=1,sz=1,lo=-1):
    """타원 겉면의 점과 바깥 방향"""
    r=np.random.RandomState(seed);o=[]
    while len(o)<n:
        d=r.normal(size=3);d/=np.linalg.norm(d)
        if d[2]<lo: continue
        k=r.uniform(.86,1.04);o.append(((c[0]+d[0]*R*sx*k,c[1]+d[1]*R*sy*k,c[2]+d[2]*R*sz*k),tuple(d)))
    return o
def foliage(c,R,n=420,seed=0,sx=1,sy=1,sz=1,L=.085,lo=-1):
    solid(ell(c,(R*sx*.86,R*sy*.86,R*sz*.86)),(c[0]-R*sx,c[1]-R*sy,c[2]-R*sz),(c[0]+R*sx,c[1]+R*sy,c[2]+R*sz),.03,mat('lfi',color=(.030,.042,.022),rough=1,noise=.3),'in',0);P=shell(c,R,n,seed,sx,sy,sz,lo);[leaves(P[q::3],LEA(q),L,seed+q) for q in range(3)]
def smilebud(c,d,R=.14,seed=0,m=None,m2=None,done=1):
    """꽃잎을 오므려 꿰맨 장미: 겹친 꽃잎 덩이에 웃는 입꼬리로 당긴 검은 땀. d = 꽃이 보는 쪽"""
    c=np.array(c,float);d=np.array(d,float);d/=np.linalg.norm(d);u=np.cross(d,(0,0,1.));u=u/max(1e-6,np.linalg.norm(u)) if np.linalg.norm(u)>1e-3 else np.array((1.,0,0));w=np.cross(u,d);m=m or RSE();m2=m2 or RSD()
    if not done: rosehead(tuple(c),tuple(d),m,m2,R*.92,seed);return
    f=ell(tuple(c),(R*.80,)*3)
    for a in(.3,1.55,2.8,4.05,5.3): q=c+(u*math.cos(a)+w*math.sin(a))*R*.42-d*R*.12;f=f.u(ell(tuple(q),(R*.62,)*3),.012)
    for a in(.3,1.55,2.8,4.05,5.3): q=c+(u*math.cos(a+.62)+w*math.sin(a+.62))*R*1.02+d*R*.35;f=f.cut(ell(tuple(q),(R*.22,)*3),.02)
    solid(f,c-R*1.25,c+R*1.25,max(.008,R*.075),m,'bud',1);k=THR();P=[tuple(c+u*x*R*.72+w*(-.30+.62*x*x)*R+d*(R*(1.02-.30*x*x))) for x in np.linspace(-1,1,9)];tube(P,R*.055,k,6);[tube([tuple(np.array(P[i])-w*R*.17+d*.004),tuple(np.array(P[i])+d*R*.05),tuple(np.array(P[i])+w*R*.17+d*.004)],R*.042,k,5) for i in range(1,8)]
    tube([tuple(np.array(P[-1])),tuple(np.array(P[-1])+u*R*.25-(0,0,R*.4)),tuple(np.array(P[-1])+u*R*.18-(0,0,R*.95))],R*.03,k,5,6)
# ---- 1 찻잔 안의 집 -------------------------------------------------------------------------------
def housewall(k=0):
    """작은 집의 거실 벽 한 칸(너비 2.4): 0 장미 커튼 창 1 액자와 벽등 2 벽난로 선반과 멈춘 시계"""
    W=2.42;H=2.62;w=MAH();d=MAH('mh2',(.150,.070,.050));box(W,.14,H,(0,-.07,0),w,.0);uvgrid(lambda u,v:((u-.5)*W,.004,.86+(H-.86)*(1-v)),2,2,'s1paper',0,.95)
    box(W,.035,.86,(0,.016,0),w,.004);[box(W/3-.10,.03,.58,((i-1)*W/3,.034,.15),d,.018) for i in range(3)];box(W,.075,.07,(0,.03,.84),d,.012);box(W,.07,.13,(0,.03,0),d,.012);box(W,.12,.12,(0,.02,H-.10),d,.02);box(W,.20,.06,(0,-.04,H+.0),w,.01)
    if k==0:
        plate(.86,1.16,(0,.030,1.12),'s1window',.55);[box(.07,.07,1.30,(s*.48,.03,1.06),d,.010) for s in(-1,1)];box(1.12,.16,.06,(0,.06,1.03),d,.012);cyl(.022,1.62,(-.81,.12,2.40),BRS(),12,axis='x');[lathe([(0,-.03),(.035,0),(0,.045)],(s*.84,.12,2.40),BRS(),10) for s in(-1,1)];c=VEL('cu1',(.30,.085,.100))
        for s in(-1,1):
            grid(lambda u,v,s=s:(s*(.80-(.42-.20*math.sin(min(1,v*1.7)*math.pi*.5)*(v>0))*u-.0),.125+.030*math.sin(u*26+v)*(.5+.5*v),2.40-1.52*v),40,16,c,.010,'cur');tube([(s*.80,.17,1.52),(s*.66,.20,1.50),(s*.55,.17,1.53)],.022,BRS(),8,6);smilebud((s*.68,.21,1.50),(0,1,.1),.070,3)
    elif k==1:
        for x,z,a in((-.62,1.42,.24),(.62,1.42,.24)): o=lathe([(.0,0),(a*.78,0),(a*.80,.018),(a,.030),(a*1.03,.050),(a*.96,.060),(a*.80,.045)],(0,0,0),BRS('fr1',(.30,.20,.08)),36,sx=.80);o.matrix_world=Matrix.Translation((x,-.02,z+.14))@Matrix.Rotation(math.radians(90),4,'X')@o.matrix_world;solid(ell((x,.050,z+.14),(a*.60,.012,a*.76)),(x-.3,.02,z-.2),(x+.3,.08,z+.5),.012,C('sl1',(.045,.040,.045),.9),'sil',0);solid(ell((x,.066,z+.18),(a*.22,.012,a*.26)).u(ell((x,.066,z-.03),(a*.42,.012,a*.24)),.03),(x-.2,.03,z-.2),(x+.2,.1,z+.4),.009,POR('fc1',(.50,.46,.40)),'who',0)
        b=BRS();cyl(.055,.02,(0,.02,1.55),b,16,axis='y');tube([(0,.03,1.55),(0,.13,1.52),(0,.17,1.62)],.013,b,8,6);lathe([(.035,0),(.085,.05),(.105,.12),(.075,.19)],(0,.17,1.63),GLOW('wl1',(1.0,.50,.20),.62),22)
    else:
        box(1.42,.24,.09,(0,.12,1.12),d,.014);box(1.26,.18,1.12,(0,.09,0),w,.010);box(.86,.02,.78,(0,.175,.08),C('fp1',(.018,.015,.015),1),.0);[box(.12,.05,1.06,(s*.52,.19,.0),d,.012) for s in(-1,1)];box(.92,.05,.12,(0,.19,.88),d,.012);[solid(ell((x,.20,z),(.032,.012,.032)),(x-.05,.17,z-.05),(x+.05,.23,z+.05),.008,BRS(),'k',0) for x in(-.52,.52) for z in(.95,)]
        [box(.50-.10*i,.08,.05,(.0,.20,.12+.055*i),C('ash%d'%i,(.10,.09,.085),1),.02) for i in range(2)];box(.30,.14,.36,(0,.12,1.21),w,.02);cyl(.115,.02,(0,.195,1.42),POR(),24,axis='y');cyl(.13,.015,(0,.19,1.42),BRS(),24,axis='y');[tube([(0,.222,1.42),(l*math.sin(a),.222,1.42+l*math.cos(a))],.006,THR(),5) for a,l in((.0,.09),(1.9,.06))];S01.cup((-.48,.12,1.21),1.5);S01.cup((.46,.12,1.21),1.5,lip=True)
def settee(k=0):
    """등판에 단추를 박은 긴 의자: 곡선 나무 테, 해진 자리를 검은 실로 꿰맸다. 앞 = +y"""
    v=VEL();w=MAH();t=THR();solid(rbox((0,.02,.43),(.86,.36,.10),.08),(-.95,-.42,.28),(.95,.45,.58),.018,v,'seat',2)
    bk=F(lambda p:(rbox((0,-.33,.82),(.84,.075,.30),.07)(p)+.030*np.exp(-(((p[:,0]*3.4+.5*np.floor((p[:,2]-.5)/.17)%1+.5)%1-.5)**2)/.012-(((p[:,2]-.5)/.17)%1-.5)**2/.06)*(p[:,1]>-.33))*.8).u(ell((0,-.33,1.08),(.55,.075,.12)),.06);solid(bk,(-.95,-.45,.45),(.95,-.18,1.26),.014,v,'back',2)
    P=[(-.90,-.33,.40),(-.92,-.34,.95),(-.70,-.35,1.14),(-.35,-.36,1.15),(0,-.36,1.27),(.35,-.36,1.15),(.70,-.35,1.14),(.92,-.34,.95),(.90,-.33,.40)];tube(P,.036,w,10,8);[tube([(s*.90,-.32,.74),(s*.94,-.05,.70),(s*.93,.25,.68),(s*.91,.36,.58),(s*.88,.34,.34)],.034,w,10,8) for s in(-1,1)];[solid(rbox((s*.88,.02,.60),(.055,.26,.075),.05),(s*.88-.1,-.3,.48),(s*.88+.1,.34,.72),.014,v,'arm',1) for s in(-1,1)]
    box(1.74,.70,.07,(0,.02,.27),w,.02);[tube([(sx*.80,y,.28),(sx*.84,y*1.05,.15),(sx*.80,y*1.10,.0)],.034,w,9,6,r_end=.020) for sx in(-1,1) for y in(-.28,.34)];solid(ell((0,-.335,1.29),(.12,.035,.07)),(-.2,-.4,1.2),(.2,-.28,1.38),.012,w,'crest',1)
    xst([(-.55,.12,.535),(-.35,.20,.538),(-.12,.16,.538),(.02,.24,.536)],t,.055,.085,.009,nrm=(0,0,1));xst([(.35,-.245,1.02),(.42,-.240,.86),(.36,-.240,.72)],t,.05,.08,.009);solid(rbox((.52,-.10,.62),(.17,.07,.16),.06),(.3,-.22,.42),(.74,.04,.82),.014,LIN('cs1',(.42,.36,.29)),'cu',1)
def wingchair():
    """귀 달린 안락의자: 등받이에 검은 리본이 감겨 있다. 앞 = +y"""
    v=VEL('ve2',(.200,.095,.090));w=MAH();solid(rbox((0,.04,.42),(.33,.34,.10),.07),(-.42,-.36,.28),(.42,.44,.56),.015,v,'s',2);solid(rbox((0,-.29,.86),(.31,.07,.42),.06).u(ell((0,-.29,1.24),(.24,.06,.10)),.05),(-.40,-.40,.40),(.40,-.18,1.40),.015,v,'b',2)
    for s in(-1,1): solid(rbox((s*.335,-.16,.98),(.045,.16,.22),.04).u(rbox((s*.345,-.20,.70),(.040,.12,.20),.04),.04).u(rbox((s*.352,.05,.47),(.042,.30,.17),.03),.03).u(rbox((s*.36,.06,.63),(.062,.31,.060),.055),.03),(s*.36-.13,-.42,.28),(s*.36+.13,.44,1.26),.014,v,'w',1);[tube([(s*.29,y,.30),(s*.32,y*1.05,.14),(s*.29,y*1.12,.0)],.028,w,8,5,r_end=.016) for y in(-.26,.32)]
    box(.66,.66,.06,(0,.03,.27),w,.02);r=THR('rb1');tube([(-.36,-.20,.92),(-.20,-.205,.95),(.10,-.205,.90),(.37,-.19,.94)],.02,r,8,8,flat=(.075,.012),up=(0,1,0));tube([(-.37,-.36,.92),(0,-.385,.95),(.38,-.36,.94)],.02,r,8,8,flat=(.075,.012),up=(0,1,0));tube([(.12,-.19,.90),(.18,-.12,.72),(.15,-.02,.55)],.015,r,6,8,flat=(.060,.010),up=(0,1,0))
def parlortable():
    """작은 집의 찻상: 레이스 보를 덮은 둥근 탁자, 찻주전자와 잔 셋. 잔 하나에는 붉은 입술 자국"""
    w=MAH();c=LIN('lc1',(.48,.45,.39));H=.66;cyl(.055,H-.06,(0,0,.04),w,16);[tube([(0,0,.12),(.18*math.cos(a),.18*math.sin(a),.10),(.32*math.cos(a),.32*math.sin(a),.02)],.034,w,8,6) for a in(.5,2.6,4.7)];cyl(.56,.035,(0,0,H-.04),w,40);n=11
    grid(lambda u,v:((.575+(.045+.022*math.sin(u*6.2832*n))*v)*math.cos(u*6.2832),(.575+(.045+.022*math.sin(u*6.2832*n))*v)*math.sin(u*6.2832),H-.24*v-.05*v*abs(math.sin(u*6.2832*n/2))),132,8,c,.006,'cl',True);cyl(.580,.008,(0,0,H-.004),c,44)
    [solid(ell((.612*math.cos(a),.612*math.sin(a),H-.235),(.020,.020,.020)),(.612*math.cos(a)-.03,.612*math.sin(a)-.03,H-.27),(.612*math.cos(a)+.03,.612*math.sin(a)+.03,H-.20),.008,c,'l',0) for a in np.arange(22)*6.2832/22+.14]
    S01.teapot((-.06,-.10,H+.006),1.15,20);S01.cup((.28,.10,H+.006),1.7);S01.cup((-.33,.18,H+.006),1.7);S01.cup((.05,.33,H+.006),1.7,lip=True)
def spoon():
    """벽에 기대 선 집채만 한 은 찻숟가락: 패인 바닥에 마른 찻물이 남았다. 앞 = +y"""
    s=SIL();
    with group() as g:
        f=ell((0,0,.62),(.44,.13,.62)).cut(ell((0,.15,.64),(.39,.17,.55)),.02);f=f.u(cap((0,-.02,1.18),(0,-.05,1.55),.060,.045),.06);solid(f,(-.5,-.2,-.05),(.5,.2,1.6),.016,s,'bowl',2);tube([(0,-.05,1.45),(0,-.055,2.2),(0,-.01,2.95),(0,.03,3.30)],.050,s,12,12,r_end=.075);solid(ell((0,.045,3.34),(.17,.035,.30)),(-.22,-.02,3.0),(.22,.12,3.7),.014,s,'end',1);tube([(-.07+.14*t,.085,3.30+.10*math.sin(t*9)) for t in np.linspace(0,1,14)],.010,SIL('si2',(.26,.26,.26)),6);solid(ell((.02,-.005,.40),(.24,.022,.26)),(-.3,-.06,.1),(.3,.05,.7),.014,mat('ts1',color=(.20,.095,.035),rough=.3,noise=.4),'tea',1)
    tilt(g.objs,'X',11);move(g.objs,(0,.36,.02))
def sugar(k=0):
    """몸집만 한 각설탕: 0 셋이 기대어 쌓였다 1 귀퉁이가 녹아 갈색으로 물든 하나와 부스러기"""
    m=mat('su1',color=(.56,.54,.49),rough=.98,noise=.16,nscale=40,grime=.45,edge=.5);r=np.random.RandomState(9+k)
    def cube(at,a,rot,tl=0,melt=0):
        with group() as g:
            nz=lambda p:.008*(np.sin(p[:,0]*61+1)*np.sin(p[:,1]*67+2)*np.sin(p[:,2]*59))+.004*np.sin(p[:,0]*131)*np.sin(p[:,1]*127+1)*np.sin(p[:,2]*139);f=rbox((0,0,a),(a*1.28,a,a),.05).disp(nz)
            if melt: f=f.cut(ell((a*1.2,a*.9,a*.2),(a*.75,a*.8,a*1.0)),.10)
            solid(f,(-a*1.4,-a*1.1,-.03),(a*1.4,a*1.1,a*2.05),.015,m,'cu',1)
            if melt: solid(rbox((0,0,a*.30),(a*1.24,a*.965,a*.28),.05).cut(ell((a*1.2,a*.9,a*.2),(a*.73,a*.78,a*.98)),.10).disp(nz),(-a*1.4,-a*1.1,-.03),(a*1.4,a*1.1,a*.75),.016,mat('su2',color=(.30,.17,.075),rough=.8,noise=.35,nscale=8,edge=.3),'st',1)
        if tl: tilt(g.objs,'Y',tl)
        move(g.objs,at,rot)
    if k==0: cube((-.42,-.02,0),.30,8);cube((.38,.12,0),.29,-20);cube((-.05,.02,.60),.27,34)
    else: cube((0,0,0),.36,12,0,1);[solid(rbox((x,y,.035),(.045,.035,.035),.012),(x-.06,y-.05,0),(x+.06,y+.05,.08),.010,m,'cr',1) for x,y in((.47,.19),(-.44,.24),(.16,.385),(-.18,.375))]
def tealeaf(k=0):
    """우러나고 가라앉은 찻잎: 0 돌돌 말린 잎 1 펼쳐진 잎 2 줄기"""
    m=mat('tl%d'%k,color=((.075,.062,.028),(.090,.080,.034),(.115,.075,.035))[k],rough=.42,noise=.45,nscale=7,grime=.35,edge=.5);v=mat('tv1',color=(.17,.135,.060),rough=.5,noise=.2)
    if k==0: grid(lambda u,t:((t-.5)*1.45,(.17*math.sin(t*math.pi)**.6)*math.cos(u*7.4)*(1-.10*u)+.10*math.sin(t*4),.19+(.17*math.sin(t*math.pi)**.6)*math.sin(u*7.4)*(1-.10*u)+.05*math.sin(t*9)),34,26,m,.018,'l');tube([(-.70,-.05,.20),(-.92,-.02,.10),(-1.05,.06,.04)],.026,v,7,6,r_end=.016)
    elif k==1:
        w=lambda t:.42*math.sin(math.pi*t)**.8*(1+.08*math.sin(t*40));z=lambda u,t:.05+.20*abs(u-.5)**1.4*2+.16*math.sin(t*3.0)**2+.03*math.sin(u*9+t*8);grid(lambda u,t:((t-.5)*1.55,(u-.5)*2*w(t),z(u,t)),18,34,m,.018,'l');tube([((t-.5)*1.55,0,z(.5,t)+.016) for t in np.linspace(0,1,16)],.020,v,6,r_end=.008);[tube([((t-.5)*1.55,0,z(.5,t)+.016),((t-.5)*1.55+.14,s*w(t)*.75,z(.5+s*.375,t+.08)+.014)],.010,v,5) for t in(.2,.35,.5,.65,.8) for s in(-1,1)];tube([(-.77,0,.07),(-.95,.03,.05),(-1.05,.10,.03)],.024,v,7,6)
    else: tube([(-.75,-.10,.08),(-.25,.05,.13),(.25,-.03,.10),(.72,.14,.12)],.075,m,10,10,r_end=.055);tube([(-.05,.02,.14),(.12,.26,.20),(.20,.46,.14)],.036,m,8,6,r_end=.02);[cyl(.078,.03,(x,y,z),v,12,axis='x') for x,y,z in((-.77,-.105,.08),)]
def needle():
    """타일을 뚫고 박힌 거대한 바늘: 귀에 꿴 검은 실이 바닥으로 늘어져 구불거린다"""
    s=SIL('nd1',(.42,.42,.42));t=THR();D=np.array((.30,-.12,1.0));D/=np.linalg.norm(D);P=lambda z:tuple(np.array((-.30,.10,0))+D*z);tube([P(-.02),P(.6),P(2.2),P(2.62)],.030,s,12,4,r_end=.055);a=P(2.60);b=P(3.02);side=np.array((.0,.05,0));[tube([a,tuple((np.array(a)+np.array(b))/2+q*side),b],.030,s,9,8) for q in(-1,1)];solid(ell(b,(.045,.04,.045)),np.array(b)-.08,np.array(b)+.08,.010,s,'t',1)
    e=P(2.82);tube([(e[0],e[1]-.10,e[2]-.55),(e[0],e[1]-.05,e[2]-.05),e,(e[0]+.02,e[1]+.10,e[2]-.08),(e[0]+.14,e[1]+.20,1.5),(e[0]+.05,e[1]+.30,.55),(.55,.62,.05),(.10,.75,.04),(-.45,.62,.04),(-.62,.25,.04),(-.95,.10,.04)],.024,t,8,14);c=C('sh1',(.35,.33,.30),.4,noise=.2,edge=.5)
    for i in range(6): a_=i*1.05;R_=.20+.05*(i%3);prism([(0,0),(.17,.03),(.12,.13)],.03,(-.31+R_*math.cos(a_)-.05,.10+R_*math.sin(a_)-.05,.03),c,.004,rot=math.degrees(a_))
def cupcrack(k=0):
    """꿰맨 금: 도자기 벽이 쩍 갈라진 자리를 굵은 검은 실로 당겨 놓았다. 벽에 건다"""
    r=np.random.RandomState(3+k);Z=np.linspace(0,1.14,13);f=[.10*math.sin(z*4.4+k*2)+r.uniform(-.055,.055) for z in Z];w=[.082*max(0,math.sin(math.pi*z/1.14))**.7+.004 for z in Z];dk=C('ck1',(.012,.010,.011),1,noise=0,grime=0);prism([(x-q,z) for x,q,z in zip(f,w,Z)]+[(x+q,z) for x,q,z in list(zip(f,w,Z))[::-1]],.012,(0,.0,0),dk,.0,axis='y');p=POR('po2',(.50,.47,.42))
    for s in(-1,1): tube([(x+s*(q+.010),.018,z) for x,q,z in zip(f,w,Z)],.017,p,6)
    t=THR()
    for i,z in enumerate(np.arange(.13,1.06,.165)): x=np.interp(z,Z,f);q=np.interp(z,Z,w)+.105;h=.034*(-1)**i;tube([(x-q,.022,z-h),(x-q*.5,.075,z-h*.5),(x+q*.5,.075,z+h*.5),(x+q,.022,z+h)],.020,t,7,6);[solid(ell((x+s*q,.018,z+s*h),(.030,.014,.030)),(x+s*q-.05,-.01,z+s*h-.05),(x+s*q+.05,.05,z+s*h+.05),.009,dk,'h',0) for s in(-1,1)]
    for z0,d,l in((.30,1,.34),(.62,-1,.42),(.88,1,.28)):
        x=float(np.interp(z0,Z,f));P=[(x,.012,z0)];[P.append((P[-1][0]+d*l/4,.012,P[-1][2]+r.uniform(-.03,.08))) for _ in range(4)];tube(P,.014,dk,5,r_end=.004)
def tilehand(k=0):
    """들뜬 타일 틈: 깨진 흑백 타일이 밀려 올라가고, 그 아래에서 창백한 손가락들이 가장자리를 붙잡았다"""
    a=C('ta1',(.44,.41,.36),.3,noise=.2,edge=.5);b=C('ta2',(.055,.048,.046),.3,noise=.2,edge=.6);dk=C('ho1',(.008,.007,.008),1,noise=0,grime=0);sk=M('sk1',(.42,.40,.385),.6,noise=.2,grime=.3);r=np.random.RandomState(5+k);n=11;P=[(.62*(1+r.uniform(-.16,.12))*math.cos(q),.46*(1+r.uniform(-.16,.12))*math.sin(q)) for q in np.arange(n)*2*math.pi/n];prism(P,.012,(0,0,.0),dk,.0)
    for i in range(n):
        q=(i+.5)*2*math.pi/n;x,y=.78*math.cos(q),.61*math.sin(q);s=r.uniform(.20,.30)
        with group() as g: prism([(-s*.7,-s*.5),(s*.6,-s*.6),(s*.75,s*.35),(-s*.2,s*.55)],.055,(0,0,0),a if i%2 else b,.008)
        tilt(g.objs,'X',-r.uniform(8,26));move(g.objs,(x,y,.02+.02*r.rand()),math.degrees(q)-90+r.uniform(-12,12))
    for x,y,a_ in(((.30,.34,80),(-.34,.32,105)) if k==0 else ((-.10,.36,92),(.46,.12,25),(-.50,.05,165))):
        with group() as g:   # 손등이 위, 손가락이 바깥 가장자리를 넘었다(+x 로 뻗음)
            f=ell((0,0,.13),(.115,.095,.040)).u(cap((-.06,0,.11),(-.24,0,-.04),.055,.050),.04)
            for j,(yy,l) in enumerate(((-.070,.155),(-.024,.180),(.024,.175),(.068,.145))): f=f.u(cap((.075,yy,.142),(.075+l*.62,yy*1.25,.150),.024,.021),.012).u(cap((.075+l*.62,yy*1.25,.150),(.075+l,yy*1.3,.070),.021,.016),.006)
            f=f.u(cap((-.02,.085,.125),(.07,.150,.085),.026,.018),.012);solid(f,(-.32,-.17,-.06),(.32,.21,.22),.0085,sk,'hand',1)
        move(g.objs,(x,y,0),a_)
def hatstand():
    """현관 외투걸이: 똑같은 앞치마 셋과 검은 외투 한 벌, 여자 모자"""
    w=MAH();b=BRS();lathe([(0,0),(.26,0),(.27,.03),(.10,.07),(.045,.16),(.035,.9),(.045,1.0),(.03,1.1),(.03,1.86),(.05,1.92),(0,1.98)],(0,0,0),w,22);[tube([(0,0,1.72),(.14*math.cos(a),.14*math.sin(a),1.78),(.24*math.cos(a),.24*math.sin(a),1.90)],.016,w,8,6) for a in np.arange(5)*1.2566]
    def hangc(a,c,L,wd,name):
        with group() as g: solid(F(lambda p:(np.sqrt((p[:,0]/(wd*(.40+.60*np.clip((1.72-p[:,2])/L,0,1)**.6)))**2+((p[:,1]-.02)/(.075+.05*np.clip((1.72-p[:,2])/L,0,1)))**2)-1)*.07+.010*np.sin(p[:,0]*46)).cut(rbox((0,0,1.72-L-.5),(1,1,.5),.01)).cut(rbox((0,0,2.24),(1,1,.5),.01)),(-wd*1.2,-.18,1.72-L-.02),(wd*1.2,.2,1.78),.014,c,name,1)
        move(g.objs,(.25*math.cos(a),.25*math.sin(a),0),math.degrees(a)-90)
    hangc(.75,C('ct1',(.050,.046,.052),.9),1.15,.25,'coat');hangc(2.2,LIN('ap1',(.40,.37,.31)),.85,.21,'ap');hangc(3.6,LIN('ap2',(.33,.26,.24)),.90,.20,'ap');hangc(5.4,LIN('ap3',(.29,.31,.32)),.82,.20,'ap');solid(ell((.0,.0,2.0),(.22,.22,.022)).u(ell((0,0,2.05),(.12,.12,.09)),.02),(-.25,-.25,1.95),(.25,.25,2.18),.012,C('hat1',(.11,.035,.045),.9),'hat',1);smilebud((.12,.05,2.06),(.7,.6,.4),.055,2)
def slippers():
    """현관 깔개 위에 가지런히 벗어 둔 실내화 네 켤레: 크기가 저마다 다르다"""
    m=C('dm1',(.115,.085,.070),1,noise=.5,nscale=22,grime=.3);solid(rbox((0,0,.012),(1.02,.44,.014),.012).disp(lambda p:.004*np.sin(p[:,0]*90)*np.sin(p[:,1]*90)),(-1.06,-.48,-.005),(1.06,.48,.035),.014,m,'mat',0);[box(.02,.10,.006,(s*(.98),y,.026),LIN(),.001) for s in(-1,1) for y in np.arange(-.36,.40,.12)]
    for i,(x,c,s) in enumerate(((-.72,(.28,.085,.095),1.0),(-.24,(.20,.21,.24),1.16),(.24,(.36,.32,.26),.92),(.70,(.075,.065,.070),.70))):
        k=C('sl%d1'%i,c,.85,noise=.25);so=C('so1',(.07,.055,.045),.9)
        for d in(-1,1): X=x+d*.085*s;solid(ell((X,.0,.045),(.055*s,.150*s,.020)),(X-.09,-.2,.02),(X+.09,.2,.08),.009,so,'s',1);solid(ell((X,.045*s,.075),(.062*s,.100*s,.050*s)).cut(ell((X,-.01,.062),(.046*s,.125*s,.030*s)),.006).cut(rbox((X,-.17*s,.08),(.1,.12*s,.1),.01),.006),(X-.1,-.08,.03),(X+.1,.17,.15),.0075,k,'u',1)
def rosepot(k=0):
    """손잡이 찻잔에 심은 장미: 봉오리마다 웃는 입으로 꿰맸다. 1 은 시들어 고개를 숙인 가지"""
    p=POR();g=BRS();lathe([(.0,0),(.20,0),(.21,.03),(.16,.06),(.22,.12),(.33,.28),(.385,.46),(.40,.50),(.365,.50),(.34,.44),(.0,.42)],(0,0,0),p,36);ring_=lambda R,z,q,m:tube([(R*math.cos(a),R*math.sin(a),z) for a in np.linspace(0,6.2832,41)],q,m,6);ring_(.392,.495,.012,g);ring_(.205,.045,.010,g);tube([(.33,0,.42),(.50,0,.42),(.54,0,.28),(.42,0,.18),(.27,0,.17)],.032,p,10,9);[smilebud((.36*math.cos(a),.36*math.sin(a),.30),(math.cos(a),math.sin(a),-.1),.045,int(a*9),RSE('rs5')) for a in(1.2,1.9,2.6)] if 0 else None;cyl(.35,.02,(0,0,.43),C('so2',(.045,.034,.028),1),28)
    st=mat('sm1',color=(.10,.12,.055),rough=.8,noise=.3);r=np.random.RandomState(4+k);L=[]
    for i in range(6):
        a=i*1.05+r.uniform(-.2,.2);h=r.uniform(.42,.68);R_=r.uniform(.10,.27);e=(R_*math.cos(a),R_*math.sin(a),.44+h) if not k else ((R_+.16)*math.cos(a),(R_+.16)*math.sin(a),.44+h*.62);P=bez([(0,0,.43),(R_*.4*math.cos(a),R_*.4*math.sin(a),.44+h*.6),e] if not k else [(0,0,.43),(R_*.6*math.cos(a),R_*.6*math.sin(a),.44+h*.85),e],7);tube(P,.013,st,6);L+=[(tuple(P[j]),(math.cos(a+j),math.sin(a+j),.3)) for j in range(3,len(P)-1,1) for _ in(0,1)];smilebud(e,(math.cos(a)*.6+.35,math.sin(a)*.6+.35,.55 if not k else -.5),.105 if i%2 else .12,i,*((RSE(),RSD()) if not k else (RSE('rw1',(.19,.075,.060)),RSD('rw2',(.12,.045,.035)))))
    [leaves(L[q::2],LEA(q) if not k else mat('dl%d'%q,color=(.115,.095,.050),rough=.9,noise=.3),.13,q) for q in(0,1)]
def chinacab():
    """거실 그릇장: 유리문 안에 입술 자국 난 잔이 줄을 맞췄다"""
    w=MAH();d=MAH('mh2',(.150,.070,.050));box(1.18,.44,.78,(0,0,0),w,.012);[(box(.50,.02,.60,(s*.27,.225,.08),d,.016),solid(ell((s*.06,.245,.42),(.018,.016,.018)),(s*.06-.03,.22,.39),(s*.06+.03,.27,.45),.006,BRS(),'k',0)) for s in(-1,1)];box(1.26,.50,.05,(0,.01,.78),d,.012);box(1.10,.03,1.24,(0,-.16,.83),C('bk1',(.10,.055,.050),.9),.0);[box(.05,.36,1.24,(s*.545,-.01,.83),w,.006) for s in(-1,1)];[box(1.06,.32,.025,(0,-.01,z),d,.003) for z in(.85,1.24,1.62)]
    for j,z in enumerate((.875,1.265,1.645)):
        for i in range(4): S01.cup((-.38+.253*i,.0,z),1.65,lip=(i+j)%3==0) if (i,j)!=(2,1) else S01.teapot((-.38+.253*i,.0,z),.72,30)
    box(1.24,.46,.07,(0,0,2.06),d,.016);prism([(-.62,0),(.62,0),(.36,.14),(0,.22),(-.36,.14)],.40,(0,-.20,2.12),w,.012,axis='y');[box(.035,.03,1.20,(x,.175,.85),d,.004) for x in(-.51,-.02,.02,.51)];[tube([(-.40+.8*(s>0)-.05,.19,1.0),(-.40+.8*(s>0)+.10,.19,1.6)],.004,GLS(),4) for s in(-1,1)]
[both('s1_housewall%d'%k,lambda k=k:housewall(k)) for k in range(3)];four('s1_settee',settee);four('s1_wingchair',wingchair);one('s1_parlortable',parlortable);both('s1_spoon',spoon);[one('s1_sugar%d'%k,lambda k=k:sugar(k),(-10,-25)[k]) for k in range(2)];[one('s1_tealeaf%d'%k,lambda k=k:tealeaf(k),(-30,20,-15)[k]) for k in range(3)];one('s1_needle',needle,0);[both('s1_cupcrack%d'%k,lambda k=k:cupcrack(k)) for k in range(2)];[one('s1_tilehand%d'%k,lambda k=k:tilehand(k),(-20,15)[k]) for k in range(2)]
one('s1_hatstand',hatstand);both('s1_slippers',slippers);[one('s1_rosepot%d'%k,lambda k=k:rosepot(k),(-30,40)[k]) for k in range(2)];both('s1_chinacab',chinacab)
if __name__=='__main__':
    import jobs;jobs.run('s1a',sys.argv[1:])
