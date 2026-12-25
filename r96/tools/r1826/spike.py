"""칸마다 뼈 끝이 튀는 자리 찾기: 앞뒤 두 칸의 평균 속도에서 벗어난 크기(가속)가 큰 칸을 적는다"""
from mtest import *
E={n:R.T[n]-R.J[n] for n in K.bn}
for n in sorted(clips):
    T=clips[n][0];X=[]
    for k in range(len(T)):W,P=world(n,k);X.append({b:P[b]+W[b]@E[b] for b in K.bn})
    o=[]
    for b in K.bn:
        x=np.array([q[b] for q in X])[:,:2]
        if len(x)<3:continue
        a=np.linalg.norm(x[2:]-2*x[1:-1]+x[:-2],axis=1);k=int(a.argmax());lim=.35 if b=='wpn' else .16
        if a[k]>lim:o.append(f"{b} {T[k+1]:.2f}s {a[k]:.2f}")
    print(n,' | '.join(o))
