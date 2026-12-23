# bake: old colours -> new atlas, official painting on everything it can see, one colour world for both
from soft import *
from PIL import Image
import cv2,sys,time
sys.path.insert(0,'/tmp/w/rig')
from mesh import corner_normals
from scipy.spatial import cKDTree
hero=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 2048;t0=time.time()
d=np.load(f'/tmp/w/rig/{hero}-clean.npz');V,F,L_,src,bar=d['V'],d['F'],d['L'],d['src'],d['bar'];UV=np.load(f'{hero}-uv.npy');CN=corner_normals(V,F)
r=np.load(f'/tmp/w/s/{hero}-raw.npz');Fraw=np.load('/tmp/w/s/Fraw.npy');uvc=np.einsum('fij,fjk->fik',bar,r['U'][Fraw[np.maximum(src,0)]]);im=np.asarray(Image.open(f'/tmp/w/s/{hero}-tex0.webp').convert('RGB')).astype(np.float32)/255
tri=np.concatenate([UV*S,np.zeros((len(F),3,1))],2);I,B,_=raster(tri,S,S,2.5);m=I>=0;f=I[m];b=B[m][...,None];P=(V[F[f]]*b).sum(1);N=(CN[f]*b).sum(1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;part=L_[f];print('texels',m.sum(),round(m.mean(),3),round(time.time()-t0,1))
old=tex(im,(uvc[f]*b).sum(1)).astype(np.float32);new=src[f]<0
if new.any():
    ok=np.flatnonzero(~new)[::7];q=cKDTree(P[ok]);dd,ii=q.query(P[new],k=4);w=1/(dd+1e-4);w/=w.sum(1,keepdims=True);old[new]=(old[ok[ii]]*w[...,None]).sum(1)
# ---- the painting -----------------------------------------------------
z=np.load(f'front-{hero}.npz') if __import__('os').path.exists(f'front-{hero}.npz') else np.load('front.npz');W2,H2=z['w'].shape[1],z['w'].shape[0];pw=z['w'];s=H2/float(z['H']);c=z['c'];px=(P[:,0]-c[0])*s+W2/2;py=H2/2-(P[:,1]-c[1])*s
i,_,zb,_=view(V,F,0,0,float(z['H']),c,W2,H2);zb=np.where(i<0,-9,zb).astype(np.float32);zm=cv2.dilate(zb,np.ones((5,5)));xi=np.clip(px.astype(int),0,W2-1);yi=np.clip(py.astype(int),0,H2-1);dep=P[:,2]-c[2]
# visible: close to the front-most surface, and not next to a depth step (edges bleed otherwise)
vis=(zb[yi,xi]-dep<.006);step=(zm[yi,xi]-dep)<.022;wm=cv2.erode((z['wm']>.6).astype(np.uint8),np.ones((5,5)))[yi,xi]>0
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
w=ss(.22,.55,N[:,2])*vis*step*wm;W=np.zeros((S,S),np.float32);W[m]=w

def samp(im,x,y,mode=cv2.INTER_CUBIC):
    n=len(x);q=4096;h=-(-n//q);X=np.zeros(h*q,np.float32);Y=X.copy();X[:n]=x-.5;Y[:n]=y-.5;return cv2.remap(im,X.reshape(h,q),Y.reshape(h,q),mode,borderMode=cv2.BORDER_REPLICATE).reshape(h*q,-1)[:n]
paint=samp(pw,px,py);paint=np.clip(paint,0,1)
np.savez(f'bake-{hero}.npz',m=m,f=f,P=P.astype(np.float32),N=N.astype(np.float32),part=part.astype(np.uint8),old=old.astype(np.float32),paint=paint.astype(np.float32),w=w.astype(np.float32),S=S);print('painted share',round(float((w>.5).mean()),3),round(time.time()-t0,1),'s')
