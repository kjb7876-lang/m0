"""숨이 끊긴 전령의 그림자 동작. 숨이 고르지 않다: 한참 멎어 있다가 짧게 들이켜고, 떨고, 여러 번 끊기며 새어 나간다. 몸은 떠서 흐르고 자락은 땅 쪽 끝에서부터 위로 늦게 물결친다. 흰 손가락은 저 혼자 꿈틀댄다.
조종값: br 숨(0 빈 속 ~ 1 가득), E 소매에서 나온 팔 길이(m, 음수면 소매 속으로 숨음), zg 긴 팔의 꺾임, cl 움켜쥠, tw 손가락 꿈틀(다섯), Ep 풀린 종이 길이(m), pc 종이 말림(도), bow 두건 숙임"""
from paths27 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9]
from cmo import *
S_,C_=math.sin,math.cos;PI2=2*math.pi;HIT=.86;REL=.98;FL=.09
VIS=dict(S=[1],SR=[2],SA=[3],SG=[4],F=[5],B=[6],K=[7],KB=[10]);WINGS=[];CI={}
NEX,NPP,SEG,PSEG=4,6,.205,68/430.;EX=[f'ex{i+1}' for i in range(NEX)];PP=[f'pp{i}' for i in range(NPP)]
class HKin(Kin):
    """뼈마다 '제 부모가 뻗은 쪽으로 밀기'(이름_s)와 '부모 자리에서 옮기기'(이름_t)를 더한 풀이"""
    def solve(s,v,c):
        B=s.base[v];R=s.R;W={};P={};Lq={};Lp={}
        for n in s.bn:
            pa=R.P[n];a,p=B[n]
            if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);Lp[n]=P[n];continue
            z=R.J[n][2]-R.J[pa][2];l=Rz(math.degrees(a)+float(np.ravel(c.get(n,0.))[0]));o=np.r_[p,z]
            if n=='hips':o=o+np.array([float(np.ravel(c.get('x',0.))[0]),float(np.ravel(c.get('y',0.))[0]),0.])
            if n+'_s' in c:o=o+nz(R.T[pa]-R.J[pa])*float(np.ravel(c[n+'_s'])[0])
            if n+'_t' in c:t=np.ravel(c[n+'_t']);o=o+W[pa].T@np.array([t[0],t[1] if len(t)>1 else 0.,0.])      # 화면 쪽으로 옮기기
            Lq[n]=l;Lp[n]=o;W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
        return Lq,Lp,W,P
def add(a,b):
    o={k:np.atleast_1d(np.asarray(v,float)).copy() for k,v in a.items()}
    for k,v in b.items():
        v=np.atleast_1d(np.asarray(v,float))
        if k in o:n=max(len(o[k]),len(v));x=np.zeros(n);x[:len(o[k])]+=o[k];x[:len(v)]+=v;o[k]=x
        else:o[k]=v.copy()
    return o
CU=dict(f1=(16,46),f2=(9,42),f3=(-5,-30),f4=(-14,-46),f5=(-30,-58));OP=dict(f1=(-13,-6),f2=(-8,-4),f3=(0,0),f4=(7,4),f5=(15,8))      # 움켜쥠 · 벌림(SA·SG 의 아래로 늘어진 손 기준)
CUS=dict(f1=(-14,-34),f2=(-12,-34),f3=(-10,-36),f4=(-10,-38),f5=(-12,-40))      # S 의 가슴 앞 손: 손바닥 쪽(아래)으로 오므린다
def rig(c,v):
    """조종값 → 뼈"""
    g=lambda k:float(np.ravel(c.get(k,0.))[0]);o={k:x for k,x in c.items() if k not in('br','E','zg','cl','tw','Ep','pc','pw')};br,E,z,cl=g('br'),g('E'),g('zg'),g('cl');A=lambda n,d:o.__setitem__(n,np.atleast_1d(o.get(n,0.)).astype(float)[:1]+d)
    s=[max(-SEG-.02,E-(NEX+1-k)*SEG) for k in range(1,NEX+1)]+[E];prev=0.
    for i,n in enumerate(EX+['foreN']):o[n+'_s']=s[i]-prev;prev=s[i]
    if E>.02:
        out=[np.clip((x+.03)/.05,0,1) for x in s];w=[1,-1.55,1.35,-1.25,.75]      # 소매 밖으로 나온 마디만 꺾인다
        for i,n in enumerate(EX+['foreN']):A(n,z*w[i]*out[i])
    tw=np.r_[np.ravel(c.get('tw',np.zeros(5))),np.zeros(5)][:5]
    for i,f in enumerate(('f1','f2','f3','f4','f5')):
        a,b=(CUS if v in('S','F','SR') else CU)[f];p,q=OP[f];k=max(cl,0);m=max(-cl,0) if v not in('S','F','SR') else max(-cl,0)*.5;A(f+'a',a*k+p*m+tw[i]);A(f+'b',b*k+q*m+tw[i]*1.5)
    Ep,pc,pw=g('Ep'),g('pc'),np.ravel(c.get('pw',np.zeros(2)));s=[max(0.,Ep-(NPP-k)*PSEG) for k in range(NPP)];prev=0.
    for i,n in enumerate(PP):
        o[n+'_s']=s[i]-prev;prev=s[i];k=np.clip(Ep-(NPP-i)*PSEG+.12,0,.12)/.12 if i else 1.;A(n,(pc*(.35+.22*i)+(pw[0]*S_(pw[1]-i*1.05) if len(pw)>1 else 0.))*k)
    return o
Z={k:0 for k in ['x','hips','chest','head','sk','armN','sleN','handN','foreN','armF','foreF','wpn','br','E','zg','cl','Ep','pc']};Z.update(tw=(0,)*5,pw=(0,0),head_t=(0,0),wpn_t=(0,0),armN_t=(0,0),armF_t=(0,0),foreN_t=(0,0));P0=dict(Z,y=FL)
KREF=[None]
def pts(K,v,c,hw=None):
    """두건 꼭대기·목·엉덩이·손·두루마리 자리(m)"""
    R=K.R;_,_,W,P=K.solve(v,{k:np.atleast_1d(np.asarray(x,float)) for k,x in c.items()});e=lambda n:(P[n]+W[n]@(R.T[n]-R.J[n]))[:2]
    return np.r_[e('head')*1.15,P['head'][:2]*1.0,P['hips'][:2]*.9,P['handN'][:2]*(HW[0] if hw is None else hw),P['wpn'][:2]*HW[1],e('wpn')*.22]
HW=[.42,.55]
SIG=dict(x=.045,y=.045,hips=3.,chest=4.5,head=9.,armN=14.,sleN=14.,armF=14.,foreF=16.,wpn=16.,hx=.03,hy=.05)
def meet(K,vA,cA,vB,cB,wa=1.,wb=1.,hw=None):
    """원화를 바꾸기 직전·직후 자세를 서로 조금씩 끌어당겨 두건·손·무기 자리가 이어지게(가우스-뉴턴). wa/wb: 앞·뒤 자세가 움직여도 되는 폭"""
    N=list(SIG);n=len(N);x=np.zeros(2*n);F9=lambda v,k:.22 if v=='SG' and k in('armF','foreF','wpn') else 1.;sg=np.r_[[SIG[k]*wa*F9(vA,k) for k in N],[SIG[k]*wb*F9(vB,k) for k in N]]
    def ap(c,d):
        c={k:np.atleast_1d(np.asarray(v,float)).copy() for k,v in c.items()}
        for k,q in zip(N,d):
            if k in('hx','hy'):h=np.zeros(2);h[0 if k=='hx' else 1]=q;c['head_t']=c.get('head_t',np.zeros(2))+h
            else:c[k]=c.get(k,np.zeros(1))+q
        return c
    f=lambda x:np.r_[(pts(K,vA,rig(ap(cA,x[:n]),vA),hw)-pts(K,vB,rig(ap(cB,x[n:]),vB),hw))/.035,x/sg]
    for _ in range(4):
        r=f(x);J=np.empty((len(r),2*n))
        for k in range(2*n):h=sg[k]*.02;y=x.copy();y[k]+=h;J[:,k]=(f(y)-r)/h
        x=x-np.linalg.lstsq(J,r,rcond=None)[0]
    return ap(cA,x[:n]),ap(cB,x[n:])
def play(parts,ex=None,segs=None,wide=None):
    def same(p):
        L=[(t,{n:np.atleast_1d(np.asarray(x,float)) for n,x in {**P0,**d}.items()}) for t,d in p];m={n:max(len(d[n]) for _,d in L) for n in L[0][1]};return [(t,{n:np.r_[x,np.zeros(m[n]-len(x))] for n,x in d.items()}) for t,d in L]
    pp=[same(p) for p in parts]
    if segs and KREF[0] is not None:
        for i in range(1,len(segs)):
            if segs[i][1]==segs[i-1][1]:continue
            a,b=meet(KREF[0],segs[i-1][1],pp[i-1][-1][1],segs[i][1],pp[i][0][1],*(wide or {}).get(i,(1.,1.)));pp[i-1][-1]=(pp[i-1][-1][0],a);pp[i][0]=(pp[i][0][0],b)
    Q=[keyed(p) for p in pp]
    def f(t,i):c=Q[i](t);return add(c,ex(t,i)) if ex else c
    return f
B4=lambda x:smooth(x)
def env(t,K):
    """[(시각, 값)] 를 부드럽게"""
    return float(track([(a,b) for a,b in K],t)[0])
def shake(t,f,p=0.):return S_(PI2*f*t+p)*.62+S_(PI2*f*1.37*t+p*2.1+1.)*.38
def bow_(c,k,v):
    """k: 0 멀쩡 ~ 1 깊이 숙임(앞에서 볼 때는 두건이 아래로 내려오고 커진다)"""
    return c
# ================= 숨 =================
TI=6.4
BR=[(0,.0),(1.55,-.06),(1.74,.70),(1.80,.62),(2.12,.60),(2.28,1.04),(2.36,.97),(3.30,.99),(3.48,.70),(3.62,.76),(3.98,.72),(4.16,.36),(4.30,.43),(4.62,.38),(4.86,.05),(5.0,.10),(TI,.0)]
def breath(t):return env(t%TI,BR)
def tremor(t):
    """들이켠 숨을 참는 동안의 떨림"""
    t=t%TI;return smooth((t-1.72)/.10)*(1-smooth((t-3.35)/.25))*(.55+.45*smooth((t-2.2)/.2))+.45*smooth((t-4.25)/.1)*(1-smooth((t-4.7)/.2))
def twitch(t,T,L):
    """[(시각, 손가락, 크기)]: 툭 튀고 되돌아온다"""
    o=np.zeros(5)
    for a,i,m in L:
        d=(t-a+T/2)%T-T/2
        if d>-.05:o[i]+=m*(smooth((d+.05)/.05)*math.exp(-max(d,0)/.13)-.28*math.exp(-((d-.30)/.09)**2))
    return o
def idle(v):
    """빈 채로 멎어 고개를 떨군다 → 훅 들이켜며 어깨가 솟고 두건이 들린다 → 떨며 참다가 한 번 더 들이켠다 → 세 번에 끊겨 새어 나간다"""
    side=v=='S';g=-1 if v=='B' else 1;TWI=[(.55,4,-22),(.62,3,-14),(1.02,2,18),(1.12,1,14),(2.55,3,-16),(2.68,4,-15),(3.75,1,16),(3.84,2,14),(4.95,4,-26),(5.05,3,-20),(5.14,2,-14),(5.85,1,15)]
    def f(t,i):
        a=PI2*t/TI;b=2*a;q=breath(t);q1=breath(t-.05);q2=breath(t-.12);tr=tremor(t);k=shake(t,8.4)*tr
        gasp=math.exp(-((t-1.77)/.10)**2)+.62*math.exp(-((t-2.31)/.09)**2);p=q-.42;p1=q1-.42;p2=q2-.42      # 들이켜는 순간 턱이 들린다. p: 숨의 가운데를 0 으로
        c=dict(Z,y=FL+.014*S_(b+.4)+.062*p+.003*k,x=.016*S_(a+.6)-.020*p,hips=.7*S_(a-.2)+1.5*p1*(1 if side else 0),chest=.9*S_(a-.8)+4.6*p1*(1 if side else .3)+.45*k,head=(1.1*S_(a-1.5)+9.5*p2+9.5*gasp*(1 if side else .55)+1.3*shake(t,8.4,.7)*tr-2.)*g,
            armN=1.2*S_(b-1.)-6.5*p1*(1 if side else 1.1)-1.*k,sleN=1.3*S_(b-1.6)-5.0*p2-1.4*shake(t,8.4,1.1)*tr,handN=2.2*S_(a-1.9)+4.5*p2+2.8*shake(t,9.1,.4)*tr,armF=(1.1*S_(a-.4)+4.2*p1)*(1 if v!='B' else -1),foreF=1.4*S_(a-1.)+2.6*p2+1.4*shake(t,8.4,2.)*tr,wpn=1.8*S_(b-1.4)-2.4*p2+1.2*shake(t,8.4,2.6)*tr,sk=1.2*S_(a-1.2)+.9*p2,br=q,
            armN_t=(0,.030*p1+.010*gasp),armF_t=(0,.030*p1+.010*gasp),head_t=(0,.010*p2 if side else .026*p2+.016*gasp),
            tw=twitch(t,TI,TWI)+np.array([1.8*S_(b*1.+j*1.3) for j in range(5)]),cl=.10+.14*q2)
        if v=='B':c['armN']=c['armN']*-1.*.9+0;c['sleN']=c['sleN']*-.8;c['cl']=c['cl']-.1
        return rig(c,v)
    return f
# ---- 자락 물결: 땅 쪽 끝에서 시작해 위로 올라온다
def wave(T,amp,per,ph=0.,n=26,k=None,lift=0.,ka=1.,loop=True,envl=None):
    """사슬마다 [시각, 뿌리, 가운데, 끝]. 끝마디가 먼저, 뿌리는 한 박자 반 늦게. amp (뿌리, 가운데, 끝)"""
    o={}
    for nm,c in CI.items():
        if nm[0] not in 'kc' or nm=='cape':continue
        cl=nm[0]=='c';j=int(nm[1]);p0=ph+(j*.62 if cl else 1.6+j*.55);m=1. if cl else ka;li=lift*(.25 if nm=='k0' else 1.);sg=-1 if (cl and j>=4) or nm=='k4' else 1;L=[]
        for t in np.linspace(0,T,n):
            w=PI2*t/per;e=1. if envl is None else envl(t);u=lambda lag:S_(w-p0-lag)
            L.append([round(float(t),3)]+[round(float((amp[q]*u((2-q)*.85)+li*((.55,.80,1.05) if cl else (.12,.36,.62))[q]*(-1 if not(cl and j>=3 or nm=='k4') else 1))*m*e),2) for q in range(3)])
        o[c]=L
    return o
def breathgrow(T,f,amp=.045,n=54,bone='chest'):return {bone:[[round(float(t),3),round(1+amp*f(t),4)] for t in np.linspace(0,T,n)]}
# ================= 걷기: 숨이 끊겨 멈칫 → 두루마리 쥔 손이 먼저 낚아채여 → 몸이 쏠려 가고 → 자락이 뒤늦게 따라온다 =================
TW,VW=1.44,1.06
def loopk(K,T):
    """한 바퀴 열쇠(0~1) → 앞뒤로 이어 붙인 (시각, 값)"""
    return [((u+q)*T,d) for q in(-1,0,1) for u,d in K]
WS=[(.00,dict(x=-.02,y=FL-.050,hips=-3,chest=-3,head=-11,armN=-3,sleN=-4,handN=2,armF=9,foreF=4,wpn=2,sk=3,br=-.25,cl=.05)),(.13,dict(x=-.13,y=FL-.062,hips=-2,chest=-2,head=-5,armN=-4,sleN=-6,handN=4,armF=11,foreF=7,wpn=-6,sk=4,br=-.30,cl=.25)),
    (.22,dict(x=-.165,y=FL-.040,hips=-3,chest=-6,head=6,armN=-9,sleN=-12,handN=8,armF=50,foreF=26,wpn=-46,sk=2,br=.55,cl=.6)),(.31,dict(x=-.09,y=FL+.012,hips=-10,chest=-12,head=10,armN=-22,sleN=-26,handN=16,armF=62,foreF=26,wpn=-40,sk=-4,br=.85,cl=.4)),
    (.45,dict(x=.055,y=FL+.040,hips=-15,chest=-12,head=-1,armN=-30,sleN=-32,handN=20,armF=52,foreF=20,wpn=-24,sk=-9,br=.60,cl=.2)),(.60,dict(x=.140,y=FL+.026,hips=-14,chest=-9,head=-7,armN=-24,sleN=-24,handN=14,armF=36,foreF=12,wpn=-14,sk=-9,br=.35,cl=.15)),
    (.78,dict(x=.120,y=FL-.008,hips=-8,chest=-5,head=-12,armN=-11,sleN=-11,handN=6,armF=20,foreF=7,wpn=-2,sk=-3,br=.05,cl=.05))]
WF=[(.00,dict(x=-.035,y=FL-.050,hips=3,chest=3,head=6,head_t=(0,-.050),armN=-3,sleN=2,handN=2,armF=-5,foreF=-5,wpn=5,sk=-3,br=-.25,cl=.05)),(.13,dict(x=-.065,y=FL-.060,hips=4,chest=4,head=3,head_t=(0,-.038),armN=-2,sleN=3,handN=4,armF=-6,foreF=-4,wpn=2,sk=-4,br=-.30,cl=.25)),
    (.22,dict(x=-.060,y=FL-.035,hips=1,chest=-2,head=12,head_t=(0,.000),armN=-6,sleN=-6,handN=6,armF=34,foreF=36,wpn=-26,sk=-3,br=.55,cl=.6)),(.31,dict(x=-.015,y=FL+.010,hips=-5,chest=-7,head=10,head_t=(0,-.015),armN=-16,sleN=-16,handN=10,armF=44,foreF=42,wpn=-30,sk=3,br=.90,cl=.4)),
    (.45,dict(x=.060,y=FL+.035,hips=-8,chest=-6,head=-2,head_t=(0,-.075),armN=-20,sleN=-16,handN=10,armF=36,foreF=32,wpn=-16,sk=7,br=.95,cl=.2)),(.60,dict(x=.085,y=FL+.018,hips=-6,chest=-3,head=-8,head_t=(0,-.085),armN=-13,sleN=-9,handN=6,armF=22,foreF=18,wpn=-6,sk=6,br=.60,cl=.15)),
    (.78,dict(x=.045,y=FL-.015,hips=-1,chest=0,head=-5,head_t=(0,-.065),armN=-6,sleN=-2,handN=2,armF=7,foreF=5,wpn=4,sk=1,br=.10,cl=.05))]
HEM=[(.00,10.),(.12,12.),(.24,3.),(.36,-10.),(.50,-24.),(.64,-25.),(.78,-12.),(.90,2.)]      # 자락이 쓸리는 쪽(- 가 뒤): 몸보다 한 박자 늦다
def walk(v):
    side=v=='S';b=-1 if v=='B' else 1;P=keyed([(t,{n:np.atleast_1d(np.asarray(x,float)) for n,x in {**P0,**d}.items()}) for t,d in loopk(WS if side else WF,TW)])
    def f(t,i):
        c=P(t);u=t/TW;q=smooth((u-.02)/.06)*(1-smooth((u-.17)/.05))+smooth((u-.94)/.05);k=shake(t,8.5)*q      # 숨이 멎은 동안의 떨림
        c=add(c,dict(head=1.2*k,handN=2.4*shake(t,9.1,.6)*q,foreF=1.2*shake(t,8.7,1.4)*q,y=.003*k,tw=[4*S_(2*PI2*u+j*1.4)-9*math.exp(-((u-.08-j*.018)/.022)**2) for j in range(5)]))
        if v=='B':
            for n in('x','hips','chest','head','armN','sleN','armF','foreF','wpn','sk'):c[n]=c[n]*-1.
            c['armN']=c['armN']*.42;c['sleN']=c['sleN']*.5;c['handN']=c['handN']*.6;c['head_t']=c['head_t']*np.array([1.,.8]);c['foreF']=c['foreF']*.45;c['br']=c['br']*.8
        return rig(c,v)
    return f
def hem(v,n=25):
    """걷는 자락: 뿌리 → 끝으로 늦게 번지는 쓸림 + 잔물결"""
    K=[(t,x) for t,x in loopk(HEM,TW)];s=lambda t:float(track(K,(t%TW))[0]);o={};W=dict(c0=1.,c1=1.05,c2=.95,c3=.85,c4=.75,c5=.60,k0=.22,k1=.62,k2=.85,k3=1.,k4=.35) if v=='S' else dict(c0=.75,c1=.85,c2=.9,c3=.9,c4=.85,c5=.75,k0=.2,k1=.45,k2=.6,k3=.7,k4=.4)
    for nm,c in CI.items():
        if nm not in W:continue
        j=int(nm[1]);b=-1 if v=='B' else 1;g=1. if v=='S' else .72;L=[]
        for t in np.linspace(0,TW,n):
            w=PI2*t/TW;L.append([round(float(t),3)]+[round(float(b*g*W[nm]*s(t-TW*(.0,.05,.105)[q])*(.42,.72,.98)[q]+(1.6,3.2,5.4)[q]*S_(2*w-j*.8-q*.9)*.75),2) for q in range(3)])
        o[c]=L
    return o
# ================= ① 소매에서 뻗는 팔 =================
# 준비 때 뼈 손을 몸 밖으로 크게 치켜든다(옆·앞: 시위를 당기듯 뒤로, 뒤: 두건 옆에 갈고리처럼). 소매 속에 숨기던 처음 판은 게임 크기에서 준비가 안 읽혔다
WIND=dict(S={.34:dict(armN=-52,sleN=-34,handN=-6,E=0.),.52:dict(armN=-74,sleN=-52,handN=-6,E=.02),.70:dict(armN=-80,sleN=-56,handN=-8,E=.02),.765:dict(armN=-40,sleN=-20,E=0.)},
          F={.36:dict(armN=-46,sleN=-30,E=0.),.56:dict(armN=-68,sleN=-46,E=.02),.70:dict(armN=-74,sleN=-50,E=.02),.765:dict(armN=-36,sleN=-18,E=0.)},
          B={.36:dict(armN=26,sleN=44,handN=6,E=0.),.56:dict(armN=42,sleN=82,handN=10,E=.02),.70:dict(armN=44,sleN=90,handN=12,E=.02),.78:dict(armN=56,sleN=40,handN=4,E=.05)})
def wind(a,v):return [(t,{**d,**WIND[v].get(round(t,3),{})}) for t,d in a]
def atk1(v):
    T=1.84;c1=.765;out=1.42
    def ex(t,i):
        k=smooth((t-.44)/.12)*(1-smooth((t-.74)/.04));q=smooth((t-.90)/.05)*(1-smooth((t-1.10)/.06));r={}
        if i==0:r=dict(head=1.1*shake(t,9.)*k,chest=.5*shake(t,9.,1.)*k,sleN=1.6*shake(t,9.,2.)*k,y=.003*shake(t,9.,.4)*k)
        if i==1:r=dict(armN=.6*shake(t,10.)*q,zg=1.6*shake(t,10.,1.)*q,head=.8*shake(t,10.,2.)*q)
        return r
    if v=='S':
        a=[(0,{}),(.13,dict(x=.02,y=FL+.035,hips=1.5,chest=3.5,head=8,armN=-7,sleN=-6,armF=4,foreF=3,br=.9,cl=-.5)),
           (.34,dict(x=-.06,y=FL-.045,hips=0,chest=-4,head=-6,head_t=(-.022,-.045),sk=3,armN=-26,sleN=-10,handN=-8,E=-.10,armF=6,foreF=5,wpn=4,br=.55,cl=.6)),
           (.52,dict(x=-.12,y=FL-.105,hips=1,chest=-6.5,head=-9,head_t=(-.045,-.085),sk=6,armN=-37,sleN=-9,handN=-10,E=-.17,armF=10,foreF=8,wpn=7,br=.75,cl=.85)),
           (.70,dict(x=-.155,y=FL-.125,hips=1,chest=-7,head=-9.5,head_t=(-.052,-.098),sk=7,armN=-40,sleN=-8,handN=-10,E=-.19,armF=11,foreF=9,wpn=8,br=1.0,cl=.9)),
           (c1,dict(x=-.14,y=FL-.10,hips=-1,chest=-7,head=-7,head_t=(-.035,-.07),sk=5,armN=-14,sleN=10,handN=-4,E=-.12,armF=6,foreF=4,wpn=3,br=.6,cl=.5))]
        a=wind(a,'S')
        b=[(c1,dict(x=-.12,y=FL+.045,hips=5,chest=7,head=-6,sk=5,armN=12,sleN=12,E=-.05,zg=0,cl=.3,armF=-26,foreF=-14,wpn=-8,br=.5)),
           (.80,dict(x=-.03,y=FL+.02,hips=1,chest=2,head=0,sk=1,armN=36,sleN=26,handN=6,E=.20,zg=20,cl=-.6,armF=-18,foreF=-10,wpn=-4,br=.2)),
           (.835,dict(x=.045,y=FL-.005,hips=-2,chest=-2,head=6,sk=-3,armN=45,sleN=31,handN=5,E=.63,zg=14,cl=-1.,armF=-12,foreF=-6,br=.0)),
           (HIT,dict(x=.085,y=FL-.02,hips=-3,chest=-4,head=9,sk=-5,armN=47,sleN=33,handN=4,E=.825,zg=9,cl=-.75,armF=-9,foreF=-4,wpn=4,br=-.1)),
           (.895,dict(x=.10,y=FL-.025,hips=-4,chest=-5,head=10,sk=-6,armN=47.5,sleN=33,handN=-2,E=.86,zg=8,cl=.75,armF=-8,foreF=-3,wpn=5,br=-.15)),
           (1.05,dict(x=.10,y=FL-.03,hips=-4,chest=-5,head=8,sk=-5,armN=46,sleN=32,handN=-5,E=.85,zg=9.5,cl=1.,armF=-9,foreF=-4,wpn=4,br=-.1)),
           (1.11,dict(x=.055,y=FL-.015,hips=-1,chest=-1,head=2,sk=0,armN=42,sleN=26,handN=-14,E=.63,zg=13,cl=1.,armF=-13,foreF=-8,br=.25)),(1.165,dict(x=.045,y=FL-.015,hips=-1,chest=-1,head=3,sk=1,armN=41,sleN=24,handN=-18,E=.60,zg=15,cl=1.,armF=-13,foreF=-8,br=.2)),
           (1.225,dict(x=.005,y=FL,hips=1,chest=2,head=-3,sk=3,armN=36,sleN=18,handN=-20,E=.36,zg=18,cl=1.,armF=-17,foreF=-10,br=.45)),(1.28,dict(x=-.005,y=FL,hips=1,chest=2,head=-2,sk=3,armN=34,sleN=16,handN=-20,E=.33,zg=19,cl=1.,armF=-17,foreF=-10,br=.4)),
           (1.36,dict(x=-.05,y=FL+.02,hips=4,chest=5,head=-7,sk=5,armN=22,sleN=8,handN=-10,E=.06,zg=6,cl=1.,armF=-22,foreF=-12,br=.6)),(out,dict(x=-.075,y=FL+.03,hips=5,chest=6,head=-8,sk=5,armN=14,sleN=4,handN=-6,E=-.03,zg=0,cl=.9,armF=-24,foreF=-13,br=.65))]
        c=[(out,dict(x=-.08,y=FL-.03,hips=0,chest=-3,head=-5,head_t=(-.02,-.03),sk=4,armN=-18,sleN=4,E=-.12,cl=1.,armF=-4,foreF=-4,wpn=-3,br=.6)),(1.60,dict(x=-.02,y=FL+.01,hips=-1,chest=-2,head=-5,sk=1,armN=-6,sleN=-3,E=-.02,cl=.9,armF=-4,foreF=-3,br=.3)),(T,{})]
        g_=[(0,'S',VIS['S']),(c1,'SA',VIS['SA']),(out,'S',VIS['S'])];return T,g_,play([a,b,c],ex,g_),dict(snap=.72,hit=HIT)
    if v=='F':
        a=[(0,{}),(.13,dict(y=FL+.035,chest=1,head=2,head_t=(0,.02),armN=-6,sleN=-5,armF=4,foreF=3,br=.9,cl=-.5)),
           (.36,dict(y=FL-.05,x=-.01,chest=2,head=-3,head_t=(0,-.05),armN=-20,sleN=6,E=-.10,armF=-8,foreF=64,wpn=-48,br=.55,cl=.6)),
           (.56,dict(y=FL-.10,x=-.02,chest=3,head=-5,head_t=(0,-.10),armN=-30,sleN=14,E=-.17,armF=-16,foreF=108,wpn=-86,br=.8,cl=.85)),(.70,dict(y=FL-.115,x=-.025,chest=3,head=-5,head_t=(0,-.12),armN=-33,sleN=16,E=-.19,armF=-18,foreF=116,wpn=-94,br=1.0,cl=.9)),
           (c1,dict(y=FL-.13,x=-.0,chest=1,head=-2,head_t=(0,-.15),armN=-16,sleN=12,E=-.12,armF=-18,foreF=118,wpn=-98,br=.6,cl=.5))]
        a=wind(a,'F')
        b=[(c1,dict(y=FL+.10,x=-.02,chest=2,head=2,head_t=(0,.05),armN=-9,sleN=-8,E=-.14,cl=.3,armF=6,foreF=5,br=.5)),(.80,dict(y=FL+.05,x=-.01,chest=1,head=1,head_t=(0,.01),armN=-3,sleN=-3,E=-.02,zg=7,cl=-.6,armF=2,br=.2)),
           (.835,dict(y=FL+.0,chest=0,head=0,head_t=(0,-.02),armN=1,sleN=1,E=.14,zg=4,cl=-1.,br=0)),(HIT,dict(y=FL-.02,chest=-1,head=-1,head_t=(0,-.035),armN=2,sleN=2,handN=2,E=.235,zg=5,cl=-.8,armF=-3,foreF=-2,br=-.1)),
           (.895,dict(y=FL-.025,chest=-1,head=-1,head_t=(0,-.04),armN=2,sleN=2,handN=-2,E=.25,zg=5,cl=.7,armF=-4,foreF=-2,br=-.15)),(1.05,dict(y=FL-.03,chest=-1,head=-1,head_t=(0,-.04),armN=2,sleN=2,handN=-3,E=.245,zg=6,cl=1.,armF=-4,foreF=-2,br=-.1)),
           (1.11,dict(y=FL-.01,chest=0,head=1,head_t=(0,-.02),armN=-3,sleN=-4,handN=8,E=.17,zg=9,cl=1.,br=.25)),(1.17,dict(y=FL-.01,chest=0,head=1,head_t=(0,-.02),armN=-3,sleN=-4,handN=9,E=.16,zg=10,cl=1.,br=.2)),(1.24,dict(y=FL+.02,chest=1,head=2,head_t=(0,0),armN=-7,sleN=-6,handN=8,E=.05,zg=7,cl=1.,armF=4,br=.45)),(1.36,dict(y=FL+.05,chest=1,head=2,head_t=(0,.02),armN=-9,sleN=-6,handN=4,E=-.05,cl=1.,armF=5,br=.6)),(out,dict(y=FL+.07,chest=1,head=2,head_t=(0,.04),armN=-10,sleN=-6,E=-.09,cl=.9,armF=6,foreF=4,br=.65))]
        c=[(out,dict(y=FL-.10,chest=1,head=-3,head_t=(0,-.10),armN=-18,sleN=8,E=-.12,cl=1.,armF=-18,foreF=118,wpn=-98,br=.6)),(1.64,dict(y=FL-.01,head=-1,head_t=(0,-.03),armN=-6,sleN=1,E=-.02,cl=.9,armF=-5,foreF=34,wpn=-26,br=.3)),(T,{})]
        g_=[(0,'F',VIS['F']),(c1,'SG',VIS['SG']),(out,'F',VIS['F'])];return T,g_,play([a,b,c],ex,g_),dict(snap=.72,hit=HIT)
    a=[(0,{}),(.13,dict(y=FL+.035,chest=-1,head=-2,head_t=(0,.02),armN=6,sleN=5,armF=-4,foreF=-3,br=.9,cl=-.5)),(.36,dict(y=FL-.05,chest=-2,head=3,head_t=(0,-.05),armN=-10,sleN=-26,E=-.12,armF=-9,foreF=-7,wpn=-5,br=.55,cl=.6)),
       (.56,dict(y=FL-.09,x=-.01,chest=-3,head=5,head_t=(0,-.09),armN=-14,sleN=-36,E=-.20,armF=-13,foreF=-10,wpn=-7,br=.8,cl=.8)),(.70,dict(y=FL-.10,x=-.015,chest=-3,head=5,head_t=(0,-.10),armN=-10,sleN=-34,E=-.21,armF=-15,foreF=-11,wpn=-8,br=1.,cl=.8)),
       (.78,dict(y=FL-.02,chest=-1,head=0,head_t=(0,-.03),armN=40,sleN=10,E=-.05,zg=10,cl=-.3,armF=-6,foreF=-4,br=.4)),(.825,dict(y=FL+.02,x=.01,chest=2,head=-4,head_t=(0,.01),armN=66,sleN=20,E=.26,zg=11,cl=-1.,armF=2,foreF=2,br=.1)),
       (HIT,dict(y=FL+.03,x=.015,chest=3,head=-6,head_t=(0,.02),armN=76,sleN=20,handN=4,E=.42,zg=9,cl=-.8,armF=5,foreF=4,wpn=3,br=-.1)),(.895,dict(y=FL+.03,x=.015,chest=3,head=-6,head_t=(0,.02),armN=77,sleN=20,handN=-3,E=.45,zg=8,cl=.75,armF=5,foreF=4,wpn=4,br=-.15)),
       (1.05,dict(y=FL+.025,x=.015,chest=3,head=-5,head_t=(0,.015),armN=76,sleN=19,handN=-5,E=.44,zg=9,cl=1.,armF=5,foreF=4,wpn=3,br=-.1)),(1.11,dict(y=FL+.01,chest=1,head=-1,armN=70,sleN=12,handN=-12,E=.33,zg=13,cl=1.,armF=1,br=.25)),(1.17,dict(y=FL+.01,chest=1,head=-1,armN=68,sleN=10,handN=-14,E=.31,zg=15,cl=1.,armF=1,br=.2)),
       (1.24,dict(y=FL,chest=0,head=2,armN=56,sleN=2,handN=-14,E=.16,zg=16,cl=1.,armF=-3,br=.45)),(1.38,dict(y=FL,chest=-1,head=3,armN=28,sleN=-8,handN=-8,E=-.02,zg=4,cl=1.,armF=-5,foreF=-3,br=.6)),(1.58,dict(y=FL+.01,chest=0,head=1,armN=4,sleN=-4,E=-.03,cl=.8,armF=-2,br=.3)),(T,{})]
    a=wind(a,'B')
    return T,[(0,'B',VIS['B'])],play([a],lambda t,i:{k:x for k,x in (ex(t,0).items() if t<.76 else ex(t,1).items())}),dict(snap=.72,hit=HIT)
# ================= ② 두루마리 채찍 =================
def atk2(v):
    T=2.0;c1=.77;out=1.52
    def ex(t,i):
        k=smooth((t-.40)/.12)*(1-smooth((t-.70)/.05));return dict(head=1.0*shake(t,9.)*k,foreF=1.2*shake(t,9.,1.)*k,wpn=2.*shake(t,9.,2.)*k,sleN=1.3*shake(t,9.,3.)*k) if i==0 else {}
    if v=='S':
        a=[(0,{}),(.12,dict(x=.02,y=FL-.03,hips=-3,chest=-5,head=-5,armN=6,sleN=4,armF=-14,foreF=-10,wpn=-8,br=-.1,cl=.3)),(.27,dict(x=-.02,y=FL+.05,hips=2,chest=4,head=6,sk=3,armN=-10,sleN=-8,armF=62,foreF=26,wpn=20,br=.6,cl=-.2)),
           (.42,dict(x=-.06,y=FL+.12,hips=4,chest=8,head=11,sk=5,armN=-20,sleN=-14,handN=6,armF=128,foreF=24,wpn=26,br=1.,cl=-.6)),(.66,dict(x=-.085,y=FL+.14,hips=5,chest=10,head=13,sk=6,armN=-24,sleN=-16,handN=8,armF=140,foreF=26,wpn=34,br=1.06,cl=-.7)),
           (c1,dict(x=-.03,y=FL+.10,hips=0,chest=2,head=2,sk=3,armN=-14,sleN=-8,armF=112,foreF=6,wpn=6,br=.6,cl=-.2))]
        b=[(c1,dict(x=-.09,y=FL+.15,hips=6,chest=9,head=-3,sk=6,armN=-14,sleN=-10,armF=92,foreF=30,wpn=62,Ep=.10,pc=26,br=.5,cl=-.3)),(.815,dict(x=.0,y=FL+.07,hips=1,chest=2,head=2,sk=0,armN=-20,sleN=-12,armF=66,foreF=26,wpn=52,Ep=.42,pc=20,br=.2,cl=-.4)),
           (HIT,dict(x=.09,y=FL-.015,hips=-3,chest=-4,head=7,sk=-4,armN=-28,sleN=-16,handN=-6,armF=38,foreF=14,wpn=40,Ep=.58,pc=4,pw=(3,0),br=-.1,cl=-.6)),(.895,dict(x=.115,y=FL-.045,hips=-5,chest=-6,head=9,sk=-6,armN=-30,sleN=-17,handN=-7,armF=25,foreF=8,wpn=32,Ep=.80,pc=8,pw=(7,1.3),br=-.15,cl=-.6)),
           (.93,dict(x=.12,y=FL-.05,hips=-5,chest=-7,head=9,sk=-6,armN=-30,sleN=-17,handN=-7,armF=13,foreF=1,wpn=28,Ep=.90,pc=15,pw=(9,2.4),br=-.15,cl=-.6)),
           (1.04,dict(x=.115,y=FL-.05,hips=-5,chest=-7,head=8,sk=-5,armN=-29,sleN=-17,handN=-6,armF=11,foreF=0,wpn=26,Ep=.89,pc=16,pw=(6,4.4),br=-.1,cl=-.4)),(1.18,dict(x=.085,y=FL-.035,hips=-3,chest=-5,head=4,sk=-3,armN=-22,sleN=-12,armF=7,foreF=0,wpn=20,Ep=.70,pc=10,pw=(6,7.4),br=.2,cl=0)),
           (1.36,dict(x=.03,y=FL-.0,hips=0,chest=0,head=-2,sk=1,armN=-12,sleN=-6,armF=0,foreF=-3,wpn=6,Ep=.32,pc=2,pw=(4,10),br=.5,cl=.3)),(out,dict(x=-.03,y=FL+.03,hips=3,chest=5,head=-6,sk=3,armN=-8,sleN=-3,armF=-14,foreF=-8,wpn=0,Ep=.06,pc=-4,br=.6,cl=.4))]
        c=[(out,dict(x=-.03,y=FL-.05,hips=-4,chest=-7,head=-9,sk=-1,armN=2,sleN=1,armF=9,foreF=6,wpn=5,br=.6,cl=.3)),(1.72,dict(y=FL+.015,hips=0,chest=1,head=-1,armN=-3,sleN=-2,armF=-2,foreF=-1,br=.3)),(T,{})]
        g_=[(0,'S',VIS['S']),(c1,'SA',[3,8]),(out,'S',VIS['S'])];return T,g_,play([a,b,c],ex,g_),dict(snap=.72,hit=HIT)
    if v=='F':
        a=[(0,{}),(.12,dict(y=FL-.03,chest=-1,head=-2,head_t=(0,-.02),armN=5,sleN=4,armF=-10,foreF=-8,wpn=-6,br=-.1,cl=.3)),(.27,dict(y=FL+.05,chest=1,head=2,head_t=(0,.01),armN=-9,sleN=-8,armF=66,foreF=24,wpn=18,br=.6)),(.42,dict(y=FL+.12,x=-.02,chest=3,head=4,head_t=(0,.03),armN=-18,sleN=-14,armF=122,foreF=18,wpn=22,br=1.,cl=-.6)),
           (.66,dict(y=FL+.14,x=-.03,chest=4,head=5,head_t=(0,.035),armN=-21,sleN=-16,armF=132,foreF=18,wpn=30,br=1.06,cl=-.7)),(c1,dict(y=FL+.08,x=-.01,chest=1,head=1,head_t=(0,0),armN=-13,sleN=-8,armF=104,foreF=0,wpn=6,Ep=.0,pc=30,br=.6,cl=-.2))]
        b=[(c1,dict(y=FL+.08,x=-.01,chest=1,head=1,head_t=(0,0),armN=-13,sleN=-8,armF=104,foreF=0,wpn=6,Ep=.06,pc=30,br=.6,cl=-.2)),(.815,dict(y=FL-.0,x=.0,chest=-1,head=-2,head_t=(0,-.05),armN=-16,sleN=-6,armF=62,foreF=-10,wpn=2,Ep=.48,pc=20,br=.2)),
           (HIT,dict(y=FL-.06,x=.01,chest=-3,head=-4,head_t=(0,-.10),armN=-20,sleN=-6,armF=22,foreF=-18,wpn=-8,Ep=.80,pc=5,pw=(4,0),br=-.1,cl=-.5)),(.90,dict(y=FL-.07,x=.012,chest=-3,head=-4,head_t=(0,-.11),armN=-21,sleN=-6,armF=8,foreF=-22,wpn=-18,Ep=.86,pc=-6,pw=(8,1.6),br=-.15,cl=-.5)),
           (1.04,dict(y=FL-.07,x=.012,chest=-3,head=-4,head_t=(0,-.11),armN=-20,sleN=-6,armF=3,foreF=-20,wpn=-18,Ep=.84,pc=-9,pw=(8,4.4),br=-.1,cl=-.4)),(1.22,dict(y=FL-.05,chest=-2,head=-3,head_t=(0,-.08),armN=-14,sleN=-4,armF=3,foreF=-13,wpn=-8,Ep=.58,pc=-6,pw=(6,7.4),br=.2)),
           (1.42,dict(y=FL-.01,chest=0,head=-1,head_t=(0,-.02),armN=-7,sleN=-2,armF=1,foreF=-5,wpn=-1,Ep=.18,pc=-3,pw=(3,10),br=.5,cl=.2)),(out,dict(y=FL+.01,chest=0,head=0,armN=-5,sleN=-2,armF=0,foreF=-2,Ep=.0,br=.5,cl=.2))]
        c=[(out,dict(y=FL+.01,chest=0,head=0,armN=-5,sleN=-2,armF=0,foreF=-2,Ep=.0,br=.5,cl=.2)),(1.74,dict(y=FL+.015,chest=1,armN=-1,br=.25)),(T,{})]
        return T,[(0,'F',VIS['F']),(c1,'F',[5,8]),(out,'F',VIS['F'])],play([a,b,c],ex),dict(snap=.72,hit=HIT)
    a=[(0,{}),(.12,dict(y=FL-.03,chest=1,head=2,armF=8,foreF=4,wpn=4,armN=-4,br=-.1)),(.27,dict(y=FL+.05,chest=-1,head=-2,armF=-62,foreF=-10,wpn=-18,armN=8,sleN=6,br=.6)),(.42,dict(y=FL+.12,x=.02,chest=-3,head=-4,head_t=(0,.02),armF=-122,foreF=-11,wpn=-26,armN=15,sleN=10,br=1.,cl=-.6)),(.66,dict(y=FL+.14,x=.03,chest=-4,head=-5,head_t=(0,.025),armF=-134,foreF=-12,wpn=-40,armN=18,sleN=12,br=1.06,cl=-.7)),(c1,dict(y=FL+.10,x=.01,chest=-2,head=-2,armF=-134,foreF=-12,wpn=-66,armN=14,sleN=8,Ep=.0,pc=-20,br=.6))]
    b=[(c1,dict(y=FL+.10,x=.01,chest=-2,head=-2,armF=-134,foreF=-12,wpn=-66,armN=14,sleN=8,Ep=.0,pc=-20,br=.6)),(.815,dict(y=FL+.04,chest=1,head=2,head_t=(0,-.03),armF=-136,foreF=-9,wpn=-38,armN=16,sleN=8,Ep=.44,pc=-15,br=.2)),
       (HIT,dict(y=FL-.03,x=-.01,chest=3,head=4,head_t=(0,-.07),armF=-138,foreF=-6,wpn=-8,armN=20,sleN=8,Ep=.78,pc=2,pw=(5,0),br=-.1,cl=-.5)),(.90,dict(y=FL-.04,x=-.012,chest=3,head=5,head_t=(0,-.08),armF=-136,foreF=-4,wpn=4,armN=21,sleN=8,Ep=.84,pc=7,pw=(9,1.6),br=-.15,cl=-.5)),
       (1.04,dict(y=FL-.04,x=-.012,chest=3,head=4,head_t=(0,-.08),armF=-130,foreF=-3,wpn=6,armN=20,sleN=8,Ep=.82,pc=10,pw=(8,4.4),br=-.1,cl=-.4)),(1.24,dict(y=FL-.02,chest=2,head=2,head_t=(0,-.05),armF=-108,foreF=-4,wpn=0,armN=14,sleN=5,Ep=.54,pc=10,pw=(6,7.4),br=.2)),(1.42,dict(y=FL,chest=0,head=0,armF=-62,foreF=-5,wpn=-4,armN=7,sleN=3,Ep=.12,pc=4,br=.5)),(out,dict(y=FL+.01,armF=-36,foreF=-4,wpn=-3,armN=4,sleN=2,Ep=0,br=.5))]
    c=[(out,dict(y=FL+.01,armF=-36,foreF=-4,wpn=-3,armN=4,sleN=2,Ep=0,br=.5)),(1.78,dict(y=FL+.015,armF=-4,br=.25)),(T,{})]
    return T,[(0,'B',VIS['B']),(c1,'B',[6,9]),(out,'B',VIS['B'])],play([a,b,c],ex),dict(snap=.72,hit=HIT)
# ================= ③ 전갈: 귀에 손을 대고 숨을 들이켠 뒤, 두루마리를 가슴 앞에 펴며 고개를 숙인다 =================
def cast(v):
    T=2.36;c1=.24;c2=.935;out=1.80
    def ex(t,i):
        k=smooth((t-.44)/.14)*(1-smooth((t-.90)/.04));r=smooth((t-1.02)/.08)*(1-smooth((t-1.55)/.2))
        if v!='B' and i==1 or v=='B' and i==0:return dict(head=1.2*shake(t,9.2)*k,chest=.5*shake(t,9.2,1.)*k,handN=1.6*shake(t,9.2,2.)*k,wpn=.9*shake(t,9.2,3.)*k,y=.003*shake(t,9.2,.5)*k,tw=twitch(t,9.,[(.50,4,-14),(.58,3,-12),(.66,2,-10),(.80,4,-16)]))
        if i==2 or v=='B':return dict(handN=1.6*S_(t*19)*r,wpn=1.0*S_(t*21+1)*r,head=.6*S_(t*17)*r,pw=(2.5*r,t*13))
        return {}
    if v!='B':
        F_=v=='F';a=[(0,{}),(.10,dict(y=FL-.02,chest=-1,head=-3,armN=5,sleN=8,armF=5,foreF=6,cl=.2,br=-.1)),(c1,dict(y=FL-.02,x=-.02,hips=0,chest=-1,head=2,armN=-26,sleN=52,handN=22,armF=-14,foreF=104,wpn=-72,br=.3,cl=.5))]
        b=[(c1,dict(y=FL+.03,x=.02,chest=1,head=-3,armN=8,sleN=-14,handN=-8,armF=5,foreF=-16,wpn=-20,br=.2,cl=.3)),(.36,dict(y=FL+.0,head=2,armN=-2,sleN=3,handN=3,armF=-1,foreF=3,wpn=3,br=.45)),(.52,dict(y=FL+.05,chest=1,hips=1,head=8,armN=-3,sleN=2,handN=4,br=.95)),(.60,dict(y=FL+.045,chest=1,hips=1,head=6,armN=-2,sleN=2,handN=3,br=.88)),(.72,dict(y=FL+.085,chest=2,hips=2,head=12,armN=-5,sleN=3,handN=6,wpn=2,br=1.35)),(.88,dict(y=FL+.09,chest=2,hips=2,head=13,armN=-6,sleN=3,handN=6,wpn=2,br=1.42)),(c2,dict(y=FL+.02,chest=-4,hips=-2,head=-10,armN=13,sleN=9,handN=-8,wpn=6,br=.7))]
        c=[(c2,dict(y=FL+.12,x=.0,chest=4,hips=1,head=6,head_t=(0,.05),armN=34,sleN=44,handN=10,E=-.06,armF=6,foreF=-8,wpn=14,Ep=.02,pc=10,br=.6,cl=.7)),(REL+.01,dict(y=FL+.02,chest=-1,head=-5,head_t=(0,-.03),armN=2,sleN=-2,handN=-3,E=.03,armF=-2,foreF=2,wpn=-11,Ep=.44,pc=0,br=-.1,cl=.6)),(1.08,dict(y=FL+.01,chest=-1,head=-6,head_t=(0,-.045),armN=3,sleN=-3,handN=-4,E=.05,armF=-3,foreF=3,wpn=-12,Ep=.47,pc=1,br=-.2,cl=.65)),
           (1.30,dict(y=FL+.05,chest=0,head=-5,head_t=(0,-.04),armN=2,sleN=-2,handN=-3,E=.04,armF=-2,foreF=2,wpn=-11,Ep=.46,pc=0,br=.0,cl=.6)),(1.55,dict(y=FL+.06,chest=0,head=-3,head_t=(0,-.02),armN=0,sleN=0,handN=-1,E=.02,wpn=-9,Ep=.40,pc=-1,br=.15,cl=.5)),(1.70,dict(y=FL+.05,chest=1,head=0,armN=-4,sleN=2,handN=2,E=-.03,wpn=0,Ep=.10,pc=2,br=.4,cl=.6)),(out,dict(y=FL+.07,chest=2,head=2,head_t=(0,.04),armN=-9,sleN=6,E=-.08,armF=4,foreF=-4,wpn=6,Ep=.0,br=.5,cl=.6))]
        d=[(out,dict(y=FL-.10,x=-.02,hips=-2,chest=-4,head=-8,head_t=(0,-.08) if F_ else (0,-.02),armN=-14,sleN=18,E=-.08,armF=-18,foreF=118,wpn=-98,br=.5,cl=.7)),(2.06,dict(y=FL+.005,chest=0,head=-1,armN=-3,sleN=3,armF=-6,foreF=40,wpn=-30,br=.3)),(T,{})]
        g_=[(0,v,VIS[v]),(c1,'SR',VIS['SR']),(c2,'SG',[4,8]),(out,v,VIS[v])];return T,g_,play([a,b,c,d],ex,g_,{2:(1.,1.,.02)}),dict(snap=.90,hit=REL)
    a=[(0,{}),(.10,dict(y=FL-.02,chest=1,head=1,armN=-3,armF=3,br=-.1)),(.32,dict(y=FL+.0,chest=0,head=-3,armN=-12,sleN=-40,handN=-20,armF=17,foreF=34,wpn=20,E=-.14,br=.45,cl=.5)),(.52,dict(y=FL+.05,head=-5,head_t=(0,.02),armN=-15,sleN=-52,handN=-24,E=-.20,armF=26,foreF=46,wpn=28,br=.95,cl=.6)),(.60,dict(y=FL+.045,head=-4,head_t=(0,.015),armN=-15,sleN=-52,handN=-24,E=-.20,armF=26,foreF=46,wpn=28,br=.88,cl=.6)),(.72,dict(y=FL+.085,head=-6,head_t=(0,.03),armN=-17,sleN=-56,handN=-24,E=-.20,armF=29,foreF=50,wpn=30,br=1.35,cl=.6)),(.90,dict(y=FL+.09,head=-6,head_t=(0,.03),armN=-17,sleN=-56,handN=-24,E=-.20,armF=29,foreF=50,wpn=30,br=1.42,cl=.6)),
       (REL+.01,dict(y=FL-.02,chest=0,head=4,head_t=(0,-.09),armN=16,sleN=6,handN=6,E=.02,armF=-16,foreF=-8,wpn=-8,br=-.1,cl=-.9)),(1.10,dict(y=FL-.03,head=5,head_t=(0,-.115),armN=20,sleN=9,handN=8,E=.03,armF=-20,foreF=-10,wpn=-10,br=-.2,cl=-1.)),(1.32,dict(y=FL+.03,head=4,head_t=(0,-.10),armN=17,sleN=7,handN=6,E=.03,armF=-17,foreF=-8,wpn=-8,br=0,cl=-.8)),(1.60,dict(y=FL+.05,head=2,head_t=(0,-.05),armN=10,sleN=4,handN=3,armF=-10,foreF=-5,wpn=-4,br=.2,cl=-.3)),(1.95,dict(y=FL+.02,head=-1,armN=-2,sleN=-3,armF=2,foreF=2,br=.35,cl=.2)),(T,{})]
    return T,[(0,'B',VIS['B'])],play([a],ex),dict(snap=.90,hit=REL)
# ================= 맞음: 두건이 뒤로 젖혀져 텅 빈 속이 보인다 =================
def hit(v):
    S=v=='S';k=1. if S else .6;g=-1 if v=='B' else 1;b=1 if v!='B' else -1
    a=[(0,{}),(.05,dict(x=-.08*k*g,y=FL+.01,hips=7*k*g,chest=12*k*g,head=27*k*g,head_t=(0,.03) if not S else (0,0),sk=-6*k*g,armN=-26*b,sleN=-30*b,handN=-14,armF=24*b,foreF=20*b,wpn=16,br=1.1,cl=-1.)),(.13,dict(x=-.125*k*g,y=FL-.02,hips=6*k*g,chest=9*k*g,head=31*k*g,head_t=(0,.02) if not S else (0,0),sk=4*k*g,armN=-16*b,sleN=-14*b,handN=10,armF=12*b,foreF=8*b,wpn=-10,br=.5,cl=-.6)),
       (.26,dict(x=-.08*k*g,y=FL-.03,hips=0,chest=-3*k*g,head=20*k*g,sk=4*k*g,armN=3*b,sleN=5*b,handN=6,armF=-5*b,foreF=-6*b,wpn=-7,br=-.1,cl=.6)),(.38,dict(x=-.04*k*g,y=FL+.01,hips=-1.5*k*g,chest=-4*k*g,head=-9*k*g,armN=4*b,sleN=3*b,armF=-3*b,wpn=3,br=.3,cl=.5)),(.50,dict(x=-.01*k*g,y=FL+.01,chest=-1*k*g,head=2*k*g,br=.12,cl=.15)),(.62,{})]
    return .62,[(0,v,VIS[v])],play([a]),{}
# ================= 쓰러짐: 마지막 숨을 들이켜 부풀고, 두루마리가 먼저 떨어지고, 옷이 비어 내려앉는다 =================
def death(v):
    T=2.9;SW=1.17;S=v=='S';k=1. if S else .55;g=-1 if v=='B' else 1;b=1 if v!='B' else -1;REL_=.50;LAND=.93
    def ex(t,i):
        q=smooth((t-.50)/.10)*(1-smooth((t-.86)/.06))
        return dict(head=1.6*shake(t,9.5)*q,armN=1.4*shake(t,9.5,1.)*q,foreF=1.6*shake(t,9.5,2.)*q,handN=2.6*shake(t,9.5,3.)*q,y=.004*shake(t,9.5,.3)*q) if i==0 else {}
    a=[(0,{}),(.07,dict(x=-.07*k*g,y=FL-.01,hips=5*k*g,chest=8*k*g,head=16*k*g,armN=-14*b,sleN=-12*b,armF=12*b,foreF=8*b,wpn=6,br=-.3,cl=-.6)),(.20,dict(x=-.09*k*g,y=FL-.05,hips=1*k*g,chest=-5*k*g,head=-9*k*g,armN=3*b,sleN=4*b,armF=-3*b,foreF=-4*b,br=-.7,cl=.4)),
       (.36,dict(x=-.09*k*g,y=FL+.07,hips=4*k*g,chest=7*k*g,head=15*k*g,armN=-20*b,sleN=-14*b,handN=-6,armF=18*b,foreF=8*b,br=1.2,cl=-.6)),(.43,dict(x=-.09*k*g,y=FL+.065,hips=4*k*g,chest=6*k*g,head=12*k*g,armN=-19*b,sleN=-13*b,handN=-5,armF=17*b,foreF=8*b,br=1.1,cl=-.6)),
       (.58,dict(x=-.10*k*g,y=FL+.15,hips=6*k*g,chest=10*k*g,head=23*k*g,armN=-30*b,sleN=-18*b,handN=-8,armF=27*b,foreF=12*b,wpn=6,br=2.1,cl=-1.)),(.86,dict(x=-.10*k*g,y=FL+.165,hips=6*k*g,chest=11*k*g,head=25*k*g,armN=-32*b,sleN=-19*b,handN=-8,armF=29*b,foreF=13*b,br=2.3,cl=-1.)),
       (.95,dict(x=-.07*k*g,y=FL+.06,hips=3*k*g,chest=3*k*g,head=9*k*g,armN=-20*b,sleN=-10*b,handN=4,armF=17*b,foreF=6*b,br=.6,cl=-.3)),(1.06,dict(x=-.045*k,y=FL-.32,hips=0,chest=-2*k*g,head=-2*k*g,head_t=(0,-.02),armN=-6*b,sleN=4*b,armF=4*b,foreF=-2*b,br=-1.0,cl=.3)),(SW,dict(x=-.02*k,y=FL-.80,hips=-1*k*g,chest=-5*k*g,head=-8*k*g,head_t=(0,-.03),armN=6*b,sleN=10*b,armF=-6*b,foreF=-8*b,br=-2.0,cl=.4))]
    b_=[(SW,dict(x=.0,y=.17,chest=3,head=12,head_t=(0,.13),armN=9,sleN=8,handN=-6,br=1.4,cl=-.4)),(SW+.07,dict(x=.0,y=.03,chest=1,head=5,head_t=(0,.04),armN=2,sleN=3,handN=3,br=.1,cl=.1)),(SW+.14,dict(y=-.012,chest=-1,head=-5,head_t=(0,-.022),armN=-2,sleN=-2,handN=2,br=-.55,cl=.3)),(SW+.26,dict(y=.006,head=2,head_t=(0,.006),br=-.1,cl=.1)),(SW+.40,dict(y=0,head=1,br=.0,cl=.0)),
        (1.72,dict(y=.004,chest=1,head=5,head_t=(0,.014),br=.36,cl=-.14)),(1.84,dict(y=.003,head=4,head_t=(0,.012),br=.28,cl=-.12)),(2.12,dict(y=-.008,chest=-1,head=-6,head_t=(.008,-.018),handN=1,br=-.75,cl=.35)),(2.26,dict(y=-.008,chest=-1,head=-8.5,head_t=(.012,-.026),br=-.85,cl=.42)),(2.42,dict(y=-.008,chest=-1,head=-8,head_t=(.011,-.024),br=-.85,cl=.40)),(T,dict(y=-.008,chest=-1,head=-8,head_t=(.011,-.024),br=-.88,cl=.42))]
    kv='KB' if v=='B' else 'K';g_=[(0,v,VIS[v]),(SW,kv,VIS[kv])];f0=play([a,b_],ex,g_,{1:(1.2,1.4)});K=KREF[0]
    if K is None:return T,g_,f0,{}
    def wp(vv,c):W,P=K.solve(vv,{k:np.atleast_1d(np.asarray(x,float)) for k,x in rig(c,vv).items()})[2:];w=W['wpn'];return P['wpn'][:2].copy(),math.degrees(math.atan2(w[1,0],w[0,0]))
    pA,aA=wp(v,f0(REL_,0));pB,aB=wp(kv,f0(SW+.30,1));aB=aA+(aB-aA+180)%360-180
    def f(t,i):      # 놓친 두루마리는 몸보다 먼저, 저 혼자 떨어져 땅에 눕는다
        c=f0(t,i)
        if t<=REL_:return c
        q=min((t-REL_)/(LAND-REL_),1.);bo=0. if t<LAND else .055*max(0.,1-((t-LAND-.085)/.085)**2)+(.016*max(0.,1-((t-LAND-.215)/.045)**2));r=smooth(q);po=np.array([pA[0]+(pB[0]-pA[0])*q,pA[1]+(pB[1]-pA[1])*q*q+bo]);an=aA+(aB-aA)*(.35*q+.65*q*q)+(0 if t<LAND else 5*S_((t-LAND)*22)*math.exp(-(t-LAND)*9))
        p,w=wp(g_[i][1],c);c['wpn_t']=po-p;c['wpn']=np.atleast_1d(c.get('wpn',0.))[:1]+(an-w+180)%360-180;return c
    return T,g_,f,{}
LIST=[(n,v) for v in 'SFB' for n in('idle','walk','atk1','atk2','cast','hit','death')]
def clip(K,n,v):
    """동작 하나를 굽는다 → (뼈 자리, 정보)"""
    KREF[0]=K
    rg=lambda fn,segs:(lambda t,i:rig(fn(t,i),segs[i][1]))
    def brg(fn,segs,dur,amp=.040):   # 숨 → 가슴이 부푸는 크기
        N=int(dur*30)+1;L=[]
        for t in np.arange(N)/30.:i=max(q for q,g in enumerate(segs) if t>=g[0]-1e-6);L.append([round(float(t),3),round(float(1+amp*np.ravel(fn(t,i).get('br',0.))[0]),4)])
        return L
    if n=='idle':
        c,x=bake(K,TI,[(0,v,VIS[v])],idle(v),loop=True,fps=30,lag=False);return c,dict(loop=True,vis=x['vis'],grow=dict(chest=[[round(float(t),3),round(1+.062*breath(t-.03)-.012,4)] for t in np.linspace(0,TI,97)]),bend=wave(TI,(3.,6.8,12.),TI/2,n=41,ka=1.2))
    if n=='walk':
        fw=walk(v);BK=[(t,float(np.ravel(d['br'])[0])) for t,d in loopk(WS if v=='S' else WF,TW)];c,x=bake(K,TW,[(0,v,VIS[v])],fw,loop=True,fps=30,lag=False);return c,dict(loop=True,vis=x['vis'],speed=VW,grow=dict(chest=[[round(float(t),3),round(1+(.045 if v=='S' else .060)*float(track(BK,t)[0]),4)] for t in np.linspace(0,TW,31)]),bend=hem(v))
    dur,segs,fn,m=dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death)[n](v);c,x=bake(K,dur,segs,rg(fn,segs),lag=False);gr={'chest':brg(fn,segs,dur)};m=dict(m)
    if n=='atk1':
        gr['foreN']={'F':[[0,1.],[c_(.765),1.02],[HIT,1.40],[.90,1.44],[1.05,1.42],[1.24,1.18],[1.42,1.],[dur,1.]],'B':[[0,1.],[.77,1.],[HIT,.86],[1.05,.86],[1.40,1.],[dur,1.]],'S':[[0,1.],[.78,1.],[HIT,1.10],[1.05,1.10],[1.40,1.],[dur,1.]]}[v]
        m['bend']=wave(dur,(3,6,9),1.1,n=24,lift=16. if v!='B' else 12.,ka=1. if v!='B' else .5,envl=lambda t:.35+.9*smooth((t-.30)/.25)*(1-smooth((t-.72)/.08))+.95*smooth((t-.80)/.08)*(1-smooth((t-1.06)/.3)))
    if n=='atk2':m['bend']=wave(dur,(3,6,9),1.1,n=26,lift=14. if v!='B' else 11.,ka=1. if v!='B' else .5,envl=lambda t:.35+.7*smooth((t-.2)/.2)*(1-smooth((t-.72)/.08))+1.2*smooth((t-.80)/.08)*(1-smooth((t-1.15)/.3)))
    if n=='cast':m['bend']=wave(dur,(4,8,12),.92,n=40,lift=30.,ka=1.2,envl=lambda t:.35+.25*smooth((t-.4)/.3)*(1-smooth((t-.93)/.05))+1.0*smooth((t-.96)/.10)*(1-smooth((t-1.50)/.45)))
    if n=='hit':m['bend']=wave(dur,(4,8,12),.62,n=14,lift=-18.,envl=lambda t:smooth(t/.05)*(1-smooth((t-.2)/.4)))
    if n=='death':m['bend']=wave(dur,(3,6,10),1.0,n=48,lift=22.,envl=lambda t:.8*smooth((t-.28)/.2)*(1-smooth((t-.84)/.06))+.95*smooth((t-.90)/.06)*(1-smooth((t-1.06)/.12))+.16*smooth((t-1.60)/.1)*(1-smooth((t-2.1)/.3)))
    return c,dict(**m,**x,grow=gr)
c_=float
