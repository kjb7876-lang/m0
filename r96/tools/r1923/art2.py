"""art2.py [보기…] : 70번 원화를 1280 그림판으로 뜨되, 다섯 배로 키워 먹선을 다듬은 뒤 반으로 줄여 계단 없는 가장자리를 얻는다(도구 art.py 와 같은 자리·같은 배율)"""
import sys,json,os;sys.path[:0]=['/tmp/b','/tmp/my']
import cv2,numpy as np
from PIL import Image,ImageDraw
from up import coh
from scipy.ndimage import distance_transform_edt as edt
D='/tmp/b70';J=json.load(open(D+'/src.json'))
def bleed(a,thr):
    m=a[...,3]<thr
    if m.any() and not m.all():i=edt(m,return_distances=False,return_indices=True);a=a.copy();a[m,:3]=a[i[0],i[1]][m][:,:3]
    return a
def board(im,k=5,out=1280):
    a=np.asarray(im).astype(np.float32);al=a[...,3];b=bleed(a,200)[...,:3];S=(a.shape[1]*k,a.shape[0]*k);c=np.clip(cv2.resize(b,S,interpolation=cv2.INTER_CUBIC),0,255)
    d=c.astype(np.uint8)
    d=cv2.bilateralFilter(d,7,14,3.)
    for blend,it,sg in ((.40,2,7),(.36,2,5)):d=coh(d,5,sg,blend,it)
    d=d.astype(np.float32);d=d+.30*(d-cv2.GaussianBlur(d,(0,0),2.6));d=d*.72+c*.28
    A=cv2.resize(al,S,interpolation=cv2.INTER_CUBIC);A=cv2.GaussianBlur(A,(0,0),k*.70);A=np.clip((A/255-.385)*4.2+.5,0,1)      # 계단진 둘레를 고르게, 가는 뼈·사슬이 깎이지 않게 문턱을 낮춘다
    q=np.dstack([np.clip(d,0,255)*A[...,None],A*255]);q=cv2.resize(q,(out,out),interpolation=cv2.INTER_AREA);m=q[...,3:]/255;rgb=q[...,:3]/np.maximum(m,1e-3)
    o=np.dstack([np.clip(rgb,0,255),np.clip(q[...,3],0,255)]).astype(np.uint8);o[...,:3][o[...,3]==0]=0;return Image.fromarray(o,'RGBA')
if __name__=='__main__':
    vs=sys.argv[1:] or list(J);T=[]
    for v in vs:
        q=J[v];im=Image.open(__import__('os').path.join(__import__('os').environ.get('SW_ART',''),q[0])).convert('RGBA');w=im.width/q[2];im=im.crop((round(q[1]*w),0,round(q[1]*w+w),im.height));o=board(im);o.save(D+f'/art/{v}.png',compress_level=1);T.append((v,o));print(v,o.getbbox(),flush=True)
