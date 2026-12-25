"""R1801 일흔두 번째 인장 잔류체 동작. 앞 +Z. 더미는 바닥 뼈(앞·가운데·뒤)와 등줄기 뼈 사이에서 접혔다 펴지며 기어간다.
공격은 1.0초, 턱이 가장 크게 벌어져 찌르는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다)."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')))+'/r96/tools/r1590')
from mo import *
import heap as H_
V=lambda *a:np.array(a,float);I3=np.eye(3);TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k));C_=lambda p,k=0.:math.cos(TAU*(p-k));SX={'R':-1,'L':1};PV=V(0,0,-.35)
# hip 옮김, rot 더미 전체 기울기(앞 들기 -), rg 등줄기 옮김, f·r 앞·뒤 바닥 옮김, sd 옆 바닥(벌어짐, 들림), jT 윗턱(들기 -), jS 옆턱(벌림, 들기, 비틀림), po 기둥, cl 천(앞뒤, 벌어짐)
KEYS=('hip','rot','rg','f','r','sd','jT','jS','po','cl')
class Body:
    def __init__(s,R):s.R=R;s.J=R.J;s.warn={}
    def solve(s,c,y=None):
        q=y or {};G=E(*c['rot']);J=s.J;P={'root':J['root'].copy()};W={'root':I3};off={'base':V(0,0,0),'bF':c['f'],'bR':c['r'],'rg':c['rg'],'sdR':V(-c['sd'][0],c['sd'][1],0),'sdL':V(c['sd'][0],c['sd'][1],0)}
        fol=lambda p:sum(w*off[k] for k,w in H_.WH(p).items());up=V(0,-min((G@(V(x,0,z)-PV))[1] for x in (-.35,.35) for z in (-1.10,1.12)),0);g=lambda p:PV+up+c['hip']+G@(p-PV)   # 기울어도 바닥을 파고들지 않게 낮은 끝을 바닥에 둔다
        for n in off:P[n]=g(J[n]+off[n]);W[n]=G
        jt=q.get('jT',c['jT']);js=q.get('jS',c['jS']);po=q.get('po',c['po']);cl=q.get('cl',c['cl'])
        rot={'jT':E(*jt),'jR':E(-js[1],-js[0],js[2]),'jL':E(-js[1],js[0],-js[2]),'post':E(*po),'clR':E(cl[0],0,-cl[1]),'clL':E(cl[0],0,cl[1])}
        for n,r in rot.items():
            h=J[n].copy();h[0]=0 if n in ('jT','post') else h[0];P[n]=g(J[n]+fol(h));W[n]=G@r
        s.P,s.W=P,W;return P,W
full=lambda k,v:(lambda v:np.r_[v,np.zeros(3-len(v))])(np.atleast_1d(np.array(v,float)))
BASE={k:np.zeros(3) for k in KEYS}
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:full(a,v) for a,v in k.items()});return o
def keyed(K):
    K=[(t,{a:full(a,v) for a,v in d.items()}) for t,d in K];T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS};return lambda t:{k:(track(v,t) if v else BASE[k].copy()) for k,v in T.items()}
IT=3.2
def idle(t):
    """숨 쉬듯 부풀었다 가라앉고, 널빤지 턱이 달싹인다"""
    p=t/IT;o=mk();o['rg']=V(.012*S_(p,.1),.022*S_(2*p),.010*S_(p,.3));o['sd']=V(.014*S_(2*p,.08),0,0);o['f']=V(0,0,.014*S_(2*p,.15));o['jT']=V(-3-3*S_(2*p,.12),0,1.5*S_(p));o['jS']=V(2+2*S_(2*p,.18),1.5+1.5*S_(2*p,.2),0);o['po']=V(3*S_(p,.2),0,3.5*S_(p,.05));o['cl']=V(2*S_(p,.3),3+2.5*S_(2*p,.25),0);return o
WT=1.30
def walk(t):
    """앞을 내밀어 짚고, 등을 솟구치며 뒤를 끌어당긴다(자벌레)"""
    p=t/WT;o=mk();fw=S_(p);o['f']=V(0,.055*max(0,C_(p))**1.5,.105*fw);o['r']=V(0,.045*max(0,-C_(p))**1.5,-.105*S_(p,.06)*1.);o['rg']=V(.030*S_(p,.25),-.055*S_(p,.02),.050*S_(p,.18));o['sd']=V(.040*S_(p,.05),0,0)
    o['hip']=V(0,0,.030*C_(p,.1));o['rot']=V(-2.6*C_(p,.03),3.*S_(p,.25),1.8*S_(p,.25));o['jT']=V(-5-5*C_(p,.06),0,0);o['jS']=V(4+4*C_(p,.06),2+2*C_(p,.1),0);o['po']=V(9*C_(p,.20),0,3*S_(p,.3));o['cl']=V(-6*C_(p,.28),5+4*S_(p,.2),0);return o
AT=1.;HIT=.5
ATK=keyed([(0,mk()),
 (.14,dict(hip=V(0,0,-.05),rot=V(1.5,0,0),rg=V(0,-.03,-.03),jT=V(1,0,0),po=V(-4,0,0))),
 (.34,dict(hip=V(0,0,-.17),rot=V(4,0,0),rg=V(0,-.13,-.11),f=V(0,0,-.13),r=V(0,0,.05),sd=V(.06,0,0),jT=V(3,0,0),jS=V(-3,0,0),po=V(-14,0,0),cl=V(8,8,0))),
 (.41,dict(hip=V(0,0,-.18),rot=V(4.5,0,0),rg=V(0,-.14,-.12),f=V(0,0,-.14),r=V(0,0,.05),sd=V(.065,0,0),jT=V(3,0,0),jS=V(-3,0,0),po=V(-16,0,0),cl=V(9,8,0))),
 (HIT,dict(hip=V(0,.0,.30),rot=V(-15,0,0),rg=V(0,.05,.10),f=V(0,.05,.13),r=V(0,0,-.05),sd=V(-.03,0,0),jT=V(-50,0,0),jS=V(32,24,12),po=V(20,0,0),cl=V(-14,10,0))),
 (.59,dict(hip=V(0,.0,.33),rot=V(-16,0,0),rg=V(0,.05,.10),f=V(0,.05,.14),r=V(0,0,-.05),sd=V(-.03,0,0),jT=V(-54,0,0),jS=V(35,26,13),po=V(24,0,0),cl=V(-17,12,0))),
 (.74,dict(hip=V(0,0,.17),rot=V(-4,0,0),rg=V(0,-.02,.03),f=V(0,.0,.05),r=V(0,0,0),sd=V(.02,0,0),jT=V(-8,0,0),jS=V(6,4,2),po=V(-6,0,0),cl=V(4,4,0))),
 (.88,dict(hip=V(0,0,.03),rot=V(0,0,0),rg=V(0,.01,0),jT=V(-1,0,0),jS=V(0,0,0),po=V(3,0,0))),(AT,mk())])
HT=.44
HITK=keyed([(0,mk()),
 (.06,dict(hip=V(.02,0,-.08),rot=V(-9,4,4),rg=V(.03,-.09,-.08),f=V(0,.02,-.05),sd=V(.05,0,0),jT=V(-20,0,4),jS=V(14,9,4),po=V(-18,0,10),cl=V(12,14,0))),
 (.16,dict(hip=V(.02,0,-.07),rot=V(-3,3,2),rg=V(.01,-.05,-.04),f=V(0,.0,-.02),sd=V(.03,0,0),jT=V(-7,0,1),jS=V(6,3,1),po=V(10,0,-6),cl=V(-6,4,0))),
 (.30,dict(hip=V(0,0,-.015),rot=V(1,0,0),rg=V(0,.012,0),jT=V(-3,0,0),jS=V(2,1,0),po=V(-3,0,2))),(HT,mk())])
DT=1.6
# 들썩 솟았다가 버팀목이 부러지듯 주저앉아 납작해진다. 턱은 바닥에 벌어져 눕고 기둥이 옆으로 쓰러진다
DTH=keyed([(0,mk()),
 (.14,dict(hip=V(.01,0,-.07),rot=V(-12,4,4),rg=V(.02,.07,-.05),jT=V(-30,0,3),jS=V(20,12,6),po=V(-16,0,8),cl=V(12,12,0))),
 (.36,dict(hip=V(.0,0,-.04),rot=V(-4,2,-4),rg=V(-.03,-.10,.0),jT=V(-22,0,-2),jS=V(16,8,4),po=V(8,0,-14),sd=V(.04,0,0),cl=V(-4,10,0))),
 (.58,dict(hip=V(0,0,.0),rot=V(0,2,-2),rg=V(-.05,-.40,.04),sd=V(.12,0,0),f=V(0,0,.03),jT=V(-12,0,-3),jS=V(20,6,0),po=V(14,0,-34),cl=V(-2,24,0))),
 (.74,dict(rot=V(0,2,0),rg=V(-.06,-.68,.06),sd=V(.20,0,0),f=V(0,0,.05),r=V(0,0,-.06),jT=V(-3,0,-3),jS=V(24,5,0),po=V(16,0,-66),cl=V(4,40,0))),
 (.86,dict(rot=V(0,2,0),rg=V(-.06,-.61,.06),sd=V(.19,0,0),jT=V(-8,0,-3),jS=V(22,8,0),po=V(15,0,-76),cl=V(2,34,0))),
 (1.02,dict(rot=V(0,2,0),rg=V(-.06,-.70,.06),sd=V(.21,0,0),f=V(0,0,.05),r=V(0,0,-.06),jT=V(-2,0,-3),jS=V(26,4,0),po=V(16,0,-84),cl=V(4,40,0))),
 (DT,dict(rot=V(0,2,0),rg=V(-.06,-.70,.06),sd=V(.21,0,0),f=V(0,0,.05),r=V(0,0,-.06),jT=V(-2,0,-3),jS=V(26,4,0),po=V(16,0,-84),cl=V(4,40,0)))])
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',ATK,AT,False),('Hit',HITK,HT,False),('Death',DTH,DT,False)]
LOG={};LIFT={}
SPR=(('po',3.4,.40),('cl',2.6,.42),('jT',7.,.55),('jS',6.,.55))
def bake(B,fn,dur,loop,name='',fps=30,ov=4):
    N=int(round(dur*fps))+1;Mn=(N-1)*ov+1;ts=np.linspace(0,dur,Mn);dt=dur/(Mn-1);C=[{a:full(a,v) for a,v in fn(t).items()} for t in ts];Y={}
    for n,f,z in SPR:
        a=np.array([c[n] for c in C]);y=spring(a[:-1] if loop else a,dt,f,z,0,loop);y=np.vstack([y,y[:1]]) if loop else y
        if not loop and name!='Death':k=smooth((ts-(dur-.14))/.14)[:,None];y=y*(1-k)+a*k
        Y[n]=y
    if name=='Attack' :Y['jT']=np.array([c['jT'] for c in C]);Y['jS']=np.array([c['jS'] for c in C])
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
