"""스토리텔러 동작. 책을 쌓아 꿰맨 거인은 무겁고 느리다: 숨을 쉴 때마다 표지가 한 박자 늦게 들썩이고, 발을 디딜 때 책장이 털썩인다.
공격은 원화의 곧은 주먹과, 두 주먹을 머리 위로 모아 앞바닥을 내려치는 것. 기술은 두루마리를 펼쳐 들고 잉크를 뿜는다. 쓰러질 때는 제본이 풀리듯 책이 한 권씩 떨어져 책과 종이 더미로 남는다.
팔은 책 한 권이 뼈 하나다. 조종값 aR·aL=(어깨에서 주먹 끝까지의 방향, 굽힘, 늘임, 손목, 보는 쪽으로 기울기, 앞뒤 자리)는 보기마다 정한 서기 자세에 더한다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
from hum import *
TE=math.tan(EL_:=math.radians(18));HIT=.86;REL=.98
SLOTS=('S','F','B','aR','aL','cL','fR','pg','aG','sc','lf','sB','bA','kA');SLOT={n:i+1 for i,n in enumerate(SLOTS)}
vis=lambda s:[SLOT[x] for x in s.split()]
VIS=dict(S=vis('S aR aL pg'),SA=vis('S aR aL pg lf'),SC=vis('S aR cL pg sc'),F=vis('F fR pg'),FA=vis('F pg aG lf'),FC=vis('F fR pg sc'),FB=vis('F fR pg lf'),B=vis('B bA'),BA=vis('B kA lf'),BC=vis('B kA sB'))      # 앞뒤 층은 쉬는 자세의 z 로만 갈리므로, 층이 다른 팔은 묶음을 따로 둔다
NA=dict(R=6,L=5);BOOK={s:[f'a{i}{s}' for i in range(1,NA[s]+1)]+['hn'+s] for s in 'RL'};COV=('cA','cB','cC','cD','cE','cF','cG','cH','cK','cT');CK=('t0','t1L','t1R','t2L','t2R');LF=tuple(f'l{i}' for i in range(5));LEGS=tuple(a+s for s in 'RL' for a in ('th','sh','ft'))
# 서기 자세의 팔: 방향, 굽힘, 늘임, 손목, 기울기, 앞뒤 자리(+ 보는 쪽)
ARM0=dict(S=dict(R=(-106,2,0,0,0,0),L=(-64,26,0,0,0,0)),F=dict(R=(-108,0,0,0,0,0),L=(-74,0,0,0,0,0)),B=dict(R=(-72,0,0,0,0,0),L=(-106,0,0,0,0,0)))
HALF=dict(R=.20,L=.16);TUCK,TMAX=.95,.62      # 팔 책의 반폭(m), 당겨 붙이는 세기, 책 길이에서 당길 수 있는 몫
fam=lambda v:v[0]
def lay(v,n):
    """보기마다 팔의 책이 놓인 층(m): 그만큼 화면에서 아래로 밀리는 것을 되돌린다"""
    x=n[-1]
    if v=='SC' and x=='L':return {'hnL':.262,'a5L':.258,'a4L':.254}.get(n,-.17)
    if v[0]=='S':return .20 if x=='R' else -.17
    if v[0]=='F':return .20 if v=='FA' and x=='R' else .13
    return .12 if v=='B' else -.18
LAGC=dict(cA=.10,cB=.15,cC=.20,cD=.05,cE=.04,cF=.06,cG=.12,cH=.11,cK=.05,cT=.03);AMPC=dict(cA=1.,cB=.9,cC=1.1,cD=.8,cE=.6,cF=.9,cG=1.1,cH=1.1,cK=.9,cT=.6)
class ST(Kin):
    """책마다 자유로운 자리: 팔은 부드러운 활 모양으로 굽고, 무너질 때는 책이 저마다 떨어진다"""
    def __init__(s,C,**k):
        super().__init__(C,[],**k);R=s.R;s.dir={};s.len={}
        for x in 'RL':
            for b in BOOK[x]:d=(R.T[b]-R.J[b])[:2];s.dir[b]=math.degrees(math.atan2(d[1],d[0]));s.len[b]=float(np.hypot(*d))
        s.w={x:np.array([smooth(i/NA[x]) for i in range(NA[x]+1)]) for x in 'RL'}
    def dirs(s,x,v):
        d=np.array([s.dir[q] for q in BOOK[x]]);return 180-d if v[0]=='B' else d
    def tuck(s,x,v,t):
        """굽은 마디에서 책 사이 바깥쪽이 부채처럼 벌어지지 않게 다음 책을 당겨 붙이는 길이(원화 자세에서는 0)"""
        e=np.radians(np.minimum(np.abs(np.diff(t)-np.diff(s.dirs(x,v))),120.));e=np.sqrt(e*e+.0016)-.04;l=np.array([s.len[q] for q in BOOK[x]])[:-1];c=TUCK*HALF[x]*2*np.sin(e/2);m=TMAX*l;return np.r_[m*np.tanh(c/m),0.]
    def curve(s,x,v,b):
        """원화에 그려진 팔에서 b 만큼 더 굽힌 활: (마디마다 방향, 어깨→주먹 끝 방향, 길이)"""
        t=s.dirs(x,v)+b*s.w[x];r=np.radians(t);l=np.array([s.len[q] for q in BOOK[x]]);c=s.tuck(x,v,t);m=np.r_[(r[1:]+r[:-1])/2,0.];e=np.array([(l*np.cos(r)-c*np.cos(m)).sum(),(l*np.sin(r)-c*np.sin(m)).sum()]);return t,math.degrees(math.atan2(e[1],e[0])),float(np.hypot(*e))
    def armv(s,v,x,c):return np.array(ARM0[fam(v)][x],float)+np.r_[np.ravel(c.get('a'+x,0.)),np.zeros(6)][:6]
    def arm(s,v,x,c,W,P):
        A,b,k,h,ph,z=s.armv(v,x,c);D_,e_,_=s.curve(x,v,b);t0=A-e_;ch=W['chest'];q=s.base[v][f'a1{x}'][1];S=P['chest']+ch@np.array([q[0],q[1],0.]);S=S+np.array([0,z*TE,z]);p=S.copy();cp,sp=math.cos(rad(ph)),math.sin(rad(ph));r=np.ravel(c.get('roll'+x,0.))[0]
        tt=t0+D_+np.r_[np.zeros(NA[x]),h];cc=s.tuck(x,v,tt)*(1+k);mm=np.r_[(tt[1:]+tt[:-1])/2,0.]
        for i,n in enumerate(BOOK[x]):
            w9=p.copy();t=tt[i];W[n]=Rz(t-s.dir[n]);P[n]=p+np.array([0,lay(v,n)*TE,0]);l=s.len[n]*(1+k);q9=cc[i];p=p+np.array([(l*math.cos(rad(t))-q9*math.cos(rad(mm[i])))*cp,(l*math.sin(rad(t))-q9*math.sin(rad(mm[i])))*cp,(l-q9)*sp])
        a=s.base[v]['a0'+x];o=np.array([*(np.array(a[1])-np.array(q)),0.]);r=(t0+D_[0])-s.dirs(x,v)[0];G=Rz(.92*wrapd(r));W['a0'+x]=G@Rz(math.degrees(a[0]));P['a0'+x]=S+G@o+np.array([0,lay(v,'a0'+x)*TE,0]);s.tip=getattr(s,'tip',{});s.tip[x]=p;s.fist=getattr(s,'fist',{});s.fist[x]=(w9+p)/2
    def solve(s,v,c):
        Lq,Lp,W,P=super().solve(v,c);z=float(np.ravel(c.get('z',0.))[0])
        if z:
            e=np.array([0,0,z]);P={n:(p if n=='root' else p+e) for n,p in P.items()}
        for x in 'RL':s.arm(v,x,c,W,P)
        hc=lambda x:s.fist[x]
        q=np.r_[np.ravel(c.get('scr',0.)),np.zeros(6)][:6]      # 두루마리 두 끝은 두 주먹을 따라간다: (왼끝 dx, dy, 오른끝 dx, dy, 기울기, 앞뒤)
        a,b=(('R','L') if v[0]!='B' else ('L','R'));A,B=hc(a)+np.array([q[0],q[1]+q[5]*TE,q[5]]),hc(b)+np.array([q[2],q[3]+q[5]*TE,q[5]]);t=math.degrees(math.atan2(B[1]-A[1],max(B[0]-A[0],.25)))*.9+q[4];W['sL']=Rz(t);P['sL']=A;W['sR']=Rz(t);P['sR']=B
        for i,n in enumerate(LF):      # 흩날리는 책장: (x, y, z, 각도, 옆돌림)
            q=np.r_[np.ravel(c.get(n,0.)),np.zeros(5)][:5];W[n]=Rx(-18)@Rz(q[3])@Ry(q[4]);P[n]=np.array([q[0],q[1]+.33*TE,q[2]])
        f=c.get('fall')
        if f is not None and f[0]>-5:s.drop(v,float(f[0]),W,P,c)
        for n in s.bn:
            pa=s.R.P[n]
            if pa is None:continue
            Lq[n]=W[pa].T@W[n];Lp[n]=W[pa].T@(P[n]-P[pa])
        return Lq,Lp,W,P
    def land(s,v,n,q):
        """더미에서의 자리: 그림의 가운데가 (x, z), 가장 낮은 끝이 바닥에서 y 만큼 위"""
        if not hasattr(s,'ld'):s.ld={}
        if (v,n) not in s.ld:
            if not hasattr(s,'vx'):
                s.vx={};M=s.C.M;o=0
                for P9,sl in zip(M.P,M.slot):
                    f={SLOT[k]:q for k,q in dict(S='S',aR='S',aL='S',F='F',fR='F',pg='SF',B='B',bA='B').items()}.get(int(sl[0]),'')
                    for i,p in enumerate(P9):
                        w=M.W[o+i];b=max(w,key=w.get);b='head' if b[:2] in('pg','er') else b
                        for k in f:s.vx.setdefault((k,b),[]).append(p-s.R.J[b])
                    o+=len(P9)
            t0,x,y,z,a,tl=q[:6];X=np.array(s.vx[v,n])@(Rx(-tl)@Rz(a)).T;s.ld[v,n]=(x-(X[:,0].min()+X[:,0].max())/2,y-X[:,1].min(),z-(X[:,2].min()+X[:,2].max())/2)
        return s.ld[v,n]
    def drop(s,v,t,W,P,c):
        """제본이 풀려 떨어지는 책: PILE[보기][이름]=(떨어지기 시작, x, y, z, 각도, 눕기[, 튐])"""
        g=7.6
        for n,q in PILE[fam(v)].items():
            t0,x,y,z,a,tl=q[:6];x,y,z=s.land(fam(v),n,q);bo=q[6] if len(q)>6 else .06;u=t-t0
            if u<=0:continue
            p0=P[n].copy();h=max(p0[1]-y,.02);T=max(math.sqrt(2*h/g),.16)*(q[7] if len(q)>7 else 1.);k=min(u/T,1.);ky=k*k if len(q)<8 else k*k*(3-2*k);kx=k*(1.6-.6*k);R0=W[n]
            by=0.
            if u>T:w=(u-T)/.26;by=bo*max(0.,math.sin(math.pi*min(w,1.)))+(bo*.28*math.sin(math.pi*min(max((w-1)/.6,0),1.)))
            P[n]=np.array([p0[0]+(x-p0[0])*kx,p0[1]+(y-p0[1])*ky+by,p0[2]+(z-p0[2])*kx]);F=Rx(-tl)@Rz(a);W[n]=slerp(R0,F,smooth(min(1.,k*.92+.08*min(max(u-T,0)/.2,1))))
wrapd=lambda a:(a+180)%360-180
class HU(Hum):
    def __init__(s,K,sag={}):
        s.K=K;s.sag=sag;s.b={};s.rest={}
        for v in K.base:
            B=K.base[v];o={}
            for n,(a,b,c) in dict(R=('thR','shR','ftR'),L=('thL','shL','ftL')).items():p,q=np.asarray(B[b][1],float),np.asarray(B[c][1],float);o[n]=(a,b,c,float(np.hypot(*p)),math.atan2(p[1],p[0]),float(np.hypot(*q)),math.atan2(q[1],q[0]))
            s.b[v]=o
Z0={k:0 for k in ['x','y','z','hips','spine','chest','neck','head',*CK]}
O0={**Z0,'aR':(0,)*6,'aL':(0,)*6,'fl':0,'footR':(0,0,0,0),'footL':(0,0,0,0)}
def even(K):
    if not K:return K
    n={}
    for _,d in K:
        for k,x in d.items():n[k]=max(n.get(k,1),np.size(x))
    return [(t,{k:tuple(np.r_[np.ravel(x),np.zeros(n[k]-np.size(x))]) for k,x in d.items()}) for t,d in K]
def arms(v,**k):
    """팔 자세를 절대값으로 적는다 → 서기 자세와의 차이. R=(방향, 굽힘, 늘임, 손목, 기울기, 앞뒤)"""
    o={}
    for x,q in k.items():q=np.array([ARM0[v][x][i] if i>=len(q) or q[i] is None else q[i] for i in range(6)],float);o['a'+x]=tuple(q-np.array(ARM0[v][x],float))
    return o
def flap(F,t,q=1.):
    """매달린 표지: 몸이 움직인 뒤 한 박자 늦게 들썩인다. F(t) 들썩임(도)"""
    o={}
    for n in COV:a=F(t-LAGC[n])*AMPC[n];o[n]=(.34*a*q*(1 if n in 'cAcGcCcF' else -1),0.,-abs(a)*1.25)
    return o
def play(H,segs,K,extra=None,fl=None):
    """K: 온몸 열쇠(보기 상관없이 하나). fl 열쇠의 들썩임은 표지마다 늦춘다"""
    K=even(K);C=keyed(K);fk=keyed([(t,dict(fl=d['fl'])) for t,d in K if 'fl' in d]) if any('fl' in d for _,d in K) else None
    def f(t,i):
        c=C(t)
        if fk:c=add(c,flap(lambda u:float(fk(max(u,0.))['fl'][0]),t))
        if extra:c=add(c,extra(t,i))
        return H.legs(segs[i][1],c)
    return f
TI=5.6
def idle(H,v):
    q=1. if v!='B' else -1.;s=1. if v=='S' else .75
    def f(t,i):
        a=PI2*t/TI;b=2*a
        c=dict(y=-.030+.022*S_(b-1.2),x=.016*S_(a),hips=.8*S_(a-.2)*s*q,spine=1.1*S_(b-1.5)*s*q,chest=(1.7*S_(b-1.9)*s+.9*S_(a-.5))*q,neck=-.6*S_(b-2.1)*q,head=(2.4*S_(a-1.3)-1.5*S_(b-2.4))*q,
            aR=((2.6*S_(b-2.4)+1.6*S_(a-.8))*q,5*S_(b-2.7)*q,.010*S_(b-2.),3*S_(b-3.2)*q),aL=((-2.2*S_(b-2.5)+1.4*S_(a-1.1))*q,-5*S_(b-2.8)*q,.010*S_(b-2.2),-3*S_(b-3.3)*q),t0=.9*S_(b-2.2)*q,t1L=-.8*S_(b-2.6)*q,t1R=.8*S_(b-2.7)*q,t2L=-.6*S_(b-3.)*q,t2R=.6*S_(b-3.1)*q)
        return H.legs(v,add(add(O0,c),flap(lambda u:3.4+3.4*S_(4*math.pi*u/TI-1.9),t)))
    return f
TW,VW=1.48,1.32
def walk9(H,v):
    side=v=='S';A=VW*.82*TW*.6/2;up=dict(cR=.285,cL=-.265,yR=0,yL=0) if side else {};w=walk(H,v,TW,A,side,.19 if side else .27,.048 if side else .058,1.4 if side else 2.4,up);q=1. if v!='B' else -1.
    def f(t,i):
        a=PI2*t/TW;b=2*a;c=w(t,i);F=lambda u:4.5+7.5*max(0.,S_(4*math.pi*u/TW-.9))**1.5
        if side:p=dict(y=-.035,hips=-2+2.2*S_(b-.9),spine=-2-1.*S_(b-1.2),chest=-4-2.8*S_(b-1.5),neck=1,head=3+3.4*S_(b-2.),aR=(4+20*C_(a+math.pi-.3),20+22*C_(a+math.pi-.8),0,8*C_(a+math.pi-1.4)),aL=(3+22*C_(a-.3),36+44*C_(a-.7),0,6*C_(a-1.3)),t0=1.6*S_(b-1.9),t1L=-1.6*S_(b-2.3),t1R=1.6*S_(b-2.4),t2L=-2*S_(b-2.7),t2R=2*S_(b-2.8))
        else:p=dict(hips=6.2*S_(a-.3),spine=-3.2*S_(a-.3),chest=(-8.2*S_(a-.6),0,3*q),neck=0,head=(5.8*S_(a-1.1),0,-2*q),aR=(9*S_(a-.5),12*S_(a-1.),0,9*S_(a-1.6),-(3+24*C_(a-.35))*q),aL=(9*S_(a-.5),12*S_(a-1.),0,9*S_(a-1.6),-(3-24*C_(a-.35))*q),t0=1.6*S_(b-1.9)*q,t1L=-1.6*S_(b-2.3)*q,t1R=1.6*S_(b-2.4)*q,t2L=-2*S_(b-2.7)*q,t2R=2*S_(b-2.8)*q)
        return H.legs(v,add(add(add(O0,c),p),flap(F,t)))
    return f
def to(K,v,c,x,p,sg=1,h=0.,k=0.,ph=0.,z=None):
    """몸 자세 c 에서 팔 x 의 주먹 끝이 p=(x, y) 에 닿는 조종값(서기와의 차이). sg 굽는 쪽(+ 반시계), k 늘임, ph 보는 쪽 기울기"""
    c={q:w for q,w in c.items() if q[:4]!='foot'};_,_,W,P=Kin.solve(K,v,add(O0,c));q=K.base[v][f'a1{x}'][1];S=P['chest']+W['chest']@np.array([q[0],q[1],0.]);z0=ARM0[fam(v)][x][5] if z is None else z;S=S+np.array([0,z0*TE,z0]);d=np.array(p,float)-S[:2];L=float(np.hypot(*d))/((1+k)*max(math.cos(rad(ph)),.05))
    lo,hi=(-60.,250.) if sg>0 else (-250.,60.);B=np.linspace(lo,hi,156);N=np.array([K.curve(x,v,b)[2] for b in B]);j=int(N.argmax());R9=range(j,len(B)) if sg>0 else range(j,-1,-1);R9=list(R9);i1=next((m for m,i in enumerate(R9) if N[i]<=L),None);b=B[R9[0]] if i1==0 else B[min(R9,key=lambda i:abs(N[i]-L))] if i1 is None else B[R9[i1-1]]+(B[R9[i1]]-B[R9[i1-1]])*(N[R9[i1-1]]-L)/max(N[R9[i1-1]]-N[R9[i1]],1e-6);A=math.degrees(math.atan2(d[1],d[0]));o=np.array([A,b,k,h,ph,z0])
    return o-np.array(ARM0[fam(v)][x],float)
def near(a,ref):
    """방향이 앞 열쇠에서 짧은 쪽으로 이어지게"""
    a=np.array(a,float).copy();a[0]=ref+wrapd(a[0]-ref);return a
def pose(K,v,c,R=None,L=None,**k):
    """몸 자세에 두 주먹 자리를 더한다. R=(x, y[, 굽는 쪽, 손목, 늘임, 기울기, 앞뒤])"""
    o=dict(c)
    for x,q in (('R',R),('L',L)):
        if q is None:continue
        q=list(q)+[1,0.,0.,0.,None][len(q)-2:];o['a'+x]=tuple(to(K,v,c,x,q[:2],q[2],q[3],q[4],q[5],q[6]))
    o.update(k);return o
def ways(K9,dR=None,dL=None):
    """팔 방향이 도는 쪽을 정한다: 열쇠 사이를 늘 짧은 쪽으로(크게 도는 곳은 dR·dL 로 직접)"""
    for x in ('aR','aL'):
        r=0.
        for _,d in K9:
            if x in d:q=np.r_[np.ravel(d[x]),np.zeros(6)][:6];q[0]=r+wrapd(q[0]-r);r=q[0];d[x]=tuple(q)
    return K9
def leaves(t0,t1,P0,V0,seed=0):
    """터져 나온 책장: t0 에 P0 에서 V0 로 흩날리다 t1 에 모로 서며 사라진다"""
    r=np.random.RandomState(seed);a0=r.uniform(0,360,5);w=r.uniform(-260,260,5);n=np.clip(r.normal(0,1,(5,3)),-1.15,1.15);f=r.uniform(3.,6.,5)
    def e(t,i):
        u=max(0.,t-t0);o={}
        for j,b in enumerate(LF):
            p=np.array(P0,float)+n[j]*np.array([.10,.10,.05]);d=(1-math.exp(-3.2*u))/3.2;q=p+(np.array(V0,float)+n[j]*np.array([.5,.8,.4]))*d+np.array([.05*S_(f[j]*u*3+j),-.5*u*u,0]);k=smooth((t-t1+.16)/.14);o[b]=(q[0],max(q[1],.06) if t0<t<t1-.02 else -30.,q[2],a0[j]+w[j]*u,56*S_(f[j]*u+j)*(1-k)+90*k)      # 터지기 전과 사라진 뒤에는 화면 밖(땅속 깊이)에 둔다
        return o
    return e
def both(*F):
    def e(t,i):
        o={}
        for f in F:
            if f:o=add(o,f(t,i))
        return o
    return e
FT=lambda *q:tuple(q)
# ================= ① 곧은 주먹: 가까운 팔을 어깨 높이로 뒤로 당겨 웅크렸다가, 한 걸음 내디디며 어깨 높이로 곧게 =================
def atk1(H,v):
    K=H.K;T=1.95;t2=.80;out=1.30
    if v=='S':
        b0=dict(x=.03,y=-.08,hips=-3,spine=-3,chest=-5,head=5,fl=3,footR=(-.08,.06,-4,0));b1=dict(footR=(-.17,0,0,0),x=-.10,y=-.13,hips=4,spine=4,chest=8,neck=-1,head=-8,fl=2,footL=(-.02,.05,6,0));b2=dict(footR=(-.17,0,0,0),x=-.15,y=-.16,hips=6,spine=5,chest=11,neck=-1,head=-12,fl=1,footL=(-.02,.09,9,0));bm=dict(footR=(-.17,0,-4,0),x=.02,y=-.12,hips=-1,spine=-1,chest=-2,neck=0,head=2,fl=4,footL=(.12,.05,4,0));h1=dict(x=.15,y=-.20,hips=-6,spine=-6,chest=-11,neck=2,head=17,fl=15,footL=(.27,0,0,0),footR=(-.17,.02,-14,0));h2=dict(x=.17,y=-.21,hips=-6,spine=-7,chest=-12,neck=2,head=20,fl=19,footL=(.27,0,0,0),footR=(-.17,.02,-14,0));h3=dict(x=.145,y=-.18,hips=-5,spine=-6,chest=-10,neck=2,head=14,fl=6,footL=(.27,0,0,0),footR=(-.17,.01,-10,0));r1=dict(x=.07,y=-.09,hips=-3,spine=-2,chest=-4,neck=0,head=4,fl=3,footL=(.10,.04,4,0),footR=(-.10,.0,-4,0));r2=dict(x=.0,y=-.04,hips=1,spine=1,chest=2,neck=0,head=-3,fl=5,footL=(.0,.0,0,0),footR=(-.02,.05,0,0))
        k=[(0,{**O0,'fl':3}),(.13,pose(K,v,b0,(-.50,.80),(.98,.92))),(.40,pose(K,v,b1,(-1.12,1.24,1,10),(.78,1.02,1,16))),(.62,pose(K,v,b2,(-1.24,1.30,1,14),(.70,1.06,1,22))),(.71,pose(K,v,b2,(-1.25,1.31,1,14),(.70,1.07,1,22))),(t2,pose(K,v,bm,(.42,1.10,1,20,.02),(.72,.98,1,10))),(.86,pose(K,v,h1,(1.49,.95,1,4,.05),(-.46,.92,-1,-6))),(.93,pose(K,v,h2,(1.53,.91,1,4,.08),(-.54,.98,-1,-10))),(1.18,pose(K,v,h3,(1.45,.93,1,4,.0),(-.40,.88,-1,0))),(1.44,pose(K,v,r1,(.62,.92,1,12,.0),(.62,.66,1,0))),(1.72,add(r2,dict(aR=(-6,6),aL=(4,-4)))),(T,{**O0,'fl':3})]
        return T,[(0,v,VIS['S']),(t2,'SA',VIS['SA']),(out,v,VIS['S'])],play(H,[(0,v),(t2,'SA'),(out,v)],ways(k),leaves(.855,out,(1.12,1.20,.3),(.08,1.6,.2),1)),dict(snap=.72,hit=HIT)
    if v=='F':
        b0=dict(x=.0,y=-.07,spine=(0,0,3),chest=(-2,0,5),head=(2,0,-4),fl=3);b1=dict(x=.05,y=-.08,hips=-3,spine=(-3,0,-3),chest=(-7,0,-7),head=(7,0,7),fl=2);b2=dict(x=.07,y=-.10,hips=-4,spine=(-4,0,-4),chest=(-10,0,-10),head=(10,0,10),fl=1);bm=dict(x=.02,y=-.10,hips=-1,spine=(0,0,3),chest=(0,0,5),head=(0,0,-2),fl=4,footR=(0,.05,0,.10));h1=dict(x=-.02,y=-.17,hips=2,spine=(3,0,12),chest=(7,0,17),head=(-5,0,-20),fl=15,z=.20,footR=(0,0,0,.16),footL=(0,0,0,-.24));h2=dict(x=-.02,y=-.185,hips=2,spine=(3,0,13),chest=(8,0,19),head=(-6,0,-22),fl=19,z=.21,footR=(0,0,0,.16),footL=(0,0,0,-.24));h3=dict(x=-.02,y=-.15,hips=1,spine=(2,0,10),chest=(5,0,14),head=(-4,0,-16),fl=6,z=.18,footR=(0,0,0,.16),footL=(0,0,0,-.22));r1=dict(x=.0,y=-.08,spine=(0,0,4),chest=(1,0,6),head=(0,0,-6),fl=3,z=.05,footR=(0,.04,0,.08),footL=(0,0,0,-.04));r2=dict(y=-.035,chest=-1.5,head=2.5,fl=5)
        k=[(0,{**O0,'fl':3}),(.13,pose(K,v,b0,(-.86,.78),(.80,.76,-1))),(.40,pose(K,v,b1,(-1.10,1.42,1,14),(.70,1.02,-1,-16))),(.62,pose(K,v,b2,(-1.18,1.56,1,18),(.64,1.08,-1,-22))),(.71,pose(K,v,b2,(-1.19,1.57,1,18),(.64,1.09,-1,-22))),(t2,pose(K,v,bm,(-.62,1.18,1,10,0,24,.05),(.70,.96,-1,-10))),(.86,pose(K,v,h1,(-.10,1.24,1,0,.06,60,.05),(.86,.98,-1,-4))),(.93,pose(K,v,h2,(-.06,1.20,1,0,.08,62,.05),(.90,1.0,-1,-8))),(1.18,pose(K,v,h3,(-.12,1.18,1,0,.02,58,.05),(.82,.86,-1,0))),(1.44,pose(K,v,r1,(-.70,.74,1,0,0,14,.03),(.76,.66,-1))),(1.72,add(r2,dict(aR=(3,-4),aL=(-3,4)))),(T,{**O0,'fl':3})]
        return T,[(0,v,VIS['F']),(t2,'FA',VIS['FA']),(out,v,VIS['F'])],play(H,[(0,v),(t2,'FA'),(out,v)],ways(k),leaves(.855,out,(-.50,.92,1.2),(-1.25,.35,.4),2)),dict(snap=.72,hit=HIT)
    b0=dict(x=.0,y=-.07,spine=(0,0,-3),chest=(2,0,-5),head=(-2,0,-1),fl=3);b1=dict(x=-.05,y=-.08,hips=3,spine=(3,0,3),chest=(7,0,7),head=(-7,0,2),fl=2);b2=dict(x=-.07,y=-.10,hips=4,spine=(4,0,4),chest=(10,0,10),head=(-10,0,3),fl=1);bm=dict(x=-.02,y=-.10,hips=1,spine=(0,0,-3),chest=(0,0,-5),head=(0,0,-1),fl=4,footR=(0,.05,0,.10));h1=dict(x=.02,y=-.16,hips=-2,spine=(-3,0,-12),chest=(-7,0,-17),head=(5,0,-5),fl=15,z=-.20,footR=(0,0,0,.16),footL=(0,0,0,-.24));h2=dict(x=.02,y=-.175,hips=-2,spine=(-3,0,-13),chest=(-8,0,-19),head=(6,0,-6),fl=19,z=-.21,footR=(0,0,0,.16),footL=(0,0,0,-.24));h3=dict(x=.02,y=-.14,hips=-1,spine=(-2,0,-10),chest=(-5,0,-14),head=(4,0,-4),fl=6,z=-.18,footR=(0,0,0,.16),footL=(0,0,0,-.22));r1=dict(x=.0,y=-.08,spine=(0,0,-4),chest=(-1,0,-6),head=(0,0,-1),fl=3,z=-.05,footR=(0,.04,0,.08),footL=(0,0,0,-.04));r2=dict(y=-.035,chest=1.5,head=-2.5,fl=5)
    k=[(0,{**O0,'fl':3}),(.13,pose(K,v,b0,(.86,.78,-1),(-.80,.76))),(.40,pose(K,v,b1,(1.10,1.42,-1,-14),(-.70,1.02,1,16))),(.62,pose(K,v,b2,(1.18,1.56,-1,-18),(-.64,1.08,1,22))),(.71,pose(K,v,b2,(1.19,1.57,-1,-18),(-.64,1.09,1,22))),(t2,pose(K,v,bm,(.80,1.40,-1,-10,0,-24,.0),(-.70,.96,1,10))),(.86,pose(K,v,h1,(.70,1.38,-1,0,.08,-54,-.06),(-.88,.98,1,4))),(.93,pose(K,v,h2,(.70,1.38,-1,0,.10,-56,-.06),(-.92,1.0,1,8))),(1.18,pose(K,v,h3,(.74,1.34,-1,0,.06,-54,-.05),(-.84,.86,1,0))),(1.44,pose(K,v,r1,(.80,.90,-1,0,0,-14,-.03),(-.76,.66,1))),(1.72,add(r2,dict(aR=(-3,4),aL=(3,-4)))),(T,{**O0,'fl':3})]
    return T,[(0,v,VIS['B']),(t2,'BA',VIS['BA']),(out,v,VIS['B'])],play(H,[(0,v),(t2,'BA'),(out,v)],ways(k),leaves(.855,out,(.72,1.45,-1.1),(.2,1.2,-.3),3)),dict(snap=.72,hit=HIT)
def whole(K,c):
    T,tr=c;n9=len(T);o={}
    for n in K.bn:
        pa=K.R.P[n]
        if pa is None:continue
        p,q=tr.get(n,(None,None));o[n]=(p if p is not None else np.tile(K.R.J[n]-K.R.J[pa],(n9,1)),q if q is not None else np.tile(np.array([0,0,0,1.]),(n9,1)))
    return T,o
SAG={**{k:1 for k in ('F','FA','FB','FC')},**{k:-1 for k in ('B','BA','BC')}}
def all_clips(K,only=None):
    H=HU(K,SAG);out={};meta={};G=globals()
    for v in 'SFB':
        for n,(dur,mk,m) in dict(idle=(TI,idle,{}),walk=(TW,walk9,dict(speed=VW))).items():
            if only and n+v not in only:continue
            c,x=bake(K,dur,[(0,v,VIS[v])],mk(H,v),loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=whole(K,c);meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n in ('atk1','atk2','cast','hit','death'):
            if n not in G or only and n+v not in only:continue
            dur,segs,fn,m=G[n](H,v);c,x=bake(K,dur,segs,fn,lag=False);out[n+v]=whole(K,c);meta[n+v]=dict(**m,**x)
    return out,meta

# ================= ② 두 주먹 내려치기: 두 팔을 앞으로 들어 머리 위로 곧게 치켜든 뒤, 온몸을 접으며 앞바닥을 친다 =================
def atk2(H,v):
    K=H.K;T=2.15;t2=.80;out=1.34
    if v=='S':
        b0=dict(x=.03,y=-.10,hips=-5,spine=-4,chest=-7,head=6,fl=3,footR=(-.08,.06,-4,0));b1=dict(footR=(-.15,0,0,0),x=.0,y=-.06,hips=0,spine=0,chest=0,head=0,fl=8);b2=dict(footR=(-.15,0,0,0),x=-.10,y=-.02,hips=5,spine=5,chest=9,neck=-1,head=-9,fl=12,footL=(-.02,.06,8,0));b3=dict(footR=(-.15,0,0,0),x=-.12,y=-.02,hips=6,spine=6,chest=11,neck=-2,head=-12,fl=4,footL=(-.03,.10,12,0));bm=dict(footR=(-.15,0,-4,0),x=.06,y=-.09,hips=-2,spine=-2,chest=-3,neck=0,head=2,fl=2,footL=(.12,.05,4,0))
        h1=dict(x=.25,y=-.29,hips=-13,spine=-11,chest=-17,neck=3,head=24,fl=22,footL=(.30,0,0,0),footR=(-.15,.03,-20,0));h2=dict(x=.26,y=-.32,hips=-14,spine=-12,chest=-19,neck=3,head=28,fl=26,footL=(.30,0,0,0),footR=(-.15,.03,-20,0));h3=dict(x=.25,y=-.27,hips=-12,spine=-10,chest=-15,neck=2,head=19,fl=7,footL=(.30,0,0,0),footR=(-.15,.02,-16,0));r1=dict(x=.09,y=-.12,hips=-4,spine=-3,chest=-5,neck=0,head=5,fl=3,footL=(.14,.05,5,0),footR=(-.10,.0,-4,0));r2=dict(x=.01,y=-.04,hips=1,spine=1,chest=2,neck=0,head=-3,fl=6,footL=(.0,.0,0,0),footR=(-.02,.05,0,0))
        k=[(0,{**O0,'fl':3}),(.12,pose(K,v,b0,(-.42,.72),(.90,.70))),(.27,pose(K,v,b1,(.72,1.36,1,16),(1.16,1.48,1,16))),(.44,pose(K,v,b2,(-.86,2.86,-1,-2),(.80,2.80,1,4))),(.62,pose(K,v,b3,(-1.02,3.10,-1,-2,.02),(.62,3.10,1,4,.02))),(.72,pose(K,v,b3,(-1.04,3.10,-1,-2,.02),(.60,3.11,1,4,.02))),(t2,pose(K,v,bm,(.70,2.80,-1,0,.02),(1.36,2.36,1,0,.02))),(.86,pose(K,v,h1,(1.40,.12,1,-6,.06),(1.66,.17,1,-6,.02))),(.93,pose(K,v,h2,(1.40,.06,1,-8,.06),(1.66,.12,1,-8,.02))),(1.20,pose(K,v,h3,(1.38,.10,1,-4,.02),(1.62,.16,1,-4,.0))),(1.52,pose(K,v,r1,(.42,.62,1,8),(1.02,.72,1,6))),(1.88,add(r2,dict(aR=(-5,6),aL=(4,-4)))),(T,{**O0,'fl':3})]
        L=both(leaves(.855,out,(1.30,.22,.3),(.75,2.3,.25),4))
        return T,[(0,v,VIS['S']),(t2,'SA',VIS['SA']),(out,v,VIS['S'])],play(H,[(0,v),(t2,'SA'),(out,v)],ways(k),L),dict(snap=.72,hit=HIT)
    q=1 if v=='F' else -1;g=lambda x,y,sg=1,h=0.,k=0.,ph=0.,z=None:(x*q,y,sg*q,h*q,k,ph*q,z);n1,n2=('R','L')
    b0=dict(y=-.10,spine=(0,0,4*q),chest=(0,0,7*q),head=(0,0,-6 if q>0 else -2),fl=3);b1=dict(y=-.04,chest=(0,0,-2*q),head=(0,0,0),fl=8);b2=dict(y=.0,hips=0,spine=(0,0,-4*q),chest=(0,0,-8*q),head=(0,0,8*q),fl=12);b3=dict(y=.01,spine=(0,0,-5*q),chest=(0,0,-11*q),head=(0,0,11 if q>0 else -3),fl=4);bm=dict(y=-.08,spine=(0,0,3*q),chest=(0,0,6*q),head=(0,0,-3),fl=2)
    h1=dict(y=-.27,spine=(0,0,15*q),chest=(0,0,22*q),head=(0,0,-22 if q>0 else -5),fl=22,z=.20*q,footL=(0,0,0,.16*q),footR=(0,0,0,-.20*q));h2=dict(y=-.30,spine=(0,0,16*q),chest=(0,0,24*q),head=(0,0,-25 if q>0 else -6),fl=26,z=.21*q,footL=(0,0,0,.16*q),footR=(0,0,0,-.20*q));h3=dict(y=-.25,spine=(0,0,13*q),chest=(0,0,19*q),head=(0,0,-19 if q>0 else -4),fl=7,z=.19*q,footL=(0,0,0,.16*q),footR=(0,0,0,-.18*q));r1=dict(y=-.11,spine=(0,0,5*q),chest=(0,0,7*q),head=(0,0,-6),fl=3,z=.06*q,footL=(0,.04,0,.08*q),footR=(0,0,0,-.04*q));r2=dict(y=-.04,chest=0,head=2,fl=6)
    if q>0:f0,f1=(.50,.54);S9=((-.42,.10),(.42,.12));sy=.30
    else:f0,f1=(.74,.76);S9=((-.80,.30),(.80,.32));sy=.42
    P9=lambda c,A,B:pose(K,v,c,g(*A),g(*B))
    k=[(0,{**O0,'fl':3}),(.12,P9(b0,(-.84,.72,1),(.82,.70,-1))),(.27,P9(b1,(-1.42,1.52,1,8),(1.40,1.46,-1,-8))),(.44,P9(b2,(-1.00,2.86,1,4),(1.00,2.80,-1,-4))),(.62,P9(b3,(-.88,3.12,1,4,.02),(.90,3.06,-1,-4,.02))),(.72,P9(b3,(-.87,3.13,1,4,.02),(.89,3.07,-1,-4,.02))),(t2,P9(bm,(-.66,2.56,1,0,.0,34),(.68,2.50,-1,0,.0,34))),(.86,P9(h1,(-f0,sy,1,0,.08,42),(f1,sy+.02,-1,0,.12,42))),(.93,P9(h2,(-f0,sy-.05,1,0,.08,42),(f1,sy-.03,-1,0,.12,42))),(1.20,P9(h3,(-f0,sy,1,0,.05,41),(f1,sy+.02,-1,0,.09,41))),(1.52,P9(r1,(-.78,.74,1,0,0,10),(.78,.70,-1,0,0,10))),(1.88,add(r2,dict(aR=(3*q,-4*q),aL=(-3*q,4*q)))),(T,{**O0,'fl':3})]
    L=leaves(.855,out,(0,.34,1.15*q),(.1,2.3,.15*q),5);A_=('FB','BA')[q<0]
    return T,[(0,v,VIS[v]),(t2,A_,VIS[A_]),(out,v,VIS[v])],play(H,[(0,v),(t2,A_),(out,v)],ways(k),L),dict(snap=.72,hit=HIT)
# ================= ③ 잉크 안개: 말린 두루마리를 가슴 앞에서 두 주먹으로 쥐고, 양옆으로 활짝 펼친 뒤 내밀며 잉크를 뿜는다 =================
def cast(H,v):
    K=H.K;T=2.35;t1=.24;out=1.86
    def ex(t,i):
        k=smooth((t-.52)/.2)*(1-smooth((t-.92)/.04));r=smooth((t-REL)/.05)*(1-smooth((t-1.40)/.2));a=(.7*k+1.0*r);return dict(chest=(.6*a*S_(t*61),),head=(1.2*a*S_(t*57+1),),aR=(.7*a*S_(t*66),),aL=(-.7*a*S_(t*63+1),))
    if v=='S':
        b0=dict(x=.02,y=-.08,hips=-2,spine=-2,chest=-4,head=4,fl=3,footR=(-.08,.06,-4,0));b1=dict(footR=(-.16,0,0,0),x=.0,y=-.12,hips=0,spine=-1,chest=-3,neck=0,head=2,fl=5);b2=dict(footR=(-.16,0,0,0),x=-.05,y=-.15,hips=3,spine=2,chest=5,neck=-1,head=-7,fl=8,footL=(-.01,.03,4,0));b3=dict(footR=(-.16,0,0,0),x=-.06,y=-.16,hips=4,spine=3,chest=6,neck=-1,head=-9,fl=2,footL=(-.01,.06,6,0));h1=dict(x=.13,y=-.15,hips=-5,spine=-4,chest=-8,neck=1,head=11,fl=14,footL=(.18,0,0,0),footR=(-.16,.02,-10,0));h2=dict(x=.15,y=-.16,hips=-6,spine=-4,chest=-9,neck=1,head=13,fl=17,footL=(.18,0,0,0),footR=(-.16,.02,-10,0));h3=dict(x=.11,y=-.13,hips=-3,spine=-3,chest=-6,neck=0,head=7,fl=5,footL=(.18,0,0,0),footR=(-.16,.01,-8,0));r1=dict(x=.05,y=-.08,hips=-1,spine=-1,chest=-2,head=1,fl=3,footL=(.10,.04,4,0),footR=(-.10,.0,-4,0));r2=dict(x=.0,y=-.04,hips=1,spine=1,chest=1.5,head=-2,fl=5,footL=(0,0,0,0),footR=(-.02,.05,0,0))
        k=[(0,{**O0,'fl':3}),(.12,pose(K,v,b0,(-.40,.74),(.92,.72))),(t1,pose(K,v,b0,(.34,1.10,1,10,0,0,0),(.76,1.12,1,20,0,22))),(.42,pose(K,v,b1,(.36,1.16,1,10,0,0,0),(.68,1.20,1,26,0,24))),(.66,pose(K,v,b2,(-.10,1.22,1,6,0,0,0),(1.16,1.46,1,22,0,22))),(.90,pose(K,v,b3,(-.16,1.24,1,4,0,0,0),(1.18,1.52,1,24,0,22))),(REL,pose(K,v,h1,(.42,1.16,1,8,0,0,0),(1.66,1.40,1,14,.10,20))),(1.06,pose(K,v,h2,(.45,1.15,1,8,0,0,0),(1.71,1.40,1,14,.13,20))),(1.36,pose(K,v,h3,(.36,1.12,1,8,0,0,0),(1.60,1.36,1,16,.06,20))),(1.62,pose(K,v,r1,(.40,1.02,1,8,0,0,0),(.86,1.06,1,20,0,20))),(out,pose(K,v,r1,(.34,.94,1,8,0,0,0),(.78,.98,1,16,0,18))),(2.12,add(r2,dict(aR=(-4,6),aL=(4,-4)))),(T,{**O0,'fl':3})]
        return T,[(0,v,VIS['S']),(t1,'SC',VIS['SC']),(out,v,VIS['S'])],play(H,[(0,v),(t1,'SC'),(out,v)],ways(k),ex),dict(snap=.90,hit=REL)
    q=1 if v=='F' else -1;g=lambda x,y,sg=1,h=0.,k=0.,ph=0.,z=None:(x*q,y,sg*q,h*q,k,ph,z);Z=.12 if q>0 else -.10
    b0=dict(y=-.08,spine=(0,0,3*q),chest=(0,0,5*q),head=(0,0,-4),fl=3);b1=dict(y=-.10,spine=(0,0,3*q),chest=(0,0,6*q),head=(0,0,-3),fl=5);b2=dict(y=-.11,spine=(0,0,-3*q),chest=(0,0,-6*q),head=(0,0,6*q),fl=8);b3=dict(y=-.12,spine=(0,0,-4*q),chest=(0,0,-8*q),head=(0,0,8*q),fl=2);h1=dict(y=-.16,spine=(0,0,9*q),chest=(0,0,14*q),head=(0,0,-15 if q>0 else -4),fl=14,z=.18*q,footL=(0,0,0,.18*q),footR=(0,0,0,-.14*q));h2=dict(y=-.17,spine=(0,0,10*q),chest=(0,0,15*q),head=(0,0,-17 if q>0 else -5),fl=17,z=.19*q,footL=(0,0,0,.18*q),footR=(0,0,0,-.14*q));h3=dict(y=-.13,spine=(0,0,7*q),chest=(0,0,10*q),head=(0,0,-11 if q>0 else -3),fl=5,z=.16*q,footL=(0,0,0,.18*q),footR=(0,0,0,-.12*q));r1=dict(y=-.08,spine=(0,0,3*q),chest=(0,0,4*q),head=(0,0,-3),fl=3,z=.05*q,footL=(0,.03,0,.08*q),footR=(0,0,0,-.03*q));r2=dict(y=-.04,chest=1*q,head=-2*q,fl=5)
    P9=lambda c,A,B:pose(K,v,c,g(*A),g(*B))
    if q>0:k=[(0,{**O0,'fl':3}),(.12,P9(b0,(-.80,.74,1),(.78,.72,-1))),(t1,P9(b0,(-.20,1.02,1,10,0,18,Z),(.22,1.02,-1,-10,0,18,Z))),(.42,P9(b1,(-.17,1.12,1,10,0,18,Z),(.19,1.14,-1,-10,0,18,Z))),(.66,P9(b2,(-.66,1.44,1,10,0,18,Z),(.68,1.46,-1,-10,0,18,Z))),(.90,P9(b3,(-.70,1.50,1,10,0,18,Z),(.72,1.52,-1,-10,0,18,Z))),(REL,P9(h1,(-.60,1.42,1,6,.06,58,Z),(.62,1.44,-1,-6,.10,58,Z))),(1.06,P9(h2,(-.60,1.40,1,6,.08,60,Z),(.62,1.42,-1,-6,.12,60,Z))),(1.36,P9(h3,(-.60,1.34,1,6,.03,56,Z),(.62,1.36,-1,-6,.07,56,Z))),(1.62,P9(r1,(-.26,1.02,1,10,0,20,Z),(.28,1.02,-1,-10,0,20,Z))),(out,P9(r1,(-.24,.92,1,8,0,18,Z),(.26,.92,-1,-8,0,18,Z))),(2.12,add(r2,dict(aR=(3,-4),aL=(-3,4)))),(T,{**O0,'fl':3})]
    else:k=[(0,{**O0,'fl':3}),(.12,P9(b0,(-.80,.74,1),(.78,.72,-1))),(t1,P9(b0,(-1.00,1.30,1,4,0,-10,Z),(1.00,1.28,-1,-4,0,-10,Z))),(.42,P9(b1,(-.88,2.16,1,0,0,-12,Z),(.88,2.14,-1,0,0,-12,Z))),(.66,P9(b2,(-.94,2.50,1,0,0,-12,Z),(.94,2.50,-1,0,0,-12,Z))),(.90,P9(b3,(-.96,2.56,1,0,0,-12,Z),(.96,2.56,-1,0,0,-12,Z))),(REL,P9(h1,(-.84,2.12,1,0,.04,-50,Z),(.84,2.12,-1,0,.08,-50,Z))),(1.06,P9(h2,(-.84,2.08,1,0,.06,-52,Z),(.84,2.08,-1,0,.10,-52,Z))),(1.36,P9(h3,(-.84,2.02,1,0,.02,-48,Z),(.84,2.02,-1,0,.05,-48,Z))),(1.62,P9(r1,(-.92,1.60,1,0,0,-16,Z),(.92,1.58,-1,0,0,-16,Z))),(out,P9(r1,(-.94,1.10,1,0,0,-6,-.05),(.94,1.08,-1,0,0,-6,-.05))),(2.12,add(r2,dict(aR=(-3,4),aL=(3,-4)))),(T,{**O0,'fl':3})]
    A_=('FC','BC')[q<0];return T,[(0,v,VIS[v]),(t1,A_,VIS[A_]),(out,v,VIS[v])],play(H,[(0,v),(t1,A_),(out,v)],ways(k),ex),dict(snap=.90,hit=REL)
# ================= 맞음 =================
def hit(H,v):
    T=.70;K=H.K
    if v=='S':k=[(0,{**O0,'fl':3}),(.05,dict(x=-.09,y=-.03,hips=6,spine=6,chest=12,neck=2,head=17,fl=20,aR=(26,20,0,14),aL=(30,24,0,16),t0=5,t1L=-5,t1R=5,t2L=-4,t2R=4)),(.18,dict(x=-.13,y=-.14,hips=7,spine=-6,chest=-9,neck=-2,head=-9,fl=26,aR=(-14,-10,0,-10),aL=(-10,16,0,-8),t0=-3,t1L=4,t1R=-3,t2L=3,t2R=-3)),(.42,dict(x=-.04,y=-.06,hips=-1,spine=2,chest=4,neck=0,head=-4,fl=8,aR=(6,6),aL=(5,-4),t0=1,t1L=-1,t1R=1,t2L=0,t2R=0)),(T,{**O0,'fl':3})]
    else:q=1 if v=='F' else -1;k=[(0,{**O0,'fl':3}),(.05,dict(x=.05*q,y=-.03,hips=3*q,spine=(3*q,0,-7*q),chest=(8*q,0,-12*q),neck=q,head=(11*q,0,-6),fl=20,aR=(-16*q,14*q,0,-10*q),aL=(18*q,-14*q,0,10*q),t0=5,t1L=-5,t1R=5,t2L=-4,t2R=4)),(.18,dict(x=.075*q,y=-.17,hips=4*q,spine=(-4*q,0,11*q),chest=(-8*q,0,15*q),neck=0,head=(-6*q,0,2),fl=26,aR=(12*q,-8*q,0,8*q),aL=(-12*q,8*q,0,-8*q),t0=-3,t1L=4,t1R=-3,t2L=3,t2R=-3)),(.42,dict(x=.02*q,y=-.06,hips=-1*q,spine=(q,0,-2*q),chest=(2*q,0,-3*q),neck=0,head=(-3*q,0,0),fl=8,aR=(-3*q,4*q),aL=(4*q,-4*q),t0=1,t1L=-1,t1R=1,t2L=0,t2R=0)),(T,{**O0,'fl':3})]
    return T,[(0,v,VIS[v])],play(H,[(0,v)],k),{}
# ================= 쓰러짐: 꿰맨 실이 풀리며 책이 한 권씩 떨어지고, 마지막에 빈 원고지가 더미 위로 내려앉는다 =================
#   이름: (떨어지기 시작, 가운데 x, 낮은 끝의 높이, z, 각도, 눕기, 튐)
_P=dict(ftR=(.90,-.60,0,.06,34,30,.02),ftL=(.94,.62,0,.02,-26,30,.02),shR=(.88,-.30,0,-.10,66,46,.03),shL=(.92,.34,0,-.12,-60,46,.03),thR=(.86,-.30,.05,-.16,46,36,.03),thL=(.90,.24,.05,-.18,-40,36,.03),
 t2L=(.84,-.30,0,.08,12,46,.03),t2R=(.86,.32,0,.06,-14,46,.03),t1L=(.88,-.48,.06,-.02,14,46,.04),t1R=(.90,.52,.07,-.04,-16,46,.04),t0=(.93,.0,.24,.10,7,40,.05),
 hnR=(.44,-1.12,0,.20,36,16,.09),a6R=(.465,-.88,0,.36,58,58,.07),a5R=(.505,-1.02,.10,-.02,20,48,.07),a4R=(.55,-.72,.08,.16,104,48,.06),a3R=(.61,-.84,.24,.0,40,44,.06),a2R=(.67,-.58,.32,.06,8,44,.05),a1R=(.735,-.40,0,.44,74,62,.05),a0R=(.83,-.26,.46,.12,18,40,.04),
 hnL=(.52,1.10,0,.16,-26,16,.09),a5L=(.545,.86,0,.34,-52,56,.07),a4L=(.585,1.00,.10,-.04,-14,48,.07),a3L=(.64,.70,.09,.14,-92,48,.06),a2L=(.70,.80,.24,.0,-36,44,.06),a1L=(.765,.50,.34,.05,-6,44,.05),a0L=(.85,.24,.46,.10,-22,40,.04),
 cT=(.62,-.62,.0,.50,24,66,.05),cE=(.66,-.18,.40,.20,30,46,.04),cF=(.70,.44,.36,.20,-34,46,.04),cK=(.60,.70,.0,.50,-40,64,.05),cD=(.74,-.12,.0,.54,-16,62,.05),cG=(.76,.58,.02,.42,38,60,.05),cH=(.72,-.70,.04,.40,-30,60,.05),cA=(.80,.16,.18,.34,14,54,.05),cB=(.84,.36,.0,.52,-28,64,.05),cC=(.86,-.38,.0,.56,20,64,.05),
 head=(1.10,.10,.42,.30,-24,34,.0,2.3))
def _pile(sx=1.,dx=0.,flip=False,t=0.,ang=0.):
    o={}
    for n,q in _P.items():
        q=list(q);q[1]=q[1]*sx+dx
        if flip:q[1]=-q[1];q[4]=-q[4]
        o[n]=tuple(q)
    return o
PILE=dict(S=_pile(dx=.06),F=_pile(),B=_pile(flip=True));PILE['B']['head']=(1.10,.10,.24,-.10,15,40,.0,2.3)      # 뒤에서는 원고지가 더미 너머로 내려앉는다
def death(H,v):
    T=3.0;q=1 if v!='B' else -1;ex=lambda t,i:dict(fall=(t,))
    if v=='S':k=[(0,{**O0,'fl':3}),(.08,dict(x=-.09,y=-.02,hips=6,spine=6,chest=13,neck=3,head=18,fl=22,aR=(24,18,0,12),aL=(28,22,0,14))),(.34,dict(x=-.06,y=-.17,hips=4,spine=-6,chest=-10,neck=-2,head=-10,fl=26,aR=(2,-14,0,-10),aL=(-10,6,0,-8))),(.62,dict(x=.0,y=-.40,hips=-3,spine=-12,chest=-17,neck=-3,head=-8,fl=14,aR=(10,-30,0,-14),aL=(-14,-20,0,-8))),(.86,dict(x=.03,y=-.585,hips=-5,spine=-15,chest=-20,neck=-3,head=-12,fl=22,aR=(12,-34,0,-14),aL=(-16,-24,0,-8))),(1.4,dict(x=.03,y=-.60,hips=-6,spine=-18,chest=-24,neck=-3,head=-14,fl=0,aR=(12,-34),aL=(-16,-24))),(T,dict(x=.03,y=-.60,hips=-6,spine=-18,chest=-24,neck=-3,head=-14,fl=0,aR=(12,-34),aL=(-16,-24)))]
    else:k=[(0,{**O0,'fl':3}),(.08,dict(x=.03*q,y=-.02,hips=3*q,spine=(3*q,0,-7*q),chest=(8*q,0,-12*q),neck=q,head=(11*q,0,-6),fl=22,aR=(-16*q,14*q,0,-10*q),aL=(18*q,-14*q,0,10*q))),(.34,dict(x=.02*q,y=-.17,hips=-2*q,spine=(-4*q,0,9*q),chest=(-7*q,0,12*q),neck=0,head=(-7*q,0,2),fl=26,aR=(6*q,-12*q,0,6*q),aL=(-8*q,10*q,0,-6*q))),(.62,dict(x=.0,y=-.40,hips=2*q,spine=(5*q,0,12*q),chest=(8*q,0,16*q),neck=0,head=(8*q,0,2),fl=14,aR=(12*q,-24*q,0,8*q),aL=(-10*q,22*q,0,-8*q))),(.86,dict(x=-.01*q,y=-.585,hips=3*q,spine=(7*q,0,14*q),chest=(10*q,0,18*q),neck=0,head=(10*q,0,2),fl=22,aR=(14*q,-28*q,0,8*q),aL=(-12*q,26*q,0,-8*q))),(1.4,dict(x=-.01*q,y=-.60,hips=3*q,spine=(8*q,0,16*q),chest=(12*q,0,20*q),neck=0,head=(12*q,0,2),fl=0,aR=(14*q,-28*q),aL=(-12*q,26*q))),(T,dict(x=-.01*q,y=-.60,hips=3*q,spine=(8*q,0,16*q),chest=(12*q,0,20*q),neck=0,head=(12*q,0,2),fl=0,aR=(14*q,-28*q),aL=(-12*q,26*q)))]
    return T,[(0,v,VIS[v])],play(H,[(0,v)],k,ex),{}
