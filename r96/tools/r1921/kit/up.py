"""512칸 원화를 k배로 키우며 먹선을 또렷하게: Lanczos + 결 방향 충격 거르개(coherence-enhancing shock filter)"""
import sys,cv2,numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
def bleed(a,thr=235):
    m=a[...,3]<thr
    if m.any() and not m.all():
        i=edt(m,return_distances=False,return_indices=True);b=a[i[0],i[1],:3];a=a.copy();a[...,:3]=np.where(m[...,None],b,a[...,:3])
    return a
def coh(img,sigma=5,str_sigma=5,blend=.5,it=3):
    h,w=img.shape[:2]
    for _ in range(it):
        g=cv2.cvtColor(img,cv2.COLOR_RGB2GRAY);e=cv2.cornerEigenValsAndVecs(g,str_sigma,3).reshape(h,w,3,2);x,y=e[:,:,1,0],e[:,:,1,1]
        gxx=cv2.Sobel(g,cv2.CV_32F,2,0,ksize=sigma);gxy=cv2.Sobel(g,cv2.CV_32F,1,1,ksize=sigma);gyy=cv2.Sobel(g,cv2.CV_32F,0,2,ksize=sigma);gvv=x*x*gxx+2*x*y*gxy+y*y*gyy;m=gvv<0
        k=np.ones((3,3),np.uint8);ero=cv2.erode(img,k);dil=cv2.dilate(img,k);im1=ero.copy();im1[m]=dil[m];img=np.uint8(img*(1-blend)+im1*blend)
    return img
def up(im,k=2.5,blend=.42,it=3,sharp=.35):
    a=np.asarray(im.convert('RGBA')).astype(np.float32);a=bleed(a);h,w=a.shape[:2];H,W=int(round(h*k)),int(round(w*k));c=cv2.resize(a[...,:3],(W,H),interpolation=cv2.INTER_LANCZOS4);al=cv2.resize(a[...,3],(W,H),interpolation=cv2.INTER_CUBIC);c=np.clip(c,0,255).astype(np.uint8);d=coh(c,3,5,blend,it).astype(np.float32);d=d+sharp*(d-cv2.GaussianBlur(d,(0,0),1.6))
    al=np.clip((al-128)*1.7+128,0,255)   # 가장자리를 또렷하게
    return Image.fromarray(np.dstack([np.clip(d,0,255),al]).astype(np.uint8),'RGBA')
if __name__=='__main__':
    f,i,o,k=sys.argv[1],int(sys.argv[2]),sys.argv[3],float(sys.argv[4]);im=Image.open(f).convert('RGBA');h=im.height;im=im.crop((i*h,0,i*h+h,h));up(im,k).save(o);print(o)
