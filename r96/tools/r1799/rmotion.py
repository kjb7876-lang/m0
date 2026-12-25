"""R1799 중독의 폐허핵 동작. 앞 +Z. 발이 없는 떠 있는 폐허: 몸 조종값에 건물 묶음(벌어짐)·뿌리·떠다니는 집이 용수철로 늦게 따라온다.
공격은 1.0초, 분화구를 앞세워 부딪는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다)."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')))+'/r96/tools/r1590')
from mo import *
from ruin import DB,GA,C0
FPS=30;OV=4;TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k))
# x y z 옮김 | pit 앞으로 숙임 yaw 돌기 rol 옆 기울기 | op 건물이 바깥으로 벌어짐 | tp 뿌리 뒤로 ts 옆으로 | dr 집이 바깥으로 dz 앞으로 dy 위로 sp 돌기 fl 바닥으로 떨어짐
K=('x','y','z','pit','yaw','rol','op','tp','ts','dr','dz','dy','sp','fl')
FOLLOW=dict(tp=(1.7,.40),ts=(1.6,.40),op=(6.5,.50),dr=(5.5,.45),dz=(4.2,.45),dy=(1.8,.45))
def keyed(rows):
    T={k:[(t,[d[k]]) for t,d in rows if k in d] or [(0,[0.])] for k in K};return lambda t:{k:float(track(v,t)[0]) for k,v in T.items()}
def axr(a,deg):
    a=np.asarray(a,float);a=a/np.linalg.norm(a);t=math.radians(deg);k=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+math.sin(t)*k+(1-math.cos(t))*k@k
Z0={k:0. for k in K}
def idle(t):
    """숨 쉬듯 오르내리고 건물 사이가 벌어졌다 닫힌다"""
    p=t/3.2;return dict(Z0,y=.028*S_(p),x=.010*S_(p,.3),pit=2.2*S_(p,.12),rol=2.0*S_(p,.35),yaw=3.2*S_(p,.1),op=1.6+1.8*S_(p,.25),tp=6*S_(p,.30),ts=8*S_(p,.42),dr=.018*S_(p,.2),dy=.026*S_(p,.45),sp=9*S_(p,.3))
def walk(t):
    """분화구를 앞세우고 기울어 미끄러진다"""
    p=t/1.2;return dict(Z0,y=.02+.034*S_(p),x=.014*S_(p,.25),z=.012*S_(p,.4),pit=11+2.6*S_(p,.18),rol=3.6*S_(p,.05),yaw=3.0*S_(p,.2),op=2.5+2.0*S_(p,.35),tp=20+8*S_(p,.40),ts=11*S_(p,.30),dr=.01+.014*S_(p,.3),dz=-.045+.016*S_(p,.2),dy=.026*S_(p,.45),sp=12*S_(p,.35))
AT=1.;HIT=.5
ATK=keyed([(0,Z0),
 (.14,dict(z=-.05,y=.03,pit=-6,op=-1,tp=-5,dr=-.02,dz=-.02,yaw=-4)),
 (.34,dict(z=-.17,y=.07,pit=-15,op=-3,tp=-14,dr=-.05,dz=-.07,yaw=-9,rol=-4,sp=-25)),
 (.41,dict(z=-.17,y=.07,pit=-15,op=-3,tp=-15,dr=-.055,dz=-.08,yaw=-9,rol=-4,sp=-30)),
 (HIT,dict(z=.24,y=-.05,pit=24,op=17,tp=44,dr=.10,dz=.12,yaw=4,rol=3,sp=30)),
 (.57,dict(z=.28,y=-.06,pit=27,op=18,tp=48,dr=.11,dz=.17,yaw=5,rol=3,sp=45)),
 (.72,dict(z=.17,y=-.02,pit=15,op=8,tp=22,dr=.05,dz=.06,yaw=3,rol=1,sp=25)),
 (.88,dict(z=.03,y=.012,pit=1,op=0,tp=-3,dr=.0,dz=.0,yaw=0,rol=0,sp=4)),(AT,Z0)])
HT=.44
HITK=keyed([(0,Z0),
 (.06,dict(z=-.10,x=.02,y=.01,pit=-15,rol=8,yaw=8,op=9,tp=-20,ts=8,dr=.06,dz=-.05,dy=.02,sp=18)),
 (.15,dict(z=-.12,x=.02,y=-.02,pit=-9,rol=5,yaw=6,op=5,tp=8,ts=-6,dr=.05,dz=-.04,sp=10)),
 (.29,dict(z=-.035,x=.005,y=-.005,pit=2,rol=-1,yaw=0,op=1,tp=3,ts=2,dr=.01,dz=-.01,sp=3)),(HT,Z0)])
DT=1.6
DTH=keyed([(0,Z0),
 (.12,dict(z=-.08,y=.05,pit=-12,rol=6,yaw=8,op=10,tp=-10,ts=8,dr=.06,dy=.03,sp=20,fl=0)),
 (.34,dict(z=-.06,y=.07,pit=-4,rol=-7,yaw=-4,op=3,tp=8,ts=-10,dr=.04,sp=0,fl=.0)),
 (.66,dict(z=.02,y=-.38,pit=16,rol=-14,yaw=-8,op=5,tp=62,ts=-10,dr=.10,sp=-40,fl=.80)),
 (.78,dict(z=.03,y=-.42,pit=18,rol=-17,yaw=-9,op=20,tp=74,ts=-12,dr=.15,sp=-65,fl=1.)),
 (.90,dict(z=.03,y=-.38,pit=16,rol=-16,yaw=-9,op=22,tp=74,ts=-12,dr=.17,sp=-75,fl=.93)),
 (1.06,dict(z=.03,y=-.42,pit=19,rol=-18,yaw=-10,op=29,tp=76,ts=-12,dr=.18,sp=-82,fl=1.)),
 (DT,dict(z=.03,y=-.42,pit=19,rol=-18,yaw=-10,op=30,tp=76,ts=-12,dr=.18,sp=-84,fl=1.))])
CLIP=[('Idle',idle,3.2,True),('Walk',walk,1.2,True),('Attack',ATK,AT,False),('Hit',HITK,HT,False),('Death',DTH,DT,False)]
LOG={};LIFT={}
def bake(R,name,f,T,loop):
    N=int(round(T*FPS))+1;Mn=(N-1)*OV+1;ts=np.linspace(0,T,Mn);dt=T/(Mn-1);C=[f(t) for t in ts];C={k:np.array([c[k] for c in C]) for k in K};J=R.J
    for k,(fr,z) in FOLLOW.items():
        # 몸이 도는 만큼 뒤처지는 몫을 더한 뒤 용수철을 거친다
        a=C[k];y=spring(a[:-1,None] if loop else a[:,None],dt,fr,z,0,loop)[:,0];y=np.r_[y,y[0]] if loop else y
        if not loop and name!='Death':q=smooth((ts-(T-.14))/.14);y=y*(1-q)+a*q
        C[k]=y
    if name in LIFT:C['y']=C['y']+np.interp(ts,np.linspace(0,T,len(LIFT[name])),LIFT[name])
    def lag(a,d):   # 사슬 아래 마디일수록 늦게
        if loop:return np.interp((ts-d)%T,ts,a)
        return np.interp(np.maximum(ts-d,0),ts,a)
    L={b:[] for b in R.order};Tr={b:[] for b in R.order};c=C;td=[lag(C['tp'],.05*i) for i in range(3)];tq=[lag(C['ts'],.06*i) for i in range(3)];od=[lag(C['op'],.012*((i*5)%6)) for i in range(6)];dl=[{k:lag(C[k],.018*((i*4)%9)) for k in ('dr','dz','dy','sp')} for i in range(len(DB))]
    fade=np.zeros(Mn) if loop or name=='Death' else smooth((ts-(T-.14))/.14);DG=[np.array(b[:3]) for b in DB]
    for i in range(0,Mn,OV):
        q=1-fade[i];g=lambda k:c[k][i];Bm=E(g('pit'),g('yaw'),g('rol'));bt=np.array([g('x'),g('y'),g('z')])
        L['root'].append(np.eye(3));L['body'].append(Bm);Tr['body'].append(bt)
        for k,a in enumerate(GA):
            d=np.array([math.sin(math.radians(a)),0,-math.cos(math.radians(a))]);ax=np.cross([0,1.,0],d);o=od[k][i]*q
            if name=='Death':o*=(1.,.75,1.2,.9,1.15,.8)[k]
            L[f'g{k}'].append(axr(ax,o))
        for k in range(3):L[f'rt{k}'].append(E(td[k][i]*(.45,.5,.45)[k]*q,0,-tq[k][i]*(.4,.6,.8)[k]*q))
        for k,p in enumerate(DG):
            e=dl[k];d=p-C0;d=d*np.array([1,.55,1.]);d=d/np.linalg.norm(d);v=d*e['dr'][i]*q+np.array([0,e['dy'][i]*(1 if k%2 else -1)*q,e['dz'][i]*q*(1.25 if p[2]>0 else .7)]);fl=g('fl')
            if fl:   # 바닥으로 떨어진 자리(세계) → 몸 좌표
                w=C0+bt+Bm@(p+v-C0);t=np.array([p[0]*1.18+.03*(k%3),DB[k][3]*.52,p[2]*1.3+.10*(k%2)]);w=w*(1-fl)+t*fl;v=Bm.T@(w-C0-bt)+C0-p
            Tr[f'd{k}'].append(v);s=e['sp'][i]*q*(1 if k%2 else -1);L[f'd{k}'].append(E(s*.5,s,s*.35) if name!='Death' else Bm.T@E(s*.3,s,0))
    out={};Ps=[];Ws=[]
    for b in R.order:
        Q=np.array([m2q(x) for x in L[b]])
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        out[b]=((np.array(Tr[b])+(J[b]-J[R.P[b]])) if Tr[b] else None,Q)
    for i in range(N):
        pw={'root':J['root'].copy()};ww={'root':np.eye(3)}
        for b in R.order[1:]:
            pa=R.P[b];pw[b]=pw[pa]+ww[pa]@(J[b]-J[pa]+(Tr[b][i] if Tr[b] else 0));ww[b]=ww[pa]@L[b][i]
        Ps.append(pw);Ws.append(ww)
    return (np.linspace(0,T,N),out),Ps,Ws
def author(R,verbose=True):
    out={}
    for n,f,T,loop in CLIP:
        c,P,W=bake(R,n,f,T,loop);out[n]=c;LOG[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
        if verbose:print(n.ljust(7),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4))
    return out
