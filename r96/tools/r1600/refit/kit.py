"""refit: change the shape and the picture of a hero that is already in the game, without touching its bones or motions.
reads the shipped GLB through unglb.mjs (raw/<hero>.*), writes out/<hero>.* for reglb.mjs"""
import sys,os,json,io;sys.path[:0]=['/tmp/w/tex']
import numpy as np,cv2
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from soft import raster,view,tex,bvh,cast,ao
R='/tmp/w/r30/';S=2048
DT=[('p','<i2',4),('n','i1',4),('uv','<u2',2),('j','u1',4),('w','u1',4)]
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
lum=lambda c:c@np.array([.3,.59,.11],np.float32)
line=lambda d,w:np.exp(-(d/w)**2)
def unit(v):return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def noise3(P,f,seed):
    rng=np.random.default_rng(seed);T=rng.normal(size=(32,32,32)).astype(np.float32);q=P*f+rng.uniform(0,9,3);i=np.floor(q).astype(int);t=q-i;t=t*t*(3-2*t);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+T[(i[:,0]+a)%32,(i[:,1]+b)%32,(i[:,2]+c)%32]*(t[:,0] if a else 1-t[:,0])*(t[:,1] if b else 1-t[:,1])*(t[:,2] if c else 1-t[:,2])
    return o
class Hero:
    def __init__(s,h):
        s.h=h;s.J=json.load(open(f'{R}raw/{h}.json'));r=np.fromfile(f'{R}raw/{h}.vtx',dtype=DT);s.sc=s.J['scale'];s.V=r['p'][:,:3]*s.sc;s.N=unit(r['n'][:,:3].astype(float));s.UV=r['uv']/65535.;s.JO=r['j'].copy();s.W=r['w'].copy();s.F=np.fromfile(f'{R}raw/{h}.idx','<u2').reshape(-1,3).astype(int);s.names=s.J['joints'];s.raw=r;s.nf0=len(s.F)
        im=lambda k,sz=None:np.asarray(Image.open(f'{R}raw/{h}-{k}.webp').convert('RGB'),np.float32)/255
        a=im('map');c=f'/tmp/w/tex/final-{h}.npy';c=np.load(c) if os.path.exists(c) else a;s.C=(c if c.shape==a.shape and np.abs(c-a).mean()<.02 else a).astype(np.float32).copy();s.O=cv2.resize(im('orm'),(S,S),interpolation=cv2.INTER_CUBIC);s.E=cv2.resize(im('emi'),(S,S),interpolation=cv2.INTER_CUBIC)
        s.weld();s.part()
    def weld(s):s.g=np.unique(np.round(s.V/s.sc).astype(int),axis=0,return_inverse=True)[1].reshape(-1)
    def part(s):
        """the part of every face, from the bound mesh it was made of"""
        d=np.load(f'/tmp/w/rig/{s.h}-clean.npz');c=d['V'][d['F']].mean(1);n=np.cross(d['V'][d['F'][:,1]]-d['V'][d['F'][:,0]],d['V'][d['F'][:,2]]-d['V'][d['F'][:,0]]);n=unit(n);q=s.V[s.F];m=unit(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]));_,j=cKDTree(np.c_[c,n*.004]).query(np.c_[q.mean(1),m*.004]);s.L=d['L'][j].copy()
    def bake(s):
        """what lies under every texel"""
        u=s.UV[s.F]*S;q=s.V[s.F];cr=lambda a,b:a[:,0]*b[:,1]-a[:,1]*b[:,0];A=np.abs(cr(u[:,1]-u[:,0],u[:,2]-u[:,0]))/2;B=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)/2
        bad=(np.sqrt(A/(B+1e-12))>2600)&(A>6)      # slivers left by the thinning whose corners lie in different charts: they own no texels
        u[bad]=0;t=np.concatenate([u,np.zeros((len(s.F),3,1))],2);i,b,_=raster(t,S,S,.0);s.m=i>=0;f=i[s.m];b=b[s.m];s.tf=f;s.P=(s.V[s.F[f]]*b[...,None]).sum(1);s.NN=unit((s.N[s.F[f]]*b[...,None]).sum(1));s.pt=s.L[f];return s
    def grow(s,rows=168):
        """the atlas is full: a strip of new rows under it for the new pieces"""
        s.H=S+rows;s.UV=s.UV*[1,S/s.H];s.shelf=[4,S+6,0];z=lambda a:np.concatenate([a,np.zeros((rows,S,3),np.float32)]);s.C,s.E,s.O=z(s.C),z(s.E),z(s.O);s.m=np.concatenate([s.m,np.zeros((rows,S),bool)]);return s
    def full(s):
        m=s.m.copy()
        for x,y,w,h in getattr(s,'rooms',[]):m[y-3:y+h+3,x-3:x+w+3]=True
        return m
    def gap(s,w,h,g=5):
        """an empty place between the charts big enough for w x h"""
        u=s.full()[:S];I=np.pad(np.cumsum(np.cumsum(u,0),1),((1,0),(1,0)));a,b=h+2*g,w+2*g;q=(I[a:,b:]-I[:-a,b:]-I[a:,:-b]+I[:-a,:-b])==0
        if not q.any():return None
        y,x=np.argwhere(q)[0];return (int(x)+g,int(y)+g)
    def room(s,w,h):
        q=s.gap(w,h)
        if q:s.rooms=getattr(s,'rooms',[])+[(*q,w,h)];return (*q,w,h)
        x,y,r=s.shelf
        if x+w+6>S:x,y,r=4,y+r+8,0
        assert y+h+3<=s.H,'strip is full';s.shelf=[x+w+8,y,max(r,h)];s.rooms=getattr(s,'rooms',[])+[(x,y,w,h)];return (x,y,w,h)
    def fill(s,r,f,glow=None,rough=.5,metal=0.):
        """paint a room: f(u,v) -> colour, u to the right and v down, 0..1"""
        x0,y0,w,h=r;u,v=np.meshgrid((np.arange(w)+.5)/w,(np.arange(h)+.5)/h);g=3;P_=lambda a:np.pad(np.clip(a,0,1),((g,g),(g,g),(0,0)),'edge');c=f(u,v);q=(slice(y0-g,y0+h+g),slice(x0-g,x0+w+g));s.C[q]=P_(c);s.O[q]=P_(np.ones_like(c)*[1,rough,metal]);s.E[q]=P_(np.zeros_like(c) if glow is None else glow(u,v))
    def add(s,V,F,uv,like,N=None,L=99):
        """new faces. like: (joints,weights) per vertex or None to take them from the nearest cloth"""
        V=np.asarray(V,float);F=np.asarray(F,int);n=len(s.V);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
        if N is None:N=np.zeros_like(V);[np.add.at(N,F[:,k],fn) for k in range(3)];N=unit(N)
        s.V=np.r_[s.V,V];s.N=np.r_[s.N,N];s.UV=np.r_[s.UV,uv];s.JO=np.r_[s.JO,like[0]];s.W=np.r_[s.W,like[1]];s.F=np.r_[s.F,F+n];s.L=np.r_[s.L,np.full(len(F),L)]
    def renormal(s,V1,k):
        """after moving vertices: turn the old normals by what the surface turned"""
        def vn(V):
            q=V[s.F];f=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);a=np.zeros((s.g.max()+1,3));[np.add.at(a,s.g[s.F[:,t]],f*np.where((unit(f)*s.N[s.F[:,t]]).sum(1)>-.2,1,0)[:,None]) for t in range(3)];return unit(a[s.g])
        # one normal per side of a sheet: weld by place and by side
        g0=s.g;side=np.unique(np.c_[g0,(np.sign(s.N@np.array([.13,.31,.94]))).astype(int)],axis=0,return_inverse=True)[1].reshape(-1);s.g=side;a,b=vn(s.V),vn(V1);s.g=g0
        ax=np.cross(a,b);sn=np.linalg.norm(ax,axis=1);cs=(a*b).sum(1);ax=unit(ax);n=s.N;r=n*cs[:,None]+np.cross(ax,n)*sn[:,None]+ax*((ax*n).sum(1)*(1-cs))[:,None];ok=k&(cs>.2);s.N=np.where(ok[:,None],unit(r),n);s.V=V1
    def save(s,q=86):
        ix=distance_transform_edt(~s.full(),return_distances=False,return_indices=True)
        for k in('C','E','O'):setattr(s,k,getattr(s,k)[ix[0],ix[1]])      # the gaps between the charts take the new colours too, or old ones show as hair lines on the seams
        os.makedirs(R+'out',exist_ok=True);n=len(s.V);r=np.zeros(n,DT);p=np.round(s.V/s.sc).astype(int);r['p'][:,:3]=p;r['n'][:,:3]=np.round(s.N*127);r['uv']=np.round(np.clip(s.UV,0,1)*65535);r['j']=s.JO;r['w']=s.W;f=s.F;ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]);f=f[ok];r.tofile(f'{R}out/{s.h}.vtx');f.astype('<u4').tofile(f'{R}out/{s.h}.idx')
        def wp(a,qq,k,sz=None):
            a=cv2.resize(a,(a.shape[1]//sz,a.shape[0]//sz),interpolation=cv2.INTER_AREA) if sz else a;b=io.BytesIO();Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(b,'WEBP',quality=qq,method=4);open(f'{R}out/{s.h}-{k}.webp','wb').write(b.getvalue());return len(b.getvalue())
        print(s.h,'tris',len(f),'verts',n,'map',wp(s.C,q,'map'),'emi',wp(s.E,82,'emi',2),'orm',wp(s.O,80,'orm',4),p.min(0),p.max(0));json.dump(dict(verts=n,tris=len(f)),open(f'{R}out/{s.h}.json','w'))
    def look(s,views,out,W=760,H=900,cols=4,grid=0,lit=True):
        """quick orthographic pictures in the rest pose. views: (yaw,el,height,centre)"""
        ims=[]
        for y,e,Hm,c in views:
            i,b,z,(r,u,f)=view(s.V,s.F,y,e,Hm,c,W,H);k=i>=0;q=s.F[np.maximum(i,0)];uv=(s.UV[q]*b[...,None]).sum(2);n=unit((s.N[q]*b[...,None]).sum(2));a=tex(s.C,uv);l=(.62+.45*np.clip(n@unit(np.array([.3,.8,.0])-f*.6),0,1)) if lit else np.ones(k.shape);a=np.where(k[...,None],a*l[...,None]+tex(s.E,uv),.52);a=(np.clip(a,0,1)*255).astype(np.uint8).copy()
            if grid:
                sc=H/Hm
                for yy in np.arange(0,2,grid):
                    Y=int(H/2-(yy-c[1])*sc)
                    if 0<=Y<H:cv2.line(a,(0,Y),(W,Y),(255,80,80),1);cv2.putText(a,f'{yy:.2f}',(2,Y-2),0,.45,(255,255,0),1)
                for xx in np.arange(-1,1,grid):
                    X=int(W/2+(np.array([xx,0,0])-np.array(c))@r*sc)
                    if 0<=X<W:cv2.line(a,(X,0),(X,H),(80,120,255),1);cv2.putText(a,f'{xx:.2f}',(X+2,H-6),0,.4,(255,255,0),1)
            ims.append(a)
        cols=min(cols,len(ims));rows=-(-len(ims)//cols);im=np.zeros((rows*H,cols*W,3),np.uint8)
        for k,a in enumerate(ims):im[k//cols*H:k//cols*H+H,k%cols*W:k%cols*W+W]=a
        Image.fromarray(im).save(out,quality=90)
def rim(s,part,out=.12,smooth=.012):
    """points along the free edge of a two sided cloth: where its outer face meets the lining (rest pose)"""
    k=np.flatnonzero(s.L==part);F=s.F[k];q=s.V[F];n=unit(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]));c=q.mean(1);o=(n*unit(c*[1,0,1])).sum(1)>out;G=s.g[F]
    e=np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]);f=np.tile(np.arange(len(F)),3);v=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.sort(e,1);i=np.lexsort((e[:,1],e[:,0]));e,f,v=e[i],f[i],v[i];m=np.flatnonzero((e[1:]==e[:-1]).all(1));m=m[o[f[m]]!=o[f[m+1]]];p=s.V[v[m]]
    t=np.linspace(0,1,7)[None,:,None];return (p[:,:1]*(1-t)+p[:,1:]*t).reshape(-1,3)
def on_cloth(s,xy,part,h,back=True,lost=False):
    """points of the back (x,y) laid h above the cloth of a part: position, normal of the cloth, skin weights of the very spot"""
    if getattr(s,'even',False):      # the back is worked out on her right side only and mirrored: the left has an old mend under it
        xy=np.asarray(xy,float).reshape(-1,2);s.even=False;P,N,J=on_cloth(s,xy*[1,1]*np.where(xy[:,:1]>0,[-1,1],[1,1]),part,h,back,lost);s.even=True;l=xy[:,0]>0;P[l]*=[-1,1,1];N[l]*=[-1,1,1];J[l]=J[l][:,swap(s)];return P,N,J
    k=np.flatnonzero(np.isin(s.L[:s.nf0],part));T=s.V[s.F[k]];bvh(T);xy=np.asarray(xy,float).reshape(-1,2);sg=-1. if back else 1.;O=np.c_[xy,np.full(len(xy),sg*1.)];t,i=cast(O,np.tile([0,0,-sg],(len(xy),1)));
    for r in(.0015,.003,.006,.010,.015,.022):      # past the outline or in a gap: the nearest spot that is cloth
        m=np.flatnonzero((i<0)|(t>5))
        if not len(m):break
        a=np.arange(12)*np.pi/6;o=np.stack([np.cos(a),np.sin(a)],1)*r;q=(xy[m][:,None]+o).reshape(-1,2);O2=np.c_[q,np.full(len(q),sg*1.)];t2,i2=cast(O2,np.tile([0,0,-sg],(len(q),1)));t2,i2,O2=t2.reshape(-1,12),i2.reshape(-1,12),O2.reshape(-1,12,3);ok=(i2>=0)&(t2<5);j=np.argmin(np.where(ok,t2,9),1);h_=ok.any(1);m,j=m[h_],j[h_];w=np.flatnonzero(h_);t[m],i[m],O[m]=t2[w,j],i2[w,j],O2[w,j]
    if lost:miss=(i<0)|(t>5);i=np.maximum(i,0);t=np.where(miss,9.,t)
    assert lost or (i>=0).all() and (t<5).all(),('miss',xy[(i<0)|(t>5)][:4]);P=O+np.array([0,0,-sg])*t[:,None];f=k[i];a,b,c=[s.V[s.F[f,j]] for j in range(3)]
    n=np.cross(b-a,c-a);A=(n*n).sum(1);u=(np.cross(c-b,P-b)*n).sum(1)/A;v=(np.cross(a-c,P-c)*n).sum(1)/A;B=np.clip(np.stack([u,v,1-u-v],1),0,1);N=unit((s.N[s.F[f]]*B[...,None]).sum(1));N*=np.sign(N[:,2]*sg)[:,None]
    J=np.zeros((len(P),len(s.names)));[np.add.at(J,(np.arange(len(P))[:,None].repeat(4,1),s.JO[s.F[f,j]]),s.W[s.F[f,j]]/255.*B[:,j:j+1]) for j in range(3)];return P+N*np.reshape(h,(-1,1)),N,J
def skin4(J):
    o=np.argsort(-J,1)[:,:4];w=np.take_along_axis(J,o,1);w/=w.sum(1,keepdims=True);q=np.floor(w*255).astype(int);r=255-q.sum(1);q[:,0]+=r;return np.where(q>0,o,0).astype(np.uint8),q.astype(np.uint8)
def soften(J,xy,r=.02):
    """neighbouring points of one stiff piece share their weights"""
    d=np.linalg.norm(xy[:,None]-xy[None],axis=2);k=np.exp(-(d/r)**2);return k@J/k.sum(1,keepdims=True)
def slab(s,xy,h,rect,part,sink=.003,L=99,stiff=0,wall=True,turn=False):
    """a raised piece on the back: xy (nv,nu,2) grid seen from behind, h height above the cloth (nv,nu); rect = (x,y,w,h) in the atlas, the grid is stretched over it"""
    nv,nu=xy.shape[:2];p,n,J=on_cloth(s,xy,part,np.asarray(h,float).reshape(-1))
    if stiff:J=soften(J,xy.reshape(-1,2),stiff)
    x0,y0,w,hh=rect;U,Vv=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv));U,Vv=(Vv,U) if turn else (U,Vv);uv=np.c_[(x0+.5+U.ravel()*(w-1))/S,(y0+.5+Vv.ravel()*(hh-1))/s.H];I=np.arange(nv*nu).reshape(nv,nu);a,b,c,d=I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel();F=np.r_[np.c_[a,b,c],np.c_[a,c,d]]
    if ((np.cross(p[F[:,1]]-p[F[:,0]],p[F[:,2]]-p[F[:,0]]))*n[F[:,0]]).sum()<0:F=F[:,::-1]
    if wall:
        ring=np.r_[I[0,:],I[1:,-1],I[-1,-2::-1],I[-2:0:-1,0]];m=len(ring);q=len(p);p=np.r_[p,p[ring]];uv=np.r_[uv,uv[ring]];J=np.r_[J,J[ring]];lo=on_cloth(s,xy.reshape(-1,2)[ring],part,-sink)[0];p=np.r_[p,lo];uv=np.r_[uv,uv[ring]];J=np.r_[J,J[ring]];i=np.arange(m);j=(i+1)%m;W1=np.r_[np.c_[q+i,q+j,q+m+j],np.c_[q+i,q+m+j,q+m+i]];cen=p[:nv*nu].mean(0);f=np.cross(p[W1[:,1]]-p[W1[:,0]],p[W1[:,2]]-p[W1[:,0]])
        if ((p[W1].mean(1)-cen)*f).sum()<0:W1=W1[:,::-1]
        bt=on_cloth(s,xy.reshape(-1,2),part,-sink)[0];k0=len(p);p=np.r_[p,bt];uv=np.r_[uv,uv[:nv*nu]];J=np.r_[J,J[:nv*nu]];F=np.r_[F,W1,F[:,::-1]+k0]
    s.add(p,F,uv,skin4(J),L=L);return p[:nv*nu].reshape(nv,nu,3)
def star(s,c,r,h,rect,part,arms=4,inner=.36,turn=0.,stretch=(1,1),L=99,stiff=True,sink=.002):
    """a cut four pointed star: ridge to every tip. c=(x,y) on the back"""
    a=np.radians(turn)+np.arange(arms*2)*np.pi/arms;R_=np.where(np.arange(arms*2)%2==0,r,r*inner);o=np.stack([np.sin(a)*R_*stretch[0],np.cos(a)*R_*stretch[1]],1);xy=np.r_[[[0,0]],o]+np.array(c);p,n,J=on_cloth(s,xy,part,np.r_[h,np.full(arms*2,h*.22)])
    if stiff:J=np.tile(J[:1],(len(J),1));nn=n[0];p=np.r_[p[:1],p[1:]]
    lo=on_cloth(s,xy[1:],part,-sink)[0];m=arms*2;i=np.arange(m);j=(i+1)%m;x0,y0,w,hh=rect;uv=lambda q:np.c_[(x0+w/2+q[:,0]/r/stretch[0]*w*.47)/S,(y0+hh/2-q[:,1]/r/stretch[1]*hh*.47)/s.H];tri=np.stack([np.zeros(m,int),1+i,1+j],1);P=p[tri].reshape(-1,3);U=uv(np.r_[[[0,0]],o])[tri].reshape(-1,2);F=np.arange(m*3).reshape(-1,3);JJ=J[tri].reshape(-1,J.shape[1]);q=len(P);P=np.r_[P,p[1:],lo];U=np.r_[U,uv(o),uv(o)];JJ=np.r_[JJ,J[1:],J[1:]];F=np.r_[F,np.c_[q+i,q+j,q+m+j],np.c_[q+i,q+m+j,q+m+i]];f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);ref=np.r_[np.tile(n[0],(m,1)),np.tile(P[F[m:]].mean(1)-P[0],(1,1))];fl=(f*ref).sum(1)<0;F[fl]=F[fl][:,::-1];s.add(P,F,U,skin4(JJ),L=L)
def back_mask(polys,s,lo=(-.35,.2),hi=(.35,1.5),px=1000.,blur=0):
    """picture of pieces seen from behind (1 px = 1 mm), and what it says under every texel"""
    W_,H_=int((hi[0]-lo[0])*px),int((hi[1]-lo[1])*px);a=np.zeros((H_,W_),np.float32)
    for p in polys:cv2.fillPoly(a,[np.round((np.asarray(p,float)-lo)*px*16).astype(np.int32)],1.,cv2.LINE_AA,4)
    if blur:a=cv2.GaussianBlur(a,(0,0),blur*px)
    x=np.clip((s.P[:,0]-lo[0])*px,0,W_-1).astype(int);y=np.clip((s.P[:,1]-lo[1])*px,0,H_-1).astype(int);return a[y,x]*((s.P[:,0]>lo[0])&(s.P[:,0]<hi[0])&(s.P[:,1]>lo[1])&(s.P[:,1]<hi[1]))

def poly(s,o,h,rect,part,bevel=.004,base=None,L=99,sink=.002,above=0.,sym=False):
    """a flat plate with a cut edge: outline o (n,2) seen from behind, top h above the cloth. rect shows its picture, outline box to box"""
    o=np.asarray(o,float);n=len(o);c=o.mean(0);d=unit(np.roll(o,-1,0)-o);nr=np.stack([d[:,1],-d[:,0]],1);ar=(o[:,0]*np.roll(o[:,1],-1)-np.roll(o[:,0],-1)*o[:,1]).sum();nr=nr if ar>0 else -nr;m=np.roll(nr,1,0)+nr;m=m/(m*m).sum(1,keepdims=True)*2;inn=o-m*bevel
    p0,nn,J=on_cloth(s,o,part,above);_,_,Jc=on_cloth(s,c[None],part,0.);ax=unit(nn.mean(0));top=p0-m@np.array([[1,0,0],[0,1,0]])*bevel;lift=(p0@ax).max()*0;pl=(p0*1.).mean(0);fl=lambda q,t:q-np.outer((q-pl)@ax,ax)*.75+ax*t      # the plate is nearly flat, its foot follows the cloth
    top=fl(top,h);mid=fl(p0,h-bevel*.8);lo=on_cloth(s,o,part,-sink)[0];x0,y0,w,hh=rect;a,b=o.min(0),o.max(0);uv=lambda q:np.c_[(x0+1+(b[0]-q[:,0])/(b[0]-a[0])*(w-2))/S,(y0+1+(b[1]-q[:,1])/(b[1]-a[1])*(hh-2))/s.H]
    P=np.r_[top,mid,mid,lo];U=np.r_[uv(inn),uv(o),uv(o),uv(o)];JJ=np.tile(Jc,(len(P),1));k=np.arange(n);j=(k+1)%n;F=np.r_[np.c_[np.zeros(n-2,int),np.arange(1,n-1),np.arange(2,n)],np.c_[k,j,n+j],np.c_[k,n+j,n+k],np.c_[2*n+k,2*n+j,3*n+j],np.c_[2*n+k,3*n+j,3*n+k]]
    f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);ref=P[F].mean(1)-(P[:n].mean(0)-ax*.02);fl_=(f*ref).sum(1)<0;F[fl_]=F[fl_][:,::-1];s.add(P,F,U,skin4(JJ),L=L)
def edges_open(s,F):
    """open edges of a set of faces walked into closed rings of vertices, longest first"""
    f=s.g[F];e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]];v=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];_,iv,ct=np.unique(np.sort(e,1),axis=0,return_inverse=True,return_counts=True);nx={}
    for i in np.flatnonzero(ct[iv.reshape(-1)]==1):nx.setdefault(e[i,0],[]).append(i)
    out=[]
    while nx:
        a=next(iter(nx));r=[];at={}
        while True:
            if a in at:out.append([(v[i,0],i%len(F)) for i in r[at[a]:]]);r=r[:at[a]];at={k:q for k,q in at.items() if q<at[a]}
            if a not in nx:break
            at[a]=len(r);i=nx[a].pop();
            if not nx[a]:del nx[a]
            r.append(i);a=e[i,1]
    return sorted((r for r in out if len(r)>2),key=lambda r:-len(r))
def crumbs(s,F,least):
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    s.weld();f=s.g[F];n=s.g.max()+1;c=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(n,n)),directed=False)[1][f[:,0]];return np.bincount(c)[c]<least
def zipper(s,A,B,lab,Fa,Fb):
    """close the slit between two rings that run the same way round (A of the cloth, B of the patch, B is walked backwards). every triangle takes its colour from the side it has its long edge on"""
    A,oa=np.array(A).T;B,ob=np.array(B).T;B=B[::-1];ob=np.roll(ob[::-1],-1);mu=lambda o,F:s.UV[F[o]].mean(1);ua,ub=mu(oa,Fa),mu(ob,Fb);PA,PB=s.V[A],s.V[B];D=np.linalg.norm(PA[:,None]-PB[None],axis=2);i0,j0=np.unravel_index(D.argmin(),D.shape);A,B,ua,ub=np.roll(A,-i0),np.roll(B,-j0),np.roll(ua,-i0,0),np.roll(ub,-j0,0);D=np.roll(np.roll(D,-i0,0),-j0,1);n,m=len(A),len(B);D=np.pad(D,((0,1),(0,1)),'wrap');C=np.full((n+1,m+1),1e9);C[0,0]=0;W=np.zeros((n+1,m+1),int)
    for i in range(n+1):
        for j in range(m+1):
            if i and C[i-1,j]+D[i,j]<C[i,j]:C[i,j]=C[i-1,j]+D[i,j];W[i,j]=0
            if j and C[i,j-1]+D[i,j]<C[i,j]:C[i,j]=C[i,j-1]+D[i,j];W[i,j]=1
    i,j=n,m;v=[];u=[]
    while i or j:
        if W[i,j]==0:t=(A[(i)%n],A[i-1],B[j%m]);u+=[ub[(j-1)%m]]*3;i-=1
        else:t=(B[j-1],B[j%m],A[i%n]);u+=[ub[j-1]]*3;j-=1
        v+=t
    v,u=np.array(v),np.array(u);s.add(s.V[v],np.arange(len(v)).reshape(-1,3),u,(s.JO[v],s.W[v]),N=s.N[v],L=lab);return D[:-1,:-1].min(1).max(),len(v)//3
def mirror_patch(s,drop,src,region,rings=1,lift=0.):
    """fill a hole on the left with the mirrored cloth of the right and sew it in. drop: faces to leave out, src: faces to take, region(P)->bool on the mirrored centres, rings: how many cut rings there are to sew"""
    k=np.flatnonzero(src);k=k[region(s.V[s.F[k]].mean(1)*[-1,1,1])];k=k[~crumbs(s,s.F[k],60)];keep=~drop;s.F,s.L,F0,L0=s.F[keep],s.L[keep],s.F,s.L;bad=crumbs(s,s.F,60);s.F,s.L=s.F[~bad],s.L[~bad];n0=len(s.F);Fa=s.F.copy();ra=edges_open(s,Fa)[:rings]
    v,ix=np.unique(F0[k],return_inverse=True);ix=ix.reshape(-1,3);sw=swap(s);N=s.N[v]*[-1,1,1];s.add(s.V[v]*[-1,1,1]+N*lift,ix[:,::-1],s.UV[v],(sw[s.JO[v]].astype(np.uint8),s.W[v]),N=N,L=0);s.L[n0:]=L0[k];s.weld();Fb=s.F[n0:].copy();rb=edges_open(s,Fb)[:rings];at=lambda r:s.V[[a for a,_ in r]].mean(0)
    for r in ra:
        c=at(r);q=min(rb,key=lambda z:np.linalg.norm(at(z)-c));rb=[z for z in rb if z is not q];print('sewn',len(r),len(q),'widest slit and tris',zipper(s,r,q,int(L0[k][0]),Fa,Fb))
    s.nf0=len(s.F);s.weld();return n0
def seal(s,least=60,sweep=True):
    """every piece a closed solid of at least `least` faces: crumbs of the cloth go, the open bottoms of the new pieces and the cut edges are capped, small new pieces are cut finer"""
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    new=np.arange(len(s.F))>=s.nf0;sg=np.where(True,1,1);log=dict(crumbs=0,caps=0,cut=0)
    def comp():s.weld();f=s.g[s.F];n=s.g.max()+1;c=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),(n,n)),directed=False)[1][f[:,0]];return f,c
    for turn in range(12):
        f,c=comp();ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]);_,u=np.unique(np.sort(f,1)*[1,1,1],axis=0,return_index=True);n=np.bincount(c);small=(n[c]<least)&~new&sweep;keep=ok&~small;log['crumbs']+=int((~keep).sum());s.F,s.L,new=s.F[keep],s.L[keep],new[keep];f=f[keep]
        # open edges, walked into rings
        e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]];v=np.r_[s.F[:,[0,1]],s.F[:,[1,2]],s.F[:,[2,0]]];own=np.tile(np.arange(len(f)),3);key=np.sort(e,1);_,iv,ct=np.unique(key,axis=0,return_inverse=True,return_counts=True);k=np.flatnonzero(ct[iv.reshape(-1)]==1)
        if not len(k):break
        rings=[]
        if turn%2==0:      # follow the edges the way their faces run
            nxt={}
            for i in k:nxt.setdefault(e[i,0],[]).append(i)
            while nxt:
                a0=next(iter(nxt));r=[];seen={};a=a0
                while a in nxt:
                    if a in seen:      # a ring closed inside the walk: cut it off
                        rings.append(r[seen[a]:]);r=r[:seen[a]];seen={e[i,0]:q for q,i in enumerate(r)};
                        if not r and a not in nxt:break
                    seen[a]=len(r);i=nxt[a].pop()
                    if not nxt[a]:del nxt[a]
                    r.append(i);a=e[i,1]
                if a in seen:rings.append(r[seen[a]:]);r=r[:seen[a]]
                if r:rings.append(r)
        else:      # where sheets touch, that walk stops short: edges with an odd number of faces always close into loops
            od=np.flatnonzero(ct%2==1);U=np.unique(key,axis=0);at={};left=set(od.tolist())
            for q in od:[at.setdefault(int(w),[]).append(int(q)) for w in U[q]]
            while left:
                q=next(iter(left));a0,a=int(U[q][0]),int(U[q][1]);left.discard(q);path=[a0,a]
                while path[-1]!=a0:
                    w=[z for z in at[path[-1]] if z in left]
                    if not w:break
                    left.discard(w[0]);y=U[w[0]];path.append(int(y[1] if y[0]==path[-1] else y[0]))
                    if path[-1] in path[:-1] and path[-1]!=a0:h=path.index(path[-1]);loops=path[h:];path=path[:h+1];rings.append(loops)
                if path[-1]==a0:rings.append(path)
            R2=[];edge={(int(a),int(b)):z for z,(a,b) in enumerate(e)}
            for r in rings:
                fw=sum((a,b) in edge for a,b in zip(r[:-1],r[1:]));bw=sum((b,a) in edge for a,b in zip(r[:-1],r[1:]));r=r if fw>=bw else r[::-1];R2.append([edge.get((a,b),edge.get((b,a))) for a,b in zip(r[:-1],r[1:])])
                s._at=getattr(s,'_at',{});s._at[id(R2[-1])]=[v[z,0] if e[z,0]==a else v[z,1] for z,a in zip(R2[-1],r[:-1])]
            rings=R2
        A=[];FF=[];LL=[];NW=[];base=len(s.V);VV=[];src=[]
        for r in rings:
            p=s._at[id(r)] if turn%2 else [v[i,0] for i in r]+([v[r[-1],1]] if e[r[-1],1]!=e[r[0],0] else []);m=len(p);
            if m<3:continue
            P=s.V[p];b=base+len(src);src+=[p[0]]*m if m<=6 else p;VV+=list(P);t=[]
            if m<=6:t=[(b,b+q+1,b+q) for q in range(1,m-1)]
            else:
                src.append(p[int(np.argmin(np.linalg.norm(P-P.mean(0),axis=1)))]);VV.append(P.mean(0));t=[(b+m,b+(q+1)%m,b+q) for q in range(m)]
            FF+=t;LL+=[s.L[own[r[0]]]]*len(t);NW+=[new[own[r[0]]]]*len(t);
            s._w=getattr(s,'_w',[]);A+=[p[q] for q in range(m)]+([src[-1]] if m>6 else [])
        if not FF:
            if turn%2:break
            continue
        n0=len(s.V);log['caps']+=len(FF);s.V=np.r_[s.V,np.array(VV)];uvs=s.UV[src];s.UV=np.r_[s.UV,uvs];s.JO=np.r_[s.JO,s.JO[A]];s.W=np.r_[s.W,s.W[A]];FF=np.array(FF);fn=np.cross(s.V[FF[:,1]]-s.V[FF[:,0]],s.V[FF[:,2]]-s.V[FF[:,0]]);N=np.zeros((len(VV),3));[np.add.at(N,FF[:,q]-n0,fn) for q in range(3)];s.N=np.r_[s.N,unit(N)];s.F=np.r_[s.F,FF];s.L=np.r_[s.L,LL];new=np.r_[new,np.array(NW,bool)]
    # small new pieces: every face into four, until there are enough
    for _ in range(3):
        f,c=comp();n=np.bincount(c);k=new&(n[c]<least)
        if not k.any():break
        F=s.F[k];n0=len(s.V);M=np.concatenate([(np.round(s.V[F[:,a]]/s.sc)+np.round(s.V[F[:,b]]/s.sc))/2 for a,b in((0,1),(1,2),(2,0))]);M=np.floor(M)*s.sc;mk=lambda X:np.concatenate([(X[F[:,a]]+X[F[:,b]])/2 for a,b in((0,1),(1,2),(2,0))]);like=np.r_[F[:,0],F[:,1],F[:,2]];s.UV,s.N=np.r_[s.UV,mk(s.UV)],np.r_[s.N,unit(mk(s.N))];s.V=np.r_[s.V,M];s.JO,s.W=np.r_[s.JO,s.JO[like]],np.r_[s.W,s.W[like]];q=len(F);a,b,c_=F.T;x,y,z=n0+np.arange(q),n0+q+np.arange(q),n0+2*q+np.arange(q);G=np.r_[np.c_[a,x,z],np.c_[x,b,y],np.c_[z,y,c_],np.c_[x,y,z]];L=s.L[k];log['cut']+=3*q;s.F=np.r_[s.F[~k],G];s.L=np.r_[s.L[~k],np.tile(L,4)];new=np.r_[new[~k],np.ones(4*q,bool)]
    f,c=comp();f=np.sort(f,1);e=np.unique(np.sort(np.r_[f[:,:2],f[:,1:],f[:,[0,2]]],1),axis=0,return_counts=True)[1];print('sealed',log,'tris',len(s.F),'open',int((e==1).sum()),'pieces',np.sort(np.bincount(c)[np.bincount(c)>0])[:6],'verts',len(s.V))

def swap(s):
    """the bone of the other side for every bone"""
    o=lambda n:n[:-2]+('_R' if n.endswith('_L') else '_L') if n.endswith(('_L','_R')) else n.replace('Skirt_R','Skirt_~').replace('Skirt_L','Skirt_R').replace('Skirt_~','Skirt_L')
    return np.array([s.names.index(o(n)) for n in s.names])
