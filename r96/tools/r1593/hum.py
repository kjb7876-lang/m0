"""걷는 사람꼴 카드 인형의 공통 동작 틀. 발은 늘 땅에 붙여 두고(뼈 두 마디 풀이) 몸을 옮긴다: 몸이 숙이거나 주저앉으면 무릎이 저절로 굽는다.
조종값에 더해 쓰는 말: footR/footL=(dx, dy, 발 돌림[, 앞으로 내민 거리 z]), pinR/pinL=(무게, dx, dy) 손목을 땅에 박기"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1592','../r1590')]
from paths93 import OUT,ART,HERE
from cmo import *
S_,C_=math.sin,math.cos;PI2=2*math.pi;deg=math.degrees;rad=math.radians
def add(a,b):
    o={k:np.atleast_1d(np.asarray(v,float)).copy() for k,v in a.items()}
    for k,v in b.items():
        v=np.atleast_1d(np.asarray(v,float))
        if k in o:n=max(len(o[k]),len(v));x=np.zeros(n);x[:len(o[k])]+=o[k];x[:len(v)]+=v;o[k]=x
        else:o[k]=v.copy()
    return o
def zang(M):return math.atan2(M[1,0],M[0,0])
def two(H,A,l1,l2,sg):
    """뼈 두 마디: 뿌리 H, 끝 A → (첫 마디 방향, 둘째 마디 방향). sg: 무릎이 꺾이는 쪽"""
    d=A-H;L=float(np.hypot(*d));L=min(max(L,abs(l1-l2)+1e-3),(l1+l2)*.9995);b=math.atan2(d[1],d[0]);q=math.acos(max(-1,min(1,(l1*l1+L*L-l2*l2)/(2*l1*L))))
    a1=b+sg*q;K=H+l1*np.array([C_(a1),S_(a1)]);E=H+L*np.array([C_(b),S_(b)]);e=E-K;return a1,math.atan2(e[1],e[0])
class Hum:
    """K: Kin. sag: 앞뒤 방향으로 걷는 원화 {보기: 앞쪽 부호(앞 +1, 뒤 -1)}"""
    def __init__(s,K,sag={}):
        s.K=K;s.sag=sag;s.b={}
        for v in K.base:
            B=K.base[v];o={}
            for n,(a,b,c) in dict(R=('thR','shR','ftR'),L=('thL','shL','ftL'),aR=('armR','foreR','handR'),aL=('armL','foreL','handL')).items():
                p,q=np.asarray(B[b][1],float),np.asarray(B[c][1],float);Lq,Lp,W,P=None,None,None,None;o[n]=(a,b,c,float(np.hypot(*p)),math.atan2(p[1],p[0]),float(np.hypot(*q)),math.atan2(q[1],q[0]))
            s.b[v]=o
        s.rest={}
    def base(s,v):
        if v not in s.rest:_,_,W,P=s.K.solve(v,{});s.rest[v]=(W,P)
        return s.rest[v]
    def chain(s,v,c,k,tgt,rot=0.,w=1.,W=None,P=None):
        a,b,e,l1,f1,l2,f2=s.b[v][k];B=s.K.base[v];pa=s.K.R.P[a];W0,P0=s.base(v);A=P0[e][:2]+np.asarray(tgt,float)[:2];H=P[a][:2]
        k1=P0[b][:2]-P0[a][:2];k2=P0[e][:2]-P0[b][:2];cr=k1[0]*k2[1]-k1[1]*k2[0];sg=-1 if cr>0 else 1
        if k in 'RL' and np.ravel(c.get('flip'+k,0.))[0]>.5:sg=-sg   # 무릎 꿇기: 원화와 반대쪽(땅 쪽)으로 굽힌다
        d1,d2=two(H,A,l1,l2,sg);t1=d1-f1;t2=d2-f2;tp=zang(W[pa]);te=zang(W0[e])+rad(rot);o={a:deg(wrap(t1-tp-B[a][0])),b:deg(wrap(t2-t1-B[b][0])),e:deg(wrap(te-t2-B[e][0]))}
        for n,x in o.items():
            q=np.atleast_1d(np.asarray(c.get(n,0.),float)).copy();q[0]=q[0]*(1-w)+x*w if n!=e or k[0]!='a' else q[0]+x*w;c[n]=q
    def legs(s,v,c):
        """발 자리를 맞춘 조종값을 돌려준다"""
        c={k:np.atleast_1d(np.asarray(x,float)).copy() for k,x in c.items()};_,_,W,P=s.K.solve(v,c);W0,P0=s.base(v)
        for x in 'RL':
            f=np.r_[c.get('foot'+x,np.zeros(4)),np.zeros(4)][:4]
            if v in s.sag:
                a,b,e,l1,f1,l2,f2=s.b[v][x];g=s.sag[v];B=s.K.base[v];h=P[a][1]-(P0[e][1]+f[1]);k1=abs(P0[a][1]-P0[b][1]);k2=abs(P0[b][1]-P0[e][1]);d1,d2=two(np.zeros(2),np.array([f[3],-h]),k1,k2,1.);u1=d1+math.pi/2;u2=d2+math.pi/2   # 아래에서 앞으로 돈 각도
                c[a]=np.array([-deg(zang(W['hips'])-zang(W0['hips']))+f[0]*40,0.,-g*deg(u1)]);c[b]=np.array([0.,0.,-g*deg(u2-u1)]);c[e]=np.array([0.,0.,g*deg(u2)-g*f[2]])
            else:s.chain(v,c,x,f[:2],f[2],1.,W,P)
        for x in 'RL':
            q=c.get('pin'+x)
            if q is not None and q[0]>.001 and 'a'+x in s.b[v]:q=np.r_[q,np.zeros(4)][:4];s.chain(v,c,'a'+x,q[1:3],q[3],float(q[0]),W,P)
        return c
def clip(H,segs,common,parts,wb,extra=None):
    """common: 온몸 열쇠, parts: 보기 번호 → 그 원화에서만 쓰는 열쇠, wb: 원화마다 날개 자리"""
    parts=[p and [(t,{**{n:(0,0,0,0) for n in ('pinR','pinL') if any(n in q[1] for q in p)},**d}) for t,d in p] for p in parts]   # 땅에 박기 전에는 손이 자유롭다
    C=keyed(common) if common else None;Q=[keyed(p) if p else None for p in parts]
    def f(t,i):
        c=C(t) if C else {}
        if Q[i]:c=add(c,Q[i](t))
        c=add(c,wb.get(segs[i][1],{}))
        if extra:c=add(c,extra(t,i))
        return H.legs(segs[i][1],c)
    return f
def fill(keys,names):
    """빠진 이름은 0 으로: 한 묶음의 모든 열쇠가 같은 이름을 갖게(없는 이름이 앞 값에 머물지 않게)"""
    return keys
def gait(a,st=.6):
    """한 발의 한 걸음: a 0~1 → (앞뒤 -1~1, 들기 0~1, 발끝 돌림 -1~1). 앞쪽 st 는 땅을 딛고 밀린다"""
    a=a%1.
    if a<st:u=a/st;return 1-2*u,0.,(1-min(1,u/.16))*.8-max(0,(u-.72)/.28)**1.5
    u=(a-st)/(1-st);e=u*u*(3-2*u);return -1+2*e,S_(math.pi*u**.82)**1.2,-(1-u)**1.4+.8*max(0,(u-.55)/.45)
def walk(H,v,TW,A,side=True,lift=.15,bob=.03,heavy=1.,up=None):
    """무거운 걸음 한 바퀴. A: 걸음 폭의 절반(m). side: 화면 옆으로 걷는 원화"""
    def f(t,i):
        p=t/TW;a=PI2*p;c={}
        for x,o in(('R',0.),('L',.5)):
            s,l,r=gait(p+o);bx=H.K.base  # 발 자리는 원화의 두 발 벌림을 가운데로 모은다
            if side:c['foot'+x]=(up['c'+x]+A*s,lift*l+up.get('y'+x,0.),(10 if r>0 else 26)*r)
            else:c['foot'+x]=(up.get('c'+x,0.),lift*1.05*l+up.get('y'+x,0.),(12 if r>0 else 30)*r,A*s)
        b=2*a;c['y']=-.035-bob*C_(b-.5);c['x']=(.012*S_(b-.4) if side else .034*S_(a-.35))*heavy
        return c
    return f
