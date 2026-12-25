"""R1798 갈망의 약병핵 동작. 앞 +Z, 오른쪽 -X. 두 발은 땅에 박는 IK, 두 손은 가슴 기준 자리로 움직이는 IK. 짐·치마·뒷자락은 용수철로 늦게 따라온다.
공격은 1.0초, 주먹이 닿는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다)."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')))+'/r96/tools/r1590')
from mo import *
V=lambda *a:np.array(a,float);I3=np.eye(3);TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k));C_=lambda p,k=0.:math.cos(TAU*(p-k));SX={'R':-1,'L':1};Z3=V(0,0,0)
CH=('skF','skR','skL','cp0','cp1')
class Body:
    def __init__(s,R):s.R=R;s.J=R.J;s.warn={}
    def solve(s,c,y=None):
        J=s.J;W={'root':I3};P={'root':J['root'].copy()}
        def fk(n,Rl=I3,Rw=None,p=None):
            pa=s.R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=W[pa]@Rl if Rw is None else Rw
        fk('hips',Rw=E(*c['hipR']),p=J['hips']+c['hip']);fk('spine',E(*c['spi']));fk('chest',E(*c['che']));fk('head',E(*c['hed']));q=y or {};fk('pack',E(*q.get('pack',c['pak'])))
        for n in CH:v=q.get(n,(0,0));fk(n,E(v[0],0,v[1]))
        for k in 'RL':
            a,f,h=['%s%s'%(b,k) for b in ('arm','fore','hand')];o=c['a'+k];m=V(SX[k],1,1);S=P['chest']+W['chest']@(J[a]-J['chest']);T=P['chest']+W['chest']@(J[h]+o[:3]*m-J['chest']);la,lb=np.linalg.norm(J[f]-J[a]),np.linalg.norm(J[h]-J[f]);u=nz(J[h]-J[a]);v=J[f]-J[a];p0=nz(v-u*(v@u));pole=nz(W['chest']@(p0+V(SX[k]*o[3],o[4],0)))
            K,T,ov=ik2(S,T,la,lb,pole);q0=nz(np.cross(u,p0));q1=nz(np.cross(nz(T-S),pole));P[a]=S;W[a]=frame(nz(K-S),q1)@frame(nz(v),q0).T;P[f]=K;W[f]=frame(nz(T-K),q1)@frame(nz(J[h]-J[f]),q0).T;P[h]=T;W[h]=W[f]@E(o[5],0,0)
            if ov>.004:s.warn['팔'+k]=max(s.warn.get('팔'+k,0),ov)
            f=c['l'+k];th,si,ft=['%s%s'%(b,k) for b in ('th','si','ft')];S=P['hips']+W['hips']@(J[th]-J['hips']);tip=s.R.T[ft]+f[:3]*m;Rf=Ry(f[4]*SX[k])@Rx(f[3])
            # 발끝(+)을 축으로 뒤꿈치를 들거나, 뒤꿈치를 축으로 발끝(-)을 든다
            if f[3]<0:hl=J[ft]*V(1,0,1)-V(0,0,.09);A=hl+f[:3]*m+Rf@(J[ft]-hl)
            else:A=tip+Rf@(J[ft]-s.R.T[ft])
            a,b=np.linalg.norm(J[si]-J[th]),np.linalg.norm(J[ft]-J[si]);u=nz(J[ft]-J[th]);v=J[si]-J[th];p0=nz(v-u*(v@u));pole=nz(p0*.4+(W['hips']@p0)*.6+V(SX[k]*f[5],0,.2));K,T,ov=ik2(S,A,a,b,pole)
            if ov>.004:s.warn['발'+k]=max(s.warn.get('발'+k,0),ov)
            q0=nz(np.cross(u,p0));q1=nz(np.cross(nz(T-S),pole));P[th]=S;W[th]=frame(nz(K-S),q1)@frame(nz(v),q0).T;P[si]=K;W[si]=frame(nz(T-K),q1)@frame(nz(J[ft]-J[si]),q0).T;P[ft]=T;W[ft]=Rf
        s.P,s.W=P,W;return P,W
    def drive(s,c):
        """옷자락이 가고 싶어 하는 각도: 몸이 기울면 아래로 늘어지고 넓적다리가 밀어낸다"""
        P,W=s.solve(c);o={'pack':c['pak'].copy()};lie=float(smooth(np.clip((abs(c['hipR'][2])+abs(c['hipR'][0])-35)/35,0,1)))
        for n in CH:
            if n=='cp1':continue
            g=W['hips'].T@V(0,-1,0);px=math.degrees(math.atan2(g[2],-g[1]));pz=math.degrees(math.atan2(g[0],-g[1]));k=.75*(1-lie);o[n]=[float(np.clip(-px*k,-60,60)),float(np.clip(pz*k,-45,45))]
        t=[]
        for k in 'RL':d=W['hips'].T@(P['si'+k]-P['th'+k]);t.append(math.degrees(math.atan2(d[2],-d[1])))
        o['skF'][0]=min(o['skF'][0],-max(0,max(t)-37)*.62);o['cp0'][0]=max(o['cp0'][0]*.6+c['cp'][0],max(0,25-min(t))*.30);o['cp1']=[c['cp'][1],o['cp0'][1]*.5];return o
KEYS=('hip','hipR','spi','che','hed','pak','cp','aR','aL','lR','lL')
full=lambda k,v:(lambda v:np.r_[v,np.zeros(6-len(v))] if k[0] in 'al' and len(k)==2 else (np.r_[v,np.zeros(3-len(v))]))(np.atleast_1d(np.array(v,float)))
# 선 자세: 원화처럼 두 발을 앞뒤로 넓게 벌리고 무릎을 굽힌다
ST=dict(lR=V(.055,0,-.165,8,10,.3),lL=V(.055,0,.135,0,10,.3))
BASE={k:np.zeros(6 if k in ('aR','aL','lR','lL') else 3) for k in KEYS};BASE.update({k:v.copy() for k,v in ST.items()});BASE['hip']=V(0,-.045,-.01)
# 원화 앞모습: 머리는 한쪽으로 기울이고, 오른팔은 몸 앞으로 휘어 내려와 주먹이 무릎 앞에 온다(앞에서 봐도 굽힌 팔로 읽히게)
AR0=V(-.085,.035,.150,.55,.10,-12);AL0=V(.050,.020,.010,.30,.0,0);HD0=V(2,20,-13);CH0=V(0,9,-3);BASE.update(aR=AR0.copy(),aL=AL0.copy(),hed=HD0.copy(),che=CH0.copy())
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:full(a,v) for a,v in k.items()});return o
def keyed(K):
    K=[(t,{a:full(a,v) for a,v in d.items()}) for t,d in K];T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS};return lambda t:{k:(track(v,t) if v else BASE[k].copy()) for k,v in T.items()}
H0=BASE['hip']
IT=3.
def idle(t):
    """무거운 짐을 지고 헐떡인다. 짐이 좌우로 천천히 기우뚱하고 고개를 두리번거린다"""
    p=t/IT;o=mk();o['hip']=H0+V(.014*S_(p),-.010+.012*S_(2*p,.1),0);o['hipR']=V(1.2*S_(2*p,.2),1.5*S_(p,.1),1.6*S_(p,.05));o['spi']=V(1.8*S_(2*p,.18),0,0);o['che']=CH0+V(2.2*S_(2*p,.24),0,-1.*S_(p,.1));o['hed']=HD0+V(2.5*S_(2*p,.42),9*S_(p,.15),3*S_(p,.3));o['pak']=V(1.5*S_(2*p,.40),0,3.2*S_(p,.22))
    for k,h in (('R',0),('L',.08)):o['a'+k]=BASE['a'+k]+V(.008*S_(p,h),.014*S_(2*p,.3+h),.014*S_(p,.2+h),0,0,0)
    o['cp']=V(3*S_(p,.3),3*S_(p,.45),0);return o
WT=1.12;DUTY=.60;AM=.185
def step(p,k):
    p%=1.;am=AM
    if p<DUTY:u=p/DUTY;return V(.02,0,am-2*am*u,30*float(smooth((u-.62)/.38))-14*float(1-smooth(u/.16)),8,.25)
    u=(p-DUTY)/(1-DUTY);return V(.02+.02*math.sin(math.pi*u),.105*math.sin(math.pi*u**.9),-am+2*am*float(smooth(u)),float(np.interp(u,[0,.25,.6,1],[30,34,2,-14])),8,.25)
def walk(t):
    """짐 무게로 좌우로 크게 기우뚱하며 터벅터벅"""
    p=t/WT;o=mk();o['lR']=step(p,'R');o['lL']=step(p+.5,'L');b=p+.30
    o['hip']=H0+V(-.036*S_(p,-.05),-.012+.020*S_(2*p,.02),.010*S_(2*p,.2));o['hipR']=V(2+1.5*S_(2*p,.1),-7*C_(p),4.5*S_(p,-.05));o['spi']=V(1.5*S_(2*p,.18),4*C_(p),-1.5*S_(p));o['che']=CH0*.6+V(2*S_(2*p,.25),6*C_(p),-2.5*S_(p,.05));o['hed']=HD0*.8+V(-3+3*S_(2*p,.4),-5*C_(p,.03),-2*S_(p,.1));o['pak']=V(3.2*S_(2*p,.40),0,7.5*S_(p,.12))
    for k,s in (('R',1),('L',-1)):o['a'+k]=BASE['a'+k]*.75+V(.0,.022+.022*S_(2*p,.3),-.115*s*C_(p,.03),0,0,-10)
    o['cp']=V(7+6*S_(2*p,.35),6+7*S_(2*p,.5),0);return o
AT=1.;HIT=.5
ATK=keyed([(0,mk()),
 (.12,dict(hip=H0+V(-.02,-.030,-.03),hipR=V(0,6.0,-2),che=V(3,4.0,0),pak=V(3,0,2),hed=V(-3,-4.0,0))),
 (.33,dict(hip=V(-.03,-.085,-.165),hipR=V(-9,20.0,-3),spi=V(-4,8.0,0),che=V(-7,14.0,-2),hed=V(6,-28.0,0),pak=V(-9,0,3),cp=V(-6,-4,0),aL=V(.06,.10,-.20,.5,-.2,-10),aR=V(-.03,.14,.13,.2,-.2,0),lL=V(.05,.0,.135,0,10,.3),lR=ST['lR'])),
 (.40,dict(hip=V(-.03,-.090,-.165),hipR=V(-9,21.0,-3),spi=V(-4,8.0,0),che=V(-7,15.0,-2),hed=V(6,-28.0,0),pak=V(-9,0,3),aL=V(.06,.10,-.21,.5,-.2,-10),aR=V(-.03,.14,.13,.2,-.2,0),lL=V(.05,.09,.20,-8,10,.3))),
 (HIT,dict(hip=V(.01,-.205,.330),hipR=V(15,-9,2),spi=V(5,-5,0),che=V(5,-9,1),hed=V(-27,18,0),pak=V(17,0,-2),cp=V(32,16,0),aL=V(-.055,.50,.520,.3,-.1,0),aR=V(.05,.06,-.10,.5,.2,-20),lL=V(.05,.0,.52,0,10,.3),lR=V(.055,0,-.165,46,10,.2))),
 (.57,dict(hip=V(.01,-.215,.360),hipR=V(17,-10,2),spi=V(5,-6,0),che=V(6,-10,1),hed=V(-29,20,0),pak=V(23,0,-2),cp=V(38,22,0),aL=V(-.055,.49,.525,.3,-.1,0),aR=V(.05,.06,-.12,.5,.2,-20),lL=V(.05,.0,.52,0,10,.3),lR=V(.055,0,-.165,50,10,.2))),
 (.72,dict(hip=V(.0,-.125,.215),hipR=V(9,-9.0,1),spi=V(2,-4.0,0),che=V(5,-8.0,1),hed=V(-12,14.0,0),pak=V(-4,0,2),cp=V(14,8,0),aL=V(-.04,.12,.20,.2,0,0),aR=V(.02,.03,-.05,.2,0,-8),lL=V(.05,.0,.52,0,10,.3),lR=V(.055,0,-.165,38,10,.2))),
 (.86,dict(hip=V(0,-.070,.035),hipR=V(1,-1.0,0),spi=V(0,-0.0,0),che=V(0,-0.0,0),hed=V(0,-0.0,0),pak=V(-3,0,-1),cp=V(-2,-2,0),lL=V(.055,.07,.25,6,10,.3),lR=V(.055,0,-.165,16,10,.3))),
 (.95,dict(lL=ST['lL'],lR=ST['lR'])),(AT,mk())])
HT=.44
HITK=keyed([(0,mk()),
 (.06,dict(hip=H0+V(.02,-.015,-.075),hipR=V(-9,8,3),spi=V(-6,4,0),che=V(-9,6,3),hed=V(-14,10,4),pak=V(-11,0,-6),cp=V(16,10,0),aR=V(.05,.07,.10,.3,0,0),aL=V(.05,.07,.10,.3,0,0))),
 (.15,dict(hip=H0+V(.02,-.045,-.070),hipR=V(-5,6,3),spi=V(-2,3,0),che=V(-2,4,2),hed=V(7,6,2),pak=V(9,0,5),cp=V(-6,-4,0),aR=V(.03,.02,.05,.2,0,0),aL=V(.03,.02,.05,.2,0,0))),
 (.29,dict(hip=H0+V(.004,-.022,-.018),hipR=V(1.5,1,0),spi=V(1,0,0),che=V(2,0,0),hed=V(1,0,0),pak=V(-3,0,-2),cp=V(2,2,0))),(HT,mk())])
DT=1.6
DTH=keyed([(0,mk()),
 (.12,dict(hip=H0+V(.02,-.01,-.08),hipR=V(-9,6,4),spi=V(-6,3,0),che=V(-9,5,3),hed=V(-14,8,4),pak=V(-10,0,-6),cp=V(14,8,0),aR=V(.07,.10,.12,.3,0,0),aL=V(.07,.10,.12,.3,0,0))),
 (.34,dict(hip=V(-.01,-.150,.01),hipR=V(4,2,-5),spi=V(3,0,-2),che=V(6,0,-3),hed=V(10,-4,-4),pak=V(7,0,-6),cp=V(-4,-2,0),aR=V(.03,.05,.05,.2,0,0),aL=V(.04,.06,.05,.2,0,0),lR=V(.055,0,-.165,20,10,.3),lL=V(.055,0,.135,0,10,.3))),
 # 무릎을 꿇고, 짐에 눌려 앞으로 엎어진다. 등의 짐이 위로 와서 청록 병이 보인 채 눕는다
 (.56,dict(hip=V(.0,-.330,.06),hipR=V(14,4,-6),spi=V(6,0,-3),che=V(6,2,-3),hed=V(0,-10,-4),pak=V(2,0,-6),aR=V(.04,.05,.16,.3,0,0),aL=V(.06,.08,.14,.3,0,0),lR=V(.06,.02,-.33,66,12,.4),lL=V(.06,.02,-.10,50,12,.4))),
 (.80,dict(hip=V(.01,-.455,.14),hipR=V(26,8,-10),spi=V(10,2,-3),che=V(8,4,-4),hed=V(-20,-30,-6),pak=V(8,0,-3),cp=V(16,8,0),aR=V(.10,.18,.20,.3,0,0),aL=V(.08,.20,.18,.3,0,0),lR=V(.07,.08,-.50,80,12,.4),lL=V(.07,.08,-.40,78,12,.4))),
 (.90,dict(hip=V(.01,-.450,.15),hipR=V(23,8,-9),pak=V(-3,0,-4),cp=V(-3,-2,0))),
 (1.05,dict(hip=V(.01,-.460,.15),hipR=V(27,8,-10),spi=V(10,2,-3),che=V(9,4,-4),hed=V(-20,-34,-8),pak=V(4,0,-4),cp=V(5,3,0),aR=V(.10,.18,.20,.3,0,0),aL=V(.08,.20,.18,.3,0,0),lR=V(.07,.08,-.50,80,12,.4),lL=V(.07,.08,-.40,78,12,.4))),
 (DT,dict(hip=V(.01,-.460,.15),hipR=V(27,8,-10),spi=V(10,2,-3),che=V(9,4,-4),hed=V(-20,-36,-9),pak=V(4,0,-4),cp=V(5,3,0),aR=V(.10,.18,.20,.3,0,0),aL=V(.08,.20,.18,.3,0,0),lR=V(.07,.08,-.50,80,12,.4),lL=V(.07,.08,-.40,78,12,.4)))])
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',ATK,AT,False),('Hit',HITK,HT,False),('Death',DTH,DT,False)]
LOG={};LIFT={}
def bake(B,fn,dur,loop,name='',fps=30,ov=4):
    N=int(round(dur*fps))+1;Mn=(N-1)*ov+1;ts=np.linspace(0,dur,Mn);dt=dur/(Mn-1);C=[fn(t) for t in ts];D=[B.drive(c) for c in C];Y={}
    for n,f,z in (('pack',3.4,.42),('skF',3.0,.45),('skR',2.8,.45),('skL',2.8,.45),('cp0',2.4,.42),('cp1',2.0,.40)):
        a=np.array([d[n] for d in D],float);y=spring(a[:-1] if loop else a,dt,f,z,0,loop);y=np.vstack([y,y[:1]]) if loop else y
        if not loop and name!='Death':k=smooth((ts-(dur-.14))/.14)[:,None];y=y*(1-k)+a*k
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
def author(R,verbose=True):
    B=Body(R);out={};z={k:np.zeros_like(v) for k,v in BASE.items()};P,W=B.solve(z);print('뼈대 오차',max((round(float(np.linalg.norm(P[n]-R.J[n])),4),n) for n in P),max((round(float(np.degrees(np.arccos(np.clip((np.trace(W[n])-1)/2,-1,1)))),2),n) for n in W))
    for n,f,d,lp in CLIP:
        B.warn={};c,P,W=bake(B,f,d,lp,n);out[n]=c;LOG[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
        if verbose:print(n.ljust(7),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',{a:round(float(v),3) for a,v in B.warn.items()},'| 옮김',[b for b,(t,_) in c[1].items() if t is not None])
    return out
