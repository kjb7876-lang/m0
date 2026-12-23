# python3 strips.py out n clip clip ... : every clip as two rows (game camera, side)
from seoha_moves import *
def strips(names,n,out,W=150,HH=240,views=((45,30),(-50,12)),span=None):
    fr=[]
    for k in names:
        m=ALL[k]();m.build();a,b=span or (0,m.T)
        for y,e in views:fr+=[(m.sample(t%m.T if m.cyc else t),y,e) for t in np.linspace(a,b,n,endpoint=not(m.cyc and not span))]
    H.sheet(fr,out,cols=n,W=W,H=HH,h=1.9,c=(0,.86,.05))
if __name__=='__main__':strips(sys.argv[3:],int(sys.argv[2]),sys.argv[1])
