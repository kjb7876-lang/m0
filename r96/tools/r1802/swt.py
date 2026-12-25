"""R1802 검은 실의 외부 신호 — 2D 원화(r1395/058)에서 놋쇠·이끼 낀 쇠·용수철 조각을 뜨고, 앞 그림과 (거울로 돌린) 뒤 그림을 준비한다."""
import sys,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,sharpen,spline
A=ROOT+'/r96/runtime-text/assets/r1395/058-ep1b01-black-thread-signal/'
S=Art(A+'walk_down4.webp',512,0);B=Art(A+'walk_up4.webp',512,0)
for k in ('rgb','al','fill'):setattr(B,k,getattr(B,k)[:,::-1].copy())   # 뒤 그림의 큰 원판을 앞 그림과 같은 쪽 어깨에 둔다
SW={};mp=lambda x,y:(float(x),float(y))
def strip(name,art,pts,size=(48,240)):
    W,H=size;Q,L=spline([(*mp(x,y),h) for x,y,h in pts],H);C=Q[:,:2];T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1,keepdims=True)+1e-9;N=np.stack([-T_[:,1],T_[:,0]],1);u=(np.arange(W)+.5)/W*2-1;o=-u[None]*Q[:,2:3]
    x=C[:,:1]+N[:,:1]*o;y=C[:,1:]+N[:,1:]*o;SW[name]=sharpen(np.clip(cv2.remap(art.fill,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE),0,255),.45,1.2)
strip('brass',S,[(157,265,5),(154,282,6),(158,298,6)])
strip('brass2',S,[(214,372,5),(235,381,5),(252,384,5)])
strip('olive',S,[(146,230,4),(138,247,4),(146,258,4)],(40,120))
strip('spring',S,[(164,238,8),(153,254,8)],(48,100))
strip('wire',S,[(172,242,1.2),(186,256,1.2)],(24,120))
SW['leg1']=SW['brass']
if __name__=='__main__':
    im=np.full((280,700,3),60,np.uint8);x=0
    for n,c in SW.items():
        c=c.astype(np.uint8);im[12:12+c.shape[0],x:x+c.shape[1]]=c;cv2.putText(im,n,(x,10),0,.38,(255,255,0));x+=c.shape[1]+6
    cv2.imwrite('sw.png',im[:,:,::-1])
