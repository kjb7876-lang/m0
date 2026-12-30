import sys,cv2,numpy as np
# vs.py out scale old_dir new_dir names…
out,sc,A,B=sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4];cells=[]
def on(p,bg=(74,78,84)):
    im=cv2.imread(p,-1)
    if im is None:return np.full((40,40,3),60,np.uint8)
    a=im[...,3:]/255.;o=(im[...,:3]*a+np.array(bg)*(1-a)).astype(np.uint8);return cv2.resize(o,None,fx=sc,fy=sc,interpolation=cv2.INTER_CUBIC)
for n in sys.argv[5:]:
    a,b=on(f'{A}/{n}.png'),on(f'{B}/{n}.png');h=max(a.shape[0],b.shape[0])+22;c=np.full((h,a.shape[1]+b.shape[1]+18,3),(74,78,84),np.uint8);c[h-a.shape[0]:,4:4+a.shape[1]]=a;c[h-b.shape[0]:,12+a.shape[1]:12+a.shape[1]+b.shape[1]]=b;cv2.putText(c,n,(4,14),0,.45,(200,240,255),1,cv2.LINE_AA);cells.append(c)
rows=[];row=[];w=0
for c in cells:
    if row and w+c.shape[1]>1700:rows.append(row);row=[];w=0
    row.append(c);w+=c.shape[1]
rows.append(row);W=max(sum(c.shape[1] for c in r) for r in rows);R=[]
for r in rows:
    h=max(c.shape[0] for c in r);l=np.full((h,W,3),(74,78,84),np.uint8);x=0
    for c in r:l[h-c.shape[0]:,x:x+c.shape[1]]=c;x+=c.shape[1]
    R.append(l)
cv2.imwrite(out,np.vstack(R))
