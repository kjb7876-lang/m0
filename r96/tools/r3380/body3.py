"""body3.py: 사람 움직임 기록(3D)을 카드 인형의 뼈에 입힌다(R3380~).
 카드 인형은 원화 조각이 화면을 보는 판이라, 뼈가 화면 안에서만 돌면 골반과 가슴이 비틀리지 않아 판자처럼 보인다.
 여기서는 몸을 먼저 3D 로 움직이고(골반·가슴·어깨·고관절의 앞뒤 자리까지) 보기(S F B)마다 비춘 자리에 뼈를 놓는다.
 - 팔다리: 화면에 비친 방향으로 돌리고, 깊이 쪽으로 뻗은 만큼 뼈를 화면 안팎으로 기울여 짧아 보이게 한다
 - 골반·가슴·머리: 선 자세에서 달라진 만큼을 세 축으로 돌린다(좌우 비틀기 포함)
 - 어깨·고관절: 비틀린 만큼 앞뒤로 옮긴다
 몸틀 좌표: 앞 +Z, 위 +Y, 사람의 왼쪽 +X. 화면: 오른쪽 +x, 위 +y, 보는 사람 쪽 +z"""
import sys,math,numpy as np
sys.path[:0]=['/tmp/e1','/tmp/bkA'];import bk
from bvh import load
from mo81 import Kin9
from mo import Rx,Ry,Rz,m2q,q2m,slerp,spring
from card import R2,wrap
nz=lambda v:v/max(np.linalg.norm(v),1e-9)
FACE=dict(S=72.,F=0.,B=180.)          # 보기마다 몸틀의 앞이 향하는 쪽(0 보는 사람, 90 화면 오른쪽)
LIMB=dict(armR=('RightArm','RightForeArm'),foreR=('RightForeArm','RightHand'),handR=('RightHand','RightHandIndex1_e'),armL=('LeftArm','LeftForeArm'),foreL=('LeftForeArm','LeftHand'),handL=('LeftHand','LeftHandIndex1_e'))
def clamp(x,a):return a*math.tanh(x/a) if abs(x)>.55*a else x
def ypr(D):
    """D = Ry(y) Rx(p) Rz(r) → 도"""
    p=math.asin(np.clip(-D[1,2],-1,1));y=math.atan2(D[0,2],D[2,2]);r=math.atan2(D[1,0],D[1,1]);return [math.degrees(q) for q in(y,p,r)]
def rpy(D):
    """D = Rz(r) Rx(p) Ry(y) → 도 (y, p, r). 먼저 몸이 화면에서 기운 쪽, 그다음 보는 사람 쪽으로 숙인 만큼, 끝으로 제 몸통 축으로 비튼 만큼. 누운 몸도 바르게 읽는다"""
    u=D[:,1];r=math.atan2(-u[0],u[1]);p=math.asin(np.clip(u[2],-1,1));Q=Rx(-math.degrees(p))@Rz(-math.degrees(r))@D;return math.degrees(math.atan2(Q[0,2],Q[0,0])),math.degrees(p),math.degrees(r)
class Rec:
    """기록 한 토막을 몸틀 자세의 열로: 앞을 +Z 로 맞추고, 크기를 다리 길이 1 로"""
    def __init__(s,f,a,b,face=None,mir=False,inplace=False,cont=False):
        P,R=load(f);s.leg=float(np.linalg.norm(P['LeftUpLeg'][0]-P['LeftLeg'][0])+np.linalg.norm(P['LeftLeg'][0]-P['LeftFoot'][0]));an=float(P['LeftFoot'][0][1]);N=len(P['Hips']);b=min(b,N-1);I=np.arange(a,b+1)
        tr=P['Hips'][b]-P['Hips'][a]
        if face=='move':th=math.atan2(tr[0],tr[2])
        else:fw=R['Hips'][I].mean(0)@np.array([0,0,1.]);th=math.atan2(fw[0],fw[2])+math.radians(face or 0)
        Q=Ry(-math.degrees(th));o=np.array([P['Hips'][a][0],0,P['Hips'][a][2]]);s.P={n:((x[I]-o)@Q.T)/s.leg for n,x in P.items()};s.R={n:np.einsum('ij,njk,kl->nil',Q,x[I],np.eye(3)) for n,x in R.items()};s.n=len(I);s.an=an/s.leg;s.v=0.
        s.hip0=float(P['LeftUpLeg'][0][1])/s.leg;pt=lambda x:math.degrees(math.asin(np.clip(nz(P[x+'ToeBase_e'][0]-P[x+'Foot'][0])[1],-1,1)));s.pit=(pt('Left')+pt('Right'))/2
        if mir:
            M=np.diag([-1.,1,1]);sw=lambda n:n.replace('Left','#').replace('Right','Left').replace('#','Right') if 'Left' in n or 'Right' in n else ('L'+n[1:] if n.startswith('RHip') else 'R'+n[1:] if n.startswith('LHip') else n)
            s.P={sw(n):x@M for n,x in s.P.items()};s.R={sw(n):M@x@M for n,x in s.R.items()}
        if inplace:
            v=(s.P['Hips'][-1]-s.P['Hips'][0])/(s.n-1);s.v=float(v[2]);
            for n in s.P:s.P[n]=s.P[n]-np.arange(s.n)[:,None]*np.array([v[0],0,v[2]])
    def at(s,u):
        """u 번째 장(소수 가능) → 자세"""
        u=float(np.clip(u,0,s.n-1));i=min(int(u),s.n-2);k=u-i;o=dict(P={n:x[i]*(1-k)+x[i+1]*k for n,x in s.P.items()},R={n:slerp(s.R[n][i],s.R[n][i+1],k) for n in('Hips','Spine1','Head')});o['an']=s.an;o['hip0']=s.hip0;o['pit']=s.pit;return o
def pose(r,k=1.):
    """기록의 한 장 → 우리 몸틀의 자세: 골반(자리·돌림), 가슴, 머리, 팔다리 방향, 발(자리·들림)"""
    P,R=r['P'],r['R'];g=lambda a,b:nz(P[b]-P[a]);d={n:g(*q) for n,q in LIMB.items()};hc=(P['LeftUpLeg']+P['RightUpLeg'])/2;o=dict(hip=hc-np.array([0,r['hip0'],0]),pel=R['Hips'],che=R['Spine1'],hea=R['Head'],d=d)
    for x,X in(('R','Right'),('L','Left')):
        o['an'+x]=P[X+'Foot']-np.array([0,r['an'],0]);o['kn'+x]=g(X+'UpLeg',X+'Leg');o['sk'+x]=g(X+'Leg',X+'Foot');t=g(X+'Foot',X+'ToeBase_e');o['toe'+x]=t;o['pi'+x]=np.array([math.degrees(math.asin(np.clip(t[1],-1,1)))-r['pit']]);o['cl'+x]=P[X+'Arm']-P['Spine1']
    return o
def mixp(a,b,k):
    """두 자세 섞기(0 이면 a)"""
    if k<=0:return a
    if k>=1:return b
    o={}
    for n in a:
        if n=='d':o[n]={m:nz(a[n][m]*(1-k)+b[n][m]*k+1e-6) for m in a[n]}
        elif a[n].ndim==2:o[n]=slerp(a[n],b[n],k)
        elif n[:2] in('kn','sk','to'):o[n]=nz(a[n]*(1-k)+b[n]*k)
        else:o[n]=a[n]*(1-k)+b[n]*k
    return o
class Fig:
    """카드 인형 하나의 몸틀: 원화마다 그려진 관절 자리에 3D 자세를 얹는다"""
    def __init__(s,K,face=None,yaw=(26.,30.,34.),amp=None):
        s.hk=.45;s.K=K;s.dr={};s.rec=None;s.ov=None;s.FACE={**FACE,**(face or {})};s.yw=yaw;R=K.R;s.W0={};s.P0={}
        for v in K.base:_,_,W,P=K.solve(v,{});s.W0[v]=W;s.P0[v]=P
        F='F';P=s.P0['F'];l=lambda a,b:float(np.linalg.norm(P[a][:2]-P[b][:2]));tip=lambda n:s.end('F',n)-P[n]
        s.L=dict(armR=l('armR','foreR'),foreR=l('foreR','handR'),handR=float(np.hypot(*tip('handR')[:2])),thR=l('thR','shR'),shR=l('shR','ftR'),armL=l('armL','foreL'),foreL=l('foreL','handL'),handL=float(np.hypot(*tip('handL')[:2])),thL=l('thL','shL'),shL=l('shL','ftL'))
        for a in('arm','fore','hand','th','sh'):m=(s.L[a+'R']+s.L[a+'L'])/2;s.L[a+'R']=s.L[a+'L']=m
        s.leg=s.L['thR']+s.L['shR'];s.sw=abs(P['armR'][0]-P['armL'][0])/2;s.hw=abs(P['thR'][0]-P['thL'][0])/2;s.shy=P['armR'][1]-P['chest'][1];s.sp=float(P['chest'][1]-P['hips'][1])+.2
    def end(s,v,n):
        T=s.K.R.T[n]-s.K.R.J[n];return s.P0[v][n]+s.W0[v][n]@T
    def view(s,v):return Ry(s.FACE[v[0]])
    def solve(s,v,p,ex=None):
        """자세 p → {뼈: (세계 돌림, 세계 자리)}. ex: 뼈마다 더할 화면 각도(도) 따위"""
        ex=ex or {};K=s.K;V=s.view(v);W0,P0=s.W0[v],s.P0[v];W={'root':np.eye(3)};P={'root':np.zeros(3)};pr=lambda x:V@x;has=lambda n:n in W0;yh,yc,yd=s.yw
        def tor(R,ly,base=None):
            D=V@R@V.T;y,q,r=rpy(D);return Rz(r)@Rx(clamp(q,34.))@Ry(clamp(y,ly))
        Dh=tor(p['pel'],yh);Dc=tor(p['che'],yc);Dd=slerp(np.eye(3),tor(p['hea'],yd),s.hk)
        for n,q in ex.get('tor',{}).items():
            y,q9,r=q
            if n=='hips':Dh=Ry(y)@Rx(q9)@Rz(r)@Dh
            if n in('hips','chest'):Dc=Ry(y)@Rx(q9)@Rz(r)@Dc
            Dd=Ry(y*.6)@Rx(q9*.6)@Rz(r*.6)@Dd if n!='head' else Ry(y)@Rx(q9)@Rz(r)@Dd
        hp=P0['hips']+pr(p['hip'])*s.leg*np.array([1,1,.5]);W['hips']=Dh@W0['hips'];P['hips']=hp
        Ds=q2m(m2q(slerp(Dh,Dc,.5)));Dn=slerp(Dc,Dd,.5);D=dict(spine=Ds,chest=Dc,neck=Dn,head=Dd);par=dict(spine=('hips',Dh),chest=('spine',Ds),neck=('chest',Dc),head=('neck',Dn))
        for n in('spine','chest','neck','head'):
            pa,Da=par[n];P[n]=P[pa]+Da@(P0[n]-P0[pa]);W[n]=D[n]@W0[n]
        # 어깨: 그려진 자리를 가슴과 함께 돌리고, 원화에 없는 앞뒤 깊이만큼 더 밀어 준다
        for x,sg in(('R',-1.),('L',1.)):
            if has('arm'+x):
                z=np.array([sg*s.sw,0,0]);full=pr(p['che']@z)-pr(z);flat=(Dc-np.eye(3))@np.array([P0['arm'+x][0]-P0['chest'][0],0,0]);e=(full-flat);ou=math.copysign(1,P0['arm'+x][0]-P0['chest'][0]);e[0]=ou*(lambda q:min(q,.012) if q>0 else max(q,-.07))(e[0]*ou);cl=p.get('cu'+x,0.);P['arm'+x]=P['chest']+Dc@(P0['arm'+x]-P0['chest'])+np.array([e[0],max(-.03,min(.03,e[1]*.6))+cl,0.])
                for n in('arm','fore','hand'):
                    b=n+x;d=pr(p['d'][b]);W[b],q=s.limb(v,b,d*s.L[b],ex.get(b,0.));c=dict(arm='fore',fore='hand').get(n)
                    if c and has(c+x):P[c+x]=P[b]+q
        for x,sg in(('R',-1.),('L',1.)):
            if not has('th'+x):continue
            z=np.array([sg*s.hw,0,0]);full=pr(p['pel']@z)-pr(z);H=P['hips']+Dh@(P0['th'+x]-P0['hips']);flat=(Dh-np.eye(3))@np.array([P0['th'+x][0]-P0['hips'][0],0,0]);e=full-flat;H=H+np.array([e[0],e[1],0.]);P['th'+x]=H
            # 발목: 그려진 자리 + (기록의 발 자리 - 바로 선 자리)
            A=P0['ft'+x]+pr(p['an'+x]-np.array([sg*s.hw/s.leg*p.get('hwk',1.),0,0]))*s.leg;A[2]=P0['ft'+x][2]+(A[2]-P0['ft'+x][2])
            l1,l2=s.L['th'+x],s.L['sh'+x];z0=H[2];A3=np.array([A[0],A[1],z0+pr(p['an'+x]-p['hip'])[2]*s.leg*(.3 if v[0]=='S' else 1.)]);u=A3-H;L=np.linalg.norm(u);mx=(l1+l2)*.998
            if L>mx:   # 다리가 모자라면 발은 두고 깊이를 줄인다
                xy=np.hypot(*u[:2]);u[2]=math.copysign(math.sqrt(max(mx*mx-min(xy,mx*.9999)**2,0)),u[2]);L=np.linalg.norm(u)
            n=nz(u);pole=pr(nz(p['kn'+x]-p['sk'+x]));pole=pole-n*(pole@n)
            if np.linalg.norm(pole)<.02:pole=pr(np.array([0,0,1.]));pole=pole-n*(pole@n)
            fw=pr(p['pel']@np.array([0,0,1.]));fw=fw-n*(fw@n);pole=nz(pole);pole=pole+fw*max(0.,.75-float(pole@fw))   # 무릎은 늘 골반 앞쪽으로 굽는다
            if v[0]=='S':pole[2]*=.3
            pole=nz(pole-n*(pole@n));L=min(L,mx);q=(l1*l1-l2*l2+L*L)/(2*L);h=math.sqrt(max(l1*l1-q*q,0));kn=n*q+pole*h
            W['th'+x],a=s.limb(v,'th'+x,kn,0.);P['sh'+x]=H+a;W['sh'+x],b=s.limb(v,'sh'+x,n*L-kn,0.);P['ft'+x]=P['sh'+x]+b;P['ft'+x][:2]=A[:2] if ex.get('lock',1) else P['ft'+x][:2]
            pit=float(p['pi'+x][0])
            W['ft'+x]=(Rz(pit) if v[0]=='S' else Rx(-pit if v[0]=='F' else pit))@W0['ft'+x]
        for n in K.bn:   # 나머지(뱀, 무기, 자락 뿌리)는 부모를 따른다
            if n in W:continue
            pa=K.R.P[n];Rl=W0[pa].T@W0[n];W[n]=W[pa]@Rl;P[n]=P[pa]+W[pa]@(W0[pa].T@(P0[n]-P0[pa]))
            if n in ex:e=np.r_[np.ravel(ex[n]),0,0][:3];W[n]=Rz(e[0])@W[n] if '='+n not in ex else Rz(e[0])@slerp(np.eye(3),Dc,ex['='+n])@W0[n];P[n]=P[n]+np.array([e[1],e[2],0.])
        return W,P
    def limb(s,v,b,d,add):
        """뼈 b 를 화면에 비친 d(m) 로: (세계 돌림, 다음 관절까지의 벡터)"""
        s0=(s.end(v,b) if b[:4]=='hand' else s.P0[v][dict(arm='fore',fore='hand',th='sh',sh='ft')[b[:-1]]+b[-1]])-s.P0[v][b];l0=float(np.hypot(*s0[:2]));L3=max(np.linalg.norm(d),1e-6);xy=d[:2].copy();m=np.hypot(*xy)
        k=1-m/(.62*L3)
        if k>0 and b[:4]!='hips':   # 보는 쪽으로 뻗은 순간 화면에서 홱 뒤집히지 않게: 바깥 아래(다리는 아래)로 돌아 지나간다
            if b[:2] in('th','sh'):rf=np.array([.25 if v[0]=='S' and b[:2]=='th' else 0.,-1.])
            else:
                o=1. if v[0]=='S' else math.copysign(1.,s.P0[v]['arm'+b[-1]][0]-s.P0[v]['chest'][0]);rf=np.array([.75*o,-.66]);pa=dict(fore='arm',hand='fore').get(b[:-1])
                if pa and pa+b[-1] in s.dr:rf=nz(rf+.8*s.dr[pa+b[-1]])
            xy=xy+nz(rf)*.62*L3*k*k;m=np.hypot(*xy)
        s.dr[b]=xy/max(m,1e-6)
        if m<.42*L3:xy=(xy/m if m>1e-6 else nz(s0[:2]))*.42*L3;m=.42*L3   # 보는 쪽으로 곧게 뻗은 팔이 종이처럼 얇아지지 않게
        a=math.atan2(xy[1],xy[0])+math.radians(add)
        if s.rec is not None:s.rec[b]=a
        if s.ov and b in s.ov:a=s.ov[b]
        xy=np.array([math.cos(a),math.sin(a)])*m;da=wrap(a-math.atan2(s0[1],s0[0]));r=m/l0;phi=math.acos(min(r,1.)) if r<1 else 0.;phi=phi*math.tanh(d[2]/(.14*L3))   # 화면과 나란해질 때 앞뒤로 뒤집히지 않고 스르르 펴진다
        ax=np.array([math.sin(a),-math.cos(a),0.]);T=q2m(np.r_[ax*math.sin(-phi/2)*-1,math.cos(phi/2)])   # 화면 안의 축으로 기울인다
        e=np.array([math.cos(a),math.sin(a),0.])
        if (T@e)[2]*phi<0:T=T.T
        W=T@Rz(math.degrees(da))@s.W0[v][b];k=min(r,1.);return W,np.array([e[0]*m,e[1]*m,(math.sin(abs(phi))*l0*np.sign(phi)) if r<1 else 0.])
class Kin3(Kin9):
    """'_abs' = (W, P) 를 받으면 세계 값에서 부모 기준 값을 낸다"""
    def solve(s,v,c):
        q=c.get('_abs')
        if q is None:return super().solve(v,c)
        W,P=q;Lq={};Lp={}
        for n in s.bn:
            pa=s.R.P[n]
            if pa is None:Lq[n]=np.eye(3);Lp[n]=P[n];continue
            Lq[n]=W[pa].T@W[n];Lp[n]=W[pa].T@(P[n]-P[pa])
        return Lq,Lp,W,P
# ---- 되풀이 토막
def dist(a,b):
    s=sum(float(np.sum((a['d'][n]-b['d'][n])**2)) for n in a['d'])*.5
    for x in 'RL':s+=4*float(np.sum((a['an'+x]-b['an'+x])**2))+float(np.sum((a['kn'+x]-b['kn'+x])**2))
    return s+float(np.sum((a['hip']-b['hip'])**2))*4+float(np.sum((a['che']-b['che'])**2))+float(np.sum((a['pel']-b['pel'])**2))
def cycle(f,a,b,lo,hi,face='move',mir=False,grab=None):
    """a~b 장 가운데 가장 잘 이어지는 한 바퀴(lo~hi 장)를 찾는다 → (시작, 길이, 어긋남)"""
    r=Rec(f,a,b,face=face,mir=mir,inplace=face=='move');p=[pose(r.at(i)) for i in range(r.n)];best=None
    for i in range(0,r.n-lo):
        for n in range(lo,min(hi,r.n-1-i)+1):
            d=dist(p[i],p[i+n])
            if i+n+1<r.n:d+=dist(p[i+1],p[i+n+1])
            if best is None or d<best[2]:best=(a+i,n,d)
    return best
class Loop:
    """기록 [a, a+n] 을 되풀이: 끝의 mixn 장을 시작 앞쪽 기록에 녹인다"""
    def __init__(s,f,a,n,mixn=6,face='move',mir=False,walk=True):
        k=min(mixn,a-1);s.n=n;s.k=max(k,1);s.r=Rec(f,a-k,a+n+1,face=face,mir=mir,inplace=False);r=s.r;s.o=k
        if walk:
            v=(r.P['Hips'][k+n]-r.P['Hips'][k])/n;s.v=float(v[2])
            for q in r.P:r.P[q]=r.P[q]-(np.arange(r.n)[:,None]-k)*np.array([v[0],0,v[2]])
        else:s.v=0.
        c=np.mean([(r.P['Hips'][k+i]) for i in range(n)],0)*np.array([1,0,1.])
        for q in r.P:r.P[q]=r.P[q]-c
    def at(s,u):
        """u: 0~1 한 바퀴"""
        t=(u%1.)*s.n;p=pose(s.r.at(s.o+t));w=(t-(s.n-s.k))/s.k
        if w>0:p=mixp(p,pose(s.r.at(s.o+t-s.n)),w*w*(3-2*w))
        return p
# ---- 게임 클립으로
from drift import Kin10
class Kin3(Kin10):
    def solve(s,v,c):
        q=c.get('_abs')
        if q is None:return super().solve(v,c)
        W,P=q;Lq={};Lp={}
        for n in s.bn:
            pa=s.R.P[n]
            if pa is None:Lq[n]=np.eye(3);Lp[n]=P[n];continue
            Lq[n]=W[pa].T@W[n];Lp[n]=W[pa].T@(P[n]-P[pa])
        return Lq,Lp,W,P
def fig(M,**k):
    if not hasattr(M,'_fig'):M.K.__class__=Kin3;M._fig=Fig(M.K,**k);M._fig.M=M;M._fig.FOL=FOL;M._fig.KEEP=KEEP
    return M._fig
FOL=[]   # 늦게 따라오는 것: (뼈, 세기 도/(m/s), 늦는 초, 흔들림 도, 한 바퀴에 몇 번, 어긋남)
def follow(F,v,fn,t,T,loop,ex):
    """몸이 움직인 뒤에 늦게 휘는 것(뱀 목, 꼬리): 가슴이 화면에서 움직인 빠르기에 맞서 휜다"""
    if not F.FOL:return ex
    ex=dict(ex or {});V=F.view(v);w=lambda t:t%T if loop else min(max(t,0.),T)
    def pos(t):p=fn(w(t));p=p[0] if isinstance(p,tuple) else p;return (V@p['hip'])*F.leg+(V@p['che'])@np.array([0,F.sp,0.])
    for b,g,lag,a,n,ph in F.FOL:
        if b not in F.W0[v]:continue
        d=.05;u=(pos(t-lag+d)-pos(t-lag-d))/(2*d);x=g*math.tanh(float(u[0]+.6*u[1])/1.6)*1.6+a*math.sin(2*math.pi*(n*t/T)+ph);e=np.r_[np.ravel(ex.get(b,0.)),0,0][:3];ex[b]=(e[0]+x,e[1],e[2])
    return ex
def looped(L,T,ex=None,mod=None,**k):
    """되풀이 기록 L 을 T 초짜리 동작으로. mod(자세, u) 로 손볼 수 있고 ex(v, u) 는 화면 각도 덧값"""
    def q(M,v):
        F=fig(M,**k)
        def g(t,i):
            f=lambda t:(mod(L.at(t/T),t/T) if mod else L.at(t/T));return {'_abs':F.solve(v,f(t),follow(F,v,f,t,T,1,ex(v,t/T) if ex else None))}
        m=dict(speed=round(L.v*L.n/T*F.leg*(math.sin(math.radians(F.FACE['S'])) if isinstance(L,Gait) else 1.),3)) if L.v else {};return T,[(0,v,M.vis(v))],g,m
    return q
class Mix:
    """두 되풀이를 k 만큼 섞은 것(k 는 b 의 몫)"""
    def __init__(s,a,b,k):s.a=a;s.b=b;s.k=k;s.v=0.;s.n=a.n
    def at(s,u):return mixp(s.a.at(u),s.b.at(u),s.k)
class Stand:
    """서 있기 기록을 이 인물의 선 자세에 맞춘다: 치우친 만큼(평균)은 keep 만 남기고, 숨과 무게 이동은 그대로. up = 엉덩이 높이(다리길이), feet = 두 발 자리(x 반폭, z 앞뒤), add = 몸통에 더할 (비틀기, 숙이기, 기울이기)"""
    def __init__(s,L,keep=.3,up=-.012,feet=(.10,.05),amp=1.,add=None,d=None,dk=.5):
        s.L=L;s.v=0.;s.n=L.n;s.o=(keep,up,feet,amp,add or {},d or {},dk);Q=[L.at(i/60) for i in range(60)];s.m={n:np.mean([ypr(q[n]) for q in Q],0) for n in('pel','che','hea')};s.h=np.mean([q['hip'] for q in Q],0);s.top=max(q['hip'][1] for q in Q)
        s.d={n:nz(np.mean([q['d'][n] for q in Q],0)) for n in Q[0]['d']}
    def at(s,u):
        p=dict(s.L.at(u));k,up,(fx,fz),A,add,d,dk=s.o
        for n in('pel','che','hea'):e=np.array(ypr(p[n]));e=s.m[n]*k+(e-s.m[n])*A+np.array(add.get(n,(0,0,0)));p[n]=Ry(e[0])@Rx(e[1])@Rz(e[2])
        h=(p['hip']-s.h)*A;h[1]=up+(p['hip'][1]-s.top)*A;p['hip']=h
        for x,g in(('R',-1),('L',1)):p['an'+x]=np.array([g*fx,0,g*fz]);p['pi'+x]=np.zeros(1);p['kn'+x]=nz(np.array([g*.08,-1,.06]));p['sk'+x]=nz(np.array([g*.02,-1,-.06]))
        p['d']={n:nz(p['d'][n]-s.d[n]+(s.d[n]*(1-dk)+nz(np.array(d[n],float))*dk if n in d else s.d[n])) for n in p['d']};return p
# ---- 어깨가 찢어지지 않는 팔
def armw(q,x,t0=-22.,t1=40.,e=24.,out=1.2):
    """팔 조각의 무게: 어깨 윗부분은 가슴에 붙어 있고 팔을 따라 내려가며 팔뼈로 넘어간다(자른 자리가 벌어지거나 모서리가 솟지 않는다). q=[어깨,팔꿈치,손목,손끝]"""
    P=[np.array(z,float) for z in q];sm=lambda u:(lambda k:k*k*(3-2*k))(min(1.,max(0.,u)))
    def tt(X,a,b):d=(b-a)/np.hypot(*(b-a));return float((X-a)@d)
    b1=nz(nz(P[1]-P[0])+nz(P[2]-P[1]));b2=nz(nz(P[2]-P[1])+nz(P[3]-P[2]))
    d0=nz(P[1]-P[0]);n0=np.array([-d0[1],d0[0]]);n0=n0*(1 if n0[0]*(P[1][0]-512)>0 else -1)   # 바깥쪽(몸에서 먼 쪽)
    def f(u,v):
        X=np.array([u,v]);a=sm((tt(X,P[0],P[1])-t0+out*max(0.,min(30.,float((X-P[0])@n0)+8.)))/(t1-t0));k=sm(float((X-P[1])@b1)/(2*e)+.5);h=sm(float((X-P[2])@b2)/(1.2*e)+.5);k=max(k,h);a=max(a,k);return {'chest':1-a,'arm'+x:a-k,'fore'+x:k-h,'hand'+x:h}
    return f
# ---- 한 번 하는 동작
def ease(t,a,b):k=min(1.,max(0.,(t-a)/max(b-a,1e-6)));return k*k*(3-2*k)
def pchip(K,t):
    """(시각, 값) 을 넘치지 않게 부드럽게 잇는다(버티는 구간은 거의 멈추고 치는 구간은 빠르다)"""
    from scipy.interpolate import PchipInterpolator as Q
    x=[a for a,_ in K];return float(Q(x,[b for _,b in K])(min(max(t,x[0]),x[-1])))
class Take:
    """기록 [a,b] 를 시각표 warp=[(초, 장)] 로 늘이고 줄인 것. 몸 자리는 root 장에서의 엉덩이 자리를 0 으로 둔다"""
    def __init__(s,f,a,b,warp,face=0,mir=False,root=None):
        s.r=Rec(f,a,b,face=face,mir=mir);s.a=a;s.w=warp;o=s.r.at((root if root is not None else warp[0][1])-a)['P']['Hips']*np.array([1,0,1.])
        for n in s.r.P:s.r.P[n]=s.r.P[n]-o
    def at(s,t):return pose(s.r.at(pchip(s.w,t)-s.a))
def shift(p,d):
    """온몸을 d(다리길이, 몸틀 좌표) 만큼 옮긴다"""
    d=np.asarray(d,float);return {**p,'hip':p['hip']+d,'anR':p['anR']+d,'anL':p['anL']+d}
def mixwp(a,b,k):
    if k<=0:return a
    if k>=1:return b
    return {n:slerp(a[0][n],b[0][n],k) for n in a[0]},{n:a[1][n]*(1-k)+b[1][n]*k for n in a[1]}
KEEP={}   # 그림을 바꿔 끼울 때 자리를 옮기지 않을 뼈: {이름: 돌림을 따라갈 몫}
LAG=dict(hips=.06,th=.06,sh=.06,ft=.06,spine=.045,chest=.03,neck=.01,head=0.)
def chainwp(F,a,b,k):
    """(W, P) a 에서 b 로: 골반과 다리, 가슴, 목과 팔 차례로 옮겨 간다. k(앞서는 초) → 섞는 몫. 이음새는 부모를 따라간다"""
    W={'root':np.eye(3)};P={'root':np.zeros(3)};R=F.K.R
    for n in F.K.bn:
        if n=='root':continue
        q=k(LAG.get(n,LAG.get(n[:2],0.) if n[:2] in('th','sh','ft') else 0.));pa=R.P[n]
        if n in F.KEEP:W[n]=W[pa]@slerp(a[0][pa].T@a[0][n],a[0][pa].T@b[0][n],q*F.KEEP[n]);P[n]=P[pa]+W[pa]@(a[0][pa].T@(a[1][n]-a[1][pa]));continue   # 덧달린 것(뱀)은 붙은 자리를 지킨다
        W[n]=slerp(a[0][n],b[0][n],q)
        if n=='hips' or n[:2] in('th','sh','ft'):P[n]=a[1][n]*(1-q)+b[1][n]*q
        else:l=lambda o:o[0][pa].T@(o[1][n]-o[1][pa]);P[n]=P[pa]+W[pa]@(l(a)*(1-q)+l(b)*q)
    return W,P
def as_art(F,v,u,dx=0.):
    """원화 u 에 그려진 자세를 보기 v 의 몸으로 흉내 낸 (W, P): 그림을 바꿔 끼우는 앞뒤 칸이 이어지게"""
    W={};P={}
    for n in F.K.bn:
        if n=='root':W[n]=np.eye(3);P[n]=np.zeros(3);continue
        a0=F.end(v,n)-F.P0[v][n];a1=F.end(u,n)-F.P0[u][n];W[n]=Rz(math.degrees(math.atan2(a1[1],a1[0])-math.atan2(a0[1],a0[0])))@F.W0[v][n];P[n]=np.r_[F.P0[u][n][:2]+[dx,0],F.P0[v][n][2]]
    return W,P
ARMS=[a+x for a in('arm','fore','hand') for x in 'RL']
def smooth(F,one,T,S,snap=None,hit=None,sg=.034,fast=.020,fps=60):
    """팔이 보는 쪽을 스쳐 지나갈 때 화면 속 방향이 한 칸에 반 바퀴 도는 것을 없앤다: 방향을 먼저 훑어 이어 붙이고 시간으로 고르게 한다(치는 순간은 덜)"""
    out=[];N=int(round(T*fps));ts=np.arange(N+1)/fps
    for i,(a,u) in enumerate(S):
        if u[-1]=='A':out.append(None);continue
        R=[]
        for t in ts:F.rec={};one(float(t),u);R.append(F.rec);F.rec=None
        d={}
        for b in ARMS:
            if b not in R[0]:continue
            x=np.unwrap([r[b] for r in R]);y=np.empty(N+1)
            for k,t in enumerate(ts):
                s=fast if snap and snap-.03<t<(hit or snap+.12)+.05 else sg;j=np.arange(k-9,k+10);w=np.exp(-.5*((j-k)/fps/s)**2);y[k]=float((w*x[np.clip(j,0,N)]).sum()/w.sum())
            e=np.clip(np.minimum(ts,T-ts)/.10,0,1);d[b]=x+(y-x)*e
        out.append(d)
    def at(t,i):
        d=out[i]
        return {b:float(np.interp(t,ts,y)) for b,y in d.items()} if d else None
    return at
def clip(T,fn,seg=None,meta=None,**k):
    """fn(t) → 자세 또는 (자세, ex). seg(v) → [(시각, 보기)] (없으면 한 그림). wp(F, v, u, t, (W,P)) 로 마지막 손질"""
    wp=k.pop('wp',None)
    def q(M,v):
        F=fig(M,**k);S=(seg(v) if seg else None) or [(0,v)]
        def one(t,u):r=fn(t,v);p,ex=r if isinstance(r,tuple) else (r,None);return F.solve(u,p,follow(F,u,lambda t:fn(t,v),t,T,0,ex))
        sm=smooth(F,one,T,S,(meta or {}).get('snap'),(meta or {}).get('hit'))
        def g(t,i):
            u=S[i][1];F.ov=sm(t,i);o=one(t,u);F.ov=None;return {'_abs':wp(F,v,u,t,o) if wp else o}
        return T,[(a,u,M.vis(u)) for a,u in S],g,dict(meta or {})
    return q

def art_pose(F,u,**c):
    """원화 u 를 그린 자세 그대로 두고 조금만 움직인 (W, P). 두 발은 땅에 붙어 있다"""
    _,_,W,P=Kin10.solve(F.K,u,F.M.legs(u,{n:np.atleast_1d(np.array(x,float)) for n,x in c.items()}));return W,P
def twist(p,k,arms=0.,q=None):
    """비틀림을 k 만 남긴다. arms 만큼은 팔을 자세 q 의 것으로"""
    o=dict(p)
    for n in('che','pel'):
        y,x,z=ypr(p[n]);o[n]=Ry(y*k)@Rx(x)@Rz(z)
    if arms:o['d']={n:nz(p['d'][n]*(1-arms)+q['d'][n]*arms) for n in p['d']}
    return o
def lunge(p,k,fz=.32,hz=.16,hy=-.08,x='L'):
    """앞발을 내디디며 몸을 낮춰 싣는다"""
    if k<=0:return p
    o=dict(p);o['hip']=p['hip']+np.array([0,hy,hz])*k;o['an'+x]=p['an'+x]+np.array([0,.06*math.sin(math.pi*min(k,1.)),fz*k]);o['kn'+x]=nz(p['kn'+x]+np.array([0,0,.5*k]));return o

def wide(p,d,k=1.):
    """두 발을 d 만큼 더 벌려 딛는다"""
    return {**p,'anR':p['anR']+np.array([-d*k,0,0]),'anL':p['anL']+np.array([d*k,0,0])}

# ---- 자세를 손으로 적기
def edit(p,hip=None,pel=None,che=None,hea=None,anR=None,anL=None,d=None,abs_=0,**k):
    """자세 p 에 덧댄다: hip·anR·anL = 옮길 만큼(다리길이), pel·che·hea = (비틀기, 숙이기, 기울이기) 도. d = {뼈: 방향}. abs_=1 이면 발 자리를 바로 적는다"""
    o=dict(p);R3=lambda q:Ry(q[0])@Rx(q[1])@Rz(q[2])
    if hip is not None:o['hip']=p['hip']+np.array(hip,float)
    if pel is not None:
        q=R3(pel);o['pel']=q@p['pel']
        for n in('che','hea'):o[n]=q@p[n]
    if che is not None:q=R3(che);o['che']=q@o['che'];o['hea']=q@o['hea']
    if hea is not None:o['hea']=R3(hea)@o['hea']
    for x,a in(('R',anR),('L',anL)):
        if a is not None:o['an'+x]=np.array(a,float) if abs_ else p['an'+x]+np.array(a,float)
    if d:o['d']={**p['d'],**{n:nz(np.array(v,float)) for n,v in d.items()}}
    o.update({n:np.atleast_1d(np.array(v,float)) if n[:2]=='pi' else nz(np.array(v,float)) for n,v in k.items()});return o
LEADP=dict(hip=.045,pel=.045,che=.02,hea=-.015,arm=0.,fore=-.025,hand=-.05)
class Keys:
    """자세 열쇠 [(초, 자세)] 를 넘치지 않는 곡선으로 잇는다. 골반이 먼저, 가슴, 팔, 손 순서로 따라간다"""
    def __init__(s,K):
        from scipy.interpolate import PchipInterpolator as Q
        s.T=[t for t,_ in K];s.f={}
        flat=lambda p:{**{n:v for n,v in p.items() if n!='d'},**{'d.'+n:v for n,v in p['d'].items()}}
        L=[flat(p) for _,p in K]
        for n in L[0]:s.f[n]=(Q(s.T,np.array([np.ravel(q[n]) for q in L])),L[0][n].shape)
    def at(s,t):
        o=dict(d={})
        for n,(f,sh) in s.f.items():
            m=n[2:] if n[:2]=='d.' else n;ld=LEADP.get(m.rstrip('RL') if n[:2]=='d.' else n,0.);ld*=min(1.,max(0.,(t-s.T[0])/.14))*min(1.,max(0.,(s.T[-1]-t)/.14));u=min(max(t+ld,s.T[0]),s.T[-1]);x=f(u).reshape(sh)
            if len(sh)==2:a,_,b=np.linalg.svd(x);x=a@b
            elif n[:2]=='d.' or n[:2] in('kn','sk','to'):x=nz(x)
            if n[:2]=='d.':o['d'][m]=x
            else:o[n]=x
        return o
def feet_step(K,p,t,h=.10):
    """열쇠 사이에서 발 자리가 바뀌면 그동안 발을 든다"""
    for x in 'RL':
        for (a,u),(b,v) in zip(K,K[1:]):
            if a<=t<=b:
                d=float(np.linalg.norm((v['an'+x]-u['an'+x])[[0,2]]))
                if d>.05:p['an'+x]=p['an'+x]+np.array([0,min(h,.4*d)*math.sin(math.pi*(t-a)/(b-a)),0.])
    return p
# ---- 걸음: 디딘 발을 땅에 붙이고, 골반과 가슴을 서로 반대로 비틀고, 디딘 발에 몸을 싣는다
class Gait:
    """걷기 되풀이를 손본다. pel·che = 골반과 가슴을 비트는 도(내디딘 다리 쪽으로, 가슴은 반대로), sway = 디딘 발 쪽으로 옮기는 폭(다리길이), hold = 원래 기록의 비틀림을 남기는 몫"""
    def __init__(s,L,pel=7.,che=9.,sway=.035,roll=3.,heel=.055,N=240,hold=.6,bob=.0,lift=.075):
        s.L=L;s.v=L.v;s.n=L.n;s.k=(pel,che,sway,roll,hold,bob);s.N=N;U=np.arange(N)/N;Q=[L.at(u) for u in U];vb=L.v*L.n;s.c={};s.st={}   # vb: 한 바퀴에 나아가는 거리
        for x in 'RL':
            A=np.array([q['an'+x] for q in Q]);dv=(np.roll(A[:,2],-2)-np.roll(A[:,2],2))*N/4+vb;lo=A[:,1].min();ok=(np.abs(dv)<.42*vb)&(A[:,1]<lo+.10)
            for i in range(N):   # 짧게 끊긴 곳은 잇는다
                if not ok[i] and ok[i-6:i].any() and np.take(ok,range(i,i+7),mode='wrap').any():ok[i]=True
            best=(0,0)
            for a in range(N):
                if ok[a] and not ok[a-1]:
                    n=0
                    while n<N and ok[(a+n)%N]:n+=1
                    best=max(best,(n,a))
            n,a=best;I=(a+np.arange(n))%N;t=np.arange(n)/N;z0=float(np.mean(A[I,2]+vb*t));x0=float(np.mean(A[I,0]));C=np.zeros((N,3));k=t/max(t[-1],1e-6)
            y=heel*np.clip((k-.72)/.28,0,1)**2;C[I]=np.c_[np.full(n,x0),y,z0-vb*t]-A[I];m=N-n;J=(a+n+np.arange(m))%N;w=(np.arange(m)+1)/(m+1);w=(w*w*(3-2*w))[:,None];C[J]=C[(a+n-1)%N]*(1-w)+C[a]*w;s.c[x]=C;s.st[x]=(a/N,n/N)
            for r,i in enumerate(J):q=(r+1)/(m+1);C[i][1]=max(C[i][1],lift*math.sin(math.pi*q)**.5+(heel*(1-q)**6)-A[i][1])   # 뜬 발은 땅을 스치지 않고 위에서 내려 딛는다
        mid=lambda x:s.st[x][0]+s.st[x][1]/2;s.ph=mid('R')
        s.my=float(np.mean([ypr(q['pel'])[0] for q in Q]));s.mc=float(np.mean([ypr(q['che'])[0] for q in Q]));s.mx=float(np.mean([q['hip'][0] for q in Q]))
    def at(s,u):
        p=dict(s.L.at(u));pel,che,sw,rl,hold,bob=s.k;i=(u%1.)*s.N;a=int(i)%s.N;f=i-int(i)
        for x in 'RL':C=s.c[x];p['an'+x]=p['an'+x]+C[a]*(1-f)+C[(a+1)%s.N]*f
        f=np.clip((p['anL'][2]-p['anR'][2])/.55,-1.2,1.2);w=math.cos(2*math.pi*(u-s.ph))   # w=1 오른발 한가운데 디딤
        y,q,r=ypr(p['pel']);p['pel']=Ry(-pel*f+s.my*0+(y-s.my)*hold*.3)@Rx(q)@Rz(r*hold-rl*w)
        y,q,r=ypr(p['che']);p['che']=Ry(che*f+(y-s.mc)*hold*.3)@Rx(q)@Rz(r*hold+rl*.6*w)
        h=p['hip'].copy();h[0]=s.mx+(h[0]-s.mx)*.35-sw*w;h[1]+=bob*math.cos(4*math.pi*(u-s.ph));p['hip']=h;return p
CH=dict(hip=.075,pel=.075,che=.042,hea=.0,an=.066,kn=.066,sk=.066,to=.066,pi=.066)
def chain(fn,t,k=1.,arm=0.,**w):
    """fn(t) 을 부위마다 다른 때에서 읽는다: 골반과 다리가 먼저, 가슴, 팔이 마지막. k 로 세기를 줄인다"""
    C={**CH,**w};q={}
    def g(d):
        d=round(d*k,4)
        if d not in q:q[d]=fn(t+d)
        return q[d]
    o={}
    for n in g(0.):o[n]=g(arm)['d'] if n=='d' else g(C.get(n) if n in C else C.get(n[:2],0.))[n]
    return o
