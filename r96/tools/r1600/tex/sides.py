# side and back "paintings": rendered from the matched colours, veins redrawn as crisp cracks, rims and folds picked out, projected back
from shade import *
import sys
sys.path.insert(0,'/tmp/w/rig')
from mesh import corner_normals
from skimage.morphology import skeletonize,remove_small_objects
from skimage.filters import sato
hero=sys.argv[1] if len(sys.argv)>1 else 'slayer'
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
G=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
def cracks(shape,lines,core=2.4,rng=None):
    """lines: list of (points px, start width, end width) -> (core, glow) masks, antialiased"""
    k=3;h,w=shape;a=np.zeros((h*k,w*k),np.uint8)
    for pts,w0,w1 in lines:
        n=len(pts)
        for i in range(n-1):
            t=(i+.5)/(n-1);wd=max(1,int(round((w0*(1-t)+w1*t)*k)));cv2.line(a,tuple(int(q) for q in np.round(pts[i]*k)),tuple(int(q) for q in np.round(pts[i+1]*k)),255,wd,cv2.LINE_AA)
    return cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def jag(p,rng,amp=.16,it=3):
    p=np.array(p,float)
    for _ in range(it):
        q=[p[0]]
        for a,b in zip(p[:-1],p[1:]):d=b-a;n=np.array([-d[1],d[0]]);q+=[(a+b)/2+n*rng.normal(0,amp),b]
        p=np.array(q);amp*=.75
    return p
RED_CORE=np.array([1.,.20,.13]);RED_EDGE=np.array([.80,.045,.055])
def paint_cracks(im,mask_core,px,plate=None):
    """crisp line with a hot core, a narrow deep red border and a faint glow on the metal round it"""
    c=np.clip(mask_core,0,1);wide=np.clip(G(c,px*1.1)*1.9,0,1);glow=np.clip(G(c,px*4.2)*1.5,0,1)
    o=im*(1-.30*wide[...,None]);o=o+np.array([.30,.015,.02])*glow[...,None]*.55;o=o*(1-(wide*.62)[...,None])+RED_EDGE*(wide*.62)[...,None]*.62;o=o*(1-c[...,None])+(RED_EDGE*.35+RED_CORE*.65)*c[...,None];return o
