"""파란불 역주행 목격자 동작. 파란불에 거꾸로 달려온 차를 본 사람: 평소에는 신호를 기다리듯 꼼짝 않다가, 등의 표지들이 덜컹이고 나서야 갑자기 움직인다. 등짐은 몸보다 반 박자 늦고 삼각판과 신호등은 따로 까딱인다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/b72']
from mfw import *
HIT=.86;REL=.98;VIS={}
PK=('pk','ve','tr','la');OFF=1e-4
def kin(C):return KinL(C)
def GR(**k):
    """크기 0 으로 숨기는 뼈: 벗어 휘두르는 짐(…F)과 꺼진 신호(soff)는 평소에 숨긴다"""
    o={n+'F':[[0,OFF]] for n in PK};o['soff']=[[0,OFF]];o['dim']=[[0,OFF]];o.update(k);return o
def swap(a,b):return {**{n+'B':[[0,1],[a,1],[a+.001,OFF],[b,OFF],[b+.001,1]] for n in PK},**{n+'F':[[0,OFF],[a,OFF],[a+.001,1],[b,1],[b+.001,OFF]] for n in PK}}
def flick(*L,end=None):
    """신호가 꺼지는 토막 [(꺼짐, 켜짐), …], end 부터는 꺼진 채"""
    o=[[0,OFF]]
    for a,b in L:o+=[[a,OFF],[a+.001,1],[b,1],[b+.001,OFF]]
    if end:o+=[[end,OFF],[end+.001,1]]
    return o
def BD(d):return {k:[[0,*[0]*(len(q[0])-1)]]+[list(x) for x in q] for k,q in d.items()}   # 사슬이 쉬는 모양을 굽힌다 {사슬 번호:[(시각, 마디마다 도)…]}
def env(t,a,b,c,d):return smooth((t-a)/max(b-a,1e-3))*(1-smooth((t-c)/max(d-c,1e-3)))
# ================= 서 있기: 신호를 기다리는 사람. 거의 멎어 있다가 표지가 덜컹이면 고개를 홱 들고 손을 내민 채 다시 멎는다 =================
TI=4.8
def idle(H,v):
    S=v=='S';k=1. if S else .55;g=-1. if v=='B' else 1.
    def f(t,i):
        a=PI2*t/TI;b=2*a;r=env(t,2.02,2.14,2.30,2.72);q=env(t,2.24,2.40,3.30,4.05);w=env(t,2.30,2.62,3.3,4.2)
        c=dict(y=-.012+.007*S_(b-1.2)-.016*w,x=(.018 if S else .020)*w+.004*S_(a),hips=(-1.*w)*k,spine=(.7*S_(b-1.5)-1.2*w)*k,chest=(.9*S_(b-1.9)+3.4*q)*k,head=((.5*S_(a-.6)+8.5*q) if S else (.6*S_(a-.6)+9.*q)*g),rt=8.*r,
            armR=-.8*S_(b-2.2)-(1.5*w if S else 7.*q),foreR=-1.*S_(b-2.6)+(3.*w if S else -13.*q),handR=-1.2*S_(b-3.)-(6*q if S else 14*q),armL=(.8*S_(b-2.2)+(10*q if S else 3*w)),foreL=(1.*S_(b-2.7)+(17*q if S else 4*w)),handL=(1.4*S_(b-3.1)-(20*q if S else 5*q)),footR=(0,0,0,0),footL=(0,0,0,0))
        return c
    return f
# ================= 걷기: 한쪽으로 쏠린 무거운 군화 걸음. 가까운 발은 쿵 내딛고, 먼 발은 끌듯이 짧게 따라온다 =================
TW,VW=1.26,.90
def gait2(p,st):
    s,l,r=gait(p,st);return s,l,r
def walk(H,v):
    side=v=='W';SR,SL=.58,.64;o=.50;AR,AL=[VW*(.88 if side else 1.)*TW*q/2*(1. if side else .72) for q in(SR,SL)];g=-1. if v=='B' else 1.
    def f(t,i):
        p=t/TW;a=PI2*p;b=2*a;c={}
        for x,q,st,A,lf in(('R',0.,SR,AR,1.),('L',o,SL,AL,.72 if side else .84)):
            s,l,r=gait(p+q,st)
            if side:c['foot'+x]=((.53 if x=='R' else -.20)+A*s,(.0 if x=='R' else 0.)+.17*lf*l,(17.6 if x=='R' else 0.)+(12 if r>0 else 30)*r*lf,0.)
            else:c['foot'+x]=((.02 if x=='R' else -.02),.235*lf*l,(12 if r>0 else 28)*r,A*s)
        hv=C_(a-.55)      # 가까운 발이 닿을 때 더 깊이 꺼진다
        c['y']=-.045-.026*C_(b-.5)-.016*hv
        if side:c.update(x=.014*S_(b-.4),hips=-2.+1.4*S_(b-.9)-1.*hv,spine=-1.5+1.2*S_(b-1.3),chest=-2.5+1.8*S_(b-1.5)-1.6*hv,head=3.+1.6*S_(b-2.0)+1.*hv,
            armR=-13*C_(a-.35)+2,foreR=-8*C_(a-1.0)+3,handR=-6*C_(a-1.6),armL=7*C_(a-.35)-3,foreL=7*C_(a-1.0),handL=6*C_(a-1.6))
        else:c.update(x=.072*S_(a-.35)*g*(1 if v=='F' else -1)*1.-.012,hips=(6.4*S_(a-.3)+1.2)*1.,spine=-3.4*S_(a-.3),chest=-8.2*S_(a-.6)-1.5,head=5.0*S_(a-1.),armR=6*S_(a-.4)-2,foreR=7*S_(a-.9),handR=6*S_(a-1.5),armL=9*S_(a-.4)+1,foreL=8*S_(a-.9),handL=7*S_(a-1.5))
        return c
    return f
# ================= ① '멈춰': 주먹을 허리로 당겨 웅크렸다가, 한 걸음 크게 내디디며 손바닥을 내지른다 =================
def atk1(H,v):
    T=1.92;t1=.27;c1=.785;out=1.36
    if v=='S':
        segs=[(0,'S',VIS['S']),(t1,'SP',VIS['SP']),(c1,'SA',VIS['SA']),(out,'S',VIS['S'])]
        # 발 자리(세상): 가까운 발(R)은 한 걸음 물러나 -.86 에 버티고, 먼 발(L)만 내디딘다. 손바닥은 영웅(.97 m) 얼굴 앞에서 멈춘다
        R9=-.60;F=lambda dx=0.,dy=0.,r=0.:(dx,dy,r,0.)
        a=[(0,E()),(.06,E(rt=6,y=-.02,x=-.02,footR=F(-.02,.02,-6))),(.14,E(rt=7,x=-.15,y=-.10,hips=-2,spine=-2,chest=-3,head=3,armL=-6,foreL=10,armR=-4,footR=F(-.28,.12,-14))),(.22,E(rt=6,x=-.29,y=-.165,hips=-1,spine=-1,chest=0,head=2,armL=-16,foreL=24,handL=6,armR=-6,foreR=3,footR=F(R9,0,0))),(t1,E(rt=4,x=-.33,y=-.16,hips=-1,spine=-1,chest=2,head=1,armL=-24,foreL=34,handL=10,armR=-8,foreR=6,footR=F(R9)))]
        b=[(t1,E(rt=4,x=-.37,y=-.0,armL=-5,foreL=6,footR=F(-.43),footL=F(-.15))),(.36,E(rt=2,x=-.45,y=-.02,hips=2,spine=2,chest=5,head=-4,armL=-11,foreL=14,handL=5,armR=-13,foreR=8,handR=2,footR=F(-.43),footL=F(-.27,.07,8))),(.44,E(rt=1.5,x=-.52,y=-.04,hips=4,spine=3,chest=8,head=-7,armL=-14,foreL=18,handL=8,armR=-18,foreR=12,handR=4,footR=F(-.43),footL=F(-.36))),(.62,E(rt=0,x=-.56,y=-.06,hips=6,spine=4,chest=10,head=-10,armL=-19,foreL=25,handL=11,armR=-36,foreR=24,handR=5,footR=F(-.43),footL=F(-.36))),(c1,E(rt=0,x=-.58,y=-.065,hips=6.5,spine=4,chest=11,head=-11,armL=-20,foreL=27,handL=12,armR=-38,foreR=25,handR=5,footR=F(-.43),footL=F(-.34,.05,10)))]
        G=dict(footR=F(-.466),footL=F(-.60))
        c=[(c1,E(x=-0.660,y=.0,hips=-3,spine=-3,chest=-4,head=5,armL=-1,foreL=2,handL=4,footR=F(-.466),footL=F(-.60,.05,8))),(HIT,E(x=-0.690,y=-.09,hips=-6,spine=-4,chest=-6,head=10,armL=-15,foreL=-4,handL=8,rt=5,**G)),(.95,E(x=-0.660,y=-.12,hips=-7,spine=-5,chest=-8,head=11,armL=-14,foreL=-5,handL=2,rt=6,**G)),(1.10,E(x=-0.680,y=-.095,hips=-6,spine=-4,chest=-6,head=10,armL=-12,foreL=-4,handL=6,rt=1,**G)),(1.24,E(x=-0.685,y=-.095,hips=-6,spine=-4,chest=-6,head=9,armL=-15,foreL=-4,handL=7,**G)),(out,E(x=-0.700,y=-.0,hips=2,spine=1,chest=2,head=-1,armL=-14,foreL=16,handL=-6,footR=F(-.466),footL=F(-.76,.06,6)))]
        d=[(out,E(x=-.27,y=-.15,hips=-5,spine=-3,chest=-5,head=3,armL=14,foreL=8,footR=F(R9),footL=F(.10,.06,6))),(out+.10,E(x=-.22,y=-.12,hips=-2,spine=-1,chest=-1,head=0,armL=7,foreL=5,rt=3,footR=F(R9,.01,-6))),(out+.20,E(x=-.09,y=-.06,hips=1,spine=1,chest=2,head=-2,armL=3,foreL=2,handL=3,rt=4,footR=F(-.26,.11,-12))),(out+.31,E(x=-.01,y=-.045,chest=1,head=-1,rt=3)),(out+.40,E(y=-.02,chest=-1,head=1,rt=1.5)),(T,E())]
        return T,Play(H,segs,[a,b,c,d],T,tau=(.075,.08)),dict(snap=.72,hit=HIT,grow=GR())
    if v=='F':
        segs=[(0,'F',VIS['F']),(t1,'FP',VIS['FP']),(c1,'FA',VIS['FA']),(out,'F',VIS['F'])]
        a=[(0,E()),(.07,E(rt=6,y=-.01)),(.15,E(rt=7,y=-.07,hips=1,chest=-3,head=3,armR=-5,foreR=6)),(t1,E(rt=4,x=.02,y=-.14,chest=-4,head=4,armR=-12,foreR=26,handR=10,armL=8,foreL=-10))]
        b=[(t1,E(rt=4,y=.0,armR=-7,foreR=-9,handR=-6)),(.40,E(rt=1.5,x=.03,y=-.05,hips=-2,spine=-2,chest=-5,head=5,armR=-15,foreR=-17,handR=-11,armL=5,foreL=5)),(.62,E(x=.045,y=-.075,hips=-3,spine=-2,chest=-7,head=7,armR=-19,foreR=-21,handR=-13,armL=6,foreL=6)),(c1,E(x=.05,y=-.08,hips=-3,spine=-2,chest=-7.5,head=7.5,armR=-20,foreR=-22,handR=-13,armL=6,foreL=7))]
        c=[(c1,E(x=-.01,y=-.04,chest=2,head=-1,rt=5)),(HIT,E(x=-.015,y=-.055,hips=1,chest=3,head=-2,rt=6)),(.95,E(x=-.02,y=-.08,hips=1,chest=4,head=-3,foreR=-2,handR=-3,rt=6)),(1.10,E(x=-.015,y=-.06,hips=1,chest=3,head=-2,rt=1)),(1.24,E(x=-.015,y=-.06,hips=1,chest=3,head=-2)),(out,E(y=.0,chest=0,head=0,armR=4,foreR=6))]
        d=[(out,E(y=-.10,chest=2,head=-2,armR=-8,foreR=12)),(out+.20,E(y=-.05,chest=-1,head=1,armR=-2,foreR=2,rt=4)),(out+.36,E(y=-.02,rt=1.5)),(T,E())]
        G=GR(handR=[[0,1],[.80,.92],[HIT,1.12],[.95,1.17],[1.24,1.12],[out-.01,1],[out,1]])
        return T,Play(H,segs,[a,b,c,d],T,tau=(.075,.08)),dict(snap=.72,hit=HIT,grow=G)
    segs=[(0,'B',VIS['B']),(t1,'BP',VIS['BP']),(c1,'BA',VIS['BA']),(out,'B',VIS['B'])]
    a=[(0,E()),(.07,E(rt=6,y=-.01)),(.15,E(rt=7,y=-.07,hips=-1,chest=2,head=2,armL=5)),(t1,E(rt=4,x=-.02,y=-.12,chest=3,armR=-6,foreR=-12,armL=10,foreL=20,handL=10))]
    b=[(t1,E(rt=4)),(.44,E(rt=1.5,x=-.05,y=-.05,hips=2,spine=2,chest=5,armL=-8,foreL=10,handL=6,armR=4,foreR=-6)),(.62,E(x=-.065,y=-.075,hips=3,spine=2,chest=7,armL=-14,foreL=16,handL=8,armR=6,foreR=-9)),(c1,E(x=-.07,y=-.08,hips=3,spine=2,chest=7.5,armL=-15,foreL=17,handL=8,armR=6,foreR=-10))]
    c=[(c1,E(x=.03,y=-.110,hips=-1,chest=-2,rt=5)),(HIT,E(x=.05,y=-.130,hips=-2,spine=-1,chest=-3,armL=2,handL=4,rt=6)),(.95,E(x=.06,y=-.160,hips=-3,spine=-2,chest=-4,armL=2,handL=-3,rt=6)),(1.10,E(x=.05,y=-.140,hips=-2,spine=-1,chest=-3,armL=1,handL=2,rt=1)),(1.24,E(x=.05,y=-.140,hips=-2,spine=-1,chest=-3)),(out,E(x=.0,y=-.170,hips=2,chest=2,armL=-16,foreL=-10,armR=8,foreR=8))]
    d=[(out,E(y=-.05,chest=-2,armL=10,foreL=20,armR=-8)),(out+.20,E(y=-.05,chest=1,armL=2,foreL=3,rt=4)),(out+.36,E(y=-.02,rt=1.5)),(T,E())]
    return T,Play(H,segs,[a,b,c,d],T,tau=(.075,.08)),dict(snap=.72,hit=HIT,grow=GR(head=[[0,OFF]]))
# ================= ② 표지 메치기: 등짐 밧줄을 두 손으로 잡아 머리 위로 벗어 들었다가, 허리를 꺾어 땅에 메어친다 =================
def atk2(H,v):
    T=2.14;c1=.775;out=1.40
    if v=='S':
        A,B9=.47,1.66
        segs=[(0,'S',VIS['S']),(c1,'SA',VIS['SA']),(out,'S',VIS['S'])];gr=lambda w,r=0,l=0,gx=-.33:dict(kR=(w,gx,-.14,r),kL=(w,.20,-.30,l),eR=1);gs=lambda w,r=0,l=0:dict(kR=(w,-.13,-.24,r),kL=(1,-.25,-.10,l))
        # 치켜들며 한 걸음 물러섰다가(R -.86), 제자리에서 앞발을 구르며 짐을 영웅(.97 m) 코앞 바닥에 메어친다. 짐이 영웅을 덮지 않게 짐 가운데는 .5 m
        F=lambda dx=0.,dy=0.,r=0.:(dx,dy,r,0.);R9=-.60;L9=-.17
        a=[(0,E(pw=(0,.0,1.84,0))),(.10,E(rt=6,y=-.06,x=-.05,hips=-2,spine=-2,chest=-3,head=3,pw=(0,.0,1.84,0),footR=F(-.10,.06,-10),**gr(.35,-70,20,-.50))),
           (.17,E(rt=7,y=-.11,x=-.17,hips=-3,spine=-3,chest=-4,head=4,pw=(.3,-.12,1.80,0),footR=F(-.40,.11,-12),**gr(.8,-120,45,-.50))),
           (.24,E(rt=7,y=-.145,x=-.28,hips=-3,spine=-3,chest=-4,head=4,pw=(.65,-.27,1.78,0),footR=F(R9),**gr(1,-155,60,-.50))),
           (.32,E(rt=4,y=-.085,x=-.36,hips=1,spine=1,chest=1,head=0,pw=(1,-.37,2.0,6),footR=F(R9),footL=F(-.05,.07,6),**gr(1,-180,60,-.44))),
           (.40,E(rt=2,y=-.06,x=-.41,hips=3,spine=4,chest=5,head=-4,pw=(1,-.43,2.25,14),footR=F(R9),footL=F(L9),**gr(1,-195,60,-.37))),
           (.50,E(rt=1,y=-.07,x=-.44,hips=5,spine=6,chest=8,head=-8,pw=(1,-.47,2.39,20),footR=F(R9),footL=F(L9),**gr(1,-205,60))),
           (.68,E(rt=2,y=-.075,x=-.48,hips=6,spine=7,chest=10,head=-10,pw=(1,-.56,2.40,28),footR=F(R9),footL=F(L9),**gr(1,-205,60))),
           (c1,E(y=-.05,x=-.41,hips=1,spine=1,chest=1,head=0,pw=(1,.02,2.42,-22),footR=F(R9),footL=F(-.12,.12,12),**gr(1,-205,60)))]
        G=dict(footR=F(-.466),footL=F(-1.07))
        b=[(c1,E(y=.10,x=-0.83,hips=4,spine=3,chest=4,head=0,pw=(1,0.06,2.12,-46),footR=F(-.466),footL=F(-1.07,.12,12),armR=10,**gs(.7,60,0))),
           (.82,E(y=.03,x=-0.81,hips=-2,spine=-3,chest=-4,head=8,pw=(1,0.29,1.45,-82),footR=F(-.466),footL=F(-1.07,.05,6),armR=-2,**gs(0,60,-20))),
           (HIT,E(y=-.02,x=-0.78,hips=-6,spine=-6,chest=-8,head=14,pw=(1,0.34,.66,-106),armR=-14,foreR=-6,**G,**gs(0,10,-50))),
           (.93,E(y=-.05,x=-0.76,hips=-8,spine=-7,chest=-10,head=16,pw=(1,0.36,.58,-113),rt=7,armR=-20,foreR=-10,**G,**gs(0,10,-50))),
           (1.03,E(y=-.025,x=-0.77,hips=-7,spine=-6,chest=-8,head=15,pw=(1,0.35,.65,-102),rt=5,armR=-14,foreR=-6,**G,**gs(0,10,-50))),
           (1.22,E(y=-.035,x=-0.77,hips=-7,spine=-6,chest=-8,head=14,pw=(1,0.35,.60,-108),rt=1,armR=-12,foreR=-4,**G,**gs(0,10,-50))),
           (out,E(y=.0,x=-0.81,hips=-2,spine=-2,chest=-3,head=6,pw=(1,0.20,1.20,-82),armR=0,**G,**gs(0,30,-30)))]
        c=[(out,E(y=-.13,x=-.30,hips=-6,spine=-6,chest=-7,head=8,pw=(1,.12,1.40,-70),footR=F(R9),footL=F(-.21),**gr(.75,-120,30))),
           (1.47,E(y=-.10,x=-.32,hips=-2,spine=-2,chest=-2,head=3,pw=(1,.10,1.86,-48),footR=F(R9),footL=F(-.21),**gr(1,-165,45))),
           (1.55,E(y=-.075,x=-.30,hips=1,spine=1,chest=2,head=-1,pw=(1,.04,2.18,-24),footR=F(R9,.01,-4),footL=F(-.21),**gr(1,-205,60))),
           (1.66,E(y=-.03,x=-.19,hips=2,spine=2,chest=4,head=-3,pw=(1,-.14,2.18,4),footR=F(-.30,.11,-10),footL=F(-.21),**gr(1,-205,60))),
           (1.78,E(y=-.06,x=-.05,hips=-1,spine=-1,chest=-1,head=2,pw=(1,-.04,1.90,2),rt=5,footL=F(-.21),**gr(.9,-195,48))),
           (1.86,E(y=-.075,x=.0,hips=-2,spine=-2,chest=-3,head=4,pw=(.85,.0,1.80,0),rt=6,footL=F(-.10,.06,6),**gr(.75,-180,40))),
           (1.99,E(y=-.025,hips=0,spine=0,chest=1,head=-1,pw=(0,.0,1.84,0),rt=3,**gr(.2,-60,0))),(T,E(pw=(0,.0,1.84,0),**gr(0)))]
        return T,Play(H,segs,[a,b,c],T,tau=(.07,.075)),dict(snap=.72,hit=HIT,grow=GR(**swap(A,B9)))
    m=1. if v=='F' else -1.;A,B9=.47,1.66;NR,FR=('R','L') if m>0 else ('L','R');P0=H.base(v)[1];r0={x:P0['hand'+x][:2]-P0['halo'][:2] for x in 'RL'}
    g9=lambda gx,gy,r:dict(kR=(1,-gx,gy,-r),kL=(1,gx,gy,r));g0=dict(kR=(1,*r0['R'],0),kL=(1,*r0['L'],0))   # 두 손이 옆으로 돌아 올라가 짐 밧줄을 잡는 길(가슴 신호를 가로지르지 않게)
    one=lambda gx,gy,r,X,Y,q:{'k'+NR:(1,-gx*m,gy,-r*m),'w'+FR:(1,X*m,Y,q*m)}                                   # 가까운 손만 짐을 쥐고 먼 손은 바깥에서 균형을 잡는다
    hx,hy=(0.,1.82) if v=='F' else (-.01,1.72);SPv='FP' if v=='F' else 'BP';up,hh=(0.,-.12) if v=='F' else (-.18,-.01)
    segs=[(0,v,VIS[v]),(c1,SPv,VIS[SPv]),(out,v,VIS[v])]
    a=[(0,E(pw=(0,hx,hy,0),**g0)),(.09,E(rt=6,y=-.05,chest=-1.5*m,head=2,pw=(0,hx,hy,0),**g9(.56,-.46,35))),(.16,E(rt=7,y=-.085,chest=-2.4*m,head=2.5,pw=(.2,hx,hy-.03,0),**g9(.60,-.20,95))),(.23,E(rt=7,y=-.10,chest=-3*m,head=3,pw=(.7,hx,hy-.03,0),**g9(.36,-.06,150))),
       (.36,E(rt=3,y=.0,x=.02*m,hips=-2*m,chest=-3*m,head=2,pw=(1,.05*m,2.08+up,-6*m),**g9(.26,hh,150))),(.50,E(rt=1,y=.03,x=.05*m,hips=-3*m,spine=-2*m,chest=-6*m,head=4*m,pw=(1,.14*m,2.36+up,-14*m),**g9(.25,hh,150))),
       (.70,E(rt=2,y=.035,x=.07*m,hips=-4*m,spine=-3*m,chest=-8*m,head=5*m,pw=(1,.20*m,2.38+up,-20*m),**g9(.25,hh,150))),(c1,E(y=.0,x=.0,hips=0,chest=0,head=0,pw=(1,-.28*m,2.24+up*.5,38*m),**g9(.24,hh,120)))]
    lx=0. if v=='F' else .12
    hd=(lambda gx,gy,r,Y:g9(gx,gy,r)) if v=='F' else (lambda gx,gy,r,Y:one(gx,gy,r,.10,Y,-30))   # 뒤에서는 먼 손이 가슴 앞(몸 뒤)에 숨는다: 두건 위로 주먹만 솟지 않게
    b=[(c1,E(y=.02,x=-.01*m,hips=2*m,spine=2*m,chest=4*m,head=-3*m,pw=(1,-(.50+lx)*m,1.90,66*m),**hd(.24,-.12,90,1.30))),(HIT,E(y=-.11,x=-.06*m,hips=6*m,spine=6*m,chest=13*m,head=-13*m,pw=(1,-(.54+lx)*m,.64,142*m),**hd(.24,-.12,20,1.08))),
       (.93,E(y=-.14,x=-.07*m,hips=7*m,spine=7*m,chest=15*m,head=-14*m,pw=(1,-(.55+lx)*m,.56,149*m),rt=7,**hd(.24,-.12,20,1.08))),(1.03,E(y=-.11,x=-.065*m,hips=6*m,spine=6*m,chest=13*m,head=-13*m,pw=(1,-(.54+lx)*m,.63,140*m),rt=5,**hd(.24,-.12,20,1.08))),
       (1.22,E(y=-.125,x=-.065*m,hips=6*m,spine=6*m,chest=14*m,head=-13*m,pw=(1,-(.54+lx)*m,.58,145*m),rt=1,**hd(.24,-.12,20,1.08))),(out,E(y=-.06,x=-.04*m,hips=3*m,spine=3*m,chest=6*m,head=-5*m,pw=(1,-(.56+lx)*m,1.20,104*m),**one(.24,-.12,60,.46,1.12,10)))]
    c=[(out,E(y=-.08,x=-.03*m,hips=3*m,spine=2*m,chest=5*m,head=-4*m,pw=(1,-(.56+lx)*m,1.45,90*m),**one(.24,-.12,80,.50,1.22,20))),(1.475,E(y=-.03,x=-.01*m,hips=1*m,spine=1*m,chest=2*m,head=-2*m,pw=(1,-(.62+lx*.5)*m,1.90+up*.5,64*m),**one(.27,-.10,110,.58,1.42,45))),(1.56,E(y=.0,x=.0,hips=0,chest=0,head=0,pw=(1,-.22*m,2.20+up,30*m),**one(.24,-.12,150,.62,1.60,70))),
       (1.66,E(y=.0,x=.02*m,hips=-1*m,chest=-2*m,head=1*m,pw=(1,.0,2.16+up,-4*m),**g9(.27,-.08,150))),(1.80,E(y=-.07,chest=0,head=2,pw=(.9,hx,hy-.03,0),rt=6,**g9(.36,-.06,150))),(1.90,E(y=-.06,chest=0,head=1,pw=(.4,hx,hy-.02,0),rt=5,**g9(.60,-.22,90))),(2.0,E(y=-.025,rt=3,pw=(0,hx,hy,0),**g9(.55,-.50,30))),(T,E(pw=(0,hx,hy,0),**g0))]
    G=GR(**swap(A,B9));
    if v=='B':G['head']=[[0,OFF],[.30,OFF],[.301,1],[1.80,1],[1.801,OFF]]
    return T,Play(H,segs,[a,b,c],T,tau=(.07,.075)),dict(snap=.72,hit=HIT,grow=G)
# ================= ③ 파란불: 두 손으로 가슴 신호를 가려 웅크려 떨다가, 활짝 펴며 신호를 드러낸다 =================
def cast(H,v):
    T=2.30;S=v=='S';k=1. if S else .5;g=-1. if v=='B' else 1.
    hd=dict(S=lambda w:dict(sR=(w,-.18,-.19,80),sL=(w,.17,-.19,95)),F=lambda w:dict(sR=(w,-.165,-.175,80),sL=(w,.165,-.195,-87)),B=lambda w:dict(sR=(w,-.24,-.164,70),sL=(w,.24,-.184,-70)))[v]   # 신호 윗변 가운데에서 잰 손목 자리
    if S:op=dict(armR=-60,foreR=-24,handR=-20,armL=34,foreL=-20,handL=20)
    elif v=='F':op=dict(armR=-50,foreR=-26,handR=-20,armL=52,foreL=28,handL=20)
    else:op=dict(armR=-42,foreR=-22,handR=-16,armL=44,foreL=24,handL=16)
    cl=lambda q:{n:x*q for n,x in op.items()}
    a=[(0,E(**hd(0))),(.10,E(rt=7,y=-.03,chest=1*k,head=1,**hd(.0))),(.28,E(rt=4,y=-.10,x=-.02*k,hips=-3*k,spine=-4*k,chest=-6*k,head=(-8*k)*(1 if S else 0),**hd(1))),
       (.50,E(y=-.155,x=-.03*k,hips=-5*k,spine=-7*k,chest=-9*k,head=(-13 if S else 0),**hd(1))),(.84,E(y=-.175,x=-.03*k,hips=-6*k,spine=-8*k,chest=-10*k,head=(-15 if S else 0),**hd(1))),(.91,E(y=-.15,x=-.03*k,hips=-4*k,spine=-6*k,chest=-7*k,head=(-10 if S else 0),**hd(.95))),
       (REL,E(y=.03,x=.02*k,hips=4*k,spine=5*k,chest=9*k,head=(9 if S else 0),rt=6,**cl(1.12),**hd(0))),(1.08,E(y=.045,x=.02*k,hips=5*k,spine=6*k,chest=11*k,head=(12 if S else 0),rt=5,**cl(1.0),**hd(0))),
       (1.40,E(y=.03,x=.02*k,hips=4*k,spine=5*k,chest=10*k,head=(10 if S else 0),rt=1,**cl(.95),**hd(0))),(1.70,E(y=-.05,hips=-1*k,spine=-1*k,chest=-2*k,head=(-1 if S else 0),rt=2,**cl(.2),**hd(0))),(1.98,E(y=-.015,chest=.6*k,**cl(-.05),**hd(0))),(T,E(**hd(0)))]
    def ex(t,i):
        q=smooth((t-.26)/.2)*(1-smooth((t-.88)/.05));return dict(x=np.array([(.0035+.004*smooth((t-.5)/.35))*q*S_(PI2*9.7*t)]),chest=np.array([(.5+.7*smooth((t-.5)/.35))*q*S_(PI2*8.3*t+1)]),head=np.array([.8*q*S_(PI2*7.1*t+2)]),rt=np.array([2.6*q]))
    segs=[(0,v,VIS[v])];G=GR(soff=flick((.30,.36),(.46,.50),(.58,.66),(.72,.76),(.80,.95)),sig=[[0,1],[.90,1],[REL,1.42],[1.06,1.30],[1.40,1.28],[1.72,1],[T,1]])
    if v=='B':G['head']=[[0,OFF]]
    return T,Play(H,segs,[a],T,extra=ex),dict(snap=.90,hit=REL,grow=G)
# ================= 맞음: 표지가 와르르 젖혀지고, 손으로 앞을 막으며 버틴다 =================
def hit(H,v):
    S=v=='S';k=1. if S else .6;g=1. if v!='B' else -1.;T=.62
    a=[(0,E()),(.05,E(x=-.075*k,y=.012,hips=5*k,spine=5*k,chest=9*k,head=13*k*(1 if S else 1),armR=14*k,foreR=10*k,handR=8,armL=(22 if S else -10*k),foreL=(16 if S else -8),handL=8,rt=9)),(.15,E(x=-.10*k,y=-.075,hips=2*k,spine=2*k,chest=3*k,head=-5*k,armR=5*k,foreR=4*k,armL=(12 if S else -4),foreL=(18 if S else -3),handL=10,rt=8)),
       (.32,E(x=-.035*k,y=-.05,hips=-2*k,spine=-1*k,chest=-3*k,head=2*k,armR=-2,armL=(3 if S else 1),foreL=(4 if S else 1),rt=4)),(T,E())]
    return T,Play(H,[(0,v,VIS[v])],[a],T),dict(grow=GR(soff=flick((.05,.09),(.14,.17)),**({'head':[[0,OFF]]} if v=='B' else {})))
# ================= 쓰러짐: 맞아 젖혀지며 신호가 깜박이다 꺼지고, 무릎이 풀린 몸을 등짐이 앞으로 끌고 넘어간다 =================
def death(H,v,keys=False):
    T=2.9
    a=[(0,E()),(.07,E(x=-.09,y=.01,hips=6,spine=6,chest=11,head=15,armR=16,foreR=12,armL=26,foreL=18,handL=10,rt=9)),
       (.22,E(x=-.13,y=-.05,hips=5,spine=4,chest=7,head=4,armR=8,foreR=8,armL=16,foreL=20,rt=7,footR=(-.04,0,0,0))),
       (.42,E(x=-.06,y=-.07,hips=1,spine=0,chest=-2,head=-8,armR=2,foreR=2,armL=2,foreL=6,handL=-8,rt=4)),
       (.60,E(x=-.0,y=-.10,hips=-3,spine=-4,chest=-7,head=-16,armR=-4,foreR=-6,armL=-14,foreL=-12,handL=-20,rt=2)),
       (.78,E(x=.12,y=-.42,hips=-12,spine=-10,chest=-14,head=-18,armR=-2,foreR=4,armL=-6,foreL=-6,handL=-10,rt=6,footR=(-.03,-.10,-30,0),footL=(-.08,-.08,-26,0))),
       (.90,E(x=.34,y=-.60,hips=-34,spine=-15,chest=-18,head=-6,armR=26,foreR=20,armL=24,foreL=20,handL=10,rt=7,footR=(-.06,-.13,-52,0),footL=(-.18,-.12,-50,0))),
       (1.02,E(x=.47,y=-.77,hips=-56,spine=-16,chest=-14,head=4,armR=60,foreR=26,handR=6,armL=52,foreL=30,handL=14,rt=9,footR=(-.09,-.14,-64,0),footL=(-.30,-.13,-62,0))),
       (1.12,E(x=.48,y=-.72,hips=-53,spine=-14,chest=-12,head=10,armR=56,foreR=24,handR=6,armL=48,foreL=28,handL=14,rt=6,footR=(-.09,-.14,-64,0),footL=(-.30,-.13,-62,0))),
       (1.28,E(x=.50,y=-.785,hips=-57,spine=-16,chest=-14,head=2,armR=62,foreR=27,handR=6,armL=54,foreL=31,handL=14,rt=3,footR=(-.09,-.14,-66,0),footL=(-.30,-.13,-64,0))),
       (1.62,E(x=.50,y=-.78,hips=-56,spine=-15,chest=-13,head=5,armR=60,foreR=26,handR=2,armL=53,foreL=31,handL=8,rt=0,footR=(-.09,-.14,-66,0),footL=(-.30,-.13,-64,0))),
       (2.10,E(x=.51,y=-.80,hips=-58,spine=-16,chest=-15,head=-2,armR=63,foreR=28,handR=8,armL=55,foreL=32,handL=16,footR=(-.09,-.14,-66,0),footL=(-.30,-.13,-64,0))),
       (T,E(x=.51,y=-.802,hips=-58,spine=-16,chest=-15,head=-3,armR=63,foreR=28,handR=8,armL=55,foreL=32,handL=16,footR=(-.09,-.14,-66,0),footL=(-.30,-.13,-64,0)))]
    if keys:return a
    off=flick((.06,.11),(.17,.20),(.29,.36),(.42,.45),end=.55);eye=flick((.44,.48),(.57,.60),end=.65)   # 신호가 꺼지면 눈빛도 뒤따라 꺼진다
    bd=BD({0:[(.80,0,0,0),(1.02,15,10,6)],2:[(.80,0,0,0),(1.02,13,9,6)],1:[(.80,0,0,0),(1.02,11,8,6)],11:[(.66,0,0),(.98,60,22),(1.12,78,40),(1.3,68,26)]})
    if v=='S':return T,Play(H,[(0,'S',VIS['S'])],[a],T),dict(grow=GR(soff=off,dim=eye),bend=bd)
    if v=='F':
        SW=.66;b=[(0,E()),(.07,E(x=-.04,y=.01,hips=3,chest=6,head=9,armR=-10,foreR=-8,armL=16,foreL=10,rt=9)),(.22,E(x=-.05,y=-.06,hips=2,chest=3,head=-5,armR=-4,armL=8,foreL=6,rt=7)),(.42,E(x=.01,y=-.08,hips=-1,chest=-3,head=6,armR=2,armL=-2,rt=4)),(SW,E(x=.05,y=-.22,hips=-5,spine=-4,chest=-9,head=-10,armR=6,armL=-6,rt=3))]
        return T,Play(H,[(0,'F',VIS['F']),(SW,'S',VIS['S'])],[b,a],T,tau=(.08,.10)),dict(grow=GR(soff=off,dim=eye),bend=bd)
    b=[(0,E()),(.07,E(x=.04,y=.01,hips=-3,chest=-6,armR=-16,foreR=-8,armL=10,foreL=8,rt=9)),(.22,E(x=.05,y=-.06,hips=-2,chest=-3,armR=-8,armL=4,rt=7)),(.42,E(x=-.03,y=-.12,hips=3,spine=2,chest=4,armR=-3,armL=2,rt=4)),
       (.58,E(x=-.03,y=-.32,hips=1,spine=-1,chest=-2,armR=2,armL=10,foreL=6,rt=4,flat=0,flipR=1)),
       (.72,E(x=.07,y=-.45,hips=-15,spine=-8,chest=-9,armR=12,foreR=6,armL=34,foreL=14,rt=6,flat=.0,flipR=1,footR=(-.07,.0,-8,0),footL=(-.16,0,-8,0))),
       (.86,E(x=.23,y=-.64,hips=-46,spine=-10,chest=-9,armR=24,foreR=10,armL=86,foreL=22,handL=10,rt=7,flat=1,flipR=1,footR=(-.38,.04,-40,0),footL=(-.70,-.03,-44,0))),
       (.98,E(x=.34,y=-.83,hips=-77,spine=-8,chest=-6,armR=12,foreR=14,armL=142,foreL=12,handL=6,rt=9,flat=1,flipR=1,footR=(-.37,.04,-70,0),footL=(-.80,-.10,-76,0))),
       (1.08,E(x=.35,y=-.775,hips=-71,spine=-7,chest=-5,armR=20,foreR=10,armL=138,foreL=16,handL=10,rt=6,flat=1,flipR=1,footR=(-.37,.05,-68,0),footL=(-.80,-.10,-76,0))),
       (1.24,E(x=.36,y=-.84,hips=-78,spine=-8,chest=-7,armR=10,foreR=16,armL=144,foreL=12,handL=6,rt=3,flat=1,flipR=1,footR=(-.375,.03,-72,0),footL=(-.81,-.10,-76,0))),
       (1.60,E(x=.36,y=-.835,hips=-77,spine=-8,chest=-6,armR=12,foreR=15,armL=143,foreL=13,handL=7,flat=1,flipR=1,footR=(-.375,.03,-72,0),footL=(-.81,-.10,-76,0))),
       (2.10,E(x=.365,y=-.85,hips=-79,spine=-8,chest=-7,armR=9,foreR=17,armL=145,foreL=12,handL=6,flat=1,flipR=1,footR=(-.375,.02,-73,0),footL=(-.81,-.10,-76,0))),(T,E(x=.365,y=-.852,hips=-79,spine=-8,chest=-7,armR=9,foreR=17,armL=145,foreL=12,handL=6,flat=1,flipR=1,footR=(-.375,.02,-73,0),footL=(-.81,-.10,-76,0)))]
    bd=BD({0:[(.62,0,0,0),(.98,22,8,6)],1:[(.62,0,0,0),(.98,20,8,6)],3:[(.62,0,0,0),(.98,60,14,0)],2:[(.62,0,0,0),(.98,-30,-6,-4)],6:[(.62,0,0),(.98,-18,-4)],4:[(.62,0,0,0),(.98,10,4,0)]})   # 옆으로 누우면 자락도 다리 위로 눕는다
    return T,Play(H,[(0,'B',VIS['B'])],[b],T),dict(grow=GR(soff=off,head=[[0,OFF]],tD0=[[0,1],[.68,1],[.83,OFF]]),bend=bd)   # 왼쪽 끝자락은 넘어지는 사이 몸 밑으로 접혀 든다(다리 위로 혼자 서지 않게)
def all_clips(K,vis):
    """ONLY=atk2S,castF … 이면 그 동작만 새로 굽고 나머지는 지난 판에서 가져온다(미리보기용. 마지막 판은 늘 전부 새로)"""
    import os,pickle
    VIS.update(vis);H=Hum(K,{});H.sag.update(dict(F=1,FP=1,FA=1,B=-1,BP=-1,BA=-1));CF='/tmp/b72/cache/clips.pkl';only=[x for x in os.environ.get('ONLY','').split(',') if x];out,meta=pickle.load(open(CF,'rb')) if only else ({},{});ok=lambda n:not only or n in only
    for v in 'SFB':
        w='W' if v=='S' else v;HB={'head':[[0,OFF]]} if v=='B' else {}
        for n,T,u,fn,m in(('idle',TI,v,idle(H,v),{}),('walk',TW,w,walk(H,w),dict(speed=VW))):
            if not ok(n+v):continue
            p=Play(H,[(0,u,VIS[u])],None,T,loop=True,fn=fn);c,x=bake(K,T,p.segs,p,loop=True,fps=30 if n=='walk' else 20,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],grow=GR(**HB),**m)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            if not ok(n+v):continue
            T,p,m=g(H,v);c,x=bake(K,T,p.segs,p,lag=False);out[n+v]=c;meta[n+v]=dict(**m,**x)
            if len(p.segs)>1 and '-v' in sys.argv:
                for q in jump(H,p):print(n+v,*q)
    pickle.dump((out,meta),open(CF,'wb'));return out,meta
