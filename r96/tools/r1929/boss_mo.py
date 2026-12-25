"""칩 제단 방화벽 동작. 성격: 문지기 기계 — 눈동자만 먼저 영웅을 찾아 움직이고, 꽃잎과 받침 돌은 무겁게 한 박자씩 늦게 따라온다.
조종값은 eng.py 머리글에. """
import sys;sys.path[:0]=['/tmp/pup','/tmp/kn4','/tmp/b76']
from eng import *
import os
def bump(t,at,up,dn,T=None):
    """at 에 가장 크고, up 초 만에 올라 dn 초 동안 풀리는 한 번의 몸짓"""
    d=t-at
    if T:d=(d+T/2)%T-T/2
    return ramp(d,-up,0) if d<0 else 1-ramp(d,0,dn)
def path(P,T):
    """고리로 도는 부드러운 길 [(시각, 값…)]"""
    A=np.array(P,float);t=np.r_[A[:,0]-T,A[:,0],A[:,0]+T];Y=np.r_[A[:,1:],A[:,1:],A[:,1:]];return lambda x:mono(t,Y,np.array([x%T]))[0]
# ================= 서 있기 5초: 눈동자가 한 번 훑고(1~3초), 몸이 뒤늦게 그쪽으로 기운다. 3.55초에 꽃잎이 깜박이듯 오므라든다 =================
TI=5.
BLK=dict(S=dict(pT=(.032,-.045),pUR=(.034,-.022),pUL=(.02,-.02),pLR=(.034,.026),pLL=(.02,.02)),F=dict(pT=(0,-.085),pUR=(.060,-.030),pUL=(-.060,-.030),pLR=(.055,.040),pLL=(-.055,.040)),B=dict(pT=(0,-.030),pUR=(-.028,-.012),pUL=(.028,-.012),pLR=(-.02,.02),pLL=(.02,.02)))
def idle(E,v):
    S=v=='S';g=-1. if v=='B' else 1.;look=path([(0,0,0),(.55,0,0),(.75,-1,.15),(1.45,-1,.1),(1.68,1,-.2),(2.55,1,-.1),(2.80,0,0),(4.2,0,0)],TI);late=path([(0,0),(.70,0),(1.35,-1),(1.75,-1),(2.55,1),(2.95,1),(3.9,0)],TI)
    def f(t):
        a=PI2*t/TI;b=2*a;p,q=look(t);l=late(t)[0]*g;bl=bump(t,3.55,.10,.55,TI);bl2=bump(t,3.63,.10,.6,TI);br=.5-.5*C_(b-.5)
        c=dict(x=.012*S_(a-.4),y=.022*S_(b)-.018*bl2,hips=.7*S_(a-.8)-1.1*l,chest=.5*S_(a-1.5)-.7*l,op=.01+.10*br-.15*bl,s_eye=.012*S_(b-.8)-.05*bl,s_pup=-.10*bump(t,.70,.08,.5,TI)-.10*bump(t,1.62,.08,.5,TI)+.16*bl)
        c.update({n:OUTW[v][n]*(1.1*S_(b-1.0-.5*i)-3.2*bump(t,3.55+.03*i,.10,.6,TI)) for i,n in enumerate(PET)})
        for i,n in enumerate(PET):k=bump(t,3.55+.03*i,.10,.6,TI);X,Y=BLK[v][n];c['d_'+n]=(X*k,Y*k)      # 눈 깜빡임: 꽃잎 다섯이 눈 쪽으로 한 번 다물린다
        c.update(d_st1=(-.010*S_(a-.5)-.004,.016*S_(b-1.3)),d_st2=(.006*S_(a-1.7),.012*S_(b-2.2)+.004*S_(a)),d_st3=(.010*S_(a-2.6)+.004,.017*S_(b-3.4)),st1=1.6*S_(a-1.),st2=.8*S_(a-2.4),st3=-1.7*S_(a-3.1))
        c['d_pup']=(-.032+.030*p,.050*q+.012*p) if S else (.072*p,.10*q);c['d_eye']=(.012*p,0.) if S else (.010*p,.006*q)
        if S:c['d_pup']=(-.004+.018*p-.010*abs(p),.10*q)
        return c
    f0=f(0.);z={k:-np.atleast_1d(np.asarray(x,float)) for k,x in f0.items()};return E.clip(v,TI,lambda t:add(f(t),z),[(0,v)],loop=True,fps=20,meta=dict(loop=True))
# ================= 나아가기: 앞으로 기울어 미끄러지고, 받침 돌은 뒤로 끌리며 차례로 튄다 =================
TW,VW=1.24,1.05
def walk(E,v):
    S=v=='S';g=-1. if v=='B' else 1.
    def f(t):
        a=PI2*t/TW;b=2*a
        if S:
            c=dict(x=.030*S_(a-.5),y=.024*S_(a-1.2)+.004,hips=-7.-2.2*S_(a),chest=-1.5-1.8*S_(a-.7),op=.12+.13*S_(a-1.0),d_pup=(.0,-.02+.012*S_(a-1.)),d_eye=(.015+.02*S_(a-.2),0.))
            c.update(d_st1=(-.085-.030*S_(a-1.3),.030+.035*S_(a-2.1)),d_st2=(-.060-.026*S_(a-.9),.010+.024*S_(a-1.7)),d_st3=(-.040-.022*S_(a-.5),-.004+.030*S_(a-1.2)),st1=9+4*S_(a-1.8),st2=5+2.5*S_(a-1.4),st3=6+3.5*S_(a-1.0))
            for i,n in enumerate(PET):c[n]=OUTW[v][n]*2.8*S_(a-1.2-.45*i)
        else:
            c=dict(x=.080*S_(a),y=.030*S_(b-.9)+.026,hips=(-6.2*S_(a-.35),0.,7. if v=='F' else -7.),chest=-3.4*S_(a-.95),op=.13+.07*S_(b-1.2),op_pUR=.16*S_(a-.8)*g,op_pUL=-.16*S_(a-.8)*g,op_pLR=.13*S_(a-1.2)*g,op_pLL=-.13*S_(a-1.2)*g,d_pup=(.045*S_(a+.5),-.012))
            c.update(d_st1=(-.050*S_(a-1.0),.040*S_(a-1.5)+.012),d_st2=(-.055*S_(a-1.3),.022*S_(b-2.4)),d_st3=(-.050*S_(a-1.0),-.040*S_(a-1.5)+.012),st1=7*S_(a-1.5),st2=3.*S_(a-1.7),st3=7*S_(a-1.5),pT=-2.2*S_(a-1.5))
        return c
    return E.clip(v,TW,f,[(0,v)],loop=True,meta=dict(loop=True,speed=VW))
def shake(k0,k1,amp=1.):
    def ex(t):k=ramp(t,k0-.1,k0+.1)*(1-ramp(t,k1-.03,k1+.03))*amp;return dict(x=.004*k*S_(t*71),pT=.7*k*S_(t*61),pUR=.8*k*S_(t*67+1),pUL=.8*k*S_(t*59+2),pLR=.7*k*S_(t*73),pLL=.7*k*S_(t*63+3),d_st1=(0,.006*k*S_(t*57)),d_st3=(0,.006*k*S_(t*53+1)))
    return ex
G=lambda v:-1. if v=='B' else 1.
def pose(v,**k):
    """꽃잎 값을 바깥(+)·안(−)으로 적는다: 짝이 있는 F·B 는 왼쪽 것의 부호를 저절로 뒤집는다. t = 위, u = 위 둘, l = 아래 둘 (S 에서는 + = 위로, 이름 그대로)"""
    c={};z=G(v)
    for n,x in k.items():
        if n=='u':c.update(pUR=x*z,pUL=-x*z)
        elif n=='l':c.update(pLR=x*z,pLL=-x*z)
        elif n in('du','dl'):a,b=('pUR','pUL') if n=='du' else ('pLR','pLL');c.update({'d_'+a:(-x[0]*z,x[1]),'d_'+b:(x[0]*z,x[1])})
        elif n=='st':c.update(d_st1=(-x[0],x[1]),d_st3=(x[0],x[1]),d_st2=(0.,x[2] if len(x)>2 else x[1]))
        elif n=='sr':c.update(st1=x,st3=-x)
        elif n=='t':c['pT']=x
        else:c[n]=x
    return c
# ================= 덥석 물기: 꽉 다문 채 뒤로 물러나 움츠렸다가, 온몸을 던져 위 꽃잎과 아래 꽃잎으로 영웅을 위아래에서 문다 =================
def atk1(E,v):
    T,c1,c2=1.90,.79,1.50
    if v=='S':
        K=[(0,{}),(.10,dict(x=.05,y=.02,hips=-4,op=.12,s_pup=.10)),(.34,dict(x=-.40,y=-.05,hips=15,chest=5,op=-.18,s_eye=-.02,s_pup=-.30,pT=-5,pUR=-3,pLR=4,pLL=5,s_hips=-.03,d_st1=(.10,.0),d_st2=(.07,-.01),d_st3=(.05,.02),st1=-4,st3=-5)),
           (.52,dict(x=-.50,y=-.07,hips=19,chest=7,op=-.20,s_eye=-.03,s_pup=-.38,pT=-7,pUR=-4,pLR=5,pLL=6,s_hips=-.05,d_st1=(.11,.01),d_st2=(.08,-.01),d_st3=(.05,.03),st1=-6,st3=-6)),(.72,dict(x=-.55,y=-.08,hips=21,chest=8,op=-.20,s_eye=-.03,s_pup=-.42,pT=-8,pUR=-5,pLR=5,pLL=7,s_hips=-.06,d_st1=(.11,.01),d_st2=(.08,-.01),d_st3=(.05,.03),st1=-6,st3=-7)),
           (c1,dict(x=-.30,y=.12,hips=6,op=.52,pT=12,pUR=6,pUL=10,pLR=-8,pLL=-10,s_pup=-.2)),(.825,dict(x=-.06,y=.14,hips=-4,op=1.05,pT=30,pUR=16,pUL=34,pLR=-16,pLL=-34,s_pup=-.2,s_hips=.03)),
           (HIT,dict(x=-.07,y=.05,hips=-11,op=1.05,pT=-33,d_pT=(.42,.16),pUR=0,d_pUR=(-.06,.04),pUL=-20,d_pUL=(.16,.06),pLR=-14,pLL=-36,d_pLL=(.10,.0),s_pup=.10,s_hips=.05,d_st1=(-.16,.04),d_st2=(-.11,.01),d_st3=(-.07,.02),st1=10,st3=7)),
           (.95,dict(x=-.05,y=.04,hips=-12,op=1.05,pT=-39,d_pT=(.44,.16),pUR=-1,d_pUR=(-.06,.04),pUL=-25,d_pUL=(.16,.05),pLR=-10,pLL=-26,d_pLL=(.10,.0),s_pup=.10,s_hips=.05,d_st1=(-.11,.0),d_st2=(-.08,.0),d_st3=(-.04,.0),st1=6,st3=4)),
           (1.10,dict(x=-.06,y=.05,hips=-11,op=1.05,pT=-32,d_pT=(.40,.15),pUR=0,d_pUR=(-.05,.03),pUL=-19,d_pUL=(.15,.05),pLR=-13,pLL=-31,d_pLL=(.08,.0),s_hips=.04)),(1.28,dict(x=-.04,y=.05,hips=-5,op=.95,pT=4,d_pT=(.12,.03),pUR=0,pUL=-4,pLR=-8,pLL=-16)),(c2,dict(x=-.08,y=.02,hips=1,op=.45)),(1.68,dict(x=-.02,y=-.015,hips=1.5,op=-.10)),(T,{})]
        return E.clip(v,T,E.keys(K,shake(.40,.74)),[(0,v),(c1,PAIR[v]),(c2,v)],meta=dict(snap=.72,hit=HIT))
    F=v=='F';g=1. if F else -1.;P=lambda **k:pose(v,**k);far=1. if F else -1.
    # 앞에서는 화면 안쪽으로 물러나 비틀어 움츠렸다가(작아지고 올라감) 이쪽으로 달려들어 벌컥 벌리고 덥석 다문다. 뒤에서는 이쪽으로 물러났다가 저쪽으로 달려든다
    c3=1.05;w=lambda k,**q:P(**{**(dict(y=.11,s_hips=-.12,hips=(-11,0,-15),chest=-7) if F else dict(y=-.12,s_hips=.09,hips=(10,0,14),chest=7)),'op':-.20,'u':-8,'l':-8,'d_pT':(0,-.07),'s_pup':-.40,'st':(-.03,.0,-.03),'x':(.05 if F else -.05)*k,**q})
    big=(lambda **q:P(**{**dict(y=-.30,s_hips=.20,hips=(8,0,20)),**q})) if F else (lambda **q:P(**{**dict(y=.22,s_hips=.02,hips=(-8,0,-15)),**q}))
    K=[(0,{}),(.10,P(y=.02,op=.12,s_pup=.10,hips=(3*g,0,4*g))),(.36,w(.7)),(.54,w(1.,s_hips=-.14 if F else .11)),(.72,w(1.3,s_hips=-.16 if F else .12)),(c1,P(y=.05,op=.52,u=6,l=4,hips=(-2*g,0,0),s_pup=-.2)),(.825,P(y=-.10 if F else .12,op=1.18,u=14,l=12,du=(.05,.05),d_pT=(0,.12),s_hips=.12 if F else 0.,hips=(4*g,0,10*g))),
       (HIT,big(op=1.2,u=8,l=20,du=(.03,.03),d_pT=(0,.08),dl=(.03,-.03),s_pup=.10,s_eye=.10,st=(.05,.05,.09) if F else (.04,-.05,-.07))),(.97,big(op=1.06,u=1,l=8,s_pup=.0,s_eye=.05,st=(.03,.03,.05) if F else (.03,-.04,-.05))),(c3,big(op=.50,u=-3,l=0,y=-.34 if F else .24)),(1.11,big(op=-.16,u=-9,l=-9,d_pT=(0,-.08),s_pup=-.25,y=-.36 if F else .25,s_hips=.23 if F else .03,st=(-.03,-.02,-.02))),(1.20,big(op=.02,u=-3,l=-3,d_pT=(0,-.02),s_pup=-.15,y=-.32 if F else .23)),(1.29,big(op=-.12,u=-6,l=-6,d_pT=(0,-.05),s_pup=-.20)),
       (1.46,P(y=-.12 if F else .08,s_hips=.08 if F else 0.,hips=(3*g,0,7*g),op=.04)),(1.68,P(y=-.015,op=-.05)),(T,{})]
    return E.clip(v,T,E.keys(K,shake(.40,.74)),[(0,v),(c1,PAIR[v]),(c3,v)],meta=dict(snap=.72,hit=HIT,**({'sink':.6} if F else {})))
# ================= 내려찍기: 높이 솟으며 꽃잎을 사방으로 활짝 폈다가 그대로 떨어져 땅을 찍는다. 꽃잎이 바닥을 치고 튕긴다 =================
def atk2(E,v):
    T,c1,c2=2.05,.30,1.58
    if v=='S':
        K=[(0,{}),(.13,dict(x=.02,y=-.10,hips=-2,op=-.14,s_pup=-.2,s_hips=-.02,pT=-4,pLL=5)),(c1,dict(x=-.10,y=.24,hips=6,op=.52,pT=6)),(.44,dict(x=-.14,y=.62,hips=8,op=1.12,pT=27,pUR=14,pUL=26,pLR=-9,pLL=-32,s_eye=.12,s_pup=-.25,s_hips=.02,d_st1=(-.09,-.08),d_st2=(0.,-.13),d_st3=(.08,-.09),st1=-7,st3=9)),
           (.60,dict(x=-.16,y=.66,hips=9,op=1.15,pT=32,pUR=17,pUL=32,pLR=-12,pLL=-40,s_eye=.15,s_pup=-.32,s_hips=.05,d_st1=(-.11,-.10),d_st2=(0.,-.16),d_st3=(.10,-.11),st1=-9,st3=11)),(.72,dict(x=-.16,y=.69,hips=10,op=1.15,pT=34,pUR=18,pUL=34,pLR=-13,pLL=-42,s_eye=.16,s_pup=-.35,s_hips=.06,d_st1=(-.11,-.10),d_st2=(0.,-.16),d_st3=(.10,-.11),st1=-9,st3=11)),
           (.79,dict(x=-.08,y=.44,hips=0,op=1.1,pT=40,pUR=20,pUL=40,pLR=4,pLL=-6,s_eye=.08,d_st1=(-.03,.02),d_st2=(0.,.03),d_st3=(.03,.02))),(HIT,dict(x=-.10,y=-.15,hips=-5,op=1.1,pT=-2,d_pT=(-.02,-.30),pUR=-6,d_pUR=(-.05,-.12),pUL=-14,d_pUL=(.16,-.12),pLR=-15,d_pLR=(.05,.01),pLL=-56,d_pLL=(.18,.0),d_eye=(0,-.06),d_core=(0,-.08),d_st1=(-.14,.02),d_st2=(0.,.03),d_st3=(.12,.02),st1=8,st3=-8,s_pup=.12)),
           (.93,dict(x=-.11,y=-.05,hips=0,op=1.15,pT=36,d_pT=(-.04,-.04),pUR=16,d_pUR=(-.02,-.01),pUL=24,d_pUL=(.08,.0),pLR=-10,pLL=-32,d_pLL=(.12,.02),d_eye=(0,.03),d_st1=(-.17,.06),d_st2=(0.,.0),d_st3=(.15,.05),st1=13,st3=-12)),(1.05,dict(x=-.10,y=-.14,hips=-3,op=1.1,pT=20,d_pT=(-.04,-.14),pUR=5,d_pUR=(-.04,-.08),pUL=4,d_pUL=(.12,-.08),pLR=-13,pLL=-52,d_pLL=(.17,.0),d_eye=(0,-.06),d_core=(0,-.08),d_st1=(-.13,.02),d_st2=(0.,.03),d_st3=(.11,.02),st1=7,st3=-7)),
           (1.32,dict(x=-.08,y=-.10,hips=-2,op=1.0,pT=10,d_pT=(-.02,-.08),pUR=3,d_pUR=(-.02,-.04),pUL=2,d_pUL=(.06,-.04),pLR=-12,pLL=-30,d_eye=(0,-.03),d_st1=(-.06,.02),d_st2=(0.,.02),d_st3=(.05,.02))),(c2,dict(x=-.03,y=.03,op=.45)),(1.80,dict(y=-.012,op=-.08)),(T,{})]
        return E.clip(v,T,E.keys(K,shake(.48,.74)),[(0,v),(c1,PAIR[v]),(c2,v)],meta=dict(snap=.72,hit=HIT))
    F=v=='F';g=1. if F else -1.;P=lambda **k:pose(v,**k)
    K=[(0,{}),(.13,P(y=-.10,op=-.14,s_pup=-.2,s_hips=-.03,hips=(0,0,5*g))),(c1,P(y=.24,op=.52)),(.44,P(y=.62,op=1.12,u=12,l=6,du=(.03,.04),dl=(.05,-.02),d_pT=(0,.06),s_eye=.10,s_pup=-.25,st=(.07,-.04,-.05),sr=-8,hips=(0,0,-6*g))),(.60,P(y=.66,op=1.18,u=18,l=8,du=(.05,.06),dl=(.07,-.03),d_pT=(0,.09),s_eye=.13,s_pup=-.32,st=(.09,-.05,-.06),sr=-10,hips=(0,0,-8*g))),(.72,P(y=.69,op=1.2,u=20,l=9,du=(.06,.07),dl=(.08,-.03),d_pT=(0,.10),s_eye=.14,s_pup=-.35,st=(.09,-.05,-.06),sr=-10,hips=(0,0,-8*g))),
       (.79,P(y=.44,op=1.1,u=4,l=-6,d_pT=(0,.12),s_eye=.06,st=(.03,.02,.03))),(HIT,P(y=-.14,op=1.12,u=38,l=44 if F else 30,du=(.06,-.12),dl=(.08,-.06),d_pT=(0,-.12),st=(.12,.02,.03),sr=8,s_pup=.12,hips=(0,0,6*g))),(.93,P(y=-.02,op=1.15,u=14,l=8,d_pT=(0,.08),st=(.15,.06,.0),sr=13)),(1.05,P(y=-.13,op=1.1,u=31,l=37 if F else 25,du=(.05,-.09),dl=(.05,-.04),d_pT=(0,-.04),st=(.12,.02,.03),sr=7,hips=(0,0,5*g))),
       (1.32,P(y=-.10,op=1.0,u=16,l=12,st=(.06,.02,.02))),(c2,P(y=.03,op=.45)),(1.80,P(y=-.012,op=-.08)),(T,{})]
    return E.clip(v,T,E.keys(K,shake(.48,.74)),[(0,v),(c1,PAIR[v]),(c2,v)],meta=dict(snap=.72,hit=HIT))
# ================= 시전: 눈동자를 바늘처럼 조이며 꽃잎을 비틀어 잠그고 떨다가, .98 에 꽃 전체가 터지듯 피며 눈이 앞으로 솟는다 =================
def cast(E,v):
    T,c1,c2=2.30,.925,1.72;S=v=='S';g=G(v)
    if S:
        A=dict(x=-.04,y=.02,hips=5,op=-.10,s_pup=-.25,pT=-3,pUR=-2,pLR=3,pLL=3);Bq=dict(x=-.08,y=-.04,hips=9,chest=3,op=-.20,s_pup=-.45,s_hips=-.07,pT=-8,pUR=-5,pLR=6,pLL=7,d_st1=(.03,.04),d_st2=(0,.05),d_st3=(-.03,.04))
        O=dict(x=.02,y=.20,hips=-2,op=1.18,s_hips=.10,pT=30,pUR=16,pUL=22,pLR=-16,pLL=-34,s_eye=.16,d_eye=(.05,.0),s_pup=.15,d_st1=(-.12,-.08),d_st2=(0,-.12),d_st3=(.12,-.08),st1=-9,st3=9);H9=dict(O,y=.24,pT=25,pUR=13,pUL=17,pLR=-13,pLL=-27,s_hips=.07,s_eye=.10);M=dict(x=0,y=.10,hips=2,op=.52,pT=8,pUR=4,pLR=-5,pLL=-8,s_pup=-.2)
    else:
        A=pose(v,y=.02,op=-.10,s_pup=-.25,u=-4,l=-3,t=0,hips=(5,0,0));Bq=pose(v,y=-.03,op=-.20,s_pup=-.45,s_hips=-.08,u=-9,l=-8,d_pT=(0,-.07),st=(-.03,.04,.05),hips=(9,0,0),chest=5)
        O=pose(v,y=.20,op=1.2,s_hips=.10,u=17,l=11,du=(.05,.06),dl=(.07,-.04),d_pT=(0,.12),s_eye=.18,s_pup=.15,st=(.12,-.03,-.04),sr=-9);H9=dict(O,**pose(v,y=.24,u=13,l=8,s_hips=.07,s_eye=.12));M=pose(v,y=.10,op=.52,s_pup=-.2)
    K=[(0,{}),(.24,A),(.55,Bq),(.86,dict(Bq,s_pup=-.5,s_hips=-.09)),(c1,M),(REL,O),(1.12,H9),(1.26,dict(O,s_hips=.08)),(1.42,H9),(c2,dict(y=.06,op=.45)),(1.98,dict(y=-.015,op=-.08)),(T,{})]
    return E.clip(v,T,E.keys(K,shake(.36,.90,1.8),hot=(.80,.90,1.05,1.2)),[(0,v),(c1,PAIR[v]),(c2,v)],meta=dict(snap=.90,hit=REL))
# ================= 피격: 꽃잎이 덜컥 어긋났다가 하나씩 맞물려 돌아온다 =================
def hit(E,v):
    if v=='S':K=[(0,{}),(.05,dict(x=-.17,y=.03,hips=12,chest=5,op=.10,pT=12,d_pT=(-.05,.05),pUR=-8,d_pUR=(-.02,-.05),pLR=8,d_pLR=(.05,.0),pLL=-8,s_pup=.30,d_st1=(-.06,-.05),d_st2=(.02,-.02),d_st3=(.06,-.05),st1=9,st3=-9)),(.14,dict(x=-.15,y=.02,hips=5,chest=-3,op=-.12,pT=-7,pUR=5,d_pUR=(.02,.01),pLR=-5,s_pup=-.15,d_st1=(.03,.04),d_st3=(-.02,.03),st1=-5,st3=5)),(.27,dict(x=-.07,y=-.03,hips=-4,op=.06,pT=3,pUR=-2,pLR=2,d_st2=(0,-.02))),(.42,dict(x=-.02,hips=1.5,op=-.03,pT=-1)),(.62,{})]
    else:
        g=G(v);K=[(0,{}),(.05,pose(v,x=-.09*g,y=.05,s_hips=-.09*g,hips=(9*g,0,-10*g),chest=5*g,op=.12,pT=9*g,d_pT=(-.06*g,.05),pUR=-11*g,pUL=-8*g,d_pUR=(-.05*g,.03),d_pUL=(.03*g,-.05),pLR=9*g,pLL=9*g,s_pup=.30,d_st1=(-.06,-.05),d_st2=(.01,.03),d_st3=(.05,-.06),st1=9,st3=-9)),(.14,pose(v,x=-.06*g,y=.02,s_hips=-.05*g,hips=(-6*g,0,-4*g),op=-.12,pT=-6*g,pUR=6*g,pUL=5*g,pLR=-5*g,pLL=-4*g,s_pup=-.15,d_st1=(.02,.04),d_st3=(-.02,.04),st1=-5,st3=5)),(.27,pose(v,x=.02*g,y=-.03,hips=(3*g,0,3*g),op=.06,pT=2*g,pUR=-2*g)),(.42,pose(v,hips=(-1*g,0,0),op=-.03)),(.62,{})]
    return E.clip(v,.62,E.keys(K,hot=(0,.01,.5,.6)),[(0,v)],meta={})
# ================= 쓰러짐: 꽃이 억지로 벌컥 벌어지고 빛이 깜박이다 꺼진다 → 받침이 먼저 떨어지고 → 꽃잎이 바깥쪽부터 하나씩 떨어져 눕고 → 식은 눈알이 가운데 내려앉아 기운다 =================
# LAY: 조각 가운데 X(m), 바닥에서 더 띄우기(m), 열린 원화에서 돌린 각도. 높이는 그 각도에서 바닥에 닿도록 저절로 셈한다
LAY=dict(S=dict(st1=(-.52,0,-9),st2=(-.05,0,3),st3=(.44,0,10),pT=(-1.10,.0,152,20),pUR=(-.62,.18,-2,12),pLR=(-.22,.08,-10,12),pLL=(1.10,.0,-40,20),pUL=(1.24,.10,-12,20),eye=(.56,.20,-28),core=(-.3,.0,0)),
         F=dict(st1=(-.60,0,-9),st2=(.02,0,4),st3=(.62,0,8),pT=(1.02,.04,-24,52),pUR=(-1.18,.0,72,35),pUL=(1.42,.0,-75,35),pLR=(-.78,.05,-22,35),pLL=(.80,.05,24,35),eye=(-.02,.0,-16),core=(-.02,.0,62)),
         B=dict(st1=(-.62,0,-9),st2=(0.,0,3),st3=(.62,0,10),pT=(.82,.05,-80,54),pUL=(-1.0,.04,48,38),pUR=(1.35,.0,-60,40),pLL=(-1.12,.0,30,20),pLR=(1.18,.0,-34,20),eye=(-.26,.10,0),core=(0,.0,0)))
FALL=dict(S=dict(pLL=(.72,.98),pT=(.82,1.20),pUL=(.92,1.22),pLR=(1.02,1.28),pUR=(1.10,1.42)),F=dict(pUL=(.74,1.06),pUR=(.86,1.18),pT=(.98,1.34),pLL=(1.06,1.30),pLR=(1.14,1.38)),B=dict(pLL=(.70,.94),pLR=(.78,1.02),pUL=(.88,1.18),pUR=(.98,1.28),pT=(1.02,1.36)))
def death(E,v):
    T=2.9;S=v=='S';h=1. if S else .35;g=G(v);cv=v+'C';W=dict(st1=(.52,.66),st3=(.56,.70),st2=(.58,.72),eye=(1.06,1.42) if v!='B' else (.94,1.22),core=(1.06,1.42) if v!='B' else (1.06,1.34),**FALL[v]);L={}
    for n,(X,up,A,*tl) in LAY[v].items():      # 그 각도로 누웠을 때 가장 낮은 점이 바닥에 닿게. tl 은 바닥에 눕힌 기울기(도)
        tl=tl[0] if tl else 0.;R=E.hull.get((cv,n));a=E.loc[PAIR[v]][n][3];m=Rx(tl)@Rz(DG(a));m=Rz(DG(a+RD(A)-math.atan2(m[1,0],m[0,0])))@m;y9=0. if R is None else -float((m[1]@(R-np.r_[E.ctr[(cv,n)],0.]).T).min())*.96-.03;L[n]=(X,up+y9,A,tl)
    if v=='F':L['core']=(*L['core'][:1],.44,*L['core'][2:]);L['eye']=(*L['eye'][:1],.43,*L['eye'][2:])
    if v=='B':L['eye']=(L['eye'][0],.42,0.,0.)
    K=[(0,{}),(.06,dict(x=-.17*h,y=.05,hips=(12*h,0,0 if S else -9*g),op=.10,s_pup=.3,**({} if S else dict(s_hips=-.06*g)))),(.16,dict(x=-.13*h,y=.03,hips=6*h,op=.52,s_pup=.2)),(.24,dict(x=-.12*h,y=.07,hips=8*h,op=1.12,s_pup=.2,s_eye=.08)),(.34,dict(x=-.11*h,y=.03,hips=5*h,op=.92,s_pup=-.1)),(.42,dict(x=-.10*h,y=.05,hips=(6*h,0,0),op=1.0,chest=(-3*h)))
      ,(.54,dict(x=-.08*h,y=-.02,hips=1*h,op=.94,s_pup=.3)),(.66,dict(x=-.06*h,y=-.25,hips=(-3 if S else 3),op=1.0,s_pup=.35)),(.74,dict(x=-.05*h,y=-.20,hips=(-1 if S else 1),op=1.05,s_pup=.35)),(.86,dict(x=-.04*h,y=-.25,op=1.,s_pup=.35)),(T,dict(y=-.25,op=1.,s_pup=.35))];q=E.keys(K,hot=None,end=99.)
    def f(t):
        c=q(t)
        for n,(a,b) in W.items():
            u=float(np.clip((t-a)/(b-a),0,1));u=u*u*(1.7-.7*u);k=t-b;bo=(.055 if n in PET else .03)*abs(S_(math.pi*k/.15))*math.exp(-k*9)*(k>0);rk=(4. if n in PET else 2.)*S_(k*22)*math.exp(-k*8)*(k>0);X,Y,A,tl=L[n];c['w_'+n]=(u,X,Y+bo,A+rk)
            if n in PET:c[n]=(0.,0.,tl*u)
            if n=='eye':w9=1-ramp(t,b,b+.75);c['w_eye']=(u,X-.05*w9*(1 if v!='B' else 0),Y+bo,A+10*w9+rk)      # 식은 눈알은 조금 더 굴러 기운다
            if n=='core':c['s_core']=-(.18 if v=='F' else .92)*u
        return c
    V9=[(0,v),(.16,PAIR[v]),(.33,cv),(.37,PAIR[v]),(.45,cv),(.52,PAIR[v]),(.56,cv)]
    return E.clip(v,T,f,V9,meta={})
def glow(M,rock=.05,eye=.09):
    """게임이 공격·시전에 맞춰 밝혀 주는 몫(조각마다). 꺼진 한 벌에는 넣지 않는다"""
    for tag,i0,i1 in M.tag:
        v=tag.rsplit('_',1)[-1]
        if v in('S','SA','F','FA','B','BA'):M.GLOW[i0:i1]=0. if tag[:3]=='pup' else (eye if tag[:3]=='eye' else rock)*(1.5 if len(v)==1 else 1.)
def all_clips(K,VIS):
    E=Eng(K);E.VIS=VIS;glow(K.C.M,.13,.12);out={};meta={}
    for v in 'SFB':
        for n,f in dict(idle=idle,walk=walk,atk1=atk1,atk2=atk2,cast=cast,hit=hit,death=death).items():out[n+v],meta[n+v]=f(E,v)
    if os.environ.get('DEV'):      # 벌어지는 몫을 0→1.2 로 훑어 보는 시험 동작(배포판에는 넣지 않는다)
        for v in 'SFB':out['op'+v],meta['op'+v]=E.clip(v,1.2,lambda t:dict(op=t),[(0,v),(.5,PAIR[v])],meta={})
    return out,meta
