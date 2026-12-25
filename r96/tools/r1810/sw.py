"""R1810 피로 꿰맨 전령 — 2D 원화(R1395 053)에서 재질 조각 뜨기"""
import sys,os
ROOT=os.environ.get('M0') or '/home/claude/m0'
sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,sharpen
A=ROOT+'/r96/runtime-text/assets/r1395/053-dist04-stitched-herald/'
F=Art(A+'walk_down4.webp',512,0);S=Art(A+'walk_side6.webp',512,0);B=Art(A+'walk_up4.webp',512,0);K=Art(A+'atk_side6.webp',512,3)
def hp(c,sig=14,k=1.10,keep=.40):
    l=(c@np.array([.3,.59,.11])).astype(np.float32);b=cv2.GaussianBlur(l,(0,0),sig);m=np.median(l);n=m+(l-b)*k+(b-m)*keep;return np.clip(c*(n/np.maximum(l,8))[...,None],0,255)
def st(art,pts,hw,size,sh=.5,**k):c,a,L=art.strip([(x,y,hw,hw) for x,y in pts],size);return hp(sharpen(c,sh,1.2),**k)
SW={
 'cl1':st(B,[(262,300),(262,320),(262,345)],9,(130,260)),'cl2':st(B,[(262,185),(262,205),(262,225)],10,(140,260)),'cl3':st(S,[(262,215),(258,235),(255,255)],8,(120,260)),
 'cl4':st(F,[(258,225),(262,245),(268,262)],8,(120,230)),'cl5':st(B,[(255,250),(262,268),(270,285)],8,(120,230)),'cl6':st(S,[(260,300),(265,318),(270,335)],8,(120,240)),
 'leg1':st(F,[(236,365),(232,390),(230,420)],8,(120,300)),'leg2':st(S,[(287,370),(290,395),(294,425)],7,(110,300)),'leg3':st(B,[(280,380),(283,410),(285,440)],8,(120,300)),
 'hood1':st(B,[(262,150),(262,165),(262,185)],12,(170,240)),'hood2':st(S,[(258,160),(256,180),(254,200)],7,(110,250)),
 'hand':st(S,[(222,345),(218,358),(214,368)],4,(60,140)),'mask':st(F,[(254,165),(256,178),(258,190)],8,(110,170)),
 'cord':st(F,[(243,222),(252,238),(262,250)],2,(30,150)),'shoe':st(S,[(300,478),(315,482),(328,484)],4,(70,160)),
}
if __name__=='__main__':
    W=1500;im=np.full((1000,W,3),60,np.uint8);x=y=h=0
    for n,c in SW.items():
        c=c.clip(0,255).astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c[:im.shape[0]-y-12];cv2.putText(im,n+str(c.reshape(-1,3).mean(0).round().astype(int).tolist()),(x,y+10),0,.3,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[:y+h+14,:,::-1])
