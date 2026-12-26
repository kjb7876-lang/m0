"""R2014 박제된 여우의 악마 동작: 발끝으로 사뿐히 걷고, 웅크렸다가 길게 튀어 올라 두 앞발과 탈로 덮친다. 두 꼬리는 따로 물결친다."""
from canine import *
import model as m
G=Gait(m.R,rest=dict(BR=(0,0,-.34,20),FR=(0,0,-.16,14),FL=(0,0,.32,-4),BL=(0,0,.17,0),hed=(0,0,0)),tails={'t':dict(ph=0.,amp=1.),'g':dict(ph=.35,amp=1.1,up=.7)})
A=G.pounce(rz=.20,ry=.27,pit=-17,reach=.58,rh=.80,head=5,b=1.7);CLIP=G.clips(G.idle(2.6),G.walk(.95,.54,.13),A,G.hit(),G.die(curl=.6,h=.205,roll=84,hp=-7));
def _down(f0):   # 누우면 두 꼬리와 고개가 힘없이 바닥으로 처진다
    def g(t):
        d=dict(f0(t));k=float(np.clip((t-.45)/.35,0,1));k=k*k*(3-2*k);O={'t0':10,'t1':5,'t2':2,'g0':-10,'g1':-5,'g2':-2,'nek':13,'hed':16}
        for n,y in O.items():
            if n in d or n[0] in 'tg':q=np.array(d.get(n,(0,0,0)),float);q[1]+=SG*y*k;d[n]=q
        return d
    return g
SG=1;CLIP[4]=(CLIP[4][0],_down(CLIP[4][1]),*CLIP[4][2:]);LOG,LIFT=G.LOG,G.LIFT
def author(R,v=True):return G.Q.author(CLIP,v)
