"""R2026 강철 턱의 사이보그 개 동작: 무거운 턱을 늘 벌린 채 고개를 낮추고 성큼성큼 걷다가, 몸을 길게 펴고 뛰어들어 강철 턱을 덜컥 닫아 문다."""
from canine import *
import model as m
G=Gait(m.R,rest=dict(BR=(0,0,.10,0),BL=(0,0,-.22,16),FR=(0,0,-.10,0),FL=(0,0,.22,0),hip=(0,-.015,0),hed=(2,0,0),t0=(-16,0,0),t1=(-8,0,0)),tails={'t':dict(ph=0.,amp=1.0,up=.55)})
P_=G.pounce(rz=.29,ry=.10,pit=-7,reach=.81,rh=.40,crouch=.090,land=.075,jaw=0,b=.9,head=-6)
def A(t):   # 덮치기 직전 가장 크게 벌리고, 닿는 순간(.50) 덜컥 다문다
    d=dict(P_(t));d['jaw']=(float(np.interp(t,[0,.18,.35,.45,.50,.56,.68,.82,1.],[0,-6,10,16,-17,-19,-10,3,0])),0,0);return d
I=lambda p:{'jaw':(3.5*S_(2*p,.1),0,0)};W_=lambda p:{'jaw':(3.5*S_(2*p,.55),0,0)}
CLIP=G.clips(G.idle(2.7,br=1.2,look=1.1,low=-.005,add=I),G.walk(.98,.56,.11,drop=-.018,sway=1.1,trot=False,add=W_),A,G.hit(),G.die(h=.20,hp=-30,side=-1));LOG,LIFT=G.LOG,G.LIFT
def author(R,v=True):return G.Q.author(CLIP,v)
