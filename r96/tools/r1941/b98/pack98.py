"""몸 + 매듭·끈·바늘 → 그늘 굽기 → GLB(동작은 motion98)"""
import sys,os,io;sys.path[:0]=['/tmp/s98','/tmp/h3','/tmp/kn4']
from body98 import *
from voxao import vox_ao
import hashlib
png=np.load('/tmp/s98/png.npy')
def split(V,F,UV,L):
    c=np.concatenate([F.reshape(-1,1).astype(float),np.round(UV.reshape(-1,2),6)],1);u,inv=np.unique(c,axis=0,return_inverse=True);vi=u[:,0].astype(int);Fn=inv.reshape(-1,3);lb=np.zeros(len(vi),int);lb[Fn.reshape(-1)]=np.repeat(L,3);return vi,u[:,1:],Fn,lb
vi,uv,Fn,lb=split(V,F,UV,L)
def slim(vi,uv,Fn,lb,target):
    """머리·손은 그대로 두고 옷과 갑옷만 줄인다(꼭짓점은 원래 것을 그대로 쓰니 무게도 그대로)"""
    import subprocess,hashlib;d='/tmp/s98/slim';os.makedirs(d,exist_ok=True);P=V[vi];N=kit.normals(V,F)[vi];hd=np.zeros(len(vi),bool);nmw=np.array([bn[b] for b in range(len(bn))]);hand=np.array([b[:2] in('ix','md','rg','pk','tb') or b.startswith('hand') for b in nmw]);top=wi[vi,0];lock=((lb==2)|(lb==3)|hand[top]).astype(np.uint8);ds=np.concatenate([Fn[:,[0,1]],Fn[:,[1,2]],Fn[:,[2,0]]]);a=np.concatenate([N,uv*4.],1).astype(np.float32);P.astype(np.float32).tofile(d+'/pos.bin');a.tofile(d+'/att.bin');Fn.astype(np.uint32).tofile(d+'/idx.bin');lock.tofile(d+'/lock.bin');print(subprocess.run(['node','/tmp/gt/slim98.mjs',d,str(target)],capture_output=True,text=True,cwd='/tmp/gt'));G=np.fromfile(d+'/idx2.bin',np.uint32).reshape(-1,3).astype(int);u,inv=np.unique(G,return_inverse=True);return vi[u],uv[u],inv.reshape(-1,3),lb[u],N[u]
TGT=int(os.environ.get('TRIS','27000'))
vi,uv,Fn,lb,N=slim(vi,uv,Fn,lb,TGT);P=V[vi];W=[{bn[wi[v,k]]:float(ww[v,k]) for k in range(4) if ww[v,k]>1e-4} for v in vi]
import parts98;P2,N2,U2,W2,F2,T2=parts98.build(R);png=parts98.tex(png);n0=len(P);P=np.vstack([P,P2]);N=np.vstack([N,N2]);uv=np.vstack([uv,U2]);W=W+W2;Fn=np.vstack([Fn,F2+n0]);lb=np.r_[lb,np.where(T2=='ndl',22,np.where(T2=='rib',21,20))]
def ao(P,N,F,cache):
    key=hashlib.sha1(np.round(P,4).tobytes()).hexdigest()
    if os.path.exists(cache) and str(np.load(cache)['k'])==key:return np.load(cache)['q']
    q=vox_ao(P,N,F,h=.011,far=.26);np.savez(cache,q=q,k=key);return q
q=ao(P,N,Fn,'/tmp/s98/ao.npz');s=np.clip(.40+.66*q,0,1.05);s=np.where(lb==2,np.maximum(s,.70),s);s=np.where(lb==22,1.35,s);s=np.where(lb==21,np.maximum(s,.8),s)
TI=np.concatenate([np.repeat(np.clip(.72*s,0,1)[:,None],3,1),np.where((lb==4)|(lb==9),.5,np.where(lb==0,.05,.22))[:,None]],1)
class Mx:SET=None
def out(path,clips,X,size=None):
    M=Mx();M.arrays=lambda:(P,N,uv,TI,W,Fn);b=io.BytesIO();im=Image.fromarray(png);im=im.resize((size,size),Image.LANCZOS) if size else im;im.save(b,'PNG',compress_level=1);return kit.glb(path,R,M,b.getvalue(),clips,X)
if __name__=='__main__':
    import motion98;only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None;clips,X,_=motion98.build(R,only=only);png=png;print(out('/tmp/gt/s98/root.glb',clips,X))
