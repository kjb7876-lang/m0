# look at a baked atlas on the mesh (unlit), any views
from soft import *
from PIL import Image
import cv2
def sheet(hero,T,views,out,W_=700,H_=980,bg=.83,rig=None,cols=None,gain=1.):
    d=np.load(rig or f'/tmp/w/rig/{hero}-clean.npz');V,F=d['V'],d['F'];UV=np.load(f'/tmp/w/tex/{hero}-uv.npy');o=[]
    for yaw,el,H,c in views:
        i,b,z,_=view(V,F,yaw,el,H,c,W_*2,H_*2);m=i>=0;a=np.full(i.shape+(3,),bg,np.float32);a[m]=tex(T,(UV[i[m]]*b[m][...,None]).sum(1))*gain;o.append(cv2.resize(a,(W_,H_),interpolation=cv2.INTER_AREA))
    n=cols or len(o);o+=[np.full_like(o[0],bg)]*((-len(o))%n);im=np.concatenate([np.concatenate(o[k:k+n],1) for k in range(0,len(o),n)],0);Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)).save(out,quality=91)
FULL=[(0,0,1.95,(0,.9,0)),(35,0,1.95,(0,.9,0)),(90,0,1.95,(0,.9,0)),(180,0,1.95,(0,.9,0))]
