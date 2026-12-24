"""떠다니는 보스의 동작 — walker 의 다리 없는 길을 바탕으로, 보스마다 정한 열쇠(MOVE['ACT'])로 공격·시전·피격·죽음을 갈아 끼운다.
 ACT {(동작, 보기): dict(T=길이, seg=[(시각, 그림)], K=[(시각, {그림: 몫}, 덧값)], shake=[(시작, 끝, 세기)], m={뜻}, bend={사슬: 열쇠} 또는 u → 열쇠)}
 FALL dict(segb=[(시각, 그림)] 무너지는 동안 바꿔 끼울 그림, SW=옆 그림으로 바꾸는 때, a={보기: 열쇠}, b=열쇠, T=, bend=) : 어느 쪽에서 봐도 비틀거린 뒤 S 그림으로 무너진다
 FN {동작: 함수(M, 보기) → (길이, 시각 → 덧값, 뜻)} : 걷기·대기를 통째로 바꾼다(몸이 굽지 않는 관·바위 보스). SHAKE [(뼈, 크기, 빠르기, 어긋남)] 떠는 뼈를 바꾼다
 PLUS 함수(동작, 보기, 시각, 길이) → 덧값 : 모든 동작에 얹는 작은 움직임(다리가 있는 보스의 매달린 줄, 팔 끝)
 SURGE dict(T=한 번 오므리는 시간, lean, open, close, back, up, arm, wpn, VW) : 걷기를 '오므려 솟는' 걸음으로 바꾼다
 LAG {뼈: dict(w=고유 진동수(rad/s), c=감쇠비, mx=가장 멀리 밀리는 거리(m), r=도는 몫)} 용수철에 달린 조각: 몸이 움직인 만큼 늦게 따라오고 지나쳤다가 되돌아온다. 모든 동작에 저절로 붙는다. tip=1 이면 자리는 두고 끝만 휘청인다(여닫는 돌판, mx 는 도)
 덧값에 더한 것: '@뼈'=(x, y, z) 그 뼈의 자리를 부모에 견주어 m 만큼 민다. grip=(몫, X, Y) 무기를 쥔 손의 자리를 카드 평면의 m 로 못 박는다(팔은 두 마디 역운동학으로 따라가고, 닿지 않으면 무기만 그 자리에 둔다).
 몸이 떨거나 숙여도 땅에 꽂은 무기는 제자리에 남는다."""
import walker as W0
from mo81 import *
HIT=.86;REL=.98
def N(**k):return k
SHAKE=(('x',.004,74,0),('chest',.5,66,1),('head',.9,58,0),('armR',.6,61,.6),('armL',.6,57,2.))   # 떠는 뼈: (이름, 크기, 빠르기, 어긋남)
def shaker(L,Q=SHAKE):
    def x(t,v):
        o={}
        for t0,t1,k in L:
            e=k*smooth((t-t0)/.12)*(1-smooth((t-t1)/.05))
            for n,a,w,p in Q:o[n]=o.get(n,0.)+a*e*S_(t*w+p)
        return {n:np.array([y]) for n,y in o.items()}
    return x
class Kin10(Kin9):
    """Kin9 에 무기 뼈의 자리를 세계 좌표로 옮기는 값('pin' = 몫, X, Y)을 더한 것"""
    def solve(s,v,c):
        of={n[1:]:np.r_[np.ravel(x),0.,0.,0.][:3] for n,x in c.items() if n[0]=='@' and n[1:] in s.bn}   # '@뼈' = (x, y, z) m: 부모에 견준 자리를 밀어 옮긴다(용수철에 달린 토막, 들리는 갓)
        if of:
            b0,z0=s.base[v],s.z;s.base[v]={**b0,**{n:(b0[n][0],b0[n][1]+o[:2]) for n,o in of.items()}};s.z={**z0,**{n:z0[n]+o[2] for n,o in of.items()}}
            try:Lq,Lp,W,P=super().solve(v,c)
            finally:s.base[v]=b0;s.z=z0
        else:Lq,Lp,W,P=super().solve(v,c)
        q=c.get('pin')
        if q is None or 'wpn' not in W or q[0]<1e-4:return Lq,Lp,W,P
        pa=s.R.P['wpn'];d=(np.array([q[1],q[2]])-P['wpn'][:2])*q[0];P['wpn']=P['wpn']+np.r_[d,0.];Lp['wpn']=W[pa].T@(P['wpn']-P[pa]);return Lq,Lp,W,P
class Mo10(Mo):
    def ctl(s,v,G,E,Gv=None):
        c=super().ctl(v,G,E,Gv)
        if 'grip' in E:c['grip']=E['grip']
        for n in E:
            if n[0]=='@':c[n]=E[n]
        return c
    def legs(s,v,c):
        g=c.get('grip');c=super().legs(v,{k:x for k,x in c.items() if k!='grip'})
        if g is None or g[0]<1e-3 or 'wpn' not in s.K.base[v]:return c
        k=float(g[0]);_,_,W,P=s.K.solve(v,c);w0=zang(W['wpn']);T=P['wpn'][:2]+(np.array([g[1],g[2]])-P['wpn'][:2])*k
        if 'aR' in s.legb[v]:
            a,b,e,l1,f1,l2,f2=s.legb[v]['aR'];B=s.K.base[v];A=P[a][:2];u9=P[b][:2]-A;w9=P[e][:2]-P[b][:2];q=u9[0]*w9[1]-u9[1]*w9[0];sg=s.B.o('ELBOW',{}).get(v[0],-1 if q>0 else 1);d1,d2=two(A,T,l1,l2,sg);t1=d1-f1;t2=d2-f2;c[a]=np.array([deg(wrap(t1-zang(W[s.K.R.P[a]])-B[a][0]))]);c[b]=np.array([deg(wrap(t2-t1-B[b][0]))])
            _,_,W,P=s.K.solve(v,c)
        c['wpn']=np.r_[np.atleast_1d(c.get('wpn',np.zeros(1)))[0]+deg(wrap(w0-zang(W['wpn'])))];c['pin']=np.array([1.,*T]);return c
def grips(K):
    """grip·aimW 를 적지 않은 열쇠에는 가장 가까운 열쇠의 자리(각도)를 몫 0 으로 넣는다(자리까지 0 에서 이어지지 않게)"""
    for n in ('grip','aimW'):
        G=[(t,e[n]) for t,_,e in K if n in e]
        if G:K=[(t,w,e if n in e else {**e,n:(0.,*min(G,key=lambda q:abs(q[0]-t))[1][1:])}) for t,w,e in K]
    return K
def surge(q,v,M,H,bend):
    """떠서 나아가는 걸음: 자락을 해파리처럼 펼쳤다가 확 오므리며 몸을 밀어 올린다. 한 번 오므릴 때마다 몸이 좌우로 번갈아 기운다(두 번이 한 바퀴)"""
    P=q.get('T',1.3);T=2*P;S=v=='S';LN=q.get('lean',13.);op=q.get('open',22.);cl=q.get('close',-9.);bk=q.get('back',-9.) if S else 0.;up=q.get('up',.055);ar=q.get('arm',1.)
    pk=[(0,0.),(.16,.55),(.34,1.),(.62,.35),(.84,-.12),(1,0.)]        # 힘 주기: 0 펼침 → .34 다 오므려 솟음 → 1 다시 펼쳐 가라앉음
    def f(t):
        p=(t/P)%1.;a=PI2*t/T;k,k1,k2=(float(np.ravel(track(pk,(p-e)%1.))[0]) for e in (0.,.10,.20))
        if S:return dict(y=.02+up*(k1*1.5-.5),x=-.02+.075*k1,hips=-LN*(.72+.42*k),spine=-LN*(.10+.14*k),chest=-LN*(.12+.34*k),neck=LN*.22*k1,head=LN*(.35+.65*k2),armR=ar*(5-11*k1),foreR=ar*(4-8*k2),handR=ar*(-4*k2),wpn=ar*(q.get('wpn',3.)-7*k2),armL=ar*(-4+12*k1),foreL=ar*(-3+12*k2),handL=ar*8*k2,sk=-4+6*k2)
        return dict(y=.02+up*(k1*1.5-.5),x=.05*S_(a),hips=5.*S_(a-.35),spine=-1.8*S_(a-.55),chest=-4.2*S_(a-.75),head=3.2*S_(a-1.15)-1.5*k1,armR=ar*(4.5*S_(a-.6)+3*k1),foreR=ar*(4.5*S_(a-1.1)+3*k2),handR=ar*3*S_(a-1.6),wpn=ar*3.5*S_(a-2.1),armL=ar*(6*S_(a-.5)-3*k1),foreL=ar*(7*S_(a-1.)-3*k2),handL=ar*6*S_(a-1.6),sk=2.5*S_(a-.8))
    def b(u):
        L=[]
        for n in (0,1):
            for p,e in ((0,op),(.12,op*.92),(.36,cl),(.56,cl*.6),(.80,op*.55)):L.append([(n+p)*P,e*u+bk*(1.25 if p in(.36,.56) else .8),e*.62*u+bk*.7,e*.30*u+bk*.35,0])
        return L+[[T,*L[0][1:]]]
    bd=bend(b,v);s2,g=[(0,v,M.vis(v))],lambda t,i:M.legs(v,f(t));return T,s2,g,dict(speed=round(q.get('VW',1.16)*H,3),bend=bd)
def _fn(M,v,q):
    """되풀이 동작을 함수로 적은 것: q(M, v) → (길이, 시각 → 덧값, 뜻)"""
    T,f,m=q(M,v);return T,[(0,v,M.vis(v))],(lambda t,i:M.legs(v,f(t))),m
def lag(M,q,Q,loop):
    """동작 q = (길이, 토막, 조종값 함수, 뜻)에 용수철 물리(LAG)를 얹는다: 초당 120번 몸을 따라가며 조각마다 매달린 추를 흔든다"""
    T,s2,g,m=q;K=M.K;R=K.R;h=1/120.;n=int(round(T/h));ix=[max(i for i,x in enumerate(s2) if k*h>=x[0]-1e-6) for k in range(n+1)];Pz={b:np.zeros((n+1,3)) for b in Q};Wz={b:np.zeros((n+1,3,3)) for b in Q};O={}
    for k in range(n+1):
        _,_,W,P=K.solve(s2[ix[k]][1],g(k*h,ix[k]))
        for b,x in Q.items():tp=x.get('tip');Wz[b][k]=W[b] if tp else W[R.P[b]];Pz[b][k]=P[b]+W[b]@(R.T[b]-R.J[b]) if tp else P[b]
    for b,x in Q.items():
        P,W=Pz[b],Wz[b];w,c,mx=x.get('w',26.),x.get('c',.22),x.get('mx',.11);th=np.unwrap(np.arctan2(W[:,1,0],W[:,0,0]));D=np.zeros((n+1,3));A=np.zeros(n+1);p,u,a,s=P[0].copy(),np.zeros(3),th[0],0.
        for r in range(4 if loop else 1):
            if r:a+=th[0]-th[n]   # 한 바퀴 돌아온 각도를 맞춘다
            for k in range(n+1):
                go=k and ix[k]==ix[k-1];v=(P[k]-P[k-1])/h if go else 0.;o=(th[k]-th[k-1])/h if go else 0.;u=u+h*(-w*w*(p-P[k])-2*c*w*(u-v));p=p+h*u;s+=h*(-w*w*(a-th[k])-2*c*w*(s-o));a+=h*s;D[k]=p-P[k];A[k]=a-th[k]
        d=np.einsum('kji,kj->ki',W,D)
        if x.get('tip'):e=R.T[b]-R.J[b];L=np.hypot(e[0],e[1]);O[b]=(None,mx*np.tanh(np.degrees(np.arctan2((e[0]*d[:,1]-e[1]*d[:,0])/L,L))/mx))
        else:l=np.maximum(np.linalg.norm(d,axis=1),1e-9);O[b]=(d*(mx*np.tanh(l/mx)/l)[:,None],x.get('r',.5)*24*np.tanh(np.degrees(A)/24))
    def f(t,i):
        k=min(max(t/h,0.),n-1e-6);j=int(k);k-=j;e={}
        for b,(d,a) in O.items():
            e[b]=np.array([a[j]*(1-k)+a[j+1]*k])
            if d is not None:e['@'+b]=d[j]*(1-k)+d[j+1]*k
        c=g(t,i);return {**c,**add({n:c[n] for n in e if n in c},e)}   # 발 자리처럼 숫자가 아닌 값은 그대로 둔다
    return T,s2,f,m
def drift(o):
    base=W0.walker(o);ACT=o.get('ACT',{});FL=o.get('FALL');SQ=o.get('SHAKE',SHAKE);FN=o.get('FN',{})
    def mo(B,C,K,slots):
        K.__class__=Kin10;hem=sorted(n for n in C.pc if n[0]=='c');nh=max(len(hem)-1,1)
        def sgn(v):   # 자락 번호가 그 그림에서 왼쪽 → 오른쪽이면 1, 거꾸로(뒷모습처럼)면 -1
            h=B.chains(v);x=[h[n][-1][0] for n in hem if n in h];return -1. if len(x)>1 and x[0]>x[-1] else 1.
        def bend(b,v='S'):g=sgn(v);return {n:b(g*(i/nh*2-1)) for i,n in enumerate(hem)} if callable(b) else (b or {})
        def runner(M,K9,G):
            def act(name):
                f0=G[name]
                def f(v):
                    q=ACT.get((name,v))
                    if q is None:return f0(v)
                    q=q(M) if callable(q) else q;s2,g=M.play(q['seg'],grips(q['K']),shaker(q['shake'],SQ) if q.get('shake') else None);m=dict(q.get('m') or (dict(snap=.90,hit=REL) if name=='cast' else dict(snap=.72,hit=HIT) if name[:3]=='atk' else {}))
                    if q.get('bend'):m['bend']=bend(q['bend'],v)
                    return q['T'],s2,g,m
                return f
            def fall(v):
                T=FL.get('T',3.);SW=FL.get('SW',.62);a=FL['a'][v];b=FL['b'](M) if callable(FL['b']) else FL['b'];b=b+[(T,b[-1][1],b[-1][2])];m=dict(bend=bend(FL.get('bend')));sh=shaker(FL['shake'],SQ) if FL.get('shake') else None
                SB=[(0,'S'),*FL.get('segb',())]
                if v=='S':s2,g=M.play(SB,grips([k for k in a if k[0]<b[0][0]-1e-6]+b),sh);return T,s2,g,m
                _,g1=M.play([(0,v)],grips(a),sh);_,g2=M.play(SB,grips([(0,b[0][1],b[0][2])]+b),sh if FL.get('shb') else None);return T,[(0,v,M.vis(v)),(SW,'S',M.vis('S')),*((t9,p9,M.vis(p9)) for t9,p9 in SB[1:])],(lambda t,i:g1(t,0) if i==0 else g2(t,i-1)),m
            H={n:act(n) for n in G}
            if o.get('SURGE') is not None:H['walk']=lambda v:surge(o['SURGE'],v,M,B.m.H/1.86,bend)
            if FL:H['death']=fall
            for n,q in FN.items():H[n]=lambda v,q=q:_fn(M,v,q)
            if o.get('PLUS'):
                def plus(n,q):
                    def f(v):T,s2,g,m=q(v);return T,s2,(lambda t,i:(lambda c,e:{**c,**add({k:c[k] for k in e if k in c},e)})(g(t,i),o['PLUS'](n,v,t,T) or {})),m
                    return f
                H={n:plus(n,q) for n,q in H.items()}
            if o.get('LAG'):H={n:(lambda v,n=n,q=q:lag(M,q(v),o['LAG'],n in('idle','walk'))) for n,q in H.items()}
            return run(M,K9,H)
        W0.run=runner;W0.Mo=Mo10
        try:return base(B,C,K,slots)
        finally:W0.run=run;W0.Mo=Mo
    return mo
