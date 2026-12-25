"""R2403 재해 불·연기의 밑그림: 3차원 기체 시뮬레이션(numpy+scipy+numba, 외부 자산 없음)과 볼륨 렌더.
실제로 흐르는 불·연기를 계산해 쿼터뷰(직교, 내려보기 30도)로 찍는다. 빛은 왼쪽 위 앞. 게임에는 구운 시트만 들어가고 이 도구는 들어가지 않는다."""
import numpy as np,math
from numba import njit,prange
from scipy import fft as F
@njit(parallel=True,fastmath=True,cache=True)
def adv(f,u,v,w,dt):
    X,Y,Z=f.shape; o=np.empty_like(f)
    for i in prange(X):
        for j in range(Y):
            for k in range(Z):
                x=min(max(i-u[i,j,k]*dt,0.),X-1.001); y=min(max(j-v[i,j,k]*dt,0.),Y-1.001); z=min(max(k-w[i,j,k]*dt,0.),Z-1.001); a=int(x);b=int(y);c=int(z);p=x-a;q=y-b;r=z-c
                o[i,j,k]=((f[a,b,c]*(1-p)+f[a+1,b,c]*p)*(1-q)+(f[a,b+1,c]*(1-p)+f[a+1,b+1,c]*p)*q)*(1-r)+((f[a,b,c+1]*(1-p)+f[a+1,b,c+1]*p)*(1-q)+(f[a,b+1,c+1]*(1-p)+f[a+1,b+1,c+1]*p)*q)*r
    return o
@njit(parallel=True,fastmath=True,cache=True)
def _lim(o,b,f,g,u,v,w,dt):
    X,Y,Z=f.shape
    for i in prange(X):
        for j in range(Y):
            for k in range(Z):
                a=int(min(max(i-u[i,j,k]*dt,0.),X-1.001)); y=int(min(max(j-v[i,j,k]*dt,0.),Y-1.001)); z=int(min(max(k-w[i,j,k]*dt,0.),Z-1.001)); lo=1e9; hi=-1e9
                for p in range(2):
                    for q in range(2):
                        for r in range(2): t=f[a+p,y+q,z+r]; lo=min(lo,t); hi=max(hi,t)
                o[i,j,k]=min(max(b[i,j,k]+.5*(f[i,j,k]-g[i,j,k]),lo),hi)
def mac(f,V,dt):
    """맥코맥 이류: 덜 뭉개진다"""
    b=adv(f,*V,dt); g=adv(b,*V,-dt); o=np.empty_like(f); _lim(o,b,f,g,*V,dt); return o
class Gas:
    def __init__(s,n,unit,seed=0):
        """n=(X,Y,Z) 칸, unit = 한 칸의 길이가 1/unit. 원점은 바닥 한가운데"""
        s.n=n; s.U=unit; s.V=[np.zeros(n,np.float32) for _ in range(3)]; s.d=np.zeros(n,np.float32); s.h=np.zeros(n,np.float32); g=np.indices(n).astype(np.float32); s.x=(g[0]-n[0]/2)/unit; s.y=(g[1]-n[1]/2)/unit; s.z=(g[2]-2)/unit; s.r=np.random.default_rng(seed); s.t=0.; s.tn=s.noise(16)
        k=[2*np.pi*F.fftfreq(m).astype(np.float32) for m in n]; k[2]=2*np.pi*F.rfftfreq(n[2]).astype(np.float32); s.k=np.meshgrid(*[np.sin(q) for q in k],indexing='ij'); s.k2=sum(q*q for q in s.k); s.k2[s.k2<1e-6]=1
        w=8; s.edge=np.ones(n,np.float32)
        for ax in range(3):
            i=g[ax]; s.edge*=np.clip((n[ax]-1-i)/w,0,1); 
            if ax<2: s.edge*=np.clip(i/w,0,1)
    def noise(s,cells=6):
        """부드러운 3차원 잡음"""
        from scipy.ndimage import zoom
        a=s.r.random([max(3,int(cells*m/max(s.n))+3) for m in s.n]).astype(np.float32); b=zoom(a,[m/(q-2) for m,q in zip(s.n,a.shape)],order=3); return b[:s.n[0],:s.n[1],:s.n[2]]
    def step(s,dt,buoy=2.2,weight=.25,conf=.35,cool=1.,fade=.3,drag=.2,force=None,src=None,turb=0.):
        V=s.V
        if conf:
            gr=lambda f:np.gradient(f); du,dv,dw=gr(V[0]),gr(V[1]),gr(V[2]); o=np.stack([dw[1]-dv[2],du[2]-dw[0],dv[0]-du[1]]); m=np.sqrt((o*o).sum(0))+1e-5; N=np.stack(gr(m)); N/=np.sqrt((N*N).sum(0))+1e-5; c=np.cross(N,o,axis=0)*conf*s.U*.5
            for a in range(3): V[a]+=dt*c[a]
        V[2]+=dt*s.U*(buoy*s.h-weight*s.d)
        if force: force(s,dt)
        if turb:
            m=np.minimum(1,s.d+s.h)*turb*s.U*dt
            for a in range(3): V[a]+=m*(np.roll(s.tn,int(s.t*31)*(a+1)%s.n[a],a)-.5)*2
        for a in range(3): V[a]*=s.edge*math.exp(-drag*dt)
        V[2][:,:,:2]=np.maximum(V[2][:,:,:2],0)*0; h=[F.rfftn(q,workers=4) for q in V]; p=sum(k*q for k,q in zip(s.k,h)); p=(p+(0 if src is None else 1j*F.rfftn(src.astype(np.float32),workers=4)))/s.k2; V=[F.irfftn(q-k*p,s=s.n,workers=4).astype(np.float32) for k,q in zip(s.k,h)]
        for q in V: np.clip(q,-9/dt,9/dt,out=q)
        s.V=[mac(q,V,dt) for q in V]; s.d=np.maximum(mac(s.d,V,dt),0)*math.exp(-fade*dt)*np.minimum(1,s.edge+.0); s.h=np.maximum(mac(s.h,V,dt)-cool*dt*(.25+s.h),0); s.t+=dt
@njit(parallel=True,fastmath=True,cache=True)
def shade(d,lx,ly,lz,sig,n):
    X,Y,Z=d.shape; o=np.ones_like(d)
    for i in prange(X):
        for j in range(Y):
            for k in range(Z):
                s=0.
                for m in range(1,n+1):
                    q=m*1.6; a=int(i+lx*q); b=int(j+ly*q); c=int(k+lz*q)
                    if a<0 or b<0 or c<0 or a>=X or b>=Y or c>=Z: break
                    s+=d[a,b,c]
                o[i,j,k]=math.exp(-s*1.6*sig)
    return o
@njit(parallel=True,fastmath=True,cache=True)
def march(d,h,L,W,H,ox,oy,oz,sc,ce,se,steps,ds,sig,glow,amb,out):
    """한 점의 밝기(그늘·빛)와 열·가림을 앞에서 뒤로 모은다 → [빛, 열, 가림]"""
    X,Y,Z=d.shape
    for py in prange(H):
        for px in range(W):
            sx=(px-ox)*sc; sy=(oy-py)*sc; T=1.; li=0.; he=0.; hw=0.
            for m in range(steps):
                t=(m-steps/2)*ds; x=X/2+sx; y=Y/2+t*ce+sy*se-0*sc; z=2+sy*ce-t*se
                if x<0 or y<0 or z<1 or x>=X-1.01 or y>=Y-1.01 or z>=Z-1.01: continue
                a=int(x);b=int(y);c=int(z);p=x-a;q=y-b;r=z-c
                w0=(1-p)*(1-q)*(1-r);w1=p*(1-q)*(1-r);w2=(1-p)*q*(1-r);w3=p*q*(1-r);w4=(1-p)*(1-q)*r;w5=p*(1-q)*r;w6=(1-p)*q*r;w7=p*q*r
                D=d[a,b,c]*w0+d[a+1,b,c]*w1+d[a,b+1,c]*w2+d[a+1,b+1,c]*w3+d[a,b,c+1]*w4+d[a+1,b,c+1]*w5+d[a,b+1,c+1]*w6+d[a+1,b+1,c+1]*w7
                E=h[a,b,c]*w0+h[a+1,b,c]*w1+h[a,b+1,c]*w2+h[a+1,b+1,c]*w3+h[a,b,c+1]*w4+h[a+1,b,c+1]*w5+h[a,b+1,c+1]*w6+h[a+1,b+1,c+1]*w7
                if D<.004 and E<.02: continue
                A=1-math.exp(-(D*sig+E*glow)*ds); G=L[a,b,c]*w0+L[a+1,b,c]*w1+L[a,b+1,c]*w2+L[a+1,b+1,c]*w3+L[a,b,c+1]*w4+L[a+1,b,c+1]*w5+L[a,b+1,c+1]*w6+L[a+1,b+1,c+1]*w7
                li+=T*A*(amb+(1-amb)*G); e=min(E,1.); he+=T*A*e; T*=1-A
                if T<.01: break
            out[py,px,0]=li; out[py,px,1]=he; out[py,px,2]=1-T
def render(g,W,H,ax,ay,unit,sig=.5,glow=.6,amb=.18,elev=30,light=(-.55,-.45,.72),ss=1.):
    """unit = 길이 1 이 몇 픽셀인가. (ax,ay) = 바닥 원점의 칸 안 자리(0~1). 돌려주는 값: 빛, 열, 가림 (H,W)"""
    l=np.array(light); l=l/np.linalg.norm(l); L=shade(g.d,*l,sig*.8,26); o=np.zeros((H,W,3),np.float32); e=math.radians(elev); sc=g.U/unit; st=int(max(g.n)*1.7/.57); march(g.d,g.h,L.astype(np.float32),W,H,W*ax,H*ay,0.,sc,math.cos(e),math.sin(e),st,.57,sig,glow,amb,o); a=np.maximum(o[...,2],1e-4); return o[...,0]/a,o[...,1]/a,o[...,2]
