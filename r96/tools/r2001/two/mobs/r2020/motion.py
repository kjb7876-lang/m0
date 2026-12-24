"""R2020 불길 속의 용 동작: 꼬리 망토를 끌며 성큼성큼 걷고, 몸을 낮춰 움츠렸다가 왼 발톱을 앞으로 길게 뻗으며 파고든다. 망토는 늦게 따라와 뒤로 치솟는다."""
from hum import *
import model as m
H=Hum(m.R,base=dict(hip=V(0,-.030,0),hipR=V(4,0,0),spi=V(2,0,0),che=V(2,0,0),hed=V(-5,0,0),lR=V(.0,0,-.40,32,4),lL=V(.0,0,.28,0,6)),spr={'ca2':('ca1',.30,1.9,.40,40)})
idle,IT=H.idle(3.0,1.1,1.0,1.0,add=lambda p:dict(cp=V(5*S_(p,.1),4*S_(p,.3),3*S_(p,.2)),aL=V(.0,.006*S_(p),.02*S_(p,.2)),aR=V(.0,.0,-.012*S_(p,.2))));walk,WT=H.walk(1.05,.43,.100,.60,.040,.020,7,11,2.8,.095,0,8,toe=40,bz=-.065,heel=20)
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
 (.40,G(dict(hip=V(0,-.07,-.15),hipR=V(-6,30,0),spi=V(-4,14,0),che=V(-5,18,0),hed=V(4,-52,0),lL=V(0,.09,.02,-10),lR=V(0,0,.02,-6),cp=V(-10,0,0)),(.36,1.56,-.48,.9),(-.14,1.14,.36,.6))),
 BK(.50,G(dict(hip=V(0,-.175,.20),hipR=V(24,-22,0),spi=V(10,-9,0),che=V(8,-13,0),hed=V(-34,36,0),lL=V(0,0,.20,0),cp=V(36,16,0)),(.10,.98,1.02,.4),(-.46,1.16,-.22,.9))),
 BK(.57,G(dict(hip=V(0,-.185,.215),hipR=V(26,-24,0),spi=V(11,-10,0),che=V(9,-14,0),hed=V(-36,40,0),lL=V(0,0,.20,0),cp=V(40,26,0)),(.0,.84,1.0,.4),(-.46,1.18,-.26,.9))),
 BK(.70,G(dict(hip=V(0,-.13,.20),hipR=V(17,-14,0),spi=V(8,-6,0),che=V(7,-8,0),hed=V(-26,22,0),lL=V(0,0,.20,0),cp=V(20,16,0)),(.04,.80,.86,.3),(-.42,1.02,-.08,.6))),
 (.85,dict(hip=V(0,-.04,.09),hipR=V(6,-4,0),spi=V(3,-2,0),che=V(3,-2,0),hed=V(-9,6,0),aL=V(-.03,.05,.12,.1),aR=V(.02,.03,-.03,.1),lL=V(0,.04,.10,4),lR=V(0,.01,-.03,6),cp=V(6,5,0))),
 (.94,dict(hip=V(0,-.01,.02),lL=V(0,.02,.03,2),lR=V(0,0,0,0))),(1.,{})])
hit,HT=H.hit(k=1.1,add={.06:dict(cp=V(4,10,0)),.15:dict(cp=V(8,-2,0))});die,DT=H.die_front(yaw=6.,add={.70:dict(cp=V(4,4,0)),.90:dict(cp=V(-14,-4,0)),1.00:dict(cp=V(-20,-6,2)),1.24:dict(cp=V(-22,-6,2))})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
