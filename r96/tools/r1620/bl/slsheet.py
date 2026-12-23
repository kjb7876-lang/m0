# 썰어 놓은 조각을 다시 이어 붙여 보기: slsheet.py out.png 이름…
import sys,json,cv2,numpy as np,glob,re
out=sys.argv[1];N=sys.argv[2:];R=[]
for n in N:
    fs=sorted(glob.glob(f'fin/{n}_[0-9]*.json'),key=lambda p:int(re.findall(r'_(\d+)\.json',p)[0]));T=[]
    for f in fs:
        m=json.load(open(f));k=m['k'];gx,gy=m['at'];T.append((cv2.imread(f[:-5]+'.png',-1),(gx-gy)*34*k-m['ox'],(gx+gy)*17*k-m['oy']))
    x0=min(t[1] for t in T);y0=min(t[2] for t in T);x1=max(t[1]+t[0].shape[1] for t in T);y1=max(t[2]+t[0].shape[0] for t in T);c=np.zeros((int(y1-y0)+4,int(x1-x0)+4,3),np.float32);c[:]=(56,54,58)
    for im,x,y in T:
        X,Y=int(round(x-x0)),int(round(y-y0));a=im[...,3:]/255.;h,w=im.shape[:2];c[Y:Y+h,X:X+w]=c[Y:Y+h,X:X+w]*(1-a)+im[...,:3]*a
    R.append(c)
H=max(r.shape[0] for r in R);cv2.imwrite(out,np.hstack([np.vstack([r,np.full((H-r.shape[0],r.shape[1],3),40,np.float32)]) for r in R]));print([r.shape for r in R])
