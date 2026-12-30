"""R3600 옆 공격의 디딘 발: 발마다 걸음표(언제 들어 어디에 놓는지)를 정하고, 그 밖의 시간은 발끝을 바닥 한 점에 붙인다.
 python3 feet36.py 이름 → out_36이름.json. 골반이 멀어 다리가 안 닿으면 골반을 그만큼 낮춘다(다리가 늘거나 발이 끌리지 않게)."""
import sys;sys.path[:0]=['/tmp/e1','/tmp/bkA'];from relay import *
import relay
cv=curve;name=sys.argv[1];relay.RIGID=name=='cs'
# 걸음표: 발 → [(드는 때, 놓는 때, 놓을 x)]. H = 처음 자리로 돌아감. yaw = 가슴 비틀기(당김 -, 침 +)
H=None
P36=dict(
 gm=dict(atk1S=dict(R=[(.08,.26,-.97),(1.12,1.32,H)],L=[(.24,.40,-.28),(.69,.84,.29),(1.42,1.58,H)]),
         atk2S=dict(R=[(.13,.33,-.80),(1.13,1.33,H)],L=[(.27,.42,-.15),(.70,.84,.43),(1.43,1.57,H)],yaw=cv([(0,0),(.28,-14),(.5,-24),(.70,-24),(.79,0),(.88,20),(1.15,22),(1.5,8),(1.9,0)]),shx=cv([(0,0),(.4,.0),(.47,.02),(.70,.13),(.9,.13),(1.2,.05),(1.5,.03),(1.9,0)]))),
 wg=dict(atk1S=dict(R=[(.10,.28,'o'),(1.34,1.54,H)],L=[(.13,.35,-.24),(.69,.84,.54),(1.08,1.30,H)]),
         atk2S=dict(R=[(.08,.28,'o'),(1.48,1.68,H)],L=[(.22,.40,-.26),(.69,.84,.50),(1.24,1.44,H)])),
 sl=dict(atk1S=dict(R=[(.14,.32,-.46),(1.38,1.56,H)],L=[],body=0),atk2S=dict(R=[(.14,.34,-.42),(1.36,1.54,H)],L=[(.70,.83,.23),(1.55,1.69,H)],body=0)),
 ws=dict(atk2S=dict(R=[(.12,.30,'o'),(1.26,1.44,H)],L=[(.17,.34,-.20),(.69,.84,.13),(1.52,1.68,H)],hand=(.02,.012,.008))),
 ko=dict(atk1S=dict(R=[(.24,.40,-.59),(.70,.84,-.32),(1.50,1.66,H)],L=[(.10,.25,.29),(1.28,1.44,H)],shx=cv([(0,0),(.70,.0),(.86,.02),(1.1,.02),(1.5,.0),(2.,0)])),atk2S=dict(R=[(.16,.34,-.34),(1.46,1.62,H)],L=[(.69,.83,.30),(1.26,1.42,H)])),
 st=dict(atk2S=dict(R=[(.16,.34,-.27),(1.46,1.62,H)],L=[(.69,.83,.26),(1.26,1.42,H)])),
 cs=dict(atk1S=dict(R=[],L=[(.68,.84,.84),(1.10,1.36,H)])),
 gk=dict(atk2S=dict(R=[(.10,.34,-1.18),(1.38,1.62,H)],L=[(.26,.44,-.02),(1.20,1.38,H)],body=0)),
 cc=dict(atk1S=dict(R=[(.30,.46,-.78),(1.54,1.76,H)],L=[(.46,.62,-.34),(.69,.84,.16),(1.32,1.48,H)],body=0)),
 kj=dict(atk1S=dict(R=[(.12,.30,'o'),(1.36,1.54,H)],L=[(.69,.84,.63),(1.08,1.32,H)])),
 rs=dict(atk1S=dict(R=[(.08,.28,'o'),(1.14,1.32,H)],L=[(.20,.38,-.24),(.69,.84,.47),(1.36,1.54,H)]),
         atk2S=dict(R=[(.08,.28,'o'),(1.20,1.38,H)],L=[(.20,.38,-.19),(.69,.84,.41),(1.44,1.62,H)])),
 pk=dict(atk2S=dict(R=[(.14,.32,-.34),(1.50,1.66,H)],L=[(.68,.83,.43),(1.26,1.42,H)])),
 )[name]
K=Glb(f'/tmp/e1/ex/36{name}.json');F=Fig2(K,yaw=(24.,28.,30.));O=Out(K);f=1/60
def seam(c,T,fn):
    """처음과 끝 .1초만 원래 동작의 첫 칸과 끝 칸으로 잇는다(게임이 선 자세와 섞는 자리라 그대로 둔다)(자락, 종이, 든 물건은 제 부모를 따라간다)"""
    S0,S1=(local(K,*K.fk(c,x)[:2]) for x in(0.,T))
    def one(t):
        W,P=fn(t);k=1-ease(t,0,.08) if t<.08 else ease(t,T-.12,T)
        if k<=0:return W,P
        S=S0 if t<T/2 else S1;o=local(K,W,P);W2={'root':np.eye(3)};P2={'root':np.zeros(3)}
        for n in K.S.bn:
            pa=K.P[n];p,M=o[n]
            if n in CORE:p0,M0=S[n];p=p*(1-k)+p0*k;M=slerp(M,M0,k)
            W2[n]=W2[pa]@M;P2[n]=P2[pa]+W2[pa]@p
        return W2,P2
    return one
for c,pl in P36.items():
    T=float(K.S.C[c][0][-1]);V=[v[0] for v in K.S.C[c][3]]+[T];raw={}
    def fk(t):
        k=round(min(max(t,0),T),4)
        if k not in raw:raw[k]=K.fk(c,k)
        return raw[k]
    seg=lambda t:next(i for i in range(len(V)-2,-1,-1) if t>=V[i]-1e-6)
    R0=lambda t,x:roll(fk(t)[0]['ft'+x]);w180=lambda a:(a+180)%360-180
    bs={};fy={}   # 그림마다: 발 뼈의 본디 각(그림이 바뀔 때 뛴 만큼), 바닥에 댄 발목 높이
    for x in 'RL':
        b=R0(0,x);bs[x]=[]
        for i in range(len(V)-1):
            if i:d=w180(R0(V[i]+.012,x)-R0(V[i]-.012,x));b=b+d if abs(d)>8 else b
            bs[x].append(b)
        fy[x]=[min(fk(t)[1]['ft'+x][1] for t in np.arange(V[i]+(.012 if i else 0),V[i+1]-.012,f)) for i in range(len(V)-1)]
    A=lambda t,x:w180(R0(t,x)-bs[x][seg(t)])
    TOE=.18
    def toe(x,a,s):   # 발꿈치를 들면(발끝은 그대로) 발목이 앞으로 가는 몫
        if a>=0:return 0.
        a=math.radians(a);return (math.cos(a)*TOE+math.sin(a)*(fy[x][s]-.03))-TOE
    def hy(t,x):   # 발목 높이: 발꿈치나 발끝을 든 만큼만 원래 높이를 따르고, 평평할 때는 바닥
        s=seg(t);b=fy[x][s];return b+(fk(t)[1]['ft'+x][1]-b)*min(1.,abs(A(t,x))/12)
    home={x:float(fk(0)[1]['ft'+x][0]) for x in 'RL'}
    def plants(x):
        o=[];a=0.;p=home[x]
        for t0,t1,q in pl[x]:
            o.append((a,t0,p));a=t1;p=home[x] if q is None else q if q!='o' else float(fk(1.)[1]['ft'+x][0])+toe(x,A(1.,x),seg(1.))
        o.append((a,T,p));return o
    PL={x:plants(x) for x in 'RL'}
    def plan(t,x):
        t=min(t,T);d=toe(x,A(t,x),seg(t));y=hy(t,x)
        for j,(a,b,q) in enumerate(PL[x]):
            if t<a:
                a0,p=PL[x][j-1][1:];u=(t-a0)/(a-a0);k=u*u*(3-2*u);return np.array([p*(1-k)+q*k-d,y+min(.045+.09*abs(q-p),.11)*math.sin(math.pi*u),0.]),0.
            if t<=b+1e-9:return np.array([q-d,y,0.]),0.
    def off(t,x):p,_=plan(t,x);return (p-fk(t)[1]['ft'+x])*[1,1,0]
    N=int(round(T/f))+1;ts=np.arange(N)*f;EX={x:np.zeros(N) for x in 'RL'}
    def lift(p,x,e,t):   # 발끝을 축으로 발꿈치를 e 도 더 든다
        v=np.array([-TOE,max(fy[x][seg(t)]-.03,.05)]);a=math.radians(-e);return p+np.array([math.cos(a)*v[0]-math.sin(a)*v[1]-v[0],math.sin(a)*v[0]+math.cos(a)*v[1]-v[1],0.])
    exr=lambda t,x:float(np.interp(t,ts,EX[x]))
    tgt=lambda t,x:lift(plan(t,x)[0],x,exr(t,x),t)
    off=lambda t,x:(tgt(t,x)-fk(t)[1]['ft'+x])*[1,1,0]
    froll=lambda t,x:-exr(t,x)
    body=pl.get('body',1);yaw=pl.get('yaw') or (autoyaw(K,c,amp=20.) if body else None);shx=pl.get('shx') or (cv([(0,0),(.5,-.03),(.70,-.03),(.86,.04),(1.1,.04),(1.5,.01),(T,0)]) if body else (lambda t:0.))
    L=Layer(K,F,lag=dict(hips=.10,spine=.082,chest=.064,neck=.03,head=.008,**dict(zip(('arm','fore','hand'),pl.get('hand',(-.004,-.02,-.036))))) if body else dict())
    dip=np.zeros(N);ed=np.minimum(1,np.minimum(ts,T-ts)/.1);w=np.exp(-.5*(np.arange(-8,9)/3.)**2);w/=w.sum()
    sm=lambda g:np.convolve(np.pad(np.array([max(g[max(0,i-4):i+5]) for i in range(N)]),8,'edge'),w,'valid')*ed
    for it in range(6):   # 닿지 않는 발이 있으면 먼저 발꿈치를 들고(38도까지), 모자란 만큼 골반을 낮춘다
        D=lambda t,d=dip.copy():float(np.interp(t,ts,d))
        T2,fn=L.make(c,yaw=yaw,shift=lambda t:(shx(t),-D(t)),feet=off,froll=froll,**({} if body else dict(k=0.)))
        need=np.zeros(N);ne={x:np.zeros(N) for x in 'RL'};err=[]
        for i,t in enumerate(ts):
            W,P=fn(t);W0,P0,_=fk(t)
            for x in 'RL':
                l=sum(float(np.hypot(*(P0[b]-P0[a])[:2])) for a,b in(('th'+x,'sh'+x),('sh'+x,'ft'+x)));H=P['th'+x][:2];lim=.997*l;p0=plan(t,x)[0];e=exr(t,x)
                if not any(a-1e-9<=t<=b+1e-9 for a,b,_ in PL[x]):continue   # 들고 있는 발은 못 미쳐도 된다
                err.append((round(float(np.hypot(*(P['ft'+x][:2]-tgt(t,x)[0:2]))),4),round(float(t),2),x))
                while np.hypot(*(lift(p0,x,e,t)[:2]-H))>lim and e<38:e+=1.
                ne[x][i]=e-exr(t,x);q=lift(p0,x,e,t)[:2]-H
                if np.hypot(*q)>lim:need[i]=max(need[i],-q[1]-math.sqrt(max(lim*lim-q[0]**2,0.)) if abs(q[0])<lim else 0.)
        if max(need)<.004 and max(ne['R'].max(),ne['L'].max())<1.5:break
        for x in 'RL':EX[x]=np.minimum(EX[x]+sm(ne[x]),40.)
        dip=dip+sm(need)
    print({x:[tuple(round(z,2) for z in q) for q in PL[x]] for x in 'RL'});print(c,'낮춤',round(max(dip),3),'@',round(ts[int(np.argmax(dip))],2),'발꿈치',{x:(round(float(EX[x].max())),round(float(ts[int(EX[x].argmax())]),2)) for x in 'RL'},'발 어긋남',max(err));O.put(c,T2,seam(c,T,fn),K.S.C[c][4])
O.save(f'/tmp/e1/out_36{name}.json')
