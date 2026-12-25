"""보스마다 직접 적는 동작 열쇠를 짧게 쓰는 틀(MOVE['ACT'] 에 넣는다). 터뜨리는 순간 .98, 닿는 순간 .86"""
def N(**k):return k
def burst(v,wind,up,q=None,T=2.25,crouch=1.,arch=1.,hold=1.42,drop=None,bend=None,b=None,loose=0.,tipF=0,gather=None,gv=None):
    """시전: 깊이 웅크려 떨다가(0~.86) 온몸을 젖히며 팔과 무기를 치켜든다(.98~hold). wind·up = 뼈마다 가리킬 방향(dir), drop = 내려놓을 때 지나가는 방향, b = 웅크리는 동안 바꿔 설 보기(v 원화로는 팔을 못 들 때), loose = 치켜들 때 왼손이 무기를 놓는 정도, gather = 모으는 동안 팔이 가리킬 방향, gv = 모으는 동안만 쓰는 원화"""
    q=q if q is not None else (1. if v=='S' else .5);c=crouch;a=arch;W=dict(dir=wind);U=dict(dir=up,loose=loose);D=dict(dir=drop or wind)
    K=[(0,{v:1},{}),(.18,{v:1},N(y=-.05*c,hips=-3*q*c,chest=-5*q*c,head=-5*q)),(.46,{v:1},N(y=-.15*c,hips=-8*q*c,spine=-6*q*c,chest=-13*q*c,neck=-4*q,head=-12*q)),(.84,{v:1},N(y=-.175*c,hips=-9*q*c,spine=-7*q*c,chest=-15*q*c,neck=-5*q,head=-15*q)),
       (.90,{v:1},{**W,**N(y=-.06*c,hips=-2*q,chest=-3*q,head=-4*q)}),(.97,{v:1},{**U,**N(y=.035,x=-.03*q,hips=5*q*a,spine=5*q*a,chest=10*q*a,neck=4*q*a,head=12*q*a)}),(1.08,{v:1},{**U,**N(y=.05,x=-.04*q,hips=7*q*a,spine=6*q*a,chest=13*q*a,neck=5*q*a,head=16*q*a)}),(hold,{v:1},{**U,**N(y=.03,x=-.035*q,hips=6*q*a,spine=5*q*a,chest=11*q*a,neck=4*q*a,head=13*q*a)}),
       (hold+.26,{v:1},{**D,**N(y=-.05,hips=0,chest=-2*q)}),(hold+.50,{v:1},N(y=-.03,chest=1.5*q)),(T,{v:1},{})]
    sg=[(0,v)]
    if gather:
        for t,_,e in K:
            if .3<t<.88:e['dir']=gather
    if gv:K=[(t,{gv:1} if .2<t<.88 else w,e) for t,w,e in K];K+=[(.22,{v:.5,gv:.5},N(y=-.05*c)),(.885,{gv:.4,v:.6},N(y=-.05*c))];K=[k for k in K if k[0]!=.90];K.sort(key=lambda k:k[0]);sg=[(0,v),(.22,gv),(.885,v)]
    if tipF:
        for t,_,e in K:e['tipF']=1. if t<.9 or t>hold+.3 else 0.   # 긴 자루 무기는 웅크리는 동안 끝을 앞쪽 바닥에 둔다
    if b and b!=v:K=[(t,{v:1} if t<.2 or t>=hold+.5 else {b:1},e) for t,_,e in K];K+=[(.30,{v:.5,b:.5},N(y=-.10*c,chest=-9*q*c,head=-9*q)),(hold+.38,{v:.5,b:.5},N(y=-.04))];K.sort(key=lambda k:k[0]);sg=[(0,v),(.30,b),(hold+.38,v)]
    return dict(T=T,seg=sg,K=K,shake=[(.42,.86,1.7),(1.0,hold,1.5)],m=dict(snap=.90,hit=.98),**(dict(bend=bend) if bend else {}))
def smash(v,b,A,low,up,X=None,T=2.05,out=1.46,k=1.25,bend=None):
    """큰 공격: v 보기에서 시작해 b 보기로 돌아서며 무기를 low 를 지나 up 까지 치켜든 뒤 A 원화로 내리친다. X = 닿을 때 더할 각도"""
    S=b=='S';q=1. if S else .5;L=dict(dir=low);U=dict(dir=up);ts=.785;X=X or {};x=lambda n,**e:N(**{**e,**{m:e.get(m,0.)+a*n for m,a in X.items()}})
    K=[(0,{v:1},{}),(.08,{v:1},N(y=-.05*k,chest=-3*q,head=2*q)),*([(.13,{v:.5,b:.5},N(y=-.05*k))] if v!=b else []),(.27,{b:1},{**L,**N(y=-.02*k,chest=4*q*k)}),(.45,{b:1},{**U,**N(y=.035*k,x=-.05*k*q,hips=5*q*k,spine=4*q*k,chest=10*q*k,neck=-2*q,head=-7*q)}),(.58,{b:1},{**U,**N(y=.01*k,x=-.055*k*q,hips=6*q*k,spine=4*q*k,chest=11*q*k,neck=-2*q,head=-8*q)}),(.70,{b:1},{**U,**N(y=-.03*k,x=-.065*k*q,hips=7*q*k,spine=5*q*k,chest=13*q*k,neck=-3*q,head=-9*q)}),(.745,{b:1},{**U,**N(y=-.03*k,x=-.05*k*q,hips=5*q*k,spine=3*q*k,chest=9*q*k,neck=-2*q,head=-6*q)}),
       (ts,{b:.4,A:.6},N(y=.06)),(.86,{A:1.02,b:-.02},x(1.,y=-.02)),(.93,{A:1.06,b:-.06},x(1.,y=-.035,x=.02*q,chest=-3*q*k,head=2*q)),(1.12,{A:1},x(1.,y=-.01,chest=-1*q)),(out,{A:.58,v:.42},x(.4,y=-.02)),(out+.22,{v:1.05,A:-.05},N(y=-.035,chest=2*q,head=-2*q)),(T,{v:1},{})]
    return dict(T=T,seg=[(0,v),(.13,b),(ts,A),(out,v)] if v!=b else [(0,v),(ts,A),(out,v)],K=K,shake=[(.46,.74,1.2)],m=dict(snap=.72,hit=.86),**(dict(bend=bend) if bend else {}))
def press(v,low,up,mid,down,T=2.05,k=1.25,crouch=.17,q=None,x=.10,bend=None):
    """맨손으로 위에서 내리누르는 큰 공격(원화를 바꾸지 않고 뼈대로만): low 를 지나 up 까지 치켜들었다가 mid 를 지나 down 으로 누른다"""
    q=q if q is not None else (1. if v=='S' else .5);D=lambda d,**e:{'dir':d,**e}
    K=[(0,{v:1},{}),(.09,{v:1},N(y=-.05*k,chest=-3*q,head=2*q)),(.27,{v:1},D(low,y=-.02*k,chest=3*q*k)),(.45,{v:1},D(up,y=.04*k,x=-.05*k*q,hips=4*q*k,spine=4*q*k,chest=9*q*k,neck=-1*q,head=2*q)),(.58,{v:1},D(up,y=.02*k,x=-.055*k*q,hips=5*q*k,spine=4*q*k,chest=10*q*k,head=2*q)),(.72,{v:1},D(up,y=.0,x=-.06*k*q,hips=5*q*k,spine=5*q*k,chest=11*q*k,head=1*q)),
       (.80,{v:1},D(mid,y=-.03,x=.4*x*q,hips=-3*q,spine=-2*q,chest=-5*q,head=2*q)),(.86,{v:1},D(down,y=-crouch,x=x*q,hips=-9*q,spine=-6*q,chest=-15*q,neck=4*q,head=10*q)),(.94,{v:1},D(down,y=-crouch-.035,x=x*1.1*q,hips=-10*q,spine=-7*q,chest=-17*q,neck=4*q,head=11*q)),(1.16,{v:1},D(down,y=-crouch-.01,x=x*q,hips=-9*q,spine=-6*q,chest=-15*q,neck=4*q,head=10*q)),
       (1.44,{v:1},D(mid,y=-.06,x=.4*x*q,hips=-3*q,chest=-4*q,head=2*q)),(1.70,{v:1},N(y=-.03,chest=2*q,head=-1*q)),(T,{v:1},{})]
    return dict(T=T,seg=[(0,v)],K=K,shake=[(.46,.74,1.2)],m=dict(snap=.72,hit=.86),**(dict(bend=bend) if bend else {}))
def limb(A,x,el=.11):
    """팔 조각의 무게 자: 어깨에서 통째로 돌고 팔꿈치와 손목에서만 부드럽게 굽는다(팔을 머리 위로 들어도 어깨가 꼬여 가늘어지지 않는다). A = 어깨·팔꿈치·손목·손끝, x = 'R' 'L'"""
    import math
    L=[math.dist(a,c) for a,c in zip(A,A[1:])];T=sum(L);e1=L[0]/T;e2=(L[0]+L[1])/T;sm=lambda u:max(0.,min(1.,u))**2*(3-2*max(0.,min(1.,u)))
    def f(px,py):
        b=(1e9,0.);s=0.
        for (a,c),l in zip(zip(A,A[1:]),L):
            t=max(0,min(1,((px-a[0])*(c[0]-a[0])+(py-a[1])*(c[1]-a[1]))/(l*l)));b=min(b,(math.dist((px,py),(a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t)),(s+l*t)/T));s+=l
        u=b[1];u1=sm((u-e1)/(2*el)+.5);u2=sm((u-e2)/(1.3*el)+.5);return {'arm'+x:1-u1,'fore'+x:u1*(1-u2),'hand'+x:u1*u2}
    return f
