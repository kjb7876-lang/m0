"""R1794 기억 운반거미 동작. 앞 +Z, 오른쪽 -X. 몸은 조종값, 여덟 다리는 IK 로 발끝을 땅에 박고, 알집은 용수철로 늦게 출렁인다.
공격은 1.0초, 앞다리 둘이 내리찍는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다)."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')))+'/r96/tools/r1590')
from mo import *
from kit import rot
V=lambda *a:np.array(a,float);I3=np.eye(3);TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k));C_=lambda p,k=0.:math.cos(TAU*(p-k))
LEGS=[(i,s) for i in (1,2,3,4) for s in 'RL'];SX={'R':-1,'L':1}
class Body:
    """다리 = 넓적다리(엉덩이→무릎) + 정강이(무릎→발끝, 굽은 모양 그대로 한 덩어리). 발목 뼈는 정강이에 살짝 더 굽는다"""
    def __init__(s,R):
        s.R=R;J=s.J=R.J;s.warn={};s.ln={};s.p0={}
        for i,k in LEGS:
            h,n,t=J[f'fem{i}{k}'],J[f'tib{i}{k}'],R.T[f'toe{i}{k}'];s.ln[i,k]=(np.linalg.norm(n-h),np.linalg.norm(t-n));u=nz(t-h);v=n-h;s.p0[i,k]=nz(v-u*(v@u))
    def solve(s,c):
        J=s.J;W={'root':I3};P={'root':J['root'].copy()}
        def fk(n,Rl=I3,Rw=None,p=None):
            pa=s.R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=W[pa]@Rl if Rw is None else Rw
        fk('hips',Rw=E(*c['bodR']),p=J['hips']+c['bod']);fk('head',E(*c['hed']));fk('abd',E(*c['abd']));fk('abd1',E(*(c['abd']*.25)));o=float(c['fng'][0]);fk('fangR',Rx(-o*.6)@Rz(-o));fk('fangL',Rx(-o*.6)@Rz(o))
        for i,k in LEGS:
            f=c[f'l{i}{k}'];n0=f'fem{i}{k}';S=P['hips']+W['hips']@(J[n0]-J['hips']);tg=s.R.T[f'toe{i}{k}']+f[:3];pole=nz(s.p0[i,k]+V(0,f[3],0)+(W['hips']@s.p0[i,k]-s.p0[i,k])*.5);a,b=s.ln[i,k];q_=tg-S;l_=np.linalg.norm(q_);mn=abs(a-b)*1.04;hz=q_*V(1,0,1);hl=np.linalg.norm(hz);tg=tg if l_>=mn else S+hz/(hl+1e-9)*math.sqrt(max(mn*mn-q_[1]**2,0))+V(0,q_[1],0);K,T,ov=ik2(S,tg,a,b,pole)
            if ov>.004:s.warn[f'{i}{k}']=max(s.warn.get(f'{i}{k}',0),ov)
            q0=nz(np.cross(nz(s.R.T[f'toe{i}{k}']-J[n0]),s.p0[i,k]));q=nz(np.cross(nz(T-S),pole));P[n0]=S;W[n0]=frame(nz(K-S),q)@frame(nz(J[f'tib{i}{k}']-J[n0]),q0).T;n1=f'tib{i}{k}';P[n1]=K;W[n1]=frame(nz(T-K),q)@frame(nz(s.R.T[f'toe{i}{k}']-J[n1]),q0).T;fk(f'toe{i}{k}')
        s.P,s.W=P,W;return P,W
Z4=V(0,0,0,0)
KEYS=('bod','bodR','hed','abd','fng')+tuple(f'l{i}{k}' for i,k in LEGS)
BASE={k:(Z4 if k[0]=='l' else V(0,) if k=='fng' else V(0,0,0)) for k in KEYS}
def mk(**k):
    """l1=.. 처럼 왼오른을 한 번에 적으면 x 는 바깥쪽이 +"""
    o={a:v.copy() for a,v in BASE.items()};o.update(sym(k));return o
def sym(k):
    o={}
    for a,v in k.items():
        v=np.atleast_1d(np.array(v,float))
        if a[0]=='l' and len(a)==2:
            for s in 'RL':o[a+s]=np.r_[v,np.zeros(4-len(v))]*V(SX[s],1,1,1)
        elif a[0]=='l':o[a]=np.r_[v,np.zeros(4-len(v))]*V(SX[a[2]],1,1,1)
        else:o[a]=v
    return o
def keyed(K):
    K=[(t,sym(d) if i else d) for i,(t,d) in enumerate(K)];T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS};return lambda t:{k:(track(v,t) if v else BASE[k].copy()) for k,v in T.items()}
IT=2.6
def idle(t):
    """배를 천천히 부풀렸다 가라앉히며 앞다리로 바닥을 더듬고 송곳니를 비빈다"""
    p=t/IT;o=mk();o['bod']=V(.010*S_(p,.1),.016*S_(p),.008*S_(p,.25));o['bodR']=V(1.6*S_(p,.1),1.6*S_(p,.3),1.2*S_(p,.5));o['hed']=V(3*S_(p,.2),4*S_(p,.35),0);o['abd']=V(4.0*S_(p,.18),-2*S_(p,.4),1.5*S_(p,.6));o['fng']=V(5+6*S_(2*p,.1),)
    for s,k in (('R',.12),('L',.62)):u=max(0,S_(p,k));o['l1'+s]=V(0,.11*u**1.5,.07*u**1.5,0);
    return o
WT=.60;DUTY=.60;AM=.185;LIFT={1:.17,2:.15,3:.14,4:.13};PH={(1,'R'):0.,(2,'L'):.04,(3,'R'):.08,(4,'L'):.12,(1,'L'):.5,(2,'R'):.54,(3,'L'):.58,(4,'R'):.62}
def step(p,i,s):
    p%=1.;am=AM*(1.,1.,.95,.85)[i-1]
    if p<DUTY:u=p/DUTY;return V(0,0,am-2*am*u,0)
    u=(p-DUTY)/(1-DUTY);return V(SX[s]*.03*math.sin(math.pi*u),LIFT[i]*math.sin(math.pi*u**.85)**1.05,-am+2*am*float(smooth(u)),0)
def walk(t):
    """네 다리씩 번갈아 재빠르게 기어간다. 알집은 한 박자 늦게 좌우로 흔들린다"""
    p=t/WT;o=mk()
    for (i,s),k in PH.items():o[f'l{i}{s}']=step(p-k,i,s)
    o['bod']=V(.014*S_(p,.05),-.012+.014*C_(2*p,.1),.010*C_(2*p,.3));o['bodR']=V(1.6*C_(2*p,.2),3.0*S_(p,.1),2.2*S_(p,.2));o['hed']=V(2+2*C_(2*p,.35),-2.5*S_(p,.1),0);o['abd']=V(3.4*C_(2*p,.42),-4.0*S_(p,.28),3.*S_(p,.36));o['fng']=V(6+5*S_(2*p,.2),);return o
AT=1.;HIT=.5
ATK=[(0,mk()),
 (.12,dict(bod=V(0,-.05,-.03),bodR=V(2,0,0),hed=V(4,0,0),abd=V(4,0,0),l1=V(0,.05,-.03),l2=V(0,0,0),fng=V(8,))),
 (.33,dict(bod=V(0,.055,-.13),bodR=V(-17,0,0),hed=V(-10,0,0),abd=V(-9,0,0),fng=V(24,),l1=V(.08,1.22,.08,.6),l2=V(.03,.10,.05),l3=V(.02,0,0),l4=V(.02,0,-.02))),
 (.40,dict(bod=V(0,.065,-.15),bodR=V(-20,0,0),hed=V(-12,0,0),abd=V(-12,0,0),fng=V(28,),l1=V(.10,1.32,.04,.7),l2=V(.03,.13,.07))),
 (.45,dict(l2=V(.03,.10,.16),l3=V(.0,.09,.12),l4=V(-.02,0,.10))),
 (HIT,dict(bod=V(0,.02,.25),bodR=V(7,0,0),hed=V(2,0,0),abd=V(-20,0,0),fng=V(4,),l1=V(-.20,.20,.78,.3),l2=V(.02,.02,.26),l3=V(.0,0,.24),l4=V(-.02,0,.22))),
 (.58,dict(bod=V(0,.0,.44),bodR=V(11,0,0),hed=V(2,0,0),abd=V(-2,0,0),fng=V(-4,),l1=V(-.21,.10,.86,.3),l2=V(.02,0,.36),l3=V(.0,0,.30),l4=V(-.02,0,.30))),
 (.70,dict(bod=V(0,-.03,.34),bodR=V(8,0,0),hed=V(3,0,0),abd=V(8,0,0),fng=V(0,),l1=V(-.20,.0,.60,0),l2=V(.02,0,.30),l3=V(.0,.02,.24),l4=V(-.02,.03,.20))),
 (.84,dict(bod=V(0,-.03,.05),bodR=V(2,0,0),hed=V(1,0,0),abd=V(-6,0,0),fng=V(8,),l1=V(-.06,.15,.20,0),l2=V(.01,.07,.10),l3=V(0,.05,.08),l4=V(0,.02,.04))),
 (.94,dict(l1=Z4,l2=Z4,l3=Z4,l4=Z4,abd=V(1.5,0,0))),
 (AT,mk())]
HT=.42
HITK=[(0,mk()),
 (.06,dict(bod=V(.01,-.03,-.10),bodR=V(-10,5,4),hed=V(-13,7,4),abd=V(12,-5,-3),fng=V(24,),l1=V(.06,.17,-.05),l2=V(.05,.06,-.02),l3=V(0,0,0),l4=V(0,0,0))),
 (.15,dict(bod=V(.012,-.075,-.10),bodR=V(-5,5,3),hed=V(-5,5,3),abd=V(-9,3,2),l1=V(.05,.05,-.05),l2=V(.05,0,-.02),fng=V(14,))),
 (.28,dict(bod=V(.0,-.03,-.02),bodR=V(3,0,-1),hed=V(4,0,0),abd=V(5,0,0),fng=V(4,),l1=V(.02,.05,-.01),l2=V(.02,.03,0))),
 (HT,mk())]
DT=1.5
CU=lambda x,y,z,b=.6:V(x,y,z,b)
# 다리가 풀려 몸이 주저앉고, 높은 알집 새장이 옆으로 기울어 쓰러진다
DTH=[(0,mk()),
 (.10,dict(bod=V(0,.05,-.07),bodR=V(-13,4,3),hed=V(-17,6,4),abd=V(-10,-3,-4),fng=V(30,),l1=V(.10,.42,-.05,.3),l2=V(.05,.14,0),l3=V(.0,0,0),l4=V(0,0,0))),
 (.26,dict(bod=V(0,.03,-.06),bodR=V(-9,-3,-4),hed=V(-12,-4,-4),abd=V(4,2,8),fng=V(26,),l1=V(.02,.30,-.08,.4),l2=V(.03,.10,.03),l3=V(.05,.09,0),l4=V(.04,.05,-.02))),
 (.50,dict(bod=V(.02,-.290,.02),bodR=V(-1,-5,5),hed=V(-13,-6,5),abd=V(9,3,20),fng=V(24,),l1=V(.12,.0,.05,.3),l2=V(.14,.0,.04,.3),l3=V(.14,.0,-.03,.3),l4=V(.12,.0,-.05,.3))),
 (.60,dict(bod=V(.02,-.262,.02))),
 (.74,dict(bod=V(.02,-.300,.02),abd=V(12,4,36),hed=V(-14,-7,6),bodR=V(-2,-5,6),l1=V(.12,.0,.05,.3),l2=V(.14,.0,.04,.3),l3=V(.14,.0,-.03,.3),l4=V(.12,.0,-.05,.3))),
 (.86,dict(abd=V(11,4,31))),
 (1.05,dict(l1=V(-.10,.0,-.14,.5),l2=V(-.20,.0,-.04,.5),l3=V(-.23,.0,.04,.5),l4=V(-.10,.0,.14,.5),bod=V(.02,-.302,.02),fng=V(20,),abd=V(12,4,35))),
 (1.22,dict(l1=V(-.14,.0,-.19,.5),l2=V(-.26,.0,-.05,.5),l3=V(-.29,.0,.05,.5),l4=V(-.13,.0,.18,.5))),
 (DT,dict(l1=V(-.13,.0,-.18,.5),l2=V(-.25,.0,-.05,.5),l3=V(-.28,.0,.05,.5),l4=V(-.12,.0,.17,.5),bod=V(.02,-.303,.02),bodR=V(-2,-5,6),hed=V(-14,-7,6),abd=V(12,4,35),fng=V(16,)))]
def bake(B,fn,dur,loop,fps=30,ov=4):
    N=int(round(dur*fps))+1;Mn=(N-1)*ov+1;ts=np.linspace(0,dur,Mn);dt=dur/(Mn-1);C=[fn(t) for t in ts]
    # 알집만 용수철로 늦게
    a=np.array([c['abd'] for c in C]);y=spring(a[:-1] if loop else a,dt,3.2,.42,0,loop);y=np.vstack([y,y[:1]]) if loop else y
    if not loop and dur!=DT:k=smooth((ts-(dur-.14))/.14)[:,None];y=y*(1-k)+a*k
    Ps=[];Ws=[]
    for c,v in zip(C,y):c['abd']=v;P,W=B.solve(c);Ps.append(P);Ws.append(W)
    out={};S=range(0,Mn,ov);J=B.J
    for n in B.R.order:
        if n=='root':out[n]=(None,np.tile(V(0,0,0,1),(N,1)));continue
        pa=B.R.P[n];Q=[m2q(Ws[i][pa].T@Ws[i][n]) for i in S];Tr=np.array([Ws[i][pa].T@(Ps[i][n]-Ps[i][pa]) for i in S])
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        out[n]=(Tr if np.abs(Tr-(J[n]-J[pa])).max()>1e-4 else None,np.array(Q))
    return (np.linspace(0,dur,N),out),[Ps[i] for i in S],[Ws[i] for i in S]
LOG={}
def author(R,verbose=True):
    B=Body(R);out={};P,W=B.solve(mk());print('선 자세 오차',max((round(float(np.linalg.norm(P[n]-R.J[n])),4),n) for n in P),max((round(float(np.degrees(np.arccos(np.clip((np.trace(W[n])-1)/2,-1,1)))),2),n) for n in W))
    for n,f,d,lp in (('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',keyed(ATK),AT,False),('Hit',keyed(HITK),HT,False),('Death',keyed(DTH),DT,False)):
        B.warn={};c,P,W=bake(B,f,d,lp);out[n]=c;LOG[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
        if verbose:print(n.ljust(7),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',{a:round(float(v),3) for a,v in B.warn.items()},'| 옮김',[b for b,(t,_) in c[1].items() if t is not None])
    return out
