# R4365 그림 검사: 칸이 비지 않고, 잘리지 않고, 납작한 두세 색 그림이 아니며, 한 바퀴가 튀지 않고 이어지는가.
import sys,os;import numpy as np;from PIL import Image
F=os.path.join(os.path.dirname(__file__),'..','..','runtime-text','assets','r4365','notes.webp');bad=0
def ok(n,p,d=''):
    global bad;bad+=not p;print(('PASS ' if p else 'FAIL ')+n,'' if p else d)
if not os.path.exists(F):ok('그림이 있다',False);sys.exit(1)
im=np.asarray(Image.open(F).convert('RGBA')).astype(int);C=112;ok('크기 1344x784',im.shape==(784,1344,4),im.shape)
for r,k in enumerate(['note','chart','shard','report','clue','memo']):
    c=[im[r*C:(r+1)*C,i*C:(i+1)*C] for i in range(12)];cov=[(q[...,3]>128).mean() for q in c]
    ok(k+' 칸마다 찼다(12~55%)',all(.12<v<.55 for v in cov),[round(v,2) for v in cov])
    ok(k+' 칸 가장자리가 비었다',all(max(q[0,:,3].max(),q[-1,:,3].max(),q[:,0,3].max(),q[:,-1,3].max())<8 for q in c))
    q=c[0];col=len({tuple(v) for v in (q[q[...,3]>200][:,:3]//8)});ok(k+' 결과 빛이 있는 그림(8단계 색 60 넘음)',col>60,col)
    from collections import deque
    def lumps(a):
        a=a.copy();L=[]
        for y,x in zip(*np.nonzero(a)):
            if not a[y,x]:continue
            Q=deque([(y,x)]);a[y,x]=0;s=0
            while Q:
                v,u=Q.popleft();s+=1
                for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
                    if 0<=v+dy<C and 0<=u+dx<C and a[v+dy,u+dx]:a[v+dy,u+dx]=0;Q.append((v+dy,u+dx))
            L.append(s)
        return L
    ok(k+' 떠 있는 찌꺼기가 없다',len(lumps(q[...,3]>40))==1,lumps(q[...,3]>40))
    P=[v[...,:3]*(v[...,3:]/255) for v in c];d=[np.abs(P[i]-P[(i+1)%12]).mean() for i in range(12)];ok(k+' 움직이고, 끝에서 처음으로 튀지 않는다',min(d)>.2 and d[11]<=max(d[:11])*1.25,[round(v,2) for v in d])
s=im[6*C:,:C];ok('바닥 그림자: 부드럽고 옅다',20<s[...,3].max()<=200 and s[...,:3][s[...,3]>10].max()<40,int(s[...,3].max()))
print('all passed' if not bad else f'{bad} failed');sys.exit(bool(bad))
