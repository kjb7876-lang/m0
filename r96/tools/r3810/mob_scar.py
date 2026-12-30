"""무명 검흔(relief156): 이름 없이 떠도는 칼자국. 부챗살 진 쇠껍질을 겹겹이 얹은 종 모양 몸, 창살 박힌 작은 창, 뒤로 흩날리는 깃 자락, 머리 위 바늘 달린 아치와 물방울 등잔 둘. 몸을 젖혔다가 통째로 들이받아 벤다."""
from core import *
from anim import *
from bake import fbm,mixc,field,finish,noise3
PF=[(.545,.330),(.60,.315),(.70,.272),(.84,.232),(1.00,.196),(1.16,.160),(1.30,.122),(1.42,.080),(1.50,.040),(1.535,.006)]
RB=lambda y:np.interp(y,[p[0] for p in PF],[p[1] for p in PF])
AG=[(s*a,k) for s in(1,-1) for k,a in enumerate((.95,1.75,2.65))]   # 깃 자락이 붙는 여섯 각
CY=1.72;LX=.325;FD=[]
def skeleton():
    human(hip=.74,spine=.92,chest=1.10,neck=1.28,head=1.42,sx=.16,sy=1.20)
    for ti,(y,p) in enumerate(((1.24,'chest'),(.92,'spine'))):
        for s in(1,-1):
            for k,a in enumerate((.95,1.75,2.65)):
                o=V(np.sin(s*a),0,np.cos(a));r=RB(y);b=V(0,y,0)+o*(r+.01);q=nz(o*V(1,0,1)+V(0,0,-.55));L=.17+.04*ti;m=f'f{ti}{"LR"[s<0]}{k}_';J[m+'0']=(p,b);J[m+'1']=(m+'0',b+q*L*.55+V(0,-L*.80,0));FD.append((m,p,nz(q*.55+V(0,-.80,0)),o,a,ti))
    for i,(x,z,L) in enumerate(((-.13,-.04,.30),(.12,-.06,.33),(0,-.14,.42),(0,.06,.26))):b=V(x,.60,z);chain(f'w{i}_','hips',[b,b+V(x*.25,-L*.36,-.02),b+V(x*.1,-L*.70,-.06),b+V(-x*.2,-L,-.05)],'free',K=26.,C=5.5,g=.6,floor=.14,vmax=4.6,lay=1)
    for s,n in((1,'L'),(-1,'R')):chain('ln'+n,'head',[(s*LX,1.600,0),(s*LX,1.520,0),(s*LX,1.335,0)],'free',K=26.,C=2.6,g=1.,hang=.8,vmax=3.6)
    chain('nd','head',[(0,CY-.02,0),(0,CY-.16,0)],'free',K=60.,C=3.,g=1.,hang=.7,vmax=3.)
G=Grid((-.50,.44,-.46),(.50,1.62,.50),.0062);H=Grid((-.42,1.30,-.07),(.42,1.98,.07),.0036)
NF=9
def shape():
    g=G;h=H;Z=(0,0,1)
    # 겹겹이 얹은 쇠껍질: 아래로 갈수록 벌어지고 부챗살과 조개 테가 졌다
    T=[(1.545,1.440),(1.470,1.345),(1.385,1.240),(1.285,1.120),(1.170,.985),(1.040,.830),(.890,.690),(.755,.548)]
    for i,(y1,y0) in enumerate(T):
        def f(x,y,z,y1=y1,y0=y0,i=i):
            a=np.arctan2(x,z);r=np.hypot(x,z);t=np.clip((y1-y)/(y1-y0),0,1);rb=np.interp(y,[p[0] for p in PF],[p[1] for p in PF]);big=i>=6;fl=(.008+.026*t**2.2+(.040*t**3 if i==7 else 0));u=np.abs(np.sin(a*NF*.5+(i%2)*np.pi/2*0+.3));rib=(.013 if big else .0045+.0008*i)*(u**.55-.6)*np.clip(t*1.5+.15,0,1)*np.clip(rb/.12,0,1);sc=(.034 if i==7 else .020 if big else .010)*(1-u**.8);R=rb+fl+rib;return np.maximum(np.maximum((r-R)*.82,(R-.030-r)*.82 if i==7 else -9.),np.maximum(y-y1,(y0+sc-y)*.9))
        g.add('bell',(-.44,y0,-.44),(.44,y1,.44),f,.0025)
    # 창: 어두운 구멍, 둘레 테, 휜 창살
    WY=.985;zf=.228;W=V(0,WY,zf)
    g.add('bell',(-.075,WY-.075,.12),(.075,WY+.075,.36),lambda x,y,z:np.maximum((np.sqrt((x/.066)**2+((y-WY)/.060)**2)-1)*.058,.175-z),.003,cut=True)
    P=[V(np.sin(a)*.071,WY+np.cos(a)*.065,zf+.004) for a in np.linspace(0,2*np.pi,21)]
    for p,q in zip(P,P[1:]):g.cone('iron',p,q,.0085,.0085,.002)
    for x in(-.040,-.0135,.0135,.040):
        Q=[V(x*(.55+.55*np.cos(t*1.35)),WY+t*.082,zf+.004+.010*np.cos(t*1.5)) for t in np.linspace(-1,1,8)]
        for p,q in zip(Q,Q[1:]):g.cone('iron',p,q,.0062,.0062,.002)
    for y in(-.022,.024):g.cyl('iron',(-.064,WY+y,zf+.012),(.064,WY+y,zf+.012),.0055,rd=.002)
    for s in(1,-1):   # 창 양옆의 감긴 쇠덩굴
        Q=[V(s*(.076+.030*np.sin(t*4.4)*(1-t*.5)+.010*t),WY-.045+.110*t-.025*np.cos(t*4.4),zf-.018-.012*t) for t in np.linspace(0,1,10)]
        for p,q,r in zip(Q,Q[1:],np.linspace(.0075,.0040,9)):g.cone('iron',p,q,r,r*.92,.002)
    g.ball('iron',(0,WY+.090,zf-.004),.011,.003);g.cone('iron',(0,WY+.088,zf-.004),(0,WY+.128,zf-.022),.008,.0025,.003)
    # 머리 위 아치: 휜 쇠, 끝의 소용돌이, 못과 첨탑
    A=np.linspace(-1,1,25);ar=lambda t:V(t*LX,1.610+(CY-1.610)*(1-abs(t)**2.2),0)
    for p,q in zip(A,A[1:]):h.cone('arch',ar(p),ar(q),.0125,.0125,.002)
    for s in(1,-1):
        c=V(s*(LX+.022),1.632,0);S=[c+V(s*np.cos(t)*r,np.sin(t)*r,0) for t,r in zip(np.linspace(np.pi*1.05,np.pi*1.05-6.6,15),np.linspace(.034,.010,15))]
        for p,q in zip(S,S[1:]):h.cone('arch',p,q,.0078,.0072,.002)
        h.ball('arch',ar(s),.0165,.003)
    for t in(-.78,-.56,-.34,.34,.56,.78):p=ar(t);n=nz(V(t*.75,1,0));h.cone('arch',p,p+n*.034,.0055,.0045,.002);h.ball('arch',p+n*.037,.0095,.002)
    h.lathe('arch',V(0,CY,0),[(-.030,.010),(-.022,.026),(-.008,.030),(.004,.018),(.020,.014),(.026,.027),(.040,.027),(.046,.013),(.068,.011),(.074,.021),(.086,.021),(.092,.010),(.112,.009),(.117,.015),(.126,.014),(.132,.007),(.190,.0015)],sm=.002)
    h.cyl('arch',(0,CY,0),(0,1.505,0),.0105,rd=.002);h.lathe('arch',V(0,1.50,0),[(.0,.026),(.018,.022),(.026,.012),(.060,.009)],sm=.003)
    for t,L in((-.70,.085),(-.50,.115),(-.28,.130),(.28,.130),(.50,.115),(.70,.085)):p=ar(t);h.ball('nd',p+V(0,-.016,0),.0085,.001);h.cone('nd',p+V(0,-.016,0),p+V(0,-.016-L*.55,0),.0060,.0072,.001);h.cone('nd',p+V(0,-.016-L*.55,0),p+V(0,-.016-L,0),.0072,.0014,.002)
    for s,n in((1,'L'),(-1,'R')):
        c=V(s*LX,0,0)
        for i,y in enumerate((1.588,1.566,1.544,1.522)):h.slab('ch'+n,c+V(0,y,0),frame((0,1,0),(1,0,.0) if i%2 else Z),(.0085,.0150,.0040),.004)
        h.lathe('ln'+n,c+V(0,1.335,0),[(.0,.002),(.022,.010),(.030,.018),(.052,.044),(.074,.052),(.092,.046),(.118,.026),(.140,.015),(.150,.020),(.158,.019),(.164,.008),(.180,.005)],fold=lambda a,y:.003*np.abs(np.sin(a*4))*(y>.03)*(y<.14),sm=.002);h.cyl('ln'+n,c+V(0,1.402,0),c+V(0,1.414,0),.0545,rd=.003)
    g.F['all']=np.minimum(g.F['bell'],g.F['iron']);h.F['all']=np.min([h.F[k] for k in list(h.F)],0)
    YB=[J[k][1][1] for k in('hips','spine','chest','neck')]
    def bw(P):
        y=np.atleast_2d(P)[:,1];w=np.zeros((len(y),len(NAMES)));q=np.interp(y,[.70,.86,1.04,1.22,1.36],[0,.9,1.9,2.9,3.]);K=('hips','spine','chest','neck')
        for i,k in enumerate(K):w[:,IX[k]]=np.clip(1-np.abs(q-i),0,1)
        return w
    def p(k,t,b,kind,gg,**z):return part(gg,[k],t,b,kind,id=k,ao='all',**{**dict(hard=50),**z})
    p('bell',4300,bw,'plate',g,den=1.1);p('iron',900,lambda P:np.repeat(bw(V(0,WY,0)),len(P),0),'iron',g,den=1.2)
    p('arch',1750,'head','iron',h,den=.9);p('nd',330,lambda P:(lambda k:one(P,'nd0')*k+one(P,'head')*(1-k))(np.clip((CY-.03-P[:,1])/.12,0,1)[:,None]*0+1),'iron',h,den=.8)
    for n in 'LR':p('ch'+n,130,'ln'+n+'0','iron',h,den=.8);p('ln'+n,420,'ln'+n+'1','lamp',h,den=1.1)
    # 깃 자락: 옆과 뒤를 덮은 길쭉한 천, 끝이 말려 흩날린다
    r_=np.random.default_rng(156);cnt=0
    for ri,(y,n,L,w) in enumerate(((1.475,7,.20,.040),(1.375,8,.25,.050),(1.265,9,.29,.058),(1.150,9,.31,.064),(1.030,10,.33,.068),(.905,10,.34,.072),(.780,11,.33,.076),(.655,11,.29,.072))):
        for i in range(n):
            a=.72+(2*np.pi-1.44)*(i+.5*(ri%2)*.8+.1)/(n-.2)+r_.uniform(-.06,.06);s_,c_=np.sin(a),np.cos(a);side=np.sin(a);bk=np.clip(-c_,0,1);o=V(s_,0,c_);r=RB(y)+.022+.010*(ri%2);l=L*r_.uniform(.8,1.25)*(1.+.25*bk);out=.55*r_.uniform(.7,1.3);t=np.linspace(0,1,6);cu=r_.uniform(-.5,.5)
            C=np.array([V(0,y+.02,0)+o*(r+l*(.10*x+out*x**2.4))+V(0,-l*(x*(.98-.30*x*x)),-.30*l*x**1.8)+V(c_,0,-s_)*cu*l*.35*x**2+V(0,.10*l*np.clip(x-.6,0,1)**1.4,0) for x in t]);nm=np.array([o]*6)+V(0,.45,0)
            aa=(a+np.pi)%(2*np.pi)-np.pi;ss=1 if aa>0 else -1;k=int(np.argmin([abs(abs(aa)-q) for q in(.95,1.75,2.65)]));ti=0 if y>1.08 else 1;b=f'f{ti}{"LR"[ss<0]}{k}_';wb=bw(V(0,y,0))[0];B={NAMES[j]:wb[j] for j in np.where(wb>0)[0]}
            def bo(x,b=b,B=B):
                u=np.clip((x-.02)/.45,0,1);v=np.clip((x-.45)/.45,0,1);D={k_:q*(1-u) for k_,q in B.items()};D[b+'0']=u*(1-v);D[b+'1']=u*v;return D
            leaf(C,w*np.array([.75,1.05,1.,.72,.38,.03])*r_.uniform(.85,1.15),nm,bo,'rag',500+cnt,fold=.22,th=.005,nu=1,jag=.22,den=.85);cnt+=1
    # 아래로 꼬리지는 가는 가닥
    for i in range(20):
        a=2*np.pi*(i+.5)/20+r_.uniform(-.1,.1);o=V(np.sin(a),0,np.cos(a));r=r_.uniform(.08,.19);b=V(0,.60,-.02)+o*r;L=r_.uniform(.20,.32)*(1+.9*(r<.14));ph=r_.uniform(0,6);t=np.linspace(0,1,8);C=np.array([b+V(o[0]*.05*x+.028*np.sin(x*7+ph)*x,-L*x,o[2]*.04*x-.10*x*x+.02*np.cos(x*6+ph)*x) for x in t]);C[:,1]=np.maximum(C[:,1],.10)
        k=int(np.argmin([np.hypot(b[0]-x,b[2]-z) for x,z in((-.13,-.04),(.12,-.06),(0,-.14),(0,.06))]))
        def bo(x,k=k):
            u=np.clip(x*3-.2,0,2);j=int(min(u,1));f_=u-j;D={f'w{k}_0':0.,f'w{k}_1':0.,f'w{k}_2':0.};D[f'w{k}_{j}']+=1-f_;D[f'w{k}_{j+1}']+=f_;h_=1-np.clip(x/.38,0,1);D={a_:b_*(1-h_) for a_,b_ in D.items()};D['hips']=h_;return D
        leaf(C,.026*np.array([1.2,1.1,.95,.8,.62,.45,.28,.04])*r_.uniform(.8,1.2),o+V(0,.2,0),bo,'wisp',700+i,fold=.2,th=.004,nu=1,jag=.12,den=.8)
def color(p,q,n,lu,I):
    k=p['kind'];m=len(q)
    if k in('rag','wisp'):
        u,t=lu[:,0],lu[:,1];r=np.random.default_rng(p['seed']);f=fbm(q,26,3);b=(V(92,98,112) if k=='rag' else V(74,78,92))*r.uniform(.86,1.12);c=mixc(np.tile(b,(m,1)),(38,40,50),np.clip(.30+f*.8+.25*np.abs(u),0,1)*.6);st=np.abs(np.sin(u*9+t*3+f*1.5+p['seed']));c=c*(.80+.34*st)[:,None];c=mixc(c,(168,176,190),np.clip((np.abs(u)-.80)/.12,0,1)*.42+np.exp(-(u/.06)**2)*.32);c=c*np.clip(.66+t*1.2,0,1)[:,None];c=mixc(c,(126,140,170),np.clip((t-.62)/.38,0,1)*.35);return c*np.where(I>=p['half'],.80,1.)[:,None]
    g=p['g'];Q,N,ao,cv,cw=field(g,q,n,p['ao']);f0,f1,f2=fbm(Q,6,2),fbm(Q,18,1),fbm(Q,62,4);x,y,z=q.T
    if k=='plate':
        b=V(112,114,122);c=mixc(np.tile(b,(m,1)),b*V(.56,.56,.62),np.clip(.26+f0*.8+f1*.3,0,1)*.66);c=mixc(c,(186,188,196),np.clip(cv*1.6+.24*f2-.10,0,1)*.50);c=c*np.interp(y,[.55,.70,.80],[.66,.80,1.])[:,None];c=mixc(c,(92,78,70),np.clip(f1*1.4-.55,0,1)*.34);c=mixc(c,(26,26,32),np.clip(ao*1.35-.20,0,1)*.80);r=np.sqrt((x/.066)**2+((y-.985)/.060)**2);c=mixc(c,(8,8,11),np.clip((1.01-r)/.04,0,1)*(z>.08)*.96);return finish(c,N,n,ao,cv,cw,1.1,1.)
    b=V(100,96,96) if k=='iron' else V(140,136,132);c=mixc(np.tile(b,(m,1)),b*V(.52,.52,.56),np.clip(.3+f1,0,1)*.6);c=mixc(c,(204,200,196),np.clip(cv*1.3,0,1)*.6);c=mixc(c,(28,26,30),np.clip(ao*1.2-.3,0,1)*.6)
    if k=='lamp':a=np.arctan2(np.abs(x)-LX,z);c=mixc(c,(20,20,26),np.clip((np.abs(np.sin(a*4))-.86)/.08,0,1)*np.clip((.030-np.abs(y-1.400))/.008,0,1)*.8)
    return finish(c,N,n,ao*.8,cv,cw,1.,1.)
# ── 동작: 땅을 딛지 않는다
ST=dict(hip=(0,0,0),hipR=(2,-4,0),spine=(1,0,0),chest=(1,2,0),neck=(0,0,0),head=(-3,2,0),fL=(0,0,0,0,0),fR=(0,0,0,0,0),aL=(.36,-.3,0),aR=(-.36,-.3,0),kn=0,wn=(.10,0,3,0))   # wn 자락: 뒤로 눕는 몫, 물결 때, 물결 크기(도), 아래로 처지는 몫
def idle(t):
    p=t/3.2;return plus(ST,wn=(.05*S_(p,-.2),2*np.pi*2*p,2.5,0),hip=(.016*S_(p,.1),.034*S_(p),.010*S_(p,.3)),hipR=(1.8*S_(p,-.1),4*S_(p,.12),2.2*S_(p,.05)),spine=(1.4*S_(p,-.16),1.5*S_(p),1.2*S_(p,-.05)),chest=(1.6*S_(p,-.22),1.5*S_(p,-.05),1.2*S_(p,-.12)),head=(2.*S_(p,-.30),3*S_(p,-.1),2.4*S_(p,-.2)))
WT=1.24
def walk(t):
    """앞으로 기운 채 미끄러진다. 밀 때마다 몸이 물결치고 자락이 뒤로 눕는다"""
    p=t/WT;return plus(ST,wn=(.34+.10*C_(2*p,-.2),2*np.pi*2*p,5,0),hip=(.026*S_(p),.020+.026*C_(2*p),.02*S_(2*p,.1)),hipR=(11+3*S_(2*p,.05),7*S_(p,.1),5*S_(p,-.02)),spine=(4+2.6*S_(2*p,-.08),-2*S_(p),-2*S_(p,-.1)),chest=(3+2.6*S_(2*p,-.18),-3*S_(p,-.1),-2.5*S_(p,-.18)),neck=(-2+2*S_(2*p,-.26),0,0),head=(-9+3*S_(2*p,-.34),-3*S_(p,-.2),2.5*S_(p,-.3)))
AT=track([(0,ST),
 (.14,dict(wn=(.02,2,3,0),hip=(0,-.030,-.05),hipR=(-3,-10,0),spine=(-3,-3,0),chest=(-3,-5,0),neck=(-2,0,0),head=(-2,8,0))),
 (.28,dict(wn=(-.10,4,4,0),hip=(-.03,.070,-.26),hipR=(-15,-22,2),spine=(-7,-7,0),chest=(-7,-9,0),neck=(-5,0,0),head=(-4,20,0))),
 (.40,dict(wn=(-.06,6,4,0),hip=(-.03,.085,-.31),hipR=(-18,-26,3),spine=(-8,-8,0),chest=(-8,-10,0),neck=(-6,0,0),head=(-4,24,0))),
 (.455,dict(wn=(.45,7,6,0),hip=(-.01,.040,.16),hipR=(4,-6,0),spine=(1,-2,0),chest=(3,-2,0),neck=(2,0,0),head=(-3,4,0))),
 # 아랫단까지 한 줄로 뻗으며 들이받는다
 (.50,dict(wn=(.88,8,6,0),hip=(.0,-.125,.66),hipR=(14,10,0),spine=(5,4,0),chest=(8,6,0),neck=(7,0,0),head=(-4,-10,0))),
 (.56,dict(wn=(.90,10,6,0),hip=(.0,-.135,.70),hipR=(15,12,0),chest=(9,7,0),neck=(8,0,0),head=(0,-12,0))),
 (.68,dict(wn=(.78,13,8,0),hip=(0,-.110,.62),hipR=(12,10,0),spine=(5,4,0),chest=(8,6,0),neck=(7,0,0),head=(-2,-10,0))),
 (.84,dict(wn=(.30,17,6,0),hip=(0,.030,.20),hipR=(1,2,0),spine=(0,1,0),chest=(1,3,0),neck=(0,0,0),head=(-5,0,0))),
 (.94,dict(wn=(.12,19,4,0),hip=(0,.012,.03),hipR=(0,-3,0))),(1.,dict(ST,wn=(.10,6*np.pi,3,0)))],1.)
HT=track([(0,ST),(.05,dict(wn=(-.12,2,5,0),hip=(.02,.030,-.13),hipR=(-13,10,6),spine=(-5,3,2),chest=(-7,5,4),neck=(-6,0,0),head=(-12,-6,-8))),(.14,dict(wn=(.02,4,6,0),hip=(-.01,-.020,-.085),hipR=(7,-8,-2),spine=(3,-2,-1),chest=(6,-3,-2),neck=(4,0,0),head=(6,6,5))),(.27,dict(wn=(.16,6,4,0),hip=(0,.008,-.03),chest=(1,2,0))),(.44,ST)],.44)
DT=track([(0,dict(ST,limp=0)),(.10,dict(wn=(-.10,2,5,0),hip=(.02,.045,-.10),hipR=(-14,8,6),spine=(-6,3,2),chest=(-8,4,4),neck=(-6,0,0),head=(-10,-6,-8),limp=0)),
 (.30,dict(wn=(-.05,5,8,-.45),hip=(.0,-.12,-.05),hipR=(4,0,-4),spine=(3,0,-2),chest=(5,0,-3),neck=(5,0,0),head=(8,6,6),limp=.4)),
 (.50,dict(wn=(0,8,8,-.30),hip=(0,-.405,.0),hipR=(2,-4,2),spine=(6,0,3),chest=(9,0,4),neck=(8,0,2),head=(10,0,-6),limp=.8)),
 (.60,dict(wn=(0,9,5,.1),hip=(0,-.405,.02),hipR=(7,-4,4),spine=(8,0,4),chest=(10,0,5),head=(4,4,2))),
 (.92,dict(wn=(.1,10,2,.55),hip=(.03,-.350,.16),hipR=(62,-6,16),spine=(9,0,5),chest=(9,0,5),neck=(7,0,3),head=(6,6,4),limp=1)),
 (1.00,dict(hip=(.03,-.338,.18),hipR=(59,-6,17),chest=(6,0,5),head=(0,8,6))),(1.12,dict(hip=(.03,-.348,.18),hipR=(63,-6,17),chest=(9,0,5),head=(7,8,4))),(1.6,dict(wn=(.1,11,0,.80),chest=(10,0,5),head=(9,9,4)))],1.6)
def clips():
    ps=dict((m,(p,d,o,a,ti)) for m,p,d,o,a,ti in FD)
    def post(G,T,q):
        w,ph,am,dr=[float(x) for x in q.get('wn',(0,0,0,0))]
        for m,(p,d,o,a,ti) in ps.items():
            d0=G[p]@d;ow=G[p]@o;ax=nz(np.cross(d0,ow));back=nz(V(0,.10,-1.)+ow*.30);down=nz(V(0,-1.,0)+ow*V(.25,0,.25));ri=np.radians(am)*np.sin(ph-ti*.9+a*1.3+(o[0]<0)*.7);ri2=np.radians(am*1.5)*np.sin(ph-ti*.9+a*1.3+(o[0]<0)*.7-1.2)
            def go(D,b):v=nz(nz(D0*(1-abs(b))+D*b) if b>=0 else D0+D*b);return Ro.from_matrix(al(D0,v)).as_matrix()
            def lie(R,T0,L):   # 끝이 바닥 아래로 가면 바닥에 눕힌다
                D=R@d;m=(.045-T0[1])/L
                if D[1]>=m:return R
                h=nz(D*V(1,0,1)+back*V(1,0,1)*.35+ow*V(1,0,1)*.25);m=float(np.clip(m,-1,.55));return Ro.from_matrix(al(D,h*np.sqrt(1-m*m)+V(0,m,0))).as_matrix()@R
            G0=G[p];D0=d0;R1=go(back,w*.72);D0=R1@d0;R1=go(down,dr*.7)@R1;R1=Ro.from_rotvec(ax*ri).as_matrix()@R1;T[m+'0']=T[p]+G0@(RP[m+'0']-RP[p]);G[m+'0']=lie(R1@G0,T[m+'0'],np.linalg.norm(RP[m+'1']-RP[m+'0']))
            d1=nz(G[m+'0']@d);D0=d1;R2=go(back,np.clip(w*.85,-.3,1));D0=R2@d1;R2=go(down,dr)@R2;T[m+'1']=T[m+'0']+G[m+'0']@(RP[m+'1']-RP[m+'0']);G[m+'1']=lie(Ro.from_rotvec(ax*ri2).as_matrix()@R2@G[m+'0'],T[m+'1'],np.linalg.norm(RP[m+'1']-RP[m+'0'])*1.5)
    OPT['post']=post;return [('Idle',idle,3.2,True,30),('Walk',walk,WT,True,60),('Attack',AT,1.,False,60),('Hit',HT,.44,False,60),('Death',DT,1.6,False,60)]
