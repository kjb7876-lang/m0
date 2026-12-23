"""타락천사 기사 — 팔·갈퀴손·칼날·정강이: 원화(큰 그림)에서 두 가장자리 사이를 곧게 펴 띠로 뜬다"""
import sys
from art4 import *
from kit import cat
CO=A
STRIP={ # 이름:(왼 가장자리, 오른 가장자리, 크기, 밝기 목표, 고르기)
 'amF':("404,412 398,425 395,440 392,456 390,472 389,488 388,502 385,514 382,527","438,418 437,432 435,446 429,460 425,474 418,490 414,502 412,514 412,527",(80,232),100,.15),
 'vnF':("604,470 616,483 630,493 643,505 653,519 661,533 667,546","630,464 640,478 650,489 659,498 667,512 675,526 682,538",(72,208),92,.15),
 'vnC':("682,556 688,568 693,580 696,592 695,602 690,610 685,621","692,548 699,562 706,576 708,585 704,598 703,608 695,614 687,622",(48,160),92,.15),
 'swB':(None,None,(64,640),0,0),
 'shR':("305,800 298,820 293,835 290,850 284,865 277,880 271,895 268,908 263,920 263,935 262,950 264,962","345,806 337,822 331,838 324,852 318,866 316,880 312,895 310,908 311,920 311,935 314,948 319,960",(112,300),96,.15),
 'shL':("640,672 645,695 648,715 652,740 657,770 662,790 668,805 676,830 680,850 687,870 686,886","691,664 692,690 697,712 700,735 702,770 706,798 712,818 718,838 727,858 733,872 740,882",(112,400),96,.15),
 'hdR':("385,526 379,540 373,555 375,570 384,583","411,526 415,540 418,555 412,567 398,580",(64,112),92,.15),
}
def edges():
    """칼날: 원화의 두 날 선을 같은 축 자리끼리 짝짓는다(날 안쪽으로 조금 들여 배경이 묻지 않게)"""
    L=np.array([(412.5,600),(490,692.5),(580,802.5),(627.5,860),(667.5,909.5)],float);Rr=np.array([(432.5,585),(520,697.5),(605,810),(642.5,867.5),(668.2,908.6)],float);a0=(L[0]+Rr[0])/2;d=np.array([668.,909.])-a0;ln=np.linalg.norm(d);d/=ln
    def at_(E,s):t=(E-a0)@d;return np.stack([np.interp(s*ln,t,E[:,0]),np.interp(s*ln,t,E[:,1])],-1)
    s=np.linspace(0,.925,24);l=at_(L,s);r=at_(Rr,s);c=(l+r)/2;return c+(l-c)*.90,c+(r-c)*.90
def strip2(n):
    r,b,(W,H),t,k=STRIP[n]
    if n=='swB':r,b=edges()
    else:r=P(r);b=P(b)
    v=(np.arange(H)+.5)/H;a=((np.arange(W)+.5)/W)[None,:];p=cat(np.array(r),v*(len(r)-1))[:,None,:];q=cat(np.array(b),v*(len(b)-1))[:,None,:];xy=p*(1-a[...,None])+q*a[...,None]
    c=np.clip(cv2.remap(CO.fill,xy[...,0].astype(np.float32),xy[...,1].astype(np.float32),cv2.INTER_LANCZOS4),0,255)
    if t:c=even(c,np.ones((H,W)),t,k)
    if n in('shL','shR'):m_=c.reshape(-1,3).mean(0);c=m_+(c-m_)*.84   # 정강이 띠의 흑백 줄무늬를 원화 게임 그림만큼 눌러 눈이 다리로 쏠리지 않게
    return sharpen(c,.4 if n=='swB' else .5 if n in('shL','shR') else .22,.9)
if __name__=='__main__':
    im=Image.new('RGB',(1900,1320),(120,118,116));d=ImageDraw.Draw(im);x=4
    for n in STRIP:
        c=strip2(n);h,w=c.shape[:2];s=2;im.paste(Image.fromarray(np.clip(c*1.3,0,255).astype(np.uint8)).resize((w*s,h*s),Image.LANCZOS),(x,20));d.text((x,4),n,fill=(255,255,0));x+=w*s+14
    y=940
    import art4
    x=4
    for n in [k for k in art4.LAME if k[:2] in('lU','lF')]:
        c,m=art4.cutlame(n);c=np.rot90(c,1);m=np.rot90(m,1);h,w=m.shape;s=2;im.paste(Image.fromarray(np.clip(c*1.3,0,255).astype(np.uint8)).resize((w*s,h*s),Image.LANCZOS),(x,y),Image.fromarray((m*255).astype(np.uint8)).resize((w*s,h*s),Image.LANCZOS));d.text((x,y-14),n,fill=(255,255,0));x+=w*s+14
        if x>1500:x=4;y+=190
    im.save(OUT+'/art6.jpg',quality=92)
