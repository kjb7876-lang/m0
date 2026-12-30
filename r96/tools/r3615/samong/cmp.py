import cv2,json,sys,numpy as np
D=json.load(open('/tmp/ws/packs.json'));D=D if isinstance(D,list) else list(D.values());A={};T={}
for p in D:
    p=p[1] if isinstance(p,list) else p;A.update(p['art']);T.update(p['atlas'])
R='/home/user/m0/r96/runtime-text/';o=[];C={}
def rd(f):
    if f not in C:C[f]=cv2.imread(f,-1)
    return C[f]
H=int(sys.argv[1])
for n in sys.argv[2:]:
    a=A[n];x,y,w,h=a[1:5];r=[]
    for f in(R+T[a[0]][0],R+f'assets/r3616/{a[0]}.webp'):
        l=rd(f)[y:y+h,x:x+w];r.append((l[...,:3]*(l[...,3:]/255.)+80*(1-l[...,3:]/255.)).astype(np.uint8))
    i=np.hstack(r);o.append(cv2.resize(i,(int(i.shape[1]*H/h),H),interpolation=cv2.INTER_AREA if h>H else cv2.INTER_LINEAR))
rows=[];cur=[];w=0
for i in o:
    if w+i.shape[1]>1900 and cur:rows.append(np.hstack(cur));cur=[];w=0
    cur+=[i,np.zeros((H,6,3),np.uint8)];w+=i.shape[1]+6
rows.append(np.hstack(cur));W=max(r.shape[1] for r in rows);cv2.imwrite('/tmp/v.jpg',np.vstack([np.pad(r,((0,4),(0,W-r.shape[1]),(0,0))) for r in rows]))
