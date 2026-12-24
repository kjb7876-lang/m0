# 게임 화면에서 2D 와 새 3D 의 보이는 크기: python3 kit/size.py mNN…  → 자세별 폭·높이(화소)와 비
import sys,json,numpy as np,cv2
def box(m,k,f,bg):
    a=cv2.imread(f'/tmp/w/film/{m}-{k}/{f}').astype(int);d=np.abs(a-bg).sum(2);h,w=d.shape;q=(d>46).astype(np.uint8);q[:int(h*.12)]=0;q[int(h*.88):]=0;q[:,:int(w*.18)]=0;q[:,int(w*.80):]=0
    q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));n,L,S,C=cv2.connectedComponentsWithStats(cv2.dilate(q,np.ones((5,5),np.uint8)));i=1+int(np.argmax(S[1:,4])) if n>1 else 0;ys,xs=np.nonzero((L==i)&(q>0));return (xs.max()-xs.min()+1,ys.max()-ys.min()+1,len(xs)) if len(xs) else (1,1,1)
for m in sys.argv[1:]:
    o=[];bgs={}
    for k in ('2d','new'):
        try:M=json.load(open(f'/tmp/w/film/{m}-{k}/meta.json'))
        except Exception:break
        T={};[T.setdefault(t[1],t[0]) for t in M];bg=np.median(np.stack([cv2.imread(f'/tmp/w/film/{m}-{k}/{t[0]}') for t in M if t[1]=='death'][-1:]),0).astype(int);o.append([box(m,k,T[t],bg) for t in ('idleL','idleR','idleF','idleB')])
    if len(o)==2:print(m,' | '.join('%s 2D %dx%d 3D %dx%d 폭%.2f 높%.2f 넓이%.2f'%(t,a[0],a[1],b[0],b[1],b[0]/a[0],b[1]/a[1],b[2]/a[2]) for t,a,b in zip(('왼','오','앞','뒤'),*o)))
