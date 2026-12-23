# repaint of the coat's lower half in the unrolled picture: painted fake rips, grey blobs and contour lines go, folds and the dyed hem stay
from unroll import *
import cv2
def fill(o,bad,it=1500):
    """smooth fill of the bad pixels from their surroundings (coarse to fine)"""
    h,w=bad.shape;g=(~bad).astype(np.float32);a=(o*g[...,None]).astype(np.float32);P=[(a,g)]
    while min(P[-1][1].shape)>4:
        A,G=P[-1];P.append((cv2.resize(A,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.resize(G,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)))
    c=P[-1][0]/np.maximum(P[-1][1],1e-6)[...,None]
    for A,G in P[-2::-1]:
        c=cv2.resize(c,(G.shape[1],G.shape[0]),interpolation=cv2.INTER_LINEAR);k=np.clip(G,0,1)[...,None];c=np.where(G[...,None]>1e-4,A/np.maximum(G,1e-6)[...,None]*k+c*(1-k),c)
    return c
def med(o,k):  # big median on a small copy
    s=cv2.resize((np.clip(o,0,1)*255).astype(np.uint8),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);return cv2.resize(cv2.medianBlur(s,k),(o.shape[1],o.shape[0]),interpolation=cv2.INTER_LINEAR)/255.
def repaint(o,m,outer=True,seed=3,m2=None):
    o=np.sqrt(np.clip(o,0,1)).astype(np.float32);H,W=m.shape;yy=1-(np.arange(H)+.5)/(SY*S);bad=~m;a=fill(o,bad);M=med(a,41)
    e=a-M;lum=e@np.array([.3,.59,.11],np.float32);chro=np.abs(e-lum[...,None]).max(2);out=(np.abs(lum)>(.055 if outer else .05))|(chro>.06);out=cv2.dilate(out.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))>0
    c=fill(a,out|bad)
    # folds run down the cloth: blur along the fall, keep what changes around the body
    c=cv2.GaussianBlur(c,(0,0),sigmaX=5,sigmaY=26,borderType=cv2.BORDER_REPLICATE);r=np.random.default_rng(seed)
    n=r.normal(size=(H,W)).astype(np.float32);fold=cv2.GaussianBlur(n,(0,0),sigmaX=13,sigmaY=130);fold/=fold.std();th=cv2.GaussianBlur(n[::-1],(0,0),sigmaX=1.1,sigmaY=30);th/=th.std();mot=cv2.GaussianBlur(n[:,::-1],(0,0),sigmaX=9,sigmaY=22);mot/=mot.std()
    # the dye climbs in tongues along the folds: grey cloth -> wine -> ember at the torn hem
    k=np.clip((.615+.022*fold+.010*mot-yy[:,None])/.26,0,1);dye=np.stack([np.interp(k,[0,.25,.6,1],v) for v in ([.40,.45,.57,.71],[.40,.27,.19,.26],[.41,.27,.18,.20])],2).astype(np.float32)
    if not outer:dye=dye*np.array([.62,.55,.60],np.float32)
    amt=np.clip(k*3.2,0,1)[...,None];amt=amt*amt*(3-2*amt);l=c@np.array([.3,.59,.11],np.float32);base=c*.55+.45*l[...,None];q=base*(1-amt)+dye*amt
    q*=(1+.085*fold+.026*th+.035*mot)[...,None]
    # worn edge: darker, thinner cloth right at every tear
    m2=m if m2 is None else m2
    dist=cv2.distanceTransform(m2.astype(np.uint8),cv2.DIST_L2,5);w=np.exp(-(dist/7.)**2);q*=(1-.34*w)[...,None];q+=(.10*np.exp(-((dist-9)/3.)**2))[...,None]*np.array([1,.55,.40],np.float32)*amt
    band=np.clip((.665-yy)/.06,0,1);band=(band*band*(3-2*band))[:,None];return np.clip(q,0,1)**2,band
if __name__=='__main__':
    for s,n,u in((-1,'outer',True),(1,'inner',False)):
        o,m,_=roll(s);q,b=repaint(o,m,u);f=o*(1-b[...,None])+q*b[...,None];f[~m]=0;Image.fromarray((np.sqrt(f)[200:760]*255).astype(np.uint8)).save(f'/tmp/w/s/rp-{n}.jpg',quality=88)
