"""pv9.py <spec> <out.jpg> <보기,…> : 고친 원화를 자눈과 함께 나란히"""
import sys;sys.path.insert(0,'/tmp/bk')
import importlib,numpy as np,cv2,arts as A
m=importlib.import_module('spec.'+sys.argv[1]);o=[]
for v in sys.argv[3].split(','):
    q=m.FIX[v](A.cell(m.N,*m.ART[v]));k=q[...,3:]/255;a=(np.float32([105,112,120])*(1-k)+q[...,:3]*k).astype(np.uint8)
    for i in range(0,1024,100):cv2.putText(a,str(i),(i,14),0,.45,(255,255,0),1);cv2.putText(a,str(i),(0,i+14),0,.45,(255,255,0),1);a[:,i]=a[:,i]//2+60;a[i]=a[i]//2+60
    j=m.J.get(v,{})
    if len(sys.argv)>4:
        for n in('R','L'):
            if j.get(n):cv2.polylines(a,[np.int32(j[n])],0,(255,60,60) if n=='R' else (60,255,60),2)
        cv2.polylines(a,[np.int32([j[n] for n in('hip','waist','chest','neck','top')])],0,(60,160,255),2)
    o.append(a[:900])
r=[np.hstack(o[i:i+2]) for i in range(0,len(o),2)];r=[np.pad(x,((0,0),(0,2048-x.shape[1]),(0,0))) for x in r];cv2.imwrite(sys.argv[2],np.vstack(r)[...,::-1])
