"""R1793 보랏빛 알집지기 — 2D 원화(r1395/049)에서 다리·송곳니를 곧게 펴서 뜬다. 다리는 원화의 좌우 윤곽(마디 가시)도 함께 잰다."""
import sys,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,sharpen,spline
A=ROOT+'/r96/runtime-text/assets/r1395/049-dist01-violet-eggnest-keeper/'
F=Art(A+'walk_down4.webp',512,0);S=Art(A+'walk_side6.webp',512,0);B=Art(A+'walk_up4.webp',512,0)
SW={};WID={}
Z=1.07;mp=lambda x,y:(256+(x-256)*Z,488+(y-488)*Z)      # 자리는 기준 그림(256,488 을 두고 1/1.07 로 줄인 것)에서 쟀다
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
T_=(72,384)
leg('leg1',F,[(179,331,9),(171,352,13),(157,378,13),(146,405,11),(141,430,9),(140,450,9),(143,468,6),(146,486,1.5)],T_)
leg('leg1b',F,[(331,328,9),(345,350,13),(356,375,14),(363,400,11),(366,425,10),(367,443,10),(366,463,7),(363,486,1.5)],T_)
leg('leg2',F,[(370,301,9),(385,320,13),(401,348,13),(415,372,12),(428,395,11),(434,418,9),(433,440,7),(430,465,1.5)],T_)
leg('leg2b',F,[(156,303,9),(141,322,14),(126,347,12),(110,373,11),(96,396,9),(91,414,8),(88,438,1.5)],T_)
leg('leg3',S,[(383,348,8),(394,368,11),(407,390,12),(418,412,11),(422,432,9),(418,450,6),(412,466,1.5)],T_)
leg('leg3b',S,[(207,370,10),(192,388,14),(172,408,12),(156,432,11),(147,450,9),(142,470,6),(141,486,1.5)],T_)
leg('leg4',B,[(193,318,9),(183,340,14),(173,365,13),(165,390,13),(163,415,12),(161,440,10),(163,463,7),(165,486,1.5)],T_)
leg('leg4b',B,[(343,315,9),(354,335,14),(362,360,13),(364,385,13),(362,410,10),(361,425,8),(351,451,1.5)],T_)
for n,a,p in (('fem1',F,[(214,360,12),(199,350,12),(181,336,9)]),('fem2',F,[(204,332,10),(186,319,11),(163,303,9)]),('fem3',F,[(318,340,10),(342,320,11),(366,302,9)]),('fem4',B,[(238,362,10),(216,340,10),(195,319,8)])):leg(n,a,p,(72,200),.95,1.1)
leg('fang',F,[(238,364,5),(238,376,8),(240,390,6),(245,404,1.2)],(64,180),.9,1.2)
def eye():
    y,x=np.mgrid[0:48,0:48]/24.-1;r=np.hypot(x,y);h=np.exp(-((x+.25)**2+(y+.35)**2)/.10);c=np.zeros((48,48,3),np.float32);c[:]=(120,44,176);c*=(1.1-.5*r)[...,None];c+=np.array([225,190,255.],np.float32)*h[...,None];return np.clip(c,0,255)
SW['eye']=eye()
if __name__=='__main__':
    W=1400;im=np.full((830,W,3),60,np.uint8);x=y=h=0
    for n,c in SW.items():
        c=c.astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c;cv2.putText(im,n,(x,y+10),0,.38,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[:,:,::-1])
