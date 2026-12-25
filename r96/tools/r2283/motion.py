"""R2283 방벽 돌진체 동작: 네 발을 엇갈려 무겁게 걷고, 뒤로 웅크려 쟁기를 쳐들었다가 온몸으로 들이받는다."""
from mech import *
from model import R,LEG,FT
C=Walker(R,LEG,FT);IT,WT=3.0,1.1;KN=('kbR','kfL','kbL','kfR')
def idle(t):
    p=t/IT;return C.add(dict(hips=(1.2*S_(p,.1),0,1.0*S_(p,.35),0,.014*S_(2*p),0),ram=(-2.2+2.2*S_(p,.25),3.*S_(p,.0),0),sh=(1.6*S_(2*p,.2),0,0)))
def walk(t):
    p=t/WT;o=dict(hips=(3.2*S_(2*p,.1),2.5*S_(p,.1),4.5*S_(p,.18),.018*S_(p,.2),.006+.030*S_(2*p,.30),0),ram=(-6.+5.*S_(2*p,.32),4*S_(p,.4),-2*S_(p,.3)),sh=(4*S_(2*p,.4),0,2*S_(p,.4)))
    for i,n in enumerate(KN):z,y,a=step(p+(0,.05,.5,.55)[i],.165,.125);o[n]=(0,a,0,0,y,z)
    return C.add(o)
F=lambda **k:k
def feet(b,f,yb=0.,yf=0.,ab=0.,af=0.):return dict(kbR=(0,ab,0,0,yb,b),kbL=(0,ab,0,0,yb,b),kfR=(0,af,0,0,yf,f),kfL=(0,af,0,0,yf,f))
atk=C.keyed([(.14,dict(hips=(-3,0,0,0,-.03,-.08),ram=(4,0,0),**feet(0,0))),(.32,dict(hips=(-9,0,0,0,-.085,-.90),ram=(-15,0,0),sh=(-6,0,0),**feet(-.10,-.24,0,0))),(.40,dict(hips=(-11,0,0,0,-.10,-1.05),ram=(-19,0,0),sh=(-7,0,0),**feet(-.10,-.24))),
 (.45,dict(hips=(-6,0,0,0,.03,-.74),ram=(-10,0,0),sh=(2,0,0),**feet(.02,.10,0,.16,0,-20))),(.50,dict(hips=(4,0,0,0,.02,-.50),ram=(-9,0,0),sh=(7,0,0),**feet(.04,.24,0,.0))),
 (.58,dict(hips=(5,0,0,0,-.02,-.49),ram=(-10,0,0),sh=(5,0,0),**feet(.10,.24,.02,0,12))),(.66,dict(hips=(3,0,0,0,-.02,-.40),ram=(-4,0,0),sh=(-3,0,0),**feet(.12,.22,.04,0,0))),(.82,dict(hips=(0,0,0,0,.01,-.15),ram=(-3,0,0),**feet(.03,.08,0,.05))),(1.,{})])
hit=C.keyed([(.06,dict(hips=(-6,3,7,.02,.035,-.10),ram=(-15,6,6),sh=(9,0,0),**feet(-.02,-.05,0,.07))),(.15,dict(hips=(2,0,-4,0,-.045,-.06),ram=(-3,-2,-4),sh=(-4,0,0),**feet(-.02,-.05))),(.28,dict(hips=(0,0,1,0,.005,-.02),ram=(-2,0,1),**feet(0,-.02))),(.44,{})])
splay=lambda a,y=0.:dict(kbR=(0,0,14*a,-.16*a,y,-.10*a),kbL=(0,0,-14*a,.16*a,y,-.04*a),kfR=(0,0,16*a,-.18*a,y,.06*a),kfL=(0,0,-16*a,.18*a,y,.12*a))
die=C.keyed([(.12,dict(hips=(-8,4,6,.02,.05,-.08),ram=(-18,6,4),sh=(8,0,0),**splay(.1))),(.32,dict(hips=(2,2,-6,0,-.03,-.03),ram=(-9,0,0),**splay(.35))),(.56,dict(hips=(-6,3,5,0,-.19,.0),ram=(-16,-3,0),sh=(6,0,0),**splay(.8))),
 (.72,dict(hips=(-11,6,21,-.06,-.33,.02),ram=(-20,-6,4),sh=(12,0,0),**splay(1.6))),(.84,dict(hips=(-6,6,16,-.05,-.35,.02),ram=(-26,-6,4),sh=(4,0,0),**splay(1.75))),(1.0,dict(hips=(-5,8,22,-.07,-.40,.02),ram=(-24,-10,9),sh=(10,0,0),**splay(1.9,.0))),(1.6,dict(hips=(-5,8,22,-.07,-.40,.02),ram=(-24,-10,9),sh=(10,0,0),**splay(1.9,.0)))],True)
C.CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',die,1.6,False)];LOG,LIFT=C.LOG,C.LIFT
def author(R_,verbose=True):
    o=C.author(verbose)
    if verbose and C.over:print('다리 모자람',C.over)
    return o
