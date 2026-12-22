#!/usr/bin/env python3
"""R1561b 타격 먹 튐 시트: Dots 가 그린 6칸 적중 그림(assets/r1152/w-hit.webp)을 영웅 색으로 옮긴다.
먹 줄기·먹 방울과 칸 사이 움직임은 원본 그대로 두고, 붉은 심지만 영웅 색으로 바꾼다. 어두운 바닥에서도 먹이 읽히게 둘레에 옅은 밝은 테를 둔다.
열 = 칸 0~5, 줄 = TINT 순서. 사용: python3 scripts/r1561b-hit-splash.py [출력 경로]"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
A=Path(__file__).resolve().parents[1]/'r96/runtime-text/assets';SRC=A/'r1152/w-hit.webp';CELL=256;OUT=176;N=6
# r1561-impact-shards.py 의 영웅 고유색과 같은 순서(먹 줄 제외): 환도·EGO 흰빛, 크림슨, 민트, 아이스, 바이올렛, 주홍, 코발트
TINT=[(240,238,230),(232,40,66),(62,230,193),(120,206,255),(164,98,255),(255,96,40),(80,132,255)]
def main(out):
    src=Image.open(SRC).convert('RGBA');sheet=Image.new('RGBA',(OUT*N,OUT*len(TINT)))
    for i in range(N):
        a=np.asarray(src.crop((i*CELL,0,(i+1)*CELL,CELL))).astype(np.float32);rgb,al=a[...,:3],a[...,3:]/255
        core=np.clip((rgb[...,0:1]-rgb[...,1:2])/70,0,1);hot=np.clip((rgb[...,1:2]-90)/130,0,1);lum=np.clip(rgb.max(-1,keepdims=True)/235,0,1)
        # 먹 둘레의 옅은 테: 불투명한 곳을 조금 넓힌 자리에서 원래 자리를 뺀다
        solid=Image.fromarray((np.clip((al[...,0]-.45)/.3,0,1)*255).astype(np.uint8));halo=np.asarray(solid.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32)[...,None]/255
        for r,t in enumerate(TINT):
            c=np.array(t,np.float32)*lum;c=c+(np.array([255,252,244],np.float32)-c)*hot;c=rgb*(1-core)*.8+c*core
            rim=halo*.55*(1-al);oa=al+rim;col=np.where(oa>0,(c*al+np.array([206,198,190],np.float32)*rim)/np.maximum(oa,1e-4),0)
            q=Image.fromarray(np.concatenate([col.clip(0,255),(oa*255).clip(0,255)],-1).astype(np.uint8)).resize((OUT,OUT),Image.LANCZOS);sheet.paste(q,(i*OUT,r*OUT))
    out.parent.mkdir(parents=True,exist_ok=True);sheet.save(out,'WEBP',quality=60,method=6);print(out,sheet.size,out.stat().st_size)
main(Path(sys.argv[1]) if len(sys.argv)>1 else A/'r1561/hit-splash.webp')
