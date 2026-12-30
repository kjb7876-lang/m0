import numpy as np, sys
from scipy.ndimage import map_coordinates as mc, gaussian_filter as gf
from PIL import Image
N=int(sys.argv[1]) if len(sys.argv)>1 else 256; SS=2; M=N*SS; nf=16
rng=np.random.default_rng(21)
def tile(n,s,seed):   # 이어지는 잡음
    r=np.random.default_rng(seed).normal(size=(n,n)); r=gf(r,s,mode='wrap'); return (r/r.std()).astype(np.float32)
TX=[tile(512,s,70+i) for i,s in enumerate((44,22,11,5.5))]
def nz(u,v,k): return mc(TX[k],[(v*512)%512,(u*512)%512],order=1,mode='grid-wrap',prefilter=False)
def fb(u,v): return nz(u,v,0)*.5+nz(u*1.1+.3,v*1.1,1)*.32+nz(u*1.3+.1,v*1.25,2)*.2+nz(u*1.3+.7,v*1.4,3)*.1
y,x=np.mgrid[0:M,0:M].astype(np.float32); X=((x+.5)/M-.5)*2; Y=1-(y+.5)/M      # X -1..1, Y 0(아래)..1
foot=.10; Yb=(Y-foot)/(1-foot)
tong=[(-.50,.40,.12,-.30,.10),(-.29,.66,.14,-.16,.04),(-.08,.93,.17,-.03,.0),(.14,.80,.15,.07,.03),(.36,.58,.13,.20,.07),(.54,.33,.11,.34,.12),(-.18,.50,.12,-.22,.15),(.25,.46,.11,.26,.16)]
smo=np.load('/tmp/r3770/dust_f.npy') if False else None
out=[]
for f in range(nf):
    t=f/(nf-1); grow=1-np.exp(-t*9.5); die=np.clip((t-.26)/.86,0,1)**.85
    v=t*1.55
    wx=fb(X*.33+.2,-Yb*.33+v*.85)*.085*(.25+Yb*1.5); wy=fb(X*.36+.6,-Yb*.36+v*.7+.4)*.05
    XX=X+wx; YY=Yb+wy
    F=np.full_like(X,-9.)
    for cx,h,w,lean,dl in tong:
        g=np.clip((t-dl*.55)/.16,0,1)**.7; H=max(h*g*(1+.18*t),.02); b=YY/H                       # b 0..1 불꽃 키
        c=cx+lean*(np.clip(b,0,1.5)**1.6)*.8; ww=w*(1-.80*np.clip(b,0,1.05)**1.25)*(1-.25*die)
        s=1-np.abs(XX-c)/np.maximum(ww,.008); s=np.where((b>1.06)|(YY<-.16),-3,np.minimum(s,(1.05-b)*3.2)); F=np.maximum(F,s)
    base=1-np.sqrt((XX/ .66)**2+((YY+.005)/.085)**2); base=np.where(t<.02,base,base)*1.15; F=np.maximum(F,base-(1-min(1,.25+grow*1.3))*1.2)
    er=fb(X*.62+.11,-Yb*.42+v*1.25+.2); er2=fb(X*1.3+.5,-Yb*.72+v*1.5)
    low=np.clip(1-Yb*2.2,0,1)
    val=F*1.0+er*.30+er2*.13+.10-die*(1.55-.35*low*0+.35*low)*1.0-np.clip(Yb-.80,0,1)*2.2
    ss=lambda a,b,q:np.clip((q-a)/(b-a),0,1)**2*(3-2*np.clip((q-a)/(b-a),0,1))
    ink=ss(-.12,.02,val); deep=ss(.04,.18,val); mid=ss(.24,.52,val+er2*.05); hot=ss(.62,.98,val+er*.08)*(1-die*.7); 
    tipdark=np.clip(Yb*1.05,0,1)
    col=np.array([.016,.022,.055])*np.ones((M,M,3))
    mixc=lambda c,d,a:c*(1-a[...,None])+np.array(d)*a[...,None]
    col=mixc(col,[.06,.125,.40],deep); col=mixc(col,[.18,.48,.90],mid*(1-.30*tipdark)); col=mixc(col,[.80,.94,1.0],hot*(1-.45*tipdark))
    a=ink*(.55+.40*deep); a=a*np.clip((Y-.012-.075*(X/.75)**2)/.055,0,1); 
    # 흩어지는 불티
    r2=np.random.default_rng(4)
    for k in range(26):
        sx=r2.uniform(-.55,.55); sp=r2.uniform(.45,1.05); t0=r2.uniform(0,.35); q=(t-t0)/.62
        if q<=0 or q>=1: continue
        px=sx*(1+.7*q)+.05*np.sin(q*9+k); py=.12+sp*(1-(1-q)**2)*.86; sz=(.010+.012*r2.random())*(1-q*.75)
        if py>.95: continue
        e=np.exp(-(((X-px)/sz)**2+((Yb-py)/(sz*1.9))**2)); col=mixc(col,[.62,.90,1.],np.clip(e*1.6,0,1)); a=np.maximum(a,np.clip(e*1.5,0,1)*(1-q)**.5)
    g=np.clip((1-np.abs(X))/.10,0,1)*np.clip(Y/.03,0,1)*np.clip((1-Y)/.06,0,1); a=a*g*np.clip((nf-f)/3.,0,1)
    im=np.dstack([col*a[...,None],a]); im=im.reshape(N,SS,N,SS,4).mean((1,3)); al=im[...,3]; al=np.where(al<.012,0,al); rgb=np.where(al[...,None]>0,im[...,:3]/np.maximum(al[...,None],1e-4),0)
    out.append((np.clip(np.dstack([rgb,al]),0,1)*255+.5).astype(np.uint8))
np.save('/tmp/r3770/erupt_f.npy',np.array(out)); sh=Image.new('RGBA',(N*8,N*2),(62,60,62,255))
for i,o in enumerate(out): sh.alpha_composite(Image.fromarray(o),((i%8)*N,(i//8)*N))
sh.convert('RGB').resize((1600,400)).save('/tmp/r3770/erupt_prev.png')
