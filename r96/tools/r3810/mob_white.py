"""백은 없는 그림자(relief158): 얼굴이 빈 두건, 한 점으로 모이는 검은 앞자락, 등 뒤로 갈라졌다가 다시 만나는 찢긴 망토, 가시로 끝나는 두 다리, 마디 진 긴 창. 창을 세워 들고 서 있다가 낮게 파고들며 곧게 찌른다."""
from core import *
from anim import *
from ghost import ring3,rw,cloth,teeth
from bake import fbm,mixc,field,finish,noise3
MIRROR=1   # 원화는 몹의 왼손에 창을 들었다
HC=V(0,1.650,.020)
BK=[V(0,1.500,-.100),V(0,1.260,-.270),V(0,.960,-.315),V(0,.660,-.225)]
def strand(t,s):   # 등 뒤로 갈라진 두 가닥. t 0 목덜미 → 1 허리 아래에서 만남
    P=[V(s*.050,1.560,-.085),V(s*.165,1.400,-.215),V(s*.205,1.180,-.300),V(s*.165,.920,-.325),V(s*.010,.640,-.235)];return cr(P,min(t,.9999)*4)
SF=[(s,y,t) for s in (1,-1) for y,t in ((0,.22),(1,.46),(2,.70))]
def skeleton():
    human(hip=.940,spine=1.050,chest=1.190,neck=1.485,head=1.540,sx=.150,sy=1.405,sz=-.020,el=(.265,1.150,-.070),wr=(.345,.925,.040),tx=.080,ty=.900,kn=(.100,.510,.040),an=(.110,.150,-.015),toe=.001,palm=.070);weapon()
    chain('bk','chest',BK,K=190.,C=19.,g=.30,vmax=2.2)
    for s,i,t in SF:b=strand(t,s);chain(f'sf{"L" if s>0 else "R"}{i}_',f'bk{min(2,int(t*3))}',[b,b+V(s*.080,-.100,-.060),b+V(s*.150,-.240,-.110)],K=110.,C=13.,g=.30,vmax=2.2)
    ring3(10,.980,.120,.110,.760,out=.190,K=80.,C=10.,g=.40)
G=Grid((-.46,-.01,-.30),(.46,1.56,.26),.0058);H=Grid((-.17,1.40,-.18),(.17,1.84,.20),.0042);K=Grid((-.075,-1.42,-.075),(.075,.48,.075),.0046)
SP=[(.42,.004,0,0),(.33,.015,.006,0),(.20,.012,.0,.004),(.12,.022,-.006,0),(.02,.015,.0,-.003),(-.14,.017,.004,.004),(-.24,.030,.010,0),(-.33,.018,-.004,.004),(-.52,.022,.004,-.004),(-.62,.036,-.010,.004),(-.73,.021,.006,0),(-.90,.022,-.002,.004),(-.99,.031,.008,-.004),(-1.10,.018,0,0),(-1.34,.0025,0,0)]
def shape():
    g=G;h=H;q=K
    # 두건: 앞이 비었고 정수리가 살짝 뾰족하다
    h.cone('hood',HC+V(0,-.015,-.020),HC+V(0,.040,-.012),.098,.082,.03,(.94,1.1,1.05));h.cone('hood',HC+V(0,.050,-.010),HC+V(0,.140,-.045),.066,.012,.05);h.cone('hood',HC+V(0,-.05,-.03),HC+V(0,-.170,-.040),.088,.135,.05,(1.05,1,.86),wr(.007,14,.4,.8))
    h.cone('hood',HC+V(0,.018,.150),HC+V(0,.004,.010),.074,.058,.012,(.86,1.18,1),cut=True);h.cone('hood',HC+V(0,-.045,.13),HC+V(0,-.120,.055),.050,.018,.02,cut=True);h.F['all']=h.F['hood']
    # 몸: 넓은 어깨에서 한 점으로 모이는 검은 자락
    g.cone('body',(0,1.390,-.030),(0,1.130,-.010),.120,.082,.05,(1.25,1,.80),wr(.006,18,.7,.3));g.cone('body',(-.135,1.420,-.030),(.135,1.420,-.030),.058,.058,.05);g.cone('body',(0,1.13,-.010),(0,.900,-.005),.082,.088,.04,(1.1,1,.9),wr(.006,16,.2,.8));g.cone('body',(0,1.40,-.03),(0,1.50,-.02),.090,.070,.04)
    g.cone('core',(0,.98,-.005),(0,.640,-.01),.092,.050,.02,(1.1,1,1))
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q_+n][1] for q_ in ('ua','fa','ha','th','si','ft'));d=nz(w-e);z=nz(V(0,0,1.)-d*d[2]);xo=np.cross(d,z);xo=xo*np.sign(xo[0])*s;m=lambda x,y,z_:V(s*x,y,z_)
        g.cone('ua'+n,a,e,.056,.046,.02,fold=wr(.007,24,.3,.8));g.cone('fa'+n,e,w,.046,.030,.02,fold=wr(.006,24,.9,.8));g.cone('fa'+n,e+V(0,0,-.01),e+m(.02,-.03,-.09),.034,.004,.02)
        g.cone('ha'+n,w-d*.02,w+d*.045,.028,.034,.01)
        for i in range(4):
            q_=z*(.032-.021*i);A=[w+d*.050+xo*.020+q_,w+d*.092+xo*.006+q_,w+d*.090-xo*.022+q_,w+d*.058-xo*.028+q_]
            for x_,(p0,p1) in enumerate(zip(A,A[1:])):g.cone('ha'+n,p0,p1,.0125-.001*x_,.0115-.001*x_,.003)
        g.cone('ha'+n,w+d*.030+z*.030,w+d*.070+z*.044-xo*.020,.0125,.0090,.004)
        g.cone('th'+n,t,k,.070,.050,.02,fold=wr(.008,20,.3,.6));g.cone('si'+n,k,c,.050,.044,.02,fold=wr(.007,20,.8,.6));g.cone('ft'+n,c+V(0,.02,0),c+V(0,-.06,.004),.046,.030,.02);g.cone('ft'+n,c+V(0,-.06,.004),V(c[0],.004,c[2]+.012),.030,.003,.01)
        for i in range(3):v=i*2.1+.6;o=V(np.sin(v),0,np.cos(v));g.cone('si'+n,c+V(0,.13,0)+o*.036,c+V(0,.02,0)+o*.062,.022,.003,.012)
    # 마디 진 창: 끝 = -y
    for (y0,r0,x0,z0),(y1,r1,x1,z1) in zip(SP,SP[1:]):q.cone('wp',(x0,y0,z0),(x1,y1,z1),r0,r1,.004,(1.12,1,.80))
    for i,(y,r,x,z) in enumerate(SP):
        if r>.028 or i==3:
            for s in (1,-1):v=i*1.3+(0 if s>0 else 2.6);o=V(np.sin(v),0,np.cos(v));q.cone('wp',V(x,y+.045,z)+o*r*.25,V(x,y-.030,z)+o*(r+.018),.012,.002,.006)
    q.F['all']=q.F['wp']
    arm=lambda k_:k_[:2] in('ua','fa','ha');g.F['arm']=np.min([g.F[k_] for k_ in list(g.F) if arm(k_)],0);g.F['all']=np.min([g.F[k_] for k_ in list(g.F) if not arm(k_) and k_!='arm'],0)
    p=lambda k_,t,b,kind='dark',gg=g,**z:part(gg,[k_],t,b,kind,**{**dict(hard=75,ao='arm' if arm(k_) and gg is g else 'all',id=k_),**z})
    def hw(P):t=np.clip((P[:,1]-1.47)/.09,0,1);t=(t*t*(3-2*t))[:,None];return one(P,'head')*t+one(P,'chest')*(1-t)
    p('hood',1000,hw,'hood',h,den=1.6);p('body',900,lambda P:wbody(P,.03,ARMS+LEGS),den=1.1);p('core',130,'hips',den=.5)
    for n in 'LR':p('ua'+n,240,'ua'+n);p('fa'+n,260,'fa'+n);p('ha'+n,420,'ha'+n);p('th'+n,170,'th'+n,den=.6,ao='th'+n);p('si'+n,260,'si'+n,ao='si'+n);p('ft'+n,170,'ft'+n)
    part(K,['wp'],900,'wp','fork',1.1,hard=44,ao='all',id='wp',off=HAND['R'])
    r_=np.random.default_rng(5)
    def shred(b,o,L,wd,sd,W,curl=.5,kind='rag',out=.35,n=7,den=1.,nu=2,th=.008):
        """불꽃처럼 휘어 끝이 들린 찢긴 자락 하나"""
        o=nz(o);t=np.linspace(0,1,n);sw=np.cross(V(0,1,0),o)*r_.uniform(-.10,.10);C=[b+o*(out*L*(x**1.5)+curl*.34*L*max(0,x-.55)**1.6*3)+V(0,-L*(x-.46*curl*max(0,x-.60)**1.5*3),0)+sw*L*x*x for x in t]
        leaf(C,wd*np.interp(t,[0,.15,.42,.70,.88,1],[.62,.92,1.,.62,.26,.03]),o+V(0,.25,0),lambda x:{'chest':1.},kind,sd,fold=.42,th=th,nu=nu,jag=.16,den=den);PARTS[-1]['W']=W(PARTS[-1]['P'])
    # 등 뒤로 갈라진 두 가닥과 거기 매달린 자락
    def bw(P):
        P=np.atleast_2d(P);W=np.zeros((len(P),len(NAMES)));y=P[:,1];c=np.clip((1.52-y)/.10,0,1);k1=np.clip((1.30-y)/.12,0,1);k2=np.clip((1.02-y)/.12,0,1);W[:,IX['chest']]=1-c;W[:,IX['bk0']]=c*(1-k1);W[:,IX['bk1']]=c*k1*(1-k2);W[:,IX['bk2']]=c*k2;return top4(W)
    for s in (1,-1):
        t=np.linspace(0,1,15);C=[strand(x,s) for x in t];cn=V(0,1.15,-.10);N=[nz((c-cn)*V(1,.35,1)+V(0,.0,-.10)) for c in C]
        leaf(C,np.interp(t,[0,.12,.5,.85,1],[.030,.048,.052,.050,.020]),np.array(N),lambda x:{'chest':1.},'strand',40+s,fold=.35,th=.020,nu=2,jag=.12,den=1.2);PARTS[-1]['W']=bw(PARTS[-1]['P'])
        for i,x in enumerate(np.linspace(.07,.93,10)):
            b=strand(x,s);sd="L" if s>0 else "R";j=int(np.clip(round((x-.22)/.24),0,2));a=np.interp(x,[0,1],[1.15,.55]);o=V(s*np.sin(a)*1.,.10,-np.cos(a))
            def W(P,b=b,j=j,sd=sd):
                d=np.clip((np.linalg.norm(P-b,axis=1)-.03)/.20,0,1);w=bw(P)*(1-np.clip(d*2.2,0,1))[:,None];k=np.clip(d*2-.8,0,1);v=np.clip(d*2.2,0,1);w[:,IX[f'sf{sd}{j}_0']]+=v*(1-k);w[:,IX[f'sf{sd}{j}_1']]+=v*k;return top4(w) if b[1]>.80 else one(P,'bk2')
            shred(b-o*.012,o,(.20,.26,.29,.31,.32,.33,.35,.36,.36,.34)[i],.052+.030*x,50+i+20*(s>0),W,curl=.85,out=.52,n=6,den=.9)
    # 허리 아래 네 겹 자락: 앞은 짧고 뒤는 길다
    def row(n,y,r,L,wd,out,curl,sd,ph=0.,kind='rag',a0=None):
        for i in range(n):
            a=2*np.pi*(i+ph)/n if a0 is None else a0[i];fr=np.cos(a);o=V(np.sin(a),0,np.cos(a));shred(V(o[0]*r*1.1,y-.03*fr+r_.uniform(-.015,.015),o[2]*r-.01),o,L*(1-.10*fr)*r_.uniform(.90,1.12),wd,sd+i,rwa(a),curl=curl*(1 if fr<.5 else .35),out=out*(1-.45*max(0,fr)),kind=kind)
    row(9,.640,.120,.440,.095,.22,.35,100,.5);row(10,.800,.112,.420,.088,.30,.60,120,0.);row(10,.985,.098,.400,.080,.32,.70,140,.5)
    # 앞자락: 어깨 천이 앞으로 모여 긴 한 점으로 떨어진다
    t=np.linspace(0,1,10);C=[V(0,1.430-1.140*x,.070+.030*np.sin(x*3.1)+.085*x) for x in t]
    leaf(C,np.interp(t,[0,.10,.35,.62,.85,1],[.135,.150,.100,.066,.040,.003]),V(0,.10,1),lambda x:{'chest':1.},'front',170,fold=.30,th=.012,nu=2,jag=.05,den=1.3);P=PARTS[-1]['P'];k=np.clip((1.10-P[:,1])/.36,0,1)[:,None];PARTS[-1]['W']=top4(wbody(P,.03,ARMS+LEGS)*(1-k)+rwa(0.,0)(P)*k)
    # 어깨 천: 뾰족한 어깨 끝, 찢긴 단
    tt=teeth(26,9,.22)
    def f(a,t,i):
        s,c=np.sin(a),np.cos(a);sh=abs(s)**3;L=(.150+.075*sh+.05*max(0,-c))*tt[i];e=t**.8;RX,RZ=.095+.155*e,.088+.080*e;return V(s*RX*(1+.10*sh*e),1.535-L*t**1.1-.030*max(0,c),c*RZ-.028),nz(V(s,.7,c))
    cloth(f,26,3,lambda P:top4(wbody(P,.05,ARMS+LEGS)*.4+one(P,'chest')*.6),180,'mant',th=.010,uw=(.22,.22))
def rwa(a,snap=1,up=.42):   # 자락 한 장은 자락 뼈 한 줄에만 매단다(옆으로 늘어나지 않게)
    if snap:a=(np.floor(a/(2*np.pi)*10)+.5)*2*np.pi/10
    return lambda P:rw(np.stack([.3*np.sin(a)+0*P[:,1],P[:,1],.3*np.cos(a)+0*P[:,1]],1),tau=.08,up=up)
ARMS=tuple(k+n for k in('ua','fa','ha') for n in 'LR');LEGS=tuple(k+n for k in('th','si','ft') for n in 'LR')
BA=V(96,84,98);PL=V(206,192,204)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q);sd=p.get('seed',0)
    if lu is not None:
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,7,2),fbm(q,22,1),fbm(q,70,4);b=dict(front=BA*.62,mant=BA*.95,strand=BA*1.35).get(k,BA*(.80+.34*np.random.default_rng(sd).uniform()))
        if k=='mant':u=np.sin((u+1)*np.pi*7);e=np.clip((t-.80)/.16,0,1)
        else:e=np.clip((abs(u)-.72+.10*f1)/.22,0,1)
        c=mixc(np.tile(b,(m,1)),b*V(.42,.40,.44),np.clip(.25+f0*.55+.3*f1,0,1)*.6);fi=np.sin(u*13+2.6*t+1.6*f1+sd)*.5+np.sin(u*29+f0*3+sd)*.3;c=c*(1+.20*fi)[:,None];c=c*(np.clip(.50+t*1.0,0,1.12) if k in('rag','mant') else np.ones(m))[:,None]
        c=mixc(c,PL,e*np.clip(.55+.7*f1,.15,1)*dict(front=.35,strand=.85).get(k,.80)*(np.clip(.35+t*.9,0,1) if k=='rag' else 1.));ml=np.exp(-(u/.05)**2)*(k!='mant');c=c*(1-.35*ml)[:,None]
        return c*np.where(I>=p['half'],.62 if k in('strand','rag') else .4,1.)[:,None]
    g=p['g'];Q_,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q_,6,2),fbm(Q_,18,1),fbm(Q_,60,4);b=dict(hood=BA*.98,dark=BA*.72,fork=V(92,82,88))[k];x,y,z=q.T
    c=mixc(np.tile(b,(m,1)),b*V(.45,.43,.46),np.clip(.22+f0*.6+f1*.35,0,1)*.6);c=mixc(c,PL*(.92 if k!='fork' else .85),np.clip(cv*1.5+cw*.05+.14*f2-.30,0,1)*(.55 if k!='dark' else .35));c=mixc(c,(20,15,22),np.clip(ao*1.35-.2+.2*f1,0,1)*.8)
    if k=='hood':
        X,Y,Z_=(q-HC).T;v=np.clip((.0-((X/.066)**2+((Y+.008)/.092)**2-1))*4+.6,0,1)*(n@V(0,0,1)>-.2)*(Z_>-.02)*(ao>.12);c=mixc(c,(7,5,9),v*.96)
    if k=='fork':fi=np.abs(noise3(Q_*V(1,.22,1),30,5));c=mixc(c,(24,18,24),np.clip(1-fi/.10,0,1)*.6)
    return finish(c,N,n,ao,cv,cw,1.1,.9)
# ── 동작
ST=dict(hip=(0,-.030,.0),hipR=(3,-8,0),spine=(3,-1,0),chest=(4,-2,0),neck=(4,0,0),head=(-4,8,0),fL=(.010,0,.070,0,0),fR=(-.010,0,-.050,0,0),aL=(.215,-.400,.070),aR=(-.330,-.300,.260),poL=(.6,-.1,-.9),poR=(-.8,-.2,-.6),wd=(84,-20),wr=0,kn=.25,shL=(0,0,0),shR=(0,0,0))
def idle(t):
    """바람 없는 데서 자락만 천천히 부푼다. 창끝이 숨을 따라 흔들린다"""
    p=t/3.2;return plus(ST,hip=(.018*S_(p),.016*S_(p,.1),.010*S_(2*p)),hipR=(1.4*S_(p),3*S_(p,.05),2*S_(p)),spine=(2*S_(p,-.04),1.5*S_(p,-.04),0),chest=(2.6*S_(p,-.08),2.5*S_(p,-.1),1.6*S_(p)),head=(3*S_(p,-.18),6*S_(p,.12),2*S_(p,-.1)),aR=(.0,.016*S_(p,-.14),.010*S_(p,-.2)),aL=(0,.010*S_(p,-.1),0),wd=(1.6*S_(p,-.22),6*S_(p,-.1)))
WT=1.04
def walk(t):
    """가시 발로 톡톡 짚으며 미끄러지듯 다가온다"""
    p=t/WT+.5;b=dict(ST);b.update(fL=np.add(foot(p,.200,.58,.070,-4,16,0,.008),(.0,0,.010,0,0)),fR=np.add(foot(p+.5,.200,.58,.070,-4,16,0,-.008),(.0,0,.010,0,0)))
    b.update(hip=(.018*S_(p,-.03),-.040-.016*C_(2*p,-.08),.0),hipR=(12+1.5*S_(2*p,.05),-9*C_(p,-.02),2.5*S_(p,-.04)),spine=(5+1.5*S_(2*p,-.05),3*C_(p,-.06),-2*S_(p,-.06)),chest=(5+2*S_(2*p,-.12),8*C_(p,-.10),-3*S_(p,-.09)),head=(-14-2.5*S_(2*p,-.22),-4*C_(p,-.16),2*S_(p,-.22)),aR=(-.325,-.290+.02*C_(2*p,.1),.265+.060*C_(p,-.08)),aL=(.220,-.390,.060-.130*C_(p,-.08)),wd=(66+4*C_(2*p,-.15),-10+4*S_(p,-.1)));return b
AT=track([(0,dict(ST,gR=0,gL=0)),
 (.13,dict(hip=(0,-.110,-.060),hipR=(8,-24,0),spine=(4,-6,0),chest=(4,-12,0),head=(-10,34,0),aR=(-.36,-.24,.10),gR=0,wR=(-.38,1.02,.08),wd=(94,-14),aL=(.26,-.28,.16),fL=(.010,.02,.100,0,0),fR=(-.010,0,-.080,0,0))),
 (.27,dict(hip=(-.010,-.190,-.150),hipR=(6,-40,0),spine=(2,-10,0),chest=(0,-18,-2),neck=(2,0,0),head=(-6,60,0),gR=1,wR=(-.36,1.02,-.20),poR=(-.8,.2,-.6),wd=(112,-6),aL=(.24,-.12,.34),fL=(.010,.050,.140,0,0),fR=(-.010,0,-.150,0,0))),
 (.40,dict(hip=(-.010,-.210,-.175),hipR=(6,-43,0),chest=(-2,-20,-2),head=(-4,64,0),gR=1,wR=(-.35,1.03,-.27),wd=(119,-6),fL=(.010,.060,.150,0,0))),
 (.455,dict(hip=(0,-.225,.070),hipR=(16,-8,0),spine=(8,0,0),chest=(8,0,0),head=(-20,6,0),wR=(-.27,1.06,.34),poR=(-.95,.1,-.2),wd=(46,-2),aL=(.32,-.26,-.10),fL=(.010,.030,.420,0,0),fR=(-.010,0,-.170,10,0))),
 (.50,dict(hip=(0,-.300,.240),hipR=(18,16,0),spine=(9,7,0),chest=(8,14,0),neck=(2,0,0),head=(-26,-34,0),wR=(-.09,.935,1.000),poR=(-1,-.2,.0),wd=(-3,0),aL=(.34,-.16,-.34),shR=(0,-.01,.07),fL=(.010,0,.540,0,0),fR=(-.010,0,-.190,24,0))),
 (.56,dict(hip=(0,-.320,.255),chest=(9,15,0),wR=(-.09,.910,1.010),wd=(-4,0))),
 (.70,dict(hip=(0,-.310,.240),hipR=(18,15,0),spine=(9,7,0),chest=(8,14,0),head=(-26,-32,0),gR=1,wR=(-.10,.915,.960),wd=(-3,0),aL=(.34,-.18,-.30),shR=(0,-.01,.06),fL=(.010,0,.540,0,0),fR=(-.010,0,-.190,22,0))),
 (.86,dict(hip=(0,-.120,.080),hipR=(9,-2,0),spine=(5,1,0),chest=(6,2,0),neck=(4,0,0),head=(-12,4,0),gR=0,aR=(-.30,-.28,.36),wR=(-.28,.92,.50),poR=ST['poR'],wd=(48,-10),aL=(.24,-.36,.0),shR=(0,0,0),fL=(.010,.040,.290,0,0),fR=(-.010,0,-.080,4,0))),(1.,dict(ST,gR=0))],1.)
HT=track([(0,ST),(.05,dict(hip=(.010,-.040,-.100),hipR=(-8,-3,3),spine=(-6,3,2),chest=(-11,9,5),neck=(-6,0,0),head=(-24,-2,-10),aR=(-.38,-.20,.20),aL=(.30,-.26,.10),wd=(100,-30))),(.14,dict(hip=(0,-.080,-.066),hipR=(8,-10,0),spine=(8,-2,0),chest=(12,-4,-2),neck=(8,0,0),head=(6,10,6),aR=(-.32,-.34,.28),wd=(74,-14))),(.27,dict(hip=(0,-.045,-.028),chest=(6,-3,1),head=(-6,8,1),wd=(86,-20))),(.44,ST)],.44)
DT=track([(0,dict(ST,limp=0,gR=0,gL=0)),(.10,dict(hip=(.008,-.030,-.095),hipR=(-10,-4,3),spine=(-7,3,2),chest=(-13,8,4),neck=(-6,0,0),head=(-28,-4,-10),aR=(-.38,-.18,.20),aL=(.32,-.22,.12),wd=(104,-34),limp=0,gR=0,gL=0,wR=(-.42,.80,.36),wL=(.36,.50,.40))),
 (.36,dict(hip=(-.010,-.300,-.040),hipR=(14,-2,2),spine=(14,2,2),chest=(18,2,3),neck=(12,0,0),head=(18,0,8),aR=(-.32,-.34,.26),aL=(.26,-.38,.18),wd=(62,-60),limp=.3,fL=(.010,0,.02,14,0),fR=(-.010,0,-.16,20,0),gR=.4,gL=.3,wR=(-.46,.55,.40))),
 (.60,dict(hip=(-.012,-.512,.0),hipR=(30,0,0),spine=(18,0,0),chest=(22,0,1),neck=(14,0,0),head=(20,0,-4),gR=1,gL=1,wR=(-.50,.24,.48),wL=(.34,.16,.52),wd=(24,-64),limp=.6,fL=(.015,0,-.34,60,0),fR=(-.020,0,-.46,62,0))),
 (.86,dict(hip=(-.01,-.720,.10),hipR=(62,-3,3),spine=(8,0,1),chest=(8,0,1),neck=(0,0,0),head=(0,14,8),wR=(-.54,.075,.60),wL=(.36,.070,.72),wd=(1,-60),limp=.8,fL=(.015,0,-.60,72,0),fR=(-.020,0,-.68,74,0))),
 (.96,dict(hip=(-.01,-.735,.11),wR=(-.54,.110,.61),wd=(5,-61))),(1.12,dict(hip=(-.01,-.748,.115),hipR=(70,-3,3),head=(-6,20,10),wR=(-.545,.062,.61),wd=(-1,-61))),(1.6,dict(hip=(-.01,-.752,.12),limp=.9,wd=(-1,-62),wR=(-.545,.060,.61)))],1.6)
def clips():
    OPT.update(sole=((-.146,.012),),leg=.075,floor=.085,vmax=4.5,follow=.5);return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.94,1.12,.55)
