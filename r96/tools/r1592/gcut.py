"""원화를 몸 조각으로 저절로 나누는 틀. 부위마다 뼈 자리를 지나는 굵은 줄(씨앗)만 주면, 색이 바뀌고 먹선이 지나는 곳을 넘기 비싸게 잡아 가장 가까운 씨앗의 조각으로 나눈다(측지 거리).
view = dict(img=RGBA float, parts={이름:[ [(x,y),…], 반지름 ]…})"""
import numpy as np, cv2
from scipy.ndimage import gaussian_filter, distance_transform_edt as edt, label as cc
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from PIL import Image
def load(p,cell=None,size=512,up=1):
    im=Image.open(p).convert('RGBA')
    if cell is not None:im=im.crop((cell*size,0,cell*size+size,size))
    if up!=1:im=im.resize((im.width*up,im.height*up),Image.LANCZOS)
    a=np.asarray(im).astype(np.float32).copy();return bleed(a)
def bleed(a,thr=250):
    """비치는 가장자리의 색을 가까운 속 색으로 바꾼다(바탕색 물듦을 없앤다)"""
    m=a[...,3]<thr
    if m.any() and not m.all():
        i=edt(m,return_distances=False,return_indices=True);b=a[i[0],i[1],:3];k=np.clip((thr-a[...,3:4])/90,0,1);a[...,:3]=a[...,:3]*(1-k)+b*k
    return a
def capsule(shape,L,r):
    m=np.zeros(shape,np.uint8);P=np.round(np.array(L,float)*8).astype(np.int32)
    if len(P)==1:cv2.circle(m,tuple(int(v) for v in P[0]),int(r*8),1,-1,shift=3)
    else:cv2.polylines(m,[P],False,1,max(1,int(round(r*2))),shift=3)
    return m>0
def split(a,parts,ink=1.6,edge=9.,scale=2):
    """→ {이름: 번호}, 번호 그림. scale: 절반 크기에서 풀고 되돌린다"""
    H,W=a.shape[:2];h,w=H//scale,W//scale;s=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);al=s[...,3]>40
    c=cv2.cvtColor(np.clip(s[...,:3],0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);c=np.stack([gaussian_filter(c[...,i],.7) for i in range(3)],-1);dark=np.clip((95-c[...,0])/95,0,1)
    names=list(parts);M=-np.ones((h,w),int)
    for i,n in enumerate(names):
        for L,r in parts[n]:M[capsule((h,w),np.array(L,float)/scale,r/scale)]=i
    M[~al]=-1;idx=-np.ones((h,w),int);idx[al]=np.arange(al.sum());R=[];C=[];D=[]
    for dy,dx in((0,1),(1,0),(1,1),(1,-1)):
        y0,y1=0,h-dy;x0,x1=max(0,-dx),w-max(0,dx);p=(slice(y0,y1),slice(x0,x1));q=(slice(y0+dy,y1+dy),slice(x0+dx,x1+dx));ok=al[p]&al[q];g=np.linalg.norm(c[p]-c[q],axis=-1)/100;d=(1+edge*g*4+ink*(dark[p]+dark[q])**2)*np.hypot(dx,dy);R.append(idx[p][ok]);C.append(idx[q][ok]);D.append(d[ok])
    R,C,D=map(np.concatenate,(R,C,D));n=al.sum();G=coo_matrix((np.r_[D,D],(np.r_[R,C],np.r_[C,R])),(n,n)).tocsr();src=idx[(M>=0)&al];lab=M[(M>=0)&al]
    d,_,so=dijkstra(G,indices=src,min_only=True,return_predecessors=True);m=np.zeros(n,int);m[src]=lab;o=-np.ones((h,w),int);k=so>=0;oo=-np.ones(n,int);oo[k]=m[so[k]];o[al]=oo
    # 되돌리기: 조각마다 부드러운 마스크를 키워 가장 큰 것을 고른다
    best=np.zeros((H,W),np.float32)-1;lab=-np.ones((H,W),int)
    for i in range(len(names)):
        b=gaussian_filter((o==i).astype(np.float32),.8);b=cv2.resize(b,(W,H),interpolation=cv2.INTER_CUBIC);k=b>best;best[k]=b[k];lab[k]=i
    lab[a[...,3]<8]=-1;return names,lab
def tidy(lab,n,keep=80):
    """조각마다 떨어진 부스러기는 이웃 조각으로 넘긴다"""
    H,W=lab.shape;out=lab.copy();bad=np.zeros((H,W),bool)
    for i in range(n):
        l,k=cc(lab==i,np.ones((3,3)))
        if k>1:
            z=np.bincount(l.ravel());z[0]=0;big=z.argmax()
            for j in range(1,k+1):
                if j!=big and z[j]<max(keep,z[big]*.04):bad|=l==j
    if bad.any():i=edt(bad|(lab<0),return_distances=False,return_indices=True);out[bad]=lab[i[0],i[1]][bad]
    return out
PAL=np.array([[230,60,60],[60,160,240],[80,200,90],[240,190,40],[180,90,220],[250,130,60],[60,210,200],[240,120,180],[150,200,60],[110,110,240],[200,150,110],[130,220,140],[220,220,90],[90,150,160],[250,170,140],[170,120,60],[120,70,150],[200,200,220],[70,120,90],[160,60,90]],float)
def paint(a,lab,out,names=None,z=1.,k=.42,parts=None,crop=None):
    b=a[...,:3]*(a[...,3:]/255)+120*(1-a[...,3:]/255);m=lab>=0;b[m]=b[m]*(1-k)+PAL[lab[m]%len(PAL)]*k
    e=np.zeros(lab.shape,bool);e[:-1]|=lab[:-1]!=lab[1:];e[:,:-1]|=lab[:,:-1]!=lab[:,1:];b[e&m]=255
    im=np.clip(b,0,255).astype(np.uint8).copy()
    if parts:
        for i,n in enumerate(names):
            for L,r in parts[n]:cv2.polylines(im,[np.round(np.array(L,float)).astype(np.int32)],False,(20,20,20),1,cv2.LINE_AA)
            q=parts[n][0][0][0];cv2.putText(im,n,(int(q[0]),int(q[1])),cv2.FONT_HERSHEY_SIMPLEX,.42,(255,255,255),2,cv2.LINE_AA);cv2.putText(im,n,(int(q[0]),int(q[1])),cv2.FONT_HERSHEY_SIMPLEX,.42,(0,0,0),1,cv2.LINE_AA)
    im=Image.fromarray(im)
    if crop:im=im.crop(crop)
    im=im.resize((int(im.width*z),int(im.height*z)),Image.LANCZOS);im.save(out,quality=90);return im.size
