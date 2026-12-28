"""gw.py: 작업 원본이 없는 보스의 큰 동작을 게임 모델의 동작에서 다시 짓는다.
있던 동작의 때를 늘이고 거꾸로 돌리고 이어 붙인 뒤(같은 보기끼리), 엉덩이·상체·팔 각도를 더하고 발은 땅에 다시 붙인다."""
import json,math,numpy as np
from scipy.interpolate import PchipInterpolator as Pch
S_,C_=np.sin,np.cos;PI2=2*math.pi;DG=180/math.pi
smooth=lambda u:(lambda x:x*x*(3-2*x))(float(np.clip(u,0,1)))
def pulse(t,a,b,c,d):return smooth((t-a)/max(b-a,1e-6))*(1-smooth((t-c)/max(d-c,1e-6)))
def track(keys):
    a=[(k[0],np.atleast_1d(np.asarray(k[1],float))) for k in sorted(keys,key=lambda q:q[0])];t=np.array([k[0] for k in a]);y=np.stack([k[1] for k in a]);f=Pch(t,y) if len(t)>1 else None;return lambda x:y[0].copy() if f is None else f(min(max(x,t[0]),t[-1]))
def qm(a,b):
    x,y,z,w=a;X,Y,Z,W_=b;return np.array([w*X+x*W_+y*Z-z*Y,w*Y-x*Z+y*W_+z*X,w*Z+x*Y-y*X+z*W_,w*W_-x*X-y*Y-z*Z])
qz=lambda d:np.array([0,0,math.sin(d/DG/2),math.cos(d/DG/2)]);qx=lambda d:np.array([math.sin(d/DG/2),0,0,math.cos(d/DG/2)]);qy=lambda d:np.array([0,math.sin(d/DG/2),0,math.cos(d/DG/2)]);qc=lambda q:np.array([-q[0],-q[1],-q[2],q[3]])
def qr(q,v):u=q[:3];return v+2*np.cross(u,np.cross(u,v)+q[3]*v)
def sl(a,b,u):
    d=float(a@b);b=-b if d<0 else b;d=abs(d)
    if d>.9995:r=a+(b-a)*u;return r/np.linalg.norm(r)
    h=math.acos(min(1,d));return (math.sin((1-u)*h)*a+math.sin(u*h)*b)/math.sin(h)
wrap=lambda a:(a+math.pi)%(2*math.pi)-math.pi;a2=lambda v:math.atan2(v[1],v[0]);zang=lambda q:2*math.atan2(q[2],q[3])
class Src:
    def __init__(s,f):
        d=json.load(open(f));s.d=d;s.P={n['n']:n['p'] for n in d['nodes'] if not n['mesh']};s.J={n['n']:(np.array(n['t'],float),np.array(n['q'],float)) for n in d['nodes']};s.bn=[n['n'] for n in d['nodes'] if not n['mesh'] and n['n']!='root'];s.X=d['ex'];o=[];w=list(s.bn)      # 부모가 먼저 오게
        while w:
            for n in list(w):
                if s.P[n] in(None,'root') or s.P[n] in o:o.append(n);w.remove(n)
        s.bn=o;s.C={}
        for c,T in d['clips'].items():
            m=s.X['clips'][c];q={}
            for n in s.bn:
                v=T.get(n,{});q[n]=(np.array(v['p'],float) if 'p' in v else None,np.array(v['q'],float) if 'q' in v else None)
            t=np.array(next(v['tq'] for v in T.values() if len(v.get('tq',[]))>1));
            t=np.array(max((v.get(k,[]) for v in T.values() for k in('tq','tp')),key=len),float)
            for n in s.bn:   # 성기게 담은 뼈(초당 15장 따위)는 온 때로 펴 둔다
                v=T.get(n,{});p,r=q[n]
                if p is not None and 2<len(p)!=len(t):tt=np.array(v.get('tp',v.get('tq')),float);p=np.stack([np.interp(t,tt,p[:,k]) for k in range(3)],1)
                if r is not None and 2<len(r)!=len(t):
                    tt=np.array(v['tq'],float);o9=[]
                    for x in t:i=int(np.clip(np.searchsorted(tt,x+1e-6)-1,0,len(tt)-2));o9.append(sl(r[i],r[i+1],min(1.,max(0.,(x-tt[i])/(tt[i+1]-tt[i])))))
                    r=np.array(o9)
                q[n]=(p,r)
            s.C[c]=(t,q,set(m.get('cut',[])),m['vis'],m)
    def vis(s,c,t):return [g for g in s.C[c][3] if t>=g[0]-1e-6][-1]
    def sample(s,c,t):
        T,q,cut,vis,m=s.C[c];dt=T[1]-T[0];t=float(np.clip(t,0,T[-1]));i=min(int(t/dt+1e-6),len(T)-2);u=min(1.,max(0.,(t-T[i])/dt));g=s.vis(c,t)
        if i in cut:
            a,b=s.vis(c,T[i]),s.vis(c,T[i+1])
            if a[2]!=b[2]:u=0. if g[2]==a[2] else 1.
        o={}
        for n in s.bn:p,r=q[n];o[n]=((p[i]*(1-u)+p[i+1]*u if len(p)>2 else p[0]) if p is not None else s.J[n][0],(sl(r[i],r[i+1],u) if len(r)>2 else r[0]) if r is not None else s.J[n][1])
        return g[2],tuple(g[1]),o
    def fk(s,o):
        W={}
        for n in s.bn:
            p,q=o[n];pa=s.P[n]
            if pa in(None,'root'):W[n]=(p.copy(),q)
            else:P,Q_=W[pa];W[n]=(P+qr(Q_,p),qm(Q_,q))
        return W
def warp(W):
    a=np.array([(q[0],q[1]) for q in W],float);f=Pch(a[:,0],a[:,1]);return lambda t:float(f(min(max(t,a[0,0]),a[-1,0])))
def build(R,T,parts,ad=None,legs=(('thR','shR','ftR','fR'),('thL','shL','ftL','fL')),slots=None,over=None,fps=30,ext=.9985):
    """parts=[(시작, 잇는 길이, 동작, 시간표)]. ad={'x','y':엉덩이, 'fR','fL':(dx,dy,돌림), 뼈:각도, '뼈@':(dx,dy)} 값마다 열쇠나 함수. slots(t,보기,켜)로 보이는 켜를 바꾸고 over(t,자세,세계) 로 마지막에 덧쓴다"""
    P=[(a,x,c,warp(w)) for a,x,c,w in parts];n=len(P);A={k:(v if callable(v) else track(v)) for k,v in (ad or {}).items()}
    def ws(t):
        w=[1.]+[0.]*(n-1)
        for k in range(1,n):
            u=smooth((t-P[k][0])/P[k][1])
            for j in range(k):w[j]*=1-u
            w[k]=u
        return w
    def pose(t):
        w=ws(t);D=[(a,)+R.sample(P[k][2],P[k][3](t)) for k,a in enumerate(w) if a>1e-5];b=max(D,key=lambda d:d[0]);v,sl9=b[1],b[2];o={};E=[d for d in D if d[1][:1]==v[:1]]
        for m in R.bn:
            p=np.zeros(3);q=None;s=0.
            for a,_,_,z in E:p=p+a*z[m][0];s+=a;q=z[m][1] if q is None else sl(q,z[m][1],a/s)
            o[m]=(p/s,q)
        W0=R.fk(o);g=lambda k,d=0.:(float(np.ravel(A[k](t))[0]) if k in A else d)
        for k in A:
            if k in('x','y','fR','fL') or k[0]=='_':continue
            if k[-1]=='@':d=np.ravel(A[k](t));m=k[:-1];o[m]=(o[m][0]+np.r_[d[:2],d[2] if len(d)>2 else 0.],o[m][1])
            elif k[-1]=='X':m=k[:-1];o[m]=(o[m][0],qm(qx(g(k)),o[m][1]))
            elif k[-1]=='Y':m=k[:-1];o[m]=(o[m][0],qm(qy(g(k)),o[m][1]))
            else:o[k]=(o[k][0],qm(qz(g(k)),o[k][1]))
        o['hips']=(o['hips'][0]+np.array([g('x'),g('y'),0.]),o['hips'][1]);W=R.fk(o)
        for th,sh,ft,f in legs:
            d=np.r_[np.ravel(A[f](t)) if f in A else np.zeros(3),np.zeros(3)][:3];tg=W0[ft][0][:2]+d[:2];an=zang(W0[ft][1])+d[2]/DG;H=W[th][0][:2];Pq=W['hips'][1] if R.P[th]=='hips' else W[R.P[th]][1];l1=np.linalg.norm(o[sh][0][:2]);l2=np.linalg.norm(o[ft][0][:2])
            k0=W0[sh][0][:2]-W0[th][0][:2];e0=W0[ft][0][:2]-W0[sh][0][:2];sg=np.sign(k0[0]*e0[1]-k0[1]*e0[0]) or 1.;r=tg-H;D=np.linalg.norm(r);D9=min(D,(l1+l2)*ext);r=r/max(D,1e-6);co=np.clip((l1*l1+D9*D9-l2*l2)/(2*l1*D9),-1,1);a1=a2(r)-sg*math.acos(co);K_=H+l1*np.array([C_(a1),S_(a1)]);F_=H+r*D9;a3=a2(F_-K_)
            wt=a1-a2(o[sh][0]);ws9=a3-a2(o[ft][0]);o[th]=(o[th][0],qz((wt-zang(Pq))*DG));o[sh]=(o[sh][0],qz((ws9-wt)*DG));o[ft]=(o[ft][0],qz((an-ws9)*DG))
        W=R.fk(o)
        if over:over(t,o,W)
        return v,tuple(slots(t,v,sl9)) if slots else sl9,o
    N=int(round(T*fps))+1;ts=np.arange(N)/fps;tr={m:([],[]) for m in R.bn};vs=[]
    for t in ts:
        v,s9,o=pose(float(t));vs.append(v)
        for m in R.bn:
            p,q=o[m];y=tr[m][1];tr[m][0].append(p);y.append(-q if y and q@y[-1]<0 else q)
    g=np.arange(0,T+1e-9,1/480);vis=[]      # 보기와 켜가 바뀌는 때
    for t in g:
        w=ws(t);k=int(np.argmax(w));z=R.vis(P[k][2],P[k][3](t));v=z[2];s9=tuple(slots(t,v,tuple(z[1])) if slots else z[1])
        if not vis or (list(s9),v)!=(vis[-1][1],vis[-1][2]):vis.append([math.floor(float(t)*1e4+1e-6)/1e4,list(s9),v])
    at=lambda t:[q for q in vis if t>=q[0]-1e-6][-1][2];cut=[i for i in range(N-1) if at(ts[i])!=at(ts[i+1])]
    out={}
    for m in R.bn:
        p,q=np.array(tr[m][0]),np.array(tr[m][1]);e={}
        if np.abs(p-R.J[m][0]).max()>1e-4:e['p']=np.round(p,5).tolist()
        if np.abs(q-R.J[m][1]).max()>1e-4:e['q']=np.round(q,6).tolist()
        if e:out[m]=e
    mx=0.
    for m in R.bn:      # 한 장면(1/30초)에 크게 튀는 곳
        q=np.array(tr[m][1]);a=2*np.degrees(np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1)));a[[i for i in cut]]=0;i=int(a.argmax())
        if a[i]>75:print('  빠른 곳',m,round(float(ts[i]),2),round(float(a[i])),'도/30분의 1초')
    return dict(t=[round(float(x),5) for x in ts],tr=out),dict(cut=cut,vis=vis)
