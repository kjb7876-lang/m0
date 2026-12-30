import numpy as np, sys
from scipy.ndimage import map_coordinates as mc, gaussian_filter as gf, zoom
from PIL import Image
kind=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 256; SS=1
z=np.load('/tmp/r3770/%s.npz'%kind); DD=z['D'].astype(np.float32); TT=z['T'].astype(np.float32); nf,NX,NY,NZ=DD.shape
el=np.radians(30); c=(NX-1)/2
half=1.0 if kind=='erupt' else 1.0       # 화면 반폭(그리드 반폭 단위)
foot=.10 if kind=='erupt' else .34       # 바닥 가운데가 놓일 높이(아래에서부터 비율)
M=int(150)
VS=.86 if kind=='erupt' else .92
px=((np.arange(N)+.5)/N*2-1)*VS; py=(1-(np.arange(N)+.5)/N-foot)*2*VS; dz=np.linspace(-1.5,1.5,M,dtype=np.float32)
V,H,W=np.meshgrid(py,px,dz,indexing='ij')           # H 오른쪽, V 위, W 안쪽(멀리)
# 세계: 앞(카메라 쪽)=-f. 위축 up=(sin el 만큼 멀리, cos el 만큼 높이)
gx=H; gf_=V*np.sin(el)+W*np.cos(el); gz=V*np.cos(el)-W*np.sin(el)
ix=gx*NX/2+c; iy=gf_*NX/2+c; iz=gz*NX/2
below=gz<0
def grab(f): return mc(f,[ix,iy,iz],order=1,mode='constant',prefilter=False)*(~below)
step=(dz[1]-dz[0])
rng=np.random.default_rng(3)
def fbm3(shape,s):
    o=0
    for k,a in ((s,1),(s/2,.55),(s/4,.3)): r=gf(rng.normal(size=shape).astype(np.float32),k,mode='wrap'); o=o+a*r/r.std()
    return o/1.85
det=fbm3((NX,NY,NZ),2.6)
frames=[]
for i in range(nf):
    D=np.clip(DD[i],0,3); T=np.clip(TT[i],0,1.5)
    D=np.clip(D*(1+.75*det)-.05,0,None); 
    # 그림자: 위 왼쪽 달빛
    sun=np.cumsum(D[:,:,::-1],axis=2)[:,:,::-1]*(2/NX); side=np.cumsum(D,axis=0)*(2/NX)
    lit=np.exp(-3.2*sun)*.65+np.exp(-3.0*side)*.35
    T=T**1.35; glow=gf(T,NX*.05)*1.3+gf(T,NX*.02)*.8
    d=grab(D); t=grab(T); l=grab(lit); g=grab(glow)
    sig=d*(24 if kind=='erupt' else 19)*step
    a=1-np.exp(-sig); trans=np.cumprod(np.concatenate([np.ones((N,N,1),np.float32),1-a[:,:,:-1]],2),2)
    w=trans*a
    if kind=='erupt':
        base=np.array([.010,.013,.026]); moon=np.array([.13,.17,.27]); gc=np.array([.03,.17,.40])
        em=np.clip(t*1.75,0,1.7)[...,None]; ramp=np.array([.05,.30,.75])*np.clip(em*2.2,0,1)+np.array([.25,.62,.55])*np.clip(em*2-.55,0,1)+np.array([.55,.30,.12])*np.clip(em*2-1.35,0,1)
        eps=(em[...,0]**1.6)*11*step
    else:
        base=np.array([.022,.024,.032]); moon=np.array([.36,.39,.47]); gc=np.array([.12,.36,.62])
        em=np.clip(t*1.2,0,1)[...,None]; ramp=np.array([.12,.42,.80])*em+np.array([.3,.45,.3])*np.clip(em*2-1,0,1); eps=em[...,0]*3.0*step
    col=np.zeros((N,N,3),np.float32)
    for k in range(3): col[...,k]=(w*(base[k]+moon[k]*l+gc[k]*g)).sum(2)+(trans*eps*ramp[...,k]).sum(2)
    al=1-trans[:,:,-1]*(1-a[:,:,-1]); ea=np.clip(col.max(2),0,1); al=np.clip(np.maximum(al,ea*.92),0,1)
    frames.append((np.clip(col,0,None),al))
    if i==0: print(kind,col.max(),al.max())
S=np.zeros((N*4,N*4,4),np.float32) if False else None
out=[]
yy,xx=np.mgrid[0:N,0:N]; m=np.minimum.reduce([xx,yy,N-1-xx,N-1-yy]); guard=np.clip((m-2)/14,0,1)
if kind=='erupt': guard=np.where(yy>N*(1-foot),np.clip((N-1-yy-2)/8,0,1)*np.clip((np.minimum(xx,N-1-xx)-2)/14,0,1),guard)
for i,(col,al) in enumerate(frames):
    fade=1 if i<nf-5 else (nf-i)/6
    col=col*guard[...,None]*fade; al=al*guard*fade
    al=np.where(al<.012,0,al); rgb=np.where(al[...,None]>0,col/np.maximum(al[...,None],1e-4),0); rgb=np.clip(rgb,0,1)**(1/1.25)
    out.append((np.dstack([rgb,al])*255+.5).astype(np.uint8))
np.save('/tmp/r3770/%s_f.npy'%kind,np.array(out))
W8=8; sheet=Image.new('RGBA',(N*W8,N*2),(62,60,62,255))
for i,o in enumerate(out): im=Image.fromarray(o); sheet.alpha_composite(im,((i%W8)*N,(i//W8)*N))
sheet.convert('RGB').resize((1600,400)).save('/tmp/r3770/%s_prev.png'%kind)
