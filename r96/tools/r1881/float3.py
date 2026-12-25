"""float3.py <spec> [최소넓이 12] : 떠 있는 조각 검사. 미리보기와 같은 그림(옆 90·앞 0·뒤 180도)으로 45자세를 초록 배경에 그려, 몸에서 떨어진 덩어리를 센다. 가장 큰 것 여섯은 ck/fl3_<spec>.jpg 에 크게"""
import sys,json,subprocess,glob,os,importlib,numpy as np;sys.path.insert(0,'/tmp/bk')
from PIL import Image,ImageDraw
from scipy import ndimage as ni
s=sys.argv[1];mn=int(sys.argv[2]) if len(sys.argv)>2 else 12;K=[]
for v,y in(('S',90),('F',0),('B',180)):
    K+=[('idle'+v,y,t) for t in(0,1.7)]+[('walk'+v,y,t) for t in(.1,.35,.6,.9)]+[('atk1'+v,y,t) for t in(.4,.86)]+[('atk2'+v,y,t) for t in(.6,.86)]+[('cast'+v,y,t) for t in(.55,.98)]+[('hit'+v,y,.08)]+[('death'+v,y,t) for t in((.5,.9,1.6,2.4) if v=='S' else (1.6,))]
m=importlib.import_module('spec.'+s);fl=str(-getattr(m,'MOVE',{}).get('FLOAT',0.));pre=f'/tmp/w/cc/f3_{s}_';C=640;[os.remove(f) for f in glob.glob(pre+'*')]
r=subprocess.run(['node','/tmp/gt/float3.mjs',f'/{s}/k0.glb',pre,json.dumps(K),str(C),'3.9','1.15',fl],cwd='/tmp/gt',capture_output=True,text=True)
if r.returncode:print(r.stderr[-900:]);sys.exit(1)
bad=0;W=[]
for i,k in enumerate(K):
    im=Image.open(f'{pre}{i}.img').convert('RGB');a=np.asarray(im).astype(int);q=(a[...,1]-np.maximum(a[...,0],a[...,2]))<150;L,n=ni.label(q,np.ones((3,3)));z=np.bincount(L.ravel())[1:]
    if not n:print(k,'빈 그림');bad+=1;continue
    o=np.argsort(-z);S=[(int(z[j]),*[int(v) for v in np.argwhere(L==j+1).mean(0)[::-1]]) for j in o[1:] if z[j]>=mn]
    if S:bad+=1;print(*k,'몸',int(z[o[0]]),'떠 있는 덩어리',len(S),S[:6]);W.append((S[0][0],im,k,S[0]))
W=sorted(W,key=lambda w:-w[0])[:6];g=Image.new('RGB',(3*420,2*420))
for i,(z,im,k,p) in enumerate(W):
    x,y=[min(max(v,105),C-105) for v in p[1:]];c=im.crop((x-105,y-105,x+105,y+105)).resize((420,420),Image.LANCZOS);d=ImageDraw.Draw(c);d.text((6,6),f'{k[0]} {k[2]} {z}',fill='black');x2,y2=[(v-w+105)*2 for v,w in zip(p[1:],(x,y))];d.ellipse((x2-26,y2-26,x2+26,y2+26),outline='red');g.paste(c,(i%3*420,i//3*420))
if W:g.save(f'/tmp/bk/ck/fl3_{s}.jpg',quality=88)
print(s,'자세',len(K),'떨어진 조각 있는 자세',bad)
