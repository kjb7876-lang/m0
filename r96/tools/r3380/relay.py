"""relay.py: 게임 모델(GLB)만으로 몸을 다시 짓는다(R3381~).
 ① glb 의 뼈를 body3 의 몸틀(Fig)에 물린다 → 사람 움직임 기록으로 서기·걷기를 새로 굽는다
 ② 있던 공격·큰 동작은 안무를 그대로 두고 몸 겹을 얹는다: 골반이 먼저, 가슴, 팔, 짐 차례로 / 가슴과 골반 비틀기 / 어깨와 고관절의 앞뒤 자리 / 디딘 발은 그대로 두고 다리만 다시 푼다
 순서: node gwex.mjs 모델 ex/x.json → python3 boss_x.py → node gwpk.mjs 모델 out.json 새모델"""
import sys,math,json,numpy as np
sys.path[:0]=['/tmp/e1','/tmp/bkA']
import body3 as B
from body3 import *
from gw import Src
from scipy.interpolate import PchipInterpolator as Pch
def qM(q):
    x,y,z,w=np.asarray(q)/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
FLIP=dict(R='L',L='R');SWn=lambda n,a,l:n[:-1]+FLIP[n[-1]] if (a and n[:-1] in('arm','fore','hand')) or (l and n[:-1] in('th','sh','ft')) else n   # 팔과 다리의 이름이 따로 뒤바뀐 모델이 있다(맘몬)
CORE=['hips','spine','chest','neck','head']+[a+x for x in 'RL' for a in('arm','fore','hand','th','sh','ft')]
class Glb:
    """모델 하나: 뼈, 동작, 보기마다 선 자세. K 로서 body3.Fig 에 들어간다"""
    def __init__(s,ex):
        s.S=Src(ex);s.bn=['root']+s.S.bn;s.R=s;s.P={n:(s.S.P[n] or 'root') for n in s.S.bn};s.P['root']=None;s.base=['S','F','B'];s.W0={};s.P0={};s.vs={}
        for v in s.base:
            W,P,_=s.fk('idle'+v,0.);s.W0[v],s.P0[v]=W,P;s.vs[v]=s.S.C['idle'+v][3][0][1]
        right=dict(S=-1,F=-1,B=1);s.sw={v:(s.P0[v]['armR'][0]-s.P0[v]['armL'][0])*right[v]<0 for v in s.base}   # 이름의 좌우가 사람의 좌우와 다른 보기
        s.swl=dict(s.sw)
        if 'thR' in s.P0['F']:
            for v in 'FB':s.swl[v]=(s.P0[v]['thR'][0]-s.P0[v]['thL'][0])*right[v]<0
            s.swl['S']=s.swl['F']
        ch=dict(arm='fore',fore='hand',th='sh',sh='ft');X=s.S.X.get('reach',{});s.J={n:np.zeros(3) for n in s.bn};s.T={n:np.zeros(3) for n in s.bn}
        for n in CORE:
            c=ch.get(n[:-1]);s.T[n]=s.S.J[c+n[-1]][0] if c and c+n[-1] in s.S.J else np.array(X.get(n,[0,-.14,0]) if n[:4]=='hand' else [0,.2,0],float)
    def fk(s,c,t):
        k=(c,round(t,4));h=s.__dict__.setdefault('mem',{})
        if k not in h:h[k]=s._fk(c,t)
        return h[k]
    def _fk(s,c,t):
        v,g,o=s.S.sample(c,t);W={'root':np.eye(3)};P={'root':np.zeros(3)};s.o=o
        for n in s.S.bn:p,q=o[n];pa=s.P[n];W[n]=W[pa]@qM(q);P[n]=P[pa]+W[pa]@p
        return W,P,v
    def solve(s,v,c):
        r=lambda d:{SWn(n,s.sw[v],s.swl[v]):x for n,x in d.items()};return None,None,r(s.W0[v]),r(s.P0[v])
def local(K,W,P):
    o={}
    for n in K.S.bn:pa=K.P[n];o[n]=(W[pa].T@(P[n]-P[pa]),W[pa].T@W[n])
    return o
class Out:
    def __init__(s,K):s.K=K;s.clips={};s.meta={}
    def put(s,name,T,fn,meta,fps=30):
        """fn(t) → (W, P)"""
        K=s.K;N=int(round(T*fps))+1;ts=np.minimum(np.arange(N)/fps,T);tr={n:([],[]) for n in K.S.bn}
        for t in ts:
            o=local(K,*fn(float(t)))
            for n,(p,M) in o.items():
                q=m2q(M);y=tr[n][1];tr[n][0].append(p);y.append(-q if y and q@y[-1]<0 else q)
        out={}
        for n,(p,q) in tr.items():
            p,q=np.array(p),np.array(q);J=K.S.J[n];e={}
            if np.abs(p-J[0]).max()>1e-4:e['p']=np.round(p,5).tolist()
            if np.abs(q-J[1]).max()>1e-4 and np.abs(q+J[1]).max()>1e-4:e['q']=np.round(q,6).tolist()
            if e:out[n]=e
        s.clips[name]=dict(t=[round(float(x),5) for x in ts],tr=out);s.meta[name]=meta
    def save(s,f):json.dump(dict(clips=s.clips,meta=s.meta),open(f,'w'))
# ---- ① 새로 굽기
class Fig2(Fig):
    """좌우 이름이 뒤바뀐 보기를 풀어 주고, 몸에 덧달린 뼈(짐, 사슬)는 원래 동작의 부모 기준 값을 따르게 한다"""
    def __init__(s,K,**k):super().__init__(K,**k);s.M=K;s.FOL=[];s.KEEP={}
    def pose(s,v,p,ex=None):
        W,P=s.solve(v,p,ex)
        W,P=({SWn(n,s.K.sw[v],s.K.swl[v]):x for n,x in d.items()} for d in(W,P))
        return W,P
FLAT=set()   # 등짐처럼 크고 납작한 것: 몸이 옆으로 비틀리거나 숙여도 판이 돌지 않고, 앞뒤 자리도 지킨다
def planar(K,W,P,W0,P0,n,pa):
    r=roll(W[pa]@W0[pa].T);M=Rz(r);o=M@(P0[n]-P0[pa]);q=P[pa]+o;q[2]=P0[n][2];return M@W0[n],q
def hang(K,W,P,src,add=None):
    """덧달린 뼈를 src(W,P: 원래 동작의 한 순간) 의 부모 기준 값으로 다시 매단다. add={뼈:(도, dx, dy)}"""
    W0,P0=src
    for n in K.S.bn:
        if n in CORE:continue
        pa=K.P[n];W[n],P[n]=planar(K,W,P,W0,P0,n,pa) if n in FLAT else (W[pa]@(W0[pa].T@W0[n]),P[pa]+W[pa]@(W0[pa].T@(P0[n]-P0[pa])))
        if add and n in add:a=np.r_[np.ravel(add[n]),0,0][:3];W[n]=Rz(a[0])@W[n];P[n]=P[n]+np.array([a[1],a[2],0.])
    return W,P
def tilt_only(K,v,W,P,n='load',k=.35):
    """등에 멘 짐은 몸통이 옆으로 비틀릴 때 판자처럼 얇아지지 않게 비틀림을 k 만 따른다"""
    return W,P
def rebend(m,k):
    """되풀이 시간이 k 배로 바뀐 만큼 자락 휘는 표의 때를 늘인다"""
    m=json.loads(json.dumps(m))
    if 'bend' in m:m['bend']={a:[[round(q[0]*k,4)]+q[1:] for q in b] for a,b in m['bend'].items()}
    if 'grow' in m:m['grow']={a:[[round(q[0]*k,4)]+q[1:] for q in b] for a,b in m['grow'].items()}
    return m
def fresh(K,F,O,c,v,T,at,ex=None,wp=None,**meta):
    """자세 함수 at(t) 를 보기 v 의 되풀이 동작 c 로 굽는다"""
    T0=float(K.S.C[c+v][0][-1]);m=rebend(K.S.C[c+v][4],T/T0);m.update(meta);m.pop('cut',None) if not m.get('cut') else 0
    def one(t):
        F.ov=None;e=ex(v,t) if ex else {};add=e.pop('_add',None);W,P=F.pose(v,at(t),e);w0=K.fk(c+v,t/T*T0)[:2];W,P=hang(K,W,P,w0,add);behind(K,v,W,P);return wp(v,t,W,P) if wp else (W,P)
    O.put(c+v,T,one,m)
# ---- ② 몸 겹
def seg(K,c,t):
    """t 가 든 그림 칸의 (시작, 끝)"""
    V=K.S.C[c][3];a=[g[0] for g in V if t>=g[0]-1e-6][-1];b=[g[0] for g in V if g[0]>a+1e-6];return a,(min(b) if b else K.S.C[c][0][-1]+1)
BACK={}   # 짐 뼈: 몸이 앞뒤로 움직여도 늘 몸 뒤에(등 보기에서는 앞에) 있게 한다
UP=('hips','spine','chest','neck','head','armR','armL')
def behind(K,vw,W,P,k=1.15):
    for n in FLAT:
        if n not in P:continue
        d=[0.]
        for m in UP:
            if m not in P:continue
            tip=np.array([0,.25,0]) if m=='head' else np.zeros(3);d.append(float((P[m]+W[m]@tip-K.P0[vw][m]-K.W0[vw][m]@tip)[2]))
        dz=(max(d) if vw=='B' else min(d))*k;ch=[n]+[c for c in K.S.bn if c not in CORE and K.P[c]==n];grp={n};
        for c in K.S.bn:
            if K.P[c] in grp:grp.add(c)
        for c in grp:P[c]=P[c]+np.array([0,0,dz])
def roll(D):return math.degrees(math.atan2(D[1,0]-D[0,1],D[0,0]+D[1,1]))
def autoyaw(K,c,amp=20.,lead=.05,sg=.055):
    """옆 동작에서 두 손의 앞뒤 차이로 가슴이 돌았을 각을 읽는다: 앞으로 나간 손의 어깨가 앞으로"""
    T=K.S.C[c][0][-1];ts=np.arange(0,T+1e-6,1/60);y=[];last=0.
    for t in ts:
        W,P,v=K.fk(c,float(t));r,l=('handL','handR') if K.sw['S'] else ('handR','handL')
        if v[0] in 'SP':last=math.tanh((P[r][0]-P[l][0])/.55)
        y.append(last)
    y=np.array(y);y=y-y[0]*(1-ts/T)-y[-1]*ts/T;j=np.arange(-15,16);w=np.exp(-.5*(j/60/sg)**2);w/=w.sum();y=np.convolve(np.pad(y,15,'edge'),w,'valid');win=np.clip(np.minimum(ts,T-ts)/.15,0,1);return lambda t:float(np.interp(min(t+lead,T),ts,y*win))*amp
def curve(Kk):
    f=Pch([a for a,_ in Kk],[b for _,b in Kk]);a,b=Kk[0][0],Kk[-1][0];return lambda t:float(f(min(max(t,a),b)))
LD=dict(hips=.075,spine=.058,chest=.042,neck=.02,head=.0,arm=.0,fore=-.012,hand=-.024)
RIGID=False   # 뼈의 길이를 어느 동작도 정하지 않는 모델(교주의 인장)은 다리 길이를 줄이지 않는다
class Layer:
    """있던 동작에 몸 겹을 얹는다"""
    def __init__(s,K,F,lag=None,load=()):s.K=K;s.F=F;s.lead={**LD,**(lag or {})};s.load=dict(load)
    def fk(s,c,t,t0):
        """그림이 바뀌는 자리를 넘지 않게 t0 의 그림 칸 안에서만 읽는다"""
        a,b=seg(s.K,c,t0);T=s.K.S.C[c][0][-1];t=min(max(t,a+(1e-4 if a else 0),0.),b-1e-3 if b<=T else T);return s.K.fk(c,t)
    def make(s,c,yaw=None,pel=None,k=1.,shift=None,crouch=None,head=.55,wide=1.,fade=(.14,.14),arm=.026,armt=None,tilt=None,feet=None,rise=0.,loop=False,froll=None):
        """yaw(t) = 가슴을 비트는 도(사람의 오른어깨가 앞으로 +), pel(t) = 골반(없으면 가슴의 .55 배를 먼저). k = 차례의 세기, shift(t) = 골반을 더 옮길 (x, y)"""
        K,F=s.K,s.F;T=float(K.S.C[c][0][-1]);yaw=yaw or (lambda t:0.);ld=s.lead
        S_fk=(lambda c,t,t0:K.fk(c,t%T)) if loop else s.fk   # 되풀이 동작은 끝과 처음을 이어 읽는다
        def one(t):
            e=k if loop else min(1.,max(0.,t/fade[0]))*min(1.,max(0.,(T-t)/fade[1]))*k;Q={}
            def g(n):
                d=round((armt(t)-t if armt and n[:-1] in('arm','fore','hand') else 0.)+ld.get(n if n in ld else n[:-1],0.)*e,4) if n in CORE else round(-s.load.get(n,0.)*e,4)
                if d not in Q:Q[d]=S_fk(c,t+d,t)
                return Q[d]
            W0,P0,v=S_fk(c,t,t)
            if arm:   # 팔이 한 칸에 반 바퀴씩 도는 것을 고르게: 앞뒤 순간의 각을 이어 붙여 섞는다
                W0=dict(W0);dt=arm*.55;hs={};tA=t+(armt(t)-t if armt else 0.)
                if armt:
                    for n in CORE:
                        if n[:-1] in('arm','fore','hand'):W0[n]=S_fk(c,tA,t)[0][n]
                for j in range(-4,5):
                    if j:hs[j]=S_fk(c,tA+j*dt*min(e+.02,1.),t)[0]
                up=dict(fore='arm',hand='fore');new={}   # 아래팔과 손은 윗마디에 견준 각으로 섞는다(반 바퀴를 어느 쪽으로 돌지 헷갈리지 않게)
                for n in CORE:
                    if n[:-1] not in('arm','fore','hand') or n not in W0:continue
                    pn=up.get(n[:-1]);pn=pn and pn+n[-1];ang=lambda M:roll(M[n])-(roll(M[pn]) if pn else 0.);r0=ang(W0);acc=0.;ws=1.
                    for d in(-1,1):
                        q=r0;tot=0.
                        for j in range(1,5):x=ang(hs[d*j]);tot+=(x-q+180)%360-180;q=x;w=math.exp(-.5*(j*.55)**2);acc+=w*tot;ws+=w
                    new[n]=(new[pn] if pn else 0.)+acc/ws
                W0.update({n:Rz(a9)@W0[n] for n,a9 in new.items()})
            vw=v[0] if v[0] in 'SFB' else 'S';V=Ry(90. if v[0]=='P' else F.FACE[vw]);sw=K.sw[vw];W={'root':np.eye(3)};P={'root':np.zeros(3)}
            tl=tilt(t) if tilt else 0.;TL=dict(hips=.25*tl,spine=.65*tl,chest=tl,neck=.6*tl,head=.2*tl);AR=Rz(.8*tl);yc=yaw(t);yp=pel(t) if pel else .55*yaw(t+.045*e if loop else min(t+.045*e,T));dy=dict(hips=yp,spine=(yp+yc)/2,chest=yc,neck=yc*(1-head*.6),head=yc*(1-head))
            at=lambda q,n,pa:q[0][pa].T@(q[1][n]-q[1][pa])   # 부모 기준 자리
            now=(W0,P0)
            for n in K.S.bn:
                pa=K.P[n];q=g(n);w=q[0][n];b=n[:-1]
                if n in dy:
                    r=roll(w@K.W0[vw][n].T) if vw==v[0] else roll(w);W[n]=Rz(r+TL.get(n,0.))@Ry(dy[n])@Rz(-r)@w
                    if n=='hips':P[n]=np.array([q[1][n][0],P0[n][1]*.6+q[1][n][1]*.4,q[1][n][2]])+(np.r_[shift(t),0.][:3] if shift else 0.)+np.array([0,rise*max(0.,K.P0[vw]['hips'][1]-q[1][n][1]),0])
                    else:P[n]=P[pa]+W[pa]@at(g(pa),n,pa)
                elif b in('arm','th') and n[-1] in 'RL':
                    top='chest' if b=='arm' else 'hips';y=dy[top];sg=-1. if (n[-1]=='R')!=(sw if b=='arm' else K.swl[vw]) else 1.;hw=F.sw if b=='arm' else F.hw;z=V@np.array([sg*hw*wide,0,0]);off=P0[n]-P0[top]
                    ex=Ry(y)@z-z-(Ry(y)-np.eye(3))@np.array([off[0],0,0]);ou=math.copysign(1,off[0]);m=ex[0]*ou
                    if b=='arm':m=min(m,.02) if m>0 else max(m,-.08)
                    P[n]=P[pa]+W[pa]@at(g(top),n,pa)+np.array([m*ou,0.,0.]);W[n]=W0[n].copy() if b=='th' else AR@(W0[n] if arm else w)
                elif n in CORE:W[n]=AR@(W0[n] if arm else w) if b in('fore','hand') else w.copy();P[n]=P[pa]+W[pa]@at(now,n,pa)
                elif n in FLAT:W[n],P[n]=planar(K,W,P,q[0],q[1],n,pa)
                else:W[n]=W[pa]@(q[0][pa].T@w);P[n]=P[pa]+W[pa]@at(q,n,pa)
            # 다리: 발은 원래 자리, 골반이 옮겨 간 만큼 무릎을 다시 푼다
            for x in 'RL':
                th,sh,ft='th'+x,'sh'+x,'ft'+x
                if th not in K.P or ft not in K.P:continue
                tg=P0[ft]+(np.r_[feet(t,x),0.][:3] if feet else 0.);H=P[th];a0=P0[sh]-P0[th];b0=P0[ft]-P0[sh];l1=float(np.hypot(*a0[:2]));l2=float(np.hypot(*b0[:2]));sg=math.tanh((a0[0]*b0[1]-a0[1]*b0[0])/(.05*l1*l2))   # 거의 곧게 편 다리에서 무릎이 반대로 홱 꺾이지 않게
                r=tg[:2]-H[:2];D=float(np.hypot(*r));rr=float(np.hypot(*(P0[ft]-P0[th])[:2]))/(l1+l2)-(.30 if v[0] in 'SP' else .07);f9=min(1.,D/max((l1+l2)*rr,1e-6));f9=1. if RIGID else f9;l1*=f9;l2*=f9;D9=min(max(D,abs(l1-l2)+1e-4),(l1+l2)*.9995);r=r/max(D,1e-6);co=np.clip((l1*l1+D9*D9-l2*l2)/(2*l1*D9),-1,1);a1=math.atan2(r[1],r[0])-sg*math.acos(co);kn=H[:2]+l1*np.array([math.cos(a1),math.sin(a1)]);an=H[:2]+r*D9
                da=a1-math.atan2(a0[1],a0[0]);db=math.atan2(an[1]-kn[1],an[0]-kn[0])-math.atan2(b0[1],b0[0]);W[th]=Rz(math.degrees(da))@W0[th];P[sh]=P[th]+np.r_[kn-H[:2],a0[2]];W[sh]=Rz(math.degrees(db))@W0[sh];P[ft]=P[sh]+np.r_[an-kn,b0[2]];W[ft]=Rz(froll(t,x))@W0[ft] if froll else W0[ft]
                for n in K.S.bn:
                    if n not in CORE and K.P[n] in(th,sh,ft):pa=K.P[n];q=g(n);W[n]=W[pa]@(q[0][pa].T@q[0][n]);P[n]=P[pa]+W[pa]@at(q,n,pa)
            behind(K,vw,W,P);return W,P
        return T,one
def dock(K,c,T,fn,start,end=True,len_=.26,head=None):
    """동작의 처음과 끝을 새 선 자세 start()=(W,P) 에 이어 붙인다(그림이 바뀌기 전까지만)"""
    V=K.S.C[c][3];a=min(head or len_,V[1][0]-.02 if len(V)>1 else len_);b=min(len_+.06,T-V[-1][0]-.02 if len(V)>1 else len_+.06);S=local(K,*start())
    def one(t):
        W,P=fn(t);k=1-ease(t,0,a) if t<a else (ease(t,T-b,T) if end and t>T-b else 0.)
        if k<=0:return W,P
        o=local(K,W,P);W2={'root':np.eye(3)};P2={'root':np.zeros(3)}
        for n in K.S.bn:pa=K.P[n];p,M=o[n];p0,M0=S[n];W2[n]=W2[pa]@slerp(M,M0,k);P2[n]=P2[pa]+W2[pa]@(p*(1-k)+p0*k)
        return W2,P2
    return one
