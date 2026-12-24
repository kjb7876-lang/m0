"""R1792 재 나방 GLB 짓기: python build.py raw.glb --anim"""
import sys,time,os
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));os.environ['M0']=ROOT;sys.path.insert(0,ROOT+'/r96/tools/r1791')
import moth as t,lib   # lib = R1791 의 GLB 쓰기·색 되돌리기
import numpy as np,cv2
from PIL import Image
M=t.M;T0=time.time();P,N,F=t.mesh()
# 그림판: 같은 이름의 그림은 한 번만 놓는다(왼·오른 날개가 함께 쓴다)
S=(1024,1024);tx={}
for p in M.L:
    n,im=p['tex'];n=n.replace('anL','an').replace('anR','an');p['tn']=n;tx.setdefault(n,np.clip(im,0,255).astype(np.uint8))
def pack(k):
    x=y=h=0;b={}
    for n,im in sorted(tx.items(),key=lambda a:-a[1].shape[0]):
        w_,h_=int(im.shape[1]*k)+6,int(im.shape[0]*k)+6
        if x+w_>S[0]:x=0;y+=h;h=0
        if y+h_>S[1]:return None
        b[n]=(x+3,y+3,w_-6,h_-6);x+=w_;h=max(h,h_)
    return b
k=1.6
while pack(k) is None:k*=.985
box=pack(k);img=np.zeros((S[1],S[0],3),np.uint8)
for n,(x,y,w,h) in box.items():c=cv2.resize(tx[n],(w,h),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC);img[y-3:y+h+3,x-3:x+w+3]=np.pad(c,((3,3),(3,3),(0,0)),mode='edge')
for p in M.L:x,y,w,h=box[p['tn']];p['UV']=np.stack([(x+.5+p['UV'][:,0]*(w-1))/S[0],(y+.5+p['UV'][:,1]*(h-1))/S[1]],1)
Image.fromarray(img).save('atlas.png');raw=img.astype(np.float32);img=lib.untone(img)
SAT,CON,MID=float(os.environ.get('SAT',.50)),float(os.environ.get('CON',1.22)),92.
g=img.astype(np.float32);l=(g@np.array([.3,.59,.11],np.float32))[...,None];hot=np.clip((raw[...,0]/(raw[...,1:].mean(2)+8)-1.22)/.45,0,1)[...,None];g=l+(g-l)*(SAT+(float(os.environ.get('HOT',1.05))-SAT)*hot);l=g.mean(2,keepdims=True);g=g*(np.clip((l-MID)*CON+MID,4,250)/(l+1e-3));img=np.clip(g*float(os.environ.get('GAIN',1.17)),0,255).astype(np.uint8)
clips=None
if '--anim' in sys.argv:import mmotion;clips=mmotion.author(t.R)
if clips:   # 동작마다 가장 낮은 곳(바닥 아래로 내려갔는지)
    WM=np.zeros((len(P),len(t.R.order)))
    for i,w in enumerate([w for p in M.L for w in p['W']]):
        for b,v in w.items():WM[i,t.R.order.index(b)]+=v
    WM/=WM.sum(1,keepdims=True)
    for n,(Ps,Ws) in mmotion.LOG.items():
        lo=[min((sum(WM[:,j]*(((P-t.R.J[b])@Ws[i][b].T)[:,1]+Ps[i][b][1]) for j,b in enumerate(t.R.order))).min() for _ in (0,)) for i in range(len(Ps))];print(n,'가장 낮은 곳',round(min(lo),3),'마지막',round(lo[-1],3))
class Q:pass
q=Q();q.parts=[dict(W=[p['W']],UV=p['UV']) for p in M.L]
print(lib.write_glb(sys.argv[1],t.R,q,P,N,F,img,clips,name='ashmoth'),'atlas k',round(k,2),round(time.time()-T0,1),'s')
import collections;c=collections.Counter()
for p in M.L:c[p['tag']]+=len(p['F'])
print(dict(c))
