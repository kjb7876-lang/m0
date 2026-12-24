# line the painting up with the front view of the mesh: bbox fit, then dense flow
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/tex','/tmp/w/rig'];import os;os.chdir('/tmp/w/tex')
from soft import *
from PIL import Image
import cv2,sys
hero=sys.argv[1] if len(sys.argv)>1 else 'slayer'
def olduv(hero,d):
    w=np.load(f'/tmp/w/h/{hero}/weld.npz');r=np.load(f'/tmp/w/h/{hero}/raw.npz');return np.einsum('fij,fjk->fik',d['bar'],r['U'][w['F'][d['src']]]).astype(np.float32)
def front(V,F,uvc,im,H,c,W_,H_,yaw=0):
    i,b,z,ax=view(V,F,yaw,0,H,c,W_,H_);m=i>=0;o=np.full(i.shape+(3,),np.nan,np.float32);o[m]=tex(im,(uvc[i[m]]*b[m][...,None]).sum(1));return i,b,o,m
if __name__=='__main__':
    d=np.load(f'/tmp/w/rig/{hero}-rig.npz');V,F=d['V'],d['F'];uvc=olduv(hero,d);im=np.asarray(Image.open(f'/tmp/w/h/{hero}/tex0.webp').convert('RGB')).astype(np.float32)/255
    P=np.asarray(Image.open(f'/tmp/w/refs/{hero}.jpg').convert('RGB')).astype(np.float32)/255;bg=np.median(np.r_[P[:20].reshape(-1,3),P[:,:20].reshape(-1,3)],0);dist=np.abs(P-bg).max(2);pm=dist>.10
    pm=cv2.morphologyEx(pm.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)));n,l,st,_=cv2.connectedComponentsWithStats(pm);pm=l==1+st[1:,4].argmax();hn,hl,hs,_=cv2.connectedComponentsWithStats((~pm).astype(np.uint8),connectivity=4);sm=np.flatnonzero((hs[:,4]<420)&(np.arange(hn)>0));pm|=np.isin(hl,sm);print('highlights closed',len(sm));ys,xs=np.where(pm);pb=(xs.min(),xs.max(),ys.min(),ys.max())
    S=2;Hh,Ww=1200*S,896*S;hy=V[:,1].max()-V[:,1].min();ph=(pb[3]-pb[2]);H=hy*1200/ph;cy=V[:,1].min()+hy/2;cy_px=(pb[2]+pb[3])/2;c=(0.,cy+(cy_px-600)/1200*H,0.)
    i,b,o,m=front(V,F,uvc,im,H,c,Ww,Hh);ys,xs=np.where(m);mb=(xs.min()/S,xs.max()/S,ys.min()/S,ys.max()/S);print('paint bbox',pb,'mesh bbox',mb)
    dx=((pb[0]+pb[1])-(mb[0]+mb[1]))/2;print('dx',dx,'width ratio',(pb[1]-pb[0])/(mb[1]-mb[0]))
    big=cv2.resize(P,(Ww,Hh),interpolation=cv2.INTER_CUBIC);big=cv2.warpAffine(big,np.float32([[1,0,-dx*S],[0,1,0]]),(Ww,Hh),borderMode=cv2.BORDER_REPLICATE);bm=cv2.warpAffine(cv2.resize(pm.astype(np.float32),(Ww,Hh)),np.float32([[1,0,-dx*S],[0,1,0]]),(Ww,Hh))
    A=np.where(m[...,None],np.nan_to_num(o),.83)
    def prep(x,mask):
        g=cv2.cvtColor(np.clip(x,0,1).astype(np.float32),cv2.COLOR_RGB2GRAY);r=x[...,0]-x[...,1:].mean(2);g=g*1.4+r*.9;g=np.where(mask,np.clip(g,0,1)*.75+.0,1.);bl=cv2.GaussianBlur(g,(0,0),1.6);return (np.clip(bl,0,1)*255).astype(np.uint8)
    a8,b8=prep(A,m),prep(big,bm>.5);D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);D.setFinestScale(1);D.setPatchSize(12);D.setPatchStride(4);D.setVariationalRefinementAlpha(40.);D.setVariationalRefinementGamma(12.);D.setVariationalRefinementIterations(25)
    fl=D.calc(a8,b8,None);
    # keep only the slow part of the flow: robust (median) samples of confident places, smooth thin sheet
    mm=(m&(bm>.5));ga=cv2.GaussianBlur(np.abs(cv2.Sobel(a8.astype(np.float32),5,1,0))+np.abs(cv2.Sobel(a8.astype(np.float32),5,0,1)),(0,0),4);fb=D.calc(b8,a8,None);gx,gy=np.meshgrid(np.arange(Ww,dtype=np.float32),np.arange(Hh,dtype=np.float32));back=cv2.remap(fb,gx+fl[...,0],gy+fl[...,1],cv2.INTER_LINEAR);err=np.hypot(*(np.moveaxis(fl+back,-1,0)));mag=np.hypot(fl[...,0],fl[...,1])
    wgt=mm*np.minimum(ga/ga[mm].mean(),2)*np.exp(-(err/2.)**2)*np.exp(-(mag/(9*S))**2);sg=float(sys.argv[2]) if len(sys.argv)>2 else 22.;B=lambda x:cv2.GaussianBlur(x.astype(np.float32),(0,0),sg)
    den=B(wgt)+2e-3;fl=np.stack([B(fl[...,k]*wgt)/den for k in(0,1)],2);gx,gy=np.meshgrid(np.arange(Ww,dtype=np.float32),np.arange(Hh,dtype=np.float32));w=cv2.remap(big,gx+fl[...,0],gy+fl[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    print('flow px (of 1200): mean',np.abs(fl[m]).mean()/S,'p95',np.percentile(np.abs(fl[m]),95)/S);np.savez(f'/tmp/w/h/{hero}/front.npz',w=np.clip(w,0,1).astype(np.float32),H=H,c=np.array(c),wm=cv2.remap(bm,gx+fl[...,0],gy+fl[...,1],cv2.INTER_LINEAR))
    x=slice(int(120*S),int(780*S));ck=((gx//70+gy//70)%2==0)[...,None];z=(slice(int(60*S),int(660*S)),slice(int(260*S),int(660*S)));sh=np.concatenate([np.where(ck,np.clip(A*1.5,0,1),big)[z],np.where(ck,np.clip(A*1.5,0,1),w)[z]],1);Image.fromarray((np.clip(sh,0,1)*255).astype(np.uint8)).resize((1600,1200),3).save('/tmp/w/s/align.jpg',quality=90)
