import sys,glob,os
from PIL import Image
import numpy as np  # local tool only (not CI)
# R1392k GPT 4종(조립 r5) 색 손질(QA 12-05 조명색채 8.3~8.4): 게임 수묵 필터(saturate .5)를 지나도 색 포인트가 남게 미리 올린다 → r6.
#  22 집행핵: 구리·주황(색상 15~40°, 채도 .3 넘는 것) 채도 x1.5. 003 루시퍼: 후광 금색(22~55°, 채도 .35·밝기 .5 넘고 몸 위쪽 20% 안 — 흘러내린 금발은 빼기) 채도 x1.6·밝기 x1.1.
#  012 무대감독: 붉은 띠·안감(<12°|>336°, 채도 .42 넘는 것 — 붉은 갈색 법복 바탕은 빼기) 채도 x1.6.
SRC,OUT=sys.argv[1],sys.argv[2]
def rgb2hsv(r,g,b):
    mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b); d=mx-mn; m=d>1e-6; dd=np.where(m,d,1)
    rc=(mx-r)/dd; gc=(mx-g)/dd; bc=(mx-b)/dd
    h=np.where(r==mx,bc-gc,np.where(g==mx,2+rc-bc,4+gc-rc)); h=np.where(m,(h/6)%1,0)
    s=np.where(mx>1e-6,d/np.where(mx>1e-6,mx,1),0); return h,s,mx
def hsv2rgb(h,s,v):
    i=np.floor(h*6).astype(int)%6; f=h*6-np.floor(h*6); p=v*(1-s); q=v*(1-s*f); t=v*(1-s*(1-f))
    return np.choose(i,[v,q,p,p,t,v]),np.choose(i,[t,v,v,q,p,p]),np.choose(i,[p,p,t,v,v,q])
os.makedirs(OUT,exist_ok=True)
def top(al,frac):  # 칸(512)마다 몸 위쪽 frac 만 — 003 후광은 머리 위·뒤, 금발은 어깨 아래로 흘러내림
    t=np.zeros(al.shape,bool)
    for x0 in range(0,al.shape[1],512):
        ys=np.where((al[:,x0:x0+512]>.05).any(1))[0]
        if len(ys): t[ys[0]:ys[0]+int((ys[-1]-ys[0])*frac),x0:x0+512]=True
    return t
RULE={'R1392_22':lambda H,s,v,al:((H>=15)&(H<=40)&(s>.3)&(v>.15),1.5,1.0),
      'R1395_003':lambda H,s,v,al:((H>=22)&(H<=55)&(s>.35)&(v>.5)&top(al,.2),1.6,1.1),
      'R1395_012':lambda H,s,v,al:(((H<12)|(H>336))&(s>.42)&(v>.22),1.6,1.05)}
for f in sorted(glob.glob(os.path.join(SRC,'SW-2D-R139*_r5.png'))):
    k=next((k for k in RULE if os.path.basename(f).startswith('SW-2D-'+k+'_')),None)
    if not k: continue
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255; r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    h,s,v=rgb2hsv(r,g,b); H=h*360; vis=al>.05
    m,ks,kv=RULE[k](H,s,v,al); m=m&vis
    ns=np.where(m,np.clip(s*ks,0,.9),s); nv=np.where(m,np.clip(v*kv,0,1),v)
    R,G,B=hsv2rgb(h,ns,nv)
    Image.fromarray((np.clip(np.dstack([R,G,B,al]),0,1)*255+.5).astype(np.uint8),'RGBA').save(os.path.join(OUT,os.path.basename(f).replace('_r5.png','_r6.png')))
    print(os.path.basename(f),'mask%.3f'%(m.sum()/max(1,vis.sum())))
