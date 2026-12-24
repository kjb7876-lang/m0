"""R1794 기억 운반거미 — 2D 원화(r1452/03)에서 다리·송곳니를 곧게 펴서 뜬다. 다리는 원화의 좌우 윤곽(마디 가시)도 함께 잰다."""
import sys,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,sharpen,spline
A=ROOT+'/r96/runtime-text/assets/r1452/03-memory-carrier-spider/'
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
T_=(72,384)
leg('leg1',F,[(209,340,3),(206,356,9),(194,384,9),(181,414,7),(176,436,6),(172,460,4.5),(174,487,1)],T_)
leg('leg1b',B,[(325,324,3),(328,342,9),(342,384,9),(356,414,7),(370,434,6),(383,455,4.5),(399,487,1)],T_)
leg('leg2',F,[(195,297,3),(190,312,9),(172,341,9),(160,365,7),(156,383,6),(150,403,4.5),(145,428,1)],T_)
leg('leg3',S,[(180,296,3),(172,308,8),(145,337,8),(130,365,7),(127,380,6.5),(120,408,4.5),(110,455,1)],T_)
leg('leg3b',S,[(167,264,3),(160,272,8),(143,283,8),(135,305,6),(120,335,5),(108,368,4),(99,400,1)],T_)
leg('leg4',B,[(189,335,3),(184,349,9),(160,378,9),(149,404,7),(147,420,6),(140,441,5),(133,484,1)],T_)
for n,a,p in (('fem1',F,[(247,371,8),(230,362,7),(213,356,8)]),('fem2',F,[(241,354,9),(217,328,8),(197,310,8)]),('fem3',F,[(228,325,7),(208,292,7),(194,268,7)]),('fem4',B,[(238,352,7),(214,346,6),(194,343,7)])):leg(n,a,p,(72,200),.9,1.15)
leg('fang',F,[(247,380,6),(244,394,6),(248,406,4),(258,414,1)],(64,180),.9,1.2)
leg('rib',F,[(209,250,3.2),(208,225,3.2),(213,205,3.2),(222,190,3),(238,172,2.6)],(48,256),.8,1.4)
if __name__=='__main__':
    W=1400;im=np.full((830,W,3),60,np.uint8);x=y=h=0
    for n,c in SW.items():
        c=c.astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c;cv2.putText(im,n,(x,y+10),0,.38,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[:,:,::-1])
