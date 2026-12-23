# 미카엘라 엔딩 M-1(성벽이 밀려든 상담실)·M-2(남의 밤의 방들)·M-3(돌아갈 사람의 문)
from k2 import *
from kit import _mesh
PN='/tmp/w/r17/pano/'
def ink(n='ink',c=(.035,.032,.038),r=.55): return M(n,c,r,.1,.3,8,.3,.5)
def memdoor(pano,style):
    """기억의 문: 그 세계의 문틀 + 너머 풍경 + 안쪽으로 열린 문짝"""
    w,h=1.02,1.92
    if style=='stone':
        m=[plainstone('s0',(.50,.47,.42)),plainstone('s1',(.44,.42,.38))]
        for s in(-1,1):
            for j in range(5):block(.27+.05*(j%2),.30,.300,(s*(w/2+.135+.02*(j%2)),0,j*.304),m[j%2],seed=j)
            block(.36,.36,.10,(s*(w/2+.155),0,1.52),m[1],seed=20)
        # 홍예: 안쪽 반지름 r0, 바깥 r1 의 고리를 아홉 쪽 쐐기돌로 나눈다(서로 맞물려 틈이 없다)
        r0,r1,zc,n=w/2,w/2+.30,1.62,9
        for k in range(n):
            a0,a1=math.pi*k/n+.008,math.pi*(k+1)/n-.008;q=.05 if k==n//2 else 0;A=np.linspace(a0,a1,5);P=[(r0*math.cos(a),r0*math.sin(a)) for a in A]+[((r1+q)*math.cos(a),(r1+q)*math.sin(a)) for a in A[::-1]];rough(prism(P,.30+2*q*.6,(0,-.15-q*.6,zc),m[k%2],.018,axis='y'),.016,.28,2,k)
        h=2.15
    if style=='steel':
        f=steel((.60,.63,.64));frame(w,h,.10,.18,f);box(w+.34,.20,.05,(0,0,h+.10),white(),.006);box(.34,.03,.13,(.0,.10,h+.18),M('pl',(.22,.42,.48),.4),.004)
    if style=='wood':
        o=tm('wd','oak_veneer_01',.7,color=(.40,.27,.18),rough=.6,bump=.2,grime=.6,edge=.3);frame(w,h,.13,.18,o);box(w+.36,.20,.05,(0,0,h+.13),o,.01);box(w-.1,.02,.03,(0,.07,h-.34),o,.004)
    if style=='castle':
        m=[castle('c0',(.33,.37,.44)),castle('c1',(.39,.43,.49))]
        for s in(-1,1):
            for j in range(6):block(.30,.30,.325,(s*(w/2+.15),0,j*.33),m[(j+(s>0))%2],seed=j)
        for i in range(4):block(.40,.30,.24,(-.60+.40*i,0,1.98),m[i%2],seed=i+9)
        for i in range(3):block(.26,.30,.18,(-.52+.52*i,0,2.22),m[(i+1)%2],seed=i+4)
    if style=='rust':
        f=tm('rs','rusty_metal_02',.8,color=(.40,.28,.20),rough=.8,bump=.4,metal=.4,grime=.6,edge=.4);frame(w,h,.13,.20,f)
        for s in(-1,1):
            for z in(.25,.9,1.55):cyl(.030,.03,(s*(w/2+.065),.10,z),steel((.3,.28,.26)),8,axis='y')
        box(w+.30,.05,.12,(0,.10,h+.02),M('hz',(.62,.46,.12),.6),.004)
    if style=='ice':
        f=steel((.44,.50,.56));frame(w,h,.11,.20,f);sn=M('snow',(.80,.84,.88),.9,noise=.1)
        solid(F(lambda p:np.maximum(np.abs(p[:,0])-.68,np.abs(p[:,1])-.13)).u(ell((0,0,2.10),(.62,.14,.07)),.06) if False else ell((0,0,2.10),(.70,.15,.085)).disp(lambda p:.02*np.sin(9*p[:,0])),(-.76,-.2,2.0),(.76,.2,2.22),.02,sn)
        for s in(-1,1):solid(ell((s*.60,.02,.03),(.26,.24,.11)),(s*.60-.3,-.26,0),(s*.60+.3,.3,.16),.02,sn)
        for x in(-.44,-.2,.12,.40):cone_=lathe([(.018,0),(.0,-.16)],(x,.10,h),M('ic',(.66,.80,.90),.1),8)
    if style=='flat':
        f=M('fr',(.30,.29,.28),.6);frame(w,h,.09,.16,f)
    pic('pano',PN+pano+'.png',1.5,w,h,(0,-.02,0));gl=glow('sill',(1,.90,.70),1.2);box(w,.10,.012,(0,.06,0),gl,0)
    L={'stone':((.34,.22,.14),'plank'),'steel':((.62,.52,.40),'flat'),'wood':((.38,.25,.16),'panel'),'castle':((.30,.20,.13),'plank'),'rust':((.36,.33,.31),'flat'),'ice':((.50,.55,.60),'flat'),'flat':((.44,.34,.26),'flat')}[style]
    H=h if style!='stone' else 1.60;leaf(.62 if style!='castle' else .60,H-.02,M('lf',L[0],.6,noise=.35,ns=5),(-w/2-.01,.05,0),78,L[1])
    m=M('lf2',L[0],.6,noise=.35,ns=5) if style in('castle','stone') else None
    if m:leaf(.40,H-.02,m,(w/2+.01,.05,0),104,L[1])
for n,(p,s) in {'md_garden':('garden','stone'),'md_hospital':('hospital','steel'),'md_school':('school','wood'),'md_castle':('castle','castle'),'md_overpass':('overpass','rust'),'md_aurora':('aurora','ice'),'md_oneroom':('oneroom','flat')}.items():
    art('e_'+n,foot=[[-.72,-.14,.72,.30]],lamp=(0,.9,'lamp',[.95,.86,.70]))((lambda p=p,s=s:lambda:memdoor(p,s))())
@art('e_lastdoor',foot=[[-1.3,-.2,1.3,.34]],lamp=(0,1.4,'lamp',[1,.97,.88]))
def e_lastdoor():
    """마지막 문: 높은 상아빛 문. 활짝 열린 안쪽에서 흰빛이 쏟아진다"""
    w=M('wh',(.46,.43,.36),.5,noise=.2,grime=.5,edge=.4);p=M('wp',(.40,.375,.31),.5,noise=.2,grime=.6,edge=.3);g=M('gd',(.60,.44,.17),.32,.8,edge=.5);W,H=1.70,2.62
    frame(W,H,.20,.26,w,b=.02);box(W+.62,.34,.09,(0,0,H+.20),w,.02);box(W+.46,.29,.05,(0,0,H+.29),g,.012);box(W+.34,.26,.07,(0,.0,H+.34),w,.015)
    for s in(-1,1):
        box(.05,.035,H-.1,(s*(W/2+.10),.135,.05),g,.006);box(.30,.32,.16,(s*(W/2+.10),0,0),w,.012)
        cyl(.075,.03,(s*(W/2+.10),.135,H+.10),g,20,axis='y',b=.006)
    prism([(0,-.10),(.17,.05),(.12,.16),(0,.24),(-.12,.16),(-.17,.05)],.05,(0,.16,H+.12),g,.01,axis='y')
    pic('lt',PN+'light.png',1.05,W,H,(0,-.02,0));box(W,.14,.012,(0,.08,0),glow('sill',(1,.90,.66),1.0),0)
    for s in(-1,1):
        L=leaf(.80,H-.03,w,(0,0,0),0,'panel',g,.06,pm=p);move(L,(s*(W/2),.10,0),(82 if s<0 else 98))
# ── M-1 상담실에 밀려든 것들 ───────────────────────────────────────────
@art('e_castle_a',foot=[[-1.75,-.42,1.75,.40],[-1.2,.4,1.3,.95]])
def e_castle_a():
    """회벽을 뚫고 들어온 성벽: 반듯이 쌓인 돌이 오른쪽으로 갈수록 무너져 내린다"""
    m=[castle('c0'),castle('c1',(.31,.345,.40)),castle('c2',(.42,.455,.50))];wallmass(3.4,2.72,.70,mats=m,seed=5,top=lambda x:2.75 if x<-.5 else 2.75-1.15*(x+.5)+.22*math.sin(9*x))
    for x in(-1.42,-.78):block(.44,.72,.34,(x,0,2.72),m[1],seed=int(x*50)+99)
    rubble([(.9,.55,.75,15),(-.6,.62,.5,7),(1.5,.35,.4,6)],m,3,(.10,.34))
@art('e_castle_b',foot=[[-1.05,-.75,1.05,.72]])
def e_castle_b():
    """성탑 모서리 토막: 화살 구멍"""
    m=[castle('c0'),castle('c1',(.31,.345,.40)),castle('c2',(.42,.455,.50))];rs=random.Random(4)
    for j in range(8):
        n=10;r=.80
        for i in range(n):
            a=2*math.pi*(i+(j%2)*.5)/n;top=2.5+.5*math.sin(a*1.0+.6)-.35*(rs.random()<.25)
            if (j+.5)*.33>top:continue
            block(.55,.36,.322,(r*math.cos(a),r*math.sin(a)*.90,j*.33),m[(i*7+j*3)%3],math.degrees(a)+90,seed=i*j)
    cyl(.70,2.1,(0,0,0),ink('co',(.05,.05,.06)),24);box(.13,.12,.66,(.42,.80,1.02),ink('slit',(.012,.012,.016)),0,rot=-28);rubble([(.1,.95,.42,8),(.95,.45,.32,5)],m,8,(.09,.22))
@art('e_crack',foot=[])
def e_crack():
    """회벽이 떨어져 나가 속 벽돌이 드러난 자리와 거기서 뻗은 금"""
    rs=random.Random(9);R=lambda a:.44+.10*math.sin(2*a+.6)+.07*math.sin(3*a+1.9)+.04*math.sin(7*a);pl=M('pl',(.44,.37,.29),.95,noise=.2);dk=M('dk',(.06,.045,.04),.95)
    P=[(R(a)*1.15*math.cos(a),R(a)*math.sin(a)) for a in np.linspace(0,2*math.pi,48,endpoint=False)];prism(P,.006,(0,-.020,0),dk,0,axis='y')
    m=[tm('br%d'%i,'red_brick_03',.5,color=c,rough=.9,bump=.4,noise=.3,grime=.5,edge=.4) for i,c in enumerate(((.40,.20,.15),(.34,.165,.125),(.46,.25,.18)))]
    for j in range(-5,6):
        for i in range(-3,4):
            x=i*.235+(j%2)*.117;z=j*.092;a=math.atan2(z,x/1.15);d=math.hypot(x/1.15,z)
            if d>R(a)-.055:continue
            block(.222,.05,.080,(x,-.004+rs.uniform(-.010,.006),z-.04),rs.choice(m),rs.uniform(-1,1),seed=rs.randrange(50),amt=.008)
    n=len(P)                                                         # 떨어진 자리의 회벽 두께(밝은 가장자리)
    for i in range(n):
        (x0,z0),(x1,z1)=P[i],P[(i+1)%n];tube([(x0,.012,z0),(x1,.012,z1)],.010+.007*rs.random(),pl,5)
    for a0,l in((.35,.55),(1.25,.40),(2.5,.60),(3.5,.42),(4.4,.50),(5.6,.62)):
        q=[(R(a0)*1.12*math.cos(a0),.004,R(a0)*math.sin(a0))];a=a0
        for _ in range(6):a+=rs.uniform(-.55,.55);q.append((q[-1][0]+l/6*math.cos(a),.004,q[-1][2]+l/6*math.sin(a)))
        tube(q,.011,dk,5,2,r_end=.003)
@art('e_plaster',foot=[[-.40,-.02,.40,.40]],solid=0)
def e_plaster():
    """벽 밑에 떨어진 회 조각과 벽돌 토막"""
    p=plainstone('pp',(.66,.59,.49),tid='painted_plaster_wall');b=[tm('br','red_brick_03',.5,color=(.42,.21,.155),rough=.9,bump=.4,noise=.3,edge=.4),p,p];rs=random.Random(5)
    for x,y,w,r in((-.34,.12,.24,14),(-.08,.08,.20,-20),(.20,.12,.26,8),(.42,.20,.16,40),(-.16,.27,.15,55),(.10,.30,.13,-35),(-.44,.26,.12,20)):n=6;prism([(w*.5*(.75+.3*rs.random())*math.cos(k*6.283/n+.3),w*.42*(.75+.3*rs.random())*math.sin(k*6.283/n+.3)) for k in range(n)],.035,(x,y,.004),p,.006,rot=r)
    for x,y,r in((-.24,.10,24),(.30,.08,-14),(.02,.20,62)):block(.19,.095,.075,(x,y,.036 if x else .0),b[0],r,(rs.uniform(-8,8),rs.uniform(-8,8)),seed=int(x*99),amt=.012)
@art('e_clockhand',foot=[[-.55,-.45,.6,.5]])
def e_clockhand():
    """카이로 회랑의 시계 분침: 단두대 날처럼 비스듬히 박혔다"""
    ir=tm('ir','rusty_metal_04',.7,color=(.24,.24,.27),rough=.45,bump=.25,metal=.8,grime=.4,edge=.7);gd=M('gd',(.56,.43,.20),.35,.8);P=[(0,-.2),(.10,.0),(.15,1.35),(.30,1.62),(.12,1.90),(.10,2.55),(.0,3.45),(-.10,2.55),(-.12,1.90),(-.30,1.62),(-.15,1.35),(-.10,.0)]
    with group() as g:
        prism(P,.09,(0,-.045,0),ir,.012,axis='y');cyl(.20,.16,(0,.08,1.62),gd,28,axis='y',b=.01);cyl(.09,.20,(0,.10,1.62),ink(),20,axis='y')
        for z in(.5,.9,2.2):box(.05,.12,.05,(0,0,z),gd,.006,tilt=(0,45))
    for o in g.objs:o.matrix_world=Matrix.Translation((.45,0,-.12))@Matrix.Rotation(math.radians(-24),4,'Y')@o.matrix_world
    m=[plainstone('p0',(.46,.42,.36)),plainstone('p1',(.38,.35,.31))];rubble([(.42,.05,.45,12)],m,6,(.08,.22))
def bark(n='bk',c=(.135,.105,.108)): return tm(n,'bark_brown_02',.42,color=c,rough=.85,bump=1.4,noise=.55,nscale=6,grime=.75,edge=.75)
def gnarl(P,r,r1,mats,seed=1,strands=6,turns=1.3,k=10):
    """옹이 진 뿌리 한 줄기: 굵은 속줄기를 여러 가닥이 비틀며 감고, 군데군데 혹이 솟는다. 끝으로 갈수록 가닥이 풀려 가늘어진다"""
    rs=random.Random(seed);B=np.array(bez(P,k));n=len(B);t=np.linspace(0,1,n);T=np.gradient(B,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];U=np.cross(T,np.array((.21,.13,.97)));U/=np.linalg.norm(U,axis=1)[:,None];V=np.cross(T,U);R=r1+(r-r1)*(1-t)**.85*(1+.10*np.sin(t*19+seed))
    v=[];f=[];sd=14
    for i in range(n):
        for j in range(sd):
            a=2*math.pi*j/sd;q=R[i]*.86*(1+.10*math.sin(3*a+t[i]*22+seed)+.07*math.sin(5*a-t[i]*31));v.append(tuple(B[i]+q*(math.cos(a)*U[i]+math.sin(a)*V[i])))
    for i in range(n-1):
        for j in range(sd):f.append((i*sd+j,i*sd+(j+1)%sd,(i+1)*sd+(j+1)%sd,(i+1)*sd+j))
    _mesh('core',v,f,mats[0])
    for s_ in range(strands):
        a0=2*math.pi*s_/strands+rs.uniform(-.3,.3);tw=turns*rs.uniform(.75,1.25)*2*math.pi;e=rs.uniform(.62,1.0);m=max(6,int(n*e));Q=[];w=rs.uniform(.30,.46)
        for i in range(m):a=a0+tw*t[i]*(1+.12*math.sin(t[i]*9+s_));q=R[i]*(.80+.10*math.sin(t[i]*14+s_*2));Q.append(tuple(B[i]+q*(math.cos(a)*U[i]+math.sin(a)*V[i])))
        tubev(Q,[max(.006,R[i]*w*(1-(i/m)**3*.7)) for i in range(m)],mats[1+s_%(len(mats)-1)])
    for z in range(max(1,int(n/14))):
        i=rs.randrange(2,max(3,int(n*.7)));a=rs.uniform(0,6.28);c=B[i]+R[i]*.75*(math.cos(a)*U[i]+math.sin(a)*V[i]);q=R[i]*rs.uniform(.38,.55);solid(ell(tuple(c),(q,q*.9,q*.8)).disp(lambda p,q=q:.10*q*np.sin(60*p[:,0]+44*p[:,2])),tuple(c-q*1.4),tuple(c+q*1.4),max(.010,q*.16),mats[1],'knot')
    return B,R
def tubev(Q,R,mat,sd=7):
    """굵기가 자리마다 다른 관"""
    Q=np.array(Q);n=len(Q);T=np.gradient(Q,axis=0);T/=np.maximum(np.linalg.norm(T,axis=1),1e-6)[:,None];U=np.cross(T,np.array((.21,.13,.97)));U/=np.linalg.norm(U,axis=1)[:,None];V=np.cross(T,U);v=[];f=[]
    for i in range(n):
        for j in range(sd):a=2*math.pi*j/sd;v.append(tuple(Q[i]+R[i]*(math.cos(a)*U[i]+math.sin(a)*V[i])))
    for i in range(n-1):
        for j in range(sd):f.append((i*sd+j,i*sd+(j+1)%sd,(i+1)*sd+(j+1)%sd,(i+1)*sd+j))
    f+=[tuple(range(sd-1,-1,-1)),tuple(range((n-1)*sd,n*sd))];return _mesh('st',v,f,mat)
def rootlets(B,R,mats,seed,n,l=(.22,.5),down=.02):
    """곁뿌리: 줄기에서 갈라져 땅을 더듬는 가는 뿌리, 끝에서 다시 둘로 갈린다"""
    rs=random.Random(seed)
    for k in range(n):
        i=int(len(B)*rs.uniform(.15,.88));b=B[i];a=rs.uniform(0,6.28);L=rs.uniform(*l);d=np.array((math.cos(a),math.sin(a),0));s_=np.array((-d[1],d[0],0));w=rs.uniform(-.35,.35);P=[tuple(b),tuple(b+d*L*.35+(0,0,-.35*max(0,b[2]-down))),tuple(np.append((b+d*L*.7+s_*L*w)[:2],down+.35*max(0,b[2]-down)*.4)),tuple(np.append((b+d*L+s_*L*w*2)[:2],down))]
        r=min(.045,R[i]*.42);Q=bez(P,7);tubev(Q,np.linspace(r,.007,len(Q)),mats[1+k%(len(mats)-1)]);e=Q[int(len(Q)*.6)];q=np.array(e)+d*L*.35-s_*L*.30*(1 if w>0 else -1);q[2]=down;Q2=bez([tuple(e),tuple((np.array(e)+q)/2+(0,0,.01)),tuple(q)],6);tubev(Q2,np.linspace(r*.5,.005,len(Q2)),mats[1])
@art('e_roots',foot=[[-1.2,-.5,1.2,.6]],solid=0,samples=40)
def e_roots():
    """악마화 나무의 검은 뿌리: 마루를 뚫고 기어 나와 굽이친다"""
    m=[bark('b0',(.10,.078,.084)),bark('b1',(.20,.158,.156)),bark('b2',(.150,.115,.120))];P=[[(-1.55,-.45,-.10),(-1.15,-.36,.17),(-.62,-.08,.24),(-.10,-.24,.10),(.42,.02,.20),(.98,.14,.12),(1.48,.44,-.04)],[(-1.22,.30,-.10),(-.80,.40,.14),(-.28,.30,.08),(.18,.55,.13),(.68,.84,-.03)],[(-.38,-.58,-.08),(.12,-.52,.25),(.60,-.32,.26),(.95,-.44,.08),(1.38,-.38,-.03)]]
    for i,q in enumerate(P):B,R=gnarl(q,(.175,.125,.135)[i],(.030,.022,.026)[i],m,seed=i+3,strands=(7,5,6)[i]);rootlets(B,R,m,i+11,(9,6,6)[i])
    o=tm('wd','oak_veneer_01',.6,color=(.36,.24,.15),rough=.6,grime=.5,edge=.3)
    for x,y,r,t in((-1.38,-.12,20,16),(-1.02,-.66,-30,-14),(1.34,.20,70,16),(.60,1.02,15,-10),(-.30,-.80,40,12)):box(.42,.12,.03,(x,y,.045),o,.004,r,(t,0))
@art('e_roots_b',foot=[[-.45,-.4,.45,.4]],samples=40)
def e_roots_b():
    """벽에서 솟아 문을 감싸듯 굽은 굵은 뿌리 다발: 서로 꼬인 세 줄기, 땅에 닿은 끝은 잔뿌리로 퍼진다"""
    m=[bark('b0',(.10,.078,.084)),bark('b1',(.205,.162,.160)),bark('b2',(.155,.118,.124))];P=[[(-.44,-.44,-.12),(-.50,-.32,.62),(-.30,-.14,1.38),(.16,.00,1.78),(.50,.16,1.42),(.46,.30,.82),(.68,.44,.24),(.98,.62,-.02)],[(.04,-.46,-.12),(.12,-.36,.50),(-.08,-.10,1.02),(-.42,.12,1.12),(-.66,.28,.62),(-.58,.45,.14),(-.86,.66,-.02)],[(.36,-.42,-.12),(.44,-.25,.42),(.20,.05,.66),(.02,.32,.36),(.12,.66,-.02)]]
    for i,q in enumerate(P):B,R=gnarl(q,(.20,.155,.125)[i],(.040,.032,.028)[i],m,seed=i+5,strands=(8,7,5)[i],turns=1.9,k=11);rootlets(B[int(len(B)*.80):],R[int(len(B)*.80):],m,i+21,(8,7,5)[i],(.20,.42))
    for j,(P0,r) in enumerate((([(-.34,-.18,1.26),(-.50,-.10,1.52),(-.46,-.02,1.78),(-.62,.02,2.00)],.050),([(.30,.08,1.70),(.46,.14,1.90),(.42,.18,2.08),(.60,.22,2.22)],.046),([(-.55,.20,.86),(-.78,.24,1.00),(-.86,.30,1.20)],.040),([(.50,.28,1.00),(.72,.32,1.12),(.78,.36,1.32)],.040),([(.02,-.02,1.76),(-.06,.06,2.02),(.06,.08,2.24)],.042))):
        Q=bez(P0,8);tubev(Q,np.linspace(r,.006,len(Q)),m[1+j%2],8);e=Q[int(len(Q)*.55)];d=1 if j%2 else -1;Q=bez([tuple(e),(e[0]+d*.10,e[1]+.05,e[2]+.10),(e[0]+d*.13,e[1]+.08,e[2]+.24)],6);tubev(Q,np.linspace(r*.5,.005,len(Q)),m[1],6)
@art('e_drone',foot=[[-.80,-.55,.80,.62]])
def e_drone():
    """무인 병기 잔해: 두 바퀴 줄은 차대에 붙어 있고, 앞쪽 궤도만 풀려 바닥에 늘어졌다"""
    s=M('ar',(.33,.36,.32),.55,.25,.4,5,.7,.6);d=ink('tr',(.085,.085,.09));w2=M('wh',(.20,.21,.21),.6,.3,.3,6,.6,.6);o=M('or',(.60,.30,.10),.6);r=glow('rd',(.9,.10,.06),1.3)
    X=(-.56,-.28,0,.28,.56);YW=.40
    with group() as g:
        box(1.30,.62,.30,(0,0,.24),s,.03);prism([(-.65,.54),(.65,.54),(.44,.74),(-.52,.74)],.56,(0,-.28,0),s,.015,axis='y');box(.50,.02,.10,(-.1,.315,.38),o,.003)
        for sy in(-1,1):                                                     # 흙받이와 차축: 바퀴는 여기 매달린다
            box(1.44,.24,.035,(0,sy*.41,.47),s,.01);box(1.22,.10,.10,(0,sy*.30,.13),w2,.01)
            for x in X:cyl(.045,.16,(x,sy*.36-.08,.165),w2,12,axis='y');cyl(.150,.12,(x,sy*YW-.06,.165),d,26,axis='y',b=.014);cyl(.090,.135,(x,sy*YW-.0675,.165),w2,22,axis='y',b=.008);cyl(.030,.150,(x,sy*YW-.075,.165),s,12,axis='y')
        cyl(.30,.18,(-.08,0,.74),s,28,b=.02);solid(rbox((-.02,0,1.0),(.23,.18,.10),.04),(-.32,-.25,.86),(.28,.25,1.14),.013,s,'turret');tube([(.16,0,1.00),(.98,.0,1.03)],.042,d,14);cyl(.060,.13,(.93,0,1.028),d,16,axis='x',b=.006);cyl(.070,.05,(.19,.0,1.0),w2,16,axis='x')
        cyl(.055,.03,(.20,.11,1.02),r,16,axis='x');cyl(.016,.26,(-.18,-.10,1.08),d,8);cyl(.065,.022,(-.18,-.10,1.33),s,18,b=.004)
        # 뒤 궤도(온전): 바퀴 줄을 감은 띠
        L=[(-.56,.330),(.56,.330)];ring=[(x,.332) for x in np.linspace(-.56,.56,12)]+[(.56+.167*math.sin(a),.165+.167*math.cos(a)) for a in np.linspace(.3,math.pi-.3,6)]+[(x,-.002) for x in np.linspace(.56,-.56,12)]+[(-.56-.167*math.sin(a),.165-.167*math.cos(a)) for a in np.linspace(.3,math.pi-.3,6)]
        for i in range(len(ring)):
            (x0,z0),(x1,z1)=ring[i],ring[(i+1)%len(ring)];l=math.hypot(x1-x0,z1-z0);box(l*1.02,.20,.030,((x0+x1)/2,-YW,(z0+z1)/2-.015),d,.005,tilt=(0,-math.degrees(math.atan2(z1-z0,x1-x0))))
    # 앞 궤도(풀림): 뒷바퀴 위에서 넘어와 바닥에 길게 누운 한 줄. 마디가 끊기지 않는다
    T=[(.40,.40,.335),(.0,.40,.335),(-.40,.40,.335),(-.62,.40,.315),(-.745,.41,.20),(-.76,.43,.07),(-.70,.50,.020),(-.45,.60,.018),(-.10,.70,.018),(.25,.74,.018),(.55,.70,.018),(.80,.60,.018)];Q=bez(T,14);D=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]);n=int(D[-1]/.092)
    at=lambda u:np.array([np.interp(u,D,np.array(Q)[:,k]) for k in range(3)]);fr=[]
    for i in range(n):
        u=(i+.5)*D[-1]/n;c=at(u);t=at(min(D[-1],u+.02))-at(max(0,u-.02));t/=np.linalg.norm(t);yaw=math.degrees(math.atan2(t[1],t[0]));pit=-math.degrees(math.asin(np.clip(t[2],-1,1)))
        if c[2]>.03:yaw=180 if t[0]<0 else 0;q=box(.098,.20,.030,(0,0,-.015),d,.005,tilt=(0,math.degrees(math.atan2(t[2],-t[0])) if True else 0))
        else:q=box(.098,.20,.030,(0,0,-.015),d,.005,rot=yaw)
        q.matrix_world=Matrix.Translation((c[0],-c[1],c[2]))@q.matrix_world;g.objs.append(q)
        if c[2]<.03:
            e=box(.030,.21,.018,(0,0,.012),w2,.003,rot=yaw);e.matrix_world=Matrix.Translation((c[0],-c[1],c[2]))@e.matrix_world;g.objs.append(e)
    for k in range(3):tube([(-.66,-.12+.1*k,.42),(-.84-.03*k,-.10+.12*k,.34),(-.92-.03*k,-.08+.15*k,.12),(-.98-.04*k,-.02+.15*k,.012)],.015,M('w%d'%k,[(.5,.12,.08),(.12,.12,.14),(.55,.45,.12)][k],.6),7,6)
    move([q for q in g.objs],(0,0,0),-12)
@art('e_bio',foot=[[-.45,-.40,.45,.45]],lamp=(0,.3,'crystal',[.35,.95,.55]),samples=48)
def e_bio():
    """생체기계 골격: 무릎 꿇고 앉은 뼈대. 머리 자리의 녹색 유리관이 깨져 액이 흘렀다"""
    b=M('bn',(.56,.54,.46),.6,noise=.35);s=steel((.34,.36,.38));lq=glow('lq',(.20,.95,.45),1.2);g2=M('gs',(.13,.50,.30),.12,.1,noise=.12,edge=.9);gi=glow('gi',(.10,.46,.25),.55)
    # 골반과 등뼈
    solid(rbox((-.10,-.10,.28),(.15,.09,.07),.05).cut(ell((-.10,.02,.30),(.08,.08,.06)),.03),(-.32,-.26,.16),(.12,.06,.42),.012,b,'hip')
    P=[(-.10,-.12,.28),(-.13,-.14,.52),(-.08,-.10,.82),(.0,-.02,1.12)];tube(P,.036,s,10,6);B=bez(P,8)
    for i in range(2,len(B)-1,2):cyl(.056,.036,(B[i][0],B[i][1],B[i][2]-.018),b,12,b=.006)
    for i in range(6):                                                        # 갈비: 등뼈에서 나와 가슴뼈에서 만난다
        z=.60+.085*i;t=(z-.28)/.84;c=(-.13+.13*max(0,t-.35)/.65,-.14+.12*max(0,t-.35)/.65);w=.235-.010*abs(i-3)
        for sg in(-1,1):tube([(c[0],c[1],z+.02),(c[0]+sg*w*.75,c[1]+.02,z+.03),(c[0]+sg*w,c[1]+.17,z-.03),(c[0]+sg*w*.55,c[1]+.31,z-.08),(c[0]+.02,c[1]+.335,z-.085)],.018,b,8,5,r_end=.016)
    solid(cap((-.085,.17,.60),(.02,.25,1.00),.030,.040),(-.2,.05,.5),(.15,.35,1.1),.010,s,'sternum')
    # 어깨: 한 줄 빗장뼈가 두 어깨를 잇고, 두 팔이 거기서 내려온다
    SH={-1:(-.30,.02,1.045),1:(.30,.05,1.045)};tube([SH[-1],(-.12,.09,1.07),(.02,.10,1.075),(.15,.10,1.07),SH[1]],.030,b,9,6);tube([(.0,-.02,1.10),(.02,.10,1.075)],.034,s,9)
    for sg in(-1,1):
        x,y,z=SH[sg];solid(ell((x,y,z),(.066,.062,.062)),(x-.1,y-.1,z-.1),(x+.1,y+.1,z+.1),.010,s,'sh')
        E=(x+sg*.10,y+.10,.74);Hn=(x-sg*.02+sg*.06,y+.34,.50);tube([(x,y,z),(x+sg*.07,y+.03,.90),E],.034,b,9,5,r_end=.027);solid(ell(E,(.046,.046,.046)),tuple(np.array(E)-.07),tuple(np.array(E)+.07),.009,s,'el');tube([E,(E[0],E[1]+.12,.62),Hn],.028,b,9,5,r_end=.021)
        solid(ell(Hn,(.044,.056,.030)),tuple(np.array(Hn)-.08),tuple(np.array(Hn)+.08),.008,s,'hand')
        for k in range(4):tube([(Hn[0]+(k-1.5)*.020,Hn[1]+.035,Hn[2]),(Hn[0]+(k-1.5)*.028,Hn[1]+.095,Hn[2]-.02),(Hn[0]+(k-1.5)*.026,Hn[1]+.11,Hn[2]-.08)],.010,b,6,4,r_end=.006)
        # 꿇은 다리: 허벅지는 앞으로, 정강이는 뒤로 접혔다
        hx=-.10+sg*.13;kn=(sg*.27-.04,.38,.13);tube([(hx,-.08,.26),(hx+sg*.05,.15,.33),kn],.044,b,9,5,r_end=.034);solid(ell(kn,(.058,.056,.060)),tuple(np.array(kn)-.08),tuple(np.array(kn)+.08),.009,s,'knee');tube([kn,(kn[0]+sg*.02,.10,.075),(kn[0]+sg*.03,-.26,.05)],.034,b,9,5,r_end=.024);solid(ell((kn[0]+sg*.03,-.31,.045),(.042,.085,.036)),(kn[0]+sg*.03-.07,-.42,0),(kn[0]+sg*.03+.07,-.20,.10),.008,s,'foot')
    # 목테와 깨진 유리관: 곧은 원통, 위쪽은 들쭉날쭉 깨졌다
    cx,cy=.02,.02;cyl(.105,.05,(cx,cy,1.085),s,28,b=.012);cyl(.170,.055,(cx,cy,1.130),s,36,b=.014);cyl(.150,.02,(cx,cy,1.185),b,32,b=.004)
    n=60;rs=random.Random(6);J=[1.47+.10*math.sin(2*math.pi*i/n*2+1.0) for i in range(n)]
    pk=[(4,.17),(13,-.13),(20,.12),(28,-.15),(36,.20),(45,-.10),(53,.09)]
    for c,a in pk:
        for i in range(n):d=min(abs(i-c),n-abs(i-c));J[i]+=a*max(0,1-d/4.5)
    R0,R1=.142,.126;v=[];f=[]
    for i in range(n):
        a=2*math.pi*i/n;C,S_=math.cos(a),math.sin(a);v+=[(cx+R0*C,cy+R0*S_,1.19),(cx+R0*C,cy+R0*S_,J[i]),(cx+R1*C,cy+R1*S_,J[i]-.004),(cx+R1*C,cy+R1*S_,1.19)]
    front=lambda i:math.cos(2*math.pi*(i+.5)/n-math.pi/4)>.10                  # 보는 쪽은 살 사이로 속이 보이게 앞 유리를 낮춘다
    for i in range(n):
        if front(i):
            for q in(4*i+1,4*i+2):v[q]=(v[q][0],v[q][1],min(v[q][2],1.30+.055*math.sin(i*1.9)+.05*math.sin(i*.7+1)))
    for i in range(n):
        j=(i+1)%n
        for k in range(3):f.append((4*i+k,4*j+k,4*j+k+1,4*i+k+1))
    _mesh('tube',v,f,g2);cyl(R1-.004,.07,(cx,cy,1.19),lq,28);lathe([(R1-.002,1.26),(R1-.002,1.42)],(cx,cy,0),gi,28) if False else None
    solid(ell((cx-.01,cy-.01,1.34),(.070,.080,.075)).disp(lambda p:.008*np.sin(62*p[:,0]+12*np.sin(40*p[:,2]))),(cx-.12,cy-.12,1.22),(cx+.12,cy+.12,1.46),.008,M('brain',(.62,.56,.50),.5,noise=.2),'core')
    for k,(x,y,r) in enumerate(((.33,.42,12),(.18,.56,-24),(-.26,.52,40))):prism([(0,0),(.12,.02),(.05,.12)],.014,(x,y,.0),g2,.002,rot=r)
    tube([(cx+.10,cy+.12,1.20),(cx+.115,cy+.165,1.10),(.06,.27,.92)],.012,lq,7,5,r_end=.005)
@art('e_hull',foot=[[-1.5,-.35,1.5,.42]])
def e_hull():
    """추락한 원반 비행체의 외장 파편: 휜 껍질, 살대, 꺼져 가는 등 고리"""
    s=M('hl',(.40,.46,.52),.5,.3,.35,4,.6,.7);d=ink('in',(.08,.085,.095));e=glow('hl2',(.55,.85,.95),1.4);R=3.4
    def sh(u,v):
        a=math.radians(-27+54*u);z=2.75*v;zz=min(z,2.5+.28*math.sin(u*15)+.2*math.sin(u*37+1)-.8*max(0,u-.72)*3);c=.34*math.sin(math.pi*min(1,zz/2.8));return(R*math.sin(a),R-R*math.cos(a)-.28+c,zz)
    grid(sh,40,22,s,.075)
    for u in(.14,.32,.5,.68,.86):tube([tuple(np.array(sh(u,v))+(0,-.07,0)) for v in np.linspace(.02,.98,10)],.045,d,8)
    for v in(.30,.62):tube([tuple(np.array(sh(u,v))+(0,.045,0)) for u in np.linspace(.02,.98,24)],.014,d,6)
    for u in np.linspace(.08,.92,8):
        q=np.array(sh(u,.46))+(0,.05,0);cyl(.050,.03,tuple(q),e if int(u*20)%3 else d,14,axis='y')
    rubble([(-.55,.10,.24,6)],[s,plainstone('p0',(.40,.38,.35))],5,(.09,.20))
def hangdoor(kind):
    """미카엘라의 손끝에 이어진 문: 갈라진 마루에 박혀 기울었고, 검은 실이 문틀을 감는다"""
    c={'a':((.40,.26,.16),'panel',(1,.74,.38)),'b':((.42,.49,.53),'flat',(.62,.86,1)),'c':((.29,.20,.14),'plank',(1,.60,.28)),'d':((.52,.49,.43),'panel',(.98,.88,.62))}[kind];m=M('dr',c[0],.6,noise=.35,ns=5);g_=glow('lt',c[2],1.0);k=ink('thr',(.02,.018,.024),.35);o=tm('wd','oak_veneer_01',.6,color=(.36,.24,.15),rough=.6,grime=.5,edge=.3)
    with group() as g:
        frame(.94,1.86,.11,.16,m);v=[(-.47,-.03,0),(.47,-.03,0),(.47,-.03,1.86),(-.47,-.03,1.86)];_mesh('lt',v,[(0,1,2,3)],g_,False);box(.10,.004,1.86,(-.02,-.02,0),glow('l2',(1,.97,.88),1.0),0);leaf(.92,1.83,m,(-.46,.04,.01),34,c[1])
        for z,t in((1.48,6),(1.40,-5),(.62,4)):
            a=.60;tube([(-a,.10,z-t*.01),(0,.115,z),(a,.10,z+t*.01),(a,-.10,z+t*.01),(0,-.11,z),(-a,-.10,z-t*.01),(-a,.10,z-t*.01)],.020,k,8,0)
    T={'a':-9,'b':8,'c':-6,'d':11}[kind];s_=1 if T>0 else -1
    for ob in g.objs:ob.matrix_world=Matrix.Translation((0,0,-.02))@Matrix.Rotation(math.radians(T),4,'Y')@ob.matrix_world
    for j in range(3):x=s_*(.50+.05*j);tube([(x,.10,1.40-.4*j+.1*abs(s_)),(x+.10*s_,.30+.05*j,.75-.2*j),(x*.7,.62+.10*j,.10),(x*.35-.1*j,1.0+.06*j,.012),(-.1*j,1.35,.010)],.017,k,7,7,r_end=.010)
    for x,y,r,t in((-.62,.22,12,14),(.58,.26,-22,-12),(-.20,.36,75,8),(.30,.40,30,-9),(-.66,-.16,60,-12)):box(.40,.11,.03,(x,y,.05),o,.004,r,(t,0))
for q in 'abcd':art('e_hang_'+q,foot=[[-.6,-.12,.6,.2,.6]],lamp=(0,.7,'lamp',[1,.84,.60]))((lambda q=q:lambda:hangdoor(q))())
@art('e_sofa',foot=[[-.95,-.42,.95,.42]])
def e_sofa():
    """상담실 긴 소파와 쿠션"""
    c=cloth('so',(.44,.40,.33));w=tm('wd','oak_veneer_01',.6,color=(.40,.27,.17),rough=.5,grime=.4,edge=.25);p=cloth('cu',(.36,.46,.46));q=cloth('cu2',(.60,.46,.30))
    for x in(-.84,.84):
        for y in(-.32,.32):box(.06,.06,.13,(x,y,0),w,.008)
    solid(rbox((0,.02,.27),(.80,.38,.14),.05),(-.9,-.45,.1),(.9,.5,.45),.022,c);solid(rbox((0,-.31,.58),(.92,.12,.32),.08),(-1,-.5,.2),(1,-.1,.95),.022,c)
    for s in(-1,1):solid(rbox((s*.86,.02,.40),(.11,.41,.27),.07),(s*.86-.2,-.5,.1),(s*.86+.2,.5,.72),.022,c)
    for x in(-.39,.39):solid(rbox((x,.06,.46),(.375,.33,.075),.055),(x-.45,-.35,.36),(x+.45,.45,.56),.018,c)
    solid(rbox((-.52,-.12,.68),(.20,.07,.17),.06),(-.8,-.25,.46),(-.28,.03,.9),.016,p);solid(rbox((.55,-.10,.67),(.19,.07,.16),.06),(.3,-.25,.46),(.8,.05,.88),.016,q)
@art('e_frames',foot=[])
def e_frames():
    """벽에 건 액자 셋: 바다·숲·손"""
    w=tm('wd','oak_veneer_01',.6,color=(.36,.24,.15),rough=.5,grime=.3,edge=.2);pp=M('pp',(.74,.71,.62),.9,noise=.08)
    for x,z,a,b,c in((-.52,.10,.44,.56,(.30,.46,.54)),(.06,.0,.52,.40,(.34,.44,.30)),(.62,.12,.36,.50,(.60,.44,.34))):
        frame(a,b,.035,.04,w,z=z,b=.004);box(a+.02,.02,.035,(x*0+x,0,z),w,.003) if False else None
    for o in list(bpy.data.objects):pass
def _frames():
    w=tm('wd','oak_veneer_01',.6,color=(.36,.24,.15),rough=.5,grime=.3,edge=.2);pp=M('pp',(.74,.71,.62),.9,noise=.08)
    for i,(x,z,a,b,c) in enumerate(((-.54,.10,.40,.54,(.30,.46,.54)),(.04,.0,.50,.40,(.34,.44,.30)),(.60,.12,.34,.48,(.60,.44,.34)))):
        with group() as g:
            frame(a,b,.035,.04,w,b=.004);box(a+.07,.04,.035,(0,0,-.035),w,.004);box(a,.012,b,(0,-.005,0),pp,0);m=M('pc%d'%i,c,.9,noise=.2)
            if i==0:box(a*.72,.004,b*.36,(0,.004,b*.14),m,0);box(a*.72,.004,b*.30,(0,.004,b*.50),M('sk',(.66,.72,.70),.9),0)
            if i==1:
                for k in range(5):prism([(-.05,0),(.05,0),(0,.20)],.004,((k-2)*.075,.002,b*.18+.03*(k%2)),m,0,axis='y')
            if i==2:solid(ell((0,.005,b*.42),(.07,.010,.085)).u(cap((-.05,.005,b*.5),(-.075,.005,b*.74),.014),.02).u(cap((-.015,.005,b*.55),(-.02,.005,b*.82),.014),.02).u(cap((.02,.005,b*.55),(.03,.005,b*.80),.014),.02).u(cap((.05,.005,b*.5),(.075,.005,b*.70),.013),.02),(-.14,-.02,b*.2),(.14,.03,b*.95),.007,m)
        move(g.objs,(x,0,z))
REG['e_frames']['fn']=_frames
if __name__=='__main__':main()
