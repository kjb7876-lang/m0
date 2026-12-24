"""초천사의 웃는 가면 후광: 원화의 고리는 머리와 어깨에 가려 끊겨 있어, 고개를 꺾거나 쓰러질 때 잘린 끝이 드러난다.
무늬가 여덟 갈래로 되풀이되는 것을 써서, 뒤 원화(B)의 성한 윗부분을 90도·180도 돌려 이은 온전한 고리 하나를 만들고 여덟 원화가 함께 쓴다."""
import numpy as np,cv2
def ring(a,c,PX,R=.54,IN=.176,GOLD=.193,INK=(20,16,14),top=62.,mix=2.5):
    """a 원화(RGBA), c 고리 가운데, PX 1m 칸 수 → (고리만 그린 같은 크기 원화, 고리 자리)"""
    a=a.astype(np.float32);H,W=a.shape[:2];N=2880;Q=2;nr=int(R*PX*Q);th=np.radians(np.arange(N)/N*360-180)[None];r=np.arange(nr)[:,None]/float(Q)
    P=cv2.remap(np.dstack([a[...,:3]*(a[...,3:]/255.),a[...,3]]),(c[0]+r*np.sin(th)).astype(np.float32),(c[1]-r*np.cos(th)).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0)      # 편 고리: 가로 각도(-180~180), 세로 반지름
    d=np.arange(N)/N*360-180;take=lambda s:np.roll(P,int(round(s/360*N)),1)      # s 도 돌린 고리
    def w(lo,hi):return np.clip((d-lo)/mix+.5,0,1)*np.clip((hi-d)/mix+.5,0,1)
    o=take(0)*w(-top,top)[None,:,None]+take(90)*w(top,180-top)[None,:,None]+take(-90)*w(top-180,-top)[None,:,None]+take(180)*np.clip(1-w(top-180,180-top),0,1)[None,:,None]
    # 안쪽 가는 테: 머리에 닿아 끊기거나 검게 뭉친 데를 고리 전체의 가운데 값으로 고르게
    i0,i1=int(IN*PX*Q),int(GOLD*PX*Q);col=o[...,:3]/np.maximum(o[...,3:]/255.,.02);f=np.abs(d)<top
    for i in range(i0,i1):
        m=f&(P[i,:,3]>200)&(P[i,:,:3].mean(-1)>70);q=np.median(P[i,m,:3],0) if m.sum()>60 else None
        if q is not None:g=np.clip((col[i].mean(-1)-.55*q.mean())/(.3*q.mean()),0,1)*np.clip(o[i,:,3]/200-.2,0,1);col[i]=col[i]*g[:,None]+q[None]*(1-g[:,None])
        o[i,:,3]=255
    k=np.clip(1-(np.arange(nr)/Q-IN*PX-1.6)/1.4,0,1)[:,None,None];col=col*(1-k)+np.array(INK,np.float32)*k;o[...,3]*=np.clip((np.arange(nr)/Q-IN*PX)/1.2+.5,0,1)[:,None]
    y,x=np.mgrid[0:H,0:W].astype(np.float32);x-=c[0];y-=c[1];rr=np.hypot(x,y);tt=(np.degrees(np.arctan2(x,-y))+180)/360*N;pad=8;wrap=lambda z:np.concatenate([z[:,-pad:],z,z[:,:pad]],1)
    al=np.clip(o[...,3:],0,255)/255;z=wrap(np.dstack([col*al,al*255]).astype(np.float32));b=cv2.remap(z,(tt+pad).astype(np.float32),(rr*Q).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
    A=np.clip(b[...,3:],0,255);rgb=b[...,:3]/np.maximum(A/255.,.02);g=np.clip((A-90)/110,0,1);rgb=rgb*g+np.array(INK,np.float32)*(1-g);m=A[...,0]>100;n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=4)
    if n>2:big=1+int(np.argmax(s[1:,4]));near=cv2.dilate((l==big).astype(np.uint8),np.ones((3,3),np.uint8),iterations=2)>0;A=A*near[...,None];m=l==big
    e=cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5);return np.dstack([np.clip(rgb,0,255),A[...,0]]),(A[...,0]>8)&(e<4)
if __name__=='__main__':
    import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')];import seg as SG;from paths98 import OUT
    from joints import V as JV
    from PIL import Image
    p=SG.art('B');z=np.load(OUT+'/B_lab.npz');n=[str(x) for x in z['n']];own=z['l']==n.index('halo');a=p.astype(np.float32).copy();a[...,3]*=cv2.GaussianBlur(cv2.dilate(own.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.6)
    q,m=ring(a,JV['B']['halo'],JV['B']['PX']);c=JV['B']['halo'];R=214;q=q[c[1]-R:c[1]+R,c[0]-R:c[0]+R];Image.fromarray(np.clip(q,0,255).astype(np.uint8),'RGBA').save(sys.argv[1]);print(q.shape,m.sum())
