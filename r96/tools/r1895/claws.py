"""종 모양 소매에서 나온 두 손톱과 어깨 뒤에서 도는 시계 바퀴 둘을 지닌, 다리 없이 떠다니는 보스의 동작 스물한 가지.
 열쇠마다 두 팔(R 화면 왼쪽, L 화면 오른쪽. 뒷모습은 반대)이 화면에서 가리킬 방향 (위팔, 아래팔[, 손])을 도로 적는다(0 오른쪽, 90 위). 몸이 기운 만큼은 여기서 빼 준다. G·H 는 바퀴를 더 돌릴 각도."""
from mo81 import *
HIT=.86;REL=.98
def claws(o={}):
    def mo(B,C,K,slots):
        M=Mo(B,C,K,slots);k_=B.m.H/1.86;vs=M.vis;TI=o.get('TI',5.2);TG=o.get('TG',2.0);VW=o.get('VW',1.1)*k_
        AR={'R':('armR','foreR','handR'),'L':('armL','foreL','handL')};R0={}
        for v in B.V:
            b=B.bones(v);R0[v]={n:deg(math.atan2(b[n][0][1]-b[n][1][1],b[n][1][0]-b[n][0][0])) for x in 'RL' for n in AR[x] if n in b}
        lean=lambda e:sum(float(np.ravel(e.get(n,0.))[0]) for n in('hips','spine','chest'))
        SW=o.get('SWAP',(.785,1.24));RL=o.get('RESTLEAN',{})
        # 화면 왼쪽 팔이 어느 쪽 뼈인가: 옆·앞은 R, 뒤는 L
        def key(v,t,P=None,Q=None,G=0.,H=0.,**e):
            """P 화면 왼쪽 팔, Q 화면 오른쪽 팔: (위팔, 아래팔[, 손]) 방향. 안 적으면 선 자세"""
            d={};g=lean(e);a,b=('R','L') if v[0]!='B' else ('L','R')
            for x,q in ((a,P),(b,Q)):
                n=AR[x];r=[R0[v][i] for i in n];q=r if q is None else list(q)+([q[1]+wrap9(r[2]-r[1])] if len(q)<3 else [])
                for i,w in zip(n,q):d[i]=(w-g,0)
            return (t,{v:1},dict(e,dir=d,armG=G if v[0]!='B' else H,armH=H if v[0]!='B' else G))
        wrap9=lambda x:(x+180)%360-180
        def swap(v,K9,out=None,up=0.):
            """내려치는 동안만 몸을 던진 공격 원화로 바꾼다. 열쇠의 기울기는 선 자세 기준이니 그 그림이 이미 기운 만큼 뺀다"""
            A_=v+'A'
            if A_ not in B.V:return [(0,v)],K9
            t0,t1=SW[0],out or SW[1];R=[];rl=RL.get(A_,0.)
            for t,w,e in K9:
                k=0. if t<t0-.031 else .45 if t<t0 else .60 if t<t0+.02 else 1. if t<t1-1e-6 else .45 if t<t1+.02 else 0.
                e=dict(e)
                if k:e['hips']=e.get('hips',0.)-rl*k;e['y']=e.get('y',0.)+up*k;e['dir']={n:(g+rl*k,m) for n,(g,m) in e['dir'].items()}
                R.append((t,{v:1-k,A_:k} if 0<k<1 else {A_:1} if k else {v:1},e))
            return [(0,v),(t0,A_),(t1,v)],R
        def loose(v,w,e):
            """되풀이 동작용: 선 자세에서 더 돌릴 각도 w {뼈: 도}(화면 기준. 아래팔·손은 위팔에 견줘 더 도는 몫)"""
            c=dict(e);g=lean(e)
            for x in 'RL':
                a,f,h=AR[x];c[a]=w.get(a,0.)-g*.85;c[f]=w.get(f,0.);c[h]=w.get(h,0.)
            for n in('armG','armH'):c[n]=w.get(n,0.)
            return c
        def L_(v,f):return lambda t,i:M.legs(v,f(t))
        def tick(t,T,n):
            """초침: T 초를 n 번에 나눠 딸깍 넘어가고 떨다가 멎는다(처음과 끝이 이어지게 앞뒤로 오간다)"""
            u=t/T*n;i=math.floor(u);f=(u-i)*T/n;st=[0,1,2,1][i%4];nx=[0,1,2,1][(i+1)%4];k=smooth(f/.10);ring=math.exp(-7.5*max(0.,f-.06))*S_(34*max(0.,f-.06))*.42*(1 if f>.06 else 0);return st+(nx-st)*(k+ring)
        sd=lambda v:1. if v[0]!='B' else -1.   # 뒷모습은 R 이 화면 오른쪽: 벌리는 쪽의 부호가 반대
        def idle(v):
            def f(t):
                a=PI2*t/TI;b=2*a;k=tick(t,TI,4)-1.;s=sd(v);e=dict(y=.034*S_(b-.6)*k_,x=.012*S_(a),hips=1.2*S_(a-.4),spine=.9*S_(b-.9),head=1.8*S_(a-1.4))
                return loose(v,dict(armG=-11.*k,armH=11.*k,armR=-s*(2.4+2.6*S_(b-1.5)),foreR=-s*(3.+3.8*S_(b-2.2)),handR=-s*4.*S_(b-2.9),armL=s*(2.4+2.6*S_(b-1.7)),foreL=s*(3.+3.8*S_(b-2.4)),handL=s*4.*S_(b-3.1)),e)
            return TI,[(0,v,vs(v))],L_(v,f),{}
        def walk(v):
            S=v=='S'
            def f(t):
                a=PI2*t/TG;b=2*a;s=sd(v);w=16.*S_(b-.9)
                if S:e=dict(y=(.050+.034*S_(b))*k_,x=.05+.018*S_(b-.8),hips=-o.get('leanw',10.)+2.4*S_(b-.9),spine=-2.+1.2*S_(b-1.4),head=5.-1.6*S_(b-1.8));u=dict(armR=-14.+5.*S_(b-1.2),foreR=-10.+6.*S_(b-1.9),handR=5.*S_(b-2.6),armL=-10.+5.*S_(b-1.4),foreL=-10.+6.*S_(b-2.1),handL=5.*S_(b-2.8))
                else:e=dict(y=(.045+.034*S_(b-.5))*k_,x=.05*S_(a),hips=-5.*S_(a-.35),head=2.4*S_(a-1.2));u=dict(armR=-s*(6.+5.*S_(b-1.2)),foreR=-s*(4.+6.*S_(b-1.9)),handR=-s*5.*S_(b-2.6),armL=s*(6.+5.*S_(b-1.2)),foreL=s*(4.+6.*S_(b-1.9)),handL=s*5.*S_(b-2.6))
                return loose(v,dict(u,armG=w,armH=-w),e)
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
            """초침 할퀴기: 한 손을 머리 위로 젖혀 들고 버티다가 온몸으로 뛰어들며 영웅을 지나 끝까지 할퀸다. 다른 손은 뒤로 뿌린다"""
            T=1.80;P=lambda t,p=None,q=None,**e:key(v,t,p,q,**e)
            if v=='S':
                K9=[P(0),P(.10,(238,216),(-58,-8),y=-.045,hips=-4,head=-3,G=8,H=-8),P(.27,(226,196),(6,60),y=.03,x=-.03,hips=7,chest=2,G=30,H=-26),P(.44,(216,186),(48,104),y=.08,x=-.09,hips=13,chest=4,head=-5,G=56,H=-48),P(.60,(212,182),(58,118),y=.09,x=-.11,hips=15,chest=5,head=-6,G=66,H=-56),P(.71,(210,180),(61,122),y=.095,x=-.12,hips=16,chest=5,head=-6,G=70,H=-60),
                    P(.755,(214,186),(56,100,84),y=.08,x=-.02,hips=8,chest=3,head=-3,G=62,H=-52),P(.80,(222,200),(26,48,40),y=.03,x=.18,hips=-6,chest=-2,G=30,H=-20),P(HIT,(231,220),(-36,-6,-14),y=-.05,x=.38,hips=-16,spine=-2,chest=-3,head=8,G=-24,H=30),P(.93,(235,226),(-52,-28,-40),y=-.07,x=.43,hips=-19,spine=-3,chest=-4,head=10,G=-44,H=48),P(1.02,(233,223),(-48,-22,-32),y=-.055,x=.42,hips=-17,spine=-3,chest=-3,head=9,G=-36,H=40),P(1.14,(234,224),(-50,-24,-34),y=-.06,x=.41,hips=-17,spine=-3,chest=-3,head=8,G=-38,H=42),
                    P(1.34,(236,222),(-58,-22,-20),y=.0,x=.24,hips=-7,chest=-1,head=3,G=-22,H=24),P(1.56,(240,224),(-66,-22,-10),y=.025,x=.06,hips=2,chest=1,G=-6,H=6),P(T)]
            elif v=='F':
                K9=[P(0),P(.10,(240,214),(-60,-30),y=-.045,hips=2,G=8,H=-8),P(.27,(228,204),(10,62),y=.04,hips=5,G=30,H=-26),P(.44,(218,200),(50,104),y=.09,hips=9,head=-4,G=56,H=-48),P(.60,(214,198),(60,118),y=.105,hips=11,head=-5,G=66,H=-56),P(.71,(213,197),(63,122),y=.11,hips=12,head=-5,G=70,H=-60),
                    P(.755,(216,200),(52,98,92),y=.09,hips=7,head=-3,G=62,H=-52),P(.80,(224,206),(-2,30,24),y=.02,hips=0,G=30,H=-20),P(HIT,(236,214),(-74,-98,-112),y=-.11,x=-.03,hips=-7,spine=-2,head=3,G=-24,H=30),P(.93,(240,218),(-88,-124,-142),y=-.14,x=-.05,hips=-10,spine=-3,head=4,G=-44,H=48),P(1.02,(238,217),(-84,-117,-134),y=-.115,x=-.05,hips=-9,spine=-2,head=3,G=-36,H=40),P(1.14,(239,217),(-85,-119,-136),y=-.12,x=-.05,hips=-9,spine=-2,head=3,G=-38,H=42),
                    P(1.34,(242,218),(-78,-92,-98),y=-.03,x=-.02,hips=-4,G=-22,H=24),P(1.56,(246,222),(-68,-56,-48),y=.025,hips=1,G=-6,H=6),P(T)]
            else:   # 등을 보일 때는 화면 오른쪽 손을 카메라 쪽으로 젖혀 들었다가 저쪽으로 내리긋는다
                K9=[P(0),P(.10,(250,222),(-64,-34),y=.02,hips=-2,G=8,H=-8),P(.27,(236,208),(16,58),y=-.02,hips=-5,G=-22,H=22),P(.44,(226,200),(46,92),y=-.05,hips=-9,head=-3,G=-42,H=42),P(.60,(222,197),(54,103),y=-.055,hips=-10,head=-4,G=-50,H=50),P(.71,(221,196),(56,106),y=-.055,hips=-11,head=-4,G=-54,H=54),
                    P(.755,(222,198),(50,88,82),y=-.03,hips=-6,G=-44,H=44),P(.80,(224,204),(6,22,14),y=.06,hips=2,G=-6,H=6),P(HIT,(226,212),(-52,-34,-28),y=.16,x=-.02,hips=9,spine=2,head=4,G=48,H=-48),P(.93,(228,216),(-66,-48,-40),y=.19,x=-.03,hips=11,spine=2,head=5,G=70,H=-70),P(1.02,(227,215),(-62,-44,-36),y=.17,x=-.03,hips=9,spine=2,head=4,G=62,H=-62),P(1.14,(227,215),(-63,-45,-37),y=.17,x=-.03,hips=9,spine=2,head=4,G=64,H=-64),
                    P(1.34,(234,216),(-66,-44,-34),y=.08,x=-.01,hips=4,G=34,H=-34),P(1.56,(242,220),(-70,-44,-32),y=.0,hips=-2,G=8,H=-8),P(T)]
            sg,K9=swap(v,K9,o.get('OUT1'),o.get('UP1',{}).get(v,0.));sL=dict(S='L',F='L',B='R')[v];s2,f=M.play(sg,K9,both(shake(.46,.72,1.,**{'fore'+sL:1.8,'hand'+sL:2.}),shake(.90,1.08,1.2,**{'fore'+sL:1.2})));return T,s2,f,dict(snap=.72,hit=HIT)
        def atk2(v):
            """두 손 태엽 내려찍기: 바퀴를 거꾸로 감으며 두 손을 머리 위로 치켜들었다가, 감긴 바퀴가 한꺼번에 풀리며 두 손톱을 내리꽂는다"""
            T=2.05;P=lambda t,p=None,q=None,**e:key(v,t,p,q,**e)
            if v=='S':
                K9=[P(0),P(.10,(246,232),(-64,-24),y=-.05,x=.02,hips=-4,G=10,H=-10),P(.28,(176,138),(20,70),y=.03,x=-.04,hips=6,G=48,H=-42),P(.46,(134,100),(62,98),y=.10,x=-.12,hips=12,spine=2,head=-6,G=96,H=-84),P(.60,(124,90),(72,104),y=.12,x=-.15,hips=14,spine=3,head=-7,G=116,H=-104),P(.71,(121,87),(75,106),y=.125,x=-.16,hips=15,spine=3,head=-7,G=126,H=-114),
                    P(.755,(112,76,66),(66,84,72),y=.10,x=-.04,hips=8,head=-3,G=96,H=-80),P(.80,(66,36,24),(26,34,24),y=.02,x=.20,hips=-6,head=3,G=0,H=16),P(HIT,(-26,-38,-56),(-36,-10,-22),y=-.10,x=.42,hips=-18,spine=-3,head=8,G=-140,H=140),P(.93,(-42,-54,-74),(-50,-28,-44),y=-.13,x=.46,hips=-22,spine=-4,head=10,G=-250,H=244),P(1.02,(-36,-48,-66),(-45,-22,-36),y=-.105,x=.45,hips=-19,spine=-3,head=9,G=-322,H=318),P(1.16,(-38,-50,-69),(-47,-24,-38),y=-.11,x=.44,hips=-19,spine=-3,head=9,G=-344,H=340),
                    P(1.42,(-58,-62,-68),(-62,-34,-34),y=-.01,x=.24,hips=-7,head=3,G=-352,H=350),P(1.70,(-108,-122,-124),(-68,-26,-12),y=.025,x=.05,hips=2,G=-358,H=358),P(T,G=-360,H=360)]
            elif v=='F':
                K9=[P(0),P(.10,(250,230),(-74,-50),y=-.05,G=10,H=-10),P(.28,(176,130),(4,50),y=.05,G=48,H=-42),P(.46,(136,92),(44,88),y=.12,head=-3,G=96,H=-84),P(.60,(127,82),(53,98),y=.14,head=-4,G=116,H=-104),P(.71,(124,79),(56,101),y=.145,head=-4,G=126,H=-114),
                    P(.755,(134,96,88),(46,84,92),y=.12,G=96,H=-80),P(.80,(186,160,158),(-6,20,22),y=.02,G=0,H=16),P(HIT,(252,268,282),(-72,-88,-102),y=-.13,head=4,G=-140,H=140),P(.93,(262,288,306),(-82,-108,-126),y=-.165,head=5,G=-250,H=244),P(1.02,(258,281,298),(-78,-101,-118),y=-.135,head=4,G=-322,H=318),P(1.16,(259,283,300),(-79,-103,-120),y=-.14,head=4,G=-344,H=340),
                    P(1.42,(252,254,260),(-72,-74,-80),y=-.04,G=-352,H=350),P(1.70,(248,232,228),(-70,-54,-46),y=.025,G=-358,H=358),P(T,G=-360,H=360)]
            else:
                K9=[P(0),P(.10,(250,232),(-70,-52),y=.02,G=10,H=-10),P(.28,(170,130),(10,50),y=-.03,G=36,H=-36),P(.46,(138,98),(42,82),y=-.06,head=3,G=72,H=-72),P(.60,(130,88),(50,92),y=-.065,head=3,G=88,H=-88),P(.71,(128,85),(52,95),y=-.065,head=3,G=96,H=-96),
                    P(.755,(136,100,94),(44,80,86),y=-.03,G=70,H=-70),P(.80,(184,166,164),(-4,14,16),y=.08,G=-10,H=10),P(HIT,(232,216,210),(-52,-36,-30),y=.20,head=-3,G=-140,H=140),P(.93,(244,230,222),(-64,-50,-42),y=.23,head=-4,G=-250,H=244),P(1.02,(240,226,218),(-60,-46,-38),y=.205,head=-3,G=-322,H=318),P(1.16,(241,227,219),(-61,-47,-39),y=.205,head=-3,G=-344,H=340),
                    P(1.42,(246,226,216),(-66,-46,-36),y=.09,G=-352,H=350),P(1.70,(248,224,212),(-70,-45,-32),y=.0,G=-358,H=358),P(T,G=-360,H=360)]
            sg,K9=swap(v,K9,o.get('OUT2',1.42),o.get('UP2',{}).get(v,0.));s2,f=M.play(sg,K9,both(shake(.46,.72,1.3,foreR=1.6,foreL=1.6,armG=1.6,armH=1.6),shake(.90,1.10,1.5,foreR=1.2,foreL=1.2)));return T,s2,f,dict(snap=.72,hit=HIT)
        def cast(v):
            """태엽 사슬: 떠오르며 두 손을 가슴 앞에 모으고 바퀴를 한 눈금씩 거꾸로 감다가, 두 팔을 활짝 벌리며 바퀴와 사슬을 단숨에 푼다"""
            T=2.30;h=o.get('rise',.30);S=v=='S';P=lambda t,p=None,q=None,**e:key(v,t,p,q,**e)
            fold=dict(S=((262,322,340),(-96,-14,6)),F=((258,312,338),(-78,-132,-158)),B=((244,206,196),(-64,-26,-16)))[v]
            wide=dict(S=((172,150,146),(16,38,40)),F=((174,148,142),(6,32,38)),B=((172,150,146),(8,30,34)))[v]
            K9=[P(0),P(.12,(246,236),(-68,-34),y=-.05)]
            for i,t in enumerate((.20,.36,.52,.68)):   # 딸깍 네 번
                y=h*(i+.4)/4.;u=min(1.,(i+1)/2.4);r=[[R0[v][n] for n in AR[x]] for x in (('R','L') if v!='B' else ('L','R'))];w=[[a+wrap9(b-a)*u for a,b in zip(r[j],fold[j])] for j in(0,1)]
                K9+=[P(t,w[0],w[1],y=y,G=40*i,H=-40*i,hips=1.5*i),P(t+.05,w[0],w[1],y=y+h*.10,hips=1.5*i+1.5,G=40*(i+1.25),H=-40*(i+1.25)),P(t+.09,w[0],w[1],y=y+h*.16,G=40*(i+.94),H=-40*(i+.94),hips=1.5*i+.8)]
            K9+=[P(.82,*fold,y=h*1.02,hips=5,head=-4,G=160,H=-160),P(.90,*fold,y=h*1.08,hips=6,head=-5,G=172,H=-172),
                P(REL,*wide,y=h*.62,hips=-5 if S else 0,head=6,G=20,H=-20),P(1.06,tuple(a+(6 if v else 0) for a in wide[0]),tuple(a-6 for a in wide[1]),y=h*.50,hips=-6 if S else 0,head=7,G=-190,H=190),P(1.20,*wide,y=h*.54,hips=-4 if S else 0,head=5,G=-380,H=380),P(1.44,*wide,y=h*.52,hips=-3 if S else 0,head=4,G=-508,H=508),
                P(1.72,(214,192),(-34,-4),y=h*.26,G=-552,H=552),P(2.00,(238,220),(-62,-24),y=h*.06,G=-562,H=562),P(T,G=-560,H=560)]
            K9=[(t,w,dict(e,armG=e['armG']*(1. if v!='B' else 1.),armH=e['armH'])) for t,w,e in K9];g9=K9[-1][2]['armG'];h9=K9[-1][2]['armH']
            K9[-1]=(T,K9[-1][1],dict(K9[-1][2],armG=360*round(g9/360),armH=360*round(h9/360)))
            s2,f=M.play([(0,v)],K9,shake(.99,1.16,1.6,foreR=1.2,foreL=1.2));return T,s2,f,dict(snap=.90,hit=REL)
        def hit(v):
            """맞으면 몸이 확 밀리고 두 팔이 힘없이 튀어 올랐다가 돌아온다. 바퀴는 헛돈다"""
            P=lambda t,p=None,q=None,**e:key(v,t,p,q,**e);hk=o.get('HITK',1.);S=v=='S';d=1. if S else -.35;q=hk if S else .62*hk
            up=((198,232,250),(-14,-60,-84)) if v!='B' else ((200,236,256),(-20,-56,-76))
            K9=[P(0),P(.05,*[tuple(a) for a in up],x=-.09*d*hk,y=-.02,hips=14*q,spine=4*q,head=12*q,G=-30,H=30),P(.15,(up[0][0]-8,up[0][1]-6,up[0][2]),(up[1][0]+8,up[1][1]+6,up[1][2]),x=-.17*d*hk,y=-.06,hips=13*q,spine=3*q,head=-6*q,G=-62,H=62),P(.31,(236,222),(-58,-28),x=-.07*d*hk,y=-.01,hips=-4*q,head=-4*q,G=-26,H=26),P(.47,(244,230),(-70,-34),x=-.01*d,y=.015,hips=2*q,head=2*q,G=8,H=-8),P(.62)]
            s2,f=M.play([(0,v)],K9,shake(.02,.16,1.4,foreR=1.8,foreL=1.8,armG=2.,armH=2.));return .62,s2,f,{}
        def low(v,c):
            """몸의 가장 낮은 자리(늘어진 천과 사슬은 바닥에 눕는다고 보고 뺀다)"""
            Lq,Lp,W,P=K.solve(v,M.legs(v,c));X,w=M.verts(v);Y=[]
            for i,x in enumerate(w):
                if all(b in W for b in x):Y.append(sum(k*(P[b][1]+(W[b]@(X[i]-K.R.J[b]))[1]) for b,k in x.items()))
            return float(np.percentile(np.array(Y),1.2))
        def death(v):
            """태엽이 풀린다: 바퀴가 미친 듯 돌다 뚝 멎고, 두 팔이 차례로 떨어지고, 몸이 내려앉아 옆으로 무너진다"""
            T=3.0;P=lambda t,p=None,q=None,**e:key(v,t,p,q,**e);g=o.get('fall',{}).get(v,-1.);ro=o.get('roll',80.)*g
            up=dict(S=((196,160,150),(-6,34,46)),F=((196,160,150),(-12,26,36)),B=((196,162,152),(-14,20,30)))[v];dn=((262,270,276),(-82,-90,-96))
            end=o.get('END',{}).get(v,((188,184,182),(4,-2,-4)));sp=o.get('SPIN',420.);G1=360.*round(sp/360.)+o.get('GEND',{}).get(v,(0.,0.))[0];H1=-360.*round(sp/360.)+o.get('GEND',{}).get(v,(0.,0.))[1]
            def ground(p,q,G,H,dy=0.,**e):
                _,_,k9=P(0.,p,q,G=G,H=H,**{k:x for k,x in e.items() if k not in('x','y')});c={k:x for k,x in k9.items() if k!='dir'};Gt,Et=M.tl([(0.,{v:1},k9),(1.,{v:1},k9)],[(0,v)]);cc=M.ctl(v,Gt(0.),Et(0.));cc['x']=np.zeros(1);cc['y']=np.zeros(1);return dict(e,G=G,H=H,y=-low(v,cc)+dy)
            mx=lambda k,a,b:tuple(tuple(x+wrap9(y-x)*k for x,y in zip(p,q)) for p,q in zip(a,b))
            K9=[P(0),P(.07,*mx(.5,dn,up),x=-.05,y=.05,hips=9,G=60,H=-60),P(.24,*up,x=-.07,y=.13,hips=11,head=8,G=sp*.55,H=-sp*.55),P(.40,*mx(.9,dn,up),x=-.05,y=.14,hips=7,head=4,G=G1*.97,H=H1*.9),P(.46,*mx(.88,dn,up),x=-.05,y=.13,hips=6,head=2,G=G1,H=H1*.97),
                P(.56,up[0],dn[1],x=-.03,y=.09,hips=1,head=-4,G=G1,H=H1),P(.66,up[0],(-94,-100,-104),x=-.02,y=.06,hips=-2,G=G1,H=H1),P(.78,dn[0],dn[1],y=.02,hips=3,head=-8,G=G1,H=H1)]
            a=ground(*dn,G1,H1,.0,hips=1.,head=-12);K9+=[P(.96,*dn,**a),P(1.05,*mx(.06,dn,up),**ground(*mx(.06,dn,up),G1,H1,.035,hips=2.,head=-9)),P(1.16,*dn,**ground(*dn,G1,H1,0.,hips=2.,head=-13))]
            for t,k,b in ((1.42,.30,0.),(1.60,.80,0.),(1.70,1.05,0.),(1.84,.95,.018),(1.98,1.,0.)):
                w=mx(min(1.,k),dn,end);K9.append(P(t,*w,**ground(*w,G1,H1,b,x=o.get('slide',.42)*(-g)*min(1.,k)*k_,hips=ro*k,head=-13+7*k)))
            K9.append((T,K9[-1][1],K9[-1][2]));s2,f=M.play([(0,v)],K9,shake(.08,.44,1.7,foreR=2.,foreL=2.));g=o.get('LG',dict(B=-.5)).get(v,1.);bd={n:[[0,0,0,0],[1.30,0,0,0],[1.90,*[g*x for x in q]],[T,*[g*x for x in q]]] for n,q in o.get('LIE',dict(c0=(-24,-16,-8),c1=(-30,-20,-10),c2=(-36,-24,-10),c3=(-42,-26,-10))).items()};return T,s2,f,dict(bend=bd)
        return run(M,K,dict(idle=idle,walk=walk,atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death))
    return mo
