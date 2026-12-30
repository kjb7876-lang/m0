# R3952: 입체 모델을 받는 동안(또는 2D 를 고른 동안) 서는 옆모습 여섯 장도 진홍으로. 새 그림이 아니라 R1395 원화의 색만 바꾼다(모양·결 그대로, 원본은 남긴다).
#  쓰는 법: python3 scripts/r3952/paint-heel-2d.py <원본 폴더> <나올 폴더>
import sys,os,glob,numpy as np
from PIL import Image
s=lambda x,l,h:(lambda t:t*t*(3-2*t))(np.clip((x-l)/(h-l),0,1))
ramp=lambda x,st,c:np.stack([np.interp(x,st,[q[i] for q in c]) for i in range(3)],-1)
os.makedirs(sys.argv[2],exist_ok=True)
for f in sorted(glob.glob(sys.argv[1]+'/*.webp')):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float)/255;c=a[...,:3];L=c@np.array([.3,.59,.11]);R,G,B=c[...,0],c[...,1],c[...,2]
    stitch=np.clip((np.minimum(R,B)-G-.03)/.05,0,1)[...,None];k=s(L,.36,.56)[...,None]
    leather=ramp(L,[0,.05,.11,.19,.30,.45,.65,1],[(.05,.003,.008),(.20,.010,.022),(.40,.020,.036),(.57,.035,.052),(.70,.075,.085),(.80,.22,.20),(.9,.5,.44),(1,.8,.74)])
    gold=ramp(L,[0,.12,.3,.5,.75,1],[(.07,.035,.02),(.25,.14,.06),(.50,.32,.15),(.72,.51,.27),(.92,.76,.50),(1,.93,.78)])
    steel=np.stack([L*1.06,L*.985,L*.95],-1);o=(leather*(1-k)+steel*k)*(1-stitch)+np.clip(gold*1.15,0,1)*stitch
    im=Image.fromarray((np.clip(np.dstack([o,a[...,3]]),0,1)*255).round().astype('uint8'));im.save(sys.argv[2]+'/'+os.path.basename(f),quality=86,alpha_quality=100,method=6)
