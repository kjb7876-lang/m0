"""원화 한 칸을 비춰 입히는 공용 밑그림. 모든 조각은 '꼭짓점마다 원화의 어느 화소인가'(G)와 '그 그림을 얼마나 쓸까'(K)를 갖는다.
Art(폴더, 시트, 칸) → 색·투명도. limb() 은 앞·옆·뒤 띠를 둘레 각도에 따라 이어 입히고, quad() 는 펼친 천·날개를 그대로 옮긴다."""
import os,math,numpy as np,cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
from lib import *
AS=ROOT+'/r96/runtime-text/assets/';K=4
class Art:
    def __init__(s,folder,sheet,i=0,flip=False):
        a=np.asarray(Image.open(AS+folder+'/'+sheet+'.webp').convert('RGBA'));h=a.shape[0];a=a[:,h*i:h*(i+1)];a=a[:,::-1] if flip else a;s.rgb=a[...,:3].astype(np.float32);s.al=a[...,3].copy();s.h=h;s.lay={}
    def mask(s,keep=None,cut=(),er=1):
        m=(s.al>=205).astype(np.uint8)*255
        if keep:q=np.zeros_like(m);[cv2.fillPoly(q,[np.round(np.array(k,float)).astype(np.int32)],255) for k in keep];m=m&q
        for k in cut:cv2.fillPoly(m,[np.round(np.array(k,float)).astype(np.int32)],0)
        return cv2.erode(m,np.ones((3,3),np.uint8),iterations=er)>0
    def layer(s,name,keep=None,cut=(),patch=None,er=1,soft=12):
        """부위 하나만 남기고 나머지는 가까운 결로 메운 그림. patch=(dx,dy) 는 가려진 넓은 자리를 옆의 진짜 무늬로 메운다"""
        ok=s.mask(keep,cut,er);d,i=edt(~ok,return_indices=True);c=s.rgb[i[0],i[1]];w=np.clip((d-3)/soft,0,.8)[...,None];c=c*(1-w)+cv2.GaussianBlur(c,(0,0),3.)*w
        for p in (patch if isinstance(patch,list) else [patch] if patch else []):
            yy,xx=np.indices(ok.shape);y1=np.clip(yy+p[1],0,s.h-1);x1=np.clip(xx+p[0],0,s.h-1);k=cv2.GaussianBlur((ok[y1,x1]&(d>2)).astype(np.float32),(0,0),2.)[...,None]*np.clip((d-1)/6,0,1)[...,None];c=c*(1-k)+c[y1,x1]*k
        b=cv2.resize(c,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4);b=np.clip(b+(b-cv2.GaussianBlur(b,(0,0),2.4))*.45,0,255).astype(np.float32);s.lay[name]=(b,ok);return s
    def edge(s,p,d,far,name=None):
        """p 에서 d 쪽으로 가며 그림이 끝나는 거리(화소). far 까지 안 끝나면 far"""
        ok=s.lay[name][1] if name else s.al>=128;t=np.arange(0,far,.5);x=np.clip(np.round(p[0]+d[0]*t).astype(int),0,s.h-1);y=np.clip(np.round(p[1]+d[1]*t).astype(int),0,s.h-1);v=ok[y,x];j=np.where(v)[0];return t[j[-1]] if len(j) else 0.
def up2(A,H,W):
    nv,nu=A.shape[:2];yy=((np.arange(H)+.5)/H*(nv-1)).astype(np.float32);xx=((np.arange(W)+.5)/W*(nu-1)).astype(np.float32);return cv2.remap(A.astype(np.float32),np.tile(xx[None],(H,1)),np.tile(yy[:,None],(1,W)),cv2.INTER_LINEAR)
def art(L,g=1.,ao=.5,top=.35,pw=5.,fn=None,tint=(1,1,1)):
    """L = [(그림, 층 이름, G(nv,nu,2 화소), K(nv,nu) 무게)]"""
    def f(o,H,W,hm,wm,r):
        c=s=0
        for A,n,G,k in L:
            q=up2(G,H,W);w=np.clip(up2(k,H,W),0,1)[...,None]**pw+1e-4;c=c+w*cv2.remap(A.lay[n][0],((q[...,0]+.5)*K-.5).astype(np.float32),((q[...,1]+.5)*K-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);s=s+w
        c=c/s*g*np.array(tint,np.float32);return np.clip(fn(c,H,W,hm,wm,r) if fn else c,0,255)
    return Paint('leg1',fn=f,grain=0,ao=ao,top=top)
SW={'leg1':np.full((8,8,3),128,np.uint8)}
def band(S,tv,px):
    """띠: [(x,y,왼폭[,오른폭])…] 화소 → 가운데 줄·가로 방향·왼/오른 폭(nv 줄)"""
    S=np.array([(q[0],q[1],q[2],q[3] if len(q)>3 else q[2]) for q in S],float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(S[:,:2],axis=0),axis=1))];t=np.asarray(tv)*d[-1]
    from scipy.interpolate import PchipInterpolator as PC
    q=np.stack([PC(d,S[:,i])(t) for i in range(4)],1);T=np.gradient(q[:,:2],axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;return q[:,:2],np.stack([T[:,1],-T[:,0]],1),q[:,2],q[:,3]   # 아래로 가는 띠에서 가로 = 화면 오른쪽
def limb(M,C,views,W,front=Z,nu=16,nv=12,px=200.,g=1.,ao=.5,top=.35,tag='limb',dens=1.3,arc=None,bulge=1.,size=None,wide=None,deep=None,cap=(0,0),jag=None,fn=None,pw=5.,bump=None,tint=(1,1,1),sq=1.,snap=None,side=0,steps=(),amp=.14,phi=90.):
    """둘레를 두르는 몸통·팔·다리·투구. C = 3D 가운데 줄 조종점, views = {'F':(그림,층,띠),'S':…,'B':…}
    앞뒤 띠의 폭이 가로 굵기, 옆 띠의 폭이 앞뒤 굵기. side = -1/1 이면 그 쪽만 옆그림, 0 이면 양쪽(왼쪽은 거울).
    phi = 옆그림을 본 각도(도). 옆그림이 비스듬한 앞모습(사선)이면 42 쯤, 순수한 옆이면 90.
    front 는 부위 앞쪽(각 0). wide/deep 은 폭 대신 쓸 반폭(m) 목록. snap=(안,밖) 이면 원화 윤곽에 맞춰 폭을 그 배수 안에서 고친다. jag = 끝 줄을 원화 윤곽까지 늘리는 최대 길이(m).
    C 와 띠는 모두 몸쪽(위) → 끝(아래) 순서. steps=[자리…] 는 갑옷 판이 겹치는 단(그 자리에서 amp 만큼 벌어졌다 다시 좁아짐). views 의 네 번째 값 -1 = 그 띠를 좌우로 뒤집음.
    띠 대신 {'at':(원화 x,y),'p':(가로 자리 m,높이 m),'k':(가로,세로 화소/m)} 를 주면 원화를 그 자리에 그대로 비춘다(어깨판처럼 관으로 펴면 뭉개지는 것, wide·deep 필수)"""
    tv=np.linspace(0,1,nv)
    for q in steps:tv=np.r_[tv[np.abs(tv-q)>.35/nv],q-.004,q+.004]
    tv=np.sort(tv);nv=len(tv);t=tv*(len(C)-1)
    if steps:
        q0=np.r_[0,sorted(steps),1];b0=bump;sw=lambda v:(lambda i:amp*((v-q0[i])/(q0[i+1]-q0[i]))**1.6 if i<len(steps) else 0.)(int(np.searchsorted(q0,v,'right')-1) if v<1 else len(steps));bump=lambda a,v:(1. if b0 is None else b0(a,v))*(1+sw(v))
    Cn=cat(np.asarray(C,float),t);T=nz(np.gradient(Cn,axis=0));lo,hi=arc or (-np.pi,np.pi);th=np.linspace(lo,hi,nu+1);PJ={k:v[2] for k,v in views.items() if isinstance(v[2],dict)};Bd={k:band(v[2] if k not in PJ else [(0,0,1),(0,1,1)],tv,px) for k,v in views.items()}
    if snap:
        for k,(c,x,l,r) in Bd.items():
            A,n=views[k][:2]
            for i in range(nv):
                for a,sg in ((l,-1),(r,1)):e=A.edge(c[i],x[i]*sg,a[i]*snap[1],n);a[i]=np.clip(e,a[i]*snap[0],a[i]*snap[1])
    pr=lambda q:np.interp(tv,np.linspace(0,1,len(q)),q)
    fb=[Bd[k] for k in 'FB' if k in Bd];sd=Bd.get('S')
    wx=pr(wide) if wide is not None else ((fb[0][2]+fb[0][3])/2/px if fb else (sd[2]+sd[3])/2/px);wz=pr(deep) if deep is not None else ((sd[2]+sd[3])/2/px if sd else wx)
    if size:wx=wx*size;wz=wz*size
    P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);s,c=np.sin(th),np.cos(th);e=lambda v:np.sign(v)*np.abs(v)**sq
    for i in range(nv):
        f=nz(front-T[i]*(front@T[i]));r=nz(np.cross(f,T[i]));k=1. if bump is None else bump(th,tv[i]);o=np.outer(e(s)*wx[i]*k,r)+np.outer(e(c)*wz[i]*k,f);P[i]=Cn[i]+o;O[i]=np.outer(s,r)+np.outer(c,f)
    if arc is None:P[:,-1]=P[:,0]
    if jag:   # 끝 자락: 앞·뒤·옆 그림의 윤곽을 따라 길이가 들쭉날쭉
        ex=np.zeros(nu+1);sm=1e-6
        for k,(cc,x,l,r_) in Bd.items():
            A,n=views[k][:2];q=np.clip({'F':c,'B':-c,'S':np.abs(s)}[k],0,1)**2;u={'F':s,'B':-s,'S':c}[k]
            for j in range(nu+1):p=cc[-1]+x[-1]*u[j]*(r_[-1] if u[j]>0 else l[-1])*.94;dn=np.array([-x[-1][1],x[-1][0]]);bk=.6*jag*px;ex[j]+=q[j]*(A.edge(p-dn*bk,dn,bk+jag*px,n)-bk)/px
            sm=sm+q
        ex/=sm;ex=(np.roll(ex[:-1],1)*.25+ex[:-1]*.5+np.roll(ex[:-1],-1)*.25);ex=np.r_[ex,ex[0]];ex=ex*np.where(np.arange(nu+1)==nu,1,1);ex[-1]=ex[0] if arc is None else ex[-1];L=np.linalg.norm(Cn[-1]-Cn[-2])
        for i in range(nv):P[i]+=np.outer(ex*smooth(np.clip((tv[i]-.5)/.5,0,1)),T[-1])
    for e_,i0,i1 in ((cap[0],0,1),(cap[1],-1,-2)):
        if e_:P=np.concatenate([(P[:1]*.02+Cn[0]*.98-T[0]*e_)[:1],P]) if i0==0 else np.concatenate([P,(P[-1:]*.02+Cn[-1]*.98+T[-1]*e_)[:1]])
        if e_:O=np.concatenate([np.tile(-T[0],(1,nu+1,1)),O]) if i0==0 else np.concatenate([O,np.tile(T[-1],(1,nu+1,1))])
    n0=int(bool(cap[0]));n1=int(bool(cap[1]));ix=np.r_[[0]*n0,np.arange(nv),[nv-1]*n1].astype(int);sh=np.r_[[.15]*n0,np.ones(nv),[.15]*n1];L=[]
    for k,(cc,x,l,r_) in Bd.items():
        # 화면 오른쪽 = 앞그림에서는 몸의 왼쪽(+X), 뒷그림에서는 오른쪽(-X), 옆그림(오른쪽을 봄)에서는 앞(+Z)
        u={'F':s,'B':-s,'S':np.sin(np.radians(phi)-np.abs(th))}[k]*(views[k][3] if len(views[k])>3 else 1);w={'F':c,'B':-c,'S':np.cos(np.abs(th)-np.radians(phi))*(1. if not side else (th*side>0))}[k];G=np.zeros((len(ix),nu+1,2))
        for q,i in enumerate(ix):v=u*sh[q]*.95;G[q]=cc[i]+np.outer(np.where(v>0,v*r_[i],v*l[i]),x[i])
        if k in PJ:   # 그대로 비추기: {'at':(원화 x,y),'p':(가로 자리,높이),'k':(가로,세로 화소/m)}
            j=PJ[k];kx,ky=j.get('k',(px,px));h=P[...,2] if k=='S' else P[...,0]*(-1 if k=='B' else 1);p0=j['p'][0]*(-1 if k=='B' else 1);G=np.stack([j['at'][0]+(h-p0)*kx*(views[k][3] if len(views[k])>3 else 1),j['at'][1]-(P[...,1]-j['p'][1])*ky],-1)
        L.append((views[k][0],views[k][1],G,np.tile(np.clip(w,0,1)[None],(len(ix),1))))
    if 'F' in Bd and 'B' not in Bd:   # 뒷그림이 없으면 앞그림을 뒤에도 쓴다(어두운 가장자리가 늘어나지 않게)
        q=next(l for l,k in zip(L,Bd) if k=='F');L.append((q[0],q[1],q[2],np.tile(np.clip(-c,0,1)[None],(len(ix),1))))
    if len(L)==1:L=[(L[0][0],L[0][1],L[0][2],np.ones_like(L[0][3]))]
    Wl=W if callable(W) and W.__code__.co_argcount==3 else (lambda p,i,j:W(tv[int(np.clip(i-n0,0,nv-1))])) if callable(W) else W
    return M.add(P,Wl,art(L,g,ao,top,pw,fn,tint),O,arc is None,dens,tag)
def quad(M,G,P,W,A,name,out,g=1.,ao=.4,top=.35,thick=.0,tag='quad',dens=1.3,back=None,gb=.8,fn=None,tint=(1,1,1)):
    """펼친 면: G(nv,nu,2) 원화 화소, P(nv,nu,3) 자리. thick>0 이면 뒷면도 만들어 두께를 준다. back=(그림,층,G) 뒷면 그림"""
    G=np.asarray(G,float);P=np.asarray(P,float);k=np.ones(G.shape[:2]);o=np.broadcast_to(np.asarray(out,float),P.shape)
    i=M.add(P,W,art([(A,name,G,k)],g,ao,top,fn=fn,tint=tint),o,False,dens,tag)
    if thick:
        n=M.parts[i]['N'];e=np.ones(G.shape[:2]);b=back or (A,name,G);M.add(P-n*thick,W,art([(b[0],b[1],np.asarray(b[2],float),k)],g*gb,ao,top,fn=fn,tint=tint),-o,False,dens*(.9 if back else .5),tag)
    return i
def comb(A,name,root,tip,nu,nv,far=30,back=30,ease=1.):
    """뿌리 줄(root)에서 끝 줄(tip)로 가는 세로 줄들을 원화 윤곽까지 늘리거나 줄인다 → G(nv,nu,2). 해진 천 끝·깃 끝"""
    u=np.linspace(0,1,nu);c=lambda q:cat(np.asarray(q,float),u*(len(q)-1));R,T=c(root),c(tip);G=np.zeros((nv,nu,2));v=np.linspace(0,1,nv)**ease
    for j in range(nu):
        d=T[j]-R[j];L=np.linalg.norm(d);d=d/L;e=A.edge(T[j]-d*min(back,L*.8),d,min(back,L*.8)+far,name)-min(back,L*.8);G[:,j]=R[j]+np.outer(v*(L+e),d)
    return G

def rows(A,name,ys,nu,xc=None,lim=None):
    """가로 줄마다 원화 윤곽의 왼끝~오른끝 → G(nv,nu,2). 날개처럼 옆으로 삐죽한 것"""
    ok=A.lay[name][1];G=[]
    for y in ys:
        v=np.where(ok[int(round(y))])[0];v=v if len(v) else np.array([G[-1][0][0],G[-1][-1][0]] if G else [A.h/2]*2);a,b=v[0],v[-1];G.append([(a+(b-a)*u,y) for u in np.linspace(0,1,nu)])
    return np.array(G,float)

def disc(M,c,n,up,R,prof,W,A,name,cen,rad,g=1.,nu=26,tag='disc',dens=1.5,ao=.25,back=.012,tint=(1,1,1)):
    """둥근 방패·판·고리 장식. prof=[(반지름 비, 높이 m)…] 가운데→테. 원화의 타원(cen, rad=(가로,세로))을 그대로 폄. back = 뒷면까지의 두께(0 이면 없음)"""
    c,n=np.asarray(c,float),nz(np.asarray(n,float));r=nz(np.cross(np.asarray(up,float),n));u=np.cross(n,r);th=np.linspace(-np.pi,np.pi,nu+1);s,k=np.sin(th),np.cos(th);R=R if np.ndim(R) else (R,R);cen=np.asarray(cen,float)
    d=np.outer(s*R[0],r)+np.outer(k*R[1],u);P=np.array([c+d*q+n*h for q,h in prof]);G=np.array([cen+np.c_[s*rad[0]*q*.96,-k*rad[1]*q*.96] for q,h in prof]);O=np.array([n+nz(d)*(.9 if q>.97 else .15*q) for q,h in prof])
    L=[(A,name,G,np.ones(G.shape[:2]))];M.add(P,W,art(L,g,ao,.3,tint=tint),O,True,dens,tag)
    if back:
        q=prof[-1];P=np.array([c+d*q[0]+n*q[1],c+d*q[0]*.99+n*(q[1]-back),c+d*q[0]*.5+n*(q[1]-back*.6),c+d*.02+n*(q[1]-back*.6)]);G=np.array([cen+np.c_[s*rad[0]*v,-k*rad[1]*v]*.95 for v in (1,.97,.5,.02)]);M.add(P,W,art([(A,name,G,np.ones(G.shape[:2]))],g*.45,ao,.3,tint=tint),np.array([nz(d),-n+nz(d)*.3,-n+0*d,-n+0*d]),True,dens*.6,tag)

def inner(M,gap=.010,gain=.28,tag='clothin',dens=.35,skip=0,tint=(1,1,1)):
    """방금 지은 천의 안쪽 어두운 겉면(뒤집은 사본). 무게는 겉과 똑같이"""
    p=M.parts[-1];P=p['P'][skip:];N=p['N'][skip:];return M.add(P-N*gap,p['W'][skip:],Paint('leg1',gain=gain,ao=.4,tint=tint),-N,p['wrap'],dens,tag)

def box(M,c,U,V,N,W,tex,g=1.,tag='box',dens=1.4,nu=4,nv=4,taper=1.,ao=.2):
    """상자. U·V·N = 가로·세로·앞 반 벡터(m). tex = {'F':(그림,층,[왼위,오위,오아래,왼아래][,밝기]),'B','R','L','T','D'}: 밖에서 그 면을 본 그림. R 은 +U 쪽, taper = 아랫변/윗변 폭 비"""
    c,U,V,N=[np.asarray(q,float) for q in (c,U,V,N)];fc={'F':(N,U,V),'B':(-N,-U,V),'R':(U,-N,V),'L':(-U,N,V),'T':(V,U,-N),'D':(-V,U,N)}
    for k,t in tex.items():
        n,u,v=fc[k];q=np.asarray(t[2],float);P=np.zeros((nv,nu,3));G=np.zeros((nv,nu,2));s=np.linspace(0,1,nu);w=np.linspace(0,1,nv)
        for i in range(nv):
            for j in range(nu):
                p=n+u*(2*s[j]-1)+v*(1-2*w[i]);h=(1-(p@V)/(V@V))/2;f=1+(taper-1)*h;P[i,j]=c+V*((p@V)/(V@V))+(p-V*((p@V)/(V@V)))*f;G[i,j]=(q[0]*(1-s[j])+q[1]*s[j])*(1-w[i])+(q[3]*(1-s[j])+q[2]*s[j])*w[i]
        M.add(P,W,art([(t[0],t[1],G,np.ones((nv,nu)))],g*(t[3] if len(t)>3 else 1.),ao,.3),np.broadcast_to(nz(n),P.shape),False,dens,tag)

def decal(M,i,a,v,A,name,G,lift=.004,g=1.,shape=None,nu=9,nv=4,tag='decal',dens=2.,W=None):
    """조각 i(둘레 격자)의 겉면에 딱 붙는 무늬: a=(각 시작, 끝), v=(위, 아래) 비율(0~1), G=(nv0,nu0,2) 원화 화소 격자. 눈·입·문양을 또렷하게. shape(u)→(가운데 v 이동, 높이 배)"""
    p=M.parts[i];P,N=p['P'],p['N'];h,w=P.shape[:2];us=np.linspace(-1,1,nu);vs=np.linspace(-1,1,nv);G=np.asarray(G,float);Q=np.zeros((nv,nu,3));O=np.zeros_like(Q);g2=np.zeros((nv,nu,2));Wl=[]
    at=lambda X,y,x:(lambda y0,x0,fy,fx:(X[y0,x0]*(1-fx)+X[y0,x0+1]*fx)*(1-fy)+(X[y0+1,x0]*(1-fx)+X[y0+1,x0+1]*fx)*fy)(min(int(y),X.shape[0]-2),min(int(x),X.shape[1]-2),y-min(int(y),X.shape[0]-2),x-min(int(x),X.shape[1]-2))
    for r in range(nv):
        q=[]
        for c in range(nu):
            dv,k=shape(us[c]) if shape else (0,1);y=((v[0]+v[1])/2+dv+vs[r]*(v[1]-v[0])/2*k)*(h-1);x=((a[0]+a[1])/2+us[c]*(a[1]-a[0])/2+np.pi)/(2*np.pi)*(w-1);n=nz(at(N,y,x));Q[r,c]=at(P,y,x)+n*lift;O[r,c]=n;g2[r,c]=at(G,(vs[r]+1)/2*(G.shape[0]-1),(us[c]+1)/2*(G.shape[1]-1));q.append(p['W'][int(round(y))][int(round(x))] if W is None else W)
        Wl.append(q)
    return M.add(Q,Wl,art([(A,name,g2,np.ones((nv,nu)))],g,.0,.1),O,False,dens,tag)

def plate(M,A,name,Q,W,k=200.,o=(256,487),back=None,thick=.03,nu=5,nv=5,ridge=.02,g=1.,gb=.9,edge=.30,tag='plate',dens=1.6,ao=.35):
    """유리·돌 조각판: 네 꼭짓점 [(원화 x, 원화 y, z m)…] (왼위, 오위, 오아래, 왼아래)를 그림에 보이는 자리 그대로 세운다. o = 원화에서 몸 가운데와 땅, back=(그림,층,(x,y)→(x,y)) 뒷면 그림. 옆면은 어둡게 막는다"""
    Q=np.asarray(Q,float);u=np.linspace(0,1,nu)[None,:,None];v=np.linspace(0,1,nv)[:,None,None];q=(Q[0]*(1-u)+Q[1]*u)*(1-v)+(Q[3]*(1-u)+Q[2]*u)*v;P=np.stack([(q[...,0]-o[0])/k,(o[1]-q[...,1])/k,q[...,2]],-1);n=nz(np.cross(P[-1,0]-P[0,-1],P[-1,-1]-P[0,0]));n=n if n[2]>0 else -n
    c=Q[:,:2].mean(0);G=c+(q[...,:2]-c)*.965;b=(1-np.abs(2*u[...,0]-1)**1.5)*(1-np.abs(2*v[...,0]-1)**1.5);F_=P+n*(b[...,None]*ridge+thick/2);B_=P-n*(b[...,None]*ridge*.6+thick/2);one=np.ones(G.shape[:2]);W=[[W(F_[i,j],i,j) for j in range(nu)] for i in range(nv)] if callable(W) else W
    M.add(F_,W,art([(A,name,G,one)],g,ao,.35),np.broadcast_to(n,P.shape),False,dens,tag);bb=back or (A,name,lambda a:a);cb=np.asarray(bb[2](c));Gb=cb+(np.stack([bb[2](p) for p in q[...,:2].reshape(-1,2)]).reshape(nv,nu,2)-cb)*.93
    M.add(B_,W,art([(bb[0],bb[1],Gb,one)],g*gb,ao,.35),np.broadcast_to(-n,P.shape),False,dens*.8,tag)
    rim=[(0,j) for j in range(nu)]+[(i,nu-1) for i in range(1,nv)]+[(nv-1,j) for j in range(nu-2,-1,-1)]+[(i,0) for i in range(nv-2,-1,-1)];a=np.array([F_[r] for r in rim]);d=np.array([B_[r] for r in rim]);m=P.mean((0,1));gg=np.array([G[r] for r in rim])
    Wl=W if isinstance(W,dict) else [[W[i][j] for i,j in rim]]*2
    M.add(np.stack([a,d]),Wl,art([(A,name,np.stack([gg,gg]),np.ones((2,len(rim))))],g*edge*2.4,.2,.3),np.stack([a-m-n*((a-m)@n)[:,None]]*2),False,dens*.5,tag);return n

def shell(M,C,wide,deep,W,maps,front=Z,nu=24,nv=14,sq=1.,bump=None,cap=(0,0),g=1.,ao=.5,top=.35,pw=4.,tag='shell',dens=1.4,fn=None,arc=None,tint=(1,1,1),drop=None):
    """옆그림만 있는 몸: 가운데 줄 C 를 따라 두른 겉면에 마음대로 비춘다. maps = [(그림, 층, (P,N,t,a)→(원화 x, y), (P,N,t,a)→무게)…].
    P·N 은 (…,3) 자리와 바깥 방향, t = 줄을 따라 0~1, a = 둘레 각(0 = front 쪽). drop(P,t,a)→P 로 마지막에 모양을 고친다"""
    tv=np.linspace(0,1,nv);Cn=cat(np.asarray(C,float),tv*(len(C)-1));T=nz(np.gradient(Cn,axis=0));lo,hi=arc or (-np.pi,np.pi);th=np.linspace(lo,hi,nu+1);pr=lambda q:np.interp(tv,np.linspace(0,1,len(q)),q);wx,wz=pr(wide),pr(deep);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P);s,c=np.sin(th),np.cos(th);e=lambda v:np.sign(v)*np.abs(v)**sq
    for i in range(nv):
        f=nz(front-T[i]*(front@T[i]));r=nz(np.cross(f,T[i]));k=1. if bump is None else bump(th,tv[i]);P[i]=Cn[i]+np.outer(e(s)*wx[i]*k,r)+np.outer(e(c)*wz[i]*k,f);O[i]=np.outer(s/max(wx[i],.02),r)+np.outer(c/max(wz[i],.02),f)
    O=nz(O)
    if arc is None:P[:,-1]=P[:,0]
    if cap[0]:P=np.concatenate([(P[:1]*.02+Cn[0]*.98-T[0]*cap[0]),P]);O=np.concatenate([np.tile(-T[0],(1,nu+1,1)),O]);tv=np.r_[0,tv]
    if cap[1]:P=np.concatenate([P,(P[-1:]*.02+Cn[-1]*.98+T[-1]*cap[1])]);O=np.concatenate([O,np.tile(T[-1],(1,nu+1,1))]);tv=np.r_[tv,1]
    t=np.tile(tv[:,None],(1,nu+1));a=np.tile(th[None],(len(tv),1))
    if drop:P=drop(P,t,a)
    L=[(A,n,np.stack(np.broadcast_arrays(*G(P,O,t,a)),-1).astype(float),np.broadcast_to(np.clip(K(P,O,t,a),0,1),t.shape).copy()) for A,n,G,K in maps]
    return M.add(P,(lambda p,i,j:W(tv[i])) if callable(W) and W.__code__.co_argcount==1 else W,art(L,g,ao,top,pw,fn,tint),O,arc is None,dens,tag)

def leaf(M,b,d,out,L,w,W,A,name,st,g=1.,droop=.25,curl=.12,thick=.010,nv=5,tag='leaf',dens=1.5,gb=.55,shape=(.40,.95,1.,.62,.05)):
    """잎 한 장: b = 밑동, d = 뻗는 쪽, out = 겉면 쪽, st = 원화의 잎 (밑동, 끝, 반폭). 끝으로 갈수록 아래로 처진다"""
    d=nz(np.asarray(d,float));out=nz(np.asarray(out,float));r=nz(np.cross(d,out));u=np.linspace(0,1,nv);P=np.zeros((nv,3,3));G=np.zeros((nv,3,2));p0,p1,hw=np.array(st[0],float),np.array(st[1],float),st[2];q=nz(np.append(p1-p0,0))[:2];n=np.array([-q[1],q[0]]);h=np.interp(u,np.linspace(0,1,len(shape)),shape)
    for i,v in enumerate(u):
        c=np.asarray(b,float)+d*L*v+Y*(-droop*L*v*v)+out*(math.sin(v*2.6)*L*curl);m=p0+(p1-p0)*v*.98
        for j,x in enumerate((-1,0,1)):P[i,j]=c+r*x*w*h[i]-out*(abs(x)*w*h[i]*.45);G[i,j]=m+n*x*hw*(.35+.6*h[i])
    return quad(M,G,P,W,A,name,out,g=g,ao=.55,thick=thick,tag=tag,dens=dens,gb=gb)
