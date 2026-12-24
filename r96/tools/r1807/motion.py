"""R1807 침식 근위 동작. 앞 +Z, 채찍 팔 +X(파일을 쓸 때 거울). 몸은 조종값, 어깨 껍질과 등 껍질은 용수철로 늦게 따라온다"""
from mo import *
V=lambda *a:np.array(a,float)
I3=np.eye(3)
CH=[(['cwA0','cwA1'],'chest',4.2,.30,9,20),(['cwB0','cwB1'],'chest',4.8,.32,8,18),(['bk00'],'chest',3.6,.35,16,0),(['bk10'],'hips',3.4,.35,18,0)]
class Body:
    def __init__(s,R):
        s.R=R;s.J=R.J;ln=lambda a,b:np.linalg.norm(R.J[b]-R.J[a]);s.L={k:(ln('arm'+k,'fore'+k),ln('fore'+k,'hand'+k)) for k in 'RL'};s.G={k:(ln('thigh'+k,'shin'+k),ln('shin'+k,'foot'+k)) for k in 'RL'};s.warn={}
        J=R.J;s.cx={}
        cen=np.mean([J['f'+f+'0'] for f in 'abcde'],0)
        for f in 'abcde':
            o=J['f'+f+'0']-cen;o[1]=0;o=nz(o)
            if f!='e':o=nz(o*.45+V(0,0,1)*.9)          # 네 손가락은 손바닥(뒤)으로 굽고 e는 마주 온다
            s.cx[f]=nz(np.cross(V(0,-1,0),-o))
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
        for i,f in enumerate('abcde'):
            g=c['cl'];k=g[0]+g[1]*math.sin(1.3*i);fk('f'+f+'0',rotv(s.cx[f],k*(1 if f!='e' else .8)));fk('f'+f+'1',rotv(s.cx[f],max(-18,g[2]+.4*g[1]*math.cos(i))));fk('f'+f+'2',rotv(s.cx[f],max(-14,.7*g[2]-.3*g[0])))
        for sd,q in (('L',1),('R',-1)):
            x,z,yaw,roll,lift=c['f'+sd];an=J['foot'+sd];Rf=Ry(yaw);g=V(x,lift,z);A0=V(0,an[1],0);B0=V(0,.012,.105);H0=V(0,0,-.10)
            piv=B0 if roll>=0 else H0;ank=g+Rf@(piv+Rx(roll)@(A0-piv));hp=P['hips']+W['hips']@(J['thigh'+sd]-J['hips']);pd=Ry(yaw*.6+q*c['kn'][0])@V(0,.1,1);K_,A_,ov=ik2(hp,ank,*s.G[sd],pd)
            if ov>.004:s.warn['다리'+sd]=max(s.warn.get('다리'+sd,0),ov)
            u=nz(K_-hp);v=nz(A_-K_);bp=nz(np.cross(nz(A_-hp),pd));p0=nz(np.cross(J['foot'+sd]-J['thigh'+sd],V(0,0,1)));P['thigh'+sd]=hp;W['thigh'+sd]=frame(u,bp)@frame(nz(J['shin'+sd]-J['thigh'+sd]),p0).T;P['shin'+sd]=K_;W['shin'+sd]=frame(v,bp)@frame(nz(J['foot'+sd]-J['shin'+sd]),p0).T;P['foot'+sd]=A_;W['foot'+sd]=Rf@Rx(roll);fk('toe'+sd,Rx(-min(roll,50)*.9 if roll>0 else 0))
        s.P,s.W=P,W;return P,W
def rotv(ax,a):
    from kit import rot
    return rot(ax,a*D2)
KEYS=('hip','hipR','spn','look','wR','elR','hR','wL','elL','hL','st','cl','fL','fR','kn')
FL0,FR0=V(.270,.40,10,0,0),V(-.265,-.385,-26,20,0)
BASE=dict(hip=V(.0,-.165,.01),hipR=V(5,-8,-1),spn=V(13,3,-2),look=V(-9,4,2),wR=V(-.42,.90,.34),elR=V(-.8,-.1,-.7),hR=V(-8,0,0),wL=V(.42,.94,.74),elL=V(.8,-.5,-.3),hL=V(-10,0,0),st=V(1.,),cl=V(4,4,6),fL=FL0,fR=FR0,kn=V(10,))
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:np.atleast_1d(np.array(v,float)) for a,v in k.items()});return o
def keyed(K):
    """[(시각,{바뀌는 값})] 값마다 적힌 시각끼리만 잇는다"""
    T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS}
    return lambda t:{k:(track(v,t) if v else BASE[k]) for k,v in T.items()}
def sgn(p,k=1.):return math.sin(2*math.pi*p)*k
def idle(t,T=2.4):
    p=t/T;b=sgn(p);b2=sgn(p-.12);b3=sgn(p-.22);o=mk();o['hip']=o['hip']+V(.006*sgn(p,.8),.009*b,0);o['spn']=o['spn']+V(-2.0*b2,.8*b3,.7*b);o['look']=o['look']+V(1.6*b3,2.2*sgn(p-.3),1.0*b2);o['wL']=o['wL']+V(.008*b3,.018*b2,.016*b3);o['hL']=o['hL']+V(3*b3,0,1.5*b2);o['cl']=o['cl']+V(5*sgn(p-.25),2*b3,6*sgn(p-.33));o['wR']=o['wR']+V(-.005*b2,.010*b2,.008*b3);o['hR']=o['hR']+V(3*b3,0,0);return o
WT=1.0
def foot(p,x,yaw,A=.36,lift=.13,sw=.40):
    """p 0 = 발이 닿음. 딛는 동안 곧게 뒤로, 드는 동안 앞으로"""
    p%=1.;s=1-sw
    if p<s:
        u=p/s;z=A-2*A*u;roll=-7*(1-smooth(u/.16)) if u<.16 else 26*smooth((u-.72)/.28);return V(x,z,yaw,roll,0)
    u=(p-s)/sw;z=-A+2*A*smooth(u);l=lift*math.sin(math.pi*u**.85)**1.2;roll=np.interp(u,[0,.25,.6,.85,1],[26,20,4,-6,-7]);return V(x,z,yaw,roll,l)
def walk(t):
    """앞으로 깊이 숙이고 채찍 팔을 앞에 늘어뜨린 채 성큼 내딛는 걸음"""
    p=t/WT;c=lambda k=0.:math.cos(2*math.pi*(p-k));o=mk();o['fL']=foot(p,.225,8);o['fR']=foot(p+.5,-.220,-10);dn=math.cos(4*math.pi*(p-.10))
    o['hip']=V(.032*c(.28),-.155-.026*dn-.010*c(.1),.02);o['hipR']=V(7+2*dn,-11*c(),-2.5*c(.25));o['spn']=V(17-2.5*dn,15*c(.06)+2,-1-3*c(.10));o['look']=V(-7+2.5*math.cos(4*math.pi*(p-.2)),3*c(.15),3*c(.2))
    o['wL']=V(.47+.03*c(.2),.91-.035*c(.12)+.015*dn,.70-.16*c(.10));o['hL']=V(-14+18*c(.24),0,3*c(.2));o['cl']=V(4+8*c(.3),4,6+12*c(.36));o['wR']=V(-.41,.885+.014*dn,.30+.15*c(.06));o['hR']=V(-8-10*c(.18),0,0);return o
AT=1.20;HIT=.50
ATK=[(0,mk()),
 (.10,dict(hip=V(.01,-.12,-.06),hipR=V(5,2,-4),spn=V(14,12,-7),wL=V(.55,.84,.08),elL=V(.8,.1,-.6),hL=V(6,0,6),cl=V(14,4,20),fL=FL0,fR=FR0,look=V(-4,2,0))),
 (.32,dict(hip=V(-.02,-.160,-.130),hipR=V(1,20,-7),spn=V(4,34,-10),look=V(-10,-6,-4),wL=V(.58,1.12,-.40),elL=V(.7,.5,-.5),hL=V(22,0,8),st=V(1.,),cl=V(30,5,38),fL=V(.262,.10,12,14,0),fR=V(-.258,-.14,-30,0,0),wR=V(-.42,.95,.40),elR=V(-.8,0,-.5),hR=V(-10,0,0))),
 (.38,dict(hip=V(-.012,-.165,-.110),hipR=V(2,21,-7),spn=V(5,36,-10),wL=V(.60,1.12,-.42),hL=V(24,0,8),fL=V(.262,.18,12,6,.07))),
 (.45,dict(wL=V(.74,1.08,.18),elL=V(.75,.3,-.6),hL=V(8,0,2),cl=V(8,6,6))),
 (HIT,dict(hip=V(.03,-.300,.290),hipR=V(14,-24,1),spn=V(15,-22,2),look=V(-10,4,0),wL=V(.24,1.24,1.44),elL=V(.6,-.8,.0),hL=V(-8,0,-4),st=V(1.24,),cl=V(-24,9,-16),fL=V(.180,.56,6,0,0),fR=V(-.258,-.32,-34,22,0),wR=V(-.62,1.02,.10),elR=V(-.7,.2,-.7),hR=V(14,0,0))),
 (.60,dict(hip=V(.035,-.320,.285),hipR=V(16,-26,2),spn=V(17,-23,3),wL=V(.22,1.22,1.62),st=V(1.36,),cl=V(-20,9,-12),hL=V(-4,0,-4),wR=V(-.62,1.0,.12))),
 (.74,dict(hip=V(.034,-.315,.275),spn=V(18,-21,3),hipR=V(15,-23,2),wL=V(.23,1.14,1.50),st=V(1.28,),cl=V(34,4,40),hL=V(10,0,0),fL=V(.180,.56,6,0,0),fR=V(-.258,-.32,-34,26,0))),
 (.92,dict(hip=V(.02,-.170,.090),hipR=V(12,-12,-2),spn=V(24,-4,-3),look=V(-5,0,2),wL=V(.42,.90,.72),elL=V(.8,-.4,-.4),st=V(1.02,),cl=V(24,4,28),fL=V(.210,.28,12,6,.05),fR=V(-.258,-.14,-26,0,0),wR=V(-.46,.86,.16),hR=V(0,0,0))),
 (1.04,dict(fL=FL0,fR=FR0,hip=V(.004,-.160,.01),wL=V(.42,.90,.68))),
 (AT,mk())]
HT=.40
HITK=[(0,mk()),
 (.07,dict(hip=V(-.012,-.105,-.085),hipR=V(-3,-14,2),spn=V(-6,-10,5),look=V(-14,-8,6),wL=V(.55,.90,.14),wR=V(-.52,.95,.12),cl=V(-14,5,-10),hL=V(8,0,6),fR=FR0,fL=V(.262,.10,12,-5,0))),
 (.15,dict(hip=V(-.014,-.125,-.090),spn=V(-2,-12,6),look=V(2,-4,4),wL=V(.56,.88,.10),fL=FL0)),
 (.28,dict(hip=V(-.003,-.105,-.035),hipR=V(9,-8,-2),spn=V(25,2,-3),look=V(16,2,2),wL=V(.48,.78,.30),wR=V(-.42,.87,.27),cl=V(12,3,14),hL=V(-10,0,0))),
 (HT,mk())]
DT=1.60      # 뒤로 크게 젖혔다가 무릎이 꺾이고, 채찍 팔이 땅에 늘어진 채 허물어진다
DTH=[(0,mk()),
 (.12,dict(hip=V(-.01,-.11,-.09),hipR=V(-5,-12,2),spn=V(-14,-8,5),look=V(-20,-4,8),wL=V(.60,.98,.10),wR=V(-.54,1.0,.12),cl=V(-18,5,-12),fL=FL0,fR=FR0)),
 (.42,dict(hip=V(.02,-.24,.0),hipR=V(10,-4,-2),spn=V(18,0,-6),look=V(22,2,6),wL=V(.50,.70,.34),wR=V(-.46,.74,.24),fR=V(-.21,-.13,-14,30,0),fL=V(.262,.10,12,0,0),cl=V(10,3,10))),
 (.74,dict(hip=V(.03,-.52,-.06),hipR=V(14,-2,-3),spn=V(34,4,-8),look=V(40,4,10),wL=V(.46,.36,.58),elL=V(.9,.3,-.2),hL=V(-30,0,0),wR=V(-.41,.50,.38),elR=V(-.8,.2,-.5),fR=V(-.20,-.34,-8,52,0),fL=V(.262,.16,14,0,0),cl=V(-14,4,-10))),
 (.84,dict(hip=V(.03,-.500,-.055),spn=V(30,4,-8))),
 (1.14,dict(hip=V(.04,-.545,-.03),hipR=V(20,0,-4),spn=V(52,6,-9),look=V(66,4,12),wL=V(.46,.27,.66),wR=V(-.42,.36,.42),hR=V(-40,0,-8),cl=V(-16,4,-12),hL=V(-52,0,0))),
 (DT,dict(hip=V(.04,-.555,-.025),hipR=V(22,0,-4),spn=V(56,7,-12),look=V(74,3,16),wL=V(.46,.25,.68),wR=V(-.42,.33,.43),hR=V(-44,0,-10),fR=V(-.20,-.35,-8,54,0),fL=V(.262,.16,14,0,0),cl=V(-16,4,-12)))]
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
            tg=np.array([nz(W[pa]@r-np.clip(vel[i],-3,3)*(.045+.05*q)) for i,W in enumerate(Ws)]);d=nz(sp(tg,f*(1 if q==0 else .75),z))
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
    for n,f,d,lp in (('Idle',idle,2.4,True),('Walk',walk,WT,True),('Attack_Claw',keyed(ATK),AT,False),('Hit',keyed(HITK),HT,False),('Death',keyed(DTH),DT,False)):
        B.warn={};c,P,W=bake(B,f,d,lp);out[n]=c;B.log[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get);kf=int(np.argmin(np.abs((c[1][k][1][1:]*c[1][k][1][:-1]).sum(1))))
        if verbose:print(n.ljust(12),'한 칸 최대',k,round(qv[k]),"칸",kf,'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',{a:round(v,3) for a,v in B.warn.items()},'| 옮김',[b for b,(t,_) in c[1].items() if t is not None])
    if verbose:P,W=B.log['Attack_Claw'];print('뻗은 순간',{k:P[18][k].round(2).tolist() for k in('armL','foreL','handL')})
    return out
