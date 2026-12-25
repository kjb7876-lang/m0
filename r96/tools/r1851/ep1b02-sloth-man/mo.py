"""나태에 잠식된 남자 동작. 남자는 졸고, 왕좌의 뿌리가 끌고 다닌다. 등 뒤 두건 형상은 남자와 다른 박자로 움직인다.
① 손바닥 밀치기: 등받이에 몸을 눌러 기댔다가 온몸을 던져 손바닥으로 친다  ② 두건 덮치기: 남자가 잠에 빠질수록 두건이 솟구쳐, 뿌리 팔 둘을 치켜들고 앞으로 휘어 덮친다  ③ 졸음 내쉬기: 두건이 숨을 들이켜 부풀었다가 재 같은 졸음을 토한다"""
import sys;sys.path[:0]=['/tmp/b2/lib']
from mot import *
from card import EL,View
import importlib.util as _iu
_s=_iu.spec_from_file_location('puff18','/tmp/b2/18/puff.py');puff=_iu.module_from_spec(_s);_s.loader.exec_module(puff)
VIS=dict(S=[1,2],SR=[1,3],SA=[1,4],SW=[1,5],F=[7,8],FR=[7,9],FA=[7,10],B=[12],BR=[13],BA=[14]);TI=5.8;TW=1.6
LIFT=(1.045,1.4);SAT=1.08
scale=lambda n:.70 if n.endswith('_S') else .60 if n in('thB_T','hdF_T') else .62 if n=='thF_T' else .72 if 'claw' in n else .80 if 'head' in n or n.startswith('arm') else .62 if n in('thF_TF','body_B','body_BR','body_BA') else .68
CLAWS=['uA','vA','uB','vB'];SOLE=['soR','soL'];SKIP=()
# ---------------- 더한 뼈: 두건 어깨에서 자라는 뿌리 팔 둘, 들어 올린 발바닥 둘
UL,VL=.50,.36      # 위·아래 마디 길이(m)
SH=dict(S=dict(A=(-.41,1.44),B=(-.245,1.51)),F=dict(A=(-.34,1.36),B=(.36,1.36)),B=dict(A=(-.50,1.30),B=(.52,1.30)))
SO=dict(F=dict(R=((445,840),(438,960)),L=((665,840),(685,960))),B=dict(R=((290,700),(215,705)),L=((765,640),(800,765))))
BR=['bA','bB','bC','bD','bE'];BRO=dict(S=(.03,1.92),F=(.03,1.74),B=(.0,1.86));BRT=[.985,1.03,1.09,1.16,1.25]      # 숨결 자리와 나오는 때
def rig(b):
    C=b.C;R=C.R;A=b.c.ART
    for k in 'AB':
        p=np.array(SH['S'][k]);z=.10 if k=='A' else -.10
        R.add('u'+k,np.r_[p,z],np.r_[p+[0,-UL],z],'hdB');R.add('v'+k,np.r_[p+[0,-UL],z],np.r_[p+[0,-UL-VL],z],'u'+k)
        for v in A:
            g='F' if v[0]=='F' or v=='TF' else 'B' if v[0]=='B' else 'S';q=np.array(SH[g][k]);C.pt[v]['u'+k]=(q,q+[0,-UL]);C.pt[v]['v'+k]=(q+[0,-UL],q+[0,-UL-VL])
    for s in 'RL':
        V=C.V['F'];p,q=(np.asarray(V(x)) for x in SO['F'][s]);R.add('so'+s,np.r_[p,.16],np.r_[q,.16],'root')
        for v in A:C.pt[v]['so'+s]=(p,q)
        V=C.V['B'];p,q=(np.asarray(V(x)) for x in SO['B'][s])
        for v in A:
            if v[0]=='B':C.pt[v]['so'+s]=(p,q)
    c_,a_=puff.tex(208);b.at.put('puff',c_,a_,lo=3)      # 재 숨결 한 덩이
    for n in BR:      # 숨결이 타고 나가는 자리(그림은 없고 재 숨결만 따라간다)
        p=BRO['S'];R.add(n,np.r_[p,.2],np.r_[p+np.array([0,.2]),.2],'root')
        for v in A:
            g='F' if v[0]=='F' or v=='TF' else 'B' if v[0]=='B' else 'S';q=np.array(BRO[g]);C.pt[v][n]=(q,q+[0,.2])
    b.chip('chA','S',[(196,570),(246,556),(250,640),(236,700),(226,650),(206,640)],.17);b.chip('chB','S',[(212,838),(232,862),(258,892),(250,905),(222,888),(206,858)],.16);b.chip('chC','S',[(520,700),(600,690),(618,760),(590,800),(540,790)],.10)
def plates(b):
    C=b.C;A=b.c.ART
    def claw(k,src,v,slot,z,kk,tint=1.):
        # 원화에서 뿌리는 어깨→팔꿈치→손가락 갈래로 꺾여 있다: 두 마디에 나눠 단다
        m=src=='KM';fx=(lambda x:1023-x) if m else (lambda x:x);P=[(fx(x),y) for x,y in((290,650),(192,832),(240,962))];w=f'{k}{v}{src}';PX=424/kk;C.V[w]=View(PX,0,0);C.pt[w]={}
        C.paint(w,**{'u'+k:(P[0],P[1]),'v'+k:(P[1],P[2])});C.plate('!claw_'+src,w,slot,z,['u'+k,'v'+k],gs=22,p=3.,eps=16,rel=3,name=f'claw{k}_{v}',tint=tint,rad={'v'+k:1.1})
    claw('A','KM','S',6,-.06,1.30);claw('B','KM','S',6,-.09,1.16,.80);claw('A','KM','S2',11,.42,1.30);claw('B','KM','S2',11,-.09,1.16,.80)
    claw('A','K','F',15,.42,1.26);claw('B','KM','F',15,.42,1.26)
    claw('A','K','B',12,-.12,1.22,.92);claw('B','KM','B',12,-.12,1.22,.92)
    for n,src,s,g,slot,z in(('soF','F2','R','F',8,.16),('soF','F0','L','F',8,.16),('soB','B0','R','B',12,-.06),('soB','B2','L','B',12,-.06)):
        w=f'{n}{s}';a=A[src];C.V[w]=View(a['PX'],a['cx'],a['gy']);C.pt[w]={};C.paint(w,**{'so'+s:SO[g][s]});C.plate('!so_'+src,w,slot,z,{'so'+s:1},gs=26,name=f'{n}_{s}')
HIDE={n:[[0,.001]] for n in('uA','uB',*SOLE)}
# ---------------- 사슬: 두건의 실뿌리, 바닥 뿌리, 누더기, 머리카락
TEND=['kA','kB','kD','kE'];FLOOR=['c0','c1','c2']
CHAINS={'kA':dict(w=6.2,c=3.0,g=0,wind=1.0,gm=.25,max=26,up=.55,taper=.93),'kB':dict(w=6.6,c=3.2,g=0,wind=.9,gm=.25,max=22,up=.55,taper=.93),'kC':dict(w=8.6,c=5.4,g=0,wind=.5,gm=.2,max=5,up=.7,taper=.95),'kD':dict(w=7.6,c=4.0,g=0,wind=.5,gm=.25,max=16,up=.6,taper=.93),'kE':dict(w=6.6,c=3.2,g=0,wind=1.0,gm=.25,max=24,up=.55,taper=.93),
 **{n:dict(w=9.5,c=5.0,g=0,wind=.2,gm=.12,max=9,up=.9,taper=.95) for n in FLOOR},'tS':dict(w=6.6,c=3.2,g=0,wind=.9,gm=.4,max=24,up=.75,taper=.93),'rA':dict(w=7.4,c=3.8,g=0,wind=.6,gm=.3,max=12,up=.7,taper=.95),'sA':dict(w=6.8,c=3.4,g=0,wind=1.1,gm=.35,max=26,up=.65,taper=.93),'sB':dict(w=6.8,c=3.4,g=0,wind=1.1,gm=.35,max=26,up=.65,taper=.93),'wR':dict(w=8.,c=3.8,g=0,wind=.9,gm=.35,max=18,up=.5,taper=.93),'wL':dict(w=8.,c=3.8,g=0,wind=.9,gm=.35,max=18,up=.5,taper=.93)}
def writhe(T,per,k=1.,drag=0.,v='S'):
    """실뿌리는 저마다 다른 때에 꿈틀거리고, 걸을 때 바닥 뿌리는 뻗었다가 끌려온다"""
    o={}
    for j,n in enumerate(['kA','kB','kC','kD','kE']):m=2 if n=='kE' else 3;q=k*(.35 if n=='kC' and v[0]!='S' else 1.);o[n]=wave(m,[2.*q,4.5*q,8.*q][:m],per,T,ph=j*1.9)
    for j,n in enumerate(FLOOR):o[n]=wave(2,[1.+drag*.5,2.4+drag],per,T,ph=j*2.2)
    return o
def X(b):
    A_=[0,1,2];tip=['kA2','kB2','kE1'];palm=lambda h:[[.86,7,[h,'sA1','sB1'],-1,1.1,A_]]
    (u0,v0),(u1,v1)=b.at.uv('puff',0.,0.),b.at.uv('puff',1.,1.);D=lambda t,b_,s0,s1,life,a,**k:dict(t=t,b=b_,s0=s0,s1=s1,life=life,a=a,**{**dict(w=.5,fd=1.25,z=.3),**k})
    gust=lambda h,x,k=1.,y=0.:[D(.865,h,.14,.80,.36,.40*k,p=[x,y,.1],r=.4),D(.90,h,.10,.55,.42,.32*k,p=[x*1.5,y+.05,.1],r=2.1,w=-.6)]      # 손바닥이 밀어낸 바람. 앞에서 볼 때는 손을 가리지 않게 옅게, 소매 쪽으로
    slam=[D(.875,'vA',.20,1.0,.50,.42,p=[0,-.34,.1],stay=1),D(.89,'vB',.20,.9,.50,.36,p=[0,-.34,.1],stay=1,r=1.7),D(.91,'c11',.35,1.3,.70,.30,p=[.1,.02,.2],stay=1,r=.8),D(.93,'c21',.30,1.1,.65,.28,p=[0,.04,.2],stay=1,r=2.6,w=-.4)]
    br=lambda a,s,z=.35:[D(.40,'hood',.95,.16,.52,a*.55,p=[.06,.18,.2],w=-1.6,fd=.9,z=z),*[D(t,n,.22,s*(1+.10*(i%3)),1.15-.03*i,a*(1-.05*i),r=1.3*i,w=.55*(-1)**i,z=z,fd=.85) for i,(t,n) in enumerate(zip(BRT,BR))]]
    snore=lambda p:[D(2.30,'head',.06,.46,1.5,.40,p=p,mv=[0,.30],w=.7,fd=.8),D(3.86,'head',.05,.36,.8,.36,p=p,mv=[0,.16],w=-.5,fd=.8)]      # 잠든 숨: 입에서 재 한 모금
    fall=[D(1.36,'chest',.35,1.25,.70,.34,p=[0,0,.2],stay=1),D(1.72,'hood',.45,1.6,.95,.42,p=[0,.1,.2],stay=1,r=.9),D(1.76,'hdA',.40,1.5,1.0,.36,p=[0,0,.2],stay=1,r=2.2,w=-.4),D(1.82,'root',.35,1.2,.85,.30,p=[-.55,.16,.2],stay=1,r=3.)]
    drag=lambda A:[D(t,n,.12,.58,.62,.30,p=[0,.03,.2],stay=1,r=r,w=w) for t,n,r,w in A]      # 왕좌가 덜컥 끌려올 때 뒤축 뿌리에서 이는 먼지
    suns=dict(uv=[round(float(q),5) for q in(u0,v0,u1,v1)],clips=dict(walkS=drag([(.60,'c01',.3,.5),(1.40,'c01',1.9,-.5)]),walkF=drag([(.60,'c01',.3,.5),(1.40,'c21',1.9,-.5)]),walkB=drag([(.60,'c01',.3,.5),(1.40,'c21',1.9,-.5)]),idleS=snore([.15,.08,.2]),atk1S=gust('handL',.12),atk1F=gust('handR',-.16,.45,-.12),atk1B=gust('handL',.10),atk2=slam,castS=br(.80,1.25),castF=br(.32,1.15),castB=br(.52,1.25,-.4),death=fall))
    for n_,L_ in suns['clips'].items():
        for d_ in L_:assert d_['b'] in b.C.R.J,(n_,d_['b'])
    return dict(kick={n:[0,s,0,w,z] for n,s,w,z in(('spine',.12,12,.36),('chest',.18,13,.34),('head',-.26,15,.26),('hdA',.10,8,.24),('hdB',.14,8,.22),('hood',.18,9,.20),('armR',.14,10,.26),('armL',.18,10,.24))},
        card=dict(keep='^(thr|hd[AB]|hood|[uv][AB])',aim=.30,wind=dict(idle=.5,walk=1.2,death=.1,burst=2.2),grow=['armR','armL','foreR','foreL','handR','handL','thr','hdA','hdB','hood','chest',*CLAWS,*SOLE]),
        suns=suns,shed=dict(atk1S=palm('handL'),atk1F=palm('handR'),atk1B=palm('handL'),atk2=[[.86,10,['vA','vB','hood'],0,1.3,A_]],cast=[[.98,6,['hood','kE1'],1,.7,A_]],hit=[[.03,5,['chest','kA1','sA1'],-1,.9,A_]],death=[[.06,5,['chest',*tip],-1,.9,A_],[1.36,6,['head','sA1','chest'],0,.8,A_],[1.72,11,['hood',*tip,'c11'],0,1.1,A_]]))
# ---------------- 거드는 말
def J_(*F):
    """여러 자세 함수를 더한다"""
    def f(t,*a):
        c={}
        for g in F:c=add(c,g(t))
        return c
    return f
def man(L,k=52.,m=1.):
    """남자: 골반이 앞으로 나간 만큼 정강이가 따라 기운다"""
    F=keys(L)
    def f(t):
        c=F(t);x=float(np.ravel(c.get('x',0.))[0]);return add(c,dict(shR=-k*x,shL=-k*x*.8))
    return f
def th(L):return keys(L)
def claws(tr,thf,flip=False):
    """tr: [(시각, uA, vA, uB, vB)] 세계 각도(0 = 아래로 늘어짐, + = 앞(오른쪽)으로 들림). 두건 줄기가 기운 만큼을 빼 준다"""
    K_=[(q[0],np.array(q[1:],float)) for q in tr]
    def f(t):
        a,b,c,d=track(K_,t);q=thf(t);g=sum(float(np.ravel(q.get(n,0.))[0]) for n in('thr','hdA','hdB'));w=2.2*S_(t*15)
        return dict(uA=a-g,vA=b-a+w,uB=c-g,vB=d-c-w)
    return f
def grown(t0,t1,full=1.,k=1.):
    """뿌리 팔이 자라 나왔다가 말라 붙는다"""
    return {n:[[0,.001],[t0+d,.001],[t0+d+.20,.72*full],[t0+d+.36,1.*full],[HIT,1.08*full],[t1-.20,1.*full],[t1+d*.5,.001]] for n,d in(('uA',0.),('uB',.05))}
# ================= 서 있기: 졸다가 움찔한다 =================
def nod(t):
    """0 → 1 천천히 떨어지는 고개, 3.6초에 움찔 들렸다가 가라앉는다"""
    u=t/TI;a=smooth(min(1,max(0,(t-.5)/2.9)))*(1-smooth(min(1,max(0,(t-3.45)/.22))));j=tick(t,3.82,.22,TI);return a,j
def idle(v):
    def f(t):
        a=PI2*t/TI;b=2*a;n,j=nod(t);hv=S_(b-.4)      # hv: 배로 쉬는 숨
        c=dict(y=.006*hv,hips=.4*S_(a-.3),spine=.8*hv,chest=1.6*S_(b-.9)-3.4*n+2.6*j,thr=.6*S_(a+.6),hdA=2.0*S_(a-.4)-2.*n-.8*j,hdB=2.8*S_(a-1.1)-3.4*n+1.6*j,hood=3.6*S_(a-1.9)-7.*n+5.5*j)
        if v=='S':return add(c,dict(neck=-5.*n+3*j,head=-14.*n+10*j+1.4*S_(b-1.6),armR=1.2*S_(b-1.2),foreR=1.6*S_(b-1.7),handR=-4.*n+8*j+2.*S_(b-2.2),armL=-1.2*S_(b-1.2),foreL=-1.4*S_(b-1.7),handL=-3.*n+7.*j+2.4*S_(b-2.3)))
        if v=='F':c.update({'@head':(0,-.048*n+.030*j),'@chest':(0,.010*hv),'@hood':(0,-.040*n+.014*S_(a)),'chest':1.*S_(a-.8)});return add(c,dict(head=6.*n-5*j+1.*S_(a-1.2),armR=-1.4*S_(b-1.2),foreR=-1.4*S_(b-1.7),handR=2.4*S_(b-2.2)-3*j,armL=1.4*S_(b-1.2),foreL=1.4*S_(b-1.7),handL=-2.4*S_(b-2.2)+3*j))
        c.update({'@head':(0,-.050*n+.030*j),'chest':1.2*S_(a-.8),'@hdB':(0,.012*hv)});return add(c,dict(head=-7*n+5*j+1.2*S_(a-1.2),armR=-1.8*S_(b-1.2),foreR=-1.4*S_(b-1.7),armL=1.8*S_(b-1.2),foreL=1.4*S_(b-1.7)))
    return f
# ================= 끌며 나아가기 =================
def saw(u,st=.62):
    """한 번 끌기: 0~st 천천히 뒤로 밀리고(+1 → -1) 나머지에 덜컥 앞으로"""
    u%=1.
    if u<st:return 1-2*u/st
    e=(u-st)/(1-st);return -1+2*(e*e*(3-2*e))
def walk(v):
    def f(t):
        u=t/TW;a=PI2*u;b=2*a;k=2*u;x=saw(k-.10);q=saw(k-.30);h=saw(k-.42);lift=lambda p:max(0,S_(math.pi*min(1,max(0,((p%1.)-.62)/.38))))
        if v=='S':
            al=lift(k);st=.20*saw(k);w=lift(k-.20);y=saw(k-.18)
            return {'x':.055*x+.03,'y':-.018-.030*C_(b-1.),'hips':-4.5-5.5*x,'spine':-2-2.*x,'chest':-1.5-3.6*y,'neck':1.5+1.6*x,'head':4+5.5*saw(k-.26),
                '@shR':(st,.105*al),'shR':-26*st+8*al,'@ftR':(st,.105*al),'ftR':18*al-5*max(0,st*5),'@shL':(-.05+.07*saw(k-.5),0),'@ftL':(-.05+.07*saw(k-.5),0),
                'armL':-5-13*saw(k-.06),'foreL':8*saw(k-.12),'handL':-6+15*saw(k-.2),'armR':-5*x,'foreR':6*saw(k-.2),'handR':8*saw(k-.28),
                '@thr':(.075*q,.024*w),'thr':-2.-4.2*q+3.4*w,'hdA':.5+3.4*h,'hdB':1.+3.2*saw(k-.5),'hood':1.5+5.2*saw(k-.58)}
        s=S_(a);R=max(0,S_(a-.25))**.8;L=max(0,-S_(a-.25))**.8;m=1 if v=='F' else -1;w=abs(S_(a+.5))
        c={'x':.050*s,'y':-.012-.022*C_(b-.4),'hips':3.0*S_(a-.3),'spine':1.4*S_(a-.7),'chest':-3.0*S_(a-.2),'neck':-1.2*S_(a-.9),'head':-3.2*S_(a-1.2),
           '@thr':(.020*S_(a-.9),.010*w),'thr':-1.8*S_(a-.6),'hdA':2.2*S_(a-1.2),'hdB':2.6*S_(a-1.7),'hood':4.2*S_(a-2.2),'armR':-3+5*S_(a-.5),'foreR':4*S_(a-1.),'handR':5*S_(a-1.5),'armL':3+5*S_(a-.5),'foreL':4*S_(a-1.),'handL':5*S_(a-1.5)}
        if v=='F':c.update({'@shR':(-.02*R,.10*R),'@ftR':(-.02*R,.10*R),'@shL':(.02*L,.10*L),'@ftL':(.02*L,.10*L),'@soR':(-.02*R,-.05+.13*R),'soR':-5*R,'@soL':(.02*L,-.05+.13*L),'soL':5*L})
        else:c.update({'@soR':(.12-.27*R,-.04+.05*R),'soR':14*(1-R),'@soL':(-.16+.27*L,-.02+.05*L),'soL':-16*(1-L),'armR':-2+7*S_(a-.5),'armL':2+7*S_(a-.5),'foreL':4*S_(a-1.),'foreR':4*S_(a-1.)})
        return c
    return f
def soles():
    """발을 드는 동안만 발바닥이 보인다"""
    o={};N=int(TW*30)
    for s,sg in(('soR',1),('soL',-1)):o[s]=[[round(TW*i/N,4),1. if sg*S_(PI2*i/N-.25)>.10 else .001] for i in range(N+1)]
    return o
def soleB():
    o={};N=int(TW*30)
    for s,sg in(('soR',1),('soL',-1)):o[s]=[[round(TW*i/N,4),round(.80+.24*max(0,sg*S_(PI2*i/N-.25)),3)] for i in range(N+1)]
    return o
# ================= ① 손바닥 밀치기 =================
def atk1(v):
    T=1.90;c1=.30;c2=.76;out=1.42
    if v=='S':
        H=th([(0,''),(.16,'thr=-.5 hdA=-1 hdB=-2 hood=-3'),(.34,'thr=1.2 hdA=2 hdB=3 hood=5'),(.66,'@thr=-.05,0 thr=4.5 hdA=6 hdB=7 hood=9'),(c2,'@thr=-.04,0 thr=4 hdA=6 hdB=8 hood=12'),(HIT,'@thr=.01,0 thr=1.5 hdA=3 hdB=5 hood=13'),(.96,'@thr=.05,0 thr=-1.5 hdA=-2 hdB=-1 hood=4'),(1.08,'@thr=.06,0 thr=-2.5 hdA=-5 hdB=-7 hood=-13'),(1.24,'@thr=.05,0 thr=-2 hdA=-3 hdB=-4 hood=-7'),(1.42,'@thr=.03,0 thr=-.5 hdA=1 hdB=2 hood=4'),(1.62,'@thr=.01,0 thr=.5 hdA=1 hdB=-1 hood=-3'),(T,'')])
        s0=[(0,''),(.12,'x=-.01 y=.012 hi=1.5 ch=2.5 he=3 aR=2,3,4'),(c1,'x=.03 y=-.07 hi=-5 sp=-3 ch=-4 nk=-3 he=-5 aR=-4,-10,-12 aL=-3,-3,-6')]
        s1=[(c1,'x=.02 y=.02 hi=3 sp=2 ch=3 nk=2 he=4 aR=4,4,4'),(.46,'x=-.08 y=-.03 hi=6 sp=3 ch=5 nk=-1 he=-3 aR=-8,-14,-8 aL=4,6,8'),(.66,'x=-.15 y=-.07 hi=11 sp=5 ch=8 nk=-2 he=-8 aR=-14,-24,-14 aL=7,10,14'),(c2,'x=-.10 y=-.05 hi=6 sp=3 ch=4 nk=1 he=2 aR=-4,-8,6 aL=0,0,0')]
        s2=[(c2,'x=-.16 y=.03 hi=14 sp=5 ch=8 nk=-4 he=-8 aL=-16,-8,16 aR=10,6,8 @shR=-0.05,0 @ftR=-0.05,0 @shL=-0.05,0 @ftL=-0.05,0'),(HIT,'x=.05 y=-.21 hi=-5 sp=-3 ch=-4 nk=2 he=5 @head=.0,.0 aL=-7,-3,16 aR=-4,-8,-10 @shR=0.12,0 @ftR=0.12,0 @shL=0.12,0 @ftL=0.12,0'),(.95,'x=.10 y=-.26 hi=-7 sp=-4 ch=-5 nk=3 he=7 @head=.0,.0 aL=-8,-3,13 aR=-7,-6,-8 @shR=0.16,0 @ftR=0.16,0 @shL=0.16,0 @ftL=0.16,0'),(1.16,'x=.07 y=-.23 hi=-6 sp=-3 ch=-4 nk=2 he=5 @head=.0,.0 aL=-8,-4,6 aR=-4,0,4 @shR=0.14,0 @ftR=0.14,0 @shL=0.14,0 @ftL=0.14,0'),(out,'x=-.05 y=-.02 hi=6 sp=3 ch=5 nk=-1 he=-3 aL=-14,-14,-22 aR=2,4,6 @shR=0.03,0 @ftR=0.03,0 @shL=0.03,0 @ftL=0.03,0')]
        s3=[(out,'x=-.02 y=-.055 hi=-8 sp=-4 ch=-6 nk=-2 he=-5 aR=-6,8,8 aL=6,6,8'),(1.60,'x=-.03 y=-.035 hi=3 sp=2 ch=3 nk=2 he=6 aR=2,2,2 aL=-2,-2,-2'),(1.74,'x=-.008 y=.008 hi=0 ch=-1 he=-2'),(T,'')]
        gr={'armL':[[0,1],[c2-.001,1],[c2,.70],[HIT,1.0],[.95,1.02],[1.16,1.0],[out-.001,.74],[out,1]],'foreL':[[0,1],[c2,1],[HIT,1.10],[.95,1.14],[1.16,1.08],[out-.001,1],[T,1]]}
        return make(K,None,T,[(0,'S',VIS['S'],man(s0)),(c1,'SR',VIS['SR'],man(s1)),(c2,'SA',VIS['SA'],man(s2,52)),(out,'S',VIS['S'],man(s3))],lambda t,i:H(t),snap=.74,hit=HIT,grow=gr)
    if v=='F':
        H=th([(0,''),(.34,'thr=1 hood=2 @hood=0,.01'),(.68,'thr=2.5 hdA=1 hdB=2 hood=4 @hood=0,.03 @thr=0,-.015'),(c2,'thr=2 hood=3 @hood=0,.03'),(.90,'thr=-1 hdA=-1.5 hdB=-1 hood=-1 @hood=0,-.02'),(1.02,'thr=-2 hdA=-2 hdB=-3 hood=-5 @hood=0,-.07'),(1.24,'thr=-1 hdB=-1 hood=0 @hood=0,-.02'),(1.5,'hood=2 @hood=0,.01'),(T,'')])
        s0=[(0,''),(.12,'y=.012 ch=-.6 he=-2 @head=0,.015 aR=-3,-4,-4'),(c1,'y=-.035 x=-.02 hi=1 ch=2 he=3 @head=0,-.02 aR=10,18,14 aL=-3,-2,0 @shR=-.10,0 @ftR=-.10,0 @shL=.08,0 @ftL=.08,0')]
        s1=[(c1,'y=.0 ch=-1 he=-2 aR=-6,-8,-4'),(.46,'y=-.02 x=.02 hi=-1 ch=-2 he=-3 aR=-3,-8,-8 aL=2,2,2'),(.66,'y=-.045 x=.035 hi=-2 ch=-4 he=-5 aR=-6,-14,-14 aL=4,4,3'),(c2,'y=-.02 x=.01 ch=-1 he=0 aR=2,4,6')]
        s2=[(c2,'x=-.02 y=.05 hi=1 ch=3 he=-4 @head=0,.03 aR=6,-4,0 @armR=.02,.08'),(HIT,'x=.04 y=-.09 hi=-2 ch=-4 he=4 @head=.01,-.01 aR=6,1,0 @armR=-.03,-.20 @foreR=-.04,-.14 @handR=0,-.03 aL=-4,-2,0'),(.96,'x=.05 y=-.115 hi=-2.5 ch=-5 he=6 @head=.01,-.02 aR=8,2,0 @armR=-.03,-.24 @foreR=-.05,-.16 @handR=0,-.04 aL=-5,-3,-1'),(1.18,'x=.045 y=-.095 hi=-2 ch=-4 he=4 @head=.01,-.015 aR=7,2,0 @armR=-.03,-.21 @foreR=-.04,-.14 @handR=0,-.03 aL=-4,-2,0'),(out,'x=0 y=-.01 hi=0 ch=1 he=-1 @head=0,0 aR=-2,-2,0 @armR=.02,.04 @foreR=0,0 @handR=0,0 aL=1')]
        s3=[(out,'y=-.04 hi=-.6 ch=-1.5 he=2 @head=0,-.02 aR=10,16,10 aL=-3,-2,0 @shR=-.10,0 @ftR=-.10,0 @shL=.08,0 @ftL=.08,0'),(1.62,'y=.010 ch=.6 he=-2 @head=0,.012 aR=-2,-2,-2 aL=1,1,1 @shR=-.03,0 @ftR=-.03,0 @shL=.02,0 @ftL=.02,0'),(T,'')]
        gr={'foreR':[[0,1],[c2-.001,1],[c2,.62],[HIT,1.14],[.96,1.22],[1.18,1.16],[out-.001,.70],[out,1]],'handR':[[0,1],[c2-.001,1],[c2,.95],[HIT,1.30],[.96,1.38],[1.18,1.30],[out-.001,1.],[out,1]]}
        return make(K,None,T,[(0,'F',VIS['F'],s0),(c1,'FR',VIS['FR'],s1),(c2,'FA',VIS['FA'],s2),(out,'F',VIS['F'],s3)],lambda t,i:H(t),snap=.74,hit=HIT,grow=gr)
    H=th([(0,''),(.34,'thr=-1 hdB=-1 hood=-2'),(.68,'@thr=0,-.02 thr=-3 hdA=-1.5 hdB=-2 hood=-4 @hdB=0,-.02'),(c2,'thr=-2 hdB=-1 hood=-3'),(.90,'@thr=0,.02 thr=1.5 hdA=1.5 hdB=2 hood=2 @hdB=0,.04'),(1.02,'@thr=0,.03 thr=2.5 hdA=2.5 hdB=3 hood=5 @hdB=0,.06'),(1.24,'thr=1 hdB=1 @hdB=0,.02'),(1.5,'hood=-2'),(T,'')])
    s0=[(0,''),(.12,'ch=.6 he=2 @head=0,.015 aL=3,3,3'),(c1,'x=.01 ch=-2 he=-4 @head=0,-.03 aL=10,16,12 aR=2,2,0')]
    s1=[(c1,'ch=1 he=2 aL=-4,-4,-2'),(.46,'x=-.02 ch=-2 he=-4 @head=0,-.02 aL=-5,-8,-8 aR=-2,-3,-2'),(.66,'x=-.035 ch=-4 he=-7 @head=0,-.04 aL=-9,-14,-16 aR=-3,-4,-3'),(c2,'x=-.01 ch=0 he=0 aL=0')]
    s2=[(c2,'x=-.03 ch=3 he=4 aL=-20,-14,-12 @head=0,-.02'),(HIT,'x=.03 ch=-3 he=-3 aL=2,2,4 @head=.02,.04'),(.96,'x=.04 ch=-4 he=-5 aL=5,3,8 @head=.03,.055'),(1.18,'x=.03 ch=-3 he=-3 aL=2,1,0 @head=.02,.035'),(out,'ch=0 he=1 aL=-16,-12,-12')]
    s3=[(out,'ch=-1 he=-2 aL=14,14,10 @head=0,-.02'),(1.62,'ch=.5 he=1 aL=-2,-2,-2 @head=0,.01'),(T,'')]
    gr={'armL':[[0,1],[c2-.001,1],[c2,.80],[HIT,1.10],[.96,1.14],[1.18,1.06],[out-.001,.84],[out,1]]}
    return make(K,None,T,[(0,'B',VIS['B'],s0),(c1,'BR',VIS['BR'],s1),(c2,'BA',VIS['BA'],s2),(out,'B',VIS['B'],s3)],lambda t,i:H(t),snap=.74,hit=HIT,grow=gr)
# ================= ② 두건 덮치기 =================
def hang(T):
    """등받이가 앞으로 휘어 넘어간 동안 등 쪽 실뿌리는 제 무게로 늘어진다(위로 뻗친 모서리가 되지 않게). 치는 순간엔 뒤로 날리던 활 모양을 그대로 두고, 멈춘 뒤 튀어 넘어가는 만큼(사슬의 최대각)을 더 눌러 활 모양을 잇는다"""
    f=lambda *A:[[0,0,0,0],[.82,0,0,0],*[[t,a,a,.8*a] for t,a in zip((HIT,.90,.95,1.05,1.16,1.34),A)],[1.52,0,0,0],[T,0,0,0]]
    return dict(kB=f(*KB_),kA=f(*KA_),kC=f(3,6,9,9,8,3),kD=f(3,6,8,8,7,3))
KB_=(4,26,26,19,16,8);KA_=(4,50,52,30,22,8)
def atk2(v):
    T=2.10;c0=.38;c2=.76;out=1.48
    if v=='S':
        H=th([(0,''),(.18,'thr=.5 hdA=-3 hdB=-4 hood=-7'),(.46,'@thr=-.02,.02 thr=2.5 hdA=9 hdB=8 hood=6'),(.68,'@thr=-.03,.03 thr=4 hdA=15 hdB=13 hood=13'),(c2,'@thr=-.02,.03 thr=3 hdA=11 hdB=8 hood=16'),(.81,'@thr=.02,.02 thr=-4 hdA=-13 hdB=-13 hood=4'),(HIT,'@thr=.07,0 thr=-11 hdA=-32 hdB=-36 hood=-22'),(.95,'@thr=.10,-.04 thr=-12 hdA=-32 hdB=-35 hood=-23'),(1.14,'@thr=.09,-.02 thr=-10 hdA=-28 hdB=-32 hood=-16'),(1.32,'@thr=.05,0 thr=-4 hdA=-17 hdB=-17 hood=-11'),(out,'@thr=.03,0 thr=1 hdA=-3 hdB=-2 hood=-4'),(1.70,'thr=1.5 hdA=4 hdB=4 hood=5'),(1.90,'thr=0 hdA=-.6 hdB=-1 hood=-2'),(T,'')])
        C=claws([(0,10,20,10,20),(c0,50,110,30,70),(.54,136,176,96,124),(.68,174,214,128,160),(c2,168,208,124,156),(.81,122,140,108,118),(HIT,72,38,88,70),(.95,63,20,82,54),(1.14,66,26,84,58),(1.32,48,12,58,30),(out,20,0,26,8),(T,10,10,10,10)],H)
        s0=[(0,''),(.18,'y=-.015 ch=-2 nk=-3 he=-7'),(.46,'x=.0 y=-.045 hi=-2 sp=-2 ch=-4 nk=-5 he=-12 aR=2,2,6 aL=-3,-3,-8'),(.68,'x=.01 y=-.06 hi=-3 sp=-3 ch=-5 nk=-6 he=-15 aR=3,3,9 aL=-4,-4,-11'),(c2,'x=.03 y=-.08 hi=-6 sp=-3 ch=-5 nk=-4 he=-10 aR=0 aL=-3,-3,-6')]
        s1=[(c2,'x=.0 y=.0 hi=1 ch=1 he=2'),(HIT,'x=.05 y=-.13 hi=-7 sp=-4 ch=-7 nk=-4 he=-8 aR=4,6,8 aL=5,4,6'),(.95,'x=.065 y=-.165 hi=-10 sp=-5 ch=-9 nk=-5 he=-10 aR=6,8,10 aL=7,5,8'),(1.14,'x=.06 y=-.15 hi=-9 sp=-4 ch=-8 nk=-4 he=-7 aR=5,6,7 aL=6,4,5'),(out,'x=.01 y=-.02 hi=0 ch=0 he=-1')]
        s2=[(out,'x=.03 y=-.07 hi=-5 sp=-3 ch=-4 nk=-3 he=-6'),(1.70,'x=-.02 y=-.02 hi=2 sp=1 ch=2 nk=2 he=5'),(T,'')]
        gr={'hdA':[[0,1],[.18,.95],[.46,1.10],[.68,1.17],[c2,1.18],[HIT,1.26],[.95,1.28],[1.14,1.24],[1.32,1.12],[out,1.02],[T,1]],**grown(c0,out)}
        S6=[1,2,6]
        return make(K,None,T,[(0,'S',VIS['S'],man(s0)),(c0,'S',S6,man(s0)),(c2,'SR',[1,3,11],man(s1)),(out,'S',VIS['S'],man(s2))],lambda t,i:add(H(t),C(t)),snap=.72,hit=HIT,grow=gr,bend=hang(T))
    if v=='F':
        H=th([(0,''),(.18,'@hdB=0,-.02 hood=-2'),(.46,'@thr=0,.02 @hdA=0,.05 @hdB=0,.05 hdA=1 hood=2'),(.68,'@thr=0,.03 @hdA=0,.08 @hdB=0,.08 hdA=1.5 hood=3'),(c2,'@thr=0,.03 @hdA=0,.07 @hdB=0,.07 hood=1'),(HIT,'@thr=0,-.01 @hdA=0,-.10 @hdB=-.02,-.34 hdA=0 hood=-3'),(.95,'@thr=0,-.02 @hdA=0,-.13 @hdB=-.02,-.42 hood=-5'),(1.14,'@thr=0,-.01 @hdA=0,-.11 @hdB=-.02,-.37 hood=-3'),(1.32,'@hdA=0,-.03 @hdB=0,-.12 hood=0'),(out,'@hdA=0,.04 @hdB=0,.03 hood=2'),(1.72,'@hdA=0,.0 @hdB=0,.01 hood=1'),(T,'')])
        C=claws([(0,-20,-30,20,30),(c0,-60,-110,60,110),(.54,-126,-160,126,160),(.68,-160,-196,160,196),(c2,-154,-190,154,190),(.81,-110,-90,110,90),(HIT,-32,30,32,-30),(.95,-20,42,20,-42),(1.14,-23,38,23,-38),(1.32,-30,-2,30,2),(out,-30,-20,30,20),(T,-20,-20,20,20)],H)
        s0=[(0,''),(.18,'y=-.015 @head=0,-.015 he=3'),(.46,'y=-.06 ch=1 @head=0,-.045 he=6 aR=2,2,4 aL=-2,-2,-4'),(.68,'y=-.085 ch=1.5 @head=0,-.06 he=8 aR=3,3,6 aL=-3,-3,-6'),(c2,'y=-.10 ch=1 @head=0,-.06 he=6'),(HIT,'y=-.17 @chest=0,-.04 @head=0,-.09 he=2 aR=6,4,4 aL=-6,-4,-4'),(.95,'y=-.20 @chest=0,-.05 @head=0,-.10 he=0 aR=8,5,5 aL=-8,-5,-5'),(1.14,'y=-.18 @chest=0,-.045 @head=0,-.095 he=0 aR=7,4,3 aL=-7,-4,-3'),(out,'y=-.09 @chest=0,-.01 @head=0,-.05 he=3 aR=2,1,0 aL=-2,-1,0'),(1.74,'y=.010 @head=0,.015 he=-3 aR=-2,-2,-2 aL=2,2,2'),(T,'')]
        gr={'hdB':[[0,1],[.18,.97],[.46,1.06],[.68,1.10],[c2,1.10],[HIT,1.42],[.95,1.52],[1.14,1.46],[1.32,1.18],[out,1.04],[T,1]],**{n:[[a,(b*.76 if a>=HIT-1e-6 and b>.01 else b)] for a,b in q] for n,q in grown(c0,out,.92).items()}}
        return make(K,None,T,[(0,'F',VIS['F'],s0),(c0,'F',[7,8,15],s0),(out,'F',VIS['F'],s0)],lambda t,i:add(H(t),C(t)),snap=.72,hit=HIT,grow=gr)
    H=th([(0,''),(.18,'@hdA=0,-.02 hood=2'),(.46,'@thr=0,.02 @hdA=0,.05 @hdB=0,.06 hdA=-1 hood=-2'),(.68,'@thr=0,.03 @hdA=0,.08 @hdB=0,.10 hdA=-1.5 hood=-3'),(c2,'@thr=0,.03 @hdA=0,.07 @hdB=0,.10 hood=-1'),(HIT,'@thr=0,.02 @hdA=0,-.01 @hdB=0,-.06 hood=3'),(.95,'@thr=0,.02 @hdA=0,-.03 @hdB=0,-.10 hood=5'),(1.14,'@thr=0,.01 @hdA=0,-.02 @hdB=0,-.07 hood=3'),(1.34,'@hdA=0,0 @hdB=0,-.01 hood=0'),(out,'@hdA=0,.02 hood=-2'),(T,'')])
    C=claws([(0,-20,-30,20,30),(c0,-70,-120,70,120),(.54,-128,-162,128,162),(.68,-158,-190,158,190),(c2,-152,-186,152,186),(.81,-122,-110,122,110),(HIT,-88,-46,88,46),(.95,-80,-30,80,30),(1.14,-82,-34,82,34),(1.32,-60,-20,60,20),(out,-30,-10,30,10),(T,-20,-20,20,20)],H)
    s0=[(0,''),(.18,'@head=0,-.015 he=-3'),(.46,'ch=-1 @head=0,-.05 he=-6 aR=2,2,2 aL=-2,-2,-2'),(.68,'ch=-1 @head=0,-.07 he=-8 aR=3,3,3 aL=-3,-3,-3'),(c2,'@head=0,-.07 he=-6'),(HIT,'@head=0,-.11 he=-2 aR=7,5,3 aL=-7,-5,-3'),(.95,'@head=0,-.12 he=0 aR=9,6,4 aL=-9,-6,-4'),(1.14,'@head=0,-.11 he=0 aR=8,5,3 aL=-8,-5,-3'),(out,'@head=0,-.05 he=-3 aR=2 aL=-2'),(1.74,'@head=0,.015 he=3 aR=-2,-2 aL=2,2'),(T,'')]
    gr={'hdA':[[0,1],[.18,.97],[.46,1.06],[.68,1.12],[c2,1.13],[HIT,1.05],[.95,1.03],[1.14,1.04],[out,1.02],[T,1]],**grown(c0,out,.96)}
    return make(K,None,T,[(0,'B',VIS['B'],s0)],lambda t,i:add(H(t),C(t)),snap=.72,hit=HIT,grow=gr)
# ================= ③ 졸음 내쉬기 =================
SIDE=dict(S=dict(kA=1,kB=1,kC=1,kD=.6,kE=-1),F=dict(kA=1,kB=1,kC=-.3,kD=.6,kE=-1),B=dict(kA=-1,kB=1,kC=1,kD=-.6,kE=-1))
def swell(T,k=1.,v='S'):
    """들이마실 때 실뿌리가 말려 들고, 내쉴 때 부챗살로 펴진다"""
    o={}
    for n,s in SIDE[v].items():
        m=2 if n=='kE' else 3;r=lambda *a:[round(x*s*k,1) for x in a[:m]];o[n]=[[0,*[0]*m],[.45,*r(-3,-6,-9)],[.90,*r(-4,-9,-14)],[1.04,*r(14,20,24)],[1.24,*r(18,16,14)],[1.60,*r(4,2,-4)],[T,*[0]*m]]
    return o
def breath(v):
    """재 숨결이 두건 앞에서 나와 무겁게 가라앉으며 앞으로 번지는 길"""
    def f(t):
        o={}
        for i,(n,t0) in enumerate(zip(BR,BRT)):
            u=min(1,max(0,(t-t0)/1.05));e=1-(1-u)**2.4;s=(-1)**i;w=.05*S_(t*5+i*1.7)*e
            o['@'+n]=((1.36-.21*i)*e,.05*S_(math.pi*min(1,u*2.5))-(.86-.13*i)*e**1.6+w) if v=='S' else (s*(.10+.08*i)*e+w,-(.62+.10*i)*e) if v=='F' else (s*(.14+.10*i)*e+w,(.10+.09*i)*e)
        return {k:np.array(x) for k,x in o.items()}
    return f
def cast(v):
    T=2.40;c1=.94;out=1.74;bz=breath(v)
    if v=='S':
        H=th([(0,''),(.20,'thr=0 hdA=-2 hdB=-2 hood=-4'),(.55,'@thr=-.02,.01 thr=2 hdA=5 hdB=6 hood=7'),(.90,'@thr=-.03,.02 thr=3 hdA=8 hdB=9 hood=12'),(REL,'thr=0 hdA=-2 hdB=-2 hood=4'),(1.08,'@thr=.03,0 thr=-2.5 hdA=-8 hdB=-10 hood=-18'),(1.30,'@thr=.04,0 thr=-3.5 hdA=-10 hdB=-12 hood=-23'),(1.60,'@thr=.02,0 thr=-2 hdA=-6 hdB=-7 hood=-11'),(1.95,'thr=.8 hdA=2 hdB=2 hood=4'),(T,'')])
        s=[(0,''),(.20,'y=.008 ch=1 nk=1 he=4'),(.55,'x=-.02 y=-.05 hi=2 sp=1 ch=0 nk=-5 he=-13 aR=-3,-3,-8 aL=2,2,-10'),(.90,'x=-.03 y=-.085 hi=3 sp=2 ch=1 nk=-7 he=-19 aR=-5,-4,-12 aL=3,3,-15'),(REL,'x=-.03 y=-.05 hi=3 sp=2 ch=5 nk=0 he=-4 aR=-2,0,0 aL=2,0,0'),(1.08,'x=-.04 y=.0 hi=4 sp=3 ch=9 nk=6 he=13 aR=5,8,14 aL=-6,-6,14'),(1.30,'x=-.045 y=-.01 hi=4.5 sp=3 ch=10 nk=7 he=16 aR=6,9,18 aL=-7,-7,18'),(1.62,'x=-.03 y=-.02 hi=2 sp=1 ch=4 nk=2 he=5 aR=2,3,4 aL=-2,-2,2'),(1.98,'x=0 y=-.01 hi=-1 ch=-2 nk=-2 he=-5'),(T,'')]
        gr={'hdA':[[0,1],[.20,.98],[.55,1.10],[.90,1.19],[REL,1.20],[1.08,1.06],[1.30,1.0],[1.6,.97],[T,1]],'hood':[[0,1],[.55,1.06],[.90,1.13],[REL,1.16],[1.10,1.04],[1.4,.96],[T,1]]}
        return make(K,None,T,[(0,'S',VIS['S'],man(s))],lambda t,i:add(H(t),bz(t)),snap=.90,hit=REL,grow=gr,bend=swell(T))
    if v=='F':
        H=th([(0,''),(.20,'@hdB=0,-.02'),(.55,'@thr=0,.01 @hdA=0,.03 @hdB=0,.03 hood=2'),(.90,'@thr=0,.02 @hdA=0,.05 @hdB=0,.05 hood=3'),(REL,'@hdB=0,.02 hood=1'),(1.08,'@hdA=0,-.03 @hdB=0,-.11 hood=-3'),(1.30,'@hdA=0,-.04 @hdB=0,-.14 hood=-4'),(1.62,'@hdA=0,-.02 @hdB=0,-.06 hood=-1'),(1.95,'@hdB=0,.01 hood=1'),(T,'')])
        s0=[(0,''),(.20,'y=.008 @head=0,.012 he=-2'),(.55,'y=-.04 @head=0,-.04 he=5 aR=3,3,8 aL=-3,-3,-8'),(.90,'y=-.07 @head=0,-.065 he=8 aR=4,4,12 aL=-4,-4,-12'),(c1,'y=-.05 @head=0,-.03 he=4 aR=2 aL=-2')]
        s1=[(c1,'y=-.05 @head=0,-.03 he=2 aR=6,8,8'),(1.08,'y=.02 @head=0,.03 ch=-1 he=-3 aR=-8,-10,-10 aL=4,5,6'),(1.30,'y=.025 @head=0,.04 ch=-1.5 he=-5 aR=-11,-13,-16 aL=5,7,9'),(1.60,'y=0 @head=0,0 he=-1 aR=-2,-2,-2 aL=1'),(out,'y=-.03 @head=0,-.03 he=1 aR=6,8,4')]
        s2=[(out,'y=-.035 @head=0,-.02 he=2 aR=6,8,6'),(2.0,'y=.008 @head=0,.01 he=-2'),(T,'')]
        gr={'hdB':[[0,1],[.20,.98],[.55,1.06],[.90,1.11],[REL,1.12],[1.08,1.10],[1.30,1.06],[1.6,1.0],[T,1]],'hood':[[0,1],[.55,1.07],[.90,1.14],[REL,1.16],[1.08,1.10],[1.30,1.04],[1.6,1.0],[T,1]]}
        return make(K,None,T,[(0,'F',VIS['F'],s0),(c1,'FR',VIS['FR'],s1),(out,'F',VIS['F'],s2)],lambda t,i:add(H(t),bz(t)),snap=.90,hit=REL,grow=gr,bend=swell(T,.8,'F'))
    H=th([(0,''),(.20,'@hdB=0,-.02'),(.55,'@thr=0,.01 @hdA=0,.03 @hdB=0,.04 hood=-2'),(.90,'@thr=0,.02 @hdA=0,.05 @hdB=0,.07 hood=-3'),(REL,'@hdB=0,.05 hood=-1'),(1.08,'@hdA=0,-.02 @hdB=0,-.06 hood=3'),(1.30,'@hdA=0,-.03 @hdB=0,-.08 hood=4'),(1.62,'@hdA=0,-.01 @hdB=0,-.03 hood=1'),(1.95,'@hdB=0,.01 hood=-1'),(T,'')])
    s=[(0,''),(.20,'@head=0,.012 he=2'),(.55,'@head=0,-.05 he=-5 aR=3,3,3 aL=-3,-3,-3'),(.90,'@head=0,-.08 he=-8 aR=5,5,5 aL=-5,-5,-5'),(REL,'@head=0,-.03 he=-2'),(1.08,'@head=0,.015 @chest=0,.03 he=5 ch=1 aR=-5,-5,-5 aL=5,5,5'),(1.30,'@head=0,.02 @chest=0,.035 he=8 ch=1 aR=-7,-6,-7 aL=7,6,7'),(1.62,'@head=0,.01 @chest=0,.01 he=1 aR=-2,-2,-1 aL=2,2,1'),(2.0,'@head=0,-.01 he=-2 aR=2 aL=-2'),(T,'')]
    gr={'hdA':[[0,1],[.20,.98],[.55,1.08],[.90,1.15],[REL,1.16],[1.08,1.07],[1.30,1.03],[1.6,1.0],[T,1]]}
    return make(K,None,T,[(0,'B',VIS['B'],s)],lambda t,i:add(H(t),bz(t)),snap=.90,hit=REL,grow=gr,bend=swell(T,.7,'B'))
# ================= 맞음 · 쓰러짐 =================
def hit(v):
    if v=='S':
        s=[(0,''),(.05,'x=-.06 y=-.01 hi=4 sp=4 ch=8 nk=5 he=13 aL=9,8,12 aR=-7,-8,-10'),(.16,'x=-.08 y=-.045 hi=3 sp=2 ch=3 nk=1 he=-6 aL=-6,-5,-8 aR=4,4,6'),(.34,'x=-.03 y=.008 hi=-1.5 ch=-3 he=4 aL=2,2,3 aR=-2,-2,-2'),(.62,'')];H=th([(0,''),(.07,'@thr=-.02,0 thr=1.5 hdA=-1 hdB=-3 hood=-6'),(.18,'@thr=-.03,0 thr=3 hdA=4 hdB=6 hood=10'),(.36,'thr=-.6 hdA=-2 hdB=-3 hood=-5'),(.62,'')])
        return make(K,None,.62,[(0,'S',VIS['S'],man(s))],lambda t,i:H(t))
    m=1 if v=='F' else -1;s=[(0,''),(.05,f'x={-.04*m} y=-.02 hi={3*m} sp={2*m} ch={5*m} nk={2*m} he={9*m} @head=0,-.02 aL={7*m},{6*m},{8*m} aR={7*m},{6*m},{8*m}'),(.16,f'x={-.05*m} y=-.05 hi={2*m} ch={2*m} he={-5*m} @head=0,-.03 aL={-5*m},{-4*m},{-5*m} aR={-5*m},{-4*m},{-5*m}'),(.34,f'x={-.015*m} y=.008 ch={-1.5*m} he={3*m}'),(.62,'')]
    H=th([(0,''),(.07,f'thr={1*m} hdB={-2*m} hood={-4*m}'),(.18,f'@thr={-.02*m},-.01 thr={2*m} hdA={2*m} hdB={3*m} hood={7*m} @hdB=0,-.02'),(.36,f'hdA={-1*m} hdB={-2*m} hood={-4*m}'),(.62,'')])
    return make(K,None,.62,[(0,v,VIS[v],s)],lambda t,i:H(t))
def drape(T):
    """무너진 뒤 등 쪽 실뿌리가 무더기를 덮고 바닥으로 흘러내린다"""
    f=lambda *A:[[0,0,0,0],[1.40,0,0,0],*[[t,a,a,.8*a] for t,a in zip((1.70,1.90,2.10),A)],[T,A[-1],A[-1],.8*A[-1]]]
    return dict(kB=f(14,30,26),kA=f(6,12,10))
def death(v):
    T=2.95;c1=.48;c3=1.20
    if v=='S':s0=man([(0,''),(.07,'x=-.08 y=.01 hi=6 sp=5 ch=10 nk=6 he=16 aL=14,12,18 aR=-10,-10,-14'),(.24,'x=-.10 y=.01 hi=6 sp=4 ch=9 nk=5 he=10 aL=18,16,20 aR=-12,-14,-16'),(c1,'x=.03 y=-.06 hi=-6 sp=-4 ch=-5 nk=-4 he=-8 aL=4,4,-6 aR=2,2,8')])
    else:
        # 맞는 순간 두 팔이 벌어지며 튀어 오르고, 고개가 젖혀졌다가 축 늘어진다(앞: 배를 내밀며 젖혀지는 그림을 잠깐 쓴다)
        s0=[(0,''),(.05,'x=-.02 y=.012 hi=1 he=4 @head=0,.03 aL=12,9,14 aR=-12,-9,-14')] if v=='F' else [(0,''),(.07,'x=.05 y=.03 ch=-4 he=-10 @head=0,.015 @chest=0,.03 aL=9,0,0 aR=-9,0,0'),(.24,'x=.055 y=0 ch=-3 he=-11 @head=0,.01 @chest=0,.02 aL=11,0,0 aR=-11,0,0'),(c1,'x=-.03 y=-.09 ch=5 he=8 @head=0,-.06 @chest=0,-.01 aL=-3 aR=3')]
        sR=[(.05,'x=-.03 y=.02 hi=1 ch=1 he=1 aL=14,12,16 aR=-6,-6,-8'),(.10,'x=-.055 y=.045 hi=3 ch=4 nk=3 he=7 @head=0,.03 @chest=0,.03 aL=28,20,30 aR=-16,-14,-22'),(.24,'x=-.06 y=.015 hi=3 ch=3 nk=3 he=9 @head=0,.025 @chest=0,.02 aL=32,24,12 aR=-22,-18,-8'),(.35,'x=-.03 y=-.02 hi=1 ch=0 he=2 @head=0,-.01 aL=16,12,0 aR=-8,-6,4')]
        sF=[(.35,'x=-.01 y=-.035 he=2 @head=0,-.03 aL=16,10,0 aR=-16,-10,0'),(c1,'x=.03 y=-.09 hi=-3 ch=-5 he=-8 @head=0,-.06 @chest=0,-.01 aL=-6 aR=6')]
    # 비스듬한 그림: 왕좌에서 앞으로 미끄러져 엎어진다. 두건과 뿌리는 한 박자 뒤에 그 위로 무너진다
    s1=[(c1,'x=.0 y=.01 hi=1 ch=1 he=2'),(.66,'x=.05 y=-.04 hi=-3 sp=-2 ch=-3 nk=-2 he=-7 aR=6,8,10 aL=4,4,6'),(.84,'x=.09 y=-.07 hi=-5 sp=-4 ch=-6 nk=-3 he=-9 aR=8,12,14 aL=6,8,10'),(1.02,'x=.20 y=-.22 hi=-20 sp=-9 ch=-11 nk=-5 he=-6 aR=10,16,16 aL=16,14,14 @shR=.04,-.03 @shL=.04,-.03 @ftR=.04,-.03 @ftL=.04,-.03'),(1.20,'x=.36 y=-.50 hi=-44 sp=-12 ch=-11 nk=-3 he=6 aR=26,24,18 aL=40,24,18 @shR=.12,-.16 @shL=.12,-.16 @ftR=.12,-.16 @ftL=.12,-.16 shR=10 shL=10'),(1.34,'x=.46 y=-.74 hi=-60 sp=-11 ch=-8 nk=1 he=16 aR=32,26,18 aL=52,26,16 @shR=.18,-.30 @shL=.18,-.30 @ftR=.18,-.30 @ftL=.18,-.30 shR=16 shL=16'),(1.46,'x=.47 y=-.70 hi=-57 sp=-10 ch=-7 nk=0 he=9 aR=30,22,12 aL=48,22,10 @shR=.18,-.30 @shL=.18,-.30 @ftR=.18,-.30 @ftL=.18,-.30 shR=16 shL=16'),(1.62,'x=.53 y=-.78 hi=-61 sp=-11 ch=-8 nk=1 he=15 aR=33,26,18 aL=53,26,17 @shR=.18,-.34 @shL=.18,-.34 @ftR=.18,-.34 @ftL=.18,-.34 shR=24 shL=17'),(1.80,'x=.60 y=-.88 hi=-65 sp=-11 ch=-8 nk=2 he=17 aR=34,27,19 aL=55,27,18 @shR=.18,-.38 @shL=.18,-.38 @ftR=.18,-.38 @ftL=.18,-.38 shR=34 shL=17'),(T,'x=.62 y=-.91 hi=-66 sp=-11 ch=-8 nk=2 he=17 aR=34,27,19 aL=55,27,18 @shR=.18,-.38 @shL=.18,-.38 @ftR=.18,-.38 @ftL=.18,-.38 shR=36 shL=17')]
    H=[(0,''),(.07,'thr=1.5 hdA=-1 hdB=-3 hood=-6'),(.22,'@thr=-.03,0 thr=3 hdA=5 hdB=7 hood=11'),(c1,'thr=1 hdA=1 hdB=0 hood=-4'),(.72,'thr=1.5 hdA=4 hdB=5 hood=7'),(.96,'thr=2.5 hdA=6 hdB=8 hood=10'),(1.22,'@thr=.03,-.05 thr=1 hdA=2 hdB=2 hood=2'),(1.44,'@thr=.06,-.20 thr=-6 hdA=-16 hdB=-18 hood=-8'),(1.66,'@thr=.03,-.40 thr=-10 hdA=-42 hdB=-40 hood=-20'),(1.80,'@thr=-.01,-.52 thr=-12 hdA=-57 hdB=-46 hood=-21'),(1.92,'@thr=-.03,-.48 thr=-11 hdA=-53 hdB=-42 hood=-15'),(2.10,'@thr=-.04,-.56 thr=-12 hdA=-59 hdB=-47 hood=-19'),(T,'@thr=-.04,-.60 thr=-12 hdA=-60 hdB=-48 hood=-19')]
    if v!='S':H=[(0,''),(.07,'@thr=0,-.02 hood=-5 @hdB=0,-.05'),(.22,'thr=1.5 hood=7 @hdA=0,.02 @hdB=0,.04 @hood=0,.02'),*H[3:]]
    # 왕좌는 무너지며 오그라들고(바닥 밑으로 깊이 묻으면 밑단이 뾰족하게 접힌다) 등받이·두건은 제 크기로 덮인다
    q_=[(1.22,1.),(1.30,.95),(1.44,.84),(1.55,.72),(1.66,.60),(1.80,.49),(1.92,.49),(2.10,.47),(T,.46)];gr={'thr':[[0,1],*[[t,k] for t,k in q_]],'hdA':[[0,1],*[[t,round(1/k,3)] for t,k in q_]],'shR':[[0,1],[1.44,1],[1.74,.66],[T,.62]]}
    H=th(H);return make(K,None,T,[(0,v,VIS[v],s0),*([(.05,'FR',VIS['FR'],sR),(.35,'F',VIS['F'],sF)] if v=='F' else []),(c1,'SR',VIS['SR'],man(s1,0)),(c3,'SR',[1,3,11],man(s1,0))],lambda t,i:H(t),grow=gr,bend=drape(T))
def clips(K_,H_):
    global K;K=K_;out={};meta={}
    for v in 'SFB':
        d='SW' if v=='S' else v
        for n,(T,f,m,a) in dict(idle=(TI,idle(v),dict(bend=writhe(TI,2,v=v)),v),walk=(TW,walk(v),dict(speed=.85,bend=writhe(TW,2,1.2,3.,v)),d)).items():
            if n=='walk' and v!='S':m['grow']=soles() if v=='F' else soleB()
            c,x=make(K,None,T,[(0,a,VIS[a],f)],loop=True,fps=15 if n=='idle' else 30,**m);out[n+v]=c;meta[n+v]=x
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():out[n+v],meta[n+v]=g(v)
    for x in meta.values():x['grow']={**HIDE,**x.get('grow',{})}
    return out,meta
