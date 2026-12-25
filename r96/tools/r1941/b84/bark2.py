"""껍질 결: 원화 띠 넷(a b c d)을 줄기를 따라 곧게 떠서 차례로 잇고, 다른 줄기의 그늘·빈 곳은 다른 띠의 성한 결로 녹여 덮는다.
뿌리 한 바퀴에 띠 여러 줄을 나란히 둘러(원화의 '여러 올이 꼬인' 결) 사이마다 어두운 골을 파고, 비스듬히 밀어 올이 줄기를 감고 돌게 한다. 위가 밝고 아래가 어두운 명암은 꼭짓점 빛깔이 맡는다."""
import numpy as np,cv2,os
import bark as BK
L9=np.array([.3,.59,.11],np.float32);W9=1016;PM=2.05/1016
def one(k,ov,h,sq=1.):
    l=BK.strip(k,L=64)[1]/600.;L=int(round(l/PM/sq));o=BK.strip(k,L=L*2,H=h*2,over=ov)[0].astype(np.float32);o=cv2.resize(o,(L,h),interpolation=cv2.INTER_AREA);c=int(L*.05);o=o[:,c:L-c];g=o@L9;m=cv2.GaussianBlur(g,(0,0),16,sigmaY=h*.25);o=o*(np.clip(60/np.maximum(m,12),.5,2.2)**.74)[...,None];g=o@L9
    b=cv2.GaussianBlur((g<13).astype(np.float32),(0,0),4.);b=np.clip((b-.30)/.22,0,1);return o,cv2.GaussianBlur(cv2.dilate(b,np.ones((5,5))),(0,0),3.)
def chain(L,x=36):
    O,M=L[0]
    for q,m in L[1:]:w=np.linspace(0,1,x,dtype=np.float32)[None,:];W=w[...,None];O=np.concatenate([O[:,:-x],O[:,-x:]*(1-W)+q[:,:x]*W,q[:,x:]],1);M=np.concatenate([M[:,:-x],M[:,-x:]*(1-w)+m[:,:x]*w,m[:,x:]],1)
    w=np.linspace(0,1,x,dtype=np.float32)[None,:];W=w[...,None];O=np.concatenate([O[:,-x:]*(1-W)+O[:,:x]*W,O[:,x:-x]],1);M=np.concatenate([M[:,-x:]*(1-w)+M[:,:x]*w,M[:,x:-x]],1)   # 끝과 처음도 이어 붙여 어디서 끊어도 이음매가 없게
    return O,M
def braid(Q,n,h,seed,turn):
    """n 올을 세로로 쌓아(둥글게 이어짐) 골을 파고 turn 바퀴만큼 비스듬히 민다"""
    rs=np.random.RandomState(seed);O=[];e=int(h*.22)
    S0=chain([Q['a'],Q['c'],Q['d'],Q['b']]);S1=chain([Q['c'],Q['b'],Q['a'],Q['d']]);N=min(S0[0].shape[1],S1[0].shape[1]);H=n*h;A=np.zeros((H,W9,3),np.float32);K=np.zeros((H,W9,1),np.float32);X=np.arange(W9);cr=np.zeros((H,W9),np.float32)
    ed=[(rs.rand()*6.28,rs.rand()*6.28,rs.rand()*6.28) for _ in range(n)];wv=lambda i:h*(.16*np.sin(X/W9*2*np.pi*3+ed[i%n][0])+.10*np.sin(X/W9*2*np.pi*7+ed[i%n][1])+.05*np.sin(X/W9*2*np.pi*17+ed[i%n][2]))
    for i in range(n):
        S,F=(S0,S1) if rs.rand()<.5 else (S1,S0);off=rs.randint(N);r=rs.rand()<.5;ix=(X+off)%N;jx=(ix+N//3)%N;a,m=S[0][:,ix],S[1][:,ix];b,mb=F[0][:,jx],F[1][:,jx];w=(m*(1-.7*mb))[...,None];q=a*(1-w)+b*w;q=q[:,::-1] if r else q;q=q[::-1] if rs.rand()<.35 else q;q=q*(.86+.28*rs.rand());lo,hi=wv(i),wv(i+1)
        p=cv2.copyMakeBorder(q,h//2,h//2,0,0,cv2.BORDER_REFLECT_101);yy=np.arange(-h//2,h+h//2,dtype=np.float32)
        for t,y in enumerate(yy):
            v=np.clip(np.minimum(y+.5-lo,h+hi-y-.5)/2.4+.5,0,1)[:,None].astype(np.float32);d=np.minimum(y+.5-lo,h+hi-y-.5);rr=int(i*h+y)%H;A[rr]+=p[t]*v;K[rr]+=v;cr[rr]=np.maximum(cr[rr],np.where(d>-3,np.exp(-(np.maximum(d,0)/(h*.085))**2),0))
    A=A/np.maximum(K,1e-3);A=A*(1-.62*cr[...,None]);Y,XX=np.mgrid[0:H,0:W9].astype(np.float32);B=cv2.copyMakeBorder(A,4,4,0,0,cv2.BORDER_WRAP);return cv2.remap(B,XX,((Y+turn*H*XX/W9)%H)+4,cv2.INTER_LINEAR)
def make(cache='/tmp/s84/bark2.npz',ov=.80):
    if not os.path.exists(cache):
        q={k:one(k,ov,62) for k in 'abcd'};q2={k:one(k,ov,56) for k in 'abcd'};T={f't{i}':braid(q,4,62,11+i*5,tu) for i,tu in enumerate((.8,-.7,1.,-1.,.6,-.9))};T['big']=braid(q2,7,56,77,.7);np.savez(cache,**{k:v.astype(np.float32) for k,v in T.items()})
    z=np.load(cache);return {k:z[k] for k in z.files}
if __name__=='__main__':
    import time;t=time.time();os.path.exists('/tmp/s84/bark2.npz') and os.remove('/tmp/s84/bark2.npz');T=make();print({k:v.shape for k,v in T.items()},round(time.time()-t,1),'초');cv2.imwrite('/tmp/s84/weave.jpg',np.clip(np.vstack([np.hstack([T['t0'],T['t1']]),np.hstack([T['big'],np.vstack([T['t2'],T['t3']])[:392]])]),0,255).astype(np.uint8)[...,::-1])
