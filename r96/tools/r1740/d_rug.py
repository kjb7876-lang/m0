# M-1 상담실 깔개: 매듭으로 짠 낡은 양탄자. 닳은 가운데, 한 귀퉁이는 뿌리에 뜯겨 날실이 풀렸다
import numpy as np,cv2
from dec17 import save
W,H=1200,1074;K=4                                  # K 화소 = 매듭 하나
def col(h): return np.float32(((h>>16)&255,(h>>8)&255,h&255))
RED,DRED,NAVY,IV,OC,TEAL,ROSE,TAN=map(col,(0x8e2b24,0x6d1d1c,0x24304a,0xd9c79c,0xb98a45,0x4d6f69,0xb9574a,0xa58a62))
def fbm(w,h,cell,seed,o=4):
    rs=np.random.RandomState(seed);s=np.zeros((h,w),np.float32);a=1;t=0
    for i in range(o):
        c=max(1,cell/(2**i));s+=a*cv2.resize(rs.rand(int(h/c)+3,int(w/c)+3).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);t+=a;a*=.5
    return s/t
class P:
    def __init__(s,w,h):s.w,s.h=w,h;s.c=np.ones((h,w,3),np.float32)*RED
    def m(s,f):
        k=np.zeros((s.h,s.w),np.uint8);f(k);return k.astype(np.float32)/255
    def put(s,m,c,a=1.):s.c+=(c-s.c)*(m*a)[...,None]
    def poly(s,p,c,a=1.):s.put(s.m(lambda k:cv2.fillPoly(k,[np.round(np.float32(p)*16).astype(np.int32)],255,cv2.LINE_AA,4)),c,a)
    def line(s,p,t,c,close=False):s.put(s.m(lambda k:cv2.polylines(k,[np.round(np.float32(p)*16).astype(np.int32)],close,255,max(1,int(round(t))),cv2.LINE_AA,4)),c)
    def disc(s,x,y,r,c):s.put(s.m(lambda k:cv2.circle(k,(int(x*16),int(y*16)),int(r*16),255,-1,cv2.LINE_AA,4)),c)
    def flower(s,x,y,r,c0,c1,c2,n=8,rot=0.):
        t=np.linspace(0,2*np.pi,72);q=r*(.80+.20*np.cos(n*t));s.poly(np.stack([x+q*np.cos(t+rot),y+q*np.sin(t+rot)],1),c0);q=r*.66*(.78+.22*np.cos(n*t));s.poly(np.stack([x+q*np.cos(t+rot),y+q*np.sin(t+rot)],1),c1);s.disc(x,y,r*.26,c2)
    def leaf(s,x,y,l,w,a,c,c2=None):
        t=np.linspace(0,1,12);up=w*np.sin(np.pi*t**.8);q=np.concatenate([np.stack([t*l,up],1),np.stack([t[::-1]*l,-up[::-1]],1)]);R=np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]]);q=q@R+(x,y);s.poly(q,c)
        if c2 is not None:s.line([(x,y),(x+l*.8*np.cos(a),y+l*.8*np.sin(a))],2,c2)
def lobed(cx,cy,rx,ry,n,d,k=400):
    t=np.linspace(0,2*np.pi,k,endpoint=False);q=1-d*(1-np.abs(np.cos(n*t/2))**.55);return np.stack([cx+rx*q*np.cos(t),cy+ry*q*np.sin(t)],1)
def field(p):
    w,h=p.w,p.h;cx,cy=w/2,h/2;B=112
    # 들판: 덩굴과 작은 꽃(사분면 대칭)
    def quad(f):
        for sx in(1,-1):
            for sy in(1,-1):f(lambda x,y:(cx+sx*x,cy+sy*y),sx,sy)
    V=[[(0,392),(70,340),(170,330),(250,372),(330,376),(400,320)],[(418,0),(372,80),(380,170),(430,240),(420,310)],[(250,372),(290,300),(360,262),(430,240)]]
    def vines(T,sx,sy):
        for v in V:
            q=np.array(v,np.float32);n=80;t=np.linspace(0,len(q)-1,n);xs=np.interp(t,range(len(q)),q[:,0]);ys=np.interp(t,range(len(q)),q[:,1]);xs=cv2.GaussianBlur(xs.reshape(1,-1).astype(np.float32),(0,0),6).ravel();ys=cv2.GaussianBlur(ys.reshape(1,-1).astype(np.float32),(0,0),6).ravel()
            pts=[T(a,b) for a,b in zip(xs,ys)];p.line(pts,5,OC)
            for i in range(8,n-6,11):
                a=np.arctan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0]);s=1 if (i//11)%2 else -1;p.leaf(*pts[i],30,8,a+s*.95,TEAL if (i//11)%3 else IV,NAVY)
        for x,y,r,c in((250,372,30,IV),(170,330,20,ROSE),(400,320,26,ROSE),(380,170,24,IV),(430,240,20,OC),(0,392,24,IV),(418,0,24,IV),(310,290,18,ROSE)):p.flower(*T(x,y),r,c,NAVY if c is IV else IV,OC,8,.2)
    quad(vines)
    # 귀퉁이 부채꼴
    for sx in(1,-1):
        for sy in(1,-1):
            X=cx+sx*(cx-B);Y=cy+sy*(cy-B);q=lobed(X,Y,232,206,20,.10);p.poly(q,NAVY);p.line(q,6,IV,True);q=lobed(X,Y,196,172,20,.10);p.line(q,3,OC,True)
            for i,a in enumerate((.22,.52,.785,1.05,1.35)):
                x=X-sx*150*np.cos(a);y=Y-sy*132*np.sin(a);p.leaf(X-sx*62*np.cos(a),Y-sy*56*np.sin(a),70,13,np.arctan2(-sy*np.sin(a),-sx*np.cos(a)),ROSE if i%2 else TEAL,IV);p.flower(x,y,17,IV,ROSE,OC,6)
            p.flower(X-sx*34,Y-sy*32,40,OC,DRED,IV,8)
    # 가운데 둥근 꽃자리
    for r,c,t in((1.0,NAVY,0),(.93,IV,0),(.90,DRED,0),(.62,NAVY,0),(.58,IV,0),(.55,OC,0),(.50,NAVY,0)):p.poly(lobed(cx,cy,300*r,262*r,16,.085),c)
    for i in range(16):
        a=i*np.pi/8;x=cx+230*np.cos(a);y=cy+201*np.sin(a);p.leaf(cx+178*np.cos(a),cy+155*np.sin(a),78,15 if i%2 else 11,np.arctan2(np.sin(a)*262,np.cos(a)*300),IV if i%2 else OC,RED)
        b=a+np.pi/16;p.flower(cx+232*np.cos(b),cy+202*np.sin(b),13,ROSE,IV,NAVY,6);p.flower(cx+122*np.cos(b),cy+106*np.sin(b),12,IV,ROSE,OC,6)
    for i in range(8):a=i*np.pi/4;p.leaf(cx+34*np.cos(a),cy+32*np.sin(a),66,15,a,ROSE if i%2 else TEAL,IV)
    p.flower(cx,cy,46,IV,DRED,OC,8);p.flower(cx,cy,18,OC,NAVY,IV,8)
    for sy in(1,-1):   # 위아래 늘임꽃
        q=lobed(cx,cy+sy*306,44,56,8,.12);p.poly(q,NAVY);p.line(q,5,IV,True);p.flower(cx,cy+sy*306,24,ROSE,IV,OC,8)
    # 테두리 셋
    def band(a,b,c):
        m=np.zeros((h,w),np.float32);m[a:h-a,a:w-a]=1;m[b:h-b,b:w-b]=0;p.put(m,c)
    band(0,112,DRED);band(10,30,OC);band(30,36,IV);band(36,90,NAVY);band(90,96,IV);band(96,110,OC);band(110,114,DRED)
    def run(L,n,f):
        for i in range(n):f((i+.5)*L/n,i)
    def bord(x,y,ang,i):
        p.flower(x,y,20 if i%2 else 15,ROSE if i%2 else IV,IV if i%2 else TEAL,OC,8)
        for s in(1,-1):p.leaf(x+s*22*np.cos(ang),y+s*22*np.sin(ang),24,7,ang+(0 if s>0 else np.pi)+.35*s,OC if i%2 else TEAL)
    for sy in(63,h-63):run(w-126,19,lambda u,i,sy=sy:bord(63+u,sy,0,i))
    for sx in(63,w-63):run(h-126,17,lambda u,i,sx=sx:bord(sx,63+u,np.pi/2,i))
    def dia(x,y,r,c):p.poly([(x-r,y),(x,y-r),(x+r,y),(x,y+r)],c)
    for y in(20,h-20):run(w-40,58,lambda u,i,y=y:dia(20+u,y,7,DRED if i%2 else NAVY))
    for x in(20,w-20):run(h-40,52,lambda u,i,x=x:dia(x,20+u,7,DRED if i%2 else NAVY))
    for y in(103,h-103):run(w-206,64,lambda u,i,y=y:dia(103+u,y,4,DRED))
    for x in(103,w-103):run(h-206,56,lambda u,i,x=x:dia(x,103+u,4,DRED))
def main():
    rs=np.random.RandomState(5);p=P(W,H);field(p);c=p.c
    # 손으로 짠 흔들림 → 매듭 칸으로 모아 굵기·색이 조금씩 다르게
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);dx=(fbm(W,H,90,1)-.5)*16;dy=(fbm(W,H,90,2)-.5)*16;c=cv2.remap(c,xx+dx,yy+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    w,h=W//K,H//K;kn=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA);kn*=(1+rs.normal(0,.055,(h,w)).astype(np.float32))[...,None];row=(1+rs.normal(0,.030,(h,1)).astype(np.float32));ab=cv2.GaussianBlur(rs.normal(0,1,(h,1)).astype(np.float32),(0,0),5)*.10;kn*=(row*(1+ab))[...,None]
    c=cv2.resize(kn,(w*K,h*K),interpolation=cv2.INTER_NEAREST);c=cv2.copyMakeBorder(c,0,H-h*K,0,W-w*K,cv2.BORDER_REPLICATE);c=cv2.GaussianBlur(c,(0,0),1.1)
    kx=.5+.5*np.cos(2*np.pi*xx/K);ky=.5+.5*np.cos(2*np.pi*yy/K);c*=(1-.10*kx*ky-.05*ky)[...,None]
    # 닳은 자리: 사람이 앉고 지나던 길에서 날실이 비친다
    f=fbm(W,H,150,7,5);d=np.exp(-(((xx-W*.60)/(W*.30))**2+((yy-H*.66)/(H*.22))**2));wear=np.clip((f+.40*d-.70)*4.2,0,1)*(.45+.55*fbm(W,H,10,9,2));warp=TAN*(.80+.24*(np.sin(xx*2*np.pi/5)>0))[...,None]*(.94+.10*rs.rand(H,W).astype(np.float32))[...,None];c+=(warp-c)*(wear*.62)[...,None]
    stain=np.clip((fbm(W,H,230,12,5)-.56)*5,0,1);c*=(1-.24*stain)[...,None];g=c.mean(2,keepdims=True);c=g+(c-g)*.90
    e=np.minimum.reduce([xx,yy,W-1-xx,H-1-yy]);c*=(.80+.20*np.clip(e/60,0,1))[...,None]
    # 양 끝 술과 뜯긴 귀퉁이
    ed=(fbm(W,H,40,21,4)-.5)*70+(fbm(W,H,9,22,2)-.5)*18;tear=(W-xx)*.66+yy*1.0-250+ed+22*np.sin((xx-yy)*.021);F=26;a=np.clip(tear/1.6,0,1)
    side=np.clip((xx-F-3*np.sin(yy*.05)-2*(fbm(W,H,12,31,2)-.5)*6)/1.5,0,1)*np.clip((W-F-xx-3*np.sin(yy*.043+1))/1.5,0,1)*np.clip((yy-2)/1.5,0,1)*np.clip((H-2-yy)/1.5,0,1);a*=side
    curl=np.exp(-(np.clip(tear,0,None)/34)**2);c*=(1+.22*curl*np.clip((tear-9)/16,0,1)-.55*np.exp(-(np.clip(tear,0,None)/7)**2))[...,None]
    out=np.zeros((H,W,3),np.float32);al=np.zeros((H,W),np.float32)
    sh=cv2.GaussianBlur(a,(0,0),7);al=np.maximum(al,np.clip(np.pad(sh,((5,0),(2,0)))[:H,:W]-a,0,1)*.55)            # 바닥에 진 얇은 그림자
    def strand(q,t,cc,op=1.):
        m=np.zeros((H,W),np.uint8);cv2.polylines(m,[np.round(np.float32(q)*16).astype(np.int32)],False,255,t,cv2.LINE_AA,4);return m
    # 술: 두 끝에서 한 줌씩 묶인 날실
    acc=np.zeros((H,W,3),np.float32);ac=np.zeros((H,W),np.float32)
    def add(q,t,cc):
        x0=max(0,int(min(u[0] for u in q))-6);x1=min(W,int(max(u[0] for u in q))+7);y0=max(0,int(min(u[1] for u in q))-6);y1=min(H,int(max(u[1] for u in q))+7)
        if x1<=x0 or y1<=y0:return
        m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.polylines(m,[np.round((np.float32(q)-(x0,y0))*16).astype(np.int32)],False,255,t,cv2.LINE_AA,4);m=m.astype(np.float32)/255;S=(slice(y0,y1),slice(x0,x1));acc[S]+=(cc-acc[S])*m[...,None];ac[S]=np.maximum(ac[S],m)
    for y in np.arange(5,H-4,5.2):
        for s,x in((-1,F+4),(1,W-F-4)):
            if s>0 and tear[int(min(H-1,y)),W-F-6]<8:continue
            if rs.rand()<.06:continue
            l=rs.uniform(14,F+1);k=rs.uniform(-4,4);add([(x,y),(x+s*l*.5,y+k*.4),(x+s*l,y+k)],2,TAN*rs.uniform(.80,1.12))
    # 뜯긴 자리: 날실(가로)·씨실(세로)이 제멋대로 풀린다
    ys,xs=np.where((np.abs(tear-3)<1.6)&(side>.5));I=rs.permutation(len(ys))[:210]
    for i in I:
        x,y=xs[i],ys[i];hv=rs.rand()<.55;l=rs.uniform(8,30) if rs.rand()<.86 else rs.uniform(34,74);b=rs.uniform(-.55,.55);a0=(0 if hv else -np.pi/2)+rs.uniform(-.35,.35);q=[(x-6*np.cos(a0),y-6*np.sin(a0))]
        for _ in range(6):q.append((q[-1][0]+l/6*np.cos(a0),q[-1][1]+l/6*np.sin(a0)));a0+=b*.5+rs.uniform(-.15,.15)
        cc=(TAN*rs.uniform(.80,1.15)) if hv else [RED,NAVY,OC,DRED][rs.randint(4)]*rs.uniform(.85,1.2);add(q,2 if rs.rand()<.8 else 3,cc)
    out=out*(1-ac[...,None])+acc*ac[...,None];al=np.maximum(al,ac)
    out=out*(1-a[...,None])+c*a[...,None];al=np.maximum(al,a)
    # 귀퉁이를 파고든 가는 뿌리: 밑동은 굵고 끝은 실처럼
    body=np.zeros((H*2,W*2),np.uint8);hi=np.zeros((H*2,W*2),np.uint8)
    def root(x,y,a0,l,r,d=0):
        n=max(10,int(l/6));q=[(x,y)];b=rs.uniform(-.02,.02);kids=[]
        for i in range(n):
            if q[-1][0]>W-60:a0+=.10*np.sign(np.sin(a0-np.pi*.5) or 1)
            a0+=b+rs.normal(0,.085);q.append((q[-1][0]+l/n*np.cos(a0),q[-1][1]+l/n*np.sin(a0)))
            if d<2 and 1<i<n-3 and rs.rand()<(.13 if d==0 else .10):kids.append((q[-1],a0+rs.choice((-1,1))*rs.uniform(.45,.9),l*rs.uniform(.22,.42)*(1-i/n*.5),max(.9,r*(1-i/n)**.8*.6)))
        for i in range(n):
            t=i/n;R=max(.7,r*(1-t)**.8*(min(1,.25+i/5) if d==0 else 1));p0,p1=q[i],q[i+1];F16=lambda p,o=0:(int(np.clip((p[0]*2+o*.7),-99,W*2+99)*16),int(np.clip((p[1]*2+o),-99,H*2+99)*16));cv2.line(body,F16(p0),F16(p1),255,max(1,int(round(4*R))),cv2.LINE_AA,4)
            if R>1.4:cv2.line(hi,F16(p0,-R*.9),F16(p1,-R*.9),255,max(1,int(round(R*.8))),cv2.LINE_AA,4)
        for k in kids:root(k[0][0],k[0][1],k[1],k[2],k[3],d+1)
    for x,y,a0,l,r in((W-205,40,2.50,380,7.5),(W-150,92,2.05,420,8.5),(W-92,168,1.86,340,7)):root(x,y,a0,l,r)
    B=cv2.resize(body,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255;HI=cv2.GaussianBlur(cv2.resize(hi,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.8)*B;SH=cv2.GaussianBlur(B,(0,0),4);SH=np.pad(SH,((5,0),(2,0)))[:H,:W]*.55
    out*=(1-SH*(al>.3))[...,None];al=np.maximum(al,SH*.8);bark=np.float32((26,20,22))*(.8+.5*fbm(W,H,5,41,2))[...,None];out+=(bark-out)*B[...,None];out+=np.float32((52,42,44))*(HI*(.5+.7*fbm(W,H,14,42,2)))[...,None];al=np.maximum(al,B)
    q=np.minimum.reduce([xx,yy,W-1-xx,H-1-yy]);al*=np.clip(q/3,0,1)
    save('m1-rug',out,al,88)
    im=np.ones((H,W,3),np.float32)*np.float32((112,92,70));im+=(out-im)*al[...,None];cv2.imwrite('/tmp/w/r17/sheets/rug.jpg',np.clip(im[...,::-1],0,255).astype(np.uint8),[1,88])
if __name__=='__main__':main()
