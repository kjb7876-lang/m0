"""발록 동작 3판. 모든 자세를 '오른쪽을 보는' 화면에서 짠다. 팔은 어깨에서 본 각도·거리로 적어 늘 둥근 길로 돌고, 팔꿈치는 화면 안에서 접혀 그림이 납작해지지 않는다.
S = 오른쪽을 볼 때(칼은 가까운 팔), M = 왼쪽을 볼 때(칼은 먼 팔). M 은 칼을 왼손에 쥔 거울 몸으로 짠 뒤 통째로 뒤집는다.
무거운 몸: 준비가 길고, 발과 허리가 먼저 나가고 팔, 칼 순서로 뒤따르며, 치고 나면 온몸이 눌렸다가 천천히 일어난다. 앞 +Z, 왼쪽 +X. 시각은 초, 각도는 화면에서 0 오른쪽 · 90 위."""
import os,sys;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','r1590')]
from mo import *
def keyed(keys):
    """keys: [(시각,{조종값})] 빠진 값은 그 시각에 열쇠가 없는 것으로 보고 앞뒤를 부드럽게 잇는다"""
    names=set().union(*[k[1].keys() for k in keys]);tr={n:[(t,v[n]) for t,v in keys if n in v] for n in names}
    return lambda t:{n:track(k,t).copy() for n,k in tr.items()}
V=lambda *a:np.array(a,float)
S,C=math.sin,math.cos
B0,H0=V(0,.014,.265),V(0,0,-.115)   # 발목에서 본 발끝·뒤꿈치. 발이 한 장이라 발끝으로 서야 바닥에 묻히지 않는다
FIN=3;TH=30*D2;EL=18*D2
RX=V(C(TH),0,S(TH));VW=V(-S(TH)*C(EL),S(EL),C(TH)*C(EL));UP=np.cross(VW,RX);MX=np.diag([-1.,1.,1.]);Z_=V(0,0,1)
GR=.108   # 손목에서 자루 가운데까지
def swap(n):
    if n=='sword':return n
    return n[:-1]+('R' if n[-1]=='L' else 'L') if n[-1] in 'LR' and n not in('L','R') else n
def fr(d,v,mem=None,k=None):
    """축 d 를 따라 서고 넓은 면이 v 를 보는 틀"""
    d=nz(d);p=np.cross(v,d);n=np.linalg.norm(p)
    if mem is not None:
        o=mem.get(k)
        if o is not None and n<.35:o=o-d*(o@d);p=p+nz(o)*(.35-n)
        mem[k]=nz(p)
    p=nz(p);return np.stack([d,p,np.cross(d,p)],1)
class Body:
    def __init__(s,R):
        s.R=R;J=R.J;s.J=J;ln=lambda a,b:np.linalg.norm(J[b]-J[a]);s.a1=ln('armR','foreR');s.a2=ln('foreR','handR');s.l1=ln('thighR','shinR');s.l2=ln('shinR','footR');s.wt={};s.wlo=9.;s.klo=9.;s.seen={}
    def off(s,a,b):return s.J[b]-s.J[a]
    def note(s,k,t,v):s.wt.setdefault(k,[]).append((round(float(t),2),round(float(v),2)))
    def solve(s,c,mem):
        J=s.J;m=c['m'];W={'root':np.eye(3)};P={'root':J['root'].copy()};SW,FR=('L','R') if m else ('R','L')
        def fk(n,Rl=None,Rw=None,p=None,pa=None):
            pa=pa or s.R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=(W[pa]@Rl) if Rw is None else Rw
        fk('hips',Rw=E(*c['hipR']),p=J['hips']+c['hip'])
        q=c['spn'];fk('spine',E(q[0]*.30,q[1]*.25,q[2]*.3));fk('chest',E(q[0]*.35,q[1]*.35,q[2]*.35));fk('chest2',E(q[0]*.35,q[1]*.4,q[2]*.35))
        hw=E(*c['look']);fk('neck',Rw=slerp(W['chest2'],hw,.46));fk('head',Rw=hw);fk('jaw',Rx(c['jaw'][0]))
        def limb2(sd,A,phi,ext):
            """어깨에서 화면 각도 A[0]°, 거리 A[1], 깊이 A[2] 자리로 손을 뻗는다. phi 180 = 팔꿈치가 시계 방향 쪽, 0 = 반대쪽, 90 = 뒤"""
            a=A[0]*D2;dr=C(a)*RX+S(a)*UP;q=1 if sd=='L' else -1
            up=smooth((S(a)+.35)/1.35);fk('clav'+sd,Rz(q*(c['shr'][0 if sd==SW else 1]+25*up)))
            S_=P['clav'+sd]+W['clav'+sd]@s.off('clav'+sd,'arm'+sd);T=S_+dr*A[1]+VW*A[2];f=mem.get('f'+sd);f=nz(T-S_) if f is None else f
            for _ in range(5):
                w=T-ext(f);ax=nz(w-S_);p=np.cross(VW,ax);n=np.linalg.norm(p);p=p/max(n,1e-6);bk=nz(VW-ax*(VW@ax));E_,W_,ov=ik2(S_,w,s.a1,s.a2,p*C(phi*D2)-bk*S(phi*D2));f=nz(W_-E_)
            if ov>.006:s.note('팔'+('칼' if sd==SW else '빈'),c['_t'],ov)
            mem['f'+sd]=f;P['arm'+sd]=S_;W['arm'+sd]=fr(E_-S_,VW,mem,'a'+sd)@fr(s.off('arm'+sd,'fore'+sd),Z_).T;P['fore'+sd]=E_;W['fore'+sd]=fr(f,VW,mem,'b'+sd)@fr(s.off('fore'+sd,'hand'+sd),Z_).T;P['hand'+sd]=W_
            for k_,v_ in (('위팔',E_-S_),('팔뚝',W_-E_)):v_=nz(v_);s.seen.setdefault(k_+('칼' if sd==SW else '빈'),[]).append((round(math.hypot(v_@RX,v_@UP),2),round(float(c['_t']),2)))
            return f,W_
        d=c['bl'];b=d[0]*D2;d=nz(C(b)*RX+S(b)*UP+d[1]*VW);f0=nz(J['handR']-J['foreR'])*(V(-1,1,1) if SW=='L' else 1)
        def hd(f):
            """주먹 방향: 칼이 팔뚝과 직각이면 곧고, 벗어나면 손목이 서른 도 남짓까지만 따라 꺾인다"""
            ca=float(np.clip(f@d,-1,1));e=d-f*ca;n=np.linalg.norm(e)
            if n<1e-3:return f
            be=math.acos(ca);r=32*D2*S(2*(math.pi/2-be));return nz(f*C(r)-e/n*S(r))
        f,wr=limb2(SW,c['sA'],float(c['sE'][0]),lambda f:hd(f)*GR);h=hd(f);W['hand'+SW]=fr(h,VW,mem,'h'+SW)@fr(f0,Z_).T
        x=nz(VW-d*(VW@d));P['sword']=wr+h*GR;W['sword']=np.stack([x,np.cross(d,x),d],1)
        f,wr=limb2(FR,c['fA'],float(c['fE'][0]),lambda f:f*0);g=c['hf'][0]*D2;p=nz(np.cross(VW,f));f1=nz(J['hand'+FR]-J['fore'+FR]);W['hand'+FR]=fr(f*C(g)+p*S(g),VW,mem,'h'+FR)@fr(f1,Z_).T
        for sd,q in (('L',1),('R',-1)):
            x,z,yaw,roll,lift=c['f'+sd];an=J['foot'+sd];Rf=Ry(yaw);g=V(x,lift,z);A0=V(0,an[1],0);b=B0 if roll>=0 else H0;ank=g+Rf@(b+Rx(roll)@(A0-b));i=0 if sd=='L' else 1
            hp=P['hips']+W['hips']@s.off('hips','thigh'+sd);pd=Ry(yaw*.55+c['hipR'][1]*.45+q*c['kn'][i])@V(0,c['kp'][i],1);K_,A_,ov=ik2(hp,ank,s.l1,s.l2,pd)
            if ov>.006:s.note('다리'+sd,c['_t'],ov)
            P['thigh'+sd]=hp;W['thigh'+sd]=fr(K_-hp,VW,mem,'t'+sd)@fr(s.off('thigh'+sd,'shin'+sd),Z_).T;P['shin'+sd]=K_;W['shin'+sd]=fr(A_-K_,VW,mem,'s'+sd)@fr(s.off('shin'+sd,'foot'+sd),Z_).T;P['foot'+sd]=A_;W['foot'+sd]=Rf@Rx(roll)
        # 날개 [들기,뒤로,비틀기, 둘째들기,둘째뒤로, 손들기,손뒤로, 부채]. 허리를 숙여도 날개는 서 있다: 눕히면 얇은 판으로만 보인다
        lo=9.
        for sd,q in (('L',1),('R',-1)):
            w=c['wg'+sd];Mr=lambda l,b,t=0:Rz(q*l)@Ry(q*b)@Rx(t);fv=W['chest2']@Z_;pt=-math.degrees(math.asin(np.clip(fv[1],-1,1)));fk('wa'+sd,Rx(-pt*(.80 if pt>0 else .35))@Mr(w[0],w[1],w[2]));fk('wb'+sd,Mr(w[3],w[4]));fk('wc'+sd,Mr(w[5],w[6]))
            for k in range(FIN):n=f'pf{k}{sd}';fk(n,Rz(q*w[7]*(1-k/2*.9)));lo=min(lo,(P[n]+W[n]@(s.R.T[f'pf{k}t{sd}']-J[n]))[1])
        s.klo=min(s.klo,P['shinL'][1],P['shinR'][1]);s.wlo=min(s.wlo,lo)
        if m:P={swap(n):p*V(-1,1,1) for n,p in P.items()};W={swap(n):MX@r@MX for n,r in W.items()}
        return W,P
LAG=[4.2,4.2,4.2,3.4,3.4,2.8,2.8,2.5]
def bake(B,fn,dur,loop=False,fps=30):
    N=int(round(dur*fps))+1;ov=4;M=(N-1)*ov+1;ts=np.linspace(0,dur,M);CC=[fn(t) for t in ts];dt=dur/(M-1)
    for k in('wgL','wgR'):   # 날개는 용수철로 한 박자 늦게
        a=np.array([c[k] for c in CC]);o=np.zeros_like(a)
        for j,fq in enumerate(LAG):col=a[:-1,j:j+1] if loop else a[:,j:j+1];y=spring(col,dt,fq,.72,0,loop)[:,0];o[:,j]=np.r_[y,y[0]] if loop else y
        for c,v in zip(CC,o):c[k]=v
    mem={};W=[];T=[]
    for i,c in enumerate(CC[::ov]):
        c['_t']=i/fps;w,p=B.solve(c,mem);W.append(w);T.append(p)
    out={}
    for n in B.R.order:
        if n=='root' or n not in W[0]:continue
        pa=B.R.P[n];Q=[m2q(w[pa].T@w[n]) for w in W]
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        out[n]=(np.array([p['hips'] for p in T]) if n=='hips' else None,np.array(Q))
    return (np.linspace(0,dur,N),out),T,W
STL,STR=V(.36,.16,25,0,0),V(-.55,-.24,-35,0,0)
def with_(b,**k):o={a:np.array(v,float) for a,v in b.items()};o.update({a:np.atleast_1d(np.array(v,float)) for a,v in k.items()});return o
BASE=with_({},hip=(.10,0,.02),hipR=(0,0,0),spn=(0,0,0),look=(0,0,0),jaw=(3,),fL=STL,fR=STR,kn=(16,14),kp=(.12,.12),shr=(0,0),sA=(-111,.975,0),sE=(180,),bl=(-23,0),fA=(-64,.79,0),fE=(180,),hf=(0,),wgL=np.zeros(8),wgR=np.zeros(8))
BASEM=with_(BASE,sA=(-61,.87,0),bl=(-25,0),fA=(-112,.87,0))
def wing(*a):v=V(*a);return dict(wgL=v,wgR=v)
def wing2(l,r):return dict(wgL=V(*l),wgR=V(*r))
# ================= 대기: 용광로처럼 크게 숨 쉰다 (4.2초 고리) =================
TI=4.2
def idle(t,m=False,T=TI):
    a=2*math.pi*t/T;b=S(2*a-.4);b2=S(2*a-1.2);w=S(a);wc=S(a-.9);c=with_(BASEM if m else BASE)
    c['hip']+=V(.024*w,-.014+.013*b,.010*S(a+.8));c['hipR']+=V(.8*b,1.8*w,-1.8*w);c['spn']+=V(-3.2*b,-2.*w,2.4*w);c['look']+=V(2.0*b2,4.0*wc,-1.6*w);c['jaw']+=2.2+2.4*S(2*a-1.7)
    c['shr']+=V(3.2*b2,3.2*b2);c['sA']+=V(1.6*wc-1.2*b2,-.012-.012*b2,0);c['bl']+=V(2.4*b2+1.4*wc,0);c['fA']+=V(2.4*S(a-1.2)+1.6*b2,-.016*b2,0);c['hf']+=V(7*S(a-1.6)+4*S(2*a-1.9))
    for q,k in ((1,'wgL'),(-1,'wgR')):c[k]+=V(3.6*b2+q*1.2*w,-3.0*b,0,2.4*S(2*a-1.5),0,-4.0*S(2*a-1.9),0,-4.5*S(2*a-2.2))
    return c
# ================= 걷기: 한 발씩 땅을 눌러 딛는다. 칼은 비껴 들어 다리를 가리지 않는다 =================
WK=dict(T=1.50,v=1.10,st=.62)
def walk(t,m=False):
    T,v,st=WK['T'],WK['v'],WK['st'];ph=(t/T)%1;a=2*math.pi*ph
    def foot(p,q):
        p%=1;half=v*T*st/2;zc=.02
        if p<st:
            u=p/st;z=half-2*half*u;roll=track([(0,-14),(.07,-2),(.12,0),(.54,0),(.76,10),(1,33)],u)[0];lift=0.
        else:
            u=(p-st)/(1-st);z=track([(0,-half),(.14,-half*.94),(.52,.08),(.84,half*1.04),(1,half)],u)[0];roll=track([(0,33),(.18,37),(.44,18),(.70,-6),(.90,-16),(1,-14)],u)[0];lift=track([(0,0),(.14,.045),(.42,.205),(.70,.165),(.88,.055),(1,0)],u)[0]
        return V(q*(.25+.06*S(math.pi*u)*(p>=st)),z+zc,q*12,roll,lift)
    c=with_(BASEM if m else BASE);c['fL']=foot(ph,1);c['fR']=foot(ph+.5,-1)
    # ph 0 먼 발 디딤: 몸이 디딘 발 위로 실리며 쿵 내려앉고(.055), 한 발로 설 때 높아진다
    drop=C(2*(a-.62));jolt=sum(math.exp(-((ph-p+.5)%1-.5)**2/.0013)*(((ph-p+.5)%1-.5)>-.03) for p in (.055,.555))
    c['hip']=V(.075*S(a-.42),-.040-.044*drop-.026*jolt,.020*S(2*a+.5));c['hipR']=V(3+2.4*C(2*a-.9),-13*C(a-.12),7.0*S(a-.30))
    c['spn']=V(3+3.4*C(2*a-1.4)+2.8*jolt,20*C(a-.50),-9.0*S(a-.55));c['look']=V(3+1.8*C(2*a-1.9),2.6*C(a-1.0),1.8*S(a-.6));c['jaw']=V(4+2.5*C(2*a-1.6)+2*jolt)
    sw=C(a-.62);sw2=C(a-.95);j2=C(2*a-1.5)   # sw + = 가까운 팔이 앞으로
    c['shr']=V(-3.0*drop-2*jolt,-3.0*drop-2*jolt)
    if m:c['sA']=V(-66-8*sw,.86+.02*j2,0);c['bl']=V(-26-4*sw2+3.5*j2,0);c['fA']=V(-106+17*sw,.855-.02*abs(sw),0)
    else:c['sA']=V(-121+9*sw,.83+.02*j2,.05);c['bl']=V(-12+4*sw2+3.5*j2,0);c['fA']=V(-68-19*sw,.80+.03*abs(sw),0)
    c['hf']=V(9*S(a-.9)+4*j2)
    for q,k in ((1,'wgL'),(-1,'wgR')):c[k]=V(-3-7.0*C(2*a-1.0)+q*3.2*S(a-.2),4+3*C(2*a-1.3)+q*4*C(a-.5),0,-5.0*C(2*a-1.6),0,-5-8*C(2*a-1.9),0,-4-8*C(2*a-2.2))
    return c
def turn(t,m=False,T=.92):
    a=2*math.pi*t/T;l=max(0,S(a));r=max(0,-S(a));c=with_(BASEM if m else BASE);c['fL']+=V(-.02,-.03,0,10*l,.085*l);c['fR']+=V(.02,.03,0,10*r,.085*r);c['hip']+=V(-.050*S(a),-.035+.024*C(2*a),0);c['hipR']+=V(2,0,5.0*S(a));c['spn']+=V(3,0,-5.5*S(a));c['sA']+=V(-4*S(a-.5),-.02+.02*C(2*a-.6),0);c['bl']+=V(3*S(a-.9),0);c['fA']+=V(7*S(a-.7),0,0);c['hf']+=V(8*S(a-1.2))
    for q,k in ((1,'wgL'),(-1,'wgR')):c[k]+=V(4*S(a-.8)*q,3,0,3*S(2*a),0,5*S(a-1.2),0,5*S(a-1.5))
    return c
I0,IM=idle(0),idle(0,True);HIT=.86
def build(keys,m,back=0):
    """keys: [(시각, 몸, S 팔, M 덧쓰기)] → 이 방향의 열쇠. 끝의 'I' 는 대기 자세. back = 끝에서 칼팔·칼·빈팔 각도에 더할 바퀴(한 바퀴 돌아 제자리로)"""
    o=[]
    for i,k in enumerate(keys):
        if isinstance(k[1],str):
            b={a:v.copy() for a,v in (IM if m else I0).items()}
            if i and back:
                for n,x in zip(('sA','bl','fA'),back):b[n][0]+=360*x
        else:b={**k[1],**k[3 if m else 2]};b={a:np.atleast_1d(np.array(v,float)) for a,v in b.items()}
        o.append((k[0],b))
    return keyed(o)
def near(f,s,hip,front,back):
    """때리는 자리를 당긴다: 영웅은 거의 발밑(0.65~1.0)에 있다. 뒷발을 한 걸음 물리며 힘을 모으고, 앞발을 가까이 딛고 친 뒤 제자리로 돌아온다. 때마다 (물러나기 시작, 끝, 돌아오기 시작, 끝)"""
    u=lambda t,a,b:min(1.,max(0.,(t-a)/(b-a)));r=lambda t,k:float(smooth(u(t,k[0],k[1]))-smooth(u(t,k[2],k[3])))
    def g(t):
        c=f(t);h=s*r(t,hip);c['hip']=c['hip']-h*RX;b=s*r(t,front);c['fL']=c['fL']-V(b*RX[0],b*RX[2],0,0,0);d=s*r(t,back);up=.075*S(math.pi*u(t,back[0],back[1]))+.055*S(math.pi*u(t,back[2],back[3]));c['fR']=c['fR']-V(d*RX[0],d*RX[2],0,-14*S(math.pi*u(t,back[0],back[1])),-up);return c
    return g
# ================= 내려찍기: 왼손으로 겨누며 칼을 앞에서 크게 들어 머리 뒤로 넘기고, 크게 내디디며 땅에 박는다 =================
A1=[(0,'I'),
 (.16,dict(hip=(.06,-.075,-.02),hipR=(3,-4,2),spn=(8,-4,4),look=(4,2,0),jaw=(3,),fL=STL,fR=STR,shr=(-4,-3),**wing(-9,6,0,-4,2,-12,-4,-12)),
      dict(sA=(-116,.86,.04),bl=(-30,0),fA=(-68,.74,0),hf=(-12,)),
      dict(sA=(-68,.80,0),bl=(-33,0),fA=(-116,.80,0),hf=(-12,),hipR=(3,4,2),spn=(8,4,4))),
 (.31,dict(hip=(.02,-.03,-.07),spn=(1,-7,5),shr=(4,4)),
      dict(sA=(-58,.70,.12),bl=(22,.10),fA=(-38,.80,0),hf=(10,)),
      dict(sA=(-30,.72,.05),bl=(18,.06),fA=(-72,.70,.20),hf=(10,),spn=(1,7,5))),
 (.45,dict(fL=(.33,.12,28,13,.035),hip=(-.02,.015,-.10),hipR=(-3,-8,4),spn=(-4,-10,8),look=(-3,2,-2),jaw=(14,),shr=(8,6),**wing(13,10,0,-2,4,14,2,8)),
      dict(sA=(50,.74,.10),bl=(88,0),fA=(-20,.86,0),hf=(24,)),
      dict(sA=(30,.62,.06),bl=(80,0),fA=(-24,.80,.28),hf=(24,),hipR=(-3,8,4),spn=(-4,10,8))),
 (.62,dict(hip=(-.075,.02,-.14),hipR=(-4,-12,6),spn=(-6,-14,12),look=(-3,6,-4),jaw=(20,),fL=(.26,.08,32,4,.15),fR=STR,shr=(10,6),**wing(20,12,0,-5,5,24,4,14)),
      dict(sA=(92,.90,.05),bl=(136,-.10),fA=(-14,.88,0),hf=(30,)),
      dict(sA=(48,.60,.04),bl=(128,-.10),fA=(-12,.83,.24),hf=(30,),hipR=(-4,12,6),spn=(-6,14,12))),
 (.70,dict(hip=(-.06,.02,-.12),hipR=(-4,-13,6),spn=(-7,-15,13),fL=(.36,.18,38,-6,.20)),
      dict(sA=(98,.92,.05),bl=(148,-.12),fA=(-13,.88,0)),dict(sA=(53,.59,.04),bl=(140,-.12),fA=(-11,.83,.24),hipR=(-4,13,6),spn=(-7,15,13))),
 (.755,dict(hip=(.05,-.05,.02),hipR=(2,-2,0),spn=(-1,-5,3),fL=(.64,.47,46,-12,.11)),
      dict(sA=(92,.93,.04),bl=(134,-.04),fA=(-32,.84,0)),dict(sA=(60,.64,.03),bl=(126,-.04),fA=(-42,.78,.12),hipR=(2,2,0),spn=(-1,5,3))),
 (.80,dict(hip=(.15,-.18,.11),hipR=(9,5,-6),spn=(12,4,-7),look=(8,4,0),jaw=(26,),fL=(.76,.60,50,0,0),fR=(-.55,-.24,-35,12,0),shr=(4,0),**wing(14,10,0,0,0,10,0,10)),
      dict(sA=(64,.92,.04),bl=(84,.05),fA=(-66,.74,0)),dict(sA=(56,.76,.02),bl=(80,.05),fA=(-92,.80,0),hipR=(9,-5,-6),spn=(12,-4,-7))),
 (.835,{},dict(sA=(20,.82,.04),bl=(18,-.12)),dict(sA=(16,.66,.02),bl=(18,.12))),
 (HIT,dict(hip=(.20,-.36,.17),hipR=(17,10,-9),spn=(28,8,-15),look=(14,4,5),jaw=(28,),fR=(-.55,-.24,-35,26,0),shr=(-6,-4),**wing(-14,2,0,8,-6,-20,-12,-6)),
      dict(sA=(-33,.70,.04),bl=(-41,-.42),fA=(-104,.62,-.10),hf=(-8,)),dict(sA=(-38,.56,.02),bl=(-41,.36),fA=(-142,.84,-.12),hf=(-8,),hipR=(17,4,-9),spn=(28,8,-15))),
 (.90,dict(hip=(.215,-.43,.19),hipR=(20,11,-10),spn=(35,9,-18),jaw=(18,),shr=(-9,-6),**wing(-26,-2,0,4,-10,-34,-18,-16)),dict(sA=(-41,.68,.04),bl=(-34,-.45),fA=(-118,.60,-.12),hf=(-20,)),dict(sA=(-46,.56,.02),bl=(-35,.40),fA=(-160,.86,-.14),hf=(-22,),hipR=(20,4,-10),spn=(35,8,-18))),
 (.97,dict(hip=(.21,-.40,.185),spn=(32,9,-16),shr=(-6,-4)),dict(sA=(-39,.68,.04),bl=(-36,-.45),fA=(-112,.62,-.10),hf=(-12,)),dict(sA=(-44,.56,.02),bl=(-37,.40),fA=(-156,.86,-.14),hf=(-14,),spn=(32,8,-16))),
 (1.18,dict(hip=(.212,-.41,.187),hipR=(19,11,-9),spn=(33,9,-16),look=(12,5,3),jaw=(8,),fL=(.76,.60,50,0,0),fR=(-.55,-.24,-35,26,0),shr=(-7,-5),**wing(-18,3,0,-2,-6,-22,-12,-16)),
      dict(sA=(-40,.68,.04),bl=(-35.5,-.44),fA=(-106,.64,-.06),hf=(-6,)),dict(sA=(-45,.56,.02),bl=(-36.5,.39),fA=(-150,.86,-.10),hf=(-6,),hipR=(19,4,-9),spn=(33,8,-16))),
 (1.44,dict(hip=(.14,-.19,.09),hipR=(8,3,-4),spn=(15,4,-6),look=(5,3,0),jaw=(4,),fL=(.56,.38,38,8,.05),fR=(-.55,-.24,-35,6,0),shr=(0,0)),
      dict(sA=(-76,.80,.08),bl=(-32,.05),fA=(-78,.74,0),hf=(6,)),dict(sA=(-62,.82,0),bl=(-31,.04),fA=(-126,.86,0),hf=(6,),hipR=(8,-3,-4),spn=(15,-4,-6))),
 (1.64,dict(hip=(.10,-.05,.03),hipR=(2,0,0),spn=(5,1,0),fL=STL,fR=STR,**wing(-5,2,0,-2,0,-8,-4,-6)),dict(sA=(-98,.90,.04),bl=(-26,.02),fA=(-66,.79,0),hf=(4,)),dict(sA=(-60,.86,0),bl=(-26,.02),fA=(-114,.87,0),hf=(4,))),
 (1.92,'I')]
# ================= 휩쓸기: 허리를 끝까지 감았다가, 가장 깊게 내디디며 온몸을 뻗어 낮게 가로로 벤다. 왼쪽을 볼 때는 안에서 밖으로 뿌린다 =================
A2=[(0,'I'),
 (.18,dict(hip=(.05,-.06,0),hipR=(2,4,-2),spn=(6,5,-3),look=(2,2,0),jaw=(4,),fL=STL,fR=STR,shr=(-3,-3),**wing(-6,4,0,-3,0,-10,-4,-10)),
      dict(sA=(-112,.88,.06),bl=(-34,.20),fA=(-60,.80,0),hf=(-10,)),
      dict(sA=(-64,.82,.10),bl=(-34,.20),fA=(-118,.82,0),hf=(-10,),hipR=(2,-4,-2),spn=(6,-5,-3))),
 (.34,dict(hip=(.0,-.09,-.03),shr=(2,2)),
      dict(sA=(-128,.82,.05),bl=(-92,1.30),fA=(-46,.76,.08),hf=(8,)),
      dict(sA=(-92,.70,.40),bl=(-90,1.30),fA=(-124,.80,0),hf=(8,))),
 (.50,dict(fL=(.36,.15,28,10,.03),hip=(-.08,-.10,-.08),hipR=(0,-15,5),spn=(1,-14,8),look=(2,6,-3),jaw=(12,),shr=(6,4),**wing2((8,26,0,2,6,2,4,4),(14,2,0,0,-4,10,-6,8))),
      dict(sA=(-148,.80,0),bl=(-178,0),fA=(-30,.76,.12),hf=(20,)),
      dict(sA=(-132,.60,.48),bl=(-182,.06),fA=(-128,.80,0),hf=(16,),hipR=(0,15,5),spn=(1,14,8),look=(2,-4,-3))),
 (.64,dict(hip=(-.125,-.115,-.12),hipR=(0,-19,6),spn=(0,-18,11),look=(2,8,-5),jaw=(16,),fL=(.32,.13,31,3,.11),fR=STR,shr=(8,5),**wing2((11,32,0,3,8,6,6,6),(18,0,0,0,-6,16,-8,12))),
      dict(sA=(-155,.78,-.02),bl=(-196,-.12),fA=(-24,.77,.12),hf=(28,)),
      dict(sA=(-141,.60,.48),bl=(-198,-.04),fA=(-132,.80,0),hf=(22,),hipR=(0,19,6),spn=(0,18,11),look=(2,-5,-5))),
 (.71,dict(hip=(-.10,-.11,-.09),fL=(.46,.26,38,-7,.15)),dict(sA=(-157,.78,-.02),bl=(-200,-.14),fA=(-25,.77,.12)),dict(sA=(-143,.60,.48),bl=(-202,-.06),fA=(-133,.80,0))),
 (.765,dict(hip=(.06,-.17,.01),hipR=(4,-5,0),spn=(4,-10,1),fL=(.74,.53,47,-12,.09)),
      dict(sA=(-148,.84,.04),bl=(-180,.10),fA=(-48,.72,.06)),dict(sA=(-134,.70,.46),bl=(-180,.12),fA=(-140,.82,0),hipR=(4,5,0),spn=(4,10,1))),
 (.81,dict(hip=(.19,-.27,.12),hipR=(8,8,-5),spn=(8,2,-8),look=(5,2,0),jaw=(26,),fL=(.90,.68,50,0,0),fR=(-.55,-.24,-35,14,0),shr=(0,0)),
      dict(sA=(-122,.88,.10),bl=(-136,.72),fA=(-82,.64,0)),dict(sA=(-104,.76,.44),bl=(-134,.84),fA=(-150,.84,-.04),hipR=(8,-8,-5),spn=(8,-2,-8))),
 (.84,{},dict(sA=(-78,.84,.14),bl=(-72,1.16)),dict(sA=(-78,.66,.36),bl=(-70,1.34))),
 (HIT,dict(hip=(.30,-.36,.20),hipR=(10,15,-9),spn=(10,10,-14),look=(3,0,6),jaw=(28,),fR=(-.55,-.24,-35,28,0),shr=(-6,-4),**wing2((0,4,0,0,-4,-8,-8,2),(0,16,0,0,2,-6,0,0))),
      dict(sA=(-44,.84,.10),bl=(-22,.30),fA=(-122,.60,-.10),hf=(-10,)),dict(sA=(-40,.66,.20),bl=(-22,.36),fA=(-160,.86,-.10),hf=(-10,),hipR=(10,0,-9),spn=(10,4,-14))),
 (.90,{},dict(sA=(-30,.86,.04),bl=(-9,-.10)),dict(sA=(-22,.74,.08),bl=(-8,.20))),
 (.95,dict(hip=(.34,-.37,.22),hipR=(10,20,-10),spn=(10,15,-15),look=(2,2,6),fL=(.90,.68,50,0,0),shr=(-7,-5),**wing2((-10,-4,0,-3,-8,-18,-14,-6),(-6,26,0,2,6,-12,4,-6))),
      dict(sA=(-22,.88,-.02),bl=(0,-.42),fA=(-134,.60,-.14),hf=(-24,)),dict(sA=(-12,.80,.02),bl=(1,.05),fA=(-172,.88,-.12),hf=(-24,),hipR=(10,-4,-10),spn=(10,0,-15))),
 (1.06,dict(hip=(.335,-.36,.215),jaw=(13,)),dict(sA=(-19,.89,-.05),bl=(5,-.55),fA=(-130,.61,-.12),hf=(-16,)),dict(sA=(-9,.82,0),bl=(5,-.02),fA=(-170,.88,-.12),hf=(-16,))),
 (1.22,dict(hip=(.32,-.345,.205),hipR=(9,18,-9),spn=(9,14,-13),look=(2,3,4),jaw=(6,),fR=(-.55,-.24,-35,28,0),fL=(.90,.68,50,0,0),shr=(-5,-4),**wing2((-8,2,0,-3,-4,-16,-8,-8),(-6,20,0,0,2,-12,0,-8))),
      dict(sA=(-22,.88,-.03),bl=(2,-.48),fA=(-122,.63,-.08),hf=(-6,)),dict(sA=(-12,.81,0),bl=(3,0),fA=(-162,.87,-.08),hf=(-6,),hipR=(9,-4,-9),spn=(9,0,-13))),
 (1.48,dict(hip=(.18,-.17,.10),hipR=(5,6,-4),spn=(6,6,-5),look=(2,3,0),fL=(.62,.40,38,9,.06),fR=(-.55,-.24,-35,8,0),shr=(0,0)),
      dict(sA=(-50,.84,.08),bl=(-14,.02),fA=(-84,.72,0),hf=(6,)),dict(sA=(-40,.86,0),bl=(-12,.02),fA=(-130,.86,0),hf=(6,),hipR=(5,-5,-4),spn=(6,-5,-5))),
 (1.68,dict(hip=(.11,-.05,.03),hipR=(1,0,0),spn=(3,2,-1),fR=STR,fL=STL,**wing(-3,3,0,-1,0,-5,-2,-4)),dict(sA=(-94,.90,.04),bl=(-22,0),fA=(-68,.78,0),hf=(4,)),dict(sA=(-57,.87,0),bl=(-22,0),fA=(-116,.87,0),hf=(4,))),
 (1.92,'I')]
# ================= 포효: 움츠려 불을 모았다가, 칼을 머리 위로 크게 돌려 옆으로 뿌리며 두 팔과 날개를 활짝 편다 =================
REL=.98
C1=[(0,'I'),
 (.26,dict(hip=(.08,-.09,-.02),hipR=(6,2,0),spn=(12,0,0),look=(12,0,0),jaw=(0,),fL=STL,fR=STR,shr=(-4,-4),**wing(-10,-22,0,2,-10,-16,-14,-14)),
      dict(sA=(-104,.84,.10),bl=(-28,.04),fA=(-80,.68,.16),hf=(-22,)),dict(sA=(-72,.78,.08),bl=(-28,.04),fA=(-100,.72,.12),hf=(-22,))),
 (.52,dict(hip=(.06,-.20,-.03),hipR=(9,4,0),spn=(19,0,0),look=(20,0,0),jaw=(0,),shr=(2,2),**wing(-14,-40,0,4,-20,-24,-22,-20)),
      dict(sA=(-92,.72,.16),bl=(-30,.06),fA=(-104,.60,.28),hf=(-44,)),dict(sA=(-84,.70,.20),bl=(-29,.06),fA=(-84,.62,.24),hf=(-44,))),
 (.80,dict(hip=(.055,-.22,-.035),hipR=(10,4,0),spn=(21,0,0),look=(22,0,0),shr=(5,5),**wing(-15,-43,0,4,-22,-26,-24,-22)),
      dict(sA=(-88,.70,.18),bl=(-31,.06),fA=(-110,.58,.30),hf=(-50,)),dict(sA=(-88,.68,.22),bl=(-30,.06),fA=(-78,.60,.26),hf=(-50,))),
 (.89,dict(hip=(.08,-.06,.01),hipR=(-1,2,0),spn=(2,-4,0),look=(6,0,0),jaw=(14,),fL=(.44,.22,30,0,.02),fR=(-.60,-.28,-38,0,0),**wing(6,0,0,2,0,0,-6,4)),
      dict(sA=(-112,.86,.10),bl=(62,.10),fA=(-44,.72,.16),hf=(10,)),dict(sA=(-46,.84,.10),bl=(-34,.04),fA=(-118,.74,.12),hf=(10,))),
 (REL,dict(hip=(.05,-.06,.03),hipR=(-6,-2,0),spn=(-11,-6,0),look=(-10,0,0),jaw=(35,),fL=(.52,.26,34,0,0),fR=(-.64,-.32,-40,0,0),shr=(9,9),**wing(22,8,0,4,4,26,4,20)),
      dict(sA=(-142,.84,.04),bl=(178,.02),fA=(2,.76,.05),hf=(42,)),dict(sA=(-12,.95,.05),bl=(-14,0),fA=(-146,.76,.04),hf=(28,))),
 (1.10,dict(hip=(.05,-.045,.034),hipR=(-7,-2,0),spn=(-14,-7,0),look=(-14,0,0),jaw=(38,),shr=(12,12),**wing(26,10,0,6,6,34,6,26)),
      dict(sA=(-149,.83,.02),bl=(200,-.02),fA=(9,.77,.03),hf=(52,)),dict(sA=(-5,.95,.03),bl=(-2,0),fA=(-153,.76,.02),hf=(34,))),
 (1.62,dict(hip=(.05,-.06,.026),hipR=(-6,-2,0),spn=(-11,-6,0),look=(-11,0,0),jaw=(33,),fL=(.52,.26,34,0,0),fR=(-.64,-.32,-40,0,0),shr=(9,9),**wing(22,11,0,5,5,28,5,21)),
      dict(sA=(-146,.83,.02),bl=(196,0),fA=(5,.77,.03),hf=(46,)),dict(sA=(-9,.94,.03),bl=(-6,0),fA=(-150,.76,.02),hf=(30,))),
 (1.94,dict(hip=(.085,-.07,-.005),hipR=(0,0,0),spn=(2,0,0),look=(2,0,0),jaw=(8,),fL=(.40,.19,28,6,.04),fR=(-.58,-.26,-36,0,0),shr=(1,1),**wing(6,4,0,0,2,2,0,2)),
      dict(sA=(-122,.90,.05),bl=(68,.06),fA=(-44,.80,0),hf=(16,)),dict(sA=(-46,.90,0),bl=(-20,0),fA=(-122,.84,0),hf=(12,))),
 (2.24,'I')]
def shake(f,a,b,amp=1.):
    """포효하는 동안 몸통과 머리가 떨린다"""
    def g(t):
        c=f(t);k=amp*smooth((t-a)/.06)*(1-smooth((t-b+.25)/.25))
        if k>0:s=S(t*2*math.pi*11);s2=S(t*2*math.pi*7.3+1);c['look']=c['look']+V(1.6*s,3.0*s2,1.5*s)*k;c['spn']=c['spn']+V(.8*s,.9*s2,0)*k;c['jaw']=c['jaw']+V(2.2*s2)*k;c['fA']=c['fA']+V(.8*s2,0,0)*k;c['sA']=c['sA']+V(.6*s,0,0)*k;c['hf']=c['hf']+V(3*s)*k
        return c
    return g
# ================= 피격: 큰 몸이 밀렸다가 버틴다 =================
H1=[(0,'I'),
 (.06,dict(hip=(.05,.0,-.08),hipR=(-6,-5,4),spn=(-12,-6,7),look=(6,2,5),jaw=(22,),fR=(-.52,-.22,-36,8,0),shr=(8,8),**wing(10,6,0,-3,-2,10,-10,10)),
      dict(sA=(-118,.90,.04),bl=(-28,0),fA=(-42,.80,0),hf=(18,)),dict(sA=(-52,.86,0),bl=(-30,0),fA=(-122,.82,0),hf=(18,))),
 (.16,dict(hip=(.02,-.03,-.16),hipR=(-9,-10,6),spn=(-15,-10,12),look=(-6,4,9),jaw=(26,),fR=(-.55,-.34,-38,12,.05),fL=(.36,.16,25,-9,0),shr=(10,10),**wing(14,10,0,-6,0,20,-8,15)),
      dict(sA=(-126,.84,.04),bl=(-38,0),fA=(-24,.80,0),hf=(34,)),dict(sA=(-44,.88,0),bl=(-24,0),fA=(-130,.78,0),hf=(30,))),
 (.27,dict(hip=(.02,-.09,-.15),hipR=(-2,-8,3),spn=(-4,-7,6),look=(4,4,4),jaw=(11,),fR=(-.56,-.40,-38,0,0),fL=STL,shr=(3,3)),dict(sA=(-122,.86,.04),bl=(-32,0),fA=(-40,.78,0),hf=(14,)),dict(sA=(-52,.86,0),bl=(-28,0),fA=(-124,.80,0),hf=(14,))),
 (.42,dict(hip=(.05,-.08,-.11),hipR=(5,-4,0),spn=(9,0,-2),look=(8,2,-1),jaw=(4,),shr=(-3,-3),**wing(-6,14,0,0,2,-18,-8,-14)),
      dict(sA=(-114,.90,.04),bl=(-21,0),fA=(-68,.76,0),hf=(-10,)),dict(sA=(-66,.84,0),bl=(-24,0),fA=(-114,.84,0),hf=(-10,))),
 (.62,dict(hip=(.08,-.03,-.05),hipR=(2,-2,0),spn=(3,0,-1),fR=(-.55,-.31,-37,8,.045)),{},{}),
 (.84,'I')]
# ================= 사망: 휘청이며 버티다 무릎이 꺾여 왼손으로 땅을 짚고, 고개가 떨어진다. 그 뒤 게임이 재로 허문다 =================
DD=2.7
D1=[(0,'I'),
 (.11,dict(hip=(.05,.0,-.10),hipR=(-9,-6,5),spn=(-15,-8,9),look=(-10,2,8),jaw=(32,),fR=STR,fL=STL,shr=(10,10),**wing(20,8,0,-6,0,28,-6,20)),dict(sA=(-130,.86,.04),bl=(-36,0),fA=(-14,.80,0),hf=(40,)),dict(sA=(-36,.90,0),bl=(-22,0),fA=(-134,.78,0),hf=(34,))),
 (.34,dict(hip=(.03,-.05,-.16),hipR=(-5,-6,3),spn=(-10,-6,7),look=(-4,2,8),jaw=(26,),fR=(-.57,-.42,-38,0,0),shr=(6,6)),dict(sA=(-122,.84,.04),bl=(-40,0),fA=(-26,.78,0),hf=(26,)),dict(sA=(-48,.86,0),bl=(-32,0),fA=(-126,.80,0),hf=(22,))),
 (.60,dict(hip=(.06,-.13,.03),hipR=(8,4,-3),spn=(10,2,-4),look=(12,2,2),jaw=(10,),fL=(.50,.25,24,4,0),fR=(-.57,-.42,-38,24,0),shr=(-2,-2),**wing(6,10,-6,-6,0,8,-8,4)),dict(sA=(-104,.84,.06),bl=(-38,0),fA=(-56,.76,0),hf=(4,)),dict(sA=(-66,.80,0),bl=(-36,0),fA=(-108,.82,0),hf=(4,))),
 (.90,dict(hip=(.08,-.27,.12),hipR=(8,6,-4),spn=(14,2,-9),look=(18,2,-4),jaw=(16,),fL=(.50,.25,24,6,0),fR=(-.55,-.50,-24,52,0),kn=(14,2),kp=(.12,-.35),**wing(-8,8,-10,-12,0,4,-12,-4)),dict(sA=(-102,.80,.06),bl=(-28,0),fA=(-62,.84,0),hf=(10,)),dict(sA=(-66,.78,0),bl=(-24,0),fA=(-104,.84,0),hf=(10,))),
 (1.12,dict(hip=(.08,-.455,.20),hipR=(5,8,-6),spn=(17,2,-17),look=(22,0,-12),jaw=(20,),fL=(.50,.25,24,8,0),fR=(-.52,-.58,-14,70,0),kn=(12,-8),kp=(.12,-1.1),shr=(4,8),**wing(-16,6,-16,-14,2,8,-10,-6)),dict(sA=(-104,.80,.06),bl=(-14,0),fA=(-68,.90,.05),hf=(34,)),dict(sA=(-72,.80,.05),bl=(-10,0),fA=(-98,.88,0),hf=(34,))),
 (1.24,dict(hip=(.08,-.435,.195),hipR=(4,8,-5),spn=(15,2,-15),look=(18,0,-10),jaw=(12,),shr=(2,6)),{},{}),
 (1.56,dict(hip=(.08,-.46,.19),hipR=(6,8,-6),spn=(19,1,-19),look=(23,-4,-20),jaw=(9,),shr=(6,10),**wing(-12,5,-18,-10,2,12,-6,2)),dict(sA=(-106,.79,.06),bl=(-13,0),fA=(-71,.89,.05),hf=(40,)),dict(sA=(-75,.79,.05),bl=(-9,0),fA=(-96,.87,0),hf=(40,))),
 (2.06,dict(hip=(.08,-.468,.185),hipR=(7,8,-7),spn=(20,0,-23),look=(24,-6,-30),jaw=(14,),fL=(.50,.25,24,10,0),fR=(-.52,-.59,-14,72,0),shr=(9,13),**wing2((-10,4,-20,-9,2,16,-6,4),(-8,6,-18,-8,3,14,-6,2))),dict(sA=(-108,.78,.06),bl=(-12,0),fA=(-74,.88,.05),hf=(44,)),dict(sA=(-78,.78,.05),bl=(-8,0),fA=(-94,.86,0),hf=(44,))),
 (DD,dict(hip=(.08,-.47,.18),hipR=(7,8,-7),spn=(21,0,-24),look=(24,-6,-33),jaw=(16,),shr=(10,14),**wing2((-11,4,-21,-9,2,16,-6,5),(-9,6,-19,-8,3,14,-6,3))),dict(sA=(-108.5,.78,.06),bl=(-12,0),fA=(-74.5,.88,.05),hf=(45,)),dict(sA=(-78.5,.78,.05),bl=(-8,0),fA=(-93.5,.86,0),hf=(45,)))]
def spec(R):
    ch=[]
    for s in 'LR':
        for k in range(3):ch.append(dict(b=[f'pf{k}t{s}'],w=13.5-.8*k,c=5.2,g=.06,wind=.7,flap=1.0,ff=6.2,r=0,max=17,floor=False,ph=round(.5*k+(1.1 if s=='L' else 0),2)))   # 날개막 끝이 한 박자 늦게 따라온다
    J,T=R.J,R.T;tails={n:[float(x) for x in (T[n]-J[n])] for c in ch for n in c['b']}
    kick={'hips':[.12,.10,.08,9,.42],'spine':[.24,.20,.13,10,.38],'chest':[.32,.28,.20,11,.34],'neck':[-.18,-.16,0,12,.3],'head':[-.50,-.42,.16,12,.28],'jaw':[.7,0,0,14,.25],'waL':[.26,.30,.32,7,.3],'waR':[.26,.30,-.32,7,.3],'wcL':[.18,.42,.24,6.4,.26],'wcR':[.18,.42,-.24,6.4,.26],'armL':[.34,.26,.18,8,.35]}
    F=[dict(b='head',p=[0,.215,.03],tex='fA',h=.64,ph=0.,push=-.06),dict(b='head',p=[.085,.12,-.12],tex='fB',h=.46,ph=1.3),dict(b='head',p=[-.085,.12,-.12],tex='fB',h=.46,ph=2.2),dict(b='neck',p=[0,.07,-.19],tex='fA',h=.60,ph=2.7),
       dict(b='chest2',p=[.21,.19,-.12],tex='fB',h=.46,ph=.6),dict(b='chest2',p=[-.21,.19,-.12],tex='fB',h=.46,ph=3.4),dict(b='chest2',p=[0,.08,-.235],tex='fA',h=.60,ph=1.9)]
    for i,z in enumerate((.56,.84,1.12,1.38,1.62,1.84)):F.append(dict(b='sword',p=[0,.03,z],tex='fB' if i%2 else 'fA',h=[.40,.44,.50,.52,.50,.40][i],ph=.9*i,blade=1,push=.05))
    return dict(chains=ch,tails=tails,cols=[],kick=kick,wings=dict(L='waL',R='waR',base=28,lift=7,tau=.18,keep=.4,far=dict(lift=-20,hand=10,fan=8,near=6,atk=.4,scale=.80,top=44,topAtk=34,az=[46,62])),turn=dict(b=[['spine',.25],['chest',.3],['chest2',.3],['head',.80]],max=.50,atk=.55,root=.50,rootAtk=.62,rootWalk=.16),flames=F)
NR1=dict(hip=(.14,.44,1.20,1.66),front=(.26,.52,1.24,1.62),back=(.20,.40,1.40,1.70))
NR2=dict(hip=(.14,.48,1.24,1.70),front=(.28,.54,1.28,1.66),back=(.20,.40,1.44,1.74))
CLIPS=dict(atk1=lambda m:near(build(A1,m),.54 if m else .46,**NR1),atk2=lambda m:near(build(A2,m),.54 if m else .46,**NR2))
def author(R,verbose=True):
    import os
    B=Body(R);out={};meta={};a_={'hit':HIT,'snap':.70,'aim':60};c_={'hit':REL,'snap':.82};L=[]
    for m in (0,1):
        x='m' if m else '';L+=[('idle'+x,lambda t,m=m:idle(t,m),TI,True,{}),('walk'+x,lambda t,m=m:walk(t,m),WK['T'],True,{'speed':WK['v']}),('turn'+x,lambda t,m=m:turn(t,m),.92,True,{}),('atk1'+x,CLIPS['atk1'](m),1.92,False,a_),('atk2'+x,CLIPS['atk2'](m),1.92,False,a_),('cast'+x,shake(build(C1,m),REL,1.80),2.24,False,c_),('hit'+x,build(H1,m),.84,False,{}),('death'+x,build(D1,m),DD,False,{})]
    only=os.environ.get('ONLY')
    for n,f,d,lp,mt in L:
        if only and n not in only.split(','):continue
        def g(t,f=f,m=n.endswith('m')):c=f(t);c['m']=m;c['_t']=t;return c
        B.wt={};B.seen={};B.wlo=9.;B.klo=9.;c,P,W=bake(B,g,d,lp);out[n]=c;meta[n]=dict(loop=int(lp),**mt)
        if verbose:
            tip=[p['sword']+w['sword']@V(0,0,1.99) for p,w in zip(P,W)];ys=[t[1] for t in tip];i=int(np.argmin(ys));qv=max(((np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max(),b) for b,(_,q) in c[1].items() if b[:2] in('sp','ch','hi','ar','fo','th','sh','ne','he','ha','sw')))
            print(n.ljust(6),'칼끝 최저 %.2f@%.2f'%(ys[i],i/30),'날개 %.2f'%B.wlo,'무릎 %.2f'%B.klo,'가장 빠른 칸 %d %s'%qv,'| 가장 짧게 보임',{k:min(v) for k,v in B.seen.items()},'| 못 닿음',{k:(max(v,key=lambda a:a[1]),len(v)) for k,v in B.wt.items()})
    return out,dict(clips=meta,**spec(R))
