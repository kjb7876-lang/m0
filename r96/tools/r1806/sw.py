"""R1806 근위의 기억 — 2D 원화(r1452/01)에서 재질 조각 뜨기"""
import sys,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,even,sharpen
A=ROOT+'/r96/runtime-text/assets/r1452/01-rootbound-retainer-memory/'
F=Art(A+'walk_down4.webp',512,1);S=Art(A+'idle_side4.webp',512,0);B=Art(A+'walk_up4.webp',512,1);K=Art(A+'atk_down6.webp',512,2)
def st(art,pts,hw,size,t=None,k=.55,sig=.5,sh=.5):
    c,a,L=art.strip([(x,y,hw,hw) for x,y in pts],size);m=np.ones(c.shape[:2],np.float32)
    if t:c=even(c,m,t,k,sig)
    return sharpen(c,sh,1.2)
SW={
 'bark1':st(F,[(341,374),(333,392),(326,412),(321,438)],8,(96,384),118),
 'bark2':st(F,[(328,330),(343,336),(352,348),(346,364),(336,382)],7,(96,384),118),
 'bark3':st(F,[(262,178),(277,198),(290,218),(296,232)],6,(80,384),112),
 'bark4':st(F,[(347,378),(356,396),(359,414),(353,438)],8,(96,384),118),
 'bark5':st(K,[(330,330),(300,350),(285,380),(270,420),(262,455)],9,(96,512),118),
 'barkB':st(B,[(262,196),(250,222),(240,245),(250,268),(275,280)],6,(80,448),104),
 'tip':st(F,[(320,432),(319,447)],9,(64,48),84,.2),
 'cloth1':st(F,[(253,330),(251,350),(249,372),(247,398)],8,(96,384),84,.35),
 'cloth2':st(F,[(176,328),(171,352),(168,384)],5,(64,320),80,.35),
 'cloth3':st(F,[(172,238),(163,250),(155,266)],9,(96,220),86,.35),
 'cloth4':st(B,[(271,392),(273,412),(276,438)],6,(80,288),70,.35),
 'cloth5':st(S,[(252,322),(255,350),(250,390)],7,(96,360),84,.35),
 'iron1':st(F,[(176,250),(190,240),(203,228)],11,(150,180),128,.45),
 'iron2':st(F,[(214,336),(224,322),(233,306)],9,(128,200),128,.45),
 'iron3':st(F,[(205,352),(218,350),(229,356)],8,(110,150),126,.45),
 'iron4':st(B,[(292,215),(294,236)],13,(170,150),112,.45),
 'iron5':st(S,[(228,206),(208,212),(196,232)],7,(100,200),130,.45),
 'iron6':st(B,[(255,340),(250,362)],8,(110,150),108,.45),
 'greave':st(B,[(306,425),(306,452)],8,(128,220),100,.4),
 'boot':st(F,[(199,456),(199,484)],14,(160,180),110,.35),
 'vamb':st(F,[(146,284),(142,312),(138,344)],10,(128,360),118,.4),
 'leather':st(B,[(273,312),(273,352),(273,392)],3.6,(56,400),92,.4),
 'blade':st(F,[(148,382),(158,408),(170,437)],5.5,(80,384),140,.25),
 'dark':st(B,[(262,232),(268,262)],7,(96,180),50,.6),
 'leaf':st(S,[(221,186),(212,178),(199,170)],6,(96,140),112,.3),
 'leaf2':st(F,[(327,280),(325,298)],6,(96,140),112,.3),
}
def flat(c,k,lo=.62,ck=1.,mc=None):
    """명암 폭을 줄이고 어두운 틈에서 튀는 색을 눌러 고르게"""
    l=(c@np.array([.3,.59,.11]))[...,None];m=np.median(l);l2=np.maximum(m+(l-m)*k,m*lo);ch=c-l;md=np.median(ch.reshape(-1,3),0);d=ch-md;n=np.linalg.norm(d,axis=2,keepdims=True);d=d*np.minimum(1,14/np.maximum(n,1e-6))*ck;return np.clip(l2+md+d,0,255)
for n in SW:
    if n.startswith('iron') or n in('greave','boot','vamb','blade'):SW[n]=flat(SW[n],.72,.66,.25)
    elif n.startswith('bark'):SW[n]=flat(SW[n],.66,.60,.8)
g_=SW['greave'];SW['greave']=g_*.55+g_.mean((0,1))*.0+((g_@[.3,.59,.11])[...,None]*np.array([1.03,1.0,.96]))*.45
def crop(art,x0,y0,x1,y1,s):return cv2.resize(art.fill[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4).clip(0,255)
HELM=sharpen(crop(F,221,186,272,262,6),.6,2.);HELMA=cv2.resize(F.al[186:262,221:272],None,fx=6,fy=6)
FLOWER=sharpen(crop(F,240,150,268,172,8),.4,2.)
if __name__=='__main__':
    W=1500;im=np.full((1100,W,3),60,np.uint8);x=y=h=0
    for n,c in {**SW,'HELM':HELM,'FLOWER':FLOWER}.items():
        c=c.astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c[:im.shape[0]-y-12];cv2.putText(im,n,(x,y+10),0,.38,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[...,::-1])
