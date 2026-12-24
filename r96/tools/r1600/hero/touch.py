# last touches on the finished atlas: stains on the coat cloth, brass smears on the cream trim, stray colours on filler triangles
import numpy as np,cv2,io
from PIL import Image
from scipy.spatial import cKDTree
d=np.load('/tmp/w/rig/seoha-clean.npz',allow_pickle=True);V,F,L=d['V'],d['F'],d['L'];uv=np.load('/tmp/w/s/seoha-uv.before-touch.npy').copy();src='/tmp/w/s/seoha-map.before-touch.webp'
im=np.asarray(Image.open(src).convert('RGB')).copy();S=im.shape[0];c=V[F].mean(1);sr=d['src'];real=sr>=0;fill=np.flatnonzero(~real)
def mask(f):
    m=np.zeros((S,S),np.uint8);cv2.fillPoly(m,list(np.round(uv[f]*S-.5).astype(np.int32)),1) if 0 else [cv2.fillConvexPoly(m,t,1) for t in np.round(uv[f]*S-.5).astype(np.int32)];return m
coat=mask(np.flatnonzero((L==0)&(c[:,1]<.93)&real));g=cv2.cvtColor(im,cv2.COLOR_RGB2GRAY);inner=cv2.erode(coat,np.ones((3,3),np.uint8))
bg=cv2.medianBlur(g,41);dark=((g<bg*.80)&(inner>0)&(bg>70)).astype(np.uint8);k,l,st,_=cv2.connectedComponentsWithStats(dark,connectivity=8);rep=np.zeros((S,S),np.uint8);n=0
for i in range(1,k):
    x,y,w,h,a=st[i]
    if 8<=a<=600 and max(w,h)<2.4*min(w,h) and a>.42*w*h:rep[l==i]=1;n+=1
print('stains',n,'texels',rep.sum())
P=np.unique(F[np.isin(L,[7,8])&real]);t=cKDTree(V[P]);dd,_=t.query(c);rim=np.flatnonzero((L==0)&(dd<.016)&real);rm=mask(rim);q=im.astype(int);br=((q[...,0]-q[...,2]>42)&(rm>0)).astype(np.uint8);print('rim faces',len(rim),'brass texels',br.sum())
rep=np.maximum(cv2.dilate(rep,np.ones((5,5),np.uint8)),cv2.dilate(br,np.ones((3,3),np.uint8)))&np.maximum(cv2.dilate(coat,np.ones((3,3),np.uint8)),cv2.dilate(rm,np.ones((3,3),np.uint8)))
im=cv2.inpaint(im,rep,4,cv2.INPAINT_TELEA)
Image.fromarray(im).save('/tmp/w/tex/seoha-map.webp',quality=89,method=6);print(__import__('os').path.getsize('/tmp/w/tex/seoha-map.webp'))
b=np.flatnonzero((L==8)&real);bu=uv[b].mean(1);bc=im[(bu[:,1]*S).astype(int),(bu[:,0]*S).astype(int)].astype(float);brass=bu[np.argmin(np.abs(bc-[176,122,66]).sum(1))]
# filler triangles: one colour, taken from their own brightest corner
G=g.astype(float);k=0
PV={q:V[np.unique(F[(L==q)&real])] for q in(7,8)};flip=[]
for i in np.r_[fill,np.flatnonzero((L==0)&(d['lab'][F]>=7).all(1))]:
    for q in PV:
        if cKDTree(PV[q]).query(V[F[i]])[0].max()<1e-4:
            uv[i]=brass+np.array([[0,0],[.0002,0],[0,.0002]]);L=L.copy();L[i]=q;n_=np.cross(V[F[i,1]]-V[F[i,0]],V[F[i,2]]-V[F[i,0]]);print('plate filler',i,(n_/np.linalg.norm(n_)).round(2),c[i].round(3))
            if n_@(c[i]-PV[q].mean(0))<0:flip.append(i)
    u=uv[i];sp=np.linalg.norm(u-u.mean(0),axis=1).max()
    if sp>.004 and L[i] not in(1,7,8):
        lum=[G[int(np.clip(a[1]*S,0,S-1)),int(np.clip(a[0]*S,0,S-1))] for a in u];uv[i]=(brass if L[i] in(7,8) else u[int(np.argmax(lum))])+np.array([[0,0],[.0002,0],[0,.0002]]);k+=1
print('fillers',k);np.save('/tmp/w/tex/seoha-uv-final.npy',uv)

if flip:
    e=dict(np.load('/tmp/w/rig/seoha-clean.npz',allow_pickle=True));e['F'][flip]=e['F'][flip][:,::-1];uv[flip]=uv[flip][:,::-1];e['bar'][flip]=e['bar'][flip][:,::-1];np.savez('/tmp/w/rig/seoha-clean.npz',**e);np.save('/tmp/w/tex/seoha-uv-final.npy',uv);print('turned',flip)
