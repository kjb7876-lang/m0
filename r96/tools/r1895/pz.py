"""pz.py <spec> <보기> <조각> x0,y0,x1,y1 [배율] : 다 지은 조각 한 장을 원화 자리 그대로 크게(초록 바탕, 눈금) → out/<spec>/pz_<보기>_<조각>.jpg"""
import sys;sys.path.insert(0,'/tmp/bk')
import bk,numpy as np,cv2
from PIL import Image
def view(B,v,p,box,s):
    q=B.one(v)[f'{p}_{v}'];im=q['im'].astype(np.float32);C=np.zeros((1200,1200,4),np.float32);k=q.get('k',1.) if isinstance(q,dict) else 1.;h,w=im.shape[:2];X,Y=int(q['x0'])+80,int(q['y0'])+80;C[Y:Y+h,X:X+w]=np.dstack([im[...,:3]*im[...,3:]/255,im[...,3]]);x0,y0,x1,y1=box
    u=cv2.resize(C[y0+80:y1+80,x0+80:x1+80],None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC);o=np.clip(u[...,:3]+np.array((60,140,70),np.float32)*(1-u[...,3:]/255),0,255).astype(np.uint8).copy()
    for x in range((x0//20+1)*20,x1,20):cv2.putText(o,str(x),(int((x-x0)*s)-10,10),0,.33,(255,255,255),1,cv2.LINE_AA);cv2.line(o,(int((x-x0)*s),12),(int((x-x0)*s),18),(255,255,255),1)
    for y in range((y0//20+1)*20,y1,20):cv2.putText(o,str(y),(0,int((y-y0)*s)+4),0,.33,(255,255,255),1,cv2.LINE_AA)
    cv2.putText(o,f'{p}_{v}',(6,o.shape[0]-8),0,.6,(255,240,90),2,cv2.LINE_AA);return o
if __name__=='__main__':
    B=bk.Boss(sys.argv[1]);O=[]
    for q in sys.argv[2:]:
        v,p,b=q.split(':');b=list(map(float,b.split(',')));O.append(view(B,v,p,tuple(int(x) for x in b[:4]),b[4] if len(b)>4 else 2.5))
    h=max(i.shape[0] for i in O);o=np.hstack([np.vstack([i,np.zeros((h-i.shape[0],i.shape[1],3),np.uint8)]) for i in O]);Image.fromarray(o).save(B.out+'/pz.jpg',quality=91);print(o.shape)
