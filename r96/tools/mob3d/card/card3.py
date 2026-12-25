"""원화 부조 인형(R1988~): 2D 원화의 세 방향(옆 S·앞 F·뒤 B)과 공격 원화를 볼록한 부조로 세우고, 5×7 격자 뼈(자유 변형)로 움직인다.
한 몹 = GLB 하나: 그물 여섯(S0 S1 F0 F1 B0 B1, 0 = 선 그림, 1 = 공격 그림), 동작 다섯 × 세 방향. 게임(r1410 의 card 줄)이 카메라에서 본 각도로 방향을 고르고 왼쪽은 거울로 본다.
1 m = 원화 200 화소, 땅 y = 488, 원화 가운데 x = 256."""
import json,struct,io,os,math,numpy as np,cv2
from PIL import Image
KG=200.;GY=488.;CX=256.;pi=math.pi;AS=os.environ.get('M0','/home/user/m0')+'/r96/runtime-text/assets/'
SH={'S0':('walk_side6',0),'S1':('atk_side6',3),'F0':('walk_down4',0),'F1':('atk_down6',3),'B0':('walk_up4',0),'B1':('atk_up6',3)}
sm=lambda x:(lambda q:q*q*(3-2*q))(np.clip(x,0,1))
S_=lambda p,k=0.:np.sin(2*pi*(p-k))
FALL={('r1395/204-summoning-pilgrim-demon','walk_down4'):'walk_side6',('r1395/204-summoning-pilgrim-demon','atk_down6'):'atk_side6',('r1395/204-summoning-pilgrim-demon','walk_up4'):'walk_side6',('r1395/204-summoning-pilgrim-demon','atk_up6'):'atk_side6'}# 앞 원화의 머리가 잘려 있어 옆 그림을 쓴다
def cell(D,sheet,k):
    sheet=FALL.get((D,sheet),sheet)
    if not os.path.exists(AS+D+'/'+sheet+'.webp'):
        q=sheet.translate(str.maketrans('46','64'));k=min(k,2) if sheet.startswith('atk') and q.endswith('4') else k;sheet=q# 공격이 네 칸인 원화는 셋째 칸이 닿는 순간
    a=Image.open(AS+D+'/'+sheet+'.webp').convert('RGBA');n=a.height;a=a.crop((n*k,0,n*k+n,n));return np.asarray(a if n==512 else a.resize((512,512),Image.LANCZOS)).copy()
def clean(a,keep=60):
    """발밑 그림자와 떠 있는 부스러기를 지운다: 조각(이어진 덩어리)마다 넓이와 진하기를 본다"""
    al=a[...,3].copy();n,lb,st,_=cv2.connectedComponentsWithStats((al>24).astype(np.uint8),connectivity=8)
    for i in range(1,n):
        x,y,w,h,ar=st[i];m=lb==i
        if ar<keep or (y>474 and h<24) or al[m].max()<110:al[m]=0
    al[cv2.dilate((al>24).astype(np.uint8),np.ones((3,3)))==0]=0;a[...,3]=al;return a
def tint(rgb,sat,con,gain,cool=1.):
    c=rgb.astype(np.float32)/255;l=(c@np.float32([.2126,.7152,.0722]))[...,None];k=np.clip((c[...,2:]-c[...,:1])/np.maximum(c.max(-1,keepdims=True),.08)*4+.6,0,1);c=l+(c-l)*(sat*(1+(cool-1)*k));c=(c-.5)*con+.5 if con!=1 else c;return np.clip(c*gain*255,0,255)
def look(rgb,L):
    """게임 화면에서 잰 2D 의 색·명암에 맞춘다(look.py 가 정한 값): soft = 자글거림을 뭉개는 폭(화소), hue = 색상 돌리기(도), sat = 채도 배, curve = 밝기 [옛 값…],[새 값…](0~255)"""
    c=cv2.GaussianBlur(rgb.astype(np.float32),(0,0),L.get('soft',1.1));w=np.float32([.2126,.7152,.0722]);l=c@w;ch=c-l[...,None]
    if L.get('hue'):# 회색 축 둘레로 돌린다
        a=math.radians(L['hue']);k=1/math.sqrt(3);C,S=math.cos(a),math.sin(a);R=np.float32([[C+k*k*(1-C) if i==j else k*k*(1-C)+[0,-k,k,k,0,-k,-k,k,0][i*3+j]*S for j in range(3)] for i in range(3)]);ch=ch@R.T;ch-=(ch@w)[...,None]
    x,y=L['curve'];n=np.interp(l,x,y).astype(np.float32);g=n/np.maximum(l,1.);warm=np.float32(L.get('gap',(1.16,.98,.72)));up=np.clip(n-l,0,None)[...,None]
    return np.clip(n[...,None]+ch*(L.get('sat',1.)*np.clip(g,.7,1.25))[...,None]+up*(warm-warm@w),0,255)
def ring(al,r):
    """알파를 r 화소 넓힌 부드러운 띠"""
    d=cv2.distanceTransform((al<128).astype(np.uint8),cv2.DIST_L2,5);return np.clip(r+.5-d,0,1)
def paint(a,sat=1.,con=1.,gain=1.,ink=2.,rim=2.2,inkc=(14,6,8),rimc=(236,214,184),rima=.42,cool=1.,L=None):
    """원화 + 먹선 + 한지빛 바깥 테를 한 장으로. 속 색은 가장자리 밖까지 번지게 채워 흰 테가 생기지 않게 한다"""
    al=a[...,3].astype(np.float32)/255;solid=(a[...,3]>200).astype(np.uint8);_,lab=cv2.distanceTransformWithLabels(1-solid,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ys,xs=np.nonzero(solid);lut=np.zeros((lab.max()+1,2),int);lut[lab[ys,xs]]=np.stack([ys,xs],1);q=lut[lab];rgb=a[...,:3].astype(np.float32);fill=rgb[q[...,0],q[...,1]];rgb=rgb*al[...,None]+fill*(1-al[...,None])
    rgb=tint(rgb,sat,con,gain,cool);rgb=look(rgb,L) if L else rgb;rgb=np.clip(rgb*np.float32(L['rgb']),0,255) if L and 'rgb' in L else rgb;d=cv2.distanceTransform((a[...,3]>128).astype(np.uint8),cv2.DIST_L2,5);l=rgb.mean(2);rgb=rgb*(1-.55*np.clip(1-(d-1.5)/3.5,0,1)*np.clip((l-70)/70,0,1))[...,None]# 원화 가장자리에 구워진 밝은 테는 작게 줄이면 점선처럼 튄다 → 눌러 준다
    k1=ring(a[...,3],ink);k2=ring(a[...,3],ink+rim)*rima;A=al;out=rgb*A[...,None];cov=A
    for col,k in ((inkc,k1),(rimc,k2)):t=(1-cov)*k;out=out+np.float32(col)*t[...,None];cov=cov+t
    c=np.where(cov[...,None]>1e-3,out/np.maximum(cov,1e-3)[...,None],np.float32(rimc));return np.dstack([np.clip(c,0,255),np.clip(cov*255,0,255)]).astype(np.uint8)
def relief(a,T=.16,R=None,detail=.030):
    """볼록한 깊이(m)와 겉면 방향. 가운데로 갈수록 솟고, 밝은 결은 조금 더 솟는다"""
    m=(a[...,3]>100).astype(np.uint8);d=cv2.distanceTransform(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9))),cv2.DIST_L2,5);R=R or max(24.,d.max()*.75);z=np.sqrt(np.clip(1-(1-np.clip(d/R,0,1))**2,0,1))*T
    l=a[...,:3].astype(np.float32).mean(2)/255*(m>0);hp=cv2.GaussianBlur(l,(0,0),2.2)-cv2.GaussianBlur(l,(0,0),14);z=cv2.GaussianBlur(z,(0,0),5)+hp*detail*4;z=cv2.GaussianBlur(z.astype(np.float32),(0,0),1.6)
    gx=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3)/8*KG;gy=cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3)/8*KG;n=np.dstack([-gx*.55,gy*.55,np.ones_like(z)]);return z,n/np.linalg.norm(n,axis=2,keepdims=True)
def match(A0,A1,X,Y,lam=.02,wmin=14):
    """선 그림의 점이 공격 그림의 어디로 가는지: 같은 무늬를 찾아 짝짓고(SIFT) 부드러운 격자 변형으로 맞춘다. 짝이 모자라면 윤곽의 가로세로로 맞춘다. (격자점 이동 dx, dy(m), 짝 수, 윤곽 겹침)"""
    g=lambda a:cv2.cvtColor(np.where(a[...,3:]>60,a[...,:3],0).astype(np.uint8),cv2.COLOR_RGB2GRAY);s=cv2.SIFT_create(4000,contrastThreshold=.012);k0,d0=s.detectAndCompute(g(A0),(A0[...,3]>60).astype(np.uint8)*255);k1,d1=s.detectAndCompute(g(A1),(A1[...,3]>60).astype(np.uint8)*255);P=[];Q=[]
    if d0 is not None and d1 is not None and len(k1)>2:
        for m in cv2.BFMatcher().knnMatch(d0,d1,k=2):
            if len(m)==2 and m[0].distance<.78*m[1].distance:P.append(k0[m[0].queryIdx].pt);Q.append(k1[m[0].trainIdx].pt)
    bb=lambda a:(lambda y,x:(np.percentile(x,1),np.percentile(x,99),np.percentile(y,1),np.percentile(y,99)))(*np.nonzero(a[...,3]>100));b0,b1=bb(A0),bb(A1)
    nx,ny=len(X),len(Y);w2m=lambda p:np.stack([(p[:,0]-CX)/KG,(GY-p[:,1])/KG],1)
    ax=lambda q,x0,x1,u0,u1:u0+(q-x0)*(u1-u0)/(x1-x0);GX,GYm=np.meshgrid(X,Y);gp=np.stack([GX.ravel()*KG+CX,GY-GYm.ravel()*KG],1);base=np.stack([ax(gp[:,0],b0[0],b0[1],b1[0],b1[1]),ax(gp[:,1],b0[2],b0[3],b1[2],b1[3])],1);n=0
    if len(P)>=wmin:
        P,Q=np.float32(P),np.float32(Q);H,inl=cv2.estimateAffine2D(P,Q,ransacReprojThreshold=26,maxIters=8000);inl=inl.ravel()>0;n=int(inl.sum())
        if n>=wmin:
            base=gp@H[:,:2].T+H[:,2];P,Q=P[inl],Q[inl];r=Q-(P@H[:,:2].T+H[:,2])
            for it in range(3):
                W=lattice_w(w2m(P),X,Y);L=lap(nx,ny);A=np.vstack([W,L*lam*math.sqrt(len(P))]);sol=np.linalg.lstsq(A,np.vstack([r,np.zeros((len(L),2))]),rcond=None)[0];e=np.linalg.norm(W@sol-r,axis=1);ok=e<max(4.,np.median(e)*3.2)
                if ok.all() or ok.sum()<wmin:break
                P,Q,r=P[ok],Q[ok],r[ok]
            base=base+sol;n=len(P)
    d=(base-gp)/KG*np.float32([1,-1]);a=(A0[...,3]>100).astype(np.uint8)*255;yy,xx=np.nonzero(a);pt=np.stack([xx,yy],1).astype(np.float64);qt=pt+(lattice_w(w2m(pt),X,Y)@d)*KG*np.float32([1,-1]);im=np.zeros((512,512),np.uint8);qi=np.clip(np.round(qt).astype(int),0,511);im[qi[:,1],qi[:,0]]=1;im=cv2.morphologyEx(im,cv2.MORPH_CLOSE,np.ones((5,5)));t=A1[...,3]>100;iou=(im.astype(bool)&t).sum()/(im.astype(bool)|t).sum();return d,n,float(iou)
def lattice_w(p,X,Y):
    """점(m)마다 격자점 넷의 무게"""
    nx,ny=len(X),len(Y);u=np.clip((p[:,0]-X[0])/(X[-1]-X[0]),0,1)*(nx-1);v=np.clip((p[:,1]-Y[0])/(Y[-1]-Y[0]),0,1)*(ny-1);i=np.minimum(u.astype(int),nx-2);j=np.minimum(v.astype(int),ny-2);a,b=u-i,v-j;W=np.zeros((len(p),nx*ny));r=np.arange(len(p))
    for dj,wj in ((0,1-b),(1,b)):
        for di,wi in ((0,1-a),(1,a)):W[r,(j+dj)*nx+i+di]+=wi*wj
    return W
def lap(nx,ny):
    R=[]
    for j in range(ny):
        for i in range(nx):
            for a,b in (((1,0)),((0,1))) :
                if 0<i-a+1 and i-a>=0 and j-b>=0 and i+a<nx and j+b<ny:r=np.zeros(nx*ny);r[j*nx+i]=-2;r[(j-b)*nx+i-a]=1;r[(j+b)*nx+i+a]=1;R.append(r)
    return np.array(R)
def mesh(al,z,n,step=9):
    """윤곽을 덮는 고른 그물(원화 화소 격자). 투명한 칸은 버린다"""
    m=cv2.dilate((al>3).astype(np.uint8),np.ones((3,3)));ys,xs=np.nonzero(m);x0,y0=xs.min()//step*step,ys.min()//step*step;x1,y1=xs.max()+1,ys.max()+1;gx=np.arange(x0,x1+step,step);gy=np.arange(y0,y1+step,step);idx={};P=[];F=[]
    def v(i,j):
        if (i,j) not in idx:idx[i,j]=len(P);P.append((gx[i],gy[j]))
        return idx[i,j]
    for j in range(len(gy)-1):
        for i in range(len(gx)-1):
            if m[gy[j]:gy[j+1],gx[i]:gx[i+1]].any():
                a,b,c,d=v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1);F+=[(a,d,b),(b,d,c)] if (i+j)%2 else [(a,d,c),(a,c,b)]
    P=np.array(P,float);q=np.clip(P.astype(int),0,511);return P,np.array(F,np.uint32),z[q[:,1],q[:,0]],n[q[:,1],q[:,0]]
def thin(t,d,tol=.004):
    """곧은 이음으로 되살릴 수 있는 열쇠 시각을 뺀다(어느 뼈도 tol m 넘게 어긋나지 않게 = 게임 화면 .3 화소 아래). 그림을 바꿔 끼우는 짝(아주 가까운 두 시각)과 닿는 순간은 남긴다"""
    t=np.asarray(t,float);d=np.asarray(d);n=len(t);keep=[0];i=0;must={0,n-1}|{k for k in range(n) if (k and t[k]-t[k-1]<2e-3) or (k+1<n and t[k+1]-t[k]<2e-3)}|({int(np.argmin(abs(t-.5)))} if t[-1]>.99 and t[-1]<1.01 else set())
    while i<n-1:
        j=i+1
        while j<n-1 and j not in must:
            w=((t[i+1:j+1]-t[i])/(t[j+1]-t[i]))[:,None,None]
            if np.abs(d[i]*(1-w)+d[j+1]*w-d[i+1:j+1]).max()>tol:break
            j+=1
        keep.append(j);i=j
    return t[keep],d[keep]
class Card:
    def __init__(s,D,sheets=None,plain='',tone=(1.,1.,1.),T=.16,step=9,nx=5,ny=7,ink=2.,rim=2.2,rima=.42,keep=60,fix=None,walk=False,flip=False,cool=1.,lk=None,vs=None,idle=False,fb=None):
        SHT={**SH,**(sheets or {})};s.steps={};s.alt={}
        if walk:# 다리로 걷는 몹: 걷는 그림을 모두 쓴다(옆 여섯, 앞뒤 넷). 첫 칸은 선 그림과 같다
            for v,sh,m in (('S','walk_side6',6),('F','walk_down4',4),('B','walk_up4',4)):
                s.steps[v]=['0'];
                for i in range(1,m):SHT[v+'abcdefg'[i-1]]=(sh,i);s.steps[v].append('abcdefg'[i-1])
        for v,k in (fb or {}).items():# 앞·뒤 걷는 그림의 첫 칸이 다리를 든 원화: 두 발을 붙인 칸에서 시작한다
            sh=SHT[v+'0'][0];SHT[v+'0']=(sh,k)
            for i in range(1,4):
                if v+'abc'[i-1] in SHT:SHT[v+'abc'[i-1]]=(sh,(k+i)%4)
        if idle and os.path.exists(AS+D+'/idle_side4.webp'):# 옆모습 서기를 2D 가 서 있을 때 쓰는 그림으로(걷는 그림 첫 칸이 큰 걸음인 원화). 걷기·공격의 0 은 걷는 그림 그대로
            SHT['Si']=('idle_side4',0);s.alt['S']='i'
            # 걷기 되풀이의 시작 칸을 서 있는 그림과 가장 많이 겹치는 칸으로 돌린다: 공격 준비가 큰 걸음(발차기)처럼 보이지 않게
            A=lambda q:cell(D,*q)[...,3]>100
            I=A(SHT['Si']);ov=[float((I&A(('walk_side6',i))).sum()/(I|A(('walk_side6',i))).sum()) for i in range(6)];k0=int(idle) if isinstance(idle,str) else int(np.argmax(ov));print('걷기 시작 칸',k0,' '.join('%.2f'%x for x in ov))
            SHT['S0']=('walk_side6',k0)
            for i in range(1,6):
                if 'S'+'abcde'[i-1] in SHT:SHT['S'+'abcde'[i-1]]=('walk_side6',(k0+i)%6)
        s.D=D;get=lambda k:cell(D,*SHT[k])[:,::-1].copy() if flip and k[0]=='S' else cell(D,*SHT[k])# flip: 옆 그림이 왼쪽을 보는 원화는 뒤집어 오른쪽을 보게
        s.src={k:clean(get(k),keep) for k in SHT}
        if vs is not None:# 앞·뒤 그림이 옆 그림보다 훨씬 넓은 몹: 2D 는 앞에서도 옆 그림을 쓰므로 폭을 옆의 1.1배 가까이로 줄인다. vs = 보기마다 더 곱하는 크기
            bw=lambda k:(lambda x:float(x.max()-x.min()+1))(np.nonzero(s.src[k][...,3]>100)[1])
            for v in 'SFB':
                q=vs.get(v,1.);f=float(np.clip(1.1*bw('S0')*vs.get('S',1.)/(bw(v+'0')*q),.60,1.)) if v!='S' else 1.;kx=q*f;ky=q*f**.35
                if kx>.99 and ky>.99:continue
                y=np.nonzero(s.src[v+'0'][...,3]>100)[0];cy=(y.min()+y.max())/2 if v=='S' else float(y.max())
                for k in s.src:
                    if k[0]==v:s.src[k]=cv2.warpAffine(s.src[k],np.float32([[kx,0,CX*(1-kx)],[0,ky,cy*(1-ky)]]),(512,512),flags=cv2.INTER_AREA)
                print(v,'크기 %.2f x %.2f'%(kx,ky))
        if fix:
            for k in s.src:s.src[k]=fix(k,s.src[k])
        L=[np.nonzero(a[...,3]>40) for a in s.src.values()];x0=min(l[1].min() for l in L);x1=max(l[1].max() for l in L);y0=min(l[0].min() for l in L);y1=max(l[0].max() for l in L)
        s.X=np.linspace((x0-14-CX)/KG,(x1+14-CX)/KG,nx);s.Y=np.linspace((GY-y1-10)/KG,(GY-y0+12)/KG,ny);s.GX,s.GY=[q.ravel() for q in np.meshgrid(s.X,s.Y)];s.M={};s.D01={}
        for k,a in s.src.items():
            art=paint(a,*tone,ink=ink,rim=rim,rima=rima,cool=cool,L=lk);z,n=relief(a,T);P,F,pz,pn=mesh(art[...,3],z,n,step);p=np.stack([(P[:,0]-CX)/KG,(GY-P[:,1])/KG],1);s.M[k]=dict(art=art,P=P,p=p,F=F,z=pz,n=pn,W=lattice_w(p,s.X,s.Y),solid=a[np.clip(P[:,1].astype(int),0,511),np.clip(P[:,0].astype(int),0,511),3]>100)
        for v in 'SFB':
            d,n,iou=s.pair(v+'0',v+'1',v in plain);s.D01[v]=d
            print(v,'짝',n,'윤곽 겹침 %.2f'%iou)
        r=np.nonzero(get('S0')[...,3]>40)[0];s.raw=round(float(r.max()-r.min()+1)/KG,4);s.fit=s.idle_fit(D,keep)# 게임이 2D 그림의 보이는 키를 재는 방식 그대로(발밑 그림자까지)
        s.step={}
        for v,l in s.steps.items():# 걷는 그림끼리 이어 주기: 다음 칸으로 가는 변형과 되돌아오는 변형
            for a,b in zip(l,l[1:]+l[:1]):d,n,iou=s.pair(v+a,v+b);s.step[v+a,v+b]=d;s.step[v+b,v+a]=s.inv(v+a,d)
        y=np.nonzero(s.src['S0'][...,3]>100)[0];s.top=(GY-y.min())/KG;s.bot=(GY-y.max())/KG;s.h=s.top-s.bot
        s.cx={k:float(np.mean(np.nonzero(a[...,3]>100)[1])-CX)/KG for k,a in s.src.items()}
        s.box={k:(lambda y,x:((x.min()-CX)/KG,(x.max()-CX)/KG,(GY-y.max())/KG,(GY-y.min())/KG))(*np.nonzero(a[...,3]>100)) for k,a in s.src.items()}
    def idle_fit(s,D,keep):
        """2D 가 서 있을 때 쓰는 그림(idle_side4)의 몸 키가 선 그림(walk_side6 첫 칸)의 몇 배인지: 그만큼 줄여야 서 있는 크기가 같다"""
        p=AS+D+'/idle_side4.webp'
        if not os.path.exists(p):return 1.
        H=lambda a:(lambda y:float(y.max()-y.min()+1))(np.nonzero(a[...,3]>100)[0]);q=np.median([H(clean(cell(D,'idle_side4',k),keep)) for k in range(4)])/H(s.src['S0']);return round(float(np.clip(q,.86,1.08)),4)
    def pair(s,a,b,plain=False):
        """그림 a 를 b 모양으로 옮기는 격자 이동. 무늬로 맞춘 것이 윤곽만 맞춘 것보다 못하면 윤곽으로"""
        A,B=s.src[a],s.src[b];d,n,iou=match(A,B,s.X,s.Y,wmin=9999 if plain else 14)
        if n:
            e,_,j=match(A,B,s.X,s.Y,wmin=9999)
            if j>iou+.06 or s.fold(a,d)>s.fold(a,e)+.02:d,n,iou=e,-n,j
        if s.fold(a,d)>.02:# 윤곽 맞춤마저 몸을 접거나 찌그러뜨리면 모양은 두고 자리만 옮긴다
            d=np.tile(np.median((s.M[a]['W']@d)[s.M[a]['solid']],0),(len(d),1));n=0
        return d,n,iou
    def fold(s,a,D):
        """격자 이동이 몸을 얼마나 접거나 찌그러뜨리는지: 넓이가 .4배 아래나 2.8배 위, 또는 가로·세로가 .5배 아래로 눌린 칸에 든 몸의 비율"""
        nx,ny=len(s.X),len(s.Y);d=D.reshape(ny,nx,2);dx=np.diff(s.X)[None,:,None];dy=np.diff(s.Y)[:,None,None];u=np.diff(d,axis=1)/dx;v=np.diff(d,axis=0)/dy;u=(u[1:]+u[:-1])/2;v=(v[:,1:]+v[:,:-1])/2;u=u+np.float32([1,0]);v=v+np.float32([0,1]);det=u[...,0]*v[...,1]-u[...,1]*v[...,0]
        bad=(det<.4)|(det>2.8)|(np.linalg.norm(u,axis=-1)<.5)|(np.linalg.norm(v,axis=-1)<.5);p=s.M[a]['p'][s.M[a]['solid']];i=np.clip(np.searchsorted(s.X,p[:,0])-1,0,nx-2);j=np.clip(np.searchsorted(s.Y,p[:,1])-1,0,ny-2);return float(bad[j,i].mean())
    def inv(s,k,D):
        """거꾸로 가는 격자 이동: D 만큼 옮긴 그림 k 를 제자리로"""
        m=s.M[k];p=m['p'][m['solid']];d=m['W'][m['solid']]@D;W1=lattice_w(p+d,s.X,s.Y);L=lap(len(s.X),len(s.Y));return np.linalg.lstsq(np.vstack([W1,L*.05*math.sqrt(len(p))]),np.vstack([-d,np.zeros((len(L),2))]),rcond=None)[0]
    def low(s,k,d):
        m=s.M[k];return float((m['p'][m['solid']]+m['W'][m['solid']]@d)[:,1].min())
    def hi(s,k,d):
        m=s.M[k];return float((m['p'][m['solid']]+m['W'][m['solid']]@d)[:,1].max())
    def atlas(s,n=1024):
        """그림 여섯을 한 장에: 높은 것부터 선반에 놓는다. 넘치면 모두 같은 비율로 줄인다"""
        B={}
        for k,m in s.M.items():x0,y0=m['P'].min(0);x1,y1=m['P'].max(0);B[k]=[int(x0),int(y0),int(x1),int(y1)]
        for f in np.arange(1.,.34,-.02):
            x=y=h=2;pos={};ok=True
            for k in sorted(B,key=lambda k:-(B[k][3]-B[k][1])):
                w,q=[math.ceil((B[k][i+2]-B[k][i])*f)+4 for i in (0,1)]
                if x+w>n:x=2;y+=h;h=2
                if y+q>n:ok=False;break
                pos[k]=(x,y);x+=w;h=max(h,q)
            if ok:break
        im=np.zeros((n,n,4),np.uint8);im[...,:3]=40
        for k,(x,y) in pos.items():
            a=s.M[k]['art'];pad=cv2.copyMakeBorder(a,0,40,0,40,cv2.BORDER_CONSTANT,value=(236,214,184,0));x0,y0,x1,y1=B[k];c=pad[y0:y1,x0:x1].astype(np.float32);w,q=round((x1-x0)*f),round((y1-y0)*f);al=c[...,3:]/255;pm=np.dstack([c[...,:3]*al,al])
            if f<1:pm=cv2.resize(pm,(w,q),interpolation=cv2.INTER_AREA);r=np.where(pm[...,3:]>1e-3,pm[...,:3]/np.maximum(pm[...,3:],1e-3),np.float32([236,214,184]));c=np.dstack([r,pm[...,3]*255])
            im[y:y+c.shape[0],x:x+c.shape[1]]=np.clip(c,0,255);s.M[k]['uv']=((s.M[k]['P']-[x0,y0])*[w/(x1-x0),q/(y1-y0)]+[x,y])/n
        s.f=f;return Image.fromarray(im,'RGBA')
    def save(s,path,CL,swap,extra=None):
        """CL = {'IdleS':(시각들, 격자 이동 (칸, 격자점, 2))…}, swap = {'S':(공격 그림으로 바꾸는 때, 되돌리는 때)…}"""
        im=s.atlas();b=io.BytesIO();im.save(b,'WEBP',quality=86,alpha_quality=95,method=6);nb=len(s.GX);Q=2.5;J=dict(extensionsUsed=['KHR_mesh_quantization','EXT_texture_webp'],extensionsRequired=['KHR_mesh_quantization','EXT_texture_webp'],asset=dict(version='2.0',generator='storyworld card3'),scene=0,scenes=[dict(nodes=[0])],nodes=[],meshes=[],skins=[],accessors=[],bufferViews=[],animations=[],materials=[dict(name='card',alphaMode='BLEND',doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.9))],textures=[dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=0)))],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],images=[]);BIN=bytearray()
        def view(d,t=None):
            while len(BIN)%4:BIN.append(0)
            J['bufferViews'].append(dict(buffer=0,byteOffset=len(BIN),byteLength=len(d),**({'target':t} if t else {})));BIN.extend(d);return len(J['bufferViews'])-1
        def acc(a,ct,ty,t=None,mm=False,nz=False,st=None):
            o=dict(bufferView=view(a.tobytes(),t),componentType=ct,count=len(a),type=ty)
            if nz:o['normalized']=True
            if st:J['bufferViews'][-1]['byteStride']=st
            if mm:o.update(min=np.atleast_1d(a.min(0)).tolist(),max=np.atleast_1d(a.max(0)).tolist())
            J['accessors'].append(o);return len(J['accessors'])-1
        J['images'].append(dict(bufferView=view(b.getvalue()),mimeType='image/webp'));f32=lambda a:np.asarray(a,np.float32)
        N=J['nodes'];N.append(dict(name='card',children=[1]+list(range(2+nb,2+nb+len(s.M))),extras=dict(card=dict(h=round(s.h,4),bot=round(s.bot,4),px=s.raw,fit=s.fit,art=swap,**(extra or {})))));N.append(dict(name='root',children=list(range(2,2+nb))))
        for i in range(nb):N.append(dict(name='g%02d'%i,translation=[round(float(s.GX[i]),5),round(float(s.GY[i]),5),0.]))
        ibm=np.tile(np.eye(4,dtype=np.float32),(nb+1,1,1))
        ibm[:,0,0]=ibm[:,1,1]=ibm[:,2,2]=Q# 꼭짓점은 Q 로 나눠 16비트에 담고, 여기서 되돌린다
        for i in range(nb):ibm[i+1,3,:3]=[-s.GX[i],-s.GY[i],0]
        J['skins'].append(dict(joints=[1]+list(range(2,2+nb)),skeleton=1,inverseBindMatrices=acc(ibm.reshape(nb+1,16),5126,'MAT4')))
        for k,m in s.M.items():
            W=m['W'];o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);q=lambda a,t,m:np.clip(np.round(a*m),-m,m).astype(t);wi=np.round(w*255).astype(int);wi[:,0]+=255-wi.sum(1);pad=lambda a:np.column_stack([a,np.zeros(len(a),a.dtype)]);at=dict(POSITION=acc(pad(q(np.column_stack([m['p'],m['z']])/Q,np.int16,32767)),5122,'VEC3',34962,False,True,8),NORMAL=acc(pad(q(m['n'],np.int8,127)),5120,'VEC3',34962,False,True,4),TEXCOORD_0=acc(np.round(np.clip(m['uv'],0,1)*65535).astype(np.uint16),5123,'VEC2',34962,False,True),JOINTS_0=acc((o+1).astype(np.uint8),5121,'VEC4',34962),WEIGHTS_0=acc(wi.astype(np.uint8),5121,'VEC4',34962,False,True));pa=J['accessors'][at['POSITION']];pq=q(np.column_stack([m['p'],m['z']])/Q,np.int16,32767);pa.update(min=pq.min(0).tolist(),max=pq.max(0).tolist());J['meshes'].append(dict(name=k,primitives=[dict(attributes=at,indices=acc(m['F'].ravel().astype(np.uint16),5123,'SCALAR',34963),material=0)]));N.append(dict(name=k,mesh=len(J['meshes'])-1,skin=0))
        for n,(t,d) in CL.items():
            t,d=thin(t,d);ti=acc(f32(t),5126,'SCALAR',None,True);A=dict(name=n,samplers=[],channels=[]);bv=view(f32(np.concatenate([np.column_stack([s.GX[i]+d[:,i,0],s.GY[i]+d[:,i,1],np.zeros(len(t))]) for i in range(nb)])).tobytes())# 한 동작의 모든 뼈를 한 조각에(파일 머리말을 줄인다)
            for i in range(nb):
                J['accessors'].append(dict(bufferView=bv,byteOffset=i*len(t)*12,componentType=5126,count=len(t),type='VEC3'));A['samplers'].append(dict(input=ti,output=len(J['accessors'])-1));A['channels'].append(dict(sampler=i,target=dict(node=2+i,path='translation')))
            J['animations'].append(A)
        while len(BIN)%4:BIN.append(0)
        J['buffers']=[dict(byteLength=len(BIN))];j=json.dumps(J,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(path,'wb').write(struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(BIN))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(BIN),b'BIN\0')+bytes(BIN));print('삼각형',sum(len(m['F']) for m in s.M.values()),'그림 비율 %.2f'%s.f,'키 %.2f'%s.h,os.path.getsize(path))
