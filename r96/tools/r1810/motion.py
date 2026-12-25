"""R1810 피로 꿰맨 전령 동작. 앞 +Z. 몸은 조종값, 치마·소맷부리·곁머리 둘은 용수철로 늦게 따라온다"""
from mo import *
V=lambda *a:np.array(a,float)
I3=np.eye(3)
CH=[(['sk%d0'%i,'sk%d1'%i],'hips',2.6,.32,34,46) for i in range(6)]+[(['cfL'],'foreL',3.2,.35,26,0),(['cfR'],'foreR',3.2,.35,26,0),(['hdL'],'chest',3.4,.36,42,0),(['hdR'],'chest',3.0,.34,42,0)]
class Body:
    def __init__(s,R):
        s.R=R;s.J=R.J;ln=lambda a,b:np.linalg.norm(R.J[b]-R.J[a]);s.L={k:(ln('arm'+k,'fore'+k),ln('fore'+k,'hand'+k)) for k in 'RL'};s.G={k:(ln('thigh'+k,'shin'+k),ln('shin'+k,'foot'+k)) for k in 'RL'};s.warn={}
        J=R.J;s.cx={}
    def solve(s,c):
        J=s.J;W={'root':I3};P={'root':J['root'].copy()}
        def fk(n,Rl=I3,Rw=None,p=None):
            pa=s.R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=(W[pa]@Rl) if Rw is None else Rw
        fk('hips',Rw=E(*c['hipR']),p=J['hips']+c['hip']);q=c['spn'];fk('spine',E(*(q*.45)));fk('chest',E(*(q*.55)));hw=E(*c['look']);fk('neck',Rw=slerp(W['chest'],hw,.45));fk('head',Rw=hw)
        for sd,tg,pole,hr,kc in (('R',c['wR'],c['elR'],c['hR'],.22),('L',c['wL'],c['elL'],c['hL'],.30)):
            n='clav'+sd;fk(n);r0=nz(J['hand'+sd]-J['arm'+sd]);sh=P[n]+W[n]@(J['arm'+sd]-J[n]);Rl=powr(fromto(r0,nz(W['chest'].T@(tg-sh))),kc,28);W[n]=W['chest']@Rl
            k=float(c['st'][0]) if sd=='L' else 1.;a,b=s.L[sd][0]*k,s.L[sd][1]*k;S_=P[n]+W[n]@(J['arm'+sd]-J[n]);E_,W_,ov=ik2(S_,tg,a,b,pole)
            if ov>.004:s.warn['팔'+sd]=max(s.warn.get('팔'+sd,0),ov)
            u,f=nz(E_-S_),nz(W_-E_);v=nz(W_-S_);bp=nz(np.cross(v,pole));u0=nz(J['fore'+sd]-J['arm'+sd]);f0=nz(J['hand'+sd]-J['fore'+sd]);p0=nz(np.cross(u0+f0,V(0,0,-1)))
            P['arm'+sd]=S_;W['arm'+sd]=frame(u,bp)@frame(u0,p0).T;P['fore'+sd]=E_;Rf=frame(f,bp)@frame(f0,p0).T;W['fore'+sd]=Rf;P['hand'+sd]=W_;W['hand'+sd]=Rf@E(*hr)
        for sd,k in (('L',c['cl']),('R',c['cr'])):   # 손가락 묶음: 손바닥 쪽으로 굽힌다
            hd=J['fg'+sd+'0']-J['hand'+sd];ax=nz(np.cross(nz(hd),V(-1 if sd=='L' else 1,0,-.1)));fk('fg'+sd+'0',rotv(ax,k[0]));fk('fg'+sd+'1',rotv(ax,k[1]))
        for sd,q in (('L',1),('R',-1)):
            x,z,yaw,roll,lift=c['f'+sd];an=J['foot'+sd];Rf=Ry(yaw);g=V(x,lift,z);A0=V(0,an[1],0);B0=V(0,.012,.105);H0=V(0,0,-.10)
            piv=B0 if roll>=0 else H0;ank=g+Rf@(piv+Rx(roll)@(A0-piv));hp=P['hips']+W['hips']@(J['thigh'+sd]-J['hips']);pd=Ry(yaw*.6+q*c['kn'][0])@V(0,.1,1);K_,A_,ov=ik2(hp,ank,*s.G[sd],pd)
            if ov>.004:s.warn['다리'+sd]=max(s.warn.get('다리'+sd,0),ov)
            u=nz(K_-hp);v=nz(A_-K_);bp=nz(np.cross(nz(A_-hp),pd));p0=nz(np.cross(J['foot'+sd]-J['thigh'+sd],V(0,0,1)));P['thigh'+sd]=hp;W['thigh'+sd]=frame(u,bp)@frame(nz(J['shin'+sd]-J['thigh'+sd]),p0).T;P['shin'+sd]=K_;W['shin'+sd]=frame(v,bp)@frame(nz(J['foot'+sd]-J['shin'+sd]),p0).T;P['foot'+sd]=A_;W['foot'+sd]=Rf@Rx(roll);fk('toe'+sd,Rx(-min(roll,50)*.9 if roll>0 else 0))
        s.P,s.W=P,W;return P,W
def rotv(ax,a):
    from kit import rot
    return rot(ax,a*D2)
KEYS=('hip','hipR','spn','look','wR','elR','hR','wL','elL','hL','st','cl','cr','fL','fR','kn')
FL0,FR0=V(.125,.07,8,0,0),V(-.125,-.05,-12,0,0)
BASE=dict(hip=V(.0,-.018,-.005),hipR=V(2,-4,0),spn=V(7,2,0),look=V(13,2,2),wR=V(-.375,.850,.085),elR=V(-.9,.1,-.6),hR=V(-6,0,0),wL=V(.380,.845,.105),elL=V(.9,.1,-.6),hL=V(-6,0,0),st=V(1.,),cl=V(10,14),cr=V(12,16),fL=FL0,fR=FR0,kn=V(6,))
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:np.atleast_1d(np.array(v,float)) for a,v in k.items()});return o
def keyed(K):
    T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS}
    return lambda t:{k:(track(v,t) if v else BASE[k]) for k,v in T.items()}
def sgn(p,k=1.):return math.sin(2*math.pi*p)*k
def idle(t,T=2.8):
    """천천히 숨쉬며 고개를 가누지 못하고 흔든다"""
    p=t/T;b=sgn(p);b2=sgn(p-.12);b3=sgn(p-.24);o=mk();o['hip']=o['hip']+V(.010*sgn(p,.8),.006*b,0);o['spn']=o['spn']+V(2.2*b2,1.2*b3,1.4*b);o['look']=o['look']+V(3.*b3,3.5*sgn(p-.3),4.0*b2)
    for s,q in (('L',1),('R',-1)):o['w'+s]=o['w'+s]+V(.008*b3*q,.010*b2,.012*sgn(p-.2-.1*q));o['h'+s]=o['h'+s]+V(4*b3,0,2*b2)
    o['cl']=o['cl']+V(6*sgn(p-.25),8*sgn(p-.33));o['cr']=o['cr']+V(6*sgn(p-.45),8*sgn(p-.53));return o
WT=1.1
def foot(p,x,yaw,A=.27,lift=.10,sw=.40):
    p%=1.;s=1-sw
    if p<s:
        u=p/s;z=A-2*A*u;roll=-14*(1-smooth(u/.16)) if u<.16 else 34*smooth((u-.66)/.34);return V(x,z,yaw,roll,0)
    u=(p-s)/sw;z=-A+2*A*smooth(u);l=lift*math.sin(math.pi*u**.85)**1.2;roll=np.interp(u,[0,.25,.6,.85,1],[34,28,4,-12,-14]);return V(x,z,yaw,roll,l)
def walk(t):
    """앞으로 기운 채 휘청이며 걷고, 앞으로 나온 손이 더듬는다"""
    p=t/WT;c=lambda k=0.:math.cos(2*math.pi*(p-k));o=mk();o['fL']=foot(p,.095,5);o['fR']=foot(p+.5,-.095,-5);dn=math.cos(4*math.pi*(p-.10))
    o['hip']=V(.022*c(.28),-.052-.016*dn,.015);o['hipR']=V(6+1.5*dn,-9*c(),-3*c(.25));o['spn']=V(12-2*dn,11*c(.06),-3*c(.10));o['look']=V(16+3*math.cos(4*math.pi*(p-.2)),4*c(.15),5*c(.2))
    o['wL']=V(.375+.02*c(.2),.87-.07*c(.10),.17-.28*c(.05));o['wR']=V(-.375+.02*c(.2),.87+.07*c(.10),.17+.28*c(.05));o['hL']=V(-10+16*c(.2),0,0);o['hR']=V(-10-16*c(.2),0,0);o['cl']=V(12+10*c(.3),16+12*c(.36));o['cr']=V(12-10*c(.3),16-12*c(.36));return o
AT=1.10;HIT=.50
ATK=[(0,mk()),
 (.10,dict(hip=V(0,-.05,-.02),spn=V(10,8,0),look=V(18,0,0),wL=V(.36,.88,.06),wR=V(-.36,.86,.0))),
 (.33,dict(hip=V(-.01,-.075,-.13),hipR=V(-4,16,-2),spn=V(-8,22,-3),look=V(6,-8,-6),wL=V(.44,1.30,-.12),elL=V(.8,.3,-.6),hL=V(30,0,0),cl=V(-14,-6),wR=V(-.46,.98,.16),elR=V(-.8,0,-.6),hR=V(-10,0,0),cr=V(20,24),fL=V(.110,.02,8,0,0),fR=V(-.125,-.14,-18,0,0))),
 (.39,dict(hip=V(-.01,-.080,-.12),spn=V(-9,24,-3),wL=V(.45,1.31,-.14),fL=V(.110,.14,8,-8,.06))),
 (.46,dict(wL=V(.42,1.18,.40),elL=V(.8,.3,-.4),hL=V(4,0,0),cl=V(-10,-4))),
 (HIT*AT,dict(hip=V(.015,-.215,.185),hipR=V(24,-18,2),spn=V(34,-14,2),look=V(10,4,0),wL=V(.32,.80,.88),elL=V(.8,.1,-.2),hL=V(-30,0,0),cl=V(4,12),wR=V(-.52,.86,-.16),elR=V(-.7,.6,-.3),hR=V(16,0,0),cr=V(-6,4),fL=V(.110,.44,4,0,0),fR=V(-.120,-.34,-22,38,0))),
 (.64,dict(hip=V(.018,-.235,.215),hipR=V(26,-22,2),spn=V(37,-20,2),wL=V(.16,.72,.86),hL=V(-14,0,0),cl=V(34,40),wR=V(-.52,.83,-.15))),
 (.76,dict(hip=V(.016,-.220,.190),spn=V(35,-16,2),hipR=V(23,-18,2),look=V(12,2,0),fL=V(.110,.44,4,0,0),fR=V(-.120,-.34,-22,38,0))),
 (.94,dict(hip=V(.004,-.095,.050),hipR=V(9,-6,0),spn=V(16,-2,0),look=V(17,2,2),wL=V(.33,.80,.24),elL=V(.7,-.1,-.8),hL=V(-6,0,0),cl=V(18,22),wR=V(-.37,.84,.02),elR=V(-.7,-.1,-.8),hR=V(-4,0,0),fL=V(.120,.20,8,8,.045),fR=V(-.125,-.10,-14,0,0))),
 (1.03,dict(fL=FL0,fR=FR0)),(AT,mk())]
HT=.40
HITK=[(0,mk()),(.07,dict(hip=V(-.01,-.045,-.075),hipR=V(-7,-8,2),spn=V(-13,-8,3),look=V(-10,-8,10),wL=V(.42,.93,.16),wR=V(-.43,.91,.13),cl=V(-12,-6),cr=V(-12,-6),hL=V(10,0,0),hR=V(10,0,0),fR=V(-.125,-.07,-12,0,0),fL=V(.125,.0,8,0,0))),
 (.15,dict(hip=V(-.011,-.055,-.080),spn=V(-9,-9,4),look=V(2,-4,12),fL=FL0,fR=FR0)),(.28,dict(hip=V(0,-.040,-.025),hipR=V(5,-4,0),spn=V(13,2,0),look=V(22,4,-2),wL=V(.345,.805,.12),wR=V(-.34,.81,.10),cl=V(18,22),cr=V(18,22))),(HT,mk())]
DT=1.60
DTH=[(0,mk()),(.12,dict(hip=V(-.01,-.05,-.08),hipR=V(-8,-8,2),spn=V(-15,-6,4),look=V(-14,-6,12),wL=V(.45,1.0,.14),wR=V(-.46,.98,.10),cl=V(-14,-8),cr=V(-14,-8),fL=FL0,fR=FR0)),
 (.42,dict(hip=V(.01,-.26,-.02),hipR=V(8,-4,-2),spn=V(16,0,-3),look=V(26,2,8),wL=V(.38,.66,.24),wR=V(-.38,.68,.22),fR=V(-.13,-.10,-10,40,0),fL=V(.125,.06,8,20,0),kn=V(10,))),
 (.70,dict(hip=V(.01,-.50,-.10),hipR=V(12,-2,-3),spn=V(30,3,-5),look=V(44,4,12),wL=V(.36,.32,.40),elL=V(.9,.3,-.2),hL=V(-40,0,0),wR=V(-.34,.34,.38),elR=V(-.9,.3,-.2),hR=V(-40,0,0),fR=V(-.14,-.26,-8,58,0),fL=V(.135,-.12,8,56,0),kn=V(14,))),
 (.80,dict(hip=V(.01,-.485,-.095),spn=V(26,3,-5))),
 (1.14,dict(hip=V(.01,-.590,-.06),hipR=V(32,0,-4),spn=V(58,5,-6),look=V(86,6,14),wL=V(.38,.150,.50),wR=V(-.36,.155,.46),hL=V(-64,0,0),hR=V(-64,0,0),cl=V(4,4),cr=V(4,4),fR=V(-.15,-.36,-8,64,0),fL=V(.145,-.30,8,64,0))),
 (DT,dict(hip=V(.01,-.610,-.05),hipR=V(36,0,-4),spn=V(62,6,-7),look=V(92,5,18),wL=V(.40,.140,.52),wR=V(-.38,.145,.48),hL=V(-58,0,0),hR=V(-58,0,0),fR=V(-.15,-.37,-8,66,0),fL=V(.145,-.31,8,66,0)))]
def bake(B,fn,dur,loop,fps=30,ov=4):
    N=int(round(dur*fps))+1;M=(N-1)*ov+1;ts=np.linspace(0,dur,M);dt=dur/(M-1);Ps=[];Ws=[]
    for t in ts:P,W=B.solve(fn(t));Ps.append(P);Ws.append(W)
    J=B.J;T=B.R.T
    # 껍질: 몸의 움직임을 뒤늦게 따라오는 뻣뻣한 용수철. 첫 마디보다 끝 마디가 더 늦고 더 크게 흔들린다
    for bs,pa,f,z,l0,l1 in CH:
        rest=[nz(T[b]-J[b]) for b in bs];an=np.array([P[pa]+W[pa]@(T[bs[-1]]-J[pa]) for P,W in zip(Ps,Ws)]);vel=(np.roll(an[:-1],-1,0)-an[:-1])/dt if loop else np.gradient(an,dt,axis=0);vel=np.vstack([vel,vel[:1]]) if loop else vel
        def sp(x,f,z):y=spring(x[:-1] if loop else x,dt,f,z,0,loop);return np.vstack([y,y[:1]]) if loop else y
        prev=None
        for q,(b,r,lim) in enumerate(zip(bs,rest,(l0,l1))):
            up=.62 if b[:2]=='hd' else 0.;tg=np.array([nz(W[pa]@r*(1-up)+V(.12*(1 if b[-1]=='L' else -1),1,.05)*up-np.clip(vel[i],-3,3)*(.045+.05*q)) for i,W in enumerate(Ws)]);d=nz(sp(tg,f*(1 if q==0 else .75),z))
            for i,(P,W) in enumerate(zip(Ps,Ws)):p=B.R.P[b];P[b]=P[p]+W[p]@(J[b]-J[p]);base=W[p] if q else W[pa];W[b]=powr(fromto(base@r,d[i]),1.,lim)@base
    out={};S=range(0,M,ov)
    for n in B.R.order:
        if n=='root':continue
        pa=B.R.P[n];Q=[m2q(Ws[i][pa].T@Ws[i][n]) for i in S];Tr=np.array([Ws[i][pa].T@(Ps[i][n]-Ps[i][pa]) for i in S])
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        t0=J[n]-J[pa];mv=np.abs(Tr-t0).max()>1e-4;out[n]=(Tr if mv else None,np.array(Q))
    return (np.linspace(0,dur,N),out),[Ps[i] for i in S],[Ws[i] for i in S]
def author(R,verbose=True):
    B=Body(R);out={};B.log={}
    for n,f,d,lp in (('Idle',idle,2.8,True),('Walk',walk,WT,True),('Attack_Claw',keyed(ATK),AT,False),('Hit',keyed(HITK),HT,False),('Death',keyed(DTH),DT,False)):
        B.warn={};c,P,W=bake(B,f,d,lp);out[n]=c;B.log[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get);kf=int(np.argmin(np.abs((c[1][k][1][1:]*c[1][k][1][:-1]).sum(1))))
        if verbose:print(n.ljust(12),'한 칸 최대',k,round(qv[k]),"칸",kf,'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',{a:round(v,3) for a,v in B.warn.items()},'| 옮김',[b for b,(t,_) in c[1].items() if t is not None])
    return out
