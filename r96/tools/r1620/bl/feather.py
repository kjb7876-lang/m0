# 테두리에 불투명한 점이 길게 닿은 그림에 옅은 경계 한 줄을 덧대어 외곽을 부드럽게 끝낸다: feather.py 이름…  (한 번 한 그림은 다시 하지 않는다)
import sys,json,numpy as np
from PIL import Image
for n in sys.argv[1:]:
    f=f'/tmp/wd/bl/fin/{n}';j=json.load(open(f+'.json'))
    if j.get('soft'): continue
    a=np.asarray(Image.open(f+'.png').convert('RGBA')).astype('f4');b=np.pad(a,((1,1),(1,1),(0,0)),'edge')
    for s in(np.s_[0,:,3],np.s_[-1,:,3],np.s_[:,0,3],np.s_[:,-1,3]): b[s]*=.38
    Image.fromarray(b.round().clip(0,255).astype('u1'),'RGBA').save(f+'.png');j.update(w=j['w']+2,h=j['h']+2,ox=round(j['ox']+1,2),oy=round(j['oy']+1,2),soft=1);json.dump(j,open(f+'.json','w'),ensure_ascii=False);print(n,b.shape)
