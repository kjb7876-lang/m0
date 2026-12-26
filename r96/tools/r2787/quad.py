"""네 발 몹 공용: 뼈대(rigq), 네 다리 몸 풀이(두 마디 IK), 걷기 발 자취, 굽기. 앞 +Z, 오른쪽 -X.
자세는 선 자세에 더하는 값: hip=옮김, hipR·che·nek·hed=각(숙임+, 돌기, 기울기), body=발 자리를 몸 기준으로 따르는 정도(0~1, 옆으로 누울 때 1), FR·FL·BR·BL=발(옆,위,앞,발끝 숙임), 그 밖의 뼈 이름=각 또는 dict(e=,t=,s=)."""
import math,numpy as np
from lib import *
from mo import *
from moves import m2q,world,track
from art import *
TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k));C_=lambda p,k=0.:math.cos(TAU*(p-k));SX={'R':-1,'L':1};LEG=('FR','FL','BR','BL');I3=np.eye(3)
def rigq(hip,chest,neck,head,nose,F,B,tail=(),extra=(),pf='chest',pb='hips'):
    """F·B = (어깨, 팔꿈치, 발목, 발끝) 을 +X 로 적으면 양쪽에 놓는다. tail = 꼬리 점들, extra = (이름, 시작, 끝, 부모)"""
    R=Rig();A=R.add;A('root',V(0,0,0),V(0,.1,0));A('hips',V(*hip),V(*chest),'root');A('chest',V(*chest),V(*neck),'hips');A('neck',V(*neck),V(*head),'chest');A('head',V(*head),V(*nose),'neck');R.LG={};R.scaled=()
    for k in LEG:
        q=[V(*p)*V(SX[k[1]],1,1) for p in (F if k[0]=='F' else B)];R.LG[k]=q;A('u'+k,q[0],q[1],pf if k[0]=='F' else pb);A('l'+k,q[1],q[2],'u'+k);A('f'+k,q[2],q[3],'l'+k)
    for i in range(len(tail)-1):A('t%d'%i,V(*tail[i]),V(*tail[i+1]),'hips' if i==0 else 't%d'%(i-1))
    R.NT=max(0,len(tail)-1)
    for n,a,b,p in extra:A(n,V(*a),V(*b),p)
    return R
def w_q(k,a=.06,b=.24,c=.44,d=.60,e=.90):
    """다리 무게(0 어깨 ~ 1 발목)"""
    pa='chest' if k[0]=='F' else 'hips';return lambda t:ramp(t,[(a,pa),(b,'u'+k),(c,'u'+k),(d,'l'+k),(e,'l'+k),(1.,'f'+k)])
def w_trunk(R,z0=None,z1=None):
    """몸통 무게: 뒤(hips) → 앞(chest)"""
    a,b=R.J['hips'][2],R.J['chest'][2];z0=a+.35*(b-a) if z0 is None else z0;z1=b+.15*(b-a) if z1 is None else z1;return lambda p,i=0,j=0:ramp(p[2],[(z0,'hips'),(z1,'chest')])
def step(p,stride,lift,duty=.60):
    """걸음 한 바퀴 p(0~1): 디딤은 앞→뒤로 고르게, 뜸은 뒤→앞으로. (앞, 위, 발끝 숙임)"""
    p=p%1.
    if p<duty:q=p/duty;return stride*(.5-q),0.,0.
    q=(p-duty)/(1-duty);s=q*q*(3-2*q);return stride*(-.5+s),lift*math.sin(math.pi*q)**.9,30*math.sin(math.pi*min(1,q*1.6))*(1 if q<.62 else 0)
def rmix(A,B,t):
    """두 회전 사이를 t 만큼"""
    D=A.T@B;w=math.acos(float(np.clip((np.trace(D)-1)/2,-1,1)))
    if w<1e-6:return B
    v=np.array([D[2,1]-D[1,2],D[0,2]-D[2,0],D[1,0]-D[0,1]])/(2*math.sin(w)+1e-9);v/=np.linalg.norm(v)+1e-12;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);q=w*t;return A@(I3+math.sin(q)*K+(1-math.cos(q))*K@K)
class Quad:
    def __init__(s,R,base={},floor=True):
        s.R=R;s.J=R.J;s.base=base;s.LOG={};s.LIFT={};s.warn={}
    def solve(s,c):
        J=s.J;R=s.R;W={'root':I3};P={'root':J['root'].copy()};out={}
        g=lambda k,n=3:np.r_[np.atleast_1d(np.asarray(c.get(k,0.),float)),np.zeros(6)][:n]
        def fk(n,Rl):
            pa=R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]);W[n]=W[pa]@Rl
        L0=g('hip');W['hips']=E(*g('hipR'));P['hips']=J['hips']+L0;fk('chest',E(*g('che')));fk('neck',E(*g('nek')));fk('head',E(*g('hed')));Tx={};Sc={}
        for k in LEG:
            h,kn,a,t=R.LG[k];pa=R.P['u'+k];H=P[pa]+W[pa]@(h-J[pa]);d=g(k,5);T=t+V(d[0],d[1],d[2])+E(d[3],d[4],0)@(a-t) if k in getattr(R,'digi',()) else a+V(d[0],d[1],d[2]);bd=float(g('body')[0])
            if bd>0:T=T*(1-bd)+(P['hips']+W['hips']@((t+V(*d[:3])+E(d[3],d[4],0)@(a-t) if k in getattr(R,'digi',()) else a+V(*d[:3]))-J['hips']))*bd
            l1=np.linalg.norm(kn-h);l2=np.linalg.norm(a-kn);v=T-H;D=np.linalg.norm(v);mx=(l1+l2)*.9995;mn=abs(l1-l2)+.02
            if D>mx:s.warn[k]=max(s.warn.get(k,0),round(D-mx,3));T=H+v/D*mx;v=T-H;D=mx
            if D<mn:T=H+v/D*mn;v=T-H;D=mn
            u=v/D;r0=nz(a-h);pl0=nz((kn-h)-r0*((kn-h)@r0));pl=W[pa]@pl0;pl=nz(pl-u*(pl@u));ca=np.clip((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1);K=H+u*(l1*ca)+pl*(l1*math.sqrt(max(0,1-ca*ca)))
            fr=lambda ax,p:np.stack([np.cross(p,ax),p,ax],1);sd0=np.cross(pl0,r0);sd=np.cross(pl,u)
            def al(a0,b0,a1,b1):
                x0=nz(b0-a0);x1=nz(b1-a1);F0=np.stack([sd0,np.cross(x0,sd0),x0],1);F1=np.stack([sd,np.cross(x1,sd),x1],1);return F1@F0.T
            P['u'+k]=H;W['u'+k]=al(h,kn,H,K);P['l'+k]=K;W['l'+k]=al(kn,a,K,T);P['f'+k]=T;W['f'+k]=E(d[3],d[4],0) if bd<=0 else rmix(E(d[3],d[4],0),W['hips']@E(d[3],d[4],0),bd)
        for n in R.order:
            if n in W:continue
            v=c.get(n,(0,0,0));v=v if isinstance(v,dict) else {'e':v};pa=R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]+np.asarray(v.get('t',(0,0,0)),float));W[n]=W[pa]@E(*np.asarray(v.get('e',(0,0,0)),float))
            if n in R.scaled:Sc[n]=np.ones(3)*np.asarray(v.get('s',1.),float)
        for n in R.order:
            pa=R.P[n]
            if pa:out[n]=(W[pa].T@(P[n]-P[pa]),W[pa].T@W[n],Sc.get(n,np.ones(3)))
            else:out[n]=(P[n],W[n],np.ones(3)*np.asarray(c.get('flat',1.),float))
        return out
    def keyed(s,K):
        """[(시각, {값})…] 없는 값은 앞뒤를 부드럽게 잇고, 처음·끝에 안 적은 값은 0(크기는 1)"""
        ch={};dd={b for _,d in K for b,v in d.items() if isinstance(v,dict)}
        for t,d in K:
            for b,v in d.items():
                v={'e':v} if b in dd and not isinstance(v,dict) else v
                for kk,x in (v.items() if isinstance(v,dict) else [('',v)]):ch.setdefault((b,kk),[]).append((t,np.atleast_1d(np.array(x,float))))
        for (b,kk),L in ch.items():
            n=max(len(v) for _,v in L);L[:]=[(t,np.r_[v,np.zeros(n-len(v))]) for t,v in L];z=np.ones(n) if kk=='s' or b=='flat' else np.zeros(n)
            if L[0][0]>0:L.insert(0,(0.,z))
        def f(t):
            o={}
            for (b,kk),L in ch.items():
                v=track(L,t) if len(L)>1 else L[0][1]
                if kk:o.setdefault(b,{})[kk]=v
                else:o[b]=v
            return o
        return f
    def author(s,CLIP,verbose=True):
        R=s.R;out={}
        for n,fn,d,lp in CLIP:
            fps=60 if n=='Attack' else 30;K=int(round(d*fps))+1;ts=np.linspace(0,d,K);o={b:([],[],[] if b in R.scaled else None) for b in R.order};s.warn={}
            for i,t in enumerate(ts):
                c=dict(fn(t))
                if n in s.LIFT:c['hip']=np.asarray(c.get('hip',(0,0,0)),float)+V(0,float(np.interp(t,np.linspace(0,d,len(s.LIFT[n])),s.LIFT[n])),0)
                q=s.solve(c)
                for b in R.order:
                    T,r,z=q[b];u=m2q(r);L=o[b][1]
                    if L and L[-1]@u<0:u=-u
                    o[b][0].append(T);L.append(u)
                    if o[b][2] is not None:o[b][2].append(z)
            out[n]=(ts,{b:(np.array(a),np.array(q),np.array(z) if z is not None else None) for b,(a,q,z) in o.items()});Ps=[];Ws=[]
            for i in range(K):
                w=world(R,out[n],i);Ps.append({b:(w[b]@np.r_[R.J[b],1])[:3] for b in R.order});Ws.append({b:w[b][:3,:3] for b in R.order})
            s.LOG[n]=(Ps,Ws)
            if s.warn and verbose:print(n,'다리가 모자람',s.warn)
        return out
def plus(*ds):
    """자세 더하기"""
    o={}
    for d in ds:
        for b,v in d.items():
            if isinstance(v,dict) or isinstance(o.get(b),dict):
                v=v if isinstance(v,dict) else {'e':v};q=o.get(b,{});q=dict(q) if isinstance(q,dict) else {'e':q}
                for k,x in v.items():
                    x=np.asarray(x,float);q[k]=(q[k]*x if k=='s' else q[k]+x) if k in q else x
                o[b]=q
            else:
                v=np.atleast_1d(np.asarray(v,float));a=o.get(b);o[b]=v if a is None else (lambda n:np.r_[a,np.zeros(n-len(a))]+np.r_[v,np.zeros(n-len(v))])(max(len(a),len(v)))
    return o
