# textures of the body: colour (2048), glow (1024), surface (512: r=ao g=rough b=metal)
from soft import *
from PIL import Image
import cv2,sys,io,time
from scipy.ndimage import distance_transform_edt
hero=sys.argv[1] if len(sys.argv)>1 else 'slayer';t0=time.time();ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
z=np.load(f'bake-{hero}.npz');S=int(z['S']);m=z['m'];P=z['P'];N=z['N'];part=z['part'];w=z['w'];d=np.load(f'/tmp/w/rig/{hero}-clean.npz');T=np.load(f'color-{hero}.npy');c=T[m].copy();sd=np.load(f'side-{hero}.npz')
# contact shade: short rays, only where the painting has no shading of its own
bvh(d['V'][d['F']]);k=np.zeros((S,S),bool);k[::2,::2]=True;q=k[m];idx=np.flatnonzero(q);a=ao(P[idx],N[idx],40,[.03,.16]);A=np.full((S//2,S//2,2),np.nan,np.float32);yy,xx=np.nonzero(m);A[yy[idx]//2,xx[idx]//2]=a;bad=np.isnan(A[...,0]);ix=distance_transform_edt(bad,return_distances=False,return_indices=True);A=A[ix[0],ix[1]];A=cv2.resize(cv2.GaussianBlur(A,(0,0),1.),(S,S),interpolation=cv2.INTER_LINEAR)[m];print('ao',round(time.time()-t0,1),'s')
n0=.5+.5*ss(.10,.75,A[:,0]);f0=.62+.38*ss(.05,.70,A[:,1]);amt=np.where(w>.5,.35,.85);c*=(1-amt+amt*n0*f0)[:,None]
HEAD=2;red=np.clip(c[:,0]-np.maximum(c[:,1],c[:,2]),0,1);y=P[:,1];skin=(part==HEAD)&(c.mean(1)>.16)
hem=ss(.66,.52,y)*(part==0);vein=ss(.24,.52,red)*(1-hem)*(~skin)*(part!=HEAD);emb=ss(.34,.72,red)*hem*.55;g=np.clip(vein+emb,0,1);glow=c*g[:,None]
metal=np.isin(part,[3,4,5,6,7])*1.;metal=np.where((part==1)&(y<.47),1.,metal);metal=np.where((part==0)&(np.abs(P[:,0])>.19)&(y>1.23),.8,metal);sat=c.max(1)-c.min(1);metal=metal*(1-ss(.06,.14,sat));rough=np.where(metal>.5,.44,.82);rough=np.where(part==HEAD,.62,rough)
def full(v):
    o=np.zeros((S,S)+v.shape[1:],np.float32);o[m]=v;ix=full.ix;return o[ix[0],ix[1]]
full.ix=distance_transform_edt(~m,return_distances=False,return_indices=True)
C=np.clip(full(c),0,1);E=np.clip(full(glow),0,1);R=np.stack([full(A[:,1]*.5+.5),full(rough),full(metal)],2)
def webp(a,q,sz=None,path=None):
    if sz:a=cv2.resize(a,sz,interpolation=cv2.INTER_AREA)
    b=io.BytesIO();Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(b,'WEBP',quality=q,method=6);open(path,'wb').write(b.getvalue());return len(b.getvalue())
print('colour',webp(C,86,None,f'{hero}-map.webp'),'glow',webp(E,82,(1024,1024),f'{hero}-emi.webp'),'surface',webp(R,80,(512,512),f'{hero}-orm.webp'),round(time.time()-t0,1),'s');np.save(f'final-{hero}.npy',C.astype(np.float32));np.save(f'glow-{hero}.npy',E.astype(np.float32))
s=np.load('sword-tex.npz');h=s['col'].shape[0];print('sword',webp(s['col'],86,None,'sword-map.webp'),webp(s['emi'],82,None,'sword-emi.webp'),webp(np.stack([np.ones_like(s['rough']),s['rough'],s['metal']],2),80,(512,164),'sword-orm.webp'))
v=np.clip(C*.92+E*.55,0,1.4)
import shade
shade.sheet(hero,v,shade.FULL,'/tmp/w/s/final.jpg')
