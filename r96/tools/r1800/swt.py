"""R1800 거짓천국 근위천사 — 2D 원화(r1394/14)에서 천·손·가죽 줄을 곧게 펴서 뜬다."""
import sys,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,sharpen,spline
A=ROOT+'/r96/runtime-text/assets/r1394/14-false-heaven-sentry-angel/'
F=Art(A+'atk_down6.webp',512,0);S=Art(A+'idle_side4.webp',512,0);B=Art(A+'walk_up4.webp',512,1);T=Art(A+'atk_side6.webp',512,3)
SW={};mp=lambda x,y:(float(x),float(y))
def strip(name,art,pts,size=(72,300)):
    W,H=size;Q,L=spline([(*mp(x,y),h) for x,y,h in pts],H);C=Q[:,:2];T_=np.gradient(C,axis=0);T_/=np.linalg.norm(T_,axis=1,keepdims=True)+1e-9;N=np.stack([-T_[:,1],T_[:,0]],1);u=(np.arange(W)+.5)/W*2-1;o=-u[None]*Q[:,2:3]
    x=C[:,:1]+N[:,:1]*o;y=C[:,1:]+N[:,1:]*o;SW[name]=sharpen(np.clip(cv2.remap(art.fill,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE),0,255),.45,1.2)
strip('sleeve',S,[(260,224,11),(252,262,14),(262,288,14),(284,300,11)])
strip('sleeveL',F,[(304,262,8),(300,300,11),(296,345,14)])
strip('cuff',S,[(246,262,14),(270,272,10),(290,274,8)])
strip('hood',S,[(266,152,10),(262,166,11),(266,182,8)])
strip('rob',F,[(238,300,16),(236,345,18),(232,400,18),(240,445,14)])
strip('hand',F,[(277,253,4),(266,246,5),(252,237,4)],(40,120))
strip('fist',F,[(205,262,7),(204,277,7)],(50,60))
strip('feather',S,[(196,268,7),(188,310,8),(190,358,3)])
strip('feather2',S,[(212,212,8),(200,245,8),(196,275,5)])
strip('collar',F,[(222,176,5),(226,200,8),(250,222,6)])
strip('boot',S,[(252,462,8),(252,472,9),(250,482,6)],(72,90))
strip('shoe',S,[(236,474,6),(248,474,7),(258,476,6)],(60,120))
strip('pole',F,[(203,300,2.6),(203,360,2.6),(203,440,2.6)],(24,300))
SW['leg1']=SW['rob']
if __name__=='__main__':
    W=1200;im=np.full((700,W,3),60,np.uint8);x=y=h=0
    for n,c in SW.items():
        c=c.astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c;cv2.putText(im,n,(x,y+10),0,.38,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[:,:,::-1])
