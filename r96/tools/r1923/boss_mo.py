"""환수검 모조체 동작. 성격: 진짜를 흉내 낸 모조품 — 위의 두 손이 실을 당기면 그다음에야 몸이 움직인다. 몸은 연기처럼 미끄러지는데
관절은 인형처럼 한 마디씩 늦게 따라오고, 붉은 구슬을 쥔 손만은 늘 고요하다. 후광은 아주 천천히 돈다.
원화마다 그려진 자세를 닻으로 삼아 뼈마다 각도와 관절 자리를 끊김 없이 잇는다(그래서 원화가 바뀌는 순간에도 몸이 튀지 않는다)."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/kn4','/tmp/b70']
from cmo import *
import cv2
S_,C_=math.sin,math.cos;PI2=2*math.pi;HIT=.86;REL=.98;DG=math.degrees;RD=math.radians
wr=lambda a:(a+180.)%360.-180.
CRK=.42      # 쓰러짐: 구슬에 금이 가는 순간
def mono(T,Y):
    """넘침 없는 부드러운 곡선(성분마다 단조 3차)을 한꺼번에"""
    T=np.asarray(T,float);Y=np.asarray(Y,float);n=len(T);h=np.diff(T)[:,None];dl=np.diff(Y,axis=0)/h;m=np.zeros_like(Y)
    for i in range(1,n-1):
        a,b=dl[i-1],dl[i];w1=2*h[i]+h[i-1];w2=h[i]+2*h[i-1];ok=a*b>0;A=np.where(ok,a,1.);B=np.where(ok,b,1.);m[i]=np.where(ok,(w1+w2)/(w1/A+w2/B),0)
    def f(ts):
        ts=np.clip(np.asarray(ts,float),T[0],T[-1]);i=np.clip(np.searchsorted(T,ts,side='right')-1,0,n-2);H=(T[i+1]-T[i])[:,None];s=((ts-T[i])/H[:,0])[:,None];return (2*s**3-3*s*s+1)*Y[i]+(s**3-2*s*s+s)*H*m[i]+(-2*s**3+3*s*s)*Y[i+1]+(s**3-s*s)*H*m[i+1]
    return f
# 뼈마다 늦는 만큼(초): 실에 매달린 인형처럼 손끝으로 갈수록 늦다
LAG=dict(hips=0,spine=.012,chest=.024,neck=.036,head=.052,halo=.07,sk=.05,pdR=.05,pdL=.055,armR=.02,foreR=.038,handR=.052,wpn=.062,armL=.03,foreL=.045,handL=.06,
         uaR=.0,ufR=.02,uhR=.04,uaL=.012,ufL=.032,uhL=.052,maR=.045,mfR=.07,mhR=.095,maL=.05,mfL=.075,mhL=.09)
# 위의 두 팔을 2D 만큼 옆으로 벌린다(원화 자세에 늘 더하는 각도)
WIDE=dict(S=dict(uaR=7,ufR=3,uaL=-9),F=dict(uaR=6,ufR=2,uaL=-6,ufL=-2))
BIG=1.16      # 위 두 팔의 길이(2D 만큼)
WCH=('hips','spine','chest','armR','foreR','handR','wpn')
LIMB=[a+b for a in('fore','hand','uf','uh','mf','mh') for b in 'RL']
class Eng:
    def __init__(s,K):
        C=K.C;R=C.R;s.C=C;s.R=R;s.N=[n for n in K.bn if R.P[n] is not None];s.P={n:R.P[n] for n in s.N};s.d0={}
        for n in s.N:d=R.T[n][:2]-R.J[n][:2];s.d0[n]=DG(math.atan2(d[1],d[0]))
        s.A={v:{n:DG(K.base[v][n][0]) for n in s.N} for v in K.base};s.O={v:{n:np.array(K.base[v][n][1],float) for n in s.N} for v in K.base};s.ix={n:i for i,n in enumerate(s.N)};s.LEN={n:float(np.linalg.norm(R.T[n]-R.J[n])) for n in s.N}
        for v in('BP','BX'):s.O[v].update({n:s.O['BA'][n] for n in('foreR','handR','wpn')})      # 자세만 빌리는 원화: 마디 길이는 그림(BA)의 것
    def key(s,v,o,mix=None):
        """원화 v 의 자세에 덧붙임 o 를 얹은 한 순간. 뼈=덧붙일 각도(또는 (각도, 세운 축 돌림, 눕힘)), w_뼈=화면에서 가리키는 쪽(도), p_뼈=자리 옮김, x y 골반"""
        Y=np.zeros((len(s.N),6));W={'root':0.};PP={'root':np.zeros(2)}
        for i,n in enumerate(s.N):
            a=s.A[v][n];p=s.O[v][n].copy();pw=W[s.P[n]]
            if mix:a+=mix[1]*wr(s.A[mix[0]][n]-a);p=p*(1-mix[1])+s.O[mix[0]][n]*mix[1]
            if 'w_'+n in o:a=a+wr(float(np.ravel(o['w_'+n])[0])-s.d0[n]-pw-a)
            d=np.r_[np.atleast_1d(np.asarray(o.get(n,0.),float)),0,0][:3];q=np.r_[np.atleast_1d(np.asarray(o.get('p_'+n,0.),float)),0,0,0][:3]
            if n=='hips':q=q+[float(np.ravel(o.get('x',0.))[0]),float(np.ravel(o.get('y',0.))[0]),0]
            if n=='sk' and 'sk' not in o:d=d+[-.6*float(np.ravel(o.get('hips',0.))[0]),0,0]      # 옷자락은 골반이 기운 만큼을 덜 따라간다
            if 'q_'+n in o:p=R2(-RD(pw))@(np.asarray(o['q_'+n],float)-PP[s.P[n]])
            Y[i]=[a+d[0],d[1],d[2],p[0]+q[0],p[1]+q[1],q[2]];W[n]=pw+a+d[0];PP[n]=PP[s.P[n]]+R2(RD(pw))@Y[i,3:5]
        return Y
    def fk(s,Y):
        """한 순간의 세계 각도와 자리(평면)"""
        W={'root':0.};P={'root':np.zeros(2)}
        for i,n in enumerate(s.N):q=s.P[n];P[n]=P[q]+R2(RD(W[q]))@Y[i,3:5];W[n]=W[q]+Y[i,0]
        return W,P
    def ik(s,Y,H,hw,k,arm='b',sg=1.,keep=None):
        """팔 두 마디로 손(H 자리, hw 세계 각도)을 붙든다. k 몫만큼. keep 뼈는 세계 각도를 지킨다(손에 쥔 칼)"""
        a,f,h=TRI[arm];ia,jf,jh=s.ix[a],s.ix[f],s.ix[h];W,P=s.fk(Y);w8=W[keep] if keep else 0.;S=P[a];e1,e2=Y[jf,3:5],Y[jh,3:5];l1,l2=np.linalg.norm(e1),np.linalg.norm(e2);c1,c2=DG(math.atan2(e1[1],e1[0])),DG(math.atan2(e2[1],e2[0]));T=P[h]*(1-k)+np.asarray(H,float)*k;v=T-S;d=float(np.linalg.norm(v));m=(l1+l2)*.992;d9=d if d<.93*m else m-(m*.07)*math.exp(-(d-.93*m)/(m*.07));d9=max(d9,abs(l1-l2)+.03);phi=DG(math.atan2(v[1],v[0]));c=DG(math.acos(max(-1,min(1,(l1*l1+d9*d9-l2*l2)/(2*l1*d9)))));t1=phi+sg*c;E_=S+l1*np.array([C_(RD(t1)),S_(RD(t1))]);Hh=S+v/max(d,1e-6)*d9;t2=DG(math.atan2(Hh[1]-E_[1],Hh[0]-E_[0]));q=W[s.P[a]]
        w1=q+Y[ia,0]+min(1.,k)*wr(t1-c1-q-Y[ia,0]);w2=W[f]+min(1.,k)*wr(t2-c2-W[f]);w3=W[h]+k*wr(hw-W[h]);Y[ia,0]=w1-q;Y[jf,0]=w2-w1;Y[jh,0]=w3-w2
        if keep:Y[s.ix[keep],0]=w8-w3
        return Y
    def bake(s,dur,segs,keys,ex=None,win=None,cons=(),loop=False,fps=30,lag=1.,cut=(),meta=None):
        n=int(round(dur*fps))+1;t=np.arange(n)/fps
        T=[k[0] for k in keys];Y=[s.key(k[1],k[2],k[3] if len(k)>3 else None) for k in keys]
        for i in range(1,len(Y)):
            Y[i][:,0]-=360*np.round((Y[i][:,0]-Y[i-1][:,0])/360)
            for b,q in keys[i][2].get('turn',{}).items():
                for l in range(i,len(Y)):Y[l][s.ix[b],0]+=360*q
        Y=np.array(Y);Z=np.zeros((n,len(s.N),6))
        if len(T)==1:Z[:]=Y[0]
        else:
            w=np.array([win(x) if win else 0. for x in t])*lag
            for b,i in s.ix.items():Z[:,i]=mono(T,Y[:,i])(t-LAG.get(b,0.)*w)
        for i,x in enumerate(t):
            if ex:
                for b,q in ex(x).items():
                    if b=='x':Z[i,0,3]+=q
                    elif b=='y':Z[i,0,4]+=q
                    elif b[:2]=='p_':Z[i,s.ix[b[2:]],3:5]+=q
                    else:q=np.r_[np.atleast_1d(np.asarray(q,float)),0,0][:3];Z[i,s.ix[b],:3]+=q
            d9=s.O[[g[1] for g in segs if g[0]<=x+1e-6][-1]]      # 지금 보이는 원화보다 마디가 길어지지 않게(관절이 벌어지지 않는다)
            for b in LIMB:
                j9=s.ix[b];l0,l1=np.linalg.norm(d9[b]),np.linalg.norm(Z[i,j9,3:5])
                if l1>l0:Z[i,j9,3:5]*=l0/l1
            for c in cons:Z[i]=c(s,x,Z[i])
            for b in('orbC','orbD'):Z[i,s.ix[b]]=Z[i,s.ix['handL']]
        if loop:Z[-1]=Z[0]
        tr={}
        for b,i in s.ix.items():
            Q=[];pw=[s.fk(z)[0][s.P[b]] for z in Z] if b=='halo' else None      # 고리는 몸이 기울어도 늘 땅과 나란한 축으로 눕는다
            for l,r in enumerate(Z[:,i]):
                m=Rz(r[0])
                if r[1] or r[2]:m=Ry(r[1])@Rx(r[2])@m if pw is None else Rz(-pw[l])@Ry(r[1])@Rx(r[2])@Rz(pw[l])@m
                q=m2q(m);Q.append(-q if Q and q@Q[-1]<0 else q)
            p=Z[:,i,3:6].copy();r0=np.r_[(s.R.J[b]-s.R.J[s.P[b]])[:2],0];tr[b]=(p if b in WCH or np.abs(p-r0).max()>1e-4 else None,np.array(Q))      # 칼까지 이어지는 뼈는 자리도 늘 적는다(게임의 칼 자취 셈이 빠진 자리를 읽지 못한다)
        s.last=(t,Z);return (t,tr),dict(cut=list(cut),vis=[[round(g[0],3),s.VIS[g[1]],g[1]] for g in segs],**(meta or {}))
    def home(s,v):
        s.hm=getattr(s,'hm',{})
        if v not in s.hm:s.hm[v]=s.fk(s.key(v,{}))
        return s.hm[v]
    def sg(s,v,arm='b'):
        """그 원화에서 팔꿈치가 꺾인 쪽"""
        W,P=s.home(v);p,q,r=(P[n] for n in TRI[arm]);a=r-p;b=q-p;return 1. if a[0]*b[1]-a[1]*b[0]>0 else -1.
    def tip(s,x,g=1.):
        """그 순간 칼끝 자리"""
        t,Z=s.last;i=int(np.argmin(np.abs(t-x)));W,P=s.fk(Z[i]);a=RD(W['wpn']+s.d0['wpn']);return P['wpn']+1.505*g*np.array([C_(a),S_(a)])
TRI=dict(a=('armR','foreR','handR'),b=('armL','foreL','handL'),u=('uaR','ufR','uhR'),v=('uaL','ufL','uhL'),m=('maR','mfR','mhR'),n=('maL','mfL','mhL'))
# ---- 손을 붙드는 약속들: 차례로 셈한다
def orb(v,K,hold=.96,mid=None):
    """구슬 손: K (시각, 붙드는 몫, 옮김 x, y, 돌림) — 몸이 어떻게 흔들려도 구슬은 고요하다. 가운데 왼손은 hold 몫만큼 구슬 뒤를 받친다. mid 사이에는 가운데 왼손이 구슬을 넘겨받는다"""
    F=None if callable(K) else mono([k[0] for k in K],np.array([k[1:] for k in K],float));f=K if callable(K) else (lambda x:F([x])[0]);h=hold if callable(hold) else (lambda t:hold)
    def c(E,x,Y):
        w,dx,dy,rot=map(float,f(x));W0,P0=E.home(v);H=P0['handL']+[dx,dy];hw=W0['handL']+rot;r=P0['mhL']-P0['handL']
        if mid and mid[0]<=x<=mid[1]:return E.ik(Y,H+R2(RD(rot))@r,W0['mhL']+rot,1.,'n',E.sg(v,'n'))
        if w>1e-3:Y=E.ik(Y,H,hw,w,'b',E.sg(v))
        k=h(x)
        if k>1e-3:W1,P1=E.fk(Y);d=W1['handL']-W0['handL'];Y=E.ik(Y,P1['handL']+R2(RD(d))@r,W0['mhL']+d,k,'n',E.sg(v,'n'))
        return Y
    return c
def reach(arm,K,v,keep=None):
    """손을 정한 자리로: K (시각, 몫, x, y, 가리키는 쪽)"""
    f=mono([k[0] for k in K],np.array([k[1:] for k in K],float));h=TRI[arm][2]
    def c(E,x,Y):
        w,a,b,d=map(float,f([x])[0]);return E.ik(Y,(a,b),d-E.d0[h],w,arm,E.sg(v,arm),keep) if w>1e-3 else Y
    return c
def pin(arm,v,t0,t1=99.,k=lambda t:1.,off=lambda t:(0.,0.,0.),keep=None):
    """원화 v 의 자리에 손을 못 박는다(t0~t1)"""
    h=TRI[arm][2]
    def c(E,x,Y):
        if not t0<=x<=t1:return Y
        W0,P0=E.home(v);a,b,d=off(x);return E.ik(Y,P0[h]+[a,b],W0[h]+d,k(x),arm,E.sg(v,arm),keep)
    return c
def grip2(t0,t1,rel=None):
    """두 손으로 쥔 칼: 왼손을 칼자루의 제자리에 붙인다. rel 사이에 손을 놓고 구슬 밑으로 돌아간다"""
    def c(E,x,Y):
        if not t0<=x<=t1:return Y
        W0,P0=E.home('FD');q=R2(-RD(W0['wpn']))@(P0['handL']-P0['wpn']);W1,P1=E.fk(Y);H=P1['wpn']+R2(RD(W1['wpn']))@q;a=W1['wpn']+W0['handL']-W0['wpn'];sg=E.sg('FD')
        if rel:
            k=ramp(x,*rel)
            if k>0:W9,P9=E.home('F');b=a+wr(W9['handL']+E.d0['handL']-E.d0['handL']-a);H=H*(1-k)+(P9['handL']+[.02,-.03])*k+np.array([.02,-.10])*4*k*(1-k);a=a*(1-k)+b*k;sg=sg+(E.sg('F')-sg)*k
        return E.ik(Y,H,a,1.,'b',sg)
    return c
def tick(t,at,w=.05,T=None):
    d=t-at
    if T:d=(d+T/2)%T-T/2
    return 1/(1+math.exp(-(d+w*1.2)/(w*.22)))*(1/(1+math.exp((d-w*3.)/(w*.9))))      # 툭 꺾였다가 천천히 풀린다
def add(*D):
    o={}
    for d in D:
        for k,v in d.items():
            v=np.atleast_1d(np.asarray(v,float))
            if k in o:n=max(len(o[k]),len(v));x=np.zeros(n);x[:len(o[k])]+=o[k];x[:len(v)]+=v;o[k]=x
            else:o[k]=v.copy()
    for k in('x','y'):
        if k in o:o[k]=float(o[k][0])
    return o
def up2(r=0,l=None,f=1.4,h=1.8):
    """위의 두 팔: + 는 실을 당겨 내리는 쪽(보기와 무관하게 두 팔이 함께 내려온다)"""
    l=r if l is None else l;return dict(uaR=r,ufR=r*f,uhR=r*h,uaL=-l,ufL=-l*f,uhL=-l*h)
def mid2(r=0,l=None,f=1.1,h=1.3):l=r if l is None else l;return dict(maR=r,mfR=r*f,mhR=r*h,maL=-l,mfL=-l*f)
def mir(o):
    """뒤 원화: 오른팔이 화면 오른쪽에 있으니 좌우 팔의 도는 쪽을 바꾼다"""
    A=('ua','uf','uh','ma','mf','mh');return {k:(-v if k[:2] in A and k[-1] in 'RL' else v) for k,v in o.items()}
def ramp(t,a,b):return smooth((t-a)/max(b-a,1e-6))
def window(T,hold=.70,back=.92):
    """늦게 따라오는 몫: 처음과 끝, 그리고 치는 두 칸에서는 0"""
    return lambda t:ramp(t,0,.12)*(1-ramp(t,hold,hold+.12)*(1-ramp(t,back,back+.16)))*(1-ramp(t,T-.24,T-.02))
# ================= 서 있기: 위의 두 손이 실을 까딱이면, 한 박자 뒤에야 고개와 어깨가 툭 따라온다 =================
bd=lambda x=0,y=0,h=0,s=0,c=0,n=0,d=0:dict(x=x,y=y,hips=h,spine=s,chest=c,neck=n,head=d)
TI=5.2
def idle(E,v):
    B=v=='B';g=-1. if B else 1.;s=1. if v=='S' else .8
    def ex(t):
        a=PI2*t/TI;b=2*a;k1,k2=tick(t,1.05,.07,TI),tick(t,1.17,.07,TI);h1=tick(t,1.36,.24,TI);k3,k4=tick(t,3.62,.07,TI),tick(t,3.50,.07,TI);h2=tick(t,3.80,.26,TI)
        o=dict(x=.016*S_(a)*s,y=.020*S_(b)+.010*S_(a+.5),hips=.9*S_(a-.3)*s,spine=.8*S_(a-.7)*s,chest=(1.*S_(a-1.1)+.5*S_(b-1.6))*s-1.6*h1+1.2*h2,neck=.8*S_(a-1.5)*s,head=(1.3*S_(a-2.))*s+(-8.5*h1+7.*h2)*g,
            halo=np.array([1.2*S_(a-2.2)-2.*h1+1.6*h2,5*S_(a-1.)]),sk=-.9*S_(a-.9)*s,pdR=1.3*S_(b-1.4)+4.5*h1*g,pdL=-1.3*S_(b-1.6)+4.*h2*g,
            armR=1.2*S_(a-.9)+.6*S_(b-1.),foreR=1.6*S_(a-1.5)-3.*h1*g,handR=1.3*S_(a-2.1),wpn=1.1*S_(a-2.6)+.6*S_(b-2.)+2.*h1*g)
        A=add(up2(1.6*S_(a-.6)+7*k1,1.6*S_(a-1.)+7*k2),up2(7*k3,7*k4),mid2(2.*S_(a-1.6)-3.*h2,2.2*S_(a-2.1)-3.*h1));A['uhR']=A['uhR']+3*S_(b-2.4);A['uhL']=A['uhL']-3*S_(b-2.9);A['mhR']=A['mhR']+3*S_(b-3.3)
        return add(o,mir(A) if B else A)
    e0=ex(0.);f=lambda t:add(ex(t),{k:-1.*np.asarray(q) for k,q in e0.items()})      # 0 초에는 원화 자세 그대로
    return E.bake(TI,[(0,v)],[(0,v,{})],f,cons=[orb(v,lambda t:(.94,.006*(S_(PI2*t/TI-.8)-S_(-.8)),.010*(S_(PI2*t/TI*2-.6)-S_(-.6)),1.5*(S_(PI2*t/TI-1.5)-S_(-1.5))))],loop=True,fps=20,meta=dict(loop=True))
# ================= 걷기: 위의 두 손이 번갈아 실을 잡아당기고, 그때마다 몸이 한 뼘씩 딸려 온다 =================
TW,VW=1.16,1.10
def pull(p,q=.24):
    p=p%1.;return 1-2*smooth(p/q) if p<q else -1+2*smooth((p-q)/(1-q))
def walk(E,v):
    B=v=='B';S=v=='S';g=-1. if B else 1.
    def ex(t):
        p=t/TW;a=PI2*p;b=2*a;r,l=-pull(p),-pull(p+.5);r2,l2=-pull(p-.07),-pull(p+.43);r3,l3=-pull(p-.14),-pull(p+.36)
        A=dict(uaR=7*r,ufR=9*r2,uhR=13*r3,uaL=-7*l,ufL=-9*l2,uhL=-13*l3,maR=-3.5*l2,mfR=-4.5*l3,mhR=-5*S_(a-2.),maL=3.5*r2,mfL=4.5*r3)
        if S:o=dict(x=.022*S_(b-.9),y=.026*S_(b-.4),hips=-5.5+1.2*S_(b-.9),spine=-2.5+.9*S_(b-1.3),chest=-4.5+1.8*S_(b-1.7)+1.6*S_(a-.5),neck=3,head=7.5+2.*S_(b-2.4)-1.6*S_(a-1.),halo=np.array([2.5+1.6*S_(b-2.6),7.]),sk=np.array([1.5+2.2*S_(b-2.)]),pdR=3*S_(b-1.9),pdL=-3*S_(b-2.1),
            armR=-3+2.2*S_(a-1.2),foreR=-2+2.4*S_(a-1.8),handR=-1+1.4*S_(a-2.3),wpn=6+1.8*S_(a-2.8))
        else:o=add(dict(x=.070*S_(a-.4),y=.036*S_(b-.4)-.012,hips=4.2*S_(a-.5)*g*-1,spine=-2.6*S_(a-.8)*g*-1,chest=-4.4*S_(a-1.1)*g*-1,neck=1.4*S_(a-1.4),head=4.6*S_(a-1.9),halo=np.array([2.8*S_(a-2.2),7*S_(a-1.)]),sk=-4.*S_(a-1.3),pdR=3.6*S_(b-1.9),pdL=-3.6*S_(b-2.1),armR=2.8*S_(a-1.2),foreR=3.*S_(a-1.8),handR=1.8*S_(a-2.3),wpn=2.4*S_(a-2.8)),bow(.55+.35*S_(b-1.2)))
        return add(o,mir(A) if B else A)
    def ob(t):a=PI2*t/TW;return (.90,(.05 if S else .035*S_(a-.4)),(-.03 if S else 0.)+.010*S_(2*a-1.),(-4. if S else 0.)+2*S_(a-1.5))
    return E.bake(TW,[(0,v)],[(0,v,{})],ex,cons=[orb(v,ob)],loop=True,meta=dict(loop=True,speed=VW))
# ================= 두 공격이 같이 쓰는 떨림 =================
def alive(T,hold0=.36,hold1=.70,amp=1.,jolt=0.):
    """멈칫하는 동안의 잔떨림과, 친 뒤의 울림"""
    def ex(t):
        k=ramp(t,hold0-.08,hold0+.04)*(1-ramp(t,hold1-.02,hold1+.04))*amp;o=dict(wpn=.9*k*S_(t*41),head=.7*k*S_(t*33+1),halo=1.1*k*S_(t*29),handR=.8*k*S_(t*47+.5),uhR=2.2*k*S_(t*37),uhL=-2.2*k*S_(t*35+2),mhR=1.8*k*S_(t*31+1.))
        j=jolt*math.exp(-max(0,t-HIT-.03)*9)*(t>HIT+.03)
        if j>.01:q=S_((t-HIT-.03)*52);o=add(o,dict(y=.010*j*q,chest=1.4*j*q,head=-2.6*j*q,halo=3.2*j*q,pdR=-3*j*q,pdL=3*j*q,uhR=4*j*q,uhL=-4*j*q,mhR=5*j*q))
        return o
    return ex
M_=lambda *D:mir(add(*D))
bow=lambda k:dict(p_neck=(0,-.022*k),p_head=(0,-.045*k),p_halo=(0,-.03*k))      # 앞·뒤에서 본 숙임: 목과 머리가 가슴 쪽으로 가라앉는다
# ================= ① 치켜들었다가 옆으로 길게 베기: 위의 두 손이 먼저 실을 낚아채고, 칼은 손보다 늦게 돌아 나온다 =================
def atk1(E,v):
    T=1.72;m=dict(snap=.72,hit=HIT)
    if v=='S':
        K=[(0,'S',{}),(.13,'S',add(up2(13),mid2(6),bd(.03,-.05,-2,-2,-3,0,6),dict(armR=-6,foreR=-8,wpn=7,halo=-3))),
           (.25,'SP',add(up2(-6),mid2(-5),bd(-.06,.02,2,1,3,0,-3),dict(armR=26,foreR=58,handR=8,wpn=-32,halo=2))),
           (.36,'SP',add(up2(-15,f=.75,h=.35),mid2(-10),bd(-.12,.08,5,2,6,-2,-9),dict(armR=-3,foreR=-5,w_wpn=33,halo=5))),
           (.50,'SP',add(up2(-15,f=.75,h=.35),mid2(-11),bd(-.125,.09,5,2,6.5,-2,-9),dict(armR=-3,foreR=-6,w_wpn=35,halo=5))),
           (.555,'SP',add(up2(8),mid2(5),bd(-.125,.085,5,2,6,-2,-6),dict(armR=-3,foreR=-6,w_wpn=36,halo=4))),
           (.62,'SP',add(up2(-20,f=.75,h=.35),mid2(-15),bd(-.15,.12,6,3,9,-2,-13),dict(armR=-8,foreR=-9,w_wpn=62,halo=8))),
           (.72,'SP',add(up2(-21,f=.75,h=.35),mid2(-16),bd(-.155,.125,6,3,9.5,-2,-12),dict(armR=-9,foreR=-10,w_wpn=68,halo=8))),
           (.772,'SP',add(up2(18),mid2(11),bd(-.09,.07,2,0,2,0,2),dict(w_armR=140,w_foreR=70,w_handR=64,w_wpn=138,halo=0))),
           (.825,'SA',add(up2(24,4),mid2(16),bd(-.02,.02,-2,-1,0,0,3),dict(w_armR=24,w_foreR=24,w_handR=12,w_wpn=58,halo=-5))),
           (HIT,'SA',add(up2(20,-2),mid2(13),bd(-.03,-.10,-5,-3,-5,1,8),dict(armR=-8,foreR=-6,handR=-3,w_wpn=-20,halo=-8))),
           (.95,'SA',add(up2(10,-4),mid2(7),bd(.02,-.165,-8,-5,-8,1,12),dict(armR=-14,foreR=-12,handR=-6,w_wpn=-30,halo=-10))),
           (1.14,'SA',add(up2(3,-3),mid2(2),bd(.02,-.15,-7,-5,-7,0,10),dict(armR=-13,foreR=-11,handR=-5,w_wpn=-28,halo=-6))),
           (1.36,'S',add(up2(6),mid2(4),bd(.03,-.02,-3,-2,-4,0,4),dict(armR=20,foreR=16,handR=4,wpn=2,halo=-2))),
           (1.54,'S',add(up2(-5),mid2(-4),bd(-.012,.02,1,1,1.6,0,-3.5),dict(armR=-3,foreR=-5,handR=-2,wpn=-5,halo=2))),(T,'S',{})]
        return E.bake(T,[(0,'S'),(.205,'SP'),(.805,'SA'),(1.30,'S')],K,alive(T,jolt=.7),window(T),[orb('S',[(0,.94,0,0,0),(.13,.9,0,-.01,0),(.36,.9,-.05,.02,3),(.72,.9,-.06,.03,4),(HIT,.92,-.03,.10,2),(1.0,.9,-.02,.09,1),(1.36,.9,.03,0,-2),(T,.94,0,0,0)])],
            meta=dict(m,grow=dict(wpn=[[0,1],[.22,.92],[1.3,.92],[1.5,1],[T,1]])))
    if v=='F':
        K=[(0,'F',{}),(.13,'F',add(up2(13),mid2(6),bd(.01,-.05,1,0,-2,0,4),bow(.6),dict(armR=-6,foreR=-8,wpn=7,halo=-3))),
           (.25,'FP',add(up2(-6),mid2(-5),bd(0,.03,0,0,1,0,-3),dict(armR=22,foreR=46,handR=8,wpn=-26,halo=2))),
           (.36,'FP',add(up2(-15,f=.75,h=.35),mid2(-10),bd(.02,.09,-1,0,2,0,-7),bow(-.7),dict(armR=-3,foreR=-5,w_wpn=33,halo=5))),
           (.50,'FP',add(up2(-15,f=.75,h=.35),mid2(-11),bd(.022,.10,-1,0,2,0,-7),bow(-.8),dict(armR=-3,foreR=-6,w_wpn=35,halo=5))),
           (.555,'FP',add(up2(8),mid2(5),bd(.022,.095,-1,0,2,0,-5),bow(-.6),dict(armR=-3,foreR=-6,w_wpn=36,halo=4))),
           (.62,'FP',add(up2(-21,f=.75,h=.35),mid2(-15),bd(.03,.13,-1.5,0,3.5,0,-11),bow(-1.),dict(armR=-8,foreR=-9,w_wpn=62,halo=8))),
           (.72,'FP',add(up2(-22,f=.75,h=.35),mid2(-16),bd(.03,.135,-1.5,0,3.5,0,-10),bow(-1.),dict(armR=-9,foreR=-10,w_wpn=68,halo=8))),
           (.778,'FP',add(up2(18),mid2(11),bd(.0,.07,0,0,0,0,0),bow(.2),dict(w_armR=176,w_foreR=122,w_handR=112,w_wpn=112,halo=0))),
           (.825,'FA',add(up2(25,12),mid2(17),bd(-.02,-.02,0,0,2,0,2),bow(1.),dict(w_armR=-154,w_foreR=-178,w_handR=-168,w_wpn=166,halo=-4))),
           (HIT,'FA',add(up2(20,6),mid2(13),bd(-.02,-.09,0,0,2,0,5),bow(1.6),dict(armR=6,foreR=14,handR=20,w_wpn=-84,halo=-7))),
           (.95,'FA',add(up2(11,3),mid2(8),bd(-.02,-.115,1,0,4,0,8),bow(2.),dict(armR=12,foreR=26,handR=34,w_wpn=-52,halo=-9))),
           (1.14,'FA',add(up2(3),mid2(2),bd(-.02,-.095,1,0,3.5,0,6),bow(1.5),dict(armR=12,foreR=25,handR=33,w_wpn=-54,halo=-5))),
           (1.36,'F',add(up2(6),mid2(4),bd(-.01,-.02,0,0,1,0,2),bow(.4),dict(armR=-7,foreR=-12,handR=-4,wpn=-40,halo=-2))),
           (1.54,'F',add(up2(-5),mid2(-4),bd(.004,.02,0,0,-.6,0,-2),dict(armR=2,foreR=4,handR=2,wpn=6,halo=2))),(T,'F',{})]
        return E.bake(T,[(0,'F'),(.205,'FP'),(.805,'FA'),(1.27,'F')],K,alive(T,jolt=.7),window(T),[orb('F',[(0,.94,0,0,0),(.36,.9,0,.02,2),(.72,.9,0,.03,3),(HIT,.86,0,-.03,-3),(1.0,.84,0,-.04,-4),(1.36,.9,0,0,-1),(T,.94,0,0,0)])],
            meta=dict(m,grow=dict(wpn=[[0,1],[.22,.92],[.80,.92],[HIT,.86],[.95,.80],[1.14,.80],[1.30,.74],[1.48,.95],[1.6,1],[T,1]],head=[[0,1],[.36,.97],[.76,.97],[HIT,1.06],[1.14,1.06],[1.4,1],[T,1]])))
    K=[(0,'B',{}),(.13,'B',add(M_(up2(13),mid2(6)),bd(-.01,-.05,0,0,2,0,-4),bow(.6),dict(armR=6,foreR=8,wpn=-7,halo=3))),
       (.25,'BP',add(M_(up2(-6),mid2(-5)),bd(0,.03,0,0,-1,0,3),dict(armR=-22,foreR=-46,handR=-8,wpn=26,halo=-2))),
       (.36,'BP',add(M_(up2(-15,f=.75,h=.35),mid2(-10)),bd(-.02,.09,1,0,-2,0,7),bow(-.7),dict(armR=3,foreR=5,w_wpn=147,halo=-5))),
       (.50,'BP',add(M_(up2(-15,f=.75,h=.35),mid2(-11)),bd(-.022,.10,1,0,-2,0,7),bow(-.8),dict(armR=3,foreR=6,w_wpn=145,halo=-5))),
       (.555,'BP',add(M_(up2(8),mid2(5)),bd(-.022,.095,1,0,-2,0,5),bow(-.6),dict(armR=3,foreR=6,w_wpn=144,halo=-4))),
       (.62,'BP',add(M_(up2(-21,f=.75,h=.35),mid2(-15)),bd(-.03,.13,1.5,0,-3.5,0,11),bow(-1.),dict(armR=8,foreR=9,w_wpn=118,halo=-8))),
       (.72,'BP',add(M_(up2(-22,f=.75,h=.35),mid2(-16)),bd(-.03,.135,1.5,0,-3.5,0,10),bow(-1.),dict(armR=9,foreR=10,w_wpn=112,halo=-8))),
       (.79,'BX',add(M_(up2(14),mid2(9)),bd(.0,.07,0,0,0,0,0),bow(.4),dict(armR=0,foreR=4,w_wpn=72,halo=0))),
       (.832,'BA',add(M_(up2(24,12),mid2(16)),bd(.02,.0,0,0,-2,0,-2),bow(1.),dict(armR=34,foreR=16,w_wpn=40,halo=4))),
       (HIT,'BA',add(M_(up2(20,6),mid2(13)),bd(.03,-.06,0,0,-3,0,-4),bow(1.6),dict(armR=2,foreR=-2,w_wpn=18,halo=7))),
       (.95,'BA',add(M_(up2(11,3),mid2(8)),bd(.05,-.085,-1,0,-4,0,-7),bow(2.),dict(armR=-6,foreR=-10,handR=-4,w_wpn=-6,halo=9))),
       (1.14,'BA',add(M_(up2(3),mid2(2)),bd(.045,-.07,-1,0,-3.5,0,-5),bow(1.5),dict(armR=-5,foreR=-9,handR=-3,w_wpn=-4,halo=5))),
       (1.36,'B',add(M_(up2(6),mid2(4)),bd(.01,-.02,0,0,-1,0,-2),bow(.4),dict(armR=8,foreR=14,handR=4,wpn=16,halo=2))),
       (1.54,'B',add(M_(up2(-5),mid2(-4)),bd(-.004,.02,0,0,.6,0,2),dict(armR=-2,foreR=-4,handR=-2,wpn=-6,halo=-2))),(T,'B',{})]
    return E.bake(T,[(0,'B'),(.205,'BA'),(1.27,'B')],K,alive(T,jolt=.7),window(T),[orb('B',[(0,.94,0,0,0),(.36,.9,0,.02,-2),(.72,.9,0,.03,-3),(HIT,.86,0,-.02,3),(1.0,.84,0,-.03,4),(1.36,.9,0,0,1),(T,.94,0,0,0)])],
        meta=dict(m,grow=dict(head=[[0,1],[.36,1.03],[.76,1.03],[HIT,.95],[1.14,.95],[1.4,1],[T,1]])))
# ================= ② 두 손으로 구슬을 내밀어 겨누고, 온몸을 던져 땅까지 내려 찍기 =================
def atk2(E,v):
    T=2.02;m=dict(snap=.72,hit=HIT)
    if v=='S':
        K=[(0,'S',{}),(.14,'S',add(up2(-8),mid2(-6),bd(.03,-.05,-3,-2,-4,0,5),dict(armR=-8,foreR=-12,wpn=-6,halo=-3))),
           (.27,'SQ',add(up2(-3),mid2(-3),bd(-.05,.02,1,1,2,0,-2),dict(armR=8,foreR=26,wpn=-60,halo=2))),
           (.40,'SQ',add(up2(-10,f=.75,h=.35),mid2(6),bd(-.11,.08,4,2,6,-2,-9),dict(armR=-6,foreR=-6,wpn=4,halo=6))),
           (.52,'SQ',add(up2(-10,f=.75,h=.35),mid2(6),bd(-.115,.085,4,2,6,-2,-9),dict(armR=-6,foreR=-7,wpn=5,halo=6))),
           (.565,'SQ',add(up2(10),mid2(-6),bd(-.115,.08,4,2,5.5,-2,-6),dict(armR=-6,foreR=-7,wpn=6,halo=5))),
           (.63,'SQ',add(up2(-22,f=.75,h=.35),mid2(12),bd(-.14,.14,5,3,9,-3,-14),dict(armR=-13,foreR=-12,wpn=10,halo=9))),
           (.72,'SQ',add(up2(-23,f=.75,h=.35),mid2(12),bd(-.145,.15,5,3,9,-3,-13),dict(armR=-15,foreR=-14,wpn=11,halo=9))),
           (.775,'SQ',add(up2(12),mid2(4),bd(-.05,.13,0,-1,0,0,0),dict(w_armR=150,w_foreR=78,w_handR=70,w_wpn=146,halo=3))),
           (.825,'SD',add(up2(26,2),mid2(16),bd(.02,.02,-4,-3,-2,0,3),dict(w_armR=30,w_foreR=26,w_handR=10,w_wpn=60,halo=-4))),
           (HIT,'SD',add(up2(22,-10),mid2(15),bd(.03,-.19,-8,-6,-10,1,8),dict(armR=10,foreR=6,w_wpn=-43,halo=-10))),
           (.95,'SD',add(up2(24,-13),mid2(17),bd(.05,-.225,-10,-7,-12,1,10),dict(armR=12,foreR=7,w_wpn=-41,halo=-13))),
           (1.24,'SD',add(up2(10,-10),mid2(8),bd(.045,-.205,-9,-6,-10,1,8),dict(armR=10,foreR=7,w_wpn=-42,halo=-9))),
           (1.52,'S',add(up2(8),mid2(5),bd(.03,-.06,-4,-3,-5,0,4),dict(armR=14,foreR=12,handR=3,wpn=4,halo=-3))),
           (1.76,'S',add(up2(-5),mid2(-4),bd(-.014,.025,1.2,1,2,0,-4),dict(armR=-3,foreR=-5,handR=-2,wpn=-5,halo=2))),(T,'S',{})]
        return E.bake(T,[(0,'S'),(.21,'SQ'),(.805,'SD'),(1.45,'S')],K,alive(T,.40,.70,jolt=1.2),window(T,back=1.0),[orb('S',[(0,.94,0,0,0),(.14,.95,-.08,-.02,4),(.40,1,.15,.13,-6),(.72,1,.16,.15,-8),(HIT,1,.17,.05,-10),(1.24,1,.17,.02,-10),(1.52,.95,.08,0,-3),(1.76,.94,-.01,0,0),(T,.94,0,0,0)])],
            meta=dict(m,grow=dict(wpn=[[0,1],[.24,.92],[1.4,.92],[1.6,1],[T,1]],handL=[[0,1],[.16,1],[.40,1.10],[.74,1.12],[.9,1],[T,1]])))
    if v=='F':
        K=[(0,'F',{}),(.14,'F',add(up2(-8),mid2(-6),bd(0,-.05,0,0,-1,0,4),bow(.6),dict(armR=5,foreR=8,wpn=6,halo=-3))),
           (.27,'FA',add(up2(-3),mid2(-3),bd(.01,.03,0,0,1,0,-2),dict(w_armR=-150,w_foreR=-150,w_handR=-140,w_wpn=-178,halo=2))),
           (.40,'FA',add(up2(-10,f=.75,h=.35),mid2(6),bd(.03,.09,-1,0,-3,0,8),bow(-.4),dict(w_armR=-164,w_foreR=172,w_handR=178,w_wpn=142,halo=-5))),
           (.52,'FA',add(up2(-10,f=.75,h=.35),mid2(6),bd(.032,.095,-1,0,-3,0,8),bow(-.4),dict(w_armR=-164,w_foreR=171,w_handR=177,w_wpn=141,halo=-5))),
           (.565,'FA',add(up2(10),mid2(-6),bd(.032,.09,-1,0,-3,0,6),bow(-.3),dict(w_armR=-164,w_foreR=171,w_handR=177,w_wpn=141,halo=-5))),
           (.63,'FA',add(up2(-22,f=.75,h=.35),mid2(12),bd(.05,.14,-2,0,-5,0,12),bow(-.8),dict(w_armR=-170,w_foreR=162,w_handR=168,w_wpn=132,halo=-8))),
           (.72,'FA',add(up2(-23,f=.75,h=.35),mid2(12),bd(.05,.15,-2,0,-5,0,12),bow(-.8),dict(w_armR=-172,w_foreR=160,w_handR=166,w_wpn=130,halo=-8))),
           (.782,'FA',add(up2(10),mid2(5),bd(.02,.13,0,0,0,0,2),bow(.2),dict(w_armR=172,w_foreR=112,w_handR=108,w_wpn=112,halo=0))),
           (.825,'FD',add(up2(26,12),mid2(16),bd(-.01,.0,0,0,1,0,2),bow(1.),dict(w_armR=-126,w_foreR=-116,w_handR=-108,w_wpn=172,halo=4))),
           (HIT,'FD',add(up2(22,4),mid2(15),bd(-.02,-.18,0,0,2,0,5),bow(2.),dict(wpn=-4,halo=8))),
           (.95,'FD',add(up2(24,2),mid2(17),bd(-.03,-.215,1,0,3,0,8),bow(2.4),dict(wpn=-8,halo=11))),
           (1.24,'FD',add(up2(10,0),mid2(8),bd(-.03,-.195,1,0,2.5,0,6),bow(2.),dict(wpn=-7,halo=7))),
           (1.52,'F',add(up2(8),mid2(5),bd(-.01,-.05,0,0,1,0,2),bow(.4),dict(armR=-5,foreR=-10,handR=-4,wpn=-26,halo=2))),
           (1.76,'F',add(up2(-5),mid2(-4),bd(.004,.025,0,0,-.6,0,-2),dict(armR=2,foreR=4,handR=2,wpn=6,halo=-2))),(T,'F',{})]
        o=[(0,.94,0,0,0),(.14,.95,-.03,-.05,2),(.40,1,-.12,.16,4),(.72,1,-.14,.19,5),(.80,1,.02,.05,0),(HIT,1,.045,-.02,-2),(1.24,1,.045,-.03,-2),(1.42,1,.02,-.01,0),(1.76,.94,0,0,0),(T,.94,0,0,0)]
        return E.bake(T,[(0,'F'),(.21,'FA'),(.805,'FD'),(1.42,'F')],K,alive(T,.40,.70,jolt=1.2),window(T,back=1.0),[orb('F',o,mid=(.805,1.42)),grip2(.805,1.42,(1.22,1.40))],cut=[42],
            meta=dict(m,grow=dict(handL=[[0,1],[.14,.96],[.40,1.22],[.72,1.28],[.86,1.],[T,1]],wpn=[[0,1],[.22,.92],[1.24,.92],[1.42,.74],[1.60,.95],[1.7,1],[T,1]],head=[[0,1],[.36,.97],[.76,.97],[HIT,1.07],[1.24,1.07],[1.5,1],[T,1]])))
    K=[(0,'B',{}),(.14,'B',add(M_(up2(-8),mid2(-6)),bd(0,-.05,0,0,1,0,-4),bow(.6),dict(armR=-5,foreR=-8,wpn=-6,halo=3))),
       (.27,'BA',add(M_(up2(-3),mid2(-3)),bd(-.01,.03,0,0,-1,0,2),dict(w_armR=-50,w_foreR=-40,w_handR=-40,w_wpn=-10,halo=-2))),
       (.40,'BA',add(M_(up2(-10,f=.75,h=.35),mid2(6)),bd(-.03,.09,1,0,3,0,-8),bow(-.4),dict(w_armR=-30,w_foreR=-4,w_handR=-8,w_wpn=30,halo=5))),
       (.52,'BA',add(M_(up2(-10,f=.75,h=.35),mid2(6)),bd(-.032,.095,1,0,3,0,-8),bow(-.4),dict(w_armR=-30,w_foreR=-3,w_handR=-7,w_wpn=31,halo=5))),
       (.565,'BA',add(M_(up2(10),mid2(-6)),bd(-.032,.09,1,0,3,0,-6),bow(-.3),dict(w_armR=-30,w_foreR=-3,w_handR=-7,w_wpn=31,halo=5))),
       (.63,'BA',add(M_(up2(-22,f=.75,h=.35),mid2(12)),bd(-.05,.14,2,0,5,0,-12),bow(-.8),dict(w_armR=-22,w_foreR=8,w_handR=2,w_wpn=42,halo=8))),
       (.72,'BA',add(M_(up2(-23,f=.75,h=.35),mid2(12)),bd(-.05,.15,2,0,5,0,-12),bow(-.8),dict(w_armR=-20,w_foreR=10,w_handR=4,w_wpn=44,halo=8))),
       (.785,'BX',add(M_(up2(12),mid2(5)),bd(-.01,.15,0,0,0,0,-2),bow(.2),dict(w_armR=22,w_foreR=72,w_handR=70,w_wpn=96,halo=0))),
       (.832,'BA',add(M_(up2(26,12),mid2(16)),bd(.02,.0,0,0,-3,0,-2),bow(1.),dict(armR=30,foreR=14,w_wpn=42,halo=-5))),
       (HIT,'BA',add(M_(up2(22,4),mid2(15)),bd(.03,-.18,-2,0,-5,0,-6),bow(2.2),dict(armR=-2,foreR=-8,w_wpn=-32,halo=-9))),
       (.95,'BA',add(M_(up2(24,2),mid2(17)),bd(.04,-.215,-3,0,-6,0,-9),bow(2.6),dict(armR=-4,foreR=-11,handR=-4,w_wpn=-38,halo=-12))),
       (1.24,'BA',add(M_(up2(10,0),mid2(8)),bd(.04,-.195,-3,0,-5,0,-7),bow(2.2),dict(armR=-3,foreR=-10,handR=-4,w_wpn=-36,halo=-7))),
       (1.52,'B',add(M_(up2(8),mid2(5)),bd(.01,-.05,0,0,-1,0,-2),bow(.4),dict(armR=8,foreR=12,handR=4,wpn=14,halo=-2))),
       (1.76,'B',add(M_(up2(-5),mid2(-4)),bd(-.004,.025,0,0,.6,0,2),dict(armR=-2,foreR=-4,handR=-2,wpn=-6,halo=2))),(T,'B',{})]
    return E.bake(T,[(0,'B'),(.21,'BA'),(1.42,'B')],K,alive(T,.40,.70,jolt=1.2),window(T,back=1.0),[orb('B',[(0,.94,0,0,0),(.14,.95,.03,-.04,-2),(.40,1,.02,.30,-8),(.72,1,.02,.34,-10),(HIT,1,-.02,.10,-4),(1.24,1,-.02,.04,-3),(1.52,.95,0,0,-1),(T,.94,0,0,0)])],
        meta=dict(m,grow=dict(head=[[0,1],[.36,1.03],[.76,1.03],[HIT,.94],[1.24,.94],[1.5,1],[T,1]],handL=[[0,1],[.16,1],[.40,.92],[.74,.92],[.9,1],[T,1]])))
# ================= ③ 시전: 칼을 세워 기사의 예를 흉내 내다가, 활짝 펴며 솟아오르고 구슬을 치켜든다 =================
def cast(E,v):
    T=2.30;B=v=='B';S=v=='S';g=-1. if B else 1.;M=(lambda *D:mir(add(*D))) if B else add
    sw=lambda a:(180-a if B else a)
    bx=lambda x=0,y=0,h=0,s=0,c=0,n=0,d=0:bd(x*g,y,h*g,s*g,c*g,n*g,d*g)
    side=lambda ur,fr,hr,ul,fl,hl,mr,nr,ml,nl:{('w_'+n):sw(a) for n,a in zip(('uaR','ufR','uhR','uaL','ufL','uhL','maR','mfR','maL','mfL'),(ur,fr,hr,ul,fl,hl,mr,nr,ml,nl))}
    K=[(0,v,{}),(.14,v,add(M(up2(-9),mid2(-7)),bx(0,.03,1,1,2,0,-4),dict(armR=-4*g,foreR=-4*g,wpn=-4*g,halo=2*g))),
       (.40,v,add(M(up2(26,f=1.7,h=1.1),mid2(30,f=.9,h=.8)),bx(.0,-.07,-2,-3,-5,-2,-9),dict(w_wpn=sw(97),halo=-6*g))),
       (.62,v,add(M(up2(29,f=1.7,h=1.1),mid2(33,f=.9,h=.8)),bx(.0,-.085,-2,-3,-6,-2,-11),dict(w_wpn=sw(97),halo=-8*g))),
       (.89,v,add(M(up2(35,f=1.7,h=1.2),mid2(38,f=.9,h=.8)),bx(.0,-.115,-3,-4,-8,-3,-14),dict(w_wpn=sw(97),halo=-10*g))),
       (REL,v,add(side(150,134,136,30,46,44,184,176,-6,4),bx(.0,.18,2,2,5,1,6),dict(w_armR=sw(-146),w_foreR=sw(-142),w_wpn=sw(-168),halo=6*g))),
       (1.12,v,add(side(156,138,140,24,42,40,196,184,-14,-3),bx(-.01,.315,3,3,7,2,10),dict(w_armR=sw(-150),w_foreR=sw(-144),w_wpn=sw(-148),halo=9*g))),
       (1.44,v,add(side(154,138,138,26,42,42,193,183,-12,-2),bx(-.01,.285,2,2,6,1,7),dict(w_armR=sw(-148),w_foreR=sw(-143),w_wpn=sw(-146),halo=6*g))),
       (1.80,v,add(M(up2(9),mid2(6)),bx(.0,.02,-1,-1,-2,0,-3),dict(armR=6*g,foreR=8*g,wpn=6*g,halo=-3*g))),
       (2.04,v,add(M(up2(-3),mid2(-3)),bx(.0,.015,.6,.5,1,0,1.6),dict(armR=-2*g,foreR=-3*g,wpn=-4*g,halo=1*g))),(T,v,{})]
    if B:
        for q in K[5:8]:q[2]['mhL']=58.
    def ex(t):
        k=ramp(t,.40,.62)*(1-ramp(t,.90,.96));r=ramp(t,REL,REL+.06)*(1-ramp(t,1.36,1.62));o=dict(x=.0035*k*S_(t*71),head=1.*k*S_(t*57),halo=1.6*k*S_(t*49),wpn=.8*k*S_(t*63)+.9*r*S_(t*39))
        return add(o,{n:(2.4*k*S_(t*61+p)+3.*r*S_(t*19+p)) for n,p in(('uhR',0.),('uhL',1.7),('mhR',2.9),('ufR',5.),('ufL',.8))})
    O=[(t,w,x*g,y,r*g) for t,w,x,y,r in [(0,.94,0,0,0),(.14,.95,.03,.02,0),(.40,1,-.17,.13,12),(.62,1,-.15,.13,14),(.89,1,-.10,.12,16),(REL,1,-.10,.92,40),(1.12,1,-.13,1.21,50),(1.44,1,-.12,1.17,48),(1.80,.96,.01,.04,4),(T,.94,0,0,0)]]
    R=[(t,w,x*g,y,sw(d)) for t,w,x,y,d in [(0,0,-.30,1.70,-6),(.14,0,-.30,1.70,-6),(.40,1,-.30,1.66,4),(.89,1,-.29,1.63,6),(REL,0,-.5,1.7,-20),(T,0,-.5,1.7,-20)]]
    hd=lambda t:1.-ramp(t,.88,REL)*(1-ramp(t,1.50,1.80))
    return E.bake(T,[(0,v)],K,ex,lambda t:ramp(t,0,.12)*(1-ramp(t,.86,.94)*(1-ramp(t,1.1,1.3)))*(1-ramp(t,T-.24,T-.02)),[reach('a',R,v,'wpn'),orb(v,O,hold=hd)],meta=dict(snap=.90,hit=REL,grow=dict(halo=[[0,1],[.20,1.02],[.62,.86],[.90,.80],[REL,1.16],[1.12,1.24],[1.46,1.18],[1.90,1.],[T,1]],handL=[[0,1],[.4,.96],[.9,.94],[REL,1.14],[1.12,1.2],[1.46,1.16],[1.9,1],[T,1]],wpn=[[0,1],[.4,.94],[.9,.94],[1.0,.92],[1.5,.92],[1.8,1],[T,1]])))
# ================= 맞음: 실이 한꺼번에 느슨해져 몸이 접혔다가, 구슬 손만 그대로 =================
def hit(E,v):
    B=v=='B';S=v=='S';g=-1. if B else 1.;k=1. if S else .65;M=(lambda *D:mir(add(*D))) if B else add;b=lambda x=0,y=0,h=0,s=0,c=0,n=0,d=0:bd(x*k*g,y,h*k*g,s*k*g,c*k*g,n*k*g,d*k*g)
    K=[(0,v,{}),(.05,v,add(M(up2(26,20),mid2(22,18)),b(-.11,-.03,7,5,12,3,24),dict(armR=-14*g,foreR=-16*g,handR=-6*g,wpn=16*g,halo=12*g,pdR=9*g,pdL=-9*g,sk=-9*k*g))),
       (.16,v,add(M(up2(-9,-14),mid2(-10,-12)),b(-.105,-.05,4,2,4,-2,-11),dict(armR=-6*g,foreR=8*g,handR=4*g,wpn=-9*g,halo=-9*g,pdR=-6*g,pdL=5*g,sk=6*k*g))),
       (.30,v,add(M(up2(8,5),mid2(6,5)),b(-.05,.02,-2,-1,-3,1,7),dict(armR=4*g,foreR=-4*g,wpn=5*g,halo=4*g,pdR=2*g))),
       (.44,v,add(M(up2(-3),mid2(-3)),b(-.015,.012,-.8,-.5,-1,0,-3),dict(armR=1.5*g,foreR=2*g,wpn=-2*g,halo=-1.5*g))),(.62,v,{})]
    return E.bake(.62,[(0,v)],K,None,None,[orb(v,[(0,.94,0,0,0),(.05,.92,-.01*g,0,0),(.16,.90,-.02*g,-.01,0),(.62,.94,0,0,0)])])
# ================= 쓰러짐: 실이 하나씩 끊긴다 — 후광이 기울어 떨어지고, 무릎이 꺾이고, 팔꿈치가 풀리며 옷자락 위로 엎어진다 =================
def death(E,v):
    T=2.9;B=v=='B';S=v=='S';g=-1. if B else 1.;k=1. if S else .6;M=(lambda *D:mir(add(*D))) if B else add;b=lambda x=0,y=0,h=0,s=0,c=0,n=0,d=0:bd(x*k*g,y,h*k*g,s*k*g,c*k*g,n*k*g,d*k*g)
    t0,t1=.68,.93
    h9=lambda x,y,w,yaw=0,a=0:dict(q_halo=(x,y),w_halo=90+a,halo=(0,yaw,w))      # 떨어지는 고리: 세계 자리, 눕힌 만큼(-90 이면 바닥에 납작), 도는 만큼
    fl=lambda *a:{'w_'+n:(180-q if B else q) for n,q in zip(('uaR','ufR','uhR','uaL','ufL','uhL','maR','mfR','mhR','maL','mfL'),a)}
    K=[(0,v,{}),(.06,v,add(M(up2(24,20),mid2(20,17)),b(-.10,-.02,8,5,13,3,24),dict(armR=-14*g,foreR=-14*g,wpn=14*g,halo=13*g,sk=-8*k*g))),
       (.22,v,add(M(up2(-24,-6),mid2(-8,-14)),b(-.11,.055,5,3,6,-3,-12),dict(armR=-8*g,foreR=6*g,wpn=-10*g,halo=-8*g))),
       (.36,v,add(M(up2(-20,34),mid2(-12,8)),b(-.10,.07,6,3,8,2,13),dict(armR=-10*g,foreR=-8*g,wpn=6*g,halo=(10*g,0,-8)))),
       (.50,v,add(M(up2(38,58),mid2(24,30)),b(-.05,.03,1,0,-1,-4,-14),dict(armR=0,foreR=0,wpn=-6*g,halo=(16*g,0,-20),p_halo=(-.03,-.05)))),
       (.60,v,add(fl(-128,-134,-150,-46,-40,-50,-128,-124,-130,-62,-66),b(.0,-.10,-3,-3,-9,-6,-17),dict(armR=6*g,foreR=8*g,wpn=8*g),h9(-.11*g,1.88,-32,0,22*g))),
       (.667,v,add(fl(-152,-172,178,-40,-4,0,-142,-128,-126,-56,-52),b(.02,-.27,0,-1,-4,-3,-8),dict(armR=4*g,foreR=4*g,wpn=10*g),h9(-.18*g,1.66,-42,4,28*g))),
       (.70,'K0',dict(h9(-.21,1.52,-46,6,31),x=.02,y=.26,hips=3,spine=3,chest=8,neck=4,head=3,armR=-2,foreR=-2,uaR=-2,ufR=4,uaL=-2,maR=-2,maL=2,w_wpn=-23)),
       (.77,'K0',dict(h9(-.29,1.20,-54,10,37),x=-.01,y=.01,hips=2,spine=3,chest=9,neck=5,head=10,armR=-6,foreR=-8,uaR=-18,ufR=-24,uaL=14,maR=-15,maL=8,w_wpn=-20)),
       (.85,'K0',dict(h9(-.38,.82,-64,14,44),x=.0,y=.02,hips=-2,spine=-2,chest=-3,neck=-5,head=-6,uaR=4,ufR=6,maR=4,w_wpn=-23)),
       (.90,'K0',dict(h9(-.42,.58,-71,17,50),x=.0,y=-.05,hips=-4,spine=-5,chest=-11,neck=-12,head=0,uaR=14,ufR=20,uhR=10,maR=14,uaL=-6,w_wpn=-25))]
    # 여섯 손이 바닥을 짚고 버티다가, 팔꿈치가 풀려 몸이 엎어진다. 후광은 떨어진 접시처럼 흔들리다 눕는다
    K+=[(.9333,'K',dict(h9(-.44,.46,-77,18,53),**bd(-.01,.19,2,2,9,2,-6),w_wpn=-21,w_armR=-165,w_foreR=-62,w_handR=-86,w_uaR=-166,w_ufR=-172,w_uhR=-178,w_maR=-158,w_mfR=-140,w_mhR=-143,w_uaL=-62,w_ufL=-20,w_uhL=-24,w_armL=-84,w_foreL=-46,w_handL=4)),
        (1.00,'K',dict(h9(-.47,.24,-92,20,58),**bd(0,0,0,0,3,5,7),w_wpn=-9)),(1.10,'K',dict(h9(-.48,.33,-68,-16,64),**bd(.0,.035,1,1,5,5,12),w_wpn=-7)),(1.22,'K',dict(h9(-.49,.21,-96,-30,70),**bd(0,.03,1,1,5,4,4),w_wpn=-9)),(1.33,'K',dict(h9(-.53,.26,-75,22,74),**bd(0,.034,1,1,6,5,9),w_wpn=-8)),
        (1.43,'K',dict(h9(-.53,.20,-93,30,77),**bd(0,.034,1,1,6,5,8),w_wpn=-8)),(1.52,'K',dict(h9(-.53,.23,-80,-10,79),**bd(.01,.0,-2,-2,-4,-3,-2),w_wpn=-9)),(1.66,'K',dict(h9(-.53,.22,-82,-16,80),**bd(.03,-.12,-4,-5,-19,-14,-6),p_sk=(0,0.120),w_wpn=-8)),(1.76,'K',dict(h9(-.53,.24,-73,4,81),**bd(.03,-.105,-3,-4,-16,-9,2),p_sk=(0,0.105),w_wpn=-9)),
        (1.88,'K',dict(h9(-.53,.23,-76,0,81),**bd(.03,-.125,-4,-5,-19,-14,-6),p_sk=(0,0.125),w_wpn=-9)),(2.3,'K',dict(h9(-.53,.23,-76,0,81),**bd(.03,-.13,-4,-5,-20,-15,-8),p_sk=(0,0.130),w_wpn=-9)),(T,'K',dict(h9(-.53,.23,-76,0,81),**bd(.03,-.13,-4,-5,-20,-15,-8),p_sk=(0,0.130),w_wpn=-9))]
    if B:      # 뒤에서는 힘 풀린 칼끝이 툭 떨어져 아래로 돌아 나온다(쓰러진 원화의 칼 쪽으로 이어진다)
        for i,q in ((4,-52),(5,-88),(6,-128)):K[i][2].pop('wpn',None);K[i][2]['w_wpn']=q
    k0,k1='K0','K'
    if B:      # 거울에 비친 자세
        def mk(o):return {n:((-a[0],a[1]) if n[:2] in('q_','p_') else 180-a if n[:2]=='w_' else (-a[0],-a[1],a[2]) if n=='halo' else a if n=='y' else -a) for n,a in o.items()}
        K=[(t,q+'b',mk(o)) if q[0]=='K' else (t,q,o) for t,q,o in K];k0,k1='K0b','Kb'
    tw=lambda t:tick(t,2.02,.09);k9=lambda t:ramp(t,t1,1.0)      # tw: 마지막 실 한 가닥이 손을 까딱 당긴다
    U=[(t1,0,-.25,.56,-98),(1.0,1,-.26,.50,-104),(1.5,1,-.26,.52,-100),(1.66,1,-.27,.43,-136),(T,1,-.27,.41,-140)]
    G=[(t1,0,-.40,.55,-140),(1.0,1,-.40,.42,-150),(1.5,1,-.40,.44,-146),(1.66,1,-.38,.30,-164),(T,1,-.38,.29,-166)]
    V9=[(t1,0,.77,.57,-16),(1.0,1,.80,.42,-30),(1.5,1,.80,.44,-26),(1.66,1,.80,.22,-34),(T,1,.80,.21,-32)]
    if B:U,G,V9=([(t,w,-x,y,180-d) for t,w,x,y,d in L] for L in(U,G,V9))
    def last(E,x,Y):
        k=tw(x)*g
        if abs(k)>1e-3:Y[E.ix['ufR'],0]-=14*k;Y[E.ix['uhR'],0]-=46*k
        return Y
    P=[pin('a',k1,t1,k=k9,keep='wpn'),pin('b',k1,t1,k=k9),reach('u',U,k1),reach('m',G,k1),reach('v',V9,k1),last]
    return E.bake(T,[(0,v),(t0,k0),(t1,k1)],K,None,lambda t:ramp(t,0,.1)*(1-ramp(t,.56,.66)),[orb(v,[(0,.94,0,0,0),(.22,.9,0,.02,0),(.40,.8,0,.02,4*g),(.58,0,0,0,0),(T,0,0,0,0)],hold=lambda t:1-ramp(t,.36,.56))]+P,cut=[20,27],meta=dict(grow=dict(wpn=[[0,1],[.48,1],[.60,.76],[.66,.74],[.74,.96],[.84,1],[T,1]])) if B else None)
def glow(C):
    """구슬만 스스로 은은히 붉게 빛난다: 구슬 손 조각에서 붉은 자리의 꼭짓점에만 빛 몫을 적는다"""
    M=C.M;UV=np.concatenate(M.UV);A=cv2.GaussianBlur(C.at.im[...,:3].astype(np.float32),(0,0),3.);H,W=A.shape[:2]
    for tag,i0,i1 in M.tag:
        if tag=='halo':M.GLOW[i0:i1]=.5
        if tag[:6]!='handL_':continue
        q=UV[i0:i1];c=A[np.clip((q[:,1]*H).astype(int),0,H-1),np.clip((q[:,0]*W).astype(int),0,W-1)];M.GLOW[i0:i1]=.42*np.clip((c[:,0]-c[:,1]*1.0-55)/60,0,1)
def all_clips(K,VIS):
    E=Eng(K);E.VIS=VIS
    for v,d in WIDE.items():
        for b,a in d.items():E.A[v][b]+=a
    out={};meta={};glow(K.C)
    for v in 'SFB':
        for n,f in dict(idle=idle,walk=walk,atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            c,x=f(E,v);out[n+v]=c;meta[n+v]=x
            if v=='B':q=x.setdefault('grow',{});q['wpn']=[[t,round(a*.84,3)] for t,a in q.get('wpn',[[0,1.],[.70,1.],[.80,1.08],[1.10,1.08],[1.45,1.],[9,1.]] if n[:3]=='atk' else [[0,1.],[9,1.]])]
            if n[:3]=='atk':x.setdefault('grow',{})['halo']=[[0,1.],[.16,.98],[.40,1.05],[.56,1.04],[.72,1.085],[.80,1.06],[HIT,.97],[1.0,.985],[1.4,1.],[9,1.]]      # 힘을 모으는 동안 고리가 부풀었다가 치는 순간 오므라든다
            q=x.setdefault('grow',{});q['uaR']=q['uaL']=[[0,BIG],[.05,BIG],[.40,1.],[9,1.]] if n=='death' else [[0,BIG],[9,BIG]]
            q['orbC']=q['orbD']=[[0,.001],[9,.001]]      # 금 간 구슬은 늘 접어 둔다
            if n=='death':h=q.get('handL',[[0,1.],[9,1.]]);w=lambda t:float(np.interp(t,[a[0] for a in h],[a[1] for a in h]));t9=x['vis'][1][0];q['handL']=[[0,1.],[CRK,1.],[CRK+1e-4,.001],[t9-1e-4,.001],[t9,1.],[9,1.]];q['orbD' if v=='B' else 'orbC']=[[0,.001],[CRK,.001],[CRK+1e-4,1.],[t9-1e-4,1.],[t9,.001],[9,.001]]      # 금 간 구슬은 원화가 바뀌는 바로 그때까지
            if n[:3]=='atk':print(n+v,'칼끝',*[f'{q}:{E.tip(q,.92)[0]:.2f},{E.tip(q,.92)[1]:.2f}' for q in(.70,.77,.80,.83,.86,.95,1.2)])
    return out,meta
def build(B):
    C=B.C;H=dict(w=6.4,c=2.2,g=0,wind=.25,gm=.2,max=48,up=1.,taper=1.);SK=lambda **k:dict(dict(w=8.6,c=4.4,g=0,wind=.9,gm=.25,max=18,up=.7,taper=.93,fl=.015),**k);TS=dict(w=11.,c=2.6,g=0,wind=.12,gm=.3,max=16,up=.55,fl=.0)
    CH=[('c0',SK()),('c1',SK()),('c2',SK()),('c3',SK()),('cUR',H),('cMR',H),('cUL',H),('cOL',H),('cML',H),('tR',TS),('tC',TS),('tL',TS)]+[(n,dict(w=15.,c=4.5,g=0,wind=.08,gm=.2,max=20,up=1.,taper=1.)) for n in('aUR','aMR','aUL','aML')]
    import re;ch=[dict(b=C.pc[n],**q) for n,q in CH]
    X=dict(rings=[dict(c=[0,1,2,3],k=.4,max=1.3,min=.5,open=1)],card=dict(rest={v:C.rests(v,ch) for v in B.VIS},keep='^(hips|spine|chest)',aim=.30,wind=dict(idle=.6,walk=1.15,death=.15,burst=1.7),spin=dict(b='halo',v=.16,atk1=1.6,atk2=1.2,cast=3.4),grow=['halo','handL','wpn','head','orbC','orbD','uaR','uaL']))
    import master as MA
    # 게임이 읽는 덧붙임: 뜬 몸의 바닥 그늘, 때마다 튀는 조각(0·1 옷자락, 2·3 구슬, 4 고리), 공격에 맞춰 밝아지는 구슬과 고리, 치는 순간의 칼 자취(원화의 초승달 붓자국)
    t9=C.R.T['wpn']-C.R.J['wpn'];t9=t9/np.linalg.norm(t9)*(1933-MA.GRIP[0])/MA.PXW*.905;A,O_,H_=[0,1],[2,3],[4]
    X.update(hover=dict(r=.42,a=.34,y=1.345),suns=dict(uv=[0,0,0,0],clips={}),
        shed=dict(atk1=[[.86,3,['c02','c12','c32'],1,.8,A]],atk2=[[.87,5,['c02','c12','c22','c32'],0,1.1,A]],cast=[[.99,5,['c02','c12','c32'],0,1.2,A]],hit=[[.03,3,['c12','c32'],-1,.7,A]],
            death=[[.05,3,['c12','c32'],-1,.7,A],[CRK,7,['orbC'],1,.55,O_],[.68,4,['handL'],1,.4,O_],[.95,3,['halo'],0,.7,H_],[.97,4,['c12','c32'],0,.8,A]]),
        blade=dict(b='wpn',p=[0,0,.085],q=[round(float(t9[0]),4),round(float(t9[1]),4),.085],window=.068,cap=.52,only=1,soft=dict(cast=.75,hit=.001,walk=.001,idle=.001,death=.001),head=[1.38,1.34,1.30],tail=[1.10,1.14,1.20],strands=[dict(uv=[round(float(x),5) for x in (*C.at.uv('arc_M',0.,0.),*C.at.uv('arc_M',1.,1.))],v=[round(x,3) for x in MA.ARV],len=1,a=1.)]))
    class MO:pass
    MO=MO();MO.all_clips=all_clips;B.save(MO,CH,X,kick=[('spine',-.5,11,.34),('chest',-.8,12,.32),('head',-1.1,10,.26),('halo',-1.4,8,.18)],reach=['wpn'])
