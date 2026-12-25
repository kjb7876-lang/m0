"""오만의 폐허핵 동작. 돌판을 두른 거인: 턱을 들고 선 채 가슴이 천천히 부풀고, 어깨와 허리의 돌판이 한 박자 늦게 어긋났다 맞물린다. 발마다 몸이 가라앉았다 멎고, 두 주먹이 땅에 닿은 뒤에도 한 번 더 눌린다.
자세는 모두 '원화에 그려진 자세 + 조금' 을 절대 각도로 적고(at), 지금 보이는 원화의 말로 바꿔 쓴다(rel). 그래서 원화를 바꾸는 순간 앞뒤 뼈대가 저절로 맞는다."""
from paths25 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
from hum import *
HIT=.86;REL=.98
SETS=('S','SR','SM','SA','F','FR','FM','FA','B','BR','BM','BA','H','W');VIS={v:[i+1] for i,v in enumerate(SETS)}
ANG=('hips','spine','chest','neck','head','pdR','pdL','armR','foreR','handR','armL','foreL','handL')
SOLE={('W','R'):22.,('W','L'):22.}      # 원화의 발바닥이 이미 기울어 있는 만큼(도)
FY={('W','R'):.02,('W','L'):.02,('FA','R'):.388,('FA','L'):.388}      # FA 의 다리는 FR 에서 빌린 온 길이라 원화 자리의 발이 땅 밑: 그만큼 들어 무릎을 접는다
w180=lambda a:(a+180.)%360.-180.
FB=('F','FR','FM','FA','B','BR','BM','BA')      # 앞·뒤 모습: 다리를 옆으로 벌리지 않고 앞뒤로 굽힌다
from cmo import Kin
class RKin(Kin):
    """Kin + 뼈의 세계 돌림(M:뼈)·자리(Q:뼈)를 바로 적을 수 있게"""
    def solve(s,v,c):
        B=s.base[v];R=s.R;W={};P={};Lq={};Lp={}
        for n in s.bn:
            pa=R.P[n];a,p=B[n]
            if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);Lp[n]=P[n];continue
            z=R.J[n][2]-R.J[pa][2];l=Rz(math.degrees(a)+float(np.ravel(c.get(n,0.))[0]));o=np.r_[p,z]
            if n=='hips':o=o+np.array([float(np.ravel(c.get('x',0.))[0]),float(np.ravel(c.get('y',0.))[0]),0.])
            if n=='chest' and 'cd' in c:o=o+W[pa].T@np.array([0.,float(np.ravel(c['cd'])[0]),0.])
            if n=='head' and 'hd' in c:h9=np.ravel(c['hd']);o=o+W[pa].T@np.array([h9[0],h9[1],0.])
            if 'M:'+n in c:l=W[pa].T@np.asarray(c['M:'+n]).reshape(3,3);o=W[pa].T@(np.ravel(c['Q:'+n])-P[pa])
            Lq[n]=l;Lp[n]=o;W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
        return Lq,Lp,W,P
def limb(K,v,c,b3,A,R3):
    """팔다리 세 마디를 세계 돌림 R3 로 놓는다. 앞으로 떠 있는 조각의 깊이(LZ)만큼 자리를 되돌려, 기울여도 화면에서 미끄러지지 않고 제자리에서 짧아지게"""
    B=K.base[v];Q=np.array([A[0],A[1],0.]);n9=len(b3)
    for i,n in enumerate(b3):
        z=np.array([0,0,K.LZ[v].get(n,0.)]);R_=R3[i];c['M:'+n]=R_.copy();c['Q:'+n]=Q+z-R_@z
        if i+1<n9:p=B[b3[i+1]][1];Q=Q+R_@np.array([p[0],p[1],0.])
def legs3(H,v,c):
    """앞·뒤 모습의 두 다리. foot = (옆, 들기, 발끝 숙임, 앞으로)"""
    K=H.K;g=1. if v[0]=='F' else -1.;c={k:np.atleast_1d(np.asarray(x,float)).copy() for k,x in c.items()};_,_,W,P=K.solve(v,c);W0,P0=H.base(v)
    for k in 'RL':
        a,b,e='th'+k,'sh'+k,'ft'+k;f=np.r_[c.get('foot'+k,np.zeros(4)),np.zeros(4)][:4];h=P[a][:2];t=P0[e][:2]+f[:2]-h;k1=(P0[b]-P0[a])[:2];k2=(P0[e]-P0[b])[:2];K9=k1+k2;L=float(np.hypot(*K9));n=math.hypot(f[3],t[1]);t1,t2=zang(W0[a]),zang(W0[b])
        if t[0]**2+n*n>=L*L:   # 그려진 것보다 더 펴야 하면 화면 안에서 무릎을 편다
            cr=k1[0]*k2[1]-k1[1]*k2[0];d1,d2=two(np.zeros(2),np.array([t[0],-n]),float(np.hypot(*k1)),float(np.hypot(*k2)),-1 if cr>0 else 1);q1=d1-math.atan2(k1[1],k1[0]);q2=d2-math.atan2(k2[1],k2[0]);u1=u2=math.atan2(f[3],-t[1])
        else:
            q1=q2=math.asin(max(-1,min(1,t[0]/L)))-math.asin(max(-1,min(1,K9[0]/L)));r=lambda q,w:-(math.sin(q)*w[0]+math.cos(q)*w[1]);d1,d2=two(np.zeros(2),np.array([f[3],t[1]]),max(r(q1,k1),.02),max(r(q1,k2),.02),1.);u1=d1+math.pi/2;u2=d2+math.pi/2
        limb(K,v,c,(a,b,e),h,(Rx(-g*deg(u1))@Rz(deg(t1+q1)),Rx(-g*deg(u2))@Rz(deg(t2+q2)),Rx(g*float(np.clip(f[2],-16,16)))@Rz(deg(zang(W0[e])))))
    return c
def lying(H,v,c,o):
    """넘어진 몸: 발을 땅에 두지 않고 다리를 골반과 함께 돌린다. k·/n· = 허벅지·정강이를 더 굽힌 각도"""
    K=H.K;_,_,W,P=K.solve(v,c);W0,P0=H.base(v);th=deg(zang(W['hips'])-zang(W0['hips']));f=lambda n:float(np.ravel(o.get(n,0.))[0])
    for k in 'RL':
        a,b,e='th'+k,'sh'+k,'ft'+k;A=P['hips'][:2]+(Rz(th)[:2,:2]@(P0[a]-P0['hips'])[:2]);t1=th+f('k'+k);t2=t1+f('n'+k);B=A+Rz(t1)[:2,:2]@(P0[b]-P0[a])[:2];E=B+Rz(t2)[:2,:2]@(P0[e]-P0[b])[:2]
        for n,q,t in((a,A,t1),(b,B,t2),(e,E,t2)):c['M:'+n]=Rz(deg(zang(W0[n]))+t);c['Q:'+n]=np.array([q[0],q[1],0.])
    return c
def swing(H,v,c,k,u):
    """앞·뒤 모습에서 팔을 앞뒤로 흔든다. u=(위팔, 아래팔, 손) 앞으로 든 각도"""
    K=H.K;g=1. if v[0]=='F' else -1.;_,_,W,P=K.solve(v,c);b=('arm'+k,'fore'+k,'hand'+k);limb(K,v,c,b,P[b[0]][:2],[Rx(-g*x)@W[n] for x,n in zip(u,b)])
def seat(H,v,c,o,u=1.):
    """앞으로 떠 있는 팔 조각은 화면 안에서 크게 돌리면 (깊이 × tan18도) 만큼 옆으로 밀려 팔꿈치가 벌어진다. 돌린 만큼 되밀어 원화처럼 관절에 앉힌다"""
    K=H.K;_,_,W,P=K.solve(v,c);W0,_=H.base(v);E=math.tan(rad(18));c=dict(c)
    for k in 'RL':
        z=float(np.ravel(o.get('z'+k,1.))[0]);b=('arm'+k,'fore'+k,'hand'+k);e=[u*g*((W[n]@W0[n].T-np.eye(3))@np.array([0.,K.LZ[v].get(n,0.)*E,0.])) for g,n in zip((1.,z,z),b)]
        for n in b:c['M:'+n]=W[n].copy()
        c['Q:'+b[0]]=P[b[0]]-e[0];c['Q:'+b[1]]=P[b[1]]-e[1];c['Q:'+b[2]]=P[b[2]]-e[1]+(e[1]-e[2])/z
    return c
class Act:
    def __init__(s,H):s.H=H;s.K=H.K;s.PA={n:H.K.R.P[n] for n in ANG}
    def at(s,v,X=0.,Y=0.,**c):
        """원화 v 의 자세 + 차이(도) → 절대 자세. X·Y 온몸 옮김(m), x·y 엉덩이만, fR/fL=(dx, 들기, 발 기울기) 는 원화 발 자리에서, FR/FL=(절대 x, 들기, 기울기)"""
        W0,P0=s.H.base(v);d={k:q for k,q in c.items() if k in ANG or k in 'xy'};_,_,W,P=s.K.solve(v,d);o={n:deg(zang(W[n])) for n in ANG};o['x']=P['hips'][0]+X;o['y']=P['hips'][1]+Y
        for k in 'RL':
            f=c.get('f'+k,(0,0,0));o['f'+k]=np.array([P0['ft'+k][0]+X+f[0],f[1]+Y*0,f[2]],float)
            if 'F'+k in c:o['f'+k]=np.array(c['F'+k],float)
        for k in ('zR','zL'):o[k]=c.get(k,1.)      # 아래팔과 손의 크기(보는 쪽으로 다가오면 크게, 멀어지면 작게)
        for k in ('glo','drk','cy','hy','tl','kR','nR','kL','nL'):o[k]=c.get(k,0.)      # cy·hy: 앞으로 숙이며 가슴·머리가 화면에서 내려앉는 만큼(m)
        for k in 'RL':
            if 'p'+k in c:o['p'+k]=np.array(c['p'+k],float)      # 손목을 땅에 박기: (무게, 절대 x, 절대 y)
        return o
    def hand(s,v,o):
        """절대 자세 o 를 원화 v 로 그렸을 때 두 손목 자리"""
        c=s.rel(v,o);_,_,W,P=s.K.solve(v,c);return {k:P['hand'+k][:2].copy() for k in 'RL'},{k:P['ft'+k][:2].copy() for k in 'RL'},P['head'][:2]+(W['head']@np.array([*(s.K.R.T['head'][:2]-s.K.R.J['head'][:2]),0.]))[:2]
    def rel(s,v,o,flat=True):
        B=s.K.base[v];W0,P0=s.H.base(v);c={}
        if 'hd' in o or o.get('hy',0.):c['hd']=np.array(o.get('hd',(0.,0.)),float)+np.array([0.,float(np.ravel(o.get('hy',0.))[0])])
        if o.get('cy',0.):c['cd']=np.array([float(np.ravel(o['cy'])[0])])
        for n in ANG:p=s.PA[n];c[n]=np.array([w180(o[n]-(o[p] if p in ANG else 0.)-deg(B[n][0]))])
        c['x']=np.array([o['x']-P0['hips'][0]]);c['y']=np.array([o['y']-P0['hips'][1]])
        for k in 'RL':
            f=o['f'+k];x9=o.get('x'+k,(0.,0.));c['foot'+k]=np.array([f[0]-P0['ft'+k][0]+x9[0],f[1]+FY.get((v,k),0.)+x9[1],f[2]-SOLE.get((v,k),0.),f[3] if len(f)>3 else 0.])
        c=lying(s.H,v,c,o) if float(np.ravel(o.get('tl',0.))[0])>.5 else legs3(s.H,v,c) if v in FB else s.H.legs(v,c)
        if any('p'+k in o and o['p'+k][0]>.001 for k in 'RL'):
            _,_,W,P=s.K.solve(v,c)
            for k in 'RL':
                q=o.get('p'+k)
                if q is None or q[0]<=.001:continue
                a,b,e,l1,f1,l2,f2=s.H.b[v]['a'+k];l2=l2*float(np.ravel(o.get('z'+k,1.))[0]);H=P[a][:2];k1=P0[b][:2]-P0[a][:2];k2=P0[e][:2]-P0[b][:2];sg=-1 if k1[0]*k2[1]-k1[1]*k2[0]>0 else 1;d1,d2=two(H,q[1:3],l1,l2,sg);t1=d1-f1;t2=d2-f2;tp=zang(W[s.PA[a]]);te=zang(W[e]);w=q[0]
                n1=c[a][0]+w180(deg(t1-tp-B[a][0])-c[a][0])*w;n2=c[b][0]+w180(deg(t2-t1-B[b][0])-c[b][0])*w;t2w=rad(n1+n2)+tp+B[a][0]+B[b][0];c[a]=np.array([n1]);c[b]=np.array([n2]);c[e]=np.array([w180(deg(te-t2w-B[e][0]))])
        for k in 'RL':
            if 'a'+k in o:swing(s.H,v,c,k,o['a'+k])
        return c
FPS=120.
RB=('cR0','cH0','cL0','dR0','dH0','dL0','cB0')      # 붕대 끝 사슬의 첫 마디
CK=tuple(f'ck{i}' for i in range(12))      # 0..3 주먹 둘레에 솟는 돌판, 4..11 튀는 돌
# 튀는 돌 조각: (옆 빠르기, 위 빠르기, 도는 빠르기, 남아 있는 때). 큰 것은 낮고 무겁게, 잔돌은 높고 멀리 — 충격 자리에서 부채꼴로
CKV=((-1.05,2.2,-5.),(1.15,2.3,5.),(.75,2.75,6.),(-.65,2.65,-6.),(-1.75,1.7,8.),(1.85,1.75,-8.),(.10,3.15,9.),(-.15,3.0,-9.))
def slabat(u,i,p):
    """주먹이 박힌 둘레의 바닥이 깨져 솟는 돌판(왼·오): 확 들렸다가 자리잡고, 주먹을 뽑을 즈음 가라앉는다"""
    d=(-1,1)[i%2];k=float(np.clip(u/.03,0,1));q=float(np.interp(u,(0,.03,.09,.18),(.62,1.12,.97,1.)));e=float(sm((u-.40)/.16))
    return (p[0]+d*(.23+.03*k),p[1]+.045+.03*(k-1)-.07*e,-d*.55*(1-k)+d*.06*math.sin(min(u,.3)*40)*math.exp(-u*14),0. if u<0 or e>.62 else q*(1-e))
def chipat(u,i,p,s=1.,bias=0.,side=0):
    """땅을 친 뒤 u 초: 튀는 돌 i 의 (x, y, 돌림, 크기). 부채꼴로 튀어 무겁게 떨어지고, 큰 돌 넷은 한 번 낮게 튄다. 떨어지면 바로 사라진다(남아서 얼룩이 되지 않게)"""
    vx,vy,w=CKV[i];vx=(abs(vx)*side*.9+.35*side if side else vx+bias)*s;vy*=s**.5;G=13.5;vy*=1.1;y0=.06;T1=2*vy/G
    if u<0:return p[0],p[1]+y0,0.,0.
    if u<T1:x,y,a=vx*u,vy*u-.5*G*u*u,w*u
    else:
        q=u-T1;v2=vy*.26;T2=2*v2/G;m=min(q,T2);x=vx*T1+vx*.36*m;y=max(0,v2*m-.5*G*m*m);a=w*T1+w*.3*m
    e=T1-.03 if i>3 else T1+2*vy*.26/G-.03
    g=float(np.clip(.6+u/.04,.6,1)*(1-sm((u-e)/.07)));return p[0]+x,p[1]+y0+y,a,(g if g>.34 else 0.)      # 점만 하게 줄어든 때는 아예 지운다
class Play:
    """열쇠 [(시각, 절대 자세)] → 원화마다의 조종값. post(시각 배열, 값 사전): 늦게 따르는 돌판, 떨림을 덧입힌다"""
    def __init__(s,A,segs,keys,dur,post=None,win={},hits=()):
        s.win=win;s.hits=hits;s.A=A;s.segs=segs;s.seat=None;prev=None;K=[]
        for t,o in keys:
            o=dict(o)
            for k in 'RL':o.setdefault('p'+k,np.array([0.,0.,0.]))
            if prev is not None:
                for n in ANG:o[n]=prev[n]+w180(o[n]-prev[n])
                for k in 'RL':
                    if o['p'+k][0]<=.001:o['p'+k]=np.r_[0.,prev['p'+k][1:]]
            K.append((t,o));prev=o
        for k in 'RL':      # 박히기 앞의 자리도 같은 곳으로
            for i in range(len(K)-2,-1,-1):
                if K[i][1]['p'+k][0]<=.001 and (K[i+1][1]['p'+k][0]>.001 or not K[i][1]['p'+k][1:].any()):K[i][1]['p'+k]=np.r_[0.,K[i+1][1]['p'+k][1:]]
        s.T=np.arange(int(round(dur*FPS))+2)/FPS;s.V={n:np.array([track([(t,o[n]) for t,o in K],x) for x in s.T]) for n in K[0][1]};s.V={n:(q[:,0] if q.shape[1]==1 else q) for n,q in s.V.items()}
        if post:post(s.T,s.V)
        s.grow={n:s.V[n] for n in ('glo','drk')};s.grow.update(foreR=s.V['zR'],foreL=s.V['zL'])
        for i,n in enumerate(CK):s.grow[n]=np.array([s.chip(t,i)[3] for t in s.T])
    def chip(s,t,i):
        """hits: [(때, [자리…], 세기, 좌우 퍼짐, 돌판이 솟나, 두 끝에서 바깥으로만 튀나)]"""
        h=[q for q in s.hits if t>=q[0]-.02]
        if not h:return (0.,0.,0.,0.)
        t0,P,k,sx=h[-1][:4];t0-=.012;slab=len(h[-1])>4 and h[-1][4]
        if i<4:return slabat(t-t0,i,P[(i//2)%len(P)]) if slab else (0.,0.,0.,0.)
        p=P[i%len(P)]
        if len(h[-1])>5 and h[-1][5]:return chipat(t-t0,i-4,p,k,0.,(1,-1)[i%2])      # 몸이 넘어갈 때: 두 끝(머리 쪽·발 쪽)에서 저마다 바깥으로만
        return chipat(t-t0,i-4,p,k,sx if len(P)<2 or sx>0 else (sx if p[0]<0 else -sx))      # sx: 한쪽으로 쏠리는 빠르기(두 주먹이 벌어진 앞·뒤 모습은 바깥쪽으로)
    def o(s,t):
        f=min(t*FPS,len(s.T)-1.001);i=int(f);u=f-i;return {n:q[i]*(1-u)+q[i+1]*u for n,q in s.V.items()}
    def spot(s,v,o):
        _,_,W,P=s.A.K.solve(v,s.A.rel(v,o));return {n:P[n][:2].copy() for n in ('handR','handL','ftR','ftL','head')}
    def __call__(s,t,i):
        """원화를 바꾸는 순간 앞뒤 0.1초 안에서는 두 원화의 손목·발목·머리가 서로 가운데서 만나게 당긴다"""
        o=s.o(t);G=s.segs;v=G[i][1];o2=o
        for j,b in ((i-1,i),(i+1,i+1)):
            if j<0 or j>=len(G):continue
            tb=G[b][0];near=min([abs(G[q][0]-tb) for q in range(1,len(G)) if q!=b]+[9.]);r=min(s.win.get(b,(.10,.10))[int(t>=tb)],near*.96);w=1-abs(t-tb)/r
            if w<=0:continue
            w=w*w*(3-2*w);a,z=s.spot(v,o),s.spot(G[j][1],o);o2=dict(o2)
            for k in 'RL':
                d=(z['ft'+k]-a['ft'+k])*.5*w;o2['x'+k]=np.array(o2.get('x'+k,(0.,0.)))+d
                q=o['p'+k]
                if q[0]<.5:o2['p'+k]=np.r_[w,(a['hand'+k]+z['hand'+k])/2]
            o2['hd']=np.array(o2.get('hd',(0.,0.)))+(z['head']-a['head'])*.5*w
        c=s.A.rel(v,o2)
        if s.seat and v=='FM' and s.seat(t)>0:c=seat(s.A.H,v,c,o2,s.seat(t))
        for k,n in enumerate(CK):
            if s.hits:x,y,a,g=s.chip(t,k);c['M:'+n]=Rz(deg(a));c['Q:'+n]=np.array([x,y+.42*math.tan(rad(18)),0.])
        return c
def lagp(T,V,n,f=3.2,z=.42,g=1.,ref=None):
    """n 을 용수철로 한 박자 늦춘다. ref 가 있으면 그것과의 차이만 늦춘다(원화를 바꿔도 끊기지 않게)"""
    x=V[n];V[n]=x*(1-g)+spring(x[:,None],1/FPS,f,z)[:,0]*g
def heavy(T,V,shk=(),pad=1.):
    """돌판의 무게: 어깨 덮개와 머리는 가슴보다 늦게 와서 덜컥 맞물린다"""
    for n,f,z,g in (('pdR',4.2,.34,.75*pad),('pdL',4.0,.34,.75*pad),('head',5.2,.55,.55),('handR',6.5,.6,.5),('handL',6.2,.6,.5)):lagp(T,V,n,f,z,g)
    for t0,a in shk:      # 땅을 친 울림: 짧게 튀고 빨리 가라앉는다
        u=np.clip(T-t0,0,None);e=np.where(T>=t0,np.exp(-u*9.),0.)*a
        V['y']=V['y']+.012*e*S_9(u*46);V['pdR']=V['pdR']+3.6*e*S_9(u*38+.6);V['pdL']=V['pdL']-3.2*e*S_9(u*41+.3);V['chest']=V['chest']+.8*e*S_9(u*44);V['head']=V['head']-1.6*e*S_9(u*40+.4)
S_9=np.sin
sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
# ================= 서 있기: 턱을 들고 선 채 가슴이 천천히 부풀고, 돌판이 뒤늦게 미끄러져 맞물린다 =================
TI=5.6
def idle(A,v):
    b0=A.at(v)
    def f(t,i):
        a=PI2*t/TI;b=2*a;o={k:(q.copy() if isinstance(q,np.ndarray) else q) for k,q in b0.items()};s=1. if v=='S' else .45;br=S_(b-1.2);br=br+.22*S_(2*b-2.1);slip=lambda q:sm((S_(q)+.25)/.5)*2-1      # 돌판은 한동안 버티다 미끄러진다
        g=1. if v!='B' else -1.
        o['y']+=-.015+.019*br;o['x']+=.026*S_(a)
        hp=1.2*S_(a-.2)*s;ch=hp+2.0*br*s+.7*S_(a-.5)
        o['hips']+=hp;o['spine']+=hp+1.0*br*s;o['chest']+=ch;o['neck']+=ch*.6;o['head']+=(2.4*S_(a-1.4)+1.5*br)*(1. if v=='S' else .8)
        dr,dl=slip(b-2.3),slip(b-2.75);o['pdR']+=(ch+(-3.6*br+1.8*dr))*(1 if v!='B' else -1)*(1 if v=='S' else -1 if v=='F' else -1);o['pdL']+=ch*(1 if v=='S' else 0)+(3.3*br-1.8*dl)*(1 if v!='B' else -1)*(1 if v!='S' else 1)
        for k,m,ph in(('R',1.,0.),('L',-1. if v!='S' else 1.,.35)):
            m=m*(1 if v!='B' else -1);o['arm'+k]+=m*(-2.3*br*(1 if v!='S' else .6)-1.4*S_(a-.8-ph));o['fore'+k]+=m*(-2.5*S_(b-2.2-ph)-2.0*S_(a-1.4-ph));o['hand'+k]+=m*(-3.6*S_(b-2.9-ph)-2.8*S_(a-2.-ph))
        return A.rel(v,o)
    return f
# ================= 걷기: 발이 닿을 때마다 온몸이 가라앉았다 멎는다 =================
TW,VW=1.46,1.16
def dip(p):
    """한 걸음(0~1) 동안의 몸 높이: 닿자마자 빨리 가라앉고(.15), 잠깐 멎었다가, 천천히 일어난다"""
    p=p%1.;return -sm(p/.15) if p<.15 else -1. if p<.30 else -1+sm((p-.30)/.62)
def over(a,k=2.2):
    """몸무게가 실린 쪽(+1 오른발, -1 왼발): 디딘 발 위로 넘어가 한동안 머문다"""
    return math.tanh(k*S_(a-.40))/math.tanh(k)
def walkS(A):
    v='W';b0=A.at(v);HW=VW*.86*TW*.62/2;cx={'R':-.060,'L':.150}      # 먼 다리는 화면 오른쪽·조금 위에서 디딘다
    def f(t,i):
        p=t/TW;a=PI2*p;b=2*a;o={k:(q.copy() if isinstance(q,np.ndarray) else q) for k,q in b0.items()}
        for k,q in(('R',0.),('L',.5)):s,l,r=gait(p+q,.62);o['f'+k]=np.array([cx[k]+HW*s-.05*l,.235*l+(.25*math.sin(rad(-34*r)) if r<0 else .0),(20 if r>0 else 34)*r])
        d=dip(2*p%1.);w=over(a);o['y']=b0['y']-.034+.078*d-.010*w;o['x']=.012+.026*S_(b-.6)-.030*w
        hp=-4.5+2.2*S_(b-.9)-3.2*w;ch=-3.8+3.0*S_(b-1.3)+2.6*over(a-.25)
        o['hips']+=hp;o['spine']+=-5.5+1.6*S_(b-1.2)-.6*w;o['chest']+=ch-1.5;o['neck']+=ch*.6;o['head']+=1.5+2.6*S_(b-1.9)+.8*w
        o['pdR']+=ch-7.5*C_(a-.55)+4.4*S_(b-2.1);o['pdL']+=ch+4.6*C_(a-.55)+3.8*S_(b-2.4)
        o['armR']+=-3-17*C_(a-.30);o['foreR']+=2-24*C_(a-.75);o['handR']+=1-29*C_(a-1.2)
        o['armL']+=2+17*C_(a-.30);o['foreL']+=6+22*C_(a-.75);o['handL']+=4+26*C_(a-1.2)
        return A.rel(v,o)
    return f
def walkF(A,v):
    b0=A.at(v);g=1. if v=='F' else -1.;HW=.35
    def f(t,i):
        p=t/TW;a=PI2*p;b=2*a;o={k:(q.copy() if isinstance(q,np.ndarray) else q) for k,q in b0.items()};w=over(a)
        for k,q in(('R',0.),('L',.5)):
            s,l,r=gait(p+q,.62);side=(-1 if k=='R' else 1)*g;o['f'+k]=np.array([b0['f'+k][0]+side*.03*l,.115*l,12*r,HW*s])
        d=dip(2*p%1.)
        o['y']=b0['y']-.040+.060*d;o['x']+=-.098*w*g      # 디딘 발 위로 몸이 통째로 넘어간다
        hp=-4.6*w*g;ch=(4.2*over(a-.22)+1.6*S_(a+.5))*g
        o['hips']+=hp;o['spine']+=hp*.35;o['chest']+=ch;o['neck']+=ch*.4;o['head']+=(-ch*.35+2.4*S_(a-.5)*g)
        dr=dip(2*p-.10);o['pdR']+=ch+(6.*dr*-1+1.5)*g*-1+7*S_(a-.1)*g;o['pdL']+=ch+(6.*dr*-1+1.5)*g+7*S_(a-.1)*g
        o['armR']+=(5*S_(a-.45)-3)*g;o['foreR']+=(9*S_(a-.9)+1)*g;o['handR']+=(13*S_(a-1.4)+1)*g
        o['armL']+=(5*S_(a-.45)+3)*g;o['foreL']+=(9*S_(a-.9)-1)*g;o['handL']+=(13*S_(a-1.4)-1)*g
        o['aR']=(-22*C_(a-.35)+2,-30*C_(a-.8)+12,-30*C_(a-1.2)+12);o['aL']=(22*C_(a-.35)+2,30*C_(a-.8)+12,30*C_(a-1.2)+12)      # 오른발이 앞이면 오른팔은 뒤
        return A.rel(v,o)
    return f
# ================= ① 두 주먹 내려치기 =================
def atk1(A,v):
    if v=='S':
        T=2.20;X=-.02;at=A.at;segs=[(0,'S',VIS['S']),(.255,'SR',VIS['SR']),(.765,'SM',VIS['SM']),(.832,'SA',VIS['SA']),(1.50,'SM',VIS['SM']),(1.66,'S',VIS['S'])]
        r0=at('S')['fR'][0];l0=at('S')['fL'][0];rx=-.62+X;lx=.42+X
        hit=at('SA',X=X,armR=9,armL=9,foreR=2,foreL=2,FR=(rx,0,0),FL=(lx,0,0));h,_,_=A.hand('SA',hit);pin=lambda dx=0.,dy=0.:dict(pR=(1.,h['R'][0]+dx,h['R'][1]+dy),pL=(1.,h['L'][0]+dx,h['L'][1]+dy))
        K=[(0,at('S')),
           (.13,at('S',x=-.05,y=-.115,hips=-3,spine=-3,chest=-7,neck=-1,head=-2,pdR=-6,pdL=5,armR=-15,foreR=6,armL=-5,foreL=10,handR=10,handL=8,FL=(l0,.0,0),FR=(r0,0,0))),
           (.30,at('SR',y=-.02,x=.0,hips=2,chest=1,armR=9,foreR=-16,handR=-16,armL=-9,foreL=16,handL=14,FL=(l0+.20,.20,10),FR=(r0,0,0))),
           (.42,at('SR',x=.02,y=-.055,hips=-1,spine=-1,chest=-2,head=-3,armR=2,foreR=-5,armL=-3,foreL=5,FL=(l0+.30,.0,0),FR=(r0,0,0))),
           (.54,at('SR',x=-.055,y=.045,hips=3,spine=2,chest=5,neck=1,head=3,armR=-5,foreR=9,handR=8,armL=6,foreL=-7,handL=-8,FL=(l0+.30,.0,0),FR=(r0,0,0))),
           (.70,at('SR',x=-.075,y=.060,hips=4,spine=3,chest=6,neck=1,head=4,armR=-7,foreR=12,handR=12,armL=8,foreL=-9,handL=-12,FL=(l0+.31,.0,0),FR=(r0,0,2))),
           (.795,at('SM',X=-.02,y=.10,hips=6,spine=4,chest=9,head=2,armR=16,foreR=28,armL=22,foreL=26,FL=(l0+.28,.10,8),FR=(r0-.05,.02,-14))),
           (HIT,hit),
           (.93,at('SA',X=X,y=-.045,x=.02,hips=-3,spine=-3,chest=-5,neck=0,head=-2,FR=(rx,0,0),FL=(lx,0,0),**pin(0,-.008))),
           (1.01,at('SA',X=X,y=-.030,x=.02,hips=-2,spine=-2,chest=-3,neck=0,head=1,FR=(rx,0,0),FL=(lx,0,0),**pin(0,-.006))),
           (1.15,at('SA',X=X,y=-.075,x=.035,hips=-4,spine=-4,chest=-8,neck=-1,head=-7,FR=(rx,0,0),FL=(lx,0,0),**pin(0,-.012))),
           (1.32,at('SA',X=X,y=-.060,x=.025,hips=-3,spine=-3,chest=-6,neck=0,head=0,FR=(rx,0,0),FL=(lx,0,0),**pin(0,-.010))),
           (1.50,at('SA',X=X-.12,y=.10,x=-.02,hips=6,spine=4,chest=8,neck=2,head=5,armR=8,foreR=-4,armL=8,foreL=-2,FR=(rx-.12,.10,-6),FL=(lx,0,0))),
           (1.68,at('SM',X=.02,y=.03,x=-.05,hips=6,spine=4,chest=10,neck=2,head=5,armR=-34,foreR=-22,handR=-8,armL=-22,foreL=-20,handL=-10,FR=(r0,.0,0),FL=(lx-.18,.06,8))),
           (1.88,at('S',x=-.035,y=-.085,hips=-2,spine=-1,chest=-4,neck=0,head=-2,armR=6,foreR=8,handR=6,armL=5,foreL=8,handL=6,FR=(r0,0,0),FL=(l0,.0,0))),
           (T,at('S'))]
        def post(t,V):heavy(t,V,[(.42,.55),(HIT,1.35),(1.89,.5)])
        return T,segs,Play(A,segs,K,T,post,{3:(.06,.026)},[(HIT,[(h['R'][0]+.10,-.05),(h['L'][0]-.02,.03)],1.,.30,1)]),dict(snap=.70,hit=HIT)
    R={'F':('FR','FM','FA'),'B':('BR','BM','BA')}[v];sg=1. if v=='F' else -1.;at=A.at;T=2.05;a_,m_,s_=R      # sg: 화면에서 오른팔이 있는 쪽(앞 = 왼쪽)
    segs=[(0,v,VIS[v]),(.255,a_,VIS[a_]),(.765,m_,VIS[m_]),(.832,s_,VIS[s_]),(1.46,m_,VIS[m_]),(1.62,v,VIS[v])]
    P=lambda q,**k:at(q,**{**k,**{('FR' if n=='fr' else 'FL'):x for n,x in (('fr',k.pop('fr',None)),('fl',k.pop('fl',None))) if x is not None}})
    w0={k:A.at(v)['f'+k][0] for k in 'RL'};w1={k:A.at(a_)['f'+k][0] for k in 'RL'};wa={k:A.at(s_)['f'+k][0] for k in 'RL'}
    ft=lambda R_,L_,lr=0.,ll=0.,yr=0.,yl=0.:dict(FR=(R_,lr,yr),FL=(L_,ll,yl))
    dy=-.10 if v=='F' else .0
    hit=at(s_,Y=0.,y=0.);h,_,_=A.hand(s_,hit);pin=lambda dy=0.:dict(pR=(1.,h['R'][0],h['R'][1]+dy),pL=(1.,h['L'][0],h['L'][1]+dy))
    o=1. if v=='F' else -1.      # 팔이 바깥으로 벌어지는 방향의 부호(오른팔 기준: 앞모습은 시계 방향이 바깥)
    K=[(0,at(v)),
       (.13,at(v,y=-.125,chest=0,head=2,pdR=5*o,pdL=-5*o,armR=-9*o,foreR=-6*o,armL=9*o,foreL=6*o,**ft(w0['R'],w0['L']))),
       (.30,at(a_,y=-.03,chest=1.5,armR=12*o,foreR=-22*o,handR=-14*o,armL=-12*o,foreL=22*o,handL=14*o,**ft(w1['R'],w0['L']+.02*o,.12,0,10))),
       (.42,at(a_,y=-.055,chest=-1,armR=3*o,foreR=-6*o,armL=-3*o,foreL=6*o,**ft(w1['R'],w1['L'],0,.03))),
       (.54,at(a_,y=.045,chest=0,neck=0,armR=-5*o,foreR=8*o,handR=8*o,armL=5*o,foreL=-8*o,handL=-8*o,pdR=-3*o,pdL=3*o,**ft(w1['R'],w1['L']))),
       (.70,at(a_,y=.062,chest=0,neck=0,armR=-7*o,foreR=12*o,handR=12*o,armL=7*o,foreL=-12*o,handL=-12*o,pdR=-5*o,pdL=5*o,**ft(w1['R'],w1['L']))),
       (.795,at(m_,y=.06,armR=-14*o,foreR=-6*o,armL=14*o,foreL=6*o,**ft(w1['R'],w1['L'],.05,.05))),
       (HIT,hit),
       (.93,at(s_,y=-.050,head=0,pdR=5*o,pdL=-5*o,**pin(-.006))),(1.01,at(s_,y=-.034,pdR=2*o,pdL=-2*o,**pin(-.004))),
       (1.15,at(s_,y=-.085,chest=0,pdR=8*o,pdL=-8*o,**pin(-.010))),(1.32,at(s_,y=-.066,pdR=5*o,pdL=-5*o,**pin(-.008))),
       (1.47,at(s_,y=.10,armR=-5*o,armL=5*o,foreR=-4*o,foreL=4*o,**ft(wa['R'],wa['L'],.03,.03))),
       (1.64,at(m_,y=.03,armR=16*o,foreR=10*o,armL=-16*o,foreL=-10*o,**ft(w0['R']-.03*o,w1['L'],.0,.08))),
       (1.82,at(v,y=-.085,pdR=5*o,pdL=-5*o,armR=-3*o,foreR=-6*o,armL=3*o,foreL=6*o,**ft(w0['R'],w0['L']))),(T,at(v))]
    def post(t,V):heavy(t,V,[(.42,.5),(HIT,1.3),(1.83,.5)])
    return T,segs,Play(A,segs,K,T,post,{3:(.06,.026)},[(HIT,[(h['R'][0]+.03,-.04),(h['L'][0]-.03,-.04)] if v=='F' else [(h['L'][0],.15),(h['R'][0],.15)],.92,-.45,1)]),dict(snap=.70,hit=HIT)
# ================= ② 한 팔 휘두르기 =================
def atk2(A,v):
    at=A.at
    if v=='S':
        T=1.95;segs=[(0,'S',VIS['S']),(.765,'SM',VIS['SM']),(1.44,'S',VIS['S'])];r0=at('S')['fR'][0];l0=at('S')['fL'][0];X=.10
        K=[(0,at('S')),
           (.14,at('S',x=.02,y=-.06,hips=-1,spine=-1,chest=-3,head=-2,armR=8,foreR=10,armL=4,foreL=8,FL=(l0,0,0),FR=(r0,0,0))),
           (.36,at('S',x=-.07,y=-.05,hips=4,spine=3,chest=7,neck=0,head=-3,pdR=-16,armR=-46,foreR=-30,handR=-24,armL=12,foreL=26,handL=10,FL=(l0+.10,.12,8),FR=(r0,0,0))),
           (.54,at('S',x=-.115,y=-.075,hips=6,spine=4,chest=10,neck=0,head=-5,pdR=-24,armR=-66,foreR=-40,handR=-34,armL=20,foreL=36,handL=14,FL=(l0+.16,.0,0),FR=(r0,0,0))),
           (.70,at('S',x=-.13,y=-.085,hips=7,spine=5,chest=11,neck=0,head=-6,pdR=-27,armR=-72,foreR=-42,handR=-38,armL=22,foreL=38,handL=16,FL=(l0+.17,.0,0),FR=(r0,0,0))),
           (.765,at('SM',X=.02,y=.06,hips=12,spine=8,chest=20,neck=0,head=0,armR=-62,foreR=-38,handR=-22,armL=-18,foreL=-6,FL=(l0+.34,.08,8),FR=(r0,0,-6))),
           (HIT,at('SM',X=X,x=.05,y=-.07,hips=-4,spine=-3,chest=-7,neck=1,head=7,armR=8,foreR=2,handR=0,armL=-52,foreL=-66,handL=-20,FL=(.38+X,0,0),FR=(r0+.04,0,-12))),
           (.95,at('SM',X=X,x=.10,y=-.09,hips=-6,spine=-5,chest=-11,neck=1,head=8,armR=26,foreR=9,handR=6,armL=-66,foreL=-84,handL=-26,FL=(.38+X,0,0),FR=(r0+.04,0,-14))),
           (1.12,at('SM',X=X,x=.09,y=-.105,hips=-6,spine=-5,chest=-11,neck=1,head=5,armR=28,foreR=11,handR=9,armL=-62,foreL=-80,handL=-22,FL=(.38+X,0,0),FR=(r0+.04,0,-12))),
           (1.42,at('SM',X=.06,y=.05,hips=5,spine=3,chest=9,neck=1,head=3,armR=-6,foreR=-10,handR=0,armL=-30,foreL=-34,handL=-10,FL=(.38+X-.12,.07,8),FR=(r0,0,0))),
           (1.64,at('S',x=-.025,y=-.075,hips=-1,spine=-1,chest=-3,head=-2,armR=4,foreR=6,armL=4,foreL=8,FL=(l0,.0,0),FR=(r0,0,0))),(T,at('S'))]
        def post(t,V):heavy(t,V,[(.54,.35),(HIT,.6),(1.65,.45)])
        return T,segs,Play(A,segs,K,T,post),dict(snap=.70,hit=HIT)
    m_={'F':'FM','B':'BM'}[v];o=1. if v=='F' else -1.;T=1.90;segs=[(0,v,VIS[v]),(.25,m_,VIS[m_]),(1.42,v,VIS[v])];w0={k:at(v)['f'+k][0] for k in 'RL'};w1={k:at(m_)['f'+k][0] for k in 'RL'}
    ft=lambda R_,L_,lr=0.,ll=0.,yr=0.,yl=0.:dict(FR=(R_,lr,yr),FL=(L_,ll,yl))
    # 원근: 활시위처럼 주먹을 가슴 곁으로 당겼다가, 앞에서는 배 앞으로 크게 다가오고 뒤에서는 어깨 너머로 작게 멀어진다
    wp={'F':((-.15,1.09),(.06,1.01),(.08,.99)),'B':((.82,1.84),(.73,1.90),(.70,1.88))}[v];zz={'F':(1.06,1.34,1.46,1.42),'B':(1.0,.86,.78,.78)}[v];pr=lambda i:dict(pR=(1.,*wp[i]),zR=zz[i+1])
    wc={'F':((-.70,1.52),(-.64,1.49),(-.65,1.47)),'B':((.62,1.12),(.56,1.13),(.57,1.12))}[v];zc={'F':(.95,.89,.87),'B':(1.06,1.12,1.14)}[v];pc=lambda i:dict(pR=(1.,*wc[i]),zR=zc[i])
    cy=(-.05,-.09,-.095) if v=='F' else (-.02,-.04,-.045);hy=(-.03,-.05,-.055) if v=='F' else (-.05,-.09,-.095);dn=lambda i:dict(cy=cy[i],hy=hy[i])
    K=[(0,at(v)),(.13,at(v,y=-.06,x=.03*o,chest=-2*o,armR=5*o,foreR=8*o,armL=4*o,**ft(w0['R'],w0['L']))),
       (.25,at(m_,y=.03,x=-.01*o,chest=2*o,head=-2*o,armR=30*o,foreR=16*o,armL=-34*o,foreL=-12*o,**ft((w0['R']+w1['R'])/2,w0['L'],.10,0,8*o))),
       (.38,at(m_,y=-.02,x=-.06*o,hips=2*o,spine=2*o,chest=6*o,head=-5*o,pdR=-9*o,armL=-26*o,foreL=-16*o,handL=-6*o,**pc(0),**ft(w1['R'],w0['L']))),
       (.54,at(m_,y=-.05,x=-.095*o,hips=3*o,spine=3*o,chest=9*o,head=-7*o,pdR=-15*o,armL=-20*o,foreL=-20*o,handL=-8*o,**pc(1),**ft(w1['R'],w0['L']))),
       (.70,at(m_,y=-.06,x=-.11*o,hips=4*o,spine=3*o,chest=10*o,head=-8*o,pdR=-18*o,armL=-18*o,foreL=-22*o,handL=-8*o,**pc(2),**ft(w1['R'],w0['L']))),
       (.775,at(m_,y=.02,x=-.03*o,hips=2*o,chest=5*o,pdR=-4*o,armL=-14*o,foreL=-20*o,handR=0. if v=='F' else 96*o,pR=(1.,*[wc[2][q]*.45+wp[0][q]*.55 for q in (0,1)]),zR=zz[0],**ft(w1['R'],w1['L'],0,.09))),
       (HIT,at(m_,y=-.08,x=.05*o,hips=-3*o,spine=-3*o,chest=-9*o,head=4*o,pdR=12*o,armR=54*o,foreR=46*o,handR=(-46 if v=='F' else 92)*o,armL=8*o,foreL=-6*o,**dn(0),**pr(0),**ft(w1['R'],w1['L']))),
       (.95,at(m_,y=-.12,x=.085*o,hips=-4*o,spine=-4*o,chest=-13*o,head=7*o,pdR=16*o,armR=74*o,foreR=70*o,handR=(-68 if v=='F' else 52)*o,armL=14*o,foreL=4*o,**dn(1),**pr(1),**ft(w1['R'],w1['L']))),
       (1.12,at(m_,y=-.13,x=.08*o,hips=-4*o,spine=-4*o,chest=-13*o,head=3*o,pdR=16*o,armR=76*o,foreR=74*o,handR=(-70 if v=='F' else 54)*o,armL=13*o,foreL=2*o,**dn(2),**pr(2),**ft(w1['R'],w1['L']))),
       (1.40,at(m_,y=.02,x=.01*o,chest=-2*o,armR=24*o,foreR=16*o,armL=-10*o,foreL=-14*o,**ft(w1['R'],w0['L'],.07,0))),
       (1.60,at(v,y=-.075,pdR=5*o,pdL=-5*o,armR=-3*o,foreR=-6*o,armL=3*o,foreL=6*o,**ft(w0['R'],w0['L']))),(T,at(v))]
    def post(t,V):heavy(t,V,[(.54,.35),(HIT,.6),(1.61,.45)])
    p=Play(A,segs,K,T,post);p.seat=lambda t:float(sm((t-.73)/.07)*(1-sm((t-1.20)/.16)))      # 치는 동안에만: 당긴 자세는 주먹이 팔뚝 앞에 겹쳐 보이는 그대로 둔다
    return T,segs,p,dict(snap=.70,hit=HIT)
# ================= ③ 가슴 핵 =================
def cast(A,v):
    at=A.at;T=2.35;s1=.925;out=1.70
    if v=='S':
        segs=[(0,'S',VIS['S']),(s1,'H',VIS['H']),(out,'S',VIS['S'])];r0=at('S')['fR'][0];l0=at('S')['fL'][0];hr,hl=at('H')['fR'][0],at('H')['fL'][0];sR=dict(FR=(r0,0,0),FL=(l0,0,0))
        K=[(0,at('S')),(.20,at('S',x=.0,y=-.05,hips=-2,spine=-2,chest=-4,neck=-1,head=-5,armR=10,foreR=24,handR=8,armL=-6,foreL=26,handL=10,glo=.0,**sR)),
           (.50,at('S',x=.015,y=-.12,hips=-5,spine=-4,chest=-9,neck=-3,head=-13,pdR=10,pdL=-8,armR=20,foreR=40,handR=22,armL=-14,foreL=-24,handL=-26,glo=.55,pR=(1.,.06,1.02),pL=(1.,.50,1.00),**sR)),
           (.84,at('S',x=.02,y=-.155,hips=-6,spine=-5,chest=-11,neck=-4,head=-16,pdR=13,pdL=-10,armR=22,foreR=44,handR=26,armL=-18,foreL=-28,handL=-30,glo=1.,pR=(1.,.10,.985),pL=(1.,.48,.96),**sR)),
           (s1,at('S',x=-.02,y=-.02,hips=0,spine=1,chest=1,neck=0,head=0,pdR=-6,pdL=6,armR=-14,foreR=6,handR=0,armL=16,foreL=30,handL=4,glo=1.,FR=(r0,0,0),FL=(l0+.12,.10,8))),
           (REL+.02,at('H',x=-.02,y=.015,hips=2,spine=1,chest=3,neck=0,head=2,armR=-34,foreR=-30,handR=-10,armL=14,foreL=12,handL=8,glo=1.,FR=(r0,0,0),FL=(hl,.0,0))),
           (1.10,at('H',x=-.045,y=.02,hips=3,spine=2,chest=5,neck=0,head=4,armR=-50,foreR=-46,handR=-16,armL=24,foreL=20,handL=14,glo=1.,FR=(r0,0,0),FL=(hl,0,0))),
           (1.42,at('H',x=-.035,y=.005,hips=2,spine=1,chest=3,neck=0,head=2,armR=-44,foreR=-40,handR=-12,armL=20,foreL=16,handL=10,glo=.75,FR=(r0,0,0),FL=(hl,0,0))),
           (out,at('H',x=.0,y=-.04,hips=-2,spine=-1,chest=-4,neck=0,head=-3,armR=-6,foreR=-8,handR=0,armL=-14,foreL=-10,handL=0,glo=.1,FR=(r0,0,0),FL=(hl-.10,.08,6))),
           (1.94,at('S',x=.0,y=-.075,hips=-1,spine=-1,chest=-3,head=-2,armR=3,foreR=6,armL=3,foreL=8,**sR)),(T,at('S'))]
        def post(t,V):
            heavy(t,V,[(REL,.7),(1.93,.45)]);k=sm((t-.50)/.2)*(1-sm((t-.88)/.05));r=sm((t-REL-.03)/.08)*(1-sm((t-1.45)/.2));V['x']+=(.004*k+.005*r)*S_9(t*74);V['head']+=(1.1*k+1.*r)*S_9(t*58);V['pdR']+=(1.6*k+1.4*r)*S_9(t*52+2);V['pdL']+=(1.5*k+1.4*r)*S_9(t*49+1)
        return T,segs,Play(A,segs,K,T,post),dict(snap=.90,hit=REL)
    m_={'F':'FM','B':'BM'}[v];o=1. if v=='F' else -1.;segs=[(0,v,VIS[v]),(s1,m_,VIS[m_]),(out,v,VIS[v])];w0={k:at(v)['f'+k][0] for k in 'RL'};w1={k:at(m_)['f'+k][0] for k in 'RL'}
    ft=lambda R_,L_,lr=0.,ll=0.:dict(FR=(R_,lr,0),FL=(L_,ll,0));z=dict(**ft(w0['R'],w0['L']))
    u=0. if v=='F' else 24.
    K=[(0,at(v)),(.20,at(v,y=-.05,armR=8*o,foreR=16*o,handR=6*o,armL=-8*o,foreL=-16*o,handL=-6*o,**z)),
       (.50,at(v,y=-.15,head=2,pdR=9*o,pdL=-9*o,armR=6*o,foreR=58*o,handR=20*o,armL=-6*o,foreL=-58*o,handL=-20*o,glo=.55,**z)),
       (.84,at(v,y=-.19,head=3,pdR=12*o,pdL=-12*o,armR=6*o,foreR=68*o,handR=26*o,armL=-6*o,foreL=-68*o,handL=-26*o,glo=1.,**z)),
       (s1,at(v,y=-.02,pdR=-8*o,pdL=8*o,armR=-26*o,foreR=-10*o,armL=26*o,foreL=10*o,glo=1.,**ft(w0['R']-.06*o,w0['L']+.06*o,.05,.05))),
       (REL+.02,at(m_,y=.045,armR=(-9-u)*o,foreR=(-16-u*1.3)*o,handR=(-8-u)*o,armL=(9+u)*o,foreL=(16+u*1.3)*o,handL=(8+u)*o,pdR=-5*o,pdL=5*o,glo=1.,**ft(w1['R'],w1['L']))),
       (1.10,at(m_,y=.055,armR=(-14-u)*o,foreR=(-24-u*1.3)*o,handR=(-12-u)*o,armL=(14+u)*o,foreL=(24+u*1.3)*o,handL=(12+u)*o,pdR=-8*o,pdL=8*o,glo=1.,**ft(w1['R'],w1['L']))),
       (1.42,at(m_,y=.035,armR=(-11-u)*o,foreR=(-20-u*1.3)*o,handR=(-9-u)*o,armL=(11+u)*o,foreL=(20+u*1.3)*o,handL=(9+u)*o,pdR=-6*o,pdL=6*o,glo=.75,**ft(w1['R'],w1['L']))),
       (out,at(m_,y=-.03,armR=10*o,foreR=4*o,armL=-10*o,foreL=-4*o,glo=.1,**ft(w1['R']+.06*o,w1['L']-.06*o,.05,.05))),
       (1.94,at(v,y=-.075,pdR=4*o,pdL=-4*o,armR=-3*o,foreR=-6*o,armL=3*o,foreL=6*o,**z)),(T,at(v))]
    def post(t,V):
        heavy(t,V,[(REL,.7),(1.93,.45)]);k=sm((t-.50)/.2)*(1-sm((t-.88)/.05));r=sm((t-REL-.03)/.08)*(1-sm((t-1.45)/.2));V['x']+=(.004*k+.005*r)*S_9(t*74);V['head']+=(1.*k+.9*r)*S_9(t*58);V['pdR']+=(1.5*k+1.3*r)*S_9(t*52+2);V['pdL']+=(1.5*k+1.3*r)*S_9(t*49+1)
    return T,segs,Play(A,segs,K,T,post),dict(snap=.90,hit=REL)
# ================= 맞음: 거의 밀리지 않고, 곧 핵 쪽으로 움찔 오므린다 =================
def hit(A,v):
    at=A.at;T=.72;S=v=='S';o={'S':0.,'F':1.,'B':-1.}[v];r0=at(v)['fR'][0];l0=at(v)['fL'][0];z=dict(FR=(r0,0,0),FL=(l0,0,0));segs=[(0,v,VIS[v])]
    if S:K=[(0,at(v)),(.05,at(v,x=-.03,y=-.02,hips=2,spine=3,chest=8,neck=3,head=13,pdR=11,pdL=9,armR=-16,foreR=-10,armL=14,foreL=10,**z)),
            (.20,at(v,x=.0,y=-.11,hips=-4,spine=-4,chest=-10,neck=-3,head=-15,pdR=-8,pdL=-11,armR=18,foreR=52,handR=16,armL=-18,foreL=-6,handL=-14,**z)),
            (.30,at(v,x=.0,y=-.105,hips=-4,spine=-4,chest=-9.5,neck=-3,head=-14,pdR=-7,pdL=-10,armR=18,foreR=52,handR=16,armL=-18,foreL=-6,handL=-14,**z)),(.50,at(v,y=-.035,hips=0,spine=0,chest=-2,head=-3,armR=4,foreR=12,armL=-4,foreL=2,**z)),(T,at(v))]
    else:K=[(0,at(v)),(.05,at(v,x=.015,y=-.02,chest=2.5,head=5,pdR=-7*o,pdL=7*o,armR=-9*o,foreR=-7*o,armL=9*o,foreL=7*o,**z)),
            (.20,at(v,x=.0,y=-.14,chest=-2,head=-4,pdR=9*o,pdL=-9*o,armR=5*o,foreR=36*o,handR=14*o,armL=-5*o,foreL=-36*o,handL=-14*o,**z)),
            (.30,at(v,x=.0,y=-.133,chest=-2,head=-4,pdR=8*o,pdL=-8*o,armR=5*o,foreR=36*o,handR=14*o,armL=-5*o,foreL=-36*o,handL=-14*o,**z)),(.50,at(v,y=-.03,armR=0,foreR=7*o,foreL=-7*o,**z)),(T,at(v))]
    def post(t,V):heavy(t,V,[(.02,.5)])
    return T,segs,Play(A,segs,K,T,post),{}
# ================= 쓰러짐: 핵이 먼저 꺼지고, 무릎이 땅을 찧고, 두 주먹으로 버티다, 앞으로 무너진다 =================
def prone(at,h,X,D,pin):
    """버티던 몸이 앞으로 엎어지는 열쇠(SA). 주먹이 앞으로 미끄러지고, 가슴이 땅을 치고, 이마가 뻗은 팔 위에 얹힌다. D: 때를 미는 만큼"""
    rx,lx=-.62+X,.42+X;F9=lambda a=0.,b=0.,r=0.,q=0.:dict(FR=(rx,-a,-r),FL=(lx-b*.5,.035*b,-q))
    return [(1.42+D,at('SA',X=X,y=-.025,hips=-1,spine=-1,chest=-1,neck=0,head=-4,drk=1.,**F9(),**pin(0,0,0))),(1.58+D,at('SA',X=X,y=-.055,hips=-2,spine=-2,chest=-5,neck=-3,head=-16,drk=1.,**F9(),**pin(0,0,0))),
        (1.70+D,at('SA',X=X,x=.15,y=-.12,hips=-3,spine=-3,chest=-6,neck=-4,head=-14,pdR=-5,pdL=-4,drk=1.,**F9(.02,.1,8,6),**pin(.14,.10,.0))),
        (1.86+D,at('SA',X=X,x=.47,y=-.43,hips=-7,spine=-6,chest=-11,neck=-6,head=-44,pdR=-16,pdL=-12,drk=1.,**F9(.13,.9,62,40),**pin(.62,.42,-.03))),
        (1.94+D,at('SA',X=X,x=.48,y=-.385,hips=-5,spine=-4,chest=-8,neck=-4,head=-37,pdR=-10,pdL=-8,drk=1.,**F9(.13,.95,64,42),**pin(.655,.45,-.03))),
        (2.08+D,at('SA',X=X,x=.49,y=-.435,hips=-7,spine=-6,chest=-12,neck=-7,head=-47,pdR=-17,pdL=-13,drk=1.,**F9(.13,1.,64,42),**pin(.67,.46,-.035)))]
def death(A,v):
    at=A.at;T=2.9;SW=.70;s_='SA';hit9=1.86
    if v=='S':
        hit9=1.86-.26;X=.02;segs=[(0,'S',VIS['S']),(SW,s_,VIS[s_])];r0=at('S')['fR'][0];l0=at('S')['fL'][0];rx=-.62+X;lx=.42+X;z=dict(FR=(rx,0,0),FL=(lx,0,0))
        kn=at(s_,X=X,**z);h,_,_=A.hand(s_,kn);pin=lambda dx=0.,dl=0.,dy=0.:dict(pR=(1.,h['R'][0]+dx,h['R'][1]+dy),pL=(1.,h['L'][0]+dl,h['L'][1]+dy))
        K=[(0,at('S')),(.07,at('S',x=-.035,y=-.02,hips=2,spine=3,chest=7,neck=2,head=12,pdR=9,pdL=8,armR=-10,foreR=-6,armL=12,foreL=8,drk=.0,FR=(r0,0,0),FL=(l0,0,0))),
           (.30,at('S',x=-.02,y=-.12,hips=-3,spine=-3,chest=-8,neck=-3,head=-16,pdR=-6,pdL=-8,armR=20,foreR=40,handR=22,armL=-16,foreL=-24,handL=-26,drk=1.,pR=(1.,.03,1.06),pL=(1.,.46,1.04),FR=(r0,0,0),FL=(l0,0,0))),
           (.52,at('S',x=.02,y=-.22,hips=-5,spine=-4,chest=-12,neck=-4,head=-20,pdR=-9,pdL=-11,armR=16,foreR=40,handR=20,armL=-12,foreL=-20,handL=-22,drk=1.,pR=(1.,.12,.93),pL=(1.,.54,.92),FR=(r0+.02,0,0),FL=(l0+.18,.05,4))),
           (SW,at(s_,X=X-.05,y=.17,hips=8,spine=6,chest=13,neck=2,head=2,armR=18,foreR=12,armL=18,foreL=12,drk=1.,FR=(rx,.02,0),FL=(lx,0,0))),
           (.80,at(s_,X=X,y=-.03,hips=-2,spine=-2,chest=-3,head=-8,drk=1.,**z,**pin())),
           (.92,at(s_,X=X,y=.0,hips=0,spine=0,chest=1,head=-4,drk=1.,**z,**pin())),(1.12,at(s_,X=X,y=-.05,hips=-2,spine=-2,chest=-4,head=-14,drk=1.,**z,**pin())),*prone(at,h,X,-.26,pin)]
        K.append((T,K[-1][1]))
        def post(t,V):heavy(t,V,[(.02,.6),(.80,1.1),(hit9,1.2)],.9)
        F9=[(h['R'][0]+.06,-.02),(h['L'][0]+.06,.02)];G9=[(1.62,-.02),(-.82,-.02)];HT=[(.80,F9,.62,.25),(hit9,G9,.74,0.,0,1)]
        return T,segs,Play(A,segs,K,T,post,{},HT),{}
    k_={'F':'FA','B':'BA'}[v];o=1. if v=='F' else -1.;w0={k:at(v)['f'+k][0] for k in 'RL'};wa={k:at(k_)['f'+k][0] for k in 'RL'};ft=lambda R_,L_,lr=0.,ll=0.:dict(FR=(R_,lr,0),FL=(L_,ll,0))
    kn=at(k_);h,_,_=A.hand(k_,kn);pin=lambda w=1.:dict(pR=(w,h['R'][0],h['R'][1]),pL=(w,h['L'][0],h['L'][1]));z=ft(wa['R'],wa['L'])
    K=[(0,at(v)),(.07,at(v,x=.012,y=-.02,chest=3,head=6,pdR=-8*o,pdL=8*o,armR=-10*o,foreR=-8*o,armL=10*o,foreL=8*o,**ft(w0['R'],w0['L']))),
       (.30,at(v,x=.0,y=-.15,chest=-3,head=-5,pdR=8*o,pdL=-8*o,armR=4*o,foreR=52*o,handR=16*o,armL=-4*o,foreL=-52*o,handL=-16*o,drk=1.,**ft(w0['R'],w0['L']))),
       (.52,at(v,x=.03,y=-.25,chest=3,head=6,pdR=11*o,pdL=-11*o,armR=3*o,foreR=42*o,handR=14*o,armL=-3*o,foreL=-42*o,handL=-14*o,drk=1.,**ft(w0['R'],w0['L']))),
       (SW,at(k_,y=.06,armR=-7*o,foreR=-5*o,armL=7*o,foreL=5*o,drk=1.,**z)),
       (.80,at(k_,y=-.05,pdR=5*o,pdL=-5*o,drk=1.,**z,**pin())),(.92,at(k_,y=-.01,drk=1.,**z,**pin())),(1.12,at(k_,y=-.065,head=3,pdR=5*o,pdL=-5*o,drk=1.,**z,**pin())),(1.34,at(k_,y=-.03,head=1,pdR=2*o,pdL=-2*o,drk=1.,**z,**pin()))]
    F9=[(h['R'][0],-.05),(h['L'][0],-.05)] if v=='F' else [(h['L'][0],.12),(h['R'][0],.12)]
    if v=='F':      # 앞: 버티던 팔이 꺾이며 몸이 옆으로 틀어져 앞으로 엎어진다(마지막은 옆모습과 같은 엎어진 몸)
        X=-.42;D=-.10;SB=1.58+D+.045;hs,_,_=A.hand(s_,at(s_,X=X));ps=lambda dx=0.,dl=0.,dy=0.:dict(pR=(1.,hs['R'][0]+dx,hs['R'][1]+dy),pL=(1.,hs['L'][0]+dl,hs['L'][1]+dy));segs=[(0,v,VIS[v]),(SW,k_,VIS[k_]),(SB,s_,VIS[s_])];hit9=1.86+D
        K+=[(1.50,at(k_,x=.05,y=-.10,chest=-4,neck=-3,head=-9,pdR=7,pdL=-9,cy=-.05,hy=-.04,drk=1.,**z,**pin()))]+[q for q in prone(at,hs,X,D,ps) if q[0]>SB+.02];K.append((T,K[-1][1]))
        G9=[(1.18,-.02),(-1.26,-.02)]
    else:      # 뒤: 버티던 팔이 꺾이며 석상처럼 옆으로 넘어간다. 등이 보이는 채로 누운 몸
        TB=1.50;segs=[(0,v,VIS[v]),(SW,k_,VIS[k_]),(TB,k_,VIS[k_])];hit9=1.80;R=lambda a,**k:at(k_,drk=1.,tl=1.,hips=a,**k)
        K+=[(TB-.01,at(k_,y=0.,drk=1.,**z,**pin())),(TB+.01,R(0.,**z,**pin())),
            (1.62,R(-12,x=.10,y=.01,chest=-3,head=-6,armR=6,foreR=8,armL=-6,foreL=-10,kR=4,kL=-4,**z)),
            (1.80,R(-70,x=.34,y=-.20,spine=-4,chest=-8,neck=-3,head=-14,pdR=10,pdL=12,armR=104,foreR=66,handR=24,armL=58,foreL=10,handL=4,kR=-52,nR=30,kL=30,nL=-20,**z)),
            (1.89,R(-64,x=.36,y=-.17,spine=-3,chest=-6,neck=-2,head=-8,pdR=6,pdL=16,armR=108,foreR=68,handR=26,armL=64,foreL=8,handL=6,kR=-50,nR=28,kL=28,nL=-18,**z)),
            (2.03,R(-72,x=.37,y=-.215,spine=-4,chest=-9,neck=-4,head=-17,pdR=12,pdL=14,armR=106,foreR=67,handR=25,armL=66,foreL=8,handL=6,kR=-54,nR=32,kL=32,nL=-22,**z))];K.append((T,K[-1][1]))
        G9=[(1.92,-.04),(-.52,-.02)]
    def post(t,V):heavy(t,V,[(.02,.6),(.80,1.1),(hit9,1.2)],.9)
    return T,segs,Play(A,segs,K,T,post,{3:(.06,.04)} if v=='F' else {2:(.0001,.0001)},[(.80,F9,.62,-.5),(hit9,G9,.72,0.,0,1)]),{}
def table9(P,n,dur):
    """켜지는 덧판(핵 밝아짐·꺼짐, 돌 조각)의 크기 표. 값이 그대로인 동안은 양 끝만 남긴다"""
    q=P.grow[n];T=[round(float(t),3) for t in np.arange(0,dur+1e-6,.02)];X=[round(float(q[min(int(round(t*FPS)),len(q)-1)]),3) for t in T];o=[]
    for i,(t,x) in enumerate(zip(T,X)):
        if 0<i<len(T)-1 and abs(x-(X[i-1]+X[i+1])/2)<.004 and abs(x-X[i-1])<.004:continue
        o.append([t,x])
    k=1
    while k<len(o)-1:      # 곧은 구간의 가운데 점은 지운다
        (a,x),(b,y),(c,z)=o[k-1:k+2]
        if abs(x+(z-x)*(b-a)/(c-a)-y)<.012:o.pop(k)
        else:k+=1
    return o
def one_clip(K,nm):
    n,v=nm[:-1],nm[-1];H=Hum(K,{});A=Act(H);off={q:[[0,0]] for q in ('glo','drk',*CK)}
    if n=='idle':c,x=bake(K,TI,[(0,v,VIS[v])],idle(A,v),loop=True,fps=15,lag=False);return c,dict(loop=True,vis=x['vis'],grow=off)
    if n=='walk':
        w='W' if v=='S' else v;c,x=bake(K,TW,[(0,w,VIS[w])],walkS(A) if v=='S' else walkF(A,v),loop=True,fps=30,lag=False);return c,dict(loop=True,speed=VW,vis=x['vis'],grow=off)
    dur,segs,fn,m=dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death)[n](A,v);c,x=bake(K,dur,segs,fn,lag=False);g={q:table9(fn,q,dur) for q in ('glo','drk','foreR','foreL',*CK)}
    if n=='death':t9=dict(S=1.86,F=1.76,B=1.80)[v];g.update({q:[[0,1],[t9-.18,1],[t9-.02,.02],[dur,.02]] for q in RB})      # 몸이 바닥에 깔리면 붕대 끝도 함께 깔린다(바닥 밑으로 늘어지지 않게)
    return c,dict(**m,**x,grow=g)
