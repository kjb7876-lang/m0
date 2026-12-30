import numpy as np, sys, time
from scipy.ndimage import map_coordinates as mc, gaussian_filter as gf
from scipy import fft as sf
kind=sys.argv[1]; Q=float(sys.argv[2]) if len(sys.argv)>2 else 1.0
rng=np.random.default_rng(5 if kind=='erupt' else 9)
NX=NY=int((88 if kind=='erupt' else 128)*Q); NZ=int((128 if kind=='erupt' else 64)*Q)
sh=(NX,NY,NZ); X,Y,Z=np.meshgrid(*[np.arange(n,dtype=np.float32) for n in sh],indexing='ij')
cx=(NX-1)/2; hx=(X-cx)/NX*2; hy=(Y-cx)/NX*2; hz=Z/NX*2   # 단위: 반폭 1
R=np.hypot(hx,hy); A=np.arctan2(hy,hx)
k=[2*np.pi*np.fft.fftfreq(n) for n in (NX,NY)]+[2*np.pi*np.fft.rfftfreq(NZ)]
KX,KY,KZ=[a.astype(np.float32) for a in np.meshgrid(*k,indexing='ij')]; K2=KX**2+KY**2+KZ**2; K2[0,0,0]=1
def project(u):
    F=[sf.rfftn(a,workers=2) for a in u]; d=(KX*F[0]+KY*F[1]+KZ*F[2])/K2
    return [sf.irfftn(f-kk*d,s=sh,workers=2).astype(np.float32) for f,kk in zip(F,(KX,KY,KZ))]
def adv(f,u,dt): return mc(f,[X-u[0]*dt,Y-u[1]*dt,Z-u[2]*dt],order=1,mode='constant',prefilter=False).astype(np.float32)
def noise(s,seed):
    r=np.random.default_rng(seed).normal(size=sh).astype(np.float32); r=gf(r,s*Q,mode='wrap'); return r/r.std()
def curl(s,seed):
    a,b,c=[noise(s,seed+i) for i in range(3)]; g=lambda f,ax:np.gradient(f,axis=ax)
    v=[g(c,1)-g(b,2),g(a,2)-g(c,0),g(b,0)-g(a,1)]; m=np.sqrt(sum(q*q for q in v)).std()*3; return [q/m for q in v]
u=[np.zeros(sh,np.float32) for _ in range(3)]; D=np.zeros(sh,np.float32); T=np.zeros(sh,np.float32)
C1=curl(3.2,11); C2=curl(7,31)
S=NX/88.; steps=66 if kind=='erupt' else 60; out=[]; every=steps//16
jet=[(i*2.4+rng.uniform(-.4,.4),.02+.36*np.sqrt((i+.2)/9),rng.uniform(.8,1.45)*(1.3-.07*i),rng.uniform(.06,.105)) for i in range(9)]
t0=time.time()
for n in range(steps):
    f=n/steps
    if kind=='erupt':
        on=max(0,1-f/.45)
        if on>0:
            for a,r,p,w in jet:
                gx,gy=np.cos(a)*r,np.sin(a)*r; m=np.exp(-((hx-gx)**2+(hy-gy)**2)/w**2)*(hz<.16)
                u[2]+=m*4.6*p*on*S; u[0]+=m*np.cos(a)*.9*on*S; u[1]+=m*np.sin(a)*.9*on*S
                T=np.maximum(T,m*on**.6); D=np.maximum(D,m*.9*min(1,on*1.6))
        u[2]+=(T*.5-D*.02)*S; dT=.968; dD=.978; vc=.8; tb=.42
    else:
        on=max(0,1-f/.13)
        if on>0:
            lob=.55+.5*np.sin(A*9+1.3)+.4*np.sin(A*17+4)+.2*np.sin(A*5); m=np.exp(-((R-.16)/.1)**2)*(hz<.11)*np.clip(lob,.2,1.3)
            u[0]+=m*np.cos(A)*8.2*on*S; u[1]+=m*np.sin(A)*8.2*on*S; u[2]+=m*3.4*on*S; D=np.maximum(D,m*1.1); T=np.maximum(T,m*on)
        u[2]+=(D*.05)*S; dT=.88; dD=.976; vc=1.0; tb=.42
    # 소용돌이 되살리기
    g=np.gradient; w=[g(u[2],axis=1)-g(u[1],axis=2),g(u[0],axis=2)-g(u[2],axis=0),g(u[1],axis=0)-g(u[0],axis=1)]
    m=np.sqrt(sum(q*q for q in w)); N=[g(m,axis=i) for i in range(3)]; l=np.sqrt(sum(q*q for q in N))+1e-4; N=[q/l for q in N]
    for i,(a,b) in enumerate(((1,2),(2,0),(0,1))): u[i]+=vc*(N[a]*w[b]-N[b]*w[a])
    mask=np.clip(D+T,0,1)
    for i in range(3): u[i]+=mask*(C1[i]*tb*1.7+C2[i]*tb)*S
    u[2][:,:,0]=0; u[2]=np.where(Z<1,np.maximum(u[2],0),u[2]); u=project(u); u=[q*.985 for q in u]; u[2][:,:,0]=0
    v=u; D=adv(D,v,1)*dD; T=adv(T,v,1)*dT; u=[adv(q,v,1) for q in v]
    edge=np.clip((1-R)*7,0,1)*np.clip((NZ-1-Z)/(NZ*.12),0,1); D*=edge; T*=edge
    if n%every==every-1 and len(out)<16: out.append((D.astype(np.float16),T.astype(np.float16)))
print(kind,sh,len(out),round(time.time()-t0,1)); np.savez('/tmp/r3770/%s.npz'%kind,D=np.array([o[0] for o in out]),T=np.array([o[1] for o in out]))
