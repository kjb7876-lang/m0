"""R2400 이펙트 시트 그리기 도구. 외부 그림 없이 잡음·거리장으로만 그린다.
한 칸은 2배 크기로 그려 줄인다. 색은 먹(짙은 바탕) → 고유색 → 옅은 속살의 세 단이고, 더하는 합성 없이 보통 합성으로 밝은 바닥·어두운 바닥 모두에서 읽히게 한다."""
import numpy as np
from PIL import Image, ImageFilter
TAU=np.pi*2
def smooth(a,b,x):
    d=np.asarray(b-a,np.float32); t=np.clip((x-a)/np.where(np.abs(d)<1e-6,1e-6,d),0,1); return t*t*(3-2*t)
def _tile(n,cells,seed):
    r=np.random.default_rng(seed).random((cells,cells)).astype(np.float32); u=np.arange(n)*cells/n; i=u.astype(int); f=u-i; f=f*f*(3-2*f); j=(i+1)%cells
    a=r[i][:,i]*(1-f)[None]+r[i][:,j]*f[None]; b=r[j][:,i]*(1-f)[None]+r[j][:,j]*f[None]; return a*(1-f)[:,None]+b*f[:,None]
def fbm(seed,cells=6,oct=5,n=512,ridge=False):
    s=np.zeros((n,n),np.float32); w=0; k=1.
    for o in range(oct):
        c=min(cells*2**o,n//2); t=_tile(n,c,seed*31+o)
        if ridge: t=1-abs(2*t-1)
        s+=t*k; w+=k; k*=.52
    s/=w; lo,hi=np.percentile(s,[2,98]); return np.clip((s-lo)/(hi-lo),0,1)
_N={}
def noise(seed,u,v,cells=6,ridge=False,oct=5):
    """u,v 는 1 이 한 바퀴인 이어지는 좌표"""
    k=(seed,cells,ridge,oct)
    if k not in _N: _N[k]=fbm(seed,cells,oct,512,ridge)
    N=_N[k]; x=(np.mod(u,1)*512); y=(np.mod(v,1)*512); x0=x.astype(int)%512; y0=y.astype(int)%512; fx=x-np.floor(x); fy=y-np.floor(y); x1=(x0+1)%512; y1=(y0+1)%512
    return N[y0,x0]*(1-fx)*(1-fy)+N[y0,x1]*fx*(1-fy)+N[y1,x0]*(1-fx)*fy+N[y1,x1]*fx*fy
def grid(w,h,ss=2,cx=.5,cy=.5,unit=None):
    """칸 (cx,cy) 를 원점으로, unit(기본 칸 너비의 절반) 을 1 로 둔 좌표"""
    unit=unit or w/2; y,x=np.mgrid[0:h*ss,0:w*ss].astype(np.float32); return (x/ss+.5/ss-w*cx)/unit,(y/ss+.5/ss-h*cy)/unit
def hexc(s): return np.array([int(s[i:i+2],16) for i in (1,3,5)],np.float32)/255
def ramp(v,stops):
    """v(0~1) → 색. stops = [(자리,'#색'),…]"""
    p=[s[0] for s in stops]; c=np.stack([hexc(s[1]) for s in stops]); return np.stack([np.interp(v,p,c[:,i]) for i in range(3)],-1)
class Cell:
    def __init__(s,w,h,ss=2): s.w,s.h,s.ss=w,h,ss; s.rgb=np.zeros((h*ss,w*ss,3),np.float32); s.a=np.zeros((h*ss,w*ss),np.float32)
    def over(s,rgb,a,k=1.):
        a=np.clip(a*k,0,1)[...,None]; rgb=np.asarray(rgb,np.float32); s.rgb=rgb*a+s.rgb*(1-a); s.a=a[...,0]+s.a*(1-a[...,0]); return s
    def under(s,rgb,a,k=1.):
        a=np.clip(a*k,0,1)*(1-s.a); s.rgb=s.rgb+np.asarray(rgb,np.float32)*a[...,None]; s.a=s.a+a; return s
    def grow(s,px,col,k=.85,soft=1.2):
        """지금까지 그린 모양 둘레에 먹 테"""
        m=Image.fromarray((np.clip(s.a,0,1)*255).astype(np.uint8)); r=max(1,int(px*s.ss))
        m=m.filter(ImageFilter.MaxFilter(r*2+1)).filter(ImageFilter.GaussianBlur(soft*s.ss)); return s.under(hexc(col),np.asarray(m,np.float32)/255,k)
    def image(s,edge=6):
        """칸 가장자리 edge 픽셀은 비운다(옆 칸 번짐·잘림 방지)"""
        a=np.clip(s.a,0,1); H,W=a.shape; e=edge*s.ss; y,x=np.mgrid[0:H,0:W]; d=np.minimum(np.minimum(x,W-1-x),np.minimum(y,H-1-y)); f=smooth(3.2*s.ss,max(e,9*s.ss),d.astype(np.float32)); 
        rgb=s.rgb*f[...,None]; a=a*f
        out=np.concatenate([rgb,a[...,None]],-1); out=out.reshape(s.h,s.ss,s.w,s.ss,4).mean((1,3)); al=out[...,3:]; c=np.where(al>1e-3,out[...,:3]/np.maximum(al,1e-3),0); al=np.where(al<.02,0,al)
        return Image.fromarray((np.concatenate([np.clip(c,0,1),al],-1)*255+.5).astype(np.uint8),'RGBA')
def segs(seed,p0,p1,depth=5,amp=.18,fork=.35,rng=None,w=1.):
    """번개 가지: [(x0,y0,x1,y1,굵기)]"""
    rng=rng or np.random.default_rng(seed); P=[np.array(p0,float),np.array(p1,float)]; L=np.linalg.norm(P[1]-P[0])
    for d in range(depth):
        Q=[P[0]]
        for a,b in zip(P,P[1:]):
            m=(a+b)/2; n=np.array([-(b-a)[1],(b-a)[0]]); Q+=[m+n*rng.normal(0,amp),b]
        P=Q
    out=[(*a,*b,w) for a,b in zip(P,P[1:])]
    if fork>0 and w>.3:
        for i in range(2,len(P)-3):
            if rng.random()<fork*3/len(P):
                t=P[i+1]-P[i]; t=t/(np.linalg.norm(t)+1e-6); a=rng.choice([-1,1])*rng.uniform(.4,.95); r=np.array([t[0]*np.cos(a)-t[1]*np.sin(a),t[0]*np.sin(a)+t[1]*np.cos(a)]); out+=segs(0,P[i],P[i]+r*L*rng.uniform(.15,.34),max(2,depth-2),amp,fork*.6,rng,w*.5)
    return out
def dist_segs(x,y,S,taper=None):
    """굵기로 나눈 가장 가까운 거리"""
    D=np.full(x.shape,9.,np.float32)
    for x0,y0,x1,y1,w in S:
        R=.28; bx0,bx1=min(x0,x1)-R,max(x0,x1)+R; by0,by1=min(y0,y1)-R,max(y0,y1)+R
        c0=np.searchsorted(x[0],bx0); c1=np.searchsorted(x[0],bx1); r0=np.searchsorted(y[:,0],by0); r1=np.searchsorted(y[:,0],by1)
        if c1<=c0 or r1<=r0: continue
        X=x[r0:r1,c0:c1]; Y=y[r0:r1,c0:c1]; dx,dy=x1-x0,y1-y0; t=np.clip(((X-x0)*dx+(Y-y0)*dy)/(dx*dx+dy*dy+1e-9),0,1); d=np.hypot(X-x0-t*dx,Y-y0-t*dy)/w; V=D[r0:r1,c0:c1]; np.minimum(V,d,out=V)
    return D
def poly(x,y,P):
    """볼록 다각형 안쪽 깊이(안 +, 밖 -)"""
    d=np.full(x.shape,9.,np.float32); n=len(P); s=sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n)); s=1 if s>0 else -1
    for i in range(n):
        (x0,y0),(x1,y1)=P[i],P[(i+1)%n]; L=np.hypot(x1-x0,y1-y0)+1e-9; d=np.minimum(d,s*((x1-x0)*(y-y0)-(y1-y0)*(x-x0))/L)
    return d
def sheet(cells,cols,path,q=92):
    w,h=cells[0].size; rows=(len(cells)+cols-1)//cols; S=Image.new('RGBA',(w*cols,h*rows))
    for i,c in enumerate(cells): S.paste(c,(i%cols*w,i//cols*h))
    S.save(path,'WEBP',quality=q,alpha_quality=94,method=6); return S
def preview(cells,path,bg=((92,140,84),(38,36,44)),step=1,cols=12):
    c=cells[::step]; w,h=c[0].size; n=len(c); rows=(n+cols-1)//cols; S=Image.new('RGB',(w*min(cols,n),h*rows*len(bg)))
    for b,col in enumerate(bg):
        for i,im in enumerate(c):
            t=Image.new('RGB',(w,h),col); t.paste(im,(0,0),im); S.paste(t,(i%cols*w,(b*rows+i//cols)*h))
    S.save(path,quality=90)
