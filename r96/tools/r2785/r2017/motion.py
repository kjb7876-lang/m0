"""R2017 눈보라 속 여우 악마 동작: 몸을 낮춘 채 길게 미끄러지듯 걷고, 바짝 엎드렸다가 길게 뛰어올라 앞발로 덮친다. 큰 꼬리가 늦게 따라 물결친다."""
from canine import *
import model as m
G=Gait(m.R,rest=dict(BR=(0,0,-.47,30),FR=(0,0,.10,2),FL=(0,0,.45,-4),BL=(0,0,.02,0),hip=(0,-.055,0),hed=(0,0,0)),tails={'t':dict(ph=0.,amp=.62,up=.55)})
A=G.pounce(rz=.13,ry=.355,pit=-21,reach=.66,rh=.80,crouch=.055,land=.06,b=1.7);CLIP=G.clips(G.idle(2.8,look=.9,low=-.01),G.walk(.90,.60,.12,drop=-.02,sway=1.1),A,G.hit(),G.die(h=.18,roll=80,hp=-8));
def _lay(c,f0=CLIP[4][1]):
    def g(t):
        d=dict(f0(t));k=float(smooth((t-.55)/.35))
        for n,z,y in (('FR',.20,-.02),('FL',.34,.02),('BR',-.16,0.),('BL',-.30,.02)):
            q=np.array(d.get(n,(0,0,0,0)),float);q[2]+=z*k;q[1]+=y*k;d[n]=q
        return d
    return g
CLIP[4]=(CLIP[4][0],_lay(CLIP[4]),*CLIP[4][2:]);LOG,LIFT=G.LOG,G.LIFT
def author(R,v=True):return G.Q.author(CLIP,v)
