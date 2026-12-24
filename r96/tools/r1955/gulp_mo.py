"""일곱 번째 나팔 동작. 첫 번째 나팔이 '불어 뿜는' 것과 달리 이 나팔은 빨아들인다: 아가리가 먼저 오므라들었다가 벌어지고, 삼킨 덩이가 관을 타고 부리 쪽으로 내려간다. 손발이 없으니 나팔 전체가 물고기처럼 움직이고, 부리 쪽과 천이 한 박자 늦게 따라온다.
조종값: x y z 옮김(m), roll 화면에서 돌기(+ 아가리 위), yaw 좌우로 돌기, up 앞뒤 모습에서 아가리 들기, spin 제 축으로 구르기, gnd 바닥에 닿기(0~1), lip 아가리 벌어짐, bell 종 크기, bl 앞으로 늘임, bb 종 꺾기, tb 부리 꺾기, pf 종이 파닥임, ps 종이가 목구멍 쪽으로 서기"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1592','../r1590')]
from mo import *
from kit import smooth
S_,C_=math.sin,math.cos;PI2=2*math.pi;HIT=.86;REL=.98;TI=5.6;TW,VW=1.6,1.0
BW={}
KEY=['x','y','z','roll','yaw','up','spin','gnd','lip','bell','bl','bb','tb','pf','ps'];Z=dict.fromkeys(KEY,0.);Z.update(lip=1.,bell=1.,pf=1.);AX={};BODY={};J0={}
def setup(R,SL,P,W9,W):
    for v in 'SFB':
        a=R.J['lip'+v]-R.J['horn'];AX[v]=a/np.linalg.norm(a);k=np.where(SL==W9['h'+v])[0][::3];BODY[v]=P[k]-R.J['horn'];q=np.zeros((len(k),3))
        for i,j in enumerate(k):
            for b,x in W[j].items():
                if b=='lip'+v:q[i,2]+=x
                else:
                    while b in R.P and b not in('bell','horn','tail','root'):b=R.P[b]
                    if b=='bell':q[i,0]+=x
                    elif b=='tail':q[i,1]+=x
        BW[v]=q
    J0['pv']=R.J['horn'].copy()
def low(v,H,Rb,Rt,tb,tt,sl,sb,R):
    """휘고 부푼 몸의 가장 낮은 곳(돌림 중심에서 잰 높이)"""
    p=BODY[v];c=R.J['lip'+v]-R.J['horn'];w=BW[v];q=p*(1-w.sum(1))[:,None]+(tb+(p*sb)@Rb.T)*w[:,:1]+(tt+p@Rt.T)*w[:,1:2]+(tb+((c+sl*(p-c))*sb)@Rb.T)*w[:,2:3];return float((q@H.T)[:,1].min())
def rod(ax,d):
    a=math.radians(d);x,y,z=ax;c,s=math.cos(a),math.sin(a);C=1-c;return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def turn(v,c):return Rz(c['roll'])@Ry(c['yaw'])@Rx(-c['up'] if v=='F' else c['up'])@rod(AX[v],c['spin'])
def pose(keys):
    L=[(t,np.array([{**Z,**d}[k] for k in KEY],float)) for t,d in keys];return lambda t:dict(zip(KEY,track(L,t)))
def make(v,dur,fn,R,PB,SU,fps=30,loop=False,lag=.10,shake=None,suck=None):
    """조종값 → 뼈 값. 부리 쪽은 lag 초 늦게, 종 쪽은 조금 먼저 돈다"""
    N=int(round(dur*fps))+1;T=np.arange(N)/fps;tr={n:([],[]) for n in ['hips','horn','bell','tail']+[p for p,_ in PB if p[1]==v]};gm=lambda t:t%dur if loop else min(max(t,0),dur)
    for k,t in enumerate(T):
        c=fn(gm(t));c1=fn(gm(t-lag));c2=fn(gm(t+lag*.45))
        if shake:
            for n,x in shake(t).items():c[n]+=x
        H=turn(v,c);y=c['y'];A=AX[v];sgn=1 if v!='F' else -1;d=lambda a,b,n:a[n]-b[n]
        Rb=Rz(c['bb']+.35*d(c2,c,'roll'))@Ry(.40*d(c2,c,'yaw'))@Rx(sgn*.35*d(c2,c,'up'));Rt=Rz(c['tb']+.75*max(-16,min(16,d(c1,c,'roll'))))@Ry(.9*max(-14,min(14,d(c1,c,'yaw'))))@Rx(sgn*.7*max(-14,min(14,d(c1,c,'up'))));lo=low(v,H,Rb,Rt,A*c['bl'],-A*c['bl']*.35,c['lip'],c['bell'] if v=='F' else 1.,R)
        if c['gnd']>0:y=y*(1-c['gnd'])+c['gnd']*(c['y']-J0['pv'][1]-lo)
        else:y=max(y,.035-J0['pv'][1]-lo)      # 떠 있는 동안 테가 바닥을 뚫지 않는다
        tr['hips'][0].append(J0['pv']+[c['x'],y,c['z']]);tr['hips'][1].append(np.eye(3));tr['horn'][0].append(np.zeros(3));tr['horn'][1].append(H)
        tr['bell'][0].append(A*c['bl']);tr['bell'][1].append(Rb);tr['tail'][0].append(-A*c['bl']*.35);tr['tail'][1].append(Rt)
        for i,(p,lp) in enumerate(PB):
            if p[1]!=v:continue
            q=R.T[p]-R.J[p];q=q/np.linalg.norm(q);ax=np.cross(q,[0,0,1.]);ax/=np.linalg.norm(ax);m=[5,7,6,8][i%4];ph=i*1.7;w=PI2*t*(m/dur if loop else 2.1+.35*i);a=c['pf']*(7+9*(.5+.5*S_(w+ph))+4*S_(2*w+ph*2))+c['ps']*(20+8*S_(w*2.2+ph));b=c['pf']*6*S_(w*.5*2+ph+1) if loop else c['pf']*6*S_(w+ph+1)
            sl=c['lip'];f=1+(sl-1)*lp;cl=R.J['lip'+v];D=R.J[p]-cl;tr[p][0].append(D*f/sl if R.P[p]!='bell' else cl-R.J['bell']+D*f);tr[p][1].append(rod(ax,a)@Rz(b))
    grow={}
    G=lambda f,n:[[round(float(t),3),round(float(f(t)),3)] for t in np.linspace(0,dur,n)]
    q=lambda k:(lambda t:max(.05,fn(gm(t))[k]+(shake(t).get(k,0.) if shake else 0.)));grow['lip'+v]=G(q('lip'),int(dur*24)+1)
    if v=='F':grow['bell']=G(q('bell'),int(dur*20)+1)
    if suck:
        for bn,vv,n,a,o,dj in SU:
            if vv!=v or n not in suck:continue
            ps=[];rs=[];gk=[[0.,.001]]
            for t in T:
                s=None
                for (ta,t0,tb) in suck[n]:
                    if ta-.034<=t<=tb+.034:s=(ta,t0,tb)
                if s is None:s=min(suck[n],key=lambda q_:min(abs(t-q_[0]),abs(t-q_[2])))
                ta,t0,tb=s;j=hash_(n)
                if t<=t0:u=max(0.,min(1.,(t-ta)/(t0-ta)));e=1-u*u*(1.6-.6*u);off=o/np.linalg.norm(o)*(.95+.25*j)*(.88 if v=='B' else 1.)*e+np.array([0,1.,0])*.16*S_(3.1*e+j*6)*e
                else:u=max(0.,min(1.,(t-t0)/(tb-t0)));e=u**1.35;off=a*e+np.array([0,1.,0])*.05*S_(PI2*u)*(1-u)
                ps.append(off);rs.append(Rz(7*S_(t*17+j*9)+(22*(1-u) if t<=t0 else -16*u)*(1 if j>.5 else -1))@rod(o/np.linalg.norm(o),22*S_(t*13+j*5)))
            for (ta,t0,tb) in suck[n]:gk+=[[ta-.01,.001],[ta+.07,.55],[t0,1.],[t0+(tb-t0)*.55,.74],[tb-.02,.22],[tb,.001]]
            gk.append([dur,.001]);grow[bn]=[[round(float(x),3),round(float(y),3)] for x,y in gk];tr[bn]=([R.J[bn]-R.J[R.P[bn]]+dj+x for x in ps],rs)
    out={}
    for n,(p,r) in tr.items():
        p=np.array(p);Q=[]
        for x in r:q_=m2q(x);Q.append(-q_ if Q and q_@Q[-1]<0 else q_)
        Q=np.array(Q);r0=R.J[n]-R.J[R.P[n]];tp=np.abs(p-r0).max()>1e-4 or n in('hips','bell','tail');out[n]=(p if tp else None,Q)
    return (T,out),grow
def hash_(n):return (sum(ord(x)*(i+3) for i,x in enumerate(n))*37%100)/100.
def gulp(v,t0,d=.46,k=.26):
    """삼킨 덩이가 관을 타고 부리로 내려간다"""
    f=lambda a,b,c,h:[[0.,1.],[a,1.],[b,1+h],[c,1.]];return {'g1'+v:f(t0,t0+d*.30,t0+d*.68,k),'g2'+v:f(t0+d*.36,t0+d*.70,t0+d*1.06,k*1.15)}
def seg(cuts,dur,v,S9):
    """[(시각, 보기, 묶음들)] → vis, cut"""
    vis=[[round(t,3),[S9[s] for s in L],n] for t,n,L in cuts];return dict(vis=vis,cut=[int(math.floor(t*30-1e-6)) for t,_,_ in cuts[1:]])
# ================= 서기: 목구멍이 느리게 숨을 들이쉰다 =================
def idle(v):
    def f(t):
        a=PI2*t/TI;b=2*a;c=dict(Z);c.update(y=.032*S_(b)+.012*S_(a+.5),x=.012*S_(a+.6),yaw=5.5*S_(a-.3),lip=1.012+.045*S_(b-1.0),pf=.9)
        if v=='S':c.update(roll=1.5*S_(a-1.0)+1.1*S_(b-.9),bl=.014*S_(b-1.0))
        else:c.update(roll=1.8*S_(a-1.1),up=2.6*S_(b-.9)+1.*S_(a),bl=.012*S_(b-1.))
        return c
    return f
# ================= 다가오기: 아가리를 낮추고 바닥을 훑으며 먹을 이름을 찾는다. 몸통이 물고기처럼 휜다 =================
def walk(v):
    def f(t):
        a=PI2*t/TW;b=2*a;c=dict(Z)
        if v=='S':c.update(x=.045*S_(b-.4),y=.05+.035*S_(b-1.2),roll=-8.5+3.6*S_(b-.2),yaw=11*S_(a),lip=1.03+.05*S_(b-1.),bb=-2.5+2.*S_(b-.9),bl=.02+.025*S_(b-.6),pf=1.25,ps=.10)
        else:
            s=1 if v=='F' else -1;c.update(x=.075*S_(a),y=.04+.045*S_(b-1.),yaw=13*s*S_(a+.35),roll=5.5*S_(a-.55),up=-8+5.5*S_(b-.5),lip=1.03+.05*S_(b-1.2),bl=.02+.03*S_(b-.8),pf=1.25,ps=.10)
        return c
    return f
def quake(t0,t1,k,v):
    def f(t):
        w=float(smooth((t-t0)/.10)*(1-smooth((t-t1)/.16)))*k;return dict(x=.007*w*S_(t*73),y=.006*w*S_(t*61+1),roll=.75*w*S_(t*57),yaw=1.3*w*S_(t*49+2),lip=.022*w*S_(t*67))
    return f
def both(*F):
    def f(t):
        o={}
        for g in F:
            for k,x in g(t).items():o[k]=o.get(k,0)+x
        return o
    return f
# ================= ① 덮쳐 삼키기: 오므리고 물러났다가 아가리를 쩍 벌려 덮친다 =================
def atk1(v,S9):
    T=1.72;c1=.79;out=1.34
    if v=='S':k=[(0,{}),(.13,dict(x=.05,y=-.02,roll=-3,lip=1.02)),(.40,dict(x=-.30,y=.05,roll=9,yaw=13,lip=.88,bl=-.07,bb=4,tb=-5,pf=.4)),(.62,dict(x=-.39,y=.065,roll=12,yaw=17,lip=.83,bl=-.10,bb=6,tb=-8,pf=.3)),(.72,dict(x=-.40,y=.065,roll=12.5,yaw=17,lip=.82,bl=-.105,bb=6,tb=-8,pf=.3)),(c1,dict(x=-.02,y=.03,roll=11,yaw=-2,lip=1.02,bl=.03,bb=2,tb=2,ps=.6)),(HIT,dict(x=.18,y=-.01,roll=11.5,yaw=-13,lip=1.15,bl=.13,bb=-2,tb=4,pf=2.,ps=1.)),(.95,dict(x=.23,y=-.02,roll=10.5,yaw=-14,lip=1.17,bl=.14,bb=-3,tb=4,pf=2.,ps=1.)),(1.07,dict(x=.18,y=.0,roll=7,yaw=-6,lip=.90,bl=.02,bb=3,pf=1.4,ps=.4)),(1.24,dict(x=.09,y=.03,roll=0,yaw=2,lip=.98,bl=-.03)),(1.44,dict(x=-.04,y=.02,roll=-4,yaw=3,lip=1.03)),(T,{})]
    else:k=[(0,{}),(.13,dict(y=-.03,up=-4,lip=1.02)),(.40,dict(y=.07,up=13,z=-.10,yaw=6,roll=-4,lip=.87,bell=.95,bl=-.10,pf=.4)),(.62,dict(y=.10,up=17,z=-.14,yaw=8,roll=-6,lip=.82,bell=.92,bl=-.14,pf=.3)),(.72,dict(y=.10,up=17.5,z=-.14,yaw=8,roll=-6,lip=.81,bell=.92,bl=-.145,pf=.3)),(c1,dict(y=.05,up=4,z=.12,yaw=1,roll=1,lip=1.02,bell=1.02,bl=.02,ps=.6)),(HIT,dict(y=.02,up=-13,z=.52,yaw=-5,roll=4,lip=1.14,bell=1.10,bl=.16,pf=2.,ps=1.)),(.95,dict(y=.01,up=-15,z=.56,yaw=-5,roll=4,lip=1.16,bell=1.115,bl=.18,pf=2.,ps=1.)),(1.07,dict(y=.03,up=-8,z=.40,yaw=-2,roll=2,lip=.90,bell=1.05,bl=.04,pf=1.4,ps=.4)),(1.24,dict(y=.04,up=4,z=.14,lip=.98,bell=1.,bl=-.02)),(1.44,dict(y=.02,up=-3,lip=1.03)),(T,{})]
    if v=='B':k=[(t,{**q,'z':-q['z']} if 'z' in q else q) for t,q in k]
    return T,pose(k),dict(snap=.72,hit=HIT,**seg([(0,v,['h'+v,'d'+v]),(c1,v+'A',['h'+v,'d'+v+'A']),(out,v,['h'+v,'d'+v])],T,v,S9)),quake(.46,.70,.7,v),None,gulp(v,1.02),{}
# ================= ② 치켜들어 덮기: 아가리를 하늘로 들었다가 바닥을 통째로 덮어씌운다 =================
def atk2(v,S9):
    T=2.04;c1=.79;out=1.46
    if v=='S':k=[(0,{}),(.14,dict(x=.05,y=-.0,roll=-9,lip=1.02,bb=-3)),(.40,dict(x=-.10,y=.16,roll=47,yaw=-4,lip=1.02,bl=.0,bb=7,tb=-6)),(.60,dict(x=-.14,y=.24,roll=64,yaw=-7,lip=1.07,bl=.03,bb=10,tb=-9)),(.72,dict(x=-.15,y=.26,roll=67,yaw=-7,lip=1.08,bl=.03,bb=10,tb=-9)),(c1,dict(x=.08,y=.30,roll=20,yaw=0,up=8,lip=1.02,bl=.05,bb=-6,tb=8)),(HIT,dict(x=.33,y=.0,roll=-24,yaw=8,up=30,gnd=1,lip=1.12,bl=.07,bb=-4,tb=8,pf=2.)),(.94,dict(x=.35,y=-.035,roll=-27,yaw=8,up=33,gnd=1,lip=1.17,bl=.03,bb=-4,tb=4,pf=2.)),(1.04,dict(x=.34,y=.0,roll=-25,yaw=8,up=31,gnd=1,lip=1.08,bl=.02,bb=-3,ps=.5)),(1.26,dict(x=.32,y=.0,roll=-24,yaw=7,up=30,gnd=1,lip=1.03,bl=.03,bb=-3,ps=.5)),(1.52,dict(x=.14,y=.13,roll=-6,yaw=3,up=5,lip=.93,bl=-.03,bb=2)),(1.76,dict(x=-.02,y=.04,roll=4,lip=1.02)),(T,{})]
    else:
        U=(72,92,95,30) if v=='F' else (30,46,48,14);h_=(.16,.20,.21) if v=='F' else (.14,.22,.23);pz=3.0 if v=='F' else 0.;k=[(0,{}),(.14,dict(y=-.0,up=-9,lip=1.02)),(.40,dict(y=h_[0],up=U[0],z=-.05,lip=1.0,roll=-6,yaw=4,ps=pz*.6)),(.60,dict(y=h_[1],up=U[1],z=-.08,lip=1.06,roll=-9,yaw=6,bell=.98,ps=pz)),(.72,dict(y=h_[2],up=U[2],z=-.08,lip=1.07,roll=-9,yaw=6,bell=.98,ps=pz)),(c1,dict(ps=pz*.3,y=.36,up=U[3],z=.05,lip=1.02,bl=.04,bell=1.02)),(HIT,dict(y=.0,up=-40,z=.40,gnd=1,lip=1.10,bl=.06,roll=3,bell=1.06,pf=2.)),(.94,dict(y=-.03,up=-43,z=.42,gnd=1,lip=1.14,bl=.03,roll=3,bell=1.06,pf=2.)),(1.04,dict(y=.0,up=-41,z=.40,gnd=1,lip=1.06,bl=.02,roll=2,bell=1.05)),(1.26,dict(y=.0,up=-40,z=.36,gnd=1,lip=1.02,bl=.02,roll=2,bell=1.04)),(1.52,dict(y=.12,up=-8,z=.16,lip=.93,bl=-.02)),(1.76,dict(y=.04,up=4,lip=1.02)),(T,{})]
    if v=='B':k=[(t,{**q,'z':-q['z']} if 'z' in q else q) for t,q in k]
    return T,pose(k),dict(snap=.72,hit=HIT,**seg([(0,v,['h'+v,'d'+v]),(c1,v+'A',['h'+v,'d'+v+'A']),(out,v,['h'+v,'d'+v])],T,v,S9)),both(quake(.50,.70,.9,v),quake(1.0,1.26,.8,v)),None,{**gulp(v,1.10,.5),**({} if v!='F' else {n:[[0.,1.],[.20,1.],[.36,.001],[.745,.001],[.79,1.]] for n in('pkB','pkT')})},{}
# ================= ③ 이름을 빠는 나팔: 숨을 다 뱉고 오므렸다가, 온몸으로 빨아들인다 =================
SUCK=dict(w1=[(.40,.74,1.02),(1.06,1.30,1.60)],k2=[(.52,.90,1.20),(1.22,1.44,1.70)],w2=[(.60,.98,1.24),(1.26,1.50,1.74)],k1=[(.44,.82,1.10),(1.12,1.36,1.62)],k3=[(.66,1.02,1.30),(1.32,1.54,1.76)],w3=[(.36,.66,.92),(.96,1.18,1.44)],p5=[(.50,.80,1.0),(1.02,1.22,1.42),(1.44,1.58,1.74)],p6=[(.58,.94,1.14),(1.16,1.40,1.66)])
def cast(v,S9):
    T=2.62;c1=.34;out=1.80
    if v=='S':k=[(0,{}),(.13,dict(x=.0,y=.05,roll=5,yaw=4,lip=1.05,bl=.03)),(.34,dict(x=.03,y=.20,roll=-19,yaw=11,lip=.84,bl=-.08,bb=-9,tb=9,pf=.4)),(.46,dict(x=.03,y=.21,roll=-20,yaw=11,lip=.83,bl=-.09,bb=-9,tb=9,pf=.5)),(.66,dict(x=-.02,y=.05,roll=3,yaw=-6,lip=1.08,bl=.04,bb=-1,ps=.7)),(.90,dict(x=.08,y=.02,roll=-1,yaw=-13,lip=1.15,bl=.09,bb=-3,ps=1.,pf=1.6)),(REL,dict(x=.13,y=.01,roll=-2,yaw=-16,lip=1.24,bl=.13,bb=-4,ps=1.1,pf=2.)),(1.12,dict(x=.15,y=.01,roll=-2.5,yaw=-17,lip=1.25,bl=.14,bb=-4,ps=1.1,pf=2.)),(1.62,dict(x=.13,y=.02,roll=-1,yaw=-14,lip=1.20,bl=.11,bb=-3,ps=1.,pf=1.8)),(1.80,dict(x=.10,y=.02,roll=3,yaw=-4,lip=.86,bl=-.05,bb=4,pf=.6)),(2.02,dict(x=-.05,y=.06,roll=7,yaw=4,lip=.90,bl=-.04,bb=3,tb=-4,pf=.6)),(2.30,dict(x=-.01,y=.0,roll=-2,yaw=1,lip=1.04)),(T,{})]
    else:k=[(0,{}),(.13,dict(y=.05,up=5,lip=1.05)),(.34,dict(y=.18,up=-25,z=-.06,lip=.84,bell=.96,bl=-.08,pf=.4)),(.46,dict(y=.19,up=-26,z=-.06,lip=.83,bell=.96,bl=-.09,pf=.5)),(.66,dict(y=.05,up=1,z=.16,lip=1.08,bell=1.01,bl=.04,ps=.7)),(.90,dict(y=.02,up=-4,z=.40,lip=1.14,bell=1.05,bl=.09,ps=1.,pf=1.6)),(REL,dict(y=.01,up=-7,z=.62,lip=1.20,bell=1.10,bl=.13,ps=1.1,pf=2.)),(1.12,dict(y=.01,up=-8,z=.64,lip=1.21,bell=1.11,bl=.14,ps=1.1,pf=2.)),(1.62,dict(y=.02,up=-6,z=.54,lip=1.17,bell=1.08,bl=.11,ps=1.,pf=1.8)),(1.80,dict(y=.03,up=3,z=.22,lip=.86,bell=1.,bl=-.05,pf=.6)),(2.02,dict(y=.07,up=9,lip=.90,bl=-.04,pf=.6)),(2.30,dict(y=.0,up=-3,lip=1.04)),(T,{})]
    if v=='B':k=[(t,{**q,'z':-q['z']} if 'z' in q else q) for t,q in k]
    return T,pose(k),dict(snap=.90,hit=REL,**seg([(0,v,['h'+v,'d'+v]),(c1,v+'C',['h'+v,'d'+v,'c'+v]),(out,v,['h'+v,'d'+v])],T,v,S9)),both(quake(.36,.50,.4,v),quake(.92,1.66,1.25,v)),SUCK,gulp(v,1.80,.62,.32),{}
# ================= 맞음: 숨이 막혀 아가리가 오므라들고 몸이 튄다 =================
def hit(v,S9):
    T=.62
    if v=='S':k=[(0,{}),(.05,dict(x=-.11,y=.02,roll=13,yaw=8,lip=.80,bl=-.10,bb=8,tb=-6,pf=2.)),(.15,dict(x=-.17,y=-.02,roll=-6,yaw=4,lip=.86,bl=-.07,bb=-4,tb=4,pf=2.)),(.33,dict(x=-.05,y=.02,roll=4,yaw=-3,lip=1.07,bl=.02)),(T,{})]
    else:s=1 if v=='F' else -1;k=[(0,{}),(.05,dict(x=-.05*s,y=.03,up=13,z=-.12,roll=6*s,yaw=8*s,lip=.80,bell=.94,bl=-.10,pf=2.)),(.15,dict(x=-.07*s,y=-.02,up=-7,z=-.14,roll=-6*s,yaw=-4*s,lip=.86,bell=.95,bl=-.07,pf=2.)),(.33,dict(x=-.02*s,y=.02,up=4,roll=3*s,lip=1.07,bell=1.01)),(T,{})]
    return T,pose(k),seg([(0,v,['h'+v,'d'+v])],T,v,S9),None,None,{},{}
# ================= 쓰러짐: 목이 막혀 버둥대다가 뜨는 힘을 잃고, 아가리부터 떨어져 옆으로 넘어가 눕는다 =================
LIE=dict(S=dict(roll=50.,yaw=-6.,up=12.),F=dict(up=34.,spin=52.,yaw=50.,roll=-7.),B=dict(up=-13.,spin=-52.,yaw=40.,roll=8.))
def death(v,S9):
    T=2.9;L=LIE[v]
    if v=='S':k=[(0,{}),(.07,dict(x=-.11,y=.02,roll=15,yaw=9,lip=.78,bl=-.11,bb=9,tb=-7,pf=2.)),(.22,dict(x=-.06,y=.05,roll=-13,yaw=-8,lip=1.14,bl=.05,bb=-7,tb=7,pf=2.)),(.38,dict(x=-.09,y=.12,roll=13,yaw=7,lip=.80,bl=-.08,bb=8,tb=-8,pf=2.)),(.54,dict(x=-.02,y=.17,roll=-4,yaw=-4,lip=1.10,bb=-4,tb=4,pf=1.6)),(.66,dict(x=.02,y=.13,roll=-14,yaw=0,lip=1.0,bb=-3)),(.82,dict(x=.10,y=-.02,roll=-36,yaw=3,gnd=1,lip=1.12,bl=-.05,bb=-8,tb=-7,pf=1.6)),(.92,dict(x=.10,y=.05,roll=-33,yaw=3,gnd=1,lip=1.0,bb=-5,tb=4)),(1.04,dict(x=.10,y=.0,roll=-33,yaw=2,gnd=1,lip=1.03,bb=-5)),(1.24,dict(x=.09,y=.0,roll=-27,yaw=0,gnd=1,lip=1.0,bb=-4,tb=-2)),(1.62,dict(x=-.02,y=.0,roll=L['roll']+2,yaw=-8,up=L['up'],gnd=1,lip=1.03,bb=4,tb=8)),(1.76,dict(x=-.03,y=.035,roll=L['roll']-4,yaw=-6,up=L['up']*.8,gnd=1,lip=.98,bb=1,tb=-5)),(1.92,dict(x=-.03,y=.0,roll=L['roll']+.5,yaw=-6,up=L['up'],gnd=1,lip=1.02,bb=1,tb=1,pf=.5)),(2.1,dict(x=-.03,y=.0,gnd=1,lip=.985,pf=.2,**L)),(T,dict(x=-.03,y=.0,gnd=1,lip=.97,pf=.05,**L))]
    else:
        s=1 if v=='F' else -1;M=lambda a,**q:dict({n:x*a for n,x in L.items()},**q)
        k=[(0,{}),(.07,dict(x=-.05*s,y=.02,up=14,z=-.10,roll=7*s,yaw=9*s,lip=.78,bl=-.10,pf=2.)),(.22,dict(x=.02*s,y=.05,up=-11,roll=-7*s,yaw=-7*s,lip=1.12,pf=2.)),(.38,dict(x=-.02*s,y=.12,up=12,roll=8*s,yaw=7*s,lip=.80,bl=-.08,pf=2.)),(.54,dict(x=.0,y=.17,up=-3,roll=-3*s,lip=1.10,pf=1.6)),(.66,dict(x=.0,y=.13,up=-18,lip=1.)),(.82,dict(y=-.02,up=-40,z=.05,roll=4*s,gnd=1,lip=1.12,bl=-.04,pf=1.6)),(.92,dict(y=.05,up=-37,z=.05,roll=4*s,gnd=1,lip=1.)),(1.04,dict(y=.0,up=-37,z=.05,roll=5*s,gnd=1,lip=1.03)),(1.24,dict(y=.0,up=-31,z=.04,roll=8*s,gnd=1,lip=1.)),(1.62,M(1.07,gnd=1,lip=1.03)),(1.76,M(.92,y=.035,gnd=1,lip=.98)),(1.92,M(1.02,gnd=1,lip=1.02,pf=.5)),(2.1,M(1.,gnd=1,lip=.985,pf=.2)),(T,M(1.,gnd=1,lip=.97,pf=.05))]
    return T,pose(k),seg([(0,v,['h'+v,'d'+v]),(1.30,v+'D',['h'+v,'d'+v])],T,v,S9),None,None,{},{}
shed=dict(atk1=[[.90,4,['lipS','lipF','lipB'],0,.7,[0]]],atk2=[[.87,7,['lipS','lipF','lipB'],0,1.1,[0,1,1]]],hit=[[.03,5,['lipS','lipF','lipB'],-1,1.,[0,1,1]]],death=[[.05,4,['lipS','lipF','lipB'],-1,.8,[0,1]],[.84,8,['lipS','lipF','lipB'],0,1.2,[0,1,1]],[1.66,7,['lipS','lipF','lipB','tail'],0,.9,[0,1,2]]])
def chain_props(n,k,slot,v):
    """천: 가볍고 느리게 늘어지는 해진 천. 날리는 천(A)은 바람을 더 탄다"""
    a=slot.endswith('A');sh_=k<=2;o=dict(w=11. if sh_ else 9.4 if not a else 10.,c=4.4,g=0,wind=(.42 if not a else 1.)*(.6 if sh_ else 1.),gm=.3,max=(12 if sh_ else 15) if not a else 15,up=.80 if not a else .15,taper=.94,fl=.012)
    if n in('se','sc'):o.update(max=9,wind=.22,w=11.)
    if slot=='dS' and n[0]=='t':o.update(max=12,up=.2,w=10.)
    return o
def all_clips(R,SU,PB,S9,P,SL,CH,W):
    setup(R,SL,P,S9,W);ix={c[0]:i for i,c in enumerate(CH)};out={};meta={}
    for v in 'SFB':
        for n,dur,fn,m in (('idle',TI,idle(v),{}),('walk',TW,walk(v),dict(speed=VW))):
            c,g=make(v,dur,fn,R,PB,SU,fps=15 if n=='idle' else 30,loop=True,lag=.30 if n=='idle' else .20);out[n+v]=c;meta[n+v]=dict(loop=True,vis=[[0,[S9['h'+v],S9['d'+v]],v]],grow=g,**m)
        for n,F in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            dur,fn,m,qk,sk,gg,_=F(v,S9);c,g=make(v,dur,fn,R,PB,SU,shake=qk,suck=sk);g.update(gg);out[n+v]=c;meta[n+v]=dict(m,grow=g)
        # 빨아들이는 동안 천과 줄도 아가리 쪽으로 끌린다(옆모습은 오른쪽 위, 앞·뒷모습은 가운데로)
        B={}
        for cn,o,sl,vv in CH:
            if vv!=v or sl.endswith('A'):continue
            T0,T1=R.J[o[0]],R.T[o[-1]];tg=R.J['lip'+v]+(R.J['lip'+v]-R.J['horn'])*(.35 if v=='S' else 0.);d=T1-T0;a=math.atan2(d[1],d[0]);b=math.atan2(tg[1]-T0[1],tg[0]-T0[0]);x=math.degrees((b-a+math.pi)%(2*math.pi)-math.pi);k=min(62. if v=='S' else 40. if v=='F' else 20.,abs(x)*.55)*(1 if x>0 else -1)*(.35 if cn[0]=='t' else 1.);w=np.array([.40,.30,.22,.18,.14][:len(o)]);w=w/w.sum()*k
            z=[0.]*len(o);r=lambda q:[round(float(e*q),1) for e in w];B[ix[cn]]=[[0,*z],[.34,*r(-.18)],[.60,*r(.45)],[.98,*r(1.)],[1.30,*r(.9)],[1.62,*r(1.)],[1.86,*r(.1)],[2.2,*z],[2.62,*z]]
        meta['cast'+v]['bend']=B
    # 모든 동작이 같은 뼈를 모두 정한다(동작이 끊겨도 종이나 조각이 어긋난 채 남지 않게)
    U={}
    for T,tr in out.values():
        for n,(p,q) in tr.items():a=U.setdefault(n,[False,False]);a[0]|=p is not None;a[1]|=q is not None
    for k,(T,tr) in out.items():
        for n,(hp,hq) in U.items():
            p,q=tr.get(n,(None,None))
            if hp and p is None:p=np.tile(R.J[n]-R.J[R.P[n]],(len(T),1))
            if hq and q is None:q=np.tile([0,0,0,1.],(len(T),1))
            tr[n]=(p,q)
        out[k]=(T,{n:tr[n] for n in U})
    return out,meta
