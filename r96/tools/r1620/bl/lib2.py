# R1620 공용 조형물 2: 잘린 나무·문턱과 유품·병상·캡슐·창문·책상·등. 앞 = +y(왼쪽 아래), rot=-90 이면 앞 = +x
from lib1 import *
from kit import _mesh
def C(n,c,r=.7,**k): return mat(n,color=c,rough=r,noise=k.pop('noise',.35),nscale=k.pop('nscale',7),grime=k.pop('grime',.55),**k)
def GLOW(n,c,e=2.0): return mat(n,color=tuple(min(1,q) for q in c),rough=.4,emit=(*c,e))
def ring(r,z,w,m,at=(0,0),n=40,flat=None): return tube([(at[0]+r*math.cos(a),at[1]+r*math.sin(a),z) for a in np.linspace(0,2*math.pi,n+1)],w,m,8,flat=flat)
def disc(r,z,m,h=.02,at=(0,0),seg=40): return cyl(r,h,(at[0],at[1],z),m,seg)
def vcyl(r,h,at,m,axis='y',seg=28,r2=None): return cyl(r,h,at,m,seg,r2=r2,axis=axis)
def paperq(w,h,at,m,rot=0,lean=0,curl=.02):
    """세운(lean 도 뒤로 기운) 종이 한 장, 앞 +y"""
    with group() as g: grid(lambda u,v:((u-.5)*w,curl*math.sin(u*3.1)*math.sin(v*3.1),v*h),10,10,m,.006,'paper')
    R=Matrix.Rotation(math.radians(lean),4,'X')
    for o in g.objs:o.matrix_world=R@o.matrix_world
    return move(g.objs,at,rot)
def sheet(at,w=.42,h=.30,rot=0,m=None,curl=.02,seed=0):
    """바닥에 놓인 종이"""
    rs=np.random.RandomState(seed);a,b=rs.uniform(-1,1,2)
    with group() as g: grid(lambda u,v:((u-.5)*w,(v-.5)*h,.008+curl*max(0,(a*(u-.5)+b*(v-.5)))*2.2),7,7,m or C('pg',(.72,.69,.60),.95,noise=.2),.004,'sheet')
    return move(g.objs,at,rot)
def book(at,w=.24,d=.32,h=.06,c=(.20,.08,.06),rot=0,open_=False,tilt=0):
    cv=C('bk%s'%str(c),c,.7);pg=C('bkp',(.62,.56,.44),.95,noise=.2)
    with group() as g:
        if open_:
            box(w*2+.02,d+.02,.014,(0,0,0),cv,.004)
            for s in(-1,1): grid(lambda u,v:(s*(.008+(w-.01)*u),-d/2+d*v,.016+h*.6*math.sin(math.pi*min(1,u*1.05))**.7),12,3,pg,.004,'page')
        else: box(w,d,h,(0,0,0),cv,.006);box(w-.02,d-.02,h-.024,(.014,0,.012),pg,.0)
    if tilt:
        R=Matrix.Rotation(math.radians(tilt),4,'Y')
        for o in g.objs:o.matrix_world=R@o.matrix_world
    return move(g.objs,at,rot)
# ---- 베어진 악마화 나무 --------------------------------------------------------------------------
def cutface(r,m1,m2,at,axis='z',seed=0,n=7,crack=5):
    """잘린 나이테 면"""
    rs=np.random.RandomState(seed)
    with group() as g:
        for i in range(n):
            q=r*(1-i/n);a=np.linspace(0,2*math.pi,44,endpoint=False);w=[q*(1+.05*math.sin(3*t+i*.7)+.03*math.sin(7*t+i)) for t in a];prism([(k*math.cos(t),k*math.sin(t)) for k,t in zip(w,a)],.012+.010*i,(0,0,0),m1 if i%2 else m2,.0)
        for k in range(crack): a=rs.uniform(0,6.28);tube([(0,0,.095),(r*.55*math.cos(a),r*.55*math.sin(a),.07),(r*.96*math.cos(a+.1),r*.96*math.sin(a+.1),.03)],.016,C('crk',(.05,.03,.03)),5)
    if axis=='x': M=Matrix.Rotation(math.radians(90),4,'Y')
    elif axis=='-x': M=Matrix.Rotation(math.radians(-90),4,'Y')
    else: M=Matrix.Identity(4)
    for o in g.objs:o.matrix_world=Matrix.Translation((at[0],-at[1],at[2]))@M@o.matrix_world
def trunk(pts,rad,m,seed=0,seg=120,deep=.055,twist=.32,n=12):
    """늙은 나무 줄기·굵은 뿌리: 세로로 깊게 갈라진 껍질이 천천히 비틀리며 흐른다. deep = 골 깊이(굵기 비율)"""
    rs=np.random.RandomState(seed);P=bez([tuple(p)+(r,) for p,r in zip(pts,rad)],n);N=len(P);v=[];f=[];prev=None;ph=rs.uniform(0,6.28,8);L=0;K=max(7,int(round(rad[0]*13)));kn=[(rs.uniform(.12,.85),rs.uniform(0,6.28),rs.uniform(.05,.13)) for _ in range(5)]
    for i,q in enumerate(P):
        p=q[:3];R=max(q[3],.004);t=P[min(i+1,N-1)][:3]-P[max(i-1,0)][:3];t=t/max(np.linalg.norm(t),1e-9);u=np.array((0,0,1.)) if prev is None else prev;u=u-t*np.dot(u,t)
        if np.linalg.norm(u)<1e-4:u=np.array((1.,0,0))-t*t[0]
        u=u/np.linalg.norm(u);prev=u;w=np.cross(t,u);w0=i/(N-1);L+=0 if i==0 else np.linalg.norm(p-P[i-1][:3]);a=2*math.pi*np.arange(seg)/seg;tw=a+L*twist
        x=K*tw+1.1*np.sin(L*2.3+2*a+ph[0])+.8*np.sin(L*4.7+3*a+ph[1]);s1=np.abs(np.sin(x/2+ph[2]));x2=K*1.9*tw+1.3*np.sin(L*5.1+4*a+ph[3]);s2=np.abs(np.sin(x2/2+ph[4]))                # 갈라진 골 두 겹
        g=deep*(1.15*s1**.55-.75)+deep*.42*(s2**.6-.6)+deep*.9*np.sin(3*a+L*.9+ph[5])+deep*.6*np.sin(2*a-L*1.6+ph[6]);b=sum(h*np.exp(-((w0-c)/.05)**2-(np.arctan2(np.sin(a-an),np.cos(a-an))/.55)**2) for c,an,h in kn);rr=R*(1+g+b)
        v+=[tuple(p+u*math.cos(A)*r+w*math.sin(A)*r) for A,r in zip(a,rr)]
    for i in range(N-1):
        for k in range(seg): j=(k+1)%seg;f.append((i*seg+k,i*seg+j,(i+1)*seg+j,(i+1)*seg+k))
    f.append(tuple(range(seg-1,-1,-1)));f.append(tuple((N-1)*seg+k for k in range(seg)));return _mesh('trunk',v,f,m,True)
def creeper(p,a,L,r,m,seed,forks=2,z=.06):
    """땅을 움켜쥐고 기는 뿌리: 구불거리며 가늘어지다 잔뿌리로 갈라져 흙 속으로 들어간다(뿔처럼 뾰족한 끝이 없다)"""
    rs=np.random.RandomState(seed);c,s=math.cos(a),math.sin(a);n=(-s,c);B=rs.uniform(.10,.20)*L*(1 if seed%2 else -1);Q=[]
    for t in(0,.22,.45,.68,.86,1.0): o=B*math.sin(t*5.2+seed)*(.2+t)*.8;Q.append((p[0]+c*L*t+n[0]*o,p[1]+s*L*t+n[1]*o,p[2]*(1-t)**1.7+z*(1-t)**.5-.05*t+(.05*math.sin(t*9+seed)*(1-t) if 0<t<1 else 0)))
    trunk(Q,[r,r*.74,r*.52,r*.36,r*.24,r*.13],m,seed,seg=max(26,int(r*130)),deep=.10,twist=.8,n=9)
    if forks:
        for k in range(forks): j=2+k%3;d=1 if (k+seed)%2 else -1;creeper((Q[j][0],Q[j][1],max(.02,Q[j][2]*.6)),a+d*rs.uniform(.45,.85),L*rs.uniform(.30,.42),r*(.40,.30,.24)[k%3],m,seed*7+k+1,forks-2 if r>.4 else 0,z*.6)
def stump():
    """성벽보다 높던 나무의 밑동: 나이테가 드러난 잘린 면, 땅을 움켜쥔 굵은 뿌리와 잔뿌리, 앞쪽 뿌리 틈에 비스듬히 기대 놓은 식탁 그림"""
    m=BARK();w1=C('ring1',(.155,.090,.066),.9,nscale=12);w2=C('ring2',(.110,.060,.046),.9,nscale=12);sap=mat('sap',color=(.045,.012,.016),rough=.25,noise=.2)
    trunk([(0,0,-.05),(0,0,.35),(0,0,.75),(0,0,1.16)],[2.10,1.80,1.66,1.60],m,5,seg=210,deep=.050,twist=.25)
    cutface(1.50,w1,w2,(0,0,1.165),seed=2,n=13,crack=0)
    for k,a in enumerate([-172,-141,-108,-68,-34,-4,24,88,121,152]): creeper((1.28*math.cos(math.radians(a)),1.28*math.sin(math.radians(a)),.52),math.radians(a),(2.7,2.3,2.8,2.2,2.5,2.7,1.7,2.2,2.6,2.5)[k],(.56,.44,.52,.42,.50,.54,.34,.42,.52,.48)[k],m,30+k,3)
    for a,r in((20,1.72),(100,1.75),(-60,1.72),(60,1.78)):
        a=math.radians(a);tube([(r*.93*math.cos(a),r*.93*math.sin(a),1.14),(r*1.02*math.cos(a),r*1.02*math.sin(a),.85),(r*1.10*math.cos(a),r*1.10*math.sin(a),.45)],.05,sap,8,5,r_end=.02)
    # 뿌리 틈(앞 = 화면 아래, +x+y): 어둠 속 문 모양 틈과 그 위에 맞춘 그림
    f=(1/math.sqrt(2),1/math.sqrt(2));pg=C('draw',(.47,.44,.37),.95,noise=.18,grime=.3);ln=C('dl',(.16,.13,.12),.9,noise=0,grime=0);th=mat('wthr',color=(.80,.78,.72),rough=.9)
    with group() as g:
        paperq(1.30,1.02,(0,0,0),pg)
        for q in ([(-.46,.03,.30),(.46,.03,.30)],[(-.40,.03,.30),(-.40,.03,.12)],[(.40,.03,.30),(.40,.03,.12)]): tube(q,.013,ln,6)      # 낮은 식탁
        ring_=[(.085*math.cos(t),.03,.37+.05*math.sin(t)) for t in np.linspace(math.pi,2*math.pi,9)];tube([(p[0]-.2,p[1],p[2]) for p in ring_]+[(-.115,.03,.37)],.011,ln,6);tube([(-.29,.03,.372),(-.11,.03,.372)],.010,ln,6)
        d=[(.06,.036,.32),(.06,.036,.90),(.44,.036,.90),(.44,.036,.32)];tube(d,.017,th,6);solid(ell((.38,.045,.60),(.026,.02,.026)),(.33,.0,.55),(.43,.09,.65),.007,th,'dk',0)
        for z in np.arange(.38,.88,.10): tube([(.035,.040,z),(.085,.044,z+.02)],.010,th,5)
    for o in g.objs:o.matrix_world=Matrix.Rotation(math.radians(21),4,'X')@Matrix.Rotation(math.radians(-8),4,'Y')@o.matrix_world   # 뿌리에 기대어 비스듬히
    move(g.objs,(2.44*f[0],2.44*f[1],.10),-45)
def fallenlog(L=11.0):
    """쓰러진 줄기: 잘린 면이 +x 끝, 가지가 갈라진 쪽이 -x 끝. x 방향으로 눕는다. 껍질은 줄기를 따라 비틀리며 갈라지고 가지 끝은 잔가지로 나뉜다"""
    m=BARK();w1=C('ring1',(.155,.090,.066),.9,nscale=12);w2=C('ring2',(.110,.060,.046),.9,nscale=12)
    trunk([(L/2,0,1.42),(L/2-1.2,0,1.42),(L*.18,.10,1.26),(-L*.12,-.05,1.06),(-L*.36,.08,.84),(-L/2,-.05,.60)],[1.56,1.50,1.34,1.16,.88,.42],m,9,seg=190,deep=.055,twist=-.30,n=12);cutface(1.47,w1,w2,(L/2-.01,0,1.42),'x',4,10,4)
    def bough(p,d,r,sd,lv=0):
        rs=np.random.RandomState(sd);x,y,z=p;dx,dy,dz=d;e=(x+dx,y+dy,max(.08,z+dz));q=(e[0]+dx*.42,e[1]+dy*.30,max(.03,e[2]-.10+.25*dz));trunk([(x,y,z),((x+e[0])/2+rs.uniform(-.08,.08),(y+e[1])/2+.08,(z+e[2])/2+.12),e,q],[r,r*.70,r*.42,r*.10],m,sd,seg=max(24,int(r*150)),deep=.09,twist=.9,n=8)
        if lv<2:
            for k,(t,sg) in enumerate(((.55,1),(.95,-1),(.80,1))[:3-lv]): b=(x+dx*t,y+dy*t,z+(e[2]-z)*t);bough(b,(dx*.42-dy*.30*sg,dy*.42+dx*.30*sg,rs.uniform(-.05,.34)),r*(.40,.34,.28)[k],sd*5+k+1,lv+1)
    for k,(x,y,z,dx,dy,dz,r) in enumerate(((-.8,.75,1.5,-1.0,1.2,.5,.28),(-2.3,-.55,1.55,-1.2,-1.0,.8,.26),(-3.4,.5,1.05,-1.4,1.2,.1,.24),(-4.4,-.30,.9,-1.4,-.9,.35,.22),(1.4,.9,1.9,-.6,.8,.8,.22),(-1.6,.1,1.9,-.9,.2,1.1,.20))): bough((x,y,z),(dx,dy,dz),r,60+k)
def branch(kind=0):
    """바닥에 부러져 흩어진 검은 가지"""
    m=BARK();rs=np.random.RandomState(kind+11);L=(3.4,2.6,2.1)[kind%3];P=[(-L/2,rs.uniform(-.2,.2),.16),(-L*.2,rs.uniform(-.2,.2),.22),(L*.18,rs.uniform(-.2,.2),.15),(L/2,rs.uniform(-.3,.3),.03)];root(P,[.17,.14,.09,.012],m,kind+5,seg=16)
    for t,s in((.30,1),(.50,-1),(.68,1)):
        q=(-L/2+L*t,0,.20);root([q,(q[0]+.35,q[1]+s*.42,.26),(q[0]+.80,q[1]+s*.80,.03)],[.085,.055,.01],m,kind*9+int(t*100),seg=12,n=8)
# ---- 여섯 문턱과 유품 ------------------------------------------------------------------------------
def doll(s=1.0):
    """기워 만든 인형: 단추 눈, 꿰맨 입"""
    c=C('dollc',(.48,.36,.25),.95,nscale=18);d=C('dolld',(.34,.10,.11),.95,nscale=18);bk=mat('dthr',color=(.02,.016,.016),rough=.6)
    with group() as g:
        solid(ell((0,0,.42),(.125,.105,.125)).u(cap((-.10,0,.50),(-.12,0,.56),.035),.02).u(cap((.10,0,.50),(.12,0,.56),.035),.02),(-.2,-.2,.25),(.2,.2,.62),.009,c,'head')
        solid(cap((0,0,.30),(0,0,.16),.085,.115).u(cap((-.09,0,.27),(-.21,.05,.15),.042,.034),.02).u(cap((.09,0,.27),(.21,.05,.15),.042,.034),.02),(-.3,-.2,.0),(.3,.2,.4),.009,d,'body');solid(cap((-.055,.02,.10),(-.09,.22,.05),.048,.040).u(cap((.055,.02,.10),(.09,.22,.05),.048,.040),0),(-.2,-.1,-.01),(.2,.32,.2),.009,c,'legs')
        for x in(-.045,.045): solid(ell((x,.098,.435),(.022,.012,.022)),(x-.04,.06,.39),(x+.04,.13,.48),.005,bk,'eye',0)
        tube([(-.055,.092,.375),(0,.102,.362),(.055,.092,.375)],.006,bk,5,4)
        for x in(-.035,0,.035): tube([(x,.103,.352),(x,.106,.382)],.005,bk,5)
        for z in(.14,.18,.22,.26): tube([(-.02,.112,z),(.02,.112,z+.012)],.005,bk,5)
    return move(g.objs,(0,0,0),0,s)
def keepsake(kind):
    if kind=='doll': return doll(1.35)
    with group() as g:
        if kind=='roll':     # 출석부
            c=C('roll',(.12,.20,.17),.7);pg=C('rp',(.72,.68,.56),.95,noise=.2)
            with group() as h: box(.46,.05,.62,(0,0,0),c,.008);box(.42,.035,.58,(.012,0,.02),pg,.0);box(.30,.012,.12,(0,.030,.40),pg,.004);box(.05,.056,.62,(-.21,0,0),C('rspine',(.05,.09,.08)),.006)
            for o in h.objs:o.matrix_world=Matrix.Translation((0,0,.02))@Matrix.Rotation(math.radians(22),4,'X')@o.matrix_world
        if kind=='dobok':    # 찢긴 도복 조각: 검은 띠를 두른 흰 천
            c=C('dbk',(.70,.67,.60),.95,nscale=12,noise=.45);b=C('belt',(.025,.022,.026),.8);solid(rbox((0,0,.10),(.34,.24,.10),.07).u(ell((.10,.05,.19),(.22,.16,.05)),.05).disp(lambda p:.012*np.sin(p[:,0]*22)*np.cos(p[:,1]*17)),(-.42,-.32,-.02),(.42,.32,.28),.012,c,'cloth',2)
            tube([(-.05,-.27,.10),(-.05,-.22,.215),(-.04,0,.255),(-.05,.22,.215),(-.05,.27,.10)],.01,b,6,6,flat=(.085,.016),up=(0,0,1));tube([(-.05,.26,.10),(.06,.36,.03),(.22,.42,.015)],.01,b,6,6,flat=(.075,.012))
            dk=C('hurt',(.10,.05,.05),.9);solid(ell((.17,.11,.215),(.09,.07,.022)),(.0,.0,.16),(.3,.24,.26),.008,dk,'stain',1)
        if kind=='receipt':  # 배달 영수증: 종이끈으로 묶은 꾸러미 위
            b=C('box',(.36,.25,.15),.9);box(.50,.38,.24,(0,0,0),b,.012);t=C('str',(.60,.54,.40),.9);box(.51,.03,.245,(0,0,0),t,.0);box(.03,.39,.245,(0,0,0),t,.0)
            pg=C('rc',(.86,.84,.78),.95,noise=.1,grime=.2);grid(lambda u,v:(-.10+.24*u,.02+.17*v-.02,.262+.035*math.sin(v*3.0)),4,9,pg,.004,'rcp');ln=C('rl',(.12,.11,.12),.9,noise=0,grime=0)
            for k in range(4): tube([(-.075,.030+k*.032,.300),(.115 if k%2 else .06,.030+k*.032,.300)],.006,ln,4)
        if kind=='glass':    # 경성의 유리 술잔: 붉은 입술 자국
            gl=mat('cg',color=(.70,.80,.82),rough=.06);lathe([(0,0),(.105,0),(.11,.012),(.03,.035),(.022,.06),(.022,.17),(.05,.20),(.115,.29),(.125,.42),(.115,.42),(.103,.295),(.04,.215),(0,.21)],(0,0,0),gl,30);solid(ell((.075,.092,.395),(.034,.02,.017)),(.02,.05,.36),(.13,.13,.43),.005,C('lips',(.55,.05,.07),.5,noise=0),'lip',0)
        if kind=='vial':     # 천으로 감싼 작은 빈 약병
            c=C('wrap',(.62,.57,.48),.95,nscale=14);solid(ell((0,0,.06),(.24,.20,.075)).disp(lambda p:.014*np.sin(p[:,0]*24+p[:,1]*15)),(-.3,-.26,-.02),(.3,.26,.18),.011,c,'cloth',1);gl=mat('vg',color=(.72,.84,.86),rough=.06)
            with group() as h: lathe([(0,0),(.072,0),(.078,.012),(.078,.20),(.040,.245),(.040,.285),(.046,.29),(.046,.305),(0,.305)],(0,0,0),gl,26);cyl(.043,.05,(0,0,.30),C('capm',(.40,.42,.44),.35),20)
            move(h.objs,(0,0,.11))
    return g.objs
def threshold(world,item):
    """오솔길 끝의 문턱: 두 기둥과 낮은 문지방, 앞의 납작한 돌 위에 유품 하나. 기둥은 그 세계의 문과 같은 재료"""
    W=1.55
    if world=='rose': m=C('pr',(.62,.56,.50),noise=.45);top='ball'
    if world=='school': m=C('ps',(.30,.36,.31));top='flat'
    if world=='dojo': m=W1('pd',(.22,.15,.10));top='beam'
    if world=='tower': m=C('pt',(.42,.42,.41),.9,nscale=5);top='flat'
    if world=='tavern': m=C('pb',(.36,.17,.13),.9,nscale=16);top='flat'
    if world=='room': m=tm('prs','rust_coarse_01',1.0,color=(.40,.42,.44),rough=.7,bump=.4,noise=.45);top='flat'
    st=C('sill',(.46,.44,.40),.9,nscale=5);box(W+.42,.46,.13,(0,0,0),st,.03);box(W,.26,.06,(0,0,.12),m,.012)
    for s in(-1,1):
        x=s*(W/2+.02);box(.24,.24,1.28,(x,0,.12),m,.016);box(.32,.32,.10,(x,0,.12),m,.014)
        if top=='flat': box(.34,.34,.09,(x,0,1.38),st,.016)
        if top=='ball': box(.32,.32,.07,(x,0,1.38),m,.014);solid(ell((x,0,1.54),(.13,.13,.13)),(x-.2,-.2,1.38),(x+.2,.2,1.72),.012,C('rh',(.34,.07,.09)),'b',0)
        if world=='tavern':
            for z in np.arange(.30,1.36,.17): box(.252,.252,.018,(x,0,z),C('mort',(.52,.47,.42),.95),.0)
    if top=='beam': box(W+.62,.20,.15,(0,0,1.40),m,.016);box(W+.20,.14,.09,(0,0,1.16),m,.012)
    lathe([(0,0),(.46,0),(.47,.05),(.44,.11),(0,.12)],(0,.80,0),st,9,sx=1.15);move(keepsake(item),(0,.80,.115))
# ---- 병동 ---------------------------------------------------------------------------------------
def STEEL(n='st',c=(.56,.58,.57),r=.35): return mat(n,color=c,rough=r,metal=.35,noise=.3,nscale=10,grime=.5,edge=.3)
def hosbed(rump=True,button=False,lampon=True):
    """병원 침상: 머리판이 -y(북쪽 벽) 쪽, 길이 2.05"""
    f=C('bf',(.60,.62,.59),.45);s=STEEL();w=C('sheet',(.72,.73,.70),.95,nscale=8,noise=.25);b=C('blk',(.30,.42,.42),.95,nscale=12)
    L=2.05;W=.98
    for y,h in((-L/2,1.05),(L/2,.80)):
        for x in(-W/2,W/2): tube([(x,y,.0),(x,y,h-.10),(x*.86,y,h)],.026,s,10,5)
        tube([(-W/2*.86,y,h),(W/2*.86,y,h)],.026,s,10);box(W-.10,.035,h-.62,(0,y,.52),f,.010)
    box(W-.02,L-.04,.07,(0,0,.40),s,.01);solid(rbox((0,0,.555),(W/2-.02,L/2-.05,.095),.05),(-W/2,-L/2,.42),(W/2,L/2,.70),.016,w,'mat',1)
    solid(rbox((0,-L/2+.30,.70),(.33,.19,.075),.07).disp(lambda p:-.03*np.exp(-((p[:,0])/.16)**2-((p[:,1]+L/2-.30)/.12)**2)*(p[:,2]>.68)),(-.45,-L/2+.02,.58),(.45,-L/2+.6,.85),.013,w,'pil',1)
    if rump:  # 걷어 젖힌 이불(사람은 없다)
        solid(rbox((.10,.38,.69),(.42,.55,.060),.05).u(ell((.16,-.12,.735),(.36,.14,.085)),.06).disp(lambda p:.016*np.sin(p[:,0]*15+p[:,1]*7)*np.cos(p[:,1]*11)),(-.5,-.45,.58),(.66,1.0,.92),.015,b,'blk',2);solid(rbox((.545,.36,.50),(.035,.50,.22),.03),(.44,-.25,.2),(.66,.95,.80),.015,b,'fall',1)
    if button: tube([(-W/2+.05,-L/2+.05,.95),(-W/2+.10,-L/2+.34,.86),(-W/2+.20,-L/2+.52,.70)],.012,C('cord',(.75,.74,.70)),6,6);solid(cap((-W/2+.20,-L/2+.52,.71),(-W/2+.26,-L/2+.66,.70),.040,.034),(-W/2+.05,-L/2+.4,.62),(-W/2+.4,-L/2+.8,.8),.009,C('btnb',(.80,.80,.76)),'cb',0);solid(ell((-W/2+.25,-L/2+.64,.735),(.024,.024,.016)),(-W/2+.2,-L/2+.58,.7),(-W/2+.3,-L/2+.7,.77),.005,GLOW('redb',(.9,.12,.08),1.2),'rb',0)
def bedside(lamp=True):
    """머리맡 탁자: 물컵과 받침, 작은 등"""
    c=C('bs',(.56,.58,.54),.5);box(.48,.44,.66,(0,0,.04),c,.014);box(.42,.014,.24,(0,.225,.36),C('dr',(.62,.64,.60),.5),.008);box(.14,.02,.02,(0,.236,.47),STEEL(),.004);cyl(.10,.012,(.10,.08,.70),C('sau',(.80,.80,.76),.3),24);glass((.10,.08,.712),1.35,.7)
    lathe([(0,0),(.075,0),(.078,.014),(.018,.03),(.014,.20),(0,.20)],(-.12,-.06,.70),STEEL('ls',(.50,.50,.46)),18)
    lathe([(.105,.18),(.11,.18),(.062,.33),(.055,.33),(.105,.18)],(-.12,-.06,.70),mat('lsh',color=(.90,.80,.58),rough=.8,emit=(1,.74,.40,1.3 if lamp else .02)),24)
def tubelamp(on=True):
    """벽에 단 형광등: 원점 = 아래 가운데, 벽 y=0"""
    c=C('fix',(.62,.64,.62),.5);box(1.50,.07,.13,(0,.035,.02),c,.012)
    for x in(-.70,.70): box(.07,.12,.12,(x,.09,.025),c,.010)
    cyl(.040,1.34,(-.67,.115,.085),GLOW('tl',(.86,.98,1.0),2.6) if on else C('toff',(.42,.45,.46),.3),14,axis='x')
def capsule():
    """몽세 동조 캡슐(빔): 깨진 유리 덮개가 달린 긴 침상형 기계. 머리 쪽 = -x"""
    b=C('cb',(.36,.38,.42),.45,nscale=5);d=C('cd',(.12,.13,.16),.5);s=STEEL('cs',(.50,.53,.56));pad=C('pad',(.40,.43,.46),.9);L=2.5
    solid(rbox((0,0,.30),(L/2,.56,.26),.14),(-1.4,-.7,0),(1.4,.7,.62),.018,b,'base',1);box(L+.10,1.02,.10,(0,0,0),d,.03);solid(rbox((0,0,.56),(L/2-.10,.44,.085),.07).cut(rbox((0,0,.68),(L/2-.18,.35,.13),.06),.02),(-1.35,-.6,.4),(1.35,.6,.75),.014,s,'tray',1);solid(rbox((.05,0,.575),(L/2-.24,.32,.035),.03),(-1.3,-.5,.5),(1.3,.5,.65),.014,pad,'pad',1)
    solid(rbox((-L/2+.36,0,.645),(.15,.22,.05),.045),(-1.3,-.4,.55),(-.6,.4,.75),.012,C('padh',(.52,.55,.57),.9),'hp',1)
    for x in(-L/2+.16,L/2-.16): tube([(x,.47*math.cos(a),.60+.55*math.sin(a)) for a in np.linspace(0,math.pi,17)],.036,s,8)
    gl=mat('dome',color=(.30,.40,.45),rough=.10,alpha=.93)
    # 남은 유리: 뒤쪽 반과 삐죽한 조각
    rs=np.random.RandomState(5)
    for x0,x1,a0,a1 in((-1.06,1.06,math.pi*.52,math.pi*.98),):
        n=16;edge=[a0-.16+.30*rs.rand()*(1 if i%2 else .1) for i in range(n+1)]
        for i in range(n):
            x=x0+(x1-x0)*i/n;y=x0+(x1-x0)*(i+1)/n
            for k in range(6):
                f0=k/6;f1=(k+1)/6;A=lambda e,f:e+(a1-e)*f
                _mesh('gl',[(x,.47*math.cos(A(edge[i],f0)),.60+.55*math.sin(A(edge[i],f0))),(y,.47*math.cos(A(edge[i+1],f0)),.60+.55*math.sin(A(edge[i+1],f0))),(y,.47*math.cos(A(edge[i+1],f1)),.60+.55*math.sin(A(edge[i+1],f1))),(x,.47*math.cos(A(edge[i],f1)),.60+.55*math.sin(A(edge[i],f1)))],[(0,1,2,3)],gl)
    box(1.10,.03,.17,(.30,.565,.26),d,.01);[cyl(.022,.02,(-.12+k*.10,.585,.345),mat('ld%d'%k,color=c,rough=.3),12,axis='y') for k,c in enumerate(((.42,.06,.05),(.10,.12,.13),(.10,.12,.13),(.10,.12,.13)))];box(.36,.02,.11,(.58,.580,.29),mat('scr2',color=(.05,.10,.12),rough=.15),.004);box(.22,.025,.10,(-.72,.572,.30),C('tg',(.55,.53,.47),.8),.003)
    tube([(-L/2-.02,.2,.35),(-L/2-.22,.34,.12),(-L/2-.10,.62,.03),(-L/2+.4,.78,.025)],.030,d,8,8);tube([(-L/2-.02,-.1,.40),(-L/2-.30,.10,.20),(-L/2-.34,.55,.03)],.024,d,8,8)
def wavescreen():
    """캡슐 옆 모니터: 나란히 물결치는 두 줄기 파형"""
    s=STEEL('ms',(.42,.44,.47));d=C('md',(.10,.11,.13),.45);box(.62,.46,.05,(0,0,0),d,.02);cyl(.035,1.06,(0,0,.04),s,14);box(.96,.10,.66,(0,.02,1.02),d,.02);box(.86,.012,.55,(0,.072,1.08),mat('scr',color=(.02,.045,.055),rough=.2,emit=(.05,.16,.18,.5)),.004)
    for z,c,ph,f in((1.47,(.35,.95,.80),0,1.0),(1.25,(.98,.70,.30),1.3,1.35)):
        P=[]
        for u in np.linspace(0,1,61): x=-.40+.80*u;q=u*9*f+ph;e=.030*math.sin(q)+.10*math.exp(-((q%4.2-2.1)/.20)**2)-.05*math.exp(-((q%4.2-2.45)/.16)**2);P.append((x,.086,z+e))
        tube(P,.0105,GLOW('wv%d'%int(z*100),c,2.2),5)
    box(.18,.02,.10,(.30,.075,.94),C('tag',(.72,.70,.62)),.004)
def wdesk():
    """당직 책상: 두꺼운 경과 기록철과 스탠드, 밀어 둔 의자"""
    t=C('dt',(.44,.33,.24),.6);s=STEEL('ds',(.36,.40,.40));box(1.7,.80,.05,(0,0,.72),t,.012)
    for x in(-.80,.80): box(.045,.72,.72,(x,0,0),s,.006)
    box(.44,.66,.56,(.54,0,.14),s,.008);[box(.36,.014,.15,(.54,.335,.17+k*.18),C('dw',(.42,.46,.45),.5),.006) for k in range(3)];box(1.55,.03,.40,(0,-.33,.30),s,.004)
    pg=C('rp2',(.80,.77,.68),.95,noise=.15);cv=C('rc2',(.10,.14,.18),.6);box(.60,.42,.10,(-.18,.05,.77),cv,.010);box(.56,.38,.09,(-.18,.05,.78),pg,.004)
    for s_ in(-1,1): grid(lambda u,v:(-.18+s_*(.008+.27*u),-.14+.38*v,.872+.030*math.sin(math.pi*min(1,u*1.05))**.7),12,3,pg,.004,'page')
    ink=C('ink2',(.10,.10,.16),.9,noise=0,grime=0)
    for k in range(6): tube([(-.42,-.09+k*.052,.905),(-.23,-.09+k*.052,.905)],.0055,ink,4)
    move(lampdesk((-.66,-.22,.77)),(0,0,0));cyl(.05,.10,(.30,-.16,.77),C('mug',(.62,.62,.58),.4),20)
def deskchair():
    s=STEEL('dc',(.30,.32,.33));f=C('dcf',(.20,.26,.27),.95);solid(rbox((0,0,.47),(.24,.24,.05),.04),(-.3,-.3,.38),(.3,.3,.56),.012,f,'st',1);solid(rbox((0,-.25,.80),(.22,.04,.17),.04),(-.3,-.34,.58),(.3,-.16,1.02),.012,f,'bk',1)
    for x in(-.2,.2):
        for y in(-.2,.2): tube([(x,y,.44),(x*1.15,y*1.15,0)],.018,s,8)
        tube([(x,-.2,.44),(x,-.27,.66)],.018,s,8)
def ivstand():
    s=STEEL('iv',(.60,.62,.62))
    for k in range(4): a=k*1.57+.78;tube([(0,0,.10),(.26*math.cos(a),.26*math.sin(a),.03)],.016,s,8)
    cyl(.016,1.75,(0,0,.08),s,10);tube([(-.16,0,1.80),(-.10,0,1.84),(.10,0,1.84),(.16,0,1.80)],.012,s,8);solid(rbox((-.13,0,1.62),(.075,.030,.13),.03),(-.25,-.07,1.45),(0,.07,1.78),.009,mat('bag',color=(.74,.80,.78),rough=.2),'bag',1);tube([(-.13,0,1.50),(-.10,.05,1.2),(.06,.06,.9),(.02,.05,.62)],.007,C('ivt',(.72,.76,.76)),6,8)
def waitbench(w=1.7,c=(.24,.36,.36)):
    s=STEEL('wb',(.42,.44,.44));f=C('wbf',c,.6);n=3
    box(w,.07,.05,(0,0,.36),s,.008)
    for x in(-w/2+.25,w/2-.25): box(.05,.52,.04,(x,0,0),s,.006);box(.05,.06,.36,(x,0,.02),s,.006)
    for i in range(n):
        x=-w/2+(i+.5)*w/n;solid(rbox((x,.02,.44),(w/n/2-.03,.23,.035),.03),(x-.4,-.3,.36),(x+.4,.3,.52),.012,f,'s',1);solid(rbox((x,-.22,.70),(w/n/2-.03,.032,.19),.03),(x-.4,-.3,.46),(x+.4,-.12,.94),.012,f,'b',1)
