# R3618 묶음: C5~C8 과 그림 없는 밑동을 한 장에. 칸마다 같은 크기·같은 원점
import cv2,json,sys,os,numpy as np
from PIL import Image
OUT='/home/user/m0/r96/runtime-text/assets/r3618/scene18.webp'
KS={'c5':'0 1 2 2b 3','c7':'0 0b 0c 1 2 3','c6':'0 1 2 3','c8':'0 1 2 3'};FEET={'c5':[],'c6':[[-.80,.23,-.09,.94],[-.48,-.10,.24,.62],[-.07,-.53,.48,.02]],'c7':[[-.48,-.48,.48,.48]],'c8':[]}
def load(n):m=json.load(open(f'out17/{n}.json'));return cv2.imread(f'out17/{n}.png',-1),round(m['ox']),round(m['oy'])
def spark(i,pts):
    """기억탄이 박힌 고리에서 튀는 푸른 불티"""
    h,w=i.shape[:2];Y,X=np.mgrid[:h,:w].astype(float);L=np.zeros((h,w));rs=np.random.RandomState(6)
    for x,y in pts:
        L=np.maximum(L,np.exp(-(np.hypot(X-x,Y-y)/3.4)**2))
        for k in range(7):
            a=rs.uniform(0,6.283);r=rs.uniform(9,19);t=np.clip((X-x)*np.cos(a)+(Y-y)*np.sin(a),0,r);d=np.hypot(X-x-t*np.cos(a),Y-y-t*np.sin(a));L=np.maximum(L,(1-t/r)*np.exp(-(d/.85)**2))
    k=np.clip(L,0,1)[...,None];o=i.astype(float);A=np.maximum(o[...,3:],255*k);o[...,:3]=o[...,:3]*(1-k)+np.array([255,214,150.])*k+90*k**3;o[...,3:]=A;return np.clip(o,0,255).astype(np.uint8)
A={};rows=[];G=3
def cells(n):
    F=[load(f'{n}_{k}') for k in KS[n].split()];pad=20 if n=='c7' else 0;l=max(f[1] for f in F)+pad;t=max(f[2] for f in F);r=max(f[0].shape[1]-f[1] for f in F)+pad;b=max(f[0].shape[0]-f[2] for f in F);R=[]
    for k,(i,x,y) in zip(KS[n].split(),F):
        c=np.zeros((t+b,l+r,4),np.uint8);c[t-y:t-y+i.shape[0],l-x:l-x+i.shape[1]]=i
        if n=='c7' and k=='2':c=spark(c,[(x_+l-x,y_+t-y) for x_,y_ in((41,111),(106,113))])
        R.append((f'sc_{n}_{k}',c,l,t,FEET[n]))
    return R
def put(row):
    h=max(c[1].shape[0] for c in row);W=sum(c[1].shape[1]+G for c in row);S=np.zeros((h+G,W,4),np.uint8);x=0;y=sum(r.shape[0] for r in rows)
    for n,c,l,t,f in row:S[:c.shape[0],x:x+c.shape[1]]=c;A[n]=['scene18',x,y,c.shape[1],c.shape[0],l,t,f];x+=c.shape[1]+G
    rows.append(S)
def beam(c,l,gy,k):
    """켜진 끝 등: 바닥에 옅은 빛 웅덩이와 거기까지 내려가는 빛줄기(심사 권고). 물건 뒤에만 깐다. k = 세기"""
    h,w=c.shape[:2];Y,X=np.mgrid[:h,:w].astype(float);a=c[...,3]>200;y=(c[...,2]>225)&(c[...,1]>190)&(c[...,0]<200)&a;ly,lx=[v.mean() for v in np.where(y)];px,py=l+6,gy+66;rx,ry=104,52
    d=np.hypot((X-px)/rx,(Y-py)/ry);P=np.clip(1-d,0,1)**.8;t=np.clip((Y-ly)/(py-ly),0,1);cx=lx+(px-lx)*t;hw=17+(rx*.80-17)*t;B=np.clip((1-np.abs(X-cx)/hw)*2.2,0,1)*(Y>ly)*(Y<py)*(.62-.42*t)
    A=np.clip(np.maximum(P,B)+.35*np.minimum(P,B),0,1)*52*k;o=c.astype(float);q=o[...,3:]/255;L=np.array([178,224,255.]);oa=q+(A[...,None]/255)*(1-q);o[...,:3]=np.where(oa>0,(o[...,:3]*q+L*(A[...,None]/255)*(1-q))/np.maximum(oa,1e-6),0);o[...,3:]=oa*255;return np.clip(o+.5,0,255).astype(np.uint8)
def shade(c,k):
    """일어선 종이 밑의 짧은 그늘: 종이 윤곽을 조금 내려 흐린 것"""
    a=c[...,3].astype(np.float32)/255;M=np.float32([[1,0,1],[0,1,7]]);s_=cv2.GaussianBlur(cv2.warpAffine(a,M,(a.shape[1],a.shape[0])),(0,0),2.6)*k;o=c.astype(float);q=a[...,None];s_=s_[...,None]*(1-q);oa=q+s_;o[...,:3]=np.where(oa>0,(o[...,:3]*q+np.array([14,10,10.])*s_)/np.maximum(oa,1e-6),0);o[...,3:]=oa*255;return np.clip(o+.5,0,255).astype(np.uint8)
OLD=(446.36-272)/2;R=cells('c5');h0=R[0][1].shape[0];t=R[0][3];BOT=382;OY=459   # 첫 판(R3618) 칸: 높이 382, 원점 459 → 매달린 높이는 그대로 둔다
UP=round((OY-BOT)/2+117.2-OLD,1);REF=t-(OY-BOT);gy=REF+2*UP;H5=int(gy+66+56);row=[]
for n,c,l,_,f in R:
    c=np.pad(c,((0,H5-h0),(6,6),(0,0)));l+=6;f_=np.clip((np.arange(H5)-6)/190.,0,1)[:,None]**1.25;c[...,3]=np.round(c[...,3]*f_).astype(np.uint8);k={'sc_c5_2b':.75,'sc_c5_3':1}.get(n)
    if k:c=beam(c,l,gy,k)
    row.append((n,c,l,REF,f))
put(row)
put(cells('c7'));put(cells('c6')+[(n,shade(np.pad(c,((0,8),(4,4),(0,0))),.45 if n.endswith('0') else .8),l+4,t,f) for n,c,l,t,f in cells('c8')]);i,x,y=load('stump0');put([('sc_stump',i,x,y,[])])
W=max(r.shape[1] for r in rows);S=np.vstack([np.pad(r,((0,0),(0,W-r.shape[1]),(0,0))) for r in rows]);S=np.pad(S,((0,-S.shape[0]%4),(0,-S.shape[1]%4),(0,0)))
Image.fromarray(cv2.cvtColor(S,cv2.COLOR_BGRA2RGBA)).save(OUT,'WEBP',quality=92,method=6,exact=False)
json.dump({'atlas':{'scene18':['assets/r3618/scene18.webp',S.shape[1],S.shape[0],2]},'art':A,'up':UP},open('pk18.json','w'));print(S.shape,os.path.getsize(OUT),UP);print({k:v[1:7] for k,v in A.items()})
