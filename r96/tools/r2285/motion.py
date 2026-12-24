"""R2285 변이된 사냥개 괴수 동작: 네발로 성큼성큼 걷고, 엉덩이를 낮춰 웅크렸다가 앞발을 들고 뛰어들어 문다."""
from mech import *
from model import R,LEG,FT,TOE
C=Beast(R,LEG,FT,TOE);IT,WT=2.6,.84;KN=('krR','kfR','krL','kfL')
tail=lambda a,b,p,s=1.:{'t%d'%i:(a+b*S_(p,.1+.12*i),s*9*S_(p,.05+.14*i),0) for i in range(4)}
def idle(t):
    p=t/IT;return C.add(dict(hips=(1.0*S_(p,.1),0,.8*S_(p,.3),0,-.012+.008*S_(p),0),chest=(1.8*S_(p,.15),1.2*S_(p,.0),0),neck=(3+3.2*S_(p,.3),4*S_(p,.05),0),head=(-2+3.*S_(p,.42),5*S_(p,.12),2*S_(p,.2)),jaw=(5+5*S_(2*p,.1),0,0)),tail(-1,3,p))
def walk(t):
    p=t/WT;o=dict(hips=(4.5*S_(p,.05),2.5*S_(p,.1),2.5*S_(p,.2),0,-.02+.030*S_(2*p,.15),0),chest=(-5.5*S_(p,.12),-3*S_(p,.1),-2*S_(p,.2)),neck=(4+6*S_(2*p,.3),0,0),head=(-3-5*S_(2*p,.36),3*S_(p,.2),0),jaw=(8+5*S_(2*p,.2),0,0),**tail(-6,7,2*p,1.3))
    for n,ph in zip(KN,(0.,.22,.5,.72)):z,y,a=step(p+ph,.235,.115,.56);lift=max(0.,-z/.235-.45)*34 if y==0 else 0.;o[n]=(0,lift+(30*min(1.,y/.08) if y else 0.),0,0,y,z+(.02 if n[1]=='r' else -.0))
    return C.add(o)
def ft(r=0.,f=0.,yr=0.,yf=0.,ar=0.,af=0.,sx=0.):return dict(krR=(0,ar,0,-sx,yr,r-.03),krL=(0,ar,0,sx,yr,r+.05),kfR=(0,af,0,-sx,yf,f+.03),kfL=(0,af,0,sx,yf,f-.04))
atk=C.keyed([(.14,dict(hips=(2,0,0,0,-.05,-.08),chest=(2,0,0),neck=(-6,0,0),head=(4,0,0),jaw=(6,0,0),**ft(0,0),**tail(8,0,0))),
 (.32,dict(hips=(-7,0,0,0,-.17,-.26),chest=(13,0,0),neck=(-16,0,0),head=(14,0,0),jaw=(20,0,0),**ft(-.02,-.05),**tail(18,0,0))),(.39,dict(hips=(-8,0,0,0,-.19,-.31),chest=(15,0,0),neck=(-20,0,0),head=(16,0,0),jaw=(26,0,0),**ft(-.02,-.05,0,0,8),**tail(22,0,0))),
 (.455,dict(hips=(-20,0,0,0,.03,-.05),chest=(-12,0,0),neck=(-10,0,0),head=(-10,0,0),jaw=(46,0,0),**ft(-.04,.16,0,.30,30,-46),**tail(-14,0,0))),
 (.50,dict(hips=(-15,0,0,0,.06,.14),chest=(-10,0,0),neck=(9,0,0),head=(14,0,0),jaw=(9,0,0),**ft(.0,.31,0,.34,38,-52),**tail(-18,0,0))),
 (.57,dict(hips=(-10,0,0,0,.02,.16),chest=(-6,0,0),neck=(14,6,8),head=(14,8,12),jaw=(3,0,0),**ft(.03,.32,0,.20,34,-34),**tail(-10,0,0))),
 (.66,dict(hips=(3,0,0,0,-.07,.10),chest=(5,0,0),neck=(8,-6,-8),head=(6,-8,-10),jaw=(5,0,0),**ft(.08,.20,.03,0,10,0),**tail(6,0,0))),(.84,dict(hips=(1,0,0,0,-.02,.03),chest=(1,0,0),neck=(-2,0,0),jaw=(8,0,0),**ft(.02,.05,.03,.04),**tail(4,0,0))),(1.,dict(jaw=(5,0,0)))])
hit=C.keyed([(.06,dict(hips=(3,-4,-6,.03,-.05,-.10),chest=(-9,-8,-6),neck=(-22,-14,-8),head=(-16,-12,-10),jaw=(34,0,0),**ft(-.02,-.04,0,.05,0,-10),**tail(-22,0,0))),(.15,dict(hips=(-2,2,3,.02,-.07,-.07),chest=(6,3,3),neck=(12,6,4),head=(10,5,6),jaw=(12,0,0),**ft(-.02,-.05),**tail(16,0,0))),(.28,dict(hips=(0,0,0,0,-.02,-.02),neck=(-4,0,0),head=(-2,0,0),jaw=(7,0,0),**ft(0,-.02))),(.44,dict(jaw=(5,0,0)))])
def lie(a,**k):   # 오른쪽 옆구리를 대고 눕는다: 발을 왼쪽(+X)으로 뻗는다
    return dict(krR=(0,0,-70*a,.42*a,.05*a,-.12*a),krL=(0,0,-70*a,.24*a,.20*a,.04*a),kfR=(0,0,-70*a,.40*a,.05*a,.16*a),kfL=(0,0,-70*a,.22*a,.20*a,.02*a),**k)
die=C.keyed([(.12,dict(hips=(-4,2,4,.02,.03,-.08),chest=(-10,4,4),neck=(-26,8,6),head=(-18,6,6),jaw=(38,0,0),**ft(0,0,0,.12,0,-18),**tail(-20,0,0))),(.32,dict(hips=(3,0,-10,-.02,-.13,-.03),chest=(6,0,-4),neck=(10,0,-6),head=(6,0,-6),jaw=(16,0,0),**ft(0,.02),**tail(10,0,0))),
 (.58,dict(hips=(1,2,-52,-.10,-.36,0.),chest=(3,0,-8),neck=(6,-4,-6),head=(-4,-6,-6),jaw=(22,0,0),**lie(.75),**tail(4,0,0))),(.76,dict(hips=(0,3,-86,-.16,-.525,0.),chest=(2,0,-4),neck=(-8,6,4),head=(-14,4,8),jaw=(34,0,0),**lie(1.),**tail(-8,0,0))),
 (.88,dict(hips=(0,3,-78,-.15,-.50,0.),chest=(2,0,-2),neck=(-4,-2,-4),head=(-8,-4,-6),jaw=(26,0,0),**lie(1.),**tail(-2,0,0))),(1.02,dict(hips=(0,3,-87,-.16,-.53,0.),chest=(2,0,-4),neck=(-8,3,2),head=(-14,4,4),jaw=(30,0,0),**lie(1.),**tail(-6,0,0))),(1.5,dict(hips=(0,3,-87,-.16,-.53,0.),chest=(2,0,-4),neck=(-6,3,2),head=(-12,4,4),jaw=(24,0,0),**lie(1.),**tail(-4,0,0)))],True)
C.CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',die,1.5,False)];LOG,LIFT=C.LOG,C.LIFT
def author(R_,verbose=True):
    o=C.author(verbose)
    if verbose and C.over:print('다리 모자람',C.over)
    return o
