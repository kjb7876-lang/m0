# 순찰자 그림자 다듬기: 손전등 빛판은 지우고(빛은 등불이 맡는다) 검은 그림자만, 가장자리는 두어 점 번지게
import json,numpy as np,cv2
from PIL import Image
for n in('s2_guardshade_n','s2_guardshade_w'):
    try: im=Image.open(f'/tmp/w/bl/fin/{n}.png').convert('RGBA')
    except FileNotFoundError: continue
    a=np.asarray(im).astype('f4');m=json.load(open(f'/tmp/w/bl/fin/{n}.json'));k=m['k'];h,w=a.shape[:2];on=(a[...,3]>60);lum=a[...,:3].mean(-1)
    if m.get('shade'): print(n,'이미 다듬음');continue
    sil=(on&(lum<120)).astype('f4');yy,xx=np.mgrid[0:h,0:w].astype('f4');t=(xx-m['ox'])/(34*k)*(1 if n[-1]=='n' else -1);z=(t*17-(yy-m['oy'])/k)/41.64
    s=np.clip((cv2.GaussianBlur(sil,(0,0),1.3)-.2)/.6,0,1)*np.clip((z+.05)/.06,0,1);oa=s*.95;c=np.dstack([np.full((h,w),v,'f4') for v in(13,15,21)])
    Image.fromarray(np.dstack([c,oa*255]).clip(0,255).astype('u1'),'RGBA').save(f'/tmp/w/bl/fin/{n}.png');m['shade']=1;json.dump(m,open(f'/tmp/w/bl/fin/{n}.json','w'));print(n,w,h,'그림자',round(float(sil.sum()/on.sum()),2))
