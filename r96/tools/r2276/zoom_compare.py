import json,sys
from PIL import Image,ImageDraw
import numpy as np
S={'tram':(30,70),'cephalo':(45,70),'engineer':(38,60),'bulwark':(52,60),'behemoth':(36,75),'hound':(50,60),'scythe':(50,70),'membrane':(55,75)}
out=sys.argv[1];rows=[]
for k in sys.argv[2:]:
    r=[]
    for v in('2d','new'):
        M=json.load(open(f'film/{k}-{v}/meta.json'))
        g=lambda t,i:[m for m in M if m[1]==t][i]
        L=[g('idleR',0),g('idleF',0),g('walk',5),g('walk',9)]
        A=[m for m in M if m[1]=='attack' and m[2][1] is not None];L+=[min(A,key=lambda m:abs(m[2][1]/(m[2][2] or .5)-f)) for f in(.7,1.02)]+[g('hit',1),g('death',-1)]
        ims=[]
        for m in L:
            a=Image.open(f'film/{k}-{v}/{m[0]}').convert('RGB');s=a.width/400;b=(130*s,115*s,290*s,265*s);ims.append(a.crop(tuple(map(int,b))).resize((320,300),Image.LANCZOS))
        # 색: 걷기 화면에서 몹 가운데
        a=np.asarray(ims[2]).astype(float);w,h=S[k];c=a[150-h//1:150+h//2+30,160-w:160+w].reshape(-1,3);lum=c.mean(1);c=c[lum>np.percentile(lum,30)]
        print(k,v,c.mean(0).round(1),'R/G %.3f G/B %.3f'%(c[:,0].mean()/c[:,1].mean(),c[:,1].mean()/c[:,2].mean()),'std %.1f'%c.mean(1).std())
        r.append(ims)
    rows+=r
W=Image.new('RGB',(320*8,300*len(rows)))
for j,r in enumerate(rows):
    for i,a in enumerate(r):W.paste(a,(i*320,j*300))
W.save(out,quality=90)
