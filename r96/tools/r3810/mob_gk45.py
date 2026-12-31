"""시간수문장 45(gate45): 종탑 지붕 같은 투구를 쓴 떠 있는 청동 문지기. 왼팔에 톱니바퀴 방패, 오른손에 가시 철퇴. 다리 대신 청동 옷자락이 소용돌이치며 꼬리로 모인다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
NL=6;FL=.40;BR=.118
def skeleton():
    human(hip=.90,spine=1.00,chest=1.10,neck=1.30,head=1.32,sx=.315,sy=1.235,sz=-.02,el=(.490,1.000,-.040),wr=(.530,.790,.070),tx=.08,ty=.86,kn=(.08,.50,.02),an=(.08,.12,0),toe=.10,palm=.085)
    for n in 'LR':J['pd'+n]=('chest',J['ua'+n][1]+V(0,.02,0))
    J['faL']=('uaL',V(.480,1.000,.010));J['haL']=('faL',V(.400,.905,.225));HAND['L']=J['haL'][1]+nz(J['haL'][1]-J['faL'][1])*.07
    p='haR'
    for i in range(NL):J[f'f{i}']=(p if i==0 else f'f{i-1}',HAND['R']+V(0,-FL*i/NL,0))
    J['fb']=(f'f{NL-1}',HAND['R']+V(0,-FL,0))
    chain('rb','hips',[(0,.80,0),(.01,.60,-.005),(.035,.40,-.02),(.075,.22,-.05),(.13,.06,-.09)],K=260.,C=18.,g=.2,vmax=5.)
G=Grid((-.48,.0,-.46),(.48,1.70,.46),.0064);AR=Grid((-.76,.62,-.27),(-.12,1.56,.32),.0058);AL=Grid((.08,.40,-.27),(.94,1.56,.70),.0066);BL=Grid((-.20,-.20,-.20),(.20,.20,.20),.005);LK=Grid((-.05,-.075,-.05),(.05,.075,.05),.0036)
I3=np.eye(3);Z=(0,0,1);SN=nz(V(.42,.10,.90));SC_=V(.495,.845,.360)
CX=lambda y:np.interp(y,[.03,.22,.40,.60,.80,1.],[.140,.075,.035,.010,0,0]);CZ=lambda y:np.interp(y,[.03,.22,.40,.60,.80,1.],[-.100,-.050,-.020,-.005,0,0])
def shape():
    g=G
    # 투구: 원뿔 지붕. 챙, 돋을띠, 꼭대기 마루
    H=V(0,1.375,.035);g.lathe('helm',H,[(-.030,.222),(-.020,.234),(.006,.232),(.028,.208),(.080,.194),(.135,.160),(.180,.108),(.206,.052),(.216,.004)],sm=.004,sq=(1,1.04))
    g.lathe('helm',H,[(-.06,.176),(.012,.178)],cut=True,sm=.004)
    g.band('helm','helm',lambda x,y,z:np.abs(y-H[1]-.004)-.014,.011);g.band('helm','helm',lambda x,y,z:np.abs(y-H[1]-.058-.0*x)-.008,.008);g.band('helm','helm',lambda x,y,z:np.abs(y-H[1]-.140)-.008,.008)
    g.band('helm','helm',lambda x,y,z:np.maximum(np.abs(x)-.016,H[1]+.05-y)+0*z,.018)
    for i in range(16):a=2*np.pi*(i+.5)/16;g.ball('helm',H+V(np.sin(a)*.203,.033,np.cos(a)*.211),.0135,.002)
    for s in(1,-1):   # 소용돌이 돋을무늬
        for a0,y0,r0 in ((.55,.098,.034),(1.50,.096,.034),(2.45,.098,.034)):
            P=[]
            for t in np.linspace(0,1,13):
                th=t*2*np.pi*1.35;r=r0*(1-.72*t);a=s*(a0+np.cos(th)*r/.180);y=y0+np.sin(th)*r;R=np.interp(y,[.028,.080,.135,.180],[.208,.194,.160,.108]);P.append(H+V(np.sin(a)*R,y,np.cos(a)*R*1.04))
            for p,q in zip(P,P[1:]):g.cone('helm',p,q,.0085,.0085,.002)
    g.cone('void',(0,1.27,.035),(0,1.385,.045),.150,.166,.03)
    for s in(1,-1):g.slab('eye',(s*.068,1.330,.192),frame((-s*.16,1,-.1),(s*.36,0,1)),(.052,.0150,.014),.006,(0,0))
    # 어깨에 두른 넓은 청동 깃과 가슴
    g.lathe('mant',V(0,1.265,-.005),[(-.105,.350),(-.095,.360),(-.070,.348),(.0,.290),(.045,.226),(.057,.214)],sq=(1.10,.86),sm=.004);g.lathe('mant',V(0,1.265,-.005),[(-.12,.315),(-.02,.250),(.03,.17)],sq=(1.10,.86),cut=True,sm=.004)
    g.band('mant','mant',lambda x,y,z:np.abs(y-1.187)-.016,.010);g.band('mant','mant',lambda x,y,z:np.abs(y-1.300)-.010,.009)
    g.cone('tor',(0,1.20,-.01),(0,1.02,0),.236,.214,.05,(1.16,1,.96));g.cone('tor',(0,1.02,0),(0,.92,0),.214,.214,.03,(1.12,1,.98))
    for y0 in(1.115,1.055):g.band('tor','tor',lambda x,y,z,y0=y0:np.maximum(np.abs(y-y0-.06*np.abs(x))-.020,-z),.010)
    g.band('tor','tor',lambda x,y,z:np.maximum(np.abs(x)-.030,-z)+0*y,.014)
    # 허리띠: 번개무늬 칸을 새긴 넓은 띠
    g.lathe('belt',V(0,.945,0),[(-.045,.246),(-.036,.256),(.036,.256),(.045,.246)],sq=(1.10,.98),sm=.004)
    for i in range(14):
        a=2*np.pi*(i+.5)/14;o=V(np.sin(a),0,np.cos(a));c=V(o[0]*.282,.945,o[2]*.251);M=frame((0,1,0),o);g.slab('belt',c+o*.000,M,(.036,.024,.010),.004);g.slab('belt',c+o*.008,M,(.022,.012,.010),.002,cut=True)
    # 옷자락: 세 겹이 비스듬히 감기며 꼬리로 모인다
    def robe(R,tw,n,am,o=0.):
        ys=[p[0] for p in R][::-1];rs=[p[1] for p in R][::-1]
        def f(x,y,z):
            X=x-CX(y);Zz=z-CZ(y);a=np.arctan2(X,Zz);r=np.interp(y,ys,rs);u=a*n+tw*(.95-y)+o;w=np.clip((.93-y)/.25,0,1);s=np.sin(u);return (np.hypot(X,Zz*1.04)-r*(1+am*w*(s*.75+.25*np.sin(2*u+.7)-.35*np.abs(s)**3)))*.72
        return f
    L1=[(.96,.236),(.85,.276),(.72,.322),(.60,.346),(.50,.340)];L2=[(.96,.22),(.80,.256),(.62,.300),(.46,.296),(.32,.245),(.22,.190)];L3=[(.96,.18),(.70,.23),(.48,.240),(.34,.198),(.22,.132),(.12,.068),(.035,.006)]
    hem=lambda y0,am,ph:lambda x,y,z:(y0+am*np.sin(np.arctan2(x-CX(y),z-CZ(y))+ph)+.018*np.sin(4*np.arctan2(x,z)+ph))-y
    for k,L,tw,n,am,h in (('r1',L1,3.4,6,.125,(.650,.095,.6)),('r2',L2,5.6,5,.140,(.400,.090,2.6)),('r3',L3,8.5,4,.170,None)):
        f=robe(L,tw,n,am);h_=hem(*h) if h else (lambda x,y,z:.02-y);g.add(k,V(-.45,.0,-.44),V(.45,.96,.44),lambda x,y,z:np.maximum(np.maximum(f(x,y,z),h_(x,y,z)),y-.955),.002)
        if h:   # 밑단 테
            g.band(k,k,lambda x,y,z:np.abs(h_(x,y,z)+.020)-.011,.009)
    def arm(q,n,s):
        a,e,w=(J[k+n][1] for k in('ua','fa','ha'));m=lambda x,y,z:V(s*x,y,z);d=nz(w-e);ax=nz(m(.62,.78,0))
        for i,(r,lo,hi) in enumerate(((.146,.050,.138),(.166,-.014,.070),(.180,-.080,.004),(.188,-.146,-.062))):   # 겹친 어깨판
            def f(x,y,z,r=r,lo=lo,hi=hi):
                X,Y,Zz=x-a[0],y-a[1],z-a[2];h=X*ax[0]+Y*ax[1];u=np.sqrt(X*X+Y*Y+(Zz/1.10)**2);return np.maximum(np.maximum(np.abs(u-r)-.0095-.006*np.clip((lo+.020-h)/.008,0,1),h-hi),np.maximum(lo-h,-(X*s*.95+Y*.55+.07)))*.92
            q.add('pd'+n,a-.22,a+.22,f,.002)
        q.ball('pd'+n,a+ax*.153,.034,.006)
        q.cone('ua'+n,a,e,.094,.082,.03)
        for t0,t1,r0 in ((.42,.66,.106),(.60,.84,.102),(.78,1.02,.098)):q.cyl('ua'+n,a*(1-t0)+e*t0,a*(1-t1)+e*t1,r0*.92,r0,rd=.006)
        q.ball('fa'+n,e,.086);q.cone('fa'+n,e,w,.072,.062,.02);q.cyl('fa'+n,e*.72+w*.28,e*.10+w*.90,.084,.100,rd=.006);q.cyl('fa'+n,e*.16+w*.84,e*.06+w*.94,.109,rd=.006)
        q.cyl('fa'+n,e+m(.055,0,0),e+m(.088,0,0),.036,rd=.005)
        h=HAND[n];u=d;zz=nz(V(0,0,1.)-u*u[2]);xo=np.cross(u,zz);q.slab('ha'+n,w+u*.040,np.stack([xo,u,zz],1),(.034,.046,.052),.012)
        for i in range(4):q.slab('ha'+n,w+u*(.092)+zz*(.040-.027*i)-xo*s*(-.004),np.stack([xo,u,zz],1),(.036,.026,.0125),.009,sm=.002)
        q.slab('ha'+n,w+u*.050+zz*.058,np.stack([xo,u,zz],1),(.022,.036,.014),.008)
    arm(AR,'R',-1);arm(AL,'L',1)
    # 톱니바퀴 방패
    q=AL;c=SC_;N=SN;M=frame((0,1,0),N);RS=.305
    q.cyl('sh',c-N*.022,c+N*.020,RS,rd=.008);q.cyl('sh',c+N*.010,c+N*.036,RS-.004,rd=.007);q.cyl('sh',c+N*.022,c+N*.06,RS-.034,cut=True,rd=.004)
    for i in range(16):a=2*np.pi*i/16;o=M@V(np.sin(a),np.cos(a),0);q.slab('sh',c+o*(RS+.026),np.stack([np.cross(o,N),o,N],1),(.032,.044,.023),.007,(.18,0))
    q.cyl('sh',c+N*.010,c+N*.040,.182,rd=.006);q.cyl('sh',c+N*.030,c+N*.06,.154,cut=True,rd=.003);q.cyl('sh',c,c+N*.046,.080,rd=.008);q.ball('sh',c+N*.040,.054,.006)
    for i in range(12):a=2*np.pi*(i+.5)/12;o=M@V(np.sin(a),np.cos(a),0);q.ball('sh',c+o*(RS-.017)+N*.036,.0170,.002)
    for i in range(8):a=2*np.pi*i/8;o=M@V(np.sin(a),np.cos(a),0);q.ball('sh',c+o*.118+N*.026,.0195,.003);q.slab('sh',c+o*.226+N*.022,np.stack([np.cross(o,N),o,N],1),(.015,.042,.012),.004)
    q.cyl('sh',c-N*.030,c-N*.060,.030,rd=.004);q.cone('sh',c-N*.03+M@V(0,.09,0),c-N*.03+M@V(0,-.09,0),.018,.018,.01)
    # 가시 철퇴와 사슬
    q=BL;q.ball('ball',(0,0,0),BR,.002);t=(1+5**.5)/2
    D=[nz(V(*v)) for v in ((0,1,t),(0,-1,t),(0,1,-t),(0,-1,-t),(1,t,0),(-1,t,0),(1,-t,0),(-1,-t,0),(t,0,1),(-t,0,1),(t,0,-1),(-t,0,-1))]
    for v in D:q.cyl('ball',v*(BR-.012),v*(BR+.012),.040,.034,rd=.004,sm=.004);q.cyl('ball',v*(BR),.0+v*(BR+.070),.029,.002,rd=.001,sm=.003)
    A=np.linspace(0,2*np.pi,17);P=[V(np.sin(a)*.020,np.cos(a)*.036,0) for a in A]
    for p,r in zip(P,P[1:]):LK.cone('lk',p,r,.0092,.0092,.002)
    g.F['all']=np.min([g.F[k] for k in list(g.F)],0)
    for q in(AR,AL):q.F['all']=np.min([q.F[k] for k in list(q.F)],0)
    p=lambda k,t,b,kind,gg,**z:part(gg,[k],t,b,kind,id=k,**{**dict(hard=52,ao='all'),**z})
    def rw(P_):   # 옷자락은 아래로 갈수록 꼬리 뼈를 따른다
        W=np.zeros((len(P_),len(NAMES)));t=np.interp(P_[:,1],[.06,.22,.40,.60,.80,.90],[4,3,2,1,.0,-1.]);K_=['hips','rb0','rb1','rb2','rb3','rb3'];t=t+1
        for i in range(len(P_)):j=int(min(t[i],4));f=t[i]-j;W[i,IX[K_[j]]]+=1-f;W[i,IX[K_[j+1]]]+=f
        return top4(W)
    p('helm',1900,'head','brz',g,den=1.3);p('void',200,'head','void',g,den=.6);p('eye',90,'head','eye',g,den=1.2);p('mant',760,'chest','brz',g,den=1.1);p('tor',520,lambda P_:top4(one(P_,'chest')*np.clip((P_[:,1]-.97)/.10,0,1)[:,None]+one(P_,'hips')*(1-np.clip((P_[:,1]-.97)/.10,0,1))[:,None]),'brz',g);p('belt',720,'hips','brz',g)
    p('r1',1500,rw,'robe',g);p('r2',1200,rw,'robe',g);p('r3',900,rw,'robe',g)
    for q,n in((AR,'R'),(AL,'L')):p('pd'+n,640,'pd'+n,'brz',q);p('ua'+n,300,'ua'+n,'brz',q);p('fa'+n,360,'fa'+n,'brz',q);p('ha'+n,300,'ha'+n,'brz',q)
    p('sh',1900,'faL','brz',AL,den=1.2)
    part(BL,['ball'],760,'fb','brz',1.1,hard=40,ao='ball',id='ball',off=J['fb'][1])
    for i in range(NL):
        part(LK,['lk'],84,f'f{i}','link',.8,hard=60,ao='lk',id='lk');P_=PARTS[-1];c=HAND['R']+V(0,-FL*(i+.5)/NL,0);R_=E_(0,90*(i%2)+20,0);P_['Rk']=(R_,c);P_['P']=P_['P']@R_.T+c
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);g=p['g'];kid=p['id']
    if kid=='lk':R_,c=p['Rk'];q=(q-c)@R_;n=n@R_
    if k=='eye':c=np.tile(V(255,206,84),(m,1));return c
    Q,N,ao,cv,cw=field(g,q,n,p['ao']);x,y,z=q.T
    if k=='void':return np.tile(V(16,13,10),(m,1))
    f0,f1,f2=fbm(Q,4,2),fbm(Q,14,1),fbm(Q,55,4);b=V(122,98,60) if k!='robe' else V(104,86,54)
    c=mixc(np.tile(b,(m,1)),b*V(.56,.52,.48),np.clip(.30+f0*.8+f1*.4,0,1)*.66);c=mixc(c,(216,180,116),np.clip(cv*1.45+cw*.12+.16*f2-.10,0,1)*.62);c=mixc(c,(70,86,62),np.clip(f1*1.3-.35*f0-.36,0,1)*.52);c=mixc(c,(30,23,15),np.clip(ao*1.40-.22,0,1)*.82)
    if k=='robe':c=c*np.interp(y,[.03,.55,.95],[.78,.95,1.])[:,None]
    if kid=='helm':   # 챙 아래는 그늘
        c=c*np.where((n[:,1]<-.5)|((np.hypot(x,z-.035)<.19)&(y<1.385)),.35,1.)[:,None]
    return finish(c,N,n,ao,cv,cw,1.15,1.)
# ── 동작. bd 철퇴가 향하는 각(높이, 옆), bs 사슬이 휘는 쪽
ST=dict(hip=(0,.030,0),hipR=(4,-8,0),spine=(3,0,0),chest=(4,-4,0),neck=(0,0,0),head=(-4,10,0),aL=(.360,-.215,.300),aR=(-.500,-.340,.120),poL=(1,-.2,-.5),poR=(-1,-.1,-.6),shL=(0,0,0),shR=(0,0,0),bd=(-90,0),bs=(0,0,0))
def idle(t):
    """물속처럼 떠서 천천히 오르내린다. 철퇴가 늦게 흔들리고 투구가 좌우를 살핀다"""
    p=t/3.2;return plus(ST,hip=(.016*S_(p,.10),.032*S_(p),0),hipR=(1.6*S_(p,-.10),2.4*S_(p,.05),1.8*S_(p,.1)),chest=(2.0*S_(p,-.16),2.2*S_(p,-.10),-1.4*S_(p)),head=(1.4*S_(p,-.2),12*S_(p,-.25),0),aL=(.006*S_(p,-.2),.016*S_(p,-.22),.010*S_(p,-.1)),aR=(-.012*S_(p,-.2),.020*S_(p,-.22),.016*S_(p,.05)),bd=(8*S_(p,-.35),0),bs=(0,0,.012*S_(p,-.3)))
WT=1.08
def walk(t):
    """방패를 앞세우고 앞으로 기울어 미끄러진다. 한 번 나아갈 때마다 몸이 출렁이고 철퇴가 뒤로 끌린다"""
    p=t/WT;b=dict(ST);b.update(hip=(.030*S_(p),.030+.034*S_(2*p),.0),hipR=(15+3*S_(2*p,-.1),-10*C_(p,-.02)-4,5*S_(p,-.04)),spine=(5,2*C_(p,-.06),-2*S_(p)),chest=(6+2.5*S_(2*p,-.16),12*C_(p,-.10),-4*S_(p,-.08)),head=(-20-2*S_(2*p,-.2),-6*C_(p,-.1)+4,0),aL=(.350,-.190+.018*S_(2*p,-.2),.320+.030*C_(p)),aR=(-.500,-.310+.024*S_(2*p,-.2),.100+.130*C_(p,-.06)),bd=(-108+22*C_(p,-.24),0),bs=(0,0,-.03*C_(p,-.2)));return b
wr0=(-.52,.78,.12)
AT=track([(0,dict(ST,gL=0,gR=0,wR=wr0)),
 (.12,dict(hip=(.0,-.010,-.040),hipR=(10,-14,0),spine=(4,-4,0),chest=(8,-14,0),head=(-14,26,0),gR=.6,wR=(-.60,.92,-.10),bd=(-150,-10),bs=(0,-.04,.02),aL=(.34,-.20,.26))),
 # 철퇴를 뒤에서 머리 위로 휘돌린다
 (.27,dict(hip=(.0,.050,-.150),hipR=(-6,-26,0),spine=(-4,-8,0),chest=(-10,-20,2),head=(4,48,0),gR=1,wR=(-.52,1.50,-.22),poR=(-.7,-.2,-1),shR=(0,.04,-.05),bd=(-205,-15),bs=(0,.05,-.02),aL=(.26,-.24,.20))),
 (.40,dict(hip=(.0,.070,-.200),hipR=(-9,-30,0),spine=(-6,-10,0),chest=(-13,-23,3),head=(8,56,0),wR=(-.48,1.60,-.28),shR=(0,.05,-.06),bd=(-222,-15),bs=(0,.07,-.03),aL=(.20,-.26,.16))),
 (.455,dict(hip=(.0,.020,.050),hipR=(9,-4,0),spine=(3,0,0),chest=(6,0,0),head=(-14,4,0),wR=(-.38,1.56,.32),shR=(0,.02,.0),bd=(-262,-6),bs=(0,.02,-.09),aL=(.40,-.22,.16))),
 # 앞으로 내리꽂는다. 사슬이 곧게 펴진다
 (.50,dict(hip=(.0,-.060,.200),hipR=(18,20,0),spine=(7,8,0),chest=(12,16,-1),head=(-30,-36,0),wR=(-.17,1.16,.74),poR=(-1,-.1,-.3),shR=(.02,-.01,.06),bd=(-368,6),bs=(0,.015,.0),aL=(.44,-.20,.02))),
 (.545,dict(hip=(.0,-.085,.215),hipR=(20,23,0),chest=(14,18,-1),wR=(-.16,1.06,.75),bd=(-385,6),bs=(0,.03,.02))),
 (.68,dict(hip=(.0,-.070,.200),hipR=(17,18,0),spine=(7,7,0),chest=(11,14,-1),head=(-26,-30,0),gR=1,wR=(-.22,1.02,.66),shR=(0,0,.04),bd=(-428,4),bs=(0,-.01,.04),aL=(.42,-.21,.10))),
 (.84,dict(hip=(.0,.0,.080),hipR=(9,-2,0),spine=(4,0,0),chest=(6,0,0),head=(-10,8,0),gR=.5,wR=(-.44,.92,.36),shR=(0,0,0),poR=ST['poR'],bd=(-468,2),bs=(0,0,-.02),aL=(.37,-.215,.26))),
 (.93,dict(bd=(-443,0),bs=(0,0,.01),gR=0)),(1.,dict(ST,gL=0,gR=0,wR=wr0,bd=(-450,0)))],1.)
HT=track([(0,ST),(.05,dict(hip=(.0,.040,-.100),hipR=(-9,10,4),spine=(-4,3,1),chest=(-10,12,4),head=(-18,16,8),aL=(.44,-.10,.24),aR=(-.60,-.16,.02),bd=(-60,0),bs=(0,0,-.04))),(.14,dict(hip=(.0,-.010,-.070),hipR=(9,-8,-2),chest=(12,-6,-2),head=(12,0,-6),aL=(.35,-.25,.30),aR=(-.49,-.36,.14),bd=(-118,0),bs=(0,0,.04))),(.27,dict(hip=(0,.020,-.025),chest=(3,-3,0),bd=(-80,0),bs=(0,0,0))),(.44,ST)],.44)
# 떠 있던 힘이 풀려 옷자락부터 바닥에 주저앉고, 방패 쪽으로 엎어진다
DT=track([(0,dict(ST)),(.10,dict(hip=(.0,.070,-.090),hipR=(-10,10,5),spine=(-4,3,1),chest=(-12,12,5),head=(-20,14,8),aL=(.46,-.06,.22),aR=(-.62,-.06,.0),bd=(-50,0),bs=(0,0,-.04))),
 (.34,dict(hip=(.02,-.095,-.020),hipR=(6,-2,-3),spine=(5,0,0),chest=(12,-4,-3),head=(16,0,-8),aL=(.40,-.20,.30),aR=(-.50,-.28,.18),bd=(-112,0),bs=(0,0,.03))),
 (.52,dict(hip=(.03,-.165,.02),hipR=(20,-4,-4),spine=(9,0,0),chest=(18,-4,-4),head=(4,0,-10),aL=(.42,-.14,.30),aR=(-.52,-.16,.22),bd=(-55,-20),bs=(0,.03,.02))),
 (.80,dict(hip=(.04,-.400,.10),hipR=(58,-4,-6),spine=(12,0,0),chest=(16,0,-4),head=(-6,8,-14),aL=(.46,-.02,.16),aR=(-.54,.06,.16),bd=(-14,-30),bs=(0,.02,.0))),
 (.98,dict(hip=(.04,-.510,.15),hipR=(84,-4,-6),spine=(8,0,0),chest=(8,0,-3),head=(-12,16,-16),aL=(.50,.06,.06),aR=(-.56,.18,.08),bd=(-2,-34),bs=(0,.0,.0))),
 (1.10,dict(hip=(.04,-.455,.155),hipR=(80,-4,-6),chest=(5,0,-3))),(1.24,dict(hip=(.04,-.510,.16),hipR=(84,-4,-6),chest=(9,0,-3))),(1.6,dict(head=(-13,18,-17)))],1.6)
def clips():
    OPT.update(sole=((-.12,.10),(-.12,-.05)),leg=.0,floor=.03)
    def post(G,T,q):
        for n in 'LR':G['pd'+n]=half(G['chest'],G['ua'+n],.40);T['pd'+n]=T['chest']+G['chest']@(RP['pd'+n]+np.asarray(q.get('sh'+n,(0,0,0)),float)-RP['chest'])
        H=T['haR']+G['haR']@(HAND['R']-RP['haR']);e,y=np.radians(np.asarray(q['bd'],float));d=V(np.cos(e)*np.sin(y),np.sin(e),np.cos(e)*np.cos(y));s=np.asarray(q['bs'],float);t=np.linspace(0,1,NL+1)[:,None];P=H+d*FL*t+s*4*t*(1-t)
        P[:,1]=np.maximum(P[:,1],np.linspace(.03,BR+.055,NL+1))
        for i in range(NL):G[f'f{i}']=al(V(0,-1,0),P[i+1]-P[i]);T[f'f{i}']=P[i]
        G['fb']=G[f'f{NL-1}'];T['fb']=P[-1]
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.66,1.14,1.04)
