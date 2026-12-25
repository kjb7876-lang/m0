"""그림 속 떠 있는 조각 검사: 열쇠 자세마다 알파 덩어리 수. python3 float2d.py glb C span"""
from paths31 import OUT9,ART9,HERE9
import sys,json,subprocess,glob,os,numpy as np
from PIL import Image
from scipy import ndimage as ni
g=sys.argv[1];C=int(sys.argv[2]);span=sys.argv[3];K=[dict(clip=q[0],yaw=q[1],t=q[2]) if isinstance(q,list) else q for q in json.loads(sys.argv[4])];TH=int(sys.argv[5]) if len(sys.argv)>5 else 90
PX9=OUT9+f'/cc/f{os.getpid()}_'
r=subprocess.run(['node',OUT9+'/rgba2.mjs',g,PX9,json.dumps(K),str(C),span],cwd='/tmp/gt',capture_output=True,text=True)
if r.returncode:print(r.stderr[-900:])
F=sorted(glob.glob(PX9+'*.png'),key=lambda s:int(s.split('_')[-1][:-4]));bad=0
for k,f in zip(K,F):
    a=np.array(Image.open(f).convert('RGBA'))[...,3]>TH;L,n=ni.label(a,np.ones((3,3)));z=np.bincount(L.ravel())[1:];o=np.argsort(-z)
    s=[(int(z[i]),*[int(v) for v in np.argwhere(L==i+1).mean(0)[::-1]]) for i in o[1:] if z[i]>=6]
    if s:bad+=1
    print(k['clip'],k['t'],k['yaw'],'몸',int(z[o[0]]) if n else 0,'떠 있는 덩어리',len(s),s[:8])
print('자세',len(K),'덩어리 있는 자세',bad)
