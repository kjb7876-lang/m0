"""자세를 '온몸의 자리·각도'(state)로 바꿔 이어 그린 뒤 그때 보이는 원화의 뼈로 되돌리는 틀(realize). 17번 act.py 의 생각을 식칼 팔(세상 각도)·솥(세상 자리)·뒤늦게 출렁이는 배에 맞춰 고쳤다."""
import sys;sys.path[:0]=['/tmp/b2/21','/tmp/b2/lib']
from mot import *
from card import EL,wrap
import types
TR=['spine','chest'];HD=['neck','head']
ARM=dict(R=('armR','foreR','handR'),L=('armL','foreL','handL'));LG=dict(R=('thR','shR','ftR'),L=('thL','shL','ftL'));WP=dict(R='wpn',L='wpL')
SQ=dict(S=.30,SK=.45,SR=.75,SA=.85)      # 다리가 가까이 접힐 때 길이도 함께 줄이는 정도(길게 뻗은 다리로 그려진 원화일수록 크다)
KN=lambda v:'L' if v[0]=='B' else 'R'      # 식칼 쥔 손(뒤에서 본 그림은 오른쪽)
OT=dict(R='L',L='R')
def rot(a,p):return np.array([C_(a)*p[0]-S_(a)*p[1],S_(a)*p[0]+C_(a)*p[1]])
def solve3(s,v,c):
    """Kin.solve 와 같되 '@뼈' 자리에 앞뒤(z)도 받는다"""
    B=s.base[v];R=s.R;W={};P={};Lq={};Lp={};g=lambda k:float(np.ravel(c.get(k,0.))[0])
    for n in s.bn:
        pa=R.P[n];a,p=B[n]
        if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);Lp[n]=P[n];continue
        d=np.atleast_1d(np.asarray(c.get(n,0.),float));l=Rz(deg(a)+d[0])
        if len(d)>1:l=Ry(d[1])@Rx(d[2] if len(d)>2 else 0)@l
        o=np.r_[p,R.J[n][2]-R.J[pa][2]]
        if n=='hips':o=o+np.array([g('x'),g('y'),0.])
        if '@'+n in c:o=o+np.r_[np.ravel(c['@'+n]),0.,0.][:3]
        Lq[n]=l;Lp[n]=o;W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
    return Lq,Lp,W,P
V=lambda x,n:np.r_[np.ravel(np.asarray(x,float)),np.zeros(n)][:n]
class Rig:
    def __init__(s,K,H0):
        s.K=K;K.solve=types.MethodType(solve3,K);s.r={};s.H0=H0;R=K.R;s.dS={n:math.atan2(R.T[n][1]-R.J[n][1],R.T[n][0]-R.J[n][0]) for n in K.bn if n!='root'}
    def rest(s,v):
        if v not in s.r:_,_,W,P=s.K.solve(v,{});s.r[v]=(W,P)
        return s.r[v]
    def cl(s,v):X=KN(v);return (*ARM[X],WP[X])
    def state(s,v,c):
        """자세 글 → 온몸 상태. AC=위팔,아래팔,손,칼 : 세상 각도(도, 0 오른쪽 90 위) · aC= 그려진 자세에서 더 돌린 값 · pt=dx,dy,돌림,z : 몸이 나르는 자리에서 솥을 더 옮긴 값 · PT= 세상 자리 · FR/FL=x,y,돌림 : 발(발목 x, 발바닥 높이) · fR/fL : 그려진 발에서 옮긴 값 · bl= 가슴 들기 · be=dx,dy,돌림 : 배 · hd= 머리 자리 · sh= 식칼 쪽 어깨 자리"""
        K=s.K;B=K.base[v];W0,P0=s.rest(v);g=lambda k,n=1:V(c.get(k,0.),n);st={};p=B['hips'][1];st['hips']=np.array([p[0]+g('x')[0],p[1]+g('y')[0],B['hips'][0]+rad(g('hips')[0]),*(np.radians(g('hips',3)[1:]))]);bl=g('bl')[0]
        for n in TR:
            a,p=B[n];q=g(n,3);st[n]=np.array([a+rad(q[0]),p[0],p[1]+bl*(.4 if n=='spine' else .6),rad(q[1]),rad(q[2])])
        for n in HD:o=g('hd',2) if n=='head' else np.zeros(2);st[n]=np.array([rad(g(n)[0]),o[0],o[1]])
        X=KN(v);b=s.cl(v);e=g('sh',2)
        for Y in 'RL':n=ARM[Y][0];st['@arm'+('C' if Y==X else 'H')]=np.array(B[n][1][:2])+(e if Y==X else 0)
        q=g('aC',4);cc={k:c[k] for k in('x','y','hips',*TR) if k in c};cc['@spine']=(0,bl*.4);cc['@chest']=(0,bl*.6);_,_,W,P=K.solve(v,cc)
        A=[s.dS[n]+zang(W[n])+rad(q[i]) for i,n in enumerate(b)]
        if 'AC' in c:
            q=np.ravel(c['AC']);d3=A[3]-A[2];A=[rad(x) for x in q];A=A if len(A)>3 else [*A[:3],A[2]+d3]
        st['cl']=np.array(A)
        q=g('pt',4);st['pot']=np.array([P['pot'][0]+q[0],P['pot'][1]+q[1],zang(W['pot'])+rad(q[2]),q[3]])
        if 'PT' in c:q=g('PT',4);st['pot']=np.array([q[0],q[1],rad(q[2]),q[3]])
        st['wo']=np.zeros(4);st['ht']=np.zeros(4);st['gf']=np.zeros(10)
        q=g('be',3);st['bel']=np.array([q[0],q[1],rad(q[2])])
        for X in 'RL':
            e=LG[X][2];q=g('foot'+X,4);st['f'+X]=np.array([P0[e][0]+q[0],P0[e][1]-s.H0[v][X]+q[1],zang(W0[e])+rad(q[2])])
            if 'F'+X in c:q=g('F'+X,3);st['f'+X]=np.array([q[0],q[1],zang(W0[e])+rad(q[2])])
        return st
    def limb(s,v,c,b,T,ang,W,P,squash=0.,flip=False,fit=0.):
        """뿌리에서 T 까지 두 마디로 닿게. 모자라면 두 마디를 함께 늘리고(squash 가 있으면 가까울 때 줄이기도 한다) 끝 마디는 세상 각도 ang 로"""
        B=s.K.base[v];a,k,e=b;pk,pe=np.asarray(B[k][1],float)[:2],np.asarray(B[e][1],float)[:2];l1,l2=np.hypot(*pk),np.hypot(*pe);f1,f2=math.atan2(pk[1],pk[0]),math.atan2(pe[1],pe[0]);W0,P0=s.rest(v)
        k1=P0[k][:2]-P0[a][:2];k2=P0[e][:2]-P0[k][:2];sg=-1 if k1[0]*k2[1]-k1[1]*k2[0]>0 else 1;sg=-sg if flip else sg;d=float(np.hypot(*(T-P[a][:2])));full=l1+l2;m=max(1.,d/(full*.992))
        if fit:m=max(.10,d*fit/full)      # 먼 팔: 어깨에서 손목까지 곧게, 길이는 거리에 맞춘다
        if squash:r0=float(np.hypot(*(P0[e][:2]-P0[a][:2])));m=max(m,1.) if d>=r0 else max((d/r0)**squash,d/(full*.992))
        d1,d2=two(P[a][:2],T,l1*m,l2*m,sg);t1=d1-f1;t2=d2-f2;tp=zang(W[s.K.R.P[a]])
        for n,x in zip(b,(wrap(t1-tp-B[a][0]),wrap(t2-t1-B[k][0]),wrap(ang-t2-B[e][0]))):c[n]=np.array([deg(x)])
        if abs(m-1)>1e-4:c['@'+k]=pk*(m-1);c['@'+e]=pe*(m-1)
    def realize(s,v,st):
        K=s.K;B=K.base[v];h=st['hips'];p=B['hips'][1];c=dict(x=h[0]-p[0],y=h[1]-p[1],hips=np.array([deg(h[2]-B['hips'][0]),deg(h[3]),deg(h[4])]) if abs(h[3])+abs(h[4])>1e-6 else deg(h[2]-B['hips'][0]))
        for n in TR:a,p=B[n];q=st[n];c[n]=np.array([deg(q[0]-a),deg(q[3]),deg(q[4])]) if abs(q[3])+abs(q[4])>1e-6 else deg(q[0]-a);c['@'+n]=(q[1]-p[0],q[2]-p[1])
        for n in HD:q=st[n];c[n]=deg(q[0]);c['@'+n]=(q[1],q[2])
        X=KN(v);bc=s.cl(v)
        for Y in 'RL':n=ARM[Y][0];p=B[n][1];c['@'+n]=st['@arm'+('C' if Y==X else 'H')]-p[:2]
        W0,P0=s.rest(v)
        if v[0]=='S':      # 옆모습: 골반이 함께 돌아 다리 뿌리도 내딛는 쪽으로 따라간다
            for X in 'RL':a_,_,e_=LG[X];d=(st['f'+X][0]-h[0])-(P0[e_][0]-P0['hips'][0]);lm=.12 if v=='SK' and X=='L' else .26;c['@'+a_]=rot(-h[2],(max(-lm,min(lm,.5*d)),0.))
        _,_,W,P=K.solve(v,c);tp=zang(W['chest'])
        for n,th in zip(bc,st['cl']):t=th-s.dS[n];c[n]=np.array([deg(wrap(t-tp-B[n][0]))]);tp=t
        if st['wo'][2]>.5:      # 손에서 놓인 칼: 자리(x,y)·세상 각도(cl[3])·눕힘(도)
            X=KN(v);b=s.cl(v);_,_,W1,P1=K.solve(v,c);wb=b[3];hb=b[2];Wi=W1[hb].T;q=st['wo'];M=Rx(q[3])@Rz(deg(st['cl'][3]-s.dS[wb]));c['@'+wb]=Wi[:2,:2]@(q[:2]-P1[hb][:2])-B[wb][1][:2];L=Wi@M;c[wb]=np.array([deg(wrap(math.atan2(L[1,0],L[1,1])-B[wb][0])),deg(math.atan2(L[0,2],L[2,2])),deg(math.asin(max(-1,min(1,-L[1,2]))))])
        # 솥: 세상 자리 그대로. 쥔 손은 솥을 따라간다
        q=st['pot'];Ws=W['spine'];o=Ws.T@(np.array([q[0],q[1],q[3]])-np.r_[P['spine'][:2],0.])-np.r_[B['pot'][1][:2],0.];c['@pot']=o;c['pot']=deg(wrap(q[2]-zang(Ws)-B['pot'][0]))
        c['@pF']=c['@ph']=o;c['pF']=c['ph']=c['pot'];c['fh']=deg(wrap(s.dS['foreL']-s.dS['fh']-B['fh'][0]))-10.      # 놓은 솥은 같은 자리·각도로 이어지고, 빈 주먹은 아래팔을 따라 살짝 처진다
        if 1:
            Y=OT[KN(v)];a,k,e=ARM[Y];l=P0[e][:2]-P0['pot'][:2];t0=zang(W0['pot']);l=rot(-t0,l);T=q[:2]+rot(q[2],l);an=q[2]-t0+zang(W0[e]);u=st['ht'];T=T*(1-u[3])+u[:2]*u[3];an=an*(1-u[3])+u[2]*u[3]
            if v[0]=='F':      # 앞모습의 소매는 몸과 한 장이라 돌리지 않고, 솥 쥔 손 쪽으로 조금 끌려가게만 한다
                Wc=W['chest'];wc=zang(Wc)-zang(W0['chest']);h0=P['chest'][:2]+rot(wc,P0[e][:2]-P0['chest'][:2]);d=T-h0;n_=float(np.hypot(*d));d=d*(min(n_,.34)/max(n_,1e-6));f1=np.asarray(c.get('@'+a,0.),float)*np.ones(2) if '@'+a in c else np.zeros(2)
                c['@'+a]=f1+rot(-zang(Wc),d*.16);Wa=zang(Wc)+B[a][0];c['@'+k]=rot(-Wa,d*.34);c[k]=np.array([deg(.25*wrap(an-zang(W0[e])-wc))]);c['@'+e]=rot(-Wa-B[k][0],d*.3)
            else:s.limb(v,c,ARM[Y],T+np.array([.0,-.045])*(1-u[3]) if v[0]=='S' else T,an,W,P,fit=1.012 if v[0]=='S' else 0.)      # 먼 팔의 끝은 쥔 손과 솥 뒤로 조금 내려 감춘다
        q=st['bel'];c['@bel']=rot(-zang(Ws),q[:2]);c['bel']=deg(q[2])
        if v[0]=='B':c['@fr']=(0,0,-.55)
        # 토해 낸 불길 셋(g1~g3): 화덕에서 (x,y)씩 떨어진 자리. 쓰지 않을 때는 그림 틀 밖 멀리 아래에 둔다(3m 넘게 옮기면 런타임이 꼬리를 끌지 않고 바로 옮긴다)
        u=st['gf'];o=P['spine'][:2]
        if u[9]>.5:_,_,_,P3=K.solve(v,c);o=P3['fr'][:2]
        for i in range(3):c['@g%d'%(i+1)]=np.r_[o+(u[2*i:2*i+2] if u[9]>.5 else np.array([0.,-60.]))-B['g%d'%(i+1)][1][:2],u[6+i] if u[9]>.5 else -.5]
        if st['wo'][2]>.5 and v=='SA':      # 떨어진 칼은 앞 원화(SR)의 그림 그대로 이어 보인다(뼈 wpL)
            _,_,W4,P4=K.solve(v,c);Wi=W4['handL'].T;q=st['wo'];M=Rx(q[3])@Rz(deg(st['cl'][3]-s.dS['wpL']));c['@wpL']=Wi[:2,:2]@(q[:2]-P4['handL'][:2])-B['wpL'][1][:2];L=Wi@M;c['wpL']=np.array([deg(wrap(math.atan2(L[1,0],L[1,1])-B['wpL'][0])),deg(math.atan2(L[0,2],L[2,2])),deg(math.asin(max(-1,min(1,-L[1,2]))))])
        for X in 'RL':
            f=st['f'+X];s.limb(v,c,LG[X],np.array([f[0],f[1]+s.H0[v][X]]),f[2],W,P,squash=SQ.get(v,.55))
            for a,b in(('sh','k'),('ft','j')):
                c[b+X]=c[a+X]
                if '@'+a+X in c:c['@'+b+X]=c['@'+a+X]
        return c
def wpos(R,v,st):
    """지금 자세에서 칼 손잡이의 세상 자리"""
    _,_,W,P=R.K.solve(v,R.realize(v,{**st,'wo':np.zeros(4)}));return P[WP[KN(v)]][:2].copy()
def hpos(R,v,st,pot):
    """솥을 쥔 손목의 세상 자리와 각도(솥이 pot=(자리, 각도) 일 때)"""
    W0,P0=R.rest(v);e=ARM[OT[KN(v)]][2];t0=zang(W0['pot']);l=rot(-t0,P0[e][:2]-P0['pot'][:2]);p=pot[0]+rot(pot[1],l);return (p[0],p[1],pot[1]-t0+zang(W0[e]))
LAG=dict(spine=.010,chest=.026,neck=.05,head=.08)
def follow(T,fps,get,f,z,loop):
    """빠르기 f 의 용수철로 늦게 따라온 값 − 지금 값: 배·솥·머리의 덧출렁임"""
    n=int(round(T*fps*4))+1;t=np.arange(n)/(fps*4);x=np.array([get(a) for a in t]);dt=1/(fps*4);y=spring(x[:-1],dt,f,z,0,True) if loop else spring(x,dt,f,z)
    if loop:y=np.vstack([y,y[:1]])
    d=y-x;return lambda a:np.array([np.interp(a,t,d[:,j]) for j in range(d.shape[1])])
def second(T,fps,hip,loop,k=1.):
    """hip(t) → (x,y,몸 기울기). 배는 3.1Hz 로 늦게, 솥은 2.5Hz 로 더 늦게 따라온다"""
    cp=lambda v,m:m*np.tanh(v/m);b=follow(T,fps,hip,3.1,.20,loop);p=follow(T,fps,hip,2.4,.30,loop)
    def add(t,st):
        d=b(t);st['bel'][0]+=cp(d[0]*.55*k,.045);st['bel'][1]+=cp(d[1]*.85*k,.060);st['bel'][2]+=cp(d[2]*.5*k-d[0]*.8*k,.16)
        d=p(t);st['pot'][0]+=cp(d[0]*.40*k,.05);st['pot'][1]+=cp(d[1]*.70*k,.06);st['pot'][2]+=cp(-d[0]*.9*k+d[2]*.3*k,.14)
    return add
def play(R,T,segs,L,ex=None,fps=30,lag=1.,over={},sec=1.,**m):
    """segs: [(시작, 원화)…], L: [(시각, 원화, '자세 글')…]. 원화 이름 앞에 ! 를 붙인 때부터는 앞과 잇지 않는다(보는 쪽이 바뀌는 끊기)"""
    G=[[]]
    for t,v,q in L:
        if v[0]=='!':G.append([]);v=v[1:]
        G[-1].append((t,R.state(v,ps(q))))
    for g in G:
        for (_,a),(_,b) in zip(g,g[1:]):      # 각도는 앞 값에서 가까운 쪽으로 이어지게(식칼 팔은 적은 값 그대로)
            for k,js in (('fR',[2]),('fL',[2]),('pot',[2]),*[(n,[0]) for n in TR]):
                for j in js:b[k]=b[k].copy();b[k][j]=a[k][j]+wrap(b[k][j]-a[k][j])
            b['cl']=b['cl'].copy()
            for j in range(4):
                if b['cl'][j]-a['cl'][j]>4.2:b['cl'][j]-=PI2
                elif a['cl'][j]-b['cl'][j]>4.2:b['cl'][j]+=PI2
    snap9=lambda t:round(t*fps)/fps;segs=[(snap9(q[0]),*q[1:]) for q in segs];ix=[];n=0
    for i,q in enumerate(segs):
        if len(q)>2 and q[2]:n+=1
        ix.append(n)
    tr=[{k:[(t,d[k]) for t,d in g] for k in g[0][1]} for g in G];st0=[g[0][0] for g in G]
    for k,q in over.items():tr[0][k]=[(t,V(v,len(tr[0][k][0][1]))) for t,v in q]
    def raw(t,j):
        g=tr[j];return {k:track(q,max(st0[j],t-LAG.get(k,0.)*lag)).copy() for k,q in g.items()}
    ad=[second(T,fps,(lambda t,j=j:(lambda s:np.array([s['hips'][0],s['hips'][1],s['hips'][2]+s['spine'][0]]))(raw(max(t,st0[j]),j))),False,sec) if sec else None for j in range(len(tr))]
    def fn(t,i):
        st=raw(t,ix[i])
        if sec:ad[ix[i]](t,st)
        if ex:ex(t,st,segs[i][1])
        return R.realize(segs[i][1],st)
    c,x=bake(R.K,T,[(q[0],q[1],q[3] if len(q)>3 else VIS[q[1]]) for q in segs],fn,fps=fps,lag=False)      # 넷째 값: 보일 묶음을 따로 적을 때
    x.update(m);return c,x
def loop(R,T,segs,f,fps=30,sec=1.,**m):
    ad=second(T,fps,lambda t:(lambda s:np.array([s['hips'][0],s['hips'][1],s['hips'][2]+s['spine'][0]]))(f(t,segs[0][1])),True,sec) if sec else None
    def fn(t,i):
        st=f(t,segs[i][1])
        if ad:ad(t,st)
        return R.realize(segs[i][1],st)
    c,x=bake(R.K,T,[(q[0],q[1],VIS[q[1]]) for q in segs],fn,loop=True,fps=fps,lag=False);x.update(m);x['loop']=True;x.pop('cut',None);return c,x

NK={'ht':2,'rb':2,'bk':2,'ld':2,'kA':3,'kB':3,'kC':3,'kD':3}
def flap(L,k=1.,v='S'):
    """[(시각, 도)] → 천들이 한꺼번에 뒤로 젖혀졌다가(−) 앞으로 쏠리는(+) bend 표. 아래로 갈수록 크고 조금씩 늦다. 앞·뒤 모습은 천이 화면 쪽으로 흔들려 옆으로는 덜 움직인다"""
    o={};k*=dict(S=.85,F=.5,B=.42)[v]
    for j,n in enumerate(('kA','kB','kC','kD','bk','rb')):
        a={'kA':1.,'kB':.8,'kC':.7,'kD':.95,'bk':1.1 if v=='S' else .5,'rb':1.3}[n]*k;d=.016*j;N=NK[n];o[n]=[[round(max(0,t+d),3) if t>0 else 0,*[round(q*a*(.45+.55*i),2) for i in range(N)]] for t,q in L]
    return o
