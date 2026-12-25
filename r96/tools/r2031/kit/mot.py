"""새 몹 동작 엔진(R2031~). 앞 +Z, 몹의 오른쪽 -X. 자세 = {뼈:(숙임,돌기,기울기), '뼈.t':(옮김), IK 이름:(옮김3, 회전3, 무릎쪽3)} 를 때마다 적고 30fps 로 굽는다.
천·줄·꼬리는 사슬 물리(세계 좌표, 바닥에 닿으면 얹힘)로 저절로 늦게 따라온다. 공격은 1.0초, 닿는 순간은 정확히 0.50초.
이름이 R/L 로 끝나는 짝은 왼쪽(+X) 기준으로 적으면 오른쪽은 거울, 'arm*' 처럼 적으면 두 쪽 모두."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or '/home/user/m0')+'/r96/tools/r1590')
from mo import *
V=lambda *a:np.array(a,float);I3=np.eye(3);TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k));C_=lambda p,k=0.:math.cos(TAU*(p-k))
def step(p,am,lift,duty=.6,toe=25.,heel=10.,out=0.,yaw=0.):
    """제자리 걸음 한 발: 디딘 동안 뒤로 미끄러지고 들어 앞으로. → IK 값(옮김3, 회전3)"""
    p%=1.
    if p<duty:u=p/duty;return V(out,0,am-2*am*u,toe*float(smooth((u-.62)/.38))-heel*float(1-smooth(u/.16)),yaw,0)
    u=(p-duty)/(1-duty);return V(out,lift*math.sin(math.pi*u**.9),-am+2*am*float(smooth(u)),float(np.interp(u,[0,.25,.6,1],[toe,toe,toe*.1,-heel])),yaw,0)
class Engine:
    def __init__(s,R,parts,ik=None,chains=None,lift='body',clamp=('Death',),soft=(),base=None,floor=0.):
        """ik {이름:dict(b=(위,아래,끝), sp='world'|뼈, tip=끝 뼈가 아래 뼈에 붙음)}, chains {이름:dict(b=[뼈…], f=빠르기, z=감쇠, hang=늘어짐 0~1, wind=(m), r=굵기, mx=최대 꺾임)}"""
        s.R,s.J,s.T,s.ik,s.ch,s.lift,s.clamp,s.floor=R,R.J,R.T,ik or {},chains or {},lift,clamp,floor;s.first={};s.done=set()
        for n,q in s.ik.items():s.first[q['b'][0]]=('ik',n);s.done|=set(q['b'][1:])
        for n,q in s.ch.items():s.first[q['b'][0]]=('ch',n);s.done|=set(q['b'][1:])
        s.keys=[b for b in R.order]+[b+'.t' for b in R.order]+list(s.ik);s.base={k:np.zeros(9 if k in s.ik else 3) for k in s.keys}
        for k,v in (base or {}).items():
            for a,q in s.exp(k,v):s.base[a]=q
        # 바닥 검사용 꼭짓점(사슬 뼈가 아닌 것)
        cb={b for q in s.ch.values() for b in q['b']};names=R.order;PP=[];WW=[]
        for p in parts:
            if p['tag'] in soft:continue
            for q,w in zip(np.asarray(p['P']).reshape(-1,3),(w for r in p['W'] for w in r)):
                if sum(v for b,v in w.items() if b in cb)<.4:PP.append(q);WW.append([w.get(b,0.) for b in names])
        s.HP=np.array(PP)[::2];s.HW=np.array(WW)[::2];s.HW/=s.HW.sum(1,keepdims=True)
    def exp(s,k,v):
        """짝 이름 풀기: 'arm*' → armL, armR(거울)"""
        v=np.atleast_1d(np.array(v,float));t=k.endswith('.t');b=k[:-2] if t else k
        def one(b,side):
            n=b+('.t' if t else '');q=np.zeros(9 if b in s.ik else 3);q[:len(v)]=v
            if side=='R':m=np.array([-1,1,1,1,-1,-1,-1,1,1.]) if b in s.ik else np.array([-1,1,1.]) if t else np.array([1,-1,-1.]);q=q*m
            assert n in s.base if hasattr(s,'base') else True,n
            return n,q
        if '*' in b:return [one(b.replace('*',q),q) for q in 'LR']
        return [one(b,'R' if (b+'!').find('R!')>0 and b[:-1]+'L' in s.R.J or b in s.ik and b.endswith('R') else '')]
    def mk(s,**k):return s.mkd(k)
    def mkd(s,d):
        o={a:v.copy() for a,v in s.base.items()}
        for a,v in d.items():
            for n,q in s.exp(a,v):o[n]=q
        return o
    def keyed(s,rows):
        T={}
        for i,(t,d) in enumerate(rows):
            for a,v in d.items():
                for n,q in s.exp(a,v):T.setdefault(n,[]).append((t,q))
        for n in T:
            if T[n][0][0]>1e-6:T[n].insert(0,(0,s.base[n]))
        return lambda t:{k:(track(T[k],t) if k in T else s.base[k]) for k in s.keys}
    def solve(s,c,st=None,dt=0.,wind=None):
        J=s.J;P={};W={}
        for b in s.R.order:
            if b in s.done:continue
            pa=s.R.P[b]
            if pa is None:P[b]=J[b].copy();W[b]=I3;continue
            q=s.first.get(b)
            if q is None:P[b]=P[pa]+W[pa]@(J[b]-J[pa]+c[b+'.t']);r=c[b];W[b]=W[pa]@E(*r) if r.any() else W[pa]
            elif q[0]=='ik':s._ik(q[1],c,P,W)
            else:s._chain(q[1],c,P,W,st,dt,wind)
        return P,W
    def _ik(s,n,c,P,W):
        q=s.ik[n];J=s.J;a,b,e=q['b'];v=c[n];pa=s.R.P[a];S=P[pa]+W[pa]@(J[a]-J[pa]);sp=q.get('sp','world')
        if q.get('tip'):end=s.T[e]
        else:end=J[e]
        if sp=='world':
            Rf=E(*v[3:6])
            if q.get('tip'):T=end+v[:3]
            elif v[3]<0:hl=q.get('heel',J[e]*V(1,0,1)-V(0,0,.05));T=hl+v[:3]+Rf@(J[e]-hl)
            else:T=s.T[e]+v[:3]+Rf@(J[e]-s.T[e])
            fr=I3
        else:fr=W[sp];Rf=fr@E(*v[3:6]);T=P[sp]+fr@(J[e]+v[:3]-J[sp]) if not q.get('tip') else P[sp]+fr@(end+v[:3]-J[sp])
        k=J[b];la,lb=np.linalg.norm(k-J[a]),np.linalg.norm(end-k);u=nz(end-J[a]);d=k-J[a];p0=nz(d-u*(d@u));wm=q.get('body',.5);pole=nz(fr@p0*(1-wm)+W[pa]@p0*wm+v[6:9]);d_=T-S;l_=np.linalg.norm(d_);mn=abs(la-lb)*1.05
        if l_<mn:T=S+d_/(l_+1e-9)*mn
        K,T,ov=ik2(S,T,la,lb,pole)
        if ov>.006:s.warn[n]=max(s.warn.get(n,0),round(float(ov),3))
        q0=nz(np.cross(u,p0));q1=nz(np.cross(nz(T-S),pole));P[a]=S;W[a]=frame(nz(K-S),q1)@frame(nz(k-J[a]),q0).T;P[b]=K;W[b]=frame(nz(T-K),q1)@frame(nz(end-k),q0).T
        if q.get('tip'):P[e]=K+W[b]@(J[e]-k);W[e]=W[b]
        else:P[e]=T;W[e]=Rf if not q.get('follow') else W[b]@E(*v[3:6])
        P[a+'.K']=K
    def _chain(s,n,c,P,W,st,dt,wind):
        q=s.ch[n];B=q['b'];J=s.J;pa=s.R.P[B[0]];Wp=W[pa]@E(*c[B[0]]);x=P[pa]+W[pa]@(J[B[0]]-J[pa]+c[B[0]+'.t']);h=0. if s.__dict__.get('clip')==q.get('kin',0) else q.get('hang',.3);r=q.get('r',.02);mx=q.get('mx',85.)
        ends=[J[b] for b in B[1:]]+[s.T[B[-1]]];new=st is not None and n not in st
        if new:st[n]=[[None]*len(B),[None]*len(B),[None]*len(B)]
        for i,b in enumerate(B):
            if i:
                if c[b+'.t'].any():x=x+Wp@c[b+'.t']
                Wp=Wp@E(*c[b]) if c[b].any() else Wp
            sg=ends[i]-J[b];L=np.linalg.norm(sg);dr=nz(nz(Wp@sg)*(1-h)+nz(sg)*h+(0 if wind is None else wind*q.get('wk',1.)*(1+.25*i)));y=x+dr*L
            if st is not None:
                X_,Xp,X0=st[n]
                if X_[i] is None:X_[i]=y.copy();Xp[i]=y.copy()
                elif dt>0:
                    om=TAU*q.get('f_'+getattr(s,'clip',''),q.get('f',2.2))*(1-.10*i);k=min(.5,(om*dt)**2);cf=math.exp(-2*q.get('z',.35)*om*dt);z=X_[i]+(X_[i]-Xp[i])*cf+(y-X_[i])*k;Xp[i]=X_[i];d=nz(z-x);d=dr if s.__dict__.get('clip')==q.get('kin',0) else d;ca=float(np.clip(d@dr,-1,1));a=math.acos(ca)
                    if a>mx*D2:ax=nz(np.cross(dr,d)+1e-9);d=q2m(np.r_[ax*math.sin(mx*D2/2),math.cos(mx*D2/2)])@dr
                    sp_=q.get('sp',7.);o_=nz(Wp@V(0,0,0)+(X_[i]-st[n][2][i])) if len(st[n])>2 and st[n][2][i] is not None else None
                    if o_ is not None:   # 한 번에 너무 빨리 꺾이지 않게(120Hz 한 칸에 sp 도)
                        ca=float(np.clip(d@o_,-1,1));a=math.acos(ca)
                        if a>sp_*D2:ax=nz(np.cross(o_,d)+1e-9);d=q2m(np.r_[ax*math.sin(sp_*D2/2),math.cos(sp_*D2/2)])@o_
                    z=x+d*L
                    if z[1]<r+s.floor:   # 바닥에 얹힌다
                        dy=np.clip(r+s.floor-x[1],-L*.999,L*.999);hz=d*V(1,0,1);hl=np.linalg.norm(hz);hz=hz/hl if hl>1e-3 else nz((Wp@sg)*V(1,0,1)+V(1e-3,0,-1e-2));z=x+V(0,dy,0)+hz*math.sqrt(max(0,L*L-dy*dy))
                    X_[i]=z
                X0[i]=x.copy()
                y=X_[i]
            W1=fromto(nz(Wp@sg),nz(y-x))@Wp;P[b]=x.copy();W[b]=W1;x=y if st is not None else y;Wp=W1
    def low(s,P,W):
        y=np.zeros(len(s.HP))
        for j,b in enumerate(s.R.order):
            w=s.HW[:,j]
            if w.any():y+=w*(((s.HP-s.J[b])@W[b].T)[:,1]+P[b][1])
        return y.min()
    def bake(s,name,fn,dur,loop,wind=None,fps=30,ov=4):
        s.clip=name;N=int(round(dur*fps))+1;Mn=(N-1)*ov+1;ts=np.linspace(0,dur,Mn);dt=dur/(Mn-1);C=[dict(fn(t)) for t in ts];s.warn={}
        if name in s.clamp:   # 몸이 바닥을 뚫는 만큼만 들어 올린다(부드럽게)
            k=s.lift+'.t';ks=range(0,Mn,2);tot=np.zeros(Mn)
            for _ in range(2):
                lo=np.array([max(0,s.floor-.004-s.low(*s.solve(C[i]))) for i in ks]);lo=np.array([lo[max(0,i-2):i+3].max() for i in range(len(lo))]);h=np.hanning(5);lo=np.convolve(np.pad(lo,2,'edge'),h/h.sum(),'valid');up=np.interp(np.arange(Mn),list(ks),lo)
                for i in range(Mn):C[i][k]=C[i][k]+V(0,up[i],0)
                tot+=up
            s.lifted=round(float(tot.max()),3)
        w=(lambda t:None) if wind is None else (lambda t:np.asarray(wind(t) if callable(wind) else wind,float));st={};Ps=[];Ws=[]
        for lap in range(3 if loop else 1):
            Ps=[];Ws=[]
            for i in range(Mn):P,W=s.solve(C[i],st,dt if (i or lap) else 0.,w(ts[i]));Ps.append(P);Ws.append(W)
        if loop:Ps[-1],Ws[-1]=s.solve(C[-1],None if not s.ch else st,0.,w(0));Ps[-1],Ws[-1]=Ps[0],Ws[0]
        out={};S=range(0,Mn,ov);J=s.J
        for n in s.R.order:
            pa=s.R.P[n]
            if pa is None:out[n]=(None,np.tile(V(0,0,0,1),(N,1)));continue
            Q=[m2q(Ws[i][pa].T@Ws[i][n]) for i in S];Tr=np.array([Ws[i][pa].T@(Ps[i][n]-Ps[i][pa]) for i in S])
            if not loop and name!='Death' and any(n in q['b'] for q in s.ch.values()):   # 끝 .14초 동안 쉬는 자세로
                for a,i in enumerate(S):
                    u=float(smooth((ts[i]-(dur-.16))/.16))
                    if u>0:q0=V(0,0,0,1.);q_=Q[a] if Q[a]@q0>=0 else -Q[a];Q[a]=nz(q_*(1-u)+q0*u)
            for i in range(1,N):
                if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
            out[n]=(Tr if np.abs(Tr-(J[n]-J[pa])).max()>1e-4 else None,np.array(Q))
        return (np.linspace(0,dur,N),out),[Ps[i] for i in S],[Ws[i] for i in S]
    def author(s,clips,verbose=True):
        """clips [(이름, 함수, 길이, 되풀이, 바람)]"""
        out={};s.LOG={}
        for q in clips:
            n,f,d,lp=q[:4];c,P,W=s.bake(n,f,d,lp,q[4] if len(q)>4 else None);out[n]=c
            # 기록은 구운 값(사슬 끝 섞기까지)으로 다시 풀어 적는다
            Ps=[];Ws=[]
            for i in range(len(c[0])):
                p={};w={}
                for b in s.R.order:
                    pa=s.R.P[b];T,Q=c[1][b]
                    if pa is None:p[b]=s.J[b].copy();w[b]=I3;continue
                    p[b]=p[pa]+w[pa]@(T[i] if T is not None else s.J[b]-s.J[pa]);w[b]=w[pa]@q2m(Q[i])
                Ps.append(p);Ws.append(w)
            s.LOG[n]=(Ps,Ws);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get);sm=max(np.abs(np.abs((q[0]*q[-1]).sum())-1) for _,q in c[1].values())
            if verbose:print(n.ljust(7),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(sm),5),'| 넘침',s.warn,'| 들림',getattr(s,'lifted',0) if n in s.clamp else '')
        return out
