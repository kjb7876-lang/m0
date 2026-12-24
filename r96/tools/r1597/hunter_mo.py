"""핏빛 수호로 추격자 동작. 갑옷만 남은 사냥꾼: 숨 대신 연기가 드나들고, 칼끝을 끌듯 낮게 들고 쫓다가, 한 번에 꿰뚫는다. 망토와 치마 자락은 늘 한 박자 늦다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
from hum import *
HIT=.86;REL=.98
VIS={v:[i+1] for i,v in enumerate(('S','SP','SA','F','FR','FA','B','BR','BA','K','H'))}
Z0={k:0 for k in ['x','y','hips','spine','chest','neck','head','armR','foreR','handR','wpn','armL','foreL','handL','sk']}
F0=dict(footR=(0,0,0,0),footL=(0,0,0,0));N0=dict(pinR=(0,0,0,0),pinL=(0,0,0,0));O0={**Z0,**F0,**N0};E0={**Z0,**F0}
WB=dict(B=dict(footR=(.09,0,0,0),footL=(-.09,0,0,0)))      # 뒷모습은 두 발을 어깨너비로
GRIP=('FA','BA','BR')      # 두 손으로 쥔 원화: 왼손은 늘 칼자루를 따라간다
def grip(H,v,c):
    if v not in GRIP:return c
    _,_,W,P=H.K.solve(v,c);W0,P0=H.base(v);r=zang(W['handR'])-zang(W0['handR']);d=P0['handL'][:2]-P0['handR'][:2];q=P['handR'][:2]+np.array([C_(r)*d[0]-S_(r)*d[1],S_(r)*d[0]+C_(r)*d[1]]);H.chain(v,c,'aL',q-P0['handL'][:2],deg(wrap(r)),1.,W,P);return c
def play(H,segs,parts,extra=None):
    f=clip(H,segs,None,parts,WB,extra);return lambda t,i:grip(H,segs[i][1],f(t,i))
# ================= 서 있기: 5.2초 고리. 빈 갑옷이 연기로 부풀고, 고개가 먹이를 찾아 느리게 기운다 =================
TI=5.2
def idle(H,v):
    def f(t,i):
        a=PI2*t/TI;b=2*a;s=1. if v=='S' else .5
        c=dict(y=-.012+.012*S_(b-1.2),x=.014*S_(a)*(1 if v=='S' else 1.3),hips=.7*S_(a-.2)*s,spine=1.0*S_(b-1.5),chest=1.3*S_(b-1.9)*s+.6*S_(a-.5),neck=-.6*S_(b-2.1),head=2.6*S_(a-1.3)-.9*S_(b-2.3),armR=-1.0*S_(b-2.0)-1.1*S_(a-.8),foreR=-1.2*S_(b-2.5)-1.3*S_(a-1.3),handR=-1.4*S_(b-3.)-1.8*S_(a-1.9),wpn=1.8*S_(a-2.6),armL=1.5*S_(b-2.1)-1.4*S_(a-.9),foreL=2.0*S_(b-2.6)-1.8*S_(a-1.5),handL=4*S_(b-3.1)-3*S_(a-2.1),sk=.6*S_(a-1.))
        return H.legs(v,add(c,WB.get(v,{})))
    return f
# ================= 걷기: 몸을 앞으로 던지며 칼끝을 낮게 끈다 =================
TW,VW=1.16,1.16
def walk9(H,v):
    side=v=='S';A=VW*.86*TW*.6/2 if side else VW*TW*.6/2*.86
    up=dict(cR=.61,cL=-.36,yR=.0,yL=.0) if side else {};w=walk(H,v,TW,A,side,.15 if side else .25,.030 if side else .042,1. if side else 1.5,up);g=1. if v=='F' else -1.
    def f(t,i):
        a=PI2*t/TW;b=2*a;c=w(t,i)
        q=dict(hips=(-6+1.6*S_(b-.9)) if side else 4.2*S_(a-.3),spine=-3 if side else -2.4*S_(a-.3),chest=(-6-1.8*S_(b-1.5)) if side else -5.2*S_(a-.6),neck=2 if side else 0,head=(9+1.8*S_(b-1.9)) if side else 3.4*S_(a-1.),
            armR=(2-11*C_(a-.35)) if side else 8*S_(a-.4),foreR=(4-7*C_(a-1.0)) if side else 7*S_(a-.9),handR=(-4*C_(a-1.6)) if side else 5*S_(a-1.5),wpn=(13-4*C_(a-2.2)) if side else 5*S_(a-2.1),
            armL=(4+17*C_(a-.35)) if side else 11*S_(a-.4),foreL=(9+9*C_(a-1.0)) if side else 10*S_(a-.9),handL=(9*C_(a-1.6)) if side else 9*S_(a-1.5),sk=(-3+2.5*S_(b-1.2)) if side else 2*S_(a-.8))
        return H.legs(v,add(add(c,q),{k:(x[0]*.7,0,0,0) for k,x in WB.get(v,{}).items()}))
    return f
# ================= ① 찌르기: 낮게 웅크려 겨누고, 온몸을 화살처럼 쏘아 꿰뚫는다 =================
def atk1(H,v):
    if v!='S':return slam(H,v,False)
    t1=.30;out=1.30;T=1.80;segs=[(0,'S',VIS['S']),(t1,'SP',VIS['SP']),(.785,'SA',VIS['SA']),(out,'S',VIS['S'])]
    a=[(0,O0),(.12,dict(x=-.03,y=-.05,hips=2,spine=1,chest=3,head=-2,armR=-6,foreR=-4,wpn=3,armL=6,foreL=6)),
       (t1,dict(x=.10,y=-.10,hips=-9,spine=-6,chest=-12,neck=-1,head=2,armR=-16,foreR=8,handR=6,wpn=10,armL=-10,foreL=14,handL=10,sk=-3,footL=(.14,.03,4,0)))]
    r=[(t1,dict(x=-.16,y=.07,hips=8,spine=5,chest=10,neck=1,head=-4,armR=10,foreR=-6,handR=-4,wpn=-6,armL=8,foreL=-10,sk=2,footL=(-.16,.03,4,0),footR=(.10,.0,0,0))),
       (.46,dict(x=-.05,y=-.02,hips=0,spine=0,chest=1,head=0,armR=-4,foreR=2,handR=1,wpn=2,armL=2,foreL=2,sk=0,footL=(0,0,0,0),footR=(0,0,0,0))),
       (.66,dict(x=-.10,y=-.055,hips=-3,spine=-2,chest=-3,neck=2,head=5,armR=-14,foreR=6,handR=4,wpn=6,armL=8,foreL=10,handL=8,sk=1)),
       (.735,dict(x=-.09,y=-.06,hips=-3,spine=-2,chest=-3,neck=2,head=5,armR=-15,foreR=7,handR=4,wpn=6,armL=8,foreL=10,handL=8,sk=1)),
       (.785,dict(x=.10,y=-.01,hips=-1,spine=0,chest=2,neck=0,head=2,armR=16,foreR=26,handR=4,wpn=-20,armL=-14,foreL=-6,sk=4,footL=(.06,.05,6,0)))]
    b=[(.785,dict(x=-.24,y=.02,hips=6,spine=4,chest=8,neck=-1,head=-6,armR=-24,foreR=-2,handR=-2,wpn=-20,sk=4,footL=(-.12,.05,8,0))),
       (.825,dict(x=-.06,y=-.04,hips=0,spine=0,chest=0,neck=0,head=0,armR=-17,foreR=-7,handR=-4,wpn=-12,sk=3,footL=(-.02,.01,2,0))),
       (.86,dict(x=.05,y=-.11,hips=-4,spine=-3,chest=-6,neck=2,head=6,armR=-13,foreR=-4,handR=-7,wpn=-9,sk=-1,footL=(0,0,0,0))),
       (.94,dict(x=.075,y=-.125,hips=-5,spine=-4,chest=-8,neck=2,head=8,armR=-11,foreR=-3,handR=-7,wpn=-10,sk=-2)),
       (1.12,dict(x=.055,y=-.105,hips=-4,spine=-3,chest=-6,neck=2,head=6,armR=-12,foreR=-4,handR=-8,wpn=-11,sk=0)),
       (out,dict(x=-.06,y=.01,hips=3,spine=2,chest=4,neck=0,head=-3,armR=-24,foreR=-18,handR=-10,wpn=-12,sk=2,footL=(-.10,.04,4,0)))]
    c=[(out,dict(x=.12,y=-.08,hips=-6,spine=-3,chest=-6,neck=0,head=2,armR=34,foreR=26,handR=6,wpn=4,armL=10,foreL=14,handL=6,sk=-2,footL=(.12,.02,0,0))),
       (out+.24,dict(x=.02,y=-.035,hips=2,spine=1,chest=2.5,neck=-1,head=-2,armR=-5,foreR=2,handR=-5,wpn=5,armL=1,foreL=1,handL=-4,sk=1,footL=(.04,.05,6,0))),(T,E0)]
    return T,segs,play(H,segs,[a,r,b,c]),dict(snap=.72,hit=HIT)
# ================= ② 내려 베기: 칼을 뒤로 한 바퀴 돌려 머리 위로 치켜들고, 두 손으로 비스듬히 쪼갠다 =================
def slam(H,v,big=True):
    T=2.0 if big else 1.82;out=1.44 if big else 1.32;k=1. if big else .8;t1=.33;S=v=='S';q=1. if S else .4
    if v!='B':
        segs=[(0,v,VIS[v]),(t1,'FR',VIS['FR']),(.77,'FA',VIS['FA']),(out,v,VIS[v])]
        a=[(0,O0),(.12,dict(x=.02*q,y=-.06,hips=-3*q,spine=-2*q,chest=-4*q,head=3*q,armR=8,foreR=5,handR=3,wpn=3,armL=4,foreL=4)),
           (.21,dict(x=-.01*q,y=-.04,hips=1*q,chest=1*q,head=-1*q,armR=-36,foreR=-10,handR=-10,wpn=-6,armL=8,foreL=8,sk=1)),
           (t1,dict(x=.0,y=-.03,hips=3*q,spine=2*q,chest=5*q,neck=-1*q,head=-4*q,armR=-34,foreR=-74,handR=-18,wpn=-16,armL=12,foreL=10,handL=6,sk=2,footL=(.05,.03,4,0) if S else (.14,.02,0,0),footR=(0,0,0,0) if S else (-.10,.02,0,0)))]
        r=[(t1,dict(x=-.03,y=-.05,hips=-2,spine=-2,chest=-4,neck=0,head=3,armR=8,foreR=44,handR=24,wpn=66,armL=-12,foreL=-8,sk=-1,footL=(-.10,.03,0,0),footR=(.10,.02,0,0))),
           (.47,dict(x=-.02,y=.0,hips=1,spine=1,chest=2,head=-2,armR=0,foreR=0,handR=2,wpn=6,armL=2,foreL=2,sk=1,footL=(0,0,0,0),footR=(0,0,0,0))),
           (.66,dict(x=-.05*k,y=.03*k,hips=4*k,spine=3*k,chest=6*k,neck=-1,head=-6,armR=-8,foreR=-10,handR=6,wpn=26,armL=9,foreL=8,handL=8,sk=3,footL=(.02,.07,8,0))),
           (.77,dict(x=.05,y=.01,hips=-5,spine=-3,chest=-6,neck=0,head=2,armR=-6,foreR=-14,handR=14,wpn=54,armL=-8,foreL=-6,sk=-1,footL=(.06,.02,2,0)))]
        b=[(.77,dict(x=-.08,y=.13,hips=9,spine=6,chest=12,neck=-2,head=-11,armR=66,foreR=26,handR=14,wpn=8,sk=5,footL=(-.05,.05,6,0))),
           (.825,dict(x=-.03,y=.085,hips=6,spine=4,chest=8,neck=-1,head=-7,armR=56,foreR=23,handR=16,wpn=12,sk=4)),
           (.86,dict(x=.045,y=-.045,hips=-3,spine=-2,chest=-3,neck=1,head=4,armR=3,foreR=2,handR=6,wpn=10,sk=-2)),
           (.96,dict(x=.055,y=-.062,hips=-4,spine=-3,chest=-5,neck=1,head=6,armR=0,foreR=0,handR=2,wpn=3,sk=-2)),
           (1.16,dict(x=.035,y=-.045,hips=-2,spine=-2,chest=-3,neck=0,head=2,armR=0,foreR=0,handR=1,wpn=1,sk=0)),
           (out,dict(x=-.03,y=.02,hips=3,spine=2,chest=4,neck=-1,head=-4,armR=-14,foreR=-10,handR=2,wpn=4,sk=2,footL=(-.04,.03,4,0)))]
        c=[(out,dict(x=.05*q,y=-.07,hips=-4*q,spine=-2*q,chest=-5*q,neck=0,head=2*q,armR=36,foreR=30,handR=6,wpn=-4,armL=-10,foreL=8,handL=6,sk=-2,footL=(.10,0,0,0),footR=(0,0,0,0) if S else (-.10,0,0,0))),
           (out+.24,dict(x=.0,y=-.03,hips=1.6*q,spine=1*q,chest=2*q,neck=-1*q,head=-2*q,armR=-4,foreR=2,handR=-5,wpn=5,armL=1,foreL=1,handL=-4,sk=1,footL=(.04,.05,6 if S else 0,0),footR=(0,0,0,0) if S else (-.03,0,0,0))),(T,E0)]
    else:
        segs=[(0,'B',VIS['B']),(t1,'BR',VIS['BR']),(.77,'BA',VIS['BA']),(out,'B',VIS['B'])]
        a=[(0,O0),(.12,dict(y=-.06,chest=1.5,head=-1.5,armR=-6,foreR=-5,wpn=-3,armL=-4)),
           (.22,dict(y=-.04,chest=-1,head=1,armR=16,foreR=24,handR=8,wpn=10,armL=-6)),
           (t1,dict(y=-.02,x=.01,hips=-1,chest=-2,head=2,armR=46,foreR=66,handR=14,wpn=14,armL=-10,foreL=-6,footL=(-.12,.02,0,0),footR=(.12,.02,0,0)))]
        r=[(t1,dict(x=.0,y=-.06,hips=1,chest=3,head=-3,armR=-28,foreR=-46,handR=-26,wpn=0,sk=1,footR=(-.10,.02,0,0),footL=(.10,.02,0,0))),
           (.47,dict(x=.01,y=.0,hips=-1,spine=-1,chest=-2,head=2,armR=-2,foreR=-4,handR=-4,wpn=0,sk=-1,footR=(0,0,0,0),footL=(0,0,0,0))),
           (.66,dict(x=-.04*k,y=.035*k,hips=3*k,spine=2*k,chest=5*k,neck=1,head=-4,armR=5,foreR=2,handR=2,wpn=0,sk=2,footR=(.02,.05,6,0))),
           (.77,dict(x=.04,y=.0,hips=-3,spine=-2,chest=-5,head=2,armR=-16,foreR=-30,handR=-24,wpn=0,sk=-1,footR=(.05,.02,2,0)))]
        b=[(.77,dict(x=-.07,y=.12,hips=8,spine=5,chest=11,neck=-2,head=-10,armR=64,foreR=26,handR=14,wpn=10,sk=4,footR=(-.05,.05,6,0))),
           (.825,dict(x=-.03,y=.08,hips=5,spine=3,chest=7,neck=-1,head=-6,armR=54,foreR=23,handR=16,wpn=12,sk=3)),
           (.86,dict(x=.04,y=-.045,hips=-3,spine=-2,chest=-3,neck=1,head=4,armR=3,foreR=2,handR=6,wpn=10,sk=-2)),
           (.96,dict(x=.05,y=-.06,hips=-4,spine=-3,chest=-5,neck=1,head=6,armR=0,foreR=0,handR=2,wpn=3,sk=-2)),
           (1.16,dict(x=.03,y=-.04,hips=-2,spine=-2,chest=-3,neck=0,head=2,armR=0,foreR=0,handR=1,wpn=1,sk=0)),
           (out,dict(x=-.03,y=.02,hips=3,spine=2,chest=4,neck=-1,head=-4,armR=-10,foreR=-8,handR=2,wpn=3,sk=2,footR=(-.04,.03,4,0)))]
        c=[(out,dict(y=-.07,chest=-1,head=1,armR=20,foreR=16,handR=4,wpn=-4,armL=-8,foreL=-4,footL=(-.12,0,0,0),footR=(.12,0,0,0))),(out+.24,dict(y=-.02,chest=1,head=-1,armR=-3,foreR=-2,handR=3,wpn=4,armL=2,foreL=2,footL=(-.04,.05,0,0),footR=(.05,.03,0,0))),(T,E0)]
    return T,segs,play(H,segs,[a,r,b,c]),dict(snap=.72,hit=HIT)
# ================= ③ 사냥의 부름: 연기를 삼키며 몸을 말았다가, 갑옷이 터지듯 활짝 젖혀 울부짖는다 =================
def cast(H,v):
    T=2.30;s1=.925;out=1.66;S=v=='S'
    if S:
        a=[(0,O0),(.18,dict(x=.0,y=-.04,hips=-3,spine=-3,chest=-5,neck=-2,head=-6,armR=4,foreR=8,handR=3,wpn=5,armL=-4,foreL=26,handL=12,sk=-1)),
           (.44,dict(x=.02,y=-.13,hips=-9,spine=-7,chest=-13,neck=-5,head=-15,armR=2,foreR=14,handR=6,wpn=14,armL=-12,foreL=66,handL=30,sk=-2)),
           (.86,dict(x=.02,y=-.155,hips=-10,spine=-8,chest=-15,neck=-6,head=-18,armR=0,foreR=16,handR=8,wpn=16,armL=-14,foreL=74,handL=34,sk=-2)),
           (s1,dict(x=-.02,y=-.06,hips=-3,spine=-2,chest=-3,neck=0,head=0,armR=-6,foreR=4,handR=0,wpn=0,armL=16,foreL=40,handL=10,sk=1))]
        b=[(s1,dict(x=.06,y=-.03,hips=-7,spine=-5,chest=-11,neck=-3,head=-12,armR=14,foreR=14,handR=10,wpn=12,armL=-30,foreL=26,handL=-14,sk=-3)),
           (REL,dict(x=-.01,y=.015,hips=2,spine=2,chest=4,neck=0,head=1,armR=-20,foreR=-8,handR=4,wpn=8,armL=14,foreL=8,handL=12,sk=3)),
           (1.08,dict(x=-.035,y=.02,hips=3,spine=3,chest=5,neck=0,head=2,armR=-28,foreR=-12,handR=6,wpn=10,armL=20,foreL=14,handL=16,sk=3)),
           (1.40,dict(x=-.03,y=.005,hips=2,spine=2,chest=4,neck=0,head=1,armR=-24,foreR=-10,handR=5,wpn=9,armL=16,foreL=11,handL=12,sk=2)),
           (out,dict(x=.02,y=-.05,hips=-4,spine=-3,chest=-6,neck=-1,head=-4,armR=8,foreR=6,handR=4,wpn=4,armL=-20,foreL=-14,handL=-8,sk=-1))]
        c=[(out,dict(x=-.01,y=-.06,hips=2,spine=1,chest=3,neck=0,head=3,armR=-8,foreR=-4,handR=-4,wpn=-4,armL=24,foreL=22,handL=8,sk=1)),(out+.26,dict(x=.01,y=-.03,hips=-1,spine=-1,chest=-2,head=-2,armR=2,foreR=2,handR=2,wpn=3,armL=-2,foreL=4,handL=-3,sk=1)),(T,E0)]
        segs=[(0,'S',VIS['S']),(s1,'H',VIS['H']),(out,'S',VIS['S'])]
    elif v=='F':
        a=[(0,O0),(.18,dict(y=-.05,chest=-1.5,head=2,armR=8,foreR=10,wpn=4,armL=-7,foreL=-12)),(.44,dict(y=-.13,chest=-2,neck=-1,head=3,armR=14,foreR=20,handR=6,wpn=10,armL=-14,foreL=-24,handL=-10,footR=(-.06,0,0,0),footL=(.06,0,0,0))),
           (.86,dict(y=-.16,chest=-2,neck=-1,head=3,armR=16,foreR=24,handR=6,wpn=12,armL=-16,foreL=-28,handL=-12,footR=(-.08,0,0,0),footL=(.08,0,0,0))),(s1,dict(y=-.06,chest=0,neck=0,head=0,armR=-40,foreR=-60,handR=-14,wpn=-14,armL=10,foreL=8,footR=(-.12,.0,0,0),footL=(.14,.0,0,0)))]
        b=[(s1,dict(y=-.06,hips=-1,chest=-4,head=4,armR=10,foreR=40,handR=22,wpn=60,armL=-18,foreL=-12,sk=-1)),(REL,dict(y=.02,hips=1,chest=3,head=-4,armR=-6,foreR=-4,handR=6,wpn=34,armL=8,foreL=8,handL=8,sk=2)),
           (1.08,dict(y=.03,hips=2,chest=4,head=-6,armR=-8,foreR=-6,handR=8,wpn=38,armL=12,foreL=12,handL=12,sk=2)),(1.40,dict(y=.01,hips=1,chest=3,head=-4,armR=-6,foreR=-5,handR=6,wpn=34,armL=9,foreL=9,handL=9,sk=1)),(out,dict(y=-.07,hips=0,chest=-2,head=2,armR=8,foreR=14,handR=12,wpn=40,armL=-12,foreL=-8,sk=0))]
        c=[(out,dict(y=-.08,chest=-1,head=2,armR=-28,foreR=-60,handR=-12,wpn=-10,armL=8,foreL=6,footR=(-.12,0,0,0),footL=(.14,0,0,0))),(out+.26,dict(y=-.025,chest=1,head=-1,armR=3,foreR=4,handR=3,wpn=4,armL=-2,foreL=-2,footR=(-.04,.05,0,0),footL=(.05,.03,0,0))),(T,E0)]
        segs=[(0,'F',VIS['F']),(s1,'FR',VIS['FR']),(out,'F',VIS['F'])]
    else:
        a=[(0,O0),(.18,dict(y=-.05,chest=1.5,head=-2,armR=-8,foreR=-10,wpn=-4,armL=7,foreL=10)),(.44,dict(y=-.13,chest=2,neck=1,head=-3,armR=-14,foreR=-18,handR=2,wpn=22,armL=12,foreL=14,handL=6,footR=(.06,0,0,0),footL=(-.06,0,0,0))),
           (.86,dict(y=-.16,chest=2,neck=1,head=-3,armR=-16,foreR=-20,handR=2,wpn=26,armL=14,foreL=16,handL=8,footR=(.08,0,0,0),footL=(-.08,0,0,0))),(REL,dict(y=.02,chest=-2,neck=0,head=4,armR=34,foreR=22,handR=12,wpn=24,armL=-22,foreL=-16,handL=-14,sk=2,footR=(.10,0,0,0),footL=(-.10,0,0,0))),
           (1.08,dict(y=.025,chest=-3,neck=0,head=6,armR=40,foreR=28,handR=14,wpn=30,armL=-26,foreL=-20,handL=-16,sk=2,footR=(.10,0,0,0),footL=(-.10,0,0,0))),(1.40,dict(y=.005,chest=-2,neck=0,head=4,armR=36,foreR=25,handR=12,wpn=26,armL=-23,foreL=-17,handL=-13,sk=1,footR=(.10,0,0,0),footL=(-.10,0,0,0))),
           (1.72,dict(y=-.06,chest=1,head=-1,armR=8,foreR=6,handR=3,wpn=6,armL=-6,foreL=-4,handL=-3,sk=0,footR=(.08,0,0,0),footL=(-.08,0,0,0))),(1.96,dict(y=-.02,chest=-1,head=1,armR=-3,foreR=-3,wpn=-3,armL=2,foreL=2,footR=(.03,.05,0,0),footL=(-.03,.0,0,0))),(T,E0)]
        segs=[(0,'B',VIS['B'])];b=c=None
    def ex(t,i):   # 삼키는 동안 갑옷이 덜그럭거리고, 울부짖는 동안 온몸이 떨린다
        k=smooth((t-.50)/.2)*(1-smooth((t-.88)/.05));r=smooth((t-REL-.02)/.08)*(1-smooth((t-1.42)/.2));q={}
        q['x']=np.array([(.005*k+.007*r)*S_(t*74)]);q['head']=np.array([(1.2*k+1.6*r)*S_(t*58)]);q['chest']=np.array([(.5*k+.9*r)*S_(t*66+1)]);q['handL']=np.array([(1.4*k+3.*r)*S_(t*52+2)]);q['armR']=np.array([.7*r*S_(t*61+.6)]);return q
    return T,segs,play(H,segs,[p for p in (a,b,c) if p],ex),dict(snap=.90,hit=REL)
# ================= 맞음 =================
def turn(q,n=('armR','foreR','handR','wpn','armL','foreL','handL')):
    """등을 보일 때는 팔이 바깥으로 벌어지는 쪽이 반대다"""
    return q[0],{k:(-x if k in n else x) for k,x in q[1].items()}
def hit(H,v):
    S=v=='S';k=1. if S else .5
    a=[(0,O0),(.05,dict(x=-.06 if S else .03,y=-.02,hips=5*k,spine=4*k,chest=10*k,neck=3*k,head=13*k,armR=-12,foreR=-10,handR=-6,wpn=5 if S else -10,armL=16,foreL=10,handL=-12,sk=-3)),
       (.16,dict(x=-.09 if S else .045,y=-.08,hips=4*k,spine=3*k,chest=5*k,neck=0,head=1,armR=-6,foreR=6,handR=4,wpn=8,armL=9,foreL=14,handL=8,sk=3)),
       (.36,dict(x=-.03 if S else .01,y=-.045,hips=-1.5*k,spine=-1*k,chest=-3*k,neck=-1,head=-5*k,armR=3,foreR=4,handR=2,wpn=-3,armL=-2,foreL=3,handL=3,sk=1)),(.62,E0)]
    if v=='B':a=[a[0],turn(a[1]),turn(a[2]),turn(a[3]),a[4]]
    segs=[(0,v,VIS[v])];return .62,segs,play(H,segs,[a]),{}
# ================= 쓰러짐: 비틀거리다 한 손으로 땅을 짚고 무릎 꿇는다. 버티다가, 연기가 새어 나가고, 투구가 꺾인다 =================
def death(H,v):
    A={'S':'K','F':'K','B':'BA'}[v];S=v=='S';SW=.66;T=2.9;sg=-1 if v=='B' else 1;k=1. if S else .35
    a=[(0,O0),(.08,dict(x=-.07*k,y=-.01,hips=6*k,spine=5*k,chest=12*k,neck=4*k,head=16*k,armR=-18,foreR=-10,handR=-4,wpn=6 if S else -12,armL=24,foreL=12,handL=-8,sk=-3)),
       (.34,dict(x=-.10*k,y=-.06,hips=8*k,spine=5*k,chest=9*k,neck=1,head=4*k,armR=-12,foreR=10,handR=6,wpn=6,armL=18,foreL=22,handL=10,sk=4,footR=(-.06*k if v!='B' else .10,.0,0,0),**(dict(footL=(-.12,0,0,0)) if v=='B' else {}))),
       (.52,dict(x=.0,y=-.14,hips=-2,spine=-2,chest=-6*k,head=-8*k,armR=2 if S else -10*sg,foreR=6 if S else 0,wpn=0,armL=8,foreL=14,sk=1,footL=(.04*k if v!='B' else -.15,.05 if v!='B' else .03,6 if v!='B' else -3,0),**(dict(footR=(.10,0,0,0)) if v=='B' else {}))),
       (SW,dict(x=.10*k,y=-.32 if S else -.18,hips=-14*k,spine=-9*k,chest=-18*k,head=-12*k,armR=8 if S else -20*sg,foreR=4 if S else 0,wpn=26 if S else 2,armL=12,foreL=10,handL=8,sk=-2,footL=(.10*k if v!='B' else -.17,.0,0,0)))]
    if v=='B':a[1:3]=[turn(q) for q in a[1:3]];a[3:]=[turn(q,('armL','foreL','handL')) for q in a[3:]]
    if v=='F':      # 앞을 보다 쓰러질 때도 몸이 비스듬히 돌며 무릎 꿇은 원화(K)로 무너진다. 서서 버티면 쓰러진 것으로 안 읽힌다
        a[3]=(.52,dict(x=-.03,y=-.17,hips=5,spine=4,chest=6,neck=2,head=10,armR=-8,foreR=8,wpn=6,armL=14,foreL=16,sk=2,footL=(.05,.04,6,0)));a[4]=(SW,dict(x=.05,y=-.40,hips=-6,spine=-5,chest=-9,head=-10,armR=6,foreR=6,wpn=22,armL=16,foreL=14,handL=8,sk=-2,footL=(.10,.0,0,0)))
    if v!='B':
        L=lambda w,dx=0,dy=0:dict(pinL=(w,dx,dy,0))
        b=[(SW,dict(x=-.06,y=.20,hips=9,spine=7,chest=12,neck=1,head=10,armR=-6,foreR=6,handR=4,wpn=4,armL=-14,foreL=-10,handL=-10,sk=3,**L(0))),
           (.79,dict(x=.01,y=-.02,hips=-2,spine=-2,chest=-4,neck=0,head=-7,armR=2,foreR=0,handR=0,wpn=0,armL=0,foreL=0,handL=0,sk=-1,**L(1))),
           (1.02,dict(x=.0,y=.010,hips=2,spine=2,chest=4,neck=1,head=8,armR=-2,foreR=0,wpn=0,sk=1,**L(1))),
           (1.34,dict(x=.0,y=-.006,hips=-1,spine=-1,chest=-2,neck=-1,head=-4,armR=1,foreR=1,wpn=0,sk=1,**L(1))),
           (1.56,dict(x=.0,y=.004,hips=1,spine=1,chest=1.5,neck=0,head=0,armR=-1,foreR=0,wpn=0,sk=1,**L(1))),
           (1.92,dict(x=.01,y=-.02,hips=-4,spine=-6,chest=-9,neck=-5,head=-16,armR=5,foreR=2,wpn=2,sk=2,**L(1))),
           (2.2,dict(x=.01,y=-.026,hips=-5,spine=-8,chest=-11,neck=-6,head=-21,armR=7,foreR=3,wpn=3,sk=2,**L(1))),
           (T,dict(x=.01,y=-.027,hips=-5,spine=-8,chest=-11.5,neck=-6,head=-22,armR=7,foreR=3,wpn=3,sk=2,**L(1)))]
    else:
        P=lambda q,dx=0,dy=0:dict(pinR=(q,dx,dy,0))
        b=[(SW,dict(y=.08,chest=5*k,neck=0,head=2,sk=2,armR=16,foreR=10,handR=0,wpn=0,**P(0))),
           (.78,dict(y=-.12,chest=-8*k,neck=-3*k,head=-16*k,sk=-1,armR=0,foreR=0,handR=0,wpn=0,**P(1))),
           (1.02,dict(y=-.10,hips=-1,spine=-1,chest=-9*k,neck=-5*k,head=-24*k,sk=1,wpn=0,**P(1))),(1.32,dict(y=-.27,hips=-3,spine=-3,chest=-20*k,neck=-10*k,head=-46*k,sk=2,wpn=0,**P(1))),(1.50,dict(y=-.255,hips=-3,spine=-3,chest=-18*k,neck=-9*k,head=-42*k,sk=1,wpn=0,**P(1))),
           (1.90,dict(y=-.35,hips=-5,spine=-5,chest=-26*k,neck=-12*k,head=-56*k,sk=3,wpn=0,**P(1))),(2.2,dict(y=-.365,hips=-6,spine=-6,chest=-28*k,neck=-13*k,head=-60*k,sk=3,wpn=0,**P(1))),(T,dict(y=-.37,hips=-6,spine=-6,chest=-28*k,neck=-13*k,head=-61*k,sk=3,wpn=0,**P(1)))]
    segs=[(0,v,VIS[v]),(SW,A,VIS[A])];return T,segs,play(H,segs,[a,b]),{}
def all_clips(K):
    H=Hum(K,dict(F=1,B=-1));out={};meta={}
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(H,v),{}),walk=(TW,walk9(H,v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=slam,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=g(H,v);c,x=bake(K,dur,segs,fn);out[n+v]=c;meta[n+v]=dict(**m,**x)
    return out,meta
