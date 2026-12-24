"""R2001 — 2부 일반 몹 모델 공방. 2D 원화에서 바로 떠서 짓는다.
 · Art    : 원화 한 칸 + 카메라(돌기 az, 눈높이 el). 화소 ↔ 몸 좌표(앞 +Z, 위 +Y, 왼쪽 +X)를 오간다.
 · Model  : 고리 몸(grid)과 윤곽 조각(cut). 모두 면으로만 된 조각이라 투명 칸이 없다.
 · 물감   : 면이 바라보는 쪽의 원화를 비춰 칠한다(왼쪽은 거울). 원화가 못 본 자리는 가까운 결을 번지게 한다."""
import os,sys,math,json,struct,io
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))
sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
from scipy.spatial import Delaunay
from kit import nz,smooth,cat,Rig,weights4
from mo import E,Rx,Ry,Rz,m2q,q2m,ik2,frame,track,spring,fromto,slerp
ASSETS=ROOT+'/r96/runtime-text/assets/'
V=lambda *a:np.array(a,float)
X,Y,Z=V(1,0,0),V(0,1,0),V(0,0,1);D2=math.pi/180;TAU=2*math.pi
def mix(*a):
    o={}
    for w,q in a:
        for b,v in q.items():
            if w*v>1e-3:o[b]=o.get(b,0)+w*v
    return o
def ramp(x,pts):
    """x 자리에 따라 뼈를 이어 섞는다. pts [(x,뼈 이름 또는 무게 dict)]"""
    d=lambda p:p if isinstance(p,dict) else {p:1.}
    if x<=pts[0][0]:return d(pts[0][1])
    for (a,p),(b,q) in zip(pts,pts[1:]):
        if x<=b:t=float(smooth((x-a)/(b-a)));return mix((1-t,d(p)),(t,d(q)))
    return d(pts[-1][1])
class Art:
    def __init__(s,path,k=0,az=90.,el=12.,ppm=200.,cx=256.,gy=450.,K=3,org=(0,0,0),flip=False,sharp=.45):
        im=Image.open(path if os.path.isabs(path) else ASSETS+path).convert('RGBA');c=im.height;a=np.asarray(im.crop((k*c,0,k*c+c,c))).copy()
        if flip:a=a[:,::-1].copy()
        s.al=a[...,3];s.rgb=a[...,:3].astype(np.float32);s.n=c;s.az,s.el,s.ppm,s.cx,s.gy,s.K,s.sharp=az,el,ppm,cx,gy,K,sharp;s.org=np.array(org,float)
        t,b=az*D2,el*D2;h=V(-math.sin(t),0,math.cos(t));s.r=V(math.cos(t),0,math.sin(t));s.u=Y*math.cos(b)-h*math.sin(b);s.w=h*math.cos(b)+Y*math.sin(b);s.L={};s.layer('all')
    def poly(s,P):m=np.zeros(s.al.shape,np.uint8);cv2.fillPoly(m,[np.round(np.asarray(P,float)*16).astype(np.int32)],255,shift=4);return m>0
    def mask(s,keep=None,cut=(),lo=128):
        m=s.al>=lo
        if keep is not None:
            k=np.zeros_like(m)
            for q in (keep if isinstance(keep[0][0],(list,tuple,np.ndarray)) else [keep]):k|=s.poly(q)
            m=m&k
        for q in cut:m=m&~s.poly(q)
        return m
    def layer(s,name,keep=None,cut=(),soft=10,erode=1,far=None,fn=None):
        """부위 그림: 쓸 자리만 남기고 나머지는 가장 가까운 결로 번지게 해 둔다(가려졌던 자리·바깥 번짐). far=(dx,dy): 넓은 빈자리는 그만큼 떨어진 진짜 무늬를 옮겨 메운다"""
        m=s.mask(keep,cut,205).astype(np.uint8)
        if erode:m=cv2.erode(m,np.ones((3,3),np.uint8),iterations=erode)
        ok=m>0;i=edt(~ok,return_distances=False,return_indices=True);d=edt(~ok);c=s.rgb[i[0],i[1]];w=np.clip((d-2)/soft,0,.85)[...,None];c=c*(1-w)+cv2.GaussianBlur(c,(0,0),3.)*w
        if far:
            yy,xx=np.indices(ok.shape);y1=np.clip(yy+far[1],0,s.n-1);x1=np.clip(xx+far[0],0,s.n-1);k=cv2.GaussianBlur((ok[y1,x1]&(d>2)).astype(np.float32),(0,0),2.)[...,None]*np.clip((d-1)/6,0,1)[...,None];c=c*(1-k)+c[y1,x1]*k
        if fn:c=fn(c)
        b=cv2.resize(c.astype(np.float32),None,fx=s.K,fy=s.K,interpolation=cv2.INTER_LANCZOS4);b=np.clip(b+(b-cv2.GaussianBlur(b,(0,0),2.2))*s.sharp,0,255).astype(np.uint8);s.L[name]=b;y,x=np.where(ok);s.L[name+'#']=(np.percentile(x,1),np.percentile(x,99),np.percentile(y,1),np.percentile(y,99));return s
    def px(s,P,mir=False):
        """몸 좌표 → 원화 화소"""
        P=np.asarray(P,float);P=P*V(-1,1,1) if mir else P;Q=P-s.org;return s.cx+(Q@s.r)*s.ppm,s.gy-(Q@s.u)*s.ppm
    def pt(s,x,y,d=0.):
        """원화 화소 + 카메라 쪽 깊이 → 몸 좌표"""
        x=np.asarray(x,float);y=np.asarray(y,float);return s.org+((x-s.cx)/s.ppm)[...,None]*s.r+((s.gy-y)/s.ppm)[...,None]*s.u+np.asarray(d,float)[...,None]*s.w
    def side(s,x,y,xx=0.):
        """옆 원화의 화소가 가리키는, 가로 자리가 xx 인 몸 좌표(z,y 를 푼다)"""
        a=(x-s.cx)/s.ppm;b=(s.gy-y)/s.ppm;c=np.asarray(xx,float)
        # a = X r0 + Z r2, b = X u0 + Y u1 + Z u2
        z=(a-c*s.r[0])/s.r[2];yy=(b-c*s.u[0]-z*s.u[2])/s.u[1];return s.org+np.stack(np.broadcast_arrays(c,yy,z),-1)
    def samp(s,name,x,y):return cv2.remap(s.L[name],((np.asarray(x)+.5)*s.K-.5).astype(np.float32),((np.asarray(y)+.5)*s.K-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    def spans(s,m,axis=0,open_=0):
        """행(axis 0: y 마다 좌우, 1: x 마다 위아래) 끝 자리"""
        m=m.astype(np.uint8)
        if open_:m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*open_+1,)*2))
        m=m if axis==0 else m.T;on=m.any(1);lo=np.where(on,m.argmax(1),-1);hi=np.where(on,m.shape[1]-m[:,::-1].argmax(1),-1);return on,lo,hi
# ---------- 물감 ----------
class Look:
    """views: [(Art, 층 이름, 'S'(좌우 거울)|'R'(오른쪽만)|'1'(그대로), 몫)]. pw 클수록 방향이 딱 갈린다. fit: 투영 상자를 원화 부위 상자에 맞춤"""
    def __init__(s,views,pw=4.,fit=(),gain=1.,tint=(1,1,1),fn=None,light=.18,floor=2e-3):s.__dict__.update(locals());s.views=views
    def bake(s,P,N,part):
        s_=0.;c=np.zeros(P.shape)
        for i,(a,nm,sd,bias) in enumerate(s.views):
            T=part.get('fit',{}).get(i)
            for mir in ((False,True) if sd=='S' else (False,)):
                n=N*V(-1,1,1) if mir else N
                k=np.clip(n@a.w,0,1)**s.pw+s.floor
                if sd=='S':k=k*np.clip(.5+(P[...,0]*(1 if mir else -1))/.03,0,1)
                x,y=a.px(P,mir)
                if T:x=x*T[0]+T[1];y=y*T[2]+T[3]
                k=(k*bias)[...,None];c=c+k*a.samp(nm,x,y);s_=s_+k
        c=c/np.maximum(s_,1e-9)*s.gain*np.array(s.tint,np.float32)
        if s.light:c=c*(1+s.light*np.clip(N@nz(V(-.25,.85,.45)),-.8,1)-s.light*.35)[...,None]
        return s.fn(c,P,N) if s.fn else c
def cr2(a,b):return a[:,0]*b[:,1]-a[:,1]*b[:,0]
def at2(m,A):return cv2.remap(m,A[:,0].astype(np.float32),A[:,1].astype(np.float32),cv2.INTER_LINEAR).ravel()
class Model:
    def __init__(s):s.parts=[]
    def grid(s,P,W,look,out=None,wrap=False,dens=1.,tag='',nb=0.,center=None,base=None):
        """P (nv,nu,3) 격자 면. out: 바깥 방향, 없으면 center 에서 바깥"""
        P=np.asarray(P,float);nv,nu=P.shape[:2]
        if out is None:out=P-(np.asarray(center,float) if center is not None else P.mean((0,1)))
        Wl=[W]*(nv*nu) if isinstance(W,dict) else [W(P[i,j],i/(nv-1),j/(nu-1)) for i in range(nv) for j in range(nu)] if callable(W) else [w for r in W for w in r]
        du=np.gradient(P,axis=1);dv=np.gradient(P,axis=0)
        if wrap:du[:,0]=du[:,-1]=(P[:,1]-P[:,-2])/2
        N=np.cross(du,dv);bad=np.linalg.norm(N,axis=2)<1e-12;out=np.broadcast_to(np.asarray(out,float),P.shape);flip=(N*out).sum()<0
        if flip:N=-N
        N=nz(np.where(bad[...,None],out,N))
        if nb:N=nz(N*(1-nb)+nz(out)*nb)
        BN=N
        if base is not None:   # 칠할 방향은 매끈한 몸 기준(울퉁불퉁한 면에서 원화가 뒤섞이지 않게)
            BN=nz(np.cross(np.gradient(base,axis=1),np.gradient(base,axis=0)));BN=-BN if (BN*out).sum()<0 else BN
        i=np.arange(nv*nu).reshape(nv,nu);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel();F=np.vstack([np.stack([a,b,c],1),np.stack([b,d,c],1)])
        if flip:F=F[:,[0,2,1]]
        hm=np.linalg.norm(np.diff(P,axis=0),axis=2).sum(0).mean();wm=np.linalg.norm(np.diff(P,axis=1),axis=2).sum(1);u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv))
        return s._put(dict(kind='grid',P=P.reshape(-1,3),N=N.reshape(-1,3),F=F,W=Wl,G=P if base is None else np.asarray(base,float),GN=BN,uv=np.stack([u,v],-1).reshape(-1,2),hm=hm,wm=max(wm.max()*.85,wm.mean()),look=look,dens=dens,tag=tag))
    def cut(s,art,mask,W,depth=None,thick=.03,step=7.,look=None,nm='all',dens=1.,tag='cut',mirror=False,bend=None,eps=.8,back=True,minarea=60,smoothk=1.2,share=None,gain=1.):
        """원화 윤곽 그대로 오린 조각. depth(x,y 화소) → 카메라 쪽 깊이(m), thick 가장 두꺼운 곳의 반 두께. 앞면과 뒷면이 같은 그림을 쓴다.
        mirror: 왼쪽(+X)에 거울 조각을 하나 더(그림은 같이 쓴다). bend(P): 몸 좌표 휘기"""
        q=2;m=cv2.resize(mask.astype(np.float32),None,fx=q,fy=q,interpolation=cv2.INTER_LINEAR);m=cv2.GaussianBlur(m,(0,0),smoothk)>.5;nl,lb,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8))
        for i in range(1,nl):
            if st[i,4]<minarea*q*q:m[lb==i]=False
        d=cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)/q;cs,_=cv2.findContours(m.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);C=[];Cn=[]
        for c in cs:
            c=cv2.approxPolyDP(c,eps*q,True)[:,0].astype(float)/q
            if len(c)<3:continue
            nx=np.roll(c,-1,0);L=np.linalg.norm(nx-c,axis=1);o=[]
            for a,b,l in zip(c,nx,L):k=max(1,int(math.ceil(l/(step*.75))));o+=[a+(b-a)*t/k for t in range(k)]
            o=np.array(o);t=nz(np.roll(o,-1,0)-np.roll(o,1,0));n=np.stack([t[:,1],-t[:,0]],1);C.append(o);Cn.append(n)
        if not C:return None
        n0=sum(len(c) for c in C);H,Wd=mask.shape;gx,gy=np.meshgrid(np.arange(0,Wd,step),np.arange(0,H,step*.87));gx=gx+(np.arange(gx.shape[0])%2)[:,None]*step/2;I=np.stack([gx.ravel(),gy.ravel()],1);dd=at2(d.astype(np.float32),I*q);I=I[dd>step*.62]
        A=np.vstack(C+[I]);cn=np.vstack(Cn+[np.zeros_like(I)]);T=Delaunay(A).simplices;cc=A[T].mean(1);on=at2(m.astype(np.float32),cc*q)>.5;mids=[(A[T[:,i]]+A[T[:,(i+1)%3]])/2 for i in range(3)]
        for mm in mids:on&=at2(cv2.dilate(m.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),mm*q)>.5
        T=T[on];ar=cr2(A[T[:,1]]-A[T[:,0]],A[T[:,2]]-A[T[:,0]]);T=T[np.abs(ar)>.05];ar=cr2(A[T[:,1]]-A[T[:,0]],A[T[:,2]]-A[T[:,0]]);T[ar<0]=T[ar<0][:,[0,2,1]]
        # 테 법선이 바깥(그림 밖)을 보게
        e=A[:n0]+cn[:n0]*1.5;inn=at2(d.astype(np.float32),e*q);e2=A[:n0]-cn[:n0]*1.5;inn2=at2(d.astype(np.float32),e2*q);cn[:n0][inn>inn2]*=-1
        da=at2(d.astype(np.float32),A*q);da[:n0]=0;Dm=max(6.,np.percentile(da,97) if len(I) else 6.);t=np.clip(da/Dm,0,1);h=thick*np.sqrt(np.clip(1-(1-t)**2,0,1))
        dp=np.zeros(len(A)) if depth is None else np.broadcast_to(np.asarray(depth(A[:,0],A[:,1]) if callable(depth) else depth,float),(len(A),)).copy()
        Pf=art.pt(A[:,0],A[:,1],dp+h);Pb=art.pt(A[:,0],A[:,1],dp-h);edge=nz(cn[:,:1]*art.r-cn[:,1:]*art.u)
        Nf=np.zeros_like(Pf);f=np.cross(Pf[T[:,1]]-Pf[T[:,0]],Pf[T[:,2]]-Pf[T[:,0]])
        sg=1. if (f@art.w).sum()>0 else -1.
        for i in range(3):np.add.at(Nf,T[:,i],f*sg)
        Nb=np.zeros_like(Pb);f=np.cross(Pb[T[:,1]]-Pb[T[:,0]],Pb[T[:,2]]-Pb[T[:,0]])
        for i in range(3):np.add.at(Nb,T[:,i],-f*sg)
        Nf=nz(Nf);Nb=nz(Nb);Nf[:n0]=nz(Nf[:n0]*.35+edge[:n0]);Nb[:n0]=nz(Nb[:n0]*.35+edge[:n0]);n=len(A);Ff=T if sg>0 else T[:,[0,2,1]];Fb=Ff[:,[0,2,1]]+n
        P=np.vstack([Pf,Pb]) if back else Pf;N=np.vstack([Nf,Nb]) if back else Nf;F=np.vstack([Ff,Fb]) if back else Ff;px=np.vstack([A,A]) if back else A
        if bend:P=bend(P)
        x0,y0=A.min(0)-.5;x1,y1=A.max(0)+.5;uv=(px-V(x0,y0))/V(x1-x0,y1-y0);Wf=(lambda p,q_:W) if isinstance(W,dict) else W
        def one(P,N,F,share):
            return s._put(dict(kind='cut',P=P,N=N,F=F,W=[Wf(p,a) for p,a in zip(P,px)],uv=uv,hm=(y1-y0)/art.ppm,wm=(x1-x0)/art.ppm,box=(x0,y0,x1,y1),art=art,nm=nm,look=look,dens=dens,tag=tag,share=share,gain=gain,px=px))
        i=one(P,N,F,share)
        if mirror:M=V(-1,1,1);one(P*M,N*M,F[:,[0,2,1]],i)
        return i
    def _put(s,p):s.parts.append(p);return len(s.parts)-1
    def mesh(s):
        o=0;F=[]
        for p in s.parts:p['o']=o;F.append(p['F']+o);o+=len(p['P'])
        return np.vstack([p['P'] for p in s.parts]),np.vstack([p['N'] for p in s.parts]),np.vstack(F)
    def tris(s):return sum(len(p['F']) for p in s.parts)
    def depth(s,art,ids=None,sz=None):
        """그 원화의 카메라로 본 몸 겉면 깊이(화소마다, 없는 곳은 nan)"""
        n=art.n;Z_=np.full((n,n),-9.,np.float32)
        for i,p in enumerate(s.parts):
            if ids is not None and i not in ids and p['tag'] not in ids:continue
            x,y=art.px(p['P']);d=(p['P']-art.org)@art.w
            for f in p['F']:
                a=np.stack([x[f],y[f]],1);x0,y0=np.floor(a.min(0)).astype(int);x1,y1=np.ceil(a.max(0)).astype(int);x0=max(0,x0);y0=max(0,y0);x1=min(n-1,x1);y1=min(n-1,y1)
                if x1<x0 or y1<y0:continue
                det=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
                if abs(det)<1e-9:continue
                yy,xx=np.mgrid[y0:y1+1,x0:x1+1];l0=((a[1,1]-a[2,1])*(xx-a[2,0])+(a[2,0]-a[1,0])*(yy-a[2,1]))/det;l1=((a[2,1]-a[0,1])*(xx-a[2,0])+(a[0,0]-a[2,0])*(yy-a[2,1]))/det;l2=1-l0-l1;ok=(l0>=-.01)&(l1>=-.01)&(l2>=-.01);v=l0*d[f[0]]+l1*d[f[1]]+l2*d[f[2]];q=Z_[y0:y1+1,x0:x1+1];q[ok&(v>q)]=v[ok&(v>q)]
        Z_[Z_<-8]=np.nan;return Z_
def fringe(M,art,W,hull,mirror=False,ero=24,sweep=.5,sink=.035,lift=.012,thick=.02,step=8.,keep=None,cut=(),lo=140,tag='fringe',blur=5.,**k):
    """해진 가장자리: 원화 윤곽의 바깥 띠를 그대로 오려 몸 겉면에 얹는다. 안쪽 끝은 몸 속으로 잠기고(이음매가 안 보임), 몸 밖으로 나간 자락은 sweep 만큼 카메라 반대쪽으로 눕는다"""
    Z_=M.depth(art,ids=hull);on=~np.isnan(Z_);ins=edt(on);out=edt(~on);D=fill_nan(Z_,blur);m=art.mask(keep,cut,lo)&~(ins>ero)
    def dep(x,y):
        g=lambda a:at2(a.astype(np.float32),np.stack([x,y],1));t=g(ins);o=g(out)/art.ppm;return g(D)+lift-(sink+lift)*smooth((t-ero*.35)/(ero*.6))-sweep*o
    return M.cut(art,m,W,depth=dep,thick=thick,step=step,mirror=mirror,tag=tag,**k)
def relief(P,look,amp,out=None,blur=5,wrap=True,size=(220,330)):
    """격자 몸을 원화 밝기만큼 솟게 한다(어두운 골은 꺼지고 밝은 결은 솟음)"""
    nv,nu=P.shape[:2];du=np.gradient(P,axis=1);dv=np.gradient(P,axis=0);N=nz(np.cross(du,dv));out=P-P.mean((0,1)) if out is None else out
    if (N*out).sum()<0:N=-N
    H,W=size;c=look.bake(texmap(P,H,W),nz(texmap(N,H,W)),{});l=c@np.array([.3,.59,.11]);l=cv2.GaussianBlur(l.astype(np.float32),(0,0),blur);w=cv2.GaussianBlur(l,(0,0),blur*7);r=np.clip((l-w)/(w.mean()*.5+1e-6),-1,1);h=cv2.remap(r,np.tile(np.linspace(0,W-1,nu,dtype=np.float32)[None],(nv,1)),np.tile(np.linspace(0,H-1,nv,dtype=np.float32)[:,None],(1,nu)),cv2.INTER_LINEAR)
    if wrap:h[:,-1]=h[:,0]
    f=np.minimum(1,np.minimum(np.arange(nv)/2,(nv-1-np.arange(nv))/2))[:,None];return P+N*(h*f*amp)[...,None]
def fill_nan(Z_,blur=3.):
    bad=np.isnan(Z_);i=edt(bad,return_distances=False,return_indices=True);z=Z_[i[0],i[1]];return cv2.GaussianBlur(z,(0,0),blur) if blur else z
def fit_boxes(M,ids):
    """묶음 전체의 투영 상자를 각 원화 층의 상자에 맞춘다"""
    ps=[M.parts[i] for i in ids];lk=ps[0]['look'];Q=np.vstack([p['P'] for p in ps]);T={}
    for i,(a,nm,sd,b) in enumerate(lk.views):
        if i not in lk.fit:continue
        B=a.L[nm+'#'];x,y=a.px(Q);t=[]
        for c,(lo,hi) in ((x,B[:2]),(y,B[2:])):m,M_=np.percentile(c,1),np.percentile(c,99);k=(hi-lo)/max(M_-m,1e-4);t+=[k,lo-k*m]
        T[i]=t
    for p in ps:p['fit']=T
def texmap(G,H,W):
    nv,nu=G.shape[:2];yy=((np.arange(H)+.5)/H*(nv-1)).astype(np.float32);xx=((np.arange(W)+.5)/W*(nu-1)).astype(np.float32);return cv2.remap(G.astype(np.float32),np.tile(xx[None],(H,1)),np.tile(yy[:,None],(1,W)),cv2.INTER_LINEAR)
def atlas(M,size=(1024,1024),pad=3,maxd=420.):
    W,H=size;own=[i for i,p in enumerate(M.parts) if p.get('share') is None]
    def layout(D):
        it=sorted(((max(6,int(round(M.parts[i]['hm']*D*M.parts[i]['dens']))),max(6,int(round(M.parts[i]['wm']*D*M.parts[i]['dens']))),i) for i in own),key=lambda t:-t[0]);x=y=sh=0;box={}
        for h,w,i in it:
            if h>H-2*pad or w>W-2*pad:return None
            if x+w+2*pad>W:x=0;y+=sh;sh=0
            if y+h+2*pad>H:return None
            box[i]=(x+pad,y+pad,w,h);x+=w+2*pad;sh=max(sh,h+2*pad)
        return box
    lo,hi=30.,maxd
    for _ in range(18):
        m=(lo+hi)/2
        if layout(m):lo=m
        else:hi=m
    box=layout(lo);im=np.zeros((H,W,3),np.uint8)
    for i in own:
        p=M.parts[i];x,y,w,h=box[i]
        if p['kind']=='grid':P=texmap(p['G'],h,w);N=nz(texmap(p['GN'],h,w));c=p['look'].bake(P,N,p)
        else:
            x0,y0,x1,y1=p['box'];gx,gy=np.meshgrid(x0+(np.arange(w)+.5)/w*(x1-x0),y0+(np.arange(h)+.5)/h*(y1-y0));sc=(x1-x0)/w
            c=p['art'].samp(p['nm'],gx,gy)*p['gain']
            if sc>1.3:c=cv2.GaussianBlur(c,(0,0),(sc-1)*.5)
        c=np.clip(c,0,255).astype(np.uint8);im[y-pad:y+h+pad,x-pad:x+w+pad]=np.pad(c,((pad,pad),(pad,pad),(0,0)),mode='edge')
    for i,p in enumerate(M.parts):
        x,y,w,h=box[i if p.get('share') is None else p['share']];e=.4;p['UV']=np.stack([(x+e+p['uv'][:,0]*(w-2*e))/W,(y+e+p['uv'][:,1]*(h-2*e))/H],-1)
    return im,lo
def untone(im,light=(1.30,1.21,1.10),ct=1.22,br=1.2,sat=.9):
    """칠한 색이 게임 색조(R1410)와 빛을 거친 뒤 그대로 보이도록 거꾸로 푼다"""
    f=im.astype(np.float32)/255;f=((f-.5)/ct+.5)/br;l=(f@np.array([.2126,.7152,.0722],np.float32))[...,None];f=np.clip(l+(f-l)/sat,0,1);lin=np.where(f<=.04045,f/12.92,((f+.055)/1.055)**2.4)/np.array(light,np.float32);f=np.where(lin<=.0031308,lin*12.92,1.055*np.maximum(lin,1e-9)**(1/2.4)-.055);return (np.clip(f,0,1)*255+.5).astype(np.uint8)
def write_glb(path,rig,M,P,N,F,img,clips=None,name='body'):
    ix=rig.idx();j,w=weights4([q for p in M.parts for q in p['W']],ix);UV=np.vstack([p['UV'] for p in M.parts]);bv=[];acc=[];blob=bytearray()
    def buf(b,t=None):
        while len(blob)%4:blob.append(0)
        o=len(blob);blob.extend(b);v={'buffer':0,'byteOffset':o,'byteLength':len(b)}
        if t:v['target']=t
        bv.append(v);return len(bv)-1
    def ac(a,ct,ty,t=None,mm=False):
        d={'bufferView':buf(a.tobytes(),t),'componentType':ct,'count':len(a),'type':ty}
        if mm:d['min']=np.atleast_1d(a.min(0)).tolist();d['max']=np.atleast_1d(a.max(0)).tolist()
        acc.append(d);return len(acc)-1
    at={'POSITION':ac(P.astype(np.float32),5126,'VEC3',34962,True),'NORMAL':ac(N.astype(np.float32),5126,'VEC3',34962),'TEXCOORD_0':ac(UV.astype(np.float32),5126,'VEC2',34962),'JOINTS_0':ac(j,5121,'VEC4',34962),'WEIGHTS_0':ac(w.astype(np.float32),5126,'VEC4',34962)}
    big=len(P)>65535;idx=ac(F.astype(np.uint32 if big else np.uint16).ravel(),5125 if big else 5123,'SCALAR',34963);nodes=[];kids={n:[] for n in rig.order}
    for n in rig.order:
        if rig.P[n]:kids[rig.P[n]].append(ix[n])
    for n in rig.order:
        p=rig.J[n]-(rig.J[rig.P[n]] if rig.P[n] else 0);d={'name':n,'translation':[float(x) for x in p]}
        if kids[n]:d['children']=kids[n]
        nodes.append(d)
    ibm=np.zeros((len(ix),4,4),np.float32)
    for n,i in ix.items():ibm[i]=np.eye(4);ibm[i][3,:3]=-rig.J[n]
    sk={'joints':list(range(len(ix))),'inverseBindMatrices':ac(ibm.reshape(-1,16),5126,'MAT4'),'skeleton':0};nodes.append({'name':name,'mesh':0,'skin':0})
    b=io.BytesIO();Image.fromarray(img).save(b,'PNG',compress_level=3)
    g={'asset':{'version':'2.0','generator':'StoryWorld R2001'},'scene':0,'scenes':[{'nodes':[ix[n] for n in rig.order if rig.P[n] is None]+[len(ix)]}],'nodes':nodes,'skins':[sk],'meshes':[{'name':name,'primitives':[{'attributes':at,'indices':idx,'material':0}]}],
       'materials':[{'name':'paint','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.88}}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':buf(b.getvalue()),'mimeType':'image/png'}]}
    if clips:
        g['animations']=[]
        for nm,(tt,tr) in clips.items():
            ch=[];sm=[];ti=ac(np.asarray(tt,np.float32),5126,'SCALAR',mm=True)
            for bn,t3 in tr.items():
                for a,ty,pa in zip(t3,('VEC3','VEC4','VEC3'),('translation','rotation','scale')):
                    if a is None:continue
                    sm.append({'input':ti,'output':ac(np.asarray(a,np.float32),5126,ty),'interpolation':'LINEAR'});ch.append({'sampler':len(sm)-1,'target':{'node':ix[bn],'path':pa}})
            g['animations'].append({'name':nm,'channels':ch,'samplers':sm})
    g['bufferViews']=bv;g['accessors']=acc
    while len(blob)%4:blob.append(0)
    g['buffers']=[{'byteLength':len(blob)}];js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    with open(path,'wb') as f:f.write(struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+bytes(blob))
    return len(P),len(F),len(ix)

# ---------- 자주 쓰는 모양 ----------
def ring(front,back,w,nu=40,side=(0,0,0),sq=1.):
    """앞점·뒤점·가로 반폭으로 고리 하나(0번 = 뒤, 가운데 = 앞). side: 옆 자리 옮김, sq<1 이면 네모에 가깝게"""
    th=np.linspace(-np.pi,np.pi,nu+1);f,b=np.asarray(front,float),np.asarray(back,float);m=(f+b)/2;c,s=np.cos(th),np.sin(th);c=np.sign(c)*np.abs(c)**sq;s=np.sign(s)*np.abs(s)**sq;return m+c[:,None]*(f-m)+(s*w)[:,None]*X+(s*s)[:,None]*np.asarray(side,float)
def skinrows(rows,n):
    """고리들을 부드럽게 이어 n 줄 격자로(줄 사이 거리에 맞춰 고르게)"""
    R=np.array(rows);d=np.r_[0,np.cumsum(np.maximum(1e-3,np.linalg.norm(np.diff(R,axis=0),axis=2).mean(1)))];t=np.interp(np.linspace(0,d[-1],n),d,np.arange(len(R)));return np.stack([cat(R[:,j],t) for j in range(R.shape[1])],1)
def tube(path,rad,nu=8,n=None,up=None,flat=1.):
    """줄기: 조종점과 반지름 → (격자, 바깥 방향)"""
    n=n or len(path)*3;C=cat(np.asarray(path,float),np.linspace(0,len(path)-1,n));r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(rad)),rad);T=nz(np.gradient(C,axis=0));u=np.asarray(up,float) if up is not None else (Y if abs(T[0]@Y)<.85 else X);A=[];U=[]
    for t in T:a=nz(np.cross(t,u));u=np.cross(a,t);A.append(a);U.append(u)
    A,U=np.array(A),np.array(U);a=np.linspace(0,2*np.pi,nu+1);O=np.cos(a)[None,:,None]*A[:,None]+np.sin(a)[None,:,None]*U[:,None]*flat;P=C[:,None]+O*r[:,None,None];return P,O
def ball(c,r,nu=18,nv=11,rot=None):
    t=np.linspace(0,np.pi,nv)[:,None];p=np.linspace(-np.pi,np.pi,nu+1)[None];O=np.stack([np.sin(t)*np.sin(p),np.cos(t)*np.ones_like(p),np.sin(t)*np.cos(p)],-1);O=O if rot is None else O@np.asarray(rot).T;return np.asarray(c,float)+O*np.asarray(r,float),O
class Tatters:
    """몸 둘레의 해진 자락들을 흔드는 뼈 묶음. dirs {이름: 방향}. 'L' 이 든 이름은 오른쪽 짝(R)을 저절로 만든다"""
    def __init__(s,R,C,rad,dirs,parent='body',r0=.86,r1=1.45,pw=7,front=None,pivot=.8):
        dirs=dict(dirs);dirs.update({k.replace('L','R'):(-v[0],v[1],v[2]) for k,v in list(dirs.items()) if 'L' in k});s.D={k:nz(V(*v)) for k,v in dirs.items()};s.C=np.asarray(C,float);s.rad=np.asarray(rad,float);s.r0,s.r1,s.pw,s.front=r0,r1,pw,front
        for k,d in s.D.items():R.add(k,s.C+d*s.rad*pivot,s.C+d*s.rad*1.3,parent)
    def w(s,p,base,k=1.):
        """몸 무게(base dict)에 자락 몫을 섞는다. front=(z0,z1): 그 앞쪽은 자락이 아님"""
        q=(np.asarray(p)-s.C)/s.rad;r=np.linalg.norm(q);f=k*float(smooth((r-s.r0)/(s.r1-s.r0)))
        if s.front:f*=1-float(smooth((p[2]-s.front[0])/(s.front[1]-s.front[0])))
        if f<.01:return base
        n=q/r;g={b:max(0,float(n@d))**s.pw for b,d in s.D.items()};t=sum(g.values())+1e-9;return mix((1-f,base),*[(f*v/t,{b:1.}) for b,v in g.items()])
    def sway(s,p,a,lean=0.,speed=.35,drop=0.):
        """p 흐른 바퀴 수, a 흔들림 도, lean 뒤로 쏠림(도), drop 아래로 처짐"""
        o={}
        for i,(k,d) in enumerate(s.D.items()):
            w=a*math.sin(TAU*(p-speed*(1-d[2])-.13*i));v=1. if d[1]>=0 else -1.;o[k]=dict(e=(w*v*(.4+abs(d[1]))+lean*(-1 if d[1]>0 else 1)*abs(d[1]),-w*.8*np.sign(d[0])*abs(d[0])+lean*np.sign(d[0])*abs(d[0]),w*.3-drop*np.sign(d[0])*abs(d[0])))
        return o

def fan(keys,nu,nv):
    """경선으로 껍질을 짠다. keys {각도(0 앞~180 뒤): 조종점들(+x 쪽)} → (nv, nu+1, 3). 왼쪽은 거울"""
    A=sorted(keys);n=max(len(v) for v in keys.values());K=[]
    for a in A:v=np.asarray(keys[a],float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(v,axis=0),axis=1))];K.append(cat(v,np.interp(np.linspace(0,1,nv),d/d[-1],np.arange(len(v)))))
    m=V(-1,1,1);AA=[-a for a in A[::-1] if a not in(0,180)];KK=[K[A.index(-a)]*m for a in AA];full=[(-180,K[-1]*m)]*(A[-1]==180)+list(zip(AA,KK))+list(zip(A,K));xs=np.array([f[0] for f in full],float);Q=np.array([f[1] for f in full])
    L=Q[-2:-1]*1. if A[-1]==180 else Q[:1];Q2=np.concatenate([Q[-2:-1],Q,Q[1:2]]) if A[-1]==180 else Q;x2=np.r_[xs[-2]-360,xs,xs[1]+360] if A[-1]==180 else xs
    th=np.linspace(-180,180,nu+1);t=np.interp(th,x2,np.arange(len(x2)));return np.stack([cat(Q2[:,j],t) for j in range(nv)])

def rope(M,path,rad,wt,tag='rope',nu=8,n=None,a=(168,132,84),b=(74,52,30),pitch=.045,dens=1.,**k):
    """꼬인 노끈: 비스듬한 줄무늬를 칠한 줄기"""
    P,O=tube(path,[rad]*2 if np.isscalar(rad) else rad,nu,n);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P.mean(1),axis=0),axis=1))]
    def fn(c,Q,N):
        h,w=c.shape[:2];v=np.linspace(0,L[-1],h)[:,None];u=np.linspace(0,1,w)[None];t=np.abs(np.sin(np.pi*(v/pitch+u*2)));t=np.clip(t*1.5,0,1)[...,None];lit=(.72+.34*np.clip(N[...,1:2],-1,1));return (np.asarray(b,float)*(1-t)+np.asarray(a,float)*t)*lit
    M.grid(P,wt,Look([],fn=fn,light=0),out=O,wrap=True,tag=tag,dens=dens,**k)
