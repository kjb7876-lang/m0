"""껍질 마디: 원화처럼 비늘 모양 껍질 조각이 줄기 끝 쪽으로 겹겹이 포개진다. 조각마다 위 가장자리가 밝고 아래·뿌리목 쪽이 어두우며, 사이에는 검은 틈이 있다.
잔결은 원화에서 뜬 띠(bark2)를 평평하게 고른 뒤 곱해 원화 붓 자국을 남긴다. 세로 0=꼭대기 → .5=바닥 → 1=꼭대기(둥글게 이어짐)"""
import numpy as np,cv2,os
import bark2 as B2
SS=3;W9=B2.W9
TONE=np.array([[108,103,105],[102,99,98],[98,98,90],[105,98,93],[95,94,95]],np.float32)   # 원화 껍질의 밝은 면: 보랏빛 회색·회색·이끼 회색·갈회색·푸른 회색
PAD=300
def wob(n,k,rs,a):
    """매끈한 흔들림: 매듭 k 개를 부드럽게 잇는다"""
    return np.interp(np.linspace(0,1,n),np.linspace(0,1,k*4),cv2.GaussianBlur(np.repeat(rs.randn(k),4)[None].astype(np.float32),(0,0),1.6)[0])*a
def leaf(L,h,rs):
    """조각 하나의 윤곽(길이 L, 반폭 h): 뿌리목은 뭉툭하고 끝은 비스듬히 뾰족한 쪼개진 나무껍질"""
    n=30;t=np.linspace(0,1,n);k=.55+.30*rs.rand();w=np.where(t<k,np.interp(t,[0,.10,.30,k],[.40,.74,.95,1.]),1-(np.maximum(t-k,0)/(1-k))**1.7);bend=h*(rs.rand()-.5)*1.1*np.sin(np.pi*t)+h*(rs.rand()-.5)*1.2*t*t
    up=-w*h*(1+wob(n,5,rs,.20))+bend;dn=w*h*(1+wob(n,5,rs,.20))+bend;tip=h*(rs.rand()-.5)*.9;up=up+tip*t**4;dn=dn+tip*t**4;x=t*L;return np.r_[x,x[::-1]],np.r_[up,dn[::-1]]
def plates(H,rows,seed,turn,grain,Lm=(110,250)):
    rs=np.random.RandomState(seed);h,w=2*H*SS,(W9+2*PAD)*SS;O=np.zeros((h,w,3),np.float32);O[:]=(14,12,12);P=[]
    for r in range(rows):
        x=rs.rand()*120;E_=x+W9
        while x<E_-40:
            L=min(Lm[0]+(Lm[1]-Lm[0])*rs.rand()**1.4,(E_-x)*1.25+30);P.append((x,(r+.5+(rs.rand()-.5)*.5)*H/rows,L,H/rows*(.52+.30*rs.rand()),rs.randint(1<<30)));x+=L*(.60+.18*rs.rand())
    P=[(x+dx,y+dy,L,hh,sd) for x,y,L,hh,sd in P for dx in (-W9,0,W9) for dy in (-H,0,H) if -PAD<x+dx+L and x+dx<W9+PAD and -hh*2<y+dy+H*.5<2*H+hh*2];P.sort(key=lambda p:(-p[0]-p[2]*.2,p[4]))   # 뿌리목 쪽 조각이 끝 쪽 조각을 덮는다. 둥글게 잇느라 옮겨 놓은 같은 조각은 같은 모양
    for x,y,L,hh,sd in P:
        r9=np.random.RandomState(sd);px,py=leaf(L,hh,r9);c=TONE[r9.choice(5,p=[.36,.28,.14,.12,.10])]*(.56+.50*r9.rand());side=1. if (y/H)%1<.5 else -1.;yy=y+H*.5   # side: 하늘 쪽 가장자리
        a0,b0,a1,b1=max(0,int((x+PAD-6)*SS)),max(0,int((yy-hh*2.2)*SS)),min(w,int((x+PAD+L+6)*SS)),min(h,int((yy+hh*2.2)*SS))
        if a1-a0<4 or b1-b0<4:continue
        pts=np.stack([(px+x+PAD)*SS-a0,(py+yy)*SS-b0],1);z=8;m=np.zeros((b1-b0+2*z,a1-a0+2*z),np.uint8);cv2.fillPoly(m,[np.round((pts+z)*8).astype(np.int32)],255,cv2.LINE_AA,3);e=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,3)[z:-z,z:-z]/SS;f=m.astype(np.float32)/255;sd_=cv2.GaussianBlur(f,(0,0),2.2*SS);sd_=np.pad(sd_,((0,0),(int(2*SS),0)))[:,:sd_.shape[1]][z:-z,z:-z];f=f[z:-z,z:-z]
        gx=(np.arange(a0,a1)/SS-(x+PAD))/L;gy=(np.arange(b0,b1)/SS-yy)/hh;sx=np.interp(gx,[0,.12,.35,.75,1],[.40,.72,.95,1.10,1.02]);sy=np.interp(gy*side,[-1.1,-.55,0,.6,1.1],[1.24,1.14,1.,.80,.58]);q=c[None,None]*(sx[None,:]*sy[:,None])[...,None]
        q=q*(.10+.90*np.clip(e/2.3,0,1)**.8)[...,None];hl=np.exp(-((e-2.6)/1.0)**2)*np.clip(-gy*side*1.6-.1,0,1)[:,None]*np.clip(gx*3-.2,0,1)[None]*.22;q=q*(1+hl)[...,None]
        R=O[b0:b1,a0:a1];R*=(1-.45*np.clip(sd_-f,0,1))[...,None];R*=(1-f)[...,None];R+=q*f[...,None]
    O=O[H*SS//2:H*SS//2+H*SS,PAD*SS:(PAD+W9)*SS];O=cv2.resize(O,(W9,H),interpolation=cv2.INTER_AREA);g=grain@B2.L9;b=cv2.GaussianBlur(np.vstack([g,g,g]),(0,0),7)[H:2*H];d=np.clip((g+6)/(b+6),.45,1.7)**.70;O=O*d[...,None]
    Y,X=np.mgrid[0:H,0:W9].astype(np.float32);B=cv2.copyMakeBorder(O,4,4,0,0,cv2.BORDER_WRAP);return cv2.remap(B,X,((Y+turn*H*X/W9)%H)+4,cv2.INTER_LINEAR)
def make(cache='/tmp/s84/bark3.npz'):   # 감아 도는 각은 한 바퀴로 맞춰 가로로도 이음매 없이 이어진다
    if not os.path.exists(cache):
        G=B2.make();T={}
        for i,tu in enumerate((1,-1,1,-1,1,-1)):k=f't{i}';T[k]=plates(G[k].shape[0],8,31+i*7,tu,G[k])
        T['big']=plates(G['big'].shape[0],11,97,1,G['big'],(120,270));np.savez(cache,**{k:v.astype(np.float32) for k,v in T.items()})
    z=np.load(cache);return {k:z[k] for k in z.files}
if __name__=='__main__':
    import time;t=time.time();os.path.exists('/tmp/s84/bark3.npz') and os.remove('/tmp/s84/bark3.npz');T=make();print({k:(v.shape,round(float(v.mean()),1)) for k,v in T.items()},round(time.time()-t,1),'초')
    cv2.imwrite('/tmp/s84/weave3.jpg',np.clip(np.vstack([np.hstack([T['t0'],T['t1']]),np.hstack([T['big'],np.vstack([T['t2'],T['t3']])[:392]])]),0,255).astype(np.uint8)[...,::-1])
