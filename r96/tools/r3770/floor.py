import numpy as np, os
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt, map_coordinates as mc
from PIL import Image, ImageDraw
N=2048; U=18.; px=N/U; rng=np.random.default_rng(12)
def P(a,r): t=a-np.pi*.75; return (np.cos(t)*r,np.sin(t)*r)       # 화면 위쪽이 0, 오른쪽 +
def I(q): return ((q[0]/U+.5)*N,(q[1]/U+.5)*N)
G=Image.new('L',(N,N),0); d=ImageDraw.Draw(G)
def line(D,pts,w0,w1):
    for i in range(len(pts)-1): w=w0+(w1-w0)*i/max(1,len(pts)-2); a,b=I(pts[i]),I(pts[i+1]); D.line([a,b],fill=255,width=max(1,int(round(w*px)))); r=w*px/2; D.ellipse([b[0]-r,b[1]-r,b[0]+r,b[1]+r],fill=255)
for R,w in((1.22,.085),(1.46,.035)):
    pts=[P(a,R+.018*np.sin(a*9)) for a in np.linspace(0,2*np.pi,160)]; line(d,pts,w,w)
for i in range(7):
    a0=(i-3)*.52; ph=rng.uniform(0,6); n=60; rr=np.linspace(1.46,4.15 if i%2 else 4.85,n); off=lambda r:.10*np.sin((r-1.46)*2.0+ph)*np.clip((r-1.46)/.8,0,1)*np.clip((4.9-r)/.8,0,1)
    line(d,[P(a0+off(r)/r,r) for r in rr],.105,.070)
    for j in range(5):                                         # 문양의 가지: 바깥으로 벌어진다
        r0=1.95+j*.52
        if r0>rr[-1]-.45: break
        for s in(-1,1): L=.40*(1-.06*j); line(d,[P(a0+off(r0)/r0+s*(k/8*L*.62)/(r0+k/8*L*.75),r0+k/8*L*.75) for k in range(9)],.055,.016)
C=Image.new('L',(N,N),0); c=ImageDraw.Draw(C)
def crack(p,a,L,w,dep=0):
    pts=[p]; n=int(L/.13)
    for k in range(n): a+=rng.normal(0,.34); p=(p[0]+np.cos(a)*.13,p[1]+np.sin(a)*.13); pts.append(p)
    line(c,pts,w,.012)
    if dep<3:
        for k in range(2,n-1,4):
            if rng.random()<.72: crack(pts[k],a+rng.choice([-1,1])*rng.uniform(.5,1.15),L*rng.uniform(.28,.55),w*.62,dep+1)
for k in range(9): b=np.pi+(k-4)*.33+rng.uniform(-.1,.1); q=P(b,1.5); t=b-np.pi*.75; crack(q,t,rng.uniform(3.2,5.4),.062)
for k in range(6): b=(k-2.5)*.52; q=P(b,2.3+rng.uniform(0,.8)); crack(q,b-np.pi*.75+rng.normal(0,.5),rng.uniform(1.6,2.6),.04,1)
g=np.asarray(G)>127; k=np.asarray(C)>127; dg=edt(~g)/px; dk=edt(~k)/px; ig=edt(g)/px; ik=edt(k)/px
def tl(s,seed): r=np.random.default_rng(seed).normal(size=(N,N)); r=gf(r,s,mode='wrap'); return (r/r.std())
h=-np.clip(ig/.05,0,1)*.055*np.clip(1,0,1)-np.clip(ik/.03,0,1)*.045            # 파인 자리
h+=np.exp(-dg/.06)*.012*(1+.6*tl(6,5)*.5)+np.exp(-dk/.07)*.016*(1+.5*tl(9,6))  # 밀려 올라온 가장자리
rough=np.clip(.5+.55*tl(70,1)+.25*tl(28,2),0,1)                                 # 0 = 고인 물
h+=rough*(tl(3.2,3)*.0042+tl(8,4)*.008+tl(22,7)*.012)
h=gf(h,1.1); ny,nx=np.gradient(h,1/px); 
def down(f): return f.reshape(1024,2,1024,2).mean((1,3))
y,x=np.mgrid[0:N,0:N]; R=np.hypot((x+.5)/N-.5,(y+.5)/N-.5)*U
q=lambda v:np.clip(v*.5+.5,0,1)
out=np.dstack([down(q(np.tanh(nx*.62))),down(q(np.tanh(ny*.62))),down(np.where(g,1,np.clip(1-dg/.5,0,1)*.80)),.2+.8*down(np.where(k,1,np.clip(1-dk/.5,0,1)*.80))])
im=Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8),'RGBA'); f='../../runtime-text/assets/r3770/floor.webp'; im.save(f,quality=84,method=6,alpha_quality=80,exact=True); print(os.path.getsize(f))
o=np.asarray(im).astype(float)/255; Lx,Ly=-.6,-.75; sh=.42+((o[...,0]-.5)*Lx+(o[...,1]-.5)*Ly)*-2.2; w=np.clip((o[...,2]-.86)/.1,0,1); prev=np.dstack([sh*.5,sh*.55,sh*.65])*(1-w[...,None])+w[...,None]*np.array([.6,.85,1]); prev+=(np.clip(o[...,2:3],0,1)**3)*np.array([.05,.2,.4]); prev*=1-np.clip((o[...,3:4]-.88)/.1,0,1)*.8
Image.fromarray((np.clip(prev,0,1)*255).astype(np.uint8)).save('/tmp/r3770/floor_prev.png')
