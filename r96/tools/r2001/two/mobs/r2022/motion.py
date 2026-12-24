"""R2022 분노의 사냥개 동작: 코를 땅에 대고 냄새를 좇듯 낮게 걷다가, 뒤로 바짝 웅크린 뒤 불붙은 앞발과 벌어진 턱으로 단번에 덮친다. 꼬리의 불길은 채찍처럼 늦게 따라온다."""
from canine import *
import model as m
G=Gait(m.R,rest=dict(BR=(0,0,-.16,12),BL=(0,0,.10,0),FR=(0,0,.12,0),FL=(0,0,-.10,8),hip=(0,-.02,0),hed=(0,0,0)),tails={'t':dict(ph=0.,amp=1.0,up=.6)})
A=G.pounce(rz=.25,ry=.12,pit=-10,reach=.86,rh=.50,crouch=.095,land=.08,jaw=44,b=.9,head=-20);CLIP=G.clips(G.idle(2.6,br=1.2,look=1.1,low=-.005),G.walk(.88,.56,.12,drop=-.020,sway=1.1,trot=True),A,G.hit(),G.die(h=.19,hp=-46,side=-1));LOG,LIFT=G.LOG,G.LIFT
def author(R,v=True):return G.Q.author(CLIP,v)
