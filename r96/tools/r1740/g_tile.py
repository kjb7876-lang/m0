# 바깥 바닥 깔개(4.5칸마다 되풀이): 가장자리가 이어지게 얼룩·풀·돌을 돌려 감아 그린다. 쓰기: python3 g_tile.py p1-g-water ...
import sys,math,numpy as np,cv2
sys.path.insert(0,'/tmp/w/tk')
import tilekit as K
from PIL import Image
S,T,U=K.S,K.T,K.U
def fbmw(s,seed,oct=5,stretch=(1,1),n=S,gain=.55):
    rs=np.random.RandomState(seed);o=np.zeros((n,n),np.float32);a=1;t=0
    for i in range(oct):
        gx=max(2,int(round(s*2**i/stretch[0])));gy=max(2,int(round(s*2**i/stretch[1])));g=np.pad(rs.rand(gy,gx).astype(np.float32),((3,3),(3,3)),mode='wrap')
        # 칸 가운데가 n/g 간격으로 오게 넉넉히 키운 뒤 한 바퀴만 자른다
        X=(np.arange(n)+.5)*gx/n+3-.5;Y=(np.arange(n)+.5)*gy/n+3-.5;mx,my=np.meshgrid(X.astype(np.float32),Y.astype(np.float32));o+=a*cv2.remap(g,mx,my,cv2.INTER_CUBIC);t+=a;a*=gain
    o/=t;lo,hi=np.percentile(o,1),np.percentile(o,99);return np.clip((o-lo)/(hi-lo),0,1)
class M(tuple):pass
def patch(mods):
    for m in mods:
        if hasattr(m,'fbm'):m.fbm=fbmw
    F=K.Surf;m0,a0,l0=F.mask,F.add,F.line
    def shifts(P):
        P=np.asarray(P,np.float32);x0,y0=P.min(0);x1,y1=P.max(0);return [(i*T,j*T) for i in(-1,0,1) for j in(-1,0,1) if (i or j) and x1+i*T>-.05 and x0+i*T<T+.05 and y1+j*T>-.05 and y0+j*T<T+.05]
    def mask(s,pts,holes=()):
        r=M(m0(s,pts,holes));r.pts=pts;r.holes=holes;return r
    def add(s,m,*A,**k):
        a0(s,tuple(m) if isinstance(m,M) else m,*A,**k)
        if isinstance(m,M):
            for dx,dy in shifts(m.pts):a0(s,m0(s,[(x+dx,y+dy) for x,y in m.pts],[[(x+dx,y+dy) for x,y in h] for h in m.holes]),*A,**k)
        return s
    def line(s,pts,*A,**k):
        l0(s,pts,*A,**k)
        for dx,dy in shifts(pts):l0(s,[(x+dx,y+dy) for x,y in pts],*A,**k)
        return s
    def cracks(s,n=3,seed=0,w=.018,len_=1.6,color=None,dark=.35,area=None):
        rs=np.random.RandomState(s.seed*13+seed);m=np.zeros((S,S),np.uint8)
        def walk(x,y,a,l,wd):
            pts=[(x,y)];t=0
            while t<l:
                st=rs.uniform(.06,.16);a+=rs.uniform(-.55,.55);x+=math.cos(a)*st;y+=math.sin(a)*st;pts.append((x,y));t+=st
                if rs.rand()<.16 and l>.5: walk(x,y,a+rs.choice([-1,1])*rs.uniform(.6,1.1),(l-t)*.6,wd*.7)
            for dx,dy in [(0,0)]+shifts(pts):cv2.polylines(m,[np.round(s.P([(x+dx,y+dy) for x,y in pts])*16).astype(np.int32)],False,255,max(1,int(wd*U)),cv2.LINE_AA,4)
        for _ in range(n):walk(rs.uniform(0,T),rs.uniform(0,T),rs.uniform(0,6.3),len_*rs.uniform(.6,1.2),w)
        k=m.astype(np.float32)/255;s.h-=.03*k;s.c=s.c*(1-(k*(1-dark))[...,None]) if color is None else s.c*(1-k[...,None])+K.rgb(color)*k[...,None];return s
    F.mask,F.add,F.line,F.cracks=mask,add,line,cracks
    b0=K.blur;K.blur=lambda a,u:cv2.GaussianBlur(np.pad(a,((128,128),(128,128)),mode='wrap'),(0,0),max(.3,u*U))[128:-128,128:-128] if a.shape==(S,S) else b0(a,u)
def make(name,f,out='/tmp/w/bl/decal',n=640):
    o=f();o=np.asarray(o,np.float32);w=np.pad(o,((8,8),(8,8),(0,0)),mode='wrap')
    # 붓결 마감이 가장자리에서 거울로 끊긴 2~3점을 양쪽에서 섞어 잇는다
    k=6
    for ax in(0,1):
        q=np.moveaxis(o,ax,0);a=q[:k].copy();b=q[-k:].copy();t=(np.arange(k,dtype=np.float32)+.5)/k;t=t[:,None,None];m=(q[0]+q[-1])*.5;q[:k]=a*t+m*(1-t);q[-k:]=b*t[::-1]+m*(1-t[::-1]);o=np.moveaxis(q,0,ax)
    Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8)).resize((n,n),Image.LANCZOS).save(f'{out}/{name}.webp',quality=88,method=6)
if __name__=='__main__':
    sys.path.insert(0,'/tmp/w/r17');import t_p1,t_p4;import importlib
    mods=[K,t_p1,t_p4]+[sys.modules[m] for m in('t_p3','t_p2','t_p5','t_p6','t_p7','tk2') if m in sys.modules];patch(mods)
    import t_mam
    G={**t_p1.GROUNDS1,**t_p4.GROUNDS,**t_mam.GROUNDSM}
    for n in sys.argv[1:]:make(n,G[n]);print(n,flush=True)
