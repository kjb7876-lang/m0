"""한 줄이 아닌 시트(칸이 네모가 아니거나 여러 줄)의 원화 한 칸 → 정사각 2배 그림의 Art. 1 m = 200 화소 자를 그대로 쓰게 두 배로 키운다."""
from art import *
class ArtX(Art):
    def __init__(s,path,cell,i=0,row=0,k=2,sharp=.35,flip=False):
        """cell=(칸 폭, 칸 높이), i = 칸, row = 줄. 정사각으로 만들며 좌우에 빈자리를 더한다. X0 = 원래 x 에 더해진 값(키운 뒤 화소)"""
        a=Image.open(AS+path+'.webp').convert('RGBA');w,h=cell;a=a.crop((w*i,h*row,w*i+w,h*row+h));n=max(w,h);q=Image.new('RGBA',(n,n));q.paste(a,((n-w)//2,n-h));p=np.asarray(q).astype(np.float32);al=p[...,3:]/255
        pm=np.dstack([p[...,:3]*al,p[...,3]]);b=cv2.resize(pm,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);b=np.clip(b,0,255);c=np.clip(b[...,:3]/np.maximum(b[...,3:]/255,1e-3),0,255);c=np.clip(c+(c-cv2.GaussianBlur(c,(0,0),1.6))*sharp,0,255)
        if flip:c=c[:,::-1].copy();b=b[:,::-1].copy()
        s.rgb=c.astype(np.float32);s.al=b[...,3].astype(np.uint8);s.h=n*k;s.lay={};s.X0=(n-w)//2*k;s.Y0=(n-h)*k
