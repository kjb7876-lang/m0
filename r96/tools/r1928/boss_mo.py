"""옥상 인과보관인 동작. 떨어진 것을 주워 상자에 넣는 보관인: 상자가 먼저 덜컥이면 고개가 천천히 돌아가고, 손은 물건을 줍듯 조심스럽다가 갑자기 낚아챈다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/b75']
from mfw import *
HIT=.86;REL=.98;VIS={}
def kin(C):return KinL(C)
# ================= 서 있기: 숨 → 상자가 덜컥 → 고개가 천천히 그쪽으로 → 앞손이 무언가를 집듯 오므렸다 편다 =================
TI=5.2
def idle(H,v):
    S=v=='S';k=1. if S else .6;g=-1. if v=='B' else 1.
    def f(t,i):
        a=PI2*t/TI;b=2*a;r=env(t,1.30,1.42,1.62,2.05);q=env(t,1.75,2.55,3.35,4.45);p=env(t,2.55,3.05,3.35,3.75);p2=env(t,3.45,3.60,3.72,4.3)
        c=dict(y=-.016+.016*S_(b-1.2)-.022*q,x=(.020 if S else .024)*S_(a-.4),hips=1.0*S_(a-.2)*k,spine=1.1*S_(b-1.5)*k-.8*q*k,chest=2.1*S_(b-1.9)*k+1.2*S_(a-.5)*k-1.5*q*k,
            head=((-1.2*S_(b-2.2)-14.*q+4.*r) if S else (1.*S_(a-.8)-12.*q+4.*r)*g),rt=8.5*r,
            armR=1.6*S_(b-2.2)*k-2.*q,foreR=2.0*S_(b-2.7)*k+3.*q,handR=2.2*S_(b-3.1)*k,gR=5*S_(b-3.0)+4*q,
            armL=(-1.5*S_(b-2.3)+9.*q)*k,foreL=(-1.8*S_(b-2.8)+13.*q)*k,handL=(-2.*S_(b-3.2)-9.*q)*k,gL=5*S_(b-3.4)-16.*q+42.*p-8.*p2)
        return c
    return f
# ================= 걷기: 상자 무게에 앞으로 쏠려, 한 발씩 더듬듯 길게 내딛는다. 앞손은 늘 바닥 쪽을 훑는다 =================
TW,VW=1.30,.92
def walk(H,v):
    S=v=='S';ST=.60;A=VW*(.88 if S else .62)*TW*ST/2;g=-1. if v=='B' else 1.
    # 원화의 두 발 벌림을 가운데로 모은다
    W0,P0=H.base(v);mid=(P0['ftR'][0]+P0['ftL'][0])/2;CX={x:(mid-P0['ft'+x][0])+(.03 if x=='L' else -.01) for x in 'RL'};lo=dict(R=0.,L=-.10 if v=='F' else 0.)   # 앞 원화의 L 발은 한 걸음 뒤(그림에서 11cm 위)에 그려져 있다: 걸을 때는 바닥으로 내린다(다리가 그만큼 짧게 그려져 있어 엉덩이도 함께 낮춰야 닿는다)
    def f(t,i):
        p=t/TW;a=PI2*p;b=2*a;c={}
        for x,q in(('R',0.),('L',.5)):
            s,l,r=gait(p+q,ST)
            if S:c['foot'+x]=(CX[x]+A*s,.17*l+.045*max(0.,-r),(12 if r>0 else 30)*r,0.)
            else:c['foot'+x]=((.03 if x=='R' else -.03),(.19 if v=='F' and x=='R' else .245)*l+lo[x],(12 if r>0 else 28)*r,A*s-(.24*l if v=='F' else 0.))   # 앞 원화는 허벅지가 짧게 그려져 있다: 드는 발을 뒤로 접어 올려야 허벅지가 눕지 않는다
        if S:c.update(y=-.075-.030*C_(b-.5),x=.02+.014*S_(b-.4),hips=-3.+1.6*S_(b-.9),spine=-2.+1.5*S_(b-1.3),chest=-3.+2.4*S_(b-1.5),head=4.-2.4*S_(b-2.0),
            armR=-11*C_(a-.35)+1,foreR=-12*C_(a-1.0),handR=-8*C_(a-1.6),gR=-6*S_(a),armL=12*C_(a-.35)+1,foreL=9*C_(a-1.0)+3,handL=8*C_(a-1.6),gL=-8*C_(a-1.2))
        else:c.update(y=(-.108 if v=='F' else -.045)-.030*C_(b-.5),x=.088*S_(a-.35)*(-1.),hips=-7.4*S_(a-.3),spine=4.2*S_(a-.3),chest=10.*S_(a-.6),head=-5.6*S_(a-1.),armR=-8*S_(a-.5)-1.,foreR=-9*S_(a-1.),handR=-7*S_(a-1.6),gR=7*S_(a-1.),armL=-8*S_(a-.5)+1.,foreL=-9*S_(a-1.),handL=-7*S_(a-1.6),gL=-7*S_(a-1.))
        return c
    return f
# ================= ① 낚아채기: 바닥에 붙어 앞손으로 거리를 재다가, 낮고 길게 몸을 던져 위아래 손으로 움켜쥐고 제 품으로 채어 온다 =================
def seq(H,L,parts,T,**k):
    return Play(H,[(t,q,VIS[q]) for t,q in L],parts,T,**k)
def atk1(H,v):
    T=2.0;c1=.785;m=dict(snap=.72,hit=HIT)
    if v=='S':
        t1,c2,out=.24,1.20,1.58;R=lambda *a,**k:W9('SP','R',*a,**k);L=lambda *a,**k:W9('SP','L',*a,**k);r=lambda *a,**k:W9('SA','R',*a,**k);l=lambda *a,**k:W9('SA','L',*a,**k);f=(-.10,0,0,0)
        a=[(0,E()),(.07,E(rt=9,y=-.01,head=-3)),(.15,E(rt=7,y=-.05,x=.02,hips=-2,spine=-1,chest=-3,head=-9,armL=6,foreL=12,gL=-10)),(t1,E(rt=4,y=-.13,x=-.04,hips=-3,spine=-2,chest=-4,head=-5,armL=14,foreL=18,armR=10,foreR=10))]
        b=[(t1,E(x=-.04,y=.02,rt=4,wR=R(.28,.70,-70,w=0),wL=L(.86,1.10,-20,w=0))),(.36,E(rt=2,x=-.18,y=-.12,hips=-3,spine=-1,chest=-1,head=3,wR=R(.28,.62,-75),wL=L(.84,1.02,-18),gL=-18,gR=-8)),
           (.48,E(rt=1,x=-.27,y=-.22,hips=-8,spine=-3,chest=-4,head=11,wR=R(.26,.49,-85),wL=L(.80,.84,-14),gL=-28,gR=-15)),(.57,E(x=-.26,y=-.22,hips=-8,spine=-3,chest=-5,head=9,wR=R(.26,.49,-85),wL=L(.88,.80,-22),gL=6,gR=-15)),
           (.70,E(rt=3,x=-.33,y=-.27,hips=-9,spine=-4,chest=-4,head=16,wR=R(.22,.46,-88),wL=L(.70,.78,-4),gL=-32,gR=-20)),(c1,E(x=-.10,y=-.14,hips=-9,spine=-4,chest=-9,head=10,wR=R(.55,.95,-10),wL=L(.92,.86,0),gL=-25,gR=-25))]
        c=[(c1,E(x=-.16,y=-.08,hips=-4,chest=-5,head=6,wR=r(.84,1.60,12),wL=l(.76,.76,10),gR=-28,gL=-28,footL=f)),(.825,E(x=-.06,y=-.08,hips=-5,chest=-7,head=6,wR=r(1.02,1.56,-8),wL=l(.86,.62,12),gR=-28,gL=-28,footL=f)),(HIT,E(x=-.03,y=-.09,hips=-5,chest=-8,head=7,wR=r(1.06,1.43,-42),wL=l(.86,.56,22),gR=-8,gL=-15,footL=f)),
           (.93,E(x=.0,y=-.13,hips=-6,chest=-10,head=9,wR=r(1.05,1.33,-58),wL=l(.84,.58,38),gR=30,gL=26,bu=.06,footL=f)),(1.04,E(x=-.04,y=-.10,hips=-5,chest=-8,head=8,wR=r(1.0,1.33,-55),wL=l(.80,.62,40),gR=32,gL=28,rt=6,footL=f)),(1.12,E(x=-.08,y=-.10,hips=-3,chest=-5,head=6,wR=r(.94,1.34,-50),wL=l(.76,.68,40),gR=32,gL=28,rt=3,footL=f)),
           (c2,E(x=-.18,y=-.08,hips=2,chest=2,head=0,wR=r(.62,1.26,-25),wL=l(.56,.88,35),gR=32,gL=28,footL=f))]
        d=[(c2,E(x=-.08,y=-.06,hips=-2,chest=-2,wR=R(.52,1.14,-20),wL=L(.70,1.02,30),gR=30,gL=28)),(1.32,E(rt=6,x=-.11,y=-.09,hips=2,chest=5,head=-12,wR=R(.20,1.02,-5),wL=L(.55,1.0,50),gR=30,gL=28,bu=.03)),(1.44,E(rt=3,x=-.09,y=-.07,hips=1,chest=3,head=-14,wR=R(.20,1.0,-10),wL=L(.58,.98,40),gR=26,gL=24)),(out,E(x=-.05,y=-.02,head=-5,wR=R(.26,1.05,-40,w=.2),wL=L(.80,1.1,-10,w=.2),gR=8,gL=8))]
        e=[(out,E(x=.0,y=-.12,hips=-3,chest=-3,head=-4,armL=12,foreL=14,armR=8,foreR=8)),(1.78,E(y=-.035,chest=-1,head=-3,armL=3,foreL=4,rt=3)),(T,E())]
        return T,seq(H,[(0,'S'),(t1,'SP'),(c1,'SA'),(c2,'SP'),(out,'S')],[a,b,c,d,e],T),m
    if v=='F':
        t1,out=.26,1.28;r=lambda *a,**k:W9('FA','R',*a,**k);l=lambda *a,**k:W9('FA','L',*a,**k)
        a=[(0,E()),(.07,E(rt=9,y=-.01)),(.16,E(rt=7,y=-.07,x=.02,chest=2,head=-6,armR=-4,armL=10,foreL=6)),(t1,E(rt=4,y=-.15,x=.02,chest=2,head=-4,armR=0,armL=22,foreL=12))]
        b=[(t1,E(y=.04,armL=8,foreL=4)),(.38,E(x=.03,y=-.05,hips=1,chest=3,head=-6,armL=26,foreL=36,handL=8,gL=-26,gR=-12,armR=-3,rt=2)),(.50,E(x=.05,y=-.09,hips=1,chest=4,head=-9,armL=30,foreL=46,handL=8,gL=-28,gR=-22,armR=3)),(.59,E(x=.04,y=-.09,hips=1,chest=3,head=-7,armL=28,foreL=43,handL=8,gL=-24,gR=16,armR=-3)),
           (.71,E(x=.07,y=-.13,hips=2,chest=6,head=-10,armL=33,foreL=54,handL=10,gL=-32,gR=-32,armR=6,rt=3)),(c1,E(x=.02,y=-.08,chest=-2,head=0,armL=30,foreL=14,gL=-25,gR=-30,armR=-4))]
        c=[(c1,E(flatL=1,eL=1,x=.02,y=-.06,chest=2,armR=-14,armL=34,foreL=10,gR=-30,gL=-30)),(HIT,E(flatL=1,eL=1,x=.09,y=-.21,hips=-5,spine=-2,chest=-9,head=12,wR=r(-.27,.98,-58),wL=l(.47,.86,-122),gR=-18,gL=-18)),(.94,E(flatL=1,eL=1,x=.10,y=-.26,hips=-5,spine=-2,chest=-10,head=13,wR=r(-.19,.92,-58),wL=l(.38,.80,-124),gR=30,gL=30,bu=.07)),
           (1.06,E(flatL=1,eL=1,x=.08,y=-.21,hips=-4,spine=-1,chest=-8,head=10,wR=r(-.20,.96,-58),wL=l(.37,.84,-124),gR=32,gL=32,rt=5)),(out,E(flatL=1,eL=1,x=.02,y=-.09,hips=0,chest=0,head=0,wR=r(-.28,1.12,-62),wL=l(.34,1.04,-116),gR=30,gL=30,rt=2))]
        for i,w in((0,0),):c[i][1].update(wR=(0,*c[1][1]['wR'][1:]),wL=(0,*c[1][1]['wL'][1:]))
        d=[(out,E(y=-.13,wR=W9('F','R',-.30,1.10,-70),wL=W9('F','L',.28,1.06,-110),gR=25,gL=25,eL=1)),(1.46,E(y=-.08,head=-8,wR=W9('F','R',-.36,1.06,-80,w=.7),wL=W9('F','L',.34,1.04,-100,w=.7),gR=16,gL=16,eL=1)),(1.72,E(y=-.03,head=-3,wR=W9('F','R',-.6,1.0,-100,w=0),wL=W9('F','L',.6,1.0,-80,w=0),eL=1,rt=3)),(T,E(eL=1))]
        g=dict(handR=[[0,1],[t1,1],[.71,1.12],[c1,1.1],[c1+.001,1.22],[HIT,1.36],[1.06,1.30],[out,1.12],[1.6,1]],handL=[[0,1],[c1,1],[c1+.001,1.05],[HIT,1.32],[1.06,1.28],[out,1.10],[1.6,1]])
        return T,seq(H,[(0,'F'),(t1,'FP'),(c1,'FA'),(out,'F')],[a,b,c,d],T),dict(**m,sink=.5,grow=g)
    t1,out=.26,1.30
    a=[(0,E()),(.07,E(rt=9,y=-.01)),(.16,E(rt=7,y=-.08,x=-.02,armR=-6,armL=6)),(t1,E(rt=4,y=-.20,armR=-16,armL=16,foreR=-6,foreL=6))]
    q=lambda **k:E(flat=1,**k)
    b=[(t1,q(y=.03)),(.40,q(y=-.07,x=-.03,hips=2,chest=3,armR=-14,foreR=-8,armL=10,foreL=6,gR=-22,gL=-22,rt=2)),(.56,q(y=-.12,x=.0,hips=0,chest=0,armR=-20,foreR=-12,armL=20,foreL=12,gR=-6,gL=-6)),(.71,q(y=-.17,x=.02,hips=-1,chest=-2,armR=-26,foreR=-14,armL=26,foreL=14,gR=-32,gL=-32,rt=3)),(c1,q(y=-.02,armR=-60,foreR=-20,armL=60,foreL=20,gR=-28,gL=-28))]
    c=[(c1,E(y=-.16,armR=34,armL=-34,foreR=6,foreL=-6,gR=-9,gL=-9)),(HIT,E(y=.02,x=.0,hips=1,chest=1,armR=-6,foreR=-14,handR=-10,armL=6,foreL=14,handL=10,gR=-6,gL=-6)),(.94,E(y=-.02,hips=1,chest=1,armR=-10,foreR=-22,handR=-22,armL=10,foreL=22,handL=22,gR=9,gL=9,bu=.07)),
       (1.08,E(y=-.05,armR=-2,foreR=-20,handR=-20,armL=2,foreL=20,handL=20,gR=10,gL=10,rt=5)),(out,E(y=-.10,armR=34,foreR=6,armL=-34,foreL=-6,gR=8,gL=8,rt=2))]
    d=[(out,E(y=-.14,armR=-62,foreR=4,armL=62,foreL=-4,gR=20,gL=20)),(1.50,E(y=-.10,armR=-10,foreR=16,armL=10,foreL=-16,gR=14,gL=14)),(1.74,E(y=-.03,rt=3)),(T,E())]
    return T,seq(H,[(0,'B'),(t1,'BP'),(c1,'BA'),(out,'B')],[a,b,c,d],T),dict(**m,grow={h:[[0,1],[c1,1],[c1+.001,1.20],[HIT,1.26],[1.08,1.24],[out-.001,1.20],[out,1]] for h in('armR','armL')})
# ================= ② 두 팔 내려찍기: 발끝까지 솟구쳐 두 팔을 하늘로 벌렸다가, 온몸을 접으며 영웅의 앞뒤 바닥에 두 손을 꽂고 끌어온다 =================
def atk2(H,v):
    T=2.1;c1=.785;m=dict(snap=.72,hit=HIT)
    if v=='S':
        t1,c2,out=.30,1.24,1.64;r=lambda *a,**k:W9('SA','R',*a,**k);l=lambda *a,**k:W9('SA','L',*a,**k);R=lambda *a,**k:W9('SP','R',*a,**k);L=lambda *a,**k:W9('SP','L',*a,**k);f=(-.24,0,0,0)
        u=lambda w:dict(eR=1,wR=W9('S','R',-.14,2.24,62,w=w));a=[(0,E(**u(0))),(.07,E(rt=8,y=-.02,**u(0))),(.18,E(rt=6,y=-.17,x=-.01,hips=-5,spine=-3,chest=-9,head=-8,armR=6,foreR=16,armL=-12,foreL=-4,gR=12,gL=12,**u(0))),(t1,E(rt=3,y=-.04,x=-.02,hips=0,chest=2,head=4,armL=56,foreL=24,**u(1)))]   # 가까운 손은 어깨 뒤로 돌아 머리 위로 오른다
        b=[(t1,E(y=-.08,x=-.02,chest=-4,head=-2,armR=-26,armL=-26,handR=-34,handL=-34)),(.42,E(y=.05,x=-.07,hips=3,spine=3,chest=7,head=10,armR=14,armL=10,handR=-34,handL=-34,gR=-9,gL=-26,bu=.05)),(.56,E(y=.045,x=-.11,hips=4,spine=3,chest=9,head=12,armR=17,armL=11,handR=-34,handL=-34,gR=-10,gL=-30,rt=2)),(.71,E(y=.065,x=-.14,hips=5,spine=4,chest=10,head=13,armR=21,armL=15,handR=-34,handL=-34,gR=-12,gL=-34,rt=3)),(c1,E(y=.02,x=.0,hips=-4,spine=-3,chest=-6,head=2,armR=-28,armL=-30,handR=-34,handL=-34,gR=-10,gL=-30))]
        c=[(c1,E(x=-.06,y=.0,hips=-4,chest=-5,head=8,wR=r(.86,2.0,20),wL=l(.78,1.62,20),gR=-30,gL=-30,footL=f)),(.822,E(x=-.06,y=-.08,hips=-11,spine=-2,chest=-12,head=16,wR=r(1.22,1.32,-40),wL=l(.84,1.02,-40),gR=-28,gL=-28,footL=f)),(HIT,E(x=-.11,y=-.20,hips=-18,spine=-4,chest=-20,head=26,wR=r(1.20,.44,-86),wL=l(.56,.42,-88),gR=-18,gL=-18,footL=f)),
           (.92,E(x=-.13,y=-.24,hips=-19,spine=-4,chest=-21,head=24,wR=r(1.20,.40,-92),wL=l(.56,.38,-92),gR=-24,gL=-24,bu=.07,footL=f)),(1.02,E(x=-.12,y=-.21,hips=-18,spine=-4,chest=-20,head=25,wR=r(1.18,.42,-90),wL=l(.55,.41,-90),gR=-6,gL=-6,rt=8,footL=f)),(1.12,E(x=-.12,y=-.22,hips=-18,spine=-4,chest=-20,head=24,wR=r(1.12,.42,-94),wL=l(.53,.41,-94),gR=16,gL=14,rt=4,footL=f)),
           (c2,E(x=-.10,y=-.17,hips=-13,spine=-2,chest=-14,head=16,wR=r(.90,.48,-98),wL=l(.50,.46,-92),gR=24,gL=20,rt=1,footL=f))]
        d=[(c2,E(x=-.02,y=-.16,hips=-10,spine=-3,chest=-9,head=8,wR=R(.62,.52,-88),wL=L(.82,.56,-70),gR=22,gL=20)),(1.42,E(x=-.08,y=-.11,hips=-4,chest=-4,head=0,wR=R(.34,.66,-75),wL=L(.86,.86,-45),gR=16,gL=14)),(out,E(x=-.03,y=-.02,head=-2,wR=R(.28,.98,-60,w=.2),wL=L(.92,1.05,-40,w=.2)))]
        e=[(out,E(x=.0,y=-.12,hips=-3,chest=-3,head=-3,armL=10,foreL=12,armR=6,foreR=6,rt=4)),(1.86,E(y=-.035,chest=-1,head=-1,armL=2,foreL=3,rt=2)),(T,E())]
        return T,seq(H,[(0,'S'),(t1,'SU'),(c1,'SA'),(c2,'SP'),(out,'S')],[a,b,c,d,e],T),m
    if v=='F':
        out=1.36;r=lambda *a,**k:W9('FA','R',*a,**k);l=lambda *a,**k:W9('FA','L',*a,**k)
        a=[(0,E()),(.07,E(rt=8,y=-.02)),(.19,E(rt=6,y=-.18,chest=1,head=4,armR=16,foreR=16,armL=-16,foreL=-16,gR=12,gL=12)),(.32,E(rt=3,y=-.02,armR=-96,foreR=-6,armL=96,foreL=6)),(.42,E(y=.05,armR=-140,foreR=-10,armL=140,foreL=10,gR=-26,gL=-26,chest=1,head=-3,bu=.05)),
           (.56,E(y=.045,armR=-143,foreR=-14,armL=143,foreL=14,gR=-30,gL=-30,chest=2,head=-4,rt=2)),(.71,E(y=.065,armR=-150,foreR=-18,armL=150,foreL=18,gR=-34,gL=-34,chest=2,head=-5,rt=3)),(c1,E(y=-.04,armR=-120,foreR=12,armL=120,foreL=-12,gR=-30,gL=-30))]
        b=[(c1,E(flatL=1,y=-.06,wR=r(-.92,1.86,120),wL=l(.88,1.86,60),gR=-30,gL=-30)),(.82,E(flatL=1,y=-.16,wR=r(-.94,1.22,-160),wL=l(.90,1.22,-20),gR=-28,gL=-28)),(HIT,E(flatL=1,y=-.21,x=-.01,chest=1,head=4,wR=r(-.68,.70,-103),wL=l(.68,.72,-77),gR=-18,gL=-18)),(.92,E(flatL=1,y=-.27,x=-.01,chest=1,head=6,wR=r(-.68,.64,-101),wL=l(.68,.66,-79),gR=-26,gL=-26,bu=.12)),
           (1.02,E(flatL=1,y=-.22,x=-.01,chest=1,head=4,wR=r(-.67,.69,-102),wL=l(.67,.71,-78),gR=-4,gL=-4,rt=8)),(1.14,E(flatL=1,y=-.23,x=-.01,chest=1,head=4,wR=r(-.62,.68,-98),wL=l(.62,.70,-82),gR=16,gL=16,rt=4)),(out,E(flatL=1,y=-.12,wR=r(-.50,.90,-95),wL=l(.56,.92,-85),gR=16,gL=16,rt=1))]
        d=[(out,E(y=-.18,armR=6,armL=-6,gR=14,gL=14)),(1.58,E(y=-.10,head=-3,armR=3,armL=-3,foreR=4,foreL=-4,rt=3)),(1.84,E(y=-.03,rt=2)),(T,E())]
        g={h:[[0,1],[c1,1],[c1+.001,1.02],[HIT,1.30],[1.14,1.24],[out,1.06],[1.6,1]] for h in('handR','handL')}
        return T,seq(H,[(0,'F'),(c1,'FA'),(out,'F')],[a,b,d],T),dict(**m,sink=.5,grow=g)
    t1,out=.32,1.36;q=lambda **k:E(flat=1,**k);r=lambda *a,**k:W9('BP','R',*a,**k);l=lambda *a,**k:W9('BP','L',*a,**k)
    a=[(0,E()),(.07,E(rt=8,y=-.02)),(.19,E(rt=6,y=-.18,armR=14,foreR=12,armL=-14,foreL=-12,gR=12,gL=12)),(t1,E(rt=3,y=-.02,armR=-84,foreR=-10,armL=84,foreL=10))]
    b=[(t1,E(y=-.10,armR=26,armL=-26)),(.42,E(y=.05,x=.0,hips=1,chest=1,armR=-2,armL=2,gR=-5,gL=-5,bu=.05)),(.56,E(y=.04,x=.03,hips=-1,chest=-2,armR=-4,armL=2,gR=-7,gL=-7,rt=2)),(.71,E(y=.07,x=.0,hips=0,chest=1,armR=-9,foreR=-6,armL=9,foreL=6,gR=-9,gL=-9,rt=3)),(c1,E(y=-.06,armR=12,armL=-12,gR=-8,gL=-8))]
    c=[(c1,q(y=.06,wR=r(-1.02,1.92,120),wL=l(1.0,1.92,60),gR=-30,gL=-30)),(.82,q(y=-.06,wR=r(-1.10,1.30,-160),wL=l(1.06,1.30,-20),gR=-28,gL=-28)),(HIT,q(y=-.20,wR=r(-.88,.70,-94),wL=l(.86,.70,-86),gR=-16,gL=-16,head=4)),(.92,q(y=-.27,wR=r(-.88,.64,-92),wL=l(.86,.64,-88),gR=-26,gL=-26,bu=.12)),
       (1.02,q(y=-.22,wR=r(-.87,.69,-93),wL=l(.85,.69,-87),gR=-4,gL=-4,rt=8)),(1.14,q(y=-.23,wR=r(-.82,.68,-90),wL=l(.80,.68,-90),gR=16,gL=16,rt=4)),(out,q(y=-.08,wR=r(-.86,.86,-94),wL=l(.84,.86,-86),gR=14,gL=14,rt=1))]
    d=[(out,E(y=-.24,armR=-8,armL=8,gR=12,gL=12)),(1.58,E(y=-.12,armR=2,armL=-2,rt=3)),(1.84,E(y=-.03,rt=2)),(T,E())]
    return T,seq(H,[(0,'B'),(t1,'BA'),(c1,'BP'),(out,'B')],[a,b,c,d],T),dict(**m,grow={h:[[0,1],[t1-.001,1],[t1,1.20],[.42,1.34],[.71,1.38],[c1-.001,1.26],[c1,1]] for h in('armR','armL')})
# ================= ③ 덧문 풀기: 두 손으로 상자 끈을 끌어안고 웅크려 떨다가, 두 팔을 활짝 펴며 덧문이 덜컥 들썩인다 =================
def cast(H,v):
    T=2.3;m=dict(snap=.90,hit=REL);tr=lambda k:(lambda t,i:(lambda e:dict(x=.007*e*S_(PI2*11*t)*k,chest=1.1*e*S_(PI2*11*t+1.),head=1.6*e*S_(PI2*9*t),handR=2.5*e*S_(PI2*12*t),handL=2.5*e*S_(PI2*12*t+2)))(env(t,.30,.80,.88,.96)))
    if v=='S':
        t1,c1=.26,.925;R=lambda *a,**k:W9('SP','R',*a,**k);L=lambda *a,**k:W9('SP','L',*a,**k);r=lambda *a,**k:W9('S','R',*a,**k);l=lambda *a,**k:W9('S','L',*a,**k)
        a=[(0,E()),(.07,E(rt=8)),(.16,E(rt=6,y=-.05,head=8,chest=2,armR=10,foreR=20,armL=6,foreL=16)),(t1,E(rt=3,y=-.10,hips=-2,chest=-3,head=2,armR=24,foreR=44,armL=8,foreL=40))]
        b=[(t1,E(y=.0,wR=R(.20,1.30,20,w=.3),wL=L(.72,1.24,80,w=.3))),(.42,E(rt=3,x=-.05,y=-.08,hips=-3,spine=-2,chest=-4,head=-4,wR=R(.14,1.24,40),wL=L(.58,1.20,140),gR=20,gL=20)),(.66,E(rt=6,x=-.06,y=-.15,hips=-7,spine=-4,chest=-8,head=-9,wR=R(.12,1.16,42),wL=L(.54,1.10,146),gR=28,gL=28)),(.86,E(rt=9,x=-.07,y=-.21,hips=-9,spine=-6,chest=-11,head=-13,wR=R(.10,1.08,44),wL=L(.52,1.02,150),gR=32,gL=32)),(c1,E(rt=4,x=-.04,y=-.10,hips=-5,spine=-3,chest=-5,head=-4,wR=R(.10,1.22,50),wL=L(.60,1.18,120),gR=15,gL=15))]
        u=lambda *a,**k:W9('SU','R',*a,**k);n=lambda *a,**k:W9('SU','L',*a,**k);c2=1.60   # 터뜨리는 몸은 두 팔을 치켜든 옆(SU): 팔을 위로 활짝 벌려 등의 두 상자를 드러낸다
        c=[(c1,E(y=-.10,hips=-2,chest=-1,head=0,wR=u(-.74,2.30,160),wL=n(.86,1.72,56),gR=0,gL=0)),(REL,E(x=-.02,y=.045,hips=4,spine=3,chest=10,head=13,wR=u(-.84,2.40,150),wL=n(1.0,2.16,42),gR=-10,gL=-34,bu=.13,rt=12)),(1.08,E(x=-.03,y=.06,hips=5,spine=4,chest=12,head=15,wR=u(-.86,2.45,148),wL=n(1.0,2.24,46),gR=-11,gL=-36,bu=.02,rt=14)),
           (1.20,E(x=-.03,y=.04,hips=4,spine=3,chest=10,head=13,wR=u(-.85,2.41,151),wL=n(1.0,2.18,43),gR=-9,gL=-30,bu=.06,rt=9)),(1.42,E(x=-.03,y=.045,hips=4,spine=3,chest=10,head=12,wR=u(-.86,2.42,150),wL=n(1.0,2.19,43),gR=-10,gL=-32,rt=4)),(c2,E(x=-.02,y=-.01,hips=2,spine=1,chest=5,head=3,wR=u(-.93,1.93,182),wL=n(1.02,1.58,-2),gR=-5,gL=-14,rt=3))]
        d=[(c2,E(x=-.02,y=-.01,hips=2,spine=1,chest=5,head=3,wR=r(-.72,1.78,186),wL=l(1.0,1.58,-4,w=.9),gR=-14,gL=-14,rt=3)),(1.76,E(x=-.01,y=-.05,hips=1,chest=2,head=-4,wR=r(-.60,1.62,206,w=.8),wL=l(.94,1.32,-24,w=.7),gR=-8,gL=-8,rt=2)),(2.02,E(y=-.03,head=-3,wR=r(-.42,1.56,236,w=.1),wL=l(.80,1.05,-55,w=.1),rt=1)),(T,E(wR=r(-.42,1.56,236,w=0),wL=l(.80,1.05,-55,w=0)))]
        return T,seq(H,[(0,'S'),(t1,'SP'),(c1,'SU'),(c2,'S')],[a,b,c,d],T,extra=tr(1)),dict(**m,grow=dict(armR=[[0,1],[c2-.02,1],[c2,1.22],[1.84,1]]))
    F=v=='F';e9=dict(eL=1) if F else {};r=lambda *a,**k:W9(v,'R',*a,**k);l=lambda *a,**k:W9(v,'L',*a,**k);e=lambda **k:E(**e9,**k)
    P=[(.02,1.50,60),(.04,1.48,120)] if F else [(-.20,1.62,60),(.20,1.62,120)];w=lambda k,dy=0.:dict(wR=r(P[0][0],P[0][1]+dy,P[0][2],w=k),wL=l(P[1][0],P[1][1]+dy,P[1][2],w=k))
    a=[(0,e(wR=r(-.74,1.12,-110,w=0),wL=l(.74,1.12,-70,w=0))),(.07,e(rt=8,wR=r(-.74,1.12,-100,w=.5),wL=l(.74,1.12,-80,w=.5))),(.14,e(rt=7,y=-.04,head=2,wR=r(-.74,1.12,-80),wL=l(.74,1.12,-100))),(.26,e(rt=4,y=-.08,head=0,gR=8,gL=8,wR=r(-.46,1.38,32),wL=l(.48,1.38,148))),(.40,e(rt=3,y=-.10,chest=1,head=-4,gR=20,gL=20,**w(1))),(.66,e(rt=6,y=-.18,chest=-1,head=-7,gR=28,gL=28,**w(1,-.08))),(.86,e(rt=9,y=-.25,chest=1,head=-9,gR=32,gL=32,**w(1,-.15))),(.925,e(rt=5,y=-.14,head=0,armR=-60,armL=60,wR=r(-.76,1.34,-160),wL=l(.76,1.34,-20))),
       (REL,e(y=.05,chest=1,head=5,armR=-78,foreR=-24,handR=-12,armL=78,foreL=24,handL=12,gR=-34,gL=-34,bu=.13,rt=12,wR=r(-.95,1.95,160,w=0),wL=l(.95,1.95,20,w=0))),(1.08,e(y=.065,chest=1,head=6,armR=-86,foreR=-28,handR=-14,armL=86,foreL=28,handL=14,gR=-36,gL=-36,bu=.02,rt=14,wR=r(-.95,1.95,160,w=0),wL=l(.95,1.95,20,w=0))),(1.20,e(y=.045,chest=1,head=5,armR=-81,foreR=-25,handR=-12,armL=81,foreL=25,handL=12,gR=-30,gL=-30,bu=.06,rt=9,wR=r(-.95,1.95,160,w=0),wL=l(.95,1.95,20,w=0))),
       (1.42,e(y=.05,chest=1,head=5,armR=-82,foreR=-26,handR=-12,armL=82,foreL=26,handL=12,gR=-32,gL=-32,rt=4,wR=r(-.95,1.95,160,w=0),wL=l(.95,1.95,20,w=0))),(1.72,e(y=-.06,head=-3,armR=-30,foreR=-4,armL=30,foreL=4,gR=-8,gL=-8,rt=3,wR=r(-.95,1.95,160,w=0),wL=l(.95,1.95,20,w=0))),(2.0,e(y=-.035,head=-2,armR=-3,armL=3,rt=1,wR=r(-.95,1.95,160,w=0),wL=l(.95,1.95,20,w=0))),(T,e(wR=r(-.95,1.95,160,w=0),wL=l(.95,1.95,20,w=0)))]
    return T,seq(H,[(0,v)],[a],T,extra=tr(1)),m
# ================= 맞기: 몸이 먼저 젖혀지고, 등 상자가 반 박자 늦게 부딪쳐 와 앞으로 꾸벅 떠민다 =================
def hit(H,v):
    T=.62;S=v=='S';g=1. if v!='B' else -1.
    if S:k=[(0,E()),(.05,E(x=-.09,y=.01,hips=5,spine=5,chest=12,head=17,armR=-18,foreR=-10,armL=26,foreL=22,handL=10,gR=-28,gL=-30)),(.13,E(x=-.10,y=-.05,hips=4,spine=3,chest=7,head=6,armR=-10,armL=18,foreL=20,gR=-18,gL=-20,bu=.10,rt=8)),(.22,E(x=-.02,y=-.10,hips=-3,spine=-3,chest=-9,head=-16,armR=8,foreR=10,armL=2,foreL=10,rt=12)),(.36,E(x=-.01,y=-.06,hips=-1,spine=-1,chest=-3,head=-7,armR=3,foreR=4,armL=1,foreL=4,rt=6)),(.50,E(y=-.02,head=-2,rt=2)),(T,E())]
    else:k=[(0,E()),(.05,E(x=.05*g,y=.03,hips=-3*g,spine=-2*g,chest=-8*g,head=-14*g,armR=-30,foreR=-16,armL=38,foreL=20,gR=-28,gL=-28)),(.13,E(x=.06*g,y=-.05,hips=-3*g,chest=-5*g,head=-6*g,armR=-20,foreR=-10,armL=24,foreL=12,gR=-18,gL=-18,bu=.11,rt=8)),(.22,E(x=-.01*g,y=-.15,hips=2*g,chest=5*g,head=10*g,armR=4,foreR=8,armL=-2,foreL=-8,rt=12)),(.36,E(y=-.08,chest=1*g,head=4*g,armR=1,foreR=3,armL=-1,foreL=-3,rt=6)),(.50,E(y=-.025,rt=2)),(T,E())]
    return T,seq(H,[(0,v)],[k],T),{}
# ================= 쓰러짐: 상자 무게에 뒤로 끌려 젖혀졌다가, 옆으로 돌며 무릎이 꺾여 상자를 진 채 엎어진다. 마지막에 앞손이 한 번 더 더듬다 놓는다 =================
def death(H,v):
    T=2.9;SW=.62;R=lambda *a,**k:W9('SP','R',*a,**k);L=lambda *a,**k:W9('SP','L',*a,**k);D=dict(bxR=28,bxL=26,t_bxR=(-.10,0))
    z=[(SW,E(x=.02,y=-.02,hips=-6,spine=-3,chest=-6,head=-8,rt=6,wR=R(.30,.80,-70,w=.2),wL=L(.98,.95,-40,w=.4))),
       (.76,E(x=.06,y=-.24,hips=-24,spine=-4,chest=-7,head=-6,bxR=6,bxL=6,rt=6,wR=R(.62,.50,-80),wL=L(1.16,.44,-50),gL=-20,footR=(-.18,.0,-12,0),footL=(-.40,0,-24,0))),
       (.90,E(x=.12,y=-.51,hips=-61,spine=-2,chest=-3,head=16,bxR=14,bxL=14,t_bxR=(-.05,0),wR=R(.62,.16,-130),wL=L(1.40,.10,-8),gR=-15,gL=-28,footR=(-.62,.0,-52,0),footL=(-.88,0,-54,0))),
       (.98,E(x=.12,y=-.45,hips=-56,spine=-1,chest=0,head=26,bxR=20,bxL=18,t_bxR=(-.08,0),bu=.12,wR=R(.56,.17,-140),wL=L(1.40,.12,2),gR=-10,gL=-20,footR=(-.68,.0,-56,0),footL=(-.92,0,-58,0))),
       (1.12,E(x=.12,y=-.515,hips=-62,spine=-2,chest=-3,head=16,bxR=30,bxL=28,t_bxR=(-.10,0),rt=6,wR=R(.52,.13,-150),wL=L(1.41,.08,-6),gR=-5,gL=-15,footR=(-.70,.0,-60,0),footL=(-.95,0,-60,0))),
       (1.34,E(x=.12,y=-.50,hips=-61,spine=-2,chest=-1,head=26,rt=2,wR=R(.51,.13,-150),wL=L(1.42,.12,8),gR=0,gL=-28,footR=(-.70,.0,-60,0),footL=(-.95,0,-60,0),**D)),
       (1.62,E(x=.12,y=-.505,hips=-61,spine=-2,chest=-2,head=22,wR=R(.51,.13,-150),wL=L(1.42,.09,-4),gR=4,gL=24,footR=(-.70,.0,-60,0),footL=(-.95,0,-60,0),**D)),
       (2.05,E(x=.12,y=-.525,hips=-62.5,spine=-3,chest=-4,head=13,wR=R(.50,.12,-152),wL=L(1.42,.07,-6),gR=8,gL=-6,footR=(-.70,.0,-60,0),footL=(-.95,0,-60,0),**D)),(T,E(x=.12,y=-.527,hips=-62.5,spine=-3,chest=-4,head=12,wR=R(.50,.12,-152),wL=L(1.42,.07,-6),gR=8,gL=-8,footR=(-.70,.0,-60,0),footL=(-.95,0,-60,0),**D))]
    if v=='S':a=[(0,E()),(.06,E(x=-.09,y=.01,hips=6,spine=5,chest=11,head=16,armR=-20,foreR=-12,armL=34,foreL=26,gR=-28,gL=-30,rt=10,bu=.05)),(.22,E(x=-.17,y=-.05,hips=10,spine=7,chest=15,head=20,armR=-34,foreR=-24,armL=70,foreL=34,handL=14,gR=-30,gL=-32,rt=8,footR=(-.16,0,0,0))),(.36,E(x=-.16,y=-.07,hips=9,spine=6,chest=12,head=10,armR=-30,foreR=-18,armL=62,foreL=30,gR=-22,gL=-24,rt=6,footR=(-.16,0,0,0))),(.50,E(x=-.04,y=-.12,hips=-1,spine=0,chest=-4,head=-12,armR=-4,foreR=0,armL=26,foreL=16,rt=8,footR=(-.10,0,0,0))),(SW,E(x=.08,y=-.30,hips=-14,spine=-7,chest=-14,head=-12,armR=10,foreR=14,armL=14,foreL=10,rt=6,footR=(-.04,0,0,0)))]
    else:
        g=1. if v=='F' else -1.
        a=[(0,E()),(.06,E(x=.04*g,y=.02,hips=-3*g,spine=-2*g,chest=-7*g,head=-13*g,armR=-34,foreR=-18,armL=40,foreL=20,gR=-28,gL=-28,rt=10,bu=.06)),(.22,E(x=.09*g,y=-.04,hips=-6*g,spine=-4*g,chest=-11*g,head=-12*g,armR=-62,foreR=-26,armL=66,foreL=26,gR=-30,gL=-30,rt=8)),(.36,E(x=.08*g,y=-.08,hips=-5*g,spine=-3*g,chest=-8*g,head=-2*g,armR=-52,foreR=-18,armL=54,foreL=18,gR=-20,gL=-20,rt=6)),(.50,E(x=.0,y=-.16,hips=1*g,chest=2*g,head=8*g,armR=-18,armL=20,rt=8)),(SW,E(x=-.02*g,y=-.32,hips=3*g,chest=5*g,head=10*g,armR=2,armL=2,rt=6))]
    return T,seq(H,[(0,v),(SW,'SP')],[a,z],T,tau=(.08,.10)),{}
def all_clips(K,vis):
    """ONLY=atk2S,castF … 이면 그 동작만 새로 굽고 나머지는 지난 판에서 가져온다(미리보기용. 마지막 판은 늘 전부 새로)"""
    import os,pickle
    VIS.update(vis);H=Hum(K,{});H.sag.update(dict(F=1,FP=1,FA=1,B=-1,BP=-1,BA=-1));CF='/tmp/b75/cache/clips.pkl';only=[x for x in os.environ.get('ONLY','').split(',') if x];out,meta=pickle.load(open(CF,'rb')) if only else ({},{});ok=lambda n:not only or n in only
    for v in 'SFB':
        for n,T,fn,m in(('idle',TI,idle(H,v),{}),('walk',TW,walk(H,v),dict(speed=VW))):
            if not ok(n+v):continue
            p=Play(H,[(0,v,VIS[v])],None,T,loop=True,fn=fn);c,x=bake(K,T,p.segs,p,loop=True,fps=30 if n=='walk' else 20,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            if not ok(n+v):continue
            T,p,m=g(H,v);c,x=bake(K,T,p.segs,p,lag=False);out[n+v]=c;meta[n+v]=dict(**m,**x)
            if len(p.segs)>1 and '-v' in sys.argv:
                for q in jump(H,p):print(n+v,*q)
    # 원화 그대로 보는 자세(미리보기 점검용, 게임에는 쓰지 않는다): STILL=1 이면 still보기 동작을 더한다
    if os.environ.get('STILL'):
        for v in vis:p=Play(H,[(0,v,VIS[v])],[[(0,E(x=.001)),(.5,E(x=.001))]],.5,lag=0);c,x=bake(K,.5,p.segs,p,lag=False);out['st'+v+'_'+v[0]]=c;meta['st'+v+'_'+v[0]]=dict(**x)
    pickle.dump((out,meta),open(CF,'wb'));return out,meta
