"""card.py 의 조각 달기에 '자리마다 무게를 직접 적기'(W 가 함수일 때)를 더했다. 공용 파일은 그대로 두고 이 폴더에서만 쓴다"""
from paths27 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from card import *
class HCard(Card):
    def plate(s,n,v,slot,z,W,gs=15,**k):
        if not callable(W):return super().plate(n,v,slot,z,W,gs=gs,**k)
        q=s.D[n];Q,h,F,uv=grid(q,gs);X=Q+np.array([q['x0'],q['y0']])+np.array(k.get('off',(0,0)),float);w=W(X);kh=k.get('kh',1.);P=s.V[v](X);z_=z+h*kh
        fz=k.get('fz',0.)
        if fz:u=cv2.GaussianBlur(q['u'],(0,0),3.);z_=z_-fz*cv2.remap(u,np.clip(Q[:,0],0,q['im'].shape[1]-1).astype(np.float32)[None],np.clip(Q[:,1],0,q['im'].shape[0]-1).astype(np.float32)[None],cv2.INTER_LINEAR)[0]
        m={b:s.mat(v,b) for b in {b for x in w for b in x}};O=np.zeros_like(P);P=P+np.c_[np.zeros(len(P)),z_*math.tan(EL)];N=normals(np.c_[P,z_],F)
        for i,x in enumerate(w):
            A=np.zeros((2,2));t=np.zeros(2)
            for b,c in x.items():a,o=m[b];r=R2(a);A+=c*r;t+=c*(o-r@s.R.J[b][:2])
            O[i]=np.linalg.solve(A,P[i]-t);N[i,:2]=np.linalg.solve(A,N[i,:2]);N[i]/=max(np.linalg.norm(N[i]),1e-9)
        if N[:,2].sum()<0:F=F[:,[0,2,1]];N=-N
        s.M.add(np.c_[O,z_],F,s.at.uv(n,uv[:,0],uv[:,1]),w,N,(k.get('tint',1),)*3,0.,k.get('name') or n,slot=slot)
