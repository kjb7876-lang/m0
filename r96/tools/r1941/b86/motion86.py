"""R1943 순찰자 동작 여덟: 숨죽인 대기, 무거운 순찰 걸음, 열쇠 찌르기, 꾸러미 후려치기, 뒤따르는 발소리(무릎을 들어 내리찍음), 피격, 얼굴에 금이 가며 쓰러짐.
열쇠 꾸러미는 손의 움직임을 받아 흔들리는 추로 풀고, 공격에서만 겨눈 쪽으로 곧게 뻗는다."""
import sys;sys.path[:0]=['/tmp/h3','/tmp/s86']
from hb import *
H=None;D2=math.pi/180
aimv=lambda p,y=0.:V(math.cos(p*D2)*math.sin(y*D2),-math.sin(p*D2),math.cos(p*D2)*math.cos(y*D2))   # 0 = 앞, 90 = 아래, -90 = 위
def cubic(ts,A,t):from_=np.interp;return np.stack([from_(t,ts,A[:,i]) for i in range(A.shape[1])],1)
def upsample(ts,A,q):
    from scipy.interpolate import CubicSpline as CS
    return CS(ts,A)(q)
KT={0:(26,0),1:(62,15),2:(-58,-15)}   # 열쇠마다 보는 쪽과 옆으로 벌어진 각(model86 의 key 와 같은 값)
FAN=np.array([2.,-17.,19.]);PL=(.30,.235,.19);DAMP=(1.5,1.9,2.2)
TIP=(.66,.52,.44)   # 손의 고리에서 열쇠 끝까지
def flo(p,d,i):
    m=(.035-p[1])/TIP[i]
    if d[1]>=m:return d
    m=min(m,-.02) if p[1]>.055 else 0.;q=V(d[0],0,d[2]);n=float(np.linalg.norm(q));q=q/n if n>.05 else V(-.5,0,.86);return q*math.sqrt(max(0,1-m*m))+Y*m
def keys(R,ts,P,W,aim,loop,free=None,out=None):
    """손 자리·돌기 → 고리와 세 열쇠의 돌기. aim(t) = (겨눔 0~1, 방향, 벌어짐, 다른 열쇠 겨눔). free = (놓는 시각, 눕는 방향)"""
    dt=ts[1]-ts[0];sub=8;T=ts[-1];q=np.linspace(0,T,(len(ts)-1)*sub+1);hd=np.array([p['handR'] for p in P]);piv=np.array([p['handR']+w['handR']@(R.J['ring']-R.J['handR']) for p,w in zip(P,W)]);pv=upsample(ts,piv,q);h=q[1]-q[0];n=len(q);X=[pv[0]-Y*l for l in PL];Vv=[np.zeros(3) for _ in PL];rec=None;g=V(0,-9.8,0)
    passes=5 if loop else 1
    if not loop:
        for _ in range(240):   # 처음 자세에서 가만히 매달리게
            for i in range(3):X[i]=pv[0]-Y*PL[i]
    for ps in range(passes):
        rec=np.zeros((n,3,3))
        for k in range(n):
            p=pv[k];pv0=pv[k-1] if k else (pv[-2]+pv[0]-pv[-1] if loop else pv[0]);vp=(p-pv0)/h;a=aim(q[k])
            for i in range(3):
                v=Vv[i]+g*h;v=v-(v-vp)*min(1,DAMP[i]*h);x=X[i]+v*h;w=a[0] if i==0 else a[3];
                if w>0:t_=p+nz(a[1])*PL[i];x=x+(t_-x)*(1-math.exp(-46*w*w*h))
                d=flo(p,nz(x-p),i);x=p+d*PL[i];Vv[i]=(x-X[i])/h;X[i]=x;rec[k,i]=d
    S=np.arange(0,n,sub);d0=rec[S,0];m=len(S);Wr=[];ax=X_=V(1,0,0);ph=np.zeros((m,3));lay=np.zeros(m);u=None
    for k in range(m):   # 고리 틀: -Y 가 큰 열쇠 쪽, X 는 나란히 옮기기
        y=-d0[k]
        if u is None:u=nz(V(1,0,0)-y*y[0])
        else:u=nz(u-y*(u@y))
        z=np.cross(u,y);Wr.append(np.stack([u,y,z],1))
        a=aim(ts[k])
        for i in range(3):
            v=Wr[k].T@rec[S[k],i];lag=math.degrees(math.atan2(v[2],-v[1])) if i else 0.;ph[k,i]=np.clip(-lag*.8,-34,34)+FAN[i]*a[2]
    # 돌이 틀어짐을 고르게 푼다(끝 자세 = 처음 자세)
    e=Wr[0].T@Wr[-1];tw=math.atan2(e[0,2],e[0,0]) if (d0[0]@d0[-1])>.9 else 0.
    for k in range(m):Wr[k]=Wr[k]@Ry(-math.degrees(tw)*k/(m-1))
    if loop:
        for i in range(1,3):ph[:,i]+=(ph[0,i]-ph[-1,i])*np.linspace(0,1,m)
        Wr[-1]=Wr[0]
    Tr=np.tile(R.J['ring']-R.J['handR'],(m,1))
    if free:
        tr,dirn,spot=free;Tr=np.zeros((m,3));k0=int(round(tr/dt));base=R.J['ring']-R.J['handR'];vel=(piv[k0]-piv[k0-1])/dt;pos=piv[k0].copy();vel=vel*.5+(V(*spot)-pos)*V(1,0,1)*2.2;P0=Wr[k0].copy();landed=0.
        for k in range(m):
            if k<=k0:Tr[k]=base;continue
            for _ in range(8):
                vel=vel+g*dt/8;pos=pos+vel*dt/8
                if pos[1]<.035:pos[1]=.035;vel=V(vel[0]*.35,-vel[1]*.28 if vel[1]<-.5 else 0,vel[2]*.35);landed=landed or ts[k]
            a=float(smooth((ts[k]-tr)/.30));dd=nz(rec[S[k0],0]*(1-a)+nz(V(*dirn))*a);y=-dd;u=P0[:,0]*(1-a)+Y*(1. if P0[1,0]>=0 else -1.)*a;u=nz(u-y*(u@y));Wr[k]=np.stack([u,y,np.cross(u,y)],1);sp=1+1.0*float(smooth((ts[k]-tr)/.34));j=10*math.exp(-9*max(0,ts[k]-(landed or 9)))*math.sin(60*max(0,ts[k]-(landed or 9))) if landed else 0
            for i in range(3):ph[k,i]=FAN[i]*sp+(ph[k0,i]-FAN[i])*(1-a)+j*(i-1)
            lay[k]=a;Tr[k]=W[k]['handR'].T@(pos-P[k]['handR'])
    o={};q0=None
    Q=[m2q(W[k]['handR'].T@Wr[k]) for k in range(m)]
    for i in range(1,m):
        if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
    o['ring']=(Tr,np.array(Q))
    for i in range(3):o[f'ky{i}']=(None,np.array([m2q(Rx(-ph[k,i])@Ry(-KT[i][0]*lay[k])@Rz(-KT[i][1]*lay[k])) for k in range(m)]))   # 바닥에서는 비스듬한 열쇠도 납작하게 눕는다
    return o
def build(R,verbose=True):
    global H
    H=Hum(R,base=dict(hip=V(0,-.014,0),hipR=V(1,0,0),spi=V(2,0,0),che=V(4,0,0),hed=V(0,0,5),aR=V(.045,.020,.060,.25),aL=V(.005,.004,.010,.1),lR=V(.012,0,-.035,0,9),lL=V(.012,0,.050,0,11)));K=H.keyed;hang=lambda t:(0.,V(0,-1,0),1.,0.)
    # ---- 대기: 숨은 얕고, 빈 얼굴이 천천히 기울다가 한 번 짧게 까딱인다
    TI=4.2
    def idle(t):
        p=t/TI;tw=lambda a,w:math.exp(-((p-a)/w)**2);j=tw(.62,.022)-.5*tw(.675,.03);lean=.5-.5*math.cos(TAU*p)
        return H.mk(hip=V(.014*S_(p,.02),-.005*(1-math.cos(2*TAU*p))*.5,0),hipR=V(.4*S_(2*p),2.4*S_(p,.1),1.0*S_(p,.05)),spi=V(1.1*S_(2*p,.1),0,0),che=V(1.7*S_(2*p,.16),1.6*S_(p,.18),-1.2*S_(p,.05)),hed=V(3*lean+5*j,-3.0*S_(p,.1),11*lean+15*j),aR=V(.004*S_(p,.1),.004*S_(2*p,.2)+.018*j,.010*S_(p,.2)+.022*j),aL=V(.004*S_(p),.004*S_(2*p,.2),.012*S_(p,.3)))
    # ---- 걸음: 윗몸은 굳은 채 발만 무겁게 내디딘다
    # 뒤꿈치부터 길게 내딛고, 디딘 다리는 곧게 편 채 그 위로 몸이 넘어간다(엉덩이는 두 발이 벌어질 때 낮고 한 발로 설 때 높다)
    TW=1.24;AM=.408;DU=.60;VW=2*AM/(DU*TW)
    walk,_=H.walk(TW,am=AM,lift=.105,duty=DU,drop=0.,bob=0.,lean=2.,twist=11.,roll=3.2,arm=.125,toe=27.,add=lambda p:dict(hip=V(0,-.028-.036*math.cos(TAU*(2*p-.02)),.012),hed=V(-1+1.4*S_(2*p,.3),0,-3*S_(p,.1)),che=V(1.0,0,0),aR=V(.03,.012,.03),aL=V(.02,.0,.02)))
    TT=.84
    turn,_=H.walk(TT,am=.045,lift=.085,duty=.60,drop=.030,bob=.016,lean=2.,twist=4.,roll=3.,arm=.02,toe=16.,add=lambda p:dict(hed=V(0,0,2*S_(p))))
    # ---- 공격 1: 몸을 낮춰 열쇠를 허리 뒤로 당겼다가, 온몸을 던져 찌르고 자물쇠 돌리듯 비튼다
    TA=1.52
    a1=K([(.16,dict(hip=V(0,-.030,-.06),hipR=V(4,-10,0),che=V(2,-6,0),hed=V(-4,14,4),aR=V(.09,.05,-.06,.3),lR=V(.02,.03,-.05,8,4))),
      (.42,dict(hip=V(-.02,-.135,-.17),hipR=V(13,-26,-3),spi=V(6,-6,0),che=V(6,-10,0),hed=V(-16,40,10),aR=V(.20,.10,-.20,.35,.0,-20),aL=V(.02,.20,.33,.6),lR=V(.03,0,-.24,14,22,.3),lL=V(.02,0,.10,0,-4))),
      (.66,dict(hip=V(-.02,-.150,-.19),hipR=V(14,-29,-3),spi=V(6,-7,0),che=V(6,-11,0),hed=V(-17,44,16),aR=V(.21,.11,-.24,.35,.0,-22),aL=V(.02,.22,.36,.6),lR=V(.03,0,-.24,18,22,.3),lL=V(.02,0,.10,0,-4))),
      (.74,dict(hip=V(0,-.13,.00),hipR=V(18,-8,0),spi=V(6,0,0),che=V(6,2,0),hed=V(-20,8,6),aR=V(.10,.22,.10,.5,.1,-20),aL=V(.05,.14,.06,.4),lR=V(.02,.12,.10,8,10),lL=V(.02,0,.08,14,0))),
      (.86,dict(hip=V(.01,-.150,.06),hipR=V(19,24,2),spi=V(8,8,0),che=V(7,11,0),hed=V(-24,-40,-4),aR=V(.10,.45,.27,.3,.0,-14),aL=V(.16,.18,-.30,.4),lR=V(.02,0,.44,-2,6),lL=V(.03,0,-.20,36,6))),
      (.98,dict(hip=V(.01,-.165,.08),hipR=V(21,27,3),spi=V(8,9,0),che=V(7,12,0),hed=V(-24,-44,14),aR=V(.09,.46,.28,.3,.0,-14),aL=V(.17,.20,-.32,.4),lR=V(.02,0,.44,0,6),lL=V(.03,0,-.20,40,6))),
      (1.20,dict(hip=V(0,-.080,.05),hipR=V(8,10,0),spi=V(3,3,0),che=V(2,4,0),hed=V(-8,-16,4),aR=V(.02,.14,.12,.3),aL=V(.04,.05,-.06,.2),lR=V(.02,0,.44,0,4),lL=V(.03,.05,-.02,14,4))),
      (1.38,dict(hip=V(0,-.02,.06),aR=V(.01,.03,.02),lR=V(0,.05,.20,6,0),lL=V(0,0,.0,0,0))),(TA,{})])
    def g1(t):
        w=float(track([(0,0.),(.20,.25),(.42,1.),(1.02,1.),(1.24,.15),(1.36,0.),(TA,0.)],t)[0]);p,y,s,b=track([(0,(70,0,1,0)),(.42,(16,-30,.7,.25)),(.66,(10,-26,.55,.3)),(.74,(8,-12,.4,.5)),(.86,(5,2,.3,.75)),(1.02,(7,2,1.2,.6)),(1.22,(60,0,1.2,0)),(TA,(70,0,1,0))],t);return w,aimv(p,y),s,b*(w>0)
    # ---- 공격 2: 꾸러미를 어깨 위로 크게 돌려 올렸다가 옆으로 후려친다
    TB=1.62
    a2=K([(.18,dict(hip=V(0,-.02,-.02),hipR=V(-3,-12,3),che=V(-3,-10,2),hed=V(2,16,-4),aR=V(.16,.22,.00,.5),aL=V(.03,.06,.08,.2))),
      (.46,dict(hip=V(-.035,-.020,-.09),hipR=V(-9,-34,6),spi=V(-6,-10,3),che=V(-9,-20,6),hed=V(8,56,-12),aR=V(.17,.86,-.10,.9,-.2,10),aL=V(.08,.28,.26,.5),lR=V(.04,0,-.15,4,20),lL=V(.03,.05,.12,-8,0))),
      (.66,dict(hip=V(-.045,-.018,-.11),hipR=V(-11,-38,7),spi=V(-7,-11,3),che=V(-10,-22,6),hed=V(9,62,-14),aR=V(.16,.90,-.14,.9,-.2,14),aL=V(.08,.31,.29,.5),lR=V(.04,0,-.15,6,20),lL=V(.03,.10,.14,-10,0))),
      (.76,dict(hip=V(-.01,-.07,.06),hipR=V(6,-14,2),spi=V(3,0,0),che=V(2,0,0),hed=V(-6,14,-4),aR=V(.26,.60,.18,.4,0,0),aL=V(.14,.12,.04,.4),lR=V(.03,0,-.10,20,12),lL=V(.03,0,.36,-4,0))),
      (.86,dict(hip=V(.02,-.095,.16),hipR=V(12,26,-4),spi=V(4,14,0),che=V(3,22,-4),hed=V(-12,-52,4),aR=V(-.17,.58,.42,.2,.15,-6),aL=V(.18,.14,-.22,.4),lR=V(.03,0,-.10,34,8),lL=V(.03,0,.40,0,0))),
      (.98,dict(hip=V(.03,-.120,.18),hipR=V(15,46,-5),spi=V(6,18,0),che=V(5,26,-5),hed=V(-14,-78,8),aR=V(-.44,.40,.24,.1,.2,-6),aL=V(.20,.18,-.26,.5),lR=V(.04,0,-.06,40,14),lL=V(.03,0,.40,0,4))),
      (1.12,dict(hip=V(.03,-.105,.17),hipR=V(12,50,-5),spi=V(5,18,0),che=V(4,28,-5),hed=V(-10,-82,8),aR=V(-.46,.24,.20,.1,.2,-6),aL=V(.18,.16,-.22,.4),lR=V(.04,.0,-.02,38,14),lL=V(.03,0,.40,0,4))),
      (1.36,dict(hip=V(0,-.040,.12),hipR=V(4,16,0),spi=V(1,5,0),che=V(1,8,0),hed=V(-2,-24,4),aR=V(-.02,.08,.08,.2),aL=V(.05,.04,-.04),lR=V(.02,.07,.10,10,4),lL=V(.02,0,.34,0,0))),
      (1.50,dict(hip=V(0,-.012,.03),lL=V(0,.04,.10,4,0),lR=V(0,0,.0,0,0))),(TB,{})])
    def g2(t):
        w=float(track([(0,0.),(.16,.0),(.44,.8),(.70,.95),(.80,1.),(1.10,.9),(1.24,.1),(1.34,0.),(TB,0.)],t)[0]);p,y,s,b=track([(0,(80,-30,1,0)),(.30,(20,-120,1.2,.3)),(.46,(-52,-165,1.5,.6)),(.66,(-40,-172,1.7,.6)),(.76,(-26,-70,2.0,.6)),(.86,(-6,13,2.4,.72)),(.98,(12,78,1.9,.7)),(1.12,(30,96,1.4,.6)),(1.34,(80,40,1.2,0)),(TB,(80,0,1,0))],t);return w,aimv(p,y),s,b*(w>0)
    # ---- 기술 '뒤따르는 발소리': 꾸러미를 치켜들어 짤랑이고, 무릎을 높이 들었다가 바닥을 내리찍는다
    TC=1.80
    jig=lambda t:math.sin(t*46)*float(smooth((t-.34)/.06)*smooth((.80-t)/.10))
    c0=K([(.20,dict(hip=V(.03,-.03,-.02),hipR=V(2,-6,-3),che=V(0,-4,-3),hed=V(6,4,4),aR=V(.10,.34,.16,.4),aL=V(.05,.06,.03,.2))),
      (.46,dict(hip=V(.055,.004,-.05),hipR=V(-8,-8,-6),spi=V(-6,-2,-3),che=V(-9,-4,-5),hed=V(14,8,16),aR=V(.02,1.00,.12,.5,0,20),aL=V(.18,.10,.02,.5),lR=V(.0,.40,.20,24,0))),
      (.74,dict(hip=V(.060,.014,-.06),hipR=V(-10,-10,-7),spi=V(-7,-2,-3),che=V(-10,-5,-6),hed=V(17,10,20),aR=V(.02,1.03,.10,.5,0,24),aL=V(.20,.14,.0,.5),lR=V(.0,.50,.24,26,0))),
      (.98,dict(hip=V(-.01,-.185,.14),hipR=V(24,4,2),spi=V(12,2,0),che=V(12,3,0),hed=V(-30,-6,-4),aR=V(.06,.10,.34,.3,0,-10),aL=V(.24,.06,-.14,.6),lR=V(.03,0,.36,0,4),lL=V(.02,0,-.12,26,6))),
      (1.10,dict(hip=V(-.01,-.215,.15),hipR=V(27,4,2),spi=V(13,2,0),che=V(13,3,0),hed=V(-28,-6,-10),aR=V(.06,.07,.33,.3,0,-10),aL=V(.25,.04,-.16,.6),lR=V(.03,0,.36,0,4),lL=V(.02,0,-.12,30,6))),
      (1.32,dict(hip=V(0,-.150,.12),hipR=V(16,2,0),spi=V(6,0,0),che=V(6,1,0),hed=V(-14,-2,2),aR=V(.04,.04,.16,.2),aL=V(.10,.02,-.04,.3),lR=V(.03,0,.36,0,4),lL=V(.02,0,-.12,18,6))),
      (1.60,dict(hip=V(0,-.03,.03),hipR=V(3,0,0),aR=V(.01,.01,.03),lR=V(0,.05,.12,4,0),lL=V(0,0,.0,0,0))),(TC,{})])
    def cast(t):c=c0(t);j=jig(t);c['aR']=c['aR']+V(.018*j,.022*math.cos(t*46)*abs(j),0,0,0,9*j);c['hed']=c['hed']+V(0,0,2.5*j);return c
    def gc(t):
        w=float(track([(0,0.),(.18,0.),(.40,.55),(.74,.55),(.90,.9),(1.0,1.),(1.16,.6),(1.34,0.),(TC,0.)],t)[0]);p,y,s,b=track([(0,(85,0,1,0)),(.30,(20,-40,1.4,.3)),(.46,(-62,-30,1.9,.5)),(.74,(-66,-20,1.9,.5)),(.86,(-10,0,1.3,.6)),(.98,(48,0,.9,.7)),(1.12,(66,0,1.2,.5)),(TC,(88,0,1,0))],t);j=jig(t);return w,nz(aimv(p,y)+V(.30*j,0,.16*math.cos(t*39)*abs(j))),s+.7*j,b*(w>0)
    # ---- 피격: 빈 얼굴이 홱 젖혀졌다가 먼저 제자리로 돌아온다
    TH=.56
    hit=K([(.06,dict(hip=V(.03,-.03,-.10),hipR=V(-13,14,5),spi=V(-9,5,2),che=V(-10,8,4),hed=V(-20,14,18),aR=V(.07,.06,.10,.3),aL=V(.10,.10,.14,.3),lR=V(0,0,-.05,10))),(.16,dict(hip=V(.03,-.085,-.10),hipR=V(-3,10,3),spi=V(1,4,1),che=V(6,5,2),hed=V(16,-4,-12),aR=V(.03,.0,.02,.2),aL=V(.05,.03,.05,.2),lR=V(0,0,-.06,14))),(.32,dict(hip=V(.01,-.035,-.03),hipR=V(1,3,0),che=V(2,1,0),hed=V(0,-4,-14),lR=V(0,0,-.03,4))),(TH,{})])
    # ---- 쓰러짐: 두 손이 얼굴로 올라가고 금이 번진다 → 무릎이 풀려 뒤로 무너진다 → 열쇠가 먼저 바닥에 떨어진다
    TD=2.5;f0,Tb=H.die_back(T=1.5,yaw=-10.,add={.94:dict(aR=V(.20,-.02,.02,.4),aL=V(.02,.30,.22,.6)),1.04:dict(aR=V(.21,-.03,.0,.4),aL=V(.04,.26,.22,.6)),1.18:dict(aR=V(.23,-.04,-.02,.4),aL=V(.26,.02,.05,.5))})
    pre=K([(.10,dict(hip=V(.02,-.03,-.11),hipR=V(-13,8,4),spi=V(-8,3,0),che=V(-9,5,3),hed=V(-20,8,12),aR=V(.08,.08,.10,.3),aL=V(.10,.12,.16,.3),lR=V(0,0,-.10,8))),(.34,dict(hip=V(0,-.075,-.09),hipR=V(8,4,0),spi=V(9,0,0),che=V(12,2,0),hed=V(20,0,-6),aR=V(.06,.06,.12,.4),aL=V(-.13,.66,.17,.7,.1,-30),lR=V(0,0,-.10,14))),(.60,dict(hip=V(0,-.085,-.09),hipR=V(9,2,0),spi=V(10,0,0),che=V(13,0,0),hed=V(24,2,7),aR=V(.06,.04,.12,.4),aL=V(-.14,.68,.17,.7,.1,-30),lR=V(0,0,-.10,14))),(.86,dict(hip=V(0,-.09,-.10),hipR=V(-4,2,2),spi=V(-2,0,0),che=V(-6,0,0),hed=V(-26,4,-9),aR=V(.09,.05,.08,.3),aL=V(.04,.40,.14,.6,.1,-10),lR=V(0,0,-.10,10)))],True)
    def death(t):
        w=float(smooth((t-.74)/.24));a=pre(min(t,.86));b=f0(max(0,t-.66) if t>.66 else 0.);return {k:a[k]*(1-w)+b[k]*w for k in a}
    CL=[('idle',idle,TI,True),('walk',walk,TW,True),('turn',turn,TT,True),('atk1',a1,TA,False),('atk2',a2,TB,False),('cast',cast,TC,False),('hit',hit,TH,False),('death',death,TD,False)]
    out=H.author([(('Death' if n=='death' else n),f,d,l) for n,f,d,l in CL],verbose);out={n.lower():v for n,v in out.items()};LG={n.lower():v for n,v in H.LOG.items()};clips={}
    AIM=dict(atk1=g1,atk2=g2,cast=gc);FREE=dict(death=(.92,(-.93,-.02,.34),(-.72,0,.02)))
    for n,_,d,l in CL:
        ts,tr=out[n];P,W=LG[n];ts=np.asarray(ts);tr=dict(tr);tr.update(keys(R,ts,P,W,AIM.get(n,hang),l,FREE.get(n)))
        z=np.zeros((len(ts),3));base=R.J['crk']-R.J['head'];z[:]=base
        if n=='death':z=z+np.outer(np.array([float(smooth((t-.40)/.06)) for t in ts])*.060*1.13,Z)
        tr['crk']=(z,np.tile(V(0,0,0,1),(len(ts),1)));clips[n]=(ts,tr)
    meta=dict(idle=dict(loop=1),walk=dict(loop=1,speed=round(VW,3)),turn=dict(loop=1),atk1=dict(loop=0,hit=.86,snap=.66),atk2=dict(loop=0,hit=.86,snap=.66),cast=dict(loop=0,hit=.98,snap=.74),hit=dict(loop=0),death=dict(loop=0));r4=lambda a:[round(float(x),4) for x in a];tl=lambda n:r4(R.T[n]-R.J[n])
    X=dict(clips=meta,chains=[dict(b=['hf'],w=15,c=4.2,g=.04,wind=.07,lim=7),dict(b=['hs'],w=14,c=4.0,g=.04,wind=.07,lim=6),dict(b=['hb'],w=13,c=3.6,g=.04,wind=.10,lim=9)],tails={b:tl(b) for b in ('hf','hs','hb')},cols=[],
        kick=dict(hips=[.12,.12,.08,12,.30],spine=[.10,.08,.05,12,.3],chest=[.26,.26,.15,12,.28],head=[.40,.38,.24,10,.22]),reach={'ky0':r4([0,-.60,.05]),'ky1':r4([0,-.46,.04]),'ky2':r4([0,-.38,.04]),'handL':r4([0,-.12,0]),'head':r4([0,.38,0])},flat=[dict(b='ring',z=[0,-1,0],n=[1,0,0])])
    return clips,X,(CL,LG)
