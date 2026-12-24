"""메운 팔뿌리가 밖으로 비치는 자세 찾기: python3 mag.py glb 목록.json"""
import sys,json,subprocess,glob,os,numpy as np
from PIL import Image
os.makedirs('/tmp/b2/19/dbg',exist_ok=True);[os.remove(f) for f in glob.glob('/tmp/b2/19/dbg/v_*.png')]
K=[dict(clip=q[0],yaw=q[1],t=q[2]) for q in json.load(open(sys.argv[2]))]
r=subprocess.run(['node','/tmp/gt/rgba.mjs',sys.argv[1],'/tmp/b2/19/dbg/v_',json.dumps(K),'640','3.6'],cwd='/tmp/gt',capture_output=True,text=True)
if r.returncode:print(r.stderr[-600:])
F=sorted(glob.glob('/tmp/b2/19/dbg/v_*.png'),key=lambda s:int(s.split('_')[-1][:-4]));R=[]
for k,f in zip(K,F):
    a=np.array(Image.open(f).convert('RGBA')).astype(int);m=(a[...,3]>150)&(a[...,0]>1.7*a[...,1]+12)&(a[...,2]>1.7*a[...,1]+12);n=int(m.sum())
    if n>8:ys,xs=np.where(m);R.append((n,k['clip'],k['t'],int(xs.mean()),int(ys.mean())))
R.sort(reverse=True);print(len(K),'자세 가운데',len(R));[print(*r) for r in R[:60]]
