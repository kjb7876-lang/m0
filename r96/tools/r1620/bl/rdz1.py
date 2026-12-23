# R-04 장 조형물 첫 묶음: 붉은 다리와 병원 복도(1) · 사라지는 문들의 늪(2) · 기우는 집들(3)
from rez2 import *
from rez3 import *
from figs import head
J=JOBS={}
def both(n,f,**kw): J[n+'_n']=(lambda:grp(f),dict(kw));J[n+'_w']=(lambda:move(grp(f),(0,0,0),-90),dict(kw))
def face(n,f,rot=-45,**kw): J[n]=(lambda:move(grp(f),(0,0,0),rot),dict(kw))
WET=lambda n='wetwd',c=(.17,.125,.10),**k:tm(n,'medieval_wood',.62,color=c,rough=.62,bump=.55,noise=.45,nscale=5,grime=.75,edge=.28,**k)
OLD=lambda n='oldwd',c=(.27,.20,.15),**k:tm(n,'medieval_wood',.7,color=c,rough=.82,bump=.5,noise=.4,nscale=5,grime=.7,edge=.3,**k)
CLAY=lambda n='clay',c=(.40,.36,.30),**k:tm(n,'concrete_wall_001',.9,color=c,rough=.95,bump=.3,noise=.45,nscale=4,grime=.8,edge=.2,**k)
SKN=(.46,.40,.35)
def tilt(objs,ax,deg,piv=(0,0,0)):
    """기울이기: ax 'X' 는 앞뒤, 'Y' 는 옆으로. piv 는 게임 좌표"""
    P=Matrix.Translation((piv[0],-piv[1],piv[2]));T=P@Matrix.Rotation(math.radians(deg),4,ax)@P.inverted()
    for o in objs:o.matrix_world=T@o.matrix_world
def petal(a,L,W,p0,p1,m,r0=.05,z0=.0,cup=.30,rag=0,seed=0):
    """꽃잎 한 장: 밑동에서 p0 도로 서서 끝에서 p1 도까지 젖혀진다(수직이 0)"""
    n=16;S=[(r0,z0)];rs=np.random.RandomState(seed)
    for i in range(n): f=math.radians(p0+(p1-p0)*((i+.5)/n)**1.2);S.append((S[-1][0]+L/n*math.sin(f),S[-1][1]+L/n*math.cos(f)))
    ca,sa=math.cos(a),math.sin(a);ph=rs.uniform(0,6)
    def fn(u,v):
        t=min(v*n,n-1e-4);i=int(t);q=t-i;r=S[i][0]+(S[i+1][0]-S[i][0])*q;z=S[i][1]+(S[i+1][1]-S[i][1])*q;w=W*(math.sin(math.pi*min(1,.10+.90*v)**.80)**.75)*(1 if v<.999 else .02);x=(u-.5)*2;up=cup*W*x*x;f=math.radians(p0+(p1-p0)*v**1.2);r2=r-up*math.cos(f)+rag*.02*math.sin(9*v+ph);z2=z+up*math.sin(f);y=x*w
        return (r2*ca-y*sa,r2*sa+y*ca,z2)
    return grid(fn,12,18,m,.012,'petal')
def PINK(n,c): return mat(n,color=c,rough=.62,noise=.30,nscale=4,grime=.45,edge=.25)
def pad(r,at,m,cut=0.,seed=0):
    """연잎: 한쪽이 갈라진 둥근 잎, 가장자리가 살짝 말렸다"""
    rs=np.random.RandomState(seed);ph=rs.uniform(0,6)
    def fn(u,v): a=cut+.16+u*(6.283-.32);q=v*r*(1+.03*math.sin(7*a+ph));return (at[0]+q*math.cos(a),at[1]+q*math.sin(a),at[2]+.012+.05*r*max(0,v-.80)*5*(.6+.4*math.sin(5*a+ph))+.006*math.sin(18*a)*v)
    grid(fn,44,8,m,.010,'pad')
    for k in range(9): a=cut+.3+k*(5.7/8);tube([(at[0]+.02*math.cos(a),at[1]+.02*math.sin(a),at[2]+.028),(at[0]+r*.86*math.cos(a),at[1]+r*.86*math.sin(a),at[2]+.030)],.007,C('vein',(.10,.17,.11),.8),5,r_end=.002)
def stemwrap(h,m,seed=0,r=.055):
    """다리 난간에서 뻗어 오른 굵은 줄기"""
    rs=np.random.RandomState(seed);P=[(.0+.10*math.sin(z*3+seed),.08*math.cos(z*2.3+seed),z) for z in np.linspace(0,h,9)];P[-1]=(0,0,h);tube(P,r,m,10,3)
    for a in(.6,2.7,4.6): tube([(P[0][0],P[0][1],.12),(.26*math.cos(a),.26*math.sin(a),.07),(.52*math.cos(a+.2),.52*math.sin(a+.2),.01)],r*.72,m,8,5,r_end=.012)
def minihouse(at,s=1.0,rot=0,lit=True,seed=0):
    """꽃잎 속 작은 집: 판자 벽, 삐딱한 지붕, 불 켜진 창"""
    wd=OLD('mh%d'%(seed%3),((.30,.23,.18),(.25,.21,.18),(.33,.26,.19))[seed%3]);rf=C('mr',(.085,.080,.095),.8);L=GLOW('mlit',(.95,.62,.28),1.5) if lit else C('mdk',(.03,.03,.035),.4)
    with group() as g:
        box(.46,.36,.34,(0,0,0),wd,.008);prism([(-.29,.33),(.29,.33),(.03,.62)],.44,(0,-.22,0),rf,.008,axis='y')
        for x in(-.11,.12): box(.10,.012,.13,(x,.182,.12),L,.001);box(.13,.010,.02,(x,.187,.105),wd,.002);box(.012,.012,.13,(x,.190,.12),wd,.0)
        box(.012,.10,.13,(.232,.02,.12),L,.001);box(.07,.07,.20,(-.12,-.06,.44),C('chm',(.20,.17,.16),.9),.004)
    return move(g.objs,at,rot,s)
def lilyset(op=0,seed=0):
    """난간에 달라붙은 거대한 수련. op 0 봉오리 · 1 반쯤 벌어져 집 한 채 · 2 활짝 벌어져 마을 세 채"""
    st=C('stem',(.085,.135,.085),.7,nscale=9);o=PINK('po',(.44,.22,.24));i_=PINK('pi',(.64,.38,.39));g_=PINK('pg2',(.17,.215,.145));H=(1.02,.86,.72)[op];stemwrap(H,st,seed)
    solid(ell((0,0,H+.04),(.15,.15,.12)),(-.2,-.2,H-.12),(.2,.2,H+.2),.012,st,'cup',1)
    with group() as g:
        if op==0:
            for k in range(5): petal(k*1.2566+.2,1.02,.27,38,-26,g_,.04,0,.55,seed=k)
            for k in range(6): petal(k*1.047+.6,1.12,.26,30,-24,o,.03,.02,.60,seed=k+9)
        elif op==1:
            for k in range(6): petal(k*1.047,1.10,.34,62,30,g_ if k%2 else o,.05,0,.42,seed=k)
            for k in range(8): petal(k*.785+.4,1.02,.30,44,2,i_,.04,.03,.48,seed=k+20)
        else:
            for k in range(8): petal(k*.785,1.30,.36,84,62,g_ if k%2 else o,.06,0,.30,seed=k)
            for k in range(9): petal(k*.698+.3,1.10,.32,70,34,o if k%3==0 else i_,.05,.04,.38,seed=k+30)
            for k in range(7): petal(k*.8976+.1,.80,.27,66,30,i_,.04,.07,.40,seed=k+50)
    move(g.objs,(0,0,H+.04))
    if op==1: disc(.34,H+.18,C('core',(.40,.33,.12),.9),.34);minihouse((.0,.0,H+.52),1.10,12,True,1)
    if op==2: disc(.52,H+.16,C('core',(.40,.33,.12),.9),.26);minihouse((-.27,-.12,H+.42),1.0,10,True,0);minihouse((.28,-.20,H+.42),.92,-14,True,1);minihouse((.10,.26,H+.42),.86,22,True,2)
def sleeperbed(kind=0):
    """잠들지 못한 주민의 침상: 이불을 덮고 반듯이 누운 몸, 눈 자리가 비어 매끈한 얼굴"""
    hosbed(rump=False);b=C('blk3',(.23,.285,.30),.95,nscale=12);sk=M('slp',SKN,.6,noise=.2,grime=.4);L=2.05
    F=rbox((0,.34,.70),(.455,.66,.075),.06).u(cap((0,-.18,.76),(0,.10,.76),.17,.16),.10).u(cap((-.09,.18,.75),(-.11,.88,.72),.10,.075),.08).u(cap((.09,.18,.75),(.10,.90,.73),.10,.075),.08).u(ell((-.11,.92,.80),(.07,.06,.10)),.05).u(ell((.10,.94,.80),(.07,.06,.10)),.05)
    solid(F.disp(lambda p:.010*np.sin(p[:,0]*17+p[:,1]*6)*np.cos(p[:,1]*12)),(-.52,-.40,.58),(.52,1.06,1.0),.013,b,'blk',2);solid(rbox((.49,.34,.52),(.030,.58,.20),.03).u(rbox((-.49,.34,.52),(.030,.58,.20),.03),0),(-.56,-.32,.28),(.56,.98,.76),.015,b,'fall',1)
    solid(rbox((0,-.27,.755),(.44,.075,.035),.03),(-.5,-.38,.70),(.5,-.16,.82),.012,C('sheet',(.72,.73,.70),.95,nscale=8,noise=.25),'turn',1)
    solid(ell((0,-L/2+.36,.835),(.080,.105,.082)).u(ell((0,-L/2+.28,.815),(.092,.10,.080)),.03).u(ell((0,-L/2+.355,.915),(.013,.022,.012)),.012).cut(ell((-.034,-L/2+.33,.925),(.020,.014,.018)),.015).cut(ell((.034,-L/2+.33,.925),(.020,.014,.018)),.015).u(cap((0,-L/2+.44,.79),(0,-L/2+.56,.76),.045),.03),(-.13,-L/2+.14,.70),(.13,-L/2+.62,.97),.0065,sk,'face',1)
    solid(ell((0,-L/2+.215,.835),(.098,.075,.090)).u(ell((0,-L/2+.25,.80),(.102,.10,.07)),.03),(-.14,-L/2+.10,.70),(.14,-L/2+.38,.95),.008,C('hr',(.05,.045,.045) if kind==0 else (.30,.29,.28),.85,nscale=30),'hair',1)
    if kind==1:  # 한쪽 팔이 이불 밖으로 늘어졌다
        solid(cap((.30,-.20,.76),(.555,.02,.70),.048,.040).u(cap((.555,.02,.70),(.60,.10,.42),.038,.030),.02).u(ell((.605,.115,.345),(.028,.036,.062)),.02),(.2,-.3,.24),(.7,.2,.84),.008,sk,'arm',1)
def eyebeam():
    """천장에서 떨어져 나온 서까래: 눈알들이 박쥐처럼 밑에 매달려 아래를 본다"""
    w=OLD('eb',(.20,.155,.125));wh=mat('scl',color=(.60,.57,.50),rough=.22,noise=.15,nscale=9,grime=.35);ir=mat('iris',color=(.10,.135,.14),rough=.2);pu=mat('pup',color=(.008,.008,.01),rough=.12);ld=M('lid',(.33,.26,.235),.7);co=C('cd2',(.05,.045,.045),.9);Z=.42
    for y in(-.34,.34): box(2.30,.12,.13,(0,y,Z),w,.012)
    for k,x in enumerate((-.92,-.46,.0,.46,.92)): box(.10,1.02,.09,(x,.0,Z+.13),w,.010,rot=(k%3-1)*2)
    for k,x in enumerate((-.69,-.23,.23,.69)):
        if k!=1: box(.40,.88,.025,(x,.0,Z+.225),w,.004,rot=(k%2)*2)
    rs=np.random.RandomState(4)
    for k,(x,y,r) in enumerate(((-.96,.40,.115),(-.58,.42,.095),(-.22,.41,.13),(.20,.43,.10),(.58,.40,.12),(.98,.42,.092),(-.76,.05,.09),(.40,.04,.09))):
        z=Z-.02-r*.8;solid(ell((x,y,z),(r,r,r)),(x-r-.02,y-r-.02,z-r-.02),(x+r+.02,y+r+.02,z+r+.02),.009,wh,'eye',1);a=rs.uniform(-.25,.45);d=np.array((math.sin(a)+.22,.80,.02+rs.uniform(-.12,.10)));d/=np.linalg.norm(d);c=np.array((x,y,z))+d*r*.80;solid(ell(c,(r*.50,r*.34,r*.50)),c-r*.7,c+r*.7,.006,ir,'ir',1);c2=np.array((x,y,z))+d*r*.93;solid(ell(c2,(r*.24,r*.24,r*.24)),c2-r*.4,c2+r*.4,.005,pu,'pu',0)
        solid(ell((x,y,z),(r*1.12,)*3).cut(ell((x,y,z),(r*1.0,)*3)).cut(rbox((x,y,z-.60+r*.62),(.5,.5,.60),.001)),(x-r*1.3,y-r*1.3,z-.02),(x+r*1.3,y+r*1.3,z+r*1.3),.009,ld,'lid',1);tube([(x,y,z+r*.9),(x,y,Z+.06)],.022,ld,6)
    for x in(-.92,.92): tube([(x,0,Z+.2),(x,0,Z+1.6)],.012,co,6)
def rafterfall():
    """무너져 내린 서까래와 기와: 옆집이 내려앉은 자리"""
    w=OLD('rf1',(.24,.185,.15));t=C('tile',(.105,.105,.12),.8,nscale=10);rs=np.random.RandomState(7)
    for (x,y,z,L,ry,rz) in((-.55,-.10,.10,2.1,-24,14),(.15,.15,.08,2.4,-15,-20),(.65,-.30,.10,1.7,-33,40),(-.2,.45,.07,1.9,-4,6)):
        with group() as g: box(L,.13,.15,(L/2-.2,0,0),w,.012)
        tilt(g.objs,'Y',ry);move(g.objs,(x-.8,y,z),rz)
    for k in range(34):
        q=rs.uniform(0,1)**.6*1.25;a=rs.uniform(0,6.28);x,y=q*math.cos(a)*1.05,q*math.sin(a)*.62;z=max(.0,.30-.26*q)*rs.uniform(.2,1)
        with group() as g: grid(lambda u,v:((u-.5)*.24,(v-.5)*.30,.05*math.sin(math.pi*u)),7,3,t,.034,'tile')
        tilt(g.objs,'X',rs.uniform(-13,13));tilt(g.objs,'Y',rs.uniform(-11,11));move(g.objs,(x,y,z+.02),rs.uniform(0,360))
    for k in range(12): a=rs.uniform(0,6.28);q=rs.uniform(.5,1.15);box(.10,.07,.05,(q*math.cos(a),q*math.sin(a)*.62,0),CLAY('cl2',(.36,.32,.27)),.012,rot=rs.uniform(0,90))
def watchpole(on=True):
    """뜯겨 온 무인 감시 장치: 삼각 다리, 렌즈 셋, 붉은 경고등. 앞 = +y"""
    s=rusty(PAINT('wp',(.17,.19,.19)),.58,.68,3.4,3);k=IRON('wk',(.05,.052,.058));gl=mat('lens',color=(.012,.014,.018),rough=.08);r=GLOW('wr',(.95,.045,.03),1.25 if on else .1)
    for a in(90,210,330): a=math.radians(a);tube([(0,0,.62),(.34*math.cos(a),.34*math.sin(a),.02)],.024,k,8);cyl(.045,.02,(.34*math.cos(a),.34*math.sin(a),0),k,14)
    cyl(.035,.95,(0,0,.55),s,14);box(.18,.16,.10,(0,0,1.40),k,.014);box(.46,.32,.34,(0,.02,1.50),s,.03);box(.50,.36,.03,(0,.02,1.84),k,.008)
    for x,z,R in((-.10,1.68,.095),(.12,1.70,.062),(.13,1.58,.038)): vcyl(R,.10,(x,.18,z),k,'y',22);vcyl(R*.78,.03,(x,.27,z),gl,'y',22)
    cyl(.05,.05,(0,.02,1.87),k,14);solid(ell((0,.02,1.96),(.058,.058,.068)),(-.07,-.05,1.90),(.07,.09,2.05),.006,r,'lamp',1);tube([(-.18,-.12,1.62),(-.34,-.10,1.40),(-.22,-.02,1.02),(-.03,0,.80)],.016,k,6,5);tube([(.16,-.10,1.84),(.17,-.10,2.18)],.008,k,5)
# ---- 2 사라지는 문들의 늪 ------------------------------------------------------------------------
def fakedoor():
    """물 위에 떠 있던 문의 정체: 버팀목으로 세운 화판에 그린 문. 칠하지 않은 가장자리와 못, 흘러내린 물감"""
    w=OLD('fw',(.34,.26,.19));cv=C('cv',(.50,.47,.40),.95,noise=.25);W,H=1.34,2.22
    for x in(-W/2+.05,W/2-.05): box(.08,.06,H,(x,-.04,.10),w,.006)
    for z in(.12,1.18,H+.04): box(W-.04,.055,.08,(0,-.04,z),w,.006)
    box(W,.025,H,(0,.0,.12),cv,.003)
    fr=C('pfr',(.20,.12,.085),.55,noise=.5,nscale=9);dr=C('pdr',(.085,.145,.15),.55,noise=.55,nscale=7);lt=GLOW('plt',(.86,.62,.34),.75);sh=C('psh',(.045,.055,.06),.8);hl=C('phl',(.20,.29,.28),.6);kn=C('pkn',(.55,.42,.20),.5)
    y=.016;box(1.08,.012,1.98,(0,y,.20),fr,.001);box(.86,.014,1.82,(0,y+.002,.20),lt,.001);prism([(-.43,.20),(.30,.27),(.30,1.94),(-.43,2.02)],.014,(0,y+.002,0),dr,.0,axis='y')
    for z0,z1 in((.34,.92),(1.04,1.86)):
        for x0,x1 in((-.36,-.10),(-.02,.22)): prism([(x0,z0),(x1,z0+.02),(x1,z1-.03),(x0,z1)],.016,(0,y+.004,0),sh,.0,axis='y');prism([(x0+.03,z0+.04),(x1-.02,z0+.055),(x1-.02,z1-.075),(x0+.03,z1-.05)],.018,(0,y+.005,0),dr,.0,axis='y');tube([(x0+.03,y+.026,z1-.05),(x1-.02,y+.026,z1-.075)],.006,hl,5)
    solid(ell((.235,y+.02,1.05),(.032,.010,.032)),(.19,y,1.0),(.28,y+.05,1.1),.004,kn,'kn',0)
    rs=np.random.RandomState(5)
    for k in range(13): x=rs.uniform(-.50,.50);z=.20+rs.uniform(0,.03);l=rs.uniform(.05,.17);tube([(x,y+.012,z),(x+.004,y+.013,z-l*.6),(x,y+.012,max(.13,z-l))],.010*rs.uniform(.6,1.2),(fr,dr,sh)[k%3],6,r_end=.005)
    for x in(-W/2+.02,W/2-.02):
        for z in np.linspace(.2,H+.04,9): cyl(.010,.012,(x,.012,z),IRON('nl'),8,axis='y')
    for x in(-.42,.42): tube([(x,-.07,1.55),(x*1.04,-.72,.03)],.030,w,8);box(.10,.16,.05,(x*1.04,-.74,0),w,.006)
    tube([(-.42,-.52,.45),(.42,-.52,.45)],.018,w,7)
def waterdoor(open_=True):
    """늪에 선 진짜 문틀: 젖어 검어진 아랫동, 이끼, 반쯤 열린 널문 너머의 어둠"""
    w=WET('wd2',(.20,.145,.11));dk=WET('wd3',(.095,.085,.075));m=C('moss',(.052,.075,.040),.95,nscale=16,noise=.6);b=C('blk0',(.006,.007,.009),.9,noise=0,grime=0);W,H=1.10,2.16
    for x in(-W/2,W/2): box(.16,.20,H,(x,0,0),w,.014);box(.18,.22,.40,(x,0,0),dk,.018)
    box(W+.42,.24,.18,(0,0,H),w,.016);box(W+.56,.30,.07,(0,0,H+.18),w,.010);box(W-.1,.02,H,(0,-.05,0),b,.0);box(W+.10,.34,.10,(0,.02,0),dk,.014)
    with group() as g:
        for k in range(5): box(.170,.045,H-.16,(.09+k*.182,0,.12),w if k%2 else dk,.006)
        for z in(.40,1.72): box(.88,.03,.12,(.45,.035,z),dk,.006);box(.50,.012,.045,(.26,.055,z+.04),IRON('hg'),.004)
        ring_=[(.80+.05*math.cos(a),.075,1.06+.05*math.sin(a)) for a in np.linspace(0,6.283,18)];tube(ring_,.010,IRON('hg'),6)
    move(g.objs,(-W/2+.08,.06,0),58 if open_ else 4)
    rs=np.random.RandomState(3)
    for sx in(-1,1):
        q=None
        for k in range(16): x=sx*W/2+rs.uniform(-.07,.07);z=.02+.34*rs.uniform(0,1)**1.7;e=ell((x,.108,z),(.060,.014,.050));q=e if q is None else q.u(e,.035)
        solid(q,(sx*W/2-.16,.07,-.02),(sx*W/2+.16,.15,.46),.009,m,'ms',1)
def reeds(seed=0,n=40):
    """늪가의 마른 갈대 한 무더기"""
    rs=np.random.RandomState(seed);g=[C('rd%d'%i,c,.85,nscale=14) for i,c in enumerate(((.20,.205,.125),(.255,.225,.135),(.13,.155,.095)))];h=C('cat',(.16,.095,.06),.9,nscale=22)
    for k in range(n):
        a=rs.uniform(0,6.28);q=rs.uniform(0,1)**.6*.34;x,y=q*math.cos(a)*1.3,q*math.sin(a)*.8;H=rs.uniform(.75,1.75);b=rs.uniform(-.28,.28);c=rs.uniform(-.14,.14);P=[(x+b*t*t,y+c*t*t,H*t) for t in np.linspace(0,1,7)]
        if k%5==0: tube(P,.012,g[k%3],6);e=P[-1];solid(cap((e[0],e[1],e[2]-.02),(e[0]+b*.12,e[1],e[2]+.20),.034),(e[0]-.09,e[1]-.06,e[2]-.08),(e[0]+.12,e[1]+.06,e[2]+.27),.010,h,'cat',1);tube([(e[0]+b*.12,e[1],e[2]+.2),(e[0]+b*.15,e[1],e[2]+.36)],.005,g[k%3],5)
        else: tube(P,.024,g[k%3],6,3,r_end=.003,flat=(.046,.009))
def mooring():
    """닳아 매끄러운 나무 턱과 말뚝: 사람들이 실제로 디딘 자리의 표시"""
    w=WET('mw',(.24,.175,.13));d=WET('md',(.10,.085,.075));r=tm('rope','brown_leather',.3,color=(.42,.34,.22),rough=.95)
    for x,y,h in((-.52,-.20,.92),(.54,-.22,.74),(-.50,.26,.58)): cyl(.085,h,(x,y,0),w,14,.075);cyl(.092,.24,(x,y,0),d,14);[tube([(x+.095*math.cos(a),y+.095*math.sin(a),h-.20+.035*k+.003*a) for a in np.linspace(0,6.283,18)],.016,r,6) for k in range(3)]
    for k,y in enumerate((-.12,.10,.32)): box(1.30,.20,.075,(.0,y,.10),w,.030,rot=(-1,.5,1)[k])
    tube([(-.52,-.20,.80),(-.1,-.34,.52),(.30,-.32,.50),(.54,-.22,.62)],.015,r,6,5)
def torchlight():
    """물가에 내려놓은 손전등과 붓"""
    k=IRON('tk',(.10,.105,.11));vcyl(.040,.24,(0,0,.045),k,'x',18);vcyl(.062,.07,(.17,0,.062),k,'x',20);vcyl(.052,.02,(.215,0,.062),GLOW('tg',(1,.90,.68),4),'x',20);[vcyl(.043,.014,(x,0,.045),C('tr',(.03,.03,.03)),'x',16) for x in(-.08,-.04,.0)]
# ---- 3 기우는 집들 ------------------------------------------------------------------------------
def lhouse(kind=0,lean=9):
    """불면귀 마을의 기운 집: 돌 주추, 흙벽과 뼈대, 무거운 지붕. 앞 = +y, 화면 오른쪽으로 기운다"""
    K=((2.5,1.7,1.95,True),(2.0,1.6,2.35,False),(3.0,1.7,1.75,True))[kind];W,D,H,lit=K;st=tm('stn','medieval_blocks_02',.6,color=(.25,.245,.235),rough=.92,bump=.6,grime=.7);cl=CLAY('cw%d'%kind,((.40,.355,.29),(.34,.325,.30),(.385,.33,.27))[kind]);tb=OLD('tb',(.15,.11,.085));rf=C('rfm%d'%kind,((.095,.095,.112),(.115,.095,.088),(.085,.098,.105))[kind],.82,nscale=9);L=GLOW('hl',(.92,.58,.26),1.25);dk=C('hd',(.018,.020,.026),.35);r2=GLOW('hr',(.95,.10,.07),1.8)
    box(W+.16,D+.16,.26,(0,0,0),st,.02)
    with group() as g:
        z=.24;box(W,D,H,(0,0,z),cl,.014)
        for x in(-W/2+.02,-W/6,W/6+.06,W/2-.02): box(.13,.05,H,(x,D/2+.012,z),tb,.010)
        for q in(0,.52,1): box(W+.05,.055,.12,(0,D/2+.016,z+q*(H-.12)),tb,.010)
        for y in(-D/2+.05,0,D/2-.05): box(.05,.13,H,(W/2+.012,y,z),tb,.010)
        for q in(0,.52,1): box(.055,D+.03,.12,(W/2+.016,0,z+q*(H-.12)),tb,.010)
        x0=-W/2+.52 if kind!=1 else .28;box(.62,.05,1.34,(x0,D/2+.02,z),tb,.01);box(.50,.05,1.26,(x0,D/2+.034,z),dk,.004);[box(.115,.03,1.24,(x0-.19+.125*i,D/2+.055,z+.01),OLD('dw',(.20,.145,.105)),.004) for i in range(4)];solid(ell((x0+.19,D/2+.085,z+.62),(.022,.022,.022)),(x0+.15,D/2+.05,z+.58),(x0+.23,D/2+.12,z+.66),.006,IRON('dk3'),'dk',0)
        X=[W/2-.52] if W<2.9 else [W/2-.52,W/2-1.30]
        for i,x in enumerate(X):
            m=(L if (lit and i==0) else dk);box(.52,.04,.52,(x,D/2+.024,z+.66),tb,.008);box(.42,.045,.42,(x,D/2+.032,z+.71),m,.002);box(.030,.05,.42,(x,D/2+.040,z+.71),tb,.0);box(.42,.05,.030,(x,D/2+.040,z+.90),tb,.0)
        m=L if kind==1 else dk;box(.04,.46,.46,(W/2+.024,.12,z+.72),tb,.008);box(.045,.36,.36,(W/2+.032,.12,z+.77),m,.002);box(.05,.028,.36,(W/2+.04,.12,z+.77),tb,.0)
        zr=z+H;h=(.95,1.15,.85)[kind];ov=.26
        for s in(-1,1):
            n=7
            for i in range(n):
                y0=s*(D/2+ov)*(1-i/n);y1=s*(D/2+ov)*(1-(i+1)/n)-s*.05;z0=zr-.10+(h+.10)*i/n;z1=zr-.10+(h+.10)*(i+1)/n+.02
                P=[(y0,z0+.05),(y1,z1+.05),(y1,z1-.02),(y0,z0-.02)] if s>0 else [(y0,z0+.05),(y0,z0-.02),(y1,z1-.02),(y1,z1+.05)];o=prism([(-p[0],p[1]) for p in P],W+.44,(0,0,0),rf,.012,axis='y');
        # 위 프리즘은 (x,z) 단면이라 y 로 눕힌다
    for o in list(g.objs):
        if o.name.startswith('prism'): o.matrix_world=Matrix.Rotation(math.radians(90),4,'Z')@Matrix.Translation((0,(W+.44)/2,0))@o.matrix_world
    with group() as g2:
        zr=.24+H;h=(.95,1.15,.85)[kind];prism([(-D/2,zr),(D/2,zr),(0,zr+h-.06)],.06,(0,0,0),cl,.0,axis='y')
    for o in g2.objs:o.matrix_world=Matrix.Translation((W/2-.03,0,0))@Matrix.Rotation(math.radians(90),4,'Z')@o.matrix_world
    with group() as g3: box(W+.50,.14,.10,(0,0,.24+H+(.95,1.15,.85)[kind]),rf,.02);box(.26,.26,.62,(-W/4,-.18,.24+H+.42),st,.012)
    bpy.context.view_layer.update();tilt(g.objs+g2.objs+g3.objs,'Y',lean,(W/2,0,.24))
    for y in(-.30,.45): tube([(W/2+1.16,y,.02),(W/2+.10+.20,y,1.52)],.055,tb,9);box(.20,.20,.07,(W/2+1.18,y,0),st,.012)
def villager(c=(.22,.20,.17),seed=0,press=True):
    """벽을 떠받치는 주민: 앞(+x)으로 몸을 기울여 어깨와 두 손을 댄다"""
    u=M('vu%d'%seed,c,.92,nscale=15,noise=.45);p=M('vp%d'%seed,(.085,.085,.095),.92,nscale=14,noise=.4);sk=M('vsk',SKN,.6,noise=.2,grime=.45);hr=C('vh%d'%seed,((.05,.042,.04),(.22,.21,.20),(.10,.07,.05))[seed%3],.85,nscale=26);b=C('vb',(.05,.042,.038),.7)
    q=cap((.10,-.09,.88),(.18,-.10,.48),.088,.070).u(cap((.18,-.10,.48),(.02,-.10,.08),.066,.050),.012).u(cap((.10,.09,.88),(-.22,.10,.50),.088,.070).u(cap((-.22,.10,.50),(-.52,.10,.10),.066,.050),.012),0);solid(q,(-.66,-.22,.03),(.32,.22,1.0),.011,p,'leg',1)
    for (x,y) in((.02,-.10),(-.52,.10)): solid(cap((x-.05,y,.05),(x+.13,y,.040),.052,.042).cut(rbox((0,0,-.25),(2,2,.25),.001)),(x-.14,y-.1,-.01),(x+.22,y+.1,.12),.009,b,'boot',1)
    t=cap((.10,0,.92),(.30,0,1.26),.135,.150).u(cap((.33,-.13,1.36),(.33,.13,1.36),.062),.06).u(cone(.70,1.0,.20,.14,cx=.10,sy=1.05,wave=.02),.03)
    ar=None
    for s in(-1,1): q=cap((.33,s*.17,1.35),(.52,s*.26,1.16),.058,.046).u(cap((.52,s*.26,1.16),(.72,s*.17,1.34),.046,.034),.012);ar=q if ar is None else ar.u(q,0);solid(ell((.76,s*.165,1.385),(.026,.036,.058)),(.70,s*.165-.06,1.31),(.80,s*.165+.06,1.46),.007,sk,'hand',1)
    solid(t.u(ar,.015),(-.2,-.38,.66),(.82,.38,1.46),.011,u,'coat',2)
    solid(cap((.33,0,1.38),(.41,0,1.48),.042).u(ell((.47,0,1.575),(.092,.080,.110)),.03),(.26,-.12,1.32),(.60,.12,1.72),.008,sk,'head',1);solid(ell((.445,0,1.605),(.100,.088,.105)).cut(rbox((.62,0,1.52),(.10,.2,.10),.02),.02),(.32,-.12,1.47),(.58,.12,1.74),.008,hr,'hair',1)
def propwall():
    """넘어오는 벽을 셋이 나란히 어깨로 받친다"""
    cl=CLAY('pw',(.385,.34,.28));tb=OLD('tb',(.15,.11,.085));L=2.9;H=2.3
    with group() as g:
        box(.16,L,H,(0,0,0),cl,.016)
        for y in(-L/2+.07,-.48,.48,L/2-.07): box(.24,.13,H+.02,(0,y,0),tb,.012)
        for z in(0,H*.52,H-.10): box(.23,L+.04,.13,(0,0,z),tb,.012)
        box(.20,.62,.60,(0,-.96,1.32),tb,.01);box(.24,.50,.48,(0,-.96,1.38),C('hd',(.018,.020,.026),.35),.002);box(.26,.03,.48,(0,-.96,1.38),tb,0)
    tilt(g.objs,'Y',-12,(0,0,0));move(g.objs,(.80,0,0))
    for k,(y,dx,s) in enumerate(((-.80,.0,1.0),(.02,.03,.96),(.86,-.02,1.02))):
        with group() as q: villager(((.24,.21,.17),(.15,.175,.19),(.27,.17,.14))[k],k)
        move(q.objs,(-.44+dx,y,0),0,s)
def lidspear(kind=0):
    """수련에서 쏟아진 눈꺼풀 모양 철창: 감긴 눈 같은 창살 틀, 아래로 늘어선 속눈썹 창. 바닥에 꽂혔다"""
    k=rusty(IRON('ls',(.17,.172,.185)),.54,.64,3.6,kind+2);k2=IRON('ls2',(.11,.112,.125))
    def one(at,W,rot,lean,sink):
        with group() as g:
            up=[(x,.0,1.0+.42*W*(1-(x/W)**2)) for x in np.linspace(-W,W,17)];dn=[(x,.0,1.0-.20*W*(1-(x/W)**2)) for x in np.linspace(-W,W,17)];tube(up,.046,k,9);tube(dn,.050,k,9);cz=1.0+.11*W;R0=.20*W;tube([(R0*math.cos(a),0,cz+R0*math.sin(a)) for a in np.linspace(0,6.283,22)],.026,k,8);vcyl(R0*.42,.05,(0,-.025,cz),k2,'y',16)
            for x in np.linspace(-W*.78,W*.78,7): tube([(x,0,1.0+.42*W*(1-(x/W)**2)),(x,0,1.0-.20*W*(1-(x/W)**2))],.021,k2,7) if abs(x)>.02 else None
            for i,x in enumerate(np.linspace(-W*.86,W*.86,8)): z=1.0-.20*W*(1-(x/W)**2);e=(x*1.22,.03,z-.50-.16*(1-(x/W)**2));tube([(x,0,z),(x*1.10,.02,z-.26),e],.030,k,7,3,r_end=.005)
        tilt(g.objs,'X',lean,(0,0,.4));move(g.objs,(at[0],at[1],-sink),rot)
    if kind==0: one((-.42,-.18,0),.62,14,12,.26);one((.52,.16,0),.54,-26,-16,.24)
    else: one((0,0,0),.74,8,20,.30)
def notchchair():
    """밤새 기다린 보건실 의자: 팔걸이에 손톱으로 판 홈 열네 개, 접어 올린 흰 천. 앞 = +y"""
    w=OLD('nc',(.36,.255,.175));d=C('ntc',(.045,.032,.026),.9)
    for x in(-.27,.27): box(.055,.055,.66,(x,.22,0),w,.008);box(.055,.055,1.06,(x,-.24,0),w,.008,tilt=None);box(.085,.60,.040,(x,-.01,.655),w,.012);box(.035,.42,.045,(x,-.01,.20),w,.006)
    box(.58,.52,.045,(0,0,.42),w,.012);box(.50,.035,.045,(0,.22,.20),w,.006)
    for z in(.62,.78,.94): box(.50,.028,.09,(0,-.245,z),w,.010)
    for k in range(14): box(.070,.012,.012,(.27,-.24+.036*k,.690),d,.002,rot=(k%3-1)*5)
    solid(rbox((-.05,.02,.485),(.13,.10,.022),.02),(-.22,-.12,.44),(.12,.16,.53),.008,C('cl9',(.70,.70,.66),.95,nscale=9,noise=.2),'cloth',1)
def hingedoor():
    """경첩을 끊어 열어 둔 방문: 문은 벽에 기대 섰고 문턱 너머가 비어 있다"""
    tb=OLD('tb',(.15,.11,.085));w=OLD('dw',(.23,.17,.125));k=IRON('hg');W,H=1.0,2.05
    for x in(-W/2,W/2): box(.14,.17,H,(x,0,0),tb,.012)
    box(W+.34,.20,.15,(0,0,H),tb,.012);box(W+.10,.26,.07,(0,0,0),tb,.010)
    for z in(.42,1.66): box(.10,.03,.10,(-W/2+.09,.09,z),k,.004);tube([(-W/2+.15,.10,z+.02),(-W/2+.20,.11,z+.10)],.012,STEEL(),6)
    with group() as g:
        for i in range(5): box(.165,.045,H-.14,(-.34+.17*i,0,0),w,.006)
        for z in(.32,1.58): box(.86,.035,.12,(0,.035,z),tb,.006)
        box(.10,.02,.05,(-.38,.05,.40),k,.003);box(.10,.02,.05,(-.38,.05,1.66),k,.003);solid(ell((.34,.075,1.0),(.03,.03,.03)),(.29,.03,.95),(.39,.12,1.05),.006,BRASS('kb'),'k',0)
    tilt(g.objs,'X',9);move(g.objs,(W/2+.62,.16,.03),-6)
for k in(0,1,2): face('rd_lily%d'%k,lambda k=k:lilyset(k,k),0)
both('rd_sleepbed0',lambda:sleeperbed(0));both('rd_sleepbed1',lambda:sleeperbed(1));both('rd_eyebeam',eyebeam);both('rd_rafter',rafterfall);both('rd_watch',watchpole)
both('rd_fakedoor',fakedoor);both('rd_waterdoor',waterdoor);face('rd_reeds0',lambda:reeds(1),0);face('rd_reeds1',lambda:reeds(6,28),0);both('rd_mooring',mooring);J['rd_torch']=(lambda:move(grp(torchlight),(0,0,0),20,1.7),{})
for k in(0,1,2): both('rd_house%d'%k,lambda k=k:lhouse(k,(8,-0+7,9)[k]))
J['rd_propwall_a']=(lambda:move(grp(propwall),(0,0,0),180),{});J['rd_propwall_b']=(lambda:move(grp(propwall),(0,0,0),-90),{})
J.update({'rd_lid%d_%s'%(i,a):(lambda i=i,q=q:move(grp(lambda:lidspear(i)),(0,0,0),q,1.55),{}) for i in(0,1) for a,q in(('n',0),('w',-90))});both('rd_notchchair',notchchair);both('rd_hingedoor',hingedoor)
if __name__=='__main__':
    import jobs;jobs.run('rdz1',sys.argv[1:])
