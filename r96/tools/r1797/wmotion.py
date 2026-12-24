"""R1797 주사실 감시환각 동작. 앞 +Z, 오른쪽 -X. 발이 없는 떠 있는 천 몸: 몸 조종값에 꼬리·버클 고리·앞 붕대가 용수철로 늦게 따라온다.
공격은 1.0초, 앞 붕대가 닿는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다)."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')))+'/r96/tools/r1590')
from mo import *
FPS=30;OV=4;TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k))
# x y z 옮김 | pit 앞으로 숙임 yaw 돌기 rol 옆 기울기 | che 가슴 hd 고개 숙임 hy 고개 돌리기 | tp 꼬리 뒤로 ts 꼬리 옆으로 | ex 앞 붕대 늘이기 rp 숙임 ry 옆 | lp 고리 들기 ls 고리 옆
K=('x','y','z','pit','yaw','rol','che','hd','hy','tp','ts','ex','rp','ry','lp','ls')
FOLLOW=dict(tp=(1.7,.42),ts=(1.6,.42),rp=(3.6,.38),ry=(3.0,.40),lp=(2.6,.34),ls=(2.4,.34))
def keyed(rows):
    T={k:[(t,[d[k]]) for t,d in rows if k in d] or [(0,[0.])] for k in K};return lambda t:{k:float(track(v,t)[0]) for k,v in T.items()}
Z0={k:0. for k in K}
def idle(t):
    """숨 쉬듯 오르내리며 고개를 좌우로 돌려 감시한다"""
    p=t/3.2;return dict(Z0,y=.030*S_(p),x=.014*S_(p,.3),z=.010*S_(p,.15),pit=2.4*S_(p,.12),rol=1.8*S_(p,.35),che=2.*S_(p,.25),hd=2.4*S_(2*p,.1),hy=11*S_(p,.05),yaw=2.5*S_(p,.12),tp=6*S_(p,.30),ts=9*S_(p,.42),ex=.02*S_(2*p,.2),rp=7*S_(p,.35),ry=8*S_(p,.28),lp=7*S_(2*p,.3),ls=8*S_(p,.45))
def walk(t):
    """앞으로 기운 채 물결치듯 미끄러진다"""
    p=t/1.2;return dict(Z0,y=.02+.036*S_(p),x=.016*S_(p,.25),z=.014*S_(p,.4),pit=17+3.4*S_(p,.18),rol=3.2*S_(p,.05),yaw=2.6*S_(p,.2),che=-2+2.4*S_(p,.32),hd=-10-2.4*S_(p,.25),hy=2*S_(p,.4),tp=9+11*S_(p,.40),ts=13*S_(p,.30),ex=-.02+.02*S_(p,.3),rp=-8+9*S_(p,.45),ry=6*S_(p,.4),lp=-6+13*S_(p,.45),ls=9*S_(p,.55))
AT=1.;HIT=.5
ATK=keyed([(0,Z0),
 (.14,dict(z=-.05,y=.03,pit=-5,che=-4,hd=4,tp=-3,ex=-.05,rp=-4,lp=8,yaw=-5)),
 (.33,dict(z=-.14,y=.06,pit=-10,che=-9,hd=9,hy=6,tp=-5,ex=-.12,rp=-18,ry=-10,lp=16,yaw=-14,rol=-4)),
 (.40,dict(z=-.13,y=.06,pit=-9,che=-9,hd=8,hy=6,tp=-5,ex=-.12,rp=-24,ry=-10,yaw=-15,rol=-4)),
 (.455,dict(rp=-92)),
 (HIT,dict(z=.20,y=-.06,pit=33,che=9,hd=-25,hy=0,tp=14,ex=.26,rp=-84,ry=4,lp=-22,yaw=7,rol=3)),
 (.57,dict(z=.24,y=-.08,pit=36,che=10,hd=-28,tp=17,ex=.30,rp=-60,ry=6,lp=-26,yaw=9,rol=3)),
 (.70,dict(z=.17,y=-.03,pit=24,che=5,hd=-17,tp=11,ex=.14,rp=-20,ry=4,lp=-8,yaw=5,rol=2)),
 (.86,dict(z=.04,y=.015,pit=3,che=-1,hd=-2,tp=-3,ex=.0,rp=3,ry=0,lp=7,yaw=0,rol=0)),(AT,Z0)])
HT=.44
HITK=keyed([(0,Z0),
 (.06,dict(z=-.10,x=.02,y=.01,pit=-20,rol=7,yaw=9,che=-10,hd=-16,hy=8,tp=-22,ts=8,rp=24,ry=14,lp=-22,ls=12)),
 (.15,dict(z=-.12,x=.02,y=-.02,pit=-13,rol=5,yaw=8,che=-3,hd=6,hy=6,tp=10,ts=-6,rp=-10,ry=-6,lp=14,ls=-8)),
 (.29,dict(z=-.035,x=.005,y=-.005,pit=2,rol=-1,yaw=0,che=2,hd=2,hy=0,tp=3,ts=2,rp=3,ry=2,lp=-3,ls=2)),(HT,Z0)])
DT=1.6
DTH=keyed([(0,Z0),
 (.12,dict(z=-.09,y=.05,pit=-16,rol=6,yaw=8,che=-10,hd=-14,hy=8,tp=-6,ts=8,rp=20,ry=12,lp=-18,ls=10)),
 (.32,dict(z=-.08,y=.09,pit=-6,rol=-8,yaw=-4,che=-4,hd=8,hy=-6,tp=8,ts=-12,rp=-20,ry=-8,lp=20,ls=-10)),
 (.62,dict(z=.06,y=-.40,pit=48,rol=-12,yaw=-6,che=8,hd=-2,hy=-8,tp=4,ts=-4,ex=.0,rp=-95,lp=8)),
 (.76,dict(z=.10,y=-.62,pit=78,rol=-16,yaw=-8,che=6,hd=-36,hy=-12,tp=-14,ts=4,rp=-124,lp=-20,ls=6)),
 (.88,dict(z=.105,y=-.58,pit=76,rol=-16,yaw=-8,che=0,hd=-46,tp=-12,ts=6,rp=-124,lp=-40)),
 (1.04,dict(z=.11,y=-.64,pit=82,rol=-17,yaw=-8,che=3,hd=-38,hy=-16,tp=-25,ts=8,ex=.05,rp=-124,ry=16,lp=-58,ls=16)),
 (DT,dict(z=.11,y=-.64,pit=82,rol=-17,yaw=-8,che=3,hd=-36,hy=-17,tp=-25,ts=9,ex=.05,rp=-124,ry=18,lp=-60,ls=18))])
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
    L={b:[] for b in R.order};Tr={b:[] for b in R.order};c={k:v for k,v in C.items()};td=[lag(C['tp'],.05*i) for i in range(4)];tq=[lag(C['ts'],.06*i) for i in range(4)];ld=[lag(C['lp'],.05*i) for i in range(3)];lq=[lag(C['ls'],.05*i) for i in range(3)];r1=lag(C['rp'],.05);r1y=lag(C['ry'],.05)
    fade=np.zeros(Mn) if loop or name=='Death' else smooth((ts-(T-.14))/.14)
    for i in range(0,Mn,OV):
        q=1-fade[i];g=lambda k:c[k][i]
        L['root'].append(np.eye(3));L['body'].append(E(g('pit'),g('yaw'),g('rol')));Tr['body'].append(np.array([g('x'),g('y'),g('z')]));L['chest'].append(E(g('che')));L['head'].append(E(g('hd'),g('hy')))
        for k in range(4):L[f'tl{k}'].append(E(td[k][i]*(.55,.8,1.,1.2)[k]*q,0,-tq[k][i]*(.45,.7,.9,1.1)[k]*q))
        for k in range(3):L[f'lp{k}'].append(E(ld[k][i]*(1,.85,.9)[k]*q,lq[k][i]*(1,1.1,.9)[k]*q));L[f'lq{k}'].append(E(ld[k][i]*.6*q,lq[k][i]*.7*q))
        L['rb0'].append(E(g('rp')*.55*q,g('ry')*.6*q));L['rb1'].append(E(r1[i]*.65*q,r1y[i]*.7*q));Tr['rb0'].append(np.array([0,0,g('ex')*.35*q]));Tr['rb1'].append(np.array([0,0,g('ex')*.65*q]))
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
