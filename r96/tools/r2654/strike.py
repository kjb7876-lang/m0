"""문지기의 때리기(옆). 잣대: 당긴 자세가 한눈에 읽히고(.55~.77초 붙잡음), 앞발을 내디디며 세 칸(.10초) 안에 치고, 닿은 자세를 .2초 넘게 붙잡고, 한 번에 거둔다.
옆 원화(SA·SG)로는 일찍(.17초) 바꾼다: 당김·치기·거둠이 한 그림 안에서 이어져 팔이 끊기지 않는다. 치지 않는 팔은 몸에 붙여 둔다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/ru2']
from hum import *
f_=lambda n:n/30.
SN,HT=f_(23),f_(26)
def W(r=0,m=0,sw=0):return dict(wgR=(r,m,sw,0,0))
DOWN=(0,0,72);UP=(0,0,0);E3=1e-3
Z0={k:0 for k in ['x','y','hips','spine','chest','neck','head','armR','foreR','handR','armL','foreL','handL','sk','halo']}
F0=dict(footR=(0,0,0,0),footL=(0,0,0,0))
def ST(v):
    """서 있는 자세: 힘 빠진 마네킹이 아니라 무릎과 팔꿈치를 굽혀 언제든 칠 수 있는 몸"""
    return {**Z0,**F0,**({'S':dict(y=-.05,hips=-1.5,spine=-1.5,chest=-3,neck=0,head=3.5,armR=-7,foreR=14,handR=6,armL=5,foreL=14,handL=2,footR=(-.05,0,0,0),footL=(.06,0,0,0)),'F':dict(y=-.03,armR=-7,foreR=5,armL=7,foreL=-5),'B':dict(y=-.03,armR=7,foreR=-5,armL=-7,foreL=5)}[v])}
STAND=ST('S')
def plus(a,**q):return {**a,**{k:a.get(k,0)+x for k,x in q.items()}}
P0=dict(pinR=(0,0,0,0));P1=dict(pinR=(1,0,0,0))
C1=.15        # 두 장의 한가운데서 바꾼다(장 위에 놓으면 옛 그림이 새 자세로 한 칸 그려진다)
def roots(T):return [(0,dict(rtR=UP,rtL=UP)),(.10,dict(rtR=DOWN,rtL=DOWN)),(T-.32,dict(rtR=DOWN,rtL=DOWN)),(T-.04,dict(rtR=UP,rtL=UP)),(T,dict(rtR=UP,rtL=UP))]
def slam(H,WB,VIS):
    """② 땅 내려치기: 한 발 물러나며 뿌리 팔을 머리 뒤로 끝까지 넘겨 멈췄다가, 앞발을 구르며 수직으로 내리꽂는다"""
    T=1.95;C2=1.4167
    w=roots(T)+[(0,W()),(.14,W(-6,-5,4)),(.50,W(22,12,-8)),(SN,W(25,14,-9)),(HT,W(-14,-14,14)),(1.02,W(-12,-6,8)),(1.12,W(-11,-6,8)),(C2,W(6,3,-2)),(T,W())]
    g=[(0,DOWN),(HT-.02,DOWN),(HT+.03,(0,0,-10)),(HT+.10,(0,0,3)),(HT+.18,UP),(1.20,UP),(C2,(0,0,60)),(T,DOWN)];w+=[(t,dict(gnd=q)) for t,q in g]
    a=[(0,STAND),(.10,dict(x=.015,y=-.075,hips=-5,spine=-2,chest=-5,head=4,armR=10,foreR=14,handR=4,armL=2,foreL=14,handL=4,footL=(0,0,0,0))),(C1,dict(x=-.03,y=-.05,hips=2,spine=1,chest=3,head=-4,armR=-28,foreR=6,armL=-2,foreL=20,handL=6,footR=(-.06,.05,-6,0)))]
    CO=dict(x=-.21,y=-.055,hips=17,spine=7,chest=13,neck=-6,head=-24,armR=156,foreR=-22,handR=6,sk=5,halo=6,footR=(.02,0,0,0),footL=(-.13,.0,0,0))
    b=[(C1,dict(x=.02,y=-.02,hips=10,spine=3,chest=7,neck=-2,head=-12,armR=-34,foreR=-6,handR=0,sk=2,halo=2,footR=(.34,.03,-6,0),footL=(-.10,.0,0,0))),
       (f_(9),dict(x=-.10,y=-.01,hips=14,spine=5,chest=10,neck=-4,head=-18,armR=50,foreR=22,handR=26,sk=3,halo=4,footR=(.10,.07,-10,0),footL=(-.11,0,0,0))),
       (f_(13),CO|dict(y=-.02,armR=144,foreR=-12,handR=14)),(f_(16),CO|dict(y=-.045)),(SN,CO|dict(y=-.075,x=-.225,chest=15,armR=162,foreR=-24,handR=8)),
       (f_(24),dict(x=-.10,y=.0,hips=9,spine=5,chest=12,neck=-5,head=-17,armR=124,foreR=22,handR=30,sk=4,halo=4,footL=(-.02,.09,8,0),footR=(.01,0,-4,0))),
       (f_(25),dict(x=.0,y=-.01,hips=0,spine=1,chest=3,neck=-1,head=-5,armR=66,foreR=26,handR=30,sk=1,halo=0,footL=(.05,.03,3,0),footR=(0,0,-6,0))),
       (HT,dict(x=.05,y=-.08,hips=-5,spine=-3,chest=-7,neck=1,head=8,armR=0,foreR=0,handR=0,sk=-2,halo=-6,footL=(.05,0,0,0),footR=(0,0,-6,0))|P1),
       (f_(28),dict(x=.06,y=-.115,hips=-6,spine=-3,chest=-8,neck=1,head=8,sk=-2,halo=-3,footL=(.05,0,0,0))|P1),
       (f_(34),dict(x=.06,y=-.10,hips=-6,spine=-3,chest=-7.5,neck=1,head=6,sk=-1,halo=-1,footL=(.05,0,0,0),armR=0,foreR=0,handR=0)|P1),
       (f_(38),dict(x=.0,y=-.045,hips=1,spine=0,chest=0,neck=0,head=0,armR=-4,foreR=8,handR=10,sk=1,halo=1,footL=(.03,0,0,0),footR=(.02,0,-10,0),pinR=(.35,-.04,.05,0))),
       (C2,dict(x=-.02,y=-.02,hips=8,spine=2,chest=6,neck=-1,head=-8,armR=-22,foreR=6,handR=4,sk=2,halo=1,footL=(-.02,0,0,0),footR=(.30,.05,-4,0))|P0)]
    c=[(C2,dict(x=.0,y=-.07,hips=-2,spine=-1,chest=-3,head=1,armR=6,foreR=18,handR=4,armL=0,foreL=16,handL=4,sk=-1,footR=(-.02,.03,-4,0))),(C2+.16,dict(x=.0,y=-.045,hips=-1,spine=-.5,chest=-1.5,head=.5,armR=3,foreR=9,handR=1,foreL=8,handL=1,footR=(0,0,0,0))),(T,STAND)]
    segs=[(0,'S',VIS['S']),(C1,'SG',VIS['SG']),(C2,'S',VIS['S'])]
    return T,segs,clip(H,segs,w,[a,b,c],WB),dict(snap=.76,hit=.86,grow=dict(armR=[[0,1],[C1-E3,1],[C1,.70],[f_(13),1.04],[1.12,1.04],[C2-E3,.72],[C2,1],[T,1]]))
def claw(H,WB,VIS):
    """① 뿌리 손톱: 몸을 비틀어 팔을 등 뒤 아래로 감췄다가, 한 발 파고들며 아래에서 앞 위로 긁어 올린다"""
    T=1.85;C2=1.35
    w=roots(T)+[(0,W()),(.14,W(-6,-5,4)),(.50,W(16,8,-6)),(SN,W(18,10,-7)),(HT,W(-10,-12,12)),(1.02,W(-9,-5,7)),(1.10,W(-8,-5,7)),(C2,W(5,3,-2)),(T,W())]
    a=[(0,STAND),(.10,dict(x=.015,y=-.07,hips=-4,spine=-2,chest=-4,head=3,armR=6,foreR=12,handR=4,armL=2,foreL=14,handL=4)),(C1,dict(x=-.03,y=-.06,hips=0,spine=0,chest=0,head=-2,armR=-26,foreR=6,armL=-2,foreL=22,handL=6,footR=(-.06,.05,-6,0)))]
    CO=dict(x=-.17,y=-.13,hips=1,spine=-2,chest=-6,neck=2,head=5,armR=-106,foreR=-30,handR=-16,sk=3,halo=4,footR=(.04,0,0,0),footL=(-.12,.0,0,0))
    b=[(C1,dict(x=.02,y=-.04,hips=5,spine=1,chest=1,neck=0,head=-4,armR=-52,foreR=-8,handR=0,sk=2,halo=2,footR=(.34,.03,-6,0),footL=(-.10,.0,0,0))),
       (f_(9),dict(x=-.08,y=-.07,hips=3,spine=-1,chest=-3,neck=1,head=1,armR=-84,foreR=-20,handR=-6,sk=3,halo=3,footR=(.12,.07,-10,0),footL=(-.11,0,0,0))),
       (f_(13),CO|dict(y=-.10)),(f_(16),CO|dict(y=-.12)),(SN,CO|dict(y=-.15,x=-.185,chest=-7.5,armR=-112,foreR=-34,handR=-20)),
       (f_(24),dict(x=-.07,y=-.13,hips=-1,spine=-2,chest=-5,neck=1,head=4,armR=-92,foreR=-36,handR=-30,sk=1,halo=1,footL=(.0,.09,8,0),footR=(.02,0,-6,0))),
       (f_(25),dict(x=.05,y=-.10,hips=-3,spine=-1,chest=-2,neck=0,head=1,armR=-62,foreR=-20,handR=-26,sk=-1,halo=-2,footL=(.09,.03,3,0),footR=(0,0,-10,0))),
       (HT,dict(x=.13,y=-.10,hips=-4,spine=-1,chest=-1,neck=1,head=2,armR=0,foreR=1,handR=-6,sk=-2,halo=-4,footL=(.12,0,0,0),footR=(-.02,0,-16,0))),
       (f_(28),dict(x=.155,y=-.085,hips=-3.5,spine=-.5,chest=1,neck=.5,head=1,armR=5,foreR=4,handR=3,sk=-2,halo=-2,footL=(.12,0,0,0),footR=(-.02,0,-18,0))),
       (f_(33),dict(x=.155,y=-.09,hips=-3.5,spine=-.5,chest=1.5,neck=.5,head=0,armR=7,foreR=6,handR=7,sk=-1,halo=-1,footL=(.12,0,0,0),footR=(-.02,0,-17,0))),
       (f_(37),dict(x=.05,y=-.06,hips=1,spine=.5,chest=2,neck=0,head=-3,armR=-8,foreR=18,handR=6,sk=1,halo=0,footL=(.07,0,0,0),footR=(.04,.0,-10,0))),
       (C2,dict(x=-.02,y=-.03,hips=6,spine=1,chest=4,neck=0,head=-6,armR=-44,foreR=8,handR=0,sk=2,halo=1,footL=(-.02,0,0,0),footR=(.30,.05,-4,0)))]
    c=[(C2,dict(x=.0,y=-.07,hips=-2,spine=-1,chest=-3,head=1,armR=4,foreR=18,handR=4,armL=0,foreL=16,handL=4,sk=-1,footR=(-.02,.03,-4,0))),(C2+.16,dict(x=.0,y=-.045,hips=-1,spine=-.5,chest=-1.5,head=.5,armR=2,foreR=9,handR=1,foreL=8,handL=1,footR=(0,0,0,0))),(T,STAND)]
    segs=[(0,'S',VIS['S']),(C1,'SA',VIS['SA']),(C2,'S',VIS['S'])]
    return T,segs,clip(H,segs,w,[a,b,c],WB,lambda t,i:dict(gnd=DOWN)),dict(snap=.76,hit=.86,grow=dict(armR=[[0,1],[C1-E3,1],[C1,.72],[f_(13),1],[1.10,1],[C2-E3,.74],[C2,1],[T,1]]))
def fb(H,v,WB,VIS,big):
    """앞(F)·뒤(B)에서 본 때리기: 치켜든 원화(FR·BR)로 일찍 바꿔 끝까지 들고 멈췄다가, 땅을 치는 원화(FA·BA)에서 세 칸 안에 내리꽂는다"""
    STAND=ST(v)
    F=v=='F';T=1.95 if big else 1.85;C2=1.4167 if big else 1.35;k=1. if big else .8;s=1 if F else -1;a_,b_=('R','L') if F else ('L','R');C3=.7833;V=[v,v+'R',v+'A',v]
    w=roots(T)+[(0,W()),(.14,W(-6,-5,4)),(.50,W(17,10,-7)),(SN,W(19,12,-8)),(HT,W(-14,-12,12)),(1.02,W(-12,-6,8)),(1.12,W(-11,-6,8)),(C2,W(5,3,-2)),(T,W())]
    g=[(0,DOWN),(HT-.02,DOWN),(HT+.03,(0,0,-10)),(HT+.10,(0,0,3)),(HT+.18,UP),(1.20,UP),(C2,(0,0,60)),(T,DOWN)] if big else [(0,DOWN),(HT,DOWN),(HT+.06,(0,0,30)),(1.08,(0,0,34)),(C2-.06,DOWN),(T,DOWN)];w+=[(t,dict(gnd=q)) for t,q in g]
    A=lambda ar=0,fo=0,ha=0,al=0,fl=0,hl=0,**q:{**q,'arm'+a_:s*ar,'fore'+a_:s*fo,'hand'+a_:s*ha,'arm'+b_:s*al,'fore'+b_:s*fl,'hand'+b_:s*hl}
    pin=lambda q,x=0,y=0:{'pin'+a_:(q,s*x,y,0)}
    ft=lambda n,*q:{'foot'+(a_ if n=='a' else b_):(s*q[0],q[1],s*q[2],0)}
    a=[(0,STAND),(.10,A(6,8,3,-5,-4,y=-.085,chest=-s,head=s)),(C1,A(-22,-14,-6,0,0,y=-.06,x=.02*s,hips=s,chest=-2*s,head=2*s))]
    HI=A(0,0,-10,5,6,6,x=-.04*k if F else -.155,y=.03*k,hips=2*s if F else 2,spine=2*s if F else 2,chest=(6*s if F else 6)*k,neck=-s,head=-6*s if F else 5,sk=2*s,halo=5)|ft('a',0,.05,-6)
    r=[(C1,A(52,52,30,-20,-8,x=0,y=-.07,hips=-s,chest=-2*s,head=2*s,sk=-s,halo=-2*s)|ft('b',-.10,.03,0)|ft('a',.06,.02,0)),(f_(9),A(24,26,18,-6,-2,x=-.02*s,y=-.01,hips=0,chest=s,head=-s,sk=s,halo=2*s)|ft('b',0,0,0)|ft('a',.02,.05,-4)),
       (f_(13),HI),(f_(17),HI|dict(y=.012*k)),(SN,HI|dict(y=-.02*k,**{'arm'+a_:-5*s,'fore'+a_:-4*s})),(C3,HI|dict(y=-.03*k))]
    b=[(C3,A(-80,-62,-22,-12,-8,x=-.02 if F else -.14,y=.13,hips=2 if F else 9,spine=2 if F else 4,chest=5 if F else 9,head=-5 if F else 4,sk=2,halo=5)|pin(0)|ft('b',.0,.06,0)),
       (f_(24),A(-70,-54,-14,-10,-7,x=-.015 if F else -.10,y=.10,hips=1 if F else 7,spine=1 if F else 3,chest=4 if F else 7,head=-4 if F else 3,sk=2,halo=4)|pin(0)|ft('b',.0,.07,0)),
       (f_(25),A(-30,-26,6,2,2,x=.0,y=.02,hips=0 if F else 2,spine=0 if F else 1,chest=0 if F else 1,head=0,sk=0,halo=0)|pin(0)|ft('b',0,.03,0)),
       (HT,A(0,0,0,9,7,6,x=.01 if F else .075,y=-.06,hips=-1 if F else -3,spine=-1,chest=-2 if F else -3,head=2 if F else -3,sk=-1,halo=-3)|pin(1)|ft('b',0,0,0)),
       (f_(28),A(0,0,0,8,6,3,x=.01 if F else .08,y=-.095,hips=-1 if F else -3.5,spine=-1,chest=-2.5 if F else -4,head=2 if F else -3,sk=-1,halo=-2)|pin(1)),
       (f_(34),A(0,0,0,6,4,0,x=.01 if F else .075,y=-.08,hips=-1 if F else -3,spine=-1,chest=-2 if F else -3.5,head=1 if F else -2,sk=0,halo=-1)|pin(1)),
       (f_(38),A(-4,-3,2,0,0,0,x=0,y=-.02,hips=0,spine=0,chest=0,head=0,sk=0,halo=0)|pin(.4,0,.03)),
       (C2,A(-14,-12,8,-8,-6,0,x=-.01 if F else -.04,y=.08,hips=1 if F else 6,chest=2 if F else 5,head=-2 if F else 3,sk=1,halo=1)|pin(0))]
    c=[(C2,A(-10,6,6,6,4,y=-.075,chest=-s,head=s)),(C2+.16,A(-4,3,2,3,2,y=-.045,chest=-.5*s,head=.5*s)),(T,STAND)]
    segs=[(0,V[0],VIS[V[0]]),(C1,V[1],VIS[V[1]]),(C3,V[2],VIS[V[2]]),(C2,V[3],VIS[V[3]])]
    return T,segs,clip(H,segs,w,[a,r,b,c],WB),dict(snap=.76,hit=.86)
REL=.98
def cast(H,v,WB,VIS):
    """③ 뿌리 부르기: 팔을 짧게 들어 땅에 박고, 온몸으로 눌러 짜내다가, 뿌리째 앞 위로 뽑아 올린 채 멈춘다"""
    STAND=ST(v)
    A={'S':'SG','F':'FA','B':'BA'}[v];T=2.10;C2=1.55;S=1 if v=='S' else 0;F=v=='F';a_,b_=('R','L') if v!='B' else ('L','R');s=1 if v!='B' else -1;DN=.40;SN2=.8667;HT2=f_(29)
    w=roots(T)+[(0,W()),(.12,W(-5,-4,3)),(.27,W(14,9,-6)),(DN,W(-16,-12,12)),(SN2,W(-24,-14,15)),(HT2,W(18,20,-12)),(1.10,W(20,12,-10)),(1.32,W(17,9,-8)),(C2,W(6,2,-2)),(T,W())]
    g=[(0,DOWN),(DN-.02,DOWN),(DN+.05,(0,0,48)),(.62,(0,0,54)),(SN2,(0,0,50)),(HT2,(0,0,-14)),(HT2+.10,(0,0,3)),(HT2+.2,UP),(1.36,UP),(C2,(0,0,60)),(T,DOWN)];w+=[(t,dict(gnd=q)) for t,q in g]
    AR=lambda ar=0,fo=0,ha=0,**q:{**q,'arm'+a_:ar*s,'fore'+a_:fo*s,'hand'+a_:ha*s}
    pin=lambda q,x=0,y=0:{'pin'+a_:(q,s*x,y,0)}
    a=[(0,STAND),(.10,AR(8,10,3,y=-.07,hips=-3*S,chest=-3 if S else -s,head=3 if S else s)),(C1,AR(-24 if S else -14,6 if S else -8,0,y=-.05,x=-.03*S,hips=2*S,chest=2 if S else s,head=-3 if S else -s))]
    U=AR(74,16,26,x=-.09,y=.02,hips=12,spine=4,chest=9,neck=-2,head=-15,sk=3,halo=4,footL=(-.06,0,0,0)) if S else AR(-56,-40,-12,x=0 if F else -.05,y=.08,hips=1 if F else 6,chest=3 if F else 6,head=-3 if F else 3,sk=2,halo=3)
    DP=dict(x=.045,y=-.10,hips=-6,spine=-3,chest=-8,neck=1,head=8,sk=-2,halo=-5,footL=(.03,0,0,0)) if S else dict(x=.01 if F else .03,y=-.085,hips=0 if F else -3,spine=-1,chest=-2.5 if F else -4,head=2 if F else -3,sk=-1,halo=-4)
    UP9=AR(92,10,14,x=-.10,y=-.01,hips=14,spine=6,chest=13,neck=-4,head=-18,sk=4,halo=9,footL=(-.03,0,0,0),footR=(.03,0,-6,0)) if S else AR(-66,-34,4,x=-.01 if F else -.06,y=.05,hips=1 if F else 7,spine=1 if F else 3,chest=5 if F else 8,head=-5 if F else 5,sk=3,halo=8)
    b=[(C1,AR(-20 if S else -20,0,0,x=.02*S,y=.0,hips=10*S,spine=2*S,chest=6*S,head=-10*S,footR=(.30*S,.03*S,-6*S,0),footL=(-.08*S,0,0,0))|pin(0)),(f_(8),U|pin(0)),(f_(9.5),U|dict(y=.03)|pin(0)),
       (f_(11),AR(*((30,14,22) if S else (-24,-20,4)),x=.0,y=-.01,hips=2*S,spine=0,chest=0,head=-1*S,footL=(0,.04*S,3*S,0))|pin(0)),
       (DN,AR(0,0,0)|DP|dict(y=-.07 if S else -.055)|pin(1)),(DN+.07,AR()|DP|pin(1)),(.66,AR()|DP|dict(y=DP['y']-.02)|pin(1)),(SN2,AR()|DP|dict(y=DP['y']-.045,chest=DP['chest']*1.25,head=DP['head']*1.2)|pin(1)),
       (f_(27),AR(*((16,12,18) if S else (-12,-14,8)),x=.02*S,y=-.05,hips=0,spine=0,chest=0,head=0,halo=-2)|pin(.25,.03*S,.12)),(f_(28),AR(*((60,18,26) if S else (-46,-30,10)),x=-.05*S,y=.01,hips=8*S,spine=3*S,chest=7 if S else 4*(1 if F else 1),head=-9*S,halo=4)|pin(0)),
       (HT2,UP9|pin(0)),(1.06,UP9|dict(y=UP9['y']+.012)|pin(0)),(1.28,UP9|dict(y=UP9['y']-.01)|pin(0)),
       (C2,AR(-14 if S else -10,6 if S else -8,2,x=-.02*S,y=0 if S else .06,hips=8*S if S else (0 if F else 5),spine=2*S,chest=6*S if S else (2 if F else 4),head=-8*S,sk=1,halo=1,footR=(.30*S,.04*S,-4*S,0),footL=(-.02*S,0,0,0))|pin(0))]
    c=[(C2,AR(6 if S else -8,16 if S else 5,4,y=-.07,hips=-2*S,chest=-3*S if S else -s,head=S)),(C2+.16,AR(3 if S else -3,8 if S else 2,1,y=-.04,hips=-S,chest=-1.5*S)),(T,STAND)]
    def ex(t,i):   # 짜내는 동안만 짧고 고운 떨림
        k=smooth((t-.60)/.12)*(1-smooth((t-SN2+.03)/.03));return dict(x=np.array([.005*k*S_(t*78)]),chest=np.array([.5*k*S_(t*66)]))
    segs=[(0,v,VIS[v]),(C1,A,VIS[A]),(C2,v,VIS[v])];gr=dict(grow=dict(armR=[[0,1],[C1-E3,1],[C1,.72],[f_(8),1.04],[1.28,1.04],[C2-E3,.74],[C2,1],[T,1]])) if S else {}
    return T,segs,clip(H,segs,w,[a,b,c],WB,ex),dict(snap=round(SN2,4),hit=REL,**gr)
def hit(H,v,WB,VIS):
    """맞음: 가슴부터 뒤로 튕기고, 팔은 늦게 따라오고, 뒷발을 디뎌 버틴 뒤 한 번에 돌아온다"""
    S=v=='S';k=1. if S else .5;w=[(0,W()),(.05,W(8,9,-6)),(.17,W(-6,-6,5)),(.62,W())]
    a=[(0,ST(v)),(f_(1.2),dict(x=-.075 if S else .035,y=-.015,hips=6*k,spine=4*k,chest=12*k,neck=3*k,head=13*k,armR=4,foreR=4,handR=0,armL=-3,foreL=6,handL=0,sk=-3,halo=-8)),
       (f_(4),dict(x=-.13 if S else .055,y=-.085,hips=7*k,spine=2*k,chest=6*k,neck=-1,head=-2,armR=-14,foreR=12,handR=6,armL=10,foreL=14,handL=6,sk=3,halo=3,footR=(-.13 if S else 0,0,0,0),footL=(0,0,0,0))),
       (f_(8),dict(x=-.10 if S else .04,y=-.09,hips=4*k,spine=0,chest=1*k,neck=-1,head=-5*k,armR=-6,foreR=12,handR=4,armL=5,foreL=12,handL=4,sk=1,halo=0,footR=(-.13 if S else 0,0,0,0))),(.62,ST(v))]
    segs=[(0,v,VIS[v])];return .62,segs,clip(H,segs,w,[a],WB,lambda t,i:dict(rtR=UP,rtL=UP,gnd=DOWN)),{}
# ================= 큰 동작: 채찍 휩쓸기 =================
def sweep(H,WB,AC):
    """손끝에서 자란 뿌리 채찍을 등 뒤로 끝까지 감아 멈췄다가, 한 발 내디디며 앞바닥을 한 번에 후려치고, 훑은 끝에서 버틴다"""
    T=2.05;h=.95;C2=1.5167;WG,WL,RF=AC.WG,AC.WL,AC.RF;SW=.8333
    w=roots(T)+[(0,{**WG(),**WL()}),(.12,{**WG(-5,-4,3),**WL(-6,-4,2)}),(.50,{**WG(16,9,-6),**WL(16,10,-6),**RF(10,4,-6)}),(SW,{**WG(19,11,-7),**WL(19,12,-7),**RF(12,5,-8)}),(h,{**WG(-12,-12,13),**WL(-16,-14,9),**RF(-18,-6,10)}),(1.26,{**WG(-9,-5,7),**WL(-10,-6,5),**RF(-8,-3,5)}),(C2,{**WG(4,3,0),**WL(4,2,0),**RF()}),(T,{**WG(),**WL(),**RF()})]
    a=[(0,STAND),(.10,dict(x=.015,y=-.07,hips=-4,spine=-2,chest=-4,head=3,armR=6,foreR=12,handR=4,armL=2,foreL=14,handL=4)),(C1,dict(x=-.03,y=-.06,hips=0,spine=0,chest=0,head=-2,armR=-26,foreR=6,armL=-2,foreL=22,handL=6,footR=(-.06,.05,-6,0)))]
    CO=dict(x=-.21,y=-.09,hips=11,spine=4,chest=8,neck=-3,head=-15,armR=-132,foreR=-24,handR=-10,sk=4,halo=5,footR=(.03,0,0,0),footL=(-.13,.0,0,0))
    b=[(C1,dict(x=.02,y=-.04,hips=5,spine=1,chest=1,neck=0,head=-4,armR=-52,foreR=-8,handR=0,sk=2,halo=2,footR=(.34,.03,-6,0),footL=(-.10,.0,0,0))),
       (f_(9),dict(x=-.09,y=-.05,hips=8,spine=2,chest=4,neck=-1,head=-9,armR=-92,foreR=-16,handR=-4,sk=3,halo=3,footR=(.12,.07,-10,0),footL=(-.11,0,0,0))),
       (f_(14),CO|dict(y=-.06)),(f_(18),CO|dict(y=-.085)),(SW,CO|dict(y=-.125,x=-.225,chest=9,armR=-138,foreR=-28)),
       (f_(26),dict(x=-.10,y=-.11,hips=4,spine=1,chest=3,neck=-1,head=-6,armR=-112,foreR=-34,handR=-22,sk=1,halo=1,footL=(.0,.09,8,0),footR=(.02,0,-6,0))),
       (f_(27),dict(x=.02,y=-.10,hips=-2,spine=-1,chest=-3,neck=0,head=1,armR=-64,foreR=-26,handR=-26,sk=-1,halo=-2,footL=(.08,.03,3,0),footR=(0,0,-10,0))),
       (h,dict(x=.12,y=-.075,hips=-6,spine=-3,chest=-7,neck=1,head=6,armR=-6,foreR=-2,handR=-8,sk=-2,halo=-5,footL=(.10,0,0,0),footR=(0,0,-14,0))),
       (1.02,dict(x=.14,y=-.10,hips=-7,spine=-3,chest=-8,neck=1,head=7,armR=-10,foreR=2,handR=6,sk=-2,halo=-3,footL=(.10,0,0,0),footR=(0,0,-15,0))),
       (1.26,dict(x=.13,y=-.09,hips=-6.5,spine=-3,chest=-7.5,neck=1,head=5,armR=-13,foreR=4,handR=6,sk=-1,halo=-1,footL=(.10,0,0,0),footR=(0,0,-14,0))),
       (1.40,dict(x=.04,y=-.06,hips=1,spine=0,chest=0,neck=0,head=-2,armR=-22,foreR=14,handR=4,sk=1,halo=0,footL=(.06,0,0,0),footR=(.04,.0,-10,0))),
       (C2,dict(x=-.02,y=-.03,hips=6,spine=1,chest=4,neck=0,head=-6,armR=-44,foreR=8,handR=0,sk=2,halo=1,footL=(-.02,0,0,0),footR=(.30,.05,-4,0)))]
    c=[(C2,dict(x=.0,y=-.07,hips=-2,spine=-1,chest=-3,head=1,armR=4,foreR=18,handR=4,armL=0,foreL=16,handL=4,sk=-1,footR=(-.02,.03,-4,0))),(C2+.17,dict(x=.0,y=-.045,hips=-1,spine=-.5,chest=-1.5,head=.5,armR=2,foreR=9,handR=1,foreL=8,handL=1,footR=(0,0,0,0))),(T,STAND)]
    WH=[(0,(40,50,50,50,40)),(.20,(40,50,50,50,40)),(.55,(30,16,22,28,30)),(SW,(34,20,26,32,34)),(SW+.05,(46,26,28,32,34)),(h-.03,(70,16,18,26,32)),(h,(58,-6,-2,14,30)),(h+.08,(54,-12,0,4,4)),(1.26,(50,-8,-4,8,-4)),(1.40,(36,16,8,2,12)),(C2,(0,24,30,20,10)),(T,(0,24,30,20,10))]
    for i in range(5):w+=[(t+(i*(.012 if t<h+.05 else .03) if t>SW else 0),{f'wh{i}':A[i]}) for t,A in WH]
    z0=[[0,0]];g=[(0,'S',AC.S9),(C1,'SA',AC.A9),(C2,'S',AC.S9)];return T,g,clip(H,g,w,[a,b,c],WB,lambda t,i:dict(gnd=DOWN)),dict(solo=1,snap=round(SW,4),hit=h,marks=dict(crack=h),grow=dict(ta0=z0,tb0=z0,tc0=z0,td0=z0,armR=[[0,1],[C1-E3,1],[C1,.72],[f_(14),1.02],[1.26,1.02],[C2-E3,.74],[C2,1],[T,1]],wh0=[[0,0],[.18,0],[.55,.95],[SW,1.05],[h-.02,1.22],[1.26,1.15],[1.50,0]]))
# ================= 큰 기술 =================
def ult(H,WB,AC):
    """팔을 머리 뒤로 끝까지 들어 멈췄다가 땅속 깊이 박고, 짜내다가(그 사이 l0~l1 을 되풀이한다) 한순간에 온몸을 열어 둘레의 뿌리를 터뜨린다"""
    WG,WL,RF,all4,REAR,LASH=AC.WG,AC.WL,AC.RF,AC.all4,AC.REAR,AC.LASH;R2N,L2N=dict(rtR=DOWN,rtL=DOWN),0
    T=3.05;DN,L0,L1,BU,C2=.62,26/30,50/30,1.80,1.7167;K0=f_(15.6)
    w=[(0,{**WG(),**WL(),'rtR':UP,'rtL':UP}),(.12,{**WG(-5,-4,3),**WL(-6,-4,3),'rtR':DOWN,'rtL':DOWN}),(.38,{**WG(22,12,-8),**WL(20,14,-8),**RF(14,4,-10)}),(K0,{**WG(24,14,-9),**WL(22,16,-8),**RF(15,4,-10)}),(DN,{**WG(-16,-13,14),**WL(-24,-18,12),**RF(-22,-8,14)}),(L0,{**WG(-20,-10,16),**WL(-22,-14,14),**RF(-20,-8,14)}),(L1,{**WG(-20,-10,16),**WL(-22,-14,14),**RF(-20,-8,14)}),(C2+.02,{**WG(-26,-16,18),**WL(-30,-22,16),**RF(-28,-10,18)}),(BU+.08,{**WG(46,24,-22),**WL(24,20,-12),**RF(24,8,-16)}),(BU+.34,{**WG(39,15,-15),**WL(12,7,-4),**RF(6,2,-4)}),(2.50,{**WG(37,14,-14),**WL(10,6,-3),**RF(5,2,-3)}),(T,{**WG(),**WL(),**RF(),'rtR':UP,'rtL':UP})]
    LOW=dict(ta=(-34,20,34,30,10),tb=(34,-20,-34,-30,-10),tc=(26,-6,-26,-30,-10),td=(-26,6,26,30,10))
    w+=all4([(0,LOW),(L0,LOW),(L1,LOW),(BU-.06,{k:tuple(1.12*x for x in v) for k,v in LOW.items()}),(BU+.10,{k:tuple(.2*x for x in v) for k,v in REAR.items()}),(BU+.40,REAR),(2.35,{k:tuple(1.2*x for x in v) for k,v in REAR.items()}),(T,LASH)])
    w+=[(z,dict(rtR=DOWN,rtL=DOWN)) for z in(.30,.52,L0-.04,L1+.02,2.2,2.55)];gn=[(0,DOWN),(DN-.02,DOWN),(DN+.08,(0,0,44)),(L0,(0,0,40)),(L1,(0,0,40)),(C2,(0,0,10)),(T,DOWN)];w+=[(t,dict(gnd=q)) for t,q in gn]
    a=[(0,STAND),(.10,dict(x=.015,y=-.085,hips=-5,spine=-2,chest=-5,head=4,armR=10,foreR=14,handR=4,armL=2,foreL=14,handL=4)),(C1,dict(x=-.03,y=-.05,hips=2,spine=1,chest=3,head=-4,armR=-28,foreR=6,armL=-2,foreL=20,handL=6,footR=(-.06,.05,-6,0)))]
    CO=dict(x=-.22,y=-.02,hips=18,spine=8,chest=15,neck=-6,head=-24,armR=156,foreR=-22,handR=6,sk=5,halo=7,footR=(.02,0,0,0),footL=(-.13,.0,0,0))
    BASE=dict(x=.05,y=-.12,hips=-7,spine=-4,chest=-9,neck=1,head=10,sk=-2,halo=-7,armR=0,foreR=0,handR=0,footL=(.04,0,0,0),footR=(0,0,-6,0))|P1
    b=[(C1,dict(x=.02,y=-.02,hips=10,spine=3,chest=7,neck=-2,head=-12,armR=-34,foreR=-6,handR=0,sk=2,halo=2,footR=(.34,.03,-6,0),footL=(-.10,.0,0,0))),
       (f_(8),dict(x=-.10,y=.0,hips=14,spine=5,chest=11,neck=-4,head=-18,armR=58,foreR=20,handR=26,sk=3,halo=4,footR=(.10,.07,-10,0),footL=(-.11,0,0,0))),
       (f_(11.4),CO),(K0,CO|dict(y=-.055,chest=16.5,armR=161)),
       (f_(16.6),dict(x=-.09,y=.03,hips=9,spine=5,chest=12,neck=-5,head=-17,armR=122,foreR=22,handR=30,sk=4,halo=4,footL=(-.02,.10,8,0))),(f_(17.6),dict(x=.01,y=.0,hips=0,spine=1,chest=3,neck=-1,head=-5,armR=62,foreR=24,handR=30,sk=1,halo=0,footL=(.04,.03,3,0),footR=(0,0,-6,0))),
       (DN,BASE|dict(y=-.09,hips=-5,chest=-7,head=7,halo=-9)),(DN+.07,BASE|dict(y=-.135)),(L0,BASE),(L1,BASE),(C2,BASE|dict(y=-.17,hips=-10,chest=-13,head=-6))]
    OP=dict(x=-.06,y=.015,hips=7,spine=5,chest=15,neck=2,head=10,armR=-72,foreR=-4,handR=-18,armL=68,foreL=14,handL=-8,sk=2,halo=12,footR=(-.08,0,0,0),footL=(.12,0,0,0),flipR=0)
    c=[(C2,dict(x=.03,y=-.23,hips=-11,spine=-8,chest=-18,neck=-6,head=-20,armR=34,foreR=34,handR=12,armL=14,foreL=30,sk=-2,halo=-4,footL=(.12,0,0,0))),(BU-.03,dict(x=.035,y=-.25,hips=-12,spine=-8,chest=-19,neck=-6,head=-21,armR=36,foreR=38,handR=14,armL=10,foreL=34,halo=-5)),
       (BU+.05,OP|dict(y=.05,chest=20,head=4,armR=-90,armL=84,halo=17)),(BU+.22,OP),(2.45,OP|dict(chest=16.5,head=13,y=.0)),(2.78,dict(x=.01,y=-.06,hips=-1,spine=-1,chest=-2,neck=0,head=1,armR=-6,foreR=10,handR=2,armL=6,foreL=10,handL=-2,sk=0,halo=1,footR=(-.03,0,0,0),footL=(.05,0,0,0))),(T,STAND)]
    P=L1-L0;r=AC.tremor((BU+.04,BU+.34,.9,60))
    def q(t):
        k=smooth((t-.70)/.12)*(1-smooth((t-C2)/.03));a=PI2*(t-L0)/P;f=lambda n,ph=0:S_(n*a+ph);o=dict(x=np.array([.004*k*f(9)]),y=np.array([.010*k*f(1)]),head=np.array([1.2*k*f(1,1)]),chest=np.array([1.4*k*f(1,2)]),halo=np.array([2.*k*f(2)]),wgR=np.array([1.*k*f(8)+2*k*f(1),1.4*k*f(1,1),0,0,0]),wgL=np.array([1.*k*f(8,1),1.6*k*f(1,2),0,0,0]))
        for n,(z,s9) in enumerate((('ta',1),('tb',-1),('tc',-1),('td',1))):
            for i in range(5):o[f'{z}{i}']=np.array([k*s9*(2.+i*1.6)*f(1,n*1.5-i*.8)])
        o['gnd']=np.array([0,0,k*5*f(2)]);return add(o,r(t))
    g=[(0,'S',AC.S9),(C1,'SG',AC.G9),(C2,'S',AC.S9)];up=[[0,0],[DN,0],[L0,.46],[L1,.46],[BU-.04,.40],[BU+.10,1.12],[BU+.4,1],[2.45,1],[2.85,0]]
    return T,g,clip(H,g,w,[a,b,c],WB,lambda t,i:q(t)),dict(solo=1,loopAt=[L0,L1],marks=dict(down=DN,burst=BU),grow=dict(**{k:up for k in('ta0','tb0','tc0','td0')},armR=[[0,1],[C1-E3,1],[C1,.70],[f_(11.4),1.04],[C2-E3,1.04],[C2,1],[T,1]],wh0=[[0,0]],halo=[[0,1],[DN,.94],[L1,.94],[BU+.08,1.3],[BU+.4,1]]))
# ================= 두 번의 변신 =================
def crouch(d,**q):return dict(x=.03,y=-.20-.05*d,hips=-10-2*d,spine=-7-2*d,chest=-17-4*d,neck=-6-d,head=-20-5*d,sk=2+d,halo=5,footL=(.10,0,0,0),footR=(-.04,0,0,0),flipR=0)|q
def form1(H,WB,AC):
    """한 번에 웅크려 온몸을 조였다가(떨림은 여기서만), 두 장 안에 활짝 열려 왼쪽 날개를 찢어 내고, 그대로 버틴 채 포효한다"""
    WG,WL,RF,all4,REAR,LASH,OV=AC.WG,AC.WL,AC.RF,AC.all4,AC.REAR,AC.LASH,AC.OV;T=2.7;BU=1.00
    w=[(0,{**WG(),**WL(-60,-50,30),**RF(-60,-20,30),'rtR':UP,'rtL':UP}),(.12,{'rtR':DOWN,'rtL':DOWN}),(.40,WG(-15,-13,15)),(BU-.06,{**WG(-20,-17,18),**WL(-64,-56,30),**RF(-60,-20,30)}),(BU+.08,{**WG(38,18,-20),**WL(16,14,-8),**RF(18,6,-12)}),(BU+.34,{**WG(31,13,-13),**WL(6,4,-1),**RF(4,1,-3)}),(2.0,{**WG(29,12,-12),**WL(4,2,0),**RF(2,0,-2)}),(T,{**WG(14,4,-4),**WL(),**RF(),'rtR':UP,'rtL':UP})]
    w+=all4([(0,REAR),(BU-.05,REAR),(BU+.12,OV),(BU+.35,REAR),(1.75,{k:tuple(1.2*x for x in v) for k,v in REAR.items()}),(T,LASH)])
    c1=crouch(0,armR=22,foreR=46,handR=20,armL=-8,foreL=48,handL=20);c2=crouch(1,armR=26,foreR=54,handR=26,armL=-12,foreL=56,handL=26)
    op=lambda **q:dict(x=-.06,y=-.01,hips=7,spine=5,chest=14,neck=2,head=14,armR=-66,foreR=-4,handR=-20,armL=60,foreL=16,handL=-10,sk=2,halo=9,footR=(-.08,0,0,0),footL=(.12,0,0,0),flipR=0)|q
    a=[(0,STAND|AC.N0),(.34,c1),(BU-.05,c2),(BU+.05,op(y=.045,chest=19,head=5,armR=-82,armL=74,halo=15)),(BU+.22,op()),(1.92,op(chest=15.5,head=18,y=-.02)),(2.30,AC.FERAL),(T,plus(STAND,spine=-2,chest=-3,head=3,armR=-8,foreR=5,armL=9,foreL=3))]
    return AC.solo(H,WB,T,[(0,'S',AC.S9)],w,[a],[(.45,BU-.06,1.3),(BU+.06,BU+.40,.9,60)],marks=dict(burst=BU,roar=BU+.12),grow=dict(**AC.g4([[0,0],[BU-.55,0],[BU+.10,1.05],[1.95,1],[2.4,0]],.04),wh0=[[0,0]],wgLa=[[0,0],[BU-.03,0],[BU+.10,1.24],[BU+.30,.97],[BU+.48,1]]))
def form2(H,WB,AC):
    """두 손으로 가면을 움켜쥐고 웅크렸다가, 양쪽으로 찢어 내며 붉은 후광을 터뜨리고 버틴다"""
    WG,WL,RF,all4,REAR,LASH,OV=AC.WG,AC.WL,AC.RF,AC.all4,AC.REAR,AC.LASH,AC.OV;T=2.7;SP=1.02
    w=[(0,{**WG(14,4,-4),**WL(),**RF(),'rtR':UP,'rtL':UP}),(.12,{'rtR':DOWN,'rtL':DOWN}),(.40,{**WG(-13,-11,13),**WL(-24,-20,12),**RF(-18,-7,11)}),(SP-.05,{**WG(-18,-14,16),**WL(-32,-28,14),**RF(-26,-10,16)}),(SP+.10,{**WG(45,22,-20),**WL(22,18,-10),**RF(17,6,-11)}),(SP+.36,{**WG(39,17,-15),**WL(12,8,-4),**RF(5,2,-3)}),(1.95,{**WG(37,16,-14),**WL(10,6,-3),**RF(4,1,-2)}),(T,{**WG(22,8,-6),**WL(4,2,0),**RF(),'rtR':UP,'rtL':UP})]
    w+=all4([(0,REAR),(SP-.05,REAR),(SP+.12,OV),(SP+.38,LASH),(T,LASH)])
    HP=(1,.36,.98,0);HL=(1,-.34,.98,0)
    op=lambda **q:dict(x=-.06,y=-.01,hips=7,spine=5,chest=15,neck=3,head=18,armR=-70,foreR=-6,handR=-22,armL=62,foreL=14,handL=-12,sk=2,halo=9,footR=(-.08,0,0,0),footL=(.12,0,0,0),flipR=0)|q
    a=[(0,plus(STAND,spine=-2,chest=-3,head=3,armR=-8,foreR=5,armL=9,foreL=3)|AC.N0),
       (.36,crouch(-.4,handR=150,handL=-130,armR=0,foreR=0,armL=0,foreL=0,pinR=HP,pinL=HL)),(SP-.05,crouch(.5,handR=150,handL=-130,armR=0,foreR=0,armL=0,foreL=0,pinR=(1,.37,.92,0),pinL=(1,-.32,.92,0),halo=8)),
       (SP+.02,dict(pinR=(0,.1,.9,0),pinL=(0,-.1,.9,0),handR=40,handL=-50)),(SP+.07,op(y=.045,chest=20,head=24,armR=-88,foreR=-10,armL=78,halo=17)),(SP+.25,op()),(1.95,op(chest=16.5,head=22,y=-.02)),(2.35,AC.FERAL),(T,plus(STAND,hips=-2,spine=-4,chest=-5,neck=-2,head=8,armR=-15,foreR=10,armL=17,foreL=5))]
    z=lambda b,o=0:[[0,0],[SP-.02+o,0],[SP+.10+o,b],[SP+.30+o,.98],[SP+.46+o,1]]
    return AC.solo(H,WB,T,[(0,'S',AC.S9)],w,[a],[(.46,SP-.06,1.5),(SP+.06,SP+.42,1.,60)],marks=dict(split=SP,roar=SP+.12),grow=dict(**AC.g4([[0,0],[SP-.04,0],[SP+.12,1.1],[1.6,1],[2.1,0]],.03),wh0=[[0,0]],horn=z(1.22),eye=[[0,0],[.5,0],[SP-.05,.9],[SP+.06,1.3],[SP+.3,1]],heart=[[0,0],[SP,0],[SP+.12,1.2],[SP+.34,1]],halo2=z(1.4,.03),halo=[[0,.9],[SP-.03,.82],[SP+.10,1.2],[SP+.36,1]]))
