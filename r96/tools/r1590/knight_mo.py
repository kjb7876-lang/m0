"""타락천사 기사 동작. 몸 기준: 앞 +Z, 왼쪽 +X, 위 +Y. 시각은 초."""
from mo import *
V=lambda *a:np.array(a,float)
LS=1.27        # 다리 길이가 늘어난 만큼 보폭도
HS=V(1.15,1.25,1.2);UPY=.229;BT=1.13   # 엉덩이 움직임 · 어깨 높이 차이 · 장화 크기
FLOOR=.045;FLIFT=V(17,0,0,15,0,20,0,0)   # 깃 끝이 바닥에 닿으면 날개 전체(팔·손)를 이 비율로 들어 올려 끝이 바닥에 얹히게 한다
class Body:
    def __init__(s,R):
        s.R=R;J=R.J;s.J=J;ln=lambda a,b:np.linalg.norm(J[b]-J[a]);s.a1=ln('armR','foreR');s.a2=ln('foreR','handR');s.l1=ln('thighR','shinR');s.l2=ln('shinR','footR');s.grip=J['sword']-J['handR'];s.f0R=nz(J['handR']-J['foreR']);s.warn={};s.tw={}
        s.kids={n:R.P[n] for n in R.order}
    def off(s,a,b):return s.J[b]-s.J[a]
    def wfloor(s,w,sd,M,P,W,fk):
        """날개 자세 w 에서 가장 낮은 깃 끝이 바닥 위에 오도록 팔과 손을 함께 든다"""
        J=s.R.J;T=s.R.T;q=1 if sd=='L' else -1
        def low(w):
            RH=M(w[5],w[6]);fk('wa'+sd,s.up9@M(w[0],w[1],w[2]));fk('wb'+sd,M(w[3],w[4]));fk('wc'+sd,RH);h=[]
            for k in range(5):n=f'pf{k}{sd}';fk(n,powr(RH.T,(0,0,.03,.10,.20)[k])@Rz(q*w[7]*(1-k/4*.88)));h.append((P[n]+W[n]@(T[f'pf{k}t{sd}']-J[n]))[1])
            for k in range(3):n=f'sf{k}{sd}';fk(n,(powr(RH.T,.32) if k==0 else powr(RH,(.55,.26)[k-1]))@Rz(q*w[7]*.12*(1-k/3)));h.append((P[n]+W[n]@(T[f'sf{k}t{sd}']-J[n]))[1])
            return min(h)
        if low(w)>=FLOOR:return w
        a,b=0.,2.4
        for _ in range(14):
            m=(a+b)/2
            if low(w+FLIFT*m)>=FLOOR:b=m
            else:a=m
        s.wl=max(getattr(s,'wl',0),b);return w+FLIFT*b
    def solve(s,c,mem):
        J=s.J;W={'root':np.eye(3)};P={'root':J['root'].copy()};c=dict(c);up=V(0,UPY+(HS[1]-1)*c['hip'][1],0);c['G']=c['G']+up;c['wL']=c['wL']+up;c['hip']=c['hip']*HS
        for k in('fL','fR'):f_=c[k];c[k]=V(f_[0]*1.15,f_[1]*LS,f_[2],f_[3],f_[4]*1.2)
        for k in('wgL','wgR'):c[k]=(c[k]-BASE[k])*WG
        def fk(n,Rl=None,Rw=None,p=None):
            pa=s.R.P[n];P[n]=P[pa]+W[pa]@(J[n]-J[pa]) if p is None else p;W[n]=(W[pa]@Rl) if Rw is None else Rw
        fk('hips',Rw=E(*c['hipR']),p=J['hips']+c['hip'])
        q=c['spn'];fk('spine',E(q[0]*.3,q[1]*.25,q[2]*.3));fk('chest',E(q[0]*.35,q[1]*.35,q[2]*.35));fk('chest2',E(q[0]*.35,q[1]*.4,q[2]*.35))
        hw=E(*c['look']);fk('neck',Rw=slerp(W['chest2'],hw,.42));fk('head',Rw=hw);fk('halo',E(*c['halo']))
        # ---- 팔
        def clav(sd,tgt,k=.24,mx=30):
            n='clav'+sd;fk(n,np.eye(3));r0=nz(J['hand'+sd]-J['arm'+sd]);sh=P[n]+W[n]@s.off(n,'arm'+sd);d=nz(W['chest2'].T@(tgt-sh));Rl=powr(fromto(r0,d),k,mx);W[n]=W['chest2']@Rl
        def arm(sd,wr,pole,hand):
            """hand(f)→손 세계 회전"""
            S_=P['clav'+sd]+W['clav'+sd]@s.off('clav'+sd,'arm'+sd);E_,W_,ov=ik2(S_,wr,s.a1,s.a2,pole)
            if ov>.004:s.warn['팔'+sd]=max(s.warn.get('팔'+sd,0),ov)
            u=nz(E_-S_);f=nz(W_-E_);v_=nz(W_-S_);bp=nz(np.cross(v_,np.asarray(pole,float)));u0=nz(s.off('arm'+sd,'fore'+sd));f0=nz(s.off('fore'+sd,'hand'+sd));p0=nz(np.cross(u0+f0,V(0,0,-1)))
            P['arm'+sd]=S_;W['arm'+sd]=frame(u,bp)@frame(u0,p0).T;P['fore'+sd]=E_;Rf=frame(f,bp)@frame(f0,p0).T;H=hand(f,Rf);D=H@Rf.T;qd=m2q(D);qd=qd if qd[3]>=0 else -qd;tw=2*math.atan2(qd[:3]@f,qd[3]);pt=mem.get('tw'+sd,.8 if sd=='R' else 0.);tw=pt+(tw-pt+math.pi)%(2*math.pi)-math.pi;mem['tw'+sd]=tw;s.tw.setdefault(sd,[]).append(math.degrees(tw));k=np.array([[0,-f[2],f[1]],[f[2],0,-f[0]],[-f[1],f[0],0]]);a=tw*.5;Rt=np.eye(3)+math.sin(a)*k+(1-math.cos(a))*k@k;W['fore'+sd]=Rt@Rf;P['hand'+sd]=W_;W['hand'+sd]=H
            fl=math.degrees(math.acos(np.clip(f@(H@f0),-1,1)));s.warn['손목'+sd]=max(s.warn.get('손목'+sd,0),fl);return f
        G=c['G'];d=nz(c['d'])
        def want(f):
            """팔뚝 방향 f 에서 자연스러운 칼 굴림(손등 쪽 축)과 믿을 만한 정도"""
            L=f-d*(f@d);n=np.linalg.norm(L);L=L/max(n,1e-6);a=30*D2;L=L*math.cos(a)+np.cross(d,L)*math.sin(a);return -L,n
        def swordR(f):
            y,n=want(f);mem['want']=(y,n,d.copy())
            if 'ysw' in c:y=nz(c['ysw']-d*(c['ysw']@d))
            Rs=np.stack([np.cross(y,d),y,d],1);h=nz(Rs@s.f0R);ax=np.cross(h,f);sn=np.linalg.norm(ax);an=math.degrees(math.atan2(sn,h@f));t=min(42,max(0,an-12)*.62)
            H=Rs if sn<1e-4 else powr(fromto(h,f),t/max(an,1e-6))@Rs
            return Rs,H
        S0=P['chest2'];f=nz(G-S0);wr=G
        clav('R',G)
        for _ in range(4):
            Rs,Hs=swordR(f);wr=G-Hs@s.grip;S_=P['clavR']+W['clavR']@s.off('clavR','armR');E_,W_,_o=ik2(S_,wr,s.a1,s.a2,c['elR']);f=nz(W_-E_)
        arm('R',wr,c['elR'],lambda f_,Rf:Hs);fk('sword',Rw=Rs)
        clav('L',c['wL']);arm('L',c['wL'],c['elL'],lambda f_,Rf:Rf@E(*c['hL']));fk('claw',Rz(-c['claw'][0])@Rx(-c['claw'][0]*.2));fk('thumb',Rx(c['claw'][1])@Rz(-c['claw'][0]*.4))
        # ---- 다리: f=[x,z,방향,굴림,들기]
        for sd,q in (('L',1),('R',-1)):
            x,z,yaw,roll,lift=c['f'+sd];an=J['foot'+sd];Rf=Ry(yaw);g=V(x,lift,z);A0=V(0,an[1],0);B0=V(0,.030,.13*BT);H0=V(0,0,-.07*BT)
            if roll>=0:ank=g+Rf@(B0+Rx(roll)@(A0-B0))
            else:ank=g+Rf@(H0+Rx(roll)@(A0-H0))
            hp=P['hips']+W['hips']@s.off('hips','thigh'+sd);pd=Ry(yaw*.55+c['hipR'][1]*.45+q*c['kn'][0 if sd=='L' else 1])@V(0,.12,1);K_,A_,ov=ik2(hp,ank,s.l1,s.l2,pd)
            if ov>.006:s.warn['다리'+sd]=max(s.warn.get('다리'+sd,0),ov);
            u=nz(K_-hp);v=nz(A_-K_);bp=nz(np.cross(nz(A_-hp),pd));p0=nz(np.cross(J['foot'+sd]-J['thigh'+sd],V(0,0,1)));P['thigh'+sd]=hp;W['thigh'+sd]=frame(u,bp)@frame(nz(s.off('thigh'+sd,'shin'+sd)),p0).T;P['shin'+sd]=K_;W['shin'+sd]=frame(v,bp)@frame(nz(s.off('shin'+sd,'foot'+sd)),p0).T
            P['foot'+sd]=A_;W['foot'+sd]=Rf@Rx(roll);fk('toe'+sd,Rx(-min(roll,58)*.92 if roll>0 else 0))
        # ---- 날개 [들기,뒤로,비틀기, 둘째들기,둘째뒤로, 손들기,손뒤로, 부채]
        for sd,q in (('L',1),('R',-1)):
            w=c['wg'+sd];M=lambda l,b,t=0:Rz(q*l)@Ry(q*b)@Rx(t);fv=W[s.R.P['wa'+sd]]@V(0,0,1);pt=-math.degrees(math.asin(np.clip(fv[1],-1,1)));s.up9=Rx(-max(0,pt-14)*.88)   # 허리를 깊이 숙여도 날개는 서 있다: 같이 눕히면 깃발처럼 앞으로 솟는다
            w=s.wfloor(w,sd,M,P,W,fk) if FLOOR is not None else w;RH=M(w[5],w[6]);fk('wa'+sd,s.up9@M(w[0],w[1],w[2]));fk('wb'+sd,M(w[3],w[4]));fk('wc'+sd,RH)
            # 손을 들면 팔 쪽 깃도 부챗살처럼 나눠 따라 올라간다(손 깃과 팔 깃 사이가 벌어지지 않게)
            for k in range(5):fk(f'pf{k}{sd}',powr(RH.T,(0,0,.03,.10,.20)[k])@Rz(q*w[7]*(1-k/4*.88)))
            for k in range(3):fk(f'sf{k}{sd}',(powr(RH.T,.32) if k==0 else powr(RH,(.55,.26)[k-1]))@Rz(q*w[7]*.12*(1-k/3)))
            fk('tf0'+sd,Rz(q*w[7]*.03))
        s.P=P;s.W=W;return W,P
WG=V(.85,.9,1,.8,.8,.55,.7,.42)   # 새 날개는 쉬는 자세가 이미 접힌 원화 모양이라 거기서 벗어나는 만큼만
SL,SR=V(.175,.27,12,0,0),V(-.20,-.28,-38,0,0)   # 디딘 발 자리(왼 앞, 오른 뒤)
def st(f,**k):
    """디딘 발에서 일부만 바꾼다: x z yaw roll lift"""
    o=f.copy()
    for a,v in k.items():o['x z yaw roll lift'.split().index(a)]=v
    return o
BASE=dict(hip=V(0,-.105,.02),hipR=V(9,-18,0),spn=V(20,8,0),look=V(15,4,0),fL=SL,fR=SR,kn=V(10,12),G=V(-.47,.97,.30),d=nz(V(.02,-.64,.77)),elR=V(-.80,-.1,-.50),wL=V(.46,1.04,.27),elL=V(.8,-.05,-.6),hL=V(0,0,6),claw=V(8,0),halo=V(0,0,0),roll=V(0,),
  wgL=V(7,12,0, 8,2, -46,-20, -27),wgR=V(7,12,0, 8,2, -46,-20, -27))
def with_(b,**k):o={a:np.array(v,float) for a,v in b.items()};o.update({a:np.atleast_1d(np.array(v,float)) for a,v in k.items()});o['d']=nz(o['d']);return o
WING=('wgL','wgR')
def bake(B,fn,dur,loop=False,fps=30,wing=(2.4,.62,.0)):
    """fn(t)→조종값. 날개·머리 고리·갈퀴는 용수철로 한 박자 늦게"""
    N=int(round(dur*fps))+1;ov=4;M=(N-1)*ov+1;ts=np.linspace(0,dur,M);C=[fn(t) for t in ts];dt=dur/(M-1)
    lag={'wgL':[4.2,4.2,4.2,3.4,3.4,2.8,2.8,2.5],'wgR':[4.2,4.2,4.2,3.4,3.4,2.8,2.8,2.5]}
    for k,fr in lag.items():
        a=np.array([c[k] for c in C]);o=np.zeros_like(a)
        for j in range(a.shape[1]):
            col=a[:-1,j:j+1] if loop else a[:,j:j+1];y=spring(col,dt,fr[j],.72,0,loop)[:,0];o[:,j]=np.r_[y,y[0]] if loop else y
        for c,v in zip(C,o):c[k]=v
    mem={};W=[];Tn=[];F=C[::ov]
    for it in range(4):
        w0=dict(B.warn);wt=[]
        mem={}
        for c in F:B.solve(c,mem);wt.append(mem['want'])
        B.warn=w0;ys=rollfix(wt,loop)
        for c,y in zip(F,ys):c['ysw']=y
    def tws():
        w0=dict(B.warn);m2={};B.tw={}
        for c in F:B.solve(c,m2)
        B.warn=w0;return np.array(B.tw['R'])
    if not loop:
        # 손목이 한 바퀴 돌아 버리면(처음과 끝의 비틀림이 다르면) 되감기는 쪽을 찾는다
        tw=tws();sc=lambda a:float((np.clip(np.abs(a-70)-115,0,None)**2).sum()+2*(np.diff(a)**2).sum()+400*(np.clip(np.abs(np.diff(a,2)),0,None)**2).sum()/10+200*(np.clip(np.abs(np.diff(a))-38,0,None)**2).sum());best=(sc(tw),None,ys)
        if tw.max()-tw.min()>200:
            for c0 in range(4,N-3,3):
                for sg in (1,-1):
                    y2=rollfix(wt,loop,wind=(c0,sg))
                    for c,y in zip(F,y2):c['ysw']=y
                    v=sc(tws())
                    if v<best[0]-1:best=(v,(c0,sg),y2)
        for c,y in zip(F,best[2]):c['ysw']=y
    mem={};B.tw={}
    for c in F:
        w,p=B.solve(c,mem);W.append({n:r.copy() for n,r in w.items()});Tn.append((p['hips'].copy(),{n:p[n].copy() for n in ('footL','footR','sword','toeL','toeR','head','handL','handR')}))
    names=[n for n in W[0] if n!='root'];out={}
    for n in names:
        pa=B.R.P[n];Q=[m2q((w[pa].T)@w[n]) for w in W]
        for i in range(1,N):
            if Q[i]@Q[i-1]<0:Q[i]=-Q[i]
        out[n]=(np.array([t[0] for t in Tn]) if n=='hips' else None,np.array(Q))
    return (np.linspace(0,dur,N),out),Tn,W
def rollfix(wt,loop,lam=5.,it=60,wind=None):
    """칼 굴림 고르기: 바라는 각에 가깝되 칸마다 부드럽게 이어진다(칼 방향을 따라 나란히 옮긴 축에서 잰다)"""
    n=len(wt);rep=3 if loop else 1;seq=(wt[:-1]*rep+[wt[-1]]) if loop else wt;m=len(seq);e=nz(np.cross(seq[0][2],[.3,1,.1]));Es=[e]
    for i in range(1,m):e=fromto(seq[i-1][2],seq[i][2])@e;d=seq[i][2];e=nz(e-d*(e@d));Es.append(e)
    th=np.array([math.atan2(y@np.cross(d,e),y@e) for (y,_,d),e in zip(seq,Es)]);w=np.array([smooth((k[1]-.10)/.55)**1.5 for k in seq])+1e-3
    x=np.zeros(m);x[0]=th[int(np.argmax(w))]
    j=int(np.argmax(w));x[:]=th[j]
    wr=lambda a:(a+math.pi)%(2*math.pi)-math.pi
    # 믿을 만한 칸에서 양쪽으로 이어 가며 초깃값을 잡는다
    for r in (range(j+1,m),range(j-1,-1,-1)):
        p=x[j]
        for i in r:p=p+wr(th[i]-p)*min(1,w[i]*.6);x[i]=p
    A=np.zeros((m,m));i=np.arange(m-1);A[i,i]+=1;A[i+1,i+1]+=1;A[i,i+1]-=1;A[i+1,i]-=1;M=np.diag(w)+lam*A
    if wind:c0,sg=wind;x=x+sg*2*math.pi*np.array([smooth((i-c0)/10+.5) for i in range(m)])
    for _ in range(it):x=np.linalg.solve(M,w*(x+wr(th-x)))
    ys=[e*math.cos(a)+np.cross(d,e)*math.sin(a) for (y,_,d),e,a in zip(seq,Es,x)]
    if loop:k=n-1;ys=ys[k:2*k];ys=ys+[ys[0]]
    return ys
def keyed(keys):
    """keys: [(시각,{조종값})] 빠진 값은 앞 값 유지(그 시각의 열쇠에는 넣지 않음)"""
    names=set().union(*[k[1].keys() for k in keys]);tr={n:[(t,v[n])+(tuple([v['_m'][n]]) if '_m' in v and n in v['_m'] else ()) for t,v in keys if n in v] for n in names if n!='_m'}
    def f(t):
        o={n:track(k,t) for n,k in tr.items()};o['d']=nz(o['d']);return o
    return f
# ================= 대기: 숨·무게 옮기기 (4.0초 고리) =================
def idle(t,T=4.0):
    a=2*math.pi*t/T;s=math.sin;b=s(2*a-.4);b2=s(2*a-1.1);w=s(a)
    c=with_(BASE);c['hip']+=V(.016*w,-.010+.009*b,.008*s(a+.8));c['hipR']+=V(.6*b,1.6*w,-1.3*w);c['spn']+=V(-1.8*b,-1.5*w,1.6*w);c['look']+=V(1.0*b2,3.2*s(a-1.0),-1.2*w)
    c['G']+=V(.008*w,.012*b2,.012*s(a-.7));c['d']=nz(c['d']+V(.035*s(a-.9),.03*b2,0));c['wL']+=V(.012*w,.014*b2,.016*s(a-.4));c['hL']+=V(4*s(a-1.4),0,3*b2);c['claw']+=V(9*s(2*a-1.9),5*s(a));c['halo']+=V(1.2*s(a),6*s(a+.5),1.2*s(a+1.5))
    for q,k in ((1,'wgL'),(-1,'wgR')):c[k]+=V(2.6*b2+q*1.0*w,-2.2*b,0,1.6*b2,0,-2.6*s(2*a-1.6),0,-3.0*s(2*a-1.9))
    return c
# ================= 걷기: 무겁게 내딛는 걸음 =================
WK=dict(T=1.30,v=1.42,st=.61)   # 한 바퀴 1.65m: 2D 원화의 큰 보폭에 맞춘다
def walk(t):
    T,v,st=WK['T'],WK['v'],WK['st'];ph=(t/T)%1;a=2*math.pi*ph;s,co=math.sin,math.cos
    def foot(p,q):
        p%=1;half=v*T*st/2;zc=.02
        if p<st:
            u=p/st;z=half-2*half*u;roll=track([(0,-20),(.10,-3),(.17,0),(.52,0),(.74,14),(1,52)],u)[0];lift=0.
        else:
            u=(p-st)/(1-st);z=track([(0,-half),(.12,-half*.96),(.5,.02),(.85,half*1.02),(1,half)],u)[0];roll=track([(0,52),(.16,58),(.42,26),(.7,-10),(.9,-23),(1,-20)],u)[0];lift=track([(0,0),(.12,.022),(.40,.098),(.66,.070),(.88,.022),(1,0)],u)[0]
        return V(q*(.105+.012*math.sin(math.pi*u)*(p>=st)),z+zc,q*7,roll,lift)
    c=with_(BASE);c['fL']=foot(ph,1);c['fR']=foot(ph+.5,-1)
    # ph 0 = 왼발 디딤. 디딤 직후 가장 낮고, 한 발로 설 때 가장 높다
    b=co(2*(a-.62));c['hip']=V(.034*s(a-.35),-.158-.050*b,.014*s(2*a+.6));c['hipR']=V(13+1.8*co(2*a-.9),-13*co(a-.1),4.6*s(a-.25))
    c['spn']=V(25+2.8*co(2*a-1.5),23*co(a-.42),-4.8*s(a-.45));c['look']=V(13+1.4*co(2*a-1.7),2.2*co(a-.9),1.6*s(a-.5))
    sw=co(a-.55);c['G']=V(-.47-.015*sw,.98-.018*b,.25+.115*sw);c['d']=nz(V(.0+.07*sw,-.60+.05*co(2*a-1.4),.80+.06*sw));c['elR']=V(-.8,-.1,-.6)
    c['wL']=V(.46,1.05-.02*b+.03*abs(sw),.25-.17*sw);c['hL']=V(6*co(a-1.3),0,8);c['claw']=V(10+8*co(a-1.5),0);c['halo']=V(1.5*co(2*a-1.9),3*s(a),0)
    for q,k in ((1,'wgL'),(-1,'wgR')):c[k]=BASE[k]+V(-2-4.6*co(2*a-.9)+q*2.2*s(a),6+3*co(2*a-1.2)+q*4*co(a-.4),0,-3*co(2*a-1.4),0,-4-5*co(2*a-1.7),0,-4-6*co(2*a-2.1))
    return c
def turn(t,T=.72):
    a=2*math.pi*t/T;s=math.sin;c=with_(BASE);l=max(0,s(a));r=max(0,-s(a));c['fL']+=V(-.01,-.03,0,14*l,.055*l);c['fR']+=V(.01,.03,0,14*r,.055*r);c['hip']+=V(.022*-s(a),-.018+.012*math.cos(2*a),0);c['hipR']+=V(2,0,3*s(a));c['spn']+=V(2,0,-3*s(a));c['wL']+=V(0,.02*s(a-.6),0);c['G']+=V(0,.02*s(a+.6),0)
    for q,k in ((1,'wgL'),(-1,'wgR')):c[k]+=V(3*s(a-.8)*q,3,0,2*s(2*a),0,3*s(a-1.2),0,4*s(a-1.5))
    return c
I0=idle(0)
def wing(*a):v=V(*a);return dict(wgL=v,wgR=v)
def wing2(l,r):return dict(wgL=V(*l),wgR=V(*r))
W0=dict(wgL=I0['wgL'],wgR=I0['wgR'])
# ================= 베기 1: 머리 위로 치켜들었다가 앞으로 크게 내디디며 내려친다. 끝에서 칼을 앞쪽 바닥으로 길게 뻗어 머문다 =================
HIT=.64
A1=[(0,I0),
 (.15,dict(hip=V(-.03,-.14,-.05),hipR=V(8,-30,0),spn=V(18,-8,0),look=V(12,2,0),G=V(-.60,1.10,.06),d=nz(V(-.86,-.02,.50)),wL=V(.42,1.14,.36),hL=V(-10,0,0),claw=V(-6,0),elR=V(-.2,-.75,-.6),fL=SL,fR=SR,**wing(2,30,0,4,4,-34,-10,-16))),
 (.27,dict(G=V(-.62,1.50,-.08),d=nz(V(-.72,.66,-.20)),elR=V(-.1,-.95,.05))),
 (.38,dict(hip=V(-.045,-.13,-.13),hipR=V(-3,-40,-3),spn=V(-9,-26,-6),look=V(9,0,3),G=V(-.44,1.92,-.12),d=nz(V(-.26,.76,-.60)),elR=V(-.55,.0,.6),wL=V(.30,1.42,.48),hL=V(-24,0,0),claw=V(-22,-10),fL=SL,**wing(12,26,0,-6,6,8,0,10))),
 (.50,dict(hip=V(-.05,-.122,-.145),hipR=V(-4,-44,-4),spn=V(-12,-29,-7),look=V(8,-1,3),G=V(-.42,1.97,-.17),d=nz(V(-.20,.72,-.67)),wL=V(.28,1.46,.50),hL=V(-26,0,0),claw=V(-26,-12),fL=st(SL,roll=12,lift=.02),fR=SR,**wing(13,28,0,-10,6,16,0,12))),
 (.545,dict(G=V(-.36,1.99,.04),d=nz(V(-.24,.95,-.18)),fL=V(.18,.42,10,-14,.06))),
 (.585,dict(hip=V(0,-.17,.06),hipR=V(7,-14,0),spn=V(6,-12,-2),G=V(-.26,1.86,.40),d=nz(V(-.20,.86,.47)),fL=V(.185,.54,8,-12,.004),wL=V(.38,1.26,.26))),
 (.615,dict(G=V(-.16,1.62,.66),d=nz(V(-.10,.44,.89)),fL=V(.185,.555,8,0,0))),
 (.64,dict(hip=V(.02,-.235,.185),hipR=V(14,10,2),spn=V(28,10,3),look=V(13,2,-2),G=V(-.08,1.34,.80),d=nz(V(.02,-.02,1.0)),elR=V(-.7,-.65,-.05),wL=V(.60,1.18,.08),hL=V(8,0,10),claw=V(18,8),fR=st(SR,roll=18),**wing2((10,18,0,2,2,-16,-14,2),(14,24,0,-2,4,-6,-10,6)))),
 (.70,dict(G=V(-.03,1.00,.86),d=nz(V(.05,-.46,.89)))),
 (.77,dict(hip=V(.03,-.272,.235),hipR=V(16,16,3),spn=V(34,14,5),look=V(16,4,-3),G=V(-.01,.83,.84),d=nz(V(.07,-.63,.78)),elR=V(-.75,-.5,.1),wL=V(.66,1.24,.10),hL=V(14,0,14),claw=V(26,8),fL=V(.185,.555,8,0,0),fR=st(SR,roll=34),**wing2((6,30,0,-4,6,2,-8,8),(12,36,0,-10,8,16,-6,14)))),
 (.95,dict(hip=V(.03,-.278,.24),hipR=V(16,17,3),spn=V(35,15,5),look=V(15,4,-3),G=V(-.01,.815,.85),d=nz(V(.075,-.64,.765)),wL=V(.66,1.22,.09),claw=V(20,6),**wing2((2,28,0,0,6,-14,-12,-4),(8,34,0,-6,8,0,-10,4)))),
 (1.10,dict(hip=V(.02,-.225,.18),hipR=V(14,8,2),spn=V(28,12,3),look=V(14,4,-1),G=V(-.12,.90,.70),d=nz(V(.10,-.60,.79)),wL=V(.50,1.08,.0),fR=st(SR,roll=24))),
 (1.24,dict(hip=V(.0,-.15,.08),hipR=V(10,-6,0),spn=V(22,10,0),G=V(-.32,.95,.48),d=nz(V(.08,-.62,.78)),elR=V(-.8,-.4,-.1),fL=V(.18,.38,11,8,.05),fR=st(SR,roll=4))),
 (1.36,dict(hip=V(-.003,-.115,.03),hipR=V(9,-14,0),spn=V(20,8,0),G=V(-.43,.965,.35),d=nz(V(.04,-.64,.77)),wL=V(.46,1.05,.22),fL=SL,fR=SR,**wing(4,20,0,6,4,-36,-16,-20))),
 (1.55,I0)]
# ================= 베기 2: 칼을 몸 바깥 뒤로 낮게 뺐다가, 땅을 스치듯 앞으로 끌어 올려 벤다. 끝에서 칼을 앞쪽 위로 높이 세워 머문다 =================
A2=[(0,I0),
 (.15,dict(hip=V(-.02,-.17,-.02),hipR=V(12,-26,0),spn=V(24,-4,-2),look=V(15,2,0),G=V(-.62,.94,.10),d=nz(V(-.52,-.62,.40)),wL=V(.44,1.10,.34),claw=V(10,4),elR=V(-.8,.1,-.5),fL=SL,fR=SR,**wing(4,24,0,2,2,-36,-14,-20))),
 (.27,dict(G=V(-.68,.92,-.10),d=nz(V(-.72,-.52,-.32)))),
 (.38,dict(hip=V(-.045,-.235,-.085),hipR=V(14,-42,-2),spn=V(27,-28,-6),look=V(15,2,2),G=V(-.66,.96,-.26),d=nz(V(-.56,-.36,-.75)),elR=V(-.75,.35,-.35),wL=V(.36,1.24,.50),hL=V(-14,0,0),claw=V(-10,-4),**wing2((14,22,0,-4,2,-10,-8,-2),(20,22,0,-8,4,2,-6,4)))),
 (.50,dict(hip=V(-.05,-.25,-.10),hipR=V(15,-46,-2),spn=V(29,-32,-7),look=V(15,1,2),G=V(-.65,.96,-.31),d=nz(V(-.52,-.34,-.78)),wL=V(.34,1.27,.52),hL=V(-18,0,0),claw=V(-16,-6),fL=st(SL,roll=10,lift=.01),**wing2((16,22,0,-6,2,-4,-8,2),(24,22,0,-10,4,10,-4,8)))),
 (.545,dict(G=V(-.68,.86,-.06),d=nz(V(-.62,-.70,-.36)),fL=V(.18,.38,10,-12,.05))),
 (.585,dict(hip=V(-.02,-.225,.05),hipR=V(14,-20,0),spn=V(28,-12,-3),G=V(-.56,.82,.38),d=nz(V(-.42,-.62,.66)),fL=V(.18,.48,8,-10,.004),wL=V(.44,1.18,.28))),
 (.615,dict(G=V(-.36,.98,.72),d=nz(V(-.20,-.20,.96)),fL=V(.18,.49,8,0,0))),
 (.64,dict(hip=V(.01,-.18,.16),hipR=V(8,6,1),spn=V(18,8,2),look=V(8,2,-1),G=V(-.20,1.20,.82),d=nz(V(-.02,.20,.98)),elR=V(-.7,-.6,-.05),wL=V(.52,1.12,-.02),hL=V(6,0,8),claw=V(14,6),fR=st(SR,roll=16),**wing2((4,18,0,2,0,-20,-14,-2),(8,20,0,0,0,-14,-12,2)))),
 (.69,dict(G=V(-.06,1.56,.72),d=nz(V(.12,.70,.70)))),
 (.77,dict(hip=V(.03,-.135,.21),hipR=V(0,20,2),spn=V(2,16,4),look=V(-2,4,-2),G=V(.02,1.88,.54),d=nz(V(.18,.90,.40)),elR=V(-.75,-.2,.3),wL=V(.58,1.10,-.10),hL=V(18,0,14),claw=V(28,10),fL=V(.18,.49,8,0,0),fR=st(SR,roll=36),**wing2((-12,30,0,-2,4,-38,-20,-18),(3,32,0,-4,6,-10,-11,-1)))),
 (.94,dict(hip=V(.03,-.14,.215),hipR=V(1,21,2),spn=V(2,17,4),look=V(-1,4,-2),G=V(.025,1.90,.51),d=nz(V(.19,.91,.36)),wL=V(.58,1.09,-.11),claw=V(22,8),**wing2((-8,28,0,2,4,-42,-20,-24),(4,31,0,-2,6,-16,-13,-6)))),
 (1.10,dict(hip=V(.02,-.15,.15),hipR=V(6,8,1),spn=V(12,12,2),look=V(8,4,0),G=V(-.10,1.56,.62),d=nz(V(.10,.42,.90)),elR=V(-.8,-.4,-.05),wL=V(.50,1.06,.02),fR=st(SR,roll=22))),
 (1.24,dict(hip=V(.0,-.125,.07),hipR=V(8,-8,0),spn=V(18,9,0),look=V(13,4,0),G=V(-.31,1.12,.52),d=nz(V(.06,-.34,.94)),fL=V(.178,.36,11,8,.045),fR=st(SR,roll=4))),
 (1.36,dict(hip=V(-.003,-.11,.03),hipR=V(9,-15,0),spn=V(20,8,0),look=V(15,4,0),G=V(-.42,1.0,.37),d=nz(V(.04,-.60,.80)),wL=V(.46,1.05,.22),hL=V(0,0,6),claw=V(8,0),fL=SL,fR=SR,**wing(4,18,0,6,4,-38,-16,-22))),
 (1.55,I0)]
# ================= 베기 3: 왼 허리로 칼을 감아 넣었다가(왼손이 칼등을 받친다) 되돌려 벤다. 왼쪽을 볼 때 쓴다: 베기 2 는 칼이 몸 뒤로 숨는다 =================
A3=[(0,I0),
 (.15,dict(hip=V(.015,-.15,-.03),hipR=V(11,-6,0),spn=V(23,10,2),look=V(14,1,0),G=V(-.20,1.02,.42),d=nz(V(.52,-.42,.52)),elR=V(-.60,-.35,.35),wL=V(.42,1.07,.22),hL=V(6,0,4),claw=V(12,6),fL=SL,fR=SR,**wing(4,24,0,2,2,-36,-14,-20))),
 (.27,dict(G=V(.06,1.05,.40),d=nz(V(.88,-.28,.08)),elR=V(-.35,-.35,.75))),
 (.38,dict(hip=V(.03,-.215,-.07),hipR=V(13,12,1),spn=V(27,30,5),look=V(15,-8,-3),G=V(.24,1.07,.24),d=nz(V(.72,-.13,-.66)),elR=V(-.12,-.35,.9),wL=V(.38,1.05,.10),elL=V(.75,-.1,-.65),hL=V(-6,0,0),claw=V(20,10),fL=SL,**wing2((20,22,0,-8,4,2,-6,4),(14,22,0,-4,2,-10,-8,-2)))),
 (.50,dict(hip=V(.035,-.235,-.085),hipR=V(14,15,1),spn=V(29,34,6),look=V(15,-10,-3),G=V(.27,1.075,.19),d=nz(V(.66,-.10,-.74)),wL=V(.38,1.05,.06),claw=V(24,12),fL=st(SL,roll=10,lift=.01),**wing2((24,22,0,-10,4,10,-4,8),(16,22,0,-6,2,-4,-8,2)))),
 (.545,dict(G=V(.24,1.08,.34),d=nz(V(.82,-.14,-.38)),fL=V(.18,.38,10,-12,.05))),
 (.585,dict(hip=V(.01,-.22,.06),hipR=V(13,3,0),spn=V(26,14,2),G=V(.09,1.10,.62),d=nz(V(.70,-.10,.64)),elR=V(-.45,-.45,.5),fL=V(.18,.48,8,-10,.004),wL=V(.48,1.12,.06))),
 (.615,dict(G=V(-.05,1.14,.78),d=nz(V(.30,-.03,.95)),fL=V(.18,.49,8,0,0))),
 (.64,dict(hip=V(-.005,-.205,.165),hipR=V(10,-7,-1),spn=V(20,-4,-2),look=V(9,1,0),G=V(-.17,1.18,.82),d=nz(V(-.05,.03,1.0)),elR=V(-.75,-.5,-.05),wL=V(.50,1.12,.02),hL=V(6,0,8),claw=V(6,2),fR=st(SR,roll=16),**wing2((8,20,0,0,0,-14,-12,2),(4,18,0,2,0,-20,-14,-2)))),
 (.70,dict(G=V(-.36,1.30,.76),d=nz(V(-.36,.24,.90)))),
 (.77,dict(hip=V(-.015,-.18,.20),hipR=V(6,-20,-2),spn=V(11,-16,-4),look=V(4,4,2),G=V(-.50,1.43,.60),d=nz(V(-.46,.44,.77)),elR=V(-.75,-.55,-.15),wL=V(.50,1.15,.08),elL=V(.8,-.05,-.6),hL=V(18,0,14),claw=V(26,10),fL=V(.18,.49,8,0,0),fR=st(SR,roll=34),**wing2((3,32,0,-4,6,-10,-11,-1),(-12,30,0,-2,4,-38,-20,-18)))),
 (.94,dict(hip=V(-.015,-.185,.205),hipR=V(7,-21,-2),spn=V(12,-17,-4),look=V(5,4,2),G=V(-.51,1.42,.585),d=nz(V(-.48,.42,.77)),wL=V(.50,1.14,.07),claw=V(20,8),**wing2((4,31,0,-2,6,-16,-13,-6),(-8,28,0,2,4,-42,-20,-24)))),
 (1.10,dict(hip=V(-.01,-.16,.14),hipR=V(8,-15,-1),spn=V(16,-4,-2),look=V(10,4,0),G=V(-.50,1.22,.54),d=nz(V(-.26,-.10,.96)),elR=V(-.8,-.4,-.1),wL=V(.52,1.12,.06),fR=st(SR,roll=22))),
 (1.24,dict(hip=V(.0,-.13,.07),hipR=V(9,-15,0),spn=V(19,5,0),look=V(13,4,0),G=V(-.48,1.06,.44),d=nz(V(-.06,-.44,.90)),fL=V(.178,.36,11,8,.045),fR=st(SR,roll=4))),
 (1.36,dict(hip=V(-.003,-.11,.03),hipR=V(9,-16,0),spn=V(20,8,0),look=V(15,4,0),G=V(-.46,1.0,.35),d=nz(V(.02,-.60,.80)),wL=V(.46,1.05,.22),hL=V(0,0,6),claw=V(8,0),fL=SL,fR=SR,**wing(4,18,0,6,4,-38,-16,-22))),
 (1.55,I0)]
# ================= 시전: 날개로 몸을 감쌌다가 터뜨리듯 편다 =================
REL=.80
C1=[(0,I0),
 (.22,dict(hip=V(0,-.15,-.04),hipR=V(8,-10,0),spn=V(24,4,0),look=V(20,2,0),G=V(-.50,1.02,.02),d=nz(V(-.30,-.50,.62)),wL=V(.26,1.22,.30),hL=V(20,0,0),claw=V(24,10),elL=V(.85,-.45,-.1),**wing(-12,-14,0,2,-14,-44,-30,-28))),
 (.42,dict(hip=V(0,-.20,-.05),hipR=V(11,-8,0),spn=V(34,2,0),look=V(30,2,0),G=V(-.52,.98,-.06),d=nz(V(-.42,-.36,.30)),wL=V(.12,1.24,.30),hL=V(30,0,0),claw=V(34,14),**wing(-16,-34,0,4,-24,-48,-40,-32))),
 (.66,dict(hip=V(0,-.215,-.055),hipR=V(12,-8,0),spn=V(37,2,0),look=V(34,2,0),G=V(-.52,.97,-.08),d=nz(V(-.44,-.32,.22)),wL=V(.10,1.23,.30),claw=V(38,16),hL=V(32,0,0),elR=V(-.8,-.1,-.5),**wing(-18,-38,0,4,-26,-50,-42,-34))),
 (.74,dict(hip=V(0,-.13,.02),hipR=V(2,-8,0),spn=V(8,-6,0),look=V(12,0,0),wL=V(.22,1.44,.40),hL=V(0,0,0),**wing(10,6,0,0,0,-10,-10,6))),
 (.80,dict(hip=V(0,-.085,.03),hipR=V(-5,-10,0),spn=V(-10,-12,0),look=V(0,0,0),G=V(-.62,1.16,-.16),d=nz(V(-.66,-.42,-.32)),wL=V(.24,1.64,.52),hL=V(-34,0,0),claw=V(-34,-18),**wing(14,8,0,-18,2,50,-8,22))),
 (.92,dict(hip=V(0,-.082,.034),hipR=V(-7,-12,0),spn=V(-14,-14,0),look=V(-3,0,0),G=V(-.65,1.20,-.20),d=nz(V(-.70,-.38,-.36)),wL=V(.25,1.68,.50),claw=V(-38,-20),**wing(16,10,0,-24,4,64,-6,28))),
 (1.16,dict(hip=V(0,-.09,.03),hipR=V(-5,-12,0),spn=V(-10,-12,0),look=V(0,0,0),G=V(-.63,1.16,-.16),d=nz(V(-.62,-.46,-.20)),wL=V(.27,1.62,.46),hL=V(-26,0,0),claw=V(-26,-14),**wing(14,12,0,-16,4,40,-8,18))),
 (1.42,dict(hip=V(0,-.05,.0),hipR=V(2,-14,0),spn=V(4,0,0),look=V(8,2,0),G=V(-.52,1.06,.08),d=nz(V(-.14,-.58,.62)),wL=V(.44,1.20,.24),hL=V(-6,0,2),claw=V(0,0),**wing(8,24,0,8,5,-28,-10,-12))),
 (1.70,I0)]
# ================= 피격: 뒤로 꺾였다가 버틴다 =================
H1=[(0,I0),
 (.06,dict(hip=V(-.02,-.07,-.07),hipR=V(-3,-18,2),spn=V(-12,-4,5),look=V(22,6,4),G=V(-.52,1.10,.02),d=nz(V(-.12,-.44,.86)),wL=V(.52,1.24,.10),claw=V(-20,-10),fR=st(SR,roll=8),**wing(12,8,0,-4,-2,8,-20,14))),
 (.15,dict(hip=V(-.035,-.115,-.13),hipR=V(-6,-24,4),spn=V(-19,-10,9),look=V(4,8,10),G=V(-.58,1.16,-.10),d=nz(V(-.38,-.30,.80)),wL=V(.56,1.32,.02),hL=V(-18,0,-6),claw=V(-26,-14),fR=V(-.21,-.37,-40,12,.03),fL=st(SL,roll=-10),**wing(15,12,0,-10,0,24,-14,20))),
 (.24,dict(hip=V(-.03,-.135,-.125),hipR=V(1,-24,2),spn=V(2,-8,4),look=V(12,6,4),fR=V(-.21,-.40,-40,0,0),G=V(-.55,1.08,-.02),fL=SL)),
 (.36,dict(hip=V(-.02,-.12,-.09),hipR=V(8,-20,0),spn=V(20,2,-2),look=V(18,3,0),G=V(-.48,1.0,.12),d=nz(V(.10,-.60,.78)),wL=V(.47,1.06,.16),hL=V(4,0,6),claw=V(16,6),**wing(-4,24,0,0,2,-42,-18,-28))),
 (.52,dict(hip=V(-.005,-.075,-.03),hipR=V(5,-16,0),spn=V(13,5,0),look=V(13,3,0),fR=V(-.205,-.34,-39,8,.03))),
 (.72,I0)]
# ================= 사망: 검에 기대 무릎 꿇고, 날개가 수의처럼 덮인다 =================
DD=2.3
D1=[(0,I0),
 (.10,dict(hip=V(-.03,-.07,-.09),hipR=V(-6,-22,3),spn=V(-22,-8,6),look=V(-14,6,8),G=V(-.56,1.20,-.06),d=nz(V(-.40,-.26,.80)),wL=V(.56,1.36,.02),claw=V(-30,-14),**wing(14,8,0,-12,0,38,-10,22))),
 (.26,dict(hip=V(-.02,-.10,-.12),hipR=V(-4,-22,2),spn=V(-16,-8,4),look=V(-6,4,6),fR=V(-.21,-.40,-40,0,0),fL=SL,**wing(16,10,0,-16,0,48,-8,26))),
 (.52,dict(hip=V(.0,-.17,.04),hipR=V(16,-6,0),spn=V(28,0,0),look=V(26,2,0),G=V(-.12,1.16,.46),d=nz(V(.05,-.84,.54)),elR=V(-.8,.55,-.1),wL=V(.34,1.20,.38),claw=V(10,0),fL=V(.16,.25,10,0,0),fR=V(-.17,-.14,-20,30,.03),**wing(4,12,-14,-10,2,20,-14,8))),
 (.80,dict(hip=V(.0,-.33,.02),hipR=V(14,-3,0),spn=V(30,0,0),look=V(34,0,0),G=V(-.04,1.10,.46),d=nz(V(.03,-.84,.54)),wL=V(.14,1.20,.42),hL=V(10,0,-20),claw=V(34,20),elL=V(.9,.0,-.3),fL=V(.14,.02,6,40,0),fR=V(-.14,-.24,-10,46,0),**wing(-12,6,-26,-20,2,22,-20,0))),
 (1.02,dict(hip=V(.0,-.505,-.02),hipR=V(10,0,0),spn=V(34,0,0),look=V(42,0,0),G=V(-.01,1.00,.45),d=nz(V(.03,-.80,.60)),wL=V(.07,1.09,.46),fL=V(.13,-.36,4,76,0),fR=V(-.13,-.38,-6,76,0),kn=V(8,8),**wing(-24,4,-38,-26,2,36,-20,2))),
 (1.14,dict(hip=V(.0,-.49,-.02),hipR=V(9,0,0),spn=V(32,0,0),look=V(38,0,0),G=V(-.01,1.01,.45))),
 (1.45,dict(hip=V(.0,-.50,-.03),hipR=V(12,0,0),spn=V(44,0,2),look=V(56,0,3),G=V(-.01,.99,.43),d=nz(V(.03,-.79,.61)),wL=V(.07,1.07,.45),**wing(-30,3,-46,-28,2,48,-20,6))),
 (1.90,dict(hip=V(.0,-.505,-.04),hipR=V(14,0,0),spn=V(52,0,4),look=V(68,0,6),G=V(-.01,.97,.42),wL=V(.07,1.055,.44),fL=V(.13,-.38,4,78,0),fR=V(-.13,-.40,-6,78,0),**wing2((-34,3,-52,-31,2,56,-20,8),(-32,5,-50,-28,4,52,-22,4)))),
 (DD,dict(hip=V(.0,-.51,-.04),hipR=V(14,0,0),spn=V(54,0,4),look=V(72,0,7),G=V(-.01,.96,.42),d=nz(V(.03,-.78,.62)),wL=V(.07,1.05,.44),claw=V(36,20),hL=V(10,0,-20),elL=V(.9,0,-.3),elR=V(-.8,.55,-.1),halo=V(26,0,10),**wing2((-36,3,-54,-32,2,60,-20,10),(-33,6,-52,-29,4,54,-22,5))))]
D1[0][1]['halo']=I0['halo']
CHAINS=[];COLS=[]
def spec(R):
    ch=[]
    for i in range(8):ch.append(dict(b=[f'ct{i}_{j}' for j in range(3)],w=9.5,c=6.5,g=.25,wind=.8,flap=.5,ff=6,r=.02,max=48,taper=.8,up=.55))
    grp={}
    for n in R.order:
        if n[:2] in('fl','cf','cb') and '_' in n:grp.setdefault(n.split('_')[0],[]).append(n)
    for g,b in grp.items():
        if g[:2]=='cb':ch.append(dict(b=b,w=10.,c=5.,g=.16,wind=.7,flap=.5,ff=5.6,r=0,max=26,taper=.85,floor=False))
        elif g[:2]=='fl':ch.append(dict(b=b,tr=.35 if g in('fl10','fl11') else 1.,w=8.2,c=3.4,g=.16,wind=1.15,flap=1.15,ff=5.6,r=.03,max=27,taper=.84,up=.6))
        elif g in('cf4','cf5','cf9','cf10'):ch.append(dict(b=b,tr=.25 if g in('cf9','cf10') else .4,w=11.,c=8.,g=.34,wind=.42,flap=.4,ff=5.2,r=.045,max=17,taper=.9,up=.3))   # 앞자락: 무릎을 들 때 판자처럼 튀어나오지 않게 무겁고 덜 흔들린다
        else:ch.append(dict(b=b,tr=.75,w=10.,c=5.,g=.16,wind=.6,flap=.45,ff=5.2,r=.045,max=30,taper=.86,up=.55))
    for i in range(7):ch.append(dict(b=[f'sh{i}_{j}' for j in range(2)],w=11,c=5.5,g=.2,wind=.9,flap=.8,ff=8,r=0,max=20,taper=.8,floor=False))
    for s in 'LR':
        for k in range(5):ch.append(dict(b=[f'pf{k}t{s}'],w=15.5-.4*k,c=6.5,g=.05,wind=.75,flap=1.3,ff=7.5,r=0,max=15,floor=False,ph=round(.42*k+(1.1 if s=='L' else 0),2)))   # 이웃 깃은 거의 같은 박자로: 물결이 날개 끝에서 안쪽으로 번진다
        for k in range(3):ch.append(dict(b=[f'sf{k}t{s}'],w=14,c=6.5,g=.05,wind=.6,flap=1.1,ff=7.5,r=0,max=15,floor=False,ph=round(.42*(5+k)+(1.1 if s=='L' else 0),2)))
        ch.append(dict(b=['tf0t'+s],w=14,c=6.5,g=.05,wind=.5,r=0,max=15,floor=False,ph=round(.42*8+(1.1 if s=='L' else 0),2)))
    ch.append(dict(b=['halo'],w=10,c=3.4,g=0,wind=.4,r=0,max=15,floor=False,face=1))
    J,T=R.J,R.T;tails={n:[float(x) for x in (T[n]-J[n])] for c in ch for n in c['b']}
    cols=[]
    for s in 'LR':cols+=[dict(b='thigh'+s,p=[0,0,0],q=[float(x) for x in J['shin'+s]-J['thigh'+s]],r=.125),dict(b='shin'+s,p=[0,0,0],q=[float(x) for x in J['foot'+s]-J['shin'+s]],r=.10),dict(b='foot'+s,p=[0,-.03,-.05],q=[0,-.05,.18],r=.07)]
    kick={'hips':[.16,.14,.10,10,.42],'spine':[.30,.26,.16,11,.38],'chest':[.42,.36,.24,12,.34],'neck':[-.22,-.2,0,13,.3],'head':[-.62,-.5,.2,13,.28],'waL':[.3,.35,.4,8,.3],'waR':[.3,.35,-.4,8,.3],'wcL':[.2,.5,.3,7,.26],'wcR':[.2,.5,-.3,7,.26],'armL':[.4,.3,.2,9,.35]}
    return dict(chains=ch,tails=tails,cols=cols,kick=kick,wings=dict(L='waL',R='waR',base=12,lift=9,tau=.16,far=dict(lift=-34,hand=46,fan=18,near=15,atk=1,scale=.72,top=36,topAtk=20,az=[46,60],rest=dict(hand=92,fan=32,lift=-44)),near=dict(lift=12,hand=34,fan=12),wrap=dict(clip='cast',**{'from':12,'to':26,'near':34,'side':.5})),trail=dict(k=.72,f=1.25,up=.08,atk=5,atkUp=.6,sw=dict(idle=.26,walk=.34,atk=.62,up=.12)))
def author(R,verbose=True):
    B=Body(R);out={};meta={};L=[('idle',idle,4.0,True,{}),('walk',walk,WK['T'],True,{'speed':WK['v']*LS}),('turn',turn,.72,True,{}),('atk1',keyed(A1),1.55,False,{'hit':HIT,'snap':.50}),('atk2',keyed(A2),1.55,False,{'hit':HIT,'snap':.50}),('atk3',keyed(A3),1.55,False,{'hit':HIT,'snap':.50}),('cast',keyed(C1),1.70,False,{'hit':REL,'snap':.66}),('hit',keyed(H1),.72,False,{}),('death',keyed(D1),DD,False,{})]
    for n,f,d,lp,m in L:
        B.warn={};c,Tn,W=bake(B,f,d,lp);out[n]=c;meta[n]=dict(loop=int(lp),**m)
        if verbose:
            tip=[t[1]['sword']+w['sword']@V(0,0,1.28) for t,w in zip(Tn,W)];lo=min(t[1] for t in tip);qv=max(np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max() for b,(_,q) in c[1].items() if b[:2] in('sp','ch','hi','ar','fo','th','sh','ne','he','ha'))
            print(n.ljust(6),'칼끝 최저',round(lo,2),'한 칸 최대 회전',round(qv),'도 | 넘침',{k:round(v,3) for k,v in B.warn.items()})
    return out,dict(clips=meta,**spec(R))
