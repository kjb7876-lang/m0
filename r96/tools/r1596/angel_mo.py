"""보라검천사 동작. 가릴 눈도 없이 서 있는 천사의 등에서 거미 다리 다섯이 제멋대로 꿈틀거린다: 몸은 조용하고, 다리가 먼저 사냥감을 알아챈다. 찌르기는 온몸을 던지는 한 줄, 내려찍기는 다리들이 머리 위로 넘어와 꽂힌다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
from hum import *
HIT=.86;REL=.98
VIS=dict(S=[1,10],SR=[2,10],SA=[3,10],F=[4,11],FR=[5,11],FA=[6,11],B=[7,12],BR=[8,12],BA=[9,12])
WB={};KN=['k1R','k2R','k3R','k4L','k5L'];WINGS=['wgR',*KN]
HALO=dict(S=(-.62,-1.02),F=(-.40,-1.16),B=(.46,-1.20))      # 쓰러질 때 후광이 구르는 거리와 떨어지는 높이(m)
Z0={k:0 for k in ['x','y','hips','spine','chest','neck','head','halo','armR','foreR','handR','wpn','armL','foreL','handL','sk']}
F0=dict(footR=(0,0,0,0),footL=(0,0,0,0));N0=dict(pinR=(0,0,0,0),pinL=(0,0,0,0))
def lg(up=0,cu=0,**k):
    """거미 다리 다섯: 들기(+ 위로), 오므리기(- 안으로). 하나짜리 값이면 모두 같게"""
    u=up if hasattr(up,'__len__') else [up]*5;c=cu if hasattr(cu,'__len__') else [cu]*5;return {n:(u[i],c[i],0,0,0) for i,n in enumerate(KN)}
def wg(a=0,b=0,s=0):return dict(wgR=(a,b,s,0,0))
G0={**lg(),**wg()};O0={**Z0,**F0,**N0,**G0};E0={**Z0,**F0,**G0}
def tick(t,at,w=.06,T=None):
    d=t-at
    if T:d=(d+T/2)%T-T/2
    return math.exp(-(d/w)**2)
# ================= 서 있기: 5.6초 고리. 몸은 숨만 쉬고, 다리는 저마다 까딱인다 =================
TI=5.6;TW9=[(.5,.68,3.1),(1.7,4.2,4.36),(2.5,2.66,5.1),(1.1,3.7,3.86),(.2,2.1,4.7)]
def legs9(t,s=1.):
    """다리마다 다른 때에 톡톡 끊어 움직인다"""
    a=PI2*t/TI;u=[];c=[]
    for i in range(5):
        k=sum(tick(t,q,.075,TI) for q in TW9[i]);u.append(s*(2.4*S_(a+1.7*i)+1.6*S_(2*a+2.3*i)+5.5*k));c.append(s*(3.2*S_(a+1.7*i-.9)+7.5*k))
    return lg(u,c)
def idle(H,v):
    def f(t,i):
        a=PI2*t/TI;b=2*a;s=1. if v=='S' else .5
        c=dict(y=-.010+.010*S_(b-1.2),x=.012*S_(a)*(1 if v=='S' else 1.3),hips=.6*S_(a-.2)*s,spine=.6*S_(b-1.5),chest=1.0*S_(b-1.9)*s+.5*S_(a-.5),neck=-.5*S_(b-2.1),head=2.4*S_(a-1.3)+3.2*tick(t,3.3,.22,TI)*(1 if v!='B' else -1),halo=1.4*S_(a-1.7),
            armR=-.9*S_(b-2.0)-1.0*S_(a-.8),foreR=-1.1*S_(b-2.5)-1.2*S_(a-1.3),handR=-1.2*S_(b-3.)-1.6*S_(a-1.9),wpn=1.2*S_(a-2.6),armL=1.3*S_(b-2.1)-1.2*S_(a-.9),foreL=1.8*S_(b-2.6)-1.6*S_(a-1.5),handL=3.4*S_(b-3.1)-3*S_(a-2.1),sk=.5*S_(a-1.),
            **wg(2.2*S_(b-2.2)+1.4*S_(a),3.*S_(b-3.0),1.6*S_(b-2.6)),**legs9(t))
        return H.legs(v,c)
    return f
# ================= 걷기: 몸은 미끄러지듯, 다리들은 허공을 디디며 따라온다 =================
TW,VW=1.16,1.14
def walk9(H,v):
    side=v=='S';A=VW*.86*TW*.6/2 if side else VW*TW*.6/2*.86
    up=dict(cR=.24,cL=-.18,yR=.0,yL=.0) if side else {};w=walk(H,v,TW,A,side,.13,.022,.8,up)
    def f(t,i):
        a=PI2*t/TW;b=2*a;c=w(t,i)
        q=dict(hips=(-4+1.2*S_(b-.9)) if side else 2.6*S_(a-.3),spine=-1.5 if side else -1.4*S_(a-.3),chest=(-3-1.3*S_(b-1.5)) if side else -2.6*S_(a-.6),neck=1. if side else 0,head=(5+1.3*S_(b-1.9)) if side else 1.6*S_(a-1.),halo=1.6*S_(b-2.4),
            armR=(-3-7*C_(a-.35)) if side else 3*S_(a-.4),foreR=(2-5*C_(a-1.0)) if side else 2.5*S_(a-.9),handR=(-4*C_(a-1.6)) if side else 2.5*S_(a-1.5),wpn=(3-3*C_(a-2.2)) if side else 2*S_(a-2.1),
            armL=(4+16*C_(a-.35)) if side else 5*S_(a-.4),foreL=(8+9*C_(a-1.0)) if side else 5*S_(a-.9),handL=(9*C_(a-1.6)) if side else 6*S_(a-1.5),sk=(-3+2.2*S_(b-1.2)) if side else 2*S_(a-.8),
            **wg(3.4*S_(b-1.8)+(-3 if side else 0),4*S_(b-2.7),3*S_(b-2.2)))
        ph=[0,.42,.78,.2,.62];u=[];k=[]
        for j in range(5):s=(t/TW+ph[j])%1.;h=S_(math.pi*min(1,s/.42))**1.3 if s<.42 else 0.;u.append(13*h-5*math.sin(PI2*(s-.1)));k.append(17*h-6)
        return H.legs(v,add(c,{**q,**lg(u,k)}))
    return f
# ================= 바탕 열쇠: 칼을 뒤로 빼기, 제자리로 =================
def draw(G=None):
    """S → SR: 웅크리며 칼끝을 등 뒤로 돌린다"""
    G=G or {};g1={**lg(-10,-10),**wg(-8,-8),**G.get(1,{})};g2={**lg([14,20,16,12,10],[8,10,8,10,8]),**wg(10,6),**G.get(2,{})}
    a=[(0,O0),(.12,dict(x=.03,y=-.05,hips=-3,spine=-2,chest=-4,head=3,halo=-3,armR=6,foreR=4,handR=3,wpn=4,armL=3,foreL=4,**lg(-6,-8),**wg(-5,-5))),
       (.24,dict(x=.0,y=-.06,hips=0,spine=0,chest=-1,head=1,armR=-10,foreR=-18,handR=-16,wpn=-20,armL=8,foreL=8,sk=1,**g1)),
       (.34,dict(x=-.05,y=-.045,hips=4,spine=2,chest=4,neck=-1,head=-5,halo=4,armR=-16,foreR=-30,handR=-26,wpn=-34,armL=16,foreL=14,handL=8,sk=3,footR=(-.08,.0,0,0),footL=(-.07,.05,6,0),**g2))]
    r=[(.34,dict(x=-.03,y=-.04,hips=-3,spine=-2,chest=-4,neck=0,head=4,halo=2,armR=-1,foreR=-3,handR=-5,wpn=-8,armL=-12,foreL=-10,sk=-1,footL=(.04,.02,0,0),**g2)),
       (.46,dict(x=-.03,y=-.03,hips=0,spine=0,chest=0,head=0,halo=0,armR=-2,foreR=-3,handR=-4,wpn=-5,armL=0,foreL=0,sk=1,footL=(0,0,0,0),**{**lg([18,26,20,18,16],[6,10,6,8,8]),**wg(14,8),**G.get(3,{})})),
       (.68,dict(x=-.06,y=-.06,hips=4,spine=2,chest=5,neck=-1,head=-5,halo=5,armR=-8,foreR=-6,handR=-6,wpn=-5,armL=8,foreL=8,handL=6,sk=2,footL=(.0,.07,9,0),**{**lg([26,36,28,26,24],[4,8,4,8,8]),**wg(20,10),**G.get(4,{})})),
       (.77,dict(x=.02,y=-.08,hips=-3,spine=-2,chest=-5,neck=0,head=3,halo=0,armR=-4,foreR=2,handR=0,wpn=4,armL=-6,foreL=-4,sk=-1,footL=(.08,.03,2,0),**{**lg([24,32,26,22,20],[0,4,0,4,4]),**wg(12,4),**G.get(5,{})}))]
    return a,r
def back(out,T,k=1.,x=.06):
    """앞으로 뻗은 팔을 거두어 제자리로"""
    return [(out,dict(x=x,y=-.07,hips=-4,spine=-2,chest=-5,neck=0,head=2,halo=-2,armR=46*k,foreR=30*k,handR=-6*k,wpn=-30*k,armL=-16*k,foreL=-10*k,handL=0,sk=-3,footR=(-.14,.0,0,0),footL=(.10,.0,0,0),**lg([6,10,8,-4,-4],4),**wg(8,4))),
            (out+.24,dict(x=.0,y=-.035,hips=2,spine=1,chest=2,neck=-1,head=-2,halo=2,armR=2,foreR=6,handR=-2,wpn=2,armL=2,foreL=2,handL=-3,sk=1,footR=(-.05,.06,-5,0),footL=(.04,.0,0,0),**lg([-6,-8,-5,-5,-6],-6),**wg(-5,-4))),(T,E0)]
# ================= ① 찌르기: 등 뒤로 뺐던 칼을 온몸으로 밀어 넣는다 =================
def atk1(H,v):
    if v!='S':return fb(H,v,False)
    out=1.32;T=1.85;a,r=draw();segs=[(0,'S',VIS['S']),(.34,'SR',VIS['SR']),(.77,'SA',VIS['SA']),(out,'S',VIS['S'])]
    b=[(.77,dict(x=-.24,y=.10,hips=9,spine=5,chest=10,neck=-2,head=-10,halo=10,armR=-58,foreR=74,handR=6,wpn=-14,armL=34,foreL=30,handL=16,sk=8,footR=(.20,.0,0,0),footL=(-.32,.09,12,0),**lg([20,26,20,10,8],[-4,-6,-6,-6,-6]),**wg(-14,-12))),
       (.815,dict(x=-.06,y=.03,hips=3,spine=2,chest=3,neck=0,head=-3,halo=6,armR=-26,foreR=34,handR=2,wpn=-6,armL=14,foreL=12,sk=5,footR=(.08,.0,0,0),footL=(-.10,.07,6,0),**lg([8,12,8,-8,-8],-8),**wg(-6,-8))),
       (.86,dict(x=.07,y=-.03,hips=-3,spine=-2,chest=-4,neck=1,head=4,halo=-5,armR=3,foreR=-2,handR=0,wpn=1,armL=-6,foreL=-5,handL=-5,sk=-3,footR=(0,0,0,0),footL=(.03,.0,0,0),**lg([-10,-12,-9,-22,-18],[-8,-10,-8,2,4]),**wg(12,14))),
       (.95,dict(x=.085,y=-.045,hips=-4,spine=-2,chest=-5,neck=1,head=5,halo=-4,armR=4,foreR=-3,handR=1,wpn=2,armL=-8,foreL=-6,handL=-7,sk=-1,footL=(.03,0,0,0),**lg([-6,-8,-6,-18,-14],-4),**wg(16,16))),
       (1.14,dict(x=.06,y=-.03,hips=-2,spine=-1,chest=-3,neck=0,head=2,halo=1,armR=1,foreR=-1,handR=0,wpn=0,armL=-4,foreL=-3,handL=-2,sk=1,footL=(.02,0,0,0),**lg([0,2,0,-10,-8],2),**wg(8,8))),
       (out,dict(x=-.08,y=.04,hips=5,spine=3,chest=6,neck=-1,head=-5,halo=3,armR=-34,foreR=30,handR=-4,wpn=-8,armL=8,foreL=6,sk=3,footR=(.08,.0,0,0),footL=(-.14,.05,6,0),**lg([8,10,8,0,0],4),**wg(4,2)))]
    return T,segs,clip(H,segs,None,[a,r,b,back(out,T)],WB,None),dict(snap=.74,hit=HIT)
# ================= ② 다리 내리꽂기: 등 뒤의 다리들이 머리 위로 넘어와 발밑에 꽂힌다 =================
def tipxy(H,v,c,n):
    R=H.K.R;_,_,W,P=H.K.solve(v,c);b=n+'c';return (P[b]+W[b]@(R.T[b]-R.J[b]))[:2]
def aim(H,v,pose,**t):
    """거미 다리 끝을 정한 자리에 놓는다: 이름=(x, y, 처음 들기, 처음 오므리기) → 들기·오므리기"""
    from scipy.optimize import least_squares
    c={k:np.atleast_1d(np.asarray(x,float)) for k,x in {**Z0,**G0,**pose}.items()};o={}
    for n,(x,y,u,k) in t.items():
        r=least_squares(lambda q:np.r_[tipxy(H,v,{**c,n:np.array([q[0],q[1],0,0,0.])},n)-[x,y],(q[1]-k)*.0015],[u,k],x_scale=[20,20]);o[n]=(float(r.x[0]),float(r.x[1]),0,0,0)
    return o
def atk2(H,v):
    """긴 다리 하나가 머리를 넘어와 꽂히고, 앞쪽 두 다리가 함께 찍는다. 나머지 둘은 등 뒤에서 곤두선다"""
    if v=='F':return atk2F(H)
    if v!='S':return fb(H,v,True)
    out=1.30;T=2.0;sw=lambda k:dict(armR=-14*k,foreR=-22*k,handR=-20*k,wpn=-36*k)
    G={1:{**lg(-16,-22),**wg(-10,-10)},2:{**lg([20,34,22,24,20],[10,8,12,10,8]),**wg(6,2)},3:{**lg([30,66,38,44,38],[10,10,12,16,12]),**wg(4,2)},4:{**lg([44,92,56,62,54],[14,12,16,22,16]),**wg(-2,-2)},5:{**lg([48,98,62,68,60],[16,12,18,26,18]),**wg(-6,-6)}}
    a,r=draw(G);segs=[(0,'S',VIS['S']),(.34,'SR',VIS['SR']),(.77,'S',VIS['S'])]
    def K9(t,p,bk,q,w):return (t,{**p,**lg([bk[0],0,bk[1],0,0],[bk[2],0,bk[3],0,0]),**aim(H,'S',p,**q),**wg(*w)})
    A=[(.77,dict(x=.02,y=.03,hips=4,spine=3,chest=6,neck=-1,head=-8,halo=9,**sw(1.05),armL=20,foreL=22,handL=12,sk=4,footR=(-.06,0,0,0),footL=(-.04,.08,10,0)),(50,64,18,20),dict(k2R=(-.10,2.86,98,20),k4L=(.86,2.36,70,20),k5L=(.86,1.92,60,20)),(-14,-12)),
       (.815,dict(x=.08,y=-.03,hips=-3,spine=-3,chest=-6,neck=0,head=0,halo=4,**sw(1.05),armL=8,foreL=10,sk=1,footL=(.04,.05,6,0)),(44,56,14,16),dict(k2R=(1.18,2.10,140,30),k4L=(1.32,1.50,20,10),k5L=(1.08,1.32,10,10)),(-6,-10)),
       (.86,dict(x=.13,y=-.13,hips=-9,spine=-6,chest=-13,neck=1,head=7,halo=-6,**sw(1.),armL=-14,foreL=-8,handL=-8,sk=-3,footR=(-.06,0,0,0),footL=(.10,.0,0,0)),(22,28,-4,-6),dict(k2R=(1.46,.56,160,78),k4L=(1.30,.34,-30,-10),k5L=(.90,.44,-30,-14)),(16,14)),
       (.96,dict(x=.14,y=-.16,hips=-10,spine=-6,chest=-15,neck=1,head=9,halo=-4,**sw(1.04),armL=-18,foreL=-10,handL=-10,sk=-2,footL=(.10,0,0,0)),(14,18,-8,-12),dict(k2R=(1.46,.48,160,80),k4L=(1.29,.28,-34,-12),k5L=(.90,.40,-32,-14)),(22,18)),
       (1.18,dict(x=.12,y=-.12,hips=-8,spine=-5,chest=-11,neck=0,head=6,halo=1,**sw(.8),armL=-12,foreL=-6,handL=-4,sk=0,footL=(.10,0,0,0)),(18,22,0,-2),dict(k2R=(1.44,.50,160,78),k4L=(1.27,.30,-32,-12),k5L=(.89,.42,-30,-14)),(12,10)),
       (1.34,dict(x=.05,y=-.05,hips=-2,spine=-1,chest=-2,neck=-1,head=0,halo=3,**sw(.35),armL=-2,foreL=0,sk=1,footL=(.08,.0,0,0)),(12,14,4,4),dict(k2R=(1.30,1.55,140,50),k4L=(1.22,1.02,0,0),k5L=(.92,.92,0,0)),(4,4)),
       (1.52,dict(x=.0,y=-.02,hips=2,spine=1,chest=3,neck=-1,head=-3,halo=2,armR=2,foreR=2,handR=-2,wpn=1,armL=3,foreL=3,handL=-3,sk=1,footL=(.04,.05,5,0),footR=(0,0,0,0)),(6,8,4,4),dict(k2R=(-.10,2.70,90,24),k4L=(.95,1.45,14,4),k5L=(.78,1.18,12,4)),(-4,-4))]
    b=[K9(*q) for q in A]+[(1.80,dict(x=.0,y=-.01,hips=.5,spine=0,chest=.5,neck=0,head=-1,halo=0,armR=0,foreR=0,handR=0,wpn=0,armL=0,foreL=0,handL=0,sk=0,footL=(0,0,0,0),**lg([-6,-4,-6,-6,-5],-5),**wg(-3,-3))),(T,E0)]
    return T,segs,clip(H,segs,None,[a,r,b],WB,None),dict(snap=.74,hit=HIT,lag=['wgR','k1R','k3R'])
def atk2F(H):
    """앞에서 본 내리꽂기: 칼은 몸 옆으로 내려 두고, 다리 다섯이 후광 위로 솟았다가 몸 양옆 땅에 꽂힌다. 칼 휘두르기로 읽히면 안 된다"""
    out=1.32;T=2.0
    def K(t,v,p,q,w):return (t,{**p,**aim(H,v,p,**dict(zip(('k2R','k4L','k1R','k5L','k3R'),q))),**wg(*w)})
    low=lambda k:dict(armR=8*k,foreR=4*k,handR=6*k,wpn=10*k)
    a=[(0,E0),(.13,dict(y=-.06,x=.01,hips=-1,chest=-2,head=2,halo=-3,**low(.5),armL=-3,foreL=2,**lg(-10,-14),**wg(-6,-6))),
       K(.36,'F',dict(x=.0,y=-.02,hips=0,spine=0,chest=1,neck=0,head=-1,halo=3,**low(.8),armL=5,foreL=5,sk=1),[(.95,2.05,70,20),(-.72,1.92,50,20),(1.10,1.75,40,14),(-.80,1.48,40,16),(1.05,1.30,40,14)],(8,4)),
       K(.52,'F',dict(x=-.01,y=.01,hips=1,spine=1,chest=2,neck=0,head=-3,halo=6,**low(1.),armL=8,foreL=8,handL=5,sk=2,footR=(0,.0,0,0),footL=(0,.0,0,0)),[(.74,2.62,96,28),(-.56,2.40,80,24),(1.02,2.22,66,20),(-.88,1.92,60,20),(1.16,1.72,60,20)],(6,2)),
       K(.70,'F',dict(x=-.01,y=.03,hips=1,spine=1,chest=3,neck=-1,head=-5,halo=9,**low(1.1),armL=11,foreL=11,handL=8,sk=2,footR=(0,.03,-5,0),footL=(0,.03,-5,0)),[(.62,2.76,102,32),(-.50,2.50,86,28),(.98,2.36,74,24),(-.90,2.06,66,22),(1.20,1.90,66,22)],(-2,-4)),
       K(.77,'F',dict(x=.0,y=.0,hips=0,chest=0,neck=0,head=0,halo=4,**low(1.3),armL=4,foreL=4,sk=0,footR=(-.06,.02,0,0),footL=(.06,.02,0,0)),[(.72,2.56,96,28),(-.62,2.32,80,24),(1.06,2.10,66,20),(-.96,1.82,60,20),(1.20,1.62,60,20)],(-8,-8))]
    sw=lambda k:dict(armR=26*k,foreR=10*k,handR=16*k,wpn=46*k)
    b=[K(.77,'FR',dict(x=.0,y=.07,hips=0,spine=0,chest=2,neck=0,head=-4,halo=7,**sw(.9),armL=14,foreL=8,sk=2,footR=(.04,.06,-6,0),footL=(-.05,.06,-6,0)),[(.92,2.36,90,28),(-.72,2.12,76,24),(1.26,1.86,60,20),(-1.02,1.60,54,20),(1.30,1.40,54,18)],(-12,-12)),
       K(.815,'FR',dict(x=.0,y=-.02,hips=0,spine=0,chest=0,neck=0,head=0,halo=1,**sw(1.),armL=4,foreL=2,sk=0,footR=(.0,.02,0,0),footL=(.0,.02,0,0)),[(1.05,1.30,30,-20),(-.92,1.00,20,-20),(1.42,1.06,10,0),(-1.02,.86,10,0),(1.20,.80,10,0)],(-6,-10)),
       K(.86,'FR',dict(x=.0,y=-.13,hips=-1,spine=-1,chest=-4,neck=1,head=6,halo=-7,**sw(1.08),armL=-14,foreL=-8,handL=-8,sk=-2,footR=(-.03,.0,0,0),footL=(.04,.0,0,0)),[(.34,.16,-30,-60),(-.44,.26,-30,-40),(1.22,.34,-40,-20),(-.92,.62,-20,-14),(.74,.30,-50,-20)],(14,14)),
       K(.97,'FR',dict(x=.0,y=-.15,hips=-1,spine=-1,chest=-5,neck=1,head=7,halo=-4,**sw(1.1),armL=-17,foreL=-9,handL=-9,sk=-1,footR=(-.03,.0,0,0),footL=(.04,.0,0,0)),[(.33,.14,-32,-62),(-.43,.24,-32,-42),(1.20,.32,-42,-22),(-.91,.60,-22,-16),(.73,.28,-52,-22)],(20,18)),
       K(1.18,'FR',dict(x=.0,y=-.11,hips=0,spine=0,chest=-3,neck=0,head=4,halo=1,**sw(1.),armL=-10,foreL=-5,handL=-4,sk=0,footR=(-.03,.0,0,0),footL=(.04,.0,0,0)),[(.34,.15,-30,-60),(-.44,.25,-30,-40),(1.21,.33,-40,-20),(-.92,.61,-20,-14),(.74,.29,-50,-20)],(10,8)),
       K(out,'FR',dict(x=.0,y=-.05,hips=0,chest=0,neck=0,head=0,halo=3,**sw(.9),armL=-2,foreL=0,sk=1,footR=(.02,.02,0,0),footL=(-.03,.02,0,0)),[(1.16,.72,10,0),(-.78,.80,0,0),(1.24,.92,10,0),(-.78,.76,0,0),(.98,.66,0,0)],(4,2))]
    c=[(out,dict(y=-.05,chest=-1,head=2,halo=0,**low(1.2),armL=8,foreL=4,footR=(-.08,.02,0,0),footL=(.08,.02,0,0),**lg([-6,-4,-6,-4,-4],-4),**wg(2,0))),(out+.26,dict(y=-.02,chest=1,head=-1,halo=1,**low(-.3),armL=-2,foreL=-2,footR=(-.03,.04,0,0),footL=(.03,.03,0,0),**lg(6,5),**wg(-5,-4))),(T,E0)]
    segs=[(0,'F',VIS['F']),(.77,'FR',[5,13]),(out,'F',VIS['F'])];return T,segs,clip(H,segs,None,[a,b,c],WB,None),dict(snap=.74,hit=HIT,lag=['wgR'])
# ================= 앞·뒤에서 본 공격 =================
def fb(H,v,big):
    T=2.0 if big else 1.82;out=1.32;t1=.32;L=1. if big else .45;F=v=='F';X,Y=('FR','FA') if F else ('BR','BA')
    up=lambda k,c=6:lg([k*L]*3+[k*L*.95]*2,[c*L]*5);segs=[(0,v,VIS[v]),(t1,X,VIS[X]),(.77,Y,VIS[Y]),(out,v,VIS[v])]
    if F:
        a=[(0,E0),(.13,dict(y=-.06,chest=-1.5,head=1.5,halo=-2,armR=5,foreR=5,wpn=4,armL=-3,**lg(-8,-10),**wg(-5,-5))),(t1,dict(y=-.03,x=.02,hips=1,chest=-3,head=3,halo=3,armR=-46,foreR=-18,handR=-40,wpn=-66,armL=12,foreL=8,sk=1,footR=(-.10,.02,0,0),footL=(.10,.02,0,0),**up(24,10),**wg(8,6)))]
        r=[(t1,dict(x=.0,y=-.07,hips=-1,chest=-3,head=3,halo=0,armR=14,foreR=8,handR=22,wpn=44,armL=-18,foreL=-10,sk=-1,footR=(.06,.02,0,0),footL=(-.08,.02,0,0),**up(24,10),**wg(8,6))),
           (.46,dict(x=-.01,y=.0,hips=1,spine=1,chest=2,head=-2,halo=2,armR=0,foreR=0,handR=2,wpn=4,armL=2,foreL=2,sk=1,footR=(0,0,0,0),footL=(0,0,0,0),**up(40,14),**wg(14,8))),
           (.66,dict(x=-.03,y=.035,hips=2,spine=2,chest=4,neck=-1,head=-5,halo=6,armR=-9,foreR=-8,handR=-10,wpn=-12,armL=8,foreL=8,handL=8,sk=2,footR=(0,.04,-6,0),**up(56,18),**wg(20,10))),
           (.77,dict(x=.02,y=-.02,hips=-2,spine=-1,chest=-4,head=2,halo=0,armR=6,foreR=8,handR=6,wpn=-14,armL=-4,foreL=-2,sk=-1,footR=(0,0,0,0),**up(50,12),**wg(8,0)))]
        b=[(.77,dict(x=-.02,y=.15,hips=2,spine=2,chest=5,neck=0,head=-6,halo=8,armR=-44,foreR=-36,handR=-22,wpn=-52,armL=14,foreL=10,sk=2,footR=(0,.05,0,0),footL=(0,.06,0,0),**up(44,8),**wg(-10,-10))),
           (.815,dict(x=0,y=.06,hips=0,spine=0,chest=2,neck=0,head=-2,halo=3,armR=-20,foreR=-18,handR=-8,wpn=-22,armL=4,foreL=4,sk=1,footR=(0,.03,0,0),footL=(0,.03,0,0),**up(8,-4),**wg(-4,-8))),
           (.86,dict(x=.01,y=-.04,hips=-1,spine=-1,chest=-2,neck=0,head=3,halo=-5,armR=0,foreR=0,handR=0,wpn=0,armL=-8,foreL=-6,handL=-8,sk=-1,footR=(0,0,0,0),footL=(0,0,0,0),**up(-46,-8),**wg(12,14))),
           (.97,dict(x=.01,y=-.055,hips=-1,spine=-1,chest=-2,neck=0,head=2,halo=-2,armR=1,foreR=1,handR=0,wpn=1,armL=-6,foreL=-4,handL=4,sk=0,**up(-52,-10),**wg(16,16))),
           (1.18,dict(x=0,y=-.025,hips=0,spine=0,chest=0,neck=0,head=0,halo=1,armR=0,foreR=0,handR=0,wpn=0,armL=0,foreL=0,handL=0,sk=0,**up(-42,-6),**wg(8,8))),
           (out,dict(x=-.01,y=.08,hips=1,chest=3,head=-3,halo=3,armR=-16,foreR=-12,handR=-6,wpn=-10,armL=6,foreL=6,sk=1,**up(-20,0),**wg(2,0)))]
        c=[(out,dict(y=-.07,chest=-1,head=2,halo=0,armR=-10,foreR=10,handR=6,wpn=10,armL=8,foreL=4,footR=(-.12,0,0,0),footL=(.14,0,0,0),**up(-18,0),**wg(2,0))),(out+.26,dict(y=-.02,chest=1,head=-1,halo=1,armR=2,foreR=-3,handR=-3,wpn=-4,armL=-2,foreL=-2,footR=(-.04,.05,0,0),footL=(.05,.03,0,0),**lg(6,5),**wg(-5,-4))),(T,E0)]
    else:
        a=[(0,E0),(.13,dict(y=-.06,chest=1.5,head=-1.5,halo=2,armR=-6,foreR=-6,wpn=-4,armL=4,**lg(-8,-10),**wg(-5,-5))),(t1,dict(y=-.03,x=-.02,hips=-1,chest=3,head=-3,halo=-3,armR=18,foreR=8,handR=6,wpn=10,armL=-14,foreL=-8,sk=-1,footR=(.05,.03,0,0),footL=(-.05,.02,0,0),**up(24,10),**wg(8,6)))]
        r=[(t1,dict(x=.0,y=-.05,hips=1,chest=3,head=-3,halo=0,armR=-10,foreR=-8,handR=-6,wpn=-10,armL=12,foreL=6,sk=1,footR=(0,-.10,0,0),footL=(0,0,0,0),**up(24,10),**wg(8,6))),
           (.46,dict(x=.01,y=-.01,hips=-1,spine=-1,chest=-2,head=2,halo=-2,armR=-3,foreR=-3,handR=-4,wpn=-4,armL=-2,foreL=-2,sk=-1,footR=(0,-.05,0,0),**up(40,14),**wg(14,8))),
           (.66,dict(x=.02,y=-.04,hips=-2,spine=-2,chest=-4,neck=1,head=5,halo=-5,armR=-12,foreR=-12,handR=-12,wpn=-14,armL=-8,foreL=-8,handL=-8,sk=-2,footR=(0,-.10,0,0),**up(56,18),**wg(20,10))),
           (.77,dict(x=-.01,y=-.05,hips=2,spine=1,chest=4,head=-2,halo=0,armR=-4,foreR=-2,handR=0,wpn=4,armL=4,foreL=2,sk=1,footR=(0,-.10,0,0),**up(50,12),**wg(8,0)))]
        b=[(.77,dict(x=-.03,y=-.06,hips=-3,spine=-2,chest=-5,neck=0,head=4,halo=-8,armR=-62,foreR=-34,handR=-22,wpn=-36,armL=12,foreL=8,sk=-2,footR=(0,-.08,0,0),**up(44,8),**wg(-10,-10))),
           (.815,dict(x=0,y=.0,hips=0,spine=0,chest=0,neck=0,head=1,halo=-3,armR=-26,foreR=-14,handR=-6,wpn=-12,armL=4,foreL=2,sk=0,footR=(0,-.03,0,0),**up(8,-4),**wg(-4,-8))),
           (.86,dict(x=.02,y=.03,hips=2,spine=1,chest=3,neck=0,head=-3,halo=5,armR=5,foreR=2,handR=2,wpn=3,armL=-8,foreL=-6,handL=-6,sk=2,footR=(0,0,0,0),**up(-46,-8),**wg(12,14))),
           (.97,dict(x=.02,y=.02,hips=2,spine=1,chest=3,neck=0,head=-2,halo=2,armR=7,foreR=3,handR=4,wpn=5,armL=-5,foreL=-4,handL=4,sk=1,**up(-52,-10),**wg(16,16))),
           (1.18,dict(x=.01,y=.0,hips=0,spine=0,chest=0,neck=0,head=0,halo=-1,armR=0,foreR=0,handR=0,wpn=0,armL=0,foreL=0,handL=0,sk=0,**up(-42,-6),**wg(8,8))),
           (out,dict(x=-.01,y=-.04,hips=-1,chest=-2,head=2,halo=-3,armR=-34,foreR=-18,handR=-8,wpn=-18,armL=6,foreL=4,sk=-1,footR=(0,-.06,0,0),**up(-20,0),**wg(2,0)))]
        c=[(out,dict(y=-.04,chest=1,head=-2,halo=0,armR=22,foreR=14,handR=6,wpn=18,armL=-8,foreL=-4,footR=(.06,.03,0,0),footL=(-.06,0,0,0),**up(-18,0),**wg(2,0))),(out+.26,dict(y=-.02,chest=-1,head=1,halo=-1,armR=-2,foreR=-3,handR=-3,wpn=-4,armL=2,foreL=2,footR=(.02,.04,0,0),footL=(-.02,.02,0,0),**lg(6,5),**wg(-5,-4))),(T,E0)]
    return T,segs,clip(H,segs,None,[a,r,b,c],WB,None),dict(snap=.74,hit=HIT)
# ================= ③ 부르기: 다리를 안으로 접어 몸을 감쌌다가, 날개와 다리를 한꺼번에 펼친다 =================
def cast(H,v):
    T=2.35;s0=.40;s1=.90;S=v=='S';A=dict(S='SR',F='FR',B='BR')[v];q=1. if v!='B' else -1.;k=1. if S else .5
    fold={**lg(-26,-46),**wg(-26,-20)};wide={**lg([40,30,24,42,30],[26,30,26,30,30]),**wg(30,20)}
    a=[(0,E0),(.18,dict(x=.01,y=-.06,hips=-4*k,spine=-3*k,chest=-6*k*q,neck=-2*k,head=-9*k*q,halo=-4,**(dict(armR=-2,foreR=-6,handR=-6,wpn=-8) if S else dict(armR=4*q,foreR=6*q,handR=3,wpn=3)),armL=6*q,foreL=22*q,handL=8*q,sk=-1,**lg(-14,-26),**wg(-14,-12))),
       (s0,dict(x=.0,y=-.09,hips=-5*k,spine=-3*k,chest=-8*k*q,neck=-3*k,head=-13*k*q,halo=-7,**(dict(armR=-18,foreR=-32,handR=-28,wpn=-38,armL=12,foreL=34,handL=12) if S else dict(armR=-44,foreR=-16,handR=-38,wpn=-62,armL=8,foreL=6) if v=='F' else dict(armR=16,foreR=8,handR=6,wpn=10,armL=-10,foreL=-6)),sk=-2,**fold))]
    r=[(s0,dict(x=.02,y=-.11,hips=-8*k,spine=-5*k,chest=-11*k*q,neck=-3*k,head=-12*k*q,halo=-7,**(dict(armR=-6,foreR=-6,handR=-8,wpn=-12) if S else dict(armR=12*q,foreR=14*q,handR=14*q,wpn=24*q)),armL=-14*q,foreL=10*q,sk=-2,footR=(0,-.08 if v=='B' else 0,0,0),**fold)),
       (.60,dict(x=.0,y=-.05,hips=-2*k,spine=-1*k,chest=-3*k*q,neck=0,head=-4*k*q,halo=2,**(dict(armR=-3,foreR=-4,handR=-5,wpn=-6) if S else dict(armR=0,foreR=0,handR=0,wpn=0)),armL=2*q,foreL=4*q,sk=0,footR=(0,-.05 if v=='B' else 0,0,0),**lg(2,-8),**wg(2,0))),
       (.82,dict(x=-.03*k,y=.01,hips=4*k,spine=3*k,chest=7*k*q,neck=1,head=8*k*q,halo=10,armR=-10*q,foreR=-8*q,handR=-6*q,wpn=-8*q,armL=10*q,foreL=10*q,handL=8*q,sk=3,**{**lg([30,26,20,32,24],[14,16,14,18,18]),**wg(22,12)})),
       (s1,dict(x=.0,y=-.05,hips=-1*k,spine=-1*k,chest=-2*k*q,head=0,halo=6,armR=2*q,foreR=2*q,handR=0,wpn=0,armL=0,foreL=0,sk=0,**{**lg([22,18,14,22,16],[4,6,4,8,8]),**wg(12,4)}))]
    lx=lambda *n:dict(zip(('armL','foreL','handL'),n))
    b=[(s1,dict(x=-.02*k,y=.05,hips=5*k,spine=3*k,chest=8*k*q,neck=0,head=4*k*q,halo=8,**(dict(armR=-16,foreR=-20,handR=-16,wpn=-22) if S else dict(armR=-30*q if v=='F' else 14,foreR=-8,handR=-10 if v=='F' else 4,wpn=-30 if v=='F' else 8)),**(lx(24,40,14) if S else lx(10*q,8*q,6*q)),sk=3,**{**lg([20,16,12,18,14],[0,2,0,4,4]),**wg(8,2)})),
       (REL,dict(x=.05*k,y=-.06,hips=-5*k,spine=-3*k,chest=-7*k*q,neck=1,head=8*k*q,halo=-12,**(dict(armR=-16,foreR=-12,handR=4,wpn=16) if S else dict(armR=-8*q,foreR=-6*q,handR=-6*q,wpn=-6*q)),**(lx(62,26,18) if S else lx(26*q,16*q,-6*q)),sk=-3,**wide)),
       (1.12,dict(x=.045*k,y=-.045,hips=-4*k,spine=-2*k,chest=-5*k*q,neck=1,head=10*k*q,halo=-6,**(dict(armR=-20,foreR=-12,handR=4,wpn=16) if S else dict(armR=-10*q,foreR=-6*q,handR=-6*q,wpn=-8*q)),**(lx(68,22,10) if S else lx(30*q,16*q,4*q)),sk=-1,**{**lg([46,34,26,48,34],[30,32,28,32,32]),**wg(36,24)})),
       (1.50,dict(x=.03*k,y=-.035,hips=-3*k,spine=-2*k,chest=-3*k*q,neck=1,head=7*k*q,halo=-2,**(dict(armR=-14,foreR=-9,handR=3,wpn=12) if S else dict(armR=-7*q,foreR=-5*q,handR=-4*q,wpn=-5*q)),**(lx(60,20,-6) if S else lx(26*q,12*q,-4*q)),sk=0,**{**lg([38,28,22,40,28],[24,26,22,26,26]),**wg(28,18)})),
       (1.86,dict(x=.0,y=-.03,hips=1*k,spine=1*k,chest=1*k*q,neck=0,head=-1*k*q,halo=2,armR=0,foreR=2*q,handR=0,wpn=1,**(lx(14,16,-6) if S else lx(6*q,4*q,-3*q)),sk=1,**{**lg([2,0,0,2,0],-2),**wg(-2,-4)})),(T,E0)]
    segs=[(0,v,VIS[v]),(s0,A,VIS[A]),(s1,v,VIS[v])]
    def ex(t,i):   # 펼치기 직전과 펼친 동안 다리 끝이 저마다 떤다
        k=smooth((t-.56)/.2)*(1-smooth((t-.86)/.05));r=smooth((t-REL-.04)/.08)*(1-smooth((t-1.42)/.25));o=lg([(1.6*k+2.4*r)*S_(t*(52+5*j)+j) for j in range(5)],[(2.*k+3.4*r)*S_(t*(60+7*j)+2*j) for j in range(5)]);o['halo']=np.array([(1.*k+2.4*r)*S_(t*58)]);return o
    return T,segs,clip(H,segs,None,[a,r,b],WB,ex),dict(snap=.90,hit=REL)
# ================= 맞음 =================
def hit(H,v):
    S=v=='S';k=1. if S else .5;q=1 if v!='B' else -1
    a=[(0,O0),(.05,dict(x=-.06 if S else .03,y=-.02,hips=5*k,spine=3*k,chest=10*k*q,neck=3*k,head=13*k*q,halo=-14,armR=-10*q,foreR=-8*q,handR=-6*q,wpn=-9*q,armL=16*q,foreL=10*q,handL=-10*q,sk=-3,**lg([-20,-24,-18,-22,-18],[-26,-30,-26,-26,-26]),**wg(16,18))),
       (.16,dict(x=-.085 if S else .04,y=-.07,hips=4*k,spine=2*k,chest=5*k*q,neck=0,head=1,halo=8,armR=-5*q,foreR=5*q,handR=3*q,wpn=7*q,armL=9*q,foreL=13*q,handL=8*q,sk=3,**lg([10,14,8,12,10],[12,14,10,12,12]),**wg(-8,-10))),
       (.36,dict(x=-.03 if S else .01,y=-.04,hips=-1.5*k,spine=-1*k,chest=-3*k*q,neck=-1,head=-5*k*q,halo=-3,armR=2,foreR=3,handR=2,wpn=-2,armL=-2,foreL=2,handL=3,sk=1,**lg([-5,4,-5,5,-4],[-6,5,-6,6,-4]),**wg(4,5))),(.62,E0)]
    segs=[(0,v,VIS[v])];return .62,segs,clip(H,segs,None,[a],WB,None),{}
# ================= 쓰러짐: 비틀거리다 칼을 짚고 주저앉는다. 거미 다리가 죽은 거미처럼 안으로 말리고, 날개가 몸을 덮고, 후광이 떨어져 구른다 =================
def death(H,v):
    A=dict(S='SA',F='FA',B='BR')[v];S=v=='S';SW=.64;T=2.9;sg=-1 if v=='B' else 1;k=1. if S else .35
    a=[(0,O0),(.08,dict(x=-.07*k,y=-.01,hips=6*k,spine=4*k,chest=11*k*sg,neck=4*k,head=15*k*sg,halo=-14,armR=-14*sg,foreR=-10*sg,handR=-8*sg,wpn=-12*sg,armL=22*sg,foreL=12*sg,handL=-8*sg,sk=-3,**lg(-22,-28),**wg(18,18))),
       (.34,dict(x=-.10*k,y=-.05,hips=8*k,spine=4*k,chest=9*k*sg,neck=1,head=4*k*sg,halo=8,armR=-8*sg,foreR=8*sg,handR=4*sg,wpn=6*sg,armL=16*sg,foreL=20*sg,handL=10*sg,sk=4,footR=(-.10*k,.0,0,0),**lg([24,8,20,28,6],[16,-10,14,18,-8]),**wg(22,8))),
       (.52,dict(x=-.02*k,y=-.09,hips=1*k,chest=-1*k*sg,head=-7*k*sg,halo=2,armR=16 if S else -10*sg,foreR=16 if S else 0,wpn=6,armL=6*sg,foreL=14*sg,sk=1,footL=(.06*k,.05,6,0),**lg([4,14,-4,6,18],[-6,8,-12,-4,10]),**wg(6,-8))),
       (SW,dict(x=.05*k,y=-.16,hips=-7*k,spine=-4*k,chest=-8*k*sg,head=-9*k*sg,halo=-3,armR=34 if S else -16*sg,foreR=26 if S else 0,wpn=4,armL=2,foreL=8*sg,sk=-2,footL=(.12*k,.0,0,0),**lg(-10,-20),**wg(-8,-10)))]
    PR=dict(S=(-.10,-.20,-74),F=(0,-.02,0),B=(-.02,-.20,-24))[v]
    P=lambda q,dy=0.:dict(pinR=(q,PR[0],PR[1]+dy,PR[2]))
    curl=lambda n,m:lg([-n,-n*.9,-n*1.05,-n,-n*.9],[-m,-m*1.1,-m,-m*1.05,-m*.95])
    N9=.34 if S else 1.      # 옆에서는 고개를 덜 떨군다: 많이 숙이면 머리가 머리카락에서 떨어져 보인다
    b=[(SW,dict(x=-.12*S,y=-.02,hips=6*S,spine=3*S,chest=5*k*sg,neck=0,head=2*sg,halo=4,armR=-20 if S else -18*sg,foreR=20 if S else -10*sg,handR=-20 if S else 0,wpn=-10 if S else 0,armL=10*sg,foreL=6*sg,sk=2,footR=(.16*S,0,0,0),footL=(-.18*S,.04*S,0,0),**P(0),**curl(12,20),**wg(-10,-12))),
       (.78,dict(x=-.04*S,y=-.22,hips=-3*S,spine=-1*S,chest=-3*k*sg,neck=0,head=-6*k*sg,halo=-5,armR=0,foreR=0,handR=0,wpn=0,armL=-10*sg,foreL=-4*sg,sk=-1,footR=(-0.10*S,0,0,0),footL=(-0.04*S,0,0,0),**P(1),**curl(18,30),**wg(-24,4))),
       (1.02,dict(x=-.04*S,y=-.18,hips=1*S,spine=1*S,chest=3*k*sg,neck=1,head=4*k*sg,halo=6,armL=-4*sg,foreL=0,sk=1,footR=(-0.12*S,0,0,0),footL=(-0.03*S,0,0,0),**P(1),**lg([2,-18,6,-14,4],[-12,-34,-8,-30,-10]),**wg(-18,8))),
       (1.34,dict(x=-.03*S,y=-.25,hips=-4*S,spine=-2*S,chest=-5*k*sg,neck=N9*-2*k*sg,head=N9*-10*k*sg,halo=12,armL=-14*sg,foreL=-6*sg,sk=2,footR=(-0.13*S,0,0,0),footL=(-0.02*S,0,0,0),**P(1,-.02),**curl(26,48),**wg(-30,2))),
       (1.85,dict(x=-.02*S,y=-.33,hips=-7*S,spine=-4*S,chest=-9*k*sg,neck=N9*-5*k*sg,head=N9*-19*k*sg,halo=26,armL=-24*sg,foreL=-10*sg,sk=3,footR=(-0.14*S,0,0,0),footL=(-0.01*S,0,0,0),**P(1,-.05),**curl(40,74),**wg(-44,-6))),
       (2.2,dict(x=-.02*S,y=-.35,hips=-8*S,spine=-4.5*S,chest=-10*k*sg,neck=N9*-6*k*sg,head=N9*-22*k*sg,halo=32,armL=-28*sg,foreL=-12*sg,sk=3,footR=(-0.14*S,0,0,0),footL=(0.0*S,0,0,0),**P(1,-.06),**curl(44,80),**wg(-48,-8))),
       (T,dict(x=-.02*S,y=-.355,hips=-8*S,spine=-4.5*S,chest=-10*k*sg,neck=N9*-6*k*sg,head=N9*-23*k*sg,halo=34,armL=-29*sg,foreL=-12*sg,sk=3,footR=(-0.14*S,0,0,0),footL=(0.0*S,0,0,0),**P(1,-.06),**curl(45,82),**wg(-49,-8)))]
    if S:b=[(t,{**d,'flipR':1.}) for t,d in b]      # 뒷다리는 무릎을 땅에 댄다
    def fall(t):
        """후광이 먼저 떨어진다: 등 뒤로 떨어지고, 한 번 튀고, 조금 굴러 멈춘다"""
        t0,t1=1.50,1.92;X_,D_=HALO[v];u=min(1.,max(0.,(t-t0)/(t1-t0)));c=max(0.,1-((t-t1-.09)/.09)**2)*.07 if t1<t<t1+.18 else 0.;r=min(1.,max(0.,(t-t0)/.95));r=1-(1-r)**2;return dict(hal=(X_*r,D_*u*u+c,0),halo=(26*r,))
    segs=[(0,v,VIS[v]),(SW,A,VIS[A])];return T,segs,clip(H,segs,None,[a,b],WB,lambda t,i:fall(t)),{}
def all_clips(K):
    H=Hum(K,dict(F=1,B=-1));out={};meta={}
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(H,v),{}),walk=(TW,walk9(H,v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=g(H,v);c,x=bake(K,dur,segs,fn,base=WB or None,lag=m.pop('lag',True));out[n+v]=c;meta[n+v]=dict(**m,**x)
    return out,meta
