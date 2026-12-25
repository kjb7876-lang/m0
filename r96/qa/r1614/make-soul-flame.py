# make-soul-flame.py out.webp [preview.jpg] : the shoulder spirit flame (assets/r1600/soul-flame.webp), a looping will-o'-the-wisp, 16 pictures in an 8x2 sheet of 128x160 cells. R = heat, G = ink edge, B = cover
#  The flame is a head plus a chain of beads that rise, sway and shrink, melted together; four nested sizes of the same chain give the firm painted steps.
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
N,CW,CH,S=16,128,160,3;W,H=CW*S,CH*S;rng=np.random.default_rng(int(os.environ.get('SEED','3')));K=8;tau=2*np.pi
Y,X=np.mgrid[0:H,0:W].astype(np.float64);x=((X+.5)/W-.5)*(CW/CH);y=1-(Y+.5)/H# in cell heights, y up
ss=lambda a,b,v:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
G=rng.standard_normal((9,14))
def grain(yy,xx):py,px=G.shape;return map_coordinates(np.concatenate([G,G[:3]],0),[np.mod(yy,py),np.clip(xx,0,px-1.001)],order=3,mode='nearest')
ph=rng.uniform(0,1,K);side=np.where(np.arange(K)%2,1,-1);cy,R,TOP=.265,.150,.66
def chain(t,s,cut,lean):# signed distance to the head and its beads, sizes times s, beads vanish after the share cut of their life
    d=np.hypot((x+lean*.01)*1.04,(y-cy))-R*s*(1+.05*np.sin(tau*2*t+.7))
    for i in range(K):
        u=(t+i/K)%1;v=u/cut
        if v>=1:continue
        yy=cy+TOP*u**.86;r=R*s*.92*(1-v)**.72*(.86+.22*np.sin(tau*ph[i]));sway=(.105*np.sin(tau*(t*1-u*.72)+.4)+.050*side[i]*np.sin(np.pi*min(1,u*1.5)))*u**1.05
        d=smin(d,np.hypot(x-sway,(y-yy)*.80)-r,.050*s+.012)
    return d
out=[]
for f in range(N):
    t=f/N;wob=.010*grain(y*7-t*9,(x+.5)*9)*ss(.18,.55,y)
    d0=chain(t,1.00,1.00,0)+wob;d1=chain(t,.76,.80,0)+wob*.8;d2=chain(t,.54,.52,0)+wob*.5
    e=.0045;cover=ss(e,-e,d0);mid=ss(e,-e,d1);hot=ss(e,-e,d2);core=np.exp(-((x/.055)**2+((y-cy+.012)/.068)**2)*.5)
    heat=(.20+.30*mid+.26*hot+.30*core+.10*ss(.10,-.12,d0)*(1-hot)-.10*ss(.35,.9,y)*(1-mid))*cover
    w=.016+.010*ss(-.4,.8,grain(y*5-t*9+3,(x+.5)*7))+.010*ss(.30,.12,y);ink=cover*ss(-w-.010,-w+.006,d0)
    out.append(np.stack([np.clip(heat,0,1),ink,cover],-1).reshape(CH,S,CW,S,3).mean((1,3)))
P=np.zeros((CH*2,CW*8,3))
for f,a in enumerate(out):P[(f//8)*CH:(f//8+1)*CH,(f%8)*CW:(f%8+1)*CW]=a
edge=max(a[:2].max() for a in out),max(a[-2:].max() for a in out),max(max(a[:,:2].max(),a[:,-2:].max()) for a in out);print('largest value on the cell edge top/bottom/side',edge)
Image.fromarray(np.round(np.clip(P,0,1)*255).astype(np.uint8)).save(sys.argv[1],quality=90,method=4);print('sheet',P.shape,os.path.getsize(sys.argv[1]))
if len(sys.argv)>2:
    H0={'hwando':(0xd6deea,0xffc648),'slayer':(0xde1634,0xe2e8f2),'hunter':(0xff6028,0xe2e8f2),'gunner':(0x467cff,0xe2e8f2),'neon':(0x3ee6c1,0xe2e8f2),'seoha':(0x78ceff,0xe2e8f2),'michaela':(0xb21a3e,0xe2e8f2),'lauren':(0xa462ff,0xe2e8f2),'persona':(0xcc3428,0xffb08c),'ego':(0xc8323f,0xf2c3c8)}
    c=lambda h:np.array([h>>16&255,h>>8&255,h&255])/255;rows=[];s=lambda p,q,v:np.clip((v-p)/(q-p),0,1)
    for k,(a,b) in H0.items():
        t0,t1=c(a),c(b);row=[]
        for f in range(0,16,2):
            h,i,cv=[out[f][...,j:j+1] for j in range(3)];dark=t0*.50+np.array([.02,.0,.03]);hi=np.minimum(1,t0*.55+t1*.20+.28);wh=np.minimum(1,t0*.10+.92)
            col=dark+(t0-dark)*s(.18,.46,h);col=col+(hi-col)*s(.52,.72,h)*.9;col=col+(wh-col)*s(.76,1.0,h);col=col+(t0*.08+np.array([.02,.02,.03])-col)*i*.9
            bg=np.ones((CH,CW,3))*np.array([.33,.50,.27]);g=np.exp(-((x/.21)**2+((y-.36)/.25)**2)*.5).reshape(CH,S,CW,S).mean((1,3))[...,None]*.20*(1-cv);im=bg*(1-g)+(t0*.8+.2)*g;im=im*(1-cv)+col*cv;row.append(im)
        rows.append(np.concatenate(row,1))
    Z=np.concatenate([np.concatenate(rows[:5],0),np.concatenate(rows[5:],0)],1);Z=Image.fromarray((np.clip(Z,0,1)*255).astype(np.uint8));K1=Z.resize((Z.width//6,Z.height//6),Image.LANCZOS);K2=K1.resize((K1.width*3,K1.height*3),Image.NEAREST);T=Image.new('RGB',(Z.width,Z.height+K2.height),(84,127,69));T.paste(Z,(0,0));T.paste(K2,(0,Z.height));T.paste(K1,(K2.width+20,Z.height+10));T.save(sys.argv[2],quality=90);print(T.size)
