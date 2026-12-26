"""뿌리의 문지기의 큰 동작들: 등장, 두 번의 변신, 채찍 휩쓸기, 큰 기술, 무릎 꿇기, 처치. 모두 비스듬한 앞 보기(S)로만 짠다(solo).
땅에서 솟는 큰 뿌리 ta(오른쪽 앞) tb(왼쪽 앞) tc(왼쪽 뒤) td(오른쪽 뒤)는 밑동부터 끝까지 다섯 마디, 끝으로 갈수록 한 박자씩 늦는다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/ru2']
from hum import *
Z0={k:0 for k in ['x','y','hips','spine','chest','neck','head','armR','foreR','handR','armL','foreL','handL','sk','halo']}
F0=dict(footR=(0,0,0,0),footL=(0,0,0,0),flipR=0,flipL=0);N0=dict(pinR=(0,0,0,0),pinL=(0,0,0,0),hal=(0,0,0))
DOWN=(0,0,72);UP=(0,0,0)
S1=[1,10];S9=[1,10,15];G9=[3,10,15];A9=[2,10,15]
def WG(r=0,m=0,sw=0,x=0,y=0):return dict(wgR=(r,m,sw,x,y))
def WL(r=0,m=0,sw=0):return dict(wgL=(r,m,sw,0,0))
def RF(a=0,b=0,c=0):return dict(rf0=a,rf1=b,rf2=c)
def tent(k,L,lag=.035):
    """L: [(시각, 다섯 마디 각도)] → 마디마다 늦춘 열쇠들"""
    return [(t+(i*lag if j else 0),{f'{k}{i}':a}) for i in range(5) for j,(t,A) in enumerate(L) for a in [A[i]]]
BIND=dict(ta=(10,30,40,44,40),tb=(-6,-22,-32,-46,-52),tc=(16,-10,-34,-44,-52),td=(-16,12,34,46,54))         # 몸을 묶은 모양
REAR=dict(ta=(-20,-2,14,16,-12),tb=(20,2,-14,-16,12),tc=(10,4,-14,-20,14),td=(-10,-4,14,20,-16))                # 솟아서 노려보는 모양
OUT=dict(ta=(-22,-26,-24,-18,-10),tb=(22,26,24,18,10),tc=(26,18,10,-6,-26),td=(-26,-18,-10,6,26))             # 끊겨 바깥으로 튕긴 모양
LASH=dict(ta=(-30,-34,-22,14,30),tb=(30,34,22,-14,-30),tc=(34,24,20,10,-18),td=(-34,-24,-20,-10,18))          # 땅으로 후려친 모양
OV=dict(ta=(-34,-40,-34,-26,-10),tb=(34,40,34,26,10),tc=(36,28,16,0,-20),td=(-36,-28,-16,0,20))
def all4(L):
    """L: [(시각, 자세표)]. 네 가닥을 함께"""
    o=[]
    for n,k in enumerate(('ta','tb','tc','td')):o+=tent(k,[(t+(n*.03 if t>0 else 0),P[k]) for t,P in L])
    return o
g4=lambda L,d=.05:{k:[[round(t+(i*d if t>0 else 0),3),v] for t,v in L] for i,k in enumerate(('ta0','tb0','tc0','td0'))}
def tremor(*W):
    """온몸 떨림: (시작, 끝, 세기[, 빠르기])"""
    def f(t):
        k=0;w=78
        for q in W:
            e=smooth((t-q[0])/.12)*(1-smooth((t-q[1])/.12))*q[2]
            if e>k:k=e;w=q[3] if len(q)>3 else 78
        return dict(x=np.array([.007*k*S_(t*w)]),head=np.array([1.3*k*S_(t*w*.8)]),chest=np.array([.5*k*S_(t*w*.9+1)]),wgR=np.array([1.2*k*S_(t*w*.7),1.6*k*S_(t*w*.6+1),0,0,0]),wgL=np.array([1.4*k*S_(t*w*.75),1.6*k*S_(t*w*.66+2),0,0,0]))
    return f
BK=[-30,-12,-6],[-34,-6,0],[30,14,8]       # 무릎을 꿇을 때 앞자락은 무릎 위로 걷히고 옆자락은 바닥에 끌린다
def kneelcloth(*L):
    """L: (시각, 굽힘 몫)"""
    return {i:[[t]+[round(a*k,1) for a in BK[i]] for t,k in L] for i in range(3)}
def solo(H,WB,T,segs,common,parts,trem,q=None,**m):
    q=q or tremor(*trem);ex=lambda t,i:add(q(t),dict(gnd=DOWN) if not any('gnd' in d for _,d in common) else {})
    return T,segs,clip(H,segs,common,parts,WB,ex),dict(solo=1,**m)
# ---- 무릎 꿇은 조각상
KN=dict(x=-.04,y=-.56,hips=-9,spine=-7,chest=-13,neck=-6,head=-20,armR=20,foreR=20,handR=6,armL=16,foreL=20,handL=8,sk=8,halo=0,footR=(-.20,.02,-46,0),flipR=1,footL=(.10,0,0,0))
import strike as _SK;STAND={**Z0,**F0,**_SK.STAND}
ROAR=dict(x=-.05,y=-.05,hips=7,spine=5,chest=13,neck=2,head=7,armR=-58,foreR=-4,handR=-24,armL=52,foreL=22,handL=-20,sk=2,halo=8,footR=(-.06,0,0,0),footL=(.12,0,0,0),flipR=0)
FERAL=dict(x=.02,y=-.09,hips=-5,spine=-4,chest=-9,neck=-2,head=6,armR=-12,foreR=26,handR=10,armL=16,foreL=18,handL=-8,sk=-1,halo=-2,footR=(-.04,0,0,0),footL=(.08,0,0,0),flipR=0)
def intro(H,WB):
    T=4.4;SN,OP,RO=1.50,2.36,2.78
    w=[(0,{**WG(-14,-10,20),**WL(-20,-30,20),**RF(-20,-10,10),'rtR':DOWN,'rtL':DOWN}),(1.1,WG(-13,-10,20)),(SN-.05,WG(-17,-13,22)),(SN+.12,WG(-6,-2,12)),(2.05,WG(-10,-14,14)),(OP-.08,WG(-22,-18,16)),(OP+.14,WG(44,26,-22)),(OP+.42,WG(34,14,-16)),(3.5,WG(30,12,-14)),(4.0,WG(4,-6,4)),(T,{**WG(),**WL(),**RF(),'rtR':UP,'rtL':UP}),]
    w+=all4([(0,BIND),(.55,BIND),(1.05,{k:tuple(1.06*x for x in v) for k,v in BIND.items()}),(SN-.04,{k:tuple(.93*x for x in v) for k,v in BIND.items()}),(SN+.10,OV),(SN+.26,OUT),(2.1,LASH),(T,LASH)])
    a=[(0,KN|N0),(.62,KN|dict(chest=-11,head=-19,y=-.555)),(1.02,KN),(SN-.18,KN|dict(y=-.60,hips=-12,chest=-18,head=-26,armR=26,armL=22)),(SN-.02,KN|dict(y=-.52,hips=-6,spine=-4,chest=-6,head=-12)),
       (SN+.12,KN|dict(x=-.02,y=-.40,hips=2,spine=2,chest=4,neck=0,head=2,armR=-22,foreR=34,handR=20,armL=34,foreL=30,handL=-12)),(1.80,KN|dict(x=-.02,y=-.425,hips=0,spine=1,chest=1,neck=-1,head=-3,armR=-16,foreR=32,handR=18,armL=30,foreL=29,handL=-10)),(2.0,dict(x=.02,y=-.20,hips=-3,spine=-3,chest=-8,neck=-3,head=-8,armR=6,foreR=22,handR=6,armL=10,foreL=20,handL=0,sk=3,halo=0,footR=(-.14,.03,-14,0),flipR=0,footL=(.10,0,0,0))),
       (2.12,dict(x=.02,y=-.215,hips=-4,spine=-2,chest=-7,neck=-3,head=-9,armR=7,foreR=22,handR=6,armL=10,foreL=20,handL=0,sk=3,halo=0,footR=(-.14,.03,-14,0),flipR=0,footL=(.10,0,0,0))),(OP-.05,dict(x=.02,y=-.10,hips=-6,spine=-4,chest=-10,neck=-3,head=-12,armR=10,foreR=20,armL=8,foreL=18,halo=0,footR=(-.06,0,0,0),footL=(.10,0,0,0))),(OP+.16,dict(x=-.01,y=.0,hips=3,spine=2,chest=6,neck=1,head=6,armR=0,foreR=18,handR=6,armL=8,foreL=17,handL=0,halo=10)),
       (RO-.14,FERAL|dict(y=-.13,chest=-14,head=-10,armR=8,armL=4,halo=-4)),(RO+.10,ROAR),(3.40,ROAR|dict(chest=12,head=20,y=-.055)),(3.85,FERAL|dict(y=-.05,chest=-4,head=1,armR=-4,armL=6)),(T,STAND)]
    def live(t,r=tremor((.30,.52,.5),(.86,1.04,.6),(SN-.42,SN-.02,1.5),(RO+.05,3.35,.55,60))):
        k=1-smooth((t-SN+.3)/.2);b=S_(t*4.6);j=lambda c,w:max(0.,1-abs(t-c)/w)**.7;p=(.8*j(.42,.16)+j(.96,.16))*k;o=dict(y=np.array([.010*k*b+.030*p]),chest=np.array([2.4*k*b+5.5*p]),spine=np.array([1.2*k*S_(t*4.6-.4)+2.*p]),head=np.array([2.*k*S_(t*4.6-.9)+7*p]),armR=np.array([-7*p+1.5*k*b]),armL=np.array([7*p-1.5*k*b]),wgR=np.array([3*k*S_(t*4.6-.7)+9*p,3*k*S_(t*4.6-1.3)+7*p,-6*p,0,0]))
        for n,(z,s9) in enumerate((('ta',1),('tb',-1),('tc',-1),('td',1))):
            for i in range(5):o[f'{z}{i}']=np.array([k*s9*(-(1.+i*1.1)*(b*.8+4.*p)+.8*S_(t*31+n+i)*(p+.15))])
        return add(o,r(t))
    return solo(H,WB,T,[(0,'S',S9),(2.6,'S',S1)],w,[a,a],None,q=live,marks=dict(snap=SN,open=OP+.10,roar=RO+.10),bend=kneelcloth((0,1),(SN+.10,1),(2.3,0),(T,0)),
        grow=dict(**g4([[0,1],[2.05,1],[2.45,0]]),wh0=[[0,0]],halo=[[0,0],[OP-.02,0],[OP+.14,1.38],[OP+.40,.94],[OP+.58,1]]))
def form1(H,WB):
    import strike,acts;return strike.form1(H,WB,acts)
def form2(H,WB):
    import strike,acts;return strike.form2(H,WB,acts)
def sweep(H,WB):
    import strike,acts;return strike.sweep(H,WB,acts)
def ult(H,WB):
    import strike,acts;return strike.ult(H,WB,acts)
def kneel(H,WB):
    """버티던 것이 끊겨 한 무릎을 꿇고, 땅을 짚은 채 숨을 몰아쉰다(l0~l1 을 되풀이)"""
    T=2.7;DN,L0,L1=.52,.80,2.0
    HR=(1,.66,-.93,0)
    K9=dict(x=.03,y=-.62,hips=-15,spine=-9,chest=-18,neck=-5,head=-22,armR=0,foreR=0,handR=36,armL=20,foreL=40,handL=16,sk=8,halo=-14,footR=(-.26,.02,-50,0),flipR=1,footL=(.14,0,0,0),pinR=HR)
    w=[(0,{**WG(),**WL(),'rtR':UP,'rtL':UP}),(.08,{**WG(20,16,-10),**WL(18,14,-8),**RF(16,4,-10),'rtR':DOWN,'rtL':DOWN}),(.24,{**WL(10,6,60),**RF(-14,-4,10)}),(DN,{**WG(-26,-20,12),**WL(-20,-22,152),**RF(-34,-12,20)}),(L0,{**WG(-20,-8,8),**WL(-12,-12,146),**RF(-26,-10,14)}),(L1,{**WG(-20,-8,8),**WL(-12,-12,146),**RF(-26,-10,14)}),(2.14,{**WL(-6,-10,120),**RF(-20,-8,12)}),(2.36,{**WG(10,4,-4),**WL(14,10,14),**RF(10,2,-6)}),(T,{**WG(),**WL(),**RF(),'rtR':UP,'rtL':UP})]
    w+=[(z,dict(rtR=DOWN,rtL=DOWN)) for z in(.4,L0,L1,2.2)]
    a=[(0,STAND|N0),(.08,dict(x=-.10,y=-.03,hips=9,spine=5,chest=14,neck=4,head=22,armR=-6,foreR=4,handR=-6,armL=10,foreL=10,handL=-6,sk=-2,halo=-14)),(.26,dict(x=-.04,y=-.16,hips=2,spine=1,chest=2,neck=0,head=4,armR=-10,foreR=14,armL=20,foreL=20,footR=(-.10,.03,-10,0),flipR=0)),(.36,dict(y=-.36,hips=-6,chest=-8,head=-10,footR=(-.20,.03,-34,0),flipR=1,pinR=(.4,.5,-.8,0))),(DN,K9|dict(y=-.67,chest=-23,head=-32,halo=8)),(L0-.12,K9|dict(y=-.60)),(L0,K9),(L1,K9),(2.14,K9|dict(y=-.64,chest=-22,head=-28)),
       (2.36,dict(x=.01,y=-.22,hips=-6,spine=-3,chest=-8,neck=-1,head=2,armR=0,foreR=10,handR=8,armL=12,foreL=14,handL=-4,sk=1,halo=6,footR=(-.08,.03,-8,0),flipR=0,footL=(.08,0,0,0),pinR=(0,.4,-.6,0))),(T,STAND)]
    P=L1-L0
    def q(t):
        k=smooth((t-.62)/.16)*(1-smooth((t-L1)/.05));A=PI2*(t-L0)/P;f=lambda n,ph=0:S_(n*A+ph);return dict(gnd=np.array(DOWN,float),y=np.array([.012*k*f(1)]),chest=np.array([1.9*k*f(1)]),spine=np.array([1.2*k*f(1,-.4)]),head=np.array([2.3*k*f(1,-.9)]),halo=np.array([4*k*f(1)]),armL=np.array([1.6*k*f(1,-.6)]),foreL=np.array([2*k*f(1,-1)]),wgR=np.array([2.6*k*f(1,-.7),2.4*k*f(1,-1.3),0,0,0]),wgL=np.array([2.4*k*f(1,-.7),3*k*f(1,-1.3),0,0,0]))
    g=[(0,'S',S1)];return T,g,clip(H,g,w,[a],WB,lambda t,i:q(t)),dict(solo=1,loopAt=[L0,L1],marks=dict(down=DN,up=2.2),bend=kneelcloth((0,0),(.24,0),(DN,1),(L1+.12,1),(2.4,0),(T,0)),grow=dict(halo=[[0,1],[.1,1.12],[DN,.84],[L1,.84],[2.36,1.1],[T,1]],halo2=[[0,1],[.1,1.1],[DN,.62],[L1,.62],[2.36,1.12],[T,1]],horn=[[0,1],[.2,1],[DN,.68],[L1,.68],[2.4,1]]))
def death(H,WB):
    """묶은 뿌리가 끊긴다 → 풀려난 몸이 잠깐 천사로 돌아가 하늘을 본다 → 무릎이 꺾이고, 후광이 떨어져 구르고, 고개가 떨어진 채 나무로 굳는다"""
    T=4.6;SN=.32
    w=[(0,{**WG(),**WL(),'rtR':UP,'rtL':UP}),(.06,{**WG(-10,-8,10),**WL(-14,-10,8),'rtR':DOWN,'rtL':DOWN}),(SN-.03,{**WG(-14,-12,14),**WL(-22,-16,12),**RF(-14,-6,8)}),(SN+.14,{**WG(40,24,-20),**WL(20,20,-10),**RF(24,8,-14)}),(.95,{**WG(52,22,-24),**WL(-20,-14,6),**RF(-10,-4,8)}),(1.55,{**WG(56,24,-26),**WL(-24,-16,60),**RF(-30,-10,18)}),(1.95,{**WG(40,24,-12),**WL(-40,-26,130),**RF(-46,-14,26)}),(2.35,{**WG(4,14,-2),**WL(-56,-34,150)}),(2.8,WG(-10,-4,4)),(3.3,WG(-15,-12,8)),(3.7,WG(-14,-10,8)),(T,WG(-15,-11,8))]
    w+=all4([(0,BIND),(SN-.04,{k:tuple(1.05*x for x in v) for k,v in BIND.items()}),(SN+.08,OV),(SN+.26,OUT),(1.0,LASH),(T,LASH)])
    FREE=dict(x=.0,y=.035,hips=3,spine=3,chest=10,neck=5,head=24,armR=-34,foreR=-10,handR=-10,armL=38,foreL=8,handL=-6,sk=0,halo=4,footR=(0,.035,10,0),footL=(.02,.035,-6,0),flipR=0)
    END=dict(x=.02,y=-.66,hips=-6,spine=-6,chest=-13,neck=-9,head=-34,armR=30,foreR=10,handR=8,armL=24,foreL=12,handL=6,sk=8,halo=0,footR=(-.24,.02,-50,0),flipR=1,footL=(.10,0,0,0))
    a=[(0,STAND|N0),(.07,dict(x=-.05,y=-.04,hips=5,spine=3,chest=8,neck=2,head=10,armR=-10,foreR=10,armL=16,foreL=14,halo=-8)),(SN-.03,dict(x=.02,y=-.13,hips=-6,spine=-4,chest=-11,neck=-3,head=-12,armR=14,foreR=24,handR=10,armL=8,foreL=24,handL=8,halo=6)),(SN+.12,FREE|dict(x=-.05,y=.05,chest=17,neck=1,head=6,armR=-52,armL=58,halo=14)),(.80,FREE),(1.45,FREE|dict(y=.045,chest=12,head=28,armR=-40,armL=44,halo=6)),
       (1.78,dict(x=.0,y=-.08,hips=1,spine=1,chest=4,neck=2,head=12,armR=-20,foreR=6,handR=0,armL=26,foreL=14,handL=0,halo=2,footR=(-.04,.0,0,0),footL=(.04,0,0,0),flipR=0)),(2.0,dict(y=-.36,hips=-3,chest=-3,head=2,footR=(-.18,.03,-30,0),flipR=1,armR=-10,armL=22)),(2.16,END|dict(y=-.70,hips=-4,spine=-3,chest=-7,neck=-2,head=-6,armR=-14,foreR=20,armL=30,foreL=20)),(2.30,END|dict(y=-.63,hips=-5,spine=-4,chest=-8,neck=-3,head=-6,armR=4,armL=24)),(2.85,END|dict(chest=-11,head=-18,neck=-6)),(3.25,END|dict(chest=-15,head=-41)),(3.5,END),(T,END)]
    X_,D_=-1.02,-1.02;t0,t1=2.62,3.02
    def q(t):
        u=min(1.,max(0.,(t-t0)/(t1-t0)));b=max(0.,1-((t-t1-.09)/.09)**2)*.075 if t1<t<t1+.18 else 0.;r=min(1.,max(0.,(t-t0)/.95));r=1-(1-r)**2;f=1-smooth((t-2.0)/.5);return dict(gnd=np.array(DOWN,float),hal=np.array([X_*r,D_*u*u+b,0]),halo=np.array([26*r]),y=np.array([.010*f*S_(t*2.6)*smooth((t-.6)/.3)]),wgR=np.array([2*f*S_(t*2.2),2.5*f*S_(t*2.2-.7),0,0,0]))
    g=[(0,'S',S9),(1.5,'S',S1)];a=[a,a];z=lambda t0,t1:[[0,1],[t0,1],[t1,0]]
    return T,g,clip(H,g,w,a,WB,lambda t,i:q(t)),dict(solo=1,marks=dict(snap=SN,fall=2.10,still=3.5),bend=kneelcloth((0,0),(1.85,0),(2.16,1),(T,1)),grow=dict(**g4([[0,0],[.10,1],[.62,1],[1.1,0]],.03),wh0=[[0,0]],halo=[[0,1],[SN-.02,.9],[SN+.12,1.36],[1.5,1.24],[2.6,1]],halo2=z(SN-.02,SN+.22),horn=z(.75,1.35),eye=z(.55,1.1),heart=[[0,1],[1.6,1],[1.7,1.25],[1.95,.7],[2.1,1.1],[2.5,0]],wgLa=[[0,1],[1.6,1],[2.5,0]]))
ACTS=['intro','form1','form2','sweep','ult','kneel','death']
