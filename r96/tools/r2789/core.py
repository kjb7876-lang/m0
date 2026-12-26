"""사람 꼴이 아닌 몹(수정·알·점액·의자)의 공용 뼈대 움직임: 뼈마다 {이름:(앞뒤,좌우,기울기 도[, x,y,z 옮김 m])} 를 시간표로 적는다.
hips 만 세상 기준, 나머지는 부모 기준. lag 에 적은 뼈는 몸의 기울기와 앞뒤 움직임을 늦게 따라온다(끌리는 꼬리·술)."""
from gate import *
from mo import *
S_=lambda p,k=0.:math.sin(2*math.pi*(p-k))
f6=lambda v:np.r_[np.asarray(v,float),np.zeros(6-len(v))]
def bones(M_=None,**L):
    """L = 이름=(자리, 끝, 부모). root 는 저절로"""
    R=Rig();R.add('root',V(0,0,0),V(0,.1,0));[R.add(n,V(*a),V(*b),p) for n,(a,b,p) in L.items()];return R
def rot(a,d):K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);r=math.radians(d);return np.eye(3)+math.sin(r)*K+(1-math.cos(r))*K@K
def pt(x,y,X0=0.):
    """옆그림 화소 → 몸 자리(m)"""
    return V(X0,(488-y)/KG,(x-256)/KG)
def facet(n,ph=0.,k=.8,saw=(),amp=.05):
    """각진 결정: n 각 기둥 단면 + 비늘처럼 겹친 단(saw = 단이 끝나는 자리들)"""
    c=math.cos(pi/n);q0=[0,*saw,1]
    def f(th,v):
        a=(th-ph)%(2*pi/n)-pi/n;r=1-k*(1-c/np.cos(a))/(1-c)*(1-c);i=max(0,int(np.searchsorted(q0,v,'right'))-1);return r*(1+(amp*((v-q0[i])/(q0[i+1]-q0[i]))**1.4 if i<len(saw) else 0))
    return f
class Core:
    def __init__(s,R,base={},lag={},spin={}):
        """spin = {뼈: 도는 축} — 그 뼈의 첫 값은 그 축을 도는 각도(톱니바퀴)"""
        s.R=R;s.spin={k:nz(np.asarray(v,float)) for k,v in spin.items()};s.J=R.J;s.base={k:f6(v) for k,v in base.items()};s.lag=lag;s.LOG={};s.LIFT={};s.CLIP=[]
    def add(s,*D):
        """쉬는 자세에 여러 움직임을 더한다"""
        o={k:v.copy() for k,v in s.base.items()}
        for d in D:
            for k,v in d.items():o[k]=o.get(k,np.zeros(6))+f6(v)
        return o
    def keyed(s,K,hold=False):
        """K = [(때, {뼈: 값})…] 쉬는 자세(0) 기준 덧값. 적지 않은 칸은 이웃 시간표를 잇는다. 처음은 0, hold 가 아니면 끝도 0"""
        K=[(t,{a:f6(v) for a,v in d.items()}) for t,d in K];N={a for _,d in K for a in d};T={a:[(0.,np.zeros(6))]*(K[0][0]>0)+[(t,d[a]) for t,d in K if a in d] for a in N};e=K[-1][0]
        if not hold:
            for a in N:T[a]=[x for x in T[a] if x[0]<e]+[(e,np.zeros(6))]
        return lambda t:s.add({a:track(v,t) for a,v in T.items()})
    def solve(s,c,y={}):
        P={'root':s.J['root'].copy()};W={'root':np.eye(3)}
        for n in s.R.order:
            if n=='root':continue
            pa=s.R.P[n];v=c.get(n,np.zeros(6))+(f6(y[n]) if n in y else 0);P[n]=P[pa]+W[pa]@(s.J[n]-s.J[pa]+v[3:]);W[n]=W[pa]@(rot(s.spin[n],v[0]) if n in s.spin else E(*v[:3]))
        return P,W
    def bake(s,name,fn,dur,loop,fps=30,ov=4):
        N=int(round(dur*fps))+1;Mn=(N-1)*ov+1;ts=np.linspace(0,dur,Mn);dt=dur/(Mn-1);C=[fn(t) for t in ts];Y={}
        if name in s.LIFT:
            for c,q in zip(C,np.interp(ts,np.linspace(0,dur,len(s.LIFT[name])),s.LIFT[name])):c['hips']=c.get('hips',np.zeros(6))+V(0,0,0,0,q,0)
        hp=np.array([c.get('hips',np.zeros(6)) for c in C]);src=np.stack([hp[:,0]-55*hp[:,5]*0,hp[:,2],hp[:,5]],1)
        for n,(f,z,g,gz,mx) in s.lag.items():
            a=src[:-1] if loop else src;y=spring(a,dt,f,z,0,loop);y=np.vstack([y,y[:1]]) if loop else y;d=(y-src)*V(g,g,0);d[:,0]+=(src[:,2]-y[:,2])*gz;d=np.tanh(d/mx)*mx
            if not loop:
                k=smooth((ts-(dur-.16))/.16)[:,None];d=d*(1-k)
            Y[n]=np.stack([d[:,0],0*d[:,0],d[:,1]],1)
        Ps,Ws=[],[]
        for i,c in enumerate(C):p,w=s.solve(c,{n:Y[n][i] for n in Y});Ps.append(p);Ws.append(w)
        out={};S=range(0,Mn,ov)
        for n in s.R.order:
            if n=='root':out[n]=(None,np.tile(V(0,0,0,1),(N,1)));continue
            pa=s.R.P[n];Q=[m2q(Ws[i][pa].T@Ws[i][n]) for i in S];Tr=np.array([Ws[i][pa].T@(Ps[i][n]-Ps[i][pa]) for i in S])
            for i in range(1,N):
                if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
            out[n]=(Tr if np.abs(Tr-(s.J[n]-s.J[pa])).max()>1e-4 else None,np.array(Q))
        s.LOG[name]=([Ps[i] for i in S],[Ws[i] for i in S]);return np.linspace(0,dur,N),out
    def ground(s,M,lo=-.015,clips=('Idle','Walk','Attack','Hit')):
        """바닥에 끌리는 몸: 가장 낮은 점이 lo 아래로 가는 만큼 몸을 든다(저장해 두고 굽기 때 더함)"""
        pp=[p for p in M.parts if p['tag']!='wire'];VV=np.concatenate([np.asarray(p['P']).reshape(-1,3) for p in pp]);nm=s.R.order;WM=np.zeros((len(VV),len(nm)));i=0
        for p in pp:
            for r in p['W']:
                for w in r:
                    for k,v in w.items():WM[i,nm.index(k)]+=v
                    i+=1
        WM/=WM.sum(1,keepdims=True);s.gnd=(VV,WM,lo,clips)
    def _lift(s,n,Ps,Ws,loop):
        VV,WM,lo,_=s.gnd;q=[]
        for P_,W_ in zip(Ps,Ws):
            y=np.zeros(len(VV))
            for j,b in enumerate(s.R.order):y+=WM[:,j]*(((VV-s.J[b])@W_[b].T)[:,1]+P_[b][1])
            q.append(max(0,lo-y.min()))
        q=np.array(q);m=len(q);ix=lambda i:(i%(m-1)) if loop else min(max(i,0),m-1);q=np.array([max(q[ix(i+d)] for d in range(-2,3)) for i in range(m)]);q=np.array([sum(q[ix(i+d)]*w for d,w in zip(range(-2,3),(.1,.2,.4,.2,.1))) for i in range(m)]);return q
    def author(s,verbose=True):
        o={}
        for n,f,d,lp in s.CLIP:
            o[n]=s.bake(n,f,d,lp)
            if getattr(s,'gnd',None) and n in s.gnd[3] and n not in s.LIFT:s.LIFT[n]=s._lift(n,*s.LOG[n],lp);o[n]=s.bake(n,f,d,lp)
            if verbose:q={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in o[n][1].items()};k=max(q,key=q.get);print(n.ljust(7),'한 칸 최대',k,round(q[k]),'도')
        return o
def dents(H,ed=.35):
    """껍질의 구멍·창: H = [(각, 자리, 각 반폭, 자리 반폭, 깊이, 테두리 솟음[, 기울기])…] → limb 의 bump(둘레 배율)와 어둠(0~1)"""
    def q(th,v,e):
        a=(th-e[0]+pi)%(2*pi)-pi;t=e[6] if len(e)>6 else 0.;a=a-t*(v-e[1])/e[3]*e[2];return np.sqrt((a/e[2])**2+((v-e[1])/e[3])**2)
    def b(th,v):
        k=np.ones_like(th)
        for e in H:d=q(th,v,e);k=k-e[4]*(1-smooth((d-(1-ed))/ed))+e[5]*np.exp(-((d-1.12)/.16)**2)
        return k
    return b
def disc(M,c,n,up,prof,W,A,cen,r0,g=1.15,nu=28,teeth=0,tag='gear',dens=2.2,mir=1,amp=.13,k=KG,cut=False):
    """바퀴·고리: prof = [(반지름 m, 겉면 쪽 높이 m)…] 안→밖. 그림 = 원화의 가운데 cen 둘레를 r0(반지름 m 기준 화소 배율 k)로 그대로 비춘다"""
    c,n,up=[np.asarray(q,float) for q in (c,n,up)];n=nz(n);up=nz(up-n*(up@n));e=np.cross(up,n)*mir;nu=teeth*4 if teeth else nu;th=np.linspace(0,2*pi,nu+1);T=np.ones(nu+1)
    if teeth:T=np.where((np.arange(nu+1)%4)<2,1+amp*.5,1-amp*.5)
    P=np.zeros((len(prof),nu+1,3));G=np.zeros((len(prof),nu+1,2));o=np.zeros_like(P)
    for i,(r,h) in enumerate(prof):
        q=r*np.where(i>=len(prof)-2,T,1.);P[i]=c+np.outer(np.sin(th)*q,e)+np.outer(np.cos(th)*q,up)+n*h;G[i]=np.stack([cen[0]+np.sin(th)*q*k*.95,cen[1]-np.cos(th)*q*k*.95],1);o[i]=np.outer(np.sin(th),e)*.4+np.outer(np.cos(th),up)*.4+n
    M.add(P,W,art([(A,'all',G,np.ones(G.shape[:2]))],g,.35,.3),o,True,dens,tag)
def wheel(M,c,n,up,r,teeth,W,A,cen,h=.022,rim=.30,hub=.22,sp=5,g=1.15,mir=1,k=KG,ph=0.,dark=.5):
    """톱니바퀴: 이가 난 테, 가운데 축, 살"""
    c,n,up=[np.asarray(q,float) for q in (c,n,up)];n=nz(n);up=nz(up-n*(up@n));e=np.cross(up,n)*mir
    disc(M,c,n,up,[(r*(1-rim),-h*.5),(r*(1-rim),h*.6),(r*.86,h),(r*.88,h),(r,h*.7),(r,-h*.6)],W,A,cen,r,g,teeth=teeth,mir=mir,k=k);disc(M,c,n,up,[(.002,h*1.7),(r*hub*.6,h*1.5),(r*hub,h*.8),(r*hub,-h*.5)],W,A,cen,r,g*1.05,nu=8,mir=mir,k=k)
    for i in range(sp):
        a=ph+2*pi*i/sp;d=e*math.sin(a)+up*math.cos(a);x=np.cross(d,n);w=r*.085;p0,p1=c+d*r*hub*.7,c+d*r*(1-rim*.8);g0=np.array(cen)+np.array([math.sin(a),-math.cos(a)])*r*k*hub*.7;g1=np.array(cen)+np.array([math.sin(a),-math.cos(a)])*r*k*(1-rim*.8);tb(M,[p0+n*h*.4,(p0+p1)/2+n*h*.6,p1+n*h*.4],[w*1.1,w*.8,w*1.1],W,A,'all',tuple(g0),tuple(g1),g=g,nu=4,nv=3,hw=2.5,tag='gear',tip=None,dens=1.8,flat=.8)
class Legged(Core):
    """발끝을 세상 자리에 박는 다리(거미 다리 의자·기계 다리): legs = {발 이름: (넓적 뼈, 정강 뼈, 발끝 자리)}. 자세에는 발 이름=(무릎 들기, 0, 0, 발끝 옮김 x, y, z) 로 적는다"""
    def __init__(s,R,legs,**k):
        super().__init__(R,**k);s.legs=legs;s.over={};s.fr={}
        for n,(a,b,t) in legs.items():
            h,k_,t=s.J[a],s.J[b],np.asarray(t,float);u=nz(t-h);v=k_-h;p0=nz(v-u*(v@u));s.fr[n]=(h,k_,t,np.linalg.norm(k_-h),np.linalg.norm(t-k_),p0,nz(np.cross(u,p0)))
    def solve(s,c,y={}):
        P,W=super().solve(c,y)
        for n,(a,b,_) in s.legs.items():
            h,k_,t,la,lb,p0,q0=s.fr[n];pa=s.R.P[a];f=c.get(n,np.zeros(6));H=P[pa]+W[pa]@(h-s.J[pa]);pole=nz(W[pa]@p0*.6+p0*.4+V(0,f[0],0));K,T,ov=ik2(H,t+f[3:],la,lb,pole)
            if ov>.004:s.over[n]=max(s.over.get(n,0),ov)
            q=nz(np.cross(nz(T-H),pole));P[a]=H;W[a]=frame(nz(K-H),q)@frame(nz(k_-h),q0).T;P[b]=K;W[b]=frame(nz(T-K),q)@frame(nz(t-k_),q0).T
        return P,W
