# 마감된 그림 모아 보기: fsheet.py out.jpg [bg] names…
import cv2,numpy as np,sys
def sheet(names,out,bg=(58,56,60),cols=6,zoom=1.0,cell=None):
    ims=[]
    for n in names:
        f=cv2.imread(f'/tmp/w/bl/fin/{n}.png',cv2.IMREAD_UNCHANGED)
        if f is None: continue
        if zoom!=1: f=cv2.resize(f,None,fx=zoom,fy=zoom,interpolation=cv2.INTER_AREA if zoom<1 else cv2.INTER_NEAREST)
        a=f[...,3:]/255.;c=(f[...,:3]*a+np.array(bg)*(1-a)).astype(np.uint8);ims.append((n,c))
    rows=[];r=[];w=0;MAX=1900
    for n,c in ims:
        if w+c.shape[1]+14>MAX and r: rows.append(r);r=[];w=0
        r.append((n,c));w+=c.shape[1]+14
    if r: rows.append(r)
    H=sum(max(c.shape[0] for _,c in r)+22 for r in rows);o=np.full((H,MAX,3),bg,np.uint8);y=0
    for r in rows:
        h=max(c.shape[0] for _,c in r);x=6
        for n,c in r:
            o[y+18+h-c.shape[0]:y+18+h,x:x+c.shape[1]]=c;cv2.putText(o,n[:26],(x,y+13),0,.4,(150,220,255),1,cv2.LINE_AA);x+=c.shape[1]+14
        y+=h+22
    cv2.imwrite(out,o,[cv2.IMWRITE_JPEG_QUALITY,90]);print(o.shape)
if __name__=='__main__':
    z=1.0;a=sys.argv[2:]
    if a and a[0].startswith('z='): z=float(a[0][2:]);a=a[1:]
    sheet(a,sys.argv[1],zoom=z)
