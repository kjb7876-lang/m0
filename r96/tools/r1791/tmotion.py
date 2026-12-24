"""R1791 뿌리 추적자 동작. 앞 +Z, 오른팔 -X. 몸은 조종값, 팔다리는 IK, 이끼는 용수철로 늦게 따라온다.
공격은 1.0초이고 집게가 닿는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다)."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')))+'/r96/tools/r1590')
from mo import *
from kit import rot
V=lambda *a:np.array(a,float);I3=np.eye(3);rotv=lambda ax,a:rot(ax,a*D2)
CH=[('mR','spine',2.6,.10),('mL','spine',2.6,.10),('mT','hips',2.2,.13),('mB','chest',2.8,.08),('mF','head',3.0,.07)]
class Body:
    def __init__(s,R):
        s.R=R;s.J=J=R.J;ln=lambda a,b:np.linalg.norm(J[b]-J[a]);s.A={k:(ln('arm'+k,'fore'+k),ln('fore'+k,'hand'+k)) for k in 'RL'};s.G={k:(ln('thigh'+k,'shin'+k),ln('shin'+k,'foot'+k)) for k in 'RL'};s.warn={};s.cx={}
        for k in 'RL':
            d=[nz(R.T[f'claw{k}{i}']-J[f'claw{k}{i}']) for i in (0,1)];s.cx[k]=nz(np.cross(d[1],d[0]))
    def pole(s,a,b,c):
        J=s.J;u=nz(J[c]-J[a]);v=J[b]-J[a];return nz(v-u*(v@u))
    def limb(s,a,b,c,S,W_,pole,p0,ln,name):
        """두 마디 IK. 비틀림은 '굽는 쪽'(pole) 하나로만 정해서 뒤집히지 않는다. pole 이 p0 이면 정확히 선 자세"""
        J=s.J;E_,T_,ov=ik2(S,W_,*ln,pole)
        if ov>.004:s.warn[name]=max(s.warn.get(name,0),ov)
        n0=nz(np.cross(nz(J[c]-J[a]),p0));n=nz(np.cross(nz(T_-S),pole));return E_,T_,frame(nz(E_-S),n)@frame(nz(J[b]-J[a]),n0).T,frame(nz(T_-E_),n)@frame(nz(J[c]-J[b]),n0).T
    def solve(s,c):
        J=s.J;W={'root':I3};P={'root':J['root'].copy()}
        def fk(n,Rl=I3,Rw=None,p=None):
            pa=s.R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=(W[pa]@Rl) if Rw is None else Rw
        fk('hips',Rw=E(*c['hipR']),p=J['hips']+c['hip']);q=c['spn'];fk('spine',E(*(q*.4)));fk('chest',E(*(q*.6)));fk('head',Rw=slerp(W['chest'],E(*c['look']),.72));fk('jaw',Rx(float(c['jaw'][0])))
        for k in 'RL':
            S_=P['chest']+W['chest']@(J['arm'+k]-J['chest']);at=float(c['att'][0 if k=='R' else 1]);tg=c['w'+k]+(1-at)*(J['hand'+k]+(P['chest']-J['chest'])*float(c['fol'][0]))+at*(P['chest']+W['chest']@(J['hand'+k]-J['chest']));p0=s.pole('arm'+k,'fore'+k,'hand'+k)
            E_,T_,Wa,Wb=s.limb('arm'+k,'fore'+k,'hand'+k,S_,tg,nz(W['chest']@p0+c['e'+k]),p0,s.A[k],'팔'+k);P['arm'+k],W['arm'+k],P['fore'+k],W['fore'+k],P['hand'+k]=S_,Wa,E_,Wb,T_;W['hand'+k]=Wb@E(*c['h'+k])
            o=float(c['cl'][0 if k=='R' else 1]);fk(f'claw{k}0',rotv(s.cx[k],o));fk(f'claw{k}1',rotv(s.cx[k],-o*.8))
        for k in 'RL':
            x,z,yaw,roll,lift=c['f'+k];an=J['foot'+k];Rf=Ry(yaw);ball=V(0,-an[1]+.015,.27 if k=='R' else .30);heel=V(0,-an[1]+.01,-.05);piv=ball if roll>=0 else heel;ank=an+V(x,lift,z)+Rf@(piv-Rx(roll)@piv);P['thigh'+k]=P['hips']+W['hips']@(J['thigh'+k]-J['hips']+V(0,0,c['hz'][0 if k=='R' else 1]));p0=s.pole('thigh'+k,'shin'+k,'foot'+k)
            K_,A_,Wa,Wb=s.limb('thigh'+k,'shin'+k,'foot'+k,P['thigh'+k],ank,nz(Ry(yaw*.6)@p0),p0,s.G[k],'다리'+k);P['shin'+k],P['foot'+k]=K_,A_;W['thigh'+k],W['shin'+k],W['foot'+k]=Wa,Wb,Rf@Rx(roll)
        s.P,s.W=P,W;return P,W
KEYS=('hip','hipR','spn','look','jaw','wR','eR','hR','wL','eL','hL','cl','fR','fL','hz','fol','att')
BASE=dict(hip=V(0,0,0),hipR=V(0,0,0),spn=V(0,0,0),look=V(0,0,0),jaw=V(14,),wR=V(0,0,0),eR=V(0,0,0),hR=V(0,0,0),wL=V(0,0,0),eL=V(0,0,0),hL=V(0,0,0),cl=V(0,0),fR=V(0,0,0,0,0),fL=V(0,0,0,0,0),hz=V(0,0),fol=V(1.,),att=V(.4,.4))
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:np.atleast_1d(np.array(v,float)) for a,v in k.items()});return o
def keyed(K):
    T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS};return lambda t:{k:(track(v,t) if v else BASE[k]) for k,v in T.items()}
S_=lambda p,k=0.:math.sin(2*math.pi*(p-k));C_=lambda p,k=0.:math.cos(2*math.pi*(p-k))
IT=2.4
def idle(t):
    """낮게 웅크려 숨 쉬며 고개를 이쪽저쪽 돌려 냄새를 맡고, 집게를 딱딱 맞물린다"""
    p=t/IT;click=max(0,S_(2*p,.10))**6;o=mk();o['hip']=V(.012*S_(p,.1),-.012+.016*S_(p),.006*S_(p,.2));o['hipR']=V(1.4*S_(p,.05),2.0*S_(p,.1),1.2*S_(p,.3));o['spn']=V(-2.6*S_(p,.10),3.0*S_(p,.16),1.4*S_(p,.2));o['look']=V(2.5*S_(p,.22)+1.5*S_(2*p),9*S_(p,.20),3.0*S_(p,.34));o['jaw']=V(15+5*S_(2*p,.05),)
    o['wR']=V(-.012*S_(p,.2),.022*S_(p,.14),.020*S_(p,.25));o['wL']=V(.014*S_(p,.3),.026*S_(p,.24),.022*S_(p,.36));o['hR']=V(6*S_(p,.28),5*S_(p,.2),4*S_(p,.3));o['hL']=V(7*S_(p,.38),-5*S_(p,.3),4*S_(p,.4));o['cl']=V(9+5*S_(p,.3)-15*max(0,S_(2*p,.60))**6,9+5*S_(p,.45)-15*click);return o
FZ={};WT=.96;ZC=-.22;AM=.42;HZ0=-.12
def step(p,k,yaw,lift=.165,sw=.42):
    """p 0 = 발이 닿음. 디딘 동안 곧은 속도로 뒤로"""
    z0=ZC-FZ[k];p%=1.;s=1-sw
    if p<s:
        u=p/s;z=AM-2*AM*u;roll=-10*(1-smooth(u/.15)) if u<.15 else 34*smooth((u-.70)/.30);return V(0,z0+z,yaw,roll,0)
    u=(p-s)/sw;z=-AM+2*AM*smooth(u);return V(0,z0+z,yaw,float(np.interp(u,[0,.3,.65,.88,1],[34,26,0,-12,-10])),lift*math.sin(math.pi*u**.8)**1.1)
def walk(t):
    """무거운 몸을 좌우로 실으며 성큼성큼. 어깨는 골반과 반대로, 머리는 앞을 물고 버틴다"""
    p=t/WT;o=mk();o['fL']=step(p,'L',4);o['fR']=step(p+.5,'R',-4);dn=C_(2*p,.09)
    o['hz']=V(HZ0+.28-.14*C_(p),HZ0-.10+.14*C_(p));o['hip']=V(.040*C_(p,.27),-.004-.024*dn,.012*C_(2*p,.30));o['hipR']=V(1.5*dn,-9*C_(p,.02),-4.5*C_(p,.26));o['spn']=V(4-2.4*C_(2*p,.17),13*C_(p,.07),2.5*C_(p,.36));o['look']=V(3+3.0*C_(2*p,.27),2.5*C_(p,.12),-2.5*C_(p,.30));o['jaw']=V(15+4*C_(2*p,.30),)
    o['wR']=V(.0,.035*C_(2*p,.22)+.03,.105*C_(p,.10));o['wL']=V(.0,.03*C_(2*p,.24)+.03,-.085*C_(p,.12));o['hR']=V(-10*C_(p,.22),0,5*C_(2*p,.3));o['hL']=V(10*C_(p,.24),0,-5*C_(2*p,.3));o['cl']=V(8+8*C_(p,.3),8-8*C_(p,.3));return o
AT=1.0;HIT=.50
FL0,FR0=V(0,0,0,0,0),V(0,0,0,0,0);FL1=V(.03,.17,6,0,0)
ATK=[(0,mk()),
 (.09,dict(hip=V(0,-.040,.02),hipR=V(3,3,0),spn=V(5,4,0),look=V(6,0,0),wR=V(.0,-.02,.02),cl=V(4,6),fL=FL0,fR=FR0,jaw=V(12,))),
 (.32,dict(hip=V(-.030,-.020,-.110),hipR=V(-9,-10,-3),spn=V(-13,-13,-4),look=V(-8,8,-4),jaw=V(28,),wR=V(-.20,.86,-.06),eR=V(-.9,.1,-.3),hR=V(-46,0,-8),cl=V(38,14),wL=V(.05,.10,-.10),att=V(.0,.6),hL=V(-10,0,0),fL=V(0,0,0,10,.0),fR=FR0)),
 (.40,dict(hip=V(-.032,-.022,-.120),hipR=V(-10,-11,-3),spn=V(-15,-15,-5),wR=V(-.21,.91,-.10),hR=V(-52,0,-8),cl=V(44,14),fL=V(.01,.09,2,14,.085),jaw=V(32,))),
 (.45,dict(wR=V(-.20,.70,.40),eR=V(-.9,.3,-.1),hR=V(-20,0,-4),look=V(2,2,0))),
 (HIT,dict(hip=V(.020,-.070,-.065),hipR=V(3,14,2),spn=V(4,20,3),look=V(3,-4,2),jaw=V(10,),wR=V(-.09,.17,.88),eR=V(-.9,.2,-.1),hR=V(2,0,4),cl=V(22,4),wL=V(.06,.06,-.12),att=V(0,.7),hL=V(10,0,0),fL=FL1,fR=V(0,.0,0,24,0))),
 (.56,dict(hip=V(.022,-.082,-.055),hipR=V(4,15,2),spn=V(5,22,4),look=V(5,-4,2),jaw=V(6,),wR=V(-.07,.08,.89),hR=V(12,0,4),cl=V(-15,2),fL=FL1,fR=V(0,.0,0,28,0))),
 (.68,dict(hip=V(.020,-.074,-.045),hipR=V(4,12,2),spn=V(5,17,3),look=V(5,-3,1),jaw=V(8,),wR=V(-.07,.03,.72),eR=V(-.6,.1,-.1),hR=V(10,0,2),cl=V(-13,2),wL=V(.04,.05,-.08),fL=FL1,fR=V(0,.0,0,22,0))),
 (.84,dict(hip=V(.010,-.045,.045),hipR=V(3,3,-1),spn=V(4,4,1),look=V(4,0,0),jaw=V(10,),wR=V(.0,.03,.16),hR=V(-6,0,0),cl=V(10,8),wL=V(.0,.03,-.02),att=V(.3,.6),fL=V(.01,.13,2,8,.06),fR=FR0)),
 (.93,dict(fL=FL0,hip=V(.002,-.024,.012),cl=V(6,3))),
 (AT,mk())]
HT=.42
HITK=[(0,mk()),
 (.06,dict(hip=V(.02,-.035,-.085),hipR=V(-9,9,4),spn=V(-13,10,6),look=V(-20,13,8),jaw=V(24,),wR=V(-.09,.08,-.02),wL=V(.09,.08,-.06),att=V(.8,.9),cl=V(26,26),hR=V(-14,0,0),hL=V(-14,0,0),fL=FL0,fR=FR0)),
 (.14,dict(hip=V(.022,-.060,-.095),hipR=V(-7,10,4),spn=V(-9,11,6),look=V(-9,9,6),jaw=V(16,),fL=V(0,0,0,-4,0),fR=FR0)),
 (.28,dict(hip=V(.004,-.040,-.012),hipR=V(4,2,-1),spn=V(8,1,-1),look=V(8,-1,-1),jaw=V(10,),wR=V(.01,-.03,.03),wL=V(-.01,-.03,.0),att=V(.7,.8),cl=V(-4,-4),hR=V(5,0,0),hL=V(5,0,0),fL=FL0)),
 (HT,mk())]
DT=1.60
DTH=[(0,mk()),
 (.12,dict(hip=V(.02,.015,-.07),hipR=V(-10,6,4),spn=V(-13,9,6),look=V(-26,10,9),jaw=V(34,),wR=V(-.12,.30,.02),wL=V(.10,.24,-.05),att=V(.8,.9),cl=V(36,36),hR=V(-24,0,0),hL=V(-24,0,0),fL=FL0,fR=FR0)),
 (.24,dict(hip=V(.0,-.01,-.08),hipR=V(-12,2,-2),spn=V(-14,2,-2),look=V(-20,2,-4),jaw=V(38,),wR=V(-.14,.34,.05),wL=V(.12,.28,-.02))),
 (.46,dict(hip=V(-.03,-.120,.03),hipR=V(5,-6,-8),spn=V(10,-7,-6),look=V(16,-10,-10),jaw=V(14,),wR=V(-.10,-.10,.12),wL=V(.08,-.08,.06),att=V(.3,.4),cl=V(10,12),hR=V(0,0,0),hL=V(0,0,0),fL=V(.05,.06,10,0,0),fR=V(-.04,.02,-10,14,0))),
 (.72,dict(hip=V(-.035,-.222,.07),hipR=V(6,-8,-11),spn=V(11,-8,-8),look=V(22,-12,-16),jaw=V(24,),wR=V(-.20,-.20,.20),wL=V(.12,-.21,.08),att=V(0.,0.),cl=V(26,24),hR=V(-40,0,0),hL=V(-34,0,0),fL=V(.12,.12,28,0,0),fR=V(-.10,.08,-26,0,0),fol=V(.5,))),
 (.86,dict(hip=V(-.035,-.196,.066),hipR=V(4,-8,-10),spn=V(7,-8,-7),look=V(14,-12,-15),wL=V(.12,-.18,.08))),
 (1.12,dict(hip=V(-.038,-.228,.072),hipR=V(5,-8,-13),spn=V(13,-8,-10),look=V(27,-14,-21),jaw=V(12,),wR=V(-.21,-.23,.21),wL=V(.13,-.235,.09),cl=V(6,4),hR=V(-46,0,0),hL=V(-40,0,0))),
 (DT,dict(hip=V(-.038,-.232,.072),hipR=V(5,-8,-13),spn=V(14,-8,-10),look=V(30,-14,-23),jaw=V(15,),wR=V(-.21,-.235,.21),wL=V(.13,-.24,.09),att=V(0.,0.),cl=V(12,10),hR=V(-46,0,0),hL=V(-40,0,0),fL=V(.12,.12,28,0,0),fR=V(-.10,.08,-26,0,0),fol=V(.5,)))]
def bake(B,fn,dur,loop,fps=30,ov=4):
    N=int(round(dur*fps))+1;M=(N-1)*ov+1;ts=np.linspace(0,dur,M);dt=dur/(M-1);Ps=[];Ws=[]
    for t in ts:P,W=B.solve(fn(t));Ps.append(P);Ws.append(W)
    J=B.J;T=B.R.T
    def sp(x,f,z):y=spring(x[:-1] if loop else x,dt,f,z,0,loop);return np.vstack([y,y[:1]]) if loop else y
    for ci,(m,pa,f,k) in enumerate(CH):
        bs=(m+'0',m+'1');an=np.array([P[pa]+W[pa]@(T[bs[1]]-J[pa]) for P,W in zip(Ps,Ws)])
        vel=(np.roll(an[:-1],-1,0)-an[:-1])/dt if loop else np.gradient(an,dt,axis=0);vel=np.vstack([vel,vel[:1]]) if loop else vel;rest=[nz(T[b]-J[b]) for b in bs]
        br=np.array([[math.sin(2*math.pi*(t/dur*(2 if dur>2 else 1)-ci*.21)),math.cos(2*math.pi*(t/dur*(2 if dur>2 else 1)-ci*.21)),0] for t in ts])*(.035 if loop else 0)
        tg=[np.array([nz(W[pa]@r*.8+r*.2-np.clip(v,-2.5,2.5)*k+b) for W,v,b in zip(Ws,vel,br)]) for r in rest];d0=nz(sp(tg[0],f,.50));d1=nz(sp(nz(d0*.35+tg[1]*.65),f*.85,.42))
        for i,(P,W) in enumerate(zip(Ps,Ws)):
            for b,d,r,mx in zip(bs,(d0[i],d1[i]),rest,(16,24)):p=B.R.P[b];P[b]=P[p]+W[p]@(J[b]-J[p]);W[b]=powr(fromto(W[pa]@r,d),1.,mx)@W[pa]
    out={};S=range(0,M,ov)
    for n in B.R.order:
        if n=='root':out[n]=(None,np.tile(V(0,0,0,1),(N,1)));continue
        pa=B.R.P[n];Q=[m2q(Ws[i][pa].T@Ws[i][n]) for i in S];Tr=np.array([Ws[i][pa].T@(Ps[i][n]-Ps[i][pa]) for i in S])
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        out[n]=(Tr if np.abs(Tr-(J[n]-J[pa])).max()>1e-4 else None,np.array(Q))
    return (np.linspace(0,dur,N),out),[Ps[i] for i in S],[Ws[i] for i in S]
LOG={}
def author(R,verbose=True):
    B=Body(R);out={};FZ.update({k:R.J['foot'+k][2] for k in 'RL'});P,W=B.solve(mk());print('선 자세 오차',max((round(float(np.linalg.norm(P[n]-R.J[n])),4),n) for n in P),max((round(float(np.degrees(np.arccos(np.clip((np.trace(W[n])-1)/2,-1,1)))),2),n) for n in W))
    for n,f,d,lp in (('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',keyed(ATK),AT,False),('Hit',keyed(HITK),HT,False),('Death',keyed(DTH),DT,False)):
        B.warn={};c,P,W=bake(B,f,d,lp);out[n]=c;qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
        LOG[n]=(P,W)
        if verbose:print(n.ljust(7),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',{a:round(v,3) for a,v in B.warn.items()},'| 옮김',[b for b,(t,_) in c[1].items() if t is not None],'| 집게R',P[len(P)//2]['handR'].round(2).tolist())
    return out
