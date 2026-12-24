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
def limb(M,C,views,W,front=Z,nu=16,nv=12,px=200.,g=1.,ao=.5,top=.35,tag='limb',dens=1.3,arc=None,bulge=1.,size=None,wide=None,deep=None,cap=(0,0),jag=None,fn=None,pw=5.,bump=None,tint=(1,1,1),sq=1.,snap=None,side=0,steps=(),amp=.14):
    """둘레를 두르는 몸통·팔·다리·투구. C = 3D 가운데 줄 조종점, views = {'F':(그림,층,띠),'S':…,'B':…}
    앞뒤 띠의 폭이 가로 굵기, 옆 띠의 폭이 앞뒤 굵기. side = -1/1 이면 그 쪽만 옆그림, 0 이면 양쪽(왼쪽은 거울).
    front 는 부위 앞쪽(각 0). wide/deep 은 폭 대신 쓸 반폭(m) 목록. snap=(안,밖) 이면 원화 윤곽에 맞춰 폭을 그 배수 안에서 고친다. jag = 끝 줄을 원화 윤곽까지 늘리는 최대 길이(m).
    C 와 띠는 모두 몸쪽(위) → 끝(아래) 순서. steps=[자리…] 는 갑옷 판이 겹치는 단(그 자리에서 amp 만큼 벌어졌다 다시 좁아짐). views 의 네 번째 값 -1 = 그 띠를 좌우로 뒤집음"""
    tv=np.linspace(0,1,nv)
    for q in steps:tv=np.r_[tv[np.abs(tv-q)>.35/nv],q-.004,q+.004]
    tv=np.sort(tv);nv=len(tv);t=tv*(len(C)-1)
    if steps:
        q0=np.r_[0,sorted(steps),1];b0=bump;sw=lambda v:(lambda i:amp*((v-q0[i])/(q0[i+1]-q0[i]))**1.6 if i<len(steps) else 0.)(int(np.searchsorted(q0,v,'right')-1) if v<1 else len(steps));bump=lambda a,v:(1. if b0 is None else b0(a,v))*(1+sw(v))
    Cn=cat(np.asarray(C,float),t);T=nz(np.gradient(Cn,axis=0));lo,hi=arc or (-np.pi,np.pi);th=np.linspace(lo,hi,nu+1);Bd={k:band(v[2],tv,px) for k,v in views.items()}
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
        u={'F':s,'B':-s,'S':c}[k]*(views[k][3] if len(views[k])>3 else 1);w={'F':c,'B':-c,'S':np.abs(s) if not side else s*side}[k];G=np.zeros((len(ix),nu+1,2))
        for q,i in enumerate(ix):v=u*sh[q]*.95;G[q]=cc[i]+np.outer(np.where(v>0,v*r_[i],v*l[i]),x[i])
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

def leaf(M,A,name,p0,p1,hw,P0,d,n,L,wd,W,curl=0.,camber=.18,prof=(.42,.86,1.,.70,.05),g=1.,ao=.45,thick=.008,tag='leaf',dens=1.4,nu=5,tw=0.,fn=None,tint=(1,1,1)):
    """잎·비늘·깃 한 장: 원화의 띠(p0→p1, 반폭 hw)를 P0 에서 d 쪽으로 길이 L, 반폭 wd 로 편다. n 바깥쪽, curl 끝이 바깥(+)·안(-)으로 휘는 정도, tw 끝 비틀림(도)"""
    p0,p1=np.asarray(p0,float),np.asarray(p1,float);e=p1-p0;x=np.array([-e[1],e[0]])/np.linalg.norm(e);nv=len(prof)+2;t=np.linspace(0,1,nv);w=np.interp(t,np.linspace(0,1,len(prof)),prof);d=nz(np.asarray(d,float));n=np.asarray(n,float);n=nz(n-d*(n@d));s=nz(np.cross(n,d));u=np.linspace(-1,1,nu);P=np.zeros((nv,nu,3));G=np.zeros((nv,nu,2))
    for i in range(nv):
        a=math.radians(tw)*t[i];si=s*math.cos(a)+n*math.sin(a);ni=n*math.cos(a)-s*math.sin(a);c=np.asarray(P0,float)+d*(L*(t[i]-.22*curl*abs(curl)*t[i]**3))+n*(curl*L*t[i]**2)
        for j in range(nu):P[i,j]=c+si*(wd*w[i]*u[j])+ni*(camber*wd*w[i]*(1-u[j]**2));G[i,j]=p0+e*t[i]*.97-x*(hw*max(w[i],.12)*u[j]*.92)
    return quad(M,G,P,W,A,name,n,g=g,ao=ao,thick=thick,tag=tag,dens=dens,fn=fn,tint=tint)
