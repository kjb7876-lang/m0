from sword2 import *
sys.path.insert(0,'/tmp/w/rig')
from mesh import corner_normals
Zs=G(Z,.0003)
def zat(x,y):
    q=px(x,y);u=np.clip(q[...,0].astype(int),0,W-1);v=np.clip(q[...,1].astype(int),0,H-1);return Zs[v,u]
P=[];F=[];n0=0
def add(p,f):
    global n0;P.append(np.asarray(p,float).reshape(-1,3));F.append(np.asarray(f,int).reshape(-1,3)+n0);n0+=len(P[-1])
def grid(p,flip=False,wrap=False):
    """p: rows x cols x 3"""
    r,c=p.shape[:2];i=np.arange(r*c).reshape(r,c);i2=np.c_[i,i[:,:1]] if wrap else i;a,b,d,e=i2[:-1,:-1],i2[1:,:-1],i2[1:,1:],i2[:-1,1:];f=np.r_[np.stack([a,b,d],-1).reshape(-1,3),np.stack([a,d,e],-1).reshape(-1,3)];add(p,f[:,::-1] if flip else f)
# blade: loft of break lines
ys=np.unique(np.r_[np.linspace(.17,.235,3),np.linspace(.235,.36,11),np.linspace(.36,1.16,15),np.linspace(1.16,1.30,8),np.linspace(1.30,1.509,26)])
bl=blade[blade[:,0]>=0];bl=bl[np.argsort(bl[:,1])];hw=lambda y:np.interp(y,bl[:,1],bl[:,0]);R=[]
for y in ys:
    w_=max(hw(y),2e-4);b=min(.030,w_*.92);w0=w_-b
    if y>1.30:   # bevel of a rounded tip: the distance map knows better
        c=np.linspace(0,w_,80);dd=D['blade'][np.clip(px(c,np.full(80,y))[:,1].astype(int),0,H-1),np.clip(px(c,np.full(80,y))[:,0].astype(int),0,W-1)];w0=c[dd>.0295].max() if (dd>.0295).any() else 0.
    f_=.0265*ss(.305,.345,y)*ss(1.262,1.16,y)*(1-.25*(y-.35));f_=min(f_,w0*.98);fi=max(f_-.0065,0);xs=np.array([-w_,-w0,-f_,-fi,0,fi,f_,w0,w_]);dv=D['blade'][np.clip(px(xs,np.full(9,y))[:,1].astype(int),0,H-1),np.clip(px(xs,np.full(9,y))[:,0].astype(int),0,W-1)]
    b=np.clip(np.r_[0,np.interp(np.clip(dv[1:-1],0,.03),[0,.03],[0,1]),0],0,1);zz=.0008+.0112*b;zz-=.0046*np.array([0,0,0,1,1,1,0,0,0])*(fi>1e-4)*(b>.98);R.append(np.c_[xs,np.full(9,y),zz])
R=np.array(R);grid(R,flip=True);grid(R*[1,1,-1])
for e in(0,8):q=np.stack([R[:,e],R[:,e]*[1,1,-1]],1);grid(q,flip=(e==8))
# guard: outer and inner curve, ridge between
for sg in(1,-1):
    n=len(gd);k=46;O=gd[:k];I_=gd[k-1:][::-1];t=np.linspace(0,1,34);f=lambda c,t:np.stack([np.interp(t*(len(c)-1),np.arange(len(c)),c[:,j]) for j in(0,1)],1);O=f(O,t);I_=f(I_,t);cols=[]
    for u in(0,.10,.26,.5,.74,.90,1.):
        q=O*(1-u)+I_*u;cols.append(np.c_[q[:,0],q[:,1],np.where((u==0)|(u==1),.0085,np.maximum(z_guard(np.minimum(D['guard'][np.clip(px(q[:,0],q[:,1])[:,1].astype(int),0,H-1),np.clip(px(q[:,0],q[:,1])[:,0].astype(int),0,W-1)],.05),0,0),.0085))])
    g=np.stack(cols,1)*[sg,1,1];grid(g,flip=(sg<0));grid(g*[1,1,-1],flip=(sg>0))
    for e in(0,6):q=np.stack([g[:,e],g[:,e]*[1,1,-1]],1);grid(q,flip=(sg>0)==(e==0))
def dome(c,rad,rings,seg,drop):
    a=np.linspace(0,2*np.pi,seg+1)[:-1]
    for s_ in(1,-1):
        g=[]
        for r in rings:x=c[0]+rad(a)[0]*r;y=c[1]+rad(a)[1]*r;g.append(np.c_[x,y,np.maximum(zat(x*.995,c[1]+(y-c[1])*.995),.012)])
        g.append(g[-1]-[0,0,drop]);g=np.array(g)*[1,1,s_];grid(g,flip=(s_<0),wrap=True)
def octa(a):
    s_,c_=np.sin(a),np.cos(a);k=1/np.maximum.reduce([np.abs(s_)/.0385,np.abs(c_)/.0500,(np.abs(s_)/.0385+np.abs(c_)/.0500)/1.42]);return s_*k,c_*k
dome(GEM,octa,[.001,.25,.42,.56,.66,.72,.86,.97],32,.016)
dome((0,-.292),lambda a:(np.sign(np.sin(a))*np.abs(np.sin(a))**.92*.0415,np.sign(-np.cos(a))*-1*np.abs(np.cos(a))**.92*.0465),[.001,.16,.27,.33,.47,.72,.9,1.],28,.0) if False else None
a=np.linspace(0,2*np.pi,33)[:-1];rim=np.c_[np.sign(np.sin(a))*np.abs(np.sin(a))**.92*.0415,-.292+np.sign(np.cos(a))*np.abs(np.cos(a))**.92*.0465]
for s_ in(1,-1):
    g=[]
    for r in(.001,.12,.22,.30,.335,.44,.66,.86,1.):q=(rim-[0,-.292])*r+[0,-.292];g.append(np.c_[q,np.where(r==1.,.010,np.maximum(zat(q[:,0],q[:,1]),.010))])
    g.append(np.c_[rim,np.full(32,0.)]);grid(np.array(g)*[1,1,s_],flip=(s_<0),wrap=True)
# grip: round, spiral ridge from the relief
yg=np.linspace(-.250,.090,58);a=np.linspace(0,2*np.pi,17)[:-1];g=np.array([np.c_[np.sin(a)*(rg(y)+(.0026*np.sin(np.pi*(((y*np.cos(.35)+np.sin(a)*.018*np.sin(.35)*.9)/.0215)%1))**.5 if -.226<y<.066 else 0)),np.full(16,y),np.cos(a)*(rg(y)+(.0026*np.sin(np.pi*(((y*np.cos(.35)+np.sin(a)*.018*np.sin(.35)*.9)/.0215)%1))**.5 if -.226<y<.066 else 0))] for y in yg]);grid(g,flip=False,wrap=True)
V=np.concatenate(P);T=np.concatenate(F);q=np.round(V*1e6);u,first,inv=np.unique(q,axis=0,return_index=True,return_inverse=True);V=V[first];T=inv.reshape(-1)[T];ar=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1);T=T[(ar>1e-11)]
_,k=np.unique(np.sort(T,1),axis=0,return_index=True);T=T[np.sort(k)]
CN=corner_normals(V,T,ang=30);UVs=np.stack([(V[T][...,1]-Y0)/(Y1-Y0),(np.clip(V[T][...,0],-XW,XW)+XW)/(2*XW)],2)
if __name__=='__main__':
    np.savez('sword-mesh.npz',V=V,F=T,CN=CN,UV=UVs);print('V',len(V),'F',len(T),V.min(0).round(3),V.max(0).round(3))
    from soft import *
    s=np.load('sword-tex.npz');C=s['col'];E=s['emi'];o=[];V2=V[:,[1,0,2]]*[1,-1,1];N2=CN[...,[1,0,2]]*[1,-1,1]
    for yaw,el,Hh,c,w in((0,0,.62,(.58,0,0),2000),(0,42,.62,(.58,0,0),2000),(25,25,.34,(.12,0,0),2000)):
        i,b,z,(r,u_,f)=view(V2,T,yaw,el,Hh,c,w*2,1240);m=i>=0;n=(N2[i[m]]*b[m][...,None]).sum(1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;fl=(n@-f)<0;n=np.where(fl[:,None],-n,n);k=np.clip(n@np.array([-.35,.62,.70]),0,1);h=np.clip(n@np.array([-.18,.33,.93]),0,1)**26;uv=(UVs[i[m]]*b[m][...,None]).sum(1);col=tex(C,uv)*(.42+.75*k[:,None])+h[:,None]*.16+tex(E,uv)*.5;a=np.full(i.shape+(3,),.22,np.float32);a[m]=np.where(fl[:,None],[0,1,0],col) if False else col;o.append(cv2.resize(a,(w,620),interpolation=cv2.INTER_AREA))
    Image.fromarray((np.clip(np.concatenate(o,0),0,1)*255).astype(np.uint8)).save('/tmp/w/s/sword3.jpg',quality=90)
