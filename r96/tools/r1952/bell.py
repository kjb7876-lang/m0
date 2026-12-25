"""나팔 아가리(앞 F)와 뒷면(B)을 온전한 원판으로: 손·두건에 가린 테는 성한 쪽 테를 원 둘레로 이어 채운다"""
import numpy as np,cv2,math
def rays(a,c,rx,ry,n=720,r0=.80,r1=1.12,m=128):
    th=np.arange(n)*2*np.pi/n;rr=np.linspace(r0,r1,m);X=(c[0]+rx*np.cos(th)[:,None]*rr).astype(np.float32);Y=(c[1]-ry*np.sin(th)[:,None]*rr).astype(np.float32);return th,rr,cv2.remap(a.astype(np.float32),X,Y,cv2.INTER_LINEAR)
def smooth_ring(v,ok,w=9):
    n=len(v);i=np.arange(n);g=i[ok];v=np.interp(i,np.r_[g-n,g,g+n],np.r_[v[g]]*1. if False else np.r_[v[g],v[g],v[g]]);k=cv2.getGaussianKernel(w*4+1,w)[:,0];return np.convolve(np.r_[v[-w*2:],v,v[:w*2]],k,'valid')
def fill_polar(P,ok):
    """각도 방향으로 빈 칸을 두 끝에서 거울처럼 접어 채우고 가운데에서 섞는다. P[각도,반지름,4], ok[각도]"""
    n=len(ok);O=P.copy();i=0
    if ok.all() or not ok.any():return O
    s=int(np.argmax(ok));idx=[(s+k)%n for k in range(n)];k=0
    while k<n:
        if ok[idx[k]]:k+=1;continue
        e=k
        while e<n and not ok[idx[e]]:e+=1
        L=e-k
        def good(q,step):
            q%=n;c=0
            while not ok[q] and c<n:q=(q+step)%n;c+=1
            return q
        for j in range(L):
            a=good(idx[k]-1-j,-1);b=good(idx[(e-1)%n]+1+(L-1-j),1);w=(j+.5)/L;w=w*w*(3-2*w);O[idx[k+j]]=P[a]*(1-w)+P[b]*w
        k=e
    return O
def bellF(a,lab):
    """F: 아가리 원판. 손이 쥔 두 자리만 채운다"""
    a=a.astype(np.float32);c=(445.,354.5);rx,ry=157.,161.;th,rr,P=rays(a,c,rx,ry);L=P[...,:3]@np.array([.3,.59,.11],np.float32)
    hand=np.isin(lab[0],[lab[1].index('handR'),lab[1].index('handL')]).astype(np.float32);_,_,H=rays(hand,c,rx,ry);ok=H[:,20:100].max(1)<.4
    g=np.diff(cv2.GaussianBlur(L,(1,5),0),axis=1);b=np.array([rr[30+int(np.argmin(q[30:115]))] for q in g]);md=np.median(b[ok]);ok2=ok&(np.abs(b-md)<.035);R=smooth_ring(b,ok2,8)      # 테의 바깥 끝
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]].astype(np.float32);dx=(xx-c[0])/rx;dy=(c[1]-yy)/ry;t=(np.arctan2(dy,dx)%(2*np.pi));q=np.hypot(dx,dy);Rm=np.interp(t.ravel(),np.r_[th,2*np.pi],np.r_[R,R[0]]).reshape(t.shape)
    own=q<Rm-.004;ok3=cv2.erode(ok.astype(np.uint8)[:,None],np.ones((9,1)))[:,0]>0;_,r2,Q=rays(a,c,rx,ry,r0=.0,r1=1.1,m=420);F=fill_polar(Q,ok3)
    bad=~ok3;w=np.interp(t.ravel(),np.r_[th,2*np.pi],np.r_[bad,bad[:1]].astype(float)).reshape(t.shape);w=w*np.clip((q-.70)/.08,0,1)
    fx=(q/1.1*419).astype(np.float32);fy=(t/(2*np.pi)*720).astype(np.float32);G=cv2.remap(np.vstack([F,F[:1]]),fx,fy,cv2.INTER_LINEAR);o=a.copy();w=cv2.GaussianBlur(w.astype(np.float32),(0,0),2.)[...,None];o[...,:3]=np.where(own[...,None],a[...,:3]*(1-w)+G[...,:3]*w,a[...,:3]);o[...,3]=np.where(own,255,o[...,3]);return o,own
def bellB(a,lab):
    """B: 나팔 뒷면. 보이는 위쪽 테를 둘레로 잇고 속은 테 안쪽 빛깔이 가운데로 어두워지게"""
    a=a.astype(np.float32);l,N=lab;W=(l==N.index('wpn'));c=(409.,322.);rx=ry=128.;th,rr,P=rays(a,c,rx,ry);_,_,M=rays(W.astype(np.float32),c,rx,ry);ok=(M[:,40:78].min(1)>.6);al=P[...,3];b=np.array([rr[int(np.nonzero(q>128)[0].max())] if (q>128).any() else 1. for q in al]);md=np.median(b[ok]);ok&=np.abs(b-md)<.03;R=smooth_ring(b,ok,10)
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]].astype(np.float32);dx=(xx-c[0])/rx;dy=(c[1]-yy)/ry;t=(np.arctan2(dy,dx)%(2*np.pi));q=np.hypot(dx,dy);Rm=np.interp(t.ravel(),np.r_[th,2*np.pi],np.r_[R,R[0]]).reshape(t.shape);own=q<Rm-.004
    ok3=cv2.erode(ok.astype(np.uint8)[:,None],np.ones((7,1)))[:,0]>0;F=fill_polar(P,ok3);m9=np.median(F,0)[None];lo=cv2.GaussianBlur(np.vstack([F,F,F]),(1,361),60)[720:1440];lo=m9+.5*(lo-lo.mean(0)[None]);kr=np.clip((rr-.89)/.03,0,1)[None,:,None];F=F*kr+lo*(1-kr)
    s=np.clip((q-.80)/(1.12-.80),0,1);G=cv2.remap(np.vstack([F,F[:1]]),(np.clip(s,.12,1)*127).astype(np.float32),(t/(2*np.pi)*720).astype(np.float32),cv2.INTER_LINEAR)[...,:3]
    base=np.median(F[:,14:34,:3].reshape(-1,3),0);k=np.clip((q-.55)/.35,0,1)[...,None];inner=base*(.55+.45*np.clip(q/.85,0,1))[...,None];o=a.copy();col=inner*(1-k)+G*k;o[...,:3]=np.where(own[...,None],col,a[...,:3]);o[...,3]=np.where(own,255,o[...,3]);return o,own
