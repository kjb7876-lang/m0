#!/usr/bin/env python3
"""R3930 다듬기: grade.py <찍은 폴더> <나갈 폴더> [id…] — 찍은 화면(1920×1080)을 전환 그림(1600×900 webp)으로.
맵을 새로 그리지 않는다. 노출을 화면끼리 고르게 맞추고, 빛 번짐·결·초점·가장자리 어둠만 얹는다."""
import sys,os,glob
import numpy as np
from PIL import Image,ImageFilter
from concurrent.futures import ProcessPoolExecutor
W,H=1600,900
def blur(a,r):
    return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),'f4')/255
def lum(a):return a@np.array([.299,.587,.114],'f4')
def grade(src,dst):
    im=Image.open(src).convert('RGB').resize((W,H),Image.LANCZOS);a=np.asarray(im,'f4')/255
    y=lum(a);lit=y[y>.05];mid=float(np.median(lit)) if lit.size>9000 else .12;hi=float(np.percentile(y,99.3))
    # 노출: 밝은 곳은 지키고 가운데 밝기를 .235 근처로(어두운 맵은 어두운 대로 조금 덜 올린다)
    g=np.clip(np.log(.235)/np.log(max(mid,.03)),.55,1.05);t=np.power(y,g)*min(1.18,.92/max(hi**g,.3));a=a*(t/np.maximum(y,1e-3))[...,None]
    y=lum(a);a=y[...,None]+(a-y[...,None])*1.14                                   # 올리면서 옅어진 빛깔
    a=np.clip(a,0,1);b=blur(a,38);yb=lum(b);y=lum(a)
    a=a+((y-yb)*.26)[...,None]                                                     # 큰 결(덩어리감)
    a=np.clip(a,0,1);f=blur(a,1.1);a=np.clip(a+(a-f)*.55,0,1)                      # 잔결
    yy,xx=np.mgrid[0:H,0:W].astype('f4');u=xx/W;v=yy/H
    # 초점: 위·아래 끝을 살짝 흐려 볼거리로 눈이 가게
    soft=blur(a,3.2);k=np.clip((np.abs(v-.46)-.34)/.2,0,1)[...,None]*.85;a=a*(1-k)+soft*k
    # 빛 번짐
    y=lum(a);m=np.clip((y-.5)/.4,0,1)[...,None]*a;a=1-(1-a)*(1-np.clip(blur(m,14)*.30+blur(m,48)*.34,0,1))
    # 볼거리 쪽은 조금 밝게, 가장자리는 그 맵 빛깔의 어둠으로
    d=np.sqrt(((u-.58)/.62)**2+((v-.44)/.62)**2);a=a*(1.10-.62*np.clip(d-.42,0,1)**1.25)[...,None]
    tone=np.array([a[...,c][lum(a)>.12].mean() if (lum(a)>.12).sum()>5000 else .1 for c in range(3)],'f4');tone=tone/max(tone.max(),1e-3)
    y=lum(a);fog=np.clip(1-y/.10,0,1)*(.018+.040*np.clip(1-v*1.5,0,1));a=a+fog[...,None]*tone   # 칠흑 자리에 옅은 공기
    rng=np.random.default_rng(3930);a=a+(rng.random((H,W,1),'f4')-.5)*.010
    out=Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8'))
    for q in (84,78,72,66,58,50):
        out.save(dst,'WEBP',quality=q,method=6)
        if os.path.getsize(dst)<=235_000:break
    return os.path.basename(dst),os.path.getsize(dst),q
def job(a):return grade(*a)
if __name__=='__main__':
    s,d,*ids=sys.argv[1:];os.makedirs(d,exist_ok=True)
    fs=[f'{s}/{i}.jpg' for i in ids] if ids else sorted(glob.glob(s+'/*.jpg'))
    J=[(f,f'{d}/{os.path.basename(f)[:-4]}.webp') for f in fs]
    with ProcessPoolExecutor(int(os.environ.get('J','2'))) as ex:
        T=0
        for n,z,q in ex.map(job,J):T+=z;print(n,z,q)
    print(len(J),T)
