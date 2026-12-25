# fmark.py glb '[["clip",yaw,t],...]' out.jpg : 떠 있는 덩어리를 빨갛게 표시해 크게 본다
from paths30 import OUT9,ART9,HERE9
import sys,json,subprocess,glob,os,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ni
g,K,o=sys.argv[1],json.loads(sys.argv[2]),sys.argv[3];P=OUT9+f'/_fm{os.getpid()}_'
subprocess.run(['node','/tmp/gt/rgba.mjs',g,P,json.dumps([dict(clip=q[0],yaw=q[1],t=q[2]) for q in K]),'640','4.4'],cwd='/tmp/gt',capture_output=True)
F=sorted(glob.glob(P+'*.png'),key=lambda s:int(s.split('_')[-1][:-4]));C=[]
for k,f in zip(K,F):
    im=Image.open(f).convert('RGBA');A=np.array(im);L,n=ni.label(A[...,3]>40,np.ones((3,3)));z=np.bincount(L.ravel())[1:];q=np.argsort(-z)
    bg=Image.new('RGBA',im.size,(120,128,140,255));bg.alpha_composite(im);B=np.array(bg)
    for i in q[1:]:
        if z[i]<6:continue
        y,x=[int(v) for v in np.argwhere(L==i+1).mean(0)];x0=min(max(x-50,0),540);y0=min(max(y-50,0),540)
        c=Image.fromarray(B[y0:y0+100,x0:x0+100]).convert('RGB').resize((300,300),3);m=Image.fromarray(((L==i+1)[y0:y0+100,x0:x0+100]*255).astype('uint8')).resize((300,300),0)
        r=c.copy();r.paste((255,30,30),(0,0),m.point(lambda v:v//2));W=Image.new('RGB',(600,316),'white');W.paste(c,(0,16));W.paste(r,(300,16));ImageDraw.Draw(W).text((2,2),f'{k[0]} {k[2]} yaw{k[1]} n{z[i]} @{x},{y}',fill='black');C.append(W)
    os.remove(f)
n=3;R=Image.new('RGB',(600*n,316*-(-len(C)//n)),'white')
for i,c in enumerate(C):R.paste(c,(i%n*600,i//n*316))
R.save(o,quality=88);print(R.size,len(C))
