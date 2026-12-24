"""다리 없이 떠서 다니는 둥근 쇳덩이·껍데기 보스의 동작 스물한 가지. 몸은 굽지 않고 통째로 기울고 떠오르고 내리찍는다(엉덩이 뼈 = 공의 한가운데).
 팔은 up(오른팔, 왼팔): 위로 드는 각도(보기마다 도는 쪽이 달라서 여기서 맞춘다)."""
from mo81 import *
HIT=.86;REL=.98
def ball(o={}):
    def mo(B,C,K,slots):
        M=Mo(B,C,K,slots);k_=B.m.H/1.86;has=lambda v:v in B.V;vs=M.vis;N=lambda **k:k;TI=o.get('TI',5.4);TG=o.get('TG',2.2);VW=o.get('VW',1.1)*k_;LN=o.get('lean',13.);w9=o.get('arm',1.);rl=o.get('roll',42.);gap=o.get('gap',.06);SG=o.get('side',{})
        def up(v,r=0.,l=0.):
            s=SG.get(v,1 if v[0]!='F' else -1);return dict(armR=r*s*w9,armL=-l*s*w9)
        def loop(f):return lambda t,i:M.legs(f.v,f(t))
        def L_(v,f):f.v=v;return loop(f)
        def idle(v):
            def f(t):
                a=PI2*t/TI;b=2*a;return dict(y=.036*S_(b-.6)*k_,x=.014*S_(a),hips=1.9*S_(a-.4)+.5*S_(b),head=1.2*S_(a-1.6),**up(v,4.2*S_(b-1.7)+1.5*S_(a),4.2*S_(b-2.1)-1.5*S_(a)),wpn=2*S_(a-2.))
            return TI,[(0,v,vs(v))],L_(v,f),{}
        def walk(v):
            S=v=='S'
            def f(t):
                a=PI2*t/TG;b=2*a
                if S:return dict(y=(.055+.034*S_(b))*k_,x=.05+.022*S_(b-.8),hips=-LN+3.4*S_(b-.9),head=2.*S_(b-1.8),**up(v,-5+8.5*S_(b-1.5),7+8.5*S_(b-2.3)))
                return dict(y=(.045+.036*S_(b-.5))*k_,x=.05*S_(a),hips=-7.5*S_(a-.35),head=2.*S_(a-1.2),**up(v,2+11*S_(a-.9),2-11*S_(a-.9)))
            return TG,[(0,v,vs(v))],L_(v,f),dict(speed=round(VW,3),bend={})
        def tremble(t0,t1,k=1.):
            def x(t,v):
                e=k*smooth((t-t0)/.12)*(1-smooth((t-t1)/.05));return {n:np.array([a*e*S_(t*w+p)]) for n,a,w,p in(('x',.006,74,0),('hips',.55,66,1),('armR',1.5,61,.6),('armL',1.5,57,2.))}
            return x
        def atk(v,big):
            """뒤로 젖혀 떠오르며 버티다가, 앞으로 구르듯 내리찍어 팔날이 닿는다. 준비 원화(P)는 PV 에 적은 보기에서만 쓴다"""
            A_=v+'A';P_=v+'P' if v in o.get('PV','F') and has(v+'P') else None;S=v=='S';q=1. if S else .55;k=1.25 if big else 1.;ts=.785;out=1.44 if big else 1.30;T=2.05 if big else 1.80;t1=.27;W=P_ or v;D=o.get('REACHX',.20)*(1. if S else .1);h=o.get('hop',.13)*k;z9=o.get('armA',{}).get(v,1.)
            K9=[(0,{v:1},{}),(.10,{v:1},N(y=-.05*k,hips=-4*q*k,**up(v,-6,-6))),(t1,{v:.5,P_:.5} if P_ else {v:1},N(y=.03*k,hips=8*q*k,**up(v,6,8))),(.43,{W:1},N(y=h*.85,x=-.07*k*q,hips=17*q*k,**up(v,16,14))),(.58,{W:1},N(y=h,x=-.09*k*q,hips=20*q*k,**up(v,18,16))),(.70,{W:1},N(y=h*1.05,x=-.10*k*q,hips=22*q*k,**up(v,20,17))),(.745,{W:1},N(y=h*.95,x=-.06*k*q,hips=15*q*k,**up(v,16,12))),
                (ts,{W:.45,A_:.55},N(y=h*.35,x=D*.35,hips=6*q,**up(v,10*z9,4*z9))),(HIT,{A_:1},N(y=-gap*.88,x=D,hips=-7*q*k,**up(v,-7*z9,8*z9))),(.93,{A_:1},N(y=-gap,x=D*1.08,hips=-10*q*k,**up(v,-9*z9,12*z9))),(1.02,{A_:1},N(y=-gap*.72,x=D*1.02,hips=-5*q*k,**up(v,-3,5))),(1.14,{A_:1},N(y=-gap*.82,x=D,hips=-6*q,**up(v,-5,6))),(out,{A_:.55,v:.45},N(y=.0,x=D*.5,hips=0,**up(v,2,2))),(out+.24,{v:1},N(y=.025,hips=3*q,**up(v,3,3))),(T,{v:1},{})]
            sg=[(0,v),(ts,A_),(out,v)] if not P_ else [(0,v),(t1,P_),(ts,A_),(out,v)];x0=tremble(.42,.72,1.3 if big else 1.);x1=tremble(.90,1.06,1.6 if big else 1.1);s2,f=M.play(sg,K9,lambda t,v9:add(x0(t,v9),x1(t,v9)));return T,s2,f,dict(snap=.72,hit=HIT)
        def cast(v):
            """높이 떠올라 두 팔날을 벌리고 떨다가 땅으로 내리꽂힌다. 닿는 순간 되튀며 흔들린다"""
            T=2.30;S=v=='S';q=1. if S else .7;h=o.get('rise',.40)
            K9=[(0,{v:1},{}),(.14,{v:1},N(y=-.055,hips=-3*q,**up(v,-9,-9))),(.36,{v:1},N(y=h*.55,x=-.02,hips=5*q,**up(v,9,9))),(.62,{v:1},N(y=h*.95,x=-.03,hips=8*q,**up(v,20,20))),(.86,{v:1},N(y=h*1.05,x=-.03,hips=9*q,**up(v,24,24))),(.92,{v:1},N(y=h*.86,x=0,hips=3*q,**up(v,18,18))),(REL,{v:1},N(y=-gap,x=.03*q,hips=-7*q,**up(v,-15,-15))),(1.04,{v:1},N(y=-gap*1.1,x=.03*q,hips=-9*q,**up(v,-18,-18))),(1.16,{v:1},N(y=.05,x=.02*q,hips=4*q,**up(v,8,6))),(1.30,{v:1},N(y=-gap*.8,x=.02*q,hips=-4*q,**up(v,-9,-8))),(1.46,{v:1},N(y=-.01,hips=2*q,**up(v,4,4))),(1.72,{v:1},N(y=.03,hips=-1*q,**up(v,-3,-3))),(T,{v:1},{})]
            x0=tremble(.50,.90,2.);x1=tremble(.99,1.40,1.6);s2,f=M.play([(0,v)],K9,lambda t,v9:add(x0(t,v9),x1(t,v9)));return T,s2,f,dict(snap=.90,hit=REL)
        def hit(v):
            S=v=='S';hk=o.get('HITK',1.45);q=hk if S else .65*hk;d=1. if S else -.4
            K9=[(0,{v:1},{}),(.05,{v:1},N(x=-.07*d,y=.03,hips=13*q,**up(v,-10,13))),(.16,{v:1},N(x=-.12*d,y=-.03,hips=10*q,**up(v,16,-12))),(.32,{v:1},N(x=-.03*d,y=-.01,hips=-6*q,**up(v,-7,6))),(.48,{v:1},N(y=.01,hips=2*q,**up(v,3,-2))),(.62,{v:1},{})]
            s2,f=M.play([(0,v)],K9);return .62,s2,f,{}
        def death(v):
            """힘이 꺼져 뚝 떨어지고, 되튄 뒤 앞으로 굴러 팔날에 걸려 멎는다. 어느 쪽에서 봐도 제 그림 그대로 넘어간다"""
            T=3.0;S=v=='S';g=o.get('fall',{}).get(v,-1.);r=rl*g;R9=o.get('R',.78)*k_;xr=lambda a:-R9*rad(a)*.62;aR,aL=o.get('limp',{}).get(v,((25,-15) if v=='F' else (-15,25)))
            def lie(k,a=1.,dy=0.):c=dict(hips=r*k,armR=aR*a,armL=aL*a);return N(y=-M.low(v,{n:np.array([x]) for n,x in c.items()})-.012-o.get('dip',0.)*a+dy,x=xr(r*k),**c)   # 그 자세의 가장 낮은 곳이 땅에 닿게
            z0=lie(0.,0.)['y'];K9=[(0,{v:1},{}),(.08,{v:1},N(x=-.05*(-g),y=.06,hips=-9*g,**up(v,-12,12))),(.26,{v:1},N(x=-.07*(-g),y=.13,hips=-12*g,**up(v,16,16))),(.42,{v:1},N(x=-.04*(-g),y=.10,hips=-5*g,**up(v,8,8))),(.56,{v:1},N(y=z0,hips=3*g,**up(v,-8,-8))),(.68,{v:1},N(y=z0+.10,hips=5*g,**up(v,8,6))),(.82,{v:1},lie(.10,0.)),(1.00,{v:1},lie(.12,.2)),(1.36,{v:1},lie(.45,.5)),(1.60,{v:1},lie(.94,.95)),(1.72,{v:1},lie(1.10,1.15)),(1.88,{v:1},lie(.95,.9)),(2.06,{v:1},lie(1.))]
            K9.append((T,K9[-1][1],K9[-1][2]));x1=tremble(.10,.46,2.2);s2,f=M.play([(0,v)],K9,x1);return T,s2,f,dict(bend={})
        return run(M,K,dict(idle=idle,walk=walk,atk1=lambda v:atk(v,False),atk2=lambda v:atk(v,True),cast=cast,hit=hit,death=death))
    return mo
