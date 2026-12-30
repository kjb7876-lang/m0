# R3617 묶음: 소품마다 네 칸을 같은 크기·같은 원점으로 맞춰 한 장에 담는다
import cv2,json,numpy as np,subprocess
from PIL import Image
FEET={'c1':[[-1.33,-.33,-.72,.33],[-.60,-.62,1.32,.62]],'c2':[[-.62,-.62,.62,.62]],'c3':[[-1.0,-.58,1.0,.58]],'c4':[[-.93,-.72,.93,1.0]]}
OUT='/home/user/m0/r96/runtime-text/assets/r3617/scene17.webp';A={};cells=[]
for n in FEET:
    F=[]
    for k in range(4):
        m=json.load(open(f'out17/{n}_{k}.json'));F.append((cv2.imread(f'out17/{n}_{k}.png',-1),m['ox'],m['oy']))
    F=[(i,round(x),round(y)) for i,x,y in F];l=max(x for i,x,y in F);t=max(y for i,x,y in F);r=max(i.shape[1]-x for i,x,y in F);b=max(i.shape[0]-y for i,x,y in F)
    for k,(i,x,y) in enumerate(F):
        c=np.zeros((t+b,l+r,4),np.uint8);c[t-y:t-y+i.shape[0],l-x:l-x+i.shape[1]]=i;cells.append((f'sc_{n}_{k}',c,l,t,FEET[n]))
G=3;W=4*max(c[1].shape[1] for c in cells)+4*G;y=0;sheet=[]
for r in range(0,16,4):
    row=cells[r:r+4];h=max(c[1].shape[0] for c in row);S=np.zeros((h+G,W,4),np.uint8);x=0
    for n,c,l,t,f in row:S[:c.shape[0],x:x+c.shape[1]]=c;A[n]=['scene17',x,y,c.shape[1],c.shape[0],l,t,f];x+=c.shape[1]+G
    sheet.append(S);y+=h+G
S=np.vstack(sheet);S=S[:,:int(np.where(S[...,3].any(0))[0].max())+4];S=np.pad(S,((0,-S.shape[0]%4),(0,-S.shape[1]%4),(0,0)))
import os;os.makedirs(os.path.dirname(OUT),exist_ok=True);Image.fromarray(cv2.cvtColor(S,cv2.COLOR_BGRA2RGBA)).save(OUT,'WEBP',quality=92,method=6,exact=False)
json.dump({'atlas':{'scene17':['assets/r3617/scene17.webp',S.shape[1],S.shape[0],2]},'art':A},open('pk17.json','w'));print(S.shape,os.path.getsize(OUT));print(json.dumps(A,separators=(',',':')))
