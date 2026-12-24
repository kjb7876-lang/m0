"""R2021 개와 늑대의 시간 동작: 고개를 낮추고 소리 없이 살금살금 걷다가, 몸을 길게 펴고 뛰어올라 입을 크게 벌리며 앞발로 덮친다. 처진 귀는 늦게 펄럭이고 선 귀는 뒤로 눕는다."""
from canine import *
import model as m
G=Gait(m.R,rest=dict(BR=(0,0,.10,0),BL=(0,0,-.36,24),FR=(0,0,-.08,6),FL=(0,0,.30,-4),hip=(0,-.02,0),hed=(0,0,0)),tails={'t':dict(ph=0.,amp=.85,up=.50)})
A=G.pounce(rz=.27,ry=.21,pit=-12,reach=.75,rh=.60,crouch=.085,land=.07,jaw=34,b=.8);CLIP=G.clips(G.idle(2.9,look=1.,low=-.005),G.walk(1.0,.58,.13,drop=-.020,sway=1.1,trot=False),A,G.hit(),G.die(h=.20,hp=-22,side=1,roll=78));LOG,LIFT=G.LOG,G.LIFT
def author(R,v=True):return G.Q.author(CLIP,v)
