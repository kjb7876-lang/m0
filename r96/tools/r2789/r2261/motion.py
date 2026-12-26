"""R2261 동작: 떠서 톱니가 돌고, 뒤로 곤두섰다가 뾰족한 끝을 눕혀 온몸으로 찌른다."""
from core import *
from model import R,SD
C=Core(R,lag=dict(t0=(1.9,.42,.55,55,45),t1=(1.6,.38,.55,60,45),t2=(1.4,.36,.5,60,50)),spin={b+q:SD(s) for s,q in ((-1,'R'),(1,'L')) for b in 'gjk'})
def spin(a):return {b+q:(a*k*(-1 if q=='R' else 1),0,0) for q in 'RL' for b,k in (('g',1),('j',-1),('k',1))}
wave=lambda p,a:dict(t0=(a*S_(p),0,a*.5*S_(p,.2)),t1=(a*1.2*S_(p,.18),0,a*.7*S_(p,.38)),t2=(a*1.4*S_(p,.36),0,a*.9*S_(p,.55)))
IT,WK=3.4,1.6
def idle(t):p=t/IT;return C.add(dict(hips=(2*S_(p,.1),5*S_(p,.3),1.6*S_(p,.05),.012*S_(p,.2),.036*S_(p),0)),wave(p,9),spin(360*p))
def walk(t):p=t/WK;return C.add(dict(hips=(12+3*S_(p,.1),4*S_(p,.3),3.5*S_(p,.05),.02*S_(p,.1),.045*S_(p),.02*S_(p,.3)),t0=(12,0,0),t1=(8,0,0)),wave(p,13),spin(360*p))
sp=lambda d,a:{**d,**spin(a)}
atk=C.keyed([(.14,sp(dict(hips=(-10,-10,3,0,.02,-.07),t0=(-10,0,0)),-20)),(.33,sp(dict(hips=(-27,-24,6,-.02,.09,-.20),t0=(-22,0,0),t1=(-16,0,0)),-85)),(.40,sp(dict(hips=(-29,-25,6,-.02,.09,-.23),t0=(-16,0,0),t1=(-12,0,0)),-95)),
 (.50,sp(dict(hips=(45,6,-3,.0,-.10,.50),t0=(28,0,0),t1=(24,0,0),t2=(18,0,0)),70)),(.60,sp(dict(hips=(49,8,-3,.0,-.13,.53),t0=(12,0,0),t1=(18,0,0),t2=(20,0,0)),180)),(.78,sp(dict(hips=(18,3,-1,0,-.03,.22),t0=(-6,0,0),t1=(-4,0,0)),290)),(1.,{})])
_a=atk
def atk(t):   # 톱니는 한 바퀴를 다 돌아 제자리로
    o=_a(t);k=float(smooth((t-.72)/.28))
    for q in 'RL':
        for b,g in (('g',1),('j',-1),('k',1)):o[b+q][0]=np.interp(t,[0,.40,.50,.60,1.],[0,-60,60,150,360])*g*(-1 if q=='R' else 1)
    return o
hit=C.keyed([(.06,dict(hips=(-20,9,7,.02,.03,-.11),t0=(22,0,8),t1=(16,0,6))),(.15,dict(hips=(-9,5,-4,.01,-.01,-.09),t0=(-12,0,-6))),(.29,dict(hips=(3,-2,1,0,.005,-.02))),(.44,{})])
D0=-(CBy:=R.J['hips'][1])+.30
die=C.keyed([(.12,dict(hips=(-22,8,8,.02,.05,-.10),t0=(18,0,6))),(.34,dict(hips=(6,3,-6,0,.0,-.05),t0=(-14,0,0))),(.64,dict(hips=(40,8,-14,.02,D0*.82,.06),t0=(14,0,0))),(.80,dict(hips=(60,12,-24,.03,D0,.12),t0=(6,0,0),t1=(4,0,0))),(.90,dict(hips=(57,12,-21,.03,D0+.03,.13))),(1.04,dict(hips=(62,12,-26,.03,D0,.14),t0=(4,0,0),t1=(2,0,0),t2=(0,0,0))),(1.6,dict(hips=(62,12,-26,.03,D0,.14)))],True)
C.CLIP=[('Idle',idle,IT,True),('Walk',walk,WK,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',die,1.6,False)];LOG,LIFT=C.LOG,C.LIFT
def author(R_,verbose=True):return C.author(verbose)
