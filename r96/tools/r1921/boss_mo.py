"""의존 신호 포식자 동작. 신호를 먹고 사는 짐승: 뿔 안테나가 먼저 떨고, 고개가 그쪽으로 끌려가고, 무거운 집게는 늘 한 박자 늦게 온다. 네 군데(두 발, 작은 손, 집게)로 땅을 짚고 산다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/b68']
from hum import *
HIT=.86;REL=.98
Z0={k:0 for k in ['x','y','hips','spine','chest','head','hrR','hrL','armR','foreR','handR','armL','foreL','handL','clT','clO','clS']}
F0=dict(footR=(0,0,0,0),footL=(0,0,0,0));N0=dict(pinR=(0,0,0,0),pinL=(0,0,0,0));O0={**Z0,**F0};PR=(1,0,0,0)
VIS={}
class KinM(Kin):
    """팔 마디의 자리도 조금 옮길 수 있다(세상 기준 m): mU 어깨, mF 팔꿈치, mH 손목. 겹친 껍질판 밑으로 이어 그린 몫(.1 m) 안에서만 쓴다"""
    MV=dict(armL='mU',foreL='mF',handL='mH')
    def solve(s,v,c):
        Lq,Lp,W,P=super().solve(v,c)
        for n,k in s.MV.items():
            if k in c:Lp[n]=Lp[n]+W[s.R.P[n]].T@np.r_[np.ravel(c[k])[:2],0.]
        for n in s.bn:
            pa=s.R.P[n]
            if pa is not None:P[n]=P[pa]+W[pa]@Lp[n]
        return Lq,Lp,W,P
def aim(H,v,up,fo,cl,**d):
    """집게 팔을 바라는 방향으로: up 위팔, fo 아래팔, cl 집게(손목→끝)의 세상 각도(도, 0 = 앞, -90 = 아래)"""
    K=H.K;R=K.R;c={**{k:x for k,x in d.items()},'armL':0,'foreL':0,'handL':0};_,_,W,_=K.solve(v,c);p=zang(W['chest'])
    for n,a in(('armL',up),('foreL',fo),('handL',cl)):
        e=(R.T[n]-R.J[n])[:2];t=rad(a)-math.atan2(e[1],e[0]);d[n]=deg(wrap(t-p-K.base[v][n][0]));p=t
    return d
def play(H,segs,parts,extra=None):return clip(H,segs,None,parts,{},extra)
def E(**k):q=dict(O0);q.update(k);return q
def twitch(t,at,w=.05,T=None):
    d=t-at
    if T:d=(d+T/2)%T-T/2
    return math.exp(-max(d,0)/w)*S_(max(d,0)*62) if d>0 else 0.
# ================= 서 있기: 네 군데로 짚고 웅크려, 뿔이 신호를 더듬는다 =================
TI=5.2
def idle(H,v):
    s=1. if v=='S' else .5;g=-1 if v=='B' else 1
    def f(t,i):
        a=PI2*t/TI;b=2*a;tw=twitch(t,1.0,.22,TI);t2=twitch(t,3.3,.26,TI);lk=smooth((t-1.02)/.16)*(1-smooth((t-2.3)/.7))
        c=dict(y=-.018+.017*S_(b-1.2),x=(.016 if v=='S' else .02)*S_(a),hips=.8*S_(a-.2)*s,spine=1.5*S_(b-1.5),chest=1.7*S_(b-1.9)*s+.8*S_(a-.5),head=(2.4*S_(a-1.3)-1.4*S_(b-2.3)+6*lk*s)*(1 if v!='B' else -1),
            hrR=2.2*S_(a-1.9)+5.5*tw+2.*t2,hrL=-2.0*S_(a-1.7)-3.*tw-6.*t2,pinR=PR,pinL=(1,0,0,0),clT=5*S_(a-2.4)+3*S_(b-1.),clO=-4*S_(a-2.6)-3*S_(b-1.4),clS=5*S_(b-1.8),handL=1.2*S_(b-2.4))
        return H.legs(v,c)
    return f
# ================= 걷기: 두 발과 두 손이 차례로 짚는 네 박자. 집게를 앞으로 던져 땅을 찍고 몸을 끌어당긴다 =================
TW,VW=1.30,.92
def walk9(H,v):
    side=v=='S';ST=.62;A=VW*.88*TW*ST/2 if side else VW*TW*ST/2*.62;LF=.13 if side else .19
    PH=dict(footR=0.,pinR=.27,footL=.50,pinL=.77)
    CX=dict(footR=.42,footL=-.10,pinR=.02,pinL=.0) if side else dict(footR=.0,footL=.0,pinR=.0,pinL=.0)
    def f(t,i):
        p=t/TW;a=PI2*p;b=2*a;c={}
        for n,o in PH.items():
            q,l,r=gait(p+o,ST);k=1.5 if n=='pinL' else 1.15 if n=='pinR' else 1.;hand=n[0]=='p'
            if side:d=(CX[n]+A*q,LF*k*l,(8 if r>0 else 20)*r*(.6 if hand else 1.))
            elif hand:d=(.02*q*(1 if n=='pinR' else -1),(LF*k*l+(-.05 if v=='F' else .05)*q),6*r)
            else:d=(CX[n],LF*l,(8 if r>0 else 22)*r)
            c[n]=(1,*d) if hand else (*d,0. if side else A*q)
        c.update(y=-.030-(.024 if side else .034)*C_(b-.5),x=.016*S_(b-.4) if side else .078*S_(a-.35))
        c.update(hips=(-1.5+1.8*S_(b-.9)) if side else 6.6*S_(a-.3),spine=(-1.+1.4*S_(b-1.3)) if side else -3.8*S_(a-.3),chest=(-2.5+3.0*S_(b-1.5)) if side else -8.4*S_(a-.6),head=(2+3.*S_(b-2.0)) if side else 5.8*S_(a-1.),
            hrR=3.4*S_(b-2.6),hrL=-3.8*S_(b-2.9),clT=8*S_(a+PI2*.77-1.6),clO=-7*S_(a+PI2*.77-1.7),clS=6*S_(a+PI2*.77-1.9))
        return H.legs(v,c)
    return f
L0=dict(pinL=(0,0,0,0));L1=dict(pinL=(1,0,0,0));Rp=dict(pinR=PR)
# ================= ① 집게 내지르기: 몸을 뒤로 당기며 집게를 어깨로 접었다가, 온몸을 던져 꿰찌른다 =================
def atk1(H,v):
    out=1.34;T=1.86;c1=.785;t1=.30
    if v=='S':
        segs=[(0,'S',VIS['S']),(t1,'SP',VIS['SP']),(c1,'SA',VIS['SA']),(out,'S',VIS['S'])]
        a=[(0,E(**Rp,**L1)),(.12,dict(x=.03,y=-.05,hips=-3,spine=-2,chest=-5,head=5,hrR=4,hrL=-4,**Rp,pinL=(1,.0,.0,0),clT=6,clO=-6)),
           (t1,dict(x=-.10,y=-.01,hips=4,spine=3,chest=7,head=-6,hrR=-6,hrL=5,armL=16,foreL=24,handL=16,clT=-10,clO=10,**Rp,pinL=(0,.0,.12,0)))]
        r=[(t1,dict(x=.03,y=-.02,hips=-2,spine=-1,chest=-3,head=2,hrR=4,hrL=-4,armL=-30,foreL=-4,handL=4,clT=4,clO=-4,**Rp)),
           (.46,dict(x=-.10,y=-.05,hips=3,spine=2,chest=5,head=-4,hrR=-4,hrL=4,armL=-60,foreL=34,handL=40,clT=-12,clO=14,clS=-8,pinR=(1,0,0,0),footL=(-.05,.0,0,0))),
           (.64,dict(x=-.20,y=-.085,hips=5,spine=4,chest=8,head=-8,hrR=-8,hrL=7,armL=-72,foreL=44,handL=52,clT=-20,clO=22,clS=-12,pinR=(1,0,0,0),footL=(-.07,.0,0,0))),
           (.72,dict(x=-.215,y=-.09,hips=5,spine=4,chest=8,head=-8,hrR=-8,hrL=7,armL=-74,foreL=46,handL=54,clT=-22,clO=24,clS=-14,pinR=(1,0,0,0),footL=(-.07,.0,0,0),mH=(0,0))),
           (c1,aim(H,'SP',2,4,-14,x=.03,y=.0,hips=1,spine=1,chest=1,head=-2,hrR=2,hrL=-2,clT=8,clO=10,clS=30,mH=(-.05,-.01),pinR=(.6,.02,.03,0),footL=(.05,.05,4,0)))]
        M=lambda **k:aim(H,'SA',**k)
        b=[(c1,M(up=38,fo=28,cl=16,x=-.04,y=.08,hips=11,spine=7,chest=13,head=-10,hrR=-8,hrL=8,clT=-16,clO=18,clS=-10,pinR=(0,0,0,0),footL=(.08,.10,6,0),footR=(.28,0,0,0),mU=(0,.05),mF=(0,0),mH=(0,0))),
           (.825,M(up=40,fo=-4,cl=-32,x=.16,y=.12,hips=11,spine=8,chest=15,head=-16,hrR=-5,hrL=5,clT=-10,clO=24,clS=-8,footL=(.22,.05,3,0),footR=(.33,0,0,0),pinR=(.6,.22,.06,0),mU=(.03,.09),mF=(.05,.02),mH=(.02,-.04))),
           (HIT,M(up=17,fo=-68,cl=-90,x=.27,y=.075,hips=9,spine=7,chest=14,head=-23,hrR=5,hrL=-5,clT=22,clO=6,clS=12,footL=(.30,0,0,0),footR=(.36,0,0,0),pinR=(1,.28,.03,0),mU=(.04,.13),mF=(.11,-.03),mH=(.01,-.05))),
           (.94,M(up=15,fo=-70,cl=-93,x=.28,y=.06,hips=8,spine=7,chest=13,head=-25,hrR=8,hrL=-7,clT=26,clO=2,clS=16,footL=(.30,0,0,0),footR=(.36,0,0,0),pinR=(1,.28,.02,0),mU=(.04,.13),mF=(.11,-.03),mH=(.01,-.05))),
           (1.14,M(up=16,fo=-69,cl=-91,x=.28,y=.07,hips=9,spine=7,chest=13,head=-23,hrR=-2,hrL=2,clT=24,clO=4,clS=14,footL=(.30,0,0,0),footR=(.36,0,0,0),pinR=(1,.28,.03,0),mU=(.04,.13),mF=(.11,-.03),mH=(.01,-.05))),
           (out,M(up=-4,fo=-46,cl=-76,x=.14,y=.03,hips=4,spine=3,chest=6,head=-8,hrR=-3,hrL=3,clT=6,clO=6,clS=6,footL=(.26,.05,4,0),footR=(.36,0,0,0),pinR=(1,.26,.04,0),mU=(0,.04),mF=(.02,0),mH=(0,-.02)))]
        N=lambda **k:aim(H,'S',**k)
        c=[(out,N(up=-20,fo=-40,cl=-72,x=.12,y=-.03,hips=-1,spine=-1,chest=-1,head=2,clT=2,clO=-2,pinR=(1,.0,0,0),footL=(-.16,.05,4,0),**L0)),
           (out+.17,N(up=-24,fo=-34,cl=-62,x=.03,y=-.04,hips=1,spine=1,chest=1,head=-1,hrR=2,hrL=-2,clT=-4,clO=4,pinR=(1,.0,.0,0),footL=(-.04,.03,2,0),pinL=(0,.02,.04,0))),
           (out+.32,dict(x=.0,y=-.05,hips=0,spine=0,chest=-1,head=2,armL=0,foreL=0,handL=0,clT=4,clO=-4,pinR=PR,footL=(0,0,0,0),pinL=(1,0,0,0))),(T,E(**Rp,**L1))]
        return T,segs,play(H,segs,[a,r,b,c]),dict(snap=.72,hit=HIT,sink=.2,grow=dict(foreL=[[0,1],[.785,1],[HIT,1.34],[1.14,1.34],[1.34,1.],[T,1]],handL=[[0,1],[.785,1.],[HIT,1.03],[1.14,1.03],[1.34,1.],[T,1]]))
    if v=='F':
        segs=[(0,'F',VIS['F']),(t1,'FP',VIS['FP']),(c1,'FA',VIS['FA']),(out,'F',VIS['F'])]
        a=[(0,E(**Rp,**L1)),(.12,dict(y=-.05,chest=-1.5,head=2,hrR=4,hrL=-4,**Rp,**L1,clT=5,clO=-5)),(t1,dict(x=-.03,y=-.02,hips=2,chest=4,head=-4,hrR=-5,hrL=5,armL=26,foreL=16,handL=8,**Rp,pinL=(0,0,.1,0)))]
        r=[(t1,dict(x=.02,y=-.03,hips=-1,chest=-3,head=2,hrR=4,hrL=-4,armL=-24,foreL=-14,handL=-6,clT=4,clO=-4,**Rp)),(.46,dict(x=-.03,y=-.03,hips=1,spine=1,chest=3,head=-4,hrR=-4,hrL=4,armL=6,foreL=6,handL=4,clT=-10,clO=10,**Rp)),
           (.66,dict(x=-.06,y=-.055,hips=3,spine=2,chest=6,head=-7,hrR=-7,hrL=6,armL=14,foreL=12,handL=10,clT=-17,clO=17,clS=-10,**Rp)),(.72,dict(x=-.06,y=-.06,hips=3,spine=2,chest=6,head=-7,hrR=-7,hrL=6,armL=15,foreL=13,handL=10,clT=-18,clO=18,clS=-10,**Rp)),
           (c1,dict(x=.04,y=-.05,hips=-2,spine=-1,chest=-4,head=2,hrR=4,hrL=-4,armL=-16,foreL=-10,handL=-8,clT=-6,clO=6,**Rp))]
        b=[(c1,dict(x=-.03,y=.03,hips=1,chest=3,head=-3,hrR=-7,hrL=7,armL=6,foreL=16,handL=26,clT=-10,clO=12,**Rp)),(.825,dict(x=-.01,y=.0,chest=1,head=-1,hrR=-5,hrL=5,armL=3,foreL=8,handL=12,clT=-9,clO=10,**Rp)),
           (HIT,dict(x=.01,y=-.04,chest=-1,head=2,hrR=5,hrL=-5,armL=0,foreL=0,handL=-2,clT=2,clO=-2,**Rp)),(.95,dict(x=.015,y=-.055,chest=-2,head=3,hrR=7,hrL=-7,armL=0,foreL=-1,handL=-4,clT=10,clO=-9,**Rp)),
           (1.14,dict(x=.01,y=-.045,chest=-1,head=1,hrR=-2,hrL=2,armL=0,foreL=0,handL=-3,clT=8,clO=-7,**Rp)),(out,dict(x=.0,y=.0,chest=1,head=-1,armL=4,foreL=8,handL=14,clT=0,clO=0,**Rp))]
        c=[(out,dict(y=-.05,chest=-2,head=2,armL=14,foreL=12,handL=10,clT=6,clO=-6,**Rp,**L0)),(out+.16,dict(x=.01,y=-.03,chest=1,head=-1,armL=10,foreL=6,handL=4,**Rp,pinL=(0,0,.05,0))),(out+.32,dict(y=-.04,chest=-1,head=1,armL=0,foreL=0,handL=0,clT=4,clO=-4,**Rp,**L1)),(T,E(**Rp,**L1))]
        return T,segs,play(H,segs,[a,r,b,c]),dict(snap=.72,hit=HIT,sink=.5)
    segs=[(0,'B',VIS['B']),(c1,'BA',VIS['BA']),(out,'B',VIS['B'])]
    a=[(0,E(**Rp,**L1)),(.12,dict(y=-.05,chest=-1.5,head=2,hrR=4,hrL=-4,**Rp,**L1)),(.34,dict(x=-.04,y=-.02,hips=2,spine=1,chest=5,head=-5,hrR=-5,hrL=5,armL=20,foreL=26,handL=16,clT=-10,clO=10,pinR=PR,pinL=(0,0,.1,0))),
       (.64,dict(x=-.07,y=-.05,hips=3,spine=2,chest=8,head=-8,hrR=-7,hrL=6,armL=30,foreL=46,handL=24,clT=-18,clO=18,pinR=PR,**L0)),(.72,dict(x=-.07,y=-.055,hips=3,spine=2,chest=8,head=-8,hrR=-7,hrL=6,armL=31,foreL=48,handL=24,clT=-18,clO=18,pinR=PR,**L0)),
       (c1,dict(x=.02,y=-.03,hips=-1,spine=-1,chest=-1,head=1,hrR=4,hrL=-4,armL=16,foreL=10,handL=8,clT=-8,clO=8,pinR=PR,**L0))]
    b=[(c1,dict(x=-.10,y=.02,hips=3,spine=2,chest=6,head=-4,hrR=-7,hrL=7,armL=10,foreL=14,handL=10,clO=16,**Rp)),(.825,dict(x=-.04,y=-.01,hips=1,chest=2,head=-1,hrR=-5,hrL=5,armL=3,foreL=5,handL=4,clO=14,**Rp)),
       (HIT,dict(x=.03,y=-.05,hips=-2,spine=-1,chest=-3,head=3,hrR=5,hrL=-5,armL=0,foreL=0,handL=0,clO=-3,**Rp)),(.95,dict(x=.04,y=-.065,hips=-3,spine=-2,chest=-4,head=4,hrR=7,hrL=-7,armL=0,foreL=-1,handL=-4,clO=-12,**Rp)),
       (1.14,dict(x=.03,y=-.05,hips=-2,spine=-1,chest=-3,head=2,hrR=-2,hrL=2,armL=0,foreL=0,handL=-3,clO=-10,**Rp)),(out,dict(x=-.03,y=.0,hips=1,chest=2,head=-1,armL=6,foreL=4,handL=3,clO=0,**Rp))]
    c=[(out,dict(x=.02,y=-.05,chest=-2,head=2,armL=14,foreL=8,handL=6,clT=6,clO=-6,**Rp,**L0)),(out+.16,dict(x=.01,y=-.03,chest=1,head=-1,armL=9,foreL=5,handL=4,**Rp,pinL=(0,0,.05,0))),(out+.32,dict(y=-.04,chest=-1,head=1,armL=0,foreL=0,handL=0,clT=4,clO=-4,**Rp,**L1)),(T,E(**Rp,**L1))]
    return T,segs,play(H,segs,[a,b,c]),dict(snap=.72,hit=HIT)
# ================= ② 집게 메치기: 앞몸을 일으켜 집게를 머리 위로 치켜들었다가, 온 무게로 내리찍는다 =================
def atk2(H,v):
    out=1.50;T=2.06;c1=.78
    if v=='S':
        segs=[(0,'S',VIS['S']),(c1,'SA',VIS['SA']),(out,'S',VIS['S'])]
        a=[(0,E(**Rp,**L1)),(.13,dict(x=-.04,y=-.07,hips=-4,spine=-3,chest=-6,head=6,hrR=5,hrL=-5,**Rp,pinL=(1,0,0,0),clT=8,clO=-8)),
           (.24,dict(x=-.09,y=-.02,hips=3,spine=2,chest=4,head=-3,hrR=-3,hrL=2,armR=-4,foreR=-6,handR=-4,armL=26,foreL=6,handL=-4,clT=0,clO=2,pinR=(0,0,.05,0),pinL=(0,0,.1,0),footL=(-.10,.11,8,0))),
           (.34,dict(x=-.17,y=.03,hips=9,spine=6,chest=11,head=-10,hrR=-8,hrL=7,armR=-10,foreR=-14,handR=-10,armL=62,foreL=18,handL=-6,clT=-6,clO=8,pinR=(0,0,.1,0),pinL=(0,0,.2,0),footL=(-.28,.03,2,0))),
           (.52,dict(x=-.24,y=.08,hips=13,spine=8,chest=15,head=-13,hrR=-10,hrL=9,armR=-14,foreR=-22,handR=-16,armL=104,foreL=34,handL=-4,clT=-16,clO=20,clS=-12,footL=(-.32,0,0,0),**N0)),
           (.70,dict(x=-.26,y=.09,hips=14,spine=9,chest=16,head=-14,hrR=-11,hrL=10,armR=-15,foreR=-25,handR=-18,armL=114,foreL=38,handL=0,clT=-20,clO=24,clS=-14,footL=(-.32,0,0,0),**N0)),
           (c1,dict(x=-.20,y=.08,hips=7,spine=4,chest=7,head=-4,hrR=-4,hrL=4,armR=-10,foreR=-14,handR=-10,armL=90,foreL=18,handL=-10,clT=-10,clO=12,footL=(-.34,.03,4,0),**N0))]
        M=lambda **k:aim(H,'SA',**k)
        b=[(c1,M(up=92,fo=64,cl=26,x=-.52,y=.12,hips=9,spine=6,chest=10,head=-10,hrR=-9,hrL=9,clT=-14,clO=16,clS=-10,footL=(-.26,.05,6,0),footR=(0,0,0,0),pinR=(0,0,0,0),mU=(0,0),mF=(0,0),mH=(0,0))),
           (.82,M(up=88,fo=24,cl=-26,x=-.56,y=.04,hips=2,spine=1,chest=1,head=-4,hrR=-6,hrL=6,clT=-22,clO=20,clS=-8,footL=(-.28,.02,3,0),pinR=(.6,-.18,.06,0),mU=(.03,.08),mF=(0,0),mH=(0,0))),
           (HIT,M(up=75,fo=-67,cl=-98,x=-.64,y=-.065,hips=-6,spine=-5,chest=-9,head=2,hrR=7,hrL=-7,clT=-20,clO=18,footL=(-.28,0,0,0),pinR=(1,-.20,.03,0),mU=(.05,.15),mF=(.02,.02),mH=(.02,-.02))),
           (.94,M(up=73,fo=-70,cl=-100,x=-.61,y=-.085,hips=-7,spine=-6,chest=-11,head=3,hrR=10,hrL=-9,clT=-18,clO=14,clS=4,footL=(-.28,0,0,0),pinR=(1,-.20,.02,0),mU=(.05,.15),mF=(.02,.02),mH=(.02,-.02))),
           (1.04,M(up=75,fo=-68,cl=-99,x=-.62,y=-.075,hips=-6,spine=-5,chest=-9,head=2,hrR=-5,hrL=5,clT=-19,clO=16,clS=4,footL=(-.28,0,0,0),pinR=(1,-.20,.03,0),mU=(.05,.15),mF=(.02,.02),mH=(.02,-.02))),
           (1.26,M(up=74,fo=-69,cl=-99,x=-.62,y=-.08,hips=-6,spine=-5,chest=-10,head=2,hrR=2,hrL=-2,clT=-18,clO=15,clS=3,footL=(-.28,0,0,0),pinR=(1,-.20,.03,0),mU=(.05,.15),mF=(.02,.02),mH=(.02,-.02))),
           (out,M(up=10,fo=-42,cl=-74,x=-.34,y=.02,hips=3,spine=2,chest=4,head=-3,hrR=0,hrL=0,clT=-8,clO=8,clS=0,footL=(-.18,.04,4,0),pinR=(1,-.10,.05,0),mU=(0,.02),mF=(0,0),mH=(0,0)))]
        N=lambda **k:aim(H,'S',**k)
        c=[(out,N(up=-12,fo=-38,cl=-70,x=-.14,y=.0,hips=3,spine=2,chest=3,head=-1,clT=2,clO=-2,pinR=(1,-.06,.02,0),footL=(-.24,.05,4,0),**L0)),
           (out+.18,N(up=-22,fo=-34,cl=-62,x=-.03,y=-.04,hips=1,spine=1,chest=2,head=-2,hrR=2,hrL=-2,clT=-4,clO=4,pinR=(1,.0,.0,0),footL=(-.06,.04,2,0),pinL=(0,.02,.05,0))),
           (out+.34,dict(x=0,y=-.05,chest=-1,head=2,armL=0,foreL=0,handL=0,clT=4,clO=-4,pinR=PR,footL=(0,0,0,0),pinL=(1,0,0,0))),(T,E(**Rp,**L1))]
        return T,segs,play(H,segs,[a,b,c]),dict(snap=.72,hit=HIT,sink=.42,grow=dict(foreL=[[0,1],[.78,1],[HIT,1.28],[1.26,1.28],[1.5,1.],[T,1]],handL=[[0,1],[.78,1.],[HIT,.98],[1.26,.98],[1.5,1.],[T,1]]))
    if v=='F':
        segs=[(0,'F',VIS['F']),(.34,'FP',VIS['FP']),(c1,'FA',VIS['FA']),(out,'F',VIS['F'])]
        a=[(0,E(**Rp,**L1)),(.13,dict(y=-.07,chest=-2,head=3,hrR=5,hrL=-5,**Rp,**L1,clT=8,clO=-8)),(.34,dict(x=-.04,y=.03,hips=3,spine=2,chest=6,head=-6,hrR=-7,hrL=6,armL=44,foreL=20,handL=8,clT=-6,clO=6,armR=-8,foreR=-6,pinR=(0,0,.1,0),pinL=(0,0,.1,0)))]
        r=[(.34,dict(x=.0,y=.02,hips=0,chest=0,head=0,hrR=2,hrL=-2,armL=0,foreL=0,handL=0,**Rp)),(.52,dict(x=-.07,y=.05,hips=4,spine=3,chest=9,head=-9,hrR=-9,hrL=8,armR=-10,foreR=-10,handR=-8,armL=42,foreL=36,handL=22,clT=-14,clO=16,clS=-10,pinR=(0,0,.1,0))),
           (.70,dict(x=-.08,y=.06,hips=5,spine=3,chest=10,head=-10,hrR=-10,hrL=9,armR=-11,foreR=-12,handR=-9,armL=50,foreL=44,handL=26,clT=-18,clO=20,clS=-12,pinR=(0,0,.1,0))),(c1,dict(x=.0,y=.06,hips=1,spine=1,chest=2,head=-1,hrR=2,hrL=-2,armR=-6,foreR=-6,armL=20,foreL=16,handL=6,clT=-8,clO=8,pinR=(0,0,.05,0)))]
        b=[(c1,dict(x=-.03,y=.11,hips=3,spine=2,chest=6,head=-6,hrR=-8,hrL=8,armR=-6,foreR=-6,armL=10,foreL=24,handL=26,clT=-12,clO=14,pinR=(0,0,.05,0))),(.82,dict(x=-.01,y=.05,hips=1,chest=3,head=-3,hrR=-5,hrL=5,armL=6,foreL=16,handL=20,clT=-10,clO=12,pinR=(.5,0,.0,0))),
           (HIT,dict(x=.01,y=-.07,chest=-2,head=4,hrR=7,hrL=-7,armR=0,foreR=0,armL=0,foreL=-1,handL=-3,clT=3,clO=-3,**Rp)),(.95,dict(x=.015,y=-.095,chest=-3,head=5,hrR=10,hrL=-9,armL=0,foreL=-2,handL=-6,clT=12,clO=-10,**Rp)),(1.05,dict(x=.01,y=-.07,chest=-2,head=3,hrR=-5,hrL=5,armL=0,foreL=-1,handL=-4,clT=10,clO=-8,**Rp)),
           (1.26,dict(x=.01,y=-.075,chest=-2,head=2,hrR=2,hrL=-2,armL=0,foreL=-1,handL=-4,clT=9,clO=-7,**Rp)),(out,dict(x=.0,y=.0,chest=1,head=-1,armL=4,foreL=8,handL=14,clT=0,clO=0,**Rp))]
        c=[(out,dict(y=-.05,chest=-2,head=2,armL=14,foreL=12,handL=10,clT=6,clO=-6,**Rp,**L0)),(out+.17,dict(x=.01,y=-.03,chest=1,head=-1,armL=10,foreL=6,handL=4,**Rp,pinL=(0,0,.05,0))),(out+.34,dict(y=-.04,chest=-1,head=1,armL=0,foreL=0,handL=0,clT=4,clO=-4,**Rp,**L1)),(T,E(**Rp,**L1))]
        return T,segs,play(H,segs,[a,r,b,c]),dict(snap=.72,hit=HIT,sink=.5)
    segs=[(0,'B',VIS['B']),(c1,'BA',VIS['BA']),(out,'B',VIS['B'])]
    a=[(0,E(**Rp,**L1)),(.13,dict(y=-.07,chest=-2,head=3,hrR=5,hrL=-5,**Rp,**L1)),(.34,dict(x=-.05,y=.03,hips=4,spine=3,chest=7,head=-6,hrR=-7,hrL=6,armL=56,foreL=34,handL=10,clT=-8,clO=10,pinR=(0,0,.1,0),pinL=(0,0,.2,0))),
       (.52,dict(x=-.08,y=.07,hips=6,spine=4,chest=11,head=-10,hrR=-9,hrL=8,armL=92,foreL=48,handL=14,clT=-16,clO=18,**N0)),(.70,dict(x=-.09,y=.08,hips=7,spine=4,chest=12,head=-11,hrR=-10,hrL=9,armL=102,foreL=54,handL=16,clT=-20,clO=22,**N0)),
       (c1,dict(x=.0,y=.06,hips=2,spine=1,chest=3,head=-2,hrR=2,hrL=-2,armL=74,foreL=28,handL=4,clT=-10,clO=12,**N0))]
    b=[(c1,dict(x=-.10,y=.10,hips=6,spine=4,chest=10,head=-8,hrR=-8,hrL=8,armL=56,foreL=28,handL=16,clO=18,**Rp)),(.82,dict(x=-.04,y=.05,hips=3,spine=2,chest=4,head=-3,hrR=-5,hrL=5,armL=30,foreL=14,handL=10,clO=15,**Rp)),
       (HIT,dict(x=.03,y=-.07,hips=-3,spine=-2,chest=-4,head=4,hrR=7,hrL=-7,armL=4,foreL=4,handL=2,clO=0,**Rp)),(.95,dict(x=.04,y=-.095,hips=-4,spine=-3,chest=-5,head=5,hrR=10,hrL=-9,armL=5,foreL=4,handL=0,clO=-5,**Rp)),(1.05,dict(x=.03,y=-.07,hips=-3,spine=-2,chest=-4,head=3,hrR=-5,hrL=5,armL=4,foreL=4,handL=0,clO=-4,**Rp)),
       (1.26,dict(x=.03,y=-.075,hips=-3,spine=-2,chest=-4,head=2,hrR=2,hrL=-2,armL=4,foreL=3,handL=0,clO=-4,**Rp)),(out,dict(x=-.03,y=.0,hips=1,chest=2,head=-1,armL=6,foreL=4,handL=3,clO=0,**Rp))]
    c=[(out,dict(x=.02,y=-.05,chest=-2,head=2,armL=14,foreL=8,handL=6,clT=6,clO=-6,**Rp,**L0)),(out+.17,dict(x=.01,y=-.03,chest=1,head=-1,armL=9,foreL=5,handL=4,**Rp,pinL=(0,0,.05,0))),(out+.34,dict(y=-.04,chest=-1,head=1,armL=0,foreL=0,handL=0,clT=4,clO=-4,**Rp,**L1)),(T,E(**Rp,**L1))]
    return T,segs,play(H,segs,[a,b,c]),dict(snap=.72,hit=HIT)
# ================= ③ 신호 삼키기: 웅크려 뿔을 떨며 빨아들이다가, 고개를 젖히고 온몸을 부풀려 되토한다 =================
def cast(H,v):
    T=2.30;S=v=='S';k=1. if S else .5;g=-1 if v=='B' else 1;P=dict(pinR=PR,pinL=(1,0,0,0))
    a=[(0,E(**P)),(.18,dict(y=-.06,x=-.02*k,hips=-2*k,spine=-2*k,chest=-4*k,head=(7*k)*g,hrR=9,hrL=-8,clT=8,clO=-8,**P)),
       (.44,dict(y=-.16,x=-.03*k,hips=-4*k,spine=-4*k,chest=-7*k,head=(12*k)*g,hrR=17,hrL=-16,clT=16,clO=-14,clS=10,**P)),(.84,dict(y=-.185,x=-.03*k,hips=-5*k,spine=-5*k,chest=-8*k,head=(14*k)*g,hrR=20,hrL=-18,clT=18,clO=-16,clS=12,**P)),
       (.92,dict(y=-.12,x=-.02*k,hips=-2*k,spine=-2*k,chest=-3*k,head=(6*k)*g,hrR=10,hrL=-9,clT=6,clO=-6,**P)),
       (REL,dict(y=.05,x=.02*k,hips=6*k,spine=6*k,chest=12*k,head=(-18*k)*g,hrR=-17,hrL=16,clT=-18,clO=20,clS=-14,**P)),(1.08,dict(y=.07,x=.02*k,hips=7*k,spine=7*k,chest=14*k,head=(-22*k)*g,hrR=-21,hrL=20,clT=-22,clO=24,clS=-16,**P)),
       (1.40,dict(y=.05,x=.02*k,hips=6*k,spine=6*k,chest=12*k,head=(-19*k)*g,hrR=-18,hrL=17,clT=-19,clO=21,clS=-14,**P)),(1.70,dict(y=-.05,x=.0,hips=-1*k,spine=-1*k,chest=-2*k,head=(5*k)*g,hrR=6,hrL=-6,clT=6,clO=-6,**P)),(1.96,dict(y=-.02,hips=1*k,chest=1*k,head=(-2*k)*g,hrR=-2,hrL=2,clT=-2,clO=2,**P)),(T,E(**P))]
    def ex(t,i):
        q=smooth((t-.30)/.25)*(1-smooth((t-.88)/.05));r=smooth((t-REL-.02)/.08)*(1-smooth((t-1.45)/.2));o={}
        o['hrR']=np.array([(3.2*q+4.*r)*S_(t*78)]);o['hrL']=np.array([(3.2*q+4.*r)*S_(t*83+1.)]);o['x']=np.array([(.004*q+.008*r)*S_(t*74)]);o['head']=np.array([(.8*q+1.5*r)*S_(t*58)]);o['clT']=np.array([2.*r*S_(t*66)]);return o
    segs=[(0,v,VIS[v])];return T,segs,play(H,segs,[a],ex),dict(snap=.90,hit=REL)
# ================= 맞음 =================
def hit(H,v):
    S=v=='S';k=1. if S else .55;g=-1 if v=='B' else 1;P=dict(pinR=PR)
    a=[(0,E(**P,**L1)),(.05,dict(x=-.07*k,y=.01,hips=6*k,spine=5*k,chest=10*k,head=16*k*g,hrR=-13,hrL=-15,armL=9,foreL=8,handL=8,clT=-10,clO=12,**P,pinL=(.5,0,.04,0))),
       (.16,dict(x=-.10*k,y=-.07,hips=3*k,spine=3*k,chest=5*k,head=-3*k*g,hrR=13,hrL=12,armL=4,foreL=3,handL=4,clT=8,clO=-8,**P,pinL=(.6,0,.02,0))),(.34,dict(x=-.03*k,y=-.05,hips=-2*k,spine=-1*k,chest=-3*k,head=-4*k*g,hrR=-6,hrL=-5,armL=0,foreL=0,handL=0,clT=2,clO=-2,**P,pinL=(1,0,0,0))),(.62,E(**P,**L1))]
    segs=[(0,v,VIS[v])];return .62,segs,play(H,segs,[a]),{}
# ================= 쓰러짐: 신호가 끊기자 뿔이 제멋대로 떨고, 버티던 집게가 풀리며 앞으로 무너져 납작 엎어진다 =================
def death(H,v,mode=None):
    T=2.9;S=v=='S';k=1. if S else .4;g=-1 if v=='B' else 1
    if S:
        P=lambda r=1,l=1,dx=0,lx=0:dict(pinR=(r,dx,0,0),pinL=(l,lx,0,0))
        a=[(0,E(**P())),(.07,dict(x=-.09,y=.01,hips=8,spine=6,chest=12,head=18,hrR=-16,hrL=-18,armL=14,foreL=12,handL=10,clT=-14,clO=16,**P(1,.0))),
           (.26,dict(x=-.13,y=-.03,hips=7,spine=5,chest=8,head=-8,hrR=14,hrL=16,armL=26,foreL=16,handL=6,clT=6,clO=-6,**P(1,.0))),
           (.46,dict(x=-.06,y=.02,hips=8,spine=6,chest=11,head=10,hrR=-12,hrL=-13,armL=40,foreL=22,handL=10,clT=-16,clO=18,**P(.6,.0))),
           (.62,dict(x=.0,y=.0,hips=2,spine=1,chest=2,head=-4,hrR=8,hrL=9,mU=(0,0),armL=22,foreL=6,handL=-6,clT=-6,clO=6,**P(0,.0))),
           (.84,aim(H,'S',-13,7,3,x=.13,y=-.30,hips=-8,spine=-7,chest=-14,head=-12,hrR=12,hrL=10,clT=-22,clO=10,clS=6,mU=(-.10,.02),pinR=(1,-.16,0,24),pinL=(0,0,0,0),footL=(.02,0,0,0))),
           (.98,aim(H,'S',-16,6,8,x=.13,y=-.27,hips=-7,spine=-6,chest=-12,head=-6,hrR=-9,hrL=-8,clT=-32,clO=18,clS=10,mU=(-.10,.02),pinR=(1,-.16,0,24),pinL=(0,0,0,0),footL=(.02,0,0,0))),
           (1.18,aim(H,'S',-9,10,3,x=.14,y=-.315,hips=-9,spine=-8,chest=-16,head=-14,hrR=6,hrL=5,clT=-20,clO=8,clS=6,mU=(-.10,.02),pinR=(1,-.16,0,24),pinL=(0,0,0,0),footL=(.02,0,0,0))),
           (1.55,aim(H,'S',-9,10,5,x=.14,y=-.31,hips=-9,spine=-8,chest=-15,head=-10,hrR=-5,hrL=-6,clT=-24,clO=12,clS=8,mU=(-.10,.02),pinR=(1,-.16,0,24),pinL=(0,0,0,0),footL=(.02,0,0,0))),
           (2.05,aim(H,'S',-4,13,4,x=.15,y=-.345,hips=-10,spine=-9,chest=-19,head=-24,hrR=-14,hrL=-17,clT=-18,clO=10,clS=6,mU=(-.10,.02),pinR=(1,-.16,0,24),pinL=(0,0,0,0),footL=(.02,0,0,0))),
           (2.4,aim(H,'S',-3,14,4,x=.15,y=-.355,hips=-10,spine=-9,chest=-20,head=-28,hrR=-18,hrL=-22,clT=-16,clO=10,clS=6,mU=(-.10,.02),pinR=(1,-.16,0,24),pinL=(0,0,0,0),footL=(.02,0,0,0))),
           (T,aim(H,'S',-3,14,4,x=.15,y=-.356,hips=-10,spine=-9,chest=-20,head=-29,hrR=-19,hrL=-23,clT=-16,clO=10,clS=6,mU=(-.10,.02),pinR=(1,-.16,0,24),pinL=(0,0,0,0),footL=(.02,0,0,0)))]
        if mode=='keys':return a
    else:
        m=-1 if v=='B' else 1
        a=[(0,E(**Rp,**L1)),(.07,dict(x=-.03*m,y=.02,hips=3,chest=7,head=10*m,hrR=-16,hrL=-18,armL=10,foreL=10,handL=8,clT=-14,clO=16,**Rp,**L0)),(.26,dict(x=-.05*m,y=-.03,hips=2,chest=4,head=-8*m,hrR=14,hrL=16,armL=18,foreL=12,handL=6,clT=6,clO=-6,**Rp,**L0)),
           (.46,dict(x=.03*m,y=.02,hips=-3,chest=-7,head=9*m,hrR=-12,hrL=-13,armL=24,foreL=14,handL=8,clT=-14,clO=16,pinR=(.6,0,0,0),**L0)),(.62,dict(x=.02*m,y=.0,hips=-1,chest=-2,head=-4*m,hrR=8,hrL=9,armL=10,foreL=4,handL=0,clT=-6,clO=6,pinR=(0,0,0,0),**L0)),
           (.84,dict(x=-.10,y=-.46,hips=9,spine=8,chest=15,head=18,hrR=14,hrL=9,clT=16,clO=-10,armR=-14,foreR=-10,pinL=(1,-.04,0,12),pinR=(1,.10,.02,-8))),(.98,dict(x=-.10,y=-.41,hips=8,spine=7,chest=13,head=13,hrR=-8,hrL=-9,clT=10,clO=-6,armR=-10,foreR=-8,pinL=(1,-.04,0,12),pinR=(1,.10,.02,-8))),
           (1.18,dict(x=-.12,y=-.48,hips=10,spine=9,chest=17,head=20,hrR=5,hrL=5,clT=18,clO=-12,armR=-15,foreR=-12,pinL=(1,-.04,0,12),pinR=(1,.10,.02,-8))),(1.55,dict(x=-.12,y=-.47,hips=10,spine=9,chest=16,head=17,hrR=-5,hrL=-6,clT=12,clO=-8,armR=-13,foreR=-10,pinL=(1,-.04,0,12),pinR=(1,.10,.02,-8))),
           (2.05,dict(x=-.15,y=-.50,hips=12,spine=11,chest=20,head=27,hrR=11,hrL=16,clT=22,clO=-16,armR=-18,foreR=-16,pinL=(1,-.04,0,12),pinR=(1,.10,.02,-8))),(2.4,dict(x=-.155,y=-.51,hips=12,spine=11,chest=21,head=30,hrR=14,hrL=20,clT=24,clO=-18,armR=-19,foreR=-17,pinL=(1,-.04,0,12),pinR=(1,.10,.02,-8))),(T,dict(x=-.155,y=-.51,hips=12,spine=11,chest=21,head=30,hrR=15,hrL=21,clT=24,clO=-18,armR=-19,foreR=-17,pinL=(1,-.04,0,12),pinR=(1,.10,.02,-8)))]
    def ex(t,i):
        q=(1-smooth((t-.75)/.15))*smooth(t/.1);r=smooth((t-1.35)/.05)*(1-smooth((t-1.7)/.1));return dict(hrR=np.array([(4.5*q+2.4*r)*S_(t*71)]),hrL=np.array([(4.5*q+2.4*r)*S_(t*77+1)]))
    if v=='F':   # 앞을 보다 쓰러질 때는 몸이 비스듬히 돌며 옆 원화로 무너진다: 서서 버티면 쓰러진 것으로 안 읽힌다
        SW=.66;qa=[q for q in a if q[0]<SW]+[(SW,dict(x=.02,y=-.20,hips=2,chest=6,head=12,hrR=12,hrL=9,armL=10,foreL=8,handL=10,clT=10,clO=-6,pinR=(1,-.02,0,0),**L0))]
        qs=death(H,'S','keys');b=[(SW,dict(x=-.02,y=-.06,hips=4,spine=2,chest=4,head=4,hrR=4,hrL=5,mU=(0,0),armL=14,foreL=8,handL=4,clT=2,clO=2,pinR=(1,-.05,0,8),pinL=(0,0,0,0)))]+[q for q in qs if q[0]>SW]
        segs=[(0,'F',VIS['F']),(SW,'S',VIS['S'])];return T,segs,play(H,segs,[qa,b],ex),{}
    segs=[(0,v,VIS[v])];return T,segs,play(H,segs,[a],ex),{}
def all_clips(K,vis):
    K.__class__=KinM;VIS.update(vis);H=Hum(K,{});out={};meta={}
    H.sag.update(dict(F=1,FP=1,FA=1,B=-1,BA=-1))
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(H,v),{}),walk=(TW,walk9(H,v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=g(H,v);c,x=bake(K,dur,segs,fn);out[n+v]=c;meta[n+v]=dict(**m,**x)
    return out,meta
