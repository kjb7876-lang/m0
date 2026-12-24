"""R1800 거짓천국 근위천사 동작. 앞 +Z, 오른쪽 -X. 두 발은 땅에 박는 IK, 두 손은 가슴 기준 자리로 움직이는 IK, 창은 몸 기준 방향을 따로 잡는다.
옷자락·늘어진 소매·날개는 용수철로 늦게 따라온다. 공격은 1.0초, 창끝이 닿는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다)."""
import os,sys
sys.path.insert(0,(os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..')))+'/r96/tools/r1590')
from mo import *
V=lambda *a:np.array(a,float);I3=np.eye(3);TAU=2*math.pi;S_=lambda p,k=0.:math.sin(TAU*(p-k));C_=lambda p,k=0.:math.cos(TAU*(p-k));SX={'R':-1,'L':1}
CH=('skF','skB','slR','slL');WG=('w0R','w0L','w1R','w1L')
class Body:
    def __init__(s,R):s.R=R;s.J=R.J;s.warn={}
    def solve(s,c,y=None):
        J=s.J;W={'root':I3};P={'root':J['root'].copy()}
        def fk(n,Rl=I3,Rw=None,p=None):
            pa=s.R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=W[pa]@Rl if Rw is None else Rw
        fk('hips',Rw=E(*c['hipR']),p=J['hips']+c['hip']);fk('spine',E(*c['spi']));fk('chest',E(*c['che']));fk('head',E(*c['hed']));q=y or {}
        # 날개: c['w'] = (펼침, 뒤로 젖힘, 끝 말림). 왼쪽은 거울. 엎어지면 날개 면이 등과 나란히 눕는다
        fl=34*float(smooth(np.clip((c['hipR'][0]-30)/50,0,1)))
        for k in 'RL':
            a=q.get('w0'+k,c['w']);b=q.get('w1'+k,c['w']);m=SX[k];fk('w0'+k,Ry(-m*(a[0]*.35*(1-fl/60)+fl))@Rx(a[1])@Rz(m*a[0]));fk('w1'+k,E(b[2]+b[1]*.3,0,m*b[0]*.45))
        for n in ('skF','skB'):v=q.get(n,(0,0));fk(n,E(v[0],0,v[1]))
        for k in 'RL':
            a,f,h=['%s%s'%(b,k) for b in ('arm','fore','hand')];o=c['a'+k];m=V(SX[k],1,1);S=P['chest']+W['chest']@(J[a]-J['chest']);T=P['chest']+W['chest']@(J[h]+o[:3]*m-J['chest']);la,lb=np.linalg.norm(J[f]-J[a]),np.linalg.norm(J[h]-J[f]);u=nz(J[h]-J[a]);v=J[f]-J[a];p0=nz(v-u*(v@u));pole=nz(W['chest']@(p0+V(SX[k]*o[3],o[4],0)))
            K,T,ov=ik2(S,T,la,lb,pole);q0=nz(np.cross(u,p0));q1=nz(np.cross(nz(T-S),pole));P[a]=S;W[a]=frame(nz(K-S),q1)@frame(nz(v),q0).T;P[f]=K;W[f]=frame(nz(T-K),q1)@frame(nz(J[h]-J[f]),q0).T;P[h]=T;W[h]=W[f]@E(o[5],0,0)
            if ov>.004:s.warn['팔'+k]=max(s.warn.get('팔'+k,0),ov)
            if k=='R':   # 창: 앞으로 눕히는 각(0 = 세움, 90 = 앞을 겨눔), 옆 기울기, 자루를 미끄러뜨린 길이. 주먹도 창을 따라 돈다
                g=c['sp'];Rs=Ry(c['hipR'][1]*g[3]+g[2])@Rz(g[1])@Rx(g[0]);W['handR']=Rs;P['sp']=P['handR']+Rs@(J['sp']-J['handR'])+Rs@V(0,g[4],0);W['sp']=Rs
                # 창끝이 바닥을 뚫으면: 선 창은 손안에서 위로 미끄러지고, 누운 창은 바닥에 얹힌다
                r=Rs[1,1];low=P['sp'][1]-max(r*1.05,-r*.66)-.018
                if low<0:k_=float(smooth((abs(r)-.2)/.3));P['sp']=P['sp']+Rs@V(0,1,0)*(np.sign(r)*-low*k_/max(abs(r),.2))+V(0,-low*(1-k_),0)
            n='sl'+k;v=q.get(n,(0,0));P[n]=P[f]+W[f]@(J[n]-J[f]);W[n]=W['chest']@E(v[0],0,v[1])
            f=c['l'+k];th,si,ft=['%s%s'%(b,k) for b in ('th','si','ft')];S=P['hips']+W['hips']@(J[th]-J['hips']);tip=s.R.T[ft]+f[:3]*m;Rf=Ry(f[4]*SX[k])@Rx(f[3])
            if f[3]<0:hl=J[ft]*V(1,0,1)-V(0,0,.05);A=hl+f[:3]*m+Rf@(J[ft]-hl)
            else:A=tip+Rf@(J[ft]-s.R.T[ft])
            a,b=np.linalg.norm(J[si]-J[th]),np.linalg.norm(J[ft]-J[si]);u=nz(J[ft]-J[th]);v=J[si]-J[th];p0=nz(v-u*(v@u));pole=nz(p0*.4+(W['hips']@p0)*.6+V(SX[k]*f[5],0,.2));K,T,ov=ik2(S,A,a,b,pole)
            if ov>.004:s.warn['발'+k]=max(s.warn.get('발'+k,0),ov)
            q0=nz(np.cross(u,p0));q1=nz(np.cross(nz(T-S),pole));P[th]=S;W[th]=frame(nz(K-S),q1)@frame(nz(v),q0).T;P[si]=K;W[si]=frame(nz(T-K),q1)@frame(nz(J[ft]-J[si]),q0).T;P[ft]=T;W[ft]=Rf
        s.P,s.W=P,W;return P,W
    def drive(s,c):
        """옷자락이 가고 싶어 하는 각도: 몸이 기울면 아래로 늘어지고, 앞자락은 앞다리가 뒷자락은 뒷다리가 밀어낸다"""
        P,W=s.solve(c);o={n:np.array(c['w'],float) for n in WG};lie=float(smooth(np.clip((abs(c['hipR'][2])+abs(c['hipR'][0])-30)/35,0,1)));t=[]
        for k in 'RL':d=W['hips'].T@(P['si'+k]-P['th'+k]);t.append(math.degrees(math.atan2(d[2],-d[1])))
        g=W['hips'].T@V(0,-1,0);px=math.degrees(math.atan2(g[2],-g[1]));pz=math.degrees(math.atan2(g[0],-g[1]));k=.7*(1-lie)
        o['skF']=[float(np.clip(min(-px*k,-max(0,max(t)-27)*.8),-50,30)),float(np.clip(pz*k,-30,30))];o['skB']=[float(np.clip(max(-px*k,max(0,4-min(t))*.75)+c['cp'][0],-25,50)),float(np.clip(pz*k,-30,30))]
        g=W['chest'].T@V(0,-1,0);px=math.degrees(math.atan2(g[2],-g[1]));pz=math.degrees(math.atan2(g[0],-g[1]))
        for q in 'RL':o['sl'+q]=[float(np.clip(-px*.9*(1-.6*lie)+c['cp'][1],-75,75)),float(np.clip(pz*.9*(1-.6*lie),-60,60))]
        return o
KEYS=('hip','hipR','spi','che','hed','w','cp','sp','aR','aL','lR','lL')
N_={'aR':6,'aL':6,'lR':6,'lL':6,'sp':5}
full=lambda k,v:(lambda v:np.r_[v,np.zeros(N_.get(k,3)-len(v))])(np.atleast_1d(np.array(v,float)))
ST=dict(lR=V(.0,0,-.02,0,6,.2),lL=V(.0,0,.045,0,6,.2))
BASE={k:np.zeros(N_.get(k,3)) for k in KEYS};BASE.update({k:v.copy() for k,v in ST.items()});BASE['hip']=V(0,-.012,0);HD0=V(-4,-3,0);AR0=V(.0,.0,.105,0,0,0);BASE['hed']=HD0.copy();BASE['aR']=AR0.copy();BASE['sp']=V(9,0,0,0,0)   # 고개를 카메라 쪽으로, 창은 얼굴 옆으로 비켜 세움
def mk(**k):o={a:v.copy() for a,v in BASE.items()};o.update({a:full(a,v) for a,v in k.items()});return o
def keyed(K):
    K=[(t,{a:full(a,v) for a,v in d.items()}) for t,d in K];T={k:[(t,d[k]) for t,d in K if k in d] for k in KEYS};return lambda t:{k:(track(v,t) if v else BASE[k].copy()) for k,v in T.items()}
H0=BASE['hip']
IT=3.2
def idle(t):
    """보초처럼 꼿꼿이 서서 숨 쉰다. 날개가 천천히 벌어졌다 접히고, 얼굴 없는 고개가 갸웃한다"""
    p=t/IT;o=mk();o['hip']=H0+V(.008*S_(p),-.004+.006*S_(2*p,.1),0);o['hipR']=V(.6*S_(2*p,.2),1.5*S_(p,.1),.8*S_(p,.05));o['spi']=V(1.*S_(2*p,.18),0,0);o['che']=V(1.6*S_(2*p,.24),0,-.6*S_(p,.1));o['hed']=HD0+V(2+2*S_(2*p,.42),7*S_(p,.15),7*S_(p,.35))
    o['w']=V(6*S_(p,.25)+2,-2.5*S_(p,.33),4*S_(p,.42));o['aL']=V(0,.008*S_(2*p,.3),.006*S_(2*p,.3));o['aR']=AR0+V(.002*S_(p),.004*S_(2*p,.3),0,0,0,0);o['sp']=V(9+1.5*S_(p,.2),1.2*S_(p,.05),0,0,0);o['cp']=V(1.5*S_(p,.4),3*S_(p,.45),0);return o
WT=1.10;DUTY=.60;AM=.205
def step(p,k):
    p%=1.;am=AM
    if p<DUTY:u=p/DUTY;return V(-.02,0,am-2*am*u,30*float(smooth((u-.62)/.38))-12*float(1-smooth(u/.16)),5,.2)
    u=(p-DUTY)/(1-DUTY);return V(-.02+.015*math.sin(math.pi*u),.085*math.sin(math.pi*u**.9),-am+2*am*float(smooth(u)),float(np.interp(u,[0,.25,.6,1],[30,30,2,-12])),5,.2)
def walk(t):
    """창을 지팡이처럼 짚는 행진. 걸음마다 날개가 들썩이고 옷자락이 뒤로 쓸린다"""
    p=t/WT;o=mk();o['lR']=step(p,'R');o['lL']=step(p+.5,'L');b=S_(2*p,.02)
    o['hip']=H0+V(-.022*S_(p,-.05),-.030+.018*b,.008*S_(2*p,.2));o['hipR']=V(4+1.2*S_(2*p,.1),-8*C_(p),2.8*S_(p,-.05));o['spi']=V(1.5*S_(2*p,.18),5*C_(p),-1.2*S_(p));o['che']=V(1+1.6*S_(2*p,.25),7*C_(p),-1.6*S_(p,.05));o['hed']=HD0+V(-4+2.5*S_(2*p,.4),-4*C_(p,.03),-1.5*S_(p,.1))
    o['w']=V(8+7*S_(2*p,.38),4+3*S_(2*p,.45),5*S_(2*p,.55));o['aR']=V(.01,.035+.045*S_(p,-.18),.085+.045*C_(p,.45),0,0,0);o['sp']=V(9-4*C_(p,.42),1.5*S_(p),0,0,0);o['aL']=V(0,.008*b,.010*C_(p),0,0,0);o['cp']=V(9+5*S_(2*p,.35),6+6*S_(2*p,.5),0);return o
AT=1.;HIT=.5
# 창을 뒤로 끌어 눕히고, 크게 내디디며 창끝을 앞으로 곧게 찌른다(원화의 공격 자세)
RD=dict(lL=V(.0,.0,.045,0,6,.2),lR=ST['lR'])
ATK=keyed([(0,mk()),
 (.12,dict(hip=H0+V(0,-.020,-.015),hipR=V(1,-8,0),che=V(1,-8,0),hed=V(0,14,0),w=V(-6,-3,-3),aR=V(.02,.02,.03),sp=V(14,0,0,0,0),aL=V(.01,.01,.02),lR=V(.01,.05,-.08,14,8,.2))),
 (.33,dict(hip=V(.0,-.100,-.120),hipR=V(-5,-28,1),spi=V(-2,-7,0),che=V(-3,-14,2),hed=V(4,44,0),w=V(20,-14,-10),cp=V(-3,-6,0),aR=V(.045,-.060,-.250,.5,.3,0),sp=V(84,0,-3,0,.44),aL=V(.07,.03,.12,.3,0,0),lL=ST['lL'],lR=V(.03,0,-.24,14,14,.2))),
 (.40,dict(hip=V(.0,-.106,-.128),hipR=V(-5,-30,1),spi=V(-2,-7,0),che=V(-3,-15,2),hed=V(4,46,0),w=V(24,-16,-12),aR=V(.045,-.060,-.262,.5,.3,0),sp=V(87,0,-3,0,.48),aL=V(.07,.03,.13,.3,0,0),lL=V(.0,.075,.14,-8,6,.2),lR=V(.03,0,-.24,16,14,.2))),
 (HIT,dict(hip=V(.0,-.115,-.030),hipR=V(7,20,-1),spi=V(3,5,0),che=V(3,12,-1),hed=V(-15,-44,0),w=V(20,17,10),cp=V(16,20,0),aR=V(-.03,.210,.300,.4,.0,0),sp=V(86,0,-1,0,.56),aL=V(.13,-.10,-.12,.4,0,0),lL=V(.0,.0,.36,0,6,.2),lR=V(.03,0,-.24,34,14,.2))),
 (.58,dict(hip=V(.0,-.120,-.015),hipR=V(8,22,-1),spi=V(3,6,0),che=V(4,13,-1),hed=V(-16,-46,0),w=V(24,22,13),cp=V(22,26,0),aR=V(-.03,.210,.305,.4,.0,0),sp=V(87,0,-1,0,.58),aL=V(.14,-.10,-.13,.4,0,0),lL=V(.0,.0,.36,0,6,.2),lR=V(.03,0,-.24,38,14,.2))),
 (.74,dict(hip=V(0,-.110,.130),hipR=V(6,8,0),spi=V(2,2,0),che=V(2,4,0),hed=V(-6,-12,0),w=V(12,4,2),cp=V(10,8,0),aR=V(.045,.05,.07,.2,0,0),sp=V(52,0,0,0,.22),aL=V(.05,-.02,-.02,.2,0,0),lL=V(.0,.0,.36,0,6,.2),lR=V(.03,0,-.24,34,14,.2))),
 (.87,dict(hip=V(0,-.040,.02),hipR=V(1,0,0),w=V(-3,-1,-2),sp=V(10,0,0,0,0),aR=V(0,.01,.01),aL=V(0,0,0),lL=V(.0,.06,.20,4,6,.2),lR=V(.01,.05,-.12,14,8,.2))),
 (.95,dict(lL=ST['lL'],lR=ST['lR'])),(AT,mk())])
HT=.44
HITK=keyed([(0,mk()),
 (.06,dict(hip=H0+V(.02,-.012,-.060),hipR=V(-8,10,3),spi=V(-6,4,0),che=V(-6,6,3),hed=V(-9,8,6),w=V(20,-8,-8),cp=V(-10,14,0),aR=V(.01,.03,.03),sp=V(-9,-4,0,0,0),aL=V(.05,.06,.08,.3,0,0),lR=V(.0,0,-.02,10,6,.2))),
 (.15,dict(hip=H0+V(.02,-.050,-.062),hipR=V(-3,7,2),spi=V(-1,3,0),che=V(2,4,2),hed=V(10,4,4),w=V(-8,6,6),cp=V(8,-8,0),aR=V(.01,.0,.01),sp=V(-4,-2,0,0,0),aL=V(.03,.02,.04,.2,0,0),lR=V(.0,0,-.02,12,6,.2))),
 (.29,dict(hip=H0+V(.004,-.020,-.016),hipR=V(1,1,0),che=V(1.5,0,0),hed=V(1,0,0),w=V(4,-2,-2),lR=V(.0,0,-.02,3,6,.2))),(HT,mk())])
DT=1.6
# 무릎이 꺾여 주저앉고, 앞으로 엎어지며 날개가 등을 덮는다. 창은 손에서 옆으로 눕는다
DTH=keyed([(0,mk()),
 (.12,dict(hip=H0+V(.01,-.01,-.055),hipR=V(-9,6,2),spi=V(-5,2,0),che=V(-9,4,2),hed=V(-20,6,8),w=V(34,-12,-10),cp=V(-8,10,0),aR=V(.01,.03,.03),sp=V(-6,-4,0,0,0),aL=V(.06,.06,.10,.3,0,0))),
 (.36,dict(hip=V(.0,-.190,-.02),hipR=V(6,2,-2),spi=V(6,0,0),che=V(8,0,0),hed=V(16,-4,8),w=V(10,8,8),aR=V(.0,.06,.02,.2,0,0),sp=V(6,-6,0,0,0),aL=V(.03,-.02,.04,.2,0,0),lR=V(.0,0,-.06,34,6,.2),lL=V(.0,0,.02,24,6,.2))),
 (.58,dict(hip=V(.0,-.400,.0),hipR=V(14,2,-3),spi=V(9,0,0),che=V(12,0,0),hed=V(22,-6,10),w=V(4,14,12),aR=V(-.01,.13,.05,.2,0,0),sp=V(16,-20,0,0,0),aL=V(.05,-.14,.04,.2,0,0),lR=V(.01,.02,-.26,72,8,.2),lL=V(.01,.02,-.18,66,8,.2))),
 (.70,dict(hip=V(.0,-.415,.02),hipR=V(20,2,-3),spi=V(12,0,0),che=V(14,0,0),hed=V(20,-6,10))),
 (.90,dict(hip=V(.0,-.560,.10),hipR=V(68,2,-3),spi=V(9,0,0),che=V(6,0,0),hed=V(-6,-14,10),w=V(26,4,4),aR=V(.05,.24,.04,.4,0,0),sp=V(72,-60,0,0,0),aL=V(.20,.14,.02,.4,0,0),lR=V(.01,.09,-.40,78,8,.2),lL=V(.01,.09,-.35,78,8,.2))),
 (1.00,dict(hip=V(.0,-.600,.12),hipR=V(93,2,-3),spi=V(1,0,0),che=V(-3,0,0),hed=V(-18,-34,8),w=V(48,-10,-10),aR=V(.10,.30,-.08,.5,0,0),sp=V(86,-78,0,0,0),aL=V(.26,.22,-.10,.5,0,0),lR=V(.01,.12,-.44,80,8,.2),lL=V(.01,.12,-.40,80,8,.2))),
 (1.10,dict(hip=V(.0,-.592,.12),hipR=V(91,2,-3),w=V(36,2,4))),
 (1.24,dict(hip=V(.0,-.605,.12),hipR=V(94,2,-3),spi=V(1,0,0),che=V(-3,0,0),hed=V(-16,-40,8),w=V(44,-6,-6),aR=V(.10,.30,-.08,.5,0,0),sp=V(88,-80,0,0,0),aL=V(.26,.22,-.10,.5,0,0),lR=V(.01,.12,-.44,80,8,.2),lL=V(.01,.12,-.40,80,8,.2))),
 (DT,dict(hip=V(.0,-.605,.12),hipR=V(94,2,-3),spi=V(1,0,0),che=V(-3,0,0),hed=V(-16,-40,8),w=V(44,-6,-6),aR=V(.10,.30,-.08,.5,0,0),sp=V(88,-80,0,0,0),aL=V(.26,.22,-.10,.5,0,0),lR=V(.01,.12,-.44,80,8,.2),lL=V(.01,.12,-.40,80,8,.2)))])
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',ATK,AT,False),('Hit',HITK,HT,False),('Death',DTH,DT,False)]
LOG={};LIFT={}
SPR=[(n,3.2,.42) for n in ('w0R','w0L')]+[(n,2.5,.40) for n in ('w1R','w1L')]+[('skF',3.2,.5),('skB',2.7,.46),('slR',2.6,.42),('slL',2.6,.42)]
def bake(B,fn,dur,loop,name='',fps=30,ov=4):
    N=int(round(dur*fps))+1;Mn=(N-1)*ov+1;ts=np.linspace(0,dur,Mn);dt=dur/(Mn-1);C=[{a:full(a,v) for a,v in fn(t).items()} for t in ts];D=[B.drive(c) for c in C];Y={}
    for n,f,z in SPR:
        a=np.array([d[n] for d in D],float);y=spring(a[:-1] if loop else a,dt,f,z,0,loop);y=np.vstack([y,y[:1]]) if loop else y
        if not loop and name!='Death':k=smooth((ts-(dur-.14))/.14)[:,None];y=y*(1-k)+a*k
        Y[n]=y
    if name in LIFT:
        for c,q in zip(C,np.interp(ts,np.linspace(0,dur,len(LIFT[name])),LIFT[name])):c['hip']=c['hip']+V(0,q,0)
    Ps=[];Ws=[]
    for i,c in enumerate(C):P,W=B.solve(c,{n:Y[n][i] for n in Y});Ps.append(P);Ws.append(W)
    out={};S=range(0,Mn,ov);J=B.J
    for n in B.R.order:
        if n=='root':out[n]=(None,np.tile(V(0,0,0,1),(N,1)));continue
        pa=B.R.P[n];Q=[m2q(Ws[i][pa].T@Ws[i][n]) for i in S];Tr=np.array([Ws[i][pa].T@(Ps[i][n]-Ps[i][pa]) for i in S])
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        out[n]=(Tr if np.abs(Tr-(J[n]-J[pa])).max()>1e-4 else None,np.array(Q))
    return (np.linspace(0,dur,N),out),[Ps[i] for i in S],[Ws[i] for i in S]
def author(R,verbose=True):
    B=Body(R);out={};z={k:np.zeros_like(v) for k,v in BASE.items()};P,W=B.solve(z);print('뼈대 오차',max((round(float(np.linalg.norm(P[n]-R.J[n])),4),n) for n in P),max((round(float(np.degrees(np.arccos(np.clip((np.trace(W[n])-1)/2,-1,1)))),2),n) for n in W))
    for n,f,d,lp in CLIP:
        B.warn={};c,P,W=bake(B,f,d,lp,n);out[n]=c;LOG[n]=(P,W);qv={b:np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items()};k=max(qv,key=qv.get)
        if verbose:print(n.ljust(7),'한 칸 최대',k,round(qv[k]),'도 | 이음',round(float(max(np.abs(q[0]-q[-1]).max() for _,q in c[1].values())),4),'| 넘침',{a:round(float(v),3) for a,v in B.warn.items()},'| 옮김',[b for b,(t,_) in c[1].items() if t is not None])
    return out
