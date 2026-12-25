"""손으로 그은 둘레선으로 원화를 부위로 나눈다. 앞에 있는 것부터 적고(먼저 적은 것이 이긴다), 둘레 몇 점 안은 색과 먹선을 따라 다시 정한다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/b2/lib']
from gcut import *
from piece import poly
ZT={}
def zt(v,x0,y0,z,dx=0):ZT[v]=(x0,y0,z,dx)
def cv(v,P):
    x0,y0,z,dx=ZT[v];return [(x0+(x-dx)/z,y0+y/z) for x,y in P]
def red(a):
    """붉은 끈 빛깔"""
    c=cv2.cvtColor(np.clip(a[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);r=(c[...,1]-128>13)&(c[...,1]-c[...,2]*.55>62)&(c[...,0]>38);return r&(a[...,3]>60)
def tube(shape,L,r):
    m=np.zeros(shape,np.uint8);cv2.polylines(m,[np.round(np.array(L,float)*8).astype(np.int32)],False,1,int(round(r*2)),shift=3);return m>0
def label(a,LY,base='body',band=5,ink=1.6,edge=9.):
    """LY: [(이름, [다각형…], 값)…] 앞에서부터. 값: hard=1 이면 둘레를 다시 정하지 않는다, tube=(꺾은선들, 반지름) 이면 그 줄 둘레의 붉은 자리"""
    H,W=a.shape[:2];al=a[...,3]>=8;names=[];lab=-np.ones((H,W),np.int32);hard=np.zeros((H,W),bool)
    for q in LY:
        n,P=q[0],q[1];o=q[2] if len(q)>2 else {}
        if n not in names:names.append(n)
        m=np.zeros((H,W),bool)
        for p in P:m|=poly(p,(H,W))>.5
        for L,r in o.get('tube',()):
            t=tube((H,W),L,r);k=red(a)&t;k=cv2.morphologyEx(k.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0;m|=(cv2.dilate(k.astype(np.uint8),np.ones((3,3),np.uint8))>0)&t
        m&=al&(lab<0);lab[m]=names.index(n)
        if o.get('hard') or 'tube' in o:hard|=m
    if base not in names:names.append(base)
    lab[al&(lab<0)]=names.index(base)
    # 둘레 다시 정하기
    M=lab.copy();bd=np.zeros((H,W),bool);v=lab
    for dy,dx in((0,1),(1,0)):
        p=(slice(0,H-dy),slice(0,W-dx));q=(slice(dy,H),slice(dx,W));e=(v[p]!=v[q])&(v[p]>=0)&(v[q]>=0);bd[p]|=e;bd[q]|=e
    near=(edt(~bd)<=band)&~hard&al;M[near]=-1
    ys,xs=np.where(near)
    if len(ys):
        s=a;c=cv2.cvtColor(np.clip(s[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);c=np.stack([gaussian_filter(c[...,i],.8) for i in range(3)],-1);dark=np.clip((95-c[...,0])/95,0,1)
        zone=cv2.dilate(near.astype(np.uint8),np.ones((3,3),np.uint8))>0;zone&=al&~(hard&~near);idx=-np.ones((H,W),int);idx[zone]=np.arange(zone.sum());R=[];C=[];D=[]
        for dy,dx in((0,1),(1,0),(1,1),(1,-1)):
            y0,y1=0,H-dy;x0,x1=max(0,-dx),W-max(0,dx);p=(slice(y0,y1),slice(x0,x1));q=(slice(y0+dy,y1+dy),slice(x0+dx,x1+dx));ok=zone[p]&zone[q];g=np.linalg.norm(c[p]-c[q],axis=-1)/100;d=(1+edge*g*4+ink*(dark[p]+dark[q])**2)*np.hypot(dx,dy);R.append(idx[p][ok]);C.append(idx[q][ok]);D.append(d[ok])
        R,C,D=map(np.concatenate,(R,C,D));n=int(zone.sum());G=coo_matrix((np.r_[D,D],(np.r_[R,C],np.r_[C,R])),(n,n)).tocsr();sr=zone&(M>=0);src=idx[sr];ml=M[sr]
        if len(src):
            d,_,so=dijkstra(G,indices=src,min_only=True,return_predecessors=True);m=np.zeros(n,int);m[src]=ml;oo=lab[zone].copy();k=so>=0;oo[k]=m[so[k]];L2=lab.copy();L2[zone]=oo;lab=np.where(near,L2,lab)
    lab[~al]=-1;return names,tidy(lab,len(names),keep=30)
