"""R1797 주사실 감시환각 — 2D 원화(r1395/054)에서 붕대 줄을 곧게 펴서 뜨고 좌우 윤곽 폭도 함께 잰다."""
import sys,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,sharpen,spline
A=ROOT+'/r96/runtime-text/assets/r1395/054-ep1a09-injection-room-watcher/'
F=Art(A+'walk_down4.webp',512,0);S=Art(A+'walk_side6.webp',512,0);B=Art(A+'walk_up4.webp',512,0)
SW={};WID={}
Z=1.;mp=lambda x,y:(float(x),float(y))      # 기준 그림이 시트 첫 칸 그대로라 자리를 옮길 것이 없다
def leg(name,art,pts,size,lo=.75,hi=1.45):
    """pts (x,y,반폭) 무릎→발끝. 줄마다 가운데에서 좌우로 윤곽까지 재어(반폭의 lo~hi 배) 그 폭 그대로 편다"""
    W,H=size;Q,L=spline([(*mp(x,y),h*Z) for x,y,h in pts],H);C=Q[:,:2];h=np.maximum(Q[:,2],1.2);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;Nn=np.stack([-T[:,1],T[:,0]],1);E=[]
    for sg in (1,-1):   # +N 이 그림의 왼쪽 칸
        e=np.zeros(H)
        for i in range(H):
            l=0.
            for k in np.arange(0,h[i]*hi+.01,.25):
                x,y=C[i]+sg*Nn[i]*k
                if art.al[int(np.clip(round(y),0,511)),int(np.clip(round(x),0,511))]<128:break
                l=k
            e[i]=np.clip(l,h[i]*lo,h[i]*hi)
        E.append(e)
    u=(np.arange(W)+.5)/W;o=E[0][:,None]*np.clip(1-2*u,0,1)*.93-E[1][:,None]*np.clip(2*u-1,0,1)*.93;x=C[:,:1]+Nn[:,:1]*o;y=C[:,1:]+Nn[:,1:]*o
    SW[name]=sharpen(np.clip(cv2.remap(art.fill,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE),0,255),.45,1.2);WID[name]=(E[0]/200/Z,E[1]/200/Z,L/200/Z)
# 붕대: 원화의 붕대 줄을 길이로 곧게 편다(가로 = 폭, 세로 = 길이)
def strip(n,art,pts,size=(72,420)):leg(n,art,pts,size,.8,1.12)
strip('wA',S,[(212,304,10),(240,308,11),(268,300,11),(292,284,10),(312,268,10),(334,260,9)])
strip('wB',S,[(186,352,11),(214,352,11),(244,350,14),(270,340,16),(292,318,15),(306,302,9)])
strip('wC',S,[(222,266,8),(246,268,8),(272,262,8),(300,258,6)])
strip('wD',S,[(176,372,11),(204,362,9),(232,368,8),(254,364,8),(272,350,8)])
strip('dA',S,[(196,336,8),(222,332,9),(252,322,8),(280,308,6)])
strip('dB',S,[(222,408,12),(250,402,13),(274,392,12),(294,376,9)])
strip('rib',S,[(312,268,10),(330,258,10),(350,252,8),(366,256,7)])
strip('tail',S,[(182,388,12),(186,408,13),(200,426,12),(210,440,8)])
strip('flap',S,[(247,160,10),(246,180,12),(248,204,11),(254,226,9),(260,244,4)])
strip('tie',S,[(160,214,7),(166,198,7),(184,194,7),(200,202,7),(214,212,7)])
SW['leg1']=SW['wA']
if __name__=='__main__':
    W=1400;im=np.full((1300,W,3),60,np.uint8);x=y=h=0
    for n,c in SW.items():
        c=c.astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c;cv2.putText(im,n,(x,y+10),0,.38,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[:,:,::-1])
