"""겹겹이 해진 자락: 2D 원화의 비늘처럼 겹친 누더기를 진짜 천 조각으로. 허리 아래 두 겹(정강이까지, 엉덩이까지)과 어깨 아래 한 겹. 그림은 그림판 오른쪽 아래 빈 칸에 그린다."""
import sys;sys.path[:0]=['/tmp/s91','/tmp/h3','/tmp/kn4']
import numpy as np,cv2,math
from kit import nz,smooth,Mesh,normals,quads
X0,Y0,CW,CH=2050,1172,127,436   # 칸 네 개 × 두 줄
def tex(png):
    rs=np.random.RandomState(12);A=np.dstack([png,np.full(png.shape[:2],255,np.uint8)]) if png.shape[2]==3 else png.copy();h,w=CH-4,CW-3
    for k in range(8):
        v=np.linspace(0,1,h)[:,None];u=np.linspace(-1,1,w)[None,:];B=lambda sx,sy:(lambda a:a/np.abs(a).max())(cv2.GaussianBlur(rs.uniform(-1,1,(h,w)).astype(np.float32),(0,0),sigmaX=sx,sigmaY=sy))
        fib=B(.7,9);wv=B(.6,.6);fold=B(9,60);blot=B(12,14)
        l=.80+.16*fib+.07*wv+.34*fold+.10*blot-.20*np.exp(-(v/.05)**2)-.34*np.clip((v-.72)/.28,0,1)**1.4*(1+.8*fib)
        c=np.stack([np.interp(np.clip(l,0,1.25),[0,.35,.7,1.,1.25],q) for q in ([44,92,146,184,208],[39,84,135,173,197],[36,75,120,157,181])],-1)
        # 해진 끝: 깊이가 다른 이빨과 옆 가장자리의 뜯김
        n=rs.randint(5,8);xs=np.sort(np.r_[0,rs.uniform(.06,.94,2*n-1),1])*(w-1);ys=np.where(np.arange(2*n+1)%2==0,rs.uniform(.80,.90,2*n+1),rs.uniform(.93,1.,2*n+1));ys+=-.10*np.abs(np.linspace(-1,1,2*n+1))**2;cut=np.interp(np.arange(w),xs,ys)+.010*B(1.,1.)[0]
        eL=.045+.05*np.abs(B(1.,7)[:,:1])*(1+2*v);eR=.045+.05*np.abs(B(1.,7)[:,-1:])*(1+2*v);a=(v<cut[None,:])&(u>-1+eL)&(u<1-eR)
        for _ in range(3):   # 좀먹은 구멍
            cy,cx,ry,rx=rs.uniform(.45,.85)*h,rs.uniform(.2,.8)*w,rs.uniform(6,16),rs.uniform(2,5);yy,xx=np.mgrid[0:h,0:w];a&=((yy-cy)/ry)**2+((xx-cx)/rx)**2>1
        from scipy.ndimage import distance_transform_edt as edt
        d=edt(np.pad(a,1))[1:-1,1:-1];c=c*(1-.38*np.exp(-(d/3.2)))[...,None];ix=edt(~a,return_indices=True)[1] if not a.all() else None
        if ix is not None:c=c[ix[0],ix[1]]     # 잘린 자리에도 이웃 색을 채워 줄일 때 테가 안 생기게
        y=Y0+(k//4)*CH;x=X0+(k%4)*CW;A[y:y+h,x:x+w,:3]=np.clip(c,0,255);A[y:y+h,x:x+w,3]=np.where(a,255,0)
    return A
S=(2560.,2048.)
def uv(k,u,v):y=Y0+(k//4)*CH;x=X0+(k%4)*CW;return np.stack([(x+1+(CW-5)*np.clip(u,0,1))/S[0],(y+1.5+(CH-7)*np.clip(v,0,1))/S[1]],-1)
def tier(M,R,rs,n,pre,nj,ys,y0,y1,ell,half,tag,skip=(),off=0.,start=0.,jit=.05,W0=None,front=0.):
    """n 장을 둘레에 겹친다. ell(y) = 타원 반지름(x,z), half = 위·아래 반폭(m), y1 = 끝 높이"""
    J=R.J;NC=8;a0=math.radians(22.5)
    for i in range(n):
        th=start+2*math.pi*(i+rs.uniform(-.14,.14))/n
        if any(abs((th-s+math.pi)%(2*math.pi)-math.pi)<w for s,w in skip):continue
        L=y1+rs.uniform(-jit,jit)+front*max(0,math.cos(th))**3;m,k=9,5;ph=rs.uniform(0,6.28);hw=np.interp(np.linspace(0,1,m),[0,.35,.8,1],[half[0],half[1]*.86,half[1],half[1]*.92])*rs.uniform(.9,1.12);P=[];U=[];W=[];kk=rs.randint(8);sg=1 if rs.uniform()<.5 else -1
        for a in range(m):
            t=a/(m-1);y=y0+(L-y0)*t;ex,ez=ell(y)
            for b in range(k):
                u=(b/(k-1)-.5)*2;q=th+u*hw[a]/(.5*(ex+ez));o=off+.010*u*sg+t*(.012*math.sin(u*3.2+ph)+.010*math.sin(5*t+ph))-.006*(abs(u)**2);x=np.array([math.sin(q)*(ex+o),y-.012*t*abs(u),math.cos(q)*(ez+o)+(-.02 if pre=='cp' else 0)])
                P.append(x);U.append(uv(kk,.5+.5*u,t));f=((math.atan2(x[0],x[2]+(.02 if pre=='cp' else 0))-a0)/(math.pi/4))%NC;i0=int(f)%NC;fu=float(smooth(f-int(f)));s=float(np.interp(-y,[-v for v in ys],np.arange(len(ys))))-.5;s=min(max(s,-.5),nj-1.);j0=max(int(math.floor(s)),0);fj=float(smooth(s-j0)) if s>j0 else 0.;j1=min(j0+1,nj-1);g=float(smooth(t/.16));w={W0:1-g} if g<1 else {}
                for ii,wu in ((i0,1-fu),((i0+1)%NC,fu)):
                    for jj,wj in ((j0,1-fj),(j1,fj)):
                        e=g*wu*wj
                        if e>1e-4:w[f'{pre}{ii}{jj}']=w.get(f'{pre}{ii}{jj}',0)+e
                w=dict(sorted(w.items(),key=lambda z:-z[1])[:4]);sm=sum(w.values());W.append({b9:v9/sm for b9,v9 in w.items()})
        P=np.array(P);F=quads(m,k);N=normals(P,F);c=P-np.array([0,0,0])*1.;out=np.array([1,0,1.])*P
        if (N*out).sum()<0:F=F[:,[0,2,1]];N=-N
        N=nz(N*.55+nz(out)*.45);M.add(P,F,np.array(U),W,N,tag=tag)
def shoulder(M,R,k,sg):
    """어깨에서 소매로 이어지는 짧은 덧소매: 어깨 망토 밑 몸속에서 시작해 원래 소매 위를 덮고 해진 끝으로 끝난다(소매가 몸에서 떨어져 떠 보이지 않게)"""
    C=np.array([(.135,1.318,-.012),(.178,1.340,-.010),(.215,1.338,-.006),(.243,1.306,-.002),(.255,1.262,.0),(.262,1.215,.006),(.268,1.168,.012),(.274,1.118,.018)])*np.array([sg,1,1]);r=[.060,.072,.076,.074,.071,.071,.074,.082];ca=[0,.12,.56,.88,1,1,1,1];n=14;P=[];U=[];W=[];T=np.gradient(C,axis=0)
    for i,c in enumerate(C):
        t=nz(T[i]);e1=nz(np.cross(t,[0,0,1.]));e2=np.cross(t,e1)
        for j in range(n+1):
            a=2*math.pi*j/n;q=r[i]*(1+.055*math.sin(5*a+1.1*i)+.035*math.sin(3*a+.6));P.append(c+e1*math.cos(a)*q+e2*math.sin(a)*q*1.04);x=j/n*2;x=x if x<=1 else 2-x;U.append(uv(2 if sg>0 else 5,.14+.72*x,.10+.90*i/(len(C)-1)))
            w={'chest':1-ca[i],'arm'+k:ca[i]};W.append({b:v for b,v in w.items() if v>1e-4})
    P=np.array(P);F=quads(len(C),n+1);N=normals(P,F);mid=np.repeat(C,n+1,0)
    if ((P-mid)*N).sum()<0:F=F[:,[0,2,1]];N=-N
    N=nz(P-mid);M.add(P,F,np.array(U),W,N,tag='slv')
def build(R):
    rs=np.random.RandomState(21);M=Mesh();ys=[.965,.82,.675,.535,.40];cy=[1.385,1.305,1.215]
    lo=lambda y:(np.interp(y,[.30,.40,.70,.96],[.262,.252,.222,.166]),np.interp(y,[.30,.40,.70,.96],[.236,.226,.196,.138]))
    tier(M,R,rs,11,'sk',4,ys,.955,.335,lo,(.040,.082),'rag',off=.004,start=.28,jit=.06,W0='hips',front=.08,skip=((0.,.20),))
    tier(M,R,rs,12,'sk',4,ys,.962,.60,lo,(.036,.066),'rag',off=.020,start=.0,jit=.06,W0='hips',front=.06)
    up=lambda y:(np.interp(y,[1.04,1.20,1.32],[.285,.272,.235]),np.interp(y,[1.04,1.20,1.32],[.168,.160,.142]))
    tier(M,R,rs,13,'cp',2,cy,1.315,1.085,up,(.044,.066),'rag',off=.0,start=.24,jit=.04,W0='chest',skip=((0.,.42),),front=.04)
    for k,sg in (('R',-1),('L',1)):shoulder(M,R,k,sg)
    P,N,U,_,W,F=M.arrays();return P,N,U,W,F
