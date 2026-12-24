"""R1808 진흙등 거미 동작. 앞 +Z. 발은 땅 자리로 정하고 다리 세 마디를 거꾸로 푼다. 흙더미와 석등은 몸보다 늦게 기운다"""
from mo import *
V=lambda *a:np.array(a,float)
I3=np.eye(3);UP=V(0,1,0)
LG=[s+str(i) for i in (1,2,3,4) for s in 'LR']
class Body:
    def __init__(s,R):
        s.R=R;s.J=R.J;s.T=R.T;s.warn={};s.g={}
        for l in LG:
            a,b,c,d=R.J['a'+l],R.J['b'+l],R.J['c'+l],R.T['c'+l].copy();q=1 if l[0]=='L' else -1;h=V(a[0]-d[0],0,a[2]-d[2]);D=np.linalg.norm(h);u=h/D;r=c-d;v=c-a;n=nz(np.cross(v,UP));s.g[l]=dict(a=a,b=b,c=c,d=d,La=np.linalg.norm(b-a),Lb=np.linalg.norm(c-b),Lc=np.linalg.norm(r),th=math.atan2(r@u,r[1]),D=D,Fa=frame(nz(b-a),n),Fb=frame(nz(c-b),n),Fc=frame(nz(d-c),n))
    def solve(s,c):
        J=s.J;W={'root':I3};P={'root':J['root'].copy()}
        W['body']=E(*c['rot']);P['body']=J['body']+c['pos'];at=lambda n:P['body']+W['body']@(J[n]-J['body'])
        W['mound']=W['body']@E(*c.get('md',V(0,0,0)));P['mound']=at('mound');W['lamp']=W['mound']@E(*c.get('lp',V(0,0,0)));P['lamp']=P['mound']+W['mound']@(J['lamp']-J['mound'])
        W['head']=W['body']@E(*c['head']);P['head']=at('head')
        for k,q in (('L',1),('R',-1)):
            o,p_=c['jaw'];W['fang'+k]=W['head']@Rz(q*o)@Rx(-p_)@Ry(q*o*.35);P['fang'+k]=P['head']+W['head']@(J['fang'+k]-J['head'])
        for l in LG:
            g=s.g[l];f=g['d']+c['f'+l];S=P['body']+W['body']@(g['a']-J['body']);h=V(S[0]-f[0],0,S[2]-f[2]);D=np.linalg.norm(h)+1e-6;u=h/D
            th=np.clip(g['th']+(D-g['D'])*1.75-(S[1]-g['a'][1])*.35-c['f'+l][1]*.5,-.30,1.25);C=f+g['Lc']*(UP*math.cos(th)+u*math.sin(th));B_,C_,ov=ik2(S,C,g['La'],g['Lb'],UP+u*-.15)
            if ov>.004:
                # 모자라면 끝마디를 더 눕혀 발은 제자리에 둔다
                for th2 in np.linspace(th,1.45,24):
                    C=f+g['Lc']*(UP*math.cos(th2)+u*math.sin(th2));B_,C_,ov=ik2(S,C,g['La'],g['Lb'],UP+u*-.15)
                    if ov<=.002:break
                if ov>.004:s.warn[l]=max(s.warn.get(l,0),ov)
            v=C_-S;n=nz(np.cross(v,UP));P['a'+l]=S;W['a'+l]=frame(nz(B_-S),n)@g['Fa'].T;P['b'+l]=B_;W['b'+l]=frame(nz(C_-B_),n)@g['Fb'].T;P['c'+l]=C_;W['c'+l]=frame(nz(f-C_),n)@g['Fc'].T
        return P,W
KEYS=['pos','rot','head','jaw']+['f'+l for l in LG]
Z3=V(0,0,0);BASE=dict(pos=V(0,-.02,0),rot=V(2,0,0),head=V(4,0,0),jaw=V(0,0),**{'f'+l:Z3 for l in LG})
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:np.array(v,float) for a,v in k.items()});return o
def keyed(K):
    T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS};return lambda t:{k:(track(v,t) if v else BASE[k]) for k,v in T.items()}
def sg(p,k=0.):return math.sin(2*math.pi*(p-k))
def tap(p,a,b,h):   # 이 구간에만 발을 한 번 들었다 놓는다
    return h*math.sin(math.pi*(p-a)/(b-a))**2 if a<p<b else 0.
def idle(t,T=2.6):
    p=t/T;o=mk();o['pos']=o['pos']+V(.007*sg(p,.1),.012*sg(p),.006*sg(p,.3));o['rot']=o['rot']+V(1.0*sg(p,.15),.8*sg(p,.4),.9*sg(p,.05));o['head']=o['head']+V(2.6*sg(p,.25),4.*sg(p,.1),1.6*sg(p,.5));c=max(0,sg(2*p,.1));o['jaw']=V(2+7*c,3*c)
    o['fL1']=V(0,tap(p,.30,.48,.055),0);o['fR2']=V(0,tap(p,.62,.76,.04),0);return o
WT=.8333333333333334;ST=.165
PH={'L1':0,'R2':.05,'L3':-.04,'R4':.02,'R1':.5,'L2':.55,'R3':.46,'L4':.52}
def foot(p,A,lift,sw=.42):
    p%=1.;s=1-sw
    if p<s:return V(0,0,A-2*A*p/s)
    u=(p-s)/sw;return V(0,lift*math.sin(math.pi*u**.85)**1.15,-A+2*A*smooth(u))
def walk(t):
    p=t/WT;o=mk();o['pos']=V(.014*sg(p,.22),-.030+.014*math.cos(4*math.pi*(p-.08)),0);o['rot']=V(3+1.6*math.cos(4*math.pi*(p-.2)),3.2*sg(p,.05),3.0*sg(p,.28));o['head']=V(5+2.*math.cos(4*math.pi*(p-.3)),-3.*sg(p,.12),-2.*sg(p,.3));o['jaw']=V(4+3*sg(p,.1),2)
    for l in LG:o['f'+l]=foot(p+PH[l],ST*(1.08 if l[1] in '14' else .95),.115 if l[1] in '12' else .095)
    return o
AT=1.10;HT_=.55
ATK=[(0,mk()),
 (.13,dict(pos=V(0,-.055,-.05),rot=V(5,-3,1),head=V(8,3,0),jaw=V(4,3),fL1=Z3,fR1=Z3)),
 (.22,dict(fL1=V(.02,.16,-.02),fR1=V(-.01,.10,-.02))),
 (.36,dict(pos=V(-.02,.045,-.185),rot=V(-17,-9,3),head=V(-14,5,-3),jaw=V(30,18),fL1=V(.05,.50,.02),fR1=V(-.05,.30,.02),fL2=Z3,fR2=Z3)),
 (.42,dict(pos=V(-.022,.055,-.200),rot=V(-19,-10,3),head=V(-16,6,-3),jaw=V(36,22),fL1=V(.05,.55,.06),fR1=V(-.05,.33,.04))),
 (.49,dict(fL1=V(.00,.34,.44),fR1=V(-.05,.10,.14),fL2=V(0,.06,.08),fR2=V(0,.06,.07),jaw=V(34,18))),
 (HT_,dict(pos=V(.02,-.075,.300),rot=V(10,7,-3),head=V(3,-4,2),jaw=V(-9,-2),fL1=V(-.05,0,.50),fR1=V(-.04,0,.20),fL2=V(0,0,.15),fR2=V(0,0,.13),fL3=Z3,fR3=Z3,fL4=Z3,fR4=Z3)),
 (.61,dict(pos=V(.022,-.088,.320),rot=V(12,8,-3),head=V(4,-5,3),jaw=V(-7,0))),
 (.69,dict(pos=V(.02,-.080,.295),rot=V(8,6,-2),head=V(2,-3,-4),jaw=V(8,2))),
 (.75,dict(head=V(5,-3,3),jaw=V(-7,0),pos=V(.018,-.100,.275),fL1=V(-.05,0,.50),fR1=V(-.04,0,.20),fL2=V(0,0,.15),fR2=V(0,0,.13))),
 (.85,dict(fL1=V(-.02,.14,.26),fR2=V(0,.06,.06))),
 (.93,dict(pos=V(.006,-.045,.075),rot=V(4,2,0),head=V(4,-1,0),jaw=V(5,2),fL1=Z3,fR2=Z3,fR1=V(-.04,0,.20),fL2=V(0,0,.15))),
 (1.0,dict(fR1=V(-.02,.07,.10),fL2=V(0,.06,.07))),
 (1.06,dict(fR1=Z3,fL2=Z3)),
 (AT,mk())]
HT=.42
HITK=[(0,mk()),
 (.07,dict(pos=V(-.02,.030,-.115),rot=V(-13,6,-5),head=V(-16,-8,6),jaw=V(22,10),fL1=V(.02,.10,-.02),fR1=V(-.02,.15,-.02),fL2=Z3,fR2=Z3)),
 (.15,dict(pos=V(-.018,-.055,-.120),rot=V(-3,5,-4),head=V(8,-5,-4),jaw=V(8,6),fL1=V(.02,0,-.04),fR1=V(-.02,.03,-.05))),
 (.24,dict(pos=V(-.008,-.070,-.055),rot=V(7,1,1),head=V(12,1,2),jaw=V(4,2),fL1=V(.02,0,-.04),fR1=V(-.02,0,-.05))),
 (.33,dict(fL1=V(.01,.035,-.02),fR1=V(-.01,.035,-.025))),
 (HT,mk())]
DT=1.60
DTH=[(0,mk()),
 (.12,dict(pos=V(-.02,.07,-.12),rot=V(-20,5,-7),head=V(-22,-8,8),jaw=V(34,18),fL1=V(.03,.30,.0),fR1=V(-.03,.38,.0),fL2=Z3,fR2=Z3)),
 (.30,dict(pos=V(-.01,.02,-.09),rot=V(-12,3,3),head=V(-6,4,-6),jaw=V(20,10),fL1=V(.08,.16,.05),fR1=V(-.08,.18,.06),fL2=V(.03,.05,.02),fR2=V(-.03,.05,.02),fL3=Z3,fR3=Z3,fL4=Z3,fR4=Z3)),
 (.50,dict(pos=V(.02,-.225,.0),rot=V(8,-2,8),head=V(-4,2,6),jaw=V(18,22),fL1=V(.20,0,.20),fR1=V(-.16,0,.24),fL2=V(.20,0,.05),fR2=V(-.16,0,.07),fL3=V(.12,.05,-.03),fR3=V(-.10,.05,-.03),fL4=V(.09,.05,-.08),fR4=V(-.08,.05,-.08))),
 (.62,dict(pos=V(.024,-.300,.015),rot=V(2.5,-2,8),head=V(-8,2,8),jaw=V(30,50),fL1=V(.24,0,.23),fR1=V(-.18,0,.27),fL2=V(.25,0,.06),fR2=V(-.20,0,.08),fL3=V(.22,0,-.07),fR3=V(-.17,0,-.09),fL4=V(.17,0,-.19),fR4=V(-.14,0,-.21))),
 (.74,dict(pos=V(.024,-.272,.012),rot=V(3,-2,6),head=V(-14,3,6),jaw=V(24,46))),
 (.90,dict(pos=V(.026,-.306,.015),rot=V(2.5,-2,8),head=V(-7,3,10),jaw=V(31,52))),
 (1.20,dict(pos=V(.028,-.314,.018),rot=V(2.5,-3,9),head=V(-5,4,13),jaw=V(34,56))),
 (DT,dict(pos=V(.028,-.316,.018),rot=V(2.5,-3,9.5),head=V(-5,4,14),jaw=V(35,57)))]
def bake(B,fn,dur,loop,fps=30,ov=4):
    N=int(round(dur*fps))+1;M=(N-1)*ov+1;ts=np.linspace(0,dur,M);dt=dur/(M-1);C=[fn(t) for t in ts]
    # 흙더미·석등: 몸의 빠르기를 뒤늦게 따라오는 만큼 기운다
    an=np.array([c['pos']+(E(*c['rot'])@V(0,.45,0)) for c in C]);L=lambda x:x[:-1] if loop else x;R_=lambda y:np.vstack([y,y[:1]]) if loop else y
    v=np.gradient(np.vstack([an[-2:-1],an,an[1:2]]) if loop else an,dt,axis=0);v=v[1:-1] if loop else v;tl=np.stack([-v[:,2],np.zeros(M),v[:,0]],1)
    m=R_(spring(L(tl*5.5),dt,3.4,.38,0,loop));l=R_(spring(L(tl*9.),dt,2.9,.26,0,loop))
    if not loop:
        e=smooth(np.clip((dur-ts)/.18,0,1))[:,None] if fn is not None and not getattr(fn,'end',False) else np.ones((M,1));e=e*smooth(np.clip(ts/.06,0,1))[:,None];m=m*e;l=l*e
    lim=lambda x,k:k*np.tanh(x/k)
    Ps=[];Ws=[]
    for i,c in enumerate(C):c['md']=lim(m[i],5.);c['lp']=lim(l[i],13.);P,W=B.solve(c);Ps.append(P);Ws.append(W)
    J=B.J;out={};S=range(0,M,ov)
    for n in B.R.order:
        if n=='root':continue
        pa=B.R.P[n];Q=[m2q(Ws[i][pa].T@Ws[i][n]) for i in S];Tr=np.array([Ws[i][pa].T@(Ps[i][n]-Ps[i][pa]) for i in S])
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        t0=J[n]-J[pa];mv=np.abs(Tr-t0).max()>1e-3;out[n]=(Tr if mv else None,np.array(Q))
    return (np.linspace(0,dur,N),out),[Ps[i] for i in S],[Ws[i] for i in S]
def author(R,verbose=True):
    B=Body(R);out={};B.log={};d_=keyed(DTH);d_.end=True
    for n,f,d,lp in (('Idle',idle,2.6,True),('Walk',walk,WT,True),('Attack',keyed(ATK),AT,False),('Hit',keyed(HITK),HT,False),('Death',d_,DT,False)):
        B.warn={};c,P,W=bake(B,f,d,lp);out[n]=c;B.log[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
        if verbose:print(n.ljust(8),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',{a:round(v,3) for a,v in B.warn.items()},'| 옮김',[b for b,(t,_) in c[1].items() if t is not None])
    return out
