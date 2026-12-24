"""R1807 침식 근위 — 2D 원화(R1395 046)에서 재질 조각 뜨기"""
import sys,os
ROOT=os.environ.get('M0') or '/home/claude/m0'
sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from swatch import Art,even,sharpen
A=ROOT+'/r96/runtime-text/assets/r1395/046-dist00-demon-tree-erosion-sentry/'
F=Art(A+'walk_down4.webp',512,0);S=Art(A+'walk_side6.webp',512,0);B=Art(A+'walk_up4.webp',512,0);K=Art(A+'atk_side6.webp',512,3);D=Art(A+'atk_down6.webp',512,3)
def flat(c,k,lo=.62,ck=1.):
    l=(c@np.array([.3,.59,.11]))[...,None];c0=c;lo_=cv2.GaussianBlur(l[...,0].astype(np.float32),(0,0),11)[...,None];l0=l;m=np.median(l);l=m+(l-lo_)*1.35;m=np.median(l);l2=np.maximum(m+(l-m)*k,m*lo);ch=c-l0;md=np.median(ch.reshape(-1,3),0);d=ch-md;n=np.linalg.norm(d,axis=2,keepdims=True);d=d*np.minimum(1,14/np.maximum(n,1e-6))*ck;return np.clip(l2+md+d,0,255)
def st(art,pts,hw,size,t=None,k=.78,sig=.35,sh=.5,fl=(.62,.55,.8)):
    c,a,L=art.strip([(x,y,hw,hw) for x,y in pts],size);m=np.ones(c.shape[:2],np.float32)
    if t:c=even(c,m,t,k,sig)
    c=sharpen(c,sh,1.2);return flat(c,*fl) if fl else c
SW={
 'root1':st(F,[(290,330),(312,352),(300,385),(292,420),(300,450)],6,(80,512),100),
 'root2':st(F,[(236,300),(249,330),(260,352),(242,380)],6,(80,400),100),
 'root3':st(F,[(205,252),(184,272),(178,300),(182,325)],6,(80,384),104),
 'root4':st(K,[(265,288),(300,300),(340,300),(380,300)],6,(80,448),104),
 'root5':st(K,[(192,355),(225,372),(250,385),(246,415),(262,445)],7,(80,512),100),
 'root6':st(S,[(250,300),(270,340),(300,362),(345,372)],6,(80,448),104),
 'str1':st(F,[(262,220),(250,192),(238,160)],9,(120,300),84),
 'str2':st(S,[(272,250),(240,236),(222,205)],9,(120,300),84),
 'str3':st(K,[(230,250),(205,232),(190,200)],9,(120,300),84),
 'plate1':st(F,[(250,133),(226,146),(206,165),(190,184)],8,(120,300),118),
 'plate2':st(B,[(246,141),(226,154),(206,176)],11,(140,280),116),
 'plate3':st(K,[(208,186),(175,190),(140,206)],6,(100,260),118),
 'plate4':st(B,[(292,190),(312,196),(326,206)],9,(120,180),112),
 'claw':st(F,[(326,262),(345,288),(342,318)],8,(110,280),98),
 'toe':st(F,[(300,452),(312,466),(322,482)],5,(64,160),104),
 'spk':st(S,[(225,318),(205,325),(186,338)],6,(80,220),84),
 'dark':st(B,[(262,300),(262,330)],5,(80,160),42,.6),
}
def crop(art,x0,y0,x1,y1,s):return cv2.resize(art.fill[y0:y1,x0:x1],None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4).clip(0,255)
HEAD=sharpen(crop(F,282,164,328,240,6),.9,2.)
_r=np.clip((HEAD[...,0]-1.22*HEAD[...,1]-4)/14,0,1)*np.clip((np.mgrid[0:HEAD.shape[0],0:HEAD.shape[1]][0]-170)/30,0,1);_r=cv2.GaussianBlur(_r.astype(np.float32),(0,0),5)[...,None].clip(0,1);HEAD=HEAD*(1-.75*_r)+np.array([150,34,18.])*.75*_r   # 벌어진 입 안의 붉은 틈을 원화보다 조금 또렷하게
if __name__=='__main__':
    W=1500;im=np.full((1100,W,3),60,np.uint8);x=y=h=0
    for n,c in {**SW,'HEAD':HEAD}.items():
        c=c.astype(np.uint8)
        if x+c.shape[1]+6>W:x=0;y+=h+16;h=0
        im[y+12:y+12+c.shape[0],x:x+c.shape[1]]=c[:im.shape[0]-y-12];cv2.putText(im,n,(x,y+10),0,.38,(255,255,0));x+=c.shape[1]+6;h=max(h,c.shape[0])
    cv2.imwrite('sw.png',im[...,::-1])
