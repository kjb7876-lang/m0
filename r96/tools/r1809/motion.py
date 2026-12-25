"""R1809 수렁 주문사 동작. 앞 +Z. 발이 없이 떠 있다. 옷자락 여덟 줄은 몸보다 늦게 끌려오고, 쓰러지면 바닥을 따라 눕는다"""
from mo import *
V=lambda *a:np.array(a,float)
I3=np.eye(3);UP=V(0,1,0);NC=8;RAD=math.radians
def rv(v):
    a=np.linalg.norm(v)
    if a<1e-9:return np.eye(3)
    k=v/a;K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]);return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
def between(a,b):
    a=nz(a);b=nz(b);c=np.cross(a,b);s=np.linalg.norm(c);return rv(c/s*math.atan2(s,a@b)) if s>1e-7 else np.eye(3)
STP=[V(.107,-.755,-.007),V(0,.33,-.03),V(-.24,.72,-.10),V(-.28,.62,-.11),V(.17,.62,.05),V(0,.76,.12)]   # 지팡이의 가장 먼 점들(손 기준)
class Body:
    def __init__(s,R):
        s.R=R;s.J=R.J;s.T=R.T;s.warn={};s.g={}
        for q in 'RL':
            a,b,c=R.J['arm'+q],R.J['fore'+q],R.J['hand'+q];n=nz(np.cross(c-a,UP));s.g[q]=dict(a=a,b=b,c=c,La=np.linalg.norm(b-a),Lb=np.linalg.norm(c-b),n=n,pole=nz((b-a)-(c-a)*((b-a)@(c-a))/((c-a)@(c-a))));g=s.g[q];m=nz(np.cross(c-a,g['pole']));g['Fa']=frame(nz(b-a),m);g['Fb']=frame(nz(c-b),m)
    def solve(s,c):
        J=s.J;W={'root':I3};P={'root':J['root'].copy()};at=lambda p,n:P[p]+W[p]@(J[n]-J[p])
        P['body']=J['body']+c['pos'];W['body']=E(*c['rot']);P['chest']=at('body','chest');W['chest']=W['body']@E(*c['chest']);P['head']=at('chest','head');W['head']=W['chest']@E(*c['head'])
        for q in 'RL':
            g=s.g[q];S=at('chest','arm'+q);H=P['chest']+W['chest']@(g['c']+c['h'+q]-J['chest']);po=W['chest']@g['pole'];B_,C_,ov=ik2(S,H,g['La'],g['Lb'],po)
            if ov>.004:s.warn[q]=max(s.warn.get(q,0),round(ov,3))
            m=nz(np.cross(C_-S,po));P['arm'+q]=S;W['arm'+q]=frame(nz(B_-S),m)@g['Fa'].T;P['fore'+q]=B_;W['fore'+q]=frame(nz(C_-B_),m)@g['Fb'].T;P['hand'+q]=C_
            W['hand'+q]=W['chest']@E(*c['w'+q])
        P['staff']=at('handR','staff');W['staff']=W['handR'].copy();P['gourd']=at('handL','gourd');W['gourd']=W['handL'].copy()
        k=float(c['drop'][0])   # 손에서 놓인 뒤의 지팡이와 박
        if k>0:
            q=smooth(k);P['staff']=P['staff']*(1-q)+c['stP']*q;W['staff']=W['staff']@rv(np.zeros(3)) if q<=0 else slerpm(W['staff'],E(*c['stR']),q);P['gourd']=P['gourd']*(1-q)+c['goP']*q;W['gourd']=slerpm(W['gourd'],E(*c['goR']),q)
            lo=min((P['staff']+W['staff']@d)[1] for d in STP);P['staff']=P['staff']+UP*max(0,.045-lo);lo=(P['gourd']+W['gourd']@V(0,.075,0))[1]-.085;P['gourd']=P['gourd']+UP*max(0,-lo)
        # 소매: 늘 아래로 처지려 하되 늦게 따라온다
        for q in 'RL':
            for i in (0,1):
                n=f'sl{q}{i}';pa=s.R.P[n];P[n]=at(pa,n);base=W['fore'+q] if i==0 else W[pa];d=base@nz(J[f'sl{q}1']-J[f'sl{q}0']);w=nz(-UP+c['sl'][i]);LL=np.linalg.norm(s.T[n]-J[n]);yy=P[n][1]-.07;
                if yy<LL:yv=max(yy,-.02);o_=W['chest']@V(.8 if q=='L' else -.8,0,.2)*V(1,0,1);w=nz(-UP*yv+nz(o_)*math.sqrt(max(1e-6,LL*LL-yv*yv)));full=1.
                else:full=0.
                W[n]=slerpm(I3,between(d,w),max(full,.80 if i==0 else .55))@base
        hp=float(c['heap'][0]);py=None
        for i in range(NC):
            a=i*2*math.pi/NC;o=V(math.sin(a),0,math.cos(a));tg=V(math.cos(a),0,-math.sin(a));ax=np.cross(-UP,o)
            for k_ in range(3):
                n=f'rb{i}{k_}';pa=s.R.P[n];P[n]=at(pa,n);r=ax*RAD(c['fl'][k_]+c['wav'][i][k_])+c['lag'][k_];w=W[pa]@rv(r);L=np.linalg.norm(s.T[n]-J[n])
                if hp>0:   # 바닥에 눕히기: 남은 높이만큼만 아래로, 나머지는 바깥과 옆으로 감아 돈다
                    d=w@nz(s.T[n]-J[n]);oo=nz((W['body']@o)*V(1,0,1)+o*.35);tt=np.cross(UP,oo);ph=RAD((56,112,160)[k_]+7*math.sin(i*2.4));y=min(.96*L,max(-.6*L,P[n][1]-(.075,.055,.045)[k_]));h=math.sqrt(L*L-y*y);w=slerpm(I3,between(d,-UP*y+(oo*math.cos(ph)+tt*math.sin(ph))*h),hp)@w
                W[n]=w
        return P,W
def slerpm(A,B,t):
    D=A.T@B;c=np.clip((np.trace(D)-1)/2,-1,1);a=math.acos(c)
    if a<1e-6:return A.copy()
    v=V(D[2,1]-D[1,2],D[0,2]-D[2,0],D[1,0]-D[0,1])/(2*math.sin(a)) if a<3.13 else V(1,0,0);return A@rv(v*a*t)
KEYS=['pos','rot','chest','head','hR','hL','wR','wL','fl','drop','heap','stP','stR','goP','goR']
Z3=V(0,0,0);BASE=dict(pos=Z3,rot=Z3,chest=Z3,head=Z3,hR=Z3,hL=Z3,wR=Z3,wL=Z3,fl=Z3,drop=V(0),heap=V(0),stP=V(-.55,.05,.10),stR=V(0,0,0),goP=V(.55,.075,.50),goR=V(70,0,-60))
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:np.atleast_1d(np.array(v,float)) for a,v in k.items()});return o
def keyed(K):
    T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS};return lambda t:{k:(track(v,t) if v else BASE[k]) for k,v in T.items()}
def sg(p,k=0.):return math.sin(2*math.pi*(p-k))
IT=2.8
def idle(t):
    p=t/IT;o=mk();o['pos']=V(.012*sg(p,.2),.030*sg(p),.010*sg(p,.35));o['rot']=V(1.8*sg(p,.2),2.5*sg(p,.3),1.6*sg(p,.1));o['chest']=V(1.6*sg(p,.28),1.5*sg(p,.4),0);o['head']=V(3+2.6*sg(p,.4),5*sg(p,.15),2*sg(p,.5))
    o['hR']=V(0,.010*sg(p,.1),0);o['wR']=V(1.5*sg(p,.3),0,2.2*sg(p,.2));o['hL']=V(.008*sg(p,.5),.022*sg(p,.3),.012*sg(p,.4));o['wL']=V(3*sg(p,.4),6*sg(p,.2),3*sg(p));o['fl']=V(2*sg(p,.5),2.5*sg(p,.6),3*sg(p,.7));return o
WT=1.0
def walk(t):
    p=t/WT;o=mk();o['pos']=V(.020*sg(p,.1),.026*sg(p),.012*sg(2*p,.1));o['rot']=V(8+2.2*sg(p,.25),3*sg(p,.05),3.2*sg(p,.15));o['chest']=V(3+1.8*sg(p,.35),-2*sg(p,.1),0);o['head']=V(-7+2.4*sg(p,.45),-3*sg(p,.2),-2*sg(p,.2))
    o['hR']=V(0,.018*sg(p,.2),.030*sg(p,.3));o['wR']=V(-9+4*sg(p,.35),0,3*sg(p,.2));o['hL']=V(.012*sg(p,.4),.020*sg(p,.55),-.022*sg(p,.3));o['wL']=V(-8+4*sg(p,.6),5*sg(p,.4),0);o['fl']=V(1.5*sg(p,.4),3*sg(p,.55),4*sg(p,.7));return o
AT=1.10;HT_=.55
ATK=[(0,mk()),
 (.16,dict(pos=V(0,-.035,-.03),rot=V(5,8,0),chest=V(4,5,0),head=V(6,-3,0),hL=V(.02,-.05,-.06),wL=V(5,0,0),hR=V(0,-.01,0),wR=V(2,0,-3))),
 (.38,dict(pos=V(-.02,.120,-.190),rot=V(-15,-15,3),chest=V(-10,-14,0),head=V(8,20,-3),hL=V(.03,.10,-.23),wL=V(-30,-20,0),hR=V(-.02,.10,-.01),wR=V(-10,0,10),fl=V(4,6,8))),
 (.44,dict(pos=V(-.022,.130,-.205),rot=V(-17,-17,3),chest=V(-11,-16,0),head=V(9,22,-3),hL=V(.03,.11,-.24),wL=V(-32,-22,0),hR=V(-.02,.11,-.01),wR=V(-11,0,11),fl=V(5,7,9))),
 (HT_,dict(pos=V(.01,-.045,.170),rot=V(25,14,-2),chest=V(13,16,0),head=V(-20,-16,2),hL=V(-.09,.060,.140),wL=V(-22,-14,0),hR=V(-.03,-.03,-.06),wR=V(-30,0,14),fl=V(-1,-2,-3))),
 (.62,dict(pos=V(.012,-.055,.200),rot=V(28,16,-2),chest=V(14,18,0),head=V(-22,-18,2),hL=V(-.09,.065,.145),wL=V(-12,-14,-8),hR=V(-.03,-.03,-.07),wR=V(-33,0,15))),
 (.74,dict(pos=V(.01,-.045,.175),rot=V(24,14,-1),chest=V(12,15,0),head=V(-17,-15,2),hL=V(-.08,.055,.130),wL=V(-26,-12,4),hR=V(-.03,-.02,-.06),wR=V(-28,0,12),fl=V(0,0,0))),
 (.94,dict(pos=V(0,.020,.040),rot=V(4,2,0),chest=V(2,3,0),head=V(1,-3,0),hL=V(-.01,.01,.03),wL=V(2,0,0),hR=V(0,.01,0),wR=V(-3,0,0))),
 (AT,mk())]
HT=.42
HITK=[(0,mk()),
 (.07,dict(pos=V(-.02,.045,-.150),rot=V(-20,10,-7),chest=V(-12,8,-4),head=V(-16,-14,8),hL=V(.03,.07,-.06),wL=V(-25,10,-20),hR=V(-.03,.03,.04),wR=V(12,0,12),fl=V(6,4,2))),
 (.16,dict(pos=V(-.018,-.030,-.130),rot=V(-6,7,-4),chest=V(6,4,-2),head=V(12,-6,-4),hL=V(.01,-.04,-.03),wL=V(12,4,8),hR=V(-.01,-.02,.01),wR=V(-4,0,-4),fl=V(-2,2,6))),
 (.27,dict(pos=V(-.008,-.040,-.055),rot=V(5,1,1),chest=V(6,0,0),head=V(8,1,2),hL=V(0,-.02,0),wL=V(4,0,2),hR=Z3,wR=V(-3,0,-2),fl=V(-1,-1,0))),
 (HT,mk())]
DT=1.70
DTH=[(0,mk()),
 (.13,dict(pos=V(-.02,.085,-.150),rot=V(-22,8,-6),chest=V(-14,6,-4),head=V(-24,-10,8),hL=V(.05,.12,-.08),wL=V(-30,15,-20),hR=V(-.04,.06,.03),wR=V(14,0,14),fl=V(8,8,8),drop=V(0),heap=V(0))),
 (.34,dict(pos=V(-.01,.060,-.130),rot=V(-12,4,3),chest=V(-4,2,2),head=V(-8,6,-6),hL=V(.05,.05,-.04),wL=V(-10,8,-12),hR=V(-.03,.02,.01),wR=V(4,0,6),fl=V(12,12,12),drop=V(0),heap=V(.12))),
 (.48,dict(heap=V(.72))),
 (.62,dict(pos=V(.02,-.480,.010),rot=V(16,-4,4),chest=V(12,-2,2),head=V(14,0,4),hL=V(.03,-.02,-.02),wL=V(10,0,-10),hR=V(-.02,.03,.02),wR=V(-4,0,8),fl=V(16,14,10),drop=V(.18),heap=V(1.))),
 (.80,dict(pos=V(.03,-.700,.060),rot=V(44,-6,6),chest=V(20,-3,3),head=V(16,2,6),hL=V(.10,.12,-.20),hR=V(-.09,.09,.03),fl=V(8,6,4),drop=V(.72),heap=V(1.))),
 (.92,dict(pos=V(.03,-.745,.085),rot=V(60,-7,7),chest=V(20,-3,3),head=V(10,3,8),drop=V(1.),stP=V(-.40,.245,.12),stR=V(0,24,72),goP=V(.50,.090,.52),goR=V(60,0,-70))),
 (1.02,dict(pos=V(.03,-.728,.085),rot=V(57,-7,7),chest=V(18,-3,3),head=V(6,3,9),stP=V(-.41,.225,.12),stR=V(0,24,75),goP=V(.56,.115,.57),goR=V(100,0,-95))),
 (1.18,dict(pos=V(.03,-.752,.090),rot=V(61,-7,8),chest=V(20,-3,3),head=V(12,3,11),stP=V(-.42,.205,.12),stR=V(0,24,77.5),goP=V(.63,.082,.62),goR=V(150,0,-110))),
 (DT,dict(pos=V(.03,-.765,.092),rot=V(63,-7,8),chest=V(21,-3,3),head=V(8,3,13),hL=V(.13,.16,-.30),hR=V(-.13,.12,.05),wR=V(-40,0,0),wL=V(-50,0,0),fl=V(8,6,4),drop=V(1.),heap=V(1.),stP=V(-.42,.205,.12),stR=V(0,24,77.5),goP=V(.66,.082,.64),goR=V(172,0,-114)))]
def bake(B,fn,dur,loop,fps=30,ov=4,flow=0.):
    N=int(round(dur*fps))+1;M=(N-1)*ov+1;ts=np.linspace(0,dur,M);dt=dur/(M-1);C=[fn(t) for t in ts]
    L=lambda x:x[:-1] if loop else x;R_=lambda y:np.vstack([y,y[:1]]) if loop else y
    def vel(an):v=np.gradient(np.vstack([an[-2:-1],an,an[1:2]]) if loop else an,dt,axis=0);return v[1:-1] if loop else v
    wa=vel(np.array([c['pos']+E(*c['rot'])@V(0,.10,0) for c in C]))+V(0,0,flow);rr=vel(np.array([c['rot'] for c in C]))*V(1,.3,1)
    en=np.ones((M,1)) if loop else smooth(np.clip(ts/.06,0,1))[:,None]*(1. if getattr(fn,'end',False) else smooth(np.clip((dur-ts)/.20,0,1))[:,None])
    lim=lambda x,k:k*np.tanh(x/k);lag=[]
    for k,(f,z,g,q) in enumerate(((3.2,.55,.20,.0010),(2.4,.45,.24,.0016),(1.9,.38,.30,.0022))):
        tl=np.stack([wa[:,2]*g,0*wa[:,0],-wa[:,0]*g],1)-np.radians(rr)*V(1,0,1)*q*40;x=R_(spring(L(tl),dt,f,z,0,loop));lag.append(np.array([lim(np.linalg.norm(a),.27)/(np.linalg.norm(a)+1e-9)*a for a in x])*en)
    hv=vel(np.array([c['pos']+E(*c['rot'])@(V(.33,.15,.2)+c['hL']) for c in C]));sl=[R_(spring(L(-hv*V(1,.0,1)*g),dt,f,.35,0,loop))*en for f,g in ((2.6,.34),(2.0,.50))]
    Ps=[];Ws=[]
    for i,c in enumerate(C):
        c['lag']=[l[i] for l in lag];c['sl']=[np.clip(l[i],-1.,1.) for l in sl];ph=ts[i]/dur*(1 if loop else 0)
        amp=(2.2,3.6,5.5) if loop else (0,0,0);c['wav']=[[amp[k]*math.sin(2*math.pi*(ph-j*3/8-.16*k)) for k in range(3)] for j in range(NC)]
        if not loop:   # 도는 동작이 아니면 같은 첫 자세에서 시작하고 끝난다
            c['wav']=[[a*math.sin(2*math.pi*(ts[i]/dur*2-j*3/8-.16*k))*en[i,0]*.8+(1-en[i,0])*0 for k,a in enumerate((2.2,3.6,5.5))] for j in range(NC)]
        P,W=B.solve(c);Ps.append(P);Ws.append(W)
    J=B.J;out={};S=range(0,M,ov)
    for n in B.R.order:
        if n=='root':continue
        pa=B.R.P[n];Q=[m2q(Ws[i][pa].T@Ws[i][n]) for i in S];Tr=np.array([Ws[i][pa].T@(Ps[i][n]-Ps[i][pa]) for i in S])
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        t0=J[n]-J[pa];mv=np.abs(Tr-t0).max()>1e-3;out[n]=(Tr if mv else None,np.array(Q))
    return (np.linspace(0,dur,N),out),[Ps[i] for i in S],[Ws[i] for i in S]
FLOW={'Walk':.12}
def clips():
    d_=keyed(DTH);d_.end=True;return (('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',keyed(ATK),AT,False),('Hit',keyed(HITK),HT,False),('Death',d_,DT,False))
def author(R,verbose=True):
    B=Body(R);out={}
    for n,f,d,lp in clips():
        B.warn={};c,P,W=bake(B,f,d,lp,flow=FLOW.get(n,0));out[n]=c;qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
        if verbose:print(n.ljust(8),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',B.warn,'| 옮김',[b for b,(t,_) in c[1].items() if t is not None])
    return out
