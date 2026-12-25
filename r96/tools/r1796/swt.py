"""R1796 피냄새 추적자 — 2D 원화(r1395/052)에서 다리·목·나팔을 곧게 펴서 뜨고 좌우 윤곽 폭도 함께 잰다."""
import sys,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,sharpen,spline
A=ROOT+'/r96/runtime-text/assets/r1395/052-dist03-scent-tracker/'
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
leg('lf',F,[(166,336,17),(152,366,19),(132,388,20),(126,404,19),(138,424,16),(140,442,15),(133,462,12),(134,476,9),(147,481,5),(163,487,1)],(96,420),.8,1.25)
leg('lfs',S,[(252,378,17),(276,400,16),(298,414,15),(312,422,14),(318,440,12),(326,462,9),(330,474,8),(341,478,6),(351,487,1)],(96,420),.8,1.25)
leg('lh',B,[(176,352,17),(174,378,19),(174,402,21),(168,424,22),(164,446,16),(158,466,13),(160,480,8),(172,479,5),(186,481,1)],(96,420),.8,1.25)
leg('lhs',S,[(130,392,17),(110,410,16),(88,426,15),(72,440,12),(62,458,9),(60,473,9),(68,480,6),(78,487,1)],(96,420),.8,1.25)
leg('neck',S,[(272,340,20),(300,358,14),(322,376,12),(345,378,11),(364,362,11),(376,342,15),(390,326,16),(408,312,15)],(96,360),.8,1.25)
leg('stem',S,[(366,358,9),(385,358,11),(402,358,13)],(96,96),.8,1.25)
leg('beard',F,[(256,388,9),(252,410,10),(248,432,8),(244,452,5)],(64,160),.9,1.1)
def polar(name,art,c,R,d,size=(256,96)):
    """나팔 한 송이를 (둘레, 깊이)로 편다. 0 = 어두운 목구멍, 끝 = 주름진 테두리"""
    W,H=size;a=np.linspace(0,2*np.pi,W,endpoint=False);r=np.linspace(.04,.97,H)[:,None];x=d[0]*(1-r)+(c[0]+R[0]*np.cos(a))*r;y=d[1]*(1-r)+(c[1]-R[1]*np.sin(a))*r
    SW[name]=sharpen(np.clip(cv2.remap(art.fill,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE),0,255),.45,1.2)
polar('tr0',F,(260,308),(38,33),(260,321));polar('tr1',F,(218,360),(35,35),(227,355));polar('tr2',F,(301,361),(34,35),(290,355))
SW['leg1']=SW['lf']      # 투영 물감의 이름표(그림은 쓰지 않음)
if __name__=='__main__':
    W=1400;im=np.full((1300,W,3),60,np.uint8);x=y=h=0
    for n,c in SW.items():
        c=c.astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c;cv2.putText(im,n,(x,y+10),0,.38,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[:,:,::-1])
