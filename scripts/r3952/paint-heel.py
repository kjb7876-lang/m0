# R3952 붉은 하이힐 칼날 겉칠: R2011 GLB 안의 그림(검은 가죽)을 조각(UV 섬)마다 다시 물들인다. 결·흠집·빛은 원래 그림 그대로, 색만 바꾼다.
#  쓰는 법: python3 scripts/r3952/paint-heel.py <R2011 glb> <나올 webp>
import sys,json,struct,io,numpy as np
from PIL import Image,ImageFilter
d=open(sys.argv[1],'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:];v=j['bufferViews'][j['images'][0]['bufferView']];at=v.get('byteOffset',0)
a=np.asarray(Image.open(io.BytesIO(b[at:at+v['byteLength']])).convert('RGB')).astype(float)/255;H,W=a.shape[:2]
L=a@np.array([.3,.59,.11]);R,G,B=a[...,0],a[...,1],a[...,2]
s=lambda x,l,h:(lambda t:t*t*(3-2*t))(np.clip((x-l)/(h-l),0,1))
ramp=lambda x,st,c:np.stack([np.interp(x,st,[q[i] for q in c]) for i in range(3)],-1)
stitch=np.clip((np.minimum(R,B)-G-.03)/.05,0,1)[...,None]   # 보랏빛 바느질 자리
gold=ramp(L,[0,.12,.3,.5,.75,1],[(.07,.035,.02),(.25,.14,.06),(.50,.32,.15),(.72,.51,.27),(.92,.76,.50),(1,.93,.78)])
leather=ramp(L,[0,.05,.11,.19,.30,.45,.65,1],[(.08,.004,.012),(.24,.010,.024),(.42,.018,.036),(.58,.030,.050),(.73,.060,.075),(.84,.16,.15),(.93,.42,.36),(1,.8,.74)])
inside=ramp(L,[0,.10,.25,.6],[(.07,.004,.012),(.25,.012,.026),(.44,.032,.050),(.68,.14,.14)])
wet=ramp(L,[0,.2,.45,.75,1],[(.07,.004,.012),(.32,.014,.028),(.56,.035,.052),(.78,.10,.10),(.94,.36,.32)])   # 강철 위에 번진 피
steel=np.stack([L*1.03,L*.985,L*.965],-1)
o=leather*(1-stitch)+np.clip(gold*1.15,0,1)*stitch
def put(x0,y0,x1,y1,src):o[y0:y1,x0:x1]=src[y0:y1,x0:x1]
put(452,0,554,730,gold);put(554,0,785,510,inside);put(1393,0,1461,372,gold);put(1601,0,1661,372,gold);put(1661,0,1890,120,gold);put(0,963,340,1024,gold)
def blood(x0,y0,x1,y1,top):   # 칼날: 구두에 가까운 쪽부터 핏빛이 스며 내려간다
 h=y1-y0;t=np.linspace(0,1,h)[:,None];t=t if top else 1-t;k=1-s(t,.10,.62);sub=(L[y0:y1,x0:x1]);k=np.clip(k*(1.15-.55*sub),0,1)[...,None]
 o[y0:y1,x0:x1]=steel[y0:y1,x0:x1]*(1-k)+wet[y0:y1,x0:x1]*k
blood(785,0,1393,372,True);blood(1461,0,1601,372,True)
Image.fromarray((np.clip(o,0,1)*255).round().astype('uint8')).save(sys.argv[2],quality=86,method=6)
