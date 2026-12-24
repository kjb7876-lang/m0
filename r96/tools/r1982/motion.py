"""R1982 늪에서 되살아난 혼령체 동작: 물속처럼 흔들리며 떠다니다가, 두 손을 가슴으로 거두고 몸을 던져 빛나는 갈퀴를 뻗는다."""
from flo import *
import model as m
H=Flo(m.R,base=dict(hip=V(0,.165,0),hipR=V(8,-10,0),spi=V(5,-2,0),che=V(7,-3,0),hed=V(-15,13,0),aR=V(0,0,0,.4,0),aL=V(0,0,0,.4,0)),spr={'ra':('chest',.30,2.3,.45,13),'rb':('ra',.32,1.9,.40,22)})
idle,IT=H.fidle(3.4,.035,1.,8.);walk,WT=H.fwalk(1.36,.040,13.,14.,arm=.03)
TO=lambda d,a,dr,tail:dict(d,**{'a'+a:H.toward(a,d,dr,tail=tail)})
A=H.keyed([(.14,dict(hip=V(0,.03,-.05),hipR=V(-6,0,0),che=V(-4,0,0),hed=V(4,0,0),aR=V(-.02,.10,.05),aL=V(-.02,.06,-.06))),
 (.34,dict(hip=V(0,.050,-.140),hipR=V(-13,-4,0),spi=V(-4,0,0),che=V(-8,-4,0),hed=V(15,2,0),cp=V(8,10,0),aR=V(-.110,.330,.130,.8,-.2),aL=V(-.095,.250,-.230,.8,-.2))),
 (.41,dict(hip=V(0,.054,-.152),hipR=V(-14,-4,0),spi=V(-4,0,0),che=V(-9,-4,0),hed=V(17,2,0),cp=V(8,10,0),aR=V(-.112,.340,.120,.8,-.2),aL=V(-.097,.260,-.240,.8,-.2))),
 (.50,TO(TO(dict(hip=V(0,.0,.190),hipR=V(0,10,0),spi=V(2,3,0),che=V(2,5,0),hed=V(-5,-12,0),cp=V(4,14,0)),'R',(-0.04, 0.05, 1),(.3,.0,)),'L',(-0.06, -0.02, 1),(.3,.0,))),
 (.61,TO(TO(dict(hip=V(0,-.005,.208),hipR=V(1,12,0),spi=V(2,3,0),che=V(2,6,0),hed=V(-6,-14,0),cp=V(6,18,0)),'R',(-0.04, 0.05, 1),(.3,.0,)),'L',(-0.06, -0.02, 1),(.3,.0,))),
 (.79,dict(hip=V(0,.01,.09),hipR=V(5,4,0),hed=V(-6,-4,0),cp=V(6,8,0),aR=V(-.02,.18,.18,.4),aL=V(-.02,.14,.05,.4))),(1.,{})])
hit,HT=H.hit(k=1.1);die,DT=H.fdie(1.5,.17,82,6,add={.62:dict(cp=V(-12,-14,0)),.74:dict(cp=V(-22,-22,0)),.96:dict(cp=V(-46,-27,0)),1.06:dict(cp=V(-44,-25,0)),1.2:dict(cp=V(-46,-27,0))})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
