"""maskup.py : 얼굴 가면만 둥글게 밝힌다(심사 권고: 가면 밝기 10~15%). 한 번만 돌린다(원본은 t/pre2/art)"""
import numpy as np
from PIL import Image
T=dict(S0=(532,232),SR=(648,258),SA=(645,255),SW=(570,220),SX=(620,235),F=(513,250),FR=(535,268),FA=(512,248))
for n,(x,y) in T.items():
    I=Image.open(f'/tmp/b2/16/t/pre2/art/{n}.png').convert('RGBA');x0,y0=x-110,y-120;c=np.asarray(I.crop((x0,y0,x0+220,y0+220))).astype(np.float32)
    Y,X=np.mgrid[0:220,0:220];d=np.hypot((X-110)/1.,(Y-115)/1.15);w=np.clip((95-d)/50,0,1);w=w*w*(3-2*w);g=1+.20*w[...,None]*(np.clip((c[...,:3].max(-1,keepdims=True)-30)/60,0,1))      # 어두운 홈은 그대로 두고 밝은 면만
    c[...,:3]=np.clip(c[...,:3]*g,0,255);I.paste(Image.fromarray(c.astype(np.uint8)),(x0,y0));I.save(f'/tmp/b2/16/art/{n}.png')
