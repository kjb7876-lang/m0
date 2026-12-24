"""루시퍼 동작. 늘 떠 있는 몸이라 무게는 다리 대신 높이·기울기·날개짓·옷자락으로 보인다.
S 비스듬한 앞(내지르기 때 P 로 바꿔 낌), F 앞(내지르기 때 FP), B 뒤(시전·내지르기 때 BR). 묶음 번호는 lucifer.py 참고."""
import sys,os;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.join(os.path.dirname(os.path.abspath(__file__)),'../r1590')]
from paths import OUT,ART,HERE
from cmo import *
S_,C_=math.sin,math.cos;PI2=2*math.pi
W6=['w1R','w2R','w3R','w1L','w2L','w3L'];HIT=.86;REL=.98
VIS=dict(S=[1],P=[2],F=[3,7,9],FP=[8,10],B=[4,5],BR=[4,6])
# 원화마다 날개가 붙은 자리: (들기, 끝, 쓸기, dx, dy)
WB=dict(S={w:(0,0,0,0,0) for w in W6},
 F=dict(w1R=(-5,0,0,.12,0),w2R=(-8,0,0,.13,0),w3R=(-8,0,0,.11,0),w1L=(-7,0,0,0,0),w2L=(-6,0,0,0,0),w3L=(0,0,0,0,0)),
 B=dict(w1R=(10,2,0,.14,.02),w2R=(0,0,0,.16,0),w3R=(-3,0,0,.14,0),w1L=(4,2,0,.02,.02),w2L=(0,0,0,0,0),w3L=(2,0,0,0,0)),
 P=dict(w1R=(-14,0,0,-.10,.16),w2R=(0,0,0,-.10,.16),w3R=(6,0,0,-.10,.16),w1L=(0,0,164,-.50,.20),w2L=(8,0,164,-.52,.20),w3L=(20,0,164,-.52,.18)))
WB['FP']=WB['F'];WB['BR']=WB['B']
def add(a,b):
    o={k:np.atleast_1d(np.asarray(v,float)).copy() for k,v in a.items()}
    for k,v in b.items():
        v=np.atleast_1d(np.asarray(v,float))
        if k in o:
            n=max(len(o[k]),len(v));x=np.zeros(n);x[:len(o[k])]+=o[k];x[:len(v)]+=v;o[k]=x
        else:o[k]=v.copy()
    return o
def wings(r=(0,0,0),m=0.,sw=0.,l=None,ml=None,swl=None):
    """날개 여섯을 한꺼번에: r (위·가운데·아래 들기), m 끝 들기, sw 뒤로 쓸기. l 을 주면 왼쪽(앞쪽) 날개는 따로"""
    f=lambda x,i:x[i] if np.ndim(x) else x;o={}
    for i in range(3):o[f'w{i+1}R']=(f(r,i),f(m,i),f(sw,i));o[f'w{i+1}L']=(f(l if l is not None else r,i),f(ml if ml is not None else m,i),f(swl if swl is not None else sw,i))
    return o
def flap(ph,amp,m=.7,lag=.55,sw=0.):
    """날개짓: 내려칠 때 빠르고 올릴 때 느리다. 위 날개가 먼저, 아래 날개와 끝이 뒤따른다"""
    q=lambda x:S_(x+.38*S_(x));return wings([amp[i]*q(ph-lag*i) for i in range(3)],[m*amp[i]*q(ph-lag*i-1.05) for i in range(3)],[sw*q(ph-lag*i-.4) for i in range(3)])
# ================= 대기 (4초 고리, 날개짓 두 번) =================
TI=4.0
def idle(v):
    def f(t,i):
        a=PI2*t/TI;b=2*a;y=.040*S_(b-1.9)+.012*S_(a);c=dict(y=y,x=.012*S_(a+.6),hips=.8*S_(a),spine=.5*S_(b-.6),chest=.7*S_(b-.9),chest2=.6*S_(b-1.2),neck=-.6*S_(b-1.2),head=(1.6*S_(a-1.1)-.5*S_(b-1.6),4*S_(a-.8)),
            clavR=1.2*S_(b-1.4),armR=2.2*S_(a-.5)+1.*S_(b-1.6),foreR=2.8*S_(a-1.0),handR=5*S_(a-1.6)+2*S_(b-2.),clavL=1.*S_(b-1.4),armL=-2.*S_(a-.7)+1.*S_(b-1.7),foreL=-2.6*S_(a-1.2),handL=-5*S_(a-1.8),halo=1.2*S_(a-.8),hal=(0,.010*S_(b-2.4)),sk=.8*S_(a-1.),lgR2=1.8*S_(a-1.4),lgL2=-1.8*S_(a-1.7))
        return add(add(c,flap(b,(7,6,4.5),.8,.5,5.)),WB[v])
    return f
# ================= 미끄러져 다니기 (1.7초 고리, 날개짓 한 번) =================
TW,VW=1.70,1.15
def walk(v):
    side=v=='S'
    def f(t,i):
        a=PI2*t/TW;y=.055*S_(a-2.35)+.03;c=dict(y=y,x=.02*S_(a-1.2),hips=-9+1.4*S_(a-1.) if side else 1.2*S_(a),spine=-1.5 if side else 0,chest=-1.+.8*S_(a-1.4) if side else .6*S_(a-.8),chest2=1.5 if side else 0,neck=3.5 if side else 0,head=(5+1.2*S_(a-1.8),0) if side else (1.*S_(a-.8),0),
            clavR=1.5*S_(a-1.2),armR=(-9 if side else -3)+3*S_(a-1.1),foreR=(-7 if side else -2)+3.5*S_(a-1.7),handR=(-8 if side else 0)+6*S_(a-2.3),armL=(-11 if side else 3)+3*S_(a-1.3),foreL=(-8 if side else 3)-3.*S_(a-1.9),handL=(-6 if side else 0)-6*S_(a-2.4),halo=3 if side else 0,hal=(-.02 if side else 0,.012*S_(a-2.8)),sk=(-5+1.*S_(a-1.5)) if side else 0,lgR2=(-13 if side else 0)+3*S_(a-1.6),lgL2=(-9 if side else 0)+3*S_(a-2.1))
        w=wings((4,3,6),2,24,l=(-2,2,4),swl=30) if side else wings((2,2,3),0,16)
        return add(add(add(c,flap(a,(15,13,10),.85,.55,9.)),w),WB[v])
    return f
# ================= 조각 열쇠를 잇는 도구 =================
def clip(segs,common,parts):
    """common: 온몸 열쇠(보기와 무관), parts: 보기 번호 → 그 원화에서만 쓰는 열쇠"""
    C=keyed(common);Q=[keyed(p) if p else None for p in parts]
    def f(t,i):
        c=C(t)
        if Q[i]:c=add(c,Q[i](t))
        return add(c,WB[segs[i][1]])
    return f
def hold(t,a,b):return smooth((t-a)/(b-a))
Z=lambda *n:{k:0 for k in n}
BODY=['x','y','hips','spine','chest','chest2','neck','head','clavR','armR','foreR','handR','clavL','armL','foreL','handL','sk','halo','lgR2','lgL2']
Z0=Z(*BODY)
def W(r=0,m=0,sw=0,**k):return wings(r,m,sw,**k)
# ================= ① 손바닥 내지르기: 뒤로 끌어 모았다가 온몸을 던져 뻗는다 =================
A1W=[(0,W()),(.14,W((-5,-6,-7),-5,4)),(.46,W((16,27,35),10,2)),(.66,W((21,35,45),15,-2)),(.73,W((-8,-8,-6),-20,24)),(.86,W((-6,-4,-2),-9,8)),(1.10,W((3,3,3),0,2)),(1.30,W((-5,-6,-6),6,16)),(1.56,W((9,9,9),-5,-7)),(1.80,W())]
def atk1(v):
    if v=='S':
        segs=[(0,'S',VIS['S']),(.72,'P',VIS['P']),(1.31,'S',VIS['S'])]
        a=[(0,Z0),(.14,dict(x=.02,y=-.03,hips=-2,chest=-1,head=2,armR=3,foreR=-3,sk=-2)),
           (.44,dict(x=-.14,y=.07,hips=8,spine=3,chest=4,chest2=3,neck=-5,head=-6,clavR=-6,armR=-22,foreR=20,handR=8,clavL=3,armL=14,foreL=20,handL=8,sk=6,halo=5,lgR2=-2.4,lgL2=5.4)),
           (.64,dict(x=-.19,y=.10,hips=10,spine=4,chest=5,chest2=4,neck=-6,head=-8,clavR=-8,armR=-30,foreR=28,handR=16,clavL=4,armL=18,foreL=26,handL=12,sk=9,halo=7,lgR2=-3.6,lgL2=7.8)),
           (.72,dict(x=-.02,y=.06,hips=0,spine=-2,chest=-3,chest2=-3,neck=0,head=-2,clavR=3,armR=-8,foreR=8,handR=0,clavL=0,armL=0,foreL=4,handL=0,sk=5,halo=2,lgR2=-6,lgL2=2.4))]
        b=[(.72,dict(x=.04,y=.05,hips=12,spine=3,chest=4,chest2=4,neck=-6,head=-6,clavR=-6,armR=-36,foreR=70,handR=-20,sk=5,halo=6,lgL2=4.2,lgR2=3)),
           (.80,dict(x=.04,y=-.12,hips=-8,spine=-3,chest=-3.5,chest2=-3,neck=1.5,head=2,clavR=1,armR=-6,foreR=-15,handR=14,sk=5,halo=-2,lgL2=3,lgR2=2)),
           (.86,dict(x=.08,y=-.19,hips=-11,spine=-3.5,chest=-4,chest2=-3.5,neck=2,head=3,clavR=1,armR=-8,foreR=-24,handR=26,sk=7,halo=-4,lgL2=3.6,lgR2=2.4)),
           (1.00,dict(x=.085,y=-.17,hips=-9,spine=-3,chest=-3,chest2=-2.5,neck=1.5,head=1.5,clavR=1,armR=-7,foreR=-20,handR=19,sk=6,halo=0,lgL2=3,lgR2=1.8)),
           (1.16,dict(x=.08,y=-.10,hips=-5,spine=-1.5,chest=-1.5,chest2=-1.5,neck=1,head=0,clavR=0,armR=-6,foreR=-10,handR=8,sk=4,halo=2,lgL2=2.4,lgR2=1.2)),
           (1.32,dict(x=.08,y=.02,hips=8,spine=3,chest=4,chest2=3,neck=-4,head=-4,clavR=-4,armR=-26,foreR=46,handR=-12,sk=4,halo=5,lgL2=3.6,lgR2=2.4))]
        c=[(1.31,dict(x=.08,y=.05,hips=-8,spine=-3,chest=-4,chest2=-3,neck=4,head=4,clavR=5,armR=22,foreR=-14,handR=-10,clavL=-3,armL=-14,foreL=-10,handL=-8,sk=-8,halo=-3,lgR2=4.8,lgL2=-3.6)),
           (1.52,dict(x=.05,y=.045,hips=2,spine=1,chest=1.5,chest2=1,neck=-1,head=-2,clavR=-2,armR=-6,foreR=7,handR=6,clavL=1,armL=3,foreL=5,handL=5,sk=2,halo=2,lgR2=-1.8,lgL2=1.8)),(1.80,Z0)]
    elif v=='F':
        segs=[(0,'F',VIS['F']),(.72,'FP',VIS['FP']),(1.31,'F',VIS['F'])]
        a=[(0,Z0),(.14,dict(y=-.03,head=1,armR=3,foreR=-3)),(.44,dict(x=-.03,y=.09,hips=2,chest=2,head=-3,clavR=-5,armR=-15,foreR=12,handR=8,clavL=3,armL=10,foreL=14,handL=8,sk=2,halo=3)),(.64,dict(x=-.04,y=.13,hips=3,chest=3,head=-4,clavR=-7,armR=-21,foreR=17,handR=13,clavL=4,armL=14,foreL=20,handL=12,sk=3,halo=4)),(.72,dict(x=0,y=.04,hips=0,chest=0,head=0,clavR=0,armR=-6,foreR=2,handR=0,clavL=0,armL=2,foreL=4,handL=0,sk=0,halo=0))]
        b=[(.72,dict(hal=(0,.13),x=0,y=.03,hips=2,chest=2,head=-3,armL=8,foreL=12,handL=6,sk=2,halo=2)),(.80,dict(x=.02,y=-.08,hips=-2,chest=-2,head=2,armL=-3,foreL=-4,handL=-4,sk=-1,halo=-2)),(.86,dict(x=.02,y=-.115,hips=-2.5,chest=-2.5,head=3,armL=-6,foreL=-6,handL=-8,sk=-2,halo=-3)),(1.02,dict(x=.02,y=-.10,hips=-1.5,chest=-1.5,head=2,armL=-3,foreL=-3,handL=-3,sk=0,halo=0)),(1.32,dict(hal=(0,.13),x=0,y=-.02,hips=0,chest=0,head=0,armL=3,foreL=3,handL=3,sk=1,halo=2))]
        c=[(1.31,dict(y=-.01,hips=-1,chest=-1,head=1,clavR=2,armR=8,foreR=-10,handR=-8,armL=-4,foreL=-5,handL=-4,halo=-2)),(1.52,dict(y=.045,hips=0,chest=1,head=-1,clavR=-1,armR=-4,foreR=5,handR=5,armL=2,foreL=4,handL=4,halo=1)),(1.80,Z0)]
    else:
        segs=[(0,'B',VIS['B']),(.72,'BR',VIS['BR']),(1.31,'B',VIS['B'])]
        a=[(0,Z0),(.14,dict(y=-.02,armR=2,armL=-2)),(.44,dict(y=.05,head=-1,clavR=3,armR=-9,foreR=-14,handR=-12,clavL=-3,armL=9,foreL=14,handL=12,sk=0,halo=3)),(.64,dict(y=-.05,head=-3,clavR=5,armR=-14,foreR=-22,handR=-16,clavL=-5,armL=14,foreL=22,handL=16,halo=5)),(.72,dict(y=.02,head=2,clavR=-4,armR=-26,foreR=-26,handR=-10,clavL=4,armL=26,foreL=26,handL=10,halo=0))]
        b=[(.72,dict(y=.02,head=-2,clavR=8,armR=44,foreR=26,handR=14,clavL=-8,armL=-44,foreL=-26,handL=-14,halo=0)),(.80,dict(y=.13,head=2,clavR=-2,armR=-4,foreR=-4,handR=-8,clavL=2,armL=4,foreL=4,handL=8,halo=-2)),(.86,dict(y=.165,head=3,clavR=-3,armR=-6,foreR=-5,handR=-12,clavL=3,armL=6,foreL=5,handL=12,halo=-3)),(1.02,dict(y=.15,head=2,clavR=-1,armR=-2,foreR=-2,handR=-4,clavL=1,armL=2,foreL=2,handL=4,halo=0)),(1.32,dict(y=.07,head=0,clavR=5,armR=26,foreR=14,handR=6,clavL=-5,armL=-26,foreL=-14,handL=-6,halo=2))]
        c=[(1.31,dict(y=.06,clavR=-2,armR=-16,foreR=-12,handR=-6,clavL=2,armL=16,foreL=12,handL=6,halo=-1)),(1.52,dict(y=.035,clavR=0,armR=3,foreR=4,handR=4,clavL=0,armL=-3,foreL=-4,handL=-4,halo=1)),(1.80,Z0)]
    return 1.80,segs,clip(segs,A1W,[a,b,c]),dict(snap=.70,hit=HIT)
# ================= ② 여섯 날개 내려치기: 온몸을 띄워 날개를 모두 세웠다가 앞으로 몰아친다 =================
def atk2(v):
    s=v=='S';w=[(0,W()),(.18,W((-7,-8,-8),-8,6)),(.50,W((24,38,52),12,-4,l=(26,48,70))),(.66,W((30,47,64),18,-6,l=(33,60,88))),(.76,W((-20,2,20),-26,2,l=(-50,-8,28),ml=-30)),(.86,W((-34,-12,6),-16,0,l=(-70,-26,8),ml=-14)),(1.00,W((-36,-15,2),2,2,l=(-72,-30,4),ml=4)),(1.26,W((-16,-8,-2),9,12,l=(-34,-16,0),ml=10)),(1.54,W((9,8,8),2,2)),(1.85,W())]
    if not s:w=[(t,{k:(c[k[:2]+'L'] if k[-1]=='R' else c[k]) for k in c}) for t,c in w]
    k=1. if s else .25
    a=[(0,Z0),(.18,dict(y=-.045,hips=-2*k,chest=-1,head=2,armR=4,foreR=-3,armL=-4,foreL=-3,sk=-1)),
       (.50,dict(x=-.10*k,y=.17,hips=7*k,spine=3*k,chest=4*k,chest2=3*k,neck=-4*k,head=-6*k-1,clavR=-5,armR=-15,foreR=-6,handR=8,clavL=4,armL=19,foreL=11,handL=12,sk=7*k,halo=4,lgR2=-3,lgL2=3.6)),
       (.66,dict(x=-.13*k,y=.215,hips=9*k,spine=4*k,chest=5*k,chest2=4*k,neck=-5*k,head=-8*k-1,clavR=-7,armR=-20,foreR=-9,handR=12,clavL=5,armL=23,foreL=14,handL=17,sk=9*k,halo=6,lgR2=-4.2,lgL2=5.4)),
       (.79,dict(x=.20*k,y=-.08,hips=-11*k,spine=-4*k,chest=-5*k,chest2=-4*k,neck=6*k,head=5*k+1,clavR=6,armR=22,foreR=12,handR=-10,clavL=-5,armL=-16,foreL=-10,handL=-12,sk=-6*k,halo=-6,lgR2=2.4,lgL2=-3.6)),
       (.86,dict(x=.27*k,y=-.13,hips=-14*k,spine=-5*k,chest=-6*k,chest2=-5*k,neck=8*k,head=7*k+1,clavR=7,armR=28,foreR=16,handR=-14,clavL=-6,armL=-22,foreL=-14,handL=-16,sk=-10*k,halo=-9,lgR2=4.2,lgL2=-5.4)),
       (1.02,dict(x=.28*k,y=-.115,hips=-13*k,spine=-4.5*k,chest=-5.5*k,chest2=-4.5*k,neck=8*k,head=6*k,clavR=6,armR=26,foreR=13,handR=-6,clavL=-5,armL=-20,foreL=-11,handL=-8,sk=-9*k,halo=-6)),
       (1.28,dict(x=.16*k,y=-.02,hips=-6*k,spine=-2*k,chest=-2*k,chest2=-2*k,neck=4*k,head=2*k,clavR=2,armR=10,foreR=2,handR=4,clavL=-1,armL=-6,foreL=-2,handL=4,sk=-3*k,halo=0,lgR2=1.2,lgL2=-1.8)),
       (1.56,dict(x=.03*k,y=.05,hips=2*k,spine=1*k,chest=1*k,chest2=1*k,neck=-1,head=-2*k,clavR=-1,armR=-3,foreR=-2,handR=4,clavL=1,armL=3,foreL=3,handL=4,sk=2*k,halo=2)),(1.85,Z0)]
    if v=='B':a=[(t,{q:x for q,x in d.items() if q not in('foreR','handR','foreL','handL')}) for t,d in a]
    segs=[(0,v,VIS[v])];return 1.85,segs,clip(segs,w,[a]),dict(snap=.70,hit=HIT)
# ================= ③ 시전: 날개로 몸을 감싸 빛을 모았다가 활짝 터뜨린다 =================
def cast(v):
    w=[(0,W()),(.34,W((-30,-24,-12),-20,30)),(.62,W((-37,-30,-15),-27,42)),(.82,W((-40,-33,-16),-30,46)),(.92,W((14,20,24),20,-4)),(.98,W((24,30,33),17,-8)),(1.20,W((22,28,31),6,-6)),(1.52,W((10,12,13),2,0)),(1.95,W())]
    s=v=='S';k=1. if s else .3
    body=[(0,Z0),(.34,dict(y=-.05,hips=-4*k,spine=-2*k,chest=-3*k,chest2=-3*k,neck=-3*k,head=-7*k-1,sk=-2,halo=6)),(.62,dict(y=.02,hips=-3*k,spine=-2*k,chest=-4*k,chest2=-3*k,neck=-4*k,head=-9*k-1,sk=-1,halo=9)),(.82,dict(y=.05,hips=-3*k,spine=-2*k,chest=-4*k,chest2=-3*k,neck=-4*k,head=-10*k-1,sk=0,halo=10)),
          (.92,dict(y=.20,hips=3*k,spine=2*k,chest=4*k,chest2=4*k,neck=3*k,head=6*k+1,sk=2,halo=-2)),(.98,dict(y=.25,hips=4*k,spine=2.5*k,chest=5*k,chest2=4.5*k,neck=4*k,head=8*k+1,sk=3,halo=-5)),(1.22,dict(y=.235,hips=3*k,spine=2*k,chest=4*k,chest2=3.5*k,neck=3*k,head=6*k,sk=2,halo=-2)),(1.55,dict(y=.10,hips=1*k,spine=1*k,chest=1.5*k,chest2=1*k,neck=1*k,head=1*k,sk=0,halo=1)),(1.95,Z0)]
    arms=[(0,Z0),(.34,dict(clavR=5,armR=13,foreR=-16,handR=-8,clavL=-4,armL=-14,foreL=26,handL=18)),(.62,dict(clavR=6,armR=17,foreR=-22,handR=-12,clavL=-5,armL=-18,foreL=36,handL=26)),(.82,dict(clavR=6,armR=18,foreR=-24,handR=-13,clavL=-5,armL=-19,foreL=39,handL=28)),(.92,dict(clavR=-9,armR=-28,foreR=4,handR=12,clavL=7,armL=36,foreL=16,handL=6)),(.98,dict(clavR=-11,armR=-35,foreR=8,handR=20,clavL=9,armL=45,foreL=22,handL=12)),(1.22,dict(clavR=-9,armR=-30,foreR=5,handR=10,clavL=7,armL=39,foreL=16,handL=6)),(1.55,dict(clavR=-3,armR=-11,foreR=0,handR=6,clavL=2,armL=13,foreL=4,handL=4)),(1.95,Z0)]
    arms=[(t,{q:x for q,x in d.items() if q[:4] in('clav','armR','armL','fore','hand')}) for t,d in arms];body=[(t,{**d,**{q:0 for q in ()}}) for t,d in body]
    if v!='B':
        segs=[(0,v,VIS[v])];a=[(t,{**{q:x for q,x in d.items() if q[:4] not in('clav','armR','armL','fore','hand')},**arms[i][1]}) for i,(t,d) in enumerate(body)];return 1.95,segs,clip(segs,w,[a]),dict(snap=.82,hit=REL)
    segs=[(0,'B',VIS['B']),(.86,'BR',VIS['BR']),(1.54,'B',VIS['B'])];bd=[(t,{q:x for q,x in d.items() if q[:4] not in('clav','armR','armL','fore','hand')}) for t,d in body]
    a=[(0,Z(*[q for q in BODY if q[:4] in('clav','armR','armL','fore','hand')])),(.40,dict(clavR=3,armR=8,foreR=10,handR=8,clavL=-3,armL=-8,foreL=-10,handL=-8)),(.80,dict(clavR=4,armR=12,foreR=14,handR=12,clavL=-4,armL=-12,foreL=-14,handL=-12)),(.86,dict(clavR=-3,armR=-24,foreR=-24,handR=-8,clavL=3,armL=24,foreL=24,handL=8))]
    b=[(.86,dict(clavR=8,armR=42,foreR=26,handR=14,clavL=-8,armL=-42,foreL=-26,handL=-14)),(.94,dict(clavR=-3,armR=-5,foreR=-4,handR=-8,clavL=3,armL=5,foreL=4,handL=8)),(1.0,dict(clavR=-4,armR=-8,foreR=-6,handR=-12,clavL=4,armL=8,foreL=6,handL=12)),(1.25,dict(clavR=-2,armR=-4,foreR=-3,handR=-5,clavL=2,armL=4,foreL=3,handL=5)),(1.54,dict(clavR=5,armR=30,foreR=16,handR=6,clavL=-5,armL=-30,foreL=-16,handL=-6))]
    c=[(1.54,dict(clavR=-2,armR=-16,foreR=-12,handR=-6,clavL=2,armL=16,foreL=12,handL=6)),(1.74,dict(clavR=0,armR=3,foreR=4,handR=4,clavL=0,armL=-3,foreL=-4,handL=-4)),(1.95,Z(*[q for q in BODY if q[:4] in('clav','armR','armL','fore','hand')]))]
    KB=keyed(bd);f0=clip(segs,w,[a,b,c]);return 1.95,segs,(lambda t,i:add(f0(t,i),KB(t))),dict(snap=.82,hit=REL)
# ================= 맞음 =================
def hit(v):
    """맞는 순간 몸이 밀리고(앞이면 화면 위로, 뒤면 화면 아래로) 날개가 확 벌어졌다가 접히며 되돌아온다"""
    S=v=='S';k=1. if S else .72;kx=1. if S else .4;dy=0. if S else (.075 if v=='F' else -.06);w=[(0,W()),(.05,W((14,16,18),16,-8) if not S else W((-15,-12,-8),-18,14)),(.16,W((-16,-13,-9),-16,16) if not S else W((-10,-7,-4),-8,10)),(.36,W((8,7,6),6,-4)),(.66,W())]
    a=[(0,Z0),(.05,dict(x=-.09*kx,y=-.02+dy,hips=7*k,spine=2*k,chest=5*k,chest2=4*k,neck=5*k,head=8*k+1,clavR=-3,armR=-13,foreR=-14,handR=-14,clavL=3,armL=14,foreL=9,handL=-12,sk=-4*k,halo=-10,hal=(.03,-.01))),
       (.17,dict(x=-.14*kx,y=-.055+dy*.8,hips=6*k,spine=2*k,chest=4*k,chest2=3*k,neck=2*k,head=3*k,clavR=-2,armR=-8,foreR=-6,handR=4,clavL=2,armL=9,foreL=6,handL=4,sk=3*k,halo=7,hal=(-.03,.01))),
       (.38,dict(x=-.05*kx,y=.02,hips=-2*k,spine=-1*k,chest=-1.5*k,chest2=-1*k,neck=-1,head=-2*k,clavR=1,armR=3,foreR=3,handR=4,clavL=-1,armL=-3,foreL=-2,handL=3,sk=2*k,halo=-3,hal=(.01,0))),(.66,{**Z0,'hal':(0,0)})]
    segs=[(0,v,VIS[v])];return .66,segs,clip(segs,w,[a]),{}
# ================= 쓰러짐: 젖혀졌다가 무릎부터 내려앉고, 날개가 땅에 늘어진다 =================
KN=dict(c0=(-7,-10,-15,-10),c1=(-5,-11,-18,-17),c2=(20,-15,-53,-25),c3=(42,-17,-10,10),c4=(45,-11,-54,28),lgL=(80.7,-62.7,-18.2),lgR=(44,-52,-46))   # 한쪽 무릎을 꿇은 다리와 치마: 앞자락은 앞 무릎에 걸리고 뒷자락은 바닥에 눕는다
def kneel(t0):return {n:[[t0,*[.28*x for x in q]],[t0+.15,*q],[t0+.26,*[1.03*x for x in q]],[2.9,*q]] for n,q in KN.items()}
def death(v):
    """젖혀졌다가, 어느 쪽을 보고 있었든 몸을 틀며 한쪽 무릎을 꿇는다"""
    k=1. if v=='S' else .25;SW=.98
    w=[(0,W()),(.10,W((18,22,26),14,-4)),(.46,W((26,32,38),-4,-6)),(.84,W((12,16,20),14,2)),(1.10,W((-24,-14,-4),22,8)),(1.34,W((-52,-36,-20),4,14)),(1.62,W((-62,-41,-22),-10,16)),(2.0,W((-60,-40,-21),-6,16)),(2.9,W((-61,-41,-22),-7,16))]
    a=[(0,{**Z0,'hal':(0,0)}),(.09,dict(x=-.10*k,y=.03,hips=9*k,spine=3*k,chest=6*k,chest2=5*k,neck=6*k,head=10*k+1,clavR=-5,armR=-17,foreR=-16,handR=-16,clavL=5,armL=26,foreL=16,handL=-8,sk=4*k,halo=-14,hal=(.02,.02))),
       (.44,dict(x=-.12*k,y=.10,hips=10*k,spine=4*k,chest=8*k,chest2=6*k,neck=8*k,head=14*k+2,clavR=-7,armR=-24,foreR=-10,handR=10,clavL=7,armL=36,foreL=24,handL=14,sk=7*k,halo=9,hal=(-.02,.04))),
       (.78,dict(x=-.10*k,y=.05,hips=7*k,spine=3*k,chest=5*k,chest2=4*k,neck=4*k,head=6*k,clavR=-4,armR=-12,foreR=14,handR=20,clavL=4,armL=22,foreL=12,handL=6,sk=5*k,halo=4,hal=(-.02,.02))),
       (SW,dict(x=-.06*k,y=-.20,hips=2*k,spine=1*k,chest=1*k,chest2=1*k,neck=2*k,head=3*k,clavR=0,armR=0,foreR=22,handR=22,clavL=0,armL=6,foreL=2,handL=6,sk=2*k,halo=-2,hal=(-.01,.04)))]
    if v=='B':a=[(t,{**d,'foreR':0,'foreL':0}) for t,d in a]
    b=[(SW,dict(x=-.10,y=-.30,hips=10,spine=3,chest=4,chest2=3,neck=-2,head=-3,clavR=-4,armR=-24,foreR=34,handR=-10,sk=-10,halo=-2,hal=(0,.03))),
       (1.13,dict(x=-.14,y=-.93,hips=-1,spine=0,chest=1,chest2=1,neck=-3,head=-6,clavR=-2,armR=-32,foreR=-4,handR=-6,sk=1,halo=-6,hal=(0,.06))),
       (1.24,dict(x=-.14,y=-.96,hips=-9,spine=-4,chest=-6,chest2=-5,neck=-7,head=-13,clavR=0,armR=-26,foreR=-10,handR=-16,sk=9,halo=14,hal=(-.02,-.02))),
       (1.42,dict(x=-.14,y=-.935,hips=-7,spine=-3,chest=-5,chest2=-4,neck=-6,head=-10,clavR=0,armR=-28,foreR=-8,handR=-14,sk=7,halo=22,hal=(-.05,-.10))),
       (1.84,dict(x=-.13,y=-.955,hips=-12,spine=-5,chest=-8,chest2=-6,neck=-7,head=-12,clavR=2,armR=-20,foreR=-6,handR=-14,sk=12,halo=40,hal=(-.12,-.40))),
       (2.2,dict(x=-.13,y=-.965,hips=-13,spine=-5.5,chest=-8.5,chest2=-6.5,neck=-7.5,head=-14,clavR=2,armR=-19,foreR=-6,handR=-14,sk=13,halo=52,hal=(-.17,-.72))),
       (2.9,dict(x=-.13,y=-.97,hips=-13.5,spine=-5.5,chest=-9,chest2=-7,neck=-8,head=-15,clavR=2,armR=-18.5,foreR=-6,handR=-14,sk=13.5,halo=56,hal=(-.18,-.76)))]
    if v=='F':segs=[(0,'F',VIS['F']),(.88,'S',VIS['S']),(SW,'P',VIS['P'])];return 2.9,segs,clip(segs,w,[a,a,b]),dict(bend=kneel(SW))   # 앞에서 볼 때는 반쯤 돌아선 그림을 한 번 거쳐 옆으로 돈다
    segs=[(0,v,VIS[v]),(SW,'P',VIS['P'])];return 2.9,segs,clip(segs,w,[a,b]),dict(bend=kneel(SW))
def all_clips(K):
    out={};meta={}
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(v),{}),walk=(TW,walk(v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=20 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=g(v);c,x=bake(K,dur,segs,fn,base=WB);out[n+v]=c;meta[n+v]=dict(**m,**x)
    return out,meta
