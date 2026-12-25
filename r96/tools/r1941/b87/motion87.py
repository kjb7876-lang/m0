"""R1944 검은 고리 동작. 고리는 태엽이다: 째깍일 때마다 한 이씩 돌고, 집게가 톱니를 번갈아 놓아준다. 땅에 닿은 자리는 미끄러지지 않는다(가장 낮은 자리를 찾아 바닥에 앉힌다).
① 뒤로 젖혀 여덟 조각을 벌렸다가 앞으로 엎어져 영웅을 구멍에 가두고 닫는다(덫) ② 옆으로 서서 세 번 되감았다가 죔쇠를 망치처럼 내리친다 ③ 떠올라 조각이 거꾸로 돌다가 처음 자리로 되돌아와 닫힌다(되감는 고리)"""
import sys;sys.path[:0]=['/tmp/kn4']
import numpy as np,math
from mo import *
S_=math.sin;C_=math.cos;PI2=2*math.pi;HIT=.86;REL=.98;HUB=1.12
SEAM=[-27.4,27.4,69.2,110.9,152.6,202.5,249.2,290.9,332.6];MID=[(SEAM[i]+SEAM[i+1])/2 for i in range(8)]
COG=dict(g0=11,g1=12,g2=11,g3=10,g4=11,g5=12);PL=dict(pl0=3,pl1=1,pl2=5,pl3=7);CK=dict(ck0=0,ck1=4)
P2=lambda r,a:np.array([r*C_(a*D2),r*S_(a*D2),0.])
D=dict(yaw=0.,pitch=0.,roll=0.,tilt=(0.,0.),c=(0.,0.),foot=None,clr=0.,op=np.zeros(8),orb=np.zeros(8),zl=np.zeros(8),tw=np.zeros(8),rk=np.zeros(8),jaw=0.,jawB=0.,gear=0.,eg=0.,pin=(0.,0.),plate=np.zeros(4),fly=None,ck=(0.,0.))
class Body:
    def __init__(s,R,M):
        s.R=R;P=np.vstack(M.P);W=M.W;s.hull={}
        nm=[max(w,key=w.get) if len(w)==1 else None for w in W];nm=np.array([n or '' for n in nm]);C0=R.J['ring']
        for n in R.order:
            q=P[nm==n]
            if not len(q):continue
            q=q-R.J[n]
            if n.startswith('sg'):  # 바깥쪽 모서리만
                r=np.hypot(*(q+R.J[n]-C0)[:,:2].T);q=q[r>.985]
            if n in('jaw','jawB','gear','ring') or n.startswith('sn') or n[0]=='g' or n.startswith('pin') or n=='eg':continue
            if len(q)>90:q=q[np.linspace(0,len(q)-1,90).astype(int)]
            s.hull[n]=q
    def solve(s,d):
        R=s.R;d={**D,**d};L={};Wd={}
        for i in range(8):
            f=d['orb'][i];a=MID[i];Rl=Rz(f)@Rz(d['tw'][i]);ax=P2(1,a+90);t=d['rk'][i]
            if t:Rl=Rz(f)@axrot(ax,t)@Rz(d['tw'][i])
            L[f'sg{i}']=(P2(.93+d['op'][i],a+f)+[0,0,d['zl'][i]],Rl)
        for n,i in CK.items():L[n]=(R.J[n]-R.J[f'sg{i}']+P2(1,0 if n=='ck0' else 177.5)*d['ck'][0 if n=='ck0' else 1],np.eye(3))
        for k,(n,i) in enumerate(PL.items()):
            o=R.J[n]-R.J[f'sg{i}'];q=R.J[n]-R.J['ring'];ax=nz(np.array([-q[1],q[0],0.]));L[n]=(o,axrot(ax,-d['plate'][k]))
            if d['fly'] is not None and d['fly'][k] is not None:p,r=d['fly'][k];L[n]=(o+p,r)
        for n in R.order:   # 힘줄 끝: 조각이 벌어진 만큼만 밖으로, 돌아가는 것은 따라가지 않는다
            if n.startswith('sn'):i=int(n.split('_')[1]);q=R.J[n]-R.J['ring'];u=nz(np.array([q[0],q[1],0]));w=1. if abs(d['orb'][i])<1 else 0.;L[n]=(q+u*min(d['op'][i],.12)*(1 if abs(d['orb'][i])<30 else .7),np.eye(3))
        L['jaw']=(np.zeros(3),Rz(d['jaw']));L['jawB']=(np.zeros(3),Rz(d['jawB']));L['gear']=(np.zeros(3),Rz(d['gear']))
        for n,N in COG.items():L[n]=(R.J[n]-R.J['ring'],Rz(-d['gear']*30/N))
        L['eg']=(R.J['eg']-R.J['ring'],Rz(d['eg']))
        for n,a in zip(('pinL','pinR'),d['pin']):L[n]=(R.J[n]-R.J['ring'],Rz(a))
        B=Ry(d['yaw'])@Rx(d['pitch'])@Rz(d['roll'])
        if d['tilt'][0]:a=d['tilt'][1]*D2;B=axrot(np.array([C_(a),0,S_(a)]),d['tilt'][0])@B
        # 바닥에 앉히기
        pts=[]
        for n,q in s.hull.items():
            if n not in L:continue
            p,r=L[n];x=q@r.T+p
            if R.P[n].startswith('sg'):
                if d['fly'] is not None and n in PL:continue
                p2,r2=L[R.P[n]];x=x@r2.T+p2
            pts.append(x)
        X=np.vstack(pts)@B.T;lo=X[:,1].min();c=np.array([d['c'][0],d['clr']-lo,d['c'][1]],float)
        if d['foot'] is not None:
            w=np.exp(-(X[:,1]-lo)/.016);q=(X*w[:,None]).sum(0)/w.sum();x,z,k=d['foot'];c[0]+=k*(x-q[0]);c[2]+=k*(z-q[2])
        s.X=X+c;L['hips']=(c,np.eye(3));L['ring']=(np.zeros(3),B);return L
def axrot(ax,a):
    a*=D2;x,y,z=nz(ax);c,s=math.cos(a),math.sin(a);C=1-c;return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def bake(s,fn,T,loop=False,fps=30,grip=None):
    N=int(round(T*fps))+1;tt=np.linspace(0,T,N);A={}
    G=np.zeros((N,3))
    if grip:   # 딛는 동안 땅에 닿은 꼭짓점이 땅에 대해 멈춰 있게 조금씩 되돌리고, 뛰는 동안 그 차이를 푼다
        v0,step,st=grip;H=4;M_=(N-1)*H;Xs=[]
        for i in range(M_+1):s.solve(fn(T*i/M_));Xs.append(s.X.copy())
        C=np.zeros((M_+1,3));dt=T/M_
        for i in range(1,M_+1):
            u=((i-.5)*dt/step)%1;C[i]=C[i-1]
            if u<st:a=Xs[i-1];k=a[:,1]<a[:,1].min()+.004;d=(Xs[i][k]-a[k]).mean(0)+[0,0,v0*dt];C[i]-=[d[0],0,d[2]]
        nh=int(round(T/step));ab=[[int(round(x*step/dt)) for x in(h,h+st,h+1)] for h in range(nh)];mid=[(C[a:b+1]-C[a]).mean(0) for a,b,_ in ab]
        for h,(a,b,e) in enumerate(ab):   # 딛는 구간의 고침은 두고, 뛰는 동안 다음 걸음의 처음 자리로 옮겨 간다
            for i in range(a,e+1):
                if i%H==0:w=0. if i<=b else smooth((i-b)/(e-b));G[i//H]=(C[min(i,b)]-C[a]-mid[h])*(1-w)-mid[(h+1)%nh]*w
    for i,t in enumerate(tt):
        L=s.solve(fn(float(t)));L['hips']=(L['hips'][0]+G[i],L['hips'][1])
        for n,(p,r) in L.items():a=A.setdefault(n,([],[]));q=m2q(r);a[0].append(p);a[1].append(-q if a[1] and q@a[1][-1]<0 else q)
    A['root']=([np.zeros(3)]*N,[np.array([0,0,0,1.])]*N);return tt,{n:(np.array(p),np.array(q)) for n,(p,q) in A.items()}
k1=lambda K,t:float(track(K,t)[0])
RC=1.075
def stand(yaw,pitch,roll,kx=0.,kz=0.):
    """바닥 자리 (kx,kz) 를 딛고 선 고리의 가운데: 앞뒤로 기울면 그 자리를 축으로, 좌우로 돌면 미끄러지지 않고 굴러서"""
    a=RC*S_(pitch*D2);b=-RC*roll*D2;c,s=C_(yaw*D2),S_(yaw*D2);return (kx+a*s+b*c,kz+a*c-b*s)
def tick(x,n=1.,w=.16):
    """x 박자(1 = 한 번 째깍) → 돌아간 몫: 멈춰 있다가 w 동안 툭 넘어가고 살짝 튕긴다"""
    f=math.floor(x);u=(x-f)/w;e=1. if u>=1 else 1-(1-u)**3;b=0 if u<.7 else .16*math.exp(-(u-.7)*2.0)*S_((u-.7)*5.);return (f+e+(b if u<8 else 0))*n
def pins(x):
    """집게 둘이 번갈아: 한쪽이 물러나면 다른 쪽이 문다"""
    f=math.floor(x);u=(x-f)/.22;e=smooth(u);a=(1 if f%2==0 else -1)*(2*e-1);return a
# ================= 서 있기 2.4초: 네 번 째깍. 시계추처럼 좌우로 구르고, 조각의 숨이 테를 따라 돈다 =================
TI=2.4
def idle(t):
    x=t/.6;a=PI2*t/1.2;b=PI2*t/TI;e=x-math.floor(x);kn=math.exp(-e*7.)*(1-math.exp(-e*60.))
    op=np.array([.006+.022*max(0,S_(b-PI2*i/8))**3+.016*kn for i in range(8)])
    p=pins(x);return dict(yaw=3.*S_(b+.6),pitch=1.8*S_(b-.4)-.7*kn,roll=3.4*S_(a),c=stand(3.*S_(b+.6),1.8*S_(b-.4)-.7*kn,3.4*S_(a)),op=op,jaw=-tick(x,45,.30),jawB=tick(x,45,.30),gear=tick(x,15),eg=-tick(x,360/13),pin=(-6*p,-6*p),plate=np.array([1,.8,1.,.7])*2.6*kn)
# ================= 걷기: 무거운 통을 옮기듯 뒤로 젖혔다 앞으로 넘기며 한 번씩 쿵 내려앉는다. 딛는 동안 바닥 자리는 그대로 =================
TW,VW=1.16,1.08;ST=.60
def walk(t):
    x=t/(TW/2);n=math.floor(x);u=x-n;sd=1 if n%2==0 else -1;L_=VW*TW/2*ST/2
    if u<ST:v=u/ST;z=L_*(1-2*v);h=0.;k=v
    else:v=(u-ST)/(1-ST);z=-L_+2*L_*smooth(v);h=.115*S_(math.pi*v)**.9;k=1-v
    pt=math.degrees(math.asin(np.clip(-z/1.06,-1,1)))+2.;A=9.5
    rl=lambda q:A*math.cos(math.pi*q);r=rl(x)*1.;land=math.exp(-(u if u<ST else 9)*9.);imp=land*(1-math.exp(-u*70.)) if u<ST else 0.
    yw=15*math.cos(math.pi*(x-.18));g=n+(1-(1-min(1,u/.34))**3)
    op=np.array([.006+.060*imp*(.7+.5*S_(i*2.1+n)) for i in range(8)]);op=np.maximum(op,0)
    p=(1 if n%2==0 else -1)*(2*smooth(u/.2)-1)
    return dict(yaw=yw,pitch=pt-3.5*imp,roll=r,c=stand(yw,pt-3.5*imp,r,0,z),clr=h,op=op,jaw=-90*(x*.55+.45*g),jawB=90*(x*.55+.45*g),gear=30*g,eg=-2*360/13*g,pin=(-7*p,-7*p),plate=np.array([1,.8,1.,.7])*9*imp)
TT=.8
def turn(t):
    x=t/(TT/2);n=math.floor(x);u=x-n;h=.07*S_(math.pi*np.clip((u-.35)/.65,0,1));imp=math.exp(-u*9.)*(1-math.exp(-u*70.));g=n+(1-(1-min(1,u/.34))**3);r=6*math.cos(math.pi*x)
    return dict(yaw=0,pitch=2*S_(PI2*t/TT)-2*imp,roll=r,c=stand(0,2*S_(PI2*t/TT)-2*imp,r),clr=h,op=np.full(8,.006+.04*imp),jaw=-90*(x*.5+.5*g),jawB=90*(x*.5+.5*g),gear=30*g,eg=-2*360/13*g,plate=np.full(4,7*imp))
jt=lambda t,k,A=1.:A*k*S_(71*t+1.3*A)
def rat(ks,t,w=.07):
    """되감기 계단: [(시각, 값)…] 값마다 툭툭 걸린다"""
    v=ks[0][1]
    for (t0,a),(t1,b) in zip(ks[:-1],ks[1:]):
        if t>=t1-w:u=min(1,(t-t1+w)/w);v=a+(b-a)*(u*u*(3-2*u))+ (b-a)*.10*(math.exp(-(t-t1)*22) *S_((t-t1)*60) if t>t1 else 0)
    return v
# ================= ① 덫: 뒤로 젖혀 벌렸다가 앞으로 엎어지며 닫는다 =================
def trap(m):
    T=1.72
    yaw=[(0,0),(.16,10),(.40,-36),(.66,-42),(.79,-36),(HIT,-14),(1.1,-10),(1.45,-6),(T,0)]
    pit=[(0,0),(.12,9),(.38,-24),(.52,-29),(.66,-31),(.755,10),(HIT,89),(.90,90),(1.02,90),(1.10,88)]
    cz=[(0,0),(.12,.05),(.38,-.24),(.66,-.32),(.76,.42),(HIT,1.26),(.94,1.30),(1.08,1.29)]
    cl=[(0,0),(.12,0),(.36,.14),(.50,.24),(.66,.28),(.765,.34),(HIT,0),(.905,.0),(.945,.055),(1.0,0),(T,0)]
    op=[(0,.006),(.12,.0),(.36,.11),(.50,.18),(.66,.23),(.78,.26),(HIT,.0),(.91,.05),(.98,.0),(1.6,.0),(T,.006)]
    rl=[(0,0),(.12,-4),(.40,14),(.66,18),(HIT,2),(1.1,0),(T,0)]
    def f(t):
        s=smooth((t-.40)/.12)*(1-smooth((t-.70)/.05));o=k1(op,t);p=k1(pit,t);z=k1(cz,t)
        if t>1.08:p=rat([(1.08,88),(1.20,66),(1.34,36),(1.50,8),(1.60,-3),(1.68,0)],t,.085);z=rat([(1.08,1.29),(1.20,1.02),(1.34,.52),(1.50,.08),(1.60,0)],t,.10)
        spin=520*max(0,min(t,.86)-.20)**1.7;j=spin if t<.86 else 520*.66**1.7+34*smooth((t-1.08)/.5);fx=lambda v:v
        op_=np.array([o*(1.+.22*S_(i*2.4))+.012*s*S_(63*t+i*2) for i in range(8)]);e=520*.66**1.7+34;base=math.ceil(e/180)*180;j=j/e*base   # 끝날 때 톱날이 처음 모양으로 맞물린다
        g=j/base*120
        return dict(yaw=m*k1(yaw,t),pitch=p+s*.8*S_(66*t),roll=m*(k1(rl,t)+s*1.*S_(58*t+1)),c=(0,z),clr=max(0,k1(cl,t)),op=np.maximum(op_,0),jaw=-j,jawB=j,gear=-g,eg=g/12*360/13,plate=np.array([1,.8,1.,.7])*(10*s+16*(math.exp(-(t-HIT)*9) if t>HIT else 0)),pin=(8*s*S_(50*t),8*s*S_(50*t+1)),ck=(o*.25,o*.25))
    return T,f,dict(hit=HIT,snap=.66)
# ================= ② 되감은 망치: 옆으로 서서 세 번 걸어 감고, 죔쇠로 내리찍는다 =================
def hammer(m):
    T=1.76
    yaw=[(0,0),(.10,-10),(.30,-66),(.44,-76),(.66,-78),(HIT,-76),(1.10,-74),(1.36,-40),(1.6,-6),(T,0)]
    cz=[(0,0),(.12,.03),(.30,-.16),(.60,-.36),(.66,-.38),(.76,.10),(HIT,.66),(.95,.72),(1.10,.70),(1.40,.22),(1.62,0),(T,0)]
    cl=[(0,0),(.10,0),(.28,.10),(.60,.15),(.70,.16),(.80,.10),(HIT,0),(.905,.0),(.95,.05),(1.01,0),(T,0)]
    pit=[(0,0),(.30,-4),(.66,-6),(HIT,5),(1.1,3),(T,0)]
    def f(t):
        s=smooth((t-.56)/.06)*(1-smooth((t-.70)/.05))
        r=rat([(.12,0),(.28,38),(.42,74),(.56,108)],t,.075) if t<.66 else k1([(.66,109),(.755,52),(HIT,-49),(.90,-54),(.95,-46),(1.01,-52),(1.10,-51),(1.24,-46),(1.60,2),(1.68,-1.5),(T,0)],t)
        o=k1([(0,.006),(.12,0),(.30,.03),(.66,.05),(.78,.07),(HIT,0),(.90,.07),(.98,.01),(1.06,.03),(1.16,.006),(T,.006)],t);w=r/360*30
        j=90*smooth((t-.10)/.56)+90*smooth((t-1.05)/.6);g=(48*smooth((t-.1)/.5)-0*0) if t<.66 else 48-48*smooth((t-.68)/.18)
        return dict(yaw=m*k1(yaw,t),pitch=k1(pit,t),roll=m*(r+s*1.4*S_(64*t)),c=(0,k1(cz,t)),clr=max(0,k1(cl,t)),op=np.array([o*(1+.5*S_(i*2.1)) for i in range(8)]).clip(0),jaw=j,jawB=-j,gear=g,eg=-g/12*360/13,plate=np.array([1,.8,1.,.7])*(6*s+22*(math.exp(-(t-HIT)*8) if t>HIT else 0)),pin=(9*s*S_(47*t),9*s*S_(47*t+1)),ck=(.05*smooth((t-.2)/.3)*(1-smooth((t-.80)/.06)),)*2)
    return T,f,dict(hit=HIT,snap=.66)
# ================= ③ 되감는 고리: 떠올라 여덟 조각이 거꾸로 돌다가, 처음 자리로 되돌아와 닫힌다 =================
def cast(m=1):
    T=1.86;OR=[(0,0),(.16,0),(.30,-14),(.74,-132),(.80,-128),(REL,0)]
    def f(t):
        s=smooth((t-.56)/.1)*(1-smooth((t-.78)/.06));h=k1([(0,0),(.14,0),(.40,.36),(.74,.50),(.82,.52),(REL,0),(1.04,0),(1.09,.055),(1.15,0),(T,0)],t)
        o=k1([(0,.006),(.12,0),(.34,.16),(.60,.25),(.80,.29),(REL,0),(1.03,.07),(1.11,.0),(1.20,.02),(1.32,.006),(T,.006)],t);a=k1(OR,t);sp=smooth((t-.14)/.6)
        orb=np.array([a*(1.+.10*S_(i*1.7)*(1-smooth((t-.80)/.18))) if t<REL else 0 for i in range(8)]);zl=np.array([.10*S_(i*PI2/4+.4)*min(1,o/.2) for i in range(8)]) if t<REL else np.zeros(8);tw=np.array([9*S_(i*2.3+1)*min(1,o/.2) for i in range(8)]) if t<REL else np.zeros(8)
        j=360*(smooth((t-.10)/.88)) if t<REL else 360;g=k1([(0,0),(.14,0),(.74,150),(REL,180),(T,180)],t)
        return dict(yaw=m*k1([(0,0),(.12,6),(.40,-26),(.78,-34),(REL,-30),(1.12,-28),(1.50,-6),(1.70,0),(T,0)],t),pitch=k1([(0,0),(.10,5),(.36,-12),(.74,-16),(REL,3),(1.08,1),(1.3,0),(T,0)],t)+s*.6*S_(61*t),roll=k1([(0,0),(.14,-4),(.74,40),(.82,38),(REL,0),(T,0)],t),c=(0,k1([(0,0),(.4,-.06),(.74,-.08),(REL,.05),(1.4,0),(T,0)],t)),clr=max(0,h),op=np.maximum(np.array([o*(1+.16*S_(i*2.2)) for i in range(8)]),0),orb=orb,zl=zl,tw=tw,jaw=j,jawB=-j,gear=g,eg=-g/12*360/13,plate=np.array([1,.8,1.,.7])*(8*sp*(t<REL)+20*(math.exp(-(t-REL)*8) if t>REL else 0)),ck=(o*.4,o*.4))
    return T,f,dict(hit=REL,snap=.74)
# ================= 움츠림 =================
def hit():
    T=.74
    def f(t):
        e=math.exp(-t*6.5)*(1-math.exp(-t*60));o=.09*math.exp(-t*8)*(1-math.exp(-t*70));p=k1([(0,0),(.08,-15),(.17,-18),(.34,-7),(.50,3),(.62,-1),(T,0)],t)
        return dict(yaw=k1([(0,0),(.09,11),(.3,5),(.52,-2),(T,0)],t),pitch=p,roll=k1([(0,0),(.09,-10),(.24,-7),(.46,3),(T,0)],t)+2.*e*S_(58*t),c=stand(k1([(0,0),(.09,11),(.3,5),(.52,-2),(T,0)],t),p,k1([(0,0),(.09,-10),(.24,-7),(.46,3),(T,0)],t)),op=np.array([.006+o*(1+.7*S_(i*2.6)) for i in range(8)]),tw=np.array([o*46*S_(i*1.9) for i in range(8)]),jaw=-14*S_(40*t)*e*(t<T-.05),jawB=14*S_(40*t)*e*(t<T-.05),gear=6*S_(46*t)*e,plate=np.array([1,.8,1.,.7])*26*e,pin=(16*e*S_(44*t),16*e*S_(44*t+1.5)),ck=(o*.8,o*.8))
    return T,f,{}
# ================= 끊어짐: 오른쪽 위 금이 벌어지고 태엽이 헛돌다 멎는다. 뒤로 넘어가 동전처럼 떨다가 눕는다 =================
TD=2.7
def death():
    T=TD;FA=.98
    def f(t):
        crack=k1([(0,0),(.05,.10),(.14,.06),(.50,.09),(.80,.10),(FA,.13),(1.06,.17),(1.5,.17),(T,.17)],t);wob=smooth((t-.16)/.1)*(1-smooth((t-.60)/.1))
        p=k1([(0,0),(.07,-13),(.16,-9),(.36,9),(.50,7),(.66,-10),(.80,-40),(FA,-90)],t) if t<FA else -90.
        roll=k1([(0,0),(.10,-9),(.36,16),(.60,-8),(.80,-14),(FA,-16),(T,-20)],t);z=k1([(0,0),(.12,-.05),(.50,.02),(.70,.05),(FA,-.42),(1.2,-.46),(T,-.46)],t)
        u=max(0,t-FA);am=0.
        if u>0:am=min(9.5*math.exp(-u*2.5)*(1-smooth((u-.95)/.35)),9.5)*smooth(u/.10);az=200+360*(1.3*u+1.05*u*u)
        else:az=0
        cl=k1([(0,0),(FA,0),(FA+.055,.075),(FA+.12,0),(T,0)],t);q=smooth(u/.09);d_=lambda i,v:v*q+(.05*math.exp(-u*7)*S_(u*38+i) if u>0 else 0)
        op=np.array([.006]*8)+np.array([.03,.13,.10,.04,.05,.09,.04,.07])*q+np.array([0,1,1,0,0,0,0,0])*crack*.55+(np.array([abs(d_(i,0))*.5 for i in range(8)]))
        tw=np.array([-2,-9,7,3,-4,6,-5,4.])*q+np.array([0,-6,6,0,0,0,0,0])*crack*4;g=k1([(0,0),(.12,-20),(.40,58),(.62,74),(.80,78),(FA,84),(T,84)],t);j=k1([(0,0),(.12,16),(.44,-120),(.70,-160),(FA,-172),(T,-172)],t)
        fly=[None]*4
        for k,(t0,dx,rt) in enumerate(((FA+.0,.40,18),(FA+.03,.46,-14),None or (9,0,0),(FA+.02,.34,-22))):
            if t<=t0:continue
            v=t-t0;w=min(1,v/.42);n=list(PL)[k];i=PL[n];a=MID[i]*D2;h=1.5*v-4.9*v*v*1.55;lo=-.52;zz=max(h,lo) if w<1 or h<lo else h;out=dx*(1-(1-w)**1.6);fly[k]=(np.array([C_(a)*out,S_(a)*out,zz]),axrot(np.array([-S_(a),C_(a),0]),-rt*4*(1-w)*smooth(v/.08)-0)@Rz(rt*w))
        return dict(yaw=k1([(0,0),(.12,8),(.5,-6),(FA,-14),(T,-14)],t),pitch=p+wob*1.2*S_(59*t),roll=roll+wob*1.4*S_(53*t),tilt=(am,az),c=(0,z),clr=max(0,cl),op=op,tw=tw,zl=np.array([.0,.03,-.02,.0,.02,-.03,.02,-.01])*q*0,jaw=j,jawB=-j,gear=-g,eg=g/12*360/13,plate=np.array([1,.8,1.,.7])*(14*wob*abs(S_(33*t))+(6*q)),fly=fly if t>FA else None,pin=(18*wob*S_(41*t)+14*q,18*wob*S_(41*t+1)-9*q),ck=(.10*q+.04*wob,.06*q+.04*wob))
    return T,f,{}
def build(R,M):
    s=Body(R,M);clips={};meta={}
    for n,f,T,fps,m in (('idle',idle,TI,30,{}),('walk',walk,TW,30,dict(speed=VW)),('turn',turn,TT,30,{})):clips[n]=bake(s,f,T,True,fps,(VW,TW/2,ST) if n=='walk' else None);meta[n]=dict(loop=1,**m)
    for n,g in (('atk1',lambda:trap(1)),('atk1m',lambda:trap(-1)),('atk2',lambda:hammer(1)),('atk2m',lambda:hammer(-1)),('cast',cast),('castm',lambda:cast(-1)),('hit',hit),('death',death)):T,f,m=g();clips[n]=bake(s,f,T);meta[n]=dict(loop=0,**m)
    rc={f'sg{i}':[round(float(v),4) for v in P2(.17,MID[i])] for i in range(8)};rc.update({f'pl{i}':[0,0,0] for i in range(4)});rc['ck0']=[.16,.21,0];rc['ck1']=[-.16,.21,0]
    X=dict(clips=meta,chains=[],tails={},cols=[],kick={'ring':[.07,.05,.07,11,.24],'pl0':[.4,.3,.3,12,.2],'pl1':[.4,.3,.3,12,.2],'pl2':[.4,.3,.3,12,.2],'pl3':[.4,.3,.3,12,.2]},reach=rc,turn=dict(b=[["ring",1]],max=1.02,atk=0),hover=dict(r=.62,a=.42))
    return clips,X
