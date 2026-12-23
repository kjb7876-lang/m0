from see import *
from parts import adj
D='/tmp/w/h/seoha/';d=dict(np.load(D+'body2.npz'));V,F,L=d['V']-[.016,0,0],d['F'],d['L'].copy();c=V[F].mean(1);x,y,z=c.T;N,fn=smoothn(V,F);un=fn/(np.linalg.norm(fn,axis=1)[:,None]+1e-15)
hip,kne=np.array([.078,.850,.014]),np.array([.104,.462,.018]);p=c*[1,1,1];ax=np.where(x>=0,1,-1);q=np.c_[np.abs(x),y,z];u=np.clip(((q-hip)@(kne-hip))/((kne-hip)@(kne-hip)),0,1);r=q-(hip+u[:,None]*(kne-hip));r[:,0]*=ax;dl=np.linalg.norm(r,axis=1)
radial=np.c_[x,0*y,z-.012];rr=np.linalg.norm(radial,axis=1)[:,None];inn=(un*radial/rr).sum(1)
m=(L==1)&(y<.93)&(y>.45)&(inn<-.15)&((un*r).sum(1)<0)&(dl>.055)
L2=L.copy();L2[m]=0
# majority clean-up so that the border is not ragged
a,b,e=adj(F,len(V));zone=(y<.95)&(y>.45)&np.isin(L2,[0,1])
for _ in range(6):
    k=np.zeros((len(F),2))
    for s in(0,1):k[:,s]=np.bincount(a,L2[b]==s,len(F))+np.bincount(b,L2[a]==s,len(F))
    f=zone&(k.max(1)>=2)&(k.argmax(1)!=L2)&(k.sum(1)>0);L2[f]=k.argmax(1)[f]
print('lining faces',m.sum(),'after clean',(L2!=L).sum());d['L']=L2;np.savez(D+'body3.npz',**d)
import importlib
pal=np.array([[.9,.85,.65],[.35,.45,.8]]+[[.5]*3]*8)
v=[(a_,e_,1.0,(0,.62,0)) for a_,e_ in((0,5),(60,5),(110,5),(180,5),(-60,5),(-110,5),(180,35),(0,35))]
clay(V,F[L2==1],pal[L2[L2==1]],v,'/tmp/w/s/a1.jpg',W=300,H=420,cols=8);clay(V,F[L2==0],pal[L2[L2==0]],v,'/tmp/w/s/a2.jpg',W=300,H=420,cols=8)
Image.fromarray(np.concatenate([np.array(Image.open(f'/tmp/w/s/a{i}.jpg')) for i in(1,2)])).save('/tmp/w/s/a.jpg',quality=88)
