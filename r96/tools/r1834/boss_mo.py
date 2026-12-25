"""망각 묘지기 동작. 문을 지키는 문지기: 방패는 거의 안 움직이고 몸이 그 뒤에서 논다. 느리지만 한 번 후리면 넓다.
지팡이는 화면에서 가리키는 방향(w), 보는 쪽으로 기울기(tz), 제 축으로 돌리기(tw), 손에서 미끄러뜨리기(gr)를 그대로 적는다. pl=(1, x, y) 는 밑동을 땅에 짚는 것. 방패는 땅에 붙은 자리로 적는다."""
from paths34 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
from hum import *
from joints import V as JV,C18,T18,Z as ZT,PW,LW,GB
HIT=.86;REL=.98
VIS={v:[i+1] for i,v in enumerate(('S','SR','SA','SG','SC','F','FR','FA','FC','FS','B','BR','BA','BS','BC'))}
Z3=lambda z:np.array([0.,0.,z])
def rod(k,t):X=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+math.sin(t)*X+(1-math.cos(t))*(X@X)
def bz(Z):
    """뼈 이름 → 그 뼈에 단 조각의 깊이"""
    o={b+s:Z[p+s] for s in 'RL' for b,p in(('arm','arm'),('fore','fore'),('hand','hand'),('th','thigh'),('sh','shin'),('ft','foot')) if p+s in Z};return o|{n:Z[n] for n in('wpn','glo','shd','head','msk') if n in Z}
BZ={v:bz(z) for v,z in ZT.items()}
def sc(p):return np.array([p[0],p[1]-p[2]*T18])      # 화면에서 보이는 자리(18도 내려다봄)
def dr(v,a,b):p,q=JV[v][a],JV[v][b];return deg(math.atan2(-(q[1]-p[1])/C18,q[0]-p[0]))
PD={v:{**{'up'+s:dr(v,'sh'+s,'el'+s) for s in 'RL'},**{'fo'+s:dr(v,'el'+s,'wr'+s) for s in 'RL'}} for v in JV}
def m2(v,p):q=JV[v];return ((p[0]-q['cx'])/372.,(q['gy']-p[1])/372./C18)
SH0={v:m2(v,JV[v]['shd'][0]) for v in JV}
class KinO(Kin):
    """지팡이와 방패를 화면(땅) 기준으로 푸는 뼈대 풀이"""
    def __init__(s,C):
        super().__init__(C,[]);R=s.R;s.av={v:{n:C.mat(v,n)[0] for n in s.bn} for v in JV};s.ax=(R.T['wpn']-R.J['wpn'])/np.linalg.norm(R.T['wpn']-R.J['wpn'])
    def staff(s,v,q):
        M=Rz(q[0]-PW['S']);u=M@s.ax
        if abs(q[2])>.01:M=rod(u,rad(q[2]))@M
        if abs(q[1])>.01:k=np.cross(u,[0,0,1.]);k/=np.linalg.norm(k);X=rod(k,rad(q[1]));M=X@M;u=X@u
        return M,u
    def solve(s,v,c):
        B=s.base[v];R=s.R;W={};P={};Lq={};q4=np.r_[np.ravel(c['W4']) if 'W4' in c else [PW[v],0,0,0],[0.]][:5]
        for n in s.bn:
            pa=R.P[n];a,p=B[n]
            if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);continue
            if n=='shd':
                q=np.ravel(c['S5']) if 'S5' in c else np.r_[SH0[v],0,0,0];W[n]=Rz(q[2])@Ry(q[4]);P[n]=np.array([q[0],q[1],q[3]])
            elif n=='handR':W[n]=Rz(deg(s.av[v][n])+q4[0]-PW[v]+float(np.ravel(c.get('hR',0.))[0]));P[n]=P[pa]+W[pa]@np.r_[p,0.]
            elif n=='wpn':
                W[n],u=s.staff(v,q4);P[n]=P[pa]+W[pa]@np.r_[p,0.]+u*q4[3]+np.array([0,q4[4]*T18,q4[4]]);d=np.ravel(c.get('DR',(0,0,0,0)))
                if d[0]>1e-3:P[n]=P[n]*(1-d[0])+np.array([d[1],d[2],d[3]])*d[0]
            else:
                d=np.atleast_1d(np.asarray(c.get(n,0.),float));l=Rz(deg(a)+d[0]);o=np.r_[p,0.]
                if len(d)>1:l=Ry(d[1])@Rx(d[2] if len(d)>2 else 0)@l
                if n=='hips':o=o+np.array([float(np.ravel(c.get('x',0.))[0]),float(np.ravel(c.get('y',0.))[0]),0.])
                W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
            Lq[n]=W[pa].T@W[n]
        return Lq,None,W,P
    def plate(s,v,W,P):
        """조각이 제 깊이에 떠 있는 만큼(그리고 화면에서 올려 둔 만큼)을 뼈가 도는 각도에 끌려가지 않게 되돌린다 → (뼈 자리, 조각 위의 관절 자리)"""
        z=BZ[v];Q=dict(P);O=dict(P);on=set()
        for n in s.bn:
            if n not in z:continue
            pa=s.R.P[n];zn=z[n];Wp=W['hips'] if n in('shR','shL','ftR','ftL') else W[pa] if pa else np.eye(3)
            if pa in on:dz=zn-z[pa];Q[n]=Q[pa]+P[n]-P[pa]+Wp@Z3(dz)+np.array([0,dz*T18,0])
            else:Q[n]=P[n]+Wp@Z3(zn)+np.array([0,zn*T18,0])
            on.add(n);O[n]=Q[n]-W[n]@Rz(-deg(s.av[v][n]))@np.array([0,zn*T18,zn])
        return O,Q
    def local(s,W,P):return {n:P[n].copy() if s.R.P[n] is None else W[s.R.P[n]].T@(P[n]-P[s.R.P[n]]) for n in s.bn}
NEU=dict(S=dict(b=(0,0,0)),F={},B={})
PL0=dict(S=(1,-.093,0.),F=(1,-.333,0.),B=(1,.42,0.))      # 가만히 선 자세에서 지팡이 밑동이 짚은 땅
LH0=dict(SR=(1,-.055,.02),SG=(1,-.055,.03))      # 드러나는 왼팔은 방패를 쥔다: (무게, 방패 가운데에서 떨어진 자리)
def pz(v,x=0.,y=0.,b=(0,0,0),hd=0.,R=None,L=None,w=None,tz=0.,tw=0.,gr=0.,zw=0.,lh=None,sh=(0,0,0,0,0),fR=(0,0,0,0),fL=(0,0,0,0),sk=0.,tl=None,hy=0.,hp=0.,cy=0.,ty=0.,hR=0.,hL=0.,g=.5,pl=None,two=(0,0),gp=(0,0,0),dr=(0,0,0,0),ta=0.,**k):
    """b=(골반, 허리, 가슴) 기울기, hd 고개의 화면 기울기, hy·hp 고개 돌리기·숙이기, R·L=(위팔, 아래팔) 화면 방향, sh 방패를 원화 자리에서 옮긴 만큼(x, y, 돌림, 깊이, 옆돌림), two=(무게, 왼손이 지팡이를 쥐는 자리), gp=(무게, 오른손이 쥘 자리 x, y), dr 놓친 지팡이"""
    t=float(sum(b));f4=lambda f:tuple(np.r_[f,np.zeros(4)][:4]);o=dict(x=x,y=y,hips=(b[0],ty,0.),spine=(b[1],0.,0.),chest=(b[2],cy,0.),neck=0.,head=(hd-t,hy,hp),sk=sk,footR=f4(fR),footL=f4(fL),hR=hR,handL=hL)
    for s,q in(('R',R),('L',L)):
        if q is None:u=-t*g;f=0.
        else:u=q[0]-PD[v]['up'+s]-t;f=q[1]-PD[v]['fo'+s]-t-u
        o['arm'+s]=(u,0.,ta if s=='R' else 0.);o['fore'+s]=(f,0.,0.)
    o['W4']=(PW[v] if w is None else w,tz,tw,gr,zw);o['lh']=lh if lh is not None else LH0.get(v,(0,0,0));o['pl']=pl if pl is not None else PL0[v] if v in PL0 and w is None else (0,0,0)
    if pl==1:o['pl']=PL0[v]
    s0=SH0[v];o['S5']=(s0[0]+sh[0],s0[1]+sh[1],sh[2],sh[3],sh[4]);o['two']=two;o['gp']=gp;o['DR']=dr
    if tl:
        for a,d in tl.items():q=o[a];o[a]=(q[0],q[1],q[2]+d)
    o.update(k);return o
def arms(H,v,c,s,tgt):
    """손목을 화면의 tgt 로 옮긴다(팔꿈치가 꺾인 쪽은 그대로)"""
    a,f,h='arm'+s,'fore'+s,'hand'+s;_,_,W,P=H.K.solve(v,c);_,Q=H.K.plate(v,W,P);S,E,T=(sc(Q[n]) for n in(a,f,h));l1=np.hypot(*(E-S));l2=np.hypot(*(T-E));u,w=E-S,T-E;b=PD[v];cr=math.sin(rad(b['fo'+s]-b['up'+s]));sg=1 if cr<0 else -1;d1,d2=two(S,np.asarray(tgt,float),l1,l2,sg);da=wrap(d1-math.atan2(u[1],u[0]));db=wrap(d2-math.atan2(w[1],w[0]))
    for n,x in((a,da),(f,db-da)):q=np.atleast_1d(np.asarray(c.get(n,0.),float)).copy();q[0]+=deg(x);c[n]=q
def fin(H,v,c):
    """발 붙이기 → 손 자리 → 짚은 지팡이 → 왼손"""
    c=H.legs(v,c);K=H.K;gp=np.ravel(c.get('gp',(0,0,0)))
    if gp[0]>.001:
        for _ in range(2):
            _,_,W,P=K.solve(v,c);_,Q=K.plate(v,W,P);u=K.staff(v,np.ravel(c['W4']))[1];g=sc(Q['wpn'])-sc(u*np.ravel(c['W4'])[3]);h=sc(Q['handR']);arms(H,v,c,'R',h+(gp[1:3]-g)*gp[0])
    lh=np.ravel(c.get('lh',(0,0,0)))
    if lh[0]>.001:_,_,W,P=K.solve(v,c);_,Q=K.plate(v,W,P);h=sc(Q['handL']);arms(H,v,c,'L',h+(sc(Q['shd'])+lh[1:3]-h)*lh[0])
    pl=np.ravel(c.get('pl',(0,0,0)))
    if pl[0]>.001:
        w0=np.ravel(c['W4']).copy()
        for _ in range(3):
            q=np.ravel(c['W4']).copy();_,_,W,P=K.solve(v,c);_,Q=K.plate(v,W,P);u=K.staff(v,q)[1];g=sc(Q['wpn'])-sc(u)*q[3];d=g-pl[1:3];k=np.hypot(*sc(u));q[0]=deg(math.atan2(d[1],d[0]));q[3]=GB-np.hypot(*d)/max(k,.2);c['W4']=q
        c['W4']=w0*(1-pl[0])+q*pl[0]
    tw=np.ravel(c.get('two',(0,0)))
    if tw[0]>.001:
        for _ in range(2):
            _,_,W,P=K.solve(v,c);_,Q=K.plate(v,W,P);q=np.ravel(c['W4']);u=K.staff(v,q)[1];g=sc(Q['wpn'])+sc(u)*(tw[1]-q[3]);h=sc(Q['handL']);e=sc(W['handL']@(K.R.T['handL']-K.R.J['handL']))*.6;arms(H,v,c,'L',h+(g-e-h)*tw[0])
    return c
def play(H,segs,parts,extra=None,win=None):
    Q=[keyed(p) for p in parts];V=[g[1] for g in segs];win=win or {}
    def raw(t,i):
        c={k:np.atleast_1d(np.asarray(x,float)).copy() for k,x in Q[i](t).items()}
        if extra:c=add(c,extra(t,i))
        return c
    def st(i,c):_,_,W,P=H.K.solve(V[i],c);return W,{n:sc(q) for n,q in H.K.plate(V[i],W,P)[1].items()}
    J=[]
    for k in range(len(segs)-1):
        tc=segs[k+1][0];(WA,PA),(WB_,PB)=st(k,fin(H,V[k],raw(tc,k))),st(k+1,fin(H,V[k+1],raw(tc,k+1)));d=lambda n:PA[n]-PB[n];ln=lambda P:math.atan2(*(P['head']-P['hips'])[::-1]);an=lambda W,n:math.atan2(*sc(W[n]@(H.K.R.T[n]-H.K.R.J[n]))[::-1])
        J.append(dict(t=tc,hip=d('hips'),lean=deg(wrap(ln(PA)-ln(PB))),ft={s:np.r_[d('ft'+s),deg(wrap(an(WA,'ft'+s)-an(WB_,'ft'+s)))] for s in 'RL'},wr={s:d('hand'+s) for s in 'RL'},hd=deg(wrap(an(WA,'head')-an(WB_,'head'))),win=win.get(k,(.055,.085,.5))))
    sag=H.sag
    def fn(t,i):
        c=raw(t,i);M=[]
        if i<len(J):
            q=J[i];a,b,s=q['win'];w=smooth((t-(q['t']-a))/a)
            if w>0:M.append((q,-s*w))
        if i>0:
            q=J[i-1];a,b,s=q['win'];w=1-smooth((t-q['t'])/b)
            if w>0:M.append((q,(1-s)*w))
        if not M:return fin(H,V[i],c)
        W0,P0=st(i,fin(H,V[i],raw(t,i)));T={s:P0['hand'+s].copy() for s in 'RL'};hd=deg(math.atan2(*sc(W0['head']@(H.K.R.T['head']-H.K.R.J['head']))[::-1]))
        def plus(n,x,j=0):
            q=np.atleast_1d(np.asarray(c.get(n,0.),float)).copy()
            if len(q)<=j:q=np.r_[q,np.zeros(j+1-len(q))]
            q[j]+=x;c[n]=q
        for q,w in M:
            plus('x',q['hip'][0]*w);plus('y',q['hip'][1]*w);plus('spine',q['lean']*w*.5);plus('chest',q['lean']*w*.5);hd+=q['hd']*w
            for s in 'RL':
                T[s]=T[s]+q['wr'][s]*w
                for j_ in range(3):plus('foot'+s,q['ft'][s][j_]*w*((1/.62 if j_==0 else 1.) if V[i] in sag else 1.),j_)
        c['gp']=np.zeros(3);pl=c.get('pl');c['pl']=np.zeros(3);tw=c.get('two');c['two']=np.zeros(2);c=fin(H,V[i],c)
        for s in 'RL':arms(H,V[i],c,s,T[s])
        W,_=st(i,c);plus('head',hd-deg(math.atan2(*sc(W['head']@(H.K.R.T['head']-H.K.R.J['head']))[::-1])))
        if pl is not None and np.ravel(pl)[0]>.001:c['pl']=pl;c['footR'],c['footL']=c['footR'],c['footL'];c2=dict(c);c2['gp']=np.zeros(3);c=staffonly(H,V[i],c2)
        return c
    return fn
def staffonly(H,v,c):
    K=H.K;pl=np.ravel(c['pl']);w0=np.ravel(c['W4']).copy()
    for _ in range(3):
        q=np.ravel(c['W4']).copy();_,_,W,P=K.solve(v,c);_,Q=K.plate(v,W,P);u=K.staff(v,q)[1];g=sc(Q['wpn'])-sc(u)*q[3];d=g-pl[1:3];k=np.hypot(*sc(u));q[0]=deg(math.atan2(d[1],d[0]));q[3]=GB-np.hypot(*d)/max(k,.2);c['W4']=q
    c['W4']=w0*(1-pl[0])+q*pl[0];return c
# ================= 서 있기 5.6초: 지팡이를 짚고 기대어 숨 쉰다. 가끔 두건이 천천히 돌아 뒤를 살핀다 =================
TI=5.6
def bump(t,a,b,c,d):return smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)))
def idle(H,v):
    N=pz(v);m=1. if v=='S' else 1. if v=='F' else -1.
    def f(t,i):
        a=PI2*t/TI;b=2*a;c=dict(y=-.016+.016*S_(b-1.2),x=(-.012-.010*S_(a-.3))*m);k=bump(t,2.15,2.95,3.75,4.6)
        c.update(hips=(m*(.8+.6*S_(a-.2)),0,0),spine=(m*(.6+1.0*S_(b-1.5)),0,0),chest=(m*(.6+1.6*S_(b-1.9)),0,0),head=(m*(-1.4-1.6*S_(b-2.4))+m*5.*k,(27. if v=='S' else 24.*m)*k,3.*S_(b-2.4)),armR=(-.6*S_(b-2.),0,0),armL=(.8*S_(b-2.1),0,0),sk=.5*S_(a-1.),S5=(.004*S_(b-2.6),.006*S_(b-2.4),.5*S_(a-1.6),0,0));return fin(H,v,add(N,c))
    return f
# ================= 걷기: 지팡이를 짚고 한 걸음, 방패 쪽으로 한 걸음. 방패는 거의 흔들리지 않는다 =================
TW,VW=1.34,.98
def walk9(H,v):
    side=v=='S';A=VW*.86*TW*.6/2 if side else VW*TW*.6/2*.80;N=pz(v);up=dict(cR=.17,cL=-.05) if side else {};w=walk(H,v,TW,A,side,.13 if side else .22,.022 if side else .030,.9 if side else 1.1,up);g=1. if v=='F' else -1.;p0=PL0[v]
    def f(t,i):
        p=t/TW;a=PI2*p;b=2*a;c=w(t,i);hit9=math.exp(-(((p%.5)-.06)/.05)**2);c['y']=c['y']-.016*hit9;s,l,r=gait(p+.04,.6)      # 지팡이는 오른발보다 조금 먼저 나가 짚인다
        if side:
            bx=-.02+A*s;q=dict(hips=(-2.2+1.0*S_(b-.9),0,0),spine=(-1.2,0,0),chest=(-1.0-1.2*S_(b-1.5)-1.2*hit9,0,0),head=(3.4+1.4*S_(b-1.9),0,0),armR=(6.5*s,0,0),foreR=(5*s,0,0),armL=(2*S_(a),0,0),sk=-1.2+1.2*S_(b-1.2),S5=(.022*S_(b-1.),-.010+.012*S_(b-1.6),1.2*S_(a-.8),0,0));c=add(add(N,c),q);c['pl']=np.array([1.,bx,.105*l])
        else:
            q=dict(hips=(2.4*S_(a-.3),0,0),spine=(-1.4*S_(a-.3),0,0),chest=(-2.2*S_(a-.6),0,0),head=(1.4*S_(a-1.),0,0),armR=(2.*S_(a-.4),0,0),armL=(2.*S_(a-.4),0,0),sk=1.2*S_(a-.8),S5=(.024*S_(a-.5),-.010+.012*S_(b-1.6),1.0*S_(a-.8),0,0));c=add(add(N,c),q);W4=c['W4'].copy();W4[1]=g*9*s;c['W4']=W4;c['pl']=np.array([1.,p0[1]+.018*S_(a-.35),.11*l])
        return fin(H,v,c)
    return f
KNE=lambda T,*k:{c:[[0,0,0,0],*[[t,round(m*f,2),round(m*f*.38,2),0] for t,m in k],[T,0,0,0]] for c,f in(('0',1.),('1',.6))}
GL=lambda T,*k:[[0,.001],*[q for a,b in k for q in([a-.001,.001],[a,1.],[b,1.],[b+.001,.001])],[T,.001]]      # 초승달 밝힘: 켜지는 때, 꺼지는 때(크기를 서서히 바꾸면 초승달이 겹쳐 보인다)
TL=lambda a,b_,c_:dict(spine=a,chest=b_,head=c_)
# ================= ① 후려 내려찍기: 방패를 세운 채 지팡이를 머리 뒤로 넘겼다가, 위에서 크게 걸어 내려찍는다 =================
def back(D,*parts):
    """D [(때, 물러날 거리)] 만큼 몸·방패·두 발을 함께 뒤로 옮긴다(공격이 영웅을 지나치지 않고 날 끝이 영웅에게 닿게)"""
    f=lambda t:float(np.interp(t,[d[0] for d in D],[d[1] for d in D]));o=[]
    for P in parts:
        q=[]
        for t,c in P:
            d=f(t);c=dict(c);c['x']=c['x']-d;s0=c['S5'];c['S5']=(s0[0]-d,*s0[1:])
            for k in('footR','footL'):c[k]=(c[k][0]-d,*c[k][1:])
            if c['pl'][0]:c['pl']=(c['pl'][0],c['pl'][1]-d,c['pl'][2])
            q.append((t,c))
        o.append(q)
    return o
def atk1(H,v):
    T=2.05;c1,c2,c3=.17,.80,1.42
    if v=='S':
        q=lambda **k:pz('S',**k);r=lambda **k:pz('SR',**k);s=lambda **k:pz('SA',**k);segs=[(0,'S',VIS['S']),(c1,'SR',VIS['SR']),(c2,'SA',VIS['SA']),(c3,'S',VIS['S'])]
        a=[(0,q()),(.08,q(x=.02,y=-.035,b=(-2,-1,-2),hd=-1)),(c1,q(x=-.07,y=-.05,b=(4,3,5),hd=4,w=114,sh=(.02,.02,0,0,0),fR=(-.27,.05,0),fL=(.05,0,0)))]
        b=[(c1,r(x=-.06,y=.16,b=(6,4,6),hd=4,w=118,tz=14,sh=(0,0,0,0,0),fR=(.27,.05,0),fL=(-.06,0,0))),(.32,r(x=-.05,y=.0,b=(3,2,3),hd=1,w=148,tz=32,sh=(-.06,.0,1,0,0),fL=(-.02,.05,-4))),(.44,r(x=-.09,y=-.03,b=(5,3,5),hd=1,R=(186,96),w=160,tz=36,sk=2,sh=(-.09,.0,2,0,0))),(.62,r(x=-.095,y=-.028,b=(5,3,5.5),hd=1,R=(186,97),w=162,tz=36,sk=1,sh=(-.09,.0,2,0,0))),(.72,r(x=-.13,y=-.055,b=(8,5,8),hd=2,R=(190,104),w=172,tz=36,sk=0,sh=(-.11,.01,3,0,0))),(c2,r(x=.08,y=.03,b=(-9,-6,-9),hd=-4,R=(130,86),w=118,tz=30,sk=4,sh=(.03,-.02,0,0,0)))]
        d=[(c2,s(x=-0.082,y=.10,b=(8,6,10),hd=5,R=(112,84),w=108,tz=30,gr=.10,sk=5,fL=(-0.162,.07,8),sh=(.03,-.02,0,0,0))),(.825,s(x=0.008,y=.03,b=(2,2,3),hd=1,R=(48,26),w=40,tz=34,gr=.10,sk=5,fL=(-0.052,.03,2),sh=(.10,-.04,0,0,0))),(HIT,s(x=0.040,y=-.07,b=(-5,-3,-6),hd=-4,R=(-14,-19),w=-34,tz=40,gr=.08,sk=1,fL=(-0.050,0,0),sh=(.17,-.09,-3,0,0))),(.93,s(x=0.075,y=-.125,b=(-8,-5,-10),hd=-7,R=(-31,-37),w=-52,tz=38,gr=.10,sk=-3,fL=(-0.050,0,0),sh=(.19,-.12,-4,0,0))),
           (1.04,s(x=0.060,y=-.10,b=(-7,-4,-8),hd=-5,R=(-27,-32),w=-48,tz=38,gr=.10,sk=-1,fL=(-0.050,0,0),sh=(.18,-.10,-3,0,0))),(1.18,s(x=0.055,y=-.10,b=(-7,-4,-8),hd=-5,R=(-27,-32),w=-48,tz=38,gr=.10,sk=0,fL=(-0.050,0,0),sh=(.18,-.10,-3,0,0))),(1.31,s(x=.13,y=-.05,b=(-2,-1,-2),hd=-1,R=(-74,-52),w=16,tz=20,gr=.10,sk=2,fR=(.10,.05,4),fL=(.08,0,0),sh=(.12,-.05,-1,0,0))),(c3,s(x=.04,y=.03,b=(1,1,2),hd=1,R=(-150,-190),w=78,tz=8,gr=.06,sk=2,fR=(.30,.05,0),fL=(.0,.03,4),sh=(.05,-.02,0,0,0)))]
        e=[(c3,q(x=.03,y=-.07,b=(-3,-2,-3),hd=-1,w=84,tz=4,sh=(.05,-.02,0,0,0),fR=(-.25,.04,4),fL=(.10,.0,0))),(1.60,q(x=-.02,y=-.04,b=(2,1,2),hd=1,w=95,fR=(-.02,0,0),fL=(.03,.02,2))),(1.68,q(x=-.012,y=-.035,b=(1,1,1),hd=0,fL=(0,0,0))),(T,q())]
        a,b,d,e=back([(0,0),(c1,0),(.32,.20),(.44,.30),(1.18,.30),(1.31,.22),(c3,.12),(1.60,.02),(1.68,0),(T,0)],a,b,d,e)
        return T,segs,play(H,segs,[a,b,d,e],win={0:(.055,.085,0.),2:(.08,.11,1.)}),dict(snap=.74,hit=HIT,grow=dict(glo=GL(T,(.80,1.08))))
    F=v=='F';VR,VA=('FR','FA') if F else ('BR','BA');q=lambda **k:pz(v,**k);r=lambda **k:pz(VR,**k);s=lambda **k:pz(VA,**k);segs=[(0,v,VIS[v]),(c1,VR,VIS[VR]),(c2,VA,VIS[VA]),(c3,v,VIS[v])]
    if F:
        a=[(0,q()),(.08,q(y=-.04,b=(1,0,1),hd=0)),(c1,q(x=.01,y=-.07,b=(2,1,3),hd=0,w=82,sh=(.02,-.02,0,0,0),fR=(-.10,.04,0),fL=(.06,0,0)))]
        b=[(c1,r(x=0,y=.17,b=(-1,0,-1),hd=0,w=78,fR=(.12,.04,0),fL=(-.06,0,0),sh=(-.03,.10,0,0,0))),(.32,r(y=.0,b=(2,1,3),hd=0,w=62,tz=-16)),(.44,r(x=.02,y=-.03,b=(3,2,5),hd=0,R=(172,82),w=53,tz=-26)),(.62,r(x=.022,y=-.03,b=(3,2,5.5),hd=0,R=(172,83),w=52,tz=-27)),(.72,r(x=.03,y=-.07,b=(4,3,7),hd=1,R=(170,88),w=45,tz=-34)),(c2,r(x=-.01,y=.02,b=(-2,-1,-4),hd=0,R=(150,98),w=96,tz=30,sh=(.0,.05,0,0,0)))]
        d=[(c2,s(x=.0,y=-.12,b=(3,2,5),hd=3,w=-74,tz=40,sh=(-.10,-.42,0,0,0))),(.825,s(x=.0,y=-.16,b=(1,1,1),hd=0,w=-66,tz=34,tl=TL(4,6,-3),sh=(-.09,-.46,0,0,0))),(HIT,s(x=.01,y=-.24,b=(-2,-1,-3),hd=-2,w=-57,tz=2,tl=TL(8,11,-7),sh=(-.08,-.52,-2,0,0))),(.93,s(x=.015,y=-.285,b=(-3,-2,-4),hd=-2,w=-53,tz=0,tl=TL(10,14,-9),sh=(-.08,-.55,-3,0,0))),(1.04,s(x=.012,y=-.26,b=(-2,-2,-3),hd=-2,w=-55,tz=0,tl=TL(9,12,-8),sh=(-.08,-.53,-2,0,0))),(1.18,s(x=.012,y=-.26,b=(-2,-2,-3),hd=-2,w=-55,tz=0,tl=TL(9,12,-8),sh=(-.08,-.53,-2,0,0))),(c3,s(x=.0,y=-.12,b=(1,1,2),hd=1,w=-72,tz=52,sh=(-.12,-.42,0,0,0)))]
        e=[(c3,q(x=.0,y=-.10,b=(-1,0,-2),hd=0,w=70,tz=74,sh=(.02,-.05,0,0,0),fR=(-.04,.05,0,.1))),(1.52,q(x=-.004,y=-.07,b=(0,.2,-.4),hd=0,w=88,tz=34,sh=(.01,-.03,0,0,0),fR=(-.02,.04,0,.04))),(1.62,q(x=-.01,y=-.045,b=(1,.5,1),hd=0,w=95,tz=4,sh=(0,-.01,0,0,0))),(1.72,q(x=0,y=-.03,b=(.5,0,.5),hd=0)),(T,q())]
        gr=dict(wpn=[[0,1],[c2-.001,1],[c2,.72],[.825,.88],[HIT,1.06],[.92,1.14],[1.04,1.08],[1.20,1.06],[c3-.001,.66],[c3,1],[T,1]],glo=GL(T))
    else:
        a=[(0,q()),(.08,q(y=-.04,b=(-1,0,-1),hd=0)),(c1,q(x=-.01,y=-.07,b=(-2,-1,-3),hd=0,w=98,fR=(.08,.04,0),fL=(-.08,0,0)))]
        b=[(c1,r(x=0,y=.13,b=(1,0,1),hd=0,w=102,sh=(.12,.08,0,0,0),fR=(-.10,.04,0),fL=(.10,0,0))),(.32,r(y=.0,b=(-2,-1,-3),hd=0,w=122,tz=14)),(.44,r(x=-.02,y=-.03,b=(-3,-2,-5),hd=0,w=133,tz=24)),(.62,r(x=-.022,y=-.03,b=(-3,-2,-5.5),hd=0,w=134,tz=25)),(.72,r(x=-.03,y=-.07,b=(-4,-3,-7),hd=-1,w=142,tz=32)),(c2,r(x=.01,y=.02,b=(2,1,3),hd=0,w=98,tz=-14,sh=(.02,.02,0,0,0)))]
        d=[(c2,s(x=.0,y=.05,b=(-2,-1,-3),hd=-1,w=100,tz=-12,gr=.08,zw=-.35,sh=(0,.02,0,0,0))),(.825,s(x=.015,y=.02,b=(-3,-2,-3),hd=0,R=(60,50),w=56,tz=-34,gr=.24,zw=-.6,tl=TL(-5,-7,3),sh=(.02,-.02,0,0,0))),(HIT,s(x=.035,y=-.06,b=(-5,-3,-7),hd=-3,R=(20,6),w=-6,tz=-38,gr=.34,zw=-.7,tl=TL(-9,-13,7),sh=(.04,-.09,2,0,0))),(.93,s(x=.045,y=-.11,b=(-6,-4,-9),hd=-4,R=(4,-12),w=-31,tz=-38,gr=.36,zw=-.7,tl=TL(-11,-16,9),sh=(.04,-.13,3,0,0))),(1.04,s(x=.04,y=-.085,b=(-5,-4,-8),hd=-3,R=(8,-7),w=-25,tz=-38,gr=.36,zw=-.7,tl=TL(-10,-14,8),sh=(.04,-.11,2,0,0))),(1.18,s(x=.04,y=-.085,b=(-5,-4,-8),hd=-3,R=(8,-7),w=-25,tz=-38,gr=.35,zw=-.7,tl=TL(-10,-14,8),sh=(.04,-.11,2,0,0))),(c3,s(x=.0,y=.04,b=(-1,-1,-1),hd=0,R=(-30,40),w=70,tz=-14,gr=.10,zw=-.3,sh=(.05,.0,0,0,0)))]
        e=[(c3,q(x=.0,y=-.10,b=(1,0,2),hd=0,w=84,tz=-20,sh=(-.02,-.05,0,0,0),fR=(.04,.05,0,.1))),(1.60,q(x=.01,y=-.045,b=(-1,-.5,-1),hd=0,w=90,sh=(0,-.01,0,0,0))),(1.70,q(x=0,y=-.03,b=(-.5,0,-.5),hd=0)),(T,q())]
        gr=dict(glo=GL(T,(.80,1.08)))
    return T,segs,play(H,segs,[a,b,d,e],win={1:(.05,.07,.5) if F else (.05,.07,0.),2:(.08,.11,1.)}),dict(snap=.74,hit=HIT,grow=gr)
# ================= ② 낮은 후리기: 방패로 몸을 가린 채 웅크리고 지팡이를 뒤로 감았다가, 발목 높이로 넓게 쓸어 벤다 =================
def atk2(H,v):
    T=2.15;c1,c2=.20,1.46;W='SG' if v=='S' else 'FS' if v=='F' else 'BS';q=lambda **k:pz(v,**k);r=lambda **k:pz(W,**k);segs=[(0,v,VIS[v]),(c1,W,VIS[W]),(c2,v,VIS[v])];g=dict(glo=GL(T,(.80,1.08)))
    if v=='S':
        a=[(0,q()),(.09,q(x=.02,y=-.045,b=(-2,-1,-2),hd=-1)),(c1,q(x=-.02,y=-.15,b=(-6,-4,-6),hd=-3,w=120,tw=62,sh=(.0,-.18,0,.06,0),fR=(-.27,.05,0),fL=(.09,0,0)))]
        b=[(c1,r(x=-.02,y=.10,b=(9,6,9),hd=5,R=(178,166),w=128,tw=-74,gr=.12,sh=(-.04,-.06,0,.06,0),fR=(.28,.05,0),fL=(-.08,0,0))),(.36,r(x=-.10,y=-.14,b=(5,3,6),hd=1,R=(197,190),w=196,tz=12,gr=.30,zw=-.24,sk=2,sh=(-.09,-.37,-3,.08,0),fL=(-.02,.04,-4))),(.60,r(x=-.11,y=-.155,b=(5.5,3,6),hd=1,R=(198,191),w=199,tz=12,gr=.32,zw=-.24,sk=1,sh=(-.09,-.38,-3,.08,0))),(.72,r(x=-.15,y=-.195,b=(8,5,9),hd=2,R=(204,198),w=208,tz=14,gr=.34,zw=-.24,sk=0,sh=(-.11,-.40,-4,.08,0))),
           (.785,r(x=-.01,y=-.18,b=(1,1,1),hd=0,R=(236,242),w=238,tz=44,gr=.42,sk=3,sh=(.0,-.38,-3,.04,0))),(.825,r(x=-0.032,y=-.17,b=(-3,-2,-4),hd=-2,R=(286,292),w=288,tz=60,gr=.24,sk=5,fL=(-0.042,.02,0),sh=(.06,-.35,-2,.0,0))),(HIT,r(x=-0.020,y=-.165,b=(-6,-4,-7),hd=-4,R=(318,322),w=322,tz=33,gr=.18,sk=4,fL=(-0.050,0,0),sh=(.11,-.33,-2,-.02,0))),(.94,r(x=0.015,y=-.18,b=(-7,-5,-8),hd=-4,R=(338,344),w=344,tz=8,gr=.10,sk=-1,fL=(-0.050,0,0),sh=(.13,-.33,-3,-.02,0))),
           (1.06,r(x=0.005,y=-.165,b=(-6,-4,-7),hd=-3,R=(336,342),w=343,tz=-4,gr=.10,sk=-3,fL=(-0.050,0,0),sh=(.12,-.32,-2,-.02,0))),(1.20,r(x=0.000,y=-.165,b=(-6,-4,-7),hd=-3,R=(335,341),w=342,tz=-3,gr=.10,sk=0,fL=(-0.050,0,0),sh=(.12,-.32,-2,-.02,0))),(1.34,r(x=.08,y=-.08,b=(-1,-1,-1),hd=0,R=(282,300),w=404,tz=10,gr=.24,sk=2,fR=(.10,.05,4),fL=(.06,0,0),sh=(.06,-.20,-1,0,0))),(c2,r(x=-0.082,y=.06,b=(5,3,5),hd=2,R=(212,176),w=440,tw=70,gr=.06,sk=2,fR=(.30,.05,0),fL=(-0.132,.03,4),sh=(.0,-.06,0,0,0)))]
        e=[(c2,q(x=.02,y=-.09,b=(-4,-3,-4),hd=-2,w=86,tw=-66,sh=(.03,-.12,0,0,0),fR=(-.24,.04,4),fL=(.08,0,0))),(1.66,q(x=-.02,y=-.045,b=(2,1,2),hd=1,w=95,fR=(-.02,0,0),fL=(.03,.02,2))),(1.76,q(x=-.012,y=-.035,b=(1,1,1),hd=0)),(T,q())]
        a,b,e=back([(0,0),(c1,0),(.36,.26),(.60,.36),(1.20,.36),(1.34,.26),(c2,.14),(1.66,.02),(1.76,0),(T,0)],a,b,e)
        bd={}
    elif v=='F':
        a=[(0,q()),(.09,q(y=-.045,b=(-1,0,-2),hd=0)),(c1,q(x=.01,y=-.17,b=(-2,-1,-3),hd=0,w=118,tw=60,sh=(-.06,-.18,0,.05,0),fR=(-.10,.04,0),fL=(.06,0,0)))]
        b=[(c1,r(x=.0,y=.09,b=(3,2,4),hd=0,R=(196,188),w=128,tw=-70,gr=.10,zw=-.27,sh=(-.12,.0,0,.05,0),fR=(.12,.04,0),fL=(-.06,0,0))),(.36,r(x=.03,y=-.12,b=(3,2,5),hd=1,R=(217,208),w=203,tz=7,gr=.38,zw=-.27,sh=(-.29,-.27,2,.05,0))),(.60,r(x=.032,y=-.135,b=(3,2,5.5),hd=1,R=(218,209),w=206,tz=7,gr=.40,zw=-.27,sh=(-.30,-.28,2,.05,0))),(.72,r(x=.045,y=-.175,b=(4,3,7),hd=2,R=(222,214),w=213,tz=8,gr=.42,zw=-.27,sh=(-.31,-.31,3,.05,0))),
           (.785,r(x=.0,y=-.16,b=(0,0,0),hd=0,R=(236,240),w=234,tz=34,gr=.42,sh=(-.22,-.28,1,.0,0))),(.825,r(x=-.02,y=-.155,b=(-2,-1,-3),hd=-1,R=(256,262),w=256,tz=50,gr=.40,sh=(-.12,-.25,0,-.02,0))),(HIT,r(x=-.04,y=-.15,b=(-4,-2,-6),hd=-2,R=(282,289),w=284,tz=40,gr=.40,sh=(-.03,-.22,-3,-.02,0))),(.94,r(x=-.05,y=-.165,b=(-5,-3,-8),hd=-3,R=(296,304),w=304,tz=26,gr=.40,sh=(.0,-.22,-5,-.02,0))),
           (1.06,r(x=-.045,y=-.155,b=(-4,-3,-7),hd=-2,R=(294,302),w=301,tz=26,gr=.40,sh=(.0,-.21,-4,-.02,0))),(1.20,r(x=-.045,y=-.155,b=(-4,-3,-7),hd=-2,R=(294,302),w=302,tz=26,gr=.39,sh=(.0,-.21,-4,-.02,0))),(1.34,r(x=-.01,y=-.07,b=(0,0,-1),hd=0,R=(262,280),w=404,tz=24,gr=.22,sh=(-.05,-.10,-1,0,0))),(c2,r(x=.01,y=.09,b=(2,1,2),hd=0,R=(205,176),w=446,tw=70,gr=.06,sh=(-.06,.06,0,0,0),fR=(.10,.04,0)))]
        e=[(c2,q(x=.01,y=-.12,b=(-1,0,-2),hd=0,w=92,tw=-66,sh=(.0,-.10,0,0,0),fR=(-.08,.05,0,.1))),(1.66,q(x=-.01,y=-.045,b=(1,.5,1),hd=0,w=94,sh=(0,-.01,0,0,0))),(1.76,q(y=-.03,b=(.5,0,.5),hd=0)),(T,q())]
        bd={}
    else:
        a=[(0,q()),(.09,q(y=-.045,b=(1,0,2),hd=0)),(c1,q(x=-.01,y=-.17,b=(2,1,3),hd=0,w=64,tw=60,sh=(.05,-.18,0,0,0),fR=(.08,.04,0),fL=(-.08,0,0)))]
        b=[(c1,r(x=.0,y=.06,b=(-3,-2,-4),hd=0,R=(-18,-8),w=54,tw=-70,gr=.10,sh=(.16,-.04,0,0,0),fR=(-.10,.04,0),fL=(.10,0,0))),(.36,r(x=-.03,y=-.12,b=(-3,-2,-5),hd=-1,R=(-37,-28),w=-23,tz=6,gr=.38,sh=(.13,-.26,-2,0,0))),(.60,r(x=-.032,y=-.135,b=(-3,-2,-5.5),hd=-1,R=(-38,-29),w=-26,tz=6,gr=.40,sh=(.13,-.27,-2,0,0))),(.72,r(x=-.045,y=-.175,b=(-4,-3,-7),hd=-2,R=(-42,-34),w=-33,tz=8,gr=.42,sh=(.14,-.30,-3,0,0))),
           (.785,r(x=.0,y=-.16,b=(0,0,0),hd=0,R=(-60,-64),w=-58,tz=-32,gr=.42,sh=(.10,-.27,-1,0,0))),(.825,r(x=.02,y=-.155,b=(2,1,3),hd=1,R=(-92,-98),w=-94,tz=-52,gr=.40,sh=(.05,-.24,0,0,0))),(HIT,r(x=.04,y=-.15,b=(4,2,6),hd=2,R=(-126,-134),w=-142,tz=-30,gr=.42,sh=(.0,-.22,3,0,0))),(.94,r(x=.05,y=-.165,b=(5,3,8),hd=3,R=(-142,-152),w=-164,tz=-10,gr=.44,sh=(-.02,-.22,5,0,0))),
           (1.06,r(x=.045,y=-.155,b=(4,3,7),hd=2,R=(-140,-150),w=-162,tz=-8,gr=.44,sh=(-.02,-.21,4,0,0))),(1.20,r(x=.045,y=-.155,b=(4,3,7),hd=2,R=(-139,-149),w=-161,tz=-8,gr=.43,sh=(-.02,-.21,4,0,0))),(1.34,r(x=.01,y=-.07,b=(0,0,1),hd=0,R=(-84,-100),w=-226,tz=-24,gr=.22,sh=(.05,-.10,1,0,0))),(c2,r(x=-.01,y=.06,b=(-2,-1,-2),hd=0,R=(-30,-2),w=-264,tw=70,gr=.06,sh=(.10,.02,0,0,0),fR=(-.10,.04,0)))]
        e=[(c2,q(x=-.01,y=-.12,b=(1,0,2),hd=0,w=88,tw=-66,sh=(.0,-.10,0,0,0),fR=(.08,.05,0,.1))),(1.66,q(x=.01,y=-.045,b=(-1,-.5,-1),hd=0,w=90,sh=(0,-.01,0,0,0))),(1.76,q(y=-.03,b=(-.5,0,-.5),hd=0)),(T,q())]
        bd={}
    return T,segs,play(H,segs,[a,b,e],win={0:(.055,.085,0.),1:(.09,.12,1.)}),dict(snap=.74,hit=HIT,grow=g,**({'bend':bd} if bd else {}))
# ================= ③ 시전: 방패를 땅에 꽂고 지팡이를 두 손으로 높이 들어 초승달을 밝힌다 =================
def cast(H,v):
    T=2.45;S=v=='S';s1,o=(.30,1.88) if S else (.86,1.64);W=v+'C';q=lambda **k:pz(v,**k);r=lambda **k:pz(W,**k);segs=[(0,v,VIS[v]),(s1,W,VIS[W]),(o,v,VIS[v])];g=1. if v!='B' else -1.;dn=-(SH0[v][1]-.588);p=lambda dx=0.,rot=0.,dy=0.:(dx,dn+dy,rot,.0,0);x0=dict(S=.05,F=-.02,B=.02)[v];PS=p(x0,0.);gp=lambda G,dx=0,dy=0:(1,G[0]+dx,G[1]+dy)
    a=[(0,q()),(.12,q(x=.012*g,y=-.02,b=(1.5*g,1*g,1.5*g),hd=1*g,sh=(x0*.4,.05,0,0,0))),(.22,q(x=.03*g,y=-.085,b=(-4*g,-2*g,-4*g),hd=-4*g,sh=p(x0,0,-.012)))]
    if S:
        G0,G1,G2,G3=(-.20,1.46),(.36,1.46),(.35,1.36),(.41,1.80);LH=(-50,20)
        a+=[(s1,q(x=.012,y=-.05,b=(-2,-1,-2),hd=-2,w=PW[v],sh=PS))]
        b=[(s1,r(x=.01,y=-.045,b=(-1,-1,-1),hd=-1,L=LH,w=PW[v],gp=gp(G0),sh=PS)),(.46,r(x=0,y=-.03,b=(1,1,1),hd=0,L=LH,w=90,gp=gp(G1),two=(1,-.20),sh=PS)),(.74,r(x=0,y=-.04,b=(0,0,0),hd=-3,L=LH,w=90,gp=gp(G1,0,-.02),two=(1,-.20),sh=PS)),(.87,r(x=.01,y=-.11,b=(-3,-2,-4),hd=-9,L=LH,w=90,gr=.10,gp=gp(G2),two=(1,-.20),sh=PS)),
           (REL,r(x=-.02,y=.035,b=(4,3,5),hd=13,L=LH,w=88,gr=.40,gp=gp(G3),two=(1,-.24),sk=2,sh=PS)),(1.08,r(x=-.022,y=.02,b=(4,3,5),hd=14,L=LH,w=88,gr=.41,gp=gp(G3,0,.02),two=(1,-.24),sk=1,sh=PS)),(1.48,r(x=-.02,y=.012,b=(3.5,2.5,4.5),hd=12,L=LH,w=88,gr=.40,gp=gp(G3),two=(1,-.24),sh=PS)),
           (1.68,r(x=0,y=-.05,b=(0,0,-1),hd=-2,L=LH,w=90,gp=gp(G1),two=(.8,-.20),sk=-1,sh=PS)),(o,r(x=.01,y=-.05,b=(-1,-1,-1),hd=-1,L=LH,w=PW[v],gp=gp(G0),two=(0,-.20),sh=PS))]
    else:
        G0,G1,G3=((-.40,1.50),(-.28,1.84),(-.10,2.165)) if v=='F' else ((.40,1.50),(.28,1.86),(.10,2.18));LH=(-60,-20) if v=='F' else (-120,-160)
        a+=[(.32,q(x=.012*g,y=-.05,b=(-2*g,-1*g,-2*g),hd=-2*g,sh=PS)),(.48,q(x=-.005*g,y=-.018,b=(1*g,1*g,1*g),hd=1*g,sh=PS)),(.72,q(x=.005*g,y=-.055,b=(-1*g,-1*g,-1*g),hd=-3*g,hp=6*g,sh=PS)),(s1,q(x=.012*g,y=-.125,b=(-2*g,-1*g,-3*g),hd=-4*g,hp=9*g,w=PW[v],sh=PS))]
        b=[(s1,r(x=.01*g,y=-.11,b=(-2*g,-1*g,-2*g),hd=-4*g,hp=8*g,L=LH,w=PW[v],gp=gp(G0),two=(0,-.13),sh=PS)),(.92,r(x=0,y=-.03,b=(0,0,0),hd=0,hp=0,L=LH,w=90+4*g,gr=.08,gp=gp(G1),two=(.75,-.10),sk=2*g,sh=PS)),(REL,r(x=-.008*g,y=.035,b=(2*g,1*g,2*g),hd=0,hp=-15*g,L=LH,w=90,gr=.10,gp=gp(G3),two=(1,-.10),sk=1*g,sh=PS)),(1.08,r(x=-.010*g,y=.022,b=(2*g,1*g,2*g),hd=0,hp=-17*g,L=LH,w=90,gr=.11,gp=gp(G3,0,.02),two=(1,-.10),sh=PS)),(1.44,r(x=-.008*g,y=.015,b=(2*g,1*g,2*g),hd=0,hp=-14*g,L=LH,w=90,gr=.10,gp=gp(G3,0,.01),two=(1,-.10),sh=PS)),
           (1.55,r(x=0,y=-.02,b=(1*g,0,1*g),hd=0,hp=-2*g,L=LH,w=90+4*g,gr=.08,gp=gp(G1),two=(.75,-.10),sh=PS)),(o,r(x=.01*g,y=-.05,b=(-1*g,-1*g,-1*g),hd=-1*g,L=LH,w=PW[v],gp=gp(G0),two=(0,-.13),sh=PS))]
    e=[(o,q(x=.012*g,y=-.055,b=(-2*g,-1*g,-2*g),hd=-1*g,w=PW[v],sh=PS)),(2.0,q(x=.02*g,y=-.06,b=(-3*g,-2*g,-3*g),hd=-2*g,sh=p(x0,0,.01))),(2.16,q(x=-.01*g,y=-.02,b=(1.5*g,1*g,1.5*g),hd=1*g,sh=(x0*.3,.03,0,0,0))),(2.28,q(y=-.022,b=(.5*g,.5*g,.5*g),sh=(0,-.01,0,0,0))),(T,q())]
    def ex(t,i):
        k=smooth((t-REL-.02)/.05)*(1-smooth((t-1.40)/.16))*.6+.35*bump(t,.60,.80,.86,.92);return dict(x=.004*k*S_(t*78),chest=(.6*k*S_(t*70+1),0,0),head=(1.0*k*S_(t*62),0,0)) if i<2 else {}
    return T,segs,play(H,segs,[a,b,e],ex,win={0:(.055,.085,0.),1:(.09,.12,1.)}),dict(snap=.90,hit=REL,grow=dict(glo=GL(T,(.52,.56),(.68,.74),(.80,1.46),(1.51,1.55))))
# ================= 맞음: 방패를 당겨 막으며 밀려난다 =================
def hit(H,v):
    T=.62;q=lambda **k:pz(v,**k);segs=[(0,v,VIS[v])];g=1. if v!='B' else -1.;P0=PL0[v];pp=lambda d:(1,P0[1]+d,0.)
    if v=='S':
        a=[(0,q()),(.045,q(x=-.075,y=-.015,b=(10,8,15),hd=33,pl=pp(-.01),sh=(-.12,.07,10,0,0),sk=-4,fR=(-.02,0,0),fL=(-.03,.04,6))),(.12,q(x=-.185,y=-.045,b=(10,7,11),hd=9,pl=pp(-.07),sh=(-.20,.09,14,0,0),sk=1,fR=(-.19,.03,0),fL=(-.15,.02,3))),(.24,q(x=-.165,y=-.045,b=(3,2,0),hd=-15,pl=pp(-.09),sh=(-.17,.03,7,0,0),sk=1,fR=(-.20,0,0),fL=(-.13,0,0))),(.36,q(x=-.075,y=-.035,b=(-2,-2,-4),hd=-6,pl=pp(-.05),sh=(-.07,-.02,1,0,0),sk=0,fR=(-.13,.04,3),fL=(-.10,.0,0))),(.48,q(x=-.02,y=-.015,b=(-.5,0,-1),hd=-1,pl=pp(-.01),sh=(-.02,-.005,0,0,0),fR=(-.03,.02,0),fL=(-.02,.02,2))),(T,q())];bd={'0':[[0,0,0,0],[.14,3,1,0],[.30,12,5,2],[.45,10,4,1],[T,0,0,0]],'1':[[0,0,0,0],[.32,4,2,0],[T,0,0,0]]}
    else:
        t9=lambda a,b_,c_:TL(-g*a,-g*b_,-g*c_);a=[(0,q()),(.045,q(x=.04*g,y=-.015,b=(-6*g,-4*g,-10*g),hd=-18*g,pl=pp(0),sh=(-.09*g,.03,-7*g,.02,0),tl=t9(10,14,15),sk=2*g)),(.12,q(x=.10*g,y=-.075,b=(-7*g,-5*g,-11*g),hd=-10*g,pl=pp(.02*g),sh=(-.13*g,-.05,-9*g,.02,0),tl=t9(10,13,6),sk=2*g,fL=(.06*g,0,0,-.13))),(.24,q(x=.08*g,y=-.12,b=(-2*g,-1*g,-4*g),hd=4*g,pl=pp(.02*g),sh=(-.075*g,-.14,-4*g,.02,0),tl=t9(-7,-10,-13),fL=(.06*g,0,0,-.13))),(.42,q(x=.01*g,y=-.05,b=(1*g,1*g,1*g),hd=0,sh=(-.02*g,-.01,0,0,0),tl=t9(-2,-3,3),fL=(.02*g,.03,0,-.05))),(T,q())];bd={}
    return T,segs,play(H,segs,[a]),dict(grow=dict(glo=GL(T)),**({'bend':bd} if bd else {}))
# ================= 쓰러짐: 두건 속 빛이 꺼진다. 방패를 땅에 세워 짚은 채 무릎을 꿇고, 지팡이가 손에서 미끄러지고, 몸이 방패 곁으로 기울어 빈 옷처럼 납작해진다 =================
def death(H,v):
    T=2.7;s1=.46;W=dict(S='SG',F='FR',B='BR')[v];q=lambda **k:pz(v,**k);u=lambda **k:pz(W,**k);segs=[(0,v,VIS[v]),(s1,W,VIS[W])];g=1. if v!='B' else -1.;dn=-(SH0[v][1]-.588);dw=-(SH0[W][1]-.588);xs=dict(S=.03,F=-.02,B=.02)[v];X9=SH0[v][0]+xs-SH0[W][0];p=lambda rot=0.,dx=0.,dy=0.:(X9+dx,dw+dy,rot,0,0);P0=PL0[v];pp=lambda d=0.:(1,P0[1]+d,0.)
    if v=='S':
        f=dict(fR=(.10,0,0),fL=(-.06,0,0))
        a=[(0,q()),(.06,q(x=-.055,y=-.02,b=(7,5,10),hd=24,pl=pp(0),sh=(-.08,.04,6,0,0),sk=-3)),(.15,q(x=-.09,y=-.06,b=(5,3,6),hd=8,pl=pp(-.02),sh=(-.09,.03,6,0,0),sk=2,fR=(-.08,.03,0))),(.28,q(x=-.03,y=-.10,b=(-3,-2,-4),hd=-8,pl=pp(-.02),sh=(xs,dn-.012,0,0,0),fR=(-.08,0,0))),(s1,q(x=.03,y=-.24,b=(-9,-6,-9),hd=-14,pl=pp(.02),tw=62,sh=(xs,dn,-1,0,0),fR=(-.20,.03,0),fL=(.05,0,0)))]
        L1,L2,L3=(1,-.06,.42),(.35,-.06,.30),(0,0,0)
        b=[(s1,u(x=.0,y=.0,b=(4,3,4),hd=2,R=(204,152),w=101,tw=-72,pl=(1,-.06,0),lh=L1,sh=p(-1),fR=(.24,.03,0),fL=(-.10,0,0))),(.62,u(x=.02,y=-.30,b=(-2,-2,-3),hd=-16,R=(206,146),w=101,pl=(1,-.05,0),lh=L1,sh=p(-3),**f)),(.74,u(x=.02,y=-.275,b=(0,0,-1),hd=-10,R=(205,148),w=101,pl=(1,-.05,0),lh=L1,sh=p(-2),**f)),(1.06,u(x=.025,y=-.31,b=(-2,-1,-2),hd=-19,R=(206,146),w=102,pl=(1,-.05,0),lh=L1,sh=p(-3),**f)),
           (1.20,u(x=.03,y=-.42,b=(-4,-3,-6),hd=-24,tl=TL(10,13,16),R=(-112,-104),w=118,lh=L2,sh=p(-2),dr=(1,-.42,1.00,.25),**f)),(1.36,u(x=.06,y=-.62,b=(-7,-6,-11),hd=-38,tl=TL(17,20,24),R=(-100,-112),w=146,tz=20,lh=L3,L=(-80,-60),sh=p(-4),dr=(1,-.62,.70,.45),**f)),(1.50,u(x=.09,y=-.82,b=(-10,-9,-15),hd=-50,tl=TL(21,25,30),R=(-120,-140),w=172,tz=30,lh=L3,L=(-60,-40),sh=p(-7),dr=(1,-.78,.21,.60),**f)),(1.60,u(x=.09,y=-.79,b=(-9,-8,-14),hd=-46,tl=TL(20,24,28),R=(-118,-136),w=176,tz=30,lh=L3,L=(-60,-40),sh=p(-6),dr=(1,-.80,.26,.60),**f)),(1.74,u(x=.10,y=-.885,b=(-12,-11,-18),hd=-58,tl=TL(23,27,33),R=(-128,-150),w=180,tz=30,lh=L3,L=(-50,-30),sh=p(-9),dr=(1,-.80,.20,.60),**f)),(2.1,u(x=.105,y=-.915,b=(-13,-12,-19),hd=-62,tl=TL(24,28,35),R=(-130,-152),w=180,tz=30,lh=L3,L=(-50,-30),sh=p(-10),dr=(1,-.80,.19,.60),**f)),(T,u(x=.105,y=-.92,b=(-13,-12,-19),hd=-62,tl=TL(24,28,35),R=(-130,-152),w=180,tz=30,lh=L3,L=(-50,-30),sh=p(-10),dr=(1,-.80,.19,.60),**f))]
        bd={'0':[[0,0,0,0],[1.1,0,0,0],[1.5,34,14,4],[1.75,46,18,6],[T,48,18,6]],'1':[[0,0,0,0],[1.1,0,0,0],[1.5,12,6,2],[1.75,16,8,2],[T,16,8,2]],'2':[[0,0,0,0],[1.1,0,0,0],[1.5,-12,-6,0],[1.75,-18,-6,0],[T,-20,-6,0]],'3':[[0,0,0,0],[1.1,0,0,0],[1.5,-10,-4,0],[1.75,-15,-4,0],[T,-16,-4,0]],'4':[[0,0,0,0],[1.1,0,0,0],[1.5,14,4,0],[1.75,20,6,0],[T,21,6,0]]}
    else:
        F=v=='F';DB=.13;w0=PW[v];w1=112 if F else 68;w2=(150,170,180) if F else (30,10,0);dx=-1. if F else 1.;t9=lambda a_,b_,c_:TL(g*a_,g*b_,g*c_);D=lambda x,y,z:(1,dx*x,y if F else y-DB,z);Y=lambda y:y if F else y-.10*smooth((-y-.3)/.4);B=(lambda *b:b) if F else (lambda *b:tuple(x*2.05 for x in b));h9=(lambda h:h) if F else (lambda h:h*1.75);t8=t9 if F else (lambda a_,b_,c_:TL(a_*.3,b_*.35,c_*.4))
        a=[(0,q()),(.06,q(x=.03*g,y=-.02,b=(-3*g,-2*g,-6*g),hd=-12*g,pl=pp(0),sh=(-.06*g,.04,-5*g,.02,0),tl=t9(-9,-13,-15))),(.15,q(x=.05*g,y=-.06,b=(-4*g,-2*g,-6*g),hd=-4*g,pl=pp(0),sh=(-.07*g,.03,-5*g,.02,0),tl=t9(-7,-9,-3),fL=(.04*g,0,0,-.1))),(.28,q(x=.02*g,y=-.12,b=(1*g,1*g,2*g),hd=3*g,pl=pp(0),sh=(xs,dn-.012,0,0,0),tl=t9(4,6,9),fL=(.04*g,0,0,-.1))),(s1,q(x=.0,y=-.26,b=(0,0,0),hd=2*g,pl=pp(0),sh=(xs,dn,0,0,0),tl=t9(4,6,8),fR=(-.06*g,.03,0),fL=(.04*g,0,0)))]
        r9=(188,100) if F else (-8,80);r8=(-96,-92) if F else (-84,-88);r7=(-130,-150) if F else (-50,-30)
        b=[(s1,u(x=.0,y=-.0,b=(0,0,0),hd=2*g,R=r9,w=w0,pl=pp(0),sh=p(),fR=(.06*g,.03,0),tl=t9(4,5,6))),(.62,u(x=.0,y=-.26,b=(-1*g,-1*g,-1*g),hd=-4*g,R=r9,w=w0,pl=pp(0),sh=p(),tl=t9(7,10,14))),(.74,u(x=.0,y=-.235,b=(0,0,0),hd=-2*g,R=r9,w=w0,pl=pp(0),sh=p(),tl=t9(5,8,10))),(1.06,u(x=.0,y=-.26,b=(-1*g,-1*g,-1*g),hd=-5*g,R=r9,w=w0,pl=pp(0),sh=p(),tl=t9(8,11,16))),
           (1.20,u(x=.01*g,y=-.34,b=B(-3*g,-2*g,-4*g),hd=h9(-10*g),R=r8,w=w1,sh=p(1*g),dr=D(.56,1.0 if F else 1.13,.15),tl=t8(12,15,20))),(1.36,u(x=.04*g,y=Y(-.54),b=B(-6*g,-5*g,-9*g),hd=h9(-24*g),R=r8,w=w2[0],tz=14*g,sh=p(3*g),dr=D(.70,.66 if F else .79,.35*g),tl=t8(17,20,26))),(1.50,u(x=.07*g,y=Y(-.74),b=B(-9*g,-8*g,-14*g),hd=h9(-40*g),R=r7,w=w2[1],tz=20*g,sh=p(6*g),dr=D(.80,.20,.45*g),tl=t8(20,24,30))),(1.60,u(x=.07*g,y=Y(-.71),b=B(-8*g,-7*g,-13*g),hd=h9(-36*g),R=r7,w=w2[1]+(4 if F else -4),tz=20*g,sh=p(5*g),dr=D(.82,.25,.45*g),tl=t8(19,23,28))),(1.74,u(x=.08*g,y=Y(-.79),b=B(-10*g,-9*g,-16*g),hd=h9(-46*g),R=r7,w=w2[2],tz=20*g,sh=p(8*g),dr=D(.82,.19,.45*g),tl=t8(22,26,32))),(2.1,u(x=.085*g,y=Y(-.82),b=B(-11*g,-10*g,-17*g),hd=h9(-50*g),R=r7,w=w2[2],tz=20*g,sh=p(9*g),dr=D(.82,.18,.45*g),tl=t8(23,27,34))),(T,u(x=.085*g,y=Y(-.825),b=B(-11*g,-10*g,-17*g),hd=h9(-50*g),R=r7,w=w2[2],tz=20*g,sh=p(9*g),dr=D(.82,.18,.45*g),tl=t8(23,27,34)))]
        o9=lambda m,n:[[0,0,0,0],[1.1,0,0,0],[1.5,m*.75,n*.75,0],[1.75,m,n,0],[T,m*1.04,n,0]];bd={'0':o9(40,14),'1':o9(14,6),'2':o9(-14,-6),'3':o9(-36,-12)}
        if not F:bd={'0':o9(24,10),'1':o9(4,2),'2':o9(-26,-8),'3':o9(-50,-14),'4':o9(-40,-14)}
    ms=[[0,1.],[.05,1.25],[.12,.70],[.20,1.05],[.42,.95],[.60,.80],[.68,1.05],[.78,.55],[.88,.80],[1.0,.30],[1.12,.001],[T,.001]]
    gc=dict(thL=[[0,1],[1.30,1],[1.52,.001],[T,.001]]) if v=='S' else {}      # 앞에 세웠던 다리는 옷 속으로 스러진다
    return T,segs,play(H,segs,[a,b],win={0:(.09,.12,.5)}),dict(grow=dict(glo=GL(T),msk=ms,**gc),bend=bd)
def bake1(K,dur,segs,fn,fps=30):
    N=int(round(dur*fps))+1;T=np.arange(N)/fps;ix=[max(i for i,g in enumerate(segs) if t>=g[0]-1e-6) for t in T];out={n:([],[]) for n in K.bn if K.R.P[n] is not None};cut=[i for i in range(N-1) if ix[i]!=ix[i+1]]
    for k in range(N):
        v=segs[ix[k]][1];Lq,_,W,P=K.solve(v,fn(T[k],ix[k]));Lp=K.local(W,K.plate(v,W,P)[0])
        for n in out:out[n][0].append(Lp[n]);q=m2q(Lq[n]);o=out[n][1];o.append(-q if o and q@o[-1]<0 else q)
    tr={}
    for n,(p,q) in out.items():
        p=np.array(p);q=np.array(q);r=K.R.J[n]-K.R.J[K.R.P[n]];tp=np.abs(p-r).max()>1e-4;tq=np.abs(q-np.array([0,0,0,1])).max()>1e-4
        if tp or tq:tr[n]=(p if tp else None,q)
    return (T,tr),dict(cut=cut,vis=[[round(g[0],3),g[2],g[1]] for g in segs])
def wbend(v):
    """걸을 때 내딛는 허벅지가 옷자락을 밀고, 뒤로 간 다리가 뒷자락을 끈다"""
    o={0:[],1:[],2:[],3:[]}
    for k in range(13):
        p=k/12;t=round(p*TW,4);sR,lR,_=gait(p-.03,.6);sL,lL,_=gait(p+.47,.6);fw,bk=max(sR,sL,0),min(sR,sL,0);r=lambda *a:[t,*(round(x,2) for x in a)]
        if v=='S':o[0].append(r(11*fw,5*fw,2*fw));o[1].append(r(5*fw+2*bk,3*fw,0));o[2].append(r(5*bk+1*fw,3*bk,0));o[3].append(r(9*bk,5*bk,3*bk))
        else:a,b=(lL,lR) if v=='F' else (lR,lL);o[0].append(r(2+5*a,3*a,2*a));o[1].append(r(3*a,2*a,0));o[2].append(r(-1-3*b,-2*b,0));o[3].append(r(-3-5*b,-3*b,-2*b))
    for q in o.values():q[-1][1:]=q[0][1:]
    return {str(k):q for k,q in o.items()}
GEN=dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death);SAG=dict(F=1,FR=1,FA=1,FC=1,FS=1,B=-1,BR=-1,BA=-1,BS=-1,BC=-1)
def all_clips(C):
    K=KinO(C);H=Hum(K,SAG);out={};meta={}
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(H,v),{}),walk=(TW,walk9(H,v),dict(speed=VW))).items():
            c,x=bake1(K,dur,[(0,v,VIS[v])],fn,fps=15 if n=='idle' else 30);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],grow=dict(glo=GL(dur)),**m,**(dict(bend=wbend(v)) if n=='walk' else {}))
        for n,g in GEN.items():
            dur,segs,fn,m=g(H,v);c,x=bake1(K,dur,segs,fn);out[n+v]=c;meta[n+v]=dict(**m,**x)
    return out,meta
