"""R1806 근위의 기억 동작. 앞 +Z, 왼(뿌리 팔) +X. 몸은 조종값, 자락은 용수철로 늦게 따라온다"""
from mo import *
V=lambda *a:np.array(a,float)
I3=np.eye(3)
SK=[28,80,130,180,-130,-80,-28]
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
            g=c['cl'];k=g[0]+g[1]*math.sin(1.3*i);fk('f'+f+'0',rotv(s.cx[f],k*(1 if f!='e' else .8)));fk('f'+f+'1',rotv(s.cx[f],max(-18,g[2]+.4*g[1]*math.cos(i))))
        for sd,q in (('L',1),('R',-1)):
            x,z,yaw,roll,lift=c['f'+sd];an=J['foot'+sd];Rf=Ry(yaw);g=V(x,lift,z);A0=V(0,an[1],0);B0=V(0,.012,.115);H0=V(0,0,-.07)
            piv=B0 if roll>=0 else H0;ank=g+Rf@(piv+Rx(roll)@(A0-piv));hp=P['hips']+W['hips']@(J['thigh'+sd]-J['hips']);pd=Ry(yaw*.6+q*c['kn'][0])@V(0,.1,1);K_,A_,ov=ik2(hp,ank,*s.G[sd],pd)
            if ov>.004:s.warn['다리'+sd]=max(s.warn.get('다리'+sd,0),ov)
            u=nz(K_-hp);v=nz(A_-K_);bp=nz(np.cross(nz(A_-hp),pd));p0=nz(np.cross(J['foot'+sd]-J['thigh'+sd],V(0,0,1)));P['thigh'+sd]=hp;W['thigh'+sd]=frame(u,bp)@frame(nz(J['shin'+sd]-J['thigh'+sd]),p0).T;P['shin'+sd]=K_;W['shin'+sd]=frame(v,bp)@frame(nz(J['foot'+sd]-J['shin'+sd]),p0).T;P['foot'+sd]=A_;W['foot'+sd]=Rf@Rx(roll);fk('toe'+sd,Rx(-min(roll,50)*.9 if roll>0 else 0))
        s.P,s.W=P,W;return P,W
def rotv(ax,a):
    from kit import rot
    return rot(ax,a*D2)
KEYS=('hip','hipR','spn','look','wR','elR','hR','wL','elL','hL','st','cl','fL','fR','kn')
FL0,FR0=V(.205,.160,14,0,0),V(-.190,-.150,-22,4,0)
BASE=dict(hip=V(.0,-.055,.0),hipR=V(3,-7,-2),spn=V(8,4,-4),look=V(0,2,2),wR=V(-.500,.750,.20),elR=V(-.7,-.1,-.7),hR=V(-12,0,0),wL=V(.655,.755,.33),elL=V(.80,-.1,-.6),hL=V(-14,0,0),st=V(1.,),cl=V(4,3,6),fL=FL0,fR=FR0,kn=V(6,))
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:np.atleast_1d(np.array(v,float)) for a,v in k.items()});return o
def keyed(K):
    """[(시각,{바뀌는 값})] 값마다 적힌 시각끼리만 잇는다"""
    T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS}
    return lambda t:{k:(track(v,t) if v else BASE[k]) for k,v in T.items()}
def sgn(p,k=1.):return math.sin(2*math.pi*p)*k
def idle(t,T=2.4):
    p=t/T;b=sgn(p);b2=sgn(p-.12);b3=sgn(p-.22);o=mk();o['hip']=o['hip']+V(.006*sgn(p,.8),.009*b,0);o['spn']=o['spn']+V(-2.0*b2,.8*b3,.7*b);o['look']=o['look']+V(1.6*b3,2.2*sgn(p-.3),1.0*b2);o['wL']=o['wL']+V(.008*b3,.018*b2,.016*b3);o['hL']=o['hL']+V(3*b3,0,1.5*b2);o['cl']=o['cl']+V(5*sgn(p-.25),2*b3,6*sgn(p-.33));o['wR']=o['wR']+V(-.005*b2,.010*b2,.008*b3);o['hR']=o['hR']+V(3*b3,0,0);return o
WT=1.0
def foot(p,x,yaw,A=.215,lift=.095,sw=.40):
    """p 0 = 뒤꿈치 닿음. 딛는 동안 곧게 뒤로, 드는 동안 앞으로"""
    p%=1.;s=1-sw
    if p<s:
        u=p/s;z=A-2*A*u;roll=-16*(1-smooth(u/.16)) if u<.16 else 30*smooth((u-.72)/.28);return V(x,z,yaw,roll,0)
    u=(p-s)/sw;z=-A+2*A*smooth(u);l=lift*math.sin(math.pi*u**.85)**1.2;roll=np.interp(u,[0,.25,.6,.85,1],[30,24,4,-12,-16]);return V(x,z,yaw,roll,l)
def walk(t):
    """무거운 뿌리 팔 쪽으로 기울며 내딛는 걸음: 왼발이 닿을 때 몸이 왼쪽으로 내려앉고 팔은 반 박자 늦게 흔들린다"""
    p=t/WT;c=lambda k=0.:math.cos(2*math.pi*(p-k));o=mk();o['fL']=foot(p,.150,8);o['fR']=foot(p+.5,-.150,-10);dn=math.cos(4*math.pi*(p-.10))
    o['hip']=V(.030*math.cos(2*math.pi*(p-.28)),-.072-.020*dn-.010*c(.1),.015);o['hipR']=V(5+1.5*dn,-9*c(),-3.0*math.cos(2*math.pi*(p-.25))-1.5);o['spn']=V(11-2*dn,13*c(.06)+2,-4-3.2*math.cos(2*math.pi*(p-.10)));o['look']=V(1+1.8*math.cos(4*math.pi*(p-.2)),2*c(.15),1.5*c(.2))
    o['wL']=V(.555+.02*c(.2),.700-.030*c(.12)+.012*dn,.20-.150*c(.10));o['hL']=V(-6+13*c(.24),0,3*c(.2));o['cl']=V(6+6*c(.3),3,9+8*c(.36));o['wR']=V(-.470,.745+.012*dn,.12+.125*c(.06));o['hR']=V(-6-9*c(.18),0,0);return o
AT=1.20;HIT=.50
ATK=[(0,mk()),
 (.10,dict(hip=V(.01,-.10,-.04),hipR=V(3,2,-4),spn=V(8,12,-7),wL=V(.60,.74,.02),elL=V(.75,.1,-.65),hL=V(6,0,6),cl=V(14,4,20),fL=FL0,fR=FR0,look=V(6,2,0))),
 (.34,dict(hip=V(-.02,-.135,-.105),hipR=V(1,18,-6),spn=V(6,28,-9),look=V(6,-4,-2),wL=V(.575,.84,-.36),elL=V(.65,.45,-.6),hL=V(16,0,8),st=V(1.,),cl=V(32,5,40),fL=V(.205,.085,14,18,0),fR=V(-.185,-.125,-32,0,0),wR=V(-.43,.80,.30),elR=V(-.8,0,-.5),hR=V(-10,0,0))),
 (.40,dict(hip=V(-.012,-.140,-.090),hipR=V(2,19,-6),spn=V(8,29,-9),wL=V(.58,.80,-.39),hL=V(18,0,8),fL=V(.205,.15,12,8,.06))),
 (.45,dict(wL=V(.50,.70,.22),elL=V(.6,-.4,-.7),hL=V(8,0,2),cl=V(10,6,8))),
 (HIT,dict(hip=V(.03,-.275,.225),hipR=V(16,-24,1),spn=V(20,-26,2),look=V(2,-4,0),wL=V(.27,1.20,1.42),elL=V(.45,-1.,.0),hL=V(-4,0,-4),st=V(1.12,),cl=V(-20,7,-12),fL=V(.175,.500,6,0,0),fR=V(-.200,-.285,-38,24,0),wR=V(-.60,.82,-.20),elR=V(-.7,.2,-.7),hR=V(14,0,0))),
 (.60,dict(hip=V(.035,-.290,.255),hipR=V(18,-27,2),spn=V(22,-29,3),wL=V(.25,1.16,1.52),st=V(1.18,),cl=V(-12,7,-4),hL=V(2,0,-4),wR=V(-.60,.85,-.24))),
 (.72,dict(hip=V(.033,-.280,.235),spn=V(23,-24,3),hipR=V(17,-23,2),wL=V(.28,1.05,1.30),st=V(1.10,),cl=V(40,4,46),hL=V(6,0,0),fL=V(.175,.500,6,0,0),fR=V(-.200,-.285,-38,28,0))),
 (.92,dict(hip=V(.02,-.150,.090),hipR=V(9,-12,-2),spn=V(18,-4,-3),look=V(8,0,2),wL=V(.47,.74,.45),elL=V(.75,-.1,-.65),st=V(1.02,),cl=V(26,4,30),fL=V(.200,.25,12,6,.045),fR=V(-.190,-.13,-26,0,0),wR=V(-.50,.76,.04),hR=V(0,0,0))),
 (1.04,dict(fL=FL0,fR=FR0,hip=V(.004,-.092,.012),wL=V(.62,.715,.38))),
 (AT,mk())]
HT=.40
HITK=[(0,mk()),
 (.07,dict(hip=V(-.012,-.085,-.055),hipR=V(-4,-14,2),spn=V(-9,-10,5),look=V(-14,-8,5),wL=V(.62,.76,.10),wR=V(-.55,.80,.02),cl=V(-14,5,-10),hL=V(8,0,6),fR=FR0,fL=V(.205,.085,14,-6,0))),
 (.15,dict(hip=V(-.014,-.105,-.062),spn=V(-6,-12,6),look=V(2,-4,4),wL=V(.63,.75,.06),fL=FL0)),
 (.28,dict(hip=V(-.003,-.085,-.018),hipR=V(6,-8,-2),spn=V(17,2,-3),look=V(11,2,2),wL=V(.56,.69,.23),wR=V(-.48,.735,.11),cl=V(12,3,14),hL=V(-8,0,0))),
 (HT,mk())]
DT=1.60      # 무릎 꿇고, 뿌리 손으로 땅을 짚은 채 고개를 떨군다
DTH=[(0,mk()),
 (.12,dict(hip=V(-.01,-.09,-.06),hipR=V(-5,-12,2),spn=V(-12,-8,5),look=V(-16,-4,6),wL=V(.63,.80,.10),wR=V(-.56,.84,.04),cl=V(-18,5,-12),fL=FL0,fR=FR0)),
 (.40,dict(hip=V(.02,-.20,.02),hipR=V(8,-4,-2),spn=V(14,0,-6),look=V(18,2,4),wL=V(.52,.66,.30),wR=V(-.50,.70,.14),fR=V(-.18,-.12,-14,34,0),fL=V(.205,.085,12,0,0),cl=V(10,3,10))),
 (.72,dict(hip=V(.03,-.455,-.03),hipR=V(10,-2,-3),spn=V(26,4,-8),look=V(34,4,6),wL=V(.50,.47,.56),elL=V(.9,.3,-.2),hL=V(-8,0,0),wR=V(-.44,.42,.22),elR=V(-.8,.2,-.5),fR=V(-.17,-.32,-8,62,0),fL=V(.20,.12,14,0,0),cl=V(-8,4,-6))),
 (.82,dict(hip=V(.03,-.440,-.025),spn=V(24,4,-8))),
 (1.12,dict(hip=V(.04,-.462,.0),hipR=V(16,0,-4),spn=V(40,6,-9),look=V(56,4,8),wL=V(.50,.44,.62),wR=V(-.48,.35,.19),hR=V(-36,0,-8),cl=V(2,4,4))),
 (DT,dict(hip=V(.04,-.468,.005),hipR=V(18,0,-4),spn=V(42,7,-12),look=V(62,3,12),wL=V(.50,.435,.64),wR=V(-.48,.33,.20),hR=V(-40,0,-10),fR=V(-.17,-.33,-8,64,0),fL=V(.20,.12,14,0,0),cl=V(10,4,14)))]
def bake(B,fn,dur,loop,fps=30,ov=4):
    N=int(round(dur*fps))+1;M=(N-1)*ov+1;ts=np.linspace(0,dur,M);dt=dur/(M-1);Ps=[];Ws=[]
    for t in ts:P,W=B.solve(fn(t));Ps.append(P);Ws.append(W)
    J=B.J;T=B.R.T;ch=[([f'sk{i}0',f'sk{i}1'],'hips',a) for i,a in enumerate(SK)]+[(['slv0','slv1'],'armR',None)]
    # 자락: 달린 자리의 움직임을 뒤늦게 따라오는 진자(방향 벡터를 용수철로)
    for bs,pa,ang in ch:
        rest=[nz(T[b]-J[b]) for b in bs];an=np.array([P[pa]+W[pa]@(J[bs[0]]-J[pa]) for P,W in zip(Ps,Ws)]);vel=(np.roll(an[:-1],-1,0)-an[:-1])/dt if loop else np.gradient(an,dt,axis=0);vel=np.vstack([vel,vel[:1]]) if loop else vel
        hang=V(0,-1,0);tgt=[]
        for i,(P,W) in enumerate(zip(Ps,Ws)):
            up=W[pa]
            if ang is None:body=nz(up@rest[0]*.55+hang*.35+V(-.35,0,-.15));k=.10
            else:
                yaw=math.atan2(W[pa][0,2],W[pa][2,2]);Yw=Ry(math.degrees(yaw));body=nz(Yw@rest[0]*.8+up@rest[0]*.2);k=.12
                # 허벅지가 천을 민다
                o=Yw@V(math.sin(ang*D2),0,math.cos(ang*D2))
                for sd in 'LR':
                    th=P['shin'+sd]-P['thigh'+sd];h=th-V(0,1,0)*th[1];q=h@o;side=(P['thigh'+sd]-P['hips'])@o
                    if q>0 and side>-.06:body=nz(body+o*q*1.5*max(0,(nz(h+1e-6)@o))*(.55+side*3))
            tgt.append(nz(body-np.clip(vel[i],-3,3)*k))
        tgt=np.array(tgt);
        def sp(x,f,z):y=spring(x[:-1] if loop else x,dt,f,z,0,loop);return np.vstack([y,y[:1]]) if loop else y
        d0=nz(sp(tgt,3.0 if ang is not None else 2.6,.55));d1=nz(sp(d0,2.6,.50))
        for i,(P,W) in enumerate(zip(Ps,Ws)):
            pw=W[pa];base=pw if ang is None else Ry(math.degrees(math.atan2(pw[0,2],pw[2,2])))
            for b,d,r in zip(bs,(d0[i],d1[i]),rest):
                p=B.R.P[b];P[b]=P[p]+W[p]@(J[b]-J[p]);R_=powr(fromto(base@r,d),1.,62)@base
                tip=P[b]+R_@(T[b]-J[b])
                if tip[1]<.03 and ang is not None:   # 바닥에 닿으면 바깥으로 눕는다
                    L=np.linalg.norm(T[b]-J[b]);y=np.clip((.03-P[b][1])/L,-1,1);h=R_@r;h[1]=0;o=base@V(math.sin(ang*D2),0,math.cos(ang*D2));h=nz(nz(h+o*.3+1e-6)*V(1,0,1));R_=fromto(R_@r,h*math.sqrt(max(0,1-y*y))+V(0,y,0))@R_
                W[b]=R_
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
    if verbose:
        P,W=B.log['Attack_Claw'];print('뻗은 순간',{k:P[15][k].round(2).tolist() for k in('armL','foreL','handL')})
        for n in B.log:   # 발바닥
            P,W=B.log[n];lo=min(min((P[i]['foot'+s_]+W[i]['foot'+s_]@V(0,-.115,z))[1] for z in(-.08,.11)) for i in range(len(P)) for s_ in 'LR');tip=min(min((P[i]['f'+f+'1']+W[i]['f'+f+'1']@(R.T['f'+f+'1']-R.J['f'+f+'1']))[1] for f in 'abcde') for i in range(len(P)));bl=min((P[i]['handR']+W[i]['handR']@V(.16,-.46,.24))[1] for i in range(len(P)));print(n,'발 최저',round(lo,3),'손끝 최저',round(tip,3),'칼끝 최저',round(bl,3))
    return out
