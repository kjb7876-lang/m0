"""fz.py <spec> "clip yaw t" … : 떠 있는 덩어리를 찾아 그 자리만 크게 잘라 본다 → out/<spec>/fz.jpg"""
import sys,json,subprocess,glob,os,numpy as np
from PIL import Image
from scipy import ndimage as ni
sp=sys.argv[1];K=[dict(clip=q.split()[0],yaw=float(q.split()[1]),t=float(q.split()[2])) for q in sys.argv[2:]];P=f'/tmp/w/cc/fz{os.getpid()}_'
r=subprocess.run(['node','/tmp/gt/rgba.mjs',f'/{sp}/k0.glb',P,json.dumps(K),'1280','3.8'],cwd='/tmp/gt',capture_output=True,text=True)
if r.returncode:print(r.stderr[-600:])
O=[]
for k,f in zip(K,sorted(glob.glob(P+'*.png'),key=lambda s:int(s.split('_')[-1][:-4]))):
    im=Image.open(f).convert('RGBA');a=np.array(im)[...,3]>40;L,n=ni.label(a,np.ones((3,3)));z=np.bincount(L.ravel())[1:];o=np.argsort(-z);g=Image.new('RGB',im.size,(60,140,70));g.paste(im,(0,0),im)
    for i in o[1:6]:
        if z[i]<12:continue
        y,x=[int(v) for v in np.argwhere(L==i+1).mean(0)];print(k,int(z[i]),x,y);c=g.crop((x-70,y-70,x+70,y+70)).resize((420,420),Image.LANCZOS);O.append(c)
if O:
    w=Image.new('RGB',(420*min(4,len(O)),420*((len(O)+3)//4)))
    for i,c in enumerate(O):w.paste(c,(i%4*420,i//4*420))
    w.save(f'/tmp/bk/out/{sp}/fz.jpg',quality=90)
for f in glob.glob(P+'*.png'):os.remove(f)
