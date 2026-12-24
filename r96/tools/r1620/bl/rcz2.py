# R-03 장 조형물 둘째 묶음: 재판관(3) · 매달린 탑 샹들리에 계단(4)
from rcz1 import *
from rdz1 import tilt
from kit import F,bez
J=JOBS={}
def both(n,f,s=1,**kw): J[n+'_n']=(lambda:move(grp(f),(0,0,0),0,s),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90,s),dict(kw))
def face(n,f,rot=-45,s=1,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot,s),dict(kw))
OAK=lambda n='oak',c=(.20,.125,.085):W1(n,c)
GOLD=lambda n='gd',c=(.86,.54,.12):mat(n,color=c,rough=.36,metal=.38,noise=.30,nscale=9,grime=.55,edge=.45)
def goldchair(h=1.0,seat=.46,velvet=(.24,.045,.050),name='gch'):
    """금박을 입힌 장례 의자: 굽은 다리, 둥근 등받이에 빈 이름판. h = 등받이 위 끝, seat = 앉는 높이. 앞 = +y"""
    g=GOLD(name);v=C(name+'v',velvet,.92,nscale=14,noise=.2);p=C(name+'p',(.70,.62,.44),.6,noise=.1)
    for x in(-1,1):
        tube([(x*.20,.18,seat-.02),(x*.235,.225,seat*.62),(x*.195,.195,seat*.25),(x*.225,.235,.015)],.026,g,9,8,r_end=.020);tube([(x*.20,-.18,seat-.02),(x*.21,-.20,seat*.5),(x*.215,-.25,.015)],.024,g,9,6)
        solid(ell((x*.225,.235,.022),(.030,.034,.022)),(x*.225-.05,.18,-.01),(x*.225+.05,.29,.06),.006,g,'ft',0)
        tube([(x*.205,-.19,seat),(x*.215,-.23,seat+(h-seat)*.45),(x*.185,-.265,seat+(h-seat)*.80),(x*.10,-.275,h-.03),(.0,-.275,h+.02)],.026,g,9,8)
    box(.48,.44,.060,(0,0,seat-.05),g,.018);solid(rbox((0,.0,seat+.025),(.195,.18,.022),.03),(-.26,-.24,seat-.02),(.26,.24,seat+.08),.010,v,'st',1)
    z0,z1=seat+(h-seat)*.26,h-.10;prism([(-.135,z0),(.135,z0),(.150,(z0+z1)/2),(.115,z1),(0,z1+.045),(-.115,z1),(-.150,(z0+z1)/2)],.045,(0,-.285,0),v,.014,axis='y');tube([(-.150,-.245,z0),(.150,-.245,z0)],.018,g,8);box(.16,.012,.055,(0,-.238,(z0+z1)/2),p,.003)
    solid(ell((0,-.265,h+.05),(.055,.022,.045)),(-.08,-.31,h-.01),(.08,-.22,h+.12),.006,g,'cr',0)
# ---- 3 재판관 --------------------------------------------------------------------------------------
def judgebench():
    """심판자의 권좌: 층층 단 위 높은 재판대, 그 뒤로 비어 있는 높은 의자. 등 뒤 판은 거울이고 양옆에 눈금 기둥. 앞 = +y"""
    w=OAK('jb');w2=OAK('jb2',(.13,.082,.060));g=GOLD('jg');v=C('jv',(.30,.040,.045),.92,nscale=12);m=mat('jm',color=(.22,.26,.30),rough=.12,metal=.4,noise=.25,nscale=3,grime=.2);p=C('jp',(.66,.62,.52),.9);bk=C('jk',(.02,.02,.023),.8);W=4.2
    for i in range(3): box(W-.50*i,2.5-.46*i,.20,(0,-.23*i,.20*i),w if i%2==0 else w2,.018);box(W-.50*i+.01,.03,.035,(0,-.23*i+(2.5-.46*i)/2-.012,.20*i+.165),g,.004)
    box(2.9,.42,1.05,(0,.05,.60),w,.016);box(3.06,.62,.075,(0,.06,1.65),w2,.014);box(3.0,.035,.05,(0,.355,1.60),g,.004)
    for x in(-1.08,-.36,.36,1.08): box(.56,.030,.72,(x,.265,.74),w2,.018);box(.42,.030,.56,(x,.285,.82),w,.018)
    for s in(-1,1):
        box(.20,.20,2.55,(s*1.75,-.62,.60),w,.014);box(.28,.28,.10,(s*1.75,-.62,3.12),g,.014);[box(.10 if q%5 else .15,.012,.013,(s*1.75-.035*0,-.512,.80+.092*q),g,.0) for q in range(24)]         # 눈금 기둥
    # 거울 등판과 빈 의자
    prism([(-1.45,1.30),(1.45,1.30),(1.45,2.70),(1.05,3.18),(0,3.46),(-1.05,3.18),(-1.45,2.70)],.10,(0,-1.02,0),w2,.014,axis='y');prism([(-1.26,1.42),(1.26,1.42),(1.26,2.64),(.94,3.02),(0,3.26),(-.94,3.02),(-1.26,2.64)],.02,(0,-.915,0),m,.0,axis='y');tube([(-1.26,-.89,1.42),(-1.26,-.89,2.64),(-.94,-.89,3.02),(0,-.89,3.26),(.94,-.89,3.02),(1.26,-.89,2.64),(1.26,-.89,1.42)],.030,g,8)
    for P in(((-.50,3.0),(-.18,2.45),(-.42,2.06),(-.10,1.50)),((-.18,2.45),(.34,2.30),(.62,1.92)),((-.42,2.06),(-.86,1.86))): tube([(x,-.890,z) for x,z in P],.010,C('jcr',(.72,.78,.82),.4,noise=0,grime=0),4)
    box(.78,.10,1.50,(0,-.66,1.10),v,.040);tube([(-.42,-.62,1.10),(-.42,-.62,2.52),(-.24,-.62,2.76),(0,-.62,2.84),(.24,-.62,2.76),(.42,-.62,2.52),(.42,-.62,1.10)],.045,g,9);[solid(ell((s*.42,-.62,2.62),(.07,.06,.07)),(s*.42-.1,-.71,2.52),(s*.42+.1,-.53,2.72),.009,g,'fn',0) for s in(-1,1)]
    [tube([(s*.46,-.60,1.78),(s*.48,-.36,1.80),(s*.47,-.22,1.74)],.040,g,9,5) for s in(-1,1)]
    box(.62,.40,.05,(-.80,.02,1.725),p,.010,rot=8);[box(.44,.016,.004,(-.80,.12-.055*q,1.777),bk,.0,rot=8) for q in range(5)];lathe([(0,0),(.12,0),(.13,.03),(.05,.05),(0,.05)],(.72,.05,1.725),w2,22)
def gavel():
    """산산이 부서진 눈금 망치: 옆으로 쓰러진 거대한 망치 머리와, 자처럼 눈금을 새긴 자루가 꺾여 눈금판이 갈라졌다"""
    w=OAK('gw3',(.24,.145,.095));w2=OAK('gw4',(.15,.092,.065));g=GOLD('gg3');e=C('ge',(.70,.66,.56),.7,noise=.2);k=C('gk3',(.05,.045,.045),.8,noise=0,grime=0);rs=np.random.RandomState(5)
    vcyl(.52,1.22,(-1.05,0,.54),w,'y',34);
    for y in(-.52,.52): vcyl(.565,.17,(-1.05,y,.54),w2,'y',34);vcyl(.575,.045,(-1.05,y*(.80),.54),g,'y',34)
    vcyl(.36,.03,(-1.05,.615,.54),w,'y',30);ring_=[(-1.05+.44*math.cos(a),.622,.54+.44*math.sin(a)) for a in np.linspace(0,6.283,30)];tube(ring_,.018,g,6)
    # 자루: 머리에서 뻗다가 가운데가 꺾여 바닥에 닿는다
    A,B,D=np.array((-.55,0,.56)),np.array((.62,.04,.50)),np.array((2.10,.34,.085))
    def bar(P,Q,r,name):
        d=Q-P;L=np.linalg.norm(d);yaw=math.degrees(math.atan2(d[1],d[0]));pit=math.degrees(math.asin(d[2]/L))
        with group() as gg:
            box(L,.19,.17,(L/2,0,-.085),w,.030);box(L-.04,.012,.13,(L/2,.098,-.065),e,.0)
            for i in range(int(L/.058)): x=.05+.058*i;h=.10 if i%10==0 else .072 if i%5==0 else .046;box(.011,.006,h,(x,.107,.062-h),k,.0)
            box(L-.04,.15,.008,(L/2,0,.082),e,.0);[box(.011,.10 if i%10==0 else .072 if i%5==0 else .044,.005,(.05+.058*i,.02,.088),k,.0) for i in range(int(L/.058))]
        tilt(gg.objs,'Y',-pit);move(gg.objs,tuple(P),yaw)
    bar(A,B,.09,'a');bar(B+np.array((.07,.02,-.03)),D,.09,'b')
    for i in range(8): a=rs.uniform(-.6,.6);p=B+np.array((rs.uniform(-.12,.16),rs.uniform(-.08,.12),rs.uniform(-.04,.12)));tube([tuple(p),tuple(p+np.array((rs.uniform(.08,.22)*(1 if i%2 else -1),rs.uniform(-.06,.10),rs.uniform(-.03,.12))))],.014,w,5,r_end=.003)
def hanggallery():
    """천장에 거꾸로 매달린 관람석: 위아래가 뒤집힌 세 단 좌석, 난간은 아래로 늘어지고 대못 자리마다 틈이 벌어졌다. 아래 끝 = 0"""
    w=W1('hw',(.40,.25,.165));k=IRON('hk',(.16,.165,.18));c=C('hc',(.48,.095,.090),.95,nscale=12);n=mat('hn',color=(.33,.34,.36),rough=.35,metal=.6,noise=.2,grime=.3);W=2.7;H=2.22
    with group() as g:                                                                                            # 위아래가 뒤집혀 가장 높던 줄이 가장 낮게, 이쪽으로 내려온다. 등받이가 아래로 늘어진다
        for i in range(3):
            y=-.46+.46*i;z=H-.36-.62*i;box(W,.48,.075,(0,y,z),w,.010);box(W,.04,.09,(0,y+.245,z-.01),k,.006);[tube([(x,y-.16,z),(x,y-.16,min(H-.04,z+.66))],.026,k,7) for x in(-1.24,0,1.24)]
            for q in range(5):
                if (i,q) in((2,3),(1,0)): continue
                x=-1.06+.53*q;box(.42,.34,.06,(x,y+.02,z-.065),c,.020);box(.43,.065,.40,(x,y+.205,z-.44),c,.024);box(.10,.012,.055,(x,y+.242,z-.33),C('hnp',(.62,.58,.48),.8),.002)
        for x in(-1.24,0,1.24): box(.10,1.42,.10,(x,-.02,H-.06),w,.010);tube([(x,.60,H-1.56),(x,.60,H-.02)],.022,k,7)
        for x,l in((-1.24,.42),(.0,.30),(1.24,.46)): tube([(x,-.22,H-.02),(x,-.22,H+l)],.034,n,10);vcyl(.085,.045,(x,-.22,H+l),n,'z',16)
        for x in(-.62,.62): tube([(x,.10,H),(x,.10,H+1.15)],.020,k,7)
    tilt(g.objs,'Y',-5)
def nails(kind=0):
    """천장에서 뽑혀 나온 대못들: 팔뚝만 한 쇠못이 휘고 뉘어졌다. 하나는 바닥에 꽂혔다"""
    n=mat('nn',color=(.30,.31,.33),rough=.38,metal=.6,noise=.35,nscale=9,grime=.45,edge=.5);r=C('nr',(.26,.13,.075),.9);rs=np.random.RandomState(kind)
    def nail(P,bend=.0):
        A,B=np.array(P[0],float),np.array(P[1],float);d=(B-A)/np.linalg.norm(B-A);s=np.cross(d,(0,0,1));s/=np.linalg.norm(s)+1e-9;M_=(A+B)/2+s*bend;tube([tuple(A),tuple(M_),tuple(B-d*.10)],.036,n,10,8);tube([tuple(B-d*.13),tuple(B)],.035,n,10,r_end=.003);tube([tuple(A-d*.045),tuple(A+d*.012)],.092,n,16);tube([tuple(A+d*.03),tuple(A+d*.14)],.0375,r,10)
    nail(((-.56,-.10,.10),(.46,.10,.05)),.06);nail(((.30,-.40,.13),(-.22,.46,.10)),-.04);nail(((.12,.06,.98),(.02,.02,.0)),.03)
    if kind: nail(((-.50,.34,.12),(.40,-.26,.15)),.08)
def knives(kind=0):
    """폭우처럼 날아와 바닥에 꽂힌 종이칼: 접어 만든 얇은 날, 접힌 자리와 날끝만 희다"""
    rs=np.random.RandomState(kind+4);p=C('kp',(.62,.60,.54),.8,nscale=9,noise=.15,grime=.2);d=C('kd',(.34,.33,.31),.85,noise=.15,grime=.2);r=C('kr',(.52,.07,.055),.7)
    for i in range((9,8,8)[kind]):
        a=i*2.4;q=.08+.036*i;h=rs.uniform(.58,.98);w=rs.uniform(.095,.135)
        with group() as g:
            prism([(-w,h*.30),(0,-.06),(0,h),(-w*.55,h*.96)],.012,(0,-.006,0),d,.0,axis='y');prism([(w,h*.30),(0,-.06),(0,h),(w*.55,h*.96)],.012,(0,.004,0),p,.0,axis='y');tube([(0,.012,-.02),(0,.012,h)],.006,p,4);box(w*1.3,.022,.035,(0,.0,h*.80),r,.0) if i%3==0 else None
        tilt(g.objs,'X',rs.uniform(-10,10)-14);tilt(g.objs,'Y',rs.uniform(-9,9)+16);move(g.objs,(q*math.cos(a)*1.15,q*math.sin(a),0),rs.uniform(-35,35)+20)
def dock():
    """피고 난간: 허리 높이 나무 울타리에 문 하나, 안쪽 받침대 위 이름 지워진 명패. 손이 닿던 자리만 닳았다"""
    w=OAK('dkw',(.23,.142,.095));w2=OAK('dkw2',(.15,.094,.066));g=GOLD('dkg');p=C('dkp',(.62,.58,.48),.9);k=C('dkk',(.03,.028,.03),.9);W=2.3;D=1.35
    box(W+.10,D+.10,.14,(0,0,0),w2,.014)
    def side(P,Q,n):
        P,Q=np.array(P),np.array(Q);d=Q-P;L=np.linalg.norm(d);u=d/L
        for i in range(n+1): x,y=P+d*i/n;lathe([(.045,.14),(.045,.22),(.026,.27),(.040,.50),(.024,.74),(.042,.84),(.042,.92)],(x,y,0),w,14)
        tube([(*P,.96),(*Q,.96)],.052,w2,10);tube([(*P,.22),(*Q,.22)],.030,w2,8)
    side((-W/2,-D/2),(W/2,-D/2),8);side((-W/2,-D/2),(-W/2,D/2),5);side((W/2,-D/2),(W/2,D/2),5);side((-W/2,D/2),(-.42,D/2),3);side((.42,D/2),(W/2,D/2),3)
    for x in(-W/2,W/2):
        for y in(-D/2,D/2): box(.13,.13,1.10,(x,y,.10),w2,.012);solid(ell((x,y,1.26),(.075,.075,.075)),(x-.09,y-.09,1.17),(x+.09,y+.09,1.35),.010,g,'kn',0)
    box(.62,.40,.04,(0,-.10,.94),w,.010,tilt=None);box(.05,.05,.82,(0,-.10,.14),w,.008);box(.40,.06,.15,(0,-.02,.98),p,.008);box(.30,.008,.05,(0,.012,1.03),k,.0)
def mirror():
    """가짜 신을 비추던 거울: 키보다 큰 금테 전신 거울, 가운데서 여섯 갈래로 금 갔고 조각마다 각도가 다르다"""
    g=GOLD('mg');w=OAK('mw3',(.16,.10,.07));rs=np.random.RandomState(8);W=1.25;H=2.35;cx,cz=.12,1.42;E=[(-W/2,.22),(W/2,.22),(W/2,H-.32),(W*.30,H-.04),(0,H+.05),(-W*.30,H-.04),(-W/2,H-.32)]
    prism([(x*1.0,z) for x,z in E],.05,(0,-.05,0),w,.006,axis='y');n=len(E)
    for i in range(n):
        a,b=np.array(E[i]),np.array(E[(i+1)%n]);m=(a+b)/2
        for j,(p,q) in enumerate(((a,m),(m,b))): v=.16+.17*rs.rand()+.10*((i+j)%3);c=np.array((cx,cz));P=[p,q,c];mid=sum(P)/3;prism([tuple(mid+(s-mid)*.965) for s in P],.012,(0,.004+.010*rs.rand(),0),mat('mm%d%d'%(i,j),color=(v*.86,v*.98,v*1.14),rough=.10,metal=.35,noise=.15,nscale=3,grime=.15),.0,axis='y')
    tube([(x,.01,z) for x,z in E]+[(E[0][0],.01,E[0][1])],.055,g,10);[solid(ell((x,.05,z),(.09,.045,.09)),(x-.12,-.01,z-.12),(x+.12,.11,z+.12),.010,g,'mk',0) for x,z in((0,H+.10),(-W/2,H-.34),(W/2,H-.34))]
    for s in(-1,1): box(.10,.62,.09,(s*(W/2-.05),0,0),w,.014);box(.10,.10,.34,(s*(W/2-.05),-.02,0),w,.010)
def fallchair(kind=0):
    """무너진 천장에서 쏟아진 금박 의자: 옆으로 나동그라져 다리가 부러졌고 금박 조각이 튀었다"""
    with group() as g: goldchair(1.12,.48,name='fc%d'%kind)
    tilt(g.objs,'Y',(-86,78)[kind]);move(g.objs,((.42,.0,.27),(-.38,.0,.30))[kind],(18,-30)[kind])
def stretcher():
    """부상자를 기다리는 들것: 접이 다리 위 회색 천, 말아 둔 붕대와 구급 가방, 개켜 놓은 담요"""
    s_=STEEL('ss2',(.44,.46,.46));c=C('sc2',(.33,.38,.36),.95,nscale=12,noise=.25);w=C('sw2',(.72,.71,.66),.95,nscale=14,noise=.12);b=C('sb2',(.24,.30,.36),.95,nscale=9);r=C('sr2',(.50,.075,.065),.7);bag=C('sbg',(.42,.40,.33),.85,nscale=8);L=2.1;W=.62
    for x in(-1,1): tube([(-L/2-.16,x*W/2,.52),(L/2+.16,x*W/2,.52)],.026,s_,9);[tube([(sx*.62,x*W/2,.50),(sx*(.62+.26*q),x*W/2,.03)],.018,s_,7) for sx in(-1,1) for q in(-1,1)];[tube([(sx*(L/2+.06),x*W/2,.52),(sx*(L/2+.20),x*W/2,.52)],.036,C('sg',(.03,.03,.035)),9) for sx in(-1,1)]
    grid(lambda u,v:(-L/2+L*u,(v-.5)*W,.535-.045*math.sin(math.pi*u)*math.sin(math.pi*v)),24,10,c,.014,'cn');box(.36,.46,.10,(-.80,0,.55),w,.045);box(.52,.52,.07,(.66,0,.53),b,.025);box(.50,.50,.06,(.66,0,.60),b,.025)
    box(.44,.30,.30,(.05,.62,.0),bag,.035);tube([(-.08,.62,.30),(-.04,.62,.40),(.14,.62,.40),(.18,.62,.30)],.016,bag,7,5);prism([(-.03,-.09),(.03,-.09),(.03,-.03),(.09,-.03),(.09,.03),(.03,.03),(.03,.09),(-.03,.09),(-.03,.03),(-.09,.03),(-.09,-.03),(-.03,-.03)],.008,(.05,.772,.15),r,.0,axis='y')
    vcyl(.055,.14,(-.36,.60,.06),w,'x',16);vcyl(.05,.12,(-.46,.74,.05),w,'x',16)
both('rc_judgebench',judgebench,.95);both('rc_gavel',gavel);both('rc_hanggallery',hanggallery);face('rc_nails0',lambda:nails(0),-30);face('rc_nails1',lambda:nails(1),50);[face('rc_knives%d'%i,lambda i=i:knives(i),0,1.45) for i in range(3)];both('rc_dock',dock);both('rc_mirror',mirror);[face('rc_fallchair%d'%i,lambda i=i:fallchair(i),-40+70*i,1.2) for i in range(2)];both('rc_stretcher',stretcher)
# ---- 4 매달린 탑 샹들리에 계단 ------------------------------------------------------------------------
def chandelier(kind=0):
    """중력을 거슬러 비스듬히 기운 채 굳은 샹들리에: 놋 팔 두 층, 보석처럼 굳은 촛불, 굳어 버린 밀랍 고드름. 아래 끝 = 0, 사슬은 위로"""
    g=GOLD('chg',(.74,.46,.12));x_=mat('chx',color=(.55,.60,.66),rough=.10,noise=.12,grime=0,edge=.6);wx=C('chw',(.70,.62,.47),.45,noise=.15,grime=.1);f=GLOW('chf',(1.0,.72,.34),1.9);fe=GLOW('che',(1.0,.50,.16),1.0);k=IRON('chk',(.12,.10,.07));rs=np.random.RandomState(kind+2);S_=(1.0,.80)[kind]
    with group() as gg:
        lathe([(0,.10),(.035,.12),(.06,.20),(.03,.26),(.11,.34),(.15,.42),(.09,.50),(.045,.56),(.07,.66),(.10,.74),(.05,.84),(.03,1.02),(.06,1.08),(.0,1.14)],mat=g,seg=22);solid(ell((0,0,.05),(.040,.040,.065)),(-.06,-.06,-.03),(.06,.06,.13),.007,x_,'dr',0)
        for (n,R,z,a0) in(((8,.68,.44,0),(5,.38,.78,.3)) if kind==0 else ((6,.60,.44,.2),)):
            for i in range(n):
                a=a0+i*2*math.pi/n;c,s=math.cos(a),math.sin(a);tube([(.08*c,.08*s,z),(R*.45*c,R*.45*s,z-.13),(R*.86*c,R*.86*s,z-.06),(R*c,R*s,z+.06)],.018,g,8,8);lathe([(0,0),(.035,.0),(.070,.03),(.075,.045),(0,.045)],(R*c,R*s,z+.05),g,14)
                L=rs.uniform(.16,.26);t=np.array((.40,.12));A=np.array((R*c,R*s,z+.09));B=A+np.array((t[0]*L*.55,t[1]*L*.55,L));tube([tuple(A),tuple(B)],.027,wx,10);D=B+np.array((.055,.018,.105));solid(cap(tuple(B+np.array((.006,.002,.025))),tuple(D),.026,.004),tuple(np.minimum(B,D)-.05),tuple(np.maximum(B,D)+.05),.006,f,'fl',0)
                for q in range(2): b=rs.uniform(-.045,.045);tube([(R*c+b,R*s+b*.6,z+.06),(R*c+b*1.1,R*s+b*.6,z+.06-rs.uniform(.08,.19))],.0095,wx,6,r_end=.003)
                p=(R*.62*c,R*.62*s,z-.14);tube([p,(p[0],p[1],p[2]-.07)],.004,g,4);solid(ell((p[0],p[1],p[2]-.11),(.020,.020,.040)),(p[0]-.03,p[1]-.03,p[2]-.17),(p[0]+.03,p[1]+.03,p[2]-.06),.006,x_,'d',0)
            for i in range(n):
                a,b=a0+i*2*math.pi/n,a0+(i+1)*2*math.pi/n
                for q in range(1,6): u=q/6;x,y=R*((1-u)*math.cos(a)+u*math.cos(b)),R*((1-u)*math.sin(a)+u*math.sin(b));zz=z+.03-.20*4*u*(1-u)*.8;solid(ell((x,y,zz),(.016,.016,.022)),(x-.024,y-.024,zz-.03),(x+.024,y+.024,zz+.03),.0065,x_,'b',0)
    tilt(gg.objs,'Y',9);
    for i in range(15): z=1.14*S_+.095*i;tube([(.18*1.0*S_*.98+.042*math.cos(b)*(1 if i%2 else .25),.042*math.cos(b)*(.25 if i%2 else 1),z+.062*math.sin(b)) for b in np.linspace(0,6.283,11)],.011,k,6)
def hangtower():
    """천장에 박쥐처럼 거꾸로 매달린 처형장: 뒤집힌 뾰족창과 흉벽, 거꾸로 선 처형대, 옆으로 감기는 계단. 몸통 위쪽은 어둠에 묻힌다. 아래 끝 = 0"""
    st=mat('hts',color=(.30,.30,.335),rough=.92,noise=.4,nscale=6,grime=.5,edge=.4);st2=mat('hts2',color=(.215,.215,.245),rough=.92,noise=.4,nscale=6,grime=.5,edge=.45);w=OAK('htw',(.21,.135,.095));k=IRON('htk',(.12,.12,.135));g=GOLD('htg',(.70,.45,.13));dk=C('htd',(.012,.012,.016),.95,noise=0,grime=0);lt=GLOW('htl',(1.0,.62,.26),1.1);r=C('htr',(.42,.32,.22),.95);rs=np.random.RandomState(4)
    N=12;R0,R1=.86,1.16
    for j in range(7):                                                                                          # 벽돌을 한 장씩 두른 몸통(위로 갈수록 굵다)
        z=1.14+.34*j;R=R0+(R1-R0)*j/6
        for i in range(N): a=(i+.5*(j%2))*2*math.pi/N;c=st if rs.rand()<.7 else st2;box(2*R*math.sin(math.pi/N)-.022,.22,.318,(R*math.cos(a),R*math.sin(a),z),c,.022,rot=math.degrees(a)-90)
    cyl(.80,2.3,(0,0,1.14),dk,12)
    cyl(1.10,.13,(0,0,1.00),st2,24);cyl(1.02,.09,(0,0,.92),g,24)
    for i in range(10): a=(i+.5)*2*math.pi/10;box(.36,.22,.40,(1.00*math.cos(a),1.00*math.sin(a),.52),st,.022,rot=math.degrees(a)-90)
    for a,m in((90,lt),(38,dk),(142,dk)):                                                                        # 거꾸로 달린 뾰족창: 끝이 아래
        t=math.radians(a);R=1.12;P=[(-.17,2.42),(-.17,1.86),(0,1.52),(.17,1.86),(.17,2.42)]
        with group() as gg: prism([(x*1.42,2.02+(z-2.02)*1.16) for x,z in P],.06,(0,0,0),g,.008,axis='y');prism(P,.03,(0,.045,0),m,.0,axis='y');box(.022,.02,.86,(0,.080,1.54),g,.0);box(.34,.02,.022,(0,.080,2.02),g,.0)
        move(gg.objs,(R*math.cos(t),R*math.sin(t),0),a-90)
    box(1.05,1.05,.08,(0,0,.86),w,.010);box(.12,.12,.82,(-.34,.10,.08),w,.010);box(.92,.12,.11,(.06,.10,.04),w,.010);tube([(-.28,.10,.58),(.14,.10,.14)],.034,w,7)
    tube([(.42,.10,.09),(.66,.14,.14),(.90,.18,.27)],.020,r,8,6);tube([(1.04+.13*math.cos(b),.20+.03*math.sin(b),.34+.16*math.sin(b)) for b in np.linspace(0,6.283,18)],.020,r,8)
    # 뜯겨 나온 밑동(원래는 땅속 기초): 위로 좁아지는 바위. 사슬 셋이 하나로 모여 천장으로 올라간다
    q=np.random.RandomState(9);V=[]
    for i in range(26): v=q.normal(size=3);v[2]=abs(v[2])*.75;v/=np.linalg.norm(v);V.append((*v,q.uniform(.98,1.24)))
    V=np.array(V);rk=mat('htr2',color=(.175,.17,.19),rough=.95,noise=.5,nscale=5,grime=.5,edge=.35)
    solid(F(lambda p:np.maximum(np.max(((p-np.array((0,0,3.42)))/np.array((1.06,1.06,.80)))@V[:,:3].T-V[:,3],1),3.40-p[:,2])),(-1.5,-1.5,3.36),(1.5,1.5,4.6),.030,rk,'rock',1)
    def chain(A,B,s=.115):
        A,B=np.array(A,float),np.array(B,float);n=max(2,int(np.linalg.norm(B-A)/(s*1.42)));u=(B-A)/np.linalg.norm(B-A)
        for i in range(n+1): p_=A+(B-A)*i/n;v=np.cross(u,(0,1,0) if i%2 else (1,0,.02));v/=np.linalg.norm(v)+1e-9;tube([tuple(p_+u*s*math.cos(a)+v*s*.60*math.sin(a)) for a in np.linspace(0,6.283,13)],.030,k,6)
    for i in range(3): a=math.radians(90+120*i);chain((.86*math.cos(a),.86*math.sin(a),3.86),(.05*math.cos(a),.05*math.sin(a),5.05))
    chain((0,0,5.10),(0,0,6.36));tube([(.15*math.cos(a),0,6.52+.15*math.sin(a)) for a in np.linspace(0,6.283,20)],.046,k,9);cyl(.24,.07,(0,0,6.72),k,20);tube([(0,0,6.66),(0,0,6.73)],.05,k,9);tube([(.13*math.cos(a),0,5.08+.13*math.sin(a)) for a in np.linspace(0,6.283,16)],.040,k,7)
def waxhands(kind=0):
    """녹다 굳은 밀랍 덩어리 속에 갇힌, 박수를 치던 손들: 조각상처럼 희고 매끈한 손목이 반투명한 밀랍 밖으로 솟았다"""
    wx=mat('wx',color=(.36,.265,.145),rough=.42,noise=.40,nscale=4,grime=.45,edge=.35);hd=mat('wh2',color=(.47,.385,.265),rough=.55,noise=.38,nscale=7,grime=.45,edge=.3);fw=C('wk',(.10,.07,.05));f=GLOW('wf',(1.0,.66,.28),1.5);rs=np.random.RandomState(kind+6);n=(4,3,3)[kind]
    q=ell((0,0,.12),(.62,.52,.26))
    for i in range(9): a=i*.7+rs.uniform(-.1,.1);R=rs.uniform(.40,.66);q=q.u(ell((R*math.cos(a),R*.82*math.sin(a),.06),(rs.uniform(.12,.24),rs.uniform(.10,.18),rs.uniform(.06,.14))),.10)
    P=[(rs.uniform(-.34,.34),rs.uniform(-.26,.20)) for _ in range(n)] if kind else [(-.30,-.06),(.06,-.22),(.34,.02),(.02,.16)]
    for x,y in P: q=q.u(cap((x,y,.1),(x,y,.42),.19,.13),.12)
    solid(q,(-.98,-.86,-.02),(.98,.86,.66),.018,wx,'wax',2)
    def hand(at,rot,s,h):
        with group() as g:
            for m in(-1,1):
                b=cap((m*.075,0,-.28),(m*.065,0,.06),.052,.045).u(rbox((m*.040,0,.17),(.022,.062,.075),.022),.04)
                for j in range(4): y=-.050+.034*j;b=b.u(cap((m*.034,y,.22),(m*(.030+.010*(j%2)),y*1.15,.36-.022*abs(j-1.4)),.0175,.013),.010)
                b=b.u(cap((m*.045,.055,.12),(m*.060,.115,.215),.020,.014),.014);solid(b,(m*.05-.13,-.14,-.34),(m*.05+.13,.16,.42),.0085,hd,'hd',1);[solid(cap((m*.10,dy,.10),(m*.102,dy,.10-dl),.012,.017).u(ell((m*.102,dy,.09-dl),(.019,.017,.026)),.01),(m*.10-.05,dy-.05,-.32),(m*.10+.05,dy+.05,.14),.006,wx,'dp',0) for dy,dl in((-.030,.20),(.022,.31))]
        for o in g.objs:o.matrix_world=Matrix.Translation(Vector((0,0,h)))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Rotation(math.radians(rs.uniform(-13,13)),4,'Y')@Matrix.Scale(s,4)@o.matrix_world
        move(g.objs,(at[0],at[1],0))
    for i,(x,y) in enumerate(P): hand((x,y),rs.uniform(-40,40),1.25,.62+.05*(i%2))
    x,y=(.55,.30) if kind!=1 else (-.52,.28);tube([(x,y,.10),(x+.05,y,.42)],.062,wx,14);solid(cap((x+.055,y,.44),(x+.12,y+.01,.60),.030,.005),(x-.01,y-.06,.38),(x+.18,y+.08,.66),.007,f,'fl',0)
def portrait():
    """후원자의 거대한 초상: 금 액자, 물감이 벗겨진 가슴에서 톱니와 펌프가 드러나고 심장 자리에 유리관 꽂이가 모였다. 아래 끝 = 0"""
    g=GOLD('pog');g2=GOLD('pog2',(.60,.38,.10));cv=C('poc',(.075,.060,.052),.8,nscale=5,noise=.4);su=C('pos',(.030,.032,.042),.85,noise=.2);sk=C('pok',(.44,.33,.25),.85,nscale=6,noise=.25);hr=C('poh',(.17,.16,.155),.85);sh=C('posh',(.60,.58,.52),.9);rd=C('por',(.30,.045,.045),.8);k=IRON('poi',(.10,.10,.115));b=BRASS('pob');gl=mat('poz',color=(.50,.62,.66),rough=.08,noise=.1,grime=0);lq=GLOW('pol',(1.0,.62,.22),1.1);W=2.3;H=2.75;Q=lambda P,m,y,t=.012:prism(P,t,(0,y,0),m,.0,axis='y')
    box(W,.06,H,(0,-.03,0),cv,.0)
    for a in(0,1): t=.17-.09*a;y=.035+.05*a;m=(g,g2)[a];[box(W+.10-.0*a,.10,t,(0,y,z),m,.024) for z in(-.04+.06*a,H-.08-.03*a)];[box(t,.10,H+.06,(s*(W/2+.0-.03*a),y,-.02),m,.024) for s in(-1,1)]
    for x,z in((-W/2,0),(W/2,0),(-W/2,H),(W/2,H),(0,H+.03)): solid(ell((x,.08,z),(.17,.06,.17)).disp(lambda p:.020*np.sin(np.arctan2(p[:,2]-z,p[:,0]-x)*6)),(x-.22,.0,z-.22),(x+.22,.16,z+.22),.012,g,'or',0)
    # 인물: 정장 어깨, 셔츠, 넥타이, 얼굴(그늘진 눈)
    Q([(-.88,.12),(.88,.12),(.82,.98),(.56,1.26),(.20,1.42),(-.20,1.42),(-.56,1.26),(-.82,.98)],su,.035);Q([(-.17,1.42),(.17,1.42),(.02,.92),(-.02,.92)],sh,.049);Q([(-.045,1.36),(.045,1.36),(.060,1.02),(.0,.94),(-.060,1.02)],rd,.063)
    Q([(-.13,1.34),(.13,1.34),(.14,1.56),(-.14,1.56)],sk,.056);Q([(.31*math.cos(t),1.86+.40*math.sin(t)*(1.0 if math.sin(t)>0 else 1.06)) for t in np.linspace(0,6.283,30)[:-1]],sk,.064)
    Q([(-.33,1.84),(-.36,2.10),(-.22,2.34),(.04,2.40),(.27,2.30),(.36,2.08),(.33,1.84),(.27,2.02),(.10,2.14),(-.12,2.13),(-.27,2.02)],hr,.076);[Q([(s*.06,1.93),(s*.22,1.94),(s*.21,1.87),(s*.08,1.86)],su,.078) for s in(-1,1)];tube([(.0,.082,1.92),(.045,.085,1.74),(-.01,.084,1.72)],.010,C('pon',(.28,.20,.15)),5,4);tube([(-.10,.082,1.60),(.0,.084,1.585),(.11,.082,1.605)],.010,C('pon',(.28,.20,.15)),5,4)
    # 벗겨진 가슴: 안의 기계
    E=[(-.60,.52),(-.44,.30),(-.10,.24),(.24,.30),(.52,.46),(.60,.78),(.44,1.08),(.16,1.20),(-.18,1.12),(-.46,1.02),(-.64,.78)];Q(E,C('pod',(.012,.012,.014),.95,noise=0,grime=0),.066);rs=np.random.RandomState(2)
    for i,(a,c) in enumerate(zip(E,E[1:]+E[:1])): m_=((a[0]+c[0])/2,(a[1]+c[1])/2);v=np.array((m_[0]-.0,m_[1]-.72));v=v/np.linalg.norm(v);prism([a,c,(m_[0]+v[0]*.13,m_[1]+v[1]*.13)],.010,(0,.082+.02*rs.rand(),0),cv if i%2 else su,.0,axis='y')
    for x,z,r,n,m in((-.30,.72,.19,14,b),(.02,.98,.14,11,k),(.32,.86,.16,12,b),(-.12,.44,.11,9,k),(.30,.50,.12,10,k)): prism([((r+(.028 if (j//2)%2 else 0))*math.cos(j*math.pi/(2*n)+.1),(r+(.028 if (j//2)%2 else 0))*math.sin(j*math.pi/(2*n)+.1)) for j in range(4*n)],.030,(x,.082,z),m,.0,axis='y');vcyl(r*.30,.05,(x,.10,z),k,'y',14)
    vcyl(.19,.12,(.0,.12,.66),k,'y',26);vcyl(.13,.05,(.0,.19,.66),lq,'y',24);ring_=[(.19*math.cos(a),.185,.66+.19*math.sin(a)) for a in np.linspace(0,6.283,26)];tube(ring_,.020,b,7)
    for i in range(8): a=-math.pi*(i+.5)/8;x,z=.16*math.cos(a),.66+.16*math.sin(a);tube([(x,.20,z),(x*1.9,.36,z-.16),(x*2.9,.42,.12),(x*3.4,.44,-.02-.02*(i%2))],.028,gl,9,8);tube([(x,.20,z),(x*1.9,.36,z-.16),(x*2.9,.42,.12),(x*3.4,.44,-.02)],.013,lq,6,8)
H4=((1.02,.44),(1.36,.66),(.80,.30),(1.74,.92),(1.18,.54))
for i,(h,s) in enumerate(H4): face('rc_goldchair%d'%i,lambda h=h,s=s,i=i:goldchair(h,s,name='gc%d'%i),(-45,-20,-70,-45,-10)[i],1.22)
for i in range(2): face('rc_chandelier%d'%i,lambda i=i:chandelier(i),-45,1.25)
for i in range(3): face('rc_waxhands%d'%i,lambda i=i:waxhands(i),-45+30*i,1.05)
both('rc_hangtower',hangtower);both('rc_portrait',portrait)
if __name__=='__main__':
    import jobs;jobs.run('rcz2',sys.argv[1:])
