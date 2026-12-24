# 겹치기: 뒤 연기 → 입체(끝에는 삭음) → 앞 연기·불길·불티. python comp.py 이름... → sheets/<이름>.webp (6×4, 256칸)
import sys,os; sys.path[:0]=['/tmp/r1640/fx','/tmp/r1640/art']
import numpy as np; from PIL import Image; from blob import *; from post import finish
from scipy.ndimage import label,distance_transform_edt,binary_opening
R0='/tmp/r1640/sig/raw/'; OUT='/tmp/r1640/sig/sheets/'; cl=lambda v,a=0.0,b=1.0:max(a,min(b,v)); rp=lambda f,a,b:cl((f-a)/(b-a))
def defringe(a,reach=3.2,dark=.72): # 반투명한 바깥 줄은 바로 안쪽 또렷한 점의 색을 조금 어둡게 이어받는다(허연 테 없음)
    al=a[...,3]; core=al>=.96
    if not core.any(): return a
    d,ix=distance_transform_edt(~core,return_indices=True); m=(al>0)&(~core)&(d<=reach); src=a[ix[0],ix[1],:3]; k=(1-(1-dark)*np.clip(d/2,0,1))[...,None]; a[...,:3]=np.where(m[...,None],np.minimum(src*k,1),a[...,:3]); return a
def solid(n,f,**k):
    p=R0+'%s/%02d.png'%(n,f)
    if not os.path.exists(p): return empty()
    a=np.asarray(finish(p,size=N,**k),F)/255; m=a[...,3]>.12; lb,c=label(m,np.ones((3,3)))
    a=a.copy(); a[...,3]=np.where(a[...,3]<.03,0,a[...,3]); return defringe(a)
def rank(seed,s1=11,s2=3): r=np.random.default_rng(seed); g=lambda s:gaussian_filter(r.random((N,N)),s,mode='wrap'); a,b=g(s1),g(s2); q=.55*(a-a.min())/(a.max()-a.min())+.45*(b-b.min())/(b.max()-b.min()); return (np.argsort(np.argsort(q,axis=None)).reshape(q.shape)/q.size).astype(F)
def burn(a,p,nz,tone,w=.07): # p 만큼 삭고 가장자리는 빛난다
    if p<=0: return a
    b=a.copy(); g=np.clip((nz-p)/.03,0,1); rim=np.clip(1-(nz-p)/w,0,1)*(nz>=p); r2=np.clip(1-(nz-p)/(w*2.4),0,1)*(nz>=p); b[...,:3]*=(1-.55*r2[...,None]); b[...,:3]=b[...,:3]*(1-rim[...,None])+hexc(tone)*rim[...,None]; b[...,3]*=g; return np.clip(b,0,1)
def updown(nz,k=.35,down=True): y=(Yg-30)/180; y=np.clip(y,0,1); return np.clip(nz*(1-k)+(y if down else 1-y)*k,0,1)
def fade(a,k): b=a.copy(); b[...,3]*=k; return b
def burst(seed,f0,n,x=128,y=198,sp=20,up=10,r=(18,32),life=(10,18),w=16,drag=.25,rise=.7,e0=.12,flat=.24):
    C=Cloud(seed); R=C.r
    for i in range(n): a=R.uniform(0,2*np.pi); k=R.uniform(.45,1); C.add(f0+R.uniform(0,1.8),x+np.cos(a)*w,y+np.sin(a)*w*.3,np.cos(a)*sp*k,np.sin(a)*sp*flat*k-R.uniform(.1,1)*up*(1-abs(np.cos(a))*.5),7,R.uniform(*r),R.uniform(*life),z=np.sin(a)*24,drag=drag,rise=rise,e0=e0)
    return C
def split(P): return [p for p in P if p['z']<0],[p for p in P if p['z']>=0]
class Fire:
    """불길: 알갱이 혀. t0..t1 동안 피어오른다"""
    def __init__(s,seed,t0,t1,n=60,x=128,y=201,sp=30,h=130,w=17,life=(5,9),lean=0.0,peak=10): r=np.random.default_rng(seed); s.L=[dict(x=r.uniform(-1,1),t0=r.uniform(t0,t1),life=r.uniform(*life),k=r.uniform(.6,1.25),s=i) for i in range(n)]; s.__dict__.update(x=x,y=y,sp=sp,h=h,w=w,lean=lean,peak=peak,t0=t0,t1=t1)
    def at(s,f):
        P=[]
        for q in s.L:
            t=f-q['t0']
            if t<0 or t>q['life']: continue
            u=t/q['life']; env=.30+.70*min(1,max(0,(q['t0']-s.t0+1.5)/max(1,s.peak-s.t0))); 
            if q['t0']>s.peak+1: env*=.8*(1-.55*(q['t0']-s.peak)/max(1,s.t1-s.peak))
            bx=q['x']*np.sqrt(abs(q['x'])); up=max(0,u-.38)/.62; h=q['k']*env*(.2*s.h+.9*s.h*np.sin(np.pi*min(1,u*.78+.12)))*(1-.42*abs(bx)); w=q['k']*env*(s.w*(1-u*.62)+3)*(1-.2*abs(bx)); P.append(dict(x=s.x+bx*s.sp*(.5+.6*env)*(1-.30*up)+s.lean*up*14,y=s.y-abs(bx)*-2-up**1.3*70*env*q['k'],h=h*(1-.45*up),w=w,b=(1-.72*u**1.5)*(1-.22*abs(bx)),s=q['s'],ph=f*.55,lean=-bx*.9+np.sin(q['s'])*.5+s.lean))
        return P
class Embers:
    def __init__(s,seed,f0,n,x=128,y=190,vx=55,vy=(60,170),g=130,life=(6,14),size=(1.2,2.6),spread=26,over=2.0): r=np.random.default_rng(seed); s.p=[(f0+r.uniform(0,over),x+r.uniform(-1,1)*spread,y+r.uniform(-1,1)*8,r.uniform(-1,1)*vx,-r.uniform(*vy),r.uniform(*life),r.uniform(*size)) for _ in range(n)]; s.g=g
    def at(s,f):
        o=[]
        for t0,x,y,vx,vy,l,z in s.p:
            t=(f-t0)/16
            if t<0 or t*16>l: continue
            u=t*16/l; o.append((x+vx*t,y+vy*t+.5*s.g*t*t,vx,vy+s.g*t,z*(1-u*.6),(1-u)**.6))
        return o
def cracks(f,f0,seed,col,reach=70,n=9,hot=1.0,dark='#0a0707',fadeat=(17,23)):
    """바닥 금: 안쪽부터 뻗고 속이 빛난다(누운 그림: 세로 .47)"""
    g=ease((f-f0)/7); 
    if g<=0: return empty()
    r=np.random.default_rng(seed); al=np.zeros((N,N),F); li=np.zeros((N,N),F); k=1-rp(f,*fadeat)
    for i in range(n):
        a=2*np.pi*(i+r.uniform(-.3,.3))/n; x,y=0.0,0.0; L=reach*r.uniform(.55,1); m=int(L/3); w=r.uniform(2.2,4.2)
        for j in range(m):
            if j/m>g: break
            a+=r.uniform(-.38,.38); x+=np.cos(a)*3; y+=np.sin(a)*3; ww=w*(1-j/m)**.8+.35; b=win(128+x,200+y*.47,ww+2)
            if not b: continue
            d=np.hypot(Xg[b[0]:b[1],b[2]:b[3]]-128-x,(Yg[b[0]:b[1],b[2]:b[3]]-200-y*.47)*1.4); al[b[0]:b[1],b[2]:b[3]]=np.maximum(al[b[0]:b[1],b[2]:b[3]],np.clip(ww+.6-d,0,1)); li[b[0]:b[1],b[2]:b[3]]=np.maximum(li[b[0]:b[1],b[2]:b[3]],np.clip((ww*.62-d)/1.2+.4,0,1))
    c=hexc(dark)+(hexc(col)-hexc(dark))*(li*hot)[...,None]; return np.dstack([np.clip(c,0,1),al*k]).astype(F)
INK=hexc('#0a0605')
def pop(a,w=2.6,k=.82,con=1.22,sat=1.16): # 게임에서는 .7 로 비치므로: 명암을 벌리고 또렷한 덩어리 둘레에 먹선 한 겹(불티·연기에는 없음)
    c=a[...,:3]; al=a[...,3]; m0=al>.02
    if not m0.any(): return a
    g=c.mean(-1,keepdims=True); c=g+(c-g)*sat; c=np.clip((c-.42)*con+.40,0,1); core=binary_opening(al>=.72,iterations=2)
    if not core.any(): b=a.copy(); b[...,:3]=c; return b
    d=distance_transform_edt(~core); ink=np.clip(w+.5-d,0,1)*k*(~core); out=al+ink*(1-al); o=np.where(out[...,None]>1e-4,(c*al[...,None]+INK*(ink*(1-al))[...,None])/np.maximum(out,1e-4)[...,None],0); return np.dstack([o,out]).astype(F)
def shrink(a):
    if N==256: return a
    b=a.copy(); b[...,:3]*=b[...,3:]; q=np.dstack([np.asarray(Image.fromarray(b[...,i]).resize((256,256),Image.LANCZOS),F) for i in range(4)]); q=np.clip(q,0,1); q[...,:3]=np.where(q[...,3:]>.003,q[...,:3]/np.maximum(q[...,3:],.003),0); return np.clip(q,0,1)
def tidy(a,reach=3,big=900): # 칸 끝에 걸려 반쯤 잘린 작은 조각은 지운다(큰 몸은 그대로 두고 zoom.json 으로 넓힐 것)
    al=a[...,3]; lb,c=label(al>.06,np.ones((3,3)))
    if not c: return a
    ed=np.zeros(al.shape,bool); ed[:reach]=ed[-reach:]=True; ed[:,:reach]=ed[:,-reach:]=True; n=np.bincount(lb.ravel()); hit=[k for k in np.unique(lb[ed]) if k and n[k]<big]
    if hit: a=a.copy(); a[...,3]=np.where(np.isin(lb,hit),0,al)
    return a
def save(n,fr):
    os.makedirs(OUT,exist_ok=True); W=Image.new('RGBA',(256*6,256*4))
    for i,a in enumerate(fr):
        a=pop(a).copy(); a=tidy(shrink(a)).copy(); al=a[...,3]; al[al<.02]=0
        for e in range(6): k=e/6; al[e,:]*=k; al[-1-e,:]*=k; al[:,e]*=k; al[:,-1-e]*=k  # 칸 끝에서 잘린 선이 생기지 않게
        W.paste(Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'),'RGBA'),((i%6)*256,(i//6)*256))
    W.save(OUT+n+'.webp',quality=82,method=4,alpha_quality=90)
def run(table):
    names=sys.argv[1:] or list(table)
    for n in names: fr=table[n](); save(n,fr); grid(fr,'/tmp/r1640/sig/out/c-%s.jpg'%n,S=190,cols=8,bg=(58,54,51)); print(n,round(os.path.getsize(OUT+n+'.webp')/1e3),'KB',flush=True)
