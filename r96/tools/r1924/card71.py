"""카드 공방에 두 가지를 더한다(이 보스용).
① 옆 원화는 게임에서 카드가 늘 9~13도 돌아서서 보인다: 앞뒤 층이 벌어진 만큼 그림이 좌우로 어긋나지 않게 미리 되민다(PAR).
② 층의 깊이만큼 올려 둔 몫이 뼈가 크게 돌 때 함께 돌아 어깨·팔꿈치가 떨어지지 않게, 돈 만큼 뼈 자리를 되돌린다(Kin71)."""
import sys;sys.path[:0]=['/tmp/my','/tmp/pup','/tmp/kn4']
import math,card as CD,cmo as CM
from card import *
TE=math.tan(EL);PAR={}      # PAR[보기] = 카드가 도는 각도(도)
def lv(v,z):return np.array([-z*math.tan(math.radians(PAR.get(v,0.))),z*TE])
class Card71(CD.Card):
    def plate(s,n,v,slot,z,W,gs=15,p=4.,eps=7.,kh=1.,rel=0,tint=1.,off=(0,0),name=None,rad=None,flip=False,fz=0.,tv=None,cx=None,st=1.,web=None):
        """tv: 이 조각을 입는 원화(다른 원화에서 빌릴 때). flip: 좌우 거울(접는 축 cx 칸). st: 뼈 방향으로만 늘이고 줄이기(그 원화에서 앞뒤로 누워 짧아 보이는 만큼)"""
        q=s.D[n];Q,h,F,uv=grid(q,gs);w_=q['im'].shape[1]
        if flip:Q=Q.copy();Q[:,0]=w_-Q[:,0];off=(off[0]+2*(s.V[v].cx if cx is None else cx)-2*q['x0']-w_,off[1])
        X=Q+np.array([q['x0'],q['y0']])+np.array(off,float);P=s.V[v](X);z_=z+h*kh
        if st!=1.:j9,t9=s.pt[v][next(iter(W))];u9=nz(np.asarray(t9)-np.asarray(j9));al=(P-j9)@u9;P=P+((st-1)*np.maximum(al,0))[:,None]*u9
        if fz:u=cv2.GaussianBlur(q['u'],(0,0),3.);z_=z_-fz*cv2.remap(u,np.clip((w_-Q[:,0]) if flip else Q[:,0],0,w_-1).astype(np.float32)[None],np.clip(Q[:,1],0,q['im'].shape[0]-1).astype(np.float32)[None],cv2.INTER_LINEAR)[0]
        if isinstance(W,dict):w=[W]*len(P)
        else:
            L=list(W);px=s.V[v].PX;D=np.stack([segd(P,*(lambda a,o:(o,o+R2(a)@(s.R.T[b][:2]-s.R.J[b][:2])))(*s.mat(v,b))) for b in L]);k=np.array([(rad or {}).get(b,1.) for b in L])[:,None];w9=1/(D/k+eps/px)**p;w9/=w9.sum(0)
            if rel:
                e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.unique(np.vstack([e,e[:,::-1]]),axis=0);dg=np.maximum(np.bincount(e[:,0],minlength=len(P)),1)
                for _ in range(rel):S=np.zeros_like(w9.T);np.add.at(S,e[:,0],w9.T[e[:,1]]);w9=(.45*w9.T+.55*S/dg[:,None]).T
            if len(L)>4:lim=np.sort(w9,0)[-4];w9=np.where(w9>=lim,w9,0)
            w9=np.where(w9<.01,0,w9);w9/=w9.sum(0);w=[{L[j]:float(c[j]) for j in np.nonzero(c)[0]} for c in w9.T]
        if web:   # 겨드랑이 물갈퀴: 몸통과 맞닿은 선(원화 자리) 둘레의 점은 몸통 뼈를 따라가고 멀어질수록 제 뼈로 넘어간다 → 팔을 들어도 몸에서 떨어지지 않는다
            b9,L9,r0,r1=web;L9=[np.asarray(q,float) for q in L9];d9=np.full(len(X),1e9)
            for a_,b_ in zip(L9[:-1],L9[1:]):e_=b_-a_;t_=np.clip(((X-a_)@e_)/max(e_@e_,1e-6),0,1);d9=np.minimum(d9,np.hypot(*(X-a_-t_[:,None]*e_).T))
            k9=np.clip((d9-r0)/max(r1-r0,1e-6),0,1);k9=1-k9*k9*(3-2*k9);w=[({b9:1.} if k>.995 else x if k<.005 else {**{n:q*(1-k) for n,q in x.items() if n!=b9},b9:x.get(b9,0.)*(1-k)+float(k)}) for x,k in zip(w,k9)]
        m={b:s.mat(v,b) for b in {k for x in w for k in x}};O=np.zeros_like(P);t9=tv or v;A9=z_[:,None]*lv(t9,1.)[None]
        if tv and tv!=v and isinstance(W,dict) and len(W)==1:b=next(iter(W));A9=A9@R2(m[b][0]-s.mat(tv,b)[0]).T
        P=P+A9;N=normals(np.c_[P,z_],F)
        for i,x in enumerate(w):
            A=np.zeros((2,2));t=np.zeros(2)
            for b,k in x.items():a,o=m[b];r=R2(a);A+=k*r;t+=k*(o-r@s.R.J[b][:2])
            O[i]=np.linalg.solve(A,P[i]-t);N[i,:2]=np.linalg.solve(A,N[i,:2]);N[i]/=max(np.linalg.norm(N[i]),1e-9)
        P3=np.c_[O,z_]
        if N[:,2].sum()<0:F=F[:,[0,2,1]];N=-N
        s.M.add(P3,F,s.at.uv(n,uv[:,0],uv[:,1]),w,N,(tint,)*3,0.,name or n,slot=slot)
class Kin71(CM.Kin):
    """Z[보기][뼈] = 그 뼈에 달린 조각의 깊이. comp 가 참이면 돈 각도만큼 되민 자리를 돌려준다"""
    def __init__(s,C,Z):super().__init__(C,[]);s.Z=Z;s.comp=False;s.a0={v:{n:C.mat(v,n)[0] for n in s.bn} for v in C.pt}
    def solve(s,v,c):
        """c 에 더해 c['M'][뼈] = 그 뼈의 세상 회전(3×3)을 바로 줄 수 있다: 앞뒤 원화의 다리가 화면의 가로축으로 접힐 때 쓴다"""
        M=c.get('M') or {}
        if not M:Lq,Lp,W,P=super().solve(v,c)
        else:
            B=s.base[v];R=s.R;W={};P={};Lq={};Lp={}
            for n in s.bn:
                pa=R.P[n];a,p=B[n]
                if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);Lp[n]=P[n];continue
                o=np.r_[p,R.J[n][2]-R.J[pa][2]]
                if n=='hips':o=o+np.array([float(np.ravel(c.get('x',0.))[0]),float(np.ravel(c.get('y',0.))[0]),0.])
                if n in M:l=W[pa].T@M[n]
                else:
                    d=np.atleast_1d(np.asarray(c.get(n,0.),float));l=CM.Rz(math.degrees(a)+d[0])
                    if len(d)>1:l=CM.Ry(d[1])@CM.Rx(d[2] if len(d)>2 else 0)@l
                Lq[n]=l;Lp[n]=o;W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
        if not s.comp:return Lq,Lp,W,P
        Zv=s.Z.get(v,{});P2={};L2={}
        for n in s.bn:
            pa=s.R.P[n]
            if pa is None:P2[n]=P[n];L2[n]=Lp[n];continue
            q=P[n].copy();z=Zv.get(n)
            if z:L=lv(v,z);q[:2]+=L-R2(math.atan2(W[n][1,0],W[n][0,0])-s.a0[v][n])@L
            P2[n]=q;L2[n]=W[pa].T@(q-P2[pa])
        return Lq,L2,W,P2
