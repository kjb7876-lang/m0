"""게임용 그림 띠(칸이 네모가 아니고 작은 것, 예: r380/mobs/*.webp)를 큰 원화처럼 쓰는 Art. 칸에서 box=(x0,y0,한 변)만 떠서 512 칸으로 키운다.
Strip(시트 경로, 칸 폭, 몇째 칸, box, flip).h 는 512. 미리보기 도구(zoom.py·gs.sh)가 쓸 네모 시트는 save() 로 만든다."""
import sys,numpy as np,cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
from art import Art,AS
class Strip(Art):
    def __init__(s,path,cw,i,box,flip=False,n=512):
        a=np.asarray(Image.open(AS+path).convert('RGBA'))[:,cw*i:cw*(i+1)];x0,y0,m=box;q=np.zeros((m,m,4),np.uint8);X0,Y0=max(0,x0),max(0,y0);c=a[Y0:y0+m,X0:x0+m];q[Y0-y0:Y0-y0+c.shape[0],X0-x0:X0-x0+c.shape[1]]=c
        q=q[:,::-1] if flip else q;j=edt(q[...,3]<200,return_distances=False,return_indices=True);rgb=q[...,:3][j[0],j[1]].astype(np.float32)
        s.rgb=np.clip(cv2.resize(rgb,(n,n),interpolation=cv2.INTER_LANCZOS4),0,255).astype(np.float32);s.al=np.clip(cv2.resize(q[...,3].astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC),0,255).astype(np.uint8);s.h=n;s.lay={}
    def img(s):return np.dstack([s.rgb.astype(np.uint8),s.al])
def save(folder,**sheets):
    import os;os.makedirs(folder,exist_ok=True)
    for k,L in sheets.items():Image.fromarray(np.hstack([a.img() for a in L]),'RGBA').save(folder+'/'+k+'.webp',lossless=True)
