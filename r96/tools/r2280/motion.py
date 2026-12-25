"""R2280 낫팔 잠복체 동작: 구부정하게 성큼 걷고, 바짝 웅크려 두 낫을 뒤로 감았다가 튀어 나가며 엇갈려 벤다."""
from mech import *
from model import R,LEG,FT,TOE
C=Beast(R,LEG,FT,TOE);IT,WT=2.8,.96
def arm(s,a,b,c,d,ya=0.,za=0.):return {'a'+s:(a,ya,za),'b'+s:(b,0,0),'c'+s:(c,0,0),'d'+s:(d,0,0)}
def ft(r=0.,l=0.,yr=0.,yl=0.,ar=0.,al=0.,x=0.):return dict(kR=(0,ar,0,-x,yr,r),kL=(0,al,0,x,yl,l))
S0=ft(-.22,.27)
BASE=dict(hips=(0,0,0,0,-.06,0),**S0)   # 쉬는 자세: 두 발을 앞뒤로 벌려 딛고 조금 낮춘 몸. 모든 동작이 여기서 시작해 여기로 돌아온다
def rel(d):
    d={k:list(v)+[0]*(6-len(v)) for k,v in d.items()}
    for k,b in BASE.items():
        if k in d:d[k]=[x-y for x,y in zip(d[k],list(b)+[0]*(6-len(b)))]
    return d
def keys(K,hold=False):
    e=K[-1][0];f=C.keyed([(t,rel(d)) for t,d in K if t>0 and (hold or t<e)]+([] if hold else [(e,{})]),hold);return lambda t:C.add(f(t),BASE)
def idle(t):
    p=t/IT;return C.add(dict(hips=(1.2*S_(p,.1),0,1.*S_(p,.3),0,-.012+.012*S_(p),0),chest=(2.4*S_(p,.18),2*S_(p,.05),0),head=(2.5*S_(p,.34),4*S_(p,.1),2*S_(p,.2)),crest=(3*S_(p,.45),0,0)),arm('R',4*S_(p,.15),6*S_(p,.28),5*S_(p,.38),5*S_(p,.5)),arm('L',-4*S_(p,.05),-6*S_(p,.2),-5*S_(p,.33),6*S_(p,.45)),BASE)
def walk(t):
    p=t/WT;o=dict(hips=(4*S_(2*p,.1),5*S_(p,.0),4*S_(p,.18),.022*S_(p,.2),-.045+.032*S_(2*p,.18),0),chest=(4+3.5*S_(2*p,.22),-9*S_(p,.02),-3*S_(p,.2)),head=(-3-4*S_(2*p,.3),6*S_(p,.05),0),crest=(5*S_(2*p,.42),0,0))
    for n,ph in (('kR',0.),('kL',.5)):z,y,a=step(p+ph,.33,.23,.58);o[n]=(0,(max(0.,-z/.33-.35)*20 if y==0 else 26*min(1.,y/.12)),0,0,y,z)
    return C.add(o,arm('R',-7+9*S_(p,.45),-4+9*S_(p,.55),-2+7*S_(p,.62),-8+8*S_(p,.7)),arm('L',10*S_(p,.95),12*S_(p,.05),8*S_(p,.12),10*S_(p,.2)))
atk=keys([(0.,S0),(.14,dict(hips=(3,0,0,0,-.08,-.06),chest=(4,-6,0),head=(-3,4,0),**arm('R',2,6,4,2,0,-26),**arm('L',-10,-12,-8,-14),**S0)),
 (.32,dict(hips=(8,-10,0,0,-.17,-.34),chest=(8,-16,0),head=(-14,20,0),crest=(10,0,0),**arm('R',10,32,18,30,0,-34),**arm('L',-34,-30,-20,-44),**ft(-.20,.16))),(.40,dict(hips=(9,-12,0,0,-.20,-.40),chest=(9,-20,0),head=(-17,26,0),crest=(14,0,0),**arm('R',12,38,20,38,0,-42),**arm('L',-40,-36,-24,-52),**ft(-.20,.16))),
 (.455,dict(hips=(4,4,0,0,-.04,-.24),chest=(0,8,0),head=(-4,-8,0),crest=(-8,0,0),**arm('R',-14,16,8,-6,0,-46),**arm('L',-12,-6,-10,-46),**ft(-.14,.22,0,.12,13,-14))),
 (.50,dict(hips=(11,14,0,0,-.12,-.14),chest=(13,22,0),head=(-18,-26,0),crest=(-14,0,0),**arm('R',-12,-22,-6,-26,0,-10),**arm('L',30,16,-8,-44),**ft(-.12,.30,.0,.0,13))),
 (.58,dict(hips=(12,18,0,0,-.15,-.13),chest=(15,28,0),head=(-18,-32,0),crest=(-6,0,0),**arm('R',-20,-32,-14,-34),**arm('L',33,15,-14,-46),**ft(-.12,.30,.0,.0,13))),
 (.70,dict(hips=(6,6,0,0,-.08,-.10),chest=(6,8,0),head=(-8,-8,0),crest=(6,0,0),**arm('R',-6,-8,0,-6),**arm('L',18,10,-4,-16),**ft(-.04,.28,.05,0,16))),(.86,dict(hips=(1,0,0,0,-.04,.02),chest=(1,0,0),**arm('R',-2,-2,0,-4),**arm('L',4,3,2,3),**ft(-.18,.27,0,.02))),(1.,S0)])
hit=keys([(0.,S0),(.06,dict(hips=(-6,8,8,.03,-.03,-.10),chest=(-14,14,8),head=(-18,-10,10),crest=(-16,0,0),**arm('R',-16,-20,-14,-20),**arm('L',-18,-22,-16,-22),**ft(-.20,.20,0,.05))),(.15,dict(hips=(3,-2,-4,.02,-.07,-.07),chest=(7,-4,-4),head=(10,4,-6),crest=(12,0,0),**arm('R',-8,-2,0,-8),**arm('L',8,10,8,12),**ft(-.20,.20))),(.28,dict(hips=(0,0,1,0,-.04,-.02),chest=(-2,0,0),**arm('R',-3,-4,-3,-4),**arm('L',-3,-4,-3,-4),**ft(-.18,.22))),(.44,S0)])
def fold(a):return dict(kR=(0,-34*a,-30*a,-.14*a,0,-.22+.42*a),kL=(0,-34*a,26*a,.12*a,0,.27-.01*a))
LAY={'R':((-14,-9,23),(22,-22,38),(-4,23,46),(-20,-6,48)),'L':((-27,-80,-13),(-29,18,-11),(65,19,-10),(-71,11,34))}   # 두 낫이 바닥에 눕는 각(바닥 높이에 맞춰 풀어 둔 값)
def lay(s,q,_=1):return {k+s:tuple(v*q for v in a) for k,a in zip('abcd',LAY[s])}
D0=dict(hips=(8,4,-46,-.10,-.665,.02),chest=(24,4,-20),head=(-22,-8,-14),crest=(-9,0,0))
die=keys([(0.,S0),(.12,dict(hips=(-5,4,4,.02,-.02,-.08),chest=(-16,6,4),head=(-20,0,6),crest=(-16,0,0),**arm('R',-24,-28,-20,-26),**arm('L',-20,-26,-20,-30),**S0)),(.34,dict(hips=(6,0,-6,0,-.18,-.04),chest=(12,0,-6),head=(8,0,-8),crest=(10,0,0),**lay('R',.35,1),**lay('L',.3,1),**fold(.3))),
 (.60,{**D0,'hips':(8,4,-34,-.08,-.60,.02),'head':(-36,-6,-8),'crest':(-20,0,0),**lay('R',.9,1),**lay('L',.85,1),**fold(.85)}),(.74,{**D0,'crest':(-4,0,0),**lay('R',1.04,1),**lay('L',1.05,1),**fold(1.)}),
 (.86,{**D0,'hips':(7,4,-42,-.10,-.645,.02),'crest':(-13,0,0),**lay('R',.97,1),**lay('L',.96,1),**fold(1.)}),(1.0,{**D0,**lay('R',1.,1),**lay('L',1.,1),**fold(1.)}),(1.5,{**D0,**lay('R',1.,1),**lay('L',1.,1),**fold(1.)})],True)
C.CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',die,1.5,False)];LOG,LIFT=C.LOG,C.LIFT
def author(R_,verbose=True):
    if verbose:
        for nm,f,T,_ in C.CLIP:
            C.over={};[C.solve(f(T*i/40)) for i in range(41)]
            if C.over:print('다리 모자람',nm,{k:round(float(v),3) for k,v in C.over.items()})
    return C.author(verbose)
