"""첫 번째 나팔 동작. 몸은 숨이고 나팔은 무게다: 누더기 몸이 먼저 부풀고 먼저 움직이며, 청동 나팔은 늘 한 박자 늦게 끌려와 무겁게 멈춘다. 두 손은 어느 순간에도 나팔을 놓지 않는다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
from cmo import *
S_,C_=math.sin,math.cos;PI2=2*math.pi;deg=math.degrees;rad=math.radians;HIT=.86;REL=.98;FL=.34      # FL: 떠 있는 높이
VIS={v:[i+1] for i,v in enumerate(('S','SA','SB','SC','SL','SD','F','FA','B','BA'))}
Z={k:0 for k in ['x','hips','spine','chest','neck','head','pipe','wpn','wl','wx','wy','wt','wz','cy','sx','sy','gL','gR','sk','handR','handL']};P0=dict(Z,y=FL)
def zang(M):return math.atan2(M[1,0],M[0,0])
def add(a,b):
    o={k:np.atleast_1d(np.asarray(v,float)).copy() for k,v in a.items()}
    for k,v in b.items():
        v=np.atleast_1d(np.asarray(v,float))
        if k in o:n=max(len(o[k]),len(v));x=np.zeros(n);x[:len(o[k])]+=o[k];x[:len(v)]+=v;o[k]=x
        else:o[k]=v.copy()
    return o
GAP=[0.]
class TK(Kin):
    """두 손은 늘 나팔을 받친다: 나팔이 돌거나(wpn) 축을 따라 밀리면(wl) 두 팔 마디가 따라 굽는다. wx, wy 는 나팔을 화면에서 옮긴 거리(m),
    wt 는 앞을 보는 나팔 아가리가 위로 젖혀지는 각도, wz 는 보는 사람 쪽으로 옮긴 거리(머리 위로 들 때는 두건 뒤로 보낸다), gL 은 먼 손이 나팔을 따라 미끄러지는 거리, sx·sy 는 먼 어깨를 옮긴 거리(치켜들 때 몸 뒤로 숨긴다), cy 는 앞모습에서 윗몸을 앞으로 숙인 만큼(허리 위가 화면 아래로 내려온다). 부리 관은 나팔 뿌리와 두건을 늘 잇는다."""
    comp=False
    def __init__(s,C):
        super().__init__(C,[]);s.r={}
        for v in s.base:_,_,W,P=Kin.solve(s,v,{});u=R2(zang(W['wpn']))@(s.R.T['wpn']-s.R.J['wpn'])[:2];s.r[v]=(W,P,u/np.linalg.norm(u))
    def solve(s,v,c):
        c=dict(c);W0,P0_,u=s.r[v];f=lambda n:float(np.ravel(c.get(n,0.))[0]);Lq,Lp,W,P=Kin.solve(s,v,c);th=zang(W['wpn'])-zang(W0['wpn']);ax=R2(th)@u;d=ax*f('wl')+np.array([f('wx'),f('wy')]);B=s.base[v];w1=P['wpn'][:2]+d;tl=rad(f('wt'));dz={};SH=dict(R=.72*d,L=.45*d) if v[0]=='S' else dict(R=(.45 if d[1]<0 else .12)*d,L=(.45 if d[1]<0 else .12)*d);SH['L']=SH['L']+np.array([f('sx'),f('sy')])
        for k in 'RL':
            a,b,e='arm'+k,'fore'+k,'hand'+k;p,q=np.asarray(B[b][1],float),np.asarray(B[e][1],float);l1,l2=np.hypot(*p),np.hypot(*q);f1,f2=math.atan2(p[1],p[0]),math.atan2(q[1],q[0])
            g_=R2(th)@(P0_[e][:2]-P0_['wpn'][:2])
            if tl:dz[e]=-g_[1]*S_(tl);g_=g_*np.array([1,C_(tl)])
            A=w1+g_+ax*f('g'+k);H=P[a][:2]+SH[k];k1=P0_[b][:2]-P0_[a][:2];k2=P0_[e][:2]-P0_[b][:2];sg=-1 if k1[0]*k2[1]-k1[1]*k2[0]>0 else 1
            D_=A-H;L=min(max(float(np.hypot(*D_)),abs(l1-l2)+1e-3),(l1+l2)*.999);g=math.atan2(D_[1],D_[0]);o=math.acos(max(-1,min(1,(l1*l1+L*L-l2*l2)/(2*l1*L))));a1=g+sg*o;E=H+L*np.array([C_(g),S_(g)]);K_=H+l1*np.array([C_(a1),S_(a1)]);a2=math.atan2(*(E-K_)[::-1])
            t1=a1-f1;t2=a2-f2;te=zang(W0[e])+th*.9+rad(f(e));c[a]=deg(wrap(t1-zang(W[s.R.P[a]])-B[a][0]));c[b]=deg(wrap(t2-t1-B[b][0]));c[e]=deg(wrap(te-t2-B[e][0]));dz[e]=np.r_[A-E,dz.get(e,0.)+f('wz')]
            GAP.append((float(np.hypot(*(A-E))),v,k))
        t=s.C.pt[v].get('pipe')
        if t is not None and v[0]=='S':   # 부리 관: 뿌리는 나팔에, 끝은 두건 속에
            b0,t0=t;b1=w1+R2(th)@(b0-P0_['wpn'][:2]);t1=P['head'][:2]+R2(zang(W['head'])-zang(W0['head']))@(t0-P0_['head'][:2]);p0,p1=t0-b0,t1-b1;ph=math.atan2(p1[1],p1[0])-math.atan2(p0[1],p0[0]);er=t1-(b1+R2(ph)@p0);pb=b1+.5*er;c['pipe']=deg(wrap(zang(W0['pipe'])+ph-zang(W['chest'])-B['pipe'][0]))
        else:pb=None
        Lq,Lp,W,P=Kin.solve(s,v,c)
        def shift(n,q):l=W[s.R.P[n]].T@q;Lp[n]=Lp[n]+l;P[n]=P[n]+q
        shift('wpn',np.r_[d,f('wz')])
        for k in 'RL':q=np.r_[SH[k],0.];shift('arm'+k,q);P['fore'+k]=P['fore'+k]+q;P['hand'+k]=P['hand'+k]+q      # 어깨도 나팔에 끌려간다: 나팔 뿌리가 늘 어깨 갑 밑에 있다
        for e,q in dz.items():shift(e,np.asarray(q,float))
        if pb is not None:shift('pipe',np.r_[pb-P['pipe'][:2],0.])
        cy=f('cy')
        if cy:
            q=np.array([0.,cy,0.]);Lp['spine']=Lp['spine']+W[s.R.P['spine']].T@q
            for n in s.R.order:
                a=n
                while a and a!='spine':a=s.R.P.get(a) if isinstance(s.R.P,dict) else s.R.P[a]
                if a=='spine' and n in P:P[n]=P[n]+q
        if tl:Lq['wpn']=W[s.R.P['wpn']].T@Rx(-f('wt'))@W['wpn'];W['wpn']=Rx(-f('wt'))@W['wpn']
        if s.comp:      # 겹마다 깊이가 달라 위로 올려 둔 만큼이 뼈와 함께 돌아 손목·팔꿈치가 벌어지는 것을 바로잡는다(구울 때만)
            P2=dict(P)
            for n,z in s.C.zl.get(v,{}).items():
                if n in P:t9=zang(W[n])-zang(W0[n]);l=z*math.tan(math.radians(18));P2[n]=P[n]+np.array([l*S_(t9),l*(1-C_(t9)),0.])
            for n in s.bn:
                q=s.R.P[n]
                if q is not None and n in P2 and q in P2:Lp[n]=W[q].T@(P2[n]-P2[q])
            P=P2
        return Lq,Lp,W,P
bake_=bake
def play(segs,parts,ex=None):
    def same(p):
        L=[(t,{n:np.atleast_1d(np.asarray(x,float)) for n,x in {**P0,**d}.items()}) for t,d in p];m={n:max(len(d[n]) for _,d in L) for n in L[0][1]}
        return [(t,{n:np.r_[x,np.zeros(m[n]-len(x))] for n,x in d.items()}) for t,d in L]
    Q=[keyed(same(p)) for p in parts]
    def f(t,i):c=Q[i](t);return add(c,ex(t,i)) if ex else c
    return f
def bd(h,s=None,c=None,n=0,**k):
    """몸통: 엉덩이·허리·가슴 각도를 한 번에"""
    return dict(hips=h,spine=h*.8 if s is None else s,chest=h*1.2 if c is None else c,neck=n,**k)
def back(K):
    """영웅은 코앞(약 .56 m)의 허리 높이에 있다: 몸을 시각마다 b 만큼 뒤로 물려 나팔 아가리가 영웅을 지나치지 않고 머리 위에 떨어지게 한다. 원화를 바꾸는 순간 앞뒤가 같이 옮겨지므로 이음은 그대로다"""
    def f(t,i=0):
        for (t0,b0),(t1,b1) in zip(K,K[1:]):
            if t<=t1:return dict(x=-(b0+(b1-b0)*smooth((t-t0)/(t1-t0))))
        return dict(x=-K[-1][1])
    return f
KK=[None]
def tie(vo,co,vn,cn,free=()):
    """원화가 바뀌는 순간: 앞 원화(vo, 조종값 co)의 머리·가슴·나팔 자리와 각도에 가장 가깝게 새 원화(vn)의 첫 자세(cn)를 옮긴다. 나팔과 팔은 어느 옆 원화에서나 같은 조각이라, 맞추면 천만 바뀌어 보인다"""
    K=KK[0]
    if K is None:return cn
    from scipy.optimize import least_squares
    def st(v,c):_,_,W,P=K.solve(v,c);t=P['wpn']+W['wpn']@(K.R.T['wpn']-K.R.J['wpn']);return P['head'][:2],P['chest'][:2],P['hips'][:2],P['wpn'][:2],t[:2]
    A=st(vo,{**P0,**co});g={**P0,**cn};wt=[1.,.8,.35]+([0.,0.] if vn[0]!=vo[0] else [1.4,1.4]);sc=np.array([.30,.30,14.,40.,40.,.22,.22])
    def mk(q):return {**g,'x':g['x']+q[0],'y':g['y']+q[1],'hips':g['hips']+q[2],'spine':g['spine']+.8*q[2],'chest':g['chest']+1.2*q[2],'head':g['head']+q[3],'wpn':g['wpn']+q[4],'wx':g['wx']+q[5],'wy':g['wy']+q[6]}
    def f(q):q=q*sc;B=st(vn,mk(q));return np.concatenate([w*(b-a) for w,a,b in zip(wt,A,B)]+[.022*q/sc])
    r=least_squares(f,np.zeros(7),diff_step=1e-3,max_nfev=40);return mk(r.x*sc)
# ================= 떠 있기: 긴 숨 =================
TI=5.2
def idle(v):
    side=v=='S'
    def f(t,i):
        a=PI2*t/TI;b=2*a;c=dict(Z,y=FL+.026*S_(b)+.012*S_(a),x=.014*S_(a+.6))
        if side:c.update(hips=.8*S_(a-.2),spine=1.*S_(b-.9),chest=1.7*S_(b-1.4)+.6*S_(a-.7),neck=-.8*S_(b-1.8),head=2.*S_(a-1.5)-1.3*S_(b-2.2),wpn=-1.+1.8*S_(b-2.4)+1.1*S_(a-1.2),wl=.008*S_(b-2.2),sk=1.3*S_(a-1.1))
        else:c.update(hips=1.2*S_(a-.2),spine=.8*S_(a-.8),chest=1.1*S_(a-1.2),neck=-1.*S_(a-1.7),head=-1.9*S_(a-2.1),wx=.008*S_(a-1.4),wy=.016*S_(b-1.5),wt=5*S_(b-2.)+2,sk=1.5*S_(a-1.1))
        return c
    return f
# ================= 다가오기: 앞으로 기운 채 끌리듯 미끄러진다 =================
TW,VW=1.44,1.08
def glide(v):
    side=v=='S';g=-1 if v=='B' else 1
    def f(t,i):
        a=PI2*t/TW;c=dict(Z,y=FL+.045*S_(a-1.1) if side else FL+.052*S_(2*a-1.1))
        if side:c.update(x=.035*S_(a-.3),hips=-9-2.6*S_(a-.4),spine=-4-2*S_(a-.8),chest=-4-2.4*S_(a-1.2),neck=3+1.*S_(a-1.5),head=9+3.*S_(a-1.8),wpn=9+3.4*S_(a-2.2),wl=-.02+.03*S_(a-2.),sk=-7-3*S_(a-1.4))
        else:c.update(x=.085*S_(a),hips=6.4*S_(a-.3),spine=3.2*S_(a-.8),chest=3.4*S_(a-1.2),neck=-4*S_(a-1.6),head=-7.*S_(a-1.9),wx=.042*S_(a-1.3),wy=(-.03 if v=='F' else .02)+.042*S_(2*a-2.2),wt=12*S_(2*a-2.4)+(-4 if v=='F' else 4),wpn=3.5*S_(a-1.6),sk=5*S_(a-1.3))
        return c
    return f
# ================= ① 나팔 내지르기 =================
def atk1(v):
    T=1.66;out=1.30;c1=.79
    if v=='S':
        a=[(0,{}),(.12,dict(x=.03,y=FL-.03,head=2,wpn=-2,wl=.02,**bd(-2))),(.36,dict(x=-.17,y=FL+.03,head=-9,wpn=-10,wl=-.15,sk=6,**bd(6,n=-2))),(.60,dict(x=-.24,y=FL+.045,head=-12,wpn=-14,wl=-.21,sk=9,**bd(9,n=-3))),(.72,dict(x=-.25,y=FL+.04,head=-10,wpn=-14,wl=-.22,sk=8,**bd(9,n=-3))),(c1,dict(x=.05,y=FL-.12,head=3,wpn=-3,wl=-.05,sk=-4,**bd(-5)))]
        b=[(c1,dict(x=-.15,y=FL+.02,head=-4,wpn=-4,wl=-.13,sk=4,**bd(4))),(HIT,dict(x=.20,y=FL-.36,head=6,wpn=-13,wl=.10,sk=0,**bd(-5))),(.95,dict(x=.24,y=FL-.40,head=8,wpn=-15,wl=.12,sk=-2,**bd(-6))),(1.12,dict(x=.21,y=FL-.32,head=5,wpn=-12,wl=.07,sk=0,**bd(-4))),(out,dict(x=.09,y=FL-.05,head=-3,wpn=1,wl=-.02,sk=3,**bd(2)))]
        c=[(out,dict(x=.15,y=FL-.01,head=4,wpn=-2,wl=.02,sk=-4,**bd(-4))),(out+.2,dict(x=.02,y=FL+.02,head=-2,wpn=2,sk=2,**bd(1.4))),(T,{})]
        b[0]=(b[0][0],tie('S',a[-1][1],'SA',b[0][1]))
        c[0]=(c[0][0],tie('SA',b[-1][1],'S',c[0][1]))
        return T,[(0,'S',VIS['S']),(c1,'SA',VIS['SA']),(out,'S',VIS['S'])],play(0,[a,b,c],back([(0,0),(.45,.30),(.72,.30),(HIT,.44),(1.12,.44),(1.56,0),(T,0)])),dict(snap=.72,hit=HIT)
    F_=v=='F';A,A2=('F','FA') if F_ else ('B','BA');s=-1 if F_ else 1      # 앞모습은 보는 사람 쪽(화면 아래)으로, 뒷모습은 먼 쪽(화면 위)으로 내지른다
    a=[(0,{}),(.12,dict(y=FL-.03,head=2,wy=-.02*s,wt=-4*s,**bd(1))),(.40,dict(y=FL-.075*s,x=-.02,head=-4,wy=-.09*s,wt=26 if F_ else -14,sk=2,**bd(-1.4))),(.62,dict(y=FL-.095*s,x=-.03,head=-6,wy=-.12*s,wt=33 if F_ else -18,sk=3,**bd(-2))),(.72,dict(y=FL-.095*s,x=-.03,head=-5,wy=-.12*s,wt=32 if F_ else -18,sk=2,**bd(-2))),(c1,dict(y=FL-.20 if F_ else FL+.02,head=1,wy=.05*s,wt=6 if F_ else 4,**bd(.6)))]
    b=[(c1,dict(y=FL-.20 if F_ else FL+.02,head=-2,wy=-.05*s,wt=12 if F_ else -4,**bd(-.6))),(HIT,dict(y=FL+(.56 if F_ else .26)*s,x=.0,cy=-.24 if F_ else 0,head=(3,0,8) if F_ else 3,wy=(.38 if F_ else .20)*s,wt=-9 if F_ else 12,sk=-1,**bd(1.2))),(.95,dict(y=FL+(.60 if F_ else .29)*s,cy=-.26 if F_ else 0,head=(4,0,10) if F_ else 4,wy=(.41 if F_ else .235)*s,wt=-11 if F_ else 15,sk=-2,**bd(1.6))),(1.12,dict(y=FL+(.48 if F_ else .24)*s,cy=-.18 if F_ else 0,head=(2,0,6) if F_ else 2,wy=(.30 if F_ else .17)*s,wt=-5 if F_ else 9,**bd(1.))),(out,dict(y=FL+(.14 if F_ else .05)*s,head=-2,wy=.04*s,wt=4,sk=2,**bd(-1)))]
    c=[(out,dict(y=FL+(.12 if F_ else .03)*s,head=2,wy=.03*s,wt=-3,sk=-2,**bd(1))),(out+.2,dict(y=FL+.02,head=-1.6,wt=3,**bd(-.8))),(T,{})]
    return T,[(0,A,VIS[A]),(c1,A2,VIS[A2]),(out,A,VIS[A])],play(0,[a,b,c]),dict(snap=.72,hit=HIT)
# ================= ② 나팔 내려찍기: 머리 위로 치켜들었다가 온몸으로 찍는다 =================
def atk2(v):
    T=1.96;c1=.38;c2=.79;out=1.48
    if v=='S':
        a=[(0,{}),(.14,dict(x=.05,y=FL-.06,head=4,wpn=-9,wl=.02,sk=-4,**bd(-5))),(c1,dict(x=-.03,y=FL+.08,head=-5,wpn=22,wl=-.02,gL=-.10,sk=4,**bd(5)))]
        b=[(c1,dict(x=.0,y=FL+.05,head=3,wpn=2,gL=-.06,sx=-.10,sy=.04,sk=-3,**bd(-4))),(.58,dict(x=-.09,y=FL+.17,head=-7,wpn=38,wl=.02,gL=-.15,sx=-.22,sy=.10,sk=5,**bd(4,n=-2))),(.72,dict(x=-.11,y=FL+.20,head=-9,wpn=44,wl=.02,gL=-.15,sx=-.24,sy=.12,sk=6,**bd(5,n=-2))),(c2,dict(x=.08,y=FL+.14,head=2,wpn=18,gL=-.12,sx=-.14,sy=.05,sk=-4,**bd(-6)))]
        c=[(c2,dict(x=.04,y=FL+.26,head=2,wpn=26,wl=-.04,gL=-.08,sk=8,**bd(9,n=2))),(HIT,dict(x=.43,y=FL-.30,head=2,wpn=5,wl=.08,sk=-2,**bd(0))),(.94,dict(x=.48,y=FL-.36,head=4,wpn=2,wl=.09,sk=-4,**bd(-3))),(1.22,dict(x=.43,y=FL-.32,head=-2,wpn=5,wl=.05,sk=-1,**bd(-1))),(out,dict(x=.26,y=FL-.12,head=-2,wpn=15,sk=6,**bd(8)))]
        d=[(out,dict(x=.20,y=FL-.01,head=4,wpn=-14,wl=.02,sk=-5,**bd(-8))),(out+.26,dict(x=.03,y=FL+.03,head=-3,wpn=3,sk=2,**bd(1.4))),(T,{})]
        b[0]=(b[0][0],tie('S',a[-1][1],'SL',b[0][1]))
        c[0]=(c[0][0],tie('SL',b[-1][1],'SD',c[0][1]))
        d[0]=(d[0][0],tie('SD',c[-1][1],'S',d[0][1]))
        return T,[(0,'S',VIS['S']),(c1,'SL',VIS['SL']),(c2,'SD',VIS['SD']),(out,'S',VIS['S'])],play(0,[a,b,c,d],back([(0,0),(.50,.34),(.72,.36),(HIT,.58),(1.22,.58),(1.80,0),(T,0)])),dict(snap=.72,hit=HIT)
    F_=v=='F';A,A2=('F','FA') if F_ else ('B','BA');c1=.79
    a=[(0,{}),(.14,dict(y=FL-.07,x=.02,head=4,wy=-.07,wt=-8,**bd(2))),(.40,dict(y=FL+.13,x=-.03,head=-5,gL=.05 if F_ else 0,gR=.05 if F_ else 0,sx=-.04 if F_ else 0,sy=-.045 if F_ else 0,wy=.58,wz=-.27 if F_ else 0,wt=38 if F_ else -30,wpn=5,sk=2,**bd(-3))),(.60,dict(y=FL+.21,x=-.04,head=-7,gL=.07 if F_ else 0,gR=.07 if F_ else 0,sx=-.045 if F_ else 0,sy=-.06 if F_ else 0,wy=.76 if F_ else .80,wz=-.27 if F_ else 0,wt=46 if F_ else -34,wpn=6,sk=3,**bd(-4))),(.72,dict(y=FL+.22,x=-.04,head=-7,gL=.07 if F_ else 0,gR=.07 if F_ else 0,sx=-.045 if F_ else 0,sy=-.06 if F_ else 0,wy=.78 if F_ else .82,wz=-.27 if F_ else 0,wt=46 if F_ else -34,wpn=6,sk=3,**bd(-4))),(c1,dict(y=FL-.02 if F_ else FL+.12,x=-.01,head=1,wy=.42,wx=0 if F_ else .13,wt=16 if F_ else -10,wpn=2,**bd(1 if F_ else -2)))]
    if F_:b=[(c1,dict(y=FL-.04,head=-3,wy=.38,wt=22,**bd(-1))),(HIT,dict(y=FL-.76,cy=-.33,head=(4,0,16),wy=-.41,wt=-34,sk=-2,**bd(2))),(.94,dict(y=FL-.80,cy=-.36,head=(5,0,20),wy=-.44,wt=-39,sk=-3,**bd(2.6))),(1.22,dict(y=FL-.68,cy=-.29,head=(3,0,12),wy=-.38,wt=-30,**bd(1.6))),(out,dict(y=FL-.12,head=-3,wy=-.03,wt=6,sk=2,**bd(-1)))]
    else:b=[(c1,dict(y=FL+.12,head=-3,wy=.38,wx=.15,wt=-10,**bd(-2))),(HIT,dict(x=-.05,y=FL+.15,head=-9,wx=.44,wy=-.10,wt=30,sk=5,**bd(-6))),(.94,dict(x=-.055,y=FL+.14,head=-11,wx=.46,wy=-.15,wt=36,sk=6,**bd(-7))),(1.22,dict(x=-.04,y=FL+.14,head=-7,wx=.39,wy=-.10,wt=26,sk=3,**bd(-5))),(out,dict(y=FL+.04,head=-3,wy=.03,wx=.06,wt=4,sk=2,**bd(-1)))]      # 뒷모습: 나팔이 몸 뒤로 숨지 않게 오른쪽 앞으로 비스듬히 찍는다
    c=[(out,dict(y=FL-.10 if F_ else FL+.02,head=2,wy=-.01,wx=0 if F_ else .05,wt=-3,sk=-2,**bd(1))),(out+.24,dict(y=FL+.025,head=-2,wt=3,**bd(-1))),(T,{})]
    return T,[(0,A,VIS[A]),(c1,A2,VIS[A2]),(out,A,VIS[A])],play(0,[a,b,c]),dict(snap=.72,hit=HIT)
# ================= ③ 겹친 나팔 소리: 웅크려 숨을 끌어모으고 → 젖혀 부풀고 → 토해 낸다 =================
def cast(v):
    T=2.34;c1=.20;c2=.56;c3=.93;out=1.74
    bk9=back([(0,0),(.40,.20),(.88,.28),(REL,.44),(1.48,.44),(2.10,0),(T,0)])
    def ex(t,i):
        blow=smooth((t-REL+.03)/.06)*(1-smooth((t-1.46)/.22));fill=smooth((t-.40)/.2)*(1-smooth((t-.88)/.05));k=.35*fill+blow
        q=dict(x=.006*k*S_(t*71),wpn=.95*k*S_(t*58),head=1.3*k*S_(t*66+1),sk=2.4*blow*S_(t*21));
        if v=='S':q['x']+=bk9(t,i)['x']
        if v!='S':q.update(wx=.006*k*S_(t*63),wy=.006*k*S_(t*77),wt=2.4*k*S_(t*45))
        return q
    if v=='S':
        a=[(0,{}),(.09,dict(x=.02,y=FL+.02,head=2,wpn=1,**bd(1.5))),(c1,dict(x=.0,y=FL-.05,head=-6,wpn=-3,wl=-.03,sk=4,**bd(-6,n=-3)))]
        b=[(c1,dict(x=.02,y=FL+.02,head=4,wpn=3,sk=-3,**bd(5))),(.36,dict(x=-.03,y=FL-.07,head=-4,wpn=-2,wl=-.07,sk=4,**bd(-2,n=-2))),(.47,dict(x=-.035,y=FL-.08,head=-5,wpn=-2,wl=-.08,sk=5,**bd(-2.4,n=-2))),(c2,dict(x=-.03,y=FL,head=7,wpn=6,wl=-.05,sk=-2,**bd(6,n=2)))]
        c=[(c2,dict(x=-.02,y=FL-.02,head=-5,wpn=-7,wl=-.03,sk=-4,**bd(-6,n=-2))),(.74,dict(x=-.11,y=FL+.10,head=5,wpn=4,wl=-.08,sk=4,**bd(4,n=2))),(.88,dict(x=-.13,y=FL+.12,head=7,wpn=5,wl=-.10,sk=5,**bd(5,n=3))),(c3,dict(x=-.03,y=FL+.07,head=-3,wpn=-5,wl=-.02,sk=-3,**bd(-4)))]
        d=[(c3,dict(x=-.09,y=FL+.05,head=5,wpn=6,wl=-.10,sk=-5,**bd(6,n=2))),(REL,dict(x=.15,y=FL-.24,head=2,wpn=-17,wl=.09,sk=3,**bd(-4))),(1.10,dict(x=.19,y=FL-.26,head=2,wpn=-18,wl=.10,sk=4,**bd(-5))),(1.48,dict(x=.14,y=FL-.20,head=2,wpn=-14,wl=.06,sk=3,**bd(-3))),(out,dict(x=.05,y=FL-.02,head=2,wpn=-6,sk=-2,**bd(5)))]
        e=[(out,dict(x=.08,y=FL-.01,head=3,wpn=3,sk=-3,**bd(-5))),(out+.26,dict(x=.01,y=FL+.02,head=-2,wpn=-2,sk=2,**bd(1.5))),(T,{})]
        b[0]=(b[0][0],tie('S',a[-1][1],'SC',b[0][1]))
        c[0]=(c[0][0],tie('SC',b[-1][1],'SL',c[0][1]))
        d[0]=(d[0][0],tie('SL',c[-1][1],'SB',d[0][1]))
        e[0]=(e[0][0],tie('SB',d[-1][1],'S',e[0][1]))
        return T,[(0,'S',VIS['S']),(c1,'SC',VIS['SC']),(c2,'SL',VIS['SL']),(c3,'SB',VIS['SB']),(out,'S',VIS['S'])],play(0,[a,b,c,d,e],ex),dict(snap=.90,hit=REL)
    F_=v=='F';A,A2=('F','FA') if F_ else ('B','BA')
    a=[(0,{}),(.10,dict(y=FL+.02,wt=4,**bd(.6))),(.34,dict(y=FL-.085,head=(4,0,12) if F_ else 5,wy=-.10,wt=-22 if F_ else 14,sk=-1,**bd(2))),(.48,dict(y=FL-.095,head=(4,0,14) if F_ else 6,wy=-.115,wt=-25 if F_ else 16,sk=-1,**bd(2.4))),(.74,dict(y=FL+.13,head=(-4,0,-10) if F_ else -5,wy=.13,wt=36 if F_ else -24,sk=2,**bd(-2.4))),(.88,dict(y=FL+.15,head=(-5,0,-12) if F_ else -6,wy=.155,wt=41 if F_ else -28,sk=2,**bd(-3))),(c3,dict(y=FL-.08 if F_ else FL+.09,head=1,wy=.07,wt=14 if F_ else -6,**bd(-.6)))]
    b=[(c3,dict(y=FL-.09 if F_ else FL+.08,head=-2,wy=.06,wt=20 if F_ else -8,**bd(-1))),(REL,dict(y=FL+(-.54 if F_ else .12),cy=-.20 if F_ else 0,head=(1,0,7) if F_ else 2,wy=-.27 if F_ else .24,wt=0 if F_ else 8,**bd(.8))),(1.10,dict(y=FL+(-.57 if F_ else .14),cy=-.22 if F_ else 0,head=(1,0,8) if F_ else 3,wy=-.29 if F_ else .26,wt=-3 if F_ else 11,**bd(1.))),(1.48,dict(y=FL+(-.46 if F_ else .10),cy=-.15 if F_ else 0,head=1,wy=-.21 if F_ else .19,wt=0 if F_ else 7,**bd(.6))),(out,dict(y=FL-.08 if F_ else FL+.02,head=-1,wy=0,wt=6,**bd(-.8)))]
    c=[(out,dict(y=FL-.10 if F_ else FL-.01,head=2,wy=-.02,wt=-5,**bd(.8))),(out+.26,dict(y=FL+.02,head=-1.5,wt=3,**bd(-.6))),(T,{})]
    return T,[(0,A,VIS[A]),(c3,A2,VIS[A2]),(out,A,VIS[A])],play(0,[a,b,c],ex),dict(snap=.90,hit=REL)
# ================= 맞음: 소리가 끊기고 나팔이 처진다 =================
def hit(v):
    if v=='S':a=[(0,{}),(.05,dict(x=-.09,y=FL-.01,head=-13,wpn=-12,wl=-.05,sk=-8,**bd(6,n=-4))),(.15,dict(x=-.14,y=FL-.05,head=8,wpn=-25,wl=-.03,sk=6,**bd(4,n=2))),(.32,dict(x=-.05,y=FL+.02,head=-4,wpn=-5,sk=-3,**bd(-2))),(.62,{})]
    else:
        g=1 if v=='F' else -1;a=[(0,{}),(.05,dict(x=-.05*g,y=FL+.03*g,head=12*g,wy=-.05,wx=-.03*g,wt=-18 if v=='F' else 10,wpn=6*g,sk=-6*g,**bd(4*g,n=3*g))),(.15,dict(x=-.07*g,y=FL-.03,head=-8*g,wy=-.09,wx=.02*g,wt=-24 if v=='F' else 14,wpn=-4*g,sk=5*g,**bd(2*g))),(.32,dict(x=-.03*g,y=FL+.02,head=4*g,wy=.02,wt=6,sk=-3*g,**bd(-1.4*g))),(.62,{})]
    return .62,[(0,v,VIS[v])],play(0,[a]),{}
# ================= 쓰러짐: 숨이 다 빠진다. 떠 있던 몸이 떨어져 주저앉고, 누더기만 남은 듯 나팔 위로 무너진다 =================
def death(v):
    T=2.9;SW=.70;S=v=='S';g=-1 if v=='B' else 1
    if S:a=[(0,{}),(.07,dict(x=-.10,y=FL+.02,head=-14,wpn=-13,wl=-.05,sk=-7,**bd(6,n=-4))),(.26,dict(x=-.13,y=FL+.10,head=10,wpn=-3,sk=5,**bd(4,n=3))),(.44,dict(x=-.10,y=FL+.13,head=-12,wpn=9,sk=-5,**bd(7,n=-3))),(.58,dict(x=-.02,y=FL+.05,head=8,wpn=-10,sk=3,**bd(-5))),(SW,dict(x=.06,y=FL-.16,head=6,wpn=-18,sk=4,**bd(-9)))]
    else:a=[(0,{}),(.07,dict(x=-.05*g,y=FL+.02,head=12*g,wy=-.05,wt=-16 if v=='F' else 10,wpn=6*g,sk=-7*g,**bd(5*g))),(.26,dict(x=-.06*g,y=FL+.10,head=-9*g,wy=.03,wt=14,sk=5*g,**bd(3*g))),(.44,dict(x=-.03*g,y=FL+.12,head=9*g,wy=-.05,wt=-10,sk=-4*g,**bd(-4*g))),(.58,dict(x=.0,y=FL+.04,head=-8*g,wy=-.08,wt=-20 if v=='F' else 10,**bd(2*g))),(SW,dict(x=.03,y=FL-.16,head=-10,wy=-.12,wt=-26 if v=='F' else 14,wpn=-8,**bd(-6)))]
    b=[(SW,dict(x=.0,y=.40,head=5,wpn=-6,sk=6,**bd(4))),(.86,dict(x=.04,y=-.05,head=-8,wpn=-2,sk=-3,**bd(-3))),(1.0,dict(x=.03,y=.0,head=4,wpn=2,sk=1,**bd(1))),(1.28,dict(x=.03,y=-.02,head=0,**bd(0))),
       (1.62,dict(x=.05,y=-.08,head=-6,wpn=18,wl=.0,sk=6,**bd(-8,n=-3))),(1.98,dict(x=.09,y=-.19,head=14,wpn=74,wl=.04,wy=-.17,gL=-.22,gR=-.03,sk=16,**bd(-17,n=5))),(2.08,dict(x=.09,y=-.175,head=18,wpn=71,wl=.04,wy=-.16,gL=-.22,gR=-.03,sk=15,**bd(-16,n=6))),(2.4,dict(x=.10,y=-.215,head=12,wpn=80,wl=.05,wy=-.19,gL=-.26,gR=-.04,sk=19,**bd(-19,n=5))),(T,dict(x=.10,y=-.22,head=11,wpn=81,wl=.05,wy=-.19,gL=-.26,gR=-.04,sk=19.4,**bd(-19.4,n=5)))]
    b[0]=(SW,tie(v,a[-1][1],'SD',b[0][1]))
    return T,[(0,v,VIS[v]),(SW,'SD',VIS['SD'])],play(0,[a,b]),{}
def all_clips(K):
    out={};meta={};KK[0]=K
    def bake(K,*a,**k):K.comp=True;o=bake_(K,*a,**k);K.comp=False;return o
    for v in [x for x in 'SFB' if x in K.C.pt]:
        for n,(dur,fn,m) in dict(idle=(TI,idle(v),{}),walk=(TW,glide(v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n,g in dict(atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():
            dur,segs,fn,m=g(v);GAP.clear();c,x=bake(K,dur,segs,fn,lag=False);out[n+v]=c;meta[n+v]=dict(**m,**x)
            q=max(GAP)
            if q[0]>.02:print(n+v,'손과 나팔 사이 가장 먼 틈',round(q[0],3),*q[1:])
            if 'hit' in m:
                i=max(j for j,g_ in enumerate(segs) if m['hit']>=g_[0]);_,_,W,P=K.solve(segs[i][1],fn(m['hit'],i));q=P['wpn']+W['wpn']@(K.R.T['wpn']-K.R.J['wpn']) if v=='S' else P['wpn'];print(n+v,'닿는 순간 나팔 아가리 가운데 (앞/가로, 높이)',np.round(q[:2],2))
    return out,meta
