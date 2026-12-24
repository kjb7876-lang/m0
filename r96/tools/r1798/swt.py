"""R1798 갈망의 약병핵 — 2D 원화(r1395/055)에서 팔·다리·천·끈·유리를 곧게 펴서 뜨고 좌우 윤곽 폭도 함께 잰다."""
import sys,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,sharpen,spline
A=ROOT+'/r96/runtime-text/assets/r1395/055-ep1a09-vial-core/'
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
def strip(n,art,pts,size=(80,300),lo=.85,hi=1.12):leg(n,art,pts,size,lo,hi)
strip('arm',S,[(272,312,20),(246,322,20),(228,340,18),(220,360,15),(224,376,13),(232,386,12)],(96,380),.8,1.15)
strip('fist',S,[(228,382,14),(238,392,16),(246,402,12)],(96,120))
strip('legf',F,[(292,372,26),(296,394,25),(296,416,20),(297,434,18),(298,448,17)],(96,300),.8,1.1)
strip('shaft',S,[(176,428,19),(172,444,18),(168,458,18)],(96,140))
strip('boot',S,[(152,466,9),(168,464,12),(182,468,10),(196,474,7)],(72,180))
strip('tun',S,[(262,336,14),(266,356,16),(262,378,16),(254,400,14)],(96,260))
strip('chestF',F,[(262,320,16),(258,340,18),(262,362,18),(258,388,14)],(96,260))
strip('ragA',B,[(236,318,9),(230,345,10),(222,370,10),(208,392,6)])
strip('ragB',B,[(262,318,9),(258,345,10),(256,375,10),(250,402,6)])
strip('ragC',S,[(208,345,8),(192,365,9),(174,384,8),(154,400,5)])
strip('ragD',S,[(254,398,9),(240,412,9),(224,426,7),(210,436,4)])
strip('ragE',B,[(282,330,9),(288,352,9),(296,374,9),(304,392,6)])
strip('hood',S,[(318,284,14),(334,290,15),(330,306,14),(326,318,10)],(96,160))
strip('belt',S,[(212,282,7),(240,276,7),(270,270,7),(300,262,7),(318,260,7)],(48,420))
strip('strap',S,[(224,300,5),(214,326,5),(190,326,6)],(40,160)) if False else strip('strap',B,[(212,322,6),(240,310,6),(270,300,6)],(40,260))
strip('rope',S,[(222,226,4),(244,200,4),(268,180,4)],(24,160))
strip('cork',F,[(247,155,6),(260,154,7),(274,155,6)],(48,120))
strip('hose',S,[(248,268,5),(244,284,5),(256,292,5),(276,288,5),(292,290,5)],(32,220))
def patch(n,art,x0,x1,y0,y1,size):SW[n]=sharpen(np.clip(cv2.resize(art.fill[y0:y1,x0:x1],size,interpolation=cv2.INTER_LANCZOS4),0,255),.4,1.1)
patch('glT',F,238,282,180,230,(150,170));patch('glA',B,214,250,230,276,(150,190));patch('glB',B,270,304,238,268,(150,140));patch('face',S,338,358,286,314,(90,120))
SW['leg1']=SW['arm']
if __name__=='__main__':
    W=1400;im=np.full((1300,W,3),60,np.uint8);x=y=h=0
    for n,c in SW.items():
        c=c.astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c;cv2.putText(im,n,(x,y+10),0,.38,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[:,:,::-1])
