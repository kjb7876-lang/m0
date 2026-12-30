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
R=cells('c5');h=R[0][1].shape[0];UP=round((R[0][3]-h)/2+117.2-(446.36-272)/2,1);put([(n,c,l,h,f) for n,c,l,t,f in R])   # 매달린 것: 원점을 칸 밑변에 두고 높이는 up 으로(옛 조명 틀과 같은 높이)
put(cells('c7'));put(cells('c6')+cells('c8'));i,x,y=load('stump0');put([('sc_stump',i,x,y,[])])
W=max(r.shape[1] for r in rows);S=np.vstack([np.pad(r,((0,0),(0,W-r.shape[1]),(0,0))) for r in rows]);S=np.pad(S,((0,-S.shape[0]%4),(0,-S.shape[1]%4),(0,0)))
Image.fromarray(cv2.cvtColor(S,cv2.COLOR_BGRA2RGBA)).save(OUT,'WEBP',quality=92,method=6,exact=False)
json.dump({'atlas':{'scene18':['assets/r3618/scene18.webp',S.shape[1],S.shape[0],2]},'art':A,'up':UP},open('pk18.json','w'));print(S.shape,os.path.getsize(OUT),UP);print({k:v[1:7] for k,v in A.items()})
