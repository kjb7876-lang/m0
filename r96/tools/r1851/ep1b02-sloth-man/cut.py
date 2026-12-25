"""원화를 손으로 그은 윤곽(다각형)으로 나누되, 경계 몇 점은 먹선·색을 따라 저절로 붙인다. conf.py 가 공용 나누기 대신 쓴다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/b2/lib']
import numpy as np,cv2
from scipy.ndimage import gaussian_filter,distance_transform_edt as edt,label as cc
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
def pm(P,shape=(1024,1024)):
    m=np.zeros(shape,np.uint8);cv2.fillPoly(m,[np.round(np.array(P,float)*16).astype(np.int32)],1,shift=4);return m>0
def labels(a,parts,band=6,ink=2.2,edge=9.):
    """parts: [(이름,[다각형…] 또는 None(나머지 모두))…] 뒤에 적은 것이 위. → (이름, 번호 그림)"""
    al=a[...,3]>=8;H,W=al.shape;names=[n for n,_ in parts];L=-np.ones((H,W),np.int32)
    for i,(n,Q) in enumerate(parts):
        if Q is None:L[al]=i
        else:
            for P in Q:L[pm(P,(H,W))&al]=i
    if band<=0 or len(names)<2:return names,L
    near=np.zeros((H,W),np.int32);k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*band+1,)*2)
    for i in range(len(names)):near+=cv2.dilate((L==i).astype(np.uint8),k).astype(np.int32)
    un=(near>1)&al;ring=cv2.dilate(un.astype(np.uint8),np.ones((5,5),np.uint8)).astype(bool)&al&~un;use=un|ring
    if not un.any():return names,L
    s=np.clip(a[...,:3],0,255).astype(np.uint8);c=cv2.cvtColor(s,cv2.COLOR_RGB2LAB).astype(np.float32);c=np.stack([gaussian_filter(c[...,i],1.) for i in range(3)],-1);dark=np.clip((95-c[...,0])/95,0,1)
    idx=-np.ones((H,W),np.int64);idx[use]=np.arange(use.sum());R=[];C=[];D=[]
    for dy,dx in((0,1),(1,0),(1,1),(1,-1)):
        x0,x1=max(0,-dx),W-max(0,dx);p=(slice(0,H-dy),slice(x0,x1));q=(slice(dy,H),slice(x0+dx,x1+dx));ok=use[p]&use[q];g=np.linalg.norm(c[p]-c[q],axis=-1)/100;d=(1+edge*g*4+ink*(dark[p]+dark[q])**2)*np.hypot(dx,dy);R.append(idx[p][ok]);C.append(idx[q][ok]);D.append(d[ok])
    R,C,D=map(np.concatenate,(R,C,D));n=int(use.sum());G=coo_matrix((np.r_[D,D],(np.r_[R,C],np.r_[C,R])),(n,n)).tocsr();src=idx[ring];lb=L[ring]
    if len(src)==0:return names,L
    d,_,so=dijkstra(G,indices=src,min_only=True,return_predecessors=True);m=np.zeros(n,int);m[src]=lb;o=L.copy();oo=-np.ones(n,int);k=so>=0;oo[k]=m[so[k]];z=o[use];z[oo>=0]=oo[oo>=0];o[use]=z
    # 톱니를 없앤다
    best=np.full((H,W),-1.,np.float32);r=o.copy()
    for i in range(len(names)):
        b=gaussian_filter((o==i).astype(np.float32),1.1);k=b>best;best[k]=b[k];r[k]=i
    r[~al]=-1;return names,r
