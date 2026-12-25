"""겹겹이 해진 자락: 2D 원화의 비늘처럼 겹친 누더기를 진짜 천 조각으로. 허리 아래 두 겹(정강이까지, 엉덩이까지)과 어깨 아래 한 겹. 그림은 그림판 오른쪽 아래 빈 칸에 그린다."""
import sys;sys.path[:0]=['/tmp/s91','/tmp/h3','/tmp/kn4']
import numpy as np,cv2,math
from kit import nz,smooth,Mesh,normals,quads
X0,Y0,CW,CH=2050,1172,127,436   # 칸 네 개 × 두 줄
def tex(png):
    rs=np.random.RandomState(12);A=np.dstack([png,np.full(png.shape[:2],255,np.uint8)]) if png.shape[2]==3 else png.copy();h,w=CH-4,CW-3
    for k in range(8):
        v=np.linspace(0,1,h)[:,None];u=np.linspace(-1,1,w)[None,:];B=lambda sx,sy:(lambda a:a/np.abs(a).max())(cv2.GaussianBlur(rs.uniform(-1,1,(h,w)).astype(np.float32),(0,0),sigmaX=sx,sigmaY=sy))
        # 펜으로 그은 듯 위 가운데에서 이빨 끝으로 흘러내리는 주름(2D 원화의 깃 같은 결). 6·7 번 칸은 속자락의 먹빛
        q=u/(.55+.45*v);fold=B(12,46);fib=B(1.0,16);blot=B(16,20);c0=np.sort(rs.uniform(-.86,.86,6));wob=.10*np.sin(v*rs.uniform(3,6)+k)
        fine=sum(a9*np.exp(-((q-c9-wob*(1-.5*abs(c9)))/w9)**2) for c9,a9,w9 in zip(c0,rs.uniform(.16,.34,6),rs.uniform(.020,.040,6)));wide=sum(np.exp(-((q-c9-wob)/.13)**2) for c9 in c0[[1,4]])
        l=.80+.16*fold+.07*fib+.07*blot-(fine*np.clip((v-.10)*3,0,1))-.20*np.clip(wide,0,1)*np.clip(v*1.8,0,1)-.58*np.exp(-(v/.15)**2)+.10*np.exp(-((v-.70)/.13)**2)-.20*np.clip((v-.84)/.16,0,1)
        l=np.clip(l,0,1.2);pal=([28,86,136,166,178],[25,78,126,155,167],[23,73,118,147,159]) if k<6 else ([18,36,52,68,84],[17,33,48,63,78],[17,32,46,61,76])
        c=np.stack([np.interp(l,[0,.35,.7,1.,1.2],q9) for q9 in pal],-1)
        # 해진 끝: 깊이가 다른 이빨과 옆 가장자리의 뜯김
        n=rs.randint(5,8);xs=np.sort(np.r_[0,rs.uniform(.06,.94,2*n-1),1])*(w-1);ys=np.where(np.arange(2*n+1)%2==0,rs.uniform(.80,.90,2*n+1),rs.uniform(.93,1.,2*n+1));ys+=-.10*np.abs(np.linspace(-1,1,2*n+1))**2;cut=np.interp(np.arange(w),xs,ys)+.010*B(1.,1.)[0]
        eL=.045+.05*np.abs(B(1.,7)[:,:1])*(1+2*v);eR=.045+.05*np.abs(B(1.,7)[:,-1:])*(1+2*v);a=(v<cut[None,:])&(u>-1+eL)&(u<1-eR)
        from scipy.ndimage import distance_transform_edt as edt
        d=edt(np.pad(a,1))[1:-1,1:-1];c=c*(1-.38*np.exp(-(d/3.2)))[...,None];ix=edt(~a,return_indices=True)[1] if not a.all() else None
        if ix is not None:c=c[ix[0],ix[1]]     # 잘린 자리에도 이웃 색을 채워 줄일 때 테가 안 생기게
        y=Y0+(k//4)*CH;x=X0+(k%4)*CW;A[y:y+h,x:x+w,:3]=np.clip(c,0,255);A[y:y+h,x:x+w,3]=np.where(a,255,0)
    return A
S=(2560.,2048.)
def trail(y,c):return -.41*min(max((.97-y)/.66,0),1.15)**1.7*min(max(.25-c,0),1.25)/1.25
def uv(k,u,v):y=Y0+(k//4)*CH;x=X0+(k%4)*CW;return np.stack([(x+1+(CW-5)*np.clip(u,0,1))/S[0],(y+1.5+(CH-7)*np.clip(v,0,1))/S[1]],-1)
def tier(M,R,rs,n,pre,nj,ys,y0,y1,ell,half,tag,skip=(),off=0.,start=0.,jit=.05,W0=None,front=0.,cells=(0,1,2,3,4,5),flare=0.,tuck=0.):
    """n 장을 둘레에 겹친다. ell(y) = 타원 반지름(x,z), half = 위·아래 반폭(m), y1 = 끝 높이"""
    J=R.J;NC=8;a0=math.radians(22.5)
    for i in range(n):
        th=start+2*math.pi*(i+rs.uniform(-.14,.14))/n
        if any(abs((th-s+math.pi)%(2*math.pi)-math.pi)<w for s,w in skip):continue
        L=y1+rs.uniform(-jit,jit)+front*max(0,math.cos(th))**3;m,k=9,5;ph=rs.uniform(0,6.28);hw=np.interp(np.linspace(0,1,m),[0,.35,.8,1],[half[0],half[1]*.86,half[1],half[1]*.92])*rs.uniform(.9,1.12);P=[];U=[];W=[];kk=cells[rs.randint(len(cells))] if not callable(cells) else cells(th,rs);sg=1 if rs.uniform()<.5 else -1;fl=flare*min(max(.35-math.cos(th),0),1.2)/1.2
        for a in range(m):
            t=a/(m-1);y=y0+(L-y0)*t;ex,ez=ell(y);tb=trail(y,math.cos(th)) if pre=='sk' else 0.
            for b in range(k):
                u=(b/(k-1)-.5)*2;q=th+u*hw[a]/(.5*(ex+ez));o=off+.010*u*sg+t*(.012*math.sin(u*3.2+ph)+.010*math.sin(5*t+ph))-.006*(abs(u)**2)-tuck*(1-smooth(t/.30))+fl*t**1.7*(1-.25*abs(u));x=np.array([math.sin(q)*(ex+o),y-.012*t*abs(u),math.cos(q)*(ez+o)+(-.02 if pre=='cp' else 0)+tb])
                P.append(x);U.append(uv(kk,.5+.5*u,t));f=((math.atan2(x[0],x[2]-tb+(.02 if pre=='cp' else 0))-a0)/(math.pi/4))%NC;i0=int(f)%NC;fu=float(smooth(f-int(f)));s=float(np.interp(-y,[-v for v in ys],np.arange(len(ys))))-.5;s=min(max(s,-.5),nj-1.);j0=max(int(math.floor(s)),0);fj=float(smooth(s-j0)) if s>j0 else 0.;j1=min(j0+1,nj-1);g=float(smooth(t/.16));w={W0:1-g} if g<1 else {}
                for ii,wu in ((i0,1-fu),((i0+1)%NC,fu)):
                    for jj,wj in ((j0,1-fj),(j1,fj)):
                        e=g*wu*wj
                        if e>1e-4:w[f'{pre}{ii}{jj}']=w.get(f'{pre}{ii}{jj}',0)+e
                w=dict(sorted(w.items(),key=lambda z:-z[1])[:4]);sm=sum(w.values());W.append({b9:v9/sm for b9,v9 in w.items()})
        P=np.array(P);F=quads(m,k);N=normals(P,F);c=P-np.array([0,0,0])*1.;out=np.array([1,0,1.])*(P-np.array([0,0,1.])*(np.array([trail(p[1],math.cos(th)) for p in P])[:,None] if pre=='sk' else 0))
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
def strip(M,R,P0,D,out,L,hw,rs,wt,tag='rag'):
    """한 점 P0 에서 D 쪽으로 늘어지는 해진 천 한 장"""
    m,k=7,4;kk=rs.randint(6);D=nz(D);x=nz(np.cross(out,D));o=nz(np.cross(D,x));P=[];U=[];W=[];ph=rs.uniform(0,6.28)
    for a in range(m):
        t=a/(m-1)
        for b in range(k):u=(b/(k-1)-.5)*2;P.append(P0+D*L*t+x*u*hw*(.62+.45*min(t*3,1)-.10*t)+o*(.012*t*math.sin(u*2.6+ph)+.010*math.sin(4*t+ph)*t-.010*u*u));U.append(uv(kk,.5+.5*u,t));W.append(wt(t))
    P=np.array(P);F=quads(m,k);N=normals(P,F)
    if (N@o).sum()<0:F=F[:,[0,2,1]];N=-N
    M.add(P,F,np.array(U),W,nz(N*.6+o*.4),tag=tag)
def elbow(k,A,B,P0,D,L):
    """팔꿈치를 넘어간 천은 아래팔을 따라 꺾인다(굽힌 팔에서 삐죽 서지 않게)"""
    d=B-A;n=d@d
    def w(t):
        u=float((P0+D*L*t-A)@d/n);f=float(smooth((u-.72)/.50));return {'arm'+k:1.-f,'fore'+k:f} if f>1e-3 else {'arm'+k:1.}
    return w
def sleeves(M,R,rs):
    """어깨에서 손목까지 겹겹이 늘어진 소매: 위팔에 두 겹, 아래팔에는 천 뼈를 따르는 긴 자락"""
    J=R.J
    for k,sg in (('R',-1),('L',1)):
        A,B,C=J['arm'+k],J['fore'+k],J['hand'+k];d=nz(B-A);e=nz(C-B)
        for q,n,L in ((.18,5,.20),(.62,5,.21)):
            for i in range(n):
                a=math.radians(-75+150*i/(n-1)+rs.uniform(-8,8));o=nz(np.array([sg*math.cos(a),.10,-.55*math.cos(a)+math.sin(a)]));o=nz(o-d*(o@d));strip(M,R,A+(B-A)*q+o*.054,nz(d*.80+o*.30+np.array([0,-.35,0])),o,(L9:=L*rs.uniform(.85,1.15)),.052,rs,elbow(k,A,B,A+(B-A)*q+o*.054,nz(d*.80+o*.30+np.array([0,-.35,0])),L9))
        for i in range(7):
            q=-.10+1.02*i/6+rs.uniform(-.03,.03);o=nz(np.array([sg*(.9 if i%2 else .25),0,-.6 if i%2 else -.95]));o=nz(o-e*(o@e));P0=B+(C-B)*q+o*.040;f=float(np.clip((q-.02)/.78,0,1));L=(.36 if i%2 else .29)*rs.uniform(.88,1.1)
            def wt(t,f=f):
                s=min(max(t*2.95-.5,0.),2.);j0=int(s);j1=min(j0+1,2);g=float(smooth(s-j0)) if j1>j0 else 0.;r=float(smooth(t/.12));w={'fore'+k:1-r} if r<1 else {}
                for c,wc in ((0,1-f),(1,f)):
                    for j,wj in ((j0,1-g),(j1,g)):
                        if r*wc*wj>1e-3:w[f'sv{k}{c}{j}']=w.get(f'sv{k}{c}{j}',0)+r*wc*wj
                w=dict(sorted(w.items(),key=lambda z:-z[1])[:4]);z=sum(w.values());return {a:b/z for a,b in w.items()}
            strip(M,R,P0,np.array([sg*.05,-1.,-.12]),o,L,.050,rs,wt)
def build(R):
    rs=np.random.RandomState(21);M=Mesh();ys=[.965,.82,.66,.49,.30];cy=[1.385,1.285,1.140,.960]
    lo=lambda y:(np.interp(y,[.20,.40,.70,.96],[.300,.280,.236,.172]),np.interp(y,[.20,.40,.70,.96],[.262,.246,.206,.142]))
    dk=(6,7);mix=lambda th,rs:(6+rs.randint(2)) if math.cos(th)>.80 else rs.randint(6)
    tier(M,R,rs,12,'sk',4,ys,.955,.255,lo,(.044,.086),'rag',off=-.006,start=.13,jit=.06,W0='hips',front=.16,cells=dk,tuck=.03)                                # 정강이까지: 먹빛 속자락
    tier(M,R,rs,11,'sk',4,ys,.965,.43,lo,(.040,.082),'rag',off=.018,start=.30,jit=.08,W0='hips',front=.10,skip=((0.,.30),),flare=.05,tuck=.03)                 # 무릎까지(앞은 갈라져 속자락이 보인다)
    tier(M,R,rs,12,'sk',4,ys,.990,.68,lo,(.040,.074),'rag',off=.034,start=.0,jit=.06,W0='hips',front=.05,flare=.06,tuck=.05,cells=lambda th,rs:rs.randint(6))  # 엉덩이까지
    up=lambda y:(np.interp(y,[.80,.92,1.04,1.20,1.32],[.262,.258,.248,.236,.205]),np.interp(y,[.80,.92,1.04,1.20,1.32],[.238,.224,.196,.172,.142]))
    tier(M,R,rs,12,'cp',3,cy,1.240,.860,up,(.046,.076),'rag',off=.0,start=.10,jit=.06,W0='chest',front=.04,flare=.06,cells=mix,tuck=.055)                               # 가슴에서 허리 아래까지
    tier(M,R,rs,12,'cp',3,cy,1.320,.985,up,(.048,.076),'rag',off=.016,start=.36,jit=.05,W0='chest',front=.10,flare=.07,skip=((0.,.36),),tuck=.035)                      # 등과 옆의 가운데 깃
    tier(M,R,rs,13,'cp',3,cy,1.360,1.120,up,(.050,.074),'rag',off=.034,start=.24,jit=.04,W0='chest',front=.02,flare=.07,tuck=.02)                                      # 어깨 망토
    for k,sg in (('R',-1),('L',1)):shoulder(M,R,k,sg)
    sleeves(M,R,rs);P,N,U,_,W,F=M.arrays();return P,N,U,W,F
