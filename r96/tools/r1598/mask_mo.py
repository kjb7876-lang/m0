"""초천사의 웃는 가면 동작. 웃음은 한 번도 변하지 않는다: 몸은 향 연기처럼 떠다니는데 가면만 실에 당겨진 듯 툭툭 꺾인다. 날개가 먼저 알아채고, 칼은 늦게 온다. 쓰러질 때에야 가면이 깨지며 우는 얼굴이 드러난다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
from cmo import *
S_,C_=math.sin,math.cos;PI2=2*math.pi;HIT=.86;REL=.98;FL=.10      # FL: 떠 있는 높이
VIS=dict(S=[1],SA=[2],F=[3],FA=[4],FW=[5],B=[6],BA=[7],K=[8,11]);WINGS=['uN','uF','dN','dF']
ARM=['armR','handR','wpn','armL','handL','lowL','handLL','lowR','handLR','uHL','uHR'];Z={k:0 for k in ['x','hips','chest','head','halo','sk',*ARM]}
def add(a,b):
    o={k:np.atleast_1d(np.asarray(v,float)).copy() for k,v in a.items()}
    for k,v in b.items():
        v=np.atleast_1d(np.asarray(v,float))
        if k in o:n=max(len(o[k]),len(v));x=np.zeros(n);x[:len(o[k])]+=o[k];x[:len(v)]+=v;o[k]=x
        else:o[k]=v.copy()
    return o
def wg(u=(0,0,0),d=None,far=1.,**k):
    """날개 넷: u 위쪽 한 쌍 (들기, 끝 들기, 쓸기), d 아래쪽 한 쌍. far 는 오른쪽 날개의 몫"""
    u=tuple(u)+(0,)*(3-len(u));d=tuple(d if d is not None else [x*.7 for x in u]);d=d+(0,)*(3-len(d));o={}
    for n,q,m in(('uN',u,1.),('uF',u,far),('dN',d,1.),('dF',d,far)):o[n]=tuple(x*m for x in q)+(0,0)
    o.update(k);return o
def ar(R=(0,0,0),L=(0,0),l=(0,0),r=(0,0),u=(0,0)):return dict(armR=R[0],handR=R[1],wpn=R[2],armL=L[0],handL=L[1],lowL=l[0],handLL=l[1],lowR=r[0],handLR=r[1],uHL=u[0],uHR=u[1])
P0=dict(Z,y=FL,**wg());H0=np.zeros(2)
def pose(**k):q=dict(P0);q.update(k);return q
def tick(t,at,w=.05,T=None):
    d=t-at
    if T:d=(d+T/2)%T-T/2
    return 1/(1+math.exp(-(d+w*1.2)/(w*.22)))*(1/(1+math.exp((d-w*3.)/(w*.9))))      # 툭 꺾였다가 천천히 풀린다
def play(segs,parts,ex=None):
    def same(p):
        L=[(t,{n:np.atleast_1d(np.asarray(x,float)) for n,x in {**P0,'hal':(0.,0.),**d}.items()}) for t,d in p];m={n:max(len(d[n]) for _,d in L) for n in L[0][1]}
        return [(t,{n:np.r_[x,np.zeros(m[n]-len(x))] for n,x in d.items()}) for t,d in L]
    Q=[keyed(same(p)) for p in parts]
    def f(t,i):
        c=Q[i](t);return add(c,ex(t,i)) if ex else c
    return f
# ================= 서 있기 =================
TI=4.8
def idle(v):
    s=1. if v[0]=='S' else .7;g=-1 if v=='B' else 1
    def f(t,i):
        a=PI2*t/TI;b=2*a;k=tick(t,1.15,.06,TI);k2=tick(t,3.35,.06,TI)
        c=dict(Z,y=FL+.022*S_(b)+.012*S_(a),x=.018*S_(a+.6),hips=.8*S_(a-.2)*s,chest=1.1*S_(a-.7)*s+.5*S_(b-1.4),head=(1.2*S_(a-1.5)-8.5*k+7.*k2)*g,halo=1.4*S_(a-2.)-2.2*k+1.8*k2,
            armR=1.6*S_(b-1.)+1.*S_(a),handR=1.2*S_(b-1.7),wpn=1.6*S_(b-2.3)+1.2*S_(a-1.),armL=2.2*S_(a-.4)+1.2*S_(b-.6),handL=2.6*S_(a-1.1)-4*k2,lowL=2.0*S_(a+1.6),handLL=2.4*S_(a+.9),lowR=2.6*S_(a+2.6),handLR=3.*S_(a+1.9)+7*k,sk=1.2*S_(a-1.1),hal=np.array([.006*S_(a-1.),.010*S_(b-.9)]))
        w=lambda p:(5.5*S_(b+1.35-p)+1.5*S_(a),7.*S_(b+.45-p),5*S_(b+.9-p));c.update(wg(w(0.),w(.7),1.));c['y']=np.array([c['y']]);return c
    return f
# ================= 걷기: 날갯짓 한 번에 한 뼘씩 미끄러진다 =================
TW,VW=1.12,1.14
def glide(v):
    side=v=='S';g=-1 if v=='B' else 1
    def f(t,i):
        a=PI2*t/TW;up=S_(a);dn=S_(a+PI2*.25)
        c=dict(Z,y=np.array([FL+.045*S_(a-1.15)]),x=(.03*S_(a-.4)) if side else .035*S_(a*1.),hips=(-6-2.*S_(a-.5)) if side else 2.4*S_(a-.2),chest=(-5-2.*S_(a-1.0)) if side else 1.8*S_(a-.8),head=(8+2.2*S_(a-1.7)) if side else (-3.4*S_(a-1.3))*g,halo=1.8*S_(a-2.),
            armR=(-3+4*S_(a-.7)) if side else 4*S_(a-.7),handR=2.5*S_(a-1.3),wpn=(5+3*S_(a-1.9)) if side else 3*S_(a-1.8),armL=(-5+5*S_(a-.9)) if side else 4*S_(a-.9),handL=-4+5*S_(a-1.5),lowL=(-7+5*S_(a-1.1)) if side else 4*S_(a-1.1),handLL=5*S_(a-1.8),lowR=(-8+5*S_(a-.8)) if side else 4*S_(a-.8),handLR=6*S_(a-1.6),sk=(-5+2.5*S_(a-1.4)) if side else 2.4*S_(a-1.1),hal=np.array([.004*S_(a),.010*S_(a-1.9)]))
        w=lambda p,m:((3 if side else 0)+15*m*S_(a+1.1-p),17*m*S_(a+.25-p),(8 if side else 0)+8*m*S_(a+.6-p));c.update(wg(w(0.,1.),w(.55,.75),1.));return c
    return f
# ================= ① 웃으며 찌르기: 날개를 접어 당겼다가 온몸이 한 줄로 =================
UP=lambda k=1.:wg((24*k,14*k,10*k),(18*k,12*k,8*k));DN=lambda k=1.:wg((-26*k,-22*k,16*k),(-20*k,-18*k,14*k))
def atk1(v):
    T=1.66;out=1.30;c1=.79
    if v=='S':      # 칼을 허리께로 당겨 영웅을 똑바로 겨눈다
        a=[(0,{}),(.13,dict(x=.035,y=FL-.03,hips=-3,chest=-4,head=4,**ar((6,4,2),(5,4),(4,2),(3,2)),**wg((-10,-10,4)))),
           (.36,dict(x=-.10,y=FL+.07,hips=5,chest=7,head=-10,halo=4,sk=5,**ar((-30,-6,-8),(-8,-6),(-10,-5),(-8,-5)),**UP(.8))),      # 칼을 허리 뒤로 깊이 당겼다가 내지른다
           (.62,dict(x=-.25,y=FL+.10,hips=11,chest=13,head=-19,halo=7,sk=9,**ar((-64,-16,6),(-14,-10),(-17,-9),(-14,-9)),**UP(1.2))),
           (.73,dict(x=-.27,y=FL+.095,hips=11.5,chest=13.5,head=-18,halo=7,sk=9,**ar((-67,-17,8),(-14,-10),(-16,-8),(-13,-8)),**UP(1.15))),
           (c1,dict(x=.05,y=FL+.03,hips=-6,chest=-7,head=3,halo=-2,sk=-4,**ar((-10,-14,-56),(6,4),(4,4),(6,4)),**DN(.5)))]
        b=[(c1,dict(x=-.27,y=FL+.05,hips=8,chest=9,head=-6,halo=3,sk=4,**ar((-14,4,8),r=(10,8)),**wg((14,10,0),(10,8,0)))),
           (HIT,dict(x=.13,y=FL-.05,hips=-2,chest=-3,head=3,halo=-3,sk=-3,**ar((-2,-2,-1),r=(-6,-6)),**wg((-12,-9,12),(-9,-7,10)))),
           (.96,dict(x=.17,y=FL-.055,hips=-3,chest=-4,head=5,halo=-4,sk=-4,**ar((-3,-3,-2),r=(-4,-9)),**wg((-15,-13,15),(-12,-10,12)))),
           (1.14,dict(x=.14,y=FL-.03,hips=-1,chest=-2,head=1,halo=0,sk=-1,**ar((-1,-1,-1),r=(2,0)),**wg((-6,-8,8),(-5,-6,6)))),
           (out,dict(x=.02,y=FL+.0,hips=5,chest=6,head=-5,halo=3,sk=3,**ar((9,8,10),r=(6,6)),**wg((8,2,2),(6,2,2))))]
        c=[(out,dict(x=.08,y=FL-.01,hips=-5,chest=-6,head=5,halo=-3,sk=-3,**ar((-10,-8,-24),(8,6),(6,6),(6,4)),**wg((-6,-8,6)))),(out+.2,dict(x=.0,y=FL+.02,hips=1,chest=2,head=-3,halo=1,sk=1,**ar((3,2,4),(-3,-2),(-3,-2),(-3,-3)),**wg((6,5,0)))),(T,{})]
        return T,[(0,'S',VIS['S']),(c1,'SA',VIS['SA']),(out,'S',VIS['S'])],play(0,[a,b,c]),dict(snap=.72,hit=HIT)
    if v=='F':      # 앞: 여섯 팔을 벌려 솟았다가, 칼끝을 보는 사람 쪽 아래로 내리꽂는다
        t1=.26
        a=[(0,{}),(.12,dict(y=FL-.05,chest=-1,head=3,**ar((-5,-3,-5),(4,3),(4,3),(-4,-3)),**wg((-14,-12,4)))),(t1,dict(y=FL+.05,x=-.02,chest=2,head=-4,**ar((18,10,-8),(-22,-10),(-20,-8),(18,8)),**UP(.8)))]
        r=[(t1,dict(y=FL+.01,chest=1,head=-3,**ar((-24,-12,20),(24,10),(20,8),(-20,-8),(30,-30)),**wg((-20,-14,0)))),(.44,dict(y=FL+.12,x=-.03,chest=3,head=-9,halo=3,sk=2,**ar((18,4,4),(-4,-4),(-3,-3),(3,3),(-5,5)),**wg((12,8,0)))),
           (.64,dict(y=FL+.14,x=-.04,chest=4,head=-11,halo=4,sk=2,**ar((24,5,6),(-6,-6),(-4,-4),(5,4),(-7,7)),**wg((15,10,0)))),(.76,dict(y=FL+.10,x=-.02,chest=1,head=-4,**ar((12,2,-6),(2,2),(2,2),(-2,-2),(2,-2)),**wg((2,-4,0))))]
        b=[(.76,dict(y=FL+.09,x=-.02,chest=2,head=-3,**ar((16,4,-34),(-14,-8),(-12,-6),(10,6)),**UP(.6))),(HIT,dict(y=FL-.10,x=.0,chest=-3,head=(5,0,10),halo=-2,sk=-1,**ar((-14,-16,-104),(10,6),(9,5),(-10,-6)),**DN(.9))),
           (.96,dict(y=FL-.12,x=.0,chest=-4,head=(7,0,12),halo=-3,sk=-2,**ar((-18,-19,-112),(12,8),(11,7),(-12,-8)),**DN(1.05))),(1.18,dict(y=FL-.08,chest=-3,head=(4,0,8),halo=-1,**ar((-15,-17,-106),(8,5),(7,5),(-8,-5)),**DN(.7))),
           (1.42,dict(y=FL+.02,chest=1,head=-3,**ar((-6,-5,-28),(-3,-2),(-3,-2),(3,3)),**wg((6,4,0)))),(T,{})]
        return T,[(0,'F',VIS['F']),(t1,'FA',VIS['FA']),(.76,'F',VIS['F'])],play(0,[a,r,b]),dict(snap=.72,hit=HIT)
    t1=.30
    a=[(0,{}),(.12,dict(y=FL-.05,chest=1,head=-3,**ar((4,3,5)),**wg((-12,-12,4)))),(t1,dict(y=FL+.06,chest=-2,head=4,**ar((12,8,-14),(0,0),(-10,-6),(10,6)),**UP(.9)))]
    r=[(t1,dict(x=-.03,y=FL+.03,hips=2,chest=3,head=-5,**ar((-8,-6,6),(0,0),(10,8),(-10,-8)),**wg((6,4,0)))),(.50,dict(x=-.06,y=FL+.12,hips=3,chest=6,head=-9,halo=3,sk=3,**ar((22,6,-8),(0,0),(-6,-5),(6,6)),**wg((16,10,0)))),
       (.70,dict(x=-.07,y=FL+.13,hips=4,chest=7,head=-10,halo=4,sk=3,**ar((28,6,-14),(0,0),(-7,-6),(7,7)),**wg((19,12,0)))),(HIT,dict(x=.05,y=FL-.06,hips=-3,chest=-5,head=5,halo=-3,sk=-2,**ar((-6,-6,-22),(0,0),(8,6),(-8,-6)),**wg((-16,-12,8)))),
       (.96,dict(x=.07,y=FL-.07,hips=-4,chest=-6,head=7,halo=-4,sk=-3,**ar((-10,-9,-34),(0,0),(10,8),(-10,-8)),**wg((-19,-15,10)))),(1.16,dict(x=.05,y=FL-.04,hips=-2,chest=-4,head=3,**ar((-8,-7,-28),(0,0),(6,5),(-6,-5)),**wg((-10,-9,6)))),(out,dict(x=.02,y=FL,hips=0,chest=0,head=-2,**ar((-2,-2,-4)),**wg((4,2,0))))]
    c=[(out,dict(x=.02,y=FL-.01,chest=-1,head=1,**ar((8,6,-10),(0,0),(4,4),(-4,-4)),**wg((-6,-6,4)))),(out+.18,dict(y=FL+.02,chest=.6,head=-1,**wg((5,4,0)))),(T,{})]
    return T,[(0,'B',VIS['B']),(t1,'BA',VIS['BA']),(out,'B',VIS['B'])],play(0,[a,r,c]),dict(snap=.72,hit=HIT)
# ================= ② 향로 미사: 향로를 휘돌리며 높이 떠올랐다가 칼로 내려 쪼갠다 =================
def atk2(v):
    T=1.96;out=1.44;c1=.78
    if v=='S':
        a=[(0,{}),(.14,dict(x=.02,y=FL-.06,hips=-4,chest=-6,head=6,sk=-3,**ar((-10,-6,-8),(14,10),(16,10),(8,6)),**wg((-20,-18,8)))),
           (.40,dict(x=-.05,y=FL+.20,hips=4,chest=7,head=-8,halo=3,sk=4,**ar((44,-6,-8),(-24,-22),(-34,-24),(-16,-10)),**UP(1.2))),
           (.62,dict(x=-.08,y=FL+.27,hips=6,chest=10,head=-13,halo=5,sk=6,**ar((62,-8,-12),(26,24),(30,26),(-20,-14)),**UP(1.35))),
           (c1,dict(x=-.05,y=FL+.24,hips=3,chest=5,head=-6,halo=3,sk=4,**ar((58,-6,-22),(10,8),(12,8),(-14,-8)),**UP(1.0)))]
        b=[(c1,dict(x=-.12,y=FL+.24,hips=13,chest=17,head=-14,halo=6,sk=8,**ar((42,26,46),r=(14,10)),**wg((22,16,-4),(18,12,-2)))),
           (HIT,dict(x=.09,y=FL-.07,hips=-5,chest=-6,head=6,halo=-4,sk=-5,**ar((-13,-6,-8),r=(-10,-10)),**wg((-22,-18,14),(-16,-14,12)))),
           (.95,dict(x=.12,y=FL-.085,hips=-6,chest=-8,head=9,halo=-6,sk=-6,**ar((-16,-8,-10),r=(-8,-12)),**wg((-26,-22,17),(-20,-17,14)))),
           (1.20,dict(x=.10,y=FL-.06,hips=-4,chest=-5,head=4,halo=-1,sk=-3,**ar((-12,-6,-8),r=(0,-4)),**wg((-14,-14,10),(-11,-11,9)))),
           (out,dict(x=.02,y=FL,hips=4,chest=5,head=-5,halo=3,sk=3,**ar((8,8,10),r=(6,6)),**wg((8,2,2),(6,2,2))))]
        c=[(out,dict(x=.07,y=FL-.01,hips=-5,chest=-6,head=5,halo=-3,sk=-3,**ar((-12,-8,-26),(10,8),(8,8),(6,4)),**wg((-6,-8,6)))),(out+.24,dict(y=FL+.025,hips=1,chest=2,head=-3,halo=1,sk=1,**ar((3,2,4),(-4,-3),(-4,-3),(-3,-3)),**wg((7,5,0)))),(T,{})]
        return T,[(0,'S',VIS['S']),(c1,'SA',VIS['SA']),(out,'S',VIS['S'])],play(0,[a,b,c]),dict(snap=.72,hit=HIT)
    if v=='F':
        t1=.30
        a=[(0,{}),(.14,dict(y=FL-.07,chest=-1,head=4,**ar((-7,-4,-6),(8,6),(10,8),(-6,-4)),**wg((-18,-16,6)))),(t1,dict(y=FL+.10,chest=2,head=-4,**ar((20,10,-10),(-24,-12),(-24,-10),(20,8)),**UP(1.)))]
        r=[(t1,dict(y=FL+.07,chest=0,head=0,**ar((-28,-14,24),(28,12),(24,10),(-24,-10),(34,-34)),**wg((-24,-16,0)))),(.50,dict(y=FL+.25,chest=-3,head=8,halo=-3,sk=2,**ar((30,6,2),(-12,-8),(-12,-8),(10,8),(-10,10)),**wg((15,10,0)))),
           (.68,dict(y=FL+.29,chest=-4,head=10,halo=-4,sk=2,**ar((36,6,2),(-15,-10),(-15,-10),(13,10),(-13,13)),**wg((18,12,0)))),(.79,dict(y=FL+.20,chest=0,head=2,**ar((16,2,-10),(4,2),(4,2),(-4,-2),(4,-4)),**wg((0,-6,0))))]
        b=[(.79,dict(y=FL+.16,chest=2,head=-2,**ar((14,2,-50),(-16,-8),(-14,-8),(12,8)),**UP(.6))),(HIT,dict(y=FL-.13,chest=-4,head=(6,0,12),halo=-3,sk=-2,**ar((-16,-18,-112),(14,8),(13,8),(-14,-8)),**DN(1.1))),
           (.95,dict(y=FL-.15,chest=-5,head=(8,0,14),halo=-4,sk=-2,**ar((-21,-21,-122),(16,10),(15,10),(-16,-10)),**DN(1.25))),(1.24,dict(y=FL-.10,chest=-3,head=(5,0,9),halo=-1,**ar((-17,-18,-114),(10,6),(9,6),(-10,-6)),**DN(.8))),
           (1.60,dict(y=FL+.03,chest=1,head=-3,**ar((-5,-4,-24),(-4,-3),(-4,-3),(4,3)),**wg((7,5,0)))),(T,{})]
        return T,[(0,'F',VIS['F']),(t1,'FA',VIS['FA']),(.79,'F',VIS['F'])],play(0,[a,r,b]),dict(snap=.72,hit=HIT)
    t1=.32
    a=[(0,{}),(.14,dict(y=FL-.07,chest=1,head=-3,**ar((5,4,6)),**wg((-18,-16,6)))),(t1,dict(y=FL+.10,chest=-2,head=4,**ar((14,10,-16),(0,0),(-12,-8),(12,8)),**UP(1.1)))]
    r=[(t1,dict(x=-.02,y=FL+.08,hips=1,chest=2,head=-4,**ar((-10,-8,8),(0,0),(14,10),(-12,-10)),**wg((8,5,0)))),(.52,dict(x=-.05,y=FL+.24,hips=3,chest=7,head=-11,halo=4,sk=4,**ar((32,9,-22),(0,0),(-16,-12),(10,8)),**wg((20,13,0)))),
       (.71,dict(x=-.06,y=FL+.28,hips=4,chest=9,head=-13,halo=5,sk=4,**ar((38,10,-28),(0,0),(12,12),(12,10)),**wg((24,15,0)))),(HIT,dict(x=.05,y=FL-.09,hips=-4,chest=-7,head=7,halo=-4,sk=-3,**ar((-16,-12,-48),(0,0),(12,8),(-10,-8)),**wg((-22,-17,10)))),
       (.95,dict(x=.07,y=FL-.11,hips=-5,chest=-8,head=9,halo=-5,sk=-4,**ar((-20,-15,-62),(0,0),(14,10),(-12,-10)),**wg((-26,-20,12)))),(1.22,dict(x=.05,y=FL-.06,hips=-3,chest=-5,head=4,**ar((-15,-11,-48),(0,0),(8,6),(-8,-6)),**wg((-13,-11,7)))),(out,dict(x=.02,y=FL,chest=0,head=-2,**ar((-3,-2,-6)),**wg((4,2,0))))]
    c=[(out,dict(x=.02,y=FL-.01,chest=-1,head=1,**ar((8,6,-10),(0,0),(4,4),(-4,-4)),**wg((-7,-7,4)))),(out+.22,dict(y=FL+.025,chest=.6,head=-1,**wg((6,4,0)))),(T,{})]
    return T,[(0,'B',VIS['B']),(t1,'BA',VIS['BA']),(out,'B',VIS['B'])],play(0,[a,r,c]),dict(snap=.72,hit=HIT)
# ================= ③ 여섯 손의 축복: 날개로 온몸을 감싸 숨었다가, 활짝 열며 여섯 손을 내민다 =================
def cast(v):
    T=2.30;t1=.27;s1=.95;out=1.74
    def ex(t,i):
        k=smooth((t-.42)/.2)*(1-smooth((t-.90)/.05));r=smooth((t-REL-.05)/.08)*(1-smooth((t-1.5)/.2));q=dict(x=(.004*k+.004*r)*S_(t*70),head=(1.0*k)*S_(t*57))
        if v!='B' and i==1:q['head']=q['head']+np.array([-10*tick(t,.52,.05)+9*tick(t,.76,.05)])
        if i==(2 if v!='B' else 1):
            for n,p,m in(('handL',0,3.4),('handLL',1.7,3.4),('handLR',2.9,3.4),('uHL',4.1,2.6),('uHR',5.2,2.6),('handR',.8,1.6)):q[n]=m*r*S_(t*17+p)
        return q
    if v!='B':
        S=v=='S';a=[(0,{}),(.12,dict(y=FL+.03,hips=1,chest=2,head=-3,**ar((8,4,4),(-6,-4),(-6,-4),(6,4)),**UP(.8))),(t1,dict(y=FL-.02,hips=-1 if S else 0,chest=-2,head=2,**ar((-22,-12,-26),(14,8),(12,6),(-14,-8)),**wg((-34,-40,30),(-26,-30,26))))]
        b=[(t1,dict(y=FL+.01,chest=1,head=-2,**ar((0,-8,0),(0,8)),**wg((16,-14,-14),(0,0,0)))),(.42,dict(y=FL-.05,chest=-1,head=2,**ar(),**wg((-2,3,3),(0,0,0)))),(.60,dict(y=FL-.03,**wg((0,0,0)))),(.86,dict(y=FL-.075,chest=0,head=3,halo=-3,**ar((0,3,0),(0,-3)),**wg((-3,4,4),(0,0,0)))),(s1,dict(y=FL+.0,head=-2,halo=2,**ar((0,-6,0),(0,6)),**wg((18,-16,-16),(0,0,0))))]
        c=[(s1,dict(y=FL+.02,chest=0,head=3,**ar((-46,-16,30),(48,16),(40,14),(-40,-14),(64,-64)),**wg((-34,-10,10)))),(REL+.02,dict(y=FL+.12,chest=0,head=-3,halo=4,sk=1,**ar((8,4,8),(-10,-6),(-9,-5),(9,5),(-12,12)),**wg((12,9,0)))),(1.12,dict(y=FL+.15,head=-5,halo=6,**ar((11,5,12),(-13,-8),(-12,-7),(12,7),(-16,16)),**wg((15,12,0)))),
           (1.46,dict(y=FL+.12,head=4,halo=2,**ar((6,3,6),(-7,-4),(-6,-4),(6,4),(-8,8)),**wg((7,4,0)))),(out,dict(y=FL+.03,head=2,**ar((-16,-8,10),(16,8),(14,6),(-14,-6),(24,-24)),**wg((-14,-10,4))))]
        d=[(out,dict(y=FL+.01,hips=-2 if S else 0,chest=-2,head=2,**ar((10,6,-8),(-12,-6),(-12,-6),(10,6)),**UP(.6))),(out+.26,dict(y=FL+.03,chest=1,head=-2,**ar((-3,-2,2),(3,2),(3,2),(-3,-2)),**wg((-6,-5,3)))),(T,{})]
        return T,[(0,v,VIS[v]),(t1,'FW',VIS['FW']),(s1,'FA',VIS['FA']),(out,v,VIS[v])],play(0,[a,b,c,d],ex),dict(snap=.90,hit=REL)
    a=[(0,{}),(.14,dict(y=FL+.03,chest=1,**UP(.8))),(.42,dict(y=FL-.06,chest=-1,head=3,**ar((-10,-6,4),(0,0),(8,6),(-8,-6)),**wg((-32,-34,34),(-24,-26,26)))),(.86,dict(y=FL-.09,chest=-1,head=4,halo=-3,**ar((-12,-8,5),(0,0),(10,8),(-10,-8)),**wg((-36,-38,38),(-28,-30,30)))),(s1,dict(y=FL+.0,head=-2,**wg((-10,-20,16))))]
    b=[(s1,dict(y=FL+.02,head=3,**ar((-20,-12,-20),(0,0),(24,14),(-22,-12)),**wg((-22,-10,8)))),(REL+.02,dict(y=FL+.13,chest=0,head=-4,halo=4,**ar((22,10,26),(0,0),(-10,-7),(10,8)),**wg((20,14,0)))),(1.12,dict(y=FL+.16,head=-6,halo=6,**ar((27,12,32),(0,0),(-13,-9),(13,10)),**wg((25,17,0)))),(1.46,dict(y=FL+.12,head=3,halo=2,**ar((20,9,24),(0,0),(-7,-5),(7,6)),**wg((14,8,0)))),(out,dict(y=FL+.03,head=1,**ar((-6,-4,-6),(0,0),(8,6),(-8,-6)),**wg((-8,-6,4))))]
    c=[(out,dict(y=FL+.01,head=1,**ar((8,6,-10)),**wg((8,4,0)))),(out+.26,dict(y=FL+.03,head=-1,**wg((-5,-4,3)))),(T,{})]
    return T,[(0,'B',VIS['B']),(s1,'BA',VIS['BA']),(out,'B',VIS['B'])],play(0,[a,b,c],ex),dict(snap=.90,hit=REL)
# ================= 맞음: 가면이 홱 돌아갔다가 툭 제자리로 =================
def hit(v):
    S=v=='S';k=1. if S else .6;g=-1 if v=='B' else 1
    a=[(0,{}),(.05,dict(x=-.07*k*g,y=FL-.02,hips=6*k*g,chest=11*k*g,head=26*k*g,halo=10*g,sk=-6*k*g,**ar((-14,-12,16),(18,14),(16,12),(-14,-10)),**wg((-18,14,22),(-14,12,18)))),
       (.16,dict(x=-.11*k*g,y=FL-.05,hips=4*k*g,chest=5*k*g,head=17*k*g,halo=-7*g,sk=5*k*g,**ar((-6,6,-8),(10,-8),(9,-8),(-8,8)),**wg((12,-12,6),(9,-10,5)))),
       (.33,dict(x=-.05*k*g,y=FL+.02,hips=-2*k*g,chest=-3*k*g,head=14*k*g,halo=3*g,sk=2,**ar((3,3,4),(-3,3),(-3,3),(3,-3)),**wg((6,6,0)))),(.39,dict(x=-.03*k*g,y=FL+.015,hips=-1.5*k*g,chest=-2*k*g,head=-5*k*g,halo=-2*g,**ar((2,2,2)),**wg((4,4,0)))),(.62,{})]
    return .62,[(0,v,VIS[v])],play(0,[a]),{}
# ================= 쓰러짐: 가면에 금이 가고, 날개가 제멋대로 퍼덕이다가 떨어져 무릎 꿇는다. 깨진 가면 밑의 얼굴은 울고 있다 =================
def death(v):
    T=2.9;SW=.70;S=v=='S';k=1. if S else .55;g=-1 if v=='B' else 1
    fl=lambda a,b,c,d:{n:(x,x*1.1,8,0,0) for n,x in zip(WINGS,(a,b,c,d))}
    a=[(0,{}),(.07,dict(x=-.09*k*g,y=FL+.02,hips=8*k*g,chest=13*k*g,head=28*k*g,halo=12*g,sk=-6*g,**ar((-18,-14,14),(22,16),(20,14),(-16,-12)),**fl(-22,14,16,-18))),
       (.24,dict(x=-.13*k*g,y=FL+.10,hips=6*k*g,chest=6*k*g,head=-9*k*g,halo=-9*g,sk=4*g,**ar((10,-8,-12),(-16,12),(-14,10),(14,-8)),**fl(24,-18,-20,20))),
       (.40,dict(x=-.10*k*g,y=FL+.15,hips=8*k*g,chest=11*k*g,head=17*k*g,halo=8*g,sk=6*g,**ar((-14,-10,10),(16,-10),(14,-10),(-14,10)),**fl(-26,22,18,-22))),
       (.56,dict(x=-.03*k*g,y=FL+.10,hips=-3*k*g,chest=-6*k*g,head=-14*k*g,halo=-5*g,sk=2*g,**ar((-10,-8,-20),(8,6),(8,6),(-8,-6)),**fl(8,-14,-6,10))),
       (SW,dict(**dict(S=dict(x=.04,hips=-5,chest=-9,head=-9,halo=-4,sk=-3),F=dict(x=.022,hips=-3,chest=-5,head=-6,halo=-3,sk=-3),B=dict(x=.022,hips=3,chest=5,head=5,halo=3,sk=3))[v],y=FL-.13,**ar((-18,-12,-40),(14,10),(12,8),(-12,-8)),**fl(-20,-24,-14,-18)))]
    # 원화가 바뀌는 순간 두 몸을 겹치고(머리·후광·칼끝 자리), 떨어지는 동안 날개는 위로 남는다
    x9,y9,h9,c9,d9,R9,l9,w9=dict(S=(-.034,.458,-7,-3,-7.5,(9.3,9.5,9.5),6.4,(-30,-15)),F=(-.035,.52,-1.6,0,-2.5,(10,9.8,9.5),3.5,(-22,-21)),B=(-.056,.50,7,5.5,6,(12,5,2),-4.4,(-20,-22)))[v]
    b=[(SW,dict(x=x9,y=y9,hips=h9,chest=c9,head=d9,halo=0,sk=3,**ar(R9,(l9,l9*.7),(l9*.8,l9*.5),(6,4)),**wg((*w9,2),(w9[0]*.8,w9[1]*.8,2)))),
       (.79,dict(x=-.02,y=y9*.52,hips=4,chest=5,head=5,halo=4,sk=6,**ar((13,9,14),(11,8),(9,6),(8,5)),**wg((14,16,-4),(10,12,-2)))),
       (.87,dict(x=.01,y=-.028,hips=-4,chest=-7,head=-10,halo=-8,sk=-2,**ar((-3,-3,-3),(-4,-4),(-3,-3)),**wg((-8,-6,6),(-6,-5,5)))),
       (1.03,dict(x=.0,y=.012,hips=1,chest=2,head=5,halo=3,**ar((1,1,0),(1,1),(1,1)),**wg((-13,-15,8),(-10,-12,7)))),(1.24,dict(x=.0,y=0,hips=0,chest=0,head=0,halo=-2,**ar(),**wg((4,4,0)))),
       (1.52,dict(x=.0,y=.004,hips=1,chest=2,head=6,halo=1,**ar((-1,0,0),(2,2)),**wg((1,1,0)))),(1.60,dict(x=.0,y=.0,hips=0,chest=1,head=-7,halo=-7,**ar((0,0,0),(1,1)),**wg((-1,-2,2)))),
       (2.05,dict(x=.01,y=-.012,hips=-3,chest=-6,head=-15,halo=-20,hal=(-.03,-.07),**ar((2,1,0),(-2,0)),**wg((-15,-16,8),(-11,-12,7)))),(2.35,dict(x=.01,y=-.015,hips=-3.5,chest=-7,head=-18,halo=-26,hal=(-.05,-.12),**ar((2.5,1,0),(-2.5,0)),**wg((-19,-20,10),(-14,-15,8)))),
       (T,dict(x=.01,y=-.016,hips=-3.6,chest=-7.4,head=-19,halo=-27,hal=(-.05,-.125),**ar((2.6,1,0),(-2.6,0)),**wg((-20,-21,10),(-15,-16,8))))]
    for t,d in b:d.setdefault('hal',(0.,0.))
    return T,[(0,v,VIS[v]),(SW,'K',[8,9]),(SW+.055,'K',[8,10]),(SW+.12,'K',VIS['K'])],play(0,[a,b,b,b]),{}
def all_clips(K):
    out={};meta={};B0={v:{} for v in VIS};B0['FW']={w:np.array((50,26,-44,0,0) if w[0]=='u' else (26,30,-26,0,0),float) for w in WINGS}      # 감싼 날개는 재는 자리가 달라, 늦게 따라오는 셈에서 그만큼 뺀다
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(v),{}),walk=(TW,glide(v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=g(v);c,x=bake(K,dur,segs,fn,base=B0);out[n+v]=c;meta[n+v]=dict(**m,**x)
            if n=='death':meta[n+v]['cut']=x['cut'][:1]      # 쓰러질 때 날개 빛깔만 바뀌는 순간은 몸을 끊지 않는다
    return out,meta
