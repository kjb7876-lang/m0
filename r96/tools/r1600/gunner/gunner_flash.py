# Muzzle flash seen from behind the gun, for the tower camera. Everything comes from the game's own q-muzzle sheet: the rings (their clean left half,
# mirrored, because streaks fly off to the right) and the star (its left half, mirrored, put in the middle).  python3 gunner_flash.py out.webp
import sys,os,numpy as np
from PIL import Image
SRC=os.environ.get('SRC','/home/user/m0/r96/runtime-text/assets/r561/gunner-q-muzzle.webp');m=Image.open(SRC).convert('RGBA');C=m.width//6;N=192
def cell(i,cx,cy,k,sx=1.):                       # premultiplied N x N square around (cx,cy) of cell i, enlarged k times
    h=N/2/k;hx=h*sx;q=m.crop((i*C,0,(i+1)*C,C)).transform((N,N),Image.EXTENT,(cx-hx,cy-h,cx+hx,cy+h),Image.BICUBIC);a=np.asarray(q).astype(np.float32)/255;a[...,:3]*=a[...,3:];return a
y,x=np.mgrid[0:N,0:N];r=np.hypot(x-N/2+.5,y-N/2+.5)/(N/2);S=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))[...,None]
mir=lambda a:np.concatenate([a[:,:N//2],a[:,:N//2][:,::-1]],1);over=lambda a,b:a+b*(1-a[...,3:])
RING={1:(104.5,137.5),2:(95.5,136),3:(88.5,131),4:(85,132)}
def ring(i,k,inner):return mir(cell(i,*RING[i],k,.93))*S(inner,inner+.10,r)*(1-S(.86,.99,r))
def star(i,k):cx,cy={0:(80,137),2:(83,137)}[i];return mir(cell(i,cx,cy,k))*(1-S(.20,.42,r))
#       ring cell, zoom, hole | star cell, zoom, strength | strength of the whole
P=[(1,1.30,.36,0,2.2,1.,.85),(2,1.45,.33,0,3.0,1.,1.),(2,1.60,.35,0,3.0,1.,1.),(3,1.75,.31,0,2.6,.95,.95),(3,1.90,.33,0,2.2,.75,.72),(3,2.05,.35,0,1.8,.5,.45),(3,2.2,.37,0,1.5,.3,.22),(3,2.35,.39,0,1.2,.15,.09)]
f=[over(star(si,sk)*g,ring(i,k,h))*a for i,k,h,si,sk,g,a in P]
A=np.concatenate(f,1);al=A[...,3:];out=np.where(al>1e-4,A[...,:3]/np.maximum(al,1e-4),0);im=Image.fromarray((np.clip(np.dstack([out,al]),0,1)*255+.5).astype(np.uint8),'RGBA')
im.save(sys.argv[1],quality=88,method=4);print(im.size,os.path.getsize(sys.argv[1]))
bg=Image.new('RGB',im.size,(34,24,20));bg.paste(im,(0,0),im);bg.save('/tmp/w/cv/gflash.jpg',quality=92)
