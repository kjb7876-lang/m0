#!/usr/bin/env python3
"""R2930: 침대 곁에 앉은 미카엘라 6칸 시트.
Dots 의목사 앉은 시트(CX-0073SN, assets/r790/npc/physician-idle6.webp)의 몸·의자에
Dots 미카엘라 흉상(CX-0174MN, assets/r2930/npc/michaela-bust.webp)의 머리·목깃을 얹는다.
두 그림은 각도와 옷(검은 성직복·흰 가운)이 같다. 원본 두 장은 바꾸지 않는다."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
A=Path(__file__).resolve().parents[1]/'r96/runtime-text/assets'
SRC=Image.open(A/'r790/npc/physician-idle6.webp').convert('RGBA')
BUST=Image.open(A/'r2930/npc/michaela-bust.webp').convert('RGBA')
W=384;S=.176;SLIM=.95          # 흉상 → 시트 배율, 몸 너비
TAB_B=(288,304);TAB_S=(193,171) # 흰 목깃 칸 가운데: 흉상 / 시트 0칸
def poly(size,pts,blur=0):
 m=Image.new('L',size,0);ImageDraw.Draw(m).polygon(pts,fill=255)
 return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m
def cut(im,m):
 a=np.array(im);a[...,3]=(a[...,3].astype(np.uint16)*np.array(m)//255).astype(np.uint8);return Image.fromarray(a)
def premul_resize(im,size):
 return im.convert('RGBa').resize(size,Image.LANCZOS).convert('RGBA')
bw,bh=round(512*S),round(512*S)
# 앞: 얼굴·앞머리·목·목깃 / 뒤: 묶은 머리(가운 어깨 뒤로)
front=cut(BUST,poly((512,512),[(0,0),(512,0),(512,262),(316,268),(312,322),(272,322),(236,296),(214,262),(205,246),(0,246)],1))
back=cut(BUST,poly((512,512),[(0,0),(240,0),(240,300),(180,318),(0,330)],1))
front,back=(premul_resize(x,(bw,bh)) for x in (front,back))
base=np.array(SRC.crop((0,0,W,W)).convert('L'),np.int32)[158:200,170:222]
def shift(f):  # 숨쉬기 때 목깃이 움직인 만큼
 g=np.array(f.convert('L'),np.int32);best=None
 for dy in range(-6,7):
  for dx in range(-6,7):
   e=np.abs(g[158+dy:200+dy,170+dx:222+dx]-base).mean()
   if best is None or e<best[0]:best=(e,dx,dy)
 return best[1:]
out=Image.new('RGBA',SRC.size)
for i in range(6):
 f=SRC.crop((i*W,0,i*W+W,W));dx,dy=shift(f)
 # 옛 머리·목을 지운다(가운 깃 위쪽)
 er=Image.new('L',(W,W),255);ImageDraw.Draw(er).polygon([(x+dx,y+dy) for x,y in [(140,90),(230,90),(230,165),(199,166),(188,164),(180,159),(174,160),(140,160)]],fill=0)
 body=premul_resize(cut(f,er),(round(W*SLIM),W));c=Image.new('RGBA',(W,W))
 ox=round(192-192*SLIM);tx=192+(TAB_S[0]+dx-192)*SLIM;p=(round(tx-TAB_B[0]*S),round(TAB_S[1]+dy-TAB_B[1]*S))
 c.alpha_composite(back,p);c.alpha_composite(body,(ox,0));c.alpha_composite(front,p);out.paste(c,(i*W,0));print(i,dx,dy,c.getchannel('A').point(lambda v:255*(v>16)).getbbox())
out.save(A/'r2930/npc/michaela-seat6.webp',quality=92,method=6,exact=False)
