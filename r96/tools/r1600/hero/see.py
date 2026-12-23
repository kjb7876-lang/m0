# quick look at a mesh: from see import *; clay(V,F,col,views,out)
import sys;sys.path[:0]=['/tmp/w/tex','/tmp/w/rig'];import os;os.chdir('/tmp/w/tex')
from soft import *
from PIL import Image
def smoothn(V,F):
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V)
    for i in range(3):np.add.at(N,F[:,i],fn)
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-15),fn
def clay(V,F,col,views,out,W=520,H=880,cols=None,hgt=1.85,c=(0,.87,0),back=(1,.1,.1),flat=False):
    """col: None, per face (nf,3) or per vertex (nv,3)"""
    N,fn=smoothn(V,F);un=fn/(np.linalg.norm(fn,axis=1)[:,None]+1e-15);o=[]
    for v in views:
        yaw,el,h,cc=(list(v)+[None]*4)[:4];h=h or hgt;cc=cc or c;i,b,z,ax=view(V,F,yaw,el or 0,h,cc,W*2,H*2);m=i>=0;x=np.full(i.shape+(3,),.16,np.float32);f=i[m];n=(N[F[f]]*b[m][...,None]).sum(1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
        if flat:n=un[f]
        a=np.radians(yaw);e=np.radians(el or 0);D=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);L=np.array([np.sin(a-.6)*.7,.6,np.cos(a-.6)*.7]);L/=np.linalg.norm(L)
        k=(.30+.62*np.clip(n@L,0,1)+.10*n[:,1])[:,None];q=np.full((len(f),3),.8) if col is None else col[f] if len(col)==len(F) else (col[F[f]]*b[m][...,None]).sum(1);q=q*k;bk=(un[f]@D)<-.02;q=np.where(bk[:,None],np.array(back)*(.4+.6*np.abs(n@L))[:,None],q);x[m]=q;o.append(x.reshape(H,2,W,2,3).mean((1,3)))
    n=cols or len(o);o+=[np.zeros_like(o[0])]*((-len(o))%n);Image.fromarray((np.clip(np.concatenate([np.concatenate(o[k:k+n],1) for k in range(0,len(o),n)],0),0,1)*255).astype(np.uint8)).save(out,quality=90)
