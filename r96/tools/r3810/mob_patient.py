"""불면병동 무안 환자(relief208): 얼굴이 지워진 민머리 환자. 해진 환자복, 붕대 감은 다리, 목덜미에서 솟은 눈 셋. 졸다 깨며 끌려가듯 걷고, 몸을 일으켰다가 앞으로 쏟아지며 할퀸다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
RB=E_(44,0,0).T
EY=[('ea',V(-.110,.370,-.150),.100),('eb',V(.185,.330,.030),.094),('ec',V(-.290,.125,-.160),.088)];EB=V(0,1.405,-.066);EP={}
def skeleton():
    human(hip=.90,spine=1.02,chest=1.16,neck=1.385,head=1.445,sx=.182,sy=1.350,sz=-.012,el=(.268,1.085,-.030),wr=(.330,.850,.020),tx=.092,ty=.87,kn=(.112,.485,.030),an=(.122,.100,-.020),toe=.165,palm=.070,fingers=True)
    ring(8,1.00,.172,.145,.42,(.024,.046),K=95.,C=9.,g=.5)
    for n,e,r in EY:
        w=[V(0,0,0),V(e[0]*.45,e[1]*.28,e[2]*.62-.03),V(e[0]*.62,e[1]*.62,e[2]*.62+.01),e];P=[EB+RB@x for x in w];EP[n]=(P,r);chain(n,'chest',[P[0],P[1],P[2],P[3]],'free',K=280.,C=13.,g=.06)
G=Grid((-.44,-.01,-.30),(.44,1.72,.28),.0056);H=Grid((-.16,1.36,-.17),(.16,1.79,.21),.0040);S=Grid((-.44,1.28,-.60),(.36,1.94,.14),.0046)
HC=V(0,1.575,.034);HS=1.30
saw=lambda n,am,ph=0,sk=1:(lambda t,a:am*(((t*n+sk*a/np.pi+ph+.30*np.sin(a+t*7+ph*9)+.16*np.sin(2*a-t*11))%1)**.8-.45))
def hand(g,n,s,w,d,sz=1.05):
    z=nz(V(0,0,1.)-d*d[2]);xo=np.cross(d,z);xo=xo*np.sign(xo[0])*s;R=np.stack([np.cross(d,z),d,z],1);g.slab('ha'+n,w+d*.044*sz,R,V(.0165,.040,.038)*sz,.012,(0,-.06),sm=.016);g.cone('ha'+n,w+d*.02*sz+z*.026*sz,w+d*.045*sz+z*.042*sz,.0165*sz,.0145*sz,.018)
    for i in range(4):
        q=w+d*(.083-.004*abs(i-1.4))*sz+z*(.032-.0212*i)*sz;l=(.045,.052,.050,.040)[i]*sz;g.cone('ha'+n,q-d*.055*sz,q,.0065*sz,.0122*sz,.008);g.cone('k1'+n,q-d*.004,q+d*l,.0122*sz,.0098*sz,.001);g.ball('k1'+n,q+d*l,.0118*sz,.004);g.cone('k2'+n,q+d*l,q+d*l*1.70,.0104*sz,.0072*sz,.001);g.cone('k2'+n,q+d*l*1.68,q+d*l*2.02,.0074*sz,.0030*sz,.002)
    g.cone('tb'+n,w+d*.032*sz+z*.036*sz,w+d*.066*sz+z*.066*sz,.0145*sz,.0115*sz,.001);g.cone('tb'+n,w+d*.066*sz+z*.066*sz,w+d*.108*sz+z*.080*sz,.0112*sz,.0045*sz,.004)
def shape():
    g=G;h=H;p_=lambda x,y,z:HC+V(x,y,z)*HS;b=lambda c,r,sm,sq=(1,1,1),cut=False:h.cone('head',c,c+V(0,1e-4,0),r*HS,r*HS,sm*HS,sq,cut=cut)
    b(p_(0,.034,-.012),.092,.01,(.95,1.02,1.12));h.cone('head',p_(0,.020,.030),p_(0,-.070,.040),.086,.050,.03,(1,1,1.05))   # 매끈한 머리와 지워진 얼굴
    for s in (1,-1):
        b(p_(s*.030,-.006,.112),.0165,.022,(1.1,1.5,1),True);h.cone('head',p_(s*.022,-.030,.112),p_(s*.014,-.085,.090),.0095,.007,.016,cut=True)   # 녹아내린 눈구멍 자국
        h.cone('head',p_(s*.090,.012,-.012),p_(s*.083,-.022,.000),.0135,.0090,.006,(.5,1,1))
    h.cone('head',p_(0,.004,.100),p_(0,-.040,.108),.007,.010,.016);h.cone('head',(0,1.37,-.010),(0,1.52,.004),.052,.050,.016)
    for s in (1,-1):h.cone('head',(s*.060,1.515,.002),(s*.014,1.400,.040),.011,.012,.012)
    h.F['all']=h.F['head']
    # 환자복 윗도리: 넓은 목, 굽은 등, 아래로 퍼진다
    g.cone('gown',(0,1.300,-.018),(0,1.08,-.002),.135,.146,.05,(1.12,1,.94),wr(.008,13,.7,.2));g.cone('gown',(-.122,1.322,-.020),(.122,1.322,-.020),.060,.060,.05);g.cone('gown',(0,1.300,-.050),(0,1.385,-.044),.098,.072,.05,(1.1,1,1))
    [g.cone('gown',(s*.045,1.372,-.026),(s*.150,1.335,-.020),.050,.052,.05) for s in (1,-1)];g.cone('gown',(0,1.09,-.002),(0,.985,.0),.146,.152,.05,(1.12,1,.95))
    g.add('gown',V(-.07,1.27,.02),V(.07,1.46,.17),lambda x,y,z:np.maximum(np.maximum(np.abs(x)-.50*(y-1.265),.024-z),1.265-y),.003,cut=True);g.cone('neckin',(0,1.28,.010),(0,1.40,.004),.092,.054,.02,(1.1,1,.95));g.cone('neckin',(-.07,1.335,.012),(.07,1.335,.012),.040,.040,.03)
    g.cone('gown',(-.03,1.383,-.072),(.03,1.383,-.072),.018,.018,.02)
    for n,s in (('L',1),('R',-1)):
        a,e,w,t,k,c=(J[q+n][1] for q in ('ua','fa','ha','th','si','ft'));T=TOE[n];d=nz(w-e)
        g.cone('sleeve',a+V(-s*.010,-.012,0),a*.42+e*.58,.062,.066,.05,fold=wr(.009,20,1.3+s,1.));g.cyl('sleeve',a*.46+e*.54,a*.30+e*.70,.0655,.0675,rd=.003,sm=.016,hollow=.008)
        g.cone('ua'+n,a*.60+e*.40,e,.043,.037,.01,(1,1,1.1));g.cone('fa'+n,e,e*.62+w*.38,.0375,.0405,.012);g.cone('fa'+n,e*.62+w*.38,w+d*.012,.0400,.0262,.012);g.ball('ua'+n,e+V(0,0,-.012),.030,.012);hand(g,n,s,w,d)
        g.cone('leg',t+V(0,.02,0),k,.082,.064,.04,(1,1,1.06),saw(5,.0085,.3*s,s));g.cone('leg',k+V(0,.01,0),k*.42+c*.58,.0635,.0560,.02,(1,1,1.10),saw(4,.0085,.1,-s));g.cone('leg',k*.42+c*.58,c,.0565,.0470,.02,(1,1,1.04),saw(3,.0080,.6,s))
        g.ball('ft'+n,c+V(0,-.010,-.012),.052,.02,(1,1.05,1.08),);g.cone('ft'+n,c+V(0,-.045,-.026),T+V(0,.026,-.050),.052,.046,.03,(1.04,1,1),saw(4,.006,.2,s));g.cone('ft'+n,T+V(0,.030,-.070),T+V(0,.022,-.020),.050,.044,.03,(1.14,.95,1),saw(3,.006,.5,s))
        g.plane('ft'+n,p=V(0,.004,0),n=(0,-1,0),sm=.010)
    g.cone('leg',(-.03,.93,-.004),(.03,.93,-.004),.104,.104,.05,(1.1,1,.95))
    for n in 'LR':g.F['arm'+n]=np.min([g.F[k+n] for k in('ua','fa','ha','k1','k2','tb')]+[g.F['sleeve']],0);g.F['skin'+n]=np.min([g.F[k+n] for k in('ua','fa')],0)
    g.F['all']=np.min([g.F[k] for k in('gown','sleeve','leg','neckin','ftL','ftR')],0)
    for (n,e,r) in EY:
        P=EP[n][0];u=nz(P[3]-P[2]);S.tube('st',[P[0]-RB@V(0,.03,.0),P[1],P[2],P[3]-u*r*.7],[.034,.026,.0230,.0240],.006,tw=.07,m=8);S.ball('ey'+n[1],P[3],r,.001);S.cone('st',P[3]-u*r*1.08,P[3]-u*r*.72,.027,.052,.010)
    S.F['all']=np.min([S.F[k] for k in('st','eya','eyb','eyc')],0)
    p=lambda k,t,b,kind='cloth',gg=g,**z:part(gg,k if isinstance(k,list) else [k],t,b,kind,id=k if isinstance(k,str) else k[0],**z)
    p(['gown','sleeve','leg'],3900,gownw,ao='all');p('neckin',160,'chest','skin',ao='all');p('head',1500,lambda P:hw(P),'head',h,ao='all',den=1.7)
    p('st',1100,stw,'stalk',S,ao='all',den=1.3)
    for n in 'abc':p('ey'+n,300,'e'+n+'2','eye',S,ao='all',den=1.5)
    for n in 'LR':
        p('ft'+n,420,lambda P,n=n:boot(P,n),'wrap',ao='all');p('skin'+n,420,lambda P,n=n:armw(P,n),'skin',ao='arm'+n)
        for k,t in (('ha',330),('k1',260),('k2',250),('tb',130)):p(k+n,t,k+n,'skin',ao='arm'+n,den=1.05)
        a,e=J['ua'+n][1],J['fa'+n][1];s=1 if n=='L' else -1;q=a*.30+e*.70;ax=nz(e-a);r_=np.random.default_rng(5+s)
        for i in range(9):
            an=2*np.pi*(i+.5)/9;o=nz(V(np.sin(an),0,np.cos(an))-ax*(V(np.sin(an),0,np.cos(an))@ax));l=r_.uniform(.022,.050);leaf([q-ax*.020+o*.0635,q+ax*l*.45+o*.0655,q+ax*l+o*.066],[.024,.017,.002],o,lambda t,n=n:{'ua'+n:1.},'tail',30+i,fold=.12,th=.003)
    drape(g,['gown','leg'],0,2*np.pi,44,7,1.075,lambda u:.440+.025*np.sin(u*2*np.pi*2+1)+.018*np.sin(u*2*np.pi*5),.006,lambda u:.15,'tail',21,ns=8,seg0=.47,L0=.44,wav=.012,th=.005,jag=.075,over=.64,den=1.1)
def gownw(P):
    a=[k+n for k in('fa','ha') for n in 'LR'];f=np.clip((np.minimum(G.at('gown',P),G.at('leg',P))-G.at('sleeve',P))/.030+.35,0,1)[:,None];return top4(wbody(P,skip=a)*f+wbody(P,skip=a+['uaL','uaR'])*(1-f))
def stw(P):
    W=np.zeros((len(P),len(NAMES)))
    for i,p in enumerate(P):
        best=None
        for n,(Q,r) in EP.items():
            for j in range(3):
                a,b=Q[j],Q[j+1];u=b-a;t=np.clip((p-a)@u/(u@u),0,1);d=np.linalg.norm(p-a-u*t)
                if best is None or d<best[0]:best=(d,n,j,t)
        d,n,j,t=best;w=np.clip((t-.6)/.8,0,.5) if j<2 else 0;v=np.clip((.4-t)/.8,0,.5) if j else 0
        W[i,IX[f'{n}{j}']]=1-w-v
        if w:W[i,IX[f'{n}{j+1}']]+=w
        if v:W[i,IX[f'{n}{j-1}']]+=v
        if j==0:c=np.clip(1-t/.25,0,1);W[i]*=1-c;W[i,IX['chest']]+=c
    return W
def armw(P,n):
    a,e,w=(J[k+n][1] for k in('ua','fa','ha'));d=nz(nz(e-a)+nz(w-e));t=np.clip(((P-e)@d)/.07+.5,0,1);t=t*t*(3-2*t);W=np.zeros((len(P),len(NAMES)));W[:,IX['ua'+n]]=1-t;W[:,IX['fa'+n]]=t;return W
def hw(P):
    t=np.clip((P[:,1]-1.405)/.075,0,1);t=t*t*(3-2*t);W=np.zeros((len(P),len(NAMES)));W[:,IX['head']]=t;W[:,IX['neck']]=1-t;return W
def boot(P,n):
    W=np.zeros((len(P),len(NAMES)));t=np.clip((P[:,1]-.100)/.05,0,1);t=t*t*(3-2*t);W[:,IX['si'+n]]=t;W[:,IX['ft'+n]]=1-t;return W
GN,WP,SK=V(166,156,138),V(170,155,136),V(176,156,140)
def cl(q,base,f0,f1,f2,cv,cw,ao):
    m=len(q);w=noise3(q*V(1,.35,1),85,3);c=mixc(np.tile(base,(m,1)),base*V(.62,.58,.54),np.clip(.35+f0*.7+.4*f1,0,1)*.60);c=mixc(c,(112,84,66),np.clip(fbm(q,8,8)*1.7-.55,0,1)*.42);c=mixc(c,(214,206,186),np.clip(cv*1.2+cw*.10+.2*f2-.05,0,1)*.45)
    c=mixc(c,(84,34,30),np.clip(fbm(q,16,15)*2.2-1.35,0,1)*.6);sp=noise3(q,120,9);c=mixc(c,(74,56,46),np.clip(sp*1.6-2.4,0,1)*.7);c=mixc(c,(52,42,36),np.clip(ao*1.15-.25+.25*f1,0,1)*.60);return c*(1+.07*w)[:,None]
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k=='tail':
        u,t=lu[:,0],lu[:,1];f0,f1,f2=fbm(q,5,2),fbm(q,14,1),fbm(q,50,4);c=cl(q,GN,f0,f1,f2,0*f1,0*f1,.05+0*f1);sh=.95+.22*np.clip(n@V(-.45,.45,.75),-.5,1);a=np.arctan2(q[:,0],q[:,2]);r=np.sin(a*8+1.7*f0+t*2.2);s=(1+.20*r*np.clip(.35+t*.8,.2,1));c=mixc(c,(72,56,46),np.clip(-r-.55,0,1)*.6);c=c*np.where(I>=p['half'],.42,1.)[:,None]*(s*sh)[:,None]
        return mixc(c,(66,46,38),np.clip((t-.86)/.14+.6*f1,0,1)*.62)
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,5,2),fbm(Q,14,1),fbm(Q,55,4);x,y,z=q.T
    if k=='eye':
        i=p['id'][-1];P,r=EP['e'+i];d=nz(RB@V({'a':.35,'b':.45,'c':-.15}[i],.10,1.));u=(q-P[3])@d/r;c=mixc(np.tile(V(222,212,196),(m,1)),(176,158,140),np.clip(.35+f1,0,1)*.45);v=np.abs(noise3(Q,30,5)+.4*noise3(Q,70,2));c=mixc(c,(150,62,54),np.clip(1-v/.10,0,1)*np.clip((.75-u)/.5,0,1)*.55);c=mixc(c,(120,60,52),np.clip((-u-.45)/.4,0,1)*.8)
        c=mixc(c,(104,82,58),np.clip((u-.900)/.02,0,1)*.85);c=mixc(c,(14,10,10),np.clip((u-.952)/.012,0,1));return finish(c,N,n,ao*.35,cv*.4,cw*.3,.8)
    if k=='stalk':
        c=mixc(np.tile(V(94,58,50),(m,1)),(54,32,29),np.clip(.4+f1*.9,0,1)*.6);c=mixc(c,(142,100,86),np.clip(cv*1.3+cw*.15+.2*f2-.1,0,1)*.5);return finish(c,N,n,ao*.6,cv,cw,1.1)
    if k in('skin','head'):
        c=mixc(np.tile(SK,(m,1)),(138,112,98),np.clip(.38+f1*.8+f0*.3,0,1)*.55);c=mixc(c,(164,146,132),np.clip(fbm(Q,9,7)*1.5-.3,0,1)*.4);c=mixc(c,(230,206,188),np.clip(cv*1.1+cw*.10+.14*f2,0,1)*.45)
        if k=='head':
            X,Y,Z_=((q-HC)/HS).T;sp=noise3(Q,95,9);c=mixc(c,(128,100,88),np.clip(sp*1.5-1.9,0,1)*.6);f=np.clip((Z_-.030)/.035,0,1)*np.clip((.030-Y+.018*f1)/.055,0,1);c=mixc(c,(74,34,30),f*np.clip(.72+.45*f1,0,1)*.92)
            c=mixc(c,(18,9,10),(np.exp(-(((abs(X)-.030)/.017)**2+((Y+.008)/.026)**2))+.8*np.exp(-(((abs(X)-.020)/.010)**2+((Y+.055)/.034)**2)))*(Z_>.04)*.95);c=mixc(c,(118,60,52),np.exp(-((X/.009)**2+((Y+.03)/.045)**2))*(Z_>.06)*.5);c=mixc(c,(120,52,46),np.clip((-Y-.085)/.03,0,1)*np.clip(.4+f1,0,1)*.5);return finish(c,N,n,ao*.7,cv,cw,.9)
        if p['id']=='neckin':c=mixc(c,(96,40,36),np.clip(.5+f1,0,1)*.6);return finish(c,N,n,ao,cv,cw,1.)
        if p['id'][:2]=='k2':h=HAND[p['id'][-1]];r=np.linalg.norm(q-h,axis=1);c=mixc(c,(70,46,40),np.clip((r-.072)/.02,0,1)*.75)
        c=mixc(c,(120,64,54),np.clip(fbm(Q,11,3)*1.9-1.,0,1)*.5);return finish(c,N,n,ao*.85,cv,cw,1.1)
    if k=='wrap':return finish(cl(Q,WP,f0,f1,f2,cv*1.2,cw,ao),N,n,ao,cv,cw,1.25)
    lg=g.at('leg',Q)<np.minimum(g.at('gown',Q),g.at('sleeve',Q));c=np.where(lg[:,None],cl(Q,WP,f0,f1,f2,cv*1.2,cw,ao),cl(Q,GN,f0,f1,f2,cv,cw,ao));b=np.clip(1-np.linalg.norm((q-EB)*V(.8,.55,1),axis=1)/.075+.25*f1,0,1);c=mixc(c,(96,36,32),b*(~lg)*.8);nk=np.clip(1-np.abs(np.abs(x)-.50*(y-1.265))/.010,0,1)*(y>1.262)*(y<1.40)*(z>.02);c=mixc(c,(100,44,38),nk*.7);return finish(c,N,n,ao,cv,cw,1.15)
# ── 동작
ST=dict(hip=(0,-.092,-.050),hipR=(9,-8,0),spine=(14,2,0),chest=(18,5,0),neck=(8,0,0),head=(14,3,2),fL=(.020,0,.23,0,8),fR=(-.020,0,-.24,0,22),aL=(.175,-.410,.165),aR=(-.185,-.425,.130),poL=(.7,-.2,-.9),poR=(-.7,-.2,-.9),hL=(0,-15,0),hR=(0,15,0),kL=(38,44,18),kR=(34,40,14),kn=.18)
B=lambda p,a,w:np.exp(-((p-a)/w)**2)
def idle(t):
    """선 채로 졸아 고개가 떨어지다 번쩍 깬다. 눈들이 뒤늦게 출렁인다"""
    p=t/3.2;d=np.clip((p-.12)/.44,0,1)**1.6*(p<.60)+(p>=.60)*max(0,1-(p-.60)/.045);j=B(p,.665,.040);q=B(p,.76,.05)
    return plus(ST,hip=(.016*S_(p),-.020*d+.014*j,-.012*d+.004*S_(p,.2)),hipR=(2*d-3*j,0,1.2*S_(p)),spine=(4*d-6*j+1.2*S_(2*p),0,0),chest=(7*d-10*j+1.6*S_(2*p,-.07),4*S_(p,-.1),1.5*S_(p,-.1)),neck=(6*d-7*j,0,0),head=(16*d-20*j+4*q,16*j-9*q+3*S_(p,.1),7*d-5*j),aL=(0,-.012*d+.020*j,.022*d+.02*j),aR=(0,-.014*d+.018*j,.026*d+.01*j),kL=(18*j-6*d,20*j,8*j),kR=(20*j-6*d,22*j,8*j))
WT=1.16
def walk(t):
    """발을 끌며 앞으로 쏟아질 듯 걷는다. 팔은 매달려 늦게 흔들린다"""
    p=t/WT;b=dict(ST);b.update(fL=np.add(foot(p,.205,.64,.050,10,30,8,.022),(.012,0,-.0,0,0)),fR=np.add(foot(p+.5,.190,.66,.030,4,38,18,-.030),(-.020,0,-.0,0,0)))
    b.update(hip=(.044*S_(p,-.03),-.074-.022*C_(2*p,-.08),-.02+.016*S_(2*p,.1)),hipR=(14+2.5*S_(2*p,.05),-10*C_(p,-.02),6*S_(p,-.04)),spine=(15+2*S_(2*p,-.05),4*C_(p,-.06),-5*S_(p,-.06)),chest=(20+3.5*S_(2*p,-.12),11*C_(p,-.10),-7*S_(p,-.09)),neck=(10,0,0),head=(13+6*S_(2*p,-.24),-8*C_(p,-.18),11*S_(p,-.22)),
      aL=(.185,-.395+.012*C_(2*p,.1),.215-.105*C_(p,-.12)),aR=(-.195,-.405+.012*C_(2*p,.1),.190+.105*C_(p,-.12)),hL=(8*C_(p,-.24),-15,0),hR=(-8*C_(p,-.24),15,0),kL=(38+8*S_(p),44,18),kR=(34-8*S_(p),40,14));return b
AT=track([(0,ST),
 (.10,dict(hip=(.005,-.085,-.075),hipR=(14,4,0),spine=(16,3,0),chest=(22,8,2),neck=(12,0,0),head=(18,6,4),gL=0,wL=(.30,.80,.10),aL=(.20,-.38,.10),aR=(-.20,-.38,.14),fL=(.020,0,.17,0,8),fR=(-.020,0,-.17,0,18))),
 (.24,dict(hip=(.020,-.040,-.190),hipR=(-4,24,-2),spine=(-6,10,0),chest=(-12,22,4),neck=(-6,0,0),head=(-8,-34,-4),gL=1,wL=(.38,1.80,-.20),hL=(-24,-20,0),poL=(1,.25,-.6),kL=(18,28,0),aR=(-.20,-.20,.33),kR=(24,30,8),fL=(.020,.050,.15,-14,6),fR=(-.020,0,-.17,0,30),shL=(0,.030,-.030))),
 (.40,dict(hip=(.024,-.052,-.215),hipR=(-6,28,-2),chest=(-15,26,5),head=(-10,-40,-5),wL=(.35,1.88,-.26),kL=(12,22,-4),aR=(-.19,-.18,.35),fL=(.020,.070,.17,-16,6),fR=(-.020,0,-.17,0,32),shL=(0,.036,-.035))),
 (.455,dict(hip=(.008,-.100,.050),hipR=(12,0,0),spine=(10,2,0),chest=(12,4,2),neck=(4,0,0),head=(0,-6,0),wL=(.28,1.66,.40),hL=(-20,-10,0),aR=(-.22,-.33,.10),fL=(.020,.030,.44,-10,8),fR=(-.020,0,-.17,16,28),shL=(0,.030,.030))),
 (.50,dict(hip=(.0,-.190,.262),hipR=(4,-26,1),spine=(5,-11,0),chest=(4,-28,-2),neck=(-2,0,0),head=(4,55,3),gL=1,wL=(.07,1.25,1.42),hL=(18,0,0),poL=(1,-.1,-.4),kL=(2,6,0),shL=(0,.012,.120),shR=(0,0,-.02),aR=(-.25,-.30,-.02),fL=(.020,0,.49,0,8),fR=(-.020,0,-.17,38,26))),
 (.535,dict(hip=(.0,-.200,.272),chest=(7,-30,-3),wL=(.03,1.18,1.42),hL=(26,0,0),kL=(16,22,6))),
 (.67,dict(hip=(-.006,-.215,.225),hipR=(24,-14,2),spine=(20,-4,0),chest=(28,-14,-3),neck=(10,0,0),head=(10,16,6),wL=(-.04,.72,.86),hL=(20,0,0),kL=(52,60,24),aR=(-.22,-.36,.06),fL=(.020,0,.49,0,8),fR=(-.020,0,-.17,36,24),shL=(0,.0,.05))),
 (.84,dict(hip=(.0,-.110,.060),hipR=(15,-8,0),spine=(16,2,0),chest=(21,3,0),neck=(11,0,0),head=(18,5,3),gL=0,wL=(.15,.70,.40),aL=(.17,-.40,.215),hL=(0,-15,0),kL=(40,46,18),kR=(34,40,14),aR=(-.185,-.415,.175),fL=(.020,.040,.30,2,8),fR=(-.020,0,-.17,6,18),shL=(0,0,0),shR=(0,0,0),poL=ST['poL'])),(1.,dict(ST,gL=0,wL=(.17,.75,.3)))],1.)
HT=track([(0,ST),(.05,dict(hip=(.012,-.055,-.130),hipR=(-2,2,3),spine=(-2,6,3),chest=(-8,14,7),neck=(-8,0,0),head=(-22,-18,-16),aR=(-.28,-.30,.26),aL=(.29,-.28,.28),kR=(12,18,0),kL=(12,18,0),fL=(.020,0,.17,-8,8))),(.14,dict(hip=(0,-.110,-.090),hipR=(16,-10,0),spine=(18,2,0),chest=(24,6,-4),neck=(13,0,0),head=(24,8,10),aR=(-.17,-.38,.23),aL=(.17,-.38,.25),kR=(40,46,16),kL=(40,46,16),fL=(.020,0,.17,0,8))),(.27,dict(hip=(0,-.085,-.055),chest=(20,6,0),head=(16,4,3))),(.44,ST)],.44)
DT=track([(0,ST),(.10,dict(hip=(.010,-.060,-.120),hipR=(-4,-4,3),spine=(-4,5,3),chest=(-10,12,7),neck=(-9,0,0),head=(-20,-14,-14),aR=(-.32,-.26,.24),aL=(.32,-.26,.24),kR=(12,18,0),kL=(12,18,0),fL=(.020,0,.17,-8,8),limp=0,set=0)),
 (.34,dict(hip=(-.012,-.270,-.080),hipR=(8,2,4),spine=(14,2,2),chest=(22,4,3),neck=(12,0,0),head=(24,-4,8),aR=(-.16,-.40,.18),aL=(.17,-.40,.18),kR=(30,36,14),kL=(30,36,14),fL=(.02,0,.09,20,10),fR=(-.02,0,-.18,44,14),limp=.15)),
 (.52,dict(hip=(-.014,-.450,-.035),hipR=(9,2,3),spine=(16,0,1),chest=(24,0,2),head=(26,2,-6),fL=(.03,0,-.33,63,10),fR=(-.03,0,-.38,63,12))),
 (.74,dict(hip=(-.012,-.455,.0),hipR=(16,0,6),spine=(16,0,6),chest=(24,0,8),neck=(12,0,0),head=(20,8,12),aR=(-.22,-.36,.20),aL=(.24,-.32,.24),limp=.4)),
 (1.00,dict(hip=(.045,-.675,.14),hipR=(62,-10,22),spine=(12,-4,12),chest=(10,-4,10),neck=(4,0,0),head=(-8,30,18),aR=(-.34,-.10,.22),aL=(.18,-.12,.34),fL=(.03,0,-.52,74,10),fR=(-.03,0,-.60,74,10),kR=(16,22,0),kL=(20,26,4),limp=.7,set=.0)),
 (1.10,dict(hip=(.045,-.655,.145),hipR=(64,-10,22),chest=(7,-4,10),head=(-12,34,20))),(1.24,dict(hip=(.045,-.676,.15),hipR=(66,-10,22),chest=(9,-4,10),head=(-6,38,22),kR=(22,28,4))),(1.6,dict(kR=(36,44,14),kL=(40,48,16),limp=.7))],1.6)
def clips():
    OPT.update(sole=((-.096,.150),(-.096,-.070),(-.080,.176)),leg=.110,floor=.02,shin=(.112,.080),follow=.85,web=1.18,vmax=4.)
    return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
TONE=(.56,1.18)
SCALE=(1.12,1,1.12)
