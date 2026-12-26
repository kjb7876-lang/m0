# the gunner has no old texture: only the per-texel positions and the picture as a flat front plate
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/tex','/tmp/w/rig'];import os;os.chdir('/tmp/w/tex')
from soft import *
from PIL import Image
import cv2
from mesh import corner_normals
S=2048;d=np.load('/tmp/w/rig/gunner-rig.npz');V,F,L=d['V'],d['F'],d['L'];UV=np.load('gunner-uv.npy');CN=corner_normals(V,F);from gunner_coat import soften;CN=soften(V,F,d['P'],[str(q) for q in d['pn']],CN)
tri=np.concatenate([UV*S,np.zeros((len(F),3,1))],2);I,B,_=raster(tri,S,S,2.5);m=I>=0;f=I[m];b=B[m][...,None];P=(V[F[f]]*b).sum(1);N=(CN[f]*b).sum(1);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
n=len(P);im=np.asarray(Image.open('/tmp/w/refs/gunner.jpg').convert('RGB')).astype(np.float32)/255;w=cv2.resize(im,(1792,2400),interpolation=cv2.INTER_CUBIC);H=1200/677;c=np.array([(448-449.5)/677,(1172-600)/677,0.])
np.savez('/tmp/w/h/gunner/front.npz',w=np.clip(w,0,1).astype(np.float32),H=H,c=c,wm=np.ones((2400,1792),np.float32))
z=np.zeros((n,3),np.float32);np.savez('bake-gunner.npz',m=m,f=f,P=P.astype(np.float32),N=N.astype(np.float32),part=L[f].astype(np.uint8),old=z,paint=z,w=np.zeros(n,np.float32),wv=np.zeros(n,np.float32),S=S);print('texels',n,round(m.mean(),3))
