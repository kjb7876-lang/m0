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
# 보조 관절(hwando-body-r1583.js 의 limber 가 그리기 앞에서 놓는다): 두 뼈가 반씩 끄는 자리는 회전의 평균이라 천이 졸아든다 → 섞인 몫을 사이 관절로 옮긴다
#  다리 쪽 이름에 thigh·shin·leg·knee·foot 을 쓰지 않는다: 무한의 탑(tower-motion-r1503.js)이 그 낱말로 발과 다리를 찾는다
def limber(R,W,BN,par,rest):
    c01=lambda x:np.clip(x,0,1);old=len(BN);new=[(n+'_Arm_'+s,'Spine_Chest','Arm_'+s) for n in ('Lift','Turn0','Turn1','Turn2') for s in 'LR']+[('Half_'+h+s,u+('' if u=='Pelvis' else s),n+s) for n,u,h in (('Forearm_','Arm_','Forearm_'),('Shin_','Thigh_','Crus_'),('Thigh_','Pelvis','Hip_')) for s in 'LR']
    N=BN+[n for n,_,_ in new];k=N.index;w=np.c_[W.astype(float),np.zeros((len(R),len(new)))];at=lambda n:rest[k(n)][:3,3]
    # 가랑이처럼 두 넓적다리가 함께 끄는 자리: 달릴 때 서로 반대로 돌아 납작해진다 → 함께 끄는 몫은 양쪽의 반 굽은 관절로
    m=np.minimum(w[:,k('Thigh_L')],w[:,k('Thigh_R')])
    for s in 'LR':w[:,k('Thigh_'+s)]-=m;w[:,k('Half_Hip_'+s)]+=m
    # 어깨: 가슴 → 반 든 관절 → 다 든 관절 차례로 넘기고, 비틀기는 위팔을 따라 셋으로 나눠 싣는다. 두 팔이 함께 끄는 자리(목 뒤)는 가슴 몫을 나눠 갖는다
    arms=w[:,k('Arm_L')]+w[:,k('Arm_R')];chest=w[:,k('Spine_Chest')].copy();w[arms>0,k('Spine_Chest')]=0
    for s in 'LR':
        ax=at('Forearm_'+s)-at('Arm_'+s);t=((R-at('Arm_'+s))@ax)/(ax@ax);a,f=w[:,k('Arm_'+s)].copy(),w[:,k('Forearm_'+s)];S=a+np.where(arms>0,chest*a/np.maximum(arms,1e-9),0);g=a/np.maximum(S,1e-9)
        x=3*np.maximum(c01((t-.12)/.66),c01(6*f/np.maximum(a+f,1e-9)))*c01((g-.5)/.3);full=S*c01(2*g-1);w[:,k('Spine_Chest')]+=S*c01(1-2*g);w[:,k('Lift_Arm_'+s)]=S*(1-abs(2*g-1))
        for j,n in enumerate(('Turn0_Arm_','Turn1_Arm_','Turn2_Arm_','Arm_')):w[:,k(n+s)]=full*c01(1-abs(x-j))
    for h,u,n in new[8:]:   # 팔꿈치·무릎·엉덩이: 위 뼈 → 반 굽은 관절 → 아래 뼈
        a,b=w[:,k(u)].copy(),w[:,k(n)].copy();S=a+b;g=b/np.maximum(S,1e-9);m=(a>0)&(b>0);w[:,k(u)]=np.where(m,S*c01(1-2*g),a);w[:,k(n)]=np.where(m,S*c01(2*g-1),b);w[:,k(h)]+=np.where(m,S*(1-abs(2*g-1)),0)
    assert abs(w.sum(1)-W.sum(1)).max()<1e-6;return w,N,par+[p for _,p,_ in new],list(rest)+[rest[k(j)] for _,_,j in new]
W,BN,PAR,REST=limber(R,W,BN,[str(p) for p in Q['par']],list(Q['rest']))
o=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,o,1);w/=w.sum(1,keepdims=True);q=np.floor(w*255+1e-9).astype(int);rem=255-q.sum(1);fr=w*255-q
for k in range(4):   # 나머지는 소수 부분이 큰 뼈부터
    j=np.argmax(fr,1);t=rem>0;q[np.where(t)[0],j[t]]+=1;fr[np.arange(len(fr)),j]=-1;rem=rem-t
assert (q.sum(1)==255).all();o=np.where(q>0,o,0)
kind=np.where(hood,1,np.where(head,3,0)).astype(np.uint8)
A=[R[v].astype('<f4'),O[v].astype('<f4'),N[v].astype('<f4'),NO[v].astype('<f4'),u[:,1:].astype('<u2'),o[v].astype('u1'),q[v].astype('u1'),kind[v],T.astype('<u4')];names=['pos','open','nor','openNor','uv','joint','weight','kind','index'];at=0;L={}
with open(OUT+'/body.bin','wb') as f:
    for n,a in zip(names,A):b=a.tobytes();L[n]=[at,int(a.size)];f.write(b);p=(-len(b))%4;f.write(b'\0'*p);at+=len(b)+p
json.dump(dict(layout=L,vertices=len(v),triangles=len(T),bones=BN,parents=PAR,rest=[m.T.ravel().tolist() for m in REST],grip=Q['grip'].T.ravel().tolist()),open(OUT+'/body.json','w'));print('vertices',len(v),'triangles',len(T),'hood',int((kind[v]==1).sum()),'head',int((kind[v]==3).sum()))
