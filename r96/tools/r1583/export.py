# R1583 — 뼈대에 묶은 새 몸(rig.npz)과 두건 걷은 자리(hoodopen.py)를 묶기용 이진 파일로 낸다.
#  python3 export.py <스크립트 폴더> <나올 폴더>
#  · 꼭짓점은 (자리, 그림 자리) 짝마다 하나. 법선은 자리가 같으면 같게(그림 조각 경계에서 금이 가지 않는다).
import sys,json
import numpy as np
SRC,OUT=sys.argv[1:3];sys.path.insert(0,SRC);sys.argv=['x']
from hoodopen import openhood
from prev import vnorm
Q=np.load(SRC+'/../rig.npz');R,F,UV,vp,W=Q['R'],Q['F'],Q['UV'],Q['vp'],Q['W'];nm=[str(n) for n in Q['names']];BN=[str(b) for b in Q['BN']];hood=vp==nm.index('hood');head=vp==nm.index('head')
def whole(n):   # 접힌 홑겹처럼 면 방향이 서로 지워진 꼭짓점은 이웃 방향을 빌린다(길이 0 이면 화면에 검은 점)
    for _ in range(6):
        z=np.linalg.norm(n,axis=1)<.5
        if not z.any():break
        s=np.zeros_like(n)
        for a in range(3):
            for b in range(3):
                if a!=b:np.add.at(s,F[:,a],n[F[:,b]])
        l=np.linalg.norm(s,axis=1);k=z&(l>1e-6);n[k]=s[k]/l[k][:,None]
    n[np.linalg.norm(n,axis=1)<.5]=(0,1,0);return n
O=R.copy();O[hood],_=openhood(R[hood],R[head],None);N,NO=whole(vnorm(R,F)),whole(vnorm(O,F))
key=np.c_[F.reshape(-1),np.round(UV.reshape(-1,2)*65535).astype(np.int64)];u,ix=np.unique(key,axis=0,return_inverse=True);ix=ix.ravel().astype(np.uint32);v=u[:,0]
T=ix.reshape(-1,3);T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,2]!=T[:,0])]
o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);q=np.floor(w*255+1e-9).astype(int);rem=255-q.sum(1);fr=w*255-q
for k in range(4):   # 나머지는 소수 부분이 큰 뼈부터
    j=np.argmax(fr,1);t=rem>0;q[np.where(t)[0],j[t]]+=1;fr[np.arange(len(fr)),j]=-1;rem=rem-t
assert (q.sum(1)==255).all();o=np.where(q>0,o,0)
kind=np.where(hood,1,np.where(head,3,0)).astype(np.uint8)
A=[R[v].astype('<f4'),O[v].astype('<f4'),N[v].astype('<f4'),NO[v].astype('<f4'),u[:,1:].astype('<u2'),o[v].astype('u1'),q[v].astype('u1'),kind[v],T.astype('<u4')];names=['pos','open','nor','openNor','uv','joint','weight','kind','index'];at=0;L={}
with open(OUT+'/body.bin','wb') as f:
    for n,a in zip(names,A):b=a.tobytes();L[n]=[at,int(a.size)];f.write(b);p=(-len(b))%4;f.write(b'\0'*p);at+=len(b)+p
json.dump(dict(layout=L,vertices=len(v),triangles=len(T),bones=BN,parents=[str(p) for p in Q['par']],rest=[m.T.ravel().tolist() for m in Q['rest']],grip=Q['grip'].T.ravel().tolist()),open(OUT+'/body.json','w'));print('vertices',len(v),'triangles',len(T),'hood',int((kind[v]==1).sum()),'head',int((kind[v]==3).sum()))
