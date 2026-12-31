# R4017 불꽃: 작은 3차원 유체 계산(부력·소용돌이·타는 시간)으로 불길을 만들어 게임의 바닥 각도로 찍는다. 외부 자산 없음. sim.py 이름
import numpy as np,sys,json,math,time,os
from numba import njit,prange
from scipy.fft import dctn,idctn
S2=math.sqrt(2);EL=math.radians(30);CAM=np.array((math.cos(EL)/S2,-math.cos(EL)/S2,math.sin(EL)));RI=np.array((1,1,0))/S2;UP=np.cross(CAM,RI);SPX=34*S2
@njit(parallel=True,fastmath=True,cache=True)
def adv(q,u,v,w,dt,out):
    X,Y,Z=q.shape
    for i in prange(X):
        for j in range(Y):
            for k in range(Z):
                x=min(max(i-dt*u[i,j,k],0.),X-1.001);y=min(max(j-dt*v[i,j,k],0.),Y-1.001);z=min(max(k-dt*w[i,j,k],0.),Z-1.001)
                a=int(x);b=int(y);c=int(z);f=x-a;g=y-b;h=z-c
                out[i,j,k]=((q[a,b,c]*(1-f)+q[a+1,b,c]*f)*(1-g)+(q[a,b+1,c]*(1-f)+q[a+1,b+1,c]*f)*g)*(1-h)+((q[a,b,c+1]*(1-f)+q[a+1,b,c+1]*f)*(1-g)+(q[a,b+1,c+1]*(1-f)+q[a+1,b+1,c+1]*f)*g)*h
@njit(parallel=True,fastmath=True,cache=True)
def mac(q,a,b,u,v,w,dt,out):
    """맥코맥: 한 번 더 되짚어 흐려짐을 줄이고, 이웃 값 밖으로는 못 나가게"""
    X,Y,Z=q.shape
    for i in prange(X):
        for j in range(Y):
            for k in range(Z):
                x=min(max(i-dt*u[i,j,k],0.),X-1.001);y=min(max(j-dt*v[i,j,k],0.),Y-1.001);z=min(max(k-dt*w[i,j,k],0.),Z-1.001);A=int(x);B=int(y);C=int(z);lo=1e9;hi=-1e9
                for d in range(2):
                    for e in range(2):
                        for f in range(2):
                            t=q[A+d,B+e,C+f];lo=min(lo,t);hi=max(hi,t)
                out[i,j,k]=min(max(a[i,j,k]+.5*(q[i,j,k]-b[i,j,k]),lo),hi)
@njit(parallel=True,fastmath=True,cache=True)
def vort(u,v,w,eps):
    X,Y,Z=u.shape;cx=np.zeros((X,Y,Z),np.float32);cy=np.zeros((X,Y,Z),np.float32);cz=np.zeros((X,Y,Z),np.float32);m=np.zeros((X,Y,Z),np.float32)
    for i in prange(1,X-1):
        for j in range(1,Y-1):
            for k in range(1,Z-1):
                a=(w[i,j+1,k]-w[i,j-1,k]-v[i,j,k+1]+v[i,j,k-1])*.5;b=(u[i,j,k+1]-u[i,j,k-1]-w[i+1,j,k]+w[i-1,j,k])*.5;c=(v[i+1,j,k]-v[i-1,j,k]-u[i,j+1,k]+u[i,j-1,k])*.5
                cx[i,j,k]=a;cy[i,j,k]=b;cz[i,j,k]=c;m[i,j,k]=math.sqrt(a*a+b*b+c*c)
    for i in prange(2,X-2):
        for j in range(2,Y-2):
            for k in range(2,Z-2):
                a=(m[i+1,j,k]-m[i-1,j,k])*.5;b=(m[i,j+1,k]-m[i,j-1,k])*.5;c=(m[i,j,k+1]-m[i,j,k-1])*.5;l=eps/(math.sqrt(a*a+b*b+c*c)+1e-4)
                u[i,j,k]+=l*(b*cz[i,j,k]-c*cy[i,j,k]);v[i,j,k]+=l*(c*cx[i,j,k]-a*cz[i,j,k]);w[i,j,k]+=l*(a*cy[i,j,k]-b*cx[i,j,k])
@njit(parallel=True,fastmath=True,cache=True)
def eat(f,S,t,h,P,out,dt,cool):
    """불길은 겉에서부터 탄다: 공기와 닿은 앞면이 S(칸/초)로 안으로 파고들어 위로 갈수록 혀처럼 가늘어진다"""
    X,Y,Z=f.shape
    for i in prange(X):
        for j in range(Y):
            for k in range(Z):
                q=f[i,j,k]
                if q<=0.: out[i,j,k]=0.;continue
                a=max(q-f[max(i-1,0),j,k],q-f[min(i+1,X-1),j,k],0.);b=max(q-f[i,max(j-1,0),k],q-f[i,min(j+1,Y-1),k],0.);c=max(q-f[i,j,max(k-1,0)],q-f[i,j,min(k+1,Z-1)],0.)
                x=i*h;y=j*h;z=k*h-t*1.5
                n=math.sin(x*P[0]+z*3.1+P[1])*math.sin(y*P[2]-z*2.3+P[3])+.6*math.sin(x*P[4]-y*P[5]+z*5.3+P[6])
                out[i,j,k]=max(q-dt*(S*max(.15,1+.9*n)*math.sqrt(a*a+b*b+c*c)/h+cool),0.)
def project(u,v,w,lam):
    d=np.zeros_like(u);d[1:-1]+=(u[2:]-u[:-2])*.5;d[:,1:-1]+=(v[:,2:]-v[:,:-2])*.5;d[:,:,1:-1]+=(w[:,:,2:]-w[:,:,:-2])*.5
    p=idctn(dctn(d,workers=4)/lam,workers=4).astype(np.float32);u[1:-1]-=(p[2:]-p[:-2])*.5;v[:,1:-1]-=(p[:,2:]-p[:,:-2])*.5;w[:,:,1:-1]-=(p[:,:,2:]-p[:,:,:-2])*.5
@njit(parallel=True,fastmath=True,cache=True)
def shoot(f,h,ox,oy,W,H,u0,v0,ppu,RI,UP,CAM,L,sig,em):
    """f: 남은 연료(1 갓 붙음 → 0 다 탐). 눈에서 물체로 걸으며 빛과 가림을 쌓는다"""
    X,Y,Z=f.shape;out=np.zeros((H,W,4),np.float32);ds=h*.8;n=int(2*L/ds)
    for r in prange(H):
        for c in range(W):
            a=u0+(c+.5)/ppu;b=v0-(r+.5)/ppu;bx=RI[0]*a+UP[0]*b+CAM[0]*L;by=RI[1]*a+UP[1]*b+CAM[1]*L;bz=UP[2]*b+CAM[2]*L;T=1.;R=0.;G=0.;B=0.
            for s in range(n):
                x=(bx-CAM[0]*ds*s-ox)/h;y=(by-CAM[1]*ds*s-oy)/h;z=(bz-CAM[2]*ds*s)/h
                if x<0 or y<0 or z<0 or x>=X-1.01 or y>=Y-1.01 or z>=Z-1.01:continue
                i=int(x);j=int(y);k=int(z);p=x-i;q=y-j;t=z-k
                d=((f[i,j,k]*(1-p)+f[i+1,j,k]*p)*(1-q)+(f[i,j+1,k]*(1-p)+f[i+1,j+1,k]*p)*q)*(1-t)+((f[i,j,k+1]*(1-p)+f[i+1,j,k+1]*p)*(1-q)+(f[i,j+1,k+1]*(1-p)+f[i+1,j+1,k+1]*p)*q)*t
                if d<.03:continue
                e=min(d,1.)*255;I=int(e);I=min(I,254);g=e-I;o=1-math.exp(-sig*min(1.,(d-.03)*5)*ds)
                R+=T*o*(em[I,0]*(1-g)+em[I+1,0]*g);G+=T*o*(em[I,1]*(1-g)+em[I+1,1]*g);B+=T*o*(em[I,2]*(1-g)+em[I+1,2]*g);T*=1-o
                if T<.004:break
            out[r,c,0]=R;out[r,c,1]=G;out[r,c,2]=B;out[r,c,3]=1-T
    return out
def ramp(P):
    x=np.linspace(0,1,256);P=np.array(P,float);return np.stack([np.interp(x,P[:,0],P[:,i+1]) for i in range(3)],1).astype(np.float32)
ORANGE=ramp([(0,.09,.008,.003),(.15,.28,.022,.004),(.32,.72,.085,.007),(.50,1.20,.27,.018),(.66,1.50,.58,.060),(.80,1.70,.95,.19),(.92,1.8,1.28,.46),(1,1.8,1.40,.66)])
VIOLET=ramp([(0,.040,.010,.075),(.15,.085,.015,.170),(.32,.26,.032,.34),(.50,.76,.095,.30),(.66,1.22,.34,.16),(.80,1.52,.72,.22),(.92,1.75,1.15,.52),(1,1.8,1.35,.80)])
# 이름: 밑불 자리 [(x,y,반지름x,반지름y)], 너비·깊이·높이(칸), 타는 시간, 부력
def wide(L,a,b=None):
    """밑불을 화면 가로(x+y)로 a배, 앞뒤(x−y)로 b배 벌린다"""
    b=b or a;o=[]
    for x,y,rx,ry in L:
        p,q=(x+y)/2*a,(x-y)/2*b;o.append((p+q,p-q,rx*(a+b)*.57,ry*(a+b)*.57))
    return o
KIND={
 'f0':dict(src=wide([(0,0,.20,.17),(-.24,.10,.13,.11),(.22,-.08,.14,.12),(.05,.24,.11,.10),(-.06,-.24,.12,.10),(.26,.16,.09,.08)],1.45,1.2),box=(2.0,2.0,2.8),eat=0.215,cool=0.40,buoy=4.43),
 'f1':dict(src=wide([(0,0,.16,.14),(-.17,.05,.09,.08),(.15,-.05,.10,.09),(.03,.17,.08,.08)],1.5,1.25),box=(1.6,1.6,2.1),eat=0.195,cool=0.44,buoy=4.19),
 'f2':dict(src=wide([(0,.02,.15,.13),(-.17,.0,.10,.09),(.16,-.05,.10,.09),(.04,.18,.08,.08)],1.55,1.25),box=(1.5,1.5,1.5),eat=0.24,cool=0.80,buoy=3.70),
 'f3':dict(src=[(x,0,r,.085) for x,r in((-.62,.12),(-.38,.15),(-.13,.14),(.12,.16),(.37,.14),(.61,.12))],box=(2.0,.8,1.6),eat=0.150,cool=0.95,buoy=3.70),
 'f4':dict(src=[(-.14,0,.14,.09),(.10,0,.15,.09),(.27,.02,.08,.07)],box=(1.1,.8,2.2),eat=0.112,cool=0.38,buoy=4.43),
 'f5':dict(src=[(-.06,0,.14,.09),(.15,0,.09,.08)],box=(.9,.7,1.5),eat=0.130,cool=0.62,buoy=3.70),
 'f6':dict(src=[(x,0,r,.08) for x,r in((-.50,.11),(-.27,.14),(.0,.15),(.27,.13),(.50,.11))],box=(1.8,.7,1.2),eat=0.165,cool=1.50,buoy=3.45),
 'v3':dict(src=wide([(0,0,.38,.33),(-.46,.20,.24,.21),(.44,-.16,.26,.22),(.10,.46,.21,.19),(-.12,-.46,.22,.19),(.50,.30,.17,.15),(-.55,-.22,.15,.14)],1.12,1.0),box=(3.2,3.2,5.0),eat=0.30,cool=0.26,buoy=6.4)}
def sim(name,N=16,fade=6,fps=12,h=None,warm=1.6,seed=3):
    K=KIND[name];bx,by,bz=K['box'];h=h or max(.014,bz/170);X,Y,Z=[int(round(q/h/8))*8 for q in(bx,by,bz)];rs=np.random.RandomState(seed);ox,oy=-X*h/2,-Y*h/2
    u,v,w,f=[np.zeros((X,Y,Z),np.float32) for _ in range(4)];a,b,t2=[np.zeros((X,Y,Z),np.float32) for _ in range(3)]
    lam=sum(np.meshgrid(*[2*np.cos(np.pi*np.arange(n)/n)-2 for n in(X,Y,Z)],indexing='ij')).astype(np.float32);lam[0,0,0]=1
    gx,gy=np.meshgrid(ox+(np.arange(X)+.5)*h,oy+(np.arange(Y)+.5)*h,indexing='ij');sub=5;dt=1/fps/sub;out=[];n=int(warm*fps)*sub+(N+fade)*sub;ph=rs.uniform(0,6.28,(40,6));kz=max(3,int(.09/h));EP=np.array([rs.uniform(9,13),1.,rs.uniform(9,13),2.,rs.uniform(17,22),rs.uniform(17,22),.5],np.float32)
    zz=np.arange(Z)*h;damp=np.clip((bz-zz)/(bz*.12),0,1)
    for s in range(n):
        t=s*dt;m=np.zeros((X,Y),np.float32)
        for i,(sx,sy,rx,ry) in enumerate(K['src']):
            p=ph[i];ang=np.arctan2((gy-sy)/ry,(gx-sx)/rx);r=np.hypot((gx-sx)/rx,(gy-sy)/ry);edge=1+.22*np.sin(3*ang+p[0]+t*5.1)+.16*np.sin(5*ang+p[1]-t*7.3);m=np.maximum(m,np.clip((edge-r)*3.5,0,1)*np.clip(.84+.24*np.sin(t*7.4+p[2]),0,1))
        for k in range(kz): f[:,:,k]=np.maximum(f[:,:,k],np.clip(m*4-3.4*(1-k/max(1,kz-1)),0,1)*np.minimum(m,1));w[:,:,k]=np.maximum(w[:,:,k],m*1.25/h*K['buoy']/6)
        # 바람: 느리게 바뀌는 옆 흔들림
        for i in range(5):
            q=ph[10+i];A=.50*K['buoy']/6/h*dt*6;kx=q[0]*1.1;ky=q[1]*1.1;kzz=2+q[2]*.9;c=np.sin(gx[:,:,None]*kx+gy[:,:,None]*ky+zz*kzz-t*(3+q[3])+q[4]).astype(np.float32);u+=A*.24*c*np.cos(q[5])*(f>.02);v+=A*.24*c*np.sin(q[5])*(f>.02)
        w+=(np.clip(f,0,1)**.8)*K['buoy']/h*dt;vort(u,v,w,.10);w*=damp;project(u,v,w,lam)
        for q in(u,v,w): adv(q,u,v,w,0.,a) if False else None
        un,vn,wn=np.empty_like(u),np.empty_like(u),np.empty_like(u)
        for q,o in((u,un),(v,vn),(w,wn)): adv(q,u,v,w,dt,o)
        adv(f,u,v,w,dt,a);adv(a,u,v,w,-dt,b);mac(f,a,b,u,v,w,dt,t2);f,t2=t2,f;u,v,w=un*.996,vn*.996,wn*.996
        eat(f,K['eat'],t,h,EP,t2,dt,K['cool']);f,t2=t2,f
        if s>=n-(N+fade)*sub and (s+1)%sub==0: out.append(f.copy())
    return out,h,ox,oy
def frame(vol,h,ox,oy,ppu,em,sig,ext,flip=False):
    """ext: (왼,오른,위,아래) 원점에서 px. flip: x 와 y 를 바꿈(서쪽 벽)"""
    l,r,t,b=ext;ss=2;f=vol.transpose(1,0,2)[::-1,::-1] if flip else vol;f=np.ascontiguousarray(f)
    if flip: ox,oy=oy,ox
    I=shoot(f,h,ox,oy,(l+r)*ss,(t+b)*ss,-l/ppu,t/ppu,ppu*ss,RI,UP,CAM,4.5,sig,em);H,W=I.shape[:2];return I.reshape(H//2,2,W//2,2,4).mean((1,3))
def rooted(f,kz,t=.10):
    """밑불과 이어진 불만 남긴다: 떨어져 나온 조각은 그 순간 사라진다. 끊어진 자리는 부드럽게 옅어진다"""
    from scipy.ndimage import label,gaussian_filter
    L,n=label(f>t);
    if n<2:return f
    keep=np.unique(L[:,:,:kz+2]);m=np.isin(L,keep[keep>0]).astype(np.float32);return f*np.clip(gaussian_filter(m,1.2)*2,0,1)*(m if False else np.clip(gaussian_filter(m,.8)*1.6,0,1))
def loop(V,N=16,M=6,p=3.,s=None):
    """긴 계산(V)에서 처음과 끝이 가장 닮은 N칸을 고르고, 앞 M칸을 이어지는 다음 칸과 섞어 되감는 순간을 없앤다"""
    T=len(V);q=V[:,::3,::3,::3].astype(np.float32);cost=[sum(np.abs(q[s+i]-q[s+N+i]).mean() for i in range(M)) for s in range(T-N-M+1)];s=int(np.argmin(cost)) if s is None else s;o=[]
    for i in range(N):
        a=V[s+i].astype(np.float32)/255
        if i<M:
            b=V[s+N+i].astype(np.float32)/255;k=(i+.5)/M;k=k*k*(3-2*k);a=(b**p*(1-k)+a**p*k)**(1/p)
        o.append(a)
    return o,s
def tone(p):
    a=p[...,3:4];c=p[...,:3]/np.maximum(a,1e-4);c=1-np.exp(-c*1.25);c=np.where(c<=.0031308,c*12.92,1.055*np.power(np.maximum(c,1e-6),1/2.4)-.055);A=np.clip((a-.05)/.80,0,1);return (np.dstack([np.clip(c,0,1),A])*255+.5).astype(np.uint8)
if __name__=='__main__':
    from PIL import Image
    nm=sys.argv[1];O=os.environ.get('OUT','/tmp/fl2');t=time.time();v,h,ox,oy=sim(nm,N=int(os.environ.get('NF',44)),fade=0,h=float(os.environ['HH']) if 'HH' in os.environ else None);kz=max(3,int(.09/h));v=[rooted(np.clip(q,0,1),kz) for q in v];print(nm,v[0].shape,len(v),'%.0fs'%(time.time()-t),flush=True);np.savez_compressed(f'{O}/{nm}.npz',v=np.stack([(q*255).astype(np.uint8) for q in v]),h=h,ox=ox,oy=oy)
