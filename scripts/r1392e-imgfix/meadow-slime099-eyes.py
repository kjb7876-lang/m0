import sys,os
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import numpy as np
D,OUT=sys.argv[1],sys.argv[2]
# 중립초원 슬라임 r4(이미지 손질): 젤리 속에 삼킨 눈알들이 떠 있음(이토준지풍), 젤리는 더 탁하고 가장자리 짙게
EYES=[(.30,.66,.95),(.55,.52,1.55),(.78,.72,.8)]  # r4b: 게임 크기(몸 약 60px)에서 읽히게 크게·적게
def eye(dr,cx,cy,r,dirx,wide):
    ry=r*(.78 if not wide else .95)
    dr.ellipse((cx-r,cy-ry,cx+r,cy+ry),fill=(226,220,186,255),outline=(60,52,30,255),width=max(1,round(r*.12)))
    ir=r*(.55 if not wide else .42); ix=cx+dirx*r*.32
    dr.ellipse((ix-ir,cy-ir,ix+ir,cy+ir),fill=(96,40,22,255))
    pr=ir*(.45 if not wide else .75); dr.ellipse((ix-pr,cy-pr,ix+pr,cy+pr),fill=(12,8,6,255))
    hr=max(1.5,r*.16); dr.ellipse((ix-ir*.5-hr,cy-ir*.5-hr,ix-ir*.5+hr,cy-ir*.5+hr),fill=(255,255,245,255))
def proc(c,view,wide):
    A=c.getchannel('A'); a=np.asarray(A)>60
    bb=Image.fromarray((a*255).astype(np.uint8)).getbbox()
    if not bb: return c
    x0,y0,x1,y1=bb; W,H=x1-x0,y1-y0
    core=np.asarray(Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.MinFilter(15)))>0
    # 젤리: 탁하게, 가장자리 짙게
    rgb=ImageEnhance.Color(c.convert('RGB')).enhance(.85); rgb=ImageEnhance.Contrast(rgb).enhance(1.12)
    edge=np.asarray(Image.fromarray((core*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))).astype(np.float32)/255
    arr=np.asarray(rgb).astype(np.float32)*(.72+.28*edge)[...,None]
    body=Image.merge('RGBA',(*Image.fromarray(arr.clip(0,255).astype(np.uint8)).split(),A))
    lay=Image.new('RGBA',c.size,(0,0,0,0)); dr=ImageDraw.Draw(lay)
    base=max(14,min(W,H)*.15)*(1.25 if wide else 1)
    dirx={'side':1,'up':0,'down':0}[view]
    for u,v,s in EYES:
        cx,cy=x0+u*W,y0+v*H
        if view=='up': continue  # 뒤에서는 눈이 안 보이고 비친 그림자만
        if 0<=int(cy)<512 and 0<=int(cx)<512 and core[int(cy),int(cx)]: eye(dr,cx,cy,base*s,dirx,wide)
    if view=='up':
        for u,v,s in EYES:
            cx,cy=x0+u*W,y0+v*H; r=base*s
            if 0<=int(cy)<512 and 0<=int(cx)<512 and core[int(cy),int(cx)]: dr.ellipse((cx-r,cy-r*.7,cx+r,cy+r*.7),fill=(24,28,12,170))
    # 젤리 막 아래로 가라앉은 느낌: 눈 위에 젤리 색을 조금 덮음
    la=np.asarray(lay).astype(np.float32); al=la[...,3:4]/255*.9
    out=np.asarray(body).astype(np.float32); out[...,:3]=out[...,:3]*(1-al)+la[...,:3]*al
    return Image.fromarray(out.clip(0,255).astype(np.uint8),'RGBA')
for k in ['walk_side6','atk_side6','walk_up4','atk_up6','walk_down4','atk_down6','idle_side4']:
    im=Image.open(f'{D}/SW-2D-R1395_099_{k}_r3.png').convert('RGBA'); n=im.size[0]//512; o=Image.new('RGBA',im.size,(0,0,0,0))
    view=k.split('_')[1].rstrip('0123456789')
    for i in range(n):
        c=im.crop((i*512,0,i*512+512,512)); o.paste(proc(c,view,k.startswith('atk') and i in (3,4)),(i*512,0))
    o.save(f'{OUT}/SW-2D-R1395_099_{k}_r4.png'); print(k)
