import sys;sys.path[:0]=['/tmp/w/tex','/tmp/w/rig'];import os;os.chdir('/tmp/w/tex')
from soft import *
from PIL import Image
sys.argv=[sys.argv[0]]+sys.argv[1:];hero=sys.argv[1]
exec(open('/tmp/w/s/load.py').read().split("if __name__")[0])
g,P,N,U,F=load(f'/tmp/w/src1024/{hero}-3d.glb');np.savez(f'/tmp/w/h/{hero}/raw.npz',P=P,N=N,U=U,F=F);print(P.shape,F.shape,P.min(0),P.max(0),json.dumps(g.j['materials'][0])[:500])
im=np.asarray(Image.open(f'/tmp/w/h/{hero}/tex0.webp').convert('RGB')).astype(np.float32)/255;print(im.shape)
Hh=(P[:,1].max()-P[:,1].min())*1.06;cy=(P[:,1].max()+P[:,1].min())/2;W=int(900*(P[:,0].max()-P[:,0].min()+.1)/Hh)*1
o=[];o2=[]
for yaw in(0,45,90,180,270):
    i,b,z,ax=view(P,F,yaw,0,Hh,(0,cy,0),W*2,1800);m=i>=0;c=np.full(i.shape+(3,),.62,np.float32);uv=(U[F[i[m]]]*b[m][...,None]).sum(1);c[m]=np.clip(tex(im,uv)*1.35,0,1)
    n=(N[F[i[m]]]*b[m][...,None]).sum(1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;a=np.radians(yaw);L=np.array([np.sin(a-.6)*.7,.6,np.cos(a-.6)*.7]);L/=np.linalg.norm(L);k=np.full(i.shape+(3,),.62,np.float32);k[m]=(.25+.65*np.clip(n@L,0,1)+.12*np.clip(n[:,1],-1,1))[:,None]
    f=lambda x:x.reshape(900,2,W,2,3).mean((1,3));o.append(f(c));o2.append(f(k))
Image.fromarray((np.clip(np.concatenate([np.concatenate(o,1),np.concatenate(o2,1)],0),0,1)*255).astype(np.uint8)).save(f'/tmp/w/s/{hero}-look0.jpg',quality=90)
