# R3953 이름과 원화에 있는데 입체 모델로 옮기며 빠진 색을 되살린다(R3952 와 같은 길: 모델은 그대로, 겉칠 그림만).
#  쓰는 법: python3 scripts/r3952/paint-restore.py <glb> <나올 webp> <ember|indigo>
#  ember = 비늘 틈에 남은 옅은 붉은 기를 불씨로(불길 속의 용), indigo = 잿빛 두루마기를 원화의 남빛으로(입양기억 청람잔영)
import sys,json,struct,io,numpy as np
from PIL import Image,ImageFilter
d=open(sys.argv[1],'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:];v=j['bufferViews'][j['images'][0]['bufferView']];at=v.get('byteOffset',0)
a=np.asarray(Image.open(io.BytesIO(b[at:at+v['byteLength']])).convert('RGB')).astype(float)/255
L=a@np.array([.3,.59,.11]);R,G,B=a[...,0],a[...,1],a[...,2];s=lambda x,l,h:(lambda t:t*t*(3-2*t))(np.clip((x-l)/(h-l),0,1))
ramp=lambda x,st,c:np.stack([np.interp(x,st,[q[i] for q in c]) for i in range(3)],-1)
blur=lambda m,r:np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
if sys.argv[3]=='indigo':
    k=s(B-R,-.004,.018)*(1-s(L,.40,.60));k=np.maximum(k,(1-s(L,.20,.30))*s(B-R,-.02,.0));k=blur(k,1.2)[...,None]
    a=np.clip(a*np.array([1.09,1.02,.90]),0,1)   # 얼굴과 끈은 원화의 묵은 상앗빛
    o=a*(1-k)+ramp(L,[0,.08,.18,.30,.45,.7],[(.010,.017,.036),(.060,.098,.180),(.130,.212,.365),(.225,.345,.545),(.40,.52,.70),(.72,.78,.88)])*k
else:
    warm=(R-B)/np.maximum(L,.06);k=s(warm,.42,1.25)*s(R,.13,.24);m=blur(L,5);rng=np.random.default_rng(3953);H,W=L.shape
    ash=np.asarray(Image.fromarray((rng.random((H//44+2,W//44+2))*255).astype('uint8')).resize((W,H),Image.BICUBIC)).astype(float)/255
    seam=s(m-L,.014,.045)*(1-s(L,.13,.21))*s(m,.085,.13)*s(ash,.40,.70)   # 비늘과 비늘 사이 깊은 틈: 불씨가 군데군데 살아 있다
    k=np.maximum(k,seam);heat=np.where(seam>k*.99,.24+.50*s(m-L,.02,.075)*s(ash,.5,.85),0);glow=blur(k,7)
    fire=ramp(np.clip(np.maximum(R*1.35,heat),0,1),[0,.2,.4,.6,.85,1],[(.07,.012,.006),(.24,.035,.012),(.56,.150,.020),(.90,.340,.045),(1,.60,.15),(1,.82,.40)])
    o=a*(1-k[...,None])+fire*k[...,None];g=np.clip(glow*1.1,0,.75)[...,None]*(1-k[...,None]);o=o+np.array([.17,.035,.008])*g
Image.fromarray((np.clip(o,0,1)*255).round().astype('uint8')).save(sys.argv[2],quality=80,method=6)
