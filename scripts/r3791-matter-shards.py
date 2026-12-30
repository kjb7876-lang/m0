#!/usr/bin/env python3
"""R3791 재질 파편 시트: Dots 의 SW-2D-R1561 먹·백토 두 장(각 768x320, 12종 x 5단계)을 한 장으로 붙인다. 그림은 고치지 않는다(원본은 그대로 보관).
 먹 조각에만 둘레에 옅은 흙빛 테를 한 겹 두른다: 어두운 바닥에서 먹이 사라지지 않게(R1561 의 먹 조각과 같은 처리).
 python3 r3791-matter-shards.py <원본 폴더> [나올 파일]
 출력: assets/r3791/matter-shards.webp — 768x640. 가로 12종(돌·나무·도자기·종이·쇠·유리·각진 돌·뿌리·천·재·먹·깃털), 세로 먹 5단계 + 백토 5단계. 조각마다 눕히는 각(ANG)을 함께 찍는다."""
import sys,math,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
SRC=Path(sys.argv[1]);OUT=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).resolve().parents[1]/'r96/runtime-text/assets/r3791/matter-shards.webp'
WANT={'ink':'e6461e19a886780b','white':'e01ce70c18909543'};C=64# 픽셀(RGBA) 해시. 파일 해시는 c851beef…·8bdedd0f…(드라이브 SHA256SUMS)인데 공유 폴더가 PNG 바이트를 다시 써서 픽셀로 견준다
def load(k):
    p=SRC/f'SW-2D-R1561_impact-shards_{k}.png';m=Image.open(p).convert('RGBA');assert m.size==(768,320) and hashlib.sha256(m.tobytes()).hexdigest().startswith(WANT[k]),p;return np.asarray(m).astype(np.float32)
def rim(a):
    out=np.zeros_like(a)
    for r in range(5):
        for c in range(12):# 칸마다 따로 해서 옆 칸으로 번지지 않게
            q=a[r*C:r*C+C,c*C:c*C+C];al=q[...,3:]/255;solid=Image.fromarray((np.clip((al[...,0]-.45)/.3,0,1)*255).astype(np.uint8))
            h=np.asarray(solid.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32)[...,None]/255
            e=h*.42*(1-al);oa=al+e;rgb=np.where(oa>0,(q[...,:3]*al+np.array([176,166,154],np.float32)*e)/np.maximum(oa,1e-4),0);out[r*C:r*C+C,c*C:c*C+C]=np.concatenate([rgb,oa*255],-1)
    return out
ink,white=load('ink'),load('white');s=np.concatenate([rim(ink),white]).clip(0,255).astype(np.uint8)
for n,a in(('INK',ink),('WHITE',white)):
    L=[];S=[]
    for c in range(12):
        al=a[:C,c*C:c*C+C,3];y,x=np.nonzero(al>90);w=np.stack([x-x.mean(),y-y.mean()]);v=np.linalg.eigh(w@w.T)[1][:,1];L.append(round(math.atan(v[1]/v[0]) if abs(v[0])>1e-6 else math.pi/2,2));S.append(round(float((al>90).mean()),3))
    print(n,'눕히는 각',L,'넓이',S)
OUT.parent.mkdir(parents=True,exist_ok=True);Image.fromarray(s).save(OUT,'WEBP',quality=74,alpha_quality=80,method=6);print(OUT,OUT.stat().st_size,hashlib.sha256(OUT.read_bytes()).hexdigest())
