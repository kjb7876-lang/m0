"""영웅 몸의 그림판을 3D 자리로 되짚는 표: 칸마다 (세모 번호, 자리, 법선, 부위). 한 번 만들어 두고 쓴다."""
import numpy as np,cv2,os
from scipy.ndimage import distance_transform_edt as edt
def bake(V,F,UV,N,size,out,flipv=False):
    if os.path.exists(out):q=np.load(out);return {k:q[k] for k in q.files}
    S=size;T=UV.astype(float)*S;idm=np.full((S,S),-1,np.int32);sh=4
    Q=np.round((T-.5)*(1<<sh)).astype(np.int32);e1=T[:,1]-T[:,0];e2=T[:,2]-T[:,0];ar=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]);a3=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);dn=ar/(a3+1e-9)
    for i in np.argsort(-dn):cv2.fillConvexPoly(idm,Q[i],int(i),cv2.LINE_8,sh)   # 그림판을 엉뚱하게 가로지르는 막음 조각을 먼저 깔고, 제 촘촘함의 조각이 덮는다
    ok=idm>=0;yy,xx=np.nonzero(ok);f=idm[yy,xx];a,b,c=T[f,0],T[f,1],T[f,2];p=np.stack([xx+.5,yy+.5],1);v0=b-a;v1=c-a;v2=p-a;d=v0[:,0]*v1[:,1]-v1[:,0]*v0[:,1];d=np.where(np.abs(d)<1e-9,1e-9,d);w1=(v2[:,0]*v1[:,1]-v1[:,0]*v2[:,1])/d;w2=(v0[:,0]*v2[:,1]-v2[:,0]*v0[:,1])/d;B=np.clip(np.stack([1-w1-w2,w1,w2],1),0,1);B/=B.sum(1,keepdims=True)
    P=np.zeros((S,S,3),np.float32);Nn=np.zeros((S,S,3),np.float32);P[yy,xx]=(V[F[f]]*B[...,None]).sum(1);Nn[yy,xx]=(N[F[f]]*B[...,None]).sum(1)
    dist,ix=edt(~ok,return_indices=True);P=P[ix[0],ix[1]];Nn=Nn[ix[0],ix[1]];idf=idm[ix[0],ix[1]]
    r=dict(id=idf,ok=ok,P=P,N=Nn,d=dist.astype(np.float32));np.savez(out,**r);return r
_g={}
def noise3(P,f,seed=0):
    """3차원 매끈한 잡음(-1~1). P 는 (…,3) 미터"""
    n=32
    if seed not in _g:_g[seed]=np.random.RandomState(seed).uniform(-1,1,(n,n,n)).astype(np.float32)
    G=_g[seed];q=P*f+100.5;i=np.floor(q).astype(np.int64);t=(q-i).astype(np.float32);t=t*t*(3-2*t);i%=n;j=(i+1)%n;o=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                w=(t[...,0] if a else 1-t[...,0])*(t[...,1] if b else 1-t[...,1])*(t[...,2] if c else 1-t[...,2]);o=o+w*G[(j if a else i)[...,0],(j if b else i)[...,1],(j if c else i)[...,2]]
    return o
def fbm(P,f,seed=0,o=4,g=.5):
    r=0;a=1;s=0
    for k in range(o):r=r+a*noise3(P,f*2**k,seed+k);s+=a;a*=g
    return r/s
