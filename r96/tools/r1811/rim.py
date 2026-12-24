#!/usr/bin/env python3
"""R1811b: 어두운 영물 셋(참매·드론·카멜레온)의 몸 네 칸에 밝은 테를 얇게 두른다.
원본 assets/spirit-beasts/<id>.webp 는 그대로 두고 assets/r1811/<id>-rim.webp 를 새로 만든다(적중 칸 넷은 원본 그대로).
영웅 곁에 작게 뜰 때 256칸이 약 100~115화소가 되므로 테 2화소가 화면에서 1화소쯤이다.
실행: python3 r96/tools/r1811/rim.py"""
from pathlib import Path
from PIL import Image,ImageChops,ImageFilter
A=Path(__file__).resolve().parents[2]/'runtime-text/assets'
RIM={'goshawk':(244,220,170),'drone':(130,208,250),'chameleon':(244,132,150)}
W=2
for name,color in RIM.items():
    src=Image.open(A/'spirit-beasts'/(name+'.webp')).convert('RGBA');out=src.copy()
    for i in range(4):
        box=(i*256,0,i*256+256,256);cell=src.crop(box);solid=cell.getchannel('A').point(lambda v:min(255,int(v*1.6)))
        grown=solid.filter(ImageFilter.MaxFilter(W*2+1)).filter(ImageFilter.GaussianBlur(.9))
        edge=ImageChops.subtract(grown,solid).point(lambda v:int(v*.74))
        # 몸 안쪽 가장자리도 아주 옅게 밝혀 테가 스티커처럼 떠 보이지 않게
        inner=ImageChops.subtract(solid,solid.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1.6))).point(lambda v:int(v*.34))
        rim=Image.new('RGBA',(256,256),color+(0,));rim.putalpha(edge)
        lit=Image.new('RGBA',(256,256),color+(0,));lit.putalpha(ImageChops.multiply(inner,cell.getchannel('A')))
        rim.alpha_composite(cell);rim.alpha_composite(lit);out.paste(rim,box)
    out.save(A/'r1811'/(name+'-rim.webp'),quality=88,method=6,exact=False);print(name,(A/'r1811'/(name+'-rim.webp')).stat().st_size)
