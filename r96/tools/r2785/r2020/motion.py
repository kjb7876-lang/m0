"""R2020 불길 속의 용 동작: 꼬리 망토를 끌며 성큼성큼 걷고, 몸을 낮춰 움츠렸다가 왼 발톱을 앞으로 길게 뻗으며 파고든다. 망토는 늦게 따라와 뒤로 치솟는다."""
from hum import *
import model as m
from scipy.spatial.transform import Rotation as Ro
def xf(s,c,P,W,fk,q):
    """파고들 때 망토는 몸이 비틀려도 늘 진행 반대쪽으로 길게 날린다: x = (날리는 정도, 들리는 각, 옆으로 도는 각)"""
    k=float(np.clip(c['x'][0],0,1))
    if k<=0:return
    l1,l2=W['ca0'].T@W['ca1'],W['ca1'].T@W['ca2'];T=Ry(c['x'][2])@Rx(c['x'][1]);d=Ro.from_matrix(W['ca0'].T@T).as_rotvec();g=Ro.from_rotvec(d*k).as_matrix();fk('ca0',Rw=W['ca0']@g,p=P['ca0']);mix_=lambda l:Ro.from_rotvec(Ro.from_matrix(l).as_rotvec()*(1-.6*k)).as_matrix();fk('ca1',mix_(l1));fk('ca2',mix_(l2))
H=Hum(m.R,xf=xf,base=dict(hip=V(0,-.030,0),hipR=V(4,0,0),spi=V(2,0,0),che=V(2,0,0),hed=V(-5,0,0),lR=V(.0,0,-.40,32,4),lL=V(.0,0,.28,0,6)),spr={'ca2':('ca1',.30,1.9,.40,40)})
idle,IT=H.idle(3.0,1.1,1.0,1.0,add=lambda p:dict(cp=V(5*S_(p,.1),4*S_(p,.3),3*S_(p,.2)),x=V(.28,9+4*S_(p,.2),3*S_(p,.1)),aL=V(.0,.006*S_(p),.02*S_(p,.2)),aR=V(.0,.0,-.012*S_(p,.2))));walk,WT=H.walk(1.05,.43,.100,.60,.040,.020,7,11,2.8,.095,0,8,toe=40,bz=-.065,heel=20,add=lambda p:dict(x=V(.80,28+5*S_(2*p,.2),4*S_(p,.1))))
def BK(t,d,pitch=40.,ext=.965):return (t,dict(d,lR=H.back(d,pitch,ext)))
def G(d,L=None,Rt=None):
    """손이 갈 자리를 세상 좌표로 적으면 그 자세의 가슴 기준 값으로 바꾼다"""
    P,W=H.solve(H.mk(**d));o=dict(d)
    for n,k,T in (('aL','L',L),('aR','R',Rt)):
        if T is None:continue
        q=W['chest'].T@(V(*T[:3])-P['chest'])-(m.R.J['hand'+k]-m.R.J['chest']);o[n]=V(q[0]*SX[k],q[1],q[2],*T[3:])
    return o
A=H.keyed([(0,{}),(.14,dict(hip=V(0,-.02,-.05),hipR=V(1,9,0),spi=V(0,5,0),che=V(-1,8,0),hed=V(-2,-14,0),aL=V(.06,.16,-.10,.6),aR=V(.02,.05,.08,.4),lL=V(0,0,-.02,0),lR=V(0,0,.02,-4),cp=V(6,6,0))),
 (.25,G(dict(hip=V(0,-.13,-.10),hipR=V(8,22,0),spi=V(5,10,0),che=V(6,14,0),hed=V(-14,-38,0),lL=V(0,.01,-.03,-3),lR=V(0,0,.02,-4),cp=V(14,10,0)),(.38,1.14,-.40,.8),(-.12,1.04,.30,.6))),
 (.40,G(dict(hip=V(0,-.07,-.15),hipR=V(-6,30,0),spi=V(-4,14,0),che=V(-5,18,0),hed=V(4,-52,0),lL=V(0,.09,.02,-10),lR=V(0,0,.02,-6),cp=V(-10,0,0),x=V(.5,28,14)),(.36,1.56,-.48,.9),(-.14,1.14,.36,.6))),
 BK(.50,G(dict(hip=V(0,-.265,.16),hipR=V(36,-22,0),spi=V(10,-9,0),che=V(8,-13,0),hed=V(-44,36,0),lL=V(0,0,.24,0),cp=V(0,6,0),x=V(1,30,14)),(.06,.84,1.06,.25),(-.46,1.04,-.42,.6))),
 BK(.57,G(dict(hip=V(0,-.275,.17),hipR=V(38,-24,0),spi=V(11,-10,0),che=V(9,-14,0),hed=V(-46,40,0),lL=V(0,0,.24,0),cp=V(0,6,0),x=V(1,34,14)),(.0,.76,1.04,.25),(-.46,1.06,-.46,.6))),
 BK(.70,G(dict(hip=V(0,-.17,.18),hipR=V(17,-14,0),spi=V(8,-6,0),che=V(7,-8,0),hed=V(-26,22,0),lL=V(0,0,.20,0),cp=V(0,6,0),x=V(.8,20,10)),(.04,.80,.86,.3),(-.42,1.02,-.08,.6))),
 (.85,dict(hip=V(0,-.04,.09),hipR=V(6,-4,0),spi=V(3,-2,0),che=V(3,-2,0),hed=V(-9,6,0),aL=V(-.03,.05,.12,.1),aR=V(.02,.03,-.03,.1),lL=V(0,.04,.10,4),lR=V(0,.01,-.03,6),cp=V(6,5,0),x=V(0,10,6))),
 (.94,dict(hip=V(0,-.01,.02),lL=V(0,.02,.03,2),lR=V(0,0,0,0))),(1.,{})])
hit,HT=H.hit(k=1.1,add={.06:dict(cp=V(4,10,0),x=V(.6,22,0)),.15:dict(cp=V(8,-2,0),x=V(.6,18,0))});die,DT=H.die_front(yaw=6.,add={.70:dict(cp=V(4,4,0)),.90:dict(cp=V(-14,-4,0)),1.00:dict(cp=V(-20,-6,2)),1.24:dict(cp=V(-22,-6,2))})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
