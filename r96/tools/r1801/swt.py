"""R1801 일흔두 번째 인장 잔류체 — 2D 원화(r1395/059)에서 널빤지·천·가죽·속살을 곧게 펴서 뜬다."""
import sys,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,sharpen,spline
A=ROOT+'/r96/runtime-text/assets/r1395/059-ep1b01-signet-remnant/'
S=Art(A+'idle_side4.webp',512,0);B=Art(A+'walk_up4.webp',512,0);T=Art(A+'atk_side6.webp',512,3)
SW={};mp=lambda x,y:(float(x),float(y))
def strip(name,art,pts,size=(72,300)):
    W,H=size;Q,L=spline([(*mp(x,y),h) for x,y,h in pts],H);C=Q[:,:2];T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1,keepdims=True)+1e-9;N=np.stack([-T_[:,1],T_[:,0]],1);u=(np.arange(W)+.5)/W*2-1;o=-u[None]*Q[:,2:3]
    x=C[:,:1]+N[:,:1]*o;y=C[:,1:]+N[:,1:]*o;SW[name]=sharpen(np.clip(cv2.remap(art.fill,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE),0,255),.45,1.2)
strip('wood',S,[(207,262,13),(240,245,13),(268,232,12)])
strip('wood2',S,[(200,350,9),(225,365,13),(250,385,13)])
strip('wood3',B,[(150,392,8),(190,372,10),(215,355,8)])
strip('cloth',S,[(140,245,9),(118,310,14),(100,370,14),(72,425,12)])
strip('strap',S,[(308,254,6),(335,272,6),(346,296,6)],(40,160))
strip('metal',S,[(86,182,10),(108,194,10),(128,204,10)],(60,160))
strip('plate',S,[(180,258,12),(180,290,12)],(90,90))
strip('horn',S,[(78,172,6),(98,152,9),(125,140,7)],(50,160))
strip('flesh',T,[(240,343,8),(270,326,17),(305,302,18)],(90,200))
SW['leg1']=SW['wood']
if __name__=='__main__':
    im=np.full((330,1200,3),60,np.uint8);x=0
    for n,c in SW.items():
        c=c.astype(np.uint8);im[12:12+c.shape[0],x:x+c.shape[1]]=c;cv2.putText(im,n,(x,10),0,.38,(255,255,0));x+=c.shape[1]+6
    cv2.imwrite('sw.png',im[:,:,::-1])
