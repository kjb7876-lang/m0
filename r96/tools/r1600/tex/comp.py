# one painted surface all round: front painting, the same painting seen from behind on limbs, coat panels wrapped to the back
from shade import *
import sys
sys.path.insert(0,'/tmp/w/rig')
from mesh import corner_normals
hero=sys.argv[1];z=np.load(f'bake-{hero}.npz');S=int(z['S']);m=z['m'];f=z['f'];P=z['P'];N=z['N'];part=z['part'];old=z['old'].copy();paint=z['paint'];w=z['w'].copy()
d=np.load(f'/tmp/w/rig/{hero}-clean.npz');V,F,LF=d['V'],d['F'],d['L'];fr=np.load('front.npz');pw=fr['w'];H=float(fr['H']);c=fr['c'];H2,W2=pw.shape[:2];s=H2/H
from scipy.ndimage import distance_transform_edt
bgm=cv2.erode((fr['wm']>.6).astype(np.uint8),np.ones((7,7)))==0;_ix=distance_transform_edt(bgm,return_distances=False,return_indices=True);pw=pw[_ix[0],_ix[1]]
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def samp(im,x,y,mode=cv2.INTER_CUBIC):
    n=len(x);q=4096;h=-(-n//q);X=np.zeros(h*q,np.float32);Y=X.copy();X[:n]=x-.5;Y[:n]=y-.5;o=cv2.remap(im,X.reshape(h,q),Y.reshape(h,q),mode,borderMode=cv2.BORDER_REPLICATE);return o.reshape((h*q,)+o.shape[2:])[:n]
red=lambda q:np.clip(q[:,0]-np.maximum(q[:,1],q[:,2]),0,1)
lum=lambda q:q@np.array([.3,.59,.11],np.float32)
COAT,PANTS,HEAD,GL,GR,PL,PR,BR=range(8);cov=w>.8
# --- A. same colours: per part, grey surfaces: map brightness percentiles, take the painting's tint
out=old.copy();ro=red(old)
for p in range(8):
    k=(part==p);q=k&cov&(ro<.05)&(red(paint)<.05)
    if p==HEAD:q&=lum(old)<.14;k&=lum(old)<.16
    if q.sum()<2000:continue
    a=np.percentile(lum(old[q]),np.linspace(1,99,33));b=np.percentile(lum(paint[q]),np.linspace(1,99,33));a=np.maximum.accumulate(a+np.arange(33)*1e-6);tint=paint[q].mean(0)/lum(paint[q].mean(0)[None]);t0=old[q].mean(0)/lum(old[q].mean(0)[None])
    g=1-ss(.03,.12,ro[k]);l=lum(old[k]);l2=np.interp(l,a,b);l2=np.where(l>a[-1],b[-1]+(l-a[-1])*.8,l2);c2=old[k]/t0*tint;c2=c2/np.maximum(lum(c2)[:,None],1e-4)*l2[:,None];out[k]=out[k]*(1-g[:,None])+c2*g[:,None];print('part',p,'lum',b[16].round(3),'was',a[16].round(3),'tint',tint.round(2))
hk=(part==HEAD)&(lum(old)<.16);hl=lum(out[hk]);out[hk]=np.stack([hl*.98,hl*.99,hl*1.09],1)*1.15+.004
# --- B. limbs from behind: the painting at the same place, if the front there is the same part
fi,_,_,_=view(V,F,0,0,H,c,W2,H2);bi,_,bz,_=view(V,F,180,0,H,c,W2,H2)
x,y=(P[:,0]-c[0])*s+W2/2,H2/2-(P[:,1]-c[1])*s;xi=np.clip(x.astype(int),0,W2-1);yi=np.clip(y.astype(int),0,H2-1);bxi=np.clip((W2-x).astype(int),0,W2-1)
fp=np.where(fi>=0,LF[np.maximum(fi,0)],-1).astype(np.int16)
same=np.zeros((9,H2,W2),bool)
for p in range(8):same[p]=cv2.erode((fp==p).astype(np.uint8),np.ones((7,7)))>0
arm=(np.abs(P[:,0])>.20)&(P[:,1]>.86);limb=np.isin(part,[GL,GR,PL,PR])|(part==PANTS)|((part==COAT)&arm&(P[:,1]>1.0))
sw=limb&(part==COAT)
# sleeves live on the coat part: same shell only when the front there is the arm as well
ok=same[part,yi,xi]&limb&(fr['wm'][yi,xi]>.6);wb=ss(-.10,-.45,N[:,2])*ok
bp=np.clip(samp(pw,x,y),0,1)
py0,py1=int(H2/2-(.66-c[1])*s),int(H2/2-(.26-c[1])*s);crop=pw[py0:py1].copy();lm=cv2.GaussianBlur(crop@np.array([.3,.59,.11],np.float32),(0,0),1.2);rd_=crop[...,0]-crop[...,1:].max(2)
fc=(fi[py0:py1]>=0)&(LF[np.maximum(fi[py0:py1],0)]==COAT);hole=((lm<.075)&(rd_<.07)&fc).astype(np.uint8);hole=cv2.dilate(cv2.morphologyEx(hole,cv2.MORPH_OPEN,np.ones((3,3))),np.ones((13,13)));hole|=cv2.dilate(((~fc)&(fi[py0:py1]>=0)).astype(np.uint8),np.ones((5,5)))
pw2=pw.copy();pw2[py0:py1]=cv2.inpaint((np.clip(crop,0,1)*255).astype(np.uint8)[...,::-1],hole,9,cv2.INPAINT_TELEA)[...,::-1]/255.
# --- C. skirt: every height of the front panel is stretched round the side to the back seam (mirrored at the silhouette)
sk=(part==COAT)&(P[:,1]<.985)&(np.abs(P[:,0])<.40)
rows=np.arange(H2);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-12
pan=(fi>=0);cf=F[np.maximum(fi,0)];cy=V[cf][:,:,:,1].mean(2) if False else None
Yr=c[1]+(H2/2-rows-.5)/s;Xr=(np.arange(W2)+.5-W2/2)/s+c[0]
isc=pan&(LF[np.maximum(fi,0)]==COAT)&(fn[np.maximum(fi,0)][...,2]>.05);edge={}
for sg in(1,-1):
    a=np.full(H2,np.nan);b=np.full(H2,np.nan)
    for r in np.flatnonzero((Yr<.985)&(Yr>.24)):
        xs=np.flatnonzero(isc[r]&(Xr*sg>.055)&(np.abs(Xr)<.42)); 
        if len(xs)<12:continue
        q=np.sort(np.abs(Xr[xs]));a[r],b[r]=q[int(len(q)*.02)],q[-1]
    good=~np.isnan(a);a=np.interp(rows,rows[good],a[good]);b=np.interp(rows,rows[good],b[good]);k=np.ones(161)/161;pad=lambda v:np.convolve(np.pad(v,80,'edge'),k,'valid');edge[sg]=(pad(a),pad(b))
ang=np.degrees(np.arctan2(np.abs(P[:,0]),P[:,2]));sg=np.where(P[:,0]>=0,1,-1);A=np.where(sg>0,edge[1][0][yi],edge[-1][0][yi]);B_=np.where(sg>0,edge[1][1][yi],edge[-1][1][yi])
t=np.clip((ang-78)/(180-78),0,1);u=1-.90*t**.92;xp=(A+(B_-A)*(u*.93+.02))*sg;px=(xp-c[0])*s+W2/2;cp=np.clip(samp(pw2,px,np.maximum(y,H2/2-(.900-c[1])*s)),0,1)
outer=(N*np.stack([P[:,0],0*P[:,0],P[:,2]],1)).sum(1)/(np.hypot(P[:,0],P[:,2])+1e-6)
ws=sk*ss(-.05,.25,outer)*ss(70,92,ang)*ss(.985,.962,P[:,1])
np.savez(f'comp-{hero}.npz',out=out,bp=bp,wb=wb.astype(np.float32),cp=cp,ws=ws.astype(np.float32),outer=outer.astype(np.float32),ang=ang.astype(np.float32),sk=sk)
o=out*(1-ws[:,None])+cp*ws[:,None];o=o*(1-wb[:,None])+bp*wb[:,None];o=o*(1-w[:,None])+paint*w[:,None]
T=np.zeros((S,S,3),np.float32);T[m]=o;sheet(hero,T,FULL,'/tmp/w/s/mix1.jpg')
