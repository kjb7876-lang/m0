# 덩어리(알갱이)로 쌓는 연기·먼지·불길: 알갱이마다 제 무늬를 지니고 움직여서 형태가 칸마다 진짜로 바뀐다. 칸 256px, 바닥 y=200, y 는 아래로 +
import numpy as np, math
from scipy.ndimage import gaussian_filter, map_coordinates
import os,sys,json
_z='/tmp/r1640/sig/zoom.json'; N=int((json.load(open(_z)) if os.path.exists(_z) else {}).get(sys.argv[1] if len(sys.argv)>1 else '',256)) # 큰 물건은 넓은 칸(288·320…)에서 겹친 뒤 256 으로 줄인다. 좌표는 그대로 바닥 (128,200)
F=np.float32; OX,OY=(N-256)//2,200*N//256-200; Yi,Xi=np.mgrid[0:N,0:N].astype(F); Yg,Xg=Yi-OY,Xi-OX
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in (1,3,5)],F)
def _nz(seed,sc,n=512):
    r=np.random.default_rng(seed); a=gaussian_filter(r.standard_normal((n,n)).astype(F),sc,mode='wrap'); return a/a.std()
T1,T2,T3=_nz(1,3.2),_nz(2,7),_nz(3,16)
def tex(T,x,y): return T[(y.astype(int))%512,(x.astype(int))%512]
ease=lambda u:1-(1-min(1,max(0,u)))**3
def win(px,py,r): px,py=px+OX,py+OY; a=int(max(0,py-r)),int(min(N,py+r+1)),int(max(0,px-r)),int(min(N,px+r+1)); return a if a[0]<a[1] and a[2]<a[3] else None
def puffs(parts,lo,mid,hi,warp=.42,light=(-.6,-.72),tones=0,soft=.26,rim=None,amax=.97,glow=None):
    """parts: dict(x,y,r,a=1,e=0(삭음 0~1),s=씨앗,sq=세로 비,z=앞뒤). 앞 알갱이가 뒤 알갱이를 덮는다"""
    H=np.full((N,N),-1e3,F); A=np.zeros((N,N),F); E=np.zeros((N,N),F)
    for p in sorted(parts,key=lambda q:q.get('z',0)):
        r=p['r']; 
        if r<1 or p.get('a',1)<=.01: continue
        w=win(p['x'],p['y'],r*1.6); 
        if not w: continue
        y,x=Yg[w[0]:w[1],w[2]:w[3]],Xg[w[0]:w[1],w[2]:w[3]]; dx,dy=(x-p['x']),(y-p['y'])/p.get('sq',.86); s=p.get('s',0); k=36/max(12,r); ox,oy=dx*k+s*97+200,dy*k+s*53+200
        n1,n2=tex(T2,ox,oy),tex(T1,ox*1.6,oy*1.6); d=np.sqrt(dx*dx+dy*dy)/r; d=d*(1+warp*(.17*n1+.09*n2)); h=np.sqrt(np.clip(1-d*d,0,1))*r+n1*r*.055+n2*r*.012; e=p.get('e',0)
        a=np.clip((1-d)/soft,0,1)*p.get('a',1); 
        if e>0: a=a*np.clip((.42+.24*n1+.05*n2+.75*(1-d)-e*1.35)/.34,0,1)
        base=p.get('z',0)*.55; top=h+base; H0=H[w[0]:w[1],w[2]:w[3]]; m=a>.02; k2=np.clip((top-H0)/(r*.42)+.5,0,1)*m; H[w[0]:w[1],w[2]:w[3]]=np.where(m,np.where(H0<-500,top,H0*(1-k2)+top*k2),H0); A0=A[w[0]:w[1],w[2]:w[3]]; A[w[0]:w[1],w[2]:w[3]]=a+A0*(1-a); E0=E[w[0]:w[1],w[2]:w[3]]; E[w[0]:w[1],w[2]:w[3]]=np.where(k2>.5,p.get('g',0),E0)
    if A.max()<.02: return np.zeros((N,N,4),F)
    m=(H>-500).astype(F); fill=np.where(m>0,H,0); g1=gaussian_filter(fill,1.5)/np.maximum(gaussian_filter(m,1.5),.05); g2=gaussian_filter(fill,7)/np.maximum(gaussian_filter(m,7),.05); gy,gx=np.gradient(g1); L=1/np.sqrt(1+gx*gx+gy*gy); li=np.clip((gx*light[0]*-1*-1+gy*light[1]*-1*-1)*-1*-1,-3,3); li=(-(gx*-light[0])-(gy*-light[1])); li=np.clip(.44+.40*(-li)*L*-1+.13*np.clip((g1-g2)/7,-1.8,1.6),0,1)
    if tones: t=li*tones; fl=np.floor(t); li=(fl+np.clip((t-fl-.28)/.44,0,1))/tones
    a,b,c=hexc(lo),hexc(mid),hexc(hi); q=li[...,None]; rgb=np.where(q<.5,a+(b-a)*q*2,b+(c-b)*(q*2-1))
    if glow is not None: rgb=rgb+(hexc(glow)-rgb)*np.clip(E,0,1)[...,None]
    return np.dstack([rgb,np.clip(A,0,1)*amax]).astype(F)
def licks(parts,ramp,warp=.5,edge=.03,amax=1.0):
    """불꽃 혀: parts dict(x,y(뿌리),h(키),w(폭),b(밝기),s,lean). ramp=[(열,색)...] 어두운 바깥 → 밝은 속"""
    Q=np.zeros((N,N),F)
    for p in parts:
        h,w=p['h'],p['w']; 
        if h<2: continue
        y0,x0=p['y'],p['x']; a=win(x0,y0-h*.45,max(h*.75,w*1.8)+6)
        if not a: continue
        y,x=Yg[a[0]:a[1],a[2]:a[3]],Xg[a[0]:a[1],a[2]:a[3]]; v=(y0-y)/h; s=p.get('s',0); ph=p.get('ph',0); sway=(np.sin(v*4.2+s*2.1-ph*1.0)*.34*np.clip(v,0,1.2)+p.get('lean',0)*np.clip(v,0,1.4)**1.5)*w
        n=tex(T1,(x-x0)*.9+s*71+200,(y-y0)*.75+ph*11+s*37+200)*.6+tex(T2,(x-x0)*1.0+s*31+200,(y-y0)*.8+ph*9+s*17+200)*.5; dx=(x-x0-sway)/w; 
        prof=np.where(v<.22,np.sqrt(np.clip((v+.10)/.32,0,1)),np.clip(1-(v-.22)/.78,0,1)**.78); k=1-np.abs(dx)/np.maximum(prof*(1+.26*n*warp*2),.02); q=np.clip(k,0,1)**.62*np.clip((1.02-v)/.5,0,1)**.35*(v>-.12)*p.get('b',1); Q[a[0]:a[1],a[2]:a[3]]=np.maximum(Q[a[0]:a[1],a[2]:a[3]],q)
    q=gaussian_filter(Q,.55); xs=[0]; cs=[(*hexc(ramp[0][1]),0)]
    for t,c in ramp: xs+=[t,t+edge]; cs+=[cs[-1],(*hexc(c),1)]
    o=np.stack([np.interp(q,xs,[c[i] for c in cs]) for i in range(4)],-1).astype(F); o[...,3]*=amax; return o
def sparks(pts,col='#ffd9a0',tail='#d8461e',n=N):
    """불티: (x,y,vx,vy,크기,세기) 를 짧은 꼬리로"""
    o=np.zeros((n,n,4),F); hot,cold=hexc(col),hexc(tail)
    for x,y,vx,vy,s,b in pts:
        L=max(1.5,min(14,math.hypot(vx,vy)*.045)); a=win(x,y,L+s*3+2)
        if not a or b<=.02: continue
        yy,xx=Yg[a[0]:a[1],a[2]:a[3]]-y,Xg[a[0]:a[1],a[2]:a[3]]-x; m=math.hypot(vx,vy) or 1; ux,uy=vx/m,vy/m; al=xx*ux+yy*uy; ac=-xx*uy+yy*ux; t=np.clip(-al/L,0,1); wd=s*(1-.75*t); q=np.clip(1.2-np.abs(ac)/np.maximum(wd,.3),0,1)*np.clip(1-(al/s),0,1)*np.clip((L+al)/2+.5,0,1); q=np.clip(q,0,1)*b*(1-t*.7); c=hot+(cold-hot)*t[...,None]; d=o[a[0]:a[1],a[2]:a[3]]; k=q>d[...,3]; d[k]=np.dstack([c,q])[k]
    return o
def glowdisc(x,y,rx,ry,col,a): d=((Xg-x)/rx)**2+((Yg-y)/ry)**2; q=np.exp(-d*1.6)*a; return np.dstack([np.broadcast_to(hexc(col),(N,N,3)),q]).astype(F)
def over(dst,src):
    a=src[...,3:]; d=dst[...,3:]; o=a+d*(1-a); rgb=(src[...,:3]*a+dst[...,:3]*d*(1-a))/np.maximum(o,1e-4); return np.concatenate([rgb,o],-1).astype(F)
def empty(): return np.zeros((N,N,4),F)
def grid(fr,path,S=170,cols=8,bg=(46,42,40)):
    from PIL import Image
    W=Image.new('RGB',(S*cols,S*((len(fr)+cols-1)//cols)),bg)
    for i,a in enumerate(fr): im=Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'),'RGBA').convert('RGBa').resize((S,S),Image.LANCZOS).convert('RGBA'); W.paste(im,((i%cols)*S,(i//cols)*S),im)
    W.save(path,quality=90)
# ---- 알갱이 움직임 ----
class Cloud:
    """터짐/뿜기: born 칸에 생겨 life 칸 동안 산다. 저항으로 느려지고 부풀며 삭는다"""
    def __init__(s,seed): s.r=np.random.default_rng(seed); s.p=[]
    def add(s,f,x,y,vx,vy,r0,r1,life,z=0,drag=.16,rise=0.0,e0=.35,sq=.86,g=0): s.p.append(dict(f=f,x=x,y=y,vx=vx,vy=vy,r0=r0,r1=r1,life=life,z=z,drag=drag,rise=rise,e0=e0,sq=sq,g=g,s=int(s.r.integers(1,400))))
    def at(s,f):
        o=[]
        for p in s.p:
            t=f-p['f']; 
            if t<0 or t>p['life']: continue
            u=t/p['life']; k=(1-math.exp(-p['drag']*t))/p['drag']; o.append(dict(x=p['x']+p['vx']*k,y=min(203,p['y']+p['vy']*k-p['rise']*t),r=p['r0']+(p['r1']-p['r0'])*ease(u*1.3),e=max(0,(u-p['e0'])/(1-p['e0'])),a=min(1,(t+1)/1.5),z=p['z'],s=p['s'],sq=p['sq'],g=p['g']*max(0,1-u*2.2)))
        return o
