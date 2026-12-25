"""R1795 늪의 염소머리 악마 동작. 앞 +Z, 오른쪽 -X. 몸은 조종값, 다리는 갈라진 발굽을 땅에 박는 IK, 늪풀 치마와 망토는 용수철로 늦게 따라온다.
공격은 1.0초, 뿔이 들이받는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다)."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')))+'/r96/tools/r1590')
from mo import *
from kit import rot
V=lambda *a:np.array(a,float);I3=np.eye(3);TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k));C_=lambda p,k=0.:math.cos(TAU*(p-k));SX={'R':-1,'L':1}
CH=('skF','skB','skR','skL','maB','maR','maL')
class Body:
    def __init__(s,R):
        s.R=R;s.J=R.J;s.warn={}
    def solve(s,c,ch=None):
        J=s.J;W={'root':I3};P={'root':J['root'].copy()}
        def fk(n,Rl=I3,Rw=None,p=None):
            pa=s.R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=W[pa]@Rl if Rw is None else Rw
        fk('hips',Rw=E(*c['hipR']),p=J['hips']+c['hip']);fk('spine',E(*c['spi']));fk('chest',E(*c['che']));fk('head',E(*c['hed']))
        for k in 'RL':
            m=V(1,SX[k],SX[k]);fk('arm'+k,E(*(c['a'+k]*m)));fk('fore'+k,E(*(c['f'+k]*m)));fk('hand'+k,E(*(c['h'+k]*m)))
            q=c['l'+k];h,n,o,f=[J[b+k] for b in ('thigh','shin','foot','hoof')];Rh=Ry(q[5]*SX[k])@Rx(q[3]);tip=min((Rh@V(0,-f[1],z))[1] for z in (.15,-.02));F=V(f[0]+q[0]*SX[k],q[1]-tip,f[2]+q[2]);C=F+Rx(q[4])@(o-f)
            S=P['hips']+W['hips']@(h-J['hips']);a,b=np.linalg.norm(n-h),np.linalg.norm(o-n);p0=n-h;u=nz(o-h);p0=nz(p0-u*(p0@u));K,T,ov=ik2(S,C,a,b,W['hips']@p0*.5+p0*.5+V(0,0,.4))
            if ov>.004:s.warn[k]=max(s.warn.get(k,0),ov)
            q0=np.cross(u,p0);q1=np.cross(nz(T-S),nz(K-S));q1=nz(q1) if np.linalg.norm(q1)>1e-6 else q0;q0=nz(q0)
            q1=q1 if q1@(W['hips']@q0)>0 else -q1
            P['thigh'+k]=S;W['thigh'+k]=frame(nz(K-S),q1)@frame(nz(n-h),q0).T;P['shin'+k]=K;W['shin'+k]=frame(nz(T-K),q1)@frame(nz(o-n),q0).T;P['foot'+k]=T;W['foot'+k]=Rx(q[4]);P['hoof'+k]=T+Rx(q[4])@(f-o);W['hoof'+k]=Rh
        for n in CH:
            v=ch[n] if ch else (0,0);fk(n,E(v[0],0,v[1]))
        s.P,s.W=P,W;return P,W
    def drive(s,c):
        """풀이 가고 싶어 하는 각도(부모 기준 앞뒤·옆). 몸이 기울면 아래로 늘어지고 넓적다리가 밀어낸다"""
        P,W=s.solve(c);o={}
        for n in CH:
            pa=s.R.P[n];g=W[pa].T@V(0,-1,0);px=math.degrees(math.atan2(g[2],-g[1]));pz=math.degrees(math.atan2(g[0],-g[1]));k=(.75 if n[0]=='s' else .45)*(1-float(smooth(np.clip((c['hipR'][0]-30)/34,0,1))));o[n]=[np.clip(-px*k,-60,60),np.clip(pz*k,-45,45)]
        t=[math.degrees(math.atan2((lambda d:d[2])(W['hips'].T@(P['shin'+k]-P['thigh'+k])),-(W['hips'].T@(P['shin'+k]-P['thigh'+k]))[1])) for k in 'RL'];f=max(t)-37;b=min(t)-37
        o['skF'][0]=min(o['skF'][0],-max(0,f)*.55);o['skB'][0]=max(o['skB'][0],max(0,-b)*.35);return o
    def clear(s,c,y):
        """풀 사슬 끝이 바닥 밑으로 가면 닿지 않을 만큼만 바깥으로 들어 올린다"""
        P,W=s.solve(c);o=dict(y)
        for n,ax,sg in (('skF',0,-1),('skB',0,1),('skR',1,-1),('skL',1,1),('maB',0,1),('maR',1,-1),('maL',1,1)):
            pa=s.R.P[n];p=P[pa]+W[pa]@(s.J[n]-s.J[pa]);d=(s.R.T[n]-s.J[n])*1.12;v=np.array(y[n],float);f=lambda q:(p+W[pa]@E(q[0],0,q[1])@d)[1]
            if f(v)<.055:
                for q in range(1,60):
                    u=v.copy();u[ax]+=sg*q*2.
                    if f(u)>=.055:break
                else:u=v
                v=u
            o[n]=v
        return o
KEYS=('hip','hipR','spi','che','hed')+tuple(a+k for a in 'afhl' for k in 'RL');Z3=V(0,0,0)
# 선 자세: 원화처럼 앞으로 숙이고 두 발을 앞뒤로 벌린다
BASE=dict(hip=V(0,-.095,-.02),hipR=V(8,0,0),spi=V(4,0,0),che=V(5,0,0),hed=V(-11,0,0),aR=V(20,0,13),aL=V(-30,0,11),fR=V(-10,0,0),fL=V(-10,0,0),hR=V(-8,0,0),hL=V(-8,0,0),lL=V(.060,0,.235,0,-8,8),lR=V(.060,0,-.275,0,10,8))
def mk(**k):
    o={a:v.copy() for a,v in BASE.items()};o.update(sym(k));return o
def sym(k):
    o={}
    for a,v in k.items():
        v=np.array(v,float)
        if a in 'afhl':
            for s in 'RL':o[a+s]=v if a!='l' else np.r_[v,np.zeros(6-len(v))]
        else:o[a]=np.r_[v,np.zeros(6-len(v))] if a[0]=='l' else v
    return o
def keyed(K):
    K=[(t,sym(d) if i else d) for i,(t,d) in enumerate(K)];T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS};return lambda t:{k:(track(v,t) if v else BASE[k].copy()) for k,v in T.items()}
IT=2.8
def idle(t):
    """무거운 뿔을 천천히 흔들며 어깨로 숨을 쉬고 손톱을 오므렸다 편다"""
    p=t/IT;o=mk();o['hip']+=V(.012*S_(p,.1),.012*S_(p),.006*S_(p,.2));o['hipR']+=V(1.2*S_(p,.1),1.5*S_(p,.2),1.0*S_(p,.1));o['spi']+=V(-1.8*S_(p,.05),0,0);o['che']+=V(-3.2*S_(p,.10),1.2*S_(p,.3),0);o['hed']+=V(3.4*S_(p,.30),5*S_(p,.45),2.2*S_(p,.45))
    for s,k in (('R',.12),('L',.22)):o['a'+s]+=V(2.6*S_(p,k),0,2.6*S_(p,k));o['f'+s]+=V(-4*S_(p,k+.08),0,0);o['h'+s]+=V(-7*S_(p,k+.18),0,0)
    return o
WT=.84;DUTY=.60;AM=.300
def step(p):
    p%=1.
    if p<DUTY:u=p/DUTY;e=max(0,(u-.62)/.38);return V(.012,0,AM-2*AM*u,30*e**1.6,-20+46*u,5)
    u=(p-DUTY)/(1-DUTY);w=float(smooth(u));return V(.012+.025*math.sin(math.pi*u),.135*math.sin(math.pi*u**.8),-AM+2*AM*w,30*(1-w)**1.5-12*math.sin(math.pi*u)*u,26+26*math.sin(math.pi*u)*(1-u)-46*w,5)
def walk(t):
    """발굽을 쿵쿵 디디며 어깨와 뿔을 좌우로 크게 흔든다"""
    p=t/WT;o=mk();o['lR']=step(p);o['lL']=step(p-.5)
    o['hip']=V(-.022*C_(p,.28),-.092+.020*C_(2*p,.30),.012*C_(2*p,.1));o['hipR']=V(11+2.0*C_(2*p,.1),7*C_(p,.02),2.6*C_(p,.28));o['spi']=V(6,-4*C_(p,.05),-1.5*C_(p,.28));o['che']=V(8+2.5*C_(2*p,.18),-9*C_(p,.06),-2.6*C_(p,.30));o['hed']=V(-14+3.5*C_(2*p,.28),6*C_(p,.10),3.0*C_(p,.36))
    for s,k in (('R',.5),('L',0.)):o['a'+s]=V(-4-25*C_(p,k+.02),0,8+2*C_(2*p,.1));o['f'+s]=V(-16-12*C_(p,k+.12),0,0);o['h'+s]=V(-10-8*C_(p,k+.2),0,0)
    return o
AT=1.;HIT=.5
# 고개를 젖히고 팔을 벌려 몸을 뒤로 뺐다가 온몸으로 들이받는다
ATK=[(0,mk()),
 (.10,dict(hip=V(0,-.10,-.05),hipR=V(12,0,0),spi=V(7,0,0),che=V(10,0,0),hed=V(-6,0,0),a=V(8,0,8),f=V(-16,0,0))),
 (.32,dict(hip=V(0,-.045,-.17),hipR=V(-10,0,0),spi=V(-9,0,0),che=V(-12,0,0),hed=V(-20,0,0),a=V(-20,0,44),f=V(-60,0,0),h=V(10,0,0),lL=V(.03,.17,.02,22,24,6),lR=V(.06,0,-.275,0,2,8))),
 (.40,dict(hip=V(0,-.055,-.19),hipR=V(-13,0,0),spi=V(-11,0,0),che=V(-14,0,0),hed=V(-24,0,0),a=V(-24,0,52),f=V(-66,0,0),h=V(12,0,0),lL=V(.03,.20,.10,16,18,6),lR=V(.06,0,-.275,0,2,8))),
 (HIT,dict(hip=V(0,-.190,-.08),hipR=V(30,0,0),spi=V(14,0,0),che=V(12,0,0),hed=V(-6,0,0),a=V(-112,0,16),f=V(-10,0,0),h=V(16,0,0),lL=V(.05,0,.30,0,-22,6),lR=V(.06,0,-.36,34,34,8))),
 (.57,dict(hip=V(0,-.205,-.06),hipR=V(33,0,0),spi=V(16,0,0),che=V(13,0,0),hed=V(-2,0,0),a=V(-110,0,10),f=V(-18,0,0),lL=V(.05,0,.30,0,-20,6),lR=V(.06,0,-.36,36,36,8))),
 (.68,dict(hip=V(0,-.170,-.04),hipR=V(26,0,0),spi=V(12,0,0),che=V(8,0,0),hed=V(-14,0,0),a=V(-60,0,14),f=V(-30,0,0),h=V(-4,0,0),lL=V(.05,0,.30,0,-20,6),lR=V(.06,0,-.34,30,32,8))),
 (.84,dict(hip=V(0,-.085,.0),hipR=V(14,0,0),spi=V(6,0,0),che=V(5,0,0),hed=V(-16,0,0),lL=V(.05,.07,.26,6,-4,7),lR=V(.06,0,-.30,6,14,8))),
 (AT,mk())]
HT=.42
HITK=[(0,mk()),
 (.06,dict(hip=V(.015,-.075,-.10),hipR=V(-7,9,3),spi=V(-7,4,2),che=V(-11,6,4),hed=V(-20,10,9),a=V(-26,0,24),f=V(-24,0,0),h=V(14,0,0))),
 (.15,dict(hip=V(.015,-.105,-.11),hipR=V(-1,8,3),spi=V(3,4,2),che=V(2,6,4),hed=V(2,8,6),a=V(-12,0,16),f=V(-20,0,0))),
 (.28,dict(hip=V(0,-.080,-.05),hipR=V(10,2,0),spi=V(7,0,0),che=V(10,0,0),hed=V(-8,-3,-2),a=V(-2,0,9))),
 (HT,mk())]
DT=1.6
# 뒤로 휘청이다 무릎이 꺾이고, 무거운 뿔이 몸을 앞으로 끌어 엎어진다
DTH=[(0,mk()),
 (.10,dict(hip=V(.02,-.06,-.12),hipR=V(-12,10,4),spi=V(-9,4,2),che=V(-14,6,4),hed=V(-26,8,8),a=V(-34,0,34),f=V(-30,0,0),h=V(16,0,0),lL=V(.06,0,.235,0,-14,8),lR=V(.06,0,-.275,0,2,8))),
 (.34,dict(hip=V(-.02,-.10,-.10),hipR=V(-4,-7,-4),spi=V(0,-3,-2),che=V(2,-5,-3),hed=V(6,-10,-8),a=V(-6,0,18),f=V(-14,0,0),h=V(4,0,0),lL=V(.06,0,.235,0,-8,8),lR=V(.05,0,-.16,20,20,10))),
 (.62,dict(hip=V(0,-.330,.03),hipR=V(8,-5,-3),spi=V(10,0,0),che=V(12,0,0),hed=V(14,-6,-4),a=V(-14,0,22),f=V(-22,0,0),lL=V(.05,0,-.22,62,66,8),lR=V(.05,0,-.32,66,70,8))),
 (.72,dict(hip=V(0,-.315,.05),hipR=V(14,-4,-2))),
 (1.02,dict(hip=V(0,-.270,.18),hipR=V(64,-5,-4),spi=V(9,0,0),che=V(2,0,0),hed=V(-76,-6,-4),a=V(8,0,40),f=V(-10,0,0),h=V(-10,0,0),lL=V(.06,0,-.34,80,78,8),lR=V(.07,0,-.44,82,80,8))),
 (1.12,dict(hip=V(0,-.255,.18),hipR=V(61,-5,-4),hed=V(-95,-6,-3))),
 (1.26,dict(hip=V(0,-.248,.20),hipR=V(68,-6,-5),hed=V(-93,-7,-3),a=V(10,0,42),f=V(-4,0,0),lL=V(.08,0,-.46,84,86,10),lR=V(.10,0,-.54,86,88,10))),
 (DT,dict(hip=V(0,-.252,.20),hipR=V(69,-6,-5),spi=V(9,0,0),che=V(2,0,0),hed=V(-95,-8,-3),a=V(11,0,43),f=V(-3,0,0),h=V(-10,0,0),lL=V(.08,0,-.48,86,88,10),lR=V(.10,0,-.56,88,90,10)))]
LIFT={}
def bake(B,fn,dur,loop,name='',fps=30,ov=4):
    N=int(round(dur*fps))+1;Mn=(N-1)*ov+1;ts=np.linspace(0,dur,Mn);dt=dur/(Mn-1);C=[fn(t) for t in ts];D=[B.drive(c) for c in C];Y={}
    for n in CH:
        a=np.array([d[n] for d in D],float);y=spring(a[:-1] if loop else a,dt,2.6 if n[0]=='s' else 3.2,.45,0,loop);y=np.vstack([y,y[:1]]) if loop else y
        if not loop and dur!=DT:k=smooth((ts-(dur-.14))/.14)[:,None];y=y*(1-k)+a*k
        Y[n]=np.clip(y,-62,62)
    Ps=[];Ws=[]
    if name in LIFT:
        for c,q in zip(C,np.interp(ts,np.linspace(0,dur,len(LIFT[name])),LIFT[name])):c['hip']=c['hip']+V(0,q,0)
    Z=[B.clear(c,{n:Y[n][i] for n in CH}) for i,c in enumerate(C)]
    for i,c in enumerate(C):P,W=B.solve(c,Z[i]);Ps.append(P);Ws.append(W)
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
    B=Body(R);out={};zero=mk(hip=Z3,hipR=Z3,spi=Z3,che=Z3,hed=Z3,a=Z3,f=Z3,h=Z3,l=Z3);P,W=B.solve(zero);print('뼈대 오차',max((round(float(np.linalg.norm(P[n]-R.J[n])),4),n) for n in P),max((round(float(np.degrees(np.arccos(np.clip((np.trace(W[n])-1)/2,-1,1)))),2),n) for n in W))
    for n,f,d,lp in (('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',keyed(ATK),AT,False),('Hit',keyed(HITK),HT,False),('Death',keyed(DTH),DT,False)):
        B.warn={};c,P,W=bake(B,f,d,lp,n);out[n]=c;LOG[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
        if verbose:print(n.ljust(7),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',{a:round(float(v),3) for a,v in B.warn.items()},'| 옮김',[b for b,(t,_) in c[1].items() if t is not None])
    return out
