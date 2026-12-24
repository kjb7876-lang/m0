import os
# R1620 바닥·벽 그림 공방(2D 높이그림 → 빛·때·붓결). 한 칸 = 4.5칸(1024px), 가로세로 거울 반복. 바닥은 위에서 고른 빛, 벽은 위에서 내려오는 빛.
import numpy as np,cv2,sys,math
from PIL import Image
sys.path.insert(0,'/tmp/w/bl');from paint import kuwahara
S=2048;T=4.5;U=S/T
def rgb(h): return np.array([(h>>16)&255,(h>>8)&255,h&255],np.float32)/255
def fbm(s,seed,oct=5,stretch=(1,1),n=S,gain=.55):
    """0..1 얼룩. s = 4.5칸 안의 굵은 무늬 수. stretch=(가로,세로) 늘임"""
    rs=np.random.RandomState(seed);o=np.zeros((n,n),np.float32);a=1;t=0
    for i in range(oct):
        gx=max(2,int(round(s*2**i/stretch[0])));gy=max(2,int(round(s*2**i/stretch[1])));g=rs.rand(gy+3,gx+3).astype(np.float32);b=cv2.resize(g,(int(n*(gx+3)/gx)+1,int(n*(gy+3)/gy)+1),interpolation=cv2.INTER_CUBIC)[:n,:n];o+=a*b;t+=a;a*=gain
    o/=t;lo,hi=np.percentile(o,1),np.percentile(o,99);return np.clip((o-lo)/(hi-lo),0,1)
def blur(a,u): return cv2.GaussianBlur(a,(0,0),max(.3,u*U),borderType=cv2.BORDER_REFLECT)
class Surf:
    def __init__(s,base,seed=1,wall=False):
        s.h=np.zeros((S,S),np.float32);s.c=np.ones((S,S,3),np.float32)*(rgb(base) if isinstance(base,int) else base);s.rs=np.random.RandomState(seed);s.seed=seed;s.wall=wall;s.lum=np.zeros((S,S),np.float32)
    # 좌표: x 오른쪽, y 위(벽: 바닥=0) 또는 아래(바닥)
    def P(s,pts):
        a=np.array(pts,np.float32)*U
        if s.wall:a[:,1]=S-a[:,1]
        return a
    def mask(s,pts,holes=()):
        """(모양, 자리) — 자리 = 전체 그림에서의 (y0,y1,x0,x1). 필요한 네모만 다룬다"""
        a=s.P(pts);pad=6;x0=int(max(0,np.floor(a[:,0].min())-pad));x1=int(min(S,np.ceil(a[:,0].max())+pad));y0=int(max(0,np.floor(a[:,1].min())-pad));y1=int(min(S,np.ceil(a[:,1].max())+pad))
        if x1-x0<1 or y1-y0<1:return np.zeros((1,1),np.float32),(0,1,0,1)
        m=np.zeros((y1-y0,x1-x0),np.uint8);o=np.array([x0,y0],np.float32);cv2.fillPoly(m,[np.round((a-o)*16).astype(np.int32)],255,cv2.LINE_AA,4)
        for h in holes: cv2.fillPoly(m,[np.round((s.P(h)-o)*16).astype(np.int32)],0,cv2.LINE_AA,4)
        return m.astype(np.float32)/255,(y0,y1,x0,x1)
    def rect(s,x0,y0,x1,y1): return [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
    def add(s,m,color=None,dh=0,bevel=.02,mix=1.0,set_h=None):
        """m: (0..1 모양, 자리). dh 만큼 솟고(음수면 파임) bevel 칸만큼 모서리가 눕는다"""
        m,(y0,y1,x0,x1)=m if isinstance(m,tuple) else (m,(0,S,0,S));Hh=s.h[y0:y1,x0:x1]
        if dh or set_h is not None:
            if bevel>0:
                d=cv2.distanceTransform(cv2.copyMakeBorder((m>.5).astype(np.uint8),1,1,1,1,cv2.BORDER_REPLICATE),cv2.DIST_L2,5)[1:-1,1:-1]/U;r=np.clip(d/bevel,0,1);r=r*r*(3-2*r)
            else:r=m
            if set_h is not None: Hh[:]=Hh*(1-m)+(set_h+dh*r)*m
            else: Hh+=dh*r*m
        if color is not None:
            col=rgb(color) if isinstance(color,(int,np.integer)) else np.asarray(color,np.float32);k=(m*mix)[...,None];C=s.c[y0:y1,x0:x1];C[:]=C*(1-k)+col*k
        return s
    def box(s,x0,y0,x1,y1,color=None,dh=.02,bevel=.015,mix=1.0): return s.add(s.mask(s.rect(x0,y0,x1,y1)),color,dh,bevel,mix)
    def disc(s,x,y,r,color=None,dh=.01,bevel=.01,mix=1.0,ry=None):
        t=np.linspace(0,2*np.pi,max(12,int(r*60)+12),endpoint=False);return s.add(s.mask([(x+r*math.cos(a),y+(ry or r)*math.sin(a)) for a in t]),color,dh,bevel,mix)
    def line(s,pts,w,color=None,dh=0,mix=1.0,bevel=0):
        a=s.P(pts);pad=int(w*U)+4;x0=int(max(0,a[:,0].min()-pad));x1=int(min(S,a[:,0].max()+pad));y0=int(max(0,a[:,1].min()-pad));y1=int(min(S,a[:,1].max()+pad))
        if x1<=x0 or y1<=y0:return s
        m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.polylines(m,[np.round((a-np.array([x0,y0],np.float32))*16).astype(np.int32)],False,255,max(1,int(round(w*U))),cv2.LINE_AA,4);return s.add((m.astype(np.float32)/255,(y0,y1,x0,x1)),color,dh,bevel,mix)
    def tone(s,f): s.c*=f[...,None] if f.ndim==2 else f;return s
    def dirt(s,amt=.3,scale=3,seed=0,color=None,lo=.35,hi=.8,stretch=(1,1)):
        n=fbm(scale,s.seed*31+seed,5,stretch);m=np.clip((n-lo)/(hi-lo),0,1)*amt
        if color is None: s.c*=(1-m)[...,None]
        else: s.c=s.c*(1-m[...,None])+rgb(color)*m[...,None]
        return s
    def boards(s,w=.45,pal=(0x9a6a44,0x8b5d3b,0xa8774d),axis='x',gap=.02,ends=(1.5,3.0),dh=.02,grain=.22,x0=0,x1=T,y0=0,y1=T,angle=0,mask=None,var=.10):
        """널빤지. axis = 널의 긴 방향"""
        H=np.zeros((S,S),np.float32);C=np.zeros((S,S,3),np.float32);n=int(round((y1-y0 if axis=='x' else x1-x0)/w));L0,L1=(x0,x1) if axis=='x' else (y0,y1);M=np.zeros((S,S),np.float32)
        for i in range(n):
            a=(y0 if axis=='x' else x0)+i*w;p=L0-(s.rs.rand()*ends[1] if ends else 0)
            while p<L1:
                l=s.rs.uniform(*ends) if ends else L1-L0;q=(p+gap/2,a+gap/2,p+l-gap/2,a+w-gap/2)
                if not ends:q=(L0,a+gap/2,L1,a+w-gap/2)
                r=s.rect(*(q if axis=='x' else (q[1],q[0],q[3],q[2])));m,(a0,a1,b0,b1)=s.mask(r);co=rgb(int(s.rs.choice(pal)))*(1+s.rs.uniform(-var,var));t=C[a0:a1,b0:b1];t[:]=t*(1-m[...,None])+co*m[...,None];t=H[a0:a1,b0:b1];np.maximum(t,m*(dh*(1+s.rs.uniform(-.2,.2))),out=t);t=M[a0:a1,b0:b1];np.maximum(t,m,out=t);p+=l
        g=fbm(6,s.seed*7+3,4,(8,1) if axis=='x' else (1,8));C*=(1-grain+2*grain*g)[...,None]
        k=np.ones((S,S),np.float32) if mask is None else mask;base=s.c*.30;s.c=s.c*(1-k[...,None])+(C*M[...,None]+base*(1-M[...,None]))*k[...,None];s.h+=H*k;return s
    def grid(s,w,h=None,pal=(0xb0aca4,),gap=.03,dh=.02,bevel=.02,off=0,var=.07,chk=False,ox=0,oy=0,grout=.35,mask=None,crack=0,x0=0,y0=0,x1=T,y1=T):
        """네모 돌·타일. chk=True 면 바둑판, off=줄마다 어긋남"""
        h=h or w;M=np.zeros((S,S),np.float32);C=np.zeros((S,S,3),np.float32);H=np.zeros((S,S),np.float32);ny=int(math.ceil((y1-y0)/h))+1;nx=int(math.ceil((x1-x0)/w))+2
        for j in range(ny):
            for i in range(-1,nx):
                ax=x0+ox+i*w+(off*w if j%2 else 0);ay=y0+oy+j*h
                if ax>x1 or ay>y1 or ax+w<x0:continue
                r=(max(ax+gap/2,x0),max(ay+gap/2,y0),min(ax+w-gap/2,x1),min(ay+h-gap/2,y1))
                if r[2]-r[0]<.01 or r[3]-r[1]<.01:continue
                m,(a0,a1,b0,b1)=s.mask(s.rect(*r));co=rgb(int(pal[(i+j)%len(pal)] if chk else s.rs.choice(pal)))*(1+s.rs.uniform(-var,var));t=C[a0:a1,b0:b1];t[:]=t*(1-m[...,None])+co*m[...,None];t=H[a0:a1,b0:b1];np.maximum(t,m*dh*(1+s.rs.uniform(-.25,.25)),out=t);t=M[a0:a1,b0:b1];np.maximum(t,m,out=t)
        k=np.ones((S,S),np.float32) if mask is None else mask;s.c=s.c*(1-k[...,None])+(C*M[...,None]+s.c*grout*(1-M[...,None]))*k[...,None];s.h+=H*k;return s
    def cracks(s,n=3,seed=0,w=.018,len_=1.6,color=None,dark=.35,area=None):
        rs=np.random.RandomState(s.seed*13+seed);m=np.zeros((S,S),np.uint8)
        def walk(x,y,a,l,wd):
            pts=[(x,y)];t=0
            while t<l:
                st=rs.uniform(.06,.16);a+=rs.uniform(-.55,.55);x+=math.cos(a)*st;y+=math.sin(a)*st;pts.append((x,y));t+=st
                if rs.rand()<.16 and l>.5: walk(x,y,a+rs.choice([-1,1])*rs.uniform(.6,1.1),(l-t)*.6,wd*.7)
            p=np.round(s.P(pts)*16).astype(np.int32);cv2.polylines(m,[p],False,255,max(1,int(wd*U)),cv2.LINE_AA,4)
        for _ in range(n):
            a=area or(0,0,T,T);walk(rs.uniform(a[0],a[2]),rs.uniform(a[1],a[3]),rs.uniform(0,6.3),len_*rs.uniform(.6,1.2),w)
        k=m.astype(np.float32)/255;s.h-=.03*k;s.c=s.c*(1-(k*(1-dark))[...,None]) if color is None else s.c*(1-k[...,None])+rgb(color)*k[...,None];return s
    def stain(s,x,y,r,color,a=.6,seed=0,drip=0):
        n=fbm(8,s.seed*17+seed,4);yy,xx=np.mgrid[0:S,0:S].astype(np.float32);p=s.P([(x,y)])[0];d=np.hypot(xx-p[0],yy-p[1])/U/r+(n-.5)*.9;m=np.clip((1-d)/.12,0,1)*a;s.c=s.c*(1-m[...,None])+rgb(color)*m[...,None];return s
    def finish(s,ao=1.0,edge=.5,top=.55,sat=1.0,gain=1.0,con=1.0,brush=5,hi=.5,mean=None):
        h=s.h;c=s.c.copy();ref=lambda a,u:blur(a,u)
        cav=np.clip((ref(h,.05)-h)/.02,0,1)*.42+np.clip((ref(h,.16)-h)/.035,0,1)*.30;c*=(1-ao*cav)[...,None]
        rid=np.clip((h-ref(h,.022))/.010,0,1)*edge*.35;c=c+(1-c)*rid[...,None]*.6
        if s.wall:
            gy=cv2.Sobel(blur(h,.004),cv2.CV_32F,0,1,ksize=3)*U/8;c*=np.clip(1+top*np.clip(gy,-1.2,1.2)*.55,.35,1.7)[...,None]
        c=np.clip(c+s.lum[...,None],0,1);x=np.dstack([c,np.ones((S,S),np.float32)]).astype(np.float32);x=cv2.resize(x,(1024,1024),interpolation=cv2.INTER_AREA);x=np.pad(x,((12,12),(12,12),(0,0)),mode='symmetric');y=kuwahara(x,brush//2+1);o=y[12:-12,12:-12,:3];o0=x[12:-12,12:-12,:3];o=np.clip(o+hi*(o0-cv2.GaussianBlur(o0,(0,0),2.0)),0,1)
        L=(o*np.array([.3,.59,.11],np.float32)).sum(-1,keepdims=True);o=L+(o-L)*sat;m=o.mean();o=(o-m)*con+m
        if mean: o=o*(mean/255/max(1e-3,o.mean()))
        return np.clip(o*gain,0,1)
def look(name,floor,wall,out='/tmp/w/bl/tiles',q=90):
    blank=np.zeros((1024,1024,3),np.float32);o=np.hstack([floor if floor is not None else blank,wall if wall is not None else blank]);im=Image.fromarray((o*255+.5).astype(np.uint8));f=f'{out}/{name}.webp'
    while True:
        im.save(f,quality=q,method=6)
        if os.path.getsize(f)<470000 or q<=60:break
        q-=4
    print(name,'품질',q,os.path.getsize(f)//1024,'KB');return o
def view(name,src='/tmp/w/bl/tiles',floorhex=0xffffff,wallhex=0xffffff,w=760,h=430,z=.95,tone=True,span=9.0,wh=3.0,cap=0x2a1d1b):
    """게임 각도·게임 밝기 흉내 미리보기(바닥 span×span, 뒤쪽 두 벽)"""
    im=np.asarray(Image.open(f'{src}/{name}.webp').convert('RGB')).astype(np.float32)/255;F=cv2.resize(im[:,:1024],(512,512),interpolation=cv2.INTER_AREA)*rgb(floorhex);Q=cv2.resize(im[:,1024:],(512,512),interpolation=cv2.INTER_AREA)*rgb(wallhex)
    def mir(t,nx,ny):
        r=np.concatenate([t if i%2==0 else t[:,::-1] for i in range(nx)],1);return np.concatenate([r if j%2==0 else r[::-1] for j in range(ny)],0)
    n=int(math.ceil(span/T));FF=mir(F,n,n)[:int(span/T*512),:int(span/T*512)];WW=mir(Q,n,1)[:,:int(span/T*512)];wp=int(wh/T*512);WW=WW[512-wp:]
    ox,oy=w/2,wh*41.64*z+24;pr=lambda x,y,q=0:(ox+(x-y)*34*z,oy+(x+y)*17*z-q*41.64*z)
    can=np.ones((h,w,3),np.float32)*np.array([.03,.025,.03],np.float32)
    def put(t,dst,g):
        H=cv2.getPerspectiveTransform(np.float32([[0,0],[t.shape[1],0],[t.shape[1],t.shape[0]],[0,t.shape[0]]]),np.float32(dst));o=cv2.warpPerspective(t*g,H,(w,h),flags=cv2.INTER_AREA);m=cv2.warpPerspective(np.ones(t.shape[:2],np.float32),H,(w,h));can[:]=can*(1-m[...,None])+o*m[...,None]
    gf,gn,gw=(.50,.29,.33) if tone else (1,.8,.9)
    put(FF,[pr(0,0),pr(span,0),pr(span,span),pr(0,span)],gf);put(WW,[pr(0,0,wh),pr(span,0,wh),pr(span,0),pr(0,0)],gn);put(WW[:,::-1],[pr(0,span,wh),pr(0,0,wh),pr(0,0),pr(0,span)],gw)
    if tone:
        L=(can*np.array([.3,.59,.11])).sum(-1,keepdims=True);can[:]=(L+(can-L)*.75)*np.array([1.06,.95,.97])
    return (np.clip(can,0,1)*255).astype(np.uint8)
def sheet(names,out,cols=3,**k):
    v=[]
    for n in names:
        a=view(n,**k).copy();cv2.putText(a,n,(8,20),cv2.FONT_HERSHEY_SIMPLEX,.55,(255,230,150),1,cv2.LINE_AA);v.append(a)
    while len(v)%cols:v.append(np.zeros_like(v[0]))
    Image.fromarray(np.vstack([np.hstack(v[i:i+cols]) for i in range(0,len(v),cols)])).save(out,quality=88)
