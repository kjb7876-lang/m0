import sys,glob,os
from PIL import Image
import numpy as np  # local tool only (not CI)
# R1392g 교단15 ID 배양 점액체 이미지 손질(QA 12-01 8.60): 보라·유리 광택을 6시트 모든 칸에 같은 세기로.
# Dots r3 공격 3·4칸(이미 보라, 그대로 둠)(보라 비율 ~.6, 색상 ~318°, 채도 중앙 .24, 밝기 p90 .70)에 다른 칸을 맞춘다. 이미 보라인 칸은 그대로.
SRC,OUT=sys.argv[1],sys.argv[2]
def rgb2hsv(r,g,b):
    mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b); d=mx-mn
    h=np.zeros_like(mx); m=d>1e-6
    rc=np.where(m,(mx-r)/np.where(m,d,1),0); gc=np.where(m,(mx-g)/np.where(m,d,1),0); bc=np.where(m,(mx-b)/np.where(m,d,1),0)
    h=np.where(r==mx,bc-gc,np.where(g==mx,2+rc-bc,4+gc-rc)); h=(h/6)%1; h=np.where(m,h,0)
    s=np.where(mx>1e-6,d/np.where(mx>1e-6,mx,1),0); return h,s,mx
def hsv2rgb(h,s,v):
    i=np.floor(h*6).astype(int)%6; f=h*6-np.floor(h*6); p=v*(1-s); q=v*(1-s*f); t=v*(1-s*(1-f))
    r=np.choose(i,[v,q,p,p,t,v]); g=np.choose(i,[t,v,v,q,p,p]); b=np.choose(i,[p,p,t,v,v,q]); return r,g,b
def cell(c,keep):
    a=np.asarray(c).astype(np.float32)/255; r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    h,s,v=rgb2hsv(r,g,b); H=h*360; vis=al>.05
    pur=vis&(H>250)&(H<340)&(s>.12)
    if vis.sum()==0: return c,False
    if keep:  # 공격 3·4칸: Dots 보라를 조금 더 세게(다른 칸보다 한 단계 위)
        ns=np.where(pur,np.clip(np.maximum(s*2.1,.5),0,.75),s); nv=np.where(pur,np.clip(v*1.06,0,1),v); R,G,B=hsv2rgb(h,ns,nv)
        return Image.fromarray((np.clip(np.dstack([R,G,B,al]),0,1)*255+.5).astype(np.uint8),'RGBA'),True
    glass=vis&(H>110)&(H<215)&(s>.03)
    warm=vis&(H>8)&(H<70)&(s>.22)
    body=vis&~glass&~warm
    # 보라 젖은 막: 밝기에 따라 색상 300~325°, 채도 .2~.3
    nh=np.where(body,(305+20*np.clip(v/.7,0,1))/360,h)
    ns=np.where(body,np.maximum(s,.42+.14*np.clip(v/.5,0,1)),s)  # 게임 수묵 필터(채도 절반)·몹 어둡힘을 지나도 보라로 읽히게(1차 .20~.30은 게임에서 회흑)
    nv=np.where(body,np.clip(v*1.12+np.clip(v-.42,0,None)*.75,0,1),v)
    # 깨진 배양관 유리: 청록 채도·밝기
    nh=np.where(glass,np.clip(h,170/360,190/360),nh)
    ns=np.where(glass,np.clip(np.maximum(s*1.9,.45),0,.85),ns)
    nv=np.where(glass,np.clip(v*1.15,0,1),nv)
    R,G,B=hsv2rgb(nh,ns,nv)
    out=np.dstack([R,G,B,al]); return Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8),'RGBA'),True
os.makedirs(OUT,exist_ok=True)
for f in sorted(glob.glob(os.path.join(SRC,'SW-2D-R1392_15_*.png'))):
    im=Image.open(f).convert('RGBA'); n=im.width//512; o=im.copy(); ch=[]
    for i in range(n):
        c,did=cell(im.crop((i*512,0,i*512+512,512)),'_atk_' in f and i in (2,3)); o.paste(c,(i*512,0)); ch.append(int(did))
    name=os.path.basename(f).rsplit('_r',1)[0]+'_r3.png'
    o.save(os.path.join(OUT,name)); print(name,ch)
