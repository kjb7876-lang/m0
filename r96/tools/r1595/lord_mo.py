"""늪의 뿔악마 군주 동작. 늪에서 막 기어 나온 도살자: 무거운 식칼을 질질 끌다가, 등 뒤까지 치켜들어, 온몸을 던져 찍는다. 뿔에 매달린 얼굴들은 늘 한 박자 늦게 흔들린다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
from hum import *
HIT=.86;REL=.98
VIS=dict(S=[1],SR=[2],SA=[3],SG=[4],F=[5],FR=[6],FA=[7],B=[8],BR=[9],BA=[10],K=[11],H=[12])
WB={}
DOWN=(0,0,72);UP=(0,0,0)      # 진흙: 보는 쪽으로 눕혀 땅속으로 거둔다
Z0={k:0 for k in ['x','y','hips','spine','chest','neck','head','armR','foreR','handR','wpn','armL','foreL','handL','sk']}
F0=dict(footR=(0,0,0,0),footL=(0,0,0,0));N0=dict(gnd=DOWN,pinR=(0,0,0,0),pinL=(0,0,0,0));O0={**Z0,**F0,**N0};E0={**Z0,**F0}
GD=lambda t,i:dict(gnd=DOWN)
def splash(t0,k=1.):
    """튀어 올랐다 무너지는 진흙"""
    g=keyed([(0,dict(gnd=DOWN)),(t0-.02,dict(gnd=DOWN)),(t0+.04,dict(gnd=(0,0,-14*k))),(t0+.12,dict(gnd=(0,0,6))),(t0+.24,dict(gnd=(0,0,30))),(t0+.40,dict(gnd=(0,0,58))),(t0+.54,dict(gnd=DOWN)),(9,dict(gnd=DOWN))]);return lambda t:g(t)
# ================= 서 있기: 5.2초 고리. 갈비가 크게 부풀고, 식칼 끝이 흔들린다 =================
TI=5.2
def idle(H,v):
    def f(t,i):
        a=PI2*t/TI;b=2*a;s=1. if v=='S' else .5
        c=dict(y=-.014+.014*S_(b-1.2),x=.018*S_(a)*(1 if v=='S' else 1.3),hips=.8*S_(a-.2)*s,spine=.8*S_(b-1.5),chest=1.5*S_(b-1.9)*s+.6*S_(a-.5),neck=-.7*S_(b-2.1),head=2.2*S_(a-1.3)-1.0*S_(b-2.3),armR=-1.0*S_(b-2.0)-1.2*S_(a-.8),foreR=-1.4*S_(b-2.5)-1.4*S_(a-1.3),handR=-1.6*S_(b-3.)-2*S_(a-1.9),wpn=1.4*S_(a-2.6),armL=1.6*S_(b-2.1)-1.4*S_(a-.9),foreL=2.2*S_(b-2.6)-1.8*S_(a-1.5),handL=4*S_(b-3.1)-3*S_(a-2.1),sk=.6*S_(a-1.),gnd=DOWN)
        return H.legs(v,c)
    return f
# ================= 걷기: 식칼을 끌며 어깨부터 내민다 =================
TW,VW=1.24,1.08
def walk9(H,v):
    side=v=='S';A=VW*.86*TW*.6/2 if side else VW*TW*.6/2*.86
    up=dict(cR=.23,cL=-.19,yR=.0,yL=.0) if side else {};w=walk(H,v,TW,A,side,.15,.030,1.,up)
    def f(t,i):
        a=PI2*t/TW;b=2*a;c=w(t,i);r=1. if v!='B' else -1.
        q=dict(hips=(-5+1.6*S_(b-.9)) if side else 2.6*S_(a-.3),spine=-2 if side else -1.4*S_(a-.3),chest=(-4.5-1.8*S_(b-1.5)) if side else -2.8*S_(a-.6),neck=1.5 if side else 0,head=(7+1.8*S_(b-1.9)) if side else 1.8*S_(a-1.),
            armR=(1-10*C_(a-.35)) if side else 4*S_(a-.4),foreR=(5-7*C_(a-1.0)) if side else 3*S_(a-.9),handR=(-5*C_(a-1.6)) if side else 3*S_(a-1.5),wpn=(2-4*C_(a-2.2)) if side else 2*S_(a-2.1),
            armL=(6+18*C_(a-.35)) if side else 6*S_(a-.4),foreL=(9+9*C_(a-1.0)) if side else 5*S_(a-.9),handL=(10*C_(a-1.6)) if side else 6*S_(a-1.5),sk=(-3+2.5*S_(b-1.2)) if side else 2*S_(a-.8),gnd=DOWN)
        return H.legs(v,add(c,q))
    return f
# ================= ① 가로 찍기: 어깨 너머로 끌어 올려, 두 손으로 앞을 후려 벤다 =================
def back(out,T,k=1.):
    """앞으로 뻗은 팔을 거두어 제자리로"""
    return [(out,dict(x=.05,y=-.06,hips=-3,spine=-1.5,chest=-3,neck=0,head=1,armR=30*k,foreR=30*k,handR=6,wpn=-6,armL=12,foreL=16,handL=6,sk=-2,footL=(.12,0,0,0))),
            (out+.24,dict(x=.0,y=-.03,hips=2,spine=1,chest=2.5,neck=-1,head=-2,armR=-4,foreR=2,handR=-5,wpn=5,armL=1,foreL=1,handL=-4,sk=1,footL=(.05,.06,6,0))),(T,E0)]
def windup(big=True):
    """S → SR: 식칼이 바닥을 긁고 뒤로 돌아 올라간다"""
    a=[(0,O0|{}),(.12,dict(x=.03,y=-.055,hips=-4,spine=-2,chest=-4,head=3,armR=9,foreR=6,handR=4,wpn=4,armL=4,foreL=4)),
       (.24,dict(x=-.03,y=-.045,hips=2,spine=1,chest=2,head=-2,armR=-22,foreR=-26,handR=-10,wpn=-14,armL=8,foreL=10,sk=1)),
       (.34,dict(x=-.07,y=-.02,hips=5,spine=3,chest=6,neck=-1,head=-6,armR=-50,foreR=-72,handR=-24,wpn=-10,armL=14,foreL=14,handL=8,sk=3,footL=(.03,.05,6,0)))]
    r=[(.34,dict(x=.0,y=-.05,hips=-3,spine=-2,chest=-4,neck=0,head=4,armR=30,foreR=46,handR=26,wpn=18,armL=-10,foreL=-8,sk=-1,footL=(.0,.0,0,0))),
       (.46,dict(x=-.02,y=.0,hips=1,spine=1,chest=2,head=-2,armR=0,foreR=0,handR=2,wpn=4,armL=2,foreL=2,sk=1)),
       (.64,dict(x=-.05,y=.035 if big else .02,hips=4,spine=3,chest=7,neck=-1,head=-7,armR=-9,foreR=-12,handR=-12,wpn=-12,armL=9,foreL=8,handL=8,sk=3,footL=(.02,.09,10,0))),
       (.77,dict(x=.05,y=.02,hips=-6,spine=-3,chest=-7,neck=0,head=2,armR=2,foreR=2,handR=-14,wpn=-18,armL=-6,foreL=-4,sk=-1,footL=(.10,.03,2,0)))]
    return a,r
def atk1(H,v):
    if v!='S':return slam(H,v,False)
    out=1.32;T=1.85;a,r=windup(False);segs=[(0,'S',VIS['S']),(.34,'SR',VIS['SR']),(.77,'SA',VIS['SA']),(out,'S',VIS['S'])]
    b=[(.77,dict(x=-.13,y=.10,hips=15,spine=8,chest=17,neck=-3,head=-14,armR=44,foreR=26,handR=26,wpn=20,sk=5,footL=(-.08,.05,8,0))),
       (.815,dict(x=-.02,y=.03,hips=5,spine=3,chest=6,neck=0,head=-5,armR=20,foreR=12,handR=16,wpn=16,sk=3)),
       (.86,dict(x=.06,y=-.035,hips=-4,spine=-2,chest=-4,neck=1,head=4,armR=-3,foreR=-2,handR=-4,wpn=-5,sk=-2)),
       (.96,dict(x=.075,y=-.05,hips=-6,spine=-3,chest=-7,neck=1,head=6,armR=-9,foreR=-6,handR=-10,wpn=-12,sk=-1)),
       (1.14,dict(x=.055,y=-.035,hips=-4,spine=-2,chest=-4,neck=0,head=2,armR=-6,foreR=-4,handR=-6,wpn=-8,sk=1)),
       (out,dict(x=-.03,y=.03,hips=4,spine=2,chest=5,neck=-1,head=-4,armR=-26,foreR=-18,handR=-6,wpn=-2,sk=2,footL=(-.03,.04,4,0)))]
    return T,segs,clip(H,segs,None,[a,r,b,back(out,T)],WB,GD),dict(snap=.72,hit=HIT)
# ================= ② 땅 찍기: 등 뒤까지 젖혔다가 두 손으로 늪을 쪼갠다 =================
def slam(H,v,big=True):
    T=2.0 if big else 1.82;out=1.46 if big else 1.32;g=splash(.86);k=1. if big else .8
    if v=='S':
        a,r=windup();segs=[(0,'S',VIS['S']),(.34,'SR',VIS['SR']),(.77,'SG',VIS['SG']),(out,'S',VIS['S'])]
        b=[(.77,dict(x=-.12,y=.17,hips=20,spine=10,chest=20,neck=-4,head=-18,armR=58,foreR=26,handR=30,wpn=22,sk=6,footL=(-.06,.07,8,0))),
           (.815,dict(x=-.01,y=.07,hips=8,spine=4,chest=8,neck=-1,head=-7,armR=30,foreR=16,handR=22,wpn=16,sk=5)),
           (.86,dict(x=.045,y=-.045,hips=-2,spine=-1,chest=-2,neck=1,head=6,armR=3,foreR=0,handR=0,wpn=0,sk=-2)),
           (.96,dict(x=.045,y=-.062,hips=-3,spine=-1.5,chest=-3.5,neck=1,head=6,armR=5.5,foreR=1,handR=2,wpn=1,sk=-1)),
           (1.18,dict(x=.02,y=-.03,hips=0,spine=0,chest=0,neck=0,head=-2,armR=1,foreR=0,handR=0,sk=1,wpn=0)),
           (1.30,dict(x=-.03,y=.0,hips=4,spine=2,chest=5,neck=-1,head=-6,armR=3,foreR=2,handR=2,wpn=3,sk=2)),
           (out,dict(x=-.06,y=.09,hips=10,spine=5,chest=10,neck=-2,head=-9,armR=22,foreR=12,handR=14,wpn=8,sk=3))]
        P=[a,r,b,back(out,T)]
    elif v=='F':
        t1=.32;segs=[(0,'F',VIS['F']),(t1,'FR',VIS['FR']),(.77,'FA',VIS['FA']),(out,'F',VIS['F'])]
        a=[(0,E0),(.13,dict(y=-.07,chest=-1.5,head=1.5,armR=6,foreR=6,wpn=3,armL=-4)),(t1,dict(y=-.03,x=.02,hips=1,chest=-3,head=3,armR=-60,foreR=-92,handR=-10,wpn=-10,armL=12,foreL=8,footR=(-.12,.02,0,0),footL=(.18,.02,0,0)))]
        r=[(t1,dict(x=.0,y=-.08,hips=-1,chest=-3,head=3,armR=12,foreR=14,handR=12,wpn=10,armL=-20,foreL=-10,sk=-1,footL=(-.18,.02,0,0),footR=(.12,.02,0,0))),
           (.46,dict(x=-.015,y=.005,hips=1,spine=1,chest=2,head=-2,armR=2,foreR=2,handR=4,wpn=4,armL=2,foreL=2,sk=1,footL=(0,0,0,0),footR=(0,0,0,0))),
           (.66,dict(x=-.035*k,y=.045*k,hips=2,spine=2,chest=5*k,neck=-1,head=-6,armR=-10,foreR=-12,handR=-14,wpn=-12,armL=9,foreL=8,handL=8,sk=2,footR=(0,.05,-6,0))),
           (.77,dict(x=.02,y=-.02,hips=-2,spine=-1,chest=-4,head=2,armR=10,foreR=14,handR=6,wpn=-14,armL=-4,foreL=-2,sk=-1))]
        b=[(.77,dict(x=-.02,y=.18,hips=2,spine=2,chest=6,neck=0,head=-6,armR=-34,foreR=-22,handR=-14,wpn=-24,armL=-18,foreL=-12,sk=2)),
           (.815,dict(x=0,y=.07,hips=0,spine=0,chest=2,neck=0,head=-2,armR=-16,foreR=-12,handR=-4,wpn=-8,armL=2,foreL=2,sk=1)),
           (.86,dict(x=.01,y=-.05,hips=-1,spine=-1,chest=-2,neck=0,head=3,armR=0,foreR=0,handR=0,wpn=0,armL=11,foreL=9,handL=8,sk=-1,pinR=(1,0,0,0))),
           (.97,dict(x=.01,y=-.07,hips=-1,spine=-1,chest=-2,neck=0,head=2,armL=7,foreL=5,handL=-5,sk=0,wpn=0,pinR=(1,0,-.015,0))),
           (1.18,dict(x=0,y=-.03,hips=0,spine=0,chest=0,neck=0,head=0,armL=0,foreL=0,handL=0,sk=0,wpn=0,pinR=(1,0,-.015,0))),
           (out-.10,dict(x=0,y=.03,hips=1,chest=2,head=-2,armR=-7,foreR=-6,handR=2,wpn=0,armL=-6,foreL=-4,pinR=(.4,0,.01,0))),
           (out,dict(x=-.01,y=.12,hips=1,chest=3,head=-3,armR=-16,foreR=-14,handR=-6,wpn=-4,armL=-14,foreL=-10,pinR=(0,0,0,0)))]
        c=[(out,dict(y=-.08,chest=-1,head=2,armR=-10,foreR=14,handR=8,wpn=6,armL=8,foreL=4,footR=(-.14,0,0,0),footL=(.18,0,0,0))),(out+.24,dict(y=-.02,chest=1,head=-1,armR=2,foreR=-3,handR=-3,wpn=-4,armL=-2,foreL=-2,footR=(-.05,.05,0,0),footL=(.06,.03,0,0))),(T,E0)];P=[a,r,b,c]
    else:
        t1=.32;segs=[(0,'B',VIS['B']),(t1,'BR',VIS['BR']),(.77,'BA',VIS['BA']),(out,'B',VIS['B'])]
        a=[(0,E0),(.13,dict(y=-.07,chest=1.5,head=-1.5,armR=-6,foreR=-6,wpn=-3,armL=4)),(t1,dict(y=-.03,x=-.02,hips=-1,chest=3,head=-3,armR=60,foreR=92,handR=10,wpn=10,armL=-10,foreL=-6,footR=(.12,.02,0,0),footL=(-.18,.02,0,0)))]
        r=[(t1,dict(x=.0,y=-.08,hips=1,chest=3,head=-3,armR=-12,foreR=-14,handR=-12,wpn=-10,armL=14,foreL=8,sk=1,footR=(-.12,.02,0,0),footL=(.18,.02,0,0))),
           (.46,dict(x=.015,y=.005,hips=-1,spine=-1,chest=-2,head=2,armR=-2,foreR=-2,handR=-4,wpn=-4,armL=-2,foreL=-2,sk=-1,footR=(0,0,0,0),footL=(0,0,0,0))),
           (.66,dict(x=.035*k,y=.045*k,hips=-2,spine=-2,chest=-5*k,neck=1,head=6,armR=10,foreR=12,handR=14,wpn=12,armL=-8,foreL=-8,handL=-8,sk=-2,footL=(0,.05,6,0))),
           (.77,dict(x=-.02,y=-.02,hips=2,spine=1,chest=4,head=-2,armR=-10,foreR=-14,handR=-6,wpn=14,armL=4,foreL=2,sk=1))]
        b=[(.77,dict(x=-.03,y=.17,hips=3,spine=2,chest=4,neck=0,head=4,armR=34,foreR=22,handR=14,wpn=24,armL=16,foreL=10,sk=-2)),
           (.815,dict(x=0,y=.07,hips=1,spine=1,chest=1,neck=0,head=2,armR=16,foreR=12,handR=4,wpn=8,armL=0,foreL=0,sk=-1)),
           (.86,dict(x=.02,y=-.05,hips=-2,spine=-1,chest=-3,neck=0,head=-3,armR=0,foreR=0,handR=0,wpn=0,armL=-11,foreL=-8,handL=-8,sk=1,pinR=(1,0,0,0))),
           (.97,dict(x=.02,y=-.07,hips=-2,spine=-1,chest=-3,neck=0,head=-2,armL=-7,foreL=-5,handL=5,sk=0,wpn=0,pinR=(1,0,-.015,0))),
           (1.18,dict(x=.01,y=-.03,hips=0,spine=0,chest=0,neck=0,head=0,armL=0,foreL=0,handL=0,sk=0,wpn=0,pinR=(1,0,-.015,0))),
           (out-.10,dict(x=-.01,y=.03,hips=1,chest=1,head=2,armR=7,foreR=6,handR=-2,wpn=0,armL=6,foreL=4,pinR=(.4,0,.01,0))),
           (out,dict(x=-.02,y=.12,hips=2,chest=2,head=3,armR=16,foreR=14,handR=6,wpn=4,armL=14,foreL=10,pinR=(0,0,0,0)))]
        c=[(out,dict(y=-.08,chest=1,head=-2,armR=10,foreR=-14,handR=-8,wpn=-6,armL=-8,foreL=-4,footR=(.14,0,0,0),footL=(-.18,0,0,0))),(out+.24,dict(y=-.02,chest=-1,head=1,armR=-2,foreR=3,handR=3,wpn=4,armL=2,foreL=2,footR=(.05,.05,0,0),footL=(-.06,.03,0,0))),(T,E0)];P=[a,r,b,c]
    return T,segs,clip(H,segs,None,P,WB,(lambda t,i:g(t)) if big else GD),dict(snap=.72,hit=HIT)
# ================= ③ 늪을 부르는 포효: 웅크려 숨을 삼키고, 터지듯 몸을 젖혀 울부짖는다 =================
def cast(H,v):
    T=2.35;s0=.40;out=1.72;g=splash(REL,1.2);S=v=='S'
    if S:
        a=[(0,E0),(.16,dict(x=.02,y=-.05,hips=-4,spine=-3,chest=-6,neck=-2,head=-6,armR=6,foreR=12,handR=4,wpn=4,armL=4,foreL=16,handL=8,sk=-1)),
           (.34,dict(x=.04,y=-.115,hips=-8,spine=-5,chest=-11,neck=-4,head=-12,armR=-4,foreR=2,handR=-6,wpn=-12,armL=10,foreL=40,handL=22,sk=-2)),
           (s0,dict(x=.02,y=-.09,hips=-5,spine=-3,chest=-7,neck=-2,head=-6,armR=-14,foreR=-22,handR=-14,wpn=-20,armL=18,foreL=54,handL=20,sk=-1,footR=(-.03,.02,0,0)))]
        b=[(s0,dict(x=.04,y=-.12,hips=-9,spine=-6,chest=-12,neck=-4,head=-16,armR=28,foreR=44,handR=20,wpn=22,armL=-26,foreL=-44,handL=-26,sk=-2,footR=(.04,.03,0,0))),
           (.52,dict(x=.0,y=.01,hips=2,spine=1,chest=3,neck=1,head=2,armR=-4,foreR=-3,handR=-3,wpn=-6,armL=4,foreL=5,handL=4,sk=2,footR=(0,0,0,0))),
           (.74,dict(x=-.03,y=.03,hips=4,spine=3,chest=7,neck=2,head=10,armR=-10,foreR=-6,handR=-8,wpn=-10,armL=10,foreL=8,handL=8,sk=3)),
           (.90,dict(x=-.035,y=.035,hips=4.5,spine=3,chest=8,neck=2,head=12,armR=-12,foreR=-7,handR=-9,wpn=-12,armL=12,foreL=9,handL=10,sk=3)),
           (REL,dict(x=.045,y=-.06,hips=-6,spine=-4,chest=-9,neck=-3,head=-12,armR=8,foreR=5,handR=8,wpn=12,armL=-9,foreL=-7,handL=-12,sk=-3)),
           (1.12,dict(x=.035,y=-.045,hips=-4,spine=-3,chest=-6,neck=-2,head=-8,armR=4,foreR=2,handR=3,wpn=4,armL=-4,foreL=-3,handL=-4,sk=-1)),
           (1.46,dict(x=.03,y=-.045,hips=-4,spine=-3,chest=-6,neck=-2,head=-7,armR=5,foreR=3,handR=4,wpn=5,armL=-5,foreL=-4,handL=-5,sk=-1)),
           (out,dict(x=.02,y=-.06,hips=-4,spine=-2,chest=-5,neck=-1,head=-6,armR=18,foreR=30,handR=12,wpn=10,armL=-18,foreL=-30,handL=-10,sk=0))]
        c=[(out,dict(x=.03,y=-.06,hips=-4,spine=-2,chest=-5,neck=0,head=1,armR=-16,foreR=-26,handR=-8,wpn=-10,armL=12,foreL=34,handL=8,sk=-2,footL=(.10,0,0,0))),(out+.26,dict(x=0,y=-.03,hips=2,spine=1,chest=2,head=-3,armR=3,foreR=3,handR=2,wpn=4,armL=0,foreL=4,handL=-3,sk=1,footL=(.04,.05,5,0))),(T,E0)]
        segs=[(0,'S',VIS['S']),(s0,'H',VIS['H']),(out,'S',VIS['S'])]
    else:
        A={'F':'FR','B':'BR'}[v];q=1. if v=='F' else -1.
        a=[(0,E0),(.16,dict(y=-.06,chest=-2*q,head=2*q,armR=8*q,foreR=8*q,wpn=4*q,armL=-6*q,foreL=-10*q)),(s0,dict(y=-.08,x=.02*q,hips=q,chest=-3*q,head=3*q,armR=-60*q,foreR=-92*q,handR=-10*q,wpn=-10*q,armL=12*q,foreL=8*q,footR=(-.12*q,.02,0,0),footL=(.18*q,.02,0,0)))]
        b=[(s0,dict(y=-.10,hips=-q,chest=-3*q,head=3*q,armR=12*q,foreR=14*q,handR=12*q,wpn=10*q,armL=-20*q,foreL=-10*q,footL=(-.18*q,.02,0,0),footR=(.12*q,.02,0,0))),
           (.54,dict(y=.01,hips=q,chest=2*q,head=-2*q,armR=2*q,foreR=2*q,handR=4*q,wpn=4*q,armL=4*q,foreL=4*q,footL=(0,0,0,0),footR=(0,0,0,0))),
           (.90,dict(y=.045,hips=2*q,spine=q,chest=4*q,head=-5*q,armR=-10*q,foreR=-9*q,handR=-10*q,wpn=-10*q,armL=14*q,foreL=12*q,handL=10*q,sk=2*q)),
           (REL,dict(y=-.07,hips=-q,spine=0,chest=-3*q,head=4*q,armR=9*q,foreR=8*q,handR=10*q,wpn=12*q,armL=-12*q,foreL=-8*q,handL=-10*q,sk=-2*q)),
           (1.14,dict(y=-.05,hips=0,spine=0,chest=-q,head=q,armR=4*q,foreR=3*q,handR=4*q,wpn=4*q,armL=-6*q,foreL=-3*q,handL=-3*q,sk=0)),
           (1.46,dict(y=-.05,hips=0,spine=0,chest=-q,head=q,armR=5*q,foreR=4*q,handR=5*q,wpn=5*q,armL=-7*q,foreL=-4*q,handL=-4*q,sk=0)),
           (out,dict(y=-.08,hips=0,chest=-2*q,head=2*q,armR=12*q,foreR=14*q,handR=10*q,wpn=8*q,armL=-16*q,foreL=-8*q,sk=0,footL=(-.18*q,.0,0,0),footR=(.12*q,.0,0,0)))]
        c=[(out,dict(y=-.08,chest=-q,head=2*q,armR=-58*q,foreR=-90*q,handR=-10*q,wpn=-8*q,armL=8*q,foreL=6*q,footR=(-.12*q,0,0,0),footL=(.18*q,0,0,0))),(out+.26,dict(y=-.025,chest=q,head=-q,armR=3*q,foreR=4*q,handR=3*q,wpn=4*q,armL=-2*q,foreL=-2*q,footR=(-.04*q,.05,0,0),footL=(.06*q,.03,0,0))),(T,E0)]
        segs=[(0,v,VIS[v]),(s0,A,VIS[A]),(out,v,VIS[v])]
    def ex(t,i):   # 삼키는 동안 어깨가 떨리고, 울부짖는 동안 온몸이 떨린다
        k=smooth((t-.60)/.2)*(1-smooth((t-.92)/.05));r=smooth((t-REL-.04)/.08)*(1-smooth((t-1.42)/.2));q=g(t);q['x']=np.array([(.005*k+.008*r)*S_(t*74)]);q['head']=np.array([(1.0*k+2.2*r)*S_(t*58)]);q['chest']=np.array([.8*r*S_(t*66+1)]);q['handL']=np.array([2.6*r*S_(t*52+2)]);return q
    return T,segs,clip(H,segs,None,[a,b,c],WB,ex),dict(snap=.90,hit=REL)
# ================= 맞음 =================
def turn(q,n=('armR','foreR','handR','wpn','armL','foreL','handL')):
    """등을 보일 때는 팔이 바깥으로 벌어지는 쪽이 반대다"""
    return q[0],{k:(-x if k in n else x) for k,x in q[1].items()}
def hit(H,v):
    S=v=='S';k=1. if S else .5
    a=[(0,O0),(.05,dict(x=-.06 if S else .03,y=-.02,hips=5*k,spine=3*k,chest=10*k,neck=3*k,head=13*k,armR=-12,foreR=-10,handR=-8,wpn=-10,armL=16,foreL=10,handL=-12,sk=-3)),
       (.16,dict(x=-.09 if S else .045,y=-.08,hips=4*k,spine=2*k,chest=5*k,neck=0,head=1,armR=-6,foreR=6,handR=4,wpn=8,armL=9,foreL=14,handL=8,sk=3)),
       (.36,dict(x=-.03 if S else .01,y=-.045,hips=-1.5*k,spine=-1*k,chest=-3*k,neck=-1,head=-5*k,armR=3,foreR=4,handR=2,wpn=-3,armL=-2,foreL=3,handL=3,sk=1)),(.62,E0)]
    if v=='B':a=[a[0],turn(a[1]),turn(a[2]),turn(a[3]),a[4]]
    segs=[(0,v,VIS[v])];return .62,segs,clip(H,segs,None,[a],WB,GD),{}
# ================= 쓰러짐: 비틀거리다 식칼을 짚고 무릎 꿇는다. 버티다가, 고개가 꺾이고, 얼굴들만 흔들린다 =================
def death(H,v):
    A={'S':'K','F':'FA','B':'BA'}[v];S=v=='S';SW=.66;T=2.9;sg=-1 if v=='B' else 1;k=1. if S else .35
    a=[(0,E0),(.08,dict(x=-.07*k,y=-.01,hips=6*k,spine=4*k,chest=12*k,neck=4*k,head=16*k,armR=-18,foreR=-10,handR=-8,wpn=-12,armL=24,foreL=12,handL=-8,sk=-3)),
       (.34,dict(x=-.10*k,y=-.06,hips=8*k,spine=4*k,chest=9*k,neck=1,head=4*k,armR=-12,foreR=10,handR=6,wpn=6,armL=18,foreL=22,handL=10,sk=4,footR=(-.10*k,.0,0,0))),
       (.52,dict(x=-.01*k,y=-.10,hips=0,chest=-2*k,head=-8*k,armR=2 if S else -10*sg,foreR=6 if S else 0,wpn=0,armL=6,foreL=14,sk=1,footL=(.04*k,.05,6,0))),
       (SW,dict(x=.06*k,y=-.20,hips=-8*k,spine=-4*k,chest=-9*k,head=-10*k,armR=8 if S else -20*sg,foreR=4 if S else 0,wpn=-4,armL=4,foreL=8,sk=-2,footL=(.12*k,.0,0,0)))]
    if v=='B':a[1:3]=[turn(q) for q in a[1:3]];a[3:]=[turn(q,('armL','foreL','handL')) for q in a[3:]]
    P=lambda q,dx=0,dy=0:dict(pinR=(q,dx,dy,0))
    if S:
        b=[(SW,dict(x=-.03,y=.10,hips=7,spine=4,chest=7,neck=1,head=8,armR=14,foreR=6,handR=4,armL=-8,foreL=-6,handL=-8,wpn=0,sk=3,**P(0))),
           (.78,dict(x=.01,y=-.03,hips=-3,spine=-2,chest=-4,neck=0,head=-6,armR=0,foreR=0,handR=0,armL=6,foreL=8,handL=8,wpn=0,sk=-1,**P(1))),
           (1.02,dict(x=.0,y=.012,hips=2,spine=1.5,chest=4,neck=1,head=7,armL=-3,foreL=-4,handL=-4,wpn=0,sk=1,**P(1))),
           (1.34,dict(x=.01,y=-.012,hips=-2,spine=-1.5,chest=-3,neck=-2,head=-6,armL=3,foreL=3,handL=4,wpn=0,sk=1,**P(1))),
           (1.52,dict(x=.01,y=-.008,hips=-1.5,spine=-1,chest=-2,neck=-1,head=-3,armL=2,foreL=2,handL=2,wpn=0,sk=1,**P(1))),
           (1.92,dict(x=.02,y=-.03,hips=-6,spine=-5,chest=-11,neck=-6,head=-19,armL=10,foreL=8,handL=8,wpn=0,sk=2,**P(1))),
           (2.2,dict(x=.02,y=-.035,hips=-7,spine=-6,chest=-13,neck=-8,head=-24,armL=12,foreL=9,handL=10,wpn=0,sk=2,**P(1))),
           (T,dict(x=.02,y=-.036,hips=-7,spine=-6,chest=-13.5,neck=-8,head=-25,armL=12,foreL=9,handL=10,wpn=0,sk=2,**P(1)))]
    else:
        b=[(SW,dict(y=.10,chest=5*k,neck=0,head=2,sk=2,armR=-30*sg,foreR=-20*sg,handR=0,armL=6*sg,wpn=0,**P(0))),
           (.78,dict(y=-.06,chest=-3*k,neck=0,head=-5*k,sk=-1,armR=0,foreR=0,handR=0,armL=-6*sg,wpn=0,**P(1))),
           (1.02,dict(y=.0,chest=3*k,neck=1,head=4*k,sk=1,armL=2*sg,wpn=0,**P(1))),(1.30,dict(y=-.17,chest=-5*k,neck=-2*k,head=-10*k,sk=2,armL=-8*sg,wpn=0,**P(1))),(1.46,dict(y=-.155,chest=-4*k,neck=-2*k,head=-7*k,sk=1,armL=-6*sg,wpn=0,**P(1))),
           (1.85,dict(y=-.27,chest=-9*k,neck=-5*k,head=-18*k,sk=3,armL=-16*sg,foreL=-10*sg,wpn=0,**P(1))),(2.2,dict(y=-.285,chest=-10*k,neck=-6*k,head=-21*k,sk=3,armL=-20*sg,foreL=-14*sg,wpn=0,**P(1))),(T,dict(y=-.29,chest=-10*k,neck=-6*k,head=-22*k,sk=3,armL=-21*sg,foreL=-15*sg,wpn=0,**P(1)))]
    segs=[(0,v,VIS[v]),(SW,A,VIS[A])];g=splash(.80,.7);return T,segs,clip(H,segs,None,[a,b],WB,(lambda t,i:g(t)) if not S else GD),{}
def all_clips(K):
    H=Hum(K,dict(F=1,B=-1));out={};meta={}
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(H,v),{}),walk=(TW,walk9(H,v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=slam,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=g(H,v);c,x=bake(K,dur,segs,fn,base=WB or None);out[n+v]=c;meta[n+v]=dict(**m,**x)
    return out,meta
