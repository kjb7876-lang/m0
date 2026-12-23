from paintlib import *
d=np.load('/tmp/w/rig/seoha-clean.npz');V,F,L=d['V'],d['F'],d['L'];e=np.stack([np.linalg.norm(V[F[:,i]]-V[F[:,(i+1)%3]],axis=1) for i in range(3)],1);A=.5*np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);h=2*A/e.max(1)
fi,_,zb,_=view(V,F,0,0,.5,(0,.85,0),2000,2240);u,n=np.unique(fi[fi>=0],return_counts=True);c=V[F].mean(1)
k=u[(h[u]<.0012)&(e[u].max(1)>.012)&(c[u,1]>.86)&(c[u,1]<.98)&(np.abs(c[u,0])>.05)&(c[u,2]>.08)];print(len(k));print(np.c_[L[k],c[k].round(3),(e[k].max(1)*1e3).round(1),(h[k]*1e3).round(2),d['src'][k]])
im=np.zeros(fi.shape+(3,),np.uint8)+230;im[fi>=0]=np.array([[200,190,170],[60,60,70],[250,200,180],[90,60,90],[50,50,50],[80,80,80],[80,80,80],[200,150,50],[200,150,50]],np.uint8)[L[fi[fi>=0]]];im[np.isin(fi,k)]=[255,0,0]
Image.fromarray(im[850:1450,400:1600]).save('/tmp/w/s/a.jpg')
