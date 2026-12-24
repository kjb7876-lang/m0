"""R2014 박제된 여우의 악마 동작: 발끝으로 사뿐히 걷고, 웅크렸다가 길게 튀어 올라 두 앞발과 탈로 덮친다. 두 꼬리는 따로 물결친다."""
from canine import *
import model as m
G=Gait(m.R,rest=dict(BR=(0,0,-.23,14),FR=(0,0,-.10,10),FL=(0,0,.21,0),BL=(0,0,.13,0),hed=(0,0,0)),tails={'t':dict(ph=0.,amp=1.),'g':dict(ph=.35,amp=1.1,up=.7)})
A=G.pounce(rz=.23,ry=.13,pit=-10,reach=.54,rh=.70,head=6);CLIP=G.clips(G.idle(2.6),G.walk(.95,.54,.13),A,G.hit(),G.die(h=.20,roll=68,hp=-8));LOG,LIFT=G.LOG,G.LIFT
def author(R,v=True):return G.Q.author(CLIP,v)
