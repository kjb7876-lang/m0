"""R2017 눈보라 속 여우 악마 동작: 몸을 낮춘 채 길게 미끄러지듯 걷고, 바짝 엎드렸다가 길게 뛰어올라 앞발로 덮친다. 큰 꼬리가 늦게 따라 물결친다."""
from canine import *
import model as m
G=Gait(m.R,rest=dict(BR=(0,0,-.36,26),FR=(0,0,.10,2),FL=(0,0,.36,-4),BL=(0,0,.02,0),hip=(0,-.055,0),hed=(0,0,0)),tails={'t':dict(ph=0.,amp=.62,up=.55)})
A=G.pounce(rz=.31,ry=.335,pit=-19,reach=.46,rh=.84,crouch=.055,land=.06,b=.55);CLIP=G.clips(G.idle(2.8,look=.9,low=-.01),G.walk(.90,.60,.12,drop=-.02,sway=1.1),A,G.hit(),G.die(h=.18,roll=80,hp=-8));LOG,LIFT=G.LOG,G.LIFT
def author(R,v=True):return G.Q.author(CLIP,v)
