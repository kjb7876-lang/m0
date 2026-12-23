import sys;sys.path.insert(0,'/tmp/w/tex');sys.path.insert(0,'/tmp/w/rig')
import numpy as np
from PIL import Image
from scipy import ndimage as nd
d=np.load(sys.argv[1] if len(sys.argv)>1 else '/tmp/w/r2/old/slayer-clean.npz');V,F,L=d['V'],d['F'],d['L'];print('labels',np.bincount(L));names=[str(x) for x in d['names']]
sk=[i for i,n in enumerate(names) if n.startswith('Skirt')];w=np.zeros(len(V))
for k in range(4):w+=np.isin(d['o'][:,k],sk)*d['w'][:,k]
fs=w[F].mean(1);c=V[F].mean(1);print('skirt faces',(fs>.5).sum(),'labels there',np.bincount(L[fs>.5]))
from soft import raster
K=fs>.35;K&=(c[:,1]<.95);cen=np.array([0,0,(V[F[K]].reshape(-1,3)[:,2].min()+V[F[K]].reshape(-1,3)[:,2].max())/2-.02]);print('centre',cen)
def cyl(P):
    x,z=P[...,0]-cen[0],P[...,2]-cen[2];a=np.arctan2(x,z);a=np.where(a<0,a+2*np.pi,a);return a,P[...,1],np.hypot(x,z)
SX=1600/(2*np.pi);SY=500.;H_=500;W_=1600   # px per radian (about 1 mm at r=.25), 2 mm per px in height
a,y,r=cyl(V);T=np.stack([a*SX,(1.0-y)*SY,-r],1)[F];good=K&(np.ptp(T[...,0],axis=1)<W_/2)
ids=np.flatnonzero(good);i,b,z=raster(T[ids].reshape(-1,9),W_,H_);cov=i>=0;fid=np.where(cov,ids[np.maximum(i,0)],-1)
lab,n=nd.label(~cov);sz=np.bincount(lab.ravel());edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))
if __name__=='__main__':
    print('uncovered parts',n)
    for k in range(1,n+1):
        if k in edge:continue
        yy,xx=np.nonzero(lab==k)
        if sz[k]>3:print(k,'px',sz[k],'mm2 ~',round(sz[k]*(2*np.pi/1600*.25*1000)*2),'deg',round(np.degrees(xx.mean()/SX)),'y',round(1-yy.mean()/SY,3),'x',(xx.min(),xx.max()),'yy',(yy.min(),yy.max()))
    im=np.zeros((H_,W_,3),np.uint8);im[cov]=(120,120,120);n_=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n_/=np.linalg.norm(n_,axis=1)[:,None]+1e-12
    rad=c-cen;rad[:,1]=0;rad/=np.linalg.norm(rad,axis=1)[:,None];o=(n_*rad).sum(1);im[cov]=np.clip(120+90*o[fid[cov]],0,255)[:,None];im[cov&(o[np.maximum(fid,0)]<0)]=(200,60,200)
    Image.fromarray(im[100:]).resize((W_,H_-100)).save('/tmp/w/s/hmap.png')
