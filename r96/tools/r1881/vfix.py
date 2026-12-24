"""vfix.py <spec> <out.jpg> <칸 크기> <줄에 몇> 'V x0 y0 x1 y1' … : FIX 로 고친 원화를 바로 본다(뼈대 없이)"""
import sys;sys.path.insert(0,'/tmp/bk')
import importlib,numpy as np,cv2,arts as A
M=importlib.import_module('spec.'+sys.argv[1]);cell=int(sys.argv[3]);cols=int(sys.argv[4]);c=[]
for q in sys.argv[5:]:
    v,*b=q.split();b=[int(x) for x in b] or [0,0,1024,1024];im=A.cell(M.N,*M.ART[v]);f=M.FIX.get(v);im=f(im) if f else im;a=im[...,3:]/255;o=im[...,:3]*a+np.array([104,112,120])*(1-a);o=np.clip(o,0,255).astype(np.uint8)[b[1]:b[3],b[0]:b[2]];k=cell/max(o.shape[:2]);o=cv2.resize(o,None,fx=k,fy=k,interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);st=50 if max(b[2]-b[0],b[3]-b[1])<600 else 100
    for g in range((b[0]+st-1)//st*st,b[2],st):x=int((g-b[0])*k);cv2.putText(o,str(g),(x+1,11),0,.4,(255,255,0),1);o[:,x]=(o[:,x]*.75+np.array([60,60,0])).astype(np.uint8)
    for g in range((b[1]+st-1)//st*st,b[3],st):y=int((g-b[1])*k);cv2.putText(o,str(g),(1,y+11),0,.4,(0,255,255),1);o[y]=(o[y]*.75+np.array([0,60,60])).astype(np.uint8)
    cv2.putText(o,v,(40,34),0,.9,(255,120,120),2);z=np.zeros((cell,cell,3),np.uint8);z[:o.shape[0],:o.shape[1]]=o;c.append(z)
R=[np.hstack(c[i:i+cols]+[np.zeros((cell,cell,3),np.uint8)]*(cols-len(c[i:i+cols]))) for i in range(0,len(c),cols)];cv2.imwrite(sys.argv[2],np.vstack(R)[...,::-1],[1,90])
