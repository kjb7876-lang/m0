"""뒤 원화(wu0)를 앞 원화(id0) 자리에 맞춘다: 특징점 → 닮음 변환 → 매끈한 휨(얇은 판) → 한 번 더. regb.py 를 돌리면 backart.npz 가 생긴다(앞 원화 칸 크기의 RGBA)"""
from paths28 import OUT9,ART9,HERE9
import sys,numpy as np,cv2
from PIL import Image
from scipy.interpolate import RBFInterpolator
rd=lambda n:np.asarray(Image.open(ART9+f'/{n}.png').convert('RGBA')).astype(np.float32)
def comp(a,bg=90):return a[...,:3]*a[...,3:]/255+bg*(1-a[...,3:]/255)
gray=lambda a:np.clip(comp(a).mean(-1),0,255).astype(np.uint8)
S=cv2.SIFT_create(9000,contrastThreshold=.012)
def match(ga,gb,near=None,ratio=.80):
    ka,da=S.detectAndCompute(ga,None);kb,db=S.detectAndCompute(gb,None);P=np.float32([k.pt for k in ka]);Q=np.float32([k.pt for k in kb])
    if near:      # 이미 거의 맞은 그림: 가까운 점끼리만 견준다
        out=[]
        for i,(p,d) in enumerate(zip(Q,db)):
            j=np.where(np.abs(P-p).max(1)<near)[0]
            if len(j)<1:continue
            e=np.linalg.norm(da[j]-d,axis=1);o=np.argsort(e)
            if e[o[0]]<235 and (len(o)<2 or e[o[0]]<.86*e[o[1]] or np.linalg.norm(P[j[o[0]]]-P[j[o[1]]])<2):out.append((i,j[o[0]]))
        return Q[[a for a,b in out]],P[[b for a,b in out]]
    m=cv2.BFMatcher().knnMatch(db,da,k=2);g=[p for p,q in m if p.distance<ratio*q.distance];return Q[[p.queryIdx for p in g]],P[[p.trainIdx for p in g]]
def warp(B,fx,fy):
    pm=B.copy();pm[...,:3]*=pm[...,3:]/255;o=cv2.remap(pm,fx.astype(np.float32),fy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0);o[...,:3]/=np.maximum(o[...,3:]/255,1e-3);return np.clip(o,0,255)
def field(P,Q,H,W,sm=60.):
    """앞 자리 Q → 뒤 자리 P 로 가는 매끈한 흐름"""
    _,k=np.unique(np.round(Q/3).astype(int),axis=0,return_index=True);P,Q=P[k],Q[k];f=RBFInterpolator(Q,P-Q,kernel='thin_plate_spline',smoothing=sm,neighbors=60);gy,gx=np.mgrid[0:H+8:8,0:W+8:8];d=f(np.c_[gx.ravel(),gy.ravel()].astype(float)).reshape(gy.shape+(2,)).astype(np.float32)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);dx=cv2.remap(d[...,0],xx/8,yy/8,cv2.INTER_LINEAR);dy=cv2.remap(d[...,1],xx/8,yy/8,cv2.INTER_LINEAR);return xx+dx,yy+dy
def run(n='wu0'):
    A,B=rd('id0'),rd(n);ga,gb=gray(A),gray(B);H,W=ga.shape;P,Q=match(ga,gb);M,inl=cv2.estimateAffine2D(P,Q,ransacReprojThreshold=9.);k=inl.ravel()>0;P,Q=P[k],Q[k];print('첫 짝',len(P))
    fx,fy=field(P,Q,H,W,200.);B1=warp(B,fx,fy)
    for r in range(3):
        P2,Q2=match(ga,gray(B1),near=14);d=P2-Q2;med=np.median(np.abs(d),0)
        # 이웃과 다르게 움직인 짝은 버린다
        from scipy.spatial import cKDTree
        t=cKDTree(Q2);_,j=t.query(Q2,k=min(12,len(Q2)));e=np.linalg.norm(d-np.median(d[j],1),axis=1);k=e<2.2;P2,Q2=P2[k],Q2[k];X=cv2.remap(fx.astype(np.float32),P2[:,0][None],P2[:,1][None],cv2.INTER_LINEAR)[0];Y=cv2.remap(fy.astype(np.float32),P2[:,0][None],P2[:,1][None],cv2.INTER_LINEAR)[0];print(r+1,'바퀴 짝',len(Q2),'어긋남 중앙값',np.median(np.linalg.norm(P2-Q2,axis=1)).round(2));fx,fy=field(np.c_[X,Y],Q2,H,W,[60,25,12][r]);B1=warp(B,fx,fy)
    return A,B1
if __name__=='__main__':
    A,B=run(*(sys.argv[1:2] or ['wu0']));np.savez_compressed(OUT9+'/backart.npz',im=B.astype(np.uint8));a,o=comp(A),comp(B);v=np.where(((np.add.outer(np.arange(a.shape[0])//60,np.arange(a.shape[1])//60))%2)[...,None]==0,a,o);Image.fromarray(np.clip(np.concatenate([a,v,o],1),0,255).astype(np.uint8)[40:900]).save(OUT9+'/n8.jpg',quality=92)
