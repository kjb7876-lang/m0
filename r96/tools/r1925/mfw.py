"""파란불 역주행 목격자 동작 틀(이 폴더 전용): 원화를 바꾸는 순간 두 자세를 한가운데서 저절로 맞대고, 등짐과 표지는 용수철로 한 박자 늦게 따라오고, 손은 신호나 짐 밧줄을 붙잡는다.
조종값 더함말: wR/wL=(무게,X,Y,손 돌림) 손목을 세상 자리에, sR/sL=(무게,dx,dy,손 돌림) 손목을 가슴 신호에, kR/kL=(무게,gx,gy,손 돌림) 손목을 짐에, pw=(무게,X,Y,각도) 짐을 세상 자리에, rt 표지 덜컹임(도), hal 짐 옮김, eR/eL 팔꿈치 뒤집기"""
import sys;sys.path[:0]=['/tmp/pup','/tmp/b72']
from hum import *
from card import EL
UP=('hips','spine','chest','head','halo','vent','tri','lamp','sig','armR','foreR','handR','armL','foreL','handL')
Z0={**{k:0. for k in ('x','y','rt','eR','eL','lagk',*UP)},'hal':(0.,0.),**{k:(0.,0.,0.,0.) for k in('footR','footL','sR','sL','kR','kL','wR','wL','pw')}}
def E(**k):q=dict(Z0);q.update(k);return q
R_=lambda a:np.array([[C_(a),-S_(a)],[S_(a),C_(a)]])
def f1(c,n):return float(np.ravel(c.get(n,0.))[0])
def f4(c,n):return np.r_[np.ravel(c.get(n,0.)),np.zeros(4)][:4]
class KinL(Kin):
    """조각은 깊이(z)만큼 위로 올려 두었다(눈높이 18도에서 원화 제자리에 보이게). 뼈가 크게 돌면 그 올린 몫까지 함께 돌아 팔·손·짐이 관절에서 최대 20cm 어긋난다.
    굽을 때(Lp) 뼈 자리를 그만큼 거꾸로 옮겨, 화면에서는 조각이 언제나 제 관절을 가운데로 돌게 한다. 동작을 짜는 셈(W, P)은 그대로"""
    LB=('head','dim','sig','soff','armR','foreR','handR','armL','foreL','handL',*(a+b for a in('pk','ve','tr','la') for b in 'BF'))
    SH=dict(KS=('S','W','SP','SA'),HS=('S','W','SP','SA'),KF=('F','FP','FA'),HF=('F','FP','FA'),KB=('B','BP','BA'))
    def __init__(s,C):
        super().__init__(C,[]);X=C.M.arrays();Z,W9=X[0][:,2],X[4];s.Z={};s.T9={}
        for nm,a,b in C.M.tag:
            if '_' not in nm:continue
            q,v=nm.rsplit('_',1);vs=s.SH.get(v,(v,))
            if q=='torso':s.T9[v]=float(Z[a:b].mean())
            for n in {k for w in W9[a:b] for k,x in w.items() if x>.99 and k in s.LB}:
                z=float(np.mean([Z[i] for i in range(a,b) if W9[i].get(n,0)>.99]))
                for u in vs:s.Z.setdefault(u,{}).setdefault(n,z)
    def solve(s,v,c):
        Lq,Lp,W,P=super().solve(v,c);z=s.Z.get(v,{});I=np.eye(2);f=lambda n,h:(R2(zang(W[n])-s.C.mat(v,n)[0])-I)@np.array([0.,h*math.tan(EL)]);Et=f('chest',s.T9.get(v,0.));Q={}
        for n in s.bn:
            pa=s.R.P[n];Q[n]=Et-f(n,z[n]) if n in z else np.zeros(2)
            if pa is not None:
                d=Q[n]-Q[pa]
                if np.abs(d).max()>1e-6:Lp[n]=Lp[n]+W[pa].T@np.r_[d,0.]
        return Lq,Lp,W,P
def arm(H,v,c,k,A,rot,w,W,P,flip=False):
    """팔 두 마디로 손목을 세상 자리 A 에. rot: 쉬는 손 방향에서 돌린 각도(도, 세상 기준)"""
    a,b,e,l1,g1,l2,g2=H.b[v]['a'+k];B=H.K.base[v];pa=H.K.R.P[a];W0,P0=H.base(v);Q=P[a][:2];k1=P0[b][:2]-P0[a][:2];k2=P0[e][:2]-P0[b][:2];sg=-1 if k1[0]*k2[1]-k1[1]*k2[0]>0 else 1
    if flip:sg=-sg
    d1,d2=two(Q,np.asarray(A,float),l1,l2,sg);t1=d1-g1;t2=d2-g2;tp=zang(W[pa]);te=zang(W0[e])+rad(rot)
    for n,x in {a:deg(wrap(t1-tp-B[a][0])),b:deg(wrap(t2-t1-B[b][0])),e:deg(wrap(te-t2-B[e][0]))}.items():
        q=f1(c,n);c[n]=np.array([q+w*deg(wrap(rad(x-q)))])
def upper(H,v,c):
    """짐과 손을 제자리에 놓은 조종값(다리는 아직)"""
    c={k:np.atleast_1d(np.asarray(x,float)).copy() for k,x in c.items()};K=H.K;W0,P0=H.base(v);w,X,Y,an=f4(c,'pw')
    if w>.001:
        q=dict(c);q['hal']=np.zeros(2);q['halo']=np.zeros(1);_,_,W,P=K.solve(v,q);c['hal']=np.ravel(c.get('hal',np.zeros(2)))*(1-w)+w*(np.array([X,Y])-P['halo'][:2]);c['halo']=np.array([f1(c,'halo')*(1-w)+w*(an+deg(zang(W0['halo'])-zang(W['halo'])))])
    if any(f4(c,n)[0]>.001 for n in('sR','sL','kR','kL','wR','wL')):
        _,_,W,P=K.solve(v,c)
        for s in 'RL':
            for n,b in(('s'+s,'sig'),('k'+s,'halo')):
                q=f4(c,n)
                if q[0]>.001:r=zang(W[b])-zang(W0[b]);arm(H,v,c,s,P[b][:2]+R_(r)@q[1:3],q[3]+(deg(r) if b=='halo' else .6*deg(r)),float(q[0]),W,P,f1(c,'e'+s)>.5)
            q=f4(c,'w'+s)
            if q[0]>.001:arm(H,v,c,s,q[1:3],q[3],float(q[0]),W,P,f1(c,'e'+s)>.5)
    return c
def legs(H,v,c):
    """발을 땅에 못박는다. 옆 원화는 화면 안에서 무릎을 굽히고, 앞뒤 원화는 무릎을 보는 쪽으로 굽히며 몸이 옆으로 흔들려도 발은 제자리"""
    c={k:np.atleast_1d(np.asarray(x,float)).copy() for k,x in c.items()};_,_,W,P=H.K.solve(v,c);W0,P0=H.base(v);fl=f1(c,'flat')
    for x in 'RL':
        f=f4(c,'foot'+x);a,b,e,l1,g1,l2,g2=H.b[v][x]
        if v in H.sag:
            g=H.sag[v];h=max(.12,P[a][1]-(P0[e][1]+f[1]));k1=abs(P0[a][1]-P0[b][1]);k2=abs(P0[b][1]-P0[e][1]);d1,d2=two(np.zeros(2),np.array([f[3],-h]),k1,k2,1.);u1=d1+math.pi/2;u2=d2+math.pi/2;al=math.atan2(f[0]-(P[a][0]-P0[a][0]),h)
            q={a:np.array([-deg(zang(W['hips'])-zang(W0['hips']))+deg(al),0.,-g*deg(u1)]),b:np.array([0.,0.,-g*deg(u2-u1)]),e:np.array([-deg(al)*.8,0.,g*deg(u2)-g*f[2]])}
            if fl>.001:
                z=dict(c);H.chain(v,z,x,f[:2],f[2],1.,W,P)
                for n in q:q[n]=q[n]*(1-fl)+np.r_[z[n],np.zeros(2)][:3]*fl
            c.update(q)
        else:H.chain(v,c,x,f[:2],f[2],1.,W,P)
    return c
def match(H,v,W,P,ft,vo):
    """다른 원화(vo)의 세상 자세 W,P 를 원화 v 의 조종값으로 옮긴다. ft: 그 원화의 발 조종값"""
    K=H.K;B=K.base[v];W0,P0=H.base(v);V0,Q0=H.base(vo);c={}
    for n in UP:
        pa=K.R.P[n];th=zang(W[n]);tp=zang(W[pa]) if pa!='root' else 0.;c[n]=np.array([deg(wrap(th-tp-B[n][0]))])
    c['x']=np.array([P['hips'][0]-P0['hips'][0]]);c['y']=np.array([P['hips'][1]-P0['hips'][1]]);c['hal']=np.zeros(2);_,_,_,q=K.solve(v,c);c['hal']=P['halo'][:2]-q['halo'][:2]
    for s in 'RL':
        f=ft[s];r=f[2]+(deg(wrap(zang(V0['ft'+s])-zang(W0['ft'+s]))) if v not in H.sag and vo not in H.sag else 0.);d=Q0['ft'+s][:2]+f[:2]-P0['ft'+s][:2];c['foot'+s]=np.r_[d,r,f[3]]
    return c
NM=(*UP,'x','y','hal','footR','footL')
class Play:
    """한 동작. parts: 원화마다 열쇠 [(시각,{조종값})]. tau: 원화를 바꾸기 앞뒤로 맞대는 시간"""
    def __init__(s,H,segs,parts,T,loop=False,extra=None,tau=(.07,.08),mid=.5,step=.05,lag=1.,fn=None):
        s.H=H;s.segs=segs;s.T=T;s.loop=loop;s.ex=extra;s.tau=tau;s.mid=mid;s.step=step;s.fn=fn;s.Q=[keyed([(t,dict(d)) for t,d in p]) for p in parts] if parts else None;s.J={};n=int(round(T*120))+1;s.g=np.arange(n)/120.;s.ix=[max(i for i,q in enumerate(segs) if t>=q[0]-1e-6) for t in s.g]
        for i in range(1,len(segs)):
            t=segs[i][0];o=[]
            for j in(i-1,i):v=segs[j][1];c=s.up(t,j);_,_,W,P=H.K.solve(v,c);o.append((v,c,W,P,{x:f4(c,'foot'+x) for x in 'RL'}))
            A,B=o;s.J[i]=(t,A[1],match(H,A[0],B[2],B[3],B[4],B[0]),B[1],match(H,B[0],A[2],A[3],A[4],A[0]))
        s.L=s.lag(lag) if lag else None
    def up(s,t,i):
        c=s.fn(t,i) if s.fn else s.Q[i](t)
        if s.ex:c=add(c,s.ex(t,i))
        return upper(s.H,s.segs[i][1],c)
    def body(s,t,i):
        """손·짐까지 놓고, 원화를 바꾸는 둘레에서는 두 자세의 한가운데로"""
        c=s.up(t,i);a,b=s.tau
        for k,sd in((i+1,0),(i,1)):
            if k in s.J:
                t0,cA,mA,cB,mB=s.J[k];u=(t-(t0-a))/a if sd==0 else 1-(t-t0)/b
                if 0<u<=1.0001:
                    w=(s.mid if sd==0 else 1-s.mid)*u*u;C,M=(cA,mA) if sd==0 else (cB,mB)
                    for n in NM:
                        x=np.ravel(M[n]);y=np.ravel(C.get(n,0.));m=max(len(x),len(y));x=np.r_[x,np.zeros(m-len(x))];y=np.r_[y,np.zeros(m-len(y))];d=x-y
                        if n in UP:d=np.array([deg(wrap(rad(q))) for q in d])
                        z=np.ravel(c.get(n,0.));z=np.r_[z,np.zeros(max(0,m-len(z)))];z[:m]+=d*w
                        if n[:4]=='foot' and np.hypot(d[0],d[1])>.03:z[1]+=s.step*S_(math.pi*(.5*u if sd==0 else .5*u))
                        c[n]=z
        return c
    def lag(s,k):
        """몸통이 돈 각도와 옮긴 자리를 짐·표지·머리·손이 저마다의 용수철로 늦게 따라간다"""
        K=s.H.K;G=[];h=1/120.
        for t,i in zip(s.g,s.ix):c=s.body(t,i);_,_,W,P=K.solve(s.segs[i][1],c);W0,P0=s.H.base(s.segs[i][1]);hv=[max(f4(c,'s'+x)[0],f4(c,'k'+x)[0],f4(c,'w'+x)[0]) for x in 'RL'];G.append([deg(zang(W['chest'])),P['chest'][0],P['chest'][1],deg(zang(W['halo'])),deg(zang(W['foreR'])),deg(zang(W['foreL'])),f4(c,'pw')[0],*hv,P['halo'][0],P['halo'][1]])
        G=np.array(G);n=len(G)
        for j in(0,3,4,5):G[:,j]=np.degrees(np.unwrap(np.radians(G[:,j])))
        sp=lambda x,f,z:(spring(x[:-1,None],h,f,z,0,True)[:,0] if s.loop else spring(x[:,None],h,f,z)[:,0]);S9=lambda x,f,z:(lambda y:np.r_[y,y[0]] if s.loop else y)(sp(x,f,z));cl=lambda x,m:m*np.tanh(x/m)
        ch,cx,cy,ha,fr,flh,pw,wR,wL,hx,hy=G.T;free=1-.75*pw
        dx=hx-S9(hx,3.0,.5);dy=hy-S9(hy,3.4,.4)
        pk=cl(.75*(S9(ha,2.3,.42)-ha)+42*dx,13)*free;H9=ha+pk
        o=dict(halo=pk,vent=cl(.55*(S9(H9,3.4,.32)-H9)+34*dx,12),tri=cl(1.0*(S9(H9,4.0,.2)-H9)+60*dx+70*dy,20),lamp=cl(.85*(S9(H9,3.3,.22)-H9)+40*dx-80*dy,18),head=cl(.40*(S9(ch,3.2,.5)-ch),8),handR=cl(.35*(S9(fr,5.,.4)-fr),12)*(1-wR),handL=cl(.35*(S9(flh,5.,.4)-flh),12)*(1-wL))
        if not s.loop:w=1-np.clip((s.g-(s.T-.26))/.22,0,1);w=w*w*(3-2*w);o={a:b*w for a,b in o.items()}
        return {a:b*k for a,b in o.items()}
    def __call__(s,t,i):
        c=s.body(t,i);r=f1(c,'rt')
        if s.L:
            for n,y in s.L.items():c[n]=np.atleast_1d(np.asarray(c.get(n,0.),float)).copy();c[n][0]+=float(np.interp(t,s.g,y))
        if abs(r)>.01:
            for n,(k,w,p) in dict(tri=(1.,9.3,0.),lamp=(.85,8.1,1.3),vent=(.4,7.0,2.1),halo=(.13,6.1,.6)).items():c[n]=np.atleast_1d(np.asarray(c.get(n,0.),float)).copy();c[n][0]+=r*k*S_(PI2*w*t+p)
        return legs(s.H,s.segs[i][1],c)
def jump(H,p):
    """원화를 바꾸는 순간 관절이 튀는 거리(cm)"""
    o=[]
    for i in range(1,len(p.segs)):
        t=p.segs[i][0];Q=[]
        for j,u in((i-1,t-1e-4),(i,t+1e-4)):v=p.segs[j][1];_,_,W,P=H.K.solve(v,p(u,j));Q.append(P)
        o.append((round(t,2),p.segs[i-1][1]+'→'+p.segs[i][1],{n:round(100*float(np.hypot(*(Q[0][n][:2]-Q[1][n][:2])))) for n in('hips','chest','head','halo','sig','handR','handL','ftR','ftL')}))
    return o
