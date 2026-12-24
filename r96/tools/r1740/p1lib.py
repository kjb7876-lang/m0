# 1부(마지막 수호자 EGO) 공용 부품: 5부 공방 + 가면·날개·손·해골·수호자 갑옷과 문장·뿌리
from p5lib import *
from k2 import pic
from lib17 import art,main
KO='/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
def ball(c,r,m,step=.012):
    r=(r,)*3 if isinstance(r,(int,float)) else r;return solid(ell(c,r),tuple(v-q-.03 for v,q in zip(c,r)),tuple(v+q+.03 for v,q in zip(c,r)),max(step,min(r)*.16),m)
def stone(c=(.36,.37,.40),n=None): return M(n or 'st%d%d'%(int(c[0]*999),int(c[2]*999)),c,.93,0,.48,4,1.0,.75)
def marble(c=(.60,.585,.55),n='mbl'): return M(n,c,.42,0,.22,3,.7,.55)
def obsid(c=(.060,.056,.068),n='obs'): return M(n,c,.40,.15,.35,4,.6,.75)
def gold(c=(.62,.46,.20),n='gld'): return M(n,c,.34,.85,.2,7,.6,.5)
def porc(c=(.70,.69,.65),n='prc'): return M(n,c,.32,0,.14,5,.45,.35)
def wod(c=(.25,.15,.095),n=None): return M(n or 'wd%d'%int(c[0]*999),c,.70,0,.50,11,.9,.55)
def rust(c=(.28,.15,.085),n='rst'): return M(n,c,.92,.1,.6,9,1.0,.6)
def tiler(c=(.60,.64,.63),n='tlr'): return M(n,c,.42,0,.16,6,.6,.35)
def ember(n='emb',e=1.2,c=(1,.42,.14)): return glow(n,c,e)
def ash(c=(.27,.26,.25),n='ash'): return M(n,c,.97,0,.5,9,.7,.4)
def soil(c=(.115,.092,.080),n='sol'): return M(n,c,.96,0,.65,8,1.0,.45)
def bone(c=(.56,.51,.42),n='bon'): return M(n,c,.72,0,.35,7,.85,.5)
def brk(c=(.085,.068,.075),n='brk'): return M(n,c,.86,0,.62,9,1.0,.9)        # 악마화 나무의 검은 껍질
def ko(s,size,at,m,rot=(90,0,0),e=.004): return text(s,size,at,m,rot,e,KO)
def T_(x=0,y=0,z=0): return Matrix.Translation((x,y,z))
def R_(d,a): return Matrix.Rotation(math.radians(d),4,a)
def bolts(P,m,r=.022): [ball(p,r,m,.007) for p in P]
def limb(P,r0,r1,m,seg=9,n=6): return tube(P,r0,m,seg,n,r_end=r1)
def half(c,wig=.0,ph=0,side=1,ax=0):
    """톱니처럼 갈라진 금을 따라 나눈 반쪽"""
    return F(lambda p:side*(p[:,ax]-c-wig*(np.abs(((p[:,2]*7+ph)%2)-1)-.5)))
from kit import F
def maskf(s=1.0,mouth=.0,open_=.018,eye=.026,frown=0,back=.17):
    """얼굴 가면의 거리장(앞 +y, 가운데가 원점, 폭 .60 높이 .84 를 s 배)"""
    k=s;B=ell((0,0,0),(.30*k,.20*k,.42*k)).u(ell((0,.13*k,-.27*k),(.12*k,.075*k,.12*k)),.06*k).u(cap((0,.185*k,.09*k),(0,.235*k,-.06*k),.026*k,.042*k),.035*k)
    for q in(-1,1):B=B.u(cap((q*.045*k,.20*k,.115*k),(q*.19*k,.145*k,.135*k),.020*k,.014*k),.03*k).u(ell((q*.15*k,.115*k,-.07*k),(.075*k,.06*k,.06*k)),.05*k)
    B=B.cut(ell((0,-.10*k,0),(.262*k,back*k,.38*k)))
    for q in(-1,1):B=B.cut(ell((q*.118*k,.17*k,.055*k+0),(.070*k,.14*k,eye*k)),.010*k)
    B=B.cut(F(lambda p:np.maximum(np.abs(p[:,2]+.215*k-mouth*k*6*(p[:,0]/k)**2)-open_*k*np.clip(1-(p[:,0]/(.125*k))**2,0,1),np.abs(p[:,1]-.17*k)-.14*k)))
    return B
def mask(at,s,m,rot=0,tilt=(0,0),step=None,cut=None,dark=1,**k):
    """가면 하나: cut 으로 깨진 자리를 덜어낸다"""
    f=maskf(s,**k);f=f.cut(cut) if cut else f
    with group() as g:
        solid(f,(-.36*s,-.24*s,-.48*s),(.36*s,.34*s,.48*s),step or .020*s+.002,m)
        if dark:ell_=ell((0,-.055*s,0),(.245*s,.10*s,.36*s));solid(ell_.cut(cut) if cut else ell_,(-.30*s,-.2*s,-.42*s),(.30*s,.1*s,.42*s),.03*s+.003,ink('mk',(.012,.010,.014)))
    xf(g.objs,T_(*at)@R_(rot,'Z')@R_(tilt[0],'X')@R_(tilt[1],'Y'));return g
def plume(P,az,l,m,w=.16,tilt=0,q=None,roll=0):
    """깃 하나: 끝이 둥글고 가운데 깃대가 있는 납작한 깃(뿌리에서 +y 로 뻗는다)"""
    n=8;L=[];R=[]
    for i in range(n+1):t=i/n;v=l*w*math.sin(math.pi*min(1,t*.86+.10))**.6;L.append((-v,l*t));R.append((v*.86,l*t))
    with group() as g:prism(L+R[::-1],.014,(0,0,0),m,.003);tube([(0,0,.010),(0,l*.55,.014),(0,l*.97,.008)],.009,q or m,5,r_end=.002)
    xf(g.objs,T_(*P)@R_(az,'Z')@R_(tilt,'X')@R_(roll,'Y'))
def fwing(at,side,s,m,q,dark=None,n=9,lift=0,rot=0,tilt=0,bone_=None):
    """깃털 날개(앞 +y 를 보는 한쪽): 어깨에서 위로 솟았다가 바깥으로 펼쳐진다. dark=(재질, 몇 번째 깃부터)"""
    with group() as g:
        A=[(0,0,0),(side*.20,-.02,.42),(side*.52,-.03,.66),(side*.86,-.02,.60)];limb(A,.070,.030,bone_ or m,9);B=bez(A,8)
        for r,(l0,l1,y,w,e) in enumerate(((.86,.62,-.035,.13,0),(.56,.42,.0,.15,.03),(.32,.24,.035,.18,.06))):
            for i in range(n-r):
                t=(i+.4)/(n-r);p=B[min(len(B)-1,int(t*(len(B)-1)))];l=l0+(l1-l0)*abs(t-.35)*1.2;a=side*(6+62*t)  # 아래(0도)에서 바깥으로
                mm=m if not dark or i<dark[1] else dark[0]
                with group() as h:
                    k=7;L=[];R=[]
                    for j in range(k+1):u=j/k;v=l*w*math.sin(math.pi*min(1,u*.84+.12))**.6;L.append((-v,-l*u));R.append((v,-l*u))
                    prism(L+R[::-1],.020,(0,0,0),mm,.004,axis='y');tube([(0,.022,-.02),(0,.024,-l*.94)],.007,q,4,r_end=.002)
                xf(h.objs,T_(p[0],p[1]+y,p[2]+e)@R_(-a,'Y')@R_(4*(i%2),'Z'))
    xf(g.objs,T_(*at)@R_(rot,'Z')@R_(tilt,'X')@Matrix.Scale(s,4));return g
def hand(at,rot,s,m,h=.55,curl=.35,lean=(0,0),seed=1,sleeve=None,step=.014):
    """땅·물에서 뻗어 오른 손: 팔뚝, 손바닥, 벌린 손가락 다섯"""
    rs=random.Random(seed);W=(lean[0]*h,lean[1]*h,h);f=cap((0,0,-.05),(W[0]*.55,W[1]*.55,h*.55),.075,.060).u(cap((W[0]*.55,W[1]*.55,h*.55),W,.060,.046),.03)
    c=(W[0]+lean[0]*.10,W[1]+lean[1]*.10,h+.10);f=f.u(ell(c,(.092,.045,.105)),.05)
    for i in range(4):
        x=-.072+.048*i;l=(.17,.205,.195,.15)[i]*rs.uniform(.92,1.06);a=(c[0]+x,c[1],c[2]+.075);b=(c[0]+x*1.35,c[1]+.035+curl*.05,c[2]+.075+l*.55);d=(c[0]+x*1.45,c[1]+.035+curl*.20,c[2]+.075+l*(.95-curl*.40));f=f.u(cap(a,b,.024,.021),.016).u(cap(b,d,.021,.013),.010)
    f=f.u(cap((c[0]+.075,c[1]+.01,c[2]-.03),(c[0]+.155,c[1]+.05,c[2]+.06),.026,.022),.025).u(cap((c[0]+.155,c[1]+.05,c[2]+.06),(c[0]+.165,c[1]+.09,c[2]+.13),.022,.014),.010)
    r=max(abs(lean[0]),abs(lean[1]))*h
    with group() as g:
        solid(f,(-.30-r,-.24-r,-.04),(.34+r,.36+r,h+.50),step,m)
        if sleeve:solid(cone(-.04,h*.50,.115,.090,0,0,1,1,.018,7,seed=seed,bend=(0,0)).cut(ell((W[0]*.6,W[1]*.6,h*.55),(.08,.08,.10))),(-.2,-.2,-.05),(.2,.2,h*.55),.014,sleeve)
    move(g.objs,at,rot,s);return g
def skull(at,s,m,rot=0,horn=None,hl=.5):
    with group() as g:
        f=ell((0,-.02,.06),(.115,.135,.115)).u(ell((0,.075,-.055),(.075,.065,.070)),.05)
        for q in(-1,1):f=f.cut(ell((q*.047,.115,.030),(.034,.05,.032)),.012)
        f=f.cut(ell((0,.145,-.022),(.014,.04,.026)),.008);solid(f,(-.16,-.20,-.16),(.16,.18,.21),.012,m)
        [box(.016,.014,.032,(-.036+.018*i,.128,-.115),m,.004) for i in range(5)]
        if horn:[limb([(q*.09,-.02,.12),(q*(.10+hl*.36),-.05,.22),(q*(.08+hl*.62),.02,.24+hl*.40)],.046,.008,horn,9) for q in(-1,1)]
    move(g.objs,at,rot,s);return g
def crest(at,R,m,rot=0,t=.018,ax='y'):
    """수호자의 문장: 고리 안의 곧은 빛줄기와 두 날개(결전의 날과 되살아난 밤에 같은 문장이 나온다)"""
    with group() as g:
        ring((0,0,0),R,m,t,'y',34);prism([(-R*.07,-R*.80),(0,-R*.95),(R*.07,-R*.80),(R*.055,R*.50),(0,R*.92),(-R*.055,R*.50)],t*1.6,(0,-t*.8,0),m,.003,axis='y')
        for q in(-1,1):
            for k in range(3):a=math.radians(28+24*k);tube([(q*R*.08,0,-R*.30+R*.20*k),(q*R*.42*math.cos(a)*1.3,0,-R*.18+R*.24*k+R*.12*math.sin(a)),(q*R*.80*math.cos(a*.8),0,R*.02+R*.26*k)],t*1.15,m,6,5,r_end=t*.4)
    return move(g.objs,at,rot)
def helm(at,s,m,rot=0,tilt=(0,0),dk=None,horn=None,crest_=None):
    """빈 투구"""
    dk=dk or ink('kd',(.022,.020,.026))
    with group() as g:
        lathe([(.135,-.14),(.150,-.02),(.152,.08),(.130,.18),(.070,.245),(.0001,.262)],(0,0,0),m,26,sx=.92,sy=1.08);box(.20,.03,.022,(0,.148,.055),dk,.003);box(.022,.03,.15,(0,.155,-.10),dk,.003);[box(.012,.02,.05,(x,.158,-.06),dk,.002) for x in(-.07,-.04,.04,.07)];tube([(0,-.155,.02),(0,-.10,.21),(0,.02,.272),(0,.13,.20)],.016,crest_ or m,6,5)
        if horn:[limb([(q*.12,0,.10),(q*.26,-.02,.18),(q*.30,.02,.34)],.034,.006,horn,8) for q in(-1,1)]
    xf(g.objs,T_(*at)@R_(rot,'Z')@R_(tilt[0],'X')@R_(tilt[1],'Y')@Matrix.Scale(s,4));return g
def gsword(at,L,st,br,rot=0,tilt=(0,0),grip=None,w=.052):
    """수호자의 장검: 땅에 꽂힌 채(칼끝이 아래)"""
    with group() as g:
        prism([(-w*.8,-.10),(w*.8,-.10),(w,L),(-w,L)],.030,(0,-.015,0),st,.009,axis='y');box(.014,.036,L*.9,(0,0,0),ink('fl',(.09,.10,.13)),.002);tube([(-.22,0,L+.01),(0,0,L+.035),(.22,0,L+.01)],.026,br,8,5);cyl(.024,.24,(0,0,L+.04),grip or cloth('gp',(.13,.10,.12)),10);ball((0,0,L+.32),.042,br,.009)
    xf(g.objs,T_(*at)@R_(rot,'Z')@R_(tilt[0],'X')@R_(tilt[1],'Y'));return g
def shieldg(at,s,m,rim,cr,rot=0,tilt=(0,0),broken=False):
    """수호자의 방패: 뾰족한 방패에 문장"""
    P=[(-.34,.34),(-.18,.40),(0,.42),(.18,.40),(.34,.34),(.35,.02),(.24,-.30),(0,-.54),(-.24,-.30),(-.35,.02)]
    if broken:P=[(-.34,.34),(-.18,.40),(.02,.42),(.10,.22),(.04,.10),(.16,-.02),(.10,-.20),(.20,-.34),(0,-.54),(-.24,-.30),(-.35,.02)]
    with group() as g:prism(P,.045,(0,-.022,0),m,.010,axis='y');tube([(x,.024,z) for x,z in P+[P[0]]],.020,rim,6);crest((0,.034,-.03),.21,cr,t=.012)
    xf(g.objs,T_(*at)@R_(rot,'Z')@R_(tilt[0],'X')@R_(tilt[1],'Y')@Matrix.Scale(s,4));return g
def blackroot(P,r,r1,seed=1,m=None,twist=5,k=9):
    """비틀린 검은 뿌리 한 줄기: 굵은 줄기 둘레를 가는 가닥이 감는다"""
    m=m or brk();m2=brk((.135,.098,.105),'brk2');B=np.array(bez(P,k));n=len(B);rs=random.Random(seed);t=np.linspace(0,1,n);T=np.gradient(B,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];U=np.cross(T,np.array((.21,.13,.97)));U/=np.linalg.norm(U,axis=1)[:,None];V=np.cross(T,U);R=r1+(r-r1)*(1-t)**.85
    tube([tuple(q) for q in B[::2]]+[tuple(B[-1])],r*.88,m,10,0,r_end=r1*.8)
    for s in range(twist):
        a0=6.283*s/twist+rs.uniform(-.3,.3);tw=rs.uniform(1.0,1.8)*6.283;Q=[tuple(B[i]+R[i]*.80*(math.cos(a0+tw*t[i])*U[i]+math.sin(a0+tw*t[i])*V[i])) for i in range(0,n,2)];tube(Q,r*rs.uniform(.26,.38),(m2,m)[s%2],7,0,r_end=max(.005,r1*.4))
    return B,R
def twigs(B,R,seed,n,l=(.2,.45),up=.5,m=None):
    """잔가지: 줄기에서 갈라져 위·바깥으로"""
    m=m or brk((.135,.098,.105),'brk2');rs=random.Random(seed)
    for _ in range(n):
        i=int(len(B)*rs.uniform(.35,.97));b=B[i];a=rs.uniform(0,6.283);L=rs.uniform(*l);d=np.array((math.cos(a),math.sin(a)*.7,rs.uniform(-.1,1)*up));e=b+d*L;f=e+np.array((d[1],-d[0],up*.4))*L*.45;tube([tuple(b),tuple(b+d*L*.5+(0,0,.03)),tuple(e)],min(.030,R[i]*.5),m,6,4,r_end=.007);tube([tuple(b+d*L*.55),tuple(f)],.012,m,5,3,r_end=.004)
def mound(x,y,rx,ry,h,m,seed=1,p=1.6,z=0,k=.03): return solid(F(lambda q:(lambda a,d:(q[:,2]-z)-h*np.clip(1-d**p,-1,1)-k*np.sin(9*q[:,0]+seed)*np.cos(8*q[:,1]+seed*2)*np.clip(1-d,0,1)*1.5-.012*np.sin(23*q[:,0]+17*q[:,1]))(np.arctan2(q[:,1]-y,q[:,0]-x),np.hypot((q[:,0]-x)/(rx*(1+.08*np.sin(3*np.arctan2(q[:,1]-y,q[:,0]-x)+seed))),(q[:,1]-y)/(ry*(1+.07*np.cos(4*np.arctan2(q[:,1]-y,q[:,0]-x)+seed))))) *.55).cut(F(lambda q:z-q[:,2])),(x-rx*1.12,y-ry*1.12,z-.02),(x+rx*1.12,y+ry*1.12,z+h+.10),.028,m)
def bed(at=(0,0,0),rot=0,sh=None,bl=None,L=1.76,rail=True):
    """병원 침대"""
    w=tiler((.58,.61,.62),'bdw');s=steel((.48,.51,.54),.3);k=ink();sh=sh or cloth('sht',(.62,.66,.67),noise=.2,ns=9,grime=.4);bl=bl or cloth('blk',(.25,.38,.40),noise=.3,ns=9,grime=.5)
    with group() as g:
        a=L/2-.09;box(L,.66,.05,(0,0,.42),w,.012);[tube([(x,y,.42),(x,y,.12)],.022,s,8) for x in(-a,a) for y in(-.27,.27)];[cyl(.075,.05,(x,y-.025,.075),k,16,axis='y') for x in(-a,a) for y in(-.27,.27)];cushion(.02,0,.47,L-.08,.62,.15,sh);cushion(-a+.18,0,.60,.36,.48,.13,sh)
        for x,h in((-L/2-.02,1.04),(L/2+.02,.82)):tube([(x,-.31,.40),(x,-.31,h),(x,.31,h),(x,.31,.40)],.024,s,8,4);[tube([(x,y,.46),(x,y,h)],.012,s,6) for y in(-.15,0,.15)]
        drape(.05,L/2-.06,-.33,.33,.635,bl,(.05,.05,.28,.28),.03,14,12,4,.012)
    return move(g.objs,at,rot)
def ivp(x,y,h=1.7,m=None,c=(.95,.80,.42),e=.9,k=1):
    """링거대: 다섯 발, 갈고리, 약주머니"""
    s=m or steel((.50,.53,.56),.3);[tube([(x,y,.10),(x+.20*math.cos(a),y+.20*math.sin(a),.03)],.014,s,6) for a in np.linspace(0,6.283,6)[:-1]];tube([(x,y,.08),(x,y,h)],.016,s,8);tube([(x-.13,y,h-.02),(x,y,h+.03),(x+.13,y,h-.02)],.011,s,6,3)
    for q in((-1,1)[:k]):solid(rbox((x+q*.13,y,h-.20),(.062,.026,.115),.02),(x+q*.13-.08,y-.05,h-.34),(x+q*.13+.08,y+.05,h-.06),.010,glow('iv%d'%int(c[2]*99),c,e))
def vial(x,y,z,h=.10,m=None,cap_=None,r=.026,tilt=None):
    m=m or glow('vl',(.86,.92,.95),.8);c=cap_ or steel((.55,.56,.58),.3)
    with group() as g:cyl(r,h*.70,(0,0,0),m,12,b=.004);cyl(r*.62,h*.12,(0,0,h*.70),m,10);cyl(r*.80,h*.18,(0,0,h*.80),c,12)
    xf(g.objs,T_(x,y,z)@(R_(tilt[0],'X')@R_(tilt[1],'Y') if tilt else Matrix.Identity(4)))
def hooded(at,rot=0,s=1.0,c=None,c2=None,fc=None,lean=.12,tilt=0,arms='hug'):
    """두건을 눌러쓰고 주저앉은 사람(얼굴은 그늘 속)"""
    c=c or cloth('hd',(.20,.21,.24),noise=.4);c2=c2 or cloth('hd2',(.13,.13,.15),noise=.4);d=ink('fc',(.012,.011,.014))
    with group() as g:
        solid(ell((0,-.02,.13),(.24,.22,.15)).u(cap((-.11,.05,.15),(-.13,.34,.42),.085,.070),.05).u(cap((.11,.05,.15),(.13,.34,.42),.085,.070),.05).u(cap((-.13,.34,.42),(-.14,.42,.07),.070,.055),.03).u(cap((.13,.34,.42),(.14,.42,.07),.070,.055),.03).u(ell((-.14,.50,.055),(.06,.11,.055)),.02).u(ell((.14,.50,.055),(.06,.11,.055)),.02),(-.34,-.34,-.02),(.34,.68,.58),.015,c2)
        f=ell((0,-.05+lean*.35,.45),(.195,.155,.26))
        A=(((-.18,.0,.60),(-.25,.20,.42),(-.04,.44,.40)),((.18,.0,.60),(.25,.20,.42),(.04,.44,.36))) if arms=='hug' else (((-.18,.0,.60),(-.28,.06,.34),(-.34,.24,.10)),((.18,.0,.60),(.28,.22,.42),(.30,.50,.40)))
        for a,b,e in A:f=f.u(cap(a,b,.080,.064),.04).u(cap(b,e,.064,.048),.02)
        solid(f.disp(lambda p:.008*np.sin(26*p[:,2]+14*p[:,0])),(-.42,-.30,.05),(.42,.60,.78),.014,c);X=(tilt,.04+lean*.75,.80);H=ell(X,(.142,.150,.165)).u(ell((X[0],X[1]-.09,X[2]-.10),(.13,.10,.12)),.05).cut(ell((X[0],X[1]+.13,X[2]-.035),(.088,.10,.112)),.015);solid(H,tuple(v-.27 for v in X),tuple(v+.24 for v in X),.012,c);ball((X[0],X[1]+.035,X[2]-.03),(.085,.075,.10),fc or d)
        [ball(e,.044,M('hsk',(.40,.33,.29),.8,0,.2,8,.4,.1)) for _,_,e in A]
    return move(g.objs,at,rot,s)

def leafon(o,n,l=(.09,.13),mats=None,seed=1,hang=.35,w=.42,stand=.55):
    """물체 겉면에 잎을 한 장씩 심는다: 잎맥에서 접힌 마름모꼴, 위를 보는 잎일수록 밝은 재질. 음영은 덩어리 바깥을 향한 법선으로 부드럽게"""
    rs=np.random.RandomState(seed);me=o.data;k=len(me.polygons);A=np.empty(k);me.polygons.foreach_get('area',A);C=np.empty(k*3);me.polygons.foreach_get('center',C);C=C.reshape(-1,3);N=np.empty(k*3);me.polygons.foreach_get('normal',N);N=N.reshape(-1,3)
    I=rs.choice(k,n,p=A/A.sum());V=[];Fc=[];Q=[];mi=[]
    for q,i in enumerate(I):
        nn=N[i];t=rs.normal(size=3);t-=nn*(t@nn);t/=np.linalg.norm(t)+1e-9;d=t+nn*rs.uniform(.1,stand)*1.4+np.array((0,0,-hang*rs.uniform(.3,1.2)));d/=np.linalg.norm(d);b=np.cross(d,nn);b/=np.linalg.norm(b)+1e-9;u=np.cross(b,d);L=rs.uniform(*l);W=L*w*rs.uniform(.8,1.15);p=C[i]+nn*rs.uniform(-.01,.05)*L/.1
        V+=[p,p+d*L*.42+b*W+u*W*.35,p+d*L+u*(-.12*L),p+d*L*.42-b*W+u*W*.35];j=q*4;Fc+=[(j,j+1,j+2),(j,j+2,j+3)];m_=nn*.75+u*.35+np.array((0,0,.12));m_/=np.linalg.norm(m_);Q+=[m_]*4
        h=nn[2]*.6+rs.normal()*.45;c=0 if h<-.15 else 1 if h<.45 or len(mats)<3 else 2;mi+=[min(c,len(mats)-1)]*2
    g=bpy.data.meshes.new('leaf');g.from_pydata([tuple(v) for v in V],[],Fc);[g.materials.append(m) for m in mats];g.polygons.foreach_set('material_index',mi);g.polygons.foreach_set('use_smooth',[True]*len(Fc));g.update()
    try:g.normals_split_custom_set_from_vertices([tuple(v) for v in Q])
    except Exception as e:print('normals',e)
    return link(bpy.data.objects.new('leaf',g))
def crown(E,n,l,mats,core,seed=1,hang=.35,step=.035,w=.42,wob=.05):
    """잎무리: 타원 덩어리마다 어두운 속을 채우고 겉에 잎을 심는다"""
    for k,(c,r) in enumerate(E):
        o=solid(ell(c,tuple(v*.86 for v in r)).disp(lambda p,k=k:wob*np.sin(11*p[:,0]+k*2.3)*np.cos(10*p[:,1]+k)+wob*.7*np.sin(13*p[:,2]+7*p[:,0]+k)),tuple(a-b*1.25-.05 for a,b in zip(c,r)),tuple(a+b*1.25+.05 for a,b in zip(c,r)),step,core);v=r[0]*r[1]+r[1]*r[2]+r[0]*r[2];leafon(o,int(n*v),l,mats,seed+k,hang,w)
