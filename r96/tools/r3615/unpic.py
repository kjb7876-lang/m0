import bpy
import cv2,json,numpy as np,math,os
P=json.load(open('/tmp/packs.json'))
def art(n):
    for p in P:
        for k,a in p['art'].items():
            if k.endswith('/'+n):return a
from mathutils import Matrix
def T(x,y,z):return Matrix.Translation((x,y,z))
def R(d,a):return Matrix.Rotation(math.radians(d),4,a)
def scr(v,a,k=2):return (a[5]+(v[0]-v[1])*34*k,a[6]+(v[0]+v[1])*17*k-v[2]*41.64*k)
def un(n,M,x0,x1,z0,z1,y,out,W=256,H=496):
    a=art(n);im=cv2.imread(f'cur/{n}.png',-1);src=np.float32([(0,H),(W,H),(0,0)]);dst=np.float32([scr(M@__import__('mathutils').Vector((x,y,z)),a) for x,z in((x0,z0),(x1,z0),(x0,z1))])
    A=cv2.getAffineTransform(src,dst);o=cv2.warpAffine(im[...,:3],A,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE);os.makedirs(os.path.dirname(out),exist_ok=True);cv2.imwrite(out,o)
for k,(n,r) in enumerate((('vf_mem',12),('vf_memb',-10),('vf_memc',6))):
    un(n,T(0,0,.10)@R(r,'Z')@R(-9,'X')@R((8,-7,5)[k],'Y'),-.46,.44,-.06,1.72,.030,f'/tmp/w/r17/p1/mem{k}.png')
s=[]
for k,n in enumerate(('vf_mem','vf_memb','vf_memc')):
    a=cv2.imread(f'cur/{n}.png')[:496];a=cv2.resize(a,(a.shape[1]*2,a.shape[0]*2))[:496];a=cv2.copyMakeBorder(a,0,496-a.shape[0],0,0,cv2.BORDER_CONSTANT);s+=[a,cv2.imread(f'r17/p1/mem{k}.png')]
cv2.imwrite('/tmp/v/mem.png',np.hstack(s))
