"""R2010 얼굴 없는 남자의 박수 동작: 느린 박수를 치며 다가와, 두 팔을 활짝 벌렸다가 앞으로 길게 내뻗으며 한 번 크게 손뼉을 친다."""
from hum import *
import model as m
H=Hum(m.R,base=dict(hip=V(0,-.004,0),hipR=V(0,0,0),spi=V(1,0,0),che=V(2,0,0),hed=V(0,0,0),lR=V(.0,0,-.018,0,6),lL=V(.0,0,.018,0,6)))
cl=lambda q:max(0.,math.sin(TAU*q))**3   # 손이 벌어지는 정도
def clap(n,g=.055):return lambda p:dict(aR=V(-.030+g*cl(n*p),-.010*cl(n*p),0),aL=V(-.030+g*cl(n*p),-.010*cl(n*p),0))
idle,IT=H.idle(2.8,1.1,.9,1.3,add=lambda p:{**clap(2)(p),'hed':V(0,0,5*S_(p,.1))});walk,WT=H.walk(1.05,.20,.075,.60,.018,.018,3,5,2.2,.0,0,0,add=clap(2,.050))
UP=dict(aR=V(-.030,0,0),aL=V(-.030,0,0))
A=H.keyed([(0,UP),(.16,dict(hip=V(0,-.012,-.04),hipR=V(-4,0,0),spi=V(-4,0,0),che=V(-6,0,0),hed=V(4,0,6),aR=V(.14,.02,.0,.5),aL=V(.14,.02,.0,.5))),
 (.34,dict(hip=V(0,-.035,-.10),hipR=V(-9,0,0),spi=V(-7,0,0),che=V(-11,0,0),hed=V(12,0,10),aR=V(.40,.06,-.05,.9),aL=V(.40,.06,-.05,.9),lL=V(0,.03,.06,-6),lR=V(0,0,-.05,0))),
 (.42,dict(hip=V(0,-.040,-.115),hipR=V(-10,0,0),spi=V(-8,0,0),che=V(-12,0,0),hed=V(13,0,11),aR=V(.43,.07,-.07,.9),aL=V(.43,.07,-.07,.9),lL=V(0,.07,.12,-8),lR=V(0,0,-.05,2))),
 (.50,dict(hip=V(0,-.075,.17),hipR=V(6,0,0),spi=V(6,0,0),che=V(5,0,0),hed=V(-11,0,-4),aR=V(-.052,.300,.405,.3),aL=V(-.052,.300,.405,.3),lL=V(0,0,.27,0),lR=V(0,0,-.10,24))),
 (.55,dict(hip=V(0,-.078,.18),hipR=V(7,0,0),spi=V(7,0,0),che=V(6,0,0),hed=V(-13,0,-4),aR=V(-.036,.300,.400,.3),aL=V(-.036,.300,.400,.3),lL=V(0,0,.27,0),lR=V(0,0,-.10,26))),
 (.64,dict(hip=V(0,-.076,.18),hipR=V(6,0,0),spi=V(6,0,0),che=V(5,0,0),hed=V(-11,0,-4),aR=V(-.052,.295,.400,.3),aL=V(-.052,.295,.400,.3),lL=V(0,0,.27,0),lR=V(0,0,-.10,26))),
 (.80,dict(hip=V(0,-.040,.10),hipR=V(4,0,0),spi=V(3,0,0),che=V(3,0,0),hed=V(-5,0,0),aR=V(-.02,.10,.16,.2),aL=V(-.02,.10,.16,.2),lL=V(0,0,.25,0),lR=V(0,.03,-.04,14))),(.91,dict(hip=V(0,-.012,.03),lL=V(0,.05,.10,4),lR=V(0,0,0,0))),(1.,UP)])
A0=A;A=lambda t:A0(t)
hit,HT=H.hit(k=1.05,add={.06:dict(aR=V(.10,.06,.04,.3),aL=V(.12,.08,.06,.3)),.15:dict(aR=V(.05,.02,.02),aL=V(.06,.03,.03))});die,DT=H.die_front(yaw=4.,add={t:dict(aR=V(.12,.22,-.02,.5),aL=V(.16,.18,-.02,.5)) for t in (1.0,1.24)})
CLIP=[('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',A,1.,False),('Hit',hit,HT,False),('Death',die,DT,False)];LOG,LIFT=H.LOG,H.LIFT
def author(R,v=True):return H.author(CLIP,v)
