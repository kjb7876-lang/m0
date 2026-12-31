# R4018 발레리나 오르골(쉼터 탁자 위·미카엘라의 오르골탑): 새로 지은 모형을 소품과 같은 빛으로 굽는다. 상자는 멈춰 있고 발레리나만 돈다
import os,sys
from sc17 import *
from kit import F
from s5z3 import OAK
def rose(at,s=1.0,m=None,lf=None):
    """장미 한 송이: 겹겹이 말린 꽃잎"""
    x0,y0,z0=at
    for q,(n,r,h,o) in enumerate(((5,.052,.030,.95),(4,.038,.040,.62),(3,.024,.046,.32),(1,.012,.048,.0))):
        for i in range(n):
            a=q*.7+i*2*math.pi/n
            grid(lambda u,v,a=a,r=r,h=h,o=o:(x0+s*((r*(.45+.62*v))*math.cos(a+(u-.5)*2.0)*(1+.10*v*o)),y0+s*((r*(.45+.62*v))*math.sin(a+(u-.5)*2.0)*(1+.10*v*o)),z0+s*(h*v-.012*o*v*v*4*(u-.5)**2)),9,6,m,.004*s,'petal')
def orgel(turn=0,lamp=1):
    """앞 = +y. 너비 1.0"""
    w=mat('ow',color=(.150,.052,.040),rough=.40,noise=.55,nscale=5,grime=.55,edge=.40);g=GD('og',(.66,.44,.17));g2=GD('og2',(.44,.29,.11));vl=mat('ovl',color=(.165,.026,.040),rough=.9,noise=.4,nscale=14,grime=.6);W,D,H=1.0,.76,.40;t=.05
    # 상자
    box(W,D,.04,(0,0,.07),w,.010);box(W,t,H-.04,(0,D/2-t/2,.10),w,.010);box(W,t,H-.04,(0,-D/2+t/2,.10),w,.010)
    for s in(-1,1): box(t,D-.02,H-.04,(s*(W/2-t/2),0,.10),w,.010)
    box(W-.09,D-.09,.05,(0,0,.11),vl,.004)
    for y in(-1,1): box(W-.10,.012,.27,(0,y*(D/2-t-.006),.16),vl,.003)
    for s in(-1,1): box(.012,D-.10,.27,(s*(W/2-t-.006),0,.16),vl,.003)
    for z,b in((.075,.030),(.445,.022)):   # 아래·위 금테
        for y in(-1,1): tube([(-W/2-.004,y*(D/2+.004),z),(W/2+.004,y*(D/2+.004),z)],b*.62,g2 if z<.2 else g,8)
        for s in(-1,1): tube([(s*(W/2+.004),-D/2-.004,z),(s*(W/2+.004),D/2+.004,z)],b*.62,g2 if z<.2 else g,8)
    for sx in(-1,1):
        for sy in(-1,1):
            x,y=sx*(W/2-.03),sy*(D/2-.03);lathe([(.0,.0),(.040,.0),(.060,.025),(.058,.050),(.036,.072),(.050,.090),(.0,.092)],(x,y,-.005),g,20)
            for k_,(dx,dy) in enumerate(((-sx,0),(0,-sy))):   # 모서리 감싼 금장식
                n=(0,sy) if k_==0 else (sx,0);px=lambda a,z:(sx*W/2+dx*a+n[0]*.008,sy*D/2+dy*a+n[1]*.008,z)
                for z0,up in((.10,1),(.435,-1)):
                    tube([px(.0,z0),px(.07,z0+up*.012),px(.13,z0+up*.045),px(.125,z0+up*.078),px(.092,z0+up*.070)],.011,g,7,10);tube([px(.0,z0+up*.02),px(.04,z0+up*.075),px(.022,z0+up*.135),px(.0,z0+up*.150)],.011,g,7,10)
    # 앞면 덩굴무늬와 장미
    y=D/2+.008
    for s in(-1,1):
        q=lambda P:[(s*a,y,.265+b) for a,b in P]
        tube(q([(.055,.0),(.12,.055),(.20,.045),(.245,-.005),(.215,-.050),(.170,-.035),(.180,.0)]),.012,g,7,12);tube(q([(.055,-.02),(.11,-.075),(.18,-.085),(.235,-.055)]),.010,g,7,10);tube(q([(.215,.035),(.27,.070),(.33,.050),(.345,.010),(.315,-.005)]),.010,g,7,10)
        for a,b in((.12,.055),(.18,-.085),(.33,.050)): solid(ell((s*a,y,.265+b),(.020,.012,.020)),(s*a-.03,y-.02,.24+b),(s*a+.03,y+.02,.295+b),.005,g,'bd',0)
    rp=mat('orp',color=(.60,.21,.235),rough=.55,noise=.25,nscale=10,grime=.5);
    with group() as r0: rose((0,0,0),1.25,g)
    tilt_(r0.objs,90);move(r0.objs,(0,y,.265))
    for y_ in(D/2+.014,): box(.075,.022,.075,(0,y_-.004,.415),g,.008);cyl(.012,.012,(0,y_+.012,.440),BK(),10,axis='y')
    # 뚜껑: 뒤 경첩에서 뒤로 젖혀 열림
    def lid():
        LH=.84;box(W,.05,LH,(0,-.045,0),w,.012);box(W-.13,.012,LH-.13,(0,-.014,.065),mat('omr',color=(.50,.53,.55),rough=.16,metal=.75,noise=.35,nscale=4,grime=.35),.002)
        for x in(-1,1): box(.066,.05,LH,(x*(W/2-.033),.0,0),w,.010);tube([(x*(W/2-.070),.024,.07),(x*(W/2-.070),.024,LH-.07)],.012,g,7);tube([(x*(W/2-.012),.024,.02),(x*(W/2-.012),.024,LH-.02)],.010,g2,7)
        for z in(.0,LH-.066): box(W,.05,.066,(0,.0,z),w,.010)
        for z in(.070,LH-.070): tube([(-W/2+.07,.024,z),(W/2-.07,.024,z)],.012,g,7)
        for z in(.012,LH-.012): tube([(-W/2+.01,.024,z),(W/2-.01,.024,z)],.010,g2,7)
        for sx in(-1,1):
            for z,u in((.07,1),(LH-.07,-1)): tube([(sx*(W/2-.07),.028,z+u*.10),(sx*(W/2-.10),.030,z+u*.055),(sx*(W/2-.085),.030,z+u*.020),(sx*(W/2-.125),.030,z+u*.028),(sx*(W/2-.175),.028,z)],.010,g,7,10)
        for s in(-1,1): tube([(0,.01,LH+.060),(s*.060,.01,LH+.075),(s*.125,.01,LH+.045),(s*.150,.01,LH+.005),(s*.115,.01,LH-.005),(s*.10,.01,LH+.025)],.014,g,8,12);tube([(s*.15,.01,LH+.01),(s*.22,.01,LH+.032),(s*.29,.01,LH+.004)],.011,g,7,10)
        solid(ell((0,.012,LH+.060),(.040,.026,.044)),(-.05,-.02,LH),(.05,.05,LH+.12),.007,g,'cr',1)
    with group() as L: lid()
    tilt_(L.objs,-11);move(L.objs,(0,-D/2+.030,.455))
    for x in(-.28,.28): cyl(.016,.11,(x-.055,-D/2-.004,.455),g,12,axis='x')
    # 황금 원판
    lathe([(.0,.0),(.235,.0),(.245,.012),(.240,.030),(.215,.036),(.205,.052),(.0,.056)],(0,.04,.17),g,48)
    [solid(ell((.205*math.cos(a),.04+.205*math.sin(a),.216),(.010,.010,.010)),(.205*math.cos(a)-.015,.025+.205*math.sin(a),.20),(.205*math.cos(a)+.015,.055+.205*math.sin(a),.23),.004,g,'pb',0) for a in np.linspace(0,6.283,24,endpoint=False)]
    with group() as B: dancer()
    move(B.objs,(0,0,0),turn,1.26);move(B.objs,(0,.04,.224))
    # 리본과 장미: 앞 오른쪽 모서리
    with group() as R:
        rose((0,0,0),1.9,rp)
        lf=mat('olf',color=(.10,.135,.065),rough=.7,noise=.3)
        for a in(.3,2.2,4.2): grid(lambda u,v,a=a:((.05+.10*u)*math.cos(a)-(v-.5)*.055*math.sin(math.pi*u)*math.sin(a),(.05+.10*u)*math.sin(a)+(v-.5)*.055*math.sin(math.pi*u)*math.cos(a),-.004+.018*math.sin(u*3)),9,5,lf,.005,'leaf')
    move(R.objs,(W/2-.10,D/2-.03,.475))
    for dx,ln,ph in((-.045,.24,0),(.035,.19,1.3)): grid(lambda u,v:(W/2-.10+dx+(v-.5)*.062+.012*math.sin(u*7+ph),D/2+.016+.010*math.sin(u*6+ph)+.02*u*0,.475-ln*u-(.030*abs(v-.5)*2 if u>.98 else 0)),16,5,rp,.005,'rib')
def tilt_(os,deg):
    """x 축을 중심으로 기울임(+ = 위가 앞으로)"""
    M=Matrix.Rotation(math.radians(deg),4,'X')
    for o in os:o.matrix_world=M@o.matrix_world
def dancer():
    """한 발끝으로 선 발레리나. 앞 = +y. 발끝 z=0, 키 .80(든 팔까지)"""
    sk=mat('dsk',color=(.62,.47,.40),rough=.38,noise=.12,nscale=6,grime=.45);hr=mat('dhr',color=(.050,.026,.020),rough=.45,noise=.3,nscale=20);bd=mat('dbd',color=(.52,.185,.215),rough=.55,noise=.25,nscale=12,grime=.5,edge=.25);ti=mat('dti',color=(.60,.52,.49),rough=.5,noise=.12,grime=.45);sh=mat('dsh',color=(.52,.20,.225),rough=.4);tu=mat('dtu',color=(.63,.30,.315),rough=.8,noise=.2,nscale=16,grime=.5);g=GD('dg')
    hip=.350
    # 선 다리(발끝)와 접은 다리
    leg=cap((0,0,.012),(0,.006,.055),.008,.015).u(cap((0,.006,.055),(.002,.0,.100),.015,.014),.01).u(cap((.002,0,.100),(.004,-.004,.150),.015,.021),.012).u(cap((.004,-.004,.150),(.006,.004,.215),.021,.020),.014).u(cap((.006,.004,.215),(.018,.0,hip),.021,.031),.016)
    solid(leg,(-.05,-.05,-.005),(.07,.05,hip+.04),.0045,ti,'leg',2)
    l2=cap((-.022,.0,hip),(-.125,.050,.285),.031,.021).u(cap((-.125,.050,.285),(-.052,.026,.210),.021,.015),.012).u(cap((-.052,.026,.210),(-.012,.022,.168),.013,.007),.010);solid(l2,(-.17,-.05,.14),(.03,.10,hip+.05),.0045,ti,'leg2',2)
    solid(cap((0,0,.010),(0,.006,.052),.0095,.0175),(-.03,-.03,-.004),(.03,.04,.075),.0035,sh,'shoe',1);solid(cap((-.048,.025,.205),(-.012,.022,.166),.0160,.0085),(-.075,-.005,.15),(.01,.05,.23),.0035,sh,'shoe2',1)
    # 몸통: 허리가 잘록한 보디스
    body=ell((0,0,hip+.015),(.052,.040,.040)).u(cap((0,0,hip+.03),(0,-.002,hip+.085),.034,.032),.02).u(ell((0,.004,hip+.130),(.046,.034,.046)),.02);solid(body,(-.08,-.06,hip-.04),(.08,.07,hip+.152),.0045,bd,'bod',2)
    chest=ell((0,.002,hip+.150),(.048,.032,.030)).u(cap((-.052,-.002,hip+.178),(.052,-.002,hip+.178),.016),.018).u(cap((0,-.002,hip+.18),(0,.002,hip+.225),.014,.0125),.012);solid(chest,(-.09,-.05,hip+.128),(.09,.06,hip+.24),.0040,sk,'ch',2)
    # 머리: 살짝 든 얼굴, 틀어 올린 머리
    hz=hip+.262;solid(ell((0,.004,hz),(.032,.036,.041)).u(ell((0,.016,hz-.020),(.021,.022,.020)),.012),(-.05,-.05,hz-.06),(.05,.06,hz+.06),.0036,sk,'hd',2);solid(cap((0,.036,hz-.002),(0,.043,hz-.010),.0035,.0050),(-.012,.025,hz-.02),(.012,.052,hz+.01),.0025,sk,'ns',1)
    hair=ell((0,-.006,hz+.010),(.0362,.0385,.0405)).cut(ell((0,.036,hz-.014),(.030,.030,.036)),.004).u(ell((0,-.024,hz+.050),(.021,.021,.018)),.006);solid(hair,(-.06,-.07,hz-.05),(.06,.05,hz+.08),.0036,hr,'hr',1);tube([(.034*math.cos(a),-.006+.030*math.sin(a),hz+.034+.006*math.sin(a)) for a in np.linspace(-.3,3.44,14)],.0035,g,6)
    dk=mat('dek',color=(.03,.015,.015),rough=.5);[solid(ell((s*.013,.0385,hz+.002),(.0062,.0030,.0022)),(s*.013-.01,.03,hz-.005),(s*.013+.01,.046,hz+.008),.0016,dk,'ey',0) for s in(-1,1)];solid(ell((0,.0375,hz-.021),(.0065,.0035,.0026)),(-.01,.03,hz-.027),(.01,.045,hz-.015),.0016,mat('dlp',color=(.42,.07,.08),rough=.4),'lp',0)
    # 두 팔: 머리 위로 둥글게
    for s in(-1,1):
        A=[(s*.056,-.002,hip+.178),(s*.104,.012,hip+.262),(s*.082,.024,hip+.352),(s*.030,.030,hip+.405),(s*.010,.031,hip+.415)];R=(.0150,.0118,.0092,.0070,.0050);f=cap(A[0],A[1],R[0],R[1])
        for i in range(1,4): f=f.u(cap(A[i],A[i+1],R[i],R[i+1]),.010)
        solid(f,(min(0,s*.13)-.01,-.03,hip+.15),(max(0,s*.13)+.01,.06,hip+.44),.0040,sk,'arm',2)
    # 튀튀: 주름 잡힌 얇은 천 세 겹
    for q,(r1,z0,dz,n,ph) in enumerate(((.185,.385,-.034,30,0),(.200,.377,-.052,34,1.1),(.176,.368,-.066,28,2.3))):
        def f(u,v,r1=r1,z0=z0,dz=dz,n=n,ph=ph):
            a=u*2*math.pi;r=.036+(r1-.036)*v*(1+.045*v*math.sin(n*a*.5+ph));return(r*math.cos(a),r*math.sin(a),z0+dz*v**1.6+.0135*v**1.2*math.sin(n*a+ph)+.008*v*math.sin(5*a+ph))
        grid(f,300,12,tu,.0035,'tutu')
    ring(.039,hip+.040,.0060,g)
    for a in np.linspace(0,6.283,9)[:-1]: solid(ell((.044*math.cos(a),.036*math.sin(a),hip+.150),(.006,.006,.006)),(.044*math.cos(a)-.01,.036*math.sin(a)-.01,hip+.14),(.044*math.cos(a)+.01,.036*math.sin(a)+.01,hip+.16),.003,g,'bj',0)
def table():
    """쉼터의 나무 탁자와 의자(예전 그림과 같은 짜임)"""
    w=mat('tw',color=(.150,.062,.032),rough=.46,noise=.55,nscale=4.5,grime=.65,edge=.45,cls=None);w2=mat('tw2',color=(.105,.044,.024),rough=.55,noise=.5,nscale=5,grime=.7,edge=.4);W,D,Z=1.70,1.06,.76
    n=5
    for i in range(n): box(W-.006,D/n-.008,.050,(0,-D/2+D/n*(i+.5),Z),w,.006)
    for y in(-1,1): box(W+.02,.045,.066,(0,y*(D/2+.012),Z-.010),w,.010)
    for s in(-1,1): box(.045,D+.06,.066,(s*(W/2+.010),0,Z-.010),w,.010)
    for y in(-1,1): box(W-.20,.035,.12,(0,y*(D/2-.09),Z-.12),w2,.006)
    for s in(-1,1): box(.035,D-.18,.12,(s*(W/2-.10),0,Z-.12),w2,.006)
    for sx in(-1,1):
        for sy in(-1,1):
            x,y=sx*(W/2-.10),sy*(D/2-.09);box(.095,.095,.20,(x,y,Z-.20),w,.010);lathe([(.046,.0),(.050,.05),(.036,.08),(.040,.12),(.050,.30),(.046,.44),(.034,.48),(.050,.52),(.046,.56)],(x,y,0),w,18)
    for sx in(-1,1): box(.05,D-.24,.05,(sx*(W/2-.10),0,.14),w2,.008)
    box(W-.26,.05,.05,(0,0,.145),w2,.008)
def tchair():
    w=mat('tc',color=(.135,.056,.030),rough=.48,noise=.5,nscale=5,grime=.65,edge=.45);box(.46,.44,.045,(0,0,.45),w,.014)
    for x in(-.19,.19): box(.045,.045,.45,(x,.17,0),w,.008);tube([(x,-.18,0),(x,-.185,.45),(x*.98,-.235,.98)],.024,w,10,8);box(.03,.32,.03,(x,0,.20),w,.006)
    box(.36,.03,.03,(0,.17,.24),w,.006)
    for z,h in((.93,.09),(.56,.05)): box(.40,.030,h,(0,-.196-(z-.45)*.088,z-.02),w,.010)
    for x in(-.11,-.037,.037,.11): tube([(x,-.202,.58),(x,-.232,.93)],.012,w,8)
YAW=38;N=16
J=JOBS={}
def tower(i): move(grp(lambda:orgel(i*360/N)),(0,0,0),-YAW+0)
def desk_(i):
    move(grp(table),(0,0,0),0);move(grp(tchair),(-.62,.86,0),188)
    with group() as g: orgel(i*360/8)
    move(g.objs,(0,0,0),-YAW,.46);move(g.objs,(.30,-.16,.815))
def shot(names,out,k,ss,sm):
    import iso,paint,os;os.makedirs(out,exist_ok=True);bb={}
    for kind in('orgel','table'):
        L=[i for q,i in names if q==kind]
        if not L: continue
        fn=tower if kind=='orgel' else desk_;B=None;B0=iso.__dict__.setdefault('_b0',iso.bounds)
        for i in L:
            reset();light();fn(i)
            if B is None:
                if kind=='orgel' or True:
                    lo,hi,u,v=B0(iso.objs());B=([float(q) for q in lo],[float(q) for q in hi],[float(u[0])-.02,float(u[1])+.02],[float(v[0])-.02,float(v[1])+.02])
            iso.bounds=lambda o:B;n='%s_%02d'%(kind,i);iso.shoot(n,k=k[kind],ss=ss,samples=sm,out=out);im,m,_=paint.finish(n,src=out,dst=out,line=.55);os.remove(f'{out}/{n}.exr');print('OK',n,m['w'],m['h'],m['ox'],m['oy'],flush=True)
if __name__=='__main__':
    a=sys.argv;I,O=int(os.environ.get('I',0)),int(os.environ.get('OF',1));shot([(a[1],i) for i in range(int(a[2]),int(a[3])) if i%O==I],a[4],{'orgel':float(a[5]),'table':float(a[5])},2,int(a[6]))
