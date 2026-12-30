# R3617 묶음: 소품마다 네 칸을 같은 크기·같은 원점으로 맞춰 한 장에 담는다
import cv2,json,numpy as np,subprocess
from PIL import Image
FEET={'c1':[[-1.33,-.33,-.72,.33],[-.60,-.62,1.32,.62]],'c2':[[-.62,-.62,.62,.62]],'c3':[[-1.0,-.58,1.0,.58]],'c4':[[-.93,-.72,.93,1.0]]}
KS={'c1':'0 1 2 3','c2':'0 1 1b 2 3','c3':'0 1 2 3g 3','c4':'0 0b 0c 1 2 3'}
def glint(i):
    """유리가 깨지는 순간의 반짝임: 파편 둘레에 가는 네 갈래 빛 셋(칸 안, 물건 위에만)"""
    h,w=i.shape[:2];Y,X=np.mgrid[:h,:w].astype(float);L=np.zeros((h,w))
    for fx,fy,r,a in((.44,.665,.105,1.0),(.425,.725,.06,.85),(.655,.80,.095,1.0)):
        dx,dy=X-fx*w,Y-fy*h;R=r*w;q=np.hypot(dx,dy);L=np.maximum(L,a*np.maximum.reduce([np.clip(1-np.abs(dx)/R,0,1)**1.5*np.exp(-(dy/1.1)**2),np.clip(1-np.abs(dy)/R,0,1)**1.5*np.exp(-(dx/1.1)**2),np.exp(-(q/(R*.16))**2),.28*np.exp(-(q/(R*.55))**2)]))
    o=i.astype(float);k=(L*(i[...,3]>200))[...,None];o[...,:3]=o[...,:3]*(1-k)+np.array([255,250,238.])*k;return np.clip(o,0,255).astype(np.uint8)
OUT='/home/user/m0/r96/runtime-text/assets/r3617/scene17.webp';A={};cells=[]
for n in FEET:
    F=[]
    for k in KS[n].split():
        b=k.rstrip('g');m=json.load(open(f'out17/{n}_{b}.json'));im=cv2.imread(f'out17/{n}_{b}.png',-1);F.append((glint(im) if k!=b else im,m['ox'],m['oy']))
    F=[(i,round(x),round(y)) for i,x,y in F];l=max(x for i,x,y in F);t=max(y for i,x,y in F);r=max(i.shape[1]-x for i,x,y in F);b=max(i.shape[0]-y for i,x,y in F)
    for k,(i,x,y) in zip(KS[n].split(),F):
        c=np.zeros((t+b,l+r,4),np.uint8);c[t-y:t-y+i.shape[0],l-x:l-x+i.shape[1]]=i;cells.append((f'sc_{n}_{k}',c,l,t,FEET[n]))
G=3;W=6*max(c[1].shape[1] for c in cells)+6*G;y=0;sheet=[]
for n_ in FEET:
    row=[c for c in cells if c[0].startswith('sc_'+n_)];h=max(c[1].shape[0] for c in row);S=np.zeros((h+G,W,4),np.uint8);x=0
    for n,c,l,t,f in row:S[:c.shape[0],x:x+c.shape[1]]=c;A[n]=['scene17',x,y,c.shape[1],c.shape[0],l,t,f];x+=c.shape[1]+G
    sheet.append(S);y+=h+G
S=np.vstack(sheet);S=S[:,:int(np.where(S[...,3].any(0))[0].max())+4];S=np.pad(S,((0,-S.shape[0]%4),(0,-S.shape[1]%4),(0,0)))
import os;os.makedirs(os.path.dirname(OUT),exist_ok=True);Image.fromarray(cv2.cvtColor(S,cv2.COLOR_BGRA2RGBA)).save(OUT,'WEBP',quality=92,method=6,exact=False)
json.dump({'atlas':{'scene17':['assets/r3617/scene17.webp',S.shape[1],S.shape[0],2]},'art':A},open('pk17.json','w'));print(S.shape,os.path.getsize(OUT));print(json.dumps(A,separators=(',',':')))
