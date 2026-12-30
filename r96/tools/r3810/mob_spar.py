"""검은 고리의 대련생(samRopeSparrer): 온몸을 검은 밧줄과 붕대로 감은 거구, 눈까지 가린 머리띠, 어깨를 둘러싼 링 밧줄과 네 기둥, 실타래처럼 뭉친 두 주먹. 발을 구르며 재다가 뒷손을 곧게 꽂는다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
HC=V(0,1.515,.040)
def skeleton():
    human(hip=.80,spine=.92,chest=1.06,neck=1.375,head=1.425,sx=.262,sy=1.270,sz=-.020,el=(.405,1.035,-.045),wr=(.480,.830,.040),tx=.140,ty=.77,kn=(.185,.440,.050),an=(.215,.110,-.015),toe=.185,palm=.110,fingers=False)
    ring(10,.905,.205,.180,.30,(.050,.090),K=90.,C=8.,g=.5)
    chain('ta','head',[(.02,1.565,-.100),(.05,1.585,-.190),(.08,1.560,-.330)],'free',K=70.,C=6.,g=.25,floor=.05);chain('tb_','head',[(-.01,1.560,-.100),(-.05,1.555,-.180),(-.10,1.500,-.290)],'free',K=60.,C=5.5,g=.3,floor=.05)
    d=nz(J['haR'][1]-J['faR'][1]);w=J['haR'][1];chain('rb','haR',[w+V(-.055,-.01,.045),w+V(-.062,-.07,.055),w+V(-.066,-.150,.060)],'free',K=60.,C=5.,g=.8,floor=.05)
G=Grid((-.74,-.01,-.42),(.74,1.52,.44),.0068);H=Grid((-.17,1.32,-.24),(.17,1.68,.20),.0044)
def saw(n,am,sk=1,ph=0.,nn=.35):return lambda t,a:am*(((t*n+sk*a/np.pi+ph+nn*np.sin(a+t*7+ph*9)+.18*np.sin(2*a-t*11))%1)**.75-.45)
CR=[];RT=np.radians(17)
def TL(p):
    q=p-V(0,1.30,-.025);return V(q[0],1.27+q[1]*np.cos(RT)+q[2]*np.sin(RT),-.025+q[2]*np.cos(RT)-q[1]*np.sin(RT))   # 앞으로 숙이는 몸이라 링은 뒤로 눕혀 둔다: 서면 수평
def loop(y,rx,rz,sag,ph,n=44):
    A=np.linspace(0,2*np.pi,n+1);sg=lambda v:np.sign(v)*np.abs(v)**.62;return [TL(V(rx*sg(np.sin(a)),y-sag*(1-abs(np.sin(2*a)))**1.5+.008*np.sin(3*a+ph),-.025+rz*sg(np.cos(a)))) for a in A]
LP=[(1.315,.405,.290,.030,0.),(1.215,.420,.305,.070,1.)]
def coil(g,f,a,b,r0,r1,n,rt,sk=1,ph=0.,ex=1.,pz=1.05,tilt=.35,sd=0):
    """팔다리를 감는 밧줄: 조금씩 기운 고리 n 개와 가로지르는 한 가닥"""
    d=nz(b-a);L=np.linalg.norm(b-a);x=nz(np.cross(d,(0,0,1.)));y=np.cross(d,x);rg=np.random.default_rng(int(ph*100)+sd)
    for i in range(n):
        t0=(i+.5)/n;tl=sk*tilt*(1 if i%3 else -.8)*rg.uniform(.6,1.3);q=rg.uniform(0,6.28);P=[]
        for A in np.linspace(0,2*np.pi,17):
            t=np.clip(t0+tl*np.sin(A+q)*.5*(r0+r1)/L,-.06,1.06);r=(r0*(1-t)+r1*t)*ex;P.append(a+d*L*t+(x*np.cos(A)+y*np.sin(A)*pz)*r)
        g.tube(f,P,[rt*rg.uniform(.82,1.15)]*17,.004,m=6)
def shape():
    g=G;h=H
    # 머리: 감은 붕대와 매듭
    h.cone('head',HC+V(0,.018,-.006),HC+V(0,-.052,.014),.106,.078,.04,(.94,1.04,1.06));h.cone('head',(0,1.36,-.014),(0,1.48,.006),.092,.076,.03)
    for i,(y,tx_,tz_,r) in enumerate(((.075,.10,.25,.086),(.045,-.16,.05,.104),(.018,.12,-.10,.110),(-.012,-.08,.12,.108),(-.040,.16,-.05,.098),(-.070,-.12,.10,.086),(.030,.42,.15,.108),(-.020,-.45,.10,.106))):
        P=[HC+V(np.sin(a)*r*.95,y+tx_*np.sin(a)*r+tz_*np.cos(a)*r,np.cos(a)*r*1.07-.002) for a in np.linspace(0,2*np.pi,15)];h.tube('head',P,[.0175]*15,.004,m=6)
    h.ball('head',HC+V(.005,.048,-.118),.030,.010);h.cone('head',HC+V(-.02,.052,-.118),HC+V(.03,.044,-.118),.021,.021,.006);h.F['all']=h.F['head']
    # 몸통
    g.cone('body',(0,1.250,-.020),(0,1.05,.0),.186,.156,.06,(1.26,1,1));g.cone('body',(-.190,1.285,-.022),(.190,1.285,-.022),.122,.122,.06);g.cone('body',(0,1.06,.0),(0,.90,.0),.154,.162,.04,(1.14,1,.96));g.cone('body',(0,1.30,-.040),(0,1.40,-.018),.130,.104,.06)
    for s in (1,-1):g.cone('body',(s*.050,1.215,.108),(s*.150,1.235,.085),.066,.070,.04)
    g.cone('body',(-.04,.83,-.005),(.04,.83,-.005),.142,.142,.05,(1.1,1,.95))
    g.F['trunk']=g.F['body'].copy()
    for s in (1,-1):
        for i in range(5):
            u=i/4;P=[V(s*(.035+.055*u+.10*np.sin(A)*(.5+.5*u)),1.315-.02*u+(.155+.03*u)*np.cos(A)*(.55+.2*u)-.05*np.sin(A)*0,-.020+np.sin(A+.0)*0+(.150+.035*(1-u))*np.cos(A*1.0+np.pi/2)) for A in np.linspace(0,2*np.pi,19)];g.tube('body',P,[.021]*19,.005,m=6)
    coil(g,'body',V(0,1.33,-.022),V(0,1.06,.0),.232,.186,4,.031,1,.3,1.,.84,.30)
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q+n][1] for q in ('ua','fa','ha','th','si','ft'));T=TOE[n];d=nz(w-e);C=HAND[n]
        g.ball('body',a,.126,.05);g.cone('body',a,e,.115,.096,.03,(1,1,1.05));g.ball('body',e,.097,.02);g.cone('body',e,w,.100,.086,.03,(1,1,1.05));coil(g,'body',a+(e-a)*-.10,e,.122,.095,3,.034,s,.1,sd=n=='L');coil(g,'body',e,w,.099,.087,3,.032,-s,.4,sd=n=='L')
        f='fi'+n;g.ball(f,C,.136,.02);r_=np.random.default_rng(3+s);u0=nz(np.cross(d,(0,0,1.)))
        for i in range(8):
            ax=nz(r_.normal(0,1,3)*.8+d*(.9 if i%3==0 else .0));x=nz(np.cross(ax,(.3,1,.2)));y=np.cross(ax,x);off=r_.uniform(-.065,.065);rr=np.sqrt(.139**2-off**2);P=[C+ax*off+(x*np.cos(a_)+y*np.sin(a_))*rr for a_ in np.linspace(0,2*np.pi,15)];g.tube(f,P,[.0310]*15,.004,m=6)
        g.cone('body',t+V(0,.02,0),k,.150,.120,.04,(1,1,1.06));g.cone('body',k,c+V(0,.01,0),.120,.084,.03,(1,1,1.08));coil(g,'body',t+V(0,-.03,0),k,.146,.120,3,.036,s,.3,sd=n=='L');coil(g,'body',k,c+V(0,.015,0),.120,.084,3,.034,-s,.6,sd=n=='L')
        f='ft'+n;g.cone(f,c+V(0,-.02,-.030),T+V(0,.036,-.060),.070,.058,.04,(1.05,1,1),saw(3,.010,s,.2));g.cone(f,T+V(0,.036,-.075),T+V(0,.024,-.018),.060,.048,.03,(1.10,.95,1),saw(2,.008,s,.5));g.plane(f,p=V(0,.004,0),n=(0,-1,0),sm=.010)
    # 링 밧줄과 네 기둥
    for i,(y,rx,rz,sg_,ph) in enumerate(LP):P=loop(y,rx,rz,sg_,ph);g.tube('rope',P,[.0300]*len(P),.002,m=7)
    for sx in (1,-1):
        for sz_ in (1,-1):
            b=TL(V(sx*.372,1.300,-.025+sz_*.270));CR.append(b);g.cyl('post',b+V(0,-.050,0),b+V(0,.105,0),.0290,rd=.004);g.cyl('post',b+V(0,.030,0),b+V(0,.125,0),.0400,.0480,rd=.003,hollow=.012);g.cyl('post',b+V(0,.020,0),b+V(0,.050,0),.0560,rd=.005)
            g.add('post',b+V(-.06,.08,-.06),b+V(.06,.16,.06),lambda x,y,z,b=b:-(y-b[1]-.088-.026*np.abs(np.sin(2.5*np.arctan2(x-b[0],z-b[2])+b[0]*9))),.001,cut=True)
    g.cone('rope',(0,1.36,-.13),V(0,1.355,-.325),.024,.024,.006)
    for s in (1,-1):g.cone('rope',(s*.21,1.355,-.03),(s*.40,1.340,-.03),.024,.024,.006)
    g.F['ropes']=np.minimum(g.F['rope'],g.F['post']);g.F['fist']=np.minimum(np.minimum(g.F['fiL'],g.F['fiR']),g.F['body']);g.F['all']=np.min([g.F[k] for k in('body','ftL','ftR')],0)
    p=lambda k,t,b,kind='wrap',gg=g,**z:part(gg,k if isinstance(k,list) else [k],t,b,kind,id=k if isinstance(k,str) else k[0],**z)
    p('body',5200,lambda P:wbody(P,.026),ao='all');p('head',1200,hw,gg=h,ao='all',den=1.2);p('rope',1500,'chest','rope',ao='ropes',den=.95);p('post',640,'chest','iron',ao='ropes',hard=40)
    for n in 'LR':p('fi'+n,1000,'ha'+n,ao='fist',den=1.05);p('ft'+n,420,lambda P,n=n:boot(P,n),ao='all')
    # 허리천과 어깨끈
    for i,(y,ri) in enumerate(((.985,.006),(.935,.012),(.890,.008))):
        def f(an,t,j,y=y,ri=ri,i=i):
            o=V(np.sin(an),0,np.cos(an));yy=y+.036*(.5-t)*2+.014*np.sin(an+i*2.3);return o*(g.surf(['trunk'],yy,an)+.008+ri+.010*np.sin(t*np.pi))+V(0,yy,0),o
        band(f,22,3,lambda A:wbody(A,.04,ARM),80+i)
    for s in (1,-1):
        for zs,A_,B_ in ((1,(.030,1.000),(.120,1.375)),(-1,(.010,1.000),(.085,1.385))):
            nn=nz(V(B_[1]-A_[1],-(B_[0]-A_[0])));plate(g,['trunk'],[[(s*(A_[0]*(1-t)+B_[0]*t+nn[0]*(.058-.018*t)*u),A_[1]*(1-t)+B_[1]*t+nn[1]*(.058-.018*t)*u) for u in((1,.35,-.35,-1) if s>0 else (-1,-.35,.35,1))] for t in np.linspace(0,1,8)],lambda A:wbody(A,.04,ARM),'cloth',7+s+zs,off=.012+.004*(s>0),th=.010,zs=zs)
    drape(g,['trunk'],0,2*np.pi,34,5,.900,lambda u:.250+.075*np.sin(u*2*np.pi*4+.6),.014,lambda u:.42,'cloth',41,ns=10,seg0=.47,L0=.30,wav=.020,th=.008,jag=.55,over=.70,den=1.)
    # 머리띠 꼬리, 손목 띠
    b2=lambda a,b:(lambda t:{a:1-t,b:t} if t<1 else {b:1.})
    leaf([(.01,1.565,-.125),(.04,1.590,-.180),(.065,1.580,-.260),(.085,1.530,-.345),(.105,1.515,-.400)],[.018,.034,.040,.030,.006],V(.3,1,.2),b2('ta0','ta1'),'cloth',51,fold=.3,th=.005,nu=2,jag=.22);leaf([(-.005,1.560,-.125),(-.04,1.560,-.180),(-.085,1.515,-.260),(-.125,1.450,-.320)],[.018,.032,.034,.006],V(-.3,1,-.2),b2('tb_0','tb_1'),'cloth',52,fold=.3,th=.005,nu=2,jag=.22)
    d=nz(J['haR'][1]-J['faR'][1]);w=J['haR'][1]-d*.012;x=nz(np.cross(d,(0,0,1.)));y=np.cross(d,x)
    def f(an,t,j):o=x*np.sin(an)+y*np.cos(an);return w+d*(t-.5)*.040+o*(.086+.004*np.sin(t*np.pi)),o
    band(f,14,1,lambda A:one(A,'haR'),90,'gold')
    for i,(q,sd) in enumerate((((-.012,0,0),53),((.014,0,.010),54))):leaf([w+V(-.060,-.01,.050),w+V(-.066,-.055,.058)+V(*q),w+V(-.070,-.110,.062)+V(*q)*1.6,w+V(-.072,-.165+.03*i,.062)+V(*q)*2],[.010,.015,.015,.012],V(-.5,0,1),b2('rb0','rb1'),'gold',sd,fold=.3,th=.004,jag=.2)
ARM=[k+n for k in('ua','fa','ha') for n in 'LR']
def band(f,nu,nv,W,sd,kind='cloth',th=.010):
    from core import _two
    A=[];O=[];uv=[];uw=[]
    for side in (1,-1):
        for it in range(nv+1):
            for i in range(nu+1):a=2*np.pi*(i%nu)/nu;t=it/nv;p_,o=f(a,t,i%nu);A.append(p_+(o*th if side>0 and 0<it<nv else o*th*.5 if side>0 else 0));O.append(o);uv.append((2*i/nu-1,t));uw.append((2*np.pi*i/nu*.15,t*.07))
    A=np.array(A,float);_two(A,nv+1,nu+1,W(A),np.array(uv),np.array(uw),kind,sd,1.,np.array(O))
def hw(P):
    t=np.clip((P[:,1]-1.395)/.070,0,1);t=t*t*(3-2*t);W=np.zeros((len(P),len(NAMES)));W[:,IX['head']]=t;W[:,IX['neck']]=1-t;return W
def boot(P,n):
    W=np.zeros((len(P),len(NAMES)));t=np.clip((P[:,1]-.115)/.05,0,1);t=t*t*(3-2*t);W[:,IX['si'+n]]=t;W[:,IX['ft'+n]]=1-t;return W
BK=V(80,75,71)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k in('cloth','gold'):
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,5,2),fbm(q,14,1),fbm(q,50,4);b=V(120,113,106) if k=='cloth' else V(196,170,112);c=mixc(np.tile(b,(m,1)),b*.55,np.clip(.35+f0*.8+.5*f1,0,1)*.7);v=np.sin(q@V(38,14,30)+2.2*f0+3*t);c=c*(1+.20*v)[:,None];c=mixc(c,b*1.45,np.clip((t-.86)/.12,0,1)*.45+np.clip((abs(u)-.90)/.08,0,1)*.35*(p.get('seed',0)<80 and p.get('seed',0)!=41));c=mixc(c,b*.35,np.clip(-v-.6,0,1)*.6)
        return c*np.where(I>=p['half'],.45,1.)[:,None]*(.90+.32*np.clip(n@V(-.45,.45,.75),-.5,1))[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,14,1),fbm(Q,55,4);x,y,z=q.T
    if k=='iron':c=mixc(np.tile(V(166,144,112),(m,1)),(92,78,64),np.clip(.4+f1*.9,0,1)*.65);c=mixc(c,(172,156,130),np.clip(cv*1.4+.2*f2,0,1)*.6);c=mixc(c,(104,72,50),np.clip(fbm(Q,16,9)*2-.8,0,1)*.45);return finish(c,N,n,ao,cv,cw,1.2)
    if k=='rope':
        a=np.arctan2(x,z);s=a*1.55*np.hypot(x,z);j=np.argmin(np.abs(y[:,None]-np.array([l[0]-l[3]*.4 for l in LP])),1);yc=np.array([l[0]-l[3]*.4 for l in LP])[j];an=np.arctan2(y-yc,np.hypot(x,z)-.36);st=np.sin(s*34+an*1.0);c=mixc(np.tile(V(158,144,124),(m,1)),(66,58,52),np.clip(.5-st*.9,0,1)*.8);c=mixc(c,(168,156,138),np.clip(st-.45,0,1)*.6+np.clip(cv,0,1)*.2);return finish(c*(1+.10*f2)[:,None],N,n,ao*.5,cv,cw,.9)
    # 붕대와 밧줄: 결과 겹친 가장자리
    st=noise3(Q*V(.6,2.6,.6),24,3)+.6*np.sin(Q@V(12,78,18)+3*f0);fi=p['id'][:2]=='fi';b=BK*(1.62 if fi else 1.45 if p['id']=='head' else .60);c=mixc(np.tile(b,(m,1)),b*.70,np.clip(.30+f0*.6+.3*f1,0,1)*.45);tw=np.sin((x*.9+y*1.6+z*.7)*105+3*f0);c=c*(1+.12*st+.16*tw)[:,None];c=mixc(c,b*1.42,np.clip(cv*1.1+cw*.12+.15*f2-.16,0,1)*.5);c=mixc(c,(20,19,21),np.clip(ao*1.5-.35-cv*.8,0,1)*.75);return finish(c,N,n,ao*.45,cv*.6,cw,1.0)
# ── 동작
ST=dict(hip=(0,-.125,-.010),hipR=(5,-24,0),spine=(6,-3,0),chest=(9,-6,0),neck=(4,0,0),head=(-8,26,0),fL=(.080,0,.290,0,12),fR=(-.095,0,-.270,0,34),aL=(.190,.045,.400),aR=(-.150,.070,.285),poL=(.8,-.9,-.4),poR=(-.8,-.9,-.4),hL=(-10,0,0),hR=(-10,0,0),shL=(0,.010,.015),shR=(0,.010,.010),kn=.42)
def idle(t):
    """앞뒤로 무게를 옮기며 주먹으로 거리를 재고, 두 번 짧게 간을 본다"""
    p=t/3.2;b=S_(4*p);j=np.exp(-((p-.62)/.030)**2)+.8*np.exp(-((p-.74)/.030)**2)
    return plus(ST,hip=(.018*S_(2*p),.014*abs(np.sin(4*np.pi*p))-.006,.026*S_(2*p,.1)),hipR=(0,2*S_(2*p),1.5*S_(2*p)),chest=(1.5*b,3*S_(2*p,-.06)-7*j,2*S_(2*p,-.05)),spine=(1.2*b,0,0),head=(1.5*S_(4*p,-.15),6*j,-3*S_(2*p,-.1)),aL=(.008*S_(2*p),.016*S_(4*p,-.1),.022*S_(2*p,-.1)+.085*j),aR=(0,.016*S_(4*p,-.2),.014*S_(2*p,-.2)))
WT=1.06
def walk(t):
    p=t/WT;b=dict(ST);b.update(fL=np.add(foot(p,.190,.64,.070,10,24,12,.020),(.055,0,.030,0,0)),fR=np.add(foot(p+.5,.190,.64,.070,8,30,28,-.020),(-.070,0,-.030,0,0)))
    b.update(hip=(.034*S_(p,-.03),-.105-.026*C_(2*p,-.08),-.01+.014*S_(2*p,.1)),hipR=(8+2*S_(2*p,.05),-18-9*C_(p,-.02),4*S_(p,-.04)),spine=(9+1.5*S_(2*p,-.05),-2+3*C_(p,-.06),-3*S_(p,-.06)),chest=(14+3*S_(2*p,-.12),-4+9*C_(p,-.10),-4*S_(p,-.09)),head=(-15-2.5*S_(2*p,-.22),20-5*C_(p,-.16),3*S_(p,-.2)),aL=(.190,.040+.026*C_(2*p,.1),.390-.045*C_(p,-.08)),aR=(-.155,.060+.026*C_(2*p,.05),.290+.045*C_(p,-.08)));return b
AT=track([(0,ST),
 (.12,dict(hip=(-.012,-.155,-.060),hipR=(7,-34,0),spine=(9,-7,0),chest=(12,-14,-2),head=(-12,48,0),aL=(.150,.060,.330),gR=0,wR=(-.28,1.05,.10),hR=(-10,0,0),fL=(.080,.02,.26,-4,12),fR=(-.095,0,-.270,0,40))),
 (.25,dict(hip=(-.030,-.165,-.170),hipR=(3,-50,2),spine=(3,-14,0),chest=(0,-26,-6),neck=(2,0,0),head=(-4,84,5),gR=1,wR=(-.40,1.20,-.34),poR=(-.7,-.2,-1),aL=(.120,.085,.380),fL=(.080,.070,.180,-12,10),fR=(-.095,0,-.270,0,48),shR=(0,.015,-.04))),
 (.40,dict(hip=(-.034,-.170,-.195),hipR=(2,-54,2),chest=(-2,-29,-7),head=(-3,88,6),wR=(-.41,1.21,-.39),fL=(.080,.085,.200,-14,10))),
 (.455,dict(hip=(-.010,-.150,.050),hipR=(9,-14,0),spine=(9,-2,0),chest=(12,-4,-1),neck=(5,0,0),head=(-16,20,0),wR=(-.24,1.18,.34),hR=(-20,0,0),aL=(.180,.060,.280),fL=(.080,.025,.40,-8,12),fR=(-.095,0,-.270,14,40))),
 (.50,dict(hip=(.0,-.165,.215),hipR=(13,34,-1),spine=(10,13,0),chest=(12,33,3),head=(-26,-74,-3),gR=1,wR=(-.05,1.20,1.30),poR=(-1,-.5,-.2),hR=(-18,0,0),shR=(0,.0,.120),shL=(0,.01,-.02),aL=(.140,.100,.240),fL=(.080,0,.47,0,12),fR=(-.095,0,-.270,42,14))),
 (.54,dict(hip=(.0,-.172,.228),chest=(13,36,3),wR=(-.04,1.20,1.32))),
 # 꽂은 채 버티다 거둔다
 (.64,dict(hip=(.0,-.168,.215),chest=(12,30,2),hipR=(12,30,-1),wR=(-.06,1.18,1.12),head=(-24,-66,-2),fL=(.080,0,.47,0,12),fR=(-.095,0,-.270,38,18))),
 (.80,dict(hip=(.0,-.140,.080),hipR=(8,-12,0),spine=(8,0,0),chest=(12,-2,0),head=(-13,12,0),gR=0,aR=(-.160,.050,.270),wR=(-.18,1.10,.55),hR=(-10,0,0),aL=(.180,.050,.370),fL=(.080,.050,.32,4,12),fR=(-.095,0,-.270,8,30),shL=ST['shL'],shR=ST['shR'],poR=ST['poR'])),(1.,dict(ST,gR=0,wR=(-.15,1.1,.4)))],1.)
HT=track([(0,ST),(.05,dict(hip=(.010,-.125,-.105),hipR=(-3,-18,3),spine=(-2,2,2),chest=(-8,4,6),neck=(-6,0,0),head=(-26,6,-14),aL=(.27,.02,.28),aR=(-.24,.02,.20),fL=(.080,0,.290,-8,12))),(.14,dict(hip=(0,-.155,-.070),hipR=(9,-24,0),spine=(12,-2,0),chest=(19,-6,-3),neck=(8,0,0),head=(-2,24,8),aL=(.14,.10,.31),aR=(-.12,.11,.25),fL=(.080,0,.290,0,12))),(.27,dict(hip=(0,-.135,-.035),chest=(14,-6,0),head=(-9,26,2))),(.44,ST)],.44)
DT=track([(0,ST),(.10,dict(hip=(.010,-.120,-.100),hipR=(-4,-16,3),spine=(-3,3,3),chest=(-10,6,7),neck=(-7,0,0),head=(-26,4,-12),aL=(.32,-.04,.24),aR=(-.32,-.04,.18),fL=(.080,0,.290,-8,12))),
 (.36,dict(hip=(-.010,-.280,-.040),hipR=(9,-8,2),spine=(14,0,1),chest=(20,0,3),neck=(8,0,0),head=(8,2,9),aL=(.26,-.26,.26),aR=(-.26,-.26,.24),fL=(.080,0,.10,20,12),fR=(-.095,0,-.20,48,16))),
 (.52,dict(hip=(-.010,-.385,.0),hipR=(8,-4,2),spine=(12,0,1),chest=(17,0,2),head=(6,4,6),fL=(.080,0,-.26,63,12),fR=(-.095,0,-.31,63,14))),
 (.76,dict(hip=(-.010,-.380,.03),hipR=(15,-2,2),spine=(15,0,1),chest=(22,0,2),neck=(10,0,0),head=(14,6,8),aL=(.28,-.28,.26),aR=(-.28,-.28,.24))),
 (1.02,dict(hip=(-.01,-.585,.16),hipR=(64,-4,4),spine=(11,0,2),chest=(8,0,3),neck=(-2,0,0),head=(-14,24,10),aL=(.44,.03,.14),aR=(-.44,.05,.12),fL=(.080,0,-.52,72,12),fR=(-.095,0,-.57,74,12))),
 (1.12,dict(hip=(-.01,-.565,.165),hipR=(66,-4,4),chest=(4,0,3),head=(-19,28,12))),(1.26,dict(hip=(-.01,-.590,.17),hipR=(68,-4,4),chest=(6,0,3),head=(-12,33,14))),(1.6,dict())],1.6)
def clips():
    OPT.update(sole=((-.110,.195),(-.110,-.095),(-.095,.210)),leg=.150,floor=.08,shin=(.13,.10),follow=.75,vmax=5.,web=1.5)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.70,1.03)
