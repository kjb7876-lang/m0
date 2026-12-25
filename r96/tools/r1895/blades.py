"""어깨와 허리에서 칼날 넷이 X 자로 뻗은, 다리 없이 떠다니는 보스의 동작 스물한 가지. 칼날은 시곗바늘처럼 뿌리의 구슬을 축으로 통째로 돈다.
 열쇠마다 A(왼쪽 위) B(오른쪽 위) C(왼쪽 아래) D(오른쪽 아래)가 화면에서 가리킬 방향(도, 0 오른쪽 90 위)을 적는다. 몸이 기운 만큼은 여기서 빼 준다."""
from mo81 import *
HIT=.86;REL=.98
ARM=dict(A='armA',B='armB',C='armC',D='armD')
def blades(o={}):
    def mo(B,C,K,slots):
        M=Mo(B,C,K,slots);k_=B.m.H/1.86;vs=M.vis;TI=o.get('TI',5.6);TG=o.get('TG',2.0);VW=o.get('VW',1.1)*k_
        R0={}
        for v in B.V:
            b=B.bones(v);R0[v]={q:deg(math.atan2(b[n][0][1]-b[n][1][1],b[n][1][0]-b[n][0][0])) for q,n in ARM.items()}
        par={q:B.o('XB',{})[n] for q,n in ARM.items()}
        def lean(e,q):return sum(float(np.ravel(e.get(n,0.))[0]) for n in (('hips','spine','chest') if par[q]=='chest' else ('hips','spine') if par[q]=='spine' else ('hips',)))
        SW=o.get('SWAP',(.785,1.24));RL=o.get('RESTLEAN',{})   # 공격 원화(보기+'A')로 바꿔 끼우는 때와 되돌리는 때. RESTLEAN {원화: 그 그림이 이미 기운 각도}
        def swap(v,K9,out=None,up=0.):
            """내려치는 동안만 몸을 던진 공격 원화로 바꾼다. 열쇠의 기울기는 선 자세 기준으로 적혀 있으니, 그 그림이 이미 기운 만큼 뺀다. up: 그림이 낮게 그려진 만큼 되올릴 높이(m)"""
            A_=v+'A'
            if A_ not in B.V:return [(0,v)],K9
            t0,t1=SW[0],out or SW[1];R=[];rl=RL.get(A_,0.)
            for t,w,e in K9:
                k=0. if t<t0-.031 else .45 if t<t0 else .60 if t<t0+.02 else 1. if t<t1-1e-6 else .45 if t<t1+.02 else 0.
                e=dict(e)
                if k:e['hips']=e.get('hips',0.)-rl*k;e['y']=e.get('y',0.)+up*k;e['dir']={n:(g+rl*k,m) for n,(g,m) in e['dir'].items()}
                R.append((t,{v:1-k,A_:k} if 0<k<1 else {A_:1} if k else {v:1},e))
            return [(0,v),(t0,A_),(t1,v)],R
        def key(v,t,a={},**e):
            """a {A..D: 화면에서 가리킬 방향, 또는 (방향, 더 돌릴 바퀴)}. 적지 않은 칼날은 선 자세의 방향"""
            d={}
            for q,n in ARM.items():
                g=a.get(q,R0[v][q]);g,m=g if np.ndim(g) else (g,0);d[n]=(g-lean(e,q),m)
            return (t,{v:1},dict(e,dir=d))
        def loose(v,w,e):
            """되풀이 동작용: 선 자세에서 더 돌릴 각도 w {A..D}(화면 기준)"""
            c=dict(e)
            for q,n in ARM.items():c[n]=w.get(q,0.)-lean(e,q)
            return c
        def L_(v,f):return lambda t,i:M.legs(v,f(t))
        def tick(t,T,n):
            """초침: T 초를 n 번에 나눠 딸깍 넘어가고 떨다가 멎는다. 지난 걸음 수(처음과 끝이 이어지게 앞뒤로 오간다)"""
            u=t/T*n;i=math.floor(u);f=(u-i)*T/n;st=[0,1,2,1][i%4];nx=[0,1,2,1][(i+1)%4];k=smooth(f/.10);ring=math.exp(-7.5*max(0.,f-.06))*S_(34*max(0.,f-.06))*.42*(1 if f>.06 else 0);return st+(nx-st)*(k+ring)
        def idle(v):
            def f(t):
                a=PI2*t/TI;b=2*a;k=tick(t,TI,4)-1.;e=dict(y=.034*S_(b-.6)*k_,x=.012*S_(a),hips=1.3*S_(a-.4),spine=.8*S_(b-.9),head=1.6*S_(a-1.4))
                return loose(v,dict(A=-3.6*k+1.6*S_(b-1.7),B=-3.6*k-1.6*S_(b-1.7),C=-2.6*k-1.4*S_(b-2.3),D=-2.6*k+1.4*S_(b-2.3)),e)
            return TI,[(0,v,vs(v))],L_(v,f),{}
        def walk(v):
            S=v=='S';w0=o.get('GLIDE',{}).get(v,dict(A=10.,B=20.,C=-8.,D=-26.) if S else dict(A=-6.,B=6.,C=8.,D=-8.))
            def f(t):
                a=PI2*t/TG;b=2*a;fl=S_(b-1.2)
                if S:e=dict(y=(.050+.034*S_(b))*k_,x=.05+.018*S_(b-.8),hips=-o.get('leanw',11.)+2.6*S_(b-.9),spine=-2.+1.2*S_(b-1.4),head=5.-1.6*S_(b-1.8));w=dict(A=w0['A']+5.5*fl,B=w0['B']-5.5*fl,C=w0['C']-4.5*S_(b-1.9),D=w0['D']+4.5*S_(b-1.9))
                else:e=dict(y=(.045+.034*S_(b-.5))*k_,x=.05*S_(a),hips=-6.*S_(a-.35),head=2.4*S_(a-1.2));w=dict(A=w0['A']+4.5*fl-5*S_(a-.9),B=w0['B']-4.5*fl-5*S_(a-.9),C=w0['C']-4*S_(b-1.9)-4*S_(a-1.2),D=w0['D']+4*S_(b-1.9)-4*S_(a-1.2))
                return loose(v,w,e)
            return TG,[(0,v,vs(v))],L_(v,f),dict(speed=round(VW,3),bend={})
        def shake(t0,t1,k=1.,**am):
            am={'hips':.5,**am}
            def x(t,v):e=k*smooth((t-t0)/.12)*(1-smooth((t-t1)/.05));return {n:np.array([a*e*S_(t*(74-5*i)+i*1.3)]) for i,(n,a) in enumerate(am.items())}
            return x
        def both(*F):
            def x(t,v):
                c={}
                for f in F:c=add(c,f(t,v))
                return c
            return x
        def atk1(v):
            """초침 내려베기: 앞 칼날 하나를 열두 시 너머로 치켜들고 버티다가 영웅을 지나 끝까지 내리긋는다. 아래 칼날은 길을 비켜 준다"""
            T=1.80;P=lambda t,a={},**e:key(v,t,a,**e)
            if v=='S':
                K9=[P(0),P(.10,dict(B=34,A=143),y=-.045,hips=-4,head=-3),P(.27,dict(B=74,A=158,D=-54,C=212),y=.03,x=-.03,hips=6,chest=2),P(.44,dict(B=92,A=171,D=-70,C=219),y=.085,x=-.08,hips=13,chest=4,head=-5),P(.60,dict(B=98,A=175,D=-74,C=221),y=.10,x=-.10,hips=15,chest=5,head=-6),P(.71,dict(B=101,A=177,D=-76,C=222),y=.105,x=-.11,hips=16,chest=5,head=-6),
                    P(.755,dict(B=90,A=172,D=-78,C=220),y=.09,x=-.04,hips=9,chest=3,head=-3),P(.80,dict(B=50,A=156,D=-80,C=212),y=.03,x=.14,hips=-4,chest=-2),P(HIT,dict(B=-10,A=136,D=-82,C=202),y=-.035,x=.30,hips=-14,spine=-3,chest=-4,head=8),P(.93,dict(B=-33,A=126,D=-84,C=198),y=-.05,x=.33,hips=-17,spine=-3,chest=-5,head=10),P(1.02,dict(B=-26,A=130,D=-82,C=201),y=-.035,x=.32,hips=-14,spine=-3,chest=-4,head=9),P(1.14,dict(B=-30,A=128,D=-82,C=200),y=-.04,x=.31,hips=-14,spine=-3,chest=-4,head=8),
                    P(1.34,dict(B=2,A=138,D=-62,C=205),y=.0,x=.16,hips=-5,chest=-1,head=3),P(1.56,dict(B=46,A=150,D=-35,C=209),y=.025,x=.03,hips=3,chest=1),P(T)]
            elif v=='F':   # 보는 쪽으로 내리긋는다: 칼날 끝이 화면 아래의 영웅에게 닿는다
                K9=[P(0),P(.10,dict(B=28),y=-.045,hips=2),P(.27,dict(B=66,A=156,D=-26,C=208),y=.04,hips=-4),P(.44,dict(B=100,A=166,D=-18,C=202),y=.09,hips=-8,head=4),P(.60,dict(B=110,A=170,D=-15,C=200),y=.105,hips=-9,head=5),P(.71,dict(B=114,A=172,D=-14,C=199),y=.11,hips=-10,head=5),
                    P(.755,dict(B=94,A=168,D=-15,C=200),y=.09,hips=-6,head=3),P(.80,dict(B=28,A=158,D=-20,C=205),y=.02,hips=1),P(HIT,dict(B=-72,A=140,D=-14,C=218),y=-.10,x=-.03,hips=7,spine=2,head=-3),P(.93,dict(B=-104,A=134,D=-10,C=222),y=-.125,x=-.04,hips=9,spine=3,head=-4),P(1.02,dict(B=-96,A=137,D=-12,C=220),y=-.10,x=-.04,hips=8,spine=2,head=-3),P(1.14,dict(B=-100,A=136,D=-12,C=220),y=-.11,x=-.04,hips=8,spine=2,head=-3),
                    P(1.34,dict(B=-52,A=143,D=-24,C=216),y=-.03,x=-.02,hips=3),P(1.56,dict(B=24,A=148,D=-31,C=214),y=.025,hips=-2),P(T)]
            else:   # 등을 보일 때는 저쪽(화면 위)으로 올려 긋는다
                K9=[P(0),P(.10,dict(B=30),y=.02,hips=-2),P(.27,dict(B=2,A=152,D=-44,C=208),y=-.02,hips=-5),P(.44,dict(B=-34,A=160,D=-62,C=204),y=-.05,hips=-9,head=-3),P(.60,dict(B=-46,A=163,D=-68,C=202),y=-.055,hips=-10,head=-4),P(.71,dict(B=-50,A=165,D=-70,C=201),y=-.055,hips=-11,head=-4),
                    P(.755,dict(B=-36,A=160,D=-66,C=203),y=-.03,hips=-6),P(.80,dict(B=20,A=148,D=-56,C=208),y=.05,hips=2),P(HIT,dict(B=88,A=128,D=-44,C=220),y=.13,x=-.02,hips=9,spine=2,head=4),P(.93,dict(B=112,A=122,D=-40,C=224),y=.15,x=-.03,hips=11,spine=2,head=5),P(1.02,dict(B=104,A=126,D=-42,C=222),y=.13,x=-.03,hips=9,spine=2,head=4),P(1.14,dict(B=107,A=125,D=-42,C=222),y=.13,x=-.03,hips=9,spine=2,head=4),
                    P(1.34,dict(B=78,A=136,D=-38,C=218),y=.06,x=-.01,hips=4),P(1.56,dict(B=38,A=145,D=-34,C=213),y=.0,hips=-2),P(T)]
            sg,K9=swap(v,K9,o.get('OUT1'),o.get('UP1',{}).get(v,0.));s2,f=M.play(sg,K9,both(shake(.46,.72,1.,armB=1.6,armA=1.1),shake(.90,1.08,1.2,armB=1.2)));return T,s2,f,dict(snap=.72,hit=HIT)
        def atk2(v):
            """시곗바늘 가위: 위아래 칼날을 크게 벌렸다가 온몸으로 뛰어들며 영웅을 사이에 두고 맞물린다"""
            T=2.05;P=lambda t,a={},**e:key(v,t,a,**e)
            if v=='S':
                K9=[P(0),P(.10,dict(B=30,D=-26),y=-.05,x=.02,hips=-4),P(.28,dict(B=72,D=-70,A=160,C=200),y=.02,x=-.05,hips=6),P(.46,dict(B=90,D=-98,A=174,C=188),y=.05,x=-.14,hips=13,spine=2,head=-6),P(.60,dict(B=95,D=-105,A=178,C=184),y=.055,x=-.17,hips=15,spine=3,head=-7),P(.71,dict(B=97,D=-108,A=180,C=182),y=.055,x=-.19,hips=16,spine=3,head=-7),
                    P(.755,dict(B=86,D=-94,A=176,C=186),y=.04,x=-.06,hips=8,head=-3),P(.80,dict(B=52,D=-52,A=168,C=194),y=.0,x=.20,hips=-5,head=3),P(HIT,dict(B=8,D=-12,A=162,C=200),y=-.03,x=.42,hips=-12,spine=-2,head=8),P(.93,dict(B=-5,D=1,A=158,C=203),y=-.035,x=.46,hips=-14,spine=-2,head=9),P(1.02,dict(B=6,D=-10,A=161,C=201),y=-.02,x=.44,hips=-11,spine=-2,head=8),P(1.16,dict(B=3,D=-7,A=160,C=202),y=-.025,x=.43,hips=-11,spine=-2,head=8),
                    P(1.42,dict(B=26,D=-28,A=156,C=205),y=.0,x=.22,hips=-4,head=3),P(1.70,dict(B=46,D=-41,A=149,C=208),y=.025,x=.04,hips=3),P(T)]
            elif v=='F':   # 두 윗날이 머리 위에서 엇갈렸다가 양옆으로 크게 돌아 아래에서 맞물린다
                K9=[P(0),P(.10,dict(A=154,B=30),y=-.05),P(.28,dict(A=120,B=62,C=204,D=-24),y=.05),P(.46,dict(A=88,B=92,C=192,D=-12),y=.12,head=-3),P(.60,dict(A=80,B=100,C=187,D=-7),y=.14,head=-4),P(.71,dict(A=77,B=103,C=185,D=-5),y=.145,head=-4),
                    P(.755,dict(A=94,B=86,C=187,D=-7),y=.12),P(.80,dict(A=162,B=18,C=194,D=-14),y=.03),P(HIT,dict(A=250,B=-70,C=204,D=-24),y=-.12,head=4),P(.93,dict(A=278,B=-98,C=208,D=-28),y=-.15,head=5),P(1.02,dict(A=268,B=-88,C=206,D=-26),y=-.12,head=4),P(1.16,dict(A=271,B=-91,C=206,D=-26),y=-.13,head=4),
                    P(1.42,dict(A=226,B=-46,C=210,D=-30),y=-.04),P(1.70,dict(A=164,B=20,C=213,D=-33),y=.025),P(T)]
            else:
                K9=[P(0),P(.10,dict(A=152,B=28),y=.02),P(.28,dict(A=182,B=-2,C=226,D=-46),y=-.03),P(.46,dict(A=212,B=-32,C=240,D=-60),y=-.06,head=3),P(.60,dict(A=220,B=-40,C=245,D=-65),y=-.065,head=3),P(.71,dict(A=223,B=-43,C=247,D=-67),y=-.065,head=3),
                    P(.755,dict(A=210,B=-30,C=242,D=-62),y=-.03),P(.80,dict(A=160,B=20,C=228,D=-48),y=.07),P(HIT,dict(A=102,B=78,C=212,D=-32),y=.17,head=-3),P(.93,dict(A=84,B=96,C=207,D=-27),y=.19,head=-4),P(1.02,dict(A=94,B=86,C=210,D=-30),y=.17,head=-3),P(1.16,dict(A=91,B=89,C=209,D=-29),y=.17,head=-3),
                    P(1.42,dict(A=118,B=62,C=211,D=-31),y=.08),P(1.70,dict(A=140,B=40,C=213,D=-34),y=.0),P(T)]
            sg,K9=swap(v,K9,o.get('OUT2',1.42),o.get('UP2',{}).get(v,0.));s2,f=M.play(sg,K9,both(shake(.46,.72,1.3,armA=1.4,armB=1.6,armC=1.3,armD=1.5),shake(.90,1.10,1.5,armB=1.2,armD=1.2)));return T,s2,f,dict(snap=.72,hit=HIT)
        def cast(v):
            """멈춘 초침: 떠오르며 칼날 넷이 거꾸로 한 눈금씩 딸깍딸깍 감기다가, 단숨에 되돌아 열두·세·여섯·아홉 시에 못 박힌 듯 멎는다"""
            T=2.30;P=lambda t,a={},**e:key(v,t,a,**e);r=R0[v];h=o.get('rise',.30);st=o.get('step',17.);G=lambda n:{q:r[q]+st*n for q in 'ABCD'}   # 반시계로 n 눈금
            X={q:90.*round((r[q]-(20 if q in 'BD' else -20) if False else r[q]-45)/90.) for q in 'ABCD'};X=dict(A=90.,B=0.,C=180.,D=-90.)
            K9=[P(0),P(.12,G(-.35),y=-.05)]
            for i,t in enumerate((.20,.36,.52,.68)):   # 딸깍 네 번
                y=h*(i+.4)/4.;K9+=[P(t,G(i),y=y),P(t+.05,G(i+1.25),y=y+h*.10,hips=1.5),P(t+.09,G(i+.92),y=y+h*.16)]
            K9+=[P(.82,G(4.),y=h*1.02,hips=2),P(.90,G(4.35),y=h*1.06,hips=2.5),
                P(REL,{q:X[q]-7 for q in X},y=h*.55,hips=-2.),P(1.02,{q:X[q]+4 for q in X},y=h*.50),P(1.06,{q:X[q]-1.5 for q in X},y=h*.52),P(1.10,X,y=h*.52),P(1.44,X,y=h*.50),
                P(1.60,{q:X[q]+(r[q]-X[q]+180)%360*.25-45*0 if False else X[q]+((r[q]-X[q]+180)%360-180)*.35 for q in X},y=h*.36),P(1.86,{q:X[q]+((r[q]-X[q]+180)%360-180)*1.08 for q in X},y=h*.10),P(T)]
            s2,f=M.play([(0,v)],K9,shake(.99,1.12,1.6,armA=1.,armB=1.,armC=1.,armD=1.));return T,s2,f,dict(snap=.90,hit=REL)
        def hit(v):
            """맞으면 몸이 확 밀리고 칼날 넷의 힘이 한순간 빠져 축 처졌다가 튕겨 돌아온다(치켜드는 준비 자세와 반대 모양)"""
            P=lambda t,a={},**e:key(v,t,a,**e);hk=o.get('HITK',1.);S=v=='S';d=1. if S else -.35;r=R0[v];Z=lambda k:dict(A=r['A']+34*k,B=r['B']-40*k,C=r['C']+24*k,D=r['D']-30*k);q=hk if S else .62*hk
            K9=[P(0),P(.05,Z(.62),x=-.09*d*hk,y=-.02,hips=15*q,spine=4*q,head=10*q),P(.15,Z(1.),x=-.16*d*hk,y=-.07,hips=13*q,spine=3*q,head=-6*q),P(.31,Z(-.22),x=-.06*d*hk,y=-.01,hips=-5*q,head=-4*q),P(.47,Z(.10),x=-.01*d,y=.015,hips=2*q,head=2*q),P(.62)]
            s2,f=M.play([(0,v)],K9,shake(.02,.16,1.4,armA=1.4,armB=1.4,armC=1.2,armD=1.2));return .62,s2,f,{}
        def low(v,c):
            """몸과 칼날의 가장 낮은 자리(매달린 등불은 바닥에 눕는다고 보고 뺀다)"""
            Lq,Lp,W,P=K.solve(v,M.legs(v,c));X,w=M.verts(v);Y=[]
            for i,x in enumerate(w):
                if all(b in W for b in x):Y.append(sum(k*(P[b][1]+(W[b]@(X[i]-K.R.J[b]))[1]) for b,k in x.items()))
            return float(np.percentile(np.array(Y),1.2))
        def death(v):
            """시계가 멎는다: 떨며 떠올랐다가 칼날이 하나씩 힘을 잃고 여섯 시로 떨어지고, 몸이 뚝 내려앉아 옆으로 무너진다"""
            T=3.0;P=lambda t,a={},**e:key(v,t,a,**e);r=R0[v];S=v=='S';g=o.get('fall',{}).get(v,-1.);dn=dict(A=262.,B=-80.,C=258.,D=-78.);end=o.get('END',{}).get(v,dict(A=176.,B=-3.,C=186.,D=-8.));ro=o.get('roll',78.)*g
            def ground(a,dy=0.,**e):   # 그 자세의 가장 낮은 곳이 땅에 닿게
                c=loose(v,{q:((a.get(q,r[q])-r[q]+180)%360-180) for q in 'ABCD'},{k:x for k,x in e.items() if k not in('x','y')});return dict(e,y=-low(v,{k:np.atleast_1d(np.asarray(x,float)) for k,x in c.items()})+dy)
            mix=lambda k,a,b:{q:a[q]+((b[q]-a[q]+180)%360-180)*k for q in 'ABCD'}
            up=dict(A=r['A']-16,B=r['B']+18,C=r['C']-10,D=r['D']+12);d1=dict(up,B=-74.);d2=dict(up,B=-86.,A=254.);s0=ground(dn,hips=0.)
            K9=[P(0),P(.07,mix(.5,r,up),x=-.05,y=.05,hips=9),P(.24,up,x=-.07,y=.13,hips=11,head=8),P(.40,mix(.9,r,up),x=-.05,y=.13,hips=7,head=4),
                P(.54,d1,x=-.03,y=.09,hips=1,head=-4),P(.62,dict(d1,B=-92.),x=-.02,y=.06,hips=-2),P(.74,d2,y=.02,hips=3,head=-6),P(.82,dict(d2,A=268.),y=-.02,hips=4),
                P(.96,dn,**ground(dn,.0,hips=1.,head=-10)),P(1.05,mix(-.05,dn,up),**ground(dn,.035,hips=2.,head=-8)),P(1.16,dn,**ground(dn,0.,hips=2.,head=-12))]
            for t,k,b in ((1.42,.30,0.),(1.60,.80,0.),(1.70,1.05,0.),(1.84,.95,.018),(1.98,1.,0.)):
                a=mix(min(1.,k),dn,end);K9.append(P(t,a,**ground(a,b,x=o.get('slide',.42)*(-g)*min(1.,k)*k_,hips=ro*k,head=-12+6*k)))
            K9.append((T,K9[-1][1],K9[-1][2]));s2,f=M.play([(0,v)],K9,shake(.08,.44,1.7,armA=1.5,armB=1.5,armC=1.5,armD=1.5));return T,s2,f,dict(bend={})
        return run(M,K,dict(idle=idle,walk=walk,atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death))
    return mo
