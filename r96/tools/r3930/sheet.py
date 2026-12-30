#!/usr/bin/env python3
"""R3930 고른 자리 견본판: sheet.py <폴더> <나갈 파일> <id…>  (한 줄 = 한 맵)"""
import sys,glob,json
from PIL import Image,ImageDraw
d,out,*ids=sys.argv[1:];W=[]
for i in ids:
    fs=sorted(glob.glob(f'{d}/{i}-?.jpg'))[:3];row=Image.new("RGB",(3*480,270))
    for k,f in enumerate(fs):
        im=Image.open(f).resize((480,270));ImageDraw.Draw(im).text((6,4),f'{i} #{k}',fill=(255,220,90));row.paste(im,(k*480,0))
    W.append(row)
S=Image.new('RGB',(1440,270*len(W)))
for k,r in enumerate(W):S.paste(r,(0,270*k))
S.save(out,quality=82)
