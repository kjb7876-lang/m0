"""R1809 수렁 주문사 — 2D 원화(R1395 051)에서 재질 조각 뜨기"""
import sys,os
ROOT=os.environ.get('M0') or '/home/claude/m0'
sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,even,sharpen
A=ROOT+'/r96/runtime-text/assets/r1395/051-dist02-bog-spellbinder/'
F=Art(A+'walk_down4.webp',512,0);S=Art(A+'walk_side6.webp',512,0);B=Art(A+'walk_up4.webp',512,0);K=Art(A+'atk_down6.webp',512,3)
def hp(c,sig=14,k=1.12,keep=.35):
    """큰 얼룩을 빼고 결만 남긴다"""
    l=(c@np.array([.3,.59,.11])).astype(np.float32);b=cv2.GaussianBlur(l,(0,0),sig);m=np.median(l);n=m+(l-b)*k+(b-m)*keep;return np.clip(c*(n/np.maximum(l,8))[...,None],0,255)
def st(art,pts,hw,size,sh=.5,flat=True,**k):
    c,a,L=art.strip([(x,y,hw,hw) for x,y in pts],size);c=sharpen(c,sh,1.2);return hp(c,**k) if flat else c
SW={
 'hood1':st(F,[(268,174),(266,184),(258,194)],9,(150,190)),'hood2':st(S,[(284,180),(286,196),(280,216)],9,(150,260)),'hood3':st(B,[(270,176),(262,196),(256,214)],11,(150,230)),
 'cl1':st(S,[(250,290),(240,305),(228,322)],7,(110,230)),'cl2':st(F,[(270,318),(262,338),(252,358)],7,(110,260)),'cl3':st(B,[(262,275),(262,300),(262,330)],9,(120,300)),'cl4':st(B,[(280,280),(284,305),(288,325)],8,(120,260)),
 'cl5':st(S,[(240,380),(228,392),(214,402)],6,(110,230)),'cl6':st(B,[(240,290),(238,310),(238,335)],8,(120,260)),
 'moss1':st(F,[(205,252),(206,272),(208,292)],5,(80,220)),'moss2':st(S,[(213,250),(213,268),(212,284)],5,(80,200)),'moss3':st(F,[(304,250),(302,268),(298,288)],5,(80,200)),
 'dark':st(F,[(262,212),(262,228),(262,240)],6,(90,170)),
 'wood1':st(S,[(225,214),(227,228),(229,242)],5,(90,220)),'wood2':st(F,[(224,300),(230,322),(236,345)],4,(80,260)),'wood3':st(F,[(219,180),(213,166),(204,152)],5,(90,240)),
 'brass':st(S,[(214,196),(222,197),(230,196)],4,(60,130)),'gold':st(F,[(260,300),(261,304),(262,309)],3,(50,60)),
 'gourd':st(S,[(341,230),(342,236),(344,241)],4,(90,120)),'bone2':st(S,[(322,266),(334,260),(346,257)],3,(50,150)),
 'rope':st(F,[(244,254),(262,261),(282,254)],3,(44,220)),
}
if __name__=='__main__':
    W=1500;im=np.full((1000,W,3),60,np.uint8);x=y=h=0
    for n,c in SW.items():
        c=c.clip(0,255).astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c[:im.shape[0]-y-12];cv2.putText(im,n,(x,y+10),0,.38,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[:y+h+14,:,::-1])
