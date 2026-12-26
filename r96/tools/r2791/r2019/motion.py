"""R2019 불길 속의 늑대 동작: 고개를 낮추고 무겁게 걸으며, 앞다리를 뻗고 납작 엎드렸다가 앞발로 내리찍듯 덮친다. 꼬리의 불길은 늦게 따라 일렁인다."""
from canine import *
import model as m
G=Gait(m.R,rest=dict(BR=(0,0,.12,0),BL=(0,0,-.34,24),FR=(0,0,-.18,14),FL=(0,0,.28,-4),hip=(0,-.02,0),nek=(-7,0,0),hed=(-6,0,0),t0=(11,0,0),t1=(3,0,0)),tails={'t':dict(ph=0.,amp=.85,up=.25)})
PO=G.pounce(rz=.11,ry=.17,pit=-25,reach=.70,rh=.86,crouch=.075,land=.08,b=1.5);
# 준비 때 고개를 들어 머리가 영웅 발치에 묻히지 않게
def A(t):
    c=PO(t);k=float(np.interp(t,[0,.12,.32,.42,.49,1.],[0,.5,1,1,0,0]))
    for b,v in (('neck',-24),('head',10)):
        if b in c:c[b]=c[b]+np.r_[V(v*k,0,0),np.zeros(len(c[b])-3)]
    return c
CLIP=G.clips(G.idle(3.0,look=.8,low=-.005),G.walk(.98,.52,.12,drop=-.015,sway=1.1,trot=False),A,G.hit(),G.die(h=.18,hp=-20,side=-1,roll=70,curl=1.5));LOG,LIFT=G.LOG,G.LIFT
def author(R,v=True):return G.Q.author(CLIP,v)
