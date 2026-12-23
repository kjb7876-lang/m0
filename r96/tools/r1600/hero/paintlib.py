# painting helpers shared by the heroes: every array is per texel of the atlas (only covered ones)
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/tex','/tmp/w/rig'];import os;os.chdir('/tmp/w/tex')
from soft import *
from PIL import Image
import cv2,io,time,importlib
from scipy.ndimage import distance_transform_edt
from scipy.spatial import cKDTree
from mesh import corner_normals
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
LW=np.array([.3,.59,.11],np.float32);lum=lambda c:c@LW
G=lambda x,s:cv2.GaussianBlur(x.astype(np.float32),(0,0),float(max(s,.3)))
def samp(im,x,y,mode=cv2.INTER_CUBIC):
    n=len(x);q=4096;h=-(-n//q);X=np.zeros(h*q,np.float32);Y=X.copy();X[:n]=x-.5;Y[:n]=y-.5;o=cv2.remap(im,X.reshape(h,q),Y.reshape(h,q),mode,borderMode=cv2.BORDER_REPLICATE);return o.reshape((h*q,)+o.shape[2:])[:n]
class Paint:
    def __init__(s,hero):
        s.hero=hero;z=np.load(f'bake-{hero}.npz');s.S=int(z['S']);[setattr(s,k,z[k]) for k in('m','f','P','N','part','old','paint','w')];d=np.load(f'/tmp/w/rig/{hero}-clean.npz');s.V,s.F,s.L=d['V'],d['F'],d['L'];s.UV=np.load(f'{hero}-uv.npy')
        fr=np.load(f'/tmp/w/h/{hero}/front.npz');pw=fr['w'];s.H=float(fr['H']);s.c=fr['c'];s.H2,s.W2=pw.shape[:2];s.sc=s.H2/s.H;s.wm=fr['wm'];bg=cv2.erode((s.wm>.6).astype(np.uint8),np.ones((7,7)))==0;ix=distance_transform_edt(bg,return_distances=False,return_indices=True);s.pw=pw[ix[0],ix[1]]
        s.x=(s.P[:,0]-s.c[0])*s.sc+s.W2/2;s.y=s.H2/2-(s.P[:,1]-s.c[1])*s.sc
    def at(s,x=None,y=None):return np.clip(samp(s.pw,s.x if x is None else (x-s.c[0])*s.sc+s.W2/2,s.y if y is None else s.H2/2-(y-s.c[1])*s.sc),0,1)
    def through(s,parts):
        """front painting on the back of the same part"""
        fi,_,_,_=view(s.V,s.F,0,0,s.H,s.c,s.W2,s.H2);fp=np.where(fi>=0,s.L[np.maximum(fi,0)],-1);xi=np.clip(s.x.astype(int),0,s.W2-1);yi=np.clip(s.y.astype(int),0,s.H2-1);ok=np.zeros(len(s.P),bool)
        for p in parts:k=s.part==p;e=cv2.erode((fp==p).astype(np.uint8),np.ones((5,5)))>0;ok|=k&e[yi,xi]&(s.wm[yi,xi]>.6)
        return ok
    def match(s,k,q):
        """old colours of texels k mapped onto the painting's tones seen on texels q"""
        a=np.percentile(lum(s.old[q]),np.linspace(1,99,33));b=np.percentile(lum(s.paint[q]),np.linspace(1,99,33));a=np.maximum.accumulate(a+np.arange(33)*1e-6);ti=s.paint[q].mean(0);ti=ti/lum(ti);l=lum(s.old[k]);l2=np.interp(l,a,b);return l2[:,None]*ti[None],b
    def relief(s,yaws=(180,90,-90,0),Hm=1.95,H_=2600,W_=1700,wd=.0030,cen=(0,.9,0)):
        """+ on raised edges, - in the creases beside them; from the depth picture of each side, one part at a time so that nothing in front leaves an outline"""
        n=len(s.P);acc=np.zeros(n);wt=np.full(n,1e-3);sc=H_/Hm;parts=np.unique(s.L)
        for yw in yaws:
            for p in parts:
                sel=np.flatnonzero(s.L==p);t=np.flatnonzero(s.part==p);i,b,zb,(r,u,vd)=view(s.V,s.F[sel],yw,0,Hm,cen,W_,H_)
                k=(i>=0).astype(np.float32);ys,xs=np.where(i>=0)
                if not len(ys):continue
                y0,y1,x0,x1=max(ys.min()-20,0),min(ys.max()+21,H_),max(xs.min()-20,0),min(xs.max()+21,W_);K=k[y0:y1,x0:x1];Z=np.where(K>0,zb[y0:y1,x0:x1],0).astype(np.float32);loc=G(Z,wd*sc)/(G(K,wd*sc)+1e-3);d=(Z-loc)*K;h=np.clip(d,-.004,.004)/.004*np.exp(-(np.maximum(np.abs(d)-.006,0)/.004)**2)
                q=s.P[t]-np.array(cen);x=(q@r)*sc+W_/2-x0;y=H_/2-(q@u)*sc-y0;fc=s.N[t]@-vd;dep=q@-vd;xi=np.clip(x.astype(int),0,x1-x0-1);yi=np.clip(y.astype(int),0,y1-y0-1);vis=np.abs(Z[yi,xi]-dep)<.006;w=ss(.10,.7,fc)*vis;acc[t]+=samp(h.astype(np.float32),x,y,cv2.INTER_LINEAR)*w;wt[t]+=w
        return acc/wt
    def rim(s,part,ref,out=.2,box=None,minlen=.35,smooth=.028):
        """points along the border between the outer cloth and its lining. ref(P)->outward direction"""
        k=np.flatnonzero(s.L==part);F=s.F[k];V=s.V;fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-12;c=V[F].mean(1);o=(fn*ref(c)).sum(1)>out
        from parts import adj
        a,b,e=adj(F,len(V));q=o[a]!=o[b];p=V[e[q]];
        if box is not None:p=p[box(p.mean(1))]
        # only long borders: small ones belong to cords, pouch and plates
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import connected_components as cc
        kk=np.round(p.reshape(-1,3)*1e5).astype(np.int64);_,g=np.unique(kk,axis=0,return_inverse=True);g=g.reshape(-1,2);_,l=cc(coo_matrix((np.ones(len(g)),(g[:,0],g[:,1])),(g.max()+1,)*2),directed=False);ln=np.bincount(l[g[:,0]],np.linalg.norm(p[:,0]-p[:,1],axis=1));p=p[ln[l[g[:,0]]]>minlen]
        t=np.linspace(0,1,9)[None,:,None];P=(p[:,:1]*(1-t)+p[:,1:]*t).reshape(-1,3);r=np.random.default_rng(0).permutation(len(P));tr=cKDTree(P);P=np.array([P[i].mean(0) for i in tr.query_ball_point(P,smooth,workers=4)]) if smooth else P;return cKDTree(P)
    def show(s,c,views,out,**kw):
        from sv import sv;sv(s.hero,c.astype(np.float32),views,out,m=s.m,**kw)
def noise1(x,per,seed):
    """smooth periodic 1-D noise, period per (integer)"""
    r=np.random.default_rng(seed).normal(size=per);x=np.mod(x,per);i=np.floor(x).astype(int);t=x-i;t=t*t*(3-2*t);return r[i%per]*(1-t)+r[(i+1)%per]*t
def noise3(P,f,seed):
    rng=np.random.default_rng(seed);T=rng.normal(size=(32,32,32)).astype(np.float32);q=P*f+rng.uniform(0,9,3);i=np.floor(q).astype(int);t=q-i;t=t*t*(3-2*t);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+T[(i[:,0]+a)%32,(i[:,1]+b)%32,(i[:,2]+c)%32]*(t[:,0] if a else 1-t[:,0])*(t[:,1] if b else 1-t[:,1])*(t[:,2] if c else 1-t[:,2])
    return o
def ramp(v,ps,cs):
    cs=np.array(cs,float);return np.stack([np.interp(v,ps,cs[:,k]) for k in range(3)],1)
def webp(a,q,path,sz=None):
    if sz:a=cv2.resize(a,sz,interpolation=cv2.INTER_AREA)
    b=io.BytesIO();Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(b,'WEBP',quality=q,method=6);open(path,'wb').write(b.getvalue());return len(b.getvalue())
def finish(s,c,glow,rough,metal,ao_amt=.85,q=86,skin=None):
    """contact shade, padding, three textures"""
    S,m,P,N=s.S,s.m,s.P,s.N;bvh(s.V[s.F]);k=np.zeros((S,S),bool);k[::2,::2]=True;idx=np.flatnonzero(k[m]);a=ao(P[idx],N[idx],40,[.03,.16]);A=np.full((S//2,S//2,2),np.nan,np.float32);yy,xx=np.nonzero(m);A[yy[idx]//2,xx[idx]//2]=a;ix=distance_transform_edt(np.isnan(A[...,0]),return_distances=False,return_indices=True);A=A[ix[0],ix[1]];A=cv2.resize(G(A,1.),(S,S))[m]
    n0=.5+.5*ss(.10,.75,A[:,0]);f0=.62+.38*ss(.05,.70,A[:,1]);amt=np.where(s.w>.5,.30,ao_amt);c=c*(1-amt+amt*n0*f0)[:,None];ix=distance_transform_edt(~m,return_distances=False,return_indices=True)
    def full(v):o=np.zeros((S,S)+v.shape[1:],np.float32);o[m]=v;return o[ix[0],ix[1]]
    C,E,R=np.clip(full(c),0,1),np.clip(full(glow),0,1),np.stack([full(A[:,1]*.5+.5),full(rough),full(metal)],2);h=s.hero;print('colour',webp(C,q,f'{h}-map.webp'),'glow',webp(E,82,f'{h}-emi.webp',(1024,1024)),'surface',webp(R,80,f'{h}-orm.webp',(512,512)));np.save(f'final-{h}.npy',C);np.save(f'glow-{h}.npy',E);return C,E
