"""R1802 검은 실의 외부 신호 동작. 앞 +Z. 떠 있는 고리 안에서 구슬이 검은 실에 매달려 출렁이고, 원판과 아래 추는 늦게 따라 흔들린다.
공격은 1.0초, 뒤로 당겼던 구슬이 고리 앞으로 튀어 나가 신호를 쏘는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다). 쓰러질 때는 실제 꼭짓점으로 바닥에 닿는 높이를 잰다."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')))+'/r96/tools/r1590')
from mo import *
import orb as H_
V=lambda *a:np.array(a,float);I3=np.eye(3);TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k));C_=lambda p,k=0.:math.cos(TAU*(p-k));PV=H_.E_(256,282)
# hip 옮김, rot 고리 기울기(앞으로 숙임 +), ob 구슬 옮김, or 구슬 돌기, sp 원판 셋의 돌기, pd 아래 추(앞뒤, 옆), cr 꼭대기, gy 바닥 위로 튀는 높이
KEYS=('hip','rot','ob','or','sp','pd','cr','gy')
HULL={b:np.array([q for p in H_.M.parts if p['tag']!='wire' for r,wr in zip(p['P'],p['W']) for q,w in zip(r,wr) if w.get(b,0)>.99][::3]) for b in H_.R.order if b!='root'}
class Body:
    def __init__(s,R):s.R=R;s.J=R.J
    def solve(s,c,y=None):
        q=y or {};G=E(*c['rot']);J=s.J;ob=q.get('ob',c['ob']);pd=q.get('pd',c['pd']);cr=q.get('cr',c['cr']);P={'root':J['root'].copy()};W={'root':I3};g=lambda p:PV+c['hip']+G@(p-PV)
        P['fr']=g(J['fr']);W['fr']=G;P['orb']=g(J['orb']+ob);W['orb']=G@E(*c['or']);P['cr']=g(J['cr']);W['cr']=G@E(cr[0],0,cr[1])
        for k,m in zip(('mA','mB','mC'),c['sp']):P[k]=g(J[k]);W[k]=G@E(0,0,m)
        for k,m in (('pA',1.1),('pB',.8),('pC',1.)):P[k]=g(J[k]);W[k]=G@E(pd[0]*m,0,pd[1]*m)
        lo=min(((h-J[b])@W[b].T)[:,1].min()+P[b][1] for b,h in HULL.items());up=max(0,-lo)
        up+=c['gy'][0] if up>0 else 0
        for b in P:
            if b!='root':P[b]=P[b]+V(0,up,0)
        s.P,s.W=P,W;return P,W
full=lambda k,v:(lambda v:np.r_[v,np.zeros(3-len(v))])(np.atleast_1d(np.array(v,float)))
BASE={k:np.zeros(3) for k in KEYS}
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:full(a,v) for a,v in k.items()});return o
def keyed(K):
    K=[(t,{a:full(a,v) for a,v in d.items()}) for t,d in K];T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS};return lambda t:{k:(track(v,t) if v else BASE[k].copy()) for k,v in T.items()}
IT=3.2
def idle(t):
    p=t/IT;o=mk();o['hip']=V(.012*S_(p),.030*S_(p),0);o['rot']=V(2.2*S_(p,.2),6*S_(p,.05),2.*S_(p,.3));o['ob']=V(.012*S_(2*p,.1),.016*S_(2*p,.22),.020*S_(p,.4));o['or']=V(3*S_(p,.1),7*S_(p,.3),0);o['sp']=V(16*S_(p),-20*S_(p,.1),18*S_(p,.2));o['pd']=V(4*S_(p,.35),5*S_(p,.45),0);return o
WT=1.20
def walk(t):
    """앞으로 기울어 떠 간다. 한 번 출렁일 때마다 구슬이 뒤처졌다 따라온다"""
    p=t/WT;o=mk();o['hip']=V(.018*S_(p,.25),.045*S_(p),.030*C_(p,.1));o['rot']=V(11+4*S_(p,.1),7*S_(p,.3),5*S_(p,.05));o['ob']=V(-.014*S_(p,.2),-.030*S_(p,.16),-.050+.045*S_(p,.05));o['or']=V(-6*S_(p,.1),9*S_(p,.35),0);o['sp']=V(26*S_(p,.1),-30*S_(p,.2),28*S_(p,.3));o['pd']=V(-13-8*S_(p,.25),6*S_(p,.3),0);o['cr']=V(-2*S_(p,.2),2*S_(p,.3),0);return o
AT=1.;HIT=.5
ATK=keyed([(0,mk()),
 (.14,dict(hip=V(0,.02,-.04),rot=V(-5,0,0),ob=V(0,0,-.05),sp=V(20,-20,20))),
 (.34,dict(hip=V(0,.06,-.16),rot=V(-17,0,2),ob=V(0,.01,-.20),sp=V(110,-110,110),pd=V(16,0,0),**{'or':V(-14,0,0)})),
 (.42,dict(hip=V(0,.06,-.18),rot=V(-19,0,2),ob=V(0,.01,-.225),sp=V(150,-150,150),pd=V(18,0,0),**{'or':V(-16,0,0)})),
 (HIT,dict(hip=V(0,.0,.20),rot=V(15,0,-2),ob=V(0,.02,.40),sp=V(250,-250,250),pd=V(-24,0,0),cr=V(-5,0,0),**{'or':V(8,0,0)})),
 (.58,dict(hip=V(0,-.01,.23),rot=V(17,0,-2),ob=V(0,.01,.43),sp=V(310,-310,310),pd=V(-28,0,0),cr=V(-6,0,0),**{'or':V(10,0,0)})),
 (.74,dict(hip=V(0,.02,.10),rot=V(3,0,1),ob=V(0,0,-.07),sp=V(348,-348,348),pd=V(10,0,0),cr=V(2,0,0),**{'or':V(-4,0,0)})),
 (.88,dict(hip=V(0,.01,.02),rot=V(-1,0,0),ob=V(0,0,.02),sp=V(358,-358,358),pd=V(-4,0,0),**{'or':V(1,0,0)})),(AT,mk(sp=V(360,-360,360)))])
HT=.44
HITK=keyed([(0,mk()),
 (.06,dict(hip=V(.03,.03,-.10),rot=V(-20,10,9),ob=V(-.05,.03,.10),sp=V(-30,30,-30),pd=V(20,-14,0),cr=V(6,-6,0),**{'or':V(16,-12,0)})),
 (.16,dict(hip=V(.02,.01,-.07),rot=V(-6,-5,-6),ob=V(.05,-.02,-.05),sp=V(14,-14,14),pd=V(-10,10,0),cr=V(-3,4,0),**{'or':V(-6,8,0)})),
 (.30,dict(hip=V(0,0,-.015),rot=V(2,2,2),ob=V(-.02,.01,.01),sp=V(-5,5,-5),pd=V(4,-3,0),**{'or':V(2,-2,0)})),(HT,mk())])
DT=1.6
# 번쩍 들렸다가 떨어져 아래 추로 바닥을 찍고, 뒤로 넘어가 뚜껑 위에서 접시처럼 흔들리다 멎는다. 끊어진 듯 구슬은 고리 안에서 기운다
DTH=keyed([(0,mk()),
 (.12,dict(hip=V(.0,.05,-.05),rot=V(-14,8,8),ob=V(-.04,.03,.08),sp=V(-40,40,-40),pd=V(16,-10,0),**{'or':V(14,-10,0)})),
 (.26,dict(hip=V(.0,.02,-.08),rot=V(-6,-4,-7),ob=V(.04,-.02,-.03),sp=V(20,-20,20),pd=V(-8,10,0),**{'or':V(-4,8,0)})),
 (.48,dict(hip=V(0,-.34,-.10),rot=V(-16,0,6),ob=V(0,-.05,.02),sp=V(60,-70,40),pd=V(6,0,0),gy=0.,**{'or':V(6,0,0)})),
 (.66,dict(hip=V(0,-1.2,-.22),rot=V(-52,-4,3),ob=V(0,-.06,.0),sp=V(100,-110,70),pd=V(10,-4,0),gy=.0)),
 (.78,dict(hip=V(0,-1.4,-.30),rot=V(-86,-6,-6),ob=V(0,-.02,-.03),sp=V(120,-130,90),pd=V(-6,0,0),gy=.0,**{'or':V(-6,0,0)})),
 (.90,dict(hip=V(0,-1.4,-.31),rot=V(-70,4,8),ob=V(.01,-.02,.02),pd=V(4,3,0),gy=.055)),
 (1.04,dict(hip=V(0,-1.4,-.32),rot=V(-82,-3,-7),ob=V(-.01,-.03,-.03),pd=V(-3,-2,0),gy=.0)),
 (1.20,dict(hip=V(0,-1.4,-.32),rot=V(-72,2,4),ob=V(.01,-.03,-.01),pd=V(1,1,0),gy=.0)),
 (1.38,dict(hip=V(0,-1.4,-.32),rot=V(-75,0,1),ob=V(0,-.03,-.02),sp=V(124,-134,92),pd=V(0,0,0),gy=.0)),
 (DT,dict(hip=V(0,-1.4,-.32),rot=V(-74,0,2),ob=V(0,-.03,-.02),sp=V(124,-134,92),pd=V(0,0,0),gy=.0,**{'or':V(-6,0,0)}))])
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',ATK,AT,False),('Hit',HITK,HT,False),('Death',DTH,DT,False)]
LOG={};LIFT={}
SPR=(('ob',4.2,.38),('pd',2.8,.38),('cr',5.,.45))
def bake(B,fn,dur,loop,name='',fps=30,ov=4):
    N=int(round(dur*fps))+1;Mn=(N-1)*ov+1;ts=np.linspace(0,dur,Mn);dt=dur/(Mn-1);C=[{a:full(a,v) for a,v in fn(t).items()} for t in ts];Y={}
    for n,f,z in SPR:
        a=np.array([c[n] for c in C]);y=spring(a[:-1] if loop else a,dt,f,z,0,loop);y=np.vstack([y,y[:1]]) if loop else y
        if not loop and name!='Death':k=smooth((ts-(dur-.14))/.14)[:,None];y=y*(1-k)+a*k
        Y[n]=y
    if name=='Attack':Y['ob']=np.array([c['ob'] for c in C])
    if name in LIFT:
        for c,q in zip(C,np.interp(ts,np.linspace(0,dur,len(LIFT[name])),LIFT[name])):c['hip']=c['hip']+V(0,q,0)
    Ps=[];Ws=[]
    for i,c in enumerate(C):P,W=B.solve(c,{n:Y[n][i] for n in Y});Ps.append(P);Ws.append(W)
    out={};S=range(0,Mn,ov);J=B.J
    for n in B.R.order:
        if n=='root':out[n]=(None,np.tile(V(0,0,0,1),(N,1)));continue
        pa=B.R.P[n];Q=[m2q(Ws[i][pa].T@Ws[i][n]) for i in S];Tr=np.array([Ws[i][pa].T@(Ps[i][n]-Ps[i][pa]) for i in S])
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        out[n]=(Tr if np.abs(Tr-(J[n]-J[pa])).max()>1e-4 else None,np.array(Q))
    return (np.linspace(0,dur,N),out),[Ps[i] for i in S],[Ws[i] for i in S]
def author(R,verbose=True):
    B=Body(R);out={}
    for n,f,d,lp in CLIP:
        c,P,W=bake(B,f,d,lp,n);out[n]=c;LOG[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
        if verbose:print(n.ljust(7),'한 칸 최대',k,round(qv[k]),'도')
    return out
