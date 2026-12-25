"""R2405 땅에 깔리는 옅은 장막(가장자리 25%가 결을 따라 풀린다). python3 veils.py <출력 폴더>"""
import sys
from skills import *
def veil(seed,pal):
    W,H=512,256; x,y=grid(W,H,cx=.5,cy=.5,unit=W*.5); r,t=np.hypot(x,y*2),np.arctan2(y*2,x); n=noise(seed,x*1.5,y*3,5,oct=4); n2=noise(seed+1,t/TAU*5,r*1.2,6); a=smooth(.99,.62,r+(n-.5)*.34+(n2-.5)*.16); C=Cell(W,H); C.over(ramp(n,[(0,pal[0]),(.6,pal[1]),(1,pal[2])]),a*(.72+.28*n)*smooth(.99,.93,r)); return C.image()
for k,s,p in (('dark',811,('#010a0b','#052421','#0b4a42')),('tox',821,('#0a1204','#28400f','#5d7a22'))): im=veil(s,p); im=im.resize((256,128)) if im.width>256 else im; im.save(f'{sys.argv[1]}/veil-{k}.webp',quality=82,method=6); print(k,im.size)
