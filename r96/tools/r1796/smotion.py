"""R1796 피냄새 추적자 동작. 앞 +Z, 오른쪽 -X. 네 다리는 발톱 끝을 땅에 박는 IK, 목은 네 마디, 나팔 코 셋은 따로 돌아 냄새를 쫓는다.
꼬투리·껍질 자락·수염은 용수철로 늦게 따라온다. 공격은 1.0초, 코가 닿는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다)."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')))+'/r96/tools/r1590')
from mo import *
V=lambda *a:np.array(a,float);I3=np.eye(3);TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k));C_=lambda p,k=0.:math.cos(TAU*(p-k));SX={'R':-1,'L':1}
LEGS=[(n,k) for n in 'fh' for k in 'RL'];Z3=V(0,0,0)
class Body:
    def __init__(s,R):s.R=R;s.J=R.J;s.warn={}
    def solve(s,c,y=None):
        J=s.J;W={'root':I3};P={'root':J['root'].copy()}
        def fk(n,Rl=I3,Rw=None,p=None):
            pa=s.R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=W[pa]@Rl if Rw is None else Rw
        fk('hips',Rw=E(*c['hipR']),p=J['hips']+c['hip']);fk('chest',E(*c['che']));q=y or {}
        fk('pod',E(*q.get('pod',c['pod'])));o=q.get('sh',c['sh']);fk('shR',E(o[1],0,-o[0]));fk('shL',E(o[1],0,o[0]))
        for i in range(4):fk(f'nk{i}',E(*c[f'n{i}']))
        fk('hub',E(*c['hub']))
        for i in range(3):fk(f'tr{i}',E(*c[f't{i}']))
        b=q.get('bd',(0,0));fk('bdF',E(b[0],0,b[1]));fk('bdB',E(b[0]*.8,0,b[1]))
        for n,k in LEGS:
            f=c[f'l{n}{k}'];th,si,ft=[f'{b}{n}{k}' for b in ('th','si','ft')];pa=s.R.P[th];S=P[pa]+W[pa]@(J[th]-J[pa]);tip=s.R.T[ft]+f[:3]*V(SX[k],1,1);Rf=Ry(f[4]*SX[k])@Rx(f[3]);A=tip+Rf@(J[ft]-s.R.T[ft])
            a,b=np.linalg.norm(J[si]-J[th]),np.linalg.norm(J[ft]-J[si]);u=nz(J[ft]-J[th]);v=J[si]-J[th];p0=nz(v-u*(v@u));pole=nz(p0*.5+(W[pa]@p0)*.5+V(0,f[5],0));mn=abs(a-b)*1.06;d=A-S;l=np.linalg.norm(d);A=S+d*max(1,mn/l);K,T,ov=ik2(S,A,a,b,pole)
            if ov>.004:s.warn[n+k]=max(s.warn.get(n+k,0),ov)
            q0=nz(np.cross(u,p0));q1=nz(np.cross(nz(T-S),pole));P[th]=S;W[th]=frame(nz(K-S),q1)@frame(nz(J[si]-J[th]),q0).T;P[si]=K;W[si]=frame(nz(T-K),q1)@frame(nz(J[ft]-J[si]),q0).T;P[ft]=T;W[ft]=Rf
        s.P,s.W=P,W;return P,W
    def drive(s,c):
        P,W=s.solve(c);g=W['hub'].T@V(0,-1,0);return dict(pod=c['pod'],sh=c['sh']+V(-30*c['hip'][1],0,0),bd=c['bd'][[0,2]]+V(np.clip(-math.degrees(math.atan2(g[2],-g[1]))*.85,-60,60),np.clip(math.degrees(math.atan2(g[0],-g[1]))*.85,-50,50)))
KEYS=('bd','hip','hipR','che','pod','sh','n0','n1','n2','n3','hub','t0','t1','t2')+tuple(f'l{n}{k}' for n,k in LEGS)
Z6=np.zeros(6)
# 선 자세: 원화처럼 가까운 발과 먼 발을 어긋나게 딛는다
ST=dict(lfR=V(0,0,.02,0,0,0),lfL=V(.02,0,-.20,8,0,0),lhR=V(0,0,-.03,0,0,0),lhL=V(.02,0,.17,0,0,0))
def full(k,v):v=np.atleast_1d(np.array(v,float));return np.r_[v,np.zeros(6-len(v))] if k[0]=='l' else v
BASE={k:(ST[k].copy() if k[0]=='l' else Z3.copy()) for k in KEYS}
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:full(a,v) for a,v in k.items()});return o
def keyed(K):
    K=[(t,{a:full(a,v) for a,v in d.items()}) for t,d in K];T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS};return lambda t:{k:(track(v,t) if v else BASE[k].copy()) for k,v in T.items()}
IT=2.8
def idle(t):
    """배를 부풀렸다 가라앉히며 목을 천천히 저어 킁킁거린다. 나팔 셋이 저마다 다른 데를 향한다"""
    p=t/IT;sn=max(0,S_(3*p,.05))**4*(1 if (p*3)%3<2 else .2);o=mk();o['hip']=V(.010*S_(p,.1),-.008+.014*S_(p),.006*S_(p,.2));o['hipR']=V(1.4*S_(p,.05),1.6*S_(p,.1),1.4*S_(p,.3));o['che']=V(-1.6*S_(p,.1),2.*S_(p,.15),0);o['pod']=V(3.4*S_(p,.12),-2.4*S_(p,.25),2.*S_(p,.4))
    for i,(a,b) in enumerate(((3,5),(4,6),(5,6),(5,5))):o[f'n{i}']=V(-a*S_(p,.08+.07*i)-1.5*sn*(i>1),b*S_(p,.10+.07*i),0)
    o['hub']=V(3*S_(2*p,.3)-7*sn,7*S_(p,.40),5*S_(p,.5))
    for i,(k,a) in enumerate(((.0,1),(.33,-1),(.62,1))):o[f't{i}']=V(8*S_(2*p,k)-6*sn,11*S_(p,k+.1)*a,0)
    return o
WT=.92;DUTY=.64;AM=.215;PH={('h','R'):0.,('f','R'):.25,('h','L'):.5,('f','L'):.75};ZC={'f':-.07,'h':.04};LFT={'f':.150,'h':.125}
def step(p,n):
    p%=1.;am=AM
    if p<DUTY:u=p/DUTY;return V(0,0,ZC[n]+am-2*am*u,-26*float(smooth((u-.72)/.28)),0,0)*V(1,1,1,-1,1,1)
    u=(p-DUTY)/(1-DUTY);return V(.03*math.sin(math.pi*u),LFT[n]*math.sin(math.pi*u**.85)**1.05,ZC[n]-am+2*am*float(smooth(u)),float(np.interp(u,[0,.3,.7,1],[26,30,-8,0])),0,0)
def walk(t):
    """무거운 꼬투리를 좌우로 실으며 성큼성큼. 목은 낮게 깔고 땅 냄새를 좌우로 훑는다"""
    p=t/WT;o=mk()
    for (n,k),h in PH.items():o[f'l{n}{k}']=step(p-h,n)
    o['hip']=V(.026*C_(p,.18),-.022+.015*C_(2*p,.10),.012*C_(2*p,.35));o['hipR']=V(1.6*C_(2*p,.22),-4.5*C_(p,.05),-3.2*C_(p,.20));o['che']=V(2+1.4*C_(2*p,.3),6*C_(p,.08),2.4*C_(p,.25));o['pod']=V(3.2*C_(2*p,.35),4.5*C_(p,.22),4.5*C_(p,.32));o['sh']=V(2*C_(2*p,.3),5*C_(p,.25),0)
    for i,(a,b,c) in enumerate(((5,2.5,5),(4,2.5,6),(2,2.5,7),(3,2.5,7))):o[f'n{i}']=V(a+b*C_(2*p,.18+.06*i),c*S_(p,.10+.06*i),0)
    o['hub']=V(-13+4*C_(2*p,.45),9*S_(p,.36),4*S_(p,.4))
    for i,(k,a) in enumerate(((.0,1),(.4,-1),(.7,1))):o[f't{i}']=V(7*C_(2*p,k),8*S_(p,k)*a,0)
    return o
AT=1.;HIT=.5;W_=lambda n0,n1,n2,n3,h,y=0:dict(n0=V(n0,y,0),n1=V(n1,y,0),n2=V(n2,y,0),n3=V(n3,y,0),hub=V(h,y,0))
T_=lambda p,s:dict(t0=V(-p,0,0),t1=V(p*.4,-s,0),t2=V(p*.4,s,0))      # 나팔을 모으거나(-) 활짝 벌린다(+)
ATK=[(0,mk()),
 (.10,dict(hip=V(0,-.035,.01),hipR=V(2,0,0),che=V(3,0,0),pod=V(-2,0,0),**W_(5,4,2,2,-8),**T_(-4,-6))),
 (.32,dict(hip=V(0,-.030,-.120),hipR=V(-7,0,0),che=V(-9,0,0),pod=V(10,0,0),sh=V(3,0,0),**W_(-34,-26,20,50,-2),**T_(-9,-14))),
 (.40,dict(bd=V(0,0,0),hip=V(0,-.034,-.140),hipR=V(-8,0,0),che=V(-10,0,0),pod=V(12,0,0),**W_(-38,-30,20,56,0),**T_(-10,-16),lfR=V(.02,.0,.02,0),lfL=V(.03,.10,-.14,12))),
 (.455,dict(hip=V(0,-.040,.040),n0=V(-22,0,0),n1=V(-8,0,0),n2=V(30,0,0),n3=V(36,0,0),hub=V(-16,0,0),**T_(4,6))),
 (HIT,dict(bd=V(42,0,0),hip=V(0,-.055,.120),hipR=V(5,0,0),che=V(5,0,0),pod=V(-9,0,0),sh=V(2,0,0),**W_(-22,3,36,22,-36),**T_(12,17),lfR=V(.02,0,.02,-6),lfL=V(.03,0,.12,0),lhR=V(0,0,-.03,18),lhL=V(.02,0,.17,10))),
 (.57,dict(bd=V(46,0,0),hip=V(0,-.052,.130),hipR=V(6,0,0),che=V(6,0,0),pod=V(-12,0,0),**W_(-20,5,36,20,-32),**T_(14,20))),
 (.70,dict(bd=V(18,0,0),hip=V(0,-.040,.095),hipR=V(4,0,0),che=V(4,0,0),pod=V(4,0,0),**W_(-10,5,24,10,-20),**T_(5,6),lfL=V(.03,0,.12,0),lhR=V(0,0,-.03,14))),
 (.85,dict(hip=V(0,-.022,.030),hipR=V(1,0,0),che=V(0,0,0),pod=V(4,0,0),**W_(-3,-1,4,1,-3),**T_(0,-3),lfL=V(.03,.09,-.06,10),lhR=V(0,0,-.03,0),lhL=ST['lhL'],lfR=ST['lfR'])),
 (.94,dict(bd=V(0,0,0),lfL=ST['lfL'],pod=V(-1.5,0,0))),
 (AT,mk())]
HT=.44
HITK=[(0,mk()),
 (.06,dict(hip=V(.02,-.030,-.085),hipR=V(-7,6,4),che=V(-8,6,3),pod=V(10,-6,-3),sh=V(8,0,0),n0=V(-20,8,0),n1=V(-18,8,0),n2=V(-10,8,0),n3=V(8,8,0),hub=V(-16,10,6),**T_(16,24))),
 (.15,dict(hip=V(.022,-.055,-.080),hipR=V(-4,6,4),che=V(-4,5,3),pod=V(-8,4,2),n0=V(-14,10,0),n1=V(-12,10,0),n2=V(4,10,0),n3=V(18,8,0),hub=V(4,8,6),**T_(6,8))),
 (.29,dict(hip=V(.004,-.028,-.015),hipR=V(2,0,-1),che=V(3,-1,0),pod=V(4,0,0),n0=V(4,-3,0),n1=V(4,-3,0),n2=V(2,-3,0),n3=V(-3,-3,0),hub=V(-3,-3,0),**T_(-4,-6))),
 (HT,mk())]
DT=1.6
DTH=[(0,mk()),
 (.12,dict(hip=V(.02,.030,-.070),hipR=V(-9,5,4),che=V(-10,5,3),pod=V(12,-4,0),sh=V(8,0,0),n0=V(-26,8,0),n1=V(-22,8,0),n2=V(-14,8,0),n3=V(-4,8,0),hub=V(-20,8,6),**T_(18,28),lfR=V(.02,.08,.0,10),lfL=V(.02,.0,-.20,8))),
 (.30,dict(hip=V(-.01,-.020,-.040),hipR=V(-4,-4,-5),che=V(-5,-4,-3),pod=V(6,2,0),n0=V(-22,-6,0),n1=V(-16,-8,0),n2=V(-6,-8,0),n3=V(6,-8,0),hub=V(-10,-8,-6),**T_(10,14),lfR=V(.05,0,.02,0),lfL=V(.05,0,-.16,8))),
 (.54,dict(hip=V(-.02,-.318,.02),hipR=V(3,-5,-3),che=V(2,-3,-2),pod=V(-8,2,2),sh=V(28,0,0),n0=V(-10,-8,0),n1=V(-6,-9,0),n2=V(4,-9,0),n3=V(8,-8,0),hub=V(-8,-8,-8),bd=V(-10,0,0),**T_(4,6),lfR=V(.17,0,.16,-10,16),lfL=V(.18,0,-.02,0,16),lhR=V(.17,0,-.06,0,24),lhL=V(.18,0,.14,0,24))),
 (.64,dict(hip=V(-.02,-.300,.02),hipR=V(1,-5,-4),pod=V(5,2,2),n0=V(-14,-8,0),n1=V(-8,-9,0))),
 (.78,dict(hip=V(-.022,-.336,.02),hipR=V(2,-5,-4),che=V(4,-3,-2),pod=V(-3,2,3),sh=V(30,0,0),n0=V(-6,-9,0),n1=V(-3,-12,0),n2=V(5,-14,0),n3=V(3,-12,0),hub=V(-6,-10,-12),**T_(-2,-4))),
 (1.05,dict(bd=V(-55,0,0),n0=V(1,-10,0),n1=V(2,-14,0),n2=V(2,-17,0),n3=V(-3,-15,0),hub=V(-2,-12,-8),**T_(-34,10))),
 (1.20,dict(n0=V(-4,-10,0),n2=V(0,-17,0),hub=V(-5,-12,-8),**T_(-30,8))),
 (DT,dict(hip=V(-.022,-.336,.02),hipR=V(2,-5,-4),che=V(4,-3,-2),pod=V(-3,2,3),sh=V(30,0,0),bd=V(-58,0,0),n0=V(1,-10,0),n1=V(2,-14,0),n2=V(2,-17,0),n3=V(-3,-15,0),hub=V(-3,-12,-8),**T_(-36,10),lfR=V(.20,0,.18,-10,18),lfL=V(.21,0,.0,0,18),lhR=V(.20,0,-.07,0,26),lhL=V(.21,0,.14,0,26)))]
LIFT={}
def bake(B,fn,dur,loop,name='',fps=30,ov=4):
    N=int(round(dur*fps))+1;Mn=(N-1)*ov+1;ts=np.linspace(0,dur,Mn);dt=dur/(Mn-1);C=[fn(t) for t in ts];D=[B.drive(c) for c in C];Y={}
    for n,f,z in (('pod',3.0,.42),('sh',3.4,.50),('bd',2.4,.38)):
        a=np.array([d[n] for d in D],float);y=spring(a[:-1] if loop else a,dt,f,z,0,loop);y=np.vstack([y,y[:1]]) if loop else y
        if not loop and dur!=DT:k=smooth((ts-(dur-.14))/.14)[:,None];y=y*(1-k)+a*k
        Y[n]=y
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
LOG={}
def author(R,verbose=True):
    B=Body(R);out={};P,W=B.solve(mk(**{k:np.zeros(6) for k in KEYS if k[0]=='l'}));print('뼈대 오차',max((round(float(np.linalg.norm(P[n]-R.J[n])),4),n) for n in P),max((round(float(np.degrees(np.arccos(np.clip((np.trace(W[n])-1)/2,-1,1)))),2),n) for n in W))
    for n,f,d,lp in (('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',keyed(ATK),AT,False),('Hit',keyed(HITK),HT,False),('Death',keyed(DTH),DT,False)):
        B.warn={};c,P,W=bake(B,f,d,lp,n);out[n]=c;LOG[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
        if verbose:print(n.ljust(7),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',{a:round(float(v),3) for a,v in B.warn.items()},'| 옮김',[b for b,(t,_) in c[1].items() if t is not None])
    return out
