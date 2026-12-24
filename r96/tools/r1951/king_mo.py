"""종이 왕 동작. 왕관을 인 큰 종이 몸은 느리고 위엄 있게, 치는 순간만 빠르다. 어깨의 큰 종이 날개는 늘 한 박자 늦게 서걱거리고,
두 번째 공격에서만 다섯 장 부채로 머리 위에 펼쳐졌다가 앞을 덮친다. 쓰러질 때는 허리 매듭에서 접혀 구겨진 종이 더미로 남는다.
각도는 + 가 반시계(옆모습에서 팔은 앞으로, 몸은 뒤로), 값 셋은 (평면 각도, 옆돌림, 앞숙임), cr 은 벗겨진 왕관이 옮겨 간 거리(m)."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
from hum import *
HIT=.86;REL=.98
SLOTS=('S','hS','aS','fS','hF','aR','aT','aG','fF','wb','wf','B','bR','bU','bF');SLOT={n:i+1 for i,n in enumerate(SLOTS)}
vis=lambda s:[SLOT[x] for x in s.split()]
VIS=dict(S=vis('S hS aS fS'),SR=vis('S hS aR fS'),ST=vis('S hS aT fS'),F=vis('S hF aS fF'),FR=vis('S hF aR fF'),FG=vis('S hF aG fF'),B=vis('B bR'),BR=vis('B bU'))
FANS=[f'{a}{k}' for k in range(5) for a in 'fg']
Z0={k:0 for k in ['x','y','z','hips','spine','chest','neck','head','crown','wing','armR','foreR','handR','armL','foreL','handL','sk','fan',*FANS]}
O0={**Z0,**dict(footR=(0,0,0,0),footL=(0,0,0,0))}
class PK(Kin):
    """왕관은 벗겨져 굴러떨어질 수 있다: cr=(x, y, z) 카드 평면에서 옮긴 거리. z 는 몸을 앞뒤로 옮긴 거리"""
    def solve(s,v,c):
        Lq,Lp,W,P=super().solve(v,c);q=c.get('cr');z=float(np.ravel(c.get('z',0.))[0])
        if z:      # 보는 쪽(+)·화면 안쪽(-)으로 내딛기
            e=np.array([0,0,z]);Lp['hips']=Lp['hips']+e;P={n:(p if n=='root' else p+e) for n,p in P.items()}
        fz=float(np.ravel(c.get('fz',0.))[0])
        if fz:      # 부채를 제 면에 곧게 앞뒤로 옮긴다(몸 앞 부채와 몸 뒤 부채를 바꾸는 순간에 자리가 튀지 않게)
            e=W['fan']@np.array([0,0,fz]);Lp['fan']=Lp['fan']+W['chest'].T@e;P={n:(p+e if n=='fan' or n in FANS else p) for n,p in P.items()}
        if q is not None and np.abs(q).max()>1e-6:d=np.r_[np.ravel(q),np.zeros(3)][:3];Lp['crown']=Lp['crown']+W['head'].T@d;P['crown']=P['crown']+d
        return Lq,Lp,W,P
def even(K):
    """한 묶음의 열쇠마다 값의 개수를 맞춘다(각도 하나만 적은 곳은 나머지를 0 으로)"""
    if not K:return K
    n={}
    for _,d in K:
        for k,x in d.items():n[k]=max(n.get(k,1),np.size(x))
    return [(t,{k:tuple(np.r_[np.ravel(x),np.zeros(n[k]-np.size(x))]) for k,x in d.items()}) for t,d in K]
def play(H,segs,parts,common=None,extra=None):return clip(H,segs,even(common),[even(p) for p in parts],{},extra)
def fan(*K):
    """부채 길: (시각, 가운데 각도, 장 사이 각도, 끝 휨[, 옆돌림, 앞숙임]). 위가 0도, + 는 반시계"""
    return [(k[0],dict(fan=(k[1],k[4] if len(k)>4 else 0.,k[5] if len(k)>5 else 0.),**{f'f{i}':(i-2)*-k[2] for i in range(5)},**{f'g{i}':k[3]*(1+.12*(2-abs(i-2))) for i in range(5)})) for k in K]
# ================= 서 있기: 느린 숨. 왕관은 조금 흔들리고 어깨 날개는 한 박자 늦게 들썩인다 =================
TI=5.8
def idle(H,v):
    q=1. if v!='B' else -1.;s=1. if v=='S' else .7
    def f(t,i):
        a=PI2*t/TI;b=2*a
        c=dict(y=-.020+.015*S_(b-1.2),x=.013*S_(a),hips=.6*S_(a-.2)*s*q,spine=1.*S_(b-1.5)*s*q,chest=(1.5*S_(b-1.9)*s+.7*S_(a-.5))*q,neck=-.6*S_(b-2.1)*q,head=(2.6*S_(a-1.3)-1.*S_(b-2.3))*q,crown=1.1*S_(b-3.)*q,wing=(-3.6*S_(b-2.7)-1.6*S_(a-1.4))*q,
            armR=(-1.8*S_(b-2.)+1.2*S_(a-.8))*q,foreR=(-1.6*S_(b-2.5)+1.4*S_(a-1.3))*q,handR=(-3.*S_(b-3.)+2.*S_(a-1.9))*q,armL=(2.2*S_(b-2.1)-1.8*S_(a-.9))*q,foreL=(3.*S_(b-2.6)-2.4*S_(a-1.5))*q,handL=(5*S_(b-3.1)-3*S_(a-2.1))*q,sk=.6*S_(a-1.)*q)
        return H.legs(v,add(O0,c))
    return f
# ================= 걷기: 큰 몸을 좌우로 실으며 천천히 끌듯 디딘다. 자락이 반 박자 늦게 따라온다 =================
TW,VW=1.36,1.10
def walk9(H,v):
    side=v=='S';A=VW*.86*TW*.6/2;up=dict(cR=.22,cL=-.26,yR=0,yL=0) if side else {};w=walk(H,v,TW,A,side,.15 if side else .25,.032 if side else .046,1. if side else 1.6,up);q=1. if v!='B' else -1.
    def f(t,i):
        a=PI2*t/TW;b=2*a;c=w(t,i)
        if side:p=dict(hips=-3+1.6*S_(b-.9),spine=-2,chest=-3-2.2*S_(b-1.5),neck=1,head=4+2.2*S_(b-1.9),crown=1.6*S_(b-2.6),wing=-3-6.*S_(b-2.3),armR=5-9*C_(a-.35),foreR=3-6*C_(a-1.),handR=4-6*C_(a-1.6),armL=3+11*C_(a-.35),foreL=5+7*C_(a-1.),handL=8*C_(a-1.6),sk=-2+2.4*S_(b-1.2))
        else:p=dict(hips=4.6*S_(a-.3),spine=-2.4*S_(a-.3),chest=(-5.6*S_(a-.6),0,3*q),neck=0,head=(4.*S_(a-1.),0,-3*q),crown=2.*S_(a-1.8),wing=(5.*S_(a-1.5)-3.4*S_(b-2.3))*q,armR=7*S_(a-.5),foreR=6*S_(a-1.),handR=6*S_(a-1.6),armL=8*S_(a-.4),foreL=8*S_(a-.9),handL=9*S_(a-1.5),sk=2.4*S_(a-.8))
        return H.legs(v,add(add(O0,c),p))
    return f
# ================= ① 긴 손톱: 앞손을 머리 높이로 당겨 세웠다가, 한 걸음 내디디며 곧게 내뻗는다 =================
def atk1(H,v):
    T=1.92;t1=.24;t2=.785;out=1.38
    if v=='S':
        segs=[(0,'S',VIS['S']),(t1,'SR',VIS['SR']),(t2,'ST',VIS['ST']),(out,'S',VIS['S'])]
        a=[(0,O0),(.10,dict(x=.03,y=-.06,hips=-3,spine=-2,chest=-5,head=4,crown=1.5,wing=6,armR=8,armL=-10,foreL=16,handL=-8,sk=-1)),(t1,dict(x=-.02,y=-.04,hips=2,spine=2,chest=3,head=-2,crown=-1,wing=-6,armR=-2,armL=34,foreL=58,handL=16,sk=1))]
        r=[(t1,dict(x=-.02,y=-.05,hips=2,spine=2,chest=3,head=-2,crown=-1,wing=-6,armR=-2,armL=-12,foreL=126,handL=16,sk=1)),(.42,dict(x=-.10,y=-.05,hips=5,spine=4,chest=8,neck=-1,head=-8,crown=-2,wing=-14,armR=-10,foreR=-6,handR=-10,armL=16,foreL=98,handL=6,sk=2,footL=(-.02,.02,3,0))),
           (.62,dict(x=-.14,y=-.055,hips=6,spine=5,chest=10,neck=-1,head=-11,crown=-2.5,wing=-20,armR=-16,foreR=-8,handR=-14,armL=16,foreL=99,handL=8,sk=3,footL=(-.02,.04,5,0))),(.72,dict(x=-.145,y=-.055,hips=6,spine=5,chest=10,neck=-1,head=-11,crown=-2.5,wing=-21,armR=-17,foreR=-8,handR=-14,armL=16,foreL=99,handL=8,sk=3,footL=(-.02,.045,5,0))),
           (t2,dict(x=.05,y=-.07,hips=0,spine=0,chest=1,neck=0,head=-2,crown=0,wing=-10,armR=0,armL=22,foreL=62,handL=10,sk=-1,footL=(.16,.03,2,0)))]
        b=[(t2,dict(x=-.06,y=-.07,hips=2,spine=1,chest=3,neck=0,head=-4,crown=1,wing=-18,armR=-8,foreR=-6,handR=-10,armL=24,foreL=16,handL=10,sk=2,footL=(-.02,.05,4,0),footR=(-.10,0,0,0))),(.86,dict(x=-.02,y=-.15,hips=-9,spine=-8,chest=-13,neck=2,head=17,crown=4,wing=16,armR=-24,foreR=-14,handR=-16,armL=-9,foreL=-6,handL=-14,sk=-3,footL=(.19,0,0,0),footR=(-.08,.02,-16,0))),
           (.93,dict(x=.0,y=-.165,hips=-10,spine=-9,chest=-14,neck=2,head=20,crown=6,wing=22,armR=-30,foreR=-16,handR=-20,armL=-21,foreL=-8,handL=-20,sk=-4,footL=(.19,0,0,0),footR=(-.08,.02,-16,0))),(1.18,dict(x=-.02,y=-.145,hips=-9,spine=-7,chest=-12,neck=1,head=15,crown=2,wing=8,armR=-20,foreR=-8,handR=-8,armL=-21,foreL=-6,handL=-16,sk=-2,footL=(.19,0,0,0),footR=(-.08,.02,-14,0))),
           (out,dict(x=.0,y=-.08,hips=-2,spine=-1,chest=-2,neck=0,head=2,crown=0,wing=0,armR=-6,foreR=-2,handR=-2,armL=-34,foreL=-14,handL=-20,sk=0,footL=(.14,.03,3,0),footR=(-.06,0,0,0)))]
        c=[(out,dict(x=.0,y=-.08,hips=-3,spine=-2,chest=-4,neck=0,head=5,crown=1,wing=4,armR=-4,armL=13,foreL=5,handL=2,sk=-1,footL=(.12,.03,3,0))),(1.62,dict(x=.005,y=-.03,hips=1,spine=1,chest=2,neck=-.5,head=-2,crown=-1,wing=-4,armR=2,armL=-3,foreL=-3,handL=-6,sk=.6,footL=(.02,.02,2,0))),(T,O0)]
        return T,segs,play(H,segs,[a,r,b,c]),dict(snap=.72,hit=HIT)
    if v=='F':      # 앞: 앞손을 머리 옆에 세웠다가, 보는 쪽으로 큰 손이 덮쳐 온다
        segs=[(0,'F',VIS['F']),(t1,'FR',VIS['FR']),(t2,'FG',VIS['FG']),(out,'F',VIS['F'])]
        a=[(0,O0),(.10,dict(x=.02,y=-.06,chest=(-2,0,6),head=(2,0,-3),wing=6,armL=-8,foreL=14,sk=-1)),(t1,dict(x=.0,y=-.03,hips=1,spine=1,chest=(2,0,-2),head=(-2,0,2),wing=-6,armL=34,foreL=58,handL=16,sk=1))]
        r=[(t1,dict(x=.0,y=-.04,hips=1,spine=1,chest=(2,0,-2),head=(-2,0,2),wing=-6,armL=-12,foreL=126,handL=16,sk=1)),(.42,dict(x=-.05,y=-.03,hips=3,spine=(3,0,-3),chest=(6,0,-7),head=(-7,0,7),crown=-2,wing=-14,armR=-8,foreR=-4,armL=34,foreL=96,handL=20,sk=2)),(.62,dict(x=-.075,y=-.025,hips=4,spine=(4,0,-4),chest=(8,0,-10),head=(-10,0,10),crown=-3,wing=-20,armR=-14,foreR=-6,handR=-8,armL=42,foreL=94,handL=28,sk=2)),
           (.72,dict(x=-.078,y=-.025,hips=4,spine=(4,0,-4),chest=(8,0,-11),head=(-10,0,11),crown=-3,wing=-21,armR=-15,foreR=-6,handR=-8,armL=43,foreL=94,handL=29,sk=2)),(t2,dict(x=-.01,y=-.06,hips=1,spine=(1,0,2),chest=(2,0,4),head=(-2,0,0),wing=-8,armR=-4,armL=10,foreL=60,handL=-20,sk=-1))]
        b=[(t2,dict(x=.0,y=-.05,hips=1,spine=(1,0,2),chest=(2,0,4),head=(-2,0,0),crown=1,wing=-14,armR=-6,armL=(40,-4,-20),foreL=0,handL=0,sk=1)),(.86,dict(x=.02,y=-.15,hips=0,spine=(-1,0,12),chest=(-2,0,18),head=(3,0,-20),crown=3,wing=12,armR=-14,foreR=-8,handR=-10,armL=(2,-12,-78),foreL=0,handL=0,sk=(-1,0,6),z=0.18,footL=(0,0,0,0.16),footR=(0,0,0,-0.26))),(.93,dict(x=.02,y=-.165,hips=0,spine=(-1,0,13),chest=(-3,0,20),head=(4,0,-22),crown=5,wing=17,armR=-18,foreR=-10,handR=-14,armL=(0,-12,-82),foreL=0,handL=-3,sk=(-1,0,8),z=0.19,footL=(0,0,0,0.16),footR=(0,0,0,-0.27))),
           (1.18,dict(x=.02,y=-.14,hips=0,spine=(0,0,11),chest=(-2,0,16),head=(2,0,-18),crown=1,wing=6,armR=-10,foreR=-4,handR=-4,armL=(2,-12,-75),foreL=0,handL=-2,sk=(0,0,6),z=0.17,footL=(0,0,0,0.17),footR=(0,0,0,-0.25))),(out,dict(x=.01,y=-.08,hips=0,spine=(0,0,5),chest=(0,0,7),head=(0,0,-8),crown=0,wing=0,armR=-3,foreR=0,handR=0,armL=(12,-4,-30),foreL=0,handL=0,sk=(0,0,2),footL=(0,.03,0,.12),footR=(0,0,0,-.04)))]
        c=[(out,dict(x=.01,y=-.08,spine=(0,0,5),chest=(0,0,7),head=(0,0,-8),wing=2,armL=4,foreL=8,handL=0,sk=0,footL=(0,.03,0,.12),footR=(0,0,0,-.04))),(1.62,dict(x=.0,y=-.03,spine=0,chest=1,head=-1.5,wing=-3,armL=-2,foreL=-2,handL=-4,sk=.5,footL=(0,.02,0,.02),footR=(0,0,0,0))),(T,O0)]
        return T,segs,play(H,segs,[a,r,b,c]),dict(snap=.72,hit=HIT)
    # 뒤: 날개 쪽 손을 옆으로 당겨 세웠다가, 화면 안쪽 위로 곧게 내뻗는다. 등은 안쪽으로 접힌다
    segs=[(0,'B',VIS['B']),(t2,'BR',VIS['BR']),(out,'B',VIS['B'])]
    a=[(0,O0),(.10,dict(x=-.02,y=-.06,chest=(2,0,-5),head=(-2,0,-2),wing=-5,armR=-12,foreR=-10,sk=1)),(t1,dict(x=-.01,y=-.04,hips=-1,spine=-1,chest=(-2,0,2),head=(1,0,1),wing=4,armR=44,foreR=-30,handR=6,sk=0)),(.42,dict(x=.05,y=-.12,hips=-3,spine=(-3,0,5),chest=(-6,0,9),head=(6,0,3),crown=2,wing=12,armR=82,foreR=-92,handR=14,armL=6,foreL=6,handL=6,sk=-2)),(.62,dict(x=.075,y=-.14,hips=-4,spine=(-4,0,6),chest=(-8,0,12),head=(9,0,4),crown=3,wing=17,armR=94,foreR=-104,handR=10,armL=10,foreL=8,handL=10,sk=-2)),
       (.72,dict(x=.078,y=-.142,hips=-4,spine=(-4,0,6),chest=(-8,0,13),head=(9,0,4),crown=3,wing=18,armR=96,foreR=-105,handR=10,armL=11,foreL=8,handL=10,sk=-2)),(t2,dict(x=.03,y=-.05,hips=-1,spine=(-1,0,-3),chest=(-2,0,-5),head=(2,0,-2),crown=0,wing=8,armR=100,foreR=-6,handR=2,armL=0,foreL=0,handL=0,sk=1))]
    b=[(t2,dict(x=.02,y=-.05,hips=-1,spine=(-1,0,-3),chest=(-2,0,-5),head=(2,0,-2),wing=10,armR=(-34,0,10),foreR=-8,handR=-10,armL=0,sk=-1)),(.86,dict(x=-.01,y=-.12,hips=1,spine=(2,0,-12),chest=(4,0,-18),head=(-3,0,-4),crown=-3,wing=-14,armR=(6,0,-52),foreR=2,handR=4,armL=-16,foreL=-10,handL=-12,sk=(2,0,-6),z=-0.275,footL=(0,0,0,-0.35),footR=(0,0,0,0.14))),(.93,dict(x=-.015,y=-.135,hips=1,spine=(2,0,-13),chest=(5,0,-20),head=(-4,0,-5),crown=-5,wing=-20,armR=(9,0,-53),foreR=2,handR=6,armL=-22,foreL=-12,handL=-16,sk=(3,0,-8),z=-0.285,footL=(0,0,0,-0.36),footR=(0,0,0,0.14))),
       (1.18,dict(x=-.01,y=-.11,hips=1,spine=(1,0,-11),chest=(3,0,-16),head=(-2,0,-4),crown=-1,wing=-8,armR=(4,0,-46),foreR=0,handR=0,armL=-12,foreL=-6,handL=-6,sk=(1,0,-6),z=-0.25,footL=(0,0,0,-0.33),footR=(0,0,0,0.15))),(out,dict(x=.0,y=-.07,hips=0,spine=(0,0,-5),chest=(0,0,-7),head=0,crown=0,wing=0,armR=(-40,0,-6),foreR=-14,handR=-14,armL=-4,foreL=0,handL=0,sk=(0,0,-2),footR=(0,.03,0,.12),footL=(0,0,0,-.04)))]
    c=[(out,dict(y=-.07,spine=(0,0,-5),chest=(0,0,-7),head=0,wing=-2,armR=30,foreR=24,handR=12,sk=0,footR=(0,.03,0,.12),footL=(0,0,0,-.04))),(1.62,dict(y=-.03,spine=0,chest=-1,head=1.5,wing=3,armR=-3,foreR=-3,handR=-4,sk=-.5,footR=(0,.02,0,.02),footL=0)),(T,O0)]
    return T,segs,play(H,segs,[a,b,c]),dict(snap=.72,hit=HIT)
# ================= ② 종이 날개 덮치기: 어깨 날개가 다섯 장 부채로 머리 위에 펼쳐지고, 온몸을 실어 앞을 내리덮는다 =================
def atk2(H,v):
    T=2.10;t1=.16;out=1.82;G=lambda n:VIS[v]+[SLOT[n]]
    segs=[(0,v,VIS[v]),(t1,v,G('wb')),(.805,v,G('wf')),(1.385,v,G('wb')),(out,v,VIS[v])] if v!='B' else [(0,v,VIS[v]),(t1,v,G('bF')),(out,v,VIS[v])]      # 펼칠 때는 몸 뒤, 덮칠 때는 몸 앞(머리는 늘 부채보다 앞)
    if v=='S':
        k=[(0,O0),(.12,dict(x=.03,y=-.09,hips=-4,spine=-3,chest=-7,head=5,crown=2,wing=14,armR=10,foreR=8,armL=8,foreL=10,sk=-1)),(.30,dict(x=-.04,y=-.05,hips=2,spine=2,chest=3,head=-2,crown=-1,wing=-10,armR=-16,foreR=-10,handR=-10,armL=22,foreL=16,handL=8,sk=2)),(.44,dict(x=-.10,y=-.035,hips=6,spine=5,chest=9,neck=-1,head=-9,crown=-3,wing=-26,armR=-26,foreR=-12,handR=-16,armL=16,foreL=46,handL=16,sk=3,footL=(-.01,.04,5,0))),
           (.62,dict(x=-.13,y=-.03,hips=7,spine=6,chest=11,neck=-2,head=-12,crown=-3,wing=-30,armR=-30,foreR=-14,handR=-18,armL=18,foreL=54,handL=20,sk=4,footL=(-.02,.07,8,0))),(.72,dict(x=-.135,y=-.03,hips=7,spine=6,chest=11,neck=-2,head=-12,crown=-3,wing=-31,armR=-31,foreR=-14,handR=-18,armL=18,foreL=55,handL=20,sk=4,footL=(-.02,.075,8,0))),
           (.79,dict(x=-.02,y=-.07,hips=0,spine=0,chest=0,neck=0,head=-2,crown=0,wing=-8,armR=-16,armL=20,foreL=14,handL=4,sk=-1,footL=(.04,.04,3,0))),(.86,dict(x=.03,y=-.20,hips=-12,spine=-9,chest=-15,neck=3,head=22,crown=5,wing=26,armR=-6,foreR=-10,handR=-14,armL=-22,foreL=-10,handL=-20,sk=2,footL=(.17,0,0,0),footR=(-.12,.03,-20,0))),
           (.94,dict(x=.045,y=-.225,hips=-13,spine=-10,chest=-17,neck=3,head=25,crown=7,wing=32,armR=-10,foreR=-14,handR=-20,armL=-30,foreL=-14,handL=-26,sk=2,footL=(.17,0,0,0),footR=(-.12,.03,-20,0))),(1.20,dict(x=.02,y=-.18,hips=-11,spine=-8,chest=-14,neck=2,head=19,crown=2,wing=22,armR=-6,foreR=-8,handR=-10,armL=-18,foreL=-6,handL=-12,sk=2,footL=(.17,0,0,0),footR=(-.10,.02,-16,0))),
           (out,dict(x=.005,y=-.08,hips=-2,spine=-2,chest=-3,neck=0,head=4,crown=0,wing=8,armR=0,foreR=0,handR=0,armL=0,foreL=4,handL=0,sk=0,footL=(.13,.03,3,0),footR=(0,0,0,0))),(1.76,dict(x=.01,y=-.03,hips=1,spine=1,chest=2,neck=-.5,head=-2,crown=-1,wing=-6,armR=1,armL=-2,foreL=-3,handL=-5,sk=.6,footL=(.01,.02,2,0))),(T,O0)]
        g=fan((0,182,1.5,-6),(t1,182,1.5,-6),(.30,91,12,12),(.44,6,26,8),(.62,5,29,-3),(.72,5,30,-4),(.79,-28,22,30),(.825,-66,17,28),(.86,-103,13,4),(.90,-109,12,-8),(.97,-104,13,-4),(1.08,-82,11,-14),(1.20,-60,9,-18),(1.36,-42,7,-16),(1.52,20,7,-14),(1.70,133,3,-8),(1.80,170,1.5,0),(T,170,1.5,0))
    elif v=='F':      # 앞: 머리 위로 부챗살을 다 편 뒤, 보는 쪽 바닥으로 덮어 누른다. 얼굴은 부채 위로 남는다
        k=[(0,O0),(.12,dict(x=.02,y=-.09,hips=-1,spine=(-1,0,4),chest=(-2,0,7),head=(2,0,-6),crown=1,wing=12,armR=8,armL=6,foreL=8,sk=-1)),(.30,dict(x=.0,y=-.05,hips=1,spine=1,chest=2,head=(-1,0,0),wing=-10,armR=-14,foreR=-8,handR=-8,armL=20,foreL=14,handL=8,sk=1)),(.44,dict(x=-.03,y=-.025,hips=3,spine=(2,0,-4),chest=(5,0,-8),head=(-5,0,7),crown=-2,wing=-24,armR=-24,foreR=-12,handR=-14,armL=34,foreL=20,handL=14,sk=2)),
           (.62,dict(x=-.045,y=-.02,hips=3,spine=(3,0,-5),chest=(6,0,-10),head=(-7,0,10),crown=-3,wing=-28,armR=-28,foreR=-14,handR=-16,armL=42,foreL=22,handL=18,sk=2)),(.72,dict(x=-.047,y=-.02,hips=3,spine=(3,0,-5),chest=(6,0,-11),head=(-7,0,10),crown=-3,wing=-29,armR=-29,foreR=-14,handR=-16,armL=43,foreL=22,handL=18,sk=2)),(.79,dict(x=.0,y=-.08,hips=0,spine=(0,0,3),chest=(0,0,6),head=(-1,0,-2),wing=-8,armR=-16,armL=22,foreL=12,sk=0)),
           (.86,dict(x=.02,y=-.17,hips=-1,spine=(-2,0,13),chest=(-3,0,20),head=(4,0,-20),crown=3,wing=20,armR=-4,foreR=-8,handR=-10,armL=(8,0,10),foreL=0,handL=-10,sk=(-1,0,8),z=0.18,footL=(0,0,0,0.14),footR=(0,0,0,-0.26))),(.94,dict(x=.02,y=-.19,hips=-1,spine=(-2,0,15),chest=(-3,0,22),head=(5,0,-23),crown=5,wing=25,armR=-8,foreR=-12,handR=-14,armL=(2,0,14),foreL=-6,handL=-16,sk=(-1,0,10),z=0.19,footL=(0,0,0,0.14),footR=(0,0,0,-0.27))),
           (1.20,dict(x=.02,y=-.165,hips=0,spine=(-1,0,12),chest=(-2,0,18),head=(3,0,-18),crown=1,wing=16,armR=-4,foreR=-6,handR=-6,armL=(4,0,8),foreL=0,handL=-6,sk=(0,0,7),z=0.17,footL=(0,0,0,0.15),footR=(0,0,0,-0.25))),(out,dict(x=.01,y=-.08,hips=0,spine=(0,0,4),chest=(0,0,6),head=(0,0,-6),crown=0,wing=6,armR=0,foreR=0,handR=0,armL=2,foreL=4,handL=0,sk=(0,0,2),footL=(0,.03,0,.10),footR=(0,0,0,-.03))),(1.76,dict(x=.0,y=-.03,spine=0,chest=1,head=-1.5,crown=-1,wing=-5,armR=1,armL=-2,foreL=-2,handL=-4,sk=.5,footL=(0,.02,0,.01),footR=0)),(T,O0)]
        g=fan((0,172,1.5,-6),(t1,172,1.5,-6),(.30,88,12,12),(.44,8,26,8),(.62,4,29,-3),(.72,4,30,-4),(.79,2,25,0,0,20),(.825,-6,21,0,0,56),(.86,-12,18,0,0,80),(.90,-13,17,0,0,86),(.97,-12,17.5,0,0,82),(1.09,-9,16,0,0,66),(1.18,-4,14,0,0,22),(1.36,6,11,0,0,6),(1.52,56,9,-10),(1.70,133,3,-8),(1.80,170,1.5,0),(T,170,1.5,0))
    else:      # 뒤: 등 위로 부챗살을 다 편 뒤, 오른쪽 앞(화면 안쪽)을 덮어 누른다
        k=[(0,O0),(.12,dict(x=-.02,y=-.09,hips=1,spine=(1,0,-4),chest=(2,0,-7),head=(-2,0,-2),crown=-1,wing=-12,armR=-8,sk=1)),(.30,dict(x=.0,y=-.05,hips=-1,spine=-1,chest=-2,head=1,wing=10,armR=12,foreR=8,handR=8,armL=-8,foreL=-6,sk=-1)),(.44,dict(x=.03,y=-.025,hips=-3,spine=(-2,0,4),chest=(-5,0,7),head=(5,0,3),crown=2,wing=22,armR=22,foreR=14,handR=14,armL=-16,foreL=-10,handL=-10,sk=-2)),(.62,dict(x=.045,y=-.02,hips=-3,spine=(-3,0,5),chest=(-6,0,9),head=(7,0,4),crown=3,wing=26,armR=26,foreR=16,handR=16,armL=-20,foreL=-12,handL=-12,sk=-2)),
           (.72,dict(x=.047,y=-.02,hips=-3,spine=(-3,0,5),chest=(-6,0,10),head=(7,0,4),crown=3,wing=27,armR=27,foreR=16,handR=16,armL=-21,foreL=-12,handL=-12,sk=-2)),(.79,dict(x=.01,y=-.08,hips=0,spine=(0,0,-5),chest=(0,0,-8),head=(1,0,-1),wing=8,armR=12,armL=-8,sk=0)),(.86,dict(x=-.02,y=-.15,hips=2,spine=(3,0,-13),chest=(5,0,-20),head=(-4,0,-5),crown=-3,wing=-16,armR=(6,0,-14),foreR=4,handR=4,armL=12,foreL=8,handL=10,sk=(2,0,-8),z=-0.18,footL=(0,0,0,-0.26),footR=(0,0,0,0.14))),
           (.94,dict(x=-.025,y=-.17,hips=2,spine=(3,0,-15),chest=(6,0,-22),head=(-5,0,-6),crown=-5,wing=-21,armR=(10,0,-18),foreR=8,handR=8,armL=16,foreL=10,handL=14,sk=(3,0,-10),z=-0.19,footL=(0,0,0,-0.27),footR=(0,0,0,0.14))),(1.20,dict(x=-.02,y=-.145,hips=1,spine=(2,0,-12),chest=(4,0,-18),head=(-3,0,-4),crown=-1,wing=-12,armR=(6,0,-12),foreR=4,handR=2,armL=10,foreL=4,handL=6,sk=(1,0,-7),z=-0.17,footL=(0,0,0,-0.25),footR=(0,0,0,0.15))),
           (out,dict(x=.0,y=-.07,hips=0,spine=(0,0,-4),chest=(0,0,-6),head=0,crown=0,wing=-4,armR=0,foreR=0,handR=0,armL=2,foreL=0,handL=0,sk=(0,0,-2),footR=(0,.03,0,.10),footL=(0,0,0,-.03))),(1.76,dict(x=.0,y=-.03,spine=0,chest=-1,head=1.5,crown=1,wing=4,armR=-2,armL=-1,sk=-.5,footR=(0,.02,0,.01),footL=0)),(T,O0)]
        g=fan((0,-172,-1.5,6),(t1,-172,-1.5,6),(.30,-90,-12,-12),(.44,-14,-27,-8,0,4),(.62,-16,-29,3,0,5),(.72,-17,-30,4,0,5),(.79,-34,-25,-20,0,-10),(.825,-48,-21,-16,0,-26),(.86,-60,-18,0,0,-36),(.90,-64,-17,6,0,-40),(1.0,-61,-18,1,0,-36),(1.20,-60,-17,0,0,-36),(1.40,-74,-12,8,0,-18),(1.60,-126,-7,10),(1.80,-172,-1.5,4),(T,-172,-1.5,4))
    # 돌아올 때: 앞 부채는 뒤로, 뒤 부채는 앞에서부터 물러나 바꾸는 순간 두 부채의 자리가 같다(앞 .166, 뒤 -.34)
    ex=(lambda t,i:dict(fz=np.array([-.25*smooth((t-1.12)/(1.385-1.12)) if i==2 else .256*(1-smooth((t-1.385)/.22)) if i==3 else 0.]))) if v!='B' else None
    return T,segs,play(H,segs,[None]*len(segs),sorted(merge(k,g),key=lambda q:q[0]),ex),dict(snap=.72,hit=HIT)
def merge(k,g):
    """몸 열쇠와 부채 열쇠를 한 줄로(이름이 겹치는 0 은 부채 쪽을 따른다)"""
    n={x for _,d in g for x in d};return [(t,{a:b for a,b in d.items() if a not in n}) for t,d in k]+list(g)
# ================= ③ 종이 성벽: 두 팔을 가슴에 모아 웅크렸다가, 앞으로 밀어 세우며 천천히 들어 올린다 =================
def cast(H,v):
    T=2.34;t2=.925;out=1.68
    def ex(t,i):
        k=smooth((t-.40)/.2)*(1-smooth((t-.90)/.04));r=smooth((t-REL)/.06)*(1-smooth((t-1.34)/.25));return dict(head=np.array([(.9*k+.8*r)*S_(t*58)]),chest=np.array([(.5*k+.6*r)*S_(t*66+1)]),wing=np.array([(2.2*k+1.6*r)*S_(t*47)]),handL=np.array([(2.4*k+1.8*r)*S_(t*52+2)]),handR=np.array([(2.4*k+1.8*r)*S_(t*49)]))
    if v=='S':
        segs=[(0,'S',VIS['S']),(t2,'ST',VIS['ST']),(out,'S',VIS['S'])]
        a=[(0,O0),(.14,dict(x=.02,y=-.05,hips=-2,spine=-2,chest=-3,head=3,crown=1,wing=8,armR=24,foreR=20,handR=4,armL=14,foreL=30,handL=6,sk=-1)),(.42,dict(x=-.05,y=-.15,hips=-3,spine=-6,chest=-11,neck=-3,head=-8,crown=3,wing=24,armR=70,foreR=86,handR=44,armL=30,foreL=134,handL=20,sk=1)),(.74,dict(x=-.075,y=-.175,hips=-3,spine=-7,chest=-12,neck=-4,head=-10,crown=4,wing=29,armR=74,foreR=92,handR=50,armL=28,foreL=142,handL=24,sk=1)),(.88,dict(x=-.08,y=-.18,hips=-3,spine=-7,chest=-12,neck=-4,head=-10,crown=4,wing=30,armR=75,foreR=92,handR=50,armL=28,foreL=142,handL=24,sk=1)),(t2,dict(x=.0,y=-.12,hips=-3,spine=-4,chest=-7,neck=-1,head=0,crown=0,wing=10,armR=110,foreR=40,handR=34,armL=40,foreL=70,handL=20,sk=0,footL=(.06,.02,2,0)))]
        r=[(t2,dict(x=.0,y=-.12,hips=-3,spine=-4,chest=-7,neck=-1,head=0,crown=0,wing=10,armR=110,foreR=40,handR=34,armL=(16,50,0),foreL=6,handL=8,sk=0,footL=(.06,.02,2,0))),(REL,dict(x=.20,y=-.10,hips=-6,spine=-4,chest=-7,neck=1,head=11,crown=4,wing=-10,armR=150,foreR=-18,handR=34,armL=(18,0,0),foreL=0,handL=16,sk=-3,footL=(.34,0,0,0),footR=(.08,.02,-14,0))),(1.06,dict(x=.22,y=-.11,hips=-7,spine=-4,chest=-8,neck=1,head=12,crown=6,wing=-18,armR=154,foreR=-20,handR=38,armL=(20,0,0),foreL=0,handL=20,sk=-4,footL=(.34,0,0,0),footR=(.08,.02,-14,0))),
           (1.36,dict(x=.17,y=-.06,hips=-3,spine=-1,chest=-1,neck=0,head=1,crown=0,wing=-26,armR=170,foreR=-16,handR=44,armL=(36,0,0),foreL=6,handL=24,sk=-1,footL=(.34,0,0,0),footR=(.04,.0,-6,0))),(out,dict(x=.08,y=-.05,hips=-1,spine=0,chest=0,neck=0,head=0,crown=0,wing=-12,armR=104,foreR=10,handR=30,armL=(-6,30,0),foreL=0,handL=4,sk=0,footL=(.24,.03,3,0),footR=(0,0,0,0)))]
        c=[(out,dict(x=.08,y=-.05,hips=-1,spine=0,chest=0,head=0,wing=-12,armR=100,foreR=10,handR=30,armL=60,foreL=20,handL=30,sk=0,footL=(.24,.03,3,0))),(1.98,dict(x=.01,y=-.03,hips=1,spine=1,chest=1.5,neck=0,head=-1.5,wing=4,armR=6,foreR=-4,handR=0,armL=-2,foreL=-2,handL=-4,sk=.5,footL=(.01,.02,2,0))),(T,O0)]
        return T,segs,play(H,segs,[a,r,c],None,ex),dict(snap=.90,hit=REL)
    if v=='F':
        segs=[(0,'F',VIS['F']),(t2,'FG',VIS['FG']),(out,'F',VIS['F'])]
        a=[(0,O0),(.14,dict(y=-.05,chest=(-2,0,4),head=(2,0,-3),crown=1,wing=8,armR=24,foreR=20,handR=4,armL=14,foreL=30,handL=6,sk=0)),(.42,dict(x=-.01,y=-.15,hips=0,spine=(-2,0,8),chest=(-4,0,13),neck=0,head=(-2,0,-2),crown=2,wing=22,armR=62,foreR=70,handR=44,armL=20,foreL=130,handL=20,sk=0)),(.74,dict(x=-.01,y=-.175,hips=0,spine=(-2,0,9),chest=(-5,0,15),neck=0,head=(-2,0,-1),crown=3,wing=27,armR=66,foreR=76,handR=50,armL=18,foreL=138,handL=24,sk=0)),(.88,dict(x=-.01,y=-.18,hips=0,spine=(-2,0,9),chest=(-5,0,15),neck=0,head=(-2,0,-1),crown=3,wing=28,armR=67,foreR=76,handR=50,armL=18,foreL=138,handL=24,sk=0)),(t2,dict(x=.0,y=-.11,hips=0,spine=(-1,0,7),chest=(-2,0,11),neck=0,head=(0,0,-8),crown=0,wing=6,armR=(50,0,-30),foreR=30,handR=20,armL=20,foreL=50,handL=0,sk=0))]
        r=[(t2,dict(x=.0,y=-.11,hips=0,spine=(-1,0,7),chest=(-2,0,11),head=(0,0,-8),wing=6,armR=(50,0,-30),foreR=30,handR=20,armL=(20,0,-46),sk=0)),(REL,dict(x=.02,y=-.07,hips=0,spine=(-1,0,3),chest=(-2,0,5),head=(2,0,-6),crown=3,wing=-10,armR=(46,0,-84),foreR=10,handR=8,armL=(-6,0,-70),foreL=0,handL=0,sk=(0,0,5),footL=(0,0,0,.20),footR=(0,0,0,-.06))),(1.06,dict(x=.02,y=-.08,hips=0,spine=(-1,0,4),chest=(-2,0,6),head=(3,0,-8),crown=5,wing=-18,armR=(46,0,-88),foreR=10,handR=8,armL=(-6,0,-73),foreL=0,handL=0,sk=(0,0,6),footL=(0,0,0,.20),footR=(0,0,0,-.06))),
           (1.36,dict(x=.01,y=-.08,hips=0,spine=(0,0,5),chest=(0,0,6),head=(0,0,-8),crown=0,wing=-26,armR=(56,0,-88),foreR=10,handR=8,armL=(-6,0,-81),foreL=0,handL=0,sk=(0,0,3),footL=(0,0,0,.20),footR=(0,0,0,-.06))),(out,dict(x=.0,y=-.05,hips=0,spine=(0,0,2),chest=(0,0,3),head=(0,0,-3),crown=0,wing=-12,armR=(40,0,-30),foreR=10,handR=4,armL=(14,0,-40),foreL=0,handL=0,sk=0,footL=(0,.04,0,.08),footR=(0,0,0,0)))]
        c=[(out,dict(y=-.05,spine=(0,0,2),chest=(0,0,3),head=(0,0,-3),wing=-12,armR=(40,0,-30),foreR=10,handR=4,armL=6,foreL=10,handL=0,sk=0,footL=(0,.04,0,.08))),(1.98,dict(y=-.03,spine=0,chest=1,head=-1.5,wing=4,armR=3,foreR=-3,handR=0,armL=-2,foreL=-2,handL=-4,sk=.5,footL=(0,.02,0,.01))),(T,O0)]
        return T,segs,play(H,segs,[a,r,c],None,ex),dict(snap=.90,hit=REL)
    segs=[(0,'B',VIS['B']),(t2,'BR',VIS['BR']),(out,'B',VIS['B'])]
    a=[(0,O0),(.14,dict(y=-.05,chest=(2,0,-4),head=(-2,0,-2),wing=-8,armR=-14,foreR=-20,armL=14,foreL=20,sk=0)),(.42,dict(y=-.15,spine=(2,0,-9),chest=(4,0,-14),head=(1,0,-6),crown=-2,wing=-20,armR=-30,foreR=-96,handR=-30,armL=26,foreL=96,handL=30,sk=(0,0,-3))),(.74,dict(y=-.175,spine=(2,0,-10),chest=(5,0,-16),head=(1,0,-7),crown=-3,wing=-25,armR=-32,foreR=-104,handR=-36,armL=28,foreL=104,handL=36,sk=(0,0,-4))),(.88,dict(y=-.18,spine=(2,0,-10),chest=(5,0,-16),head=(1,0,-7),crown=-3,wing=-26,armR=-32,foreR=-104,handR=-36,armL=28,foreL=104,handL=36,sk=(0,0,-4))),(t2,dict(y=-.11,spine=(1,0,-7),chest=(2,0,-11),head=(0,0,-4),crown=0,wing=-6,armR=30,foreR=-30,handR=-10,armL=-30,foreL=30,handL=10,sk=0))]
    r=[(t2,dict(y=-.11,spine=(1,0,-7),chest=(2,0,-11),head=(0,0,-4),wing=-6,armR=(-50,0,10),foreR=-20,handR=-10,armL=(-30,0,-20),foreL=30,handL=10,sk=0)),(REL,dict(y=-.12,hips=0,spine=(1,0,-10),chest=(2,0,-15),head=(-1,0,-4),crown=-3,wing=10,armR=(-4,0,-26),foreR=0,handR=0,armL=(-112,0,-30),foreL=14,handL=0,sk=(0,0,-6),footR=(0,0,0,.18),footL=(0,0,0,-.06))),(1.06,dict(y=-.135,hips=0,spine=(1,0,-11),chest=(2,0,-17),head=(-1,0,-5),crown=-5,wing=17,armR=(-2,0,-29),foreR=2,handR=3,armL=(-116,0,-33),foreL=12,handL=-4,sk=(0,0,-7),footR=(0,0,0,.18),footL=(0,0,0,-.06))),
       (1.36,dict(y=-.07,hips=0,spine=(0,0,-4),chest=(0,0,-5),head=0,crown=0,wing=24,armR=(4,0,-22),foreR=2,handR=6,armL=(-126,0,-26),foreL=10,handL=-6,sk=(0,0,-3),footR=(0,0,0,.18),footL=(0,0,0,-.06))),(out,dict(y=-.05,spine=(0,0,-2),chest=(0,0,-2),head=0,wing=10,armR=(-40,0,-10),foreR=-10,handR=-10,armL=(-60,0,-10),foreL=10,handL=0,sk=0,footR=(0,.04,0,.08),footL=0))]
    c=[(out,dict(y=-.05,spine=(0,0,-2),chest=(0,0,-2),head=0,wing=10,armR=(40,0,-10),foreR=30,handR=14,armL=(-60,0,-10),foreL=10,sk=0,footR=(0,.04,0,.08))),(1.98,dict(y=-.03,spine=0,chest=-1,head=1.5,wing=-4,armR=-3,foreR=-3,handR=-4,armL=2,foreL=0,sk=-.5,footR=(0,.02,0,.01))),(T,O0)]
    return T,segs,play(H,segs,[a,r,c],None,ex),dict(snap=.90,hit=REL)
# ================= 맞음: 가슴이 뒤로 밀리고, 종이가 구겨지듯 허리에서 접혔다가 펴진다 =================
def hit(H,v):
    T=.66
    if v=='S':k=[(0,O0),(.05,dict(x=-.07,y=-.02,hips=5,spine=5,chest=11,neck=2,head=15,crown=9,wing=-24,armR=-22,foreR=-10,handR=10,armL=11,foreL=32,handL=-14,sk=-3)),(.17,dict(x=-.10,y=-.13,hips=6,spine=-9,chest=-13,neck=-2,head=-7,crown=-8,wing=22,armR=16,foreR=14,handR=-8,armL=20,foreL=26,handL=10,sk=(4,0,8))),(.38,dict(x=-.03,y=-.05,hips=-1,spine=2,chest=4,neck=0,head=-4,crown=3,wing=-7,armR=-4,foreR=-3,handR=4,armL=-3,foreL=5,handL=4,sk=(1,0,2))),(T,O0)]
    else:
        q=1 if v=='F' else -1;k=[(0,O0),(.05,dict(x=.035*q,y=-.02,hips=2.5*q,spine=(3*q,0,-6*q),chest=(7*q,0,-10*q),neck=q,head=(9*q,0,-8*q),crown=9*q,wing=-22*q,armR=(-18*q),foreR=-10*q,armL=20*q,foreL=12*q,handL=-10*q,sk=-2)),(.17,dict(x=.05*q,y=-.14,hips=2*q,spine=(-3*q,0,11*q),chest=(-6*q,0,15*q),neck=0,head=(-4*q,0,2*q),crown=-7*q,wing=20*q,armR=14*q,foreR=12*q,armL=14*q,foreL=20*q,handL=8*q,sk=(2,0,6*q))),(.38,dict(x=.012*q,y=-.05,hips=-1*q,spine=(q,0,-2*q),chest=(2*q,0,-3*q),neck=0,head=(-3*q,0,q),crown=2*q,wing=-6*q,armR=-3*q,foreR=-3*q,armL=-2*q,foreL=4*q,handL=3*q,sk=.5)),(T,O0)]
        if v=='B':k[2]=(.17,dict(x=-.055,y=-.21,hips=3,spine=(9,0,-8),chest=(13,0,-12),neck=2,head=(10,0,-2),crown=8,wing=-28,armR=-18,foreR=-18,handR=-8,armL=-16,foreL=-20,handL=-10,sk=(-2,0,16)))      # 등을 보일 때는 앞으로 숙여도 티가 안 난다: 옆으로 접혀 주저앉는다
    segs=[(0,v,VIS[v])];return T,segs,play(H,segs,[None],k),{}
# ================= 쓰러짐: 무릎이 풀리고, 잘록한 허리 매듭에서 접히며 주저앉아, 벗겨진 왕관 곁에 구겨진 종이로 남는다 =================
def death(H,v):
    T=2.9
    if v=='B':
        k=[(0,O0),(.08,dict(footL=0,footR=0,x=.03,y=-.02,hips=-3,spine=(-4,0,5),chest=(-8,0,8),head=(-10,0,6),crown=-8,wing=20,armR=18,foreR=10,armL=-20,foreL=-12,sk=2)),(.32,dict(x=.02,y=-.16,hips=2,spine=(5,0,-8),chest=(9,0,-11),head=(5,0,-3),crown=5,cr=(.008,-.022,0),wing=-14,armR=-12,foreR=-8,armL=-6,foreL=8,sk=(-2,0,12))),(.62,dict(x=-.02,y=-.42,hips=6,spine=(15,0,-12),chest=(20,0,-15),head=(6,0,-4),crown=-2,cr=(.024,-.024,0),wing=-14,armR=(-40,0,0),foreR=-20,armL=-24,foreL=6,sk=(-6,0,36))),(.80,dict(x=-.02,y=-.39,hips=5,spine=(13,0,-11),chest=(17,0,-13),head=(2,0,-3),crown=1,cr=(.024,-.024,0),wing=-4,armR=(-36,0,0),foreR=-16,armL=-21,foreL=4,sk=(-5,0,33))),(1.02,dict(footL=(0,0,0,.05),footR=(0,0,0,-.03),x=-.02,y=-.43,hips=6,spine=(15,0,-12),chest=(20,0,-15),head=(5,0,-4),crown=-2,cr=(.024,-.024,0),wing=-2,armR=(-40,0,0),foreR=-19,armL=-24,foreL=6,sk=(-6,0,37)))]
        q=dict(sk=(-14,0,80),footL=(0,.07,0,.94),footR=(0,.07,0,.88));k+=[(1.42,dict(x=-.08,y=-.86,hips=14,spine=(36,0,-10),chest=(42,0,-10),head=(10,0,0),crown=-14,wing=-30,armR=(-154,0,0),foreR=-10,handR=-18,armL=(-144,0,0),foreL=14,handL=-10,cr=(-.05,.05,0),**q)),(1.54,dict(x=-.08,y=-.81,hips=13,spine=(32,0,-9),chest=(37,0,-9),head=(4,0,0),crown=-30,wing=-62,armR=(-147,0,0),foreR=-14,handR=-10,armL=(-136,0,0),foreL=10,handL=-4,cr=(-.18,.06,0),**q)),(1.72,dict(x=-.09,y=-.88,hips=15,spine=(37,0,-10),chest=(44,0,-10),head=(12,0,0),crown=-40,wing=-86,armR=(-161,0,0),foreR=-11,handR=-23,armL=(-153,0,0),foreL=13,handL=-15,cr=(-.34,-.20,0),**q)),
           (2.30,dict(x=-.09,y=-.89,hips=15,spine=(38,0,-10),chest=(45,0,-10),head=(13,0,0),crown=-41,wing=-116,armR=(-163,0,0),foreR=-11,handR=-23,armL=(-155,0,0),foreL=13,handL=-15,cr=(-.34,-.21,0),**q)),(T,dict(x=-.09,y=-.89,hips=15,spine=(38,0,-10),chest=(45,0,-10),head=(13,0,0),crown=-41,wing=-118,armR=(-163,0,0),foreR=-11,handR=-23,armL=(-155,0,0),foreL=13,handL=-15,cr=(-.34,-.21,0),**q))]
        segs=[(0,'B',VIS['B'])];return T,segs,play(H,segs,[None],k),{}
    segs=[(0,'S',VIS['S'])] if v=='S' else [(0,'F',VIS['F']),(.30,'S',VIS['S'])]
    e=[(.32,dict(x=-.06,y=-.15,hips=5,spine=-6,chest=-10,neck=-1,head=-4,crown=-6,wing=18,armR=14,foreR=10,handR=-6,armL=12,foreL=16,handL=8,sk=(3,0,10))),(.62,dict(x=.02,y=-.42,hips=-7,spine=-16,chest=-22,neck=-4,head=-6,crown=4,wing=10,armR=62,foreR=30,handR=10,armL=30,foreL=6,handL=10,sk=(7,0,42),footL=(.10,0,0,0),footR=(-.08,0,0,0))),(.80,dict(x=.02,y=-.39,hips=-6,spine=-14,chest=-19,neck=-3,head=-1,crown=-2,wing=0,armR=56,foreR=26,handR=6,armL=26,foreL=6,handL=6,sk=(6,0,39),footL=(.10,0,0,0),footR=(-.08,0,0,0))),(1.02,dict(x=.02,y=-.43,hips=-7,spine=-16,chest=-21,neck=-4,head=-5,crown=2,wing=-4,armR=60,foreR=28,handR=8,armL=28,foreL=6,handL=8,sk=(7,0,43),footL=(.11,0,0,0),footR=(-.10,0,0,0)))]
    q=dict(neck=-6,sk=(16,0,80),footL=(.86,-.08,30,0),footR=(-.60,-.11,-140,0))
    e+=[(1.42,dict(x=.08,y=-.88,hips=-15,spine=-38,chest=-44,head=-10,crown=26,wing=30,armR=168,foreR=0,handR=24,armL=150,foreL=-46,handL=44,cr=(.05,.05,0),**q)),(1.54,dict(x=.08,y=-.83,hips=-14,spine=-34,chest=-39,head=-4,crown=48,wing=64,armR=160,foreR=6,handR=16,armL=142,foreL=-40,handL=36,cr=(.18,.09,0),**q)),(1.72,dict(x=.09,y=-.90,hips=-16,spine=-39,chest=-46,head=-12,crown=60,wing=88,armR=174,foreR=-1,handR=28,armL=160,foreL=-53,handL=49,cr=(.31,-.02,0),**q)),
        (2.30,dict(x=.09,y=-.91,hips=-16,spine=-40,chest=-47,head=-13,crown=62,wing=122,armR=176,foreR=-1,handR=28,armL=162,foreL=-53,handL=49,cr=(.31,-.02,0),**q)),(T,dict(x=.09,y=-.91,hips=-16,spine=-40,chest=-47,head=-13,crown=62,wing=125,armR=176,foreR=-1,handR=28,armL=162,foreL=-53,handL=49,cr=(.31,-.02,0),**q))]
    s=[(0,O0),(.08,dict(x=-.07,y=-.01,hips=6,spine=5,chest=11,neck=3,head=15,crown=9,wing=-24,armR=-24,foreR=-12,handR=8,armL=11,foreL=34,handL=-8,sk=-3))] if v=='S' else [(0,O0),(.08,dict(x=.02,y=-.02,hips=3,spine=(3,0,-6),chest=(6,0,-9),neck=1,head=(8,0,-8),crown=8,wing=-22,armR=-20,foreR=-10,armL=24,foreL=14,handL=-8,sk=-2)),(.30,dict(x=-.05,y=-.14,hips=4,spine=-5,chest=-8,neck=-1,head=-3,crown=-5,wing=16,armR=12,foreR=9,handR=-5,armL=12,foreL=15,handL=7,sk=(3,0,9)))]
    return T,segs,play(H,segs,[s+e] if v=='S' else [s,[(.30,dict(x=-.055,y=-.14,hips=5,spine=-5,chest=-9,neck=-1,head=-3,crown=-5,wing=17,armR=13,foreR=9,handR=-5,armL=12,foreL=15,handL=7,sk=(3,0,9)))]+e]),{}
def whole(K,c):
    """모든 동작이 모든 뼈의 값을 갖게(앞 동작의 자세가 남지 않게): 빠진 뼈는 쉬는 자리로 채운다"""
    T,tr=c;n9=len(T);o={}
    for n in K.bn:
        pa=K.R.P[n]
        if pa is None:continue
        p,q=tr.get(n,(None,None));o[n]=(p if p is not None else np.tile(K.R.J[n]-K.R.J[pa],(n9,1)),q if q is not None else np.tile(np.array([0,0,0,1.]),(n9,1)))
    return T,o
def all_clips(K):
    H=Hum(K,dict(F=1,FR=1,FG=1,B=-1,BR=-1));out={};meta={}
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(H,v),{}),walk=(TW,walk9(H,v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=whole(K,c);meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=g(H,v);c,x=bake(K,dur,segs,fn);out[n+v]=whole(K,c);meta[n+v]=dict(**m,**x)
    return out,meta
