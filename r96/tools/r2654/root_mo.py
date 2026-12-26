"""뿌리의 문지기 동작. 뿌리로 땅을 딛고 선 무거운 나무 갑옷: 느리게 모으고, 온몸을 실어 내리꽂고, 땅에서 뿌리를 뽑아낸다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/ru2']
from hum import *
HIT=.86;REL=.98
VIS=dict(S=[1,10],SA=[2,10],SG=[3,10],F=[4,10],FA=[5,10],FR=[6,10],B=[7,11],BA=[8,11],BR=[9,11])
WB={}
HALO=dict(S=(-.56,-1.155),F=(-.34,-1.19),B=(-.42,-1.285))      # 쓰러질 때 후광이 구르는 거리와 떨어지는 높이(m)
DOWN=(0,0,72)      # 땅의 뿌리: 보는 쪽으로 눕혀 땅속으로 거둔다
UP=(0,0,0)
Z0={k:0 for k in ['x','y','hips','spine','chest','neck','head','armR','foreR','handR','armL','foreL','handL','sk','halo']}
F0=dict(footR=(0,0,0,0),footL=(0,0,0,0));N0=dict(rtR=UP,rtL=UP,gnd=DOWN,wgR=(0,0,0,0,0),pinR=(0,0,0,0),pinL=(0,0,0,0))
O0={**Z0,**F0,**N0}
def swapLR(d):
    """뒤 원화의 공격 팔은 화면 오른쪽(L): 이름을 바꿔 적는다"""
    return d
# ================= 서 있기: 5초 고리. 숨이 갈비 사이 뿌리로 느리게 드나든다 =================
TI=5.0
def idle(H,v):
    def f(t,i):
        a=PI2*t/TI;b=2*a;s=1. if v=='S' else .5
        c=dict(y=-.012+.012*S_(b-1.2),x=.016*S_(a)*(1 if v=='S' else 1.3),hips=.7*S_(a-.2)*s,spine=.6*S_(b-1.5),chest=1.1*S_(b-1.9)*s+.5*S_(a-.5),neck=-.5*S_(b-2.1),head=1.8*S_(a-1.3)-.8*S_(b-2.3),armR=-1.2*S_(b-2.0)-1.2*S_(a-.8),foreR=-1.6*S_(b-2.5)-1.5*S_(a-1.3),handR=-3*S_(b-3.)-3*S_(a-1.9),armL=1.2*S_(b-2.1)-1.2*S_(a-.9),foreL=1.7*S_(b-2.6)-1.5*S_(a-1.5),handL=3.2*S_(b-3.1)-3*S_(a-2.1),halo=1.2*S_(a-1.7),sk=.6*S_(a-1.),
            rtR=(0,0,6+6*S_(a)),rtL=(0,0,6+6*S_(a+2.2)),gnd=DOWN,wgR=(1.8*S_(b-2.2)+1.2*S_(a),2.2*S_(b-3.0),1.5*S_(b-2.6),0,0))
        import strike;return H.legs(v,add(add(c,strike.ST(v)),WB.get(v,{})))
    return f
# ================= 걷기: 발을 뽑아 무겁게 내딛는다 =================
TW,VW=1.30,1.05
def walk9(H,v):
    side=v=='S';A=VW*.86*TW*.6/2 if side else VW*TW*.6/2*.86
    up=dict(cR=.21,cL=-.20,yR=.0,yL=-.035) if side else {};w=walk(H,v,TW,A,side,.15,.026,1.,up)
    def f(t,i):
        a=PI2*t/TW;b=2*a;c=w(t,i);k=1. if side else .5
        q=dict(hips=(-4.5+1.5*S_(b-.9)) if side else 2.4*S_(a-.3),spine=-1.5 if side else -1.2*S_(a-.3),chest=(-3-1.5*S_(b-1.5)) if side else -2.2*S_(a-.6),neck=1. if side else 0,head=(5.5+1.4*S_(b-1.9)) if side else 1.4*S_(a-1.),
            # 팔은 같은 쪽 다리와 반대로, 무거운 추처럼 늦게 흔들린다
            armR=(4-17*C_(a-.35)) if side else 5*S_(a-.4),foreR=(10-11*C_(a-1.0)) if side else 4*S_(a-.9),handR=(-9*C_(a-1.6)) if side else 5*S_(a-1.5),armL=(6+17*C_(a-.35)) if side else 5*S_(a-.4),foreL=(12+11*C_(a-1.0)) if side else 4*S_(a-.9),handL=(9*C_(a-1.6)) if side else 5*S_(a-1.5),
            halo=2*S_(b-2.),sk=(-3+2.5*S_(b-1.2)) if side else 2*S_(a-.8),rtR=DOWN,rtL=DOWN,gnd=DOWN,wgR=((-3 if side else 0)+3.6*S_(b-1.8),3.4*S_(b-2.7),(8 if side else 3)+3*S_(b-2.2),0,0))
        return H.legs(v,add(add(c,q),WB.get(v,{})))
    return f
W=lambda r=0,m=0,sw=0:dict(wgR=(r,m,sw,0,0))
RD=dict(rtR=DOWN,rtL=DOWN)
# ================= ① 가시 팔 뻗기 =================
def atk1(H,v):
    import strike;return strike.claw(H,WB,VIS) if v=='S' else strike.fb(H,v,WB,VIS,False)
    w=[(0,{**W(),'rtR':UP,'rtL':UP}),(.14,{**W(-5,-4,3),**RD}),(.46,W(15,6,-4)),(.66,W(20,10,-6)),(.76,W(-10,-14,14)),(.80,RD),(.86,W(-14,-10,8)),(.98,dict(rtR=UP,rtL=UP)),(1.22,dict(rtR=UP,rtL=UP)),(1.06,W(-6,2,2)),(1.34,{**W(4,5,0),**RD}),(1.62,{**W(3,-2,-2),'rtR':UP,'rtL':UP}),(1.85,W())]
    if v=='S':
        segs=[(0,'S',VIS['S']),(.72,'SA',VIS['SA']),(1.34,'S',VIS['S'])]
        a=[(0,O0|{}),(.14,dict(x=.02,y=-.045,hips=-3,chest=-2,head=2,armR=6,foreR=6,armL=3)),
           (.44,dict(x=-.10,y=-.03,hips=7,spine=3,chest=8,neck=-3,head=-12,armR=-38,foreR=66,handR=18,armL=22,foreL=18,handL=8,sk=3,halo=5,footL=(.02,.10,10,0))),
           (.64,dict(x=-.135,y=-.05,hips=9,spine=4,chest=11,neck=-4,head=-16,armR=-50,foreR=86,handR=30,armL=28,foreL=24,handL=14,sk=5,halo=8,footL=(.10,.16,14,0))),
           (.72,dict(x=-.02,y=-.05,hips=1,spine=0,chest=0,neck=0,head=-6,armR=-30,foreR=64,handR=10,armL=6,foreL=8,sk=2,halo=2,footL=(.20,.04,4,0)))]
        b=[(.72,dict(x=-.13,y=.07,hips=9,spine=4,chest=10,neck=-3,head=-10,armR=-62,foreR=70,handR=34,sk=4,halo=9,footL=(-.10,.05,8,0))),
           (.79,dict(x=.0,y=.0,hips=0,spine=0,chest=0,neck=0,head=-2,armR=-20,foreR=18,handR=20,sk=2,halo=2)),
           (.86,dict(x=.085,y=-.035,hips=-4,spine=-2,chest=-4,neck=1,head=4,armR=3,foreR=-1,handR=-7,sk=-2,halo=-4)),
           (.98,dict(x=.075,y=-.03,hips=-3,spine=-1.5,chest=-3,neck=1,head=2,armR=2,foreR=1,handR=5,sk=-1,halo=-1)),
           (1.16,dict(x=.05,y=-.02,hips=-1,spine=0,chest=0,neck=0,head=-1,armR=-3,foreR=3,handR=-3,sk=1,halo=1)),
           (1.34,dict(x=-.06,y=.05,hips=6,spine=3,chest=6,neck=-2,head=-6,armR=-52,foreR=40,handR=10,sk=3,halo=5))]
        c=[(1.34,dict(x=.05,y=-.05,hips=-2,spine=-1,chest=-2,neck=0,head=0,armR=-10,foreR=30,handR=6,armL=8,foreL=10,handL=4,sk=-2,halo=-1,footL=(.14,.0,0,0))),
           (1.56,dict(x=.0,y=-.03,hips=2,spine=1,chest=2,neck=-1,head=-2,armR=3,foreR=6,handR=-4,armL=1,foreL=0,handL=-3,sk=1,halo=1,footL=(.05,.06,6,0))),(1.85,{**Z0,**F0})]
        return 1.85,segs,clip(H,segs,w,[a,b,c],WB),dict(snap=.70,hit=HIT)
    return slam(H,v,False)
# ================= ② 땅 내려치기 =================
def slam(H,v,big=True):
    import strike;return strike.slam(H,WB,VIS) if v=='S' else strike.fb(H,v,WB,VIS,True)
    """팔을 머리 위로 치켜들었다가 온몸을 실어 내리꽂는다. big: 땅에서 뿌리가 솟는다"""
    T=1.95 if big else 1.80;out=1.42 if big else 1.32;g=[(0,DOWN),(.80,DOWN),(.90,(0,0,-10)),(1.0,(0,0,4)),(1.10,UP),(out-.10,UP),(out,(0,0,60)),(T,DOWN)] if big else [(0,DOWN),(.82,DOWN),(.92,(0,0,30)),(1.08,(0,0,34)),(out-.12,DOWN),(T,DOWN)]
    w=[(0,{**W(),'rtR':UP,'rtL':UP}),(.14,{**W(-5,-4,3),**RD}),(.46,W(13,8,-6)),(.68,W(18,13,-10)),(.78,W(-12,-18,16)),(.80,RD),(.87,{**W(-20,-12,10)}),(1.0,dict(rtR=UP,rtL=UP)),(out-.12,dict(rtR=UP,rtL=UP)),(1.10,W(-8,4,2)),(out,{**W(4,5,0),**RD}),(out+.28,{**W(4,-2,-2),'rtR':UP,'rtL':UP}),(T,W())]
    k=1. if big else .8
    if v=='S':
        segs=[(0,'S',VIS['S']),(.74,'SG',VIS['SG']),(out,'S',VIS['S'])]
        a=[(0,{**Z0,**F0}),(.14,dict(x=.02,y=-.06,hips=-4,spine=-2,chest=-3,head=3,armR=8,foreR=4,armL=4,foreL=4)),
           (.46,dict(x=-.08,y=.0,hips=6,spine=4,chest=9,neck=-2,head=-8,armR=-104,foreR=-26,handR=-12,armL=20,foreL=16,handL=8,sk=3,halo=5,footL=(.0,.06,8,0))),
           (.66,dict(x=-.10,y=.025,hips=8,spine=5,chest=12,neck=-3,head=-13,armR=-132,foreR=-42,handR=-22,armL=30,foreL=24,handL=14,sk=5,halo=8,footL=(.08,.17,14,0),footR=(0,.0,-8,0))),
           (.74,dict(x=.0,y=.0,hips=1,spine=1,chest=2,neck=0,head=-5,armR=-168,foreR=-24,handR=-10,armL=10,foreL=10,sk=1,halo=2,footL=(.20,.05,4,0)))]
        b=[(.74,dict(x=-.10,y=.16,hips=17,spine=7,chest=14,neck=-4,head=-14,armR=92,foreR=26,handR=20,sk=6,halo=12,footL=(-.06,.06,8,0))),
           (.80,dict(x=.0,y=.06,hips=7,spine=3,chest=5,neck=-1,head=-6,armR=50,foreR=24,handR=26,sk=5,halo=6)),
           (.86,dict(x=.045,y=-.045,hips=-3,spine=-2,chest=-3,neck=1,head=5,armR=0,foreR=0,handR=0,sk=-2,halo=-5,pinR=(1,0,0,0))),
           (.96,dict(x=.05,y=-.06,hips=-4,spine=-2,chest=-4,neck=1,head=4,pinR=(1,0,0,0),sk=-1,halo=-2)),
           (1.20,dict(x=.02,y=-.02,hips=0,spine=0,chest=0,neck=0,head=-1,pinR=(1,0,0,0),sk=1,halo=1)),
           (out-.08,dict(x=-.02,y=.03,hips=4,spine=2,chest=4,neck=-1,head=-5,armR=10,foreR=6,handR=10,pinR=(.3,0,.02,0),sk=2,halo=3)),
           (out,dict(x=-.05,y=.09,hips=9,spine=4,chest=8,neck=-2,head=-8,armR=18,foreR=14,handR=16,pinR=(0,0,0,0),sk=3,halo=5))]
        c=[(out,dict(x=.03,y=-.07,hips=-3,spine=-1,chest=-3,neck=0,head=1,armR=34,foreR=24,handR=6,armL=8,foreL=10,sk=-2,halo=-1,footL=(.14,0,0,0))),
           (out+.24,dict(x=-.01,y=-.03,hips=2,spine=1,chest=2,neck=-1,head=-2,armR=-2,foreR=8,handR=-5,armL=1,foreL=0,sk=1,halo=1,footL=(.05,.06,6,0))),(T,{**Z0,**F0})]
        P=[a,b,c]
    elif v=='F':
        t1=.32;segs=[(0,'F',VIS['F']),(t1,'FR',VIS['FR']),(.77,'FA',VIS['FA']),(out,'F',VIS['F'])]
        a=[(0,{**Z0,**F0}),(.14,dict(y=-.07,chest=-1,head=1,armR=5,foreR=5,armL=-4)),(t1,dict(y=-.03,x=.02,hips=1,chest=-2,head=2,armR=-34,foreR=-22,handR=-8,armL=10,foreL=6,halo=2))]
        r=[(t1,dict(x=.0,y=-.07,hips=-1,chest=-2,head=2,armR=52,foreR=52,handR=30,armL=-20,foreL=-8,sk=-1,halo=-2,footL=(-.10,.03,0,0),footR=(.06,.02,0,0))),
           (.50,dict(x=-.02,y=.015,hips=1,spine=1,chest=3,head=-3,armR=6,foreR=10,handR=8,armL=2,foreL=2,sk=1,halo=2)),
           (.68,dict(x=-.035*k,y=.04*k,hips=2,spine=2,chest=5*k,neck=-1,head=-6,armR=4,foreR=2,handR=-10,armL=6,foreL=6,handL=6,sk=2,halo=5,footR=(0,.05,-6,0))),
           (.77,dict(x=.02,y=-.03,hips=-2,spine=-1,chest=-4,head=2,armR=10,foreR=20,handR=24,armL=0,foreL=0,sk=-1,halo=0))]
        b=[(.77,dict(x=-.02,y=.17,hips=2,spine=2,chest=5,neck=0,head=-5,armR=-78,foreR=-66,handR=-26,armL=-16,foreL=-10,sk=2,halo=5)),
           (.82,dict(x=0,y=.05,hips=0,spine=0,chest=1,neck=0,head=-1,armR=-26,foreR=-24,handR=4,armL=2,foreL=2,sk=1,halo=1)),
           (.87,dict(x=.01,y=-.05,hips=-1,spine=-1,chest=-2,neck=0,head=2,armR=0,foreR=0,handR=0,armL=9,foreL=7,handL=6,sk=-1,halo=-3,pinR=(1,0,0,0))),
           (.98,dict(x=.01,y=-.06,hips=-1,spine=-1,chest=-2,neck=0,head=1,armL=6,foreL=4,handL=-4,sk=0,halo=-1,pinR=(1,0,0,0))),
           (1.18,dict(x=0,y=-.02,hips=0,spine=0,chest=0,neck=0,head=0,armL=0,foreL=0,handL=0,sk=0,halo=1,pinR=(1,0,0,0))),
           (out-.08,dict(x=0,y=.04,hips=1,chest=2,head=-2,armR=-8,foreR=-6,handR=4,armL=-6,foreL=-4,pinR=(.3,0,.02,0),halo=2)),
           (out,dict(x=-.01,y=.13,hips=1,chest=3,head=-3,armR=-14,foreR=-12,handR=8,armL=-14,foreL=-10,pinR=(0,0,0,0),halo=3))]
        c=[(out,dict(y=-.08,chest=-1,head=2,armR=-12,foreR=6,handR=6,armL=8,foreL=4,halo=-1)),(out+.24,dict(y=-.02,chest=1,head=-1,armR=2,foreR=-3,handR=-3,armL=-2,foreL=-2,halo=1)),(T,{**Z0,**F0})]
        P=[a,r,b,c]
    else:
        t1=.32;segs=[(0,'B',VIS['B']),(t1,'BR',VIS['BR']),(.77,'BA',VIS['BA']),(out,'B',VIS['B'])]
        a=[(0,{**Z0,**F0}),(.14,dict(y=-.07,chest=1,head=-1,armL=-5,foreL=-5,armR=4)),(t1,dict(y=-.03,x=-.02,hips=-1,chest=2,head=-2,armL=34,foreL=22,handL=8,armR=-6,halo=-2))]
        r=[(t1,dict(x=.0,y=-.07,hips=1,chest=2,head=-2,armL=-58,foreL=-46,handL=-24,sk=1,halo=2)),
           (.50,dict(x=.02,y=.015,hips=-1,spine=-1,chest=-3,head=3,armL=-6,foreL=-8,handL=-6,sk=-1,halo=-2)),
           (.68,dict(x=-.035*k,y=.04*k,hips=2,spine=2,chest=5*k,neck=1,head=5,armL=12,foreL=14,handL=16,sk=-2,halo=5,footL=(0,.05,6,0))),
           (.77,dict(x=.03,y=-.03,hips=-3,spine=-2,chest=-4,head=-2,armL=-10,foreL=-18,handL=-20,sk=1,halo=0))]
        b=[(.77,dict(x=-.08,y=.16,hips=10,spine=5,chest=10,neck=0,head=4,armL=84,foreL=56,handL=30,armR=8,sk=3,halo=8)),
           (.82,dict(x=0,y=.05,hips=4,spine=2,chest=3,neck=0,head=1,armL=34,foreL=26,handL=6,sk=2,halo=3)),
           (.87,dict(x=.03,y=-.05,hips=-3,spine=-1,chest=-3,neck=0,head=-3,armL=0,foreL=0,handL=0,armR=-8,sk=-2,halo=-4,pinL=(1,0,0,0))),
           (.98,dict(x=.03,y=-.06,hips=-3,spine=-1,chest=-3,neck=0,head=-2,armR=-5,sk=-1,halo=-1,pinL=(1,0,0,0))),
           (1.18,dict(x=.01,y=-.02,hips=0,spine=0,chest=0,neck=0,head=0,armR=0,sk=0,halo=1,pinL=(1,0,0,0))),
           (out-.08,dict(x=-.02,y=.04,hips=3,chest=3,head=2,armL=8,foreL=6,handL=-4,pinL=(.3,0,.02,0),halo=2)),
           (out,dict(x=-.04,y=.12,hips=7,chest=6,head=3,armL=16,foreL=12,handL=-8,pinL=(0,0,0,0),halo=3))]
        c=[(out,dict(y=-.08,chest=1,head=-2,armL=22,foreL=-6,handL=-6,halo=1)),(out+.24,dict(y=-.02,chest=-1,head=1,armL=-2,foreL=3,handL=3,halo=-1)),(T,{**Z0,**F0})]
        P=[a,r,b,c]
    G=keyed([(t,dict(gnd=q)) for t,q in g]);return T,segs,clip(H,segs,w,P,WB,lambda t,i:G(t)),dict(snap=.72,hit=HIT)
# ================= ③ 뿌리 부르기: 팔을 땅에 박고, 온몸으로 짜내어, 뽑아 올린다 =================
def cast(H,v):
    import strike;return strike.cast(H,v,WB,VIS)
    A={'S':'SG','F':'FA','B':'BA'}[v];T=2.10;s0=.42;out=1.60;ar,al=('R','L') if v!='B' else ('L','R');sg=1 if v!='B' else -1;S=v=='S'
    w=[(0,{**W(),'rtR':UP,'rtL':UP}),(.16,{**W(-4,-4,3),**RD}),(.42,W(12,6,-4)),(.56,W(-16,-10,10)),(.82,W(-24,-8,14)),(.92,W(-26,-4,14)),(1.0,W(17,20,-10)),(1.22,W(15,5,-8)),(out,{**W(6,2,0),**RD}),(1.86,{**W(1,-2,-2),'rtR':UP,'rtL':UP}),(T,W())]
    a=[(0,{**Z0,**F0}),(.14,dict(y=-.04,x=-.02 if S else 0,hips=3 if S else 0,chest=3 if S else 1,head=-3 if S else 0,**{'arm'+ar:-18 if S else -8*sg,'fore'+ar:30 if S else -10*sg})),(s0,dict(x=.0,y=-.08,hips=-4 if S else 0,spine=-2 if S else 0,chest=-5 if S else -1,head=2,sk=-1,halo=-2,footL=(.14,.03,4,0) if S else (0,0,0,0),**{'arm'+ar:-6 if S else -16*sg,'fore'+ar:52 if S else -8*sg,'hand'+ar:14*sg}))]
    pin={'pin'+ar:(1,0,0,0)}
    up={'arm'+ar:(66 if S else -52*sg),'fore'+ar:(30 if S else -44*sg),'hand'+ar:(18 if S else -14*sg)}
    b=[(s0,dict(x=-.06*S,y=.10,hips=10*S,spine=4*S,chest=8 if S else 2,neck=0,head=-6 if S else -2,sk=3,halo=5,**up,**{'pin'+ar:(0,0,0,0)})),
       (.56,dict(x=.03*S,y=-.04,hips=-2*S,spine=-1,chest=-2,neck=0,head=3,sk=-1,halo=-3,**{'arm'+ar:0,'fore'+ar:0,'hand'+ar:0},**pin)),
       (.82,dict(x=.045*S,y=-.085,hips=-5*S,spine=-3*S,chest=-6 if S else -3,neck=1,head=8 if S else 4,sk=-2,halo=-6,**pin)),
       (.92,dict(x=.05*S,y=-.10,hips=-6*S,spine=-3*S,chest=-7 if S else -3,neck=1,head=9 if S else 5,sk=-2,halo=-7,**pin)),
       (1.0,dict(x=-.03*S,y=.05,hips=7*S,spine=4*S,chest=9 if S else 4,neck=-3,head=-16 if S else -6,sk=4,halo=12,**{'pin'+ar:(1,0,.03,0)})),
       (1.20,dict(x=-.02*S,y=.03,hips=5*S,spine=3*S,chest=7 if S else 3,neck=-2,head=-12 if S else -4,sk=2,halo=5,**{'pin'+ar:(1,0,.01,0)})),
       (out-.10,dict(x=0,y=.02,hips=3*S,spine=2*S,chest=4 if S else 2,neck=-1,head=-6 if S else -2,sk=2,halo=3,**{'arm'+ar:(6 if S else -6*sg),'fore'+ar:(4 if S else -4*sg),'pin'+ar:(.4,0,.02,0)})),
       (out,dict(x=-.04*S,y=.09,hips=8*S,spine=4*S,chest=7 if S else 3,neck=-1,head=-8 if S else -3,sk=3,halo=4,**{'arm'+ar:(18 if S else -14*sg),'fore'+ar:(14 if S else -12*sg),'hand'+ar:(14 if S else -8*sg),'pin'+ar:(0,0,0,0)}))]
    c=[(out,dict(x=.03*S,y=-.07,hips=-3*S,chest=-3 if S else -1,head=1,sk=-2,halo=-1,footL=(.14,0,0,0) if S else (0,0,0,0),**{'arm'+ar:(34 if S else -12*sg),'fore'+ar:(24 if S else 6*sg),'hand'+ar:6*sg})),
       (1.84,dict(x=0,y=-.03,hips=2*S,chest=2 if S else 1,head=-2 if S else -1,sk=1,halo=1,footL=(.05,.06,6,0) if S else (0,0,0,0),**{'arm'+ar:(-2 if S else 2*sg),'fore'+ar:(8 if S else -3*sg),'hand'+ar:(-5 if S else -3*sg)})),(T,{**Z0,**F0})]
    G=keyed([(0,dict(gnd=DOWN)),(.54,dict(gnd=DOWN)),(.62,dict(gnd=(0,0,48))),(.72,dict(gnd=(0,0,56))),(.82,dict(gnd=(0,0,46))),(.92,dict(gnd=(0,0,54))),(1.0,dict(gnd=(0,0,-12))),(1.12,dict(gnd=(0,0,4))),(1.24,dict(gnd=UP)),(out-.14,dict(gnd=UP)),(out,dict(gnd=(0,0,62))),(T,dict(gnd=DOWN))])
    def ex(t,i):   # 짜내는 동안 온몸이 떨린다
        k=smooth((t-.60)/.2)*(1-smooth((t-.93)/.05));q=G(t);q['x']=np.array([.007*k*S_(t*78)]);q['head']=np.array([1.3*k*S_(t*61)]);return q
    segs=[(0,v,VIS[v]),(s0,A,VIS[A]),(out,v,VIS[v])];return T,segs,clip(H,segs,w,[a,b,c],WB,ex),dict(snap=.90,hit=REL)
# ================= 맞음 =================
def hit(H,v):
    import strike;return strike.hit(H,v,WB,VIS)
    S=v=='S';k=1. if S else .5;w=[(0,W()),(.05,W(12,14,-10)),(.17,W(-10,-10,8)),(.38,W(5,5,-3)),(.62,W())]
    a=[(0,O0),(.05,dict(x=-.055 if S else .03,y=-.02,hips=5*k,spine=3*k,chest=9*k,neck=3*k,head=11*k,armR=-14,foreR=-10,handR=-14,armL=14,foreL=8,handL=-12,sk=-3,halo=-9)),
       (.16,dict(x=-.085 if S else .045,y=-.075,hips=4*k,spine=2*k,chest=5*k,neck=0,head=1,armR=-6,foreR=10,handR=8,armL=8,foreL=12,handL=8,sk=3,halo=6)),
       (.36,dict(x=-.03 if S else .01,y=-.045,hips=-1.5*k,spine=-1*k,chest=-3*k,neck=-1,head=-4*k,armR=4,foreR=6,handR=4,armL=-2,foreL=3,handL=3,sk=1,halo=-2)),(.62,{**Z0,**F0})]
    segs=[(0,v,VIS[v])];return .62,segs,clip(H,segs,w,[a],WB,lambda t,i:dict(rtR=UP,rtL=UP,gnd=DOWN)),{}
# ================= 쓰러짐: 비틀거리다 팔을 땅에 박고 버티지만, 무릎이 꺾이고, 뿌리가 그 몸을 되감는다 =================
def death(H,v):
    A={'S':'SG','F':'FA','B':'BA'}[v];S=v=='S';SW=.62;T=2.9;ar=('L' if v=='B' else 'R');sg=-1 if v=='B' else 1;k=1. if S else .35
    w=[(0,{**W(),'rtR':UP,'rtL':UP}),(.10,{**W(13,14,-8),**RD}),(.40,W(16,-4,-4)),(.62,W(6,10,4)),(.86,W(-20,14,8)),(1.12,W(-32+6*S,-6,14)),(1.44,W(-42+12*S,8,18)),(1.9,W(-52+18*S,-8,20)),(2.4,W(-54+18*S,-6,20)),(T,W(-54+18*S,-6,20))]
    a=[(0,{**Z0,**F0}),(.08,dict(x=-.07*k,y=-.01,hips=6*k,spine=4*k,chest=11*k,neck=4*k,head=14*k,armR=-20,foreR=-10,handR=-14,armL=22,foreL=10,handL=-8,sk=-3,halo=-12)),
       (.34,dict(x=-.10*k,y=-.05,hips=8*k,spine=4*k,chest=9*k,neck=1,head=4*k,armR=-14,foreR=18,handR=10,armL=16,foreL=20,handL=10,sk=4,halo=8,footR=(-.10*k,.0,0,0))),
       (.52,dict(x=-.02*k,y=-.07,hips=1*k,chest=0,head=-6*k,armR=4 if S else -10*sg,foreR=26 if S else 0,armL=6,foreL=14,sk=1,halo=2,footL=(.06*k,.07,6,0))),
       (SW,dict(x=.06*k,y=-.13,hips=-6*k,spine=-3*k,chest=-7*k,head=-8*k,armR=18 if S else -20*sg,foreR=34 if S else 0,armL=2,foreL=10,sk=-2,halo=-3,footL=(.16*k,.0,0,0)))]
    P=lambda q,dx=0,dy=0:{'pin'+ar:(q,dx,dy,0)}
    b=[(SW,dict(x=-.04*S,y=.06,hips=6*S,spine=3*S,chest=5*k,neck=0,head=2,sk=2,halo=4,**{'arm'+ar:(34 if S else -30*sg),'fore'+ar:(20 if S else -20*sg),'hand'+ar:0},**P(0))),
       (.76,dict(x=.03*S,y=-.06,hips=-2*S,spine=-1*S,chest=-3*k,neck=0,head=-5*k,sk=-1,halo=-5,**{'arm'+ar:0,'fore'+ar:0,'hand'+ar:0},**P(1))),
       (1.02,dict(x=.02*S,y=.0,hips=2*S,spine=1*S,chest=3*k,neck=1,head=4*k,sk=1,halo=6,**P(1))),
       (1.30,dict(x=.05*S,y=-.17,hips=-4*S,spine=-2*S,chest=-5*k,neck=-2*k,head=-10*k,sk=2,halo=14,**P(1))),
       (1.46,dict(x=.05*S,y=-.155,hips=-3*S,spine=-2*S,chest=-4*k,neck=-2*k,head=-7*k,sk=1,halo=10,**P(1))),
       (1.85,dict(x=.06*S,y=-.27,hips=-7*S,spine=-4*S,chest=-9*k,neck=-5*k,head=-18*k,sk=3,halo=30,**P(1))),
       (2.2,dict(x=.06*S,y=-.285,hips=-8*S,spine=-4.5*S,chest=-10*k,neck=-6*k,head=-21*k,sk=3,halo=38,**P(1))),
       (T,dict(x=.06*S,y=-.29,hips=-8*S,spine=-4.5*S,chest=-10*k,neck=-6*k,head=-22*k,sk=3,halo=40,**P(1)))]
    G=keyed([(0,dict(gnd=DOWN)),(1.28,dict(gnd=DOWN)),(1.52,dict(gnd=(0,0,20))),(1.9,dict(gnd=(0,0,6))),(2.3,dict(gnd=UP)),(T,dict(gnd=UP))])
    def fall(t):
        """후광이 먼저 떨어진다: 머리에서 벗겨져 등 뒤로 떨어지고, 한 번 튀고, 조금 굴러 멈춘다. 몸이 재가 될 때 허공에 남지 않는다"""
        t0,t1=1.50,1.94;X_,D_=HALO[v];u=min(1.,max(0.,(t-t0)/(t1-t0)));b=max(0.,1-((t-t1-.09)/.09)**2)*.075 if t1<t<t1+.18 else 0.;r=min(1.,max(0.,(t-t0)/.95));r=1-(1-r)**2;return dict(hal=(X_*r,D_*u*u+b,0),halo=(26*r,))
    segs=[(0,v,VIS[v]),(SW,A,VIS[A])];return T,segs,clip(H,segs,w,[a,b],WB,lambda t,i:add(G(t),fall(t))),{}
def with_L(fn,back=None):
    """왼쪽(뿌리) 날개를 따로 적지 않은 동작에서는 흰 날개를 따라 움직인다(더 뻣뻣하게). back=(시작,끝): 옆에서 때릴 때 몸이 앞으로 쏠리면서 날개가 등 뒤로 젖혀져 영웅과 손을 가리지 않는다"""
    q=lambda u:(lambda x:x*x*(3-2*x))(min(1.,max(0.,u)))
    def f(t,i):
        c=fn(t,i)
        if 'wgL' not in c:c['wgL']=np.r_[np.ravel(c.get('wgR',np.zeros(5))),np.zeros(5)][:5]*[.55,.5,.6,0,0]
        if back:k=q((t-back[0])/.12)*(1-q((t-back[1])/.34));c['wgL']=c['wgL']+np.array([6*k,4*k,132*k,0,0])
        return c
    return f
def all_clips(K):
    H=Hum(K,dict(F=1,B=-1));out={};meta={};bake0=globals()['bake'];bake=lambda K,d,s,fn,back=None,**k:bake0(K,d,s,with_L(fn,back),**k)
    import os,pickle
    c9='/tmp/ru2/old_clips.pkl'
    redo=[x for x in os.environ.get('REDO','').split(',') if x];fast=os.environ.get('FAST') and os.path.exists(c9)
    if fast:out,meta=pickle.load(open(c9,'rb'))
    if redo or not fast:
        for v in 'SFB':
            for n,(dur,fn,m) in dict(idle=(TI,idle(H,v),{}),walk=(TW,walk9(H,v),dict(speed=VW))).items():
                if redo and n+v not in redo:continue
                c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
            for n,g in dict(atk1=atk1,atk2=slam,cast=cast,hit=hit,**({} if 1 else dict(death=death))).items():
                if redo and n+v not in redo:continue
                dur,segs,fn,m=g(H,v);c,x=bake(K,dur,segs,fn,base=WB or None,back=(.71,1.30) if v=='S' and n in('atk1','atk2') else None);out[n+v]=c;meta[n+v]=dict(m,**x)
        pickle.dump((out,meta),open(c9,'wb'))
    if os.environ.get('POSE'):   # 자세 시험: 한 자세를 .1초씩
        import pose as PZ
        for n,(v,L) in PZ.POSES.items():
            c,x=bake(K,len(L)*.1,[(0,v,VIS[v])],lambda t,i,L=L,v=v:H.legs(v,add(add({**Z0,**F0,**N0},L[min(len(L)-1,int(t/.1+1e-6))]),WB.get(v,{}))),lag=False);out[n+'S']=c;meta[n+'S']=dict(x)
    import acts as AC
    c8='/tmp/ru2/act_clips.pkl';A9_=pickle.load(open(c8,'rb')) if os.path.exists(c8) else {}
    a9=os.environ.get('ACTS')   # 고쳐 보는 동안에는 바꾼 큰 동작만 굽는다
    for n in AC.ACTS:
        if a9 is not None and n not in a9.split(',') and n+'S' in A9_:out[n+'S'],meta[n+'S']=A9_[n+'S'];continue
        dur,segs,fn,m=getattr(AC,n)(H,WB);c,x=bake(K,dur,segs,fn,base=WB or None);out[n+'S']=c;meta[n+'S']=dict(m,**x)
    pickle.dump({n+'S':(out[n+'S'],meta[n+'S']) for n in AC.ACTS},open(c8,'wb'));return out,meta
