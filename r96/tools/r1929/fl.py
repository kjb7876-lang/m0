# 쓰러짐·공격을 .04 초마다 떠 있는 조각 검사(튀는 부스러기는 빼고)
import subprocess,json,os,sys,numpy as np
from PIL import Image
from scipy import ndimage as ni
W,SP,CY=420,6.0,1.3;Q=[dict(clip=c+v,t=[round(x,3) for x in np.arange(a,b,.04)]) for v in 'SFB' for c,a,b in(('death',.02,2.3),('atk1',.1,1.8),('atk2',.1,2.),('cast',.1,2.2),('hit',.02,.6))]
p='/tmp/b76/w/fl_';r=subprocess.run(['node','/tmp/my/rgba9.mjs','/b76/root.glb',p,json.dumps(Q),str(W),str(SP),str(CY)],cwd='/tmp/gt',capture_output=True,text=True)
if r.returncode:print(r.stderr[-500:])
for j,c in enumerate(Q):
    o=[];mx=0
    for i,t in enumerate(c['t']):
        f=f'{p}{j}_{i}.png';a=np.array(Image.open(f).convert('RGBA'))[...,3];os.remove(f);L,m=ni.label(a>30,np.ones((3,3)));z=np.sort(np.bincount(L.ravel())[1:])[::-1];mx=max(mx,max(abs(np.where((a>110).any(0))[0][[0,-1]]/W*SP-SP/2)))
        if len(z)>1 and z[1]>5:o.append((t,int(z[1])))
    print(c['clip'],'가장 넓음 %.2f'%mx,o)
