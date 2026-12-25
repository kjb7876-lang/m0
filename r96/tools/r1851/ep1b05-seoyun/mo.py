"""붉은 하이힐의 서윤 동작. 골반이 이끌고 치맛자락과 물결머리가 늦게 따라온다.
① 손바닥 내밀기: 손을 가슴에 모아 꽃봉오리처럼 웅크렸다가 크게 내디디며 손바닥으로 밀어낸다. 치는 순간 치마가 꽃처럼 핀다
② 돌아서며 손가방 내려치기: 가방 든 팔을 등 뒤로 높이 젖혔다가 한 바퀴 돌며 머리 위에서 내려친다
③ 하이힐 굽 찍기: 뒤꿈치를 들고 솟았다가 굽으로 바닥을 찍으며 두 팔을 벌리고 고개를 젖히면 치마가 바닥에 둥글게 퍼져 물결친다"""
import sys,re;sys.path[:0]=['/tmp/b2/lib']
from mot import *
from card import EL,View
import eng,cv2,card
import numpy as np
VIS={v:[i+1] for i,v in enumerate(('S','SR','SQ','SA','F','F2','FR','FA','FX','B','B2','BR','BA','BX','SD'))}
TI=5.6;TW=1.20;LIFT=(.90,1.40);SAT=1.06;SHADE=.72
SAG=dict(F=1,F2=1,FR=1,FA=1,FX=1,B=-1,B2=-1,BR=-1,BA=-1,BX=-1)
def scale(n):
    p,v=n.rsplit('_',1)
    if v=='RS':return .46
    return .95 if p=='head' else .80 if v=='S' or p in('arm','armR','armL','bag') else .62 if n in('body_FA','body_BA','inn_SA') else .70
KS=['k0','k1','k2','k3','k4','k5'];HS=['hA','hB','hC']
CHAINS={**{n:dict(w=[6.6,6.9,7.2,7.2,6.9,6.6][j],c=[3.3,3.3,3.5,3.8,4.6,4.2][j],g=0,wind=.9,gm=.30,max=[34,32,28,28,32,34][j],up=.78,taper=.90,fl=-.02) for j,n in enumerate(KS)},
 **{n:dict(w=[7.2,8.2,8.6][j],c=[3.3,3.7,3.9][j],g=0,wind=[1.1,.8,.8][j],gm=.34,max=[30,22,20][j],up=.62,taper=.90) for j,n in enumerate(HS)},'bg':dict(w=9.5,c=3.0,g=0,wind=.3,gm=.2,max=60,up=.95,taper=1.)}
# ================= 원화를 바꿀 때 몸을 잇기 =================
UP=['hips','spine','chest','neck','head','armR','foreR','handR','armL','foreL','handL'];FT=dict(R='ftR',L='ftL')
def arr(x):return np.atleast_1d(np.asarray(x,float)).copy()
def state(K,H,v,c):
    c=H.legs(v,c) if 'thR' in K.base[v] else c;_,_,W,P=K.solve(v,c);return {n:zang(W[n]) for n in [*UP,'ftR','ftL']},{n:P[n][:2].copy() for n in ('hips','head','handR','handL','ftR','ftL')}
def real(K,H,v,st,c0,skip=(),feet=True):
    """다른 원화에서의 몸 상태 st 를 원화 v 의 조종값으로. skip 의 뼈는 c0 의 값을 그대로 둔다"""
    B=K.base[v];th,P=st;o={'x':P['hips'][0]-B['hips'][1][0],'y':P['hips'][1]-B['hips'][1][1]};w={}
    for n in UP:
        pa=K.R.P[n];tp=w.get(pa,0.);a=tp+B[n][0]+rad(float(np.ravel(c0.get(n,0.))[0])) if n in skip else th[n];w[n]=a;o[n]=(deg(a-tp-B[n][0])+180)%360-180
    if feet:
        W0,P0=H.base(v)
        for x in 'RL':d=P['ft'+x]-P0['ft'+x][:2];o['foot'+x]=np.array([d[0],d[1],(deg(th['ft'+x]-zang(W0['ft'+x]))+180)%360-180,0.])
    return o
def go(K,H,T,segs,ex=None,fps=30,**m):
    """segs: (시작, 원화, 자세 글, {tau, skip, feet}). 원화가 바뀌는 순간 앞 원화의 몸(골반·등뼈·머리·팔·발)을 새 원화로 옮겨 놓고 tau 동안 제 자세로 풀어 준다"""
    F=[keys(q[2]) for q in segs];O=[None]*len(segs);opt=[(q[3] if len(q)>3 else {}) for q in segs]
    def val(t,i):
        c={k:arr(v) for k,v in F[i](t).items()}
        if ex:c=add(c,ex(t,i))
        if O[i]:
            t0,o,c0,tau=O[i];u=max(0.,min(1.,(t-t0)/tau))
            if u<1:
                w=(1-u)**2*(1+2*u)
                for k,v in o.items():
                    a=arr(v);b=arr(c0.get(k,0.));n=max(len(a),len(b));d=np.zeros(n);d[:len(a)]+=a;d[:len(b)]-=b
                    if k in UP:
                        d[0]=(d[0]+180)%360-180;j=opt[i].get('via',{}).get(k)      # via: 돌아가는 쪽(+1 반시계, -1 시계)
                        if j and d[0]*j>0:d[0]-=360*j
                        l_=opt[i].get('lim',{}).get(k)
                        if l_:d[0]=max(-l_,min(l_,d[0]))
                    q=arr(c.get(k,0.));z=np.zeros(max(len(q),n));z[:len(q)]+=q;z[:n]+=w*d;c[k]=z
        return c
    for i in range(1,len(segs)):
        t0=segs[i][0];v0,v1=segs[i-1][1],segs[i][1];p=opt[i]
        if p.get('tau',.13)<=0:continue
        s=state(K,H,v0,val(t0,i-1));c0=val(t0,i);O[i]=(t0,real(K,H,v1,s,c0,p.get('skip',()),p.get('feet',v0[0]=='S'==v1[0])),c0,p.get('tau',.13))
    fn=lambda t,i:(lambda c:H.legs(segs[i][1],c) if 'thR' in K.base[segs[i][1]] and not opt[i].get('free') else c)(val(t,i))      # free: 다리 뼈를 떨어진 손가방·뭉친 치마가 빌려 쓴다
    c,x=bake(K,T,[(q[0],q[1],VIS[q[1]]) for q in segs],fn,fps=fps,lag=False);x.update(m);return c,x
def bends(**k):
    """치마(c: 여섯 가닥 모두, o: 바깥으로 벌리기 +), 머리(h), 가방(bg). 이름=[(시각, 도)…] 숫자 하나면 마디마다 나눈다"""
    o={}
    for n,L in k.items():
        for m in ([*KS] if n in('c','o') else HS if n=='h' else [n]):
            sg=1. if n!='o' else dict(k0=-1.,k1=-.75,k2=-.35,k3=.35,k4=.75,k5=1.)[m];w=[.7,1.,.9] if m[0]=='k' else [.7,1.] if m[0]=='h' else [1.];q=o.setdefault(m,[])
            for t,a in L:q.append([round(t,3),*([round(sg*a*x,2) for x in w] if not hasattr(a,'__len__') else (list(a)+[0]*3)[:len(w)])])
    for m in o:o[m].sort(key=lambda r:r[0])
    return o
SEAT='/tmp/b2/24/seat.json';SEAT=__import__('json').load(open(SEAT)) if __import__('os').path.exists(SEAT) else {}
AFT=dict(S=dict(k0=(-2,-3,-3),k1=(-3,-4,-4),k2=(-3,-4,-4),k3=(-4,-6,-5),k4=(-12,-15,-12),k5=(-8,-11,-9)),F={},B={})
def seat(bd,clip,out,T,k=1.):
    """원화가 제 그림으로 돌아오는 순간 치마의 흔들림을 새 그림의 쉬는 자리에 맞춘다. 게임은 바뀌기 직전의 '쉬는 자리에서 벗어난 만큼'을 새 원화에 그대로 얹으므로,
    바뀌기 직전 쉬는 자리를 실제로 굽어 있던 각도(seat.json: t/dev.mjs 로 잰 값)로 옮겨 놓으면 벗어난 만큼이 0 이 된다"""
    c=SEAT.get(clip,{});v=clip[-1]
    for n in KS:
        q=c.get(n,[0,0,0]);a=AFT[v].get(n,(0,0,0));bd[n]=[r for r in bd[n] if r[0]<out-.06]+[[round(out-.036,3),*q],[round(out-.001,3),*q],[round(out+.004,3),*[k*x for x in a]],[round(out+.15,3),*[k*x*.7 for x in a]],[round(out+(T-out)*.75,3),*[-k*x*.10 for x in a]],[T,0,0,0]]
    return bd
def R2_(a):return np.array([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]])
def GR(*D):
    o={}
    for d in D:
        for k,v in d.items():assert k not in o,k;o[k]=v
    return o
# ================= 서 있기 · 걷기 =================
def breeze(T,per,k=1.,v='S'):
    o={}
    for j,n in enumerate(KS):o[n]=wave(3,[k*.5,k*1.3,k*2.4],per,T,ph=j*.8,lag=.9)
    for j,n in enumerate(HS):o[n]=wave(2,[k*.9,k*2.2],per,T,ph=1.+j*1.3,lag=.8)
    return o
def idle(v):
    m=-1 if v=='B' else 1
    def f(t):
        a=PI2*t/TI;b=2*a;n=tick(t,3.5,.40,TI);n2=tick(t,1.1,.45,TI);g=tick(t,3.75,.22,TI)      # 고개 갸웃, 한참 뒤 손가방을 톡 추스르기
        c=dict(y=-.006+.006*S_(b-1.),x=.008*S_(a),hips=.5*S_(a-.2),spine=.5*S_(b-1.3),chest=1.0*S_(b-1.7),neck=-.5*S_(b-2.1))
        if v=='S':c.update(head=-1.2*S_(a-1.)-5*n2+7*n,armR=1.6*S_(b-1.6)+1.5*S_(a),foreR=2.2*S_(b-2.2)+6*n,handR=4*S_(b-2.9)+9*n,armL=1.*S_(b-1.4)+2*g,foreL=1.4*S_(b-2.)+7*g,handL=2*S_(b-2.5)-5*g)
        else:
            c['head']=(1.8*S_(a-1.)+7*n2-5*n)*m
            c.update(armR=-1.6*S_(b-1.6),foreR=-2.*S_(b-2.2)-4*n,handR=-4*S_(b-2.9)-7*n,armL=(1.4*S_(b-1.6)+2*g)*m,foreL=(1.8*S_(b-2.2)+7*g)*m,handL=(2.4*S_(b-2.9)-5*g)*m)
        return c
    return f
def step(a,st):
    """하이힐 디딤: gait 와 같되 발을 든 뒤에 내보내고, 다 내보낸 뒤에 곧게 내려 딛는다(땅 가까이에서 미끄러지지 않게)"""
    s,l,r=gait(a,st);a=a%1.
    if a>=st:u=(a-st)/(1-st);q=min(1.,max(0.,(u-.07)/.80));s=-1+2*q*q*(3-2*q);l=S_(math.pi*u**.90)**.62
    return s,l,r
def walkS(t):
    """하이힐 걸음: 두 발을 한 줄 위에 놓고 골반이 이끈다. 상체는 고요하고 치마 뒷자락과 머리카락이 늦게 끌려온다"""
    p=t/TW;a=PI2*p;b=2*a;c={}
    for X,o,x0 in(('R',0.,-.353),('L',.5,.255)):
        s,l,r=step(p+o,.62);c['foot'+X]=np.array([-.045+.30*s-x0,.085*l,(13 if r>0 else 34)*r,0.])
    q=b-PI2*.6
    c.update(x=.012*S_(q+.5),y=-.020+.020*C_(q),hips=-2.0-1.2*C_(q-.8)+2.0*S_(a-.3),spine=-.6-.8*C_(q-1.2),chest=-1.2-1.0*C_(q-1.6)-1.8*S_(a-.5),neck=.6*C_(q-2.),head=1.5+1.4*C_(q-2.4),
        armR=10+13*C_(a-.35),foreR=6+8*C_(a-.9),handR=4+8*C_(a-1.4),armL=1-5*C_(a-.35),foreL=2-4*C_(a-.9),handL=-3*C_(a-1.4));return c
def walkF(v):
    m=-1 if v=='B' else 1
    def f(t):
        """그림 오른쪽 발(L)이 0 에 앞을 딛는다"""
        p=t/TW;a=PI2*p;b=2*a;w=a-.30*PI2;c={}      # w=0: L 로 버티는 순간(골반이 그쪽으로 실린다)
        c.update(x=.045*C_(w-.1)*1.,y=-.018+.020*C_(2*w-.2),hips=-4.6*C_(w-.35),spine=2.*C_(w-.7),chest=3.4*C_(w-.5)-1.2*C_(w-1.2),neck=.6*C_(w-1.),head=1.4*C_(w-1.4))
        for s,q in(('R',1),('L',-1)):k=1. if s=='R' else .6;c['arm'+s]=(-2+0*q)*q*m*0+k*5.*C_(w-.9)*1.;c['fore'+s]=k*5*C_(w-1.4);c['hand'+s]=k*7*C_(w-1.9)
        return c
    return f
def walk(K,H,v):
    if v=='S':
        per=2;bd={}      # 앞으로 가는 동안 치마는 저절로 0.3m 쯤 뒤로 끌리므로(용수철), 그만큼 앞으로 당겨 두 다리를 덮는다. 걸음 박자는 용수철보다 빨라 152도 늦게 따라오므로 미리 앞선다
        for n,A,ph,bi in(('k0',[6.,8.,10.],0.,[5.,6.,5.]),('k1',[4.6,6.6,8.6],.25,[5.,6.,5.]),('k2',[1.6,3.6,5.],.6,[7.5,8.,6.]),('k3',[-2.6,-3.,-3.],.1,[9.,8.,6.]),('k4',[-3.,-4.,-4.6],.5,[4.,5.,5.]),('k5',[2.6,4.6,6.],.9,[4.5,5.,5.])):bd[n]=wave(3,[-x for x in A],per,TW,ph=math.pi/2-PI2*.04*2-ph+2.66,lag=.45,bias=bi)
        for j,n in enumerate(HS):bd[n]=wave(2,[2.,5.],per,TW,ph=.6+j*.7+2.2,lag=.6,bias=[3.,5.] if j<2 else [1.,1.])
        bd['bg']=wave(1,[6.],1,TW,ph=.4)
        return make(K,H,TW,[(0,'S',VIS['S'],walkS)],loop=True,speed=.84,bend=bd)
    f=walkF(v);a2='F2' if v=='F' else 'B2';A=.28;am=.9 if v=='F' else .55
    if v=='F':LG=dict(F=('L',0.),F2=('R',.5));sg=[(0,'F'),(.30,'F2'),(.80,'F')]
    else:LG=dict(B=('R',.5),B2=('L',0.));sg=[(0,'B2'),(.30,'B'),(.80,'B2')]
    def one(u):
        def g(t):
            c=f(t);p=t/TW
            if u!=v:c=real(K,H,u,state(K,H,v,c),{},feet=False)
            for X,o in(('L',0.),('R',.5)):
                s,l,r=gait(p+o,.60);k=1. if v=='F' else -1.;hidden=X!=LG[u][0]
                c['foot'+X]=np.array([(.020 if X=='R' else -.020),(.115 if not hidden else .05)*l,(10 if r>0 else 26)*r,A*s*(1 if v=='F' else 1)*(1. if not hidden else .5)])
            return c
        return g
    segs=[(round(p*TW,4),u,VIS[u],one(u)) for p,u in sg];bd={}
    # 치마는 골반을 따라 좌우로 흔들리고(한 바퀴에 한 번), 발을 디딜 때마다 자락이 퍼졌다 모인다(두 번)
    for j,n in enumerate(KS):
        o=dict(k0=-1.,k1=-.7,k2=-.3,k3=.3,k4=.7,k5=1.)[n];N=16;bd[n]=[[round(TW*i/N,4),*[round(am*(q*(3.0*C_(PI2*i/N-1.9-1.1-.5*z))+o*q*(3.2*C_(2*(PI2*i/N)-.5-.5*z)-1.6)),2) for z,q in enumerate((.55,1.,1.5))]] for i in range(N+1)]
    for j,n in enumerate(HS):bd[n]=wave(2,[1.6,3.8],1,TW,ph=.2+j*.35,lag=.8)
    bd['bg']=wave(1,[7.],1,TW,ph=-.6)
    return make(K,H,TW,segs,loop=True,speed=.84,bend=bd)
# ================= ① 손바닥 내밀기 =================
def atk1(K,H,v):
    T=1.80;kw=dict(snap=.74,hit=HIT);c1=.19;c2=.755;out=1.39      # 바꾸는 때는 프레임(1/30초) 사이에 둔다
    if v=='S':
        s0=[(0,''),(.10,'x=.015 y=.006 hi=-1 ch=-3 he=-3 aR=16,18,8 aL=5,3'),(c1,'x=-.02 y=-.01 hi=1 ch=1 he=-6 aR=-14,120,26 aL=2')]
        s1=[(c1,'x=-.03 he=-2'),(.36,'x=-.10 y=-.045 hi=5 sp=3 ch=2 nk=-3 he=-9 aR=-4,6,4 aL=-10,-6,-4 fL=-.05,0,0'),(.58,'x=-.20 y=-.075 hi=6 sp=3 ch=0 nk=-5 he=-15 aR=-8,10,6 aL=-24,-12,-6 fL=-.06,0,0 fR=.10,0,0'),(.70,'x=-.25 y=-.085 hi=7 sp=3 ch=0 nk=-6 he=-17 aR=-9,12,8 aL=-28,-14,-8 fL=-.06,0,0 fR=.12,0,0'),(c2,'x=-.27 y=-.05 hi=0 sp=0 ch=-3 nk=-2 he=-6 aR=6,-6,-6 aL=-40,-10,-4 fL=.06,.07,12 fR=.10,0,-8')]
        s2=[(c2,'x=-.28 y=.02 hi=6 sp=3 ch=4 he=-4 aR=-20,30,10 aL=8 fL=-.02,.06,12 fR=.06,0,-8'),(HIT,'x=-.33 y=-.15 hi=-13 sp=-6 ch=-9 nk=6 he=15 aR=-20,2,9 aL=-22,-12,-6 fL=.10,0,0 fR=.0,0,-8'),(.95,'x=-.30 y=-.18 hi=-15 sp=-7 ch=-11 nk=7 he=17 aR=-24,3,14 aL=-30,-16,-10 fL=.10,0,0 fR=.03,.01,-14'),(1.16,'x=-.30 y=-.165 hi=-13 sp=-6 ch=-9 nk=6 he=15 aR=-20,2,8 aL=-24,-12,-6 fL=.10,0,0 fR=.02,0,-10'),(1.27,'x=-.25 y=-.10 hi=-7 sp=-3 ch=-5 nk=3 he=10 aR=-32,8,4 aL=-10,-5,-3 fL=.02,.01,2 fR=.02,0,-5'),(out,'x=-.17 y=-.03 hi=0 sp=0 ch=0 he=4 aR=-44,20,0 aL=6,2,0 fL=-.06,.04,6 fR=.03,0,0')]
        s3=[(out,'x=.02 y=-.03 hi=-3 ch=-3 he=2 aR=30,20,6 aL=6'),(1.62,'y=.006 hi=1 ch=1.5 he=-2 aR=-3,-2,-2 aL=-2'),(T,'')]
        bd=bends(o=[(0,0),(.12,3),(.36,-6),(.70,-9),(c2,-26),(.85,2),(.93,10),(1.12,5),(1.34,-8),(out+.01,16),(1.62,-4),(T,0)],h=[(0,0),(.36,5),(.70,8),(.84,-16),(1.0,-10),(1.3,8),(1.6,-4),(T,0)])
        for n,q in dict(k5=((-20,-22,-17),(-3,-4,-3)),k4=((-13,-15,-12),(-6,-8,-6))).items():bd[n]=[r for r in bd[n] if not c2+.03<r[0]<1.1]+[[HIT-.03,*q[0]],[.93,*q[1]],[1.08,*q[1]]];bd[n].sort(key=lambda r:r[0])
        for n,q in dict(k0=(9,10,8),k1=(10,11,9),k2=(10,12,10),k3=(14,16,13)).items():bd[n]=[r for r in bd[n] if not .96<r[0]<1.3]+[[1.0,*q],[1.16,*[1.2*x for x in q]],[1.28,*[.8*x for x in q]]];bd[n].sort(key=lambda r:r[0])      # 뒷자락이 들려 갈라지지 않게 눌러 준다
        seat(bd,'atk1S',out,T);return go(K,H,T,[(0,'S',s0),(c1,'SR',s1,dict(tau=.14,lim=dict(armR=12,foreR=24,handR=28))),(c2,'SA',s2,dict(tau=.075)),(out,'S',s3,dict(tau=.16))],bend=bd,**kw)
    if v=='F':
        s0=[(0,''),(.10,'y=.006 ch=-1 he=2 aR=-6,-4 aL=4'),(c1,'x=.01 y=-.005 ch=1 he=-3 aR=-13,100,10 aL=2')]
        s1=[(c1,''),(.38,'x=.015 y=-.03 hi=1.5 ch=3 he=-6 aR=-3,5,4 aL=6,5,3'),(.60,'x=.02 y=-.055 hi=2 sp=1 ch=4 he=-9 aR=-6,8,6 aL=11,8,5'),(.70,'x=.02 y=-.06 hi=2 sp=1 ch=4 he=-10 aR=-7,9,7 aL=13,9,6'),(c2,'x=.0 y=.0 ch=0 he=-2 aR=6,-8,-6 aL=8')]
        s2=[(c2,'y=.03 ch=2 he=-2 @armR=.02,.10 aL=6 fL=.0,.05,0,.04'),(HIT,'x=.02 y=-.13 hi=-1 ch=-4 nk=-2 he=6 @armR=.10,-.265 aR=6 aL=16,8,4 fL=.0,0,0,.20'),(.95,'x=.025 y=-.15 hi=-1 ch=-5 nk=-2 he=7 @armR=.11,-.305 aR=9 aL=20,10,6 fL=.0,0,0,.20'),(1.16,'x=.02 y=-.135 hi=-1 ch=-4 nk=-2 he=6 @armR=.10,-.27 aR=7 aL=17,8,4 fL=.0,0,0,.20'),(out,'y=.0 ch=0 he=0 @armR=.03,-.02 aR=0 aL=5 fL=.0,.04,0,.05')]
        s3=[(out,'y=-.015 ch=-1 he=2 aR=-22,34,10 aL=4'),(1.62,'y=.006 ch=.6 he=-1 aR=3,-2'),(T,'')]
        gr=GR({'root':[[0,1],[.36,.985],[.70,.965],[c2,.98],[HIT,1.05],[.95,1.06],[1.16,1.05],[out,1.0]],'armR':[[0,1],[c2-.001,1],[c2,.72],[HIT,1.42],[.95,1.50],[1.16,1.43],[out-.001,.78],[out,1]]})
        bd=bends(o=[(0,0),(.36,-4),(.70,-7),(c2,-28),(.86,3),(.94,10),(1.12,5),(1.34,-10),(out+.01,8),(1.62,-4),(T,0)],h=[(0,0),(.36,3),(.70,5),(.86,-7),(1.0,-4),(1.3,3),(T,0)])
        seat(bd,'atk1F',out,T);return go(K,H,T,[(0,'F',s0),(c1,'FR',s1,dict(tau=.14,lim=dict(armR=12,foreR=24,handR=28))),(c2,'FA',s2,dict(tau=.06,skip=('armR','foreR','handR'))),(out,'F',s3,dict(tau=.16,skip=('armR','foreR','handR')))],bend=bd,grow=gr,**kw)
    s0=[(0,''),(.10,'y=.006 ch=1 he=-2 aR=6,4 aL=-4'),(c1,'x=-.01 ch=-1 he=3 aR=4,80,10 aL=-2')]
    s1=[(c1,''),(.38,'x=-.015 y=-.03 hi=-1.5 ch=-3 he=6 aR=3,8,6 aL=-6,-5'),(.60,'x=-.02 y=-.055 hi=-2 sp=-1 ch=-4 he=9 aR=5,12,9 aL=-11,-8'),(.70,'x=-.02 y=-.06 hi=-2 sp=-1 ch=-4 he=10 aR=6,14,10 aL=-13,-9'),(c2,'y=.0 he=2 aR=20,10 aL=-8')]
    s2=[(c2,'y=.04 ch=-2 he=2 aR=44,98,8'),(HIT,'x=-.03 y=.05 hi=3 sp=1 ch=4 he=-7 aR=70,88,10 aL=-22,-10,-6'),(.95,'x=-.04 y=.055 hi=4 sp=1 ch=5 he=-9 aR=73,88,16 aL=-28,-12,-8'),(1.16,'x=-.03 y=.05 hi=3 sp=1 ch=4 he=-7 aR=69,88,8 aL=-22,-10,-6'),(out,'y=.01 ch=0 he=0 aR=28,50,6 aL=-5')]      # 밀어낸 손은 몸 너머(앞)로 나가므로 어깨 위로 솟고 멀어진 만큼 작아진다
    s3=[(out,'y=-.015 ch=1 he=-2 aR=28,50,10 aL=-4'),(1.62,'y=.006 ch=-.6 he=1 aR=-3'),(T,'')]
    gr=GR({'root':[[0,1],[.36,1.01],[.70,1.03],[c2,1.0],[HIT,.95],[.95,.94],[1.16,.95],[out,1.0]],'armR':[[0,1],[c2-.001,1],[c2,.96],[HIT,.80],[.95,.78],[1.16,.81],[out,1]]})
    bd=bends(o=[(0,0),(.36,-4),(.70,-7),(c2,-28),(.86,3),(.94,10),(1.12,5),(1.34,-10),(out+.01,8),(1.62,-4),(T,0)],h=[(0,0),(.36,-3),(.70,-5),(.86,7),(1.0,4),(1.3,-3),(T,0)])
    seat(bd,'atk1B',out,T);return go(K,H,T,[(0,'B',s0),(c1,'BR',s1,dict(tau=.14,lim=dict(armR=12,foreR=24,handR=28))),(c2,'BX',s2,dict(tau=.06,skip=('armR','foreR','handR'))),(out,'B',s3,dict(tau=.16,skip=('armR','foreR','handR')))],bend=bd,grow=gr,**kw)
# ================= ② 돌아서며 손가방 내려치기 =================
def atk2(K,H,v):
    T=2.0;kw=dict(snap=.62,hit=HIT);c1=.19;c2=.62;c3=.69;out=1.49
    if v=='S':
        s0=[(0,''),(.10,'x=.01 y=.004 hi=-1 ch=-2 he=2 aL=8,6 aR=-6'),(c1,'x=-.02 hi=2 ch=3 he=2 aL=-14,-8 aR=-16,-8')]
        s1=[(c1,'aL=0 aR=-30,-20'),(.36,'x=-.06 y=-.02 hi=4 sp=3 ch=6 nk=-2 he=2 aL=-70,-26,-10 aR=-52,-26,-20'),(.50,'x=-.10 y=-.05 hi=6 sp=4 ch=9 nk=-3 he=4 aL=-104,-30,-14 aR=-60,-22,-24'),(.58,'x=-.13 y=-.055 hi=7 sp=4 ch=10 nk=-3 he=4 aL=-110,-30,-16 aR=-62,-22,-24'),(c2,'x=-.12 y=-.03 hi=3 sp=2 ch=4 he=0 aL=-104,-22,-8 aR=-50,-10')]
        s2=[(c2,'x=-.10 y=-.02 hi=4 ch=4 he=-4 aL=-120,-14,-4 aR=40 fL=-.08,.02,0 fR=-.08,.02,0'),(c3,'x=-.17 y=.0 hi=0 ch=0 he=2 aL=-168,-10 aR=30 fL=-.17,.03,0 fR=-.17,.03,0')]
        s3=[(c3,'x=-.17 y=.0 hi=3 sp=2 ch=8 he=6 aL=196,8,4 aR=-58,-16 fL=-.31,.04,0'),(.76,'x=-.18 y=.0 hi=0 sp=0 ch=4 he=2 aL=160,14,6 aR=-66,-16 fL=-.34,.02,0'),(HIT,'x=-.30 y=-.20 hi=-10 sp=-5 ch=-13 nk=4 he=12 aL=62,6,2 aR=-74,-24,-10 fL=-.35,0,0'),(.96,'x=-.27 y=-.235 hi=-12 sp=-6 ch=-16 nk=5 he=15 aL=50,0,-6 aR=-82,-26,-14 fL=-.33,0,0'),(1.20,'x=-.26 y=-.20 hi=-10 sp=-5 ch=-13 nk=4 he=12 aL=47,0,-2 aR=-72,-20,-10 fL=-.29,0,0'),(1.36,'x=-.16 y=-.10 hi=-5 sp=-2 ch=-6 nk=2 he=7 aL=30,2,0 aR=-46,-14,-6 fL=-.16,.05,0'),(out,'x=.0 y=-.03 hi=0 ch=0 he=2 aL=10,2 aR=-20,-8')]
        s4=[(out,'x=.02 y=-.03 hi=-3 ch=-4 he=2 aR=-10,-4 aL=8,4'),(1.76,'y=.006 hi=1 ch=1.5 he=-2 aR=3,2 aL=-3'),(T,'')]
        bd=bends(o=[(0,0),(.30,4),(.56,8),(c2,-8),(c3,0),(.80,8),(.94,12),(1.16,6),(1.38,-2),(out+.01,14),(1.74,-4),(T,0)],h=[(0,0),(.36,-6),(.56,-9),(c3,14),(.86,18),(1.0,-8),(1.3,6),(T,0)],bg=[(0,0),(.40,-8),(.58,-14),(.72,-50),(.84,-34),(.90,22),(1.05,-12),(1.25,6),(1.5,0),(T,0)])
        for n,q in dict(k5=(-13,-14,-11),k4=(-9,-10,-8)).items():bd[n]=[r for r in bd[n] if not .78<r[0]<out-.06]+[[HIT-.02,*q],[.96,*[.6*x for x in q]],[1.16,*[.9*x for x in q]],[1.36,*[.5*x for x in q]]];bd[n].sort(key=lambda r:r[0])
        seat(bd,'atk2S',out,T)
        return go(K,H,T,[(0,'S',s0),(c1,'SQ',s1,dict(tau=.16,skip=('armL','foreL','handL','armR','foreR','handR'))),(c2,'BX',s2,dict(tau=.05,skip=('armL','foreL','handL','armR','foreR','handR'))),(c3,'FX',s3,dict(tau=.05,skip=('armL','foreL','handL','armR','foreR','handR'))),(out,'S',s4,dict(tau=.16,skip=('armR','foreR','handR','armL','foreL','handL')))],bend=bd,**kw)
    if v=='F':
        s0=[(0,''),(.10,'y=.004 ch=1 he=-2 aL=8,4 aR=-4'),(c1,'ch=-1 he=3 aL=40,20 aR=-10')]
        s1=[(c1,'aL=40,20 aR=-10'),(.36,'x=-.02 y=-.02 hi=1 sp=1 ch=4 he=-4 aL=122,16,8 aR=-26,-8'),(.50,'x=-.035 y=-.045 hi=2 sp=2 ch=6 he=-6 aL=158,16,10 aR=-34,-14,-8'),(.58,'x=-.04 y=-.05 hi=2 sp=2 ch=7 he=-7 aL=166,16,10 aR=-36,-14,-8'),(c2,'x=-.02 y=-.02 ch=3 he=-3 aL=172,10 aR=-40')]
        s2=[(c2,'x=.0 y=-.01 hi=2 ch=2 he=-2 aL=-176,-6 aR=44'),(c3,'x=.0 y=.02 hi=-2 ch=-2 he=2 aL=-184,-6 aR=40')]
        s3=[(c3,'x=.0 y=.05 hi=2 ch=6 he=-2 aL=190,8,4 aR=-62,-14'),(.76,'x=.0 y=.04 hi=1 ch=4 he=0 aL=172,10,6 aR=-66,-16'),(HIT,'x=.03 y=-.17 hi=-3 sp=-2 ch=-9 he=9 aL=20,-6,-3 aR=-78,-22,-12'),(.96,'x=.04 y=-.205 hi=-3 sp=-3 ch=-11 he=11 aL=16,-7,-5 aR=-86,-24,-14'),(1.20,'x=.03 y=-.17 hi=-3 sp=-2 ch=-9 he=9 aL=19,-6,-3 aR=-76,-20,-10'),(out,'y=-.01 ch=0 he=1 aL=6 aR=-12')]
        s4=[(out,'y=-.015 ch=-1 he=2 aL=6 aR=-8'),(1.76,'y=.006 ch=.6 he=-1 aL=-2 aR=2'),(T,'')]
        gr=GR({'root':[[0,1],[.36,.985],[.56,.97],[c3,.99],[HIT,1.05],[.96,1.06],[1.2,1.05],[out,1.]],'armL':[[0,1],[c3-.001,1],[c3,1.],[HIT,1.16],[.96,1.21],[1.2,1.16],[out-.001,1.02],[out,1]],'bg0':[[0,1],[c3,1.],[HIT,1.36],[.96,1.42],[1.2,1.3],[out-.001,1.04],[out,1]]})
        bd=bends(o=[(0,0),(.20,2),(.30,-12),(.56,-8),(c2,-8),(c3,0),(.80,8),(.94,12),(1.16,4),(1.42,-5),(out+.01,10),(1.62,7),(1.82,-3),(T,0)],h=[(0,0),(.36,-5),(.56,-8),(c3,12),(.86,14),(1.0,-6),(1.3,5),(T,0)],bg=[(0,0),(.40,10),(.58,14),(.72,-40),(.84,-26),(.90,20),(1.05,-12),(1.25,6),(1.5,0),(T,0)])
        A=('armL','foreL','handL','armR','foreR','handR')
        seat(bd,'atk2F',out,T);return go(K,H,T,[(0,'F',s0),(c1,'FX',s1,dict(tau=.14,skip=A)),(c2,'BX',s2,dict(tau=.05,skip=A)),(c3,'FX',s3,dict(tau=.05,skip=A)),(out,'F',s4,dict(tau=.16,skip=A))],bend=bd,grow=gr,**kw)
    s0=[(0,''),(.10,'y=.004 ch=-1 he=2 aL=-8,-4 aR=4'),(c1,'ch=1 he=-3 aL=-40,-20 aR=10')]
    s1=[(c1,'aL=-40,-20 aR=10'),(.36,'x=.02 y=-.02 hi=-1 sp=-1 ch=-4 he=4 aL=-120,-16,-8 aR=26,8'),(.50,'x=.035 y=-.045 hi=-2 sp=-2 ch=-6 he=6 aL=-152,-18,-10 aR=34,14,8'),(.58,'x=.04 y=-.05 hi=-2 sp=-2 ch=-7 he=7 aL=-160,-18,-10 aR=36,14,8'),(c2,'x=.02 y=-.02 ch=-3 he=3 aL=-168,-10 aR=40')]
    s2=[(c2,'y=-.01 ch=-2 he=2 aL=176,6 aR=-44'),(c3,'y=.02 ch=2 he=-2 aL=186,6 aR=-40')]
    s3=[(c3,'y=.05 hi=-2 ch=-6 he=2 aL=-186,-8,-4 aR=60,14'),(.76,'y=.05 hi=-1 ch=-4 he=0 aL=-166,-10 aR=64,16'),(HIT,'x=-.04 y=-.07 hi=4 sp=2 ch=10 he=-9 aL=-40,4,3 aR=78,22,12'),(.96,'x=-.05 y=-.095 hi=5 sp=3 ch=12 he=-11 aL=-26,8,6 aR=86,24,14'),(1.20,'x=-.04 y=-.07 hi=4 sp=2 ch=10 he=-9 aL=-32,6,3 aR=76,20,10'),(out,'y=.0 ch=0 aL=-4 aR=10')]
    s4=[(out,'y=-.015 ch=1 he=-2 aL=-6 aR=8'),(1.76,'y=.006 ch=-.6 he=1 aL=2 aR=-2'),(T,'')]
    gr={'root':[[0,1],[.36,1.01],[.56,1.03],[c3,1.0],[HIT,.95],[.96,.94],[1.2,.95],[out,1.]],'bg0':[[0,1],[c3,1.],[HIT,1.2],[.96,1.24],[1.2,1.16],[out-.001,1.02],[out,1]]}
    bd=bends(o=[(0,0),(.20,2),(.30,-12),(.56,-8),(c2,-8),(c3,0),(.80,8),(.94,12),(1.16,4),(1.42,-5),(out+.01,10),(1.62,7),(1.82,-3),(T,0)],h=[(0,0),(.36,5),(.56,8),(c3,-12),(.86,-14),(1.0,6),(1.3,-5),(T,0)],bg=[(0,0),(.40,-10),(.58,-14),(.72,40),(.84,26),(.90,-20),(1.05,12),(1.25,-6),(1.5,0),(T,0)])
    A=('armL','foreL','handL','armR','foreR','handR')
    seat(bd,'atk2B',out,T);return go(K,H,T,[(0,'B',s0),(c1,'BX',s1,dict(tau=.14,skip=A)),(c2,'FX',s2,dict(tau=.05,skip=A)),(c3,'BX',s3,dict(tau=.05,skip=A)),(out,'B',s4,dict(tau=.16,skip=A))],bend=bd,grow=gr,**kw)
# ================= ③ 하이힐 굽 찍기 =================
def ripple(t0,t1,k,n=3):
    """치마 끝까지 번지는 물결"""
    return lambda t:0 if t<t0 or t>t1 else k*S_((t-t0)*PI2*1.6)*math.exp(-(t-t0)*1.3)
def cast(K,H,v):
    T=2.3;kw=dict(snap=.84,hit=REL);c1=.22;c2=.79;out=1.85
    R=[(1.10,2),(1.24,12),(1.38,2),(1.52,10),(1.66,3)]
    RS=dict(rs=[[0,.001],[.93,.001],[REL,.30],[1.08,.88],[1.22,1.08],[1.40,1.02],[1.56,1.10],[1.68,.88],[1.76,.42],[1.80,.001],[T,.001]],rt=[[0,.001],[REL,.001],[1.10,.50],[1.26,1.12],[1.44,1.36],[1.58,1.38],[1.68,1.05],[1.76,.44],[1.80,.001],[T,.001]])      # 굽이 닿는 순간 바닥으로 번져 나가는 두 겹의 치맛자락
    if v=='S':
        s0=[(0,''),(.10,'y=.004 ch=-2 he=-4 aR=12,16 aL=6'),(c1,'x=-.02 y=-.01 ch=0 he=-6 aR=-14,120,26')]
        s1=[(c1,''),(.42,'x=-.08 y=-.06 hi=-3 sp=-3 ch=-6 nk=-4 he=-13 aR=-2,4,4 aL=6,10,6 fL=-.10,0,0'),(.58,'x=-.10 y=-.07 hi=-3 sp=-3 ch=-7 nk=-5 he=-15 aR=-4,6,5 aL=8,14,8 fL=-.12,0,0'),(.72,'x=-.15 y=.05 hi=1 sp=1 ch=1 nk=0 he=-4 aR=10,-10,0 aL=-4,4 fL=-.23,.06,-20 fR=-.07,.055,-22'),(c2,'x=-.20 y=.09 hi=3 sp=2 ch=5 nk=2 he=4 aR=24,-24 aL=-14 fL=-.29,.13,-10 fR=-.12,.08,-30')]
        s2=[(c2,'x=-.20 y=.14 hi=10 sp=4 ch=8 nk=2 he=4 aR=0,18,10 aL=10 fL=-.32,.13,10 fR=-.10,.07,-26'),(.90,'x=-.23 y=.17 hi=13 sp=5 ch=11 nk=4 he=12 aR=26,8,14 aL=-34,-6,-4 fL=-.32,.22,16 fR=-.14,.08,-28'),(REL,'x=-.23 y=-.05 hi=8 sp=3 ch=6 nk=3 he=12 aR=30,-4,-16 aL=-52,-10,-8 fL=-.27,0,0 fR=-.23,0,0'),(1.07,'x=-.23 y=-.075 hi=10 sp=4 ch=9 nk=4 he=17 aR=36,-6,-22 aL=-60,-12,-12 fL=-.27,0,0 fR=-.23,0,0'),(1.55,'x=-.23 y=-.05 hi=11 sp=4 ch=10 nk=4 he=18 aR=40,-4,-14 aL=-64,-12,-8 fL=-.27,0,0 fR=-.23,0,0'),(1.70,'x=-.17 y=-.03 hi=6 sp=2 ch=5 nk=2 he=8 aR=6,8,-4 aL=-30 fL=-.27,0,0 fR=-.13,.05,8'),(out,'x=-.09 y=-.02 hi=1 ch=1 he=2 aR=-40,26,0 aL=-4 fL=-.15,.02,0 fR=-.03,0,0')]
        s3=[(out,'x=-.09 y=-.03 hi=-2 ch=-3 he=1 aR=26,18,6 aL=5 fL=-.10,.02,-6'),(1.98,'x=-.03 y=-.02 hi=0 ch=0 he=0 fL=-.03,.03,-6'),(2.08,'y=.006 hi=.8 ch=1.2 he=-2 aR=-3,-2 aL=-2'),(T,'')]
        bd=bends(o=[(0,0),(.42,-6),(.62,-7),(c2,-18),(.90,-12),(REL,14),*R,(1.80,-10),(out+.01,14),(2.08,-3),(T,0)],h=[(0,0),(.42,5),(.62,8),(.80,-10),(.90,-20),(1.0,14),(1.12,-6),(1.5,4),(T,0)],bg=[(0,0),(.5,-6),(.84,24),(.98,-22),(1.12,16),(1.3,-8),(1.5,4),(T,0)])
        seat(bd,'castS',out,T);return go(K,H,T,[(0,'S',s0),(c1,'SR',s1,dict(tau=.14,lim=dict(armR=12,foreR=24,handR=28))),(c2,'SA',s2,dict(tau=.09)),(out,'S',s3,dict(tau=.18))],bend=bd,grow=RS,**kw)
    m=1 if v=='F' else -1;a1,a2=('FR','FX') if v=='F' else ('BR','BX');A=('armL','foreL','handL','armR','foreR','handR')
    g=lambda s:s if m>0 else re.sub(r'\b(hi|sp|ch|nk|he|aR|aL|x)=([-\d.,]+)',lambda q:q[1]+'='+','.join(f'{-float(z):g}' for z in q[2].split(',')),s)
    s0=[(0,''),(.10,'y=.004 ch=-1 he=2 aR=-5 aL=4'),(c1,'y=-.01 ch=1 he=-3 aR=-13,100,10 aL=2')]
    if v=='B':s0=[(0,''),(.10,'y=.004 ch=-1 he=2 aR=-5 aL=4'),(c1,'y=-.01 ch=1 he=-3 aR=-4,-80,-10 aL=2')]      # q 가 부호를 뒤집는다
    s1=[(c1,''),(.42,'y=-.05 hi=1 ch=2 he=-5 aR=4,4,4 aL=-4,-3'),(.60,'y=-.065 hi=1 ch=2 he=-6 aR=5,6,5 aL=-5,-5'),(.72,'y=.04 he=-2 aR=-10,-10 aL=8'),(c2,'y=.08 aR=-20,-30 aL=16')]
    s2=[(c2,'y=.12 aR=-30,14 aL=30,-8'),(.90,'y=.16 ch=-1 he=2 aR=-66,-4,-6 aL=60,4,4'),(REL,'y=-.03 ch=1 he=-2 aR=-60,-14,6 aL=54,10,4'),(1.07,'y=-.05 ch=1.5 he=-3 aR=-66,-16,10 aL=60,12,6'),(1.55,'y=-.03 ch=-1.5 he=3 aR=-72,-14,4 aL=66,10,4'),(1.74,'y=-.02 he=1 aR=-40,-6 aL=36,4'),(out,'y=-.015 aR=-10 aL=8')]
    s3=[(out,'y=-.02 ch=-1 he=2 aR=-8,-4 aL=6'),(2.08,'y=.006 ch=.5 he=-1 aR=2 aL=-2'),(T,'')]
    gr={'root':[[0,1],[.42,.985],[.62,.98],[.90,1.02],[REL,1.03],[1.55,1.02],[out,1.]],**RS}
    bd=bends(o=[(0,0),(.42,-4),(.62,-7),(c2,-30),(.90,-14),(REL,14),*R,(1.80,-10),(out+.01,8),(2.08,-3),(T,0)],h=[(0,0),(.42,4*m),(.62,6*m),(.90,-8*m),(1.02,6*m),(1.3,-3*m),(T,0)],bg=[(0,0),(.5,-6*m),(.84,18*m),(.98,-22*m),(1.12,16*m),(1.3,-8*m),(1.5,4*m),(T,0)])
    q=lambda L:[(t,g(s)) for t,s in L]
    seat(bd,'cast'+v,out,T);return go(K,H,T,[(0,v,q(s0)),(c1,a1,q(s1),dict(tau=.14,lim=dict(armR=12,foreR=24,handR=28))),(c2,a2,q(s2),dict(tau=.08,skip=A)),(out,v,q(s3),dict(tau=.18,skip=A))],bend=bd,grow=gr,**kw)
# ================= 맞음 · 쓰러짐 =================
def hit(K,H,v):
    T=.62
    if v=='S':
        s0=[(0,''),(.055,'x=-.045 y=-.012 hi=5 sp=2 ch=5 nk=4 he=10 aR=-10,112,24 aL=10,6')];s1=[(.055,'x=-.05 y=-.02 hi=8 sp=3 ch=6 nk=4 he=10 aR=-6,4 aL=8,6'),(.12,'x=-.075 y=-.03 hi=9 sp=4 ch=7 nk=3 he=6 aR=-8,4,2 aL=6,10,4'),(.30,'x=-.045 y=-.03 hi=4 sp=1 ch=1 nk=-1 he=-7 aR=-3,3 aL=2,2'),(.39,'x=-.02 y=-.015 hi=1 ch=-1 he=-4 aR=-6,-20')];s2=[(.39,'x=-.01 y=-.01 aR=14,20,6'),(.52,'hi=-.8 ch=-1 he=1 aR=-3'),(T,'')]
        return go(K,H,T,[(0,'S',s0),(.055,'SR',s1,dict(tau=.08,lim=dict(armR=12,foreR=24,handR=28))),(.39,'S',s2,dict(tau=.14))],bend=bends(o=[(0,0),(.10,10),(.26,-6),(.44,3),(T,0)],h=[(0,0),(.07,16),(.2,-12),(.4,4),(T,0)],bg=[(0,0),(.08,18),(.22,-14),(.4,6),(T,0)]))
    m=1 if v=='F' else -1
    s0=[(0,''),(.07,f'x={-.03*m} y=-.02 hi={3*m} sp={2*m} ch={5*m} nk={2*m} he={-9*m} aR=-16,-14,-8 aL=14,10,6'),(.16,f'x={-.035*m} y=-.03 hi={3*m} sp={1*m} ch={4*m} he={-12*m} aR=-10,-6,4 aL=9,6,-4'),(.34,f'x={-.01*m} y=-.015 hi={-1*m} ch={-2*m} he={4*m} aR=4,4 aL=-3,-3'),(T,'')]
    if v=='B':s0=[(t,re.sub(r'\ba([RL])=([-\d.,]+)',lambda q:f'a{q[1]}='+','.join(f'{-float(z):g}' for z in q[2].split(',')),s)) for t,s in s0]
    return go(K,H,T,[(0,v,s0)],grow={'root':[[0,1],[.08,.97 if v=='F' else 1.03],[.3,1.],[T,1.]]},bend=bends(o=[(0,0),(.09,9),(.24,-5),(.44,3),(T,0)],h=[(0,0),(.07,10*m),(.2,-8*m),(.4,3*m),(T,0)],bg=[(0,0),(.08,14*m),(.22,-11*m),(.4,5*m),(T,0)]))
def track_(L,t):
    """[(시각, 값…)] 부드럽게 잇기"""
    a=np.array(L,float);i=int(np.clip(np.searchsorted(a[:,0],t,'right')-1,0,len(a)-2));u=float(np.clip((t-a[i,0])/(a[i+1,0]-a[i,0]),0,1));return a[i,1:]+(a[i+1,1:]-a[i,1:])*u*u*(3-2*u)
def death(K,H,v):
    """무릎이 풀려 제 치마 속으로 가라앉고, 손가방이 손에서 빠져 떨어지고, 앞으로 손을 뻗은 채 스르르 눕는다"""
    T=2.9;c1=.15;c2=.49;tr=1.017      # tr: 손가방을 놓치는 때
    D=[(c2,'x=-.03 y=-.085 hi=4 sp=1 ch=0 he=-8 aR=-34,60,14 aL=16'),(.66,'x=-.01 y=-.36 hi=1 sp=-1 ch=-3 nk=-2 he=-10 aR=-28,30,12 aL=16,4'),(.86,'x=.0 y=-.64 hi=-3 sp=-3 ch=-6 nk=-3 he=-9 aR=-18,10,8 aL=12,4'),(.98,'x=.01 y=-.75 hi=-6 sp=-4 ch=-9 nk=-3 he=-7 aR=-13,4,5 aL=8,2'),(1.12,'x=.01 y=-.73 hi=-3 sp=-3 ch=-5 nk=-1 he=-2 aR=-4,2,8 aL=22,14,4'),(1.48,'x=.02 y=-.755 hi=-8 sp=-5 ch=-8 nk=0 he=2 aR=3,0,10 aL=84,30,8'),(1.74,'x=.0 y=-.90 hi=-31 sp=-9 ch=-13 nk=-4 he=-9 aR=36,1,4 aL=103,42,8'),(1.90,'x=-.07 y=-1.15 hi=-59 sp=-12 ch=-13 nk=-5 he=-14 aR=78,-3,-3 aL=117,84,6'),(2.00,'x=-.07 y=-1.12 hi=-56 sp=-11 ch=-12 nk=-4 he=-8 aR=74,-1,1 aL=112,80,8'),(2.16,'x=-.07 y=-1.155 hi=-60 sp=-12 ch=-14 nk=-5 he=-15 aR=80,-4,-7 aL=118,85,4'),(2.5,'x=-.07 y=-1.157 hi=-60.5 sp=-12 ch=-14 nk=-5 he=-16 aR=81,-4,-10 aL=118,85,2'),(T,'x=-.07 y=-1.157 hi=-60.5 sp=-12 ch=-14 nk=-5 he=-16 aR=81,-4,-11 aL=118,85,2')]
    bd=bends(o=[(0,0),(.12,8),(.30,-4),(c2,-32),(.70,-22),(.95,-6),(1.10,6),(1.30,12),(1.5,8)],h=[(0,0),(.08,14),(.3,-8),(.7,4),(1.1,-10),(1.4,4),(1.8,10),(2.0,-14),(2.3,-8),(T,-8)],bg=[(0,0),(.1,14),(.3,-10),(.8,8),(1.1,-10),(1.5,0),(T,0)])
    # 옆으로 누우면 왼쪽 자락이 골반을 따라 들리므로 바닥 쪽으로 눕히고, 오른쪽 자락은 몸 밑으로 받친다
    for n,q in dict(k0=(18,13,6),k1=(14,10,6),k2=(8,6,4),k3=(8,4,2),k4=(16,6,0),k5=(20,8,0)).items():bd[n]+=[[1.74,*[round(.45*x,1) for x in q]],[1.92,*q],[2.05,*[round(.86*x,1) for x in q]],[2.3,*q],[T,*q]]
    Dk=keys(D);B=K.base['SD'];top=np.array([-9.,-68.])/370;cor=np.array([-61.,-71.])/370      # 손목→가방 손잡이, 손잡이→왼쪽 아래 모서리(원화에서 잰 값, m)
    def body(t):
        _,_,W,P=K.solve('SD',{k:arr(x) for k,x in Dk(t).items()});return W,P
    W0,P0=body(tr);_,_,Wb,_=K.solve('SD',{});q0=P0['handL'][:2]+R2_(zang(W0['handL'])-zang(Wb['handL']))@top
    def bagp(t):
        """떨어진 손가방: 손잡이 자리와 기울기. 떨어져 모서리로 닿고 왼쪽으로 넘어져 눕는다"""
        ph=float(track_([(tr,-6),(tr+.17,12),(tr+.40,70),(tr+.50,60),(tr+.62,68),(T+.1,68)],t)[0]);c=R2_(rad(ph))@cor;xb=q0[0]-.10+cor[0];g=np.array([xb,float(track_([(tr,.045),(1.72,.05),(1.92,-.135),(2.0,-.11),(2.12,-.13),(T+.1,-.13)],t)[0])])-c      # g: 모서리가 바닥에 닿아 있을 때의 손잡이
        u=min(1.,(t-tr)/.17);return (g if u>=1 else np.array([q0[0]+(g[0]-q0[0])*u,q0[1]+(g[1]-q0[1])*u*u])),ph
    def ex(t,i):
        if i<2:return {}
        W,P=body(t);h=zang(W['hips']);R=W['hips'][:2,:2].T;o={}
        for n,(Q,ph) in dict(thR=bagp(max(t,tr)),thL=(P['hips'][:2]+np.array([.02,.03]),float(track_([(1.5,-34),(1.92,2),(2.1,-2),(2.3,0),(T+.1,0)],t)[0]))).items():
            o[n]=np.array([ph-deg(h)-deg(B[n][0])]);d=R@(Q-P['hips'][:2])-B[n][1][:2];o['@'+n]=np.array([d[0],d[1]])
        a_=float(track_([(.6,0.),(1.9,1.),(T+.1,1.)],t)[0]);o['@rs']=np.array([.02+.16*a_,-.02-.05*a_]);return o
    gr={'bg0':[[0,1],[tr-.001,1],[tr,.01],[T,.01]],'thR':[[0,1],[c2-.001,1],[c2,.01],[tr-.001,.01],[tr,1],[T,1]],'thL':[[0,1],[c2-.001,1],[c2,.01],[1.52,.01],[1.72,.62],[1.92,1.],[T,1]],'rs':[[0,.001],[.62,.001],[.84,.55],[1.04,.86],[1.20,1.0],[1.42,.95],[1.70,.92],[1.90,1.06],[2.05,1.10],[2.3,1.08],[T,1.08]]}
    if v=='S':
        s0=[(0,''),(.08,'x=-.05 y=-.01 hi=7 sp=3 ch=7 nk=5 he=13 aR=4,60,16 aL=14,8,4'),(c1,'x=-.06 y=-.02 hi=8 sp=3 ch=7 nk=4 he=10 aR=-13,118,24 aL=12,8')]
        s1=[(c1,'x=-.07 y=-.03 hi=9 sp=3 ch=7 nk=3 he=8 aL=8,6'),(.30,'x=-.06 y=-.05 hi=5 sp=1 ch=1 nk=-2 he=-6 aR=-4,4 aL=2,4 fR=.05,0,-6'),(c2,'x=-.03 y=-.085 hi=1 sp=-2 ch=-6 nk=-4 he=-14 aR=-2,2,2 aL=6,4 fL=-.03,0,0 fR=.09,0,-14')]
        return go(K,H,T,[(0,'S',s0),(c1,'SR',s1,dict(tau=.10,lim=dict(armR=12,foreR=24,handR=28))),(c2,'SD',D,dict(tau=.16,feet=False,free=True))],ex,bend=bd,grow=gr)
    m=1 if v=='F' else -1;a='FR' if v=='F' else 'BR';g=lambda s:s if m>0 else re.sub(r'\b(hi|sp|ch|nk|he|aR|aL|x)=([-\d.,]+)',lambda q:q[1]+'='+','.join(f'{-float(z):g}' for z in q[2].split(',')),s);q=lambda L:[(t,g(s)) for t,s in L]
    s0=[(0,''),(.08,'x=-.03 y=-.02 hi=3 sp=2 ch=5 nk=2 he=-10 aR=-14,30,8 aL=14,10,6'),(c1,'x=-.03 y=-.02 hi=3 sp=2 ch=4 nk=2 he=-10 aR=-13,100,10 aL=10,8')]
    if v=='B':s0=[(0,''),(.08,'x=-.03 y=-.02 hi=3 sp=2 ch=5 nk=2 he=-10 aR=-14,-30,-8 aL=14,10,6'),(c1,'x=-.03 y=-.02 hi=3 sp=2 ch=4 nk=2 he=-10 aR=-4,-80,-10 aL=10,8')]
    s1=[(c1,'x=-.03 y=-.02 hi=2 ch=4 he=-8 aL=8,6'),(.30,'x=-.01 y=-.05 hi=-1 ch=-1 he=3 aR=3,3 aL=3,3'),(c2,'x=.01 y=-.10 hi=-3 sp=-1 ch=-4 he=8 aR=4,4,3 aL=4,3')]
    return go(K,H,T,[(0,v,q(s0)),(c1,a,q(s1),dict(tau=.10,lim=dict(armR=12,foreR=24,handR=28))),(c2,'SD',D,dict(tau=.14,feet=False,free=True,skip=('armR','foreR','handR','armL','foreL','handL')))],ex,bend=bd,grow=gr)
# ================= 게임에 넘길 정보 =================
def rig(b):
    b.chip('chA','SA',[(700,700),(740,712),(790,735),(812,770),(770,768),(724,742)],.15);b.chip('chB','SA',[(150,690),(185,668),(230,672),(262,700),(222,712),(180,712)],.13);b.chip('chC','FA',[(800,712),(842,690),(872,700),(866,732),(836,752),(806,744)],.12);b.chip('chD','S',[(462,205),(470,225),(462,262),(450,300),(444,280),(450,238)],.13)
def plates(b):
    """숨은 다리는 잿빛이 아니라 치마 그늘에 든 살빛으로"""
    for (t,_,_),ti in zip(b.C.M.tag,b.C.M.TI):
        if t.startswith('!calf'):ti[:,:3]=(.50,.385,.35)
        if t.endswith('_SA') and t.split('_')[0] in('body','inn','cov','arm','armL','!pool'):ti[:,:3]*=.91      # 치는 그림의 옷이 선 그림보다 밝아 바뀔 때 번쩍이므로 맞춘다(게임 2D 와 잰 값)
def X(b):
    hem=['k02','k12','k42','k52'];A=[0,1,2]
    return dict(kick={n:[0,s,0,w,z] for n,s,w,z in(('spine',.12,12,.34),('chest',.18,13,.32),('head',-.28,15,.26),('armR',.20,9,.24),('armL',.16,9,.24))},
        card=dict(keep='^$',aim=.36,wind=dict(idle=.7,walk=1.2,death=.1,burst=1.2),grow=['root','armR','armL','bg0','thR','thL','rs','rt']),
        shed=dict(atk1=[[.86,7,hem,0,1.1,A],[.88,3,['handR'],-1,.9,A]],atk2=[[.66,4,hem,0,.9,A],[.87,6,['bg0',*hem],0,1.1,A]],cast=[[.98,12,hem,0,1.4,A],[1.10,6,hem,0,1.,A]],hit=[[.03,3,['chest','k02'],-1,.8,[0,1,3]]],death=[[.05,4,['chest','hA1'],-1,.8,[0,1,3]],[1.06,8,hem,0,.9,A],[1.93,7,[*hem,'chest'],0,.9,A]]))
def clips(K,H):
    C={};M={}
    for v in 'SFB':
        s=v
        C['idle'+s],M['idle'+s]=make(K,H,TI,[(0,v,VIS[v],idle(v))],loop=True,bend=breeze(TI,2,1.,v))
        C['walk'+s],M['walk'+s]=walk(K,H,v)
        for n,f in(('atk1',atk1),('atk2',atk2),('cast',cast),('hit',hit),('death',death)):C[n+s],M[n+s]=f(K,H,v)
    for x in M.values():      # 바닥에 퍼지는 치마는 쓰는 동작에서만 보인다
        g=x['grow']=dict(x.get('grow') or {})
        for n in('rs','rt'):g.setdefault(n,[[0,.001],[1,.001]])
    return C,M
